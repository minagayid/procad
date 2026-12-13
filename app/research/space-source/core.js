export const SIZE = 32;
export const PIXELS = 64;
const VOXELS = SIZE ** 3;

export function largestRegionBounds(values, width, height, threshold = 100) {
  if (values.length !== width * height) throw new Error("Image dimensions do not match pixels.");
  const seen = new Uint8Array(values.length);
  const queue = new Int32Array(values.length);
  let best = null;
  for (let start = 0; start < values.length; start++) {
    if (seen[start] || values[start] <= threshold) continue;
    let head = 0, tail = 0;
    queue[tail++] = start;
    seen[start] = 1;
    let minX = width, maxX = 0, minY = height, maxY = 0;
    while (head < tail) {
      const pos = queue[head++];
      const x = pos % width, y = Math.floor(pos / width);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      const neighbors = [];
      if (x > 0) neighbors.push(pos - 1);
      if (x + 1 < width) neighbors.push(pos + 1);
      if (y > 0) neighbors.push(pos - width);
      if (y + 1 < height) neighbors.push(pos + width);
      for (const n of neighbors) {
        if (!seen[n] && values[n] > threshold) { seen[n] = 1; queue[tail++] = n; }
      }
    }
    if (!best || tail > best.count) best = {minX, maxX, minY, maxY, count: tail};
  }
  if (!best || best.count < 200) throw new Error("Could not locate a usable tooth foreground in a crop reference view.");
  return best;
}

export function interpolate(values, width, height, x, y) {
  if (x < 0 || y < 0 || x > width - 1 || y > height - 1) return 0;
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, width - 1), y1 = Math.min(y0 + 1, height - 1);
  const a = x - x0, b = y - y0;
  return (1 - b) * ((1 - a) * values[y0 * width + x0] + a * values[y0 * width + x1])
    + b * ((1 - a) * values[y1 * width + x0] + a * values[y1 * width + x1]);
}

export function prepareImages(views, width, height) {
  const present = views.filter(view => view !== null);
  if (views.length !== 3 || present.some(view => view.length !== width * height))
    throw new Error("Provide same-size grayscale views in their assigned slots.");

  const straight = views[1];
  const references = straight ? [straight] : [views[0], views[2]];
  if (references.some(view => !view)) throw new Error("A crop requires the straight view or both shifted views.");
  const bounds = references.map(view => largestRegionBounds(view, width, height));
  const minX = Math.min(...bounds.map(bound => bound.minX));
  const maxX = Math.max(...bounds.map(bound => bound.maxX));
  const minY = Math.min(...bounds.map(bound => bound.minY));
  const maxY = Math.max(...bounds.map(bound => bound.maxY));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const side = Math.max(maxX - minX + 1, maxY - minY + 1) * 1.3;
  return views.map(view => {
    if (view === null) return null;
    const output = new Float32Array(PIXELS * PIXELS);
    for (let y = 0; y < PIXELS; y++) for (let x = 0; x < PIXELS; x++) {
      const px = cx + ((x + 0.5) / PIXELS - 0.5) * side;
      const py = cy + ((y + 0.5) / PIXELS - 0.5) * side;
      output[y * PIXELS + x] = Math.max(0, Math.min(1, interpolate(view, width, height, px, py) / 4095));
    }
    return output;
  });
}

export function backprojectViews(images, slots) {
  const output = new Float32Array(6 * VOXELS);
  const angles = [-10, 0, 10].map(a => a * Math.PI / 180);
  const f = 220 * PIXELS / 36, center = (PIXELS - 1) / 2;
  for (const slot of slots) {
    const c = Math.cos(angles[slot]), s = Math.sin(angles[slot]);
    for (let iz = 0; iz < SIZE; iz++) for (let iy = 0; iy < SIZE; iy++) for (let ix = 0; ix < SIZE; ix++) {
      const x = ((ix + .5) / SIZE - .5) * 36;
      const y = ((iy + .5) / SIZE - .5) * 36;
      const z = ((iz + .5) / SIZE - .5) * 36;
      const d = 220 - s * x - c * y;
      const px = f * (c*x - s*y) / d + center, py = -f*z / d + center;
      const index = (iz * SIZE + iy) * SIZE + ix;
      output[slot * VOXELS + index] = interpolate(images[slot],PIXELS,PIXELS,px,py);
      output[(slot + 3) * VOXELS + index] = 1;
    }
  }
  return output;
}

export function surfaceFromLogits(logits, threshold=0) {
  if (logits.length !== VOXELS) throw new Error("Unexpected output volume.");
  const points = [], indices = [];
  const inside = (x,y,z) => x>=0 && x<SIZE && y>=0 && y<SIZE && z>=0 && z<SIZE && logits[(z*SIZE+y)*SIZE+x]>threshold;
  const faces = [
    [[-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],
    [[1,0,0],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]],
    [[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],
    [[0,1,0],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]],
    [[0,0,-1],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]],
    [[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]]
  ];
  let occupied=0;
  for(let z=0;z<SIZE;z++) for(let y=0;y<SIZE;y++) for(let x=0;x<SIZE;x++) {
    if(!inside(x,y,z)) continue;
    occupied++;
    for(const [direction,corners] of faces) {
      if(inside(x+direction[0],y+direction[1],z+direction[2])) continue;
      const offset=points.length/3;
      for(const [dx,dy,dz] of corners) points.push((x+dx)/SIZE-.5,(z+dz)/SIZE-.5,(y+dy)/SIZE-.5);
      indices.push(offset,offset+2,offset+1,offset,offset+3,offset+2);
    }
  }
  if (!occupied) throw new Error("The checkpoint produced an empty volume.");
  return {points, indices, occupied};
}
