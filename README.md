# Spending Ledger

Set a spending limit, log expenses, watch the balance count down. Data is saved in your browser's local storage — private to your device, no login needed.

## Run locally

```
npm install
npm run dev
```

## Deploy to GitHub + Vercel

1. Create a new repo on GitHub (e.g. `spending-ledger`), don't initialize with a README.
2. From this folder:
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/spending-ledger.git
   git push -u origin main
   ```
3. Go to [vercel.com](https://vercel.com), click **Add New Project**, import the repo.
4. Leave the defaults (Vite auto-detected) and click **Deploy**.

That's it — you'll get a live URL. Add it to your phone's home screen for a quick, app-like shortcut.

## Note on data

Since this uses `localStorage`, your entries only live on the browser/device you use it on. Clearing browser data will erase them. If you later want it synced across devices, swap the storage in `src/App.jsx` for a Supabase backend (same pattern as Spending Intelligence).
# spending-ledger
