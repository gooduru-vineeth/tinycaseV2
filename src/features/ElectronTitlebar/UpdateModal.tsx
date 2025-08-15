import { memo } from 'react';


export const UpdateModal = memo(() => {
  // Always hide update modals from users
  return null;

  /* Disabled auto-updater functionality
  const { t } = useTranslation(['electron', 'common']);

  const [isChecking, setIsChecking] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [updateAvailableInfo, setUpdateAvailableInfo] = useState<UpdateInfo | null>(null);
  const [downloadedInfo, setDownloadedInfo] = useState<UpdateInfo | null>(null);
  const [progress, setProgress] = useState<ProgressInfo | null>(null);
  const [latestVersionInfo, setLatestVersionInfo] = useState<UpdateInfo | null>(null); // State for latest version modal
  const { modal } = App.useApp();
  // --- Event Listeners ---

  useWatchBroadcast('manualUpdateCheckStart', () => {
    console.log('[Manual Update] Check Start');
    setIsChecking(true);
    setUpdateAvailableInfo(null);
    setDownloadedInfo(null);
    setProgress(null);
    setLatestVersionInfo(null); // Reset latest version info
    // Optional: Show a brief notification that check has started
    // notification.info({ message: t('updater.checking') });
  });

  useWatchBroadcast('manualUpdateAvailable', (info: UpdateInfo) => {
    console.log('[Manual Update] Available:', info);
    // Only react if it's part of a manual check flow (i.e., isChecking was true)
    // No need to check isChecking here as this event is specific
    setIsChecking(false);
    setUpdateAvailableInfo(info);
  });

  useWatchBroadcast('manualUpdateNotAvailable', (info) => {
    console.log('[Manual Update] Not Available:', info);
    // Only react if it's part of a manual check flow
    // No need to check isChecking here as this event is specific
    setIsChecking(false);
    setLatestVersionInfo(info); // Set info for the modal
    // notification.success({
    //   description: t('updater.isLatestVersionDesc', { version: info.version }),
    //   message: t('updater.isLatestVersion'),
    // });
  });

  useWatchBroadcast('updateError', (message: string) => {
    console.log('[Manual Update] Error:', message);
    // Only react if it's part of a manual check/download flow
    if (isChecking || isDownloading) {
      setIsChecking(false);
      setIsDownloading(false);
      // Show error modal or notification
      modal.error({ content: message, title: t('updater.updateError') });
      setLatestVersionInfo(null); // Ensure other modals are closed on error
      setUpdateAvailableInfo(null);
      setDownloadedInfo(null);
    }
  });

  useWatchBroadcast('updateDownloadStart', () => {
    console.log('[Manual Update] Download Start');
    // This event implies a manual download was triggered (likely from the 'updateAvailable' modal)
    setIsDownloading(true);
    setUpdateAvailableInfo(null); // Hide the 'download' button modal
    setProgress({ bytesPerSecond: 0, percent: 0, total: 0, transferred: 0 }); // Reset progress
    setLatestVersionInfo(null); // Ensure other modals are closed
    // Optional: Show notification that download started
    // notification.info({ message: t('updater.downloadingUpdate') });
  });

  useWatchBroadcast('updateDownloadProgress', (progressInfo: ProgressInfo) => {
    console.log('[Manual Update] Progress:', progressInfo);
    // Only update progress if we are in the manual download state
    setProgress(progressInfo);
  });

  useWatchBroadcast('updateDownloaded', (info: UpdateInfo) => {
    console.log('[Manual Update] Downloaded:', info);
    // This event implies a download finished, likely the one we started manually
    setIsChecking(false);
    setIsDownloading(false);
    setDownloadedInfo(info);
    setProgress(null); // Clear progress
    setLatestVersionInfo(null); // Ensure other modals are closed
    setUpdateAvailableInfo(null);
  });

  // --- Render Logic ---

  const handleDownload = () => {
    if (!updateAvailableInfo) return;
    // No need to set states here, 'updateDownloadStart' will handle it
    autoUpdateService.downloadUpdate();
  };

  const handleInstallNow = () => {
    setDownloadedInfo(null); // Close modal immediately
    autoUpdateService.installNow();
  };

  const handleInstallLater = () => {
    // No need to set state here, 'updateWillInstallLater' handles it
    autoUpdateService.installLater();
    setDownloadedInfo(null); // Close the modal after clicking
  };

  const closeAvailableModal = () => setUpdateAvailableInfo(null);
  const closeDownloadedModal = () => setDownloadedInfo(null);
  const closeLatestVersionModal = () => setLatestVersionInfo(null);

  // Always hide update modals from users
  return null;
  */
});
