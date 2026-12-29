# Benchwarmers FC Singapore

Static website for https://eyezaatt.github.io/bwmfcsg/. No build, backend or API key required. Serve the parent folder with `python3 -m http.server 8000` and open http://localhost:8000/bwmfcsg/. Hash links such as #players work on direct visits.

## Connect Google Sheets

Use a dedicated spreadsheet containing only information approved for public release. Create any of these tabs with the exact first row shown. Use one column per field. Keep dates as plain text in YYYY-MM-DD format and season labels consistent across tabs.

| Config key | Headers | Rows |
| --- | --- | --- |
| matches | date,season,opponent,for,against,time,venue | One match per row. Leave both score cells empty for a fixture. Enter both whole numbers for a result, club first. Optional time in Singapore local time and venue. |
| players | date,season,player,goals,assists | One player per match per row. Enter explicit whole numbers including zeros. Use unique and consistent display names. |
| squad | player,position | One current member per row. Position optional. |
| media | title,url | One public HTTPS link per row. |

1. In Google Sheets choose File → Share → Publish to web. Select an individual tab and Comma-separated values (.csv). Enable automatic republishing. Repeat for each public tab.
2. Paste each published CSV URL into its matching empty string in config.js. Use the published URL ending in output=csv, not an edit link. Verify each opens signed out. Leave unused feeds blank. Never put secrets in this repository.
3. Commit config.js. The browser requests feeds on load and every five minutes. Google may take additional time to republish. Subsequent row edits require no deployment. Invalid rows reject the entire affected feed with a warning and retain any previously loaded values in the current session.

The filters intersect. Contributions equal goals plus assists. Ties share rank. Season totals and match records use completed games only. Biggest wins use goal difference. Keep unplayed fixtures ordered by kickoff within each date and remove cancelled matches.

## Release

Review the provisional BW crest and generated Singapore pitch illustration before release. The illustration does not identify a club venue. No match or roster data is bundled.

After merging, go to Settings → Pages → Deploy from a branch → main → / (root) → Save. Check the homepage, reload #players, verify the mobile menu and compare rankings against the published tabs.

Barlow Condensed is licensed under OFL.txt. See lucide-license.txt for Lucide icons and papa-license.txt for Papa Parse.
