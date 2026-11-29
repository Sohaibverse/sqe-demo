#!/usr/bin/env bash
set -euo pipefail
port="$1"
out="$2"
jmeter="${JMETER_BIN:-jmeter}"
if ! command -v "$jmeter" >/dev/null; then
    echo 'Set JMETER_BIN to the full path of apache-jmeter-5.6.3/bin/jmeter (see README).'
    exit 2
fi
# Warm the same empty-list endpoint before each measured run.
for users in 5 20; do
    for i in {1..20}; do curl --noproxy '*' -fsS "http://127.0.0.1:$port/items" >/dev/null; done
    "$jmeter" -n -t jmeter/local-items.jmx -Jusers="$users" -Jport="$port" \
      -Jsampleresult.timestamp.start=true -Jjmeter.save.saveservice.output_format=csv \
      -Jjmeter.save.saveservice.timestamp_format=ms -Jjmeter.save.saveservice.thread_counts=true \
      -l "$out/users-$users.jtl" -j "$out/jmeter-$users.log"
done
python3 scripts/summarize-load.py "$out"
