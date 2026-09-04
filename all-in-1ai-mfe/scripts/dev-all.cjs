const { spawn } = require('child_process');
const path = require('path');

const apps = [
  { name: 'shell',  port: 3010, color: '\x1b[34m', config: 'apps/ai-shell/webpack.config.js' },
  { name: 'video',  port: 3011, color: '\x1b[32m', config: 'apps/mfe-video-creator/webpack.config.js' },
  { name: 'images', port: 3012, color: '\x1b[33m', config: 'apps/mfe-images-ai/webpack.config.js' },
  { name: 'editor', port: 3013, color: '\x1b[35m', config: 'apps/mfe-image-editor/webpack.config.js' },
  { name: 'card',    port: 3014, color: '\x1b[36m', config: 'apps/mfe-card-design/webpack.config.js' },
  { name: 'web',     port: 3015, color: '\x1b[31m', config: 'apps/mfe-web-builder/webpack.config.js' },
  { name: 'diagram', port: 3016, color: '\x1b[95m', config: 'apps/mfe-diagram-designer/webpack.config.js' },
];

const resetColor = '\x1b[0m';
const rootDir = path.resolve(__dirname, '..');

apps.forEach((app) => {
  const child = spawn(
    'npx',
    ['webpack', 'serve', '--config', app.config, '--port', String(app.port), '--host', 'localhost', '--mode', 'development'],
    { cwd: rootDir, shell: true }
  );
  const prefix = `${app.color}[${app.name}:${app.port}]${resetColor} `;
  child.stdout.on('data', (data) =>
    data.toString().split('\n').filter(l => l.trim()).forEach(l => console.log(`${prefix}${l}`))
  );
  child.stderr.on('data', (data) =>
    data.toString().split('\n').filter(l => l.trim()).forEach(l => console.error(`${prefix}${l}`))
  );
  child.on('close', (code) => console.log(`${prefix}process exited with code ${code}`));
});

process.on('SIGINT', () => process.exit());
