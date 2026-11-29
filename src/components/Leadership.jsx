import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { leaders } from "../data/leadership.js";
import "./leadership.css";

function BiographyDialog({ leader, onClose, opener }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      // Restore focus after the dialog is removed, including in React StrictMode.
      requestAnimationFrame(() => {
        if (!dialog.isConnected) opener?.focus({ preventScroll: true });
      });
    };
  }, [opener]);

  return (
    <dialog
      ref={dialogRef}
      className="leadership-dialog"
      aria-labelledby="leadership-bio-name"
      aria-describedby="leadership-bio-role"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="leadership-dialog-content">
        <button
          type="button"
          className="leadership-dialog-close"
          onClick={onClose}
          aria-label={`Close ${leader.name}’s biography`}
        >
          <X size={22} aria-hidden="true" />
        </button>
        <div className="leadership-full-portrait">
          <img
            src={leader.portrait}
            alt={`Portrait of ${leader.name} with his instrument`}
            width={leader.portraitWidth}
            height={leader.portraitHeight}
          />
        </div>
        <div className="leadership-biography">
          <p className="eyebrow">MEET OUR LEADERSHIP</p>
          <h2 id="leadership-bio-name">{leader.name}</h2>
          <p id="leadership-bio-role" className="leadership-bio-role">
            {leader.role}
          </p>
          <div className="leadership-bio-text">
            {leader.biography.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function Leadership() {
  const [selectedLeader, setSelectedLeader] = useState(null);
  const openerRef = useRef(null);
  const closeBiography = useCallback(() => setSelectedLeader(null), []);

  return (
    <section
      id="leadership"
      className="leadership-section section-shell"
      aria-labelledby="leadership-heading"
    >
      <div className="section-topline">
        <div>
          <p className="eyebrow">OUR LEADERSHIP</p>
          <h2 className="section-heading" id="leadership-heading">
            The people behind
            <br />
            the <em>possibilities.</em>
          </h2>
        </div>
        <p className="section-intro">
          A shared love of music. A commitment to helping others grow. Meet the
          people guiding Strings of Hope.
        </p>
      </div>
      <ul className="leadership-grid">
        {leaders.map((leader) => (
          <li key={leader.id}>
            <button
              type="button"
              className="leadership-card"
              aria-haspopup="dialog"
              aria-label={`Read ${leader.name}’s biography — ${leader.role}`}
              onClick={(event) => {
                openerRef.current = event.currentTarget;
                setSelectedLeader(leader);
              }}
            >
              <span className="leadership-card-photo">
                <img
                  src={leader.thumbnail}
                  alt=""
                  width="640"
                  height="640"
                  loading="lazy"
                />
              </span>
              <span className="leadership-card-details">
                <span className="leadership-card-name">{leader.name}</span>
                <span className="leadership-card-role">{leader.role}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {selectedLeader && (
        <BiographyDialog
          leader={selectedLeader}
          onClose={closeBiography}
          opener={openerRef.current}
        />
      )}
    </section>
  );
}
