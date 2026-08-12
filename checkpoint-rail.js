// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Checkpoint rail (signature component)
   -------------------------------------------------------------------- */

function renderRail(delivery, size){
  var order = CHECKPOINTS;
  var currentIdx = order.indexOf(delivery.status);
  var isIncident = delivery.status === "On Hold \u2013 Incident";
  var brokenAtIdx = -1;
  if (isIncident){
    var inc = delivery.incidentId ? findIncident(delivery.incidentId) : null;
    brokenAtIdx = inc ? order.indexOf(inc.milestone) : -1;
  }

  var html = '<div class="rail">';
  for (var i=0;i<order.length;i++){
    var step = order[i];
    var cls = "rail-node";
    if (isIncident && i === brokenAtIdx){
      cls += " broken";
    } else if (isIncident && i > brokenAtIdx){
      cls += "";
    } else if (currentIdx > i || (currentIdx === order.length-1 && !isIncident)) {
      cls += " done";
    } else if (i === currentIdx && !isIncident){
      cls += " current";
    } else if (delivery.timestamps && delivery.timestamps[step]){
      cls += " done";
    }
    html += '<div class="' + cls + '">' +
              '<div class="rn-line"></div>' +
              '<div class="rn-dot"></div>' +
              '<div class="rn-label">' + step + '</div>' +
            '</div>';
  }
  html += '</div>';
  return html;
}
