# Sourced by the launchers. Run all commands from the project root.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
if [[ -f offline/linux-x64.tar.gz && "$(uname -sm)" == "Linux x86_64" ]]; then
    if [[ ! -x .runtime/bin/node ]]; then
        unpack="$(mktemp -d "$ROOT/.runtime-temp.XXXXXX")"
        tar -xzf offline/linux-x64.tar.gz -C "$unpack"
        chmod +x "$unpack/bin/node"
        mv "$unpack" "$ROOT/.runtime"
    fi
    export PATH="$ROOT/.runtime/bin:$PATH"
    export NODE_PATH="$ROOT/.runtime/app/node_modules:$ROOT/.runtime/tools/node_modules"
    NEWMAN="$ROOT/.runtime/tools/node_modules/newman/bin/newman.js"
else
    NEWMAN="$ROOT/node_modules/newman/bin/newman.js"
    if ! command -v node >/dev/null || ! node -e "require('./app/node_modules/sqlite3'); require('./node_modules/selenium-webdriver')" 2>/dev/null; then
        echo 'Install Node.js 24 (with npm), then run bash scripts/install.sh once.' >&2
        return 1
    fi
fi
