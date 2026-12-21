# Kishore S — Portfolio

A responsive static portfolio for GitHub Pages. The site has no build step, tracking scripts, external font requests or runtime package dependencies.

## Local preview

In this directory, run `python3 -m http.server 3000` and visit <http://localhost:3000/>.

## Publishing

The site is configured for <https://kishore456393.github.io/Portfolio/>. The files in this directory, including `index.html` and the `assets` folder, belong at the root of the GitHub Pages publishing directory. If the public address changes, update the absolute `og:image` URL in `index.html`. The public résumé contains Kishore's email and phone number.

## Editing

- `index.html` contains the page copy, links, inline icons and project details. Edit each project's template to change the detail view. Update the project count and About metrics if you add entries.
- `styles.css` controls typography, spacing, responsive layouts, motion and colour. `covers.css` draws the project artwork.
- `main.js` handles the menu, current section, project views, contact form and email copy button. The form creates a draft in the visitor's email app. The visitor sends it from there. The page also offers a direct email address and a telephone link.
- `appearance.js` controls the light and dark palettes, animated theme transition, Dindigul clock, and pause button. The site follows the system colour scheme until a visitor chooses their own. Theme and pause preferences are stored locally when the browser permits it.
- `art.js` generates the WebGL trefoil. Drag or use the arrow keys to rotate it, then press Enter to reset. The page switches to a theme-specific render when WebGL 2 is unavailable. On slow graphics hardware, lightweight CSS motion takes over at rest. The automatic turn stops after a manual rotation until reset. Visitors who prefer reduced motion see a still render.
- The motion control beneath the sculpture pauses automatic animations across the site. In the grid, each project cover animates while visible. Switch to list view for a compact static version.
- Replace `Kishore_S_Resume.pdf` with a new PDF of the same name to update the download. Check the education, projects and availability text at the same time.

## Artwork and licences

The project covers are illustrations. Mock records, detection boxes and scores demonstrate the interfaces. The EcoReceipt cover's QR code points to the live project.

Geist and Geist Mono are bundled under the SIL Open Font License. Copies of both licences are in `assets/fonts`.

Photographs used under the [Unsplash License](https://unsplash.com/license)

- [Timon Studler](https://unsplash.com/photos/ABGaVhJxwDQ) for AI Smart Queue
- [Scott Webb](https://unsplash.com/photos/yekGLpc3vro) for Vision Monitor
- [Iftekhar Nibir](https://unsplash.com/photos/RGuAFkcG7OY) for Northeast Explorer
