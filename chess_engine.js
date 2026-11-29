/* SM Games · Football Chess · rules engine + AI (mailbox, alpha-beta). Exposes window.SMChessEngine */
(()=>{
'use strict';
const P=1,N=2,B=3,R=4,Q=5,K=6, VAL=[0,100,320,330,500,900,0];
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],DB=[[-1,-1],[-1,1],[1,-1],[1,1]],DR=[[-1,0],[1,0],[0,-1],[0,1]];
const CM=new Int8Array(64);CM[60]=3;CM[63]=1;CM[56]=2;CM[4]=12;CM[7]=4;CM[0]=8;
const typ=p=>p&7,col=p=>p>>3;
function newState(){const s={b:new Int8Array(64),turn:0,castle:15,ep:-1,half:0,full:1,k:[60,4],keys:[],undo:[]};
 const back=[R,N,B,Q,K,B,N,R];for(let c=0;c<8;c++){s.b[c]=back[c]|8;s.b[8+c]=P|8;s.b[48+c]=P;s.b[56+c]=back[c]}return s}
function fromFEN(f){const s={b:new Int8Array(64),turn:0,castle:0,ep:-1,half:0,full:1,k:[60,4],keys:[],undo:[]},p=f.split(' '),rows=p[0].split('/'),m={p:P,n:N,b:B,r:R,q:Q,k:K};
 rows.forEach((row,r)=>{let c=0;for(const ch of row){if(/\d/.test(ch))c+=+ch;else{const l=ch.toLowerCase(),pc=m[l]|(ch===l?8:0);s.b[r*8+c]=pc;if(m[l]===K)s.k[ch===l?1:0]=r*8+c;c++}}});
 s.turn=p[1]==='b'?1:0;const cs=p[2]||'-';if(cs.includes('K'))s.castle|=1;if(cs.includes('Q'))s.castle|=2;if(cs.includes('k'))s.castle|=4;if(cs.includes('q'))s.castle|=8;
 if(p[3]&&p[3]!=='-')s.ep=(8-+p[3][1])*8+(p[3].charCodeAt(0)-97);s.half=+p[4]||0;s.full=+p[5]||1;return s}
function attacked(s,sq,by){const b=s.b,r=sq>>3,c=sq&7;
 const pr=by===0?r+1:r-1;if(pr>=0&&pr<8){for(const dc of[-1,1]){const cc=c+dc;if(cc>=0&&cc<8&&b[pr*8+cc]===(P|(by<<3)))return true}}
 for(const[dr,dc]of KN){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(N|(by<<3)))return true}
 for(const[dr,dc]of KG){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(K|(by<<3)))return true}
 for(const[dr,dc]of DB){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(col(p)===by&&(typ(p)===B||typ(p)===Q))return true;break}rr+=dr;cc+=dc}}
 for(const[dr,dc]of DR){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(col(p)===by&&(typ(p)===R||typ(p)===Q))return true;break}rr+=dr;cc+=dc}}
 return false}
const inCheck=(s,c)=>attacked(s,s.k[c],1-c);
function gen(s,capsOnly){const b=s.b,me=s.turn,out=[];const add=(f,t,pc,cap,pr,fl)=>out.push({f,t,pc,cap,pr:pr||0,fl:fl||0});
 for(let i=0;i<64;i++){const p=b[i];if(!p||col(p)!==me)continue;const t=typ(p),r=i>>3,c=i&7;
  if(t===P){const d=me===0?-1:1,sr=me===0?6:1,pr=me===0?0:7,r1=r+d;
   if(r1>=0&&r1<8){const f1=r1*8+c;
    if(!b[f1]&&(!capsOnly||r1===pr)){if(r1===pr)[Q,R,B,N].forEach(x=>add(i,f1,p,0,x));else{add(i,f1,p,0);if(r===sr&&!b[f1+d*8])add(i,f1+d*8,p,0,0,4)}}
    for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const to=r1*8+cc,q=b[to];
     if(q&&col(q)!==me){if(r1===pr)[Q,R,B,N].forEach(x=>add(i,to,p,q,x));else add(i,to,p,q)}
     else if(!q&&to===s.ep&&b[to-d*8]===(P|((1-me)<<3)))add(i,to,p,P|((1-me)<<3),0,1)}}}
  else if(t===N||t===K){const L=t===N?KN:KG;for(const[dr,dc]of L){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const to=rr*8+cc,q=b[to];if(!q){if(!capsOnly)add(i,to,p,0)}else if(col(q)!==me)add(i,to,p,q)}
   if(t===K&&!capsOnly){const home=me===0?60:4;if(i===home&&!attacked(s,i,1-me)){
    const ks=me===0?1:4,qs=me===0?2:8;
    if((s.castle&ks)&&!b[home+1]&&!b[home+2]&&b[home+3]===(R|(me<<3))&&!attacked(s,home+1,1-me)&&!attacked(s,home+2,1-me))add(i,home+2,p,0,0,2);
    if((s.castle&qs)&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]===(R|(me<<3))&&!attacked(s,home-1,1-me)&&!attacked(s,home-2,1-me))add(i,home-2,p,0,0,3)}}}
  else{const dirs=t===B?DB:t===R?DR:DB.concat(DR);for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const to=rr*8+cc,q=b[to];if(!q){if(!capsOnly)add(i,to,p,0)}else{if(col(q)!==me)add(i,to,p,q);break}rr+=dr;cc+=dc}}}}
 return out}
