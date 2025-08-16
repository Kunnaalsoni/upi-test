"use client";
import { useState } from "react";

export default function Home() {
  // ---- YOUR DETAILS ----
  const VPA = "yajan.2323@okicici";
  const PAYEE_NAME = "Guru Trading";
  // ----------------------

  const [amount, setAmount] = useState("100.00");
  const [app, setApp] = useState("any"); // any | gpay | phonepe | paytm
  const [orderRef] = useState(
    () => "ORD-" + Math.random().toString(36).slice(2, 8).toUpperCase()
  );
  const [fallbackMsg, setFallbackMsg] = useState("");
  const note = `ONLINE-PAY ${orderRef}`;

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);

  const sanitizeAmount = (v) => {
    const cleaned = v.replace(/[^\d.]/g, "");
    const [i = "", d = ""] = cleaned.split(".");
    return d ? `${i.slice(0, 9)}.${d.slice(0, 2)}` : i.slice(0, 9);
  };

  // Base UPI link (works on Android & iOS Safari if any UPI app is installed)
  const buildUpiUri = () => {
    const am = Number(amount || 0).toFixed(2);
    const params = new URLSearchParams({
      pa: VPA,
      pn: PAYEE_NAME,
      am,
      cu: "INR",
      tn: note,
      tr: orderRef,
    });
    return `upi://pay?${params.toString()}`;
  };

  // iOS: app-specific deep links (best-effort)
  // Google Pay officially supports gpay:// with UPI params under /upi/pay
  const buildGPayIOS = () => {
    const am = Number(amount || 0).toFixed(2);
    const params = new URLSearchParams({
      pa: VPA,
      pn: PAYEE_NAME,
      am,
      cu: "INR",
      tn: note,
      tr: orderRef,
    });
    return `gpay://upi/pay?${params.toString()}`;
  };

  // Paytm commonly uses the paytmmp:// scheme; path /pay with UPI params
  const buildPaytmIOS = () => {
    // If Paytm isn't installed, we'll auto-fallback to upi:// in handlePay
    const upi = buildUpiUri();
    // Convert "upi://pay?..." -> "paytmmp://pay?..."
    return upi.replace("upi://pay?", "paytmmp://pay?");
  };

  // Android: force-open a specific app via Chrome intent
  const buildIntentFor = (pkg) =>
    `intent://${buildUpiUri().replace("upi://", "")}#Intent;scheme=upi;package=${pkg};end`;

  const currentHref = () => {
    if (isIOS) {
      if (app === "gpay") return buildGPayIOS();
      if (app === "paytm") return buildPaytmIOS();
      // PhonePe on iOS doesn't expose a reliable public scheme for web — fall back:
      return buildUpiUri();
    }
    // Android
    if (app === "gpay") return buildIntentFor("com.google.android.apps.nbu.paisa.user");
    if (app === "phonepe") return buildIntentFor("com.phonepe.app");
    if (app === "paytm") return buildIntentFor("net.one97.paytm");
    return buildUpiUri(); // chooser
  };

  const handlePay = () => {
    setFallbackMsg("");
    const value = Number(amount);
    if (!value || value <= 0) {
      alert("Enter a valid amount (> 0)");
      return;
    }

    const primary = currentHref();
    const upiFallback = buildUpiUri();

    // Must open in SAME tab for iOS custom schemes
    const start = Date.now();
    window.location.href = primary;

    // iOS: if an app-specific scheme (gpay/paytm) fails, fall back to generic upi://
    if (isIOS && (app === "gpay" || app === "paytm")) {
      setTimeout(() => {
        if (document.visibilityState === "visible") {
          window.location.href = upiFallback;
        }
      }, 1200);
    }


  };

  const setPreset = (val) => setAmount(Number(val).toFixed(2));

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start max-w-xl w-full">
        <h2 className="font-bold text-2xl">Pay via UPI</h2>

        {/* Amount */}
        <div className="w-full">
          <label className="block text-sm mb-2">Amount (INR)</label>
          <div className="flex gap-3">
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
              onBlur={() => setAmount((prev) => (prev ? Number(prev).toFixed(2) : "0.00"))}
              placeholder="0.00"
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-neutral-400"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setPreset(50)}
                className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                ₹50
              </button>
              <button
                onClick={() => setPreset(100)}
                className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                ₹100
              </button>
              <button
                onClick={() => setPreset(500)}
                className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                ₹500
              </button>
            </div>
          </div>
        </div>

        {/* App selector */}
        <div className="w-full">
          <label className="block text-sm mb-2">Choose app</label>
          <div className="flex flex-wrap gap-2">
            {[
              { key: "any", label: "Any UPI (chooser)" },
              { key: "gpay", label: "Google Pay" },
              { key: "phonepe", label: "PhonePe" },
              { key: "paytm", label: "Paytm" },
            ].map((opt) => (
              <button
                key={opt.key}
                onClick={() => setApp(opt.key)}
                className={[
                  "px-4 py-2 rounded-full border text-sm transition-colors",
                  app === opt.key
                    ? "bg-foreground text-background border-transparent"
                    : "border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800",
                ].join(" ")}
              >
                {opt.label}
              </button>
            ))}
          </div>

        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handlePay}
            className="rounded-full border border-transparent transition-colors flex items-center justify-center bg-foreground text-background hover:opacity-90 font-medium text-sm sm:text-base h-10 sm:h-12 px-5"
          >
            Pay now
          </button>

          <button
            onClick={async () => {
              const link = currentHref();
              await navigator.clipboard.writeText(link);
              alert("Link copied!");
            }}
            className="rounded-full border border-neutral-300 dark:border-neutral-700 px-5 h-10 sm:h-12 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Copy link
          </button>
        </div>

        {/* Soft fallback (no QR) */}
        {fallbackMsg && (
          <div className="text-xs text-neutral-500 mt-2">
            {fallbackMsg}
            <div className="mt-1 break-all">{buildUpiUri()}</div>
          </div>
        )}
      </main>
    </div>
  );
}
