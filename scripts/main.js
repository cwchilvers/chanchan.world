// ---------- Initial view ----------
var start = location.hash.slice(1);
show(VIEWS[start] ? start : "welcome");
