# Voixera Backend

Backend server for Voixera AI journaling app. Handles audio transcription using AssemblyAI.

## Features

- Audio file upload endpoint
- Real-time transcription using AssemblyAI
- Support for multiple audio formats (MP3, WAV, M4A, OGG)
- File size validation (max 50MB)
- CORS enabled for frontend integration

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Create a `.env` file with:
```
ASSEMBLY_API_KEY=your_assemblyai_api_key
PORT=5000
```

3. Start the server:
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Health Check
```
GET /health
```
Returns server status

### Transcribe Audio
```
POST /api/transcribe
```
Upload an audio file for transcription

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: FormData with `audio` field containing the audio file

**Response:**
```json
{
  "success": true,
  "transcription": "Transcribed text...",
  "confidence": 0.95,
  "words": 150,
  "audio_duration": 45.2
}
```

## Project Structure

```
backend/
├── index.js          # Main server file
├── uploads/          # Temporary upload directory (auto-created)
├── .env              # Environment variables
├── package.json      # Dependencies
└── README.md         # This file
```

## Error Handling

The API returns appropriate HTTP status codes:
- `200`: Success
- `400`: Bad request (invalid file, missing file)
- `500`: Server error (transcription failed, API key missing)
