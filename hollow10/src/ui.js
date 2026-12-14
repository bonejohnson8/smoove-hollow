let mapBinding=null
export function setBindingLabels(map){mapBinding=map}
export function txt(c,text,x,y,size,color='#fff5d9',align='center',font='Fat',stroke=0,strokeColor='#352038'){
 if(mapBinding&&typeof text==='string')text=mapBinding(text)
 c.save();c.font=size+'px '+font+',sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';if(stroke){c.strokeStyle=strokeColor;c.lineWidth=stroke;c.strokeText(text,x,y)}c.fillStyle=color;c.fillText(text,x,y);c.restore()
}
export function panel(c,x,y,w,h,fill='#fffaf0',border='#573538',r=18,lw=4){
 // Keep instrument markings and timing windows precise. Only larger UI
 // surfaces receive the softer edge and lifted paper shadow.
 const sheet=h>=37&&w>=37
 c.save()
 c.beginPath();c.roundRect(x,y,w,h,r)
 if(fill){
  if(sheet){
   c.shadowColor='#1e152c38';c.shadowOffsetY=h>=110?6:3;c.shadowBlur=h>=110?17:8
   if(fill==='#fff3cf'||fill==='#fff5d9')fill='#fff9e9'
  }
  c.fillStyle=fill;c.fill()
  c.shadowColor='transparent'
 }
 if(border&&lw){
  c.lineWidth=sheet?Math.min(lw,1.8):lw
  c.strokeStyle=border
  if(sheet)c.globalAlpha*=.61
  c.stroke()
 }
 c.restore()
}
