// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Incident lifecycle
   -------------------------------------------------------------------- */

function fileIncident(deliveryId, milestone, incidentTypeId, description){
  var d = findDelivery(deliveryId);
  if (!d) return;
  var type = incidentType(incidentTypeId);
  var ticket = {
    id: nextIncidentId(),
    deliveryId: deliveryId,
    drNumber: d.drNumber,
    customerName: d.customerName,
    milestone: milestone,
    incidentTypeId: incidentTypeId,
    incidentLabel: type.label,
    department: type.dept,
    description: description,
    reportedBy: state.session.username,
    reportedAt: Date.now(),
    status: "Reported",
    emailLog: [
      { at: Date.now(), text: "Email notification sent to " + type.dept + "." }
    ],
    endorsedAt: null,
    departmentFeedback: null,
    feedbackAt: null,
    sanction: null,
    closedAt: null
  };
  state.incidents.unshift(ticket);

  // Breaks the linear tracking loop — delivery is diverted, not advanced.
  d.status = "On Hold \u2013 Incident";
  d.incidentId = ticket.id;

  persist();
  showToast("Incident " + ticket.id + " routed to " + type.dept + ".", "danger");
}

function endorseToHR(incidentId){
  var t = findIncident(incidentId);
  if (!t) return;
  t.status = "Endorsed to HR";
  t.endorsedAt = Date.now();
  persist();
  printIncidentReport(t);
  showToast("Incident " + t.id + " printed and endorsed to HR.", "info");
  render();
}


function submitDepartmentFeedback(incidentId, text){
  var t = findIncident(incidentId);
  if (!t || !text.trim()) return;
  t.departmentFeedback = text.trim();
  t.status = "Feedback Received";
  t.feedbackAt = Date.now();
  persist();
  showToast("Feedback from " + t.department + " logged for " + t.id + ".", "info");
  render();
}

function issueSanctionAndClose(incidentId, text){
  var t = findIncident(incidentId);
  if (!t || !text.trim()) return;
  t.sanction = text.trim();
  t.status = "Closed";
  t.closedAt = Date.now();
  persist();
  showToast("Sanction issued. Incident " + t.id + " closed.", "success");
  render();
}

function createTruckerAccount(username, password, truckName, plateNumber, driverName){
  username = (username || "").trim();
  password = (password || "").trim();
  truckName = (truckName || "").trim();
  plateNumber = (plateNumber || "").trim();
  driverName = (driverName || "").trim();

  if (!username || !password || !truckName || !plateNumber || !driverName) return false;

  if (findUser(username)){
    showToast("Username \"" + username + "\" is already taken.", "danger");
    return false;
  }

  driverAccounts.push({
    username: username,
    password: password,
    role: "driver",
    name: driverName,
    title: "Driver",
    truck: truckName,
    plate: plateNumber
  });
  persist();
  showToast("Trucker account for " + driverName + " created.", "success");
  return true;
}

function deleteTruckerAccount(username){
  var acc = null;
  for (var i=0;i<driverAccounts.length;i++){ if (driverAccounts[i].username === username) acc = driverAccounts[i]; }
  if (!acc) return;
  if (!confirm("Delete trucker account for " + acc.name + " (" + acc.username + ")? This cannot be undone.")) return;
  driverAccounts = driverAccounts.filter(function(a){ return a.username !== username; });
  persist();
  showToast("Trucker account for " + acc.name + " deleted.", "info");
  render();
}

function updateTruckerAccount(originalUsername, newUsername, newPassword, truckName, plateNumber, driverName){
  newUsername = (newUsername || "").trim();
  newPassword = (newPassword || "").trim();
  truckName = (truckName || "").trim();
  plateNumber = (plateNumber || "").trim();
  driverName = (driverName || "").trim();

  if (!newUsername || !newPassword || !truckName || !plateNumber || !driverName) return false;

  var acc = null;
  for (var i=0;i<driverAccounts.length;i++){ if (driverAccounts[i].username === originalUsername) acc = driverAccounts[i]; }
  if (!acc) return false;

  if (newUsername !== originalUsername && findUser(newUsername)){
    showToast("Username \"" + newUsername + "\" is already taken.", "danger");
    return false;
  }

  acc.username = newUsername;
  acc.password = newPassword;
  acc.truck = truckName;
  acc.plate = plateNumber;
  acc.name = driverName;

  // Keep any in-progress deliveries pointed at the (possibly new) username
  if (newUsername !== originalUsername){
    state.deliveries.forEach(function(d){
      if (d.driver === originalUsername) d.driver = newUsername;
    });
  }

  persist();
  showToast("Trucker account for " + driverName + " updated.", "success");
  return true;
}
