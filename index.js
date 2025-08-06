import fetch from 'node-fetch';
import readlineSync from 'readline-sync';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function callGeminiAPI(prompt) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY environment variable is not set. Please set it in a .env file or as an environment variable.');
  }

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ]
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': GEMINI_API_KEY
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      const responseText = data.candidates[0].content.parts[0].text;
      return responseText;
    } else {
      throw new Error('Unexpected response structure from Gemini API');
    }
  } catch (error) {
    if (error.message.includes('fetch')) {
      throw new Error('Network error: Unable to connect to Gemini API');
    }
    throw error;
  }
}

async function main() {
  console.log('Welcome to Gemini CLI!');
  console.log('Type your prompt (or "exit" to quit):\n');

  while (true) {
    const prompt = readlineSync.question('> ');
    
    if (prompt.toLowerCase() === 'exit') {
      console.log('Goodbye!');
      break;
    }

    if (!prompt.trim()) {
      console.log('Please enter a valid prompt.\n');
      continue;
    }

    try {
      console.log('\nGenerating response...\n');
      const response = await callGeminiAPI(prompt);
      console.log('Response:', response);
      console.log('\n' + '-'.repeat(50) + '\n');
    } catch (error) {
      console.error('Error:', error.message);
      console.log('\n' + '-'.repeat(50) + '\n');
    }
  }
}

main().catch(error => {
  console.error('Fatal error:', error.message);
  process.exit(1);
});