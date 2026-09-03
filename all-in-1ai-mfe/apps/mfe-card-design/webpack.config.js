const path = require('path');
const { createMfeConfig } = require('../../scripts/webpack.shared.cjs');
module.exports = createMfeConfig({
  name: 'mfe_card_design',
  port: 3014,
  appDir: path.resolve(__dirname),
  exposes: { './CardDesign': './src/screens/CardDesign' },
  extraAlias: { '@': path.resolve(__dirname, 'src') },
});
