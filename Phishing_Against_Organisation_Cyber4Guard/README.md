# Phishing Against Organisation
**Developed by Cyber4Guard**  
A static, GitHub Pages–friendly phishing awareness training site with an Admin dashboard powered by Firebase (Auth + Firestore).

## Features
- Public quiz with **Accept/Decline** answers
- **Admin dashboard** (email/password) to **add, edit, delete, order** questions
- Results persisted to **Firestore**, visible to admin
- 100% **static hosting** compatible (GitHub Pages) — backend via Firebase
- One-click **Load Sample Data** in admin

## Quick Start (10–15 min)
1. **Clone or unzip** this project.
2. Create a project at **Firebase Console** → Add Web App → copy config.
3. Enable **Authentication → Email/Password**.
4. Enable **Firestore** (Production mode).
5. Open `js/firebase.js` and paste your config values.
6. In **Firebase Auth**, add an admin user (e.g., `admin@organisation.com`).  
7. Deploy to **GitHub Pages** (Settings → Pages → Deploy from root).  
8. Visit `/admin.html`, **login**, and click **Load Sample Data** (optional).

## Firestore Structure
- **questions** (public read, admin write)  
  `{ text, correctAnswer: "Accept"|"Decline", active: true, order: number }`
- **responses** (public create, admin read)  
  `{ name, email, answers[], score, total, percent, createdAt }`

## Security Rules (copy into Firestore Rules)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /questions/{doc} {
      allow read: if true;                      // public read for quiz
      allow write: if request.auth != null;     // admin write when authenticated
    }
    match /responses/{doc} {
      allow create: if true;                     // public can submit quiz
      allow read, update, delete: if request.auth != null; // admin only
    }
  }
}
```

## Files
- `index.html` — Quiz page
- `admin.html` — Admin dashboard
- `js/firebase.js` — Paste your Firebase config here
- `js/app.js` — Quiz logic
- `js/admin.js` — Admin auth + CRUD + load sample data
- `css/styles.css` — Minimal theme

## Notes
- This is **for awareness training with consent**. Use responsibly and lawfully.
- To change the brand/name, edit titles in `index.html` and `admin.html`.
- For custom theming, modify `css/styles.css` variables.

© 2025 Cyber4Guard. All rights reserved.
