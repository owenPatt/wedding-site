import { useState } from "react";
import { PageIntro } from "../components/PageIntro";
import { RSVP_FORM_ID } from "../config";

const THANK_YOU_URL = `${window.location.origin}${import.meta.env.BASE_URL}#thank-you`;

export function RsvpPage() {
  const [guestCount, setGuestCount] = useState(1);
  const [isDeclining, setIsDeclining] = useState(false);

  // Guest 1 is the person filling out the form, so we only ask for guests 2+.
  const additionalGuests = isDeclining
    ? []
    : Array.from({ length: guestCount - 1 }, (_, i) => i + 2);

  return (
    <>
      <PageIntro
        eyebrow="Kindly reply"
        title="Will you join us?"
        text="Please send one response for each invited guest by May 1, 2027."
      />
      <section className="rsvp-wrap">
        <form action={`https://formsubmit.co/${RSVP_FORM_ID}`} method="POST">
          <input type="hidden" name="_subject" value="New wedding RSVP" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_next" value={THANK_YOU_URL} />
          <input
            className="honeypot"
            type="text"
            name="_honey"
            tabIndex={-1}
            autoComplete="off"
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
          <button className="primary-button" type="submit">
            Send our RSVP
          </button>
        </form>
      </section>
    </>
  );
}
