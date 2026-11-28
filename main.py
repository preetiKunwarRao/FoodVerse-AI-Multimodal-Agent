import os, json, tempfile, cv2
import numpy as np
import time
from PIL import Image
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from groq import Groq
from dotenv import load_dotenv

load_dotenv()
app = FastAPI(title="FoodVerse AI Multimodal Backend")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def get_groq_text_model():
    for m in groq_client.models.list().data:
        mid = str(m.id).lower()
        if not any(x in mid for x in ["whisper", "orpheus", "guard", "tts", "embed", "scout"]):
            return str(m.id)
    return "openai/gpt-oss-120b"
import time
import time
import time

def ask_gemini_vision(pil_img, prompt: str):
    # Direct sabse fast vision models (no models.list delay, no sleep)
    fast_models = ["gemini-3.1-flash-lite", "gemma-3-27b-it", "gemini-3.8-flash"]
    last_err = None

    for m_name in fast_models:
        try:
            if "gemma" in m_name:
                res = gemini_client.models.generate_content(model=m_name, contents=[pil_img, prompt])
            else:
                res = gemini_client.models.generate_content(
                    model=m_name,
                    contents=[pil_img, prompt],
                    config={"response_mime_type": "application/json"}
                )
            if res and res.text:
                raw = res.text.strip()
                if "```" in raw:
                    parts = raw.split("```")
                    raw = parts if len(parts) > 1 else parts
                    if raw.startswith("json"):
                        raw = raw[4:].strip()
                return json.loads(raw)
        except Exception as e:
            last_err = e
            continue

    raise ValueError(f"Vision server busy: {last_err}")

