# dontreadme

Provider API reference, in preference order.

## Overview

| # | Provider             | Catalog                   | Format |
| - | --------------------- | ------------------------- | ------ |
| 1 | [Night.](#1-night)   | `mages.json`, `apps.json` | JSON   |
| 2 | [gn-math](#2-gn-math) | `zones.json`              | JSON   |
| 3 | [ugs](#3-ugs)        | `games.js`                | JS     |
| 4 | [Seraph](#4-seraph)  | `games.json`, `apps.json` | JSON   |
| 5 | [ckv](#5-ckv)        | `games.js`                | HTML   |

## Conventions

- Relative paths resolve against the provider's base: `base + '/' + path`.
- `{HTML_URL}` and `{COVER_URL}` in a catalog path are replaced by the game base and the
  cover base.
- `.html` files are fetched as **text** — jsDelivr serves them as `text/plain`.
- Page HTML that loads siblings by relative path gets `<base href="<folder>/">` injected at
  the game's folder on the CDN; a relative `<base href>` in a pasted game resolves against
  the site origin.

## 1. Night.

| Field      | Value |
| ---------- | ----- |
| Catalog    | `https://cdn.jsdelivr.net/gh/yellowdevelopment/night@main/mages.json` (games)<br>`https://cdn.jsdelivr.net/gh/yellowdevelopment/night@main/apps.json` (apps) |
| Game base  | `https://cdn.jsdelivr.net/gh/yellowdevelopment/night@main/mages/`<br>apps: `https://cdn.jsdelivr.net/gh/yellowdevelopment/night@main/apps/` |
| Cover base | `https://cdn.jsdelivr.net/gh/yellowdevelopment/night@main/` |

**Response**

```json
[{ "name": "", "image": "", "url": "", "section": "", "author": "" }]
```

- `image` resolves against the cover base, `url` against the game base.

## 2. gn-math

| Field      | Value |
| ---------- | ----- |
| Catalog    | `https://cdn.jsdelivr.net/gh/freebuisness/assets@latest/zones.json` |
| Game base  | `https://cdn.jsdelivr.net/gh/freebuisness/html@main` |
| Cover base | `https://cdn.jsdelivr.net/gh/freebuisness/covers@main` |

**Response**

```json
[{ "name": "", "cover": "", "url": "", "special": [""], "author": "" }]
```

- `cover` resolves against the cover base, `url` against the game base.
- `special[0]` is the game's section.

## 3. ugs

| Field      | Value |
| ---------- | ----- |
| Catalog    | `https://cdn.jsdelivr.net/gh/bubbls/ugs-singlefile@main/games.js` |
| Game base  | `https://cdn.jsdelivr.net/gh/bubbls/ugs-singlefile@main/UGS-Files/` |
| Cover base | — |

**Response**

```js
let files = ['clsomegame' /* … */];
```

- Only `cl*` entries are games.
- Game URL: `<game base>/<slug>.html`; name: the slug without the leading `cl`.

## 4. Seraph

| Field      | Value |
| ---------- | ----- |
| Catalog    | `https://cdn.jsdelivr.net/gh/skibbsz/seraph@main/games.json` (games)<br>`https://cdn.jsdelivr.net/gh/skibbsz/seraph@main/apps.json` (apps) |
| Game base  | `https://cdn.jsdelivr.net/gh/skibbsz/seraph@main` |
| Cover base | `https://cdn.jsdelivr.net/gh/skibbsz/seraph@main` (`images/` paths) |

**Response**

```json
[{ "name": "", "url": "", "image": "" }]
```

- Paths are repository-relative, e.g. `/games/crossy/index.html`.

## 5. ckv

| Field      | Value |
| ---------- | ----- |
| Catalog    | `https://cdn.jsdelivr.net/gh/skibbsz/ChickenKingsVault@main/games.js` |
| Game base  | `https://cdn.jsdelivr.net/gh/skibbsz/ChickenKingsVault@main` |
| Cover base | same base (`gameimages/` paths) |

**Response** — HTML markup, not JSON:

```html
<a class="game-link" href="gamefiles/doom64.html">
  <img src="gameimages/doom64.jpg">…<div>Doom 64</div></a>
```

- `href` → url, `<img src>` → cover, `<div>` text → name.
