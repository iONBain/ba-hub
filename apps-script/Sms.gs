/** Bank SMS -> Spends row. Pure parsing functions have no Apps Script dependencies (unit-testable in Node). */

var NOISE = /\b(otp|one[- ]time password|verification code|do not share|offer|cashback offer|loan offer|pre-?approved|click|http|bit\.ly)\b/i;
var DEBIT = /\b(debited|spent|paid|withdrawn|purchase|purchased|sent|payment of|txn of)\b/i;
var CREDIT = /\b(credited|received|deposited|refund(?:ed)?)\b/i;

function parseSms(text) {
  text = String(text || '').replace(/\s+/g, ' ').trim();
  var amt = text.match(/(?:INR|Rs\.?|₹)\s?([\d,]+(?:\.\d{1,2})?)/i);
  if (!amt) return null;
  var isDebit = DEBIT.test(text), isCredit = CREDIT.test(text);
  if (!isDebit && !isCredit) return null;
  if (NOISE.test(text) && !/(debited|credited|spent)/i.test(text)) return null;
  var type = isDebit && !(isCredit && text.search(CREDIT) < text.search(DEBIT)) ? 'Debit' : (isCredit ? 'Credit' : 'Debit');

  var l4 = text.match(/(?:a\/c|acct|account|card|ac)\s*(?:no\.?|number)?\s*(?:ending|ending with|xx+|x+|\*+)?\s*[:\-]?\s*(?:x+|\*+)?(\d{4})\b/i);
  var re = /(?:\bat|\bto|towards|\bfrom|\bby|\bVPA|\binfo:?|merchant:?)\s+([A-Za-z0-9][A-Za-z0-9 &.@_\-\/]{1,40}?)(?=\s+(?:on|ref|via|using|upi|avl|bal|if|not|\bis\b)|[.,;(]|$)/gi;
  var merchant = '', m;
  while ((m = re.exec(text)) !== null) {
    var c = m[1].replace(/\s+/g, ' ').replace(/[.\-_ ]+$/, '').trim();
    if (/^(your|a\/c|acct|account|card|ac|xx|x+\d*)\b/i.test(c) || /^\*+/.test(c)) continue;
    merchant = c.replace(/^(?:(?:vpa|neft|imps|upi|rtgs)\s+)+(?:from\s+|to\s+)?/i, '').replace(/@[a-z0-9]+$/i, ''); break;
  }
  return { amount: parseFloat(amt[1].replace(/,/g, '')), type: type, merchant: merchant, last4: l4 ? l4[1] : '' };
}

function categorize(merchant, text, rules) {
  var hay = (merchant + ' ' + text).toLowerCase();
  for (var i = 0; i < rules.length; i++) if (rules[i][0] && hay.indexOf(String(rules[i][0]).toLowerCase()) >= 0) return rules[i][1];
  return 'Others';
}

/** Apps Script side: dedupe, categorize, append. */
function handleSms_(sender, body) {
  var p = parseSms(body);
  if (!p) return 'ignored';
  var sh = sheet_('Spends'), head = SCHEMA.Spends;
  var rawCol = head.indexOf('raw_sms') + 1, n = sh.getLastRow() - 1;
  if (n > 0) { // duplicate guard: identical SMS text in the last 200 rows
    var from = Math.max(2, sh.getLastRow() - 199), cnt = sh.getLastRow() - from + 1;
    var raws = sh.getRange(from, rawCol, cnt, 1).getValues();
    for (var i = 0; i < raws.length; i++) if (raws[i][0] === body) return 'duplicate';
  }
  var rules = ss_().getSheetByName('Rules').getDataRange().getValues().slice(1).map(function (r) { return [r[1], r[2]]; });
  var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm");
  var row = { id: Utilities.getUuid().slice(0, 8), datetime: now, amount: p.amount, type: p.type, merchant: p.merchant,
    category: p.type === 'Credit' ? 'Transfers' : categorize(p.merchant, body, rules), account_or_card: p.last4, source: 'SMS', raw_sms: body, reviewed: false, notes: '' };
  crudCreate_('Spends', row);
  return 'added';
}
