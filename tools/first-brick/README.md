# Rebuilding the first brick

The home page works directly from GitHub Pages. No runtime package installation or AI account is needed.

- Edit the model grammar in the root file `hello-world-studies.js`. It supplies both the index and Gold. The preview, MPD download, AI brief and Gold handoff all use the same validated placements.
- Edit the study descriptions, controls and receipts in `modulex.js`. The first build is a new demonstration. The following studies use the older before and after views.
- Edit the text of the field guide in `hello-world-notes.md`. Only trusted project text belongs here. The build copies the formatted guide into the HTML template for offline use.
- `engine.mjs` draws real part meshes with Three.js, using a software triangle renderer when WebGL 2 is unavailable. The primitive extractor only covers the fixed, solid kit. See the field guide for geometry credits.

To rebuild the renderer or guide, run these commands in this directory in a checkout that includes the root LDraw library. Python 3 with NumPy and Node.js 20 or later are needed.

```sh
npm install --no-save --no-package-lock three@0.169.0 esbuild@0.25.12 marked@15.0.12
node build.mjs
```

Keep `node_modules` and the intermediate `primitives.json` out of commits. Review the generated root files `brick-view.js` and `index.html`. Update script version parameters in the index and Gold when changing the shared files.

Before publishing, move the brick, turn it and stack a second one. Replace its part name with `3003.dat`. Compare the file from Save model with the lines in Gold. Try an invalid colour and Restore. Check the guide on a phone, then return to the build with Back.
