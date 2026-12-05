#!/bin/bash
# PreToolUse(Bash, T3 PR and issue write tools): deny anything that would put an AI trace on a git remote.
#   git commit / tag / notes, gh pr|issue|release|repo|gist|api  -> scan the command text and every file it takes the message from
#   curl / wget to api.github.com with a method, body or upload     -> the same scan
#   git commit / push with core.hooksPath not holding the git hooks -> denied, the git-side layer is down
#   git push, gh repo create --push                              -> scan every outgoing commit's message and author
#   mcp__t3-code__ PR, issue and comment writes                  -> scan every text field; pull_request_create also pushes, so outgoing commits too
#                                                                   (tool list: the matcher in ~/.claude/settings.json)
# The rule itself is in ~/.claude/CLAUDE.md, "Git attribution".
# Verify: ~/.claude/hooks/no-ai-trace.sh --selftest
JQ=/usr/bin/jq; [ -x $JQ ] || JQ=/opt/homebrew/bin/jq

# `claude` preceded by `.`, `/` or a word char, or followed by `-`, a word char or `.ext`, is a path or
# identifier (~/.claude, claude.sh), not a mention. Product and model names are mentions in any position.
TRACE='co-authored-by:[[:space:]]*((github|google|openai|anthropic|sourcegraph|jetbrains|amazon|aws)[[:space:]]+)?[^[:space:]<]*(claude|anthropic|openai|chatgpt|gpt|copilot|codex|gemini|cursor|devin|aider|amp|windsurf|codeium|cascade|jules|grok|kiro|cline|roo|tabnine|qodo|cody|lovable|replit|opencode|kimi|qwen|deepseek|mistral|junie|augment)[^[:space:]<]*([[:space:]]+(agent|ai|bot|assistant|code|cli))?[[:space:]]*(<|$)|co-authored-by:[^>]*@([^>@[:space:]]*\.)?(anthropic\.com|openai\.com|cursor\.(com|sh)|ampcode\.com|devin\.ai|cognition\.ai|codeium\.com|windsurf\.com|aider\.chat|x\.ai|mistral\.ai|deepseek\.com|tabnine\.com|replit\.com|lovable\.dev)[[:space:]]*>|generated with|noreply@anthropic|anthropic|claude-(code|opus|sonnet|haiku|fable|mythos|[0-9])|claude\.(ai|com)\b|(^|[^./[:alnum:]_-])claude(\.?$|\.[^[:alnum:]]|[^[:alnum:]_.-])'

# Command boundary: line start or any char that cannot continue a word, so `sh -c 'git ...'`,
# `$(git ...)` and `/usr/bin/git` match while `.git` and `legit` do not.
B='(^|[^[:alnum:]_.-])'
# Global options may sit between the program and its subcommand (git -c a=b --no-pager commit, gh -R o/r pr).
MSG="${B}git\s+([^;&|]*\s)?(commit|tag|notes)\b|${B}gh\s+([^;&|]*\s)?(pr|issue|release|repo|gist|api)\b|${B}(curl|wget)\s[^;&|]*(api|uploads)\.github\.com"
PUSH="${B}git\s+([^;&|]*\s)?push\b|${B}gh\s+repo\s+[^;&|]*--push\b"

hit() { grep -qiE "$TRACE"; }

deny() {
  $JQ -n --arg r "$1" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}' ||
    { echo "$1" >&2; exit 2; }
  exit 0
}

