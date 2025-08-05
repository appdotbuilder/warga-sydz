
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { messagesTable, usersTable } from '../db/schema';
import { markMessageRead } from '../handlers/mark_message_read';
import { eq } from 'drizzle-orm';

describe('markMessageRead', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should mark a message as read', async () => {
    // Create test users first
    const sender = await db.insert(usersTable)
      .values({
        id: 'sender-1',
        email: 'sender@example.com',
        firebase_uid: 'firebase-sender-1',
        role: 'warga',
        verified: true,
        full_name: 'Test Sender',
        nik: '1234567890123456',
        address: 'Test Address',
        date_of_birth: new Date('1990-01-01'),
        place_of_birth: 'Test City',
        ktp_photo_url: 'https://example.com/ktp.jpg',
        username: 'testsender'
      })
      .returning()
      .execute();

    const recipient = await db.insert(usersTable)
      .values({
        id: 'recipient-1',
        email: 'recipient@example.com',
        firebase_uid: 'firebase-recipient-1',
        role: 'warga',
        verified: true,
        full_name: 'Test Recipient',
        nik: '1234567890123457',
        address: 'Test Address 2',
        date_of_birth: new Date('1990-01-01'),
        place_of_birth: 'Test City',
        ktp_photo_url: 'https://example.com/ktp2.jpg',
        username: 'testrecipient'
      })
      .returning()
      .execute();

    // Create test message (initially unread)
    const message = await db.insert(messagesTable)
      .values({
        id: 'message-1',
        sender_id: sender[0].id,
        recipient_id: recipient[0].id,
        subject: 'Test Message',
        content: 'This is a test message',
        is_read: false
      })
      .returning()
      .execute();

    // Mark message as read
    const result = await markMessageRead('message-1');

    // Verify the result
    expect(result.id).toEqual('message-1');
    expect(result.sender_id).toEqual(sender[0].id);
    expect(result.recipient_id).toEqual(recipient[0].id);
    expect(result.subject).toEqual('Test Message');
    expect(result.content).toEqual('This is a test message');
    expect(result.is_read).toBe(true);
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should update message in database', async () => {
    // Create test users first
    const sender = await db.insert(usersTable)
      .values({
        id: 'sender-2',
        email: 'sender2@example.com',
        firebase_uid: 'firebase-sender-2',
        role: 'admin',
        verified: true,
        full_name: 'Admin Sender',
        nik: '1234567890123458',
        address: 'Admin Address',
        date_of_birth: new Date('1985-01-01'),
        place_of_birth: 'Admin City',
        ktp_photo_url: 'https://example.com/admin-ktp.jpg',
        username: 'adminsender'
      })
      .returning()
      .execute();

    // Create test message for broadcast (recipient_id is null)
    const message = await db.insert(messagesTable)
      .values({
        id: 'message-2',
        sender_id: sender[0].id,
        recipient_id: null, // Broadcast message
        subject: 'Broadcast Message',
        content: 'This is a broadcast message',
        is_read: false
      })
      .returning()
      .execute();

    // Mark message as read
    await markMessageRead('message-2');

    // Query database to verify update
    const updatedMessage = await db.select()
      .from(messagesTable)
      .where(eq(messagesTable.id, 'message-2'))
      .execute();

    expect(updatedMessage).toHaveLength(1);
    expect(updatedMessage[0].is_read).toBe(true);
    expect(updatedMessage[0].subject).toEqual('Broadcast Message');
    expect(updatedMessage[0].recipient_id).toBeNull();
  });

  it('should throw error for non-existent message', async () => {
    await expect(markMessageRead('non-existent-id'))
      .rejects.toThrow(/Message with id non-existent-id not found/);
  });

  it('should handle already read message', async () => {
    // Create test user
    const user = await db.insert(usersTable)
      .values({
        id: 'user-3',
        email: 'user3@example.com',
        firebase_uid: 'firebase-user-3',
        role: 'warga',
        verified: false,
        full_name: 'Test User 3',
        nik: '1234567890123459',
        address: 'User 3 Address',
        date_of_birth: new Date('1992-05-15'),
        place_of_birth: 'User City',
        ktp_photo_url: 'https://example.com/user3-ktp.jpg',
        username: null
      })
      .returning()
      .execute();

    // Create message that is already read
    const message = await db.insert(messagesTable)
      .values({
        id: 'message-3',
        sender_id: user[0].id,
        recipient_id: user[0].id, // Self message
        subject: 'Already Read Message',
        content: 'This message is already read',
        is_read: true // Already marked as read
      })
      .returning()
      .execute();

    // Try to mark as read again
    const result = await markMessageRead('message-3');

    // Should still work and return the message
    expect(result.is_read).toBe(true);
    expect(result.subject).toEqual('Already Read Message');
  });
});
