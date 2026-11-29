import Wordmark from "./Wordmark.jsx";
import "./collaboration.css";

export default function Collaboration() {
  return (
    <section
      id="collaboration"
      className="collaboration-section"
      aria-label="Our collaboration"
    >
      <div className="collaboration-card">
        <p className="eyebrow">IN COLLABORATION</p>
        <div
          className="collaboration-lockup"
          role="img"
          aria-label="Strings of Hope in collaboration with UstartTeaching"
        >
          <Wordmark className="collaboration-wordmark" />
          <span className="collaboration-cross" aria-hidden="true">
            ×
          </span>
          <img
            className="collaboration-partner"
            src="/images/partners/ustart-teaching.png"
            alt=""
            width="508"
            height="152"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
