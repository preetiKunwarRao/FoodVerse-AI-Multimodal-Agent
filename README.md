# 🍱 FoodVerse AI – Multimodal Food Intelligence Agent

FoodVerse AI is a full-stack multimodal AI platform built using **React.js, FastAPI, OpenCV, Google Gemini Vision, and Groq AI**. It analyzes food images, videos, voice notes, and text to provide real-time nutrition breakdown, freshness & hygiene inspection, smart recipe generation, and personalized meal planning.

## 🚀 Key Features
1. **Multimodal Food Recognition & Nutrition Analysis**: Upload photos, live webcam captures, or videos with optional voice notes to identify all food items and calculate calories, sugar, protein, carbs, and fats in English & Hindi.
2. **Food Freshness & Restaurant Hygiene Lab**: Uses OpenCV (brightness & sharpness metrics) and Vision AI to inspect food freshness and hygiene compliance.
3. **AI Master Chef & World Recipe Studio**: Generates step-by-step recipes from available fridge ingredients/photos or any requested global dish with hands-free voice Q&A.
4. **Smart Time & Vitamin Meal Planner**: Analyzes user weight, target weight, health goals, diet preferences, sugar concerns, and allergies to create a full-day schedule with essential vitamins and minerals.
5. **Actionable Dashboard & History**: Tracks daily calorie/sugar intake, saved recipes, and past scans.

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, Axios, Web Speech API (Voice Input & Text-to-Speech)
- **Backend**: Python, FastAPI, Uvicorn, OpenCV (`cv2`), NumPy, Pillow
- **AI Models**: Google Gemini Vision (`gemini-3.1-flash-lite` / `gemma-3-27b-it`), Groq LLM & Whisper (`whisper-large-v3-turbo`)

## ⚙️ Local Setup Instructions
### 1. Backend Setup
```bash
cd backend
pip install fastapi uvicorn python-multipart opencv-python numpy pillow google-genai groq python-dotenv
# Add GEMINI_API_KEY and GROQ_API_KEY in backend/.env
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup
```bash
cd frontend/myapp
npm install
npm run dev
```
