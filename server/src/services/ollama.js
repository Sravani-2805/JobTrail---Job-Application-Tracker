const config = require('../config/env');
const ApiError = require('../utils/ApiError');

const { host, model, timeoutMs } = config.ollama;

function unreachable(err) {
  const code = err?.cause?.code || err?.code;
  if (err?.name === 'AbortError' || err?.name === 'TimeoutError') {
    return new ApiError(504, 'The local model took too long to respond. Try a shorter job description or a smaller model.');
  }
  if (code === 'ECONNREFUSED' || code === 'ENOTFOUND' || err?.name === 'TypeError') {
    return new ApiError(503, 'Ollama is not running. Start it with "ollama serve" and try again.');
  }
  return new ApiError(502, 'Could not reach the Ollama service.');
}

/**
 * Sends a chat request to the local Ollama server and returns the reply text.
 * @param {{role:string, content:string}[]} messages
 * @param {{json?: boolean, temperature?: number}} opts
 */
async function chat(messages, { json = false, temperature = 0.4 } = {}) {
  let res;
  try {
    res = await fetch(`${host}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        ...(json ? { format: 'json' } : {}),
        options: { temperature },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    throw unreachable(err);
  }

  if (res.status === 404) {
    throw new ApiError(503, `Model "${model}" is not installed. Run "ollama pull ${model}".`);
  }
  if (!res.ok) throw new ApiError(502, `Ollama returned an error (${res.status}).`);

  const data = await res.json();
  const content = data?.message?.content?.trim();
  if (!content) throw new ApiError(502, 'The model returned an empty response.');
  return content;
}

/** Reports whether Ollama is reachable and the configured model is installed. */
async function status() {
  try {
    const res = await fetch(`${host}/api/tags`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return { online: false, model, modelInstalled: false };
    const data = await res.json();
    const names = (data.models || []).map((m) => m.name);
    const modelInstalled = names.some((n) => n === model || n.startsWith(`${model}:`));
    return { online: true, model, modelInstalled, installed: names };
  } catch {
    return { online: false, model, modelInstalled: false };
  }
}

module.exports = { chat, status };
