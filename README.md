# ALVERO MARKETING

Static creative agency landing page built from the supplied Laocoön experience.

## Run locally

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`.

## Deploy to Vercel

Import this repository in Vercel. It is a static site with no build command or environment variables required.

Before publishing, replace `[BUSINESS_EMAIL]` in `index.html` with Alvero's business email.

## Navigation logo animation

The supplied logo is stored in `assets/alvero-logo.jpg`. The vanilla JavaScript controller in `assets/logo-reveal.js` drives SVG refraction and a left-to-right reveal without an additional WebGL context.

Each cycle has a five-second reveal and shimmer, a 1.1-second clean-logo hold, and a 0.7-second fade before repeating. Reduced-motion preferences and disabled JavaScript show the static logo. Animation pauses while the page is hidden and releases its frame callback on page exit.

Browser checks covered 1440, 768, 390, and 320 pixel widths, navigation spacing, the clean hold, repeated cycles, reduced motion, and the JavaScript-disabled fallback.
