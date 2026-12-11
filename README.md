# neon-grid

A dark neon theme for the Claude desktop app: a glowing dot-matrix bar of green, blue, pink and purple light, a faint dotted grid, and messages that glow.

![neon-grid backdrop](preview.svg)

## Install

**In the Claude desktop app:** click **+** next to the prompt box → **Plugins** → **Add marketplace**, enter `java-lucas/neon-grid`, then **Add plugin** on neon-grid.

**Or in a terminal**, at the Claude Code prompt:

```
/plugin install neon-grid --marketplace java-lucas/neon-grid
```

Answer `y` to add the marketplace, then press Enter for the user scope. The theme shows in the desktop app from your next session.

**Or from a shell:**

```
claude plugin install neon-grid --marketplace java-lucas/neon-grid
```

## What it changes

- Near-black surfaces with neon green as the accent colour
- A slowly breathing, glowing dot-matrix bar behind the conversation, with a light sweep across it
- Your messages glow green, Claude's replies glow purple, tool calls glow blue

The theme is drawn by the desktop and mobile apps; the terminal keeps its own colours.

## Remove

```
claude plugin uninstall neon-grid
```
