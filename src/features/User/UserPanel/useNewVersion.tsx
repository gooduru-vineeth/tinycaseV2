
export const useNewVersion = () => {
  // Always return false to hide update notifications from users
  return false;

  /* Disabled auto-updater functionality
  const { enableCheckUpdates } = useServerConfigStore(featureFlagsSelectors);
  
  // Original logic would be here
  return false;
  */
};
