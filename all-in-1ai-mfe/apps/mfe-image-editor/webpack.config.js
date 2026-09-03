const path = require('path');
const { createMfeConfig } = require('../../scripts/webpack.shared.cjs');
module.exports = createMfeConfig({
  name: 'mfe_image_editor',
  port: 3013,
  appDir: path.resolve(__dirname),
  exposes: { './ImageEditor': './src/screens/ImageEditor' },
  extraAlias: { '@': path.resolve(__dirname, 'src') },
});
