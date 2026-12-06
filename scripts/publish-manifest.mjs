import fs from'node:fs/promises';import path from'node:path';
const fixed=['.gitignore','.env.example','AGENTS.md','README.md','package.json','package-lock.json','vercel.json','index.html','styles.css','favicon.svg'];
async function walk(dir){return(await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(async e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name).replaceAll('\\','/')]))).flat();}
const files=[...fixed,...await walk('src'),...await walk('scripts'),...await walk('tests'),...await walk('docs')].sort();
const start=Number(process.argv[2]||0),end=Number(process.argv[3]||files.length),records=[];for(const file of files.slice(start,end)){try{const content=await fs.readFile(file,'utf8');records.push({path:file,mode:'100644',type:'blob',content});}catch(error){if(error.code!=='ENOENT')throw error;}}
const json=JSON.stringify({total:files.length,files:records});process.stdout.write(json.replace(/[^\x00-\x7f]/g,char=>'\\u'+char.charCodeAt(0).toString(16).padStart(4,'0')));
