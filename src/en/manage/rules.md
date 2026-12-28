# Rules

**Web panel → Extensions → Rules**: install, edit and share rules. Groups switch with `.set <rule>`, see [Rules](/en/use/rules).

## Default Rule

Used by groups and private chats that have not switched with `.set`. It is COC7 unless changed. Groups that have switched are not affected.

## Rule List

Each item shows its name, version, author, keyword, default die, kind of check and number of attributes.

| Action | Description |
|------|------|
| Enable / disable | A disabled rule cannot be switched to, and groups using it return to the default rule |
| Edit | Open the rule editor |
| Share | Get a share code or download the rule file |
| View contents | Rule packs only: view the rules, decks, help documents and plugins it contains, and edit its rules |
| Export | Rule packs only: download a ZIP that includes your changes |
| Delete | Built-in rules cannot be deleted |

Rules provided by plugins (SealDice JS plugins and Lua mods for the original Dice!) are listed too and can be enabled or disabled here. Install and configure them in [Plugins](/en/manage/plugins).

## Importing

Click "Import rule", then choose a file, drop a file, or paste:

| Source | Description |
|------|------|
| Rule JSON | A single rule |
| Rule pack ZIP | Rules, decks, help documents, character templates and plugins |
| Share code | A text beginning with `DNRULE1.` |
| Link | An https link to any of these files, including GitHub file pages |
| SealDice rule template | JSON or YAML |
| SealDice extension package | `.sealpack` |

Before you confirm, the page shows what the rule contains and anything that needs attention, such as an installed version that will be replaced or a keyword already used by another rule. If a rule contains plugins, their code runs after importing; make sure you trust the source.

## Rule Editor

"New rule" first asks for a starting point:

| Starting point | Check |
|------|------|
| House rules for COC7 | Keeps everything in COC7 and adds or changes parts of it |
| Percentile | Roll 1d100; at or below the skill succeeds |
| D20 plus modifier | Roll 1d20 plus a modifier against a difficulty, with advantage and disadvantage |
| Dice pool | Roll as many D6 as the attribute and count successes |
| 2D6 plus modifier | Roll 2d6 plus a modifier: 10+ is a full success, 7–9 a partial one |
| 3D6 roll-under | Roll 3d6; at or below the skill succeeds |
| Fate dice | Roll 4 Fate dice plus the skill against a difficulty |
| Blank | Starts empty and does not use COC7 attributes |

| Tab | Content |
|------|------|
| Basics | Name, keywords, default die, base rule and description |
| Attributes | Name, value or formula, synonyms and group, plus the maximum, generation roll and display on the sheet. Switch to text editing to paste a whole table |
| Checks | Dice, bonus and penalty dice, total, difficulty, success levels and reply |
| Commands | Custom commands, command shortcuts and disabled commands |
| Reference | Reference entries, help topics and decks |
| Advanced | Group cards, reply texts and functions |
| Source | Edit the JSON directly |

The test area is always available. It runs a command with the unsaved contents of the editor, using attributes you type in. Tests never change character sheets or send messages to groups; if a command changes attributes, the new values are shown.

See [Writing Rules](/en/develop/rulepack) for a description of every field.

## Related

| Need | Where |
|------|------|
| Change only one group | `.setrule` in the group, see [Rules](/en/use/rules#changing-this-group-s-rule) |
| COC critical success and fumble rules | `.setcoc 0-7` in the group, see [Rolling and Checks](/en/use/dice) |
| Command prefix | [System Settings](/en/manage/settings) |
| Custom keyword replies | [Advanced Replies](/en/manage/replies) |

Changes take effect at once; no restart is needed.
