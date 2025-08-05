
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, lettersTable } from '../db/schema';
import { getUserLetters } from '../handlers/get_user_letters';

const testUser = {
  id: 'test-user-1',
  email: 'user@test.com',
  firebase_uid: 'firebase-uid-1',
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

const testLetter1 = {
  id: 'letter-1',
  user_id: 'test-user-1',
  type: 'domicile' as const,
  purpose: 'Bank account opening',
  status: 'pending' as const,
  admin_notes: null,
  pdf_url: null
};

const testLetter2 = {
  id: 'letter-2',
  user_id: 'test-user-1',
  type: 'income' as const,
  purpose: 'Loan application',
  status: 'approved' as const,
  admin_notes: 'Approved for processing',
  pdf_url: 'https://example.com/letter.pdf'
};

const testLetter3 = {
  id: 'letter-3',
  user_id: 'different-user',
  type: 'rt_introduction' as const,
  purpose: 'Job application',
  status: 'ready' as const,
  admin_notes: null,
  pdf_url: 'https://example.com/intro.pdf'
};

describe('getUserLetters', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return letters for the specified user', async () => {
    // Create test user
    await db.insert(usersTable).values(testUser).execute();

    // Create test letters
    await db.insert(lettersTable).values([testLetter1, testLetter2, testLetter3]).execute();

    const result = await getUserLetters('test-user-1');

    expect(result).toHaveLength(2);
    
    // Should only return letters for the specified user
    result.forEach(letter => {
      expect(letter.user_id).toEqual('test-user-1');
    });

    // Check that both letters are included
    const letterIds = result.map(letter => letter.id);
    expect(letterIds).toContain('letter-1');
    expect(letterIds).toContain('letter-2');
    expect(letterIds).not.toContain('letter-3');
  });

  it('should return letters ordered by created_at desc (newest first)', async () => {
    // Create test user
    await db.insert(usersTable).values(testUser).execute();

    // Create letters with different timestamps
    const now = new Date();
    const earlier = new Date(now.getTime() - 60000); // 1 minute earlier

    await db.insert(lettersTable).values([
      { ...testLetter1, created_at: earlier },
      { ...testLetter2, created_at: now }
    ]).execute();

    const result = await getUserLetters('test-user-1');

    expect(result).toHaveLength(2);
    // Newest should be first
    expect(result[0].id).toEqual('letter-2');
    expect(result[1].id).toEqual('letter-1');
    expect(result[0].created_at >= result[1].created_at).toBe(true);
  });

  it('should return empty array for user with no letters', async () => {
    // Create test user
    await db.insert(usersTable).values(testUser).execute();

    const result = await getUserLetters('test-user-1');

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return empty array for non-existent user', async () => {
    const result = await getUserLetters('non-existent-user');

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should include all letter fields correctly', async () => {
    // Create test user
    await db.insert(usersTable).values(testUser).execute();

    // Create letter with all fields populated
    await db.insert(lettersTable).values(testLetter2).execute();

    const result = await getUserLetters('test-user-1');

    expect(result).toHaveLength(1);
    const letter = result[0];

    expect(letter.id).toEqual('letter-2');
    expect(letter.user_id).toEqual('test-user-1');
    expect(letter.type).toEqual('income');
    expect(letter.purpose).toEqual('Loan application');
    expect(letter.status).toEqual('approved');
    expect(letter.admin_notes).toEqual('Approved for processing');
    expect(letter.pdf_url).toEqual('https://example.com/letter.pdf');
    expect(letter.created_at).toBeInstanceOf(Date);
    expect(letter.updated_at).toBeInstanceOf(Date);
  });
});
