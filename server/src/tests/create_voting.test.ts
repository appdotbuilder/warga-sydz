
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { votingTable, usersTable } from '../db/schema';
import { type CreateVotingInput } from '../schema';
import { createVoting } from '../handlers/create_voting';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// Test user for foreign key reference
const testUser = {
  id: nanoid(),
  email: 'admin@test.com',
  firebase_uid: 'firebase-123',
  role: 'admin' as const,
  verified: true,
  full_name: 'Admin User',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'admin_user'
};

// Simple test input
const testInput: CreateVotingInput = {
  title: 'Test Election',
  description: 'A voting poll for testing purposes',
  options: ['Option A', 'Option B', 'Option C'],
  start_date: new Date('2024-01-01'),
  end_date: new Date('2024-01-31'),
  created_by: testUser.id
};

describe('createVoting', () => {
  beforeEach(async () => {
    await createDB();
    // Create test user for foreign key reference
    await db.insert(usersTable).values(testUser).execute();
  });
  
  afterEach(resetDB);

  it('should create a voting poll', async () => {
    const result = await createVoting(testInput);

    // Basic field validation
    expect(result.title).toEqual('Test Election');
    expect(result.description).toEqual(testInput.description);
    expect(result.options).toEqual(['Option A', 'Option B', 'Option C']);
    expect(result.votes).toEqual([]);
    expect(result.start_date).toEqual(testInput.start_date);
    expect(result.end_date).toEqual(testInput.end_date);
    expect(result.created_by).toEqual(testUser.id);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save voting poll to database', async () => {
    const result = await createVoting(testInput);

    // Query using proper drizzle syntax
    const votingPolls = await db.select()
      .from(votingTable)
      .where(eq(votingTable.id, result.id))
      .execute();

    expect(votingPolls).toHaveLength(1);
    expect(votingPolls[0].title).toEqual('Test Election');
    expect(votingPolls[0].description).toEqual(testInput.description);
    expect(votingPolls[0].options).toEqual(['Option A', 'Option B', 'Option C']);
    expect(votingPolls[0].votes).toEqual([]);
    expect(votingPolls[0].start_date).toEqual(testInput.start_date);
    expect(votingPolls[0].end_date).toEqual(testInput.end_date);
    expect(votingPolls[0].created_by).toEqual(testUser.id);
    expect(votingPolls[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle multiple options correctly', async () => {
    const multiOptionInput: CreateVotingInput = {
      ...testInput,
      title: 'Multi-option Poll',
      options: ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon']
    };

    const result = await createVoting(multiOptionInput);

    expect(result.options).toHaveLength(5);
    expect(result.options).toEqual(['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon']);

    // Verify in database
    const votingPolls = await db.select()
      .from(votingTable)
      .where(eq(votingTable.id, result.id))
      .execute();

    expect(votingPolls[0].options).toEqual(['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon']);
  });
});
