# Updating the Strings of Hope schedule

The website reads its schedule from `public/data/events.json`. The calendar is currently empty. Until events are added, the Home preview and Schedule page show blank rows marked `--`.

## Use the local editor

1. From the project directory, run `npm run schedule`.
2. Open the address printed in the terminal, normally `http://127.0.0.1:4174`.
3. Add events, update their details, or remove events. Each event needs a unique lowercase ID, such as `spring-recital`.
4. Enter the confirmed details. Dates, times, locations, and descriptions can be left empty; they are saved as `null` and displayed as `--`. All times use Eastern Time (`America/New_York`); when both times are entered, the end must be later on the same day.
5. Click **Save schedule**. Your changes are written to `public/data/events.json`.
6. Refresh your development website to see the new schedule, or run `npm run build` and publish the updated `dist` directory.

Press Ctrl+C in the editor's terminal when finished. Unsaved edits stay in the open browser tab only. The editor runs on the local loopback interface and verifies the origin and a session token before accepting writes; it is a development tool, not a public administration system. Do not put it behind a public proxy. If port 4174 is busy, run `SCHEDULE_PORT=4175 npm run schedule`.

## Edit the source file directly

Each event is an object in the JSON array:

```json
{
  "id": "spring-recital",
  "title": "Our spring recital",
  "category": "Performances",
  "date": null,
  "startTime": null,
  "endTime": null,
  "timeZone": "America/New_York",
  "location": null,
  "description": null,
  "featured": false
}
```

- Categories are `Lessons`, `Performances`, or `Community`.
- Dates use `YYYY-MM-DD`; times use the 24-hour `HH:mm` format.
- Use `null` for information that has not been entered. Blank strings and `--` are also normalized to `null`. Undated events appear after dated upcoming events.
- Keep an event's ID stable after publishing so calendar imports recognize it.
- `featured` is available for editorial organization and future promotion; the public schedule is ordered by date.
- Calendar downloads are available only when the date, start time, and end time are all entered. They convert Eastern Time to UTC, including daylight saving time, and omit missing descriptions or locations.

## Configure the Join contact

`public/data/site.json` sets `"contactEmail": "chenandrew405@gmail.com"`. The Join form prepares an email addressed there in the visitor's email app. The visitor reviews and sends it in that app; the website does not send mail through a server. Update `contactEmail`, then rebuild and deploy, to change the recipient.

Do not put credentials, private student information, or internal contact lists in `public/data`: these files are public website assets.
