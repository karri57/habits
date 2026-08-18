# Assets

This folder is for optional real content to link into the desktop apps.

## Resume

Add a real resume as `assets/resume.pdf` — the Resume window already links
to it (`<a href="assets/resume.pdf">`).

## The 3D scene

The MacBook, desk, and room are all built procedurally in `../scene.js` —
there's no photo or external 3D model to manage here. To adjust the
laptop's proportions or the screen's position, edit `LAPTOP_CONFIG` near
the top of `scene.js`; both the bezel geometry and the CSS3D screen
placement are derived from those same numbers, so they can't drift out of
sync with each other.
