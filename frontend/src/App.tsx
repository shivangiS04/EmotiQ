import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Play, Pause, Trash2, History } from 'lucide-react';
import axios from 'axios';
import './App.css';

interface EmotionResult {
  id: number;
  emotion: string;
  confidence: number;
  duration: number;
  timestamp: string;
}

const App: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState<EmotionResult | null>(null);
  const [history, setHistory] = useState<EmotionResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await axios.get('/api/history');
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        await analyzeAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const analyzeAudio = async (audioBlob: Blob) => {
    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        
        try {
          const response = await axios.post('/api/analyze', {
            audio: base64Audio
          });
          
          setCurrentResult(response.data);
          loadHistory(); // Refresh history
        } catch (error) {
          console.error('Analysis failed:', error);
          alert('Failed to analyze audio. Please try again.');
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(audioBlob);
    } catch (error) {
      console.error('Error reading audio:', error);
      setIsAnalyzing(false);
    }
  };

  const deleteAnalysis = async (id: number) => {
    try {
      await axios.delete(`/api/history/${id}`);
      loadHistory();
      if (currentResult?.id === id) {
        setCurrentResult(null);
      }
    } catch (error) {
      console.error('Failed to delete analysis:', error);
    }
  };

  const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      happy: '#10B981',
      sad: '#3B82F6',
      angry: '#EF4444',
      fearful: '#8B5CF6',
      surprised: '#F59E0B',
      disgusted: '#84CC16',
      neutral: '#6B7280'
    };
    return colors[emotion] || '#6B7280';
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojis: { [key: string]: string } = {
      happy: '😊',
      sad: '😢',
      angry: '😠',
      fearful: '😨',
      surprised: '😲',
      disgusted: '🤢',
      neutral: '😐'
    };
    return emojis[emotion] || '😐';
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="title">EmotiQ</h1>
          <p className="subtitle">Speech Emotion Recognition</p>
        </header>

        <main className="main">
          <div className="recording-section">
            <div className="recording-controls">
              {!isRecording ? (
                <button 
                  className="record-button"
                  onClick={startRecording}
                  disabled={isAnalyzing}
                >
                  <Mic size={32} />
                  <span>Start Recording</span>
                </button>
              ) : (
                <button 
                  className="stop-button"
                  onClick={stopRecording}
                >
                  <MicOff size={32} />
                  <span>Stop Recording</span>
                </button>
              )}
            </div>

            {isAnalyzing && (
              <div className="analyzing">
                <div className="spinner"></div>
                <p>Analyzing emotion...</p>
              </div>
            )}

            {currentResult && (
              <div className="result-card">
                <div className="emotion-display">
                  <div 
                    className="emotion-circle"
                    style={{ backgroundColor: getEmotionColor(currentResult.emotion) }}
                  >
                    <span className="emotion-emoji">
                      {getEmotionEmoji(currentResult.emotion)}
                    </span>
                  </div>
                  <div className="emotion-info">
                    <h2 className="emotion-name">
                      {currentResult.emotion.charAt(0).toUpperCase() + currentResult.emotion.slice(1)}
                    </h2>
                    <p className="confidence">
                      Confidence: {(currentResult.confidence * 100).toFixed(1)}%
                    </p>
                    <p className="duration">
                      Duration: {currentResult.duration.toFixed(1)}s
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="history-section">
            <div className="history-header">
              <h3>Analysis History</h3>
              <button 
                className="history-toggle"
                onClick={() => setShowHistory(!showHistory)}
              >
                <History size={20} />
              </button>
            </div>

            {showHistory && (
              <div className="history-list">
                {history.length === 0 ? (
                  <p className="no-history">No analysis history yet</p>
                ) : (
                  history.map((item) => (
                    <div key={item.id} className="history-item">
                      <div className="history-emotion">
                        <span className="history-emoji">
                          {getEmotionEmoji(item.emotion)}
                        </span>
                        <span className="history-name">{item.emotion}</span>
                      </div>
                      <div className="history-details">
                        <span className="history-confidence">
                          {(item.confidence * 100).toFixed(1)}%
                        </span>
                        <span className="history-duration">
                          {item.duration.toFixed(1)}s
                        </span>
                        <button 
                          className="delete-button"
                          onClick={() => deleteAnalysis(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;

