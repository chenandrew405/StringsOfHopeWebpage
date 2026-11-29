import {
  DEFAULT_TIME_ZONE,
  isEventTime,
  normalizeEventValue,
  parseEventDate,
} from "./event-data.js";

/** Date-only values must not shift when viewed in a different time zone. */
export function formatEventDate(eventOrDate, options = {}) {
  const date = parseEventDate(
    typeof eventOrDate === "string" ? eventOrDate : eventOrDate?.date,
  );
  if (!date) return "--";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    ...options,
    timeZone: "UTC",
  }).format(date);
}

function formatClock(value) {
  if (!isEventTime(value)) return "--";
  const [hour, minute] = value.split(":").map(Number);
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""} ${hour >= 12 ? "PM" : "AM"}`;
}

export function formatEventTime(event) {
  if (!isEventTime(event.startTime) && !isEventTime(event.endTime)) return "--";
  return `${formatClock(event.startTime)} – ${formatClock(event.endTime)} ET`;
}

function zonedInstant(date, time, timeZone = DEFAULT_TIME_ZONE) {
  if (!parseEventDate(date) || !isEventTime(time)) return null;
  const target = Date.parse(`${date}T${time}:00Z`);
  let result = target;
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = Object.fromEntries(
      formatter
        .formatToParts(new Date(result))
        .map((part) => [part.type, part.value]),
    );
    const represented = Date.parse(
      `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`,
    );
    const adjustment = target - represented;
    result += adjustment;
    if (!adjustment) break;
  }
  return new Date(result);
}

export function getUpcomingEvents(events, now = new Date()) {
  return events
    .filter(
      (event) =>
        !parseEventDate(event.date) ||
        zonedInstant(event.date, event.endTime || "23:59", event.timeZone) >=
          now,
    )
    .sort((a, b) =>
      `${a.date ?? "9999-12-31"}T${a.startTime ?? "23:59"}`.localeCompare(
        `${b.date ?? "9999-12-31"}T${b.startTime ?? "23:59"}`,
      ),
    );
}

export function canDownloadCalendar(event) {
  return Boolean(
    parseEventDate(event.date) &&
    isEventTime(event.startTime) &&
    isEventTime(event.endTime) &&
    event.endTime > event.startTime,
  );
}

function escapeCalendarText(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,");
}

// RFC 5545 lines are at most 75 UTF-8 octets, including continuation spaces.
function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let output = "";
  let length = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (length + size > 75) {
      output += "\r\n ";
      length = 1;
    }
    output += character;
    length += size;
  }
  return output;
}

function calendarDate(date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

/** Uses UTC instants so calendar apps respect New York daylight saving time. */
export function createCalendarContent(event, now = new Date()) {
  if (!canDownloadCalendar(event))
    throw new Error(
      "A date, start time, and end time are required for a calendar download.",
    );
  const description = normalizeEventValue(event.description);
  const location = normalizeEventValue(event.location);
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Strings of Hope//Community Events//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${escapeCalendarText(event.id)}@stringsofhope.local`,
      `DTSTAMP:${calendarDate(now)}`,
      `DTSTART:${calendarDate(zonedInstant(event.date, event.startTime, event.timeZone))}`,
      `DTEND:${calendarDate(zonedInstant(event.date, event.endTime, event.timeZone))}`,
      `SUMMARY:${escapeCalendarText(event.title)}`,
      ...(description
        ? [`DESCRIPTION:${escapeCalendarText(description)}`]
        : []),
      ...(location ? [`LOCATION:${escapeCalendarText(location)}`] : []),
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(foldCalendarLine)
      .join("\r\n") + "\r\n"
  );
}

export function createCalendarDownload(event) {
  const blob = new Blob([createCalendarContent(event)], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${event.id.replace(/[^a-z0-9-]/gi, "-")}.ics`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
