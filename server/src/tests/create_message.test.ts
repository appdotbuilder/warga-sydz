
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { messagesTable, usersTable } from '../db/schema';
import { type CreateMessageInput } from '../schema';
import { createMessage } from '../handlers/create_message';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// Test users for sender and recipient
const testSender = {
  id: nanoid(),
  email: 'sender@example.com',
  firebase_uid: 'sender-firebase-uid',
  role: 'admin' as const,
  verified: true,
  full_name: 'Test Sender',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testsender'
};

const testRecipient = {
  id: nanoid(),
  email: 'recipient@example.com',
  firebase_uid: 'recipient-firebase-uid',
  role: 'warga' as const,
  verified: true,
  full_name: 'Test Recipient',
  nik: '1234567890123457',
  address: 'Test Address 2',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City 2',
  ktp_photo_url: 'https://example.com/ktp2.jpg',
  username: 'testrecipient'
};

// Test input for personal message
const testPersonalMessageInput: CreateMessageInput = {
  sender_id: testSender.id,
  recipient_id: testRecipient.id,
  subject: 'Test Message Subject',
  content: 'This is a test message content.'
};

// Test input for broadcast message
const testBroadcastMessageInput: CreateMessageInput = {
  sender_id: testSender.id,
  recipient_id: null,
  subject: 'Broadcast Announcement',
  content: 'This is a broadcast message to all residents.'
};

describe('createMessage', () => {
  beforeEach(async () => {
    await createDB();
    
    // Create test users
    await db.insert(usersTable).values([testSender, testRecipient]).execute();
  });
  
  afterEach(resetDB);

  it('should create a personal message', async () => {
    const result = await createMessage(testPersonalMessageInput);

    // Basic field validation
    expect(result.sender_id).toEqual(testSender.id);
    expect(result.recipient_id).toEqual(testRecipient.id);
    expect(result.subject).toEqual('Test Message Subject');
    expect(result.content).toEqual('This is a test message content.');
    expect(result.is_read).toEqual(false);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should create a broadcast message', async () => {
    const result = await createMessage(testBroadcastMessageInput);

    // Basic field validation
    expect(result.sender_id).toEqual(testSender.id);
    expect(result.recipient_id).toBeNull();
    expect(result.subject).toEqual('Broadcast Announcement');
    expect(result.content).toEqual('This is a broadcast message to all residents.');
    expect(result.is_read).toEqual(false);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save message to database', async () => {
    const result = await createMessage(testPersonalMessageInput);

    // Query using proper drizzle syntax
    const messages = await db.select()
      .from(messagesTable)
      .where(eq(messagesTable.id, result.id))
      .execute();

    expect(messages).toHaveLength(1);
    expect(messages[0].sender_id).toEqual(testSender.id);
    expect(messages[0].recipient_id).toEqual(testRecipient.id);
    expect(messages[0].subject).toEqual('Test Message Subject');
    expect(messages[0].content).toEqual('This is a test message content.');
    expect(messages[0].is_read).toEqual(false);
    expect(messages[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle messages with long content', async () => {
    const longContentInput: CreateMessageInput = {
      sender_id: testSender.id,
      recipient_id: testRecipient.id,
      subject: 'Long Message',
      content: 'A'.repeat(1000) // Very long content
    };

    const result = await createMessage(longContentInput);

    expect(result.content).toHaveLength(1000);
    expect(result.subject).toEqual('Long Message');
    expect(result.sender_id).toEqual(testSender.id);
    expect(result.recipient_id).toEqual(testRecipient.id);
  });

  it('should create multiple messages correctly', async () => {
    // Create first message
    const firstMessage = await createMessage(testPersonalMessageInput);
    
    // Create second message
    const secondMessageInput: CreateMessageInput = {
      sender_id: testRecipient.id,
      recipient_id: testSender.id,
      subject: 'Reply Message',
      content: 'This is a reply message.'
    };
    const secondMessage = await createMessage(secondMessageInput);

    // Verify both messages exist in database
    const messages = await db.select()
      .from(messagesTable)
      .execute();

    expect(messages).toHaveLength(2);
    
    // Find messages by ID to verify they're both there
    const firstFound = messages.find(m => m.id === firstMessage.id);
    const secondFound = messages.find(m => m.id === secondMessage.id);
    
    expect(firstFound).toBeDefined();
    expect(secondFound).toBeDefined();
    expect(firstFound!.sender_id).toEqual(testSender.id);
    expect(secondFound!.sender_id).toEqual(testRecipient.id);
  });
});
