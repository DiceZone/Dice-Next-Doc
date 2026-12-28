# Example: Converting a SealDice Rule Plugin into a Rule Pack

This article takes a real SealDice rule plugin, **`seal-fu.js` (Fabula Ultima)**, as an example and walks through splitting it into a Dice!Next [rule pack](/en/develop/rulepack), explaining the **principles** behind each step. Once you've read it, you can convert any SealDice custom rule the same way.

> Original author: Mint Cider ([seal-fu](https://github.com/MintCider/seal-fu), MIT). **Always keep the original author's information when converting someone else's work.**

---

## 1. First, See Clearly: A SealDice Plugin Has Two Parts

Open `seal-fu.js` and you'll find it's actually **two kinds of things** mixed into one file:

| Part | What it looks like in seal-fu.js | What it really is |
| --- | --- | --- |
| **Declarative template** | `ruleTemplate = { name, setConfig, alias, attrConfig, nameTemplate … }`, registered at the end with `seal.gameSystem.newTemplate(...)` | "What attributes and aliases this rule system has, how many sides its default die has, what the card name looks like": **pure data** |
| **Imperative logic** | A set of functions such as `commandRc / commandRi / commandBuff …`, registered with `seal.ext.registerCommand` | "How `.rc` is calculated and how `.buff` changes state": **program code** |
| **Help text** | A set of strings such as `rcHelp / buffHelp …` | The manual |

A Dice!Next rule pack puts these three things in **separate places**:

::: tip The plugin also works unchanged
The plugin registers its rule with `seal.gameSystem.newTemplate`, so after installing `seal-fu.js` you can switch to it with `.set fu`. The steps in this article are for distributing a plugin, its documentation and a rule together.
:::

```
最终物语/
├── pack.json              ← manifest (name / author / activation keys)
├── rules/最终物语.json     ← declarative: attribute aliases + default die + overriding built-in commands
├── helpdoc/最终物语.json   ← help manual
└── js/seal-fu.js          ← imperative: the original plugin as-is, running on our SealDice-compatible engine
```

> **The principle in one sentence**: whatever can be described as **data** (attributes / aliases / default die / help) goes into `rules` and `helpdoc`; complex logic that can only be expressed as **code** (check algorithms, state machines) stays as-is in the `js/` plugin.

---

## 2. Writing the Four Files

### 1. `pack.json`: the manifest

```json
{
  "name": "最终物语",
  "version": "1.0.0",
  "author": "Mint Cider",
  "description": "Fabula Ultima TRPG rules. Example: converted from the SealDice seal-fu.js plugin.",
  "setKeys": ["fu", "最终物语"],
  "convertedFrom": "seal-fu.js (https://github.com/MintCider/seal-fu, MIT)"
}
```

- `setKeys` comes from the plugin's `ruleTemplate.setConfig.keys` (`["fu", "最终物语"]`); players activate it with `.set fu`.
- `author` keeps `ruleTemplate.authors` as-is.

### 2. `rules/最终物语.json`: the declarative part

Translate `alias` and `setConfig` from the plugin's `ruleTemplate`:

```json
{
  "name": "最终物语",
  "set": { "keys": ["fu", "最终物语"], "diceSides": 6 },
  "extends": "none",
  "attributes": [
    { "name": "敏捷骰面初始值", "alias": ["dex", "dexterity", "敏捷"] },
    { "name": "力量骰面初始值", "alias": ["mig", "might", "力量"] },
    { "name": "生命值", "alias": ["hp", "hit point", "hit points"] },
    { "name": "物防", "alias": ["pd", "df", "defense", "物理防御"] }
  ],
  "help": { "最终物语": "Fabula Ultima rules. Switch with .set fu…" }
}
```

- `set.diceSides: 6` ← `setConfig.diceSides`: once activated, the group's default die becomes a d6.
- `extends: "none"`: an independent rule that uses no COC7 attributes or default values.
- `attributes[].alias` ← `ruleTemplate.alias`. This way `.st mig=8` is recognized as 力量骰面初始值 (initial Might die), and `.st dex=10` as 敏捷骰面初始值 (initial Dexterity die).

### 3. `helpdoc/最终物语.json`: help

Collect the plugin's `rcHelp / buffHelp …` strings into entries so players can look them up with `.help rc` and `.help buff`:

```json
{
  "mod": "最终物语速查",
  "author": "Mint Cider",
  "helpdoc": {
    "rc": "Fabula Ultima check: .rc <attribute1>+<attribute2>+<modifier>…",
    "buff": "Fabula Ultima status effects: .buff <status> / .buff add|del …",
    "命刻": "&clk"
  }
}
```

(`"命刻": "&clk"` means 命刻 (clock) is an alias entry of clk.)

### 4. `js/seal-fu.js`: the imperative part

Put `seal-fu.js` into `js/` **unchanged**. Our JS subsystem is compatible with the SealDice plugin API (`seal.ext.*`, `seal.vars.*`, `seal.replyToSender`, `cmdArgs.*` and so on), so the plugin's `.rc / .ri / .buff / .ds / .eval / .bond / .clk` register and run as usual.

---

## 3. Three Mechanisms That Make It "Really Work"

Laying the files out isn't enough. A SealDice plugin runs in Dice!Next thanks to three underlying mechanisms:

### ① Attribute aliases merged into `.st` / `.ra` automatically

In groups that use this rule, the synonyms in `rules/*.json` (and `alias` in the plugin's `seal.gameSystem.newTemplate`) apply to character sheets and checks. So whether a player writes `.st 力量=8`, `.st mig=8` or `.st might=8`, it's all normalized to the same canonical attribute 力量骰面初始值. The plugin just reads by the canonical name and doesn't care which form the player used.

### ② Plugin commands take priority over built-in commands with the same name {#plugin-commands-take-priority}

The Fabula Ultima commands `.rc` (check), `.ri` (initiative), `.buff` and `.ds` share their names with built-in Dice!Next commands. Normally the built-in command answers; after a group switches to a rule, **the plugin commands that come with that rule take priority**. So `.rc` is the Fabula Ultima check in groups using that rule and the built-in check everywhere else.

Management and help commands such as `.bot`, `.set`, `.help` and `.log` are always handled by the built-in ones.

For a Lua mod, or to silence a built-in command while a rule is in use, list it in `commands.disable` of the rule file, for example `"commands": { "disable": ["rc", "ri"] }`.

### ③ The `seal.vars` ↔ character sheet bridge

SealDice plugins read attributes with `seal.vars.intGet(ctx, "力量骰面")`. In SealDice, **a variable name without a `$` prefix = a player character sheet attribute** (the same sheet `.st` records into).

Dice!Next implements the same semantics: names **without a `$` prefix** in `seal.vars` go straight to the player's character sheet, and names **with a prefix** go to the plugin's own storage by scope:

| Form | Points to |
| --- | --- |
| `力量骰面`, `生命值`, `中毒` | **Player character sheet attributes** (= the `.st` sheet) |
| `$g…` (such as `$gfu_clocks`) | Group variables (shared in the group) |
| `$m…` | Personal variables (across groups) |
| `$t玩家` / `$t玩家_RAW` | The current player's nickname (built-in temporary variable) |

That's why, after a player runs `.st mig=8`, the plugin's `.rc mig+ins` check **can read** Might die = 8 and include the player's name in the reply.

---

## 4. Install It and Try

1. Zip `最终物语/` and upload it on the panel's "Rules" page (or put it directly in `data/rulepacks/最终物语/`).
2. A group admin sends `.set 最终物语` (or `.set fu`) → the group switches to Fabula Ultima, and the default die becomes d6.
3. Record a sheet and make checks:

```text
.st mig=8 dex=10 ins=8 wlp=6 hp=20 hpmax=20
.rc mig+ins      → 希亚's Might + Insight check: d8+d8=[2+7]=9   HR: 7
.buff 中毒       → 希亚 is now poisoned…
.ds 力量+1       → 希亚's Might die is temporarily +1
.rc mig+mig      → 希亚's Might + Might check: d8 (poisoned, ds+1) + d8 (poisoned, ds+1) = [4+1] = 5   HR: 4
.bond add 阿强 喜爱   → 希亚 has formed an Affection bond with <阿强>
.clk add 末日 6 3     → Created a clock of size 6: 末日 (doom)
.help rc          → (the check description from helpdoc)
```

Status effects and temporary attribute die adjustments are reflected in checks in real time, just as on SealDice.

---

## 5. What Is **Not** Converted Automatically (Watch Out)

Keep in mind that the following SealDice features currently **aren't** migrated automatically; they rely on the plugin's own logic or are left for manual work:

- **Functions that only exist inside the plugin, used in `attrConfig` and `nameTemplate`**: both are converted to sheet display and name card formats whose formulas are evaluated as DiceScript. Parts that call the plugin's internal functions must be rewritten or left to the plugin.
- **String-type sheet attributes are read-only**: integer attributes are bridged **for reading and writing** through `seal.vars.intGet/intSet`; for **expression attributes** such as `.st 物防='dex+1'`, `seal.vars.strGet` can read the original text (which the plugin uses for linked evaluation), but writes with `strSet` go to the plugin's own variable storage and are **not written back to the character sheet**.
- **Check algorithms written in the plugin's code**: leave them to the plugin, or rewrite them as the rule's `check`, see [Checks](/en/develop/rulepack#checks).

---

## 6. Quick Mapping Table

| In seal-fu.js | In the rule pack |
| --- | --- |
| `ruleTemplate.setConfig.keys / diceSides` | `setKeys` in `pack.json` + `set` in `rules` |
| `ruleTemplate.alias` | `attributes[].alias` in `rules` |
| `ruleTemplate.attrConfig` | `attributes[].show` and `hidden` in `rules` |
| `ruleTemplate.nameTemplate` | `sn` in `rules` |
| Commands with the same names as built-ins (rc/ri/buff/ds) | Nothing to set; see [plugin commands take priority](#plugin-commands-take-priority) |
| Functions such as `commandRc / commandBuff …` | Kept as-is in `js/seal-fu.js` |
| `rcHelp / buffHelp …` | Entries in `helpdoc/*.json` |
| `authors` | `author` in `pack.json` (**always keep it**) |

Following this table, any SealDice rule plugin can be split into a Dice!Next rule pack. For the basic concepts, see [Writing Rules](/en/develop/rulepack).
