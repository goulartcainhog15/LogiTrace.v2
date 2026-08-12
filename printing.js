// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Print — incident report handed to HR
   -------------------------------------------------------------------- */

function printIncidentReport(t){
  var root = document.getElementById("print-root");
  var d = findDelivery(t.deliveryId);
  var reporter = findUser(t.reportedBy);
  var type = incidentType(t.incidentTypeId);
  var ts = d ? d.timestamps : {};

  function tsRow(label, key){
    var v = ts[key];
    return '<tr><td class="pr-ts-label">' + label + '</td><td>' + fmtDate(v) + '</td><td>' + fmtTime(v) + '</td></tr>';
  }

  root.innerHTML =
    '<div class="pr-brand">' +
      '<div class="pr-brand-mark">SANITARY CARE<br>PRODUCTS ASIA, INC.</div>' +
      '<div class="pr-brand-tag"></div>' +
    '</div>' +
    '<div class="pr-head">' +
      '<h1>INCIDENT REPORT</h1>' +
      '<div class="pr-ticket"><b>Ticket Number:</b> ' + t.id + '</div>' +
    '</div>' +
    '<table class="pr-info-table">' +
      '<tr><th colspan="4">Incident Information</th></tr>' +
      '<tr><td class="pr-label">Date of incident:</td><td>' + fmtDate(ts[t.milestone]) + '</td>' +
          '<td class="pr-label">Incident classification:</td><td>' + escapeHtml(t.incidentLabel) + '</td></tr>' +
      '<tr><td class="pr-label">Time of incident:</td><td>' + fmtTime(ts[t.milestone]) + '</td>' +
          '<td class="pr-label">Department concerned:</td><td>' + escapeHtml(t.department) + '</td></tr>' +
      '<tr><td class="pr-label">DR number:</td><td>' + escapeHtml(t.drNumber) + '</td>' +
          '<td class="pr-label">Department email:</td><td>' + escapeHtml(type ? type.mail : "") + '</td></tr>' +
      '<tr><td class="pr-label">Customer name:</td><td>' + escapeHtml(t.customerName) + '</td>' +
          '<td class="pr-label">Reported by:</td><td>' + escapeHtml(reporter ? reporter.name : t.reportedBy) + '</td></tr>' +
      '<tr><td class="pr-label">Customer address:</td><td colspan="3">' + escapeHtml(d ? d.addresss : "") + '</td></tr>' +
    '</table>' +
    '<table class="pr-ts-table">' +
      '<tr><th colspan="3">Time stamps</th></tr>' +
      '<tr><th>Status</th><th>Date</th><th>Time</th></tr>' +
      tsRow("Arrival", "Arrival") +
      tsRow("Queueing", "Queueing") +
      tsRow("Unloading", "Unloading") +
      tsRow("Checking", "Checking") +
      tsRow("Delivered", "Delivered") +
    '</table>' +
    '<div class="pr-desc-box">' +
      '<div class="pr-desc-label">Description of Incident:</div>' +
      '<div class="pr-desc-body">' + escapeHtml(t.description) + '</div>' +
    '</div>' +
    '<div class="pr-sign">' +
      '<div><span class="pr-sign-label">Received by:</span> <span class="pr-sig-line"></span><div class="pr-sig-caption">Signature over printed name</div></div>' +
      '<div><span class="pr-sign-label">Date received:</span> <span class="pr-sig-line"></span></div>' +
    '</div>';
  window.print(); 
}

function printDTR(){
  var s = state.session;
  var rows = getAllTripHistoryRows();
  var root = document.getElementById("print-root");

  var rowsHtml = rows.map(function(r){
    return '<tr>' +
      '<td>' + escapeHtml(r.customerName) + '</td>' +
      '<td class="mono">' + escapeHtml(r.drNumber) + '</td>' +
      '<td class="mono">' + escapeHtml(r.quantity) + '</td>' +
      '<td>' + escapeHtml(r.addresss) + '</td>' +
      '<td class="mono">' + fmtTime(r.sortAt) + '</td>' +
      '<td>' + escapeHtml(r.remarks) + '</td>' +
    '</tr>';
  }).join("");

  var padCount = Math.max(0, 14 - rows.length);
  for (var i=0;i<padCount;i++){
    rowsHtml += '<tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>';
  }

  root.innerHTML =
    '<table class="dtr-header-table">' +
      '<tr>' +
        '<td class="dtr-truck-cell" rowspan="2">' + escapeHtml(s.truck || "") + '</td>' +
        '<td class="dtr-field-label">DRIVER NAME:</td>' +
        '<td class="dtr-field-value">' + escapeHtml(s.name || "") + '</td>' +
        '<td class="dtr-field-label">PLATE #:</td>' +
        '<td class="dtr-field-value">' + escapeHtml(s.plate || "") + '</td>' +
      '</tr>' +
      '<tr>' +
        '<td class="dtr-field-label">HELPER NAME:</td>' +
        '<td class="dtr-field-value">&nbsp;</td>' +
        '<td class="dtr-field-label">DELIVERY DATE:</td>' +
        '<td class="dtr-field-value">' + fmtDate(Date.now()) + '</td>' +
      '</tr>' +
    '</table>' +
    '<div class="dtr-bar">DELIVERY TRANSACTIONS REPORT</div>' +
    '<table class="dtr-body-table">' +
      '<tr class="dtr-col-head">' +
        '<td>Customer name</td>' +
        '<td>D.R. number</td>' +
        '<td>Quantity:</td>' +
        '<td>Customer Addres</td>' +
        '<td>Time</td>' +
        '<td>Remarks</td>' +
      '</tr>' +
      rowsHtml +
    '</table>' +
    '<div class="dtr-sign-row">' +
      '<div><b>Received by:</b></div>' +
      '<div><b>Verified by:</b></div>' +
    '</div>';

  window.print();
}
