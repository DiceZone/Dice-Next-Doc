# Performance

Open **System settings → Performance** and inspect the charts before and after a slowdown. Each peak covers only samples in the displayed interval.

- **Web panel** offers the last 10, 30 or 60 minutes. Start with the short view, then widen the interval to see whether usage fell again.
- **[Native App](/en/guide/app)** shows the last 60 minutes. A process that started less than an hour ago has a shorter history.

## Identify the device

- **Core host** shows CPU usage, physical memory and swap on the machine running the core. In Docker, system counters visible to the container can differ from its limits.
- **Core process** shows resident memory (RSS) and process swap where available.
- **App on this device** appears only in the native client. Local readings stay on this device even when the core is remote. Adding RSS across processes can count shared pages twice.

Select **Hardware** at the top of the web page or the bottom of the App page to see the host OS, CPU model and core count, memory, swap, file system and free space on the database volume. Unavailable details are hidden. When the core is remote, **Local browser** describes the device running the web panel. Its reported logical processor count, memory estimate and screen details stay on that device.

On the web dashboard, three pairs of live readings sit above the data volume in the server information card. Core memory shows resident memory above virtual address space. Reserved and mapped regions can make the latter much larger than physical RAM. It does not measure swap use. Disk writes appear above reads, and uploads above downloads. Hover over a reading for its full units.

## Check file sizes and free up space

**Performance → File sizes** shows the core binary and data files separately. Data includes the data, configuration and update download directories, plus any separately configured database files. The disk chart covers the entire partition. When connected to a remote core, scanning and cleanup both run on that host.

Open **Storage management** from Performance or the App’s system settings. Opening the page starts a scan. Select **Scan again** for a fresh list. Each category shows its file count and size. Nothing is selected by default.

You can remove program logs older than seven days, temporary group downloads older than one hour, and temporary image exports and incomplete updates older than 24 hours. Keep any logs needed for troubleshooting. Databases, backups, session logs, chat and session images, and complete update packages are preserved.

Select categories, review the estimated space, then choose **Clear selected** and confirm. Deletion is permanent. If the list changes, review it and select again. Restricted administrators have read-only access. If prompted, update the connected core first.

## Read the charts

Charts show load averages, CPU usage, RAM and swap, disk usage and I/O, network traffic, then core process memory.

The single column shows **system RAM and swap** on one chart, with both lines measured in bytes. The core and App each have their own chart for resident memory and swap. Select a legend item to isolate a smaller line and select it again to restore the others. Peaks can occur at different times.

| Metric | Scope |
| --- | --- |
| Disk usage | Used space, total space and percentage on the volume containing the main database |
| Disk I/O | Read and write rates in bytes per second for disks visible to the core host |
| Network | Incoming and outgoing bytes per second on non-loopback interfaces. Virtual adapters and tunnels can count traffic more than once |
| Load average | System load over 1, 5 and 15 minutes, shown alongside CPU usage. Unavailable on Windows |

Rates use the change in byte counts divided by actual elapsed time. Wait one sample after startup, a device change or a counter reset.

When the core runs on Android, the dashboard hides unavailable readings such as disk I/O and network rates. **Performance** hides curves with no readings in the selected interval, including load averages, and shows a single notice. Metrics reappear as soon as data is available. When an Android phone connects to a remote core, the remote host determines which system metrics are available.

The core and App each take a sample about every 5 seconds from startup and keep one hour in memory. Closing the page does not stop sampling. Restarting a process clears its own charts. Gaps indicate missed samples. Check the last sample time if disconnected. With older cores only some metrics are available and charts begin when you open the page.

**0** is a measured zero. **—** means no reading is available. On Linux and Android, process swap uses `VmSwap` for private anonymous pages and may include zRAM. Windows shows system paging file usage. macOS lists compressed memory separately. Process swap is unavailable on Windows and macOS.

## Download a diagnostic report in the App

1. Note what you did, the time of the slowdown and your time zone. **Before restarting**, scroll to the bottom of Performance, tap **Download performance history** and save `DiceNext-performance-*.html`.
2. Open the report offline in a browser. Compare the core and App versions, actual sampling intervals, trends, averages, peaks and peak times. Expand the details for individual samples. Times are in **UTC**. Hardware details depend on what the system provides.
3. Download matching logs separately under **System settings → Error logs**. Review the device details and remove passwords, keys and session data from logs before sharing.
