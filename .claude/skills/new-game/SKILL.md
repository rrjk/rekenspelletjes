---
name: new-game
description: Create a completely new timed question-and-answer math game in this repository (variants, icon, hourglass buttons, index page, game app, tests and all registrations) as a working scaffold that is filled in afterwards. Use whenever the user wants to create, add, start or scaffold a new game or "spel", even if they only describe the sums or questions it should ask. Not for adding a variant to an existing game or for migrating an old game to variants.
---

# New game

Creates a scaffold that compiles, passes its tests and plays with a dummy
addition. The real game is then filled in at the `TODO(game)` markers.

## Scope

Only **timed, question-and-answer** games with a number as answer, typed on the
digit keyboard. For other kinds (untimed, click-in-order, drag and drop), tell
the user this skill does not cover them yet and ask how to proceed.

## Language

- Descriptions and all on-screen text: **Dutch**.
- Code, comments and commit messages: **English**.

## JSDoc

- Add JSDoc-style comments to generated and filled-in TypeScript APIs: exported
  types/interfaces, properties, class members, functions/methods and module
  variables.
- For every function or method, document its purpose and each parameter and
  return value where applicable.
- For class properties, state fields and meaningful module constants, add a short
  comment describing their role.
- In method bodies, add JSDoc-style comments immediately before meaningful local
  constants that need context. Do not add them to trivial loop counters or
  temporaries whose purpose is obvious.
- Keep comments concise and explain domain logic, state or validation rather
  than restating syntax.
- Question generation must accept the previous question object, not a primitive
  value extracted from it. This keeps future question fields and answer logic
  extensible.

## 1. Collect the input

Take what the user already gave and ask only for what is missing.

| Field | Meaning | Proposal if not given |
|---|---|---|
| `name` | PascalCase, ends in `Game` | derive from the description |
| `gameCode` | main code | output of `next-code`; the user confirms |
| `pageName` | Dutch PascalCase, used for the `.html` files | derive from title |
| `title` | Dutch title | ask |
| `instruction` | one Dutch sentence, ending in a period | derive |
| `timeCodes` | a = 1, b = 3, c = 5 minutes; one or two | `["a", "b"]` |
| `sections` | index page sections with their variants | ask |

Variant codes: first letter is the section, second counts within it (`aa`, `ab`,
`ba`). `aa` comes first and is the default. Play time is **not** part of a
variant: it is the `time` URL parameter, so never make variants that differ only
in duration.

Until filled in, each variant only has `maxAnswer` and `iconColor` (a color name
from `src/Colors.ts`). Note the intended real differences between variants; you
need them when filling in.

```bash
node .claude/skills/new-game/scripts/scaffold.mjs next-code
```

## 2. Create

Write the configuration to a temporary file outside the repository:

```json
{
  "name": "DoublingGame",
  "gameCode": "AH",
  "pageName": "Verdubbelen",
  "title": "Verdubbelen",
  "instruction": "Verdubbel het getal.",
  "timeCodes": ["a", "b"],
  "sections": [
    {
      "title": "Verdubbelen",
      "variants": [
        { "code": "aa", "maxAnswer": 20, "iconColor": "green" },
        { "code": "ab", "maxAnswer": 100, "iconColor": "red" }
      ]
    }
  ]
}
```

```bash
node .claude/skills/new-game/scripts/scaffold.mjs create <config.json>
node .claude/skills/new-game/scripts/scaffold.mjs check <Name>
```

Do not create the files or edit the registries by hand; the script keeps them
consistent. It stops without writing if the input is wrong. Game codes are only
ever appended: never reorder or remove entries in `src/GameCodes.ts`.

## 3. Verify

```bash
npm run lint
npm test
npm run build
```

Fix failures before reporting. Then, if you can open a browser, run `npm start`
and play `Rekenspelletjes/<pageName>.html?variant=aa&time=60` and open
`Rekenspelletjes/index<pageName>.html`. If you cannot, ask the user to. Note that
finishing a game posts to the live play counter.

## 4. Report and fill in

Tell the user what was created, both page URLs and the open `TODO(game)` items
(listed by `check`). Also mention that once deployed the pages are reachable by
URL and the code shows up in the statistics page, even without a menu tile.

To implement the real game, read `references/filling-in.md`.

## 5. Main menu

Only when the user says the game is ready:

```bash
node .claude/skills/new-game/scripts/scaffold.mjs menu <Name>
```

Then run `npm run build` again and check the menu tile.

## Not part of new games

No explicit URL parameters, no `AppLink.ts`, no changes to
`src/URLshortener.ts`. Where `docs/game-scaffolding-guide.md` differs from this
skill, follow this skill.
