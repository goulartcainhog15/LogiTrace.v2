// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Admin: Incident Dashboard
   -------------------------------------------------------------------- */

function renderIncidentDashboard(){
  var list = state.incidents;
  var reported = list.filter(function(t){ return t.status === "Reported"; }).length;
  var endorsed = list.filter(function(t){ return t.status === "Endorsed to HR"; }).length;
  var feedback = list.filter(function(t){ return t.status === "Feedback Received"; }).length;
  var closed = list.filter(function(t){ return t.status === "Closed"; }).length;

  var rows = list.map(function(t){
    return '<tr class="clickable" data-action="open-ticket" data-id="' + t.id + '">' +
      '<td class="mono">' + t.id + '</td>' +
      '<td>' + escapeHtml(t.customerName) + '<div class="cell-muted mono">' + escapeHtml(t.drNumber) + '</div></td>' +
      '<td>' + escapeHtml(t.incidentLabel) + '</td>' +
      '<td><span class="dept-tag">' + escapeHtml(t.department) + '</span></td>' +
      '<td><span class="mail-tag">' + escapeHtml(t.department) + '</span></td>' +
      '<td class="cell-muted mono">' + fmtDateTime(t.reportedAt) + '</td>' +
      '<td><span class="badge ' + badgeClassForTicket(t.status) + '">' + t.status + '</span></td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="stat-row">' +
    '<div class="stat-card accent-red"><div class="stat-value">' + reported + '</div><div class="stat-label">Newly Reported</div></div>' +
    '<div class="stat-card accent-amber"><div class="stat-value">' + endorsed + '</div><div class="stat-label">Endorsed to HR</div></div>' +
  '</div>' +

  '<div class="panel">' +
    '<div class="panel-head">' +
      '<div><h2>Active &amp; closed tickets</h2><div class="ph-sub">Every incident reported by a driver lands here, routed to its concerned department.</div></div>' +
      '<div class="search-box"><input type="text" class="search-input" id="search-incidents" placeholder="Search tickets\u2026"><span class="search-icon">\u{1F50D}</span></div>' +
    '</div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>Ticket</th><th>Customer / DR</th><th>Classification</th><th>Department</th><th>Reported</th><th>Status</th></tr></thead>' +
      '<tbody id="incidents-tbody">' + (rows || '<tr class="empty-row"><td colspan="6">No incidents reported yet.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>' +

  '<div class="panel">' +
    '<div class="panel-head"><div><h2>Incident classification &amp; routing</h2><div class="ph-sub">Reference table drivers use when filing a report.</div></div></div>' +
    '<div class="table-wrap"><table class="classify-table">' +
      '<thead><tr><th>#</th><th>Incident</th><th>Concerned Department</th><th>Department Email</th></tr></thead>' +
      '<tbody>' + INCIDENT_TYPES.map(function(t){
        return '<tr><td class="num">' + t.id + '</td><td>' + escapeHtml(t.label) + '</td><td><span class="dept-tag">' + escapeHtml(t.dept) + '</span></td><td><span class="mail-tag">' + escapeHtml(t.mail) + '</span></td></tr>';
      }).join("") + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}

function renderCreateTruckerAccount(){
  var rows = driverAccounts.map(function(a){
    return '<tr>' +
      '<td>' + escapeHtml(a.name) + '</td>' +
      '<td class="mono">' + escapeHtml(a.truck) + '</td>' +
      '<td class="mono">' + escapeHtml(a.plate) + '</td>' +
      '<td class="mono">' + escapeHtml(a.username) + '</td>' +
      '<td class="mono">' + escapeHtml(a.password) + '</td>' +
      '<td><button class="btn btn-sm" data-action="edit-trucker" data-id="' + escapeHtml(a.username) + '">Edit</button></td>' +
      '<td><button class="btn btn-sm btn-danger" data-action="delete-trucker" data-id="' + escapeHtml(a.username) + '">Delete</button></td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="panel">' +
    '<div class="panel-head"><div><h2>Create a trucker account</h2><div class="ph-sub">Set up login credentials, a truck name, and the driver\u2019s name. The driver signs in with this username and password and lands on the standard driver dashboard.</div></div></div>' +
    '<form id="trucker-form">' +
      '<div class="grid grid-cols-2">' +
        '<div class="field"><label for="f-t-username">Username</label><input id="f-t-username" name="username" type="text" placeholder="e.g. driver7" required></div>' +
        '<div class="field"><label for="f-t-password">Password</label><input id="f-t-password" name="password" type="text" placeholder="e.g. driver123" required></div>' +
        '<div class="field"><label for="f-t-truck">Truck name</label><input id="f-t-truck" name="truckName" type="text" placeholder="e.g. Truck 07 \u2013 Isuzu Elf" required></div>' +
        '<div class="field"><label for="f-t-plate">Plate number</label><input id="f-t-plate" name="plateNumber" type="text" class="mono" placeholder="e.g. ABC-1234" required></div>' +
        '<div class="field"><label for="f-t-driver">Driver\u2019s name</label><input id="f-t-driver" name="driverName" type="text" placeholder="e.g. Noel Santos" required></div>' +
      '</div>' +
      '<div class="form-actions-row">' +
        '<button type="submit" class="btn btn-primary">Create trucker account</button>' +
      '</div>' +
    '</form>' +
  '</div>' +

  '<div class="panel">' +
    '<div class="panel-head"><div><h2>Trucker accounts</h2><div class="ph-sub">Every driver account created so far.</div></div></div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>Driver</th><th>Truck</th><th>Plate Number</th><th>Username</th><th>Password</th><th></th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr class="empty-row"><td colspan="5">No trucker accounts created yet.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}

function renderAllDeliveries(){
  return renderDeliveryTable(state.deliveries, "Every delivery record in the system, across all drivers.");
}
