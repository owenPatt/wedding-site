import type { Page } from "./types";

export const PAYPAL_URL = "https://www.paypal.com/paypalme/OplusP";
export const AMAZON_WISHLIST_URL =
  "https://www.amazon.com/hz/wishlist/ls/3U2I72HKGCC2U?ref_=wl_share";
// FormSubmit alias for the RSVP inbox (keeps the real address out of the page source).
export const RSVP_FORM_ID = "32c5b5b988cc45d4bfdfe4d800a79754";
export const VENUE_NAME = "Fenton Township Banquet Hall";
export const VENUE_ADDRESS = "12060 Mantawahka Ave Fenton, MI 48430";
export const MAP_QUERY = encodeURIComponent(
  "12060 Mantawahka Ave Fenton, MI 48430",
);

export const pages: { id: Page; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "venue", label: "Venue" },
  { id: "rsvp", label: "RSVP" },
  { id: "gifts", label: "Gifts" },
];
