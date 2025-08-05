
import { describe, it, expect } from 'bun:test';
import { extractKtpData } from '../handlers/ocr_extract';

describe('extractKtpData', () => {
  it('should handle OCR API errors gracefully', async () => {
    const invalidUrl = 'invalid-url';
    
    await expect(extractKtpData(invalidUrl)).rejects.toThrow();
  });

  it('should handle empty or invalid image URLs', async () => {
    const emptyUrl = '';
    
    await expect(extractKtpData(emptyUrl)).rejects.toThrow();
  });

  it('should handle non-image URLs gracefully', async () => {
    // Test with a URL that returns JSON instead of an image
    const nonImageUrl = 'https://httpbin.org/json';
    
    // This should fail gracefully - either with OCR processing error or API error
    await expect(extractKtpData(nonImageUrl)).rejects.toThrow(/OCR|processing|text/i);
  });

  it('should handle API server errors', async () => {
    // Using a URL that will cause the OCR API to fail
    const testUrl = 'https://httpbin.org/status/404';
    
    // The OCR API might still process this but return no text, or fail entirely
    await expect(extractKtpData(testUrl)).rejects.toThrow();
  });

  it('should return proper structure even with no text found', async () => {
    // Test with a valid image URL that won't have KTP text
    const testImageUrl = 'https://httpbin.org/image/png';
    
    try {
      const result = await extractKtpData(testImageUrl);
      
      // If it succeeds (OCR returns some result), verify structure
      expect(result).toBeDefined();
      expect(typeof result.full_name).toBe('string');
      expect(typeof result.nik).toBe('string');
      expect(typeof result.address).toBe('string');
      expect(typeof result.date_of_birth).toBe('string');
      expect(typeof result.place_of_birth).toBe('string');

      // All fields should be present (even if "Not found")
      expect(result.full_name).not.toBe('');
      expect(result.nik).not.toBe('');
      expect(result.address).not.toBe('');
      expect(result.date_of_birth).not.toBe('');
      expect(result.place_of_birth).not.toBe('');
    } catch (error) {
      // Expected to fail since it's not a KTP image
      // Should fail gracefully with proper error handling
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toMatch(/OCR|processing|text/i);
    }
  });
});
