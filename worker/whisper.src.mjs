/* SubShuttle: captions the English parts while packaging. Runs only if the editor asks for it.
   It downloads OpenAI's Whisper model (base, 77 MB) from Hugging Face, and its engine from jsDelivr, then works on this computer.
   No sound or text is sent anywhere: the server's rules for this file (_headers) only let it fetch from those two places. */
import { env, AutoProcessor, AutoTokenizer, WhisperForConditionalGeneration, Tensor } from '@huggingface/transformers';
const ID = 'onnx-community/whisper-base', revision = '27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c', ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.0-dev.20260914-8d85527a0/dist/ort-wasm-simd-threaded.wasm';
env.allowLocalModels = false; env.backends.onnx.wasm.wasmPaths = { wasm: ORT }; env.backends.onnx.wasm.numThreads = 1; env.backends.onnx.wasm.proxy = false;
let ready = null, langs = null;
const load = () => ready ||= (async () => {
  env.backends.onnx.wasm.wasmBinary ||= await (await fetch(ORT, { integrity: 'sha384-LrOPe1yNsLVzhsriuQfxO06RWx/XakR0S8uiOMx7HVJP6N/IEaR1EAgJMFeTanif' })).arrayBuffer(); // checked against its fingerprint, so it can only be this exact file
  const sizes = {}, tell = (e) => { if (e.status === 'progress' && e.total) { sizes[e.file] = [e.loaded, e.total]; const v = Object.values(sizes); postMessage({ load: v.reduce((n, x) => n + x[0], 0) / Math.max(77e6, v.reduce((n, x) => n + x[1], 0)) }); } }, o = { revision, progress_callback: tell };
  const [proc, tok, model] = await Promise.all([AutoProcessor.from_pretrained(ID, o), AutoTokenizer.from_pretrained(ID, o), WhisperForConditionalGeneration.from_pretrained(ID, { ...o, dtype: 'q8', device: 'wasm' })]);
  langs = Object.values(model.generation_config.lang_to_id); return { proc, tok, model, en: model.generation_config.lang_to_id['<|en|>'] };
})();
const junk = /^(u[mh]+|a+h+|m+)[.,!?…]*$|^[\s.,!?♪…-]*$|^[[(♪].*[\])♪][.\s]*$/i;
const sureness = async (model, heard, out) => { // how likely the model finds its own words, on average. Below -1 is Whisper's usual sign of guessing
  const t = out.tolist()[0].map(BigInt), { logits } = await model({ encoder_outputs: heard, decoder_input_ids: new Tensor('int64', t, [1, t.length]) }), g = logits.data, V = logits.dims[2]; let sum = 0, n = 0;
  for (let k = 4; k < t.length; k++) { const o = (k - 1) * V; let top = -Infinity, all = 0; for (let v = 0; v < V; v++) if (g[o + v] > top) top = g[o + v]; for (let v = 0; v < V; v++) all += Math.exp(g[o + v] - top); sum += g[o + Number(t[k])] - top - Math.log(all); n++; }
  logits.dispose?.(); return n ? sum / n : -9; };
onmessage = async ({ data: { id, sound, judge, sureOfIt } }) => {
  try {
    const { proc, tok, model, en } = await load(); if (!sound) return postMessage({ id, ready: true });
    const input = await proc(sound), heard = new Tensor((await model.sessions.model.run({ input_features: input.input_features.ort_tensor })).last_hidden_state), { logits } = await model({ encoder_outputs: heard, decoder_input_ids: new Tensor('int64', [50258n], [1, 1]) }), g = logits.data, top = Math.max(...langs.map((i) => g[i])), p = Math.exp(g[en] - top) / langs.reduce((n, i) => n + Math.exp(g[i] - top), 0); logits.dispose?.();
    const secs = sound.length / 16000, sure = judge ? 2 : sureOfIt ? -1 : secs < 1 ? 2 : secs < 3 ? .8 : .6; let text = ''; // judge: only say how English it sounds. sureOfIt: the page has already decided, from the talking around it
    if (p > sure) { const out = await model.generate({ ...input, encoder_outputs: heard, language: 'en', task: 'transcribe', max_new_tokens: Math.min(200, Math.round(12 + secs * 9)) }); text = tok.batch_decode(out, { skip_special_tokens: true })[0].trim(); if (p < .9 && /^thank you( very much| for watching)?[.!]*$/i.test(text)) text = ''; /* it's known to make this up over noise */ if (junk.test(text) || /(.{4,}?)\1{3,}/.test(text) || text.length / secs > 32) text = ''; if (text && await sureness(model, heard, out) < -1) text = ''; }
    heard.dispose?.(); postMessage({ id, p, text });
  } catch (e) { ready = null; postMessage({ id, error: String(e?.message || e) }); }
};
