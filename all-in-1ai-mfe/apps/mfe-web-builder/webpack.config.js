const path = require('path');
const { createMfeConfig } = require('../../scripts/webpack.shared.cjs');
module.exports = createMfeConfig({
  name: 'mfe_web_builder',
  port: 3015,
  appDir: path.resolve(__dirname),
  exposes: { './WebBuilder': './src/screens/WebBuilder' },
  extraAlias: { '@': path.resolve(__dirname, 'src') },
});
