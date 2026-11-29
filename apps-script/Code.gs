/** Web app entry points. The PWA and MacroDroid both POST here. */
function doGet() { return json_({ ok: true, data: 'My Hub API is running' }); }

function doPost(e) {
  try {
    var req = parseRequest_(e);
    if (!authOk_(req.token)) return json_({ ok: false, error: 'Unauthorized' });
    switch (req.action) {
      case 'ping':   return json_({ ok: true, data: 'pong' });
      case 'list':   return json_({ ok: true, data: crudList_(req.tab) });
      case 'create': return json_({ ok: true, data: crudCreate_(req.tab, req.row) });
      case 'update': return json_({ ok: true, data: crudUpdate_(req.tab, req.row) });
      case 'delete': return json_({ ok: true, data: crudDelete_(req.tab, req.id) });
      case 'sms':    return json_({ ok: true, data: handleSms_(req.sender, req.body) });
      default:       return json_({ ok: false, error: 'Unknown action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/**
 * Two request shapes:
 *  - PWA: JSON body {token, action, tab, row, id}
 *  - MacroDroid SMS: ?token=..&action=sms&sender=.. with the raw SMS text as the POST body
 *    (a raw body avoids any quoting/escaping problems with SMS text).
 */
function parseRequest_(e) {
  var p = (e && e.parameter) || {};
  var raw = (e && e.postData && e.postData.contents) || '';
  if (p.action === 'sms') return { token: p.token, action: 'sms', sender: p.sender || '', body: raw };
  var j = JSON.parse(raw || '{}');
  return j;
}

function authOk_(token) {
  var real = prop_('HUB_TOKEN');
  if (!real || !token || token.length !== real.length) return false;
  var diff = 0;
  for (var i = 0; i < real.length; i++) diff |= real.charCodeAt(i) ^ token.charCodeAt(i);
  return diff === 0;
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
