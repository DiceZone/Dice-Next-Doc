# Session Logs

Dice!Next can record your sessions in a group. When you finish, it organizes the log, uploads it to the log site and sends it as a group file, so it's easy to look back at and archive.

## Manage logs in the App

Open **Data → Game Logs** and choose a page.

- **Game logs** supports search, sorting and pagination. [Preview](#log-preview) a log and export TXT, CSV or HTML. A successful upload copies the link once. Use the copy button beside the read-only link in the dialog to copy it again.
- **Cross-group sessions** lists sessions spanning multiple groups. Check the session and linked groups and save the logs you need before ending a session or deleting a record.

Ask participants before uploading and consider who can access the link. The chat commands below also work directly in the group.

## Live cloud logs

A bot owner or group admin can send `.log live Name` in the group. Configure a valid BDC bot key for this adapter first. The bot returns the log code and viewer URL as soon as the site creates the log. Tell participants before starting: anyone with the full link can watch. Send `.log live` again to retrieve the link.

Use `.log off` to pause, `.log on` to resume recording and `.log end` to finish. Queued messages survive temporary outages and are sent in order. You can also continue a log after the site closes it for inactivity.

When switching bots, check that the last message appears in the original viewer. Then send `.log fork VIEWER_URL` or `.log fork CODE PASSWORD` to the new bot in its group. You can also join the code and password with `#`. The new bot needs its own valid BDC key, and a bot owner or group admin must run the command. The new link contains a snapshot of the original plus subsequent messages from the new bot. Local file exports from that bot cover only its own session. Both live and finished logs can be continued, except Parquet logs.

- `.log fork aB3d#123456` keeps the original title.
- `.log fork aB3d#123456 Act II` names the new log “Act II”.

## Command Overview

| Command | Description |
|------|------|
| `.log new [name]` | Create a log and start recording |
| `.log on` / `.log off` | Resume / pause recording |
| `.log end` | Stop recording, upload to get a link and send a group file |
| `.log halt` | Force-stop this recording (no upload) |
| `.log list [page]` | List the group's logs (paged) |
| `.log get [name]` | Upload a log again and get its replay link |
| `.log del <name>` | Delete a log |
| `.log stat [name]` | Message overview, plus the number of checks, success rate and per-skill results of your current character |
| `.log stat [name] --all` | Same, for every character in the log |
| `.log export [name]` | Only send the log as a group file (no log site upload) |
| `.log type txt/html` | Set the group file format (group admin or above) |
| `.log time` / `.log timer` | Session timer |
| `.log set <name>` | Continue recording in another log |
| `.log info [name]` | State, number of entries and duration of a log |
| `.log rename [old name] <new name>` | Rename a log |
| `.log temp` | Upload what has been recorded so far without stopping |
| `.log masterget <group ID> [name]` | The dice master gets the link of a log from another group |
| `.log` | Show the current recording state |

Subcommands without a name act on the group's most recent log.

## Workflow

```
.log new 第一章     → start recording (第一章 = chapter 1)
…play as usual…
.log off            → pause in the middle (break)
.log on             → resume (the reply quotes the message where you paused, so it's easy to find)
.log end            → stop, upload and send the group file
```

A group can only have one log in progress at a time; if a session goes wrong and you don't want to keep it, stop it with `.log halt`.

### Custom log replies

Search for `log_name` in the reply editor, open a log reply and select **Insert variable**. The following variables work when starting, resuming, pausing, ending or checking a log.

| Variable | Meaning | Example |
| --- | --- | --- |
| `{log_name}` | Session title, generated if left blank | Chapter One |
| `{log_id}` | Local log ID, distinct from the cloud viewing code | 128 |
| `{nick}` | Nickname of the person issuing the command | Robin |
| `{count}` | Number of messages recorded | 36 |

For example, use `{nick} paused “{log_name}” after {count} messages.` To show the log name every time recording resumes, edit both `log.on` and `log.resumed`. The latter applies when the bot can quote the pause message.

Existing templates keep the original meaning of `{name}`. It refers to the log title when starting, resuming or checking status, and to the operator’s display name when pausing or ending. Importing legacy `strLogNew`, `strLogOn` or `strLogOff` converts `{game.log_name}` to `{log_name}`.

## What Gets Recorded

Whether recording happens is decided together by **the group master switch, the log feature switch and the log session state**. `.bot off` or `.bot log off` stop recording and the timer while keeping the session; after turning them back on, a log that was in progress continues recording, but a log paused by hand with `.log off` doesn't resume automatically. Messages sent while it was off are never added afterwards, and full disabling and blacklist restrictions still apply.

- Messages, dice results and image addresses are kept. With [log image saving](/en/manage/settings#image-settings) turned on, images can be cached locally and embedded when exporting HTML.
- When you stop, the log is uploaded to the log site automatically and a shareable replay link is returned; the log is also sent as a **group file**.
- The group file format is set by `.log type`: `txt` plain text (the default) or `html` a self-contained web page (with embedded images, which can be opened offline directly).

### QQ Official SN status line

The `.sn` status line at the top of QQ Official replies is only a stand-in for card names and repeats in every reply, so it is **not written to session logs**; the log only records the body of the reply. The chat window and `.link` forwarding still show the full reply.

### QQ Official stickers

- Custom emoji follow the selected image-host setting: original attachment URLs for QQ hosting, rehosted URLs for third-party or panel hosting, and `[图片]` for Do not upload. Image URLs use standard CQ codes in exports and uploads.
- QQ's built-in emoji appear as `[表情]` (emoji) in text records; their names aren't inferred from emoji IDs yet.
- Old `<faceType=…>` markers in earlier records are converted when exporting; custom stickers can only be restored as images if the record kept the image address, and those without an address are shown as `[图片]` (image).
- When the log site's "sticker image filter" is on, old `<faceType=…>` markers and their HTML-escaped forms are filtered too; with the filter off, the original text is kept.

## Recording Logs Only

A group admin sets the feature switches, then starts recording with the usual log permissions:

```text
.bot on
.bot log on
.bot roll off
.bot reply off
.bot plugin off
.log new 第一章
```

After that, use `.log off/on` to pause or resume and `.log end` to stop. To go back to normal use, turn `roll`, `reply` and `plugin` on again as needed. AI, welcome messages, forwarding and automation have their own switches; turn them off too if you don't need them. This setup does not disable all admin or fun commands.

## Session Timer

```
.log timer on/off   → turn the group's session timer on / off
.log time           → show the accumulated time of the current log
```

When on, `.log new/on/off/end` automatically start / pause / add up the session time.

## Log Site Upload

- Logs are uploaded to the official log site `log-api.dice.zone` by default, using the **DiceNext zstd JSON protocol** by default; existing installations keep the protocol they saved before.
- Change the address and protocol in [System settings → Cloud services → Log site](/en/manage/cloud-services#log-site). `dice/logsite_format` can be `dicenext` (default), `seal` (SealDice V1), `seal_v105` (Parquet) or `legacy` (the old multi-part txt POST); when connecting to a self-hosted site, choose the protocol that site supports.
- When the upload target is **not the official site**, the reply link carries the note "The configured log site is not the official site; please check the link's safety yourself."

## Web Management

### Differences in sending files between platforms

`.log export` only exports the file and doesn't upload to the log site. Group file support on OneBot / Milky depends on the connected protocol client. The QQ Official Bot uses the rich media file channel, but sending files is still subject to account permissions, platform limits and the upload result, so a successful local export doesn't mean the platform received the file.

If the platform refuses or the file doesn't arrive, use `.log get` to upload and get the replay link, or download it from the web management below. Having the QQ Official APIs connected is not the same as end-to-end verification with real credentials; see [Adapter Configuration](/en/config/adapter#limits-of-the-qq-official-bot).

### Downloading and managing in the panel

In the web panel under **Data → Session logs → Log management** you can:

- See the history of all groups (name / creator / start and end time / message count / space used) and sort by any column
- The space used includes the content actually stored in the log database plus that log's local images in `data/logs/images`; image size is shown separately
- Export TXT or Excel (CSV), and download the HTML web version
- Upload to the log site manually to get a link, or delete a record after a styled confirmation; deleting also removes the log messages and locally cached images

The panel's group management also offers **group file viewing and downloading**, so you can get log files sent during sessions back from there directly.

### Log preview

Choose **Preview** for a session log, a cross-group session or a log in group management to read it without uploading it to the log site. It is available in the web panel and in the App.

- **Preview** gives each character a color. **Chat** shows message bubbles, renders Markdown and formulas in bot replies, and lets you edit or delete single messages. **Edit** changes the log text directly.
- New messages are added while the log is being recorded. Turn off **Auto-scroll** to stay at the current position, or choose **Pause updates**.
- **Characters** sets names, types, colors and avatars, hides the messages of a character, or links several accounts of one person as one character.
- **Display options** hides commands, images, out-of-character lines, times, account IDs and more.
- **Import file** opens logs exported by other programs, including SealDice JSON, QQ TXT exports, SinaNya and Foundry VTT. **Export text** saves the current content of the page.

Changes on this page are not written back to the saved log and do not affect uploads. Character colors, avatars and display options are saved in the browser or on the device you use.

### Cross-group sessions

The **Cross-group sessions** tab on the same page lists all cross-group game sessions, 20 per page:

- Search by session name, session code, the name / ID of a joined group, GM or player; the search covers all sessions, not just the current page.
- Sort by status (in-progress sessions first by default), name, code, creation time or number of logs.
- The creation time is the time of the session's earliest log; it stays empty when there are no logs.
- Ending, deleting and exporting apply to the whole session. Deleting a session does not delete its logs; they remain in Log Management.

### Image source

In [Basic settings → Image hosting](/en/manage/settings#images-in-session-logs), choose QQ hosting (default), Do not upload, a third-party host, or panel links. This applies to new player messages and bot replies. Live logs carry CQ image codes from the selected source. Do not upload records only `[图片]`, including custom emoji. URLs missing from old records cannot be recovered.
