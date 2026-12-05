# claude-gadgets

English · [Tiếng Việt](docs/i18n/README.vi.md)

Mods (hot-reloadable plugins) for Claude Code. Each mod is a self-contained plugin under `mods/<name>/`.

## Mods

| Mod | What it does |
| --- | --- |
| `flight-deck` | Band above the prompt: input/output/cache-hit tokens, tool calls, started subagents and background tasks, model working time, session cost, lines changed by file tools and a styled prompt-cache countdown. The totals include each subagent. When the transcript of a subagent is on the screen, the band shows the numbers of that subagent and of the agents below it. Data survives resume. |
| `verdict-gate` | Auto mode: when the safety classifier gives no verdict for a tool call, a dialog asks you to run the call once, to run each such call for the session, or to refuse it. A call that the classifier judged unsafe stays denied. |
| `glyph-tide` | Claude Desktop and the mobile app: ripples like rings on water start at random points behind the conversation and show the code glyphs that they cross. |

## Toolchain

Bun, TypeScript 7 and Biome, every dependency pinned to an exact version (`bunfig.toml` sets `exact = true`).

```sh
bun install --frozen-lockfile
bun run check      # biome + tsc + claude plugin validate + claude plugin test
```

`tsc` needs the engine's typings in `mods/<name>/.claude-plugin/types/claude-code/index.d.ts`. Claude Code writes them when it loads a mod; to type-check before the first load, copy the file the `plugin-authoring` skill names (it is gitignored).

## Install

Type one line for each mod at the prompt of Claude Code in a terminal:

```text
/plugin install flight-deck --marketplace tunglt1810/claude-gadgets
/plugin install verdict-gate --marketplace tunglt1810/claude-gadgets
/plugin install glyph-tide --marketplace tunglt1810/claude-gadgets
```

1. Answer `y` to the question `Add marketplace?`. The first line asks it, and the next lines do not.
2. Select a scope and press Enter. The user scope installs the mod for each project.
3. Run `/reload-plugins`. If a mod does not show, start Claude Code again.

Claude Desktop does not have the `/plugin install` command in its Code tab. Install the mod from a terminal at the user scope, then start Claude Desktop again: the mod loads there too.

To get a new version, run `claude plugin marketplace update claude-gadgets`, then `claude plugin update flight-deck@claude-gadgets` in a terminal.

A mod is code that runs in Claude Code on your machine, with the access that Claude Code has. Read the source before you install it.

The mods are tested on Claude Code 2.1.299.

## Loading a mod from a clone

Use one source for a mod: the installed plugin or a directory, not the two together.

- CLI: `claude --plugin-dir mods/flight-deck` (hot reloads on save).
- Claude Desktop (Code tab): set `CLAUDE_CODE_PLUGIN_DIRS` to the absolute mod path in the `env` block of `~/.claude/settings.json`.

`flight-deck` option `cacheTtl` is `1h` (default) or `5m`. Set `5m` when your session uses the 5-minute prompt cache.

## Agents pane

`flight-deck` has a pane that shows the subagents of the session.

- Press `▸ Flight Deck` on the band, or run `/agent-log`, to open the pane. Do the same to close it.
- The band shows the number of subagents that the session started as `◆ agents N`.
- The pane lists the subagents as a tree. A child agent is below its parent.
- Press an agent to see its transcript. Press a tool call to see its input and its result.
- Each agent row has a detail row, open at first, and an expand button that hides or shows it. The detail row shows the model, the effort and the context length of the agent (`ctx 182.4k/1M 18%`). The color is green below 50%, yellow from 50% and red from 80%.
- The transcript screen shows the same context length below the title.
- An open agent row has two controls. `» message` opens a field: type a message and press Enter to send it to the agent. An agent that completed starts again. `■ stop` stops a running agent on its second press.
- The transcript screen has the two buttons in its toolbar, and in the bar that stays in view while it scrolls. `» message` opens the message field as the last row of the header, and the field stays in view below that bar while the transcript is scrolled.
- The pane shows an agent after it completes, after a new message starts it again, and after `--resume`.

Limits:

- An agent that started before the mod loaded is not in the list.
- In auto mode the engine does not send a message from the pane. The pane then shows the button `allow messages in auto mode`. Press it one time: the mod keeps your answer and sends the messages of the pane. A message that the model sends stays under the check of the engine. The answer is for all sessions. To take it back, delete `allowSend` from the store file of the mod (`plugins/store/flight-deck_*.json` in the configuration directory of Claude Code).
- `» message` puts the cursor in the message field only while the prompt of the session is empty. With text in the prompt, click the field.
- Each answer of an agent, and each stop, makes the main loop run one turn: the engine sends it a notification.
- The engine does not let a mod read the agents of a workflow run. The same is true for a teammate in its own terminal pane. The pane shows the refusal text of the engine.

