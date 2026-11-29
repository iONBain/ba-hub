# Auto-capture bank SMS with MacroDroid (free)

MacroDroid's free version allows 5 macros. You need one.

1. Install **MacroDroid** from Play Store; grant SMS permission. Disable battery optimisation for it.
2. New macro → **Trigger**: SMS Received → From: *Contacts/number* → enter bank sender patterns using `*`
   e.g. `*HDFCBK*`, `*ICICIB*`, `*SBIINB*`, `*AXISBK*`, `*KOTAKB*` (add one per bank, "any of").
3. **Action**: Connectivity → **HTTP Request**
   - Method: `POST`
   - URL: `YOUR_WEB_APP_URL?action=sms&token=YOUR_TOKEN&sender=[sms_number]`
   - Content body: `[sms_message]` (magic text)
   - Content type: `text/plain`
   - Tick "Follow redirects" (Apps Script redirects) and "Block next actions until complete" off.
4. Save and name it "Hub SMS". Send yourself a test: use another phone to send
   `Rs.100.00 debited from A/c XX1234 on 29-11-26 to VPA test@upi` — it should appear in Spends as NEW.

Notes
- OTP / promotional messages are ignored by the parser. Duplicates (same text) are skipped.
- Entries land as "NEW" in the app; tap ✓ to confirm or tap the row to fix category.
- Add or adjust merchant→category keywords in the `Rules` tab of the Sheet.
- Without the phone online, MacroDroid retries are not guaranteed; add a manual entry if one is missed.
