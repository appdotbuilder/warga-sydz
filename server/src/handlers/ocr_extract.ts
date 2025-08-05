
import { type OcrResult } from '../schema';

interface OcrApiResponse {
  IsErroredOnProcessing: boolean;
  ParsedResults?: Array<{
    ParsedText: string;
  }>;
  ErrorMessage?: string;
}

export async function extractKtpData(imageUrl: string): Promise<OcrResult> {
  const API_KEY = '81406092388957';
  const API_URL = 'https://api.ocr.space/parse/image';

  try {
    const formData = new FormData();
    formData.append('url', imageUrl);
    formData.append('apikey', API_KEY);
    formData.append('language', 'ind'); // Indonesian language
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');
    formData.append('OCREngine', '2'); // Use OCR Engine 2 for better accuracy

    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error(`OCR API request failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json() as OcrApiResponse;

    if (result.IsErroredOnProcessing) {
      throw new Error(`OCR processing error: ${result.ErrorMessage || 'Unknown error'}`);
    }

    if (!result.ParsedResults || result.ParsedResults.length === 0) {
      throw new Error('OCR processing failed or no text found');
    }

    const extractedText = result.ParsedResults[0].ParsedText;
    
    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error('No text extracted from image');
    }

    return parseKtpText(extractedText);
  } catch (error) {
    console.error('KTP data extraction failed:', error);
    throw error;
  }
}

function parseKtpText(text: string): OcrResult {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  let full_name = '';
  let nik = '';
  let address = '';
  let date_of_birth = '';
  let place_of_birth = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase();
    
    // Extract NIK (16 digits)
    if (!nik && (line.includes('nik') || /^\d{16}$/.test(lines[i]))) {
      const nikMatch = lines[i].match(/\d{16}/);
      if (nikMatch) {
        nik = nikMatch[0];
      }
    }
    
    // Extract Name (usually after "Nama" field)
    if (!full_name && line.includes('nama') && !line.includes('alamat')) {
      if (i + 1 < lines.length) {
        full_name = lines[i + 1];
      }
    }
    
    // Extract Address (usually after "Alamat" field)
    if (!address && line.includes('alamat')) {
      // Collect address lines (can be multiple lines)
      let addressParts = [];
      for (let j = i + 1; j < lines.length && j < i + 4; j++) {
        if (!lines[j].toLowerCase().includes('rt/rw') && 
            !lines[j].toLowerCase().includes('kel/desa') &&
            !lines[j].toLowerCase().includes('kecamatan')) {
          addressParts.push(lines[j]);
        } else {
          break;
        }
      }
      address = addressParts.join(' ').trim();
    }
    
    // Extract Date of Birth (DD-MM-YYYY or DD/MM/YYYY format)
    if (!date_of_birth) {
      const dateMatch = lines[i].match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
      if (dateMatch) {
        date_of_birth = `${dateMatch[1].padStart(2, '0')}/${dateMatch[2].padStart(2, '0')}/${dateMatch[3]}`;
      }
    }
    
    // Extract Place of Birth (usually appears before date of birth)
    if (!place_of_birth && (line.includes('tempat') || line.includes('lahir'))) {
      // Look for place name in the same line or next line
      const placeMatch = lines[i].match(/([A-Za-z\s]+)/);
      if (placeMatch && !placeMatch[1].toLowerCase().includes('tempat') && !placeMatch[1].toLowerCase().includes('lahir')) {
        place_of_birth = placeMatch[1].trim();
      } else if (i + 1 < lines.length) {
        const nextLinePlace = lines[i + 1].match(/([A-Za-z\s]+)/);
        if (nextLinePlace) {
          place_of_birth = nextLinePlace[1].trim();
        }
      }
    }
  }

  // Fallback extraction if specific patterns don't work
  if (!full_name && lines.length > 2) {
    full_name = lines[2]; // Often the name is on the 3rd line
  }
  
  if (!nik) {
    // Look for any 16-digit number in the text
    const allText = text.replace(/\s+/g, '');
    const nikMatch = allText.match(/\d{16}/);
    if (nikMatch) {
      nik = nikMatch[0];
    }
  }

  return {
    full_name: full_name || 'Not found',
    nik: nik || 'Not found',
    address: address || 'Not found',
    date_of_birth: date_of_birth || 'Not found',
    place_of_birth: place_of_birth || 'Not found'
  };
}
