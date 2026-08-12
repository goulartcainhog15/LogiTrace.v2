// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Modals
   -------------------------------------------------------------------- */

function renderModal(modal){
  if (modal.type === "incidentCheck") return renderIncidentCheckModal(modal);
  if (modal.type === "incidentForm") return renderIncidentFormModal(modal);
  if (modal.type === "ticketDetail") return renderTicketDetailModal(modal);
  if (modal.type === "moveHistoryCheck") return renderMoveHistoryCheckModal(modal); 
  if (modal.type === "cancelAssignmentCheck") return renderCancelAssignmentCheckModal(modal);
  if (modal.type === "editTrucker") return renderEditTruckerModal(modal);
  return "";
}

function renderIncidentCheckModal(modal){
  var d = findDelivery(modal.deliveryId);
  if (!d) return "";
  return (
  '<div class="modal-backdrop" data-action="backdrop">' +
    '<div class="modal" data-stop="1">' +
      '<div class="modal-head">' +
        '<div><h3>Checkpoint logged: ' + modal.milestone + '</h3><div class="mh-sub">' + d.id + ' \u00b7 DR ' + escapeHtml(d.drNumber) + ' \u00b7 ' + escapeHtml(d.customerName) + '</div></div>' +
        '<button class="modal-close" data-action="close-modal">&times;</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<p style="margin-top:0;color:var(--muted);font-size:13px;">The system checks for operational issues at every milestone. Did anything go wrong at ' + modal.milestone.toLowerCase() + '?</p>' +
        '<div class="incident-choice">' +
          '<button class="btn" data-action="no-issue" data-id="' + d.id + '">No issues \u2014 continue</button>' +
          '<button class="btn btn-danger" data-action="yes-issue" data-id="' + d.id + '" data-milestone="' + modal.milestone + '">Report an issue</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>'
  );
}

function renderEditTruckerModal(modal){
  var acc = null;
  for (var i=0;i<driverAccounts.length;i++){ if (driverAccounts[i].username === modal.username) acc = driverAccounts[i]; }
  if (!acc) return "";

  return (
  '<div class="modal-backdrop" data-action="backdrop">' +
    '<div class="modal modal-wide" data-stop="1">' +
      '<div class="modal-head">' +
        '<div><h3>Edit trucker account</h3><div class="mh-sub">' + escapeHtml(acc.name) + '</div></div>' +
        '<button class="modal-close" data-action="close-modal">&times;</button>' +
      '</div>' +
      '<form id="edit-trucker-form" data-original-username="' + escapeHtml(acc.username) + '">' +
        '<div class="modal-body">' +
          '<div class="grid grid-cols-2">' +
            '<div class="field"><label for="f-e-username">Username</label><input id="f-e-username" name="username" type="text" value="' + escapeHtml(acc.username) + '" required></div>' +
            '<div class="field"><label for="f-e-password">Password</label><input id="f-e-password" name="password" type="text" value="' + escapeHtml(acc.password) + '" required></div>' +
            '<div class="field"><label for="f-e-truck">Truck name</label><input id="f-e-truck" name="truckName" type="text" value="' + escapeHtml(acc.truck) + '" required></div>' +
            '<div class="field"><label for="f-e-plate">Plate number</label><input id="f-e-plate" name="plateNumber" type="text" class="mono" value="' + escapeHtml(acc.plate) + '" required></div>' +
            '<div class="field"><label for="f-e-driver">Driver\u2019s name</label><input id="f-e-driver" name="driverName" type="text" value="' + escapeHtml(acc.name) + '" required></div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>' +
          '<button type="submit" class="btn btn-primary">Save changes</button>' +
        '</div>' +
      '</form>' +
    '</div>' +
  '</div>'
  );
}

function renderCancelAssignmentCheckModal(modal){
  var d = findDelivery(modal.deliveryId);
  if (!d) return "";
  return (
  '<div class="modal-backdrop" data-action="backdrop">' +
    '<div class="modal" data-stop="1">' +
      '<div class="modal-head">' +
        '<div><h3>Checkpoint logged: ' + d.status + '</h3><div class="mh-sub">' + d.id + ' \u00b7 DR ' + escapeHtml(d.drNumber) + ' \u00b7 ' + escapeHtml(d.customerName) + '</div></div>' +
        '<button class="modal-close" data-action="close-modal">&times;</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<p style="margin-top:0;color:var(--muted);font-size:13px;">The system checks for active deliveries if the driver wanted to continue or cancel assignment?</p>' +
        '<div class="incident-choice">' +
          '<button class="btn" data-action="continue-assignment" data-id="' + d.id + '">Continue assignment</button>' +
          '<button class="btn btn-danger" data-action="cancel-assignment" data-id="' + d.id + '">Cancel assignment</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>'
  );
}

