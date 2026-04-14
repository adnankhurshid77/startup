# Chinar Charms

This repository contains the upload-ready codebase for the Chinar Charms travel agency.

## How to turn on the Remote Database
This app is natively programmed with a smart-fallback backend that uses LocalStorage to run quickly as a working prototype out of the box. To activate the fully-fledged cloud synchronization:

1. Go to Google Firebase Console and create a Web App.
2. Go to Firestore Database and click **Create Database** in Test Mode.
3. Open `firebase-config.js` in a text editor.
4. Replace the `firebaseConfig` object with the keys provided by Firebase.
5. Save the file. The app will automatically detect it and instantly switch from the LocalStorage prototype directly into the Live Cloud network!

## How to Deploy Free
1. Since the application handles backend logic securely via APIs, it is a fully-static upload!
2. Create an account on [Netlify](https://www.netlify.com/) or [Vercel](https://vercel.com).
3. Drag and drop this entire `travel` folder directly into their browser dashboard.
4. Your travel agency is officially live!
