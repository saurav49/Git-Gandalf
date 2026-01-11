#!/bin/sh

if [ ! -d ".git" ]; then
  echo "❌ Not a git repository"
  exit 1
fi

cat > .git/hooks/pre-commit << 'EOF'
#!/bin/sh

DIFF=$(git diff --cached)

if [ -z "$DIFF" ]; then
    exit 0
fi

echo "$DIFF" | node gitgandalf.js
exit $?
EOF

chmod +x .git/hooks/pre-commit

echo "✅ Git Gandalf pre-commit hook installed"
echo ""
echo "Test it with:"
echo "  git add auth.js"
echo "  git commit -m 'test'"
echo ""
echo "To verify LLM server is ready:"
echo "  node healthcheck.js"
