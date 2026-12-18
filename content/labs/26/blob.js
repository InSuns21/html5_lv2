"use strict";
(async () => {
  const bytes = new Uint8Array([65, 66, 67]);
  const blob = new Blob([bytes.subarray(1)], {type: "text/plain"});
  bytes[1] = 90;
  console.log("blob", blob.size, await blob.text());
  console.log("bytes", bytes.join(","));
  const url = URL.createObjectURL(blob);
  try { console.log("url", url.startsWith("blob:")); }
  finally { URL.revokeObjectURL(url); }
  console.log("after revoke", await blob.text());
})();
