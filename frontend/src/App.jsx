import { useState } from 'react'
import './App.css'

function App() {
  const [text, setText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        setText(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const analyzeText = async () => {
    if (!text.trim()) {
      setError("Please paste contract text or upload a file first.");
      return;
    }
    
    setError(null);
    setLoading(true);
    setResults(null);
    
    try {
      const response = await fetch('http://localhost:8000/api/analyze/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });
      
      if (!response.ok) {
        throw new Error('Analysis failed');
      }
      
      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1 className="logo-text">Contract Analysis System</h1>
        <p className="subtitle">AI-Powered NLP Pipeline for Legal Documents</p>
      </header>

      <div className="main-content">
        <div className="glass-card left-panel">
          <h2>Document Input</h2>
          <p>Paste your contract text below or drag and drop a .txt file.</p>
          
          <div 
            className={`upload-area ${isDragging ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="upload-icon">📄</div>
            <div className="upload-text">Drag & Drop file here</div>
            <div className="upload-subtext">Supports .txt files</div>
          </div>

          <textarea 
            className="textarea-input"
            placeholder="Or paste your contract text here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          ></textarea>

          {error && <div style={{ color: '#ff6b6b', marginTop: '1rem' }}>{error}</div>}

          <button 
            className="btn-primary" 
            onClick={analyzeText}
            disabled={loading || !text}
          >
            {loading ? 'Analyzing...' : 'Extract Clauses'}
          </button>
        </div>

        <div className="glass-card right-panel">
          <div className="results-header">
            <h2>Analysis Results</h2>
            <p>Extracted entities using Transformer QA Pipelines</p>
          </div>

          {loading ? (
            <div className="loader">
              <div className="spinner"></div>
              <p>Processing document with NLP models...</p>
            </div>
          ) : results && results.entities ? (
            <div className="entity-list">
              {results.entities.length > 0 ? results.entities.map((entity, idx) => (
                <div className="entity-item" key={idx}>
                  <div>
                    <div className="entity-label">{entity.label}</div>
                    <div className="entity-value">{entity.value}</div>
                  </div>
                  <div className="entity-confidence">
                    {(entity.confidence * 100).toFixed(1)}% confidence
                  </div>
                </div>
              )) : (
                <div className="empty-state">No entities confidently identified.</div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <span style={{ fontSize: '3rem', opacity: 0.5 }}>📊</span>
              <p style={{ marginTop: '1rem' }}>Results will appear here after analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
