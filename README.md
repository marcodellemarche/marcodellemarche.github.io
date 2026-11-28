<h1 align="center">marcodellemarche.com</h1>

<p align="center"><b>My projects, as an electrical panel: one switch each.</b></p>

## How it works

1. `index.html` and `app.js` are the whole site, no build step.
2. `data/projects.json` holds the projects, in English and Italian.
3. `sheets/` has the technical sheet of each project, the same one at the top of its README.
4. Every night `scripts/refresh.mjs` updates status and last push from GitHub and from the live links, and commits only if something changed.

The CV lives in its own repo, at [cv.marcodellemarche.com](https://marcodellemarche.com/cv/).
