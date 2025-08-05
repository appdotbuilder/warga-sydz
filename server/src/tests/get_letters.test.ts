
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { lettersTable, usersTable } from '../db/schema';
import { getLetters } from '../handlers/get_letters';
import { eq } from 'drizzle-orm';

// Test user data for foreign key requirements
const testUser = {
  id: 'user1',
  email: 'test@example.com',
  firebase_uid: 'firebase123',
  role: 'warga' as const,
  verified: false,
  full_name: 'Test User',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testuser'
};

// Test letter data
const testLetter1 = {
  id: 'letter1',
  user_id: 'user1',
  type: 'domicile' as const,
  purpose: 'For bank account opening',
  status: 'pending' as const,
  admin_notes: null,
  pdf_url: null
};

const testLetter2 = {
  id: 'letter2',
  user_id: 'user1',
  type: 'income' as const,
  purpose: 'For loan application',
  status: 'approved' as const,
  admin_notes: 'Approved by admin',
  pdf_url: 'https://example.com/letter.pdf'
};

describe('getLetters', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no letters exist', async () => {
    const result = await getLetters();
    expect(result).toEqual([]);
  });

  it('should fetch all letters from database', async () => {
    // Create prerequisite user
    await db.insert(usersTable).values(testUser).execute();
    
    // Create test letters
    await db.insert(lettersTable).values([testLetter1, testLetter2]).execute();

    const result = await getLetters();

    expect(result).toHaveLength(2);
    
    // Verify first letter
    const letter1 = result.find(l => l.id === 'letter1')!;
    expect(letter1.id).toEqual('letter1');
    expect(letter1.user_id).toEqual('user1');
    expect(letter1.type).toEqual('domicile');
    expect(letter1.purpose).toEqual('For bank account opening');
    expect(letter1.status).toEqual('pending');
    expect(letter1.admin_notes).toBeNull();
    expect(letter1.pdf_url).toBeNull();
    expect(letter1.created_at).toBeInstanceOf(Date);
    expect(letter1.updated_at).toBeInstanceOf(Date);

    // Verify second letter
    const letter2 = result.find(l => l.id === 'letter2')!;
    expect(letter2.id).toEqual('letter2');
    expect(letter2.type).toEqual('income');
    expect(letter2.purpose).toEqual('For loan application');
    expect(letter2.status).toEqual('approved');
    expect(letter2.admin_notes).toEqual('Approved by admin');
    expect(letter2.pdf_url).toEqual('https://example.com/letter.pdf');
    expect(letter2.created_at).toBeInstanceOf(Date);
    expect(letter2.updated_at).toBeInstanceOf(Date);
  });

  it('should return letters with all available statuses', async () => {
    // Create prerequisite user
    await db.insert(usersTable).values(testUser).execute();

    // Create letters with different statuses
    const letters = [
      { ...testLetter1, id: 'letter1', status: 'pending' as const },
      { ...testLetter1, id: 'letter2', status: 'approved' as const },
      { ...testLetter1, id: 'letter3', status: 'rejected' as const },
      { ...testLetter1, id: 'letter4', status: 'ready' as const }
    ];

    await db.insert(lettersTable).values(letters).execute();

    const result = await getLetters();

    expect(result).toHaveLength(4);
    
    const statuses = result.map(l => l.status).sort();
    expect(statuses).toEqual(['approved', 'pending', 'ready', 'rejected']);
  });

  it('should verify letters are persisted in database', async () => {
    // Create prerequisite user
    await db.insert(usersTable).values(testUser).execute();
    
    // Create test letter
    await db.insert(lettersTable).values(testLetter1).execute();

    // Fetch through handler
    const result = await getLetters();

    // Verify data exists in database
    const dbLetters = await db.select()
      .from(lettersTable)
      .where(eq(lettersTable.id, 'letter1'))
      .execute();

    expect(dbLetters).toHaveLength(1);
    expect(dbLetters[0].id).toEqual('letter1');
    expect(dbLetters[0].user_id).toEqual('user1');
    expect(dbLetters[0].type).toEqual('domicile');
    expect(dbLetters[0].purpose).toEqual('For bank account opening');
    
    // Verify handler result matches database
    expect(result).toHaveLength(1);
    expect(result[0].id).toEqual(dbLetters[0].id);
    expect(result[0].user_id).toEqual(dbLetters[0].user_id);
    expect(result[0].type).toEqual(dbLetters[0].type);
    expect(result[0].purpose).toEqual(dbLetters[0].purpose);
  });
});
