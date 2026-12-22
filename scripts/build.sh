#!/usr/bin/env bash
# Build index.html from content.json, then gate the build on the screenshot check.
# A blank or login-screen capture fails the build, so it can never ship.
set -euo pipefail
cd "$(dirname "$0")/.."
node -e "const r=require('./render.js');const fs=require('fs');fs.writeFileSync('index.html', r(JSON.parse(fs.readFileSync('content.json','utf8'))));"
echo "index.html rebuilt"
python3 scripts/check-images.py img
