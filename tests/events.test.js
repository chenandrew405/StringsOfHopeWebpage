import test from "node:test";
import assert from "node:assert/strict";
import { validateEvents } from "../src/lib/event-data.js";
import {
  canDownloadCalendar,
  createCalendarContent,
  formatEventDate,
  formatEventTime,
  getUpcomingEvents,
} from "../src/lib/events.js";

const base = {
  id: "spring-recital",
  title: "Spring recital",
  category: "Performances",
};

test("missing calendar details normalize to null and display double hyphens", () => {
  const [event] = validateEvents([
    {
      ...base,
      date: "--",
      startTime: "",
      endTime: null,
      location: " -- ",
      description: null,
    },
  ]);
  for (const field of [
    "date",
    "startTime",
    "endTime",
    "location",
    "description",
  ])
    assert.equal(event[field], null);
  assert.equal(formatEventDate(event), "--");
  assert.equal(formatEventTime(event), "--");
  assert.equal(canDownloadCalendar(event), false);
  assert.throws(
    () => createCalendarContent(event),
    /required for a calendar download/,
  );
});

test("undated events remain visible after upcoming dated events", () => {
  const events = validateEvents([
    { ...base, id: "undated" },
    { ...base, id: "past", date: "2026-11-27" },
    {
      ...base,
      id: "future",
      date: "2026-12-05",
      startTime: "10:00",
      endTime: "11:00",
    },
    { ...base, id: "today", date: "2026-11-28" },
  ]);
  assert.deepEqual(
    getUpcomingEvents(events, new Date("2026-11-28T18:00:00Z")).map(
      (event) => event.id,
    ),
    ["today", "future", "undated"],
  );
});

test("partly entered times do not enable calendar downloads", () => {
  const [event] = validateEvents([
    { ...base, date: "2026-12-05", startTime: "10:00" },
  ]);
  assert.equal(formatEventTime(event), "10 AM – -- ET");
  assert.equal(canDownloadCalendar(event), false);
  assert.equal(
    formatEventDate(event, { day: undefined, month: "short" }),
    "Dec",
  );
  assert.equal(
    formatEventDate(event, { month: undefined, day: "numeric" }),
    "5",
  );
});

test("invalid dates and reversed times still fail validation", () => {
  assert.throws(
    () => validateEvents([{ ...base, date: "2027-02-29" }]),
    /valid date/,
  );
  assert.throws(
    () => validateEvents([{ ...base, startTime: "24:00" }]),
    /valid times/,
  );
  assert.throws(
    () => validateEvents([{ ...base, startTime: "15:00", endTime: "14:00" }]),
    /after start/,
  );
  assert.throws(
    () => validateEvents([{ ...base, title: "--" }]),
    /title is required/,
  );
});

test("calendar downloads preserve Eastern daylight saving time and omit null fields", () => {
  for (const [date, expected] of [
    ["2026-12-05", "20261205T150000Z"],
    ["2027-07-10", "20270710T140000Z"],
  ]) {
    const [event] = validateEvents([
      { ...base, date, startTime: "10:00", endTime: "11:00" },
    ]);
    const calendar = createCalendarContent(
      event,
      new Date("2026-11-28T18:00:00Z"),
    );
    assert.ok(calendar.includes(`DTSTART:${expected}\r\n`));
    assert.ok(calendar.includes("SUMMARY:Spring recital\r\n"));
    assert.doesNotMatch(
      calendar,
      /DESCRIPTION:|LOCATION:|null|undefined|Sample/,
    );
  }
});
