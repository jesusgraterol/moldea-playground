import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["@anthropic-ai/claude-agent-sdk"],
  outputFileTracingIncludes: { "/*": ["./moldea/**/*.md", "./data/history/**/*.json"] },
};

export default config;
