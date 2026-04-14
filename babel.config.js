module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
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
