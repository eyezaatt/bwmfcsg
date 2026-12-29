# BWM matchday setup

Use one standalone Google Apps Script project owned by your sole admin account. Keep the project private. It has two separate, versioned deployments sharing Script Properties. The public version must contain only Reader.gs. Never make the admin version public.

## 1. Public reader

1. In Google Apps Script, create a blank project named BWM Matchday. Replace the contents of Code.gs with Reader.gs only. Save.
2. Choose Deploy → New deployment → Web app. Description **Public reader**. Execute as **Me**, access **Anyone**. Deploy. If anonymous access is unavailable, stop here. Do not change sharing on the spreadsheet.
3. Save the public /exec URL. Check it signed out. It should return JSON with a null match. Keep this deployment pinned to its original version. Do not update it when saving admin changes.

## 2. Private controls

1. In that same project **replace** the contents of Code.gs with Admin.gs. The private download has the workbook ID filled in. Repository users must replace YOUR_PRIVATE_SHEET_ID with the ID from the database URL. Create an HTML file called Panel and replace its contents with Panel.html.
2. Save. Choose Deploy → **New deployment** → Web app. Description **Private admin**. Execute as **Me**. Who has access **Only myself**. Review Google's permissions and authorise only with the owner account. Bookmark this second /exec URL on your phone. Verify that it is inaccessible signed out. Never put this URL or the workbook ID in config.js.
3. Recheck the first URL signed out. Send only that public reader URL to the site maintainer or set liveURL in config.js on the website branch to that URL. Merge the website changes. Do not use the /dev URL.

## Matchday

Setup immediately publishes the fixture. Only enter public football details. Use the same opponent spelling and season as Overall Matches. Set the scheduled date and time in Singapore time and both half lengths in minutes. Tap Kick off on the whistle. Tap the relevant goal button, optionally enter a scorer and assist, then Save event. The time is recorded at save. Use the event selector for cards and substitutions. Enter total minutes and seconds for adjustments. Half time and full time are manual. At half time you can shorten the second half. Undo reverses one saved action before publication. Reload after uncertain saves.

After FT verify the timeline and score before publishing. Publication locks the result. It fills blank H–K for a unique date, format and opponent or writes D–K in the next slot under the last matching season heading in Overall Matches. Leave the serial numbers and other columns to the workbook. Enter shootout results manually in the workbook instead of publishing a draw. Use Close match after publishing to clear the live board. Only the current match is retained. Cards and substitutions are not archived in Overall Matches.

The homepage and #live poll every 15 seconds while visible, subject to Google service quotas, network delay and browser throttling. The regular CSV refresh is separate and can take several minutes. If a save fails or a feed stalls, check the panel before repeating an action. The private script stores one current snapshot and one undo snapshot in Script Properties. Each is limited to 8,900 bytes.

Run the local mock tests with `node matchday/check.cjs`. They never write to Google.
