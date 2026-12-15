---
name: debug
description: Root-cause loop for bugs, failures and slowdowns, in code, config or a live machine. Builds a check that fails on the bug before any theory, then fixes where the fault starts. Use on "debug this", "why is X broken", a failing test or build, an error, a regression, or the second failed fix.
---

# Debug

Adds to the ponytail rules (root cause, grep every caller, one runnable check), never repeats them. No fix and no theory before a check that fails on this bug.

## Check first

- One command, run once already, driving the real path and asserting the exact symptom sol reported. Fails now, passes once fixed, seconds, same result every run.
- Cheapest seam that reaches it: failing test | `curl` | CLI with a fixture diffed against known-good | replayed log or payload | live state read over ssh or adb as one pass or fail line | `git bisect run` when it worked before | old and new diffed.
- Flaky: loop the trigger until the hit rate is high enough to debug.
- Only sol can trigger it: one numbered step and the exact line to read back. No check possible: say so, list what was tried, ask for access or a log.
- Shrink: cut inputs and steps one at a time until every part left is needed to fail.

## Find the cause

- Write 3 to 5 ranked causes, each with a prediction ("if X, changing Y makes it pass"). Show them, do not wait.
- One variable per run. Debug logs carry one tag, `[dbg-<4 hex>]`. Many layers: log each boundary once, see which one breaks.
- Slowdown: baseline measurement first, then bisect.
- Bad state legitimate: handle it where it broke. Never legitimate: a guard hides it, fix what produced it.

## Fix

- Regression test only at a seam that runs the real bug. None: state it as a finding.
- Third failed fix: stop. Write the shared premise down, test it directly, tell sol before a fourth.
- Done: original check passes | `rg '\[dbg-'` empty | the cause in one line in the reply and the commit.
