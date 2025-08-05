
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type RegisterUserInput, type User } from '../schema';
import { randomUUID } from 'crypto';

export const registerUser = async (input: RegisterUserInput): Promise<User> => {
  try {
    // Insert user record
    const result = await db.insert(usersTable)
      .values({
        id: randomUUID(),
        email: input.email,
        firebase_uid: input.firebase_uid,
        role: 'warga', // Default role
        verified: false, // User starts unverified, needs admin approval
        full_name: input.full_name,
        nik: input.nik,
        address: input.address,
        date_of_birth: input.date_of_birth,
        place_of_birth: input.place_of_birth,
        ktp_photo_url: input.ktp_photo_url,
        username: input.username
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('User registration failed:', error);
    throw error;
  }
};
