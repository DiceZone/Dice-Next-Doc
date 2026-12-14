# Performance

Open **System settings → Performance** in the web panel or App. If an action caused a slowdown, select **10 minutes**, then hover over or touch a chart to compare readings before and after the action. Switch to **30 or 60 minutes** to see whether usage fell again. Peaks cover only the selected interval.

## Identify the device

- **Core host** shows CPU usage, physical memory and swap on the machine running the core. In Docker, system counters visible to the container can differ from its limits.
- **Core process** shows resident memory (RSS) and process swap where available.
- **App on this device** appears only in the native client. Local readings stay on this device even when the core is remote. Adding RSS across processes can count shared pages twice.

Select **Hardware** at the top of **Performance** to see the host OS, CPU model and core count, memory, swap, file system and free space on the database volume. Unavailable details are hidden. When the core is remote, **Local browser** describes the device running the web panel. Its reported logical processor count, memory estimate and screen details stay on that device.

On the web dashboard, three pairs of live readings sit above the data volume in the server information card. Core memory shows resident memory above virtual address space. Reserved and mapped regions can make the latter much larger than physical RAM. It does not measure swap use. Disk writes appear above reads, and uploads above downloads. Hover over a reading for its full units.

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

Note the time, action and process peak, then check **System settings → Error logs** in the App for matching entries. Take a screenshot before restarting if you need to keep a chart.