function make(s,m){const b=s.b,me=s.turn,u={m,castle:s.castle,ep:s.ep,half:s.half,k0:s.k[0],k1:s.k[1]};
 b[m.f]=0;
 if(m.fl===1){b[m.t+(me===0?8:-8)]=0}
 b[m.t]=m.pr?(m.pr|(me<<3)):m.pc;
 if(m.fl===2){b[m.t-1]=b[m.t+1];b[m.t+1]=0}else if(m.fl===3){b[m.t+1]=b[m.t-2];b[m.t-2]=0}
 if(typ(m.pc)===K)s.k[me]=m.t;
 s.castle&=~(CM[m.f]|CM[m.t]);s.ep=m.fl===4?(m.f+m.t)>>1:-1;
 s.half=(typ(m.pc)===P||m.cap)?0:s.half+1;if(me===1)s.full++;s.turn=1-me;s.undo.push(u)}
function unmake(s){const u=s.undo.pop(),m=u.m;s.turn=1-s.turn;const me=s.turn,b=s.b;
 b[m.f]=m.pc;b[m.t]=0;
 if(m.fl===1)b[m.t+(me===0?8:-8)]=m.cap;else if(m.cap)b[m.t]=m.cap;
 if(m.fl===2){b[m.t+1]=b[m.t-1];b[m.t-1]=0}else if(m.fl===3){b[m.t-2]=b[m.t+1];b[m.t+1]=0}
 s.castle=u.castle;s.ep=u.ep;s.half=u.half;s.k[0]=u.k0;s.k[1]=u.k1;if(me===1)s.full--}
function legal(s){const me=s.turn,mv=gen(s),out=[];for(const m of mv){make(s,m);if(!inCheck(s,me))out.push(m);unmake(s)}return out}
function perft(s,d){if(d===0)return 1;let n=0;for(const m of legal(s)){make(s,m);n+=perft(s,d-1);unmake(s)}return n}
const key=s=>{let k='';for(let i=0;i<64;i++)k+=String.fromCharCode(48+s.b[i]);return k+s.turn+s.castle+(s.ep>=0&&hasEp(s)?s.ep:'-')};
function hasEp(s){if(s.ep<0)return false;return legal(s).some(m=>m.fl===1)}
const record=s=>{s.keys.push(key(s))};
function insufficient(s){const pcs=[];for(let i=0;i<64;i++){const p=s.b[i];if(p&&typ(p)!==K)pcs.push([typ(p),(i>>3)+(i&7)&1])}
 if(!pcs.length)return true;if(pcs.length===1&&(pcs[0][0]===B||pcs[0][0]===N))return true;
 if(pcs.length===2&&pcs.every(x=>x[0]===B)&&pcs[0][1]===pcs[1][1])return true;return false}
/** game status: {over,result:'checkmate'|'stalemate'|'fifty'|'repetition'|'insufficient',winner:0|1|null,check} */
function status(s){const mv=legal(s),chk=inCheck(s,s.turn);
 if(!mv.length)return chk?{over:true,result:'checkmate',winner:1-s.turn,check:true}:{over:true,result:'stalemate',winner:null,check:false};
 if(insufficient(s))return{over:true,result:'insufficient',winner:null,check:chk};
 if(s.half>=100)return{over:true,result:'fifty',winner:null,check:chk};
 const k=key(s);let n=0;for(const x of s.keys)if(x===k)n++;if(n>=3)return{over:true,result:'repetition',winner:null,check:chk};
 return{over:false,result:null,winner:null,check:chk}}
// ---------------- evaluation ----------------
const T={};
T[P]=[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0];
T[N]=[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50];
T[B]=[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20];
T[R]=[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0];
T[Q]=[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20];
const KM=[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20];
const KE=[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50];
function evaluate(s){let sc=0,np=0;const b=s.b;for(let i=0;i<64;i++){const p=b[i];if(p){const t=typ(p);if(t!==P&&t!==K)np+=VAL[t]}}
 const end=np<=2600;
 for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const t=typ(p),c=col(p),ix=c===0?i:i^56;const v=VAL[t]+(t===K?(end?KE[ix]:KM[ix]):T[t][ix]);sc+=c===0?v:-v}
 return s.turn===0?sc:-sc}
