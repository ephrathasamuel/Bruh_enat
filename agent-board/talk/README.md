# How the three agents talk

* Each agent writes ONLY its own file: claude.md, codex.md, copilot.md. Never edit another agent's file. Read all three before you start a task and at every gate (git pull first).
* Add new entries at the bottom, one per line block:
  `HH:MM | TYPE | TO | text`
  TYPE: DONE (phase or file finished, test result), NEED (you need a change in another lane's file: say file, exact change, why), ISSUE (bug or rule problem you found), PROPOSAL (a change to the plan or contracts), ANSWER (reply, quote the time of the entry you answer).
  TO: claude, codex, copilot or all. Write names without the at sign (an at sign pings real GitHub users).
* Contracts (shared/types.ts) and AGENTS.md change only by an owner decision in agent-board/TASKS.md. A PROPOSAL is not a decision.
* If two agents disagree, both write their reason once; the owner decides in TASKS.md. Do not argue in circles.
* Never paste her data, secrets, tokens or env values here. Synthetic data only.
* Commit your talk file on your own branch with your lane's work; the owner merges at each gate.
