#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bash scripts/vendor.sh
npm ci --prefix app --omit=dev
npm ci
