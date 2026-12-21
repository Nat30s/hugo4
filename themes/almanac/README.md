# Almanac

A Hugo theme for news and running-story sites: posts that carry their own timeline of updates, a searchable library of every story, and a calm, editorial look.

**Version: Almanac_v1h.** Needs Hugo 0.128.0 or newer (the standard Hugo binary is enough). Tested on a sample of versions from 0.128.0 to 0.172.0.

## Credits and licence

Almanac is based on **Blank Magazine** by **Sherlock Lau**: <https://github.com/codesign2020/blank-magazine>

Blank Magazine is released under the MIT License, copyright (c) 2026 Sherlock Lau. The original copyright and permission notice are kept in `LICENSE`, as the licence requires. Almanac's own changes are offered under the same MIT License.

## What Almanac adds to Blank Magazine

- **Updates timeline** on a post, built from `## 29 Sep 2026 · Headline` headings.
- **Contents box** and update-box switches, controlled per post from front matter.
- **Library page**: search, filters for category, author, date range and tags, sortable columns, and page-size choices.
- **Archives page**: every post by year and month, as collapsible sections with year jump links.
- **Text-only related posts** under each post.
- **Three home page styles** (Home 1, Home 2, Home 3), chosen with one setting.
- **Compact category and tag pages** with `DD.MM.YY` dates and standard Hugo pagination.
- **SEO basics and two analytics options**: social cards, structured data, sitemap and robots.txt, Google Analytics 4 or Cloudflare Web Analytics.
- **Four-column footer**: site summary with social icons, Explore, Links (About, Contact, Privacy...) and the two newest posts.
- **Simple pages** (About, Contact, Privacy, Terms...) from plain Markdown files.
- English interface text throughout, and links that work when the site is served from a sub-path such as GitHub Pages.

Left out on purpose: the Gallery and About pages of Blank Magazine.

## Install

1. Put the `almanac` folder in your site's `themes/` folder (or add it as a git submodule).
2. In `hugo.toml`, set `theme = "almanac"`.
3. Copy the settings you want from `exampleSite/hugo.toml`. It lists every option, with comments. Keep these sections as they are in the example: `[frontmatter]`, `[related]`, `[pagination]`, `[taxonomies]`, `[outputs]`, `[markup.tableOfContents]` and the `[menu]` entries (`main` and `footer`).
4. Add `content/library.md` and `content/archives.md` (see "Library page" and "Archives page") if you want them.

To try the theme on its own, run this from the theme folder:

```
hugo server --source exampleSite --themesDir ../..
```

The theme folder must be named `almanac`.

## Front matter

```yaml
---
title: Metro extension gets final approval
description: One-line summary (shown in lists, cards and search results)
pubDate: 2026-09-29        # used as the post date
author: The Storyteller
category: Transport        # one category per post; creates /category/transport/
tags: [metro, transport, news]
cover: /images/x.jpg       # or a full https:// link; optional
featured: true             # show in the Featured area on the home page; optional
toc: true                  # show the Contents box; default is hidden
updates: false             # hide the Updates timeline box; default is shown
lastmod: 2026-10-02        # last update date (search engines, sitemap); optional
noindex: true              # keep this page out of search results, the sitemap and the feed; optional
canonical: https://...     # full address, for a post republished from elsewhere; optional
---
```

Images kept in the repo go in `static/images/` and are referenced as `/images/x.jpg`. This works for covers and inside the post text, and also when the site is served from a sub-path such as GitHub Pages.

`hugo new posts/my-post.md` creates a post with this front matter already filled in.

### Updates timeline and Contents box

Write each update as a `##` heading: the date, a middle dot (`·`), then the headline.

```markdown
Intro paragraph.

## 29 Sep 2026 · Board approves the extension

What happened...

## 20 Sep 2026 · Public hearing scheduled

What happened...
```

The Updates box lists these headings, with links to each. The Contents box (`toc: true`) lists all `##` and `###` headings. Both are placed in front of the first `##` heading.

