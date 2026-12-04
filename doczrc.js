export default {
  files: 'src/**/*.mdx',
  typescript: true,
  docgenConfig: { searchPath: 'src/components' },
  dest: 'docs',
  base: 'react-semantic-layout'
  // or files: ['**/*.{md,markdown,mdx}']
}
