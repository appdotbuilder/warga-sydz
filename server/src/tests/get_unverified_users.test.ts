
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type User } from '../schema';
import { getUnverifiedUsers } from '../handlers/get_unverified_users';

// Test user data
const verifiedUser = {
  id: 'user-1',
  email: 'verified@example.com',
  firebase_uid: 'firebase-1',
  role: 'warga' as const,
  verified: true,
  full_name: 'Verified User',
  nik: '1234567890123',
  address: '123 Main St',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Jakarta',
  ktp_photo_url: 'https://example.com/ktp1.jpg',
  username: 'verified_user'
};

const unverifiedUser1 = {
  id: 'user-2',
  email: 'unverified1@example.com',
  firebase_uid: 'firebase-2',
  role: 'warga' as const,
  verified: false,
  full_name: 'Unverified User 1',
  nik: '2234567890123',
  address: '456 Oak Ave',
  date_of_birth: new Date('1991-02-02'),
  place_of_birth: 'Bandung',
  ktp_photo_url: 'https://example.com/ktp2.jpg',
  username: 'unverified_user1'
};

const unverifiedUser2 = {
  id: 'user-3',
  email: 'unverified2@example.com',
  firebase_uid: 'firebase-3',
  role: 'admin' as const,
  verified: false,
  full_name: 'Unverified Admin',
  nik: '3234567890123',
  address: '789 Pine Rd',
  date_of_birth: new Date('1992-03-03'),
  place_of_birth: 'Surabaya',
  ktp_photo_url: 'https://example.com/ktp3.jpg',
  username: null
};

describe('getUnverifiedUsers', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no unverified users exist', async () => {
    // Insert only verified user
    await db.insert(usersTable).values(verifiedUser).execute();

    const result = await getUnverifiedUsers();

    expect(result).toEqual([]);
  });

  it('should return only unverified users', async () => {
    // Insert all test users
    await db.insert(usersTable).values([
      verifiedUser,
      unverifiedUser1,
      unverifiedUser2
    ]).execute();

    const result = await getUnverifiedUsers();

    expect(result).toHaveLength(2);
    
    // Check that only unverified users are returned
    const userIds = result.map(user => user.id).sort();
    expect(userIds).toEqual(['user-2', 'user-3']);
    
    // Verify all returned users have verified = false
    result.forEach(user => {
      expect(user.verified).toBe(false);
    });
  });

  it('should return unverified users with all fields correctly', async () => {
    // Insert unverified user
    await db.insert(usersTable).values(unverifiedUser1).execute();

    const result = await getUnverifiedUsers();

    expect(result).toHaveLength(1);
    
    const user = result[0];
    expect(user.id).toEqual('user-2');
    expect(user.email).toEqual('unverified1@example.com');
    expect(user.firebase_uid).toEqual('firebase-2');
    expect(user.role).toEqual('warga');
    expect(user.verified).toBe(false);
    expect(user.full_name).toEqual('Unverified User 1');
    expect(user.nik).toEqual('2234567890123');
    expect(user.address).toEqual('456 Oak Ave');
    expect(user.date_of_birth).toBeInstanceOf(Date);
    expect(user.place_of_birth).toEqual('Bandung');
    expect(user.ktp_photo_url).toEqual('https://example.com/ktp2.jpg');
    expect(user.username).toEqual('unverified_user1');
    expect(user.created_at).toBeInstanceOf(Date);
    expect(user.updated_at).toBeInstanceOf(Date);
  });

  it('should return unverified users regardless of role', async () => {
    // Insert unverified users with different roles
    await db.insert(usersTable).values([
      unverifiedUser1, // warga role
      unverifiedUser2  // admin role
    ]).execute();

    const result = await getUnverifiedUsers();

    expect(result).toHaveLength(2);
    
    const roles = result.map(user => user.role).sort();
    expect(roles).toEqual(['admin', 'warga']);
    
    // All should be unverified
    result.forEach(user => {
      expect(user.verified).toBe(false);
    });
  });
});
