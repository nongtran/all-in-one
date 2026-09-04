/**
 * Shared webpack configuration factory for all MFE apps.
 * Each app calls: createMfeConfig({ name, port, exposes, extraAlias })
 */
const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;

const ROOT = path.resolve(__dirname, '..');

const SHARED_SINGLETONS = {
  react: { singleton: true, requiredVersion: '^18.3.1' },
  'react-dom': { singleton: true, requiredVersion: '^18.3.1' },
  'react-router-dom': { singleton: true, requiredVersion: '^6.27.0' },
  'react-redux': { singleton: true, requiredVersion: '^9.1.2' },
  redux: { singleton: true },
  'react-i18next': { singleton: true },
  i18next: { singleton: true },
  '@mui/material': { singleton: true },
  '@emotion/react': { singleton: true },
  '@emotion/styled': { singleton: true },
  '@ai/shared-types': { singleton: true, requiredVersion: false },
  '@ai/shared-auth': { singleton: true, requiredVersion: false },
  '@ai/shared-api': { singleton: true, requiredVersion: false },
  '@ai/shared-ui': { singleton: true, requiredVersion: false },
  '@ai/shared-i18n': { singleton: true, requiredVersion: false },
  '@ai/shared-editor-core': { singleton: true, requiredVersion: false },
  '@xyflow/react': { singleton: true },
};

const SHELL_REMOTES = {
  mfe_video_creator: process.env.MFE_VIDEO_URL || 'mfe_video_creator@http://localhost:3011/remoteEntry.js',
  mfe_images_ai: process.env.MFE_IMAGES_URL || 'mfe_images_ai@http://localhost:3012/remoteEntry.js',
  mfe_image_editor: process.env.MFE_EDITOR_URL || 'mfe_image_editor@http://localhost:3013/remoteEntry.js',
  mfe_card_design: process.env.MFE_CARD_URL || 'mfe_card_design@http://localhost:3014/remoteEntry.js',
  mfe_web_builder: process.env.MFE_WEB_URL || 'mfe_web_builder@http://localhost:3015/remoteEntry.js',
  mfe_diagram_designer: process.env.MFE_DIAGRAM_URL || 'mfe_diagram_designer@http://localhost:3016/remoteEntry.js',
};

function createSharedAlias(appDir) {
  return {
    '@ai/shared-types': path.resolve(ROOT, 'packages/shared-types/src'),
    '@ai/shared-auth': path.resolve(ROOT, 'packages/shared-auth/src'),
    '@ai/shared-api': path.resolve(ROOT, 'packages/shared-api/src'),
    '@ai/shared-i18n': path.resolve(ROOT, 'packages/shared-i18n/src'),
    '@ai/shared-ui': path.resolve(ROOT, 'packages/shared-ui/src'),
    '@ai/shared-editor-core': path.resolve(ROOT, 'packages/shared-editor-core/src'),
  };
}

function createMfeConfig({ name, port, exposes = {}, extraAlias = {}, appDir }) {
  return (env, argv) => ({
    context: appDir,
    mode: argv.mode || 'development',
    entry: './src/index.ts',
    output: {
      path: path.resolve(appDir, 'dist'),
      publicPath: 'auto',
      clean: true,
    },
    resolve: {
      modules: [path.resolve(ROOT, 'node_modules'), 'node_modules'],
      extensions: ['.tsx', '.ts', '.jsx', '.js'],
      alias: { ...createSharedAlias(appDir), ...extraAlias },
    },
    module: {
      rules: [
        {
          test: /\.(ts|js)x?$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript'],
            },
          },
        },
        {
          test: /\.(s[ac]ss|css)$/,
          use: [
            'style-loader',
            { loader: 'css-loader', options: { modules: { auto: true } } },
            {
              loader: 'sass-loader',
              options: { sassOptions: { includePaths: [ROOT, path.resolve(ROOT, 'packages')] } },
            },
          ],
        },
        { test: /\.(png|svg|jpg|jpeg|gif|ico)$/i, type: 'asset/resource' },
        { test: /\.(woff|woff2|eot|ttf|otf)$/i, type: 'asset/resource' },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name,
        filename: 'remoteEntry.js',
        exposes,
        shared: SHARED_SINGLETONS,
      }),
      new webpack.DefinePlugin({
        'process.env.NODE_ENV': JSON.stringify(argv.mode || 'development'),
        'process.env.PUBLIC_URL': JSON.stringify(''),
        'process.env.REACT_APP_API_URL': JSON.stringify(process.env.REACT_APP_API_URL || 'http://localhost:4000/api'),
        'process.env.REACT_APP_API_BASE_URL': JSON.stringify(process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000'),
      }),
      new HtmlWebpackPlugin({ template: './public/index.html' }),
    ],
    devServer: {
      port,
      historyApiFallback: true,
      headers: { 'Access-Control-Allow-Origin': '*' },
      static: [path.resolve(ROOT, 'public'), path.resolve(appDir, 'public')],
    },
  });
}

function createShellConfig({ port = 3010, appDir }) {
  return (env, argv) => ({
    context: appDir,
    mode: argv.mode || 'development',
    entry: './src/index.ts',
    output: {
      path: path.resolve(appDir, 'dist'),
      publicPath: '/',
      clean: true,
    },
    resolve: {
      modules: [path.resolve(ROOT, 'node_modules'), 'node_modules'],
      extensions: ['.tsx', '.ts', '.jsx', '.js'],
      alias: createSharedAlias(appDir),
    },
    module: {
      rules: [
        {
          test: /\.(ts|js)x?$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: { presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript'] },
          },
        },
        {
          test: /\.(s[ac]ss|css)$/,
          use: ['style-loader', { loader: 'css-loader', options: { modules: { auto: true } } }, 'sass-loader'],
        },
        { test: /\.(png|svg|jpg|jpeg|gif|ico)$/i, type: 'asset/resource' },
        { test: /\.(woff|woff2|eot|ttf|otf)$/i, type: 'asset/resource' },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'ai_shell',
        remotes: SHELL_REMOTES,
        shared: SHARED_SINGLETONS,
      }),
      new webpack.DefinePlugin({
        'process.env.NODE_ENV': JSON.stringify(argv.mode || 'development'),
        'process.env.PUBLIC_URL': JSON.stringify(''),
        'process.env.REACT_APP_API_URL': JSON.stringify(process.env.REACT_APP_API_URL || 'http://localhost:4000/api'),
      }),
      new HtmlWebpackPlugin({ template: './public/index.html' }),
    ],
    devServer: {
      port,
      historyApiFallback: true,
      headers: { 'Access-Control-Allow-Origin': '*' },
      static: [path.resolve(appDir, 'public')],
    },
  });
}

module.exports = { createMfeConfig, createShellConfig, SHARED_SINGLETONS, SHELL_REMOTES };
