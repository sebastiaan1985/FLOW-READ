// iOS schedules reminders locally. Do not require a Push Notifications profile
// for the guest app. Revisit this if remote push is added to native iOS.
const { withEntitlementsPlist, withInfoPlist } = require('expo/config-plugins');
module.exports = function withLocalReminders(config) {
  config = withEntitlementsPlist(config, mod => {
    delete mod.modResults['aps-environment'];
    return mod;
  });
  return withInfoPlist(config, mod => {
    for (const entry of mod.modResults.CFBundleURLTypes ?? []) {
      if (Array.isArray(entry.CFBundleURLSchemes)) {
        entry.CFBundleURLSchemes = [...new Set(entry.CFBundleURLSchemes)];
      }
    }
    return mod;
  });
};
