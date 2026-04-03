# Sweden Flyer Index

A deployable Next.js starter for a website that publishes **official weekly flyer links** from major supermarkets in Sweden.

The app is intentionally simple:
- public homepage with the latest published flyer link per retailer
- retailer archive pages
- admin review screen
- intake API for newsletter emails or n8n
- file-based demo storage in `data/flyers.json`

## What this version does

- indexes flyers from newsletters instead of scraping
- stores metadata for each weekly flyer
- lets you review and publish only official outbound links
- runs locally with only code and no database setup

## Local launch

1. Install dependencies

```bash
npm install
```

2. Copy the environment example

```bash
cp .env.example .env.local
```

3. Start the dev server

```bash
npm run dev
```

4. Open:
- public site: `http://localhost:3000`
- admin: `http://localhost:3000/admin`

## Production launch with only code

This repo is enough to launch a first version.

### Fastest path: Vercel

1. Push this folder to GitHub
2. Import the repo into Vercel
3. Add environment variables from `.env.example`
4. Deploy

That gives you a working public site and admin UI.

## Important limitation of the demo

The demo uses `data/flyers.json` as storage. That is fine for local development and UI testing, but it is **not suitable for multi-user production** because writes to local disk are not durable on most serverless hosts.

### For a real launch, replace the file store with one of these:
- Supabase Postgres
- Neon Postgres
- Railway Postgres
- any hosted Postgres database

You can keep the same UI and API routes and only swap the persistence layer in `lib/flyers.ts`.

## Suggested real launch path

### Phase 1: launch the site quickly
- deploy the code as-is
- use the built-in demo data
- verify the design and publishing flow

### Phase 2: make it production-ready
- replace JSON file storage with Postgres
- add admin authentication
- connect n8n to `/api/intake`
- add `/api/revalidate` calls after publish

## Intake API

This endpoint accepts newsletter data:

`POST /api/intake`

Example:

```bash
curl -X POST http://localhost:3000/api/intake \
  -H "Content-Type: application/json" \
  -d '{
    "sender": "newsletter@willys.se",
    "subject": "Veckans erbjudanden vecka 14",
    "body": "See this week''s offers https://www.willys.se/erbjudanden 1/4-7/4",
    "receivedAt": "2026-04-03T08:00:00.000Z"
  }'
```

The app will:
- identify the retailer
- extract the best flyer URL
- parse week/date metadata
- create a new record in `needs_review`

## n8n wiring

In n8n, build this workflow:

1. Gmail Trigger or IMAP Email Trigger
2. HTML/Text cleanup
3. HTTP Request node to `POST /api/intake`
4. optional Slack notification: "New flyer pending review"

Payload sent from n8n:

```json
{
  "sender": "{{$json.from}}",
  "subject": "{{$json.subject}}",
  "body": "{{$json.text || $json.html}}",
  "receivedAt": "{{$json.date}}",
  "backupUrl": ""
}
```

## Files worth editing first

- `data/flyers.json` sample content
- `lib/flyers.ts` storage logic and extraction helpers
- `app/page.tsx` homepage
- `app/admin/page.tsx` admin page
- `app/api/intake/route.ts` email intake endpoint
- `app/api/publish/route.ts` publish action

## How to go live from code only

If you want the shortest possible route:

1. Deploy this repo to Vercel
2. Keep the static demo data at first
3. Manually edit `data/flyers.json` or use the admin panel locally
4. When the concept is validated, switch to Supabase

That is the cleanest answer to “how do I launch with only the code?”

You **can** launch with only this code, but for ongoing weekly updates in production you will want a real database.

## Recommended next upgrade

Move `lib/flyers.ts` from JSON to Supabase while keeping the same pages and APIs. That gives you durable storage and lets n8n add flyers automatically.