## Home page styles

Choose one with `[params.home] style` in `hugo.toml` (any other value uses Home 1). Post pages, the Library and the rest of the site are the same for all three.

- **Home 1** (`style = 1`): one large featured story (the newest post with `featured: true`), then the latest posts with covers and tags. The featured story is repeated in the list. Default list length: 6.
- **Home 2** (`style = 2`): up to three featured posts as soft, rounded cards, then a compact Latest list (title, category, date) and a "View all posts" button.
- **Home 3** (`style = 3`): up to three featured posts as flat cards, then the same compact Latest list and button.

Homes 2 and 3 do not repeat the featured posts in the Latest list, and show 10 rows by default. `latestCount` changes the list length for any style. One, two or three featured posts each get their own card layout, and a featured post without a `cover` still gets a card.

## Library page

A searchable table of every post. Use the search box, or open **Filters** to narrow the list by:

- **Category** and **Author** (tick one or more),
- **Date**: Any time, Last 30 days, Last 3 months, This year, or a custom From and To range (if From is later than To, it is read as the earlier-to-later range),
- **Tags**: with a "Find a tag" box, "match all selected tags" and "show all tags".

Active filters appear as removable chips, with a "Reset all" button. Columns sort by title, category, date or author, and you can show 10, 25, 50 or all rows per page. It reads the site's `/index.json`, so it always matches your posts.

To switch it on, add two things to your site:

1. A page `content/library.md`:

   ```yaml
   ---
   title: Library
   description: Every post in one place. Search, filter and sort.
   layout: library
   ---
   ```

2. A menu entry in `hugo.toml`:

   ```toml
   [[menu.main]]
     name    = "Library"
     pageRef = "/library"
     weight  = 5
   ```

Posts without an `author` show the site's default author (`params.author`).

## Archives page

Every post by year and month. The top has a jump button for each year (with its post count), and Expand all and Collapse all links. Years and months are collapsible sections; the newest year and month start open. Each row shows the date (`DD.MM.YY`), the title and the category.

To switch it on, add a page `content/archives.md`:

```yaml
---
title: Archives
description: Browse every post by year and month.
layout: archives
---
```

and a menu entry in `hugo.toml`:

```toml
[[menu.main]]
  name    = "Archives"
  pageRef = "/archives"
  weight  = 6
  [menu.main.params]
    header = false     # shown in the footer and the menu panel, not in the header
```

Only posts (folders listed in `mainSections`) appear, and the page updates itself when you add posts. `header = false` works on any main-menu entry: it keeps the link out of the header but still shows it in the footer's Explore column and the menu panel. Leave that line out to show the entry in the header too.

## Search

The search box in the header searches titles, categories, tags, authors, descriptions and the first 2,000 characters of each post. It reads `/index.json`. On a site with hundreds of posts this file gets large (about 2 KB per post, before compression). GitHub Pages and Cloudflare Pages compress it automatically.

## Simple pages (About, Contact, Privacy, Terms)

Any Markdown file in `content/` that is not inside a posts folder is a simple page. The file name becomes the address: `content/about.md` is `/about/`.

```yaml
---
title: About
description: Who we are and what we cover.      # optional, shown under the title
lastmod: 2026-12-01                             # optional, shows "Last updated"
toc: true                                       # optional, shows the Contents box
---
Your text here.
```

A simple page shows the title, description and "Last updated" line, then your text. It has no date, author, tags, share buttons or related posts, and it does not appear in the Library, search, the feed or the footer's Latest column. It is in the sitemap. Which folders hold posts is set by `mainSections` in `hugo.toml` (default `["posts"]`); do not put simple pages inside those folders.

Pages need a menu entry to be linked: put them in the footer's Links column (below) or the main menu.

## Footer

The footer has four columns:

- **Brand**: your site title, a short text and the social icons.
- **Explore**: the same links as the header menu.
- **Links**: the `[[menu.footer]]` entries in `hugo.toml`.
- **Latest**: the two newest posts.

