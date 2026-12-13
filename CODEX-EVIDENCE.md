# Pocket Orchestra · Codex evidence pack

[Try the release](https://deepeshbaid.github.io/pocket-orchestra/) · [Commit history](https://github.com/deepeshbaid/pocket-orchestra/commits/main/) · [CI and release history](https://github.com/deepeshbaid/pocket-orchestra/actions)

## Understand and plan

Play an instrument with six everyday objects. Tap the illustrated pads or map sounds to objects on your desk with a camera. Layer a loop and send it to someone who can remix it without an account.

Codex converted the brief into [first-use goals](docs/brief.md) and [repository instructions](AGENTS.md). The design uses an instant example and browser-side processing to make evaluation possible without personal data.

## Build and test

Cordoned off state and calculations from browser interactions in [source](src). Codex wrote the app, exercised it through browser automation, inspected screenshots and ran the [test suite](test).

Node tests cover all 65,536 lane values, timing around a bar boundary, pinch hysteresis, zone selection and PCM output. Playwright checks overdubbing, playback, undo, share and WAV downloads. A generated video stream tests a single mirrored hit and camera shutdown. A permission failure test exercises fallback. A separate Chrome run loaded the real model with synthetic video. Physical gestures, acoustics, speaker quality and real camera latency are unverified.

## Review

Reviewed camera shutdown, loop timing and how edits survive a shared link. The audio clock drives playback with a short scheduling window. Visual updates follow notes, and generation checks discard old highlights after stop. Browser tests check that leaving camera mode ends the video track. The interface was inspected at phone and desktop widths.

Web Audio synthesizes the sounds. Record captures note events only. Share encodes six 16-bit patterns, the tempo and kit in the URL fragment. Reloading without a link resets the pattern. Sound and visualization timing depend on the device. 

Camera use requires permission and HTTPS or localhost. The app requests video only and processes frames locally. Motion mode measures changes in the green channel within each zone. Lighting, shadows and camera movement can trigger it. It cannot detect actual contact. Finger pinch uses [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) with a separate model downloaded from Google when enabled. That network request discloses connection information to Google. Motion mode remains available if the model fails.

## Document, ship and automate

[Setup and walkthrough](README.md) · [Desktop screenshot](docs/preview.png) · [Phone viewport](docs/phone.png) · [Workflow](.github/workflows/site.yml)

GitHub Actions repeats unit tests, the production build and Playwright checks for pull requests and pushes to main. Only a passing main build is eligible for deployment. The live site is a static build with no application server.

## Model record

Codex, GPT-6 family. Precise variant and reasoning-effort settings were not visible to verify. No model switching is claimed. Coding, review and browser inspection were Codex-assisted. Programmatic checks handle repeat verification. All examples and test data are fictional. No interviews or independent user testing were conducted.
