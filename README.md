# ¿Quién fue?

A party guessing game for friends, playable on one phone or online with room codes.

> Personal project (2025). Built to explore a product idea end to end; it's a working prototype, not a production service.

## Features

- Local mode: pass one device around the group
- Online mode: create or join a room with a code and play in real time
- Player profiles with avatars
- Error boundaries and not-found pages for invalid rooms
- Installable as a PWA

## Tech stack

Next.js · React · TypeScript · Tailwind CSS · shadcn/ui · Firebase (Auth + Realtime Database)

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your keys
npm run dev
```

## Environment variables

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_DATABASE_URL`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`

## Author

Gonzalo Chiaradia · [GitHub](https://github.com/Gonzachara) · [LinkedIn](https://www.linkedin.com/in/gonzalochiaradia/)
