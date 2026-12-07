/**
 * Radical Minds Academy website (GitHub version): receives plans from the plan
 * builder and messages from the contact forms, logs them to the Sheet, and
 * emails Garrett. Plans also send the family a copy.
 *
 * This is a COPY of Hannah's plan builder script, for the new GitHub site only.
 * The live Squarespace site keeps using Hannah's original deployment.
 *
 * See README.md to connect this script to the plan builder's response spreadsheet
 * and configure the two forms with its web app URL.
 *
 * Whoever deploys is who the emails come FROM. Deploy from Garrett's account if you can.
 */

var CONFIG = {
  NOTIFY_TO: 'garrett.austen@tetontutors.org',   // who gets new plans (comma-separate to add Kirby)
  REPLY_TO: 'garrett.austen@tetontutors.org',    // where families' replies go
  FROM_NAME: 'Radical Minds Academy',
  BOOKING_URL: 'https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ1Q8gq1TkHZIXavogiSe8cKRCuFSOzGxsQJu9oksFk7COsEV5nyFfKEbr_3VWSO_biPIfNgQI6-',
  CALL_LENGTH: '45-minute',
  FOLLOW_UP: 'within 1–2 business days',
  SHEET_NAME: 'Leads',
  CONTACT_SHEET_NAME: 'Contact'
};

var CONTACT_HEADERS = ['Submitted', 'First', 'Last', 'Email', 'Phone', 'Newsletter', 'How can we help?', 'Message', 'Page', 'Status'];

var HEADERS = [
  'Submitted', 'Parent first', 'Parent last', 'Email', 'Phone',
  'Student', 'Grade', 'Start', 'Heard about us',
  'Coursework', 'Days asked for', 'Needs most', 'We suggested',
  'Plan', 'Days', 'Line items', 'Total', 'Class tuition', 'ESA estimate',
  'Notes', 'Page', 'Status'
];

/** Run from the editor to select the response Sheet and authorize the script. */
function setup() {
  var properties = PropertiesService.getScriptProperties();
  if (!properties.getProperty('RESPONSE_SPREADSHEET_ID')) {
    var boundSheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!boundSheet) throw new Error('Set RESPONSE_SPREADSHEET_ID in Project Settings before running setup.');
    properties.setProperty('RESPONSE_SPREADSHEET_ID', boundSheet.getId());
  }
  getLeadsSheet_();
  Logger.log('Ready. Emails will send from: ' + Session.getEffectiveUser().getEmail() +
             '. Daily email quota left: ' + MailApp.getRemainingDailyQuota());
}

/** Quick health check: open the web app URL in a browser and you should see {"ok":true}. */
function doGet() {
  return json_({ ok: true, service: 'radacad-plan-builder' });
}

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Spam: bots fill the hidden "company" field. Pretend it worked.
    if (d.company) return json_({ ok: true });

    // Contact forms send { type: "contact", ... } instead of a plan.
    if (d.type === 'contact') return handleContact_(d);

    var p = d.parent || {}, s = d.student || {}, plan = d.plan || {}, a = d.answers || {};
    var email = String(p.email || '').trim();
    if (!p.first || !p.last || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !plan.lines || !plan.lines.length) {
      return json_({ ok: false, error: 'Missing required fields' });
    }

    var items = plan.lines.map(function (l) { return clip_(l.label, 120) + ' ' + money_(l.amount); });
    var total = Number(plan.total != null ? plan.total : plan.monthly) || 0;

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sheet = getLeadsSheet_();
      sheet.insertRowAfter(1); // newest at the top
      sheet.getRange(2, 1, 1, HEADERS.length).setValues([[
        new Date(),
        clip_(p.first), clip_(p.last), clip_(email), clip_(p.phone),
        clip_(s.first), clip_(s.grade), clip_(d.start), clip_(d.heard),
        clip_(a.coursework), clip_(a.days), clip_((a.needs || []).join(', ')), clip_(a.suggested),
        clip_(plan.name), clip_((plan.days || []).join(', ')), clip_(items.join('; '), 1000), total,
        clip_(plan.classFees), clip_(plan.esa),
        clip_(d.notes, 2000), clip_(d.page, 300), 'New'
      ]]);
    } finally {
      lock.releaseLock();
    }

    sendStaffEmail_(d, total);
    sendFamilyEmail_(d, total);

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Server error' });
  }
}

/* ---------- emails ---------- */

