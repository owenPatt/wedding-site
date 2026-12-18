import { useState, type FormEvent } from "react";
import { PageIntro } from "../components/PageIntro";
import { RSVP_BACKUP_EMAIL, RSVP_ENDPOINT } from "../config";

type Status = "idle" | "sending" | "failed";

async function sendRsvp(body: URLSearchParams): Promise<void> {
  // A form-encoded POST is a "simple" CORS request, so Apps Script accepts it
  // without a preflight. The response is JSON: { ok: true } once the row is saved.
  const response = await fetch(RSVP_ENDPOINT, { method: "POST", body });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const result = (await response.json()) as { ok?: boolean; error?: string };
  if (!result.ok) throw new Error(result.error ?? "RSVP was not saved");
}

function backupMailto(data: URLSearchParams): string {
  const lines: string[] = [];
  data.forEach((value, key) => {
    if (!key.startsWith("_") && value.trim()) lines.push(`${key}: ${value}`);
  });
  const subject = encodeURIComponent("Wedding RSVP");
  const body = encodeURIComponent(lines.join("\n"));
  return `mailto:${RSVP_BACKUP_EMAIL}?subject=${subject}&body=${body}`;
}

export function RsvpPage() {
  const [guestCount, setGuestCount] = useState(1);
  const [isDeclining, setIsDeclining] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [fallbackLink, setFallbackLink] = useState("");

  // Guest 1 is the person filling out the form, so we only ask for guests 2+.
  const additionalGuests = isDeclining
    ? []
    : Array.from({ length: guestCount - 1 }, (_, i) => i + 2);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const data = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => {
      if (typeof value === "string") data.append(key, value);
    });

    setStatus("sending");
    try {
      try {
        await sendRsvp(data);
      } catch {
        // One automatic retry after a short pause.
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await sendRsvp(data);
      }
      window.location.hash = "thank-you";
    } catch {
      setFallbackLink(RSVP_BACKUP_EMAIL ? backupMailto(data) : "");
      setStatus("failed");
    }
  }

  const sending = status === "sending";

  return (
    <>
      <PageIntro
        eyebrow="Kindly reply"
        title="Will you join us?"
        text="Please send one response for each invited guest by May 1, 2027."
      />
      <section className="rsvp-wrap">
        <form onSubmit={handleSubmit}>
          <input
            className="honeypot"
            type="text"
            name="_honey"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <label>
            Full name
            <input name="Name" type="text" autoComplete="name" required />
          </label>
          <label>
            Email address
            <input name="Email" type="email" autoComplete="email" required />
          </label>
          <fieldset>
            <legend>Will you be attending?</legend>
            <label className="radio-label">
              <input
                name="Attending"
                type="radio"
                value="Joyfully accepts"
                required
                onChange={() => setIsDeclining(false)}
              />{" "}
              Joyfully accepts
            </label>
            <label className="radio-label">
              <input
                name="Attending"
                type="radio"
                value="Regretfully declines"
                onChange={() => setIsDeclining(true)}
              />{" "}
              Regretfully declines
            </label>
          </fieldset>

          {!isDeclining && (
            <label>
              Number attending
              <select
                name="Guest count"
                value={guestCount}
                onChange={(event) => setGuestCount(Number(event.target.value))}>
                <option value="1">1 guest</option>
                <option value="2">2 guests</option>
                <option value="3">3 guests</option>
                <option value="4">4 guests</option>
              </select>
            </label>
          )}

          {additionalGuests.map((guestNumber) => (
            <label key={guestNumber}>
              Guest {guestNumber} full name
              <input
                name={`Guest ${guestNumber} name`}
                type="text"
                autoComplete="off"
                required
              />
            </label>
          ))}

          <label>
            Dietary needs or a note for us
            <textarea name="Message" rows={5} />
          </label>

          {status === "failed" && (
            <p className="form-error" role="alert">
              Sorry, we couldn't save your RSVP just now.{" "}
              {fallbackLink ? (
                <>
                  Please <a href={fallbackLink}>email it to us instead</a>; your
                  answers are already filled in.
                </>
              ) : (
                <>Please try again in a few minutes.</>
              )}
            </p>
          )}

          <button className="primary-button" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send our RSVP"}
          </button>
        </form>
      </section>
    </>
  );
}
