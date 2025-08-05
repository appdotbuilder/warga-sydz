
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { lettersTable, usersTable } from '../db/schema';
import { type CreateLetterInput } from '../schema';
import { createLetter } from '../handlers/create_letter';
import { eq } from 'drizzle-orm';

// Test user data
const testUser = {
  id: 'test-user-1',
  email: 'test@example.com',
  firebase_uid: 'firebase-123',
  role: 'warga' as const,
  verified: true,
  full_name: 'Test User',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testuser'
};

// Test input for creating a letter
const testInput: CreateLetterInput = {
  user_id: 'test-user-1',
  type: 'domicile',
  purpose: 'For bank account registration'
};

describe('createLetter', () => {
  beforeEach(async () => {
    await createDB();
    // Create test user first (for data consistency)
    await db.insert(usersTable).values(testUser).execute();
  });
  
  afterEach(resetDB);

  it('should create a letter with correct fields', async () => {
    const result = await createLetter(testInput);

    // Verify all required fields
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('string');
    expect(result.user_id).toEqual('test-user-1');
    expect(result.type).toEqual('domicile');
    expect(result.purpose).toEqual('For bank account registration');
    expect(result.status).toEqual('pending');
    expect(result.admin_notes).toBeNull();
    expect(result.pdf_url).toBeNull();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save letter to database', async () => {
    const result = await createLetter(testInput);

    // Query database to verify letter was saved
    const letters = await db.select()
      .from(lettersTable)
      .where(eq(lettersTable.id, result.id))
      .execute();

    expect(letters).toHaveLength(1);
    const savedLetter = letters[0];
    expect(savedLetter.user_id).toEqual('test-user-1');
    expect(savedLetter.type).toEqual('domicile');
    expect(savedLetter.purpose).toEqual('For bank account registration');
    expect(savedLetter.status).toEqual('pending');
    expect(savedLetter.admin_notes).toBeNull();
    expect(savedLetter.pdf_url).toBeNull();
    expect(savedLetter.created_at).toBeInstanceOf(Date);
    expect(savedLetter.updated_at).toBeInstanceOf(Date);
  });

  it('should create letter with different letter types', async () => {
    const rtIntroInput: CreateLetterInput = {
      user_id: 'test-user-1',
      type: 'rt_introduction',
      purpose: 'Job application requirement'
    };

    const result = await createLetter(rtIntroInput);

    expect(result.type).toEqual('rt_introduction');
    expect(result.purpose).toEqual('Job application requirement');
    expect(result.status).toEqual('pending');
  });

  it('should create letter with income type', async () => {
    const incomeInput: CreateLetterInput = {
      user_id: 'test-user-1',
      type: 'income',
      purpose: 'Loan application at bank'
    };

    const result = await createLetter(incomeInput);

    expect(result.type).toEqual('income');
    expect(result.purpose).toEqual('Loan application at bank');
    expect(result.status).toEqual('pending');
  });

  it('should create letter with other type', async () => {
    const otherInput: CreateLetterInput = {
      user_id: 'test-user-1',
      type: 'other',
      purpose: 'Special request for documentation'
    };

    const result = await createLetter(otherInput);

    expect(result.type).toEqual('other');
    expect(result.purpose).toEqual('Special request for documentation');
    expect(result.status).toEqual('pending');
  });

  it('should generate unique letter IDs', async () => {
    const result1 = await createLetter(testInput);
    const result2 = await createLetter(testInput);

    expect(result1.id).not.toEqual(result2.id);
    expect(result1.id).toBeDefined();
    expect(result2.id).toBeDefined();
  });
});
