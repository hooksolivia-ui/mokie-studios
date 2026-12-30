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
| Glass effect on the opening screen | `SETTINGS` in `src/scripts/glass.js` |

## Contact form

Until `formEndpoint` in `src/data/site.js` is set, Submit opens an email draft.
Paste in the address from a form service such as Formspree to receive messages directly.

## Publishing

Every change saved to `main` is built by GitHub and placed on the `live` branch.
Porkbun hosting shows the `live` branch. Don't edit that branch by hand, because it is replaced each time.
