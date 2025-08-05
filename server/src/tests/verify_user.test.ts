
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type RegisterUserInput } from '../schema';
import { verifyUser } from '../handlers/verify_user';
import { eq } from 'drizzle-orm';

// Test user data
const testUser: RegisterUserInput = {
  email: 'test@example.com',
  firebase_uid: 'firebase-uid-123',
  full_name: 'Test User',
  nik: '1234567890123456',
  address: '123 Test Street',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testuser'
};

describe('verifyUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should verify an unverified user', async () => {
    // Create test user (defaults to verified: false)
    const insertResult = await db.insert(usersTable)
      .values({
        id: 'test-user-id',
        ...testUser,
        role: 'warga',
        verified: false
      })
      .returning()
      .execute();

    const createdUser = insertResult[0];
    expect(createdUser.verified).toBe(false);

    // Verify the user
    const result = await verifyUser('test-user-id');

    // Check the returned user data
    expect(result.id).toBe('test-user-id');
    expect(result.verified).toBe(true);
    expect(result.email).toBe(testUser.email);
    expect(result.full_name).toBe(testUser.full_name);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at > createdUser.updated_at).toBe(true);
  });

  it('should update verified status in database', async () => {
    // Create test user
    await db.insert(usersTable)
      .values({
        id: 'test-user-id',
        ...testUser,
        role: 'warga',
        verified: false
      })
      .execute();

    // Verify the user
    await verifyUser('test-user-id');

    // Check database was updated
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, 'test-user-id'))
      .execute();

    expect(users).toHaveLength(1);
    expect(users[0].verified).toBe(true);
    expect(users[0].updated_at).toBeInstanceOf(Date);
  });

  it('should handle already verified user', async () => {
    // Create already verified user
    await db.insert(usersTable)
      .values({
        id: 'test-user-id',
        ...testUser,
        role: 'warga',
        verified: true
      })
      .execute();

    // Verify the user again
    const result = await verifyUser('test-user-id');

    // Should still return success with verified: true
    expect(result.verified).toBe(true);
    expect(result.id).toBe('test-user-id');
  });

  it('should throw error for non-existent user', async () => {
    // Try to verify user that doesn't exist
    await expect(verifyUser('non-existent-id')).rejects.toThrow(/not found/i);
  });

  it('should preserve all user data when verifying', async () => {
    // Create test user with all fields
    await db.insert(usersTable)
      .values({
        id: 'test-user-id',
        ...testUser,
        role: 'admin',
        verified: false
      })
      .execute();

    // Verify the user
    const result = await verifyUser('test-user-id');

    // Check all original data is preserved
    expect(result.email).toBe(testUser.email);
    expect(result.firebase_uid).toBe(testUser.firebase_uid);
    expect(result.role).toBe('admin');
    expect(result.full_name).toBe(testUser.full_name);
    expect(result.nik).toBe(testUser.nik);
    expect(result.address).toBe(testUser.address);
    expect(result.date_of_birth).toEqual(testUser.date_of_birth);
    expect(result.place_of_birth).toBe(testUser.place_of_birth);
    expect(result.ktp_photo_url).toBe(testUser.ktp_photo_url);
    expect(result.username).toBe(testUser.username);
    expect(result.verified).toBe(true); // Only this should change
  });
});
