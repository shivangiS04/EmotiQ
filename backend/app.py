from flask import Flask, request, jsonify
from flask_cors import CORS
import librosa
import numpy as np
import sqlite3
import os
import base64
import io
from datetime import datetime
import joblib
from sklearn.preprocessing import StandardScaler
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

# Database setup
def init_db():
    conn = sqlite3.connect('database/emotions.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS emotions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            emotion TEXT NOT NULL,
            confidence REAL NOT NULL,
            audio_features TEXT,
            audio_duration REAL
        )
    ''')
    conn.commit()
    conn.close()

# Load emotion recognition model (placeholder - you'll need to train this)
def load_model():
    # This is a placeholder - replace with your actual trained model
    return None

def extract_features(audio_data, sr=22050):
    """Extract audio features for emotion recognition"""
    try:
        # Convert base64 to audio data
        audio_bytes = base64.b64decode(audio_data)
        
        # Load audio with librosa
        y, sr = librosa.load(io.BytesIO(audio_bytes), sr=sr)
        
        # Extract features
        features = []
        
        # MFCC features
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        features.extend(np.mean(mfccs, axis=1))
        
        # Spectral features
        spectral_centroids = librosa.feature.spectral_centroid(y=y, sr=sr)
        features.append(np.mean(spectral_centroids))
        
        spectral_rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)
        features.append(np.mean(spectral_rolloff))
        
        zero_crossing_rate = librosa.feature.zero_crossing_rate(y)
        features.append(np.mean(zero_crossing_rate))
        
        # Rhythm features
        tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
        features.append(tempo)
        
        # Chroma features
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        features.extend(np.mean(chroma, axis=1))
        
        return np.array(features), len(y) / sr
        
    except Exception as e:
        print(f"Error extracting features: {e}")
        return None, 0

def predict_emotion(features):
    """Predict emotion from audio features"""
    # Placeholder emotion prediction
    # Replace this with your actual trained model
    emotions = ['happy', 'sad', 'angry', 'fearful', 'surprised', 'disgusted', 'neutral']
    
    # Simple rule-based prediction (replace with ML model)
    if features[0] > 0:  # MFCC feature
        emotion = 'happy'
        confidence = 0.75
    elif features[1] < 0:
        emotion = 'sad'
        confidence = 0.70
    else:
        emotion = 'neutral'
        confidence = 0.60
    
    return emotion, confidence

@app.route('/api/analyze', methods=['POST'])
def analyze_emotion():
    try:
        data = request.json
        audio_data = data.get('audio')
        
        if not audio_data:
            return jsonify({'error': 'No audio data provided'}), 400
        
        # Extract features
        features, duration = extract_features(audio_data)
        
        if features is None:
            return jsonify({'error': 'Failed to extract audio features'}), 400
        
        # Predict emotion
        emotion, confidence = predict_emotion(features)
        
        # Store in database
        conn = sqlite3.connect('database/emotions.db')
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO emotions (emotion, confidence, audio_features, audio_duration)
            VALUES (?, ?, ?, ?)
        ''', (emotion, confidence, str(features.tolist()), duration))
        conn.commit()
        analysis_id = cursor.lastrowid
        conn.close()
        
        return jsonify({
            'id': analysis_id,
            'emotion': emotion,
            'confidence': confidence,
            'duration': duration,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    try:
        conn = sqlite3.connect('database/emotions.db')
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, timestamp, emotion, confidence, audio_duration
            FROM emotions
            ORDER BY timestamp DESC
            LIMIT 50
        ''')
        results = cursor.fetchall()
        conn.close()
        
        history = []
        for row in results:
            history.append({
                'id': row[0],
                'timestamp': row[1],
                'emotion': row[2],
                'confidence': row[3],
                'duration': row[4]
            })
        
        return jsonify(history)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history/<int:analysis_id>', methods=['DELETE'])
def delete_analysis(analysis_id):
    try:
        conn = sqlite3.connect('database/emotions.db')
        cursor = conn.cursor()
        cursor.execute('DELETE FROM emotions WHERE id = ?', (analysis_id,))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Analysis deleted successfully'})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'EmotiQ API is running'})

if __name__ == '__main__':
    # Create database directory if it doesn't exist
    os.makedirs('database', exist_ok=True)
    init_db()
    
    print("EmotiQ Backend Server Starting...")
    print("Emotion Recognition API Ready")
    print("API running on http://localhost:5000")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
