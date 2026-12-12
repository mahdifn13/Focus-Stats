# Focus Stats

A glass-style statistics dashboard plugin for [Super Productivity](https://github.com/super-productivity/super-productivity).

## Features

- Period views: Today, Week, Month, Year, All years and Custom, with comparison against the previous period
- Growth trend, records, punchcard and habit tracking
- Breakdown donut by project or tag: hover a slice for its share and time, click it to list the tasks behind it
- Time entries table with sorting, search by task name and a Status column (Done, Late, Won't do, Open, Overdue)
- Custom range with explicit Apply, validation, and warnings for overlapping or unequal periods
- Light, dark and auto themes
- Share card export

## Screenshots


![Overview, dark theme](docs/screenshots/overview-dark.png)

| Breakdown: hover a slice                                 | Click a slice to see its tasks                     | Share card |
| -------------------------------------------------------- | -------------------------------------------------- | ---------- |
| ![Breakdown hover](docs/screenshots/breakdown-hover.png) | ![Task details](docs/screenshots/task-details.png) |   ![Share card](docs/screenshots/share_card.jpg)         |

![Time entries with search and status](docs/screenshots/time-entries.png)

![Custom range with comparison](docs/screenshots/custom-range.png)

*Screenshots use generated sample data.*

## Install

1. Zip the four files so they sit at the top level of the archive: `manifest.json`, `plugin.js`, `index.html`, `icon.svg`.
2. In Super Productivity, upload the zip in the plugin settings.

## Files

| File | Purpose |
|---|---|
| `manifest.json` | Plugin metadata and permissions |
| `plugin.js` | Runs inside the app: tells the dashboard when data changes and which theme is active |
| `index.html` | The dashboard (HTML, CSS and JavaScript in one file) |
| `icon.svg` | Plugin icon |

## Notes

- Requires Super Productivity 20.0.0 or newer.
- The Status column uses the task's `wontDoOn` field, which is not part of the documented plugin API, so it may change in future versions.
- Time estimates are not used.
