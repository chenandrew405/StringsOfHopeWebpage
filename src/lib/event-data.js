export const EVENT_CATEGORIES = ["Lessons", "Performances", "Community"];
export const DEFAULT_TIME_ZONE = "America/New_York";

export function normalizeEventValue(value) {
  if (value == null) return null;
  if (typeof value !== "string") return value;
  const text = value.trim();
  return !text || /^-{1,2}$/.test(text) ? null : text;
}

export function parseEventDate(value) {
  const text = normalizeEventValue(value);
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text))
    return null;
  const date = new Date(`${text}T12:00:00Z`);
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === text
    ? date
    : null;
}

export function isEventTime(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function validateEvents(input) {
  if (!Array.isArray(input) || input.length > 250) {
    throw new Error("Supply a list of up to 250 events.");
  }
  const ids = new Set();
  return input
    .map((event, index) => {
      const label = `Event ${index + 1}`;
      if (!event || typeof event !== "object")
        throw new Error(`${label}: invalid event.`);
      const result = {};
      for (const field of [
        "id",
        "title",
        "category",
        "date",
        "startTime",
        "endTime",
        "location",
        "description",
      ]) {
        const value = normalizeEventValue(event[field]);
        const required = ["id", "title", "category"].includes(field);
        if (value === null && required)
          throw new Error(`${label}: ${field} is required.`);
        if (value !== null && typeof value !== "string")
          throw new Error(`${label}: ${field} must be text or empty.`);
        if (value?.length > (field === "description" ? 4000 : 240))
          throw new Error(`${label}: ${field} is too long.`);
        result[field] = value;
      }
      if (!/^[a-z0-9][a-z0-9-]{0,119}$/.test(result.id) || ids.has(result.id)) {
        throw new Error(
          `${label}: use a unique lowercase ID with letters, numbers, and hyphens.`,
        );
      }
      ids.add(result.id);
      if (!EVENT_CATEGORIES.includes(result.category))
        throw new Error(`${label}: choose a valid category.`);
      if (result.date !== null && !parseEventDate(result.date))
        throw new Error(`${label}: choose a valid date or leave it empty.`);
      for (const field of ["startTime", "endTime"]) {
        if (result[field] !== null && !isEventTime(result[field]))
          throw new Error(`${label}: choose valid times or leave them empty.`);
      }
      if (
        result.startTime &&
        result.endTime &&
        result.endTime <= result.startTime
      ) {
        throw new Error(
          `${label}: end time must be after start time on the same day.`,
        );
      }
      if (event.featured !== undefined && typeof event.featured !== "boolean") {
        throw new Error(`${label}: featured must be true or false.`);
      }
      if (event.timeZone && event.timeZone !== DEFAULT_TIME_ZONE)
        throw new Error(`${label}: this schedule uses America/New_York.`);
      return {
        ...result,
        timeZone: DEFAULT_TIME_ZONE,
        featured: event.featured ?? false,
      };
    })
    .sort((a, b) =>
      `${a.date ?? "9999-12-31"}T${a.startTime ?? "23:59"}`.localeCompare(
        `${b.date ?? "9999-12-31"}T${b.startTime ?? "23:59"}`,
      ),
    );
}
