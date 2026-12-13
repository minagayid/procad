//! Validates only ProCAD's normalized post-inference voxel surface; no clinical claims.
use std::cell::RefCell;

const VOXELS: usize = 32 * 32 * 32;
const MAX_POINTS: usize = VOXELS * 6 * 4 * 3;
const MAX_INDICES: usize = VOXELS * 6 * 2 * 3;
const BAD_SHAPE: u32 = 1;
const BAD_POSITION: u32 = 2;
const FLAT_EXTENT: u32 = 3;
const BAD_INDEX: u32 = 4;
const DEGENERATE: u32 = 5;

fn allowed(p: usize, i: usize) -> bool {
    p >= 9 && p <= MAX_POINTS && p % 3 == 0 && i >= 3 && i <= MAX_INDICES && i % 3 == 0
}

fn validate(points: &[f64], indices: &[u32]) -> u32 {
    if !allowed(points.len(), indices.len()) { return BAD_SHAPE; }
    let mut min = [f64::INFINITY; 3];
    let mut max = [f64::NEG_INFINITY; 3];
    for p in points.chunks_exact(3) {
        for j in 0..3 {
            if !p[j].is_finite() || !(-0.5..=0.5).contains(&p[j]) { return BAD_POSITION; }
        }
    }
    let n = points.len()/3;
    for face in indices.chunks_exact(3) {
        let (a,b,c)=(face[0] as usize, face[1] as usize, face[2] as usize);
        if a>=n || b>=n || c>=n { return BAD_INDEX; }
        if a==b || a==c || b==c { return DEGENERATE; }
        let v: [f64; 3] = std::array::from_fn(|j| points[3*b+j]-points[3*a+j]);
        let w: [f64; 3] = std::array::from_fn(|j| points[3*c+j]-points[3*a+j]);
        if v[1]*w[2]==v[2]*w[1] && v[2]*w[0]==v[0]*w[2] && v[0]*w[1]==v[1]*w[0] { return DEGENERATE; }
        for vertex in [a,b,c] {
            for j in 0..3 {
                let value = points[3*vertex+j];
                min[j] = min[j].min(value);
                max[j] = max[j].max(value);
            }
        }
    }
    if (0..3).any(|j| min[j] >= max[j]) { return FLAT_EXTENT; }
    0
}

struct Buffers { points: Vec<f64>, indices: Vec<u32>, ready: bool }
thread_local! { static INPUT: RefCell<Buffers> = RefCell::new(Buffers { points: Vec::new(), indices: Vec::new(), ready: false }); }

#[no_mangle]
pub extern "C" fn begin(p: usize, i: usize) -> u32 {
    INPUT.with(|cell| {
        let mut b = cell.borrow_mut();
        b.ready = false;
        if !allowed(p,i) { return BAD_SHAPE; }
        b.points.clear();
        b.indices.clear();
        if b.points.try_reserve_exact(p).is_err() || b.indices.try_reserve_exact(i).is_err() { return BAD_SHAPE; }
        b.points.resize(p, 0.0);
        b.indices.resize(i, 0);
        b.ready=true;
        0
    })
}
#[no_mangle]
pub extern "C" fn points_offset() -> *mut f64 {
    INPUT.with(|cell| { let mut b=cell.borrow_mut(); if b.ready { b.points.as_mut_ptr() } else { std::ptr::null_mut() } })
}
#[no_mangle]
pub extern "C" fn indices_offset() -> *mut u32 {
    INPUT.with(|cell| { let mut b=cell.borrow_mut(); if b.ready { b.indices.as_mut_ptr() } else { std::ptr::null_mut() } })
}
#[no_mangle]
pub extern "C" fn validate_current() -> u32 {
    INPUT.with(|cell| { let b=cell.borrow(); if b.ready { validate(&b.points,&b.indices) } else { BAD_SHAPE } })
}

#[cfg(test)]
mod tests {
    use super::*;
    const P: [f64; 12] = [0.0,0.0,0.0, 0.5,0.0,0.0, 0.0,0.5,0.0, 0.0,0.0,0.5];
    #[test] fn valid() { assert_eq!(validate(&P,&[0,1,2,0,1,3]),0); }
    #[test] fn empty() { assert_eq!(validate(&P,&[]),BAD_SHAPE); }
    #[test] fn nan() { let mut p=P; p[0]=f64::NAN; assert_eq!(validate(&p,&[0,1,2]),BAD_POSITION); }
    #[test] fn out_of_bounds() { let mut p=P; p[0]=0.50001; assert_eq!(validate(&p,&[0,1,2]),BAD_POSITION); }
    #[test] fn out_of_range_index() { assert_eq!(validate(&P,&[0,1,4]),BAD_INDEX); }
    #[test] fn repeated_index() { assert_eq!(validate(&P,&[0,1,1]),DEGENERATE); }
    #[test] fn collinear() { let mut p=P; p[6]=0.25;p[7]=0.0;assert_eq!(validate(&p,&[0,1,2]),DEGENERATE); }
    #[test] fn orphan_vertex_cannot_mask_flatness() { assert_eq!(validate(&P,&[0,1,2]),FLAT_EXTENT); }
    #[test] fn no_thickness() { let mut p=P; p[11]=0.0;assert_eq!(validate(&p,&[0,1,2]),FLAT_EXTENT); }
    #[test] fn invalid_sizing_clears_previous_input() {
        assert_eq!(begin(12,3),0); assert!(!points_offset().is_null());
        assert_eq!(begin(MAX_POINTS+3,3),BAD_SHAPE); assert!(points_offset().is_null());
        assert_eq!(validate_current(),BAD_SHAPE);
    }
}

