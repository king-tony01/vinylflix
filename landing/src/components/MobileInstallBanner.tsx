"use client";

import React, { useState, useEffect } from "react";
import { Smartphone, Download, X } from "lucide-react";

interface MobileInstallBannerProps {
  onOpenDownload: () => void;
}

export const MobileInstallBanner: React.FC<MobileInstallBannerProps> = ({
  onOpenDownload,
}) => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if dismissed previously in this session
    const dismissed = sessionStorage.getItem("vf_dismiss_apk_banner");
    if (dismissed) return;

    // Detect if user is browsing from an Android mobile device
    const isAndroid =
      typeof navigator !== "undefined" &&
      /Android/i.test(navigator.userAgent);

    if (isAndroid) {
      setShowBanner(true);
    }
  }, []);

  const handleDismiss = () => {
    setShowBanner(false);
    sessionStorage.setItem("vf_dismiss_apk_banner", "true");
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden animate-in slide-in-from-bottom-5 duration-300">
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#14002e] to-[#0a0017] border border-[#FF0091]/50 shadow-2xl shadow-[#FF0091]/20 backdrop-blur-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF0091] to-[#360099] flex items-center justify-center text-white shrink-0 shadow-md">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold text-white truncate">
                Vinylflix Android App
              </p>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-pink-500/20 text-[#FF0091]">
                FREE
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate">
              Offline downloads & 4K cinema
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenDownload}
            className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#FF0091] to-[#7928CA] text-white text-xs font-bold shadow-md hover:opacity-90 active:scale-95 transition-all flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
          <button
            onClick={handleDismiss}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
