# Benchwarmers FC Singapore

Static website for https://eyezaatt.github.io/bwmfcsg/. No build, backend or API key required. Serve the parent folder with `python3 -m http.server 8000` and open http://localhost:8000/bwmfcsg/. Hash links such as #players work on direct visits.

## Connect the club database

Keep the source workbook private. Review the Website Feed tab, including display names and venues. Once approved, use File → Share → Publish to web, choose **Website Feed only**, select CSV and enable automatic republishing. Never publish the entire workbook. Paste the single-tab published CSV URL into the database field in config.js. Check that it works signed out. Leave it blank until approved.

The feed uses these columns in order.

`season,date,venue,format,opponent,score,result,scorers,assists`

Enter dated matches below a Season YYYY/YY heading in Overall Matches. Use 11-A-Side or 5-A-Side. Internal games are excluded. Leave fixture scores empty. Enter final scores club-first with an optional penalty score in parentheses followed by P inside the parentheses. Separate player names with commas and use x2 for two credits. Own goals are excluded from individual totals. Keep names consistent as the site groups exact display names. The leaderboards count recorded events only. The dated match log supplies season totals. Shootouts determine the winner but do not increase goals scored.

## Alternative separate Google Sheets feeds

With database configured, the site ignores separate matches and players URLs. Squad and media remain optional.


Use a dedicated spreadsheet containing only information approved for public release. Create any of these tabs with the exact first row shown. Use one column per field. Keep dates as plain text in YYYY-MM-DD format and season labels consistent across tabs.

| Config key | Headers | Rows |
| --- | --- | --- |
| matches | date,season,opponent,for,against,time,venue | One match per row. Leave both score cells empty for a fixture. Enter both whole numbers for a result, club first. Optional time in Singapore local time and venue. |
| players | date,season,player,goals,assists | One player per match per row. Enter explicit whole numbers including zeros. Use unique and consistent display names. |
| squad | player,number,joined,position | One current member per row. Use YYYY-MM-DD for joined. Leave missing numbers blank. |
| media | title,url,section,featured,match_date,opponent | One public HTTPS link per row. |

1. In Google Sheets choose File → Share → Publish to web. Select an individual tab and Comma-separated values (.csv). Enable automatic republishing. Repeat for each public tab.
2. Paste each published CSV URL into its matching empty string in config.js. Use the published URL ending in output=csv, not an edit link. Verify each opens signed out. Leave unused feeds blank. Never put secrets in this repository.
3. Commit config.js. The browser requests feeds on load and every five minutes. Google may take additional time to republish. Subsequent row edits require no deployment. Invalid rows reject the entire affected feed with a warning and retain any previously loaded values in the current session.

The filters intersect. Contributions equal goals plus assists. Ties share rank. Season totals and match records use completed games only. Biggest wins use goal difference. Keep unplayed fixtures ordered by kickoff within each date and remove cancelled matches.

## Release

The BWM FC crest is a vector tracing of the club logo. The illustration does not identify a club venue. No match or roster data is bundled.

Merge approved updates into the Pages source branch club-website, served from / (root). Check the homepage, reload #players, verify the mobile menu and compare rankings against the published tabs.

Body text uses locally installed Helvetica Neue, Helvetica, Arial or the system sans-serif fallback. See lucide-license.txt for Lucide icons and papa-license.txt for Papa Parse.

Integral CF Medium uses a Latin web subset of the club-supplied font. Main titles use fixed Integral CF ExtraBold and ExtraBold Oblique artwork with accessible text alternatives. TeX Gyre Termes Italic and Bold Italic are distributed under the GUST Font License (termes-license.txt).

## Photography

The six match photographs in editorial.js link directly to Izzat Razali on Flickr. Order sets the homepage banner, result image and gallery teaser. All six appear on Squad. If an image becomes unavailable, the site switches to local illustrative artwork. The shirt and football illustrations are decorative.

Add approved player photos under players/ or use direct HTTPS image URLs. In editorial.js, add entries to portraits using the exact public display name as the key and the photo URL and crop coordinates as shown in existing entries. Alternatively, include a photo column in the optional squad CSV alongside player, number and joined. A supplied squad list controls which players appear on Squad. Matched pictures also appear beside leaderboard names. Use approved images only and keep the private database unpublished.

### Matchday homepage

Keep the nine Website Feed columns in their original order. For a countdown, optionally append a tenth column named `time`. Use 24-hour Singapore time such as `19:30` and leave score and result blank until full time. Fixtures without a time still show their date. No private sheet access is needed.

