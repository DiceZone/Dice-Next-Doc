# Rules

A rule contains attributes, a way to make checks, commands and reference entries. Each group can use a different rule, change parts of it, or import one that someone shared.

## Switching Rules

| Command | Description |
|------|------|
| `.set list` | List the available rules; ★ marks the one in use |
| `.set <rule>` | Switch the rule, such as `.set coc7`. Group admins only in groups; in private chat it affects only you |
| `.set off` | Clear the selection and return to the default rule |
| `.help <rule>` | Show the description and commands of a rule |

After switching, the checks, attributes, commands, decks, help and default die of the rule apply to this group; other groups are not affected. Switching never rewrites character sheets.

Groups that have not switched use the default rule. That is COC7 unless the dice master chooses another one in [Rules](/en/manage/rules).

After upgrading from v3.2.3 or earlier, a rule that has a switch keyword only takes full effect once `.set <rule>` is sent in the group. Groups that used such a rule without switching need to switch once after the upgrade.

## Changing This Group's Rule

`.setrule` only changes the current group; in private chat it affects only you. Changes require a group admin, while viewing and exporting are open to everyone.

| Command | Description |
|------|------|
| `.setrule` | Show the rule in use and its custom changes |
| `.setrule def Spot=40 Dodge=DEX/2` | Set the value used when a sheet has none; formulas are allowed |
| `.setrule alias Spot=Observe,Lookout` | Add synonyms |
| `.setrule cmd dash {nick} dashes {DEX/5*2} m` | Add a command, then use it as `.dash` |
| `.setrule del Spot` | Delete one custom entry |
| `.setrule clr` | Remove all custom changes and the imported rule |

```
.setrule cmd hurt {% HP = HP - arg1 %}{nick} takes {arg1} damage, {HP} left
.hurt 3
```

See [Writing Rules](/en/develop/rulepack#writing-templates) for what a command can contain.

## Sharing

| Command | Description |
|------|------|
| `.setrule export [name]` | Export the current rule, including this group's changes, as a share code |
| `.setrule import <code>` | Use a shared rule in this group only |

A share code is a text beginning with `DNRULE1.` that can be forwarded as it is. Longer rules are sent as a group file instead; import the file on the Rules page of the web panel.

## Rules Lookup

Look up rules entries during a session, even offline.

| Command | Description |
|------|------|
| `.rules entry` / `.rule entry` | Look up a rules entry (`.rule` is the original alias) |
| `.rules book:entry` | Look up in a specific rulebook |
| `.ruleset book` | Set the group's default rulebook (group admin) |
| `.rule set book` | The original syntax, same as `.ruleset book` |

```
.rules 大失败           → look up (the group's default book first, then all books) (大失败 = fumble)
.rules coc:困难成功     → look up in the COC7 rulebook (困难成功 = hard success)
.rules dnd:借机攻击     → look up in the DND rulebook (借机攻击 = opportunity attack)
.ruleset dnd            → set the group's default rulebook to dnd
.rule set dnd           → same (original Dice! syntax)
.ruleset show / clr     → show / clear the default rulebook (clearing also requires group admin)
```

Entries are matched exactly or fuzzily (substring).

### Built-in Rulebooks

The CoC7 Keeper Companion options can be switched on with `.set coc7r`; see the [coc7r guide](./coc7r). That is a separate runtime rules configuration, different from the reference book chosen with `.ruleset` for lookups.

| Rulebook | Aliases | Content |
|--------|------|------|
| `coc7` | coc, 克苏鲁 | Critical success / fumble, hard / extreme success, sanity and insanity, damage bonus, build and more |
| `dnd` | dnd5e, 5e, 龙与地下城 | Advantage / disadvantage, initiative, opportunity attacks, saving throws, proficiency bonus, short and long rests, death saves and more |

The built-in entries are written in Chinese.

### Custom Rulebooks

The `entries` of a rule file are its rulebook. Create a rule on the Rules page of the web panel and fill in the reference entries, or put a JSON file in `data/rules/`:

```json
{
  "name": "coc7",
  "aliases": ["coc", "克苏鲁"],
  "entries": {
    "大失败": "技能值<50 时骰出 96-100 为大失败……",
    "困难成功": "骰值 ≤ 技能值的一半即为困难成功。"
  }
}
```

After switching to a rule with `.set`, `.rules` looks in its entries first. See [Writing Rules](/en/develop/rulepack) for the full format.
