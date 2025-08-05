
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import {
  registerUserInputSchema,
  createReportInputSchema,
  updateReportInputSchema,
  createLetterInputSchema,
  updateLetterInputSchema,
  createAnnouncementInputSchema,
  createForumPostInputSchema,
  createVotingInputSchema,
  castVoteInputSchema,
  createFundTransactionInputSchema,
  createActivityEventInputSchema,
  createMessageInputSchema
} from './schema';

// Import handlers
import { extractKtpData } from './handlers/ocr_extract';
import { registerUser } from './handlers/register_user';
import { verifyUser } from './handlers/verify_user';
import { getUsers } from './handlers/get_users';
import { getUnverifiedUsers } from './handlers/get_unverified_users';
import { createReport } from './handlers/create_report';
import { getReports } from './handlers/get_reports';
import { getUserReports } from './handlers/get_user_reports';
import { updateReport } from './handlers/update_report';
import { createLetter } from './handlers/create_letter';
import { getLetters } from './handlers/get_letters';
import { getUserLetters } from './handlers/get_user_letters';
import { updateLetter } from './handlers/update_letter';
import { createAnnouncement } from './handlers/create_announcement';
import { getAnnouncements } from './handlers/get_announcements';
import { createForumPost } from './handlers/create_forum_post';
import { getForumPosts } from './handlers/get_forum_posts';
import { createVoting } from './handlers/create_voting';
import { getVoting } from './handlers/get_voting';
import { castVote } from './handlers/cast_vote';
import { createFundTransaction } from './handlers/create_fund_transaction';
import { getFundTransactions } from './handlers/get_fund_transactions';
import { getFundBalance } from './handlers/get_fund_balance';
import { createActivityEvent } from './handlers/create_activity_event';
import { getActivityEvents } from './handlers/get_activity_events';
import { createMessage } from './handlers/create_message';
import { getUserMessages } from './handlers/get_user_messages';
import { markMessageRead } from './handlers/mark_message_read';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // OCR and User Management
  extractKtpData: publicProcedure
    .input(z.object({ imageUrl: z.string() }))
    .mutation(({ input }) => extractKtpData(input.imageUrl)),
  
  registerUser: publicProcedure
    .input(registerUserInputSchema)
    .mutation(({ input }) => registerUser(input)),
  
  verifyUser: publicProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(({ input }) => verifyUser(input.userId)),
  
  getUsers: publicProcedure
    .query(() => getUsers()),
  
  getUnverifiedUsers: publicProcedure
    .query(() => getUnverifiedUsers()),

  // Reports Management
  createReport: publicProcedure
    .input(createReportInputSchema)
    .mutation(({ input }) => createReport(input)),
  
  getReports: publicProcedure
    .query(() => getReports()),
  
  getUserReports: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(({ input }) => getUserReports(input.userId)),
  
  updateReport: publicProcedure
    .input(updateReportInputSchema)
    .mutation(({ input }) => updateReport(input)),

  // Letters Management
  createLetter: publicProcedure
    .input(createLetterInputSchema)
    .mutation(({ input }) => createLetter(input)),
  
  getLetters: publicProcedure
    .query(() => getLetters()),
  
  getUserLetters: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(({ input }) => getUserLetters(input.userId)),
  
  updateLetter: publicProcedure
    .input(updateLetterInputSchema)
    .mutation(({ input }) => updateLetter(input)),

  // Announcements
  createAnnouncement: publicProcedure
    .input(createAnnouncementInputSchema)
    .mutation(({ input }) => createAnnouncement(input)),
  
  getAnnouncements: publicProcedure
    .query(() => getAnnouncements()),

  // Forum
  createForumPost: publicProcedure
    .input(createForumPostInputSchema)
    .mutation(({ input }) => createForumPost(input)),
  
  getForumPosts: publicProcedure
    .query(() => getForumPosts()),

  // Voting
  createVoting: publicProcedure
    .input(createVotingInputSchema)
    .mutation(({ input }) => createVoting(input)),
  
  getVoting: publicProcedure
    .query(() => getVoting()),
  
  castVote: publicProcedure
    .input(castVoteInputSchema)
    .mutation(({ input }) => castVote(input)),

  // Fund Management
  createFundTransaction: publicProcedure
    .input(createFundTransactionInputSchema)
    .mutation(({ input }) => createFundTransaction(input)),
  
  getFundTransactions: publicProcedure
    .query(() => getFundTransactions()),
  
  getFundBalance: publicProcedure
    .query(() => getFundBalance()),

  // Activity Events
  createActivityEvent: publicProcedure
    .input(createActivityEventInputSchema)
    .mutation(({ input }) => createActivityEvent(input)),
  
  getActivityEvents: publicProcedure
    .query(() => getActivityEvents()),

  // Messages
  createMessage: publicProcedure
    .input(createMessageInputSchema)
    .mutation(({ input }) => createMessage(input)),
  
  getUserMessages: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(({ input }) => getUserMessages(input.userId)),
  
  markMessageRead: publicProcedure
    .input(z.object({ messageId: z.string() }))
    .mutation(({ input }) => markMessageRead(input.messageId)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();
