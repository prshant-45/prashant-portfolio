# Prashant Barik — Portfolio

A single-page React portfolio built with [Vite](https://vitejs.dev).

## Run it on your computer

**You need [Node.js](https://nodejs.org) installed first** (download the LTS version, then restart your terminal).

```bash
# 1. Unzip this folder, then open a terminal inside it
cd prashant-portfolio

# 2. Install dependencies (only needed once)
npm install

# 3. Start the dev server
npm run dev
```

Vite will print a local link, usually **http://localhost:5173** — open that in your browser to see the live site. It hot-reloads, so any edit you save shows up instantly.

## Edit your content

Open `src/App.jsx` and look for the `DATA` object near the top — your name, skills, projects, education, and contact info all live there. Change the values and save; the page updates automatically while `npm run dev` is running.

## Put it online (free)

Once you're happy with it:

```bash
npm run build
```

This creates a `dist` folder with the finished site. Drag that `dist` folder into **[Netlify Drop](https://app.netlify.com/drop)** and it gives you a live public link in seconds — no account needed to start.

Alternatively, push this whole folder to a GitHub repo and connect it to [Vercel](https://vercel.com) or [GitHub Pages](https://pages.github.com) for a link that updates every time you push.
