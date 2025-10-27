# EmotiQ - Speech Emotion Recognition

A minimalist black-themed web application for real-time speech emotion recognition using AI and machine learning.

## 🎯 Features

- 🎤 **Real-time Audio Recording** - Record speech directly in the browser
- 🧠 **AI-Powered Emotion Analysis** - Advanced ML models for emotion detection
- 📊 **Visual Emotion Display** - Beautiful emotion visualization with emojis and colors
- 💾 **Analysis History** - Store and view past emotion analyses
- 🖤 **Minimalist Black Theme** - Sleek, modern dark interface
- 📱 **Responsive Design** - Works on desktop and mobile devices

## 🛠 Tech Stack

- **Backend**: Flask (Python) with librosa for audio processing
- **Frontend**: React with TypeScript
- **Database**: SQLite for storing analysis results
- **ML Libraries**: librosa, scikit-learn, tensorflow
- **Audio Processing**: Web Audio API, MediaRecorder API

## 📁 Project Structure

```
EmotiQ/
├── backend/                 # Flask API server
│   ├── app.py              # Main Flask application
│   └── requirements.txt    # Python dependencies
├── frontend/               # React application
│   ├── public/             # Static files
│   ├── src/                # React source code
│   │   ├── App.tsx         # Main React component
│   │   ├── App.css         # Styling
│   │   ├── index.tsx       # React entry point
│   │   └── index.css       # Global styles
│   └── package.json        # Node.js dependencies
├── database/               # SQLite database files
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start the Flask server
python app.py
```

The backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install Node.js dependencies
npm install

# Start the React development server
npm start
```

The frontend will run on `http://localhost:3000`

### 3. Access the Application

Open your browser and navigate to `http://localhost:3000`

## 🎤 How to Use

1. **Record Audio**: Click the microphone button to start recording
2. **Stop Recording**: Click the stop button when finished
3. **View Results**: See the detected emotion with confidence score
4. **Check History**: View past analyses in the history section
5. **Delete Records**: Remove unwanted analysis records

## 🔧 API Endpoints

### POST `/api/analyze`
Analyze audio for emotions
- **Body**: `{ "audio": "base64_encoded_audio" }`
- **Response**: Emotion analysis result with confidence score

### GET `/api/history`
Get analysis history
- **Response**: Array of past emotion analyses

### DELETE `/api/history/:id`
Delete specific analysis record
- **Response**: Success message

### GET `/api/health`
Health check endpoint
- **Response**: API status

## 🧠 Emotion Recognition Model

The application uses a combination of audio features for emotion recognition:

- **MFCC Features**: Mel-frequency cepstral coefficients
- **Spectral Features**: Centroid, rolloff, zero-crossing rate
- **Rhythm Features**: Tempo detection
- **Chroma Features**: Musical pitch analysis

### Supported Emotions

- 😊 Happy
- 😢 Sad
- 😠 Angry
- 😨 Fearful
- 😲 Surprised
- 🤢 Disgusted
- 😐 Neutral

## 🎨 Design Features

- **Minimalist Black Theme**: Clean, modern dark interface
- **Glassmorphism Effects**: Subtle transparency and blur effects
- **Smooth Animations**: Framer Motion for fluid interactions
- **Responsive Layout**: Adapts to different screen sizes
- **Accessibility**: Keyboard navigation and screen reader support

## 🔧 Development

### Backend Development

```bash
cd backend
# Install development dependencies
pip install -r requirements.txt

# Run in debug mode
python app.py
```

### Frontend Development

```bash
cd frontend
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## 📊 Database Schema

The SQLite database stores emotion analysis results:

```sql
CREATE TABLE emotions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    emotion TEXT NOT NULL,
    confidence REAL NOT NULL,
    audio_features TEXT,
    audio_duration REAL
);
```

## 🚀 Deployment

### Backend Deployment

1. Install dependencies: `pip install -r requirements.txt`
2. Set environment variables for production
3. Use a WSGI server like Gunicorn
4. Configure reverse proxy with Nginx

### Frontend Deployment

1. Build the application: `npm run build`
2. Serve static files with a web server
3. Configure API proxy for production backend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- librosa for audio processing
- React for the frontend framework
- Flask for the backend API
- The open-source ML community

---

**EmotiQ** - Understanding emotions through technology 🎤✨