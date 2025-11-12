require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { AssemblyAI } = require('assemblyai');
const fs = require('fs');
const path = require('path');
const { summarizeText } = require('./summariser');
const { generateSEOArticle } = require('./article-generator');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files only
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed!'), false);
    }
  },
});

// Initialize AssemblyAI client
const client = new AssemblyAI({
  apiKey: process.env.ASSEMBLY_API_KEY,
});

// Debug: Log API key status on startup
console.log('Environment check:');
console.log('- ASSEMBLY_API_KEY:', process.env.ASSEMBLY_API_KEY ? '✓ Loaded' : '✗ Missing');
console.log('- MISTRAL_API_KEY:', process.env.MISTRAL_API_KEY ? '✓ Loaded' : '✗ Missing');
console.log('- PORT:', process.env.PORT || '5000 (default)');

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend server is running' });
});

// Audio transcription endpoint
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    if (!process.env.ASSEMBLY_API_KEY) {
      return res.status(500).json({ error: 'AssemblyAI API key is not configured' });
    }

    const audioBuffer = fs.readFileSync(req.file.path);

    const transcript = await client.transcripts.transcribe({
      audio: audioBuffer,
    });

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    if (transcript.status === 'error') {
      console.error('Transcription error:', transcript.error);
      return res.status(500).json({
        error: 'Transcription failed',
        details: transcript.error,
      });
    }

    // Return transcription result
    res.json({
      success: true,
      transcription: transcript.text,
      confidence: transcript.confidence,
      words: transcript.words?.length || 0,
      audio_duration: transcript.audio_duration,
    });
  } catch (error) {
    console.error('Error processing transcription:', error);

    // Clean up file if it exists 
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      error: 'Failed to process audio file',
      message: error.message,
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large',
        message: 'Audio file must be less than 50MB',
      });
    }
  }
  res.status(500).json({
    error: 'Server error',
    message: error.message,
  });
});

// Summarization endpoint
app.post('/api/summarize', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        error: 'No text provided for summarization',
        success: false
      });
    }

    if (!process.env.MISTRAL_API_KEY) {
      return res.status(500).json({
        error: 'Mistral API key is not configured',
        success: false
      });
    }

    console.log('Summarizing text...');
    console.log('Text length:', text.length, 'characters');

    const summary = await summarizeText(text);

    console.log('Summary generated successfully');

    res.json({
      success: true,
      summary: summary,
    });
  } catch (error) {
    console.error('Summarization error:', error);
    res.status(500).json({
      error: 'Failed to generate summary',
      message: error.message,
      success: false
    });
  }
});

// SEO Article Generation endpoint
app.post('/api/generate-article', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        error: 'No text provided for article generation',
        success: false
      });
    }

    if (!process.env.MISTRAL_API_KEY) {
      return res.status(500).json({
        error: 'Mistral API key is not configured',
        success: false
      });
    }

    console.log('Generating SEO article...');
    console.log('Text length:', text.length, 'characters');

    const article = await generateSEOArticle(text);

    console.log('Article generated successfully');

    res.json({
      success: true,
      article: article,
    });
  } catch (error) {
    console.error('Article generation error:', error);
    res.status(500).json({
      error: 'Failed to generate article',
      message: error.message,
      success: false
    });
  }
});

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server is running on http://localhost:${PORT}`);
  console.log(`📝 Transcription endpoint: POST http://localhost:${PORT}/api/transcribe`);
  console.log(`📄 Summarization endpoint: POST http://localhost:${PORT}/api/summarize`);
  console.log(`📰 Article Generation endpoint: POST http://localhost:${PORT}/api/generate-article`);
  console.log(`❤️  Health check: GET http://localhost:${PORT}/health`);
});