The season strip, Golden Boot (including ties) and daily portrait spotlight use the most recent completed match's season and selected format. Form runs oldest to newest. The unbeaten streak and milestones span seasons within that format. Milestones show up to three players within three goals of their next multiple of ten. Anniversaries use Singapore dates. The kit graphics illustrate the colour schemes.

## Live match centre

See [matchday setup](matchday/README.md). The website remains in ordinary mode until a public reader URL is configured.

The bundled squad.csv is a snapshot. The website checks the published Squad Feed at load and every five minutes. If unavailable it retains the last good roster or loads the snapshot. Keep the original Website Feed published. The private admin reads names directly from column A of Squad Feed. Matchday selections are private suggestions only. Update only the owner-only admin deployment for this feature.
Use Squad Positions column B to confirm each role by display name. Squad Feed looks up positions automatically. Blank positions are provisional and distributed across the four groups for preview only.

### Media Feed

Publish just the Media Feed tab as CSV alongside Website Feed and Squad Feed. Keep automatic republishing enabled. The site checks every five minutes and starts with seven bundled video links. Public rows use these headers in order.

- title, url — display title and public HTTPS post link. YouTube videos, Instagram posts and Reels, and TikTok videos open in the player when embedding is permitted. Other links open externally.
- section — BWM TV or Inside BWM
- featured — Yes to include in the lower homepage carousel, latest additions first.
- match_date, opponent — optional. Use YYYY-MM-DD and the exact opponent from Website Feed to attach a YouTube highlight to a result.

Only include public information. The website never needs social account passwords or API keys.

For social posts, use Inside BWM and paste the full public URL in column B.
Supported paths include instagram.com/p/CODE/, instagram.com/reel/CODE/ and tiktok.com/@handle/video/VIDEO_ID with HTTPS. For shortened share links, open the link and copy the final post URL. Profile and shortened links open externally. Previews load only on click and include a link to the original if the platform requires login or disables embedding. Use the title column for your headline. No account credentials or developer tokens are needed.
Titles are optional. Blank titles use the post type or hostname. Invalid URLs are skipped individually. Instagram /share/ links open externally until replaced with their final post URLs.

### Homepage lead stories

Append new public posts at the bottom of Media Feed. The last distinct link leads the banner. Up to five slides include the latest result and next scheduled fixture across both formats. Featured only controls the lower carousel. The top banner uses YouTube thumbnails or credited club archive photography. It does not import captions or images from social accounts. Add a title for a meaningful headline.

## Club Store

Open #shop. The site reads Store Feed (gid 823601274) from the same published workbook as Website Feed. Publish only that additional tab as CSV when ready. Keep Jersey Orders private. All published cells are public, including unfinished entries. Leave unknowns blank.

Keep the headers and Home / Away / GK labels unchanged. Use plain positive SGD amounts with up to two decimals. Enter sizes, personalisation (or None), public payment methods and delivery details. Photo URL optionally replaces the front view with a direct HTTPS image. Order URL should point to a trusted external HTTPS order form. Choose Pre-order or In stock to show its link once all required details are present. Coming soon and Sold out hide it. Close the form itself to stop orders immediately. Google publication may lag. Refresh the page to reload.

There is no cart, payment processing, stock tracking or order storage on GitHub Pages.

## Refresh appearances

The same lineup snapshot powers Wrapped, rankings, profiles, match squads and season totals. Keep the private Match Attendance CSV outside this repository. From the repository root run `python3 tools/lineups.py < /path/to/attendance.csv > /tmp/lineups.js`. Review the changes with `diff -u lineups.js /tmp/lineups.js` before replacing lineups.js and bumping its query version in index.html. Only rows marked Played are included. The public output contains fixture dates, opponents, formats, exact player display names and role categories when provided. The importer stops on duplicate players or conflicting fixtures for a date.

### Clean sheets
Enter GK or DEF (also CB, RB, LB, LWB, RWB) in Position or Other positions and refresh the snapshot as above. Multiple positions may be comma-separated. A recorded GK role takes priority over DEF for awards. Only one credit per player per match. A recorded non-defensive position overrides squad registration. For matches through 13 December 2026 only, blank roles fall back to the current registered squad position, so historical totals can change if registration changes. Later blank roles stay unclassified.

Use the full team score excluding shootouts, without a minutes threshold. Rates, team goals conceded per game and streaks use only eligible defensive appearances, ordered by date. Team clean sheets on the season page count completed games even without a lineup.
