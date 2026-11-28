import { useState, useEffect } from 'react';
import axios from 'axios';

export function PlannerPage({ user, speakText }) {
  const [mealPlan, setMealPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setSeconds((p) => p + 1), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const handleGeneratePlan = async () => {
    setSeconds(0);
    setLoading(true);
    setMealPlan(null);

    const formData = new FormData();
    formData.append('user_weight', user?.currentWeight || '60');
    formData.append('target_weight', user?.targetWeight || '50');
    formData.append('user_goal', user?.goal || 'Weight Loss');
    formData.append('diet_preference', user?.diet || 'Vegetarian');
    formData.append('sugar_concern', user?.sugarConcern || 'Moderate');
    formData.append('allergies', user?.allergies || 'None');

    try {
      const res = await axios.post('http://localhost:8000/meal-planner', formData);
      setMealPlan(res.data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      alert('Error: ' + (typeof detail === 'string' ? detail : err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>📅 AI Personalized Time & Vitamin Meal Planner</h2>
      <p style={{ color: '#70344c', margin: '8px 0 18px' }}>
        AI aapki saved profile ke mutabik subah se raat tak ka sटीक time-table aur zaroori <strong>Vitamins & Minerals</strong> plan khud taiyar karega!
      </p>

      <button className="primary-btn" style={{ width: '100%' }} onClick={handleGeneratePlan} disabled={loading}>
        {loading ? `⏳ AI Aapka Full-Day Plan Bana Raha Hai... (${seconds}s)` : '✨ Generate My Full-Day Time & Vitamin Plan'}
      </button>

      {mealPlan && (
        <div style={{ marginTop: '24px' }}>
          <div className="verdict-banner" style={{ marginBottom: '20px' }}>
            <h3>🎯 Daily Nutrition & Hydration Target</h3>
            <div className="nutrient-pills" style={{ margin: '10px 0' }}>
              <span className="n-pill">🔥 Daily Calories: {mealPlan.daily_calories}</span>
              <span className="n-pill">💧 Water Intake: {mealPlan.water_intake}</span>
            </div>

            <h4 style={{ color: '#802046', marginTop: '12px', marginBottom: '8px' }}>
              💊 Essential Vitamins & Minerals For You:
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {mealPlan.daily_vitamins_minerals?.map((vm, i) => (
                <span key={i} className="n-pill" style={{ background: '#fff0f5', borderColor: '#ff758f' }}>
                  ✨ {vm}
                </span>
              ))}
            </div>

            {speakText && (
              <button
                className="nav-btn active"
                style={{ marginTop: '14px' }}
                onClick={() =>
                  speakText(
                    `Aapka personalized diet plan taiyar hai. ${mealPlan.meals
                      ?.map((m) => `${m.time} par ${m.dish}`)
                      .join('. ')}`
                  )
                }
              >
                🔊 Poora Time-Table Awaaz Mein Sunein
              </button>
            )}
          </div>

          <div className="grid-2">
            {mealPlan.meals?.map((meal, index) => (
              <div key={index} className="result-box" style={{ borderLeftColor: index % 2 === 0 ? '#ff2a70' : '#00b894' }}>
                <span style={{ background: '#ffe5ec', color: '#a4133c', padding: '4px 10px', borderRadius: '10px', fontSize: '0.82rem', fontWeight: '700' }}>
                  ⏰ {meal.time}
                </span>
                <h3 style={{ marginTop: '8px', color: '#4a1c2f' }}>{meal.dish}</h3>
                <p style={{ fontSize: '0.88rem', color: '#ff2a70', fontWeight: '600', margin: '4px 0' }}>
                  🔥 {meal.calories} | 🧬 {meal.nutrients}
                </p>
                <p style={{ fontSize: '0.9rem', color: '#5c1632', marginTop: '6px' }}>
                  💡 <strong>Benefit:</strong> {meal.why}
                </p>
              </div>
            ))}
          </div>

          {mealPlan.key_insights?.length > 0 && (
            <div className="result-box" style={{ marginTop: '20px', background: '#fff0f5' }}>
              <h4>🌟 AI Personal Health Insights:</h4>
              <ul style={{ paddingLeft: '18px', marginTop: '8px', lineHeight: '1.7' }}>
                {mealPlan.key_insights.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
