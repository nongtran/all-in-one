const path = require('path');
const { createMfeConfig } = require('../../scripts/webpack.shared.cjs');

module.exports = createMfeConfig({
  name: 'mfe_diagram_designer',
  port: 3016,
  appDir: path.resolve(__dirname),
  exposes: { './DiagramDesigner': './src/screens/DiagramDesigner' },
  extraAlias: { '@': path.resolve(__dirname, 'src') },
});
