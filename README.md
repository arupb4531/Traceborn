# Traceborn — Animated Art & Tracing Studio

[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?logo=vercel)](https://traceborn.vercel.app/)
[![JavaScript](https://img.shields.io/badge/JavaScript-Canvas_2D-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> Watch the first sparks outline a lion’s mane, then bring the whole portrait into view. Use your own photo or video frame to make a reveal in four different styles.

## 🌐 Live Site

**[Open Traceborn Live · https://traceborn.vercel.app](https://traceborn.vercel.app/)**

Press **Replay** to see the built-in lion. Try `gold lion with lightning`, then switch to **Ink Sketch** and scrub the timeline to compare the same frame. No account or API key required.

---

## ✨ Features at a Glance

| Category | Capabilities |
| --- | --- |
| References | Upload a photo, select a video frame, use the demo lion or search Wikimedia Commons |
| Styles | Neon Trace, Particles, Ink Sketch and ASCII |
| Color | Blue, violet, rose, gold, mint and original palette options |
| Controls | Detail, glow, star density, contrast, brightness, duration and a closing quote |
| Playback | Play, pause, replay, loop, scrub, zoom and fullscreen |
| Voice | Browser dictation or optional on-device transcription in English or Hindi |
| Export | PNG and JPEG stills, plus MP4 or WebM recording where supported |

## 🎬 Creative Workflow

1. **Choose a reference.** Upload a photo and drag a rectangle around your subject, or type `draw an eagle with a moon` to search for a reference. Check the file’s license before publishing your work.
2. **Set the look.** Pick a style and palette. Increase Detail for finer contours or reduce it to simplify a busy background.
3. **Time the reveal.** Set a duration from 2 to 24 seconds. Add a line under **More options → Quote** and scrub near the end to see it fade in.
4. **Export.** Pause on a frame to save a still, or choose **Record full reveal** and keep the tab active until recording ends.

Prompts guide reference search and effects. Traceborn traces existing images. It does not synthesize new subjects from text. The rectangular crop is manual, and moving-clip mode is experimental and muted.

## 🏗️ Architecture & Rendering Pipeline

The renderer samples brightness differences between neighboring pixels to find edges. It caches the colored artwork and glow, then reveals the outlines ahead of the fill. A moving band of highlights follows the leading edge.

Playback uses a 640 × 500 preview capped at 24 fps. Paused frames and exports use a 1280 × 1000 canvas. Moving clips use a lower frame rate. Switching tabs pauses playback and can end a recording early.

## 🛠️ Tech Stack

| Component | Technology |
| --- | --- |
| Studio | HTML, CSS, vanilla JavaScript and Canvas 2D |
| Input and export | Web Speech API, MediaDevices, MediaRecorder and Canvas captureStream |
| Optional local dictation | Whisper Tiny, Transformers.js and ONNX Runtime Web in a Web Worker |
| Reference search | Wikimedia Commons MediaWiki API |
| Hosting | Vercel static deployment |

## 📂 Project Structure

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Studio layout and controls |
| [style.css](style.css) | Responsive dark theme |
| [app.js](app.js) | Tracing, playback, prompts, microphone and export |
| [lion.js](lion.js) | Embedded demo artwork |
| [speech.js](speech.js) | Optional transcription worker |

## 🚀 Getting Started

With Git and Python 3 installed, run the following commands.

```bash
git clone https://github.com/arupb4531/Traceborn.git
cd Traceborn
python -m http.server 5173 --bind 127.0.0.1
```

Open [localhost:5173](http://localhost:5173/). No package installation or build step is required.

## ☁️ Deployment

The [live studio](https://traceborn.vercel.app/) is linked to the `main` branch of [arupb4531/Traceborn](https://github.com/arupb4531/Traceborn) on Vercel.

To deploy a fork, import the repository into Vercel, choose **Other** and serve the repository root as a static site. Leave build and install commands empty. Use HTTPS for microphone access.

## 🔒 Privacy & Browser Compatibility

- Uploaded photos and clips are processed in the browser. Session history clears on reload. Commons searches send subject keywords to Wikimedia and load remote thumbnails.
- Browser dictation may send audio to the browser provider. For local transcription, enable **More options → On-device voice** before pressing the mic. The first use downloads runtime files and model weights. Tap the mic again to finish within 15 seconds. The resulting prompt can still trigger an online image search.
- The optional built-in AI parser requires a compatible browser with an available language model. Standard prompts use keyword matching. Speech recognition, video input and recording formats vary by browser.

## 📜 License

Copyright (c) 2026 arupb4531. Original code is available under the [MIT License](LICENSE). See [Third-Party Notices](THIRD_PARTY_NOTICES.md) for the demo artwork, external components and image attribution guidance.