function sendStaffEmail_(d, total) {
  var p = d.parent, s = d.student, a = d.answers || {};
  var isReq = d.plan && d.plan.billing === 'request';
  var subject = isReq
    ? 'Younger student request: ' + p.first + ' ' + p.last + ' (' + s.first + (s.grade ? ', ' + s.grade : '') + ')'
    : 'New plan: ' + p.first + ' ' + p.last + ' (' + s.first + (s.grade ? ', grade ' + s.grade : '') + ') ' + money_(total) + unit_(d.plan);
  var rows = [
    ['Parent', p.first + ' ' + p.last],
    ['Email', p.email],
    ['Phone', p.phone],
    ['Student', s.first + (s.grade ? ', grade ' + s.grade : '')],
    ['Starting', d.start || '—'],
    ['Coursework', a.coursework || '—'],
    ['Days asked for', a.days || '—'],
    ['Needs most', (a.needs || []).join(', ') || '—'],
    ['We suggested', a.suggested || '—'],
    ['Heard about us', d.heard || '—'],
    ['Notes', d.notes || '—']
  ];
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#000">' +
    '<p style="margin:0 0 12px">A family just built a plan on the website. Reply to this email to reach them directly.</p>' +
    planTable_(d.plan, total) +
    '<table cellpadding="6" style="border-collapse:collapse;margin-top:16px">' +
    rows.map(function (r) {
      return '<tr><td style="color:#555;vertical-align:top;white-space:nowrap">' + esc_(r[0]) + '</td><td>' + esc_(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
    }).join('') +
    '</table></div>';

  MailApp.sendEmail({
    to: CONFIG.NOTIFY_TO,
    replyTo: p.email,
    name: 'RadAcad Plan Builder',
    subject: subject,
    htmlBody: html,
    body: 'New plan from ' + p.first + ' ' + p.last + ' (' + p.email + ', ' + p.phone + '). ' +
          'Plan: ' + d.plan.name + '. Total: ' + money_(total) + unit_(d.plan) + '.'
  });
}

function sendFamilyEmail_(d, total) {
  var p = d.parent, s = d.student;
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#000;max-width:560px">' +
    '<p>Hi ' + esc_(p.first) + ',</p>' +
    '<p>Thanks for building a plan for ' + esc_(s.first) + '. Here’s what you put together:</p>' +
    planTable_(d.plan, total) +
    '<p style="margin-top:20px">The next step is a ' + CONFIG.CALL_LENGTH + ' intro call, so we can get to know your family and fine-tune the plan together.</p>' +
    '<p><a href="' + CONFIG.BOOKING_URL + '" style="display:inline-block;background:#000;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">Book your intro call</a></p>' +
    '<p>Not ready to book? No problem. We’ll reach out ' + CONFIG.FOLLOW_UP + '. You can also just reply to this email.</p>' +
    '<p style="margin-top:20px">School differently,<br>Radical Minds Academy</p>' +
    '<p style="font-size:12px;color:#666">Prices are estimated monthly totals. We’ll confirm every detail on your call.</p>' +
    '</div>';

  MailApp.sendEmail({
    to: p.email,
    replyTo: CONFIG.REPLY_TO,
    name: CONFIG.FROM_NAME,
    subject: (d.plan && d.plan.billing === 'request' ? 'We got your note about ' : 'Your RadAcad plan for ') + s.first,
    htmlBody: html,
    body: 'Hi ' + p.first + ', thanks for building a plan for ' + s.first + '. ' +
          'Your plan: ' + d.plan.name + '. Total: ' + money_(total) + unit_(d.plan) + '. Book your intro call: ' + CONFIG.BOOKING_URL
  });
}

function unit_(plan) { return plan && plan.billing === 'upfront' ? ' paid up front' : plan && plan.billing === 'request' ? '' : '/mo'; }

function planTable_(plan, total) {
  if (plan.billing === 'request') {
    return '<p style="margin:8px 0">Custom 1:1 plan request for a student below 5th grade. ' + esc_((plan.lines[0] || {}).label || '') + '.</p>' +
      '<p style="margin:4px 0 0;font-size:14px;color:#555">We’ll reach out to talk through options and pricing.</p>';
  }
  var rows = (plan.lines || []).map(function (l) { return [l.label, l.amount, l.unit == null ? '/mo' : l.unit]; });
  return '<table cellpadding="8" style="border-collapse:collapse;width:100%;max-width:520px;border:1px solid #ddd">' +
    rows.map(function (r) {
      return '<tr><td style="border-bottom:1px solid #eee">' + esc_(r[0]) + '</td>' +
             '<td style="border-bottom:1px solid #eee;text-align:right;white-space:nowrap">' + money_(r[1]) + esc_(r[2]) + '</td></tr>';
    }).join('') +
    '<tr><td style="font-weight:bold">' + esc_(plan.totalLabel || 'Monthly total') + '</td>' +
    '<td style="font-weight:bold;text-align:right;color:#259991;white-space:nowrap">' + money_(total) + (plan.billing === 'upfront' ? '' : '/mo') + '</td></tr>' +
    '</table>' +
    (plan.classFees ? '<p style="margin:8px 0 0;font-size:14px">Plus small group class tuition: ' + esc_(plan.classFees) + ', billed at enrollment.</p>' : '') +
    (plan.esa ? '<p style="margin:4px 0 0;font-size:14px;color:#1b6f69">' + esc_(plan.esa) + '.</p>' : '') +
    (plan.days && plan.days.length ? '<p style="margin:4px 0 0;font-size:14px;color:#555">Days: ' + esc_(plan.days.join(', ')) + '</p>' : '') +
    '<p style="margin:8px 0 0;font-size:12px;color:#666">Final plan and pricing to be confirmed when your family meets with Radical Minds Academy.</p>';
}

/* ---------- contact form ---------- */

function handleContact_(d) {
  var email = String(d.email || '').trim();
  if (!d.first || !d.last || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json_({ ok: false, error: 'Missing required fields' });
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = getResponseSpreadsheet_();
    var sheet = ss.getSheetByName(CONFIG.CONTACT_SHEET_NAME) || ss.insertSheet(CONFIG.CONTACT_SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, CONTACT_HEADERS.length).setValues([CONTACT_HEADERS]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    sheet.insertRowAfter(1);
    sheet.getRange(2, 1, 1, CONTACT_HEADERS.length).setValues([[
      new Date(), clip_(d.first), clip_(d.last), clip_(email), clip_(d.phone),
      d.newsletter ? 'Yes' : 'No', clip_(d.topic, 300), clip_(d.message, 2000), clip_(d.page, 300), 'New'
    ]]);
  } finally {
    lock.releaseLock();
  }
  var rows = [['Name', d.first + ' ' + d.last], ['Email', email], ['Phone', d.phone || '—'],
              ['Newsletter', d.newsletter ? 'Yes' : 'No'], ['How can we help?', d.topic || '—'],
              ['Message', d.message || '—'], ['Page', d.page || '—']];
  MailApp.sendEmail({
    to: CONFIG.NOTIFY_TO,
    replyTo: email,
    name: 'RadAcad Website',
    subject: 'Website message: ' + d.first + ' ' + d.last + (d.topic ? ' (' + String(d.topic).slice(0, 60) + ')' : ''),
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">' +
      '<p>Someone filled out the contact form on the website. Reply to this email to reach them.</p>' +
      '<table cellpadding="6" style="border-collapse:collapse">' + rows.map(function (r) {
        return '<tr><td style="color:#555;vertical-align:top;white-space:nowrap">' + esc_(r[0]) + '</td><td>' + esc_(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
      }).join('') + '</table></div>',
    body: 'Website message from ' + d.first + ' ' + d.last + ' (' + email + ', ' + (d.phone || 'no phone') + '): ' + (d.message || '')
  });
  return json_({ ok: true });
}

/* ---------- helpers ---------- */

function getResponseSpreadsheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('RESPONSE_SPREADSHEET_ID');
  if (!id) throw new Error('Select a response spreadsheet and run setup before deployment.');
  return SpreadsheetApp.openById(id);
}

function getLeadsSheet_() {
  var ss = getResponseSpreadsheet_();
  var sheet = ss.getSheetByName(CONFIG.SHEET_NAME) || ss.insertSheet(CONFIG.SHEET_NAME, 0);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.getRange('A:A').setNumberFormat('mmm d, yyyy h:mm am/pm');
    sheet.getRange('Q:Q').setNumberFormat('$#,##0');
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function clip_(v, n) {
  var s = String(v == null ? '' : v);
  // keep spreadsheet formulas from being injected via form fields
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s.slice(0, n || 200);
}
function esc_(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function money_(n) {
  return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
}
