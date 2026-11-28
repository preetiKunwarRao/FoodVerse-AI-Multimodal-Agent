

export function HomePage({ setPage }) {
  return (
    <div className="card hero">
      <div className="hero-emojis">🥗 🥑 🍓 🍜 🧁</div>
      <h1>Welcome to <span>FoodVerse AI</span></h1>
      <p>
        <strong>"Your Multimodal AI Nutritionist, Hygiene Inspector & Hands-Free Kitchen Chef!"</strong><br />
        Live Webcam, Photo, Video aur Voice ke zariye apne khane ki Calories, Sugar, Freshness aur Personal Health Advice paayein.
      </p>
      <button className="primary-btn" onClick={() => setPage('auth')}>🚀 Get Started Now</button>

      <h2 style={{ marginTop: '40px' }}>⚙️ System Kaise Kaam Karta Hai?</h2>
      <div className="steps-grid">
        <div className="step-box">
          <div style={{ fontSize: '2.3rem', marginBottom: '8px' }}>📷🎥🎙️</div>
          <h4>1. Multimodal Input</h4>
          <p style={{ fontSize: '0.86rem', color: '#70344c', marginTop: '6px' }}>
            Webcam, Photo, Video aur Voice se meal scan karein.
          </p>
        </div>
        <div className="step-box">
          <div style={{ fontSize: '2.3rem', marginBottom: '8px' }}>👁️🔬</div>
          <h4>2. OpenCV Vision</h4>
          <p style={{ fontSize: '0.86rem', color: '#70344c', marginTop: '6px' }}>
            Image clarity, brightness aur video frames ka analysis.
          </p>
        </div>
        <div className="step-box">
          <div style={{ fontSize: '2.3rem', marginBottom: '8px' }}>🧠✨</div>
          <h4>3. Meta LLaMA AI</h4>
          <p style={{ fontSize: '0.86rem', color: '#70344c', marginTop: '6px' }}>
            Sugar, Calories, Freshness aur Eat/Avoid advice.
          </p>
        </div>
        <div className="step-box">
          <div style={{ fontSize: '2.3rem', marginBottom: '8px' }}>🗣️👩‍🍳</div>
          <h4>4. Hands-Free Chef</h4>
          <p style={{ fontSize: '0.86rem', color: '#70344c', marginTop: '6px' }}>
            Bolkar sawal poochein aur awaaz mein jawab sunein.
          </p>
        </div>
      </div>
    </div>
  );
}

export function AuthPage({ user, setUser, isSignup, setIsSignup, setPage }) {
  const handleContinue = () => {
    if (!user.email.trim()) {
      alert('Kripya apna Email ID darj karein! 📧');
      return;
    }
    if (isSignup && !user.name.trim()) {
      alert('Kripya apna Full Name likhein! 👤');
      return;
    }
    if (!isSignup && !user.name.trim()) {
      const extractedName = user.email.split('@');
      setUser({
        ...user,
        name: extractedName.charAt(0).toUpperCase() + extractedName.slice(1)
      });
    }
    setPage('onboarding');
  };

  return (
    <div className="card form-container">
      <h2 style={{ textAlign: 'center', marginBottom: '18px' }}>
        {isSignup ? '🎉 Create New Account' : '🔐 Welcome Back! Login'}
      </h2>

      {isSignup && (
        <div className="form-group">
          <label>👤 Full Name</label>
          <input
            type="text"
            autoComplete="off"
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
            placeholder="Apna poora naam likhein..."
          />
        </div>
      )}

      <div className="form-group">
        <label>📧 Email ID</label>
        <input
          type="email"
          autoComplete="off"
          value={user.email}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
          placeholder="apnaemail@gmail.com"
        />
      </div>

      <div className="form-group">
        <label>🔑 Password</label>
        <input
          type="password"
          autoComplete="new-password"
          placeholder="Apna password likhein..."
        />
      </div>

      <button className="primary-btn" style={{ width: '100%' }} onClick={handleContinue}>
        {isSignup ? 'Sign Up & Setup Profile ➡️' : 'Login & Continue ➡️'}
      </button>

      <p
        style={{ textAlign: 'center', marginTop: '14px', color: '#ff2a70', cursor: 'pointer', fontWeight: '600' }}
        onClick={() => setIsSignup(!isSignup)}
      >
        {isSignup ? 'Already have an account? Login' : 'New here? Create an Account'}
      </p>
    </div>
  );
}

