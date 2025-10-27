# Quick Setup Guide

## Step 1: Backend Setup

Open Terminal 1 and run:

```bash
cd /Users/shivangisingh/Desktop/EmotiQ/backend
pip3 install -r requirements.txt
python3 app.py
```

Wait for: "🎤 EmotiQ Backend Server Starting..." message

## Step 2: Frontend Setup

Open Terminal 2 and run:

```bash
cd /Users/shivangisingh/Desktop/EmotiQ/frontend
npm install
npm start
```

Wait for: Browser to open at http://localhost:3000

## Step 3: Use the App

1. Click "Start Recording" button
2. Speak into your microphone
3. Click "Stop Recording"
4. View your emotion analysis!

## Troubleshooting

### If pip3 doesn't work:
```bash
python3 -m pip install -r requirements.txt
```

### If npm doesn't work:
```bash
brew install node  # On macOS
```

### If microphone permission is denied:
- Go to System Preferences > Security & Privacy > Microphone
- Allow your browser to access the microphone

