const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const props = {},
  user = {
    email: "owner",
    getEmail() {
      return this.email;
    },
  };
const rows = [
  [
    "O",
    "S",
    "Date",
    "Venue",
    "Type",
    "Opponent",
    "Score",
    "Result",
    "Goalscorers",
    "Assisters",
  ],
  [],
  ["Season 2026/27"],
  [1, 1],
];
const sheet = {
  getLastRow: () => rows.length + 3,
  getRange(row, col) {
    const data = rows[row - 4] || [];
    return {
      getValues: () => rows,
      getDisplayValues: () => [data.slice(col - 2)],
      isBlank: () => !data.slice(col - 2).length,
      setNumberFormats() {},
      setNumberFormat() {
        return this;
      },
      setValues([v]) {
        data.splice(col - 2, v.length, ...v);
      },
    };
  },
};
const ctx = vm.createContext({
  Session: {
    getActiveUser: () => user,
    getEffectiveUser: () => ({ getEmail: () => "owner" }),
  },
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (k) => props[k],
      setProperties: (o) => Object.assign(props, o),
    }),
  },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Utilities: { newBlob: (s) => ({ getBytes: () => Buffer.from(s) }) },
  SpreadsheetApp: {
    openById: () => ({ getSheetByName: () => sheet }),
    flush() {},
  },
  liveURL: "",
});
for (const file of ["Admin.gs", "../live.js"])
  vm.runInContext(fs.readFileSync(__dirname + "/" + file, "utf8"), ctx);
let rev = 0;
function send(op, data = {}) {
  const s = ctx.command({ op, rev, ...data });
  rev = s.rev;
  return s.m;
}
user.email = "";
assert.throws(() => send("read"));
user.email = "owner";
const fields = {
  opponent: "Test only",
  kick: "2026-12-31T15:00",
  format: "11-A-Side",
  season: "2026/27",
  first: 40,
  second: 40,
};
assert.throws(() => send("setup", { ...fields, opponent: "=1+1" }));
ctx.squadNames_ = () => ["Test scorer"];
send("setup", { ...fields, picked: ["Test scorer"] });
assert(!props.publicMatch.includes("Test scorer"));
assert.equal(JSON.parse(props.matchdayNames)[0], "Test scorer");
assert.throws(() => send("publish"));
let m = send("advance");
assert.equal(ctx.liveTime(m, m.start + 2410000), "40:00 + 00:10");
assert.throws(() => send("advance", { rev: 0 }));
send("Goal", { team: "away" });
assert.equal(send("undo").away, 0);
send("Goal", { team: "home", player: "Test scorer", other: "Test assist" });
send("Yellow card", { team: "away" });
send("Red card", { team: "home" });
send("Substitution", { team: "home", player: "Off", other: "On" });
assert.equal(send("advance").phase, "HT");
send("duration", { second: 30 });
m = send("advance");
assert.equal(ctx.liveTime(m, m.start), "40:00");
m = send("adjust", { clock: "71:12" });
assert.equal(ctx.liveTime(m, m.start), "70:00 + 01:12");
send("advance");
assert.equal(send("publish").published, true);
assert.throws(() => send("publish"));
assert.throws(() => send("undo"));
assert.deepEqual(rows[3].slice(6), [
  "1-0",
  "Win",
  "Test scorer",
  "Test assist",
]);
assert.equal(send("close"), null);
console.log("Owner, clock, events, revision, undo and mock publication passed");
