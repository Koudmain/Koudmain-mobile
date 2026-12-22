// eslint-disable-next-line @typescript-eslint/no-require-imports
const { withMainActivity } = require('expo/config-plugins');

// When Android restarts the app after a tap on a notification, it hands over the notification before
// React Native is ready, and React Native drops it. Keeping the intent lets Firebase read it later.
const ON_NEW_INTENT = `
  override fun onNewIntent(intent: android.content.Intent) {
    setIntent(intent)
    super.onNewIntent(intent)
  }
}
`;

module.exports = (config) =>
  withMainActivity(config, (mod) => {
    const { contents } = mod.modResults;
    if (contents.includes('fun onNewIntent(')) return mod;

    mod.modResults.contents =
      contents.slice(0, contents.lastIndexOf('}')).trimEnd() + '\n' + ON_NEW_INTENT;
    return mod;
  });
