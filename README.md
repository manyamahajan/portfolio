# Manya Mahajan's portfolio

A plain HTML, CSS and JavaScript site. There is nothing to install or build: open `index.html` in a browser, edit a file, save, refresh.

## Where things are

| To change | Open |
| --- | --- |
| Name, email, desk photo, GitHub, LinkedIn and Substack links | `js/config.js` |
| Any text, project or role | `index.html` (each page starts with a big comment) |
| Colours and fonts | top of `css/style.css` |
| Layout and spacing | `css/style.css` |
| Your photos | put them in `images/` |

## The other files

- `css/fonts.css` and `css/objects.css` load the typefaces and the object pictures from `assets/`.
- `js/site.js` switches pages and opens design pieces larger.
- `js/desk.js` lets objects be dragged and clicked, and turns the gears.
- `js/paint.js` is the painting.
- `js/robot.js` is the hidden robot.
- `js/fan.js` is the fan demo on the Programming page.
- `js/start.js` runs last and sets everything up.

## Common edits

**Add a project.** In `index.html`, copy a whole `<article class="project"> ... </article>` block and change the words.

**Use a photo.** Put the file in `images/`, then replace everything inside a `<div class="shot">` with:

```html
<img src="images/vex-robot.jpg" alt="Our VEX V5 robot on the field">
```

**Remove an object from the desk.** Delete its line in the "OPENING PAGE" part of `index.html`. Keep the three gears, the brush, the paint tin and the robot parts, because the scripts use them.

## Put it online with GitHub Pages

1. Create a new public repository on GitHub.
2. Upload everything in this folder, keeping the folders as they are. `index.html` must be at the top level.
3. In the repository, open **Settings**, then **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, then the `main` branch and the `/ (root)` folder, and save.
5. After a minute or two the page shows your site's address.

Everything in a public repository can be seen by anyone, so don't upload your resume or anything private.
