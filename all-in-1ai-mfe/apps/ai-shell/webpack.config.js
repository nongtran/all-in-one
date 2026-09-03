const path = require('path');
const { createShellConfig } = require('../../scripts/webpack.shared.cjs');
module.exports = createShellConfig({ port: 3010, appDir: path.resolve(__dirname) });
