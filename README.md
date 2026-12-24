# SubShuttle

Translate and time video subtitles in the browser. Live at [subshuttle.app](https://subshuttle.app). It's in beta, and [feedback](https://subshuttle.app/feedback) is welcome.

A video editor packages a video. A translator opens it, types the words into subtitles that are already timed, and sends back a small zip. Videos and subtitles are never uploaded.

## What's here

- `site/index.html` is the whole app in one file. There is no build step and no server.
- `site/feedback.html` is the feedback form, on its own page so the app itself never needs to send anything.
- `site/preview.png` is the picture shown when the link is shared.
- `site/sw.js` lets the page open offline after the first visit.
- `site/_headers` sets the security headers on Cloudflare Pages.
- `docs/` holds the process map, and a one-page guide for translators in English and Tetun.

## Running it

Open `site/index.html` in Chrome or Edge.

## Publishing

Zip the contents of `site/` and upload the zip as a new deployment of the Cloudflare Pages project.

## Built with

- [Mediabunny](https://github.com/Vanilagy/mediabunny), for reading MKV files and making smaller copies of videos (MPL-2.0)
- [RNNoise](https://github.com/xiph/rnnoise) (BSD), using the WebAssembly build from [@jitsi/rnnoise-wasm](https://github.com/jitsi/rnnoise-wasm) (Apache-2.0), for finding speech

Made by [Daniel Christiansz](https://www.danielchristiansz.com). Copyright Daniel Christiansz, apart from the parts listed above.
