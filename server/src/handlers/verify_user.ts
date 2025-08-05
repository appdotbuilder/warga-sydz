
import { type User } from '../schema';

export async function verifyUser(userId: string): Promise<User> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is for admin to verify a user (set verified = true)
    
    return Promise.resolve({
        id: userId,
        email: "placeholder@email.com",
        firebase_uid: "placeholder-firebase-uid",
        role: 'warga' as const,
        verified: true,
        full_name: "Placeholder Name",
        nik: "1234567890123456",
        address: "Placeholder Address",
        date_of_birth: new Date(),
        place_of_birth: "Placeholder City",
        ktp_photo_url: "placeholder-url",
        username: "placeholder-username",
        created_at: new Date(),
        updated_at: new Date()
    } as User);
}
