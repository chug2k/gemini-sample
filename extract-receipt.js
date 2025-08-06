import { GoogleGenAI } from '@google/genai';
import * as fs from 'fs';
import * as path from 'path';
import 'dotenv/config';

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function extractReceiptData() {
  try {
    // Read the image file
    const imagePath = path.join(process.cwd(), 'receipt3.jpg');
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');

    // Create the image object for the API
    const image = {
      imageBytes: base64Image,
      mimeType: 'image/jpeg'
    };

    // Generate content with the receipt image
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: [
        {
          parts: [
            {
              text: `Extract all information from this receipt and format it as JSON for expense reporting. Include:
              - Business/vendor name
              - Date and time
              - Total amount
              - Individual line items with descriptions and prices
              - Payment method if visible
              - Receipt number/transaction ID
              - Address if visible
              - Tax amount if shown
              
              Format as a clean JSON object suitable for expense report systems.`
            },
            {
              inlineData: {
                data: base64Image,
                mimeType: 'image/jpeg'
              }
            }
          ]
        }
      ]
    });

    // Extract and parse the response
    const text = response.text;
    
    // Clean up the response to extract just the JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const jsonString = jsonMatch[0];
      const receiptData = JSON.parse(jsonString);
      
      console.log('Extracted Receipt Data:');
      console.log(JSON.stringify(receiptData, null, 2));
      
      // Save to file
      fs.writeFileSync('receipt_data.json', JSON.stringify(receiptData, null, 2));
      console.log('\nReceipt data saved to receipt_data.json');
      
      return receiptData;
    } else {
      console.log('Raw response:', text);
      return null;
    }
  } catch (error) {
    console.error('Error extracting receipt data:', error);
    return null;
  }
}

// Run the extraction
extractReceiptData();