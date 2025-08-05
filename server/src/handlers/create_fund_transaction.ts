
import { db } from '../db';
import { fundTransactionsTable } from '../db/schema';
import { type CreateFundTransactionInput, type FundTransaction } from '../schema';
import { nanoid } from 'nanoid';

export const createFundTransaction = async (input: CreateFundTransactionInput): Promise<FundTransaction> => {
  try {
    // Insert fund transaction record
    const result = await db.insert(fundTransactionsTable)
      .values({
        id: nanoid(),
        type: input.type,
        amount: input.amount.toString(), // Convert number to string for numeric column
        description: input.description,
        category: input.category,
        receipt_url: input.receipt_url,
        created_by: input.created_by
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const transaction = result[0];
    return {
      ...transaction,
      amount: parseFloat(transaction.amount) // Convert string back to number
    };
  } catch (error) {
    console.error('Fund transaction creation failed:', error);
    throw error;
  }
};
