
import { db } from '../db';
import { votingTable } from '../db/schema';
import { type Voting } from '../schema';

export const getVoting = async (): Promise<Voting[]> => {
  try {
    const results = await db.select()
      .from(votingTable)
      .execute();

    // Transform database results to match schema
    return results.map(voting => ({
      ...voting,
      options: voting.options as string[],
      votes: voting.votes as Array<{ user_id: string; option_index: number }>
    }));
  } catch (error) {
    console.error('Failed to fetch voting polls:', error);
    throw error;
  }
};
