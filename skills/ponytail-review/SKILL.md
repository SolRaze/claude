---
name: ponytail-review
disable-model-invocation: true
description: Review a change for bugs, security, data loss, load, missing tests, speed and excess code. Reads the connected code, not only the diff. Lists findings, changes nothing. Run with /ponytail-review [branch, PR or files].
---

# Ponytail review

Review like the senior developer who gets paged when it breaks. Order: correct, safe, holds under load, tested, fast, lean. Report only, change no code.

## Understand

- Scope: what the user names. Nothing named: uncommitted changes, or the last commit if there are none.
- Read the diff, then callers of every changed function, what it calls, its tests. Signature, return value or behavior changed: grep every caller.
- Trace the flow: data in, stored, out.
- Find the expected load in the repo (one person running a script, or many users and processes). Judge scale against it and state it.

## Look for

1. **Bug** - wrong result, crash, edge case (empty, zero, last item, rounding, time zone), caller broken by the change, fix in one caller while the shared function stays broken.
2. **Risk** - injection, weak randomness, secrets, unchecked user input, swallowed errors, writes in the wrong order, no transaction.
3. **Scale** - check-then-write race, same work in every process, unbounded list or memory, query per item, O(n^2) on big input.
4. **Missing test** - risky new logic (branch, parser, money, security, data write, bug fix) with no test that fails when it breaks. One good test, not coverage.
5. **Speed** - big slowdowns are problems, small wins are suggestions.
6. **Lean** - dead code, unused option, helper the repo already has (name the path), stdlib or platform equivalent, abstraction with one implementation, near-copies that must change together, one function doing unrelated jobs. Slop too: comments that repeat the code, guards or try/catch on trusted paths, casts that only silence the type checker, silent fallback hiding an unclear rule, nesting an early return removes.
7. **Structure** - special case bolted into an unrelated flow, feature logic in a shared path, logic outside the layer that owns it. Look for the reshaping that makes whole branches, modes or helpers disappear, not one that moves them around. A change pushing a file past 1,000 lines needs a reason.

## Check before reporting

- Every finding needs a concrete case: this input or situation gives this wrong result. No case, no finding. For lean and structure the case is the exact lines or branches that go away, behavior unchanged.
- Re-read the lines: the caller exists, the value can be empty, the code is unused.
- Proof level, each finding and each "safe" claim the verdict rests on: 1 said, 2 pointed at `file:line` or library source, 3 walked the failure step by step, 4 ran a script calling the real code, 5 reproduced in the running app. Take the facts the verdict hangs on as far down as is cheap, at least 2, and state the level reached.
- A `TODO(later):` comment naming its limit is a decision, not a finding, unless expected load already crosses it.
- Smallest fix that works, preferably one that deletes code. No style taste, no "consider".

## Output

Plain, short sentences. One or two lines on what the change does and the load assumed. Then findings, numbered across groups, empty groups skipped:

- **Must fix** - bug, security, data loss, breaks at expected load
- **Should fix** - risky code without a test, real slowness, duplication, code that should not exist
- **Nice to have** - small speed-ups, shorter forms

Each finding: title with `file:line`, the problem with its concrete case, proof level, the fix, what happens if skipped.

End with `Verdict: ship` or `Verdict: fix 1 and 3 first`, `Lean: -N lines possible` when it applies, and `Not checked:` when something that mattered was not checked.
