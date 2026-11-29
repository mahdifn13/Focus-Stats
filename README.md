# Focus Stats

A glass-style stats dashboard plugin for [Super Productivity](https://super-productivity.com/).
It reads your tasks, projects, tags and habits and shows how your focus time
changes from one period to the next.

![Dark theme](docs/screenshot-dark.png)

## Features

- **Today, Week, Month, Year and Custom** periods, with navigation to earlier periods
- **Compare switch**: compare with the previous period, or with any period you pick in Custom
  (the current, unfinished period is compared with the same number of elapsed days)
- Daily goal line and a "goal days" counter
- Focus time chart, breakdown by **project or tag**, weekday averages
- **Growth trend** over the last 12 weeks or months
- **Activity map** (3, 6 or 12 months), **records**, and a **completion punchcard**
- **Habits** from your simple counters (or from repeating tasks if you have no counters)
- Task counters: completed, overdue, completed late
- Sortable, paged table of time entries
- Follows the light or dark theme of the app

## Install

1. Download `focus-stats-<version>.zip` from the [Releases](../../releases) page.
2. In Super Productivity open **Settings → Plugins → Choose Plugin File** and pick the ZIP.

## Privacy

The plugin runs in a sandboxed iframe and has no network access. Everything it shows is
computed inside the app. It declares no data sharing.

## How numbers are counted

- Time is read from each task's `timeSpentOnDay`. Subtasks are skipped because their time
  is already included in the parent task, so nothing is counted twice.
- A task with several tags counts for each of its tags in the tag breakdown; the total in
  the middle of the chart is the real total.
- Weeks start on Monday.
- The completion punchcard shows when tasks were completed, not when you focused, because
  Super Productivity stores tracked time per day, not per hour.

## Development

There is no build step. The plugin is four files in `plugin/`.

```bash
GH_USER=yourname ./scripts/build.sh   # builds dist/*.zip and prints the SHA-256
```

Opening `plugin/index.html` in a browser (outside the app) shows the dashboard with demo
data, which is handy for working on the design.

## Requirements

Super Productivity 20.0.0 or newer.

## License

[MIT](LICENSE)

