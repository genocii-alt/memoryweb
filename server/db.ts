import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, themes, questions, recordings, InsertTheme, InsertQuestion, InsertRecording } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Themes queries
export async function getThemes() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(themes).orderBy(themes.order);
}

export async function getThemeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(themes).where(eq(themes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createTheme(data: InsertTheme) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(themes).values(data);
  return result;
}

export async function updateTheme(id: number, data: Partial<InsertTheme>) {
  const db = await getDb();
  if (!db) return undefined;
  return db.update(themes).set(data).where(eq(themes.id, id));
}

export async function deleteTheme(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db.delete(themes).where(eq(themes.id, id));
}

// Questions queries
export async function getQuestionsByThemeId(themeId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(questions).where(eq(questions.themeId, themeId)).orderBy(questions.order);
}

export async function createQuestion(data: InsertQuestion) {
  const db = await getDb();
  if (!db) return undefined;
  return db.insert(questions).values(data);
}

export async function updateQuestion(id: number, data: Partial<InsertQuestion>) {
  const db = await getDb();
  if (!db) return undefined;
  return db.update(questions).set(data).where(eq(questions.id, id));
}

export async function deleteQuestion(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db.delete(questions).where(eq(questions.id, id));
}

// Recordings queries
export async function getUserRecordings(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(recordings).where(eq(recordings.userId, userId));
}

export async function getUserRecordingByTheme(userId: number, themeId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(recordings)
    .where(and(eq(recordings.userId, userId), eq(recordings.themeId, themeId)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createRecording(data: InsertRecording) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(recordings).values(data);
  return result;
}

export async function updateRecording(id: number, data: Partial<InsertRecording>) {
  const db = await getDb();
  if (!db) return undefined;
  return db.update(recordings).set(data).where(eq(recordings.id, id));
}

export async function deleteRecording(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db.delete(recordings).where(eq(recordings.id, id));
}


// Admin queries
export async function getAllRecordings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(recordings).orderBy(recordings.createdAt);
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(users.createdAt);
}

export async function getRecordingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(recordings).where(eq(recordings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
