// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Root render
   -------------------------------------------------------------------- */

function render(){
  var app = document.getElementById("app");
  if (!state.session){
    app.innerHTML = renderLogin();
    return;
  }
  app.innerHTML = renderShell();
  if (state.modal){
    app.insertAdjacentHTML("beforeend", renderModal(state.modal));
  }
}
