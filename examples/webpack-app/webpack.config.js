import HtmlWebpackPlugin from 'html-webpack-plugin';

// Nothing here is specific to swisseph-wasm: Webpack 5 finds swisseph.wasm and
// swisseph.data through their `new URL(..., import.meta.url)` references and
// emits them as assets automatically.
export default {
  entry: './src/main.js',
  output: { clean: true },
  experiments: { css: true }, // built-in CSS support, for src/style.css
  plugins: [new HtmlWebpackPlugin({ template: './src/index.html' })],
  devServer: { port: 8080 },
  // swisseph.data (~2 MB) is expected to exceed webpack's default size hints.
  performance: { hints: false },
};
