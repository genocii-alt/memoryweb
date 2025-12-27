import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getThemes,
  getThemeById,
  createTheme,
  updateTheme,
  deleteTheme,
  getQuestionsByThemeId,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getUserRecordings,
  getUserRecordingByTheme,
  createRecording,
  deleteRecording,
  getAllRecordings,
  getAllUsers,
  getRecordingById,
} from "./db";
import { TRPCError } from "@trpc/server";

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

export const appRouter = router({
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

  admin: router({
    verifyPassword: publicProcedure
      .input(z.object({ password: z.string() }))
      .mutation(({ input }) => {
        const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
        if (input.password !== adminPassword) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Неверный пароль администратора" });
        }
        return { success: true };
      }),
    
    getAllRecordings: adminProcedure.query(() => getAllRecordings()),
    
    getAllUsers: adminProcedure.query(() => getAllUsers()),
    
    getRecordingById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getRecordingById(input.id)),
  }),

  themes: router({
    list: publicProcedure.query(() => getThemes()),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getThemeById(input.id)),
    
    create: adminProcedure
      .input(z.object({ title: z.string(), description: z.string().optional(), order: z.number().optional() }))
      .mutation(({ input }) => createTheme(input)),
    
    update: adminProcedure
      .input(z.object({ id: z.number(), title: z.string().optional(), description: z.string().optional(), order: z.number().optional() }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updateTheme(id, data);
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => deleteTheme(input.id)),
  }),

  questions: router({
    listByTheme: publicProcedure
      .input(z.object({ themeId: z.number() }))
      .query(({ input }) => getQuestionsByThemeId(input.themeId)),
    
    create: adminProcedure
      .input(z.object({ themeId: z.number(), text: z.string(), order: z.number().optional() }))
      .mutation(({ input }) => createQuestion(input)),
    
    update: adminProcedure
      .input(z.object({ id: z.number(), text: z.string().optional(), order: z.number().optional() }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updateQuestion(id, data);
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => deleteQuestion(input.id)),
  }),

  recordings: router({
    list: protectedProcedure.query(({ ctx }) => getUserRecordings(ctx.user.id)),
    
    getByTheme: protectedProcedure
      .input(z.object({ themeId: z.number() }))
      .query(({ ctx, input }) => getUserRecordingByTheme(ctx.user.id, input.themeId)),
    
    create: protectedProcedure
      .input(z.object({ themeId: z.number(), s3Key: z.string(), s3Url: z.string(), duration: z.number().optional(), fileSize: z.number().optional() }))
      .mutation(({ ctx, input }) => createRecording({ userId: ctx.user.id, ...input })),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const recording = await getUserRecordings(ctx.user.id);
        const owns = recording.some(r => r.id === input.id);
        if (!owns) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return deleteRecording(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
