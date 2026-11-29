# SQE Assignment 3 · Testing a to-do list

This project tests Docker's existing Getting Started to-do app. The browser and JSON API both work on the same SQLite records. The exercise covers adding, reading, completing, reopening and removing an item. The ZIP contains the app and its browser libraries.

## Start the classroom demo on Ubuntu

1. Extract the classroom ZIP in Files. Open the folder containing **start.sh**, right-click a blank area and select **Open in Terminal**.
2. Run `bash start.sh`. Wait for **Listening on port 3000**. Keep that terminal open.
3. Open **http://127.0.0.1:3000** in Firefox or Chrome. Enter **Submit SQE**, click **Add Item**, tick the checkbox, refresh, untick it and click the bin.
4. Open a second terminal in the same folder. Run `bash run-tests.sh api` for a quick live result: 7 requests, 14 assertions. Run `bash run-tests.sh whitebox` for the two code paths.
5. Open the report at the defect page. Try adding an empty title, then three spaces. Remove the resulting blank row after the demonstration.
6. Press **Ctrl+C** in the first terminal when finished. Classroom data stays in `.data/classroom.db`. Each automated suite uses a separate temporary database.

The **classroom ZIP** includes Node.js 24.12.0, SQLite support and Newman for x86-64 Linux. No Docker, editor extension, VS Code account or npm setup is needed to launch it on a compatible Ubuntu machine. The first start unpacks the runtime. The **submission ZIP** and GitHub checkout use the normal source setup below.

## From source or another platform

On Linux, macOS or WSL, install Node.js 24 and its npm first. In the project folder run:

```bash
bash scripts/install.sh
bash start.sh
```

The installer uses the pinned upstream archive for missing browser libraries and the two npm lockfiles for dependencies. The first install needs internet. On WSL, run the browser UI suite inside a Linux environment with its own supported browser, or use the saved screenshots for the presentation.

## Repeat the tests

| Command | What to expect |
|---|---|
| `bash run-tests.sh api` | Runs the exported collection with Postman's Newman CLI. The malformed JSON case expects HTTP 400. |
| `bash run-tests.sh whitebox` | Closes an open SQLite connection, then attempts a second close. Both expected outcomes pass. |
| `bash run-tests.sh ui` | Runs all 12 browser cases with JavaScript Selenium. TC11 reproduces a validation defect, so the runner intentionally returns exit status 1 on this version. |
| `BROWSER=firefox SHOW_BROWSER=1 bash run-tests.sh ui` | Displays a Firefox run. The default browser is Chrome; `SHOW_BROWSER=1 bash run-tests.sh ui` shows a Chrome run. |
| `bash run-tests.sh load` | Runs the same GET /items plan at 5 and 20 users, in that order. Requires Java, JMeter 5.6.3, Python 3 and curl. |

UI reruns need an installed browser and corresponding driver. Selenium Manager can obtain the driver on the first online run. A matching Chrome/ChromeDriver pair can also be supplied through `CHROME_BINARY` and `CHROMEDRIVER`. Rehearse one live command before class. The browser app, report and saved evidence are usable independently of Selenium/JMeter installation.

For JMeter, unpack the Apache JMeter 5.6.3 binary distribution, then run `JMETER_BIN="$HOME/Downloads/apache-jmeter-5.6.3/bin/jmeter" bash run-tests.sh load` (adjust the path to match your download). For the Postman desktop GUI, start the classroom app, import `postman/Todo.postman_collection.json`, open the collection and choose **Run collection → Run** with all seven requests in order. The default collection URL is localhost port 3000. If your classroom port changes, edit the collection's **base** variable. The JMX also opens in JMeter's File → Open. Its GUI defaults are five users and port 3000.

Each command prints a new output directory under `reruns/`. The captured assignment run remains in `evidence/`. JTL files are CSV with headers. If the GitHub checkout displays .jtl.gz files, use `gzip -dk evidence/load/*.jtl.gz` to extract them.

## If something gets stuck

| Symptom | Shortest fix |
|---|---|
| Terminal says it cannot find start.sh | Open the extracted folder containing start.sh, then open the terminal there. Type `ls start.sh` to check. |
| Port 3000 is already in use | Run `PORT=3100 bash start.sh` and open http://127.0.0.1:3100. |
| The terminal stays on “Listening” | Leave it running. Switch to the browser. |
| Startup asks for Node, or a native module cannot load | Check `uname -sm`. The bundled runtime targets Linux x86_64. For another platform use the source setup above. A current Ubuntu x86-64 installation is recommended for the classroom bundle. |
| Selenium cannot start a browser/Selenium Manager | Use the browser you installed, run once online, or specify matching Chrome and ChromeDriver paths. For class use the live app plus the screenshots/logs under evidence/ui. |
| UI runner says 1 failed | Inspect its ID. TC11 is the documented whitespace defect. Any other failure needs investigation. |
| The numbers on my laptop differ | Keep the thread counts, timer, endpoint and data fixed. Compare the two measurements from your own run. |

## Artifacts and collaboration

- `tests/selenium.js` and `evidence/ui/` — 12 black-box cases, browser screenshots, observed results and a log.
- `tests/whitebox.js` and `evidence/whitebox/` — two source-level checks for SQLite teardown.
- `postman/` and `evidence/api/` — exported collection and real Newman JSON/log.
- `jmeter/` and `evidence/load/` — JMX, raw samples and comparison CSV.
- `report/` — testing report. The privately distributed submission copy includes student roll numbers.
- `CLASSROOM.md` — presentation script and viva practice.

Repository: https://github.com/Sohaibverse/sqe-demo · Feature branch: testing/todo-workflow. Each group member must make a real contribution from their own account. A useful second contribution is to reproduce TC11 on a second machine and add the OS/browser, observed behavior and your own screenshot or test note through a PR.

Upstream source: https://github.com/docker/getting-started-app/tree/6b025fc53bc7b9bef435d6b09bcd1da5a871c9cc (MIT declared in upstream package.json). The supplied copy changes the server binding/port for isolated local test runs, uses a local font for offline presentation and allows the SQLite install script in npm. Feature logic and the function tested in the white-box section come from upstream.

## Second-member verification

Run `bash verify-title.sh` on your machine. It sends a title of three spaces to an isolated local API, restarts the server with the same SQLite file and checks the returned ID and title. The command prints the path of a generated `verification.md`. An initial run is in `evidence/follow-up/`. Zaim07 can upload the fresh note from his own run with one sentence about what he observed, then submit it in his own pull request.
