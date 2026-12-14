// Sightline from the miner's feet to the camera. All coordinates are local
// to Lower Smoove. The short segment for a low prop ends just above its top.
// Separating axes of a horizontal segment and a box give a continuous margin
// even when the camera trails a turn or swings around for a photograph.
export function sightline(){
 const {abs,min,max,hypot}=Math
 let x,z,u,v,dx,dz,invY,photo
 return {
  set(px,pz,cam,picture){
   x=px;z=pz;dx=cam.x-300-x;dz=cam.z-z;invY=1/max(.1,cam.y)
   const len=max(.001,hypot(dx,dz));u=dx/len;v=dz/len
   photo=!!picture
  },
  reveal(a,b,w,d,height,radius=.9,feather=1.1){
   const X=a-x,Z=b-z
   const along=X*u+Z*v,front=along+w*abs(u)+d*abs(v)
   // Keep façades intact behind the subject, including at the doorstep.
   if(front<=0)return 1
   const f=min(1,(height+1.1)*invY),A=dx*f*.5,B=dz*f*.5
   const side=abs(X*v-Z*u)-w*abs(v)-d*abs(u)
   const margin=max(side,abs(X-A)-abs(A)-w,abs(Z-B)-abs(B)-d)
   const blend=min(1,max(0,(margin-radius)/feather))
   const clear=blend*blend*(3-2*blend)
   const start=min(1,front/(photo?.5:.85))
   return 1-(1-clear)*start*start*(3-2*start)
  }
 }
}
