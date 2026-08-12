// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Login view
   -------------------------------------------------------------------- */

function renderLogin(){
  var demoRail = (function(){
    var fake = { status: "Queueing", timestamps: {} };
    return renderRail(fake);
  })();

  return (
  '<div class="login-shell">' +
    '<div class="login-brandside">' +
      '<div class="login-top-row">' +
        '<div class="brand-mark"><span class="dot"></span>LogiTrace</div>' +
        renderThemeToggle() +
      '</div>' +
      '<div class="brand-copy">' +
        '<h1>Every shipment leaves a trail.</h1>' +
        '<p>Track deliveries checkpoint by checkpoint, and the moment something goes wrong, route it straight to the department that owns it.</p>' +
        '<div class="hero-rail">' +
          demoRail +  
        '</div>' +
      '</div>' +
      '<div class="section-eyebrow">Delivery Tracking &amp; Incident Reporting</div>' +
    '</div>' +
    '<div class="login-formside">' +
      '<div class="login-card">' +
        '<h2>Sign in</h2>' +
        '<p class="sub">Access your role\u2019s dashboard.</p>' +
        (state.loginError ? '<div class="form-error">' + escapeHtml(state.loginError) + '</div>' : '') +
        '<form id="login-form">' +
          '<div class="field"><label for="f-username">Username</label>' +
            '<input id="f-username" name="username" type="text" autocomplete="username" placeholder="e.g. driver1" required></div>' +
          '<div class="field"><label for="f-password">Password</label>' +
            '<input id="f-password" name="password" type="password" autocomplete="current-password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" required></div>' +
          '<button type="submit" class="btn btn-primary btn-block">Sign in</button>' + '<div class="user"><p>Copyright © Designed & Developed by Goulart C. Cainhog Jr. MITO Student in USTP-CDO</p></div>' +
  '</div>'
  );
}
