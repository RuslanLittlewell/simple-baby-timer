const { withAppDelegate, withInfoPlist } = require('expo/config-plugins');

// iOS 27 asserts at launch (EXC_BREAKPOINT in
// _UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption) unless the app
// adopts the UIScene life cycle. Expo ships ExpoAppSceneDelegate for this, but
// the SDK 57 prebuild template still generates a window-in-AppDelegate setup.

const SCENE_DELEGATE_CLASS = 'SceneDelegate';

function replaceRequired(source, original, replacement) {
  if (replacement && source.includes(replacement)) return source;
  if (!replacement && !source.includes(original)) return source;
  if (!source.includes(original)) {
    throw new Error('Cannot adopt UIScene life cycle in AppDelegate.swift: template changed');
  }
  return source.replace(original, replacement);
}

function adoptSceneLifecycle(source) {
  let result = replaceRequired(
    source,
    'class AppDelegate: ExpoAppDelegate {',
    'class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {',
  );

  // The window and React Native start are now owned by the scene delegate.
  result = replaceRequired(
    result,
    `#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions)
#endif
`,
    '',
  );

  const sceneDelegate = `
class ${SCENE_DELEGATE_CLASS}: ExpoAppSceneDelegate {}
`;
  if (!result.includes(`class ${SCENE_DELEGATE_CLASS}:`)) {
    result += sceneDelegate;
  }
  return result;
}

module.exports = function withSceneLifecycle(config) {
  config = withAppDelegate(config, (mod) => {
    if (mod.modResults.language !== 'swift') {
      throw new Error('with-scene-lifecycle expects a Swift AppDelegate');
    }
    mod.modResults.contents = adoptSceneLifecycle(mod.modResults.contents);
    return mod;
  });

  config = withInfoPlist(config, (mod) => {
    mod.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          {
            UISceneConfigurationName: 'Default Configuration',
            UISceneDelegateClassName: `$(PRODUCT_MODULE_NAME).${SCENE_DELEGATE_CLASS}`,
          },
        ],
      },
    };
    return mod;
  });

  return config;
};
