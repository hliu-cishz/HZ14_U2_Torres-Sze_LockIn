# LOCKIN website

Static site, no build step.

## Put it on Netlify
1. Go to https://app.netlify.com/drop and drag this whole `lockin` folder onto the page.
2. Netlify gives you a `something.netlify.app` link. Rename it under Site configuration → Change site name.
3. To make the Register interest form collect real sign-ups: Site configuration → Forms → Enable form detection,
   then drag the folder in again (Deploys → drag and drop). Sign-ups then show under the site's Forms tab.
   On a custom domain, add it to `NETLIFY_HOSTS` in `js/site.js`.

## Run locally
    python3 -m http.server 8000      # then open http://localhost:8000

## Files
- `index.html` – the page (sections: overview, inside, design, how, calls, moments, explore, app, specs, campaign, team, faq, interest)
- `css/site.css` – design system and all effects
- `js/model.js` – procedural 3D model of the Focus Case (Three.js r147)
- `js/hero.js` – hero render (spins in after the logo intro, cover closes on scroll)
- `js/story.js` – pinned "Inside the Focus Case" scroll story; also renders the Moments product shots
- `js/explorer.js` – interactive 3D explorer (explode, X-ray, tour, assembly challenge)
- `js/drawings.js` – SVG technical drawings
- `js/site.js` – logo intro, nav, statement, app prototype, form
- `js/fx.js` – cursor, magnetic buttons, rolling labels, word reveals, marquees, horizontal scroll, counters, tilt
- `assets/team/` – team portraits
- `assets/campaign/` – the original advertisement PDF and its embedded still
- `netlify.toml` – Netlify settings

When you change JS/CSS, bump the `?v=` number in `index.html` so browsers fetch the new files.
