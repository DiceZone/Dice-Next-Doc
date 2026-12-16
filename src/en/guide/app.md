# App Guide

Dice!Next App manages local and remote cores. This guide follows the [main branch of the App](https://github.com/DiceZone/Dice-Next-App). Released versions may have different menus or features. For browsers and the Android WebView edition, see the [Web Panel Overview](/en/manage/dashboard).

::: tip Missing a feature?
Check both versions. For example, core `v3.0.9` lacks QQ friend profile queries, group announcements and member message recalls. If you use a standalone client, check the connected core after updating the App.
:::

## Connect for the first time

- **To run the bot locally**, download a [bundle from the main project](https://github.com/DiceZone/Dice-Next/releases). Run `DiceNext-App.exe` on Windows or `Launch DiceNext App.sh` on Linux. On macOS or Android, open the App. Wait for the local core to start before signing in. The App reads the address published by the core. If port `18088` is busy, you may see `http://127.0.0.1:18089`.
- **If you already run a core**, install the [standalone client](https://github.com/DiceZone/Dice-Next-App/releases). The default address on the same computer is `http://127.0.0.1:18088`. On a phone, enter a reachable address for the computer, such as `http://192.168.1.20:18088`. On the phone, `127.0.0.1` points to the phone itself.

Set or enter the core's admin password. Add or switch connections under **System settings → Core Connection**. Check which core is selected before changing its settings.

## Customize the Dashboard

The **Dashboard** shows server resources, the core process and the local App. The server and App can be on different devices. On wide screens the two sections appear side by side, with **Quick actions** on a separate row below.

Open **Quick actions → Customize** to add, reorder or remove shortcuts. Choose up to **eight distinct actions** or restore the default layout. Removing a shortcut leaves its page accessible from the menu.

## Find settings on mobile and desktop

- **On a phone**, open the navigation drawer, choose a module and tap an entry in the settings list. Where available, open a preview from the editor and go back to continue editing.
- **On wide screens**, expand a module in the sidebar, choose a page and then select a category within it. Opening a module automatically collapses the previous one. For example, open **AI → Chat Settings** and select **Image recognition**. Lists and details appear side by side when space permits.
- Most switches apply immediately. Save prompts, NPCs and help documents in their editors. If prompted about unsaved changes, choose **Keep editing** to return to the draft.

| Task | Where to go |
| --- | --- |
| Manage plugins, rules and decks | **Extensions**, see [Plugins](/en/manage/plugins) and [Rules](/en/manage/rules) |
| Set up keywords, causal rules and counters | **Advanced Replies → [Custom Replies](/en/manage/replies)** |
| Edit QQ Official Bot menus, cards or images | **Advanced Replies → [Cards & Buttons](/en/manage/cards-buttons)** |
| Choose models, configure chat and memory | [AI](/en/manage/ai) |
| Change group settings, find friends or character sheets | **Data → [Groups](/en/manage/groups)** or **[Players](/en/manage/players)** |
| Export logs and view cross-group sessions | **Data → [Game Logs](/en/use/log)** |
| Manage images or access | **Data → [File Management](/en/manage/files)** or **[Permissions](/en/manage/permissions)** |

## When something goes wrong

- If the connection still fails after startup, check the address and port, confirm that the core is running and tap **Retry**. See [Troubleshooting](/en/guide/troubleshooting).
- For slowdowns, download the last hour of history from **System settings → [Performance](/en/manage/performance)** before restarting. Check **Error logs** for the same time.
- Open **System settings → Software Updates**. See [Installation and updates](/en/guide/install) to identify which update applies to your client, bundled core or remote core.
