import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
test('published UI explicitly loads reviewed local localization and engine files',()=>{const h=readFileSync(new URL('index.html',root),'utf8');for (const code of ['es','ru','hi','zh-Hans']) assert.ok(h.includes('value="'+code+'"'));for(const src of ['./viewer-language.mjs','./assets/procad.js']) assert.ok(h.includes('src="'+src+'"'));execFileSync(process.execPath,['--check',new URL('viewer-language.mjs',root).pathname]);});
