# Git Gandalf Demo Output Examples

## Example 1: HIGH Risk - Auth Bypass (BLOCKED)

```bash
$ git add auth.js
$ git commit -m "Add auth logic"

🧙 Git Gandalf Review

  Risk: HIGH

  Issues:
  - Hardcoded backdoor debug bypass (HIGH - auth.js)

  Decision: BLOCK
⏱️  Analysis completed in 5.81s

# Commit is BLOCKED - exit code 1
```

---

## Example 2: LOW Risk - Dev Tooling (PASSED)

```bash
$ git add devLogger.js
$ git commit -m "Add debug logger"

🧙 Git Gandalf Review

  Risk: LOW

  Issues:


  Decision: PASS
⏱️  Analysis completed in 4.99s

# Commit proceeds - exit code 0
```

---

## Example 3: Binary Files (SKIPPED)

```bash
$ git add logo.png
$ git commit -m "Add logo"

Binary files detected. Skipping analysis.

# Commit proceeds - exit code 0
```

---

## Example 4: LLM Server Offline (WARNING)

```bash
$ git add app.js
$ git commit -m "Update app"

⚠️  Git Gandalf Warning

LLM server is not responding (timeout after 30s).
Proceeding without analysis for now.

To fix: Check that LM Studio is running
Test with: node healthcheck.js

# Commit proceeds with warning - exit code 0
```

---

## Example 5: Health Check Success

```bash
$ npm run health

🔍 Checking Git Gandalf setup...

✅ LLM server is running at http://127.0.0.1:1234
✅ Model "qwen/qwen3-4b-2507" is loaded

🎉 Git Gandalf is ready to use!
```

---

## Example 6: Health Check Failure

```bash
$ npm run health

🔍 Checking Git Gandalf setup...

❌ Cannot reach LLM server at http://127.0.0.1:1234

Make sure LM Studio is running with a local server enabled.

Steps to fix:
  1. Open LM Studio
  2. Load the model: qwen/qwen3-4b-2507
  3. Start the local server (default port 1234)
```
