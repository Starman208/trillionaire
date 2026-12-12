#!/bin/zsh
# =====================================================================
# tools/publish.sh — PUT THE LATEST VERSION OF THE GAME ONLINE
# ---------------------------------------------------------------------
# Run it from the project folder:
#     zsh tools/publish.sh "what changed"
# It saves every change as a git "commit" (a snapshot with a message)
# and uploads it ("push") to github.com/Starman208/trillionaire.
# GitHub Pages then rebuilds https://starman208.github.io/trillionaire/
# within a minute or two. On the iPhone: open the game, close it fully,
# open it again to load the new version.
#
# Remember: bump CACHE in sw.js when game files change, or phones keep
# the old copy (see CLAUDE.md).
# =====================================================================

cd "$(dirname "$0")/.." || exit 1
msg="${1:-Update the game}"

git add -A                                  # pick up every change (.gitignore decides what stays private)
if git diff --cached --quiet; then
  echo "Nothing new to publish."
else
  git commit -q -m "$msg" && echo "Saved: $msg"
fi
git push -q && echo "Uploaded. Live in 1-2 minutes at https://starman208.github.io/trillionaire/"
