# Test results

Tested on 29 December 2026 with Google Chrome 159 on Windows, on local files. The new version was not yet online at that time, so there is no official PageSpeed score for it here. Run https://pagespeed.web.dev after publishing.

## What was checked

| Check | How | Result |
|---|---|---|
| Screen sizes | All 9 pages at 15 widths, 320 to 2560 px | No sideways scrolling, no broken picture, no picture without a description or size, no script error |
| Home hero | 20 window sizes, 800x600 to 2560x1250 | No object or moving piece covers the text or the buttons |
| Accessibility | axe-core on all 9 pages, at 1440 and 390 px | No problems found |
| Buttons and viewer | 32 click tests: 3D head, guided cursor, phone menu, all 14 car screens, videos, YouTube, large pictures, Escape, copy button, 404 page | All pass |
| Links to a section | 12 addresses with a `#`, and 4 early clicks on a slow connection | All land in the right place |
| Files and links | `tools/check-links.ps1` | 642 references, 0 missing |
| Phone videos | 11 lighter copies compared with the originals | Same length, same sound, same picture |
| Reduce motion | 8 pages with the setting on | Nothing moves by itself, nothing is hidden |

## Speed, October version against this one

Both versions ran from the same local server, taking turns in the same browser. Each number is the middle of three runs.
"Phone" means the limits Google Lighthouse uses: a slow 4G connection and a processor four times slower.

**Phone**

| Page | First text on screen | Largest item | Page busy | Text jumping | Download |
|---|---|---|---|---|---|
| Home | 1.0 s → 1.2 s | 1.0 s → 1.2 s | 1.21 s → 0.16 s | 0.026 → 0 | 671 KB → 233 KB |
| UI/UX | 1.4 s → 1.1 s | 1.4 s → 1.1 s | 1.05 s → 0.03 s | 0.095 → 0 | 672 KB → 255 KB |
| Graphic design | 1.5 s → 1.3 s | 3.1 s → 1.3 s | 0.88 s → 0.03 s | 0.045 → 0 | 566 KB → 205 KB |
| Video and animation | 1.2 s → 1.3 s | 1.7 s → 1.5 s | 0.41 s → 0 s | 0.001 → 0 | 760 KB → 389 KB |

**Computer**

| Page | First text on screen | Page busy | Text jumping | Download |
|---|---|---|---|---|
| Home | 0.49 s → 0.40 s | 0.16 s → 0 s | 0.048 → 0.002 | 671 KB → 233 KB |
| UI/UX | 0.52 s → 0.35 s | 0.19 s → 0.02 s | 0.010 → 0 | 672 KB → 337 KB |
| Graphic design | 0.82 s → 0.34 s | 0.24 s → 0 s | 0.048 → 0 | 566 KB → 227 KB |
| Video and animation | 0.62 s → 0.34 s | 0.26 s → 0 s | 0.007 → 0 | 637 KB → 557 KB |

"Page busy" is the time the page could not answer a tap. "Text jumping" is Google's layout shift: under 0.1 is good, 0 is best.

The October version on the live site, measured with pagespeed.web.dev on the same day: phone 99, 100, 100, 100 and computer 100, 100, 100, 100 (performance, accessibility, best practices, SEO).

## Found and fixed during this round

1. On screens wider than 1440 px the name slid behind the portrait. The hero now stops growing at 1440 px.
2. On small laptops the moving pieces covered a line of text. They now keep to the space beside the portrait, and two of them are hidden on narrow windows.
3. The first version of the new home page needed 2.0 s for its first text on a slow phone. Sections below the fold now wait, the small desk pictures come after the styles, and the hero moves only with `transform` and `opacity`.
4. The heading font was 104 KB because it carried a width setting used by one animation. Without it the file is 45 KB.
5. A link from another page to `index.html#about` scrolled through the whole page. It now opens in place.
6. "Hire me" on the 404 page led nowhere.
7. Six GIFs (4.9 MB together) are now short silent videos (1.4 MB) that play only while they are on the screen.
8. Closing one video and opening another quickly could leave the player empty.
9. Going from one page to another logged an error about the page transition. The rule for it now sits in the `<head>` of each page. A walk through all 8 pages on computer and phone sizes logs no errors.
10. On phones the first screen moved a little when the web fonts arrived late (layout shift 0.18). The lines on the first screen now break at fixed places and the stand-in fonts are tuned for Android too. The same test gives 0.00.
11. The showreel and the Encipher film had their index at the end of the file, so they started slowly (2.6 s). The index is now in front. Picture and sound are unchanged.
12. Large videos have a lighter copy for phones. The SLAM reel went from 93 MB to 14 MB.

## Not tested

- Real phones. Phone sizes, touch and a slow connection were imitated in Chrome.
- Safari and Firefox.
- The published site. After publishing, open it once on a phone and run PageSpeed.

## Good to know

- The first load of a video on a computer uses the full file. The SLAM reel is 93 MB there.
- The downloads and the number of pranks on the PrankPop page are typed in by hand.
