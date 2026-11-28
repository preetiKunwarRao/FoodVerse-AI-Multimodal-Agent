import React, { useState } from 'react';

export function ProfilePage({ user, setUser, scanHistory, savedRecipes, speakText }) {
  const [tab, setTab] = useState('settings');

  return (
    <div className="card">
      <h2>👤 User Profile, Settings & Saved History ({user.name})</h2>
      <div className="mode-tabs" style={{ marginTop: '14px' }}>
        <button className={`tab-btn ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>⚙️ Edit Preferences</button>
        <button className={`tab-btn ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>🕒 Scan History ({scanHistory.length})</button>
        <button className={`tab-btn ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>❤️ Saved Recipes ({savedRecipes.length})</button>
      </div>

      {tab === 'settings' && (
        <div>
          <div className="grid-2">
            <div className="form-group"><label>👤 Name</label><input type="text" value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} /></div>
            <div className="form-group"><label>📧 Email</label><input type="email" value={user.email} onChange={(e) => setUser({ ...user, email: e.target.value })} /></div>
            <div className="form-group"><label>⚖️ Current Weight (kg)</label><input type="number" value={user.currentWeight} onChange={(e) => setUser({ ...user, currentWeight: e.target.value })} /></div>
            <div className="form-group"><label>🎯 Target Weight (kg)</label><input type="number" value={user.targetWeight} onChange={(e) => setUser({ ...user, targetWeight: e.target.value })} /></div>
            <div className="form-group">
              <label>🍽️ Diet Type</label>
              <select value={user.diet} onChange={(e) => setUser({ ...user, diet: e.target.value })}>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
              </select>
            </div>
            <div className="form-group">
              <label>⚠️ Allergies</label>
              <input type="text" value={user.allergies} onChange={(e) => setUser({ ...user, allergies: e.target.value })} />
            </div>
          </div>
          <button className="primary-btn" onClick={() => alert('✅ Settings Saved!')}>💾 Save Settings</button>
        </div>
      )}

      {tab === 'history' && (
        <div>
          {scanHistory.map((item) => (
            <div key={item.id} className="history-item">
              <div><strong>{item.name}</strong><div style={{ fontSize: '0.84rem' }}>{item.date} • {item.decision}</div></div>
              <div><strong>{item.calories} kcal</strong> • Sugar: {item.sugar}g</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'saved' && (
        <div className="grid-2">
          {savedRecipes.map((rec, i) => (
            <div key={i} className="result-box" style={{ borderLeftColor: '#ff7675' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h4>{rec.title}</h4>
                <button className="nav-btn active" onClick={() => speakText(`${rec.title}. ${rec.steps.join('. ')}`)}>🔊 Sunein</button>
              </div>
              <ol style={{ paddingLeft: '18px', fontSize: '0.88rem', marginTop: '8px' }}>
                {rec.steps.map((s, idx) => <li key={idx}>{s}</li>)}
              </ol>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
