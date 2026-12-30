# Prabu Dass, portfolio

A static portfolio for UI/UX and product design first, brand and graphic design second, animation third.
Plain HTML, one CSS file and one small JavaScript file. No framework, no build step. The only outside service is Google Fonts.

The reasons behind the design are in [`docs/01-audit-research-design.md`](docs/01-audit-research-design.md). Test and speed results are in [`docs/02-testing.md`](docs/02-testing.md).

## Pages

| File | What it is |
|---|---|
| `index.html` | Home: the desk hero, four case studies, more product work, brand, film, experience, about, contact |
| `ui-ux.html` | All UI/UX work. The four case studies on top, six shorter projects that open in place |
| `log2base2.html`, `car-display.html`, `plato.html`, `prankpop.html` | Case studies. Each has the problem, my role, the process, the screens and the result, in that order |
| `graphic-design.html` | Identities, logos, posters, icons |
| `video-animation.html` | Showreel, films, reels, 3D |
| `404.html` | Shown by Netlify for a missing page |

## Folders

```
assets/
  css/site.css            All styles. The section list is at the top of the file
  js/site.js              Header, menu, 3D head, car display, video and picture viewer, copy button
  img/cases/              Screens for the case studies (l2b2, car, plato, prank, web), in WebP
  img/r/                  Smaller copies of the older pictures, in WebP
  img/motion/             Vector animations. Each one is a single SVG file
  img/share/              The picture that shows when a page is shared (1200 x 630)
  img/ui_ux, graphic-design, animation, 2danimation, posters, site, tiltopia, prank-time, car-ux
                          The original pictures
  video/                  MP4 files. They load only when someone presses play
docs/                     Design notes and test results
tools/                    Helpers for working on the site. Not used by visitors
netlify.toml              Hosting settings, and redirects from the first website's addresses
```

## Run it on your computer

```powershell
powershell -ExecutionPolicy Bypass -File tools/serve.ps1 -Port 5173
```

Then open http://localhost:5173.

## Change the text

Open the HTML file and edit the words. The same facts appear in a few places, so change all of them:

- Job dates and job text: `index.html`, under `id="experience"`. The dates are also in the fact lists of `log2base2.html` and `plato.html`.
- Email, phone and links: at the end of every page, under `id="contact"`.
- PrankPop downloads and number of pranks: `index.html` and `prankpop.html`. They come from the Google Play page, checked on 29 December 2026.
- "Open to freelance projects and full-time roles": `index.html`, near the top, and the contact part of every page.

Use real facts only. When a number changes, change it everywhere it appears.

## Change a picture

Each picture on the site has two or more sizes, so phones download a small one. In the HTML it looks like this:

```html
<img src="assets/img/cases/plato/hub-1600.webp"
     srcset="assets/img/cases/plato/hub-800.webp 800w, assets/img/cases/plato/hub-1600.webp 1600w" ...>
```

1. Export the new picture as WebP in the same widths. The number in the name is the width in pixels.
2. Give it a **new name**. Browsers keep pictures for a week, so with an old name some visitors would still see the old picture.
3. Update `src`, `srcset`, `width` and `height` in the HTML, and the `alt` text.
4. Run the link check (below).

## Add a video

Any button with these attributes opens the player:

```html
<button data-video="assets/video/film.mp4"
        data-small="assets/video/film-phone.mp4"
        data-poster="assets/img/posters/film.jpg"
        data-title="Name of the film">
```

- `data-small` is a lighter copy for phones (720p). Leave it out if the video is already under about 10 MB.
- Add `data-portrait` for a vertical video.
- Use `data-youtube="VIDEO_ID"` in place of `data-video` for YouTube.
- `data-image="picture.webp"` opens a picture large. Add `data-long` for a full-page screenshot that scrolls.

**Logo animations** are short silent videos, not GIFs. They play only while they are on the screen, and the still picture shows until then:

```html
<video data-loop="assets/video/loops/plato-wink.mp4" poster="assets/video/loops/plato-wink.webp"
       width="1080" height="608" muted loop playsinline preload="none" aria-label="What it shows"></video>
```

GitHub refuses files over 100 MB. The SLAM reel is 93 MB, so keep new ones well below that.

## Add a short project

In `ui-ux.html`, copy one whole `<details>` block under "More projects" and give it a new `id`. A link to `ui-ux.html#that-id` opens it.
Then add a card for it on the home page, under "More product work".

## The 3D head

The portrait is drawn in vector layers inside `index.html`. Each layer has a depth, `--z`, so the nose sits in front of the face and the ears behind it.
`site.js` turns the whole head toward the pointer or the finger. When nobody is moving, a small cursor visits the four projects on the desk and the head looks along.
The code stops running when the head is still or off the screen.

- How far it turns: the numbers `16`, `10` and `2` in `draw()`.
- How far the pupils move: `17` and `13` in the same function.
- Drawing source: `assets/img/site/avatar-front.svg`.

Everything in the hero is measured in one unit, `--u`, set at the top of section 5 in `site.css`. It stops growing at 1440 px, so the hero lines up with the rest of the page on a large screen.

## The car cabin

`tools/car-cockpit.html` draws the car interior in vector. The options are listed at the top of that file.
On the website the cabin picture has a see-through windscreen. A moving road (`assets/img/motion/drive-*.svg`) runs behind it, and the UI screen sits on top as a normal picture, so it stays sharp and can be swapped.

To add a screen, save it as `assets/img/cases/car/<look>-<name>-1280.webp` and `-640.webp`, then add a button with `data-part="<name>"` in `car-display.html`.

## Why it opens fast

- Everything after the second section of a page is skipped by the browser at first (`content-visibility` at the end of `site.css`). `site.js` lays those sections out one by one after the page is up.
- The five small pictures on the desk are `loading="lazy"`, so the styles arrive before them.
- The web fonts never block the page. `Anek Fallback` and `Hanken Fallback` are Arial, stretched to the same width, so the text does not jump when the real fonts arrive.
- `<br class="br-s">` breaks a line on phones only. The first screen keeps the same lines in every font, so nothing below it moves when the web fonts arrive.
- In the hero only `transform` and `opacity` move. Keep it that way: anything else is slow on phones.

## Motion and access

- With "reduce motion" switched on, the animations stand still and nothing moves by itself.
- Everything works with the keyboard. Escape closes the menu and the viewer.

## Check before publishing

```powershell
powershell -ExecutionPolicy Bypass -File tools/check-links.ps1
```

It checks that every picture, video, page and #link on the site exists.

## Publish

Netlify publishes the `main` branch of `prabu-dass/dass_portfolio` by itself. There is no build command.
Older versions stay in the repository as branches and tags, for example `old-portfolio`.
If the site moves to a new address, update it in `robots.txt`, `sitemap.xml` and the `og:` lines at the top of every page.
