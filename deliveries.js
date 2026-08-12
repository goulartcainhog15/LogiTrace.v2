// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Delivery lifecycle
   -------------------------------------------------------------------- */

function createDelivery(customerName, drNumber, addresss, quantity){
  var d = {
    id: nextDeliveryId(),
    customerName: customerName,
    drNumber: drNumber,
    addresss: addresss,
    quantity: quantity,
    driver: null,
    status: "Unassigned",
    incidentId: null,
    timestamps: {}
  };
  state.deliveries.unshift(d);
  persist();
  return d;
}

function deleteDelivery(deliveryId){
  var d = findDelivery(deliveryId);
  if (!d) return;
  if (!confirm("Delete DR " + d.drNumber + " (" + d.customerName + ")? This cannot be undone.")) return;
  state.deliveries = state.deliveries.filter(function(x){ return x.id !== deliveryId; });
  persist();
  showToast("DR " + d.drNumber + " removed from the delivery pool.", "info");
  render();
} 

function importDeliveriesFromExcel(file){
  var reader = new FileReader();
  reader.onload = function(e){
    try {
      var data = new Uint8Array(e.target.result);
      var workbook = XLSX.read(data, { type: "array" });
      var firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      var rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });

      if (!rows.length){
        showToast("The Excel file has no rows to import.", "danger");
        return;
      }

      var imported = 0;
      rows.forEach(function(row){
        var customerName = String(row["Customer Name"] || row["customerName"] || "").trim();
        var drNumber = String(row["DR Number"] || row["drNumber"] || "").trim();
        var quantity = String(row["Quantity"] || row["quantity"] || "").trim().replace(/[^0-9]/g, "");
        var addresss = String(row["Customer Address"] || row["addresss"] || "").trim();
        if (!customerName || !drNumber) return; // skip incomplete rows
        createDelivery(customerName, drNumber, addresss, quantity);
        imported++;
      });

      if (imported > 0){
        showToast(imported + " deliveries imported and added to the pool.", "success");
        render();
      } else {
        showToast("No valid rows found. Check your column headers.", "danger");
      }
    } catch(err){
      showToast("Could not read that file. Make sure it's a valid Excel file.", "danger");
    }
  };
  reader.readAsArrayBuffer(file);
}


function assignToSelf(deliveryId){
  var d = findDelivery(deliveryId);
  if (!d) return;
  d.driver = state.session.username;
  d.status = "Pending";
  d.timestamps.Pending = Date.now();
  persist();
  showToast("DR " + d.drNumber + " assigned. Shipment status set to Pending.", "info");
  render();
}

// Advance a delivery to the next checkpoint, stamp the time, then ask
// whether an issue occurred there (the spec's "diagnostic check").
function advanceCheckpoint(deliveryId, toStatus){
  var d = findDelivery(deliveryId);
  if (!d) return;
  d.status = toStatus;
  d.timestamps[toStatus] = Date.now();
  persist();

  state.modal = { type: "incidentCheck", deliveryId: deliveryId, milestone: toStatus };
  render();
}

function resumeDelivery(deliveryId){
  var d = findDelivery(deliveryId);
  if (!d) return;
  var inc = d.incidentId ? findIncident(d.incidentId) : null;
  if (!inc || inc.status !== "Closed"){
    showToast("This shipment can resume once its incident ticket is closed.", "danger");
    return;
  }
  d.status = inc.milestone;
  d.incidentId = null;
  persist();
  showToast("DR " + d.drNumber + " resumed from " + inc.milestone + ".", "success");
  render();
}

function goToPreviousCheckpoint(deliveryId){
  var d = findDelivery(deliveryId);
  if (!d) return;
  var idx = CHECKPOINTS.indexOf(d.status);
  if (idx <= 0) return;

  var prevStatus = CHECKPOINTS[idx - 1];
  delete d.timestamps[d.status];
  d.status = prevStatus;
  persist();
  showToast("DR " + d.drNumber + " reverted to " + prevStatus + ".", "info");
  render();
}
