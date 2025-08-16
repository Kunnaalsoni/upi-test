"use client";
import { useState, useEffect } from "react";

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
  const [devtoolsOpen, setDevtoolsOpen] = useState(false);
  const note = `ONLINE-PAY ${orderRef}`;

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);

  // --- Devtools deterrent ---
  useEffect(() => {
    const onContext = (e) => e.preventDefault();
    const onKey = (e) => {
      if (e.key === "F12") { e.preventDefault(); e.stopPropagation(); }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ["I","J","C"].includes(e.key.toUpperCase())) {
        e.preventDefault(); e.stopPropagation();
      }
      if ((e.ctrlKey || e.metaKey) && ["U","S"].includes(e.key.toUpperCase())) {
        e.preventDefault(); e.stopPropagation();
      }
    };
    document.addEventListener("contextmenu", onContext);
    document.addEventListener("keydown", onKey, true);

    const threshold = 160;
    const detect = () => {
      const w = window.outerWidth - window.innerWidth;
      const h = window.outerHeight - window.innerHeight;
      setDevtoolsOpen(w > threshold || h > threshold);
    };
    const resizeHandler = () => detect();
    window.addEventListener("resize", resizeHandler);

    const probe = {};
    let triggered = false;
    Object.defineProperty(probe, "id", {
      get() { triggered = true; setDevtoolsOpen(true); return "blocked"; },
    });
    const interval = setInterval(() => {
      triggered = false;
      // eslint-disable-next-line no-console
      console.log("%c", probe);
      if (!triggered) detect();
    }, 1200);

    detect();

    return () => {
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", resizeHandler);
      clearInterval(interval);
    };
  }, []);
  // --- end deterrent ---

  const sanitizeAmount = (v) => {
    const cleaned = v.replace(/[^\d.]/g, "");
    const [i = "", d = ""] = cleaned.split(".");
    return d ? `${i.slice(0, 9)}.${d.slice(0, 2)}` : i.slice(0, 9);
  };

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

  const buildIntentFor = (pkg) =>
    `intent://${buildUpiUri().replace("upi://", "")}#Intent;scheme=upi;package=${pkg};end`;

  const currentHref = () => {
    if (isAndroid) {
      if (app === "gpay") return buildIntentFor("com.google.android.apps.nbu.paisa.user");
      if (app === "phonepe") return buildIntentFor("com.phonepe.app");
      if (app === "paytm") return buildIntentFor("net.one97.paytm");
      return buildUpiUri(); // Android chooser
    }
    // iOS & others → plain upi:// (Safari prompts if a UPI app is installed)
    return buildUpiUri();
  };

  const handlePay = () => {
    setFallbackMsg("");
    if (devtoolsOpen) {
      alert("Please close Developer Tools to continue.");
      return;
    }
    const value = Number(amount);
    if (!value || value <= 0) {
      alert("Enter a valid amount (> 0)");
      return;
    }
    const link = currentHref();

    // Must open in the SAME tab for iOS custom-scheme
    const start = Date.now();
    window.location.href = link;

    // Soft fallback message (no QR): if nothing opened, show a tip.
    setTimeout(() => {
      if (document.visibilityState === "visible" && Date.now() - start > 1400) {
        setFallbackMsg(
          "If nothing opened, make sure a UPI app is installed. You can also long-press the Pay button and choose 'Open' or copy the link below and open it from your UPI app."
        );
      }
    }, 1500);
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
              <button onClick={() => setPreset(50)} className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800">₹50</button>
              <button onClick={() => setPreset(100)} className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800">₹100</button>
              <button onClick={() => setPreset(500)} className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800">₹500</button>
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


      </main>
    </div>
  );
}
