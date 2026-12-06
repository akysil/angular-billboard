---
'angular-billboard': patch
---

`ng add` now warns when the billboard.js stylesheet is already in `angular.json` with `"inject": false`, since the page doesn't load it, and leaves that setting unchanged.
