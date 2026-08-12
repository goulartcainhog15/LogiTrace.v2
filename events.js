// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Event delegation
   -------------------------------------------------------------------- */

document.addEventListener("click", function(e){
  var backdropEl = e.target.closest('[data-action="backdrop"]');
  var stopEl = e.target.closest('[data-stop]');
  if (backdropEl && !stopEl){
    state.modal = null;
    render();
    return;
  }

  var btn = e.target.closest("[data-action]");
  if (!btn) return;
  var action = btn.getAttribute("data-action");

  if (action === "logout"){ logout(); return; }

  if (action === "toggle-theme"){ toggleTheme(); return; }

  if (action === "nav"){
    state.view = btn.getAttribute("data-view");
    render();
    return;
  }

  if (action === "close-modal"){
    state.modal = null;
    render();
    return;
  }

  if (action === "import-excel"){
    document.getElementById("excel-file-input").click();
    return;
  }

  if (action === "assign"){
    assignToSelf(btn.getAttribute("data-id"));
    state.view = "active";
    render();
    return;
  }

  if (action === "delete-delivery"){
    deleteDelivery(btn.getAttribute("data-id"));
    return;
  }

  if (action === "delete-trucker"){
    deleteTruckerAccount(btn.getAttribute("data-id"));
    return;
  }

  if (action === "edit-trucker"){
    state.modal = { type: "editTrucker", username: btn.getAttribute("data-id") };
    render();
    return;
  }


  if (action === "advance"){
    advanceCheckpoint(btn.getAttribute("data-id"), btn.getAttribute("data-to"));
    return;
  }

  if (action === "resume-delivery"){
    resumeDelivery(btn.getAttribute("data-id"));
    return;
  }

  if (action === "back-previous"){
    goToPreviousCheckpoint(btn.getAttribute("data-id"));
    return;
  }

  if (action === "confirm-move-history"){
    state.modal = { type: "moveHistoryCheck", deliveryId: btn.getAttribute("data-id") };
    render();
    return;
  }

  if (action === "confirm-cancel-assignment"){
  state.modal = { type: "cancelAssignmentCheck", deliveryId: btn.getAttribute("data-id") };
  render();
  return;
}

if (action === "cancel-assignment"){
  var dCancel = findDelivery(btn.getAttribute("data-id"));
  if (dCancel){
    dCancel.driver = null;
    dCancel.status = "Unassigned";
    dCancel.timestamps = {};
    dCancel.incidentId = null;
    persist();
    showToast("DR " + dCancel.drNumber + " assignment cancelled. Back in the delivery pool.", "info");
  }
  state.modal = null;
  state.view = "new";
  render();
  return;
}

  if (action === "continue-assignment"){
    state.modal = null;
    render();
    return;
  }

  if (action === "move-to-history"){
    var dm = findDelivery(btn.getAttribute("data-id"));
    if (dm){
      dm.movedToHistory = true;
      persist();
      showToast("DR " + dm.drNumber + " moved to incident history.", "info");
    }
    state.modal = null;
    render();
    return;
  }

  if (action === "no-issue"){
    state.modal = null;
    render();
    return;
  }

  if (action === "yes-issue"){
    state.modal = {
      type: "incidentForm",
      deliveryId: btn.getAttribute("data-id"),
      milestone: btn.getAttribute("data-milestone")
    };
    render();
    return;
  }

  if (action === "open-ticket"){
    var idAttr = btn.getAttribute("data-id");
    // Could be triggered from a delivery card (ticket id already known) or dashboard row.
    state.modal = { type: "ticketDetail", ticketId: idAttr };
    render();
    return;
  }

  if (action === "endorse-hr"){
    endorseToHR(btn.getAttribute("data-id"));
    return;
  }

  if (action === "print-ticket"){
    var ticketToPrint = findIncident(btn.getAttribute("data-id"));
    if (ticketToPrint) printIncidentReport(ticketToPrint);
    return;
  }

  if (action === "print-dtr"){
    printDTR();
    return;
  }
});

