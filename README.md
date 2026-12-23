# Todo App

A todo list with Google sign-in. Each person gets their own private tasks, synced across devices. Built with plain HTML, CSS and JavaScript, plus Firebase for accounts and storage. No build step.

## Features

- Sign up and sign in with Google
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
6. **Connect the app:** in **Project settings > Your apps**, add a web app. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `firebase-config.js`.

The config values are not secrets, so they can be committed. Never commit a service account key.

## Run it

Google sign-in needs a web address, so opening `index.html` directly won't work. From this folder, run:

```bash
python3 -m http.server 8000 --bind localhost
```

Then open <http://localhost:8000>. Use `localhost`, not `127.0.0.1`.

If you host the app online, add its domain to **Authorized domains** too.

## Editing

Click **Edit** or double-click a task. Press Enter to save or Escape to cancel.
