import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { fetchLeadsFromSheet } from "./googleSheets";
import { storagePut } from "./storage";
import { z } from "zod";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Leads API - fetches from Google Sheets
  leads: router({
    list: publicProcedure.query(async () => {
      try {
        const leads = await fetchLeadsFromSheet();
        return {
          success: true,
          leads,
          lastUpdated: new Date().toISOString(),
        };
      } catch (error) {
        console.error('[Leads API] Error:', error);
        return {
          success: false,
          leads: [],
          lastUpdated: new Date().toISOString(),
          error: 'Failed to fetch leads',
        };
      }
    }),
  }),

  // File upload API - for contract uploads
  upload: router({
    contract: publicProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // Base64 encoded file data
        contentType: z.string(),
        leadId: z.string().optional(),
        leadEmail: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          // Decode base64 to buffer
          const buffer = Buffer.from(input.fileData, 'base64');
          
          // Generate unique file key
          const timestamp = Date.now();
          const randomSuffix = Math.random().toString(36).substring(2, 8);
          const sanitizedFileName = input.fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
          const fileKey = `contracts/${timestamp}-${randomSuffix}-${sanitizedFileName}`;
          
          // Upload to S3
          const { url } = await storagePut(fileKey, buffer, input.contentType);
          
          return {
            success: true,
            url,
            fileKey,
            fileName: input.fileName,
          };
        } catch (error) {
          console.error('[Upload API] Error:', error);
          return {
            success: false,
            error: 'Failed to upload file',
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
