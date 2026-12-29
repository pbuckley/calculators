# Figurebook

Serve `docs/` as static files, e.g. `python3 -m http.server 8000 --directory docs`. No build, backend, cookies, or database. For GitHub Pages, select Settings → Pages → Deploy from a branch → `main` → `/docs`. The same directory can be served on a droplet.

To add a calculator, follow `docs/tesla.js` and register its import in `docs/app.js`. Each field specifies name, label, unit, example, then optional maximum, step and minimum. Return `{ html }` or `{ error }` from `render` using the validated numeric inputs. Use a stable calculator ID: it names both the URL fragment and browser storage entry.

Valid inputs stay in localStorage until reset or site data is cleared. They don't sync between browsers or transfer to a new domain. Other scripts on the same origin (including other project pages on the same GitHub Pages host) can read them. Don't enter secrets.
