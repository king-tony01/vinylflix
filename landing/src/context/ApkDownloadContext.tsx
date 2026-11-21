"use client";

import React, { createContext, useContext, useState } from "react";
import { ApkDownloadModal } from "../components/ApkDownloadModal";
import { MobileInstallBanner } from "../components/MobileInstallBanner";

interface ApkDownloadContextType {
  openApkModal: () => void;
  closeApkModal: () => void;
  isApkModalOpen: boolean;
}

const ApkDownloadContext = createContext<ApkDownloadContextType>({
  openApkModal: () => {},
  closeApkModal: () => {},
  isApkModalOpen: false,
});

export const useApkDownload = () => useContext(ApkDownloadContext);

export const ApkDownloadProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isApkModalOpen, setIsApkModalOpen] = useState(false);

  const openApkModal = () => setIsApkModalOpen(true);
  const closeApkModal = () => setIsApkModalOpen(false);

  return (
    <ApkDownloadContext.Provider
      value={{ openApkModal, closeApkModal, isApkModalOpen }}
    >
      {children}
      <ApkDownloadModal
        isOpen={isApkModalOpen}
        onClose={closeApkModal}
        downloadUrl="https://app.vinylflix.com/api/v1/app/download"
      />
      <MobileInstallBanner onOpenDownload={openApkModal} />
    </ApkDownloadContext.Provider>
  );
};
