"""Nonpatient geometry control. See MOLAR.md for source, license and assumptions."""
from pathlib import Path
import hashlib
import numpy as np
from PIL import Image

def voxelize(path):
    raw = Path(path).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == 'd69f8a44f523651653f6ea62d83510f5606eba8127cd4ced3cf9157437693bff'
    mesh = np.frombuffer(raw, dtype='3f4,(3,3)f4,u2', offset=84)['f1'].astype(float)
    mesh -= (mesh.max((0,1)) + mesh.min((0,1))) / 2
    mesh *= 28 / np.ptp(mesh, axis=(0,1)).max()
    # Count vertical ray intersections at voxel centers. Tiny offset avoids shared edges.
    y,x = np.mgrid[:32,:32] - 15.5
    counts = np.zeros((33,32,32),dtype=int)
    for a,b,c in mesh:
        u,v = b-a,c-a
        det = u[0]*v[1] - u[1]*v[0]
        if abs(det) < 1e-10: continue
        dx,dy = x-a[0]+1e-6,y-a[1]+2e-6
        i,j = (dx*v[1]-dy*v[0])/det,(dy*u[0]-dx*u[1])/det
        r,s = np.where((i>=0)&(j>=0)&(i+j<=1))
        z = a[2]+i[r,s]*u[2]+j[r,s]*v[2]
        counts[np.ceil(z+15.5).astype(int),r,s] += 1
    assert not np.any(counts.sum(0)%2)
    return (counts.cumsum(0)[:32]%2).astype(bool)

def controls(page,estimate,log):
    raw = bytes.fromhex(Path('molar.hex').read_text())
    mask = np.unpackbits(np.frombuffer(raw,dtype='uint8')).reshape(32,32,32).astype(bool)
    z,y,x = np.mgrid[:32,:32,:32]-15.5
    sphere = x*x+y*y+z*z<=81
    for k in range(4):
        target = np.rot90(mask,k,axes=(1,2))
        for slot,angle in [('a',-10),('c',10)]:
            sn,cs = np.sin(np.deg2rad(angle)),np.cos(np.deg2rad(angle))
            # Parallel-beam approximation, supersampled depth integration.
            v,u = (np.mgrid[:256,:256]+.5-128)*36/256
            image = np.zeros_like(v)
            for d in np.arange(-16,16,.25):
                coords = np.array([-v,cs*d-sn*u,sn*d+cs*u])+16
                valid = ((coords>=0)&(coords<32)).all(0)
                image[valid] += target[tuple(coords[:,valid].astype(int))]
            Image.fromarray(np.rint(image/image.max()*240).astype('uint8')).save(slot+'.png')
            page.locator('#view-'+slot).set_input_files(slot+'.png')
        pred = estimate(page,'molar'+str(k))
        def dice(m): return round(float(2*(m&target).sum()/(m.sum()+target.sum())),4)
        log('CC0 MOLAR one object, rotation',90*k,'Dice model/sphere',dice(pred),dice(sphere))

if __name__ == '__main__':
    import sys
    mask = voxelize(sys.argv[1])
    print('occupied',mask.sum())
    Path('molar.hex').write_text(np.packbits(mask).tobytes().hex()+'\n')
