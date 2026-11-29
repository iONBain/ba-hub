/**
 * Run setup() ONCE from the Apps Script editor.
 * Creates tabs + headers, seeds merchant rules, and generates the secret token (shown in the log).
 */
function setup() {
  var ss = ss_();
  Object.keys(SCHEMA).forEach(function (tab) {
    var sh = ss.getSheetByName(tab) || ss.insertSheet(tab);
    var head = SCHEMA[tab];
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#F1EBDD');
    sh.setFrozenRows(1);
  });
  var rules = ss.getSheetByName('Rules');
  if (rules.getLastRow() < 2) {
    var seed = DEFAULT_RULES.map(function (r) { return [Utilities.getUuid().slice(0, 8), r[0], r[1]]; });
    rules.getRange(2, 1, seed.length, 3).setValues(seed);
  }
  var first = ss.getSheets()[0];
  if (first.getName().indexOf('Sheet') === 0 && first.getLastRow() === 0) ss.deleteSheet(first);

  if (!prop_('HUB_TOKEN')) {
    var t = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
    PropertiesService.getScriptProperties().setProperty('HUB_TOKEN', t);
  }
  Logger.log('SETUP DONE. Your secret token: ' + prop_('HUB_TOKEN'));
}

/** Run to see the token again. */
function showToken() { Logger.log(prop_('HUB_TOKEN')); }
/** Run to rotate the token (remember to update the app Settings and MacroDroid). */
function rotateToken() { PropertiesService.getScriptProperties().deleteProperty('HUB_TOKEN'); setup(); }
