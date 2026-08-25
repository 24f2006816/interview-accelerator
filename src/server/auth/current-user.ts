import { NextRequest } from "next/server";
import { env } from "@/server/env";

export type CurrentUser = { id: string };

/** Phase 1 boundary: replace with Supabase server-session lookup when keys are configured. */
export async function getCurrentUser(request: NextRequest): Promise<CurrentUser | null> {
  if (env.server.ALLOW_LOCAL_DEV_USER === "true" && process.env.NODE_ENV !== "production") return { id: "local-development-user" };
  const userId = request.headers.get("x-user-id");
  return userId ? { id: userId } : null;
}
