
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type RegisterUserInput } from '../schema';
import { registerUser } from '../handlers/register_user';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: RegisterUserInput = {
  email: 'test@example.com',
  firebase_uid: 'firebase_test_123',
  full_name: 'Test User',
  nik: '1234567890123456',
  address: 'Jl. Test No. 123, Jakarta',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Jakarta',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testuser'
};

describe('registerUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should register a new user with correct defaults', async () => {
    const result = await registerUser(testInput);

    // Basic field validation
    expect(result.email).toEqual('test@example.com');
    expect(result.firebase_uid).toEqual('firebase_test_123');
    expect(result.full_name).toEqual('Test User');
    expect(result.nik).toEqual('1234567890123456');
    expect(result.address).toEqual('Jl. Test No. 123, Jakarta');
    expect(result.date_of_birth).toEqual(new Date('1990-01-01'));
    expect(result.place_of_birth).toEqual('Jakarta');
    expect(result.ktp_photo_url).toEqual('https://example.com/ktp.jpg');
    expect(result.username).toEqual('testuser');
    
    // Default values validation
    expect(result.role).toEqual('warga');
    expect(result.verified).toEqual(false);
    
    // Generated fields validation
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('string');
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save user to database', async () => {
    const result = await registerUser(testInput);

    // Query database to verify user was saved
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.id))
      .execute();

    expect(users).toHaveLength(1);
    const savedUser = users[0];
    
    expect(savedUser.email).toEqual('test@example.com');
    expect(savedUser.firebase_uid).toEqual('firebase_test_123');
    expect(savedUser.role).toEqual('warga');
    expect(savedUser.verified).toEqual(false);
    expect(savedUser.full_name).toEqual('Test User');
    expect(savedUser.nik).toEqual('1234567890123456');
    expect(savedUser.created_at).toBeInstanceOf(Date);
    expect(savedUser.updated_at).toBeInstanceOf(Date);
  });

  it('should handle nullable username', async () => {
    const inputWithoutUsername: RegisterUserInput = {
      ...testInput,
      username: null
    };

    const result = await registerUser(inputWithoutUsername);

    expect(result.username).toBeNull();
    
    // Verify in database
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.id))
      .execute();

    expect(users[0].username).toBeNull();
  });

  it('should enforce unique constraints', async () => {
    // Register first user
    await registerUser(testInput);

    // Try to register user with same email
    const duplicateEmailInput: RegisterUserInput = {
      ...testInput,
      firebase_uid: 'different_firebase_uid',
      nik: '9876543210987654',
      username: 'differentuser'
    };

    await expect(registerUser(duplicateEmailInput)).rejects.toThrow(/duplicate key value/i);

    // Try to register user with same firebase_uid
    const duplicateFirebaseInput: RegisterUserInput = {
      ...testInput,
      email: 'different@example.com',
      nik: '9876543210987654',
      username: 'differentuser'
    };

    await expect(registerUser(duplicateFirebaseInput)).rejects.toThrow(/duplicate key value/i);

    // Try to register user with same NIK
    const duplicateNikInput: RegisterUserInput = {
      ...testInput,
      email: 'different@example.com',
      firebase_uid: 'different_firebase_uid',
      username: 'differentuser'
    };

    await expect(registerUser(duplicateNikInput)).rejects.toThrow(/duplicate key value/i);
  });
});
