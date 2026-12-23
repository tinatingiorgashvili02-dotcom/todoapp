# Todo App

A todo list with Google sign-in. Each person gets their own private tasks, available on any device. Built with Next.js, [shadcn/ui](https://ui.shadcn.com), MongoDB and [Better Auth](https://better-auth.com).

## Features

- Sign up and sign in with Google, limited to 5 attempts a minute
- Add, edit, complete and delete tasks
- Filter by all, active or done
- Clear all finished tasks at once
- Light and dark mode, following your system setting

## Set up (once)

You need Node.js 20.9 or newer. Copy `.env.example` to `.env.local`, then fill it in:

1. **MongoDB:** in Atlas, copy the connection string from **Connect > Drivers**. Under **Network Access**, allow the address the app runs from.
2. **Google:** in Google Cloud, open **Google Auth Platform > Clients** and copy the client ID and secret. Add this redirect URI: `http://localhost:3000/api/auth/callback/google`.
3. **Better Auth:** set `BETTER_AUTH_SECRET` to the output of `openssl rand -base64 32`.

`.env.local` holds passwords, so never commit it.

## Run it

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. Run the tests with `npm test`.

## Interface

Use shadcn components for all interface elements. Add one with `npx shadcn@latest add <name>`; they live in `components/ui`. Everything is sized in rem, so the `font-size` on `html` in `app/globals.css` scales the whole app.

## Sign-in limit

Each IP address gets 5 sign-in or sign-up attempts a minute. The 6th blocks it for 15 minutes. The code is in `lib/rate-limiter.js` and `lib/auth.js`.

- Counts are kept in memory. They reset when the server restarts and aren't shared between servers, so run a single instance.
- People on the same network can share an IP address, and so share the limit.
- Put the app behind a host or proxy that sets `X-Forwarded-For`. Without one, clients can fake their address.

## Put it online

The app runs on Vercel, which publishes every push to `main`.

1. In the Vercel project, open **Settings > Environment Variables** and add everything in `.env.example`. Use the site's https address for `BETTER_AUTH_URL` and a new `BETTER_AUTH_SECRET`.
2. In Google Cloud, add `https://<your address>/api/auth/callback/google` as a redirect URI.
3. In MongoDB Atlas, under **Network Access**, allow connections from Vercel. Its addresses change, so this usually means `0.0.0.0/0` with a strong database password.

Vercel can run several copies of the app, and each keeps its own sign-in counts. The limit is therefore looser there than on a single server.

## Editing

Click the pencil or double-click a task. Press Enter to save or Escape to cancel.
