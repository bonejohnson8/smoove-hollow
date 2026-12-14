"""Exercise the release game through navigator.getGamepads, without #qa, a
keyboard, a pointer, automation hooks or a prebuilt save. Intended to run
after python build.py. The controller is synthetic. Timing and save I/O are real.
"""
from boot import *

with sync_playwright() as pw:
    b,p,errors=page(pw,True)
    assert not p.evaluate("!!window.game"),"Release loop expected"
    p.evaluate("""()=>{
        window.device={id:'Xbox Wireless Controller',index:0,connected:true,
          axes:[0,0,0,0],mapping:'standard',buttons:Array.from({length:17},()=>({value:0,pressed:false}))}
        device.buttons[0]={value:1,pressed:true}
        Object.defineProperty(navigator,'getGamepads',{value:()=>[device]})
        window.control=(buttons,frames)=>new Promise(resolve=>{
          device.buttons.forEach((key,i)=>{key.pressed=buttons.includes(i);key.value=+key.pressed})
          function advance(){if(!--frames)resolve();else requestAnimationFrame(advance)}
          requestAnimationFrame(advance)
        })
    }""")
    def hold(buttons=None,frames=2):
        p.evaluate("([keys,frames])=>control(keys,frames)",[buttons or [],frames])
    def tap(button):
        hold([button])
        hold()
    def wait_for(test):
        p.wait_for_function('''() => {
            const s=JSON.parse(localStorage.getItem("smoove.hollow.county.5"));
            return s&&('''+test+''');
        }''',timeout=45000,polling=150)
    def read():
        return p.evaluate('JSON.parse(localStorage.getItem("smoove.hollow.county.5"))')

    hold([0],3)
    assert read() is None,"Hotplug input started a new game"
    hold()
    tap(0)
    wait_for('s.day===1 && s.version===5')
    tap(3)
    tap(15)
    tap(15)
    tap(0)
    wait_for('s.visits.mine')
    hold([],8)
    tap(0)
    wait_for('s.mine.bag')
    hold([0,12])
    wait_for('s.mine.bag.coal>=1')
    hold()
    tap(1)
    wait_for('s.coal>0 && s.mine.bag.coal===0')
    stash=read()
    print('PASS gamepad move-in → mine → extraction',stash['coal'],'coal',flush=True)
    tap(3)
    tap(15)
    tap(0)
    wait_for('s.visits.shop')
    hold([],8)
    tap(0)
    tap(0)
    wait_for('s.flags.sold')
    s=read()
    assert s['coal']==0 and s['money']==stash['money']+stash['coal']*5+stash['gems']*35
    print('PASS shop transaction, credited',s['money']-stash['money'],'scrip',flush=True)
    tap(1)
    assert not errors,errors
    b.close()
