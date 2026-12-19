# Nash Madrid · Drawn to spec

My portfolio, built from my Figma file (MD8216, page "05 Draft v3 · drawn to spec", with the case study pages from "06 Sites rebuild"). It's a Jekyll site, so GitHub Pages builds it on every push with nothing to install.

Live at **https://keplrx.github.io** once Pages is switched on (see below).

## What's in it

- **Home**: cover sheet, what I do, featured sheets, drawing index, showreel with chapters, emcee and hosting register, the social feed (18 posts with filters and a viewer), about and sign-off.
- **Case studies**: `/nudge-nudge/` and `/colab/`, built from the same template. Section numbers adjust themselves if a section is left empty.
- **Interactions**: the nav label follows the section you're in, the zone ruler fills as you scroll, mail links also copy my address, drawing index rows show a thumbnail on hover, images zoom, feed posts open in a viewer (arrow keys and swipe work), stats count up, and pressing `G` shows the 12-column grid.

## Editing content (the CMS)

All the words and images live in plain files, so there are three ways to edit:

1. **Pages CMS** (easiest): go to [app.pagescms.org](https://app.pagescms.org), sign in with GitHub, pick this repo. You get forms for Projects, Home page and contact, Emcee and hosting, and Social feed. Saving commits to `main` and the site rebuilds in about a minute.
2. **GitHub website**: open a file below, press the pencil, edit, commit.
3. **Locally**: see "Run it on your computer".

| What | File |
|---|---|
| Case studies | `_projects/nudge-nudge.md`, `_projects/colab.md` (one file per project) |
| Home page text, showreel chapters, about, contact | `_data/site.yml` |
| Emcee and hosting list | `_data/emcee.yml` |
| Social feed posts | `_data/feed.yml` |
| Feed team names | `_data/teams.yml` |

### Add a new project

Copy `_projects/colab.md`, rename it (the file name becomes the URL, e.g. `_projects/marino.md` becomes `/marino/`), change `number` and `order`, and fill in the fields. Leave out any section you don't have yet (`decisions`, `handin`, `next_time`) and it won't show. It appears on the home page, in the drawing index and in the next/previous cards automatically.

### Add a feed post

Put the images in `assets/img/feed/` as `<id>-tile.jpg` (square thumbnail) and `<id>-1.jpg`, `<id>-2.jpg` and so on. For a reel, add `assets/video/feed/<id>.mp4` and `assets/img/feed/<id>-poster.jpg`. Then add an entry to `_data/feed.yml`.

## Switch on GitHub Pages (one time)

1. Repo **Settings → Pages**.
2. Under **Build and deployment**, set Source to **Deploy from a branch**, branch **main**, folder **/ (root)**, then Save.
3. Wait a minute or two. The address shows at the top of that page.

GitHub Pages on a private repo needs GitHub Pro (free with the GitHub Student Developer Pack). Without it, make the repo public in **Settings → General → Danger zone → Change visibility**.

## Run it on your computer

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## Design tokens

From the Figma variables: paper `#f3f1ec`, surface `#fbfaf6`, ink `#141414`, ink-soft `#5e5b55`, panel text `#a9a59c`, grid `#ddd9cf`, accent `#ff4f00`. Type is Geist, Geist Mono and Doto (Google Fonts). Breakpoints follow the Figma frames: desktop 1280, tablet up to 1024, phone up to 680.
