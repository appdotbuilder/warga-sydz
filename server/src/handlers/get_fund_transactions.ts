
import { db } from '../db';
import { fundTransactionsTable } from '../db/schema';
import { type FundTransaction } from '../schema';
import { desc } from 'drizzle-orm';

export const getFundTransactions = async (): Promise<FundTransaction[]> => {
  try {
    const results = await db.select()
      .from(fundTransactionsTable)
      .orderBy(desc(fundTransactionsTable.created_at))
      .execute();

    // Convert numeric fields back to numbers before returning
    return results.map(transaction => ({
      ...transaction,
      amount: parseFloat(transaction.amount) // Convert string back to number
    }));
  } catch (error) {
    console.error('Failed to fetch fund transactions:', error);
    throw error;
  }
};
