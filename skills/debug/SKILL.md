---
name: debug
description: Root-cause loop for bugs, failures and slowdowns, in code, config or a live machine. Builds a check that fails on the bug before any theory, then fixes where the fault starts. Use on "debug this", "why is X broken", a failing test or build, an error, a regression, or the second failed fix.
---

# Debug

No fix before a check that fails on this bug. A guess that happens to work hides the cause and returns.

## 1. Build the check

One command, already run once, that drives the real path and asserts the exact symptom sol reported. It must fail now and pass once fixed. Then make it fast (seconds) and same result every run.

Ways in, cheapest first:
- failing test at the seam that reaches the bug
- `curl` against the running service | CLI with a fixture, diffed against known-good output
- replay a captured request, payload or log through the code alone
- live machine: read the state over ssh or adb, as a command that prints one pass or fail line
- `git bisect run` with the check, when it worked at a known commit or version
- same input through old and new, or two configs, diffed
- flaky: loop the trigger 100 times, raise the hit rate until it is debuggable

Only sol can trigger it (a button on a device, a print): give sol one numbered step and the exact line to read back. No check possible: say so, list what was tried, ask for access, a log or a recording. No theory without a check.

## 2. Reproduce, then shrink

- Same failure sol saw, not a nearby one. Capture the exact error string, value or timing.
- Cut inputs, config and steps one at a time, rerun after each. Done when every remaining part is needed to fail.

## 3. Find where it starts

- Read the whole error and stack. Check what changed: `git log`, `git diff`, upgrades, config, the live box against the repo.
- Find working code that does the same thing and list every difference.
- Bad value deep in the stack: trace back to where it was first wrong. Many layers: log what enters and leaves each boundary, one run, see which layer breaks.
- Write 3 to 5 ranked causes, each with a prediction: "if X, changing Y makes it pass". No prediction, drop it. Show the list, do not wait for an answer.
- Test one variable at a time. Debug logs carry one tag, `[dbg-<4 hex>]`, so one `rg` removes them all.
- Slowdown: measure a baseline first, then bisect. No log hunting.

## 4. Fix

- Is the bad state legitimate? Yes: handle it where it broke. No: a guard there hides it, fix what produced it.
- Fix the pattern: `rg` every place with the same fault, shared function over per-caller guards.
- Regression test before the fix, only at a seam that runs the real bug. No such seam: that is a finding, say so.
- Watch it fail, apply one fix, watch it pass, rerun the original unshrunk check.
- Fix failed: back to 3 with what it showed. Third failed fix: stop, the design or a shared premise is wrong. Write the premise down, test it directly, tell sol before a fourth.
- Deep dig to find the deciding fact: propose the cheap always-on signal that would have shown it at once.

## Done

- original check passes | regression test passes or missing seam stated
- `rg '\[dbg-'` empty | scratch files deleted
- the cause stated in one line in the reply and the commit
- truly external (network, hardware, upstream): say what was checked, add handling and a signal for next time
