/* eslint-disable @typescript-eslint/no-require-imports */
const { AndroidConfig, withAndroidColors, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const MESSAGING_PLUGIN = '@react-native-firebase/messaging';

// The Firebase plugin declares `@drawable/notification_icon` and `@color/notification_icon_color`
// but does not create them.
// Android only keeps the shape of the image, displayed in a single color.
const getMessagingProps = (config) =>
  config.plugins.find((plugin) => plugin[0] === MESSAGING_PLUGIN)[1].android;

const withIconColor = (config) =>
  withAndroidColors(config, (mod) => {
    mod.modResults = AndroidConfig.Colors.assignColorValue(mod.modResults, {
      name: 'notification_icon_color',
      value: getMessagingProps(mod).notificationColor,
    });
    return mod;
  });

const withIconImage = (config) =>
  withDangerousMod(config, [
    'android',
    (mod) => {
      const { projectRoot, platformProjectRoot } = mod.modRequest;
      const drawables = path.join(platformProjectRoot, 'app/src/main/res/drawable-xxxhdpi');

      fs.mkdirSync(drawables, { recursive: true });
      fs.copyFileSync(
        path.join(projectRoot, getMessagingProps(mod).notificationIcon),
        path.join(drawables, 'notification_icon.png'),
      );
      return mod;
    },
  ]);

module.exports = (config) => withIconColor(withIconImage(config));
