import {createRenderScheduler} from './render-scheduler.mjs';
import {validateMeshForExport} from './mesh-guard.mjs';
import {rebuildMeshInRust} from './surface-rebuild.mjs';
import {validateProjections,checkSurface} from './projection-guard.mjs';
import * as ort from 'onnxruntime-web/wasm';
import {fromArrayBuffer} from 'geotiff';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {prepareImages,backprojectViews,largestRegionBounds} from './core.js';
const byId=id=>document.getElementById(id), status=byId('status'), inputs=['view-a','view-b','view-c'].map(byId);
const action=byId('reconstruct'), sample=byId('sample'), download=byId('download'), manifestButton=byId('download-manifest'), diagnostics=byId('diagnostics');
const viewCount = byId('view-count');
const viewSlots = {1: [1], 2: [0, 2], 3: [0, 1, 2]};
const nominalAngles = [-10, 0, 10];
const angleInputs=['angle-a','angle-b','angle-c'].map(byId); let selectedBuffers=null,selectedName=null,currentObj=null,currentManifest=null,model=null,rendered=null,busy=false,currentFraming=null;
const preset2=byId('preset-2'), preset3=byId('preset-3');
function applyPreset(count){
  viewCount.value=String(count);
  angleInputs.forEach((input, slot) => {input.value = nominalAngles[slot];});
  inputsChanged();
  status.textContent = count === 2
    ? "2-view protocol selected: views A (−10°) and C (+10°). Load two radiographs."
    : "3-view protocol selected: views A (−10°), B (0°) and C (+10°). Load three radiographs.";
}
preset2?.addEventListener('click', () => applyPreset(2));
preset3?.addEventListener('click', () => applyPreset(3));
ort.env.wasm.numThreads=1; ort.env.wasm.wasmPaths = new URL('./ort/', document.baseURI).href;
const canvas=byId('scene'); let renderer=null; try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace}catch(_){byId('viewer-instructions').textContent='Static preview · interactive rotation needs WebGL'}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.01,30);camera.position.set(1.5,1.1,2.4);const controls=renderer?new OrbitControls(camera,canvas):null;if(controls){controls.enableDamping=true;controls.minDistance=1;controls.maxDistance=6}scene.add(new THREE.AmbientLight(0xffffff,2));const light=new THREE.DirectionalLight(0xffffff,2.4);light.position.set(2,4,4);scene.add(light);const rim=new THREE.DirectionalLight(0xb7d8b8,1.4);rim.position.set(-3,0,-2);scene.add(rim);
const invalidate = renderer ? createRenderScheduler(window.requestAnimationFrame.bind(window), () => {
  // Damping emits change while the camera moves, so it schedules only the next needed frame.
  controls.update();
  renderer.render(scene, camera);
}) : () => {};
function resize() {
  if (!renderer) return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
  invalidate();
}
if (renderer) {
  controls.addEventListener('change', invalidate);
  new ResizeObserver(resize).observe(canvas);
  resize();
}
function drawFallback(surface){const width=canvas.clientWidth||480,height=canvas.clientHeight||400;canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,width,height);const p=surface.points,triangles=[],project=i=>{const x=p[i*3],y=p[i*3+1],z=p[i*3+2];return[width/2+(x-z)*width*.32,height/2-(y-(x+z)*.3)*height*.55,x+z+y*.2]};for(let i=0;i<surface.indices.length;i+=3){const a=project(surface.indices[i]),b=project(surface.indices[i+1]),c=project(surface.indices[i+2]);triangles.push({a,b,c,depth:(a[2]+b[2]+c[2])/3})}triangles.sort((a,b)=>a.depth-b.depth);for(const t of triangles){ctx.beginPath();ctx.moveTo(t.a[0],t.a[1]);ctx.lineTo(t.b[0],t.b[1]);ctx.lineTo(t.c[0],t.c[1]);ctx.closePath();ctx.fillStyle='#eee9d9';ctx.strokeStyle='#d7d1c0';ctx.lineWidth=.35;ctx.fill();ctx.stroke()}}
async function decode(buffer){
 try{
  const source=await fromArrayBuffer(buffer),image=await source.getImage(),width=image.getWidth(),height=image.getHeight();
  if(image.getSamplesPerPixel()!==1||width<64||height<64||width*height>6000000)throw new Error('Each image must be one grayscale channel, at least 64×64, and under 6 megapixels.');
  const values=await image.readRasters({interleave:true});let max=0,min=4095;for(const v of values){if(!Number.isFinite(v)||v<0||v>4095)throw new Error('Expected unsigned grayscale intensities.');max=Math.max(max,v);min=Math.min(min,v)}
  if(max<=255) return {width,height,values:Float32Array.from(values,v=>v*16),min:min*16,max:max*16,bit_depth:8,source_format:'TIFF'};
  return{width,height,values,min,max,bit_depth:12,source_format:'TIFF'}
 }catch(tiffError){
  try{
   const signature = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 8));
   const png = signature.length === 8 && signature.every((byte, index) => byte === [137,80,78,71,13,10,26,10][index]);
   const jpeg = signature[0] === 255 && signature[1] === 216;
   if (!png && !jpeg) throw tiffError;
   const bitmap=await createImageBitmap(new Blob([buffer]));
   if (bitmap.width < 64 || bitmap.height < 64 || bitmap.width * bitmap.height > 6000000) {
     bitmap.close();
     throw new Error('Each image must be at least 64×64 and under 6 megapixels.');
   }
   const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);const rgba=ctx.getImageData(0,0,bitmap.width,bitmap.height).data,values=new Float32Array(bitmap.width*bitmap.height);let min=4095,max=0;
   for(let i=0;i<values.length;i++){const v=(0.299*rgba[4*i]+0.587*rgba[4*i+1]+0.114*rgba[4*i+2])*16;values[i]=v;min=Math.min(min,v);max=Math.max(max,v)}
   const {width, height} = bitmap;
   bitmap.close();
   return{width,height,values,min,max,bit_depth:8,source_format:png?'PNG':'JPEG'}
  }catch(error){throw new Error('Could not decode the file as grayscale TIFF, PNG, or JPEG. '+error.message)}
 }
}
function optionalNumber(input) {
  if (input.validity.badInput) throw new Error("Enter a valid number for the acquisition metadata.");
  return input.value.trim() === "" ? null : Number(input.value);
}