# Directories the command may act in: every `cd` and `-C` target, then the hook cwd.
dirs_of() {
  { grep -oE -- "(${B}cd\s+|\s-C\s*)(\"[^\"]+\"|'[^']+'|[^ ;&|)]+)" <<<"$1" |
      sed -E "s/^.?cd[[:space:]]+//; s/^[[:space:]]-C[[:space:]]*//; s/[\"']//g"; echo "$2"; } |
    while IFS= read -r d; do d=${d/#\~/$HOME}; d=${d/#\$HOME/$HOME}; [[ $d == /* ]] || d="$2/$d"; echo "$d"; done
}

check() {
  local cmd=$1 cwd=$2
  # Second layer: hooks/git/run under core.hooksPath checks the final message and every pushed
  # commit inside git itself. When that path stops holding it, no hook runs in any repo, the
  # repos' own included, and nothing says so.
  if grep -qE "${B}git\s+([^;&|]*\s)?(commit|push)\b" <<<"$cmd"; then
    local hp; hp=$(git config --global --type=path core.hooksPath 2>/dev/null)
    [ -x "$hp/commit-msg" ] && [ -x "$hp/pre-push" ] ||
      deny "Global git hooks are unreachable: core.hooksPath is '${hp:-unset}'. They hold the git-side trace check and chain every repo's own hooks. Restore it: git config --global core.hooksPath '~/.claude/hooks/git'"
  fi
  # Read-only forms carry no message; drop them so text beside them (| rg claude) is not scanned.
  # gh api is read-only only when the whole command has no method, field or input flag.
  local scan; scan=$(sed -E "s/${B}gh[[:space:]]+(pr|issue|release|repo|gist)[[:space:]]+(view|list|status|checks|diff)([[:space:]][^;&|\$\`(]*)?/\1/g; s/${B}git[[:space:]]+tag[[:space:]]+(-l|--list)([[:space:]][^;&|\$\`(]*)?/\1/g" <<<"$cmd")
  grep -qE -- '(^|\s)(-X|-f|-F|--method|--field|--raw-field|--input)' <<<"$cmd" ||
    scan=$(sed -E "s/${B}gh[[:space:]]+api([[:space:]][^;&|\$\`(]*)?/\1/g" <<<"$scan")
  # curl and wget likewise: a plain GET of the GitHub API is read-only.
  grep -qE -- '(^|\s)(--request|--data[a-z-]*|--json|--upload-file|--form|--post-data|--post-file|--body-data|--body-file|--method)([ =]|$)|(^|\s)-[[:alpha:]]*[XdTF]([^[:alpha:]]|$)' <<<"$cmd" ||
    scan=$(sed -E "s/${B}(curl|wget)[[:space:]][^;&|]*github\.com[^;&|\$\`(]*/\1/g" <<<"$scan")
  # Message-bearing commands: the message is somewhere in the command text or in a file it names.
  if grep -qE "$MSG" <<<"$scan"; then
    # Ignore paths in the scan: strip tokens containing '/' or starting with '.'.
    local text; text=$(tr ' \t' '\n\n' <<<"$scan" | grep -vE '/|^\.' | tr '\n' ' ')
    hit <<<"$text" && deny "AI trace in commit/tag/PR text. CLAUDE.md: nothing that reaches a remote may name Claude, Anthropic or an AI tool, and no Co-Authored-By / Generated-with trailer. Rewrite the message."
    # A token with a slash was dropped above as a path. A URL or address is the slash token that is a mention.
    grep -qiE 'claude\.(ai|com)|anthropic\.com|@anthropic' <<<"$scan" && deny "AI trace in commit/tag/PR text: a Claude or Anthropic URL or address. Rewrite the message."
    # Message files: -F / --file / --body-file / --notes-file / --input targets, key=@file fields, $(cat file),
    # curl -d @file and -T file.
    # One named inside the message command itself must be readable here, or the command is denied.
    local raw f d p strict segs; segs=$(grep -oE "($MSG)[^;&|]*" <<<"$scan")
    while IFS= read -r raw; do
      f=$(sed -E 's/^[[:space:]]*(-[[:alpha:]]*F|-d|-T|--[a-z-]+|\$\((cat|<))[ =]*//; s/\)$//' <<<"$raw"); f=${f//[\"\']/}
      case $f in ''|'<'*) continue ;; @*) f=${f#@} ;; *=@*) f=${f##*=@} ;; *=*) continue ;; esac
      strict=; grep -qF -- "$raw" <<<"$segs" && strict=1
      if [ "$f" = - ]; then
        [ -n "$strict" ] && [[ $cmd != *'<<'* ]] && deny "Message is piped in on stdin, where this guard cannot read it. Pass the file by path, or use a heredoc."
        continue
      fi
      f=${f/#\~/$HOME}; p=
      if [[ $f == /* ]]; then [ -f "$f" ] && p=$f
      else while IFS= read -r d; do [ -f "$d/$f" ] && { p="$d/$f"; break; }; done < <(dirs_of "$cmd" "$cwd"); fi
      if [ -n "$p" ]; then hit <"$p" && deny "AI trace in message file $p. Rewrite it."
      elif [ -n "$strict" ]; then deny "Message file '$f' is not readable by this guard, so its text cannot be checked. Name it by a literal absolute path."; fi
    done < <(grep -oE -- '(^|\s)-[[:alpha:]]*F[ =]*[^ ;&|]+|--(file|body-file|notes-file|input)[ =]+[^ ;&|]+|\$\((cat|<)\s*[^)|;&]+\)|(^|\s)(-d|--data|--data-binary|--data-raw|--json)[ =]+@[^ ;&|]+|(^|\s)(-T|--upload-file)[ =]+[^ ;&|]+' <<<"$scan")
  fi
  # Push: everything outgoing must already be clean, in every repo the command names (cwd when it names none).
  if grep -qE "$PUSH" <<<"$cmd"; then
    local repo out h any=
    while IFS= read -r repo; do
      git -C "$repo" rev-parse --git-dir >/dev/null 2>&1 || continue
      [ -n "$any" ] && [ "$repo" = "$cwd" ] && continue
      any=1; h=HEAD; git -C "$repo" rev-parse -q --verify HEAD >/dev/null 2>&1 || h=
      out=$(git -C "$repo" log $h --branches --tags --not --remotes --format='%an <%ae>%n%cn <%ce>%n%B' 2>/dev/null)
      [ -n "$out" ] && hit <<<"$out" && deny "Outgoing commits in $repo carry an AI trace (message, author or committer). Strip it from unpushed history before pushing: git log HEAD --branches --not --remotes --format='%h %an%n%B' | grep -iE 'co-authored|generated with|claude|anthropic'"
    done < <(dirs_of "$cmd" "$cwd")
  fi
  return 0
}

# T3 tool call: $1 tool name, $2 hook input JSON, $3 cwd. url, repository, projectId and key say where, not what.
check_mcp() {
  local text; text=$($JQ -r '.tool_input | del(.url, .repository, .projectId, .key) | .. | strings' <<<"$2") ||
    deny "T3 tool input is unreadable, so its text cannot be checked."
  hit <<<"$text" && deny "AI trace in PR/issue/comment text. CLAUDE.md: nothing that reaches a remote may name Claude, Anthropic or an AI tool. Rewrite it."
  [ "$1" = mcp__t3-code__pull_request_create ] && check 'git push' "$3"
  return 0
}

if [ "$1" = --selftest ]; then
  T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; export HOME="$T/home"
  mkdir -p "$T/home" "$T/sub" "$T/a b" "$T/hooks"
  # Global git config is isolated as well as HOME: with XDG_CONFIG_HOME exported, a fake HOME
  # alone still reads and writes the real ~/.config/git/config.
  export XDG_CONFIG_HOME="$T/home/.config" GIT_CONFIG_GLOBAL="$T/home/.gitconfig"
  printf '#!/bin/sh\n' | tee "$T/hooks/commit-msg" "$T/hooks/pre-push" >/dev/null; chmod +x "$T/hooks"/*
  git config --global core.hooksPath "$T/hooks"
  echo 'Reviewed with Claude.' | tee "$T/body.md" "$T/sub/sub.md" "$T/home/h.md" >/dev/null
  echo 'plain subject' >"$T/ok.txt"
  g() { git -C "$1" -c core.hooksPath=/dev/null -c user.name=sol -c user.email=s@x "${@:2}" >/dev/null 2>&1; }
  for r in dirty det clean; do git init -q "$T/$r"; g "$T/$r" commit --allow-empty -m "base one"; done
  g "$T/dirty" commit --allow-empty -m fix -m "Co-Authored-By: Claude <x@y>"
  g "$T/det" checkout --detach; g "$T/det" commit --allow-empty -m "generated with x"
  # t want command [cwd under $T]
  t() { local want=$1 out got=allow; out=$(check "$2" "$T${3:+/$3}"); [ -n "$out" ] && got=deny
        [ $got = $want ] && echo "ok   $want  ${2//$T/T}" || { echo "FAIL want $want got $got: $2"; fail=1; }; }
  t deny  'git commit -m "fix x" -m "Co-Authored-By: Claude <noreply@anthropic.com>"'
  t deny  'git commit -m "$(cat <<EOF
fix
🤖 Generated with Claude Code
EOF
)"'
  t deny  'gh pr create --title "x" --body "made with claude"'
  t allow 'git add ~/.claude/hooks/x.sh && git commit -m "hook fix"'
  t deny  'git -c core.editor=true commit -m "by claude"'
  t deny  'gh pr merge 1 --squash --body "by claude"'
  t deny  'gh pr review 1 --body "by claude"'
  t deny  'gh api repos/x/y/pulls -f body="by claude"'
  t deny  'git notes add -m "by claude"'
  t allow 'gh pr view 1'
  t allow 'git commit -m "claude.sh pill tick"'
  t allow 'git status'
  t allow 'echo claude'
  # command forms
  t deny  "sh -c 'git commit -m \"by claude\"'"
  t deny  '/usr/bin/git commit -m "by claude"'
  t deny  'git --no-pager commit -m "by claude"'
  t deny  "git -C \"$T/a b\" commit -m \"by claude\""
  t deny  'git commit --amend -m "by claude"'
  t deny  'gh -R o/r pr create --title x --body "by claude"'
  t deny  'gh repo edit --description "built with claude"'
  t deny  'gh gist create --desc "by claude" f.txt'
  # mention forms
  t deny  'git commit -m "written by Claude."'
  t deny  'git commit -m "made with claude-code"'
  t deny  'git commit -m "see claude.ai"'
  t allow 'git commit -m "claude-statusline.sh width"'
  # a URL is a mention even though it has a slash
  t deny  'git commit -m "see https://claude.ai/share/x"'
  t deny  'gh pr create --title x --body "notes at https://www.anthropic.com/news"'
  t allow 'git -C ~/Projects/Code/claude commit -m "skill sync"'
  # GitHub API by curl
  t deny  "curl -X POST https://api.github.com/repos/o/r/issues -d '{\"body\":\"by claude\"}'"
  t deny  'curl -sX POST https://api.github.com/repos/o/r/issues -d @body.md'
  t deny  'curl --request PATCH https://api.github.com/repos/o/r --data-binary @body.md'
  t allow 'curl -fsSL https://api.github.com/repos/o/r/issues | rg claude'
  t allow 'curl -fsSL https://example.com/x -o /tmp/x && rg claude /tmp/x'
  # message from a file
  t deny  'gh pr create --title x --body-file body.md'
  t deny  'gh release create v1 --notes-file body.md'
  t deny  'gh api repos/o/r/issues -F body=@body.md'
  t deny  'gh api repos/o/r/issues --input body.md'
  t deny  'git commit -F "body.md"'
  t deny  'git tag -a v1 -F body.md'
  t deny  'git commit -F ~/h.md'
  t deny  'git commit -aF body.md'
  t deny  'cd sub && git commit -F sub.md'
  t deny  "git -C $T commit -F body.md" clean
  t deny  'git commit -m "$(cat body.md)"'
  t deny  'gh pr create --title x --body "$(cat body.md)"'
  t deny  'gh pr create --title "a & b" -F body.md'
  t deny  'cat body.md | gh pr create --title x -F -'
  t deny  'git commit -F nosuch.txt'
  t deny  'git commit -F "$MSGFILE"'
  t allow 'git commit -F ok.txt'
  t allow 'git commit -F - <<EOF
plain subject
EOF'
  t allow 'gh api repos/o/r/issues -F per_page=100 -f state=open'
  t allow 'git commit -m "hook fix" && ls | grep -F x'
  # read-only forms beside bare text
  t allow 'gh api repos/o/r/contents | rg claude'
  t allow 'gh pr list --search claude'
  t allow 'gh pr view 1 --json body | rg -i claude'
  t allow 'git tag -l | rg claude'
  t deny  'gh api repos/o/r/issues --jq ".a | .b" -f body="by claude"'
  t deny  'gh pr view 1; gh pr comment 1 --body "by claude"'
  t deny  'gh pr view $(gh pr create --title x --body "by claude")'
  # push
  t deny  'git push' dirty
  t allow 'git push' clean
  t deny  "cd $T/dirty && git push"
  t deny  "cd $T/dirty && git push" clean
  t deny  "git -c a=b -C $T/dirty push" clean
  t deny  "git -C $T/dirty --no-pager push origin main" clean
  t allow "git -C $T/clean push" dirty
  t deny  'git push origin HEAD:main' det
  t deny  'git subtree push --prefix=x origin main' dirty
  t deny  'gh repo create x --source . --push' dirty
  t deny  'git push --mirror' dirty
  t deny  'git push origin main:refs/heads/other' dirty
  # git-side hooks unreachable
  git config --global core.hooksPath "$T/gone"
  t deny  'git commit -m "hook fix"'
  t deny  'git push' clean
  t allow 'git status'
  git config --global core.hooksPath "$T/hooks"
  # T3 tools, through the real entry point
  # m want tool input-json [cwd under $T]
  m() { local want=$1 out got=allow
        out=$($JQ -n --arg t "mcp__t3-code__$2" --argjson i "$3" --arg c "$T${4:+/$4}" '{tool_name:$t,tool_input:$i,cwd:$c}' | bash "$0")
        [ -n "$out" ] && got=deny
        [ $got = $want ] && echo "ok   $want  $2 $3" || { echo "FAIL want $want got $got: $2 $3"; fail=1; }; }
  m deny  pull_request_create '{"title":"fix","body":"made with claude"}' clean
  m deny  pull_request_create '{"title":"fix","body":"plain"}' dirty
  m allow pull_request_create '{"title":"fix","body":"plain"}' clean
  m deny  pull_request_update '{"number":1,"title":"by Claude"}'
  m allow pull_request_update '{"number":1,"title":"hook fix"}' dirty
  m deny  pull_request_respond '{"body":"see https://claude.ai/share/x"}'
  m deny  pull_request_review '{"verdict":"comment","comments":[{"path":"a.c","line":1,"body":"Generated with x"}]}'
  m deny  create_issue '{"title":"x","labels":["claude"]}'
  m deny  comment_on_issue '{"key":"1","body":"by claude"}'
  m allow comment_on_issue '{"url":"https://github.com/anthropics/claude-code/issues/1","body":"same here"}'
  printf '{"tool_name":"mcp__t3-code__create_issue","tool_input":{"title":"x' | bash "$0" 2>/dev/null
  [ $? = 2 ] && echo "ok   block bad JSON from a T3 tool" || { echo "FAIL bad JSON from a T3 tool not blocked"; fail=1; }
  # unreadable input: git, gh and T3 tools blocked, the rest allowed
  printf '{"tool_input":{"command":"git commit -m x' | bash "$0" 2>/dev/null
  [ $? = 2 ] && echo "ok   block bad JSON carrying git" || { echo "FAIL bad JSON carrying git not blocked"; fail=1; }
  printf '{"tool_input":{"command":"ls' | bash "$0" 2>/dev/null
  [ $? = 0 ] && echo "ok   allow bad JSON without git" || { echo "FAIL bad JSON without git blocked"; fail=1; }
  exit ${fail:-0}
fi

input=$(cat)
# No jq or unparseable input: the command cannot be inspected. Block git, gh and T3 tools (exit 2), let the rest through.
cmd=$($JQ -r '.tool_input.command // empty' <<<"$input" 2>/dev/null) || {
  grep -qE "${B}(git|gh)([^[:alnum:]_.-]|$)|mcp__t3-code__" <<<"$input" || exit 0
  echo "no-ai-trace: hook input unreadable (jq missing or bad JSON), so git, gh and T3 writes are blocked until it can be checked." >&2
  exit 2
}
cwd=$($JQ -r '.cwd // empty' <<<"$input"); [ -n "$cwd" ] || cwd=$PWD
tool=$($JQ -r '.tool_name // empty' <<<"$input")
case $tool in mcp__t3-code__*) check_mcp "$tool" "$input" "$cwd"; exit 0 ;; esac
[ -n "$cmd" ] && check "$cmd" "$cwd"
exit 0
