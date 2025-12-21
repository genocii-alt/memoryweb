import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock user contexts
const adminUser = {
  id: 1,
  openId: "admin-user",
  email: "admin@example.com",
  name: "Admin User",
  loginMethod: "manus",
  role: "admin" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const regularUser = {
  id: 2,
  openId: "regular-user",
  email: "user@example.com",
  name: "Regular User",
  loginMethod: "manus",
  role: "user" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createMockContext(user: typeof adminUser | typeof regularUser | null): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("themes router", () => {
  it("should list themes publicly", async () => {
    const ctx = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const themes = await caller.themes.list();
    expect(Array.isArray(themes)).toBe(true);
  });

  it("should allow admin to create theme", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.themes.create({
      title: "Test Theme",
      description: "Test Description",
    });

    expect(result).toBeDefined();
  });

  it("should prevent non-admin from creating theme", async () => {
    const ctx = createMockContext(regularUser);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.themes.create({
        title: "Test Theme",
        description: "Test Description",
      });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("should allow admin to update theme", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    // First create a theme
    const created = await caller.themes.create({
      title: "Original Title",
      description: "Original Description",
    });

    // Then update it (assuming the created result has an id)
    const result = await caller.themes.update({
      id: 1,
      title: "Updated Title",
    });

    expect(result).toBeDefined();
  });

  it("should allow admin to delete theme", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.themes.delete({ id: 1 });
    expect(result).toBeDefined();
  });
});

describe("questions router", () => {
  it("should list questions by theme publicly", async () => {
    const ctx = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const questions = await caller.questions.listByTheme({ themeId: 1 });
    expect(Array.isArray(questions)).toBe(true);
  });

  it("should allow admin to create question", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.questions.create({
      themeId: 1,
      text: "Test Question?",
    });

    expect(result).toBeDefined();
  });

  it("should prevent non-admin from creating question", async () => {
    const ctx = createMockContext(regularUser);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.questions.create({
        themeId: 1,
        text: "Test Question?",
      });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });
});

describe("recordings router", () => {
  it("should list recordings for authenticated user", async () => {
    const ctx = createMockContext(regularUser);
    const caller = appRouter.createCaller(ctx);

    const recordings = await caller.recordings.list();
    expect(Array.isArray(recordings)).toBe(true);
  });

  it("should allow authenticated user to create recording", async () => {
    const ctx = createMockContext(regularUser);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recordings.create({
      themeId: 1,
      s3Key: "test-key.mp3",
      s3Url: "https://example.com/test.mp3",
      duration: 60,
      fileSize: 1024,
    });

    expect(result).toBeDefined();
  });

  it("should prevent non-authenticated user from creating recording", async () => {
    const ctx = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.recordings.create({
        themeId: 1,
        s3Key: "test-key.mp3",
        s3Url: "https://example.com/test.mp3",
      });
      expect.fail("Should have thrown UNAUTHORIZED error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });
});