export function OnboardingPage({ user, setUser, totalCaloriesToday, totalSugarToday, setPage }) {
  const handleSaveProfile = () => {
    if (!user.currentWeight || !user.targetWeight || !user.goal || !user.diet || !user.sugarConcern || !user.dailyCalorieTarget) {
      alert('Kripya apni saari details (Weight, Goal, Diet, Sugar aur Daily Calorie Target) khud bharein! 📋');
      return;
    }
    setPage('scanner');
  };

  return (
    <div className="card">
      <h2>📋 Health Profile & Daily Summary ({user.name || 'New User'})</h2>
      <p style={{ color: '#70344c', marginBottom: '15px', fontSize: '0.92rem' }}>
        Apni saari health details khud bharein taaki AI aapke hisaab se sahi advice de sake:
      </p>

      {/* Live Daily Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <span>🔥 Aaj Ki Calories</span>
          <h3>{totalCaloriesToday} / {user.dailyCalorieTarget || 0} kcal</h3>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ffccd5, #ff85a1)' }}>
          <span>🍬 Aaj Ki Total Sugar</span>
          <h3>{totalSugarToday}g</h3>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #fff0f5, #ffe5ec)' }}>
          <span>⚖️ Weight Goal</span>
          <h3>
            {user.currentWeight ? `${user.currentWeight}kg` : '--'} ➡️ {user.targetWeight ? `${user.targetWeight}kg` : '--'}
          </h3>
        </div>
      </div>

      {/* Fully Blank User-Filled Form */}
      <div className="grid-2" style={{ marginTop: '18px' }}>
        <div className="form-group">
          <label>⚖️ Current Weight (kg)</label>
          <input
            type="number"
            placeholder="Apna current weight likhein (e.g. 65)"
            value={user.currentWeight}
            onChange={(e) => setUser({ ...user, currentWeight: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>🎯 Target Weight (kg)</label>
          <input
            type="number"
            placeholder="Apna target weight likhein (e.g. 58)"
            value={user.targetWeight}
            onChange={(e) => setUser({ ...user, targetWeight: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>🏃‍♀️ Fitness Goal</label>
          <select value={user.goal} onChange={(e) => setUser({ ...user, goal: e.target.value })}>
            <option value="">-- Apna Goal Chunein --</option>
            <option value="Weight Loss & Calorie Deficit">🥗 Weight Loss (Calorie Deficit)</option>
            <option value="Muscle Gain & High Protein">💪 Muscle Gain & High Protein</option>
            <option value="Sugar Control & Healthy Diet">🩺 Sugar Control & Healthy Eating</option>
            <option value="Maintain Healthy Weight">⚖️ Maintain Healthy Weight</option>
          </select>
        </div>

        <div className="form-group">
          <label>🍽️ Diet Preference</label>
          <select value={user.diet} onChange={(e) => setUser({ ...user, diet: e.target.value })}>
            <option value="">-- Apni Diet Chunein --</option>
            <option value="Vegetarian">🥬 Pure Vegetarian</option>
            <option value="Non-Vegetarian">🍗 Non-Vegetarian</option>
            <option value="Eggetarian">🥚 Eggetarian</option>
            <option value="Vegan">🌱 Vegan</option>
          </select>
        </div>

        <div className="form-group">
          <label>🍬 Sugar / Diabetes Concern</label>
          <select value={user.sugarConcern} onChange={(e) => setUser({ ...user, sugarConcern: e.target.value })}>
            <option value="">-- Sugar Preference Chunein --</option>
            <option value="Yes (Strict Low Sugar)">Yes — Strict Low Sugar</option>
            <option value="Moderate (Avoid Extra Sweets)">Moderate — Avoid Extra Sweets</option>
            <option value="No Restrictions">No Restrictions</option>
          </select>
        </div>

        <div className="form-group">
          <label>🔥 Daily Calorie Limit (kcal)</label>
          <input
            type="number"
            placeholder="Apni daily calorie limit likhein (e.g. 1600)"
            value={user.dailyCalorieTarget}
            onChange={(e) => setUser({ ...user, dailyCalorieTarget: e.target.value })}
          />
        </div>

        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label>🚫 Food Allergies (Agar koi allergy ho toh likhein, warna 'None' likhein)</label>
          <input
            type="text"
            placeholder="Jaise: Peanuts, Milk/Dairy, Gluten, ya None..."
            value={user.allergies}
            onChange={(e) => setUser({ ...user, allergies: e.target.value })}
          />
        </div>
      </div>

      <button className="primary-btn" onClick={handleSaveProfile}>
        Save My Profile & Go to Food Scanner 📸 ➡️
      </button>
    </div>
  );
}
