const path = require('path');
const { createMfeConfig } = require('../../scripts/webpack.shared.cjs');
module.exports = createMfeConfig({
  name: 'mfe_images_ai',
  port: 3012,
  appDir: path.resolve(__dirname),
  exposes: { './ImagesAI': './src/screens/ImagesAI' },
  extraAlias: { '@': path.resolve(__dirname, 'src') },
});
