# Kishore S — Portfolio

A responsive static portfolio for GitHub Pages. All scripts, fonts and artwork are hosted locally. The site requires no package installation or build step. The GitHub calendar includes a local snapshot and requests public data when it approaches the viewport.

## Local preview

In this directory, run `python3 -m http.server 3000` and visit <http://localhost:3000/>.

## Publishing

The site is configured for <https://kishore456393.github.io/Portfolio/>. Place the HTML, CSS and JavaScript files and the `assets` directory at the root of the GitHub Pages publishing directory. When changing CSS or JavaScript, update the corresponding version in `index.html` so returning visitors get matching files. If the public address changes, update the absolute `og:image` URL in `index.html`.

## Editing

- `index.html` contains the page copy, links, inline icons and project details. Each project uses a native disclosure so it opens inline when the dialog script is unavailable. Edit the category, `.project-tech` list and description inside its `.detail-body` to update the expanded view. Update the project count and About metrics if you add entries.
- `styles.css` controls typography, spacing, responsive layouts, motion and colour. `covers.css` draws the project artwork.
- `main.js` handles the menu, current section, project views, contact form and email copy button. The form creates a draft in the visitor's email app. The visitor sends it from there. The page also offers a direct email address and a telephone link.
- `appearance.js` controls the lamp, theme transition, Dindigul clock and pause button. Pull the cord, tap the lamp or focus it and press Enter or Space to switch themes. The site follows the system colour scheme until a visitor chooses their own. The palette button switches independently between black-and-white page styling and the original orange palette. Both palettes show the artwork and animation in colour. Theme and pause preferences are stored locally when the browser permits it.
- `experience.js` and `experience.css` control the animated background, entrance, button movement, scroll rotation and experience timeline.
- `chapters.css` and `chapters.js` draw the section backgrounds and interactive globe. They also control the desktop pointer, skill filters, project previews and scrollable credentials. The mouse ring follows the pointer across the page and inside project dialogs. It tracks directly when motion is paused or reduced, and stays hidden for touch, keyboard navigation and forced colors. The skill filters are generated from the group names in the HTML. The gallery supports touch, mouse drag, buttons and arrow keys. Only the AWS entry has a supplied verification link.
- `demos.js` and `demos.css` control project expansion and the five interactive demos. Match each card's `data-project` value to its demo function. The demos use sample data and reset when closed. No payments are processed, camera access requested or student records saved.
- `studio.css` styles the black-and-white palette, compact skill cards and GitHub calendar. The buttons beside Technical skills switch between grouped cards and the original grid with filters. That choice is saved locally.
- `activity.js` shows a year of GitHub contributions for `kishore456393`. An anonymous request to [GitHub Contributions API](https://github-contributions-api.jogruber.de/) checks for fresh data without cookies or a referrer. If the service is unavailable, stale or incomplete, the date range and data from the bundled snapshot stay visible. Current streak counts consecutive active days ending on the last date shown. Best day is the highest contribution count in that period.
- `art.js` generates the WebGL trefoil. Drag or use the arrow keys to rotate it, then press Enter to reset. The page switches to a theme-specific render when WebGL 2 is unavailable. On slow graphics hardware, lightweight CSS motion takes over at rest. The automatic turn stops after a manual rotation until reset. Visitors who prefer reduced motion see a still render.
- The motion control beneath the sculpture pauses automatic animations across the site. In the grid, each project cover animates while visible. Switch to list view for a compact static version.

## Artwork and licences

The project covers are illustrations. Mock records, detection boxes and scores demonstrate the interfaces. The EcoReceipt cover's QR code points to the live project.

The globe uses public-domain Natural Earth coastline data sampled from World Atlas. Technology marks come from Simple Icons, with custom line drawings for concepts and tools. See `assets/world-atlas-LICENSE.txt` and `assets/simple-icons-LICENSE.txt`. Brand marks belong to their respective owners.

Geist and Geist Mono are bundled under the SIL Open Font License. Copies of both licences are in `assets/fonts`.

GSAP and ScrollTrigger 3.13.0 are bundled in `assets/vendor` under the [GSAP Standard License](https://gsap.com/standard-license/).

Photographs used under the [Unsplash License](https://unsplash.com/license)

- [Timon Studler](https://unsplash.com/photos/ABGaVhJxwDQ) for AI Smart Queue
- [Scott Webb](https://unsplash.com/photos/yekGLpc3vro) for Vision Monitor
- [Iftekhar Nibir](https://unsplash.com/photos/RGuAFkcG7OY) for Northeast Explorer
