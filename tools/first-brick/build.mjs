// Rebuild both local resources used by the front page. Run inside this directory.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {marked} from 'marked';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
execFileSync('python3',['geometry.py']);
const banner='/*! Tractor DC. LDraw 3036, 3001, 3003, 3004, 3005, 3010 and the primitives in those parts. James Jessiman and contributors, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Indexed and quantized triangles. Sources and credits in hello-world-notes.md.\n'+readFileSync('node_modules/three/LICENSE','utf8')+'*/\n';
const bundle=await build({absWorkingDir:process.cwd(),entryPoints:['engine.mjs'],bundle:true,format:'iife',minify:true,write:false});
const html=readFileSync('../../index.html','utf8');
const match=/<template id="guide-copy">[\s\S]*?<\/template>/;
if(!match.test(html))throw Error('Missing guide template');
const article=marked.parse(readFileSync('../../hello-world-notes.md','utf8'));
writeFileSync('../../index.html',html.replace(match,()=>'<template id="guide-copy">\n'+article+'    </template>'));
writeFileSync('../../brick-view.js',banner+bundle.outputFiles[0].text);
