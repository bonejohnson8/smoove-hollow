// A conservative obstruction check over the full walkable footprint. The
// orthographic camera follows the party at (x, 18, focus - .44 + 14) and
// looks at (x, 0, focus - .44). Translation, shake and viewport aspect
// do not change the viewing slope. A point y above ground hides ground at
// z - y * 14 / 18. Test the entire interval from this point back to z,
// which also covers lines of sight to the player above the ground.
import * as T from 'three'
import {valeArt} from '../src/valeArt.js'

const slope = 14 / 18
const footprints = [
  {name:'bridge 1', width:1.65, north:-14.8, south:-5.2},
  {name:'bridge 2', width:1.65, north:-34.8, south:-25.2},
  ...[0,1,2].map(k => ({
    name:'clearing '+(k+1), width:5.9, north:-20*k-5.2, south:-20*k+5.2
  }))
]
const point = new T.Vector3()

function check(scene, time) {
  let count=0, errors=0
  const samples=[]
  scene.updateMatrixWorld(true)
  scene.traverse(o => {
    // Include hidden meshes so both locked and open bridges are tested.
    // Additive particles have no solid surface.
    if (!o.isMesh) return
    const p=o.geometry.attributes.position, index=o.geometry.index
    const n=index ? index.count : p.count
    for (let j=0; j<n; j+=3) {
      count++
      let minX=Infinity, maxX=-Infinity, minZ=Infinity, maxZ=-Infinity, maxY=-Infinity
      for (let i=j; i<j+3; i++) {
        const {x,y,z}=point.fromBufferAttribute(p,index ? index.getX(i) : i).applyMatrix4(o.matrixWorld)
        minX=Math.min(minX,x)
        maxX=Math.max(maxX,x)
        minZ=Math.min(minZ,z-y*slope)
        maxZ=Math.max(maxZ,z)
        maxY=Math.max(maxY,y)
      }
      if (!Number.isFinite(minX+maxX+minZ+maxZ+maxY)) throw Error('Invalid Vale geometry')
      if (maxY<=.025) continue // Flush deck, path inlays and arrows.
      for (const {name,width,north,south} of footprints) {
        if (minX<width && maxX>-width && minZ<south && maxZ>north) {
          errors++
          if (samples.length<4) samples.push({
            time, name, mesh:o.name || o.id, triangle:j/3, minX,maxX,minZ,maxZ,maxY
          })
          break
        }
      }
    }
  })
  return {count,errors,samples}
}

// The raised test object lies outside the arena in world space, but projects
// across its near edge. A flat footprint-only test would miss it.
const fixture = new T.Scene()
const obstacle = new T.Mesh(new T.BoxGeometry(.25,.25,.25))
fixture.add(obstacle)
for (const [x,y,z,name] of [[3,4,6.5,'clearing 1'],[0,1,-10,'bridge 1']]) {
  obstacle.position.set(x,y,z)
  if (!check(fixture,0).samples.some(s=>s.name===name)) throw Error('Missed test obstruction in '+name)
}
const scene = new T.Scene()
const advance = valeArt(scene)
const result = {count:0,errors:0,samples:[],frames:0}
for (const time of [0,.62,1.1,1.82,2.69]) {
  advance(time,2,true)
  const {count,errors,samples}=check(scene,time)
  result.frames++
  result.count+=count
  result.errors+=errors
  result.samples.push(...samples)
}
window.projectionResult=result
