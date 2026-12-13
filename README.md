# Pocket Orchestra

Play an instrument with six everyday objects. Tap the illustrated pads or map sounds to objects on your desk with a camera. Layer a loop and send it to someone who can remix it without an account.

[Open Pocket Orchestra](https://deepeshbaid.github.io/pocket-orchestra/) · [Codex evidence pack](CODEX-EVIDENCE.md) · [Checks and deployments](https://github.com/deepeshbaid/pocket-orchestra/actions)

![Pocket Orchestra in a desktop browser](docs/preview.png)

## Try it

1. Press **Play loop**, then hit A S D F G H or tap the objects. Try a different kit and change the BPM.
2. Clear the grid. Press **Record**, play a rhythm and press Recording again. Your taps snap to sixteenth notes. Tap squares to edit, then share the link or save a four-bar WAV.
3. For a physical instrument choose Camera mode and turn on the camera. Drag a circle onto each object. Hold the camera still and move through a circle. Finger pinch mode lets one hand select a note by touching index finger to thumb within the circle. Separate the fingers before the next hit.

## Local setup

Use Node.js 24 or 26 and npm. No paid keys or user accounts are needed.

```sh
git clone https://github.com/deepeshbaid/pocket-orchestra.git
cd pocket-orchestra
npm ci
npm run dev
```

Open the URL printed by Vite. For production behavior run `npm run build` then `npm run preview`. Deploy the generated dist folder. The GitHub Actions workflow builds and publishes main to Pages after checks pass.

Run `npm test` for the pure logic. Run `npm run build` before `npm run e2e` for Playwright. Local browser tests use Google Chrome. Without Chrome install Chromium via `npx playwright install chromium` and set CI=true. Dependency notices are included in index.html.

## Limits and privacy

Web Audio synthesizes the sounds. Record captures note events only. Share encodes six 16-bit patterns, the tempo and kit in the URL fragment. Reloading without a link resets the pattern. Sound and visualization timing depend on the device. 

Camera use requires permission and HTTPS or localhost. The app requests video only and processes frames locally. Motion mode measures changes in the green channel within each zone. Lighting, shadows and camera movement can trigger it. It cannot detect actual contact. Finger pinch uses [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) with a separate model downloaded from Google when enabled. That network request discloses connection information to Google. Motion mode remains available if the model fails.
