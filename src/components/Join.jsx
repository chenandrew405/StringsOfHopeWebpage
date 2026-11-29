import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Heart,
  Music2,
  Sparkles,
  Users,
  X,
} from "lucide-react";

const roles = [
  {
    id: "family",
    label: "For families",
    detail: "Help a young musician find their start.",
    icon: Music2,
    formLabel: "A parent or guardian",
  },
  {
    id: "volunteer",
    label: "For volunteers",
    detail: "Share your time. Make a difference.",
    icon: Heart,
    formLabel: "A potential volunteer",
  },
  {
    id: "partner",
    label: "For partners",
    detail: "Help us make music more accessible.",
    icon: Users,
    formLabel: "A potential partner",
  },
];

function InquiryDialog({ initialRole, onClose }) {
  const dialogRef = useRef(null);
  const [role, setRole] = useState(initialRole);
  const [contactEmail, setContactEmail] = useState(null);
  const [contactStatus, setContactStatus] = useState("loading");
  const [prepared, setPrepared] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog.showModal();
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    const controller = new AbortController();
    fetch("/data/site.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load contact details");
        return response.json();
      })
      .then((data) => {
        if (
          typeof data?.contactEmail !== "string" ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)
        ) {
          throw new Error("No contact address configured");
        }
        setContactEmail(data.contactEmail);
        setContactStatus("ready");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setContactStatus("error");
      });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      controller.abort();
      dialog.removeEventListener("close", handleClose);
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!contactEmail) return;
    const data = new FormData(event.currentTarget);
    const subject = `Strings of Hope inquiry — ${roles.find((item) => item.id === role).label}`;
    const message = `STRINGS OF HOPE — INQUIRY\n\nName: ${data.get("name").trim()}\nEmail: ${data.get("email").trim()}\nInterest: ${roles.find((item) => item.id === role).formLabel}\n\n${data.get("message").trim() || "I would love to learn more about getting involved."}`;
    window.location.href = `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    setPrepared(true);
  }

  return (
    <dialog
      ref={dialogRef}
      className="join-dialog"
      aria-labelledby="join-dialog-heading"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="join-dialog-content">
        <button
          type="button"
          className="section-icon-button join-dialog-close"
          onClick={onClose}
          aria-label="Close interest form"
        >
          <X size={22} />
        </button>
        <span className="eyebrow">LET’S MAKE SOMETHING BEAUTIFUL</span>
        <h3 id="join-dialog-heading">Your part starts here.</h3>
        <p>Tell us a little about how you’d like to get involved.</p>
        <form
          className="join-form"
          onSubmit={handleSubmit}
          onChange={() => setPrepared(false)}
        >
          <label>
            I’m interested as
            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              name="role"
            >
              {roles.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.formLabel}
                </option>
              ))}
            </select>
          </label>
          <div className="join-form-row">
            <label>
              Your name{" "}
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                maxLength={100}
                placeholder="Alex Morgan"
                pattern={".*\\S.*"}
              />
            </label>
            <label>
              Email address{" "}
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="alex@example.com"
              />
            </label>
          </div>
          <label>
            A little about your interest{" "}
            <span className="join-optional">(optional)</span>
            <textarea
              name="message"
              rows={3}
              maxLength={2000}
              placeholder="I’d love to learn more about lessons, volunteering, or ways to help…"
            />
          </label>
          <p className="join-form-note">
            Parents and guardians: please use your own contact details and leave
            children’s personal information out of this form.
          </p>
          <div className="join-email-note" role="status">
            {contactStatus === "loading" && "Loading contact details…"}
            {contactStatus === "error" &&
              "We couldn’t load the contact address. Please close and reopen this form to try again."}
            {contactEmail && (
              <>
                This opens an email to{" "}
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Review
                and send it in your email app.
              </>
            )}
          </div>
          <button
            className="button button-primary join-submit"
            type="submit"
            disabled={contactStatus !== "ready"}
          >
            Prepare an email <ArrowRight size={17} />
          </button>
          {prepared && (
            <p className="join-form-success" role="status">
              <Check size={18} />
              Your email app has been requested. Send the email there to deliver
              your inquiry.
            </p>
          )}
        </form>
      </div>
    </dialog>
  );
}

export default function Join() {
  const [selectedRole, setSelectedRole] = useState(null);
  const closeInquiry = useCallback(() => setSelectedRole(null), []);

  return (
    <section className="join-section" id="join" aria-labelledby="join-heading">
      <div className="section-shell">
        <div className="join-panel">
          <div className="join-decoration" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="join-copy">
            <p className="eyebrow">
              <span /> THERE’S A PLACE FOR YOU HERE
            </p>
            <h2 className="section-heading" id="join-heading">
              Every great story
              <br />
              starts with a <em>first note.</em>
            </h2>
            <p>
              Whether you’re here to learn, lend a hand, or help open a door —
              let’s make something beautiful together.
            </p>
            <button
              type="button"
              className="button join-main-button"
              onClick={() => setSelectedRole("family")}
            >
              Join our community <ArrowRight size={18} />
            </button>
            <span className="join-welcome">
              <Sparkles size={14} /> A little curiosity is all you need.
            </span>
          </div>
          <div className="join-roles">
            {roles.map(({ id, label, detail, icon: Icon }) => (
              <button
                type="button"
                className="join-role"
                key={id}
                onClick={() => setSelectedRole(id)}
              >
                <span className="join-role-icon">
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <span className="join-role-copy">
                  <strong>{label}</strong>
                  <span>{detail}</span>
                </span>
                <ArrowRight size={19} />
              </button>
            ))}
          </div>
        </div>
      </div>
      {selectedRole && (
        <InquiryDialog initialRole={selectedRole} onClose={closeInquiry} />
      )}
    </section>
  );
}
