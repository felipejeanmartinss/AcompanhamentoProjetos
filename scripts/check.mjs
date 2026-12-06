import fs from 'node:fs/promises';import path from 'node:path';import{spawnSync}from'node:child_process';
async function walk(dir){return(await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(async x=>x.isDirectory()?walk(path.join(dir,x.name)):[path.join(dir,x.name)]))).flat();}
for(const file of [...await walk('src'),...await walk('scripts')].filter(f=>/\.m?js$/.test(f))){const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(result.status){process.stderr.write(result.stderr);process.exit(1);}}
const html=await fs.readFile('index.html','utf8');if(/<script(?![^>]*src=)[^>]*>/.test(html))throw new Error('Scripts devem estar em módulos externos.');console.log('Verificações estáticas concluídas.');
