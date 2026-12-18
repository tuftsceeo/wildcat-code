# Hosting

The web app (`wildcatweb/`) is published to GitHub Pages by
`.github/workflows/deploy-pages.yml` on every push to `main`.

- Address: https://tuftsceeo.github.io/wildcat-code/
- Simulated robot (no hardware): https://tuftsceeo.github.io/wildcat-code/?simulate
- Manual redeploy: Actions tab > "Deploy web app to GitHub Pages" > Run workflow.

## Why it works on a sub-path

`homepage` in `wildcatweb/package.json` is `"./"`, so the build uses relative
asset paths, and the app has no client-side routes, so no 404 fallback is needed.
Pages serves over HTTPS, which Web Bluetooth requires.

## One-time setup

Repo Settings > Pages > Build and deployment > Source: **GitHub Actions**.

## Firebase (previous host)

`firebase.json` still points at `wildcatweb/build` for orbit-code.web.app.
That site keeps serving its last deploy until someone redeploys or shuts it down.
No workflow in this repo deploys to Firebase.
