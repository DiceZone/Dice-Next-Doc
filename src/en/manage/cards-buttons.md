# Cards & Buttons

## QQ Official Bot in the App

In the App and WebUI, you can add suggestions to direct messages in plain text or Markdown. Enter up to three lines of 20 characters each, for example `.r 1d20` and `.jrrp`. Switching to a group or a graphic card leaves suggestions out of the request.

Open **Advanced Replies → Cards & Buttons** and choose the bot account first. On phones, open an editor from the list and preview separately. On wide screens, switch between these sections on the page.

- **Global menu** replaces the account's entire direct chat menu when published. Retry failed reads. If the menu changed before publishing, reload it and review the other edits. Publishing an empty menu clears the old one.
- **Command Panels** lets you select a context and edit commands, links and targets.
- **Messages and cards** lets you enter a title, description, image and destination URL. Previewing sends nothing. Verify the bot and target group or user before confirming.
- **Image materials** shares the account library with **Data → [File Management](/en/manage/files) → Official bot images**. Use material references from the same account. Temporary preview URLs can expire.

## Editing in the web panel

**Web panel → Advanced replies → Cards & buttons** edits menus and command panels per QQ Official Bot account. This page currently targets the QQ official platform; it is not a general card editor for other adapters.

- **Global menu**: edit message entries, HTTPS links, submenus and switches, with item ordering and a layout preview; publishing replaces the account's complete one-to-one chat menu.
- **Command panel**: filter by one-to-one chat, group chat, text sub-channel and channel direct message; create or edit command and link entries, and set admin restrictions, notes and linked objects.

Account selection, frontend validation, publish confirmation and draft protection are all handled on this page. The existing custom replies, causal rules and counters remain on the sibling "Custom replies" page; existing rules are not moved or cleared.

For permission requirements, platform limits and related operations, see [QQ Official API v2](/en/develop/qq-official-api#visual-editing).
