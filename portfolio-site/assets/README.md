# Assets

Drop your real MacBook-on-the-bed photo in here as:

```
assets/macbook-photo.jpg
```

Recommended: portrait orientation, at least 1200px on the short side, so the
"screen" stays sharp when warped onto it.

Until that file exists, the site falls back to a drawn placeholder scene
automatically.

## Calibrating the screen position

The four corners of the laptop screen are guessed by default and almost
certainly won't line up with your real photo. To fix them:

1. Add your photo as `assets/macbook-photo.jpg`.
2. Open the site with `?calibrate=1` in the URL, e.g. `index.html?calibrate=1`.
3. Drag the four red dots onto the actual corners of the laptop screen in
   the photo (top-left, top-right, bottom-right, bottom-left).
4. Copy the coordinates printed in the bottom-left box into the
   `DEFAULT_CORNERS` array near the top of `script.js`.
5. Reload without `?calibrate=1` — the screen should now sit correctly.

## Resume

Optionally add a real resume as `assets/resume.pdf` — the Resume window
already links to it.