document.addEventListener("submit", function(e){
  var form = e.target;

  if (form.id === "login-form"){
    e.preventDefault();
    var fd = new FormData(form);
    attemptLogin((fd.get("username") || "").trim(), fd.get("password") || "");
    return;
  }

  if (form.id === "delivery-form"){
    e.preventDefault();
    var fd2 = new FormData(form);
    var customerName = (fd2.get("customerName") || "").trim();
    var drNumber = (fd2.get("drNumber") || "").trim();
    var addresss = (fd2.get("addresss") || "").trim();
    var quantity = (fd2.get("quantity") || "").trim();
    if (!customerName || !drNumber || !/^[0-9]+$/.test(quantity)) return;
    createDelivery(customerName, drNumber, addresss, quantity);
    showToast("DR " + drNumber + " added to the delivery pool.", "success");
    render();
    return;
  }

  if (form.id === "incident-form"){
    e.preventDefault();
    var fd3 = new FormData(form);
    var typeId = parseInt(fd3.get("incidentTypeId"), 10);
    var description = (fd3.get("description") || "").trim();
    if (!typeId || !description) return;
    fileIncident(form.getAttribute("data-delivery"), form.getAttribute("data-milestone"), typeId, description);
    state.modal = null;
    render();
    return;
  }

  if (form.id === "feedback-form"){
    e.preventDefault();
    var fd4 = new FormData(form);
    submitDepartmentFeedback(form.getAttribute("data-id"), fd4.get("feedback") || "");
    state.modal = { type: "ticketDetail", ticketId: form.getAttribute("data-id") };
    render();
    return;
  }

  if (form.id === "sanction-form"){
    e.preventDefault();
    var fd5 = new FormData(form);
    issueSanctionAndClose(form.getAttribute("data-id"), fd5.get("sanction") || "");
    state.modal = null;
    render();
    return;
  }

  if (form.id === "trucker-form"){
    e.preventDefault();
    var fdT = new FormData(form);
    var okT = createTruckerAccount(fdT.get("username"), fdT.get("password"), fdT.get("truckName"), fdT.get("plateNumber"), fdT.get("driverName"));
    if (okT){
      form.reset();
      render();
    }
    return;
  }

  if (form.id === "edit-trucker-form"){
    e.preventDefault();
    var fdE = new FormData(form);
    var okE = updateTruckerAccount(
      form.getAttribute("data-original-username"),
      fdE.get("username"),
      fdE.get("password"),
      fdE.get("truckName"),
      fdE.get("plateNumber"),
      fdE.get("driverName")
    );
    if (okE){
      state.modal = null;
      render();
    }
    return;
  }
});

document.addEventListener("change", function(e){
  if (e.target.id === "f-incident-type"){
    var t = incidentType(parseInt(e.target.value, 10));
    var hint = document.getElementById("dept-preview");
    if (hint && t) hint.textContent = "Routes automatically to: " + t.dept + ".";
  }
});

document.addEventListener("input", function(e){
  if (e.target.id === "f-qty"){
    e.target.value = e.target.value.replace(/[^0-9]/g, "");
  }
});


/* --------------------------------------------------------------------
   Table search (Incident Dashboard / All Deliveries / Delivery Records)
   -------------------------------------------------------------------- */

function filterTableRows(tbodyId, query){
  var tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  var q = query.trim().toLowerCase();
  var rows = tbody.querySelectorAll("tr:not(.empty-row)");
  var firstMatch = null;

  rows.forEach(function(row){
    var text = row.textContent.toLowerCase();
    var matches = !q || text.indexOf(q) !== -1;
    row.classList.toggle("row-hidden", !matches);
    row.classList.remove("row-highlight");
    if (matches && q && !firstMatch) firstMatch = row;
  });

  if (firstMatch){
    firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
    firstMatch.classList.add("row-highlight");
    setTimeout(function(){ firstMatch.classList.remove("row-highlight"); }, 1600);
  }
}

document.addEventListener("input", function(e){
  if (e.target.id === "search-incidents"){
    filterTableRows("incidents-tbody", e.target.value);
  }
  if (e.target.id === "search-deliveries"){
    filterTableRows("deliveries-tbody", e.target.value);
  }
  if (e.target.id === "search-trip-history"){
    filterTableRows("trip-history-tbody", e.target.value);
  }
  if (e.target.id === "search-incident-history"){
    filterTableRows("incident-history-tbody", e.target.value);
  }
});

document.addEventListener("change", function(e){
  if (e.target.id === "excel-file-input" && e.target.files && e.target.files[0]){
    importDeliveriesFromExcel(e.target.files[0]);
    e.target.value = ""; // reset so the same file can be re-imported if needed
  }
});
