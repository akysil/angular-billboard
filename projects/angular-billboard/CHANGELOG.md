# Changelog

## 22.0.0

### Minor Changes

- 267ca42: Add support for Angular 22, with an Angular 22 StackBlitz starter.

### Patch Changes

- 9101785: Declare the library's public exports explicitly. The package continues to export `AngularBillboardComponent` from `angular-billboard`.
- bcc1c8c: Use the library's declared billboard.js peer dependency range when `ng add` installs billboard.js into a fresh app.

## 21.0.0

### Minor Changes

- b7a5637: Add support for Angular 21, including an Angular 21 StackBlitz starter.

## 20.0.1

### Patch Changes

- b7abc45: `ng add` now warns when the billboard.js stylesheet is already in `angular.json` with `"inject": false`, since the page doesn't load it, and leaves that setting unchanged.

## 20.0.0

### Minor Changes

- 7b935cd: Support Angular 20. This release line requires `@angular/core` 20, and `ng add` installs with the Angular 20 schematics.

## 19.0.0

### Minor Changes

- 933f14e: Support Angular 19. This release line requires `@angular/core` 19, and `ng add` installs with the Angular 19 schematics.

## 18.0.1

### Patch Changes

- 3890a6d: Fix the README install commands for Angular 18: they now use plain `ng add angular-billboard`, which installs the release that matches the app's Angular.

## 18.0.0

### Minor Changes

- f21e60d: Support Angular 18. This release line requires `@angular/core` 18, and `ng add` installs with the Angular 18 schematics.

## 17.0.1

### Patch Changes

- e5f3115: Render `<angular-billboard>` as a block, so a chart without `size.height` gets its default height instead of one measured from a surrounding element.

## 17.0.0

### Minor Changes

- 5a1247f: Add an `ng add` schematic: `ng add angular-billboard` installs billboard.js and adds its stylesheet to the application's global styles.

### Patch Changes

- 50cf040: Include the README and the license in the package.

## 0.1.0

### Initial release

- billboard.js component for Angular 4
