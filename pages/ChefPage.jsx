import { useState, useEffect } from 'react';
import axios from 'axios';

export function ChefPage({ user, savedRecipes, setSavedRecipes, speakText }) {
  const [chefMode, setChefMode] = useState('dish');
  const [dishQuery, setDishQuery] = useState('');
  const [singleDishRecipe, setSingleDishRecipe] = useState(null);
  const [dishListening, setDishListening] = useState(false);

  const [ingredientsText, setIngredientsText] = useState('');
  const [ingFile, setIngFile] = useState(null);
  const [ingPreview, setIngPreview] = useState(null);
  const [recipes, setRecipes] = useState([]);

  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [voiceQuestion, setVoiceQuestion] = useState('');
  const [chefAnswer, setChefAnswer] = useState('');
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setSeconds((p) => p + 1), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const handleFetchDishRecipe = async (spokenDish) => {
    const target = typeof spokenDish === 'string' ? spokenDish : dishQuery;
    if (!target.trim()) return alert('Dish ka naam likhein ya bolein! (Jaise: Kaju Katli)');
    setSeconds(0);
    setLoading(true);
    setSingleDishRecipe(null);

    const fd = new FormData();
    fd.append('dish_name', target);
    fd.append('user_goal', user.goal || 'Health');
    fd.append('diet_preference', user.diet || 'Vegetarian');

    try {
      const res = await axios.post('http://localhost:8000/dish-recipe', fd);
      setSingleDishRecipe(res.data);
    } catch (err) {
      alert('Error: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const startDishVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Mic support nahi hai, box mein type karein!');
    const rec = new SR();
    rec.lang = 'hi-IN';
    rec.onstart = () => setDishListening(true);
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setDishQuery(text);
      handleFetchDishRecipe(text);
    };
    rec.onend = () => setDishListening(false);
    rec.start();
  };

  const handleGetRecipes = async () => {
    if (!ingredientsText.trim() && !ingFile) return alert('Samagri likhein ya photo upload karein!');
    setSeconds(0);
    setLoading(true);
    const fd = new FormData();
    fd.append('ingredients_text', ingredientsText);
    if (ingFile) fd.append('file', ingFile);
    fd.append('user_goal', user.goal || 'Weight Loss');
    fd.append('diet_preference', user.diet || 'Vegetarian');
    fd.append('allergies', user.allergies || 'None');

    try {
      const res = await axios.post('http://localhost:8000/cooking-assistant', fd);
      setRecipes(res.data.recipes || []);
    } catch (err) {
      alert('Error: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const askVoiceChef = async (qText) => {
    const q = typeof qText === 'string' ? qText : voiceQuestion;
    if (!q.trim()) return alert('Sawal likhein ya bolein!');
    const fd = new FormData();
    fd.append('question', q);
    fd.append('recipe_context', singleDishRecipe?.title || recipes[0]?.title || 'Cooking');

    try {
      const res = await axios.post('http://localhost:8000/kitchen-voice-qa', fd);
      setChefAnswer(res.data.answer);
      speakText(res.data.answer);
    } catch (err) {
      alert('Voice Error: ' + (err.response?.data?.detail || err.message));
    }
  };

  const startQAVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Mic support nahi hai, box mein likhein!');
    const rec = new SR();
    rec.lang = 'hi-IN';
    rec.onstart = () => setListening(true);
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setVoiceQuestion(text);
      askVoiceChef(text);
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className="card">
      <h2>👩‍🍳 AI Master Chef & World Recipe Studio</h2>
      <div className="mode-tabs" style={{ margin: '16px 0 20px' }}>
        <button className={`tab-btn ${chefMode === 'dish' ? 'active' : ''}`} onClick={() => setChefMode('dish')}>
          🌍 Kisi Bhi Dish Ki Recipe Poochein
        </button>
        <button className={`tab-btn ${chefMode === 'ingredients' ? 'active' : ''}`} onClick={() => setChefMode('ingredients')}>
          🥕 Ghar Ki Samagri Se Banayein
        </button>
      </div>

      {chefMode === 'dish' && (
        <div>
          <p style={{ color: '#70344c', marginBottom: '12px' }}>
            Duniya ki kisi bhi dish ka naam bolein ya likhein (jaise: <strong>Kaju Katli, Dal Baati, Momos, Pasta</strong>):
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <input
              type="text"
              style={{ flex: 1, minWidth: '220px', padding: '12px', borderRadius: '14px', border: '2px solid #ffb3c6' }}
              placeholder="Dish ka naam likhein... (Jaise: Kaju Katli)"
              value={dishQuery}
              onChange={(e) => setDishQuery(e.target.value)}
            />
            <button className="record-btn" onClick={startDishVoice}>
              {dishListening ? '🔴 Sun Raha Hoon...' : '🎙️ Bolkar Batayein'}
            </button>
          </div>

          <button className="primary-btn" style={{ width: '100%' }} onClick={() => handleFetchDishRecipe()} disabled={loading}>
            {loading ? `⏳ Recipe Taiyar Ho Rahi Hai... (${seconds}s)` : '✨ Is Dish Ki Puri Recipe Banayein'}
          </button>

          {singleDishRecipe && (
            <div className="result-box" style={{ marginTop: '20px', borderLeftColor: '#ff2a70' }}>
              <h2>{singleDishRecipe.title}</h2>
              <p style={{ color: '#802046', margin: '6px 0 12px', fontWeight: '600' }}>
                ⏱️ {singleDishRecipe.prep_time} | 🔥 {singleDishRecipe.calories}
              </p>
              <div className="grid-2">
                <div style={{ background: '#fff', padding: '12px', borderRadius: '12px' }}>
                  <h4 style={{ color: '#a4133c', marginBottom: '6px' }}>🛒 सामग्री (Ingredients):</h4>
                  <ul style={{ paddingLeft: '18px', lineHeight: '1.6' }}>
                    {singleDishRecipe.ingredients?.map((it, i) => <li key={i}>{it}</li>)}
                  </ul>
                </div>
                <div style={{ background: '#fff', padding: '12px', borderRadius: '12px' }}>
                  <h4 style={{ color: '#006266', marginBottom: '6px' }}>👨‍🍳 बनाने की विधि (Steps):</h4>
                  <ol style={{ paddingLeft: '18px', lineHeight: '1.6' }}>
                    {singleDishRecipe.steps?.map((st, i) => <li key={i}>{st}</li>)}
                  </ol>
                </div>
              </div>
              {singleDishRecipe.chef_tip && (
                <p style={{ marginTop: '12px', background: '#fff0f5', padding: '10px', borderRadius: '10px' }}>
                  💡 <strong>Chef Tip:</strong> {singleDishRecipe.chef_tip}
                </p>
              )}
              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button className="save-btn" onClick={() => { setSavedRecipes([singleDishRecipe, ...savedRecipes]); alert('Saved! ❤️'); }}>
                  ❤️ Save Recipe
                </button>
                <button className="nav-btn active" onClick={() => speakText(`${singleDishRecipe.title}. ${singleDishRecipe.steps?.join('. ')}`)}>
                  🔊 आवाज़ में सुनें
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {chefMode === 'ingredients' && (
        <div>
          <div className="grid-2">
            <div className="form-group">
              <label>🥕 Samagri (Ingredients) Likhein:</label>
              <textarea
                rows="4"
                placeholder="Jaise: Paneer, Shimla mirch, Tamatar, Pyaz..."
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
              />
            </div>

            <label className="upload-area" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', marginBottom: 0 }}>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.item(0);
                  if (f) { setIngFile(f); setIngPreview(URL.createObjectURL(f)); }
                }}
                hidden
              />
              {ingPreview ? (
                <img src={ingPreview} alt="Ingredients" style={{ maxHeight: '130px', borderRadius: '12px' }} />
              ) : (
                <div>
                  <div style={{ fontSize: '2rem' }}>🥦🍅📸</div>
                  <p style={{ fontWeight: '600' }}>Ya Sabziyon Ki Photo Upload Karein</p>
                </div>
              )}
            </label>
          </div>

          <button className="primary-btn" style={{ width: '100%', marginTop: '14px' }} onClick={handleGetRecipes} disabled={loading}>
            {loading ? `⏳ Recipes Ban Rahi Hain... (${seconds}s)` : '🍳 Generate Healthy Recipes'}
          </button>

          {recipes.length > 0 && (
            <div className="grid-2" style={{ marginTop: '20px' }}>
              {recipes.map((rec, idx) => (
                <div key={idx} className="result-box">
                  <h3>{rec.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: '#802046', margin: '6px 0' }}>⏱️ {rec.prep_time} | 🔥 {rec.calories}</p>
                  <ul style={{ paddingLeft: '18px', lineHeight: '1.6' }}>
                    {rec.steps?.map((st, sIdx) => <li key={sIdx}>{st}</li>)}
                  </ul>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button className="save-btn" onClick={() => { setSavedRecipes([rec, ...savedRecipes]); alert('Saved! ❤️'); }}>❤️ Save</button>
                    <button className="nav-btn" onClick={() => speakText(`${rec.title}. ${rec.steps?.join('. ')}`)}>🔊 Sunein</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: '26px', background: '#fff0f5', padding: '18px', borderRadius: '18px', border: '2px solid #ffc2d1' }}>
        <h3>🎙️ Hands-Free Kitchen Voice Q&A</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
          <input
            type="text"
            style={{ flex: 1, minWidth: '220px', padding: '12px', borderRadius: '14px', border: '2px solid #ffb3c6' }}
            placeholder="Cooking sawal likhein..."
            value={voiceQuestion}
            onChange={(e) => setVoiceQuestion(e.target.value)}
          />
          <button className="record-btn" onClick={startQAVoice}>{listening ? '🔴 Sun Raha Hoon...' : '🎙️ Bolkar Poochein'}</button>
          <button className="primary-btn" style={{ padding: '10px 20px' }} onClick={() => askVoiceChef()}>Ask Chef ➡️</button>
        </div>

        {chefAnswer && (
          <div className="result-box" style={{ marginTop: '12px' }}>
            <strong>👩‍🍳 Chef Ka Jawab:</strong>
            <p style={{ marginTop: '6px' }}>{chefAnswer}</p>
            <button className="nav-btn active" style={{ marginTop: '8px' }} onClick={() => speakText(chefAnswer)}>🔊 Dubara Sunein</button>
          </div>
        )}
      </div>
    </div>
  );
}