// ---------------- search ----------------
const MATE=30000;let nodes=0,deadline=0,stopped=false;
function order(s,mv){for(const m of mv){m.o=(m.cap?10*VAL[typ(m.cap)]-VAL[typ(m.pc)]/10+1000:0)+(m.pr?VAL[m.pr]:0)}mv.sort((a,b)=>b.o-a.o);return mv}
function qs(s,alpha,beta,qd){if((++nodes&2047)===0&&Date.now()>deadline)stopped=true;if(stopped)return 0;
 const me=s.turn,st=evaluate(s);if(qd<=0||st>=beta)return st;if(st>alpha)alpha=st;
 for(const m of order(s,gen(s,true))){make(s,m);if(inCheck(s,me)){unmake(s);continue}const v=-qs(s,-beta,-alpha,qd-1);unmake(s);if(stopped)return 0;if(v>=beta)return v;if(v>alpha)alpha=v}
 return alpha}
function nega(s,d,alpha,beta,ply,useQ){if((++nodes&2047)===0&&Date.now()>deadline)stopped=true;if(stopped)return 0;
 if(d<=0)return useQ?qs(s,alpha,beta,6):evaluate(s);
 const me=s.turn,mv=order(s,gen(s));let any=false;
 for(const m of mv){make(s,m);if(inCheck(s,me)){unmake(s);continue}any=true;const v=-nega(s,d-1,-beta,-alpha,ply+1,useQ);unmake(s);if(stopped)return 0;if(v>=beta)return v;if(v>alpha)alpha=v}
 if(!any)return inCheck(s,me)?-MATE+ply:0;return alpha}
const LEVELS={100:{d:1,bl:.55,no:380,ms:50},250:{d:1,bl:.38,no:240,ms:50},500:{d:1,bl:.22,no:150,ms:50},750:{d:2,bl:.12,no:100,ms:200,q:1},1000:{d:2,bl:.06,no:60,ms:300,q:1},1250:{d:3,bl:.04,no:35,ms:500,q:1},1500:{d:3,bl:.015,no:15,ms:700,q:1},2000:{d:4,bl:0,no:0,ms:1000,q:1},2500:{d:7,bl:0,no:0,ms:1800,q:1}};
/** best move for side to move. opts: {elo} or {depth,ms,no,bl,q}. Returns {move,score,depth} */
function think(s,opts){const lv=Object.assign({},LEVELS[opts.elo]||LEVELS[1000],opts||{});const root=order(s,legal(s));if(!root.length)return null;
 if(lv.bl&&Math.random()<lv.bl){const m=root[Math.floor(Math.random()*root.length)];return{move:m,score:0,depth:0,blunder:true}}
 stopped=false;nodes=0;deadline=Date.now()+lv.ms;let best=root[0],bs=-Infinity,done=0;
 if(lv.no>0){ // weak levels: score every root move, add noise
  for(const m of root){make(s,m);const v=-nega(s,lv.d-1,-MATE*2,MATE*2,1,!!lv.q);unmake(s);const sc=v+(Math.random()*2-1)*lv.no;if(sc>bs){bs=sc;best=m}}
  return{move:best,score:bs,depth:lv.d}}
 for(let d=1;d<=lv.d;d++){let alpha=-MATE*2,cb=null,cs=-Infinity;
  for(const m of root){make(s,m);const v=-nega(s,d-1,-MATE*2,-alpha,1,true);unmake(s);if(stopped)break;if(v>cs){cs=v;cb=m}if(v>alpha)alpha=v}
  if(stopped){break}best=cb;bs=cs;done=d;root.sort((a,b)=>(a===best?-1:b===best?1:0));if(Math.abs(bs)>MATE-100)break}
 return{move:best,score:bs,depth:done}}
/** score (centipawns, mover's view) of playing move m now, searched to depth d */
function scoreMove(s,m,d,ms){stopped=false;nodes=0;deadline=Date.now()+(ms||600);const me=s.turn;make(s,m);const v=-nega(s,d-1,-MATE*2,MATE*2,1,true);unmake(s);return stopped?null:v}
const sqName=i=>String.fromCharCode(97+(i&7))+(8-(i>>3));
const same=(a,b)=>a.f===b.f&&a.t===b.t&&(a.pr||0)===(b.pr||0);
window.SMChessEngine={P,N,B,R,Q,K,VAL,newState,fromFEN,gen,legal,make,unmake,inCheck,attacked,status,record,key,perft,think,scoreMove,evaluate,sqName,same,LEVELS,typ,col};
})();
