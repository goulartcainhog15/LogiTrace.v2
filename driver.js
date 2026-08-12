// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Driver: Active Deliveries
   -------------------------------------------------------------------- */

function nextActionFor(d){
  // Returns { label, toStatus } for the primary action button, or null.
  if (d.status === "Pending") return { label: "Log Arrival", toStatus: "Arrival" };
  if (d.status === "Arrival") return { label: "Log Queueing", toStatus: "Queueing" };
  if (d.status === "Queueing") return { label: "Log Unloading", toStatus: "Unloading" };
  if (d.status === "Unloading") return { label: "Log Checking", toStatus: "Checking" };
  if (d.status === "Checking") return { label: "Log Delivered", toStatus: "Delivered" };
  return null;
}

function renderActiveDeliveries(){
  var mine = state.deliveries.filter(function(d){
    return d.driver === state.session.username && d.status !== "Delivered" && !d.movedToHistory;
  });

  if (mine.length === 0){
    return '<div class="panel"><div class="empty-state">' +
      '<div class="es-title">No active deliveries</div>' +
      '<div class="es-body">Start a new delivery run to pick up a DR number and begin tracking checkpoints.</div>' +
      '<div style="margin-top:16px;"><button class="btn btn-primary" data-action="nav" data-view="new">Start a delivery run</button></div>' +
    '</div></div>';
  }

  return mine.map(function(d){
    var action = nextActionFor(d);
    var isIncident = d.status === "On Hold \u2013 Incident";
    var inc = d.incidentId ? findIncident(d.incidentId) : null;

    var actionsHtml = "";
    if (isIncident && inc){
      if (inc.status === "Closed"){
        actionsHtml = '<button class="btn btn-primary" data-action="resume-delivery" data-id="' + d.id + '">Resume delivery</button>';
      } else {
        actionsHtml = '<button class="btn btn-ghost" data-action="open-ticket" data-id="' + inc.id + '">View ticket ' + inc.id + '</button>';
      }
    } else if (action){
      actionsHtml = '<button class="btn btn-primary" data-action="advance" data-id="' + d.id + '" data-to="' + action.toStatus + '">' + action.label + '</button>';
    }

    var stamps = CHECKPOINTS.filter(function(cp){ return d.timestamps[cp]; }).map(function(cp){
      return '<span><b>' + cp + '</b> ' + fmtDateTime(d.timestamps[cp]) + '</span>';
    }).join("");

    return (
    '<div class="delivery-card' + (isIncident ? ' is-incident' : '') + '">' +
      '<div class="dc-top">' +
        '<div><div class="dc-title">' + escapeHtml(d.customerName) + '</div><div class="dc-dr">' + d.id + ' \u00b7 DR ' + escapeHtml(d.drNumber) + '</div></div><div class="dc-add">' + escapeHtml(d.addresss) + '</div>' + 
        '<div class="dc-top-actions">' +
          (!isIncident && CHECKPOINTS.indexOf(d.status) > 0 ? '<button class="btn btn-sm btn-primary  " data-action="back-previous" data-id="' + d.id + '">Back to previous</button>' : '') +
          (!isIncident ? '<button class="incident-x-btn" data-action="confirm-cancel-assignment" data-id="' + d.id + '" title="Cancel assignment">&times;</button>' : '') + // NEW
          (isIncident ? '<button class="incident-x-btn" data-action="confirm-move-history" data-id="' + d.id + '" title="Move to incident history">&times;</button>' : '') +
          '<span class="badge ' + badgeClassForStatus(d.status) + '">' + d.status + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="dc-rail">' + renderRail(d) + '</div>' +
      (isIncident && inc ? '<div class="incident-flag">Diverted at <b>' + inc.milestone + '</b> \u2014 ticket ' + inc.id + ' is ' + inc.status.toLowerCase() + '.</div>' : '') +
      '<div class="dc-foot">' +
        '<div class="dc-timestamps">' + (stamps || '<span>No checkpoints logged yet</span>') + '</div>' +
        '<div class="dc-actions">' + actionsHtml + '</div>' +
      '</div>' +
    '</div>'
    );
  }).join("");
}

