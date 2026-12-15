#!/bin/bash
# PreToolUse(Bash): stop commands that cannot be taken back until a person says yes.
#   softwareupdate install, macOS installers             -> deny, the OS is never updated
#   sudo writing system paths, nvram writes, csrutil,
#   bless, kmutil, diskutil erase or partition            -> ask
#   rm -r of /, ~ or a top-level home folder              -> ask
#   git push --force without --force-with-lease           -> ask
# Read-only forms (nvram -p, csrutil status, diskutil list) pass.
# Verify: ~/.claude/hooks/one-way.sh --selftest
# shellcheck disable=SC2016  # single-quoted $ is regex and jq text, not shell
JQ=/usr/bin/jq; [ -x $JQ ] || JQ=/opt/homebrew/bin/jq

B='(^|[^[:alnum:]_.-])'
H='(~|\$HOME|\$\{HOME\}|/Users/[^/ ;&|]+)'

decide() {
  $JQ -n --arg d "$1" --arg r "$2" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:$d,permissionDecisionReason:$r}}'
  exit 0
}

check() {
  local c=$1
  grep -qE "${B}softwareupdate\b[^;&|]*(\s-[[:alpha:]]*[iar][[:alpha:]]*|--install|--all|--recommended|--fetch-full-installer)\b|${B}startosinstall\b|Install macOS[^;&|]*\.app" <<<"$c" &&
    decide deny "macOS is never updated here: the setup depends on the current build. Updating means brew update && brew upgrade only."
  grep -qE "${B}sudo\b[^;&|]*\s/(System|bin|sbin|usr/(bin|sbin|lib|libexec|share|standalone))(/|\s|$)" <<<"$c" &&
    decide ask "Root write to a system path. These are one-way on this Mac; confirm."
  grep -qE "${B}nvram\s+(-d|-c|-f|[^-;&|][^;&|]*=)" <<<"$c" &&
    decide ask "NVRAM write. One-way and can stop the Mac booting; confirm."
  grep -qE "${B}(csrutil\s+(enable|disable|clear|authenticated-root)|bless\s|kmutil\s+(install|load|create|configure-boot|trigger-panic-medic))" <<<"$c" &&
    decide ask "Boot or kernel security change. One-way; confirm."
  grep -qE "${B}diskutil\s+(erase[[:alnum:]]*|zeroDisk|secureErase|partitionDisk|resizeVolume|apfs\s+(delete|erase)[[:alnum:]]*|reformat)\b" <<<"$c" &&
    decide ask "Disk erase or repartition. Confirm the target."
  grep -qE "${B}rm\s+(-[[:alnum:]]*[rR][[:alnum:]]*\s+|--recursive\s+)(-[[:alnum:]-]+\s+)*['\"]?(/|${H}|${H}/[^/ ;&|'\"]+)/?['\"]?(\s|$|[;&|])" <<<"$c" &&
    decide ask "Recursive delete of the root, home, or a whole top-level home folder. Confirm."
  if grep -qE "${B}git\s+([^;&|]*\s)?push\b[^;&|]*(\s--force(\s|$|[;&|])|\s-[[:alnum:]]*f[[:alnum:]]*(\s|$)|\s\+[^ ;&|]+)" <<<"$c" &&
     ! grep -qE -- '--force-with-lease' <<<"$c"; then
    decide ask "Force push without --force-with-lease. Fetch first, then use --force-with-lease."
  fi
}

if [ "$1" = --selftest ]; then
  t() { local want=$1 got; got=$($JQ -n --arg c "$2" '{tool_name:"Bash",tool_input:{command:$c}}' | bash "$0" | $JQ -r '.hookSpecificOutput.permissionDecision // empty')
        got=${got:-allow}
        if [ "$got" = "$want" ]; then echo "ok   $want  $2"; else echo "FAIL want $want got $got: $2"; fail=1; fi; }
  t deny  'softwareupdate -ia'
  t deny  'sudo softwareupdate --install --all'
  t allow 'softwareupdate -l'
  t ask   'sudo rm /usr/bin/foo'
  t ask   'sudo cp x /System/Library/Extensions/'
  t allow 'sudo cp x /usr/local/bin/'
  t allow 'ls /System/Library'
  t ask   'sudo nvram boot-args="-v"'
  t ask   'nvram -d boot-args'
  t allow 'nvram -p'
  t ask   'csrutil disable'
  t allow 'csrutil status'
  t ask   'diskutil eraseDisk APFS x disk4'
  t allow 'diskutil list'
  t ask   'rm -rf ~'
  t ask   'rm -rf ~/Projects'
  t ask   'rm -rf "$HOME/Notes/"'
  t ask   'rm -rf /'
  t allow 'rm -rf ~/Projects/Code/tmp'
  t allow 'rm -rf /tmp/stacks.x'
  t allow 'rm -f ~/notes.txt'
  t ask   'git push --force origin main'
  t ask   'git push -f'
  t ask   'git push origin +main'
  t allow 'git push --force-with-lease origin main'
  t allow 'git push origin main'
  t allow 'git push -u origin main'
  exit "${fail:-0}"
fi

cmd=$($JQ -r '.tool_input.command // empty' 2>/dev/null) || exit 0
[ -n "$cmd" ] && check "$cmd"
exit 0
