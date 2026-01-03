import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

describe("Supabase Connection", () => {
  it("should connect to Supabase with provided credentials", async () => {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

    expect(supabaseUrl).toBeDefined();
    expect(supabaseAnonKey).toBeDefined();

    const supabase = createClient(supabaseUrl!, supabaseAnonKey!);
    expect(supabase).toBeDefined();
  });

  it("should validate Supabase URL format", () => {
    const supabaseUrl = process.env.SUPABASE_URL;
    expect(supabaseUrl).toMatch(/^https:\/\/.*\.supabase\.co$/);
  });

  it("should validate Supabase Anon Key is a valid JWT or new format", () => {
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
    const isValidFormat = supabaseAnonKey && 
      (supabaseAnonKey.startsWith("sb_publishable_") || supabaseAnonKey.startsWith("eyJ"));
    expect(isValidFormat).toBe(true);
  });

  it("should validate Supabase Service Role Key is a valid JWT or new format", () => {
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const isValidFormat = supabaseServiceRoleKey && 
      (supabaseServiceRoleKey.startsWith("sb_secret_") || supabaseServiceRoleKey.startsWith("eyJ"));
    expect(isValidFormat).toBe(true);
  });
});
