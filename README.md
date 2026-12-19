# sahandesilva.netlify.app

Personal portfolio of **Sahan De Silva**, Graduate Software Engineer at Orion Health in Auckland, New Zealand.

Live at [sahandesilva.netlify.app](https://sahandesilva.netlify.app).

## Stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) + [Vite 6](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com), with most styling in `src/index.css`
- [Motion](https://motion.dev) for the button and scoresheet animations
- [EmailJS](https://www.emailjs.com) for the contact form
- Deployed on [Netlify](https://www.netlify.com) (`public/_redirects`, `public/_headers`)

## What's on the page

- **Timeline**: work, projects and study on one 2022 → now year grid (`src/data/timeline.ts`). Rows open in place; highlights get curved callouts.
- **Scoresheet**: a paper strip in the margin that tallies figures as you scroll (`src/data/tape.ts`). Hidden below 768px.
- **Light and dark themes**: follows the system setting until a visitor picks one with the toggle; the choice is saved.

## Accessibility & motion

The site uses semantic landmarks, visible focus styles and real buttons for every interactive row. With the OS Reduce Motion setting on, movement is replaced by fades and colour changes. The one exception is the paper-plane send animation, which only plays after a click and lasts under a second.

## Running locally

```bash
npm install
npm run dev
```

The contact form needs `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY` in a `.env` file.
