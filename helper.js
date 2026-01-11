import { EXPECTED_KEYS, RISK_TYPE } from './utils.js';

async function callLLMWithTimeout(url, payload, t) {
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, t);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await response.json();
    return {
      ok: true,
      data,
    };
  } catch (e) {
    if (e.name === 'AbortError') {
      return {
        ok: false,
        reason: 'timeout',
      };
    }
    return {
      ok: false,
      reason: 'error',
      error: e,
    };
  } finally {
    clearTimeout(timeout);
  }
}
function extractJSON(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}
function fail(msg) {
  console.error('Judge contract violation:', msg);
  process.exit(1);
}
function validateOutputKeys(out) {
  if (typeof out !== 'object' || out === null || Array.isArray(out)) {
    fail('Output is not a JSON object');
  }

  const outKeys = Object.keys(out);
  const expectedKeys = EXPECTED_KEYS;

  if (
    outKeys.length !== expectedKeys.length ||
    !expectedKeys.every((k) => outKeys.includes(k))
  ) {
    fail(
      `Output must have exactly these keys: ${expectedKeys.join(
        ', '
      )}. Got: ${outKeys.join(', ')}`
    );
  }

  if (!RISK_TYPE.has(out.risk)) {
    fail(
      `Invalid risk value: "${out.risk}". Expected one of: ${Array.from(
        RISK_TYPE
      ).join(', ')}`
    );
  }

  if (!Array.isArray(out.issues)) {
    fail('issues must be an array');
  }

  if (!out.issues.every((i) => typeof i === 'string')) {
    fail('issues must be an array of strings');
  }

  if (typeof out.summary !== 'string') {
    fail('summary must be a string');
  }

  return out;
}
function outputFormatter(parsed) {
  console.log(parsed);
  return `
  🧙 Git Gandalf Review
  
  Risk: ${parsed.risk}

  Issues:
  ${
    Array.isArray(parsed.issues) && parsed.issues.length > 0
      ? parsed.issues.map((i) => `- ${i}`).join('\n')
      : ''
  }

  Decision: ${parsed.risk === 'HIGH' ? 'BLOCK' : 'PASS'}
  `;
}

export { callLLMWithTimeout, extractJSON, validateOutputKeys, outputFormatter };
