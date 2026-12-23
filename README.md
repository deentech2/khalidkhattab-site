# Dr. Khalid Khattab — website

A complete, dependency-free static site for **Dr. Khalid Khattab**, Qur'an and Arabic teacher for non-native speakers, and Director of Quran & Arabic Oasis Academy.

It rebuilds the content of `drkhaledkhattab-16a29.web.app` on a new design: bilingual English / Arabic, a Qur'an radio in the header, and a visual identity taken from the Quran Oasis logo (deep green, teal, gold on warm paper).

**English is the default language.** Arabic is one tap away, and the whole page flips to right-to-left.

---

## What is in here

```
index.html          the whole site (one page, sections)
404.html            not-found page
robots.txt
sitemap.xml
assets/
  css/style.css     all styles, including the RTL rules
  js/app.js         language switch, Qur'an radio, lightbox, mobile menu
  img/
    dr-khalid.jpg                 portrait, cut from the card Hossam supplied
    dr-khalid-card.jpg            the original card, kept for reference
    quran-oasis-logo.png          logo on light backgrounds
    quran-oasis-logo-light.png    logo on dark backgrounds
    cert-minnesota.jpeg           Tajweed teaching certificate, University of Minnesota
    cert-ijazah-1.jpeg            Ijazah in the ten Qira'at, page 1
    cert-ijazah-2.jpeg            Ijazah in the ten Qira'at, page 2
    og.jpg                        social sharing image, 1200x630
    favicon.svg
```

No build step, no framework, no package manager. Open `index.html` and it works.

---

## Content

Everything on the page comes from the original site, rewritten into the new layout:

- **Hero**: name, role, the four-year introduction.
- **About**: the four paragraphs on the Ijazah, the Minnesota certification, the method and the mission.
- **Lessons**: the four services (Qur'an & Tajweed, Arabic, live Zoom lessons, Islamic studies).
- **Certificates**: the three certificate images, with captions matched to what each document actually is.
- **Students**: all 11 written testimonials. The original page repeated one of them (Bilal Hussein) in both review blocks; it appears once here.
- **Telegram**: the `@learning_Arabic_practice` channel.
- **Contact**: WhatsApp, Telegram, email, YouTube, and the location line.

Removed from the original: the template developer's name in the copyright line, his Behance / Fiverr / LinkedIn links, and the two demo blog posts that belonged to him. The disabled contact form was not rebuilt; the page links to WhatsApp and email instead, which is what the original's form actually did.

## Editing text

Every translatable element carries its English text as its content and its Arabic text in a `data-ar` attribute:

```html
<h2 data-ar="ما أُعلّمه">What I teach</h2>
```

`app.js` stores the English on load and swaps between the two. To change a line, edit both the element and its `data-ar`.

The page title, meta description and social tags are set in the `<head>` and in the `TITLE_AR` / `DESC_AR` constants at the top of `app.js`.

## The Qur'an radio

The header button streams live Qur'an recitation from `qurango.net` (with `backup.qurango.net` copies), in this order:

| # | Stream |
|---|--------|
| 1 | Tarateel |
| 2 | Maher Al Muaiqly |
| 3 | Ahmad Al Ajmy |
| 4 | Abdul Basit Abdus Samad |
| 5 | Abu Bakr Al Shatri |
| 6-8 | backup copies of 1-3 |

- If a stream fails or stalls for 12 seconds, the player moves to the next one automatically.
- If a `<video>` anywhere on the page starts playing, the radio pauses.
- A visitor who presses pause stays paused for the rest of that browser session (`sessionStorage`).

**On autoplay:** browsers block audio that starts by itself. The page starts the stream muted on load and lifts the mute on the visitor's first interaction (tap, scroll, key press). Full unmuted autoplay is not possible in any modern browser. This is the closest allowed behaviour.

To change the list, edit the `STREAMS` array in `assets/js/app.js`.

## Running it locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

A local server is better than opening the file directly, because the page uses relative paths.

## Deploying

Any static host works. See `DEPLOY.md` for Cloudflare Pages, GitHub Pages and Firebase Hosting.

## Rights

The text, photographs and certificates belong to Dr. Khalid Khattab. The logo belongs to Quran & Arabic Oasis Academy. This build is made for him; it is not a template for reuse by anyone else.
