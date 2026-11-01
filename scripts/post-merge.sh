#!/bin/bash
set -euo pipefail
# Use the pnpm version pinned by packageManager in package.json.
pnpm install --frozen-lockfile
