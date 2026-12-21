# Almanac site - setup notes (v1h)

This folder is a complete Hugo site: the Almanac theme (in `themes/almanac`), six sample posts, four sample pages (About, Contact, Privacy Policy, Terms of Use), the Library and Archives pages, and a ready `hugo.toml`.

## Upload

Upload everything in this folder to the root of your GitHub repository (so that `hugo.toml`, `content/`, `static/` and `themes/` sit at the top level). If you already have posts, keep your own `content/posts/` and delete the six samples.

## Updating an existing Almanac site (v1g or older)

1. Replace the `themes/almanac` folder with the one in this zip.
2. Add `content/archives.md` (copy it from this zip).
3. In your `hugo.toml`, add the Archives menu entry after the Library one (copy it from this zip's `hugo.toml`, including the `[menu.main.params]` line).

Your own posts, pages and the rest of your `hugo.toml` stay as they are.

## Cloudflare Pages settings

- Framework preset: Hugo
- Build command: `hugo`
- Build output directory: `public`
- Almanac needs Hugo 0.128.0 or newer. Check the Hugo version at the top of the build log. If it is older, add an environment variable `HUGO_VERSION` (for example `0.172.0`) in the project settings.

## Things to change in `hugo.toml`

- `baseURL`: your live address, for example `https://your-project.pages.dev/` or your own domain.
- `title`, `description`, `author` and `footerText` (the longer text in the footer's first column).
- `[params.social]`: your profile addresses (empty = hidden). The sample addresses are placeholders.
- `[[menu.footer]]`: the footer's Links column.
- `[params.analytics]` and `[params.verification]`, if you want them (leave empty to switch off).

## Pages

`content/about.md`, `contact.md`, `privacy-policy.md` and `terms-of-use.md` are sample pages with placeholder text. Replace the text, and write your own Privacy Policy and Terms. A new page is just a new file in `content/` (for example `content/advertise.md`); add it to `[[menu.footer]]` or the main menu to link it.

`content/library.md` and `content/archives.md` switch on the Library and Archives pages. Create them once; they never need editing. The post lists fill themselves from your posts.

## Posts

Add a file in `content/posts/` and copy the front matter from any sample post. The Home page, Categories, Tags, Library, Archives, search, sitemap and feed all update by themselves when Cloudflare rebuilds.

More detail: `themes/almanac/README.md`.
