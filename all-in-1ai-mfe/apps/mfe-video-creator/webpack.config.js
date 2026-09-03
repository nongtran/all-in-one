const path = require('path');
const { createMfeConfig } = require('../../scripts/webpack.shared.cjs');
module.exports = createMfeConfig({
  name: 'mfe_video_creator',
  port: 3011,
  appDir: path.resolve(__dirname),
  exposes: { './VideoCreator': './src/screens/VideoCreator' },
  extraAlias: { '@': path.resolve(__dirname, 'src') },
});
