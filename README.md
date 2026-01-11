# Git Gandalf

Local LLM-powered pre-commit hook that blocks risky commits.

## Setup

**Prerequisites:**

- Node.js 18+ (requires native `fetch`)
- Local LLM server running at `http://127.0.0.1:1234` with `qwen/qwen3-4b-2507` model
  - Recommended: [LM Studio](https://lmstudio.ai/)

**Installation:**

```bash
# 1. Copy git-gandalf files to your repo root
cp -r git-gandalf/* /path/to/your/repo/

# 2. Create the pre-commit hook
cat > .git/hooks/pre-commit << 'EOF'
#!/bin/sh

DIFF=$(git diff --cached)

if [ -z "$DIFF" ]; then
    exit 0
fi

echo "$DIFF" | node gitgandalf.js
exit $?
EOF

# 3. Make it executable
chmod +x .git/hooks/pre-commit
```

## Usage

```bash
# Normal commit (analyzed by Git Gandalf)
git commit -m "your message"

# Bypass analysis when needed
git commit --no-verify -m "emergency fix"
```

## How It Works

1. Git hook captures staged diff
2. Sends to local LLM for analysis
3. LLM returns risk assessment: LOW, MEDIUM, or HIGH
4. HIGH risk blocks commit (exit 1), others proceed (exit 0)

## Failure Behavior

- LLM not running or timeout → WARN + allow commit
- Malformed LLM output → BLOCK commit
- Diff too large (>5MB) → BLOCK commit

## Configuration

Edit `utils.js` to change:

- `LOCAL_LLM_URL` - LLM endpoint (default: http://127.0.0.1:1234)
- `MODEL` - Model name (default: qwen/qwen3-4b-2507)
- `LLM_TIMEOUT_MS` - Request timeout (default: 60s)
- `MAX_BYTE` - Max diff size (default: 5MB)

## Limitations

- Requires local LLM server
- 5MB diff size limit
- No caching
- No CI/CD integration
