import { useState } from 'react';

import './App.css';
import { HomePage, AuthPage, OnboardingPage } from './pages/HomeAuthSummary';
import { ScannerPage } from './pages/ScannerPage';
import { HygienePage } from './pages/HygienePage';
import { ChefPage } from './pages/ChefPage';
import { PlannerPage } from './pages/PlannerPage';
import { ProfilePage } from './pages/ProfilePage';

function App() {
  const [page, setPage] = useState('home');
  const [isSignup, setIsSignup] = useState(false);

  const [user, setUser] = useState({
    name: '',
    email: '',
    currentWeight: '',
    targetWeight: '',
    goal: '',
    diet: '',
    sugarConcern: '',
    allergies: '',
    dailyCalorieTarget: ''
  });

  const [scanHistory, setScanHistory] = useState([]);
  

  const [savedRecipes, setSavedRecipes] = useState([]);

  const totalCaloriesToday = scanHistory.reduce((sum, m) => sum + m.calories, 0);
  const totalSugarToday = scanHistory.reduce((sum, m) => sum + m.sugar, 0);

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'hi-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="nav-brand" onClick={() => setPage('home')}>🍱 FoodVerse AI</div>
        <div className="nav-links">
          <button className={`nav-btn ${page === 'home' ? 'active' : ''}`} onClick={() => setPage('home')}>1. Home</button>
          <button className={`nav-btn ${page === 'auth' ? 'active' : ''}`} onClick={() => setPage('auth')}>2. Login</button>
          <button className={`nav-btn ${page === 'onboarding' ? 'active' : ''}`} onClick={() => setPage('onboarding')}>3. Summary</button>
          <button className={`nav-btn ${page === 'scanner' ? 'active' : ''}`} onClick={() => setPage('scanner')}>4. Food Scanner</button>
          <button className={`nav-btn ${page === 'hygiene' ? 'active' : ''}`} onClick={() => setPage('hygiene')}>5. Hygiene Lab</button>
          <button className={`nav-btn ${page === 'chef' ? 'active' : ''}`} onClick={() => setPage('chef')}>6. AI Chef</button>
          <button className={`nav-btn ${page === 'planner' ? 'active' : ''}`} onClick={() => setPage('planner')}>7. Meal Planner</button>
          <button className={`nav-btn ${page === 'profile' ? 'active' : ''}`} onClick={() => setPage('profile')}>8. Profile & History</button>
        </div>
      </nav>

      <div className="container">
        {page === 'home' && <HomePage setPage={setPage} />}
        {page === 'auth' && <AuthPage user={user} setUser={setUser} isSignup={isSignup} setIsSignup={setIsSignup} setPage={setPage} />}
        {page === 'onboarding' && <OnboardingPage user={user} setUser={setUser} totalCaloriesToday={totalCaloriesToday} totalSugarToday={totalSugarToday} setPage={setPage} />}
        {page === 'scanner' && <ScannerPage user={user} scanHistory={scanHistory} setScanHistory={setScanHistory} speakText={speakText} />}
        {page === 'hygiene' && <HygienePage />}
        {page === 'chef' && <ChefPage user={user} savedRecipes={savedRecipes} setSavedRecipes={setSavedRecipes} speakText={speakText} />}
        {page === 'planner' && <PlannerPage user={user} totalCaloriesToday={totalCaloriesToday} totalSugarToday={totalSugarToday} />}
        {page === 'profile' && <ProfilePage user={user} setUser={setUser} scanHistory={scanHistory} savedRecipes={savedRecipes} speakText={speakText} />}
      </div>
    </div>
  );
}

export default App;
