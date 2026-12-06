import type { NextConfig } from "next";

const config: NextConfig = {
  outputFileTracingIncludes: {
    "/*": ["./moldea/agents/feedback-triage/*.md", "./moldea/context/*.md", "./moldea/decisions/*.md", "./data/archive/**/*.json"],
  },
};

export default config;
