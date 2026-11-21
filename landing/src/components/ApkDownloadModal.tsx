"use client";

import React, { useState, useEffect } from "react";
import {
  Download,
  X,
  AlertTriangle,
  FolderDown,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Smartphone,
} from "lucide-react";

interface ApkDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  downloadUrl?: string;
}

export const ApkDownloadModal: React.FC<ApkDownloadModalProps> = ({
  isOpen,
  onClose,
  downloadUrl = "https://app.vinylflix.com/api/v1/app/download",
}) => {
  const [downloadStarted, setDownloadStarted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDownloadStarted(true);
      // Initiate download
      const timer = setTimeout(() => {
        window.location.href = downloadUrl;
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setDownloadStarted(false);
    }
  }, [isOpen, downloadUrl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#14002e] to-[#0a0017] border border-[#2a0054] shadow-2xl p-6 sm:p-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF0091]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#360099]/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors z-20"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF0091] to-[#360099] flex items-center justify-center shadow-lg shadow-[#FF0091]/25">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Vinylflix for Android
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF0091]/20 text-[#FF0091] border border-[#FF0091]/30">
                  v1.0.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Official Android Release • 19.5 MB • Android 7.0+
              </p>
            </div>
          </div>

          {/* Download Starting Banner */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-semibold truncate">
                {downloadStarted
                  ? "Download starting automatically..."
                  : "Preparing your APK package..."}
              </span>
            </div>
            <a
              href={downloadUrl}
              className="text-xs font-bold text-white hover:underline flex items-center gap-1 shrink-0 ml-2"
            >
              <RefreshCw className="w-3 h-3" /> Re-download
            </a>
          </div>
        </div>

        {/* 3-Step Installation Guide */}
        <div className="relative z-10 mt-6 space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Easy 3-Step Installation Guide
            </h4>
            <span className="text-[11px] text-[#FF0091] flex items-center gap-1 font-medium">
              <Sparkles className="w-3 h-3" /> 100% Safe & Virus Free
            </span>
          </div>

          {/* Step 1 */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0 font-bold text-xs">
              1
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Tap &quot;Download anyway&quot;</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                When Chrome or your browser displays{" "}
                <span className="text-slate-200 font-medium">
                  &quot;File might be harmful&quot;
                </span>
                , tap{" "}
                <span className="text-amber-300 font-semibold">
                  Download anyway
                </span>
                . This is a standard Android prompt for apps installed outside
                Google Play.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0 font-bold text-xs">
              2
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <FolderDown className="w-3.5 h-3.5 text-purple-400" />
                <span>Open the downloaded file</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Swipe down from the top of your screen to open your notification
                shade, or open your browser&apos;s Downloads list and tap{" "}
                <span className="text-purple-300 font-semibold">
                  vinylflix-v1.0.0.apk
                </span>
                .
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-xl bg-pink-500/15 text-[#FF0091] flex items-center justify-center shrink-0 font-bold text-xs">
              3
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF0091]" />
                <span>Enable &quot;Install unknown apps&quot;</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                If prompted, tap{" "}
                <span className="text-white font-medium">Settings</span>, toggle{" "}
                <span className="text-[#FF0091] font-semibold">
                  Allow from this source
                </span>
                , tap back, and tap{" "}
                <span className="text-emerald-400 font-semibold">Install</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="relative z-10 mt-6 pt-4 border-t border-[#2a0054] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400 text-center sm:text-left">
            Need direct file access?{" "}
            <a
              href={downloadUrl}
              className="text-[#FF0091] hover:underline font-semibold"
            >
              Direct APK link
            </a>
          </p>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF0091] to-[#360099] text-white text-xs font-bold hover:opacity-90 transition-opacity"
          >
            I&apos;ve Got It, Close
          </button>
        </div>
      </div>
    </div>
  );
};
