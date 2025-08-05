
import { db } from '../db';
import { votingTable } from '../db/schema';
import { type CreateVotingInput, type Voting } from '../schema';
import { nanoid } from 'nanoid';

export const createVoting = async (input: CreateVotingInput): Promise<Voting> => {
  try {
    // Insert voting record
    const result = await db.insert(votingTable)
      .values({
        id: nanoid(),
        title: input.title,
        description: input.description,
        options: input.options,
        votes: [],
        start_date: input.start_date,
        end_date: input.end_date,
        created_by: input.created_by
      })
      .returning()
      .execute();

    const voting = result[0];
    return {
      ...voting,
      options: voting.options as string[],
      votes: voting.votes as Array<{ user_id: string; option_index: number }>
    };
  } catch (error) {
    console.error('Voting creation failed:', error);
    throw error;
  }
};
