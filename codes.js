// Links made before 13.12 still open the same shade: TIANYA and RONGYUE codes are TY and RY now,
// and for a day the leathers lived on the MeterYard page.
"use strict";
{
  const address = new URL(location.href);
  for (const key of ["color", "set"]) {
    const value = address.searchParams.get(key);
    if (/(TIANYA|RONGYUE)-\d/.test(value || "")) {
      address.searchParams.set(key, value.replace(/TIANYA-(?=\d)/g, "TY-").replace(/RONGYUE-(?=\d)/g, "RY-"));
      history.replaceState(history.state, "", address);
    }
  }
  const leather = /^(K66|368|TY|RY)-/.exec(address.searchParams.get("color") || "");
  if (leather && /\/fabric\/meteryard\/$/.test(address.pathname)) {
    const slug = { K66: "leather-k66", 368: "leather-368", TY: "leather-tianya", RY: "leather-rongyue" }[leather[1]];
    location.replace(address.pathname.replace("meteryard", slug) + address.search);
  }
}
