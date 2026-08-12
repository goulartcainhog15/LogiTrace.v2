// LogiTrace application bootstrap.
// All feature code lives in the modules under js/.
// This file intentionally contains startup only.

/* --------------------------------------------------------------------
   Init
   -------------------------------------------------------------------- */

loadDB();
loadTheme();
applyTheme();
render();
