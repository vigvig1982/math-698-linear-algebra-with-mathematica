/* Keep a direct data URL as a fallback when JavaScript is unavailable. */
(function () {
  const link = document.getElementById("vos-la-zip");
  if (!link || !link.href.startsWith("data:application/zip;base64,") || !URL.createObjectURL) return;
  const payload = link.href.split(",")[1];
  const bytes = Uint8Array.from(atob(payload), c => c.charCodeAt(0));
  link.href = URL.createObjectURL(new Blob([bytes], {type: "application/zip"}));
})();
