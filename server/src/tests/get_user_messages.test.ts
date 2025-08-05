
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { messagesTable, usersTable } from '../db/schema';
import { type CreateMessageInput } from '../schema';
import { getUserMessages } from '../handlers/get_user_messages';

// Test users
const testUser1 = {
  id: 'user-1',
  email: 'user1@example.com',
  firebase_uid: 'firebase-uid-1',
  role: 'warga' as const,
  verified: true,
  full_name: 'User One',
  nik: '1234567890123456',
  address: '123 Main St',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Jakarta',
  ktp_photo_url: 'https://example.com/ktp1.jpg',
  username: 'user1'
};

const testUser2 = {
  id: 'user-2',
  email: 'user2@example.com',
  firebase_uid: 'firebase-uid-2',
  role: 'warga' as const,
  verified: true,
  full_name: 'User Two',
  nik: '1234567890123457',
  address: '456 Oak Ave',
  date_of_birth: new Date('1985-06-15'),
  place_of_birth: 'Bandung',
  ktp_photo_url: 'https://example.com/ktp2.jpg',
  username: 'user2'
};

const adminUser = {
  id: 'admin-1',
  email: 'admin@example.com',
  firebase_uid: 'firebase-uid-admin',
  role: 'admin' as const,
  verified: true,
  full_name: 'Admin User',
  nik: '1234567890123458',
  address: '789 Admin St',
  date_of_birth: new Date('1980-03-20'),
  place_of_birth: 'Surabaya',
  ktp_photo_url: 'https://example.com/ktp_admin.jpg',
  username: 'admin'
};

describe('getUserMessages', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return messages addressed to specific user', async () => {
    // Create test users
    await db.insert(usersTable).values([testUser1, testUser2, adminUser]).execute();

    // Create direct message to user1
    await db.insert(messagesTable).values({
      id: 'msg-1',
      sender_id: adminUser.id,
      recipient_id: testUser1.id,
      subject: 'Direct Message',
      content: 'This is a direct message to user1',
      is_read: false
    }).execute();

    // Create message to user2 (should not appear for user1)
    await db.insert(messagesTable).values({
      id: 'msg-2',
      sender_id: adminUser.id,
      recipient_id: testUser2.id,
      subject: 'Message to User2',
      content: 'This message is for user2 only',
      is_read: false
    }).execute();

    const messages = await getUserMessages(testUser1.id);

    expect(messages).toHaveLength(1);
    expect(messages[0].id).toEqual('msg-1');
    expect(messages[0].recipient_id).toEqual(testUser1.id);
    expect(messages[0].subject).toEqual('Direct Message');
    expect(messages[0].content).toEqual('This is a direct message to user1');
    expect(messages[0].sender_id).toEqual(adminUser.id);
    expect(messages[0].is_read).toBe(false);
    expect(messages[0].created_at).toBeInstanceOf(Date);
  });

  it('should return broadcast messages (recipient_id is null)', async () => {
    // Create test users
    await db.insert(usersTable).values([testUser1, adminUser]).execute();

    // Create broadcast message
    await db.insert(messagesTable).values({
      id: 'msg-broadcast',
      sender_id: adminUser.id,
      recipient_id: null, // Broadcast message
      subject: 'Broadcast Announcement',
      content: 'This is a broadcast message for everyone',
      is_read: false
    }).execute();

    const messages = await getUserMessages(testUser1.id);

    expect(messages).toHaveLength(1);
    expect(messages[0].id).toEqual('msg-broadcast');
    expect(messages[0].recipient_id).toBeNull();
    expect(messages[0].subject).toEqual('Broadcast Announcement');
    expect(messages[0].content).toEqual('This is a broadcast message for everyone');
    expect(messages[0].sender_id).toEqual(adminUser.id);
  });

  it('should return both direct and broadcast messages', async () => {
    // Create test users
    await db.insert(usersTable).values([testUser1, testUser2, adminUser]).execute();

    // Create direct message to user1
    await db.insert(messagesTable).values({
      id: 'msg-direct',
      sender_id: adminUser.id,
      recipient_id: testUser1.id,
      subject: 'Direct Message',
      content: 'Direct message content',
      is_read: false
    }).execute();

    // Create broadcast message
    await db.insert(messagesTable).values({
      id: 'msg-broadcast',
      sender_id: adminUser.id,
      recipient_id: null,
      subject: 'Broadcast Message',
      content: 'Broadcast message content',
      is_read: false
    }).execute();

    // Create message to different user (should not appear)
    await db.insert(messagesTable).values({
      id: 'msg-other',
      sender_id: adminUser.id,
      recipient_id: testUser2.id,
      subject: 'Message to Other User',
      content: 'This should not appear',
      is_read: false
    }).execute();

    const messages = await getUserMessages(testUser1.id);

    expect(messages).toHaveLength(2);
    
    // Messages should be ordered by created_at descending (newest first)
    const messageIds = messages.map(m => m.id);
    expect(messageIds).toContain('msg-direct');
    expect(messageIds).toContain('msg-broadcast');
    expect(messageIds).not.toContain('msg-other');
  });

  it('should return messages ordered by created_at descending', async () => {
    // Create test users
    await db.insert(usersTable).values([testUser1, adminUser]).execute();

    // Create messages with different timestamps
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    await db.insert(messagesTable).values([
      {
        id: 'msg-oldest',
        sender_id: adminUser.id,
        recipient_id: testUser1.id,
        subject: 'Oldest Message',
        content: 'This is the oldest message',
        is_read: false,
        created_at: twoHoursAgo
      },
      {
        id: 'msg-newest',
        sender_id: adminUser.id,
        recipient_id: testUser1.id,
        subject: 'Newest Message',
        content: 'This is the newest message',
        is_read: false,
        created_at: now
      },
      {
        id: 'msg-middle',
        sender_id: adminUser.id,
        recipient_id: testUser1.id,
        subject: 'Middle Message',
        content: 'This is the middle message',
        is_read: false,
        created_at: oneHourAgo
      }
    ]).execute();

    const messages = await getUserMessages(testUser1.id);

    expect(messages).toHaveLength(3);
    // Should be ordered newest first
    expect(messages[0].id).toEqual('msg-newest');
    expect(messages[1].id).toEqual('msg-middle');
    expect(messages[2].id).toEqual('msg-oldest');
  });

  it('should return empty array when user has no messages', async () => {
    // Create test users
    await db.insert(usersTable).values([testUser1, testUser2, adminUser]).execute();

    // Create message only for user2
    await db.insert(messagesTable).values({
      id: 'msg-for-user2',
      sender_id: adminUser.id,
      recipient_id: testUser2.id,
      subject: 'Message for User2',
      content: 'This is only for user2',
      is_read: false
    }).execute();

    const messages = await getUserMessages(testUser1.id);

    expect(messages).toHaveLength(0);
    expect(messages).toEqual([]);
  });
});
