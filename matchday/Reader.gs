// Deploy this file ALONE first. Keep this public deployment pinned to that version.
function doGet() {
  const current =
    PropertiesService.getScriptProperties().getProperty("publicMatch");
  return ContentService.createTextOutput(
    JSON.stringify({
      now: Date.now(),
      match: current ? JSON.parse(current) : null,
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}
