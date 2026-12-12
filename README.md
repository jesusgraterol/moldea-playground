# Feedback Inbox

Feedback Inbox gives a small B2B product team one place to collect customer requests, review suggested groupings, and see how many customer accounts are affected by each idea.

## Run locally

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. A local SQLite workspace starts with sample organizations, requests, and ideas. The Inbox, review queue, Ideas, Digest, Roadmap and Archive work locally. The AI suggestion action uses Vercel AI Gateway and requires a configured gateway connection. The other workflows work without one.

The app is intended as a single shared workspace. The workspace database lives under `var/` by default. Set `FEEDBACK_INBOX_DATA_DIR` to use a different data directory.
