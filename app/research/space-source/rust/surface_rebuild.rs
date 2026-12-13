//! Separate ProCAD research candidate. Pure post-inference, fixed 32^3 grid.
use std::cell::RefCell;
const SIZE: i32 = 32;
const N: usize = 32*32*32;
const FACES: [([i32;3], [[i32;3];4]);6] = [
    ([-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]),
    ([ 1,0,0],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]),
    ([0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]),
    ([0, 1,0],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]),
    ([0,0,-1],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]),
    ([0,0, 1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]),
];
fn inside(grid:&[f64], threshold:f64, x:i32,y:i32,z:i32)->bool {
    (0..SIZE).contains(&x)&&(0..SIZE).contains(&y)&&(0..SIZE).contains(&z)
        && grid[((z*SIZE+y)*SIZE+x) as usize] > threshold
}
fn rebuild(grid:&[f64],t:f64,p:&mut Vec<f64>,i:&mut Vec<u32>)->usize {
    p.clear();i.clear();
    let mut occ=0;
    for z in 0..SIZE { for y in 0..SIZE { for x in 0..SIZE {
        if !inside(grid,t,x,y,z) {continue;}
        occ+=1;
        for (d,corners) in FACES {
            if inside(grid,t,x+d[0],y+d[1],z+d[2]) {continue;}
            let base=(p.len()/3) as u32;
            for [dx,dy,dz] in corners {
                p.extend([(x+dx) as f64/32.0-0.5,(z+dz) as f64/32.0-0.5,(y+dy) as f64/32.0-0.5]);
            }
            i.extend([base,base+2,base+1,base,base+3,base+2]);
        }
    }}}
    occ
}
struct State { g:Vec<f64>, p:Vec<f64>, i:Vec<u32> }
thread_local! { static STATE:RefCell<State> = RefCell::new(State {g:vec![0.0;N],p:Vec::new(),i:Vec::new()}); }
#[no_mangle] pub extern "C" fn grid_offset()->*mut f64 { STATE.with(|s|s.borrow_mut().g.as_mut_ptr()) }
#[no_mangle] pub extern "C" fn rebuild_export(threshold:f64)->usize { STATE.with(|s| {let mut state=s.borrow_mut(); let State{g,p,i}=&mut *state; rebuild(g,threshold,p,i)}) }
#[no_mangle] pub extern "C" fn points_offset()->*const f64 { STATE.with(|s|s.borrow().p.as_ptr()) }
#[no_mangle] pub extern "C" fn points_len()->usize { STATE.with(|s|s.borrow().p.len()) }
#[no_mangle] pub extern "C" fn indices_offset()->*const u32 { STATE.with(|s|s.borrow().i.as_ptr()) }
#[no_mangle] pub extern "C" fn indices_len()->usize { STATE.with(|s|s.borrow().i.len()) }
