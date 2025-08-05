
import { db } from '../db';
import { votingTable } from '../db/schema';
import { type CastVoteInput, type Voting } from '../schema';
import { eq } from 'drizzle-orm';

export const castVote = async (input: CastVoteInput): Promise<Voting> => {
  try {
    // First, get the current voting record
    const votingRecords = await db.select()
      .from(votingTable)
      .where(eq(votingTable.id, input.voting_id))
      .execute();

    if (votingRecords.length === 0) {
      throw new Error('Voting not found');
    }

    const voting = votingRecords[0];
    
    // Check if voting is still active
    const now = new Date();
    if (now < voting.start_date || now > voting.end_date) {
      throw new Error('Voting is not active');
    }

    // Parse existing votes
    const existingVotes = Array.isArray(voting.votes) ? voting.votes as any[] : [];
    
    // Check if user has already voted
    const hasAlreadyVoted = existingVotes.some((vote: any) => vote.user_id === input.user_id);
    if (hasAlreadyVoted) {
      throw new Error('User has already voted');
    }

    // Validate option index
    const options = Array.isArray(voting.options) ? voting.options as string[] : [];
    if (input.option_index < 0 || input.option_index >= options.length) {
      throw new Error('Invalid option index');
    }

    // Add the new vote
    const newVote = {
      user_id: input.user_id,
      option_index: input.option_index
    };
    const updatedVotes = [...existingVotes, newVote];

    // Update the voting record with the new vote
    const result = await db.update(votingTable)
      .set({
        votes: updatedVotes
      })
      .where(eq(votingTable.id, input.voting_id))
      .returning()
      .execute();

    const updatedVoting = result[0];
    
    // Return the updated voting record
    return {
      ...updatedVoting,
      options: updatedVoting.options as string[],
      votes: updatedVoting.votes as { user_id: string; option_index: number }[]
    };
  } catch (error) {
    console.error('Cast vote failed:', error);
    throw error;
  }
};
