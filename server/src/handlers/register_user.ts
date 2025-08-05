
import { type RegisterUserInput, type User } from '../schema';

export async function registerUser(input: RegisterUserInput): Promise<User> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is to register a new user in the database
    // User starts with verified = false and needs admin approval
    
    return Promise.resolve({
        id: "placeholder-id",
        email: input.email,
        firebase_uid: input.firebase_uid,
        role: 'warga' as const,
        verified: false,
        full_name: input.full_name,
        nik: input.nik,
        address: input.address,
        date_of_birth: input.date_of_birth,
        place_of_birth: input.place_of_birth,
        ktp_photo_url: input.ktp_photo_url,
        username: input.username,
        created_at: new Date(),
        updated_at: new Date()
    } as User);
}
