# Osama Atif, portfolio site

**Live:** https://osamaatif33.github.io/

A single-page site. Plain HTML and CSS, no build step, no external fonts or scripts, about 18 KB in total.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page. All text lives here. |
| `styles.css` | All styles. |
| `cv.pdf` | The file behind the "Download CV" button. |
| `standalone.html` | One-file copy of the site with the CSS inlined. Share this one on its own; it has no "Download CV" button. |

## Demo links

Cards 01-04 point at live demos on Render's free plan: fitpower.onrender.com, nile-ember-restaurant.onrender.com, os-store-lhde.onrender.com and pulsechat-1neh.onrender.com. A sleeping free service takes 30 to 60 seconds to wake, which is what the note under the projects grid is for. The demo admin logins are in each repository's README.

## Editing

Open `index.html` in any text editor. Sections are marked with comments in the order they appear on the page.

**Adding a project.** Each project is one `<article class="card">` block inside `<div class="projects-grid">`. Copy a block, change the number in `<span class="card-index">`, then the title, the description, the tags and the links. Keep the numbers in order (01, 02, 03 ...).

**Changing the accent colour.** `--accent` at the top of `styles.css`. The site follows the visitor's light or dark setting on its own.

**After editing `index.html`.** Rebuild `standalone.html` so the two match:

```
python3 - <<'EOF'
src = open('index.html').read()
css = open('styles.css').read()
out = src.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>')
out = out.replace('          <a class="btn" href="cv.pdf" target="_blank" rel="noopener">Download CV</a>\n', '')
open('standalone.html','w').write(out)
EOF
```

## Putting it online

**GitHub Pages** (recommended, you already have GitHub). Create a repository, upload these files to the root of the `main` branch, then go to Settings > Pages and set the source to "Deploy from a branch", branch `main`, folder `/ (root)`. The site appears at `https://osamaatif33.github.io/<repository-name>/`. If you name the repository `osamaatif33.github.io`, it appears at `https://osamaatif33.github.io/`. Free, no card, custom domain optional.

**Netlify Drop** (netlify.com/drop). Drag the folder onto the page and you get a link in seconds. A free account is needed to keep it permanently or to rename it.

**Vercel** (vercel.com). Free hobby plan. Connect the GitHub repository and every push redeploys.

**Cloudflare Pages** (pages.cloudflare.com). Free, fast, needs an account.

Whichever you pick, keep `cv.pdf` next to `index.html` or the download button will not work.
