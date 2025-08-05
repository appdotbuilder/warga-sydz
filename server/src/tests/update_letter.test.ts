
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { lettersTable, usersTable } from '../db/schema';
import { type UpdateLetterInput, type CreateLetterInput } from '../schema';
import { updateLetter } from '../handlers/update_letter';
import { eq } from 'drizzle-orm';

// Test data
const testUser = {
  id: 'user-1',
  email: 'test@example.com',
  firebase_uid: 'firebase-123',
  role: 'warga' as const,
  verified: false,
  full_name: 'Test User',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: null
};

const testLetter = {
  id: 'letter-1',
  user_id: 'user-1',
  type: 'domicile' as const,
  purpose: 'Test Purpose'
};

describe('updateLetter', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  beforeEach(async () => {
    // Create prerequisite user
    await db.insert(usersTable).values(testUser).execute();
    
    // Create test letter
    await db.insert(lettersTable).values(testLetter).execute();
  });

  it('should update letter status', async () => {
    const updateInput: UpdateLetterInput = {
      id: 'letter-1',
      status: 'approved'
    };

    const result = await updateLetter(updateInput);

    expect(result.id).toEqual('letter-1');
    expect(result.status).toEqual('approved');
    expect(result.user_id).toEqual('user-1');
    expect(result.type).toEqual('domicile');
    expect(result.purpose).toEqual('Test Purpose');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update admin notes', async () => {
    const updateInput: UpdateLetterInput = {
      id: 'letter-1',
      admin_notes: 'Additional documentation required'
    };

    const result = await updateLetter(updateInput);

    expect(result.id).toEqual('letter-1');
    expect(result.admin_notes).toEqual('Additional documentation required');
    expect(result.status).toEqual('pending'); // Should remain unchanged
  });

  it('should update pdf url', async () => {
    const updateInput: UpdateLetterInput = {
      id: 'letter-1',
      pdf_url: 'https://example.com/letter.pdf'
    };

    const result = await updateLetter(updateInput);

    expect(result.id).toEqual('letter-1');
    expect(result.pdf_url).toEqual('https://example.com/letter.pdf');
    expect(result.status).toEqual('pending'); // Should remain unchanged
  });

  it('should update multiple fields at once', async () => {
    const updateInput: UpdateLetterInput = {
      id: 'letter-1',
      status: 'ready',
      admin_notes: 'Letter is ready for pickup',
      pdf_url: 'https://example.com/completed-letter.pdf'
    };

    const result = await updateLetter(updateInput);

    expect(result.id).toEqual('letter-1');
    expect(result.status).toEqual('ready');
    expect(result.admin_notes).toEqual('Letter is ready for pickup');
    expect(result.pdf_url).toEqual('https://example.com/completed-letter.pdf');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update letter in database', async () => {
    const updateInput: UpdateLetterInput = {
      id: 'letter-1',
      status: 'rejected',
      admin_notes: 'Missing required information'
    };

    await updateLetter(updateInput);

    // Verify changes in database
    const letters = await db.select()
      .from(lettersTable)
      .where(eq(lettersTable.id, 'letter-1'))
      .execute();

    expect(letters).toHaveLength(1);
    expect(letters[0].status).toEqual('rejected');
    expect(letters[0].admin_notes).toEqual('Missing required information');
    expect(letters[0].updated_at).toBeInstanceOf(Date);
  });

  it('should set admin notes to null when explicitly provided', async () => {
    // First set some admin notes
    await updateLetter({
      id: 'letter-1',
      admin_notes: 'Some notes'
    });

    // Then clear them by setting to null
    const updateInput: UpdateLetterInput = {
      id: 'letter-1',
      admin_notes: null
    };

    const result = await updateLetter(updateInput);

    expect(result.admin_notes).toBeNull();
  });

  it('should throw error when letter not found', async () => {
    const updateInput: UpdateLetterInput = {
      id: 'non-existent-letter',
      status: 'approved'
    };

    expect(updateLetter(updateInput)).rejects.toThrow(/not found/i);
  });

  it('should update updated_at timestamp', async () => {
    const beforeUpdate = new Date();
    
    const updateInput: UpdateLetterInput = {
      id: 'letter-1',
      status: 'approved'
    };

    const result = await updateLetter(updateInput);

    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at >= beforeUpdate).toBe(true);
  });
});
