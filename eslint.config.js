import js from '@eslint/js';
import globals from 'globals';
// Doar greșeli reale (nume nedefinite, chei duble, cod inaccesibil).
// Stilul compact al jocului este intenționat, așa că regulile de gust sunt oprite.
const gust = {
  'no-unused-vars': 'off',
  'no-useless-assignment': 'off',
  'no-cond-assign': 'off',
  'no-constant-condition': 'off',
  'no-empty': 'off',
};
export default [
  { ...js.configs.recommended, rules: { ...js.configs.recommended.rules, ...gust } },
  { files: ['public/js/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['tools/**/*.mjs', '*.js'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
