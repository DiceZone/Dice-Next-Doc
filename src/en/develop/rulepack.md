# Writing Rules

A rule describes a game system: its attributes, how checks are rolled and judged, its commands, and its reference entries. Groups switch to it with `.set <rule>`, and only those groups are affected.

There are three ways to write a rule, and their contents are interchangeable:

| Method | Suited to | Where |
| --- | --- | --- |
| Rule editor | Creating a rule and trying it as you go | Web panel → Extensions → Rules → New rule |
| `.setrule` in chat | Changing a few items during a session | Groups and private chats, see [Rules](/en/use/rules#changing-this-group-s-rule) |
| JSON file | Working in a text editor or keeping it in Git | This page |

## A Minimal Example

```json
{
  "name": "pocket",
  "fullName": "Pocket Rules",
  "set": { "keys": ["pocket"], "diceSides": 20 },
  "attributes": [
    { "name": "Strength", "alias": ["str"], "value": 10 },
    { "name": "Athletics", "value": "Strength/2" },
    { "name": "Vigor", "alias": ["hp"], "value": "Strength", "max": "Strength" }
  ],
  "check": {
    "dice": "1d20",
    "total": "roll + skill",
    "levels": [
      { "name": "Success", "when": "total >= dc", "grade": "success" },
      { "name": "Failure", "grade": "failure" }
    ]
  },
  "commands": {
    "add": {
      "breather": { "script": "{% Vigor = Vigor + 1d6 %}{nick} takes a breather. Vigor {Vigor}", "help": "Recover 1d6 Vigor" }
    }
  }
}
```

Import this file on the Rules page, then in a group:

```
.set pocket        → switch to Pocket Rules
.st Strength14
.ra Athletics 12   → roll 1d20 plus Athletics against 12
.breather          → recover Vigor
```

## Basics

| Field | Description |
| --- | --- |
| `name` | Required. Used as the file name and when other rules refer to this one; letters and digits are recommended |
| `fullName` | The name shown in lists and when switching |
| `version` `author` `description` | Version, author and description. Keep the original author when converting someone else's work |
| `set.keys` | Keywords. `["pocket"]` means `.set pocket`; there can be several |
| `set.diceSides` | The group's default die after switching |
| `set.tip` | A message added to the reply when switching |
| `extends` | The rule this one is based on, see below |

### Base Rule

When `extends` names another rule, everything in that rule is kept and your own content takes precedence. Attributes and commands with the same name are merged item by item. To remove a command, entry or deck of the base rule, set it to `null`; to remove an attribute, write `{ "name": "Strength", "removed": true }`.

| Value | Effect |
| --- | --- |
| `"extends": "coc7"` | Builds on COC7 and keeps its base skill values, synonyms and automatic calculation |
| `"extends": "none"` | An independent rule that uses nothing from COC7 |
| Omitted | Independent if the rule has its own check, otherwise based on COC7 |

## Attributes

`attributes` is a list. The character sheet follows its order and groups.

```json
"attributes": [
  { "name": "Strength", "alias": ["str", "STR"], "group": "Abilities", "value": 10, "create": "4d6kh3" },
  { "name": "VigorMax", "value": "Strength*2", "hidden": true },
  { "name": "Vigor", "group": "Status", "value": "VigorMax", "max": "VigorMax", "show": "{Vigor}/{VigorMax}" }
]
```

| Field | Description |
| --- | --- |
| `name` | Name |
| `alias` | Synonyms, recognized by `.st`, checks and commands |
| `group` | Heading on the character sheet |
| `value` | Used when the sheet has no value: a number or a formula such as `Strength/2` |
| `max` | Upper limit, a number or a formula. `.st` changes and commands do not exceed it |
| `create` | Dice rolled by `.pc build`. When set, the attribute is listed on the sheet even if it was not recorded |
| `show` | Text shown in place of the value; formulas go inside `{ }`. When set, the attribute is listed on the sheet even if it was not recorded |
| `hidden` | `true` leaves the attribute off the sheet |

Division rounds down. Formulas can also call functions defined in `script`.

## Checks

When `check.dice` or `check.levels` is present, `.ra` and `.rc` roll and judge by these settings. Otherwise COC7 checks are used.

```json
"check": {
  "dice": "1d20",
  "bonus": "2d20kh1",
  "penalty": "2d20kl1",
  "total": "roll + skill",
  "dc": "10",
  "levels": [
    { "name": "Critical", "when": "roll == 20", "grade": "critical", "text": "{nick} performs flawlessly." },
    { "name": "Success", "when": "total >= dc", "grade": "success" },
    { "name": "Failure", "grade": "failure" }
  ],
  "commands": ["test"]
}
```

| Field | Description |
| --- | --- |
| `dice` | The roll, such as `1d100`, `2d6` or `(skill)a11k5m6` |
| `bonus` `penalty` | The roll with a bonus (advantage) or penalty (disadvantage). Omit them if the rule has none |
| `total` | Turns the roll into the total. When omitted, the total is the roll itself |
| `dc` | Difficulty used when the player gives none. With neither, only the total is shown and success is not judged |
| `levels` | Success levels; the first one that holds applies. Omit `when` on the last one so it covers everything else |
| `reply` | Template for the whole reply. When omitted, the default format is used |
| `commands` | Command names that make checks in addition to `.ra` and `.rc` |

`grade` is used for statistics and development and can be `critical`, `extreme`, `hard`, `success`, `failure` or `fumble`. `text` is an extra line shown when the level is reached.

### Variables in Checks

| Variable | Chinese form | Content |
| --- | --- | --- |
| `roll` | `出目` | The result of the dice |
| `rolls` | `骰点` | The individual dice (an array) |
| `skill` | `技能` | The value being checked |
| `skillName` | `技能名` | The name of what is being checked |
| `mod` | `加值` | The 2 in `.ra Athletics+2` |
| `dc` | `难度` | The 15 in `.ra Athletics 15` |
| `count` | `数量` | Number of bonus or penalty dice, 2 for `.rb2` |
| `total` | `结果` | The result of `total` |
| `result` | `判定` | Name of the level reached, for `text` and `reply` |
| `detail` | `过程` | The rolling process, for `text` and `reply` |
| `reason` | `原因` | The note at the end of the command |

If the rule does not use `mod`, the 2 in `.ra Athletics+2` is added to the skill.

### Common Kinds of Checks

```json
// Roll 1d100; at or below the skill succeeds
{ "dice": "1d100",
  "levels": [ { "name": "Success", "when": "roll <= skill", "grade": "success" }, { "name": "Failure", "grade": "failure" } ] }

// Roll 2d6 plus an attribute, with three outcomes
{ "dice": "2d6", "total": "roll + skill",
  "levels": [ { "name": "Full success", "when": "total >= 10", "grade": "critical" },
              { "name": "Partial success", "when": "total >= 7", "grade": "success" },
              { "name": "Failure", "grade": "failure" } ] }

// Dice pool: roll as many d6 as the skill; each 5 or higher is one success
{ "dice": "(skill)a11k5m6",
  "levels": [ { "name": "Success", "when": "roll >= 1", "grade": "success" }, { "name": "Failure", "grade": "failure" } ] }
```

All of these can be chosen as a starting point for a new rule. JSON files cannot contain `//` comments; they are only used here for explanation.

## Commands

```json
"commands": {
  "add": {
    "dash": { "script": "{nick} dashes {Agility/5*2} m", "help": "Movement based on Agility" },
    "hurt": { "script": "{% Vigor = Vigor - arg1 %}{nick} takes {arg1} damage. Vigor {Vigor}" }
  },
  "alias": { "attack": "ra Strength" },
  "disable": ["jrrp", "sc"]
}
```

| Field | Description |
| --- | --- |
| `add` | Custom commands. `script` is the reply template; `help` is shown by `.help <command>` and `.help <rule>` |
| `alias` | Command shortcuts: `.attack` is the same as `.ra Strength` |
| `disable` | Commands turned off while this rule is in use. Custom replies and plugins can still use the names |

Management commands such as `.set`, `.setrule`, `.help` and `.bot` cannot be renamed, disabled or replaced.

### Writing Templates

- `{ }` contains a formula and prints its result. It can roll dice, use attributes, compare and branch.
- `{% %}` contains statements that run without printing anything. Assigning to an attribute changes the character sheet.
- `\n` starts a new line.

| Form | Description |
| --- | --- |
| `{1d6 + Strength}` | Roll dice and add an attribute |
| `{Strength > 50 ? 'strong', 1 ? 'average'}` | Branch: the first condition that holds is used |
| `{% Vigor = Vigor - 1d6 %}` | Change an attribute, without exceeding its maximum |
| `{arg}` `{arg1}` … `{arg9}` | Everything after the command, or its 1st to 9th word |
| `{arg1 ?? 1}` | Use a default when it was not given |
| `{draw('weather')}` | Draw from a deck |
| `{target}` | Name of the player who was mentioned with @ |
| `{nick}` `{user}` `{group}` `{self}` `{date}` `{time}` | Nickname, account, group number, the bot's name for itself, date, time |

Formulas use DiceScript. Calculations you need repeatedly can be written as functions in `script`:

```json
"script": "func modifier(x) { return (x - 10) / 2 }",
"attributes": [ { "name": "Strength", "value": 10 }, { "name": "Athletics", "value": "modifier(Strength)" } ]
```

::: tip Older syntax
Earlier rules use `"output": "…"` or a plain string, which still work. That syntax only supports simple formulas and cannot change attributes. The editor can convert it with "Use the new syntax".
:::

## Reference, Help and Decks

```json
"entries": { "cover": "+2 for half cover, +5 for three-quarters cover" },
"help": { "Pocket Rules": "A simple d20 rule set." },
"decks": { "weather": ["sunny", "rain", "fog"] }
```

| Field | Used with |
| --- | --- |
| `entries` | `.rules <entry>` |
| `help` | `.help <topic>` |
| `decks` | `.draw weather`, only in groups that use this rule |

## Other Fields

| Field | Description |
| --- | --- |
| `sn` | Group name card format. As text it is used by `.sn auto`; as `{ "name": "format" }` it can be chosen with `.sn name` |
| `create` | Generation templates besides `.pc build`: `{ "hero": { "Strength": "4d6kh3" } }` means `.pc build hero` |
| `texts` | Replaces the bot's replies. Keys are the same as in [reply texts](/en/manage/commands), such as `"dice.roll.result"` |
| `script` | Function definitions shared by all formulas and templates |

## Sharing

| Method | Description |
| --- | --- |
| Share code | "Share" on the Rules page or `.setrule export` in a group gives a text beginning with `DNRULE1.`. Send `.setrule import` followed by the code in another group to use it only there, or paste it on another bot's Rules page |
| File | "Share → Download file" on the Rules page |
| Link | Paste an https link to a rule file on the Rules page; GitHub file pages work too |
| Rule pack | For rules that come with plugins, help documents or several rules, see below |

"Import rule" on the Rules page first shows the contents (checks, attributes, commands and anything that needs attention) and saves only after you confirm. A rule with the same name is replaced.

## Rule Packs

When a rule comes with plugins, deck files or longer documentation, put everything in a ZIP:

```
pocket-rules/
├── pack.json          required
├── rules/             rule JSON
├── helpdoc/           help documents for .help
├── decks/             deck files, same formats as separately installed decks
├── card-templates/    character generation templates
├── lua/               Lua mods
└── js/                JS plugins
```

`pack.json`:

```json
{
  "id": "pocket",
  "name": "Pocket Rules",
  "version": "1.0.0",
  "author": "Your name",
  "description": "A simple d20 rule set",
  "setKeys": ["pocket"]
}
```

| Field | Description |
| --- | --- |
| `id` | Identifies the pack, so an update is recognized as the same pack. The folder name is used when omitted |
| `setKeys` | Keywords. Can be omitted when a rule in `rules/` has `set.keys` |

- Every folder is optional, but there must be at least one kind of content.
- The contents only take effect in groups that have switched to the pack with `.set`.
- Importing a pack with the same `id` replaces the old version. If that fails, the old version is restored.
- Keywords and plugin file names cannot duplicate those of other enabled rules or plugins.
- The ZIP can be up to 32 MiB, and up to 128 MiB when extracted.
- Rules inside a pack can be edited on the Rules page; "Export" gives a ZIP that includes the changes.

Format of help documents:

```json
{ "mod": "Pocket reference", "author": "Your name", "helpdoc": { "initiative": "Roll 1d20 plus Agility.", "init": "&initiative" } }
```

A value beginning with `&` points to another entry.

## Converting from SealDice

The Rules page can import SealDice rule templates (JSON / YAML) and extension packages (`.sealpack`) directly:

| SealDice | Converted to |
| --- | --- |
| `alias` | Attribute synonyms |
| `defaults` `defaultsComputed` | Attribute values and formulas |
| `attrConfig` | Attribute order and how they are shown on the sheet |
| `nameTemplate` | Group name card formats |
| `setConfig` | Keywords, default die and message |
| `helpdoc`, `decks`, `scripts` | The corresponding folders of the pack |

JS plugins that register a rule with `seal.gameSystem.newTemplate` need no conversion: once installed, switch to them with `.set`. To distribute a plugin together with a rule, see the [example](/en/develop/rulepack-example-fu).

Lua mods for the original Dice! can be packed with a script:

```bash
python tools/convert_mod_to_pack.py <mod path> [keyword] [output directory]
```

## Earlier Fields

These fields still work; `attributes` is recommended for new rules. The rule editor merges them when it opens an older rule and saves them in the new format.

| Field | Equivalent |
| --- | --- |
| `alias`: `{ "Spot": ["Observe"] }` | `attributes[].alias` |
| `defaults`: `{ "Spot": 25 }` | `attributes[].value` (a number) |
| `derived`: `{ "Dodge": "Agility/2" }` | `attributes[].value` (a formula) |
| `computed` | `max` for HP, SAN and MP, otherwise `value` |

Older rules without `set.keys` cannot be switched to. Their synonyms and default values apply to every group that has not switched to a rule.
