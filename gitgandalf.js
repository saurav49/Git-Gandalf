const MAX_BYTE = 5 * 1024 * 1024;

const LOCAL_LLM_URL = 'http://127.0.0.1:1234';
const MODEL = 'qwen3-4b-mlx';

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

process.stdin.on('end', () => {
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
  console.log({ text });
  const messages = [
    {
      role: 'system',
      content:
        'You are an expert chat assistant, which based on user input gives out an appropriate answer',
    },
    {
      role: 'user',
      content: text,
    },
  ];
  fetch(`${LOCAL_LLM_URL}/v1/chat/completions`, {
    method: 'POST',
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.7,
      stream: false,
    }),
  }).then((r) => console.log({ r }));

  let output = JSON.stringify({
    files_changed: filesChanged,
    files,
    lines_added: linesAdded,
    lines_removed: linesRemoved,
  });

  process.stdout.write(output);
  process.exit(0);
});
