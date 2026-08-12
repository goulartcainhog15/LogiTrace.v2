# LogiTrace Frontend Architecture

The prototype has been fully split from the original monolithic JavaScript file into
the requested, easy-to-edit structure.

## JavaScript responsibilities

- `js/app.js` — startup only
- `js/core/config.js` — constants and configuration
- `js/core/state.js` — application state
- `js/core/storage.js` — localStorage persistence
- `js/core/utils.js` — theme handling and utility helpers
- `js/core/render.js` — root rendering
- `js/core/events.js` — event delegation and table search
- `js/components/checkpoint-rail.js` — checkpoint rail
- `js/components/modals.js` — modal rendering
- `js/services/auth.js` — authentication
- `js/services/deliveries.js` — delivery lifecycle and Excel import
- `js/services/incidents.js` — incident lifecycle
- `js/services/printing.js` — incident/DTR printing
- `js/views/login.js` — login screen
- `js/views/shell.js` — application shell/navigation
- `js/views/admin.js` — admin screens
- `js/views/logistics.js` — logistics screens
- `js/views/driver.js` — driver screens

## Important implementation detail

This is a vanilla-JavaScript prototype, so the modules are loaded as classic scripts in
dependency order and intentionally share the existing prototype state/functions. This
avoids introducing a framework or changing the application's runtime behavior while
making each feature independently editable.

## CSS

CSS is split by UI area and numbered so the files are easy to locate.

## Run

```bash
npm install
npm run dev
```
