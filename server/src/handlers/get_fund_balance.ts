
import { db } from '../db';
import { fundTransactionsTable } from '../db/schema';
import { sql, eq } from 'drizzle-orm';

export async function getFundBalance(): Promise<{ balance: number; income: number; expense: number }> {
  try {
    // Get sum of income transactions
    const incomeResult = await db.select({
      total: sql<string>`COALESCE(SUM(${fundTransactionsTable.amount}), 0)`
    })
    .from(fundTransactionsTable)
    .where(eq(fundTransactionsTable.type, 'income'))
    .execute();

    // Get sum of expense transactions
    const expenseResult = await db.select({
      total: sql<string>`COALESCE(SUM(${fundTransactionsTable.amount}), 0)`
    })
    .from(fundTransactionsTable)
    .where(eq(fundTransactionsTable.type, 'expense'))
    .execute();

    // Convert numeric strings to numbers
    const income = parseFloat(incomeResult[0].total);
    const expense = parseFloat(expenseResult[0].total);
    const balance = income - expense;

    return {
      balance,
      income,
      expense
    };
  } catch (error) {
    console.error('Failed to calculate fund balance:', error);
    throw error;
  }
}
