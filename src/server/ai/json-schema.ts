import type { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
export function objectSchema(name: string, schema: z.ZodTypeAny) { return { type: "json_schema" as const, name, strict: true, schema: zodToJsonSchema(schema, { name, $refStrategy: "none" }) }; }