function renderMoveHistoryCheckModal(modal){
  var d = findDelivery(modal.deliveryId);
  if (!d) return "";
  return (
  '<div class="modal-backdrop" data-action="backdrop">' +
    '<div class="modal" data-stop="1">' +
      '<div class="modal-head">' +
        '<div><h3>On hold: ' + escapeHtml(d.status) + '</h3><div class="mh-sub">' + d.id + ' \u00b7 DR ' + escapeHtml(d.drNumber) + ' \u00b7 ' + escapeHtml(d.customerName) + '</div></div>' +
        '<button class="modal-close" data-action="close-modal">&times;</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<p style="margin-top:0;color:var(--muted);font-size:13px;">This delivery is on hold due to an incident. What would you like to do?</p>' +
        '<div class="incident-choice">' +
          '<button class="btn" data-action="continue-assignment" data-id="' + d.id + '">Continue assignment</button>' +
          '<button class="btn btn-danger" data-action="move-to-history" data-id="' + d.id + '">Move to incident history</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>'
  );
}

function renderIncidentFormModal(modal){
  var d = findDelivery(modal.deliveryId);
  if (!d) return "";
  var options = INCIDENT_TYPES.map(function(t){
    return '<option value="' + t.id + '">' + t.id + '. ' + escapeHtml(t.label) + '</option>';
  }).join("");

  return (
  '<div class="modal-backdrop" data-action="backdrop">' +
    '<div class="modal modal-wide" data-stop="1">' +
      '<div class="modal-head">' +
        '<div><h3>File incident report</h3><div class="mh-sub">' + d.id + ' \u00b7 DR ' + escapeHtml(d.drNumber) + ' \u00b7 Checkpoint: ' + modal.milestone + '</div></div>' +
        '<button class="modal-close" data-action="close-modal">&times;</button>' +
      '</div>' +
      '<form id="incident-form" data-delivery="' + d.id + '" data-milestone="' + modal.milestone + '">' +
        '<div class="modal-body">' +
          '<div class="field">' +
            '<label for="f-incident-type">Incident classification</label>' +
            '<select id="f-incident-type" name="incidentTypeId" required>' +
              '<option value="" disabled selected>Select the incident that occurred</option>' +
              options +
            '</select>' +
            '<div class="field-hint" id="dept-preview">The concerned department is assigned automatically based on your selection.</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-incident-desc">Description</label>' +
            '<textarea id="f-incident-desc" name="description" placeholder="What happened at this checkpoint?" required></textarea>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>' +
          '<button type="submit" class="btn btn-danger">Submit report</button>' +
        '</div>' +
      '</form>' +
    '</div>' +
  '</div>'
  );
}

function renderTicketDetailModal(modal){
  var t = findIncident(modal.ticketId);
  if (!t) return "";
  var role = state.session.role;

  var timelineHtml =
    '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-body"><b>Reported</b><p>' + escapeHtml(t.reportedBy) + ' flagged an issue at ' + t.milestone + '.</p><time>' + fmtDateTime(t.reportedAt) + '</time></div></div>' +
    (t.endorsedAt ? '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-body"><b>Endorsed to HR</b><p>Printed and physically handed to HR to begin due process.</p><time>' + fmtDateTime(t.endorsedAt) + '</time></div></div>' : '') +
    (t.feedbackAt ? '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-body"><b>Department feedback received</b><p>' + escapeHtml(t.departmentFeedback) + '</p><time>' + fmtDateTime(t.feedbackAt) + '</time></div></div>' : '') +
    (t.closedAt ? '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-body"><b>Closed</b><p>Sanction: ' + escapeHtml(t.sanction) + '</p><time>' + fmtDateTime(t.closedAt) + '</time></div></div>' : '');

  var actionHtml = "";
  if (role === "admin"){
    if (t.status === "Reported"){
      actionHtml = '<button class="btn btn-primary" data-action="endorse-hr" data-id="' + t.id + '">Print &amp; endorse to HR</button>';
    }
    actionHtml += '<button class="btn btn-primary btn-block" data-action="print-ticket" data-id="' + t.id + '">Print</button>';
  }

  return (
  '<div class="modal-backdrop" data-action="backdrop">' +
    '<div class="modal modal-wide" data-stop="1">' +
      '<div class="modal-head">' +
        '<div><h3>' + t.id + '</h3><div class="mh-sub">' + escapeHtml(t.customerName) + ' \u00b7 DR ' + escapeHtml(t.drNumber) + '</div></div>' +
        '<button class="modal-close" data-action="close-modal">&times;</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="ticket-meta">' +
          '<div class="tm-item"><div class="tm-label">Classification</div><div class="tm-value">' + escapeHtml(t.incidentLabel) + '</div></div>' +
          '<div class="tm-item"><div class="tm-label">Department</div><div class="tm-value">' + escapeHtml(t.department) + '</div></div>' +
          '<div class="tm-item"><div class="tm-label">Checkpoint</div><div class="tm-value">' + t.milestone + '</div></div>' +
          '<div class="tm-item"><div class="tm-label">Status</div><div class="tm-value"><span class="badge ' + badgeClassForTicket(t.status) + '">' + t.status + '</span></div></div>' +
        '</div>' +
        '<div class="field-hint" style="margin-bottom:10px;">Description</div>' +
        '<p style="margin:0 0 14px;font-size:13px;">' + escapeHtml(t.description) + '</p>' +
        '<div class="log-line">' + t.emailLog.map(function(l){ return escapeHtml(l.text); }).join("<br>") + '</div>' +
        '<div class="timeline" style="margin-top:18px;">' + timelineHtml + '</div>' +
      '</div>' +
      (actionHtml ? '<div class="modal-foot">' + actionHtml + '</div>' : '') +
    '</div>' +
  '</div>'
  );
}
