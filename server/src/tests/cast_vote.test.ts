
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { votingTable, usersTable } from '../db/schema';
import { type CastVoteInput } from '../schema';
import { castVote } from '../handlers/cast_vote';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

describe('castVote', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  // Helper function to create a user directly in DB
  const createTestUser = async () => {
    const userId = nanoid();
    await db.insert(usersTable).values({
      id: userId,
      email: 'voter@test.com',
      firebase_uid: 'voter-uid-123',
      full_name: 'Test Voter',
      nik: '1234567890123456',
      address: 'Test Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg',
      username: 'testvoter'
    });
    return userId;
  };

  // Helper function to create admin user directly in DB
  const createTestAdmin = async () => {
    const adminId = nanoid();
    await db.insert(usersTable).values({
      id: adminId,
      email: 'admin@test.com',
      firebase_uid: 'admin-uid-123',
      full_name: 'Test Admin',
      nik: '9876543210987654',
      address: 'Admin Address',
      date_of_birth: new Date('1985-01-01'),
      place_of_birth: 'Admin City',
      ktp_photo_url: 'https://example.com/admin-ktp.jpg',
      username: 'testadmin',
      role: 'admin' as const
    });
    return adminId;
  };

  // Helper function to create a voting directly in DB
  const createTestVoting = async (adminId: string, startDate: Date, endDate: Date) => {
    const votingId = nanoid();
    await db.insert(votingTable).values({
      id: votingId,
      title: 'Test Voting',
      description: 'A test voting',
      options: ['Option A', 'Option B', 'Option C'],
      votes: [],
      start_date: startDate,
      end_date: endDate,
      created_by: adminId
    });
    return votingId;
  };

  it('should cast a vote successfully', async () => {
    // Create user and admin
    const userId = await createTestUser();
    const adminId = await createTestAdmin();

    // Create active voting
    const votingId = await createTestVoting(
      adminId,
      new Date(Date.now() - 60000), // 1 minute ago
      new Date(Date.now() + 60000)  // 1 minute from now
    );

    // Cast a vote
    const voteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: 1
    };

    const result = await castVote(voteInput);

    // Verify the vote was cast
    expect(result.id).toEqual(votingId);
    expect(result.votes).toHaveLength(1);
    expect(result.votes[0].user_id).toEqual(userId);
    expect(result.votes[0].option_index).toEqual(1);
    expect(result.title).toEqual('Test Voting');
    expect(result.options).toEqual(['Option A', 'Option B', 'Option C']);
  });

  it('should save vote to database', async () => {
    // Create user and admin
    const userId = await createTestUser();
    const adminId = await createTestAdmin();

    // Create active voting
    const votingId = await createTestVoting(
      adminId,
      new Date(Date.now() - 60000),
      new Date(Date.now() + 60000)
    );

    // Cast a vote
    const voteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: 0
    };

    await castVote(voteInput);

    // Verify in database
    const votingRecords = await db.select()
      .from(votingTable)
      .where(eq(votingTable.id, votingId))
      .execute();

    expect(votingRecords).toHaveLength(1);
    const savedVoting = votingRecords[0];
    const votes = savedVoting.votes as any[];
    expect(votes).toHaveLength(1);
    expect(votes[0].user_id).toEqual(userId);
    expect(votes[0].option_index).toEqual(0);
  });

  it('should throw error for non-existent voting', async () => {
    const userId = await createTestUser();

    const voteInput: CastVoteInput = {
      voting_id: 'non-existent-id',
      user_id: userId,
      option_index: 0
    };

    await expect(castVote(voteInput)).rejects.toThrow(/voting not found/i);
  });

  it('should throw error if user already voted', async () => {
    // Create user and admin
    const userId = await createTestUser();
    const adminId = await createTestAdmin();

    // Create active voting
    const votingId = await createTestVoting(
      adminId,
      new Date(Date.now() - 60000),
      new Date(Date.now() + 60000)
    );

    // Cast first vote
    const voteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: 0
    };
    await castVote(voteInput);

    // Try to cast second vote
    const secondVoteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: 1
    };

    await expect(castVote(secondVoteInput)).rejects.toThrow(/already voted/i);
  });

  it('should throw error for inactive voting', async () => {
    // Create user and admin
    const userId = await createTestUser();
    const adminId = await createTestAdmin();

    // Create expired voting
    const votingId = await createTestVoting(
      adminId,
      new Date(Date.now() - 120000), // 2 minutes ago
      new Date(Date.now() - 60000)   // 1 minute ago (ended)
    );

    // Try to cast vote on expired voting
    const voteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: 0
    };

    await expect(castVote(voteInput)).rejects.toThrow(/not active/i);
  });

  it('should throw error for voting that hasnt started', async () => {
    // Create user and admin
    const userId = await createTestUser();
    const adminId = await createTestAdmin();

    // Create future voting
    const votingId = await createTestVoting(
      adminId,
      new Date(Date.now() + 60000),  // 1 minute from now (not started)
      new Date(Date.now() + 120000)  // 2 minutes from now
    );

    // Try to cast vote on future voting
    const voteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: 0
    };

    await expect(castVote(voteInput)).rejects.toThrow(/not active/i);
  });

  it('should throw error for invalid option index', async () => {
    // Create user and admin
    const userId = await createTestUser();
    const adminId = await createTestAdmin();

    // Create active voting
    const votingId = await createTestVoting(
      adminId,
      new Date(Date.now() - 60000),
      new Date(Date.now() + 60000)
    );

    // Try to vote for option index 3 (out of bounds - only indices 0, 1, 2 exist)
    const voteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: 3
    };

    await expect(castVote(voteInput)).rejects.toThrow(/invalid option index/i);
  });

  it('should throw error for negative option index', async () => {
    // Create user and admin
    const userId = await createTestUser();
    const adminId = await createTestAdmin();

    // Create active voting
    const votingId = await createTestVoting(
      adminId,
      new Date(Date.now() - 60000),
      new Date(Date.now() + 60000)
    );

    // Try to vote for negative option index
    const voteInput: CastVoteInput = {
      voting_id: votingId,
      user_id: userId,
      option_index: -1
    };

    await expect(castVote(voteInput)).rejects.toThrow(/invalid option index/i);
  });
});
