/**
 * Wedding RSVP receiver: saves each RSVP as a row in the Google Sheet this
 * script is attached to.
 *
 * Setup:
 *   1. Create a Google Sheet (e.g. "Wedding RSVPs").
 *   2. Extensions -> Apps Script. Replace the contents with this file and save.
 *   3. Deploy -> New deployment -> Web app.
 *        Execute as: Me    Who has access: Anyone
 *      Approve the Sheets permission it asks for.
 *   4. Copy the URL ending in /exec into RSVP_ENDPOINT in src/config.ts.
 *
 * To update later, use Deploy -> Manage deployments -> Edit -> New version,
 * which keeps the same URL.
 */

const SHEET_NAME = 'RSVPs';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const params = (e && e.parameter) || {};

    // Bots fill in the hidden honeypot field; pretend success and save nothing.
    if (params._honey) {
      return json_({ ok: true });
    }

    const sheet = getSheet_();
    const fields = Object.keys(params).filter(function (key) {
      return key.charAt(0) !== '_';
    });

    // Header row: Timestamp plus every field we've ever received, in order.
    let headers = sheet.getLastRow() > 0
      ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      : ['Timestamp'];
    const missing = fields.filter(function (f) { return headers.indexOf(f) === -1; });
    if (missing.length || sheet.getLastRow() === 0) {
      headers = headers.concat(missing);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const row = headers.map(function (h) {
      if (h === 'Timestamp') return new Date();
      return params[h] !== undefined ? params[h] : '';
    });
    sheet.appendRow(row);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Lets you open the /exec URL in a browser to confirm the deployment is live.
function doGet() {
  return json_({ ok: true, message: 'RSVP endpoint is running.' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
