# SubShuttle

Interview subtitles for documentary editors, in the browser. Live at [subshuttle.app](https://subshuttle.app). It's in beta, and [feedback](https://subshuttle.app/feedback) is welcome.

A video editor packages a video. A translator opens it, types the words into subtitles that are already timed, and sends back a small zip. Videos and subtitles are never uploaded.

## What's here

- `site/index.html` is the whole app in one file. There is no build step and no server.
- `site/whisper.js` captions the English parts of a video while it's being packaged, and only if the editor ticks that option. It downloads a speech model (77 MB, from Hugging Face) and its engine (from jsDelivr), then works on the computer. It runs in a worker with its own rules in `site/_headers`. The app's page itself can only contact its own website, to count exports.
- `worker/whisper.src.mjs` is the readable source of that file.
- `site/feedback.html` is the feedback form, on its own page so the app itself never needs to send anything.
- `site/documentary.html` explains how it fits into a documentary edit, with `site/editor.webp` as its picture.
- `site/preview.png` is the picture shown when the link is shared.
- `site/sw.js` lets the page open offline after the first visit.
- `site/_headers` sets the security headers on Cloudflare Pages.
- `site/count/` holds tiny files that the app asks for when someone exports subtitles (`captions-srt`, `captions-vtt`, `captions-txt`, `editor-srt`) or a translator sends a zip back (`translator-zip`). Each request shows up in Cloudflare's analytics as a count. Nothing else is sent.
- `docs/` holds the process map, and a one-page guide for translators in English and Tetun.

## Running it

Open `site/index.html` in Chrome or Edge. Captioning English needs the page to be on a web server.

To rebuild `whisper.js`, install `@huggingface/transformers@4.3.2` and `esbuild`, then run:

```
npx esbuild worker/whisper.src.mjs --bundle --minify --format=esm --platform=browser \
  --alias:onnxruntime-web/webgpu=./node_modules/onnxruntime-web/dist/ort.wasm.bundle.min.mjs \
  --alias:onnxruntime-web=./node_modules/onnxruntime-web/dist/ort.wasm.bundle.min.mjs \
  --outfile=site/whisper.js
```

## Publishing

Zip the contents of `site/` and upload the zip as a new deployment of the Cloudflare Pages project.

## Built with

- [Mediabunny](https://github.com/Vanilagy/mediabunny), for reading MKV files and making smaller copies of videos (MPL-2.0)
- [RNNoise](https://github.com/xiph/rnnoise) (BSD), using the WebAssembly build from [@jitsi/rnnoise-wasm](https://github.com/jitsi/rnnoise-wasm) (Apache-2.0), for finding speech
- [Whisper base](https://huggingface.co/onnx-community/whisper-base) by OpenAI (Apache-2.0), [transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0) and [ONNX Runtime](https://github.com/microsoft/onnxruntime) (MIT), for captioning English

Made by [Daniel Christiansz](https://www.danielchristiansz.com). Copyright Daniel Christiansz, apart from the parts listed above.