function renderNewDeliveryRun(){
  var pool = state.deliveries.filter(function(d){ return d.status === "Unassigned"; });
  var rows = pool.map(function(d){
    return '<tr>' +
      '<td class="mono">' + escapeHtml(d.drNumber) + '</td>' +
      '<td>' + escapeHtml(d.customerName) + '</td>' +
      '<td class="mono">' + escapeHtml(d.quantity) + '</td>' +
      '<td>' + escapeHtml(d.addresss) + '</td>' +
      '<td><button class="btn btn-sm btn-primary" data-action="assign" data-id="' + d.id + '">Assign to me</button></td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="panel">' +
    '<div class="panel-head"><div><h2>Select a DR number</h2><div class="ph-sub">Choose from deliveries logged by Logistics Staff. Assigning one initializes it as Pending in your active queue.</div></div></div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>DR Number</th><th>Customer</th><th>Quantity</th><th>Customer Address</th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr class="empty-row"><td colspan="3">No unassigned DR numbers right now \u2014 check back after Logistics Staff logs one.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}

function renderTripHistory(){
  var mine = state.deliveries.filter(function(d){
    return d.driver === state.session.username && d.status === "Delivered";
  });

  var rows = mine.map(function(d){
    return '<tr>' +
      '<td class="mono">' + d.id + '</td>' +
      '<td>' + escapeHtml(d.customerName) + '</td>' +
      '<td class="mono">' + escapeHtml(d.quantity) + '</td>' +
      '<td class="mono">' + escapeHtml(d.drNumber) + '</td>' +
      '<td class="cell-muted mono">' + fmtDateTime(d.timestamps.Pending) + '</td>' +
      '<td class="cell-muted mono">' + fmtDateTime(d.timestamps.Delivered) + '</td>' +
      '<td class="mono">' + escapeHtml(d.addresss) + '</td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="panel">' +
    '<div class="panel-head">' +
      '<div><h2>Completed runs</h2><div class="ph-sub">Deliveries you\u2019ve closed out end to end.</div></div>' +
      '<div class="search-box"><input type="text" class="search-input" id="search-trip-history" placeholder="Search completed runs\u2026"><span class="search-icon">\u{1F50D}</span></div>' +
    '</div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>ID</th><th>Customer</th><th>Quantity</th><th>DR Number</th><th>Started</th><th>Delivered</th><th>Customer Address</th></tr></thead>' +
      '<tbody id="trip-history-tbody">' + (rows || '<tr class="empty-row"><td colspan="5">No completed trips yet.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}

function renderIncidentHistory(){
  var mine = state.deliveries.filter(function(d){
    return d.driver === state.session.username && d.status === "On Hold \u2013 Incident" && d.movedToHistory;
  });

  var rows = mine.map(function(d){
    var inc = d.incidentId ? findIncident(d.incidentId) : null;
    return '<tr' + (inc ? ' class="clickable" data-action="open-ticket" data-id="' + inc.id + '"' : '') + '>' +
      '<td class="mono">' + d.id + '</td>' +
      '<td>' + escapeHtml(d.customerName) + '</td>' +
      '<td class="mono">' + escapeHtml(d.quantity) + '</td>' +
      '<td class="mono">' + escapeHtml(d.drNumber) + '</td>' +
      '<td class="cell-muted">' + (inc ? escapeHtml(inc.milestone) : '\u2014') + '</td>' +
      '<td class="mono">' + (inc ? inc.id : '\u2014') + '</td>' +
      '<td>' + (inc ? '<span class="badge ' + badgeClassForTicket(inc.status) + '">' + inc.status + '</span>' : '\u2014') + '</td>' +
      '<td class="mono">' + escapeHtml(d.addresss) + '</td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="panel">' +
    '<div class="panel-head">' +
      '<div><h2>Incident history</h2><div class="ph-sub">Deliveries diverted due to an incident and moved out of your active queue.</div></div>' +
      '<div class="search-box"><input type="text" class="search-input" id="search-incident-history" placeholder="Search incident history\u2026"><span class="search-icon">\u{1F50D}</span></div>' +
    '</div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>ID</th><th>Customer</th><th>Quantity</th><th>DR Number</th><th>Diverted At</th><th>Ticket</th><th>Ticket Status</th><th>Customer Address</th></tr></thead>' +
      '<tbody id="incident-history-tbody">' + (rows || '<tr class="empty-row"><td colspan="7">No incident history yet.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}

function getAllTripHistoryRows(){
  var deliveredMine = state.deliveries.filter(function(d){
    return d.driver === state.session.username && d.status === "Delivered";
  }).map(function(d){
    return {
      id: d.id,
      customerName: d.customerName,
      quantity: d.quantity,
      drNumber: d.drNumber,
      addresss: d.addresss,
      type: "Delivered",
      detail: "Delivered",
      remarks: "Delivered",
      badgeClass: "badge-delivered",
      sortAt: d.timestamps.Delivered || 0
    };
  });

  var incidentMine = state.deliveries.filter(function(d){
    return d.driver === state.session.username && d.status === "On Hold \u2013 Incident" && d.movedToHistory;
  }).map(function(d){
    var inc = d.incidentId ? findIncident(d.incidentId) : null;
    return {
      id: d.id,
      customerName: d.customerName,
      quantity: d.quantity,
      drNumber: d.drNumber,
      addresss: d.addresss,
      type: "Incident",
      detail: inc ? inc.status : "\u2014",
      remarks: inc ? inc.incidentLabel : "\u2014",
      badgeClass: inc ? badgeClassForTicket(inc.status) : "badge-unassigned",
      sortAt: (inc && d.timestamps[inc.milestone]) || 0
    };
  });

  return deliveredMine.concat(incidentMine).sort(function(a, b){
    return b.sortAt - a.sortAt;
  });
}

function renderAllTripHistory(){
  var combined = getAllTripHistoryRows();

  var rows = combined.map(function(r){
    return '<tr>' +
      '<td class="mono">' + r.id + '</td>' +
      '<td>' + escapeHtml(r.customerName) + '</td>' +
      '<td class="mono">' + escapeHtml(r.quantity) + '</td>' +
      '<td class="mono">' + escapeHtml(r.drNumber) + '</td>' +
      '<td><span class="dept-tag">' + r.type + '</span></td>' +
      '<td><span class="badge ' + r.badgeClass + '">' + escapeHtml(r.detail) + '</span></td>' +
      '<td class="cell-muted mono">' + fmtDateTime(r.sortAt) + '</td>' +
      '<td class="mono">' + escapeHtml(r.addresss) + '</td>' +
      '<td><button class="btn btn-sm btn-danger" data-action="delete-delivery" data-id="' + r.id + '">Delete</button></td>' +
    '</tr>';
  }).join("");

  return (
  '<div class="panel">' +
    '<div class="panel-head">' +
      '<div><h2>All trip history</h2><div class="ph-sub">Delivered History and Incident History combined, arranged by record date.</div></div>' +
      '<button class="btn btn-primary" data-action="print-dtr">Print DTR</button>' +
    '</div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>ID</th><th>Customer</th><th>Quantity</th><th>DR Number</th><th>Type</th><th>Status</th><th>Date</th><th>Customer Address</th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr class="empty-row"><td colspan="9">No trip history yet.</td></tr>') + '</tbody>' +
    '</table></div>' +
  '</div>'
  );
}
