const { Mistral } = require('@mistralai/mistralai');

// Initialize Mistral client
const client = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY,
});

/**
 * Summarize text using Mistral AI
 * @param {string} text - The text to summarize
 * @returns {Promise<string>} - The summarized text
 */
async function summarizeText(text) {
  try {
    if (!process.env.MISTRAL_API_KEY) {
      throw new Error('Mistral API key is not configured');
    }

    if (!text || text.trim().length === 0) {
      throw new Error('No text provided for summarization');
    }

    console.log('Starting summarization with Mistral AI...');
    console.log('Text length:', text.length, 'characters');

    const prompt = `Please provide a concise summary of the following text. Focus on the main points and key ideas. Keep the summary clear and brief (3-5 sentences).

Text to summarize:
${text}

Summary:`;

    const response = await client.chat.complete({
      model: 'mistral-small-latest',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      maxTokens: 500,
    });

    if (!response.choices || response.choices.length === 0) {
      throw new Error('No summary generated');
    }

    const summary = response.choices[0].message.content.trim();
    console.log('Summary generated successfully');
    console.log('Summary length:', summary.length, 'characters');

    return summary;
  } catch (error) {
    console.error('Summarization error:', error.message);
    throw error;
  }
}

module.exports = { summarizeText };
