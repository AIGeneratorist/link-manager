import {dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {FlatCompat} from "@eslint/eslintrc";
import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import {defineConfig} from "eslint/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({baseDirectory: __dirname});

const eslintConfig = compat.extends("next/core-web-vitals").concat(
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
