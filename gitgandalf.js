process.stdin.setEncoding('utf8');

let input = '';

process.stdin.on('data', (e) => (input += e));
process.stdin.on('end', () => {
  try {
    if (input.length === 0) process.exit(1);
    process.stdout.write(input);
    process.exit(0);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
});
