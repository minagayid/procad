"""Public landing pages only. No AI service calls or user records."""
import json, time, hashlib, subprocess, shutil, os, statistics, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image
out=Path('results')
out.mkdir(exist_ok=True)
def log(*items):
 line=' '.join(map(str,items))
 print(line)
 with (out/'summary.txt').open('a') as f: print(line,file=f)
space='https://minagayid-procad-tooth-shape-research.static.hf.space'
sites={'procad':space,'innovator':'https://innovator-proxy.vercel.app','genopedia':'https://genopedia-azure.vercel.app','homzdoctor':'https://homzdoctor.vercel.app'}
def mobile(browser):
 for name,url in sites.items():
  for width in [360,390,768,1440]:
   timings=[]
   for repeat in range(3 if width==390 else 1):
    c=browser.new_context(viewport={'width':width,'height':844},is_mobile=width<768,has_touch=width<768)
    try:
     p=c.new_page()
     res=p.goto(url,wait_until='load',timeout=25000)
     assert res.ok, res.status
     p.locator('body').wait_for()
     p.wait_for_timeout(1200)
     data=p.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0];return [innerWidth,document.documentElement.scrollWidth,Math.round(n.loadEventEnd),performance.getEntriesByType('resource').length,document.querySelectorAll('a button').length,document.body.innerText.length]}""")
     assert data[-1]>80,data
     timings.append(data[2])
     if not repeat:
      log('VIEW',name,width,'viewport/doc/loadMs/resources/nested/text',data)
      p.screenshot(path=out/f'{name}-{width}.png',timeout=6000)
    except Exception as e:
     log('INCOMPLETE',name,width,str(e)[:160]);break
    finally:c.close()
   if len(timings)==3:log('COLD',name,'390ms median/min/max',statistics.median(timings),min(timings),max(timings))
def download(p,selector):
 with p.expect_download(timeout=10000) as d:p.locator(selector).click()
 return d.value.path().read_text()
def estimate(p,label):
 t=time.monotonic()
 p.locator('#reconstruct').click(timeout=7000)
 p.wait_for_function("()=>document.querySelector('#status').innerText.match(/Shape estimated|Unable to estimate/i)",timeout=90000)
 state=p.locator('#status').inner_text()
 log('INFERENCE',label,round((time.monotonic()-t)*1000),state)
 assert 'Shape estimated' in state
 m=json.loads(download(p,'#download-manifest'))
 obj=download(p,'#download')
 assert m['view_slots']==m['crop_reference']==['A','C'] and m['angles_deg']==[-10,None,10] and m['research_only']
 verts=np.asarray([list(map(float,l.split()[1:])) for l in obj.splitlines() if l.startswith('v ')])
 faces=np.asarray([list(map(int,l.split()[1:])) for l in obj.splitlines() if l.startswith('f ')])
 assert len(verts)==m['vertex_count'] and len(faces)==m['triangle_count']
 assert np.all(np.isfinite(verts)) and np.max(abs(verts))<=.5 and np.min(np.ptp(verts,axis=0))>0
 assert faces.min()>=1 and faces.max()<=len(verts)
 log('MESH',label,len(verts),len(faces),m['occupied_voxels'],m['crop_reference'])
 (out/(label+'.json')).write_text(json.dumps(m))
 # Each axis-aligned voxel face is exported as four consecutive corners.
 q=np.rint((verts+.5)*32).astype(int).reshape(-1,4,3)
 crossings=np.zeros((32,32,33),dtype=bool)
 for face in q[np.ptp(q[:,:,0],axis=1)==0]:
  x,z,y=face.min(axis=0)
  crossings[z,y,x]=True
 mask=(np.cumsum(crossings,axis=-1)%2)[:,:,:32].astype(bool)
 assert mask.sum()==m['occupied_voxels']
 return mask
def phantoms(p):
 # Generate fresh analytic ellipsoids in normalized space. Ray/ellipsoid intersections, fixed +/-10 degrees.
 z,y,x=np.mgrid[:32,:32,:32]+.5-16
 cases=[(a,b,c) for a in (6,8,10,12) for b in (7,9,11) for c in (10,13)]
 scores=[]
 for idx,(a,b,c) in enumerate(cases):
  target=(x/a)**2+(y/b)**2+(z/c)**2<=1
  v,u=(np.mgrid[:256,:256]+.5-128)*36/256
  for slot,deg in [('a',-10),('c',10)]:
   sn,cs=np.sin(np.deg2rad(deg)),np.cos(np.deg2rad(deg))
   ox,oy=220*sn/a,220*cs/b
   dx,dy,dz=(cs*u-220*sn)/a,(-sn*u-220*cs)/b,-v/c
   A=dx*dx+dy*dy+dz*dz
   B=ox*dx+oy*dy
   disc=B**2-A*(ox**2+oy**2-1)
   img=np.sqrt(np.maximum(disc,0))/A
   Image.fromarray(np.rint(img/img.max()*240).astype('uint8')).save(slot+'.png')
   p.locator('#view-'+slot).set_input_files(slot+'.png')
  try:
   pred=estimate(p,'phantom'+str(idx))
   dice=lambda m:round(float(2*(m&target).sum()/(m.sum()+target.sum())),4)
   scores.append([a,b,c,dice(pred),dice(x*x+y*y+z*z<=9**2)])
   log('SYNTHETIC',idx,'nominal-grid Dice, centered sphere baseline',dice(pred),dice(x*x+y*y+z*z<=9**2))
  except Exception as e:log('PHANTOM FAILED',idx,str(e)[:130])
 (out/'geometric-controls.json').write_text(json.dumps(scores))
 assert len(scores)==len(cases), 'Missing geometric controls'
 log('GEOMETRIC ONLY',len(scores),'mean Dice vs sphere',np.mean(scores,axis=0)[3:].tolist(),'wins',sum(r[3]>r[4] for r in scores))
def procad(browser):
 root='https://huggingface.co/spaces/minagayid/procad-tooth-shape-research/resolve/b7a4e18a1c96f9e8a2b140b362b843f1e512a92a/'
 for path in ['original/assets','overlay/assets']:Path(path).mkdir(parents=True,exist_ok=True)
 for file in ['assets/procad.js','app.js']:
  subprocess.run(['curl','--fail','--location','--retry','2','--max-time','40',root+file,'-o','original/'+file],check=True)
 subprocess.run(['python3','prepare.py'],check=True)
 for f in ['app.js','assets/procad.js','projection-guard.mjs']:
  log('SHA256',f,hashlib.sha256(Path('overlay',f).read_bytes()).hexdigest())
 p=browser.new_page(viewport={'width':390,'height':844},is_mobile=True)
 p.on('pageerror',lambda e:log('PAGE ERROR',str(e)[:160]))
 requests=[]
 p.on('request',lambda r:requests.append(r.url))
 from concurrent.futures import ThreadPoolExecutor
 from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
 from functools import partial
 from threading import Thread
 def fetch_file(f):
  dest=Path('overlay',f)
  dest.parent.mkdir(exist_ok=True,parents=True)
  subprocess.run(['curl','--fail','--silent','--show-error','--location','--retry','2','--max-time','50',root+f,'-o',str(dest)],check=True)
 with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(fetch_file,["0058.1.tif","0058.5.tif","assets/basedecoder-B2c5_Eok.js","assets/chunks/chunk-2RUN43TJ.js","assets/chunks/chunk-4ZN6FUQH.js","assets/chunks/chunk-BFU672TU.js","assets/chunks/chunk-ELZLKE22.js","assets/chunks/decoder-5A3YHPPJ.js","assets/chunks/deflate-EDPDIZ3J.js","assets/chunks/jpeg-A4BJXQ4S.js","assets/chunks/lerc-LUOTMAYR.js","assets/chunks/lzw-COA7A7V4.js","assets/chunks/packbits-JP6PH6WW.js","assets/chunks/raw-E2H2GKKA.js","assets/chunks/webimage-2U2AYNDZ.js","assets/deflate-Duv3ZDv_.js","assets/jpeg-JhJy4lL1.js","assets/lerc-BW1WuwIH.js","assets/lerc-xHILcGwh.js","assets/lzw-_aCqfs4w.js","assets/packbits-DDWKfGV_.js","assets/pako.esm-C69tvH9t.js","assets/raw-in9isEBO.js","assets/webimage-DBgUwIbt.js","index.html","model.onnx","ort/ort-wasm-simd-threaded.mjs","ort/ort-wasm-simd-threaded.wasm","style.css"]))
 site=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='overlay'))
 Thread(target=site.serve_forever,daemon=True).start()
 url='http://127.0.0.1:'+str(site.server_port)
 p.on('console',lambda msg:log('BROWSER',msg.text[:155]) if msg.type=='error' else None)
 p.goto(url,timeout=45000)
 p.locator('#sample').click()
 p.wait_for_function("()=>!document.querySelector('#sample').disabled",timeout=15000)
 log('SAMPLE',p.locator('#status').inner_text())
 assert not any('0058.3.tif' in u for u in requests)
 assert not p.locator('#reconstruct').is_disabled()
 with p.expect_response(url+'/model.onnx',timeout=60000) as model:
  estimate(p,'sample')
 assert hashlib.sha256(model.value.body()).hexdigest()=='85b36c1e88b8113ee7cd3335b5bbc6b37733f498a3b3001cb5620e8c13cbb22e'
 log('REAL ONNX AND MANIFEST PASS')
 p.screenshot(path=out/'sample.png',full_page=True)
 phantoms(p)
 from molar import controls
 controls(p,estimate,log)
 p.locator('#view-c').set_input_files('a.png')
 p.locator('#reconstruct').click()
 p.wait_for_function("()=>document.querySelector('#status').innerText.includes('Duplicate')",timeout=8000)
 assert p.locator('#download').is_disabled()
 log('DUPLICATE PASS')
def live(browser):
 p=browser.new_page(viewport={'width':390,'height':844},is_mobile=True)
 p.on('pageerror',lambda e:log('LIVE ERROR',str(e)[:150]))
 urls=[]
 p.on('request',lambda r:urls.append(r.url))
 p.goto(space,timeout=45000)
 assert 'Historical benchmark' in p.locator('body').inner_text()
 p.locator('#sample').click()
 p.wait_for_function("()=>!document.querySelector('#sample').disabled",timeout=30000)
 log('LIVE SAMPLE',p.locator('#status').inner_text())
 assert not any('0058.3.tif' in u for u in urls)
 assert not p.locator('#reconstruct').is_disabled()
 def model_response(r):
  req=r.request
  while req.redirected_from is not None:req=req.redirected_from
  return r.status==200 and req.url.split('?')[0].endswith('/model.onnx')
 with p.expect_response(model_response,timeout=60000) as model:
  estimate(p,'live')
 assert hashlib.sha256(model.value.body()).hexdigest()=='85b36c1e88b8113ee7cd3335b5bbc6b37733f498a3b3001cb5620e8c13cbb22e'
 assert any('projection-guard.mjs' in u for u in urls)
 log('LIVE ONNX PASS')
 p.screenshot(path=out/'live.png',full_page=True)
 phantoms(p)
 from molar import controls
 controls(p,estimate,log)
 p.close()

def mobile_search(browser):
 # Public, read-only navigation with a fresh cache. Do not submit any searches.
 for w in [360,390]:
  samples=[]
  for _ in range(3):
   context=browser.new_context(viewport={'width':w,'height':800},is_mobile=True,has_touch=True)
   try:
    page=context.new_page()
    dev=context.new_cdp_session(page)
    dev.send('Network.enable')
    dev.send('Network.setCacheDisabled',{'cacheDisabled':True})
    dev.send('Network.emulateNetworkConditions',dict(offline=False,latency=80,downloadThroughput=500000,uploadThroughput=125000))
    assert page.goto(sites['innovator'],timeout=45000).ok
    page.locator('textarea').first.wait_for(timeout=15000)
    page.wait_for_timeout(1200)
    sample=page.evaluate('''()=>{const n=performance.getEntriesByType("navigation")[0];return [n.responseStart,n.loadEventEnd,performance.getEntriesByName("first-contentful-paint")[0].startTime,document.documentElement.scrollWidth,performance.getEntriesByType("resource").length]}''')
    log('MOBILE',w,'ttfb/load/fcp/width/resources',sample)
    assert sample[3]<=w
    samples.append(sample)
   finally:context.close()
  log('MOBILE MEDIAN',w,np.median(samples,axis=0).tolist())
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
 try:
  if os.getenv('ISOLATED')=='1':procad(browser)
  else:
   live(browser)
   mobile_search(browser)
 finally:
  if os.getenv("MOBILE")=="1":mobile(browser)
  browser.close()
