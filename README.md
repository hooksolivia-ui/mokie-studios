# Mokie Studios website

Built with [Astro](https://astro.build). Needs Node.js 22 or newer.

| To do this | Run |
| --- | --- |
| Install (first time) | `npm install` |
| Preview while editing | `npm run dev`, then open http://localhost:4321 |
| Build the finished site | `npm run build` (output goes to `dist/`) |

## Where things are

| To change | Edit |
| --- | --- |
| Text, services, process steps, email, navigation | `src/data/site.js` |
| Projects (hidden ones have `draft: true`) | `src/data/projects.js` |
| Photos | `src/assets/images/` |
| Colors, type sizes, spacing | top of `src/styles/global.css` |
| Animation timing | top of `src/scripts/main.js` |
| Fluted glass on the opening screen | `SETTINGS` in `src/scripts/glass.js` |
| The opening screen (logo and spotlight) | `src/scripts/opening.js`. It plays once per visit (each new tab or window); open `/?intro` to replay it |

## Contact form

Until `formEndpoint` in `src/data/site.js` is set, Submit opens an email draft.
Paste in the address from a form service such as Formspree to receive messages directly.

## Publishing

Every change saved to `main` is built and published by GitHub Pages within a couple of minutes.
The domain is managed at Porkbun.
