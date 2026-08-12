// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Logistics: Manage Deliveries (data-entry pipeline)
   -------------------------------------------------------------------- */

function renderManageDeliveries(){
  var unassigned = state.deliveries.filter(function(d){ return d.status === "Unassigned"; });
  var rows = unassigned.map(function(d){
    return '<tr>' +
      '<td class="mono">' + d.id + '</td>' +
      '<td>' + escapeHtml(d.customerName) + '</td>' +
      '<td class="mono">' + escapeHtml(d.drNumber) + '</td>' +
      '<td><span class="badge badge-unassigned">Awaiting driver</span></td>' +
      '<td class="mono">' + escapeHtml(d.quantity) + '</td>' +
      '<td class="mono">' + escapeHtml(d.addresss) + '</td>' +
      '<td><button class="btn btn-sm btn-danger" data-action="delete-delivery" data-id="' + d.id + '">Delete</button></td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="panel">' +
    '<div class="panel-head"><div><h2>Log a new delivery</h2><div class="ph-sub">Enter the customer name and DR number. It enters the pool for drivers to pick up on their next run.</div></div></div>' +
    '<form id="delivery-form">' +
      '<div class="grid grid-cols-2">' +
        '<div class="field"><label for="f-customer">Customer name</label><input id="f-customer" name="customerName" type="text" placeholder="e.g. Northgate Retail Group" required></div>' +
        '<div class="field"><label for="f-dr">DR number</label><input id="f-dr" name="drNumber" type="text" class="mono" placeholder="e.g. DR-58301" required></div>' +
        '<div class="field"><label for="f-qty">Quantity</label><input id="f-qty" name="quantity" type="text" inputmode="numeric" pattern="[0-9]+" class="mono" placeholder="e.g. 24" required></div>' +
        '<div class="field"><label for="f-add">Customer address</label><input id="f-add" name="addresss" type="text" class="mono" placeholder="e.g. Address" required></div>' +
      '</div>' +
      '<div class="form-actions-row">' +
        '<button type="submit" class="btn btn-primary">Add to delivery pool</button>' +
        '<button type="button" class="btn btn-primary" data-action="import-excel">Import Excel</button>' +
        '<input type="file" id="excel-file-input" accept=".xlsx,.xls" style="display:none;">' +
      '</div>' +
    '</form>' +
  '</div>' +

  '<div class="panel">' +
    '<div class="panel-head"><div><h2>Awaiting driver assignment</h2><div class="ph-sub">Visible to drivers when they start a new delivery run.</div></div></div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>ID</th><th>Customer</th><th>DR Number</th><th>Status</th><th>Quantity</th><th>Customer Address</th><th></th></tr></thead>' +
    '<tbody>' + (rows || '<tr class="empty-row"><td colspan="6">Nothing waiting on a driver right now.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}

function renderDeliveryRecords(){
  return renderDeliveryTable(state.deliveries, "Every delivery logged, with live status.");
}

function renderDeliveryTable(list, subtitle){
  var rows = list.map(function(d){
    var driverUser = d.driver ? findUser(d.driver) : null;
    var isOnHold = d.status === "On Hold \u2013 Incident" && d.incidentId;

    var trOpen = isOnHold
      ? '<tr class="clickable" data-action="print-ticket" data-id="' + d.incidentId + '">'
      : '<tr>';

    return trOpen +
      '<td class="mono">' + d.id + '</td>' +
      '<td>' + escapeHtml(d.customerName) + '</td>' +
      '<td class="mono">' + escapeHtml(d.drNumber) + '</td>' +
      '<td class="cell-muted">' + (driverUser ? escapeHtml(driverUser.name) : "\u2014") + '</td>' +
      '<td><span class="badge ' + badgeClassForStatus(d.status) + '">' + d.status + '</span></td>' +
      '<td class="mono">' + escapeHtml(d.quantity) + '</td>' +
      '<td class="cell-muted mono">' + fmtDateTime(d.timestamps.Delivered) + '</td>' +
      '<td class="mono">' + escapeHtml(d.addresss) + '</td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="panel">' +
    '<div class="panel-head">' +
      '<div><h2>Delivery records</h2><div class="ph-sub">' + subtitle + '</div></div>' +
      '<div class="search-box"><input type="text" class="search-input" id="search-deliveries" placeholder="Search deliveries\u2026"><span class="search-icon">\u{1F50D}</span></div>' +
    '</div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>ID</th><th>Customer</th><th>DR Number</th><th>Driver</th><th>Status</th><th>Quantity</th><th>Delivered</th><th>Customer Address</th></tr></thead>' +
      '<tbody id="deliveries-tbody">' + (rows || '<tr class="empty-row"><td colspan="6">No deliveries logged yet.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}