function metadata(slots, available) {
  const angles = angleInputs.map((input, index) => available[index] ? optionalNumber(input) : null);
  if (angles.some((angle, index) => available[index] && !Number.isFinite(angle)))
    throw new Error("Enter the angle for each supplied view.");
  if (angles.some((angle, index) => available[index] && Math.abs(angle - nominalAngles[index]) > 2))
    throw new Error("Use views within ±2° of the nominal angles shown.");
  const spacing = optionalNumber(byId("pixel-spacing"));
  const detector = optionalNumber(byId("sdd"));
  const object = optionalNumber(byId("sod"));
  if (spacing !== null && !(spacing > 0 && spacing <= 10))
    throw new Error("Pixel spacing must be greater than 0 and at most 10 mm.");
  if ([detector, object].some(distance => distance !== null && !(distance > 0 && Number.isFinite(distance))))
    throw new Error("Source distances must be positive.");
  if (detector !== null && object !== null && object >= detector)
    throw new Error("Source–object distance must be smaller than source–detector distance.");
  return {
    angles_deg: angles,
    pixel_spacing_mm: spacing,
    source_detector_distance_mm: detector,
    source_object_distance_mm: object,
    views_used: slots.length,
    view_slots: slots.map(slot => "ABC"[slot]),
    capture_protocol: slots.length === 2 ? "2-view guided (-10/+10)" : slots.length === 3 ? "3-view guided (-10/0/+10)" : "1-view straight",
    framing: currentFraming,
    crop_reference: available[1] ? ["B"] : ["A", "C"],
    experimental_shifted_only_crop: !available[1],
    model_nominal_angles_deg: nominalAngles,
    model_grid: [32, 32, 32],
    model_sha256: "85b36c1e88b8113ee7cd3335b5bbc6b37733f498a3b3001cb5620e8c13cbb22e",
    calibrated_geometry: false,
    coordinate_system: "normalized, dimensionless",
    research_only: true
  };
}

