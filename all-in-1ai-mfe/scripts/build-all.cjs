const { execSync } = require('child_process');
const path = require('path');

const configs = [
  'apps/mfe-video-creator/webpack.config.js',
  'apps/mfe-images-ai/webpack.config.js',
  'apps/mfe-image-editor/webpack.config.js',
  'apps/mfe-card-design/webpack.config.js',
  'apps/mfe-web-builder/webpack.config.js',
  'apps/mfe-diagram-designer/webpack.config.js',
  'apps/ai-shell/webpack.config.js',
];

const rootDir = path.resolve(__dirname, '..');
configs.forEach((config) => {
  console.log(`\n\x1b[34mBuilding: ${config}\x1b[0m`);
  execSync(`npx webpack --config ${config} --mode production`, { cwd: rootDir, stdio: 'inherit' });
});
console.log('\n\x1b[32m✓ All MFEs built successfully\x1b[0m');
