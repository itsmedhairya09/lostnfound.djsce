# LOST&FOUND.DJSCE

A modern, Instagram-style Lost & Found web application built exclusively for **SVKM's DJSCE** students.

## Features
- **Snap or Upload Photos**: Take a photo directly with your phone camera or pick from your photo library.
- **Dedicated Location & Contact Boxes**: Clearly highlight where the item was found (with SVKM campus quick-chips) and how to contact the finder.
- **Mark as Recovered**: One-click button to mark an item as recovered so students know it has been returned.
- **Instant Search & Filters**: Search across item names, descriptions, campus locations, and finders, plus filter by status (*Still Lost* / *Recovered*) and category.
- **SVKM Accounts**: Create a profile with your name, SVKM institute, default contact info, and profile photo.
- **Light & Dark Mode**: Clean, accessible, mobile-friendly UI.

---

## Publishing on GitHub Pages (Free!)
1. Create a new repository on [GitHub](https://github.com/new) (e.g., `lost-and-found-svkm`).
2. Upload `index.html`, `styles.css`, `app.js`, and `svkm-logo.png` to the repository.
3. Go to **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**, select `main` (and `/ (root)`), and click **Save**.
5. Your site will be live at `https://<your-username>.github.io/lost-and-found-svkm/`!

## Important Note About Multi-User Sharing
Right now, this site runs **100% in the browser** (`localStorage`), which means it works immediately on GitHub Pages without any server setup—but posts you create are saved **only on your own device/browser**.

To make posts from one student appear on **everyone else's phones** in real time, you will need to connect a free cloud database & image storage backend such as **Supabase** or **Firebase** (both have generous free tiers and work directly with GitHub Pages).