def extract_cv_and_pil(file_bytes: bytes, is_video: bool = False):
    if is_video:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as t:
            t.write(file_bytes)
            vpath = t.name
        cap = cv2.VideoCapture(vpath)
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) // 2)
        _, img = cap.read()
        cap.release()
        os.remove(vpath)
    else:
        img = cv2.imdecode(np.frombuffer(file_bytes, np.uint8), cv2.IMREAD_COLOR)

    if img is None:
        raise ValueError("Media file read nahi ho payi.")

    # Fast resize (512x512) taaki 3-5 second mein result aa jaye
    small_img = cv2.resize(img, (512, 512), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(small_img, cv2.COLOR_BGR2GRAY)
    bright = round(float(np.mean(gray)), 1)
    sharp = round(float(cv2.Laplacian(gray, cv2.CV_64F).var()), 1)
    pil_img = Image.fromarray(cv2.cvtColor(small_img, cv2.COLOR_BGR2RGB))

    return pil_img, {
        "brightness": bright,
        "sharpness": sharp,
        "status": "Clear & Sharp" if bright > 45 and sharp > 35 else "Low Light / Blurry"
    }

@app.post("/analyze-multimodal")
async def analyze_multimodal(
    media_type: str = Form("image"), file: UploadFile = File(None), audio_file: UploadFile = File(None),
    user_goal: str = Form("Health"), diet_preference: str = Form("Any"),
    user_weight: str = Form("60"), has_sugar_concern: str = Form("Moderate"), allergies: str = Form("None")
):
    try:
        voice_txt = ""
        if audio_file:
            with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as t:
                t.write(await audio_file.read())
                apath = t.name
            with open(apath, "rb") as f:
                voice_txt = groq_client.audio.transcriptions.create(file=(apath, f.read()), model="whisper-large-v3-turbo").text
            os.remove(apath)

        if not file:
            raise ValueError("Kripya pehle koi photo ya video upload karein.")

        pil_img, cv_info = extract_cv_and_pil(await file.read(), is_video=(media_type == "video"))

        prompt = f"""Look closely at this image with 100% honesty and identify EVERY single item visible.
User Profile -> Weight: {user_weight}kg, Goal: '{user_goal}', Diet: '{diet_preference}', Sugar Concern: '{has_sugar_concern}', Allergies: '{allergies}'.
User Voice Note: '{voice_txt or "None"}'.

Provide the dish name and personal health advice in BOTH English and Hindi (Devanagari script).
Return ONLY valid JSON:
{{
  "dish_name": "Exact name of all items in English with emojis",
  "dish_name_hindi": "सभी खाद्य पदार्थों का नाम शुद्ध हिंदी में",
  "calories_num": <integer>,
  "sugar_grams_num": <integer>,
  "should_eat": {{
    "decision": "Yes, Definitely Eat ✅ / Eat in Moderation ⚠️ / Avoid ❌",
    "decision_hindi": "हाँ, ज़रूर खाएँ ✅ / थोड़ी मात्रा में खाएँ ⚠️ / परहेज़ करें (Avoid) ❌",
    "reason": "Clear English health advice based on the image and user profile.",
    "reason_hindi": "तस्वीर और यूज़र की सेहत (वज़न, लक्ष्य और शुगर) के अनुसार स्पष्ट और सरल हिंदी में व्यक्तिगत सलाह।"
  }},
  "nutrition": {{
    "calories": "<num> kcal",
    "protein": "<num>g",
    "carbs": "<num>g",
    "fats": "<num>g",
    "sugar": "<num>g (Low / Moderate / High Sugar)",
    "fiber": "<num>g"
  }},
  "freshness": {{"score": "<score>/100", "status": "Fresh / Stale / N/A", "visual_signs": "True visual observation"}},
  "hygiene": {{"rating": "High / Medium / Low", "notes": "True hygiene observation"}}
}}"""

        data = ask_gemini_vision(pil_img, prompt)
        return {"opencv_analysis": cv_info, "ai_insights": data}
    except Exception as e:
        print("BACKEND ERROR:", str(e))
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/cooking-assistant")
async def cooking_assistant(
    ingredients_text: str = Form(""), file: UploadFile = File(None),
    user_goal: str = Form("Weight Loss"), diet_preference: str = Form("Vegetarian"), allergies: str = Form("None")
):
    try:
        prompt = f"""You are a world-class Master Chef AI. Look at the uploaded image (if any) and the listed ingredients: '{ingredients_text or "all visible ingredients in the image"}'.
User Goal: '{user_goal}', Diet: '{diet_preference}', Allergies: '{allergies}'.

Rules:
1. Suggest 2 creative, healthy recipes (Indian or Global cuisine—whatever fits the exact ingredients best!).
2. Keep emojis INSIDE the double quotes of the title string (never outside quotes).
3. Write clear, easy steps in simple Hinglish + Hindi mix.

Return ONLY valid JSON without markdown backticks:
{{
  "recipes": [
    {{
      "title": "Dish 1 Name in English & Hindi 🥗",
      "prep_time": "15 mins",
      "calories": "280 kcal",
      "steps": ["Step 1...", "Step 2...", "Step 3..."]
    }},
    {{
      "title": "Dish 2 Name in English & Hindi 🍲",
      "prep_time": "20 mins",
      "calories": "320 kcal",
      "steps": ["Step 1...", "Step 2...", "Step 3..."]
    }}
  ]
}}"""
        if file:
            pil_img, _ = extract_cv_and_pil(await file.read(), False)
            return ask_gemini_vision(pil_img, prompt)

        res = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=get_groq_text_model(),
            temperature=0.4
        )
        raw = next(iter(res.choices)).message.content.strip()
        if "```" in raw:
            parts = raw.split("```")
            raw = parts if len(parts) > 1 else parts
            if raw.startswith("json"):
                raw = raw[4:].strip()
        return json.loads(raw)
    except Exception as e:
        print("CHEF ERROR:", str(e))
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/kitchen-voice-qa")
async def kitchen_voice_qa(question: str = Form(...), recipe_context: str = Form("Indian Cooking")):
    try:
        res = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": f"Answer in 2 short Hinglish sentences without emojis for {recipe_context}: {question}"}],
            model=get_groq_text_model()
        )
        return {"answer": next(iter(res.choices)).message.content.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/meal-planner")
async def meal_planner(
    user_weight: str = Form("60"), target_weight: str = Form("50"),
    user_goal: str = Form("Weight Loss"), diet_preference: str = Form("Vegetarian"),
    sugar_concern: str = Form("Moderate"), allergies: str = Form("None")
):
    try:
        prompt = f"""You are an expert Clinical Nutritionist AI. Analyze this user's exact profile and create a completely original, dynamic full-day schedule from waking up until bedtime:
- Current Weight: {user_weight} kg
- Target Weight: {target_weight} kg
- Health Goal: {user_goal}
- Diet Preference: {diet_preference}
- Sugar / Diabetes Status: {sugar_concern}
- Allergies (Strictly Exclude): {allergies}

Instructions:
1. Calculate realistic daily calories and water intake needed to go from {user_weight} kg to {target_weight} kg safely.
2. Decide the best 5 to 6 meal timings and dishes based purely on the user's goal, diet, sugar status, and allergies.
3. For every meal, list the exact Vitamins, Minerals, and Macros it provides.
4. Write in simple Hindi + English mix (Hinglish) so it is easy to read. Do NOT put emojis inside JSON keys.

Return ONLY valid JSON with these exact keys:
{{
  "daily_calories": "Calculated kcal",
  "water_intake": "Calculated liters",
  "daily_vitamins_minerals": [
    "Key Vitamin or Mineral 1 with role",
    "Key Vitamin or Mineral 2 with role",
    "Key Vitamin or Mineral 3 with role",
    "Key Vitamin or Mineral 4 with role"
  ],
  "meals": [
    {{
      "time": "Meal time and slot name",
      "dish": "Personalized dish name and portion",
      "calories": "Meal kcal",
      "nutrients": "Vitamins, Minerals & Macros in this meal",
      "why": "How this helps achieve {target_weight} kg and manage {sugar_concern} sugar"
    }}
  ],
  "key_insights": [
    "Personalized insight 1 based on {user_weight}kg to {target_weight}kg",
    "Personalized insight 2 based on {sugar_concern} sugar and {allergies}"
  ]
}}"""

        res = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=get_groq_text_model(),
            response_format={"type": "json_object"},
            temperature=0.6
        )
        data = json.loads(next(iter(res.choices)).message.content)

        # Safe formatting so React never crashes
        data["daily_calories"] = str(data.get("daily_calories", "Calculated by AI"))
        data["water_intake"] = str(data.get("water_intake", "3.0 Liters"))
        data["daily_vitamins_minerals"] = [
            x if isinstance(x, str) else " - ".join(str(v) for v in x.values())
            for x in data.get("daily_vitamins_minerals", [])
        ]
        data["key_insights"] = [
            x if isinstance(x, str) else " - ".join(str(v) for v in x.values())
            for x in data.get("key_insights", [])
        ]
        if not isinstance(data.get("meals"), list):
            data["meals"] = []

        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/dish-recipe")
