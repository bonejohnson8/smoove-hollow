// One credit per newly broken cell. The mine owns the cut list across lifts.
// Older journals only know the current floor. They get credit for that floor
// and for the first shell if they've already reached the hoist.
export function ledger(m){
 return m.bell??={cuts:Math.min(9,Math.max(m.depth>0?3:0,m.cut.length)),songs:0}
}
export function valid(b){
 return b===undefined||!!b&&!Array.isArray(b)&&Number.isInteger(b.cuts)&&Number.isInteger(b.songs)&&b.cuts<=9&&b.songs>=0&&b.songs*3<=b.cuts
}
export function uncover(b){
 if(b.cuts>=9)return false
 return ++b.cuts%3===0
}
export const ready=b=>b.cuts>=3*(b.songs+1)
export const tunes=[[0,2,1],[1,3,2,0],[0,2,1,2,3]]
export function earn(b,i){
 if(!ready(b)||i!==b.songs)return false
 ++b.songs
 return true
}
export function song(b){
 const i=Math.min(2,b.songs),notes=tunes[i]
 let index=0,paid=false
 return {i,notes,get index(){return index},get paid(){return paid},
  play(n){
   if(index===notes.length)return 'over'
   if(n!==notes[index])return 'miss'
   if(++index!==notes.length)return 'chime'
   paid=earn(b,i)
   return 'end'
  }}
}
