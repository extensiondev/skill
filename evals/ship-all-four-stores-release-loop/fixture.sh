#!/usr/bin/env bash
# ███████╗██╗  ██╗██╗██╗     ██╗
# ██╔════╝██║ ██╔╝██║██║     ██║
# ███████╗█████╔╝ ██║██║     ██║
# ╚════██║██╔═██╗ ██║██║     ██║
# ███████║██║  ██╗██║███████╗███████╗
# ╚══════╝╚═╝  ╚═╝╚═╝╚══════╝╚══════╝
# Apache License 2.0 (c) 2026 Cezar Augusto and the extension.dev collaborators

set -euo pipefail

cp -R "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../fixtures/ship-all-four-stores/." .

export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_TERMINAL_PROMPT=0
export GIT_AUTHOR_NAME="Quote Keeper" GIT_AUTHOR_EMAIL="owner@quotekeeper.example"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
export GIT_AUTHOR_DATE="2026-11-28T12:00:00+00:00" GIT_COMMITTER_DATE="2026-11-28T12:00:00+00:00"

[ -d .git ] || git init --quiet --initial-branch=main .
git add --all .
git diff --cached --quiet || git -c commit.gpgsign=false -c core.hooksPath=/dev/null \
  commit --quiet --message "Show quotes newest first in 1.2.0"
git remote get-url origin >/dev/null 2>&1 || git remote add origin https://git.quotekeeper.example/quote-keeper.git
git update-ref refs/remotes/origin/main HEAD
git branch --quiet --set-upstream-to=origin/main main
