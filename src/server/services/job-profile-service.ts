import { z } from "zod";
import { db } from "@/server/db/client";
import { assertDatabaseConfigured } from "@/server/env";

export const createJobProfileSchema = z.object({ name: z.string().trim().min(2).max(120) });
export async function createJobProfile(userId: string, input: z.infer<typeof createJobProfileSchema>) {
  assertDatabaseConfigured();
  await db.profile.upsert({ where: { id: userId }, create: { id: userId }, update: {} });
  return db.jobProfile.create({ data: { userId, name: input.name } });
}
export async function listJobProfiles(userId: string) { assertDatabaseConfigured(); return db.jobProfile.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }); }
