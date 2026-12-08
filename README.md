# Osama Atif, portfolio site

**Live:** https://osamaatif33.github.io/

A single-page site. Plain HTML and CSS, no external fonts or scripts. Every piece of text and every project card lives in `content.json`, and `index.html` is generated from it by `render.js`, so edit the content, not the HTML.

## Files

| File | What it is |
| --- | --- |
| `content.json` | All the text on the page and all thirteen project cards. The file to edit. |
| `index.html` | The page, generated from `content.json` by `render.js`. Do not edit it by hand. |
| `render.js` | Turns `content.json` into `index.html`. Shared by the admin dashboard and `node`. |
| `admin/` | The admin dashboard, live at https://osamaatif33.github.io/admin/. |
| `styles.css` | All styles. |
| `cv.pdf` | The file behind the "Download CV" button. |
| `img/` | The thirteen project screenshots used on the cards. |

## Demo links

The thirteen cards point at live demos on Render's free plan. A sleeping free service takes 30 to 60 seconds to wake, which is what the note under the projects grid is for. The demo admin logins are in each repository's README.

## Editing

Use the admin dashboard: https://osamaatif33.github.io/admin/. It signs in with a GitHub token that has Contents read and write on this repository, edits `content.json`, regenerates `index.html` and commits both in one commit.

Editing `content.json` by hand works too, then regenerate the page:

```
node -e "require('fs').writeFileSync('index.html', require('./render.js')(JSON.parse(require('fs').readFileSync('content.json','utf8'))))"
```

**Adding a project.** Add one object to `projects.items` in `content.json`: title, description, image, alt, live link, code link and tags. The card numbers renumber themselves.

**Changing the accent colour.** `--accent` at the top of `styles.css`. The site follows the visitor's light or dark setting on its own.

## Putting it online

**GitHub Pages** (recommended, you already have GitHub). Create a repository, upload these files to the root of the `main` branch, then go to Settings > Pages and set the source to "Deploy from a branch", branch `main`, folder `/ (root)`. The site appears at `https://osamaatif33.github.io/<repository-name>/`. If you name the repository `osamaatif33.github.io`, it appears at `https://osamaatif33.github.io/`. Free, no card, custom domain optional.

**Netlify Drop** (netlify.com/drop). Drag the folder onto the page and you get a link in seconds. A free account is needed to keep it permanently or to rename it.

**Vercel** (vercel.com). Free hobby plan. Connect the GitHub repository and every push redeploys.

**Cloudflare Pages** (pages.cloudflare.com). Free, fast, needs an account.

Whichever you pick, keep `cv.pdf` next to `index.html` or the download button will not work.
