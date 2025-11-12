const { Mistral } = require('@mistralai/mistralai');

// Initialize Mistral client
const client = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY,
});

/**
 * Generate SEO-optimized article using Mistral AI
 * @param {string} text - The transcription text to convert into an article
 * @returns {Promise<string>} - The SEO-optimized article
 */
async function generateSEOArticle(text) {
  try {
    if (!process.env.MISTRAL_API_KEY) {
      throw new Error('Mistral API key is not configured');
    }

    if (!text || text.trim().length === 0) {
      throw new Error('No text provided for article generation');
    }

    console.log('Starting SEO article generation with Mistral AI...');
    console.log('Input text length:', text.length, 'characters');

    const prompt = `You are an expert SEO content writer. Based on the following transcription, create a well-structured, SEO-optimized article.

Requirements:
- Use an engaging, funny tone, like a Nigerian
- For headings, DO NOT use ** or markdown symbols. Instead, write headings as plain text followed by a colon, like "Introduction:" or "Main Topic:"
- Make it 500-600 words (4 to 5 paragraphs)
- Use keywords naturally and make it human, with random jokes
- Include an introduction and use joke at the end
- Use transition words
- When listing items, use commas to separate them instead of bullet points or dashes
- DO NOT use markdown formatting like **, -, or bullet points
- Write in active voice
- Format with proper paragraphs
- Make it informative and valuable
- Output plain text only, no markdown symbols

Transcription:
${text}

Please write an SEO-optimized article based on the above content. Remember: NO markdown symbols, use plain text with commas for lists and simple headings with colons.`;

    const response = await client.chat.complete({
      model: 'mistral-small-latest',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      maxTokens: 2000,
    });

    if (!response.choices || response.choices.length === 0) {
      throw new Error('No article generated');
    }

    let article = response.choices[0].message.content.trim();

    // Clean up markdown formatting
    // Remove bold markers (**)
    article = article.replace(/\*\*/g, '');

    // Replace bullet points and dashes at start of lines with commas
    article = article.replace(/^[\s]*[-•*]\s+/gm, ', ');

    // Clean up multiple commas
    article = article.replace(/,\s*,/g, ',');

    // Remove leading commas from paragraphs
    article = article.replace(/^,\s*/gm, '');

    console.log('Article generated successfully');
    console.log('Article length:', article.length, 'characters');

    return article;
  } catch (error) {
    console.error('Article generation error:', error.message);
    throw error;
  }
}

module.exports = { generateSEOArticle };
