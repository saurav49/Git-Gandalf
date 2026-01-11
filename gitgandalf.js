import {
  MAX_BYTE,
  LOCAL_LLM_URL,
  MODEL,
  LLM_TIMEOUT_MS,
  SYS_PROMPT_V1,
} from './utils.js';
import {
  callLLMWithTimeout,
  extractJSON,
  validateOutputKeys,
  outputFormatter,
} from './helper.js';

let totalBytes = 0;
let chunks = [];
let aborted = false;

process.stdin.on('data', (chunk) => {
  totalBytes += chunk.length;

  if (totalBytes > MAX_BYTE) {
    aborted = true;
    console.error('Diff is too large. Refusing to process.');
    process.exit(1);
  }

  chunks.push(chunk);
});

process.stdin.on('end', async () => {
  if (aborted) return;
  const buffer = Buffer.concat(chunks);

  let text;
  try {
    text = buffer.toString('utf8');
  } catch (e) {
    console.error('Cannot convert to string');
    process.exit(1);
  }
  const textArr = text.split('\n');
  let filesChanged = 0;
  const files = [];
  let linesAdded = 0;
  let linesRemoved = 0;
  textArr.forEach((t) => {
    if (t.startsWith('diff --git')) {
      filesChanged += 1;
      const parts = t.split(' ');
      const filePath = parts[3].replace('b/', '');
      files.push(filePath);
    }
    if (t.startsWith('-')) linesRemoved += 1;
    else if (t.startsWith('+')) linesAdded += 1;
  });
  text = text.replace(/\r\n/g, '\n');

  if (text.trim().length === 0) {
    console.log('No staged changes detected. Skipping analysis.');
    process.exit(0);
  }
  let stats = {
    files_changed: filesChanged,
    files,
    lines_added: linesAdded,
    lines_removed: linesRemoved,
  };
  const combinedInput = `
    CHANGE_METADATA:
    ${JSON.stringify(stats, null, 2)}

    GIT_DIFF:
    ${text}
    `;
  const messages = [
    {
      role: 'system',
      content: SYS_PROMPT_V1,
    },
    {
      role: 'user',
      content: combinedInput,
    },
  ];
  const data = await callLLMWithTimeout(
    `${LOCAL_LLM_URL}/v1/chat/completions`,
    {
      model: MODEL,
      messages,
      temperature: 0,
      max_tokens: -1,
      stream: false,
    },
    LLM_TIMEOUT_MS
  );
  if (!data.ok) {
    if (data?.reason === 'timeout') {
      console.warn('LLM timed out. Continuing commit without AI check.');
      process.exit(0);
    } else {
      console.warn('LLM Error', data?.error);
      process.exit(0);
    }
  }
  let parsed = '';
  if (
    data &&
    data?.data?.choices &&
    Array.isArray(data?.data?.choices) &&
    data?.data?.choices.length > 0 &&
    data?.data?.choices[0]?.message
  ) {
    const raw = data?.data?.choices?.[0]?.message?.content;
    if (raw.trim().length === 0) {
      console.log('All good');
      process.exit(0);
    }
    parsed = extractJSON(raw);
    if (!parsed) {
      console.warn('⚠️ Could not parse LLM JSON output. Raw output:');
      console.warn(raw);
      process.exit(0);
    }
  }
  parsed = validateOutputKeys(parsed);
  const formattedOutput = outputFormatter(parsed);
  process.stdout.write(formattedOutput);
  console.log({ parsed: data?.data?.choices?.[0]?.message?.content });
  if (parsed.risk === 'HIGH') {
    process.exit(1);
  } else {
    process.exit(0);
  }
});
