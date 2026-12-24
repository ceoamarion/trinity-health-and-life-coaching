export default {
  base: './',
  publicDir: false,
  plugins: [{
    name: 'trinity-pages-domain',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'CNAME', source: 'trinityhealthandlifecoaching.com\n' })
      this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' })
    }
  }],
  build: {
    outDir: 'docs', emptyOutDir: true, assetsInlineLimit: 0,
    rollupOptions: { output: { assetFileNames: 'assets/[name][extname]' } }
  }
}