function framingCheck(decoded) {
  const reference = decoded[1] ?? decoded[0] ?? decoded[2];
  if (!reference) return null;
  try {
    const b = largestRegionBounds(reference.values, reference.width, reference.height);
    const fx = (b.maxX - b.minX + 1) / reference.width;
    const fy = (b.maxY - b.minY + 1) / reference.height;
    const clipped = b.minX <= 0 || b.minY <= 0 || b.maxX >= reference.width - 1 || b.maxY >= reference.height - 1;
    return {fraction: Math.max(fx, fy), clipped, tooSmall: Math.max(fx, fy) < 0.15};
  } catch { return null; }
}

function showDiagnostics(decoded, meta) {
  const views = decoded.filter(Boolean);
  const ranges = views.map(view => view.max - view.min);
  const warnings = ["The model uses assumed geometry. OBJ coordinates are dimensionless."];
  if (views.some(view => view.bit_depth === 8)) warnings.push("8-bit images are exploratory.");
  if (ranges.some(range => range < 100)) warnings.push("Low image dynamic range in at least one view.");
  currentFraming = framingCheck(decoded);
  if (currentFraming?.clipped) warnings.push("Framing: the tooth touches the frame edge — reframe with margin on all sides.");
  if (currentFraming?.tooSmall) warnings.push(`Framing: the tooth fills only ${Math.round(currentFraming.fraction * 100)}% of the frame — capture closer so the tooth fills more of the frame.`);
  if (meta.experimental_shifted_only_crop) warnings.push("Only A and C were used, including for cropping. Geometry and specimen identity are unverified.");
  diagnostics.hidden = false;
  diagnostics.innerHTML = `<strong>Input checks</strong><span>${views[0].width}×${views[0].height}px · ${views.map(view => view.source_format).join(', ')} · ranges ${ranges.map(Math.round).join(', ')}${currentFraming ? ` · tooth fills ${Math.round(currentFraming.fraction * 100)}% of frame` : ''}</span><span class="warn">${warnings.join(' ')}</span>`;
}
function showSurface(surface,meta){if(renderer){if(rendered){scene.remove(rendered);rendered.geometry.dispose();rendered.material.dispose()}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(surface.points),3));geometry.setIndex(new THREE.BufferAttribute(surface.points.length/3 > 65535 ? surface.indices : new Uint16Array(surface.indices),1));geometry.computeVertexNormals();rendered=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0xf4eee0,roughness:.55,metalness:.02,side:THREE.DoubleSide}));scene.add(rendered);resize()}else drawFallback(surface);byId('empty').style.display='none';const text=['# ProCAD research estimate; not for clinical use.',`# Angles (deg): ${meta.angles_deg.map(value => value ?? 'absent').join(', ')}`,`# Grid: ${meta.model_grid.join(' x ')}`,`# Coordinates: ${meta.coordinate_system}`];for(let i=0;i<surface.points.length;i+=3)text.push(`v ${surface.points[i]} ${surface.points[i+1]} ${surface.points[i+2]}`);for(let i=0;i<surface.indices.length;i+=3)text.push(`f ${surface.indices[i]+1} ${surface.indices[i+1]+1} ${surface.indices[i+2]+1}`);currentObj=text.join('\n')+'\n';currentManifest={...meta,occupied_voxels:surface.occupied,vertex_count:surface.points.length/3,triangle_count:surface.indices.length/3,source_example:selectedName||null};download.disabled=false;manifestButton.disabled=false}
function sourceFiles() {
  return inputs.map(input => input.files?.[0] ?? null);
}

function hasRequiredViews() {
  const available = selectedBuffers ?? sourceFiles();
  return viewSlots[viewCount.value].every(slot => available[slot]);
}

function updateControls() {
  action.disabled = busy || !hasRequiredViews();
  sample.disabled = busy;
  for (const input of [...inputs, ...angleInputs, viewCount, byId("pixel-spacing"), byId("sdd"), byId("sod")])
    input.disabled = busy;
}

