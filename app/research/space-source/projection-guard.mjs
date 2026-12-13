// Research input checks only. No clinical quality or geometry assessment.
export function validateProjections(decoded, slots) {
  const seen = [];
  for (const slot of slots) {
    const view = decoded[slot];
    if (!view) throw Error("Missing required projection.");
    const { width, height, values } = view;
    if (!Number.isInteger(width) || !Number.isInteger(height) ||
        width < 64 || height < 64 || width * height > 6000000 ||
        values?.length !== width * height) throw Error("Invalid pixel dimensions.");
    if (seen.length && (width !== seen[0].width || height !== seen[0].height))
      throw Error("Use projections of the same dimensions.");
    let low = Infinity, high = -Infinity;
    for (const value of values) {
      if (!Number.isFinite(value) || value < 0 || value > 4095)
        throw Error("Invalid pixel values.");
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
    if (high === low) throw Error("Blank or flat projection. Select a different image.");
    if (seen.some(other => values.every((v, i) => v === other.values[i])))
      throw Error("Duplicate image content. Use distinct projections.");
    seen.push(view);
  }
  if (!seen.length) throw Error("No projections selected.");
}

export function checkSurface({points,indices}) {
  if (!points?.length || points.length%3 || !points.every(Number.isFinite) ||
      !indices?.length || indices.length%3 ||
      !indices.every(i=>Number.isInteger(i) && i>=0 && i<points.length/3))
    throw Error("Invalid mesh coordinates or triangle indices. Export disabled.");
}
