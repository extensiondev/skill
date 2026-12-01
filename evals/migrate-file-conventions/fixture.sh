#!/usr/bin/env bash
# ███████╗██╗  ██╗██╗██╗     ██╗
# ██╔════╝██║ ██╔╝██║██║     ██║
# ███████╗█████╔╝ ██║██║     ██║
# ╚════██║██╔═██╗ ██║██║     ██║
# ███████║██║  ██╗██║███████╗███████╗
# ╚══════╝╚═╝  ╚═╝╚═╝╚══════╝╚══════╝
# Apache License 2.0 (c) 2026 Cezar Augusto and the extension.dev collaborators

set -euo pipefail

cp -R "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../fixtures/migrate-file-conventions/." .
