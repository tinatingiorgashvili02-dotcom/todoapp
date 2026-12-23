# Todo App

A todo list with Google sign-in. Each person gets their own private tasks, synced across devices. Built with Next.js and [shadcn/ui](https://ui.shadcn.com), plus Firebase for accounts and storage.

## Features

- Sign up and sign in with Google, limited to 5 attempts a minute
- Add, edit, complete and delete tasks
- Filter by all, active or done
- Clear all finished tasks at once
- Light and dark mode, following your system setting

## Set up Firebase (once)

Menu names in the Firebase console may differ slightly.

1. Go to <https://console.firebase.google.com> and create a project.
2. **Turn on Google sign-in:** open **Authentication > Sign-in method**, enable **Google** and save.
3. **Allow local testing:** in **Authentication > Settings > Authorized domains**, add `localhost` if it isn't listed.
4. **Create the database:** open **Firestore**, click **Create database**, pick a location and choose **Production mode**.
5. **Protect the data:** in Firestore's **Rules** tab, replace everything with the contents of `firestore.rules` and publish. Don't skip this: these rules keep each user's tasks private.
6. **Connect the app:** in **Project settings > Your apps**, add a web app. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `lib/firebase-config.js`.

The config values are not secrets, so they can be committed. Never commit a service account key.

## Run it

You need Node.js 20.9 or newer. From this folder, run:

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. Use `localhost`, not `127.0.0.1`.

Run the tests with `npm test`.

## Interface

Use shadcn components for all interface elements. Add one with `npx shadcn@latest add <name>`; they live in `components/ui`. Everything is sized in rem, so the `font-size` on `html` in `app/globals.css` scales the whole app.

## Sign-in limit

Each IP address gets 5 sign-in or sign-up attempts a minute. The 6th blocks it for 15 minutes. The code is in `lib/rate-limiter.js` and `app/api/auth/attempt/route.js`.

- Counts are kept in memory. They reset when the server restarts and aren't shared between servers, so run a single instance.
- People on the same network can share an IP address, and so share the limit.
- Put the app behind a host or proxy that sets `X-Forwarded-For`. Without one, clients can fake their address.
- The limit covers this app's sign-in button. Someone calling Firebase directly skips it, and only Firebase's own limits apply.

## Put it online

The app needs a host that runs Next.js. Static hosting won't work, because sign-in depends on the server. Add the site's domain to **Authorized domains** in Firebase.

## Editing

Click the pencil or double-click a task. Press Enter to save or Escape to cancel.
