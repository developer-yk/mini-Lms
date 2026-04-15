module.exports = function (api) {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }]],
    plugins: [
      // NativeWind CSS interop — inline to avoid react-native-worklets/plugin
      // (that plugin is only needed for reanimated 4+; we use 3.x)
      require("react-native-css-interop/dist/babel-plugin").default,
      [
        "module-resolver",
        {
          alias: {
            "@": "./src",
            "@components": "./src/components",
            "@hooks": "./src/hooks",
            "@services": "./src/services",
            "@store": "./src/store",
            "@api": "./src/api",
            "@types": "./src/types",
            "@utils": "./src/utils",
            "@constants": "./src/constants",
          },
        },
      ],
      "react-native-reanimated/plugin",
    ],
  };
};
