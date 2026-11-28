import { useState, useRef, useEffect } from 'react';

import axios from 'axios';

export function ScannerPage({ user, scanHistory, setScanHistory, speakText }) {
  const [inputMode, setInputMode] = useState('upload');
  const [mediaFile, setMediaFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [webcamActive, setWebcamActive] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const [loading, setLoading] = useState(false);
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading]);

  

  const [scanResult, setScanResult] = useState(null);

  const startWebcam = async () => {
    setInputMode('webcam');
    setPreviewUrl(null);
    setMediaFile(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setWebcamActive(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      alert('Camera access allow karein!');
    }
  };

  const captureWebcamPhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      canvas.toBlob((blob) => {
        const file = new File([blob], 'webcam.jpg', { type: 'image/jpeg' });
        setMediaFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        const stream = video.srcObject;
        if (stream) stream.getTracks().forEach((t) => t.stop());
        setWebcamActive(false);
      }, 'image/jpeg');
    }
  };

  const toggleRecording = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mediaRecorderRef.current.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        mediaRecorderRef.current.onstop = () => {
          setAudioBlob(new Blob(audioChunksRef.current, { type: 'audio/webm' }));
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
      } catch {
        alert('Microphone allow karein!');
      }
    } else {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const selectedFile = files[0];
      setMediaFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setScanResult(null);
    }
  };

  const handleScanFood = async () => {
    if (!mediaFile && !audioBlob) {
      alert('Pehle Photo/Video upload karein ya Voice record karein!');
      return;
    }

        setSeconds(0);
    setLoading(true);

    const formData = new FormData();
    formData.append('media_type', inputMode === 'video' ? 'video' : 'image');
    if (mediaFile) formData.append('file', mediaFile);
    if (audioBlob) formData.append('audio_file', audioBlob, 'voice.webm');
    formData.append('user_goal', user.goal || 'Weight Loss');
    formData.append('diet_preference', user.diet || 'Vegetarian');
    formData.append('user_weight', user.currentWeight || '60');
    formData.append('has_sugar_concern', user.sugarConcern || 'Moderate');
    formData.append('allergies', user.allergies || 'None');

    try {
      const res = await axios.post('http://localhost:8000/analyze-multimodal', formData);
      setScanResult(res.data);
      const newEntry = {
        id: Date.now(),
        name: res.data.ai_insights.dish_name,
        calories: res.data.ai_insights.calories_num || 250,
        sugar: res.data.ai_insights.sugar_grams_num || 5,
        decision: res.data.ai_insights.should_eat.decision,
        date: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      };
      setScanHistory([newEntry, ...scanHistory]);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Backend connect nahi ho paya!';
      alert('Error: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>📸 Nutrition & Food Scanner (Webcam + Photo/Video)</h2>
      <div className="mode-tabs" style={{ marginTop: '14px' }}>
        <button
          className={`tab-btn ${inputMode === 'upload' ? 'active' : ''}`}
          onClick={() => { setInputMode('upload'); setWebcamActive(false); setPreviewUrl(null); setMediaFile(null); }}
        >
          🖼️ Upload Photo
        </button>
        <button
          className={`tab-btn ${inputMode === 'webcam' ? 'active' : ''}`}
          onClick={startWebcam}
        >
          📷 Live Webcam
        </button>
        <button
          className={`tab-btn ${inputMode === 'video' ? 'active' : ''}`}
          onClick={() => { setInputMode('video'); setWebcamActive(false); setPreviewUrl(null); setMediaFile(null); }}
        >
          🎥 Upload Video
        </button>
      </div>

      {inputMode === 'webcam' && webcamActive && (
        <div className="webcam-box">
          <video ref={videoRef} autoPlay playsInline className="webcam-video" />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <br />
          <button className="primary-btn" onClick={captureWebcamPhoto}>📸 Capture Food Photo</button>
        </div>
      )}

      {(inputMode !== 'webcam' || !webcamActive) && (
        <label className="upload-area" style={{ display: 'block' }}>
          <input
            type="file"
            accept={inputMode === 'video' ? 'video/*' : 'image/*'}
            onChange={handleFileChange}
            hidden
          />
          {previewUrl ? (
            inputMode === 'video' ? (
              <video src={previewUrl} controls style={{ maxHeight: '240px', borderRadius: '14px' }} />
            ) : (
              <div>
                <img
                  src={previewUrl}
                  alt="Selected Food"
                  style={{ maxHeight: '240px', borderRadius: '14px', boxShadow: '0 6px 18px rgba(0,0,0,0.12)' }}
                />
                <p style={{ marginTop: '8px', fontSize: '0.85rem', color: '#ff2a70', fontWeight: '600' }}>
                  ✅ Photo Select Ho Gayi! Badalne ke liye dubara click karein
                </p>
              </div>
            )
          ) : (
            <div>
              <div style={{ fontSize: '2.8rem' }}>{inputMode === 'video' ? '🎥🍲' : '🥗📸'}</div>
              <h4>Click karke {inputMode === 'video' ? 'Video' : 'Photo'} Select Karein</h4>
            </div>
          )}
        </label>
      )}

      <div className="audio-box">
        <span>🎙️ {audioBlob ? '✅ Voice note ready!' : 'Voice Note (Optional)'}</span>
        <button className={`record-btn ${isRecording ? 'recording' : ''}`} onClick={toggleRecording}>
          {isRecording ? '⏹️ Stop' : '🎙️ Record Voice'}
        </button>
      </div>

         <button className="primary-btn" style={{ width: '100%' }} onClick={handleScanFood} disabled={loading}>
     {loading ? `⏳ AI & OpenCV Analyze Kar Rahe Hain... (${seconds}s)` : '✨ Scan Nutrients & Get Personal Advice'}
   </button>


            {scanResult && (
        <div style={{ marginTop: '24px' }}>
          <div className="verdict-banner">
            {/* Dish Name: Upar English, Niche Hindi */}
            <h2>{scanResult.ai_insights.dish_name}</h2>
            {scanResult.ai_insights.dish_name_hindi && (
              <h3 style={{ color: '#802046', marginTop: '4px', fontSize: '1.2rem' }}>
                🌸 {scanResult.ai_insights.dish_name_hindi}
              </h3>
            )}

            {/* Decision: Upar English, Niche Hindi */}
            <h3 style={{ color: '#006266', margin: '12px 0 4px' }}>
              {scanResult.ai_insights.should_eat.decision}
            </h3>
            {scanResult.ai_insights.should_eat.decision_hindi && (
              <h4 style={{ color: '#a4133c', marginBottom: '10px' }}>
                {scanResult.ai_insights.should_eat.decision_hindi}
              </h4>
            )}

            {/* Personal Advice: Upar English, Niche Hindi */}
            <p style={{ marginBottom: '8px' }}>
              <strong>💡 Personal Advice (English):</strong> {scanResult.ai_insights.should_eat.reason}
            </p>
            {scanResult.ai_insights.should_eat.reason_hindi && (
              <p style={{ background: 'rgba(255,255,255,0.75)', padding: '10px 14px', borderRadius: '12px', color: '#4a1c2f', borderLeft: '4px solid #ff2a70' }}>
                <strong>🇮🇳 व्यक्तिगत सलाह (हिंदी):</strong> {scanResult.ai_insights.should_eat.reason_hindi}
              </p>
            )}

            <button
              className="nav-btn active"
              style={{ marginTop: '12px' }}
              onClick={() =>
                speakText(
                  `${scanResult.ai_insights.should_eat.decision_hindi || scanResult.ai_insights.should_eat.decision}. ${scanResult.ai_insights.should_eat.reason_hindi || scanResult.ai_insights.should_eat.reason}`
                )
              }
            >
              🔊 सलाह आवाज़ में सुनें (Listen in Hindi)
            </button>
          </div>

          <div className="nutrient-pills">
            <span className="n-pill">🔥 {scanResult.ai_insights.nutrition.calories}</span>
            <span className="n-pill sugar">🍬 Sugar: {scanResult.ai_insights.nutrition.sugar}</span>
            <span className="n-pill">🥩 Protein: {scanResult.ai_insights.nutrition.protein}</span>
            <span className="n-pill">🍞 Carbs: {scanResult.ai_insights.nutrition.carbs}</span>
            <span className="n-pill">🥑 Fats: {scanResult.ai_insights.nutrition.fats}</span>
          </div>
        </div>
      )}

      
            <p style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.88rem', color: '#802046', background: '#fff0f5', padding: '12px', borderRadius: '14px', border: '1px solid #ffc2d1' }}>
        🌸 <strong>सूचना:</strong> यह स्मार्ट AI सिस्टम आपके भोजन की तस्वीर और आवाज़ का विश्लेषण करके कैलोरी, शुगर और पोषण की सटीक जानकारी प्रदान करता है। बेहतर परिणाम के लिए हमेशा साफ और रोशनी वाली तस्वीर का उपयोग करें।
      </p>

    </div>
  );
}
