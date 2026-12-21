# website

Currently running at [https://correll.io/](https://correll.io/)

A [Jekyll](https://jekyllrb.com/) site that GitHub Pages builds automatically; no PHP and no build step on your side.

## Layout

| Path | What it is |
| --- | --- |
| `_layouts/default.html` | Page shell (head, header, footer) used by every page |
| `_includes/header.html`, `footer.html` | Header and nav (replaces `header.php` / `footer.php`) |
| `_data/navigation.yml` | Nav menu entries |
| `_data/papers.json` | **The publication list** |
| `_data/people.json` | Co-author name → homepage URL |
| `_data/paper_types.yml` | Allowed values for a paper's `type`, with display labels |
| `_includes/publist.html` | Renders the publication list (with optional filters) |
| `_includes/paper.html` | Markup for a single paper |
| `assets/js/pubfilter.js` | Search / filter buttons on the publications page |
| `index.html`, `publications.html`, … | Pages: front matter + the same HTML as before |

## Adding a paper

Add an object to `_data/papers.json`. Keep it near the top, since entries in the same year are shown in file order, and years are sorted newest first automatically.

```json
{
  "title": "My New Paper",
  "authors": ["Jane Doe", "Michael Correll"],
  "venue": "IEEE VIS",
  "year": 2027,
  "status": "to appear",
  "type": "conference",
  "tags": ["ethics", "uncertainty"],
  "url": "https://arxiv.org/abs/xxxx.xxxxx",
  "pdf": "https://arxiv.org/pdf/xxxx.xxxxx",
  "extra_links": [{ "label": "code", "url": "https://github.com/..." }],
  "image": "images/newpaper.png"
}
```

- Required: `title`, `authors`, `venue`, `year`, `type`, `url`.
- `type` must be one of the ids in `_data/paper_types.yml`.
- Optional: `status` (shown in parentheses after the venue), `tags`, `pdf`, `extra_links`, `image`.
- `url`, `pdf` and `image` can be full URLs or paths in this repo (`images/foo.png`, `papers/foo.pdf`).
- Authors are plain names. A name is linked if it appears in `_data/people.json`, so add new co-authors there once.
- An `extra_links` entry labelled `pdf` shows the PDF icon; any other label shows as `[label]`.

The output looks like: **Title** (PDF icon) / authors / `Venue Year (status)`.

## Showing a filtered list on any page

```liquid
{% include publist.html filters=true %}              <!-- everything, with search + topic buttons -->
{% include publist.html tag="ethics" years=false %}  <!-- only papers tagged "ethics" -->
{% include publist.html tags="ethics,deception" %}   <!-- tagged ethics OR deception -->
{% include publist.html tags="ethics,deception" match="all" %}  <!-- tagged ethics AND deception -->
{% include publist.html type="journal" %}            <!-- only journal papers -->
{% include publist.html limit=5 years=false %}       <!-- five most recent -->
```

Parameters (all optional): `type`, `tag`, `tags` (comma-separated; any match), `match="all"` (require every tag), `year`, `venue`, `limit`, `years=false` (no year headings), `filters=true` (search box and topic buttons), `types=true` (also show paper-type buttons; off by default).

Topic buttons appear automatically once papers have `tags`. With `types=true`, type buttons are added, built from `paper_types.yml`. Filters are reflected in the URL, so a filtered view can be linked, for example `publications.html?tag=ethics&q=uncertainty`.

## Previewing locally

```sh
bundle install
bundle exec jekyll serve
# open http://localhost:4000
```

## Deploying on GitHub Pages

1. Repository **Settings → Pages → Build and deployment**: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
2. For the `correll.io` domain, enter it under **Custom domain** in the same panel. GitHub adds a `CNAME` file. Then point DNS at GitHub Pages.
3. If you serve from `mcorrell.github.io/website` instead of a domain, set `baseurl: "/website"` in `_config.yml`.

The footer's "Last updated" date is filled in automatically each time the site builds.
