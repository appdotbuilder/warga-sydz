
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { votingTable, usersTable } from '../db/schema';
import { getVoting } from '../handlers/get_voting';

// Test user data
const testUser = {
  id: 'user-1',
  email: 'test@example.com',
  firebase_uid: 'firebase-123',
  role: 'admin' as const,
  verified: true,
  full_name: 'Test User',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testuser'
};

// Test voting data
const testVoting1 = {
  id: 'voting-1',
  title: 'Community Budget Allocation',
  description: 'Vote on how to allocate the community budget for next year',
  options: ['Infrastructure', 'Social Programs', 'Environmental Projects'],
  votes: [
    { user_id: 'user-1', option_index: 0 },
    { user_id: 'user-2', option_index: 1 }
  ],
  start_date: new Date('2024-01-01'),
  end_date: new Date('2024-01-31'),
  created_by: 'user-1'
};

const testVoting2 = {
  id: 'voting-2',
  title: 'New Community Center Design',
  description: 'Choose the design for our new community center',
  options: ['Modern Design', 'Traditional Design'],
  votes: [],
  start_date: new Date('2024-02-01'),
  end_date: new Date('2024-02-28'),
  created_by: 'user-1'
};

describe('getVoting', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no voting polls exist', async () => {
    const result = await getVoting();
    expect(result).toEqual([]);
  });

  it('should return all voting polls', async () => {
    // Create test user first
    await db.insert(usersTable).values(testUser).execute();

    // Create test voting polls
    await db.insert(votingTable).values([
      {
        ...testVoting1,
        options: JSON.stringify(testVoting1.options),
        votes: JSON.stringify(testVoting1.votes)
      },
      {
        ...testVoting2,
        options: JSON.stringify(testVoting2.options),
        votes: JSON.stringify(testVoting2.votes)
      }
    ]).execute();

    const result = await getVoting();

    expect(result).toHaveLength(2);
    
    // Check first voting poll
    const voting1 = result.find(v => v.id === 'voting-1');
    expect(voting1).toBeDefined();
    expect(voting1!.title).toEqual('Community Budget Allocation');
    expect(voting1!.description).toEqual('Vote on how to allocate the community budget for next year');
    expect(voting1!.options).toEqual(['Infrastructure', 'Social Programs', 'Environmental Projects']);
    expect(voting1!.votes).toEqual([
      { user_id: 'user-1', option_index: 0 },
      { user_id: 'user-2', option_index: 1 }
    ]);
    expect(voting1!.start_date).toBeInstanceOf(Date);
    expect(voting1!.end_date).toBeInstanceOf(Date);
    expect(voting1!.created_by).toEqual('user-1');
    expect(voting1!.created_at).toBeInstanceOf(Date);

    // Check second voting poll
    const voting2 = result.find(v => v.id === 'voting-2');
    expect(voting2).toBeDefined();
    expect(voting2!.title).toEqual('New Community Center Design');
    expect(voting2!.options).toEqual(['Modern Design', 'Traditional Design']);
    expect(voting2!.votes).toEqual([]);
  });

  it('should handle voting with multiple votes correctly', async () => {
    // Create test user first
    await db.insert(usersTable).values(testUser).execute();

    const votingWithManyVotes = {
      id: 'voting-3',
      title: 'Meeting Time Preference',
      description: 'When should we hold community meetings?',
      options: ['Morning', 'Afternoon', 'Evening'],
      votes: [
        { user_id: 'user-1', option_index: 0 },
        { user_id: 'user-2', option_index: 2 },
        { user_id: 'user-3', option_index: 1 },
        { user_id: 'user-4', option_index: 0 }
      ],
      start_date: new Date('2024-03-01'),
      end_date: new Date('2024-03-15'),
      created_by: 'user-1'
    };

    await db.insert(votingTable).values({
      ...votingWithManyVotes,
      options: JSON.stringify(votingWithManyVotes.options),
      votes: JSON.stringify(votingWithManyVotes.votes)
    }).execute();

    const result = await getVoting();

    expect(result).toHaveLength(1);
    expect(result[0].votes).toHaveLength(4);
    expect(result[0].votes).toEqual([
      { user_id: 'user-1', option_index: 0 },
      { user_id: 'user-2', option_index: 2 },
      { user_id: 'user-3', option_index: 1 },
      { user_id: 'user-4', option_index: 0 }
    ]);
  });
});
