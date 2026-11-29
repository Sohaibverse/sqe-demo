# Five-minute classroom demonstration

## Before the lecture

Extract the classroom ZIP on your Ubuntu laptop. Open the folder containing start.sh, right-click a blank area, choose **Open in Terminal**, then run `bash start.sh`. Keep that terminal open. Open http://127.0.0.1:3000 in Firefox. In a second terminal in the same folder, run `bash run-tests.sh api` once. Keep the report open at pages 4, 5 and 7. If there is no projector internet, the classroom ZIP includes everything used in this short demo on compatible x86-64 Ubuntu.

## What to show and say

| Time | Action | Say it in your own words |
|---|---|---|
| 0:00–0:30 | Show the to-do list | “We chose an existing app. Our work was to check whether a task can move through its whole life cycle and whether the browser and API agree.” |
| 0:30–1:15 | Add “Submit SQE”, tick it, refresh, untick and delete | “Open and completed are states. Refresh checks whether completion was actually saved.” |
| 1:15–2:00 | Leave the field empty. Next enter exactly three spaces and click Add Item | “Empty text disables Add. Three spaces enable it and leave a blank row. Our test rule requires a visible title. This is TC11.” |
| 2:00–2:40 | Show page 5 or run `bash run-tests.sh whitebox` | “This function closes a database connection. Closing it once succeeds. Closing it again produces an error. One decision gives two independent paths.” |
| 2:40–3:25 | Run `bash run-tests.sh api` | “The API created, read, updated and deleted a task. A deliberately incomplete JSON body returned 400. That negative test passes because rejection was expected.” |
| 3:25–4:15 | Show page 7, with both JMeter rows | “We changed the user count from 5 to 20. Throughput rose from about 48 to 191 requests per second. Average latency stayed close to two milliseconds, with zero observed errors.” |
| 4:15–5:00 | Show PR #1 and the result summary | “Eleven of twelve browser tests passed. We would fix whitespace validation and repeat TC11. The load result only describes this local list-reading test.” |

## Likely viva questions

- **What is a test scenario?** A goal such as “delete a task”. A case specifies an exact starting state, action and expected result, such as “delete a completed Draft and expect zero rows”.
- **What is equivalence partitioning?** Group similar inputs. A normal task title represents meaningful text; an empty string represents a separate class.
- **Where is the boundary?** For our minimum of one visible character, we tried empty input, A and AB. Spaces tested a different issue: length without visible content.
- **Why a decision table and a state diagram?** The table covers all four combinations of starting state and action. The diagram follows one item through multiple actions.
- **Why was TC11 a failure if the code allowed it?** Our stated usability criterion is that the title must contain a visible character. Three spaces created a row that users cannot identify.
- **How do you know Selenium waited?** The script waits until the expected row count or toggle label appears. It also compares the browser result to stored data read through the API.
- **Why two white-box tests?** The database close callback has one if. The first close takes the success branch; closing the same connection twice exercises the error branch.
- **What is throughput?** Completed requests divided by the measured time window. Response time is how long a request takes. Error rate is the proportion of failed samples.
- **What did each member do?** Describe your actual work. A useful job for Zaim is to reproduce TC11 on his own machine and commit a short verification note through his own account.

## Complete the GitHub collaboration mark

1. Sohaib: open the repository's Settings → Collaborators and give Zaim access using his GitHub username **Zaim07**, or have him fork the public repository.
2. Zaim: run `bash verify-title.sh` and reproduce TC11 in the browser. The command prints a path to a verification note containing the actual result from your machine. Open the working branch **testing/todo-workflow**, choose **Add file → Create new file**, and name it **collaboration/second-machine.md**. Copy the generated note and add your browser and one sentence describing what you saw.
3. Zaim: choose **Create a new branch for this commit and start a pull request**. Target **testing/todo-workflow** as the base. From a fork, use **compare across forks** to select your branch. Commit from your own account.
4. Sohaib: read the verification note, review and merge that contribution into the feature branch. Review PR #1 and merge it into main when the team is ready. The repository then shows both contributors and the PR history. Send the repository link with the submission.

Repository: https://github.com/Sohaibverse/sqe-demo
Pull request: https://github.com/Sohaibverse/sqe-demo/pull/1
