
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type RegisterUserInput } from '../schema';
import { getUsers } from '../handlers/get_users';

// Test user data
const testUser1: RegisterUserInput = {
  email: 'user1@example.com',
  firebase_uid: 'firebase_uid_1',
  full_name: 'Test User One',
  nik: '1234567890123456',
  address: '123 Test Street',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp1.jpg',
  username: 'testuser1'
};

const testUser2: RegisterUserInput = {
  email: 'user2@example.com',
  firebase_uid: 'firebase_uid_2',
  full_name: 'Test User Two',
  nik: '2345678901234567',
  address: '456 Test Avenue',
  date_of_birth: new Date('1985-05-15'),
  place_of_birth: 'Test Town',
  ktp_photo_url: 'https://example.com/ktp2.jpg',
  username: 'testuser2'
};

describe('getUsers', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no users exist', async () => {
    const result = await getUsers();
    expect(result).toEqual([]);
  });

  it('should return all users', async () => {
    // Create test users
    await db.insert(usersTable)
      .values([
        {
          id: 'user1',
          ...testUser1
        },
        {
          id: 'user2',
          ...testUser2
        }
      ])
      .execute();

    const result = await getUsers();

    expect(result).toHaveLength(2);
    
    // Check first user
    const user1 = result.find(u => u.id === 'user1');
    expect(user1).toBeDefined();
    expect(user1!.email).toEqual('user1@example.com');
    expect(user1!.full_name).toEqual('Test User One');
    expect(user1!.nik).toEqual('1234567890123456');
    expect(user1!.role).toEqual('warga');
    expect(user1!.verified).toEqual(false);
    expect(user1!.created_at).toBeInstanceOf(Date);
    expect(user1!.updated_at).toBeInstanceOf(Date);

    // Check second user
    const user2 = result.find(u => u.id === 'user2');
    expect(user2).toBeDefined();
    expect(user2!.email).toEqual('user2@example.com');
    expect(user2!.full_name).toEqual('Test User Two');
    expect(user2!.username).toEqual('testuser2');
  });

  it('should return users with different roles', async () => {
    // Create admin user
    await db.insert(usersTable)
      .values({
        id: 'admin1',
        ...testUser1,
        email: 'admin@example.com',
        role: 'admin',
        verified: true
      })
      .execute();

    // Create regular user
    await db.insert(usersTable)
      .values({
        id: 'user1',
        ...testUser2,
        role: 'warga',
        verified: false
      })
      .execute();

    const result = await getUsers();

    expect(result).toHaveLength(2);
    
    const admin = result.find(u => u.role === 'admin');
    const warga = result.find(u => u.role === 'warga');
    
    expect(admin).toBeDefined();
    expect(admin!.verified).toEqual(true);
    expect(warga).toBeDefined();
    expect(warga!.verified).toEqual(false);
  });

  it('should return users with all fields populated', async () => {
    await db.insert(usersTable)
      .values({
        id: 'user1',
        ...testUser1
      })
      .execute();

    const result = await getUsers();
    const user = result[0];

    // Verify all required fields are present
    expect(user.id).toBeDefined();
    expect(user.email).toBeDefined();
    expect(user.firebase_uid).toBeDefined();
    expect(user.role).toBeDefined();
    expect(user.verified).toBeDefined();
    expect(user.full_name).toBeDefined();
    expect(user.nik).toBeDefined();
    expect(user.address).toBeDefined();
    expect(user.date_of_birth).toBeInstanceOf(Date);
    expect(user.place_of_birth).toBeDefined();
    expect(user.ktp_photo_url).toBeDefined();
    expect(user.created_at).toBeInstanceOf(Date);
    expect(user.updated_at).toBeInstanceOf(Date);
  });
});
