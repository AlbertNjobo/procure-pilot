import tsParser from '@typescript-eslint/parser'

export default [
  {
    ignores: ['.next/**', 'node_modules/**', 'dist/**', 'build/**', 'coverage/**'],
  },
  {
    files: [
      'components/view-role-provider.tsx',
      'components/app-sidebar.tsx',
      'components/mobile-nav.tsx',
      'app/layout.tsx',
      'components/approvals/approvals-client.tsx',
    ],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {},
  },
]
