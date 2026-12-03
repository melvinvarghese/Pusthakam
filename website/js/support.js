// Support page: UPI popup.
// The UPI ID is set once in support/index.html (the element with id="upi-id"); this script reads it from there.
// The optional QR image is website/assets/upi-qr.png; the QR area is hidden when that file is missing.
(() => {
  const idElement = document.getElementById("upi-id");
  const openButton = document.getElementById("upi-open");
  const dialog = document.getElementById("upi-dialog");
  if (!idElement || !openButton || !dialog || typeof dialog.showModal !== "function") return;

  const upiId = idElement.textContent.trim();
  const amount = dialog.querySelector("#upi-amount");
  const error = dialog.querySelector("#upi-amount-error");
  const pay = dialog.querySelector("#upi-pay");
  const copy = dialog.querySelector("#upi-copy");
  const qr = dialog.querySelector("#upi-qr");
  const qrImage = qr.querySelector("img");

  dialog.querySelector("[data-upi-id-text]").textContent = upiId;
  document.getElementById("upi").hidden = true;

  const hideQr = () => {
    qr.hidden = true;
    dialog.querySelector("[data-qr-hint]").hidden = true;
  };
  qrImage.addEventListener("error", hideQr);
  if (qrImage.complete && qrImage.naturalWidth === 0) hideQr();

  const isValid = (value) => value === "" || (/^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0);
  const payLink = (value) => {
    const params = [["pa", upiId], ["pn", "Melvin Varghese"], ["cu", "INR"]];
    if (value) params.push(["am", Number(value).toFixed(2)]);
    params.push(["tn", "Support Pusthakam"]);
    return "upi://pay?" + params.map(([key, part]) => `${key}=${encodeURIComponent(part)}`).join("&");
  };
  const showError = (show) => {
    error.hidden = !show;
    if (show) amount.setAttribute("aria-invalid", "true");
    else amount.removeAttribute("aria-invalid");
  };

  pay.href = payLink("");
  amount.addEventListener("input", () => {
    const value = amount.value.trim();
    if (isValid(value)) {
      showError(false);
      pay.href = payLink(value);
    }
  });
  amount.addEventListener("blur", () => showError(!isValid(amount.value.trim())));
  pay.addEventListener("click", (event) => {
    const value = amount.value.trim();
    if (!isValid(value)) {
      event.preventDefault();
      showError(true);
      amount.focus();
      return;
    }
    pay.href = payLink(value);
  });

  // Older browsers and some embedded views block the Clipboard API; fall back to a hidden text field.
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      dialog.append(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      copy.focus();
      return copied;
    }
  };

  let copyTimer;
  copy.addEventListener("click", async () => {
    copy.textContent = (await copyText(upiId)) ? "Copied" : "Copy failed";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copy.textContent = "Copy"; }, 2000);
  });

  openButton.addEventListener("click", (event) => {
    event.preventDefault();
    dialog.showModal();
  });
  dialog.querySelector("#upi-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => openButton.focus());
})();
