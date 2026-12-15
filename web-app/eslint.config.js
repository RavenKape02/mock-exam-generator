import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

// A font size in px ignores the text size set on the phone or in the browser (AGENTS.md, rule 5).
// Covers text-[13px], text-[length:13px], [font-size:13px], clamp() with px, and <style> blocks.
const pxFontSize = String.raw`/(text-\[|font-size:)[^\];]*\dpx/`;

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommended,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		files: ['src/**'],
		rules: {
			'no-restricted-syntax': [
				'error',
				...[
					`Literal[value=${pxFontSize}]`,
					`TemplateElement[value.raw=${pxFontSize}]`,
					`SvelteLiteral[value=${pxFontSize}]`,
					`SvelteStyleElement > SvelteText[value=${pxFontSize}]`
				].map((selector) => ({
					selector,
					message: 'Font sizes in rem, never px: use text-xs or text-[0.9375rem], not text-[13px].'
				}))
			]
		}
	}
);
