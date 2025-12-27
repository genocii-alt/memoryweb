import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";

describe("Supabase Connection", () => {
  it("should connect to Supabase with valid credentials", async () => {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

    expect(supabaseUrl).toBeDefined();
    expect(supabaseAnonKey).toBeDefined();

    // Create Supabase client
    const supabase = createClient(supabaseUrl!, supabaseAnonKey!);

    // Test connection by fetching auth status
    const { data, error } = await supabase.auth.getSession();

    // Connection is successful if we get a response (even if session is null)
    expect(error).toBeNull();
    expect(data).toBeDefined();
  });

  it("should have service role key defined", () => {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(serviceRoleKey).toBeDefined();
    expect(serviceRoleKey?.length).toBeGreaterThan(0);
  });

  it("should have anon key defined", () => {
    const anonKey = process.env.SUPABASE_ANON_KEY;
    expect(anonKey).toBeDefined();
    expect(anonKey?.length).toBeGreaterThan(0);
  });
});
