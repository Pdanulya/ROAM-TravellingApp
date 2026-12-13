const expo = require("eslint-config-expo/flat");
module.exports = [
  ...expo,
  {
    files: ["server/**/*.mts"],
    plugins: {
      "@typescript-eslint": require("@typescript-eslint/eslint-plugin"),
    },
    languageOptions: { parser: require("@typescript-eslint/parser") },
    rules: {
      "no-undef": "off",
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": "error",
    },
  },
  { ignores: ["dist/**", ".verification/**"] },
];
