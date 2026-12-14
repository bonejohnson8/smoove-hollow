export const sites=[
 ['home','Home','home',0,-7],['shop','Company Store','shop',-11.8,-7],['mine','Mine No. 1','mine',12,-7],
 ['fish','Blackwater Lake','fish',-25,-7],['race','Hog Mountain','garage',39,-22],
 ['arcade','Bootyhole First','tavern',21,16],['bowl','Possum Lanes','tavern',33,16],['museum','Aquarium','museum',-35,16],
 ['station','Rail depot','station',-17,16],['coast','Saltwhistle Pier','fish',-7,35],
 ['deep','Sunken Pit','cave',15,-26],['forest','Bear’s cabin','cabin',-16,-27],
 ['farm','The Boondocks','cabin',-44,32],['grove','Old Testament Woods','stump',-44,-31],
 ['fair','Picnic grounds','stump',46,2],['light','Lantern Point','tower',38,35],
 ['union','Union Hall','east',88,-6],['diner','Crumbs’ Diner','east',73,15],['cart','Cart Run','east',78,-26],
 ['hall','Rock Hall','east',100,-24],['market','Night Market','east',94,17],['lodge','Hot Springs','east',108,-5],
 ['falls','Copper Falls','view',62,-24],['wheel','Jubilee Pier','pier',107,34],
 ['clock','Last Punch Clock','lower',290,-15],['rescue','Lantern Rescue','lower',310,-15],
 ['golf','Glow Putt','lower',332,-15],['pinball','Ratball','lower',332,9],
 ['freight','Midnight Freight','lower',268,-15],['foundry','Moonstone Forge','lower',268,9],
 ['stage','Velvet Theater','lower',310,9],['lift','No. 4 Lift','lower',290,9],
 ['cinema','The Picture Show','square',500,-7],['smith','Gus’s Forge','square',484,-4],['popcorn','Popcorn Jam','square',516,-4],
 ['radio','Signal Tower','ridge',700,-6],['vinyl','Needle Drop','ridge',672,-6],['tram','Cloudline Depot','ridge',700,20],['glide','Kite Bluff','ridge',728,-6],['stars','Starfall Observatory','ridge',700,-32]
].map(([id,name,kind,x,z])=>({id,name,kind,x,z,y:z+4.24}))
export const site=id=>sites.find(s=>s.id===id)
export const villagers=[
 ['boss','Mr. Peck','mine',['Your employment here is entirely voluntary. Your debt is hereditary.','My father bowled a 300. I intend to have his portrait removed.','We found your time card in the lower village. Please stop clocking in 140 years early.']],
 ['rat','Crumbs','shop',['Everything in the store is half off. We doubled the prices last night.','I put the fries in the bag, Theo. What you do with the bag is your business.','The little fellow downstairs with my face pays in teeth.']],
 ['cat','Wally','arcade',['Fourteen years in the mine. Still looking for my first coal.','I got a perfect score in the arcade. The machine won’t accept it as coal.','Met another Wally by the lift. He found coal on his first day.']],
 ['bear','Old Lou','fish',['My advice? Get a little fishing done before you start avoiding work.','I remember when the lake was a field. I don’t remember it raining.','I left my lunch down there in 1886. It’s probably still warm.']],
 ['pup','Dewey','station',['I run the trains. The last one comes back with one more passenger than it left with.','Take the county map. Pick anywhere on it. The company pays your fare.','That lower town has a depot too. No tracks. Just a whistle at midnight.']],
 ['coon','Earl','race',['Bought a lawn mower. Took the blades off. Won two races. Yard looks terrible.','Up at Hog Mountain we measure horsepower in actual horses. We’ve got half of one.','The other Earl has my trophy and I would like it back.']],
 ['bunny','Clover','lodge',['I came here for a summer job. Eleven winters later I have a pension and three kinds of bath salt.','If you hear frogs singing in the vents, please harmonize.','Last night somebody checked out of room zero. We only have a bath.']],
 ['fox','Red','cart',['The new brakes are terrific. We keep them here on the platform.','Dewey won’t let me drive the passenger train on account of the passengers.','Somebody put my whistle in that time capsule. It was still warm.']],
 ['owl','Opal','hall',['I catalogued an ancient sandwich yesterday. Turns out I had left it there Tuesday.','Look for sparkles in the mine. My favorite rocks are the ones with teeth.','I believe that time card is genuine. The overtime, less so.']],
 ['otter','Mabel','diner',['The owner is a rat. We did disclose that to the health inspector.','Somebody keeps putting pickle slices in the jukebox.','We got a ticket from the lower town. Forty burgers. Hold the year.']]
].map(([kind,name,home,lines])=>({kind,name,home,lines}))
export const roads=[
 [[-28,-2],[-17,-2],[-8,-2],[0,-2],[12,-2],[22,-2],[35,3],[46,10]],
 [[-16,-24],[-16,-13],[-18,-2],[-17,7],[-17,21],[-9,30],[-7,45]],
 [[-44,-26],[-29,-24],[-16,-22],[3,-22],[15,-21],[28,-19],[39,-17],[49,-17]],
 [[0,-2],[.5,6],[0,13],[0,21],[2,33],[0,43]],
 [[-50,20],[-36,21],[-16,21],[0,21],[19,21],[34,21],[48,19]],
 [[21,-20],[21,-2],[16,6],[11,14],[10,22],[18,34],[27,40],[38,40]],
 [[-50,38],[-38,37],[-28,39],[-22,35],[-8,40],[5,40],[16,36]],
 [[-35,21],[-34,30],[-34,37]],[[48,-17],[49,-6],[47,11],[48,21],[43,32],[38,40]],
 [[-36,21],[-32,11],[-31,2],[-25,-2]],
 [[49,-17],[56,-20],[77,-22],[100,-20],[113,-19]],
 [[46,6],[51,0],[56,-2],[88,-2],[108,-1],[116,-3]],
 [[78,-22],[73,-14],[73,-1],[73,19],[74,32],[83,39],[94,40],[107,38],[115,34]],
 [[99,-20],[90,-14],[88,-2],[92,5],[94,21],[91,32],[94,40]],
 [[111,-19],[112,-12],[108,-1],[109,11],[112,21],[107,38]],
 [[73,19],[94,21],[112,21]],
 [[43,32],[56,32],[74,32],[91,32],[106,33]],
 [[82,0],[80,7],[81,13],[79,19]]
]
export const START={x:1.1,z:1.5}
export const caches=[[-53,-22],[5,-32],[54,-12],[-24,30],[19,43],[45,25],[-42,7],[26,1]]
export const lake=[-41,-8,12.2,10.8]
export const hills=[[-29,-11,2.5],[5,-16,4.1],[32,-7,6.4],[36,-33,7.1],[48,-27,6.2],[32,30,2.94],[-51,12,3.1],[-28,28,3],[-24,-34,4],[-1,-32,4],[8,10,1.7],[86,-32,3.52],[99,3,4.3],[82,27,3.9],[111,-29,4.8],[88,12,2.6],[115,13,2.6]]
export const outline=[-56,118,-36,46]
export function zone(x,z){
 if(x>600)return 'Signal Ridge'
 if(x>400)return 'Sunset Square'
 if(x>200)return 'Lower Smoove'
 if(x>56){
  if(z>29)return 'Jubilee Pier'
  if(x<70&&z<9)return 'Copper Falls'
  if(z< -15)return 'Fossil Ridge'
  if(z>12)return 'Market Row'
  if(x>101)return 'Cedar Springs'
  return 'Copper Falls'
 }
 if(z>31&&x>-30)return 'Saltwhistle Coast'
 if(x<-26&&z>=26)return 'The Boondocks'
 if(x<-24&&z<9&&z>-21)return 'Blackwater Lake'
 if(x<-9&&z<-15)return 'Old Testament Woods'
 if(x>22&&z<-10)return 'Hog Mountain'
 if(x>39&&z<12)return 'Fairgrounds'
 if(x>12&&z>9)return 'Possum City'
 if(z<-14)return 'Lantern Ridge'
 if(x>28)return 'Fairgrounds'
 if(x<-25)return 'Museum Row'
 return 'Smoove Hollow'
}
export const farmplots=[[-39,35],[-36,35],[-39,38],[-36,38]]

export const orchards=[[79,-9],[82,-9],[79,-6],[82,-6]]
