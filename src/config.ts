import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.string().default("4000"),
  SLACK_SIGNING_SECRET: z.string(),
  SLACK_BOT_TOKEN: z.string(),
  AWS_REGION: z.string(),
  AURORA_RESOURCE_ARN: z.string(),
  AURORA_SECRET_ARN: z.string(),
  AURORA_DATABASE: z.string(),
  OPENSEARCH_ENDPOINT: z.string(),
  OPENSEARCH_API_KEY: z.string().optional(),
  LANGGRAPH_API_KEY: z.string(),
  LLM_MODEL: z.string().default("gpt-4o-mini"),
  RAG_TOP_K: z.string().default("5"),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration", parsed.error.format());
  process.exit(1);
}

export const config = {
  ...parsed.data,
  PORT: Number(parsed.data.PORT),
  RAG_TOP_K: Number(parsed.data.RAG_TOP_K),
};
