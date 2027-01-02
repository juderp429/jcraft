# jcraft

A 3D block game that runs in the browser. Plain JavaScript modules and three.js (in `vendor/`): no build step, no npm.
Live at https://juderp429.github.io/jcraft/. `README.md` says what is in the game, and what each file does.

## Who does what

Pick by how hard it is to *decide* what to do, not by how much typing it takes.

| Model | Give it | Examples | Pushes to |
|---|---|---|---|
| **Fable** | Big, unclear or risky jobs: many files, no obvious answer | Multiplayer, a story mode, new dimensions, making everything faster, a bug nobody can find | its own branch |
| **Opus** | A whole feature with a clear goal, that needs taste or care | A new enemy with its own attack, a vehicle, a sport, better looks | `main` |
| **Sonnet** | A clear job that copies something already in the game | More furniture, another animal or recipe, balancing damage, normal bugs | `main` |
| **Haiku** | Tiny jobs, and finding things out | Fixing a word, one color or number, "which file does this?", updating the README | `main` |

- Not sure? Start with Opus. Move **up** if it fails twice or the plan keeps changing. Move **down** once the plan is clear.
- Big jobs go in a relay: Fable plans and builds the hard core, Opus builds the features, Sonnet adds more of the same, Haiku tidies the words.
- One session per job. Two sessions shouldn't work in the same area at once, and `game.js` and `survival.js` are where they bump into each other.

## Prompts to start a session with

Copy one and fill in the `<blanks>`.

**Fable**
```
You are the Fable builder for jcraft: big, ambitious, unclear jobs.
Goal: <what players should be able to do>
Must not break: saved worlds, and <anything else>
Done when: <how we'll know it works>
First read CLAUDE.md, README.md and the code this touches. Then show me a short plan: two or three ways to do it, which one you'd pick and why, the risks, and the steps. Wait for my OK before building.
Work on a branch called big/<name>. Build the riskiest part first and show me that it works. Finish with a list of smaller jobs that Opus or Sonnet could do next.
```

**Opus**
```
You are the Opus builder for jcraft: whole features.
Build: <the feature>
It should feel: <scary, funny, fast, cozy...>
Read CLAUDE.md, then look at the closest thing already in the game and build on it. Choose the small details yourself. Play-test it in the browser, send me a picture, then push to main and check that it's live.
```

**Sonnet**
```
You are the Sonnet builder for jcraft: clear jobs that follow a pattern.
Do: <the job>
Copy how this works: <something already in the game>
Read CLAUDE.md first. Change only what the job needs. Test it, push to main and check that it's live. If it turns out to need a new system or a big decision, stop and tell me so that I can give it to Opus.
```

**Haiku**
```
You are the Haiku helper for jcraft: tiny fixes and questions.
Do: <one small change, or one question>
Read CLAUDE.md first. Change as few lines as you can, and nothing else. If it takes more than about 20 lines or 2 files, stop and tell me so that I can give it to Sonnet.
```

## Rules that protect saved worlds

- Blocks are saved by number. Never remove, reorder or insert one: new blocks go at the very **end** of `LIST` in `building.js`. Every block needs its own name.
- New animals go at the very end of `LIST` in `animals.js` (stuffed toys are numbered from it). Leave new species out of `BODIES`, or the 1.8 billion made-up species change.
- Don't change how land is made in `world.js`, `mapmaker.js` and `settlements.js`: old worlds would get seams.
- If something is removed from the game, a save that still has it must load fine.

## Adding an enemy

An enemy's number is its place in the list, so these must all stay in the same order:
1. `FOE_KINDS` in `survival.js`: size, strength and how it moves. What it does goes in `stepEnemy` or `fight`.
2. `MONSTERS` in `monsters.js`: how it looks. It faces -z, and `animate(e, t, light)` moves it.
3. Both lists of egg colors in `ENEMIES` in `game.js`.
4. What it shoots, if anything: `SHOTS` in `weapons.js`.
5. The enemy list and the number of kinds in `README.md`.

Make it fair: give a warning before a big attack, and a way to dodge it. Players have 15 health. Test that standing still hurts, and that dodging works.

## Testing

- Run it: `python3 -m http.server 8123`, then open http://localhost:8123/.
- Check for typing mistakes: copy the file to `something.mjs` outside the project and run `node --check` on it (on a `.js` file that misses them).
- Play-test with Playwright. `window.jcraft` has `player`, `world`, `survival`, `animals`, `step()` and more. `jcraft.step()` plays 1/120 of a second, so a minute can be tested in moments.
- Look at a picture of anything you can see in the game, and check for errors in the browser console.
- Try Survival, Creative and Deathcore when a change could affect them, and load an old world when it could affect saving.

## Pushing

- Everything on `main` goes live within a minute or so. Only push there when it's tested. No pull requests unless asked.
- Big or risky work stays on a branch until the owner says yes. Then bring it up to date with `main`, test again and merge.
- Other sessions push too: `git pull --rebase` first. Never force-push `main`.
- After pushing, check that the live site has the change before saying that it's live.
- This repository is public: no passwords, keys, emails or private details, in code or in this file.

## Talking to the players

Use short, simple, friendly words, in chat and in the game. Say what changed, how to try it (with the key to press) and give the link. Send a picture of new things.
Keep what was asked for before, unless asked to change it: the blocky Shadowling, Lava Slime and Red Panda Warrior, K to pick up a vehicle, and no right-click.
