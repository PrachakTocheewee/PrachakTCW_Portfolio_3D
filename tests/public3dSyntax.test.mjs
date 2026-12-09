import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
// Vite copies public modules without bundling or parsing them. Check every 3D
// module, including indirect imports, before browser tests begin.
const root=fileURLToPath(new URL('../public/3d-lab/',import.meta.url));
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(dir,entry.name)):/\.m?js$/.test(entry.name)?[join(dir,entry.name)]:[])}
test('every public 3D module parses without a syntax error',()=>{
 const files=walk(root);assert.ok(files.length>10,'Expected 3D source modules');
 const failures=[];
 for(const path of files){const result=spawnSync(process.execPath,['--check',path],{encoding:'utf8'});if(result.status!==0)failures.push(path+'\n'+(result.stderr||result.error||'Syntax check failed'))}
 assert.deepEqual(failures,[]);
});
