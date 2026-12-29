// A content script the background registers only for the sites in the excluded list (pe;
// background.js, excludedScript). At document_start, before storage answers, it tells page.js to put
// nothing in: the page loads as if sobrio were not there. Either one may run first.
globalThis.sobrio = globalThis.sobrio || {};
sobrio.excluded = true;
sobrio.onExcluded?.();
