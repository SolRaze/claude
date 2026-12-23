#!/bin/bash
# Caveman + ponytail rules, replacing the upstream plugins' hooks.
# Caveman lives in output-styles/caveman.md (outputStyle in settings.json), so
# the main session gets it in the system prompt on every request. Subagents run
# their own system prompt, so they get its body here.
#   modes.sh start     SessionStart: ponytail rules as context
#   modes.sh subagent  SubagentStart: caveman body + ponytail, as hookSpecificOutput JSON
#   modes.sh prompt    UserPromptSubmit: one-line drift guard
D="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
case "$1" in
  start)
    cat "$D/modes/ponytail.md" ;;
  subagent)
    { awk 'f>=2; /^---$/{f++}' "$D/output-styles/caveman.md"; cat "$D/modes/ponytail.md"; } \
      | jq -Rs '{hookSpecificOutput:{hookEventName:"SubagentStart",additionalContext:.}}' ;;
  prompt)
    echo "Caveman ultra + ponytail ultra apply unless the user turned them off this session. Final reply: max 40 words, report 80, 5 one-line bullets. A report shape defined by a skill has no cap." ;;
esac
