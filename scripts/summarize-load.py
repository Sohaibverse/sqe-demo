import csv
import sys
from pathlib import Path
from statistics import mean

folder = Path(sys.argv[1])
with (folder / "comparison.csv").open("w", newline="") as output:
    writer = csv.writer(output)
    writer.writerow(["users", "samples", "mean_ms", "requests_per_sec", "errors", "error_pct", "max_active_users"])
    for users in (5, 20):
        with (folder / f"users-{users}.jtl").open() as source:
            rows = list(csv.DictReader(source))
        if not rows:
            raise SystemExit(f"No samples at {users} users")
        start = min(int(row["timeStamp"]) for row in rows)
        end = max(int(row["timeStamp"]) + int(row["elapsed"]) for row in rows)
        errors = sum(row["success"].lower() != "true" for row in rows)
        result = [users, len(rows), round(mean(int(r["elapsed"]) for r in rows), 2),
                  round(len(rows) * 1000 / (end - start), 2), errors, round(100 * errors / len(rows), 2),
                  max(int(r["grpThreads"]) for r in rows)]
        writer.writerow(result)
        print(f"{users} users | {result[1]} samples | {result[2]} ms | {result[3]} req/s | {result[5]}% errors | {result[6]} peak threads")
