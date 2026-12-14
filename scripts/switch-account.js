#!/usr/bin/env node

/**
 * VolcBox Multi-Account Switcher & Ecosystem Builder
 * Usage: node scripts/switch-account.js [haifengcy | walkyufeng]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetAccount = process.argv[2];

const ACCOUNTS = {
  haifengcy: {
    key: 'haifengcy',
    userName: 'haifengcy',
    userEmail: 'haifengcy@gmail.com',
    githubRepo: 'haifengcy/Figma-VolcBox',
    githubUrl: 'https://github.com/haifengcy/Figma-VolcBox',
    githubIssues: 'https://github.com/haifengcy/Figma-VolcBox/issues',
    githubReleases: 'https://github.com/haifengcy/Figma-VolcBox/releases',
    domain: 'https://volcbox.pages.dev',
    domainBadgeName: 'volcbox.pages.dev',
    cfProject: 'volcbox',
    remote: 'haifengcy',
    branch: 'haifengcy'
  },
  walkyufeng: {
    key: 'walkyufeng',
    userName: 'walkyufeng-hue',
    userEmail: 'walkyufeng@gmail.com',
    githubRepo: 'walkyufeng-hue/Figma-VolcBox',
    githubUrl: 'https://github.com/walkyufeng-hue/Figma-VolcBox',
    githubIssues: 'https://github.com/walkyufeng-hue/Figma-VolcBox/issues',
    githubReleases: 'https://github.com/walkyufeng-hue/Figma-VolcBox/releases',
    domain: 'https://figma-volcbox.pages.dev',
    domainBadgeName: 'figma--volcbox.pages.dev',
    cfProject: 'figma-volcbox',
    remote: 'walkyufeng',
    branch: 'main'
  }
};

if (!targetAccount || !ACCOUNTS[targetAccount]) {
  console.error(`Usage: node scripts/switch-account.js <haifengcy | walkyufeng>`);
  process.exit(1);
}

const config = ACCOUNTS[targetAccount];
const rootDir = path.resolve(__dirname, '..');

// 1. Detect version from ui.html
const uiHtmlPath = path.join(rootDir, 'ui.html');
const uiHtml = fs.readFileSync(uiHtmlPath, 'utf-8');
const versionMatch = uiHtml.match(/id="plugin-version">v?([0-9.]+)<\/span>/);
const version = versionMatch ? versionMatch[1] : '1.0.1';
const versionTag = `v${version}`;
const zipFileName = `VolcBox_${versionTag}.zip`;
const versionDir = `VolcBox_${versionTag}`;

console.log(`\n========================================`);
console.log(`🔄 Switching ecosystem to: ${config.key.toUpperCase()} (${config.userEmail})`);
console.log(`📦 Detected Version: ${versionTag}`);
console.log(`========================================\n`);

// 2. Update README.md
const readmePath = path.join(rootDir, 'README.md');
let readme = fs.readFileSync(readmePath, 'utf-8');

readme = readme.replace(/badge\/version-v[0-9.]+-/g, `badge/version-${versionTag}-`);
readme = readme.replace(/badge\/(?:website|demo)-.+?-(111215\?|orange\.svg\?)/g, `badge/demo-${config.domainBadgeName}-$1`);
readme = readme.replace(/https:\/\/github\.com\/[^/]+\/Figma-VolcBox/g, config.githubUrl);
readme = readme.replace(/https:\/\/(?:volcbox|figma-volcbox)\.pages\.dev/g, config.domain);
readme = readme.replace(/\[(?:volcbox|figma-volcbox)\.pages\.dev\]/g, `[${config.domain.replace(/^https:\/\//, '')}]`);
readme = readme.replace(/VolcBox_v[0-9.]+\.zip/g, zipFileName);
readme = readme.replace(/下载 v[0-9.]+\s*\(\.zip\)/g, `下载 ${versionTag} (.zip)`);

fs.writeFileSync(readmePath, readme, 'utf-8');
console.log(`✅ Updated root README.md for ${config.key}`);

// 3. Update website/index.html
const websiteHtmlPath = path.join(rootDir, 'website', 'index.html');
let websiteHtml = fs.readFileSync(websiteHtmlPath, 'utf-8');

websiteHtml = websiteHtml.replace(/href="https:\/\/github\.com\/[^/]+\/Figma-VolcBox"/g, `href="${config.githubUrl}"`);
websiteHtml = websiteHtml.replace(/href="https:\/\/github\.com\/[^/]+\/Figma-VolcBox\/issues"/g, `href="${config.githubIssues}"`);
websiteHtml = websiteHtml.replace(/VolcBox_v[0-9.]+\.zip/g, zipFileName);
websiteHtml = websiteHtml.replace(/v[0-9.]+\.zip/g, `${versionTag}.zip`);
websiteHtml = websiteHtml.replace(/class="logo-badge">v[0-9.]+<\/span>/g, `class="logo-badge">${versionTag}</span>`);
websiteHtml = websiteHtml.replace(/id="plugin-version">v[0-9.]+<\/span>/g, `id="plugin-version">${versionTag}</span>`);

fs.writeFileSync(websiteHtmlPath, websiteHtml, 'utf-8');
console.log(`✅ Updated website/index.html for ${config.key}`);

// 4. Re-package Zip directly to website/
console.log(`📦 Re-packaging ${zipFileName}...`);
const webDir = path.join(rootDir, 'website');
fs.readdirSync(webDir).forEach(f => {
  if (f.startsWith('VolcBox_v') && f.endsWith('.zip') && f !== zipFileName) {
    try { fs.unlinkSync(path.join(webDir, f)); } catch (e) {}
  }
});
execSync(`zip -j "website/${zipFileName}" manifest.json code.js ui.html README.md LICENSE`, { cwd: rootDir, stdio: 'pipe' });
console.log(`✅ Rebuilt website/${zipFileName}`);

// 6. Update Git User config
execSync(`git config user.name "${config.userName}"`, { cwd: rootDir });
execSync(`git config user.email "${config.userEmail}"`, { cwd: rootDir });
console.log(`✅ Set Git user to: ${config.userName} <${config.userEmail}>`);

console.log(`\n🎉 Ecosystem switched to [${config.key}] successfully!\n`);