Settings in `hugo.toml`:

```toml
[params]
  footerText = "A few sentences about the site (about 250-400 characters)."   # falls back to `description`

[params.social]            # full addresses; leave a value empty to hide that link
  x = ""
  facebook = ""
  instagram = ""
  youtube = ""
  linkedin = ""
  telegram = ""
  whatsapp = ""

[[menu.footer]]
  name    = "About"
  pageRef = "/about"
  weight  = 1
```

A footer entry with `pageRef` shows only once its page exists, so you can list a page before you write it. For a direct link use `url = "mailto:you@example.org"` or `url = "https://..."` (web addresses open in a new tab). With no footer entries the Links column is left out and the footer uses three columns (one column on phones). The social links also appear as text links in the menu panel, and open in a new tab.

On phones, Explore and Links sit side by side with Latest full width below.

## SEO and analytics

Most of this happens without any setting: page titles, meta descriptions, canonical links, social cards (Open Graph and Twitter), structured data (Article, WebSite, breadcrumbs), `robots.txt` with a Sitemap line, and a sitemap and RSS feed that list posts only. Three things are yours to set in `hugo.toml`:

```toml
[params.seo]
  defaultImage = "/images/social-default.jpg"   # social card image for posts without a cover
  articleType  = "NewsArticle"                  # or "Article" / "BlogPosting"

[params.verification]
  google = ""      # Search Console code (just the value)
  bing   = ""      # Bing Webmaster code

[params.analytics]
  provider        = "ga4"            # "" (off) | "ga4" | "cloudflare"
  ga4Id           = "G-XXXXXXXXXX"
  cloudflareToken = ""

[params.scripts]
  head = ""        # raw HTML for anything else, e.g. another search engine's verification tag
```

Analytics runs only on the live site (not on `hugo server` previews) and skips visitors who send Do Not Track.

Notes:

- Social platforms do not show SVG images. Use JPG or PNG for `cover` and `defaultImage`.
- Set the top-level `locale` with a region (for example `en-IN`) if you want `og:locale` in the page head. Hugo versions before 0.158 read `languageCode` instead of `locale`.
- A post with `noindex: true` also stays out of the sitemap and the RSS feed. It can still be found with the on-site search and Library.

## Favicon

The theme's default favicon is the ✦ mark. To use your own, put `favicon.ico`, `favicon.svg` or `favicon.png` in your site's `static/` folder.

## Deploying

The theme works from the site root or from a sub-path. Set `baseURL` in `hugo.toml` to your live address.

- **GitHub Pages:** in the build workflow, use Hugo 0.128.0 or newer, and build with `hugo --minify --baseURL "${{ steps.pages.outputs.base_url }}/"` (the official Hugo workflow does this).
- **Cloudflare Pages:** build command `hugo`, output folder `public`, and an environment variable `HUGO_VERSION` set to the version you want (0.128.0 or newer). For preview builds, `hugo --baseURL "$CF_PAGES_URL"` keeps links working.

CSS and JavaScript files get a fingerprint in their file name, so visitors always get the latest version after you update the theme.

## Customising

The colours, fonts and spacing are CSS variables at the top of `assets/css/style.css`. To change them without editing the theme, copy that file to `assets/css/style.css` in your own site; Hugo uses your copy first.

## Version history

- **Almanac_v1h**: new Library filters (category, author, date presets and range, tags), new Archives page, and a `header = false` menu setting to keep an entry out of the header.
- **Almanac_v1g**: phone footer redesigned (Explore and Links side by side, Latest below, larger tap rows; about 24% shorter); fixed the three-column footer (empty footer menu) staying squeezed on tablets and phones.
- **Almanac_v1f**: new four-column footer, one shared `[params.social]` block (replaces `twitter`, `instagram` and `email`), `footerText` setting, `[[menu.footer]]` menu, and simple pages for About, Contact, Privacy and Terms.
- **Almanac_v1e**: first complete release: base theme, three home styles, Library, SEO and analytics.
