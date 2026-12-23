/* eslint-disable @typescript-eslint/no-require-imports */
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const MESSAGING_PLUGIN = '@react-native-firebase/messaging';

// The Firebase plugin declares `@drawable/notification_icon` but does not create it.
// Android only keeps the shape of the image, displayed in a single color.
module.exports = (config) =>
  withDangerousMod(config, [
    'android',
    (mod) => {
      const [, props] = mod.plugins.find((plugin) => plugin[0] === MESSAGING_PLUGIN);
      const { projectRoot, platformProjectRoot } = mod.modRequest;
      const drawables = path.join(platformProjectRoot, 'app/src/main/res/drawable-xxxhdpi');

      fs.mkdirSync(drawables, { recursive: true });
      fs.copyFileSync(
        path.join(projectRoot, props.android.notificationIcon),
        path.join(drawables, 'notification_icon.png'),
      );
      return mod;
    },
  ]);