## Context screen

The pane shows what fills the context window of the main loop.

- Below the dashboard, a block shows the context length (`ctx 226.9k/400k 57%`), a bar and three totals.
- The window is the compaction window: the count that you set with `/autocompact`, or the window of the model. Thus the numbers agree with the context window of Claude Desktop.
- The bar shows the messages, the system tools, the MCP tools and the skills each in a color, the rest of the content in grey, then the room that auto-compaction keeps and the free room.
- The first row also shows the growth of a turn, the tokens before auto-compaction (`140.1k to compact`) and the turns before it.
- The overhead is the content that each request carries before the conversation: the system prompt, the tools, the memory files and the skills.
- Press `context` to see each row of the window with its share (`window(%)`). Press a row with a `▸` mark to see its MCP servers, its memory files or its skills.
- `carry($)` is an estimate of what an overhead row cost in this session: its tokens, multiplied by the steps of the main loop and by the cache read price.
- `dead weight` lists the MCP servers that have loaded tools and that the session did not call.
- The screen opens with a full count, which sends one token-count request for each tool and each memory file. Press `recount` to count again.

Limits:

- The numbers are for the main loop. The engine gives no breakdown of the context of a subagent.
- A tool that loads on demand is not in the window. Its row (`deferred`) has no share.
- The context length of a subagent uses the auto-compact window of the subagent. The mod reads that window from `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, from `autoCompactWindow` in the settings files, from the agent file of the subagent, and from the agent type that a plugin registers while the mod is loaded. A window that the server sets or the agent file of a plugin is not visible to the mod: then the mod uses the window of the model. The mod reads an agent file one time in each session: a change to the file shows in the next session.
- From Claude Code 2.1.312, the `autoCompactWindow` of an agent file lowers the window of `CLAUDE_CODE_AUTO_COMPACT_WINDOW`. Before 2.1.312, the variable wins.

## Cache screen

A cache break is a step of the main loop that reads much less from the prompt cache than the step before it wrote or read. The API then writes the prompt again, at the cache write price.

- The band shows `✗` and the cause after a break.
- Press `cache` on the agents screen to see each break of the session.
- The causes: `compact` (a compaction), `history` (messages were removed), `model` (another model), `ttl` (the cache expired), `tools` (the tool list changed), `prompt` (the system prompt changed), `context` (an instruction file or the date changed), `unknown`.
- `rewritten` is the tokens that the API wrote again. `lost($)` is an estimate: their cost as cache writes less their cost as cache reads.
- The mod finds the breaks of the main loop only. A subagent has its own cache.

## Tools screen

- The `tools` row on the agents screen shows the number of tool calls and of tools.
- Press `tools` to see each tool with its calls and its share of all calls (`calls(%)`), the most calls first.
- The tools of an MCP server are one row (`mcp__figma`).
- A row with `▸` opens a tree of what its calls did: the tools of an MCP server, the agent types of `Agent`, the skills of `Skill`, and the commands of `Bash`.
- The tree of `Bash` shows the patterns of the commands: the command, and its subcommand for a tool such as `git` or `bun` (`git status`, `bun run`, `rg`). A call counts each command of a list or a pipe. `cd`, variable assignments, wrappers such as `sudo` or `rtk`, and the body of a heredoc are not counted. The mod keeps the patterns only, not the commands. After 100 patterns, a new one counts as `(other)`.
- The counts include the calls of each subagent.
- The pane shows a new count after the next step of the model.
- The mod counts calls, not cost. The engine gives a cost for each request and each model, not for each tool call.
- A session from an earlier version of the mod counted its calls, but not for each tool. The screen shows how many calls it cannot list.

## Tasks screen

The model makes a task list with `TaskCreate` and `TaskUpdate`. Claude Code shows the current list above the prompt (`ctrl+t` hides or shows it), and clears it when the model completes all its tasks. The tasks screen keeps each list of the session.

- The `tasks` row on the agents screen shows the completed and the total tasks of the current list.
- Press `tasks` to see each list, the newest first. The title of a list is the first line of the prompt that you typed before it, cut to 80 characters.
- Each task shows its subject, its description, its start time and its duration. The duration of a running task increases each second.
- The current list is open. A stopped list is one row with its count, its times and its title. Press the row to open or close it.
- `/clear` starts a new session with no lists. A resumed session keeps its lists.
- The mod does not see the time of a task that the model made before the mod loaded. The screen shows `—` for it.

## Background screen

- The `background` row on the agents screen shows how many shell commands run in the background and how many ended. The row shows after the first such command.
- Press `background` to see a row for each command: its state, the command, its time, and its newest line of output. The running commands are first. The newest lines change each second while a command runs.
- Press a command to see its screen, with the last 40 lines of its output. `← background` goes back to the list.
- A command that the engine moves to the background (a timeout, or a message that arrived while it ran) shows too.
- The screen shows `Bash` commands only. A `Monitor` task does not show.
- The mod reads the end of the output file of the command with `tail`. Escape codes do not show. A line that a carriage return rewrote shows its last state.

## No-verdict question

`verdict-gate` is for auto mode. Load it with `claude --plugin-dir mods/verdict-gate`.

When the safety classifier gives no verdict for a tool call, the engine denies the call. The mod then shows a question with the `No verdict` chip and the whole input of the call as JSON. On a desktop, the input is in a pane that you can scroll, and the question beside it is short. The pane closes when you answer, or with `Close` or Escape. A character that is not printable ASCII shows as its code point (`\u{202e}`).

| Answer | Result |
| --- | --- |
| `Run once` | The call runs in the same turn. |
| `Do not ask again: <rule>` | The call runs. For this session, a later call with the same rule and no verdict runs with no question, and a toast names the rule. |
| `Do not run` | The denial stays, and the model gets an instruction not to issue the call again. |

A rule is a tool name (`Read`), or a Bash command with its subcommand (`Bash(git push:*)`). A compound command, a command with no subcommand and a command behind a wrapper such as `sudo` or `bash` get no rule. A rule lives in memory until the session or the mod reloads.

From Claude Code 2.1.327, the engine can show its own permission dialog, with the reason `Auto mode did not review this <tool> call`. The mod asks for this dialog when the same call has no verdict for the second time. At the first time, the engine denies the call. If the denial tells Claude to repeat the call, the mod shows no question. For each other denial, the mod shows the question above.

In Code Mode, the mod also covers a `REPL` script. A script gets no `Do not ask again` answer, because a rule for `REPL` would approve each later script.

A call that the classifier judged unsafe, a call that you rejected and a tool that ran and failed get no question. An input that is too long to show gets a toast and no question: the limit is 20,000 characters in the pane, and 2,000 characters in the question of a terminal, which does not scroll.

## Glyph backdrop

`glyph-tide` draws on Claude Desktop and on the mobile app. A terminal shows no backdrop. Load it with `claude --plugin-dir mods/glyph-tide`.

The backdrop is a field of random letters and digits in a monospaced face, which does not show. Ripples start at random points and spread out like rings on water: a few soft rings, the outer one brightest, fast at first, then slow, then gone. A glyph shows only while a wave crosses it. Each wave starts at a new place each time. Each session gets a new field and new waves. The backdrop has no ground of its own: the window's colour shows through, and the glyphs have one grey-blue ink that reads in the light mode and in the dark mode. The desktop panels over the backdrop use a thinner glass than the default, so the waves show through them. The waves move only while Claude works. While the session is idle or waits for you, the whole field shows faintly and stays still, so the backdrop uses almost no power.

| Option | Default | Result |
| --- | --- | --- |
| `Waves` | on | Off: the whole field shows faintly and stays still. When the system reduces motion, the field stays still too. |
| `Waves per minute` | 20 | How often a wave starts, from 4 to 60. A wave spreads at the same speed at any value. |
| `Hide after the first prompt` | off | On: the backdrop goes when the session gets its first prompt. A resumed session that has messages starts with no backdrop. |

A click does not start a wave: Claude Desktop sends no click to the backdrop.

## Adding a mod

Run the `/new-mod <name>` skill, or copy `mods/flight-deck` and trim it. Rules the engine enforces: the `types` contract is self-contained (no imports), helpers that take `$` are module-level function declarations, and plugin files link with static `import` only.

## Layout

```
mods/<name>/{.claude-plugin/plugin.json, hooks/, src/, types/index.d.ts, tsconfig.json}
docs/specs/   design specs
docs/plans/   implementation plans
docs/i18n/    translations of this README
```

## Preview

### Claude Code CLI

- Main view
![Claude Code CLI flight deck preview](previews/preview-cli.png)

- Agent dashboard
![Claude Code CLI flight deck - agent dashboard preview](previews/preview-cli-agent-dashboard.png)

- Agent transcript view
![Claude Code CLI flight deck - agent transcript preview](previews/preview-cli-agent-transcript.png)

- Verdict gate
![Claude Code CLI Verdict Gate open ask](previews/preview-cli-verdict-gate.png)

### Claude Desktop

- Above prompt bar
![Claude Desktop flight deck preview](previews/preview-desktop.png)

- Agent dashboard
![Claude Desktop flight deck - agent dashboard preview](previews/preview-desktop-agent-dashboard.png)

- Agent transcript view
![Claude Desktop flight deck - agent transcript preview](previews/preview-desktop-agent-transcript.png)

- Glyph tide backdrop
![Claude Desktop glyph tide backdrop](previews/preview-desktop-glyph-tide.gif)

## License

[MIT](LICENSE)