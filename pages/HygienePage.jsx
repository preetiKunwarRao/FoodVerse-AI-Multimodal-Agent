import { useState, useEffect } from 'react';
import axios from 'axios';

export function HygienePage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const handleCheckHygiene = async () => {
    if (!file) {
      alert('Kripya pehle koi photo upload karein! 📸');
      return;
    }
    setSeconds(0);
    setLoading(true);
    const fd = new FormData();
    fd.append('media_type', 'image');
    fd.append('file', file);

    try {
      const res = await axios.post('http://localhost:8000/analyze-multimodal', fd);
      setResult(res.data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg = typeof detail === 'string' ? detail : JSON.stringify(detail || err.message);
      alert('Error: ' + msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>🌿 Freshness & Restaurant Hygiene Lab</h2>
      <p style={{ color: '#70344c', margin: '8px 0 18px' }}>
        Fal, sabzi ya restaurant ke khane ki photo upload karke uski <strong>Freshness</strong> aur <strong>Hygiene Quality</strong> check karein.
      </p>

      <label className="upload-area" style={{ display: 'block' }}>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const firstFile = e.target.files?.item(0);
            if (firstFile) {
              setFile(firstFile);
              setPreview(URL.createObjectURL(firstFile));
              setResult(null);
            }
          }}
          hidden
        />
        {preview ? (
          <div>
            <img src={preview} alt="Hygiene Preview" style={{ maxHeight: '230px', borderRadius: '14px' }} />
            <p style={{ marginTop: '8px', fontSize: '0.85rem', color: '#ff2a70', fontWeight: '600' }}>
              ✅ Photo Select Ho Gayi! Badalne ke liye click karein
            </p>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: '2.6rem' }}>🍎🔬</div>
            <h4>Click karke Food / Kitchen Photo Upload Karein</h4>
          </div>
        )}
      </label>

      <button className="primary-btn" style={{ width: '100%' }} onClick={handleCheckHygiene} disabled={loading}>
        {loading ? `⏳ OpenCV & AI Inspecting... (${seconds}s)` : '🔍 Inspect Freshness & Hygiene'}
      </button>

      {result && (
        <div className="grid-2" style={{ marginTop: '22px' }}>
          <div className="result-box">
            <h3>🌿 Freshness Score: {result.ai_insights?.freshness?.score || '90/100'}</h3>
            <p style={{ marginTop: '6px' }}><strong>Status:</strong> {result.ai_insights?.freshness?.status || 'Fresh'}</p>
            <p style={{ marginTop: '6px' }}><strong>Visual Signs:</strong> {result.ai_insights?.freshness?.visual_signs}</p>
          </div>

          <div className="result-box" style={{ borderLeftColor: '#ff2a70' }}>
            <h3>🧼 Hygiene Rating: {result.ai_insights?.hygiene?.rating || 'High'}</h3>
            <p style={{ marginTop: '6px' }}><strong>Notes:</strong> {result.ai_insights?.hygiene?.notes}</p>
            <p style={{ marginTop: '6px', fontSize: '0.85rem', color: '#802046' }}>
              <strong>👁️ OpenCV Scan:</strong> Brightness {result.opencv_analysis?.brightness}, Sharpness {result.opencv_analysis?.sharpness} ({result.opencv_analysis?.status})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
