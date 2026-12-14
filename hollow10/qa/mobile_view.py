from boot import *
def mobile(pw,width=390,height=844,live=False):
 b,old,errors=page(pw)
 p=b.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True,device_scale_factor=1)
 old.close()
 p.on('pageerror',lambda e:(errors.append(str(e)),print(str(e),e.stack[:500])))
 p.goto(url+('' if live else '#qa'))
 p.wait_for_function("document.querySelector('#loading').style.display==='none'||document.querySelector('#loading').innerText.includes('Could not')",timeout=45000)
 if not live:p.evaluate("""()=>{window.tick=(n=1,key='')=>{const g=game;if(key)g.hit(key);for(let i=0;i<n;i++)g.step(1/60,i===n-1);return [g.mode,g.ctx.modal?.name,g.s.x,g.s.z,g.ctx.phoneH,g.stage?.mode,g.world?.net?.target?.id]}}""")
 return b,p,errors
