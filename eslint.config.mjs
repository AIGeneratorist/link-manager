import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import {defineConfig} from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = nextCoreWebVitals.concat(
	defineConfig({
		files: ["**/*.js", "**/*.jsx"],
		languageOptions: {
			parserOptions: {
				ecmaFeatures: {jsx: true}
			}
		},
		plugins: {
			js,
			"@stylistic": stylistic
		},
		extends: ["js/recommended"],
		rules: {
			"no-useless-assignment": "warn",
			"prefer-const": "warn",
			"@stylistic/comma-dangle": "warn",
			"@stylistic/indent": [
				"error",
				"tab",
				{"SwitchCase": 1}
			],
			"@stylistic/linebreak-style": [
				"error",
				"windows"
			],
			"@stylistic/no-trailing-spaces": "error",
			"@stylistic/quotes": "error",
			"@stylistic/semi": "warn"
		}
	})
);

export default eslintConfig;
