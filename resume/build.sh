#!/bin/sh
# Rebuild public/resume.pdf from resume.html. Needs Google Chrome and the Lato font.
cd "$(dirname "$0")" || exit 1
profile=$(mktemp -d)
google-chrome --headless=new --user-data-dir="$profile" --no-pdf-header-footer --print-to-pdf=../public/resume.pdf "file://$PWD/resume.html"
rm -rf "$profile"
