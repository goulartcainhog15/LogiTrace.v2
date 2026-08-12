// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Authentication
   -------------------------------------------------------------------- */

function attemptLogin(username, password){
  var user = findUser(username);
  if (!user || user.password !== password){
    state.loginError = "Incorrect username or password. Check your credentials and try again.";
    render();
    return;
  }
  state.loginError = "";
  state.session = { username: user.username, role: user.role, name: user.name, title: user.title, truck: user.truck || null, plate: user.plate || null };
  state.view = defaultViewForRole(user.role);
  render();
}

function logout(){
  state.session = null;
  state.view = null;
  render();
}

function defaultViewForRole(role){
  if (role === "admin") return "incidents";
  if (role === "logistics") return "manage";
  if (role === "driver") return "active";
  return null;
}
