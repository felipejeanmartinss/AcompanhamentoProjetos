import fs from 'node:fs/promises';import{spawnSync}from'node:child_process';
const checked=spawnSync(process.execPath,['scripts/check.mjs'],{stdio:'inherit'});if(checked.status)process.exit(checked.status);
await fs.mkdir('dist',{recursive:true});await fs.copyFile('index.html','dist/index.html');await fs.copyFile('styles.css','dist/styles.css');await fs.cp('src','dist/src',{recursive:true});await fs.copyFile('favicon.svg','dist/favicon.svg');console.log('Aplicação estática construída em dist/.');