async def get_dish_recipe(
    dish_name: str = Form(...),
    user_goal: str = Form("Health"),
    diet_preference: str = Form("Vegetarian")
):
    try:
        prompt = f"""Provide the authentic home recipe for '{dish_name}' (Goal: {user_goal}, Diet: {diet_preference}) in simple Hinglish + Hindi.
Do NOT use emojis. Return ONLY valid JSON with simple string arrays:
{{
  "title": "{dish_name} Recipe (Hindi & English)",
  "prep_time": "25 mins",
  "calories": "220 kcal per serving",
  "ingredients": ["Ingredient 1 with quantity", "Ingredient 2 with quantity"],
  "steps": ["Step 1...", "Step 2...", "Step 3..."],
  "chef_tip": "Ek khaas cooking tip Hindi mein."
}}"""
        res = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=get_groq_text_model(),
            response_format={"type": "json_object"},
            temperature=0.3
        )
        data = json.loads(next(iter(res.choices)).message.content)

        # Crash-proof: har ingredient aur step ko saaf string mein badalna taaki React page kabhi white na ho
        raw_ing = data.get("ingredients", [])
        data["ingredients"] = [
            x if isinstance(x, str) else " - ".join(str(v) for v in x.values())
            for x in (raw_ing if isinstance(raw_ing, list) else [raw_ing])
        ]

        raw_steps = data.get("steps", [])
        data["steps"] = [
            x if isinstance(x, str) else " - ".join(str(v) for v in x.values())
            for x in (raw_steps if isinstance(raw_steps, list) else [raw_steps])
        ]

        data.setdefault("title", f"{dish_name} Recipe")
        data.setdefault("prep_time", "25 mins")
        data.setdefault("calories", "220 kcal")
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

