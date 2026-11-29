import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Plus,
  X,
} from "lucide-react";
import {
  canDownloadCalendar,
  createCalendarDownload,
  formatEventDate,
  formatEventTime,
  getUpcomingEvents,
} from "../lib/events";
import { EVENT_CATEGORIES, validateEvents } from "../lib/event-data.js";

const categories = ["All events", ...EVENT_CATEGORIES];

function EmptySchedule({ preview }) {
  return (
    <div role="group" aria-label="No events scheduled">
      {Array.from({ length: preview ? 2 : 5 }, (_, index) => (
        <div className="schedule-event" aria-hidden="true" key={index}>
          <div className="schedule-date">
            <span>--</span>
            <strong>--</strong>
          </div>
          <div className="schedule-event-main">
            <span className="schedule-event-category">--</span>
            <h3>--</h3>
            <div className="schedule-event-meta">
              <span>
                <Clock3 size={14} /> --
              </span>
              <span>
                <MapPin size={14} /> --
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EventDetails({ event, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog.showModal();
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.removeEventListener("close", handleClose);
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="schedule-dialog"
      aria-labelledby="event-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="schedule-dialog-content">
        <button
          type="button"
          className="section-icon-button schedule-dialog-close"
          onClick={onClose}
          aria-label="Close event details"
        >
          <X size={22} />
        </button>
        <span className="eyebrow">{event.category}</span>
        <h3 id="event-dialog-title">{event.title}</h3>
        <p>{event.description || "--"}</p>
        <div className="schedule-detail-list">
          <span>
            <CalendarDays size={18} />
            {formatEventDate(event, {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
          <span>
            <Clock3 size={18} />
            {formatEventTime(event)}
          </span>
          <span>
            <MapPin size={18} />
            {event.location || "--"}
          </span>
        </div>
        {canDownloadCalendar(event) && (
          <button
            type="button"
            className="button button-primary"
            onClick={() => createCalendarDownload(event)}
          >
            <Plus size={17} /> Add to my calendar
          </button>
        )}
      </div>
    </dialog>
  );
}

export default function Schedule({ preview = false }) {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [category, setCategory] = useState("All events");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const closeEvent = useCallback(() => setSelectedEvent(null), []);
  const Heading = preview ? "h2" : "h1";

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    fetch("/data/events.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load events");
        return response.json();
      })
      .then((data) => {
        setEvents(getUpcomingEvents(validateEvents(data)));
        setStatus("ready");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (
      !preview &&
      status === "ready" &&
      window.location.hash.startsWith("#event-")
    ) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, [preview, status]);

  const filteredEvents = events.filter(
    (event) => category === "All events" || event.category === category,
  );
  const visibleEvents = preview ? filteredEvents.slice(0, 2) : filteredEvents;

  return (
    <section
      className={`schedule-section${preview ? " schedule-preview" : ""}`}
      id="schedule"
      aria-labelledby="schedule-heading"
    >
      <div className="section-shell">
        <div className="section-topline">
          <div>
            <p className="eyebrow">
              <span /> MARK YOUR CALENDAR
            </p>
            <Heading className="section-heading" id="schedule-heading">
              Good things are
              <br />
              on the horizon.
            </Heading>
          </div>
          <p className="section-intro">
            A first lesson. A shared stage. A room full of possibility.
            <br className="schedule-desktop-break" /> Find your next moment with
            Strings of Hope.
          </p>
        </div>

        <div className="schedule-toolbar">
          {!preview && events.length > 0 && (
            <div className="schedule-filters" aria-label="Filter events">
              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={
                    category === item
                      ? "schedule-filter active"
                      : "schedule-filter"
                  }
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          <span className="schedule-preview-label">
            <span /> Upcoming events
          </span>
        </div>

        {status === "loading" && (
          <p className="schedule-empty" role="status">
            Getting the calendar ready…
          </p>
        )}
        {status === "error" && (
          <div className="schedule-empty" role="alert">
            <p>We couldn’t load the calendar. Please try again.</p>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setAttempt((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        )}
        {status === "ready" && (
          <>
            <div className="schedule-events" aria-live="polite">
              {visibleEvents.length === 0 && (
                <EmptySchedule preview={preview} />
              )}
              {visibleEvents.map((event) => {
                const day = formatEventDate(event, {
                  month: undefined,
                  day: "numeric",
                });
                const month = formatEventDate(event, {
                  month: "short",
                  day: undefined,
                });
                return (
                  <article
                    className="schedule-event"
                    id={`event-${event.id}`}
                    key={event.id}
                  >
                    <div
                      className="schedule-date"
                      aria-label={formatEventDate(event)}
                    >
                      <span>{month}</span>
                      <strong>{day}</strong>
                    </div>
                    <div className="schedule-event-main">
                      <span
                        className={`schedule-event-category schedule-category-${event.category.toLowerCase()}`}
                      >
                        {event.category}
                      </span>
                      <h3>
                        {preview ? (
                          <a href={`/schedule#event-${event.id}`}>
                            {event.title}
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedEvent(event)}
                          >
                            {event.title}
                          </button>
                        )}
                      </h3>
                      <div className="schedule-event-meta">
                        <span>
                          <Clock3 size={14} />
                          {formatEventTime(event)}
                        </span>
                        <span>
                          <MapPin size={14} />
                          {event.location || "--"}
                        </span>
                      </div>
                    </div>
                    {preview ? (
                      <a
                        className="schedule-event-action"
                        href={`/schedule#event-${event.id}`}
                        aria-label={`View ${event.title} in the full schedule`}
                      >
                        <ArrowRight size={21} />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="schedule-event-action"
                        aria-label={`View details for ${event.title}`}
                        onClick={() => setSelectedEvent(event)}
                      >
                        <ArrowRight size={21} />
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}
        <div className="schedule-bottom">
          {status === "ready" && events.length > 0 && (
            <p>
              All event times are shown in Eastern Time. We can’t wait to see
              you.
            </p>
          )}
          {preview && (
            <a href="/schedule" className="schedule-view-all">
              View full schedule
              <ArrowRight size={16} />
            </a>
          )}
        </div>
      </div>
      {selectedEvent && (
        <EventDetails event={selectedEvent} onClose={closeEvent} />
      )}
    </section>
  );
}
