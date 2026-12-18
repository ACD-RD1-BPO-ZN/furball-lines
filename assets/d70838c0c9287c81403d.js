const firstCampaignLevel=1;
const {start,startTutorial,startLab,startIcePreview,move,expireBossMove,preview,arena,legal,resolveRecovery,lesson,guideTarget,readyAttackers,stageNames,stageFor,hasNextStage,labSlots,charm,labRules,labCharacters,labRoster,skillHandOptions,useHandSkill,turnHand,cancelTurn,turnOptions,switchTurn,canRedraw,redrawBlackHand,stageOpenings,pieceVisualRole,minimumStageClearPoints}=(()=>{
 const key=(q,r)=>q+','+r;
 const axes=[c=>c.r,c=>c.q,c=>c.q+c.r];
 const neighbors=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
 function makeArena(radius,monsterSpots){
  const cells=[];
  for(let r=-radius;r<=radius;r++)for(let q=-radius;q<=radius;q++){
   if(Math.abs(q+r)<=radius)cells.push({q,r,k:key(q,r)});
  }
  const map=new Map(cells.map(cell=>[cell.k,cell]));
  const lines=axes.flatMap((axis,i)=>Array.from({length:2*radius+1},(_,n)=>{
   const offset=n-radius;
   return {id:i+':'+offset,members:cells.filter(cell=>axis(cell)===offset)};
  }));
  const targets=monsterSpots.map(([q,r])=>{
   const contacts=new Set(neighbors.map(([dq,dr])=>key(q+dq,r+dr)).filter(k=>map.has(k)));
   if(map.has(key(q,r))||!contacts.size)throw new Error('Monster position must border the board from outside.');
   return {q,r,contacts,lines:lines.filter(line=>line.members.some(cell=>contacts.has(cell.k))).map(line=>line.id)};
  });
  return {cells,map,lines,targets};
 }
 const originalTiles=[[-1,-2],[0,-2],[2,-1],[1,1],[-2,0],[-2,1],[-2,2],[-2,3],[0,2],[-1,3],[1,0],[0,-3],[-1,1],[3,-3]];
 const mirroredTiles=originalTiles.map(([q,r])=>[-q-r,r]);
 mirroredTiles[5]=[1,0];
 const stageRules={
  1:{kind:'minion',biome:'base',scene:'moss'},
  2:{kind:'minion',biome:'base',scene:'moss'},
  3:{kind:'minion',biome:'base',scene:'moss'},
  4:{kind:'minion',biome:'base',scene:'moss'},
  5:{kind:'boss',biome:'base',scene:'moss',bonus:true,skill:'bomb'},
  6:{kind:'minion',biome:'ice',scene:'ice',iceBlock:true},
  7:{kind:'minion',biome:'ice',scene:'ice'},
  8:{kind:'minion',biome:'ice',scene:'ice'},
  9:{kind:'minion',biome:'ice',scene:'ice'},
  10:{kind:'boss',biome:'ice',scene:'ice',bonus:true}
 };
 const tutorialArena=makeArena(2,[[-3,1]]);
 const arenaRight=makeArena(3,[[4,-2]]);
 const stages={
  1:{arena:arenaRight,tiles:originalTiles,hp:[2],name:'草地入口'},
  2:{arena:makeArena(3,[[-2,-2]]),tiles:originalTiles,hp:[2],name:'綠地前哨'},
  3:{arena:makeArena(3,[[4,-2],[-4,2]]),tiles:mirroredTiles,hp:[2,2],name:'鏡面棋陣'},
  4:{arena:makeArena(3,[[4,-2],[-2,4]]),tiles:mirroredTiles,hp:[2,2],name:'基礎前衛'},
  5:{arena:arenaRight,tiles:mirroredTiles,hp:[4],name:'毛線炸彈王'},
  6:{arena:arenaRight,tiles:mirroredTiles,hp:[2],name:'冰宮前哨'}
 };
 const sideFormations=[
  [[-2,-2],[3,1]],[[4,-2],[-4,3]],[[2,2],[-4,1]],
  [[-4,2],[3,1]],[[3,1],[-4,1]],[[-4,3],[4,-2]]
 ];
 const soloFormations=[[[4,-2]],[[-2,-2]],[[2,2]],[[-4,2]],[[3,1]],[[-4,3]]];
 const variedArenas={
  group:sideFormations.map(spots=>makeArena(3,spots)),
  solo:soloFormations.map(spots=>makeArena(3,spots))
 };
 // Each seed has a legal starting placement for all three cards and a recorded win route.
 const verifiedOpenings={
  1:[4268731696,3236436055,2479275490,2017502169,1102282490,422624100,2808206542,2429279951,1696650300,763732587,2106458641,2135872981],
  2:[4268731696,3236436055,2479275490,2017502169,1102282490,422624100,2808206542,2429279951,1696650300,763732587,2106458641,2135872981],
  3:[1100617965,3050817959,1770762768,2349233602,1716888936,604748506,2768854575,978689604,2494454335,694899640,1194689463],
  4:[2813371040,47379839,4110155473,368475435,1750926546,1615105062,1092295340,2302563912,1231721662,4104795397,4064007707,295034377],
  5:[1130953414,2108291728,4245887555,2220340014,3674438002,290326362,1367865898,1789272135,655154664,69773351,3945811316,4194603885],
  6:[127796263,2329550638,4243305306,2103803458,1095624390,2175199985,1158539164,3869761099,1167418518,4158976748,548179821,2818353640]
 };
 const labStage={kind:'boss',biome:'ice',scene:'ice'};
 const stageFor=g=>g.lab?labStage:stageRules[g.level];
 const hasNextStage=g=>!g.icePreview&&Boolean(stages[g.level+1]);
 const stageNames=Object.fromEntries(Object.entries(stages).map(([level,stage])=>[level,stage.name]));
 const labCharacters={
  orange:{name:'橘捲',element:'火',color:'amber',mark:'◆',skill:'轉個彎',action:'rotate'},
  blue:{name:'汶八',element:'水',color:'blue',mark:'●',skill:'咬一口',action:'split'},
  black:{name:'黑喵',element:'水',color:'blue',mark:'●',skill:'換一手',action:'redraw'},
  green:{name:'豆花',element:'森',color:'lime',mark:'▲',skill:'搬移地塊'},
  coral:{name:'雨靴',element:'岩',color:'coral',mark:'■',skill:'消除障礙'},
  wolf:{name:'暮星',element:'影',color:'violet',mark:'✦',skill:'魅惑',action:'charm'},
 };
 const labRules={weakness:'amber',energyMax:3,freezeTurns:2,freezeCells:2,weaknessBonus:1,colorSeed:2506};
 const labRoster=['orange','blue'];
 const labColorPool=[...new Set(Object.values(labCharacters).map(({color})=>color))];
 const labOrigin={q:-2,r:-2};
 const mainGrid=stages[2].arena;
 const adjacent=mainGrid.cells.flatMap(({q,r})=>neighbors.map(([dq,dr])=>{
  const cell={q:q+dq,r:r+dr,k:key(q+dq,r+dr)};
  return [cell.k,cell];
 }));
 const labSlots=Array.from(new Map(adjacent).values()).filter(cell=>!mainGrid.map.has(cell.k));
 const labArenas=new Map(labSlots.map(({q,r,k})=>[k,makeArena(3,[[q,r]])]));
 const arena=g=>{
  if(g.tutorial)return tutorialArena;
  if(g.lab)return labArenas.get(key(g.boss.q,g.boss.r));
  if(g.formation==null)return stages[g.level].arena;
  return variedArenas[stages[g.level].hp.length>1?'group':'solo'][g.formation];
 };
 const lessons=[
  {i:0,q:0,r:-2,piece:[[0,0],[1,0]],color:'blue',name:'藍色雙格方塊'},
  {i:1,q:0,r:1,piece:[[0,0]],color:'lime',name:'綠色單格方塊'},
  {i:2,q:-2,r:0,piece:[[0,0]],color:'amber',name:'橘色單格方塊'},
  {i:3,q:1,r:-1,piece:[[0,0],[0,1],[0,2]],color:'amber',name:'橘色三格方塊'},
  {i:4,q:-2,r:0,piece:[[0,0],[1,0],[2,0],[1,-1]],color:'amber',name:'橘色四格方塊',rotate:true},
 ];
 const lesson=g=>g.tutorial?lessons[g.moves]:undefined;
 const defeatPoints=5,stageVictoryPoints=10,playerMaxHp=5;
 const minimumStageClearPoints=level=>stages[level].hp.length*defeatPoints+stageVictoryPoints;
 const defeatMultiplier=lines=>Math.min(3,Math.max(1,lines));
 const base=[[[0,0]],[[0,0],[1,0]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[1,1],[0,1]]];
const first=[base[2],[[0,0],[0,1]],base[0]];
const rot=([q,r])=>[-r,q+r];
const rotLeft=([q,r])=>[q+r,-q];
const guideTarget=guide=>guide.piece.map(rot).map(([q,r])=>key(q+guide.q,r+guide.r));
const colors=['blue','amber','lime'];
function nextAttack(g,j){
   if(g.tutorial)return 4;
  if(g.attackMode==='fast')return 2;
  if(g.attackMode==='normal')return j===0?4:6;
  g.attackSeeds[j]=(Math.imul(g.attackSeeds[j],1664525)+1013904223)>>>0;
  return 3+Math.floor(g.attackSeeds[j]/2**32*3);
 }
 function readyAttackers(g){
   if(g.status!=='playing'||g.bomb?.pending)return [];
  return g.hp.flatMap((hp,j)=>hp>0&&g.attack[j]===1?[j]:[]);
 }
function openingFormation(seed){return Math.floor(num({seed:(seed^0xfea9576d)>>>0})*6);}
function start(seed=314159,attackMode='normal',level=firstCampaignLevel,score=0,team=['orange'],pairHeartEnabled=false,blockSeed=seed,varied=false,orangePassive=false){
  const {tiles,hp}=stages[level];
  const formation=varied?openingFormation(seed):null;
  const field=arena({level,formation});
  const board=new Map(tiles.map(([q,r],i)=>[key(q,r),colors[i%3]]));
   const g={level,formation,board,playerHp:playerMaxHp,attackMode,attackSeeds:field.targets.map((_,j)=>(seed^Math.imul(j+1,0x8b714c51))>>>0),
   attack:[],hand:first.map((p,i)=>({p,c:colors[i]})),hp:[...hp],moves:0,score,entryScore:score,status:'playing',seed:seed>>>0,hands:1,
   team:[...team],energy:Object.fromEntries(team.map(id=>[id,0])),handRevision:0,skillLog:[],rotationSlot:null};
  if(varied)g.hand=drawBatch(g);
  if(stageFor(g).skill==='bomb')g.bomb={pending:null,seed:(seed^0x42b60bb9)>>>0};
  g.attack=hp.map((_,j)=>nextAttack(g,j));
  if(stageFor(g).iceBlock)placeIceBlock(g,blockSeed);
  if(team.includes('black'))g.blackRedrawSeed=(seed^Math.imul(level,0x6d2b79f5))>>>0;
  if(team.includes('orange')&&(orangePassive||pairHeartEnabled&&team.includes('black'))){
   g.pairHeart={key:null,seed:(seed^Math.imul(level,0xeab5a14d))>>>0};
   spawnPairHeart(g);
  }
  return g;
 }
function startTutorial(){
  const board=new Map([['-1,-1','amber'],['-1,0','blue'],['0,0','lime'],['1,0','amber'],['2,0','blue']]);
  const hand=lessons.map(({piece,color})=>({p:piece,c:color}));
  return {level:1,tutorial:true,board,hand,playerHp:5,hp:[2],attack:[2],moves:0,score:0,status:'playing',
   team:['orange'],energy:{orange:0},handRevision:0,skillLog:[],rotationSlot:null};
 }
function freeze(g){
 g.frozen=Array.from(arena(g).targets[0].contacts).filter(k=>!g.board.has(k)).slice(0,labRules.freezeCells);
 g.iceRounds=g.frozen.length?labRules.freezeTurns:0;
}
function startIcePreview(seed,mode,blockSeed){
 const g=start(seed,mode,6,0,['orange'],false,blockSeed);
 g.icePreview=true;
 return g;
}
function placeIceBlock(g,blockSeed){
 g.frozen=[];
 const {cells,lines,targets}=arena(g);
 const eligible=cells.filter(({k})=>!g.board.has(k)&&k!==g.pairHeart?.key&&targets.every(target=>
  lines.some(line=>target.lines.includes(line.id)&&line.members.every(cell=>cell.k!==k)))
  &&legal({...g,frozen:[k]}));
 if(eligible.length)g.frozen=[eligible[Math.floor(num({seed:blockSeed})*eligible.length)].k];
}
function startLab(team=['orange'],seed=labRules.colorSeed){
 const board=new Map();
 ['blue','blue','lime','blue'].forEach((color,q)=>board.set(key(q,-2),color));
 ['amber','amber','amber','lime','blue'].forEach((color,i)=>board.set(key(i-1,-1),color));
 const state={lab:true,level:5,team:[...team],boss:{...labOrigin},board,playerHp:5,hp:[6],attack:[4],attackMode:'normal',
  moves:0,score:0,hands:0,handRevision:0,energy:Object.fromEntries(team.map(id=>[id,0])),skillLog:[],rotationSlot:null,status:'playing',colorDeck:{seed:seed>>>0}};
 deal(state);
 freeze(state);
 return state;
}
function skillReady(g,id){return g.status==='playing'&&g.energy[id]===labRules.energyMax;}
function spendSkill(g,id){
 g.energy[id]=0;
 g.skillLog.push({id,after:g.moves});
}
function charm(g,id,q,r){
 if(!skillReady(g,id)||labCharacters[id].action!=='charm')return false;
 const to=key(q,r);
 if(!labArenas.has(to)||to===key(g.boss.q,g.boss.r))return false;
 g.boss={q,r};
 spendSkill(g,id);
 return true;
}
function num(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/2**32}
function spawnPairHeart(g){
 const pickup=g.pairHeart;
 if(!pickup||pickup.key!==null)return;
 const cells=arena(g).cells.filter(({k})=>!g.frozen?.includes(k));
 if(cells.length)pickup.key=cells[Math.floor(num(pickup)*cells.length)].k;
}
function drawShape(deck){
 const a=num(deck);
 let p=base[a<.14?0:a<.37?1:a<.59?2:a<.75?3:a<.86?4:a<.94?5:6];
 for(let turns=Math.floor(num(deck)*6);turns;turns--)p=p.map(rot);
 return p;
}
function drawBatch(g){return colors.map(c=>({p:drawShape(g),c}));}
function labBatch(g){
 const deck=g.colorDeck;
 const pick=()=>labColorPool[Math.floor(num(deck)*labColorPool.length)];
 const role=g.team[(g.hands-1)%g.team.length];
 const batchColors=[{c:labCharacters[role].color,visualRole:role},{c:pick()},{c:pick()}];
 for(let i=batchColors.length-1;i>0;i--){
  const j=Math.floor(num(deck)*(i+1));
  [batchColors[i],batchColors[j]]=[batchColors[j],batchColors[i]];
 }
 const shapes=[base[0],base[0],base[g.hands>1&&g.hands%2?1:0]];
 return shapes.map((p,i)=>({p,...batchColors[i]}));
}
function pieceVisualRole(g,piece){
 if(!piece)return;
 if(piece.visualRole&&g.team.includes(piece.visualRole)&&labCharacters[piece.visualRole].color===piece.c)return piece.visualRole;
 const matching=g.team.filter(id=>labCharacters[id].color===piece.c);
 if(matching.length===1)return matching[0];
}
function deal(g){
 g.hands++;
 g.hand=g.lab?labBatch(g):drawBatch(g);
 spawnPairHeart(g);
}
function preview(g,i,q,r,withEnergy=true){
 const guide=lesson(g);
 if(g.tutorial&&(!guide||guide.i!==i||guide.q!==q||guide.r!==r||(guide.rotate&&g.rotationSlot!==i)))return null;
 const {map,lines,targets}=arena(g);
 const piece=g.hand[i];if(!piece)return null;
 const k=piece.p.map(([x,y])=>key(q+x,r+y));
 const frozen=g.frozen??[];
 if(k.some(x=>!map.has(x)||g.board.has(x)||frozen.includes(x)))return null;
 const add=new Set(k);const full=lines.filter(l=>l.members.every(c=>!frozen.includes(c.k)&&(add.has(c.k)||g.board.has(c.k))));
 const hits=g.hp.flatMap((hp,j)=>hp>0&&full.some(l=>targets[j].lines.includes(l.id))?[j]:[]);
 if(guide?.rotate&&!hits.length)return null;
 const usesRotation=g.rotationSlot===i&&g.rotationOriginal&&!sameShape(piece.p,g.rotationOriginal);
 const placement={k,full,hits,hit:hits.length>0,usesRotation:Boolean(usesRotation)};
 if(withEnergy&&full.length)Object.assign(placement,lineEnergy(g,full,add,piece.c,targets[0],usesRotation?'orange':undefined));
 return placement;
}
function lineEnergy(g,lines,placed,placedColor,target,spentId){
 const awards=[], grants=[], energy=Object.fromEntries(g.team.map(id=>[id,0]));
 const fire=g.lab&&g.team.some(id=>labCharacters[id].color===labRules.weakness);
 let weak=false;
 for(const line of lines){
  const counts=new Map();
  for(const {k} of line.members){
   const color=placed.has(k)?placedColor:g.board.get(k);
   counts.set(color,(counts.get(color)??0)+1);
  }
  let winner, highest=0;
  for(const id of g.team){
   const color=labCharacters[id].color, count=counts.get(color)??0;
   if(count>highest||(count&&count===highest&&color===placedColor)){
    highest=count;
    winner=id;
   }
  }
  if(winner){
   awards.push({line:line.id,id:winner});
   const slot=(winner===spentId?0:g.energy[winner])+energy[winner];
   if(slot<labRules.energyMax){
    energy[winner]++;
    const color=labCharacters[winner].color;
    const sources=line.members.filter(({k})=>(placed.has(k)?placedColor:g.board.get(k))===color);
    grants.push({line:line.id,id:winner,slot,source:sources[Math.floor(sources.length/2)]});
   }
  }
  if(fire&&counts.has(labRules.weakness)&&target.lines.includes(line.id))weak=true;
 }
 return {awards,grants,energy,weak};
}
function legal(g){const {cells}=arena(g);return g.hand.some((x,i)=>x&&cells.some(c=>preview(g,i,c.q,c.r)))}
function canonical(points){
 const order=[...points].sort(([q,r],[x,y])=>q-x||r-y);
 const [x,y]=order[0];
 return order.map(([q,r])=>[q-x,r-y]);
}
function sameShape(a,b){
 return JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
}
function splitShape(points){
 if(points.length<2)return null;
 // Choose the first cell whose removal leaves the other fragment connected.
 for(const [i,point] of points.entries()){
  const remaining=points.filter((_,j)=>i!==j);
  const seen=new Set([key(...remaining[0])]), queue=[remaining[0]];
  for(const [q,r] of queue)for(const [dx,dy] of neighbors){
   const neighbor=remaining.find(([x,y])=>x===q+dx&&y===r+dy);
   if(neighbor&&!seen.has(key(...neighbor))){seen.add(key(...neighbor));queue.push(neighbor);}
  }
  if(seen.size===remaining.length)return [canonical([point]),canonical(remaining)];
 }
 return null;
}
function rotatedHand(hand,i,direction){
 const next=[...hand];
 next[i]={...hand[i],p:hand[i].p.map(direction<0?rotLeft:rot)};
 return next;
}
function changedHand(g,id,i){
 const piece=g.hand[i], skill=labCharacters[id].action;
 if(!piece||g.rotationSlot===i&&skill!=='rotate')return null;
 if(skill==='rotate'){
  if(g.rotationSlot!=null||((g.lab||g.tutorial)&&piece.c!==labCharacters[id].color))return null;
  const next=rotatedHand(g.hand,i,1);
  return sameShape(piece.p,next[i].p)?null:next;
 }
 const shapes=skill==='split'?splitShape(piece.p):null;
 if(!shapes)return null;
 const hand=[...g.hand];
 hand[i]={...piece,p:shapes[0]};
 if(shapes.length>1)hand.push({...piece,p:shapes[1]});
 return hand;
}
function skillHandOptions(g,id){
 if(!skillReady(g,id))return [];
 if(g.tutorial){
  const guide=lesson(g);
  return guide?.rotate&&changedHand(g,id,guide.i)?[guide.i]:[];
 }
 return g.hand.map((_,i)=>i).filter(i=>changedHand(g,id,i));
}
function canRescueByTurning(g,i){
 let hand=g.hand;
 for(let turns=1;turns<6;turns++){
  hand=rotatedHand(hand,i,1);
  if(legal({...g,hand,rotationSlot:i}))return true;
 }
 return false;
}
function canRescue(g){
 if(g.rotationSlot!=null){
  if(canRescueByTurning(g,g.rotationSlot))return true;
  g={...g,hand:restoreTurnHand(g),rotationSlot:null,rotationOriginal:null};
  if(legal(g))return true;
 }
 if(g.team.some(id=>skillHandOptions(g,id).some(i=>labCharacters[id].action==='rotate'
  ?canRescueByTurning(g,i):legal({...g,hand:changedHand(g,id,i)}))))return true;
 if(!canRedraw(g))return false;
 const {hand}=blackRedraw(g);
 return legal({...g,hand})||canRescue({...g,hand,energy:{...g.energy,black:0}});
}
function useHandSkill(g,id,i){
 if(!skillHandOptions(g,id).includes(i))return false;
 if(labCharacters[id].action==='rotate'){
  g.rotationSlot=i;
  g.rotationOriginal=g.hand[i].p;
 }else{
  g.hand=changedHand(g,id,i);g.handRevision++;
  spendSkill(g,id);
 }
 if(!g.tutorial)resolveNoFit(g);
 return true;
}
function canRedraw(g){
 return g.team.includes('black')&&g.rotationSlot==null&&skillReady(g,'black')&&g.hand.some(Boolean);
}
function blackRedraw(g){
 const deck={seed:g.blackRedrawSeed??(g.seed^0x6d2b79f5)>>>0};
 const hand=g.hand.map(piece=>piece&&{...piece,p:drawShape(deck)});
 return {hand,seed:deck.seed};
}
function redrawBlackHand(g){
 if(!canRedraw(g))return false;
 const {hand,seed}=blackRedraw(g);
 g.hand=hand;
 g.blackRedrawSeed=seed;
 g.handRevision++;
 spendSkill(g,'black');
 resolveNoFit(g);
 return true;
}
function turnHand(g,i,direction){
 if(g.status!=='playing'||g.rotationSlot!==i||!g.hand[i]||Math.abs(direction)!==1)return false;
 g.hand=rotatedHand(g.hand,i,direction);
 g.handRevision++;
 return true;
}
function restoreTurnHand(g){
 const hand=[...g.hand], i=g.rotationSlot;
 hand[i]={...hand[i],p:g.rotationOriginal};
 return hand;
}
function turnOptions(g){
 if(g.rotationSlot==null)return skillHandOptions(g,'orange');
 const beforeTurn={...g,hand:restoreTurnHand(g),rotationSlot:null,rotationOriginal:null};
 return skillHandOptions(beforeTurn,'orange');
}
function switchTurn(g,i){
 if(g.rotationSlot==null||g.rotationSlot===i||!turnOptions(g).includes(i))return false;
 g.hand=restoreTurnHand(g);
 g.rotationSlot=i;
 g.rotationOriginal=g.hand[i].p;
 g.handRevision++;
 return true;
}
function cancelTurn(g){
 if(g.rotationSlot==null)return false;
 g.hand=restoreTurnHand(g);
 g.handRevision++;
 g.rotationSlot=null;
 g.rotationOriginal=null;
 return true;
}
function recoveryHand(g){
 const cost=g.hand.filter(Boolean).length;
 if(g.tutorial||g.lab||g.icePreview||g.recoveryDisabled||g.recoveryUsed||!cost||g.playerHp<=cost)return null;
 if(!arena(g).cells.some(({k})=>!g.board.has(k)&&!g.frozen?.includes(k)))return null;
 const deck={seed:g.seed},hand=drawBatch(deck);
 if(!legal({...g,hand,rotationSlot:null,rotationOriginal:null})){
  const slot=Math.floor(num(deck)*hand.length);
  hand[slot]={...hand[slot],p:base[0]};
 }
 return {cost,hand,seed:deck.seed};
}
function resolveNoFit(g){
 if(g.status!=='playing'||legal(g))return false;
 if(canRescue(g))return true;
 g.pendingRecovery=recoveryHand(g);
 g.status=g.pendingRecovery?'recovery':'lost';
 if(!g.pendingRecovery)g.lossReason='no-fit';
 return false;
}
function placeBlackRefillTile(g){
 const deck=g.blackRefillDeck;
 if(!deck)return;
 const {cells,lines}=arena(g);
 const frozen=g.frozen??[];
 const candidates=cells.filter(({k})=>!g.board.has(k)&&!frozen.includes(k)&&k!==g.pairHeart?.key);
 const gaps=new Set(lines.flatMap(line=>{
  if(line.members.some(cell=>frozen.includes(cell.k)))return [];
  const empty=line.members.filter(cell=>!g.board.has(cell.k));
  return empty.length===1?[empty[0].k]:[];
 }));
 const color=labCharacters.black.color;
 while(candidates.length){
  const [cell]=candidates.splice(Math.floor(num(deck)*candidates.length),1);
  if(gaps.has(cell.k))continue;
  g.board.set(cell.k,color);
  // The free block must leave a legal move for the freshly dealt hand.
  if(legal(g)){
   (g.boardVisualRoles??=new Map()).set(cell.k,'black');
   return cell;
  }
  g.board.delete(cell.k);
 }
}
function refillOrResolve(g,v){
 if(g.status!=='playing')return;
 if(g.hand.every(h=>!h)){
  deal(g);
  v.blackRefillTile=placeBlackRefillTile(g);
 }
 v.rescue=resolveNoFit(g);
}
function resolveRecovery(g,exchange){
 if(g.status!=='recovery'||!g.pendingRecovery)return false;
 const {cost,hand,seed}=g.pendingRecovery;
 g.pendingRecovery=null;
 if(!exchange){
  g.status='lost';
  g.lossReason='no-fit';
  return true;
 }
 g.playerHp-=cost;
 g.hand=hand;
 g.seed=seed;
 g.hands++;
 g.handRevision++;
 g.rotationSlot=null;
 g.rotationOriginal=null;
 g.recoveryUsed=true;
 g.status='playing';
 spawnPairHeart(g);
 return true;
}
// Group by the material actually painted on the board, including shared role palettes.
function bombTileColor(g,k){
 const color=g.board.get(k);
 return color ? roleTileMaterial(g.boardVisualRoles?.get(k))??color : undefined;
}
function chooseBombArea(g,attacker){
 const {map}=arena(g);
 const available=new Map([...g.board.keys()].filter(k=>map.has(k)&&!g.frozen?.includes(k))
  .map(k=>[k,bombTileColor(g,k)]));
 const groups=[];
 for(const [k,color] of available){
  const group=[map.get(k)];
  available.delete(k);
  for(const {q,r} of group){
   for(const [dq,dr] of neighbors){
    const next=key(q+dq,r+dr);
    if(available.get(next)!==color)continue;
    available.delete(next);
    group.push(map.get(next));
   }
  }
  groups.push({cells:group,color});
 }
 if(!groups.length)return;
 const {cells,color}=groups[Math.floor(num(g.bomb)*groups.length)];
 const center=cells.reduce(({q,r},cell)=>({q:q+cell.q/cells.length,r:r+cell.r/cells.length}),{q:0,r:0});
 const distance=cell=>{
  const q=cell.q-center.q,r=cell.r-center.r;
  return q*q+q*r+r*r;
 };
 const turns=2+Math.floor(num(g.bomb)*2);
 return {cells,color,center:cells.reduce((a,b)=>distance(a)<=distance(b)?a:b),attacker,turns};
}
function detonateBomb(g,pending){
 const cells=[];
 for(const cell of pending.cells){
  const {k}=cell;
  if(bombTileColor(g,k)!==pending.color||g.frozen?.includes(k))continue;
  cells.push({...cell,color:g.board.get(k),visualRole:g.boardVisualRoles?.get(k)});
  g.board.delete(k);
  g.boardVisualRoles?.delete(k);
 }
 return {...pending,cells};
}
function tickEnemyAttacks(g,v){
 v.attackers=[];
 const pending=g.bomb?.pending;
 if(pending){
  if(g.hp[pending.attacker]<=0)g.bomb.pending=null;
  else if(--pending.turns===0){
   g.bomb.pending=null;
   v.bomb=detonateBomb(g,pending);
   v.attackers.push(pending.attacker);
  }
 }
 const ready=g.hp.flatMap((hp,j)=>hp>0&&--g.attack[j]===0?[j]:[]);
 if(ready.length){
  const [lead,...reserve]=ready;
  for(const j of reserve)g.attack[j]=1;
  if(g.bomb?.pending||v.bomb)g.attack[lead]=1;
  else{
   g.attack[lead]=nextAttack(g,lead);
   const target=g.bomb&&chooseBombArea(g,lead);
   if(target)g.bomb.pending=v.bombPlaced=target;
   else v.attackers.push(lead);
  }
 }
 v.playerDamage=Math.min(g.playerHp,v.attackers.length);
 g.playerHp-=v.playerDamage;
}
function expireBossMove(g){
 if(!g.bomb||g.status!=='playing')return;
 const result={full:[],hits:[]};
 tickEnemyAttacks(g,result);
 if(g.playerHp===0){g.status='lost';g.lossReason='hp';}
 return result;
}
function move(g,i,q,r){
 if(g.status!=='playing')return;
 const v=preview(g,i,q,r);if(!v)return;
 const visualRole=pieceVisualRole(g,g.hand[i]);
 for(const k of v.k){
  g.board.set(k,g.hand[i].c);
  if(visualRole)(g.boardVisualRoles??=new Map()).set(k,visualRole);
 }
 g.hand[i]=null;g.moves++;
 if(v.usesRotation)spendSkill(g,'orange');
 if(g.rotationSlot===i){
  g.rotationSlot=null;
  g.rotationOriginal=null;
 }
 // A tile at the junction of two lines is removed and animated once.
 const removed=new Map(v.full.flatMap(line=>line.members.map(cell=>[cell.k,cell])));
 v.removed=Array.from(removed.values(),cell=>({...cell,color:g.board.get(cell.k),visualRole:g.boardVisualRoles?.get(cell.k)}));
 for(const cell of removed.values()){
  g.board.delete(cell.k);
  g.boardVisualRoles?.delete(cell.k);
 }
 if(g.pairHeart&&removed.has(g.pairHeart.key)){
  g.pairHeart.key=null;
  g.playerHp=Math.min(playerMaxHp,g.playerHp+1);
 }
 v.points=0;
 for(const id of g.team)g.energy[id]+=v.energy?.[id]??0;
 if(g.lab){
   v.weak=Boolean(v.hit&&v.weak);
  v.damage=v.hit?1+(v.weak?labRules.weaknessBonus:0):0;
  g.hp[0]=Math.max(0,g.hp[0]-v.damage);
 }else{
  const {targets}=arena(g);
  for(const j of v.hits){
   const damage=g.tutorial?1:v.full.filter(line=>targets[j].lines.includes(line.id)).length;
   g.hp[j]=Math.max(0,g.hp[j]-damage);
  }
 }
 tickEnemyAttacks(g,v);
 if(g.lab){
  if(v.attackers.length)freeze(g);
  else if(g.iceRounds>0&&--g.iceRounds===0){g.frozen=[];v.thaw=true;}
  if(g.playerHp===0){g.status='lost';g.lossReason='hp';}
  else if(g.hp[0]===0)g.status='won';
  refillOrResolve(g,v);
  return v;
 }
  if(g.tutorial){
   if(g.moves===lessons.length&&g.hp[0]===0){
    g.status='won';
    v.points=defeatPoints*defeatMultiplier(v.full.length);
    g.score+=v.points;
   }
  return v;
 }
 // Only monsters alive at the start of this placement can appear in v.hits.
 v.points=defeatPoints*defeatMultiplier(v.full.length)*v.hits.filter(j=>g.hp[j]===0).length;
 if(g.playerHp===0){g.status='lost';g.lossReason='hp';}
 else if(v.hit&&g.hp.every(hp=>hp===0)){
  g.status='won';v.points+=stageVictoryPoints;
 }
 g.score+=v.points;
 refillOrResolve(g,v);
 return v;
}

const stageOpenings=Object.fromEntries(Object.entries(verifiedOpenings).map(([level,choices])=>[level,choices.map(seed=>({
 seed,formation:openingFormation(seed),shapes:drawBatch({seed}).map(({p})=>{
  const minQ=Math.min(...p.map(([q])=>q)),minR=Math.min(...p.map(([,r])=>r));
  return p.map(([q,r])=>key(q-minQ,r-minR)).sort().join('/');
 }).join(';')
}))]));
return {start,startTutorial,startLab,startIcePreview,move,expireBossMove,preview,arena,legal,resolveRecovery,lesson,guideTarget,readyAttackers,stageNames,stageFor,hasNextStage,labSlots,charm,labRules,labCharacters,labRoster,skillHandOptions,useHandSkill,turnHand,cancelTurn,turnOptions,switchTurn,canRedraw,redrawBlackHand,stageOpenings,pieceVisualRole,minimumStageClearPoints};
})();
const $=id=>document.getElementById(id), svg=$('board'); let seed=314159,mode='normal',g=start(seed,mode),selected=-1,hover=null,drag=null;
const uiV15=JSON.parse($('shared-ui-v15').textContent);
let struck=[],rogue=[],streak=0,last='',feedbackTimer,finishTimer,charmStep='',skillOwner;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let adOn=false, first=true;
const floater=$('float'), surface=$('game');
for(const dialog of document.querySelectorAll('dialog')){
 const brand=$('screen-brand').cloneNode(true);
 brand.removeAttribute('id');
 dialog.append(brand);
}
const fabricArt=JSON.parse($('fabric-art').textContent);
const atlas=fabricArt.atlas;
const coverAtlas=fabricArt.cover;
const sceneAtlas=fabricArt.scenes;
const cabinArt=JSON.parse($('cabin-art-data').textContent);
const cabinV4=JSON.parse($('cabin-v4-data').textContent);
const roleSkin=JSON.parse($('role-palette-data').textContent);
const portraitTrim=JSON.parse($('round-portrait-trim').textContent);
const shopVisuals=JSON.parse($('shop-item-visuals').textContent);
const rolePaletteKey=id=>roleSkin.roles[({blue:'wenba',green:'douhua',coral:'rainboot',wolf:'dusk',star:'dusk'})[id]??id];
const rolePalette=id=>roleSkin.palettes[rolePaletteKey(id)];
function roleTileMaterial(id){
 const key=rolePaletteKey(id);
 if(key)return roleSkin.palettes[key].originalTile??'role-'+key;
}
function clothColorFilter(key,{base,seam}){
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 // Grade the original fabric by luminance so the weave, seams, relief and alpha stay intact.
 const face=rgb(base),thread=rgb(seam);
 const transfer='RGB'.split('').map((channel,i)=>{
  const c=face[i],s=thread[i],shade=[.07,.12,.19,.30,.40,.50,.62,.73,.81,.88,.94,1.07];
  const values=[...shade.map(gain=>Math.min(1,c*gain)),Math.max(Math.min(1,c*1.07),c*.77+s*.23),
   c*.57+s*.43,c*.28+s*.72,s,1];
  return `<feFunc${channel} type="table" tableValues="${values.map(n=>n.toFixed(4)).join(' ')}"/>`;
 }).join('');
 return `<filter id="cloth-color-${key}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
  <feColorMatrix type="saturate" values="0"/><feComponentTransfer>${transfer}</feComponentTransfer>
 </filter>`;
}
function roleTileIcon(id,attrs=''){
 return `<svg ${attrs} viewBox="-27 -29 54 58" aria-hidden="true"><use href="#fabric-${roleTileMaterial(id)}"/></svg>`;
}
const cabinSkin=cabinV4.skin;
$('tutorial-arrow').src=cabinV4.roster.tutorial_stitch_arrow;
$('cabin-guide-arrow').src=$('tutorial-arrow').src;
$('cabin-meow').src=cabinV4.extras.meow;
$('redraw-banner').querySelector('img').src=cabinV4.extras.rerollBanner;
$('skill-tip-icon').src=cabinV4.extras.rerollIcon;
const previewParams=new URLSearchParams(location.search);
const shopPreview=previewParams.get('shopPreview')==='1'&&!previewParams.has('icePreview')&&!previewParams.has('mechanics')&&!previewParams.has('blackCatPreview');
const devWallet=location.protocol==='file:'&&shopPreview&&previewParams.get('devWallet')==='1';
const cabinDecor=JSON.parse($('cabin-decor-assets').textContent);
const lobbyAtlas=JSON.parse($('lobby-ui-1216-data').textContent);
const lobbySupplement=JSON.parse($('lobby-ui-supplement').textContent);
const approvedArt=JSON.parse($('approved-profile-battle').textContent);
const orangeArt=JSON.parse($('approved-orange-art').textContent);
const youngOrangePortrait="./assets/cbe3734a85246842e800.webp";
for(const [layer,src] of Object.entries(approvedArt.battle))surface.style.setProperty('--approved-green-'+layer,`url(${src})`);
function lobbyIcon(key,className='lobby-atlas-icon'){
 const {x,y,w,h}=lobbyAtlas.frames[key];
 return `<svg class="${className}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden" aria-hidden="true" focusable="false"><use href="#lobby-atlas-source"/></svg>`;
}
const bomberArt=JSON.parse($('boss-bomber-art').textContent);
$('boss-entry-portrait').src=bomberArt.body.src;
const icePreview=previewParams.get('icePreview')==='1';
const cabinPairPreview=previewParams.get('lobbyPair')==='1';
const blackCatPreview=previewParams.get('blackCatPreview')==='1';
const pairHeartPreview=blackCatPreview&&previewParams.get('pairHeart')==='1';
const pairHeartSolo=previewParams.get('pairTeam')==='solo';
// The packaged test edition exposes the settings toggle at web and app entry points.
const mobileTestBuild=true;
const developerToolsAvailable=(location.protocol==='file:'||mobileTestBuild)&&
 ![shopPreview,icePreview,blackCatPreview,cabinPairPreview].some(Boolean)&&
 !previewParams.has('mechanics')&&!previewParams.has('fixedDemo')&&!previewParams.has('wearPreview');
const developerModeKey='furball-developer-mode';
const developerReturnKey='furball-developer-return';
let developerMode=false,developerReturn='';
if(developerToolsAvailable)try{
 developerMode=sessionStorage.getItem(developerModeKey)==='1';
 developerReturn=sessionStorage.getItem(developerReturnKey)||'';
 sessionStorage.removeItem(developerReturnKey);
}catch{}
const saveKey=key=>developerMode?'dev:'+key:key;
const cabinProgressKey=saveKey('furball-cabin-progress-v01');
const firstWinKey=saveKey('furball-first-win');
const blackCatCost=8;
const bossYarnReward=500,bossRewardLevel=5;
function bossYarnRewardState(){
 const saved=cabinProgress.bossYarnReward;
 if(saved==='claimed'||saved==='ready')return saved;
 const highest=cabinProgress.highestCleared;
 // A completed tutorial does not identify a payment or a Boss victory.
 if(cabinProgress.featureGuide==='boss-won'||(Number.isSafeInteger(highest)&&highest>=bossRewardLevel))return 'ready';
 return 'locked';
}
let cabinProgress={phase:'locked',firstReturn:false,formalReturnPending:false,tutorialClaimed:false,subsidized:false,blackOwned:false,yarn:0,team:null,shopUnlocked:false,shopUnlockPending:false,shop:null,petGrowth:{}};
function restoreCabinOnboarding(){
 const {phase,shopUnlocked,shopUnlockPending,blackOwned,subsidized,team}=cabinProgress;
 cabinProgress.firstReturn=Boolean(cabinProgress.firstReturn||subsidized||blackOwned||shopUnlocked||shopUnlockPending||
  ['codex','team','depart','done'].includes(phase));
 if(!cabinProgress.firstReturn)cabinProgress.phase='locked';
 else if(phase==='done'||shopUnlocked||shopUnlockPending)cabinProgress.phase='done';
 else if(blackOwned&&Array.isArray(team)&&team.includes('orange')&&team.includes('black'))cabinProgress.phase='depart';
 else cabinProgress.phase=blackOwned?'team':'codex';
 if(shopUnlocked&&!cabinProgress.featureGuide)cabinProgress.featureGuide=cabinProgress.rankHintSeen?'done':'shop';
}
if(!blackCatPreview&&!shopPreview)try{
 const saved=JSON.parse(localStorage.getItem(cabinProgressKey));
 if(saved&&Number.isFinite(saved.yarn)&&saved.yarn>=0){
  cabinProgress={...cabinProgress,...saved};
  restoreCabinOnboarding();
 }
}catch{}
function saveCabinProgress(){
 if(shopPreview||blackCatPreview||g.icePreview||g.lab)return;
 cabinProgress.yarn=cabinYarn;
 cabinProgress.tutorialClaimed=tutorialYarnClaimed;
 try{localStorage.setItem(cabinProgressKey,JSON.stringify(cabinProgress));return true;}
 catch{return false;}
}
function refreshCabinProgress(){
 if(shopPreview||blackCatPreview||icePreview||g.lab)return;
 try{
  const latest=JSON.parse(localStorage.getItem(cabinProgressKey));
  if(latest&&Number.isFinite(latest.yarn)){
   cabinYarn=latest.yarn;
   cabinProgress={...cabinProgress,...latest};
   tutorialYarnClaimed=Boolean(cabinProgress.tutorialClaimed);
   restoreCabinOnboarding();
  }
 }catch{}
}
const cabinPoseKey=saveKey('furball-cabin-pose-v04');
let cabinPose='sleep',cabinRun,departureBusy=false;
function withCabinProgress(action){
 return navigator.locks?.request?navigator.locks.request(cabinProgressKey,action):Promise.resolve().then(action);
}
function commitCabinProgress(patch,yarn=cabinYarn,tutorial=tutorialYarnClaimed){
 const previous=cabinProgress,previousYarn=cabinYarn,previousTutorial=tutorialYarnClaimed;
 cabinProgress={...cabinProgress,...patch};
 cabinYarn=yarn;
 tutorialYarnClaimed=tutorial;
 if(saveCabinProgress())return true;
 cabinProgress=previous;
 cabinYarn=previousYarn;
 tutorialYarnClaimed=previousTutorial;
 return false;
}
try{if(sessionStorage.getItem(cabinPoseKey)==='blink')cabinPose='blink';}catch{}
const cabinControls=$('cabin'),cabinUI=cabinDecor.ui;
for(const [name,source] of [['gear',cabinSkin.settings_gear],['hanger',cabinUI.hanger],['depart-skin',cabinUI.depart],['secondary',cabinUI.secondary]]){
 cabinControls.style.setProperty('--cabin-'+name,`url(${source})`);
}
for(const icon of cabinControls.querySelectorAll('[data-cabin-icon]')){
 const key=icon.dataset.cabinIcon;
 const resource={can_paw:uiV15.icon_energy_paw_can,yarn_skein:uiV15.icon_yarn_currency}[key]??cabinUI[key]??cabinSkin[key];
 icon.style.setProperty('--cabin-icon',`url(${resource})`);
}
surface.style.setProperty('--tutorial-art',`url(${cabinArt.tutorial})`);
function mountCabin(){
 const {layout,fx,assets}=cabinArt;
 const cabin=$('cabin-scene'), [width,height]=layout.reference_size;
 const decorScale=cabinDecor?`scale(${width/cabinDecor.referenceSize[0]} ${height/cabinDecor.referenceSize[1]})`:'';
 const {fire,lantern,hearth_glow:hearth}=fx;
 const [fw,fh]=fire.frame_size, [fireW,fireH]=fire.draw_size, [pivotX,pivotY]=fire.pivot;
 const [anchorX,anchorY]=fire.anchor, [maskX,maskY,maskW,maskH]=fire.hearth_mask.rect;
 const image=(href,[x,y,w,h],attrs='')=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${href}" preserveAspectRatio="none" ${attrs}/>`;
 const fireFrames=Array.from({length:fire.count},(_,i)=>
  `${i*100/fire.count}%{transform:translate(${-(i%4)*fw}px,${-Math.floor(i/4)*fh}px)}`).join('');
 const snow=Array.from({length:20},(_,i)=>
  `<circle class="cabin-flake" cx="${574+(i*47)%224}" cy="196" r="${[1.5,2.05,2.6][i%3]}" opacity="${[.58,.74,.9][i%3]}"
   style="--snow-time:${3.6+i%6*.53}s;--snow-delay:${-.42-i*.47}s"/>`).join('');
 cabin.setAttribute('viewBox',`0 0 ${width} ${height}`);
 cabin.style.setProperty('--fire-cycle',fire.count/fire.fps+'s');
 cabin.innerHTML=`
  <defs>
   <style>@keyframes cabin-fire-frames{${fireFrames}}</style>
   <filter id="cabin-unlit-color" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feComponentTransfer>
     <feFuncR type="linear" slope=".974"/>
     <feFuncG type="linear" slope=".994" intercept=".008"/>
     <feFuncB type="linear" slope="1.014" intercept=".025"/>
    </feComponentTransfer>
   </filter>
   <mask id="cabin-hearth-clip" maskUnits="userSpaceOnUse" x="${maskX}" y="${maskY}" width="${maskW}" height="${maskH}" mask-type="luminance">
    ${image(assets.hearthMask,fire.hearth_mask.rect)}
   </mask>
   <clipPath id="cabin-window-clip">${layout.snow.glazing_mask_paths.map(d=>`<path d="${d}"/>`).join('')}</clipPath>
   ${image(assets.hearthGlow,[0,0,384,320],'id="cabin-glow-texture"')}
  </defs>
  ${image(cabinDecor.base,[0,0,width,height],'id="cabin-background-art"')}
  <g id="cabin-snow-fx" clip-path="url(#cabin-window-clip)">${snow}</g>
  <g id="cabin-shop-decor" transform="${decorScale}" pointer-events="none"></g>
  <g id="cabin-flame-art" mask="url(#cabin-hearth-clip)">
   <svg x="${anchorX-pivotX*fireW/fw}" y="${anchorY-pivotY*fireH/fh}" width="${fireW}" height="${fireH}" viewBox="0 0 ${fw} ${fh}" overflow="hidden">
    ${image(assets.fire,[0,0,4*fw,Math.ceil(fire.count/4)*fh],'class="cabin-fire-sheet"')}
   </svg>
  </g>
  <g id="cabin-seat-guides" hidden></g>
  <g id="cabin-pets"></g>
  <g class="cabin-lantern-light" pointer-events="none" style="--light-strength:${lantern.opacity}">
   ${image(assets.lanternGlow,lantern.rect)}
   <use href="#cabin-glow-texture" transform="translate(34 311) scale(.75 .65)" opacity=".46"/>
  </g>
  <g class="cabin-hearth-light" pointer-events="none" style="--light-strength:${hearth.opacity}">
   <use href="#cabin-glow-texture" transform="translate(${hearth.rect[0]} ${hearth.rect[1]}) scale(${hearth.rect[2]/384} ${hearth.rect[3]/320})"/>
   <use href="#cabin-glow-texture" transform="translate(12 505) scale(.98 .92)" opacity=".7"/>
   <use href="#cabin-glow-texture" transform="translate(239 471) scale(.62 .65)" opacity=".68"/>
   <use href="#cabin-glow-texture" transform="translate(49 628) scale(.69 .68)" opacity=".59"/>
   <use href="#cabin-glow-texture" transform="translate(55 557) scale(1.25 .58)" opacity=".60"/>
  </g>`;
}
mountCabin();
const cabinPetSeats=[
 {id:'orange',name:shopPreview?'橘喵':labCharacters.orange.name,width:cabinArt.layout.pets.orange.display_width},
 {id:'black',name:'黑喵',width:330},
 {id:'blue',name:'汶八',width:330}
];
const [cabinWidth]=cabinArt.layout.reference_size;
const [rugCenter,rugFloor]=cabinArt.layout.pets.extra_seats[0];
const rugSpacing=cabinWidth*.235;
const cabinSlots=[cabinArt.layout.pets.orange.anchor,cabinArt.layout.pets.extra_seats[1],
 [rugCenter,rugFloor],[rugCenter-rugSpacing,rugFloor],[rugCenter+rugSpacing,rugFloor]];
const cabinPetFacesLeft=slot=>slot===1||slot===4;
const cabinSeatsKey=shopPreview?'furball-shop-seats-preview':saveKey('furball-cabin-seats-v01');
let cabinPositions={orange:0,black:1,blue:2},cabinDrag,cabinVoiceTimer;
try{
 const saved=JSON.parse(sessionStorage.getItem(cabinSeatsKey));
 const used=new Set();
 for(const id of Object.keys(cabinPositions)){
  const slot=saved?.[id];
  cabinPositions[id]=Number.isInteger(slot)&&cabinSlots[slot]&&!used.has(slot)?slot:cabinSlots.findIndex((_,i)=>!used.has(i));
  used.add(cabinPositions[id]);
 }
}catch{}
function cabinSeatLocations(inverse){
 const depart=$('cabin-depart').getBoundingClientRect();
 if(!inverse||!depart.height)return cabinSlots;
 const maxY=new DOMPoint(0,depart.top-12).matrixTransform(inverse).y;
 return cabinSlots.map(([x,y],index)=>[x,index<2?y:Math.min(maxY,y)]);
}
function positionCabinPet(pet,x,y,facingLeft){
 pet.setAttribute('transform',`translate(${x} ${y})`);
 const facing=facingLeft?'scale(-1 1)':'';
 if(pet.firstElementChild.getAttribute('transform')!==facing)pet.firstElementChild.setAttribute('transform',facing);
}
function clearCabinVoice(){
 clearTimeout(cabinVoiceTimer);
 const voice=$('cabin-pet-voice');
 voice.textContent='';
 delete voice.dataset.pet;
 $('cabin-meow').hidden=true;
}
function greetCabinPet(id){
 if($('cabin').hidden)return;
 const voice=$('cabin-pet-voice');
 clearTimeout(cabinVoiceTimer);
 voice.dataset.pet=id;
 voice.textContent='喵';
 $('cabin-meow').hidden=false;
 positionCabinPetHits();
 cabinVoiceTimer=setTimeout(clearCabinVoice,900);
}
function positionCabinPetHits(){
 if($('cabin').hidden)return;
 invalidateCabinDragGeometry();
 const hits=$('cabin-pet-hits'),matrix=$('cabin-scene').getScreenCTM(),box=hits.getBoundingClientRect();
 if(!matrix)return;
 const locations=cabinSeatLocations(matrix.inverse());
 for(const button of hits.children){
  const {id,width}=cabinPetSeats.find(seat=>seat.id===button.dataset.pet);
  const slot=cabinPositions[id],[x,y]=locations[slot];
  if(!cabinDrag?.moved||cabinDrag.pet!==id){
   positionCabinPet($('cabin-pets').querySelector(`[data-pet="${id}"]`),x,y,cabinPetFacesLeft(slot));
  }
  const {w,h,anchor:[,ay]}=cabinPetFrame(id);
  const factor=width/w;
  const hitWidth=slot<2?width:Math.min(width,rugSpacing);
  const topLeft=new DOMPoint(x-hitWidth/2,y-ay*factor*(slot<2?1:.57)).matrixTransform(matrix);
  Object.assign(button.style,{left:`${topLeft.x-box.x}px`,top:`${topLeft.y-box.y}px`,
   width:`${hitWidth*matrix.a}px`,height:`${h*factor*matrix.d*(slot<2?1:.57)}px`});
  if($('cabin-pet-voice').dataset.pet===id){
   const mouth=new DOMPoint(x,y-ay*factor*.5).matrixTransform(matrix);
   Object.assign($('cabin-meow').style,{left:`${mouth.x-box.x}px`,top:`${mouth.y-box.y+4}px`});
  }
 }
}
new ResizeObserver(positionCabinPetHits).observe($('cabin-scene'));
new ResizeObserver(positionCabinPetHits).observe($('cabin-depart'));
function readCabinDragGeometry(drag){
 const scene=$('cabin-scene'),matrix=scene.getScreenCTM();
 if(!matrix)return null;
 const inverse=matrix.inverse(),locations=cabinSeatLocations(inverse);
 const start=new DOMPoint(drag.x,drag.y).matrixTransform(inverse);
 return {inverse,locations,start,anchor:locations[cabinPositions[drag.pet]],bounds:scene.getBoundingClientRect()};
}
function cabinDragPoint(pointer,{inverse,start,anchor}){
 const point=new DOMPoint(pointer.clientX,pointer.clientY).matrixTransform(inverse);
 return [anchor[0]+point.x-start.x,anchor[1]+point.y-start.y];
}
function cabinDropSlot(pointer,[x,y],{bounds,locations}){
 if(pointer.clientX<bounds.left||pointer.clientX>bounds.right||pointer.clientY<bounds.top||pointer.clientY>bounds.bottom)return -1;
 return locations.findIndex(([sx,sy],slot)=>{
  const radius=slot<2?108:Math.min(108,rugSpacing/2);
  return ((x-sx)/radius)**2+((y-sy)/72)**2<=1;
 });
}
function paintCabinDrag(drag){
 const guide=$('cabin-seat-guides');
 if(!drag.geometry){
  drag.geometry=readCabinDragGeometry(drag);
  if(!drag.geometry)return;
  guide.innerHTML=drag.geometry.locations.map(([x,y])=>`<ellipse cx="${x}" cy="${y-18}" rx="88" ry="26"/>`).join('');
  drag.target=-1;
 }
 const point=cabinDragPoint(drag.pointer,drag.geometry);
 const target=cabinDropSlot(drag.pointer,point,drag.geometry);
 positionCabinPet(drag.visual,...point,cabinPetFacesLeft(target<0?cabinPositions[drag.pet]:target));
 if(target===drag.target)return;
 if(drag.target>=0)guide.children[drag.target].removeAttribute('class');
 if(target>=0)guide.children[target].setAttribute('class',drag.occupied.has(target)?'seat-swap':'seat-target');
 drag.target=target;
}
function queueCabinDragFrame(drag){
 if(drag.frame)return;
 drag.frame=requestAnimationFrame(()=>{
  drag.frame=0;
  if(cabinDrag===drag)paintCabinDrag(drag);
 });
}
function invalidateCabinDragGeometry(){
 if(!cabinDrag?.moved)return;
 cabinDrag.geometry=null;
 queueCabinDragFrame(cabinDrag);
}
window.addEventListener('resize',invalidateCabinDragGeometry,{passive:true});
window.addEventListener('scroll',invalidateCabinDragGeometry,{capture:true,passive:true});
window.visualViewport?.addEventListener('resize',invalidateCabinDragGeometry,{passive:true});
window.visualViewport?.addEventListener('scroll',invalidateCabinDragGeometry,{passive:true});
function moveCabinPet(event){
 const drag=cabinDrag;
 if(!drag||event.pointerId!==drag.pointerId)return;
 if(!drag.moved){
  if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<=5)return;
  clearCabinVoice();
  drag.moved=true;
  $('cabin-seat-guides').removeAttribute('hidden');
  $('cabin-pet-hits').setAttribute('data-dragging','');
 }
 drag.pointer={clientX:event.clientX,clientY:event.clientY};
 queueCabinDragFrame(drag);
}
function clearCabinDrag(){
 if(cabinDrag?.frame)cancelAnimationFrame(cabinDrag.frame);
 cabinDrag=null;
 $('cabin-seat-guides').setAttribute('hidden','');
 $('cabin-pet-hits').removeAttribute('data-dragging');
}
function finishCabinDrag(event,commit){
 const drag=cabinDrag;
 if(!drag||event.pointerId!==drag.pointerId)return;
 const moved=drag.moved||Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>5;
 clearCabinDrag();
 if(commit&&moved){
  const geometry=drag.geometry??readCabinDragGeometry(drag);
  const target=geometry?cabinDropSlot(event,cabinDragPoint(event,geometry),geometry):-1;
  if(target!==-1){
   const partner=Object.keys(cabinPositions).find(id=>id!==drag.pet&&cabinPositions[id]===target);
   if(partner)cabinPositions[partner]=cabinPositions[drag.pet];
   cabinPositions[drag.pet]=target;
   try{sessionStorage.setItem(cabinSeatsKey,JSON.stringify(cabinPositions));}catch{}
  }
 }
 if(commit&&!moved)greetCabinPet(drag.pet);
 else positionCabinPetHits();
}
function bindCabinPet(button){
 button.addEventListener('pointerdown',event=>{
  if(cabinDrag||event.button!==0)return;
  const pet=button.dataset.pet,visual=$('cabin-pets').querySelector(`[data-pet="${pet}"]`);
  if(!visual)return;
  const occupied=new Set([...visual.parentNode.querySelectorAll('[data-pet]')]
   .filter(other=>other!==visual).map(other=>cabinPositions[other.dataset.pet]));
  cabinDrag={pet,visual,occupied,pointerId:event.pointerId,x:event.clientX,y:event.clientY,moved:false,frame:0};
  button.focus({preventScroll:true,focusVisible:false});
  event.preventDefault();
  button.setPointerCapture(event.pointerId);
 });
 button.addEventListener('pointermove',moveCabinPet);
 button.addEventListener('pointerup',event=>finishCabinDrag(event,true));
 button.addEventListener('pointercancel',event=>finishCabinDrag(event,false));
 button.addEventListener('lostpointercapture',event=>finishCabinDrag(event,false));
 button.addEventListener('click',event=>{if(event.detail===0)greetCabinPet(button.dataset.pet);});
}
function cabinOrangeUsesNewSit(){
 return shopPreview||blackCatPreview||growthOf('orange').current!==petGrowthRules.stages[0];
}
function cabinPetFrame(id,suffix='sleep'){
 if(id==='orange'&&(suffix==='open'||suffix==='closed')){
  const frame=orangeArt.blink.frames[suffix];
  return {...frame,anchor:[frame.w/2,frame.h-4]};
 }
 if(id!=='blue')return cabinV4.pets.frames[id+'_'+suffix];
 const frame=lobbySupplement.pets.frames.wenba;
 return {...frame,anchor:[frame.w/2,frame.h]};
}
const cabinBlinkTimers=new Map();
function stopCabinBlinks(){
 for(const timer of cabinBlinkTimers.values())clearTimeout(timer);
 cabinBlinkTimers.clear();
}
function scheduleCabinBlink(pet){
 const frames=[...pet.querySelectorAll('.cabin-blink-frame')];
 if(reducedMotion.matches||frames.length<2)return;
 const newOrange=pet.hasAttribute('data-new-orange');
 const holds=newOrange?[orangeArt.blink.animation.blink[0].ms]:cabinV4.pets.blinkMs.slice(1);
 const [min,max]=newOrange?orangeArt.blink.animation.recommendedIntervalMs:[2200,6200];
 const setFrame=index=>frames.forEach((frame,i)=>frame.toggleAttribute('data-active-frame',i===index));
 const after=(ms,next)=>cabinBlinkTimers.set(pet,setTimeout(()=>{
  if(pet.isConnected&&!$('cabin').hidden)next();
 },ms));
 const blink=index=>{
  setFrame(index);
  if(index===0)after(min+Math.random()*(max-min),()=>blink(1));
  else after(holds[index-1],()=>blink((index+1)%frames.length));
 };
 after(700+Math.random()*3500,()=>blink(1));
}
reducedMotion.addEventListener('change',()=>{
 stopCabinBlinks();
 if($('cabin').hidden)return;
 for(const pet of $('cabin-pets').querySelectorAll('[data-pet]')){
  const frames=[...pet.querySelectorAll('.cabin-blink-frame')];
  frames.forEach((frame,i)=>frame.toggleAttribute('data-active-frame',i===0));
  scheduleCabinBlink(pet);
 }
});
const orangeWearArt={"hats":{"shark":{"sprite":"./assets/9d927c26357fa21d6d6a.webp","poses":{"grown_open":{"rect":[-12,-64,341,290],"mask":"wear-clip-grown.png"},"grown_blink":{"rect":[-12,-64,341,290],"mask":"wear-clip-grown.png"},"young_open":{"rect":[-4,-34,185,157],"mask":"wear-clip-young.png"},"sleep":{"rect":[28,12,175,149],"mask":"wear-clip-sleep.png"}}},"bee":{"sprite":"./assets/8e0b83126a111219e5a2.webp","poses":{"grown_open":{"rect":[23,-71,265,297],"mask":"wear-clip-grown.png"},"grown_blink":{"rect":[23,-71,265,297],"mask":"wear-clip-grown.png"},"young_open":{"rect":[14,-38,144,161],"mask":"wear-clip-young.png"},"sleep":{"rect":[46,8,137,153],"mask":"wear-clip-sleep.png"}},"cape":"./assets/2fb34c10ce9180483463.webp","capeRects":{"grown_open":[1,178,174,100],"grown_blink":[1,178,174,100],"young_open":[1,93,101,58],"sleep":[4,48,105,60]}}},"masks":{"wear-clip-grown.png":"data:image/webp;base64,UklGRgQBAABXRUJQVlA4TPcAAAAvM8FMEA8w//M///Mfh4BV23bcJrM+BUFQBM2CJiiCoM8Mb/mmk959F0Aa0f8JOHzqOJOI4SjRgCoxASQFA4BjXMPPGjd/QZz9do5q+D1HzT9qlP2BoIa/zzFjIcfMhRpjC1sMVo8RbSlFjKUSMZe2CFvCMQDridcchTcclXd3bDxz4EiD98zqrsQarsy6uwrLXBsLflInHDmDcObcCZljhMLZCZUD4kZpDFA65cyYlMS4UzLDKIWxUyoDXEIjHX2ddPYN0s+8NlXuKqayizSIdJWhMlXuKqYCkaYyVO4quwpEuspUMZVdpEFkqNxVTAVREP3336dtAA==","wear-clip-young.png":"data:image/webp;base64,UklGRqoAAABXRUJQVlA4TJ4AAAAvv8ArEA8w//M///Mfh3AcSXLbUBZPhoBQGBoR2oWCEPCkvZUB7rb4lamI/k9A96E6nVgIpIKBBICTAQSKAoiMhHeGVC6EUgmEiaaV3pfAklr0FdpUG3xKQ310CS034JpaJ89G09bFA5YYgiPTiqF3TDQ1RAdYyTLYxAKYig3BMDkQW5sHY0NdaOBoiSa0TCu0ibbR9HBgJZqQBH9ZAg==","wear-clip-sleep.png":"data:image/webp;base64,UklGRsoAAABXRUJQVlA4TL0AAAAvv8ArEA8w//M///Mfh4AdSXLdZlF64BMhIBSEBoTGUBACPyUbxfVjcXcJqCqi/xOAT4mDrDGT7DEvkreQRbKEkGSLOP4x4hS3gJcoAZfovkGdXHOTXeemuNamurhtnmPXPXNHz8uQHMtwA0n2DY1ZUA1LUTcxLU1lcVq6KmJZqKq4TEm0f4Pmm+j/DlsWTACmragbgNNWVfY1VQC8bF1VAMu27QCuEAJgbMIIuoVlHEEFM6jhCuqT0VfY51MA"}};
// Recessed backing follows the existing 572 × 640 hood opening beneath its stitched rim.
function beeHoodLining(x,y,w,h){
 return `<svg class="bee-hood-lining" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 572 640"
  preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <path fill="#9d623b" d="M263 291C328 270 422 266 473 295
   C530 328 556 392 551 460C551 530 502 584 432 606
   C358 634 268 626 202 607C127 575 91 523 95 473C96 398 156 330 263 291Z"/>
 </svg>`;
}
// Black Cat uses its own frame-local sitting and sleeping anchors and ear trim.
const blackWearFit={
 shark:{sitting:[-1,-34,186,158],sleep:[28,9,176,150]},
 bee:{sitting:[11,-36,149,167],sleep:[44,6,145,162]}
};
const blackCapeFit={sitting:[2,88,102,59],sleep:[4,62,104,59]};
const blackWearClip={
 sitting:'M0 54H29Q43 48 54 57Q65 37 93 36Q126 38 144 48H192V176H0Z',
 sleep:'M0 76H39Q52 70 65 76Q86 67 109 69Q149 69 169 82H192V176H0Z'
};
function fittedWardrobeFrame(role,item,key,source,frame,scale,attrs){
 const {x,y,w,h,anchor:[ax,ay]}=frame;
 const hat=orangeWearArt.hats[item],black=role==='black';
 const pose=black?(key==='sleep'?'sleep':'sitting'):key;
 const [hx,hy,hw,hh]=black?blackWearFit[item][pose]:hat.poses[key].rect;
 const trimId=role+'-wear-trim-'+attrs.id;
 const trim=black?`<clipPath id="${trimId}" clipPathUnits="userSpaceOnUse"><path d="${blackWearClip[pose]}"/></clipPath>`:
  `<mask id="${trimId}" maskUnits="userSpaceOnUse" style="mask-type:alpha" x="0" y="0" width="${w}" height="${h}">
   <image href="${orangeWearArt.masks[hat.poses[key].mask]}" width="${w}" height="${h}"/></mask>`;
 const cape=hat.cape?shopSprite(hat.cape,...(black?blackCapeFit[pose]:hat.capeRects[key])):'';
 return `<g ${attrs.markup} transform="translate(${-ax*scale} ${-ay*scale}) scale(${scale})">
  ${trim}
  ${hat.cape?beeHoodLining(hx,hy,hw,hh):''}
  <g ${black?'clip-path':'mask'}="url(#${trimId})"><svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><use href="#${source}"/></svg></g>
  ${cape}
  <image class="cabin-${role}-hood" data-wear-pose="${key}" href="${hat.sprite}" x="${hx}" y="${hy}" width="${hw}" height="${hh}" preserveAspectRatio="xMidYMid meet"/>
 </g>`;
}
function paintCabinPets(members,pose){
 stopCabinBlinks();
 clearCabinVoice();
 clearCabinDrag();
 const layer=$('cabin-pets'), {pets,petAtlas}=cabinV4;
 const locations=cabinPetSeats.filter(seat=>members.includes(seat.id));
 const hits=$('cabin-pet-hits');
 hits.innerHTML=locations.map(({id,name})=>`<button class="cabin-pet-hit" type="button" data-pet="${id}" aria-label="跟${name}打招呼"></button>`).join('');
 for(const button of hits.children)bindCabinPet(button);
 layer.dataset.pose=pose;
 layer.dataset.party=members.includes('black')?'pair':'solo';
 layer.dataset.members=members.join(',');
 const newOrange=pose==='blink'&&members.includes('orange')&&cabinOrangeUsesNewSit();
 layer.toggleAttribute('data-new-orange',newOrange);
 const [blinkWidth,blinkHeight]=orangeArt.blink.size;
 layer.innerHTML=`<defs><image id="cabin-pet-sheet" width="${pets.width}" height="${pets.height}" href="${petAtlas}"/>
  <image id="cabin-orange-blink-sheet" width="${blinkWidth}" height="${blinkHeight}" href="${orangeArt.blink.data}"/></defs>`+locations.map(({id,width})=>{
   const orangeBlink=id==='orange'&&newOrange;
   const keys=pose==='sleep'||id==='blue'?[null]:orangeBlink?['open','closed']:pets.blinkFrames;
   const source=id==='blue'?'codex-pets-source':orangeBlink?'cabin-orange-blink-sheet':'cabin-pet-sheet';
   const equipped=shopState?.wear[id];
   const hood=id!=='blue'&&shopState?.owned.includes(equipped)&&orangeWearArt.hats[equipped];
   const sprites=keys.map(number=>{
    const suffix=orangeBlink?number:number?`blink_${String(number).padStart(2,'0')}`:'sleep';
    const frame=cabinPetFrame(id,suffix),{x,y,w,h,anchor:[ax,ay]}=frame,scale=width*.5/w;
    const markup=number?`class="cabin-blink-frame" data-frame="${number}" ${number===keys[0]?'data-active-frame':''}`:'';
    if(hood){
     const fit=pose==='sleep'?'sleep':orangeBlink?(number==='open'?'grown_open':'grown_blink'):'young_open';
     return fittedWardrobeFrame(id,equipped,fit,source,frame,scale,{id:suffix,markup});
    }
    return `<svg x="${-ax*scale}" y="${-ay*scale}" width="${w*scale}" height="${h*scale}" viewBox="${x} ${y} ${w} ${h}"
     overflow="hidden" ${markup}><use href="#${source}"/></svg>`;
   }).join('');
   return `<g data-pet="${id}"${orangeBlink?' data-new-orange':''}><g>
    <g${pose==='sleep'&&id!=='blue'?' class="cabin-sleep-pet"':''}>${sprites}${shopState&&id!=='blue'&&!hood?shopPetHat(id,pose,width):''}</g>
    </g>
   </g>`;
  }).join('');
 for(const pet of layer.querySelectorAll('[data-pet]'))scheduleCabinBlink(pet);
}
const tileFrames={slot:'hex-socket',amber:'hex-amber',blue:'hex-blue',lime:'hex-green'};
const fabricColors={blue:'#489de8',amber:'#ed9b29',lime:'#8fc84f',coral:'#df7765',violet:'#a47acd'};
const clothVariants={
 ...Object.fromEntries(Object.entries(roleSkin.palettes).filter(([,palette])=>!palette.originalTile)
  .map(([key,palette])=>['role-'+key,palette])),
 coral:{base:fabricColors.coral,seam:'#fff1da'},violet:{base:fabricColors.violet,seam:'#f9eaff'}
};
const clothVariantNames=Object.keys(clothVariants);
const clothVariantArtwork=Object.entries(clothVariants).map(([key,palette])=>
 `${clothColorFilter(key,palette)}<g id="fabric-${key}"><use href="#fabric-amber" filter="url(#cloth-color-${key})"/></g>`).join('');
function atlasFrame(key,attrs='',sheet=atlas){
 const entry=sheet.frames[key],{x,y,w,h}=entry.frame??entry;
 const source=sheet===atlas?'furball-atlas-image':'furball-cover-image';
 return `<svg ${attrs} viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" focusable="false" overflow="hidden"><g clip-path="url(#${source}-${key})"><use href="#${source}"/></g></svg>`;
}
function atlasClips(sheet,source){
 return Object.entries(sheet.frames).map(([key,entry])=>{
  const {x,y,w,h}=entry.frame??entry;
  return `<clipPath id="${source}-${key}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;
 }).join('');
}
surface.style.setProperty('--board-art',`url(${fabricArt.background})`);
function paintScene(){
 const scene=first?'':stageFor(g).scene;
 surface.toggleAttribute('data-stage-six-frost',scene==='ice'&&g.level===6);
 if((surface.dataset.scene??'')===scene)return;
 if(scene)surface.dataset.scene=scene;
 else surface.removeAttribute('data-scene');
 surface.toggleAttribute('data-approved-green',scene==='moss');
 if(scene==='moss'){
  surface.removeAttribute('data-scene-art');
  $('scene-trim').innerHTML=['upper','seam','hand'].map(layer=>`<div class="approved-green-${layer}"></div>`).join('');
  requestAnimationFrame(alignBoardFabric);
  return;
 }
 const palette=sceneAtlas?.palettes?.[scene], frames=sceneAtlas?.frames?.[scene];
 surface.toggleAttribute('data-scene-art',Boolean(palette&&fabricArt.weave));
 if(palette&&fabricArt.weave){
  surface.style.setProperty('--scene-weave',`url(${fabricArt.weave})`);
  surface.style.setProperty('--scene-light',palette[0]);
  surface.style.setProperty('--scene-floor',palette[1]);
 }
 $('scene-trim').innerHTML=frames?Object.entries(frames).map(([side,rect])=>
  `<svg class="scene-${side}" viewBox="${rect.join(' ')}" overflow="hidden"><use href="#scene-atlas-image"/></svg>`).join(''):'';
}
const coverStage=$('intro').querySelector('.cover-stage');
const splashArt=JSON.parse($('splash-art').textContent);
const cabinStage=$('cabin-scene').parentElement;
function positionScreenBrand(){
 const stage=!$('intro').hidden?coverStage:!$('roster-page').hidden?$('roster-page').firstElementChild:!$('cabin').hidden?cabinStage:surface;
 const bounds=stage.getBoundingClientRect();
 document.body.style.setProperty('--brand-right',Math.max(0,window.innerWidth-bounds.right)+'px');
 document.body.style.setProperty('--brand-bottom',Math.max(0,window.innerHeight-bounds.bottom)+'px');
}
const brandObserver=new ResizeObserver(positionScreenBrand);
for(const stage of [coverStage,cabinStage,surface,$('roster-page').firstElementChild])brandObserver.observe(stage);
window.addEventListener('resize',positionScreenBrand);
window.addEventListener('scroll',positionScreenBrand,{passive:true});
function positionCover(node,{x,y,w,h,zIndex},[width,height]){
 Object.assign(node.style,{left:`${x*100/width}%`,top:`${y*100/height}%`,width:`${w*100/width}%`,height:`${h*100/height}%`,zIndex});
}
const coverCanvas=coverStage.querySelector('.cover-canvas');
const {width:coverWidth,height:coverHeight}=splashArt.canvas;
coverCanvas.style.setProperty('--cover-ratio',coverWidth+'/'+coverHeight);
coverStage.style.setProperty('--cover-canvas-height',100*coverHeight/coverWidth+'cqw');

const coverBackground=new Image();
coverBackground.alt='';
coverBackground.className='cover-background';
coverBackground.src=splashArt.background;
coverCanvas.append(coverBackground);
const coverSprites=splashArt.layers.map(layer=>{
 const sprite=new Image();
 sprite.alt='';
 sprite.className='cover-motion';
 sprite.dataset.coverLayer=layer.id;
 positionCover(sprite,{x:layer.x,y:layer.y,w:layer.width,h:layer.height,zIndex:layer.z},[coverWidth,coverHeight]);
 sprite.style.setProperty('--cover-delay',layer.delayMs+'ms');
 sprite.style.setProperty('--cover-duration',layer.durationMs+'ms');
 sprite.src=layer.src;
 coverCanvas.append(sprite);
 return sprite;
});
function waitForCoverImage(image){
 return new Promise(resolve=>{
  if(image.complete){resolve();return;}
  image.addEventListener('load',resolve,{once:true});
  image.addEventListener('error',resolve,{once:true});
 });
}
const coverImages=[coverBackground,...coverSprites];
let coverDeadline;
const coverArtReady=Promise.race([
 Promise.all(coverImages.map(waitForCoverImage)),
 new Promise(resolve=>{coverDeadline=setTimeout(resolve,8000);})
]).then(()=>{
 clearTimeout(coverDeadline);
 const title=coverCanvas.querySelector('[data-cover-layer="title-logo"]');
 coverStage.toggleAttribute('data-cover-fallback',!coverBackground.naturalWidth||!title?.naturalWidth);
 coverStage.dataset.ready='';
});
const {w:coverControlWidth,h:coverControlHeight}=coverAtlas.referenceScreen;
positionCover($('cover-gear'),coverAtlas.frames.gear.screen,[coverControlWidth,coverControlHeight]);
$('cover-gear').innerHTML=atlasFrame('gear','',coverAtlas);
$('begin').innerHTML=atlasFrame('start','',coverAtlas);
for(const [id,key] of [['level-art','badge-level'],['score-badge-art','badge-score'],['pause','pause'],['guide-empty','seat-empty']]){
 $(id).innerHTML=atlasFrame(key,id==='guide-empty'?'class="empty-portrait"':'');
}
surface.querySelector('.seat-lock').innerHTML=atlasFrame('seat-empty','class="empty-portrait"');
function alignBoardFabric(){
 const fabric=$('hand-fabric'),handTop=fabric.offsetTop;
 surface.style.setProperty('--fabric-depth',`${Math.round((handTop+2)/.74)}px`);
 const handZone=$('hand-wrap').getBoundingClientRect();
 const surfaceBox=surface.getBoundingClientRect(),handStart=handZone.top-surfaceBox.top;
 const upper=surface.querySelector('.approved-green-upper');
 if(upper){
  const width=surface.clientWidth,upperHeight=width*1065/802,seamHeight=width*approvedArt.seamRatio;
  const seatsBottom=$('team-seats').getBoundingClientRect().bottom-surfaceBox.top;
  const trayTop=Math.max(handStart,seatsBottom+seamHeight+5);
  surface.style.setProperty('--approved-hand-top',`${trayTop}px`);
  surface.style.setProperty('--approved-seam-height',`${seamHeight}px`);
  surface.style.setProperty('--approved-upper-height',`${upperHeight}px`);
  upper.toggleAttribute('data-fit',Math.abs(trayTop-seamHeight-upperHeight)>1);
 }
 surface.style.setProperty('--moss-split',`${Math.max(0,Math.floor(handStart)-7)}px`);
 // The second seam starts around 41% into the lower slice. Keep it beneath the cards.
 surface.style.setProperty('--moss-floor-depth',`${Math.ceil((handZone.height+13)*2.5)}px`);
}
const alignFabric=new ResizeObserver(alignBoardFabric);
alignFabric.observe($('hand-fabric'));
alignFabric.observe($('hand-wrap'));
alignFabric.observe($('team-seats'));
alignFabric.observe(surface);
for(const [id,key] of [['turn-banner','skill-jyu-turn'],['split-banner','skill-wenba-bite']]){
 $(id).dataset.skill=atlas.skillNames[key];
 $(id).firstElementChild.innerHTML=atlasFrame(key);
}
const yarnFrame=atlas.frames['enemy-yarn'];
const yarnPortraitWidth=51;
$('fabric-tiles').innerHTML=`<image id="zn-brand-image" href="${fabricArt.brand}" width="709" height="709"/>
 <clipPath id="orange-hud-window"><ellipse cx="94.5" cy="98" rx="76" ry="77"/></clipPath>
 <mask id="orange-hud-outline" maskUnits="userSpaceOnUse" x="0" y="0" width="189" height="192">
  <rect width="189" height="192" fill="white"/><ellipse cx="94.5" cy="98" rx="75" ry="76" fill="black"/>
 </mask>
 ${sceneAtlas?`<image id="scene-atlas-image" href="${sceneAtlas.data}" width="${sceneAtlas.width}" height="${sceneAtlas.height}"/>`:''}
 <image id="furball-atlas-image" href="${atlas.data}" width="${atlas.width}" height="${atlas.height}"/>
 ${clothVariantArtwork}
 <image id="fabric-ice-block" href="${cabinV4.iceBlock}" x="-24.5" y="-27" width="49" height="54"/>
 <image id="furball-cover-image" href="${coverAtlas.data}" width="${coverAtlas.atlasSize.w}" height="${coverAtlas.atlasSize.h}"/>`+
 atlasClips(atlas,'furball-atlas-image')+atlasClips(coverAtlas,'furball-cover-image')+
 Object.entries(tileFrames).map(([color,key])=>atlasFrame(key,`id="fabric-${color}" x="-26.5" y="-28.35" width="53" height="56.7"`)).join('')+
 // Window the original portrait around its cap and paws. Its baked backing stays out of the moving layer.
 `<svg id="fabric-monster" x="${-yarnPortraitWidth/2}" y="-36" width="${yarnPortraitWidth}" height="${yarnPortraitWidth*yarnFrame.h/yarnFrame.w}"
   viewBox="0 0 ${yarnFrame.w} ${yarnFrame.h}" overflow="hidden">
  <clipPath id="yarn-portrait-window">
   <path d="M21 76C20 67 25 56 33 49C48 29 68 18 90 23C92 15 101 11 112 12C121 14 126 24 121 35C129 44 134 57 135 70C138 81 135 90 134 94C136 105 127 118 121 124C117 132 107 133 99 126C91 129 80 133 70 133C56 132 49 129 47 126C39 133 27 131 24 123C14 116 17 106 19 96C17 90 19 83 21 76Z"/>
  </clipPath>
  <g clip-path="url(#yarn-portrait-window)"><use href="#furball-atlas-image" x="${-yarnFrame.x}" y="${-yarnFrame.y}"/></g>
 </svg>`+
 atlasFrame('timer-empty','id="fabric-timer" x="-16" y="-18.3" width="32" height="36.7"')+
 atlasFrame('heart','id="fabric-heart" x="-13" y="-12" width="26" height="24.1"');
const portraitButtons={orange:$('pet-cat'),blue:$('pet-dog')};
const portraitMeters={};
for(const [id,button] of Object.entries(portraitButtons)){
 const meter=document.createElement('span');
 meter.id=id==='orange'?'guide-energy':'blue-energy';
 meter.className='energy-pips';
 meter.hidden=true;
 meter.setAttribute('aria-live','polite');
 button.innerHTML='<span class="pet-portrait"></span>';
 button.append(meter);
 portraitMeters[id]=meter;
}
function orangeHover(){return `<span class="orange-hover" aria-hidden="true">${labCharacters.orange.skill}</span>`;}
function orangeHudPortrait(mature=false){
 const {x,y,w,h}=atlas.frames['portrait-jyu'].frame??atlas.frames['portrait-jyu'];
 return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" overflow="hidden">
  <g${mature?'':' transform="translate(94.5 98) scale(.88) translate(-94.5 -98)"'}>
   <image href="${mature?orangeArt.round:youngOrangePortrait}" data-orange-portrait="round" data-orange-growth="${mature?'mature':'young'}"
    x="5.5" y="9" width="178" height="178" clip-path="url(#orange-hud-window)"${mature?'':' preserveAspectRatio="xMidYMid slice"'}/>
  </g>
  <g mask="url(#orange-hud-outline)"><use href="#furball-atlas-image" transform="translate(${-x} ${-y})"/></g>
 </svg>`;
}
$('pet-cat').querySelector('.pet-portrait').innerHTML=orangeHudPortrait()+orangeHover();
const colors=fabricColors;
const landingEdges={blue:'#9ee5ff',amber:'#ffd18a',lime:'#d2ff9e',coral:'#ffc3b3',violet:'#e7c8ff'};
const roleInk={blue:'#234d6d',amber:'#713e20',lime:'#365622',coral:'#863e3b',violet:'#543470'};
const pieceFill=(color,role)=>rolePalette(role)?.base??colors[color];
const pieceRoleInk=(color,role)=>role==='black'?'#f4e8d3':roleInk[color];
const pos=(q,r)=>[216+46.76*(q+r/2),214+40.5*r];
const points=(x,y,s)=>Array.from({length:6},(_,i)=>{let a=(30+i*60)*Math.PI/180;return [x+s*Math.cos(a),y+s*Math.sin(a)].join(',')}).join(' ');
const poly=(x,y,s,fill,st,w=1)=>`<polygon points="${points(x,y,s)}" fill="${fill}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round"/>`;
function clothTile(x,y,r,color,material=color||'slot',role){
 const face=points(x,y,r), inset=points(x,y,r-3.3);
 const tile=roleTileMaterial(role)??material;
 if(tileFrames[tile]||clothVariantNames.includes(tile))return `<polygon class="${color?'tile-face':'slot-face'}" points="${face}" fill-opacity="0" stroke-opacity="0"/>
  <use class="source-tile" href="#fabric-${tile}" transform="translate(${x} ${y}) scale(${r/25.1})"/>`;
 return `<polygon class="cloth-shadow" points="${face}" transform="translate(0 2.25)"/>
 <polygon class="${color?'tile-face':'slot-face'}" points="${face}"${color?` fill="url(#${color})"`:''} stroke-linejoin="round"/>
 <polygon class="cloth-grain" points="${inset}"/><polygon class="cloth-seam" points="${inset}"/>`;
}
const heartShape='M0 8 C-2 5-10 1-10-5 C-10-11-3-12 0-7 C3-12 10-11 10-5 C10 1 2 5 0 8Z';
function heart(x,y,scale){
 return `<g transform="translate(${x} ${y}) scale(${scale})"><use href="#fabric-heart"/></g>`;
}
let unlocked=Boolean(cabinProgress.wenbaUnlocked), pet='cat';
try{unlocked||=localStorage.getItem(firstWinKey)==='1';}catch{}
function portraits(){
 const id=partnerId();
 const partnerAvailable=g.team.includes(id);
 $('pet-dog').disabled=!partnerAvailable;
 $('pet-dog').querySelector('.pet-portrait').innerHTML=partnerAvailable?partnerPortrait(id):atlasFrame('seat-empty');
 $('pet-dog').setAttribute('aria-label',partnerAvailable?labCharacters[id].name:'汶八，首次通關解鎖');
 for(const name of ['cat','dog'])$('pet-'+name).setAttribute('aria-pressed',String(pet===name));
}
function partnerId(){return g.team.includes('black')?'black':'blue';}
function portraitSlot(id){return id==='black'?'blue':id;}
function partnerPortrait(id){
 return id==='black'?`<span class="blackcat-portrait">${atlasFrame('seat-empty')}
  <span class="blackcat-plate"></span><img src="${cabinV4.blackPortrait}" alt=""></span>`:
  `<span class="role-hud-portrait" style="--role-hue:${rolePalette(id)?.base??'transparent'}">
  ${id==='blue'?atlasFrame('portrait-wenba'):profileLookArt({portrait:id==='wolf'?'star':id,frame:'none'})}</span>`;
}
portraits();
// Body and facial shapes come from the original purple monster in the early UI.
const yarnBody='M-18 0 Q-25 -4 -18 -11 Q-20 -18 -11 -18 Q-8 -24 0 -20 Q8 -24 12 -17 Q22 -18 20 -9 Q25 -3 17 3 Q8 10 0 6 Q-11 11 -18 0Z';
const crownPath='M-11-10l-3-10 8 3 6-7 6 7 8-3-3 10z';
const bomberWidth=64,bomberScale=bomberWidth/bomberArt.body.width;
// Keep the stand on the lattice. The foot of the artwork sits just below its center.
const bomberLeft=-180*bomberScale,bomberTop=-328*bomberScale;
const bomberLaunch=[bomberLeft+369*bomberScale,bomberTop+111*bomberScale];
const bomberDrop=9,bomberBadgeOffset=53,bomberBadgeY=-22,bomberHeartY=38,bomberHeartSpacing=12;
function timerOverlaps(x,y,centerX,centerY,halfWidth=22,halfHeight=25){
 return Math.abs(x-centerX)<16+halfWidth&&Math.abs(y-centerY)<19+halfHeight;
}
function bomberLayout(target){
 const [x,y]=pos(target.q,target.r),side=Math.sign(x-216);
 const heartY=y+bomberHeartY;
 const heartHalfWidth=1.5*bomberHeartSpacing+9;
 const cells=arena(g).cells.map(cell=>pos(cell.q,cell.r));
 const left=x-bomberBadgeOffset;
 const badgeX=cells.some(([cx,cy])=>timerOverlaps(left,y+bomberBadgeY,cx,cy))?bomberBadgeOffset:-bomberBadgeOffset;
 const nearby=cells.filter(([,cy])=>Math.abs(cy-heartY)<34).map(([cx])=>cx+side*22);
 const edge=side>0?Math.max(...nearby):Math.min(...nearby);
 const heartX=side>0?Math.max(x,edge+heartHalfWidth):Math.min(x,edge-heartHalfWidth);
 return {x,y,side,heartX,badgeX};
}
function battleTimerFace(value=''){
 return `<circle class="timer-face" r="13"/><use href="#fabric-timer"/>
 <text class="timer-number" x="-1.1" y="2.5" text-anchor="middle" dominant-baseline="central" font-size="16">${value}</text>`;
}
function monster(target,j){
 const [x,y]=pos(target.q,target.r), {kind,biome,skill}=stageFor(g),boss=kind==='boss',bomber=skill==='bomb';
 const layout=bomber?bomberLayout(target):null;
 const outward=Math.hypot(x-216,y-214)||1;
 const bodyX=g.lab?Math.round(39*(x-216)/outward):0;
 const bodyY=g.lab?Math.round(39*(y-214)/outward)-9:0;
 const side=Math.abs(x-216)>52?Math.sign(x-216):0;
 const right=side>0;
 const badgeX=bomber?layout.badgeX:g.tutorial?-37:g.lab?bodyX+(right?20:side*22):side<0?-37:right?(x>390?14:20):38;
 const badgeY=bomber?bomberBadgeY:g.tutorial?-20:right?(g.lab?bodyY-33:-26):side?(g.lab?bodyY+54:1):y<214?-57:12;
 const crown=boss?`<path class="boss-crown" d="${crownPath}"/><circle cx="0" cy="-16" r="2.3" fill="${g.lab?'#4b8caf':'#ac4179'}"/>`:'';
 const hearts=Array.from({length:g.hp[j]},(_,i)=>heart((bomber?layout.heartX-x:bodyX-(right?8:0))+(i-(g.hp[j]-1)/2)*(bomber?bomberHeartSpacing:14),bomber?bomberHeartY:g.lab?bodyY-63:-38,.64)).join('');
 const emblem=g.lab?'<path class="foe-anchor-emblem" d="M-14 8l-2-11 9 5 7-9 7 9 9-5-2 11z M-10 13h20"/>':'';
 const placement=g.lab?`translate(${bodyX} ${bodyY}) scale(2.23)`:'';
 return `<g class="foe-slot target${boss?' boss':' yarn-foe'}${g.lab?' lab-boss':''}${bomber?' bomber-foe':''}" transform="translate(${x} ${y})" style="--idle-period:${2.35+j*.24}s;--idle-phase:-${.25+j*.59}s" hidden>
 ${boss?`<g class="foe-anchor-art${bomber?' yarn-base bomber-base':''}">${bomber?clothTile(0,0,25.1,'blue'):clothTile(0,0,25.1)}</g>`:''}
 <polygon class="foe-pad" points="${points(0,0,25.1)}"/>
 ${emblem}${bomber?`<g transform="translate(0 ${bomberDrop}) scale(${layout.side} 1)"><g class="foe-sprite"><g class="foe-recoil"><g class="foe-body yarn-float">
 <title>毛線炸彈王</title>
 <g class="foe-counter-origin" transform="translate(${bomberLaunch.join(' ')})"/>
 <image class="bomber-portrait" href="${bomberArt.body.src}" x="${bomberLeft}" y="${bomberTop}"
  width="${bomberWidth}" height="${bomberArt.body.height*bomberScale}"/>
 </g></g></g></g>`:boss?`<g class="foe-placement" transform="${placement}"><g class="foe-sprite"><g class="foe-recoil"><g class="foe-body">
 <g class="foe-counter-origin" transform="translate(0 -6)"/>
 <g class="yarn-monster" transform="translate(0 6) scale(.88)">
 <path class="yarn-shell" d="${yarnBody}" fill="#966aca" stroke="#58377e" stroke-width="1.8"/>
 <path d="M-8-16Q1-21 9-15" class="yarn-wrap"/>
 <path d="M-17-8Q-13-17-5-19 M-17-4Q-10 2 11 5 M-13 2Q-5 7 6 6 M14-16Q20-11 19-5" class="yarn-wrap"/>
 <ellipse cx="-7" cy="-7" rx="3.6" ry="5" fill="#fff8e8"/><ellipse cx="7" cy="-7" rx="3.6" ry="5" fill="#fff8e8"/>
 <circle cx="-6" cy="-6" r="2" fill="#3c2851"/><circle cx="8" cy="-6" r="2" fill="#3c2851"/>
 <path d="M-3 0Q0 4 3 0" fill="none" stroke="#4b325e" stroke-width="2" stroke-linecap="round"/>
 </g>${crown}</g></g></g></g>`:`<g class="foe-sprite"><g class="foe-recoil"><g class="foe-body yarn-float">
 <g class="foe-counter-origin" transform="translate(0 -14)"/><use class="foe-portrait${biome==='ice'?' ice-yarn-portrait':''}" href="#fabric-monster"/>
 </g></g></g>`}
 <g class="foe-hearts">${hearts}</g>
 <g class="foe-badge" transform="translate(${badgeX} ${badgeY})"><title></title>
 ${battleTimerFace()}
 <text class="timer-caption" x="${bomber?0:right?2:-side*5}" y="${bomber?-31:right?-32:27}" text-anchor="middle" font-size="12" hidden>${bomber?'<tspan x="0"></tspan><tspan x="0" dy="12"></tspan>':right?'<tspan x="2"></tspan><tspan x="2" dy="12"></tspan>':''}</text></g></g>`;
}
let foes=[],yarnBases=[];
function setArena(){
 const {cells,targets}=arena(g);
 const right=Math.max(392,...targets.map(({q,r})=>Math.ceil(pos(q,r)[0]+34)));
 const left=g.formation!=null?Math.min(32,...targets.map(({q,r})=>Math.floor(pos(q,r)[0]-53))):32;
 let viewBox=g.tutorial?'28 60 376 292':`${left} 61 ${right-left} 334`;
 if(stageFor(g).skill==='bomb'){
  const {x,y,badgeX,heartX}=bomberLayout(targets[0]);
  const timer=x+badgeX;
  const halfWidth=Math.max(198,Math.abs(timer-216)+18,Math.abs(heartX-216)+32);
  const bottom=Math.max(395,y+bomberHeartY+12);
  viewBox=`${216-halfWidth} 61 ${halfWidth*2} ${bottom-61}`;
 }
 if(g.lab){
  const [x,y]=pos(g.boss.q,g.boss.r);
  const left=Math.min(39,x-102), top=Math.min(49,y-116);
  const right=Math.max(393,x+102), bottom=Math.max(375,y+105);
  viewBox=[left,top,right-left,bottom-top].join(' ');
 }
 svg.setAttribute('viewBox',viewBox);
 svg.setAttribute('aria-label',cells.length+' 格六角棋盤');
 const bases=$('yarn-bases');
 const {kind,biome}=stageFor(g);
 bases.innerHTML=kind==='boss'?'':targets.map(({q,r})=>{
  const [x,y]=pos(q,r);
  return `<g class="foe-anchor-art yarn-base${biome==='ice'?' ice-yarn-base':''}" transform="translate(${x} ${y})" hidden>${clothTile(0,0,25.1,'blue','blue')}</g>`;
 }).join('');
 yarnBases=Array.from(bases.children);
 $('foe').innerHTML=targets.map(monster).join('');
 foes=Array.from($('foe').children);
}
let hitBeats=[];
let oldTelegraph='';
function paintFoes(aimed=[]){
 const {targets}=arena(g), ready=readyAttackers(g);
 foes.forEach((node,j)=>{
  const hit=struck.indexOf(j), lunging=rogue.includes(j);
  const alive=g.hp[j]>0;
  const hidden=!alive&&hit<0&&!lunging;
  node.toggleAttribute('hidden',hidden);
  yarnBases[j]?.toggleAttribute('hidden',hidden);
  node.classList.toggle('aimed',aimed.includes(j));
  node.classList.toggle('struck',hit>=0);
  node.classList.toggle('defeated',g.hp[j]===0);
  node.classList.toggle('lunge',lunging);
  node.classList.toggle('reacting',hit>=0||lunging);
  node.style.setProperty('--hit-delay',(hitBeats[hit]??0)+'ms');
  node.style.setProperty('--lunge-delay',counterDelay+'ms');
  for(const [i,hp] of Array.from(node.querySelector('.foe-hearts').children).entries())hp.toggleAttribute('hidden',i>=g.hp[j]);
  const badge=node.querySelector('.foe-badge'), index=ready.indexOf(j);
  badge.toggleAttribute('hidden',!alive||g.status!=='playing');
  badge.dataset.warning=index===0?'lead':index===1?'reserve':'';
  const title=badge.querySelector('title'), number=badge.querySelector('.timer-number'), caption=badge.querySelector('.timer-caption');
  const text=index===0?'下回攻擊':index===1?'候補攻擊':'還有 '+g.attack[j]+' 回合';
  title.textContent=text;
  number.textContent=g.attack[j];
  caption.toggleAttribute('hidden',index<0);
  if(index>=0){
   if(caption.children.length){
    caption.children[0].textContent=text.slice(0,2);
    caption.children[1].textContent=text.slice(2);
   }else caption.textContent=text;
  }
 });
 const id=ready.map(j=>targets[j].q+','+targets[j].r).join(';');
 if(id===oldTelegraph)return;
 oldTelegraph=id;
 $('telegraph').innerHTML=ready.map(j=>{
  const {q,r}=targets[j], [x,y]=pos(q,r);
  return `<g transform="translate(${x} ${y+4})"><ellipse class="warn-static" rx="22" ry="22"/><ellipse class="warn-wave" rx="22" ry="22"/><ellipse class="warn-wave delayed" rx="22" ry="22"/></g>`;
 }).join('');
}
function paintFoeAim(aimed=[]){
 foes.forEach((node,j)=>node.classList.toggle('aimed',aimed.includes(j)));
}
const catStamp='<path d="M-14 5Q-14-4-6-6Q0-9 6-6Q14-4 14 5Q14 14 5 11Q0 9-5 11Q-14 14-14 5Z"/><ellipse cx="-13" cy="-9" rx="4" ry="5" transform="rotate(-20 -13 -9)"/><ellipse cx="-5" cy="-15" rx="4" ry="5"/><ellipse cx="5" cy="-15" rx="4" ry="5"/><ellipse cx="13" cy="-9" rx="4" ry="5" transform="rotate(20 13 -9)"/>';
const dogStamp='<path d="M-7-4H7A5 5 0 1 1 14-9A5 5 0 1 1 15 4A5 5 0 1 1 7 4H-7A5 5 0 1 1-15 4A5 5 0 1 1-14-9A5 5 0 1 1-7-4Z"/>';
let counterDelay=0;
function paintImpact(){
 const {targets}=arena(g);
 $('impact').innerHTML=struck.map((j,i)=>{
  const {q,r}=targets[j], [x,y]=pos(q,r), dog=pet==='dog';
  return `<g transform="translate(${x} ${y})" style="--impact-delay:${hitBeats[i]}ms">
   <path class="impact-red" fill="#fff2c7" d="${yarnBody}" transform="translate(0 6) scale(.88)"/>
   <g transform="translate(0 -9)"><g class="impact-stamp" fill="${dog?'#8cddff':'#ffabd0'}" stroke="#fff6d8" stroke-width="2.25" stroke-linejoin="round">${dog?dogStamp:catStamp}</g></g>
   <path class="impact-stars" d="M-27-14l-5-4m1 15l-6 1m64-12l5-4m-1 15l6 1" stroke="#fff0a2" stroke-width="2.8" stroke-linecap="round" fill="none"/>
  </g>`;
 }).join('');
}
function yarnThread(d){
 return `<path class="yarn-thread yarn-thread-edge" pathLength="100" d="${d}"/>
  <path class="yarn-thread" pathLength="100" d="${d}"/>`;
}
function yarnBall(fill,thread){
 return `<g class="yarn-wheel">
  <circle r="9.5" fill="${fill}" stroke="#563855" stroke-width="1.8"/>
  <path d="M-8-3Q-1-10 5-7M-8 2Q-1-7 8-4M-5 6Q2-3 8 0M-1 8Q3 2 7 3" fill="none" stroke="${thread}" stroke-width="1.3" stroke-linecap="round"/>
 </g>`;
}
function paintClear(v,tier){
 const {targets}=arena(g);
 const arrival=new Map(), strikes=new Map();
 const rollTime=reducedMotion.matches?130:238;
 const strikeTime=reducedMotion.matches?65:125;
 const thread=['#fff1b9','#ffce80','#ffaecd'][tier-1];
 const ball=['#a477cf','#b3695d','#bb5985'][tier-1];
 function roll(from,to,delay,time,attribute){
  const dx=to[0]-from[0], dy=to[1]-from[1];
  const spin=Math.hypot(dx,dy)/9*Math.sign(dx||dy);
  return `<g class="yarn-roll" ${attribute} transform="translate(${from.join(' ')})" style="--roll-delay:${delay}ms;--roll-time:${time}ms;--roll-end:${delay+time}ms;--roll-x:${dx}px;--roll-y:${dy}px;--roll-spin:${spin}rad;--thread:${thread}">
   ${yarnThread(`M0 0L${dx} ${dy}`)}
   <g class="yarn-runner">${yarnBall(ball,thread)}</g>
  </g>`;
 }
 const rolls=v.full.map((line,i)=>{
  const start=line.members[0], end=line.members.at(-1);
  const a=pos(start.q,start.r), z=pos(end.q,end.r);
  const lineHits=v.hits.filter(j=>targets[j].lines.includes(line.id));
  const target=targets[lineHits[0]];
  const edge=target&&pos(target.q,target.r);
  const reverse=edge&&Math.hypot(a[0]-edge[0],a[1]-edge[1])<Math.hypot(z[0]-edge[0],z[1]-edge[1]);
  const sweep=reverse?[...line.members].reverse():line.members;
  const delay=Math.min(i,4)*24;
  const beatAt=index=>delay+Math.round(index*rollTime/(sweep.length-1));
  sweep.forEach((cell,index)=>arrival.set(cell.k,Math.min(arrival.get(cell.k)??Infinity,beatAt(index))));
  for(const j of lineHits){
   const foe=targets[j];
   // Branch from the last shared edge in the sweep, even if the line ends elsewhere.
   let contact=sweep.length-1;
   while(!foe.contacts.has(sweep[contact].k))contact--;
   const beat=beatAt(contact);
   if(!strikes.has(j)||beat<strikes.get(j).beat)strikes.set(j,{cell:sweep[contact],beat});
  }
  return roll(reverse?z:a,reverse?a:z,delay,rollTime,`data-line="${line.id}"`);
 }).join('');
 const hits=v.hits.map(j=>strikes.get(j).beat+strikeTime);
 const strikeRolls=Array.from(strikes,([j,{cell,beat}])=>{
  const foe=targets[j];
  return roll(pos(cell.q,cell.r),pos(foe.q,foe.r),beat,strikeTime,`data-hit-target="${j}"`);
 }).join('');
 const layer=$('fx');
 for(const cell of layer.querySelectorAll('[data-cleared]'))if(arrival.has(cell.dataset.cleared))cell.remove();
 const fragments=v.removed.map(({k,q,r,color,visualRole},i)=>{
  const [x,y]=pos(q,r);
  const shards=Array.from({length:tier>1&&i%3===0?2:1},(_,j)=>{
   const angle=(i*2.4+j*1.7), distance=10+tier*3+j*4;
   const dx=Math.round(Math.cos(angle)*distance), dy=Math.round(Math.sin(angle)*distance)-4;
   const light=j===1||i%4===0;
   return `<g class="clear-chip" style="--dx:${dx}px;--dy:${dy}px;--spin:${i%2===0?48:-40}deg">${poly(x+dx*.22,y+dy*.22,light?4.7:4,light?(rolePalette(visualRole)?.seam??'#fff2b6'):pieceFill(color,visualRole),'#fff6df',.85)}</g>`;
  }).join('');
  const face=clothTile(x,y,25.1,color,undefined,visualRole);
  return `<g data-cleared="${k}" style="--cell-delay:${arrival.get(k)}ms"><g class="clear-cell">${face}</g>${shards}</g>`;
 }).join('');
 const effect=document.createElementNS(svg.namespaceURI,'g');
 effect.innerHTML=fragments+rolls+strikeRolls;
 layer.append(effect);
 const end=Math.max(rollTime+Math.min(v.full.length-1,4)*24,...hits);
 setTimeout(()=>effect.remove(),end+(reducedMotion.matches?240:340));
 return {hits,end,arrival};
}
const landingGeometry=new WeakMap(),guideHoverCells=new Map(),fitWarnings=new Map();
const fitWarningDelay=160;
let fitWarningTimer;
function getLandingGeometry(board){
 if(!landingGeometry.has(board)){
  landingGeometry.set(board,new Map(board.cells.map(cell=>{
   const [x,y]=pos(cell.q,cell.r);
   const hex=size=>'M'+points(x,y,size)+'Z';
   return [cell.k,{valid:hex(24),invalid:hex(23),clear:hex(19),
    cross:`M${x-6} ${y-6}l12 12m0-12-12 12`}];
  })));
 }
 return landingGeometry.get(board);
}
function setLandingPath(id,path){
 const node=$(id);
 if((node.getAttribute('d')??'')!==path)node.setAttribute('d',path);
}
function showFitWarning(text){
 const warning=$('fit-warning');
 if(warning.textContent!==text)warning.textContent=text;
}
function queueFitWarning(placement){
 clearTimeout(fitWarningTimer);
 if(!placement||g.tutorial||g.status!=='playing'){
  showFitWarning('');
  return;
 }
 const round=g,index=selected,cell=hover,cacheKey=index+':'+cell.k;
 if(fitWarnings.has(cacheKey)){
  showFitWarning(fitWarnings.get(cacheKey));
  return;
 }
 showFitWarning('');
 // Run the full next-turn simulation only when the pointer rests on a valid cell.
 const evaluateWhenStill=()=>{
  if(g!==round||selected!==index||hover!==cell||g.status!=='playing')return;
  const remaining=drag?fitWarningDelay-(performance.now()-drag.lastMotion):0;
  if(remaining>0){fitWarningTimer=setTimeout(evaluateWhenStill,remaining);return;}
  const next=structuredClone(round);
  move(next,index,cell.q,cell.r);
  const warning=next.lossReason==='no-fit'||next.status==='recovery'?'這樣放，接下來的手牌會全部放不下。':'';
  fitWarnings.set(cacheKey,warning);
  showFitWarning(warning);
 };
 fitWarningTimer=setTimeout(evaluateWhenStill,fitWarningDelay);
}
let paintedHeartRound;
function paintHeartPickup(){
 const pickup=$('pair-heart'),heartState=g.pairHeart;
 const cell=$('boss-entry').hidden&&heartState?.key&&arena(g).map.get(heartState.key);
 const spawn=cell?String(heartState.seed):'';
 if(paintedHeartRound===g&&pickup.dataset.spawn===spawn)return;
 paintedHeartRound=g;
 pickup.dataset.spawn=spawn;
 const portrait=$('pet-cat');
 portrait.querySelector('.orange-passive-cue')?.remove();
 if(!cell){pickup.replaceChildren();return;}
 const [x,y]=pos(cell.q,cell.r);
 pickup.innerHTML=`<g transform="translate(${x} ${y-8})" role="img" aria-label="${pairHeartPreview?'連攜愛心':'回血愛心'}"
  class="${pairHeartPreview?'':'orange-passive-reveal'}"><g class="pickup-heart-art">${heart(0,0,1.17)}</g></g>`;
 if(pairHeartPreview)return;
 portrait.insertAdjacentHTML('beforeend',`<svg class="orange-passive-cue" viewBox="-18 -18 36 36" aria-hidden="true">${heart(0,0,.9)}</svg>`);
 const cue=portrait.querySelector('.orange-passive-cue');
 cue.addEventListener('animationend',()=>cue.remove(),{once:true});
}
function paintBoard(){
 const {cells}=arena(g), guide=lesson(g);
 const goal=guide?.rotate&&g.rotationSlot===guide.i
  ?guideTarget(guide)
  :guide?preview(g,guide.i,guide.q,guide.r)?.k:[];
 const guideCells=new Set(goal);
 const tiles=$('tiles');
 tiles.innerHTML=cells.map(c=>{
  const [x,y]=pos(c.q,c.r), current=g.board.get(c.k);
  const visualRole=g.boardVisualRoles?.get(c.k);
  const role=g.lab?labCharacters[visualRole]:null;
  const tile=clothTile(x,y,25.1,current,undefined,visualRole);
  const guided=guideCells.has(c.k), anchor=guide?.q===c.q&&guide?.r===c.r;
  const outline=guided?`<g class="guide-zone">${poly(x,y,24,'#fff3a971','#fff1a4',3.2)}${poly(x,y,19.6,'none','#fffad5',1.45)}</g>`:'';
  const marker=guided&&anchor?`<circle class="guide-anchor" cx="${x}" cy="${y}" r="4.5"/>`:'';
  const charged=role?`<text x="${x}" y="${y+5}" text-anchor="middle" fill="${pieceRoleInk(role.color,visualRole)}" font-size="14" font-weight="900" pointer-events="none">${role.mark}</text>`:'';
  const ice=g.frozen?.includes(c.k)?(stageFor(g).iceBlock?`<use class="ice-obstacle" href="#fabric-ice-block" transform="translate(${x} ${y})"/>`:
   `<g class="ice-cell${iceReveal?.round===g?' forming':''}">${poly(x,y,24,'#afeaff','#e8fcff',3)}<text x="${x}" y="${y+8}" text-anchor="middle" fill="#28577f" font-size="24" font-weight="850">❄</text></g>`):'';
  return `<g class="hex" data-q="${c.q}" data-r="${c.r}"${guided?' data-guide="'+(anchor?'anchor':'inset')+'"':''}>${tile}${charged}${ice}${outline}${marker}</g>`;
 }).join('');
 clearTimeout(fitWarningTimer);
 fitWarnings.clear();
 guideHoverCells.clear();
 paintHeartPickup();
 paintPlantedBomb();
 paintFoes();
 paintHover();
 positionTutorialArrow(guide);
}
function paintHover(){
 const piece=hover?g.hand[selected]:null;
 const role=pieceVisualRole(g,piece),palette=rolePalette(role);
 const placement=piece?preview(g,selected,hover.q,hover.r,Boolean(g.lab)):null;
 const attempted=new Set(placement?.k??(piece?piece.p.map(([q,r])=>(q+hover.q)+','+(r+hover.r)):[]));
 const clearing=new Set();
 for(const line of placement?.full??[])for(const cell of line.members)clearing.add(cell.k);
 const shapes=getLandingGeometry(arena(g));
 let valid='',invalid='',cross='',clears='';
 for(const key of attempted){
  const shape=shapes.get(key);
  if(!shape)continue;
  if(placement)valid+=shape.valid;
  else{invalid+=shape.invalid;cross+=shape.cross;}
 }
 for(const key of clearing)clears+=shapes.get(key).clear;
 if(valid){
  const node=$('landing-face');
  const fill=pieceFill(piece.c,role)+'90',stroke=palette?.seam??landingEdges[piece.c];
  if(node.getAttribute('fill')!==fill)node.setAttribute('fill',fill);
  if(node.getAttribute('stroke')!==stroke)node.setAttribute('stroke',stroke);
 }
 setLandingPath('landing-edge',palette&&!palette.originalTile?valid:'');
 setLandingPath('landing-face',valid);
 setLandingPath('landing-blocked',invalid);
 setLandingPath('landing-cross',cross);
 setLandingPath('landing-lines',clears);
 if(g.tutorial){
  for(const [key,node] of guideHoverCells){
   if(!attempted.has(key)){node.classList.remove('preview-attempt');guideHoverCells.delete(key);}
  }
  const board=arena(g);
  for(const key of attempted){
   const tile=board.map.get(key);
   if(!tile||guideHoverCells.has(key))continue;
   const node=$('tiles').querySelector(`[data-q="${tile.q}"][data-r="${tile.r}"]`);
   if(node){node.classList.add('preview-attempt');guideHoverCells.set(key,node);}
  }
 }
 floater.classList.toggle('invalid-drag',Boolean(piece&&!placement));
 for(const cell of $('fx').querySelectorAll('[data-cleared]')){
  const key=cell.dataset.cleared;
  cell.toggleAttribute('hidden',g.board.has(key)||attempted.has(key));
 }
 queueFitWarning(placement);
 paintFoeAim(placement?.hits);
 paintForecast(placement);
}
function positionTutorialArrow(guide=lesson(g)){
 const arrow=$('tutorial-arrow');
 if(!g.tutorial||!guide){arrow.hidden=true;return;}
 let x,y,angle=0;
 if(drag?.moved){
  const matrix=svg.getScreenCTM();
  if(!matrix||!svg.querySelector('.hex[data-guide="anchor"]')){arrow.hidden=true;return;}
  const [boardX,boardY]=pos(guide.q,guide.r);
  const [centerX,centerY]=pos(0,0);
  ({x,y}=new DOMPoint(boardX,boardY).matrixTransform(matrix));
  if(guide.q!==0||guide.r!==0){
   const step=Math.PI/4;
   angle=Math.round(Math.atan2(boardX-centerX,centerY-boardY)/step)*45;
  }
 }else{
  const portrait=$('pet-cat');
  const pointAtPortrait=guide.rotate&&portrait.classList.contains('guide-ready')&&g.rotationSlot==null;
  const target=pointAtPortrait?portrait:$('hand').querySelector(`button[data-i="${guide.i}"]:enabled`);
  if(!target){arrow.hidden=true;return;}
  const box=target.getBoundingClientRect();
  x=box.left+box.width/2;
  y=box.top-3;
 }
 arrow.style.left=x+'px';
 arrow.style.top=y+'px';
 arrow.style.setProperty('--arrow-angle',angle+'deg');
 arrow.hidden=false;
}
window.addEventListener('resize',()=>positionTutorialArrow());
window.addEventListener('scroll',()=>positionTutorialArrow(),{passive:true});
function energyNote(v){
 if(!v?.awards?.length)return '';
 const receivers=g.team.filter(id=>v.awards.some(award=>award.id===id));
 return `${v.awards.length} 條同色線：`+receivers.map(id=>`${labCharacters[id].name}${v.energy[id]?' +'+v.energy[id]:' 已滿'}`).join('、');
}
function paintForecast(v){
 if(!g.lab)return;
 for(const card of $('lab-team').querySelectorAll('[data-member]')){
  const plus=v?.energy?.[card.dataset.member]??0;
  card.dataset.forecast=String(plus>0);
 }
 const forecast=v?.awards?.length?'預覽 '+energyNote(v):'';
 if($('lab-forecast').textContent!==forecast)$('lab-forecast').textContent=forecast;
}
const counterFlight=175,damageNotice=620,damageDuration=counterFlight+damageNotice;
let damagedHeart=-1,damageTimer,shownHearts='';
function resetDamage(){
 clearTimeout(damageTimer);
 damagedHeart=-1;
 for(const id of ['hit-flash','ouch-burst'])$(id).classList.remove('fire');
 $('counter-trail').replaceChildren();
}
function showDamage(delay,attacker){
 resetDamage();
 damagedHeart=g.playerHp;
 const flight=reducedMotion.matches?0:counterFlight;
 const impactDelay=delay+flight;
 $('life').style.setProperty('--counter-delay',impactDelay+'ms');
 $('life').style.setProperty('--heart-fade-time',damageNotice+'ms');
 paintHearts();
 const heartBox=$('life').children[damagedHeart].getBoundingClientRect();
 const heartX=heartBox.x+heartBox.width/2;
 const hpBox=$('ouch-burst').parentElement.getBoundingClientRect();
 $('ouch-burst').style.setProperty('--heart-x',Math.max(23,Math.min(hpBox.width-23,heartX-hpBox.x))+'px');
 if(flight){
  const origin=foes[attacker].querySelector('.foe-counter-origin');
  const {x,y}=new DOMPoint(0,0).matrixTransform(origin.getScreenCTM());
  const d=`M${x} ${y} Q${x} ${(y+heartBox.bottom)/2-15} ${heartX} ${heartBox.bottom-3}`;
  const trail=$('counter-trail');
  trail.style.setProperty('--roll-time',flight+'ms');
  trail.style.setProperty('--roll-delay',delay+'ms');
  trail.style.setProperty('--roll-end',impactDelay+'ms');
  const thread='#e5c3ff';
  trail.style.setProperty('--thread',thread);
  trail.innerHTML=yarnThread(d)+`<g class="counter-yarn-ball" style="offset-path:path('${d}')">
   ${yarnBall('#a477cf',thread)}
  </g>`;
  const distance=trail.querySelector('.yarn-thread').getTotalLength();
  trail.style.setProperty('--roll-spin',`${distance/9}rad`);
 }
 for(const id of ['hit-flash','ouch-burst']){
  const element=$(id);
  element.style.setProperty('--counter-delay',impactDelay+'ms');
  void element.offsetWidth;
  element.classList.add('fire');
 }
 damageTimer=setTimeout(()=>{resetDamage();paintHearts();},impactDelay+damageNotice);
 return impactDelay;
}
function paintHearts(){
 const pending=g.bomb?.pending;
 const risky=g.playerHp===1&&(pending?pending.turns===1:readyAttackers(g).length>0);
 const state=`${g.playerHp}:${damagedHeart}:${risky}:${Boolean(pending)}`;
 if(shownHearts===state)return;
 shownHearts=state;
 $('life').classList.toggle('last-chance',risky);
 $('danger').hidden=!risky;
 $('danger').textContent=risky?(pending?'炸彈下回引爆！':'下回可能戰敗！先打倒準備攻擊的怪物。'):'';
 $('life').innerHTML=Array.from({length:5},(_,i)=>{
  const struck=i===damagedHeart;
  const style=struck?'heart-gone':i>=g.playerHp?'life-empty':risky&&i===0?'final-heart':'';
  const crack=struck?'<path class="heart-crack" d="m19 4-6 8 4 1-7 8"/>':'';
  return `<svg class="${style}" aria-hidden="true" viewBox="0 0 28 26">${i<g.playerHp||struck?heart(14,13,1):''}${crack}</svg>`;
 }).join('');
 $('life').setAttribute('aria-label','剩餘 '+g.playerHp+' 顆心');
}
let handBatch,shownHandRevision,handTurn,handRedrawn=false,turnBannerTimer,infoTimer,rotationAnnounced=false;
function paintHand(guide){
 const teaching=Boolean(g.tutorial), sequence=teaching?g.moves:g.hands;
 const hand=$('hand');
 const newDeal=sequence!==handBatch;
 if(newDeal||shownHandRevision!==g.handRevision){
  handBatch=sequence;
  shownHandRevision=g.handRevision;
  const slots=teaching?(guide?[guide.i]:[]):[...g.hand.keys()];
  hand.dataset.slots=slots.length;
  hand.innerHTML=slots.map((i,slot)=>{
   const h=g.hand[i], role=g.lab?labCharacters[pieceVisualRole(g,h)]:null;
   const name=teaching?guide.name:'手牌 '+(i+1)+(role?'，'+role.element+'屬性':'');
   const rotated=handTurn?.i===i;
   const art=h?`<svg class="${newDeal||handRedrawn?'deal-piece':''}" style="--deal-delay:${slot*32}ms" viewBox="0 0 120 80" aria-hidden="true">${drawHand(h,rotated?handTurn.before:null)}</svg>`:'';
   return `<button data-i="${i}" aria-label="${name}">${art}</button>`;
  }).join('');
  for(const button of hand.children)bindPress(button,event=>{
   if(skillOwner==='orange'&&event.pointerType==='mouse'&&event.detail)return;
    chooseSkillHand(+button.dataset.i);
  });
 }
 const options=charmStep==='hand'?skillHandOptions(g,skillOwner):[];
 const turnChoices=g.rotationSlot!=null?turnOptions(g):[];
 const pickingSkill=teaching&&guide?.rotate&&g.rotationSlot==null;
 for(const button of hand.children){
  const i=+button.dataset.i, occupied=Boolean(g.hand[i]), chosen=selected===i;
  button.disabled=!occupied||g.status!=='playing'||((charmStep!==''||pickingSkill)&&!options.includes(i));
  button.classList.toggle('skill-choice',options.includes(i));
  button.classList.toggle('turn-option',turnChoices.includes(i)&&g.rotationSlot!==i);
  button.classList.toggle('selected',chosen);
  button.setAttribute('aria-pressed',String(chosen));
  if(!occupied&&button.firstChild)button.replaceChildren();
 }
 positionRotationControls(guide);
}
function positionRotationControls(guide=lesson(g)){
 const hand=$('hand'),wrap=$('hand-wrap');
 const rotationIndex=[...hand.children].findIndex(button=>+button.dataset.i===g.rotationSlot);
 const controls=$('rotate-controls');
 controls.hidden=rotationIndex<0||g.status!=='playing';
 if(controls.hidden){wrap.removeAttribute('data-turn-toolbar');return;}
 $('turn-right').toggleAttribute('data-guide',Boolean(guide?.rotate&&rotationIndex>=0&&!preview(g,guide.i,guide.q,guide.r)));
 const button=hand.children[rotationIndex], art=button.querySelector('svg');
 wrap.toggleAttribute('data-turn-toolbar',!g.tutorial);
 const box=button.getBoundingClientRect(), reference=wrap.getBoundingClientRect();
 controls.style.setProperty('--rotate-left',`${(box.left+box.width/2)-reference.left}px`);
 if(!g.tutorial)return;
 const matrix=art?.getScreenCTM();
 const centers=handPositions(g.hand[g.rotationSlot].p);
 if(handTurn?.i===g.rotationSlot)centers.push(...handPositions(handTurn.before));
 const x=centers.map(([px,py])=>matrix?new DOMPoint(px,py).matrixTransform(matrix).x:NaN);
 const radius=matrix?Math.abs(matrix.a)*17:Infinity;
 const artLeft=Math.min(...x)-radius, artRight=Math.max(...x)+radius;
 const left=Math.min(artLeft,box.left)-26;
 const right=Math.max(artRight,box.right)+26;
 const side=left-22>=reference.left&&right+22<=reference.right;
 wrap.toggleAttribute('data-turn-toolbar',!side);
 if(side){
  controls.style.setProperty('--turn-left',`${left-reference.left}px`);
  controls.style.setProperty('--turn-right',`${right-reference.left}px`);
 }
}
window.addEventListener('resize',()=>positionRotationControls());
let lastBattleYarn,battleYarnSettleTimer;
function settleBattleYarn(){
 clearTimeout(battleYarnSettleTimer);
 if(lastBattleYarn!==undefined)$('score').textContent=String(lastBattleYarn);
}
document.addEventListener('visibilitychange',settleBattleYarn);
window.addEventListener('pageshow',settleBattleYarn);
reducedMotion.addEventListener('change',settleBattleYarn);
function battleYarnAmount(){
 if(!cabinRun||cabinRun.practice||g.tutorial||g.icePreview||!recordsFormalPlay())return 0;
 if(cabinRun.settlement?.paidRun)return cabinRun.settlement.award;
 if(g.status==='won')return cabinReward(g);
 if(g.status==='lost')return cabinReward(g,true);
 return g.entryYarn??0;
}
function paintBattleYarn(){
 const value=battleYarnAmount();
 if(value===lastBattleYarn)return;
 clearTimeout(battleYarnSettleTimer);
 const node=$('score');
 const target=String(value);
 if(lastBattleYarn===undefined||value<lastBattleYarn||reducedMotion.matches||document.hidden){
  node.textContent=target;
 }else{
  const prior=String(lastBattleYarn).padStart(target.length,'0');
  node.innerHTML=Array.from(target,(digit,index)=>{
   const from=Number(prior[index]), steps=(Number(digit)-from+10)%10;
   if(!steps)return `<span class="score-digit" aria-hidden="true">${digit}</span>`;
   const strip=Array.from({length:steps},(_,n)=>`<span data-rolling="${(from+n)%10}"></span>`).join('');
   return `<span class="score-digit" aria-hidden="true"><span class="score-reel" style="--reel-offset:${-1.18*steps}em">${strip}<span>${digit}</span></span></span>`;
  }).join('');
  battleYarnSettleTimer=setTimeout(settleBattleYarn,380);
 }
 lastBattleYarn=value;
 node.setAttribute('aria-label',value+' 捲毛線');
}
$('score').addEventListener('animationend',event=>{
 if(event.animationName==='score-reel')settleBattleYarn();
});
function paint(){
 paintHearts();
 $('pause').disabled=g.status!=='playing';
 $('reset').disabled=g.status!=='playing'||(!g.moves&&selected<0);
 $('level').textContent=g.tutorial?'新手教學':g.lab?'試玩':g.icePreview?'第 6 關預覽':`第 ${g.level} 關`;
 $('level').setAttribute('aria-label',g.tutorial?'新手教學':g.lab?'機制試玩，冰霜王':g.icePreview?'冰原第 6 關預覽':'第 '+g.level+' 關，'+stageNames[g.level]);
 paintBattleYarn();
 $('seed').textContent='試玩牌序：'+seed;
 const guide=lesson(g);
 const takingSkill=Boolean(guide?.rotate);
 paintPortraits(takingSkill);
 paintHand(guide);
 $('info').textContent=last;
 paintBoard();
 paintLab();
 paintSkillTip();
}
function paintPortraits(takingSkill){
 const orangePortrait=portraitButtons.orange.querySelector('.pet-portrait');
 const mature=growthOf('orange').mature;
 if(orangePortrait.querySelector('[data-orange-growth]')?.dataset.orangeGrowth!==(mature?'mature':'young')){
  orangePortrait.innerHTML=orangeHudPortrait(mature)+orangeHover();
 }
 for(const [slot,button] of Object.entries(portraitButtons)){
  const id=slot==='blue'?partnerId():slot;
  const role=labCharacters[id], energy=g.energy[id];
  const meter=portraitMeters[slot], occupied=!first&&!g.lab&&energy!==undefined;
  const ready=occupied&&!charmStep&&canActivateSkill(id);
  const charging=occupied&&(energy<labRules.energyMax||hasPendingEnergy(id));
  button.disabled=!occupied||g.status!=='playing'||(g.tutorial&&!ready);
  button.classList.toggle('guide-ready',g.tutorial&&takingSkill&&ready);
  button.toggleAttribute('data-skill-charging',charging);
  button.toggleAttribute('data-skill-ready',ready&&!charging);
  if(occupied)button.setAttribute('aria-label',`${role.name}，能量 ${energy}／${labRules.energyMax}，${role.skill}`);
  meter.hidden=!occupied;
  if(occupied)paintEnergy(meter,energy,id);
 }
}
function paintLab(){
 $('lab-panel').hidden=!g.lab;
 $('charm-slots').toggleAttribute('hidden',charmStep!=='spot');
 if(!g.lab)return;
 for(const card of $('lab-team').querySelectorAll('[data-member]')){
  const id=card.dataset.member,button=card.querySelector('button');
  const ready=!charmStep&&canActivateSkill(id);
  const charging=g.energy[id]<labRules.energyMax||hasPendingEnergy(id);
  button.toggleAttribute('data-skill-charging',charging);
  button.toggleAttribute('data-skill-ready',ready&&!charging);
  paintEnergy(card.querySelector('.lab-meter'),g.energy[id],id);
  button.disabled=!ready;
 }
 $('lab-cancel').hidden=!charmStep&&g.rotationSlot==null;
 $('lab-target').hidden=charmStep!=='target';
  $('lab-status').textContent=charmStep==='target'?'先選擇要移動的敵人。':charmStep==='spot'?'點選一個盤外空位。':charmStep==='hand'?`點選亮起的手牌，使用${labCharacters[skillOwner].skill}。`:
  g.iceRounds?`❄ ${g.iceRounds}`:'';
}
const energyFlights=new Map();
const energyKey=(id,slot)=>`${id}:${slot}`;
function hasPendingEnergy(id){return Array.from(energyFlights.values()).some(flight=>flight.id===id);}
function paintEnergy(meter,amount,id){
 const pending=Array.from({length:labRules.energyMax},(_,slot)=>energyFlights.has(energyKey(id,slot)));
 const display=`${id}:${amount}:${pending.join(',')}`;
 if(meter.dataset.display===display)return;
 meter.dataset.display=display;
 meter.innerHTML=`<span class="sr-only">能量 ${amount}／${labRules.energyMax}</span>`+
  pending.map((waiting,i)=>{
   const lit=i<amount&&!waiting;
   const palette=lit&&rolePalette(id);
   if(palette)return roleTileIcon(id,`class="energy-pip lit" data-slot="${i}"`);
   return atlasFrame(lit?'charge-full':'charge-empty',`class="energy-pip${lit?' lit':''}" data-slot="${i}"${waiting?' data-pending':''}`);
  }).join('');
}
function reserveEnergyFlights(grants){
 if(reducedMotion.matches)return [];
 return (grants??[]).map(grant=>{
  const flight={...grant,key:energyKey(grant.id,grant.slot)};
  energyFlights.set(flight.key,flight);
  return flight;
 });
}
function cancelEnergyFlights(id){
 for(const [key,flight] of energyFlights){
  if(id&&flight.id!==id)continue;
  energyFlights.delete(key);
  flight.animation?.cancel();
  flight.node?.remove();
 }
}
function launchEnergyFlights(flights,clear){
 const transform=svg.getScreenCTM();
 for(const flight of flights){
  const {id,slot,source,key}=flight;
  const meter=g.lab?$('lab-team').querySelector(`[data-member="${id}"] .lab-meter`):portraitMeters[portraitSlot(id)];
  const target=meter?.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();
  const land=()=>{
   if(energyFlights.get(key)!==flight)return;
   energyFlights.delete(key);
   flight.node?.remove();
   if(g.lab)paintLab();else paintPortraits(Boolean(lesson(g)?.rotate));
  };
  if(!transform||!target?.width){land();continue;}
  const [x,y]=pos(source.q,source.r);
  const from=new DOMPoint(x,y).matrixTransform(transform);
  const dx=target.left+target.width/2-from.x,dy=target.top+target.height/2-from.y;
  const node=document.createElement('span');
  node.className='energy-flight';
  node.dataset.member=id;
  node.dataset.slot=String(slot);
  node.dataset.line=flight.line;
  const color=labCharacters[id].color;
  const palette=rolePalette(id);
  node.innerHTML=palette?roleTileIcon(id):atlasFrame(tileFrames[color]??'hex-amber');
  node.style.left=`${from.x-7.5}px`;
  node.style.top=`${from.y-8}px`;
  $('energy-flights').append(node);
  flight.node=node;
  flight.animation=node.animate([
   {opacity:0,transform:'scale(.78)'},
   {opacity:1,transform:`translate(${dx*.16}px, ${dy*.13-13}px) scale(1)`,offset:.24},
   {opacity:1,transform:`translate(${dx}px, ${dy}px) scale(.9)`},
  ],{duration:300,delay:Math.max(26,clear?.arrival.get(source.k)??0),easing:'cubic-bezier(.22,.58,.35,1)',fill:'both'});
  flight.animation.onfinish=land;
 }
}
function mountLabTeam(){
 const team=$('lab-team');
 team.hidden=!g.lab;
 team.innerHTML=g.lab?g.team.map(id=>{
  const role=labCharacters[id];
  const portrait=id==='orange'?orangeHudPortrait(growthOf('orange').mature):partnerPortrait(id);
  return `<div class="lab-seat" data-member="${id}"><button type="button" aria-label="${role.name}，${role.skill}">
   <span class="lab-avatar">${portrait}</span>
   </button><span class="lab-meter energy-pips" aria-live="polite"></span></div>`;
 }).join('')+(g.team.length===1?`<div class="lab-seat lab-empty" aria-hidden="true">${atlasFrame('seat-empty','class="empty-portrait"')}</div>`:''):'';
 for(const card of team.querySelectorAll('[data-member]'))bindPress(card.querySelector('button'),()=>startSkill(card.dataset.member));
}
function handPositions(points){
 const a=points.map(([q,r])=>[35.5*(q+r/2),30.7*r]);
 const offset=j=>(Math.max(...a.map(p=>p[j]))+Math.min(...a.map(p=>p[j])))/2;
 const x=60-offset(0),y=42-offset(1);
 return a.map(([q,r])=>[q+x,r+y]);
}
function drawHand(h,before){
 const visualRole=pieceVisualRole(g,h),role=g.lab?labCharacters[visualRole]:null;
 const original=before?handPositions(before):null;
 return handPositions(h.p).map(([cx,cy],i)=>{
  const symbol=role?`<text x="${cx}" y="${cy+3}" text-anchor="middle" fill="${pieceRoleInk(h.c,visualRole)}" font-size="9">${role.mark}</text>`:'';
  const tile=clothTile(cx,cy,19.25,h.c,undefined,visualRole)+symbol;
  return original?`<g class="reposition-cell" style="--turn-x:${original[i][0]-cx}px;--turn-y:${original[i][1]-cy}px">${tile}</g>`:tile;
 }).join('');
}
const arenaHitPoints=new WeakMap();
function captureBoardTransform(){
 return svg.getScreenCTM()?.inverse();
}
function coords(event,dy=0,inverse=captureBoardTransform()){
 if(!inverse)return null;
 const point=new DOMPoint(event.clientX,event.clientY+dy).matrixTransform(inverse);
 const board=arena(g);
 if(!arenaHitPoints.has(board)){
  arenaHitPoints.set(board,board.cells.map(cell=>({cell,position:pos(cell.q,cell.r)})));
 }
 let nearest=null,distance=26**2;
 for(const {cell,position:[x,y]} of arenaHitPoints.get(board)){
  const candidate=(x-point.x)**2+(y-point.y)**2;
  if(candidate<distance){distance=candidate;nearest=cell;}
 }
 return nearest;
}
function clearFeedback(){
 clearTimeout(feedbackTimer);
 struck=[];
 rogue=[];
 for(const node of foes)node.classList.remove('struck','lunge','reacting');
 $('impact').replaceChildren();
}
const boardNoticeDuration=820;
let boardNoticeTimer;
function clearBoardNotice(){
 clearTimeout(boardNoticeTimer);
 $('board-notice').replaceChildren();
 $('board-notice-status').textContent='';
}
function showBoardNotice(count,detail,detailAt=0,{duration=boardNoticeDuration,heartsLost=0}={}){
 clearBoardNotice();
 const notice=$('board-notice'),chain=streak;
 function show(message,lineCount){
  const cells=arena(g).cells.map(({q,r})=>pos(q,r));
  const x=cells.map(([x])=>x),y=cells.map(([,y])=>y);
  const center=new DOMPoint((Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2)
   .matrixTransform(svg.getScreenCTM());
  const wrap=$('battle-board-wrap').getBoundingClientRect();
  notice.style.setProperty('--board-notice-x',(center.x-wrap.left)+'px');
  notice.style.setProperty('--board-notice-y',(center.y-wrap.top)+'px');
  const label=document.createElement('div');
  label.className='board-notice-text';
  label.toggleAttribute('data-detail',!lineCount);
  if(!lineCount)label.style.setProperty('--notice-duration',duration+'ms');
  if(lineCount){
   const number=document.createElement('span');
   number.className='notice-number';
   number.textContent=lineCount;
   label.append('消除 ',number,' 線');
   if(chain>1){
    const combo=document.createElement('div');
    combo.className='notice-combo';
    combo.textContent='連消 ×'+chain;
    label.append(combo);
   }
  }else{
   for(const line of message.split('　')){
    const row=document.createElement('div');
    row.textContent=line;
    label.append(row);
   }
   if(heartsLost){
    const damage=document.createElement('span');
    damage.className='notice-hp';
    damage.setAttribute('aria-hidden','true');
    damage.innerHTML=atlasFrame('heart');
    damage.append('−'+heartsLost);
    label.lastElementChild.append(damage);
   }
  }
  notice.replaceChildren(label);
  $('board-notice-status').textContent=lineCount?'消除 '+lineCount+' 線':
   heartsLost?`${message}，失去 ${heartsLost} 顆心。`:message;
 }
 const delay=count>1?Math.max(0,Math.ceil(burstUntil-performance.now())):count?0:detailAt;
 const nextDetail=Math.max(delay+boardNoticeDuration,detailAt);
 const showFirst=()=>{
  show(detail,count);
  if(count&&detail){
   boardNoticeTimer=setTimeout(()=>{
    show(detail,0);
    boardNoticeTimer=setTimeout(clearBoardNotice,duration);
   },nextDetail-delay);
  }else boardNoticeTimer=setTimeout(clearBoardNotice,count?boardNoticeDuration:duration);
 };
 if(delay)boardNoticeTimer=setTimeout(showFirst,delay);
 else showFirst();
 return count?(detail?nextDetail+duration:delay+boardNoticeDuration):delay+duration;
}
const clearVoiceData=JSON.parse($('line-voice-data').textContent);
const effectsMuteKey=saveKey('furball-mute-effects');
const masterVolumeKey=saveKey('furball-master-volume-v01');
let signAudio,effectsBus,masterGain,clearVoiceBuffers,clearVoiceSource,hurtPopBuffer,effectsMuted=false;
let masterVolume=100,lastAudibleVolume=100;
let musicAllowed=false,musicGain,musicCue,musicRequest;
const musicBuffers=new Map(),musicOffsets=new Map();
const soundtrack=JSON.parse($('approved-soundtrack').textContent);
const coverSwishData={"orange-cat":{"wav":"./assets/1160e6d733e6bb524cf4.wav","impactMs":236},"bomb-king":{"wav":"./assets/d7f0f9cf42ad25257da7.wav","impactMs":301},"title-logo":{"wav":"./assets/e1f51705444562c4be11.wav","impactMs":246}};
const coverSwishLevel=.14;
let coverTrack='lobby',coverMusicOffset=0,coverSoundAttempted=false,coverSoundsArmed=false;
const coverSwishBuffers=new Map(),coverSwishSources=new Set();
try{
 effectsMuted=localStorage.getItem(effectsMuteKey)==='1';
 const saved=JSON.parse(localStorage.getItem(masterVolumeKey));
 if(Number.isInteger(saved?.volume)&&saved.volume>=0&&saved.volume<=100)masterVolume=saved.volume;
 if(Number.isInteger(saved?.lastAudible)&&saved.lastAudible>0&&saved.lastAudible<=100)lastAudibleVolume=saved.lastAudible;
}catch{}
function saveMasterVolume(){
 try{localStorage.setItem(masterVolumeKey,JSON.stringify({volume:masterVolume,lastAudible:lastAudibleVolume}));}catch{}
}
function paintMasterVolume(){
 const slider=$('master-volume');
 slider.value=masterVolume;
 slider.setAttribute('aria-valuetext',masterVolume+'%');
 $('master-volume-value').textContent=masterVolume+'%';
 slider.parentElement.style.setProperty('--volume-level',masterVolume+'%');
 $('effects-toggle').setAttribute('aria-pressed',String(effectsMuted));
 $('effects-toggle').setAttribute('aria-label',effectsMuted?'取消遊戲靜音':'遊戲聲音靜音');
 if(masterGain)masterGain.gain.value=effectsMuted?0:masterVolume/100;
}
function enableCoverAudio(){
 if(!first||document.hidden||$('intro').hidden)return;
 musicAllowed=true;
 if(effectsMuted||masterVolume===0)return;
 prepareClearAudio({preloadEffects:false});
 syncMusic();
}
paintMasterVolume();
$('master-volume').addEventListener('input',event=>{
 masterVolume=event.target.valueAsNumber;
 if(masterVolume>0)lastAudibleVolume=masterVolume;
 paintMasterVolume();
 saveMasterVolume();
 if(event.isTrusted)enableCoverAudio();
 syncMusic();
});
$('master-volume').addEventListener('change',event=>{
 if(event.isTrusted)enableCoverAudio();
});
bindPress($('effects-toggle'),event=>{
 effectsMuted=!effectsMuted;
 if(!effectsMuted&&masterVolume===0){masterVolume=lastAudibleVolume;saveMasterVolume();}
 paintMasterVolume();
 if(effectsBus)effectsBus.gain.value=Number(!effectsMuted);
 if(effectsMuted)clearVoiceSource?.stop();
 if(first&&event.isTrusted)enableCoverAudio();
 else if(!effectsMuted&&musicAllowed)prepareClearAudio();
 syncMusic();
 try{localStorage.setItem(effectsMuteKey,effectsMuted?'1':'0');}catch{}
});
function loadGameAudio(url){
 return fetch(url).then(response=>{
  if(!response.ok)throw new Error('Audio HTTP '+response.status);
  return response.arrayBuffer();
 }).then(bytes=>signAudio.decodeAudioData(bytes));
}
function prepareClearAudio({preloadEffects=true}={}){
 if(effectsMuted)return;
 try{
  if(!signAudio){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   signAudio=new Audio();
   masterGain=signAudio.createGain();
   masterGain.gain.value=masterVolume/100;
   masterGain.connect(signAudio.destination);
   effectsBus=signAudio.createGain();
   effectsBus.connect(masterGain);
   musicGain=signAudio.createGain();
   musicGain.gain.value=.17;
   musicGain.connect(masterGain);
   signAudio.addEventListener('statechange',syncMusic);
  }
  if(signAudio.state!=='running')signAudio.resume().catch(()=>{});
  if(!preloadEffects)return;
  clearVoiceBuffers??=clearVoiceData.map(url=>loadGameAudio(url).catch(()=>null));
  hurtPopBuffer??=loadGameAudio($('hurt-pop-data').textContent).catch(()=>null);
 }catch{}
}
function desiredMusic(){
 if(!musicAllowed||effectsMuted||masterVolume===0||adOn||document.hidden||$('pause-menu').open||signAudio?.state!=='running')return null;
 return first?coverTrack:!$('cabin').hidden?'lobby':'battle';
}
function syncMusic(){
 const track=desiredMusic(),cover=first;
 if(!track||!cover)stopCoverSwishes();
 if(musicCue&&(musicCue.track!==track||musicCue.cover!==cover)){
  const elapsed=signAudio.currentTime-musicCue.started+musicCue.offset;
  if(musicCue.cover)coverMusicOffset=elapsed%musicCue.source.buffer.duration;
  else musicOffsets.set(musicCue.track,elapsed%musicCue.source.buffer.duration);
  musicCue.source.onended=null;
  musicCue.source.stop();
  musicCue.source.disconnect();
  musicCue=null;
 }
 if(!track){musicRequest=null;return;}
 if(musicCue||(musicRequest?.track===track&&musicRequest.cover===cover))return;
 if(!musicBuffers.has(track)){
  musicBuffers.set(track,loadGameAudio(soundtrack[track]).catch(()=>null));
 }
 const request={track,cover};
 musicRequest=request;
 musicBuffers.get(track).then(buffer=>{
  if(musicRequest!==request)return;
  musicRequest=null;
  if(!buffer||desiredMusic()!==track||first!==cover)return;
  const source=signAudio.createBufferSource(),offset=cover?coverMusicOffset:musicOffsets.get(track)??0;
  source.buffer=buffer;
  source.loop=!cover;
  source.connect(musicGain);
  if(cover)source.onended=()=>{
   if(musicCue?.source!==source)return;
   source.disconnect();
   musicCue=null;
   coverTrack=track==='lobby'?'battle':'lobby';
   coverMusicOffset=0;
   syncMusic();
  };
  source.start(0,offset);
  musicCue={track,source,offset,cover,started:signAudio.currentTime};
 }).catch(()=>{if(musicRequest===request)musicRequest=null;});
}
function stopCoverSwishes(){
 coverSoundsArmed=false;
 for(const source of coverSwishSources)source.stop();
 coverSwishSources.clear();
}
coverStage.addEventListener('click',async event=>{
 if(!first||!event.isTrusted||event.target.closest('button'))return;
 enableCoverAudio();
 if(effectsMuted||masterVolume===0||reducedMotion.matches||!signAudio||coverSoundAttempted)return;
 coverSoundAttempted=true;
 try{
  await Promise.all([coverArtReady,...Object.entries(coverSwishData).map(async ([layer,{wav}])=>{
   coverSwishBuffers.set(layer,await loadGameAudio(wav));
  })]);
 }catch{return;}
 if(!first||!desiredMusic()||reducedMotion.matches)return;
 coverStage.removeAttribute('data-ready');
 void coverStage.offsetWidth;
 coverSoundsArmed=true;
 coverStage.dataset.ready='';
});
coverStage.addEventListener('animationstart',event=>{
 if(!coverSoundsArmed||reducedMotion.matches||!first||!desiredMusic())return;
 const id=event.target.dataset.coverLayer;
 const buffer=coverSwishBuffers.get(id);
 if(!buffer)return;
 const animation=event.target.getAnimations().find(item=>item.animationName===event.animationName);
 const timing=animation?.effect.getComputedTiming();
 if(!timing)return;
 // The wind leads into the low impact at the visual resting position.
 const remainingMs=timing.endTime-timing.localTime;
 const leadMs=remainingMs-coverSwishData[id].impactMs;
 if(leadMs<0)return;
 const source=signAudio.createBufferSource(),gain=signAudio.createGain();
 source.buffer=buffer;
 gain.gain.value=coverSwishLevel;
 source.connect(gain).connect(effectsBus);
 coverSwishSources.add(source);
 source.onended=()=>{
  coverSwishSources.delete(source);
  source.disconnect();
  gain.disconnect();
 };
 source.start(signAudio.currentTime+leadMs/1000);
 if(id==='title-logo')coverSoundsArmed=false;
});
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)stopCoverSwishes();});
function duckMusic(gain){
 if(musicGain&&signAudio.state==='running')musicGain.gain.setTargetAtTime(gain,signAudio.currentTime,.06);
}
document.addEventListener('visibilitychange',()=>{
 if(first&&!document.hidden&&!$('intro').hidden)enableCoverAudio();
 else syncMusic();
});
new MutationObserver(syncMusic).observe($('pause-menu'),{attributes:true,attributeFilter:['open']});
function playClearVoice(count){
 if(!count||count>clearVoiceData.length||effectsMuted)return;
 prepareClearAudio();
 const round=g,turn=g.moves;
 clearVoiceBuffers?.[count-1].then(buffer=>{
  if(!buffer||effectsMuted||signAudio.state!=='running'||g!==round||g.moves!==turn)return;
  clearVoiceSource?.stop();
  const source=signAudio.createBufferSource();
  source.buffer=buffer;
  // Only Nice, Double and Triple are quieter. Quadruple keeps the original level.
  const cueGain=count<=3?signAudio.createGain():null;
  if(cueGain){
   cueGain.gain.value=.70;
   cueGain.connect(effectsBus);
  }
  source.connect(cueGain??effectsBus);
  source.onended=()=>{
   if(clearVoiceSource===source){clearVoiceSource=null;duckMusic(.17);}
   source.disconnect();
   cueGain?.disconnect();
  };
  duckMusic(.065);
  source.start();
  clearVoiceSource=source;
 }).catch(()=>{});
}
function playHurtPop(delay=0){
 if(effectsMuted)return;
 prepareClearAudio();
 const round=g;
 setTimeout(()=>{
  hurtPopBuffer?.then(buffer=>{
   if(!buffer||effectsMuted||signAudio.state!=='running'||g!==round)return;
   const source=signAudio.createBufferSource();
   source.buffer=buffer;
   source.connect(effectsBus);
   source.onended=()=>source.disconnect();
   source.start();
  });
 },delay);
}
const signTimers=new Set();
const burstLead=34, burstDuration=550;
let burstUntil=0, bossCueTimer, iceReveal, bombAnimation;
function clearBossCue(){
 clearTimeout(bossCueTimer);
 if(iceReveal)clearTimeout(iceReveal.timer);
 iceReveal=null;
 $('boss-cue').replaceChildren();
 if(bombAnimation){
  clearTimeout(bombAnimation.timer);
  bombAnimation.node.remove();
  bombAnimation=undefined;
  $('hand').inert=false;
 }
}
function bombIcon(){
 return `<g transform="scale(1.25)">${yarnBall('#ef9536','#fff0b4')}
  <path d="M3-8q3-6 8-7" fill="none" stroke="#65384a" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M11-19v7m-4-3h8" fill="none" stroke="#fff1aa" stroke-width="1.6" stroke-linecap="round"/>
 </g>`;
}
const bombTimerScale=.84,bombTimerLeft=-15,bombTimerRight=16,bombTimerTop=-17;
function bombWithTimer(turns,offsetX=bombTimerLeft,offsetY=bombTimerTop){
 return `<g class="bomber-armed-icon">${bombIcon()}</g>
 <g class="bomber-fuse-dial" transform="translate(${offsetX} ${offsetY}) scale(${bombTimerScale})"
  data-warning="${turns===1?'lead':''}">${battleTimerFace(turns)}</g>`;
}
function paintPlantedBomb(){
 const layer=$('planted-bomb');
 const bomb=bombAnimation?.planting?null:g.bomb?.pending;
 if(!bomb){
  layer.setAttribute('aria-hidden','true');
  layer.replaceChildren();
  return;
 }
 const [x,y]=pos(bomb.center.q,bomb.center.r);
 layer.removeAttribute('aria-hidden');
 const bounds=svg.viewBox.baseVal;
 const faceY=Math.max(bounds.y+16,y+bombTimerTop);
 const left=x+bombTimerLeft,right=x+bombTimerRight;
 const field=arena(g),marked=new Set(bomb.cells.map(cell=>cell.k));
 const boss=bomberLayout(field.targets[bomb.attacker]);
 const blocked=field.cells.some(({q,r,k})=>{
  if(k===bomb.center.k&&k!==g.pairHeart?.key)return false;
  return (g.board.has(k)||k===g.pairHeart?.key||marked.has(k))&&timerOverlaps(left,faceY,...pos(q,r),19,21);
 })||timerOverlaps(left,faceY,boss.x,boss.y,24,31)
  ||timerOverlaps(left,faceY,boss.x+boss.badgeX,boss.y+bomberBadgeY,16,19);
 const faceX=left>=bounds.x+14&&!blocked?left:Math.min(right,bounds.x+bounds.width-14);
 layer.setAttribute('aria-label',`炸彈，${bomb.turns} 回合後爆炸`);
 layer.innerHTML=bomb.cells.map(({q,r})=>{
  const [cx,cy]=pos(q,r);
  return `<polygon class="bomber-armed-cell" points="${points(cx,cy,23.7)}"/>`;
 }).join('')+`<g class="bomber-bomb-marker" transform="translate(${x} ${y})">
  ${bombWithTimer(bomb.turns,faceX-x,faceY-y)}
 </g>`;
}
function paintBomberAttack(bomb,at,planting=false){
 const stage=g,turn=g.moves;
 const [x,y]=pos(bomb.center.q,bomb.center.r);
 const cutTime=planting&&bomberArt.cutIn?(reducedMotion.matches?1250:1600):0;
 const flight=planting?(reducedMotion.matches?110:510):0;
 const fade=planting?0:reducedMotion.matches?275:670;
 const launch=at+cutTime,impact=launch+flight;
 const finish=impact+fade;
 if(cutTime)bossCueTimer=setTimeout(()=>{
  if(g!==stage||g.moves!==turn)return;
  const cue=document.createElement('img');
  cue.src=bomberArt.cutIn.src;
  cue.alt='吃我炸彈';
  cue.className='bomber-cut-in';
  cue.style.setProperty('--bomber-cut-duration',cutTime+'ms');
  $('boss-cue').replaceChildren(cue);
  setTimeout(()=>cue.remove(),cutTime);
 },at);
 const fx=document.createElementNS(svg.namespaceURI,'g');
 fx.dataset.bombFx=bomb.center.k;
 fx.dataset.phase=planting?'throw':'blast';
 fx.setAttribute('aria-hidden','true');
 let travel='';
 if(planting){
  const {x:bossX,y:bossY,side}=bomberLayout(arena(g).targets[bomb.attacker]);
  const from=[bossX+side*bomberLaunch[0],bossY+bomberDrop+bomberLaunch[1]];
  fx.style.setProperty('--bomb-x',x-from[0]+'px');
  fx.style.setProperty('--bomb-y',y-from[1]+'px');
  travel=`<g class="bomber-projectile" transform="translate(${from.join(' ')})">
   <g class="bomber-flight">${bombWithTimer(bomb.turns)}</g>
  </g>`;
 }
 fx.style.setProperty('--bomb-launch',launch+'ms');
 fx.style.setProperty('--bomb-impact',impact+'ms');
 fx.style.setProperty('--bomb-flight',flight+'ms');
 fx.style.setProperty('--bomb-fade',fade+'ms');
 const targets=bomb.cells.map(cell=>{
  const [cx,cy]=pos(cell.q,cell.r);
  return planting?`<polygon class="bomber-target" points="${points(cx,cy,23.7)}"/>`:
   `<g data-cleared="${cell.k}" class="bomber-cleared-tile">${clothTile(cx,cy,25.1,cell.color,undefined,cell.visualRole)}</g>`;
 }).join('');
 const blast=planting?'':`<g transform="translate(${x} ${y})">
  <g class="bomber-armed-icon bomber-fuse-out">${bombIcon()}</g>
  <g class="bomber-blast">
   <circle r="12" fill="#ffc26ab3" stroke="#ffeed4" stroke-width="2"/>
   <circle r="19" fill="none" stroke="#ffc265" stroke-width="2" stroke-dasharray="4 3"/>
   <path d="M0-22v4m0 36v4M-22 0h4m36 0h4M-16-16l3 3m26 26 3 3m-32 0 3-3m26-26 3-3"
    fill="none" stroke="#fff1ad" stroke-width="2.5" stroke-linecap="round"/>
  </g>
 </g>`;
 fx.innerHTML=targets+travel+blast;
 $('fx').append(fx);
 $('hand').inert=true;
 const timer=setTimeout(()=>{
  if(bombAnimation?.node!==fx)return;
  fx.remove();
  bombAnimation=undefined;
  $('hand').inert=false;
  if(planting)paintPlantedBomb();
 },finish+35);
 bombAnimation={node:fx,timer,finishesAt:performance.now()+finish+35,planting};
 return impact;
}
function queueBossCue(at,impactAt){
 const round=g, turn=g.moves;
 const portrait=`<svg class="boss-portrait" viewBox="-28 -38 56 48" aria-hidden="true">
  <path d="M-28 14Q-26-4 0-4Q26-4 28 14" fill="#3a748f" stroke="#94d5e7" stroke-width="2"/>
  <path d="${yarnBody}" fill="#75a3c9" stroke="#2c5476" stroke-width="2"/>
  <path class="yarn-wrap" d="M-18-9Q-12-19-4-19 M-16-4Q-5 4 12 5 M-12 2Q-4 7 7 6 M12-16Q20-11 19-5"/>
  <path class="boss-crown" transform="translate(0 -5)" d="${crownPath}"/><circle cy="-20" r="2.4" fill="#528ead"/>
  <ellipse cx="-7" cy="-7" rx="3.7" ry="4.8" fill="#f2fbff"/><ellipse cx="7" cy="-7" rx="3.7" ry="4.8" fill="#f2fbff"/>
  <circle cx="-6" cy="-6" r="2" fill="#293b59"/><circle cx="8" cy="-6" r="2" fill="#293b59"/>
  <path d="M-3 0Q0 4 3 0" stroke="#2b4e76" stroke-width="2" stroke-linecap="round" fill="none"/>
 </svg>`;
 bossCueTimer=setTimeout(()=>{
  if(g!==round||g.moves!==turn||g.status!=='playing')return;
  const cue=document.createElement('div');
  cue.className='boss-cut-in';
  cue.innerHTML=portrait+'<strong class="boss-skill-word">霜紋封格</strong>';
  $('boss-cue').replaceChildren(cue);
  setTimeout(()=>cue.remove(),reducedMotion.matches?250:390);
 },at);
 iceReveal={round,timer:setTimeout(()=>{
  iceReveal=null;
  if(g===round&&g.moves===turn)paintBoard();
 },impactAt)};
}
function playLineNotes(count,finalBeat){
 if(effectsMuted||signAudio?.state!=='running')return;
 const context=signAudio, time=context.currentTime;
 const notes=count===2?[587,784]:[587,740,988];
 const beats=[0,.105,finalBeat/1000];
 notes.forEach((pitch,i)=>{
  const start=time+beats[i];
  const tone=context.createOscillator(), envelope=context.createGain();
  tone.type='sine';
  tone.frequency.setValueAtTime(pitch,start);
  envelope.gain.setValueAtTime(.0001,start);
  envelope.gain.exponentialRampToValueAtTime([.017,.023,.033][i],start+.01);
  envelope.gain.exponentialRampToValueAtTime(.0001,start+.10);
  tone.connect(envelope).connect(effectsBus);
  tone.start(start);
  tone.stop(start+.102);
 });
}
function burstScraps(count,finalBeat){
 const scraps=Array.from({length:count===2?8:16},(_,i)=>{
  const last=i>=8, degrees=i*137.5, angle=degrees*Math.PI/180;
  const x=Math.round(Math.cos(angle)*(last?128:94)), y=Math.round(Math.sin(angle)*(last?64:43));
  const color=['#ffe69c','#f2aad7','#c2f1cb','#fff4d1'][i%4];
  const style=`--x:${x}px;--y:${y}px;--turn:${degrees}deg;--w:${last?10:7}px;--h:${last?5:4}px;--fleck:${color};--beat:${last?finalBeat:0}ms`;
  return `<i class="${last?'line-end-fleck':'line-start-fleck'}" style="${style}"></i>`;
 }).join('');
 const sparks=count>2?[-15,15].map(dir=>`<i class="line-thread-spark" style="--x:${dir*8}px;--y:${dir*3}px;--turn:${dir}deg;--w:26px;--beat:${finalBeat}ms"></i>`).join(''):'';
 return scraps+sparks;
}
function queueLineSign(count,rollEnd){
 burstUntil=performance.now()+burstLead+(reducedMotion.matches?415:burstDuration);
 const finalBeat=Math.max(158,rollEnd-burstLead);
 const pending=setTimeout(()=>{
  signTimers.delete(pending);
  const sign=document.createElement('span');
  sign.className='line-celebration';
  sign.dataset.lines=count;
  const word={2:'DOUBLE',3:'TRIPLE',4:'QUADRUPLE'}[count]??count+' LINES';
  sign.innerHTML=`${burstScraps(count,finalBeat)}<strong class="line-word">${word}</strong>`;
  $('line-burst').replaceChildren(sign);
  playLineNotes(count,finalBeat);
  setTimeout(()=>sign.remove(),reducedMotion.matches?415:burstDuration);
 },burstLead);
 signTimers.add(pending);
}
const lessonCard=$('lesson-card');
let lessonCardTimer;
function showLessonCard(title,detail='',{wait=0,buttonLabel='繼續'}={}){
 surface.inert=true;
 $('lesson-card-title').textContent=title;
 $('lesson-continue').textContent=buttonLabel;
 const message=$('lesson-card-detail');
 message.textContent=detail;
 message.hidden=!detail;
 if(wait)lessonCardTimer=setTimeout(()=>lessonCard.showModal(),wait);
 else lessonCard.showModal();
}
function queueLessonCard(result,wait){
 if(!g.tutorial)return false;
 let copy;
 if(g.status==='won'){
  copy=['轉個彎，打倒了！','轉過的方塊補滿了貼著毛線怪的線，牠的最後一顆心消失了。'];
 }else if(g.energy.orange===labRules.energyMax){
  copy=['沒打中，能量滿了！','這條線沒貼到毛線怪。每消一條含橘色的線，橘捲會增加一點能量。'];
 }else if(result.hits.length){
  copy=['消線命中！','消掉的線貼到毛線怪，牠掉了 1 顆心。'];
 }else if(result.full.length){
  copy=['消線了，這次沒打中','這條線沒貼到毛線怪，牠的心沒有減少。'];
 }else if(g.moves===1){
  copy=['毛線怪亮起，牠下一回合要攻擊你啦！'];
 }
 if(!copy)return false;
 const [title,detail]=copy;
 showLessonCard(title,detail,{wait});
 return true;
}
lessonCard.addEventListener('cancel',event=>event.preventDefault());
bindPress(lessonCard,event=>{
 if(event.target===lessonCard){
  const box=lessonCard.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)return;
 }
 lessonCard.close();
 surface.inert=false;
 if(g.status==='won')finish();
 else{
  positionTutorialArrow();
  (lesson(g)?.rotate?$('pet-cat'):$('hand').querySelector('button'))?.focus({preventScroll:true});
 }
});
const bossMoveDuration=10_000,bossCountdownTime=5_000;
// "tick2.wav" by cemkalyoncu, CC0. https://opengameart.org/content/tick-and-tock
const bossTickData='./assets/04bac4bd61801e6dc1b2.wav';
let bossTickBuffer;
let bossMoveClock;
function playBossCountdownTick(clock,seconds){
 if(effectsMuted||!masterVolume||signAudio?.state!=='running')return;
 bossTickBuffer??=loadGameAudio(bossTickData).catch(()=>null);
 bossTickBuffer.then(buffer=>{
  if(!buffer||bossMoveClock!==clock||clock.seconds!==seconds||$('boss-move-clock').hidden||
   document.hidden||effectsMuted||!masterVolume||signAudio.state!=='running')return;
  const source=signAudio.createBufferSource();
  source.buffer=buffer;
  source.connect(effectsBus);
  source.onended=()=>source.disconnect();
  source.start();
 });
}
function stopBossMoveClock(){
 clearTimeout(bossMoveClock?.timer);
 bossMoveClock=undefined;
 $('boss-move-clock').hidden=true;
}
function beginBossMoveClock(inputDelay=0){
 stopBossMoveClock();
 if(first||!g.bomb||g.status!=='playing')return;
 bossMoveClock={round:g,remaining:bossMoveDuration,inputAt:performance.now()+inputDelay};
 syncBossMoveClock();
}
function syncBossMoveClock(){
 const clock=bossMoveClock,display=$('boss-move-clock');
 if(!clock)return;
 clearTimeout(clock.timer);
 if(g!==clock.round||g.status!=='playing'){stopBossMoveClock();return;}
 const now=performance.now();
 if(document.hidden||adOn||surface.inert||$('pause-menu').open){
  if(clock.startedAt!==undefined)clock.remaining=Math.max(0,clock.remaining-(now-clock.startedAt));
  clock.startedAt=undefined;
  display.hidden=true;
  return;
 }
 if(now<clock.inputAt){
  clock.timer=setTimeout(syncBossMoveClock,clock.inputAt-now);
  return;
 }
 clock.startedAt??=now;
 const remaining=clock.remaining-(now-clock.startedAt);
 if(remaining<=0){
  if(drag)endDrag({pointerId:drag.id},false);
  turnPress=null;
  const result=expireBossMove(g);
  if(result)presentMove(result,g.hp.slice(),true);
  return;
 }
 display.hidden=remaining>bossCountdownTime;
 const seconds=Math.ceil(remaining/1000);
 if(!display.hidden&&clock.seconds!==seconds){
  clock.seconds=seconds;
  display.firstElementChild.textContent=seconds+' 秒';
  display.toggleAttribute('data-urgent',seconds<=3);
  playBossCountdownTick(clock,seconds);
 }
 const next=display.hidden?remaining-bossCountdownTime:remaining-(seconds-1)*1000;
 clock.timer=setTimeout(syncBossMoveClock,Math.max(4,next));
}
document.addEventListener('visibilitychange',syncBossMoveClock);
$('pause-menu').addEventListener('close',syncBossMoveClock);
function drop(c){
 if(first||adOn||surface.inert||bombAnimation||$('pause-menu').open||charmStep||g.status!=='playing'||!c||selected<0)return;
 const previousFoeHp=g.hp.slice();
 const v=move(g,selected,c.q,c.r);
 if(!v){
  last=g.tutorial?'':g.frozen?.includes(c.k)?(stageFor(g).iceBlock?'冰封格不能放置。':'冰格要解凍後才能放置。'):'這裡放不下，手牌沒有消耗。';
  $('info').textContent=last;
  fadeInfo();
  return;
 }
 presentMove(v,previousFoeHp);
}
function presentMove(v,previousFoeHp,timedOut=false){
 if(v.usesRotation)cancelEnergyFlights('orange');
 if(!$('split-banner').hidden)hideTurnBanner();
 clearBossCue();
 selected=-1;
 hover=null;
 const count=v.full.length;
 const counter=v.attackers.length>0;
 if(!timedOut)streak=count?streak+1:0;
 const tier=Math.min(3,Math.max(1,count,streak));
 const clear=count?paintClear(v,tier):null;
 playClearVoice(count);
 if(count>1)queueLineSign(count,clear.end);
 const actuallyFroze=g.lab&&counter&&g.iceRounds>0;
 if(count||counter){
  clearFeedback();
  struck=v.hits;
  rogue=v.attackers;
  hitBeats=clear?.hits??[];
  counterDelay=clear?.end??0;
  if(actuallyFroze&&g.status==='playing'){
   const cueAt=Math.max(counterDelay,burstUntil-performance.now()+22);
   counterDelay=cueAt+(reducedMotion.matches?80:140);
   queueBossCue(cueAt,counterDelay);
  }
 }
 if(v.bomb||v.bombPlaced){
  const cueAt=Math.max(counter?counterDelay:0,clear?.end??0,burstUntil-performance.now()+22);
  const impact=paintBomberAttack(v.bomb??v.bombPlaced,cueAt,!v.bomb);
  if(v.bomb)counterDelay=impact;
 }
 last=g.tutorial?'':v.hit?(g.status==='won'?(stageFor(g).kind==='boss'?'打倒魔王！':'這一關清完了！'):struck.length>1?'雙重命中！':g.hp[struck[0]]===0?'打倒毛線怪！':'打中毛線怪！'):'';
 if(g.lab){
  const unlocked=unlockWenba();
  last=[v.hit?(v.weak?`◆ 暖焰命中弱點，冰霜王失去 ${v.damage} 心。`:`普通命中，冰霜王失去 ${v.damage} 心。`):'',
   energyNote(v),v.thaw?'冰格解凍，可以補上方塊了。':'',v.rescue?'手牌放不下了，可用亮起的技能救盤。':'',
   unlocked?'已解鎖汶八，下局回編隊可選。':''].filter(Boolean).join('　');
 }
 if(v.rescue&&!g.lab)last='手牌放不下了，可用亮起的角色技能救盤。';
 if(timedOut&&!counter&&!v.bombPlaced)last='時間到，炸彈王的攻擊倒數前進 1 格。';
 let hurtAt;
 if(counter){
   last=g.tutorial?'':
   last+(last?'　':'')+(v.bomb?(v.bomb.cells.length?`炸掉 ${v.bomb.cells.length} 格`:'炸彈引爆'):
    g.lab&&g.iceRounds?'冰霜王反擊，扣 1 心並凍結身邊空格。':'怪物反擊，失去 1 顆心');
   const impactAt=showDamage(counterDelay,v.attackers[0]);
   if(v.playerDamage>0)hurtAt=impactAt;
 }
 const foeDamageDelays=v.hits.flatMap((id,i)=>g.hp[id]<previousFoeHp[id]?[hitBeats[i]??0]:[]);
 if(foeDamageDelays.length)hurtAt=Math.min(...foeDamageDelays);
 if(hurtAt!==undefined)playHurtPop(hurtAt);
 // Only the feedback uses timers. Legal placements take effect immediately.
 const flights=reserveEnergyFlights(v.grants);
 const boardFeedback=!g.tutorial&&(count>0||counter||timedOut);
 const detail=last;
 if(boardFeedback)last='';
 paint();
 if(v.blackRefillTile){
  const {q,r}=v.blackRefillTile;
  $('tiles').querySelector(`[data-q="${q}"][data-r="${r}"]`)?.classList.add('black-refill-tile');
 }
 launchEnergyFlights(flights,clear);
 const bombNoticeDelay=bombAnimation?Math.max(0,bombAnimation.finishesAt-performance.now()):0;
 const noticeDuration=v.bomb?1800:timedOut&&g.bomb?1400:boardNoticeDuration;
 const noticeEnd=boardFeedback?showBoardNotice(count,detail,bombNoticeDelay,
  {duration:noticeDuration,heartsLost:v.bomb?v.playerDamage:0}):0;
 fadeInfo();
 if(count||counter){
  paintImpact();
  feedbackTimer=setTimeout(()=>{
   clearFeedback();
   paintFoes(hover&&selected>=0?preview(g,selected,hover.q,hover.r)?.hits:undefined);
   paintHearts();
  },Math.max(clear?.end??0,counterDelay)+(reducedMotion.matches?260:400));
 }
 beginBossMoveClock(Math.max(bombNoticeDelay,counter?counterDelay+damageDuration:0));
 const lessonFeedbackEnd=Math.max(count?clear.end+100:0,count>1?burstUntil-performance.now()+16:0);
 if(queueLessonCard(v,lessonFeedbackEnd))return;
 if(g.status!=='playing'){
  const delay=Math.max(noticeEnd,(clear?.end??0)+(reducedMotion.matches?140:counter||count?390:0),counter?counterDelay+damageDuration+35:0,(bombAnimation?.finishesAt??0)-performance.now());
  if(delay)finishTimer=setTimeout(finish,delay);
  else finish();
 }
}
function selection(){
 for(const b of $('hand').querySelectorAll('button')){const same=+b.dataset.i===selected;b.classList.toggle('selected',same);b.setAttribute('aria-pressed',same);}
 paintHover();
 positionTutorialArrow();
}
function prepareDragGhost(piece){
 const view=svg.viewBox.baseVal,box=svg.getBoundingClientRect();
 const scale=Math.min(box.width/view.width,box.height/view.height);
 const role=pieceVisualRole(g,piece);
 const positions=piece.p.map(([q,r])=>[46.76*(q+r/2),40.5*r]);
 const xs=positions.map(([x])=>x),ys=positions.map(([,y])=>y);
 const left=Math.min(...xs)-29,top=Math.min(...ys)-30;
 const width=Math.max(...xs)+29-left,height=Math.max(...ys)+30-top;
 drag.ghostLeft=left*scale;
 drag.ghostTop=top*scale;
 const tiles=positions.map(([x,y])=>clothTile(x,y,25.1,piece.c,undefined,role));
 floater.innerHTML=`<svg viewBox="${left} ${top} ${width} ${height}" width="${width*scale}" height="${height*scale}">${tiles.join('')}</svg>`;
}
function ghost(point){
 floater.style.transform=`translate3d(${point.clientX+drag.ghostLeft}px,${point.clientY+drag.dy+drag.ghostTop}px,0)`;
 floater.hidden=false;
}
function cancelDragFrame(){
 if(!drag?.frame)return;
 cancelAnimationFrame(drag.frame);
 drag.frame=0;
}
function invalidateDragTransform(){
 if(drag)drag.inverse=null;
}
window.addEventListener('resize',invalidateDragTransform,{passive:true});
window.addEventListener('scroll',invalidateDragTransform,{capture:true,passive:true});
window.visualViewport?.addEventListener('resize',invalidateDragTransform,{passive:true});
window.visualViewport?.addEventListener('scroll',invalidateDragTransform,{passive:true});
function updateHover(c){if(c?.k!==hover?.k){hover=c;paintHover()}}
let turnPress;
function canTurnCard(i){
 return g.rotationSlot!=null?turnOptions(g).includes(i):
  charmStep==='hand'&&skillOwner==='orange'&&skillHandOptions(g,'orange').includes(i);
}
$('hand').addEventListener('pointerdown',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||drag)return;
 closeSkillTip();
 const i=+b.dataset.i;
 if(e.pointerType==='mouse'&&canTurnCard(i)&&(e.button===2||charmStep==='hand'&&e.button===0)){
  turnPress={id:e.pointerId,i,x:e.clientX,y:e.clientY,direction:e.button===2?1:-1};
  return;
 }
 if(e.button>0||charmStep)return;
 selected=i;
 drag={id:e.pointerId,button:b,x:e.clientX,y:e.clientY,dy:e.pointerType==='touch'?-32:0,moved:false,
  inverse:captureBoardTransform(),frame:0,point:null,lastMotion:performance.now()};
 prepareDragGhost(g.hand[i]);
 surface.setPointerCapture(e.pointerId);e.preventDefault();selection();
});
$('hand').addEventListener('contextmenu',e=>{
 const b=e.target.closest('button');
 if(b&&canTurnCard(+b.dataset.i))e.preventDefault();
});
$('hand').addEventListener('keydown',e=>{
 const b=e.target.closest('button');
 if(!b||g.rotationSlot!==+b.dataset.i||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();rotateSelection(+b.dataset.i,e.key==='ArrowLeft'?-1:1);
});
$('hand').addEventListener('click',e=>{
 if(e.detail!==0||charmStep)return;
 const button=e.target.closest('button');
 if(!button||button.disabled)return;
 const i=+button.dataset.i;
 if(selectRotationCard(i)){ $('hand').querySelector(`[data-i="${i}"]`)?.focus({preventScroll:true});return; }
 selected=i;
 selection();
});
surface.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 drag.lastMotion=performance.now();
 const wasMoving=drag.moved;
 drag.moved ||= Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5;
 if(!drag.moved)return;
 if(!wasMoving){
  drag.button.classList.add('dragging-source');
  $('hand-wrap').setAttribute('data-dragging','');
  positionTutorialArrow();
 }
 drag.point={clientX:e.clientX,clientY:e.clientY};
 if(drag.frame)return;
 const activeDrag=drag;
 drag.frame=requestAnimationFrame(()=>{
  if(drag!==activeDrag)return;
  drag.frame=0;
  drag.inverse??=captureBoardTransform();
  const cell=coords(drag.point,drag.dy,drag.inverse);
  ghost(drag.point);
  updateHover(cell);
 });
});
function endDrag(e,commit){
 if(!drag||drag.id!==e.pointerId)return;
 cancelDragFrame();
 const {moved,dy,button}=drag;drag=null;floater.hidden=true;
 $('hand-wrap').removeAttribute('data-dragging');
 if(surface.hasPointerCapture(e.pointerId))surface.releasePointerCapture(e.pointerId);
 button.classList.remove('dragging-source');
 if(commit&&moved)drop(coords(e,dy));
 else if(commit&&!selectRotationCard(+button.dataset.i)&&e.pointerType==='mouse'&&g.rotationSlot===selected)rotateSelection(selected,-1);
 updateHover(null);
 positionTutorialArrow();
}
window.addEventListener('pointerup',e=>{
 if(turnPress?.id===e.pointerId){
  const {i,x,y,direction}=turnPress;turnPress=null;
  if(e.target.closest?.('#hand button')?.dataset.i===String(i)&&Math.hypot(e.clientX-x,e.clientY-y)<=5){
   if(charmStep==='hand')chooseSkillHand(i,direction);
   else{
    selectRotationCard(i);
    rotateSelection(i,direction);
   }
  }
 }
 endDrag(e,true);
});
surface.addEventListener('pointercancel',e=>{if(turnPress?.id===e.pointerId)turnPress=null;endDrag(e,false);});
surface.addEventListener('lostpointercapture',e=>endDrag(e,false));
svg.addEventListener('pointermove',e=>{if(!drag&&selected>=0)updateHover(coords(e))});
svg.addEventListener('pointerleave',()=>{if(!drag)updateHover(null)});
svg.addEventListener('click',e=>{if(!drag)drop(coords(e))});
function showDeadlockHelp(){
 const dialog=$('deadlock-help'),{cost}=g.pendingRecovery;
 if(dialog.open)return;
 closeSkillTip();
 surface.inert=true;
 $('deadlock-detail').textContent=`剩 ${cost} 張手牌，消耗 ${cost} 顆心換一組。`;
 const exchange=$('deadlock-exchange');
 exchange.setAttribute('aria-label',`扣 ${cost} 顆心換牌`);
 exchange.querySelector('.deadlock-cost').innerHTML=atlasFrame('heart')+`<span>−${cost}</span>`;
 dialog.showModal();
}
function chooseDeadlockRecovery(exchange){
 const dialog=$('deadlock-help');
 if(!dialog.open||!resolveRecovery(g,exchange))return;
 dialog.close();
 if(!exchange){finish();return;}
 playHurtPop();
 selected=-1;hover=null;
 handTurn=null;
 hideTurnBanner();
 resetDamage();
 last='已換一組手牌。';
 surface.inert=false;
 paint();
 beginBossMoveClock();
 fadeInfo();
 const {cells}=arena(g);
 const playable=g.hand.findIndex((_,i)=>cells.some(({q,r})=>preview(g,i,q,r)));
 $('hand').querySelector(`[data-i="${playable}"]`)?.focus({preventScroll:true});
}
function showStageClear(){
 const dialog=$('stage-clear');
 if(dialog.open)return;
 dialog.append($('guide-complete'));
 dialog.toggleAttribute('data-tutorial',Boolean(g.tutorial));
 paintBattleYarn();
 settleBattleYarn();
 const payout=g.tutorial?0:cabinReward(g);
 const showStakes=payout>0&&canWithdraw()&&recordsFormalPlay();
 dialog.toggleAttribute('data-continue-stakes',showStakes);
 $('continue-stakes').hidden=!showStakes;
 $('challenge').toggleAttribute('autofocus',Boolean(g.tutorial));
 if(showStakes)paintContinueStakes(payout,g.level+1);
 $('tutorial-save-error').hidden=true;
 if(g.tutorial)hideTurnBanner();
 else{
  $('withdraw-payout').textContent=poolNumber.format(payout);
  if(!reducedMotion.matches)$('stage-ribbons').innerHTML=burstScraps(2,0);
 }
 dialog.showModal();
}
function closeStageClear(){
 const dialog=$('stage-clear');
 if(!dialog.open)return;
 dialog.close();
 $('challenge').removeAttribute('autofocus');
 $('challenge').removeAttribute('aria-describedby');
 $('withdraw').removeAttribute('aria-label');
 dialog.removeAttribute('data-continue-stakes');
 $('hand-fabric').insertBefore($('guide-complete'),$('fit-warning'));
 $('continue-stakes').hidden=true;
 $('stage-ribbons').replaceChildren();
}
function showBossTutorial(developerRun=false){
 const phase=cabinProgress.featureGuide;
 const liveRewardReplay=cabinRun?.rewardReplay&&!cabinRun.returned;
 if(!developerRun&&(!recordsFormalPlay()||!liveRewardReplay&&!['boss','boss-complete','boss-won'].includes(phase)))return false;
 const liveRunWon=Boolean(cabinRun?.practice&&!cabinRun.returned&&cabinRun.practiceOutcome==='win');
 const won=developerRun?liveRunWon:phase==='boss-won'||liveRunWon;
 const failed=won&&!developerRun&&cabinRun?.bossWinSaveFailed;
 const ready=won&&!developerRun&&bossYarnRewardState()==='ready';
 const lost=!won&&cabinRun?.practiceOutcome==='loss'&&!cabinRun.returned;
 const dialog=$('boss-tutorial'),detail=$('boss-tutorial-detail'),action=$('boss-tutorial-action');
 $('boss-tutorial-title').textContent=won?(developerRun?'Boss 試打成功':'恭喜，可以自由探索啦！'):lost?'菜就多練！':'第 5 關・毛線炸彈王';
 detail.textContent=won?(failed?'無法儲存 Boss 通關進度，請重試。':
  ready?'完成 Boss 關的獎勵可到活動領取。':''):lost?(g.lossReason==='hp'?'愛心用完了。':'手牌已無處可放。'):
  '每手限時 10 秒。炸彈會標記一整塊同色區域，2～3 回合後爆炸。';
 detail.hidden=!detail.textContent;
 $('boss-tutorial-back').hidden=!lost;
 action.textContent=failed?'重試儲存':won?'返回小屋':lost?'再挑戰一次':'挑戰 Boss';
 if(!dialog.open)dialog.showModal();
 return true;
}
function persistTutorialBossWin(){
 const run=cabinRun;
 if(!run?.practice||run.developer||run.practiceOutcome!=='win'||!recordsFormalPlay())return false;
 refreshCabinProgress();
 const patch=run.rewardReplay?{}:{featureGuide:'boss-won'};
 if(bossYarnRewardState()!=='claimed')patch.bossYarnReward='ready';
 run.bossWinSaveFailed=!commitCabinProgress(patch);
 return !run.bossWinSaveFailed;
}
function finishBossTutorial(outcome){
 if(cabinRun.completed)return;
 stopBossMoveClock();
 cabinRun.completed=true;
 cabinRun.practiceOutcome=outcome;
 if(outcome==='win'&&!cabinRun.developer)persistTutorialBossWin();
 surface.inert=true;
 $('hand').hidden=true;
 if(outcome==='exit')returnToCabin();
 else showBossTutorial(cabinRun.developer);
}
function recordsFormalPlay(){
 return !shopPreview&&!blackCatPreview&&!icePreview&&!cabinPairPreview&&!g.lab&&previewParams.get('fixedDemo')!=='1';
}
function finish(){
 if(g.status==='recovery'){showDeadlockHelp();return;}
 const won=g.status==='won';
 if(g.icePreview){
  const end=$('end');
  end.removeAttribute('data-settlement');
  const title=won?'冰原預覽通關':g.lossReason==='no-fit'?'剩餘手牌沒有合法落點。':'五顆心都用完了。';
  end.innerHTML=`<article><h2 id="recap-title">${title}</h2><p>第 6 關預覽・${g.score} 分</p>
   <button class="primary" id="ice-retry">重試冰原</button><button class="primary" id="ice-home">返回標題</button></article>`;
  end.hidden=false;
  surface.inert=true;
  bindPress($('ice-retry'),openIcePreview);
  bindPress($('ice-home'),goHome);
  $('ice-retry').focus({preventScroll:true});
  return;
 }
 if(g.lab){
  const end=$('end');
  end.removeAttribute('data-settlement');
  const title=won?'打倒冰霜王！':g.lossReason==='no-fit'?'剩餘手牌沒有合法落點。':'五顆心都用完了。';
  const opener=g.skillLog[0];
  const team=g.team.map(id=>labCharacters[id].name).join('＋');
  const timing=opener?`首招在第 ${opener.after} 手後`:'本局未施招';
  end.innerHTML=`<article><h2 id="recap-title">${title}</h2><p>${team}・${timing}</p><p>落子 ${g.moves} 手・施招 ${g.skillLog.length} 次</p><button class="primary" id="lab-again">同隊重試</button><button class="primary" id="lab-exit">回編隊</button></article>`;
  end.hidden=false;
  surface.inert=true;
  bindPress($('lab-again'),openLab);
  bindPress($('lab-exit'),backToLabPicker);
  $('lab-again').focus({preventScroll:true});
  return;
 }
 if(cabinRun?.practice){finishBossTutorial(won?'win':'loss');return;}
 if(won&&cabinRun&&!g.tutorial&&recordsFormalPlay()&&g.level>=firstCampaignLevel){
  refreshCabinProgress();
  if(g.level>(cabinProgress.highestCleared??0)){
   cabinProgress.highestCleared=g.level;
   saveCabinProgress();
  }
 }
 if(won&&hasNextStage(g)){
  const next=g.level+1;
   const centered=canWithdraw();
  $('hand').hidden=true;
  $('settings').hidden=true;
  $('guide-complete').hidden=false;
  $('advance-title').textContent=g.tutorial?'完成新手教學啦！':'第 '+g.level+' 關通過！';
   $('advance-detail').hidden=g.tutorial||centered;
   $('advance-detail').textContent=$('advance-detail').hidden?'':`累積 ${g.score} 分`;
  $('withdraw').hidden=!canWithdraw();
  $('challenge').textContent=g.tutorial?'前往小屋':canWithdraw()?'繼續挑戰':`前往第 ${next} 關`;
   if(g.tutorial||centered)showStageClear();
  $('challenge').focus({preventScroll:true});
  return;
 }
 finishCabinRun(won?'win':'loss');
}
function canWithdraw(){
 return Boolean(cabinRun&&!cabinRun.practice&&!cabinRun.completed&&!g.tutorial&&!g.lab&&!g.icePreview&&!blackCatPreview&&g.status==='won'&&hasNextStage(g));
}
// Set the guaranteed clear reward per stage, then scale extra points from combos.
const campaignMinimumYarn=[8,12,16,20,28,36];
function cabinReward(round,loss=false){
 const earned=round.entryYarn??0;
 if(loss)return Math.floor(earned/2);
 const stagePoints=round.score-round.entryScore;
 const minimum=campaignMinimumYarn[round.level-firstCampaignLevel];
 return earned+Math.round(stagePoints*minimum/minimumStageClearPoints(round.level));
}
function stageYarnBreakdown(round){
 const base=campaignMinimumYarn[round.level-firstCampaignLevel];
 const stageYarn=cabinReward(round)-(round.entryYarn??0);
 return {base,combo:Math.max(0,stageYarn-base)};
}
const continueMultiplierFormat=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2});
function paintContinueStakes(entryYarn,level){
 const minimum=cabinReward({level,entryYarn,entryScore:0,score:minimumStageClearPoints(level)});
 const multiplier=Math.floor(minimum*100/entryYarn)/100;
 $('continue-now-amount').textContent=poolNumber.format(entryYarn);
 const {base,combo}=stageYarnBreakdown(g);
 $('continue-earned').hidden=combo===0;
 $('continue-stage-base').textContent=poolNumber.format(base);
 $('continue-stage-combo').textContent=poolNumber.format(combo);
 $('continue-win-multiplier').textContent='×'+continueMultiplierFormat.format(multiplier);
 $('continue-win-total').textContent=poolNumber.format(minimum);
 $('continue-loss-total').textContent=poolNumber.format(cabinReward({entryYarn},true));
 $('withdraw').setAttribute('aria-label',`離開並領取 ${poolNumber.format(entryYarn)} 捲毛線`);
 $('challenge').textContent=`挑戰第 ${level} 關`;
 $('challenge').setAttribute('aria-describedby','continue-stakes');
}
function finishCabinRun(outcome){
 if(cabinRun?.completed)return;
 const won=outcome==='win',loss=outcome==='loss',left=outcome==='exit';
 const paidRun=Boolean(cabinRun&&recordsFormalPlay());
 const wonCampaign=won&&!unlocked&&!blackCatPreview&&paidRun;
 const eligible=g.entryYarn??0;
 const award=paidRun?cabinReward(g,loss||left):0;
 const stageCombo=paidRun&&(won||outcome==='withdraw')?stageYarnBreakdown(g).combo:0;
 const title=won?'全部通關！':loss?'菜就多練！':left?`已離開第 ${g.level} 關`:`第 ${g.level} 關通過！`;
 const reason=loss?(g.lossReason==='hp'?'愛心用完了。':'手牌已無處可放。'):'';
 const completedStage=paidRun&&(!left||g.level>firstCampaignLevel);
 const settlement={
  id:globalThis.crypto?.randomUUID?.()??(Date.now()+'-'+Math.random().toString(36).slice(2)),
  award,eligible,title,reason,outcome,level:g.level,score:g.score,paidRun,wonCampaign,stageCombo,
  discount:paidRun&&(loss||left)&&eligible>0,
  formalReturn:completedStage,
  shopUnlock:completedStage&&cabinRun.team.includes('black'),
  clearedLevel:paidRun?(won||outcome==='withdraw'?g.level:g.level-1):0
 };
 if(!cabinRun)cabinRun={};
 const run=cabinRun;
 Object.assign(run,{completed:true,returned:false,yarnAward:award,settlement});
 if(paidRun)queueCabinSettlement(run);
 renderCabinSettlement(run);
}
function pendingCabinSettlements(){
 const pending=cabinProgress.pendingSettlements;
 return Array.isArray(pending)?pending.filter(item=>item&&typeof item.id==='string'&&
  [item.award,item.eligible,item.level,item.score,item.clearedLevel].every(Number.isSafeInteger)&&item.award>=0):[];
}
function queueCabinSettlement(run){
 if(run.settlementStored||!run.settlement.paidRun)return Promise.resolve(true);
 if(run.queuePromise)return run.queuePromise;
 const {settlement}=run;
 run.queuePromise=withCabinProgress(()=>{
  refreshCabinProgress();
  const pending=pendingCabinSettlements();
  run.settlementStored=pending.some(item=>item.id===settlement.id)||
   commitCabinProgress({pendingSettlements:[...pending,settlement]});
  return run.settlementStored;
 }).catch(()=>false).finally(()=>{run.queuePromise=null;});
 return run.queuePromise;
}
function renderCabinSettlement(run,message=''){
 const end=$('end');
 const {outcome,title,reason,eligible,award,paidRun,discount,level,score,stageCombo}=run.settlement;
 end.dataset.settlement=outcome;
 paintBattleYarn();
 settleBattleYarn();
 const balance=paidRun?`<p id="recap-yarn" class="settlement-value"><img src="${uiV15.icon_yarn_currency}" alt="">
  <strong aria-hidden="true">+${award}</strong><span class="sr-only">待領取 ${award} 捲毛線</span></p>`:'';
 const details=`<details class="recap-details"><summary>${discount?'查看折半明細':'查看本局分數'}</summary>
  <p>第 ${level} 關・本局得分 ${score} 分</p>
  ${Number.isSafeInteger(stageCombo)&&stageCombo>0?`<p>本關多線加成 +${poolNumber.format(stageCombo)} 捲毛線</p>`:''}
  ${discount?`<p>前面通關累積 ${eligible} 捲毛線，折半後可領 ${award} 捲。</p>`:''}</details>`;
 end.innerHTML=`<article><h2 id="recap-title"></h2>${balance}
  ${reason?'<p id="recap-reason" class="recap-note"></p>':''}
  ${discount?'<p class="recap-note">前面過關的獎勵折半領取。</p>':''}
  <p id="recap-save-status" class="recap-note" role="status" ${message?'':'hidden'}>${message}</p>
  <div class="recap-actions">
   <button class="primary" id="return-cabin">${run.adCompleted?'重試領取':award?'領取並返回小屋':'返回小屋'}</button>
   <button class="primary" id="again" ${run.adCompleted?'hidden':''} aria-label="${pairHeartPreview?'再玩一次':'再玩一次，消耗 1 個肉球罐頭'}">再玩一次${pairHeartPreview?'':`<span class="replay-cost" aria-hidden="true"><img src="${uiV15.icon_energy_paw_can}" alt="">×1</span>`}</button>
  </div>${details}</article>`;
 $('recap-title').textContent=title;
 if(reason)$('recap-reason').textContent=reason;
 $('guide-complete').hidden=true;
 closeStageClear();
 end.hidden=false;
 surface.inert=true;
 bindPress($('again'),()=>startCabinSettlement(run,true));
 bindPress($('return-cabin'),()=>startCabinSettlement(run,run.adCompleted&&run.replay));
 $('return-cabin').focus({preventScroll:true});
}
async function commitCabinSettlement(run){
 const {settlement}=run;
 if(!settlement.paidRun)return true;
 return withCabinProgress(()=>{
  refreshCabinProgress();
  const pending=pendingCabinSettlements();
  if(!pending.some(item=>item.id===settlement.id))return true;
  const patch={pendingSettlements:pending.filter(item=>item.id!==settlement.id)};
  let payout=settlement.award;
  if(settlement.formalReturn&&!cabinProgress.firstReturn){
   Object.assign(patch,{formalReturnPending:false,firstReturn:true,phase:'codex'});
   if(!cabinProgress.subsidized){
    patch.subsidized=true;
    if(!cabinProgress.blackOwned)payout+=Math.max(0,blackCatCost-cabinYarn-payout);
   }
  }
  if(settlement.shopUnlock&&!cabinProgress.shopUnlocked){
   Object.assign(patch,{shopUnlockPending:false,shopUnlocked:true,featureGuide:'shop',
    shop:{...cabinProgress.shop,previewStart:cabinProgress.shop?.previewStart??shopDay()}});
  }
  if(settlement.clearedLevel>=firstCampaignLevel)patch.highestCleared=Math.max(cabinProgress.highestCleared??0,settlement.clearedLevel);
  if(settlement.wonCampaign)patch.wenbaUnlocked=true;
  return commitCabinProgress(patch,cabinYarn+payout);
 }).catch(()=>false);
}
async function finishCabinSettlement(run){
 if(!await commitCabinSettlement(run)){
  renderCabinSettlement(run,'無法儲存獎勵，請重試。');
  return;
 }
 run.returned=true;
 if(run.settlement.wonCampaign){
  unlocked=true;
  portraits();
 }
 if(resumeCabinSettlement())return;
 if(run.replay&&await launchPaidCabinRun())return;
 const outOfCans=run.replay&&!canStartCabinRun();
 completeCabinReturn();
 if(outOfCans)showReplayStockShortage();
}
function showReplayStockShortage(){
 const dialog=$('replay-stock-shortage');
 if(dialog.open)return;
 dialog.showModal();
 requestAnimationFrame(()=>{if(dialog.open)$('replay-stock-ok').focus({preventScroll:true});});
}
async function startCabinSettlement(run,replay=false){
 if(cabinRun!==run||run.returned||run.busy||adOn)return;
 run.busy=true;
 try{
  if(run.adCompleted){await finishCabinSettlement(run);return;}
  if(replay){
   await refreshCabinSupply();
   if(!canStartCabinRun()){
    showReplayStockShortage();
    return;
   }
  }
  if(!await queueCabinSettlement(run)){
   renderCabinSettlement(run,'無法儲存待領獎勵，請重試。');
   return;
  }
  run.replay=replay;
  $('end').hidden=true;
  const hasReward=run.yarnAward>0;
  showAd({
   detail:hasReward?'看完廣告即可領取獎勵。':replay?'看完廣告後，消耗 1 個肉球罐頭重新挑戰。':'看完廣告即可返回小屋。',
   buttonLabel:hasReward?'領取獎勵':replay?'開始挑戰':'返回小屋',
   onClose:async()=>{
    run.adCompleted=true;
    run.busy=true;
    try{await finishCabinSettlement(run);}
    finally{run.busy=false;}
   }
  });
 }finally{run.busy=false;}
}
function resumeCabinSettlement(){
 refreshCabinProgress();
 const [settlement]=pendingCabinSettlements();
 if(!settlement)return false;
 cabinRun={completed:true,returned:false,yarnAward:settlement.award,settlement,settlementStored:true};
 renderCabinSettlement(cabinRun,'上次對戰有待領獎勵。');
 return true;
}
$('ad').addEventListener('cancel',event=>event.preventDefault());
const adDurationMs=5_000;
let adAction;
function showAd({onClose,detail,buttonLabel='開始挑戰'}){
 if(adOn)return;
 adAction=onClose;
 adOn=true;surface.inert=true;
 syncMusic();
 const panel=$('ad'),close=$('close-ad'),counter=$('ad-countdown');
 $('ad-detail').textContent=detail;
 close.textContent=buttonLabel;
 close.hidden=true;
 close.disabled=true;
 panel.showModal();
 $('ad-title').focus({preventScroll:true});
 const deadline=performance.now()+adDurationMs;
 const tick=()=>{
  const remaining=Math.max(0,deadline-performance.now());
  const seconds=Math.ceil(remaining/1000);
  counter.toggleAttribute('data-finished',!seconds);
  if(seconds){
   $('ad-seconds').textContent=seconds;
   setTimeout(tick,remaining-(seconds-1)*1000);
  }else{
   close.hidden=false;
   close.disabled=false;
   close.focus({preventScroll:true});
  }
 };
 tick();
}
let bossEntryTimer;
function clearBossEntry(){
 clearTimeout(bossEntryTimer);
 $('boss-entry').hidden=true;
 $('boss-entry-status').textContent='';
}
function playBossEntry(){
 const round=g,entry=$('boss-entry');
 const duration=reducedMotion.matches?1900:2800;
 surface.inert=true;
 entry.style.setProperty('--boss-entry-duration',duration+'ms');
 entry.hidden=false;
 $('boss-entry-status').textContent='王關警示，毛線炸彈王即將入場。';
 bossEntryTimer=setTimeout(()=>{
  if(g!==round)return;
  clearBossEntry();
  if(first||adOn||g.status!=='playing')return;
  surface.inert=false;
  paintHeartPickup();
  beginBossMoveClock();
  $('hand').querySelector('button')?.focus({preventScroll:true});
 },duration);
}
function loadPlayImages(){
 for(const image of document.querySelectorAll('image[data-play-image]')){
  image.setAttribute('href',image.getAttribute('data-play-image'));
  image.removeAttribute('data-play-image');
 }
}
function beginRound(next,{showBossEntry=false}={}){
 if(!first)loadPlayImages();
 clearBossEntry();
 stopBossMoveClock();
 clearVoiceSource?.stop();
 stopCabinBlinks();
 for(const id of ['lobby-profile','lobby-rank','lobby-activity'])if($(id).open)$(id).close();
 clearTimeout(lessonCardTimer);
 clearCabinVoice();
 if(lessonCard.open)lessonCard.close();
 if($('cabin-pane').open)$('cabin-pane').close();
 if($('cabin-decor').open)$('cabin-decor').close();
 if($('cabin-confirm').open)$('cabin-confirm').close();
 if($('boss-tutorial').open)$('boss-tutorial').close();
 closeStageClear();
 if($('leave-confirm').open)$('leave-confirm').close();
 if($('deadlock-help').open)$('deadlock-help').close();
 if($('roster-dialog').open)$('roster-dialog').close();
 $('roster-page').hidden=true;
 $('cabin').hidden=true;
 if($('pause-menu').open)$('pause-menu').close();
 closeSkillTip();
 clearTimeout(finishTimer);
 clearFeedback();
 resetDamage();
 cancelEnergyFlights();
 $('fx').replaceChildren();
 for(const timer of signTimers)clearTimeout(timer);
 signTimers.clear();
 $('line-burst').replaceChildren();
 clearBoardNotice();
 burstUntil=0;
 clearBossCue();
 hideTurnBanner();
 clearTimeout(infoTimer);
 turnPress=null;
 handTurn=null;
 rotationAnnounced=false;
 $('hand-wrap').removeAttribute('data-dragging');
 cancelDragFrame();
 if(drag&&surface.hasPointerCapture(drag.id))surface.releasePointerCapture(drag.id);
 const changeArena=!foes.length||arena(g)!==arena(next)||g.level!==next.level||next.lab;
 g=next;
 handBatch=undefined;
 if(changeArena)setArena();
 selected=-1;
 hover=null;
 drag=null;
 charmStep='';
 skillOwner=undefined;
 streak=0;
 last='';
 const teaching=Boolean(g.tutorial);
 surface.dataset.phase=first?'intro':teaching?'tutorial':g.lab?'lab':'challenge';
 surface.toggleAttribute('data-ice-preview',Boolean(g.icePreview));
 $('battle-board-wrap').toggleAttribute('data-timed-boss',Boolean(g.bomb));
 paintScene();
 surface.inert=first||adOn;
 $('intro').hidden=!first;
 syncMusic();
 positionScreenBrand();
 $('lab-picker').hidden=true;
 $('end').hidden=true;
 floater.hidden=true;
 $('hand').hidden=false;
 $('guide-complete').hidden=true;
 $('settings').open=false;
 $('reset').hidden=teaching||g.lab;
 $('lab-home').hidden=!g.lab;
 $('fit-warning').hidden=teaching;
 $('settings').hidden=!g.lab;
 $('charm-slots').replaceChildren();
 $('pet-dog').hidden=teaching;
 $('guide-empty').hidden=!teaching;
 if(teaching)surface.insertBefore($('info'),$('team-seats'));
 else $('hand-fabric').insertBefore($('info'),$('guide-complete'));
 mountLabTeam();
 if(showBossEntry)playBossEntry();
 paint();
 if(!showBossEntry)beginBossMoveClock();
}
const lastStageOpeningsKey=saveKey('furball-last-openings');
let lastStageOpenings={};
try{lastStageOpenings=JSON.parse(sessionStorage.getItem(lastStageOpeningsKey))??{};}catch{}
function startChallenge(level=firstCampaignLevel,score=0,previousRound,entryYarn=0){
 const team=cabinRun?.team??cabinRosterTeam();
 const orangePassive=!blackCatPreview&&growthOf('orange').mature;
 let next;
 if(blackCatPreview||previewParams.get('fixedDemo')==='1')next=start(seed,mode,level,score,team,pairHeartPreview,seed,false,orangePassive);
 else{
  const candidates=stageOpenings[level];
  const prior=candidates.find(choice=>choice.seed===lastStageOpenings[level]);
  const alternatives=prior?candidates.filter(choice=>choice.formation!==prior.formation&&choice.shapes!==prior.shapes):candidates;
  const choices=alternatives.length?alternatives:candidates;
  const choice=choices[Math.floor(Math.random()*choices.length)];
  next=start(choice.seed,mode,level,score,team,false,choice.seed,true,orangePassive);
  lastStageOpenings[level]=choice.seed;
  try{sessionStorage.setItem(lastStageOpeningsKey,JSON.stringify(lastStageOpenings));}catch{}
 }
 if(blackCatPreview)next.recoveryDisabled=true;
 if(!blackCatPreview&&team.includes('black')&&growthOf('black').mature){
  next.blackRefillDeck={seed:(next.seed^0x722b8801)>>>0};
 }
 if(previousRound){
  next.playerHp=previousRound.playerHp;
  for(const id of next.team)next.energy[id]=previousRound.energy[id]??0;
 }
 next.entryYarn=previousRound?cabinReward(previousRound):entryYarn;
 beginRound(next,{showBossEntry:Boolean(next.bomb)});
 portraits();
 if(!surface.inert)$('hand').querySelector('button')?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
const cabinCapacity=8,cabinRefillMs=60*60*1000,cabinSupplyKey=saveKey('furball-cabin-supply-v01');
let cabinStock=cabinCapacity,cabinRefillAt=0,cabinYarn=cabinProgress.yarn,tutorialYarnClaimed=cabinProgress.tutorialClaimed;
function loadCabinSupply(){
 if(blackCatPreview||shopPreview)return;
 try{
  // Adopt the old supply key on the first supply write in this version.
  const saved=cabinProgress.supply??JSON.parse(localStorage.getItem(cabinSupplyKey));
  if(saved&&Number.isInteger(saved.stock)&&saved.stock>=0&&saved.stock<=cabinCapacity&&
     Number.isFinite(saved.refillAt)&&(saved.stock===cabinCapacity||saved.refillAt>0)){
   cabinStock=saved.stock;
   cabinRefillAt=saved.stock===cabinCapacity?0:saved.refillAt;
  }
 }catch{}
}
function saveCabinSupply(stock,refillAt){
 if(!commitCabinProgress({supply:{stock,refillAt}}))return false;
 cabinStock=stock;
 cabinRefillAt=refillAt;
 return true;
}
function refillCabinSupply(now=Date.now()){
 if(!cabinRefillAt||now<cabinRefillAt)return;
 const earned=1+Math.floor((now-cabinRefillAt)/cabinRefillMs);
 const stock=Math.min(cabinCapacity,cabinStock+earned);
 saveCabinSupply(stock,stock===cabinCapacity?0:cabinRefillAt+earned*cabinRefillMs);
}
function paintCabinSupply(){
 const reserve=shopPreview?shopState?.pendingCans:cabinProgress.shop?.pendingCans;
 const reserveLabel=$('cabin-reserve-cans');
 reserveLabel.hidden=!(reserve>0);
 if(reserve>0){
  reserveLabel.textContent='+'+poolNumber.format(reserve);
  reserveLabel.setAttribute('aria-label',reserve+' 個備用罐頭');
 }
 if(shopPreview){
  $('cabin-stock').textContent=`${shopState.cans}/${cabinCapacity}`;
  $('cabin-depart').disabled=true;
  $('cabin-refill').hidden=true;
  $('cabin-note').hidden=true;
  return;
 }
 const now=Date.now();
 $('cabin-stock').textContent=`${cabinStock}/${cabinCapacity}`;
 $('cabin-depart').disabled=!canStartCabinRun();
 $('cabin-confirm-submit').disabled=$('cabin-depart').disabled;
 $('cabin-note').hidden=!$('cabin-depart').disabled;
 $('cabin-note').textContent=$('cabin-depart').disabled?'肉球罐頭已用完':'';
 $('cabin-refill').hidden=!cabinRefillAt;
 if(cabinRefillAt){
  const seconds=Math.max(0,Math.ceil((cabinRefillAt-now)/1000));
  $('cabin-refill-time').textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 }
}
function refreshCabinSupply(){
 refreshCabinProgress();
 loadCabinSupply();
 paintCabinSupply();
 if(shopPreview||blackCatPreview||!cabinRefillAt||Date.now()<cabinRefillAt)return;
 return withCabinProgress(()=>{
  refreshCabinProgress();
  loadCabinSupply();
  refillCabinSupply();
  paintCabinSupply();
 }).catch(()=>{});
}
window.addEventListener('storage',event=>{
 if(event.key===cabinSupplyKey)refreshCabinSupply();
 if(event.key===cabinProgressKey&&!$('cabin').hidden&&$('roster-page').hidden){
  refreshCabinSupply();
  paintCabinProfileLook();
  paintConfirmedCabinTeam();
  paintCabinGuide();
 }
});
window.addEventListener('pageshow',refreshCabinSupply);
setInterval(()=>{
 if($('cabin').hidden)return;
 if(cabinRefillAt&&Date.now()>=cabinRefillAt)refreshCabinSupply();
 else paintCabinSupply();
},1000);
function showCabinWelcome(){
 const dialog=$('cabin-welcome');
 if(cabinProgress.cabinIntro!=='welcome'||!recordsFormalPlay()||cabinProgress.firstReturn)return false;
 if(!dialog.open)dialog.showModal();
 return true;
}
async function completeTutorial(){
 const button=$('challenge');
 if(button.disabled)return;
 button.disabled=true;
 try{
  const saved=await withCabinProgress(()=>{
   refreshCabinProgress();
   if(tutorialYarnClaimed)return true;
   const formal=recordsFormalPlay();
   return commitCabinProgress({
    playerNamePending:!cabinProgress.playerName,
    ...(formal?{cabinIntro:'welcome',bossYarnReward:'locked'}:{})
   },cabinYarn,true);
  }).catch(()=>false);
  if(!saved){
   $('tutorial-save-error').hidden=false;
   return;
  }
  closeStageClear();
  $('guide-complete').hidden=true;
  showCabin();
 }finally{button.disabled=false;}
}
function showCabin(returned=false){
 loadPlayImages();
 refreshCabinProgress();
 applyFirstFormalReturn();
 if(tutorialYarnClaimed&&!cabinProgress.firstReturn&&!cabinProgress.cabinIntro&&recordsFormalPlay()){
  cabinProgress.cabinIntro='welcome';
  saveCabinProgress();
 }
 if(!shopPreview&&!blackCatPreview&&cabinProgress.shopUnlockPending){
  cabinProgress.shopUnlockPending=false;
  cabinProgress.shopUnlocked=true;
  cabinProgress.featureGuide='shop';
  cabinProgress.shop={...cabinProgress.shop,previewStart:cabinProgress.shop?.previewStart??shopDay()};
  saveCabinProgress();
 }
 if(canUseCabinTheme())shopState=readShopState();
 const playerName=cabinProgress.playerName||'玩家';
 $('cabin-player-name').textContent=playerName;
 $('cabin-player-name').title=playerName;
 paintCabinProfileLook();
 $('cabin-yarn').textContent=shopPreview?shopState.yarn:cabinYarn;
 paintCabinPets(cabinDisplayMembers(returned),returned?cabinPose:'sleep');
 paintShopDecor();
 refreshCabinSupply();
 paintCabinGuide();
 setCabinDrawer(false);
 surface.inert=true;
 $('cabin').hidden=false;
 syncMusic();
 positionCabinDrawer();
 positionCabinGuideArrow();
 positionScreenBrand();
 positionCabinPetHits();
 if(cabinProgress.playerNamePending&&!cabinProgress.playerName&&!shopPreview&&!blackCatPreview){
  $('player-name-dialog').showModal();
 }else if(!showCabinWelcome()&&!showBossTutorial()){
  const focus=shopPreview?$('cabin').querySelector('[data-cabin-pane="商店"]'):$('cabin-depart');
  focus.focus({preventScroll:true});
 }
}
function beginCabinRun(score=0){
 refreshCabinProgress();
 cabinRun={completed:false,returned:false,yarnAward:0,team:cabinRosterTeam()};
 startChallenge(firstCampaignLevel,score);
 if(!blackCatPreview){
  const key=Object.keys(rosterData).filter(id=>cabinRun.team.includes(id)).join(',');
  const history=cabinProgress.teamHistory??{};
  cabinProgress.teamHistory={...history,[key]:(history[key]??0)+1};
  saveCabinProgress();
 }
}
function confirmCabinDeparture(){
 const dialog=$('cabin-confirm');
 $('cabin-confirm-save-error').hidden=true;
 if(shopPreview||$('cabin').hidden||dialog.open||$('cabin-pane').open||$('pause-menu').open||$('player-name-dialog').open||$('cabin-welcome').open)return;
 refreshCabinProgress();
 paintConfirmedCabinTeam();
 paintCabinGuide();
 refreshCabinSupply();
 if($('cabin-depart').disabled)return;
 clearCabinVoice();
 const cost=$('cabin-confirm-detail');
 cost.setAttribute('aria-label',pairHeartPreview?'連攜試玩免費出發。':'本次出發消耗 1 個肉球罐頭');
 cost.innerHTML=pairHeartPreview?'免費出發':`<img src="${uiV15.icon_energy_paw_can}" alt=""><strong>×1</strong>`;
 dialog.showModal();
 requestAnimationFrame(()=>{
  if(dialog.open)$('cabin-confirm-cancel').focus({preventScroll:true});
 });
}
function canStartCabinRun(){
 return pairHeartPreview||blackCatPreview||cabinStock>0||(cabinProgress.shop?.pendingCans??0)>0;
}
async function launchPaidCabinRun(){
 return withCabinProgress(()=>{
  refreshCabinProgress();
  loadCabinSupply();
  if(!pairHeartPreview&&!blackCatPreview)refillCabinSupply();
  if(!canStartCabinRun())return false;
  if(!pairHeartPreview&&!blackCatPreview){
   const pending=cabinProgress.shop?.pendingCans??0;
   if(pending>0){
    if(!commitCabinProgress({shop:{...cabinProgress.shop,pendingCans:pending-1}}))return false;
   }else if(!saveCabinSupply(cabinStock-1,cabinRefillAt||Date.now()+cabinRefillMs))return false;
  }
  const patch={};
  if(recordsFormalPlay()&&cabinProgress.cabinIntro==='depart')patch.cabinIntro='done';
  if(!blackCatPreview&&cabinProgress.phase==='depart')patch.phase='done';
  if(Object.keys(patch).length)commitCabinProgress(patch);
  beginCabinRun();
  paintCabinSupply();
  return true;
 }).catch(()=>false);
}
async function departCabin(){
 if(departureBusy||!$('cabin-confirm').open||$('cabin').hidden)return;
 departureBusy=true;
 try{
  if(!await launchPaidCabinRun()){
   const error=$('cabin-confirm-save-error');
   error.textContent=canStartCabinRun()?'無法儲存出發，請重試。':'肉球罐頭已用完。';
   error.hidden=false;
  }
 }finally{departureBusy=false;}
}
function applyFirstFormalReturn(){
 if(!shopPreview&&!blackCatPreview&&!cabinProgress.firstReturn&&cabinProgress.formalReturnPending){
  cabinProgress.formalReturnPending=false;
  cabinProgress.firstReturn=true;
  cabinProgress.phase='codex';
  if(!cabinProgress.subsidized){
   cabinProgress.subsidized=true;
   if(!cabinProgress.blackOwned)cabinYarn+=Math.max(0,blackCatCost-cabinYarn);
  }
  saveCabinProgress();
 }
}
function completeCabinReturn(){
 cabinPose=cabinPose==='sleep'?'blink':'sleep';
 if(!pairHeartPreview)try{sessionStorage.setItem(cabinPoseKey,cabinPose);}catch{}
 showCabin(true);
}
function returnToCabin(){
 const run=cabinRun;
 if(!run?.completed||run.returned||adOn)return;
 if(!run.practice){
  void startCabinSettlement(run);
  return;
 }
 const bossDialog=$('boss-tutorial');
 if(!bossDialog.open&&run.practiceOutcome!=='exit')return;
 if(bossDialog.open)bossDialog.close();
 $('end').hidden=true;
 showAd({detail:'看完廣告即可返回小屋。',buttonLabel:'返回小屋',onClose:()=>{
  if(cabinRun!==run||run.returned)return;
  run.returned=true;
  if(!run.developer)commitCabinProgress({featureGuide:'done'});
  completeCabinReturn();
 }});
}
const shopKey=devWallet?'furball-dev-wallet-session-v01':'furball-shop-preview-v01';
const shopStorage=()=>devWallet?sessionStorage:localStorage;
function canUseCabinTheme(){return shopPreview||(!blackCatPreview&&!icePreview&&!g.lab);}
function canUseShop(){return canUseCabinTheme()&&(shopPreview||cabinProgress.shopUnlocked);}
function cabinDisplayMembers(returned=true){
 const team=cabinRosterTeam();
 if(shopPreview)return ['orange','black'];
 if(cabinPairPreview||blackCatPreview)return returned&&(cabinPairPreview||team.includes('black'))?['orange','black']:['orange'];
 return cabinPetSeats.filter(({id})=>team.includes(id)).map(({id})=>id);
}
function paintConfirmedCabinTeam(){
 if(shopPreview||cabinPairPreview||blackCatPreview)return;
 const pets=$('cabin-pets'),members=cabinDisplayMembers();
 const newOrange=pets.dataset.pose==='blink'&&members.includes('orange')&&cabinOrangeUsesNewSit();
 if(pets.dataset.members!==members.join(',')||pets.hasAttribute('data-new-orange')!==newOrange){
  paintCabinPets(members,pets.dataset.pose);
  positionCabinPetHits();
 }
}
const shopCalendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
const shopDay=()=>shopCalendar.format(Date.now());
const shopConfig={
 startDate:null,durationDays:30,initialYarn:150,initialCans:5,
 cabin:{name:'冰封小屋',setPoints:25,decor:[
  {id:'hearth',name:'壁爐上小裝飾',asset:'mantel',points:12},
  {id:'curtain',name:'紫窗簾',asset:'curtains',points:8},
  {id:'basket',name:'毛線籃',asset:'basket_pair',points:15}
 ]},
 items:[
  {id:'treat',name:'寵物肉泥',price:50},
  {id:'can',name:'肉球罐頭',price:250},
  {id:'shark',name:'鯊魚帽',price:2000,points:10},
  {id:'bee',name:'蜜蜂裝',price:2000,points:10}
 ],
 assets:{items:{}},
 headOffsets:{
  orange:{sleep:[.10,-.43,.47],blink:[.04,-.83,.49]},
  black:{sleep:[.04,-.46,.45],blink:[.01,-.81,.48]}
 }
};
function readShopState(){
 const initial={previewStart:shopDay(),yarn:shopConfig.initialYarn,cans:shopConfig.initialCans,owned:[],wear:{},poolDays:{},treats:0};
 if(!shopPreview)return {...initial,...cabinProgress.shop,yarn:cabinYarn,cans:cabinStock};
 try{
  const saved=JSON.parse(shopStorage().getItem(shopKey));
  return saved?{...initial,...saved,poolDays:saved.poolDays??{legendary:saved.drawDay}}:initial;
 }
 catch{return initial;}
}
let shopState=shopPreview?readShopState():null,shopTab='market',shopStatus='';
function shopDates(){
 const start=shopConfig.startDate??shopState.previewStart;
 const last=new Date(start+'T00:00:00Z');
 last.setUTCDate(last.getUTCDate()+shopConfig.durationDays-1);
 return [start,last.toISOString().slice(0,10)];
}
function shopEventActive(){
 const [start,end]=shopDates(),today=shopDay();
 return today>=start&&today<=end;
}
function saveShopState(){
 if(!shopPreview){
  const {yarn,cans,...progress}=shopState;
  if(!cabinProgress.shopUnlocked&&!cabinProgress.shop?.previewStart)delete progress.previewStart;
  const patch={shop:progress};
  const refillAt=cans===cabinCapacity?0:cabinRefillAt;
  if(cans!==cabinStock)patch.supply={stock:cans,refillAt};
  if(!commitCabinProgress(patch,yarn))return false;
  cabinStock=cans;
  cabinRefillAt=refillAt;
  return true;
 }
 try{shopStorage().setItem(shopKey,JSON.stringify(shopState));return true;}
 catch{return false;}
}
function paintShopCabin(){
 $('cabin-yarn').textContent=shopState.yarn;
 paintCabinSupply();
 paintShopDecor();
 if(!$('cabin').hidden){
  paintCabinPets(cabinDisplayMembers(),$('cabin-pets').dataset.pose);
  positionCabinPetHits();
 }
}
async function updateShop(update,allowed=canUseShop){
 const change=()=>{
  if(!shopPreview){
   refreshCabinProgress();
   loadCabinSupply();
  }
  if(!allowed())return false;
  if(!shopPreview)refillCabinSupply();
  shopState=readShopState();
  shopStatus=update()||'';
  const saved=saveShopState();
  if(!saved){
   shopState=readShopState();
   shopStatus='瀏覽器無法儲存，這次操作未完成。';
  }
  paintShopCabin();
  if($('cabin-pane').open)paintShop();
  return saved;
 };
 if(navigator.locks?.request)return navigator.locks.request(shopPreview?shopKey:cabinProgressKey,change);
 return change();
}
function shopSprite(url,x,y,width,height){
 return url?`<image href="${url}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet"/>`:'';
}
function shopPetHat(id,pose,width){
 const hat=shopState.wear[id];
 if(!hat)return '';
 const [x,y,scale]=shopConfig.headOffsets[id][pose],size=width/2,span=size*scale;
 return shopSprite(shopConfig.assets.items[hat],size*x-span/2,size*y,span,span);
}
function paintShopDecor(){
 const selected=ownedDecor();
 const complete=selected.length===shopConfig.cabin.decor.length;
 const iceRoom=hasIceCabin();
 $('cabin').toggleAttribute('data-shop-unlit',!iceRoom||!complete);
 $('cabin').toggleAttribute('data-seasonal-home',Boolean(iceRoom));
 const layer=$('cabin-shop-decor');
 const parts=iceRoom?selected.flatMap(item=>cabinDecor.collectibles[item.asset].renderLayers):[];
 if(iceRoom&&complete)parts.push('lantern');
 if(layer.dataset.parts!==parts.join(',')){
  layer.dataset.parts=parts.join(',');
  layer.innerHTML=parts.map(id=>{
   const {url,rect}=id==='lantern'?cabinDecor.lantern:cabinDecor.parts[id];
   return `<g data-room-part="${id}">${shopSprite(url,...rect)}</g>`;
  }).join('');
 }
}
function hasIceCabin(){
 return shopState?.homeTheme==='ice'||ownedDecor().length>0;
}
function ownedDecor(owned=shopState?.owned??[]){
 return shopConfig.cabin.decor.filter(({id})=>owned.includes(id));
}
function decorationScore(owned){
 const selected=ownedDecor(owned),{decor,setPoints}=shopConfig.cabin;
 return selected.reduce((sum,item)=>sum+item.points,0)+(selected.length===decor.length?setPoints:0);
}
function roomParts(applied){
 const {decor}=shopConfig.cabin,complete=ownedDecor().length===decor.length;
 return `<ul class="room-parts">${decor.map(({id,name})=>{
   const reward=poolSkin.pools.cabin.rewards.find(item=>decorRewardIds[item.id]===id);
   const owned=shopState.owned.includes(id),installed=owned&&applied;
   return `<li class="room-part" data-room-part-id="${id}" ${owned?'':'data-locked'}>
    <span class="decor-thumbs"><img src="${poolThumb(reward)}" alt=""></span>
    <strong>${name}</strong>
    <small class="room-part-status">${installed?'已裝上':owned?'已取得':'未取得'}</small>
    ${installed||!owned?`<span class="decor-state" aria-hidden="true" ${owned?'':'data-lock'}>${installed?'✓':''}</span>`:''}</li>`;
  }).join('')}</ul>
  <p class="decor-note">${complete&&applied?'火爐與燈已點亮。':'收齊三件並套用後，火爐與燈才會點亮。'}</p>`;
}
function syncCabinCollectionTabs(view){
 $('cabin-decor-tabs').hidden=view==='detail';
 const wardrobe=view==='wear';
 const selected=wardrobe?'wardrobe-tab':'room-tab';
 $('cabin-decor-card').setAttribute('aria-labelledby',selected);
 for(const id of ['room-tab','wardrobe-tab']){
  $(id).setAttribute('aria-selected',String(id===selected));
  $(id).tabIndex=id===selected?0:-1;
 }
}
function wearArt(item){
 const art=orangeWearArt.hats[item];
 return item==='bee'?`<span class="wear-art" data-outfit="bee">
  <svg viewBox="0 0 100 100" aria-hidden="true">
   ${shopSprite(art.cape,5,56,90,44)}
   ${beeHoodLining(16,0,68,76)}
   ${shopSprite(art.sprite,16,0,68,76)}
  </svg></span>`:`<span class="wear-art" data-outfit="${item}"><img src="${art.sprite}" alt=""></span>`;
}
function wardrobePreview(role,item){
 const grown=role==='orange'&&cabinOrangeUsesNewSit();
 const frame=cabinPetFrame(role,grown?'open':'blink_01');
 const source=grown?'cabin-orange-blink-sheet':'cabin-pet-sheet';
 const {x,y,w,h,anchor:[ax,ay]}=frame;
 const fit=grown?'grown_open':'young_open';
 const name=wardrobeNames[role];
 const cat=item?fittedWardrobeFrame(role,item,fit,source,frame,1,{id:'wardrobe',markup:''}):
  `<svg x="${-ax}" y="${-ay}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><use href="#${source}"/></svg>`;
 const offset=grown?80:46;
 return `<svg class="wardrobe-preview" role="img" aria-label="${name}試穿預覽"
  viewBox="${-ax-14} ${-ay-offset} ${w+34} ${h+offset+5}">${cat}</svg>`;
}
const wardrobeNames={orange:'橘喵',black:'黑喵'};
let wardrobeWearer='orange',wardrobeIntroSeen=false;
function wardrobeAvailableWearers(){
 return shopPreview||codexOwns('black')?['orange','black']:['orange'];
}
function paintWardrobeIntro(){
 const tab=$('wardrobe-tab'),dialog=$('cabin-decor');
 const arrow=tab.querySelector('.decor-guide-arrow');
 const showing=dialog.open&&dialog.dataset.view==='list'&&!wardrobeIntroSeen&&cabinProgress.featureGuide==='decor';
 if(showing&&!arrow)tab.insertAdjacentHTML('beforeend',rosterGuideArrow('decor-guide-arrow'));
 if(!showing&&arrow)arrow.remove();
}
function paintWardrobe(message='',showMessage=false){
 const dialog=$('cabin-decor'),choices=wardrobeAvailableWearers();
 if(!choices.includes(wardrobeWearer))wardrobeWearer='orange';
 const wearer=wardrobeWearer,itemId=shopState.wear[wearer];
 const equipped=shopState.owned.includes(itemId)&&orangeWearArt.hats[itemId]?itemId:'';
 wardrobeIntroSeen=true;
 const items=shopConfig.items.filter(item=>orangeWearArt.hats[item.id]);
 dialog.dataset.view='wear';
 syncCabinCollectionTabs('wear');
 $('cabin-decor-back').setAttribute('aria-label','返回小屋');
 paintWardrobeIntro();
 const selector=choices.length>1?`<div class="wardrobe-characters" role="group" aria-label="選擇換裝角色">
  ${choices.map(id=>`<button type="button" class="ui-action" data-wardrobe-wearer="${id}"
   aria-pressed="${id===wearer}">${wardrobeNames[id]}</button>`).join('')}</div>`:'';
 const current=$('room-current');
 current.innerHTML=`<div class="wardrobe-current">${wardrobePreview(wearer,equipped)}
  <div>${selector}${selector?'':`<h3>${wardrobeNames[wearer]}</h3>`}
   <p>${items.find(item=>item.id===equipped)?.name??'未穿戴'}</p></div></div>`;
 for(const button of current.querySelectorAll('[data-wardrobe-wearer]'))bindPress(button,()=>{
  if(wardrobeBusy||wardrobeWearer===button.dataset.wardrobeWearer)return;
  wardrobeWearer=button.dataset.wardrobeWearer;
  paintWardrobe();
  current.querySelector(`[data-wardrobe-wearer="${wardrobeWearer}"]`)?.focus({preventScroll:true});
 });
 $('room-list-title').textContent='服裝收藏';
 const content=$('room-list-content');
 content.innerHTML=`<div class="wardrobe-items">${items.map(item=>{
  const owned=shopState.owned.includes(item.id),wearing=equipped===item.id;
  const other=Object.keys(wardrobeNames).find(role=>role!==wearer&&shopState.wear[role]===item.id);
  const action=wearing?'卸下':other?'換戴':'穿戴';
  const status=wearing?'穿戴中':!owned?'🔒 未取得':other?`${wardrobeNames[other]}穿戴中`:'已取得';
  return `<article class="wardrobe-item" ${owned?'':'data-locked'}>
   ${wearArt(item.id)}<strong>${item.name}</strong>
   <small>${status}</small>
   <button class="ui-action" type="button" data-wardrobe-item="${item.id}" ${owned?'':'disabled'} ${wearing?'':'data-primary'}
    aria-label="${action}${item.name}，${wardrobeNames[wearer]}">${action}</button>
  </article>`;
 }).join('')}</div>`;
 const actions=$('room-detail-actions');
 actions.hidden=!message;
 actions.innerHTML=`<p class="wardrobe-status${showMessage?'':' sr-only'}" role="status"></p>`;
 actions.firstElementChild.textContent=message;
}
let wardrobeBusy=false;
async function toggleWardrobeItem(item){
 const dialog=$('cabin-decor');
 if(wardrobeBusy||!dialog.open||dialog.dataset.view!=='wear'||!orangeWearArt.hats[item])return;
 const wearer=wardrobeWearer;
 wardrobeBusy=true;
 try{
  const saved=await updateShop(()=>{
   if(!wardrobeAvailableWearers().includes(wearer)||!shopState.owned.includes(item))return '目前無法穿戴這件服裝。';
   if(shopState.wear[wearer]===item){
    delete shopState.wear[wearer];
    return '已卸下。';
   }
   for(const role of Object.keys(shopState.wear))if(shopState.wear[role]===item)delete shopState.wear[role];
   shopState.wear[wearer]=item;
   return `已為${wardrobeNames[wearer]}穿戴。`;
  },canUseCabinTheme);
  if(dialog.open&&dialog.dataset.view==='wear'){
   paintWardrobe(saved?shopStatus:'目前無法儲存，請再試一次。',!saved);
   shopStatus='';
   dialog.querySelector(`[data-wardrobe-item="${item}"]`)?.focus({preventScroll:true});
  }
 }finally{wardrobeBusy=false;}
}
function paintDecorCollection(){
 const dialog=$('cabin-decor'),detail=dialog.dataset.view==='detail',applied=hasIceCabin();
 syncCabinCollectionTabs(detail?'detail':'list');
 const preview=houseCollection.thumb;
 const currentBanner=poolSkin.art[poolSkin.pools.cabin.banner];
 dialog.dataset.view=detail?'detail':'list';
 paintWardrobeIntro();
 $('cabin-decor-back').setAttribute('aria-label',detail?'返回小屋收藏':'返回小屋');
 $('room-current').innerHTML=`<h3>${detail?shopConfig.cabin.name:'目前小屋'}</h3><div class="room-current-preview">
  <img src="${detail?preview:currentBanner}" alt="">
  ${detail?`<span class="room-progress"><img src="${houseCollection.progress}" alt="收集進度" width="21" height="19">
   ${ownedDecor().length}/${shopConfig.cabin.decor.length}</span>`:`<strong>${applied?shopConfig.cabin.name:'小屋'}</strong>`}</div>`;
 const actions=$('room-detail-actions');
 actions.hidden=!detail;
 actions.innerHTML=detail?`<button class="room-apply ui-action" type="button" id="room-apply" data-primary ${applied?'disabled':''}>${applied?'目前使用中':'套用小屋'}</button>
  <span id="room-status" class="sr-only" role="status"></span>`:'';
 $('room-list-title').textContent=detail?'裝飾配件':'小屋收藏';
 const content=$('room-list-content');
 content.innerHTML=detail?roomParts(applied):
  `<div class="room-catalog"><button class="room-card" type="button" id="room-select">
   ${sharedRosterSprite('ordinary_rect')}<img class="room-cover" src="${preview}" alt="">
   <strong>${shopConfig.cabin.name}</strong><span class="room-progress"><img src="${houseCollection.progress}" alt="收集進度">
   ${ownedDecor().length}/${shopConfig.cabin.decor.length}</span><span class="room-open-icon" aria-hidden="true"></span></button></div>`;
 content.scrollTop=0;
}
function openDecorCollection(){
 const dialog=$('cabin-decor');
 if($('cabin').hidden||dialog.open||adOn||!canUseCabinTheme())return;
 clearCabinVoice();
 if(!shopPreview)refreshCabinProgress();
 shopState=readShopState();
 if($('cabin-pane').open)$('cabin-pane').close();
 dialog.dataset.view='list';
 wardrobeIntroSeen=false;
 paintDecorCollection();
 dialog.showModal();
 paintWardrobeIntro();
 positionCabinGuideArrow();
 paintShopDecor();
}
async function applyCabinTheme(){
 const dialog=$('cabin-decor'),button=$('room-apply');
 if(!dialog.open||!button||button.disabled||!canUseCabinTheme())return;
 button.disabled=true;
 const saved=await updateShop(()=>{shopState.homeTheme='ice';return '';},canUseCabinTheme);
 if(saved&&dialog.open){paintDecorCollection();$('cabin-decor-back').focus();}
 else if(dialog.open&&$('room-status')){
  $('room-status').classList.remove('sr-only');
  $('room-status').textContent='這次無法儲存小屋，請再試一次。';
  button.disabled=false;
 }
}
function showDecorCaption(button){
 button.closest('[data-collection]').querySelector('.decor-caption').textContent=button.getAttribute('aria-label');
}

function marketPrice(price,attributes,label='購買'){
 const affordable=shopState.yarn>=price;
 return `<button type="button" class="ui-action" ${attributes} data-price aria-label="${label}，${price} 捲毛線${affordable?'':'，毛線不足'}" ${affordable?'':'disabled'}>
   <img src="${uiV15.icon_yarn_currency}" alt="">${poolNumber.format(price)}</button>`;
}
function shopMarketMarkup(){
 return `<section class="market-grid" aria-label="常駐商品">`+
  [...shopConfig.items].sort((a,b)=>a.price-b.price).map(item=>{
   const owned=Boolean(item.points&&shopState.owned.includes(item.id));
   const art=item.id==='can'?uiV15.icon_energy_paw_can:item.id==='treat'?uiV15.icon_feed_treat:
    shopVisuals[item.id]??shopConfig.assets.items[item.id];
   const full=item.id==='can'&&shopState.cans>=cabinCapacity;
   const action=full?`<button type="button" class="ui-action" data-shop-buy="${item.id}" disabled>罐頭已滿</button>`:
    marketPrice(item.price,`data-shop-buy="${item.id}"`,`購買${item.name}`);
   return `<article class="market-card" data-shop-card="${item.id}">${art?`<div class="market-preview">${orangeWearArt.hats[item.id]?wearArt(item.id):`<img class="market-thumb" src="${art}" alt="">`}</div>`:''}
    <div class="market-details"><h3>${item.name}</h3>
    ${item.id==='treat'?'<p>補充 1 根肉泥</p>':item.id==='can'?'<p>補充 1 個罐頭</p>':''}
    ${owned?'<small class="market-owned">已收藏</small>':action}
    </div>
   </article>`;
  }).join('')+'</section>';
}
const poolSkin=JSON.parse($('v11-pool-assets').textContent);
const houseCollection=JSON.parse($('house-collection-art').textContent);
const decorRewardIds={mantel:'hearth',curtains:'curtain',basketPair:'basket'};
const poolNumber=new Intl.NumberFormat('zh-TW');
let poolBusy='',poolLanded={},oddsTrigger;
function poolThumb(item){
 if(item.type==='currency')return uiV15.icon_yarn_currency;
 if(item.id==='stamina')return uiV15.icon_energy_paw_can;
 if(item.id==='treat')return shopVisuals.treat;
 if(item.id==='muxing')return rosterAssets.thumb_muxing;
 return poolSkin.art[item.thumb];
}
function poolName(item){
 return item.label??(item.type==='currency'?'毛線捲 ×'+item.amount:item.id==='stamina'?'體力罐頭':'肉泥條');
}
function poolSlot(item){
 const decor=shopConfig.cabin.decor.find(({id})=>id===decorRewardIds[item.id]);
 const marker=decor?'✦ +'+decor.points:item.amount?'×'+item.amount:'';
 return `<div class="pool-slot" data-prize="${item.id}" ${decor?'data-decor':''} role="img" aria-label="${poolName(item)}">
  <img src="${poolThumb(item)}" alt="">${marker?`<small aria-hidden="true">${marker}</small>`:''}</div>`;
}
function poolCard(id,pool){
 const free=shopState.poolDays[id]!==shopDay(),active=shopEventActive();
 const disabled=!active||Boolean(poolBusy)||(!free&&shopState.yarn<pool.price);
 const action=free?'看廣告抽 1 次':poolNumber.format(pool.price);
 const image=free?uiV15.icon_video:uiV15.icon_yarn_currency;
 const description=!active?'檔期已結束':!free&&shopState.yarn<pool.price?'毛線不足':'';
 const landed=poolLanded[id],pick=landed&&pool.rewards.indexOf(landed.prize);
 const cards=landed?Array.from({length:7},(_,i)=>pool.rewards[(pick+i+3)%6]):pool.rewards;
 return `<section class="season-pool" data-pool="${id}" aria-label="${pool.header}">
  <div class="pool-hero"><img src="${poolSkin.art[pool.banner]}" alt=""><h3>${pool.header}</h3><p>${pool.label}</p>
    <button type="button" class="pool-question" aria-label="${pool.header}機率" data-pool-odds="${id}">?</button></div>
  <div class="pool-rail"><div class="pool-track" ${landed?'data-settled':''}>${cards.map(poolSlot).join('')}</div>
   <span class="pool-center" aria-hidden="true" ${landed?'data-landed':'hidden'}></span></div>
  <div class="pool-actions"><button type="button" class="pool-action" data-pool-draw="${id}" ${disabled?'disabled':''}>
   <img src="${image}" alt="">${action}${free?'':'<span class="sr-only">捲毛線</span>'}</button></div>
  <p class="pool-feedback" role="status">${poolLanded[id]?.message??description}</p>
 </section>`;
}
function poolsMarkup(){
 return Object.entries(poolSkin.pools).map(([id,pool])=>poolCard(id,pool)).join('');
}
function paintShop(focusSelector){
 const dialog=$('cabin-pane');
 const market=shopTab==='market';
 $('shop-header-wallet').innerHTML=`
  <span><img src="${uiV15.icon_energy_paw_can}" alt="罐頭">${shopState.cans}/${cabinCapacity}
   ${shopState.pendingCans?`<small aria-label="${shopState.pendingCans} 個備用罐頭">+${shopState.pendingCans}</small>`:''}</span>
  <span><img src="${uiV15.icon_feed_treat}" alt="肉泥條">${poolNumber.format(shopState.treats)}</span>
  <span><img src="${uiV15.icon_yarn_currency}" alt="毛線捲">${poolNumber.format(shopState.yarn)}</span>`;
 dialog.querySelector('.shop-tabs').innerHTML=`
   <button type="button" class="ui-tab" data-shop-tab="market" role="tab" aria-controls="shop-tab-panel" aria-selected="${market}" tabindex="${market?0:-1}">商品</button>
   <button type="button" class="ui-tab" data-shop-tab="pools" role="tab" aria-controls="shop-tab-panel" aria-selected="${!market}" tabindex="${market?-1:0}">抽獎</button>`;
 const content=$('shop-tab-panel'),position=content.dataset.view===shopTab?content.scrollTop:0;
 content.dataset.view=shopTab;
 content.setAttribute('aria-label',market?'商品':'抽獎');
 content.innerHTML=market?shopMarketMarkup():poolsMarkup();
 content.scrollTop=position;
 $('shop-status').textContent=shopStatus;
 paintShopDrawGuide();
 if(focusSelector)dialog.querySelector(focusSelector)?.focus();
}
function freeShopGuidePool(){
 if(!recordsFormalPlay()||cabinProgress.featureGuide!=='shop'||!shopEventActive())return;
 return Object.keys(poolSkin.pools).find(id=>shopState.poolDays[id]!==shopDay());
}
function paintShopDrawGuide(){
 const guide=$('shop-draw-guide'),pool=freeShopGuidePool();
 const dialog=$('cabin-pane'),market=shopTab==='market';
 const target=pool&&!poolBusy&&dialog.querySelector(market?'[data-shop-tab="pools"]':`[data-pool-draw="${pool}"]`);
 guide.hidden=!target;
 guide.textContent=target?(market?'點「抽獎」，試試今天的免費機會。':'點「看廣告抽 1 次」，看完就能免費抽獎。'):'';
 if(!target)return;
 target.setAttribute('data-draw-guide','');
 target.setAttribute('aria-describedby','shop-draw-guide');
 const arrow=document.createElement('img');
 arrow.className='shop-guide-pointer';
 arrow.src=$('tutorial-arrow').src;
 arrow.alt='';
 target.append(arrow);
}
function buyShopItem(id){
 const item=shopConfig.items.find(entry=>entry.id===id);
 if(!item)return;
 updateShop(()=>{
  if(item.points&&shopState.owned.includes(id))return '已收藏。';
  if(shopState.yarn<item.price)return '毛線捲不足。';
  if(id==='can'&&shopState.cans>=cabinCapacity)return '罐頭已滿。';
  shopState.yarn-=item.price;
  if(id==='can')shopState.cans++;
  else if(id==='treat')shopState.treats++;
  else shopState.owned.push(id);
  return `已購買${item.name}。`;
 });
}

function openPoolOdds(id){
 const pool=poolSkin.pools[id],dialog=$('pool-odds');
 if(dialog.open)return;
 oddsTrigger=$('cabin-pane').querySelector(`[data-pool-odds="${id}"]`);
 $('pool-odds-title').textContent=pool.header+'・機率';
 dialog.querySelector('ol').innerHTML=pool.rewards.map(item=>`<li><img src="${poolThumb(item)}" alt="">
  <span>${poolName(item)}</span><strong>${item.percent}%</strong></li>`).join('');
 $('pool-odds-note').textContent=id==='cabin'?'重複裝飾換 200 捲毛線。':'暮星獎池的重複補償待定。';
 dialog.showModal();
}
function grantPoolReward(prize){
 const id=decorRewardIds[prize.id]??prize.id;
 const reward={name:poolName(prize),art:poolThumb(prize),quantity:1};
 if(prize.type==='currency'){
  shopState.yarn+=prize.amount;
  return {message:reward.name,reward:{name:'毛線捲',art:uiV15.icon_yarn_currency,quantity:prize.amount}};
 }
 else if(id==='stamina'){
  Object.assign(reward,{name:'肉球罐頭',art:uiV15.icon_energy_paw_can});
  if(shopState.cans>=cabinCapacity){
   shopState.pendingCans=(shopState.pendingCans??0)+1;
   return {message:'肉球罐頭 ×1 已存入備用',reward:{...reward,note:'罐頭已滿，這 1 個已存入備用，出發時會優先使用。'}};
  }
  shopState.cans++;
  reward.note=`目前罐頭 ${shopState.cans}/${cabinCapacity}。`;
 }
 else if(id==='treat'){
  shopState.treats++;
  Object.assign(reward,{name:'肉泥條',art:shopVisuals.treat});
 }
 else if(!shopState.owned.includes(id))shopState.owned.push(id);
 else if(prize.duplicateYarn){
  shopState.yarn+=prize.duplicateYarn;
  return {message:`重複${reward.name}，獲得 ${prize.duplicateYarn} 捲毛線`,
   reward:{name:'毛線捲',art:uiV15.icon_yarn_currency,quantity:prize.duplicateYarn}};
 }else return {message:`已收藏${reward.name}`};
 return {message:reward.name,reward};
}
function showPoolReward(reward,showDailyGuide=false){
 const dialog=$('pool-result'),note=$('pool-result-note');
 $('pool-result-art').src=reward.art;
 $('pool-result-item').textContent=reward.name+' ×'+poolNumber.format(reward.quantity);
 note.textContent=reward.note??'';
 note.hidden=!reward.note;
 $('pool-result-guide').hidden=!showDailyGuide;
 dialog.showModal();
}
async function drawSeasonPool(id,free){
 const pool=poolSkin.pools[id];
 const guided=free&&Boolean(freeShopGuidePool());
 let result;
 try{
  delete poolLanded[id];
  const saved=await updateShop(()=>{
   if(!shopEventActive())return '檔期已結束。';
   if(free&&shopState.poolDays[id]===shopDay())return '今天的免費次數已使用。';
   if(!free&&shopState.yarn<pool.price)return '毛線不足。';
   let pick=Math.random()*100;
   const prize=pool.rewards.find(item=>(pick-=item.percent)<0);
   if(free)shopState.poolDays[id]=shopDay();
   else shopState.yarn-=pool.price;
   result={prize,...grantPoolReward(prize)};
   return '';
  });
  if(!saved||!result)return;
  if(!reducedMotion.matches){
   const card=$('cabin-pane').querySelector(`[data-pool="${id}"]`);
   const rail=card.querySelector('.pool-rail'),track=card.querySelector('.pool-track');
   const cards=Array.from({length:27},(_,index)=>pool.rewards[index%6]);
   cards[23]=result.prize;
   track.innerHTML=cards.map(poolSlot).join('');
   track.setAttribute('aria-hidden','true');
   card.querySelector('.pool-center').hidden=false;
   const cell=track.children[23].getBoundingClientRect(),frame=rail.getBoundingClientRect();
   const offset=frame.left+frame.width/2-cell.left-cell.width/2;
   const motion=track.animate([{transform:'translateX(0)'},{transform:`translateX(${offset}px)`}],
    {duration:poolSkin.reel.timingsMs.taps.at(-1),easing:'cubic-bezier(.13,.65,.22,1)',fill:'forwards'});
   await motion.finished.catch(()=>{});
  }
  poolLanded[id]=result;
  if(guided)advanceCabinFeature('shop','drawer');
 }finally{
  poolBusy='';
  paintShop(`[data-pool-draw="${id}"]`);
 }
 if(result?.reward)showPoolReward(result.reward,guided);
}
function startPoolDraw(id){
 if(poolBusy||adOn||!canUseShop())return;
 const free=shopState.poolDays[id]!==shopDay(),dialog=$('cabin-pane');
 poolBusy=id;
 if(!free){drawSeasonPool(id,false);return;}
 const scroll=$('shop-tab-panel').scrollTop;
 dialog.close();
 $('cabin').inert=true;
 const restore=()=>{
  $('cabin').inert=false;
  dialog.showModal();
  $('shop-tab-panel').scrollTop=scroll;
 };
 showAd({
  detail:'看完廣告即可領取抽獎獎勵。',
  buttonLabel:'領取獎勵',
  onClose:()=>{
   restore();
   drawSeasonPool(id,true);
  }
 });
}
if(shopPreview)saveShopState();
{
 const dialog=$('cabin-pane'),body=dialog.querySelector('[data-cabin-content]');
 const odds=$('pool-odds');
 const vars={
  '--pool-panel':'panelShared.png','--pool-item':'itemCardShared.png','--pool-decor':'decorCardShared.png',
  '--pool-question':'oddsButton.png','--pool-draw':'drawButtonShared.png','--pool-disabled':'drawDisabledShared.png',
  '--pool-rim':'selection-rim.png','--pool-glow':'selection-glow.png','--pool-burst':'burst-spark.png','--pool-rail':'railShared.png','--pool-fade':'edge-fade.png'
 };
 for(const [property,file] of Object.entries(vars))dialog.style.setProperty(property,`url(${poolSkin.art[file]})`);
 bindPress($('pool-odds-close'),()=>odds.close());
 bindPress($('pool-result-ok'),()=>$('pool-result').close());
 odds.addEventListener('close',()=>oddsTrigger?.focus({preventScroll:true}));
 $('cabin-decor').addEventListener('click',event=>{
 const wear=event.target.closest('[data-wardrobe-item]');
 if(wear&&!wear.disabled){void toggleWardrobeItem(wear.dataset.wardrobeItem);return;}

  if(event.target.closest('#room-select')){
   $('cabin-decor').dataset.view='detail';paintDecorCollection();$('cabin-decor-back').focus();return;
  }
  if(event.target.closest('#room-apply')){applyCabinTheme();return;}
 });
 body.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(isHandledTouchClick(event)||!canUseShop()||!dialog.open||!button||button.disabled||adOn||poolBusy)return;
  if(button.dataset.shopTab){
   shopTab=button.dataset.shopTab;
   shopStatus='';
   paintShop(`[data-shop-tab="${shopTab}"]`);
  }else if(button.dataset.decorItem)showDecorCaption(button);
  else if(button.dataset.poolOdds)openPoolOdds(button.dataset.poolOdds);
  else if(button.dataset.poolDraw)startPoolDraw(button.dataset.poolDraw);
  else if(button.dataset.shopBuy)buyShopItem(button.dataset.shopBuy);
 });
 window.addEventListener('storage',event=>{
  if(!shopPreview||event.key!==shopKey)return;
  shopState=readShopState();
  paintShopCabin();
  if(dialog.open&&!poolBusy)paintShop();
 });
 let displayedDay=shopDay();
 setInterval(()=>{
  const today=shopDay();
  if(!dialog.open||shopTab!=='pools'||poolBusy||odds.open||today===displayedDay)return;
  displayedDay=today;
  shopStatus='';
  paintShop();
 },1000);
}
function showCabinPane(name){
 if(adOn||$('cabin').hidden||$('cabin-pane').open)return;
 const trigger=$('cabin').querySelector(`[data-cabin-pane="${name}"]`);
 if(!trigger||trigger.disabled||trigger.hidden)return;
 clearCabinVoice();
 if(name!=='商店'){openRoster(name);return;}
 $('cabin-pane-title').textContent=name;
 const body=$('cabin-pane').querySelector('[data-cabin-content]');
 if(canUseShop()&&name==='商店'){
  if(!shopPreview)loadCabinSupply();
  shopState=readShopState();
  $('cabin-pane').setAttribute('data-shop-preview','');
  paintShop();
 }else body.innerHTML='<button type="button" disabled>抽取</button>';
 $('cabin-pane').showModal();
}
function openFeaturedPool(){
 if(!canUseShop())return;
 shopTab='pools';
 shopStatus='';
 showCabinPane('商店');
 if(!$('cabin-pane').open)return;
 const pool=$('cabin-pane').querySelector('[data-pool="legendary"]');
 pool?.scrollIntoView({block:'start'});
 pool?.querySelector('button')?.focus({preventScroll:true});
}
const rosterData={
 orange:{thumb:'thumb_orange',codexName:'橘喵',skill:labCharacters.orange.skill},
 black:{thumb:'thumb_black',skill:labCharacters.black.skill},
 blue:{thumb:'thumb_wenba_locked',skill:labCharacters.blue.skill},
 green:{thumb:'thumb_douhua',unavailable:true},
 coral:{thumb:'thumb_rainboot',unavailable:true},
 star:{thumb:'thumb_muxing',name:'暮星',limited:true}
};
const rosterOrder=['orange','black','green','blue','coral','star'];
const rosterAssets={...cabinSkin,...cabinV4.roster};
const sharedRosterArt=JSON.parse($('shared-roster-art').textContent);
const sharedRosterSheet=document.createElementNS(svg.namespaceURI,'image');
sharedRosterSheet.id='shared-roster-source';
sharedRosterSheet.setAttribute('data-play-image',sharedRosterArt.sheet);
sharedRosterSheet.setAttribute('width',sharedRosterArt.width);
sharedRosterSheet.setAttribute('height',sharedRosterArt.height);
$('fabric-tiles').append(sharedRosterSheet);
function sharedRosterSprite(key,className='roster-sprite'){
 const {x,y,w,h}=sharedRosterArt.frames[key];
 return `<svg class="${className}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">
  <svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><use href="#shared-roster-source"/></svg>
 </svg>`;
}
const sharedUI=document.documentElement.style;
for(const [name,key] of Object.entries({
 wallpaper:'wallpaper','frost-texture':'frost_texture',panel:'panel_stitched','tab-idle':'tab_idle','tab-active':'tab_active',
 'volume-track':'volume_track','volume-fill':'volume_fill','volume-knob':'volume_knob'
}))sharedUI.setProperty('--v15-'+name,`url(${uiV15[key]})`);
sharedUI.setProperty('--lobby-ui-backdrop','#281c358a');
sharedUI.setProperty('--ui-cream',`url(${rosterAssets.button_cream})`);
sharedUI.setProperty('--ui-depart',`url(${rosterAssets.button_depart})`);
sharedUI.setProperty('--v13-capsule',`url(${cabinUI.depart})`);
const blackTint=rolePalette('black').base+'db';
sharedUI.setProperty('--black-role-plate',`linear-gradient(${blackTint},${blackTint}),url(${cabinV4.blackPalette.plate}) center / cover`);
sharedUI.setProperty('--orange-role-hue',rolePalette('orange').base);
$('stage-clear').style.setProperty('--roster-card',`url(${rosterAssets.card_bg_9slice})`);
$('stage-clear').style.setProperty('--roster-primary',`url(${rosterAssets.button_depart})`);
$('stage-clear').style.setProperty('--roster-secondary',`url(${rosterAssets.button_cream})`);
$('battle-yarn-art').src=uiV15.icon_yarn_currency;
$('withdraw-icon').src=uiV15.icon_yarn_currency;
for(const icon of $('continue-stakes').querySelectorAll('img'))icon.src=uiV15.icon_yarn_currency;
for(const node of [$('roster-page'),$('roster-dialog'),$('end'),$('leave-confirm'),$('deadlock-help'),$('player-name-dialog'),$('cabin-decor'),$('local-reset-confirm'),$('pool-odds'),$('pool-result'),$('lobby-profile'),$('lobby-rank'),$('lobby-activity')]){
 for(const [variable,file] of [['texture','lavender_texture'],['card','card_bg_9slice'],['primary','button_depart'],['secondary','button_cream'],['close','icon_close']]){
  node.style.setProperty('--roster-'+variable,`url(${rosterAssets[file]})`);
 }
}
$('roster-back').innerHTML=sharedRosterSprite('back');
$('cabin-decor-back').style.setProperty('--button-icon',`url(${rosterAssets.icon_back})`);
$('roster-close').style.setProperty('--button-icon',`url(${rosterAssets.icon_close})`);
let previewTeam,rosterDraft=[],rosterPage,rosterTrigger,rosterSelectedSeat=0;
const petGrowthRules={
 treatXp:6,
 // Trial thresholds. Progress is saved as experience so the thresholds can change.
 stages:[{name:'幼生期',xp:0},{name:'成長期',xp:12},{name:'成熟期',xp:36}]
};
let feedingSession,feedingBusy=false;
function growthOf(id){
 const xp=Math.max(0,Number(cabinProgress.petGrowth?.[id])||0);
 const nextStage=petGrowthRules.stages.findIndex(step=>xp<step.xp);
 const stage=nextStage<0?petGrowthRules.stages.length-1:nextStage-1;
 const current=petGrowthRules.stages[stage],next=petGrowthRules.stages[stage+1];
 return {xp,current,next,mature:!next};
}
function treatStock(){
 const count=cabinProgress.shop?.treats;
 return Number.isSafeInteger(count)&&count>0?count:0;
}
function treatGrowthGuidePending(){
 const goal=cabinProgress.treatStarterGrowthGoal;
 return cabinProgress.treatStarterFirstClearClaimed&&Number.isFinite(goal)&&
  growthOf('orange').xp<goal&&treatStock()>0;
}
function paintFeeding(session,message=''){
 const {id}=session,{xp,current,next,mature}=growthOf(id),stock=treatStock();
 const max=next?next.xp-current.xp:current.xp,progress=next?xp-current.xp:max;
 const portrait=id==='black'?blackPortraitArt():rosterThumb(id);
 const treat=shopVisuals.treat;
 const unavailable=mature?'已達成熟期':stock===0?'肉泥條用完了':blackCatPreview?'餵食僅供正式試玩存檔':'';
 const guide=id==='orange'&&!unavailable&&treatGrowthGuidePending();
 $('roster-dialog-title').textContent=squadName(id);
 $('roster-dialog-body').innerHTML=`<section class="feeding-card">
  ${portrait}
  <p class="feeding-stock"><img src="${treat}" alt="肉泥條庫存"><span id="feeding-stock">${stock}</span></p>
  <strong class="feeding-stage" id="feeding-stage">${current.name}</strong>
  <progress class="feeding-progress" aria-label="${next?`距離${next.name}的成長進度`:'成長已達上限'}" value="${progress}" max="${max}"></progress>
  <div class="feeding-actions">
   <button id="roster-feed" type="button" aria-label="餵${squadName(id)}一根肉泥條" ${unavailable?'disabled':''}><img src="${treat}" alt=""> 餵 1 根${guide?rosterGuideArrow('feeding-guide-arrow'):''}</button>
  </div>
  <p id="feeding-status" class="feeding-status" role="status">${message||unavailable||(guide?`餵橘喵到${next.name}。`:'')}</p>
  ${rosterCharacterFacts(id)}
 </section>`;
 bindPress($('roster-feed'),()=>feedPet(session));
}
function openFeeding(id,index){
 const dialog=$('roster-dialog');
 if(!id||dialog.open||rosterPage!=='編隊')return;
 if(!blackCatPreview)refreshCabinProgress();
 if(index===undefined&&!codexOwns(id))return;
 feedingSession={id,index};
 dialog.toggleAttribute('data-feeding',true);
 paintFeeding(feedingSession);
 dialog.showModal();
}
async function feedPet(session){
 if(feedingBusy||blackCatPreview)return;
 feedingBusy=true;
 function feed(){
  if(feedingSession!==session||!$('roster-dialog').open||
   (session.index!==undefined&&rosterDraft[session.index]!==session.id))return;
  refreshCabinProgress();
  if(session.index===undefined&&!codexOwns(session.id))return;
  const growth=growthOf(session.id),stock=treatStock();
  if(growth.mature||stock===0){paintFeeding(session);return;}
  const nextXp=Math.min(petGrowthRules.stages.at(-1).xp,growth.xp+petGrowthRules.treatXp);
  const previous=cabinProgress;
  cabinProgress={...previous,shop:{...previous.shop,treats:stock-1},
   petGrowth:{...previous.petGrowth,[session.id]:nextXp}};
  if(!saveCabinProgress()){
   cabinProgress=previous;
   paintFeeding(session,'目前無法儲存，肉泥條已保留。');
   return;
  }
  if(shopState)shopState=readShopState();
  const nextGrowth=growthOf(session.id),stage=nextGrowth.current.name;
  if(session.id==='orange'&&nextGrowth.mature!==growth.mature)paintCabinProfileLook();
  const keepFocus=document.activeElement===$('roster-feed');
  paintFeeding(session,stage!==growth.current.name?`進入${stage}！`:'');
  if(keepFocus)($('roster-feed').disabled?$('roster-close'):$('roster-feed')).focus({preventScroll:true});
 }
 try{
  if(navigator.locks?.request)await navigator.locks.request(cabinProgressKey,feed);
  else feed();
 }finally{feedingBusy=false;}
}
function paintCabinGuide(){
 const phase=blackCatPreview?'preview':cabinProgress.firstReturn?cabinProgress.phase:'locked';
 const firstDeparture=phase==='locked'&&recordsFormalPlay()&&cabinProgress.cabinIntro==='depart';
 const guide=$('cabin-guide');
 const expected=phase==='codex'?'圖鑑':phase==='team'?'編隊':'';
 const feature=phase==='done'&&!shopPreview&&cabinProgress.shopUnlocked?cabinProgress.featureGuide:null;
 for(const button of $('cabin').querySelectorAll('[data-cabin-pane]')){
  const shop=button.dataset.cabinPane==='商店';
  button.disabled=shopPreview?!shop:shop?!canUseShop():phase==='locked';
  button.classList.toggle('onboarding-next',button.dataset.cabinPane===expected||shop&&feature==='shop');
 }
 $('cabin-depart').classList.toggle('onboarding-next',firstDeparture||phase==='depart');
 const toggle=$('cabin-drawer-toggle');
 toggle.disabled=!shopPreview&&(!cabinProgress.shopUnlocked||feature==='shop');
 $('cabin-drawer').hidden=toggle.disabled;
 if(toggle.disabled&&toggle.getAttribute('aria-expanded')==='true')setCabinDrawer(false);
 const pane=name=>$('cabin').querySelector(`[data-cabin-pane="${name}"]`).id;
 const expanded=toggle.getAttribute('aria-expanded')==='true';
 const stages={
  codex:[pane('圖鑑'),'打開圖鑑，兌換黑喵。'],
  team:[pane('編隊'),'打開編隊，把黑喵放進空席。'],
  depart:['cabin-depart','準備好了，點出發吧！'],
  shop:[pane('商店'),'商店開放了，進去看看吧！'],
  drawer:['cabin-drawer-toggle','展開側欄，看看新功能。'],
  rank:[expanded?'cabin-rank':'cabin-drawer-toggle','這裡可以查看排行榜。'],
  decor:[expanded?'cabin-display':'cabin-drawer-toggle','打開衣架，看看小屋裝飾和角色換裝。'],
  activity:[expanded?'cabin-activity':'cabin-drawer-toggle','這裡可以查看活動。']
 };
 const [target,message]=firstDeparture?['cabin-depart','']:(stages[feature??phase]??['','']);
 guide.dataset.target=target;
 guide.textContent=message;
 guide.hidden=!guide.textContent;
 $('cabin-guide-wrap').hidden=guide.hidden;
 $('cabin-guide-skip').hidden=!['shop','rank','decor','activity'].includes(feature);
 if(toggle.disabled)positionCabinGuideArrow();
 else positionCabinDrawer();
}
function positionCabinGuideArrow(){
 const arrow=$('cabin-guide-arrow'),target=$($('cabin-guide').dataset.target);
 if($('cabin').hidden||$('cabin-decor').open||!$('roster-page').hidden||!target||target.disabled||!target.getClientRects().length){
  arrow.hidden=true;
  return;
 }
 const box=target.getBoundingClientRect(),side=target.closest('.cabin-drawer');
 const right=box.left>window.innerWidth/2;
 arrow.style.left=(side?(right?box.left-4:box.right+4):(box.left+box.right)/2)+'px';
 arrow.style.top=(side?(box.top+box.bottom)/2:box.top-4)+'px';
 arrow.style.setProperty('--arrow-angle',side?(right?'-90deg':'90deg'):'0deg');
 arrow.hidden=false;
}
function advanceCabinFeature(from,to){
 if(shopPreview||blackCatPreview||!cabinProgress.shopUnlocked||cabinProgress.featureGuide!==from)return;
 cabinProgress.featureGuide=to;
 saveCabinProgress();
 paintCabinGuide();
}
function ownedRoster(){
 if(blackCatPreview)return pairHeartPreview&&pairHeartSolo?['orange']:['orange','black'];
 return ['orange',...(unlocked?['blue']:[]),...(cabinProgress.blackOwned?['black']:[])];
}
function cabinRosterTeam(){
 if(blackCatPreview)return previewTeam?previewTeam.filter(Boolean):ownedRoster();
 const team=cabinProgress.team;
 return cabinProgress.firstReturn&&Array.isArray(team)&&team.some(Boolean)?team.filter(Boolean):['orange'];
}
function rosterName(id){return rosterData[id].name??labCharacters[id].name;}
function squadName(id){return id==='orange'?'橘喵':rosterName(id);}
function rosterThumb(id){
 const young=id==='orange'&&!growthOf('orange').mature;
 const source=id==='orange'?(young?youngOrangePortrait:orangeArt.round):rosterAssets[rosterData[id].thumb];
 return `<img${young?' class="orange-young-thumb"':''} src="${source}" alt="">`;
}
const cabinDrawerKey=saveKey('furball-cabin-drawer-v01');
let cabinDrawerPosition,drawerDrag;
try{
 const position=JSON.parse(localStorage.getItem(cabinDrawerKey));
 if(position&&[position.x,position.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1))cabinDrawerPosition=position;
}catch{}
function cabinDrawerBounds(){
 const stage=$('cabin-scene').parentElement.getBoundingClientRect();
 const button=$('cabin-drawer-toggle').getBoundingClientRect();
 const top=$('cabin').querySelector('.cabin-top').getBoundingClientRect().bottom-stage.top+6;
 const bottom=$('cabin').querySelector('.cabin-nav').getBoundingClientRect().top-stage.top-6;
 const limit=Math.min(stage.height,window.innerHeight-stage.top);
 return {left:8,right:Math.max(8,stage.width-button.width-8),top,
  bottom:Math.max(top,Math.min(bottom,limit-8)-button.height),height:limit,width:stage.width,
  buttonWidth:button.width,buttonHeight:button.height};
}
function positionCabinDrawer(pointer){
 if($('cabin').hidden||$('cabin-drawer').hidden)return;
 const button=$('cabin-drawer-toggle'),drawer=button.parentElement,menu=$('cabin-drawer-items');
 const {left,right,top,bottom,width,height,buttonWidth,buttonHeight}=cabinDrawerBounds();
 const defaultY=Math.max(top,Math.min(height*.27,bottom));
 const x=Math.min(right,Math.max(left,pointer?.x??(cabinDrawerPosition?left+cabinDrawerPosition.x*(right-left):right)));
 const y=Math.min(bottom,Math.max(top,pointer?.y??(cabinDrawerPosition?top+cabinDrawerPosition.y*(bottom-top):defaultY)));
 drawer.style.setProperty('--drawer-x',x+'px');
 drawer.style.setProperty('--drawer-y',y+'px');
 if(!menu.hidden){
  const gap=5,edge=4,menuWidth=menu.offsetWidth,menuHeight=menu.offsetHeight;
  const stage=$('cabin-scene').parentElement.getBoundingClientRect();
  const footer=$('cabin').querySelector('.cabin-footer').getBoundingClientRect();
  const menuBottom=Math.min(height-8,footer.top-stage.top-6);
  const candidates=[
   [x+(buttonWidth-menuWidth)/2,y+buttonHeight+gap],
   [x+(buttonWidth-menuWidth)/2,y-menuHeight-gap],
   [x-menuWidth-gap,y],
   [x+buttonWidth+gap,y]
  ];
  const [px,py]=candidates.find(([mx,my],i)=>my>=top&&my+menuHeight<=menuBottom&&
   (i<2||mx>=edge&&mx+menuWidth<=width-edge))??candidates[0];
  drawer.style.setProperty('--drawer-menu-x',Math.max(edge,Math.min(px,width-menuWidth-edge))-x+'px');
  drawer.style.setProperty('--drawer-menu-y',Math.max(8,Math.min(py,height-menuHeight-8))-y+'px');
 }
 positionCabinGuideArrow();
 return {x:right>left?(x-left)/(right-left):0,y:bottom>top?(y-top)/(bottom-top):0};
}
function bindCabinDrawer(button){
 const drawer=button.parentElement;
 button.addEventListener('pointerdown',event=>{
  if(event.button!==0||drawerDrag)return;
  drawerDrag={id:event.pointerId,startX:event.clientX,startY:event.clientY,x:drawer.offsetLeft,y:drawer.offsetTop,moved:false};
  button.setPointerCapture(event.pointerId);
 });
 button.addEventListener('pointermove',event=>{
  const drag=drawerDrag;
  if(!drag||drag.id!==event.pointerId)return;
  const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
  if(!drag.moved&&Math.hypot(dx,dy)<7)return;
  drag.moved=true;
  drawer.setAttribute('data-dragging','');
  positionCabinDrawer({x:drag.x+dx,y:drag.y+dy});
 });
 function finishDrag(event,commit){
  const drag=drawerDrag;
  if(!drag||drag.id!==event.pointerId)return;
  drawerDrag=null;
  drawer.removeAttribute('data-dragging');
  if(drag.moved&&commit){
   cabinDrawerPosition=positionCabinDrawer({x:drag.x+event.clientX-drag.startX,y:drag.y+event.clientY-drag.startY});
   try{localStorage.setItem(cabinDrawerKey,JSON.stringify(cabinDrawerPosition));}catch{}
  }else if(!commit&&drag.moved)positionCabinDrawer();
  else if(commit&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<7){
   setCabinDrawer(button.getAttribute('aria-expanded')!=='true');
  }
 }
 button.addEventListener('pointerup',event=>finishDrag(event,true));
 button.addEventListener('pointercancel',event=>finishDrag(event,false));
 button.addEventListener('lostpointercapture',event=>finishDrag(event,false));
 button.addEventListener('click',event=>{
  if(event.detail===0)setCabinDrawer(button.getAttribute('aria-expanded')!=='true');
 });
 new ResizeObserver(()=>{if(!drawerDrag)positionCabinDrawer();}).observe($('cabin-scene').parentElement);
 window.addEventListener('resize',()=>{if(!drawerDrag)positionCabinDrawer();});
}
function setCabinDrawer(open){
 const button=$('cabin-drawer-toggle');
 button.setAttribute('aria-expanded',String(open));
 button.setAttribute('aria-label',open?'收合小屋側欄':'展開小屋側欄');
 $('cabin-drawer-items').hidden=!open;
 positionCabinDrawer();
 if(open)advanceCabinFeature('drawer','activity');
 if(['rank','decor','activity'].includes(cabinProgress.featureGuide))paintCabinGuide();
}
function profileAvatar(id){
 return rosterThumb(id??'orange')+'<span class="profile-ring-art" aria-hidden="true"></span>';
}
const profilePortraitKeys={orange:'orange',black:'black',green:'douhua',blue:'wenba',coral:'rainboot',star:'dusk'};
const profileFrames=Object.fromEntries(
 Object.entries({natural_stitch:'暖布',moss_leaf:'苔林',ice_crystal:'冰晶',ember_thread:'餘火',cloud_pearl:'雲朵',dusk_star:'暮星限定'})
  .map(([id,name])=>['round_'+id,`${name}圓框`]));
const defaultProfileLook={portrait:'orange',frame:'round_natural_stitch'};
const roundProfileFrame=frame=>typeof frame==='string'?frame.replace(/^square_/,'round_'):frame;
let profileEditor;
function canChooseProfileFrame(frame){
 return frame==='none'||frame===defaultProfileLook.frame||frame==='round_dusk_star'&&codexOwns('star');
}
function savedProfileLook(){
 const {portrait,frame}=cabinProgress.profileLook??{};
 return {
  portrait:Object.hasOwn(profilePortraitKeys,portrait)&&codexOwns(portrait)?portrait:defaultProfileLook.portrait,
  frame:frame==='none'||Object.hasOwn(profileFrames,roundProfileFrame(frame))?frame:defaultProfileLook.frame
 };
}
function profileLookArt({portrait,frame}){
 const frameKey=roundProfileFrame(frame).replace(/^round_/,'');
 return `<span class="profile-look" aria-hidden="true" ${frame==='none'?'':'data-framed'}>
  ${portrait==='black'?blackPortraitArt():portrait==='orange'&&!growthOf('orange').mature?
    `<span class="profile-portrait-art orange-young-profile-art">${rosterThumb('orange')}</span>`:
    sharedRosterSprite('round_'+profilePortraitKeys[portrait],'profile-portrait-art')}
  ${frame==='none'?'':portraitFrameArt(frameKey)}
 </span>`;
}
function portraitFrameArt(key){
 const {x,y,w,h}=portraitTrim.frames[key];
 return `<svg class="profile-frame-art" viewBox="${x} ${y} ${w} ${h}" overflow="hidden" aria-hidden="true" focusable="false">
  <svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">
   <use href="#round-portrait-frame-source"/>
  </svg></svg>`;
}
function blackPortraitArt(){
 return `<span class="profile-portrait-art blackcat-profile-art"><img src="${cabinV4.blackPortrait}" alt=""></span>`;
}
function paintCabinProfileLook(){
 $('cabin-player-avatar').innerHTML=profileLookArt(savedProfileLook());
}
function showProfileSummary(){
 profileEditor=null;
 $('lobby-profile').removeAttribute('data-editing');
 $('profile-summary').hidden=false;
 $('profile-editor').hidden=true;
 $('profile-title').textContent='玩家名片';
}
function paintProfileEditor(resetScroll=false){
 const {tab,look}=profileEditor;
 const portraits=tab==='portrait';
 const grid=$('profile-choices');
 grid.setAttribute('aria-labelledby',`profile-tab-${tab}`);
 $('profile-preview').innerHTML=profileLookArt(portraits?{portrait:look.portrait,frame:'none'}:look);
 $('profile-clear-frame').hidden=portraits;
 $('profile-clear-frame').setAttribute('aria-pressed',String(look.frame==='none'));
 for(const button of $('profile-editor').querySelectorAll('[data-profile-tab]')){
  button.setAttribute('aria-selected',String(button.dataset.profileTab===tab));
  button.tabIndex=button.dataset.profileTab===tab?0:-1;
 }
 grid.innerHTML=(portraits?rosterOrder:Object.keys(profileFrames)).map(id=>{
  const unlocked=portraits?codexOwns(id):canChooseProfileFrame(id);
  const text=portraits?squadName(id):profileFrames[id];
  const selected=(portraits?look.portrait:roundProfileFrame(look.frame))===id;
  const state=unlocked?'':selected?'，已套用，未解鎖':'，未解鎖';
  return `<button type="button" class="profile-choice" data-profile-choice="${id}" aria-pressed="${selected}" aria-label="${text}${state}" ${unlocked?'':'disabled'}>
   ${profileLookArt(portraits?{portrait:id,frame:'none'}:{portrait:look.portrait,frame:id})}${portraits?`<small>${text}</small>`:''}
   ${unlocked&&!selected?'':`<span class="decor-state" aria-hidden="true" ${unlocked?'':'data-lock'}>${unlocked?'✓':''}</span>`}
  </button>`;
 }).join('');
 if(resetScroll)grid.scrollTop=0;
}
function openProfileEditor(){
 const original=savedProfileLook();
 profileEditor={tab:'portrait',look:{...original},original};
 $('profile-summary').hidden=true;
 $('profile-editor').hidden=false;
 $('lobby-profile').setAttribute('data-editing','');
 $('profile-edit-status').hidden=true;
 $('profile-edit-confirm').disabled=false;
 $('profile-title').textContent='自訂名片';
 paintProfileEditor(true);
 $('profile-editor').querySelector('[data-profile-tab="portrait"]').focus({preventScroll:true});
}
function returnToProfileSummary(){
 paintPlayerProfile();
 $('profile-open-edit').focus({preventScroll:true});
}
async function saveProfileEditor(){
 if(!profileEditor||$('profile-edit-confirm').disabled)return;
 const session=profileEditor,draft={...session.look},status=$('profile-edit-status');
 const changes=Object.fromEntries(Object.entries(draft).filter(([field,value])=>value!==session.original[field]));
 if(!Object.keys(changes).length){returnToProfileSummary();return;}
 $('profile-edit-confirm').disabled=true;
 const commit=()=>{
  if(profileEditor!==session||!$('lobby-profile').open)return;
  refreshCabinProgress();
  const current=savedProfileLook(),look={...current,...changes};
  if(!codexOwns(look.portrait)||look.frame!==current.frame&&!canChooseProfileFrame(look.frame)){
   status.textContent='這個外觀尚未解鎖。';
  }else{
   const previous=cabinProgress.profileLook;
   cabinProgress.profileLook=look;
   if(saveCabinProgress()){
    paintCabinProfileLook();
    returnToProfileSummary();
    return;
   }
   if(previous)cabinProgress.profileLook=previous;
   else delete cabinProgress.profileLook;
   status.textContent='無法儲存外觀，請再試一次。';
  }
  status.hidden=false;
  $('profile-edit-confirm').disabled=false;
 };
 if(navigator.locks?.request)await navigator.locks.request(cabinProgressKey,commit);
 else commit();
}
function mountProfileEditor(){
 const editorFelt=JSON.parse($('profile-editor-felt').textContent);
 const contour=document.createElementNS(svg.namespaceURI,'image');
 contour.id='round-portrait-frame-source';
 contour.setAttribute('data-play-image',portraitTrim.atlas);
 contour.setAttribute('width',portraitTrim.size[0]);
 contour.setAttribute('height',portraitTrim.size[1]);
 $('fabric-tiles').append(contour);
 $('lobby-profile').style.setProperty('--profile-editor-felt',`url(${editorFelt})`);
 bindPress($('profile-open-edit'),openProfileEditor);
 bindPress($('profile-edit-cancel'),returnToProfileSummary);
 bindPress($('profile-edit-confirm'),saveProfileEditor);
 bindPress($('profile-clear-frame'),()=>{
  if(!profileEditor)return;
  profileEditor.look.frame='none';
  paintProfileEditor();
 });
 for(const button of $('profile-editor').querySelectorAll('[data-profile-tab]')){
  bindPress(button,()=>{
   if(!profileEditor)return;
   profileEditor.tab=button.dataset.profileTab;
   paintProfileEditor(true);
  });
 }
 $('profile-choices').addEventListener('click',event=>{
  const button=event.target.closest('[data-profile-choice]');
  if(isHandledTouchClick(event)||!profileEditor||!button||button.disabled)return;
  const id=button.dataset.profileChoice;
  profileEditor.look[profileEditor.tab]=id;
  paintProfileEditor();
  $('profile-choices').querySelector(`[data-profile-choice="${id}"]`)?.focus({preventScroll:true});
 });
 $('lobby-profile').addEventListener('close',()=>{
  if(!$('lobby-profile').open)showProfileSummary();
 });
}
function personalMetric(view,profile=false){
 const stage=view==='stage';
 const value=stage?(cabinProgress.highestCleared>=firstCampaignLevel?`第 ${cabinProgress.highestCleared} 關`:'尚未通關'):
  poolNumber.format(decorationScore(shopPreview?shopState?.owned:cabinProgress.shop?.owned??[]))+(profile?'':' 分');
 const badge=profile?`<img src="${approvedArt.profile[stage?'profile_flag':'profile_rosette']}" alt="">`:
  lobbyIcon(stage?'stage_flag':'decor_score_rosette');
 return `<div class="card-metric">${badge}
  <div><small>${stage?'最高通關':'裝飾分數'}</small><strong>${value}</strong></div></div>`;
}
function paintPlayerProfile(){
 showProfileSummary();
 const name=cabinProgress.playerName||'玩家';
 $('profile-avatar').innerHTML=profileLookArt(savedProfileLook());
 $('profile-name').textContent=name;
 $('profile-metrics').innerHTML=personalMetric('stage',true)+personalMetric('decor',true);
 const entries=Object.entries(cabinProgress.teamHistory??{}).filter(([ids,count])=>
  Number.isSafeInteger(count)&&count>0&&ids.split(',').every(id=>Object.hasOwn(rosterData,id)));
 entries.sort(([a,countA],[b,countB])=>countB-countA||a.localeCompare(b));
 const team=entries[0]?.[0].split(',')??[];
 $('profile-team').innerHTML=Array.from({length:3},(_,seat)=>{
  const id=team[seat];
  return id?`<span class="card-avatar" role="img" aria-label="${rosterName(id)}">${profileAvatar(id)}</span>`:
   '<span class="card-avatar empty-profile-seat" aria-label="空席">–</span>';
 }).join('');
}
function paintLobbyRanking(view){
 refreshCabinProgress();
 for(const button of $('lobby-rank').querySelectorAll('[data-rank-view]')){
  button.setAttribute('aria-selected',String(button.dataset.rankView===view));
  button.tabIndex=button.dataset.rankView===view?0:-1;
 }
 $('rank-personal').innerHTML=`<span class="rank-position" aria-label="本機紀錄第 1 筆">1</span>
  <div class="rank-identity">${profileLookArt(savedProfileLook())}<strong id="rank-player-name"></strong></div>${personalMetric(view)}`;
 $('rank-player-name').textContent=cabinProgress.playerName||'玩家';
}
const activityArt=JSON.parse($('activity-art').textContent);
const treatStarterReward=10;
let treatClaimBusy=false,bossYarnBusy=false;
const bossActivityTitle='完成 Boss 關獎勵';
const bossYarnBannerArt='./assets/2b919e27d97c4f9201c9.webp';
function bossYarnBanner(){
 return `<span class="activity-art activity-boss-art"><img src="${bossYarnBannerArt}" alt="">
  <strong>完成 Boss 關<br>獎勵</strong></span>`;
}
function bossYarnStatus(){
 const state=bossYarnRewardState();
 return state==='claimed'?'已領取':state==='ready'?'可領取':'完成 Boss 關後可領取';
}
function canReplayBossReward(){
 return recordsFormalPlay()&&tutorialYarnClaimed&&cabinProgress.featureGuide==='done'&&bossYarnRewardState()==='locked';
}
function startBossRewardReplay(team=cabinRosterTeam()){
 if(!canReplayBossReward()||adOn)return;
 cabinRun={completed:false,returned:false,yarnAward:0,team,practice:true,rewardReplay:true};
 startChallenge(bossRewardLevel);
}
function openBossRewardReplay(){
 if(!$('lobby-activity').open||!canReplayBossReward()||adOn)return;
 $('lobby-activity').close();
 startBossRewardReplay();
}
function bossYarnIcon(){
 return `<span class="activity-reward" aria-label="${bossYarnReward} 捲毛線">
  <img src="${uiV15.icon_yarn_currency}" alt="">+${bossYarnReward}</span>`;
}
function paintBossYarnActivity(notice=''){
 const detail=$('lobby-activity-body');
 const eligible=recordsFormalPlay()&&bossYarnRewardState()==='ready';
 $('activity-title').textContent=bossActivityTitle;
 detail.innerHTML=`<section class="activity-detail" data-boss-yarn-detail>
  ${bossYarnBanner()}
  <div class="activity-claim-panel">
   <div class="activity-actions">${bossYarnIcon()}${eligible?
    '<button id="activity-boss-claim" type="button" class="primary" data-primary>領取</button>':canReplayBossReward()?
    '<button id="activity-boss-replay" type="button" class="primary" data-primary>挑戰 Boss</button>':''}</div>
   <p id="activity-boss-status" class="activity-status" role="status"></p>
  </div>
  <button id="activity-back" type="button" class="primary">返回活動</button>
 </section>`;
 $('activity-boss-status').textContent=notice||bossYarnStatus();
 bindPress($('activity-back'),()=>{paintLobbyActivity();$('activity-boss-yarn').focus({preventScroll:true});});
 if($('activity-boss-claim'))bindPress($('activity-boss-claim'),claimBossYarn);
 if($('activity-boss-replay'))bindPress($('activity-boss-replay'),openBossRewardReplay);
}
async function claimBossYarn(){
 const button=$('activity-boss-claim');
 if(bossYarnBusy||!button||!$('lobby-activity').open)return;
 bossYarnBusy=true;
 button.disabled=true;
 let notice='';
 try{
  const saved=await withCabinProgress(()=>{
   refreshCabinProgress();
   if(!recordsFormalPlay()||bossYarnRewardState()!=='ready')return true;
   return commitCabinProgress({bossYarnReward:'claimed'},cabinYarn+bossYarnReward);
  });
  if(!saved)notice='這次無法儲存，請再試一次。';
  else{
   shopState=readShopState();
   $('cabin-yarn').textContent=cabinYarn;
  }
 }catch{notice='這次無法儲存，請再試一次。';}
 finally{bossYarnBusy=false;}
 if($('lobby-activity').open&&$('lobby-activity-body').querySelector('[data-boss-yarn-detail]')){
  paintBossYarnActivity(notice);
  ($('activity-boss-claim')??$('activity-back')).focus({preventScroll:true});
 }
}
function treatActivityEligible(){
 return recordsFormalPlay()&&Number.isSafeInteger(cabinProgress.highestCleared)&&cabinProgress.highestCleared>=firstCampaignLevel;
}
function paintLobbyActivity(view='list',notice=''){
 const body=$('lobby-activity-body');
 refreshCabinProgress();
 if(view==='boss-yarn'){paintBossYarnActivity(notice);return;}
 const claimed=Boolean(cabinProgress.treatStarterFirstClearClaimed),eligible=treatActivityEligible();
 const canClaim=eligible&&!claimed;
 const canGuideFeeding=claimed&&treatStock()>0&&!growthOf('orange').mature&&
  (treatGrowthGuidePending()||!Number.isFinite(cabinProgress.treatStarterGrowthGoal));
 const guideArrow=rosterGuideArrow('activity-guide-arrow');
 const status=claimed?'已領取':eligible?'可領取':'通過第 1 關後可領取';
 const reward=`<span class="activity-reward" aria-label="${treatStarterReward} 根肉泥條"><img src="${shopVisuals.treat}" alt="">×${treatStarterReward}</span>`;
 const arrow='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m4 2 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const treatBanner=`<span class="activity-art"><img src="${activityArt.treat}" alt=""><strong>肉條<br>大放送</strong></span>`;
 $('activity-title').textContent=view==='treat'?'肉條大放送':'活動列表';
 if(view==='treat'){
  body.innerHTML=`<section class="activity-detail">${treatBanner}
   <div class="activity-claim-panel"><strong>首次通關正式關卡</strong>
    <div class="activity-actions">${reward}
     ${canClaim?`<button id="activity-claim" class="primary" data-primary type="button">領取${guideArrow}</button>`:''}</div>
    <p class="activity-status" role="status">${notice||status}</p>
   </div>
   ${canGuideFeeding?`<button id="activity-feed-orange" class="primary" type="button" data-primary>前往編隊${guideArrow}</button>`:''}
   <button id="activity-back" class="primary" type="button">返回活動</button>
  </section>`;
  bindPress($('activity-back'),()=>{paintLobbyActivity();$('activity-treat').focus({preventScroll:true});});
  if($('activity-claim'))bindPress($('activity-claim'),claimTreatActivity);
  if($('activity-feed-orange'))bindPress($('activity-feed-orange'),openTreatFeedingGuide);
  return;
 }
 const active=canUseShop()&&shopState&&shopEventActive();
 body.innerHTML=`<div class="activity-list">
  <button id="activity-treat" class="activity-card" type="button" aria-label="肉條大放送，${status}">
   ${treatBanner}<span class="activity-strip">首通正式關卡 ${arrow}</span>${canClaim||canGuideFeeding?guideArrow:''}
  </button>
  <button id="activity-boss-yarn" class="activity-card" type="button">
   ${bossYarnBanner()}
   <span class="activity-strip">${bossYarnStatus()} ${arrow}</span>
  </button>
  ${active?`<button id="activity-pool-link" class="activity-card" type="button">
   <span class="activity-art"><img src="${poolSkin.art[poolSkin.pools.legendary.banner]}" alt=""></span>
   <span class="activity-strip">本期限定獎池 ${arrow}</span>
  </button>`:''}
 </div>`;
 bindPress($('activity-treat'),()=>{
  paintLobbyActivity('treat');
  ($('activity-claim')??$('activity-feed-orange')??$('activity-back')).focus({preventScroll:true});
 });
 bindPress($('activity-boss-yarn'),()=>{
  paintLobbyActivity('boss-yarn');
  ($('activity-boss-claim')??$('activity-boss-replay')??$('activity-back')).focus({preventScroll:true});
 });
 if(active)bindPress($('activity-pool-link'),()=>{
  $('lobby-activity').close();
  openFeaturedPool();
 });
}
function openTreatFeedingGuide(){
 const dialog=$('lobby-activity');
 if(!dialog.open||$('cabin').hidden||adOn||$('cabin-team').disabled)return;
 refreshCabinProgress();
 const next=growthOf('orange').next;
 if(!cabinProgress.treatStarterFirstClearClaimed||!next||!treatStock())return;
 if(!Number.isFinite(cabinProgress.treatStarterGrowthGoal)){
  cabinProgress.treatStarterGrowthGoal=next.xp;
  if(!saveCabinProgress())delete cabinProgress.treatStarterGrowthGoal;
 }
 dialog.close();
 $('cabin-team').focus({preventScroll:true});
 showCabinPane('編隊');
 if(rosterPage==='編隊'&&!$('roster-page').hidden&&!rosterDraft.includes('orange'))openFeeding('orange');
}
async function claimTreatActivity(){
 const button=$('activity-claim');
 if(treatClaimBusy||!button||!$('lobby-activity').open)return;
 treatClaimBusy=true;
 button.disabled=true;
 let notice='';
 const claim=()=>{
  refreshCabinProgress();
  if(!treatActivityEligible()||cabinProgress.treatStarterFirstClearClaimed)return;
  const prior=cabinProgress;
  cabinProgress={...prior,shop:{...prior.shop,treats:treatStock()+treatStarterReward},treatStarterFirstClearClaimed:true,
   treatStarterGrowthGoal:growthOf('orange').next?.xp};
  if(!saveCabinProgress()){
   cabinProgress=prior;
   notice='這次未能儲存，請再試一次。';
   return;
  }
  shopState=readShopState();
  notice='已領取。';
 };
 try{
  if(navigator.locks?.request)await navigator.locks.request(cabinProgressKey,claim);
  else claim();
 }catch{notice='這次未能領取，請再試一次。';}
 finally{treatClaimBusy=false;}
 if($('lobby-activity').open&&$('activity-back')){
  paintLobbyActivity('treat',notice);
  ($('activity-feed-orange')??$('activity-claim')??$('activity-back')).focus({preventScroll:true});
 }
}
function mountLobbyShortcuts(){
 const assets=document.createElementNS(svg.namespaceURI,'image');
 assets.id='lobby-atlas-source';
 assets.setAttribute('href',lobbyAtlas.data);
 assets.setAttribute('width',lobbyAtlas.width);
 assets.setAttribute('height',lobbyAtlas.height);
 $('fabric-tiles').append(assets);
 const portraits=document.createElementNS(svg.namespaceURI,'image');
 const {pets,felt}=lobbySupplement;
 portraits.id='codex-pets-source';
 portraits.setAttribute('data-play-image',pets.data);
 portraits.setAttribute('width',pets.size[0]);
 portraits.setAttribute('height',pets.size[1]);
 $('fabric-tiles').append(portraits);
 for(const key of ['ring','empty']){
  const frame={stat:'stat_plate',ring:'avatar_ring',empty:'empty_seat'}[key]??key;
  $('lobby-profile').style.setProperty(`--profile-${key}-art`,`url(${approvedArt.profile['profile_'+frame]})`);
 }
 $('lobby-rank').style.setProperty('--rank-panel-art',`url(${felt.rank_plum_panel})`);
 const toggle=$('cabin-drawer-toggle');
 toggle.innerHTML=lobbyIcon('drawer_toggle');
 bindCabinDrawer(toggle);
 $('cabin-decor-back').innerHTML=sharedRosterSprite('back');
 $('cabin-pane-close').innerHTML=lobbyIcon('icon_close');
 $('cabin-activity').innerHTML=lobbyIcon('event_calendar');
 $('cabin-rank').innerHTML=lobbyIcon('rank_trophy');
 mountProfileEditor();
 for(const [trigger,id,paint,from,to] of [
  ['cabin-profile-open','lobby-profile',paintPlayerProfile],
  ['cabin-activity','lobby-activity',paintLobbyActivity,'activity','decor'],
  ['cabin-rank','lobby-rank',()=>paintLobbyRanking('stage'),'rank','boss']
 ]){
  const dialog=$(id),close=dialog.querySelector('.atlas-close');
  if(id!=='lobby-profile')close.innerHTML=id==='lobby-rank'?sharedRosterSprite('back'):lobbyIcon('icon_close');
  bindPress(close,()=>dialog.close());
  dialog.addEventListener('close',()=>{
   if(!from||$('cabin').hidden)return;
   advanceCabinFeature(from,to==='boss'&&!recordsFormalPlay()?'done':to);
   if(to==='boss')showBossTutorial();
  });
  bindPress($(trigger),()=>{
   if($('cabin').hidden||dialog.open||adOn)return;
   clearCabinVoice();
   refreshCabinProgress();
   paint();
   dialog.showModal();
  });
 }
 for(const button of $('lobby-rank').querySelectorAll('[data-rank-view]')){
  bindPress(button,()=>paintLobbyRanking(button.dataset.rankView));
 }
}
const capsuleSelector=`button:is(.primary,.ui-action,.ui-round,.atlas-close,.roster-icon,
 .pool-action,.pool-question,[data-cabin-pane],#pause,#skill-tip-use,#skill-tip-close,#turn-left,#turn-right,
 #begin,#cover-gear,#cabin-settings,#cabin-drawer-toggle,#cabin-rank,#cabin-activity,#cabin-display,
 #cabin-depart,#cabin-guide-skip,#close-ad,
 #roster-feed,[data-choice=""],#reset,#random,#lab-back)`;
function mountCapsuleUI(){
 const apply=button=>{
  if(button.hasAttribute('data-capsule'))return;
  button.setAttribute('data-capsule','');
  if(button.matches('#cabin-depart,#begin,#challenge,#room-apply,#close-ad,#cabin-confirm-submit,#deadlock-exchange,#roster-confirm,#roster-feed,#player-name-submit,[data-primary]')){
   button.setAttribute('data-capsule-primary','');
  }
  if(getComputedStyle(button).position==='static')button.style.position='relative';
 };
 for(const button of document.querySelectorAll(capsuleSelector))apply(button);
 const dynamicControls=new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(!(node instanceof Element))continue;
   if(node.matches(capsuleSelector))apply(node);
   for(const button of node.querySelectorAll(capsuleSelector))apply(button);
  }
 });
 for(const container of document.querySelectorAll('#end,#roster-dialog-body,#roster-seat-actions,[data-cabin-content],#cabin-decor-card,#lobby-activity-body')){
  dynamicControls.observe(container,{childList:true,subtree:true});
 }
 const flashes=new WeakMap();
 function light(button){
  if(!button||button.disabled)return;
  clearTimeout(flashes.get(button));
  button.setAttribute('data-capsule-lit','');
  flashes.set(button,setTimeout(()=>button.removeAttribute('data-capsule-lit'),140));
 }
 document.addEventListener('pointerdown',event=>{
  if(event.button===0)light(event.target.closest('button:is([data-capsule],.ui-tab)'));
 },true);
 document.addEventListener('keydown',event=>{
  if(!event.repeat&&(event.key==='Enter'||event.key===' '))light(event.target.closest?.('button:is([data-capsule],.ui-tab)'));
  const tab=event.target.closest?.('button[role="tab"]');
  if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const buttons=[...tab.closest('[role="tablist"]').querySelectorAll('button[role="tab"]:not(:disabled)')];
  const index=buttons.indexOf(tab);
  const next=event.key==='Home'?buttons[0]:event.key==='End'?buttons.at(-1):
   buttons[(index+buttons.length+(event.key==='ArrowLeft'?-1:1))%buttons.length];
  event.preventDefault();
  next?.focus();
  next?.click();
 },true);
 const glyphs=[
  ['#cover-gear,#cabin-settings','⚙︎'],['#roster-back,#cabin-decor-back,#lobby-rank .atlas-close','‹'],
  ['#cabin-pane-close','‹'],
  ['#lobby-profile .atlas-close,#roster-close,#lobby-activity .atlas-close,#pool-odds-close,#skill-tip-close','×']
 ];
 for(const [selector,glyph] of glyphs)for(const button of document.querySelectorAll(selector)){
  button.innerHTML=`<span class="ui-glyph" aria-hidden="true">${glyph}</span>`;
  if(glyph==='×'){button.setAttribute('data-danger','');button.classList.add('modal-close');}
 }
 $('begin').textContent='開始遊戲';
 $('cabin-drawer-toggle').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 $('pause').innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-pause"/></svg>';
 $('cabin-display').innerHTML=`<img class="capsule-hanger" src="${uiV15.icon_hanger}" alt="">`;
}
function mountFeltScroll(shell){
 const view=shell.querySelector('[data-scroll-viewport]');
 for(const label of ['aria-label','aria-labelledby']){
  if(shell.hasAttribute(label)&&!view.hasAttribute(label))view.setAttribute(label,shell.getAttribute(label));
 }
 if(!view.hasAttribute('role'))view.setAttribute('role','region');
 const rail=document.createElement('span'),thumb=document.createElement('span');
 rail.className='felt-scrollbar';thumb.className='felt-scroll-thumb';
 rail.setAttribute('aria-hidden','true');
 rail.hidden=true;rail.append(thumb);shell.append(rail);
 let press;
 const maxScroll=()=>view.scrollHeight-view.clientHeight;
 function sync(){
  const overflow=view.clientHeight>0&&maxScroll()>1;
  rail.hidden=!overflow;
  if(!overflow){view.removeAttribute('tabindex');return;}
  view.tabIndex=0;
  const height=rail.clientHeight;
  const size=Math.min(height,Math.max(20,Math.round(height*view.clientHeight/view.scrollHeight)));
  rail.style.setProperty('--scroll-thumb',size+'px');
  rail.style.setProperty('--scroll-top',(height-size)*view.scrollTop/maxScroll()+'px');
 }
 function scrub(y){
  const span=rail.clientHeight-thumb.offsetHeight;
  if(span>0)view.scrollTop=(y-rail.getBoundingClientRect().top-press.offset)*maxScroll()/span;
 }
 const sizeObserver=new ResizeObserver(sync);
 sizeObserver.observe(view);
 const contentObserver=new MutationObserver(sync);
 contentObserver.observe(view,{childList:true,subtree:true});
 view.addEventListener('scroll',sync,{passive:true});
 view.addEventListener('load',sync,true);
 view.addEventListener('keydown',event=>{
  if(event.target!==view||rail.hidden)return;
  const step={ArrowDown:40,ArrowUp:-40,PageDown:view.clientHeight*.9,PageUp:-view.clientHeight*.9,
   Home:-maxScroll(),End:maxScroll()}[event.key];
  if(step==null)return;
  event.preventDefault();
  view.scrollTo({top:view.scrollTop+step,behavior:'instant'});
 });
 rail.addEventListener('pointerdown',event=>{
  if(event.button!==0||press)return;
  event.preventDefault();
  press={id:event.pointerId,offset:event.target===thumb?event.clientY-thumb.getBoundingClientRect().top:thumb.offsetHeight/2};
  rail.setPointerCapture(event.pointerId);
  view.focus({preventScroll:true});
  scrub(event.clientY);
 });
 rail.addEventListener('pointermove',event=>{if(press?.id===event.pointerId)scrub(event.clientY);});
 rail.addEventListener('lostpointercapture',()=>{press=undefined;});
 rail.addEventListener('wheel',event=>{
  event.preventDefault();
  view.scrollTop+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?view.clientHeight:1);
 },{passive:false});
}
function codexOwns(id){
 return id==='star'?(shopPreview?shopState?.owned:cabinProgress.shop?.owned)?.includes('muxing'):ownedRoster().includes(id);
}
function codexThumb(id,alignBottom=false){
 if(id==='orange')return `<img class="codex-thumb orange-codex-art" src="${orangeArt.codex}" alt="">`;
 const key={black:'black',blue:'wenba',green:'douhua',coral:'rainboot',star:'muxing'}[id];
 const {x,y,w,h}=lobbySupplement.pets.frames[key];
 return `<svg class="codex-thumb" viewBox="0 0 ${w} ${h}"${alignBottom?' preserveAspectRatio="xMidYMax meet"':''} aria-hidden="true" focusable="false">
  <svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><use href="#codex-pets-source"/></svg>
 </svg>`;
}
const codexPictureOverrides={"coral":"./assets/f85c8aa8af1fd4a58fad.webp","star":"./assets/eb185bd04c09fcfd26fb.webp"};
// Keep the approved transparent images. Fit their visible portrait bounds to the card.
const codexCardViews={coral:'40 111 365 383',star:'131 141 334 353'};
function codexCharacterArt(id,forCard=false){
 const source=codexPictureOverrides[id];
 if(!source)return codexThumb(id,forCard);
 if(!forCard)return `<img class="codex-thumb transparent-codex-art" src="${source}" alt="">`;
 return `<svg class="codex-thumb transparent-codex-art" viewBox="${codexCardViews[id]}" preserveAspectRatio="xMidYMax meet"
  aria-hidden="true" focusable="false"><image href="${source}" width="512" height="512"/></svg>`;
}
function shouldGuideBlackCat(){
 return recordsFormalPlay()&&cabinProgress.phase==='codex'&&!codexOwns('black');
}
function rosterGuideArrow(className='codex-guide-arrow'){
 return `<img class="${className}" src="${$('tutorial-arrow').src}" alt="">`;
}
function codexCard(id){
 const owned=codexOwns(id),{limited,unavailable,codexName=rosterName(id)}=rosterData[id];
 const condition=owned?'已持有':unavailable?'尚未開放':id==='black'?`${blackCatCost} 捲毛線兌換`:
  id==='blue'?'完成正式挑戰': '商店限定獎池';
 const price=id==='black'&&!owned;
 const status=limited?'限定':owned?'':price?`<img src="${uiV15.icon_yarn_currency}" alt=""><span>${poolNumber.format(blackCatCost)}</span>`:condition;
 const frame=sharedRosterSprite(limited?'limited_rect':'ordinary_rect','codex-frame');
 return `<button class="roster-card" type="button" data-character="${id}" aria-label="${codexName}，${condition}" ${owned?'':'data-locked'} ${limited?'data-limited':''}>
  ${frame}
  <span class="character-card-art">${codexCharacterArt(id,true)}</span>
  <span class="character-card-caption"><strong>${codexName}</strong><small class="codex-status"${price?' data-codex-price':''}>${status}</small></span>
  ${id==='black'&&shouldGuideBlackCat()?rosterGuideArrow():''}
  ${id==='black'&&!owned?'':`<span class="decor-state codex-lock" ${owned?'':'data-lock'} aria-hidden="true">${owned?'✓':''}</span>`}
 </button>`;
}
function renderRoster(){
 const team=rosterPage==='編隊',grid=$('roster-grid');
 const teamGuide=team&&!blackCatPreview&&cabinProgress.phase==='team';
 const feedGuide=team&&rosterDraft.includes('orange')&&treatGrowthGuidePending();
 const guidePet=teamGuide&&!feedGuide?['black','orange'].find(id=>!rosterDraft.includes(id)):undefined;
 const guideSeat=guidePet?(rosterDraft[rosterSelectedSeat]?rosterDraft.indexOf(null):rosterSelectedSeat):-1;
 grid.toggleAttribute('data-team',team);
 $('roster-seat-area').toggleAttribute('data-seats',team);
 $('roster-seat-area').classList.toggle('felt-inset',team);
 $('roster-page').firstElementChild.toggleAttribute('data-codex',!team);
 const wallet=$('roster-wallet');
 wallet.hidden=team;
 if(!team)wallet.innerHTML=`<img src="${uiV15.icon_yarn_currency}" alt="毛線捲">${poolNumber.format(shopPreview?shopState.yarn:cabinYarn)}`;
 grid.innerHTML=team?rosterDraft.map((id,i)=>`<button class="roster-card" type="button" data-seat="${i}" ${id?`data-member="${id}"`:''} aria-pressed="${i===rosterSelectedSeat}" aria-label="第 ${i+1} 席，${id?squadName(id):'空席'}">
  ${id?codexThumb(id):`<span class="roster-slot-plus" aria-hidden="true">${atlasFrame('seat-empty')}＋</span>`}<strong class="roster-slot-name">${id?squadName(id):'空席'}</strong>
  ${i===guideSeat||(feedGuide&&id==='orange')?rosterGuideArrow('team-guide-arrow'):''}</button>`).join(''):
  rosterOrder.map(codexCard).join('');
 if(guideSeat>=0)grid.children[guideSeat].setAttribute('data-team-guide-seat','');
 if(feedGuide)grid.querySelector('[data-member="orange"]')?.setAttribute('data-orange-feed-guide','');
 for(const button of grid.querySelectorAll('button'))bindPress(button,()=>{
  if(!team){openRosterDetail(button.dataset.character);return;}
  const index=Number(button.dataset.seat);
  selectRosterSeat(index);
  if(rosterDraft[index])openFeeding(rosterDraft[index],index);
 });
 const combo=$('roster-combo');
 combo.hidden=!(team&&pairHeartPreview&&rosterDraft.includes('orange')&&rosterDraft.includes('black'));
 combo.textContent=combo.hidden?'':'雙喵補給';
 const confirm=$('roster-confirm');
 confirm.hidden=!team;
 $('roster-team-options').hidden=!team;
 if(team)renderRosterChoices(guidePet);
 const guide=$('roster-guide');
 guide.hidden=!guidePet;
 guide.textContent=guidePet?`把${squadName(guidePet)}拖到上方的「＋」空席。`:'';
 confirm.disabled=teamGuide?!(rosterDraft.includes('orange')&&rosterDraft.includes('black')):!rosterDraft.some(Boolean);
 confirm.innerHTML='確認編隊'+(teamGuide&&!feedGuide&&!confirm.disabled?rosterGuideArrow('team-guide-arrow'):'');
}
function openRoster(name){
 if($('roster-page').hidden)rosterTrigger=document.activeElement;
 refreshCabinProgress();
 rosterPage=name;
 const team=(blackCatPreview?previewTeam:cabinProgress.team)??cabinRosterTeam();
 rosterDraft=Array.from({length:3},(_,i)=>team[i]??null);
 rosterSelectedSeat=Math.max(0,rosterDraft.indexOf(null));
 $('roster-title').textContent=name;
 $('roster-page').hidden=false;
 $('cabin').inert=true;
 renderRoster();
 $('roster-page').firstElementChild.scrollTop=0;
 $('roster-owned-grid').scrollTop=0;
 $('roster-grid').scrollTop=0;
 positionScreenBrand();
 $('roster-back').focus({preventScroll:true});
}
function closeRoster(){
 $('roster-page').hidden=true;
 $('cabin').inert=false;
 refreshCabinProgress();
 paintConfirmedCabinTeam();
 paintCabinGuide();
 positionScreenBrand();
 rosterTrigger?.focus({preventScroll:true});
}
function rosterCharacterFacts(id){
 const character=rosterData[id],held=codexOwns(id);
 const pending='<span data-pending>未公開</span>';
 const condition=character.unavailable?'尚未開放':character.limited?'暮星限定獎池':id==='orange'?'初始角色':
  id==='blue'?'完成整趟正式挑戰':`<strong class="codex-cost">${poolNumber.format(blackCatCost)}</strong><span class="sr-only">捲毛線兌換</span>${held?'':'<span>持有 '+poolNumber.format(cabinYarn)+'</span>'}`;
 const glyph=key=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${key}"/></svg>`;
 const unlockIcon=id==='black'?`<img src="${uiV15.icon_yarn_currency}" alt="">`:glyph(character.limited?'icon-score':'icon-lock');
 const activeIcon=id==='black'?`<img src="${cabinV4.extras.rerollIcon}" alt="">`:glyph('icon-energy');
 const active=character.skill?`<strong>${character.skill}</strong><span>${skillDescriptions[id]}</span>`:pending;
 const passive=id==='orange'?'每回合棋盤會隨機出現一顆愛心。':
  id==='black'?'每回合，棋盤會隨機填入一格六邊形。':pending;
 const passiveIcon=id==='black'?roleTileIcon('black'):id==='orange'?atlasFrame('heart'):glyph('icon-seat');
 const passiveLocked=passive===pending||!held||!growthOf(id).mature;
 const passiveLock=passiveLocked?`<span class="codex-passive-lock">${glyph('icon-lock')}<span class="sr-only">未解鎖</span></span>`:'';
 const fact=(key,label,art,value)=>`<div class="codex-fact" data-info="${key}"${key==='passive'&&passiveLocked?' data-passive-locked':''}><dt>${art}<span class="${key==='unlock'?'sr-only':'skill-fact-label'}">${label}</span></dt><dd>${value}</dd>${key==='passive'?passiveLock:''}</div>`;
 return `<dl class="codex-facts">
   ${fact('unlock','解鎖條件',unlockIcon,condition)}
   ${fact('active','主動技能',activeIcon,active)}
   ${fact('passive','被動技能',passiveIcon,`<strong>成年後</strong>${passive}`)}
  </dl>`;
}
function openRosterDetail(id){
 if($('roster-dialog').open)return;
 $('roster-dialog').removeAttribute('data-feeding');
 const character=rosterData[id],held=codexOwns(id);
 $('roster-dialog').toggleAttribute('data-limited',Boolean(character.limited));
 $('roster-dialog').toggleAttribute('data-codex-locked',!held);
 $('roster-dialog-title').textContent=character.codexName??rosterName(id);
 const shortfall=Math.max(0,blackCatCost-cabinYarn);
 const canRedeem=!blackCatPreview&&cabinProgress.phase!=='locked'&&!shortfall;
 $('roster-dialog-body').innerHTML=`<div class="roster-detail">${codexCharacterArt(id)}
  ${rosterCharacterFacts(id)}
  ${id==='black'&&!held?`<button id="redeem-black" class="ui-action" type="button" data-primary ${canRedeem?'':'disabled'}>確認兌換${canRedeem&&shouldGuideBlackCat()?rosterGuideArrow():''}</button>
   <p id="redeem-note" role="status">${shortfall?`還差 ${shortfall} 捲毛線。`:''}</p>`:''}
  ${character.limited?`<button id="codex-pool-link" class="ui-action" type="button" data-primary ${canUseShop()?'':'disabled'}>前往暮星獎池</button>
   ${canUseShop()?'':'<p>商店尚未開放。</p>'}`:''}
 </div>`;
 if($('redeem-black'))bindPress($('redeem-black'),redeemBlackCat);
 if($('codex-pool-link'))bindPress($('codex-pool-link'),()=>{
  $('roster-dialog').close();
  closeRoster();
  openFeaturedPool();
 });
 $('roster-dialog').showModal();
}
async function redeemBlackCat(){
 const button=$('redeem-black'),dialog=$('roster-dialog');
 if(!button||button.disabled||!dialog.open||blackCatPreview)return;
 button.disabled=true;
 const redeem=()=>{
  if(!dialog.open||$('redeem-black')!==button)return;
  refreshCabinProgress();
  if(cabinProgress.blackOwned){dialog.close();renderRoster();return;}
  if(cabinProgress.phase==='locked'||cabinYarn<blackCatCost){
   dialog.close();
   openRosterDetail('black');
   return;
  }
  const before={...cabinProgress},balance=cabinYarn;
  cabinYarn-=blackCatCost;
  cabinProgress.blackOwned=true;
  if(cabinProgress.phase==='codex')cabinProgress.phase='team';
  if(!saveCabinProgress()){
   cabinProgress=before;cabinYarn=balance;
   $('redeem-note').textContent='這次無法儲存兌換，請再試一次。';
   button.disabled=false;
   return;
  }
  $('cabin-yarn').textContent=cabinYarn;
  dialog.close();
  closeRoster();
 };
 if(navigator.locks?.request)await navigator.locks.request(cabinProgressKey,redeem);
 else redeem();
}
function selectRosterSeat(index){
 rosterSelectedSeat=index;
 renderRoster();
 $('roster-grid').querySelector(`[data-seat="${index}"]`).focus({preventScroll:true});
}
function renderRosterChoices(guidePet){
 const index=rosterSelectedSeat,selected=rosterDraft[index],choices=$('roster-owned-grid');
 $('roster-seat-actions').innerHTML=selected?
  '<button type="button" class="roster-remove" data-choice="">移除</button>':'';
 const owned=ownedRoster();
 const available=owned.filter(id=>!rosterDraft.includes(id));
 const locked=rosterOrder.filter(id=>!owned.includes(id));
 const scrollTop=choices.scrollTop;
 choices.innerHTML=[...available,...locked].map(id=>{
  const name=squadName(id),enabled=available.includes(id),guided=enabled&&id===guidePet;
  const held=codexOwns(id),limited=rosterData[id].limited;
  const condition=held?'尚未開放上陣':'未解鎖';
  return `<button class="roster-card" type="button" data-choice="${id}" ${held?'':'data-unowned'} ${limited?'data-limited':''}
   ${enabled?'':`disabled data-locked aria-label="${name}，${condition}"`} ${guided?'data-team-guide-source aria-describedby="roster-guide"':''}>
   ${sharedRosterSprite(limited?'limited_rect':'ordinary_rect','roster-choice-frame')}
   <span class="character-card-art roster-choice-art">${codexThumb(id,true)}</span>
   <span class="character-card-caption"><strong>${name}</strong></span>${enabled?'':'<span class="decor-state squad-lock" data-lock aria-hidden="true"></span>'}
   ${guided?rosterGuideArrow('team-guide-arrow'):''}
  </button>`;
 }).join('');
 choices.scrollTop=scrollTop;
 for(const button of $('roster-team-options').querySelectorAll('[data-choice]:not(:disabled)')){
  bindPress(button,()=>{
   const id=button.dataset.choice;
   if(id&&rosterDraft.includes(id))return;
   rosterDraft[index]=id||null;
   selectRosterSeat(index);
  });
 }
}
function bindRosterDrag(){
 const page=$('roster-page'),seats=$('roster-grid');
 let press,skipClick=false;
 const seatAt=(x,y)=>document.elementFromPoint(x,y)?.closest('#roster-grid [data-seat]');
 page.addEventListener('dragstart',event=>event.preventDefault());
 page.addEventListener('pointerdown',event=>{
  if(press||event.button!==0||!event.isPrimary)return;
  skipClick=false;
  const source=event.target.closest('#roster-owned-grid button[data-choice]:enabled,[data-seat][data-member]');
  if(!source)return;
  if(source.hasAttribute('data-choice')&&(!rosterDraft.includes(null)||
   (event.pointerType==='touch'&&!event.target.closest('.roster-choice-art'))))return;
  press={source,id:event.pointerId,x:event.clientX,y:event.clientY};
 });
 page.addEventListener('pointermove',event=>{
  if(press?.id!==event.pointerId)return;
  const {source}=press;
  if(!press.art){
   if(Math.hypot(event.clientX-press.x,event.clientY-press.y)<=10)return;
   source.setPointerCapture(event.pointerId);
   press.art=document.createElement('div');
   press.art.className='roster-drag-art';
   press.art.setAttribute('aria-hidden','true');
   press.art.innerHTML=codexThumb(source.dataset.choice||source.dataset.member);
   page.append(press.art);
   source.setAttribute('data-drag-source','');
   for(const seat of seats.children)seat.toggleAttribute('data-drop-ready',!rosterDraft[Number(seat.dataset.seat)]);
  }
  const {clientX,clientY}=event;
  press.art.style.left=clientX+'px';
  press.art.style.top=clientY+'px';
  const seat=seatAt(clientX,clientY),target=seat?.hasAttribute('data-drop-ready')?seat:null;
  if(target!==press.target){
   press.target?.removeAttribute('data-drop-over');
   target?.setAttribute('data-drop-over','');
   press.target=target;
  }
 });
 function finish(event){
  if(press?.id!==event.pointerId)return;
  if(event.type==='lostpointercapture'&&event.target!==press.source)return;
  const {source,art}=press;
  press=undefined;
  if(!art)return;
  skipClick=true;
  const target=seatAt(event.clientX,event.clientY);
  const index=Number(target?.dataset.seat),from=source.dataset.seat,id=source.dataset.choice||source.dataset.member;
  art.remove();
  source.removeAttribute('data-drag-source');
  for(const seat of seats.children){
   seat.removeAttribute('data-drop-ready');
   seat.removeAttribute('data-drop-over');
  }
  if(source.hasPointerCapture(event.pointerId))source.releasePointerCapture(event.pointerId);
  if(event.type!=='pointerup'||!ownedRoster().includes(id))return;
  if(from!=null&&!target){
   const landing=document.elementFromPoint(event.clientX,event.clientY);
   if(!landing||!page.contains(landing)||seats.contains(landing))return;
   rosterDraft[Number(from)]=null;
   selectRosterSeat(Number(from));
   $('roster-drop-status').textContent=`${squadName(id)}已移出編隊`;
   return;
  }
  if(!target||rosterDraft[index])return;
  if(from!=null)rosterDraft[Number(from)]=null;
  else if(rosterDraft.includes(id))return;
  rosterDraft[index]=id;
  selectRosterSeat(index);
  $('roster-drop-status').textContent=`${squadName(id)}放入第 ${index+1} 席`;
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,finish,true);
 page.addEventListener('click',event=>{
  if(!skipClick||!event.detail)return;
  skipClick=false;
  event.stopImmediatePropagation();
 },true);
}
bindRosterDrag();
bindPress($('roster-back'),closeRoster);
bindPress($('roster-close'),()=>$('roster-dialog').close());
$('roster-dialog').addEventListener('close',()=>{
 const session=feedingSession;
 feedingSession=undefined;
 $('roster-dialog').removeAttribute('data-feeding');
 $('roster-dialog').removeAttribute('data-limited');
 $('roster-dialog').removeAttribute('data-codex-locked');
 if(session&&rosterPage==='編隊'&&!$('roster-page').hidden){
  if($('roster-grid').querySelector('[data-orange-feed-guide]')&&!treatGrowthGuidePending())renderRoster();
  ($('roster-grid').querySelector(`[data-seat="${session.index}"]`)??$('roster-back')).focus({preventScroll:true});
 }
});
bindPress($('roster-confirm'),()=>{
 if(rosterPage!=='編隊'||$('roster-confirm').disabled)return;
 const nextTeam=[...rosterDraft];
 if(blackCatPreview)previewTeam=nextTeam;
 else{
  refreshCabinProgress();
  const previous={team:cabinProgress.team,phase:cabinProgress.phase};
  cabinProgress.team=nextTeam;
  if(cabinProgress.phase==='team')cabinProgress.phase='depart';
  if(!saveCabinProgress()){
   Object.assign(cabinProgress,previous);
   $('roster-guide').hidden=false;
   $('roster-guide').textContent='編隊未能儲存，請再試一次。';
   return;
  }
 }
 closeRoster();
});
function openIcePreview(){
 cabinRun=undefined;
 first=false;
 beginRound(startIcePreview(seed,mode,Math.floor(Math.random()*2**32)));
 $('hand').querySelector('button')?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function restartStage(){if(g.lab)openLab();else if(g.icePreview)openIcePreview();else startChallenge(g.level,g.entryScore,undefined,g.entryYarn);}
let selectedTeam=['orange'], labSeed=labRules.colorSeed, wenbaUnlocked=false;
const labUnlockKey=saveKey('furball-lab-wenba');
try{wenbaUnlocked=localStorage.getItem(labUnlockKey)==='1';}catch{}
function unlockWenba(){
 if(wenbaUnlocked)return false;
 wenbaUnlocked=true;
 try{localStorage.setItem(labUnlockKey,'1');}catch{}
 return true;
}
function openLab(){
 first=false;
 beginRound(startLab(selectedTeam,labSeed));
 window.scrollTo(0,0);
}
function paintLabPicker(){
 $('lab-picker-hint').textContent=wenbaUnlocked?'汶八已解鎖。可單帶或雙帶，局中不換隊。':'先帶橘捲試玩。成功落子一次，下一局就能選汶八。';
 for(const option of $('lab-options').children){
  const id=option.dataset.role;
  option.disabled=id==='blue'&&!wenbaUnlocked;
  option.setAttribute('aria-pressed',String(selectedTeam.includes(id)));
  option.querySelector('span').textContent=option.disabled?'首次落子後解鎖':labCharacters[id].skill;
 }
 $('lab-play').textContent=selectedTeam.length===2?'開始雙帶':'開始單帶';
}
function chooseLabRole(){
 if(!first||!$('lab-picker').hidden)return;
 $('intro').hidden=true;
 $('lab-picker').hidden=false;
 $('lab-seed-input').value=labSeed;
 paintLabPicker();
 $('lab-options').querySelector('button')?.focus({preventScroll:true});
}
function backToLabPicker(){goHome();chooseLabRole();}
function goHome(){
 first=true;
 beginRound(start(seed,mode));
 window.scrollTo(0,0);
 $('begin').focus({preventScroll:true});
}
function hideTurnBanner(){
 clearTimeout(turnBannerTimer);
 $('turn-banner').hidden=true;
 $('split-banner').hidden=true;
 $('redraw-banner').hidden=true;
}
function showSkillBanner(id){
 hideTurnBanner();
 const banner=$(id),duration=banner.classList.contains('skill-banner-slide')?1220:760;
 banner.style.setProperty('--skill-banner-time',duration+'ms');
 banner.hidden=false;
 turnBannerTimer=setTimeout(hideTurnBanner,duration);
 return duration;
}
function fadeInfo(){
 if(g.tutorial)return;
 clearTimeout(infoTimer);
 infoTimer=setTimeout(()=>{last='';$('info').textContent='';},2400);
}
function rotateSelection(i,direction){
 const before=g.hand[i]?.p;
 if(first||adOn||$('pause-menu').open||drag||!turnHand(g,i,direction))return;
 handTurn={i,before};
 paint();
 handTurn=null;
 if(!rotationAnnounced){
  rotationAnnounced=true;
  showSkillBanner('turn-banner');
 }
}
function cancelSelectedTurn(){
 if(drag||!cancelTurn(g))return;
 selected=-1;
 hover=null;
 hideTurnBanner();
 paint();
}
function selectRotationCard(i){
 if(charmStep||!switchTurn(g,i))return false;
 selected=i;
 hover=null;
 rotationAnnounced=false;
 hideTurnBanner();
 paint();
 return true;
}
function chooseSkillHand(i,direction=0){
 if(charmStep!=='hand'||!useHandSkill(g,skillOwner,i))return;
 const role=labCharacters[skillOwner];
 if(role.action!=='rotate')cancelEnergyFlights(skillOwner);
 closeSkillTip();
 charmStep='';
 skillOwner=undefined;
 clearBossCue();
 if(role.action==='rotate'){
  rotationAnnounced=false;
  selected=i;
  last='';
  if(direction){rotateSelection(i,direction);if(g.status!=='playing')finish();return;}
 }else{
  last='汶八拆成兩片，總格數相同。';
  showSkillBanner('split-banner');
 }
 paint();
 fadeInfo();
 if(g.status!=='playing')finish();
}
function moveLabBoss(q,r){
 if(charmStep!=='spot'||!charm(g,skillOwner,q,r))return;
 charmStep='';
 skillOwner=undefined;
 clearFeedback();
 setArena();
 last='魅惑成功。從冰霜王的新位置找出共邊的消除線。';
 paint();
}
function canActivateSkill(id){
 if(g.status!=='playing'||g.energy[id]!==labRules.energyMax)return false;
 const action=labCharacters[id].action;
 if(action==='redraw')return canRedraw(g);
 if(action==='charm')return true;
 return skillHandOptions(g,id).length>0;
}
function startSkill(id){
 if(first||adOn||bombAnimation||charmStep||g.status!=='playing'||g.energy[id]!==labRules.energyMax)return;
 const role=labCharacters[id];
 if(role.action==='redraw'){
  if(drag||surface.inert||$('pause-menu').open||!redrawBlackHand(g))return;
  cancelEnergyFlights(id);
  closeSkillTip();
  selected=-1;hover=null;
  last=`${role.skill}！剩餘手牌已重抽。`;
  if(g.status==='playing'&&!legal(g))last+='手牌仍放不下，可用亮起的角色技能救盤。';
  handRedrawn=true;
  paint();
  handRedrawn=false;
  fadeInfo();
  const duration=showSkillBanner('redraw-banner');
  if(g.status!=='playing')finishTimer=setTimeout(finish,duration);
  return;
 }
 if(role.action!=='charm'&&!skillHandOptions(g,id).length)return;
 if(drag)endDrag({pointerId:drag.id},false);
 skillOwner=id;
 charmStep=role.action==='charm'?'target':'hand';
 selected=-1;
 hover=null;
 paint();
}
const skillDescriptions={orange:'任意旋轉一張手牌',blue:'將一張手牌拆成兩片',black:'換掉手牌'};
let skillTipRole,skillTipTimer;
function closeSkillTip(restoreFocus=false){
 clearTimeout(skillTipTimer);
 if(!skillTipRole)return;
 const portrait=portraitButtons[portraitSlot(skillTipRole)];
 portrait.setAttribute('aria-expanded','false');
 if(restoreFocus||$('skill-tip').contains(document.activeElement))portrait.focus({preventScroll:true});
 $('skill-tip').hidden=true;
 skillTipRole=undefined;
}
function paintSkillTip(){
 if(!skillTipRole)return;
 if(g.status!=='playing'){closeSkillTip();return;}
 const picking=charmStep==='hand'&&skillOwner===skillTipRole;
 const turning=skillTipRole==='orange'&&g.rotationSlot!=null;
 const use=$('skill-tip-use');
 const ready=canActivateSkill(skillTipRole);
 use.hidden=!picking&&!turning&&(Boolean(charmStep)||!ready);
 use.textContent=turning?'取消旋轉':picking?'取消選牌':'發動';
 positionSkillTip();
}
function positionSkillTip(){
 if(!skillTipRole)return;
 const tip=$('skill-tip'),seats=$('team-seats');
 const {left,width}=seats.getBoundingClientRect();
 if(!width)return;
 const portrait=portraitButtons[portraitSlot(skillTipRole)].getBoundingClientRect();
 const center=(portrait.left+portrait.width/2-left)*seats.clientWidth/width;
 const half=tip.offsetWidth/2;
 tip.style.left=Math.min(seats.clientWidth-half-6,Math.max(half+6,center))+'px';
}
new ResizeObserver(positionSkillTip).observe($('team-seats'));
function showSkillTip(id){
 if(first||adOn||g.lab||g.tutorial||g.status!=='playing'||g.energy[id]===undefined)return;
 // A compatibility click can follow pointerup on Android. Reopening is idempotent.
 if(skillTipRole!==id)closeSkillTip();
 else clearTimeout(skillTipTimer);
 skillTipRole=id;
 portraitButtons[portraitSlot(id)].setAttribute('aria-expanded','true');
 $('skill-tip-icon').hidden=id!=='black';
 $('skill-tip-text').textContent=skillDescriptions[id];
 $('skill-tip').hidden=false;
 paintSkillTip();
 skillTipTimer=setTimeout(closeSkillTip,4200);
}
function chooseCharmSpot(){
 if(charmStep!=='target')return;
 charmStep='spot';
 const container=$('charm-slots');
 container.innerHTML=labSlots.filter(({q,r})=>q!==g.boss.q||r!==g.boss.r).map(({q,r})=>{
  const [x,y]=pos(q,r);
  return `<polygon class="charm-slot" data-q="${q}" data-r="${r}" tabindex="0" role="button" aria-label="盤外空位 ${q}, ${r}" points="${points(x,y,19)}" fill="#ffe4a0c9" stroke="#563855" stroke-width="1.5"/>`;
 }).join('');
 for(const slot of container.children){
  const activate=()=>moveLabBoss(+slot.dataset.q,+slot.dataset.r);
  bindPress(slot,activate);
  slot.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}});
 }
 paintLab();
}
// Some touch browsers omit the next synthetic click immediately after a drag.
// Handle a stationary touch directly and keep click for mouse and keyboard.
let handledTouch;
function isHandledTouchClick(event){
 const touchClick=event.pointerType==='touch'||event.sourceCapabilities?.firesTouchEvents;
 return touchClick&&handledTouch&&performance.now()-handledTouch.time<350&&
  Math.hypot(event.clientX-handledTouch.x,event.clientY-handledTouch.y)<12;
}
function bindPress(button,activate){
 let press=null;
 button.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch')press={id:event.pointerId,x:event.clientX,y:event.clientY};
 });
 button.addEventListener('pointerup',event=>{
  if(press?.id!==event.pointerId)return;
  const {x,y}=press;
  press=null;
  const bounds=button.getBoundingClientRect();
  const inside=event.clientX>=bounds.left&&event.clientX<=bounds.right&&event.clientY>=bounds.top&&event.clientY<=bounds.bottom;
  if(inside&&Math.hypot(event.clientX-x,event.clientY-y)<=10){
   handledTouch={x:event.clientX,y:event.clientY,time:performance.now()};
   activate(event);
  }
 });
 button.addEventListener('pointercancel',()=>{press=null;});
 button.addEventListener('click',event=>{
  // A touch-generated click can land on a control just revealed by pointerup.
  if(isHandledTouchClick(event))return;
  activate(event);
 });
}
for(const [slot,button] of Object.entries(portraitButtons)){
 button.setAttribute('aria-controls','skill-tip');
 button.setAttribute('aria-expanded','false');
 bindPress(button,()=>{
  if(button.disabled)return;
  const id=slot==='blue'?partnerId():slot;
  if(g.tutorial){startSkill(id);return;}
  pet=id==='orange'?'cat':'dog';
  portraits();
  paintPortraits(false);
  showSkillTip(id);
 });
}
bindPress($('skill-tip-close'),()=>closeSkillTip(true));
bindPress($('skill-tip-use'),()=>{
 if(!skillTipRole||$('skill-tip-use').hidden)return;
 if(skillTipRole==='orange'&&g.rotationSlot!=null)cancelSelectedTurn();
 else if(charmStep==='hand'&&skillOwner===skillTipRole){charmStep='';skillOwner=undefined;paint();}
 else startSkill(skillTipRole);
});
window.addEventListener('keydown',event=>{
 if(event.key!=='Escape'||first||adOn||$('pause-menu').open||g.status!=='playing')return;
 closeSkillTip(true);
 if(charmStep==='hand'){charmStep='';skillOwner=undefined;paint();}
 else cancelSelectedTurn();
});
bindPress($('turn-left'),()=>rotateSelection(g.rotationSlot,-1));
bindPress($('turn-right'),()=>rotateSelection(g.rotationSlot,1));
bindPress($('close-ad'),()=>{
 if(!adOn||$('close-ad').disabled)return;
 $('ad').close();
 adOn=false;
 const action=adAction;adAction=undefined;
 action?.();
 syncMusic();
});
bindPress($('cover-gear'),event=>{
 if(!first||$('pause-menu').open)return;
 $('reset').hidden=true;
 $('leave-level').hidden=true;
 $('lab-home').hidden=true;
 $('settings').hidden=true;
 openPauseMenu(true);
 if(event.isTrusted)enableCoverAudio();
});
function openTutorial(){
 musicAllowed=true;
 prepareClearAudio();
 first=false;
 beginRound(startTutorial());
 showLessonCard('打倒毛線怪，闖過每一關！',
  '拖曳手牌填滿一條線，\n消掉貼著毛線怪的線就能打牠。',{buttonLabel:'開始教學'});
}
$('begin').addEventListener('click',()=>{
 if(!first)return;
 musicAllowed=true;
 prepareClearAudio();
 if(shopPreview){
  first=false;
  $('intro').hidden=true;
  showCabin(true);
  return;
 }
 if(icePreview){openIcePreview();return;}
 if(!blackCatPreview&&tutorialYarnClaimed){
  first=false;
  $('intro').hidden=true;
  if(!resumeCabinSettlement())showCabin(true);
  return;
 }
 openTutorial();
});
$('lab-options').innerHTML=labRoster.map(id=>{
 const role=labCharacters[id];
 return `<button data-role="${id}"><b style="color:${roleInk[role.color]}">${role.mark} ${role.name} · ${role.element}</b><span></span></button>`;
}
).join('');
for(const option of $('lab-options').children)bindPress(option,()=>{
 if(!first||$('lab-picker').hidden||option.disabled)return;
 const id=option.dataset.role;
 if(selectedTeam.includes(id)&&selectedTeam.length===1)return;
 selectedTeam=labRoster.filter(member=>member===id?!selectedTeam.includes(member):selectedTeam.includes(member));
 paintLabPicker();
});
bindPress($('lab-play'),()=>{
 if(!first||$('lab-picker').hidden)return;
 const input=$('lab-seed-input');
 if(!input.checkValidity()){input.reportValidity();return;}
 labSeed=input.value===''?labRules.colorSeed:input.valueAsNumber;
 openLab();
});
bindPress($('lab-back'),()=>{
 if(!first)return;
 $('lab-picker').hidden=true;
 $('intro').hidden=false;
 $('begin').focus({preventScroll:true});
});
bindPress($('lab-home'),()=>{if(g.lab)backToLabPicker();});
bindPress($('lab-target'),chooseCharmSpot);
bindPress($('lab-cancel'),()=>{
 if(charmStep){charmStep='';skillOwner=undefined;paint();}
 else cancelSelectedTurn();
});
bindPress($('challenge'),()=>{
 if(g.status!=='won'||!hasNextStage(g))return;
 if(g.tutorial){
  if(blackCatPreview){closeStageClear();showCabin();return;}
  void completeTutorial();
  return;
 }
 if(!cabinRun?.completed)startChallenge(g.level+1,g.score,g);
});
bindPress($('withdraw'),()=>{
 if(!canWithdraw())return;
 finishCabinRun('withdraw');
 returnToCabin();
});
$('stage-clear').addEventListener('cancel',event=>event.preventDefault());
bindPress($('deadlock-exchange'),()=>chooseDeadlockRecovery(true));
bindPress($('deadlock-quit'),()=>chooseDeadlockRecovery(false));
$('deadlock-help').addEventListener('cancel',event=>event.preventDefault());
bindPress($('cabin-depart'),confirmCabinDeparture);
$('player-name-dialog').addEventListener('cancel',event=>event.preventDefault());
$('player-name-input').addEventListener('input',()=>{$('player-name-error').hidden=true;});
$('player-name-form').addEventListener('submit',event=>{
 event.preventDefault();
 const dialog=$('player-name-dialog'),input=$('player-name-input'),error=$('player-name-error');
 if(!dialog.open||!cabinProgress.playerNamePending)return;
 const name=input.value.trim();
 if(!name){
  error.textContent='請輸入你的名稱。';
  error.hidden=false;
  input.focus();
  return;
 }
 cabinProgress.playerName=name;
 cabinProgress.playerNamePending=false;
 const previousIntro=cabinProgress.cabinIntro;
 if(recordsFormalPlay()&&!cabinProgress.firstReturn&&!previousIntro)cabinProgress.cabinIntro='welcome';
 if(!saveCabinProgress()){
  delete cabinProgress.playerName;
  cabinProgress.playerNamePending=true;
  cabinProgress.cabinIntro=previousIntro;
  error.textContent='無法儲存名稱，請確認瀏覽器允許儲存本機紀錄。';
  error.hidden=false;
  return;
 }
 $('cabin-player-name').textContent=name;
 $('cabin-player-name').title=name;
 dialog.close();
 if(!showCabinWelcome())$('cabin-depart').focus({preventScroll:true});
 positionCabinGuideArrow();
});
$('cabin-welcome').addEventListener('close',()=>{
 if(cabinProgress.cabinIntro!=='welcome')return;
 cabinProgress.cabinIntro='depart';
 saveCabinProgress();
 paintCabinGuide();
 $('cabin-depart').focus({preventScroll:true});
});
bindPress($('cabin-confirm-cancel'),()=>$('cabin-confirm').close());
bindPress($('cabin-confirm-submit'),departCabin);
for(const button of $('cabin').querySelectorAll('[data-cabin-pane]'))bindPress(button,()=>showCabinPane(button.dataset.cabinPane));
mountLobbyShortcuts();
mountCapsuleUI();
document.querySelectorAll('.felt-scroll').forEach(mountFeltScroll);
bindPress($('cabin-display'),openDecorCollection);
bindPress($('room-tab'),()=>{
 if(wardrobeBusy)return;
 $('cabin-decor').dataset.view='list';
 paintDecorCollection();
});
bindPress($('wardrobe-tab'),()=>{
 if(wardrobeBusy)return;
 paintWardrobe();
});
$('cabin-decor-tabs').addEventListener('click',event=>{
 const tab=event.target.closest('[role="tab"]');
 if(tab?.getAttribute('aria-selected')==='true')tab.focus({preventScroll:true});
});
bindPress($('cabin-decor-back'),()=>{
 const dialog=$('cabin-decor');
 if(dialog.dataset.view==='detail'){
  dialog.dataset.view='list';
  paintDecorCollection();
  $('room-select')?.focus();
 }else dialog.close();
});
$('cabin-decor').addEventListener('close',()=>{
 if(shopState)paintShopDecor();
 if(!$('cabin').hidden){
  advanceCabinFeature('decor','rank');
  paintWardrobeIntro();
  positionCabinGuideArrow();
  $('cabin-display').focus({preventScroll:true});
 }
});
bindPress($('cabin-pane-close'),()=>{if(!poolBusy)$('cabin-pane').close();});
$('cabin-pane').addEventListener('cancel',event=>{if(poolBusy)event.preventDefault();});
$('cabin-pane').addEventListener('close',()=>{
 if(!poolBusy&&!freeShopGuidePool())advanceCabinFeature('shop','drawer');
});
bindPress($('cabin-guide-skip'),()=>{
 const step=cabinProgress.featureGuide,next={shop:'drawer',activity:'decor',decor:'rank',rank:'done'}[step];
 if(next)advanceCabinFeature(step,next);
});
$('boss-tutorial').addEventListener('cancel',event=>event.preventDefault());
bindPress($('boss-tutorial-back'),returnToCabin);
bindPress($('boss-tutorial-action'),()=>{
 if(!$('boss-tutorial').open||adOn)return;
 if(cabinRun?.bossWinSaveFailed){
  persistTutorialBossWin();
  showBossTutorial();
  return;
 }
 if(cabinRun?.developer&&!cabinRun.returned){
  if(cabinRun.practiceOutcome==='win')returnToCabin();
  else if(cabinRun.practiceOutcome==='loss')startDeveloperBoss(cabinRun.team);
  return;
 }
 if(cabinRun?.rewardReplay&&!cabinRun.returned){
  if(cabinRun.practiceOutcome==='win')returnToCabin();
  else if(cabinRun.practiceOutcome==='loss')startBossRewardReplay(cabinRun.team);
  return;
 }
 const phase=cabinProgress.featureGuide;
 if(phase==='boss-won'){
  if(cabinRun?.practice&&!cabinRun.returned)returnToCabin();
  else{
   const patch={featureGuide:'done'};
   if(bossYarnRewardState()==='ready')patch.bossYarnReward='ready';
   if(!commitCabinProgress(patch)){
    const detail=$('boss-tutorial-detail');
    detail.textContent='無法儲存 Boss 通關進度，請重試。';
    detail.hidden=false;
    return;
   }
   $('boss-tutorial').close();
   $('cabin-depart').focus({preventScroll:true});
  }
 }else if(phase==='boss'||phase==='boss-complete'){
  const retry=cabinRun?.practiceOutcome==='loss'&&!cabinRun.returned;
  if($('cabin').hidden&&!retry)return;
  const team=retry?cabinRun.team:cabinRosterTeam();
  if(phase==='boss-complete'){
   cabinProgress.featureGuide='boss';
   saveCabinProgress();
  }
  cabinRun={completed:false,returned:false,yarnAward:0,team,practice:true};
  startChallenge(5);
 }
});
bindPress($('cabin-settings'),()=>{
 if($('cabin').hidden||$('pause-menu').open)return;
 clearCabinVoice();
 $('reset').hidden=true;
 $('leave-level').hidden=true;
 $('lab-home').hidden=true;
 $('settings').hidden=true;
 openPauseMenu(true);
});
bindPress($('pause'),()=>{
 if(first||adOn||g.status!=='playing'||$('pause-menu').open)return;
 if(drag)endDrag({pointerId:drag.id},false);
 closeSkillTip();
 $('settings').hidden=!g.lab;
 $('leave-level').hidden=!canLeaveLevel();
 $('reset').hidden=!g.icePreview&&!blackCatPreview;
 $('reset').disabled=!g.moves&&selected<0;
 openPauseMenu(false);
});
function openPauseMenu(settings){
 const dialog=$('pause-menu'),close=$('settings-close'),resume=$('resume');
 $('pause-title').textContent=settings?'設定':'暫停';
 dialog.toggleAttribute('data-settings-view',settings);
 close.setAttribute('aria-label',settings?'關閉設定':'關閉暫停並繼續遊戲');
 resume.hidden=settings;
 const toggle=$('developer-toggle');
 toggle.hidden=!settings||!developerToolsAvailable;
 toggle.textContent=developerMode?'關閉開發者模式':'開啟開發者模式';
 toggle.setAttribute('aria-expanded',String(settings&&developerMode));
 $('developer-actions').hidden=!settings||!developerMode;
 $('developer-error').hidden=true;
 if(settings&&developerMode)paintDeveloperWallet();
 dialog.showModal();
 syncBossMoveClock();
 requestAnimationFrame(()=>{if(dialog.open)(settings?close:resume).focus({preventScroll:true});});
}
function developerSettingsOpen(){
 return developerMode&&$('pause-menu').matches('[open][data-settings-view]');
}
function paintDeveloperWallet(){
 $('developer-status').textContent='測試毛線 '+poolNumber.format(cabinYarn);
}
function startDeveloperBoss(team=cabinRosterTeam()){
 if(!developerMode)return;
 musicAllowed=true;
 prepareClearAudio();
 first=false;
 cabinRun={completed:false,returned:false,yarnAward:0,team,practice:true,developer:true};
 startChallenge(5);
}
bindPress($('developer-toggle'),()=>{
 if(!developerToolsAvailable||!$('pause-menu').matches('[open][data-settings-view]'))return;
 try{
  sessionStorage.setItem(developerReturnKey,$('cabin').hidden?'cover':'cabin');
  if(developerMode)sessionStorage.removeItem(developerModeKey);
  else sessionStorage.setItem(developerModeKey,'1');
 }catch{
  $('developer-error').textContent='瀏覽器無法開啟獨立測試存檔。';
  $('developer-error').hidden=false;
  return;
 }
 location.reload();
});
bindPress($('dev-yarn-credit'),async()=>{
 const credit=$('dev-yarn-credit');
 if(!developerSettingsOpen()||credit.disabled)return;
 credit.disabled=true;
 const add=()=>{
  refreshCabinProgress();
  const previous=cabinYarn;
  cabinYarn+=1000;
  if(!saveCabinProgress()){
   cabinProgress.yarn=cabinYarn=previous;
   $('developer-status').textContent='無法儲存測試毛線。';
   return;
  }
  paintDeveloperWallet();
  $('cabin-yarn').textContent=cabinYarn;
 };
 try{
  if(navigator.locks?.request)await navigator.locks.request(cabinProgressKey,add);
  else add();
 }finally{credit.disabled=false;}
});
bindPress($('dev-boss'),()=>{if(developerSettingsOpen())startDeveloperBoss();});
bindPress($('settings-close'),event=>{
 $('pause-menu').close();
 if(event.isTrusted)enableCoverAudio();
});
bindPress($('resume'),()=>$('pause-menu').close());
bindPress($('local-reset'),()=>{
 const dialog=$('local-reset-confirm');
 if(!developerSettingsOpen()||dialog.open)return;
 $('local-reset-detail').textContent='這會清除開發者模式的教學進度、資源、收藏和編隊，並從頭開始。';
 dialog.showModal();
 requestAnimationFrame(()=>{if(dialog.open)$('local-reset-cancel').focus({preventScroll:true});});
});
bindPress($('local-reset-cancel'),()=>$('local-reset-confirm').close());
bindPress($('local-reset-submit'),()=>{
 if(!developerSettingsOpen()||!$('local-reset-confirm').open)return;
 try{
  for(const key of [cabinProgressKey,cabinSupplyKey,firstWinKey,cabinDrawerKey,labUnlockKey])localStorage.removeItem(key);
  for(const key of [cabinSeatsKey,cabinPoseKey,lastStageOpeningsKey])sessionStorage.removeItem(key);
 }catch{
  $('local-reset-detail').textContent='瀏覽器未允許存取本機紀錄。請用 Chrome 或 Edge 的無痕視窗開啟遊戲。';
  return;
 }
 location.reload();
});
function canLeaveLevel(){
 return Boolean(cabinRun&&!cabinRun.completed&&!g.tutorial&&!g.lab&&!g.icePreview&&!blackCatPreview&&g.status==='playing');
}
bindPress($('leave-level'),()=>{
 const warning=$('leave-confirm');
 if(!canLeaveLevel()||!$('pause-menu').open||warning.open)return;
 $('leave-detail').textContent=cabinRun.practice?'結束這次 Boss 試打。':`離開後只能領取折半獎勵：${cabinReward(g,true)} 捲毛線。本關分數不計入。`;
 warning.showModal();
});
bindPress($('leave-cancel'),()=>$('leave-confirm').close());
bindPress($('leave-submit'),()=>{
 if(!canLeaveLevel()||!$('leave-confirm').open)return;
 $('leave-confirm').close();
 $('pause-menu').close();
 g.status='lost';
 stopBossMoveClock();
 if(cabinRun.practice)finishBossTutorial('exit');
 else{
  finishCabinRun('exit');
  returnToCabin();
 }
});
bindPress($('reset'),()=>{
 if(!first&&!adOn&&!g.tutorial&&g.status==='playing'&&(g.moves>0||selected>=0))restartStage();
});
$('attack-mode').onchange=e=>{mode=e.target.value;if(!first&&$('cabin').hidden)restartStage();};
$('random').onclick=()=>{seed=1+Math.floor(Math.random()*2147483646);if(first||!$('cabin').hidden)$('seed').textContent='試玩牌序：'+seed;else restartStage();};
beginRound(g);
if(icePreview){
 $('cover-preview-label').hidden=false;
 $('begin').setAttribute('aria-describedby','cover-preview-label');
}
else if(previewParams.get('mechanics')==='1')chooseLabRole();
else if(developerReturn){
 if(developerReturn==='cabin'&&(developerMode||tutorialYarnClaimed)){
  first=false;
  $('intro').hidden=true;
  showCabin(true);
  if(!$('boss-tutorial').open&&!$('player-name-dialog').open)$('cabin-settings').click();
 }else $('cover-gear').click();
}
// Attempt playback on entry. Trusted cover controls can resume a context held by autoplay policy.
enableCoverAudio();
window.furballBoot.complete(coverArtReady);
