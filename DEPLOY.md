# Deploying the site

The site is plain static files. There is nothing to build. Whatever host you use, it only needs to serve the contents of this folder as they are.

Files that must end up at the root of the domain: `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, and the `assets/` folder.

---

## 1. Cloudflare Pages (what Islamic1sites uses)

```bash
# one time
npx wrangler login

# from this folder, every deploy
npx wrangler pages deploy . --project-name khalidkhattab
```

- Build command: none. Output directory: `.`
- The first deploy creates the project and prints a `*.pages.dev` address.
- Custom domain: Cloudflare dashboard → Workers & Pages → the project → Custom domains.

## 2. GitHub Pages

```bash
git remote add origin https://github.com/deentech2/<repo>.git
git push -u origin main
```

Then in the repository: **Settings → Pages → Source: Deploy from a branch → main / (root)**.

The site has no build step, so GitHub Pages serves it directly. `404.html` is picked up automatically.

## 3. Firebase Hosting (what the original used)

```bash
npm i -g firebase-tools
firebase login
firebase init hosting      # public directory: ".", single-page app: No
firebase deploy
```

`firebase.json` for this site:

```json
{
  "hosting": {
    "public": ".",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**", "README.md", "DEPLOY.md"]
  }
}
```

---

## After the first deploy

1. **Point the canonical URL at the real domain.** `index.html` uses `https://drkhaledkhattab.com/` in `<link rel="canonical">`, in `og:image`, and in `sitemap.xml` and `robots.txt`. If the site goes live on a different domain, replace all four.
2. **Check the social card.** Paste the live URL into a WhatsApp chat or the Twitter card validator; the 1200x630 image at `assets/img/og.jpg` should appear.
3. **Check the radio on a phone.** It should start silently and lift the mute on the first tap or scroll, which is the closest a browser allows to autoplay.
4. **Check the Arabic switch.** The whole page should flip to RTL, and the tab title should change to Arabic.

## Notes

- Fonts load from Google Fonts (Cormorant Garamond, Inter, Amiri, Tajawal). If the site must work offline or inside a network that blocks Google, self-host the four families under `assets/fonts/` and replace the `<link>` in `index.html`.
- The radio streams come from `qurango.net`. Nothing is hosted here, so nothing needs bandwidth beyond the page itself (about 1.1 MB with images).
