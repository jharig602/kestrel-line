// Node 24. Run at the repository root. A change to a code-drawn asset also changes its group.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, sep } from 'node:path';
import { createHash } from 'node:crypto';

export function blob(bytes) {
  return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
}

export function groups(files) {
  const grouped=new Map();
  for (const {path,sha} of files) {
    const group=path.startsWith('node_modules/') ? path : path.replace(/[^/]+\.(m?js|css)$/, '*.$1');
    if (!grouped.has(group)) grouped.set(group,[]);
    grouped.get(group).push(path+' '+sha);
  }
  const result=new Map();
  for (const [key,rows] of grouped) {
    result.set(key,createHash('sha256').update(rows.sort().join('\n')).digest('hex').slice(0,16));
  }
  return result;
}

export function check(files, doc) {
  const pending=groups(files), errors=[];
  for (const row of doc.split('## File register\n').at(-1).split('\n')) {
    if (!row.startsWith('| `')) continue;
    const cols=row.slice(1,-1).split('|').map(x=>x.trim());
    const [key,,,,sale,status,stamp]=cols.map(x=>x.replaceAll('`',''));
    if (cols.length!==7 || cols.some(x=>!x) || !['HOLD','NOTICE'].includes(status))
      errors.push('Incomplete row for '+key);
    if (status!=='HOLD' && (sale!=='yes' || cols.slice(1,5).some(x=>/\bunknown\b/i.test(x))))
      errors.push('Hold for review '+key);
    if (!pending.has(key)) errors.push('Stale or duplicate entry '+key);
    else if (stamp!==pending.get(key)) errors.push('Review changed files under '+key+' → '+pending.get(key));
    pending.delete(key);
  }
  for (const [key,stamp] of pending) errors.push('Missing entry '+key+' → '+stamp);
  return errors;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const root=fileURLToPath(new URL('.',import.meta.url));
  const folder=readFileSync(join(root,'index.html'),'utf8').match(/game-[0-9a-f]{10}(?=\/client\/main\.js)/)?.[0];
  if (!folder) throw Error('Cannot locate active game');
  const dir=join(root,folder);
  const files=readdirSync(dir,{recursive:true,withFileTypes:true}).filter(e=>!e.isDirectory()).map(e=>{
    if (!e.isFile()) throw Error('Unexpected file type '+e.name);
    const name=join(e.parentPath,e.name);
    return {path:name.slice(dir.length+1).split(sep).join('/'),sha:blob(readFileSync(name))};
  });
  // Exclude repository metadata, historical releases and documentation from the root scan.
  const skip=new Set(['.git','.nojekyll','README.md','HANDOFF.md','ASSETS.md']);
  function scanRoot(dir,prefix='root/') {
    for(const e of readdirSync(dir,{withFileTypes:true})) {
      if(prefix==='root/' && (skip.has(e.name) || /^game-[a-f0-9]+$/.test(e.name))) continue;
      const name=join(dir,e.name), path=prefix+e.name;
      if(e.isDirectory()) scanRoot(name,path+'/');
      else if(e.isFile()) files.push({path,sha:blob(readFileSync(name))});
      else throw Error('Unexpected file type '+path);
    }
  }
  scanRoot(root);
  const errors=check(files,readFileSync(join(root,'ASSETS.md'),'utf8'));
  if (errors.length) { console.error(errors.join('\n')); process.exitCode=1; }
  else console.log(files.length+' files accounted for. Check HOLD entries separately before any commercial release.');
}