function clearResult() {
  currentObj = currentManifest = null;
  download.disabled = manifestButton.disabled = true;
  diagnostics.hidden = true;
  byId("empty").style.display = "";
  if (renderer && rendered) {
    scene.remove(rendered);
    rendered.geometry.dispose();
    rendered.material.dispose();
    rendered = null;
    invalidate();
  } else if (!renderer) {
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function inputsChanged() {
  clearResult();
  updateControls();
  status.textContent = hasRequiredViews()
    ? "Ready to estimate a shape from the selected views."
    : "Choose files for the selected view mode.";
}

for (const input of inputs) input.addEventListener("change", () => {
  selectedBuffers = selectedName = null;
  inputsChanged();
});
for (const input of [...angleInputs, viewCount, byId("pixel-spacing"), byId("sdd"), byId("sod")])
  input.addEventListener("change", inputsChanged);

sample.addEventListener("click", async () => {
  busy = true;
  clearResult();
  updateControls();
  try {
    status.textContent = "Loading the ACTA-DIRECT training example…";
    const responses = await Promise.all(["0058.1.tif", "0058.3.tif", "0058.5.tif"].map((name,index) => viewSlots[viewCount.value].includes(index) ? fetch("./" + name) : null));
    if (responses.some(response => response && !response.ok)) throw new Error("Could not load the example files.");
    selectedBuffers = await Promise.all(responses.map(response => response ? response.arrayBuffer() : null));
    selectedName = "ACTA-DIRECT training example";
    angleInputs.forEach((input, slot) => {input.value = nominalAngles[slot];});
    for (const id of ["pixel-spacing", "sdd", "sod"]) byId(id).value = "";
    status.textContent = "Example loaded. Reload after changing protocols.";
  } catch (error) {
    status.textContent = "Could not load the example files.";
  } finally {
    busy = false;
    updateControls();
  }
});

action.addEventListener("click", async () => {
  busy = true;
  clearResult();
  updateControls();
  try {
    const slots = viewSlots[viewCount.value];
    const files = selectedBuffers ?? sourceFiles();
    const used = files.map((file, slot) => slots.includes(slot) ? file : null);
    const meta = metadata(slots, used);
    status.textContent = "Reading images and locating the tooth…";
    const decoded = await Promise.all(used.map(async file => file ? decode(file instanceof ArrayBuffer ? file : await file.arrayBuffer()) : null));
    validateProjections(decoded,slots);
    const reference = decoded.find(Boolean);
    const {width, height} = reference;
    if (decoded.some(view => view && (view.width !== width || view.height !== height)))
      throw new Error("All supplied views used for the estimate must have identical dimensions.");
    const prepared = prepareImages(decoded.map(view => view?.values ?? null), width, height);
    const features = backprojectViews(prepared, slots);
    status.textContent = "Running the research checkpoint in your browser…";
    showDiagnostics(decoded, meta);
    meta.framing = currentFraming;
    await new Promise(resolve => setTimeout(resolve, 0));
    model ??= await ort.InferenceSession.create("./model.onnx", {executionProviders: ["wasm"]});
    const outputs = await model.run({
      views: new ort.Tensor("float32", features, [1, 6, 32, 32, 32]),
      fdi: new ort.Tensor("int64", BigInt64Array.from([5n]), [1])
    });
    const surface = await rebuildMeshInRust(outputs.logits.data);
    meta.geometry_reconstruction = "rust-wasm-post-inference-voxel-surface-v1";
    checkSurface(surface);
    meta.geometry_validation = await validateMeshForExport(surface);
    showSurface(surface, meta);
    status.textContent = `Shape estimated from ${slots.length} view${slots.length === 1 ? "" : "s"}${selectedName ? " · " + selectedName : ""}. Output is normalized and uncalibrated.`;
  } catch (error) {
    status.textContent = "Unable to estimate shape. " + error.message;
  } finally {
    busy = false;
    updateControls();
  }
});
function save(text,name,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}download.addEventListener('click',()=>currentObj&&save(currentObj,'procad-research-tooth.obj','text/plain'));manifestButton.addEventListener('click',()=>currentManifest&&save(JSON.stringify(currentManifest,null,2)+'\n','procad-research-manifest.json','application/json'));
