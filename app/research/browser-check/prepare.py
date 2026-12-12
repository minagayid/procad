from hashlib import sha256
from pathlib import Path
for path,expected in [('app.js','e0844b29585fc414b52f9982676ec057ef09d05def28523ceeebd748168fb316'),('assets/procad.js','dfa6fd57e8a97d6850c337d9fd45f56f4e8c8a769e9672fbbb396909b328bd54')]:
 raw=(Path('original')/path).read_bytes()
 if sha256(raw).hexdigest()!=expected: raise ValueError('Changed baseline '+path)
 s=raw.decode()
 def sub(a,b):
  global s
  if s.count(a)!=1:raise ValueError(a)
  s=s.replace(a,b)
 if path=='app.js':
  sub('slot) || slot === 1 ?','slot) ?')
  sub('.map(name => fetch("./" + name))','.map((name,index) => viewSlots[viewCount.value].includes(index) ? fetch("./" + name) : null)')
  sub('response => !response.ok','response => response && !response.ok')
  sub('response => response.arrayBuffer()', 'response => response ? response.arrayBuffer() : null')
  sub('const reference = decoded.find(Boolean);','validateProjections(decoded,slots);\n    const reference = decoded.find(Boolean);')
  sub('showDiagnostics(decoded, meta);','showDiagnostics(decoded, meta);\n    meta.framing = currentFraming;')
  sub('showSurface(surface, meta);','checkSurface(surface);\n    showSurface(surface, meta);')
  s="import {validateProjections,checkSurface} from './projection-guard.mjs';\n"+s
 else:
  sub('n.includes(p)||p===1?', 'n.includes(p)?')
  sub('.map(t=>fetch("./"+t))','.map((t,k)=>wp[Ms.value].includes(k)?fetch("./"+t):null)')
  sub('n.some(t=>!t.ok)','n.some(t=>t&&!t.ok)')
  sub('n.map(t=>t.arrayBuffer())','n.map(t=>t?t.arrayBuffer():null)')
  sub('s=r.find(Boolean),{width:o','s=(validateProjections(r,n),r.find(Boolean)),{width:o')
  sub('Rv(r,i),await','Rv(r,i),i.framing=Ci,await')
  sub('Cv(u,i),Fn','checkSurface(u),Cv(u,i),Fn')
  s="import {validateProjections,checkSurface} from '../projection-guard.mjs';\n"+s
 sub('The crop estimated from A and C alone was verified on the bundled example (Dice 0.948 vs the 3-view output).','Only A and C were used, including for cropping. Geometry and specimen identity are unverified.')
 sub('Training example loaded. Select the number of views and estimate its shape.', 'Example loaded. Reload after changing protocols.')
 (Path('overlay')/path).write_text(s)
