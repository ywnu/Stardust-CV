# Stardust CV — Diyam Almaneea

A personal portfolio made with HTML, CSS and JavaScript. Open `index.html` in a browser.

## Files
- `index.html`: content, sections and forms.
- `styles.css`: colors, layout and responsive design.
- `script.js`: project details, buttons and click particles.
- `universe.js`: WebGL/Canvas planet, ring and orbit animation.
- `extras.js`: theme, Lumi, certificates, journey and feedback.
- `assets/`: 3D mesh data and certificate images.

## GitHub Pages
Upload the contents of this folder (not the parent folder) to a public repository. In Settings > Pages, select Deploy from a branch, then main and / (root). Save. Open the published URL and test the links and form.

The feedback form uses FormSubmit. Submit a test from the published site, confirm the activation email, then send a second test and check your inbox. Local file previews offer an email draft instead. No API key is needed. Phone, email and certificate images are public when published.

The 3D renderer is the most advanced part of the project; review the orbit, drawing, and fallback functions before explaining the code. AI assistance was used in preparing the site; review and personalize it before submitting in accordance with course instructions.

## Feedback picker
The topic field is enhanced with a theme-matched dropdown using plain JavaScript. The original HTML select remains the submitted form value and works without JavaScript. Use arrow keys, Enter/Space, Escape, or touch to choose a topic.

## Original design source
`assets/source/cv.blend` is the original Blender file, included for editing and documentation. The website itself uses `assets/meshes.js`; Blender is not required to run the site.

## Before submitting CSC 3302
- Extract the ZIP and open `index.html` to preview. Keep all files and folders together.
- Upload the extracted contents to the root of your public repository (including `.nojekyll` if visible).
- Enable GitHub Pages and verify the published site on desktop and mobile.
- Activate FormSubmit and verify an actual test message arrives; the form is the only external service needed for message delivery.
- Submit both the public repository URL and the public GitHub Pages URL in the course submission form.
