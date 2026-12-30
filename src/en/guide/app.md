# App Guide

Dice!Next App manages local and remote cores. This guide follows the [main branch of the App](https://github.com/DiceZone/Dice-Next-App). Released versions may have different menus or features. For browsers and the Android WebView edition, see the [Web Panel Overview](/en/manage/dashboard).

::: tip Missing a feature?
Check both versions. For example, core `v3.0.9` lacks QQ friend profile queries, group announcements and member message recalls. If you use a standalone client, check the connected core after updating the App.
:::

## Connect for the first time

- **To run the bot locally**, download a [bundle from the main project](https://github.com/DiceZone/Dice-Next/releases). Run `DiceNext-App.exe` on Windows or `Launch DiceNext App.sh` on Linux. On macOS or Android, open the App. Wait for the local core to start before signing in. The App reads the address published by the core. If port `18088` is busy, you may see `http://127.0.0.1:18089`.
- **If you already run a core**, install the [standalone client](https://github.com/DiceZone/Dice-Next-App/releases). The default address on the same computer is `http://127.0.0.1:18088`. On a phone, enter a reachable address for the computer, such as `http://192.168.1.20:18088`. On the phone, `127.0.0.1` points to the phone itself.

Set or enter the core's admin password. Add or switch connections under **System settings → Core Connection**. Check which core is selected before changing its settings.

## Manage local cores {#local-cores}

The App can start, restart and stop the core in a bundle, and run several cores at the same time on one computer or phone, so that several dice bots each keep their own settings and data. Open **System settings → Core Connection** and use **Local Cores**. The standalone client does not have this group, and a remote core can only be restarted.

- **Start or stop**: open a core to start or stop it. A stopped core can also be started right from the list. Stopping a core takes the bot offline. The App stays on the current page and offers to start the core again at the top.
- **Start with the App**: open a core to change this. When off, opening the App does not start that core. Start it by hand when you need it.
- **Add a core**: enter a name and the core is created and started. It has its own address, admin password, settings and data. To carry over existing data, create a backup on the old core and restore it on the new one. See [Backup and restore](/en/guide/faq#backup).
- **Switch cores**: select **Switch to This Core** on its page, or pick it under **Saved Connections**.
- **Delete a core**: only added cores can be deleted. Its settings, database and logs are deleted permanently and cannot be recovered.

Quitting the App stops all local cores. The next time you open it, only cores with **Start with the App** turned on start by themselves.

| Platform | Notes |
| --- | --- |
| Windows | Each added core takes about 60 MB for its program files and is updated separately |
| macOS, Linux | Added cores share the program in the bundle and are updated with it. On Linux, use a bundle that includes this feature. The start script of older bundles cannot add cores |
| Android | Up to 8 cores, sharing one ongoing notification. After the phone restarts, only cores with **Start with the App** turned on start by themselves. The more cores run at once, the more memory they use and the more likely the system's battery saver is to close them |

Do not sign in to the same account on two cores at once. They would push each other offline or answer messages twice.

## Tray and starting with Windows {#tray}

- **Closing the window**: on Windows, macOS and Linux, the App and its local cores keep running after you close the window, with an icon in the system tray (the menu bar on macOS). On a Linux desktop without a tray, such as GNOME without the AppIndicator extension, closing the window quits the App.
- **Tray menu**: show the window, open the web panel, open the core's data folder or quit the App. On Windows it also turns starting with Windows on or off.
- **Start on boot** (Windows only): turn it on under **System settings → Basic settings**. When you sign in to Windows, the App starts in the tray without a window and starts the cores with **Start with the App** turned on.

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
