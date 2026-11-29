/** Generic row CRUD over a tab, keyed by the `id` column. */
function sheet_(tab) {
  if (!SCHEMA[tab]) throw new Error('Unknown tab');
  var sh = ss_().getSheetByName(tab);
  if (!sh) throw new Error('Run setup() first: tab ' + tab + ' is missing');
  return sh;
}
function guard_(tab) { if (API_TABS.indexOf(tab) < 0) throw new Error('Tab not allowed'); }

function norm_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss");
  return v;
}
function crudList_(tab) {
  guard_(tab);
  var sh = sheet_(tab), head = SCHEMA[tab], n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var vals = sh.getRange(2, 1, n, head.length).getValues();
  return vals.filter(function (r) { return r[0] !== ''; }).map(function (r) {
    var o = {}; head.forEach(function (h, i) { o[h] = norm_(r[i]); }); return o;
  });
}
function toRow_(tab, row) { return SCHEMA[tab].map(function (h) { var v = row[h]; return v === undefined || v === null ? '' : v; }); }

function crudCreate_(tab, row) {
  guard_(tab);
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { sheet_(tab).appendRow(toRow_(tab, row)); } finally { lock.releaseLock(); }
  return row.id;
}
function findRow_(sh, id) {
  var n = sh.getLastRow() - 1; if (n < 1) return -1;
  var ids = sh.getRange(2, 1, n, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return -1;
}
function crudUpdate_(tab, row) {
  guard_(tab);
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = sheet_(tab), at = findRow_(sh, row.id);
    if (at < 0) throw new Error('Item not found');
    sh.getRange(at, 1, 1, SCHEMA[tab].length).setValues([toRow_(tab, row)]);
  } finally { lock.releaseLock(); }
  return row.id;
}
function crudDelete_(tab, id) {
  guard_(tab);
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = sheet_(tab), at = findRow_(sh, id);
    if (at > 0) sh.deleteRow(at);
  } finally { lock.releaseLock(); }
  return id;
}
