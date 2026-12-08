<h1 align="center">marcodellemarche.com</h1>

<p align="center"><b>An intercom: ring the bell that matches who you are.</b></p>

## How it works

1. `index.html` is the intercom. Each bell is a plain link: Recruiter goes to the [CV](https://marcodellemarche.com/cv/), the others to `/lab/`, `/friends/` and `/hello/`.
2. The door pages are rendered by `door.js` from `data/projects.json`, which holds the projects in English and Italian. `/lab/` shows every project with demo and repo (private repos get a lock), `/friends/` and `/hello/` only the projects whose `doors` list them.
3. The browser remembers the language and the last bell rung. No build step, no cookies, no analytics.
4. Every night `scripts/refresh.mjs` updates status and last push from GitHub and from the live links, and commits only if something changed. Private repos are skipped, their status is set by hand.

The electrical panel that was here before lives in the `electrical-panel` branch.
