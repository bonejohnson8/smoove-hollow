// A common finish for the two scoreboards. Controls are drawn in the same
// units used by input, even when the WebGL backing resolution changes.
import {txt} from './ui.js'
import {rect,oval,line} from './painter.js'
import {face,mark} from './touchart.js'
export const milk='#fff9eb',ink='#272336',jade='#116a58',gold='#ffcb64',peach='#ed7150',mist='#716674',glass='#211c36e8'
export function slate(c,x,y,w,h,col=milk,r=h/2){
 face(c,x,y,w,h,col,r,7)
 rect(c,x+1,y+1,w-2,h-2,'transparent',Math.max(1,r-1),'#ffffff27',2)
}
export function control(c,x,y,w,h,label,primary=true,key='',active=false){
 const fg=primary?milk:ink
 const keyWidth=key?key.length>1?76:32:0
 const font=Math.min(h*.46,36,(w-keyWidth-(key?41:20))/(label.length*.52+.5))
 c.save();c.font=font+'px Fat';const labelWidth=c.measureText(label).width;c.restore()
 rect(c,x,y,w,h,primary?(active?'#21836b':jade):(active?'#f5d599':'#f0e7d9'),h*.5)
 if(key){
  const cx=x+(w-labelWidth-12)/2
  rect(c,cx-keyWidth/2,y+h/2-16,keyWidth,32,primary?'#ffffff2b':'#ffffffa8',10)
  txt(c,key,cx,y+h/2+1,19,fg,'center','Body')
 }
 txt(c,label,x+(w+(key?keyWidth+12:0))/2,y+h/2+1,font,fg)
}
export function top(c,ctx,title,exit){
 const on=ctx.button?.(18,12,105,70,exit)
 slate(c,23,20,92,54,on?gold:milk)
 mark(c,'back',45,47,31,ink)
 txt(c,ctx.touch?'Exit':'Esc',80,48,21,ink,'center','Body')
 txt(c,title,140,48,32,milk,'left')
}
export function ticking(c,x,y,r,share,col=jade){
 oval(c,x,y,r,r,'transparent',0,'#ebe3d4',6)
 c.beginPath();c.arc(x,y,r,-Math.PI/2,Math.PI*(2*share-.5));c.strokeStyle=col;c.lineWidth=6;c.stroke()
}
export function stars(c,x,y,r,col){
 const pts=[]
 for(let i=0;i<11;i++){
  const a=i*Math.PI/5,s=i%2?r*.49:r
  pts.push(x+Math.sin(a)*s,y-Math.cos(a)*s)
 }
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.closePath();c.fillStyle=col;c.fill();line(c,pts,col,r*.13)
}
