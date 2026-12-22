var ci=class{lumps=[];bytes;index=new Map;constructor(t){this.bytes=new Uint8Array(t);let r=new DataView(t),n=String.fromCharCode(...this.bytes.subarray(0,4));if(n!=="IWAD"&&n!=="PWAD")throw new Error(`not a WAD (magic "${n}")`);let a=r.getInt32(4,!0),o=r.getInt32(8,!0);for(let i=0;i<a;i++){let s=o+i*16,l="";for(let c=0;c<8;c++){let f=this.bytes[s+8+c];if(f===0)break;l+=String.fromCharCode(f)}l=l.toUpperCase(),this.lumps.push({name:l,pos:r.getInt32(s,!0),size:r.getInt32(s+4,!0)}),this.index.set(l,i)}}checkNumForName(t){let r=this.index.get(t.toUpperCase());return r===void 0?-1:r}getNumForName(t){let r=this.checkNumForName(t);if(r<0)throw new Error(`W_GetNumForName: ${t} not found`);return r}lumpNum(t){let r=this.lumps[t];if(!r)throw new Error(`W_CacheLumpNum: ${t} out of range`);return this.bytes.subarray(r.pos,r.pos+r.size)}lump(t){return this.lumpNum(this.getNumForName(t))}};function pc(e){return e.checkNumForName("MAP01")>=0?"commercial":e.checkNumForName("E2M1")>=0?"registered":"shareware"}function Hr(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),r=t.getInt16(0,!0),n=t.getInt16(2,!0),a=t.getInt16(4,!0),o=t.getInt16(6,!0);if(r<=0||n<=0||r>4096||n>4096)throw new Error(`bad patch dimensions ${r}x${n}`);let i=new Uint8Array(r*n*2);for(let s=0;s<r;s++){let l=t.getUint32(8+s*4,!0);if(l>=e.length)throw new Error(`patch column ${s} offset out of range`);for(;;){let c=e[l++];if(c===255)break;let f=e[l++];l++;for(let d=0;d<f;d++){let p=c+d;if(p>=0&&p<n){let m=(p*r+s)*2;i[m+0]=e[l+d],i[m+1]=255}}l+=f,l++}}return{width:r,height:n,data:i,leftOffset:a,topOffset:o}}function ws(e){let r=new Uint8Array(8192),n=Math.min(4096,e.length);for(let a=0;a<n;a++)r[a*2+0]=e[a],r[a*2+1]=255;return{width:64,height:64,data:r,leftOffset:0,topOffset:0}}function Cs(e,t){let r="";for(let n=0;n<8;n++){let a=e[t+n];if(a===0)break;r+=String.fromCharCode(a)}return r.toUpperCase()}function f6(e){let t=e.lump("PNAMES"),n=new DataView(t.buffer,t.byteOffset,t.byteLength).getInt32(0,!0),a=[];for(let o=0;o<n;o++)a.push(Cs(t,4+o*8));return a}function hc(e,t,r,n){if(e.checkNumForName(t)<0)return;let a=e.lump(t),o=new DataView(a.buffer,a.byteOffset,a.byteLength),i=o.getInt32(0,!0);for(let s=0;s<i;s++){let l=o.getInt32(4+s*4,!0),c=Cs(a,l),f=o.getInt16(l+12,!0),d=o.getInt16(l+14,!0),p=o.getInt16(l+20,!0);if(f<=0||d<=0)continue;let m=new Uint8Array(f*d*2);for(let x=0;x<p;x++){let g=l+22+x*10,u=o.getInt16(g,!0),h=o.getInt16(g+2,!0),_=o.getInt16(g+4,!0),v=r[_];if(v===void 0)continue;let F=e.checkNumForName(v);if(F<0)continue;let H;try{H=Hr(e.lumpNum(F))}catch{continue}for(let te=0;te<H.height;te++){let O=h+te;if(!(O<0||O>=d))for(let y=0;y<H.width;y++){let T=u+y;if(T<0||T>=f)continue;let B=(te*H.width+y)*2;if(H.data[B+1]===0)continue;let E=(O*f+T)*2;m[E+0]=H.data[B+0],m[E+1]=255}}}let S=!1;for(let x=1;x<m.length;x+=2)if(m[x]===0){S=!0;break}n.set(c,{name:c,width:f,height:d,data:m,masked:S,leftOffset:0,topOffset:0,category:"walls"})}}function Sc(e){let t=f6(e),r=new Map;return hc(e,"TEXTURE1",t,r),hc(e,"TEXTURE2",t,r),r}function gc(e){let t=new Map;for(let r of["TEXTURE1","TEXTURE2"]){if(e.checkNumForName(r)<0)continue;let n=e.lump(r),a=new DataView(n.buffer,n.byteOffset,n.byteLength),o=a.getInt32(0,!0);for(let i=0;i<o;i++){let s=a.getInt32(4+i*4,!0),l=Cs(n,s),c=a.getInt16(s+14,!0);c>0&&t.set(l,c)}}return t}function Ns(e,t,r,n,a){if(e.length===0)return e;let o=s=>(s.x-t)*a-(s.y-r)*n,i=[];for(let s=0;s<e.length;s++){let l=e[s],c=e[(s+1)%e.length],f=o(l),d=o(c);if(f>=0&&i.push(l),f<0&&d>0||f>0&&d<0){let p=f/(f-d);i.push({x:l.x+p*(c.x-l.x),y:l.y+p*(c.y-l.y)})}}return i}function Is(e,t=.01){let r=[];for(let n of e){let a=r[r.length-1];a&&Math.abs(n.x-a.x)<t&&Math.abs(n.y-a.y)<t||r.push(n)}for(;r.length>1;){let n=r[0],a=r[r.length-1];if(Math.abs(n.x-a.x)<t&&Math.abs(n.y-a.y)<t)r.pop();else break}return r}function m6(e){let n=new Map,a=[],o=[];for(let i of e)if(i)for(let s=0;s<i.length;s++)a.push({poly:i,i:s});for(let i of a){let s=i.poly[i.i],l=Math.floor(s.x/2),c=Math.floor(s.y/2),f=null;for(let d=-1;d<=1&&!f;d++)for(let p=-1;p<=1&&!f;p++){let m=n.get(`${l+d},${c+p}`);if(m){for(let S of m)if((S.x-s.x)**2+(S.y-s.y)**2<1.44){f=S;break}}}if(!f){f={x:s.x,y:s.y,sx:0,sy:0,n:0};let d=`${l},${c}`,p=n.get(d);p||n.set(d,p=[]),p.push(f)}f.sx+=s.x,f.sy+=s.y,f.n++,o.push(f)}for(let i=0;i<a.length;i++){let s=o[i];a[i].poly[a[i].i].x=s.sx/s.n,a[i].poly[a[i].i].y=s.sy/s.n}for(let i=0;i<e.length;i++)e[i]&&(e[i]=Is(e[i]))}function d6(e){let a=new Map,o=new Set;for(let i of e)if(i)for(let s of i){let l=`${Math.round(s.x*4)},${Math.round(s.y*4)}`;if(o.has(l))continue;o.add(l);let c=`${Math.floor(s.x/8)},${Math.floor(s.y/8)}`,f=a.get(c);f||a.set(c,f=[]),f.push(s)}for(let i=0;i<e.length;i++){let s=e[i];if(!s||s.length<3)continue;let l=0;for(let p=0;p<s.length;p++){let m=s[p],S=s[(p+1)%s.length];l+=m.x*S.y-S.x*m.y}let c=l>=0?1:-1,f=[];for(let p=0;p<s.length;p++){let m=s[p],S=s[(p+1)%s.length];f.push(m);let x=S.x-m.x,g=S.y-m.y,u=Math.hypot(x,g);if(u<2*1.5)continue;let h=x/u,_=g/u,v=[],F=Math.min(m.x,S.x)-2.5,H=Math.max(m.x,S.x)+2.5,te=Math.min(m.y,S.y)-2.5,O=Math.max(m.y,S.y)+2.5;for(let y=Math.floor(F/8);y<=Math.floor(H/8);y++)for(let T=Math.floor(te/8);T<=Math.floor(O/8);T++){let B=a.get(`${y},${T}`);if(B)for(let E of B){let Se=(E.x-m.x)*h+(E.y-m.y)*_;if(Se<1.5||Se>u-1.5)continue;let C=(x*(E.y-m.y)-g*(E.x-m.x))/u;Math.abs(C)>=2.5||C*c>.05||Math.abs(C)>.25*Math.min(Se,u-Se)||v.push({t:Se,v:E})}}v.sort((y,T)=>y.t-T.t);for(let y of v)f.push({x:y.v.x,y:y.v.y,ins:!0})}let d=!0;for(;d&&f.length>3;){d=!1;for(let p=0;p<f.length;p++){let m=f[(p-1+f.length)%f.length],S=f[p],x=f[(p+1)%f.length],g=(S.x-m.x)*(x.y-S.y)-(S.y-m.y)*(x.x-S.x),u=Math.hypot(S.x-m.x,S.y-m.y)*Math.hypot(x.x-S.x,x.y-S.y)||1;if(g/u*c>=-.002)continue;let h=S.ins,_=m.ins,v=x.ins,F=h?p:_?(p-1+f.length)%f.length:v?(p+1)%f.length:-1;if(F>=0){f.splice(F,1),d=!0;break}}}e[i]=Is(f)}}function xc(e){let t=new Array(e.subSectors.length),r=1/0,n=1/0,a=-1/0,o=-1/0;for(let c of e.vertexes)c.x<r&&(r=c.x),c.y<n&&(n=c.y),c.x>a&&(a=c.x),c.y>o&&(o=c.y);let i=1024;r-=i,n-=i,a+=i,o+=i;let s=e.nodes.length-1;if(s<0)return t;let l=(c,f)=>{if(c&32768){let p=c&-32769;if(p>=t.length)return;let m=f,S=e.subSectors[p];for(let x=0;x<S.numSegs&&m.length>0;x++){let g=e.segs[S.firstSeg+x];if(!g)continue;let u=e.vertexes[g.v1],h=e.vertexes[g.v2];!u||!h||(m=Ns(m,u.x,u.y,h.x-u.x,h.y-u.y))}t[p]=Is(m);return}let d=e.nodes[c];d&&(l(d.children[0],Ns(f,d.x,d.y,d.dx,d.dy)),l(d.children[1],Ns(f,d.x,d.y,-d.dx,-d.dy)))};return l(s,[{x:r,y:n},{x:a,y:n},{x:a,y:o},{x:r,y:o}]),m6(t),d6(t),t}function ui(e,t){let r=e.subSectors[t],n=e.segs[r.firstSeg];if(!n)return-1;let a=e.lineDefs[n.lineDef];if(!a)return-1;let o=a.sideNum[n.side],i=e.sideDefs[o];return i?i.sector:-1}function lo(e,t){let r="";for(let n=0;n<8;n++){let a=e[t+n];if(a===0)break;r+=String.fromCharCode(a)}return r.toUpperCase()}function xr(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function bc(e,t){let r=e.getNumForName(t),n=[];{let g=e.lumpNum(r+4),u=xr(g);for(let h=0;h+4<=g.length;h+=4)n.push({x:u.getInt16(h,!0),y:u.getInt16(h+2,!0)})}let a=[];{let g=e.lumpNum(r+8),u=xr(g);for(let h=0;h+26<=g.length;h+=26)a.push({floorHeight:u.getInt16(h,!0),ceilingHeight:u.getInt16(h+2,!0),floorPic:lo(g,h+4),ceilingPic:lo(g,h+12),lightLevel:u.getInt16(h+20,!0),special:u.getInt16(h+22,!0),tag:u.getInt16(h+24,!0),lines:[]})}let o=[];{let g=e.lumpNum(r+3),u=xr(g);for(let h=0;h+30<=g.length;h+=30)o.push({textureOffset:u.getInt16(h,!0),rowOffset:u.getInt16(h+2,!0),topTexture:lo(g,h+4),bottomTexture:lo(g,h+12),midTexture:lo(g,h+20),sector:u.getInt16(h+28,!0)})}let i=[];{let g=e.lumpNum(r+2),u=xr(g);for(let h=0;h+14<=g.length;h+=14)i.push({v1:u.getUint16(h,!0),v2:u.getUint16(h+2,!0),flags:u.getInt16(h+4,!0),special:u.getInt16(h+6,!0),tag:u.getInt16(h+8,!0),sideNum:[u.getInt16(h+10,!0),u.getInt16(h+12,!0)]})}let s=[];{let g=e.lumpNum(r+5),u=xr(g);for(let h=0;h+12<=g.length;h+=12)s.push({v1:u.getUint16(h,!0),v2:u.getUint16(h+2,!0),angle:u.getInt16(h+4,!0),lineDef:u.getUint16(h+6,!0),side:u.getInt16(h+8,!0),offset:u.getInt16(h+10,!0)})}let l=[];{let g=e.lumpNum(r+6),u=xr(g);for(let h=0;h+4<=g.length;h+=4)l.push({numSegs:u.getUint16(h,!0),firstSeg:u.getUint16(h+2,!0)})}let c=[];{let g=e.lumpNum(r+7),u=xr(g);for(let h=0;h+28<=g.length;h+=28){let _=v=>[u.getInt16(h+8+v*8,!0),u.getInt16(h+10+v*8,!0),u.getInt16(h+12+v*8,!0),u.getInt16(h+14+v*8,!0)];c.push({x:u.getInt16(h,!0),y:u.getInt16(h+2,!0),dx:u.getInt16(h+4,!0),dy:u.getInt16(h+6,!0),bbox:[_(0),_(1)],children:[u.getUint16(h+24,!0),u.getUint16(h+26,!0)]})}}let f=e.lumpNum(r+10),d=new Int16Array(f.length>>1);{let g=xr(f);for(let u=0;u<d.length;u++)d[u]=g.getInt16(u*2,!0)}let p={originX:d[0],originY:d[1],width:d[2],height:d[3],data:d},m=e.lumpNum(r+9),S=Math.ceil(a.length*a.length/8),x=m.length>=S?m:new Uint8Array(S);for(let g=0;g<i.length;g++){let u=i[g],h=u.sideNum[0]>=0?o[u.sideNum[0]]:void 0,_=u.sideNum[1]>=0?o[u.sideNum[1]]:void 0;h&&a[h.sector]&&a[h.sector].lines.push(g),_&&a[_.sector]&&_.sector!==h?.sector&&a[_.sector].lines.push(g)}return{name:t,vertexes:n,sectors:a,sideDefs:o,lineDefs:i,segs:s,subSectors:l,nodes:c,blockMap:p,reject:x}}function ks(e,t,r){let n=e.blockMap;if(t<0||r<0||t>=n.width||r>=n.height)return[];let a=n.data[4+r*n.width+t],o=[];for(;a<n.data.length&&n.data[a]!==-1;a++)o.push(n.data[a]);return o}function q(e,t){let r=e>>16,n=e&65535,a=t>>16,o=t&65535;return(Math.imul(r,a)<<16)+Math.imul(r,o)+Math.imul(n,a)+(n*o>>>16)|0}function it(e,t){let r=Math.abs(e)|0,n=Math.abs(t)|0;return r>>14>=n?(e^t)<0?-2147483648:2147483647:p6(e/t*65536)}function p6(e){return Math.trunc(e)|0}var h6=[{istexture:!1,last:"NUKAGE3",first:"NUKAGE1",speed:8},{istexture:!1,last:"FWATER4",first:"FWATER1",speed:8},{istexture:!1,last:"SWATER4",first:"SWATER1",speed:8},{istexture:!1,last:"LAVA4",first:"LAVA1",speed:8},{istexture:!1,last:"BLOOD3",first:"BLOOD1",speed:8},{istexture:!1,last:"RROCK08",first:"RROCK05",speed:8},{istexture:!1,last:"SLIME04",first:"SLIME01",speed:8},{istexture:!1,last:"SLIME08",first:"SLIME05",speed:8},{istexture:!1,last:"SLIME12",first:"SLIME09",speed:8},{istexture:!0,last:"BLODGR4",first:"BLODGR1",speed:8},{istexture:!0,last:"SLADRIP3",first:"SLADRIP1",speed:8},{istexture:!0,last:"BLODRIP4",first:"BLODRIP1",speed:8},{istexture:!0,last:"FIREWALL",first:"FIREWALA",speed:8},{istexture:!0,last:"GSTFONT3",first:"GSTFONT1",speed:8},{istexture:!0,last:"FIRELAVA",first:"FIRELAV3",speed:8},{istexture:!0,last:"FIREMAG3",first:"FIREMAG1",speed:8},{istexture:!0,last:"FIREBLU2",first:"FIREBLU1",speed:8},{istexture:!0,last:"ROCKRED3",first:"ROCKRED1",speed:8},{istexture:!0,last:"BFALL4",first:"BFALL1",speed:8},{istexture:!0,last:"SFALL4",first:"SFALL1",speed:8},{istexture:!0,last:"WFALL4",first:"WFALL1",speed:8},{istexture:!0,last:"DBRAIN4",first:"DBRAIN1",speed:8}];function _c(e,t){let r=[];for(let n of h6){let a;if(n.istexture){let o=t.indexOf(n.first),i=t.indexOf(n.last);if(o<0||i<0||i<o)continue;a=t.slice(o,i+1)}else{let o=e.checkNumForName(n.first),i=e.checkNumForName(n.last);if(o<0||i<0||i<o)continue;a=[];for(let s=o;s<=i;s++)a.push(e.lumps[s].name.toUpperCase())}a.length>=2&&r.push({istexture:n.istexture,names:a,speed:n.speed})}return r}function vc(e,t,r){for(let n of e){let a=n.layers.length,o=Math.floor(t/n.speed);for(let i=0;i<a;i++)r[n.layers[i]]=n.layers[(o+i)%a]}}function yc(e,t,r,n){return t===n?-1:e===r?1:0}var R={MF_SPECIAL:1,MF_SOLID:2,MF_SHOOTABLE:4,MF_NOSECTOR:8,MF_NOBLOCKMAP:16,MF_AMBUSH:32,MF_JUSTHIT:64,MF_JUSTATTACKED:128,MF_SPAWNCEILING:256,MF_NOGRAVITY:512,MF_DROPOFF:1024,MF_PICKUP:2048,MF_NOCLIP:4096,MF_SLIDE:8192,MF_FLOAT:16384,MF_TELEPORT:32768,MF_MISSILE:65536,MF_DROPPED:131072,MF_SHADOW:262144,MF_NOBLOOD:524288,MF_CORPSE:1048576,MF_INFLOAT:2097152,MF_COUNTKILL:4194304,MF_COUNTITEM:8388608,MF_SKULLFLY:16777216,MF_NOTDMATCH:33554432,MF_TRANSLATION:201326592,MF_TRANSSHIFT:26},kn=["TROO","SHTG","PUNG","PISG","PISF","SHTF","SHT2","CHGG","CHGF","MISG","MISF","SAWG","PLSG","PLSF","BFGG","BFGF","BLUD","PUFF","BAL1","BAL2","PLSS","PLSE","MISL","BFS1","BFE1","BFE2","TFOG","IFOG","PLAY","POSS","SPOS","VILE","FIRE","FATB","FBXP","SKEL","MANF","FATT","CPOS","SARG","HEAD","BAL7","BOSS","BOS2","SKUL","SPID","BSPI","APLS","APBX","CYBR","PAIN","SSWV","KEEN","BBRN","BOSF","ARM1","ARM2","BAR1","BEXP","FCAN","BON1","BON2","BKEY","RKEY","YKEY","BSKU","RSKU","YSKU","STIM","MEDI","SOUL","PINV","PSTR","PINS","MEGA","SUIT","PMAP","PVIS","CLIP","AMMO","ROCK","BROK","CELL","CELP","SHEL","SBOX","BPAK","BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2","COLU","SMT2","GOR1","POL2","POL5","POL4","POL3","POL1","POL6","GOR2","GOR3","GOR4","GOR5","SMIT","COL1","COL2","COL3","COL4","CAND","CBRA","COL6","TRE1","TRE2","ELEC","CEYE","FSKU","COL5","TBLU","TGRN","TRED","SMBT","SMGT","SMRT","HDB1","HDB2","HDB3","HDB4","HDB5","HDB6","POB1","POB2","BRS1","TLMP","TLP2"],lt=[{sprite:0,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:1,frame:4,fullbright:!1,tics:0,action:"A_Light0",nextState:0},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:2},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:3},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:4},{sprite:2,frame:1,fullbright:!1,tics:4,action:null,nextState:6},{sprite:2,frame:2,fullbright:!1,tics:4,action:"A_Punch",nextState:7},{sprite:2,frame:3,fullbright:!1,tics:5,action:null,nextState:8},{sprite:2,frame:2,fullbright:!1,tics:4,action:null,nextState:9},{sprite:2,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:2},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:10},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:11},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:12},{sprite:3,frame:0,fullbright:!1,tics:4,action:null,nextState:14},{sprite:3,frame:1,fullbright:!1,tics:6,action:"A_FirePistol",nextState:15},{sprite:3,frame:2,fullbright:!1,tics:4,action:null,nextState:16},{sprite:3,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:10},{sprite:4,frame:0,fullbright:!0,tics:7,action:"A_Light1",nextState:1},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:18},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:19},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:20},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:22},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun",nextState:23},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:24},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:25},{sprite:1,frame:3,fullbright:!1,tics:4,action:null,nextState:26},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:27},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:28},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:29},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_ReFire",nextState:18},{sprite:5,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:31},{sprite:5,frame:1,fullbright:!0,tics:3,action:"A_Light2",nextState:1},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:32},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:33},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:34},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:36},{sprite:6,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun2",nextState:37},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:38},{sprite:6,frame:2,fullbright:!1,tics:7,action:"A_CheckReload",nextState:39},{sprite:6,frame:3,fullbright:!1,tics:7,action:"A_OpenShotgun2",nextState:40},{sprite:6,frame:4,fullbright:!1,tics:7,action:null,nextState:41},{sprite:6,frame:5,fullbright:!1,tics:7,action:"A_LoadShotgun2",nextState:42},{sprite:6,frame:6,fullbright:!1,tics:6,action:null,nextState:43},{sprite:6,frame:7,fullbright:!1,tics:6,action:"A_CloseShotgun2",nextState:44},{sprite:6,frame:0,fullbright:!1,tics:5,action:"A_ReFire",nextState:32},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:46},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:33},{sprite:6,frame:8,fullbright:!0,tics:5,action:"A_Light1",nextState:48},{sprite:6,frame:9,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:49},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:50},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:51},{sprite:7,frame:0,fullbright:!1,tics:4,action:"A_FireCGun",nextState:53},{sprite:7,frame:1,fullbright:!1,tics:4,action:"A_FireCGun",nextState:54},{sprite:7,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:49},{sprite:8,frame:0,fullbright:!0,tics:5,action:"A_Light1",nextState:1},{sprite:8,frame:1,fullbright:!0,tics:5,action:"A_Light2",nextState:1},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:57},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:58},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:59},{sprite:9,frame:1,fullbright:!1,tics:8,action:"A_GunFlash",nextState:61},{sprite:9,frame:1,fullbright:!1,tics:12,action:"A_FireMissile",nextState:62},{sprite:9,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:57},{sprite:10,frame:0,fullbright:!0,tics:3,action:"A_Light1",nextState:64},{sprite:10,frame:1,fullbright:!0,tics:4,action:null,nextState:65},{sprite:10,frame:2,fullbright:!0,tics:4,action:"A_Light2",nextState:66},{sprite:10,frame:3,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:11,frame:2,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:68},{sprite:11,frame:3,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:67},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Lower",nextState:69},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Raise",nextState:70},{sprite:11,frame:0,fullbright:!1,tics:4,action:"A_Saw",nextState:72},{sprite:11,frame:1,fullbright:!1,tics:4,action:"A_Saw",nextState:73},{sprite:11,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:67},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:74},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:75},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:76},{sprite:12,frame:0,fullbright:!1,tics:3,action:"A_FirePlasma",nextState:78},{sprite:12,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:74},{sprite:13,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:13,frame:1,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:81},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:82},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:83},{sprite:14,frame:0,fullbright:!1,tics:20,action:"A_BFGsound",nextState:85},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_GunFlash",nextState:86},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_FireBFG",nextState:87},{sprite:14,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:81},{sprite:15,frame:0,fullbright:!0,tics:11,action:"A_Light1",nextState:89},{sprite:15,frame:1,fullbright:!0,tics:6,action:"A_Light2",nextState:1},{sprite:16,frame:2,fullbright:!1,tics:8,action:null,nextState:91},{sprite:16,frame:1,fullbright:!1,tics:8,action:null,nextState:92},{sprite:16,frame:0,fullbright:!1,tics:8,action:null,nextState:0},{sprite:17,frame:0,fullbright:!0,tics:4,action:null,nextState:94},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:95},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:96},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:18,frame:0,fullbright:!0,tics:4,action:null,nextState:98},{sprite:18,frame:1,fullbright:!0,tics:4,action:null,nextState:97},{sprite:18,frame:2,fullbright:!0,tics:6,action:null,nextState:100},{sprite:18,frame:3,fullbright:!0,tics:6,action:null,nextState:101},{sprite:18,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:19,frame:0,fullbright:!0,tics:4,action:null,nextState:103},{sprite:19,frame:1,fullbright:!0,tics:4,action:null,nextState:102},{sprite:19,frame:2,fullbright:!0,tics:6,action:null,nextState:105},{sprite:19,frame:3,fullbright:!0,tics:6,action:null,nextState:106},{sprite:19,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:20,frame:0,fullbright:!0,tics:6,action:null,nextState:108},{sprite:20,frame:1,fullbright:!0,tics:6,action:null,nextState:107},{sprite:21,frame:0,fullbright:!0,tics:4,action:null,nextState:110},{sprite:21,frame:1,fullbright:!0,tics:4,action:null,nextState:111},{sprite:21,frame:2,fullbright:!0,tics:4,action:null,nextState:112},{sprite:21,frame:3,fullbright:!0,tics:4,action:null,nextState:113},{sprite:21,frame:4,fullbright:!0,tics:4,action:null,nextState:0},{sprite:22,frame:0,fullbright:!0,tics:1,action:null,nextState:114},{sprite:23,frame:0,fullbright:!0,tics:4,action:null,nextState:116},{sprite:23,frame:1,fullbright:!0,tics:4,action:null,nextState:115},{sprite:24,frame:0,fullbright:!0,tics:8,action:null,nextState:118},{sprite:24,frame:1,fullbright:!0,tics:8,action:null,nextState:119},{sprite:24,frame:2,fullbright:!0,tics:8,action:"A_BFGSpray",nextState:120},{sprite:24,frame:3,fullbright:!0,tics:8,action:null,nextState:121},{sprite:24,frame:4,fullbright:!0,tics:8,action:null,nextState:122},{sprite:24,frame:5,fullbright:!0,tics:8,action:null,nextState:0},{sprite:25,frame:0,fullbright:!0,tics:8,action:null,nextState:124},{sprite:25,frame:1,fullbright:!0,tics:8,action:null,nextState:125},{sprite:25,frame:2,fullbright:!0,tics:8,action:null,nextState:126},{sprite:25,frame:3,fullbright:!0,tics:8,action:null,nextState:0},{sprite:22,frame:1,fullbright:!0,tics:8,action:"A_Explode",nextState:128},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:129},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:131},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:132},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:133},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:134},{sprite:26,frame:2,fullbright:!0,tics:6,action:null,nextState:135},{sprite:26,frame:3,fullbright:!0,tics:6,action:null,nextState:136},{sprite:26,frame:4,fullbright:!0,tics:6,action:null,nextState:137},{sprite:26,frame:5,fullbright:!0,tics:6,action:null,nextState:138},{sprite:26,frame:6,fullbright:!0,tics:6,action:null,nextState:139},{sprite:26,frame:7,fullbright:!0,tics:6,action:null,nextState:140},{sprite:26,frame:8,fullbright:!0,tics:6,action:null,nextState:141},{sprite:26,frame:9,fullbright:!0,tics:6,action:null,nextState:0},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:143},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:144},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:145},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:146},{sprite:27,frame:2,fullbright:!0,tics:6,action:null,nextState:147},{sprite:27,frame:3,fullbright:!0,tics:6,action:null,nextState:148},{sprite:27,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:4,action:null,nextState:151},{sprite:28,frame:1,fullbright:!1,tics:4,action:null,nextState:152},{sprite:28,frame:2,fullbright:!1,tics:4,action:null,nextState:153},{sprite:28,frame:3,fullbright:!1,tics:4,action:null,nextState:150},{sprite:28,frame:4,fullbright:!1,tics:12,action:null,nextState:149},{sprite:28,frame:5,fullbright:!0,tics:6,action:null,nextState:154},{sprite:28,frame:6,fullbright:!1,tics:4,action:null,nextState:157},{sprite:28,frame:6,fullbright:!1,tics:4,action:"A_Pain",nextState:149},{sprite:28,frame:7,fullbright:!1,tics:10,action:null,nextState:159},{sprite:28,frame:8,fullbright:!1,tics:10,action:"A_PlayerScream",nextState:160},{sprite:28,frame:9,fullbright:!1,tics:10,action:"A_Fall",nextState:161},{sprite:28,frame:10,fullbright:!1,tics:10,action:null,nextState:162},{sprite:28,frame:11,fullbright:!1,tics:10,action:null,nextState:163},{sprite:28,frame:12,fullbright:!1,tics:10,action:null,nextState:164},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:14,fullbright:!1,tics:5,action:null,nextState:166},{sprite:28,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:167},{sprite:28,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:168},{sprite:28,frame:17,fullbright:!1,tics:5,action:null,nextState:169},{sprite:28,frame:18,fullbright:!1,tics:5,action:null,nextState:170},{sprite:28,frame:19,fullbright:!1,tics:5,action:null,nextState:171},{sprite:28,frame:20,fullbright:!1,tics:5,action:null,nextState:172},{sprite:28,frame:21,fullbright:!1,tics:5,action:null,nextState:173},{sprite:28,frame:22,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:175},{sprite:29,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:174},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:177},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:178},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:179},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:180},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:181},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:182},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:183},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:176},{sprite:29,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:185},{sprite:29,frame:5,fullbright:!1,tics:8,action:"A_PosAttack",nextState:186},{sprite:29,frame:4,fullbright:!1,tics:8,action:null,nextState:176},{sprite:29,frame:6,fullbright:!1,tics:3,action:null,nextState:188},{sprite:29,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:176},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:190},{sprite:29,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:191},{sprite:29,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:192},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:193},{sprite:29,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:12,fullbright:!1,tics:5,action:null,nextState:195},{sprite:29,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:196},{sprite:29,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:197},{sprite:29,frame:15,fullbright:!1,tics:5,action:null,nextState:198},{sprite:29,frame:16,fullbright:!1,tics:5,action:null,nextState:199},{sprite:29,frame:17,fullbright:!1,tics:5,action:null,nextState:200},{sprite:29,frame:18,fullbright:!1,tics:5,action:null,nextState:201},{sprite:29,frame:19,fullbright:!1,tics:5,action:null,nextState:202},{sprite:29,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:204},{sprite:29,frame:9,fullbright:!1,tics:5,action:null,nextState:205},{sprite:29,frame:8,fullbright:!1,tics:5,action:null,nextState:206},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:176},{sprite:30,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:208},{sprite:30,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:207},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:210},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:211},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:212},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:213},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:214},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:215},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:216},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:209},{sprite:30,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:218},{sprite:30,frame:5,fullbright:!0,tics:10,action:"A_SPosAttack",nextState:219},{sprite:30,frame:4,fullbright:!1,tics:10,action:null,nextState:209},{sprite:30,frame:6,fullbright:!1,tics:3,action:null,nextState:221},{sprite:30,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:209},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:223},{sprite:30,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:224},{sprite:30,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:225},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:226},{sprite:30,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:12,fullbright:!1,tics:5,action:null,nextState:228},{sprite:30,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:229},{sprite:30,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:230},{sprite:30,frame:15,fullbright:!1,tics:5,action:null,nextState:231},{sprite:30,frame:16,fullbright:!1,tics:5,action:null,nextState:232},{sprite:30,frame:17,fullbright:!1,tics:5,action:null,nextState:233},{sprite:30,frame:18,fullbright:!1,tics:5,action:null,nextState:234},{sprite:30,frame:19,fullbright:!1,tics:5,action:null,nextState:235},{sprite:30,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:11,fullbright:!1,tics:5,action:null,nextState:237},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:238},{sprite:30,frame:9,fullbright:!1,tics:5,action:null,nextState:239},{sprite:30,frame:8,fullbright:!1,tics:5,action:null,nextState:240},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:209},{sprite:31,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:242},{sprite:31,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:241},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:244},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:245},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:246},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:247},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:248},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:249},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:250},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:251},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:252},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:253},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:254},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:243},{sprite:31,frame:6,fullbright:!0,tics:0,action:"A_VileStart",nextState:256},{sprite:31,frame:6,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:257},{sprite:31,frame:7,fullbright:!0,tics:8,action:"A_VileTarget",nextState:258},{sprite:31,frame:8,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:259},{sprite:31,frame:9,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:260},{sprite:31,frame:10,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:261},{sprite:31,frame:11,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:262},{sprite:31,frame:12,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:263},{sprite:31,frame:13,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:264},{sprite:31,frame:14,fullbright:!0,tics:8,action:"A_VileAttack",nextState:265},{sprite:31,frame:15,fullbright:!0,tics:20,action:null,nextState:243},{sprite:31,frame:26,fullbright:!0,tics:10,action:null,nextState:267},{sprite:31,frame:27,fullbright:!0,tics:10,action:null,nextState:268},{sprite:31,frame:28,fullbright:!0,tics:10,action:null,nextState:243},{sprite:31,frame:16,fullbright:!1,tics:5,action:null,nextState:270},{sprite:31,frame:16,fullbright:!1,tics:5,action:"A_Pain",nextState:243},{sprite:31,frame:16,fullbright:!1,tics:7,action:null,nextState:272},{sprite:31,frame:17,fullbright:!1,tics:7,action:"A_Scream",nextState:273},{sprite:31,frame:18,fullbright:!1,tics:7,action:"A_Fall",nextState:274},{sprite:31,frame:19,fullbright:!1,tics:7,action:null,nextState:275},{sprite:31,frame:20,fullbright:!1,tics:7,action:null,nextState:276},{sprite:31,frame:21,fullbright:!1,tics:7,action:null,nextState:277},{sprite:31,frame:22,fullbright:!1,tics:7,action:null,nextState:278},{sprite:31,frame:23,fullbright:!1,tics:5,action:null,nextState:279},{sprite:31,frame:24,fullbright:!1,tics:5,action:null,nextState:280},{sprite:31,frame:25,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_StartFire",nextState:282},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:283},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_Fire",nextState:284},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:285},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:286},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:287},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:288},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:289},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:290},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:291},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:292},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:293},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:294},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:295},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:296},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:297},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:298},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:299},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:300},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:301},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:302},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:303},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:304},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:305},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:306},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:307},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:308},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:309},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:310},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:0},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:312},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:313},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:314},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:315},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:33,frame:0,fullbright:!0,tics:2,action:"A_Tracer",nextState:317},{sprite:33,frame:1,fullbright:!0,tics:2,action:"A_Tracer",nextState:316},{sprite:34,frame:0,fullbright:!0,tics:8,action:null,nextState:319},{sprite:34,frame:1,fullbright:!0,tics:6,action:null,nextState:320},{sprite:34,frame:2,fullbright:!0,tics:4,action:null,nextState:0},{sprite:35,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:322},{sprite:35,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:321},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:324},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:325},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:326},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:327},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:328},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:329},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:330},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:331},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:332},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:333},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:334},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:323},{sprite:35,frame:6,fullbright:!1,tics:0,action:"A_FaceTarget",nextState:336},{sprite:35,frame:6,fullbright:!1,tics:6,action:"A_SkelWhoosh",nextState:337},{sprite:35,frame:7,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:338},{sprite:35,frame:8,fullbright:!1,tics:6,action:"A_SkelFist",nextState:323},{sprite:35,frame:9,fullbright:!0,tics:0,action:"A_FaceTarget",nextState:340},{sprite:35,frame:9,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:341},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_SkelMissile",nextState:342},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:344},{sprite:35,frame:11,fullbright:!1,tics:5,action:"A_Pain",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:7,action:null,nextState:346},{sprite:35,frame:12,fullbright:!1,tics:7,action:null,nextState:347},{sprite:35,frame:13,fullbright:!1,tics:7,action:"A_Scream",nextState:348},{sprite:35,frame:14,fullbright:!1,tics:7,action:"A_Fall",nextState:349},{sprite:35,frame:15,fullbright:!1,tics:7,action:null,nextState:350},{sprite:35,frame:16,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:35,frame:16,fullbright:!1,tics:5,action:null,nextState:352},{sprite:35,frame:15,fullbright:!1,tics:5,action:null,nextState:353},{sprite:35,frame:14,fullbright:!1,tics:5,action:null,nextState:354},{sprite:35,frame:13,fullbright:!1,tics:5,action:null,nextState:355},{sprite:35,frame:12,fullbright:!1,tics:5,action:null,nextState:356},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:323},{sprite:36,frame:0,fullbright:!0,tics:4,action:null,nextState:358},{sprite:36,frame:1,fullbright:!0,tics:4,action:null,nextState:357},{sprite:22,frame:1,fullbright:!0,tics:8,action:null,nextState:360},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:361},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:37,frame:0,fullbright:!1,tics:15,action:"A_Look",nextState:363},{sprite:37,frame:1,fullbright:!1,tics:15,action:"A_Look",nextState:362},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:365},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:366},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:367},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:368},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:369},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:370},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:371},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:372},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:373},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:374},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:375},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:364},{sprite:37,frame:6,fullbright:!1,tics:20,action:"A_FatRaise",nextState:377},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack1",nextState:378},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:379},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:380},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack2",nextState:381},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:382},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:383},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack3",nextState:384},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:385},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:364},{sprite:37,frame:9,fullbright:!1,tics:3,action:null,nextState:387},{sprite:37,frame:9,fullbright:!1,tics:3,action:"A_Pain",nextState:364},{sprite:37,frame:10,fullbright:!1,tics:6,action:null,nextState:389},{sprite:37,frame:11,fullbright:!1,tics:6,action:"A_Scream",nextState:390},{sprite:37,frame:12,fullbright:!1,tics:6,action:"A_Fall",nextState:391},{sprite:37,frame:13,fullbright:!1,tics:6,action:null,nextState:392},{sprite:37,frame:14,fullbright:!1,tics:6,action:null,nextState:393},{sprite:37,frame:15,fullbright:!1,tics:6,action:null,nextState:394},{sprite:37,frame:16,fullbright:!1,tics:6,action:null,nextState:395},{sprite:37,frame:17,fullbright:!1,tics:6,action:null,nextState:396},{sprite:37,frame:18,fullbright:!1,tics:6,action:null,nextState:397},{sprite:37,frame:19,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:37,frame:17,fullbright:!1,tics:5,action:null,nextState:399},{sprite:37,frame:16,fullbright:!1,tics:5,action:null,nextState:400},{sprite:37,frame:15,fullbright:!1,tics:5,action:null,nextState:401},{sprite:37,frame:14,fullbright:!1,tics:5,action:null,nextState:402},{sprite:37,frame:13,fullbright:!1,tics:5,action:null,nextState:403},{sprite:37,frame:12,fullbright:!1,tics:5,action:null,nextState:404},{sprite:37,frame:11,fullbright:!1,tics:5,action:null,nextState:405},{sprite:37,frame:10,fullbright:!1,tics:5,action:null,nextState:364},{sprite:38,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:407},{sprite:38,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:406},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:409},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:410},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:411},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:412},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:413},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:414},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:415},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:408},{sprite:38,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:417},{sprite:38,frame:5,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:418},{sprite:38,frame:4,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:419},{sprite:38,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:417},{sprite:38,frame:6,fullbright:!1,tics:3,action:null,nextState:421},{sprite:38,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:408},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:423},{sprite:38,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:424},{sprite:38,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:425},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:426},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:427},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:428},{sprite:38,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:14,fullbright:!1,tics:5,action:null,nextState:430},{sprite:38,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:431},{sprite:38,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:432},{sprite:38,frame:17,fullbright:!1,tics:5,action:null,nextState:433},{sprite:38,frame:18,fullbright:!1,tics:5,action:null,nextState:434},{sprite:38,frame:19,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:13,fullbright:!1,tics:5,action:null,nextState:436},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:437},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:438},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:439},{sprite:38,frame:9,fullbright:!1,tics:5,action:null,nextState:440},{sprite:38,frame:8,fullbright:!1,tics:5,action:null,nextState:441},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:408},{sprite:0,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:443},{sprite:0,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:442},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:445},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:446},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:447},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:448},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:449},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:450},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:451},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:444},{sprite:0,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:453},{sprite:0,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:454},{sprite:0,frame:6,fullbright:!1,tics:6,action:"A_TroopAttack",nextState:444},{sprite:0,frame:7,fullbright:!1,tics:2,action:null,nextState:456},{sprite:0,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:444},{sprite:0,frame:8,fullbright:!1,tics:8,action:null,nextState:458},{sprite:0,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:459},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:460},{sprite:0,frame:11,fullbright:!1,tics:6,action:"A_Fall",nextState:461},{sprite:0,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:13,fullbright:!1,tics:5,action:null,nextState:463},{sprite:0,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:464},{sprite:0,frame:15,fullbright:!1,tics:5,action:null,nextState:465},{sprite:0,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:466},{sprite:0,frame:17,fullbright:!1,tics:5,action:null,nextState:467},{sprite:0,frame:18,fullbright:!1,tics:5,action:null,nextState:468},{sprite:0,frame:19,fullbright:!1,tics:5,action:null,nextState:469},{sprite:0,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:12,fullbright:!1,tics:8,action:null,nextState:471},{sprite:0,frame:11,fullbright:!1,tics:8,action:null,nextState:472},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:473},{sprite:0,frame:9,fullbright:!1,tics:6,action:null,nextState:474},{sprite:0,frame:8,fullbright:!1,tics:6,action:null,nextState:444},{sprite:39,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:476},{sprite:39,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:475},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:478},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:479},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:480},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:481},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:482},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:483},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:484},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:477},{sprite:39,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:486},{sprite:39,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:487},{sprite:39,frame:6,fullbright:!1,tics:8,action:"A_SargAttack",nextState:477},{sprite:39,frame:7,fullbright:!1,tics:2,action:null,nextState:489},{sprite:39,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:477},{sprite:39,frame:8,fullbright:!1,tics:8,action:null,nextState:491},{sprite:39,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:492},{sprite:39,frame:10,fullbright:!1,tics:4,action:null,nextState:493},{sprite:39,frame:11,fullbright:!1,tics:4,action:"A_Fall",nextState:494},{sprite:39,frame:12,fullbright:!1,tics:4,action:null,nextState:495},{sprite:39,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:39,frame:13,fullbright:!1,tics:5,action:null,nextState:497},{sprite:39,frame:12,fullbright:!1,tics:5,action:null,nextState:498},{sprite:39,frame:11,fullbright:!1,tics:5,action:null,nextState:499},{sprite:39,frame:10,fullbright:!1,tics:5,action:null,nextState:500},{sprite:39,frame:9,fullbright:!1,tics:5,action:null,nextState:501},{sprite:39,frame:8,fullbright:!1,tics:5,action:null,nextState:477},{sprite:40,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:502},{sprite:40,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:503},{sprite:40,frame:1,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:505},{sprite:40,frame:2,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:506},{sprite:40,frame:3,fullbright:!0,tics:5,action:"A_HeadAttack",nextState:503},{sprite:40,frame:4,fullbright:!1,tics:3,action:null,nextState:508},{sprite:40,frame:4,fullbright:!1,tics:3,action:"A_Pain",nextState:509},{sprite:40,frame:5,fullbright:!1,tics:6,action:null,nextState:503},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:511},{sprite:40,frame:7,fullbright:!1,tics:8,action:"A_Scream",nextState:512},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:513},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:514},{sprite:40,frame:10,fullbright:!1,tics:8,action:"A_Fall",nextState:515},{sprite:40,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:40,frame:11,fullbright:!1,tics:8,action:null,nextState:517},{sprite:40,frame:10,fullbright:!1,tics:8,action:null,nextState:518},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:519},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:520},{sprite:40,frame:7,fullbright:!1,tics:8,action:null,nextState:521},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:503},{sprite:41,frame:0,fullbright:!0,tics:4,action:null,nextState:523},{sprite:41,frame:1,fullbright:!0,tics:4,action:null,nextState:522},{sprite:41,frame:2,fullbright:!0,tics:6,action:null,nextState:525},{sprite:41,frame:3,fullbright:!0,tics:6,action:null,nextState:526},{sprite:41,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:42,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:528},{sprite:42,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:527},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:530},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:531},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:532},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:533},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:534},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:535},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:536},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:529},{sprite:42,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:538},{sprite:42,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:539},{sprite:42,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:529},{sprite:42,frame:7,fullbright:!1,tics:2,action:null,nextState:541},{sprite:42,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:529},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:543},{sprite:42,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:544},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:545},{sprite:42,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:546},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:547},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:548},{sprite:42,frame:14,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:42,frame:14,fullbright:!1,tics:8,action:null,nextState:550},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:551},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:552},{sprite:42,frame:11,fullbright:!1,tics:8,action:null,nextState:553},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:554},{sprite:42,frame:9,fullbright:!1,tics:8,action:null,nextState:555},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:529},{sprite:43,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:557},{sprite:43,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:556},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:559},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:560},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:561},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:562},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:563},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:564},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:565},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:558},{sprite:43,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:567},{sprite:43,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:568},{sprite:43,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:558},{sprite:43,frame:7,fullbright:!1,tics:2,action:null,nextState:570},{sprite:43,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:558},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:572},{sprite:43,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:573},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:574},{sprite:43,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:575},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:576},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:577},{sprite:43,frame:14,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:43,frame:14,fullbright:!1,tics:8,action:null,nextState:579},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:580},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:581},{sprite:43,frame:11,fullbright:!1,tics:8,action:null,nextState:582},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:583},{sprite:43,frame:9,fullbright:!1,tics:8,action:null,nextState:584},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:558},{sprite:44,frame:0,fullbright:!0,tics:10,action:"A_Look",nextState:586},{sprite:44,frame:1,fullbright:!0,tics:10,action:"A_Look",nextState:585},{sprite:44,frame:0,fullbright:!0,tics:6,action:"A_Chase",nextState:588},{sprite:44,frame:1,fullbright:!0,tics:6,action:"A_Chase",nextState:587},{sprite:44,frame:2,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:590},{sprite:44,frame:3,fullbright:!0,tics:4,action:"A_SkullAttack",nextState:591},{sprite:44,frame:2,fullbright:!0,tics:4,action:null,nextState:592},{sprite:44,frame:3,fullbright:!0,tics:4,action:null,nextState:591},{sprite:44,frame:4,fullbright:!0,tics:3,action:null,nextState:594},{sprite:44,frame:4,fullbright:!0,tics:3,action:"A_Pain",nextState:587},{sprite:44,frame:5,fullbright:!0,tics:6,action:null,nextState:596},{sprite:44,frame:6,fullbright:!0,tics:6,action:"A_Scream",nextState:597},{sprite:44,frame:7,fullbright:!0,tics:6,action:null,nextState:598},{sprite:44,frame:8,fullbright:!0,tics:6,action:"A_Fall",nextState:599},{sprite:44,frame:9,fullbright:!1,tics:6,action:null,nextState:600},{sprite:44,frame:10,fullbright:!1,tics:6,action:null,nextState:0},{sprite:45,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:602},{sprite:45,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:601},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Metal",nextState:604},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:605},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:606},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:607},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Metal",nextState:608},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:609},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:610},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:611},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Metal",nextState:612},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:613},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:614},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:603},{sprite:45,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:616},{sprite:45,frame:6,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:617},{sprite:45,frame:7,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:618},{sprite:45,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:616},{sprite:45,frame:8,fullbright:!1,tics:3,action:null,nextState:620},{sprite:45,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:603},{sprite:45,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:622},{sprite:45,frame:10,fullbright:!1,tics:10,action:"A_Fall",nextState:623},{sprite:45,frame:11,fullbright:!1,tics:10,action:null,nextState:624},{sprite:45,frame:12,fullbright:!1,tics:10,action:null,nextState:625},{sprite:45,frame:13,fullbright:!1,tics:10,action:null,nextState:626},{sprite:45,frame:14,fullbright:!1,tics:10,action:null,nextState:627},{sprite:45,frame:15,fullbright:!1,tics:10,action:null,nextState:628},{sprite:45,frame:16,fullbright:!1,tics:10,action:null,nextState:629},{sprite:45,frame:17,fullbright:!1,tics:10,action:null,nextState:630},{sprite:45,frame:18,fullbright:!1,tics:30,action:null,nextState:631},{sprite:45,frame:18,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:633},{sprite:46,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:632},{sprite:46,frame:0,fullbright:!1,tics:20,action:null,nextState:635},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:636},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:637},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:638},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:639},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:640},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:641},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:642},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:643},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:644},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:645},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:646},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:635},{sprite:46,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:648},{sprite:46,frame:6,fullbright:!0,tics:4,action:"A_BspiAttack",nextState:649},{sprite:46,frame:7,fullbright:!0,tics:4,action:null,nextState:650},{sprite:46,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:648},{sprite:46,frame:8,fullbright:!1,tics:3,action:null,nextState:652},{sprite:46,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:635},{sprite:46,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:654},{sprite:46,frame:10,fullbright:!1,tics:7,action:"A_Fall",nextState:655},{sprite:46,frame:11,fullbright:!1,tics:7,action:null,nextState:656},{sprite:46,frame:12,fullbright:!1,tics:7,action:null,nextState:657},{sprite:46,frame:13,fullbright:!1,tics:7,action:null,nextState:658},{sprite:46,frame:14,fullbright:!1,tics:7,action:null,nextState:659},{sprite:46,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:15,fullbright:!1,tics:5,action:null,nextState:661},{sprite:46,frame:14,fullbright:!1,tics:5,action:null,nextState:662},{sprite:46,frame:13,fullbright:!1,tics:5,action:null,nextState:663},{sprite:46,frame:12,fullbright:!1,tics:5,action:null,nextState:664},{sprite:46,frame:11,fullbright:!1,tics:5,action:null,nextState:665},{sprite:46,frame:10,fullbright:!1,tics:5,action:null,nextState:666},{sprite:46,frame:9,fullbright:!1,tics:5,action:null,nextState:635},{sprite:47,frame:0,fullbright:!0,tics:5,action:null,nextState:668},{sprite:47,frame:1,fullbright:!0,tics:5,action:null,nextState:667},{sprite:48,frame:0,fullbright:!0,tics:5,action:null,nextState:670},{sprite:48,frame:1,fullbright:!0,tics:5,action:null,nextState:671},{sprite:48,frame:2,fullbright:!0,tics:5,action:null,nextState:672},{sprite:48,frame:3,fullbright:!0,tics:5,action:null,nextState:673},{sprite:48,frame:4,fullbright:!0,tics:5,action:null,nextState:0},{sprite:49,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:675},{sprite:49,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:674},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Hoof",nextState:677},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:678},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:679},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:680},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:681},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:682},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Metal",nextState:683},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:676},{sprite:49,frame:4,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:685},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:686},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:687},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:688},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:689},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:676},{sprite:49,frame:6,fullbright:!1,tics:10,action:"A_Pain",nextState:676},{sprite:49,frame:7,fullbright:!1,tics:10,action:null,nextState:692},{sprite:49,frame:8,fullbright:!1,tics:10,action:"A_Scream",nextState:693},{sprite:49,frame:9,fullbright:!1,tics:10,action:null,nextState:694},{sprite:49,frame:10,fullbright:!1,tics:10,action:null,nextState:695},{sprite:49,frame:11,fullbright:!1,tics:10,action:null,nextState:696},{sprite:49,frame:12,fullbright:!1,tics:10,action:"A_Fall",nextState:697},{sprite:49,frame:13,fullbright:!1,tics:10,action:null,nextState:698},{sprite:49,frame:14,fullbright:!1,tics:10,action:null,nextState:699},{sprite:49,frame:15,fullbright:!1,tics:30,action:null,nextState:700},{sprite:49,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:50,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:701},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:703},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:704},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:705},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:706},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:707},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:702},{sprite:50,frame:3,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:709},{sprite:50,frame:4,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:710},{sprite:50,frame:5,fullbright:!0,tics:5,action:"A_FaceTarget",nextState:711},{sprite:50,frame:5,fullbright:!0,tics:0,action:"A_PainAttack",nextState:702},{sprite:50,frame:6,fullbright:!1,tics:6,action:null,nextState:713},{sprite:50,frame:6,fullbright:!1,tics:6,action:"A_Pain",nextState:702},{sprite:50,frame:7,fullbright:!0,tics:8,action:null,nextState:715},{sprite:50,frame:8,fullbright:!0,tics:8,action:"A_Scream",nextState:716},{sprite:50,frame:9,fullbright:!0,tics:8,action:null,nextState:717},{sprite:50,frame:10,fullbright:!0,tics:8,action:null,nextState:718},{sprite:50,frame:11,fullbright:!0,tics:8,action:"A_PainDie",nextState:719},{sprite:50,frame:12,fullbright:!0,tics:8,action:null,nextState:0},{sprite:50,frame:12,fullbright:!1,tics:8,action:null,nextState:721},{sprite:50,frame:11,fullbright:!1,tics:8,action:null,nextState:722},{sprite:50,frame:10,fullbright:!1,tics:8,action:null,nextState:723},{sprite:50,frame:9,fullbright:!1,tics:8,action:null,nextState:724},{sprite:50,frame:8,fullbright:!1,tics:8,action:null,nextState:725},{sprite:50,frame:7,fullbright:!1,tics:8,action:null,nextState:702},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:727},{sprite:51,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:726},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:729},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:730},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:731},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:732},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:733},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:734},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:735},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:728},{sprite:51,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:737},{sprite:51,frame:5,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:738},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:739},{sprite:51,frame:5,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:740},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:741},{sprite:51,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:737},{sprite:51,frame:7,fullbright:!1,tics:3,action:null,nextState:743},{sprite:51,frame:7,fullbright:!1,tics:3,action:"A_Pain",nextState:728},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:745},{sprite:51,frame:9,fullbright:!1,tics:5,action:"A_Scream",nextState:746},{sprite:51,frame:10,fullbright:!1,tics:5,action:"A_Fall",nextState:747},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:748},{sprite:51,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:13,fullbright:!1,tics:5,action:null,nextState:750},{sprite:51,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:751},{sprite:51,frame:15,fullbright:!1,tics:5,action:"A_Fall",nextState:752},{sprite:51,frame:16,fullbright:!1,tics:5,action:null,nextState:753},{sprite:51,frame:17,fullbright:!1,tics:5,action:null,nextState:754},{sprite:51,frame:18,fullbright:!1,tics:5,action:null,nextState:755},{sprite:51,frame:19,fullbright:!1,tics:5,action:null,nextState:756},{sprite:51,frame:20,fullbright:!1,tics:5,action:null,nextState:757},{sprite:51,frame:21,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:12,fullbright:!1,tics:5,action:null,nextState:759},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:760},{sprite:51,frame:10,fullbright:!1,tics:5,action:null,nextState:761},{sprite:51,frame:9,fullbright:!1,tics:5,action:null,nextState:762},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:728},{sprite:52,frame:0,fullbright:!1,tics:-1,action:null,nextState:763},{sprite:52,frame:0,fullbright:!1,tics:6,action:null,nextState:765},{sprite:52,frame:1,fullbright:!1,tics:6,action:null,nextState:766},{sprite:52,frame:2,fullbright:!1,tics:6,action:"A_Scream",nextState:767},{sprite:52,frame:3,fullbright:!1,tics:6,action:null,nextState:768},{sprite:52,frame:4,fullbright:!1,tics:6,action:null,nextState:769},{sprite:52,frame:5,fullbright:!1,tics:6,action:null,nextState:770},{sprite:52,frame:6,fullbright:!1,tics:6,action:null,nextState:771},{sprite:52,frame:7,fullbright:!1,tics:6,action:null,nextState:772},{sprite:52,frame:8,fullbright:!1,tics:6,action:null,nextState:773},{sprite:52,frame:9,fullbright:!1,tics:6,action:null,nextState:774},{sprite:52,frame:10,fullbright:!1,tics:6,action:"A_KeenDie",nextState:775},{sprite:52,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:52,frame:12,fullbright:!1,tics:4,action:null,nextState:777},{sprite:52,frame:12,fullbright:!1,tics:8,action:"A_Pain",nextState:763},{sprite:53,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:53,frame:1,fullbright:!1,tics:36,action:"A_BrainPain",nextState:778},{sprite:53,frame:0,fullbright:!1,tics:100,action:"A_BrainScream",nextState:781},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:782},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:783},{sprite:53,frame:0,fullbright:!1,tics:-1,action:"A_BrainDie",nextState:0},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:784},{sprite:51,frame:0,fullbright:!1,tics:181,action:"A_BrainAwake",nextState:786},{sprite:51,frame:0,fullbright:!1,tics:150,action:"A_BrainSpit",nextState:786},{sprite:54,frame:0,fullbright:!0,tics:3,action:"A_SpawnSound",nextState:788},{sprite:54,frame:1,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:789},{sprite:54,frame:2,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:790},{sprite:54,frame:3,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:787},{sprite:32,frame:0,fullbright:!0,tics:4,action:"A_Fire",nextState:792},{sprite:32,frame:1,fullbright:!0,tics:4,action:"A_Fire",nextState:793},{sprite:32,frame:2,fullbright:!0,tics:4,action:"A_Fire",nextState:794},{sprite:32,frame:3,fullbright:!0,tics:4,action:"A_Fire",nextState:795},{sprite:32,frame:4,fullbright:!0,tics:4,action:"A_Fire",nextState:796},{sprite:32,frame:5,fullbright:!0,tics:4,action:"A_Fire",nextState:797},{sprite:32,frame:6,fullbright:!0,tics:4,action:"A_Fire",nextState:798},{sprite:32,frame:7,fullbright:!0,tics:4,action:"A_Fire",nextState:0},{sprite:22,frame:1,fullbright:!0,tics:10,action:null,nextState:800},{sprite:22,frame:2,fullbright:!0,tics:10,action:null,nextState:801},{sprite:22,frame:3,fullbright:!0,tics:10,action:"A_BrainExplode",nextState:0},{sprite:55,frame:0,fullbright:!1,tics:6,action:null,nextState:803},{sprite:55,frame:1,fullbright:!0,tics:7,action:null,nextState:802},{sprite:56,frame:0,fullbright:!1,tics:6,action:null,nextState:805},{sprite:56,frame:1,fullbright:!0,tics:6,action:null,nextState:804},{sprite:57,frame:0,fullbright:!1,tics:6,action:null,nextState:807},{sprite:57,frame:1,fullbright:!1,tics:6,action:null,nextState:806},{sprite:58,frame:0,fullbright:!0,tics:5,action:null,nextState:809},{sprite:58,frame:1,fullbright:!0,tics:5,action:"A_Scream",nextState:810},{sprite:58,frame:2,fullbright:!0,tics:5,action:null,nextState:811},{sprite:58,frame:3,fullbright:!0,tics:10,action:"A_Explode",nextState:812},{sprite:58,frame:4,fullbright:!0,tics:10,action:null,nextState:0},{sprite:59,frame:0,fullbright:!0,tics:4,action:null,nextState:814},{sprite:59,frame:1,fullbright:!0,tics:4,action:null,nextState:815},{sprite:59,frame:2,fullbright:!0,tics:4,action:null,nextState:813},{sprite:60,frame:0,fullbright:!1,tics:6,action:null,nextState:817},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:818},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:819},{sprite:60,frame:3,fullbright:!1,tics:6,action:null,nextState:820},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:821},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:816},{sprite:61,frame:0,fullbright:!1,tics:6,action:null,nextState:823},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:824},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:825},{sprite:61,frame:3,fullbright:!1,tics:6,action:null,nextState:826},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:827},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:822},{sprite:62,frame:0,fullbright:!1,tics:10,action:null,nextState:829},{sprite:62,frame:1,fullbright:!0,tics:10,action:null,nextState:828},{sprite:63,frame:0,fullbright:!1,tics:10,action:null,nextState:831},{sprite:63,frame:1,fullbright:!0,tics:10,action:null,nextState:830},{sprite:64,frame:0,fullbright:!1,tics:10,action:null,nextState:833},{sprite:64,frame:1,fullbright:!0,tics:10,action:null,nextState:832},{sprite:65,frame:0,fullbright:!1,tics:10,action:null,nextState:835},{sprite:65,frame:1,fullbright:!0,tics:10,action:null,nextState:834},{sprite:66,frame:0,fullbright:!1,tics:10,action:null,nextState:837},{sprite:66,frame:1,fullbright:!0,tics:10,action:null,nextState:836},{sprite:67,frame:0,fullbright:!1,tics:10,action:null,nextState:839},{sprite:67,frame:1,fullbright:!0,tics:10,action:null,nextState:838},{sprite:68,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:69,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:70,frame:0,fullbright:!0,tics:6,action:null,nextState:843},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:844},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:845},{sprite:70,frame:3,fullbright:!0,tics:6,action:null,nextState:846},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:847},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:842},{sprite:71,frame:0,fullbright:!0,tics:6,action:null,nextState:849},{sprite:71,frame:1,fullbright:!0,tics:6,action:null,nextState:850},{sprite:71,frame:2,fullbright:!0,tics:6,action:null,nextState:851},{sprite:71,frame:3,fullbright:!0,tics:6,action:null,nextState:848},{sprite:72,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:73,frame:0,fullbright:!0,tics:6,action:null,nextState:854},{sprite:73,frame:1,fullbright:!0,tics:6,action:null,nextState:855},{sprite:73,frame:2,fullbright:!0,tics:6,action:null,nextState:856},{sprite:73,frame:3,fullbright:!0,tics:6,action:null,nextState:853},{sprite:74,frame:0,fullbright:!0,tics:6,action:null,nextState:858},{sprite:74,frame:1,fullbright:!0,tics:6,action:null,nextState:859},{sprite:74,frame:2,fullbright:!0,tics:6,action:null,nextState:860},{sprite:74,frame:3,fullbright:!0,tics:6,action:null,nextState:857},{sprite:75,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:76,frame:0,fullbright:!0,tics:6,action:null,nextState:863},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:864},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:865},{sprite:76,frame:3,fullbright:!0,tics:6,action:null,nextState:866},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:867},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:862},{sprite:77,frame:0,fullbright:!0,tics:6,action:null,nextState:869},{sprite:77,frame:1,fullbright:!1,tics:6,action:null,nextState:868},{sprite:78,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:79,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:80,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:81,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:82,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:83,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:84,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:85,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:86,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:87,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:88,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:89,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:90,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:91,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:92,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:93,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:94,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:95,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:96,frame:0,fullbright:!1,tics:10,action:null,nextState:889},{sprite:96,frame:1,fullbright:!1,tics:15,action:null,nextState:890},{sprite:96,frame:2,fullbright:!1,tics:8,action:null,nextState:891},{sprite:96,frame:1,fullbright:!1,tics:6,action:null,nextState:888},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:18,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:97,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:98,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:99,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:100,frame:0,fullbright:!0,tics:6,action:null,nextState:898},{sprite:100,frame:1,fullbright:!0,tics:6,action:null,nextState:897},{sprite:101,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:102,frame:0,fullbright:!1,tics:6,action:null,nextState:901},{sprite:102,frame:1,fullbright:!1,tics:8,action:null,nextState:900},{sprite:103,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:104,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:105,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:106,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:107,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:108,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:109,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:110,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:111,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:112,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:113,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:114,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:115,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:116,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:117,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:118,frame:0,fullbright:!0,tics:6,action:null,nextState:918},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:919},{sprite:118,frame:2,fullbright:!0,tics:6,action:null,nextState:920},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:917},{sprite:119,frame:0,fullbright:!0,tics:6,action:null,nextState:922},{sprite:119,frame:1,fullbright:!0,tics:6,action:null,nextState:923},{sprite:119,frame:2,fullbright:!0,tics:6,action:null,nextState:921},{sprite:120,frame:0,fullbright:!1,tics:14,action:null,nextState:925},{sprite:120,frame:1,fullbright:!1,tics:14,action:null,nextState:924},{sprite:121,frame:0,fullbright:!0,tics:4,action:null,nextState:927},{sprite:121,frame:1,fullbright:!0,tics:4,action:null,nextState:928},{sprite:121,frame:2,fullbright:!0,tics:4,action:null,nextState:929},{sprite:121,frame:3,fullbright:!0,tics:4,action:null,nextState:926},{sprite:122,frame:0,fullbright:!0,tics:4,action:null,nextState:931},{sprite:122,frame:1,fullbright:!0,tics:4,action:null,nextState:932},{sprite:122,frame:2,fullbright:!0,tics:4,action:null,nextState:933},{sprite:122,frame:3,fullbright:!0,tics:4,action:null,nextState:930},{sprite:123,frame:0,fullbright:!0,tics:4,action:null,nextState:935},{sprite:123,frame:1,fullbright:!0,tics:4,action:null,nextState:936},{sprite:123,frame:2,fullbright:!0,tics:4,action:null,nextState:937},{sprite:123,frame:3,fullbright:!0,tics:4,action:null,nextState:934},{sprite:124,frame:0,fullbright:!0,tics:4,action:null,nextState:939},{sprite:124,frame:1,fullbright:!0,tics:4,action:null,nextState:940},{sprite:124,frame:2,fullbright:!0,tics:4,action:null,nextState:941},{sprite:124,frame:3,fullbright:!0,tics:4,action:null,nextState:938},{sprite:125,frame:0,fullbright:!0,tics:4,action:null,nextState:943},{sprite:125,frame:1,fullbright:!0,tics:4,action:null,nextState:944},{sprite:125,frame:2,fullbright:!0,tics:4,action:null,nextState:945},{sprite:125,frame:3,fullbright:!0,tics:4,action:null,nextState:942},{sprite:126,frame:0,fullbright:!0,tics:4,action:null,nextState:947},{sprite:126,frame:1,fullbright:!0,tics:4,action:null,nextState:948},{sprite:126,frame:2,fullbright:!0,tics:4,action:null,nextState:949},{sprite:126,frame:3,fullbright:!0,tics:4,action:null,nextState:946},{sprite:127,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:128,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:129,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:130,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:131,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:132,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:133,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:134,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:135,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:136,frame:0,fullbright:!0,tics:4,action:null,nextState:960},{sprite:136,frame:1,fullbright:!0,tics:4,action:null,nextState:961},{sprite:136,frame:2,fullbright:!0,tics:4,action:null,nextState:962},{sprite:136,frame:3,fullbright:!0,tics:4,action:null,nextState:959},{sprite:137,frame:0,fullbright:!0,tics:4,action:null,nextState:964},{sprite:137,frame:1,fullbright:!0,tics:4,action:null,nextState:965},{sprite:137,frame:2,fullbright:!0,tics:4,action:null,nextState:966},{sprite:137,frame:3,fullbright:!0,tics:4,action:null,nextState:963}],me=[{doomedNum:-1,spawnState:149,spawnHealth:100,seeState:150,seeSound:"sfx_None",reactionTime:0,attackSound:"sfx_None",painState:156,painChance:255,painSound:"sfx_plpain",meleeState:0,missileState:154,deathState:158,xdeathState:165,deathSound:"sfx_pldeth",speed:0,radius:1048576,height:3670016,mass:100,damage:0,activeSound:"sfx_None",flags:33557510,raiseState:0},{doomedNum:3004,spawnState:174,spawnHealth:20,seeState:176,seeSound:"sfx_posit1",reactionTime:8,attackSound:"sfx_pistol",painState:187,painChance:200,painSound:"sfx_popain",meleeState:0,missileState:184,deathState:189,xdeathState:194,deathSound:"sfx_podth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:203},{doomedNum:9,spawnState:207,spawnHealth:30,seeState:209,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:220,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:217,deathState:222,xdeathState:227,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:236},{doomedNum:64,spawnState:241,spawnHealth:700,seeState:243,seeSound:"sfx_vilsit",reactionTime:8,attackSound:"0",painState:269,painChance:10,painSound:"sfx_vipain",meleeState:0,missileState:255,deathState:271,xdeathState:0,deathSound:"sfx_vildth",speed:15,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_vilact",flags:4194310,raiseState:0},{doomedNum:-1,spawnState:281,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:66,spawnState:321,spawnHealth:300,seeState:323,seeSound:"sfx_skesit",reactionTime:8,attackSound:"0",painState:343,painChance:100,painSound:"sfx_popain",meleeState:335,missileState:339,deathState:345,xdeathState:0,deathSound:"sfx_skedth",speed:10,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_skeact",flags:4194310,raiseState:351},{doomedNum:-1,spawnState:316,spawnHealth:1e3,seeState:0,seeSound:"sfx_skeatk",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:318,xdeathState:0,deathSound:"sfx_barexp",speed:655360,radius:720896,height:524288,mass:100,damage:10,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:311,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:67,spawnState:362,spawnHealth:600,seeState:364,seeSound:"sfx_mansit",reactionTime:8,attackSound:"0",painState:386,painChance:80,painSound:"sfx_mnpain",meleeState:0,missileState:376,deathState:388,xdeathState:0,deathSound:"sfx_mandth",speed:8,radius:3145728,height:4194304,mass:1e3,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:398},{doomedNum:-1,spawnState:357,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:359,xdeathState:0,deathSound:"sfx_firxpl",speed:1310720,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:65,spawnState:406,spawnHealth:70,seeState:408,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:420,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:416,deathState:422,xdeathState:429,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:435},{doomedNum:3001,spawnState:442,spawnHealth:60,seeState:444,seeSound:"sfx_bgsit1",reactionTime:8,attackSound:"0",painState:455,painChance:200,painSound:"sfx_popain",meleeState:452,missileState:452,deathState:457,xdeathState:462,deathSound:"sfx_bgdth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_bgact",flags:4194310,raiseState:470},{doomedNum:3002,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:496},{doomedNum:58,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4456454,raiseState:496},{doomedNum:3005,spawnState:502,spawnHealth:400,seeState:503,seeSound:"sfx_cacsit",reactionTime:8,attackSound:"0",painState:507,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:504,deathState:510,xdeathState:0,deathSound:"sfx_cacdth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:516},{doomedNum:3003,spawnState:527,spawnHealth:1e3,seeState:529,seeSound:"sfx_brssit",reactionTime:8,attackSound:"0",painState:540,painChance:50,painSound:"sfx_dmpain",meleeState:537,missileState:537,deathState:542,xdeathState:0,deathSound:"sfx_brsdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:549},{doomedNum:-1,spawnState:522,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:524,xdeathState:0,deathSound:"sfx_firxpl",speed:983040,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:69,spawnState:556,spawnHealth:500,seeState:558,seeSound:"sfx_kntsit",reactionTime:8,attackSound:"0",painState:569,painChance:50,painSound:"sfx_dmpain",meleeState:566,missileState:566,deathState:571,xdeathState:0,deathSound:"sfx_kntdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:578},{doomedNum:3006,spawnState:585,spawnHealth:100,seeState:587,seeSound:"0",reactionTime:8,attackSound:"sfx_sklatk",painState:593,painChance:256,painSound:"sfx_dmpain",meleeState:0,missileState:589,deathState:595,xdeathState:0,deathSound:"sfx_firxpl",speed:8,radius:1048576,height:3670016,mass:50,damage:3,activeSound:"sfx_dmact",flags:16902,raiseState:0},{doomedNum:7,spawnState:601,spawnHealth:3e3,seeState:603,seeSound:"sfx_spisit",reactionTime:8,attackSound:"sfx_shotgn",painState:619,painChance:40,painSound:"sfx_dmpain",meleeState:0,missileState:615,deathState:621,xdeathState:0,deathSound:"sfx_spidth",speed:12,radius:8388608,height:6553600,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:68,spawnState:632,spawnHealth:500,seeState:634,seeSound:"sfx_bspsit",reactionTime:8,attackSound:"0",painState:651,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:647,deathState:653,xdeathState:0,deathSound:"sfx_bspdth",speed:12,radius:4194304,height:4194304,mass:600,damage:0,activeSound:"sfx_bspact",flags:4194310,raiseState:660},{doomedNum:16,spawnState:674,spawnHealth:4e3,seeState:676,seeSound:"sfx_cybsit",reactionTime:8,attackSound:"0",painState:690,painChance:20,painSound:"sfx_dmpain",meleeState:0,missileState:684,deathState:691,xdeathState:0,deathSound:"sfx_cybdth",speed:16,radius:2621440,height:7208960,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:71,spawnState:701,spawnHealth:400,seeState:702,seeSound:"sfx_pesit",reactionTime:8,attackSound:"0",painState:712,painChance:128,painSound:"sfx_pepain",meleeState:0,missileState:708,deathState:714,xdeathState:0,deathSound:"sfx_pedth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:720},{doomedNum:84,spawnState:726,spawnHealth:50,seeState:728,seeSound:"sfx_sssit",reactionTime:8,attackSound:"0",painState:742,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:736,deathState:744,xdeathState:749,deathSound:"sfx_ssdth",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:758},{doomedNum:72,spawnState:763,spawnHealth:100,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:776,painChance:256,painSound:"sfx_keenpn",meleeState:0,missileState:0,deathState:764,xdeathState:0,deathSound:"sfx_keendt",speed:0,radius:1048576,height:4718592,mass:1e7,damage:0,activeSound:"sfx_None",flags:4195078,raiseState:0},{doomedNum:88,spawnState:778,spawnHealth:250,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:779,painChance:255,painSound:"sfx_bospn",meleeState:0,missileState:0,deathState:780,xdeathState:0,deathSound:"sfx_bosdth",speed:0,radius:1048576,height:1048576,mass:1e7,damage:0,activeSound:"sfx_None",flags:6,raiseState:0},{doomedNum:89,spawnState:784,spawnHealth:1e3,seeState:785,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:87,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:787,spawnHealth:1e3,seeState:0,seeSound:"sfx_bospit",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:2097152,mass:100,damage:3,activeSound:"sfx_None",flags:71184,raiseState:0},{doomedNum:-1,spawnState:791,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2035,spawnState:806,spawnHealth:20,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:808,xdeathState:0,deathSound:"sfx_barexp",speed:0,radius:655360,height:2752512,mass:100,damage:0,activeSound:"sfx_None",flags:524294,raiseState:0},{doomedNum:-1,spawnState:97,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:99,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:3,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:102,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:104,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:114,spawnHealth:1e3,seeState:0,seeSound:"sfx_rlaunc",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:127,xdeathState:0,deathSound:"sfx_barexp",speed:1310720,radius:720896,height:524288,mass:100,damage:20,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:107,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:109,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:115,spawnHealth:1e3,seeState:0,seeSound:"0",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:117,xdeathState:0,deathSound:"sfx_rxplod",speed:1638400,radius:851968,height:524288,mass:100,damage:100,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:667,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:669,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:93,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:90,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:-1,spawnState:130,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:142,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:14,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:123,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2018,spawnState:802,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2019,spawnState:804,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2014,spawnState:816,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2015,spawnState:822,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:5,spawnState:828,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:13,spawnState:830,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:6,spawnState:832,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:39,spawnState:838,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:38,spawnState:836,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:40,spawnState:834,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:2011,spawnState:840,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2012,spawnState:841,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2013,spawnState:842,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2022,spawnState:848,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2023,spawnState:852,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2024,spawnState:853,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2025,spawnState:861,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2026,spawnState:862,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2045,spawnState:868,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:83,spawnState:857,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2007,spawnState:870,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2048,spawnState:871,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2010,spawnState:872,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2046,spawnState:873,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2047,spawnState:874,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:17,spawnState:875,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2008,spawnState:876,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2049,spawnState:877,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:8,spawnState:878,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2006,spawnState:879,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2002,spawnState:880,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2005,spawnState:881,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2003,spawnState:882,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2004,spawnState:883,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2001,spawnState:884,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:82,spawnState:885,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:85,spawnState:959,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:86,spawnState:963,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:2028,spawnState:886,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:30,spawnState:907,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:31,spawnState:908,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:32,spawnState:909,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:33,spawnState:910,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:37,spawnState:913,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:36,spawnState:924,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:41,spawnState:917,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:42,spawnState:921,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:43,spawnState:914,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:44,spawnState:926,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:45,spawnState:930,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:46,spawnState:934,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:55,spawnState:938,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:56,spawnState:942,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:57,spawnState:946,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:47,spawnState:906,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:48,spawnState:916,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:34,spawnState:911,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:35,spawnState:912,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:49,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:50,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:51,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:52,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:53,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:59,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:60,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:61,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:62,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:63,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:22,spawnState:515,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:15,spawnState:164,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:18,spawnState:193,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:21,spawnState:495,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:23,spawnState:600,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:20,spawnState:461,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:19,spawnState:226,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:10,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:12,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:28,spawnState:894,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:24,spawnState:895,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:27,spawnState:896,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:29,spawnState:897,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:25,spawnState:899,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:26,spawnState:900,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:54,spawnState:915,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:2097152,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:70,spawnState:813,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:73,spawnState:950,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:74,spawnState:951,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:75,spawnState:952,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:76,spawnState:953,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:77,spawnState:954,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:78,spawnState:955,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:79,spawnState:956,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:80,spawnState:957,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:81,spawnState:958,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0}],Ds=new Map(me.map((e,t)=>[e.doomedNum,t]).filter(([e])=>e>=0)),Oe={S_NULL:0,S_LIGHTDONE:1,S_PUNCH:2,S_PUNCHDOWN:3,S_PUNCHUP:4,S_PUNCH1:5,S_PUNCH2:6,S_PUNCH3:7,S_PUNCH4:8,S_PUNCH5:9,S_PISTOL:10,S_PISTOLDOWN:11,S_PISTOLUP:12,S_PISTOL1:13,S_PISTOL2:14,S_PISTOL3:15,S_PISTOL4:16,S_PISTOLFLASH:17,S_SGUN:18,S_SGUNDOWN:19,S_SGUNUP:20,S_SGUN1:21,S_SGUN2:22,S_SGUN3:23,S_SGUN4:24,S_SGUN5:25,S_SGUN6:26,S_SGUN7:27,S_SGUN8:28,S_SGUN9:29,S_SGUNFLASH1:30,S_SGUNFLASH2:31,S_DSGUN:32,S_DSGUNDOWN:33,S_DSGUNUP:34,S_DSGUN1:35,S_DSGUN2:36,S_DSGUN3:37,S_DSGUN4:38,S_DSGUN5:39,S_DSGUN6:40,S_DSGUN7:41,S_DSGUN8:42,S_DSGUN9:43,S_DSGUN10:44,S_DSNR1:45,S_DSNR2:46,S_DSGUNFLASH1:47,S_DSGUNFLASH2:48,S_CHAIN:49,S_CHAINDOWN:50,S_CHAINUP:51,S_CHAIN1:52,S_CHAIN2:53,S_CHAIN3:54,S_CHAINFLASH1:55,S_CHAINFLASH2:56,S_MISSILE:57,S_MISSILEDOWN:58,S_MISSILEUP:59,S_MISSILE1:60,S_MISSILE2:61,S_MISSILE3:62,S_MISSILEFLASH1:63,S_MISSILEFLASH2:64,S_MISSILEFLASH3:65,S_MISSILEFLASH4:66,S_SAW:67,S_SAWB:68,S_SAWDOWN:69,S_SAWUP:70,S_SAW1:71,S_SAW2:72,S_SAW3:73,S_PLASMA:74,S_PLASMADOWN:75,S_PLASMAUP:76,S_PLASMA1:77,S_PLASMA2:78,S_PLASMAFLASH1:79,S_PLASMAFLASH2:80,S_BFG:81,S_BFGDOWN:82,S_BFGUP:83,S_BFG1:84,S_BFG2:85,S_BFG3:86,S_BFG4:87,S_BFGFLASH1:88,S_BFGFLASH2:89,S_BLOOD1:90,S_BLOOD2:91,S_BLOOD3:92,S_PUFF1:93,S_PUFF2:94,S_PUFF3:95,S_PUFF4:96,S_TBALL1:97,S_TBALL2:98,S_TBALLX1:99,S_TBALLX2:100,S_TBALLX3:101,S_RBALL1:102,S_RBALL2:103,S_RBALLX1:104,S_RBALLX2:105,S_RBALLX3:106,S_PLASBALL:107,S_PLASBALL2:108,S_PLASEXP:109,S_PLASEXP2:110,S_PLASEXP3:111,S_PLASEXP4:112,S_PLASEXP5:113,S_ROCKET:114,S_BFGSHOT:115,S_BFGSHOT2:116,S_BFGLAND:117,S_BFGLAND2:118,S_BFGLAND3:119,S_BFGLAND4:120,S_BFGLAND5:121,S_BFGLAND6:122,S_BFGEXP:123,S_BFGEXP2:124,S_BFGEXP3:125,S_BFGEXP4:126,S_EXPLODE1:127,S_EXPLODE2:128,S_EXPLODE3:129,S_TFOG:130,S_TFOG01:131,S_TFOG02:132,S_TFOG2:133,S_TFOG3:134,S_TFOG4:135,S_TFOG5:136,S_TFOG6:137,S_TFOG7:138,S_TFOG8:139,S_TFOG9:140,S_TFOG10:141,S_IFOG:142,S_IFOG01:143,S_IFOG02:144,S_IFOG2:145,S_IFOG3:146,S_IFOG4:147,S_IFOG5:148,S_PLAY:149,S_PLAY_RUN1:150,S_PLAY_RUN2:151,S_PLAY_RUN3:152,S_PLAY_RUN4:153,S_PLAY_ATK1:154,S_PLAY_ATK2:155,S_PLAY_PAIN:156,S_PLAY_PAIN2:157,S_PLAY_DIE1:158,S_PLAY_DIE2:159,S_PLAY_DIE3:160,S_PLAY_DIE4:161,S_PLAY_DIE5:162,S_PLAY_DIE6:163,S_PLAY_DIE7:164,S_PLAY_XDIE1:165,S_PLAY_XDIE2:166,S_PLAY_XDIE3:167,S_PLAY_XDIE4:168,S_PLAY_XDIE5:169,S_PLAY_XDIE6:170,S_PLAY_XDIE7:171,S_PLAY_XDIE8:172,S_PLAY_XDIE9:173,S_POSS_STND:174,S_POSS_STND2:175,S_POSS_RUN1:176,S_POSS_RUN2:177,S_POSS_RUN3:178,S_POSS_RUN4:179,S_POSS_RUN5:180,S_POSS_RUN6:181,S_POSS_RUN7:182,S_POSS_RUN8:183,S_POSS_ATK1:184,S_POSS_ATK2:185,S_POSS_ATK3:186,S_POSS_PAIN:187,S_POSS_PAIN2:188,S_POSS_DIE1:189,S_POSS_DIE2:190,S_POSS_DIE3:191,S_POSS_DIE4:192,S_POSS_DIE5:193,S_POSS_XDIE1:194,S_POSS_XDIE2:195,S_POSS_XDIE3:196,S_POSS_XDIE4:197,S_POSS_XDIE5:198,S_POSS_XDIE6:199,S_POSS_XDIE7:200,S_POSS_XDIE8:201,S_POSS_XDIE9:202,S_POSS_RAISE1:203,S_POSS_RAISE2:204,S_POSS_RAISE3:205,S_POSS_RAISE4:206,S_SPOS_STND:207,S_SPOS_STND2:208,S_SPOS_RUN1:209,S_SPOS_RUN2:210,S_SPOS_RUN3:211,S_SPOS_RUN4:212,S_SPOS_RUN5:213,S_SPOS_RUN6:214,S_SPOS_RUN7:215,S_SPOS_RUN8:216,S_SPOS_ATK1:217,S_SPOS_ATK2:218,S_SPOS_ATK3:219,S_SPOS_PAIN:220,S_SPOS_PAIN2:221,S_SPOS_DIE1:222,S_SPOS_DIE2:223,S_SPOS_DIE3:224,S_SPOS_DIE4:225,S_SPOS_DIE5:226,S_SPOS_XDIE1:227,S_SPOS_XDIE2:228,S_SPOS_XDIE3:229,S_SPOS_XDIE4:230,S_SPOS_XDIE5:231,S_SPOS_XDIE6:232,S_SPOS_XDIE7:233,S_SPOS_XDIE8:234,S_SPOS_XDIE9:235,S_SPOS_RAISE1:236,S_SPOS_RAISE2:237,S_SPOS_RAISE3:238,S_SPOS_RAISE4:239,S_SPOS_RAISE5:240,S_VILE_STND:241,S_VILE_STND2:242,S_VILE_RUN1:243,S_VILE_RUN2:244,S_VILE_RUN3:245,S_VILE_RUN4:246,S_VILE_RUN5:247,S_VILE_RUN6:248,S_VILE_RUN7:249,S_VILE_RUN8:250,S_VILE_RUN9:251,S_VILE_RUN10:252,S_VILE_RUN11:253,S_VILE_RUN12:254,S_VILE_ATK1:255,S_VILE_ATK2:256,S_VILE_ATK3:257,S_VILE_ATK4:258,S_VILE_ATK5:259,S_VILE_ATK6:260,S_VILE_ATK7:261,S_VILE_ATK8:262,S_VILE_ATK9:263,S_VILE_ATK10:264,S_VILE_ATK11:265,S_VILE_HEAL1:266,S_VILE_HEAL2:267,S_VILE_HEAL3:268,S_VILE_PAIN:269,S_VILE_PAIN2:270,S_VILE_DIE1:271,S_VILE_DIE2:272,S_VILE_DIE3:273,S_VILE_DIE4:274,S_VILE_DIE5:275,S_VILE_DIE6:276,S_VILE_DIE7:277,S_VILE_DIE8:278,S_VILE_DIE9:279,S_VILE_DIE10:280,S_FIRE1:281,S_FIRE2:282,S_FIRE3:283,S_FIRE4:284,S_FIRE5:285,S_FIRE6:286,S_FIRE7:287,S_FIRE8:288,S_FIRE9:289,S_FIRE10:290,S_FIRE11:291,S_FIRE12:292,S_FIRE13:293,S_FIRE14:294,S_FIRE15:295,S_FIRE16:296,S_FIRE17:297,S_FIRE18:298,S_FIRE19:299,S_FIRE20:300,S_FIRE21:301,S_FIRE22:302,S_FIRE23:303,S_FIRE24:304,S_FIRE25:305,S_FIRE26:306,S_FIRE27:307,S_FIRE28:308,S_FIRE29:309,S_FIRE30:310,S_SMOKE1:311,S_SMOKE2:312,S_SMOKE3:313,S_SMOKE4:314,S_SMOKE5:315,S_TRACER:316,S_TRACER2:317,S_TRACEEXP1:318,S_TRACEEXP2:319,S_TRACEEXP3:320,S_SKEL_STND:321,S_SKEL_STND2:322,S_SKEL_RUN1:323,S_SKEL_RUN2:324,S_SKEL_RUN3:325,S_SKEL_RUN4:326,S_SKEL_RUN5:327,S_SKEL_RUN6:328,S_SKEL_RUN7:329,S_SKEL_RUN8:330,S_SKEL_RUN9:331,S_SKEL_RUN10:332,S_SKEL_RUN11:333,S_SKEL_RUN12:334,S_SKEL_FIST1:335,S_SKEL_FIST2:336,S_SKEL_FIST3:337,S_SKEL_FIST4:338,S_SKEL_MISS1:339,S_SKEL_MISS2:340,S_SKEL_MISS3:341,S_SKEL_MISS4:342,S_SKEL_PAIN:343,S_SKEL_PAIN2:344,S_SKEL_DIE1:345,S_SKEL_DIE2:346,S_SKEL_DIE3:347,S_SKEL_DIE4:348,S_SKEL_DIE5:349,S_SKEL_DIE6:350,S_SKEL_RAISE1:351,S_SKEL_RAISE2:352,S_SKEL_RAISE3:353,S_SKEL_RAISE4:354,S_SKEL_RAISE5:355,S_SKEL_RAISE6:356,S_FATSHOT1:357,S_FATSHOT2:358,S_FATSHOTX1:359,S_FATSHOTX2:360,S_FATSHOTX3:361,S_FATT_STND:362,S_FATT_STND2:363,S_FATT_RUN1:364,S_FATT_RUN2:365,S_FATT_RUN3:366,S_FATT_RUN4:367,S_FATT_RUN5:368,S_FATT_RUN6:369,S_FATT_RUN7:370,S_FATT_RUN8:371,S_FATT_RUN9:372,S_FATT_RUN10:373,S_FATT_RUN11:374,S_FATT_RUN12:375,S_FATT_ATK1:376,S_FATT_ATK2:377,S_FATT_ATK3:378,S_FATT_ATK4:379,S_FATT_ATK5:380,S_FATT_ATK6:381,S_FATT_ATK7:382,S_FATT_ATK8:383,S_FATT_ATK9:384,S_FATT_ATK10:385,S_FATT_PAIN:386,S_FATT_PAIN2:387,S_FATT_DIE1:388,S_FATT_DIE2:389,S_FATT_DIE3:390,S_FATT_DIE4:391,S_FATT_DIE5:392,S_FATT_DIE6:393,S_FATT_DIE7:394,S_FATT_DIE8:395,S_FATT_DIE9:396,S_FATT_DIE10:397,S_FATT_RAISE1:398,S_FATT_RAISE2:399,S_FATT_RAISE3:400,S_FATT_RAISE4:401,S_FATT_RAISE5:402,S_FATT_RAISE6:403,S_FATT_RAISE7:404,S_FATT_RAISE8:405,S_CPOS_STND:406,S_CPOS_STND2:407,S_CPOS_RUN1:408,S_CPOS_RUN2:409,S_CPOS_RUN3:410,S_CPOS_RUN4:411,S_CPOS_RUN5:412,S_CPOS_RUN6:413,S_CPOS_RUN7:414,S_CPOS_RUN8:415,S_CPOS_ATK1:416,S_CPOS_ATK2:417,S_CPOS_ATK3:418,S_CPOS_ATK4:419,S_CPOS_PAIN:420,S_CPOS_PAIN2:421,S_CPOS_DIE1:422,S_CPOS_DIE2:423,S_CPOS_DIE3:424,S_CPOS_DIE4:425,S_CPOS_DIE5:426,S_CPOS_DIE6:427,S_CPOS_DIE7:428,S_CPOS_XDIE1:429,S_CPOS_XDIE2:430,S_CPOS_XDIE3:431,S_CPOS_XDIE4:432,S_CPOS_XDIE5:433,S_CPOS_XDIE6:434,S_CPOS_RAISE1:435,S_CPOS_RAISE2:436,S_CPOS_RAISE3:437,S_CPOS_RAISE4:438,S_CPOS_RAISE5:439,S_CPOS_RAISE6:440,S_CPOS_RAISE7:441,S_TROO_STND:442,S_TROO_STND2:443,S_TROO_RUN1:444,S_TROO_RUN2:445,S_TROO_RUN3:446,S_TROO_RUN4:447,S_TROO_RUN5:448,S_TROO_RUN6:449,S_TROO_RUN7:450,S_TROO_RUN8:451,S_TROO_ATK1:452,S_TROO_ATK2:453,S_TROO_ATK3:454,S_TROO_PAIN:455,S_TROO_PAIN2:456,S_TROO_DIE1:457,S_TROO_DIE2:458,S_TROO_DIE3:459,S_TROO_DIE4:460,S_TROO_DIE5:461,S_TROO_XDIE1:462,S_TROO_XDIE2:463,S_TROO_XDIE3:464,S_TROO_XDIE4:465,S_TROO_XDIE5:466,S_TROO_XDIE6:467,S_TROO_XDIE7:468,S_TROO_XDIE8:469,S_TROO_RAISE1:470,S_TROO_RAISE2:471,S_TROO_RAISE3:472,S_TROO_RAISE4:473,S_TROO_RAISE5:474,S_SARG_STND:475,S_SARG_STND2:476,S_SARG_RUN1:477,S_SARG_RUN2:478,S_SARG_RUN3:479,S_SARG_RUN4:480,S_SARG_RUN5:481,S_SARG_RUN6:482,S_SARG_RUN7:483,S_SARG_RUN8:484,S_SARG_ATK1:485,S_SARG_ATK2:486,S_SARG_ATK3:487,S_SARG_PAIN:488,S_SARG_PAIN2:489,S_SARG_DIE1:490,S_SARG_DIE2:491,S_SARG_DIE3:492,S_SARG_DIE4:493,S_SARG_DIE5:494,S_SARG_DIE6:495,S_SARG_RAISE1:496,S_SARG_RAISE2:497,S_SARG_RAISE3:498,S_SARG_RAISE4:499,S_SARG_RAISE5:500,S_SARG_RAISE6:501,S_HEAD_STND:502,S_HEAD_RUN1:503,S_HEAD_ATK1:504,S_HEAD_ATK2:505,S_HEAD_ATK3:506,S_HEAD_PAIN:507,S_HEAD_PAIN2:508,S_HEAD_PAIN3:509,S_HEAD_DIE1:510,S_HEAD_DIE2:511,S_HEAD_DIE3:512,S_HEAD_DIE4:513,S_HEAD_DIE5:514,S_HEAD_DIE6:515,S_HEAD_RAISE1:516,S_HEAD_RAISE2:517,S_HEAD_RAISE3:518,S_HEAD_RAISE4:519,S_HEAD_RAISE5:520,S_HEAD_RAISE6:521,S_BRBALL1:522,S_BRBALL2:523,S_BRBALLX1:524,S_BRBALLX2:525,S_BRBALLX3:526,S_BOSS_STND:527,S_BOSS_STND2:528,S_BOSS_RUN1:529,S_BOSS_RUN2:530,S_BOSS_RUN3:531,S_BOSS_RUN4:532,S_BOSS_RUN5:533,S_BOSS_RUN6:534,S_BOSS_RUN7:535,S_BOSS_RUN8:536,S_BOSS_ATK1:537,S_BOSS_ATK2:538,S_BOSS_ATK3:539,S_BOSS_PAIN:540,S_BOSS_PAIN2:541,S_BOSS_DIE1:542,S_BOSS_DIE2:543,S_BOSS_DIE3:544,S_BOSS_DIE4:545,S_BOSS_DIE5:546,S_BOSS_DIE6:547,S_BOSS_DIE7:548,S_BOSS_RAISE1:549,S_BOSS_RAISE2:550,S_BOSS_RAISE3:551,S_BOSS_RAISE4:552,S_BOSS_RAISE5:553,S_BOSS_RAISE6:554,S_BOSS_RAISE7:555,S_BOS2_STND:556,S_BOS2_STND2:557,S_BOS2_RUN1:558,S_BOS2_RUN2:559,S_BOS2_RUN3:560,S_BOS2_RUN4:561,S_BOS2_RUN5:562,S_BOS2_RUN6:563,S_BOS2_RUN7:564,S_BOS2_RUN8:565,S_BOS2_ATK1:566,S_BOS2_ATK2:567,S_BOS2_ATK3:568,S_BOS2_PAIN:569,S_BOS2_PAIN2:570,S_BOS2_DIE1:571,S_BOS2_DIE2:572,S_BOS2_DIE3:573,S_BOS2_DIE4:574,S_BOS2_DIE5:575,S_BOS2_DIE6:576,S_BOS2_DIE7:577,S_BOS2_RAISE1:578,S_BOS2_RAISE2:579,S_BOS2_RAISE3:580,S_BOS2_RAISE4:581,S_BOS2_RAISE5:582,S_BOS2_RAISE6:583,S_BOS2_RAISE7:584,S_SKULL_STND:585,S_SKULL_STND2:586,S_SKULL_RUN1:587,S_SKULL_RUN2:588,S_SKULL_ATK1:589,S_SKULL_ATK2:590,S_SKULL_ATK3:591,S_SKULL_ATK4:592,S_SKULL_PAIN:593,S_SKULL_PAIN2:594,S_SKULL_DIE1:595,S_SKULL_DIE2:596,S_SKULL_DIE3:597,S_SKULL_DIE4:598,S_SKULL_DIE5:599,S_SKULL_DIE6:600,S_SPID_STND:601,S_SPID_STND2:602,S_SPID_RUN1:603,S_SPID_RUN2:604,S_SPID_RUN3:605,S_SPID_RUN4:606,S_SPID_RUN5:607,S_SPID_RUN6:608,S_SPID_RUN7:609,S_SPID_RUN8:610,S_SPID_RUN9:611,S_SPID_RUN10:612,S_SPID_RUN11:613,S_SPID_RUN12:614,S_SPID_ATK1:615,S_SPID_ATK2:616,S_SPID_ATK3:617,S_SPID_ATK4:618,S_SPID_PAIN:619,S_SPID_PAIN2:620,S_SPID_DIE1:621,S_SPID_DIE2:622,S_SPID_DIE3:623,S_SPID_DIE4:624,S_SPID_DIE5:625,S_SPID_DIE6:626,S_SPID_DIE7:627,S_SPID_DIE8:628,S_SPID_DIE9:629,S_SPID_DIE10:630,S_SPID_DIE11:631,S_BSPI_STND:632,S_BSPI_STND2:633,S_BSPI_SIGHT:634,S_BSPI_RUN1:635,S_BSPI_RUN2:636,S_BSPI_RUN3:637,S_BSPI_RUN4:638,S_BSPI_RUN5:639,S_BSPI_RUN6:640,S_BSPI_RUN7:641,S_BSPI_RUN8:642,S_BSPI_RUN9:643,S_BSPI_RUN10:644,S_BSPI_RUN11:645,S_BSPI_RUN12:646,S_BSPI_ATK1:647,S_BSPI_ATK2:648,S_BSPI_ATK3:649,S_BSPI_ATK4:650,S_BSPI_PAIN:651,S_BSPI_PAIN2:652,S_BSPI_DIE1:653,S_BSPI_DIE2:654,S_BSPI_DIE3:655,S_BSPI_DIE4:656,S_BSPI_DIE5:657,S_BSPI_DIE6:658,S_BSPI_DIE7:659,S_BSPI_RAISE1:660,S_BSPI_RAISE2:661,S_BSPI_RAISE3:662,S_BSPI_RAISE4:663,S_BSPI_RAISE5:664,S_BSPI_RAISE6:665,S_BSPI_RAISE7:666,S_ARACH_PLAZ:667,S_ARACH_PLAZ2:668,S_ARACH_PLEX:669,S_ARACH_PLEX2:670,S_ARACH_PLEX3:671,S_ARACH_PLEX4:672,S_ARACH_PLEX5:673,S_CYBER_STND:674,S_CYBER_STND2:675,S_CYBER_RUN1:676,S_CYBER_RUN2:677,S_CYBER_RUN3:678,S_CYBER_RUN4:679,S_CYBER_RUN5:680,S_CYBER_RUN6:681,S_CYBER_RUN7:682,S_CYBER_RUN8:683,S_CYBER_ATK1:684,S_CYBER_ATK2:685,S_CYBER_ATK3:686,S_CYBER_ATK4:687,S_CYBER_ATK5:688,S_CYBER_ATK6:689,S_CYBER_PAIN:690,S_CYBER_DIE1:691,S_CYBER_DIE2:692,S_CYBER_DIE3:693,S_CYBER_DIE4:694,S_CYBER_DIE5:695,S_CYBER_DIE6:696,S_CYBER_DIE7:697,S_CYBER_DIE8:698,S_CYBER_DIE9:699,S_CYBER_DIE10:700,S_PAIN_STND:701,S_PAIN_RUN1:702,S_PAIN_RUN2:703,S_PAIN_RUN3:704,S_PAIN_RUN4:705,S_PAIN_RUN5:706,S_PAIN_RUN6:707,S_PAIN_ATK1:708,S_PAIN_ATK2:709,S_PAIN_ATK3:710,S_PAIN_ATK4:711,S_PAIN_PAIN:712,S_PAIN_PAIN2:713,S_PAIN_DIE1:714,S_PAIN_DIE2:715,S_PAIN_DIE3:716,S_PAIN_DIE4:717,S_PAIN_DIE5:718,S_PAIN_DIE6:719,S_PAIN_RAISE1:720,S_PAIN_RAISE2:721,S_PAIN_RAISE3:722,S_PAIN_RAISE4:723,S_PAIN_RAISE5:724,S_PAIN_RAISE6:725,S_SSWV_STND:726,S_SSWV_STND2:727,S_SSWV_RUN1:728,S_SSWV_RUN2:729,S_SSWV_RUN3:730,S_SSWV_RUN4:731,S_SSWV_RUN5:732,S_SSWV_RUN6:733,S_SSWV_RUN7:734,S_SSWV_RUN8:735,S_SSWV_ATK1:736,S_SSWV_ATK2:737,S_SSWV_ATK3:738,S_SSWV_ATK4:739,S_SSWV_ATK5:740,S_SSWV_ATK6:741,S_SSWV_PAIN:742,S_SSWV_PAIN2:743,S_SSWV_DIE1:744,S_SSWV_DIE2:745,S_SSWV_DIE3:746,S_SSWV_DIE4:747,S_SSWV_DIE5:748,S_SSWV_XDIE1:749,S_SSWV_XDIE2:750,S_SSWV_XDIE3:751,S_SSWV_XDIE4:752,S_SSWV_XDIE5:753,S_SSWV_XDIE6:754,S_SSWV_XDIE7:755,S_SSWV_XDIE8:756,S_SSWV_XDIE9:757,S_SSWV_RAISE1:758,S_SSWV_RAISE2:759,S_SSWV_RAISE3:760,S_SSWV_RAISE4:761,S_SSWV_RAISE5:762,S_KEENSTND:763,S_COMMKEEN:764,S_COMMKEEN2:765,S_COMMKEEN3:766,S_COMMKEEN4:767,S_COMMKEEN5:768,S_COMMKEEN6:769,S_COMMKEEN7:770,S_COMMKEEN8:771,S_COMMKEEN9:772,S_COMMKEEN10:773,S_COMMKEEN11:774,S_COMMKEEN12:775,S_KEENPAIN:776,S_KEENPAIN2:777,S_BRAIN:778,S_BRAIN_PAIN:779,S_BRAIN_DIE1:780,S_BRAIN_DIE2:781,S_BRAIN_DIE3:782,S_BRAIN_DIE4:783,S_BRAINEYE:784,S_BRAINEYESEE:785,S_BRAINEYE1:786,S_SPAWN1:787,S_SPAWN2:788,S_SPAWN3:789,S_SPAWN4:790,S_SPAWNFIRE1:791,S_SPAWNFIRE2:792,S_SPAWNFIRE3:793,S_SPAWNFIRE4:794,S_SPAWNFIRE5:795,S_SPAWNFIRE6:796,S_SPAWNFIRE7:797,S_SPAWNFIRE8:798,S_BRAINEXPLODE1:799,S_BRAINEXPLODE2:800,S_BRAINEXPLODE3:801,S_ARM1:802,S_ARM1A:803,S_ARM2:804,S_ARM2A:805,S_BAR1:806,S_BAR2:807,S_BEXP:808,S_BEXP2:809,S_BEXP3:810,S_BEXP4:811,S_BEXP5:812,S_BBAR1:813,S_BBAR2:814,S_BBAR3:815,S_BON1:816,S_BON1A:817,S_BON1B:818,S_BON1C:819,S_BON1D:820,S_BON1E:821,S_BON2:822,S_BON2A:823,S_BON2B:824,S_BON2C:825,S_BON2D:826,S_BON2E:827,S_BKEY:828,S_BKEY2:829,S_RKEY:830,S_RKEY2:831,S_YKEY:832,S_YKEY2:833,S_BSKULL:834,S_BSKULL2:835,S_RSKULL:836,S_RSKULL2:837,S_YSKULL:838,S_YSKULL2:839,S_STIM:840,S_MEDI:841,S_SOUL:842,S_SOUL2:843,S_SOUL3:844,S_SOUL4:845,S_SOUL5:846,S_SOUL6:847,S_PINV:848,S_PINV2:849,S_PINV3:850,S_PINV4:851,S_PSTR:852,S_PINS:853,S_PINS2:854,S_PINS3:855,S_PINS4:856,S_MEGA:857,S_MEGA2:858,S_MEGA3:859,S_MEGA4:860,S_SUIT:861,S_PMAP:862,S_PMAP2:863,S_PMAP3:864,S_PMAP4:865,S_PMAP5:866,S_PMAP6:867,S_PVIS:868,S_PVIS2:869,S_CLIP:870,S_AMMO:871,S_ROCK:872,S_BROK:873,S_CELL:874,S_CELP:875,S_SHEL:876,S_SBOX:877,S_BPAK:878,S_BFUG:879,S_MGUN:880,S_CSAW:881,S_LAUN:882,S_PLAS:883,S_SHOT:884,S_SHOT2:885,S_COLU:886,S_STALAG:887,S_BLOODYTWITCH:888,S_BLOODYTWITCH2:889,S_BLOODYTWITCH3:890,S_BLOODYTWITCH4:891,S_DEADTORSO:892,S_DEADBOTTOM:893,S_HEADSONSTICK:894,S_GIBS:895,S_HEADONASTICK:896,S_HEADCANDLES:897,S_HEADCANDLES2:898,S_DEADSTICK:899,S_LIVESTICK:900,S_LIVESTICK2:901,S_MEAT2:902,S_MEAT3:903,S_MEAT4:904,S_MEAT5:905,S_STALAGTITE:906,S_TALLGRNCOL:907,S_SHRTGRNCOL:908,S_TALLREDCOL:909,S_SHRTREDCOL:910,S_CANDLESTIK:911,S_CANDELABRA:912,S_SKULLCOL:913,S_TORCHTREE:914,S_BIGTREE:915,S_TECHPILLAR:916,S_EVILEYE:917,S_EVILEYE2:918,S_EVILEYE3:919,S_EVILEYE4:920,S_FLOATSKULL:921,S_FLOATSKULL2:922,S_FLOATSKULL3:923,S_HEARTCOL:924,S_HEARTCOL2:925,S_BLUETORCH:926,S_BLUETORCH2:927,S_BLUETORCH3:928,S_BLUETORCH4:929,S_GREENTORCH:930,S_GREENTORCH2:931,S_GREENTORCH3:932,S_GREENTORCH4:933,S_REDTORCH:934,S_REDTORCH2:935,S_REDTORCH3:936,S_REDTORCH4:937,S_BTORCHSHRT:938,S_BTORCHSHRT2:939,S_BTORCHSHRT3:940,S_BTORCHSHRT4:941,S_GTORCHSHRT:942,S_GTORCHSHRT2:943,S_GTORCHSHRT3:944,S_GTORCHSHRT4:945,S_RTORCHSHRT:946,S_RTORCHSHRT2:947,S_RTORCHSHRT3:948,S_RTORCHSHRT4:949,S_HANGNOGUTS:950,S_HANGBNOBRAIN:951,S_HANGTLOOKDN:952,S_HANGTSKULL:953,S_HANGTLOOKUP:954,S_HANGTNOBRAIN:955,S_COLONGIBS:956,S_SMALLPOOL:957,S_BRAINSTEM:958,S_TECHLAMP:959,S_TECHLAMP2:960,S_TECHLAMP3:961,S_TECHLAMP4:962,S_TECH2LAMP:963,S_TECH2LAMP2:964,S_TECH2LAMP3:965,S_TECH2LAMP4:966},W={MT_PLAYER:0,MT_POSSESSED:1,MT_SHOTGUY:2,MT_VILE:3,MT_FIRE:4,MT_UNDEAD:5,MT_TRACER:6,MT_SMOKE:7,MT_FATSO:8,MT_FATSHOT:9,MT_CHAINGUY:10,MT_TROOP:11,MT_SERGEANT:12,MT_SHADOWS:13,MT_HEAD:14,MT_BRUISER:15,MT_BRUISERSHOT:16,MT_KNIGHT:17,MT_SKULL:18,MT_SPIDER:19,MT_BABY:20,MT_CYBORG:21,MT_PAIN:22,MT_WOLFSS:23,MT_KEEN:24,MT_BOSSBRAIN:25,MT_BOSSSPIT:26,MT_BOSSTARGET:27,MT_SPAWNSHOT:28,MT_SPAWNFIRE:29,MT_BARREL:30,MT_TROOPSHOT:31,MT_HEADSHOT:32,MT_ROCKET:33,MT_PLASMA:34,MT_BFG:35,MT_ARACHPLAZ:36,MT_PUFF:37,MT_BLOOD:38,MT_TFOG:39,MT_IFOG:40,MT_TELEPORTMAN:41,MT_EXTRABFG:42,MT_MISC0:43,MT_MISC1:44,MT_MISC2:45,MT_MISC3:46,MT_MISC4:47,MT_MISC5:48,MT_MISC6:49,MT_MISC7:50,MT_MISC8:51,MT_MISC9:52,MT_MISC10:53,MT_MISC11:54,MT_MISC12:55,MT_INV:56,MT_MISC13:57,MT_INS:58,MT_MISC14:59,MT_MISC15:60,MT_MISC16:61,MT_MEGA:62,MT_CLIP:63,MT_MISC17:64,MT_MISC18:65,MT_MISC19:66,MT_MISC20:67,MT_MISC21:68,MT_MISC22:69,MT_MISC23:70,MT_MISC24:71,MT_MISC25:72,MT_CHAINGUN:73,MT_MISC26:74,MT_MISC27:75,MT_MISC28:76,MT_SHOTGUN:77,MT_SUPERSHOTGUN:78,MT_MISC29:79,MT_MISC30:80,MT_MISC31:81,MT_MISC32:82,MT_MISC33:83,MT_MISC34:84,MT_MISC35:85,MT_MISC36:86,MT_MISC37:87,MT_MISC38:88,MT_MISC39:89,MT_MISC40:90,MT_MISC41:91,MT_MISC42:92,MT_MISC43:93,MT_MISC44:94,MT_MISC45:95,MT_MISC46:96,MT_MISC47:97,MT_MISC48:98,MT_MISC49:99,MT_MISC50:100,MT_MISC51:101,MT_MISC52:102,MT_MISC53:103,MT_MISC54:104,MT_MISC55:105,MT_MISC56:106,MT_MISC57:107,MT_MISC58:108,MT_MISC59:109,MT_MISC60:110,MT_MISC61:111,MT_MISC62:112,MT_MISC63:113,MT_MISC64:114,MT_MISC65:115,MT_MISC66:116,MT_MISC67:117,MT_MISC68:118,MT_MISC69:119,MT_MISC70:120,MT_MISC71:121,MT_MISC72:122,MT_MISC73:123,MT_MISC74:124,MT_MISC75:125,MT_MISC76:126,MT_MISC77:127,MT_MISC78:128,MT_MISC79:129,MT_MISC80:130,MT_MISC81:131,MT_MISC82:132,MT_MISC83:133,MT_MISC84:134,MT_MISC85:135,MT_MISC86:136},Fs=["A_BFGSpray","A_BFGsound","A_BabyMetal","A_BossDeath","A_BrainAwake","A_BrainDie","A_BrainExplode","A_BrainPain","A_BrainScream","A_BrainSpit","A_BruisAttack","A_BspiAttack","A_CPosAttack","A_CPosRefire","A_Chase","A_CheckReload","A_CloseShotgun2","A_CyberAttack","A_Explode","A_FaceTarget","A_Fall","A_FatAttack1","A_FatAttack2","A_FatAttack3","A_FatRaise","A_Fire","A_FireBFG","A_FireCGun","A_FireCrackle","A_FireMissile","A_FirePistol","A_FirePlasma","A_FireShotgun","A_FireShotgun2","A_GunFlash","A_HeadAttack","A_Hoof","A_KeenDie","A_Light0","A_Light1","A_Light2","A_LoadShotgun2","A_Look","A_Lower","A_Metal","A_OpenShotgun2","A_Pain","A_PainAttack","A_PainDie","A_PlayerScream","A_PosAttack","A_Punch","A_Raise","A_ReFire","A_SPosAttack","A_SargAttack","A_Saw","A_Scream","A_SkelFist","A_SkelMissile","A_SkelWhoosh","A_SkullAttack","A_SpawnFly","A_SpawnSound","A_SpidRefire","A_StartFire","A_Tracer","A_TroopAttack","A_VileAttack","A_VileChase","A_VileStart","A_VileTarget","A_WeaponReady","A_XScream"],Je=[{ammo:4,upState:4,downState:3,readyState:2,atkState:5,flashState:0},{ammo:0,upState:12,downState:11,readyState:10,atkState:13,flashState:17},{ammo:1,upState:20,downState:19,readyState:18,atkState:21,flashState:30},{ammo:0,upState:51,downState:50,readyState:49,atkState:52,flashState:55},{ammo:3,upState:59,downState:58,readyState:57,atkState:60,flashState:63},{ammo:2,upState:76,downState:75,readyState:74,atkState:77,flashState:79},{ammo:2,upState:83,downState:82,readyState:81,atkState:84,flashState:88},{ammo:4,upState:70,downState:69,readyState:67,atkState:71,flashState:0},{ammo:1,upState:34,downState:33,readyState:32,atkState:35,flashState:47}],re={wp_fist:0,wp_pistol:1,wp_shotgun:2,wp_chaingun:3,wp_missile:4,wp_plasma:5,wp_bfg:6,wp_chainsaw:7,wp_supershotgun:8,wp_nochange:9},ct={am_clip:0,am_shell:1,am_cell:2,am_misl:3,am_noammo:4},Br=[200,50,300,50],Os=[10,4,20,1];function S6(e){return e===408||e===425||e===429||e>=500&&e<=504}function g6(e,t=Date.now()){if(e==null)return null;let r=e.trim();if(!r)return null;if(/^\d+$/.test(r)){let o=Number(r)*1e3;return o>0?o:null}let n=Date.parse(r);if(!Number.isFinite(n))return null;let a=n-t;return a>0?a:null}var Us=class{maxInFlight;tripThreshold;now;sleep;random;inFlightCount=0;waiters=[];cooldownUntil=0;trippedUntil=0;tripStatus=0;consecutiveFailures=0;constructor(t={}){this.maxInFlight=Math.max(1,Math.floor(t.maxInFlight??6)),this.tripThreshold=Math.max(1,Math.floor(t.tripThreshold??12)),this.now=t.now??(()=>Date.now()),this.sleep=t.sleep??(r=>new Promise(n=>setTimeout(n,r))),this.random=t.random??Math.random}get inFlight(){return this.inFlightCount}get cooldownRemainingMs(){return Math.max(0,this.cooldownUntil-this.now())}get trippedRemainingMs(){return Math.max(0,this.trippedUntil-this.now())}get rateLimited(){return this.trippedRemainingMs>0&&this.tripStatus===429}cooldown(t){t>0&&(this.cooldownUntil=Math.max(this.cooldownUntil,this.now()+t))}trip(t,r){if(!(t>0))return;let n=this.now()+Math.min(t,12e4);n>=this.trippedUntil&&(this.trippedUntil=n,this.tripStatus=r),this.consecutiveFailures=0}reset(){this.trippedUntil=0,this.tripStatus=0,this.consecutiveFailures=0}noteFailure(t){return this.consecutiveFailures++,this.consecutiveFailures>=this.tripThreshold?(this.trip(1e4,t),this.tripThreshold):this.consecutiveFailures}noteSuccess(){this.consecutiveFailures=0}trippedResponse(){let t=this.tripStatus||429;return new Response(null,{status:t,statusText:`asset fetch paused ${Math.ceil(this.trippedRemainingMs/1e3)}s (breaker open)`})}backoffDelay(t,r,n={}){let a=n.baseDelayMs??400,o=n.maxDelayMs??8e3,i=a*2**Math.max(0,t)*(.5+this.random());return Math.min(o,Math.max(i,r??0))}async acquire(){for(;;){let t=this.cooldownUntil-this.now();if(t>0){await this.sleep(t);continue}if(this.inFlightCount<this.maxInFlight){this.inFlightCount++;return}await new Promise(r=>this.waiters.push(r))}}release(){this.inFlightCount=Math.max(0,this.inFlightCount-1);let t=this.waiters.shift();t&&t()}},qn=new Us;async function Wr(e,t,r=qn,n={}){let a=Math.max(1,Math.floor(n.maxAttempts??4)),o=n.maxDelayMs??8e3,i=null;for(let s=0;s<a;s++){if(r.trippedRemainingMs>0)return r.trippedResponse();await r.acquire();let l=null;try{l=await e(t,n.signal?{signal:n.signal}:void 0)}catch(f){if(n.signal?.aborted)throw f;l=null}finally{r.release()}if(l&&l.ok)return r.noteSuccess(),l;if(l&&!S6(l.status))return l;i=l;let c=l?g6(l.headers.get("retry-after"),r.now()):null;if(l&&l.status===429){if(c!==null&&c<=o&&s<a-1){r.cooldown(c);continue}return r.trip(c??2e4,429),l}if(r.noteFailure(l?.status??0),s===a-1)break;r.cooldown(r.backoffDelay(s,c,n))}return i}var x6="DTXB",b6=1,Gs=12,_6="bundles",v6=2;function y6(e){return`${_6}/${e}.bin`}var Hs=class{constructor(t,r){this.files=t;this.payload=r}get fileCount(){return this.files.size}get payloadBytes(){return this.payload.byteLength}has(t){return this.files.has(t)}bytes(t){let r=this.files.get(t);return r?this.payload.subarray(r.offset,r.offset+r.length):null}blob(t,r="image/webp"){let n=this.bytes(t);return n?new Blob([n],{type:r}):null}};function A6(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<Gs||String.fromCharCode(t[0],t[1],t[2],t[3])!==x6)return null;let n=new DataView(t.buffer,t.byteOffset,t.byteLength);if(n.getUint32(4,!0)!==b6)return null;let a=n.getUint32(8,!0),o=Gs+a;if(a===0||o>t.byteLength)return null;let i;try{i=JSON.parse(new TextDecoder().decode(t.subarray(Gs,o)))}catch{return null}if(!i||typeof i!="object")return null;let s=i.files;if(!s||typeof s!="object")return null;let l=t.subarray(o),c=new Map;for(let[f,d]of Object.entries(s)){if(!Array.isArray(d)||d.length!==2)continue;let[p,m]=d;typeof p!="number"||typeof m!="number"||!Number.isInteger(p)||!Number.isInteger(m)||p<0||m<=0||p+m>l.byteLength||c.set(f,{offset:p,length:m})}return new Hs(c,l)}async function T6(e,t,r){try{let n=await Wr(e,t,r);if(!n)return{kind:"unavailable",status:null};if(!n.ok)return n.status===404||n.status===410?{kind:"missing"}:{kind:"unavailable",status:n.status};let a=A6(await n.arrayBuffer());return a?{kind:"ok",bundle:a}:{kind:"missing"}}catch{return{kind:"unavailable",status:null}}}var ma=class{constructor(t,r=(...o)=>globalThis.fetch(...o),n=qn,a="texture-bundle"){this.resolveUrl=t;this.fetchImpl=r;this.gate=n;this.label=a}bundles=new Map;failures=new Map;warned=new Set;load(t){let r=this.bundles.get(t);if(!r){let n=y6(t);r=T6(this.fetchImpl,this.resolveUrl(n),this.gate).then(a=>{if(a.kind==="ok")return a.bundle;if(a.kind==="unavailable"){let o=a.status===429?0:(this.failures.get(t)??0)+1;this.failures.set(t,o),o<v6&&this.bundles.get(t)===r&&this.bundles.delete(t)}return this.warned.has(t)||(this.warned.add(t),console.warn(`[${this.label}] bundle ${n} ${a.kind}; fetching ${t} tiles individually`)),null}),this.bundles.set(t,r)}return r}async loadAll(t){let r=new Map;return await Promise.all([...new Set(t)].map(async n=>{r.set(n,await this.load(n))})),r}};var da=2048,Bs=8,co=4,P6=8,Dn=8,c7=Dn*4,E6=1,L6=2,mi="./texture/upscaled/manifest.json",M6=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(webp|png)$/;function R6(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.scale!="number"||!Number.isFinite(t.scale)||t.scale<=0||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let r=t.categories,n={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=r[a];if(!o||typeof o!="object")return null;let i=n[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.file!="string"||!M6.test(c.file)||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>da-2*Bs||c.height>da-2*Bs||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={file:c.file,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,masked:!!c.masked,tiling:!!c.tiling,leftOffset:typeof c.leftOffset=="number"?c.leftOffset:void 0,topOffset:typeof c.topOffset=="number"?c.topOffset:void 0})}}return{version:1,scale:t.scale,format:t.format,basePath:t.basePath,categories:n}}var Ac=(e,t)=>Math.ceil(e/t)*t;function Ws(e,t,r=da,n=Bs,a=P6){let o=new Float32Array(Math.max(1,e)*Dn);for(let m=0;m<Math.max(1,e);m++)o[m*Dn+4]=-1;let i=t.filter(m=>m.width>0&&m.height>0&&m.width+2*n<=r&&m.height+2*n<=r).slice().sort((m,S)=>S.height-m.height||S.width-m.width||m.layer-S.layer),s=[],l=0,c=0,f=0,d=0;for(let m of i){let S=Ac(m.width+2*n,a),x=Ac(m.height+2*n,a);c+S>r&&(c=0,f+=d,d=0),f+x>r&&(l++,c=0,f=0,d=0);let g=c+n,u=f+n;if(s.push({...m,page:l,x:g,y:u}),m.layer>=0&&m.layer<e){let h=m.layer*Dn;o[h+0]=g/r,o[h+1]=u/r,o[h+2]=m.width/r,o[h+3]=m.height/r,o[h+4]=l,o[h+5]=(m.tiling?E6:0)|(m.masked?L6:0),o[h+6]=m.width,o[h+7]=m.height}c+=S,x>d&&(d=x)}let p=s.length>0?l+1:1;return{pageSize:r,gutter:n,pageCount:p,placements:s,infoData:o}}function sn(e){let t=new Float32Array(Math.max(1,e)*Dn);for(let r=0;r<Math.max(1,e);r++)t[r*Dn+4]=-1;return t}function w6(e,t,r,n,a,o,i,s,l){e.drawImage(t,0,0,t.width,t.height,r,n,a,o);let c=s?Math.max(0,t.width-i):0,f=s?Math.min(i,t.width):1,d=s?0:t.width-1,p=s?Math.min(i,t.width):1,m=l?Math.max(0,t.height-i):0,S=l?Math.min(i,t.height):1,x=l?0:t.height-1,g=l?Math.min(i,t.height):1;e.drawImage(t,c,0,f,t.height,r-i,n,i,o),e.drawImage(t,d,0,p,t.height,r+a,n,i,o),e.drawImage(t,0,m,t.width,S,r,n-i,a,i),e.drawImage(t,0,x,t.width,g,r,n+o,a,i),e.drawImage(t,c,m,f,S,r-i,n-i,i,i),e.drawImage(t,d,m,p,S,r+a,n-i,i,i),e.drawImage(t,c,x,f,g,r-i,n+o,i,i),e.drawImage(t,d,x,p,g,r+a,n+o,i,i)}function Tc(e,t,r=co,n){let a=[],o=[];for(let i=0;i<e.pageCount;i++){let s=document.createElement("canvas");s.width=e.pageSize,s.height=e.pageSize;let l=s.getContext("2d");l.imageSmoothingEnabled=!1,n?(l.fillStyle=n,l.fillRect(0,0,e.pageSize,e.pageSize)):l.clearRect(0,0,e.pageSize,e.pageSize),a.push(s),o.push(l)}for(let i of e.placements){let s=t.get(i.layer);if(!s)continue;let l=i.tiling||!!i.skyWrapX,c=i.tiling&&!i.skyWrapX;w6(o[i.page],s,i.x,i.y,i.width,i.height,e.gutter,l,c)}return a.map(i=>{let s=[i],l=i;for(let c=1;c<r;c++){let f=Math.max(1,e.pageSize>>c),d=document.createElement("canvas");d.width=f,d.height=f;let p=d.getContext("2d");p.imageSmoothingEnabled=!0,p.imageSmoothingQuality="high",p.drawImage(l,0,0,l.width,l.height,0,0,f,f),s.push(d),l=d}return{levels:s}})}async function Zs(e,t,r){let n=await Wr(e,t,r);return n?n.ok?{kind:"ok",blob:await n.blob()}:n.status===404||n.status===410?{kind:"missing"}:{kind:"unavailable",status:n.status}:{kind:"unavailable",status:null}}var fi=class{constructor(t=mi,r=(...a)=>globalThis.fetch(...a),n=qn){this.manifestUrl=t;this.fetchImpl=r;this.gate=n;this.bundles=new ma(a=>this.resolveAssetUrl(a),r,n,"upscaled")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let n=await Wr(this.fetchImpl,this.manifestUrl,this.gate);if(!n||!n.ok)return null;let a=await n.json(),o=R6(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let r=await t;return!r&&this.manifestPromise===t&&(this.manifestPromise=null),r}resolveAssetUrl(t){let r=this.manifestUrl.lastIndexOf("/");return(r>=0?this.manifestUrl.slice(0,r+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadBitmap(t,r,n){let a=this.manifestData;if(!a)return Promise.resolve(null);let o=r.toUpperCase(),i=a.categories[t]?.[o];if(!i)return Promise.resolve(null);let s=`${t}/${o}`,l=this.bitmapCache.get(s);return l||(l=(async()=>{try{let f=(n===void 0?await this.loadBundle(t):n)?.blob(i.file)??null;if(!f){let d=await Zs(this.fetchImpl,this.resolveAssetUrl(i.file),this.gate);if(d.kind==="unavailable")return this.bitmapCache.delete(s),null;if(d.kind==="missing")return null;f=d.blob}return await createImageBitmap(f)}catch{return this.bitmapCache.delete(s),null}})(),this.bitmapCache.set(s,l)),l}async loadAndPack(t,r,n=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let S of r)a.categories[S.category]?.[S.name.toUpperCase()]&&o.add(S.category);let i=await this.bundles.loadAll(o),s=new Map,l=[],c=0,f=async()=>{for(;c<r.length;){let S=r[c++],x=S.name.toUpperCase(),g=a.categories[S.category]?.[x];if(!g)continue;let u=await this.loadBitmap(S.category,x,i.get(S.category)??null);u&&(s.set(S.layer,u),l.push({layer:S.layer,width:u.width,height:u.height,tiling:g.tiling,masked:g.masked,skyWrapX:S.skyWrapX}))}},d=[],p=Math.min(n,Math.max(1,r.length));for(let S=0;S<p;S++)d.push(f());return await Promise.all(d),{layout:Ws(t,l),bitmaps:s,loadedCount:l.length}}};var br=`
vec3 applyDoomPaletteTint(vec3 c, int palRow) {
  if (palRow == 0) return c;
  if (palRow <= 8) return mix(c, vec3(1.0, 0.0, 0.0), float(palRow) / 9.0);
  if (palRow <= 12) return mix(c, vec3(0.843, 0.725, 0.271), float(palRow - 8) / 8.0);
  if (palRow == 13) return mix(c, vec3(0.0, 1.0, 0.0), 0.125);
  return c;
}

vec3 applyDoomShade(vec3 albedo, int row, int palRow) {
  vec3 c;
  if (row == 32) {
    float luma = dot(albedo, vec3(0.299, 0.587, 0.114));
    c = vec3(1.0 - luma);
  } else {
    float shade = clamp(1.0 - float(row) / 32.0, 0.02, 1.0);
    c = albedo * shade;
  }
  return applyDoomPaletteTint(c, palRow);
}
`;var uo="./texture/pbr/original/manifest.json",Pc="./texture/pbr/upscaled/manifest.json",kt=24,fo=4,Vs=8,Ys=16,S7=32+kt*16*2,zs=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(nrm|orm|emi)\.(webp|png)$/;function C6(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.source!="string"||!t.source||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let r=t.categories,n={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=r[a];if(!o||typeof o!="object")return null;let i=n[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.normal!="string"||!zs.test(c.normal)||typeof c.orm!="string"||!zs.test(c.orm)||c.emissive!==void 0&&(typeof c.emissive!="string"||!zs.test(c.emissive))||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>da-16||c.height>da-16||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={normal:c.normal,orm:c.orm,emissive:typeof c.emissive=="string"?c.emissive:void 0,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,tiling:!!c.tiling,masked:!!c.masked})}}return{version:1,source:t.source,format:t.format,basePath:t.basePath,categories:n}}var di=class{constructor(t=uo,r=(...a)=>globalThis.fetch(...a),n=qn){this.manifestUrl=t;this.fetchImpl=r;this.gate=n;this.bundles=new ma(a=>this.resolveAssetUrl(a),r,n,"pbr")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let n=await Wr(this.fetchImpl,this.manifestUrl,this.gate);if(!n||!n.ok)return null;let a=await n.json(),o=C6(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let r=await t;return!r&&this.manifestPromise===t&&(this.manifestPromise=null),r}resolveAssetUrl(t){let r=this.manifestUrl.lastIndexOf("/");return(r>=0?this.manifestUrl.slice(0,r+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadFileBitmap(t,r,n){let a=this.bitmapCache.get(t);return a||(a=(async()=>{try{let i=(n===void 0?await this.loadBundle(r):n)?.blob(t)??null;if(!i){let s=await Zs(this.fetchImpl,this.resolveAssetUrl(t),this.gate);if(s.kind==="unavailable")return this.bitmapCache.delete(t),null;if(s.kind==="missing")return null;i=s.blob}return await createImageBitmap(i)}catch{return this.bitmapCache.delete(t),null}})(),this.bitmapCache.set(t,a)),a}async loadAndPack(t,r,n=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let _ of r)a.categories[_.category]?.[_.name.toUpperCase()]&&o.add(_.category);let i=await this.bundles.loadAll(o),s=new Map,l=new Map,c=new Map,f=[],d=new Set,p=new Set,m=new Set,S=0,x=async()=>{for(;S<r.length;){let _=r[S++],v=_.name.toUpperCase(),F=a.categories[_.category]?.[v];if(!F)continue;let H=i.get(_.category)??null,[te,O,y]=await Promise.all([this.loadFileBitmap(F.normal,_.category,H),this.loadFileBitmap(F.orm,_.category,H),F.emissive?this.loadFileBitmap(F.emissive,_.category,H):Promise.resolve(null)]);!te||!O||(s.set(_.layer,te),l.set(_.layer,O),y&&(c.set(_.layer,y),d.add(_.layer)),_.hudShade&&p.add(_.layer),_.liquid&&m.add(_.layer),f.push({layer:_.layer,width:te.width,height:te.height,tiling:F.tiling,masked:F.masked,skyWrapX:_.skyWrapX}))}},g=[],u=Math.min(n,Math.max(1,r.length));for(let _=0;_<u;_++)g.push(x());await Promise.all(g);let h=Ws(t,f);for(let _ of d)_>=0&&_<t&&(h.infoData[_*Dn+5]|=fo);for(let _ of p)_>=0&&_<t&&(h.infoData[_*Dn+5]|=Vs);for(let _ of m)_>=0&&_<t&&(h.infoData[_*Dn+5]|=Ys);return{layout:h,normalBitmaps:s,ormBitmaps:l,emissiveBitmaps:c,loadedCount:f.length,emissiveCount:d.size}}},N6=`
const PBR_PI : f32 = 3.14159265;
const PBR_INV_PI : f32 = 0.31830989;
const MAX_PBR_LIGHTS : u32 = ${kt}u;
const PBR_FLAG_EMISSIVE : u32 = ${fo}u;
const PBR_FLAG_LIQUID : u32 = ${Ys}u;

struct PbrUniforms {
  camPos      : vec4f, // xyz = camera world pos
  params      : vec4f, // x = lightCount, y = timeSec, z = mode, w = unused
  lightPosRad : array<vec4f, ${kt}>, // xyz = world pos, w = 1 / (radius * radius)
  lightColInt : array<vec4f, ${kt}>, // rgb = linear color, w = intensity
};

// Fast pow-free sRGB <-> linear conversions (matches gamma 2.2 within <0.004 / <0.002).
fn pbrToLinear(c : vec3f) -> vec3f {
  let x = max(c, vec3f(0.0));
  return x * x * (0.24 * x + vec3f(0.76));
}

fn pbrToSrgb(c : vec3f) -> vec3f {
  let x = max(c, vec3f(0.0));
  let s1 = sqrt(x);
  let s2 = sqrt(s1);
  return max(vec3f(0.0), 0.995 * s1 + 0.075 * s2 - 0.07 * x);
}

fn pbrDistributionGGX(NdotH : f32, roughness : f32) -> f32 {
  let a = roughness * roughness;
  let a2 = a * a;
  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(PBR_PI * denom * denom, 0.0001);
}

fn pbrGeometrySchlickGGX(NdotV : f32, roughness : f32) -> f32 {
  let r = roughness + 1.0;
  let k = (r * r) * 0.125;
  return NdotV / max(NdotV * (1.0 - k) + k, 0.0001);
}

fn pbrGeometrySmith(NdotV : f32, NdotL : f32, roughness : f32) -> f32 {
  return pbrGeometrySchlickGGX(NdotV, roughness) * pbrGeometrySchlickGGX(NdotL, roughness);
}

fn pbrFresnelSchlick(cosTheta : f32, F0 : vec3f) -> vec3f {
  let m = clamp(1.0 - cosTheta, 0.0, 1.0);
  let m2 = m * m;
  return F0 + (vec3f(1.0) - F0) * (m2 * m2 * m);
}

fn pbrFresnelSchlickRoughness(cosTheta : f32, F0 : vec3f, roughness : f32) -> vec3f {
  let m = clamp(1.0 - cosTheta, 0.0, 1.0);
  let m2 = m * m;
  return F0 + (max(vec3f(1.0 - roughness), F0) - F0) * (m2 * m2 * m);
}

// Analytical 2.5D tangent-space normal perturbation for DOOM geometry:
//   - Flats (floors/ceilings) are strictly horizontal: T=(1,0,0), B=(0,0,1), N=(0,\xB11,0)
//   - Walls are strictly vertical: B=(0,-1,0), N=(nx,0,nz), T=(nz,0,-nx)
// Eliminates per-pixel 2x2 UV-derivative matrix inversion and Gram-Schmidt.
fn perturbNormalDoom25D(
  isFlat : bool,
  NgeoIn : vec3f,
  V : vec3f,
  nSample : vec3f,
) -> vec3f {
  let nMap = nSample * 2.0 - vec3f(1.0);
  let nz = max(nMap.z, 0.05);
  if (isFlat) {
    let sgn = select(-1.0, 1.0, V.y >= 0.0);
    return normalize(vec3f(nMap.x, sgn * nz, nMap.y));
  }
  var Ng = vec2f(NgeoIn.x, NgeoIn.z);
  let nLen2 = dot(Ng, Ng);
  if (nLen2 < 1e-8) { return vec3f(0.0, 1.0, 0.0); }
  Ng = Ng * inverseSqrt(nLen2);
  if (Ng.x * V.x + Ng.y * V.z < 0.0) { Ng = -Ng; }
  return normalize(vec3f(Ng.y * nMap.x + Ng.x * nz, -nMap.y, -Ng.x * nMap.x + Ng.y * nz));
}

fn perturbNormalSprite(camRight : vec3f, V : vec3f, mirror : u32, nSample : vec3f) -> vec3f {
  let rLen = max(length(camRight), 1e-5);
  let rightDir = camRight / rLen;
  var N = vec3f(rightDir.z, 0.0, -rightDir.x); // cross(rightDir, (0,1,0)) for horizontal camRight
  if (dot(N, V) < 0.0) { N = -N; }
  let T = select(rightDir, -rightDir, mirror != 0u);
  let nMap = nSample * 2.0 - vec3f(1.0);
  return normalize(T * nMap.x + vec3f(0.0, -nMap.y, 0.0) + N * max(nMap.z, 0.05));
}

// Procedural hemisphere + ceiling-strip / horizon environment IBL (pow-free Schlick lobe).
fn evalPbrEnv(dir : vec3f, roughness : f32) -> vec3f {
  let y = dir.y;
  var sky = mix(vec3f(0.32, 0.28, 0.24), vec3f(0.62, 0.66, 0.74), smoothstep(0.0, 0.75, y));
  sky = mix(sky, vec3f(0.08, 0.07, 0.06), smoothstep(0.0, 0.65, -y));
  let d1 = max(dot(dir, vec3f(0.5467, 0.7754, 0.3181)), 0.0);
  let d2 = max(dot(dir, vec3f(-0.6203, 0.6403, -0.4502)), 0.0);
  let e1 = mix(20.0, 2.5, roughness);
  let e2 = mix(16.0, 2.5, roughness);
  let band1 = d1 / max(e1 - e1 * d1 + d1, 1e-4);
  let band2 = d2 / max(e2 - e2 * d2 + d2, 1e-4);
  return sky + vec3f(0.85, 0.78, 0.66) * (band1 * 0.55) + vec3f(0.45, 0.62, 0.85) * (band2 * 0.38);
}

fn evalCookTorranceLight(
  N : vec3f,
  V : vec3f,
  L : vec3f,
  radiance : vec3f,
  albedoLin : vec3f,
  metallic : f32,
  roughness : f32,
  F0 : vec3f,
) -> vec3f {
  let NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) { return vec3f(0.0); }
  let NdotV = max(dot(N, V), 0.04);
  let H = normalize(V + L);
  let NdotH = max(dot(N, H), 0.0);
  let HdotV = max(dot(H, V), 0.0);

  let NDF = pbrDistributionGGX(NdotH, roughness);
  let r = roughness + 1.0;
  let k = (r * r) * 0.125;
  let omk = 1.0 - k;
  let vis = 0.25 / max((NdotV * omk + k) * (NdotL * omk + k), 0.00025);
  let F = pbrFresnelSchlick(HdotV, F0);

  let spec = (NDF * vis) * F;
  let kD = (vec3f(1.0) - F) * (1.0 - metallic);
  return (kD * albedoLin * PBR_INV_PI + spec) * radiance * NdotL;
}

fn shadeDoomPbr(
  albedoSrgb : vec3f,
  N : vec3f,
  worldPos : vec3f,
  orm : vec3f,
  emissiveSrgb : vec3f,
  row : i32,
  palRow : u32,
  isFullbright : bool,
) -> vec3f {
  if (row == 32) {
    let luma = dot(albedoSrgb, vec3f(0.299, 0.587, 0.114));
    return applyDoomPaletteTint(vec3f(1.0 - luma), palRow);
  }

  let albedoLin = pbrToLinear(albedoSrgb);
  let ao = clamp(orm.r, 0.15, 1.0);
  let roughness = clamp(orm.g, 0.06, 0.96);
  let metallic = clamp(orm.b, 0.0, 0.96);
  let V = normalize(pbr.camPos.xyz - worldPos);
  let NdotV = max(dot(N, V), 0.05);
  let F0 = mix(vec3f(0.04), albedoLin, metallic);
  let oneMinusF0 = vec3f(1.0) - F0;
  let oneMinusMetallic = 1.0 - metallic;

  // Faithful DOOM sector luminance & distance falloff (pow-free gamma 2.15 fit)
  let doomShade = select(clamp(1.0 - f32(row) * (1.0 / 32.0), 0.02, 1.0), 1.0, isFullbright);
  let sectorLin = doomShade * doomShade * (0.188 * doomShade + 0.812);
  let secAo = sectorLin * ao;

  // Precompute pixel-invariant GGX terms once for key + all dynamic lights.
  let a = roughness * roughness;
  let a2 = a * a;
  let a2m1 = a2 - 1.0;
  let a2OverPi = a2 * PBR_INV_PI;
  let rK = roughness + 1.0;
  let k = (rK * rK) * 0.125;
  let omk = 1.0 - k;
  let gV = max(NdotV * omk + k, 0.0001);
  let specScale = a2OverPi * (0.25 / gV);
  let diffBase = albedoLin * (oneMinusMetallic * PBR_INV_PI);

  // Ambient + procedural IBL reflection
  let F_ibl = pbrFresnelSchlickRoughness(NdotV, F0, roughness);
  let kD_ibl = (vec3f(1.0) - F_ibl) * oneMinusMetallic;
  let hemi = mix(vec3f(0.54, 0.50, 0.48), vec3f(1.05, 1.02, 0.98), N.y * 0.5 + 0.5);
  let R = reflect(-V, N);
  let envSample = evalPbrEnv(R, roughness);
  let envStrength = mix(0.28, 1.15, metallic) * (1.0 - 0.58 * roughness);
  let ambient = (kD_ibl * albedoLin * hemi * 0.52 + F_ibl * envSample * envStrength) * secAo;

  // Overhead sector key light + opposing fill (pre-normalized directions)
  var Lo = vec3f(0.0);
  let keyDir = vec3f(0.3607, 0.8417, 0.4008);
  let keyNdotL = max(dot(N, keyDir), 0.0);
  if (keyNdotL > 0.0) {
    let Hk = normalize(V + keyDir);
    let NdotHk = max(dot(N, Hk), 0.0);
    let HdotVk = max(dot(Hk, V), 0.0);
    let denomK = NdotHk * NdotHk * a2m1 + 1.0;
    let specK = specScale / max(denomK * denomK * (keyNdotL * omk + k), 0.00001);
    let mk = 1.0 - HdotVk;
    let mk2 = mk * mk;
    let Fk = F0 + oneMinusF0 * (mk2 * mk2 * mk);
    Lo += (diffBase + Fk * (vec3f(specK) - diffBase)) * (vec3f(1.08, 1.04, 0.98) * (secAo * keyNdotL));
  }

  let bounceNdotL = max(dot(N, vec3f(-0.4253, -0.5873, -0.6886)), 0.0);
  Lo += diffBase * vec3f(0.28, 0.30, 0.34) * (secAo * bounceNdotL);

  // Frustum- & REJECT-culled dynamic point lights with squared-distance & backface early-out
  let lightCount = min(u32(pbr.params.x + 0.5), MAX_PBR_LIGHTS);
  for (var i = 0u; i < lightCount; i++) {
    let lp = pbr.lightPosRad[i];
    let delta = lp.xyz - worldPos;
    let dist2 = dot(delta, delta);
    let invR2 = lp.w;
    if (dist2 * invR2 < 1.0) {
      let ndlRaw = dot(N, delta);
      if (ndlRaw > 0.0) {
        let lc = pbr.lightColInt[i];
        let invDist = inverseSqrt(max(dist2, 1.0));
        let L = delta * invDist;
        let NdotL = ndlRaw * invDist;
        let d2Clamp = max(dist2, 1024.0);
        let win = max(1.0 - d2Clamp * invR2, 0.0);
        let atten = (win * win) / (1.0 + d2Clamp * 0.00020);
        let H = normalize(V + L);
        let NdotH = max(dot(N, H), 0.0);
        let HdotV = max(dot(H, V), 0.0);
        let denom = NdotH * NdotH * a2m1 + 1.0;
        let spec = specScale / max(denom * denom * (NdotL * omk + k), 0.00001);
        let m = 1.0 - HdotV;
        let m2 = m * m;
        let F = F0 + oneMinusF0 * (m2 * m2 * m);
        Lo += (diffBase + F * (vec3f(spec) - diffBase)) * (lc.rgb * (lc.w * atten * NdotL));
      }
    }
  }

  let emiLin = pbrToLinear(emissiveSrgb) * select(1.15, 1.55, isFullbright);
  let hdr = ambient + Lo + emiLin;
  let mapped = hdr / (vec3f(1.0) + hdr * 0.18);
  let srgb = clamp(pbrToSrgb(mapped), vec3f(0.0), vec3f(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}
`,I6=`
// Trig-free 2D value-noise hash (Dave Hoskins) for fast single-pass liquid PBR.
fn pbrLiquidHash21(p : vec2f) -> f32 {
  var p3 = fract(vec3f(p.x, p.y, p.x) * 0.1031);
  p3 += dot(p3, vec3f(p3.y, p3.z, p3.x) + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

fn pbrLiquidValueNoise(p : vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (vec2f(3.0) - 2.0 * f);
  let a = pbrLiquidHash21(i);
  let b = pbrLiquidHash21(i + vec2f(1.0, 0.0));
  let c = pbrLiquidHash21(i + vec2f(0.0, 1.0));
  let d = pbrLiquidHash21(i + vec2f(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

fn pbrLiquidNz(world : vec2f, invScale : f32, vel : vec2f, t : f32) -> f32 {
  return pbrLiquidValueNoise((world + vel * t) * invScale);
}

fn pbrLiquidSwell(p : vec2f, t : f32) -> f32 {
  return pbrLiquidNz(p, 1.0 / 70.0, vec2f(3.0, 1.7), t);
}

fn pbrLiquidSkin(p : vec2f, t : f32) -> f32 {
  return pbrLiquidSwell(p, t) * 0.55
       + pbrLiquidNz(p, 1.0 / 24.0, vec2f(-2.2, 2.8), t) * 0.30
       + pbrLiquidNz(p, 1.0 /  8.0, vec2f( 1.4, -1.9), t) * 0.15;
}

// Standalone single-pass liquid realtime PBR (world-space ripples, Beer-Lambert
// scattering, Fresnel reflections) when no post-process G-buffer liquid pass runs.
fn shadeDoomLiquidPbr(
  albedoSrgb : vec3f,
  worldPos : vec3f,
  viewDepth : f32,
  row : i32,
  palRow : u32,
) -> vec3f {
  if (row == 32) {
    let luma = dot(albedoSrgb, vec3f(0.299, 0.587, 0.114));
    return applyDoomPaletteTint(vec3f(1.0 - luma), palRow);
  }
  let viewDir = normalize(worldPos - pbr.camPos.xyz);
  let t = pbr.params.y;
  let fp = max(viewDepth * 0.0014, 0.05);
  let e = max(2.0, fp * 1.6);
  let s = pbrLiquidSwell(worldPos.xz, t);
  let h = s * 0.55
        + pbrLiquidNz(worldPos.xz, 1.0 / 24.0, vec2f(-2.2, 2.8), t) * 0.30
        + pbrLiquidNz(worldPos.xz, 1.0 /  8.0, vec2f( 1.4, -1.9), t) * 0.15;
  let gx = (h - pbrLiquidSkin(worldPos.xz + vec2f(e, 0.0), t)) / e;
  let gz = (h - pbrLiquidSkin(worldPos.xz + vec2f(0.0, e), t)) / e;
  let RELIEF = 11.0;
  let N = normalize(vec3f(gx * RELIEF, 1.0, gz * RELIEF));

  let eL = max(6.0, fp * 3.0);
  let sgx = (s - pbrLiquidSwell(worldPos.xz + vec2f(eL, 0.0), t)) / eL;
  let sgz = (s - pbrLiquidSwell(worldPos.xz + vec2f(0.0, eL), t)) / eL;
  let Nlo = normalize(vec3f(sgx * RELIEF, 1.0, sgz * RELIEF));

  let R = refract(viewDir, Nlo, 1.0 / 1.33);
  let murk = pbrLiquidNz(worldPos.xz + R.xz * 12.0, 1.0 / 120.0, vec2f(1.1, -0.9), t);
  let body = pbrLiquidNz(worldPos.xz + R.xz * 30.0, 1.0 / 300.0, vec2f(-0.5, 0.4), t);
  let thick = 0.30 + 1.70 * (body * 0.62 + murk * 0.38);

  let isGreen = albedoSrgb.g > albedoSrgb.r * 1.15 && albedoSrgb.g > albedoSrgb.b * 1.15;
  let tint = albedoSrgb / max(max(albedoSrgb.r, max(albedoSrgb.g, albedoSrgb.b)), 0.08);
  let absorb = select(vec3f(4.2) - tint * 3.1, vec3f(3.4, 0.95, 4.2), isGreen);
  let deepCol = select(tint * 0.06, vec3f(0.020, 0.055, 0.016), isGreen);
  let scatter = select(tint * 0.95, vec3f(0.42, 0.95, 0.24), isGreen);
  let trans = exp(-absorb * thick * 1.5);

  let sun = vec3f(0.458, 0.814, 0.356);
  let wrap = clamp(dot(N, sun) * 0.5 + 0.5, 0.0, 1.0);
  let fwd0 = clamp(dot(viewDir, -sun) * 0.5 + 0.5, 0.0, 1.0);
  let fwd2 = fwd0 * fwd0;
  let fwd = fwd2 * fwd2;
  let sectorShade = mix(0.45, 1.0, clamp(1.0 - f32(row) * (1.0 / 32.0), 0.02, 1.0));
  var col = (deepCol + trans * (wrap * 0.60 + fwd * 0.80) * scatter) * sectorShade;
  let murkCol = select(tint * 0.14, vec3f(0.06, 0.15, 0.035), isGreen);
  col += murkCol * murk * max(trans.g, max(trans.r, trans.b));

  let H = normalize(sun - viewDir);
  let ndh = max(dot(N, H), 0.0);
  let ndh2 = ndh * ndh; let ndh4 = ndh2 * ndh2; let ndh8 = ndh4 * ndh4; let ndh16 = ndh8 * ndh8;
  let spec = ndh16 * ndh16 * ndh8 * ndh4 * ndh;
  let mf = 1.0 - max(dot(N, -viewDir), 0.0);
  let mf2 = mf * mf;
  let fres = mf2 * mf2 * mf;
  let envSrgb = pbrToSrgb(evalPbrEnv(reflect(viewDir, N), 0.08));
  col = mix(col, envSrgb, clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3f(0.75, 0.95, 0.70) * spec * sectorShade;
  return applyDoomPaletteTint(clamp(col, vec3f(0.0), vec3f(1.0)), palRow);
}
`,k6=`
fn perturbNormalWorld(
  NgeoIn : vec3f,
  V : vec3f,
  dPdx : vec3f,
  dPdy : vec3f,
  duvdx : vec2f,
  duvdy : vec2f,
  nSample : vec3f,
) -> vec3f {
  var N = NgeoIn;
  let nLen2 = dot(N, N);
  if (nLen2 < 1e-8) { return vec3f(0.0, 1.0, 0.0); }
  N = N * inverseSqrt(nLen2);
  if (dot(N, V) < 0.0) { N = -N; }

  let nMap = nSample * 2.0 - vec3f(1.0);
  let det = duvdx.x * duvdy.y - duvdx.y * duvdy.x;
  if (abs(det) < 1e-9) { return N; }
  let invDet = 1.0 / det;
  var T = (dPdx * duvdy.y - dPdy * duvdx.y) * invDet;
  var B = (dPdy * duvdx.x - dPdx * duvdy.x) * invDet;
  T = T - N * dot(N, T);
  B = B - N * dot(N, B);
  let tLen2 = dot(T, T);
  let bLen2 = dot(B, B);
  if (tLen2 < 1e-8 || bLen2 < 1e-8) { return N; }
  T = T * inverseSqrt(tLen2);
  B = B * inverseSqrt(bLen2);
  return normalize(T * nMap.x + B * nMap.y + N * max(nMap.z, 0.05));
}
`,g7=`${N6}${k6}${I6}`,D6=`
const PBR_FLAG_EMISSIVE : u32 = ${fo}u;
const PBR_FLAG_HUD_SHADE : u32 = ${Vs}u;

fn shadeHudPbr(
  albedoSrgb : vec3f,
  nSample : vec3f,
  ormSample : vec3f,
  emiSample : vec3f,
  uv : vec2f,
  yawRad : f32,
  playerLight : f32,
  extraLight : f32,
  isWeapon : bool,
  palRow : u32,
) -> vec3f {
  let xAlb = max(albedoSrgb, vec3f(0.0));
  let albedoLin = xAlb * xAlb * (0.24 * xAlb + vec3f(0.76));
  let ao = clamp(ormSample.r, 0.2, 1.0);
  let roughness = clamp(ormSample.g, 0.08, 0.94);
  let metallic = clamp(ormSample.b, 0.0, 0.94);

  var nMap = nSample * 2.0 - vec3f(1.0);
  nMap.y = -nMap.y;
  let N = normalize(vec3f(nMap.xy, max(nMap.z, 0.10)));
  let V = normalize(vec3f((0.5 - uv.x) * 0.25, (uv.y - 0.5) * 0.20, 1.0));
  let NdotV = max(dot(N, V), 0.08);
  let F0 = mix(vec3f(0.04), albedoLin, metallic);

  // Rotating directional key light as the player turns + overhead bounce
  let keyDir = normalize(vec3f(sin(yawRad + 0.65) * 0.62, 0.68, 0.55 + 0.20 * cos(yawRad)));
  let H = normalize(V + keyDir);
  let NdotL = max(dot(N, keyDir), 0.0);
  let NdotH = max(dot(N, H), 0.0);
  let a = roughness * roughness;
  let a2 = a * a;
  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  let NDF = a2 / max(3.14159265 * denom * denom, 0.0001);
  let rK = roughness + 1.0;
  let k = (rK * rK) * 0.125;
  let omk = 1.0 - k;
  let vis = 0.25 / max((NdotV * omk + k) * (max(NdotL, 0.05) * omk + k), 0.0005);
  let mF = clamp(1.0 - max(dot(H, V), 0.0), 0.0, 1.0);
  let mF2 = mF * mF;
  let F = F0 + (vec3f(1.0) - F0) * (mF2 * mF2 * mF);
  let spec = (NDF * vis) * F;
  let kD = (vec3f(1.0) - F) * (1.0 - metallic);

  let sectorBase = select(0.76, clamp(playerLight, 0.24, 1.0), isWeapon);
  let sectorLin = sectorBase * sectorBase * (0.20 + 0.80 * sqrt(sectorBase));
  let flashBoost = clamp(extraLight, 0.0, 2.0) * select(0.28, 0.72, isWeapon);

  let R = reflect(-V, N);
  let dEnv = max(dot(R, keyDir), 0.0);
  let eEnv = mix(14.0, 2.0, roughness);
  let envBand = dEnv / max(eEnv - eEnv * dEnv + dEnv, 1e-4);
  let envCol = mix(vec3f(0.26, 0.25, 0.24), vec3f(0.75, 0.78, 0.85), R.y * 0.5 + 0.5) + vec3f(0.85, 0.80, 0.72) * (envBand * 0.55);
  let mIbl = clamp(1.0 - NdotV, 0.0, 1.0);
  let mIbl2 = mIbl * mIbl;
  let F_ibl = F0 + (max(vec3f(1.0 - roughness), F0) - F0) * (mIbl2 * mIbl2 * mIbl);

  let ambient = ((vec3f(1.0) - F_ibl) * (1.0 - metallic) * albedoLin * 0.62 + F_ibl * envCol * mix(0.25, 1.05, metallic) * (1.0 - 0.5 * roughness)) * sectorLin * ao;
  let keyTerm = (kD * albedoLin * 0.31830989 + spec) * vec3f(1.05, 1.02, 0.98) * (sectorLin + flashBoost * 0.45) * NdotL * ao;
  let flashTerm = (kD * albedoLin * 0.32 + F0 * 0.35) * vec3f(1.0, 0.68, 0.28) * flashBoost * max(dot(N, vec3f(0.0, 0.3522, 0.9359)), 0.0);
  let xEmi = max(emiSample, vec3f(0.0));
  let emiLin = xEmi * xEmi * (0.24 * xEmi + vec3f(0.76)) * 1.25;

  let hdr = ambient + keyTerm + flashTerm + emiLin;
  let mapped = max(hdr / (vec3f(1.0) + hdr * 0.16), vec3f(0.0));
  let s1 = sqrt(mapped);
  let s2 = sqrt(s1);
  let srgb = clamp(0.995 * s1 + 0.075 * s2 - 0.07 * mapped, vec3f(0.0), vec3f(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}
`,mo=`
const float PBR_PI = 3.14159265;
const float PBR_INV_PI = 0.31830989;
const int MAX_PBR_LIGHTS = ${kt};
const int PBR_FLAG_EMISSIVE = ${fo};
const int PBR_FLAG_LIQUID = ${Ys};

uniform vec3 u_pbrCamPos;
uniform vec4 u_pbrParams;
uniform vec4 u_pbrLightPosRad[${kt}];
uniform vec4 u_pbrLightColInt[${kt}];

vec3 pbrToLinear(vec3 c) {
  vec3 x = max(c, vec3(0.0));
  return x * x * (0.24 * x + vec3(0.76));
}

vec3 pbrToSrgb(vec3 c) {
  vec3 x = max(c, vec3(0.0));
  vec3 s1 = sqrt(x);
  vec3 s2 = sqrt(s1);
  return max(vec3(0.0), 0.995 * s1 + 0.075 * s2 - 0.07 * x);
}

float pbrDistributionGGX(float NdotH, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(PBR_PI * denom * denom, 0.0001);
}

float pbrGeometrySchlickGGX(float NdotV, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) * 0.125;
  return NdotV / max(NdotV * (1.0 - k) + k, 0.0001);
}

float pbrGeometrySmith(float NdotV, float NdotL, float roughness) {
  return pbrGeometrySchlickGGX(NdotV, roughness) * pbrGeometrySchlickGGX(NdotL, roughness);
}

vec3 pbrFresnelSchlick(float cosTheta, vec3 F0) {
  float m = clamp(1.0 - cosTheta, 0.0, 1.0);
  float m2 = m * m;
  return F0 + (vec3(1.0) - F0) * (m2 * m2 * m);
}

vec3 pbrFresnelSchlickRoughness(float cosTheta, vec3 F0, float roughness) {
  float m = clamp(1.0 - cosTheta, 0.0, 1.0);
  float m2 = m * m;
  return F0 + (max(vec3(1.0 - roughness), F0) - F0) * (m2 * m2 * m);
}

vec3 perturbNormalDoom25D(
  bool isFlat,
  vec3 NgeoIn,
  vec3 V,
  vec3 nSample
) {
  vec3 nMap = nSample * 2.0 - vec3(1.0);
  float nz = max(nMap.z, 0.05);
  if (isFlat) {
    float sgn = (V.y >= 0.0) ? 1.0 : -1.0;
    return normalize(vec3(nMap.x, sgn * nz, nMap.y));
  }
  vec2 Ng = vec2(NgeoIn.x, NgeoIn.z);
  float nLen2 = dot(Ng, Ng);
  if (nLen2 < 1e-8) return vec3(0.0, 1.0, 0.0);
  Ng = Ng * inversesqrt(nLen2);
  if (Ng.x * V.x + Ng.y * V.z < 0.0) Ng = -Ng;
  return normalize(vec3(Ng.y * nMap.x + Ng.x * nz, -nMap.y, -Ng.x * nMap.x + Ng.y * nz));
}

vec3 perturbNormalSprite(vec3 camRight, vec3 V, int mirror, vec3 nSample) {
  float rLen = max(length(camRight), 1e-5);
  vec3 rightDir = camRight / rLen;
  vec3 N = vec3(rightDir.z, 0.0, -rightDir.x);
  if (dot(N, V) < 0.0) N = -N;
  vec3 T = (mirror != 0) ? -rightDir : rightDir;
  vec3 nMap = nSample * 2.0 - vec3(1.0);
  return normalize(T * nMap.x + vec3(0.0, -nMap.y, 0.0) + N * max(nMap.z, 0.05));
}

vec3 evalPbrEnv(vec3 dir, float roughness) {
  float y = dir.y;
  vec3 sky = mix(vec3(0.32, 0.28, 0.24), vec3(0.62, 0.66, 0.74), smoothstep(0.0, 0.75, y));
  sky = mix(sky, vec3(0.08, 0.07, 0.06), smoothstep(0.0, 0.65, -y));
  float d1 = max(dot(dir, vec3(0.5467, 0.7754, 0.3181)), 0.0);
  float d2 = max(dot(dir, vec3(-0.6203, 0.6403, -0.4502)), 0.0);
  float e1 = mix(20.0, 2.5, roughness);
  float e2 = mix(16.0, 2.5, roughness);
  float band1 = d1 / max(e1 - e1 * d1 + d1, 1e-4);
  float band2 = d2 / max(e2 - e2 * d2 + d2, 1e-4);
  return sky + vec3(0.85, 0.78, 0.66) * (band1 * 0.55) + vec3(0.45, 0.62, 0.85) * (band2 * 0.38);
}

vec3 evalCookTorranceLight(
  vec3 N,
  vec3 V,
  vec3 L,
  vec3 radiance,
  vec3 albedoLin,
  float metallic,
  float roughness,
  vec3 F0
) {
  float NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) return vec3(0.0);
  float NdotV = max(dot(N, V), 0.04);
  vec3 H = normalize(V + L);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);

  float NDF = pbrDistributionGGX(NdotH, roughness);
  float r = roughness + 1.0;
  float k = (r * r) * 0.125;
  float omk = 1.0 - k;
  float vis = 0.25 / max((NdotV * omk + k) * (NdotL * omk + k), 0.00025);
  vec3 F = pbrFresnelSchlick(HdotV, F0);

  vec3 spec = (NDF * vis) * F;
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  return (kD * albedoLin * PBR_INV_PI + spec) * radiance * NdotL;
}

vec3 shadeDoomPbr(
  vec3 albedoSrgb,
  vec3 N,
  vec3 worldPos,
  vec3 orm,
  vec3 emissiveSrgb,
  int row,
  int palRow,
  bool isFullbright
) {
  if (row == 32) {
    float luma = dot(albedoSrgb, vec3(0.299, 0.587, 0.114));
    return applyDoomPaletteTint(vec3(1.0 - luma), palRow);
  }

  vec3 albedoLin = pbrToLinear(albedoSrgb);
  float ao = clamp(orm.r, 0.15, 1.0);
  float roughness = clamp(orm.g, 0.06, 0.96);
  float metallic = clamp(orm.b, 0.0, 0.96);
  vec3 V = normalize(u_pbrCamPos - worldPos);
  float NdotV = max(dot(N, V), 0.05);
  vec3 F0 = mix(vec3(0.04), albedoLin, metallic);
  vec3 oneMinusF0 = vec3(1.0) - F0;
  float oneMinusMetallic = 1.0 - metallic;

  float doomShade = isFullbright ? 1.0 : clamp(1.0 - float(row) * (1.0 / 32.0), 0.02, 1.0);
  float sectorLin = doomShade * doomShade * (0.188 * doomShade + 0.812);
  float secAo = sectorLin * ao;

  float a = roughness * roughness;
  float a2 = a * a;
  float a2m1 = a2 - 1.0;
  float a2OverPi = a2 * PBR_INV_PI;
  float rK = roughness + 1.0;
  float k = (rK * rK) * 0.125;
  float omk = 1.0 - k;
  float gV = max(NdotV * omk + k, 0.0001);
  float specScale = a2OverPi * (0.25 / gV);
  vec3 diffBase = albedoLin * (oneMinusMetallic * PBR_INV_PI);

  vec3 F_ibl = pbrFresnelSchlickRoughness(NdotV, F0, roughness);
  vec3 kD_ibl = (vec3(1.0) - F_ibl) * oneMinusMetallic;
  vec3 hemi = mix(vec3(0.54, 0.50, 0.48), vec3(1.05, 1.02, 0.98), N.y * 0.5 + 0.5);
  vec3 R = reflect(-V, N);
  vec3 envSample = evalPbrEnv(R, roughness);
  float envStrength = mix(0.28, 1.15, metallic) * (1.0 - 0.58 * roughness);
  vec3 ambient = (kD_ibl * albedoLin * hemi * 0.52 + F_ibl * envSample * envStrength) * secAo;

  vec3 Lo = vec3(0.0);
  vec3 keyDir = vec3(0.3607, 0.8417, 0.4008);
  float keyNdotL = max(dot(N, keyDir), 0.0);
  if (keyNdotL > 0.0) {
    vec3 Hk = normalize(V + keyDir);
    float NdotHk = max(dot(N, Hk), 0.0);
    float HdotVk = max(dot(Hk, V), 0.0);
    float denomK = NdotHk * NdotHk * a2m1 + 1.0;
    float specK = specScale / max(denomK * denomK * (keyNdotL * omk + k), 0.00001);
    float mk = 1.0 - HdotVk;
    float mk2 = mk * mk;
    vec3 Fk = F0 + oneMinusF0 * (mk2 * mk2 * mk);
    Lo += (diffBase + Fk * (vec3(specK) - diffBase)) * (vec3(1.08, 1.04, 0.98) * (secAo * keyNdotL));
  }

  float bounceNdotL = max(dot(N, vec3(-0.4253, -0.5873, -0.6886)), 0.0);
  Lo += diffBase * vec3(0.28, 0.30, 0.34) * (secAo * bounceNdotL);

  int lightCount = min(int(u_pbrParams.x + 0.5), MAX_PBR_LIGHTS);
  for (int i = 0; i < MAX_PBR_LIGHTS; i++) {
    if (i >= lightCount) break;
    vec4 lp = u_pbrLightPosRad[i];
    vec3 delta = lp.xyz - worldPos;
    float dist2 = dot(delta, delta);
    float invR2 = lp.w;
    if (dist2 * invR2 < 1.0) {
      float ndlRaw = dot(N, delta);
      if (ndlRaw > 0.0) {
        vec4 lc = u_pbrLightColInt[i];
        float invDist = inversesqrt(max(dist2, 1.0));
        vec3 L = delta * invDist;
        float NdotL = ndlRaw * invDist;
        float d2Clamp = max(dist2, 1024.0);
        float win = max(1.0 - d2Clamp * invR2, 0.0);
        float atten = (win * win) / (1.0 + d2Clamp * 0.00020);
        vec3 H = normalize(V + L);
        float NdotH = max(dot(N, H), 0.0);
        float HdotV = max(dot(H, V), 0.0);
        float denom = NdotH * NdotH * a2m1 + 1.0;
        float spec = specScale / max(denom * denom * (NdotL * omk + k), 0.00001);
        float m = 1.0 - HdotV;
        float m2 = m * m;
        vec3 F = F0 + oneMinusF0 * (m2 * m2 * m);
        Lo += (diffBase + F * (vec3(spec) - diffBase)) * (lc.rgb * (lc.w * atten * NdotL));
      }
    }
  }

  vec3 emiLin = pbrToLinear(emissiveSrgb) * (isFullbright ? 1.55 : 1.15);
  vec3 hdr = ambient + Lo + emiLin;
  vec3 mapped = hdr / (vec3(1.0) + hdr * 0.18);
  vec3 srgb = clamp(pbrToSrgb(mapped), vec3(0.0), vec3(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}
`,Ks=`
float pbrLiquidHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.x, p.y, p.x) * 0.1031);
  p3 += dot(p3, vec3(p3.y, p3.z, p3.x) + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float pbrLiquidValueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (vec2(3.0) - 2.0 * f);
  float a = pbrLiquidHash21(i);
  float b = pbrLiquidHash21(i + vec2(1.0, 0.0));
  float c = pbrLiquidHash21(i + vec2(0.0, 1.0));
  float d = pbrLiquidHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float pbrLiquidNz(vec2 world, float invScale, vec2 vel, float t) {
  return pbrLiquidValueNoise((world + vel * t) * invScale);
}

float pbrLiquidSwell(vec2 p, float t) {
  return pbrLiquidNz(p, 1.0 / 70.0, vec2(3.0, 1.7), t);
}

float pbrLiquidSkin(vec2 p, float t) {
  return pbrLiquidSwell(p, t) * 0.55
       + pbrLiquidNz(p, 1.0 / 24.0, vec2(-2.2, 2.8), t) * 0.30
       + pbrLiquidNz(p, 1.0 /  8.0, vec2( 1.4, -1.9), t) * 0.15;
}

vec3 shadeDoomLiquidPbr(
  vec3 albedoSrgb,
  vec3 worldPos,
  float viewDepth,
  int row,
  int palRow
) {
  if (row == 32) {
    float luma = dot(albedoSrgb, vec3(0.299, 0.587, 0.114));
    return applyDoomPaletteTint(vec3(1.0 - luma), palRow);
  }
  vec3 viewDir = normalize(worldPos - u_pbrCamPos);
  float t = u_pbrParams.y;
  float fp = max(viewDepth * 0.0014, 0.05);
  float e = max(2.0, fp * 1.6);
  float s = pbrLiquidSwell(worldPos.xz, t);
  float h = s * 0.55
          + pbrLiquidNz(worldPos.xz, 1.0 / 24.0, vec2(-2.2, 2.8), t) * 0.30
          + pbrLiquidNz(worldPos.xz, 1.0 /  8.0, vec2( 1.4, -1.9), t) * 0.15;
  float gx = (h - pbrLiquidSkin(worldPos.xz + vec2(e, 0.0), t)) / e;
  float gz = (h - pbrLiquidSkin(worldPos.xz + vec2(0.0, e), t)) / e;
  float RELIEF = 11.0;
  vec3 N = normalize(vec3(gx * RELIEF, 1.0, gz * RELIEF));

  float eL = max(6.0, fp * 3.0);
  float sgx = (s - pbrLiquidSwell(worldPos.xz + vec2(eL, 0.0), t)) / eL;
  float sgz = (s - pbrLiquidSwell(worldPos.xz + vec2(0.0, eL), t)) / eL;
  vec3 Nlo = normalize(vec3(sgx * RELIEF, 1.0, sgz * RELIEF));

  vec3 R = refract(viewDir, Nlo, 1.0 / 1.33);
  float murk = pbrLiquidNz(worldPos.xz + R.xz * 12.0, 1.0 / 120.0, vec2(1.1, -0.9), t);
  float body = pbrLiquidNz(worldPos.xz + R.xz * 30.0, 1.0 / 300.0, vec2(-0.5, 0.4), t);
  float thick = 0.30 + 1.70 * (body * 0.62 + murk * 0.38);

  bool isGreen = albedoSrgb.g > albedoSrgb.r * 1.15 && albedoSrgb.g > albedoSrgb.b * 1.15;
  vec3 tint = albedoSrgb / max(max(albedoSrgb.r, max(albedoSrgb.g, albedoSrgb.b)), 0.08);
  vec3 absorb = isGreen ? vec3(3.4, 0.95, 4.2) : (vec3(4.2) - tint * 3.1);
  vec3 deepCol = isGreen ? vec3(0.020, 0.055, 0.016) : (tint * 0.06);
  vec3 scatter = isGreen ? vec3(0.42, 0.95, 0.24) : (tint * 0.95);
  vec3 trans = exp(-absorb * thick * 1.5);

  vec3 sun = vec3(0.458, 0.814, 0.356);
  float wrap = clamp(dot(N, sun) * 0.5 + 0.5, 0.0, 1.0);
  float fwd0 = clamp(dot(viewDir, -sun) * 0.5 + 0.5, 0.0, 1.0);
  float fwd2 = fwd0 * fwd0;
  float fwd = fwd2 * fwd2;
  float sectorShade = mix(0.45, 1.0, clamp(1.0 - float(row) * (1.0 / 32.0), 0.02, 1.0));
  vec3 col = (deepCol + trans * (wrap * 0.60 + fwd * 0.80) * scatter) * sectorShade;
  vec3 murkCol = isGreen ? vec3(0.06, 0.15, 0.035) : (tint * 0.14);
  col += murkCol * murk * max(trans.g, max(trans.r, trans.b));

  vec3 H = normalize(sun - viewDir);
  float ndh = max(dot(N, H), 0.0);
  float ndh2 = ndh * ndh; float ndh4 = ndh2 * ndh2; float ndh8 = ndh4 * ndh4; float ndh16 = ndh8 * ndh8;
  float spec = ndh16 * ndh16 * ndh8 * ndh4 * ndh;
  float mf = 1.0 - max(dot(N, -viewDir), 0.0);
  float mf2 = mf * mf;
  float fres = mf2 * mf2 * mf;
  vec3 envSrgb = pbrToSrgb(evalPbrEnv(reflect(viewDir, N), 0.08));
  col = mix(col, envSrgb, clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3(0.75, 0.95, 0.70) * spec * sectorShade;
  return applyDoomPaletteTint(clamp(col, vec3(0.0), vec3(1.0)), palRow);
}
`,F6=`
vec3 perturbNormalWorld(
  vec3 NgeoIn,
  vec3 V,
  vec3 dPdx,
  vec3 dPdy,
  vec2 duvdx,
  vec2 duvdy,
  vec3 nSample
) {
  vec3 N = NgeoIn;
  float nLen2 = dot(N, N);
  if (nLen2 < 1e-8) return vec3(0.0, 1.0, 0.0);
  N = N * inversesqrt(nLen2);
  if (dot(N, V) < 0.0) N = -N;

  vec3 nMap = nSample * 2.0 - vec3(1.0);
  float det = duvdx.x * duvdy.y - duvdx.y * duvdy.x;
  if (abs(det) < 1e-9) return N;
  float invDet = 1.0 / det;
  vec3 T = (dPdx * duvdy.y - dPdy * duvdx.y) * invDet;
  vec3 B = (dPdy * duvdx.x - dPdx * duvdy.x) * invDet;
  T = T - N * dot(N, T);
  B = B - N * dot(N, B);
  float tLen2 = dot(T, T);
  float bLen2 = dot(B, B);
  if (tLen2 < 1e-8 || bLen2 < 1e-8) return N;
  T = T * inversesqrt(tLen2);
  B = B * inversesqrt(bLen2);
  return normalize(T * nMap.x + B * nMap.y + N * max(nMap.z, 0.05));
}
`,x7=`${mo}${F6}${Ks}`,Ec=`
const int PBR_FLAG_EMISSIVE = ${fo};
const int PBR_FLAG_HUD_SHADE = ${Vs};

vec3 shadeHudPbr(
  vec3 albedoSrgb,
  vec3 nSample,
  vec3 ormSample,
  vec3 emiSample,
  vec2 uv,
  float yawRad,
  float playerLight,
  float extraLight,
  bool isWeapon,
  int palRow
) {
  vec3 xAlb = max(albedoSrgb, vec3(0.0));
  vec3 albedoLin = xAlb * xAlb * (0.24 * xAlb + vec3(0.76));
  float ao = clamp(ormSample.r, 0.2, 1.0);
  float roughness = clamp(ormSample.g, 0.08, 0.94);
  float metallic = clamp(ormSample.b, 0.0, 0.94);

  vec3 nMap = nSample * 2.0 - vec3(1.0);
  nMap.y = -nMap.y;
  vec3 N = normalize(vec3(nMap.xy, max(nMap.z, 0.10)));
  vec3 V = normalize(vec3((0.5 - uv.x) * 0.25, (uv.y - 0.5) * 0.20, 1.0));
  float NdotV = max(dot(N, V), 0.08);
  vec3 F0 = mix(vec3(0.04), albedoLin, metallic);

  vec3 keyDir = normalize(vec3(sin(yawRad + 0.65) * 0.62, 0.68, 0.55 + 0.20 * cos(yawRad)));
  vec3 H = normalize(V + keyDir);
  float NdotL = max(dot(N, keyDir), 0.0);
  float NdotH = max(dot(N, H), 0.0);
  float a = roughness * roughness;
  float a2 = a * a;
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  float NDF = a2 / max(3.14159265 * denom * denom, 0.0001);
  float rK = roughness + 1.0;
  float k = (rK * rK) * 0.125;
  float omk = 1.0 - k;
  float vis = 0.25 / max((NdotV * omk + k) * (max(NdotL, 0.05) * omk + k), 0.0005);
  float mF = clamp(1.0 - max(dot(H, V), 0.0), 0.0, 1.0);
  float mF2 = mF * mF;
  vec3 F = F0 + (vec3(1.0) - F0) * (mF2 * mF2 * mF);
  vec3 spec = (NDF * vis) * F;
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);

  float sectorBase = isWeapon ? clamp(playerLight, 0.24, 1.0) : 0.76;
  float sectorLin = sectorBase * sectorBase * (0.20 + 0.80 * sqrt(sectorBase));
  float flashBoost = clamp(extraLight, 0.0, 2.0) * (isWeapon ? 0.72 : 0.28);

  vec3 R = reflect(-V, N);
  float dEnv = max(dot(R, keyDir), 0.0);
  float eEnv = mix(14.0, 2.0, roughness);
  float envBand = dEnv / max(eEnv - eEnv * dEnv + dEnv, 1e-4);
  vec3 envCol = mix(vec3(0.26, 0.25, 0.24), vec3(0.75, 0.78, 0.85), R.y * 0.5 + 0.5) + vec3(0.85, 0.80, 0.72) * (envBand * 0.55);
  float mIbl = clamp(1.0 - NdotV, 0.0, 1.0);
  float mIbl2 = mIbl * mIbl;
  vec3 F_ibl = F0 + (max(vec3(1.0 - roughness), F0) - F0) * (mIbl2 * mIbl2 * mIbl);

  vec3 ambient = ((vec3(1.0) - F_ibl) * (1.0 - metallic) * albedoLin * 0.62 + F_ibl * envCol * mix(0.25, 1.05, metallic) * (1.0 - 0.5 * roughness)) * sectorLin * ao;
  vec3 keyTerm = (kD * albedoLin * 0.31830989 + spec) * vec3(1.05, 1.02, 0.98) * (sectorLin + flashBoost * 0.45) * NdotL * ao;
  vec3 flashTerm = (kD * albedoLin * 0.32 + F0 * 0.35) * vec3(1.0, 0.68, 0.28) * flashBoost * max(dot(N, vec3(0.0, 0.3522, 0.9359)), 0.0);
  vec3 xEmi = max(emiSample, vec3(0.0));
  vec3 emiLin = xEmi * xEmi * (0.24 * xEmi + vec3(0.76)) * 1.25;

  vec3 hdr = ambient + keyTerm + flashTerm + emiLin;
  vec3 mapped = max(hdr / (vec3(1.0) + hdr * 0.16), vec3(0.0));
  vec3 s1 = sqrt(mapped);
  vec3 s2 = sqrt(s1);
  vec3 srgb = clamp(0.995 * s1 + 0.075 * s2 - 0.07 * mapped, vec3(0.0), vec3(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}
`;function Cc(e,t,r,n,a,o,i=2e4){let s=Math.hypot(t[0],t[1],t[2])||1,l=Math.hypot(r[0],r[1],r[2])||1,c=Math.hypot(n[0],n[1],n[2])||1;return{cx:e[0],cy:e[1],cz:e[2],fx:t[0]/s,fy:t[1]/s,fz:t[2]/s,rx:r[0]/l,ry:r[1]/l,rz:r[2]/l,ux:n[0]/c,uy:n[1]/c,uz:n[2]/c,tanX:a,tanY:o,hypotX:Math.hypot(1,a),hypotY:Math.hypot(1,o),maxDist:i}}function Lc(e,t,r,n,a){let o=t-e.cx,i=r-e.cy,s=n-e.cz,l=o*e.fx+i*e.fy+s*e.fz;if(l+a<0||l-a>e.maxDist)return!1;let c=o*e.rx+i*e.ry+s*e.rz,f=l*e.tanX+a*e.hypotX;if(c>f||-c>f)return!1;let d=o*e.ux+i*e.uy+s*e.uz,p=l*e.tanY+a*e.hypotY;return!(d>p||-d>p)}function O6(e,t){if(!t)return!1;let r=(n,a,o,i)=>{let s=n>=0?t.maxX:t.minX,l=a>=0?t.maxY:t.minY,c=o>=0?t.maxZ:t.minZ;return(s-e.cx)*n+(l-e.cy)*a+(c-e.cz)*o>=i};return!(!r(e.fx,e.fy,e.fz,0)||!r(-e.fx,-e.fy,-e.fz,-e.maxDist)||!r(e.rx+e.tanX*e.fx,e.ry+e.tanX*e.fy,e.rz+e.tanX*e.fz,0)||!r(-e.rx+e.tanX*e.fx,-e.ry+e.tanX*e.fy,-e.rz+e.tanX*e.fz,0)||!r(e.ux+e.tanY*e.fx,e.uy+e.tanY*e.fy,e.uz+e.tanY*e.fz,0)||!r(-e.ux+e.tanY*e.fx,-e.uy+e.tanY*e.fy,-e.uz+e.tanY*e.fz,0))}function Xs(e,t,r,n){if(!e||e.length===0||r<0||n<0||r>=t||n>=t)return!1;let a=r*t+n,o=a>>3;return o>=e.length?!1:(e[o]&1<<(a&7))!==0}function Nc(e,t,r,n=0,a=-1){for(let o=0;o<t.length;o++){let i=t[o];if(!(a>=0&&Xs(r,n,a,i.sectorIndex))&&O6(e,i))return!0}return!1}var Mc=new Set(["TLITE6_1","TLITE6_4","TLITE6_5","TLITE6_6","CEIL3_5","FLAT2","FLAT22","CEIL1_2","CEIL1_3"]),Rc=new Set(["NUKAGE1","NUKAGE2","NUKAGE3"]);function Ic(e,t){let r=new Map;for(let a=0;a<t.length;a++){let o=t[a];if(!o||o.length<3)continue;let i=ui(e,a),s=e.sectors[i];if(!s)continue;let l=Mc.has(s.ceilingPic),c=Rc.has(s.floorPic);if(!l&&!c)continue;let f=r.get(i);f||(f={sumX:0,sumZ:0,count:0,minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0},r.set(i,f));for(let d of o){let p=-d.y;f.sumX+=d.x,f.sumZ+=p,f.count++,d.x<f.minX&&(f.minX=d.x),d.x>f.maxX&&(f.maxX=d.x),p<f.minZ&&(f.minZ=p),p>f.maxZ&&(f.maxZ=p)}}let n=[];for(let[a,o]of r){if(o.count===0)continue;let i=e.sectors[a],s=o.sumX/o.count,l=o.sumZ/o.count,c=Math.max(o.maxX-o.minX,o.maxZ-o.minZ,64);if(Mc.has(i.ceilingPic)){let f=i.ceilingPic==="TLITE6_5"||i.ceilingPic==="TLITE6_6";n.push({sectorIndex:a,x:s,y:Math.max(i.floorHeight+16,i.ceilingHeight-26),z:l,radius:Math.min(360,Math.max(210,c*1.45)),r:f?1:.96,g:f?.78:.94,b:f?.5:.88,intensity:1.45,kind:"ceiling"})}else Rc.has(i.floorPic)&&n.push({sectorIndex:a,x:s,y:i.floorHeight+24,z:l,radius:Math.min(380,Math.max(200,c*.9)),r:.25,g:1,b:.18,intensity:1.35,kind:"nukage"})}return n}var U6={r:1,g:.48,b:.12,intensity:3.4,radius:220,yOffset:10},G6={r:1,g:.3,b:.24,intensity:3.4,radius:220,yOffset:12},H6={r:.38,g:1,b:.22,intensity:3.8,radius:240,yOffset:14},B6={r:1,g:.55,b:.16,intensity:4.2,radius:260,yOffset:10},W6={r:.28,g:.72,b:1,intensity:3.8,radius:220,yOffset:10},Z6={r:.25,g:1,b:.32,intensity:4.8,radius:300,yOffset:14},z6={r:.35,g:1,b:.42,intensity:3.6,radius:220,yOffset:24},V6={r:1,g:.52,b:.15,intensity:4.6,radius:280,yOffset:24},Y6={r:.32,g:.95,b:.22,intensity:.72,radius:115,yOffset:30},K6={r:.22,g:.55,b:1,intensity:.9,radius:110,yOffset:14},j6={r:1,g:.22,b:.18,intensity:.9,radius:110,yOffset:14},X6={r:1,g:.85,b:.2,intensity:.9,radius:110,yOffset:14},q6={r:.3,g:.7,b:1,intensity:1.25,radius:140,yOffset:24},$6={r:.95,g:.78,b:.35,intensity:1.25,radius:140,yOffset:24},Q6={r:.96,g:.95,b:.85,intensity:2.35,radius:240,yOffset:44},J6={r:1,g:.68,b:.28,intensity:2.1,radius:210,yOffset:38,flicker:!0},em={r:1,g:.42,b:.14,intensity:2.5,radius:240,yOffset:44,flicker:!0},tm={r:.28,g:.62,b:1,intensity:2.5,radius:240,yOffset:44,flicker:!0},nm={r:.28,g:1,b:.34,intensity:2.5,radius:240,yOffset:44,flicker:!0},rm={r:1,g:.75,b:.35,intensity:1.6,radius:110,yOffset:6},am={r:1,g:.62,b:.24,intensity:2.2,radius:175,yOffset:34};function om(e,t,r){switch(e){case W.MT_TROOPSHOT:return U6;case W.MT_HEADSHOT:return G6;case W.MT_BRUISERSHOT:return H6;case W.MT_ROCKET:return B6;case W.MT_PLASMA:case W.MT_ARACHPLAZ:return W6;case W.MT_BFG:case W.MT_EXTRABFG:return Z6;case W.MT_TFOG:case W.MT_IFOG:return z6;case W.MT_BARREL:return r||t==="BEXP"?V6:Y6;case W.MT_MISC4:case W.MT_MISC9:return K6;case W.MT_MISC5:case W.MT_MISC8:return j6;case W.MT_MISC6:case W.MT_MISC7:return X6;case W.MT_MISC12:case W.MT_INV:return q6;case W.MT_MEGA:return $6;default:break}return t==="COLU"||t==="TLMP"||t==="TLP2"?Q6:t==="CAND"||t==="CBRA"?J6:t==="TRED"||t==="SMRT"||t==="FCAN"?em:t==="TBLU"||t==="SMBT"?tm:t==="TGRN"||t==="SMGT"?nm:t==="PUFF"?rm:r?am:null}var wc=[],pi=[];function js(e,t,r,n,a,o,i,s,l,c){let f=wc[e];return f||(f={x:0,y:0,z:0,radius:0,r:0,g:0,b:0,intensity:0,score:0},wc[e]=f),f.x=t,f.y=r,f.z=n,f.radius=a,f.r=o,f.g=i,f.b=s,f.intensity=l,f.score=c,pi[e]=f,e+1}function kc(e,t,r,n,a,o,i,s,l,c=-1){let f=n[0],d=n[1],p=n[2],m=e.source.reject,S=e.sectors.length,x=0;if(t.extraLight>0){let u=a[0],h=a[1],_=a[2],v=3.2+Math.min(2,t.extraLight)*1.4;x=js(x,f+u*22,d-4+h*22,p+_*22,320,1,.68,.26,v,1e6)}for(let u=0;u<S;u++){let h=c>=0&&Xs(m,S,c,u),_=e.sectors[u].thingList;for(;_;){if(!_.player){let v=lt[_.state],F=v?kn[v.sprite]:"",H=om(_.type,F,!!v?.fullbright);if(H){let te=_.x/65536,O=_.z/65536+H.yOffset,y=-(_.y/65536),T=te-f,B=O-d,E=y-p,Se=T*T+B*B+E*E,C=H.radius+64;if(h&&Se>=C*C){_=_.snext;continue}let U=H.radius+900;if(Se<U*U&&(!l||Lc(l,te,O,y,H.radius))){let G=H.flicker?.88+.14*Math.sin(o*14+te*.13+y*.09):1,X=H.intensity*G;x=js(x,te,O,y,H.radius,H.r,H.g,H.b,X,X*H.radius/(1+Se*1e-4))}}}_=_.snext}}for(let u=0;u<r.length;u++){let h=r[u],_=h.x-f,v=h.y-d,F=h.z-p,H=_*_+v*v+F*F,te=h.radius+64;if(c>=0&&H>=te*te&&Xs(m,S,c,h.sectorIndex))continue;let O=h.radius+900;if(H<O*O&&(!l||Lc(l,h.x,h.y,h.z,h.radius))){let y=e.sectors[h.sectorIndex],T=y?Math.max(.12,y.lightLevel/255):.7,B=h.intensity*T;x=js(x,h.x,h.y,h.z,h.radius,h.r,h.g,h.b,B,B*h.radius*.55/(1+H*1e-4))}}pi.length=x,x>kt&&pi.sort((u,h)=>h.score-u.score);let g=Math.min(x,kt);for(let u=0;u<g;u++){let h=pi[u],_=u*4;i[_+0]=h.x,i[_+1]=h.y,i[_+2]=h.z,i[_+3]=h.radius,s[_+0]=h.r,s[_+1]=h.g,s[_+2]=h.b,s[_+3]=h.intensity}return g}var im=/^(?:NUKAGE[1-3]|FWATER[1-4]|SWATER[1-4]|LAVA[1-4]|BLOOD[1-3]|SLIME(?:0[1-9]|1[0-2]))$/;function hi(e){return im.test(e.toUpperCase())}var qs=(e,t,r=!1)=>e&7|(r?8:0)|(t&255)<<8,sm=new Set([1,26,27,28,31,32,33,34,117,118]),lm=new Set([2,3,4,16,29,42,50,61,63,75,76,86,90,103,105,106,107,108,109,110,111,112,113,114,115,116]),cm=new Set([10,21,62,87,88,89,120,121,122,123]),um=new Set([5,6,8,18,19,20,22,23,25,30,36,37,38,44,45,55,56,58,59,60,64,65,69,70,71,72,73,74,77,82,83,84,91,92,93,94,95,96,98,101,102,119,128,129,130,140]),fm=new Set([39,97,125,126]),mm=new Set([11,51,52,124]),dm=new Set([4,5,7,11,16]),pm=9;function Dc(e){let t=new Uint8Array(e.sectors.length),r=new Uint8Array(e.lineDefs.length);for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].special;dm.has(o)&&(t[a]|=8),o===pm&&(t[a]|=16)}let n=new Map;for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].tag;if(o===0)continue;let i=n.get(o);i||n.set(o,i=[]),i.push(a)}for(let a=0;a<e.lineDefs.length;a++){let o=e.lineDefs[a],i=o.special;if(i===0)continue;if(fm.has(i)&&(r[a]|=32),mm.has(i)&&(r[a]|=64),sm.has(i)){r[a]|=1;let l=o.sideNum[1],c=l>=0?e.sideDefs[l]:void 0;c&&(t[c.sector]|=1);continue}let s=lm.has(i)?1:cm.has(i)?4:um.has(i)?128:0;if(s)for(let l of n.get(o.tag)??[])t[l]|=s}return{sector:t,line:r}}function Fc(e){let t=new Set(e),r=new Set;for(let n of t){if(!n.startsWith("SW1"))continue;let a="SW2"+n.slice(3);t.has(a)&&(r.add(n),r.add(a))}return r}var tn=e=>-e,Qs=e=>e?36:32;function Am(e){let t=/^E(\d)M\d$/i.exec(e);if(t)return`SKY${t[1]}`;let r=/^MAP(\d{2})$/i.exec(e);if(r){let n=parseInt(r[1],10);return n<12?"SKY1":n<21?"SKY2":"SKY3"}return"SKY1"}function Tm(e,t){let r=new Uint8Array(8192);for(let n=0;n<4096;n++)r[n*2+0]=t[n]??0,r[n*2+1]=255;return{name:e,width:64,height:64,data:r,masked:!1,leftOffset:0,topOffset:0,category:"flats"}}function Pm(e){return e.startsWith("SW1")?"SW2"+e.slice(3):e.startsWith("SW2")?"SW1"+e.slice(3):null}var Hc=new WeakMap;function Em(e,t,r,n){let a=[],o=new Map,i=new Map,s=(g,u)=>{let h=g.get(u.name);return h===void 0&&(h=a.length,a.push(u),g.set(u.name,h)),h},l=g=>{let u=o.get(g);return u!==void 0?u:g==="F_SKY1"||e.checkNumForName(g)<0?-1:s(o,Tm(g,e.lump(g)))},c=g=>s(i,g);for(let g of t.sectors)l(g.floorPic),l(g.ceilingPic);for(let g of t.sideDefs)for(let u of[g.topTexture,g.bottomTexture,g.midTexture]){if(u==="-")continue;let h=r.get(u);if(!h)continue;c(h);let _=Pm(u);if(_){let v=r.get(_);v&&c(v)}}let f=Am(t.name),d=r.get(f)??r.get("SKY1");if(!d)throw new Error(`no sky texture (${f})`);let p=c(d),m=[];for(let g of _c(e,[...r.keys()])){let u=g.istexture?i:o;if(!g.names.some(_=>u.has(_)))continue;let h=g.names.map(_=>{if(g.istexture){let v=r.get(_);return v?c(v):-1}return l(_)});h.every(_=>_>=0)&&m.push({layers:h,speed:g.speed})}let S=xc(t),x={textures:a,flatLayerOf:o,wallLayerOf:i,cells:S,skyLayer:p,anims:m,scratch:new Float32Array(1<<17),liquidScratch:new Float32Array(8192),maskedScratch:new Float32Array(8192),skyScratch:new Float32Array(16384),surfaces:n?Dc(t):null,switches:n?Fc(r.keys()):new Set,staticLights:Ic(t,S)};return Hc.set(t,x),x}function Js(e,t,r,n=!1){let a=Hc.get(t)??Em(e,t,r,n),{textures:o,flatLayerOf:i,wallLayerOf:s,cells:l,skyLayer:c,anims:f,surfaces:d,switches:p,staticLights:m}=a,S=Qs(n)/4,x=a.scratch,g=a.liquidScratch,u=a.maskedScratch,h=0,_=0,v=0,F=new Map,H=(U,G)=>{let X=U.length;for(;X<G;)X*=2;let Q=new Float32Array(X);return Q.set(U),Q},te=(U,G,X,Q,Ee,M,N,k,j)=>{h+S>x.length&&(x=a.scratch=H(x,h+S)),x[h]=U,x[h+1]=G,x[h+2]=X,x[h+3]=Q,x[h+4]=Ee,x[h+5]=M,x[h+6]=N,x[h+7]=k,n&&(x[h+8]=j),h+=S},O=(U,G,X,Q,Ee,M,N,k,j)=>{_+S>g.length&&(g=a.liquidScratch=H(g,_+S)),g[_]=U,g[_+1]=G,g[_+2]=X,g[_+3]=Q,g[_+4]=Ee,g[_+5]=M,g[_+6]=N,g[_+7]=k,n&&(g[_+8]=j),_+=S;let I=F.get(M);I?(U<I.minX&&(I.minX=U),U>I.maxX&&(I.maxX=U),G<I.minY&&(I.minY=G),G>I.maxY&&(I.maxY=G),X<I.minZ&&(I.minZ=X),X>I.maxZ&&(I.maxZ=X)):(I={sectorIndex:M,minX:U,minY:G,minZ:X,maxX:U,maxY:G,maxZ:X},F.set(M,I))},y=(U,G,X,Q,Ee,M,N,k,j)=>{v+S>u.length&&(u=a.maskedScratch=H(u,v+S)),u[v]=U,u[v+1]=G,u[v+2]=X,u[v+3]=Q,u[v+4]=Ee,u[v+5]=M,u[v+6]=N,u[v+7]=k,n&&(u[v+8]=j),v+=S},T=a.skyScratch,B=0,E=(U,G,X)=>{if(B+3>T.length){let Q=new Float32Array(T.length*2);Q.set(T),T=a.skyScratch=Q}T[B]=U,T[B+1]=G,T[B+2]=X,B+=3};for(let U=0;U<l.length;U++){let G=l[U];if(!G||G.length<3)continue;let X=ui(t,U),Q=t.sectors[X];if(!Q)continue;let Ee=X,M=d?d.sector[X]:0;for(let[N,k,j,I,K]of[[Q.floorPic,Q.floorHeight,!1,1,M],[Q.ceilingPic,Q.ceilingHeight,!0,2,M&-25]]){if(N==="F_SKY1"){for(let se=1;se<G.length-1;se++){let Ne=j?[G[se+1],G[se],G[0]]:[G[0],G[se],G[se+1]];for(let ue of Ne)E(ue.x,k,tn(ue.y))}continue}let oe=i.get(N);if(oe===void 0)continue;let Z=I===1&&hi(N),D=qs(I,K,Z),ee=Z?O:te;for(let se=1;se<G.length-1;se++){let Ne=j?[G[se+1],G[se],G[0]]:[G[0],G[se],G[se+1]];for(let ue of Ne){let Re=tn(ue.y);ee(ue.x,k,Re,ue.x/64,Re/64,Ee,oe,2,D)}}}}for(let U of t.segs){let G=t.lineDefs[U.lineDef];if(!G)continue;let X=t.sideDefs[G.sideNum[U.side]];if(!X)continue;let Q=t.sectors[X.sector];if(!Q)continue;let Ee=G.sideNum[U.side^1],M=Ee>=0?t.sideDefs[Ee]?.sector??-1:-1,N=M>=0?t.sectors[M]:void 0,k=t.vertexes[U.v1],j=t.vertexes[U.v2];if(!k||!j)continue;let I=Math.hypot(j.x-k.x,j.y-k.y);if(I===0)continue;let K=X.sector,oe=yc(k.x,k.y,j.x,j.y),Z=X.textureOffset+U.offset,D=d?d.line[U.lineDef]|d.sector[X.sector]&133|(N?d.sector[M]&133:0):0,ee=(ue,Re,Ge,Xe,nt)=>{if(Re<=Ge)return;let Ie=r.get(ue);if(!Ie)return;let Te=s.get(Ie.name);if(Te===void 0)return;let rt=qs(nt,D|(p.has(ue)?2:0)),z=Z/Ie.width,pe=(Z+I)/Ie.width,ge=(Xe-Re)/Ie.height,ke=(Xe-Ge)/Ie.height,Ke=tn(k.y),qe=tn(j.y),We=nt===4||Ie.masked?y:te;We(k.x,Re,Ke,z,ge,K,Te,oe,rt),We(j.x,Ge,qe,pe,ke,K,Te,oe,rt),We(j.x,Re,qe,pe,ge,K,Te,oe,rt),We(k.x,Re,Ke,z,ge,K,Te,oe,rt),We(k.x,Ge,Ke,z,ke,K,Te,oe,rt),We(j.x,Ge,qe,pe,ke,K,Te,oe,rt)};if(!N){let ue=r.get(X.midTexture);if(ue){let Re=G.flags&16?Q.floorHeight+ue.height:Q.ceilingHeight;ee(X.midTexture,Q.ceilingHeight,Q.floorHeight,Re+X.rowOffset,6)}continue}let se=Q.ceilingPic==="F_SKY1"&&N.ceilingPic==="F_SKY1";if(se&&Q.ceilingHeight>N.ceilingHeight){let ue=tn(k.y),Re=tn(j.y),Ge=Q.ceilingHeight,Xe=N.ceilingHeight;E(k.x,Ge,ue),E(j.x,Xe,Re),E(j.x,Ge,Re),E(k.x,Ge,ue),E(k.x,Xe,ue),E(j.x,Xe,Re)}else if(!se&&Q.ceilingHeight>N.ceilingHeight&&X.topTexture!=="-"){let ue=r.get(X.topTexture);if(ue){let Re=G.flags&8?Q.ceilingHeight:N.ceilingHeight+ue.height;ee(X.topTexture,Q.ceilingHeight,N.ceilingHeight,Re+X.rowOffset,3)}}let Ne=Q.floorPic==="F_SKY1"&&N.floorPic==="F_SKY1";if(Ne&&Q.floorHeight<N.floorHeight){let ue=tn(k.y),Re=tn(j.y),Ge=N.floorHeight,Xe=Q.floorHeight;E(k.x,Ge,ue),E(j.x,Xe,Re),E(j.x,Ge,Re),E(k.x,Ge,ue),E(k.x,Xe,ue),E(j.x,Xe,Re)}else if(!Ne&&Q.floorHeight<N.floorHeight&&X.bottomTexture!=="-"&&r.get(X.bottomTexture)){let Re=se?N.ceilingHeight:Q.ceilingHeight,Ge=G.flags&16?Re:N.floorHeight;ee(X.bottomTexture,N.floorHeight,Q.floorHeight,Ge+X.rowOffset,5)}if(X.midTexture!=="-"){let ue=r.get(X.midTexture);if(ue){let Re=Math.min(Q.ceilingHeight,N.ceilingHeight),Ge=Math.max(Q.floorHeight,N.floorHeight),Xe=(G.flags&16?Ge+ue.height:Re)+X.rowOffset;ee(X.midTexture,Math.min(Re,Xe),Math.max(Ge,Xe-ue.height),Xe,4)}}}let Se=h+_+v;Se>x.length&&(x=a.scratch=H(x,Se)),_>0&&x.set(g.subarray(0,_),h),v>0&&x.set(u.subarray(0,v),h+_);let C=[...F.values()];return{vertices:x.subarray(0,Se),count:Se/S,opaqueCount:h/S,liquidCount:_/S,maskedCount:v/S,liquidBounds:C,skyVertices:T.subarray(0,B),skyCount:B/3,textures:o,skyLayer:c,anims:f,staticLights:m}}function Bc(e,t){let r=!1;for(let n=0;n<e.length;n++){let a=e[n],o=t[n],i=a.floorHeight/65536,s=a.ceilingHeight/65536;(o.floorHeight!==i||o.ceilingHeight!==s||o.floorPic!==a.floorPic||o.ceilingPic!==a.ceilingPic)&&(o.floorHeight=i,o.ceilingHeight=s,o.floorPic=a.floorPic,o.ceilingPic=a.ceilingPic,r=!0)}return r}function wm(){return{rotate:!1,lump:new Array(8).fill(-1),flip:new Array(8).fill(!1),height:new Array(8).fill(0),topOffset:new Array(8).fill(0)}}function po(e){let t=e.checkNumForName("S_START"),r=e.checkNumForName("S_END");if(t<0||r<0)throw new Error("WAD has no S_START/S_END");let n=new Map,a=new Map,o=(s,l,c,f,d,p,m)=>{if(l>=29||c>8)throw new Error(`bad sprite frame chars in ${e.lumps[f].name}`);let S=n.get(s);S||(S=new Map,n.set(s,S));let x=S.get(l);x||(x=wm(),S.set(l,x));let g=a.get(s);if(g||(g=new Set,a.set(s,g)),c===0){if(x.rotate)throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);g.add(l),x.rotate=!1;for(let h=0;h<8;h++)x.lump[h]=f,x.flip[h]=d,x.height[h]=p,x.topOffset[h]=m;return}if(g.has(l))throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);x.rotate=!0;let u=c-1;if(x.lump[u]!==-1)throw new Error(`${s} frame ${String.fromCharCode(65+l)} rot ${c}: two lumps mapped`);x.lump[u]=f,x.flip[u]=d,x.height[u]=p,x.topOffset[u]=m};for(let s=t+1;s<r;s++){let l=e.lumps[s].name;if(l.length<6)continue;let c=e.lumpNum(s),f=new DataView(c.buffer,c.byteOffset,c.byteLength),d=c.byteLength>=8?f.getInt16(2,!0):0,p=c.byteLength>=8?f.getInt16(6,!0):0,m=l.slice(0,4);o(m,l.charCodeAt(4)-65,l.charCodeAt(5)-48,s,!1,d,p),l.length>=8&&o(m,l.charCodeAt(6)-65,l.charCodeAt(7)-48,s,!0,d,p)}let i=new Map;for(let[s,l]of n){let c=Math.max(...l.keys()),f=[];for(let d=0;d<=c;d++){let p=l.get(d);if(!p)throw new Error(`${s}: frame ${String.fromCharCode(65+d)} missing`);if(p.rotate){for(let m=0;m<8;m++)if(p.lump[m]===-1)throw new Error(`${s}: frame ${String.fromCharCode(65+d)} missing rotation ${m+1}`)}f.push(p)}i.set(s,{name:s,frames:f})}return i}function Cm(e,t){let r=Math.PI*2,n=t-e+r/8*4.5;return n=(n%r+r)%r,Math.floor(n/r*8)&7}var _r=[1,-1,1,-1,1,1,-1,1,1,-1,1,1,1,-1,1,1,1,-1,-1,-1,-1,1,-1,-1,1,1,1,1,-1,1,-1,1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,1,1,-1,1,-1,-1],Nm=26/32,Wc=_r.map((e,t)=>{let r=0;for(;_r[(t-r+_r.length)%_r.length]===-1;)r++;return 1-r}),Zc=_r.map((e,t)=>{let r=0;for(;_r[(t-r+_r.length)%_r.length]===-1;)r++;return Number(Math.pow(Nm,1+r).toFixed(4))}),Im=R.MF_NOGRAVITY|R.MF_MISSILE|R.MF_SPAWNCEILING;function el(e){return!(e.player||e.removed||e.state===0||e.flags&R.MF_NOSECTOR)}function km(e,t,r){if(e.flags&Im||e.type===W.MT_BLOOD||e.z>e.floorZ)return 0;let n=Math.max(0,t-r);if(n===0)return 0;let a=e.z/65536,o=e.ceilingZ/65536,i=Math.max(0,o-(a+r));return Math.min(n,i)}function zc(e,t,r,n,a,o,i,s,l){let c=0,f=[];for(let p of e){let m=p.thingList;for(;m;){if(!el(m)){m=m.snext;continue}let S=lt[m.state],g=t.get(kn[S.sprite])?.frames[S.frame];if(!g){m=m.snext;continue}let u=g.rotate?Cm(m.angle/4294967296*Math.PI*2,Math.atan2(m.y-o,m.x-a)):0,h=g.lump[u],_=h>=0?n(r.lumps[h].name):void 0;if(_===void 0){h>=0&&l&&l(h,r.lumps[h].name),m=m.snext;continue}let v=m.x/65536,F=m.z/65536+km(m,g.height[u],g.topOffset[u]),H=tn(m.y/65536),te=m.flags&R.MF_COUNTKILL?2:m.flags&R.MF_SPECIAL?3:4,O=(m.flags&R.MF_SHADOW)!==0,y=(g.flip[u]?1:0)|(O?2:0)|te<<2|u<<5|m.type<<8,T=S.fullbright?-1:Math.max(0,Math.min(15,(m.sector?.lightLevel??255)>>4));if(O){let B=(m.x-a)/65536,E=(m.y-o)/65536;f.push({x:v,y:F,z:H,layer:_,flags:y,light:T,distSq:B*B+E*E})}else if(c<s){let B=c*6;i[B+0]=v,i[B+1]=F,i[B+2]=H,i[B+3]=_,i[B+4]=y,i[B+5]=T,c++}m=m.snext}}let d=0;if(f.length>0&&c<s){f.sort((m,S)=>S.distSq-m.distSq);let p=Math.min(f.length,s-c);for(let m=0;m<p;m++){let S=f[m],x=(c+m)*6;i[x+0]=S.x,i[x+1]=S.y,i[x+2]=S.z,i[x+3]=S.layer,i[x+4]=S.flags,i[x+5]=S.light}d=p}return{opaqueCount:c,fuzzCount:d}}function nl(e,t,r,n){let a=1/(r-n);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,n*a,-1,0,0,n*r*a,0])}function rl(e,t,r,n){let a=1/(r-n);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,(n+r)*a,-1,0,0,2*n*r*a,0])}function al(e,t,r){let n=Yc(Dm(e,t)),a=Yc(Vc(r,n)),o=Vc(n,a);return new Float32Array([a[0],o[0],n[0],0,a[1],o[1],n[1],0,a[2],o[2],n[2],0,-tl(a,e),-tl(o,e),-tl(n,e),1])}function ol(e,t){let r=new Float32Array(16);for(let n=0;n<4;n++)for(let a=0;a<4;a++)r[n*4+a]=e[a]*t[n*4]+e[4+a]*t[n*4+1]+e[8+a]*t[n*4+2]+e[12+a]*t[n*4+3];return r}var Dm=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],tl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Vc=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Yc(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var Fn=320,yn=200,pa=168,Fm=100,Om=1.2,ho=4/3;function Kc(e){let t=e.damageCount,r=e.powers[1]|0;if(r>0){let a=12-(r>>6);a>t&&(t=a)}if(t>0){let a=t+7>>3;return a>=8&&(a=7),a+1}if(e.bonusCount>0){let a=e.bonusCount+7>>3;return a>=4&&(a=3),a+9}let n=e.powers[3]|0;return n>128||n>0&&(n&8)!==0?13:0}function jc(e,t,r){let n=Math.max(1,e),a=Math.max(1,t),o=n/a,i=r?pa:yn,s=i/yn,l,c,f;o>=ho?(c=a,l=a*ho,f=0):(l=n,c=n/ho,f=(a-c)*.5);let d=0,p=Math.max(0,Math.min(a-1,Math.round(f))),m=n,S=Math.max(1,Math.min(a-p,Math.round(c*s))),x=m/S,g=i*.5/(Fn*.5),u=g*x*Om;return{vpX:d,vpY:p,vpW:m,vpH:S,vpAspect:x,tanHalfX:u,tanHalfY:g,hudScaleX:l/n,hudScaleY:c/a,viewOffsetY:p/a,viewScaleY:S/a}}function Xc(e,t,r,n=yn-pa){if(!t||r<=0||n<=0||e>=1-1e-6)return[];let a=Fn*.5*(1/Math.max(1e-4,e)-1),o=Math.ceil((a+.001)/r),i=[];for(let s=0;s<o;s++)i.push({side:"left",x:-(s+1)*r,y:pa,w:r,h:n});for(let s=0;s<o;s++)i.push({side:"right",x:Fn+s*r,y:pa,w:r,h:n});return i}function qc(e,t,r,n){let a=r?pa/2-Fm:0,o=r?pa:yn,i=e.powers[2]|0,s=i>128||i>0&&(i&8)!==0,l;if(n>=0)l=n;else if(lt[t.state]?.fullbright)l=0;else{let c=e.mo?.sector?.lightLevel??255,d=(15-Math.max(0,Math.min(15,(c>>4)+e.extraLight)))*4;l=Math.max(0,Math.min(31,d-23))}return{x:t.sx/65536,y:t.sy/65536+a,clipBottom:o,cmapRow:l,fuzz:s}}function il(e,t,r,n,a){if(r<=0||n<=0)return null;if(a===void 0||t+n<=a)return{x:e,y:t,w:r,h:n,vMax:1};if(t>=a)return null;let o=a-t;return{x:e,y:t,w:r,h:o,vMax:o/n}}var $n=null;function $c(e){$n=e}function L(e,t){$n?.startSound(e,t)}function Qc(e){$n?.stopSound?.(e)}function Zr(e){$n?.updateSounds?.(e)}function So(e){$n?.start?.(e)}function Jc(){$n?.pauseSound?.()}function e1(){$n?.resumeSound?.()}function ha(e,t){$n?.changeMusic(e,t)}function t1(){$n?.stopMusic()}var go=35,Um=9,Gm=[30,75,120,90,165,180,180,30,165],Hm=[90,90,90,120,90,360,240,30,170],Bm=[90,45,90,150,90,90,165,30,135],Wm=[Gm,Hm,Bm],Zm=[30,90,120,120,90,150,120,120,270,90,210,150,150,150,210,150,420,150,210,150,240,150,180,150,150,300,330,420,300,180,120,30];function a1(e){let t=/^E(\d)M(\d)$/i.exec(e);if(t){let n=parseInt(t[1],10),a=parseInt(t[2],10);return Wm[n-1]?.[a-1]??0}let r=/^MAP(\d\d)$/i.exec(e);if(r){let n=parseInt(r[1],10);return Zm[n-1]??0}return 0}function o1(e,t){let r=/^E(\d)M(\d)$/i.exec(e);if(r){let a=parseInt(r[1],10),o=parseInt(r[2],10);return t?`E${a}M9`:o===9?`E${a}M${a===1?4:a===2?6:a===3?7:a===4?3:4}`:o===8?`E${a}M1`:`E${a}M${o+1}`}let n=/^MAP(\d\d)$/i.exec(e);if(n){let a=parseInt(n[1],10);if(t){if(a===15)return"MAP31";if(a===31)return"MAP32"}return a===31||a===32?"MAP16":`MAP${String(a+1).padStart(2,"0")}`}return e}function yi(e,t){return Math.floor(100*e/Math.max(1,t))}var n1=2,gi=50,Sa=50,xi=16,bi=168,zm=4,Vm=[[185,164],[148,143],[69,122],[209,102],[116,89],[166,55],[71,56],[135,29],[71,24]],_i=[[224,104],[184,160],[112,136],[72,112],[88,96],[64,48],[192,40],[136,16],[80,16],[64,24]],r1=go/3|0,i1=3,vi=e=>e<10?"0"+e:""+e;function s1(){let e=["WIMAP0","WIF","WIENTER","WIOSTK","WIOSTI","WISCRT2","WITIME","WIPAR","WIPCNT","WICOLON","WIMINUS","WISUCKS","WISPLAT","WIURH0","WIURH1"];for(let t=0;t<=9;t++)e.push("WINUM"+t);for(let t=0;t<Um;t++)e.push("WILV0"+t);for(let t=0;t<_i.length;t++)for(let r=0;r<i1;r++)e.push("WIA0"+vi(t)+vi(r));return e}function l1(){let e=_i.map(()=>({ctr:-1,nexttic:0})),t=0,r="stat",n=!1,a=0,o=0,i=!1,s=!1,l=0,c=0,f=0,d=0,p=0,m=1,S=go,x=-1,g=-1,u=-1,h=-1,_=-1,v=0,F=!0,H={done:!1,start:B,tick:U,advance:E,draw:G};function te(){for(let I=0;I<e.length;I++)e[I].ctr=-1,e[I].nexttic=t+1+I*7%r1}function O(){for(let I of e)t>=I.nexttic&&(++I.ctr>=i1&&(I.ctr=0),I.nexttic=t+r1)}function y(){r="stat",n=!1,m=1,x=g=u=h=_=-1,S=go,te()}function T(){r="next",n=!1,v=zm*go,te()}function B(I){a=I.last,o=I.next,i=I.episodeEnd??!1,s=I.didsecret??!1,l=I.kills,c=I.items,f=I.secret,d=I.time,p=I.par,t=0,H.done=!1,y()}function E(){n=!0}function Se(){O(),n&&m!==10&&(n=!1,x=l,g=c,u=f,h=d,_=p,L(null,"sfx_barexp"),m=10),m===2?(x+=2,t&3||L(null,"sfx_pistol"),x>=l&&(x=l,L(null,"sfx_barexp"),m++)):m===4?(g+=2,t&3||L(null,"sfx_pistol"),g>=c&&(g=c,L(null,"sfx_barexp"),m++)):m===6?(u+=2,t&3||L(null,"sfx_pistol"),u>=f&&(u=f,L(null,"sfx_barexp"),m++)):m===8?(t&3||L(null,"sfx_pistol"),h+=3,h>=d&&(h=d),_+=3,_>=p&&(_=p,h>=d&&(L(null,"sfx_barexp"),m++))):m===10?n&&(L(null,"sfx_sgcock"),i?(r="done",H.done=!0):T()):m&1&&(--S||(m++,S=go,m===2?x=0:m===4?g=0:m===6?u=0:m===8&&(h=0,_=0)))}function C(){O(),!--v||n?(r="done",H.done=!0):F=(v&31)<20}function U(){t++,r==="stat"?Se():r==="next"&&C()}function G(I){let K=[{name:"WIMAP0",x:0,y:0}];for(let oe=0;oe<e.length;oe++)e[oe].ctr>=0&&K.push({name:"WIA0"+vi(oe)+vi(e[oe].ctr),x:_i[oe][0],y:_i[oe][1]});return r==="next"?j(K,I):N(K,I),K}function X(I,K,oe,Z){let D=K.get(oe),ee=D?D.width:0,se=D?D.height:0;return I.push({name:oe,x:(320-ee)/2|0,y:Z}),se}function Q(I,K,oe,Z,D,ee){let se=K.get("WINUM0")?.width??0;if(ee<0)if(D===0)ee=1;else{ee=0;let ue=D;for(;ue;)ue=ue/10|0,ee++}let Ne=D<0;for(Ne&&(D=-D);ee-- >0;)oe-=se,I.push({name:"WINUM"+D%10,x:oe,y:Z}),D=D/10|0;return Ne&&(oe-=8,I.push({name:"WIMINUS",x:oe,y:Z})),oe}function Ee(I,K,oe,Z,D){D<0||(I.push({name:"WIPCNT",x:oe,y:Z}),Q(I,K,oe,Z,D,-1))}function M(I,K,oe,Z,D){if(D<0)return;let ee=K.get("WICOLON")?.width??0;if(D<=3599){let se=1;do{let Ne=(D/se|0)%60;oe=Q(I,K,oe,Z,Ne,2)-ee,se*=60,(se===60||(D/se|0)>0)&&I.push({name:"WICOLON",x:oe,y:Z})}while((D/se|0)>0)}else{let se=K.get("WISUCKS")?.width??0;I.push({name:"WISUCKS",x:oe-se,y:Z})}}function N(I,K){let Z=3*(K.get("WINUM0")?.height??0)/2|0,D=n1,ee=X(I,K,"WILV0"+a,D);D+=5*ee/4|0,X(I,K,"WIF",D);let se=320-gi;I.push({name:"WIOSTK",x:gi,y:Sa}),Ee(I,K,se,Sa,x),I.push({name:"WIOSTI",x:gi,y:Sa+Z}),Ee(I,K,se,Sa+Z,g),I.push({name:"WISCRT2",x:gi,y:Sa+2*Z}),Ee(I,K,se,Sa+2*Z,u),I.push({name:"WITIME",x:xi,y:bi}),M(I,K,160-xi,bi,h),I.push({name:"WIPAR",x:160+xi,y:bi}),M(I,K,320-xi,bi,_)}function k(I,K,oe,Z){let[D,ee]=Vm[oe];for(let se of Z){let Ne=K.get(se);if(!Ne)continue;let ue=D-Ne.leftOffset,Re=ee-Ne.topOffset;if(ue>=0&&ue+Ne.width<320&&Re>=0&&Re+Ne.height<200){I.push({name:se,x:D,y:ee});return}}}function j(I,K){let oe=a===8?o-1:a;for(let ee=0;ee<=oe;ee++)k(I,K,ee,["WISPLAT"]);s&&k(I,K,8,["WISPLAT"]),F&&k(I,K,o,["WIURH0","WIURH1"]);let Z=n1,D=X(I,K,"WIENTER",Z);Z+=5*D/4|0,X(I,K,"WILV0"+o,Z)}return H}var sl=`Once you beat the big badasses and
clean out the moon base you're supposed
to win, aren't you? Aren't you? Where's
your fat reward and ticket home? What
the hell is this? It's not supposed to
end this way!

It stinks like rotten meat, but looks
like the lost Deimos base.  Looks like
you're stuck on The Shores of Hell.
The only way out is through.

To continue the DOOM experience, play
The Shores of Hell and its amazing
sequel, Inferno!`,Ym=`You've done it! The hideous cyber-
demon lord that ruled the lost Deimos
moon base has been slain and you
are triumphant! But ... where are
you? You clamber to the edge of the
moon and look down to see the awful
truth.

Deimos floats above Hell itself!
You've never heard of anyone escaping
from Hell, but you'll make the bastards
sorry they ever heard of you! Quickly,
you rappel down to  the surface of
Hell.

Now, it's on to the final chapter of
DOOM! -- Inferno.`,Km=`The loathsome spiderdemon that
masterminded the invasion of the moon
bases and caused so much death has had
its ass kicked for all time.

A hidden doorway opens and you enter.
You've proven too tough for Hell to
contain, and now Hell at last plays
fair -- for you emerge from the door
to see the green fields of Earth!
Home at last.

You wonder what's been happening on
Earth while you were battling evil
unleashed. It's good that no Hell-
spawn could have come through that
door with you ...`,jm=`the spider mastermind must have sent forth
its legions of hellspawn before your
final confrontation with that terrible
beast from hell.  but you stepped forward
and brought forth eternal damnation and
suffering upon the horde as a true hero
would in the face of something so evil.

besides, someone was gonna pay for what
happened to daisy, your pet rabbit.

but now, you see spread before you more
potential pain and gibbitude as a nation
of demons run amok among our cities.

next stop, hell on earth!`,Xm=[sl,Ym,Km,jm],c1=["FLOOR4_8","SFLR6_1","MFLR8_4","MFLR8_3"];function u1(){return[...c1]}function f1(){return["HELP2","CREDIT","VICTORY2","ENDPIC"]}function m1(){let e=0,t=0,r=!1,n="FLOOR4_8",a="HELP2",o=sl,i=!1;function s(){let c=Math.floor((t-10)/3);return c<=0?0:c>o.length?o.length:c}function l(){e=1,t=0,i=!0}return{get stage(){return e},get count(){return t},get done(){return r},get flat(){return n},get splash(){return a},get text(){return o},get visibleChars(){return s()},start(c={}){let f=Math.max(1,Math.min(4,c.episode??1)),d=c.shareware??!0;e=0,t=0,r=!1,i=!1,o=Xm[f-1]??sl,n=c1[f-1]??"FLOOR4_8",f===1?a=d?"HELP2":"CREDIT":f===2?a="VICTORY2":f===4?a="ENDPIC":a="CREDIT"},tick(){r||(t++,e===0&&t>o.length*3+250&&l())},advance(){r||(e===0?s()<o.length?t=10+o.length*3:l():r=!0)},consumeWipe(){return i?(i=!1,!0):!1},draw(c){if(e===1)return[{name:c.has(a)?a:c.has("CREDIT")?"CREDIT":"HELP2",x:0,y:0}];let f=[],d=c.has(n)?n:"FLOOR4_8";if(c.has(d))for(let x=0;x<200;x+=64)for(let g=0;g<320;g+=64)f.push({name:d,x:g,y:x});let p=10,m=10,S=s();for(let x=0;x<S;x++){let g=o[x];if(g===`
`){p=10,m+=11;continue}let u=g.toUpperCase().charCodeAt(0);if(u<33||u>95){p+=4;continue}let h=`STCFN${String(u).padStart(3,"0")}`,_=c.get(h);if(!_){p+=4;continue}p+_.width>320||(f.push({name:h,x:p,y:m}),p+=_.width)}return f}}}var d1="webgpu-doom:options:v1",pn=Object.freeze({sfxVol:8,musVol:8,screenSize:7,messagesOn:!0,detail:0,gamma:0}),xo=(e,t,r,n)=>{if(typeof e!="number"||!Number.isFinite(e))return n;let a=Math.round(e);return a<t?t:a>r?r:a};function Ai(e){if(!e||typeof e!="object")return{...pn};let t=e;return{sfxVol:xo(t.sfxVol,0,15,pn.sfxVol),musVol:xo(t.musVol,0,15,pn.musVol),screenSize:xo(t.screenSize,0,8,pn.screenSize),messagesOn:typeof t.messagesOn=="boolean"?t.messagesOn:pn.messagesOn,detail:xo(t.detail,0,1,pn.detail),gamma:xo(t.gamma,0,4,pn.gamma)}}function p1(){try{return typeof globalThis<"u"&&"localStorage"in globalThis?globalThis.localStorage:null}catch{return null}}function h1(e=p1()){if(!e)return{...pn};try{let t=e.getItem(d1);return t?Ai(JSON.parse(t)):{...pn}}catch{return{...pn}}}function S1(e,t=p1()){if(t)try{t.setItem(d1,JSON.stringify(Ai(e)))}catch{}}function g1(){return["BRDR_TL","BRDR_T","BRDR_TR","BRDR_L","BRDR_R","BRDR_BL","BRDR_B","BRDR_BR"]}function x1(){return["FLOOR7_2","GRNROCK"]}function b1(e){let r=Math.max(0,Math.min(8,Math.round(e)))+3;if(r>=11)return{screenblocks:11,x:0,y:0,w:320,h:200,bordered:!1,statusBar:!1};if(r===10)return{screenblocks:10,x:0,y:0,w:320,h:168,bordered:!1,statusBar:!0};let n=r*32,a=Math.floor(r*168/10)&-8,o=320-n>>1,i=168-a>>1;return{screenblocks:r,x:o,y:i,w:n,h:a,bordered:!0,statusBar:!0}}function _1(e,t,r=!1){if(!e.bordered)return[];let n=[],a=r&&t.has("GRNROCK")?"GRNROCK":t.has("FLOOR7_2")?"FLOOR7_2":"GRNROCK";if(t.has(a))for(let o=0;o<168;o+=64)for(let i=0;i<320;i+=64)n.push({name:a,x:i,y:o});for(let o=0;o<e.w;o+=8)n.push({name:"BRDR_T",x:e.x+o,y:e.y-8}),n.push({name:"BRDR_B",x:e.x+o,y:e.y+e.h});for(let o=0;o<e.h;o+=8)n.push({name:"BRDR_L",x:e.x-8,y:e.y+o}),n.push({name:"BRDR_R",x:e.x+e.w,y:e.y+o});return n.push({name:"BRDR_TL",x:e.x-8,y:e.y-8}),n.push({name:"BRDR_TR",x:e.x+e.w,y:e.y-8}),n.push({name:"BRDR_BL",x:e.x-8,y:e.y+e.h}),n.push({name:"BRDR_BR",x:e.x+e.w,y:e.y+e.h}),n}function v1(e,t=!0){switch((e%6+6)%6){case 0:return{kind:"page",name:"TITLEPIC",tics:170};case 1:return{kind:"demo",num:1};case 2:return{kind:"page",name:"CREDIT",tics:200};case 3:return{kind:"demo",num:2};case 4:return{kind:"page",name:t?"HELP2":"CREDIT",tics:200};default:return{kind:"demo",num:3}}}var qm=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","OSLeft","OSRight","CapsLock","NumLock","ScrollLock","ContextMenu"]);function Ti(e){return qm.has(e)}function y1(e){if(e.code==="F12"||e.metaKey)return!0;let t=e.key??"";return!!(e.ctrlKey&&t.length===1||e.altKey&&(e.code==="Tab"||e.code==="F4"||e.code==="ArrowLeft"||e.code==="ArrowRight"))}var A1=["#000000","#0000aa","#00aa00","#00aaaa","#aa0000","#aa00aa","#aa5500","#aaaaaa","#555555","#5555ff","#55ff55","#55ffff","#ff5555","#ff55ff","#ffff55","#ffffff"],$m=" \u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0 ";function Qm(e){let t=[];for(let r=0;r<25;r++){let n=[];for(let a=0;a<80;a++){let o=(r*80+a)*2,i=o<e.length?e[o]:32,s=o+1<e.length?e[o+1]:7;n.push({ch:$m[i]??" ",fg:A1[s&15],bg:A1[s>>4&7],blink:(s&128)!==0})}t.push(n)}return t}function T1(e,t){document.getElementById("endoom-overlay")?.remove();let n=document.createElement("div");n.id="endoom-overlay",n.style.cssText="position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;cursor:pointer;user-select:none;";let a=document.createElement("pre");a.style.cssText='margin:0;padding:8px 10px;background:#000;font:bold min(1.5vw,16px)/1.0 "Courier New",Courier,monospace;letter-spacing:0;border:1px solid #333;box-shadow:0 0 24px rgba(0,0,0,0.9);';let o=Qm(e);for(let f=0;f<o.length;f++){let d=document.createElement("div"),p=o[f],m=0;for(;m<p.length;){let{fg:S,bg:x}=p[m],g=p[m].ch,u=m+1;for(;u<p.length&&p[u].fg===S&&p[u].bg===x;)g+=p[u].ch,u++;let h=document.createElement("span");h.style.color=S,h.style.backgroundColor=x,h.textContent=g,d.appendChild(h),m=u}a.appendChild(d)}let i=document.createElement("div");i.style.cssText="margin-top:14px;color:#aaa;font:13px/1.4 monospace;letter-spacing:0.04em;",i.textContent="Press any key or click to return to DOOM",n.appendChild(a),n.appendChild(i),document.body.appendChild(n);let s=!1,l=()=>{s||(s=!0,removeEventListener("keydown",c,!0),n.remove(),t())},c=f=>{f.code==="F12"||f.metaKey||f.ctrlKey&&f.key.length===1||f.code==="ShiftLeft"||f.code==="ShiftRight"||f.code==="ControlLeft"||f.code==="ControlRight"||f.code==="AltLeft"||f.code==="AltRight"||f.code==="MetaLeft"||f.code==="MetaRight"||(f.preventDefault(),f.stopImmediatePropagation(),l())};return n.addEventListener("mousedown",f=>{f.preventDefault(),f.stopPropagation(),l()}),addEventListener("keydown",c,!0),()=>{s||(s=!0,removeEventListener("keydown",c,!0),n.remove())}}function P1(e){if(e.length<16||e[0]!==77||e[1]!==85||e[2]!==83)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),r=t.getUint16(4,!0),n=t.getUint16(6,!0),a=t.getUint16(12,!0),o=[];for(let i=0;i<a;i++)o.push(t.getUint16(16+i*2,!0));return{score:e.subarray(n,n+r),instruments:o}}var xa=65536,Pi=200,ga=1200,ll=96/128,cl=15/127,Jm=8,E1=.45,L1=.8,ed=new Set(["sfx_itemup","sfx_tink"]),td={sfx_telept:32,sfx_pldeth:32,sfx_pdiehi:32,sfx_brsdth:32,sfx_cybdth:32,sfx_spidth:32,sfx_bspdth:32,sfx_vildth:32,sfx_kntdth:32,sfx_pedth:32,sfx_skedth:32,sfx_flame:32,sfx_flamst:32,sfx_barexp:60,sfx_tink:60,sfx_getpow:60,sfx_radio:60,sfx_pistol:64,sfx_shotgn:64,sfx_sgcock:64,sfx_dshtgn:64,sfx_dbopn:64,sfx_dbload:64,sfx_dbcls:64,sfx_chgun:64,sfx_plasma:64,sfx_bfg:64,sfx_rlaunc:64,sfx_punch:64,sfx_sawup:64,sfx_sawful:64,sfx_sawhit:64,sfx_rxplod:70,sfx_firsht:70,sfx_firxpl:70,sfx_sklatk:70,sfx_sgtatk:70,sfx_skepch:70,sfx_vilatk:70,sfx_claw:70,sfx_skeswg:70,sfx_hoof:70,sfx_metal:70,sfx_manatk:70,sfx_mandth:70,sfx_skeact:70,sfx_skesit:70,sfx_skeatk:70,sfx_sssit:70,sfx_ssdth:70,sfx_keenpn:70,sfx_keendt:70,sfx_bospit:70,sfx_boscub:70,sfx_bossit:70,sfx_bospn:70,sfx_bosdth:70,sfx_podth1:70,sfx_podth2:70,sfx_podth3:70,sfx_bgdth1:70,sfx_bgdth2:70,sfx_sgtdth:70,sfx_cacdth:70,sfx_skldth:70,sfx_swtchn:78,sfx_swtchx:78,sfx_slop:78,sfx_itemup:78,sfx_wpnup:78,sfx_noway:78,sfx_brssit:90,sfx_spisit:90,sfx_bspsit:90,sfx_kntsit:90,sfx_vilsit:90,sfx_mansit:90,sfx_pesit:90,sfx_cybsit:92,sfx_plpain:96,sfx_dmpain:96,sfx_popain:96,sfx_vipain:96,sfx_mnpain:96,sfx_pepain:96,sfx_oof:96,sfx_posit1:98,sfx_posit2:98,sfx_posit3:98,sfx_bgsit1:98,sfx_bgsit2:98,sfx_sgtsit:98,sfx_cacsit:98,sfx_pstart:100,sfx_pstop:100,sfx_doropn:100,sfx_dorcls:100,sfx_bdopn:100,sfx_bdcls:100,sfx_itmbk:100,sfx_bspwlk:100,sfx_vilact:100,sfx_sawidl:118,sfx_stnmov:119,sfx_posact:120,sfx_bgact:120,sfx_dmact:120,sfx_bspact:120};function nd(e){return typeof e=="string"&&e.length>4&&e!=="sfx_None"&&e.startsWith("sfx_")}function rd(e){return e==="sfx_chgun"?"DSPISTOL":"DS"+e.slice(4).toUpperCase()}function ad(e){return td[e]??64}function od(e){return ed.has(e)}function id(e){if(!e)return!1;let t=/^E\d+M(\d+)$/i.exec(e);if(t)return parseInt(t[1],10)===8;let r=/^MAP(\d+)$/i.exec(e);return r?parseInt(r[1],10)===8:!1}function w1(e){return e("D_INTROA")?"D_INTROA":e("D_INTRO")?"D_INTRO":"D_DM2TTL"}function C1(e){return e("MAP01")&&e("D_DM2INT")?"D_DM2INT":"D_INTER"}function N1(e){return e("MAP01")&&e("D_READ_M")?"D_READ_M":"D_VICTOR"}function I1(e){return"D_"+e}function sd(e){if(e.byteLength<8)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(t.getUint16(0,!0)!==3)return null;let r=t.getUint16(2,!0),n=r>=3e3&&r<=192e3?r:11025,a=t.getUint32(4,!0),o=8,i=Math.min(8+a,e.byteLength);i-o>32&&(o+=16,i-=16);let s=i-o;if(s<=0)return null;let l=new Float32Array(s);for(let c=0;c<s;c++)l[c]=(e[o+c]-128)/128;return{sampleRate:n,samples:l}}function M1(e,t,r){if(!e||e.player)return{audible:!0,vol:1,pan:0};let n=e.x/xa-t.x,a=e.y/xa-t.y,o=Math.hypot(n,a),i;if(r)if(o<=Pi)i=1;else if(o>=ga)i=cl;else{let c=(ga-o)/(ga-Pi);i=cl+(1-cl)*c}else{if(o>ga)return{audible:!1,vol:0,pan:0};i=o<=Pi?1:(ga-o)/(ga-Pi)}if(n===0&&a===0)return{audible:!0,vol:i,pan:0};let s=Math.atan2(a,n)-t.angle/4294967296*Math.PI*2,l=Math.max(-ll,Math.min(ll,-Math.sin(s)*ll));return{audible:!0,vol:i,pan:l}}var ul=class{channels=[];seqCounter=0;lx=0;ly=0;lang=0;listenerObj=null;bossMap=!1;get activeCount(){return this.channels.length}getActiveChannels(){return this.channels}isBossMapActive(){return this.bossMap}setListener(t,r,n){this.listenerObj=null,this.lx=t/xa,this.ly=r/xa,this.lang=n}currentListener(){return this.listenerObj&&(this.lx=this.listenerObj.x/xa,this.ly=this.listenerObj.y/xa,this.lang=this.listenerObj.angle),{x:this.lx,y:this.ly,angle:this.lang}}start(t){this.stopAll(),this.bossMap=id(t)}stopAll(){let t=this.channels;this.channels=[];for(let r of t)r.handle.stop()}stopSound(t){for(let r=this.channels.length-1;r>=0;r--)if(this.channels[r].origin===t){let[n]=this.channels.splice(r,1);n.handle.stop()}}effectivePriority(t,r){return ad(t)+Math.round((1-Math.max(0,Math.min(1,r)))*64)}startSound(t,r,n,a){if(!nd(r))return!1;let o=M1(t,this.currentListener(),this.bossMap);if(!o.audible||!n(r))return!1;if(od(r)){for(let d=this.channels.length-1;d>=0;d--)if(this.channels[d].sfx===r){let[p]=this.channels.splice(d,1);p.handle.stop()}}t!==null&&this.stopSound(t);let i=this.effectivePriority(r,o.vol);if(this.channels.length>=Jm){let d=-1;for(let m=0;m<this.channels.length;m++){let S=this.channels[m];(d<0||S.effPriority>this.channels[d].effPriority||S.effPriority===this.channels[d].effPriority&&S.seq<this.channels[d].seq)&&(d=m)}if(d<0||this.channels[d].effPriority<i)return!1;let[p]=this.channels.splice(d,1);p.handle.stop()}let s=++this.seqCounter,l=null,c=()=>{if(!l)return;let d=this.channels.indexOf(l);d>=0&&this.channels.splice(d,1)},f=a(r,o.vol,o.pan,c);return f?(l={origin:t,sfx:r,vol:o.vol,pan:o.pan,effPriority:i,seq:s,handle:f},this.channels.push(l),!0):!1}updateSounds(t){t&&(this.listenerObj=t);let r=this.currentListener();for(let n=this.channels.length-1;n>=0;n--){let a=this.channels[n];if(!a.origin||a.origin.player)continue;let o=M1(a.origin,r,this.bossMap);if(!o.audible){this.channels.splice(n,1),a.handle.stop();continue}a.vol=o.vol,a.pan=o.pan,a.effPriority=this.effectivePriority(a.sfx,o.vol),a.handle.setGain(o.vol),a.handle.setPan(o.pan)}}},R1=e=>Math.max(0,Math.min(1,e));function k1(e){let t=new AudioContext,r=t.createGain();r.gain.value=E1,r.connect(t.destination);let n=new ul,a=new Map,o=null,i="",s=!0,l=!1,c=null;if(e.checkNumForName("GENMIDI")>=0){let O=c=t.createGain();O.gain.value=L1,O.connect(t.destination);let y=e.lump("GENMIDI").slice(),T=import.meta.url.replace(/[^/]*$/,"music-worklet.js");t.audioWorklet.addModule(T).then(()=>{let B=new AudioWorkletNode(t,"music-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{genmidi:y}});B.connect(O),o=B.port,x()}).catch(B=>console.error("music worklet failed to load",B))}let f=!1,d=typeof document<"u"?document.hidden:!1,p="",m=!0,S=!1;function x(){if(!o||!f||!p||S||e.checkNumForName(p)<0)return;let O=P1(e.lump(p));if(!O)return;let y=O.score.slice();o.postMessage({type:"play",score:y.buffer,loop:m},[y.buffer]),l&&o.postMessage({type:"pause"}),i=p,s=m,S=!0}function g(O,y){O===i&&y===s&&y&&S||(p=O,m=y,S=!1,f&&x())}function u(){p="",i="",S=!1,o?.postMessage({type:"stop"})}function h(){l=!0,o?.postMessage({type:"pause"})}function _(){l=!1,o?.postMessage({type:"resume"}),f&&!d&&t.state==="suspended"&&t.resume().then(()=>{d||x()}).catch(()=>{})}function v(){f=!0,!d&&t.state==="suspended"&&t.resume().then(()=>{d||x()}).catch(()=>{}),x()}typeof document<"u"&&document.addEventListener("visibilitychange",()=>{d=document.hidden,d?t.state==="running"&&t.suspend().catch(()=>{}):f&&t.state==="suspended"&&t.resume().then(()=>{d||x()}).catch(()=>{})});function F(O){let y=a.get(O);if(y!==void 0)return y;let T=null,B=rd(O);if(e.checkNumForName(B)>=0){let E=sd(e.lump(B));E&&(T=t.createBuffer(1,E.samples.length,E.sampleRate),T.getChannelData(0).set(E.samples))}return a.set(O,T),T}function H(O,y){!f||d||n.startSound(O,y,T=>F(T)!==null,(T,B,E,Se)=>{let C=F(T);if(!C)return null;let U=t.createBufferSource();U.buffer=C;let G=t.createGain();G.gain.value=B;let X=t.createStereoPanner();X.pan.value=E,U.connect(G).connect(X).connect(r);let Q=!1,Ee=()=>{if(!Q){Q=!0;try{U.disconnect()}catch{}try{G.disconnect()}catch{}try{X.disconnect()}catch{}}};return U.onended=()=>{Ee(),Se()},U.start(),{setGain(M){Q||(G.gain.value=M)},setPan(M){Q||(X.pan.value=M)},stop(){if(!Q){U.onended=null;try{U.stop()}catch{}Ee()}}}})}return $c({startSound:H,stopSound:O=>n.stopSound(O),updateSounds:O=>n.updateSounds(O),start:O=>n.start(O),pauseSound:h,resumeSound:_,changeMusic:g,stopMusic:u}),{setListener(O,y,T){n.setListener(O,y,T)},updateSounds(O){n.updateSounds(O)},stopAllSfx(){n.stopAll()},pause:h,resume:_,unlock:v,changeMusic:g,stopMusic:u,setSfxVolume(O){r.gain.value=R1(O)*E1},setMusicVolume(O){c&&(c.gain.value=R1(O)*L1)},getActiveSfxCount(){return n.activeCount},getCurrentMusic(){return i||p}}}var $e=new Int32Array([25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3541,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5748,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22433,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30426,30471,30515,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36555,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40300,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47860,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50065,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53911,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54308,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64601,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65534,65534,65534,65533,65533,65532,65532,65531,65531,65530,65530,65529,65528,65527,65527,65526,65525,65524,65523,65522,65521,65520,65519,65518,65516,65515,65514,65513,65511,65510,65508,65507,65505,65504,65502,65501,65499,65497,65496,65494,65492,65490,65488,65486,65484,65482,65480,65478,65476,65474,65472,65470,65467,65465,65463,65460,65458,65455,65453,65450,65448,65445,65442,65440,65437,65434,65431,65429,65426,65423,65420,65417,65414,65411,65408,65404,65401,65398,65395,65391,65388,65385,65381,65378,65374,65371,65367,65363,65360,65356,65352,65349,65345,65341,65337,65333,65329,65325,65321,65317,65313,65309,65305,65300,65296,65292,65287,65283,65279,65274,65270,65265,65260,65256,65251,65246,65242,65237,65232,65227,65222,65217,65212,65207,65202,65197,65192,65187,65182,65177,65171,65166,65161,65155,65150,65144,65139,65133,65128,65122,65117,65111,65105,65099,65094,65088,65082,65076,65070,65064,65058,65052,65046,65040,65033,65027,65021,65015,65008,65002,64995,64989,64982,64976,64969,64963,64956,64949,64943,64936,64929,64922,64915,64908,64902,64895,64887,64880,64873,64866,64859,64852,64844,64837,64830,64822,64815,64808,64800,64793,64785,64777,64770,64762,64754,64747,64739,64731,64723,64715,64707,64699,64691,64683,64675,64667,64659,64651,64642,64634,64626,64617,64609,64600,64592,64584,64575,64566,64558,64549,64540,64532,64523,64514,64505,64496,64487,64478,64469,64460,64451,64442,64433,64424,64414,64405,64396,64387,64377,64368,64358,64349,64339,64330,64320,64310,64301,64291,64281,64271,64261,64252,64242,64232,64222,64212,64202,64192,64181,64171,64161,64151,64140,64130,64120,64109,64099,64088,64078,64067,64057,64046,64035,64025,64014,64003,63992,63981,63971,63960,63949,63938,63927,63915,63904,63893,63882,63871,63859,63848,63837,63825,63814,63803,63791,63779,63768,63756,63745,63733,63721,63709,63698,63686,63674,63662,63650,63638,63626,63614,63602,63590,63578,63565,63553,63541,63528,63516,63504,63491,63479,63466,63454,63441,63429,63416,63403,63390,63378,63365,63352,63339,63326,63313,63300,63287,63274,63261,63248,63235,63221,63208,63195,63182,63168,63155,63141,63128,63114,63101,63087,63074,63060,63046,63032,63019,63005,62991,62977,62963,62949,62935,62921,62907,62893,62879,62865,62850,62836,62822,62808,62793,62779,62764,62750,62735,62721,62706,62692,62677,62662,62648,62633,62618,62603,62588,62573,62558,62543,62528,62513,62498,62483,62468,62453,62437,62422,62407,62391,62376,62360,62345,62329,62314,62298,62283,62267,62251,62236,62220,62204,62188,62172,62156,62141,62125,62108,62092,62076,62060,62044,62028,62012,61995,61979,61963,61946,61930,61913,61897,61880,61864,61847,61831,61814,61797,61780,61764,61747,61730,61713,61696,61679,61662,61645,61628,61611,61594,61577,61559,61542,61525,61507,61490,61473,61455,61438,61420,61403,61385,61367,61350,61332,61314,61297,61279,61261,61243,61225,61207,61189,61171,61153,61135,61117,61099,61081,61062,61044,61026,61007,60989,60971,60952,60934,60915,60897,60878,60859,60841,60822,60803,60785,60766,60747,60728,60709,60690,60671,60652,60633,60614,60595,60576,60556,60537,60518,60499,60479,60460,60441,60421,60402,60382,60363,60343,60323,60304,60284,60264,60244,60225,60205,60185,60165,60145,60125,60105,60085,60065,60045,60025,60004,59984,59964,59944,59923,59903,59883,59862,59842,59821,59801,59780,59759,59739,59718,59697,59677,59656,59635,59614,59593,59572,59551,59530,59509,59488,59467,59446,59425,59404,59382,59361,59340,59318,59297,59276,59254,59233,59211,59190,59168,59146,59125,59103,59081,59059,59038,59016,58994,58972,58950,58928,58906,58884,58862,58840,58818,58795,58773,58751,58729,58706,58684,58662,58639,58617,58594,58572,58549,58527,58504,58481,58459,58436,58413,58390,58367,58345,58322,58299,58276,58253,58230,58207,58183,58160,58137,58114,58091,58067,58044,58021,57997,57974,57950,57927,57903,57880,57856,57833,57809,57785,57762,57738,57714,57690,57666,57642,57618,57594,57570,57546,57522,57498,57474,57450,57426,57402,57377,57353,57329,57304,57280,57255,57231,57206,57182,57157,57133,57108,57083,57059,57034,57009,56984,56959,56935,56910,56885,56860,56835,56810,56785,56760,56734,56709,56684,56659,56633,56608,56583,56557,56532,56507,56481,56456,56430,56404,56379,56353,56328,56302,56276,56250,56225,56199,56173,56147,56121,56095,56069,56043,56017,55991,55965,55938,55912,55886,55860,55833,55807,55781,55754,55728,55701,55675,55648,55622,55595,55569,55542,55515,55489,55462,55435,55408,55381,55354,55327,55300,55274,55246,55219,55192,55165,55138,55111,55084,55056,55029,55002,54974,54947,54920,54892,54865,54837,54810,54782,54755,54727,54699,54672,54644,54616,54588,54560,54533,54505,54477,54449,54421,54393,54365,54337,54308,54280,54252,54224,54196,54167,54139,54111,54082,54054,54026,53997,53969,53940,53911,53883,53854,53826,53797,53768,53739,53711,53682,53653,53624,53595,53566,53537,53508,53479,53450,53421,53392,53363,53334,53304,53275,53246,53216,53187,53158,53128,53099,53069,53040,53010,52981,52951,52922,52892,52862,52832,52803,52773,52743,52713,52683,52653,52624,52594,52564,52534,52503,52473,52443,52413,52383,52353,52322,52292,52262,52231,52201,52171,52140,52110,52079,52049,52018,51988,51957,51926,51896,51865,51834,51803,51773,51742,51711,51680,51649,51618,51587,51556,51525,51494,51463,51432,51401,51369,51338,51307,51276,51244,51213,51182,51150,51119,51087,51056,51024,50993,50961,50929,50898,50866,50834,50803,50771,50739,50707,50675,50644,50612,50580,50548,50516,50484,50452,50420,50387,50355,50323,50291,50259,50226,50194,50162,50129,50097,50065,50032,5e4,49967,49935,49902,49869,49837,49804,49771,49739,49706,49673,49640,49608,49575,49542,49509,49476,49443,49410,49377,49344,49311,49278,49244,49211,49178,49145,49112,49078,49045,49012,48978,48945,48911,48878,48844,48811,48777,48744,48710,48676,48643,48609,48575,48542,48508,48474,48440,48406,48372,48338,48304,48271,48237,48202,48168,48134,48100,48066,48032,47998,47963,47929,47895,47860,47826,47792,47757,47723,47688,47654,47619,47585,47550,47516,47481,47446,47412,47377,47342,47308,47273,47238,47203,47168,47133,47098,47063,47028,46993,46958,46923,46888,46853,46818,46783,46747,46712,46677,46642,46606,46571,46536,46500,46465,46429,46394,46358,46323,46287,46252,46216,46180,46145,46109,46073,46037,46002,45966,45930,45894,45858,45822,45786,45750,45714,45678,45642,45606,45570,45534,45498,45462,45425,45389,45353,45316,45280,45244,45207,45171,45135,45098,45062,45025,44989,44952,44915,44879,44842,44806,44769,44732,44695,44659,44622,44585,44548,44511,44474,44437,44400,44363,44326,44289,44252,44215,44178,44141,44104,44067,44029,43992,43955,43918,43880,43843,43806,43768,43731,43693,43656,43618,43581,43543,43506,43468,43430,43393,43355,43317,43280,43242,43204,43166,43128,43091,43053,43015,42977,42939,42901,42863,42825,42787,42749,42711,42672,42634,42596,42558,42520,42481,42443,42405,42366,42328,42290,42251,42213,42174,42136,42097,42059,42020,41982,41943,41904,41866,41827,41788,41750,41711,41672,41633,41595,41556,41517,41478,41439,41400,41361,41322,41283,41244,41205,41166,41127,41088,41048,41009,40970,40931,40891,40852,40813,40773,40734,40695,40655,40616,40576,40537,40497,40458,40418,40379,40339,40300,40260,40220,40180,40141,40101,40061,40021,39982,39942,39902,39862,39822,39782,39742,39702,39662,39622,39582,39542,39502,39462,39422,39382,39341,39301,39261,39221,39180,39140,39100,39059,39019,38979,38938,38898,38857,38817,38776,38736,38695,38655,38614,38573,38533,38492,38451,38411,38370,38329,38288,38248,38207,38166,38125,38084,38043,38002,37961,37920,37879,37838,37797,37756,37715,37674,37633,37592,37551,37509,37468,37427,37386,37344,37303,37262,37220,37179,37137,37096,37055,37013,36972,36930,36889,36847,36805,36764,36722,36681,36639,36597,36556,36514,36472,36430,36388,36347,36305,36263,36221,36179,36137,36095,36053,36011,35969,35927,35885,35843,35801,35759,35717,35675,35633,35590,35548,35506,35464,35421,35379,35337,35294,35252,35210,35167,35125,35082,35040,34997,34955,34912,34870,34827,34785,34742,34699,34657,34614,34571,34529,34486,34443,34400,34358,34315,34272,34229,34186,34143,34100,34057,34015,33972,33929,33886,33843,33799,33756,33713,33670,33627,33584,33541,33498,33454,33411,33368,33325,33281,33238,33195,33151,33108,33065,33021,32978,32934,32891,32847,32804,32760,32717,32673,32630,32586,32542,32499,32455,32411,32368,32324,32280,32236,32193,32149,32105,32061,32017,31974,31930,31886,31842,31798,31754,31710,31666,31622,31578,31534,31490,31446,31402,31357,31313,31269,31225,31181,31136,31092,31048,31004,30959,30915,30871,30826,30782,30738,30693,30649,30604,30560,30515,30471,30426,30382,30337,30293,30248,30204,30159,30114,30070,30025,29980,29936,29891,29846,29801,29757,29712,29667,29622,29577,29533,29488,29443,29398,29353,29308,29263,29218,29173,29128,29083,29038,28993,28948,28903,28858,28812,28767,28722,28677,28632,28586,28541,28496,28451,28405,28360,28315,28269,28224,28179,28133,28088,28042,27997,27952,27906,27861,27815,27770,27724,27678,27633,27587,27542,27496,27450,27405,27359,27313,27268,27222,27176,27131,27085,27039,26993,26947,26902,26856,26810,26764,26718,26672,26626,26580,26534,26488,26442,26396,26350,26304,26258,26212,26166,26120,26074,26028,25982,25936,25889,25843,25797,25751,25705,25658,25612,25566,25520,25473,25427,25381,25334,25288,25241,25195,25149,25102,25056,25009,24963,24916,24870,24823,24777,24730,24684,24637,24591,24544,24497,24451,24404,24357,24311,24264,24217,24171,24124,24077,24030,23984,23937,23890,23843,23796,23750,23703,23656,23609,23562,23515,23468,23421,23374,23327,23280,23233,23186,23139,23092,23045,22998,22951,22904,22857,22810,22763,22716,22668,22621,22574,22527,22480,22433,22385,22338,22291,22243,22196,22149,22102,22054,22007,21960,21912,21865,21817,21770,21723,21675,21628,21580,21533,21485,21438,21390,21343,21295,21248,21200,21153,21105,21057,21010,20962,20915,20867,20819,20772,20724,20676,20629,20581,20533,20485,20438,20390,20342,20294,20246,20199,20151,20103,20055,20007,19959,19912,19864,19816,19768,19720,19672,19624,19576,19528,19480,19432,19384,19336,19288,19240,19192,19144,19096,19048,19e3,18951,18903,18855,18807,18759,18711,18663,18614,18566,18518,18470,18421,18373,18325,18277,18228,18180,18132,18084,18035,17987,17939,17890,17842,17793,17745,17697,17648,17600,17551,17503,17455,17406,17358,17309,17261,17212,17164,17115,17067,17018,16970,16921,16872,16824,16775,16727,16678,16629,16581,16532,16484,16435,16386,16338,16289,16240,16191,16143,16094,16045,15997,15948,15899,15850,15802,15753,15704,15655,15606,15557,15509,15460,15411,15362,15313,15264,15215,15167,15118,15069,15020,14971,14922,14873,14824,14775,14726,14677,14628,14579,14530,14481,14432,14383,14334,14285,14236,14187,14138,14089,14040,13990,13941,13892,13843,13794,13745,13696,13646,13597,13548,13499,13450,13401,13351,13302,13253,13204,13154,13105,13056,13007,12957,12908,12859,12810,12760,12711,12662,12612,12563,12514,12464,12415,12366,12316,12267,12218,12168,12119,12069,12020,11970,11921,11872,11822,11773,11723,11674,11624,11575,11525,11476,11426,11377,11327,11278,11228,11179,11129,11080,11030,10981,10931,10882,10832,10782,10733,10683,10634,10584,10534,10485,10435,10386,10336,10286,10237,10187,10137,10088,10038,9988,9939,9889,9839,9790,9740,9690,9640,9591,9541,9491,9442,9392,9342,9292,9243,9193,9143,9093,9043,8994,8944,8894,8844,8794,8745,8695,8645,8595,8545,8496,8446,8396,8346,8296,8246,8196,8147,8097,8047,7997,7947,7897,7847,7797,7747,7697,7648,7598,7548,7498,7448,7398,7348,7298,7248,7198,7148,7098,7048,6998,6948,6898,6848,6798,6748,6698,6648,6598,6548,6498,6448,6398,6348,6298,6248,6198,6148,6098,6048,5998,5948,5898,5848,5798,5748,5697,5647,5597,5547,5497,5447,5397,5347,5297,5247,5197,5146,5096,5046,4996,4946,4896,4846,4796,4745,4695,4645,4595,4545,4495,4445,4394,4344,4294,4244,4194,4144,4093,4043,3993,3943,3893,3843,3792,3742,3692,3642,3592,3541,3491,3441,3391,3341,3291,3240,3190,3140,3090,3039,2989,2939,2889,2839,2788,2738,2688,2638,2587,2537,2487,2437,2387,2336,2286,2236,2186,2135,2085,2035,1985,1934,1884,1834,1784,1733,1683,1633,1583,1532,1482,1432,1382,1331,1281,1231,1181,1130,1080,1030,980,929,879,829,779,728,678,628,578,527,477,427,376,326,276,226,175,125,75,25,-25,-75,-125,-175,-226,-276,-326,-376,-427,-477,-527,-578,-628,-678,-728,-779,-829,-879,-929,-980,-1030,-1080,-1130,-1181,-1231,-1281,-1331,-1382,-1432,-1482,-1532,-1583,-1633,-1683,-1733,-1784,-1834,-1884,-1934,-1985,-2035,-2085,-2135,-2186,-2236,-2286,-2336,-2387,-2437,-2487,-2537,-2588,-2638,-2688,-2738,-2788,-2839,-2889,-2939,-2989,-3039,-3090,-3140,-3190,-3240,-3291,-3341,-3391,-3441,-3491,-3541,-3592,-3642,-3692,-3742,-3792,-3843,-3893,-3943,-3993,-4043,-4093,-4144,-4194,-4244,-4294,-4344,-4394,-4445,-4495,-4545,-4595,-4645,-4695,-4745,-4796,-4846,-4896,-4946,-4996,-5046,-5096,-5146,-5197,-5247,-5297,-5347,-5397,-5447,-5497,-5547,-5597,-5647,-5697,-5748,-5798,-5848,-5898,-5948,-5998,-6048,-6098,-6148,-6198,-6248,-6298,-6348,-6398,-6448,-6498,-6548,-6598,-6648,-6698,-6748,-6798,-6848,-6898,-6948,-6998,-7048,-7098,-7148,-7198,-7248,-7298,-7348,-7398,-7448,-7498,-7548,-7598,-7648,-7697,-7747,-7797,-7847,-7897,-7947,-7997,-8047,-8097,-8147,-8196,-8246,-8296,-8346,-8396,-8446,-8496,-8545,-8595,-8645,-8695,-8745,-8794,-8844,-8894,-8944,-8994,-9043,-9093,-9143,-9193,-9243,-9292,-9342,-9392,-9442,-9491,-9541,-9591,-9640,-9690,-9740,-9790,-9839,-9889,-9939,-9988,-10038,-10088,-10137,-10187,-10237,-10286,-10336,-10386,-10435,-10485,-10534,-10584,-10634,-10683,-10733,-10782,-10832,-10882,-10931,-10981,-11030,-11080,-11129,-11179,-11228,-11278,-11327,-11377,-11426,-11476,-11525,-11575,-11624,-11674,-11723,-11773,-11822,-11872,-11921,-11970,-12020,-12069,-12119,-12168,-12218,-12267,-12316,-12366,-12415,-12464,-12514,-12563,-12612,-12662,-12711,-12760,-12810,-12859,-12908,-12957,-13007,-13056,-13105,-13154,-13204,-13253,-13302,-13351,-13401,-13450,-13499,-13548,-13597,-13647,-13696,-13745,-13794,-13843,-13892,-13941,-13990,-14040,-14089,-14138,-14187,-14236,-14285,-14334,-14383,-14432,-14481,-14530,-14579,-14628,-14677,-14726,-14775,-14824,-14873,-14922,-14971,-15020,-15069,-15118,-15167,-15215,-15264,-15313,-15362,-15411,-15460,-15509,-15557,-15606,-15655,-15704,-15753,-15802,-15850,-15899,-15948,-15997,-16045,-16094,-16143,-16191,-16240,-16289,-16338,-16386,-16435,-16484,-16532,-16581,-16629,-16678,-16727,-16775,-16824,-16872,-16921,-16970,-17018,-17067,-17115,-17164,-17212,-17261,-17309,-17358,-17406,-17455,-17503,-17551,-17600,-17648,-17697,-17745,-17793,-17842,-17890,-17939,-17987,-18035,-18084,-18132,-18180,-18228,-18277,-18325,-18373,-18421,-18470,-18518,-18566,-18614,-18663,-18711,-18759,-18807,-18855,-18903,-18951,-19e3,-19048,-19096,-19144,-19192,-19240,-19288,-19336,-19384,-19432,-19480,-19528,-19576,-19624,-19672,-19720,-19768,-19816,-19864,-19912,-19959,-20007,-20055,-20103,-20151,-20199,-20246,-20294,-20342,-20390,-20438,-20485,-20533,-20581,-20629,-20676,-20724,-20772,-20819,-20867,-20915,-20962,-21010,-21057,-21105,-21153,-21200,-21248,-21295,-21343,-21390,-21438,-21485,-21533,-21580,-21628,-21675,-21723,-21770,-21817,-21865,-21912,-21960,-22007,-22054,-22102,-22149,-22196,-22243,-22291,-22338,-22385,-22433,-22480,-22527,-22574,-22621,-22668,-22716,-22763,-22810,-22857,-22904,-22951,-22998,-23045,-23092,-23139,-23186,-23233,-23280,-23327,-23374,-23421,-23468,-23515,-23562,-23609,-23656,-23703,-23750,-23796,-23843,-23890,-23937,-23984,-24030,-24077,-24124,-24171,-24217,-24264,-24311,-24357,-24404,-24451,-24497,-24544,-24591,-24637,-24684,-24730,-24777,-24823,-24870,-24916,-24963,-25009,-25056,-25102,-25149,-25195,-25241,-25288,-25334,-25381,-25427,-25473,-25520,-25566,-25612,-25658,-25705,-25751,-25797,-25843,-25889,-25936,-25982,-26028,-26074,-26120,-26166,-26212,-26258,-26304,-26350,-26396,-26442,-26488,-26534,-26580,-26626,-26672,-26718,-26764,-26810,-26856,-26902,-26947,-26993,-27039,-27085,-27131,-27176,-27222,-27268,-27313,-27359,-27405,-27450,-27496,-27542,-27587,-27633,-27678,-27724,-27770,-27815,-27861,-27906,-27952,-27997,-28042,-28088,-28133,-28179,-28224,-28269,-28315,-28360,-28405,-28451,-28496,-28541,-28586,-28632,-28677,-28722,-28767,-28812,-28858,-28903,-28948,-28993,-29038,-29083,-29128,-29173,-29218,-29263,-29308,-29353,-29398,-29443,-29488,-29533,-29577,-29622,-29667,-29712,-29757,-29801,-29846,-29891,-29936,-29980,-30025,-30070,-30114,-30159,-30204,-30248,-30293,-30337,-30382,-30426,-30471,-30515,-30560,-30604,-30649,-30693,-30738,-30782,-30826,-30871,-30915,-30959,-31004,-31048,-31092,-31136,-31181,-31225,-31269,-31313,-31357,-31402,-31446,-31490,-31534,-31578,-31622,-31666,-31710,-31754,-31798,-31842,-31886,-31930,-31974,-32017,-32061,-32105,-32149,-32193,-32236,-32280,-32324,-32368,-32411,-32455,-32499,-32542,-32586,-32630,-32673,-32717,-32760,-32804,-32847,-32891,-32934,-32978,-33021,-33065,-33108,-33151,-33195,-33238,-33281,-33325,-33368,-33411,-33454,-33498,-33541,-33584,-33627,-33670,-33713,-33756,-33799,-33843,-33886,-33929,-33972,-34015,-34057,-34100,-34143,-34186,-34229,-34272,-34315,-34358,-34400,-34443,-34486,-34529,-34571,-34614,-34657,-34699,-34742,-34785,-34827,-34870,-34912,-34955,-34997,-35040,-35082,-35125,-35167,-35210,-35252,-35294,-35337,-35379,-35421,-35464,-35506,-35548,-35590,-35633,-35675,-35717,-35759,-35801,-35843,-35885,-35927,-35969,-36011,-36053,-36095,-36137,-36179,-36221,-36263,-36305,-36347,-36388,-36430,-36472,-36514,-36555,-36597,-36639,-36681,-36722,-36764,-36805,-36847,-36889,-36930,-36972,-37013,-37055,-37096,-37137,-37179,-37220,-37262,-37303,-37344,-37386,-37427,-37468,-37509,-37551,-37592,-37633,-37674,-37715,-37756,-37797,-37838,-37879,-37920,-37961,-38002,-38043,-38084,-38125,-38166,-38207,-38248,-38288,-38329,-38370,-38411,-38451,-38492,-38533,-38573,-38614,-38655,-38695,-38736,-38776,-38817,-38857,-38898,-38938,-38979,-39019,-39059,-39100,-39140,-39180,-39221,-39261,-39301,-39341,-39382,-39422,-39462,-39502,-39542,-39582,-39622,-39662,-39702,-39742,-39782,-39822,-39862,-39902,-39942,-39982,-40021,-40061,-40101,-40141,-40180,-40220,-40260,-40299,-40339,-40379,-40418,-40458,-40497,-40537,-40576,-40616,-40655,-40695,-40734,-40773,-40813,-40852,-40891,-40931,-40970,-41009,-41048,-41087,-41127,-41166,-41205,-41244,-41283,-41322,-41361,-41400,-41439,-41478,-41517,-41556,-41595,-41633,-41672,-41711,-41750,-41788,-41827,-41866,-41904,-41943,-41982,-42020,-42059,-42097,-42136,-42174,-42213,-42251,-42290,-42328,-42366,-42405,-42443,-42481,-42520,-42558,-42596,-42634,-42672,-42711,-42749,-42787,-42825,-42863,-42901,-42939,-42977,-43015,-43053,-43091,-43128,-43166,-43204,-43242,-43280,-43317,-43355,-43393,-43430,-43468,-43506,-43543,-43581,-43618,-43656,-43693,-43731,-43768,-43806,-43843,-43880,-43918,-43955,-43992,-44029,-44067,-44104,-44141,-44178,-44215,-44252,-44289,-44326,-44363,-44400,-44437,-44474,-44511,-44548,-44585,-44622,-44659,-44695,-44732,-44769,-44806,-44842,-44879,-44915,-44952,-44989,-45025,-45062,-45098,-45135,-45171,-45207,-45244,-45280,-45316,-45353,-45389,-45425,-45462,-45498,-45534,-45570,-45606,-45642,-45678,-45714,-45750,-45786,-45822,-45858,-45894,-45930,-45966,-46002,-46037,-46073,-46109,-46145,-46180,-46216,-46252,-46287,-46323,-46358,-46394,-46429,-46465,-46500,-46536,-46571,-46606,-46642,-46677,-46712,-46747,-46783,-46818,-46853,-46888,-46923,-46958,-46993,-47028,-47063,-47098,-47133,-47168,-47203,-47238,-47273,-47308,-47342,-47377,-47412,-47446,-47481,-47516,-47550,-47585,-47619,-47654,-47688,-47723,-47757,-47792,-47826,-47860,-47895,-47929,-47963,-47998,-48032,-48066,-48100,-48134,-48168,-48202,-48236,-48271,-48304,-48338,-48372,-48406,-48440,-48474,-48508,-48542,-48575,-48609,-48643,-48676,-48710,-48744,-48777,-48811,-48844,-48878,-48911,-48945,-48978,-49012,-49045,-49078,-49112,-49145,-49178,-49211,-49244,-49278,-49311,-49344,-49377,-49410,-49443,-49476,-49509,-49542,-49575,-49608,-49640,-49673,-49706,-49739,-49771,-49804,-49837,-49869,-49902,-49935,-49967,-5e4,-50032,-50065,-50097,-50129,-50162,-50194,-50226,-50259,-50291,-50323,-50355,-50387,-50420,-50452,-50484,-50516,-50548,-50580,-50612,-50644,-50675,-50707,-50739,-50771,-50803,-50834,-50866,-50898,-50929,-50961,-50993,-51024,-51056,-51087,-51119,-51150,-51182,-51213,-51244,-51276,-51307,-51338,-51369,-51401,-51432,-51463,-51494,-51525,-51556,-51587,-51618,-51649,-51680,-51711,-51742,-51773,-51803,-51834,-51865,-51896,-51926,-51957,-51988,-52018,-52049,-52079,-52110,-52140,-52171,-52201,-52231,-52262,-52292,-52322,-52353,-52383,-52413,-52443,-52473,-52503,-52534,-52564,-52594,-52624,-52653,-52683,-52713,-52743,-52773,-52803,-52832,-52862,-52892,-52922,-52951,-52981,-53010,-53040,-53069,-53099,-53128,-53158,-53187,-53216,-53246,-53275,-53304,-53334,-53363,-53392,-53421,-53450,-53479,-53508,-53537,-53566,-53595,-53624,-53653,-53682,-53711,-53739,-53768,-53797,-53826,-53854,-53883,-53911,-53940,-53969,-53997,-54026,-54054,-54082,-54111,-54139,-54167,-54196,-54224,-54252,-54280,-54308,-54337,-54365,-54393,-54421,-54449,-54477,-54505,-54533,-54560,-54588,-54616,-54644,-54672,-54699,-54727,-54755,-54782,-54810,-54837,-54865,-54892,-54920,-54947,-54974,-55002,-55029,-55056,-55084,-55111,-55138,-55165,-55192,-55219,-55246,-55274,-55300,-55327,-55354,-55381,-55408,-55435,-55462,-55489,-55515,-55542,-55569,-55595,-55622,-55648,-55675,-55701,-55728,-55754,-55781,-55807,-55833,-55860,-55886,-55912,-55938,-55965,-55991,-56017,-56043,-56069,-56095,-56121,-56147,-56173,-56199,-56225,-56250,-56276,-56302,-56328,-56353,-56379,-56404,-56430,-56456,-56481,-56507,-56532,-56557,-56583,-56608,-56633,-56659,-56684,-56709,-56734,-56760,-56785,-56810,-56835,-56860,-56885,-56910,-56935,-56959,-56984,-57009,-57034,-57059,-57083,-57108,-57133,-57157,-57182,-57206,-57231,-57255,-57280,-57304,-57329,-57353,-57377,-57402,-57426,-57450,-57474,-57498,-57522,-57546,-57570,-57594,-57618,-57642,-57666,-57690,-57714,-57738,-57762,-57785,-57809,-57833,-57856,-57880,-57903,-57927,-57950,-57974,-57997,-58021,-58044,-58067,-58091,-58114,-58137,-58160,-58183,-58207,-58230,-58253,-58276,-58299,-58322,-58345,-58367,-58390,-58413,-58436,-58459,-58481,-58504,-58527,-58549,-58572,-58594,-58617,-58639,-58662,-58684,-58706,-58729,-58751,-58773,-58795,-58818,-58840,-58862,-58884,-58906,-58928,-58950,-58972,-58994,-59016,-59038,-59059,-59081,-59103,-59125,-59146,-59168,-59190,-59211,-59233,-59254,-59276,-59297,-59318,-59340,-59361,-59382,-59404,-59425,-59446,-59467,-59488,-59509,-59530,-59551,-59572,-59593,-59614,-59635,-59656,-59677,-59697,-59718,-59739,-59759,-59780,-59801,-59821,-59842,-59862,-59883,-59903,-59923,-59944,-59964,-59984,-60004,-60025,-60045,-60065,-60085,-60105,-60125,-60145,-60165,-60185,-60205,-60225,-60244,-60264,-60284,-60304,-60323,-60343,-60363,-60382,-60402,-60421,-60441,-60460,-60479,-60499,-60518,-60537,-60556,-60576,-60595,-60614,-60633,-60652,-60671,-60690,-60709,-60728,-60747,-60766,-60785,-60803,-60822,-60841,-60859,-60878,-60897,-60915,-60934,-60952,-60971,-60989,-61007,-61026,-61044,-61062,-61081,-61099,-61117,-61135,-61153,-61171,-61189,-61207,-61225,-61243,-61261,-61279,-61297,-61314,-61332,-61350,-61367,-61385,-61403,-61420,-61438,-61455,-61473,-61490,-61507,-61525,-61542,-61559,-61577,-61594,-61611,-61628,-61645,-61662,-61679,-61696,-61713,-61730,-61747,-61764,-61780,-61797,-61814,-61831,-61847,-61864,-61880,-61897,-61913,-61930,-61946,-61963,-61979,-61995,-62012,-62028,-62044,-62060,-62076,-62092,-62108,-62125,-62141,-62156,-62172,-62188,-62204,-62220,-62236,-62251,-62267,-62283,-62298,-62314,-62329,-62345,-62360,-62376,-62391,-62407,-62422,-62437,-62453,-62468,-62483,-62498,-62513,-62528,-62543,-62558,-62573,-62588,-62603,-62618,-62633,-62648,-62662,-62677,-62692,-62706,-62721,-62735,-62750,-62764,-62779,-62793,-62808,-62822,-62836,-62850,-62865,-62879,-62893,-62907,-62921,-62935,-62949,-62963,-62977,-62991,-63005,-63019,-63032,-63046,-63060,-63074,-63087,-63101,-63114,-63128,-63141,-63155,-63168,-63182,-63195,-63208,-63221,-63235,-63248,-63261,-63274,-63287,-63300,-63313,-63326,-63339,-63352,-63365,-63378,-63390,-63403,-63416,-63429,-63441,-63454,-63466,-63479,-63491,-63504,-63516,-63528,-63541,-63553,-63565,-63578,-63590,-63602,-63614,-63626,-63638,-63650,-63662,-63674,-63686,-63698,-63709,-63721,-63733,-63745,-63756,-63768,-63779,-63791,-63803,-63814,-63825,-63837,-63848,-63859,-63871,-63882,-63893,-63904,-63915,-63927,-63938,-63949,-63960,-63971,-63981,-63992,-64003,-64014,-64025,-64035,-64046,-64057,-64067,-64078,-64088,-64099,-64109,-64120,-64130,-64140,-64151,-64161,-64171,-64181,-64192,-64202,-64212,-64222,-64232,-64242,-64252,-64261,-64271,-64281,-64291,-64301,-64310,-64320,-64330,-64339,-64349,-64358,-64368,-64377,-64387,-64396,-64405,-64414,-64424,-64433,-64442,-64451,-64460,-64469,-64478,-64487,-64496,-64505,-64514,-64523,-64532,-64540,-64549,-64558,-64566,-64575,-64584,-64592,-64601,-64609,-64617,-64626,-64634,-64642,-64651,-64659,-64667,-64675,-64683,-64691,-64699,-64707,-64715,-64723,-64731,-64739,-64747,-64754,-64762,-64770,-64777,-64785,-64793,-64800,-64808,-64815,-64822,-64830,-64837,-64844,-64852,-64859,-64866,-64873,-64880,-64887,-64895,-64902,-64908,-64915,-64922,-64929,-64936,-64943,-64949,-64956,-64963,-64969,-64976,-64982,-64989,-64995,-65002,-65008,-65015,-65021,-65027,-65033,-65040,-65046,-65052,-65058,-65064,-65070,-65076,-65082,-65088,-65094,-65099,-65105,-65111,-65117,-65122,-65128,-65133,-65139,-65144,-65150,-65155,-65161,-65166,-65171,-65177,-65182,-65187,-65192,-65197,-65202,-65207,-65212,-65217,-65222,-65227,-65232,-65237,-65242,-65246,-65251,-65256,-65260,-65265,-65270,-65274,-65279,-65283,-65287,-65292,-65296,-65300,-65305,-65309,-65313,-65317,-65321,-65325,-65329,-65333,-65337,-65341,-65345,-65349,-65352,-65356,-65360,-65363,-65367,-65371,-65374,-65378,-65381,-65385,-65388,-65391,-65395,-65398,-65401,-65404,-65408,-65411,-65414,-65417,-65420,-65423,-65426,-65429,-65431,-65434,-65437,-65440,-65442,-65445,-65448,-65450,-65453,-65455,-65458,-65460,-65463,-65465,-65467,-65470,-65472,-65474,-65476,-65478,-65480,-65482,-65484,-65486,-65488,-65490,-65492,-65494,-65496,-65497,-65499,-65501,-65502,-65504,-65505,-65507,-65508,-65510,-65511,-65513,-65514,-65515,-65516,-65518,-65519,-65520,-65521,-65522,-65523,-65524,-65525,-65526,-65527,-65527,-65528,-65529,-65530,-65530,-65531,-65531,-65532,-65532,-65533,-65533,-65534,-65534,-65534,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65534,-65534,-65534,-65533,-65533,-65532,-65532,-65531,-65531,-65530,-65530,-65529,-65528,-65527,-65527,-65526,-65525,-65524,-65523,-65522,-65521,-65520,-65519,-65518,-65516,-65515,-65514,-65513,-65511,-65510,-65508,-65507,-65505,-65504,-65502,-65501,-65499,-65497,-65496,-65494,-65492,-65490,-65488,-65486,-65484,-65482,-65480,-65478,-65476,-65474,-65472,-65470,-65467,-65465,-65463,-65460,-65458,-65455,-65453,-65450,-65448,-65445,-65442,-65440,-65437,-65434,-65431,-65429,-65426,-65423,-65420,-65417,-65414,-65411,-65408,-65404,-65401,-65398,-65395,-65391,-65388,-65385,-65381,-65378,-65374,-65371,-65367,-65363,-65360,-65356,-65352,-65349,-65345,-65341,-65337,-65333,-65329,-65325,-65321,-65317,-65313,-65309,-65305,-65300,-65296,-65292,-65287,-65283,-65279,-65274,-65270,-65265,-65260,-65256,-65251,-65246,-65242,-65237,-65232,-65227,-65222,-65217,-65212,-65207,-65202,-65197,-65192,-65187,-65182,-65177,-65171,-65166,-65161,-65155,-65150,-65144,-65139,-65133,-65128,-65122,-65117,-65111,-65105,-65099,-65094,-65088,-65082,-65076,-65070,-65064,-65058,-65052,-65046,-65040,-65033,-65027,-65021,-65015,-65008,-65002,-64995,-64989,-64982,-64976,-64969,-64963,-64956,-64949,-64943,-64936,-64929,-64922,-64915,-64908,-64902,-64895,-64887,-64880,-64873,-64866,-64859,-64852,-64844,-64837,-64830,-64822,-64815,-64808,-64800,-64793,-64785,-64777,-64770,-64762,-64754,-64747,-64739,-64731,-64723,-64715,-64707,-64699,-64691,-64683,-64675,-64667,-64659,-64651,-64642,-64634,-64626,-64617,-64609,-64601,-64592,-64584,-64575,-64566,-64558,-64549,-64540,-64532,-64523,-64514,-64505,-64496,-64487,-64478,-64469,-64460,-64451,-64442,-64433,-64424,-64414,-64405,-64396,-64387,-64377,-64368,-64358,-64349,-64339,-64330,-64320,-64310,-64301,-64291,-64281,-64271,-64261,-64252,-64242,-64232,-64222,-64212,-64202,-64192,-64181,-64171,-64161,-64151,-64140,-64130,-64120,-64109,-64099,-64088,-64078,-64067,-64057,-64046,-64035,-64025,-64014,-64003,-63992,-63981,-63971,-63960,-63949,-63938,-63927,-63915,-63904,-63893,-63882,-63871,-63859,-63848,-63837,-63825,-63814,-63803,-63791,-63779,-63768,-63756,-63745,-63733,-63721,-63709,-63698,-63686,-63674,-63662,-63650,-63638,-63626,-63614,-63602,-63590,-63578,-63565,-63553,-63541,-63528,-63516,-63504,-63491,-63479,-63466,-63454,-63441,-63429,-63416,-63403,-63390,-63378,-63365,-63352,-63339,-63326,-63313,-63300,-63287,-63274,-63261,-63248,-63235,-63221,-63208,-63195,-63182,-63168,-63155,-63141,-63128,-63114,-63101,-63087,-63074,-63060,-63046,-63032,-63019,-63005,-62991,-62977,-62963,-62949,-62935,-62921,-62907,-62893,-62879,-62865,-62850,-62836,-62822,-62808,-62793,-62779,-62764,-62750,-62735,-62721,-62706,-62692,-62677,-62662,-62648,-62633,-62618,-62603,-62588,-62573,-62558,-62543,-62528,-62513,-62498,-62483,-62468,-62453,-62437,-62422,-62407,-62391,-62376,-62360,-62345,-62329,-62314,-62298,-62283,-62267,-62251,-62236,-62220,-62204,-62188,-62172,-62156,-62141,-62125,-62108,-62092,-62076,-62060,-62044,-62028,-62012,-61995,-61979,-61963,-61946,-61930,-61913,-61897,-61880,-61864,-61847,-61831,-61814,-61797,-61780,-61764,-61747,-61730,-61713,-61696,-61679,-61662,-61645,-61628,-61611,-61594,-61577,-61559,-61542,-61525,-61507,-61490,-61473,-61455,-61438,-61420,-61403,-61385,-61367,-61350,-61332,-61314,-61297,-61279,-61261,-61243,-61225,-61207,-61189,-61171,-61153,-61135,-61117,-61099,-61081,-61062,-61044,-61026,-61007,-60989,-60971,-60952,-60934,-60915,-60897,-60878,-60859,-60841,-60822,-60803,-60785,-60766,-60747,-60728,-60709,-60690,-60671,-60652,-60633,-60614,-60595,-60576,-60556,-60537,-60518,-60499,-60479,-60460,-60441,-60421,-60402,-60382,-60363,-60343,-60323,-60304,-60284,-60264,-60244,-60225,-60205,-60185,-60165,-60145,-60125,-60105,-60085,-60065,-60045,-60025,-60004,-59984,-59964,-59944,-59923,-59903,-59883,-59862,-59842,-59821,-59801,-59780,-59759,-59739,-59718,-59697,-59677,-59656,-59635,-59614,-59593,-59572,-59551,-59530,-59509,-59488,-59467,-59446,-59425,-59404,-59382,-59361,-59340,-59318,-59297,-59276,-59254,-59233,-59211,-59189,-59168,-59146,-59125,-59103,-59081,-59059,-59038,-59016,-58994,-58972,-58950,-58928,-58906,-58884,-58862,-58840,-58818,-58795,-58773,-58751,-58729,-58706,-58684,-58662,-58639,-58617,-58594,-58572,-58549,-58527,-58504,-58481,-58459,-58436,-58413,-58390,-58367,-58345,-58322,-58299,-58276,-58253,-58230,-58207,-58183,-58160,-58137,-58114,-58091,-58067,-58044,-58021,-57997,-57974,-57950,-57927,-57903,-57880,-57856,-57833,-57809,-57785,-57762,-57738,-57714,-57690,-57666,-57642,-57618,-57594,-57570,-57546,-57522,-57498,-57474,-57450,-57426,-57402,-57377,-57353,-57329,-57304,-57280,-57255,-57231,-57206,-57182,-57157,-57133,-57108,-57083,-57059,-57034,-57009,-56984,-56959,-56935,-56910,-56885,-56860,-56835,-56810,-56785,-56760,-56734,-56709,-56684,-56659,-56633,-56608,-56583,-56557,-56532,-56507,-56481,-56456,-56430,-56404,-56379,-56353,-56328,-56302,-56276,-56250,-56225,-56199,-56173,-56147,-56121,-56095,-56069,-56043,-56017,-55991,-55965,-55938,-55912,-55886,-55860,-55833,-55807,-55781,-55754,-55728,-55701,-55675,-55648,-55622,-55595,-55569,-55542,-55515,-55489,-55462,-55435,-55408,-55381,-55354,-55327,-55300,-55274,-55246,-55219,-55192,-55165,-55138,-55111,-55084,-55056,-55029,-55002,-54974,-54947,-54920,-54892,-54865,-54837,-54810,-54782,-54755,-54727,-54699,-54672,-54644,-54616,-54588,-54560,-54533,-54505,-54477,-54449,-54421,-54393,-54365,-54337,-54308,-54280,-54252,-54224,-54196,-54167,-54139,-54111,-54082,-54054,-54026,-53997,-53969,-53940,-53911,-53883,-53854,-53826,-53797,-53768,-53739,-53711,-53682,-53653,-53624,-53595,-53566,-53537,-53508,-53479,-53450,-53421,-53392,-53363,-53334,-53304,-53275,-53246,-53216,-53187,-53158,-53128,-53099,-53069,-53040,-53010,-52981,-52951,-52922,-52892,-52862,-52832,-52803,-52773,-52743,-52713,-52683,-52653,-52624,-52594,-52564,-52534,-52503,-52473,-52443,-52413,-52383,-52353,-52322,-52292,-52262,-52231,-52201,-52171,-52140,-52110,-52079,-52049,-52018,-51988,-51957,-51926,-51896,-51865,-51834,-51803,-51773,-51742,-51711,-51680,-51649,-51618,-51587,-51556,-51525,-51494,-51463,-51432,-51401,-51369,-51338,-51307,-51276,-51244,-51213,-51182,-51150,-51119,-51087,-51056,-51024,-50993,-50961,-50929,-50898,-50866,-50834,-50803,-50771,-50739,-50707,-50675,-50644,-50612,-50580,-50548,-50516,-50484,-50452,-50420,-50387,-50355,-50323,-50291,-50259,-50226,-50194,-50162,-50129,-50097,-50065,-50032,-5e4,-49967,-49935,-49902,-49869,-49837,-49804,-49771,-49739,-49706,-49673,-49640,-49608,-49575,-49542,-49509,-49476,-49443,-49410,-49377,-49344,-49311,-49278,-49244,-49211,-49178,-49145,-49112,-49078,-49045,-49012,-48978,-48945,-48911,-48878,-48844,-48811,-48777,-48744,-48710,-48676,-48643,-48609,-48575,-48542,-48508,-48474,-48440,-48406,-48372,-48338,-48305,-48271,-48237,-48202,-48168,-48134,-48100,-48066,-48032,-47998,-47963,-47929,-47895,-47860,-47826,-47792,-47757,-47723,-47688,-47654,-47619,-47585,-47550,-47516,-47481,-47446,-47412,-47377,-47342,-47307,-47273,-47238,-47203,-47168,-47133,-47098,-47063,-47028,-46993,-46958,-46923,-46888,-46853,-46818,-46783,-46747,-46712,-46677,-46642,-46606,-46571,-46536,-46500,-46465,-46429,-46394,-46358,-46323,-46287,-46251,-46216,-46180,-46145,-46109,-46073,-46037,-46002,-45966,-45930,-45894,-45858,-45822,-45786,-45750,-45714,-45678,-45642,-45606,-45570,-45534,-45498,-45462,-45425,-45389,-45353,-45316,-45280,-45244,-45207,-45171,-45135,-45098,-45062,-45025,-44989,-44952,-44915,-44879,-44842,-44806,-44769,-44732,-44695,-44659,-44622,-44585,-44548,-44511,-44474,-44437,-44400,-44363,-44326,-44289,-44252,-44215,-44178,-44141,-44104,-44067,-44029,-43992,-43955,-43918,-43880,-43843,-43806,-43768,-43731,-43693,-43656,-43618,-43581,-43543,-43506,-43468,-43430,-43393,-43355,-43317,-43280,-43242,-43204,-43166,-43128,-43091,-43053,-43015,-42977,-42939,-42901,-42863,-42825,-42787,-42749,-42711,-42672,-42634,-42596,-42558,-42520,-42481,-42443,-42405,-42366,-42328,-42290,-42251,-42213,-42174,-42136,-42097,-42059,-42020,-41982,-41943,-41904,-41866,-41827,-41788,-41750,-41711,-41672,-41633,-41595,-41556,-41517,-41478,-41439,-41400,-41361,-41322,-41283,-41244,-41205,-41166,-41127,-41087,-41048,-41009,-40970,-40931,-40891,-40852,-40813,-40773,-40734,-40695,-40655,-40616,-40576,-40537,-40497,-40458,-40418,-40379,-40339,-40299,-40260,-40220,-40180,-40141,-40101,-40061,-40021,-39982,-39942,-39902,-39862,-39822,-39782,-39742,-39702,-39662,-39622,-39582,-39542,-39502,-39462,-39422,-39382,-39341,-39301,-39261,-39221,-39180,-39140,-39100,-39059,-39019,-38979,-38938,-38898,-38857,-38817,-38776,-38736,-38695,-38655,-38614,-38573,-38533,-38492,-38451,-38411,-38370,-38329,-38288,-38248,-38207,-38166,-38125,-38084,-38043,-38002,-37961,-37920,-37879,-37838,-37797,-37756,-37715,-37674,-37633,-37592,-37550,-37509,-37468,-37427,-37386,-37344,-37303,-37262,-37220,-37179,-37137,-37096,-37055,-37013,-36972,-36930,-36889,-36847,-36805,-36764,-36722,-36681,-36639,-36597,-36556,-36514,-36472,-36430,-36388,-36347,-36305,-36263,-36221,-36179,-36137,-36095,-36053,-36011,-35969,-35927,-35885,-35843,-35801,-35759,-35717,-35675,-35633,-35590,-35548,-35506,-35464,-35421,-35379,-35337,-35294,-35252,-35210,-35167,-35125,-35082,-35040,-34997,-34955,-34912,-34870,-34827,-34785,-34742,-34699,-34657,-34614,-34571,-34529,-34486,-34443,-34400,-34358,-34315,-34272,-34229,-34186,-34143,-34100,-34057,-34015,-33972,-33929,-33886,-33843,-33799,-33756,-33713,-33670,-33627,-33584,-33541,-33498,-33454,-33411,-33368,-33325,-33281,-33238,-33195,-33151,-33108,-33065,-33021,-32978,-32934,-32891,-32847,-32804,-32760,-32717,-32673,-32630,-32586,-32542,-32499,-32455,-32411,-32368,-32324,-32280,-32236,-32193,-32149,-32105,-32061,-32017,-31974,-31930,-31886,-31842,-31798,-31754,-31710,-31666,-31622,-31578,-31534,-31490,-31446,-31402,-31357,-31313,-31269,-31225,-31181,-31136,-31092,-31048,-31004,-30959,-30915,-30871,-30826,-30782,-30738,-30693,-30649,-30604,-30560,-30515,-30471,-30426,-30382,-30337,-30293,-30248,-30204,-30159,-30114,-30070,-30025,-29980,-29936,-29891,-29846,-29801,-29757,-29712,-29667,-29622,-29577,-29533,-29488,-29443,-29398,-29353,-29308,-29263,-29218,-29173,-29128,-29083,-29038,-28993,-28948,-28903,-28858,-28812,-28767,-28722,-28677,-28632,-28586,-28541,-28496,-28451,-28405,-28360,-28315,-28269,-28224,-28179,-28133,-28088,-28042,-27997,-27952,-27906,-27861,-27815,-27770,-27724,-27678,-27633,-27587,-27542,-27496,-27450,-27405,-27359,-27313,-27268,-27222,-27176,-27131,-27085,-27039,-26993,-26947,-26902,-26856,-26810,-26764,-26718,-26672,-26626,-26580,-26534,-26488,-26442,-26396,-26350,-26304,-26258,-26212,-26166,-26120,-26074,-26028,-25982,-25936,-25889,-25843,-25797,-25751,-25705,-25658,-25612,-25566,-25520,-25473,-25427,-25381,-25334,-25288,-25241,-25195,-25149,-25102,-25056,-25009,-24963,-24916,-24870,-24823,-24777,-24730,-24684,-24637,-24591,-24544,-24497,-24451,-24404,-24357,-24311,-24264,-24217,-24171,-24124,-24077,-24030,-23984,-23937,-23890,-23843,-23796,-23750,-23703,-23656,-23609,-23562,-23515,-23468,-23421,-23374,-23327,-23280,-23233,-23186,-23139,-23092,-23045,-22998,-22951,-22904,-22857,-22810,-22763,-22716,-22668,-22621,-22574,-22527,-22480,-22432,-22385,-22338,-22291,-22243,-22196,-22149,-22102,-22054,-22007,-21960,-21912,-21865,-21817,-21770,-21723,-21675,-21628,-21580,-21533,-21485,-21438,-21390,-21343,-21295,-21248,-21200,-21153,-21105,-21057,-21010,-20962,-20915,-20867,-20819,-20772,-20724,-20676,-20629,-20581,-20533,-20485,-20438,-20390,-20342,-20294,-20246,-20199,-20151,-20103,-20055,-20007,-19959,-19912,-19864,-19816,-19768,-19720,-19672,-19624,-19576,-19528,-19480,-19432,-19384,-19336,-19288,-19240,-19192,-19144,-19096,-19048,-19e3,-18951,-18903,-18855,-18807,-18759,-18711,-18663,-18614,-18566,-18518,-18470,-18421,-18373,-18325,-18277,-18228,-18180,-18132,-18084,-18035,-17987,-17939,-17890,-17842,-17793,-17745,-17697,-17648,-17600,-17551,-17503,-17455,-17406,-17358,-17309,-17261,-17212,-17164,-17115,-17067,-17018,-16970,-16921,-16872,-16824,-16775,-16727,-16678,-16629,-16581,-16532,-16484,-16435,-16386,-16338,-16289,-16240,-16191,-16143,-16094,-16045,-15997,-15948,-15899,-15850,-15802,-15753,-15704,-15655,-15606,-15557,-15509,-15460,-15411,-15362,-15313,-15264,-15215,-15167,-15118,-15069,-15020,-14971,-14922,-14873,-14824,-14775,-14726,-14677,-14628,-14579,-14530,-14481,-14432,-14383,-14334,-14285,-14236,-14187,-14138,-14089,-14040,-13990,-13941,-13892,-13843,-13794,-13745,-13696,-13647,-13597,-13548,-13499,-13450,-13401,-13351,-13302,-13253,-13204,-13154,-13105,-13056,-13007,-12957,-12908,-12859,-12810,-12760,-12711,-12662,-12612,-12563,-12514,-12464,-12415,-12366,-12316,-12267,-12217,-12168,-12119,-12069,-12020,-11970,-11921,-11872,-11822,-11773,-11723,-11674,-11624,-11575,-11525,-11476,-11426,-11377,-11327,-11278,-11228,-11179,-11129,-11080,-11030,-10981,-10931,-10882,-10832,-10782,-10733,-10683,-10634,-10584,-10534,-10485,-10435,-10386,-10336,-10286,-10237,-10187,-10137,-10088,-10038,-9988,-9939,-9889,-9839,-9790,-9740,-9690,-9640,-9591,-9541,-9491,-9442,-9392,-9342,-9292,-9243,-9193,-9143,-9093,-9043,-8994,-8944,-8894,-8844,-8794,-8745,-8695,-8645,-8595,-8545,-8496,-8446,-8396,-8346,-8296,-8246,-8196,-8147,-8097,-8047,-7997,-7947,-7897,-7847,-7797,-7747,-7697,-7648,-7598,-7548,-7498,-7448,-7398,-7348,-7298,-7248,-7198,-7148,-7098,-7048,-6998,-6948,-6898,-6848,-6798,-6748,-6698,-6648,-6598,-6548,-6498,-6448,-6398,-6348,-6298,-6248,-6198,-6148,-6098,-6048,-5998,-5948,-5898,-5848,-5798,-5747,-5697,-5647,-5597,-5547,-5497,-5447,-5397,-5347,-5297,-5247,-5197,-5146,-5096,-5046,-4996,-4946,-4896,-4846,-4796,-4745,-4695,-4645,-4595,-4545,-4495,-4445,-4394,-4344,-4294,-4244,-4194,-4144,-4093,-4043,-3993,-3943,-3893,-3843,-3792,-3742,-3692,-3642,-3592,-3541,-3491,-3441,-3391,-3341,-3291,-3240,-3190,-3140,-3090,-3039,-2989,-2939,-2889,-2839,-2788,-2738,-2688,-2638,-2588,-2537,-2487,-2437,-2387,-2336,-2286,-2236,-2186,-2135,-2085,-2035,-1985,-1934,-1884,-1834,-1784,-1733,-1683,-1633,-1583,-1532,-1482,-1432,-1382,-1331,-1281,-1231,-1181,-1130,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3542,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5747,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22432,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30427,30471,30516,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36556,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40299,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47861,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50064,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53912,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54309,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64600,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535]),et=$e.subarray(8192/4),aS=new Int32Array([-170910304,-56965752,-34178904,-24413316,-18988036,-15535599,-13145455,-11392683,-10052327,-8994149,-8137527,-7429880,-6835455,-6329090,-5892567,-5512368,-5178251,-4882318,-4618375,-4381502,-4167737,-3973855,-3797206,-3635590,-3487165,-3350381,-3223918,-3106651,-2997613,-2895966,-2800983,-2712030,-2628549,-2550052,-2476104,-2406322,-2340362,-2277919,-2218719,-2162516,-2109087,-2058233,-2009771,-1963536,-1919378,-1877161,-1836758,-1798063,-1760956,-1725348,-1691149,-1658278,-1626658,-1596220,-1566898,-1538632,-1511367,-1485049,-1459630,-1435065,-1411312,-1388330,-1366084,-1344537,-1323658,-1303416,-1283783,-1264730,-1246234,-1228269,-1210813,-1193846,-1177345,-1161294,-1145673,-1130465,-1115654,-1101225,-1087164,-1073455,-1060087,-1047046,-1034322,-1021901,-1009774,-997931,-986361,-975054,-964003,-953199,-942633,-932298,-922186,-912289,-902602,-893117,-883829,-874730,-865817,-857081,-848520,-840127,-831898,-823827,-815910,-808143,-800521,-793041,-785699,-778490,-771411,-764460,-757631,-750922,-744331,-737853,-731486,-725227,-719074,-713023,-707072,-701219,-695462,-689797,-684223,-678737,-673338,-668024,-662792,-657640,-652568,-647572,-642651,-637803,-633028,-628323,-623686,-619117,-614613,-610174,-605798,-601483,-597229,-593033,-588896,-584815,-580789,-576818,-572901,-569035,-565221,-561456,-557741,-554074,-550455,-546881,-543354,-539870,-536431,-533034,-529680,-526366,-523094,-519861,-516667,-513512,-510394,-507313,-504269,-501261,-498287,-495348,-492443,-489571,-486732,-483925,-481150,-478406,-475692,-473009,-470355,-467730,-465133,-462565,-460024,-457511,-455024,-452564,-450129,-447720,-445337,-442978,-440643,-438332,-436045,-433781,-431540,-429321,-427125,-424951,-422798,-420666,-418555,-416465,-414395,-412344,-410314,-408303,-406311,-404338,-402384,-400448,-398530,-396630,-394747,-392882,-391034,-389202,-387387,-385589,-383807,-382040,-380290,-378555,-376835,-375130,-373440,-371765,-370105,-368459,-366826,-365208,-363604,-362013,-360436,-358872,-357321,-355783,-354257,-352744,-351244,-349756,-348280,-346816,-345364,-343924,-342495,-341078,-339671,-338276,-336892,-335519,-334157,-332805,-331464,-330133,-328812,-327502,-326201,-324910,-323629,-322358,-321097,-319844,-318601,-317368,-316143,-314928,-313721,-312524,-311335,-310154,-308983,-307819,-306664,-305517,-304379,-303248,-302126,-301011,-299904,-298805,-297714,-296630,-295554,-294485,-293423,-292369,-291322,-290282,-289249,-288223,-287204,-286192,-285186,-284188,-283195,-282210,-281231,-280258,-279292,-278332,-277378,-276430,-275489,-274553,-273624,-272700,-271782,-270871,-269965,-269064,-268169,-267280,-266397,-265519,-264646,-263779,-262917,-262060,-261209,-260363,-259522,-258686,-257855,-257029,-256208,-255392,-254581,-253774,-252973,-252176,-251384,-250596,-249813,-249035,-248261,-247492,-246727,-245966,-245210,-244458,-243711,-242967,-242228,-241493,-240763,-240036,-239314,-238595,-237881,-237170,-236463,-235761,-235062,-234367,-233676,-232988,-232304,-231624,-230948,-230275,-229606,-228941,-228279,-227621,-226966,-226314,-225666,-225022,-224381,-223743,-223108,-222477,-221849,-221225,-220603,-219985,-219370,-218758,-218149,-217544,-216941,-216341,-215745,-215151,-214561,-213973,-213389,-212807,-212228,-211652,-211079,-210509,-209941,-209376,-208815,-208255,-207699,-207145,-206594,-206045,-205500,-204956,-204416,-203878,-203342,-202809,-202279,-201751,-201226,-200703,-200182,-199664,-199149,-198636,-198125,-197616,-197110,-196606,-196105,-195606,-195109,-194614,-194122,-193631,-193143,-192658,-192174,-191693,-191213,-190736,-190261,-189789,-189318,-188849,-188382,-187918,-187455,-186995,-186536,-186080,-185625,-185173,-184722,-184274,-183827,-183382,-182939,-182498,-182059,-181622,-181186,-180753,-180321,-179891,-179463,-179037,-178612,-178190,-177769,-177349,-176932,-176516,-176102,-175690,-175279,-174870,-174463,-174057,-173653,-173251,-172850,-172451,-172053,-171657,-171263,-170870,-170479,-170089,-169701,-169315,-168930,-168546,-168164,-167784,-167405,-167027,-166651,-166277,-165904,-165532,-165162,-164793,-164426,-164060,-163695,-163332,-162970,-162610,-162251,-161893,-161537,-161182,-160828,-160476,-160125,-159775,-159427,-159079,-158734,-158389,-158046,-157704,-157363,-157024,-156686,-156349,-156013,-155678,-155345,-155013,-154682,-154352,-154024,-153697,-153370,-153045,-152722,-152399,-152077,-151757,-151438,-151120,-150803,-150487,-150172,-149859,-149546,-149235,-148924,-148615,-148307,-148e3,-147693,-147388,-147084,-146782,-146480,-146179,-145879,-145580,-145282,-144986,-144690,-144395,-144101,-143808,-143517,-143226,-142936,-142647,-142359,-142072,-141786,-141501,-141217,-140934,-140651,-140370,-140090,-139810,-139532,-139254,-138977,-138701,-138426,-138152,-137879,-137607,-137335,-137065,-136795,-136526,-136258,-135991,-135725,-135459,-135195,-134931,-134668,-134406,-134145,-133884,-133625,-133366,-133108,-132851,-132594,-132339,-132084,-131830,-131576,-131324,-131072,-130821,-130571,-130322,-130073,-129825,-129578,-129332,-129086,-128841,-128597,-128353,-128111,-127869,-127627,-127387,-127147,-126908,-126669,-126432,-126195,-125959,-125723,-125488,-125254,-125020,-124787,-124555,-124324,-124093,-123863,-123633,-123404,-123176,-122949,-122722,-122496,-122270,-122045,-121821,-121597,-121374,-121152,-120930,-120709,-120489,-120269,-120050,-119831,-119613,-119396,-119179,-118963,-118747,-118532,-118318,-118104,-117891,-117678,-117466,-117254,-117044,-116833,-116623,-116414,-116206,-115998,-115790,-115583,-115377,-115171,-114966,-114761,-114557,-114354,-114151,-113948,-113746,-113545,-113344,-113143,-112944,-112744,-112546,-112347,-112150,-111952,-111756,-111560,-111364,-111169,-110974,-110780,-110586,-110393,-110200,-110008,-109817,-109626,-109435,-109245,-109055,-108866,-108677,-108489,-108301,-108114,-107927,-107741,-107555,-107369,-107184,-107e3,-106816,-106632,-106449,-106266,-106084,-105902,-105721,-105540,-105360,-105180,-105e3,-104821,-104643,-104465,-104287,-104109,-103933,-103756,-103580,-103404,-103229,-103054,-102880,-102706,-102533,-102360,-102187,-102015,-101843,-101671,-101500,-101330,-101159,-100990,-100820,-100651,-100482,-100314,-100146,-99979,-99812,-99645,-99479,-99313,-99148,-98982,-98818,-98653,-98489,-98326,-98163,-98e3,-97837,-97675,-97513,-97352,-97191,-97030,-96870,-96710,-96551,-96391,-96233,-96074,-95916,-95758,-95601,-95444,-95287,-95131,-94975,-94819,-94664,-94509,-94354,-94200,-94046,-93892,-93739,-93586,-93434,-93281,-93129,-92978,-92826,-92675,-92525,-92375,-92225,-92075,-91926,-91777,-91628,-91480,-91332,-91184,-91036,-90889,-90742,-90596,-90450,-90304,-90158,-90013,-89868,-89724,-89579,-89435,-89292,-89148,-89005,-88862,-88720,-88577,-88435,-88294,-88152,-88011,-87871,-87730,-87590,-87450,-87310,-87171,-87032,-86893,-86755,-86616,-86479,-86341,-86204,-86066,-85930,-85793,-85657,-85521,-85385,-85250,-85114,-84980,-84845,-84710,-84576,-84443,-84309,-84176,-84043,-83910,-83777,-83645,-83513,-83381,-83250,-83118,-82987,-82857,-82726,-82596,-82466,-82336,-82207,-82078,-81949,-81820,-81691,-81563,-81435,-81307,-81180,-81053,-80925,-80799,-80672,-80546,-80420,-80294,-80168,-80043,-79918,-79793,-79668,-79544,-79420,-79296,-79172,-79048,-78925,-78802,-78679,-78557,-78434,-78312,-78190,-78068,-77947,-77826,-77705,-77584,-77463,-77343,-77223,-77103,-76983,-76864,-76744,-76625,-76506,-76388,-76269,-76151,-76033,-75915,-75797,-75680,-75563,-75446,-75329,-75213,-75096,-74980,-74864,-74748,-74633,-74517,-74402,-74287,-74172,-74058,-73944,-73829,-73715,-73602,-73488,-73375,-73262,-73149,-73036,-72923,-72811,-72699,-72587,-72475,-72363,-72252,-72140,-72029,-71918,-71808,-71697,-71587,-71477,-71367,-71257,-71147,-71038,-70929,-70820,-70711,-70602,-70494,-70385,-70277,-70169,-70061,-69954,-69846,-69739,-69632,-69525,-69418,-69312,-69205,-69099,-68993,-68887,-68781,-68676,-68570,-68465,-68360,-68255,-68151,-68046,-67942,-67837,-67733,-67629,-67526,-67422,-67319,-67216,-67113,-67010,-66907,-66804,-66702,-66600,-66498,-66396,-66294,-66192,-66091,-65989,-65888,-65787,-65686,-65586,-65485,-65385,-65285,-65185,-65085,-64985,-64885,-64786,-64687,-64587,-64488,-64389,-64291,-64192,-64094,-63996,-63897,-63799,-63702,-63604,-63506,-63409,-63312,-63215,-63118,-63021,-62924,-62828,-62731,-62635,-62539,-62443,-62347,-62251,-62156,-62060,-61965,-61870,-61775,-61680,-61585,-61491,-61396,-61302,-61208,-61114,-61020,-60926,-60833,-60739,-60646,-60552,-60459,-60366,-60273,-60181,-60088,-59996,-59903,-59811,-59719,-59627,-59535,-59444,-59352,-59261,-59169,-59078,-58987,-58896,-58805,-58715,-58624,-58534,-58443,-58353,-58263,-58173,-58083,-57994,-57904,-57815,-57725,-57636,-57547,-57458,-57369,-57281,-57192,-57104,-57015,-56927,-56839,-56751,-56663,-56575,-56487,-56400,-56312,-56225,-56138,-56051,-55964,-55877,-55790,-55704,-55617,-55531,-55444,-55358,-55272,-55186,-55100,-55015,-54929,-54843,-54758,-54673,-54587,-54502,-54417,-54333,-54248,-54163,-54079,-53994,-53910,-53826,-53741,-53657,-53574,-53490,-53406,-53322,-53239,-53156,-53072,-52989,-52906,-52823,-52740,-52657,-52575,-52492,-52410,-52327,-52245,-52163,-52081,-51999,-51917,-51835,-51754,-51672,-51591,-51509,-51428,-51347,-51266,-51185,-51104,-51023,-50942,-50862,-50781,-50701,-50621,-50540,-50460,-50380,-50300,-50221,-50141,-50061,-49982,-49902,-49823,-49744,-49664,-49585,-49506,-49427,-49349,-49270,-49191,-49113,-49034,-48956,-48878,-48799,-48721,-48643,-48565,-48488,-48410,-48332,-48255,-48177,-48100,-48022,-47945,-47868,-47791,-47714,-47637,-47560,-47484,-47407,-47331,-47254,-47178,-47102,-47025,-46949,-46873,-46797,-46721,-46646,-46570,-46494,-46419,-46343,-46268,-46193,-46118,-46042,-45967,-45892,-45818,-45743,-45668,-45593,-45519,-45444,-45370,-45296,-45221,-45147,-45073,-44999,-44925,-44851,-44778,-44704,-44630,-44557,-44483,-44410,-44337,-44263,-44190,-44117,-44044,-43971,-43898,-43826,-43753,-43680,-43608,-43535,-43463,-43390,-43318,-43246,-43174,-43102,-43030,-42958,-42886,-42814,-42743,-42671,-42600,-42528,-42457,-42385,-42314,-42243,-42172,-42101,-42030,-41959,-41888,-41817,-41747,-41676,-41605,-41535,-41465,-41394,-41324,-41254,-41184,-41113,-41043,-40973,-40904,-40834,-40764,-40694,-40625,-40555,-40486,-40416,-40347,-40278,-40208,-40139,-40070,-40001,-39932,-39863,-39794,-39726,-39657,-39588,-39520,-39451,-39383,-39314,-39246,-39178,-39110,-39042,-38973,-38905,-38837,-38770,-38702,-38634,-38566,-38499,-38431,-38364,-38296,-38229,-38161,-38094,-38027,-37960,-37893,-37826,-37759,-37692,-37625,-37558,-37491,-37425,-37358,-37291,-37225,-37158,-37092,-37026,-36959,-36893,-36827,-36761,-36695,-36629,-36563,-36497,-36431,-36365,-36300,-36234,-36168,-36103,-36037,-35972,-35907,-35841,-35776,-35711,-35646,-35580,-35515,-35450,-35385,-35321,-35256,-35191,-35126,-35062,-34997,-34932,-34868,-34803,-34739,-34675,-34610,-34546,-34482,-34418,-34354,-34289,-34225,-34162,-34098,-34034,-33970,-33906,-33843,-33779,-33715,-33652,-33588,-33525,-33461,-33398,-33335,-33272,-33208,-33145,-33082,-33019,-32956,-32893,-32830,-32767,-32705,-32642,-32579,-32516,-32454,-32391,-32329,-32266,-32204,-32141,-32079,-32017,-31955,-31892,-31830,-31768,-31706,-31644,-31582,-31520,-31458,-31396,-31335,-31273,-31211,-31150,-31088,-31026,-30965,-30904,-30842,-30781,-30719,-30658,-30597,-30536,-30474,-30413,-30352,-30291,-30230,-30169,-30108,-30048,-29987,-29926,-29865,-29805,-29744,-29683,-29623,-29562,-29502,-29441,-29381,-29321,-29260,-29200,-29140,-29080,-29020,-28959,-28899,-28839,-28779,-28719,-28660,-28600,-28540,-28480,-28420,-28361,-28301,-28241,-28182,-28122,-28063,-28003,-27944,-27884,-27825,-27766,-27707,-27647,-27588,-27529,-27470,-27411,-27352,-27293,-27234,-27175,-27116,-27057,-26998,-26940,-26881,-26822,-26763,-26705,-26646,-26588,-26529,-26471,-26412,-26354,-26295,-26237,-26179,-26120,-26062,-26004,-25946,-25888,-25830,-25772,-25714,-25656,-25598,-25540,-25482,-25424,-25366,-25308,-25251,-25193,-25135,-25078,-25020,-24962,-24905,-24847,-24790,-24732,-24675,-24618,-24560,-24503,-24446,-24389,-24331,-24274,-24217,-24160,-24103,-24046,-23989,-23932,-23875,-23818,-23761,-23704,-23647,-23591,-23534,-23477,-23420,-23364,-23307,-23250,-23194,-23137,-23081,-23024,-22968,-22911,-22855,-22799,-22742,-22686,-22630,-22573,-22517,-22461,-22405,-22349,-22293,-22237,-22181,-22125,-22069,-22013,-21957,-21901,-21845,-21789,-21733,-21678,-21622,-21566,-21510,-21455,-21399,-21343,-21288,-21232,-21177,-21121,-21066,-21010,-20955,-20900,-20844,-20789,-20734,-20678,-20623,-20568,-20513,-20457,-20402,-20347,-20292,-20237,-20182,-20127,-20072,-20017,-19962,-19907,-19852,-19797,-19742,-19688,-19633,-19578,-19523,-19469,-19414,-19359,-19305,-19250,-19195,-19141,-19086,-19032,-18977,-18923,-18868,-18814,-18760,-18705,-18651,-18597,-18542,-18488,-18434,-18380,-18325,-18271,-18217,-18163,-18109,-18055,-18001,-17946,-17892,-17838,-17784,-17731,-17677,-17623,-17569,-17515,-17461,-17407,-17353,-17300,-17246,-17192,-17138,-17085,-17031,-16977,-16924,-16870,-16817,-16763,-16710,-16656,-16603,-16549,-16496,-16442,-16389,-16335,-16282,-16229,-16175,-16122,-16069,-16015,-15962,-15909,-15856,-15802,-15749,-15696,-15643,-15590,-15537,-15484,-15431,-15378,-15325,-15272,-15219,-15166,-15113,-15060,-15007,-14954,-14901,-14848,-14795,-14743,-14690,-14637,-14584,-14531,-14479,-14426,-14373,-14321,-14268,-14215,-14163,-14110,-14057,-14005,-13952,-13900,-13847,-13795,-13742,-13690,-13637,-13585,-13533,-13480,-13428,-13375,-13323,-13271,-13218,-13166,-13114,-13062,-13009,-12957,-12905,-12853,-12800,-12748,-12696,-12644,-12592,-12540,-12488,-12436,-12383,-12331,-12279,-12227,-12175,-12123,-12071,-12019,-11967,-11916,-11864,-11812,-11760,-11708,-11656,-11604,-11552,-11501,-11449,-11397,-11345,-11293,-11242,-11190,-11138,-11086,-11035,-10983,-10931,-10880,-10828,-10777,-10725,-10673,-10622,-10570,-10519,-10467,-10415,-10364,-10312,-10261,-10209,-10158,-10106,-10055,-10004,-9952,-9901,-9849,-9798,-9747,-9695,-9644,-9592,-9541,-9490,-9438,-9387,-9336,-9285,-9233,-9182,-9131,-9080,-9028,-8977,-8926,-8875,-8824,-8772,-8721,-8670,-8619,-8568,-8517,-8466,-8414,-8363,-8312,-8261,-8210,-8159,-8108,-8057,-8006,-7955,-7904,-7853,-7802,-7751,-7700,-7649,-7598,-7547,-7496,-7445,-7395,-7344,-7293,-7242,-7191,-7140,-7089,-7038,-6988,-6937,-6886,-6835,-6784,-6733,-6683,-6632,-6581,-6530,-6480,-6429,-6378,-6327,-6277,-6226,-6175,-6124,-6074,-6023,-5972,-5922,-5871,-5820,-5770,-5719,-5668,-5618,-5567,-5517,-5466,-5415,-5365,-5314,-5264,-5213,-5162,-5112,-5061,-5011,-4960,-4910,-4859,-4808,-4758,-4707,-4657,-4606,-4556,-4505,-4455,-4404,-4354,-4303,-4253,-4202,-4152,-4101,-4051,-4001,-3950,-3900,-3849,-3799,-3748,-3698,-3648,-3597,-3547,-3496,-3446,-3395,-3345,-3295,-3244,-3194,-3144,-3093,-3043,-2992,-2942,-2892,-2841,-2791,-2741,-2690,-2640,-2590,-2539,-2489,-2439,-2388,-2338,-2288,-2237,-2187,-2137,-2086,-2036,-1986,-1935,-1885,-1835,-1784,-1734,-1684,-1633,-1583,-1533,-1483,-1432,-1382,-1332,-1281,-1231,-1181,-1131,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1131,1181,1231,1281,1332,1382,1432,1483,1533,1583,1633,1684,1734,1784,1835,1885,1935,1986,2036,2086,2137,2187,2237,2288,2338,2388,2439,2489,2539,2590,2640,2690,2741,2791,2841,2892,2942,2992,3043,3093,3144,3194,3244,3295,3345,3395,3446,3496,3547,3597,3648,3698,3748,3799,3849,3900,3950,4001,4051,4101,4152,4202,4253,4303,4354,4404,4455,4505,4556,4606,4657,4707,4758,4808,4859,4910,4960,5011,5061,5112,5162,5213,5264,5314,5365,5415,5466,5517,5567,5618,5668,5719,5770,5820,5871,5922,5972,6023,6074,6124,6175,6226,6277,6327,6378,6429,6480,6530,6581,6632,6683,6733,6784,6835,6886,6937,6988,7038,7089,7140,7191,7242,7293,7344,7395,7445,7496,7547,7598,7649,7700,7751,7802,7853,7904,7955,8006,8057,8108,8159,8210,8261,8312,8363,8414,8466,8517,8568,8619,8670,8721,8772,8824,8875,8926,8977,9028,9080,9131,9182,9233,9285,9336,9387,9438,9490,9541,9592,9644,9695,9747,9798,9849,9901,9952,10004,10055,10106,10158,10209,10261,10312,10364,10415,10467,10519,10570,10622,10673,10725,10777,10828,10880,10931,10983,11035,11086,11138,11190,11242,11293,11345,11397,11449,11501,11552,11604,11656,11708,11760,11812,11864,11916,11967,12019,12071,12123,12175,12227,12279,12331,12383,12436,12488,12540,12592,12644,12696,12748,12800,12853,12905,12957,13009,13062,13114,13166,13218,13271,13323,13375,13428,13480,13533,13585,13637,13690,13742,13795,13847,13900,13952,14005,14057,14110,14163,14215,14268,14321,14373,14426,14479,14531,14584,14637,14690,14743,14795,14848,14901,14954,15007,15060,15113,15166,15219,15272,15325,15378,15431,15484,15537,15590,15643,15696,15749,15802,15856,15909,15962,16015,16069,16122,16175,16229,16282,16335,16389,16442,16496,16549,16603,16656,16710,16763,16817,16870,16924,16977,17031,17085,17138,17192,17246,17300,17353,17407,17461,17515,17569,17623,17677,17731,17784,17838,17892,17946,18001,18055,18109,18163,18217,18271,18325,18380,18434,18488,18542,18597,18651,18705,18760,18814,18868,18923,18977,19032,19086,19141,19195,19250,19305,19359,19414,19469,19523,19578,19633,19688,19742,19797,19852,19907,19962,20017,20072,20127,20182,20237,20292,20347,20402,20457,20513,20568,20623,20678,20734,20789,20844,20900,20955,21010,21066,21121,21177,21232,21288,21343,21399,21455,21510,21566,21622,21678,21733,21789,21845,21901,21957,22013,22069,22125,22181,22237,22293,22349,22405,22461,22517,22573,22630,22686,22742,22799,22855,22911,22968,23024,23081,23137,23194,23250,23307,23364,23420,23477,23534,23591,23647,23704,23761,23818,23875,23932,23989,24046,24103,24160,24217,24274,24331,24389,24446,24503,24560,24618,24675,24732,24790,24847,24905,24962,25020,25078,25135,25193,25251,25308,25366,25424,25482,25540,25598,25656,25714,25772,25830,25888,25946,26004,26062,26120,26179,26237,26295,26354,26412,26471,26529,26588,26646,26705,26763,26822,26881,26940,26998,27057,27116,27175,27234,27293,27352,27411,27470,27529,27588,27647,27707,27766,27825,27884,27944,28003,28063,28122,28182,28241,28301,28361,28420,28480,28540,28600,28660,28719,28779,28839,28899,28959,29020,29080,29140,29200,29260,29321,29381,29441,29502,29562,29623,29683,29744,29805,29865,29926,29987,30048,30108,30169,30230,30291,30352,30413,30474,30536,30597,30658,30719,30781,30842,30904,30965,31026,31088,31150,31211,31273,31335,31396,31458,31520,31582,31644,31706,31768,31830,31892,31955,32017,32079,32141,32204,32266,32329,32391,32454,32516,32579,32642,32705,32767,32830,32893,32956,33019,33082,33145,33208,33272,33335,33398,33461,33525,33588,33652,33715,33779,33843,33906,33970,34034,34098,34162,34225,34289,34354,34418,34482,34546,34610,34675,34739,34803,34868,34932,34997,35062,35126,35191,35256,35321,35385,35450,35515,35580,35646,35711,35776,35841,35907,35972,36037,36103,36168,36234,36300,36365,36431,36497,36563,36629,36695,36761,36827,36893,36959,37026,37092,37158,37225,37291,37358,37425,37491,37558,37625,37692,37759,37826,37893,37960,38027,38094,38161,38229,38296,38364,38431,38499,38566,38634,38702,38770,38837,38905,38973,39042,39110,39178,39246,39314,39383,39451,39520,39588,39657,39726,39794,39863,39932,40001,40070,40139,40208,40278,40347,40416,40486,40555,40625,40694,40764,40834,40904,40973,41043,41113,41184,41254,41324,41394,41465,41535,41605,41676,41747,41817,41888,41959,42030,42101,42172,42243,42314,42385,42457,42528,42600,42671,42743,42814,42886,42958,43030,43102,43174,43246,43318,43390,43463,43535,43608,43680,43753,43826,43898,43971,44044,44117,44190,44263,44337,44410,44483,44557,44630,44704,44778,44851,44925,44999,45073,45147,45221,45296,45370,45444,45519,45593,45668,45743,45818,45892,45967,46042,46118,46193,46268,46343,46419,46494,46570,46646,46721,46797,46873,46949,47025,47102,47178,47254,47331,47407,47484,47560,47637,47714,47791,47868,47945,48022,48100,48177,48255,48332,48410,48488,48565,48643,48721,48799,48878,48956,49034,49113,49191,49270,49349,49427,49506,49585,49664,49744,49823,49902,49982,50061,50141,50221,50300,50380,50460,50540,50621,50701,50781,50862,50942,51023,51104,51185,51266,51347,51428,51509,51591,51672,51754,51835,51917,51999,52081,52163,52245,52327,52410,52492,52575,52657,52740,52823,52906,52989,53072,53156,53239,53322,53406,53490,53574,53657,53741,53826,53910,53994,54079,54163,54248,54333,54417,54502,54587,54673,54758,54843,54929,55015,55100,55186,55272,55358,55444,55531,55617,55704,55790,55877,55964,56051,56138,56225,56312,56400,56487,56575,56663,56751,56839,56927,57015,57104,57192,57281,57369,57458,57547,57636,57725,57815,57904,57994,58083,58173,58263,58353,58443,58534,58624,58715,58805,58896,58987,59078,59169,59261,59352,59444,59535,59627,59719,59811,59903,59996,60088,60181,60273,60366,60459,60552,60646,60739,60833,60926,61020,61114,61208,61302,61396,61491,61585,61680,61775,61870,61965,62060,62156,62251,62347,62443,62539,62635,62731,62828,62924,63021,63118,63215,63312,63409,63506,63604,63702,63799,63897,63996,64094,64192,64291,64389,64488,64587,64687,64786,64885,64985,65085,65185,65285,65385,65485,65586,65686,65787,65888,65989,66091,66192,66294,66396,66498,66600,66702,66804,66907,67010,67113,67216,67319,67422,67526,67629,67733,67837,67942,68046,68151,68255,68360,68465,68570,68676,68781,68887,68993,69099,69205,69312,69418,69525,69632,69739,69846,69954,70061,70169,70277,70385,70494,70602,70711,70820,70929,71038,71147,71257,71367,71477,71587,71697,71808,71918,72029,72140,72252,72363,72475,72587,72699,72811,72923,73036,73149,73262,73375,73488,73602,73715,73829,73944,74058,74172,74287,74402,74517,74633,74748,74864,74980,75096,75213,75329,75446,75563,75680,75797,75915,76033,76151,76269,76388,76506,76625,76744,76864,76983,77103,77223,77343,77463,77584,77705,77826,77947,78068,78190,78312,78434,78557,78679,78802,78925,79048,79172,79296,79420,79544,79668,79793,79918,80043,80168,80294,80420,80546,80672,80799,80925,81053,81180,81307,81435,81563,81691,81820,81949,82078,82207,82336,82466,82596,82726,82857,82987,83118,83250,83381,83513,83645,83777,83910,84043,84176,84309,84443,84576,84710,84845,84980,85114,85250,85385,85521,85657,85793,85930,86066,86204,86341,86479,86616,86755,86893,87032,87171,87310,87450,87590,87730,87871,88011,88152,88294,88435,88577,88720,88862,89005,89148,89292,89435,89579,89724,89868,90013,90158,90304,90450,90596,90742,90889,91036,91184,91332,91480,91628,91777,91926,92075,92225,92375,92525,92675,92826,92978,93129,93281,93434,93586,93739,93892,94046,94200,94354,94509,94664,94819,94975,95131,95287,95444,95601,95758,95916,96074,96233,96391,96551,96710,96870,97030,97191,97352,97513,97675,97837,98e3,98163,98326,98489,98653,98818,98982,99148,99313,99479,99645,99812,99979,100146,100314,100482,100651,100820,100990,101159,101330,101500,101671,101843,102015,102187,102360,102533,102706,102880,103054,103229,103404,103580,103756,103933,104109,104287,104465,104643,104821,105e3,105180,105360,105540,105721,105902,106084,106266,106449,106632,106816,107e3,107184,107369,107555,107741,107927,108114,108301,108489,108677,108866,109055,109245,109435,109626,109817,110008,110200,110393,110586,110780,110974,111169,111364,111560,111756,111952,112150,112347,112546,112744,112944,113143,113344,113545,113746,113948,114151,114354,114557,114761,114966,115171,115377,115583,115790,115998,116206,116414,116623,116833,117044,117254,117466,117678,117891,118104,118318,118532,118747,118963,119179,119396,119613,119831,120050,120269,120489,120709,120930,121152,121374,121597,121821,122045,122270,122496,122722,122949,123176,123404,123633,123863,124093,124324,124555,124787,125020,125254,125488,125723,125959,126195,126432,126669,126908,127147,127387,127627,127869,128111,128353,128597,128841,129086,129332,129578,129825,130073,130322,130571,130821,131072,131324,131576,131830,132084,132339,132594,132851,133108,133366,133625,133884,134145,134406,134668,134931,135195,135459,135725,135991,136258,136526,136795,137065,137335,137607,137879,138152,138426,138701,138977,139254,139532,139810,140090,140370,140651,140934,141217,141501,141786,142072,142359,142647,142936,143226,143517,143808,144101,144395,144690,144986,145282,145580,145879,146179,146480,146782,147084,147388,147693,148e3,148307,148615,148924,149235,149546,149859,150172,150487,150803,151120,151438,151757,152077,152399,152722,153045,153370,153697,154024,154352,154682,155013,155345,155678,156013,156349,156686,157024,157363,157704,158046,158389,158734,159079,159427,159775,160125,160476,160828,161182,161537,161893,162251,162610,162970,163332,163695,164060,164426,164793,165162,165532,165904,166277,166651,167027,167405,167784,168164,168546,168930,169315,169701,170089,170479,170870,171263,171657,172053,172451,172850,173251,173653,174057,174463,174870,175279,175690,176102,176516,176932,177349,177769,178190,178612,179037,179463,179891,180321,180753,181186,181622,182059,182498,182939,183382,183827,184274,184722,185173,185625,186080,186536,186995,187455,187918,188382,188849,189318,189789,190261,190736,191213,191693,192174,192658,193143,193631,194122,194614,195109,195606,196105,196606,197110,197616,198125,198636,199149,199664,200182,200703,201226,201751,202279,202809,203342,203878,204416,204956,205500,206045,206594,207145,207699,208255,208815,209376,209941,210509,211079,211652,212228,212807,213389,213973,214561,215151,215745,216341,216941,217544,218149,218758,219370,219985,220603,221225,221849,222477,223108,223743,224381,225022,225666,226314,226966,227621,228279,228941,229606,230275,230948,231624,232304,232988,233676,234367,235062,235761,236463,237170,237881,238595,239314,240036,240763,241493,242228,242967,243711,244458,245210,245966,246727,247492,248261,249035,249813,250596,251384,252176,252973,253774,254581,255392,256208,257029,257855,258686,259522,260363,261209,262060,262917,263779,264646,265519,266397,267280,268169,269064,269965,270871,271782,272700,273624,274553,275489,276430,277378,278332,279292,280258,281231,282210,283195,284188,285186,286192,287204,288223,289249,290282,291322,292369,293423,294485,295554,296630,297714,298805,299904,301011,302126,303248,304379,305517,306664,307819,308983,310154,311335,312524,313721,314928,316143,317368,318601,319844,321097,322358,323629,324910,326201,327502,328812,330133,331464,332805,334157,335519,336892,338276,339671,341078,342495,343924,345364,346816,348280,349756,351244,352744,354257,355783,357321,358872,360436,362013,363604,365208,366826,368459,370105,371765,373440,375130,376835,378555,380290,382040,383807,385589,387387,389202,391034,392882,394747,396630,398530,400448,402384,404338,406311,408303,410314,412344,414395,416465,418555,420666,422798,424951,427125,429321,431540,433781,436045,438332,440643,442978,445337,447720,450129,452564,455024,457511,460024,462565,465133,467730,470355,473009,475692,478406,481150,483925,486732,489571,492443,495348,498287,501261,504269,507313,510394,513512,516667,519861,523094,526366,529680,533034,536431,539870,543354,546881,550455,554074,557741,561456,565221,569035,572901,576818,580789,584815,588896,593033,597229,601483,605798,610174,614613,619117,623686,628323,633028,637803,642651,647572,652568,657640,662792,668024,673338,678737,684223,689797,695462,701219,707072,713023,719074,725227,731486,737853,744331,750922,757631,764460,771411,778490,785699,793041,800521,808143,815910,823827,831898,840127,848520,857081,865817,874730,883829,893117,902602,912289,922186,932298,942633,953199,964003,975054,986361,997931,1009774,1021901,1034322,1047046,1060087,1073455,1087164,1101225,1115654,1130465,1145673,1161294,1177345,1193846,1210813,1228269,1246234,1264730,1283783,1303416,1323658,1344537,1366084,1388330,1411312,1435065,1459630,1485049,1511367,1538632,1566898,1596220,1626658,1658278,1691149,1725348,1760956,1798063,1836758,1877161,1919378,1963536,2009771,2058233,2109087,2162516,2218719,2277919,2340362,2406322,2476104,2550052,2628549,2712030,2800983,2895966,2997613,3106651,3223918,3350381,3487165,3635590,3797206,3973855,4167737,4381502,4618375,4882318,5178251,5512368,5892567,6329090,6835455,7429880,8137527,8994149,10052327,11392683,13145455,15535599,18988036,24413316,34178904,56965752,170910304]),Qn=new Uint32Array([0,333772,667544,1001315,1335086,1668857,2002626,2336395,2670163,3003929,3337694,3671457,4005219,4338979,4672736,5006492,5340245,5673995,6007743,6341488,6675230,7008968,7342704,7676435,8010164,8343888,8677609,9011325,9345037,9678744,10012447,10346145,10679838,11013526,11347209,11680887,12014558,12348225,12681885,13015539,13349187,13682829,14016464,14350092,14683714,15017328,15350936,15684536,16018129,16351714,16685291,17018860,17352422,17685974,18019518,18353054,18686582,19020100,19353610,19687110,20020600,20354080,20687552,21021014,21354466,21687906,22021338,22354758,22688168,23021568,23354956,23688332,24021698,24355052,24688396,25021726,25355046,25688352,26021648,26354930,26688200,27021456,27354702,27687932,28021150,28354356,28687548,29020724,29353888,29687038,30020174,30353296,30686404,31019496,31352574,31685636,32018684,32351718,32684734,33017736,33350722,33683692,34016648,34349584,34682508,35015412,35348300,35681172,36014028,36346868,36679688,37012492,37345276,37678044,38010792,38343524,38676240,39008936,39341612,39674272,40006912,40339532,40672132,41004716,41337276,41669820,42002344,42334848,42667332,42999796,43332236,43664660,43997060,44329444,44661800,44994140,45326456,45658752,45991028,46323280,46655512,46987720,47319908,47652072,47984212,48316332,48648428,48980500,49312548,49644576,49976580,50308556,50640512,50972444,51304352,51636236,51968096,52299928,52631740,52963524,53295284,53627020,53958728,54290412,54622068,54953704,55285308,55616888,55948444,56279972,56611472,56942948,57274396,57605816,57937212,58268576,58599916,58931228,59262512,59593768,59924992,60256192,60587364,60918508,61249620,61580704,61911760,62242788,62573788,62904756,63235692,63566604,63897480,64228332,64559148,64889940,65220696,65551424,65882120,66212788,66543420,66874024,67204600,67535136,67865648,68196120,68526568,68856984,69187360,69517712,69848024,70178304,70508560,70838776,71168960,71499112,71829224,72159312,72489360,72819376,73149360,73479304,73809216,74139096,74468936,74798744,75128520,75458264,75787968,76117632,76447264,76776864,77106424,77435952,77765440,78094888,78424304,78753688,79083032,79412336,79741608,80070840,80400032,80729192,81058312,81387392,81716432,82045440,82374408,82703336,83032224,83361080,83689896,84018664,84347400,84676096,85004760,85333376,85661952,85990488,86318984,86647448,86975864,87304240,87632576,87960872,88289128,88617344,88945520,89273648,89601736,89929792,90257792,90585760,90913688,91241568,91569408,91897200,92224960,92552672,92880336,93207968,93535552,93863088,94190584,94518040,94845448,95172816,95500136,95827416,96154648,96481832,96808976,97136080,97463136,97790144,98117112,98444032,98770904,99097736,99424520,99751256,100077944,100404592,100731192,101057744,101384248,101710712,102037128,102363488,102689808,103016080,103342312,103668488,103994616,104320696,104646736,104972720,105298656,105624552,105950392,106276184,106601928,106927624,107253272,107578872,107904416,108229920,108555368,108880768,109206120,109531416,109856664,110181872,110507016,110832120,111157168,111482168,111807112,112132008,112456856,112781648,113106392,113431080,113755720,114080312,114404848,114729328,115053760,115378136,115702464,116026744,116350960,116675128,116999248,117323312,117647320,117971272,118295176,118619024,118942816,119266560,119590248,119913880,120237456,120560984,120884456,121207864,121531224,121854528,122177784,122500976,122824112,123147200,123470224,123793200,124116120,124438976,124761784,125084528,125407224,125729856,126052432,126374960,126697424,127019832,127342184,127664472,127986712,128308888,128631008,128953072,129275080,129597024,129918912,130240744,130562520,130884232,131205888,131527480,131849016,132170496,132491912,132813272,133134576,133455816,133776992,134098120,134419184,134740176,135061120,135382e3,135702816,136023584,136344272,136664912,136985488,137306016,137626464,137946864,138267184,138587456,138907664,139227808,139547904,139867920,140187888,140507776,140827616,141147392,141467104,141786752,142106336,142425856,142745312,143064720,143384048,143703312,144022512,144341664,144660736,144979744,145298704,145617584,145936400,146255168,146573856,146892480,147211040,147529536,147847968,148166336,148484640,148802880,149121056,149439152,149757200,150075168,150393072,150710912,151028688,151346400,151664048,151981616,152299136,152616576,152933952,153251264,153568496,153885680,154202784,154519824,154836784,155153696,155470528,155787296,156104e3,156420624,156737200,157053696,157370112,157686480,158002768,158318976,158635136,158951216,159267232,159583168,159899040,160214848,160530592,160846256,161161840,161477376,161792832,162108208,162423520,162738768,163053952,163369040,163684080,163999040,164313936,164628752,164943504,165258176,165572784,165887312,166201776,166516160,166830480,167144736,167458912,167773008,168087040,168400992,168714880,169028688,169342432,169656096,169969696,170283216,170596672,170910032,171223344,171536576,171849728,172162800,172475808,172788736,173101600,173414384,173727104,174039728,174352288,174664784,174977200,175289536,175601792,175913984,176226096,176538144,176850096,177161984,177473792,177785536,178097200,178408784,178720288,179031728,179343088,179654368,179965568,180276704,180587744,180898720,181209616,181520448,181831184,182141856,182452448,182762960,183073408,183383760,183694048,184004240,184314368,184624416,184934400,185244288,185554096,185863840,186173504,186483072,186792576,187102e3,187411344,187720608,188029808,188338912,188647936,188956896,189265760,189574560,189883264,190191904,190500448,190808928,191117312,191425632,191733872,192042016,192350096,192658096,192966e3,193273840,193581584,193889264,194196848,194504352,194811792,195119136,195426400,195733584,196040688,196347712,196654656,196961520,197268304,197574992,197881616,198188144,198494592,198800960,199107248,199413456,199719584,200025616,200331584,200637456,200943248,201248960,201554576,201860128,202165584,202470960,202776256,203081456,203386592,203691632,203996592,204301472,204606256,204910976,205215600,205520144,205824592,206128960,206433248,206737456,207041584,207345616,207649568,207953424,208257216,208560912,208864512,209168048,209471488,209774832,210078112,210381296,210684384,210987408,211290336,211593184,211895936,212198608,212501184,212803680,213106096,213408432,213710672,214012816,214314880,214616864,214918768,215220576,215522288,215823920,216125472,216426928,216728304,217029584,217330784,217631904,217932928,218233856,218534704,218835472,219136144,219436720,219737216,220037632,220337952,220638192,220938336,221238384,221538352,221838240,222138032,222437728,222737344,223036880,223336304,223635664,223934912,224234096,224533168,224832160,225131072,225429872,225728608,226027232,226325776,226624240,226922608,227220880,227519056,227817152,228115168,228413088,228710912,229008640,229306288,229603840,229901312,230198688,230495968,230793152,231090256,231387280,231684192,231981024,232277760,232574416,232870960,233167440,233463808,233760096,234056288,234352384,234648384,234944304,235240128,235535872,235831504,236127056,236422512,236717888,237013152,237308336,237603424,237898416,238193328,238488144,238782864,239077488,239372016,239666464,239960816,240255072,240549232,240843312,241137280,241431168,241724960,242018656,242312256,242605776,242899200,243192512,243485744,243778896,244071936,244364880,244657744,244950496,245243168,245535744,245828224,246120608,246412912,246705104,246997216,247289216,247581136,247872960,248164688,248456320,248747856,249039296,249330640,249621904,249913056,250204128,250495088,250785968,251076736,251367424,251658016,251948512,252238912,252529200,252819408,253109520,253399536,253689456,253979280,254269008,254558640,254848176,255137632,255426976,255716224,256005376,256294432,256583392,256872256,257161024,257449696,257738272,258026752,258315136,258603424,258891600,259179696,259467696,259755600,260043392,260331104,260618704,260906224,261193632,261480960,261768176,262055296,262342320,262629248,262916080,263202816,263489456,263776e3,264062432,264348784,264635024,264921168,265207216,265493168,265779024,266064784,266350448,266636e3,266921472,267206832,267492096,267777264,268062336,268347312,268632192,268916960,269201632,269486208,269770688,270055072,270339360,270623552,270907616,271191616,271475488,271759296,272042976,272326560,272610048,272893440,273176736,273459936,273743040,274026048,274308928,274591744,274874432,275157024,275439520,275721920,276004224,276286432,276568512,276850528,277132416,277414240,277695936,277977536,278259040,278540448,278821728,279102944,279384032,279665056,279945952,280226752,280507456,280788064,281068544,281348960,281629248,281909472,282189568,282469568,282749440,283029248,283308960,283588544,283868032,284147424,284426720,284705920,284985024,285264e3,285542912,285821696,286100384,286378976,286657440,286935840,287214112,287492320,287770400,288048384,288326240,288604032,288881696,289159264,289436768,289714112,289991392,290268576,290545632,290822592,291099456,291376224,291652896,291929440,292205888,292482272,292758528,293034656,293310720,293586656,293862496,294138240,294413888,294689440,294964864,295240192,295515424,295790560,296065600,296340512,296615360,296890080,297164704,297439200,297713632,297987936,298262144,298536256,298810240,299084160,299357952,299631648,299905248,300178720,300452128,300725408,300998592,301271680,301544640,301817536,302090304,302362976,302635520,302908e3,303180352,303452608,303724768,303996800,304268768,304540608,304812320,305083968,305355520,305626944,305898272,306169472,306440608,306711616,306982528,307253344,307524064,307794656,308065152,308335552,308605856,308876032,309146112,309416096,309685984,309955744,310225408,310494976,310764448,311033824,311303072,311572224,311841280,312110208,312379040,312647776,312916416,313184960,313453376,313721696,313989920,314258016,314526016,314793920,315061728,315329408,315597024,315864512,316131872,316399168,316666336,316933408,317200384,317467232,317733984,318000640,318267200,318533632,318799968,319066208,319332352,319598368,319864288,320130112,320395808,320661408,320926912,321192320,321457632,321722816,321987904,322252864,322517760,322782528,323047200,323311744,323576192,323840544,324104800,324368928,324632992,324896928,325160736,325424448,325688096,325951584,326215008,326478304,326741504,327004608,327267584,327530464,327793248,328055904,328318496,328580960,328843296,329105568,329367712,329629760,329891680,330153536,330415264,330676864,330938400,331199808,331461120,331722304,331983392,332244384,332505280,332766048,333026752,333287296,333547776,333808128,334068384,334328544,334588576,334848512,335108352,335368064,335627712,335887200,336146624,336405920,336665120,336924224,337183200,337442112,337700864,337959552,338218112,338476576,338734944,338993184,339251328,339509376,339767296,340025120,340282848,340540480,340797984,341055392,341312704,341569888,341826976,342083968,342340832,342597600,342854272,343110848,343367296,343623648,343879904,344136032,344392064,344648e3,344903808,345159520,345415136,345670656,345926048,346181344,346436512,346691616,346946592,347201440,347456224,347710880,347965440,348219872,348474208,348728448,348982592,349236608,349490528,349744320,349998048,350251648,350505152,350758528,351011808,351264992,351518048,351771040,352023872,352276640,352529280,352781824,353034272,353286592,353538816,353790944,354042944,354294880,354546656,354798368,355049952,355301440,355552800,355804096,356055264,356306304,356557280,356808128,357058848,357309504,357560032,357810464,358060768,358311008,358561088,358811104,359060992,359310784,359560480,359810048,360059520,360308896,360558144,360807296,361056352,361305312,361554144,361802880,362051488,362300032,362548448,362796736,363044960,363293056,363541024,363788928,364036704,364284384,364531936,364779392,365026752,365274016,365521152,365768192,366015136,366261952,366508672,366755296,367001792,367248192,367494496,367740704,367986784,368232768,368478656,368724416,368970080,369215648,369461088,369706432,369951680,370196800,370441824,370686752,370931584,371176288,371420896,371665408,371909792,372154080,372398272,372642336,372886304,373130176,373373952,373617600,373861152,374104608,374347936,374591168,374834304,375077312,375320224,375563040,375805760,376048352,376290848,376533248,376775520,377017696,377259776,377501728,377743584,377985344,378227008,378468544,378709984,378951328,379192544,379433664,379674688,379915584,380156416,380397088,380637696,380878176,381118560,381358848,381599040,381839104,382079072,382318912,382558656,382798304,383037856,383277280,383516640,383755840,383994976,384233984,384472896,384711712,384950400,385188992,385427488,385665888,385904160,386142336,386380384,386618368,386856224,387093984,387331616,387569152,387806592,388043936,388281152,388518272,388755296,388992224,389229024,389465728,389702336,389938816,390175200,390411488,390647680,390883744,391119712,391355584,391591328,391826976,392062528,392297984,392533312,392768544,393003680,393238720,393473632,393708448,393943168,394177760,394412256,394646656,394880960,395115136,395349216,395583200,395817088,396050848,396284512,396518080,396751520,396984864,397218112,397451264,397684288,397917248,398150080,398382784,398615424,398847936,399080320,399312640,399544832,399776928,400008928,400240832,400472608,400704288,400935872,401167328,401398720,401629984,401861120,402092192,402323136,402553984,402784736,403015360,403245888,403476320,403706656,403936896,404167008,404397024,404626944,404856736,405086432,405316032,405545536,405774912,406004224,406233408,406462464,406691456,406920320,407149088,407377760,407606336,407834784,408063136,408291392,408519520,408747584,408975520,409203360,409431072,409658720,409886240,410113664,410340992,410568192,410795296,411022304,411249216,411476032,411702720,411929312,412155808,412382176,412608480,412834656,413060736,413286720,413512576,413738336,413964e3,414189568,414415040,414640384,414865632,415090784,415315840,415540800,415765632,415990368,416215008,416439552,416663968,416888288,417112512,417336640,417560672,417784576,418008384,418232096,418455712,418679200,418902624,419125920,419349120,419572192,419795200,420018080,420240864,420463552,420686144,420908608,421130976,421353280,421575424,421797504,422019488,422241344,422463104,422684768,422906336,423127776,423349120,423570400,423791520,424012576,424233536,424454368,424675104,424895744,425116288,425336736,425557056,425777280,425997408,426217440,426437376,426657184,426876928,427096544,427316064,427535488,427754784,427974016,428193120,428412128,428631040,428849856,429068544,429287168,429505664,429724064,429942368,430160576,430378656,430596672,430814560,431032352,431250048,431467616,431685120,431902496,432119808,432336992,432554080,432771040,432987936,433204736,433421408,433637984,433854464,434070848,434287104,434503296,434719360,434935360,435151232,435367008,435582656,435798240,436013696,436229088,436444352,436659520,436874592,437089568,437304416,437519200,437733856,437948416,438162880,438377248,438591520,438805696,439019744,439233728,439447584,439661344,439875008,440088576,440302048,440515392,440728672,440941824,441154880,441367872,441580736,441793472,442006144,442218720,442431168,442643552,442855808,443067968,443280032,443492e3,443703872,443915648,444127296,444338880,444550336,444761696,444972992,445184160,445395232,445606176,445817056,446027840,446238496,446449088,446659552,446869920,447080192,447290400,447500448,447710432,447920320,448130112,448339776,448549376,448758848,448968224,449177536,449386720,449595808,449804800,450013664,450222464,450431168,450639776,450848256,451056640,451264960,451473152,451681248,451889248,452097152,452304960,452512672,452720288,452927808,453135232,453342528,453549760,453756864,453963904,454170816,454377632,454584384,454791008,454997536,455203968,455410304,455616544,455822688,456028704,456234656,456440512,456646240,456851904,457057472,457262912,457468256,457673536,457878688,458083744,458288736,458493600,458698368,458903040,459107616,459312096,459516480,459720768,459924960,460129056,460333056,460536960,460740736,460944448,461148064,461351584,461554976,461758304,461961536,462164640,462367680,462570592,462773440,462976160,463178816,463381344,463583776,463786144,463988384,464190560,464392608,464594560,464796448,464998208,465199872,465401472,465602944,465804320,466005600,466206816,466407904,466608896,466809824,467010624,467211328,467411936,467612480,467812896,468013216,468213440,468413600,468613632,468813568,469013440,469213184,469412832,469612416,469811872,470011232,470210528,470409696,470608800,470807776,471006688,471205472,471404192,471602784,471801312,471999712,472198048,472396288,472594400,472792448,472990400,473188256,473385984,473583648,473781216,473978688,474176064,474373344,474570528,474767616,474964608,475161504,475358336,475555040,475751648,475948192,476144608,476340928,476537184,476733312,476929376,477125344,477321184,477516960,477712640,477908224,478103712,478299104,478494400,478689600,478884704,479079744,479274656,479469504,479664224,479858880,480053408,480247872,480442240,480636512,480830656,481024736,481218752,481412640,481606432,481800128,481993760,482187264,482380704,482574016,482767264,482960416,483153472,483346432,483539296,483732064,483924768,484117344,484309856,484502240,484694560,484886784,485078912,485270944,485462880,485654720,485846464,486038144,486229696,486421184,486612576,486803840,486995040,487186176,487377184,487568096,487758912,487949664,488140320,488330880,488521312,488711712,488901984,489092160,489282240,489472256,489662176,489851968,490041696,490231328,490420896,490610336,490799712,490988960,491178144,491367232,491556224,491745120,491933920,492122656,492311264,492499808,492688256,492876608,493064864,493253056,493441120,493629120,493817024,494004832,494192544,494380160,494567712,494755136,494942496,495129760,495316928,495504e3,495691008,495877888,496064704,496251424,496438048,496624608,496811040,496997408,497183680,497369856,497555936,497741920,497927840,498113632,498299360,498484992,498670560,498856e3,499041376,499226656,499411840,499596928,499781920,499966848,500151680,500336416,500521056,500705600,500890080,501074464,501258752,501442944,501627040,501811072,501995008,502178848,502362592,502546240,502729824,502913312,503096704,50328e4,503463232,503646368,503829408,504012352,504195200,504377984,504560672,504743264,504925760,505108192,505290496,505472736,505654912,505836960,506018944,506200832,506382624,506564320,506745952,506927488,507108928,507290272,507471552,507652736,507833824,508014816,508195744,508376576,508557312,508737952,508918528,509099008,509279392,509459680,509639904,509820032,510000064,51018e4,510359872,510539648,510719328,510898944,511078432,511257856,511437216,511616448,511795616,511974688,512153664,512332576,512511392,512690112,512868768,513047296,513225792,513404160,513582432,513760640,513938784,514116800,514294752,514472608,514650368,514828064,515005664,515183168,515360608,515537952,515715200,515892352,516069440,516246432,516423328,516600160,516776896,516953536,517130112,517306592,517482976,517659264,517835488,518011616,518187680,518363648,518539520,518715296,518891008,519066624,519242144,519417600,519592960,519768256,519943424,520118528,520293568,520468480,520643328,520818112,520992800,521167392,521341888,521516320,521690656,521864896,522039072,522213152,522387168,522561056,522734912,522908640,523082304,523255872,523429376,523602784,523776096,523949312,524122464,524295552,524468512,524641440,524814240,524986976,525159616,525332192,525504640,525677056,525849344,526021568,526193728,526365792,526537760,526709632,526881440,527053152,527224800,527396352,527567840,527739200,527910528,528081728,528252864,528423936,528594880,528765760,528936576,529107296,529277920,529448480,529618944,529789344,529959648,530129856,5303e5,530470048,53064e4,530809888,530979712,531149440,531319072,531488608,531658080,531827488,531996800,532166016,532335168,532504224,532673184,532842080,533010912,533179616,533348288,533516832,533685312,533853728,534022048,534190272,534358432,534526496,534694496,534862400,535030240,535197984,535365632,535533216,535700704,535868128,536035456,536202720,536369888,536536992,536704e3,536870912]);var zr=536870912,Dt=1073741824,Kt=2147483648,bo=3221225472;function vr(e,t){if(t=t>>>0,t<512)return 2048;let r=(e>>>0<<3)/(t>>>8),n=Math.floor(r)>>>0;return n<=2048?n:2048}function wt(e,t,r,n){let a=r-e|0,o=n-t|0;return a===0&&o===0?0:a>=0?o>=0?a>o?Qn[vr(o,a)]>>>0:Dt-1-Qn[vr(a,o)]>>>0:(o=-o,a>o?-Qn[vr(o,a)]>>>0:bo+Qn[vr(a,o)]>>>0):(a=-a,o>=0?a>o?Kt-1-Qn[vr(o,a)]>>>0:Dt+Qn[vr(a,o)]>>>0:(o=-o,a>o?Kt+Qn[vr(o,a)]>>>0:bo-1-Qn[vr(a,o)]>>>0))}var ml=[0,8,109,220,222,241,149,107,75,248,254,140,16,66,74,21,211,47,80,242,154,27,205,128,161,89,77,36,95,110,85,48,212,140,211,249,22,79,200,50,28,188,52,140,202,120,68,145,62,70,184,190,91,197,152,224,149,104,25,178,252,182,202,182,141,197,4,81,181,242,145,42,39,227,156,198,225,193,219,93,122,175,249,0,175,143,70,239,46,246,163,53,163,109,168,135,2,235,25,92,20,145,138,77,69,166,78,176,173,212,166,113,94,161,41,50,239,49,111,164,70,60,2,37,171,75,136,156,11,56,42,146,138,229,73,146,77,61,98,196,135,106,63,197,195,86,96,203,113,101,170,247,181,113,80,250,108,7,255,237,129,226,79,107,112,166,103,241,24,223,239,120,198,58,60,82,128,3,184,66,143,224,145,224,81,206,163,45,63,90,168,114,59,33,159,95,28,139,123,98,125,196,15,70,194,253,54,14,109,226,71,17,161,93,186,87,244,138,20,52,123,251,26,36,17,46,52,231,232,76,31,221,84,37,216,165,212,106,197,242,98,43,39,175,254,145,190,84,118,222,187,136,120,163,236,249],ba=0,_a=0,ld=0;function J(){return _a=_a+1&255,ld++,ml[_a]}function D1(){return ba=ba+1&255,ml[ba]}function F1(){ba=0,_a=0}function O1(e,t){ba=e&255,_a=t&255}function U1(){return{rndIndex:ba,prndIndex:_a}}var lS=ml.length;var Ei="STBAR_SIDE";var cd="ZWRkZGNjYWNjYmNiYmNkZGRkZGRlZGRkZGFjZGVkZGNhZWViX2BgYWFiYmJiYmJjYmNkYmFhYWFhYV9gYWFjYGFiYmNjZGRjY2NjZGRjY2JiX2JjYmFhYWJkYWBgYWBfYWFiYWJiYmBhYGFhYWFgX2BhYmNgYmJiYmNkY2RkZGRqamppZ2VmZmZmaGhoaWlqagNpampragNnZ2ZnaGhpamhnaGVgYWJiY2dqZ2dnZ2dnZmZlZWVlYWFiYmBkZWVlZWdnaGlpaQNoaAMDaWloZmZlZGRmZWdoZmVkYmJjYmNkZWVmZmZkZGRkYmJhY2JjYWVlZWVmZ2doaWlqagNpampqamppaGdiY2hqaGdnampqagNpampra2poZmUDamppaGZnaGVkY2BkZmhoZ2dnZ2doaGhnZWFiY2RkYWRkYGZnA2dnA2ppAwNnaGhoaGhnZmVkYmRkZWZmZWNiYmJkY2VjY2VmZWRkY2NiY2JjZGRhZGNgZ2hoZ2doampqamkDbWtpZQNpaGZmZmcDaWdoaAMDA2ttamVoawNnZ2poamoDZ2hoZGVlaGVlZmZnZ2cDZ2VkZGVlY2RjYWJiZmdmZGVnaGdoaGhoaGhoAwNoZmZmZWVjY2VlZmZlZGNiYmRlZWVkZGVlZWRkY2RjY2NkZGNmZmZkZmcDZ2doaGgDAwNqA2hjZ2doZ2dnZmdnZ2tqamoDaWoDZGYDamloZWppA2oDaWVgXl5kZGcDZ2dnZwNnZmZnZ2ZkZGJgZGJiY2RoZ2RnZwNqagNoaGhoaGhnZmZlZWVlZGVmZmZlZGFjY2JlZGVmZmVlYmRjY2NkZGRkY2JkZGhmZWdnA2tqamppA2tqampoZ2VmZ2hoAwNnamkDagNqa2pramhmZmcDampqamRlZmFjZGJlZGJnZ2dnZ2dlZGhnZmNgYGBjY2RlZ2dnZ2hnA2poA2hoaGgDaGhnZWVlZWZmZWZmZGRkYWFjZWVlZWZmZGRkZGRkYmRkZGRjZGVnZmdnaGdoagMDamlobWtqaWkDaGhnZWhoZ2ZrampqamttampqagMDaGRragNqZWVjYGBgYGJiYmdnZ2doZwNqZ2dlYmBhY2dlZGVnZ2dnZ2YDa2loZmcDaGdoA2dnZmZjZmVnZmVkZGNkZGVlZWVlZmZmZWRlZWVlZWVkZWRlZGdmZmdnZmhqampqamprbG1qa2sDZWVnZ2dmZmtqamplZ2tta2xtamZlZwNnZ2pmZ2ZjYmJgYmJiZ2dmZQNnaGhqZ2VkYmJiZGRmZmZmZ2dnZgNqaQNoaGNoamlnaGdlZmVlZWVlZWRlZGVjZWVlZmZmZWZjZWNjYmRjY2NlZGZmZmZmZ2dmA2tqampnYwNqamlpaWpoZ2VnZ2dmA2lrA2pqA2tqamtraQNnZ2hpawNoZWBjZGBgYmRnZmVkZ2hoaANnZmJiYWBjZGZmZ2RlZmZmaANqaGZnaGdnaGhnaGdlZmRkZWZmZGVjY2NlZWVmZmVmZmZmY2JjY2JjZGNkZGZnZWZnZ2ZnA2traANqZ2gDaWZlamhoZmhlZWcDaWpoZ2dnA2poZWtpaGZqaQNraGhjX19fZGRlZmdjY2ZnZ2gDZmZlYWRjYmJjZmZmZmdmZGVoA2lnZWZmZmhnaGZoZ2ZmZWZlZmZlY2NlZGRlZWZmZmdnZWVlZGRkY2JjY2NlZmZmZ2ZlZmgDamoDaGZqaWhoZGJkbGpmZ2VlZWdoAwNlZ2oDaGdkZGptA2ZmZ2htbGViYmJjaANqZ2VjY2dnaANqaGZkYmFgX15kZGZkZWZlZGZnaGZlZmRmaGdmZWVlZmVlZWdnZ2VlZGRjYmBiZWVlZWRnZWVjZGRjYmNiYmVlZmVlZmVkZmcDAwNnZGtqA2hoZ2dmZ2hoaGhnA2lrZmYDa2hoaANoZmZqam1ubW1qZWVmZWNjZmhnZmZmZ2hqa2RmZ2RjZWhiYmRkZ2dmZmZmZ2hqaWZlZWZoZ2dnZmVkZmVlZWYDaGVkY2RkY2RlZmZmZmZmZWRjYmJjY2NjZGVnZmZmZmZnaGtrZmZmZ2gDaGdmZWRmZ2hoaGcDA2dmZmZnaANoZ2dlZmdrbG5tbWxmYmNjYmFiZWdnZ2dnZ2lramoDZWRkZGRjY2NkZ2ZmZmZoA2hmaGZlZ2dnZmdmZWVmZmhnZ2hnZWVlZGVlY2RkZmZmZmVkYmNkZGRjY2JiY2VnZ2ZmZmdoA2ZnZmZpamoDaGZpA2dnZ2doA2hnaANoaWlqagNoaGloaGpobG1ta2VkZWJlYmNkY2VmZ2hpamkDZ2dnZGJiZGRmZmZmZmZnaGhoZ2doZ2dnZ2hoaGhmaGdnZ2gDAwNmZGRlY2NkZWZmZWRkY2VkYmNiYmJjYmVnZ2dnZmZoaGhmaGkDaWkDA2gDA2dnAwNoZ2dmZ2hpaWhpaWkDA2lqA2psa2hoamttA2VmZGVlZWZnZmVlZmdpaWpqaGZlZWRmZmVkZmZmZmdmZmZoaQNoZmZnA2hnaGZnA2gDA2lqaWRkZGRlZWVlZWRmZWZmZWRkZWJjZWVlY2VnZmZnZmZmaGcDamgDaGlpampqaGdnZWcDaGZoaGhqaQNpaWttbGtqaWxrAwNoaGdmZWZmZGJkZ2ZnZ2doZ2hqaGpoZWRkZWVlZmZmZmVnaGdnZ2hqa2hpaGhoamoDZ2dnaWtpaWhnZ2RkZWZmZmZnaGhnZGZkZGRjY2RkY2NlZmdlZWdoZ2ZnaGhpaWhpampqaGhoZmdnZmhoZ2hoAwNpA2xrbWxsamlpa2lmaANnZ2VlZmVkZGVnZmdnZmgDaANoaWhmZWVlZWVlZmVnZ2dnZ2hoA2tpagNnaWhoA2tnZmZoamkDaGdnZWVlZmZnZ2ZnaGVlaGRkZGVlZmViY2ZmZmZnZ2hpAwNqamkDaWhqa2tpA2ZlZWhnaGdnaGdoaGkDaGlnA2oDZwNpaWhoaGZnZmVkZGVjZ2dnZ2dmZmZoaAMDZmZlZWVlZWZlZmVmZmZmZ2dnZ2hoaWhoaGhqA2hmaGhoaGhnZ2dlZmdnZ2dnZ2hnZ2VlZmVkY2NkZWViZWJiZ2hnZ2hpamxqA2tqa2oDaGppaGZlZWdnZ2cDaWhnaGhoaWhoZ2dnaQNoaGZoZmVmZ2ZkY2VlZmRmZmVmZ2lmZ2ZmZmZmZmZlZWdoZWRlZmZnaANpZmdnaAMDaGdoZ2gDaGhnZ2dmZ2VmZmdnaGhmaGZmZWVmZWNjZWVlY2JkZWVlaGhnZ2hoamoDA2kDbGpoZ2dnaGdmZ2ZnZmgDaGcDaGkDaWkDaGgDaGhoaANlaGZlZmVlZGZlZ2ZlZWZmaGdoZ2dmZmVlZmdmZmZlZWVlZWZnA2hoaANoA2lpaWhoA2hoaGhmZ2dmZ2dnZwNoZ2doaGZjZmVkZWVkYmRkZ2RlZmdlZmhnaWsDAwMDAwNqampoaGdlZWVnZmVoA2hoZ2doA2ppAwNnZ2gDaGhmaANoZWVlY2RlZmZkZWRlZWZoaGhmZ2dmZmZmZmZmZmZlZmVlaAMDZ2hnZ2gDaQNpZ2dnaAMDA2dmZmVmZ2cDA2hoZ2dmaGZmZGRjY2NlZGNjY2VlZ2VlZWdnZ2VnamgDa2ppaWhoZ2VmZ2hnZ2doZ2dnZ2dnA2hnZmdmZmhoZmdoZ2dlZWVlZWVmZGZlZmZmZmhoaWZnZ2ZmZmZmZWVmZmdmZmZnaGhmaGdnZ2hoaGZnZmdmaGdmZ2dnZmZlZmdoaGhnZ2ZnZWVlZGJiY2NlZWNmZmZmZmdnaGgDAwNoaGlqampqagNnZmdnZ2ZmZ2kDamhnZ2dnaGdmZmdnZ2hnZmZnZ2VlZmVkZWZmZWVlZmZmZ2dnZmZnZmZlZWZlZmdnZ2dmZmdpA2lpZ2ZnZ2hoZmZmZ2dnaGdmZ2ZmZmVmZmdoaGZmZWZlZWRiY2NiYmNkZmZmZWZmZmZnaWpsa2lpamtoA2lqaQNoZmNoaANnaANpaGdoaGoDA2loZ2hnZmhmZ2ZmZmVmZWZlZWRlZWVlZWVlaGdmZmVmZWVmZWVmZ2ZlaGhnZmhoamloZ2gDaQNqaGdmA2ZmaGdmZ2dmZmdnaGdnZ2ZnZ2ZlY2VjY2JiY2RnZGZnZ2dnZ2Vpa2ppAwNpaGpqaWVmagNnZmhnZmdoaANoZmhoaWgDagNoaGdnZ2hoZmZlZWVlZWZmZWRmZWVmZmZoaGhmZmZlZWZmZ2dnZmdnZ2ZmaGdoaGhmaAMDA2kDZ2ZoZ2dnaGdnZmZnZ2ZnZ2dnZ2ZnZmZlY2RjY2NjY2JnZ2dmZmZmZmgDagNnaGhqZmhpZWdqaGdjA2cDZ2doaGgDA2hoagNpaGdnZ2dmaGdmZmVjY2VlZGZoZmVkZGVmZ2dlZmdmZmZlZWZmZmZmZGdnZ2ZnaGhoaANoaAMDaGhnaGdoZmdoZmRmZWhnaGdnZ2dnZmdmY2NlZWVkY2JkZWVmZmVnZ2dlZmZraGRkZ2toaGhoZ2RqA2dmZ2doaGdoA2lqZ2oDaWdnA2loZmZnZ2ZmZWRlZmZjZmZkZWZmZmZoZmZmZmZmZWZmZ2dnZmZnZmZmZ2hnZ2hpaWloAwNoZmdpaWdmZmdoZ2ZmZmdnaGdoaGdnZ2VmZGZmZWNjYmJiZWZnZ2ZmZmRlZmtpZmVnaGhoaGdnZmVlZWhoaGdoaGdoAwMDA2lmA2hoaGZmaGdmZmZlZWVlZGZoZmZlZmZmZmZmZWZlZmVkZWVmZ2VmZmVlZmZoZmhnZmkDAwMDZ2doZmloZmcDZ2doZ2ZnaGhoA2hnaANnZ2dkY2VmaGdlZmdlZmZmZWZnaGlqA2dkZGZoA2poaGhmZ2dmA2gDaGdnaGkDAwNoaGhoA2gDaGdoZmZmZWZnZ2ZmZmdmZ2ZnZ2dnZmYDZmZmZWVmZmdnZmVmZmdnZ2hoaGhoAwMDaGdnZ2lnaWhoZ2hoZ2doZ2hoZ2hnaANoZ2dmZWVkZmZlZGVmZmNlZ2dnZWVoA2lmZmhoZ2lqaANqA2dnZ2hpaANnZmdpaWloA2hnaGgDaANoZ2ZmZ2ZmZmZlZWRmZWhmZWdmaGdnZmhnZmVlZWZmZmZlZmZnZmdnZmdmaWdpaQNoZ2hnaWdoA2doaGhoaGhnZWdoZ2dnZ2dnZmZlZGVlZGRlZWVlZmVkaGRlZmVlZmgDA2kDaWtpaGtqA2cDa2poZ2dnZ2hoaGlqA2doZ2hoA2gDaGlnZWZnZWVmZWZlZmdmZ2hnZ2hmZmZmZmVlZWZlZWVoZ2doZ2hnZ2hoaQMDaWlnZ2cDZ2hnaGhoZ2hnZ2dnZ2dnZ2hoaGZmZGRlZWVlZWRlZGVkZWVmZmZmaGhoaWpsamptbW9vb25tam0FBm5tb21tbm1vbW5sa2xsbm5tbWxsb21tbWtrbG1ub29ta29vbW5ua2psbGlra2tqa2tsa2lubm1ubmxqbW1ta2xsbWxtbW5sbm1vb21tbGtqamptbW1rbWxqa21ra2xrA2ltbWwDamtrbGpqbG1rbW1sbm9tbA==";function ud(){let e=atob(cd),t=new Uint8Array(e.length);for(let r=0;r<e.length;r++)t[r]=e.charCodeAt(r);return t}function G1(){let e=ud(),t=new Uint8Array(4096*2);for(let r=0;r<e.length;r++)t[r*2+0]=e[r],t[r*2+1]=255;return{width:128,height:32,data:t,leftOffset:0,topOffset:0}}function Y1(){let e=[];for(let t=33;t<=95;t++)e.push(`STCFN${String(t).padStart(3,"0")}`);return e}function nn(e,t,r,n){let a=[],o=r;for(let i of t.toUpperCase()){let s=i.charCodeAt(0);if(s===32){o+=4;continue}if(s<33||s>95){o+=4;continue}let l=`STCFN${String(s).padStart(3,"0")}`,c=e.get(l);c?(a.push({name:l,x:o,y:n}),o+=c.width):o+=4}return a}function gl(e,t){let r=0;for(let n of t.toUpperCase()){let a=n.charCodeAt(0);if(a===32||a<33||a>95){r+=4;continue}let o=e?.get(`STCFN${String(a).padStart(3,"0")}`);r+=o?o.width:8}return r}function xl(){let e=new Set,t=r=>{let n=r;for(let a=0;a<64;a++){if(n===0)return;let o=lt[n];e.add(`${kn[o.sprite]}${String.fromCharCode(65+o.frame)}0`),n=o.nextState}};for(let r of Je)t(r.upState),t(r.downState),t(r.readyState),t(r.atkState),t(r.flashState),r.flashState&&lt[r.flashState+1]?.sprite===lt[r.flashState].sprite&&t(r.flashState+1);return[...e]}function K1(e){if(e===0)return null;let t=lt[e];return`${kn[t.sprite]}${String.fromCharCode(65+t.frame)}0`}var vo=35,Li=5,Mi=3,j1=2,dd=3,X1=Mi+j1+dd,pl=Mi,hl=pl+j1,q1=hl+1,dl=q1+1,Sl=Li*X1,B1=Sl+1,pd=2*vo,hd=Math.floor(vo/2),W1=1*vo,Z1=1*vo,Sd=2*vo,z1=20,gd=(()=>{let e=[];for(let t=0;t<Li;t++){for(let r=0;r<Mi;r++)e.push(`STFST${t}${r}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e.push("STFGOD0","STFDEAD0"),e})();function $1(){let e=["STBAR","STARMS","STTPRCNT","STTMINUS","STFB0","STFDEAD0","STFGOD0"];for(let t=0;t<10;t++)e.push(`STTNUM${t}`,`STYSNUM${t}`);for(let t=2;t<=7;t++)e.push(`STGNUM${t}`);for(let t=0;t<6;t++)e.push(`STKEYS${t}`);for(let t=0;t<5;t++){for(let r=0;r<3;r++)e.push(`STFST${t}${r}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e}var V1=168;function Q1(e){let t=Math.max(0,Math.min(Math.trunc(e),100));return Math.min(Li-1,Math.floor((100-t)*Li/101))}function yr(e){return Q1(e)*X1}function _o(e,t,r,n,a,o){let i=Math.trunc(t),s=i<0,l=Math.abs(i),c=r;do e.push({name:`${a}${l%10}`,x:c-o,y:n,sid:6}),c-=o,l=Math.floor(l/10);while(l>0);s&&a==="STTNUM"&&e.push({name:"STTMINUS",x:c-8,y:n,sid:6})}function xd(e){return e.health<=0?"STFDEAD0":e.cheatGod||e.powers[0]>0?"STFGOD0":`STFST${Q1(e.health)}1`}function J1(e={}){let t=e.random??D1,r=1,n=0,a=0,o=-1,i=100,s=Array.from({length:9},(p,m)=>m===0||m===1);function l(p){n=0,a=0,o=-1,p?(i=p.health,s=p.weaponOwned.map(Boolean),p.health<=0?r=B1:p.cheatGod||p.powers[0]>0?r=Sl:r=yr(p.health)+1):(i=100,s=Array.from({length:9},(m,S)=>S===0||S===1),r=1)}function c(p){let m=t();if(a<10&&p.health<=0&&(a=9,r=B1,n=1),a<9&&p.bonusCount>0){let S=!1;for(let x=0;x<p.weaponOwned.length;x++){let g=!!p.weaponOwned[x];!!s[x]!==g&&(S=!0,s[x]=g)}S&&(a=8,n=pd,r=yr(p.health)+q1)}if(a<8&&p.damageCount>0&&p.attacker&&p.mo&&p.attacker!==p.mo)if(i-p.health>z1)a=8,n=Z1,r=yr(p.health)+hl;else{a=7;let S=wt(p.mo.x,p.mo.y,p.attacker.x,p.attacker.y),x=p.mo.angle>>>0,g=S-x>>>0,u=g>Kt?-g>>>0:g;n=W1,r=yr(p.health),u<zr?r+=dl:g>Kt?r+=pl:r+=pl+1}a<7&&p.damageCount>0&&(i-p.health>z1?(a=7,n=Z1,r=yr(p.health)+hl):(a=6,n=W1,r=yr(p.health)+dl)),a<6&&(p.attackDown?o===-1?o=Sd:--o===0&&(a=5,r=yr(p.health)+dl,n=1,o=1):o=-1),a<5&&(p.cheatGod||p.powers[0]>0)&&(a=4,r=Sl,n=1),n===0&&(r=yr(p.health)+(m>>>0)%Mi,n=hd,a=0),n--,i=p.health}function f(){return gd[r]??"STFST01"}function d(p,m=1){return bd(p,f(),m)}return{reset:l,tick:c,faceLump:f,build:d}}function bd(e,t,r=1){let n=typeof t=="string"?t:void 0,a=typeof t=="number"?t:r,o=[];for(let d of Xc(a,!0,128,32))o.push({name:Ei,x:d.x,y:d.y});o.push({name:"STBAR",x:0,y:V1}),o.push({name:"STARMS",x:104,y:V1});let i=_d(e);i>=0&&_o(o,Math.max(0,Math.trunc(e.ammo[i])),44,171,"STTNUM",14),_o(o,Math.max(0,Math.trunc(e.health)),90,171,"STTNUM",14),o.push({name:"STTPRCNT",x:90,y:171}),_o(o,Math.max(0,Math.trunc(e.armorPoints)),221,171,"STTNUM",14),o.push({name:"STTPRCNT",x:221,y:171});let s=[111,123,135,111,123,135],l=[172,172,172,182,182,182];for(let d=0;d<6;d++){let p=e.weaponOwned[d+1]?"STYSNUM":"STGNUM";o.push({name:`${p}${d+2}`,x:s[d],y:l[d]})}o.push({name:n??xd(e),x:143,y:168});let c=[173,179,191,185];for(let d=0;d<4;d++)_o(o,Math.max(0,Math.trunc(e.ammo[d])),288,c[d],"STYSNUM",4),_o(o,Math.max(0,Math.trunc(e.maxAmmo[d])),314,c[d],"STYSNUM",4);let f=[171,181,191];for(let d=0;d<3;d++)e.cards[d+3]?o.push({name:`STKEYS${d+3}`,x:239,y:f[d]}):e.cards[d]&&o.push({name:`STKEYS${d}`,x:239,y:f[d]});return o}function _d(e){let t=Je[e.readyWeapon].ammo;return t===ct.am_noammo?-1:t}var e2=["Gamma correction OFF","Gamma correction level 1","Gamma correction level 2","Gamma correction level 3","Gamma correction level 4"],vd=[new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255]),new Uint8Array([2,4,5,7,8,10,11,12,14,15,16,18,19,20,21,23,24,25,26,27,29,30,31,32,33,34,36,37,38,39,40,41,42,44,45,46,47,48,49,50,51,52,54,55,56,57,58,59,60,61,62,63,64,65,66,67,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,163,164,165,166,167,168,169,170,171,172,173,174,175,175,176,177,178,179,180,181,182,183,184,185,186,186,187,188,189,190,191,192,193,194,195,196,196,197,198,199,200,201,202,203,204,205,205,206,207,208,209,210,211,212,213,214,214,215,216,217,218,219,220,221,222,222,223,224,225,226,227,228,229,230,230,231,232,233,234,235,236,237,237,238,239,240,241,242,243,244,245,245,246,247,248,249,250,251,252,252,253,254,255]),new Uint8Array([4,7,9,11,13,15,17,19,21,22,24,26,27,29,30,32,33,35,36,38,39,40,42,43,45,46,47,48,50,51,52,54,55,56,57,59,60,61,62,63,65,66,67,68,69,70,72,73,74,75,76,77,78,79,80,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,133,134,135,136,137,138,139,140,141,142,143,144,144,145,146,147,148,149,150,151,152,153,153,154,155,156,157,158,159,160,160,161,162,163,164,165,166,166,167,168,169,170,171,172,172,173,174,175,176,177,178,178,179,180,181,182,183,183,184,185,186,187,188,188,189,190,191,192,193,193,194,195,196,197,197,198,199,200,201,201,202,203,204,205,206,206,207,208,209,210,210,211,212,213,213,214,215,216,217,217,218,219,220,221,221,222,223,224,224,225,226,227,228,228,229,230,231,231,232,233,234,235,235,236,237,238,238,239,240,241,241,242,243,244,244,245,246,247,247,248,249,250,251,251,252,253,254,254,255]),new Uint8Array([8,12,16,19,22,24,27,29,31,34,36,38,40,41,43,45,47,49,50,52,53,55,57,58,60,61,63,64,65,67,68,70,71,72,74,75,76,77,79,80,81,82,84,85,86,87,88,90,91,92,93,94,95,96,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,160,160,161,162,163,164,165,165,166,167,168,169,169,170,171,172,173,173,174,175,176,176,177,178,179,180,180,181,182,183,183,184,185,186,186,187,188,189,189,190,191,192,192,193,194,195,195,196,197,197,198,199,200,200,201,202,202,203,204,205,205,206,207,207,208,209,210,210,211,212,212,213,214,214,215,216,216,217,218,219,219,220,221,221,222,223,223,224,225,225,226,227,227,228,229,229,230,231,231,232,233,233,234,235,235,236,237,237,238,238,239,240,240,241,242,242,243,244,244,245,246,246,247,247,248,249,249,250,251,251,252,253,253,254,254,255]),new Uint8Array([16,23,28,32,36,39,42,45,48,50,53,55,57,60,62,64,66,68,69,71,73,75,76,78,80,81,83,84,86,87,89,90,92,93,94,96,97,98,100,101,102,103,105,106,107,108,109,110,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,159,160,161,162,163,163,164,165,166,166,167,168,169,169,170,171,172,172,173,174,175,175,176,177,177,178,179,180,180,181,182,182,183,184,184,185,186,187,187,188,189,189,190,191,191,192,193,193,194,195,195,196,196,197,198,198,199,200,200,201,202,202,203,203,204,205,205,206,207,207,208,208,209,210,210,211,211,212,213,213,214,214,215,216,216,217,217,218,219,219,220,220,221,221,222,223,223,224,224,225,225,226,227,227,228,228,229,229,230,230,231,232,232,233,233,234,234,235,235,236,236,237,237,238,239,239,240,240,241,241,242,242,243,243,244,244,245,245,246,246,247,247,248,248,249,249,250,250,251,251,252,252,253,254,254,255,255])];function bl(e,t=0,r=14){let n=Math.min(r,Math.floor(e.length/768)),a=Math.max(0,Math.min(4,Math.round(t))),o=vd[a],i=new Uint8Array(n*256*4);for(let s=0;s<n*256;s++)i[s*4+0]=o[e[s*3+0]],i[s*4+1]=o[e[s*3+1]],i[s*4+2]=o[e[s*3+2]],i[s*4+3]=255;return i}var _l=0;var Jn=2;var Gt=4,Pt=32*65536,Ar=-2147483648,yo=2147483647,va=4*65536,On=41*65536;var Ao=[],ya=0,Ri=0,t2=0,n2=0,r2,a2;function o2(e,t){let r=e.blockMap;ya=r.width,Ri=r.height,t2=r.originX<<16,n2=r.originY<<16,Ao=new Array(ya*Ri).fill(null),r2=t.sectorAt,a2=t.subSectorAt}function Vr(e){e.flags&R.MF_NOSECTOR||(e.snext&&(e.snext.sprev=e.sprev),e.sprev?e.sprev.snext=e.snext:e.sector&&(e.sector.thingList=e.snext),e.snext=e.sprev=null,e.sector=null),e.flags&R.MF_NOBLOCKMAP||(e.bnext&&(e.bnext.bprev=e.bprev),e.bprev?e.bprev.bnext=e.bnext:e.blockIndex>=0&&(Ao[e.blockIndex]=e.bnext),e.bnext=e.bprev=null,e.blockIndex=-1)}function er(e){if(e.subSector=a2(e.x,e.y),!(e.flags&R.MF_NOSECTOR)){let t=r2(e.x,e.y);e.sector=t,e.sprev=null,e.snext=t.thingList,t.thingList&&(t.thingList.sprev=e),t.thingList=e}if(!(e.flags&R.MF_NOBLOCKMAP)){let t=e.x-t2>>23,r=e.y-n2>>23;if(t>=0&&t<ya&&r>=0&&r<Ri){let n=r*ya+t,a=Ao[n];e.bprev=null,e.bnext=a,a&&(a.bprev=e),Ao[n]=e,e.blockIndex=n}else e.bnext=e.bprev=null,e.blockIndex=-1}}function An(e,t,r){if(e<0||t<0||e>=ya||t>=Ri)return!0;let n=Ao[t*ya+e];for(;n;){let a=n.bnext;if(!r(n))return!1;n=a}return!0}function Tn(e,t){return e=Math.abs(e)|0,t=Math.abs(t)|0,e<t?e+t-(e>>1)|0:e+t-(t>>1)|0}function Ht(e,t,r){if(r.dx===0)return e<=r.v1x?r.dy>0?1:0:r.dy<0?1:0;if(r.dy===0)return t<=r.v1y?r.dx<0?1:0:r.dx>0?1:0;let n=e-r.v1x|0,a=t-r.v1y|0,o=q(r.dy>>16,n);return q(a,r.dx>>16)<o?0:1}function Ad(e){return{x:e.v1x,y:e.v1y,dx:e.dx,dy:e.dy}}function wi(e,t,r){if(r.dx===0)return e<=r.x?r.dy>0?1:0:r.dy<0?1:0;if(r.dy===0)return t<=r.y?r.dx<0?1:0:r.dx>0?1:0;let n=e-r.x|0,a=t-r.y|0;if((r.dy^r.dx^n^a)&2147483648)return(r.dy^n)&2147483648?1:0;let o=q(r.dy>>8,n>>8);return q(a>>8,r.dx>>8)<o?0:1}function l2(e,t){return e===0?1:t===0?0:(t^e)<0?3:2}function tr(e){if(e.sideNum[1]===-1||!e.frontSector||!e.backSector)return{top:0,bottom:0,range:0,lowFloor:0};let t=e.frontSector,r=e.backSector,n=t.ceilingHeight<r.ceilingHeight?t.ceilingHeight:r.ceilingHeight,a,o;return t.floorHeight>r.floorHeight?(a=t.floorHeight,o=r.floorHeight):(a=r.floorHeight,o=t.floorHeight),{top:n,bottom:a,range:n-a|0,lowFloor:o}}var jt=0,Xt=1,qt=2,$t=3;function c2(e,t){let r,n;switch(t.slopeType){case 0:r=e[jt]>t.v1y?1:0,n=e[Xt]>t.v1y?1:0,t.dx<0&&(r^=1,n^=1);break;case 1:r=e[$t]<t.v1x?1:0,n=e[qt]<t.v1x?1:0,t.dy<0&&(r^=1,n^=1);break;case 2:r=Ht(e[qt],e[jt],t),n=Ht(e[$t],e[Xt],t);break;case 3:r=Ht(e[$t],e[jt],t),n=Ht(e[qt],e[Xt],t);break;default:return-1}return r===n?r:-1}var Pn=1,To=2,Td=4,vl=8,yl=128,Al=0,u2=0;function Tr(){return++Al}function f2(){Al=0,u2=0}var Ct={x:0,y:0,dx:0,dy:0};function m2(){return Array.from({length:yl},()=>({frac:0,isALine:!1,line:null,thing:null}))}var Tl={trace:Ct,intercepts:m2(),count:0,earlyOut:!1},Pl={trace:{x:0,y:0,dx:0,dy:0},intercepts:m2(),count:0,earlyOut:!1},El,Ci;function d2(e){El=e,Ci=e.source}function p2(e,t){let r=q(t.dy>>8,e.dx)-q(t.dx>>8,e.dy)|0;if(r===0)return 0;let n=q(t.x-e.x>>8,t.dy)+q(e.y-t.y>>8,t.dx)|0;return it(n,r)}function h2(e,t){let r=e.trace,n,a;if(r.dx>65536*16||r.dy>65536*16||r.dx<-65536*16||r.dy<-65536*16?(n=wi(t.v1x,t.v1y,r),a=wi(t.v2x,t.v2y,r)):(n=Ht(r.x,r.y,t),a=Ht(r.x+r.dx|0,r.y+r.dy|0,t)),n===a)return!0;let o=Ad(t),i=p2(r,o);if(i<0)return!0;if(e.earlyOut&&i<65536&&!t.backSector)return!1;if(e.count<yl){let s=e.intercepts[e.count++];s.frac=i,s.isALine=!0,s.line=t,s.thing=null}return!0}function S2(e,t){let r=e.trace,n=(r.dx^r.dy)>0,a,o,i,s;n?(a=t.x-t.radius|0,o=t.y+t.radius|0,i=t.x+t.radius|0,s=t.y-t.radius|0):(a=t.x-t.radius|0,o=t.y-t.radius|0,i=t.x+t.radius|0,s=t.y+t.radius|0);let l=wi(a,o,r),c=wi(i,s,r);if(l===c)return!0;let f={x:a,y:o,dx:i-a|0,dy:s-o|0},d=p2(r,f);if(d<0)return!0;if(e.count<yl){let p=e.intercepts[e.count++];p.frac=d,p.isALine=!1,p.line=null,p.thing=t}return!0}var Pd=e=>h2(Tl,e),Ed=e=>S2(Tl,e),Ld=e=>h2(Pl,e),Md=e=>S2(Pl,e);function Rd(e,t,r){let n=e.count,a=e.intercepts,o=n;for(;o-- >0;){let i=2147483647,s=-1;for(let l=0;l<n;l++)a[l].frac<i&&(i=a[l].frac,s=l);if(i>r||s<0)return!0;if(!t(a[s]))return!1;a[s].frac=2147483647}return!0}function Ll(e,t,r,n=Al){for(let a of ks(Ci,e,t)){let o=El.lines[a];if(o&&o.validCount!==n&&(o.validCount=n,!r(o)))return!1}return!0}function wd(e,t,r,n){for(let a of ks(Ci,e,t)){let o=El.lines[a];if(o&&o.amValidCount!==n&&(o.amValidCount=n,!r(o)))return!1}return!0}function Un(e,t,r,n,a,o){let i=(a&vl)!==0,s=i?Pl:Tl,l=i?++u2:Tr();s.earlyOut=(a&Td)!==0,s.count=0;let c=Ci.blockMap,f=c.originX<<16,d=c.originY<<16;(e-f&8388607)===0&&(e=e+65536|0),(t-d&8388607)===0&&(t=t+65536|0),s.trace.x=e,s.trace.y=t,s.trace.dx=r-e|0,s.trace.dy=n-t|0,e=e-f|0,t=t-d|0;let p=e>>23,m=t>>23;r=r-f|0,n=n-d|0;let S=r>>23,x=n>>23,g,u,h,_,v;S>p?(g=1,h=65536-(e>>7&65535),v=it(n-t|0,Math.abs(r-e)|0)):S<p?(g=-1,h=e>>7&65535,v=it(n-t|0,Math.abs(r-e)|0)):(g=0,h=65536,v=256*65536);let F=(t>>7)+q(h,v)|0;x>m?(u=1,h=65536-(t>>7&65535),_=it(r-e|0,Math.abs(n-t)|0)):x<m?(u=-1,h=t>>7&65535,_=it(r-e|0,Math.abs(n-t)|0)):(u=0,h=65536,_=256*65536);let H=(e>>7)+q(h,_)|0,te=p,O=m;for(let y=0;y<64;y++){if(a&Pn){if(i){if(!wd(te,O,Ld,l))return!1}else if(!Ll(te,O,Pd,l))return!1}if(a&To&&!An(te,O,i?Md:Ed))return!1;if(te===S&&O===x)break;F>>16===O?(F=F+v|0,te+=g):H>>16===te&&(H=H+_|0,O+=u)}return Rd(s,o,65536)}function g2(e){f2();let t=e.sectors.map((s,l)=>({floorHeight:s.floorHeight<<16,ceilingHeight:s.ceilingHeight<<16,floorPic:s.floorPic,ceilingPic:s.ceilingPic,lightLevel:s.lightLevel,special:s.special,tag:s.tag,index:l,thingList:null,specialData:null,soundX:0,soundY:0,soundOrg:{x:0,y:0},soundTarget:null,soundTraversed:0,validCount:0,blockBox:[0,0,0,0],lineIndices:[]})),r=e.lineDefs.map((s,l)=>{let c=e.vertexes[s.v1],f=e.vertexes[s.v2],d=c.x<<16,p=c.y<<16,m=f.x<<16,S=f.y<<16,x=m-d|0,g=S-p|0,u=[0,0,0,0];u[jt]=Math.max(p,S),u[Xt]=Math.min(p,S),u[qt]=Math.min(d,m),u[$t]=Math.max(d,m);let h=s.sideNum[0]>=0?e.sideDefs[s.sideNum[0]]:void 0,_=s.sideNum[1]>=0?e.sideDefs[s.sideNum[1]]:void 0;return{index:l,v1x:d,v1y:p,v2x:m,v2y:S,dx:x,dy:g,flags:s.flags,special:s.special,tag:s.tag,sideNum:[s.sideNum[0],s.sideNum[1]],bbox:u,slopeType:l2(x,g),frontSector:h?t[h.sector]??null:null,backSector:_?t[_.sector]??null:null,validCount:0,amValidCount:0,seen:!1}});for(let s=0;s<r.length;s++){let l=r[s];l.frontSector&&l.frontSector.lineIndices.push(s),l.backSector&&l.backSector!==l.frontSector&&l.backSector.lineIndices.push(s)}let n=e.blockMap,a=n.originX<<16,o=n.originY<<16;for(let s of t){let l=-1/0,c=1/0,f=1/0,d=-1/0;for(let m of s.lineIndices){let S=r[m];l=Math.max(l,S.v1y,S.v2y),c=Math.min(c,S.v1y,S.v2y),f=Math.min(f,S.v1x,S.v2x),d=Math.max(d,S.v1x,S.v2x)}Number.isFinite(l)||(l=c=f=d=0),s.soundX=(f+d)/2|0,s.soundY=(l+c)/2|0,s.soundOrg.x=s.soundX,s.soundOrg.y=s.soundY;let p=(m,S)=>m<0?0:m>=S?S-1:m;s.blockBox[jt]=p(l-o+Pt>>23,n.height),s.blockBox[Xt]=p(c-o-Pt>>23,n.height),s.blockBox[$t]=p(d-a+Pt>>23,n.width),s.blockBox[qt]=p(f-a-Pt>>23,n.width)}let i=e.nodes.map(s=>({x:s.x<<16,y:s.y<<16,dx:s.dx<<16,dy:s.dy<<16,children:[s.children[0],s.children[1]]}));return{sectors:t,lines:r,nodes:i,source:e}}var Pr=[],Ml=!1;function x2(){Pr=[],Ml=!1}function st(e){Pr.push(e)}function En(e){e.removed=!0}function b2(){Ml=!0;for(let t=0;t<Pr.length;t++){let r=Pr[t];r.removed||r.tick&&r.tick()}Ml=!1;let e=!1;for(let t of Pr)if(t.removed){e=!0;break}e&&(Pr=Pr.filter(t=>!t.removed))}function Ni(){return Pr}var v2=new Map,_2=new Set;function y2(e){for(let[t,r]of Object.entries(e))v2.set(t,r)}function A2(e,t){let r=v2.get(e);return r?(r(t),!0):(_2.has(e)||(_2.add(e),console.warn(`action ${e}() not implemented \u2014 state will animate but do nothing`)),!1)}var T2=32768,Cd=4,Yr;function L2(e){Yr=e}var Ln={x:0,y:0,dx:0,dy:0},wl=0,Cl=0,Po=0,Ii=0,ki=0;function Ta(e,t,r){if(r.dx===0)return e===r.x?2:e<=r.x?r.dy>0?1:0:r.dy<0?1:0;if(r.dy===0)return e===r.y?2:t<=r.y?r.dx<0?1:0:r.dx>0?1:0;let n=e-r.x|0,a=t-r.y|0,o=Math.imul(r.dy>>16,n>>16),i=Math.imul(a>>16,r.dx>>16);return i<o?0:o===i?2:1}function Nd(e,t){let r=q(t.dy>>8,e.dx)-q(t.dx>>8,e.dy)|0;if(r===0)return 0;let n=q(t.x-e.x>>8,t.dy)+q(e.y-t.y>>8,t.dx)|0;return it(n,r)}function P2(e,t){let r=Yr.source,n=r.subSectors[e];if(!n)return!0;for(let a=0;a<n.numSegs;a++){let o=r.segs[n.firstSeg+a];if(!o)continue;let i=Yr.lines[o.lineDef];if(!i||i.validCount===t)continue;i.validCount=t;let s=Ta(i.v1x,i.v1y,Ln),l=Ta(i.v2x,i.v2y,Ln);if(s===l)continue;let c={x:i.v1x,y:i.v1y,dx:i.dx,dy:i.dy};if(s=Ta(Ln.x,Ln.y,c),l=Ta(wl,Cl,c),s===l)continue;if(!(i.flags&Cd))return!1;let f=i.frontSector,d=i.backSector;if(!f||!d)return!1;if(f.floorHeight===d.floorHeight&&f.ceilingHeight===d.ceilingHeight)continue;let p=f.ceilingHeight<d.ceilingHeight?f.ceilingHeight:d.ceilingHeight,m=f.floorHeight>d.floorHeight?f.floorHeight:d.floorHeight;if(m>=p)return!1;let S=Nd(Ln,c);if(f.floorHeight!==d.floorHeight){let x=it(m-Po|0,S);x>ki&&(ki=x)}if(f.ceilingHeight!==d.ceilingHeight){let x=it(p-Po|0,S);x<Ii&&(Ii=x)}if(Ii<=ki)return!1}return!0}function Rl(e,t){if(e&T2)return P2(e===-1?0:e&~T2,t);let r=Yr.nodes[e];if(!r)return!0;let n=Ta(Ln.x,Ln.y,r);return n===2&&(n=0),Rl(r.children[n],t)?n===Ta(wl,Cl,r)?!0:Rl(r.children[n^1],t):!1}function Mn(e,t){let r=Yr.source,n=E2(e),a=E2(t),o=n*Yr.sectors.length+a,i=o>>3,s=1<<(o&7);if(r.reject.length>i&&r.reject[i]&s)return!1;let l=Tr();return Po=e.z+e.height-(e.height>>2)|0,Ii=t.z+t.height-Po|0,ki=t.z-Po|0,Ln.x=e.x,Ln.y=e.y,wl=t.x,Cl=t.y,Ln.dx=t.x-e.x|0,Ln.dy=t.y-e.y|0,Rl(Yr.nodes.length-1,l)}function E2(e){return e.sector?e.sector.index:0}var Id=4,kd=64,Pa=0,w2=1,C2=2,N2=3,I2=4,k2=5,D2=6,Di=7,Qt=8,F2=4,O2=64*65536,Ea=2048*65536,U2=[65536,47e3,0,-47e3,-65536,-47e3,0,47e3],G2=[0,47e3,65536,47e3,0,-47e3,-65536,-47e3],Dd=[I2,k2,D2,Di,Pa,w2,C2,N2,Qt],Fd=[N2,w2,k2,Di],be;function H2(e){be=e}function B2(e,t){let r=0,n=e.lastLook-1&3,a=be.players();for(;;e.lastLook=e.lastLook+1&3){if(!a[e.lastLook])continue;if(r++===2||e.lastLook===n)return!1;let o=a[e.lastLook];if(!(o.health<=0)&&o.mo&&Mn(e,o.mo)){if(!t){let i=wt(e.x,e.y,o.mo.x,o.mo.y)-e.angle>>>0;if(i>Dt&&i<bo&&Tn(o.mo.x-e.x,o.mo.y-e.y)>O2)continue}return e.target=o.mo,!0}}}var W2=null;function Il(e,t,r){if(e.validCount===r&&e.soundTraversed<=t+1)return;e.validCount=r,e.soundTraversed=t+1,e.soundTarget=W2;let n=be.lines();for(let a of e.lineIndices){let o=n[a];if(!(o.flags&Id)||tr(o).range<=0)continue;let i=o.frontSector===e?o.backSector:o.frontSector;i&&(o.flags&kd?t||Il(i,1,r):Il(i,t,r))}}function Z2(e,t){W2=e;let r=Tr();t.sector&&Il(t.sector,0,r)}function z2(e){e.threshold=0;let t=e.sector?.soundTarget??null,r=!1;if(t&&t.flags&R.MF_SHOOTABLE&&(e.target=t,r=e.flags&R.MF_AMBUSH?Mn(e,t):!0),!r&&!B2(e,!1))return;let n=me[e.type].seeSound,a=n;switch(n){case"sfx_posit1":case"sfx_posit2":case"sfx_posit3":a="sfx_posit"+(1+J()%3);break;case"sfx_bgsit1":case"sfx_bgsit2":a="sfx_bgsit"+(1+J()%2);break;default:break}if(n!=="sfx_None"){let o=e.type===W.MT_SPIDER||e.type===W.MT_CYBORG;L(o?null:e,a)}Od?.(e),Be(e,me[e.type].seeState)}var Od=null;function Ma(e){if(!e.target)return!1;let t=e.target;return Tn(t.x-e.x,t.y-e.y)>=O2-20*65536+t.radius?!1:Mn(e,t)}function Ud(e){if(!e.target||!Mn(e,e.target))return!1;if(e.flags&R.MF_JUSTHIT)return e.flags&=~R.MF_JUSTHIT,!0;if(e.reactionTime)return!1;let t=Tn(e.x-e.target.x,e.y-e.target.y)-64*65536|0;if(me[e.type].meleeState===0&&(t-=128*65536),t>>=16,e.type===W.MT_VILE&&t>896)return!1;if(e.type===W.MT_UNDEAD){if(t<196)return!1;t>>=1}return(e.type===W.MT_CYBORG||e.type===W.MT_SPIDER||e.type===W.MT_SKULL)&&(t>>=1),t>200&&(t=200),e.type===W.MT_CYBORG&&t>160&&(t=160),J()>=t}function V2(e){if(e.moveDir===Qt)return!1;if(e.moveDir>=8)throw new Error("bad moveDir");let t=me[e.type].speed,r=e.x+t*U2[e.moveDir]|0,n=e.y+t*G2[e.moveDir]|0;if(!be.tryMove(e,r,n)){if(e.flags&R.MF_FLOAT&&be.floatOk?.())return e.z<(be.tmFloorZ?.()??e.z)?e.z=e.z+va|0:e.z=e.z-va|0,e.flags|=R.MF_INFLOAT,!0;let a=be.takeSpecHits();if(a.length===0)return!1;e.moveDir=Qt;let o=!1;for(let i=a.length-1;i>=0;i--)be.useSpecialLine(e,a[i].lineIndex,0)&&(o=!0);return o}return e.flags&=~R.MF_INFLOAT,e.flags&R.MF_FLOAT||(e.z=e.floorZ),!0}function Kr(e){return V2(e)?(e.moveCount=J()&15,!0):!1}function M2(e){if(!e.target)return;let t=e.moveDir,r=Dd[t],n=e.target.x-e.x|0,a=e.target.y-e.y|0,o=[0,0,0];if(n>10*65536?o[1]=Pa:n<-10*65536?o[1]=I2:o[1]=Qt,a<-10*65536?o[2]=D2:a>10*65536?o[2]=C2:o[2]=Qt,!(o[1]!==Qt&&o[2]!==Qt&&(e.moveDir=Fd[((a<0?1:0)<<1)+(n>0?1:0)],e.moveDir!==r&&Kr(e)))){if(J()>200||Math.abs(a)>Math.abs(n)){let i=o[1];o[1]=o[2],o[2]=i}if(o[1]===r&&(o[1]=Qt),o[2]===r&&(o[2]=Qt),!(o[1]!==Qt&&(e.moveDir=o[1],Kr(e)))&&!(o[2]!==Qt&&(e.moveDir=o[2],Kr(e)))&&!(t!==Qt&&(e.moveDir=t,Kr(e)))){if(J()&1){for(let i=Pa;i<=Di;i++)if(i!==r&&(e.moveDir=i,Kr(e)))return}else for(let i=Di;i!==Pa-1;i--)if(i!==r&&(e.moveDir=i,Kr(e)))return;r!==Qt&&(e.moveDir=r,Kr(e))||(e.moveDir=Qt)}}}function pt(e){e.target&&(e.flags&=~R.MF_AMBUSH,e.angle=wt(e.x,e.y,e.target.x,e.target.y),e.target.flags&R.MF_SHADOW&&(e.angle=e.angle+(J()-J()<<21)>>>0))}function Y2(e){if(!e.target)return;pt(e),L(e,"sfx_pistol");let t=e.angle,r=be.aimLineAttack(e,t,Ea),n=J()-J()<<20|0,a=(J()%5+1)*3;be.lineAttack(e,t+n>>>0,Ea,r,a)}function K2(e){if(!e.target)return;L(e,"sfx_shotgn"),pt(e);let t=e.angle,r=be.aimLineAttack(e,t,Ea);for(let n=0;n<3;n++){let a=t+(J()-J()<<20)>>>0,o=(J()%5+1)*3;be.lineAttack(e,a,Ea,r,o)}}function j2(e){if(e.target){if(pt(e),Ma(e)){L(e,"sfx_claw");let t=(J()%8+1)*3;be.damageMobj(e.target,e,e,t);return}be.spawnMissile(e,e.target,W.MT_TROOPSHOT)}}function X2(e){if(e.target&&(pt(e),Ma(e))){let t=(J()%10+1)*4;be.damageMobj(e.target,e,e,t)}}function q2(e){if(e.target){if(pt(e),Ma(e)){let t=(J()%6+1)*10;be.damageMobj(e.target,e,e,t);return}be.spawnMissile(e,e.target,W.MT_HEADSHOT)}}function $2(e){e.target&&(pt(e),be.spawnMissile(e,e.target,W.MT_ROCKET))}function Q2(e){if(e.target){if(Ma(e)){L(e,"sfx_claw");let t=(J()%8+1)*10;be.damageMobj(e.target,e,e,t);return}be.spawnMissile(e,e.target,W.MT_BRUISERSHOT)}}function J2(e){if(!e.target)return;pt(e),e.z=e.z+16*65536|0;let t=be.spawnMissile(e,e.target,W.MT_TRACER);e.z=e.z-16*65536|0,t.x=t.x+t.momx|0,t.y=t.y+t.momy|0,t.tracer=e.target}var R2=201326592;function eu(e){if(be.gameTic()&3)return;be.spawnPuff(e.x,e.y,e.z,!1);let t=be.spawnMobj(e.x-e.momx|0,e.y-e.momy|0,e.z,W.MT_SMOKE);t.momz=65536,t.tics-=J()&3,t.tics<1&&(t.tics=1);let r=e.tracer;if(!r||r.health<=0)return;let n=wt(e.x,e.y,r.x,r.y);n!==e.angle&&(n-e.angle>>>0>2147483648?(e.angle=e.angle-R2>>>0,n-e.angle>>>0<2147483648&&(e.angle=n)):(e.angle=e.angle+R2>>>0,n-e.angle>>>0>2147483648&&(e.angle=n)));let a=e.angle>>>19&8191,o=me[e.type].speed;e.momx=q(o,et[a]),e.momy=q(o,$e[a]);let i=Tn(r.x-e.x,r.y-e.y);i=i/o|0,i<1&&(i=1),((r.z+40*65536-e.z)/i|0)<e.momz?e.momz=e.momz-65536/8|0:e.momz=e.momz+65536/8|0}function tu(e){e.target&&(pt(e),L(e,"sfx_skeswg"))}function nu(e){if(e.target&&(pt(e),Ma(e))){let t=(J()%10+1)*6;L(e,"sfx_skepch"),be.damageMobj(e.target,e,e,t)}}function ru(e){pt(e),L(e,"sfx_manatk")}var La=Dt/8;function au(e){if(!e.target)return;pt(e),e.angle=e.angle+La>>>0,be.spawnMissile(e,e.target,W.MT_FATSHOT);let t=be.spawnMissile(e,e.target,W.MT_FATSHOT);t.angle=t.angle+La>>>0;let r=t.angle>>>19&8191,n=me[t.type].speed;t.momx=q(n,et[r]),t.momy=q(n,$e[r])}function ou(e){if(!e.target)return;pt(e),e.angle=e.angle-La>>>0,be.spawnMissile(e,e.target,W.MT_FATSHOT);let t=be.spawnMissile(e,e.target,W.MT_FATSHOT);t.angle=t.angle-La*2>>>0;let r=t.angle>>>19&8191,n=me[t.type].speed;t.momx=q(n,et[r]),t.momy=q(n,$e[r])}function iu(e){if(!e.target)return;pt(e);let t=be.spawnMissile(e,e.target,W.MT_FATSHOT);t.angle=t.angle-La/2>>>0;let r=t.angle>>>19&8191,n=me[t.type].speed;t.momx=q(n,et[r]),t.momy=q(n,$e[r]),t=be.spawnMissile(e,e.target,W.MT_FATSHOT),t.angle=t.angle+La/2>>>0,r=t.angle>>>19&8191,n=me[t.type].speed,t.momx=q(n,et[r]),t.momy=q(n,$e[r])}var Nl=20*65536;function kl(e){if(!e.target)return;let t=e.target;e.flags|=R.MF_SKULLFLY,L(e,me[e.type].attackSound),pt(e);let r=e.angle>>>19&8191;e.momx=q(Nl,et[r]),e.momy=q(Nl,$e[r]);let n=Tn(t.x-e.x,t.y-e.y);n=n/Nl|0,n<1&&(n=1),e.momz=(t.z+(t.height>>1)-e.z)/n|0}function su(e){if(!e.target)return;L(e,"sfx_shotgn"),pt(e);let t=e.angle,r=be.aimLineAttack(e,t,Ea),n=t+(J()-J()<<20)>>>0,a=(J()%5+1)*3;be.lineAttack(e,n,Ea,r,a)}function lu(e){pt(e),!(J()<40)&&(!e.target||e.target.health<=0||!Mn(e,e.target))&&Be(e,me[e.type].seeState)}function cu(e){pt(e),!(J()<10)&&(!e.target||e.target.health<=0||!Mn(e,e.target))&&Be(e,me[e.type].seeState)}function uu(e){e.target&&(pt(e),be.spawnMissile(e,e.target,W.MT_ARACHPLAZ))}function fu(e){be.radiusAttack(e,e.target,128)}function mu(e){let t=be.commercial?.()&&e.health<-50?"sfx_pdiehi":"sfx_pldeth";L(e,t)}function du(e){L(e,"sfx_metal"),Ra(e)}function pu(e){L(e,"sfx_bspwlk"),Ra(e)}function hu(e){L(e,"sfx_hoof"),Ra(e)}function Su(e){be.bossDeath?.(e)}function gu(e){Fi(e),be.keenDie?.(e)}function xu(e){L(e,"sfx_vilatk")}function bu(e){L(e,"sfx_flamst"),Eo(e)}function _u(e){L(e,"sfx_flame"),Eo(e)}function Eo(e){let t=e.tracer;if(!t||!e.target||!Mn(e.target,t))return;let r=t.angle>>>19&8191;be.unsetThingPosition(e),e.x=t.x+q(24*65536,et[r])|0,e.y=t.y+q(24*65536,$e[r])|0,e.z=t.z,be.setThingPosition(e)}function vu(e){if(!e.target)return;pt(e);let t=be.spawnMobj(e.target.x,e.target.y,e.target.z,W.MT_FIRE);e.tracer=t,t.target=e,t.tracer=e.target,Eo(t)}function yu(e){if(!e.target||(pt(e),!Mn(e,e.target)))return;L(e,"sfx_barexp"),be.damageMobj(e.target,e,e,20),e.target.momz=1e3*65536/me[e.target.type].mass|0;let t=e.tracer;if(!t)return;let r=e.angle>>>19&8191;t.x=e.target.x-q(24*65536,et[r])|0,t.y=e.target.y-q(24*65536,$e[r])|0,be.radiusAttack(t,e,70)}function Au(e){if(e.moveDir!==Qt&&be.checkPosition&&be.blockMapOrigin){let t=be.checkPosition,r=be.blockThingsIterator??An,{x:n,y:a}=be.blockMapOrigin(),o=e.x+me[e.type].speed*U2[e.moveDir]|0,i=e.y+me[e.type].speed*G2[e.moveDir]|0,s=o-n-Pt*2>>23,l=o-n+Pt*2>>23,c=i-a-Pt*2>>23,f=i-a+Pt*2>>23,d=null,p=m=>{if(!(m.flags&R.MF_CORPSE)||m.tics!==-1)return!0;let S=me[m.type];if(S.raiseState===Oe.S_NULL)return!0;let x=S.radius+me[W.MT_VILE].radius|0;if(Math.abs(m.x-o)>x||Math.abs(m.y-i)>x)return!0;d=m,d.momx=d.momy=0,d.height<<=2;let g=t(d,d.x,d.y);return d.height>>=2,!g};for(let m=s;m<=l;m++)for(let S=c;S<=f;S++)if(!r(m,S,p)&&d){let x=d,g=e.target;e.target=x,pt(e),e.target=g,Be(e,Oe.S_VILE_HEAL1),L(x,"sfx_slop");let u=me[x.type];Be(x,u.raiseState),x.height<<=2,x.flags=u.flags,x.health=u.spawnHealth,x.target=null;return}}Ra(e)}function Tu(e,t,r){if(r()>20)return;let n=t>>>19&8191,a=4*65536+(3*(me[e.type].radius+me[W.MT_SKULL].radius)/2|0)|0,o=e.x+q(a,et[n])|0,i=e.y+q(a,$e[n])|0,s=e.z+8*65536|0,l=be.spawnMobj(o,i,s,W.MT_SKULL);if(!be.tryMove(l,l.x,l.y)){be.damageMobj(l,e,e,1e4);return}l.target=e.target,kl(l)}function Pu(e){e.target&&(pt(e),be.painShootSkull?.(e,e.angle))}function Eu(e){Fi(e),be.painShootSkull?.(e,e.angle+Dt>>>0),be.painShootSkull?.(e,e.angle+Kt>>>0),be.painShootSkull?.(e,e.angle+bo>>>0)}function Lu(e){}function Mu(e){}function Ru(e){}function wu(e){}function Cu(e){}function Nu(e){}function Iu(e){}function ku(e){}function Fi(e){e.flags&=~R.MF_SOLID}function Du(e){let t=me[e.type].deathSound,r=t;switch(t){case"sfx_None":case"0":return;case"sfx_podth1":case"sfx_podth2":case"sfx_podth3":r="sfx_podth"+(1+J()%3);break;case"sfx_bgdth1":case"sfx_bgdth2":r="sfx_bgdth"+(1+J()%2);break;default:break}let n=e.type===W.MT_SPIDER||e.type===W.MT_CYBORG;L(n?null:e,r)}function Fu(e){L(e,"sfx_slop")}function Ou(e){let t=me[e.type].painSound;t!=="sfx_None"&&L(e,t)}function Ra(e){if(e.reactionTime&&e.reactionTime--,e.threshold&&(!e.target||e.target.health<=0?e.threshold=0:e.threshold--),e.moveDir<8){e.angle=(e.angle&7<<29)>>>0;let a=e.angle-(e.moveDir<<29)|0;a>0?e.angle=e.angle-Dt/2>>>0:a<0&&(e.angle=e.angle+Dt/2>>>0)}if(!e.target||!(e.target.flags&R.MF_SHOOTABLE)){if(B2(e,!0))return;Be(e,me[e.type].spawnState);return}let t=be.skill?.()??Jn,r=be.fastMonsters?.()??t===Gt;if(e.flags&R.MF_JUSTATTACKED){e.flags&=~R.MF_JUSTATTACKED,t!==Gt&&!r&&M2(e);return}let n=me[e.type];if(n.meleeState&&Ma(e)){n.attackSound!=="sfx_None"&&L(e,n.attackSound),Be(e,n.meleeState);return}if(n.missileState&&(t>=Gt||r||!e.moveCount)&&Ud(e)){Be(e,n.missileState),e.flags|=R.MF_JUSTATTACKED;return}(--e.moveCount<0||!V2(e))&&M2(e),n.activeSound!=="sfx_None"&&J()<3&&L(e,n.activeSound)}var Dl=21,Ui=0,Gi=Dl-1,nr=10,Fl=40,Hd=8,Bd=2*Math.PI/65536,Wd=75,Oi=Wd*Math.PI/180,Uu=200;function jr(e){let t=Math.round(e);return t<Ui?Ui:t>Gi?Gi:t}function Ol(e){let t=jr(e);return Fl*Math.pow(10,(t-nr)/10)}function Gu(e){return`${(Ol(e)/Fl).toFixed(1)}X`}function Ul(e){return`${(Ol(e)/Fl).toFixed(1)}\xD7`}function Xr(e){return Number.isFinite(e)?e<-Oi?-Oi:e>Oi?Oi:e:0}function qr(e){return e===0?0:Math.round(Math.tan(Xr(e))*65536)|0}var Hi=class{_sensitivity=nr;_mouseMove=!0;_verticalLook=!1;_invertY=!1;turnAccum=0;forwardAccum=0;pitchAccum=0;get sensitivity(){return this._sensitivity}get factor(){return Ol(this._sensitivity)}get mouseMove(){return this._mouseMove}get verticalLook(){return this._verticalLook}get invertY(){return this._invertY}get yAxisMode(){return this._verticalLook?"look":this._mouseMove?"move":"off"}setSensitivity(t){this._sensitivity=jr(t)}setMouseMove(t){this._mouseMove=t,t&&(this._verticalLook=!1),this.forwardAccum=0,this.pitchAccum=0}setVerticalLook(t){this._verticalLook=t,t&&(this._mouseMove=!1),this.forwardAccum=0,this.pitchAccum=0}setInvertY(t){this._invertY=t}onMouseMove(t,r){if(Math.abs(t)>Uu||Math.abs(r)>Uu)return;let n=this.factor;if(this.turnAccum-=t*n,this._verticalLook){let a=this._invertY?1:-1;this.pitchAccum+=r*a*n*Bd}else this._mouseMove&&(this.forwardAccum-=r*(n/Hd))}clearAccumulators(){this.turnAccum=0,this.forwardAccum=0,this.pitchAccum=0}drainTic(t){let r=Math.round(this.turnAccum)||0,n=Math.max(-32768,Math.min(32767,r))||0;this.turnAccum=r===n?this.turnAccum-n:0;let a=0;if(this._mouseMove){let i=Math.round(this.forwardAccum)||0;a=Math.max(-t,Math.min(t,i))||0,this.forwardAccum=i===a?this.forwardAccum-a:0}else this.forwardAccum=0;let o=this._verticalLook?this.pitchAccum:0;return this.pitchAccum=0,{angleTurn:n,forwardMove:a,pitchDelta:o}}};var Gl=65536,Gn=30*65536,Bi=4096,Hu=59392,Bu=0,Bt;function Wu(e){Bt=e}var Hl=new WeakMap;function Be(e,t){do{if(t===Bu)return e.state=Bu,rr(e),!1;let r=lt[t];if(e.state=t,e.tics=r.tics,e.sprite=r.sprite,e.frame=r.frame,r.action&&(A2(r.action,e),e.removed))return!1;t=r.nextState}while(e.tics===0);return!0}function Ft(e,t,r,n){let a=me[n],o=lt[a.spawnState],i=a.flags,s={x:e,y:t,z:0,angle:0,momx:0,momy:0,momz:0,radius:a.radius,height:a.height,floorZ:0,ceilingZ:0,type:n,state:a.spawnState,tics:o.tics,sprite:o.sprite,frame:o.frame,flags:i,health:a.spawnHealth,subSector:0,player:null,removed:!1,bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1,target:null,tracer:null,lastLook:0,reactionTime:(Bt.skill?.()??Jn)===Gt?0:a.reactionTime,threshold:0,moveDir:Pa,moveCount:0,spawnPoint:{x:0,y:0,angle:0,type:0,options:0}};s.lastLook=J()%F2,er(s);let l=Bt.sectorAt(e,t);s.floorZ=l.floorHeight,s.ceilingZ=l.ceilingHeight,r===Ar?s.z=s.floorZ:r===yo?s.z=s.ceilingZ-a.height|0:s.z=r;let c={removed:!1,tick:()=>zu(s),save:{kind:"mobj",data:s},mobj:s};return Hl.set(s,c),st(c),s}function Zu(e){let t={removed:!1,tick:()=>zu(e),save:{kind:"mobj",data:e},mobj:e};Hl.set(e,t),st(t)}function rr(e){Vr(e),Qc(e),e.removed=!0;let t=Hl.get(e);t&&En(t)}function Zd(e){if(e.momx===0&&e.momy===0){e.flags&R.MF_SKULLFLY&&(e.flags&=~R.MF_SKULLFLY,e.momx=e.momy=e.momz=0,Be(e,me[e.type].spawnState));return}let t=e.player;e.momx>Gn?e.momx=Gn:e.momx<-Gn&&(e.momx=-Gn),e.momy>Gn?e.momy=Gn:e.momy<-Gn&&(e.momy=-Gn);let r=e.momx,n=e.momy;do{let a,o;if(r>Gn/2||n>Gn/2?(a=e.x+(r/2|0)|0,o=e.y+(n/2|0)|0,r>>=1,n>>=1):(a=e.x+r|0,o=e.y+n|0,r=n=0),!Bt.tryMove(e,a,o))if(e.player)Bt.slideMove(e);else if(e.flags&R.MF_MISSILE){if(Bt.ceilingLine?.()?.backSector?.ceilingPic==="F_SKY1"){rr(e);return}Bt.explodeMissile(e);return}else e.momx=0,e.momy=0}while(r!==0||n!==0);e.flags&(R.MF_MISSILE|R.MF_SKULLFLY)||e.z>e.floorZ||e.flags&R.MF_CORPSE&&(e.momx>65536/4||e.momx<-65536/4||e.momy>65536/4||e.momy<-65536/4)&&e.floorZ!==Bt.sectorAt(e.x,e.y).floorHeight||(e.momx>-Bi&&e.momx<Bi&&e.momy>-Bi&&e.momy<Bi&&(!t||t.cmd.forwardMove===0&&t.cmd.sideMove===0)?(t&&e.state-Oe.S_PLAY_RUN1>>>0<4&&Be(e,Oe.S_PLAY),e.momx=0,e.momy=0):(e.momx=q(e.momx,Hu),e.momy=q(e.momy,Hu)))}function zd(e){if(e.player&&e.z<e.floorZ&&(e.player.viewHeight-=e.floorZ-e.z|0,e.player.deltaViewHeight=On-e.player.viewHeight>>3),e.z=e.z+e.momz|0,e.flags&R.MF_FLOAT&&e.target&&!(e.flags&R.MF_SKULLFLY)&&!(e.flags&R.MF_INFLOAT)){let t=Tn(e.x-e.target.x|0,e.y-e.target.y|0),r=e.target.z+(e.height>>1)-e.z|0;r<0&&t<-(r*3)?e.z=e.z-va|0:r>0&&t<r*3&&(e.z=e.z+va|0)}if(e.z<=e.floorZ){if(e.flags&R.MF_SKULLFLY&&(e.momz=-e.momz|0),e.momz<0&&(e.player&&e.momz<-Gl*8&&(e.player.deltaViewHeight=e.momz>>3,L(e,"sfx_oof")),e.momz=0),e.z=e.floorZ,e.flags&R.MF_MISSILE&&!(e.flags&R.MF_NOCLIP)){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){rr(e);return}Bt.explodeMissile(e);return}}else e.flags&R.MF_NOGRAVITY||(e.momz===0?e.momz=-Gl*2:e.momz=e.momz-Gl|0);if(e.z+e.height>e.ceilingZ&&(e.momz>0&&(e.momz=0),e.z=e.ceilingZ-e.height|0,e.flags&R.MF_SKULLFLY&&(e.momz=-e.momz|0),e.flags&R.MF_MISSILE&&!(e.flags&R.MF_NOCLIP))){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){rr(e);return}Bt.explodeMissile(e);return}}var Vd=8;function Yd(e){let t=e.spawnPoint.x<<16|0,r=e.spawnPoint.y<<16|0;if(Bt.checkPosition&&!Bt.checkPosition(e,t,r))return;let n=e.sector?e.sector.floorHeight:e.floorZ,a=Ft(e.x,e.y,n,W.MT_TFOG);L(a,"sfx_telept");let o=Bt.sectorAt(t,r),i=Ft(t,r,o.floorHeight,W.MT_TFOG);L(i,"sfx_telept");let s=e.spawnPoint,c=me[e.type].flags&R.MF_SPAWNCEILING?yo:Ar,f=Ft(t,r,c,e.type);f.spawnPoint={...s},f.angle=zr*(s.angle/45|0)>>>0,s.options&Vd&&(f.flags|=R.MF_AMBUSH),f.reactionTime=18,rr(e)}function zu(e){if(!((e.momx!==0||e.momy!==0||e.flags&R.MF_SKULLFLY)&&(Zd(e),e.removed))&&!((e.z!==e.floorZ||e.momz!==0)&&(zd(e),e.removed)))if(e.tics!==-1)e.tics--,e.tics<=0&&Be(e,lt[e.state].nextState);else{if(!(e.flags&R.MF_COUNTKILL)||!Bt.respawnMonsters?.()||(e.moveCount++,e.moveCount<420)||(Bt.levelTime?.()??0)&31||J()>4)return;Yd(e)}}function Bl(e){e.momx=e.momy=e.momz=0,Be(e,me[e.type].deathState),e.tics-=J()&3,e.tics<1&&(e.tics=1),e.flags&=~R.MF_MISSILE,me[e.type].deathSound!=="sfx_None"&&L(e,me[e.type].deathSound)}function wa(e,t,r,n){r=r+(J()-J()<<10)|0;let a=Ft(e,t,r,W.MT_PUFF);a.momz=65536,a.tics-=J()&3,a.tics<1&&(a.tics=1),n&&Be(a,Oe.S_PUFF3)}function Vu(e,t,r,n){r=r+(J()-J()<<10)|0;let a=Ft(e,t,r,W.MT_BLOOD);a.momz=65536*2,a.tics-=J()&3,a.tics<1&&(a.tics=1),n<=12&&n>=9?Be(a,Oe.S_BLOOD2):n<9&&Be(a,Oe.S_BLOOD3)}function Yu(e){e.tics-=J()&3,e.tics<1&&(e.tics=1),e.x=e.x+(e.momx>>1)|0,e.y=e.y+(e.momy>>1)|0,e.z=e.z+(e.momz>>1)|0,Bt.tryMove(e,e.x,e.y)||Bl(e)}function Ku(e,t,r){let n=Ft(e.x,e.y,e.z+32*65536|0,r);me[r].seeSound!=="sfx_None"&&L(n,me[r].seeSound),n.target=e;let a=wt(e.x,e.y,t.x,t.y);t.flags&R.MF_SHADOW&&(a=a+(J()-J()<<20)>>>0),n.angle=a;let o=a>>>19&8191,i=me[n.type].speed;n.momx=q(i,et[o]),n.momy=q(i,$e[o]);let s=Tn(t.x-e.x,t.y-e.y);return s=s/i|0,s<1&&(s=1),n.momz=(t.z-e.z)/s|0,Yu(n),n}var Er;function ju(e){Er=e}function Xu(e,t){let r=e.player,n=r?r.autoAim!==!1:!0,a=r?r.pitch:0,o=a!==0?qr(a):0,i=e.angle,s=o,l=!1;n&&(s=Er.aimLineAttack(e,i,1024*65536,o),Er.lineTarget()||(i=i+(1<<26)>>>0,s=Er.aimLineAttack(e,i,1024*65536,o),Er.lineTarget()||(i=i-(2<<26)>>>0,s=Er.aimLineAttack(e,i,1024*65536,o)),Er.lineTarget()||(i=e.angle,s=o)),l=!!Er.lineTarget());let c=Ft(e.x,e.y,e.z+32*65536|0,t);me[t].seeSound!=="sfx_None"&&L(c,me[t].seeSound),c.target=e,c.angle=i;let f=i>>>19&8191,d=me[t].speed;if(a===0)c.momx=q(d,et[f]),c.momy=q(d,$e[f]),c.momz=q(d,s);else{let p=l?Math.atan(s/65536):Xr(a),m=Math.round(d*Math.cos(p))|0;c.momx=q(m,et[f]),c.momy=q(m,$e[f]),c.momz=Math.round(d*Math.sin(p))|0}return Yu(c),c}var zl=64*65536,Kd=1,jd=2,Xd=8,ze,Ro=0,Vi=0,Yi=0,mt=[0,0,0,0],hn=0,ir=0,wo=0,Co=null,zi=!1,Xl=[],Lr=0,qd,Ki,cr;function $u(e,t){qd=e,Ki=e.source,cr=t,d2(e)}function $d(e){if(mt[$t]<=e.bbox[qt]||mt[qt]>=e.bbox[$t]||mt[jt]<=e.bbox[Xt]||mt[Xt]>=e.bbox[jt]||c2(mt,e)!==-1)return!0;if(!e.backSector||!(Ro&R.MF_MISSILE)&&(e.flags&Kd||!ze.player&&e.flags&jd))return!1;let t=tr(e);return t.top<ir&&(ir=t.top,Co=e),t.bottom>hn&&(hn=t.bottom),t.lowFloor<wo&&(wo=t.lowFloor),e.special&&Lr<Xd&&(Xl[Lr++]=e),!0}function Qd(e){if(!(e.flags&(R.MF_SOLID|R.MF_SPECIAL|R.MF_SHOOTABLE)))return!0;let t=e.radius+ze.radius|0;if(Math.abs(e.x-Vi)>=t||Math.abs(e.y-Yi)>=t||e===ze)return!0;if(ze.flags&R.MF_SKULLFLY){let r=(J()%8+1)*me[ze.type].damage;return lr.damageMobj?.(e,ze,ze,r),ze.flags&=~R.MF_SKULLFLY,ze.momx=ze.momy=ze.momz=0,Be(ze,me[ze.type].spawnState),!1}if(ze.flags&R.MF_MISSILE){if(ze.z>e.z+e.height||ze.z+ze.height<e.z)return!0;if(ze.target&&(ze.target.type===e.type||ze.target.type===W.MT_KNIGHT&&e.type===W.MT_BRUISER||ze.target.type===W.MT_BRUISER&&e.type===W.MT_KNIGHT)){if(e===ze.target)return!0;if(e.type!==W.MT_PLAYER)return!1}if(!(e.flags&R.MF_SHOOTABLE))return!(e.flags&R.MF_SOLID);let r=(J()%8+1)*me[ze.type].damage;return lr.damageMobj?.(e,ze,ze.target,r),!1}if(e.flags&R.MF_SPECIAL){let r=(e.flags&R.MF_SOLID)!==0;return Ro&R.MF_PICKUP&&cr.touchSpecialThing?.(e,ze),!r}return!(e.flags&R.MF_SOLID)}function No(e,t,r){ze=e,Ro=e.flags,Vi=t,Yi=r,mt[jt]=r+e.radius|0,mt[Xt]=r-e.radius|0,mt[$t]=t+e.radius|0,mt[qt]=t-e.radius|0;let n=cr.sectorAt(t,r);Co=null,hn=wo=n.floorHeight,ir=n.ceilingHeight;let a=Tr();if(Lr=0,Ro&R.MF_NOCLIP)return!0;let o=Ki.blockMap,i=o.originX<<16,s=o.originY<<16;{let p=mt[qt]-i-Pt>>23,m=mt[$t]-i+Pt>>23,S=mt[Xt]-s-Pt>>23,x=mt[jt]-s+Pt>>23;for(let g=p;g<=m;g++)for(let u=S;u<=x;u++)if(!An(g,u,Qd))return!1}let l=mt[qt]-i>>23,c=mt[$t]-i>>23,f=mt[Xt]-s>>23,d=mt[jt]-s>>23;for(let p=l;p<=c;p++)for(let m=f;m<=d;m++)if(!Ll(p,m,$d,a))return!1;return!0}var Vl=24*65536;function Qu(){let e=[];for(let t=0;t<Lr;t++)e.push({lineIndex:Xl[t].index});return e}function ta(e,t,r){if(zi=!1,!No(e,t,r)||!(e.flags&R.MF_NOCLIP)&&(ir-hn<e.height||(zi=!0,!(e.flags&R.MF_TELEPORT)&&ir-e.z<e.height)||!(e.flags&R.MF_TELEPORT)&&hn-e.z>Vl||!(e.flags&(R.MF_DROPOFF|R.MF_FLOAT))&&hn-wo>Vl))return!1;Vr(e);let n=e.x,a=e.y;if(e.floorZ=hn,e.ceilingZ=ir,e.x=t,e.y=r,er(e),!(e.flags&(R.MF_TELEPORT|R.MF_NOCLIP))){for(;Lr-- >0;){let o=Xl[Lr],i=Ht(e.x,e.y,o),s=Ht(n,a,o);i!==s&&o.special&&cr.crossSpecialLine?.(o.index,s,e)}Lr=0}return!0}var or,Et=0,Nt=0,Lt=0,$r=0,Qr=0,Wi=0,Ca=null,ji=null,sr=!1,ln=null,Io=0,Na=!1;function Jd(e){if(e.isALine){let o=e.line;if(!(o.flags&qi))return!1;let i=tr(o);if(i.bottom>=i.top)return!1;let s=q(Nt,e.frac);if(o.frontSector.floorHeight!==o.backSector.floorHeight){let l=it(i.bottom-Et|0,s);l>Qr&&(Qr=l)}if(o.frontSector.ceilingHeight!==o.backSector.ceilingHeight){let l=it(i.top-Et|0,s);l<$r&&($r=l)}return!($r<=Qr)}let t=e.thing;if(t===or||!(t.flags&R.MF_SHOOTABLE))return!0;let r=q(Nt,e.frac),n=it(t.z+t.height-Et|0,r);if(n<Qr)return!0;let a=it(t.z-Et|0,r);return a>$r?!0:(n>$r&&(n=$r),a<Qr&&(a=Qr),Lt=(n+a)/2|0,Ca=t,!1)}function Xi(e,t,r,n=0){let a=t>>>19&8191;or=e;let o=e.x+(r>>16)*et[a]|0,i=e.y+(r>>16)*$e[a]|0;Et=e.z+(e.height>>1)+8*65536|0;let s=100*65536/160|0;return $r=n+s|0,Qr=n-s|0,Nt=r,Ca=null,Un(e.x,e.y,o,i,Pn|To,Jd),Ca?Lt:n}var lr={};function Ju(e){lr=e}function ql(e,t){if(!sr||!ln||Lt===0)return!1;let r=q(Nt,e),n=Et+q(Lt,r)|0,a=0,o=!1;if(Lt<0&&n<ln.floorHeight)a=ln.floorHeight,o=ln.floorPic==="F_SKY1";else if(Lt>0&&n>ln.ceilingHeight)a=ln.ceilingHeight,o=ln.ceilingPic==="F_SKY1";else return!1;let i=it(a-Et|0,Lt);if(i<=0)return!1;let s=it(i,Nt);if(s<Io||s>e)return!1;if(Na=!0,t&&!o){let l=Ct.x+q(Ct.dx,s)|0,c=Ct.y+q(Ct.dy,s)|0;wa(l,c,a,Nt===zl)}return!0}function ep(e){if(ql(e.frac,!0))return!1;if(e.isALine){let c=e.line;c.special&&lr.shootSpecialLine?.(or,c);let f=!(c.flags&qi);if(!f){let x=tr(c),g=q(Nt,e.frac);c.frontSector.floorHeight!==c.backSector.floorHeight&&it(x.bottom-Et|0,g)>Lt&&(f=!0),!f&&c.frontSector.ceilingHeight!==c.backSector.ceilingHeight&&it(x.top-Et|0,g)<Lt&&(f=!0)}if(!f)return sr&&(ln=Ht(Ct.x,Ct.y,c)===0?c.backSector:c.frontSector,Io=e.frac),!0;Na=!0;let d=e.frac-it(4*65536,Nt)|0,p=Ct.x+q(Ct.dx,d)|0,m=Ct.y+q(Ct.dy,d)|0,S=Et+q(Lt,q(d,Nt))|0;return c.frontSector.ceilingPic==="F_SKY1"&&(S>c.frontSector.ceilingHeight||c.backSector&&c.backSector.ceilingPic==="F_SKY1")||wa(p,m,S,Nt===zl),!1}let t=e.thing;if(t===or||!(t.flags&R.MF_SHOOTABLE))return!0;let r=q(Nt,e.frac);if(it(t.z+t.height-Et|0,r)<Lt||it(t.z-Et|0,r)>Lt)return!0;Na=!0,ji=t;let o=e.frac-it(10*65536,Nt)|0,i=Ct.x+q(Ct.dx,o)|0,s=Ct.y+q(Ct.dy,o)|0,l=Et+q(Lt,q(o,Nt))|0;return t.flags&R.MF_NOBLOOD?wa(i,s,l,Nt===zl):Vu(i,s,l,Wi),Wi&&lr.damageMobj&&lr.damageMobj(t,or,or,Wi),!1}function $l(e,t,r,n,a){let o=t>>>19&8191;or=e,Wi=a,ji=null;let i=e.x+(r>>16)*et[o]|0,s=e.y+(r>>16)*$e[o]|0;Et=e.z+(e.height>>1)+8*65536|0,Nt=r,Lt=n,sr=!!(e.player&&(e.player.pitch!==0||e.player.autoAim===!1)),ln=sr?cr.sectorAt(e.x,e.y):null,Io=0,Na=!1,Un(e.x,e.y,i,s,Pn|To,ep),Na||ql(65536,!0),sr=!1,ln=null}var Yl=null;function tp(e){if(ql(e.frac,!1))return!1;if(e.isALine){let n=e.line;if(!(n.flags&qi))return!1;let a=tr(n),o=q(Nt,e.frac);return n.frontSector.floorHeight!==n.backSector.floorHeight&&it(a.bottom-Et|0,o)>Lt||n.frontSector.ceilingHeight!==n.backSector.ceilingHeight&&it(a.top-Et|0,o)<Lt?!1:(sr&&(ln=Ht(Ct.x,Ct.y,n)===0?n.backSector:n.frontSector,Io=e.frac),!0)}let t=e.thing;if(t===or||!(t.flags&R.MF_SHOOTABLE))return!0;let r=q(Nt,e.frac);return it(t.z+t.height-Et|0,r)<Lt||it(t.z-Et|0,r)>Lt?!0:(Yl=t,!1)}function ef(e,t,r,n){let a=t>>>19&8191;or=e,Yl=null;let o=e.x+(r>>16)*et[a]|0,i=e.y+(r>>16)*$e[a]|0;return Et=e.z+(e.height>>1)+8*65536|0,Nt=r,Lt=n,sr=n!==0,ln=sr?cr.sectorAt(e.x,e.y):null,Io=0,Na=!1,Un(e.x,e.y,o,i,Pn|To,tp),sr=!1,ln=null,Yl}function np(e){if(!(e.flags&R.MF_SHOOTABLE))return!0;let t=e.radius+ze.radius|0;return Math.abs(e.x-Vi)>=t||Math.abs(e.y-Yi)>=t||e===ze?!0:ze.player?(lr.damageMobj?.(e,ze,ze,1e4),!0):!1}function tf(e,t,r){ze=e,Ro=e.flags,Vi=t,Yi=r,mt[jt]=r+e.radius|0,mt[Xt]=r-e.radius|0,mt[$t]=t+e.radius|0,mt[qt]=t-e.radius|0;let n=cr.sectorAt(t,r);Co=null,hn=wo=n.floorHeight,ir=n.ceilingHeight,Tr(),Lr=0;let a=Ki.blockMap,o=a.originX<<16,i=a.originY<<16,s=mt[qt]-o-Pt>>23,l=mt[$t]-o+Pt>>23,c=mt[Xt]-i-Pt>>23,f=mt[jt]-i+Pt>>23;for(let d=s;d<=l;d++)for(let p=c;p<=f;p++)if(!An(d,p,np))return!1;return Vr(e),e.floorZ=hn,e.ceilingZ=ir,e.x=t,e.y=r,er(e),!0}var Lo,nf=null,Kl=0;function rp(e){if(!(e.flags&R.MF_SHOOTABLE)||e.type===W.MT_CYBORG||e.type===W.MT_SPIDER)return!0;let t=Math.abs(e.x-Lo.x),r=Math.abs(e.y-Lo.y),n=t>r?t:r;return n=n-e.radius>>16,n<0&&(n=0),n>=Kl||Mn(e,Lo)&&lr.damageMobj?.(e,Lo,nf,Kl-n),!0}function rf(e,t,r){let n=Ki.blockMap,a=n.originX<<16,o=n.originY<<16,i=r+32<<16,s=e.y+i-o>>23,l=e.y-i-o>>23,c=e.x+i-a>>23,f=e.x-i-a>>23;Lo=e,nf=t,Kl=r;for(let d=l;d<=s;d++)for(let p=f;p<=c;p++)An(p,d,rp)}var jl=!1,af=!1;function ap(e){let t=e.z===e.floorZ;return No(e,e.x,e.y),e.floorZ=hn,e.ceilingZ=ir,t?e.z=e.floorZ:e.z+e.height>e.ceilingZ&&(e.z=e.ceilingZ-e.height|0),e.ceilingZ-e.floorZ>=e.height}function op(e){if(ap(e))return!0;if(e.health<=0)return Be(e,Oe.S_GIBS),e.flags&=~R.MF_SOLID,e.height=0,e.radius=0,!0;if(e.flags&R.MF_DROPPED)return rr(e),!0;if(!(e.flags&R.MF_SHOOTABLE))return!0;if(jl=!0,af&&!((cr.levelTime?.()??0)&3)){lr.damageMobj?.(e,null,null,10);let t=Ft(e.x,e.y,e.z+(e.height>>1)|0,W.MT_BLOOD);t.momx=J()-J()<<12|0,t.momy=J()-J()<<12|0}return!0}function of(e,t){jl=!1,af=t;for(let r=e.blockBox[qt];r<=e.blockBox[$t];r++)for(let n=e.blockBox[Xt];n<=e.blockBox[jt];n++)An(r,n,op);return jl}var qu=64*65536,Mo;function ip(e){let t=e.line;if(!t)return!0;if(!t.special)return tr(t).range<=0?(L(Mo,"sfx_noway"),!1):!0;let r=0;return Ht(Mo.x,Mo.y,t)===1&&(r=1),cr.useSpecialLine?.(Mo,t,r),!1}function sf(e){let t=e.mo;if(!t)return;Mo=t;let r=t.angle>>>19&8191,n=t.x,a=t.y,o=n+(qu>>16)*et[r]|0,i=a+(qu>>16)*$e[r]|0;Un(n,a,o,i,Pn,ip)}var ar,Wt=0,Zi=null,Jr=0,ea=0,qi=4;function sp(e){if(e.slopeType===0){ea=0;return}if(e.slopeType===1){Jr=0;return}let t=Ht(ar.x,ar.y,e),r=wt(0,0,e.dx,e.dy);t===1&&(r=r+Kt>>>0);let a=wt(0,0,Jr,ea)-r>>>0;a>Kt&&(a=a+Kt>>>0);let o=r>>>19&8191,i=a>>>19&8191,s=Tn(Jr,ea),l=q(s,et[i]);Jr=q(l,et[o]),ea=q(l,$e[o])}function Wl(e){let t=e.line;if(!e.isALine||!t)return!0;let r;if(t.flags&qi){let n=tr(t);r=n.range<ar.height||n.top-ar.z<ar.height||n.bottom-ar.z>Vl}else{if(Ht(ar.x,ar.y,t))return!0;r=!0}return r?(e.frac<Wt&&(Wt=e.frac,Zi=t),!1):!0}function Zl(e){ta(e,e.x,e.y+e.momy|0)||ta(e,e.x+e.momx|0,e.y)}function lf(e){ar=e;let t=0;for(;;){if(++t===3){Zl(e);return}let r,n;e.momx>0?(r=e.x+e.radius|0,n=e.x-e.radius|0):(r=e.x-e.radius|0,n=e.x+e.radius|0);let a,o;if(e.momy>0?(a=e.y+e.radius|0,o=e.y-e.radius|0):(a=e.y-e.radius|0,o=e.y+e.radius|0),Wt=65537,Zi=null,Un(r,a,r+e.momx|0,a+e.momy|0,Pn,Wl),Un(n,a,n+e.momx|0,a+e.momy|0,Pn,Wl),Un(r,o,r+e.momx|0,o+e.momy|0,Pn,Wl),Wt===65537){Zl(e);return}if(Wt=Wt-2048|0,Wt>0){let i=q(e.momx,Wt),s=q(e.momy,Wt);if(!ta(e,e.x+i|0,e.y+s|0)){Zl(e);return}}if(Wt=65536-(Wt+2048)|0,Wt>65536&&(Wt=65536),Wt<=0||(Jr=q(e.momx,Wt),ea=q(e.momy,Wt),Zi&&sp(Zi),e.momx=Jr,e.momy=ea,ta(e,e.x+Jr|0,e.y+ea|0)))return}}var ko,cf;function uf(e,t){cf=e,ko=t}function ff(e,t,r){if(r.flags&65536||t===1)return!1;let n=e.tag;for(let a of cf.sectors)if(a.tag===n)for(let o of Ni()){if(o.removed||!o.mobj)continue;let i=o.mobj;if(i.removed||i.type!==W.MT_TELEPORTMAN||ko.sectorOfSubSector(i.subSector)!==a)continue;let s=r.x,l=r.y,c=r.z;if(!ko.teleportMove(r,i.x,i.y))return!1;r.z=r.floorZ,r.player&&(r.player.viewZ=r.z+r.player.viewHeight|0);let f=ko.spawnMobj(s,l,c,W.MT_TFOG);L(f,"sfx_telept");let d=i.angle>>>19&8191,p=ko.spawnMobj(i.x+20*et[d]|0,i.y+20*$e[d]|0,r.z,W.MT_TFOG);return L(p,"sfx_telept"),r.player&&(r.reactionTime=18),r.angle=i.angle,r.momx=r.momy=r.momz=0,!0}return!1}function Sn(e,t){return e.flags&4?e.frontSector===t?e.backSector:e.frontSector:null}function na(e,t){let r=t.floorHeight;for(let n of t.lineIndices){let a=Sn(e.lines[n],t);a&&a.floorHeight<r&&(r=a.floorHeight)}return r}function Do(e,t){let r=-32768e3;for(let n of t.lineIndices){let a=Sn(e.lines[n],t);a&&a.floorHeight>r&&(r=a.floorHeight)}return r}function Fo(e,t,r){let n=Number.MAX_SAFE_INTEGER,a=!1;for(let o of t.lineIndices){let i=Sn(e.lines[o],t);i&&i.floorHeight>r&&i.floorHeight<n&&(n=i.floorHeight,a=!0)}return a?n:r}function mf(e,t){let r=2147483647;for(let n of t.lineIndices){let a=Sn(e.lines[n],t);a&&a.ceilingHeight<r&&(r=a.ceilingHeight)}return r}function df(e,t){let r=0;for(let n of t.lineIndices){let a=Sn(e.lines[n],t);a&&a.ceilingHeight>r&&(r=a.ceilingHeight)}return r}function Ia(e,t,r){let n=r;for(let a of t.lineIndices){let o=Sn(e.lines[a],t);o&&o.lightLevel<n&&(n=o.lightLevel)}return n}var Uo=0,ka=1,Ot;function pf(e){Ot=e}var ra=65536;function Hn(e,t,r,n,a,o){if(a===Uo){if(o===-1){if(e.floorHeight-t<r){let l=e.floorHeight;return e.floorHeight=r,Ot.changeSector(e,n)&&(e.floorHeight=l,Ot.changeSector(e,n)),2}let s=e.floorHeight;return e.floorHeight=e.floorHeight-t|0,Ot.changeSector(e,n)?(e.floorHeight=s,Ot.changeSector(e,n),1):0}if(e.floorHeight+t>r){let s=e.floorHeight;return e.floorHeight=r,Ot.changeSector(e,n)&&(e.floorHeight=s,Ot.changeSector(e,n)),2}let i=e.floorHeight;return e.floorHeight=e.floorHeight+t|0,Ot.changeSector(e,n)?(n||(e.floorHeight=i,Ot.changeSector(e,n)),1):0}if(o===-1){if(e.ceilingHeight-t<r){let s=e.ceilingHeight;return e.ceilingHeight=r,Ot.changeSector(e,n)&&(e.ceilingHeight=s,Ot.changeSector(e,n)),2}let i=e.ceilingHeight;return e.ceilingHeight=e.ceilingHeight-t|0,Ot.changeSector(e,n)?(n||(e.ceilingHeight=i,Ot.changeSector(e,n)),1):0}if(e.ceilingHeight+t>r){let i=e.ceilingHeight;return e.ceilingHeight=r,Ot.changeSector(e,n)&&(e.ceilingHeight=i,Ot.changeSector(e,n)),2}return e.ceilingHeight=e.ceilingHeight+t|0,Ot.changeSector(e,n),0}var Ut;function hf(e){Ut=e}var Sf=()=>0;function gf(e){Sf=e}function Oo(e){let t=Hn(e.sector,e.speed,e.floorDestHeight,e.crush,Uo,e.direction);Sf()&7||L(e.sector.soundOrg,"sfx_stnmov"),t===2&&(e.sector.specialData=null,(e.direction===1&&e.type===11||e.direction===-1&&e.type===6)&&(e.sector.special=e.newSpecial,e.sector.floorPic=e.texture),En(e.thinker),L(e.sector.soundOrg,"sfx_pstop"))}function we(e,t){let r=!1;for(let n of Ut.sectors){if(n.tag!==e.tag||n.specialData)continue;r=!0;let a={thinker:{removed:!1,tick:null},type:t,crush:!1,sector:n,direction:1,newSpecial:0,texture:n.floorPic,floorDestHeight:0,speed:ra};switch(a.thinker.tick=()=>Oo(a),a.thinker.save={kind:"floor",data:a},n.specialData=a,st(a.thinker),t){case 0:a.direction=-1,a.floorDestHeight=Do(Ut,n);break;case 1:a.direction=-1,a.floorDestHeight=na(Ut,n);break;case 2:a.direction=-1,a.speed=ra*4,a.floorDestHeight=Do(Ut,n),a.floorDestHeight!==n.floorHeight&&(a.floorDestHeight=a.floorDestHeight+8*65536|0);break;case 9:case 3:a.crush=t===9,a.direction=1,a.floorDestHeight=mf(Ut,n),a.floorDestHeight>n.ceilingHeight&&(a.floorDestHeight=n.ceilingHeight),t===9&&(a.floorDestHeight=a.floorDestHeight-8*65536|0);break;case 10:a.direction=1,a.speed=ra*4,a.floorDestHeight=Fo(Ut,n,n.floorHeight);break;case 4:a.direction=1,a.floorDestHeight=Fo(Ut,n,n.floorHeight);break;case 7:a.direction=1,a.floorDestHeight=n.floorHeight+24*65536|0;break;case 12:a.direction=1,a.floorDestHeight=n.floorHeight+512*65536|0;break;case 8:a.direction=1,a.floorDestHeight=n.floorHeight+24*65536|0,n.floorPic=e.frontSector.floorPic,n.special=e.frontSector.special;break;case 6:a.direction=-1,a.floorDestHeight=na(Ut,n),a.texture=n.floorPic;for(let o of n.lineIndices){let i=Sn(Ut.lines[o],n);if(i&&i.floorHeight===a.floorDestHeight){a.texture=i.floorPic,a.newSpecial=i.special;break}}break;case 5:{let o=2147483647;for(let i of n.lineIndices){let s=Ut.lines[i];if(s.flags&4)for(let l of s.sideNum){if(l<0)continue;let c=Ut.source.sideDefs[l];if(!c||!c.bottomTexture||c.bottomTexture==="-")continue;let f=Ot.textureHeight?.(c.bottomTexture);f!==void 0&&f<o&&(o=f)}}a.direction=1,a.floorDestHeight=o<2147483647?n.floorHeight+(o<<16)|0:n.floorHeight;break}default:break}}return r}function Go(e,t){let r=!1,n=t===1?16*65536:8*65536,a=t===1?ra*4:ra/4;for(let o of Ut.sectors){if(o.tag!==e.tag||o.specialData)continue;r=!0;let i=o,s=i.floorHeight+n|0,l=i.floorPic,c=(d,p)=>{let m={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:d,direction:1,newSpecial:0,texture:d.floorPic,floorDestHeight:p,speed:a};m.thinker.tick=()=>Oo(m),m.thinker.save={kind:"floor",data:m},d.specialData=m,st(m.thinker)};c(i,s);let f=!0;for(;f;){f=!1;for(let d of i.lineIndices){let p=Ut.lines[d];if(!(p.flags&4)||p.frontSector!==i)continue;let m=p.backSector;if(!(!m||m.floorPic!==l)&&(s=s+n|0,!m.specialData)){c(m,s),i=m,f=!0;break}}}}return r}function xf(e){let t=!1;for(let r of Ut.sectors){if(r.tag!==e.tag||r.specialData||r.lineIndices.length===0)continue;t=!0;let n=Sn(Ut.lines[r.lineIndices[0]],r);if(n)for(let a of n.lineIndices){let o=Ut.lines[a],i=Sn(o,n);if(!i||i===r)continue;let s={thinker:{removed:!1,tick:null},type:11,crush:!1,sector:n,direction:1,newSpecial:0,texture:i.floorPic,floorDestHeight:i.floorHeight,speed:ra/2};s.thinker.tick=()=>Oo(s),s.thinker.save={kind:"floor",data:s},n.specialData=s,st(s.thinker);let l={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:r,direction:-1,newSpecial:0,texture:r.floorPic,floorDestHeight:i.floorHeight,speed:ra/2};l.thinker.tick=()=>Oo(l),l.thinker.save={kind:"floor",data:l},r.specialData=l,st(l.thinker);break}}return t}function bf(e,t){let r={thinker:{removed:!1,tick:null},sector:e,...t};return r.thinker.tick=()=>Oo(r),r.thinker.save={kind:"floor",data:r},e.specialData=r,st(r.thinker),r}function Ho(e,t){let r=e.speed>=Mr*4,n=t?r?"sfx_bdopn":"sfx_doropn":r?"sfx_bdcls":"sfx_dorcls";L(e.sector.soundOrg,n)}var Mr=65536*2,vf=150;var Ql;function yf(e){Ql=e}function Da(e){let t=2147483647;for(let r of Ql.lines){if(r.frontSector!==e&&r.backSector!==e)continue;let n=r.frontSector===e?r.backSector:r.frontSector;n&&n.ceilingHeight<t&&(t=n.ceilingHeight)}return t}function Af(e){switch(e.direction){case 0:if(--e.topCountdown===0)switch(e.type){case 5:case 0:e.direction=-1,Ho(e,!1);break;case 1:e.direction=1,Ho(e,!0);break;default:break}break;case 2:--e.topCountdown===0&&e.type===4&&(e.direction=1,e.type=0,Ho(e,!0));break;case-1:{let t=Hn(e.sector,e.speed,e.sector.floorHeight,!1,ka,e.direction);if(t===2)switch(e.type){case 5:case 7:case 0:case 2:e.sector.specialData=null,En(e.thinker);break;case 1:e.direction=0,e.topCountdown=1050;break;default:break}else if(t===1)switch(e.type){case 7:case 2:break;default:e.direction=1,L(e.sector.soundOrg,"sfx_doropn");break}break}case 1:{if(Hn(e.sector,e.speed,e.topHeight,!1,ka,e.direction)===2)switch(e.type){case 5:case 0:e.direction=0,e.topCountdown=e.topWait;break;case 1:case 6:case 3:e.sector.specialData=null,En(e.thinker);break;default:break}break}}}function $i(e,t){let r={thinker:{removed:!1,tick:null},type:t,sector:e,topHeight:0,speed:Mr,direction:1,topWait:vf,topCountdown:0};return r.thinker.tick=()=>Af(r),r.thinker.save={kind:"door",data:r},e.specialData=r,st(r.thinker),r}function Tf(e,t){let r={thinker:{removed:!1,tick:null},sector:e,...t};return r.thinker.tick=()=>Af(r),r.thinker.save={kind:"door",data:r},e.specialData=r,st(r.thinker),r}function Pf(e,t){if(e.sideNum[1]<0)return;let n=e.backSector;if(!n)return;let a=t.player;switch(e.special){case 26:case 32:if(!a)return;if(!a.cards[0]&&!a.cards[3]){a.message="YOU NEED A BLUE KEY TO OPEN THIS DOOR",L(t,"sfx_oof");return}break;case 27:case 34:if(!a)return;if(!a.cards[1]&&!a.cards[4]){a.message="YOU NEED A YELLOW KEY TO OPEN THIS DOOR",L(t,"sfx_oof");return}break;case 28:case 33:if(!a)return;if(!a.cards[2]&&!a.cards[5]){a.message="YOU NEED A RED KEY TO OPEN THIS DOOR",L(t,"sfx_oof");return}break}if(n.specialData){let i=n.specialData;switch(e.special){case 1:case 26:case 27:case 28:case 117:if(i.direction===-1)i.direction=1;else{if(!t.player)return;i.direction=-1}return;default:return}}let o=$i(n,0);switch(e.special){case 1:case 26:case 27:case 28:o.type=0;break;case 31:case 32:case 33:case 34:o.type=3,e.special=0;break;case 117:o.type=5,o.speed=Mr*4;break;case 118:o.type=6,e.special=0,o.speed=Mr*4;break;default:break}o.topHeight=Da(n)-4*65536|0,o.direction=1,Ho(o,!0)}function Ye(e,t){let r=!1;for(let n of Ql.sectors){if(n.tag!==e.tag||n.specialData)continue;r=!0;let a=$i(n,t);switch(t){case 7:a.topHeight=Da(n)-4*65536|0,a.direction=-1,a.speed=Mr*4;break;case 2:a.topHeight=Da(n)-4*65536|0,a.direction=-1;break;case 1:a.topHeight=n.ceilingHeight,a.direction=-1;break;case 5:case 6:a.direction=1,a.speed=Mr*4,a.topHeight=Da(n)-4*65536|0;break;case 0:case 3:a.direction=1,a.topHeight=Da(n)-4*65536|0;break;default:break}Ho(a,a.direction===1)}return r}function Jl(e,t,r){let n=r.player;if(!n)return!1;switch(e.special){case 99:case 133:if(!n.cards[0]&&!n.cards[3])return n.message="YOU NEED A BLUE KEY TO ACTIVATE THIS OBJECT",L(r,"sfx_oof"),!1;break;case 134:case 135:if(!n.cards[2]&&!n.cards[5])return n.message="YOU NEED A RED KEY TO ACTIVATE THIS OBJECT",L(r,"sfx_oof"),!1;break;case 136:case 137:if(!n.cards[1]&&!n.cards[4])return n.message="YOU NEED A YELLOW KEY TO ACTIVATE THIS OBJECT",L(r,"sfx_oof"),!1;break}return Ye(e,t)}function Ef(e){e.special=0;let t=$i(e,0);t.direction=0,t.speed=Mr,t.topCountdown=1050}function Lf(e){e.special=0;let t=$i(e,4);t.direction=2,t.speed=Mr,t.topHeight=Da(e)-4*65536|0,t.topWait=vf,t.topCountdown=300*35}var e0=3,Fa=65536;var aa;function Mf(e){aa=e,Oa.length=0}var Rf=()=>0;function wf(e){Rf=e}var Oa=[];function t0(e){switch(e.status){case 0:{let t=Hn(e.sector,e.speed,e.high,e.crush,Uo,1);if((e.type===2||e.type===3)&&(Rf()&7||L(e.sector.soundOrg,"sfx_stnmov")),t===1&&!e.crush)e.count=e.wait,e.status=1,L(e.sector.soundOrg,"sfx_pstart");else if(t===2)switch(e.count=e.wait,e.status=2,L(e.sector.soundOrg,"sfx_pstop"),e.type){case 4:case 1:case 2:case 3:lp(e);break;default:break}break}case 1:{Hn(e.sector,e.speed,e.low,!1,Uo,-1)===2&&(e.count=e.wait,e.status=2,L(e.sector.soundOrg,"sfx_pstop"));break}case 2:--e.count||(e.status=e.sector.floorHeight===e.low?0:1,L(e.sector.soundOrg,"sfx_pstart"));break;case 3:break}}function Cf(e){Oa.push(e)}function lp(e){e.sector.specialData=null,En(e.thinker);let t=Oa.indexOf(e);t>=0&&Oa.splice(t,1)}function cp(e){for(let t of Oa)t.tag===e&&t.status===3&&(t.status=t.oldStatus,t.thinker.tick=()=>t0(t))}function n0(e){for(let t of Oa)t.status!==3&&t.tag===e.tag&&(t.oldStatus=t.status,t.status=3,t.thinker.tick=null)}function At(e,t,r){let n=!1;t===0&&cp(e.tag);for(let a of aa.sectors){if(a.tag!==e.tag||a.specialData)continue;n=!0;let o={thinker:{removed:!1,tick:null},sector:a,speed:Fa,low:0,high:0,wait:0,count:0,status:0,oldStatus:0,crush:!1,tag:e.tag,type:t};switch(o.thinker.tick=()=>t0(o),o.thinker.save={kind:"plat",data:o},a.specialData=o,st(o.thinker),t){case 3:o.speed=Fa/2,a.floorPic=e.frontSector.floorPic,o.high=Fo(aa,a,a.floorHeight),o.wait=0,o.status=0,a.special=0;break;case 2:o.speed=Fa/2,a.floorPic=e.frontSector.floorPic,o.high=a.floorHeight+r*65536|0,o.wait=0,o.status=0;break;case 1:o.speed=Fa*4,o.low=na(aa,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*e0,o.status=1;break;case 4:o.speed=Fa*8,o.low=na(aa,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*e0,o.status=1;break;case 0:o.speed=Fa,o.low=na(aa,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=Do(aa,a),o.high<a.floorHeight&&(o.high=a.floorHeight),o.wait=35*e0,o.status=up()&1?0:1;break;default:break}let i=t===2||t===3?"sfx_stnmov":"sfx_pstart";L(o.sector.soundOrg,i),Cf(o)}return n}function Nf(e,t){let r={thinker:{removed:!1,tick:null},sector:e,...t};return r.thinker.tick=r.status===3?null:()=>t0(r),r.thinker.save={kind:"plat",data:r},e.specialData=r,st(r.thinker),Cf(r),r}var up=()=>J();var oa=65536;var r0,Ua=[];function kf(e){r0=e,Ua.length=0}var a0=()=>0;function Df(e){a0=e}function o0(e){switch(e.direction){case 0:break;case 1:{let t=Hn(e.sector,e.speed,e.topHeight,!1,ka,e.direction);if(!(a0()&7)&&e.type!==5&&L(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 1:If(e);break;case 5:L(e.sector.soundOrg,"sfx_pstop");case 4:case 3:e.direction=-1;break;default:break}break}case-1:{let t=Hn(e.sector,e.speed,e.bottomHeight,e.crush,ka,e.direction);if(!(a0()&7)&&e.type!==5&&L(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 5:L(e.sector.soundOrg,"sfx_pstop");case 3:e.speed=oa,e.direction=1;break;case 4:e.direction=1;break;case 2:case 0:If(e);break;default:break}else if(t===1)switch(e.type){case 5:case 3:case 2:e.speed=oa/8;break;default:break}break}}}function Ff(e){Ua.push(e)}function If(e){e.sector.specialData=null,En(e.thinker);let t=Ua.indexOf(e);t>=0&&Ua.splice(t,1)}function fp(e){for(let t of Ua)t.tag===e.tag&&t.direction===0&&(t.direction=t.oldDirection,t.thinker.tick=()=>o0(t))}function i0(e){let t=!1;for(let r of Ua)r.tag===e.tag&&r.direction!==0&&(r.oldDirection=r.direction,r.direction=0,r.thinker.tick=null,t=!0);return t}function gn(e,t){(t===4||t===5||t===3)&&fp(e);let r=!1;for(let n of r0.sectors){if(n.tag!==e.tag||n.specialData)continue;r=!0;let a={thinker:{removed:!1,tick:null},type:t,sector:n,bottomHeight:0,topHeight:0,speed:oa,crush:!1,direction:-1,tag:n.tag,oldDirection:-1};switch(a.thinker.tick=()=>o0(a),a.thinker.save={kind:"ceiling",data:a},n.specialData=a,st(a.thinker),t){case 4:a.crush=!0,a.topHeight=n.ceilingHeight,a.bottomHeight=n.floorHeight+8*65536|0,a.direction=-1,a.speed=oa*2;break;case 5:case 3:a.crush=!0,a.topHeight=n.ceilingHeight,a.bottomHeight=n.floorHeight+8*65536|0,a.direction=-1,a.speed=oa;break;case 2:case 0:a.bottomHeight=n.floorHeight,t!==0&&(a.bottomHeight=a.bottomHeight+8*65536|0),a.direction=-1,a.speed=oa;break;case 1:a.topHeight=df(r0,n),a.direction=1,a.speed=oa;break}Ff(a)}return r}function Of(e,t){let r={thinker:{removed:!1,tick:null},sector:e,...t};return r.thinker.tick=r.direction===0?null:()=>o0(r),r.thinker.save={kind:"ceiling",data:r},e.specialData=r,st(r.thinker),Ff(r),r}var mp=5,s0=15,l0=35,Qi=8,Rn;function Uf(e){Rn=e}function Gf(e){--e.count||(e.sector.lightLevel===e.maxLight?(e.sector.lightLevel=e.minLight,e.count=(J()&e.minTime)+1):(e.sector.lightLevel=e.maxLight,e.count=(J()&e.maxTime)+1))}function dp(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:Ia(Rn,e,e.lightLevel),maxTime:64,minTime:7,count:0};t.count=(J()&t.maxTime)+1,st({removed:!1,tick:()=>Gf(t),save:{kind:"lightFlash",data:t}})}function Hf(e){--e.count||(e.sector.lightLevel===e.minLight?(e.sector.lightLevel=e.maxLight,e.count=e.brightTime):(e.sector.lightLevel=e.minLight,e.count=e.darkTime))}function Ga(e,t,r){let n={sector:e,darkTime:t,brightTime:mp,maxLight:e.lightLevel,minLight:Ia(Rn,e,e.lightLevel),count:0};n.minLight===n.maxLight&&(n.minLight=0),e.special=0,n.count=r?1:(J()&7)+1,st({removed:!1,tick:()=>Hf(n),save:{kind:"strobe",data:n}})}function Bf(e){e.direction===-1?(e.sector.lightLevel-=Qi,e.sector.lightLevel<=e.minLight&&(e.sector.lightLevel+=Qi,e.direction=1)):(e.sector.lightLevel+=Qi,e.sector.lightLevel>=e.maxLight&&(e.sector.lightLevel-=Qi,e.direction=-1))}function pp(e){let t={sector:e,minLight:Ia(Rn,e,e.lightLevel),maxLight:e.lightLevel,direction:-1};e.special=0,st({removed:!1,tick:()=>Bf(t),save:{kind:"glow",data:t}})}function Wf(e){if(--e.count)return;let t=(J()&3)*16;e.sector.lightLevel-t<e.minLight?e.sector.lightLevel=e.minLight:e.sector.lightLevel=e.maxLight-t,e.count=4}function hp(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:Ia(Rn,e,e.lightLevel)+16,count:4};st({removed:!1,tick:()=>Wf(t),save:{kind:"fireFlicker",data:t}})}function Zf(e){for(let t of Rn.sectors)t.tag===e.tag&&(t.specialData||Ga(t,l0,!1))}function zf(e){for(let t of Rn.sectors)t.tag===e.tag&&(t.lightLevel=Ia(Rn,t,t.lightLevel))}function Vf(e,t){let r={sector:e,...t};st({removed:!1,tick:()=>Gf(r),save:{kind:"lightFlash",data:r}})}function Yf(e,t){let r={sector:e,...t};st({removed:!1,tick:()=>Hf(r),save:{kind:"strobe",data:r}})}function Kf(e,t){let r={sector:e,...t};st({removed:!1,tick:()=>Bf(r),save:{kind:"glow",data:r}})}function jf(e,t){let r={sector:e,...t};st({removed:!1,tick:()=>Wf(r),save:{kind:"fireFlicker",data:r}})}function ur(e,t){for(let r of Rn.sectors)if(r.tag===e.tag){if(t===0)for(let n of r.lineIndices){let a=Sn(Rn.lines[n],r);a&&a.lightLevel>t&&(t=a.lightLevel)}r.lightLevel=t}}function Xf(){let e=0;for(let t of Rn.sectors)switch(t.special){case 1:dp(t);break;case 2:Ga(t,s0,!1);break;case 3:Ga(t,l0,!1);break;case 4:Ga(t,s0,!1),t.special=4;break;case 8:pp(t);break;case 9:e++;break;case 10:Ef(t);break;case 12:Ga(t,l0,!0);break;case 13:Ga(t,s0,!0);break;case 14:Lf(t);break;case 17:hp(t);break;default:break}return e}var Sp=35,gp=["topTexture","midTexture","bottomTexture"],Ji=new Map,es=[],Bn=[],Ha=!1;function ts(e,t){Ji=new Map;for(let r of e){if(!r.startsWith("SW1"))continue;let n="SW2"+r.slice(3);e.has(n)&&(Ji.set(r,n),Ji.set(n,r))}es=t,Bn=[],Ha=!1}function xp(e,t,r,n,a,o,i){for(let l of Bn)if(l.timer>0&&l.line===e)return;let s=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1};Bn.push({line:e,side:t,slot:r,restore:n,timer:a,x:o,y:i,soundOrg:s})}function ye(e,t,r=e.special){t||(e.special=0);let n=es[e.sideNum[0]];if(!n)return;let a=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1},o=r===11||r===51?"sfx_swtchx":"sfx_swtchn";for(let i of gp){let s=Ji.get(n[i]);if(s===void 0)continue;if(t&&Bn.some(c=>c.timer>0&&c.line===e)){L(a,o);return}let l=n[i];n[i]=s,Ha=!0,L(a,o),t&&xp(e,n,i,l,Sp,a.x,a.y);return}}function qf(){for(let e=Bn.length-1;e>=0;e--){let t=Bn[e];--t.timer>0||(t.side[t.slot]=t.restore,Ha=!0,L(t.soundOrg,"sfx_swtchn"),Bn.splice(e,1))}}function $f(){let e=Ha;return Ha=!1,e}function Qf(){let e=[];for(let t of Bn){let r=es.indexOf(t.side);r>=0&&e.push({sideIndex:r,slot:t.slot,restore:t.restore,timer:t.timer,x:t.x,y:t.y})}return e}function Jf(e){Bn=[],Ha=!1;for(let t of e){let r=es[t.sideIndex];!r||t.timer<=0||Bn.push({side:r,slot:t.slot,restore:t.restore,timer:t.timer|0,x:t.x|0,y:t.y|0,soundOrg:{x:t.x|0,y:t.y|0}})}}var rn={};function e3(e){rn=e}var ns=[],rs=!1;function t3(e,t){ns=[],rs=!1;for(let r of e){if(r.special!==48)continue;let n=t[r.sideNum[0]];n&&ns.push(n)}}function n3(){if(ns.length!==0){for(let e of ns)e.textureOffset+=1;rs=!0}}function r3(){let e=rs;return rs=!1,e}function a3(e,t){let r=e.mo,n=r.sector;if(n&&r.z===n.floorHeight)switch(n.special){case 5:!e.powers[3]&&!(t&31)&&rn.damageMobj?.(r,null,null,10);break;case 7:!e.powers[3]&&!(t&31)&&rn.damageMobj?.(r,null,null,5);break;case 16:case 4:(!e.powers[3]||J()<5)&&(t&31||rn.damageMobj?.(r,null,null,20));break;case 9:e.secretCount++,n.special=0;break;case 11:e.cheatGod=!1,t&31||rn.damageMobj?.(r,null,null,20),e.health<=10&&rn.exitLevel?.(!1);break;default:break}}function o3(e,t){if(!e.player&&t.special!==46)return;let r=t.special;switch(t.special){case 24:we(t,3)&&ye(t,!1,r);break;case 46:Ye(t,3)&&ye(t,!0,r);break;case 47:At(t,3,0)&&ye(t,!1,r);break}}function c0(e,t,r){if(r)return!1;let n=t.special;if(!e.player){if(t.flags&32)return!1;switch(t.special){case 1:case 32:case 33:case 34:break;default:return!1}}switch(t.special){case 1:case 26:case 27:case 28:case 31:case 32:case 33:case 34:case 117:case 118:return Pf(t,e),!0;case 7:return Go(t,0)&&ye(t,!1,n),!0;case 9:return xf(t)&&ye(t,!1,n),!0;case 11:return ye(t,!1,n),rn.exitLevel?.(!1),!0;case 14:return At(t,2,32)&&ye(t,!1,n),!0;case 15:return At(t,2,24)&&ye(t,!1,n),!0;case 18:return we(t,4)&&ye(t,!1,n),!0;case 20:return At(t,3,0)&&ye(t,!1,n),!0;case 21:return At(t,1,0)&&ye(t,!1,n),!0;case 23:return we(t,1)&&ye(t,!1,n),!0;case 29:return Ye(t,0)&&ye(t,!1,n),!0;case 41:return gn(t,0)&&ye(t,!1,n),!0;case 49:return gn(t,3)&&ye(t,!1,n),!0;case 50:return Ye(t,2)&&ye(t,!1,n),!0;case 51:return ye(t,!1,n),rn.exitLevel?.(!0),!0;case 55:return we(t,9)&&ye(t,!1,n),!0;case 71:return we(t,2)&&ye(t,!1,n),!0;case 101:return we(t,3)&&ye(t,!1,n),!0;case 102:return we(t,0)&&ye(t,!1,n),!0;case 103:return Ye(t,3)&&ye(t,!1,n),!0;case 111:return Ye(t,5)&&ye(t,!1,n),!0;case 112:return Ye(t,6)&&ye(t,!1,n),!0;case 113:return Ye(t,7)&&ye(t,!1,n),!0;case 122:return At(t,4,0)&&ye(t,!1,n),!0;case 127:return Go(t,1)&&ye(t,!1,n),!0;case 131:return we(t,10)&&ye(t,!1,n),!0;case 133:case 135:case 137:return Jl(t,6,e)&&ye(t,!1,n),!0;case 140:return we(t,12)&&ye(t,!1,n),!0;case 42:return Ye(t,2)&&ye(t,!0,n),!0;case 43:return gn(t,0)&&ye(t,!0,n),!0;case 45:return we(t,0)&&ye(t,!0,n),!0;case 60:return we(t,1)&&ye(t,!0,n),!0;case 61:return Ye(t,3)&&ye(t,!0,n),!0;case 62:return At(t,1,1)&&ye(t,!0,n),!0;case 63:return Ye(t,0)&&ye(t,!0,n),!0;case 64:return we(t,3)&&ye(t,!0,n),!0;case 65:return we(t,9)&&ye(t,!0,n),!0;case 66:return At(t,2,24)&&ye(t,!0,n),!0;case 67:return At(t,2,32)&&ye(t,!0,n),!0;case 68:return At(t,3,0)&&ye(t,!0,n),!0;case 69:return we(t,4)&&ye(t,!0,n),!0;case 70:return we(t,2)&&ye(t,!0,n),!0;case 99:case 134:case 136:return Jl(t,6,e)&&ye(t,!0,n),!0;case 114:return Ye(t,5)&&ye(t,!0,n),!0;case 115:return Ye(t,6)&&ye(t,!0,n),!0;case 116:return Ye(t,7)&&ye(t,!0,n),!0;case 123:return At(t,4,0)&&ye(t,!0,n),!0;case 132:return we(t,10)&&ye(t,!0,n),!0;case 138:return ur(t,255),ye(t,!0,n),!0;case 139:return ur(t,35),ye(t,!0,n),!0;default:return!1}}function i3(e,t,r){if(!r.player){if(r.flags&65536)return!1;switch(e.special){case 39:case 97:case 125:case 126:case 4:case 10:case 88:break;default:return!1}}switch(e.special){case 2:return Ye(e,3)&&(e.special=0),!0;case 3:return Ye(e,2)&&(e.special=0),!0;case 4:return Ye(e,0)&&(e.special=0),!0;case 16:return Ye(e,1)&&(e.special=0),!0;case 108:return Ye(e,5)&&(e.special=0),!0;case 109:return Ye(e,6)&&(e.special=0),!0;case 110:return Ye(e,7)&&(e.special=0),!0;case 5:return we(e,3)&&(e.special=0),!0;case 8:return Go(e,0)&&(e.special=0),!0;case 19:return we(e,0)&&(e.special=0),!0;case 22:return At(e,3,0)&&(e.special=0),!0;case 30:return we(e,5)&&(e.special=0),!0;case 36:return we(e,2)&&(e.special=0),!0;case 37:return we(e,6)&&(e.special=0),!0;case 38:return we(e,1)&&(e.special=0),!0;case 56:return we(e,9)&&(e.special=0),!0;case 58:return we(e,7)&&(e.special=0),!0;case 59:return we(e,8)&&(e.special=0),!0;case 100:return Go(e,1)&&(e.special=0),!0;case 119:return we(e,4)&&(e.special=0),!0;case 130:return we(e,10)&&(e.special=0),!0;case 10:return At(e,1,0)&&(e.special=0),!0;case 53:return At(e,0,0),e.special=0,!0;case 54:return n0(e),e.special=0,!0;case 121:return At(e,4,0)&&(e.special=0),!0;case 6:return gn(e,4)&&(e.special=0),!0;case 25:return gn(e,3)&&(e.special=0),!0;case 40:return gn(e,1),we(e,1),e.special=0,!0;case 44:return gn(e,2)&&(e.special=0),!0;case 57:return i0(e)&&(e.special=0),!0;case 141:return gn(e,5),e.special=0,!0;case 12:return ur(e,0),e.special=0,!0;case 13:return ur(e,255),e.special=0,!0;case 17:return Zf(e),e.special=0,!0;case 35:return ur(e,35),e.special=0,!0;case 104:return zf(e),e.special=0,!0;case 39:return rn.teleport?.(e,t,r)&&(e.special=0),!0;case 125:return!r.player&&rn.teleport?.(e,t,r)&&(e.special=0),!0;case 52:return rn.exitLevel?.(!1),!0;case 124:return rn.exitLevel?.(!0),!0;case 72:return gn(e,2),!0;case 73:return gn(e,3),!0;case 74:return i0(e),!0;case 75:return Ye(e,2),!0;case 76:return Ye(e,1),!0;case 77:return gn(e,4),!0;case 79:return ur(e,35),!0;case 80:return ur(e,0),!0;case 81:return ur(e,255),!0;case 82:return we(e,1),!0;case 83:return we(e,0),!0;case 84:return we(e,6),!0;case 86:return Ye(e,3),!0;case 87:return At(e,0,0),!0;case 88:return At(e,1,0),!0;case 89:return n0(e),!0;case 90:return Ye(e,0),!0;case 91:return we(e,3),!0;case 92:return we(e,7),!0;case 93:return we(e,8),!0;case 94:return we(e,9),!0;case 95:return At(e,3,0),!0;case 96:return we(e,5),!0;case 97:return rn.teleport?.(e,t,r),!0;case 98:return we(e,2),!0;case 105:return Ye(e,5),!0;case 106:return Ye(e,6),!0;case 107:return Ye(e,7),!0;case 120:return At(e,4,0),!0;case 126:return r.player||rn.teleport?.(e,t,r),!0;case 128:return we(e,4),!0;case 129:return we(e,10),!0;default:return!1}}var c3=1073741824,vp=2147483648;var as=c3/18|0,s3=1048576,Ba=0,Zt=1;var Bo=!1;function l3(e,t,r){let n=t>>>19&8191,a=e.mo;a.momx=a.momx+q(r,et[n])|0,a.momy=a.momy+q(r,$e[n])|0}function yp(e){let t=e.cmd,r=e.mo;r.angle=r.angle+(t.angleTurn<<16)>>>0,Bo=r.z<=r.floorZ,t.forwardMove!==0&&Bo&&l3(e,r.angle,t.forwardMove*2048),t.sideMove!==0&&Bo&&l3(e,r.angle-c3>>>0,t.sideMove*2048),(t.forwardMove!==0||t.sideMove!==0)&&r.state===Oe.S_PLAY&&Be(r,Oe.S_PLAY_RUN1)}function u3(e,t){let r=e.mo;if(e.bob=q(r.momx,r.momx)+q(r.momy,r.momy)|0,e.bob>>=2,e.bob>s3&&(e.bob=s3),!Bo){e.viewZ=r.z+On|0,e.viewZ>r.ceilingZ-4*65536&&(e.viewZ=r.ceilingZ-4*65536|0),e.viewZ=r.z+e.viewHeight|0;return}let n=8192/20*t&8191,a=q(e.bob/2,$e[n]);e.state===Ba&&(e.viewHeight=e.viewHeight+e.deltaViewHeight|0,e.viewHeight>On&&(e.viewHeight=On,e.deltaViewHeight=0),e.viewHeight<On/2&&(e.viewHeight=On/2,e.deltaViewHeight<=0&&(e.deltaViewHeight=1)),e.deltaViewHeight!==0&&(e.deltaViewHeight=e.deltaViewHeight+65536/4|0,e.deltaViewHeight===0&&(e.deltaViewHeight=1))),e.viewZ=r.z+e.viewHeight+a|0,e.viewZ>r.ceilingZ-4*65536&&(e.viewZ=r.ceilingZ-4*65536|0)}var f3=1,f0=2,m0=4,Ap=56,d0=3,Tp=128,m3={gameMode:()=>"registered"};function d3(e){m3=e}function Pp(e,t,r=m3.gameMode()){if(e.state===Zt||e.health<=0)return!1;let n=e.pendingWeapon!==Wn?e.pendingWeapon:e.readyWeapon,a=t;if(a===re.wp_fist&&e.weaponOwned[re.wp_chainsaw]&&n!==re.wp_chainsaw&&(a=re.wp_chainsaw),r==="commercial"&&a===re.wp_shotgun&&e.weaponOwned[re.wp_supershotgun]&&n!==re.wp_supershotgun&&os(e,re.wp_supershotgun)&&(a=re.wp_supershotgun),r==="shareware"&&(a===re.wp_plasma||a===re.wp_bfg)||!e.weaponOwned[a]||!os(e,a)||a===n)return!1;let o=Je[e.readyWeapon],i=o!==void 0&&e.psprites[an].state===o.downState;return a===e.readyWeapon&&!i?e.pendingWeapon=Wn:e.pendingWeapon=a,!0}function Ep(e,t){let r=e.mo;if(p0(e),e.viewHeight>6*65536&&(e.viewHeight=e.viewHeight-65536|0),e.viewHeight<6*65536&&(e.viewHeight=6*65536),e.deltaViewHeight=0,e.pitch!==0&&(e.pitch*=.85,Math.abs(e.pitch)<.005&&(e.pitch=0)),Bo=r.z<=r.floorZ,u3(e,t),e.attacker&&e.attacker!==r){let n=wt(r.x,r.y,e.attacker.x,e.attacker.y),a=n-r.angle>>>0;a<as||a>-as>>>0?(r.angle=n,e.damageCount&&e.damageCount--):a<vp?r.angle=r.angle+as>>>0:r.angle=r.angle-as>>>0}else e.damageCount&&e.damageCount--}function p3(e,t){let r=e.mo;if(r.flags&R.MF_JUSTATTACKED&&(e.cmd.angleTurn=0,e.cmd.forwardMove=51200/512|0,e.cmd.sideMove=0,r.flags&=~R.MF_JUSTATTACKED),e.state===Zt){Ep(e,t);return}if(r.reactionTime?r.reactionTime--:yp(e),u3(e,t),e.mo.sector?.special&&a3(e,t),e.cmd.buttons&Tp&&(e.cmd.buttons=0),e.cmd.buttons&m0){let a=(e.cmd.buttons&Ap)>>d0;Pp(e,a)}e.cmd.buttons&f0?e.useDown||(sf(e),e.useDown=!0):e.useDown=!1,p0(e);let n=e.powers;n[1]&&n[1]++,n[0]&&n[0]--,n[2]&&!--n[2]&&(e.mo.flags&=~R.MF_SHADOW),n[5]&&n[5]--,n[3]&&n[3]--,e.damageCount&&e.damageCount--,e.bonusCount&&e.bonusCount--}var Lp=65536*6,Mp=65536*6,h0=128*65536,S0=32*65536,h3=40,an=0,Zn=1,g0=2,Wn=-1;function S3(){return Array.from({length:g0},()=>({state:0,tics:0,sx:0,sy:0}))}var tt;function g3(e){tt=e}function Wo(e,t){return t===re.wp_plasma?e.checkNumForName("PLSGA0")>=0:t===re.wp_bfg?e.checkNumForName("BFGGA0")>=0:t===re.wp_supershotgun?e.checkNumForName("SHT2A0")>=0:t>=0&&t<re.wp_nochange}var is=64*65536,x3=2048*65536,Wa=0;function on(e,t,r){let n=e.psprites[t];do{if(!r){n.state=0;break}let a=lt[r];if(n.state=r,n.tics=a.tics,a.action&&(wp(a.action,e,n),!n.state))break;r=lt[n.state].nextState}while(!n.tics)}function b3(e){e.pendingWeapon===Wn&&(e.pendingWeapon=e.readyWeapon),e.pendingWeapon===re.wp_chainsaw&&L(e.mo,"sfx_sawup");let t=Je[e.pendingWeapon].upState;e.pendingWeapon=Wn,e.psprites[an].sy=h0,on(e,an,t)}function Rp(e){return e===re.wp_bfg?h3:e===re.wp_supershotgun?2:1}function os(e,t){let r=Je[t];return r?r.ammo===ct.am_noammo?!0:e.ammo[r.ammo]>=Rp(t):!1}function x0(e){if(os(e,e.readyWeapon))return!0;let t=r=>!tt?.weaponAvailable||tt.weaponAvailable(r);do e.weaponOwned[re.wp_plasma]&&e.ammo[ct.am_cell]&&t(re.wp_plasma)?e.pendingWeapon=re.wp_plasma:e.weaponOwned[re.wp_supershotgun]&&e.ammo[ct.am_shell]>2&&t(re.wp_supershotgun)?e.pendingWeapon=re.wp_supershotgun:e.weaponOwned[re.wp_chaingun]&&e.ammo[ct.am_clip]?e.pendingWeapon=re.wp_chaingun:e.weaponOwned[re.wp_shotgun]&&e.ammo[ct.am_shell]?e.pendingWeapon=re.wp_shotgun:e.ammo[ct.am_clip]?e.pendingWeapon=re.wp_pistol:e.weaponOwned[re.wp_chainsaw]?e.pendingWeapon=re.wp_chainsaw:e.weaponOwned[re.wp_missile]&&e.ammo[ct.am_misl]?e.pendingWeapon=re.wp_missile:e.weaponOwned[re.wp_bfg]&&e.ammo[ct.am_cell]>40&&t(re.wp_bfg)?e.pendingWeapon=re.wp_bfg:e.pendingWeapon=re.wp_fist;while(e.pendingWeapon===Wn);return on(e,an,Je[e.readyWeapon].downState),!1}function _3(e){x0(e)&&(Be(e.mo,Oe.S_PLAY_ATK1),on(e,an,Je[e.readyWeapon].atkState),tt.noiseAlert(e.mo,e.mo))}function v3(e){on(e,an,Je[e.readyWeapon].downState)}function y3(e,t){let r=e.mo;if((r.state===Oe.S_PLAY_ATK1||r.state===Oe.S_PLAY_ATK2)&&Be(r,Oe.S_PLAY),e.readyWeapon===re.wp_chainsaw&&t.state===Oe.S_SAW&&L(r,"sfx_sawidl"),e.pendingWeapon!==Wn||!e.health){on(e,an,Je[e.readyWeapon].downState);return}if(e.cmd.buttons&1){if(!e.attackDown||e.readyWeapon!==re.wp_missile&&e.readyWeapon!==re.wp_bfg){e.attackDown=!0,_3(e);return}}else e.attackDown=!1;let n=128*Cp()&8191;t.sx=65536+q(e.bob,et[n])|0,n&=8192/2-1,t.sy=S0+q(e.bob,$e[n])|0}function b0(e,t){e.cmd.buttons&1&&e.pendingWeapon===Wn&&e.health?(e.refire++,_3(e)):(e.refire=0,x0(e))}function A3(e,t){x0(e)}function T3(e,t){if(t.sy=t.sy+Lp|0,!(t.sy<h0)){if(e.state===Zt){t.sy=h0;return}if(!e.health){on(e,an,0);return}e.readyWeapon=e.pendingWeapon,b3(e)}}function P3(e,t){t.sy=t.sy-Mp|0,!(t.sy>S0)&&(t.sy=S0,on(e,an,Je[e.readyWeapon].readyState))}function E3(e,t){Be(e.mo,Oe.S_PLAY_ATK2),on(e,Zn,Je[e.readyWeapon].flashState)}function ss(e){let t=e.player,r=t?qr(t.pitch):0;if(t&&t.autoAim===!1){Wa=r;return}let n=e.angle;Wa=tt.aimLineAttack(e,n,1024*65536,r),tt.lineTarget()||(n=n+(1<<26)>>>0,Wa=tt.aimLineAttack(e,n,1024*65536,r),tt.lineTarget()||(n=n-(2<<26)>>>0,Wa=tt.aimLineAttack(e,n,1024*65536,r)))}function _0(e,t){let r=5*(J()%3+1),n=e.angle;t||(n=n+(J()-J()<<18)>>>0),tt.lineAttack(e,n,x3,Wa,r)}function L3(e,t){let r=J()%10+1<<1;e.powers[1]&&(r*=10);let n=e.mo,a=n.angle+(J()-J()<<18)>>>0,o=qr(e.pitch),i=e.autoAim!==!1,s=i?tt.aimLineAttack(n,a,is,o):o;tt.lineAttack(n,a,is,s,r);let l=i?tt.lineTarget():tt.lastShootTarget?.()??tt.lineTarget();l&&(L(n,"sfx_punch"),n.angle=wt(n.x,n.y,l.x,l.y))}function M3(e,t){let r=e.mo;L(r,"sfx_pistol"),Be(r,Oe.S_PLAY_ATK2),e.ammo[Je[e.readyWeapon].ammo]--,on(e,Zn,Je[e.readyWeapon].flashState),ss(r),_0(r,!e.refire)}function R3(e,t){let r=e.mo;L(r,"sfx_shotgn"),Be(r,Oe.S_PLAY_ATK2),e.ammo[Je[e.readyWeapon].ammo]--,on(e,Zn,Je[e.readyWeapon].flashState),ss(r);for(let n=0;n<7;n++)_0(r,!1)}function w3(e,t){let r=e.mo;e.ammo[Je[e.readyWeapon].ammo]&&(L(r,"sfx_pistol"),Be(r,Oe.S_PLAY_ATK2),e.ammo[Je[e.readyWeapon].ammo]--,on(e,Zn,Je[e.readyWeapon].flashState+t.state-Oe.S_CHAIN1),ss(r),_0(r,!e.refire))}function C3(e,t){let r=2*(J()%10+1),n=e.mo,a=n.angle+(J()-J()<<18)>>>0,o=qr(e.pitch),i=e.autoAim!==!1,s=i?tt.aimLineAttack(n,a,is+1,o):o;tt.lineAttack(n,a,is+1,s,r);let l=i?tt.lineTarget():tt.lastShootTarget?.()??tt.lineTarget();if(!l){L(n,"sfx_sawful");return}L(n,"sfx_sawhit");let c=wt(n.x,n.y,l.x,l.y),f=c-n.angle>>>0;f>Kt?(f|0)<-Dt/20?n.angle=c+Dt/21>>>0:n.angle=n.angle-Dt/20>>>0:f>Dt/20?n.angle=c-Dt/21>>>0:n.angle=n.angle+Dt/20>>>0,n.flags|=R.MF_JUSTATTACKED}function N3(e,t){e.ammo[Je[e.readyWeapon].ammo]--,tt.spawnPlayerMissile(e.mo,W.MT_ROCKET)}function I3(e,t){e.ammo[Je[e.readyWeapon].ammo]--,on(e,Zn,Je[e.readyWeapon].flashState+(J()&1)),tt.spawnPlayerMissile(e.mo,W.MT_PLASMA)}function k3(e,t){e.ammo[Je[e.readyWeapon].ammo]-=h3,tt.spawnPlayerMissile(e.mo,W.MT_BFG)}function D3(e,t){L(e.mo,"sfx_bfg")}function F3(e){let t=e.target;if(!t)return;let r=t.player,n=r?r.autoAim!==!1:!0,a=r?qr(r.pitch):0;for(let o=0;o<40;o++){let i=e.angle-Dt/2+Dt/40*o>>>0,s;if(n?(tt.aimLineAttack(t,i,1024*65536,a),s=tt.lineTarget()):s=tt.traceLineTarget?.(t,i,1024*65536,a)??null,!s)continue;tt.spawnMobj(s.x,s.y,s.z+(s.height>>2)|0,W.MT_EXTRABFG);let l=0;for(let c=0;c<15;c++)l+=(J()&7)+1;tt.damageMobj(s,t,t,l)}}function O3(e,t){let r=e.mo;L(r,"sfx_dshtgn"),Be(r,Oe.S_PLAY_ATK2),e.ammo[Je[e.readyWeapon].ammo]-=2,on(e,Zn,Je[e.readyWeapon].flashState),ss(r);for(let n=0;n<20;n++){let a=5*(J()%3+1),o=r.angle+(J()-J()<<19)>>>0;tt.lineAttack(r,o,x3,Wa+(J()-J()<<5)|0,a)}}function U3(e,t){L(e.mo,"sfx_dbopn")}function G3(e,t){L(e.mo,"sfx_dbload")}function H3(e,t){L(e.mo,"sfx_dbcls"),b0(e,t)}function B3(e,t){e.extraLight=0}function W3(e,t){e.extraLight=1}function Z3(e,t){e.extraLight=2}function z3(e){for(let t=0;t<g0;t++)e.psprites[t].state=0;e.pendingWeapon=e.readyWeapon,b3(e)}function p0(e){for(let t=0;t<g0;t++){let r=e.psprites[t];r.state&&r.tics!==-1&&(r.tics--,r.tics||on(e,t,lt[r.state].nextState))}e.psprites[Zn].sx=e.psprites[an].sx,e.psprites[Zn].sy=e.psprites[an].sy}var V3=new Map;function Y3(e){for(let[t,r]of Object.entries(e))V3.set(t,r)}function wp(e,t,r){V3.get(e)?.(t,r)}var K3=()=>0;function j3(e){K3=e}var Cp=()=>K3();var Zo=0;function X3(){Zo=0}function q3(e){Zo=e|0}function zt(){return Zo}function v0(e){for(let t of e)p3(t,Zo);b2(),qf(),n3(),Zo++}var Ip=100,kp=[0,100,200],Dp={ARM1:"PICKED UP THE ARMOR",ARM2:"PICKED UP THE MEGAARMOR",BON1:"PICKED UP A HEALTH BONUS",BON2:"PICKED UP AN ARMOR BONUS",SOUL:"PICKED UP A SOULSPHERE",MEGA:"PICKED UP A MEGASPHERE",BKEY:"PICKED UP A BLUE KEYCARD",YKEY:"PICKED UP A YELLOW KEYCARD",RKEY:"PICKED UP A RED KEYCARD",BSKU:"PICKED UP A BLUE SKULL KEY",YSKU:"PICKED UP A YELLOW SKULL KEY",RSKU:"PICKED UP A RED SKULL KEY",STIM:"PICKED UP A STIMPACK",MEDI:"PICKED UP A MEDIKIT",PINV:"PICKED UP INVULNERABILITY",PSTR:"PICKED UP BERSERK",PINS:"PICKED UP PARTIAL INVISIBILITY",SUIT:"PICKED UP A RADIATION SUIT",PMAP:"PICKED UP THE AREA MAP",PVIS:"PICKED UP LIGHT GOGGLES",CLIP:"PICKED UP A CLIP",AMMO:"PICKED UP A BOX OF BULLETS",ROCK:"PICKED UP A ROCKET",BROK:"PICKED UP A BOX OF ROCKETS",CELL:"PICKED UP AN ENERGY CELL",CELP:"PICKED UP AN ENERGY CELL PACK",SHEL:"PICKED UP SOME SHOTGUN SHELLS",SBOX:"PICKED UP A BOX OF SHELLS",BPAK:"PICKED UP A BACKPACK",BFUG:"PICKED UP THE BFG9000",MGUN:"PICKED UP THE CHAINGUN",CSAW:"PICKED UP THE CHAINSAW",LAUN:"PICKED UP THE ROCKET LAUNCHER",PLAS:"PICKED UP THE PLASMA GUN",SHOT:"PICKED UP THE SHOTGUN",SGN2:"PICKED UP THE SUPER SHOTGUN"};function zn(e,t,r){if(t===ct.am_noammo||t<0||t>=Br.length||e.ammo[t]===e.maxAmmo[t])return!1;let n=r?r*Os[t]:Os[t]/2|0,a=ls.skill();(a===0||a===4)&&(n<<=1);let o=e.ammo[t];if(e.ammo[t]+=n,e.ammo[t]>e.maxAmmo[t]&&(e.ammo[t]=e.maxAmmo[t]),o)return!0;switch(t){case ct.am_clip:e.readyWeapon===re.wp_fist&&(e.pendingWeapon=e.weaponOwned[re.wp_chaingun]?re.wp_chaingun:re.wp_pistol);break;case ct.am_shell:(e.readyWeapon===re.wp_fist||e.readyWeapon===re.wp_pistol)&&e.weaponOwned[re.wp_shotgun]&&(e.pendingWeapon=re.wp_shotgun);break;case ct.am_cell:(e.readyWeapon===re.wp_fist||e.readyWeapon===re.wp_pistol)&&e.weaponOwned[re.wp_plasma]&&(e.pendingWeapon=re.wp_plasma);break;case ct.am_misl:e.readyWeapon===re.wp_fist&&e.weaponOwned[re.wp_missile]&&(e.pendingWeapon=re.wp_missile);break;default:break}return!0}function ia(e,t,r){let n=Je[t].ammo,a=!1,o=!1;return n!==ct.am_noammo&&(a=zn(e,n,r?1:2)),e.weaponOwned[t]||(o=!0,e.weaponOwned[t]=!0,e.pendingWeapon=t),o||a}function A0(e,t){return e.health>=100?!1:(e.health+=t,e.health>100&&(e.health=100),e.mo&&(e.mo.health=e.health),!0)}function y0(e,t){let r=kp[t];return e.armorPoints>=r?!1:(e.armorType=t,e.armorPoints=r,!0)}function Za(e,t){e.cards[t]||(e.bonusCount=$3,e.cards[t]=!0)}var Fp=1050,Op=2100,Up=4200,Gp=2100;function Rr(e,t){switch(t){case 0:return e.powers[t]=Fp,!0;case 2:return e.powers[t]=Op,e.mo&&(e.mo.flags|=R.MF_SHADOW),!0;case 5:return e.powers[t]=Up,!0;case 3:return e.powers[t]=Gp,!0;case 1:return A0(e,100),e.powers[t]=1,!0;default:return e.powers[t]?!1:(e.powers[t]=1,!0)}}var $3=6;function Q3(e,t){let r=e.z-t.z;if(r>t.height||r<-8*65536)return;let n=t.player;if(!n||t.health<=0)return;let a=kn[e.sprite];switch(a){case"ARM1":if(!y0(n,1))return;break;case"ARM2":if(!y0(n,2))return;break;case"BON1":n.health++,n.health>200&&(n.health=200),n.mo&&(n.mo.health=n.health);break;case"BON2":n.armorPoints++,n.armorPoints>200&&(n.armorPoints=200),n.armorType||(n.armorType=1);break;case"SOUL":n.health+=100,n.health>200&&(n.health=200),n.mo&&(n.mo.health=n.health);break;case"MEGA":n.health=200,n.mo&&(n.mo.health=n.health),y0(n,2);break;case"BKEY":Za(n,0);break;case"YKEY":Za(n,1);break;case"RKEY":Za(n,2);break;case"BSKU":Za(n,3);break;case"YSKU":Za(n,4);break;case"RSKU":Za(n,5);break;case"STIM":if(!A0(n,10))return;break;case"MEDI":if(!A0(n,25))return;break;case"PINV":if(!Rr(n,0))return;break;case"PSTR":if(!Rr(n,1))return;n.readyWeapon!==re.wp_fist&&(n.pendingWeapon=re.wp_fist);break;case"PINS":if(!Rr(n,2))return;break;case"SUIT":if(!Rr(n,3))return;break;case"PMAP":if(!Rr(n,4))return;break;case"PVIS":if(!Rr(n,5))return;break;case"CLIP":if(!zn(n,ct.am_clip,e.flags&R.MF_DROPPED?0:1))return;break;case"AMMO":if(!zn(n,ct.am_clip,5))return;break;case"ROCK":if(!zn(n,ct.am_misl,1))return;break;case"BROK":if(!zn(n,ct.am_misl,5))return;break;case"CELL":if(!zn(n,ct.am_cell,1))return;break;case"CELP":if(!zn(n,ct.am_cell,5))return;break;case"SHEL":if(!zn(n,ct.am_shell,1))return;break;case"SBOX":if(!zn(n,ct.am_shell,5))return;break;case"BPAK":{if(!n.backpack){for(let s=0;s<Br.length;s++)n.maxAmmo[s]=Br[s]*2;n.backpack=!0}for(let s=0;s<Br.length;s++)zn(n,s,1);break}case"BFUG":if(!ia(n,re.wp_bfg,!1))return;break;case"MGUN":if(!ia(n,re.wp_chaingun,(e.flags&R.MF_DROPPED)!==0))return;break;case"CSAW":if(!ia(n,re.wp_chainsaw,!1))return;break;case"LAUN":if(!ia(n,re.wp_missile,!1))return;break;case"PLAS":if(!ia(n,re.wp_plasma,!1))return;break;case"SHOT":if(!ia(n,re.wp_shotgun,(e.flags&R.MF_DROPPED)!==0))return;break;case"SGN2":if(!ia(n,re.wp_supershotgun,(e.flags&R.MF_DROPPED)!==0))return;break;default:return}e.flags&R.MF_COUNTITEM&&n.itemCount++,rr(e),n.bonusCount+=$3;let o=Dp[a];o&&(n.message=o);let i=["BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2"].includes(a)?"sfx_wpnup":["SOUL","MEGA","PINV","PSTR","PINS","SUIT","PMAP","PVIS"].includes(a)?"sfx_getpow":"sfx_itemup";L(null,i)}function T0(e,t){if(t.flags&=~(R.MF_SHOOTABLE|R.MF_FLOAT|R.MF_SKULLFLY),t.type!==W.MT_SKULL&&(t.flags&=~R.MF_NOGRAVITY),t.flags|=R.MF_CORPSE|R.MF_DROPOFF,t.height>>=2,t.flags&R.MF_COUNTKILL)if(e&&e.player)e.player.killCount++;else{let o=ls.player();o&&o.killCount++}t.player&&(t.flags&=~R.MF_SOLID,t.player.state=Zt,v3(t.player));let r=me[t.type];t.health<-r.spawnHealth&&r.xdeathState?Be(t,r.xdeathState):Be(t,r.deathState),t.tics-=J()&3,t.tics<1&&(t.tics=1);let n;switch(t.type){case W.MT_WOLFSS:case W.MT_POSSESSED:n=W.MT_CLIP;break;case W.MT_SHOTGUY:n=W.MT_SHOTGUN;break;case W.MT_CHAINGUY:n=W.MT_CHAINGUN;break;default:return}let a=Ft(t.x,t.y,Ar,n);a.flags|=R.MF_DROPPED}var ls={skill:()=>2,player:()=>null};function J3(e){ls=e}function zo(e,t,r,n){if(!(e.flags&R.MF_SHOOTABLE)||e.health<=0)return;e.flags&R.MF_SKULLFLY&&(e.momx=e.momy=e.momz=0);let a=e.player;if(a&&ls.skill()===0&&(n>>=1),t&&!(e.flags&R.MF_NOCLIP)&&(!r||!r.player||r.player.readyWeapon!==re.wp_chainsaw)){let o=wt(t.x,t.y,e.x,e.y),i=n*8192*100/me[e.type].mass|0;n<40&&n>e.health&&e.z-t.z>64*65536&&J()&1&&(o=o+Kt>>>0,i*=4);let s=o>>>19&8191;e.momx=e.momx+q(i,et[s])|0,e.momy=e.momy+q(i,$e[s])|0}if(a){if(e.sector&&e.sector.special===11&&n>=e.health&&(n=e.health-1),n<1e3&&(a.cheatGod||a.powers[0]))return;if(a.armorType){let o=a.armorType===1?Math.floor(n/3):Math.floor(n/2);a.armorPoints<=o&&(o=a.armorPoints,a.armorType=0),a.armorPoints-=o,n-=o}a.health-=n,a.health<0&&(a.health=0),a.attacker=r,a.damageCount+=n,a.damageCount>100&&(a.damageCount=100)}if(e.health-=n,e.health<=0){T0(r,e);return}J()<me[e.type].painChance&&!(e.flags&R.MF_SKULLFLY)&&(e.flags|=R.MF_JUSTHIT,Be(e,me[e.type].painState)),e.reactionTime=0,(!e.threshold||e.type===W.MT_VILE)&&r&&r!==e&&r.type!==W.MT_VILE&&(e.target=r,e.threshold=Ip,e.state===me[e.type].spawnState&&me[e.type].seeState!==Oe.S_NULL&&Be(e,me[e.type].seeState))}var e4={A_Look:z2,A_Chase:Ra,A_FaceTarget:pt,A_PosAttack:Y2,A_SPosAttack:K2,A_CPosAttack:su,A_CPosRefire:lu,A_SpidRefire:cu,A_BspiAttack:uu,A_TroopAttack:j2,A_SargAttack:X2,A_HeadAttack:q2,A_BruisAttack:Q2,A_CyberAttack:$2,A_SkullAttack:kl,A_SkelMissile:J2,A_SkelWhoosh:tu,A_SkelFist:nu,A_Tracer:eu,A_FatRaise:ru,A_FatAttack1:au,A_FatAttack2:ou,A_FatAttack3:iu,A_VileStart:xu,A_VileTarget:vu,A_VileAttack:yu,A_VileChase:Au,A_StartFire:bu,A_Fire:Eo,A_FireCrackle:_u,A_PainAttack:Pu,A_PainDie:Eu,A_Explode:fu,A_Fall:Fi,A_Scream:Du,A_XScream:Fu,A_Pain:Ou,A_PlayerScream:mu,A_BossDeath:Su,A_KeenDie:gu,A_Metal:du,A_BabyMetal:pu,A_Hoof:hu,A_BrainAwake:Lu,A_BrainPain:Mu,A_BrainScream:Ru,A_BrainExplode:wu,A_BrainDie:Cu,A_BrainSpit:Nu,A_SpawnSound:Iu,A_SpawnFly:ku},t4={A_WeaponReady:y3,A_ReFire:b0,A_CheckReload:A3,A_Lower:T3,A_Raise:P3,A_GunFlash:E3,A_Punch:L3,A_Saw:C3,A_FirePistol:M3,A_FireShotgun:R3,A_FireShotgun2:O3,A_FireCGun:w3,A_FireMissile:N3,A_FirePlasma:I3,A_FireBFG:k3,A_BFGsound:D3,A_OpenShotgun2:U3,A_LoadShotgun2:G3,A_CloseShotgun2:H3,A_Light0:B3,A_Light1:W3,A_Light2:Z3},Hp=Array.from({length:Oe.S_SARG_PAIN2-Oe.S_SARG_RUN1+1},(e,t)=>lt[Oe.S_SARG_RUN1+t].tics),Bp=me[W.MT_BRUISERSHOT].speed,Wp=me[W.MT_HEADSHOT].speed,Zp=me[W.MT_TROOPSHOT].speed;function zp(e){for(let t=Oe.S_SARG_RUN1;t<=Oe.S_SARG_PAIN2;t++){let r=Hp[t-Oe.S_SARG_RUN1];lt[t].tics=e?r>>1:r}me[W.MT_BRUISERSHOT].speed=e?20*65536:Bp,me[W.MT_HEADSHOT].speed=e?20*65536:Wp,me[W.MT_TROOPSHOT].speed=e?20*65536:Zp}function Vp(e){let t=e.nodes.length-1;return(r,n)=>{if(t<0)return 0;let a=t;for(;!(a&32768);){let o=e.nodes[a],i=o.dx|0,s=o.dy|0,l=o.x<<16|0,c=o.y<<16|0,f;if(i===0)f=r<=l?s>0?1:0:s<0?1:0;else if(s===0)f=n<=c?i<0?1:0:i>0?1:0;else{let d=r-l|0,p=n-c|0;((s^i^d^p)&2147483648)!==0?f=((s^d)&2147483648)!==0?1:0:f=q(p,i)<q(s,d)?0:1}a=o.children[f]}return a&32767}}function Yp(e){return t=>{let r=e.subSectors[t];if(!r)return 0;let n=e.segs[r.firstSeg];if(!n)return 0;let a=e.lineDefs[n.lineDef];return a?e.sideDefs[a.sideNum[n.side]]?.sector??0:0}}function P0(e,t,r=Jn,n={}){r=Math.max(_l,Math.min(Gt,r|0));let a=!!(n.fastMonsters||r===Gt),o=!!(n.respawnMonsters||r===Gt);zp(a);let i=null,s=null,l=bc(e,t),c=g2(l),f=gc(e),d=Vp(l),p=Yp(l),m=(g,u)=>c.sectors[p(d(g,u))];o2(l,{sectorAt:m,subSectorAt:d}),ts(new Set(f.keys()),l.sideDefs),Wu({sectorAt:m,subSectorAt:d,tryMove:ta,slideMove:lf,explodeMissile:Bl,ceilingLine:()=>Co,checkPosition:No,skill:()=>r,respawnMonsters:()=>o,levelTime:zt}),$u(c,{sectorAt:m,useSpecialLine:(g,u,h)=>{c0(g,u,h)},crossSpecialLine:(g,u,h)=>{i3(c.lines[g],u,h)},touchSpecialThing:Q3,levelTime:zt}),pf({changeSector:of,textureHeight:g=>f.get(g)}),hf(c),gf(zt),Mf(c),wf(zt),kf(c),Df(zt),L2(c),yf(c),uf(c,{teleportMove:tf,spawnMobj:Ft,sectorOfSubSector:g=>c.sectors[p(g)]}),e3({exitLevel:g=>{s=g?"secret":"normal"},teleport:ff,damageMobj:zo}),H2({players:()=>[i,null,null,null],tryMove:ta,takeSpecHits:Qu,useSpecialLine:(g,u,h)=>c0(g,c.lines[u],h),aimLineAttack:Xi,lineAttack:$l,damageMobj:zo,spawnMissile:Ku,spawnMobj:Ft,spawnPuff:wa,radiusAttack:rf,setThingPosition:er,unsetThingPosition:Vr,gameTic:zt,lines:()=>c.lines,commercial:()=>e.checkNumForName("MAP01")>=0,skill:()=>r,fastMonsters:()=>a,floatOk:()=>zi,tmFloorZ:()=>hn,checkPosition:No,blockMapOrigin:()=>({x:l.blockMap.originX<<16,y:l.blockMap.originY<<16}),blockThingsIterator:An,painShootSkull:(g,u)=>Tu(g,u,()=>{let h=0;for(let _ of c.sectors)for(let v=_.thingList;v;v=v.snext)v.type===W.MT_SKULL&&h++;return h}),bossDeath:g=>{let u=l.name.toUpperCase(),h=/^MAP(\d{2})$/.exec(u),_=/^E(\d)M(\d)$/.exec(u);if(h){if(Number(h[1])!==7||g.type!==W.MT_FATSO&&g.type!==W.MT_BABY)return}else if(_){let v=Number(_[1]),F=Number(_[2]);if(v===1){if(F!==8||g.type!==W.MT_BRUISER)return}else if(v===2){if(F!==8||g.type!==W.MT_CYBORG)return}else if(v===3){if(F!==8||g.type!==W.MT_SPIDER)return}else if(v===4)if(F===6){if(g.type!==W.MT_CYBORG)return}else if(F===8){if(g.type!==W.MT_SPIDER)return}else return;else if(F!==8)return}else return;if(!(!i||i.health<=0)){for(let v of c.sectors)for(let F=v.thingList;F;F=F.snext)if(F!==g&&F.type===g.type&&F.health>0)return;if(h){if(g.type===W.MT_FATSO){we({tag:666},1);return}if(g.type===W.MT_BABY){we({tag:667},5);return}}else if(_){let v=Number(_[1]),F=Number(_[2]);if(v===1){we({tag:666},1);return}if(v===4){if(F===6){Ye({tag:666},6);return}if(F===8){we({tag:666},1);return}}}s="normal"}},keenDie:g=>{for(let u of c.sectors)for(let h=u.thingList;h;h=h.snext)if(h!==g&&h.type===g.type&&h.health>0)return;Ye({tag:666},3)}}),Ju({damageMobj:zo,shootSpecialLine:o3}),J3({skill:()=>r,player:()=>i});let S=pc(e);d3({gameMode:()=>S}),ju({aimLineAttack:Xi,lineTarget:()=>Ca}),g3({aimLineAttack:Xi,lineAttack:$l,lineTarget:()=>Ca,lastShootTarget:()=>ji,traceLineTarget:ef,spawnPlayerMissile:Xu,spawnMobj:Ft,damageMobj:zo,noiseAlert:Z2,weaponAvailable:g=>Wo(e,g)}),j3(zt),y2({...e4,A_BFGSpray:F3}),Y3(t4);let x=Fs.filter(g=>!(g in e4)&&!(g in t4)&&g!=="A_BFGSpray");return x.length&&console.warn(`${x.length} action(s) unimplemented: ${x.join(", ")}`),x2(),Uf(c),{map:l,sim:c,skill:r,fastMonsters:a,respawnMonsters:o,subSectorAt:d,sectorAt:m,exitRequested:()=>s,setPlayer:g=>{i=g}}}function n4(e,t,r=Jn,n,a={}){let o=n!==void 0&&"health"in n,i=o?n:void 0,s=o?a:n??a;r=Math.max(_l,Math.min(Gt,r|0));let l=!!s.noMonsters,c=P0(e,t,r,s),{map:f,sim:d,fastMonsters:p,respawnMonsters:m,subSectorAt:S,sectorAt:x,exitRequested:g}=c;X3(),F1();let u=e.lumpNum(e.getNumForName(t)+1),h=new DataView(u.buffer,u.byteOffset,u.byteLength),_=8,v=16,F=r===0?1:r===4?4:1<<r-1,H=null,te=0,O=0;for(let E=0;E+10<=u.length;E+=10){let Se=h.getInt16(E,!0),C=h.getInt16(E+2,!0),U=h.getInt16(E+4,!0),G=h.getInt16(E+6,!0),X=h.getInt16(E+8,!0);if(G===1){H=Ft(Se<<16,C<<16,Ar,W.MT_PLAYER),H.angle=zr*(U/45|0)>>>0;continue}if(G<=4||X&v||!(X&F))continue;let Q=Ds.get(G);if(Q===void 0)continue;let Ee=me[Q];if(l&&(Q===W.MT_SKULL||Ee.flags&R.MF_COUNTKILL))continue;let M=Ee.flags&R.MF_SPAWNCEILING?yo:Ar,N=Ft(Se<<16,C<<16,M,Q);N.spawnPoint={x:Se,y:C,angle:U,type:G,options:X},N.tics>0&&(N.tics=1+J()%N.tics),Ee.flags&R.MF_COUNTKILL&&te++,Ee.flags&R.MF_COUNTITEM&&O++,N.angle=zr*(U/45|0)>>>0,X&_&&(N.flags|=R.MF_AMBUSH)}if(!H)throw new Error(`${t}: no player 1 start`);let y=H,T={mo:y,message:"",viewZ:0,viewHeight:On,deltaViewHeight:0,bob:0,health:100,state:Ba,armorPoints:0,armorType:0,ammo:[50,0,0,0],maxAmmo:[...Br],weaponOwned:Array.from({length:9},(E,Se)=>Se===re.wp_fist||Se===re.wp_pistol),readyWeapon:re.wp_pistol,pendingWeapon:Wn,cards:[!1,!1,!1,!1,!1,!1],powers:[0,0,0,0,0,0],attacker:null,damageCount:0,bonusCount:0,killCount:0,itemCount:0,secretCount:0,attackDown:!1,backpack:!1,cheatGod:!1,cheatNoClip:!1,psprites:S3(),extraLight:0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:0,useDown:!1,pitch:0,autoAim:!0};c.setPlayer(T),y.player=T,T.viewZ=y.z+T.viewHeight|0,i&&i.state!==Zt&&i.health>0&&(T.health=i.health,T.armorPoints=i.armorPoints,T.armorType=i.armorType,T.ammo=[...i.ammo],T.maxAmmo=[...i.maxAmmo],T.weaponOwned=[...i.weaponOwned],T.readyWeapon=i.readyWeapon,T.backpack=i.backpack,T.cheatGod=i.cheatGod,T.cheatNoClip=i.cheatNoClip,y.health=i.health,T.cheatNoClip&&(y.flags|=R.MF_NOCLIP)),z3(T);let B=Xf();return t3(d.lines,f.sideDefs),{map:f,sim:d,player:T,skill:r,fastMonsters:p,respawnMonsters:m,subSectorAt:S,sectorAt:x,exitRequested:g,totalKills:te,totalItems:O,totalSecret:B}}var Cn=6,L0=23,M0="WEBGPU_DOOM_SAVE",Vo=1,r4="webgpu-doom:save:",R0=e=>`${r4}slot:${e}`,a4=e=>`${r4}meta:${e}`;function o4(){try{if(typeof globalThis.localStorage<"u")return globalThis.localStorage}catch{}return Kp()}function Kp(){let e=new Map;return{getItem:t=>e.get(t)??null,setItem:(t,r)=>{e.set(t,r)},removeItem:t=>{e.delete(t)}}}function E0(e){let t="";for(let r of e.toUpperCase()){let n=r.charCodeAt(0);if((n===32||n>=33&&n<=95)&&(t+=r,t.length>=L0))break}return t}function i4(e,t,r){let{map:n,sim:a,player:o}=e,i=Ni().filter(u=>!u.removed&&u.save),s=new Map,l=0;for(let u of i)u.save.kind==="mobj"&&s.set(u.save.data,l++);let c=u=>u?s.get(u)??-1:-1,f=a.sectors.map(u=>({floorHeight:u.floorHeight,ceilingHeight:u.ceilingHeight,floorPic:u.floorPic,ceilingPic:u.ceilingPic,lightLevel:u.lightLevel,special:u.special,tag:u.tag,soundTargetId:c(u.soundTarget),soundTraversed:u.soundTraversed})),d=a.lines.map(u=>({flags:u.flags,special:u.special,tag:u.tag,seen:u.seen})),p=n.sideDefs.map(u=>({textureOffset:u.textureOffset,rowOffset:u.rowOffset,topTexture:u.topTexture,bottomTexture:u.bottomTexture,midTexture:u.midTexture})),m=[];for(let u of i){let{kind:h,data:_}=u.save;switch(h){case"mobj":{let v=_;m.push({kind:"mobj",id:s.get(v),x:v.x,y:v.y,z:v.z,angle:v.angle>>>0,momx:v.momx,momy:v.momy,momz:v.momz,radius:v.radius,height:v.height,floorZ:v.floorZ,ceilingZ:v.ceilingZ,type:v.type,state:v.state,tics:v.tics,sprite:v.sprite,frame:v.frame,flags:v.flags,health:v.health,targetId:c(v.target),tracerId:c(v.tracer),lastLook:v.lastLook,reactionTime:v.reactionTime,threshold:v.threshold,moveDir:v.moveDir,moveCount:v.moveCount,spawnPoint:v.spawnPoint?{...v.spawnPoint}:void 0});break}case"door":{let v=_;m.push({kind:"door",sector:v.sector.index,type:v.type,topHeight:v.topHeight,speed:v.speed,direction:v.direction,topWait:v.topWait,topCountdown:v.topCountdown});break}case"plat":{let v=_;m.push({kind:"plat",sector:v.sector.index,speed:v.speed,low:v.low,high:v.high,wait:v.wait,count:v.count,status:v.status,oldStatus:v.oldStatus,crush:v.crush,tag:v.tag,type:v.type});break}case"floor":{let v=_;m.push({kind:"floor",sector:v.sector.index,type:v.type,crush:v.crush,direction:v.direction,newSpecial:v.newSpecial,texture:v.texture,floorDestHeight:v.floorDestHeight,speed:v.speed});break}case"ceiling":{let v=_;m.push({kind:"ceiling",sector:v.sector.index,type:v.type,bottomHeight:v.bottomHeight,topHeight:v.topHeight,speed:v.speed,crush:v.crush,direction:v.direction,tag:v.tag,oldDirection:v.oldDirection});break}case"lightFlash":{let v=_;m.push({kind:"lightFlash",sector:v.sector.index,count:v.count,maxLight:v.maxLight,minLight:v.minLight,maxTime:v.maxTime,minTime:v.minTime});break}case"strobe":{let v=_;m.push({kind:"strobe",sector:v.sector.index,count:v.count,minLight:v.minLight,maxLight:v.maxLight,darkTime:v.darkTime,brightTime:v.brightTime});break}case"glow":{let v=_;m.push({kind:"glow",sector:v.sector.index,minLight:v.minLight,maxLight:v.maxLight,direction:v.direction});break}case"fireFlicker":{let v=_;m.push({kind:"fireFlicker",sector:v.sector.index,count:v.count,maxLight:v.maxLight,minLight:v.minLight});break}}}let{rndIndex:S,prndIndex:x}=U1(),g={moId:c(o.mo),viewZ:o.viewZ,viewHeight:o.viewHeight,deltaViewHeight:o.deltaViewHeight,bob:o.bob,health:o.health,state:o.state,armorPoints:o.armorPoints,armorType:o.armorType,ammo:[...o.ammo],maxAmmo:[...o.maxAmmo],weaponOwned:[...o.weaponOwned],readyWeapon:o.readyWeapon,pendingWeapon:o.pendingWeapon,cards:[...o.cards],powers:[...o.powers],attackerId:c(o.attacker),damageCount:o.damageCount,bonusCount:o.bonusCount,killCount:o.killCount,itemCount:o.itemCount,secretCount:o.secretCount,attackDown:o.attackDown,useDown:o.useDown,backpack:o.backpack,cheatGod:o.cheatGod,cheatNoClip:o.cheatNoClip,psprites:o.psprites.map(u=>({state:u.state,tics:u.tics,sx:u.sx,sy:u.sy})),extraLight:o.extraLight,refire:o.refire};return{magic:M0,version:Vo,description:E0(r),savedAt:Date.now(),mapName:n.name,skill:t,levelTime:zt(),rndIndex:S,prndIndex:x,totalKills:e.totalKills,totalItems:e.totalItems,totalSecret:e.totalSecret,sectors:f,lines:d,sideDefs:p,thinkers:m,buttons:Qf(),player:g}}var Vn=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),w=e=>typeof e=="number"&&Number.isInteger(e),wn=e=>typeof e=="boolean",Jt=e=>typeof e=="string",jp=new Set(["topTexture","midTexture","bottomTexture"]);function Xp(e,t){if(!Vn(e)||e.magic!==M0||e.version!==Vo||!Jt(e.description)||!Jt(e.mapName)||!/^E\dM\d$/.test(e.mapName)||t.checkNumForName(e.mapName)<0||!w(e.skill)||e.skill<0||e.skill>4||!w(e.levelTime)||e.levelTime<0||!w(e.rndIndex)||!w(e.prndIndex)||!w(e.totalKills)||!w(e.totalItems)||!w(e.totalSecret)||!Array.isArray(e.sectors)||!Array.isArray(e.lines)||!Array.isArray(e.sideDefs)||!Array.isArray(e.thinkers)||!Array.isArray(e.buttons)||!Vn(e.player))return null;let r=e.sectors.length,n=e.sideDefs.length;for(let i of e.sectors)if(!Vn(i)||!w(i.floorHeight)||!w(i.ceilingHeight)||!Jt(i.floorPic)||!Jt(i.ceilingPic)||!w(i.lightLevel)||!w(i.special)||!w(i.tag)||!w(i.soundTargetId)||!w(i.soundTraversed))return null;for(let i of e.lines)if(!Vn(i)||!w(i.flags)||!w(i.special)||!w(i.tag)||!wn(i.seen))return null;for(let i of e.sideDefs)if(!Vn(i)||!w(i.textureOffset)||!w(i.rowOffset)||!Jt(i.topTexture)||!Jt(i.bottomTexture)||!Jt(i.midTexture))return null;let a=new Set;for(let i of e.thinkers){if(!Vn(i)||!Jt(i.kind))return null;switch(i.kind){case"mobj":if(!w(i.id)||i.id<0||a.has(i.id)||!w(i.x)||!w(i.y)||!w(i.z)||!w(i.angle)||!w(i.momx)||!w(i.momy)||!w(i.momz)||!w(i.radius)||!w(i.height)||!w(i.floorZ)||!w(i.ceilingZ)||!w(i.type)||i.type<0||i.type>=me.length||!w(i.state)||i.state<0||i.state>=lt.length||!w(i.tics)||!w(i.sprite)||!w(i.frame)||!w(i.flags)||!w(i.health)||!w(i.targetId)||!w(i.tracerId)||!w(i.lastLook)||!w(i.reactionTime)||!w(i.threshold)||!w(i.moveDir)||!w(i.moveCount))return null;a.add(i.id);break;case"door":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.type)||!w(i.topHeight)||!w(i.speed)||!w(i.direction)||!w(i.topWait)||!w(i.topCountdown))return null;break;case"plat":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.speed)||!w(i.low)||!w(i.high)||!w(i.wait)||!w(i.count)||!w(i.status)||!w(i.oldStatus)||!wn(i.crush)||!w(i.tag)||!w(i.type))return null;break;case"floor":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.type)||!wn(i.crush)||!w(i.direction)||!w(i.newSpecial)||!Jt(i.texture)||!w(i.floorDestHeight)||!w(i.speed))return null;break;case"ceiling":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.type)||!w(i.bottomHeight)||!w(i.topHeight)||!w(i.speed)||!wn(i.crush)||!w(i.direction)||!w(i.tag)||!w(i.oldDirection))return null;break;case"lightFlash":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.count)||!w(i.maxLight)||!w(i.minLight)||!w(i.maxTime)||!w(i.minTime))return null;break;case"strobe":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.count)||!w(i.minLight)||!w(i.maxLight)||!w(i.darkTime)||!w(i.brightTime))return null;break;case"glow":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.minLight)||!w(i.maxLight)||!w(i.direction))return null;break;case"fireFlicker":if(!w(i.sector)||i.sector<0||i.sector>=r||!w(i.count)||!w(i.maxLight)||!w(i.minLight))return null;break;default:return null}}for(let i of e.buttons)if(!Vn(i)||!w(i.sideIndex)||i.sideIndex<0||i.sideIndex>=n||!Jt(i.slot)||!jp.has(i.slot)||!Jt(i.restore)||!w(i.timer)||!w(i.x)||!w(i.y))return null;let o=e.player;if(!w(o.moId)||!a.has(o.moId)||!w(o.viewZ)||!w(o.viewHeight)||!w(o.deltaViewHeight)||!w(o.bob)||!w(o.health)||!w(o.state)||!w(o.armorPoints)||!w(o.armorType)||!w(o.readyWeapon)||o.readyWeapon<0||o.readyWeapon>=9||!w(o.pendingWeapon)||o.pendingWeapon<-1||o.pendingWeapon>=9||!w(o.attackerId)||!w(o.damageCount)||!w(o.bonusCount)||!w(o.killCount)||!w(o.itemCount)||!w(o.secretCount)||!wn(o.attackDown)||!wn(o.useDown)||!wn(o.backpack)||!wn(o.cheatGod)||!wn(o.cheatNoClip)||!w(o.extraLight)||!w(o.refire)||!Array.isArray(o.ammo)||o.ammo.length!==4||!o.ammo.every(w)||!Array.isArray(o.maxAmmo)||o.maxAmmo.length!==4||!o.maxAmmo.every(w)||!Array.isArray(o.weaponOwned)||o.weaponOwned.length!==9||!o.weaponOwned.every(wn)||!Array.isArray(o.cards)||o.cards.length!==6||!o.cards.every(wn)||!Array.isArray(o.powers)||o.powers.length!==6||!o.powers.every(w)||!Array.isArray(o.psprites)||o.psprites.length!==2)return null;for(let i of o.psprites)if(!Vn(i)||!w(i.state)||i.state<0||i.state>=lt.length||!w(i.tics)||!w(i.sx)||!w(i.sy))return null;return e}function s4(e,t){let r=e.getNumForName(t.mapName),n=e.lumpNum(r+8).length/26|0,a=e.lumpNum(r+2).length/14|0,o=e.lumpNum(r+3).length/30|0;if(t.sectors.length!==n||t.lines.length!==a||t.sideDefs.length!==o)throw new Error(`Save geometry mismatch for ${t.mapName}`);let i=P0(e,t.mapName,t.skill),{map:s,sim:l,subSectorAt:c,sectorAt:f,exitRequested:d}=i;for(let u=0;u<l.sectors.length;u++){let h=t.sectors[u],_=l.sectors[u];_.floorHeight=h.floorHeight|0,_.ceilingHeight=h.ceilingHeight|0,_.floorPic=h.floorPic,_.ceilingPic=h.ceilingPic,_.lightLevel=h.lightLevel|0,_.special=h.special|0,_.tag=h.tag|0,_.soundTraversed=h.soundTraversed|0,_.soundTarget=null,_.specialData=null;let v=s.sectors[u];v.floorHeight=_.floorHeight>>16,v.ceilingHeight=_.ceilingHeight>>16,v.floorPic=_.floorPic,v.ceilingPic=_.ceilingPic,v.lightLevel=_.lightLevel,v.special=_.special,v.tag=_.tag}for(let u=0;u<l.lines.length;u++){let h=t.lines[u],_=l.lines[u];_.flags=h.flags|0,_.special=h.special|0,_.tag=h.tag|0,_.seen=h.seen}for(let u=0;u<s.sideDefs.length;u++){let h=t.sideDefs[u],_=s.sideDefs[u];_.textureOffset=h.textureOffset|0,_.rowOffset=h.rowOffset|0,_.topTexture=h.topTexture,_.bottomTexture=h.bottomTexture,_.midTexture=h.midTexture}let p=new Map,m=[];for(let u of t.thinkers)switch(u.kind){case"mobj":{let h={x:u.x|0,y:u.y|0,z:u.z|0,angle:u.angle>>>0,momx:u.momx|0,momy:u.momy|0,momz:u.momz|0,radius:u.radius|0,height:u.height|0,floorZ:u.floorZ|0,ceilingZ:u.ceilingZ|0,type:u.type|0,state:u.state|0,tics:u.tics|0,sprite:u.sprite|0,frame:u.frame|0,flags:u.flags|0,health:u.health|0,subSector:0,player:null,removed:!1,target:null,tracer:null,lastLook:u.lastLook|0,reactionTime:u.reactionTime|0,threshold:u.threshold|0,moveDir:u.moveDir|0,moveCount:u.moveCount|0,spawnPoint:u.spawnPoint??{x:u.x>>16|0,y:u.y>>16|0,angle:0,type:0,options:0},bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1};er(h),Zu(h),p.set(u.id,h),m.push(u);break}case"door":Tf(l.sectors[u.sector],{type:u.type,topHeight:u.topHeight|0,speed:u.speed|0,direction:u.direction|0,topWait:u.topWait|0,topCountdown:u.topCountdown|0});break;case"plat":Nf(l.sectors[u.sector],{speed:u.speed|0,low:u.low|0,high:u.high|0,wait:u.wait|0,count:u.count|0,status:u.status,oldStatus:u.oldStatus,crush:u.crush,tag:u.tag|0,type:u.type});break;case"floor":bf(l.sectors[u.sector],{type:u.type,crush:u.crush,direction:u.direction|0,newSpecial:u.newSpecial|0,texture:u.texture,floorDestHeight:u.floorDestHeight|0,speed:u.speed|0});break;case"ceiling":Of(l.sectors[u.sector],{type:u.type,bottomHeight:u.bottomHeight|0,topHeight:u.topHeight|0,speed:u.speed|0,crush:u.crush,direction:u.direction|0,tag:u.tag|0,oldDirection:u.oldDirection|0});break;case"lightFlash":Vf(l.sectors[u.sector],{count:u.count|0,maxLight:u.maxLight|0,minLight:u.minLight|0,maxTime:u.maxTime|0,minTime:u.minTime|0});break;case"strobe":Yf(l.sectors[u.sector],{count:u.count|0,minLight:u.minLight|0,maxLight:u.maxLight|0,darkTime:u.darkTime|0,brightTime:u.brightTime|0});break;case"glow":Kf(l.sectors[u.sector],{minLight:u.minLight|0,maxLight:u.maxLight|0,direction:u.direction|0});break;case"fireFlicker":jf(l.sectors[u.sector],{count:u.count|0,maxLight:u.maxLight|0,minLight:u.minLight|0});break}for(let u of m){let h=p.get(u.id);h.target=u.targetId>=0?p.get(u.targetId)??null:null,h.tracer=u.tracerId>=0?p.get(u.tracerId)??null:null}for(let u=0;u<l.sectors.length;u++){let h=t.sectors[u].soundTargetId;l.sectors[u].soundTarget=h>=0?p.get(h)??null:null}let S=t.player,x=p.get(S.moId);if(!x)throw new Error("Save missing player mobj");let g={mo:x,message:"",viewZ:S.viewZ|0,viewHeight:S.viewHeight|0,deltaViewHeight:S.deltaViewHeight|0,bob:S.bob|0,health:S.health|0,state:S.state|0,armorPoints:S.armorPoints|0,armorType:S.armorType|0,ammo:[...S.ammo],maxAmmo:[...S.maxAmmo],weaponOwned:[...S.weaponOwned],readyWeapon:S.readyWeapon|0,pendingWeapon:S.pendingWeapon|0,cards:[...S.cards],powers:[...S.powers],attacker:S.attackerId>=0?p.get(S.attackerId)??null:null,damageCount:S.damageCount|0,bonusCount:S.bonusCount|0,killCount:S.killCount|0,itemCount:S.itemCount|0,secretCount:S.secretCount|0,attackDown:S.attackDown,useDown:S.useDown,backpack:S.backpack,cheatGod:S.cheatGod,cheatNoClip:S.cheatNoClip,psprites:S.psprites.map(u=>({state:u.state|0,tics:u.tics|0,sx:u.sx|0,sy:u.sy|0})),extraLight:S.extraLight|0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:S.refire|0,pitch:0,autoAim:!0};return x.player=g,i.setPlayer(g),q3(t.levelTime),O1(t.rndIndex,t.prndIndex),{level:{map:s,sim:l,player:g,skill:i.skill,fastMonsters:i.fastMonsters,respawnMonsters:i.respawnMonsters,subSectorAt:c,sectorAt:f,exitRequested:d,totalKills:t.totalKills,totalItems:t.totalItems,totalSecret:t.totalSecret},skill:t.skill,buttons:t.buttons.map(u=>({...u}))}}function l4(e){let t=[];for(let r=0;r<Cn;r++)t.push(qp(e,r));return t}function qp(e,t){if(!Number.isInteger(t)||t<0||t>=Cn)return null;try{let r=e.getItem(R0(t));if(!r)return null;let n=e.getItem(a4(t));if(n){let o=JSON.parse(n);if(Vn(o)&&o.v===Vo&&Jt(o.description)&&Jt(o.mapName)&&w(o.skill)&&typeof o.savedAt=="number")return{slot:t,description:E0(o.description),mapName:o.mapName,skill:o.skill,savedAt:o.savedAt}}let a=JSON.parse(r);if(Vn(a)&&a.magic===M0&&a.version===Vo&&Jt(a.description)&&Jt(a.mapName)&&w(a.skill))return{slot:t,description:E0(a.description),mapName:a.mapName,skill:a.skill,savedAt:typeof a.savedAt=="number"?a.savedAt:0}}catch{}return null}function c4(e,t,r){if(!Number.isInteger(t)||t<0||t>=Cn)return!1;try{let n=JSON.stringify(r),a=JSON.stringify({v:Vo,description:r.description,mapName:r.mapName,skill:r.skill,savedAt:r.savedAt});return e.setItem(R0(t),n),e.setItem(a4(t),a),!0}catch{return!1}}function u4(e,t,r){if(!Number.isInteger(t)||t<0||t>=Cn)return null;try{let n=e.getItem(R0(t));return n?Xp(JSON.parse(n),r):null}catch{return null}}var za=16,Qp=-32,f4=80,m4=54,Jp=180,w0="empty slot",cs=`you can't save if you aren't playing!

press a key.`,e8=`you haven't picked a quicksave slot yet!

press a key.`,t8=`could not save game!
storage unavailable.

press a key.`,n8=`could not load saved game!

press a key.`,r8=`are you sure? this skill level
isn't even remotely fair.

press y or n.`,C0=[`please don't leave, there's more
demons to toast!`,`let's beat it -- this is turning
into a bloodbath!`,`i wouldn't leave if i were you.
dos is much worse.`,`you're trying to say you like dos
better than me, right?`,`don't leave yet -- there's a
demon around that corner!`,`ya know, next time you come in here
i'm gonna toast ya.`,"go ahead and leave. see if i care.",`are you sure you want to
quit this great game?`],N0=["sfx_pldeth","sfx_dmpain","sfx_popain","sfx_slop","sfx_telept","sfx_posit1","sfx_posit3","sfx_sgtatk"],a8=`are you sure you want to end the game?

press y or n.`,o8=`this is the shareware version of doom.

you need to order the entire trilogy.

press a key.`,i8="(press y to quit)",s8=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock"]);function d4(){return["M_DOOM","M_NEWG","M_SKILL","M_EPISOD","M_EPI1","M_EPI2","M_EPI3","M_EPI4","M_NGAME","M_OPTION","M_LOADG","M_SAVEG","M_RDTHIS","M_QUITG","M_LGTTL","M_SGTTL","M_LSLEFT","M_LSCNTR","M_LSRGHT","M_ENDGAM","M_PAUSE","M_JKILL","M_ROUGH","M_HURT","M_ULTRA","M_NMARE","M_SKULL1","M_SKULL2","M_OPTTTL","M_MESSG","M_MSGON","M_MSGOFF","M_DETAIL","M_GDHIGH","M_GDLOW","M_SCRNSZ","M_MSENS","M_SVOL","M_SFXVOL","M_MUSVOL","M_THERML","M_THERMM","M_THERMR","M_THERMO","HELP1","HELP2","HELP"]}var cn=(e,t,r)=>e<t?t:e>r?r:e;function l8(e,t){let r=0;for(let n of e.toUpperCase()){let a=n.charCodeAt(0);if(a<33||a>95){r+=4;continue}let o=t?.get(`STCFN${String(a).padStart(3,"0")}`);r+=o?o.width:7}return r}function c8(e,t){let r=e.split(`
`),n=(t?.get("STCFN033")?.height??7)+2,a=r.length*n,o=Math.floor(100-a/2),i=[];for(let s of r){if(s.length>0){let l=Math.floor(160-l8(s,t)/2);if(t)i.push(...nn(t,s,l,o));else{let c=l;for(let f of s.toUpperCase()){let d=f.charCodeAt(0);if(d<33||d>95){c+=4;continue}i.push({name:`STCFN${String(d).padStart(3,"0")}`,x:c,y:o}),c+=7}}}o+=n}return i}var us=class{constructor(t,r){this.hooks=t;let n=Ai({...pn,...r});this.sfxVol=n.sfxVol,this.musVol=n.musVol,this.screenSize=n.screenSize,this.messagesOn=n.messagesOn,this.detail=n.detail,this.gamma=n.gamma;let a=l=>t.hasLump?t.hasLump(l):!0,o=a("HELP1")?"HELP1":a("HELP")?"HELP":"CREDIT",i=o==="HELP1"&&a("HELP2");this.readDef2={id:"read2",x:280,y:185,lastOn:0,readLump:"HELP2",items:[{lump:"",action:()=>this.finishReadThis()}]},this.readDef1={id:"read1",x:280,y:185,lastOn:0,readLump:o,items:[{lump:"",action:()=>{i?this.push(this.readDef2):this.finishReadThis()}}]},this.skillDef={id:"skill",titles:[{lump:"M_NEWG",x:96,y:14},{lump:"M_SKILL",x:54,y:38}],x:48,y:63,lastOn:2,items:[{lump:"M_JKILL",alphaKey:"i",action:()=>this.chooseSkill(0)},{lump:"M_ROUGH",alphaKey:"h",action:()=>this.chooseSkill(1)},{lump:"M_HURT",alphaKey:"h",action:()=>this.chooseSkill(2)},{lump:"M_ULTRA",alphaKey:"u",action:()=>this.chooseSkill(3)},{lump:"M_NMARE",alphaKey:"n",action:()=>this.chooseSkill(4)}]};let s=[{lump:"M_EPI1",alphaKey:"k",action:()=>this.chooseEpisode(1)},{lump:"M_EPI2",alphaKey:"t",action:()=>this.chooseEpisode(2)},{lump:"M_EPI3",alphaKey:"i",action:()=>this.chooseEpisode(3)}];t.hasLump?.("M_EPI4")&&t.hasEpisode?.(4)&&s.push({lump:"M_EPI4",alphaKey:"t",action:()=>this.chooseEpisode(4)}),this.episodeDef={id:"episode",titles:[{lump:"M_EPISOD",x:54,y:38}],x:48,y:63,lastOn:0,items:s},this.soundDef={id:"sound",titles:[{lump:"M_SVOL",x:60,y:38}],x:80,y:64,lastOn:0,items:[{lump:"M_SFXVOL",alphaKey:"s",slider:{value:()=>this.sfxVol,width:16,move:l=>this.setSfx(this.sfxVol+l),set:l=>this.setSfx(l)}},{lump:"M_MUSVOL",alphaKey:"m",slider:{value:()=>this.musVol,width:16,move:l=>this.setMus(this.musVol+l),set:l=>this.setMus(l)}}]},this.optionsDef={id:"options",titles:[{lump:"M_OPTTTL",x:108,y:15}],x:60,y:37,lastOn:0,items:[{lump:"M_ENDGAM",alphaKey:"e",action:()=>this.triggerEndGame(!0)},{lump:"M_MESSG",alphaKey:"m",indicator:()=>this.messagesOn?"M_MSGON":"M_MSGOFF",indicatorX:122,isToggle:!0,action:()=>this.toggleMessages(!0)},{lump:"M_DETAIL",alphaKey:"g",indicator:()=>this.detail?"M_GDLOW":"M_GDHIGH",indicatorX:178,isToggle:!0,action:()=>this.toggleDetail(!0)},{lump:"M_SCRNSZ",alphaKey:"s",slider:{value:()=>this.screenSize,width:9,move:l=>this.setScreen(this.screenSize+l),set:l=>this.setScreen(l)}},{lump:"M_MSENS",alphaKey:"m",slider:{value:()=>this.mouseSens,width:Dl,move:l=>this.setSens(this.mouseSens+l),set:l=>this.setSens(l),valueText:()=>Gu(this.mouseSens)}},{lump:"M_SVOL",alphaKey:"s",action:()=>this.push(this.soundDef)}]},this.loadDef={id:"load",titles:[{lump:"M_LGTTL",x:72,y:28}],x:f4,y:m4,lastOn:0,isSaveLoad:!0,items:Array.from({length:Cn},(l,c)=>({action:()=>this.loadSelect(c)}))},this.saveDef={id:"save",titles:[{lump:"M_SGTTL",x:72,y:28}],x:f4,y:m4,lastOn:0,isSaveLoad:!0,items:Array.from({length:Cn},(l,c)=>({action:()=>this.saveSelect(c)}))},this.mainDef={id:"main",titles:[{lump:"M_DOOM",x:94,y:2}],x:97,y:64,lastOn:0,items:[{lump:"M_NGAME",alphaKey:"n",action:()=>this.push(this.episodeDef)},{lump:"M_OPTION",alphaKey:"o",action:()=>this.push(this.optionsDef)},{lump:"M_LOADG",alphaKey:"l",action:()=>this.openLoadMenu()},{lump:"M_SAVEG",alphaKey:"s",action:()=>this.openSaveMenu()},{lump:"M_RDTHIS",alphaKey:"r",action:()=>this.push(this.readDef1)},{lump:"M_QUITG",alphaKey:"q",action:()=>this.triggerQuitGame(!0)}]},t.setSfxVolume?.(this.sfxVol/15),t.setMusicVolume?.(this.musVol/15),t.setMouseSens?.(this.mouseSens),t.setScreenSize?.(this.screenSize),t.setStatusBar?.(this.screenSize<8),t.setMessages?.(this.messagesOn),t.setDetail?.(this.detail),t.setGamma?.(this.gamma)}active=!1;stack=[];itemOn=0;skullTic=0;whichSkull=0;chosenEpisode=1;modal=null;sfxVol;musVol;screenSize;mouseSens=nr;messagesOn;detail;gamma;saveStrings=Array.from({length:Cn},()=>w0);slotOccupied=Array.from({length:Cn},()=>!1);saveStringEnter=!1;saveSlot=0;saveOldString="";quickSaveSlot=-1;mainDef;episodeDef;skillDef;optionsDef;soundDef;loadDef;saveDef;readDef1;readDef2;get modalActive(){return this.modal!==null}get modalMessage(){return this.modal?.text??null}get messageText(){return this.modal?.text??null}get currentMenuId(){return this.active&&this.stack.length>0?this.current.id:null}get selectedIndex(){return this.itemOn}get skullFrame(){return this.whichSkull}isTyping(){return this.saveStringEnter}hasMessage(){return this.modal!==null}currentMessage(){return this.modal?.text??null}slotLabels(){return this.saveStrings}get mouseSensitivity(){return this.mouseSens}syncMouseSens(t){this.mouseSens=jr(t)}getOptions(){return{sfxVol:this.sfxVol,musVol:this.musVol,screenSize:this.screenSize,messagesOn:this.messagesOn,detail:this.detail,gamma:this.gamma}}notifyOptions(){this.hooks.onOptionsChange?.(this.getOptions())}syncActive(t){t!==this.active&&this.hooks.onActiveChange?.(this.active)}setSfx(t){this.sfxVol=cn(t,0,15),this.hooks.setSfxVolume?.(this.sfxVol/15),this.notifyOptions()}setMus(t){this.musVol=cn(t,0,15),this.hooks.setMusicVolume?.(this.musVol/15),this.notifyOptions()}setSens(t){this.mouseSens=jr(t),this.hooks.setMouseSens?.(this.mouseSens)}setScreen(t){this.screenSize=cn(t,0,8),this.hooks.setScreenSize?.(this.screenSize),this.hooks.setStatusBar?.(this.screenSize<8),this.notifyOptions()}adjustScreenSize(t){let r=this.screenSize;this.setScreen(this.screenSize+t),this.screenSize!==r&&L(null,"sfx_stnmov")}toggleMessages(t=!1){this.messagesOn=!this.messagesOn,this.hooks.setMessages?.(this.messagesOn),this.hooks.showMessage?.(this.messagesOn?"Messages ON":"Messages OFF",!0),L(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}toggleDetail(t=!1){this.detail^=1,this.hooks.setDetail?.(this.detail),this.hooks.showMessage?.(this.detail?"Low detail":"High detail",!0),L(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}cycleGamma(){return this.gamma=(this.gamma+1)%5,this.hooks.setGamma?.(this.gamma),this.hooks.showMessage?.(e2[this.gamma],!0),this.notifyOptions(),this.gamma}canSaveNow(){return this.hooks.canSave?this.hooks.canSave():!1}readSaveStrings(){let t=this.hooks.getSaveSlots?.()??[];for(let r=0;r<Cn;r++){let n=t[r];n&&n.length>0?(this.saveStrings[r]=n,this.slotOccupied[r]=!0):(this.saveStrings[r]=w0,this.slotOccupied[r]=!1)}}openLoadMenu(){this.readSaveStrings(),this.push(this.loadDef)}openSaveMenu(){if(!this.canSaveNow()){L(null,"sfx_oof"),this.startModal(cs,!1,this.active);return}this.readSaveStrings(),this.push(this.saveDef)}openSaveMenuFromHotkey(){if(!this.canSaveNow()){L(null,"sfx_oof"),this.startModal(cs,!1,this.active);return}this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=cn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.hooks.onOpen?.(),L(null,"sfx_swtchn"),this.syncActive(t)}openLoadMenuFromHotkey(){this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.loadDef],this.itemOn=cn(this.loadDef.lastOn,0,this.loadDef.items.length-1),this.hooks.onOpen?.(),L(null,"sfx_swtchn"),this.syncActive(t)}quickSave(){if(!this.canSaveNow()){L(null,"sfx_oof"),this.startModal(cs,!1,this.active);return}if(this.readSaveStrings(),this.quickSaveSlot<0){let r=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=cn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.quickSaveSlot=-2,this.hooks.onOpen?.(),L(null,"sfx_swtchn"),this.syncActive(r);return}let t=this.saveStrings[this.quickSaveSlot];this.startModal(`quicksave over your game named

'${t}'?

press y or n.`,!0,this.active,()=>this.doSave(this.quickSaveSlot,t))}quickLoad(){if(this.readSaveStrings(),this.quickSaveSlot<0||!this.slotOccupied[this.quickSaveSlot]){L(null,"sfx_oof"),this.startModal(e8,!1,this.active);return}let t=this.quickSaveSlot,r=this.saveStrings[t];this.startModal(`do you want to quickload the game named

'${r}'?

press y or n.`,!0,this.active,()=>this.loadSelect(t))}saveSelect(t){if(!this.canSaveNow()){L(null,"sfx_oof"),this.startModal(cs,!1,this.active);return}this.saveStringEnter=!0,this.saveSlot=t,this.saveOldString=this.saveStrings[t],this.slotOccupied[t]||(this.saveStrings[t]=""),L(null,"sfx_pistol")}doSave(t,r){if(!(this.hooks.saveGame?this.hooks.saveGame(t,r):!1)){this.saveStrings[t]=this.saveOldString||w0,L(null,"sfx_oof"),this.startModal(t8,!1,this.active);return}this.saveStrings[t]=r,this.slotOccupied[t]=!0,this.saveDef.lastOn=t,this.quickSaveSlot===-2&&(this.quickSaveSlot=t),L(null,"sfx_pistol"),this.close()}loadSelect(t){if(!this.slotOccupied[t]){L(null,"sfx_oof");return}if(!(this.hooks.loadGame?this.hooks.loadGame(t):!1)){this.readSaveStrings(),L(null,"sfx_oof"),this.startModal(n8,!1,this.active);return}this.loadDef.lastOn=t,L(null,"sfx_pistol"),this.close()}open(){let t=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[this.mainDef],this.itemOn=cn(this.mainDef.lastOn,0,this.mainDef.items.length-1),this.hooks.onOpen?.(),L(null,"sfx_swtchn"),this.syncActive(t)}close(){let t=this.active;this.stack.length>0&&!this.current.readLump&&(this.current.lastOn=this.itemOn),this.active=!1,this.saveStringEnter=!1,this.modal=null,this.stack=[],this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.syncActive(t)}openDirect(t){let r=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[t],this.itemOn=cn(t.lastOn,0,t.items.length-1),this.hooks.onOpen?.(),L(null,"sfx_swtchn"),this.syncActive(r)}get current(){return this.stack[this.stack.length-1]}push(t){this.stack.length>0&&(this.current.lastOn=this.itemOn),this.stack.push(t),this.itemOn=cn(t.lastOn,0,t.items.length-1),L(null,"sfx_pistol")}pop(){if(L(null,"sfx_swtchx"),this.stack.length>1){let t=this.stack.pop();t.readLump||(t.lastOn=this.itemOn),t===this.saveDef&&this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.itemOn=cn(this.current.lastOn,0,this.current.items.length-1)}else this.stack.length===1&&(this.current.lastOn=this.itemOn),this.close()}finishReadThis(){for(L(null,"sfx_pistol");this.stack.length>0&&this.current.readLump;)this.stack.pop();this.stack.length>0?this.itemOn=cn(this.current.lastOn,0,this.current.items.length-1):this.close()}startModal(t,r,n,a){let o=this.active;this.active=!0,this.modal={text:t,needsInput:r,prevMenuActive:n,onYes:a},this.hooks.onOpen?.(),this.syncActive(o)}chooseEpisode(t){if(!(this.hooks.hasEpisode?this.hooks.hasEpisode(t):t===1)){L(null,"sfx_pistol"),this.startModal(o8,!1,!0);return}this.chosenEpisode=t,this.push(this.skillDef)}chooseSkill(t){if(this.skillDef.lastOn=t,t===Gt){L(null,"sfx_pistol"),this.startModal(r8,!0,!0,()=>{this.close(),this.hooks.newGame(Gt,this.chosenEpisode)});return}L(null,"sfx_pistol"),this.close(),this.hooks.newGame(t,this.chosenEpisode)}triggerEndGame(t){if(!(this.hooks.isInGame?this.hooks.isInGame():!0)){L(null,"sfx_oof");return}L(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(a8,!0,t,()=>{L(null,"sfx_swtchx"),this.close(),this.hooks.endGame?.()})}triggerQuitGame(t){let r=this.hooks.random??Math.random,n=Math.floor(r()*C0.length)%C0.length,a=`${C0[n]}

${i8}`;L(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(a,!0,t,()=>{let o=Math.floor(r()*N0.length)%N0.length;L(null,N0[o]),this.close(),this.hooks.quitGame?.()})}tick(){!this.active||this.modal||++this.skullTic>=8&&(this.skullTic=0,this.whichSkull^=1)}key(t,r,n){if(this.saveStringEnter){if(t==="Escape")return this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,L(null,"sfx_swtchx"),!0;if(t==="Enter"||t==="NumpadEnter"){this.saveStringEnter=!1;let s=this.saveStrings[this.saveSlot];return s.trim().length>0?this.doSave(this.saveSlot,s):(this.saveStrings[this.saveSlot]=this.saveOldString,L(null,"sfx_swtchx")),!0}if(t==="Backspace"){let s=this.saveStrings[this.saveSlot];return s.length>0&&(this.saveStrings[this.saveSlot]=s.slice(0,-1)),!0}let i=r&&r.length===1?r.toUpperCase():"";if(i){let s=i.charCodeAt(0);if(s===32||s>=33&&s<=95){let l=this.saveStrings[this.saveSlot];l.length<L0&&gl(n,l+i)<=Jp&&(this.saveStrings[this.saveSlot]=l+i)}}return!0}if(this.modal){let i=this.modal;if(i.needsInput){let s=(r??"").toLowerCase();return t==="KeyY"||s==="y"?(this.modal=null,i.onYes?.(),this.active&&!i.prevMenuActive&&this.close(),!0):((t==="KeyN"||s==="n"||t==="Escape")&&(this.modal=null,L(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0)}else return Ti(t)||s8.has(t)||(this.modal=null,L(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0}switch(t){case"F2":return this.openSaveMenuFromHotkey(),!0;case"F3":return this.openLoadMenuFromHotkey(),!0;case"F6":return this.quickSave(),!0;case"F9":return this.quickLoad(),!0}if(!this.active)switch(t){case"Escape":return this.open(),!0;case"F1":return this.openDirect(this.readDef1),!0;case"F4":return this.openDirect(this.soundDef),!0;case"F5":return this.toggleDetail(!1),!0;case"F7":return this.triggerEndGame(!1),!0;case"F8":return this.toggleMessages(!1),!0;case"F10":return this.triggerQuitGame(!1),!0;case"F11":return this.cycleGamma(),!0;default:return!1}if(t==="F11")return this.cycleGamma(),!0;if(this.current.readLump)switch(t){case"Enter":case"NumpadEnter":case"Space":return this.current.items[0].action?.(this),!0;case"Escape":case"Backspace":return this.pop(),!0;default:return!0}let a=this.current.items,o=a[this.itemOn];switch(t){case"ArrowDown":return this.itemOn=(this.itemOn+1)%a.length,this.current.lastOn=this.itemOn,L(null,"sfx_pstop"),!0;case"ArrowUp":return this.itemOn=(this.itemOn+a.length-1)%a.length,this.current.lastOn=this.itemOn,L(null,"sfx_pstop"),!0;case"ArrowLeft":return o.slider?(o.slider.move(-1),L(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),L(null,"sfx_stnmov")),!0;case"ArrowRight":return o.slider?(o.slider.move(1),L(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),L(null,"sfx_stnmov")),!0;case"Enter":case"NumpadEnter":case"Space":return o.action?(o.action(this),o.isToggle&&L(null,"sfx_pistol")):o.slider&&(o.slider.move(1),L(null,"sfx_stnmov")),!0;case"Escape":case"Backspace":return this.pop(),!0;default:{let i=r&&r.length===1?r.toLowerCase():t.startsWith("Key")&&t.length===4?t[3].toLowerCase():"";if(i>="a"&&i<="z")for(let s=1;s<=a.length;s++){let l=(this.itemOn+s)%a.length;if(a[l].alphaKey===i){l!==this.itemOn&&(this.itemOn=l,this.current.lastOn=l,L(null,"sfx_pstop"));break}}return!0}}}hitTest(t,r,n){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return null;let a=this.current,o=this.itemYs(a);for(let i=0;i<a.items.length;i++){let s=a.items[i],l=o[i];if(s.slider){let d=l+za,p=a.x,m=a.x+16+s.slider.width*8;if(r>=d-1&&r<d+za&&t>=p&&t<=m){let S;return t<a.x+8?S=s.slider.value()-1:t>=a.x+8+s.slider.width*8?S=s.slider.value()+1:S=cn(Math.floor((t-(a.x+8))/8),0,s.slider.width-1),{index:i,onSlider:!0,sliderNotch:S}}}let c=s.lump?n?.get(s.lump)?.width??140:160,f=a.x+c;if(s.indicator){let d=n?.get(s.indicator())?.width??40;f=Math.max(f,a.x+(s.indicatorX??120)+d)}if(s.slider&&(f=Math.max(f,a.x+16+s.slider.width*8)),r>=l-1&&r<l+za&&t>=a.x-16&&t<=f+8)return{index:i,onSlider:!1,sliderNotch:0}}return null}pointerMove(t,r,n){if(!this.active)return!1;let a=this.hitTest(t,r,n);return a&&a.index!==this.itemOn&&(this.itemOn=a.index,this.current.lastOn=a.index,L(null,"sfx_pstop")),!0}pointerDown(t,r,n,a){if(!this.active)return!1;if(this.modal){let s=this.modal;return(!s.needsInput||n===2)&&(this.modal=null,L(null,"sfx_swtchx"),s.prevMenuActive||this.close()),!0}if(this.current.readLump)return n===2?this.pop():n===0&&this.current.items[0].action?.(this),!0;if(n===2)return this.pop(),!0;if(n!==0)return!0;let o=this.hitTest(t,r,a);if(!o)return!0;this.itemOn=o.index,this.current.lastOn=o.index;let i=this.current.items[o.index];return o.onSlider&&i.slider?(i.slider.set(o.sliderNotch),L(null,"sfx_stnmov")):i.action&&i.action(this),!0}itemYs(t){let r=[],n=t.y;for(let a of t.items)a.gapBefore&&(n+=a.gapBefore),r.push(n),n+=za,a.slider&&(n+=za);return r}drawThermo(t,r,n,a,o){t.push({name:"M_THERML",x:r,y:n});for(let i=0;i<a;i++)t.push({name:"M_THERMM",x:r+8+i*8,y:n});t.push({name:"M_THERMR",x:r+8+a*8,y:n}),t.push({name:"M_THERMO",x:r+8+cn(o,0,a-1)*8,y:n})}drawSaveLoadBorder(t,r,n){t.push({name:"M_LSLEFT",x:r-8,y:n+7});for(let a=0;a<24;a++)t.push({name:"M_LSCNTR",x:r+a*8,y:n+7});t.push({name:"M_LSRGHT",x:r+192,y:n+7})}build(t){if(!this.active)return[];if(this.modal)return c8(this.modal.text,t);if(this.stack.length===0)return[];let r=this.current;if(r.readLump)return[{name:r.readLump,x:0,y:0}];let n=[];if(r.titles)for(let o of r.titles)n.push({name:o.lump,x:o.x,y:o.y});let a=this.itemYs(r);if(r.isSaveLoad){for(let o=0;o<Cn;o++)if(this.drawSaveLoadBorder(n,r.x,a[o]),t){let i=this.saveStrings[o];if(n.push(...nn(t,i,r.x,a[o])),this.saveStringEnter&&this.saveSlot===o){let s=r.x+gl(t,i);n.push(...nn(t,"_",s,a[o]))}}}else for(let o=0;o<r.items.length;o++){let i=r.items[o],s=i.label??i.text;if(i.lump?n.push({name:i.lump,x:r.x,y:a[o]}):s&&t&&n.push(...nn(t,s,r.x,a[o])),i.indicator&&n.push({name:i.indicator(),x:r.x+(i.indicatorX??120),y:a[o]}),i.textValue&&t&&n.push(...nn(t,i.textValue(),r.x+(i.textValueX??180),a[o])),i.slider){let l=a[o]+za;this.drawThermo(n,r.x,l,i.slider.width,i.slider.value()),i.slider.valueText&&t&&n.push(...nn(t,i.slider.valueText(),r.x+8+i.slider.width*8+10,l+3))}}return n.push({name:this.whichSkull?"M_SKULL2":"M_SKULL1",x:r.x+Qp,y:a[this.itemOn]-5}),n}};var u8=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter"]),p4="Walk by default; hold Shift to run (original DOOM)",f8="Run by default; hold Shift to walk";function m8(e){return!e.alwaysRun&&e.mouseSens===nr&&e.mouseMove===!0&&e.verticalLook===!1&&e.invertMouseY===!1&&e.autoAim===!0&&e.crosshair===!1}function h4(e,t,r){let n=r?.document??document,a=r?.window??window,o=n.querySelector("#controls-btn"),i=!1;if(!o){o=n.createElement("button"),o.type="button",o.id="controls-btn",o.className="c-controls",o.appendChild(n.createTextNode("Controls "));let z=n.createElement("span");z.className="ctrl-caret",z.setAttribute("aria-hidden","true"),z.textContent="\u25BE",o.appendChild(z);let pe=n.querySelector("#toolbar");if(pe){let ge=pe.querySelector("#help");ge?pe.insertBefore(o,ge):pe.appendChild(o)}else o.classList.add("ctrl-floating"),n.body.appendChild(o);i=!0}o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls","controls-panel");let s=n.querySelector("#controls-panel");s&&s.parentNode&&s.parentNode.removeChild(s);let l=n.createElement("div");l.id="controls-panel",l.className="ctrl-panel",l.setAttribute("role","dialog"),l.setAttribute("aria-label","Movement, mouse and aim controls"),l.hidden=!0;let c=n.createElement("div");c.className="ctrl-header";let f=n.createElement("span");f.className="ctrl-title",f.textContent="Controls";let d=n.createElement("div");d.className="ctrl-header-actions";let p=n.createElement("button");p.type="button",p.id="ctrl-reset",p.className="ctrl-btn",p.textContent="Reset";let m=n.createElement("button");m.type="button",m.id="ctrl-close",m.className="ctrl-btn ctrl-close",m.setAttribute("aria-label","Close controls"),m.textContent="\xD7",d.appendChild(p),d.appendChild(m),c.appendChild(f),c.appendChild(d),l.appendChild(c);let S=(z,pe,ge,ke)=>{let Ke=n.createElement("label");Ke.htmlFor=z,Ke.className=ke?`ctrl-row ${ke}`:"ctrl-row";let qe=n.createElement("span");qe.className="ctrl-row-text";let We=n.createElement("span");We.className="ctrl-row-title",We.textContent=pe;let yt=n.createElement("span");yt.id=`${z}-hint`,yt.className="ctrl-row-hint",yt.textContent=ge,qe.appendChild(We),qe.appendChild(yt);let Le=n.createElement("input");return Le.type="checkbox",Le.id=z,Le.className="ctrl-switch",Ke.appendChild(qe),Ke.appendChild(Le),{row:Ke,input:Le,hintEl:yt}},x=n.createElement("div");x.className="ctrl-section";let g=n.createElement("div");g.className="ctrl-section-title",g.textContent="Movement",x.appendChild(g);let u=S("ctrl-always-run","Always Run",p4);x.appendChild(u.row),l.appendChild(x);let h=n.createElement("div");h.className="ctrl-section";let _=n.createElement("div");_.className="ctrl-section-title",_.textContent="Mouse",h.appendChild(_);let v=n.createElement("div");v.className="ctrl-slider-block";let F=n.createElement("div");F.className="ctrl-slider-top";let H=n.createElement("label");H.htmlFor="ctrl-mouse-sens",H.className="ctrl-label",H.textContent="Mouse Sensitivity";let te=n.createElement("span");te.id="ctrl-mouse-sens-val",te.className="ctrl-value",te.textContent=Ul(nr),F.appendChild(H),F.appendChild(te);let O=n.createElement("input");O.type="range",O.id="ctrl-mouse-sens",O.className="ctrl-range",O.min=String(Ui),O.max=String(Gi),O.step="1";let y=n.createElement("div");y.className="ctrl-scale";for(let z of["0.1\xD7","1.0\xD7 (default)","10.0\xD7"]){let pe=n.createElement("span");pe.textContent=z,y.appendChild(pe)}v.appendChild(F),v.appendChild(O),v.appendChild(y),h.appendChild(v);let T=S("ctrl-mouse-move","Mouse Forward/Back","Push/pull mouse to walk forward & back (original DOOM)"),B=S("ctrl-vertical-look","Vertical Mouse Look","Look up & down with mouse (\xB175\xB0; disables mouse walk)"),E=S("ctrl-invert-y","Invert Mouse Y","Requires Vertical Mouse Look","ctrl-subrow");h.appendChild(T.row),h.appendChild(B.row),h.appendChild(E.row),l.appendChild(h);let Se=n.createElement("div");Se.className="ctrl-section";let C=n.createElement("div");C.className="ctrl-section-title",C.textContent="Aim & HUD",Se.appendChild(C);let U=S("ctrl-auto-aim","Auto-Aim","Vertical aim assist (off fires strictly along yaw/pitch)"),G=S("ctrl-crosshair","Visual Crosshair","Centered aiming reticle during first-person play");Se.appendChild(U.row),Se.appendChild(G.row),l.appendChild(Se),n.body.appendChild(l);let X=()=>{try{e.focus({preventScroll:!0})}catch{e.focus()}},Q=()=>{if(l.hidden)return;let z=Math.max(240,a.innerWidth||960),pe=Math.max(180,a.innerHeight||600),ge=o.getBoundingClientRect?.()??{left:z-110,right:z-12,top:6,bottom:34,width:98,height:28},ke=ge.width>0||ge.height>0||ge.bottom>0,Ke=Math.max(8,Math.round((ke?ge.bottom:36)+6)),qe=Math.max(120,Math.round(pe-Ke-8));l.style.top=`${Ke}px`,l.style.maxHeight=`${qe}px`;let We=l.getBoundingClientRect?.().width||0,yt=We>0?We:Math.min(340,z-16),De=(ke?(ge.left+ge.right)/2:z-60)>z/2?(ke?ge.right:z-12)-yt:ke?ge.left:12,Fe=Math.max(8,z-yt-8);De=Math.max(8,Math.min(Fe,Math.round(De))),l.style.left=`${De}px`},Ee=()=>{let z=t.getState();u.input.checked=z.alwaysRun,u.hintEl.textContent=z.alwaysRun?f8:p4,O.value=String(z.mouseSens),te.textContent=Ul(z.mouseSens),T.input.checked=z.mouseMove,B.input.checked=z.verticalLook,E.input.checked=z.invertMouseY,E.input.disabled=!z.verticalLook,E.row.classList.toggle("is-disabled",!z.verticalLook),E.hintEl.textContent=z.verticalLook?"Pull back to look up":"Requires Vertical Mouse Look",U.input.checked=z.autoAim,G.input.checked=z.crosshair;let pe=!m8(z);p.disabled=!pe,pe?o.dataset.custom="true":delete o.dataset.custom},M=()=>!l.hidden,N=()=>{if(n.pointerLockElement&&typeof n.exitPointerLock=="function")try{n.exitPointerLock()}catch{}Ee(),l.hidden=!1,o.setAttribute("aria-expanded","true"),o.classList.add("is-open"),Q()},k=(z=!1)=>{l.hidden||(l.hidden=!0),o.setAttribute("aria-expanded","false"),o.classList.remove("is-open");let pe=n.activeElement;pe&&(l.contains(pe)||pe===o)&&pe.blur?.(),z&&X()},j=z=>z.stopPropagation(),I=z=>{z.stopPropagation(),l.hidden?N():k(z.detail>0),z.detail>0&&(o.blur(),X())},K=z=>{z.stopPropagation(),k(!0)},oe=z=>{z.stopPropagation(),t.resetDefaults(),Ee(),z.detail>0&&(p.blur(),X())},Z=()=>{let z=jr(Number(O.value));t.setMouseSens(z),Ee()},D=()=>{O.blur(),X()},ee=!1,se=()=>{ee=!0},Ne=()=>{ee=!1},ue=(z,pe)=>{let{row:ge,input:ke}=z,Ke=()=>{pe(ke.checked),Ee(),ee&&(ee=!1,ke.blur(),X())},qe=We=>{We.stopPropagation(),(We.detail>0||ee)&&(ee=!1,ke.blur(),X())};return ge.addEventListener("pointerdown",se),ge.addEventListener("mousedown",se),ge.addEventListener("keydown",Ne),ke.addEventListener("change",Ke),ke.addEventListener("click",qe),()=>{ge.removeEventListener("pointerdown",se),ge.removeEventListener("mousedown",se),ge.removeEventListener("keydown",Ne),ke.removeEventListener("change",Ke),ke.removeEventListener("click",qe)}},Re=z=>{u8.has(z.code)&&z.stopPropagation()},Ge=z=>{if(l.hidden)return;let pe=z.target;pe&&(l.contains(pe)||o.contains(pe))||k(!1)},Xe=()=>{n.pointerLockElement===e&&!l.hidden&&k(!1)},nt=z=>{l.hidden||z.code==="Escape"&&(k(!0),z.preventDefault(),z.stopImmediatePropagation())},Ie=()=>{l.hidden||Q()};for(let z of["mousedown","pointerdown"])o.addEventListener(z,j),l.addEventListener(z,j);l.addEventListener("click",j),l.addEventListener("keydown",Re),o.addEventListener("click",I),m.addEventListener("click",K),p.addEventListener("click",oe),O.addEventListener("input",Z),O.addEventListener("change",Z),O.addEventListener("pointerup",D);let Te=[ue(u,z=>t.setAlwaysRun(z)),ue(T,z=>t.setMouseMove(z)),ue(B,z=>t.setVerticalLook(z)),ue(E,z=>t.setInvertMouseY(z)),ue(U,z=>t.setAutoAim(z)),ue(G,z=>t.setCrosshair(z))];return n.addEventListener("pointerdown",Ge),n.addEventListener("pointerlockchange",Xe),a.addEventListener("keydown",nt,!0),a.addEventListener("resize",Ie),Ee(),{button:o,panel:l,sync:Ee,open:N,close:k,isOpen:M,destroy:()=>{k(!1);for(let z of["mousedown","pointerdown"])o.removeEventListener(z,j),l.removeEventListener(z,j);l.removeEventListener("click",j),l.removeEventListener("keydown",Re),o.removeEventListener("click",I),m.removeEventListener("click",K),p.removeEventListener("click",oe),O.removeEventListener("input",Z),O.removeEventListener("change",Z),O.removeEventListener("pointerup",D);for(let z of Te)z();n.removeEventListener("pointerdown",Ge),n.removeEventListener("pointerlockchange",Xe),a.removeEventListener("keydown",nt,!0),a.removeEventListener("resize",Ie),l.parentNode&&l.parentNode.removeChild(l),i&&o.parentNode&&o.parentNode.removeChild(o)}}}var d8=8,hb=d8*4;var I0="__CROSSHAIR",S4=11,p8=8,h8=0,S8=112,g8=["....OOO....","....OGO....","....OGO....","....OOO....","OOOO...OOOO","OGGO.G.OGGO","OOOO...OOOO","....OOO....","....OGO....","....OGO....","....OOO...."];function g4(){let e=S4,t=S4,r=new Uint8Array(e*t*2);for(let n=0;n<t;n++){let a=g8[n];for(let o=0;o<e;o++){let i=a[o];if(i===".")continue;let s=(n*e+o)*2;r[s+0]=i==="G"?S8:h8,r[s+1]=255}}return{width:e,height:t,data:r,leftOffset:e/2,topOffset:t/2}}function x4(e,t=Fn/2,r=yn/2){let n=e>0&&Number.isFinite(e)?e:Fn/yn,a=p8,o=a*(Fn/yn/n);return{name:I0,x:t,y:r,w:o,h:a,sid:5}}function b4(e){return e.enabled&&e.mode==="play"&&!e.menuActive&&!e.automapActive&&!e.consoleOpen&&!e.freeCamActive&&!e.playerDead}var Cr=28.571428571428573,x8=250,b8=50,k0=class{accumulator=0;lastMs;wasFrozen=!1;constructor(t){this.lastMs=t}freeze(t){this.accumulator=0,this.wasFrozen=!0,t!==void 0&&(this.lastMs=t)}beginFrame(t,r){let n=Math.max(0,t-this.lastMs);this.lastMs=t;let a=Math.min(n,x8);return r?(this.accumulator=0,this.wasFrozen=!0):this.wasFrozen?(this.wasFrozen=!1,this.accumulator=Math.min(a,Cr)):this.accumulator+=a,a}hasTic(){return this.accumulator>=Cr}consumeTic(){this.accumulator-=Cr}drain(){this.accumulator=0}pendingMs(){return this.accumulator}},ms=class{clock;toolbarPaused=!1;userPaused=!1;pointerLocked=!1;programmaticUnlock=!1;pointerLockMenuOpenedAt=null;constructor(t){this.clock=new k0(t)}toggleToolbarPause(t){return this.setToolbarPause(!this.toolbarPaused,t),this.toolbarPaused}setToolbarPause(t,r){this.toolbarPaused!==t&&this.clock.freeze(r),this.toolbarPaused=t}isToolbarPaused(){return this.toolbarPaused}toggleUserPause(t,r,n){return t!=="play"||r?!1:(this.userPaused=!this.userPaused,this.clock.freeze(n),!0)}setUserPaused(t,r){this.userPaused!==t&&this.clock.freeze(r),this.userPaused=t}isUserPaused(){return this.userPaused}isPaused(t,r){return this.toolbarPaused||t==="play"&&(r||this.userPaused)}isSimFrozen(t){return this.isPaused(t.mode,t.menuActive)||t.melting||t.mode==="finale"||t.mode==="play"&&t.devFrozen}showPauseBanner(t,r){return t==="play"&&this.userPaused&&!r}onMenuActiveChange(t,r){return this.clock.freeze(r),t||(this.pointerLockMenuOpenedAt=null),{shouldExitPointerLock:t,shouldClearInput:t}}markProgrammaticUnlock(){this.programmaticUnlock=!0}isPointerLocked(){return this.pointerLocked}handlePointerLockChange(t,r,n){let a=this.pointerLocked,o=this.programmaticUnlock;if(this.pointerLocked=t,this.programmaticUnlock=!1,t)return r.menuActive||r.consoleOpen||r.mode!=="play"?(this.programmaticUnlock=!0,{shouldOpenMenu:!1,shouldExitPointerLock:!0,shouldClearInput:!1}):{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1};if(a){let i=!o&&r.mode==="play"&&!r.menuActive&&!r.consoleOpen;return i&&(this.pointerLockMenuOpenedAt=n),{shouldOpenMenu:i,shouldExitPointerLock:!1,shouldClearInput:!0}}return{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1}}shouldSuppressDuplicateEscape(t){if(this.pointerLockMenuOpenedAt===null)return!1;let r=t-this.pointerLockMenuOpenedAt;return this.pointerLockMenuOpenedAt=null,r>=0&&r<b8}};var _8={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6};function Yo(e){if(!e||typeof e!="object")return!1;let t=e,r=typeof t.tagName=="string"?t.tagName.toUpperCase():"";return!!(r==="INPUT"||r==="TEXTAREA"||r==="SELECT"||t.isContentEditable||typeof t.closest=="function"&&t.closest('[contenteditable=""], [contenteditable="true"]'))}function v8(e){return e.metaKey||e.repeat?null:e.code?_8[e.code]??null:e.key&&e.key>="1"&&e.key<="7"&&e.key.length===1?e.key.charCodeAt(0)-49:null}function v4(e,t){return Yo(e.target)||t.mode!=="play"||t.menuActive||t.consoleOpen||t.freeCamActive||t.playerDead?null:v8(e)}function y4(e){return!Number.isInteger(e)||e<0||e>6?0:m0|e<<d0}var D0=[25,50],ds=[24,40],_4=[640,1280,320],y8=6,Yn=D0[1];var Ss=200;var A4=new Set(["Space","Enter","ControlLeft","ControlRight","KeyE"]),T4=new Set(["Space","Enter","KeyE"]),P4=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),A8=new Set(["AltLeft","AltRight"]),T8=new Set(["AltLeft","AltRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"]),P8=new Set(["KeyW","KeyA","KeyS","KeyD","KeyE"]);function F0(e,t="keydown"){return e.metaKey?!1:t==="keyup"?A8.has(e.code):!!(T8.has(e.code)||!e.ctrlKey&&e.altKey&&P8.has(e.code))}function O0(e){return e==="MetaLeft"||e==="MetaRight"}function E4(e,t){if(e.length===1){let r=e.toLowerCase();if(/^[a-z0-9]$/.test(r))return r}return t.length===6&&t.startsWith("Digit")&&t[5]>="0"&&t[5]<="9"?t[5]:t.length===7&&t.startsWith("Numpad")&&t[6]>="0"&&t[6]<="9"?t[6]:null}function E8(e){return e.has("ShiftLeft")||e.has("ShiftRight")}function L8(e,t=!1){return E8(e)!==t?1:0}var ps=(e,t,r)=>e<t?t:e>r?r:e,hs=class{keys=new Set;mouseFire=!1;mouseUse=!1;mouseTurn=0;mouseRawX=0;turnHeld=0;alwaysRun=!1;keyDown(t){t&&this.keys.add(t)}keyUp(t){this.keys.delete(t)}isStrafeHeld(){return this.keys.has("AltLeft")||this.keys.has("AltRight")}setMouseButton(t,r){t===0&&(this.mouseFire=r),t===2&&(this.mouseUse=r)}addMouseTurn(t){this.mouseTurn+=t}addMouseMove(t){!Number.isFinite(t)||Math.abs(t)>Ss||(this.mouseRawX+=t)}setAlwaysRun(t){this.alwaysRun=t}speed(){return L8(this.keys,this.alwaysRun)}clearMouse(){this.mouseFire=!1,this.mouseUse=!1,this.mouseTurn=0,this.mouseRawX=0}clearHeld(){this.keys.clear(),this.clearMouse(),this.turnHeld=0}buildTicCmd(t,r=!1,n=8){if(t.forwardMove=0,t.sideMove=0,t.angleTurn=0,t.buttons=0,r){this.clearMouse(),this.turnHeld=0;return}let a=this.speed(),o=this.isStrafeHeld(),i=!o&&this.keys.has("ArrowLeft"),s=!o&&this.keys.has("ArrowRight");i||s?this.turnHeld++:this.turnHeld=0;let l=this.turnHeld<y8?2:a,c=0,f=0;if((this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(c+=D0[a]),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(c-=D0[a]),(this.keys.has("KeyD")||this.keys.has("Period"))&&(f+=ds[a]),(this.keys.has("KeyA")||this.keys.has("Comma"))&&(f-=ds[a]),o?(this.keys.has("ArrowRight")&&(f+=ds[a]),this.keys.has("ArrowLeft")&&(f-=ds[a])):(i&&(t.angleTurn+=_4[l]),s&&(t.angleTurn-=_4[l])),(this.keys.has("Space")||this.keys.has("KeyE")||this.mouseUse)&&(t.buttons|=f0),(this.keys.has("ControlLeft")||this.keys.has("ControlRight")||this.mouseFire)&&(t.buttons|=f3),o)f+=Math.round(this.mouseRawX*(n/4)),this.mouseTurn=0;else{let d=this.mouseTurn-this.mouseRawX*n,p=ps(Math.round(d),-32768,32767);t.angleTurn=ps(t.angleTurn+p,-32768,32767),this.mouseTurn=0}this.mouseRawX=0,t.forwardMove=ps(c,-Yn,Yn)||0,t.sideMove=ps(f,-Yn,Yn)||0}};var gs=[],M8=10;function L4(e,t,r){e.armorPoints=200,e.armorType=2;for(let n=0;n<re.wp_nochange;n++)(r.weaponAvailable?r.weaponAvailable(n):n<re.wp_supershotgun)&&(e.weaponOwned[n]=!0);for(let n=0;n<e.ammo.length;n++)e.ammo[n]=e.maxAmmo[n];if(t)for(let n=0;n<e.cards.length;n++)e.cards[n]=!0}function M4(e,t,r){if(!/^[a-z0-9]$/.test(e))return;for(gs.push(e);gs.length>M8;)gs.shift();let n=gs.join(""),a=s=>{t.message=s},o=t.mo;if(n.endsWith("iddt")){r.revealMap?.();return}let i=n.match(/idclev(\d)(\d)$/);if(i){r.warp&&r.warp(Number(i[1]),Number(i[2]))!==!1&&a("Changing Level...");return}if((r.skill?.()??Jn)!==Gt)if(n.endsWith("iddqd"))t.cheatGod=!t.cheatGod,t.cheatGod&&(t.health=100,o&&(o.health=100)),a(t.cheatGod?"GOD MODE ON":"GOD MODE OFF");else if(n.endsWith("idkfa"))L4(t,!0,r),a("ALL WEAPONS, AMMO AND KEYS");else if(n.endsWith("idfa"))L4(t,!1,r),a("ALL WEAPONS AND AMMO");else if(n.endsWith("idclip")||n.endsWith("idspispopd"))t.cheatNoClip=!t.cheatNoClip,o&&(t.cheatNoClip?o.flags|=R.MF_NOCLIP:o.flags&=~R.MF_NOCLIP),a(t.cheatNoClip?"NOCLIP ON":"NOCLIP OFF");else if(n.endsWith("idchoppers"))t.weaponOwned[re.wp_chainsaw]=!0,t.powers[0]=1,a("CHAINSAW");else if(n.endsWith("idmypos")){if(o){let s=Math.round((o.angle>>>0)/4294967296*360)%360;a(`X ${o.x>>16}  Y ${o.y>>16}  ANGLE ${s}`)}}else if(n.endsWith("idbehold"))a("inVuln, Str, Inviso, Rad, Allmap, or Lite-amp");else{let s;if(s=n.match(/idbehold([vsiral])$/)){let l="vsiral".indexOf(s[1]);t.powers[l]?(t.powers[l]=0,l===2&&o&&(o.flags&=~R.MF_SHADOW)):Rr(t,l),a("Power-up Toggled")}else if((s=n.match(/idmus(\d)(\d)$/))&&r.music){let l=r.music(`D_E${s[1]}M${s[2]}`);a(l===!1?"IMPOSSIBLE SELECTION":"MUSIC CHANGED")}}}var w8=32,C8=128,N8=256,un={WALL:[1,0,0],TELEPORT:[.608,0,0],FLOOR_DIFF:[.749,.482,.294],CEIL_DIFF:[1,1,0],TWO_SIDED:[.514,.514,.514],UNSEEN:[.435,.435,.435],GRID:[.31,.31,.31],THING:[.467,1,.435],PLAYER:[1,1,1],CROSSHAIR:[.514,.514,.514]},je=128/7,I8=[[[-je+je/8,0],[je,0]],[[je,0],[je-je/2,je/4]],[[je,0],[je-je/2,-je/4]],[[-je+je/8,0],[-je-je/8,je/4]],[[-je+je/8,0],[-je-je/8,-je/4]],[[-je+3*je/8,0],[-je+je/8,je/4]],[[-je+3*je/8,0],[-je+je/8,-je/4]]],xs=16,k8=[[[-.5,-.7],[1,0]],[[1,0],[-.5,.7]],[[-.5,.7],[-.5,-.7]]],D8={E1M1:"E1M1: Hangar",E1M2:"E1M2: Nuclear Plant",E1M3:"E1M3: Toxin Refinery",E1M4:"E1M4: Command Control",E1M5:"E1M5: Phobos Lab",E1M6:"E1M6: Central Processing",E1M7:"E1M7: Computer Station",E1M8:"E1M8: Phobos Anomaly",E1M9:"E1M9: Military Base",E2M1:"E2M1: Deimos Anomaly",E2M2:"E2M2: Containment Area",E2M3:"E2M3: Refinery",E2M4:"E2M4: Deimos Lab",E2M5:"E2M5: Command Center",E2M6:"E2M6: Halls of the Damned",E2M7:"E2M7: Spawning Vats",E2M8:"E2M8: Tower of Babel",E2M9:"E2M9: Fortress of Mystery",E3M1:"E3M1: Hell Keep",E3M2:"E3M2: Slough of Despair",E3M3:"E3M3: Pandemonium",E3M4:"E3M4: House of Pain",E3M5:"E3M5: Unholy Cathedral",E3M6:"E3M6: Mt. Erebus",E3M7:"E3M7: Limbo",E3M8:"E3M8: Dis",E3M9:"E3M9: Warrens",E4M1:"E4M1: Hell Beneath",E4M2:"E4M2: Perfect Hatred",E4M3:"E4M3: Sever The Wicked",E4M4:"E4M4: Unruly Evil",E4M5:"E4M5: They Will Repent",E4M6:"E4M6: Against Thee Wickedly",E4M7:"E4M7: And Hell Followed",E4M8:"E4M8: Unto The Cruel",E4M9:"E4M9: Fear"};function N4(e){return D8[e.toUpperCase()]??e}function G0(){let e=[];for(let t=0;t<10;t++)e.push(`AMMNUM${t}`);return e}var F8=1-168/200*2,bs=.0016,R4=1.025,w4=1.05,C4=.04,O8=16,U0=10,U8=1e-4;function G8(e,t,r){let n=r>=1,a=e.seen||(e.flags&N8)!==0;if(!n){if(e.flags&C8)return null;if(!a)return t?un.UNSEEN:null}let o=e.frontSector,i=e.backSector;return!i||!o?un.WALL:e.special===39?un.TELEPORT:e.flags&w8?un.WALL:i.floorHeight!==o.floorHeight?un.FLOOR_DIFF:i.ceilingHeight!==o.ceilingHeight?un.CEIL_DIFF:n?un.TWO_SIDED:null}var H8=1,I4=2,k4=4,D4=8;function _s(e,t,r,n,a,o){let i=0;return e<r?i|=H8:e>n&&(i|=I4),t<a?i|=k4:t>o&&(i|=D4),i}function B8(e,t,r,n,a,o,i,s){let l=_s(e,t,a,o,i,s),c=_s(r,n,a,o,i,s);for(let f=0;f<8;f++){if((l|c)===0)return[e,t,r,n];if((l&c)!==0)return null;let d=l!==0?l:c,p=0,m=0,S=r-e,x=n-t;d&D4?(p=x!==0?e+S*(s-t)/x:e,m=s):d&k4?(p=x!==0?e+S*(i-t)/x:e,m=i):d&I4?(m=S!==0?t+x*(o-e)/S:t,p=o):(m=S!==0?t+x*(a-e)/S:t,p=a),d===l?(e=p,t=m,l=_s(e,t,a,o,i,s)):(r=p,n=m,c=_s(r,n,a,o,i,s))}return null}function H0(e=1<<18){let t=new Float32Array(e/4),r=0,n=!1,a=!0,o=!1,i=!1,s=0,l=bs,c=bs,f=0,d=0,p=0,m=0,S=!1,x=!1,g=-1024,u=1024,h=-1024,_=1024,v=1.6,F=!0,H=Array.from({length:U0},()=>null),te=0,O=!1,y=!1,T=!1,B=!1,E=!1,Se=!1,C="",U=Z=>Z?F8:-1,G=Z=>1-U(Z),X=Z=>(U(Z)+1)*.5;function Q(){return G(F)/(2*O8)}function Ee(){let Z=Q();if(!x)return Math.min(U8,Z);let D=Math.max(1,u-g),ee=Math.max(1,_-h),se=1.9*v/D,Ne=.95*G(F)/ee;return Math.min(Z,Math.max(1e-5,Math.min(se,Ne)))}function M(Z){let D=Ee(),ee=Q();return Number.isFinite(Z)?Z<D?D:Z>ee?ee:Z:D}function N(){x&&(p<g?p=g:p>u&&(p=u),m<h?m=h:m>_&&(m=_))}function k(){T=B=E=Se=!1}function j(){O=y=!1,k()}function I(Z,D){if(Z===0&&D===0)return;i=!1;let ee=C4*v/l,se=C4/l;p+=Z*ee,m+=D*se,N()}function K(){n=!1,j()}function oe(){K(),H.fill(null),te=0,i=!1,x=!1,S=!1,l=bs,c=bs,s=0,r=0}return{get active(){return n},get followMode(){return a},get grid(){return o},get bigState(){return i},get reveal(){return s},get zoom(){return l},get minZoom(){return Ee()},get maxZoom(){return Q()},get centerX(){return p},get centerY(){return m},get marks(){return H},get data(){return t},get vertexCount(){return r},toggle(){n?K():n=!0},stop:K,resetLevel:oe,clearHeldKeys:j,cheatCycle(){return n?(s=(s+1)%3,!0):!1},consumeMessage(){let Z=C;return C="",Z},key(Z,D=!0,ee=!1){if(!D)return Z==="Equal"||Z==="NumpadAdd"?O=!1:Z==="Minus"||Z==="NumpadSubtract"?y=!1:Z==="ArrowLeft"?T=!1:Z==="ArrowRight"?B=!1:Z==="ArrowUp"?E=!1:Z==="ArrowDown"&&(Se=!1),!1;if(!n)return!1;if(Z==="Equal"||Z==="NumpadAdd")return!ee&&!O&&(O=!0,i=!1,l=M(l*w4)),!0;if(Z==="Minus"||Z==="NumpadSubtract")return!ee&&!y&&(y=!0,i=!1,l=M(l/w4)),!0;if(Z==="KeyF")return ee||(a=!a,a&&k(),C=a?"Follow Mode ON":"Follow Mode OFF"),!0;if(Z==="KeyG")return ee||(o=!o,C=o?"Grid ON":"Grid OFF"),!0;if(Z==="KeyM")return ee||(H[te]={x:p,y:m},C=`Marked Spot ${te}`,te=(te+1)%U0),!0;if(Z==="KeyC")return ee||(H.fill(null),te=0,C="All Marks Cleared"),!0;if(Z==="Digit0"||Z==="Numpad0")return ee||(i=!i,i?(c=l,f=p,d=m,l=Ee(),x&&(p=(g+u)*.5,m=(h+_)*.5)):(l=M(c),a||(p=f,m=d,N()))),!0;if(!a){if(Z==="ArrowLeft")return!ee&&!T&&(T=!0,I(-1,0)),!0;if(Z==="ArrowRight")return!ee&&!B&&(B=!0,I(1,0)),!0;if(Z==="ArrowUp")return!ee&&!E&&(E=!0,I(0,1)),!0;if(Z==="ArrowDown")return!ee&&!Se&&(Se=!0,I(0,-1)),!0}return!1},tick(){if(n&&(O&&!y?(i=!1,l=M(l*R4)):y&&!O&&(i=!1,l=M(l/R4)),!a)){let Z=(B?1:0)-(T?1:0),D=(E?1:0)-(Se?1:0);(Z!==0||D!==0)&&I(Z,D)}},prepare(Z,D,ee,se,Ne,ue=!0,Re=0,Ge=0){if(v=se>0?se:1,F=ue,!x&&Z.length>0){let Le=1/0,De=-1/0,Fe=1/0,Ae=-1/0;for(let Me of Z){let Ve=Me.v1x/65536,Yt=Me.v1y/65536,ce=Me.v2x/65536,gt=Me.v2y/65536;Ve<Le&&(Le=Ve),Ve>De&&(De=Ve),ce<Le&&(Le=ce),ce>De&&(De=ce),Yt<Fe&&(Fe=Yt),Yt>Ae&&(Ae=Yt),gt<Fe&&(Fe=gt),gt>Ae&&(Ae=gt)}Number.isFinite(Le)&&(g=Le,u=De,h=Fe,_=Ae,x=!0)}l=i?Ee():M(l);let Xe=D.x/65536,nt=D.y/65536;i&&x?(p=(g+u)*.5,m=(h+_)*.5):a||!S?(p=Xe,m=nt,S=!0):N();let Ie=U(ue),Te=1,rt=X(ue),z=l/v,pe=l,ge=0,ke=(Le,De,Fe,Ae,Me)=>{if(ge+10>t.length)return;let Ve=B8(Le,De,Fe,Ae,-1,1,Ie,Te);Ve&&(t[ge]=Ve[0],t[ge+1]=Ve[1],t[ge+2]=Me[0],t[ge+3]=Me[1],t[ge+4]=Me[2],t[ge+5]=Ve[2],t[ge+6]=Ve[3],t[ge+7]=Me[0],t[ge+8]=Me[1],t[ge+9]=Me[2],ge+=10)},Ke=(Le,De,Fe,Ae,Me)=>{ke((Le-p)*z,(De-m)*pe+rt,(Fe-p)*z,(Ae-m)*pe+rt,Me)};if(o){let Le=p-1/z,De=p+1/z,Fe=m+(Ie-rt)/pe,Ae=m+(Te-rt)/pe,Me=128;for(;(De-Le)/Me>200||(Ae-Fe)/Me>200;)Me*=2;let Ve=Re+Math.ceil((Le-Re)/Me)*Me;for(let ce=Ve;ce<=De;ce+=Me)Ke(ce,Fe,ce,Ae,un.GRID);let Yt=Ge+Math.ceil((Fe-Ge)/Me)*Me;for(let ce=Yt;ce<=Ae;ce+=Me)Ke(Le,ce,De,ce,un.GRID)}for(let Le of Z){let De=G8(Le,Ne,s);De&&Ke(Le.v1x/65536,Le.v1y/65536,Le.v2x/65536,Le.v2y/65536,De)}if(s>=2)for(let Le of ee){if(Le.player||Le.type===W.MT_TELEPORTMAN||Le.state===Oe.S_NULL)continue;let De=(Le.angle>>>0)/4294967296*Math.PI*2,Fe=Math.cos(De),Ae=Math.sin(De),Me=Le.x/65536,Ve=Le.y/65536;for(let[[Yt,ce],[gt,xt]]of k8)Ke(Me+(Yt*Fe-ce*Ae)*xs,Ve+(Yt*Ae+ce*Fe)*xs,Me+(gt*Fe-xt*Ae)*xs,Ve+(gt*Ae+xt*Fe)*xs,un.THING)}if(!a){let De=.025/v;ke(-De,rt,De,rt,un.CROSSHAIR),ke(0,rt-.025,0,rt+.025,un.CROSSHAIR)}let qe=(D.angle>>>0)/4294967296*Math.PI*2,We=Math.cos(qe),yt=Math.sin(qe);for(let[[Le,De],[Fe,Ae]]of I8)Ke(Xe+(Le*We-De*yt),nt+(Le*yt+De*We),Xe+(Fe*We-Ae*yt),nt+(Fe*yt+Ae*We),un.PLAYER);return r=ge/5,ge},hudQuads(Z,D,ee=!0){if(!n)return[];let se=[],Ne=ee?168:200,ue=X(ee),Re=l/v,Ge=l;for(let Ie=0;Ie<U0;Ie++){let Te=H[Ie];if(!Te)continue;let rt=(Te.x-p)*Re,z=(Te.y-m)*Ge+ue,pe=(rt+1)*160,ge=(1-z)*100;pe>=2&&pe<=316&&ge>=2&&ge<=Ne-6&&se.push({name:`AMMNUM${Ie}`,x:Math.round(pe-2),y:Math.round(ge-2)})}let Xe=Z.get("STCFN065")?.height??7,nt=(ee?167:199)-Xe;return se.push(...nn(Z,N4(D),0,nt)),se}}}var F4=160,O4=Math.PI*.6,U4=2400<<16;function G4(e){let t=e.x,r=e.y,n=(e.angle>>>0)/4294967296*Math.PI*2-O4/2;for(let a=0;a<F4;a++){let o=n+O4*(a/(F4-1)),i=t+Math.cos(o)*U4|0,s=r+Math.sin(o)*U4|0;Un(t,r,i,s,Pn|vl,l=>{let c=l.line;if(!c)return!0;if(!c.backSector||!c.frontSector)return Ht(t,r,c)===1||c.frontSector&&c.frontSector.ceilingHeight<=c.frontSector.floorHeight?!0:(c.seen=!0,!1);c.seen=!0;let f=Math.min(c.frontSector.ceilingHeight,c.backSector.ceilingHeight),d=Math.max(c.frontSector.floorHeight,c.backSector.floorHeight);return f>d})}}var W8=new Set(["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ShiftLeft","ShiftRight"]);function H4(){let e=[0,0,0],t=0,r=0,n=new Set,a={active:!1,toggle(o,i){a.active=!a.active,n.clear(),a.active&&(e[0]=o[0],e[1]=o[1],e[2]=o[2],t=i,r=0)},key(o,i){return!a.active||!W8.has(o)?!1:(i?n.add(o):n.delete(o),!0)},clearKeys(){n.clear()},mouse(o,i){if(!a.active)return;t-=o*.002,r-=i*.002;let s=Math.PI/2-.01;r=Math.max(-s,Math.min(s,r))},update(o){if(!a.active)return;let s=(n.has("ShiftLeft")||n.has("ShiftRight")?900:400)*o,l=Math.cos(t),c=Math.sin(t),f=0,d=0,p=0;n.has("KeyW")&&(f+=1),n.has("KeyS")&&(f-=1),n.has("KeyD")&&(d+=1),n.has("KeyA")&&(d-=1),n.has("KeyE")&&(p+=1),n.has("KeyQ")&&(p-=1),e[0]+=(l*f+c*d)*s,e[2]+=(-c*f+l*d)*s,e[1]+=p*s},view(){let o=Math.cos(r),i=Math.sin(r),s=Math.cos(t)*o,l=i,c=-Math.sin(t)*o;return{eye:[e[0],e[1],e[2]],target:[e[0]+s,e[1]+l,e[2]+c]}}};return a}function B4(e,t){let r=e.lump(t);if(r.length<14)throw new Error(`${t}: too short to be a demo`);let n=r[0];if(n<104||n>109)throw new Error(`${t}: demo version ${n} unsupported (want 104-109)`);let a={name:t,version:n,skill:r[1],episode:r[2],map:r[3],deathmatch:r[4]!==0,respawnParm:r[5]!==0,fastParm:r[6]!==0,noMonsters:r[7]!==0,consolePlayer:r[8],playerInGame:[r[9]!==0,r[10]!==0,r[11]!==0,r[12]!==0],cmds:[]},o=13;for(;o<r.length&&r[o]!==128;){if(o+4>r.length)throw new Error(`${t}: truncated ticcmd at ${o}`);a.cmds.push({forwardMove:r[o]<<24>>24,sideMove:r[o+1]<<24>>24,angleTurn:r[o+2]<<8,buttons:r[o+3]}),o+=4}if(o>=r.length)throw new Error(`${t}: no DEMOMARKER \u2014 truncated`);return a}var ve="none",fn="custom",vs="webgpu-doom:filter-config:v1";var W4=[{id:"world",label:"World Surfaces"},{id:"entities",label:"Entities"},{id:"overlay",label:"Overlay"}],Vt=[{id:"walls",index:0,bit:1,label:"Walls",group:"world"},{id:"floors",index:1,bit:2,label:"Floors & Ceilings",group:"world"},{id:"liquids",index:2,bit:4,label:"Liquids / Water",group:"world"},{id:"sky",index:3,bit:8,label:"Sky",group:"world"},{id:"monsters",index:4,bit:16,label:"Monsters",group:"entities"},{id:"items",index:5,bit:32,label:"Items & Pickups",group:"entities"},{id:"props",index:6,bit:64,label:"Props & Effects",group:"entities"},{id:"weapons",index:7,bit:128,label:"Weapons",group:"overlay"},{id:"hud",index:8,bit:256,label:"HUD",group:"overlay"}],Z8=(1<<Vt.length)-1,z8=384,V8=new Map(Vt.map(e=>[e.id,e]));function Z4(e){return V8.has(e)}function Nr(){return{screen:ve,objects:{walls:ve,floors:ve,liquids:ve,sky:ve,monsters:ve,items:ve,props:ve,weapons:ve,hud:ve}}}function Ko(e){return{screen:e.screen,objects:{...e.objects}}}function jo(e){return e.name!==ve&&e.scope==="screen"}function z4(e){return e.name!==ve&&e.scope!=="screen"}function V4(e){return e.filter(t=>!t.hidden&&(t.name===ve||jo(t)))}function Y4(e){return e.filter(t=>!t.hidden&&(t.name===ve||z4(t)))}function sa(e){let t=new Map;for(let r of e)t.set(r.name,r);return t}function B0(e,t){if(e===ve)return!0;let r=t.get(e);return!!r&&jo(r)}function ys(e,t){if(e===ve)return!0;let r=t.get(e);return!!r&&z4(r)}function W0(e,t){let r=Nr();if(!e||typeof e!="object")return r;let n=sa(t);typeof e.screen=="string"&&B0(e.screen,n)&&(r.screen=e.screen);let a=e.objects;if(a&&typeof a=="object")for(let o of Vt){if(!Object.prototype.hasOwnProperty.call(a,o.id))continue;let i=a[o.id];typeof i=="string"&&ys(i,n)&&(r.objects[o.id]=i)}return r}function K4(e,t,r){let n=Ko(e),a=sa(r);return B0(t,a)&&(n.screen=t),n}function j4(e,t,r,n){let a=Ko(e),o=sa(n);return Z4(t)&&ys(r,o)&&(a.objects[t]=r),a}function Z0(e,t,r){let n=Ko(e),a=sa(r);if(!ys(t,a))return n;let o=a.get(t),i=t===ve?!0:o?.defaultOnOverlay!==!1;for(let s of Vt)n.objects[s.id]=!i&&s.group==="overlay"?ve:t;return n}function z0(e,t){let r=Nr(),a=sa(t).get(e);return!a||a.name===ve?r:jo(a)?{...r,screen:a.name}:Z0(r,a.name,t)}function V0(e,t){let r=e.objects[Vt[0].id];if(Vt.every(o=>e.objects[o.id]===r))return r;let n=sa(t),a=e.objects.walls;if(a!==ve){let o=n.get(a);if(o&&o.defaultOnOverlay===!1&&Vt.every(s=>s.group==="overlay"?e.objects[s.id]===ve:e.objects[s.id]===a))return a}return fn}function Y0(e){let t=0;for(let r of Vt)e.objects[r.id]!==ve&&t++;return t}function Y8(e){return Y0(e)+(e.screen!==ve?1:0)}function K0(e){return Y8(e)>0}function Va(e,t){if(t&&t!==ve&&(e.screen===t||Vt.some(r=>e.objects[r.id]===t)))return t;for(let r of Vt)if(e.objects[r.id]!==ve)return e.objects[r.id];return e.screen!==ve?e.screen:ve}function X4(e){let t=new URLSearchParams(e);return t.has("pp")||t.has("screen")||t.has("obj")}function q4(e,t){let r=new URLSearchParams(e),n=sa(t),a=Nr(),o=r.get("pp");o&&n.has(o)&&(a=z0(o,t));let i=r.get("screen");i!==null&&B0(i,n)&&(a.screen=i);let s=r.get("obj");if(s)for(let l of s.split(",")){let c=l.indexOf(":");if(c<=0)continue;let f=l.slice(0,c).trim(),d=l.slice(c+1).trim();Z4(f)&&ys(d,n)&&(a.objects[f]=d)}return a}function $4(e,t,r){e.delete("pp"),e.delete("screen"),e.delete("obj");let n=V0(t,r),a=t.screen!==ve;if(!a&&n===ve)return e;if(a&&n===ve)return e.set("pp",t.screen),e;if(!a&&n!==fn)return e.set("pp",n),e;a&&e.set("screen",t.screen);let o=[];for(let i of Vt){let s=t.objects[i.id];s!==ve&&o.push(`${i.id}:${s}`)}return o.length&&e.set("obj",o.join(",")),e}function Q4(e){return JSON.stringify({v:1,screen:e.screen,objects:e.objects})}function J4(e,t){if(!e||typeof e!="string")return null;try{let r=JSON.parse(e);return!r||typeof r!="object"||Array.isArray(r)?null:W0(r,t)}catch{return null}}function As(e,t=null){if(t?.kind==="all")return[{effect:fn,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}];let r=new Map,n=0;for(let c of Vt){let f=e.objects[c.id];t?.kind==="surface"&&f===t.replaceEffect&&(f=fn),f===ve?n|=c.bit:r.set(f,(r.get(f)??0)|c.bit)}let a=t?.kind==="screen"?fn:e.screen,o=a!==ve,i=[...r.entries()];if(i.length===0)return[{effect:o?a:ve,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}];let s=o?"scratch":"output",l=[];if(i.length===1&&i[0][1]===Z8){let[c]=i[0];l.push({effect:c,source:"scene",target:s,loadOp:"clear",categoryMask:4294967295,flags:1})}else{let c=!1;n!==0&&(l.push({effect:ve,source:"scene",target:s,loadOp:"clear",categoryMask:4294967295,flags:0}),c=!0);for(let[f,d]of i){let p=(d&z8)!==0?1:0;l.push({effect:f,source:"scene",target:s,loadOp:c?"load":"clear",categoryMask:d,flags:p}),c=!0}}return o&&l.push({effect:a,source:"scratch",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}),l}var X0=!1,Ps="webgpu-doom:water-pbr:v1",j0="waterPbr",Ya="__water_pbr__";function K8(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="1"||t==="true"||t==="on"?!0:t==="0"||t==="false"||t==="off"?!1:null}function q0(e){let t=new URLSearchParams(e);return K8(t.get(j0))}function e5(e,t){return t?e.set(j0,"1"):e.delete(j0),e}function t5(e){return JSON.stringify({v:1,enabled:!!e})}function j8(e){if(!e||typeof e!="string")return null;try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return null;let r=t.enabled;return typeof r=="boolean"?r:null}catch{return null}}function n5(e,t){let r=q0(e);if(r!==null)return r;let n=j8(t);return n!==null?n:X0}function r5(e,t,r){return t?!0:e&&!t?!1:r}function $0(e,t,r){let n=r?1:0;if(!r||t?.kind==="all"||e.objects.liquids!==ve)return As(e,t).map(i=>({...i,waterPbrUniform:n}));if(Object.values(e.objects).every(i=>i===ve)){let i=As(e,t);return i.length===1&&i[0].effect===ve?[{effect:Ya,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0,waterPbrUniform:1}]:[{effect:Ya,source:"scene",target:"scratch",loadOp:"clear",categoryMask:4294967295,flags:0,waterPbrUniform:1},{...i[0],source:"scratch",target:"output",waterPbrUniform:1}]}let o={...e,objects:{...e.objects,liquids:Ya}};return As(o,t).map(i=>({...i,waterPbrUniform:1}))}var Q0=`
// iChannel1:
//   faces:
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-px.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-nx.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-py.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-ny.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-pz.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-nz.png

const SUN = vec3f(0.458, 0.814, 0.356);        // pre-normalized key light, world space
const ABSORB = vec3f(3.4, 0.95, 4.2);          // Beer-Lambert sigma: green survives
const BODY = vec3f(0.020, 0.055, 0.016);       // deep colour where nothing scatters back
const SCATTER = vec3f(0.42, 0.95, 0.24);       // what comes back out \u2014 yellow-green, not neon

fn env(dir: vec3f) -> vec3f { return textureSampleLevel(iChannel1, iChannelSampler, dir, 0.0).rgb; }

// The built-in value noise decorrelates within ~12 of its 1024 texels, so one
// tile of it holds ~85 independent blobs. Callers therefore give a SCALE in map
// units \u2014 the distance over which the field should decorrelate \u2014 and this
// converts. Passing a raw frequency instead is how the first version of this
// shader ended up asking for 0.5-unit features: sub-pixel white noise, which
// differentiated into per-pixel normals and sprayed the pool with sparkle.
//
// vel is a world-space drift in map units per second, so a layer's speed does
// not silently change when its scale is retuned.
//
// The lod is explicit for two reasons: implicit derivatives are illegal in the
// non-uniform control flow of the slime branch, and bias lets the deeper layers
// be blurred further, which is what scattering physically does to what is below.
const NOISE_TEXELS = 12.0;
fn nz(world: vec2f, scale: f32, vel: vec2f, t: f32, fp: f32, bias: f32) -> f32 {
  let uv = (world + vel * t) / (scale * 1024.0 / NOISE_TEXELS);
  let texelsPerPixel = fp / scale * NOISE_TEXELS;
  let lod = clamp(log2(max(texelsPerPixel, 1.0)) + bias, 0.0, 8.0);
  return textureSampleLevel(iChannels, iChannelsSampler, uv, iNoiseValue, lod).r;
}

// The big rolling swell. Refraction bends through this alone, not the whole
// skin: a ray built from the finest octave jitters the layer sample points by
// world units between neighbouring pixels, which reads as sparkle, not depth.
fn swell(p: vec2f, t: f32, fp: f32) -> f32 {
  return nz(p, 70.0, vec2f(3.0, 1.7), t, fp, 0.0);
}

// Surface height: three octaves drifting against each other, so the crests
// never settle into a visibly tiling pattern. Slow \u2014 this is a viscous liquid,
// and at water speed it reads as a rippling green carpet.
fn skin(p: vec2f, t: f32, fp: f32) -> f32 {
  return swell(p, t, fp) * 0.55
       + nz(p, 24.0, vec2f(-2.2,  2.8), t, fp, 0.0) * 0.30
       + nz(p,  8.0, vec2f( 1.4, -1.9), t, fp, 0.0) * 0.15;
}

fn slime(P: vec3f, viewDir: vec3f, fp: f32) -> vec3f {
  let t = U.iTime;

  // Surface normal differentiated from the skin height field (reusing the swell
  // octave so the center tap is only evaluated once per liquid pixel).
  let e = max(2.0, fp * 1.6);                   // map units between gradient taps
  let s  = swell(P.xz, t, fp);
  let h  = s * 0.55
         + nz(P.xz, 24.0, vec2f(-2.2,  2.8), t, fp, 0.0) * 0.30
         + nz(P.xz,  8.0, vec2f( 1.4, -1.9), t, fp, 0.0) * 0.15;
  let gx = (h - skin(P.xz + vec2f(e, 0.0), t, fp)) / e;
  let gz = (h - skin(P.xz + vec2f(0.0, e), t, fp)) / e;
  let RELIEF = 11.0;                            // gentle: thick liquid, not choppy water
  let N = normalize(vec3f(gx * RELIEF, 1.0, gz * RELIEF));

  // --- layers under the surface --------------------------------------------
  // Offset along the refracted ray (water-ish IOR) so the deeper a layer sits,
  // the more it slides as you move \u2014 real parallax, not a scrolling overlay.
  let eL = max(6.0, fp * 3.0);
  let sgx = (s - swell(P.xz + vec2f(eL, 0.0), t, fp)) / eL;
  let sgz = (s - swell(P.xz + vec2f(0.0, eL), t, fp)) / eL;
  let Nlo = normalize(vec3f(sgx * RELIEF, 1.0, sgz * RELIEF));

  let R = refract(viewDir, Nlo, 1.0 / 1.33);
  let murk = nz(P.xz + R.xz * 12.0, 120.0, vec2f( 1.1, -0.9), t, fp, 0.5);
  let body = nz(P.xz + R.xz * 30.0, 300.0, vec2f(-0.5,  0.4), t, fp, 1.0);

  // How much liquid the light has to cross before it comes back out. Biased
  // deep: most of a nukage pool is opaque, and the glow is what leaks through
  // the THIN patches. Reverse that and it turns into a uniform neon slab.
  let thick = 0.30 + 1.70 * (body * 0.62 + murk * 0.38);
  let trans = exp(-ABSORB * thick * 1.5);

  // --- subsurface scattering -----------------------------------------------
  // Wrap diffuse for the soft bleed around the terminator, plus a forward lobe
  // that lights up when you look into the light through the liquid.
  let wrap = clamp(dot(N, SUN) * 0.5 + 0.5, 0.0, 1.0);
  let fwd0 = clamp(dot(viewDir, -SUN) * 0.5 + 0.5, 0.0, 1.0);
  let fwd2 = fwd0 * fwd0;
  let fwd  = fwd2 * fwd2;
  var col = BODY + trans * (wrap * 0.60 + fwd * 0.80) * SCATTER;

  // Particulate caught in the upper layer, lit through the liquid above it.
  col += vec3f(0.06, 0.15, 0.035) * murk * trans.g;

  // --- surface: specular + Fresnel reflection of the same cubemap -----------
  // A real slick is glossy even head-on, so there is a floor under the Fresnel
  // term \u2014 without it the pool only shines at grazing angles and reads matte.
  let H = normalize(SUN - viewDir);
  let ndh = max(dot(N, H), 0.0);
  let ndh2 = ndh * ndh; let ndh4 = ndh2 * ndh2; let ndh8 = ndh4 * ndh4; let ndh16 = ndh8 * ndh8;
  let spec = ndh16 * ndh16 * ndh8 * ndh4 * ndh; // exact pow(ndh, 45)
  let mf = 1.0 - max(dot(N, -viewDir), 0.0);
  let mf2 = mf * mf;
  let fres = mf2 * mf2 * mf;
  col = mix(col, env(reflect(viewDir, N)), clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3f(0.75, 0.95, 0.70) * spec;
  return col;
}
`,J0=`
// iChannel1:
//   faces:
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-px.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-nx.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-py.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-ny.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-pz.png
//     - texture/Cloudy Skyboxes/Cubemap_Sky_22-512x512-nz.png

const vec3 SUN = vec3(0.458, 0.814, 0.356);
const vec3 ABSORB = vec3(3.4, 0.95, 4.2);
const vec3 BODY = vec3(0.020, 0.055, 0.016);
const vec3 SCATTER = vec3(0.42, 0.95, 0.24);
const float NOISE_TEXELS = 12.0;
const float RELIEF = 11.0;

vec3 env(vec3 dir) { return textureLod(iChannel1, dir, 0.0).rgb; }

// scale is a decorrelation distance in MAP UNITS, vel a drift in units/sec \u2014
// see the WGSL half for why this is not parameterised by raw frequency.
float nz(vec2 world, float scale, vec2 vel, float t, float fp, float bias) {
  vec2 uv = (world + vel * t) / (scale * 1024.0 / NOISE_TEXELS);
  float lod = clamp(log2(max(fp / scale * NOISE_TEXELS, 1.0)) + bias, 0.0, 8.0);
  return textureLod(iChannels, vec3(uv, float(iNoiseValue)), lod).r;
}

float swell(vec2 p, float t, float fp) {
  return nz(p, 70.0, vec2(3.0, 1.7), t, fp, 0.0);
}

float skin(vec2 p, float t, float fp) {
  return swell(p, t, fp) * 0.55
       + nz(p, 24.0, vec2(-2.2,  2.8), t, fp, 0.0) * 0.30
       + nz(p,  8.0, vec2( 1.4, -1.9), t, fp, 0.0) * 0.15;
}

vec3 slime(vec3 P, vec3 viewDir, float fp) {
  float t = iTime;

  float e = max(2.0, fp * 1.6);
  float s  = swell(P.xz, t, fp);
  float h  = s * 0.55
           + nz(P.xz, 24.0, vec2(-2.2,  2.8), t, fp, 0.0) * 0.30
           + nz(P.xz,  8.0, vec2( 1.4, -1.9), t, fp, 0.0) * 0.15;
  float gx = (h - skin(P.xz + vec2(e, 0.0), t, fp)) / e;
  float gz = (h - skin(P.xz + vec2(0.0, e), t, fp)) / e;
  vec3 N = normalize(vec3(gx * RELIEF, 1.0, gz * RELIEF));

  float eL = max(6.0, fp * 3.0);
  float sgx = (s - swell(P.xz + vec2(eL, 0.0), t, fp)) / eL;
  float sgz = (s - swell(P.xz + vec2(0.0, eL), t, fp)) / eL;
  vec3 Nlo = normalize(vec3(sgx * RELIEF, 1.0, sgz * RELIEF));

  vec3 R = refract(viewDir, Nlo, 1.0 / 1.33);
  float murk = nz(P.xz + R.xz * 12.0, 120.0, vec2( 1.1, -0.9), t, fp, 0.5);
  float body = nz(P.xz + R.xz * 30.0, 300.0, vec2(-0.5,  0.4), t, fp, 1.0);

  float thick = 0.30 + 1.70 * (body * 0.62 + murk * 0.38);
  vec3 trans = exp(-ABSORB * thick * 1.5);

  float wrap = clamp(dot(N, SUN) * 0.5 + 0.5, 0.0, 1.0);
  float fwd0 = clamp(dot(viewDir, -SUN) * 0.5 + 0.5, 0.0, 1.0);
  float fwd2 = fwd0 * fwd0;
  float fwd  = fwd2 * fwd2;
  vec3 col = BODY + trans * (wrap * 0.60 + fwd * 0.80) * SCATTER;

  col += vec3(0.06, 0.15, 0.035) * murk * trans.g;

  vec3 H = normalize(SUN - viewDir);
  float ndh = max(dot(N, H), 0.0);
  float ndh2 = ndh * ndh; float ndh4 = ndh2 * ndh2; float ndh8 = ndh4 * ndh4; float ndh16 = ndh8 * ndh8;
  float spec = ndh16 * ndh16 * ndh8 * ndh4 * ndh;
  float mf = 1.0 - max(dot(N, -viewDir), 0.0);
  float mf2 = mf * mf;
  float fres = mf2 * mf2 * mf;
  col = mix(col, env(reflect(viewDir, N)), clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3(0.75, 0.95, 0.70) * spec;
  return col;
}
`,a5={name:Ya,wgsl:`${Q0}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  // Early-out BEFORE reading RGBA16F depth (iDepth0) on the ~95-100% of
  // non-liquid pixels (iSurfaceIsLiquid already excludes sky, HUD & weapons).
  if (iWaterPbrEnabled() && iSurfaceIsLiquid(uv)) {
    let d = iDepth0(uv);
    if (d >= 1.0) {
      let P = iWorldPos(uv);
      let viewDir = normalize(P - U.iCamPos);
      let fp = d * (2.0 * U.iTanHalfFovY / U.iResolution.y);
      return vec4f(slime(P, viewDir, fp), 1.0);
    }
  }
  return iColor0(uv);
}`,glsl:`${J0}
void mainImage(out vec4 fragColor, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  if (iWaterPbrEnabled() && iSurfaceIsLiquid(uv)) {
    float d = iDepth0(uv);
    if (d >= 1.0) {
      vec3 P = iWorldPos(uv);
      vec3 viewDir = normalize(P - iCamPos);
      float fp = d * (2.0 * iTanHalfFovY / iResolution.y);
      fragColor = vec4(slime(P, viewDir, fp), 1.0);
      return;
    }
  }
  fragColor = iColor0(uv);
}`};var Ka="retro",ec="retro-upscale",X8="retro-pbr",q8="retro-upscaled-pbr",o5={id:Ka,label:"Retro",description:"Original indexed 1993 DOOM WAD textures and classic palette shading",order:0,textures:{mode:"wad",scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},$8={id:ec,label:"Retro Upscale",description:"4x AI-upscaled WebP textures across all 901 WAD assets with classic shading",order:10,textures:{mode:"upscaled",manifestUrl:mi,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},Q8={id:X8,label:"Retro PBR",description:"Original DOOM textures with 1x normal/ORM/emissive maps and realtime Cook-Torrance PBR",order:20,textures:{mode:"wad",scale:1},materials:{mode:"pbr",manifestUrl:uo,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},J8={id:q8,label:"Retro Upscaled PBR",description:"4x AI-upscaled textures with high-res normal/ORM/emissive maps and realtime PBR lighting",order:30,textures:{mode:"upscaled",manifestUrl:mi,scale:4},materials:{mode:"pbr",manifestUrl:Pc,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},eh=[o5,$8,Q8,J8],th=/^[a-z0-9][a-z0-9_-]*$/,tc=class{entries=new Map;listeners=new Set;nextSeq=0;constructor(t=[]){for(let r of t)this.register(r)}register(t){if(!t||typeof t.id!="string"||!th.test(t.id))throw new Error(`Invalid render pack id: ${JSON.stringify(t?.id)}`);if(typeof t.label!="string"||!t.label.trim())throw new Error(`Render pack "${t.id}" must provide a non-empty label`);let r=this.entries.get(t.id);this.entries.set(t.id,{pack:t,seq:r?r.seq:this.nextSeq++}),this.emit()}unregister(t){let r=this.entries.delete(t);return r&&this.emit(),r}get(t){return this.entries.get(t)?.pack}has(t){return this.entries.has(t)}find(t){let r=t.trim().toLowerCase();if(!r)return;let n=this.entries.get(r);if(n)return n.pack;for(let{pack:a}of this.entries.values())if(a.label.trim().toLowerCase()===r)return a}list(t){let r=t?.includeHidden??!1;return[...this.entries.values()].filter(({pack:n})=>r||!n.hidden).sort((n,a)=>(n.pack.order??100)-(a.pack.order??100)||n.seq-a.seq).map(({pack:n})=>n)}resolveInitialPackId(t,r=Ka){let n=new URLSearchParams(t),a=n.get("pack");if(a!==null){let i=this.find(a);if(i)return i.id}let o=n.get("hd")??n.get("upscaled");if(o!==null&&this.has(ec)){let i=o.trim().toLowerCase();if(i===""||i==="1"||i==="true"||i==="on")return ec}return this.has(r)?r:this.list({includeHidden:!0})[0]?.id??r}onChange(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(){let t=this.list({includeHidden:!0});for(let r of this.listeners)r(t)}};function nh(){return new tc(eh)}var Es=nh();function i5(e,t=Es){let r=t.get(Ka)??t.list({includeHidden:!0})[0]??o5,n=null,a="ready",o=null,i=0,s=new Set,l=()=>({activeId:r.id,activePack:r,pendingId:n,status:a,error:o}),c=()=>{let S=l();for(let x of s)x(S)},f=S=>S.materials?.liquidPbr??S.materials?.mode==="pbr";async function d(S,x){e.upscaled&&await e.upscaled.setEnabled(S.textures?.mode==="upscaled"),e.pbr&&await e.pbr.setConfig({enabled:S.materials?.mode==="pbr",manifestUrl:S.materials?.manifestUrl}),e.postProcess?.setWaterPbrEnabled(x)}async function p(S,x){let g=t.find(S);if(!g)return!1;let u=++i,h=r,_=e.postProcess?.isWaterPbrEnabled()??!1,v=g.textures?.mode==="upscaled",F=g.materials?.mode==="pbr";if(v&&!e.upscaled)return n=null,a="error",o=`Render pack "${g.label}" is unavailable on this backend`,c(),!1;if(F&&!e.pbr)return n=null,a="error",o="Realtime PBR is unavailable on this backend",c(),!1;if(g.id===h.id&&a==="ready"&&!n)return e.postProcess&&x?.waterPbrOverride!==void 0&&e.postProcess.setWaterPbrEnabled(x.waterPbrOverride),!0;if(n=g.id,a="loading",o=null,c(),h.id!==g.id&&h.deactivate){try{await h.deactivate({renderer:e,pack:h,previousPack:h})}catch(T){console.warn(`[render-pack] deactivate("${h.id}") failed:`,T)}if(u!==i)return!1}let H=e.upscaled?e.upscaled.setEnabled(v):Promise.resolve(!v),te=e.pbr?e.pbr.setConfig({enabled:F,manifestUrl:g.materials?.manifestUrl}):Promise.resolve(!F),[O,y]=await Promise.all([H,te]);if(u!==i)return!1;if(v&&!O||F&&!y)return await d(h,_),u!==i||(n=null,a="error",o=v&&!O?`Failed to load texture assets for "${g.label}"`:`Failed to load PBR maps for "${g.label}"`,c()),!1;if(g.activate){let T=!1;try{T=!!await g.activate({renderer:e,pack:g,previousPack:h})}catch(B){console.warn(`[render-pack] activate("${g.id}") failed:`,B),T=!1}if(u!==i){if(T&&g.deactivate)try{await g.deactivate({renderer:e,pack:g,previousPack:h})}catch{}return!1}if(!T)return await d(h,_),u!==i||(n=null,a="error",o=`Failed to activate render pack "${g.label}"`,c()),!1}if(e.postProcess){let T=x?.waterPbrOverride!==void 0?x.waterPbrOverride:r5(f(h),f(g),e.postProcess.isWaterPbrEnabled());e.postProcess.setWaterPbrEnabled(T)}return r=g,n=null,a="ready",o=null,c(),!0}async function m(){let S=t.list();if(S.length===0)return!1;let x=S.findIndex(u=>u.id===r.id),g=S[(x+1)%S.length];return p(g.id)}return{registry:t,get activeId(){return r.id},get activePack(){return r},get pendingId(){return n},get status(){return a},get error(){return o},list:S=>t.list(S),select:p,cycle:m,onChange(S){return s.add(S),()=>{s.delete(S)}}}}var rh="The server is rate limiting this visitor (HTTP 429); please try again in a minute.";function s5(e,t,r,n){let a=n?.document??document,o=n?.assetGate??qn,i=a.querySelector("#render-pack"),s=a.querySelector("#render-pack-status"),l=i?.closest(".c-pack")??null,c=null;if(!i){i=a.createElement("select"),i.id="render-pack",i.setAttribute("aria-label","Render Pack"),s=a.createElement("span"),s.id="render-pack-status",s.setAttribute("aria-live","polite");let S=a.querySelector("#toolbar");if(S){let x=a.createElement("span");x.className="c-pack",x.appendChild(a.createTextNode("render pack: ")),x.appendChild(i),x.appendChild(s),S.insertBefore(x,S.querySelector("#controls-btn")),l=x}else{let x=a.createElement("div");x.id="render-pack-ui",x.style.cssText="position:fixed;top:8px;right:8px;z-index:20;display:inline-flex;align-items:center;gap:6px;font:12px/1.3 monospace;color:#d8dce0;background:rgba(14,14,18,0.88);border:1px solid #444;border-radius:5px;padding:4px 8px;user-select:none;letter-spacing:0.01em;transition:background 120ms,border-color 120ms;";let g=a.querySelector("#controls-btn.ctrl-floating");g&&(x.style.top=`${Math.round(g.getBoundingClientRect().bottom)+6}px`);let u=a.createElement("label");u.htmlFor="render-pack",u.textContent="Render Pack:",u.style.cssText="color:#aeb5bd;white-space:nowrap;",i.style.cssText="font:inherit;color:#fff;background:#24262b;border:1px solid #555;border-radius:3px;padding:2px 6px;cursor:pointer;outline:none;",s.style.cssText="font-size:11px;color:#9ecbff;white-space:nowrap;display:none;",x.appendChild(u),x.appendChild(i),x.appendChild(s),a.body.appendChild(x),l=x,c=x}}let f=S=>{let x=S.filter(u=>!u.hidden);i.replaceChildren();for(let u of x){let h=a.createElement("option");h.value=u.id,h.textContent=u.label,h.title=u.description,i.appendChild(h)}let g=t.pendingId??t.activeId;x.some(u=>u.id===g)&&(i.value=g)},d=S=>{let x=S.pendingId??S.activeId;Array.from(i.options).some(h=>h.value===x)&&(i.value=x),i.dataset.state=S.status,i.dataset.pack=S.activeId;let u=S.status==="error"&&o.rateLimited;i.title=u&&S.error?`${S.error} \u2014 ${rh}`:S.error??S.activePack.description,s&&(S.status==="loading"?(s.textContent="Loading...",s.style.color="#9ecbff",s.style.display=""):S.status==="error"?(s.textContent=u?"Rate limited":"Unavailable",s.style.color="#ff8b8b",s.style.display=""):(s.textContent="",s.style.display="none")),c&&(S.status==="loading"?(c.style.background="rgba(25,35,62,0.92)",c.style.borderColor="#58a6ff"):S.status==="error"?(c.style.background="rgba(85,24,24,0.92)",c.style.borderColor="#f85149"):S.activeId!==Ka?(c.style.background="rgba(18,62,36,0.92)",c.style.borderColor="#3fb950"):(c.style.background="rgba(14,14,18,0.88)",c.style.borderColor="#444"))};f(t.registry.list({includeHidden:!0})),t.registry.onChange(f),t.onChange(d),d({activeId:t.activeId,activePack:t.activePack,pendingId:t.pendingId,status:t.status,error:t.error});let p=l??i;p.addEventListener("mousedown",S=>S.stopPropagation()),p.addEventListener("pointerdown",S=>S.stopPropagation()),p.addEventListener("click",S=>S.stopPropagation()),i.addEventListener("keydown",S=>{S.stopPropagation(),S.key==="Escape"&&(i.blur(),e.focus())}),i.addEventListener("change",()=>{let S=i.value;i.blur(),e.focus(),o.reset(),t.select(S).then(x=>{if(x){r?.(`RENDER PACK: ${t.activePack.label.toUpperCase()}`);let g=new URLSearchParams(location.search);g.delete("hd"),g.delete("upscaled"),t.activeId===Ka?g.delete("pack"):g.set("pack",t.activeId);let u=g.toString();history.replaceState(null,"",u?`?${u}`:location.pathname)}else r?.(o.rateLimited?"RENDER PACK RATE LIMITED - RETRY SHORTLY":"RENDER PACK UNAVAILABLE")})});let m=t.registry.resolveInitialPackId(location.search);if(m!==t.activeId){let S=q0(location.search);t.select(m,S===!1?{waterPbrOverride:!1}:void 0)}return i}var Ls=new Stats;Ls.showPanel(1);document.body.appendChild(Ls.dom);var oh="E1M1",l5=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],nc=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};async function c5(e,t,r){let n=H4(),a=i5(r,Es),o=new Float32Array(kt*4),i=new Float32Array(kt*4),s=Sc(t),l=po(t),c=l1(),f=m1(),d=J1(),p=t.checkNumForName("HELP2")>=0,m=t.checkNumForName("MAP01")>=0,S=t.checkNumForName("E2M1")<0&&!m,x=k1(t),g=b=>t.checkNumForName(b)>=0,u=1024,h=new Float32Array(u*6),_=!!r.postProcess;function v(b,ae){let _e=Js(t,b.map,s,_);return ts(new Set(s.keys()),b.map.sideDefs),ae&&Jf(ae),r.setLevel(_e,b.sim.sectors.length),{level:b,geo:_e}}function F(b,ae,_e,_t={}){let ie=n4(t,b,ae,_e,_t);return v(ie)}let H=2,te=0,O=!1,y=!0,T=!1,B=new Hi,E=F(oh,H);d.reset(E.level.player);function Se(b){te++,E=b,gt=null,Ne=!1,ue=!1,d.reset(b.level.player),r.automap.resetLevel(),So(b.level.map.name),b.level.player.mo&&Zr(b.level.player.mo),b.level.player.autoAim=y,b.level.player.pitch=0,B.clearAccumulators(),ha(I1(b.level.map.name),!0)}let C="title",U=new ms(performance.now()),G="",X=new URLSearchParams(location.search),Q=X.has("magenta"),Ee=X.has("playerpos"),M=!1,N=-1,k="TITLEPIC",j=0,I=null,K=0;function oe(b,ae){r.automap.stop(),k=b,j=ae,C="title",So(),b==="TITLEPIC"&&ha(w1(g),!1)}function Z(b){I=B4(t,`DEMO${b}`),K=0,Se(F(`E${I.episode}M${I.map}`,I.skill,void 0,{fastMonsters:I.fastParm,respawnMonsters:I.respawnParm,noMonsters:I.noMonsters})),E.level.player.autoAim=!0,E.level.player.pitch=0,C="attract"}function D(){N=(N+1)%6;let b=v1(N,p);b.kind==="page"?oe(b.name,b.tics):Z(b.num)}let ee="",se=!1,Ne=!1,ue=!1,Re=b=>(parseInt(b.slice(3),10)||1)-1;function Ge(b){r.automap.stop();let ae=E.level.player,_e=E.level.map.name;/^E\dM9$/i.test(_e)&&(O=!0),ee=o1(_e,b),c.start({last:Re(_e),next:Re(ee),kills:yi(ae.killCount,E.level.totalKills),items:yi(ae.itemCount,E.level.totalItems),secret:yi(ae.secretCount,E.level.totalSecret),time:Math.floor(zt()/35),par:a1(_e),episodeEnd:/M8$/i.test(_e)&&!b,didsecret:O}),U.setUserPaused(!1,performance.now()),C="intermission",mn(),So(),ha(C1(g),!0)}function Xe(){U.setUserPaused(!1,performance.now()),xt(),Se(F(E.level.map.name,H)),C="play",U.clock.freeze(performance.now())}let nt=!1,Ie="",Te=["webgpu-doom console. try: god, noclip, warp E1M3, give, kill"];function rt(b){let ae=b.trim().toLowerCase();if(!ae)return;Te.push(`> ${ae}`);let[_e,_t]=ae.split(/\s+/),ie=E.level.player;switch(_e){case"god":ie.cheatGod=!ie.cheatGod,ie.cheatGod&&(ie.health=Math.max(ie.health,100),ie.mo&&(ie.mo.health=ie.health)),Te.push(`god mode ${ie.cheatGod?"ON":"off"}`);break;case"noclip":ie.cheatNoClip=!ie.cheatNoClip,ie.mo&&(ie.mo.flags=ie.cheatNoClip?ie.mo.flags|R.MF_NOCLIP:ie.mo.flags&~R.MF_NOCLIP),Te.push(`noclip ${ie.cheatNoClip?"ON":"off"}`);break;case"warp":case"map":{let Pe=(_t??"").toUpperCase();/^E\dM\d$/.test(Pe)&&t.checkNumForName(Pe)>=0?(U.setUserPaused(!1,performance.now()),Se(F(Pe,H,ie)),C="play",U.clock.freeze(performance.now()),Te.push(`warped to ${Pe}`)):Te.push(`no such map: ${_t}`);break}case"give":for(let Pe=0;Pe<re.wp_nochange;Pe++)Wo(t,Pe)&&(ie.weaponOwned[Pe]=!0);ie.ammo=ie.maxAmmo.map(Pe=>Pe);for(let Pe=0;Pe<6;Pe++)ie.cards[Pe]=!0;ie.armorPoints=200,ie.armorType=2,Te.push("gave all weapons, ammo, keys, armour");break;case"kill":{let Pe=0;for(let bt of E.level.sim.sectors)for(let Qe=bt.thingList;Qe;Qe=Qe.snext)Qe.flags&R.MF_COUNTKILL&&Qe.health>0&&(Qe.health=0,T0(null,Qe),Pe++);Te.push(`killed ${Pe} monsters`);break}case"skill":{let Pe=parseInt(_t??"2",10);H=Number.isNaN(Pe)?2:Math.max(0,Math.min(4,Pe)),Te.push(`skill = ${H} (applies on next level load)`);break}case"freecam":{let Pe=ie.mo;Pe&&(n.toggle([Pe.x/65536,ie.viewZ/65536,tn(Pe.y/65536)],Pe.angle/4294967296*Math.PI*2),n.active&&document.pointerLockElement!==e&&e.requestPointerLock()),Te.push(`free camera ${n.active?"ON \u2014 WASD move, mouse look, Q/E down/up, Shift fast":"off"}`),nt=!1;break}case"pack":case"renderpack":{let Pe=ae.slice(_e.length).trim();if(!Pe){let Qe=a.list().map(mr=>mr.id).join(", ");Te.push(`render pack: ${a.activeId} [${Qe}]`);break}if(Pe==="next"||Pe==="cycle"){a.cycle().then(Qe=>{for(Te.push(Qe?`render pack: ${a.activePack.label}`:a.error??"render pack failed");Te.length>6;)Te.shift()}),Te.push("switching render pack...");break}let bt=a.registry.find(Pe);if(!bt){let Qe=a.list().map(mr=>mr.id).join(", ");Te.push(`unknown pack: ${Pe} [${Qe}]`);break}a.select(bt.id).then(Qe=>{for(Te.push(Qe?`render pack: ${a.activePack.label}`:a.error??"render pack failed");Te.length>6;)Te.shift()}),Te.push(`loading render pack ${bt.label}...`);break}default:Te.push(`unknown: ${_e}`)}for(;Te.length>6;)Te.shift()}let z="",pe="",ge=0,ke=4e3;function Ke(b,ae=!1){!ae&&!Le||(z=b,pe=b,ge=ke)}let qe=null,We=o4(),yt=0,Le=!0,De=7,Fe=!0,Ae=new hs,Me=null;function Ve(b,ae){if(C!=="play"||E.level.player.state!==Ba||E.level.player.health<=0)return!1;let _e=i4(E.level,H,ae);return c4(We,b,_e)?(E.level.player.message="GAME SAVED.",!0):!1}function Yt(b){let ae=u4(We,b,t);if(!ae)return!1;try{let _e=s4(t,ae);return H=_e.skill,I=null,M=!1,ue=!1,Ne=!1,U.setUserPaused(!1,performance.now()),xt(),r.automap.active&&r.automap.toggle(),Se(v(_e.level,_e.buttons)),C="play",U.clock.freeze(performance.now()),z="",ge=0,yt++,!0}catch{return!1}}let ce=new us({newGame:(b,ae=1)=>{H=b,O=!1,I=null,U.setUserPaused(!1,performance.now()),xt(),Se(F(`E${ae}M1`,H)),C="play",U.clock.freeze(performance.now()),ce.close()},onActiveChange:b=>{let{shouldExitPointerLock:ae,shouldClearInput:_e}=U.onMenuActiveChange(b,performance.now());_e&&xt(),ae&&mn(),b||Ae.clearMouse()},endGame:()=>{O=!1,U.setUserPaused(!1,performance.now()),xt(),I=null,mn(),N=-1,D()},quitGame:()=>{O=!1,U.setUserPaused(!1,performance.now()),xt(),I=null,mn(),t1(),N=-1,D(),t.checkNumForName("ENDOOM")>=0&&(qe?.(),qe=T1(t.lump("ENDOOM"),()=>{qe=null,N=-1,D()}))},isInGame:()=>C==="play"||C==="intermission"||C==="finale",hasEpisode:b=>t.checkNumForName(`E${b}M1`)>=0,hasLump:b=>t.checkNumForName(b)>=0,setSfxVolume:b=>x.setSfxVolume(b),setMusicVolume:b=>x.setMusicVolume(b),setScreenSize:b=>{De=b,Fe=b<8},setStatusBar:b=>{Fe=b},setMessages:b=>{Le=b},setGamma:b=>r.setGamma(b),setMouseSens:b=>{B.setSensitivity(b),Me?.sync()},showMessage:(b,ae)=>Ke(b,ae),onOptionsChange:b=>S1(b),canSave:()=>C==="play"&&E.level.player.state===Ba&&E.level.player.health>0,getSaveSlots:()=>l4(We).map(b=>b?.description??null),saveGame:(b,ae)=>Ve(b,ae),loadGame:b=>Yt(b),onOpen:()=>{xt(),mn()}},h1());Me=h4(e,{getState:()=>({alwaysRun:Ae.alwaysRun,mouseSens:B.sensitivity,mouseMove:B.mouseMove,verticalLook:B.verticalLook,invertMouseY:B.invertY,autoAim:y,crosshair:T}),setAlwaysRun:b=>{Ae.setAlwaysRun(b),Me?.sync()},setMouseSens:b=>{B.setSensitivity(b),ce.syncMouseSens(B.sensitivity),Me?.sync()},setMouseMove:b=>{B.setMouseMove(b),B.verticalLook||(E.level.player.pitch=0),Me?.sync()},setVerticalLook:b=>{B.setVerticalLook(b),B.verticalLook||(E.level.player.pitch=0),Me?.sync()},setInvertMouseY:b=>{B.setInvertY(b),Me?.sync()},setAutoAim:b=>{y=b,C!=="attract"&&(E.level.player.autoAim=b),Me?.sync()},setCrosshair:b=>{T=b,Me?.sync()},resetDefaults:()=>{Ae.setAlwaysRun(!1),B.setSensitivity(nr),B.setInvertY(!1),B.setMouseMove(!0),y=!0,T=!1,E.level.player.pitch=0,C!=="attract"&&(E.level.player.autoAim=!0),ce.syncMouseSens(B.sensitivity),Me?.sync()}});let gt=null;function xt(){Ae.clearHeld(),B.clearAccumulators(),gt=null,n.clearKeys(),r.automap.clearHeldKeys()}function mn(){document.pointerLockElement===e&&(U.markProgrammaticUnlock(),document.exitPointerLock())}let Dr={warp:(b,ae)=>{let _e=`E${b}M${ae}`;return t.checkNumForName(_e)<0?!1:(r.automap.active&&r.automap.toggle(),U.setUserPaused(!1,performance.now()),Se(F(_e,H)),C="play",U.clock.freeze(performance.now()),G!==""&&!M&&r.requestWipe(),G=`${C}:${E.level.map.name}:${k}`,E.level.player.message="Changing Level...",!0)},music:b=>t.checkNumForName(b)<0?!1:(ha(b,!0),!0),revealMap:()=>r.automap.cheatCycle(),skill:()=>H,weaponAvailable:b=>Wo(t,b)};addEventListener("keydown",b=>{if(Yo(b.target))return;if(b.metaKey||O0(b.code)){xt();return}if(b.ctrlKey&&b.code!=="ControlLeft"&&b.code!=="ControlRight"||y1(b))return;if(x.unlock(),b.repeat&&(b.code==="Escape"||b.code==="Pause"||b.code==="Backquote")){b.preventDefault();return}if(b.code==="Backquote"&&!ce.isTyping()&&!ce.hasMessage()){nt=!nt,Ie="",nt&&(xt(),mn()),b.preventDefault();return}if(nt){if(b.code==="Enter"&&b.repeat){b.preventDefault();return}b.code==="Enter"?(rt(Ie),Ie=""):b.code==="Backspace"?Ie=Ie.slice(0,-1):b.code==="Escape"?nt=!1:b.key.length===1&&(Ie+=b.key),b.preventDefault();return}if(b.code==="Escape"&&ce.active&&U.shouldSuppressDuplicateEscape(performance.now())){b.preventDefault();return}if(ce.messageText!==null&&b.repeat){b.preventDefault();return}if(ce.key(b.code,b.key,r.patchOf)){ce.active&&(gt=null),b.preventDefault();return}if(ce.active)return;if(C==="attract"||C==="title"){if(Ti(b.code))return;b.repeat||ce.open(),b.preventDefault();return}if(b.code==="Pause"&&U.toggleUserPause(C,ce.active,performance.now())){xt(),b.preventDefault();return}if((C==="intermission"||C==="finale")&&(A4.has(b.code)||C==="finale"&&b.code==="KeyE")){b.repeat||(Ne=!0),b.preventDefault();return}if(n.key(b.code,!0)){b.preventDefault();return}if(U.isPaused(C,ce.active))return;if(C==="play"&&E.level.player.state===Zt&&T4.has(b.code)){b.repeat||(ue=!0),b.preventDefault();return}if(C==="play"&&b.code==="Tab"){b.repeat||r.automap.toggle(),b.preventDefault();return}if(C==="play"&&!b.repeat&&!n.active&&!b.altKey&&!b.ctrlKey&&!b.metaKey){let _e=E4(b.key,b.code);_e&&M4(_e,E.level.player,Dr)}if(r.automap.key(b.code,!0,b.repeat)){let _e=r.automap.consumeMessage();_e&&(E.level.player.message=_e),b.preventDefault();return}if(C==="play"&&(b.code==="Minus"||b.code==="NumpadSubtract")){ce.adjustScreenSize(-1),b.preventDefault();return}if(C==="play"&&(b.code==="Equal"||b.code==="NumpadAdd")){ce.adjustScreenSize(1),b.preventDefault();return}if(C==="play"&&(b.code==="Enter"||b.code==="NumpadEnter")&&!b.repeat){pe&&(z=pe,ge=ke),b.preventDefault();return}let ae=v4(b,{mode:C,menuActive:ce.active,consoleOpen:nt,freeCamActive:n.active,playerDead:E.level.player.state===Zt});ae!==null&&(gt=ae,b.preventDefault()),Ae.keyDown(b.code),(P4.has(b.code)||F0(b,"keydown"))&&b.preventDefault()}),addEventListener("keyup",b=>{if(O0(b.code)){xt();return}r.automap.key(b.code,!1),n.key(b.code,!1),Ae.keyUp(b.code),!Yo(b.target)&&F0(b,"keyup")&&b.preventDefault()}),document.addEventListener("visibilitychange",()=>{document.hidden&&xt()});let Xa=b=>{let ae=e.getBoundingClientRect(),_e=ae.width>0?(b.clientX-ae.left)/ae.width*320:0,_t=ae.height>0?(b.clientY-ae.top)/ae.height*200:0;return[_e,_t]};e.addEventListener("mousemove",b=>{if(!ce.active)return;let[ae,_e]=Xa(b);ce.pointerMove(ae,_e,r.patchOf)}),e.addEventListener("mousedown",async b=>{if(Yo(document.activeElement)&&document.activeElement.blur(),x.unlock(),ce.active){let[ae,_e]=Xa(b);ce.pointerDown(ae,_e,b.button,r.patchOf);return}if(!nt){if(C==="intermission"||C==="finale"){Ne=!0;return}if(C==="title"||C==="attract"){ce.open();return}if(b.button===2&&C==="play"&&E.level.player.state===Zt){ue=!0,document.pointerLockElement===e&&Ae.setMouseButton(2,!0);return}if(!(U.isPaused(C,ce.active)&&!n.active)){if(document.pointerLockElement!==e){try{await e.requestPointerLock({unadjustedMovement:!0})}catch{e.requestPointerLock()}return}U.isPaused(C,ce.active)||Ae.setMouseButton(b.button,!0)}}}),addEventListener("mouseup",b=>{Ae.setMouseButton(b.button,!1)}),e.addEventListener("contextmenu",b=>b.preventDefault()),document.addEventListener("pointerlockchange",()=>{let b=document.pointerLockElement===e,ae=U.handlePointerLockChange(b,{mode:C,menuActive:ce.active,consoleOpen:nt},performance.now());(ae.shouldClearInput||!b)&&xt(),ae.shouldExitPointerLock&&document.exitPointerLock(),ae.shouldOpenMenu&&ce.open()}),addEventListener("blur",()=>xt()),addEventListener("mousemove",b=>{if(!ce.active&&document.pointerLockElement===e&&!(ce.active||nt)){if(n.active){if(Math.abs(b.movementX)>Ss||Math.abs(b.movementY)>Ss)return;n.mouse(b.movementX,b.movementY);return}C!=="play"||U.isPaused(C,ce.active)||M||E.level.player.state!==Zt&&B.onMouseMove(b.movementX,b.movementY)}});function Fr(){let b=E.level.player,ae=b.cmd;if(n.active&&(gt=null),Ae.buildTicCmd(ae,n.active,0),n.active){B.clearAccumulators();return}gt!==null&&(ae.buttons|=y4(gt),gt=null);let _e=B.drainTic(Yn);Ae.isStrafeHeld()?ae.sideMove=Math.max(-Yn,Math.min(Yn,ae.sideMove-Math.round(_e.angleTurn/4))):ae.angleTurn=Math.max(-32768,Math.min(32767,ae.angleTurn+_e.angleTurn)),ae.forwardMove=Math.max(-Yn,Math.min(Yn,ae.forwardMove+_e.forwardMove)),B.verticalLook?b.pitch=Xr(b.pitch+_e.pitchDelta):b.pitch=0}function Qo(){return Bc(E.level.sim.sectors,E.level.map.sectors)}function Jo(){E.geo=Js(t,E.level.map,s,_),r.updateGeometry(E.geo)}let qa=new Set;function Nn(b,ae){return zc(E.level.sim.sectors,l,t,_e=>r.spriteLayerOf(_e),b,ae,h,u,(_e,_t)=>{qa.has(_e)||(qa.add(_e),console.warn(`sprite lump ${_t} has no atlas layer \u2014 frame will not draw`))})}addEventListener("resize",()=>r.resize());let jn=0,fr=0,xn=new Float32Array(0),In=new Uint32Array(0),la=b=>{Ls.begin();try{ei(b)}finally{Ls.end(),requestAnimationFrame(la)}},$a=!1,ei=b=>{let ae=U.isPaused(C,ce.active);ae!==$a&&($a=ae,ae?Jc():e1());let _e=U.isSimFrozen({mode:C,menuActive:ce.active,melting:r.isMelting(),devFrozen:M}),_t=U.clock.beginFrame(b,_e),ie=E.level.player;if(ie.message&&(Ke(ie.message,!1),ie.message=""),!U.isPaused(C,ce.active)&&!r.isMelting()&&ge>0&&(ge-=_t),!r.isMelting())for(jn+=_t;jn>=Cr;)jn-=Cr,ce.tick();if(_e)if(C==="finale"&&!ce.active&&!U.isToolbarPaused()&&!r.isMelting()){for(Ne&&(Ne=!1,f.advance()),fr+=_t;fr>=Cr;)fr-=Cr,f.tick();if(f.consumeWipe()&&r.requestWipe(),f.done){fr=0,N=-1,D();return}}else fr=0;else if(C==="intermission"){for(Ne&&(Ne=!1,c.advance());U.clock.hasTic();)U.clock.consumeTic(),c.tick();if(c.done){if(se){let xe=/^E(\d)M/i.exec(E.level.map.name),Ue=xe?parseInt(xe[1],10):1;se=!1,f.start({episode:Ue,shareware:S}),C="finale",So(),ha(N1(g),!0)}else Se(F(ee,H,ie)),C="play";return}}else for(;U.clock.hasTic();){if(C==="title"){if(U.clock.consumeTic(),--j<=0){D();return}continue}if(C==="attract"){if(!I||K>=I.cmds.length){D();return}let Ue=I.cmds[K++];ie.cmd.forwardMove=Ue.forwardMove,ie.cmd.sideMove=Ue.sideMove,ie.cmd.angleTurn=Ue.angleTurn,ie.cmd.buttons=Ue.buttons,ie.mo&&Zr(ie.mo),v0([ie]),ie.mo&&Zr(ie.mo),d.tick(ie),U.clock.consumeTic();continue}if(M){U.clock.drain();break}if(ie.mo&&Zr(ie.mo),Fr(),v0([ie]),ie.mo&&Zr(ie.mo),d.tick(ie),r.automap.active?r.automap.tick():ie.mo&&G4(ie.mo),U.clock.consumeTic(),ie.state===Zt&&ue){ue=!1,Xe();return}let xe=E.level.exitRequested();if(xe){Ge(xe==="secret"),se=/M8$/.test(E.level.map.name)&&xe==="normal",U.clock.drain();break}}let Pe=$f(),bt=r3();(C==="play"||C==="attract")&&(Qo()||Pe||bt)&&Jo();let Qe=ie.mo;Zr(Qe);let mr=Qe.x/65536,ti=ie.viewZ/65536,ca=Qe.angle/4294967296*Math.PI*2,Qa=C==="attract"?0:Xr(ie.pitch),ni=Math.cos(Qa),Rs=Math.sin(Qa),vt=[mr,ti,tn(Qe.y/65536)],It=[Math.cos(ca)*ni,Rs,tn(Math.sin(ca))*ni],bn=[vt[0]+It[0],vt[1]+It[1],vt[2]+It[2]];if(n.active){!ce.active&&!nt&&n.update(_t/1e3);let xe=n.view();vt=xe.eye,bn=xe.target,It=nc([bn[0]-vt[0],bn[1]-vt[1],bn[2]-vt[2]])}let at=jc(r.width,r.height,Fe),Or=r.clipZeroToOne?nl(at.tanHalfX,at.tanHalfY,8,2e4):rl(at.tanHalfX,at.tanHalfY,8,2e4),Ja=ol(Or,al(vt,bn,[0,1,0])),Xn=ie.powers[0],Ur=ie.powers[5],dr=-1;Xn?dr=Xn>128||Xn&8?32:-1:Ur&&(dr=Ur>128||Ur&8?1:-1);let Mt=C==="play"||C==="attract"?Kc(ie):0,Tt=E.level.sim;xn.length!==Tt.sectors.length&&(xn=new Float32Array(Tt.sectors.length));for(let xe=0;xe<Tt.sectors.length;xe++)xn[xe]=Tt.sectors[xe].lightLevel;if(In.length!==E.geo.textures.length){In=new Uint32Array(E.geo.textures.length);for(let xe=0;xe<In.length;xe++)In[xe]=xe}E.geo.anims.length&&vc(E.geo.anims,zt(),In);let dn=nc(l5(It,[0,1,0])),pr=l5(dn,It),hr=Cc(vt,It,dn,pr,at.tanHalfX,at.tanHalfY);r.postProcess?.setCamera(vt,dn,pr,It,at.tanHalfX,at.tanHalfY,at.viewOffsetY,at.viewScaleY);let Gr=n.active?-1:Qe.sector?.index??-1,ri=(C==="play"||C==="attract")&&!r.automap.active&&Nc(hr,E.geo.liquidBounds,Tt.source.reject,Tt.sectors.length,Gr);if(r.postProcess?.setLiquidVisible?.(ri),r.pbr?.enabled&&r.setPbrLighting&&(C==="play"||C==="attract")){let xe=kc(Tt,ie,E.geo.staticLights,vt,nc(It),b*.001,o,i,hr,Gr);r.setPbrLighting(vt,o,i,xe,b*.001,ca,(Qe.sector?.lightLevel??200)/255,ie.extraLight)}let{opaqueCount:Rt,fuzzCount:ht}=Nn(Qe.x,Qe.y);r.automap.active&&r.automap.prepare(Tt.lines,Qe,(function*(){for(let xe of Tt.sectors){let Ue=xe.thingList;for(;Ue;)el(Ue)&&(yield Ue),Ue=Ue.snext}})(),at.vpAspect,ie.powers[4]>0,Fe,Tt.source.blockMap.originX,Tt.source.blockMap.originY);let _n=`${C}:${te}:${E.level.map.name}:${k}:${f.stage}:${yt}`;if(_n!==G&&(G!==""&&!M&&r.requestWipe(),G=_n,ge=0,C==="play"&&(pe="")),r.beginFrame(Q),r.setViewport(at.vpX,at.vpY,at.vpW,at.vpH,at.hudScaleX,at.hudScaleY,zt()),r.hudBeginFrame(),C==="play"||C==="attract"){let xe=b1(De);if(r.automap.active)r.drawAutomap();else{xe.bordered&&(r.drawHud(_1(xe,r.patchOf,m),Mt),r.setViewRect(xe.x,xe.y,xe.w,xe.h));let Ue=xe.bordered?r.width*at.hudScaleX*(xe.w/320)/Math.max(1,r.height*at.hudScaleY*(xe.h/200)):at.vpAspect,St=at.tanHalfX,Sr=xe.bordered?St/(Ue*1.2):at.tanHalfY,eo=xe.bordered?ol(r.clipZeroToOne?nl(St,Sr,8,2e4):rl(St,Sr,8,2e4),al(vt,bn,[0,1,0])):Ja;r.drawWorld(eo,Mt,dr,ie.extraLight,xn,In),Q||r.drawSky(eo,dn,pr,It,St,Sr,E.geo.skyLayer,Mt),Rt+ht>0&&r.drawSprites(h,Rt,ht,dn,zt());let to=[];for(let ai of[an,Zn]){let ua=ie.psprites[ai],fa=K1(ua.state);if(fa){let gr=qc(ie,ua,Fe,dr);to.push({name:fa,x:gr.x,y:gr.y,sid:7,cmapRow:gr.cmapRow,fuzz:gr.fuzz,clipBottom:gr.clipBottom})}}r.drawHud(to,Mt),b4({enabled:T,mode:C,menuActive:ce.active,automapActive:r.automap.active,consoleOpen:nt,freeCamActive:n.active,playerDead:ie.state===Zt})&&r.drawHud([x4(ho,xe.x+xe.w/2,xe.y+xe.h/2)],0),xe.bordered&&r.resetViewRect()}if(Fe&&r.drawHud(d.build(ie,at.hudScaleX),Mt),r.automap.active){let Ue=r.automap.hudQuads(r.patchOf,E.level.map.name,Fe);Ue.length&&r.drawHud(Ue,0)}if(Ee&&ie.mo){let Ue=ie.mo,St=Math.round((Ue.angle>>>0)/4294967296*360)%360;r.drawHud(nn(r.patchOf,`X ${Ue.x>>16} Y ${Ue.y>>16} A ${St}`,4,4),Mt)}if(U.showPauseBanner(C,ce.active)){let Ue=r.patchOf.get("M_PAUSE")?.width??68,St=xe.bordered?xe.x+(xe.w-Ue>>1):320-Ue>>1,Sr=r.automap.active?4:xe.bordered?xe.y+4:4;r.drawHud([{name:"M_PAUSE",x:St,y:Sr}],0)}}if(C==="intermission"&&r.drawHud(c.draw(r.patchOf),0),C==="title"&&r.drawHud([{name:k,x:0,y:0}],0),C==="finale"&&r.drawHud(f.draw(r.patchOf),0),ge>0&&r.drawHud(nn(r.patchOf,z,0,0),Mt),r.drawHud(ce.build(r.patchOf),Mt),nt){let xe=[];Te.forEach((Ue,St)=>xe.push(...nn(r.patchOf,Ue,4,4+St*10))),xe.push(...nn(r.patchOf,`>${Ie}_`,4,4+Te.length*10)),r.drawHud(xe,0)}r.present(_t)};D(),requestAnimationFrame(la),s5(e,a,b=>{Le&&C==="play"&&(z=b,ge=ke)}),globalThis.__game={togglePause(){return U.toggleToolbarPause(performance.now())},setPaused(b){U.setToolbarPause(b,performance.now())},isPaused(){return U.isPaused(C,ce.active)},getRenderPack(){return a.activeId},setRenderPack(b){return a.select(b)},listRenderPacks(){return a.list().map(({id:b,label:ae,description:_e})=>({id:b,label:ae,description:_e}))},renderPackStatus(){return a.status},isWaterPbrEnabled(){return r.postProcess?r.postProcess.isWaterPbrEnabled():a.activePack.materials?.liquidPbr??!1},registerRenderPack(b){Es.register(b)}},X.has("dev")&&(globalThis.__dev={warp(b,ae,_e,_t,ie=0){Se(F(b,H)),C="play",M=!0;let Pe=E.level.player,bt=Pe.mo;if(!bt)return;bt.x=Math.round(ae*65536),bt.y=Math.round(_e*65536),bt.angle=Math.round(_t/360*4294967296)>>>0,Pe.pitch=Xr(ie*Math.PI/180),bt.momx=bt.momy=bt.momz=0;let Qe=E.level.sectorAt(bt.x,bt.y);bt.z=bt.floorZ=Qe.floorHeight,Pe.viewZ=bt.z+Pe.viewHeight|0},state(){let b=E.level.player,ae=b.mo;return{mode:C,map:E.level.map.name,skill:H,levelTime:zt(),x:ae?.x??0,y:ae?.y??0,z:ae?.z??0,angle:ae?ae.angle>>>0:0,health:b.health,playerState:b.state,armorPoints:b.armorPoints,armorType:b.armorType,ammo:[...b.ammo],weaponOwned:[...b.weaponOwned],readyWeapon:b.readyWeapon,cards:[...b.cards],killCount:b.killCount,itemCount:b.itemCount,secretCount:b.secretCount,hudMsg:ge>0?z:"",menuActive:ce.active,menuId:ce.currentMenuId,menuTyping:ce.isTyping(),menuMessage:ce.currentMessage(),menuSlots:[...ce.slotLabels()]}}})}function Ir(e,t,r){let n=u5(e,e.VERTEX_SHADER,t),a=u5(e,e.FRAGMENT_SHADER,r),o=e.createProgram();if(e.attachShader(o,n),e.attachShader(o,a),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error("link failed: "+e.getProgramInfoLog(o));return e.deleteShader(n),e.deleteShader(a),o}function u5(e,t,r){let n=e.createShader(t);if(e.shaderSource(n,r),e.compileShader(n),!e.getShaderParameter(n,e.COMPILE_STATUS)){let a=e.getShaderInfoLog(n);throw new Error(`${t===e.VERTEX_SHADER?"vertex":"fragment"} compile failed: ${a}`)}return n}function Kn(e,t,r,n,a,o,i){let s=e.createTexture();return e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,t,a,o,0,r,n,i),s}var rc=28.571428571428573;function f5(){let e=495397697,t=()=>(e=Math.imul(e,1103515245)+12345&2147483647,e>>16&255),r=new Int16Array(160);return{y:r,init(){r[0]=-(t()%16);for(let n=1;n<160;n++){let a=r[n-1]+(t()%3-1);a>0?a=0:a===-16&&(a=-15),r[n]=a}},step(){let n=!0;for(let a=0;a<160;a++)if(r[a]<0)r[a]++,n=!1;else if(r[a]<200){let o=r[a]<16?r[a]+1:8;r[a]+o>=200&&(o=200-r[a]),r[a]+=o,n=!1}return n},normalized(n){for(let a=0;a<160;a++){let o=r[a]<=0?0:r[a]/200;n[a]=o>1?1:o}}}}var ih=`#version 300 es
out vec2 v_screen; // y = 0 at the top, 1 at the bottom (DOOM melt space)
void main(){
  vec2 p = vec2(gl_VertexID==1 ? 3.0 : -1.0, gl_VertexID==2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
  v_screen = vec2(p.x*0.5+0.5, 0.5 - p.y*0.5);
}`,sh=`#version 300 es
precision highp float;
uniform sampler2D u_scene, u_old, u_meltY;
uniform float u_melting;
in vec2 v_screen; out vec4 fragColor;
const int NCOLS = ${160};
void main(){
  vec2 sceneUV = vec2(v_screen.x, 1.0 - v_screen.y); // FBO textures are bottom-up
  if (u_melting < 0.5) { fragColor = texture(u_scene, sceneUV); return; }
  int col = int(min(float(NCOLS-1), v_screen.x*float(NCOLS)));
  float y = texelFetch(u_meltY, ivec2(col,0), 0).r; // 0..1 downward offset
  if (v_screen.y < y) fragColor = texture(u_scene, sceneUV);           // new revealed at top
  else fragColor = texture(u_old, vec2(v_screen.x, 1.0 - (v_screen.y - y))); // old slid down
}`;function m5(e){let t=Ir(e,ih,sh),r=e.getUniformLocation(t,"u_melting");e.useProgram(t),e.uniform1i(e.getUniformLocation(t,"u_scene"),0),e.uniform1i(e.getUniformLocation(t,"u_old"),1),e.uniform1i(e.getUniformLocation(t,"u_meltY"),2);let n=f5(),a=new Float32Array(160),o=Kn(e,e.R32F,e.RED,e.FLOAT,160,1,a),i=null,s=null,l=null,c=null,f=1,d=1,p=!1,m=!1,S=0;function x(h,_){let v=e.createTexture();return e.bindTexture(e.TEXTURE_2D,v),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,h,_,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),v}function g(h,_){f=h,d=_,s&&e.deleteTexture(s),l&&e.deleteTexture(l),c&&e.deleteRenderbuffer(c),i&&e.deleteFramebuffer(i),s=x(h,_),l=x(h,_),c=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,c),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,h,_),i=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,s,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,c),e.bindFramebuffer(e.FRAMEBUFFER,null),m=!1,p=!1}function u(){p&&(e.bindFramebuffer(e.FRAMEBUFFER,i),e.bindTexture(e.TEXTURE_2D,l),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,f,d),p=!1,m=!0,S=0)}return{melting:()=>m,resize:g,request(){m||(p=!0,n.init())},capture:u,sceneFramebuffer:()=>i,beginScene(){u(),e.bindFramebuffer(e.FRAMEBUFFER,i)},present(h){if(m){for(S+=Math.min(h,250);S>=rc;)if(S-=rc,n.step()){m=!1;break}n.normalized(a),e.bindTexture(e.TEXTURE_2D,o),e.texSubImage2D(e.TEXTURE_2D,0,0,0,160,1,e.RED,e.FLOAT,a)}e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,f,d),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.useProgram(t),e.uniform1f(r,m?1:0),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,s),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,l),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,o),e.bindVertexArray(null),e.drawArrays(e.TRIANGLES,0,3)}}}var lh=`#version 300 es
layout(location=0) in vec2 a_pos; layout(location=1) in vec3 a_color;
out vec3 v_color;
void main(){ gl_Position=vec4(a_pos,0.0,1.0); v_color=a_color; }`,ch=e=>`#version 300 es
precision highp float;
in vec3 v_color;
${e?"layout(location=0) out vec4 fragColor; layout(location=1) out vec4 o_nd; layout(location=2) out uvec4 o_meta;":"out vec4 fragColor;"}
void main(){
  fragColor=vec4(v_color,1.0);
  ${e?`o_nd=vec4(0.0); o_meta=uvec4(0u,0u,0u,${5}u);`:""}
}`,uh=new Float32Array([0,0,0,1]),fh=new Float32Array([0,0,0,0]),mh=new Uint32Array([0,0,0,5]);function d5(e,t=!1){let r=Ir(e,lh,ch(t)),n=e.createVertexArray(),a=e.createBuffer();e.bindVertexArray(n),e.bindBuffer(e.ARRAY_BUFFER,a),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,20,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,20,8),e.bindVertexArray(null);let o=H0(1<<18);return{get active(){return o.active},get followMode(){return o.followMode},toggle:()=>o.toggle(),stop:()=>o.stop(),resetLevel:()=>o.resetLevel(),key:(i,s,l)=>o.key(i,s,l),clearHeldKeys:()=>o.clearHeldKeys(),tick:()=>o.tick(),cheatCycle:()=>o.cheatCycle(),consumeMessage:()=>o.consumeMessage(),prepare(i,s,l,c,f,d,p,m){let S=o.prepare(i,s,l,c,f,d,p,m);S>0&&(e.bindBuffer(e.ARRAY_BUFFER,a),e.bufferData(e.ARRAY_BUFFER,o.data.subarray(0,S),e.DYNAMIC_DRAW))},hudQuads(i,s,l){return o.hudQuads(i,s,l)},draw(){e.disable(e.DEPTH_TEST),e.disable(e.BLEND),t&&(e.clearBufferfv(e.COLOR,0,uh),e.clearBufferfv(e.COLOR,1,fh),e.clearBufferuiv(e.COLOR,2,mh)),o.vertexCount!==0&&(e.useProgram(r),e.bindVertexArray(n),e.drawArrays(e.LINES,0,o.vertexCount),e.bindVertexArray(null))}}}function p5(e,t){let r=[],n=new Set;for(let a of t.values())for(let o of a.frames)for(let i of o.lump){if(i<0||n.has(i))continue;n.add(i);let s=Hr(e.lumpNum(i));r.push({name:e.lumps[i].name,width:s.width,height:s.height,data:s.data,masked:!0,leftOffset:s.leftOffset,topOffset:s.topOffset,category:"sprites"})}return r}var kr=e=>e?"layout(location=0) out vec4 fragColor; layout(location=1) out vec4 o_nd; layout(location=2) out uvec4 o_meta;":"out vec4 fragColor;",dh=`#version 300 es
invariant gl_Position;
layout(location=0) in vec3 a_pos;
uniform mat4 u_mvp;
void main(){ gl_Position=u_mvp*vec4(a_pos,1.0); }`,ph=e=>`#version 300 es
precision highp float;
${kr(e)}
void main(){ fragColor=vec4(0.0); ${e?"o_nd=vec4(0.0); o_meta=uvec4(0u);":""} }`,Xo=(e,t)=>`#version 300 es
invariant gl_Position;
layout(location=0) in vec3 a_pos; layout(location=1) in vec2 a_uv;
layout(location=2) in float a_sector; layout(location=3) in float a_layer;
layout(location=4) in float a_lightMod;
${e?"layout(location=5) in float a_surface;":""}   // packed surface kind|flags<<8 (surfaceid.ts)
uniform mat4 u_mvp;
out vec2 v_uv; flat out int v_sector; out float v_depth; flat out int v_layer; flat out int v_lightMod;
${t?"out vec3 v_wpos;":""}
${e?"flat out int v_surface;":""}
void main(){ vec4 c=u_mvp*vec4(a_pos,1.0); gl_Position=c; v_uv=a_uv; v_sector=int(a_sector); v_depth=c.w; v_layer=int(a_layer); v_lightMod=int(round(a_lightMod)); ${t?"v_wpos=a_pos;":""} ${e?"v_surface=int(a_surface);":""} }`,oc=`
  bool isFlat=v_lightMod==2;
  int row;
  if(u_fixedMap>=0){ row=u_fixedMap; }
  else {
    float light=texelFetch(u_sectorLight,ivec2(v_sector,0),0).r;
    int contrast=isFlat?0:v_lightMod;
    int lightnum=clamp(int(floor(light/16.0))+contrast+int(round(u_extralight)),0,15);
    int startMap=(15-lightnum)*4;
    int brighten;
    if(isFlat){
      int j=int(clamp(floor(v_depth/16.0),0.0,127.0));
      brighten=80/(j+1);
    } else {
      int j=int(clamp(floor(2560.0/max(v_depth,1.0)),0.0,47.0));
      brighten=j/2;
    }
    row=clamp(startMap-brighten,0,31);
  }
`,h5=(e,t)=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_texTrans;
uniform sampler2D u_sectorLight; uniform highp usampler2D u_colormap; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
in vec2 v_uv; flat in int v_sector; in float v_depth; flat in int v_layer; flat in int v_lightMod; ${e?"in vec3 v_wpos; flat in int v_surface;":""} ${kr(e)}
${br}
void main(){
  ${e?"vec3 nrm = normalize(cross(dFdx(v_wpos), dFdy(v_wpos)));":""}
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int L=int(texelFetch(u_texTrans,ivec2(v_layer,0),0).r);
  ${oc}
  vec2 tiled = fract(v_uv);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(L * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(L * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  vec3 rgb;
  if(useHd) {
    vec2 sampleUV = hdRect.xy + tiled * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    ${t?"if(hdTex.a < 0.5) discard;":""}
    rgb = applyDoomShade(hdTex.rgb, row, u_paletteRow);
  } else {
    vec2 sz=texelFetch(u_texInfo,ivec2(L,0),0).xy;
    ivec2 texel=clamp(ivec2(fract(v_uv)*sz),ivec2(0),ivec2(sz)-ivec2(1));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,L),0).rg;
    ${t?"if(idx.g==0u) discard;":""}
    uint remap=texelFetch(u_colormap,ivec2(int(idx.r),row),0).r;
    rgb=texelFetch(u_palette,ivec2(int(remap),u_paletteRow),0).rgb;
  }
  fragColor=vec4(rgb,1.0);
  ${e?"o_nd = vec4(nrm, v_depth); o_meta = uvec4(uvec2(tiled * 65535.0), uint(v_surface), 1u);":""}
}`,S5=(e,t)=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_texTrans;
uniform sampler2D u_sectorLight; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform sampler2DArray u_pbrNormalAtlas; uniform sampler2DArray u_pbrOrmAtlas; uniform sampler2DArray u_pbrEmiAtlas;
uniform sampler2D u_pbrInfo;
uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
in vec2 v_uv; flat in int v_sector; in float v_depth; flat in int v_layer; flat in int v_lightMod; in vec3 v_wpos; ${kr(e)}
${e?"flat in int v_surface;":""}
${br}
${mo}
void main(){
  vec3 geoN = cross(dFdx(v_wpos), dFdy(v_wpos));
  ${e?"vec3 nrm = normalize(geoN);":""}
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int L=int(texelFetch(u_texTrans,ivec2(v_layer,0),0).r);
  ${oc}
  vec2 tiled = fract(v_uv);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(L * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(L * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  vec3 baseAlbedo;
  if(useHd) {
    vec2 sampleUV = hdRect.xy + tiled * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    ${t?"if(hdTex.a < 0.5) discard;":""}
    baseAlbedo = hdTex.rgb;
  } else {
    vec2 sz=texelFetch(u_texInfo,ivec2(L,0),0).xy;
    ivec2 texel=clamp(ivec2(fract(v_uv)*sz),ivec2(0),ivec2(sz)-ivec2(1));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,L),0).rg;
    ${t?"if(idx.g==0u) discard;":""}
    baseAlbedo = texelFetch(u_palette, ivec2(int(idx.r), 0), 0).rgb;
  }
  vec4 pRect = texelFetch(u_pbrInfo, ivec2(L * 2, 0), 0);
  vec4 pMeta = texelFetch(u_pbrInfo, ivec2(L * 2 + 1, 0), 0);
  vec3 nSample = vec3(0.5, 0.5, 1.0);
  vec3 ormSample = vec3(1.0, 0.72, 0.0);
  vec3 emiSample = vec3(0.0);
  if(pMeta.x >= 0.0) {
    vec2 pUv = pRect.xy + tiled * pRect.zw;
    vec2 pDx = duvdx * pRect.zw;
    vec2 pDy = duvdy * pRect.zw;
    nSample = textureGrad(u_pbrNormalAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    ormSample = textureGrad(u_pbrOrmAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    if((int(pMeta.y + 0.5) & PBR_FLAG_EMISSIVE) != 0) {
      emiSample = textureGrad(u_pbrEmiAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    }
  }
  vec3 N = perturbNormalDoom25D(isFlat, geoN, u_pbrCamPos - v_wpos, nSample);
  vec3 rgb = shadeDoomPbr(baseAlbedo, N, v_wpos, ormSample, emiSample, row, u_paletteRow, u_fixedMap == 1);
  fragColor=vec4(rgb,1.0);
  ${e?"o_nd = vec4(nrm, v_depth); o_meta = uvec4(uvec2(tiled * 65535.0), uint(v_surface), 1u);":""}
}`,hh=()=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_texTrans;
uniform sampler2D u_sectorLight; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
in vec2 v_uv; flat in int v_sector; in float v_depth; flat in int v_layer; flat in int v_lightMod; in vec3 v_wpos;
out vec4 fragColor;
${br}
${mo}
${Ks}
void main(){
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int L=int(texelFetch(u_texTrans,ivec2(v_layer,0),0).r);
  ${oc}
  vec2 tiled = fract(v_uv);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(L * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(L * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  vec3 baseAlbedo;
  if(useHd) {
    vec2 sampleUV = hdRect.xy + tiled * hdRect.zw;
    baseAlbedo = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw).rgb;
  } else {
    vec2 sz=texelFetch(u_texInfo,ivec2(L,0),0).xy;
    ivec2 texel=clamp(ivec2(fract(v_uv)*sz),ivec2(0),ivec2(sz)-ivec2(1));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,L),0).rg;
    baseAlbedo = texelFetch(u_palette, ivec2(int(idx.r), 0), 0).rgb;
  }
  vec3 rgb = shadeDoomLiquidPbr(baseAlbedo, v_wpos, v_depth, row, u_paletteRow);
  fragColor=vec4(rgb,1.0);
}`,Sh=`#version 300 es
layout(location=0) in vec3 a_pos;
uniform mat4 u_mvp;
void main(){ gl_Position=u_mvp*vec4(a_pos,1.0); }`,gh=`#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.0:-1.0, gl_VertexID==2?3.0:-1.0); gl_Position=vec4(p,1.0,1.0); }`,g5=e=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp sampler2DArray;
uniform vec3 u_right,u_forward; uniform float u_tanHalfX,u_tanHalfY; uniform vec4 u_vpRect;
uniform int u_skyLayer,u_paletteRow;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
${kr(e)} const float PI=3.14159265359;
${br}
void main(){
  vec2 uvVp=(gl_FragCoord.xy-u_vpRect.xy)/u_vpRect.zw;
  vec2 ndc=uvVp*2.0-1.0;
  vec2 sz=texelFetch(u_texInfo,ivec2(u_skyLayer,0),0).xy;
  vec3 fwdXZ=vec3(u_forward.x,0.0,u_forward.z);
  vec3 fwdH=fwdXZ/max(length(fwdXZ),1e-5);
  vec3 horiz=fwdH+u_right*(ndc.x*u_tanHalfX);
  float uu=fract(atan(-horiz.z,horiz.x)/(2.0*PI)*4.0);
  float texY=100.0-(ndc.y*160.0*u_tanHalfY+128.0*u_forward.y);
  float rawV=texY/sz.y;
  float vv=clamp(rawV,0.0,1.0);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(u_skyLayer * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(u_skyLayer * 2 + 1, 0), 0);
  vec3 rgb;
  if(u_useUpscaled != 0 && hdMeta.x >= 0.0) {
    vec3 hdRgb = textureLod(u_hdAtlas, vec3(hdRect.xy + vec2(uu, vv) * hdRect.zw, hdMeta.x), 0.0).rgb;
    rgb = applyDoomPaletteTint(hdRgb, u_paletteRow);
  } else {
    ivec2 maxTexel=ivec2(sz)-ivec2(1);
    ivec2 texel=clamp(ivec2(int(floor(uu*sz.x)),int(floor(texY))),ivec2(0),maxTexel);
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,u_skyLayer),0).rg;
    rgb=texelFetch(u_palette,ivec2(int(idx.r),u_paletteRow),0).rgb;
    if(rawV<0.08){
      vec3 cap=vec3(0.0);
      for(int k=0;k<8;k++){
        uvec2 ci=texelFetch(u_atlas,ivec3(ivec2(int((float(k)+0.5)*0.125*sz.x),0),u_skyLayer),0).rg;
        cap+=texelFetch(u_palette,ivec2(int(ci.r),u_paletteRow),0).rgb;
      }
      rgb=mix(rgb,cap*0.125,smoothstep(0.08,-0.08,rawV));
    }
  }
  fragColor=vec4(rgb,1.0);
  ${e?"o_nd = vec4(0.0, 0.0, 0.0, 20000.0); o_meta = uvec4(uint(uu * 65535.0), uint(vv * 65535.0), 0u, 0u);":""}
}`,ac=e=>`#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in float a_layer;
layout(location=2) in float a_flip; layout(location=3) in float a_light;
uniform mat4 u_mvp; uniform vec3 u_camRight; uniform sampler2D u_texInfo;
out vec2 v_uv; flat out float v_light; out float v_depth; flat out int v_layer;
out vec3 v_wpos; flat out int v_mirror; flat out int v_fullbright;
${e?"flat out vec3 v_nrm; flat out int v_meta; flat out int v_type;":""}
void main(){
  vec4 info=texelFetch(u_texInfo,ivec2(int(a_layer),0),0);
  vec2 size=info.xy; float leftOff=info.z, topOff=info.w;
  float top=a_pos.y+topOff, bottom=top-size.y, left=-leftOff, right=left+size.x;
  ivec2 corners[6]=ivec2[6](ivec2(0,0),ivec2(1,0),ivec2(1,1),ivec2(0,0),ivec2(1,1),ivec2(0,1));
  ivec2 cs=corners[gl_VertexID];
  int flags=int(a_flip);
  vec2 uv=vec2(float(cs.x),float(cs.y));
  if((flags&1)!=0) uv.x=1.0-uv.x;
  float x=cs.x==1?right:left; float y=cs.y==1?bottom:top;
  vec3 world=vec3(a_pos.x,0.0,a_pos.z)+u_camRight*x+vec3(0.0,y,0.0);
  vec4 c=u_mvp*vec4(world,1.0); gl_Position=c;
  v_uv=uv; v_light=a_light; v_depth=c.w; v_layer=int(a_layer);
  v_wpos=world; v_mirror=flags&1; v_fullbright=(a_light<0.0)?1:0;
  ${e?"v_nrm=normalize(cross(u_camRight, vec3(0.0,1.0,0.0))); v_meta=((flags>>2)&7) | ((flags&1)<<3) | (((flags>>5)&7)<<4); v_type=(flags>>8)&255;":""}  // unit normal; category/type/flip -> rgba16uint meta
}`,xh=e=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_colormap;
uniform sampler2D u_palette; uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
in vec2 v_uv; flat in float v_light; in float v_depth; flat in int v_layer; ${kr(e)}
${e?"flat in vec3 v_nrm; flat in int v_meta; flat in int v_type;":""}
${br}
void main(){
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int row;
  if(u_fixedMap>=0) row=u_fixedMap;
  else if(v_light<0.0) row=0;
  else {
    int lightnum=clamp(int(round(v_light))+int(round(u_extralight)),0,15);
    int j=int(clamp(floor(2560.0/max(v_depth,1.0)),0.0,47.0));
    row=clamp((15-lightnum)*4-(j/2),0,31);
  }
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(v_layer * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(v_layer * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  vec3 rgb;
  if(useHd) {
    vec2 halfTexel = vec2(0.5) / max(hdMeta.zw, vec2(1.0));
    vec2 sampleUV = hdRect.xy + clamp(v_uv, halfTexel, vec2(1.0) - halfTexel) * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    if(hdTex.a < 0.5) discard;
    rgb = applyDoomShade(hdTex.rgb, row, u_paletteRow);
  } else {
    vec2 size=texelFetch(u_texInfo,ivec2(v_layer,0),0).xy;
    ivec2 texel=ivec2(clamp(v_uv*size,vec2(0.0),size-vec2(1.0)));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,v_layer),0).rg;
    if(idx.g==0u) discard;
    uint remap=texelFetch(u_colormap,ivec2(int(idx.r),row),0).r;
    rgb=texelFetch(u_palette,ivec2(int(remap),u_paletteRow),0).rgb;
  }
  fragColor=vec4(rgb,1.0);
  ${e?"o_nd=vec4(v_nrm, v_depth); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), uint(v_type), uint(v_meta));":""}
}`,bh=e=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo;
uniform sampler2D u_palette; uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
uniform vec3 u_camRight;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform sampler2DArray u_pbrNormalAtlas; uniform sampler2DArray u_pbrOrmAtlas; uniform sampler2DArray u_pbrEmiAtlas;
uniform sampler2D u_pbrInfo;
in vec2 v_uv; flat in float v_light; in float v_depth; flat in int v_layer;
in vec3 v_wpos; flat in int v_mirror; flat in int v_fullbright; ${kr(e)}
${e?"flat in vec3 v_nrm; flat in int v_meta; flat in int v_type;":""}
${br}
${mo}
void main(){
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int row;
  if(u_fixedMap>=0) row=u_fixedMap;
  else if(v_light<0.0) row=0;
  else {
    int lightnum=clamp(int(round(v_light))+int(round(u_extralight)),0,15);
    int j=int(clamp(floor(2560.0/max(v_depth,1.0)),0.0,47.0));
    row=clamp((15-lightnum)*4-(j/2),0,31);
  }
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(v_layer * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(v_layer * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  vec3 baseAlbedo;
  if(useHd) {
    vec2 halfTexel = vec2(0.5) / max(hdMeta.zw, vec2(1.0));
    vec2 sampleUV = hdRect.xy + clamp(v_uv, halfTexel, vec2(1.0) - halfTexel) * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    if(hdTex.a < 0.5) discard;
    baseAlbedo = hdTex.rgb;
  } else {
    vec2 size=texelFetch(u_texInfo,ivec2(v_layer,0),0).xy;
    ivec2 texel=ivec2(clamp(v_uv*size,vec2(0.0),size-vec2(1.0)));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,v_layer),0).rg;
    if(idx.g==0u) discard;
    baseAlbedo = texelFetch(u_palette, ivec2(int(idx.r), 0), 0).rgb;
  }
  vec4 pRect = texelFetch(u_pbrInfo, ivec2(v_layer * 2, 0), 0);
  vec4 pMeta = texelFetch(u_pbrInfo, ivec2(v_layer * 2 + 1, 0), 0);
  vec3 nSample = vec3(0.5, 0.5, 1.0);
  vec3 pbrOrm = vec3(1.0, 0.72, 0.0);
  vec3 pbrEmi = vec3(0.0);
  if(pMeta.x >= 0.0) {
    vec2 halfTexel = vec2(0.5) / max(pMeta.zw, vec2(1.0));
    vec2 pUv = pRect.xy + clamp(v_uv, halfTexel, vec2(1.0) - halfTexel) * pRect.zw;
    vec2 pDx = duvdx * pRect.zw;
    vec2 pDy = duvdy * pRect.zw;
    nSample = textureGrad(u_pbrNormalAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    pbrOrm = textureGrad(u_pbrOrmAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    if((int(pMeta.y + 0.5) & PBR_FLAG_EMISSIVE) != 0) {
      pbrEmi = textureGrad(u_pbrEmiAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    }
  }
  vec3 pbrN = perturbNormalSprite(u_camRight, u_pbrCamPos - v_wpos, v_mirror, nSample);
  bool isFb = (v_fullbright != 0) || (u_fixedMap == 1);
  vec3 rgb = shadeDoomPbr(baseAlbedo, pbrN, v_wpos, pbrOrm, pbrEmi, row, u_paletteRow, isFb);
  fragColor=vec4(rgb,1.0);
  ${e?"o_nd=vec4(v_nrm, v_depth); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), uint(v_type), uint(v_meta));":""}
}`,_h=e=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo;
uniform sampler2D u_fuzzBg; uniform int u_fuzzTick;
in vec2 v_uv; flat in float v_light; in float v_depth; flat in int v_layer; ${kr(e)}
${e?"flat in vec3 v_nrm; flat in int v_meta; flat in int v_type;":""}
const int FUZZ_DY[50] = int[50](${Wc.join(", ")});
const float FUZZ_DARKEN[50] = float[50](${Zc.join(", ")});
void main(){
  vec2 size=texelFetch(u_texInfo,ivec2(v_layer,0),0).xy;
  ivec2 texel=ivec2(clamp(v_uv*size,vec2(0.0),size-vec2(1.0)));
  uvec2 idx=texelFetch(u_atlas,ivec3(texel,v_layer),0).rg;
  if(idx.g==0u) discard;
  ivec2 texSize=textureSize(u_fuzzBg,0);
  float cellSize=max(1.0,float(texSize.y)/200.0);
  uint vx=uint(max(0.0,gl_FragCoord.x)/cellSize);
  uint vy=uint(max(0.0,float(texSize.y)-gl_FragCoord.y)/cellSize);
  uint colHash=(vx*1664525u+1013904223u)^(uint(u_fuzzTick)*2246822519u);
  uint phase=(colHash^(colHash>>16u))%50u;
  int fuzzIdx=int((vy+phase)%50u);
  int dyPx=int(round(float(FUZZ_DY[fuzzIdx])*cellSize));
  int px=clamp(int(gl_FragCoord.x),0,texSize.x-1);
  int py=clamp(int(gl_FragCoord.y)-dyPx,0,texSize.y-1);
  vec3 bg=texelFetch(u_fuzzBg,ivec2(px,py),0).rgb;
  fragColor=vec4(bg*FUZZ_DARKEN[fuzzIdx],1.0);
  ${e?"o_nd=vec4(v_nrm, v_depth); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), uint(v_type), uint(v_meta));":""}
}`,vh=`#version 300 es
precision highp float;
layout(location=0) in vec4 a_rect; layout(location=1) in vec4 a_meta;
uniform vec2 u_hudScale;
out vec2 v_uv; out vec2 v_virtPos;
flat out int v_layer; flat out int v_palRow; flat out int v_sid; flat out int v_cmapRow; flat out int v_fuzz;
void main(){
  vec2 corners[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
  vec2 corner=corners[gl_VertexID];
  vec2 px=a_rect.xy+corner*a_rect.zw;
  vec2 ndc=vec2((px.x/${Fn}.0*2.0-1.0)*u_hudScale.x, (1.0-px.y/${yn}.0*2.0)*u_hudScale.y);
  gl_Position=vec4(ndc, 0.0, 1.0);
  int packedLayer=int(a_meta.x);
  int packedPal=int(a_meta.y);
  v_uv=vec2(corner.x, corner.y*a_meta.w);
  v_virtPos=px;
  v_layer=packedLayer&0xffff; v_sid=packedLayer>>16;
  v_palRow=packedPal&0xff; v_fuzz=(packedPal>>8)&1;
  v_cmapRow=int(a_meta.z);
}`,yh=e=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_sizes; uniform sampler2D u_palette;
uniform highp usampler2D u_colormap; uniform uint u_fuzzTick;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform sampler2DArray u_pbrNormalAtlas; uniform sampler2DArray u_pbrOrmAtlas; uniform sampler2DArray u_pbrEmiAtlas;
uniform sampler2D u_pbrInfo; uniform int u_usePbr;
uniform float u_hudYaw; uniform float u_hudPlayerLight; uniform float u_hudExtraLight;
in vec2 v_uv; in vec2 v_virtPos;
flat in int v_layer; flat in int v_palRow; flat in int v_sid; flat in int v_cmapRow; flat in int v_fuzz; ${kr(e)}
${br}
${Ec}
void main(){
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(v_layer * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(v_layer * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  // PBR Render Packs shade metallic panels + weapons; fuzzed (Partial Invisibility)
  // and Invulnerability (COLORMAP row 32) weapon frames keep the vanilla paths.
  vec4 pRect = texelFetch(u_pbrInfo, ivec2(v_layer * 2, 0), 0);
  vec4 pMeta = texelFetch(u_pbrInfo, ivec2(v_layer * 2 + 1, 0), 0);
  bool shadePbr = (u_usePbr != 0 && v_fuzz == 0 && v_cmapRow != 32 && pMeta.x >= 0.0 && (int(pMeta.y + 0.5) & PBR_FLAG_HUD_SHADE) != 0);
  vec3 rgb;
  float alpha=1.0;
  if(shadePbr) {
    vec3 albedo0;
    if(useHd) {
      vec2 halfTexel = vec2(0.5) / max(hdMeta.zw, vec2(1.0));
      vec2 sampleUV = hdRect.xy + clamp(v_uv, halfTexel, vec2(1.0) - halfTexel) * hdRect.zw;
      vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
      if(hdTex.a < 0.5) discard;
      albedo0 = hdTex.rgb;
    } else {
      vec2 size=texelFetch(u_sizes,ivec2(v_layer,0),0).xy;
      uvec2 idx=texelFetch(u_atlas,ivec3(ivec2(clamp(v_uv*size,vec2(0.0),size-vec2(1.0))),v_layer),0).rg;
      if(idx.g==0u) discard;
      albedo0 = texelFetch(u_palette, ivec2(int(idx.r), 0), 0).rgb;
    }
    vec2 halfTexel = vec2(0.5) / max(pMeta.zw, vec2(1.0));
    vec2 pUv = pRect.xy + clamp(v_uv, halfTexel, vec2(1.0) - halfTexel) * pRect.zw;
    vec2 pDx = duvdx * pRect.zw;
    vec2 pDy = duvdy * pRect.zw;
    vec3 nSample = textureGrad(u_pbrNormalAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    vec3 ormSample = textureGrad(u_pbrOrmAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    vec3 emiSample = vec3(0.0);
    if((int(pMeta.y + 0.5) & PBR_FLAG_EMISSIVE) != 0) {
      emiSample = textureGrad(u_pbrEmiAtlas, vec3(pUv, pMeta.x), pDx, pDy).rgb;
    }
    // Weapon psprites carry their exact vanilla COLORMAP row (fullbright flash
    // frames = row 0); map it onto the PBR key light instead of the sector uniform.
    float rowLight = v_cmapRow >= 0 ? 1.0 - float(clamp(v_cmapRow, 0, 31)) / 31.0 : u_hudPlayerLight;
    rgb = shadeHudPbr(albedo0, nSample, ormSample, emiSample, v_uv, u_hudYaw, rowLight, u_hudExtraLight, v_sid == ${7}, v_palRow);
  } else if(useHd && v_fuzz == 0) {
    vec2 halfTexel = vec2(0.5) / max(hdMeta.zw, vec2(1.0));
    vec2 sampleUV = hdRect.xy + clamp(v_uv, halfTexel, vec2(1.0) - halfTexel) * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    if(hdTex.a < 0.5) discard;
    rgb = v_cmapRow >= 0 ? applyDoomShade(hdTex.rgb, v_cmapRow, v_palRow) : applyDoomPaletteTint(hdTex.rgb, v_palRow);
  } else {
    vec2 size=texelFetch(u_sizes,ivec2(v_layer,0),0).xy;
    ivec2 texel=ivec2(clamp(v_uv*size,vec2(0.0),size-vec2(1.0)));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,v_layer),0).rg;
    if(idx.g==0u) discard;
    int palIdx=int(idx.r);
    if(v_fuzz!=0){
      uvec2 cell=uvec2(max(floor(v_virtPos),vec2(0.0)));
      uint h=(cell.x*374761393u)^(cell.y*668265263u)^(u_fuzzTick*2147483647u);
      uint n=(h^(h>>13u))*1274126177u;
      float grain=float((n>>24u)&255u)/255.0;
      int darkRow=clamp(18+int(grain*14.0),18,31);
      palIdx=int(texelFetch(u_colormap,ivec2(palIdx,darkRow),0).r);
      alpha=0.28+grain*0.56;
    } else if(v_cmapRow>=0){
      palIdx=int(texelFetch(u_colormap,ivec2(palIdx,v_cmapRow),0).r);
    }
    rgb=texelFetch(u_palette,ivec2(palIdx,v_palRow),0).rgb;
  }
  fragColor=vec4(rgb,alpha);
  ${e?"o_nd=vec4(0.0,0.0,0.0,0.0); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), 0u, uint(v_sid));":""}
}`,Ah=new Set(["STBAR","STARMS","STFB0"]);function x5(e,t,r={}){let n=e.getContext("webgl2",{antialias:!1,alpha:!1})??(()=>{throw new Error("WebGL2 not available in this browser")})(),a=!!r.postProcessFactory;a&&!n.getExtension("EXT_color_buffer_float")&&console.warn("EXT_color_buffer_float unavailable \u2014 post-process G-buffer may fail"),n.pixelStorei(n.UNPACK_ALIGNMENT,1);let o=a?n.getExtension("OES_draw_buffers_indexed"):null,i=t.lump("PLAYPAL"),s=t.lump("COLORMAP"),l=Math.floor(i.length/(256*3)),c=bl(i,0,l),f=Kn(n,n.RGBA8,n.RGBA,n.UNSIGNED_BYTE,256,l,c),d=Math.floor(s.length/256),p=Kn(n,n.R8UI,n.RED_INTEGER,n.UNSIGNED_BYTE,256,d,s.subarray(0,256*d)),m=[["u_atlas",0],["u_texInfo",1],["u_sizes",1],["u_texTrans",2],["u_sectorLight",3],["u_colormap",4],["u_palette",5],["u_hdAtlas",6],["u_fuzzBg",6],["u_hdInfo",7],["u_pbrNormalAtlas",8],["u_pbrOrmAtlas",9],["u_pbrEmiAtlas",10],["u_pbrInfo",11]],S=(P,$)=>{let Y=Ir(n,P,$);n.useProgram(Y);for(let[le,ne]of m){let de=n.getUniformLocation(Y,le);de!==null&&n.uniform1i(de,ne)}return{prog:Y,mvp:n.getUniformLocation(Y,"u_mvp"),fixedMap:n.getUniformLocation(Y,"u_fixedMap"),paletteRow:n.getUniformLocation(Y,"u_paletteRow"),extralight:n.getUniformLocation(Y,"u_extralight"),useUpscaled:n.getUniformLocation(Y,"u_useUpscaled"),usePbr:n.getUniformLocation(Y,"u_usePbr"),pbrCamPos:n.getUniformLocation(Y,"u_pbrCamPos"),pbrParams:n.getUniformLocation(Y,"u_pbrParams"),pbrLightPosRad:n.getUniformLocation(Y,"u_pbrLightPosRad[0]"),pbrLightColInt:n.getUniformLocation(Y,"u_pbrLightColInt[0]"),camRight:n.getUniformLocation(Y,"u_camRight"),fuzzTick:n.getUniformLocation(Y,"u_fuzzTick"),right:n.getUniformLocation(Y,"u_right"),forward:n.getUniformLocation(Y,"u_forward"),tanHalfX:n.getUniformLocation(Y,"u_tanHalfX"),tanHalfY:n.getUniformLocation(Y,"u_tanHalfY"),vpRect:n.getUniformLocation(Y,"u_vpRect"),skyLayer:n.getUniformLocation(Y,"u_skyLayer"),hudScale:n.getUniformLocation(Y,"u_hudScale"),hudYaw:n.getUniformLocation(Y,"u_hudYaw"),hudPlayerLight:n.getUniformLocation(Y,"u_hudPlayerLight"),hudExtraLight:n.getUniformLocation(Y,"u_hudExtraLight")}},x=S(dh,ph(a)),g=S(Xo(a,a),h5(a,!1)),u=S(Xo(a,a),h5(a,!0)),h=S(Xo(a,!0),S5(a,!1)),_=S(Xo(a,!0),S5(a,!0)),v=a?null:S(Xo(!1,!0),hh()),F=S(Sh,g5(a)),H=S(gh,g5(a)),te=S(ac(a),xh(a)),O=S(ac(a),bh(a)),y=S(ac(a),_h(a)),T=S(vh,yh(a)),B=!0,E=m5(n),Se=d5(n,a),C=r.postProcessFactory?r.postProcessFactory(n):null,U=p5(t,po(t)),G=new Map;for(let P=0;P<U.length;P++)G.set(U[P].name,P);let X=new Set(xl()),Q=n.getExtension("EXT_texture_filter_anisotropic"),Ee=Q?Math.min(4,n.getParameter(Q.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1,M=new fi,N=(P,$,Y,le)=>{let ne=n.createTexture();return n.bindTexture(n.TEXTURE_2D_ARRAY,ne),n.texStorage3D(n.TEXTURE_2D_ARRAY,1,n.RGBA8,1,1,1),n.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,1,1,1,n.RGBA,n.UNSIGNED_BYTE,new Uint8Array([P,$,Y,le])),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MAG_FILTER,n.LINEAR),ne},k=P=>Kn(n,n.RGBA32F,n.RGBA,n.FLOAT,P.length/4,1,P),j=(P,$,Y,le=!0)=>{let ne=Tc(P,$,co,Y),de=n.createTexture();n.bindTexture(n.TEXTURE_2D_ARRAY,de),n.texStorage3D(n.TEXTURE_2D_ARRAY,co,n.RGBA8,P.pageSize,P.pageSize,P.pageCount);for(let V=0;V<ne.length;V++)for(let fe=0;fe<ne[V].levels.length;fe++){let he=ne[V].levels[fe];n.texSubImage3D(n.TEXTURE_2D_ARRAY,fe,0,0,V,he.width,he.height,1,n.RGBA,n.UNSIGNED_BYTE,he)}return n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MAX_LEVEL,co-1),le&&Q&&Ee>1&&n.texParameterf(n.TEXTURE_2D_ARRAY,Q.TEXTURE_MAX_ANISOTROPY_EXT,Ee),de},I=N(0,0,0,0),K=N(128,128,255,255),oe=N(255,192,0,255),Z=N(0,0,0,255),D=null,ee=k(sn(1)),se=null,Ne=null,ue=k(sn(1)),Re=null,Ge=k(sn(1)),Xe=null,nt=new Map,Ie=null,Te=k(sn(1)),rt=k(sn(1)),z=k(sn(1)),pe=[],ge=0,ke=0,Ke=!1,qe=!1,We="off",yt=0,Le=new Set,De=()=>{for(let P of Le)P(qe,We)},Fe=!1,Ae=!1,Me="off",Ve=null,Yt=0,ce=new Set,gt=()=>{for(let P of ce)P(Ae,Me)},xt=new Float32Array(3),mn=new Float32Array(4),Dr=new Float32Array(kt*4),Xa=new Float32Array(kt*4),Fr=0,Qo=0,Jo=.8,qa=0,Nn=P=>{let $=nt.get(P);return $||($={loader:new di(P),spriteSet:null,hudSet:null,sharedPromise:null},nt.set(P,$)),$},jn=(P,$)=>{let Y=sn(P+U.length);return $&&Y.set($,P*8),Y},fr=(P,$,Y)=>{n.activeTexture(n.TEXTURE6),n.bindTexture(n.TEXTURE_2D_ARRAY,$??I),n.activeTexture(n.TEXTURE7),n.bindTexture(n.TEXTURE_2D,Y),P.useUpscaled!==null&&n.uniform1i(P.useUpscaled,qe?1:0)},xn=P=>{P.pbrCamPos!==null&&n.uniform3fv(P.pbrCamPos,xt),P.pbrParams!==null&&n.uniform4fv(P.pbrParams,mn),Fr>0&&(P.pbrLightPosRad!==null&&n.uniform4fv(P.pbrLightPosRad,Dr.subarray(0,Fr*4)),P.pbrLightColInt!==null&&n.uniform4fv(P.pbrLightColInt,Xa.subarray(0,Fr*4)))},In=(P,$)=>{n.activeTexture(n.TEXTURE8),n.bindTexture(n.TEXTURE_2D_ARRAY,P?.normalTex??K),n.activeTexture(n.TEXTURE9),n.bindTexture(n.TEXTURE_2D_ARRAY,P?.ormTex??oe),n.activeTexture(n.TEXTURE10),n.bindTexture(n.TEXTURE_2D_ARRAY,P?.emiTex??Z),n.activeTexture(n.TEXTURE11),n.bindTexture(n.TEXTURE_2D,$)},la=new Float32Array(16),$a=0,ei=-1,b=0,ae=["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...$1(),...xl(),...d4(),...Y1(),...s1(),...f1(),...g1(),...G0()],_e=[...u1(),...x1()],_t=new Map,ie=new Map,Pe=[];{let P=1,$=1,Y=new Set,le=[];for(let V of ae){if(Y.has(V)||t.checkNumForName(V)<0)continue;Y.add(V);let fe=Hr(t.lump(V));P=Math.max(P,fe.width),$=Math.max($,fe.height),le.push({n:V,img:fe,cat:X.has(V)?"sprites":"hud"})}for(let V of _e){if(Y.has(V)||t.checkNumForName(V)<0)continue;Y.add(V);let fe=ws(t.lump(V));P=Math.max(P,fe.width),$=Math.max($,fe.height),le.push({n:V,img:fe,cat:"flats"})}for(let V of[{n:I0,img:g4()},{n:Ei,img:G1()}])Y.has(V.n)||(Y.add(V.n),P=Math.max(P,V.img.width),$=Math.max($,V.img.height),le.push({n:V.n,img:V.img,cat:"hud"}));let ne=n.createTexture();n.bindTexture(n.TEXTURE_2D_ARRAY,ne),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MAG_FILTER,n.NEAREST),n.texStorage3D(n.TEXTURE_2D_ARRAY,1,n.RG8UI,P,$,le.length);let de=new Float32Array(le.length*4);for(let V=0;V<le.length;V++){let{n:fe,img:he,cat:ut}=le[V];_t.set(fe,he),ie.set(fe,V),Pe.push({layer:V,category:ut,name:fe}),de[V*4]=he.width,de[V*4+1]=he.height,n.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,V,he.width,he.height,1,n.RG_INTEGER,n.UNSIGNED_BYTE,he.data)}var bt=ne,Qe=Kn(n,n.RGBA32F,n.RGBA,n.FLOAT,le.length,1,de)}n.deleteTexture(Ge),Ge=k(sn(Pe.length)),n.deleteTexture(z),z=k(sn(Pe.length));async function mr(){if(se&&Re)return!0;Xe||(Xe=(async()=>{if(!await M.loadManifest())return!1;let Y=U.map((de,V)=>({layer:V,category:"sprites",name:de.name})),[le,ne]=await Promise.all([M.loadAndPack(U.length,Y),M.loadAndPack(Pe.length,Pe)]);return!le||!ne||le.loadedCount===0&&ne.loadedCount===0?!1:(se=j(le.layout,le.bitmaps),Ne=le.layout.infoData,Re=j(ne.layout,ne.bitmaps),n.deleteTexture(Ge),Ge=k(ne.layout.infoData),!0)})());let P=await Xe;return P||(Xe=null),P}async function ti(P){if(pe.length===0)return!0;let $=pe.map((ne,de)=>({layer:de,category:ne.category==="flats"?"flats":"walls",name:ne.name,skyWrapX:de===ge})),Y=await M.loadAndPack(pe.length,$);if(!Y||P!==ke)return!1;let le=j(Y.layout,Y.bitmaps);return P!==ke?(n.deleteTexture(le),!1):(D&&n.deleteTexture(D),D=le,n.deleteTexture(ee),ee=k(Y.layout.infoData),n.deleteTexture(ue),ue=k(jn(pe.length,Ne)),!0)}async function ca(P){let $=Nn(P);if($.spriteSet&&$.hudSet)return!0;$.sharedPromise||($.sharedPromise=(async()=>{if(!await $.loader.loadManifest())return!1;let ne=U.map((he,ut)=>({layer:ut,category:"sprites",name:he.name})),de=[];for(let he of Pe)!X.has(he.name)&&!Ah.has(he.name)||de.push({layer:he.layer,category:he.category,name:he.name,hudShade:!0});let[V,fe]=await Promise.all([$.loader.loadAndPack(U.length,ne),$.loader.loadAndPack(Pe.length,de)]);return!V||V.loadedCount===0||!fe?!1:($.spriteSet={manifestUrl:P,normalTex:j(V.layout,V.normalBitmaps,"#8080ff",!0),ormTex:j(V.layout,V.ormBitmaps,"#ffc000",!1),emiTex:V.emissiveCount>0?j(V.layout,V.emissiveBitmaps,"#000000",!1):N(0,0,0,255),infoData:V.layout.infoData},$.hudSet={manifestUrl:P,normalTex:j(fe.layout,fe.normalBitmaps,"#8080ff",!1),ormTex:j(fe.layout,fe.ormBitmaps,"#ffc000",!1),emiTex:fe.emissiveCount>0?j(fe.layout,fe.emissiveBitmaps,"#000000",!1):N(0,0,0,255),infoData:fe.layout.infoData},!0)})());let Y=await $.sharedPromise;return Y||($.sharedPromise=null),Y}async function Qa(P,$){if(pe.length===0)return!0;let Y=Nn(P),le=pe.map((he,ut)=>({layer:ut,category:he.category==="flats"?"flats":"walls",name:he.name,skyWrapX:ut===ge,liquid:he.category==="flats"&&hi(he.name)})),ne=await Y.loader.loadAndPack(pe.length,le);if(!ne||ne.loadedCount===0||$!==ke)return!1;let de=j(ne.layout,ne.normalBitmaps,"#8080ff",!0),V=j(ne.layout,ne.ormBitmaps,"#ffc000",!1),fe=ne.emissiveCount>0?j(ne.layout,ne.emissiveBitmaps,"#000000",!1):N(0,0,0,255);return $!==ke?(n.deleteTexture(de),n.deleteTexture(V),n.deleteTexture(fe),!1):(Ie&&(n.deleteTexture(Ie.normalTex),n.deleteTexture(Ie.ormTex),n.deleteTexture(Ie.emiTex)),Ie={manifestUrl:P,normalTex:de,ormTex:V,emiTex:fe,infoData:ne.layout.infoData},n.deleteTexture(Te),Te=k(ne.layout.infoData),n.deleteTexture(rt),rt=k(jn(pe.length,Y.spriteSet?.infoData??null)),!0)}let ni={get enabled(){return qe},get status(){return We},get manifest(){return M.manifest},async setEnabled(P){let $=++yt;if(Ke=P,!P)return qe=!1,We="off",De(),!1;if(qe&&We==="on"&&(pe.length===0||D))return!0;We="loading",De();let Y=await mr();return $!==yt||!Ke?!1:Y?(pe.length>0&&!D&&await ti(ke),$!==yt||!Ke?!1:(qe=!0,We="on",De(),!0)):(qe=!1,We="error",De(),!1)},toggle(){return this.setEnabled(!Ke)},onChange(P){return Le.add(P),()=>{Le.delete(P)}}},Rs={get enabled(){return Ae},get status(){return Me},get activeManifestUrl(){return Ve},get manifest(){return Ve?Nn(Ve).loader.manifest:null},async setConfig(P){let $=++Yt;if(Fe=P.enabled,!P.enabled)return Ae=!1,Me="off",gt(),!0;let Y=P.manifestUrl??uo,le=Ve;if(Ve=Y,Ae&&Me==="on"&&le===Y&&(pe.length===0||Ie?.manifestUrl===Y))return!0;Me="loading",gt();let ne=await ca(Y);if($!==Yt||!Fe)return!1;if(!ne)return Ae=!1,Me="error",gt(),!1;if(pe.length>0&&Ie?.manifestUrl!==Y){let V=await Qa(Y,ke);if($!==Yt||!Fe)return!1;if(!V)return Ae=!1,Me="error",gt(),!1}else pe.length>0&&(n.deleteTexture(rt),rt=k(jn(pe.length,Nn(Y).spriteSet?.infoData??null)));let de=Nn(Y).hudSet;return de&&(n.deleteTexture(z),z=k(de.infoData)),Ae=!0,Me="on",gt(),!0},onChange(P){return ce.add(P),()=>{ce.delete(P)}}},vt=null,It=null,bn=null,at=null,Or=null,Ja=null,Xn=null,Ur=null,dr=0,Mt=0,Tt=0,dn=0,pr=0,hr=0,Gr=0,ri=0,Rt=0,ht=0,_n=0,xe=0,Ue=1,St=1,Sr=0,eo=0,to=1,ai=1,ua=1,fa=1,gr=0,no=null,ro=null,ao=null,oo=null,io=null,so=null,c6=n.createVertexArray(),lc=n.createVertexArray(),cc=n.createBuffer(),oi=0,uc=n.createVertexArray(),fc=n.createBuffer(),ii=0,si=new Float32Array(512*8);n.bindVertexArray(uc),n.bindBuffer(n.ARRAY_BUFFER,fc),n.enableVertexAttribArray(0),n.vertexAttribDivisor(0,1),n.vertexAttribPointer(0,4,n.FLOAT,!1,32,0),n.enableVertexAttribArray(1),n.vertexAttribDivisor(1,1),n.vertexAttribPointer(1,4,n.FLOAT,!1,32,16),n.bindVertexArray(null),n.bindVertexArray(lc),n.bindBuffer(n.ARRAY_BUFFER,cc);for(let P=0;P<4;P++)n.enableVertexAttribArray(P),n.vertexAttribDivisor(P,1);n.bindVertexArray(null);function li(P,$,Y,le=n.LINEAR){let ne=n.createTexture();return n.bindTexture(n.TEXTURE_2D,ne),n.texImage2D(n.TEXTURE_2D,0,P,Rt,ht,0,$,Y,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,le),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,le),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),ne}function mc(){let P=Math.min(window.devicePixelRatio,2);Rt=e.width=Math.max(1,Math.floor(e.clientWidth*P)),ht=e.height=Math.max(1,Math.floor(e.clientHeight*P)),E.resize(Rt,ht),so&&n.deleteTexture(so),so=li(n.RGBA8,n.RGBA,n.UNSIGNED_BYTE,n.NEAREST),C&&(ro&&n.deleteTexture(ro),ao&&n.deleteTexture(ao),oo&&n.deleteTexture(oo),io&&n.deleteRenderbuffer(io),no&&n.deleteFramebuffer(no),ro=li(n.RGBA8,n.RGBA,n.UNSIGNED_BYTE),ao=li(n.RGBA16F,n.RGBA,n.HALF_FLOAT),oo=li(n.RGBA16UI,n.RGBA_INTEGER,n.UNSIGNED_SHORT,n.NEAREST),io=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,io),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT24,Rt,ht),no=n.createFramebuffer(),n.bindFramebuffer(n.FRAMEBUFFER,no),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ro,0),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT1,n.TEXTURE_2D,ao,0),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT2,n.TEXTURE_2D,oo,0),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,io),n.bindFramebuffer(n.FRAMEBUFFER,null),C.setInputs(ro,ao,oo))}function u6(P){let $=1,Y=1;for(let ne of P)$=Math.max($,ne.width),Y=Math.max(Y,ne.height);vt&&n.deleteTexture(vt),vt=n.createTexture(),n.bindTexture(n.TEXTURE_2D_ARRAY,vt),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MAG_FILTER,n.NEAREST),n.texStorage3D(n.TEXTURE_2D_ARRAY,1,n.RG8UI,$,Y,P.length);let le=new Float32Array(P.length*4);for(let ne=0;ne<P.length;ne++){let de=P[ne];le[ne*4]=de.width,le[ne*4+1]=de.height,le[ne*4+2]=de.leftOffset,le[ne*4+3]=de.topOffset,n.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ne,de.width,de.height,1,n.RG_INTEGER,n.UNSIGNED_BYTE,de.data)}It&&n.deleteTexture(It),It=Kn(n,n.RGBA32F,n.RGBA,n.FLOAT,P.length,1,le)}function dc(){n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D_ARRAY,vt),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,It),n.activeTexture(n.TEXTURE4),n.bindTexture(n.TEXTURE_2D,p),n.activeTexture(n.TEXTURE5),n.bindTexture(n.TEXTURE_2D,f)}return mc(),{clipZeroToOne:!1,patchOf:_t,get width(){return Rt},get height(){return ht},automap:Se,postProcess:C??void 0,upscaled:ni,pbr:Rs,setPbrLighting(P,$,Y,le,ne,de=0,V=.8,fe=0){if(Qo=de,Jo=V,qa=fe,!Ae){Fr=0;return}xt[0]=P[0],xt[1]=P[1],xt[2]=P[2];let he=Math.min(le,kt);Fr=he,mn[0]=he,mn[1]=ne,mn[2]=1,mn[3]=0;for(let ut=0;ut<he;ut++){let dt=ut*4;Dr[dt]=$[dt],Dr[dt+1]=$[dt+1],Dr[dt+2]=$[dt+2];let en=Math.max($[dt+3],1);Dr[dt+3]=1/(en*en)}he>0&&Xa.set(Y.subarray(0,he*4),0)},spriteLayerOf(P){let $=G.get(P);return $===void 0?void 0:ri+$},resize:mc,setLevel(P,$){ke++,Gr=$,hr=P.textures.length,ri=P.textures.length,dr=P.count,Mt=P.opaqueCount,Tt=P.liquidCount,dn=P.maskedCount,pr=P.skyCount,pe=P.textures,ge=P.skyLayer,D&&(n.deleteTexture(D),D=null),n.deleteTexture(ee),ee=k(sn(P.textures.length)),n.deleteTexture(ue),ue=k(jn(P.textures.length,Ne)),Ie&&(n.deleteTexture(Ie.normalTex),n.deleteTexture(Ie.ormTex),n.deleteTexture(Ie.emiTex),Ie=null);let Y=Ve?Nn(Ve).spriteSet?.infoData??null:null;if(n.deleteTexture(Te),Te=k(sn(P.textures.length)),n.deleteTexture(rt),rt=k(jn(P.textures.length,Y)),u6([...P.textures,...U]),Ke){let de=ke;mr().then(V=>{V&&Ke&&de===ke&&ti(de)})}if(Fe&&Ve){let de=ke,V=Ve;ca(V).then(fe=>{fe&&Fe&&Ve===V&&de===ke&&Qa(V,de)})}Or||(Or=n.createVertexArray(),Ja=n.createBuffer()),n.bindVertexArray(Or),n.bindBuffer(n.ARRAY_BUFFER,Ja),n.bufferData(n.ARRAY_BUFFER,P.vertices,n.STATIC_DRAW);let le=Qs(a);n.enableVertexAttribArray(0),n.vertexAttribPointer(0,3,n.FLOAT,!1,le,0),n.enableVertexAttribArray(1),n.vertexAttribPointer(1,2,n.FLOAT,!1,le,12),n.enableVertexAttribArray(2),n.vertexAttribPointer(2,1,n.FLOAT,!1,le,20),n.enableVertexAttribArray(3),n.vertexAttribPointer(3,1,n.FLOAT,!1,le,24),n.enableVertexAttribArray(4),n.vertexAttribPointer(4,1,n.FLOAT,!1,le,28),a&&(n.enableVertexAttribArray(5),n.vertexAttribPointer(5,1,n.FLOAT,!1,le,32)),Xn||(Xn=n.createVertexArray(),Ur=n.createBuffer()),n.bindVertexArray(Xn),n.bindBuffer(n.ARRAY_BUFFER,Ur),n.bufferData(n.ARRAY_BUFFER,P.skyVertices,n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,3,n.FLOAT,!1,12,0),n.bindVertexArray(null);let ne=new Uint32Array(hr);for(let de=0;de<hr;de++)ne[de]=de;at&&n.deleteTexture(at),at=Kn(n,n.R32UI,n.RED_INTEGER,n.UNSIGNED_INT,hr,1,ne),bn&&n.deleteTexture(bn),bn=Kn(n,n.R32F,n.RED,n.FLOAT,Gr,1,new Float32Array(Gr))},updateGeometry(P){dr=P.count,Mt=P.opaqueCount,Tt=P.liquidCount,dn=P.maskedCount,pr=P.skyCount,n.bindVertexArray(Or),n.bindBuffer(n.ARRAY_BUFFER,Ja),n.bufferData(n.ARRAY_BUFFER,P.vertices,n.STATIC_DRAW),n.bindVertexArray(Xn),n.bindBuffer(n.ARRAY_BUFFER,Ur),n.bufferData(n.ARRAY_BUFFER,P.skyVertices,n.STATIC_DRAW),n.bindVertexArray(null)},setGamma(P){let $=bl(i,P,l);n.bindTexture(n.TEXTURE_2D,f),n.texSubImage2D(n.TEXTURE_2D,0,0,0,256,l,n.RGBA,n.UNSIGNED_BYTE,$)},setViewRect(P,$,Y,le){if(Rt<=0||ht<=0)return;let ne=Rt*ua,de=ht*fa,V=(Rt-ne)*.5,fe=(ht-de)*.5,he=Math.max(0,Math.min(Rt-1,Math.round(V+P/320*ne))),ut=Math.max(0,Math.min(ht-1,Math.round(fe+$/200*de))),dt=Math.max(he+1,Math.min(Rt,Math.round(V+(P+Y)/320*ne))),en=Math.max(ut+1,Math.min(ht,Math.round(fe+($+le)/200*de)));_n=he,xe=ut,Ue=dt-he,St=en-ut;let vn=ht-en;n.enable(n.SCISSOR_TEST),n.viewport(he,vn,dt-he,en-ut),n.scissor(he,vn,dt-he,en-ut)},resetViewRect(){n.disable(n.SCISSOR_TEST),_n=Sr,xe=eo,Ue=to,St=ai,n.viewport(0,0,Rt,ht)},isMelting:()=>E.melting(),requestWipe:()=>E.request(),beginFrame(P){C?(E.capture(),n.bindFramebuffer(n.FRAMEBUFFER,no),n.drawBuffers([n.COLOR_ATTACHMENT0,n.COLOR_ATTACHMENT1,n.COLOR_ATTACHMENT2])):E.beginScene(),n.disable(n.SCISSOR_TEST),n.viewport(0,0,Rt,ht),n.disable(n.BLEND),n.depthMask(!0),C?(n.clearBufferfv(n.COLOR,0,[P?1:0,0,P?1:0,1]),n.clearBufferfv(n.COLOR,1,[0,0,0,0]),n.clearBufferuiv(n.COLOR,2,[0,0,0,0]),n.clearBufferfv(n.DEPTH,0,[1])):(n.clearColor(P?1:0,0,P?1:0,1),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT))},setViewport(P,$,Y,le,ne,de,V){_n=P,xe=$,Ue=Y,St=le,Sr=P,eo=$,to=Y,ai=le,ua=ne,fa=de,gr=V>>>0},hudBeginFrame:()=>{},drawSky(P,$,Y,le,ne,de,V,fe){let he=ht-xe-St;n.viewport(_n,he,Ue,St),n.disable(n.BLEND),n.enable(n.DEPTH_TEST),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D_ARRAY,vt),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,It),n.activeTexture(n.TEXTURE5),n.bindTexture(n.TEXTURE_2D,f),n.activeTexture(n.TEXTURE6),n.bindTexture(n.TEXTURE_2D_ARRAY,D??I),n.activeTexture(n.TEXTURE7),n.bindTexture(n.TEXTURE_2D,ee);let ut=dt=>{n.uniform3fv(dt.right,$),n.uniform3fv(dt.forward,le),n.uniform1f(dt.tanHalfX,ne),n.uniform1f(dt.tanHalfY,de),n.uniform4f(dt.vpRect,_n,he,Ue,St),n.uniform1i(dt.skyLayer,V),n.uniform1i(dt.paletteRow,fe),n.uniform1i(dt.useUpscaled,qe?1:0)};pr>0&&(n.depthFunc(n.LESS),n.depthMask(!0),n.enable(n.CULL_FACE),n.cullFace(n.BACK),n.frontFace(n.CCW),n.useProgram(F.prog),n.uniformMatrix4fv(F.mvp,!1,P),ut(F),n.bindVertexArray(Xn),n.drawArrays(n.TRIANGLES,0,pr),n.disable(n.CULL_FACE)),n.depthFunc(n.LEQUAL),n.depthMask(!1),n.useProgram(H.prog),ut(H),n.bindVertexArray(c6),n.drawArrays(n.TRIANGLES,0,3),n.depthMask(!0),n.depthFunc(n.LESS)},drawWorld(P,$,Y,le,ne,de){n.viewport(_n,ht-xe-St,Ue,St),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,at),n.texSubImage2D(n.TEXTURE_2D,0,0,0,hr,1,n.RED_INTEGER,n.UNSIGNED_INT,de),n.activeTexture(n.TEXTURE3),n.bindTexture(n.TEXTURE_2D,bn),n.texSubImage2D(n.TEXTURE_2D,0,0,0,Gr,1,n.RED,n.FLOAT,ne),dc(),n.activeTexture(n.TEXTURE6),n.bindTexture(n.TEXTURE_2D_ARRAY,D??I),n.activeTexture(n.TEXTURE7),n.bindTexture(n.TEXTURE_2D,ee),n.enable(n.DEPTH_TEST),n.depthFunc(n.LESS),n.depthMask(!0),n.disable(n.BLEND),n.bindVertexArray(Or);let V=he=>{n.useProgram(he.prog),n.uniformMatrix4fv(he.mvp,!1,P),n.uniform1i(he.fixedMap,Y),n.uniform1i(he.paletteRow,$),n.uniform1f(he.extralight,le),n.uniform1i(he.useUpscaled,qe?1:0)},fe=Mt+Tt;if(!Ae)fe>0&&(n.enable(n.CULL_FACE),n.cullFace(n.BACK),n.frontFace(n.CCW),V(g),n.drawArrays(n.TRIANGLES,0,fe)),dn>0&&(n.disable(n.CULL_FACE),V(u),n.drawArrays(n.TRIANGLES,fe,dn));else{In(Ie,Te);let he=!!C?.isWaterPbrEnabled(),ut=B&&fe>0;ut&&(n.enable(n.CULL_FACE),n.cullFace(n.BACK),n.frontFace(n.CCW),n.colorMask(!1,!1,!1,!1),n.enable(n.POLYGON_OFFSET_FILL),n.polygonOffset(0,2),n.useProgram(x.prog),n.uniformMatrix4fv(x.mvp,!1,P),n.drawArrays(n.TRIANGLES,0,fe),n.disable(n.POLYGON_OFFSET_FILL),n.colorMask(!0,!0,!0,!0),n.depthFunc(n.LEQUAL),n.depthMask(!1)),n.enable(n.CULL_FACE),n.cullFace(n.BACK),n.frontFace(n.CCW),C?he?(Mt>0&&(V(h),xn(h),n.drawArrays(n.TRIANGLES,0,Mt)),Tt>0&&(V(g),n.drawArrays(n.TRIANGLES,Mt,Tt))):fe>0&&(V(h),xn(h),n.drawArrays(n.TRIANGLES,0,fe)):(Mt>0&&(V(h),xn(h),n.drawArrays(n.TRIANGLES,0,Mt)),Tt>0&&v&&(V(v),xn(v),n.drawArrays(n.TRIANGLES,Mt,Tt))),ut&&(n.depthFunc(n.LESS),n.depthMask(!0)),dn>0&&(n.disable(n.CULL_FACE),V(_),xn(_),n.drawArrays(n.TRIANGLES,fe,dn))}n.disable(n.CULL_FACE),la=P,$a=$,ei=Y,b=le},drawSprites(P,$,Y,le,ne){let de=$+Y;if(de<=0)return;n.viewport(_n,ht-xe-St,Ue,St),n.bindVertexArray(lc),n.bindBuffer(n.ARRAY_BUFFER,cc);let V=de*24;if(V>oi&&(oi=Math.max(V,oi*2||4096),n.bufferData(n.ARRAY_BUFFER,oi,n.DYNAMIC_DRAW)),n.bufferSubData(n.ARRAY_BUFFER,0,P.subarray(0,de*6)),$>0){n.vertexAttribPointer(0,3,n.FLOAT,!1,24,0),n.vertexAttribPointer(1,1,n.FLOAT,!1,24,12),n.vertexAttribPointer(2,1,n.FLOAT,!1,24,16),n.vertexAttribPointer(3,1,n.FLOAT,!1,24,20),n.enable(n.DEPTH_TEST),n.depthFunc(n.LESS),n.depthMask(!0),n.disable(n.BLEND),n.disable(n.CULL_FACE);let fe=Ae?O:te;if(n.useProgram(fe.prog),n.uniformMatrix4fv(fe.mvp,!1,la),n.uniform3fv(fe.camRight,le),n.uniform1i(fe.fixedMap,ei),n.uniform1i(fe.paletteRow,$a),n.uniform1f(fe.extralight,b),dc(),fr(fe,se,ue),Ae){let he=Ve?Nn(Ve).spriteSet:null;In(he,rt),xn(fe)}n.drawArraysInstanced(n.TRIANGLES,0,6,$)}if(Y>0){n.readBuffer(n.COLOR_ATTACHMENT0),n.activeTexture(n.TEXTURE6),n.bindTexture(n.TEXTURE_2D,so),n.copyTexSubImage2D(n.TEXTURE_2D,0,0,0,0,0,Rt,ht);let fe=$*24;n.vertexAttribPointer(0,3,n.FLOAT,!1,24,fe+0),n.vertexAttribPointer(1,1,n.FLOAT,!1,24,fe+12),n.vertexAttribPointer(2,1,n.FLOAT,!1,24,fe+16),n.vertexAttribPointer(3,1,n.FLOAT,!1,24,fe+20),n.enable(n.DEPTH_TEST),n.depthFunc(n.LESS),n.depthMask(!1),n.disable(n.BLEND),n.useProgram(y.prog),n.uniformMatrix4fv(y.mvp,!1,la),n.uniform3fv(y.camRight,le),n.uniform1i(y.fuzzTick,ne|0),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D_ARRAY,vt),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,It),n.activeTexture(n.TEXTURE6),n.bindTexture(n.TEXTURE_2D,so),n.drawArraysInstanced(n.TRIANGLES,0,6,Y),n.depthMask(!0)}n.bindVertexArray(null)},drawAutomap(){n.viewport(_n,ht-xe-St,Ue,St),Se.draw()},drawHud(P,$){if(P.length===0)return;let Y=P.length*8;if(Y>si.length){let V=si.length;for(;V<Y;)V*=2;si=new Float32Array(V)}let le=0,ne=si;for(let V of P){let fe=ie.get(V.name),he=_t.get(V.name);if(fe===void 0||!he)continue;let ut=V.w??he.width,dt=V.h??he.height,en=il(V.x-he.leftOffset*(ut/he.width),V.y-he.topOffset*(dt/he.height),ut,dt,V.clipBottom);if(!en)continue;let vn=le*8;ne[vn]=en.x,ne[vn+1]=en.y,ne[vn+2]=en.w,ne[vn+3]=en.h,ne[vn+4]=fe|(V.sid??5)<<16,ne[vn+5]=$&255|(V.fuzz?256:0),ne[vn+6]=V.cmapRow??-1,ne[vn+7]=en.vMax,le++}if(le===0)return;n.viewport(0,0,Rt,ht),n.bindVertexArray(uc),n.bindBuffer(n.ARRAY_BUFFER,fc);let de=le*32;if(de>ii&&(ii=Math.max(de,ii*2||4096),n.bufferData(n.ARRAY_BUFFER,ii,n.DYNAMIC_DRAW)),n.bufferSubData(n.ARRAY_BUFFER,0,ne.subarray(0,le*8)),n.disable(n.DEPTH_TEST),n.disable(n.CULL_FACE),o?(o.enableiOES(n.BLEND,0),o.disableiOES(n.BLEND,1),o.disableiOES(n.BLEND,2),n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA)):a?n.disable(n.BLEND):(n.enable(n.BLEND),n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA)),n.useProgram(T.prog),n.uniform2f(T.hudScale,ua,fa),n.uniform1ui(T.fuzzTick,gr),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D_ARRAY,bt),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,Qe),n.activeTexture(n.TEXTURE4),n.bindTexture(n.TEXTURE_2D,p),n.activeTexture(n.TEXTURE5),n.bindTexture(n.TEXTURE_2D,f),fr(T,Re,Ge),n.uniform1i(T.usePbr,Ae?1:0),Ae){let V=Ve?Nn(Ve).hudSet:null;In(V,z),n.uniform1f(T.hudYaw,Qo),n.uniform1f(T.hudPlayerLight,Jo),n.uniform1f(T.hudExtraLight,qa)}n.drawArraysInstanced(n.TRIANGLES,0,6,le),n.bindVertexArray(null),n.disable(n.BLEND)},present:P=>{C&&C.render(E.sceneFramebuffer(),Rt,ht,P),E.present(P),n.flush()}}}var b5={name:"none",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    return iColor0(fragCoord / U.iResolution.xy);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    c = texture2D(iChannel0, fc / iResolution.xy);
  }`},_5={name:"normals",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    return vec4f(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    c = vec4(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`},v5={name:"depth",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let z = pow(iDepth01(fragCoord / U.iResolution.xy), 0.25);
    return vec4f(vec3f(1.0 - z), 1.0); // near = white, far = black
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    float z = pow(iDepth01(fc / iResolution.xy), 0.25);
    c = vec4(vec3(1.0 - z), 1.0);
  }`},y5={name:"uvs",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let suv = iUV0(uv);
    let g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));  // grid lines
    return vec4f(max(vec3f(suv, 0.0), vec3f(g)), 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 suv = iUV0(uv);
    float g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));
    c = vec4(max(vec3(suv, 0.0), vec3(g)), 1.0);
  }`},A5={name:"outline",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let px = 3.0 / U.iResolution.xy;   // 3px reach -> thicker ink lines
    let d0 = iDepth0(uv);
    let n0 = normalize(iNormal0(uv));
    var e = 0.0;
    var o = array(vec2f(px.x,0.0), vec2f(-px.x,0.0), vec2f(0.0,px.y), vec2f(0.0,-px.y));
    for (var i = 0; i < 4; i = i + 1) {
      e = e + abs(iDepth0(uv + o[i]) - d0) / max(d0, 1.0);
      e = e + (1.0 - clamp(dot(normalize(iNormal0(uv + o[i])), n0), 0.0, 1.0));
    }
    let ink = smoothstep(0.35, 0.7, e);
    return vec4f(mix(iColor0(uv).rgb, vec3f(0.0), ink), 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 px = 3.0 / iResolution.xy;
    float d0 = iDepth0(uv);
    vec3 n0 = normalize(iNormal0(uv));
    vec2 o[4];
    o[0] = vec2(px.x, 0.0); o[1] = vec2(-px.x, 0.0);
    o[2] = vec2(0.0, px.y); o[3] = vec2(0.0, -px.y);
    float e = 0.0;
    for (int i = 0; i < 4; i++) {
      e += abs(iDepth0(uv + o[i]) - d0) / max(d0, 1.0);
      e += 1.0 - clamp(dot(normalize(iNormal0(uv + o[i])), n0), 0.0, 1.0);
    }
    float ink = smoothstep(0.35, 0.7, e);
    c = vec4(mix(texture2D(iChannel0, uv).rgb, vec3(0.0), ink), 1.0);
  }`},T5={name:"depth of field",scope:"screen",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let res = U.iResolution.xy;
    let uv = fragCoord / res;
    let d = iDepth0(uv);
    if (d < 1.0) { return iColor0(uv); }               // UI: keep sharp
    let focus = iDepth0(vec2f(0.5, 0.5));              // autofocus on the centre
    let coc = clamp(abs(d - focus) / 500.0, 0.0, 1.0); // FOCUS_RANGE = 500
    let radius = coc * 10.0;                            // MAX_RADIUS = 10 px
    if (radius < 0.5) { return iColor0(uv); }
    var sum = vec3f(0.0);
    for (var i = 0; i < 16; i = i + 1) {
      let r = sqrt((f32(i) + 0.5) / 16.0) * radius;    // uniform disk
      let a = f32(i) * 2.3999632;                       // golden angle
      sum = sum + iColor0(uv + vec2f(cos(a), sin(a)) * r / res).rgb;
    }
    return vec4f(sum / 16.0, 1.0);
  }`,glsl:`void mainImage(out vec4 col, in vec2 fc) {
    vec2 res = iResolution.xy;
    vec2 uv = fc / res;
    float d = iDepth0(uv);
    if (d < 1.0) { col = iColor0(uv); return; }        // UI: keep sharp
    float focus = iDepth0(vec2(0.5, 0.5));             // autofocus on the centre
    float coc = clamp(abs(d - focus) / 500.0, 0.0, 1.0);
    float radius = coc * 10.0;
    if (radius < 0.5) { col = iColor0(uv); return; }
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 16; i++) {
      float r = sqrt((float(i) + 0.5) / 16.0) * radius;
      float a = float(i) * 2.3999632;
      sum += iColor0(uv + vec2(cos(a), sin(a)) * r / res).rgb;
    }
    col = vec4(sum / 16.0, 1.0);
  }`},P5={name:"Sketch",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let px = 3.0 / U.iResolution.xy;   // 3px reach -> thicker ink lines
    let d0 = iDepth0(uv);
    let n0 = normalize(iNormal0(uv));
    var e = 0.0;
    var o = array(vec2f(px.x,0.0), vec2f(-px.x,0.0), vec2f(0.0,px.y), vec2f(0.0,-px.y));
    for (var i = 0; i < 4; i = i + 1) {
      e = e + abs(iDepth0(uv + o[i]) - d0) / max(d0, 1.0);
      e = e + (1.0 - clamp(dot(normalize(iNormal0(uv + o[i])), n0), 0.0, 1.0));
    }
    let ink = smoothstep(0.35, 0.7, e);
    let c = iColor0(uv).rgb;
    let d = iDepth01(uv);
    if (d >= 1.0) { return vec4f(1.0); }               // far plane / sky = blank paper
    return vec4f(mix(mix(c.ggg, vec3f(1.0), 0.8), c, ink), 1.0);
  }`,glsl:`void mainImage(out vec4 col, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 px = 3.0 / iResolution.xy;
    float d0 = iDepth0(uv);
    vec3 n0 = normalize(iNormal0(uv));
    vec2 o[4];
    o[0] = vec2(px.x, 0.0); o[1] = vec2(-px.x, 0.0);
    o[2] = vec2(0.0, px.y); o[3] = vec2(0.0, -px.y);
    float e = 0.0;
    for (int i = 0; i < 4; i++) {
      e += abs(iDepth0(uv + o[i]) - d0) / max(d0, 1.0);
      e += 1.0 - clamp(dot(normalize(iNormal0(uv + o[i])), n0), 0.0, 1.0);
    }
    float ink = smoothstep(0.35, 0.7, e);
    vec3 c = iColor0(uv).rgb;
    float d = iDepth01(uv);
    if (d >= 1.0) { col = vec4(1.0); return; }          // far plane / sky = blank paper
    col = vec4(mix(mix(c.ggg, vec3(1.0), 0.8), c, ink), 1.0);
  }`};var E5={name:"blueprint",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn luma(uv: vec2f) -> f32 { return dot(iColor0(uv).rgb, vec3f(0.299, 0.587, 0.114)); }
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let px = 1.0 / U.iResolution.xy;
  let gx = luma(uv + vec2f(px.x, 0.0)) - luma(uv - vec2f(px.x, 0.0));
  let gy = luma(uv + vec2f(0.0, px.y)) - luma(uv - vec2f(0.0, px.y));
  let e = clamp(length(vec2f(gx, gy)) * 4.0, 0.0, 1.0);
  return vec4f(mix(vec3f(0.05, 0.15, 0.40), vec3f(0.6, 0.8, 1.0), e), 1.0);
}`,glsl:`
float luma(vec2 uv) { return dot(texture2D(iChannel0, uv).rgb, vec3(0.299, 0.587, 0.114)); }
void mainImage(out vec4 c, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  vec2 px = 1.0 / iResolution.xy;
  float gx = luma(uv + vec2(px.x, 0.0)) - luma(uv - vec2(px.x, 0.0));
  float gy = luma(uv + vec2(0.0, px.y)) - luma(uv - vec2(0.0, px.y));
  float e = clamp(length(vec2(gx, gy)) * 4.0, 0.0, 1.0);
  c = vec4(mix(vec3(0.05, 0.15, 0.40), vec3(0.6, 0.8, 1.0), e), 1.0);
}`},L5={name:"crt",scope:"screen",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  var uv = fragCoord / U.iResolution.xy * 2.0 - 1.0;
  let off = abs(uv.yx) / vec2f(5.0, 4.0);
  uv = uv + uv * off * off;                      // barrel curvature
  uv = uv * 0.5 + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { return vec4f(0.0, 0.0, 0.0, 1.0); }
  let r = iColor0(uv + vec2f(0.0012, 0.0)).r;
  let g = iColor0(uv).g;
  let b = iColor0(uv - vec2f(0.0012, 0.0)).b;
  var c = vec3f(r, g, b);
  c = c * (0.85 + 0.15 * sin(uv.y * U.iResolution.y * 3.14159));       // scanlines
  c = c * (0.9 + 0.1 * sin(fragCoord.x * 3.14159 * 0.5));             // aperture grille
  let vig = uv * (1.0 - uv.yx);
  c = c * pow(vig.x * vig.y * 18.0, 0.20);                            // vignette
  return vec4f(c, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  vec2 uv = fc / iResolution.xy * 2.0 - 1.0;
  vec2 off = abs(uv.yx) / vec2(5.0, 4.0);
  uv = uv + uv * off * off;
  uv = uv * 0.5 + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { col = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float r = texture2D(iChannel0, uv + vec2(0.0012, 0.0)).r;
  float g = texture2D(iChannel0, uv).g;
  float b = texture2D(iChannel0, uv - vec2(0.0012, 0.0)).b;
  vec3 c = vec3(r, g, b);
  c *= 0.85 + 0.15 * sin(uv.y * iResolution.y * 3.14159);
  c *= 0.9 + 0.1 * sin(fc.x * 3.14159 * 0.5);
  vec2 vig = uv * (1.0 - uv.yx);
  c *= pow(vig.x * vig.y * 18.0, 0.20);
  col = vec4(c, 1.0);
}`},M5={name:"vhs",scope:"screen",author:"Claude",license:"MIT",wgsl:`
fn hash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(12.9898, 78.233))) * 43758.5453); }
fn mainImage(fragCoord: vec2f) -> vec4f {
  var uv = fragCoord / U.iResolution.xy;
  let line = floor(uv.y * U.iResolution.y);
  uv.x = uv.x + (hash(vec2f(line, floor(U.iTime * 24.0))) - 0.5) * 0.006;  // per-line jitter
  let r = iColor0(uv + vec2f(0.004, 0.0)).r;
  let g = iColor0(uv).g;
  let b = iColor0(uv - vec2f(0.004, 0.0)).b;
  var c = vec3f(r, g, b);
  c = c + (hash(uv * U.iResolution.xy + U.iTime) - 0.5) * 0.14;            // static
  c = c + sin(uv.y * 3.0 - U.iTime * 2.0) * 0.03;                         // rolling band
  return vec4f(c, 1.0);
}`,glsl:`
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void mainImage(out vec4 col, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  float line = floor(uv.y * iResolution.y);
  uv.x += (hash(vec2(line, floor(iTime * 24.0))) - 0.5) * 0.006;
  float r = texture2D(iChannel0, uv + vec2(0.004, 0.0)).r;
  float g = texture2D(iChannel0, uv).g;
  float b = texture2D(iChannel0, uv - vec2(0.004, 0.0)).b;
  vec3 c = vec3(r, g, b);
  c += (hash(uv * iResolution.xy + iTime) - 0.5) * 0.14;
  c += sin(uv.y * 3.0 - iTime * 2.0) * 0.03;
  col = vec4(c, 1.0);
}`},R5={name:"halftone",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let scale = 5.0;
  let cell = (floor(fragCoord / scale) + 0.5) * scale;
  let c = iColor0(cell / U.iResolution.xy).rgb;
  let l = dot(c, vec3f(0.299, 0.587, 0.114));
  let d = length(fragCoord - cell) / (scale * 0.5);
  return vec4f(select(vec3f(1.0), c, d < (1.0 - l) * 1.3), 1.0);          // ink dots on paper
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float scale = 5.0;
  vec2 cell = (floor(fc / scale) + 0.5) * scale;
  vec3 c = texture2D(iChannel0, cell / iResolution.xy).rgb;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  float d = length(fc - cell) / (scale * 0.5);
  col = vec4(d < (1.0 - l) * 1.3 ? c : vec3(1.0), 1.0);
}`},w5={name:"grayscale",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let l = dot(iColor0(fragCoord / U.iResolution.xy).rgb, vec3f(0.299, 0.587, 0.114));
  return vec4f(vec3f(pow(l, 0.8)), 1.0);                                  // whites wash out
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float l = dot(texture2D(iChannel0, fc / iResolution.xy).rgb, vec3(0.299, 0.587, 0.114));
  col = vec4(vec3(pow(l, 0.8)), 1.0);
}`},C5={name:"posterize",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let n = 5.0;
  return vec4f(floor(iColor0(fragCoord / U.iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float n = 5.0;
  col = vec4(floor(texture2D(iChannel0, fc / iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`},N5={name:"pixelate",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let px = 6.0;
  return vec4f(iColor0((floor(fragCoord / px) + 0.5) * px / U.iResolution.xy).rgb, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float px = 6.0;
  col = vec4(texture2D(iChannel0, (floor(fc / px) + 0.5) * px / iResolution.xy).rgb, 1.0);
}`};var I5={name:"MattiasCRT",scope:"screen",author:"Mattias",authorUrl:"https://www.shadertoy.com/user/Mattias",src:"https://www.shadertoy.com/view/Ms23DR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn curve(uv0: vec2f) -> vec2f {
  var uv = (uv0 - 0.5) * 2.0;
  uv = uv * 1.1;
  uv.x = uv.x * (1.0 + pow(abs(uv.y) / 5.0, 2.0));
  uv.y = uv.y * (1.0 + pow(abs(uv.x) / 4.0, 2.0));
  uv = uv / 2.0 + 0.5;
  uv = uv * 0.92 + 0.04;
  return uv;
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let q = fragCoord / U.iResolution.xy;
  let uv = curve(q);
  let oricol = iColor0(vec2f(q.x, q.y)).xyz;
  var col: vec3f;
  let x = sin(0.3*U.iTime + uv.y*21.0) * sin(0.7*U.iTime + uv.y*29.0) * sin(0.3 + 0.33*U.iTime + uv.y*31.0) * 0.0017;
  col.r = iColor0(vec2f(x+uv.x+0.001, uv.y+0.001)).x + 0.05;
  col.g = iColor0(vec2f(x+uv.x+0.000, uv.y-0.002)).y + 0.05;
  col.b = iColor0(vec2f(x+uv.x-0.002, uv.y+0.000)).z + 0.05;
  col.r += 0.08 * iColor0(0.75*vec2f(x+0.025, -0.027) + vec2f(uv.x+0.001, uv.y+0.001)).x;
  col.g += 0.05 * iColor0(0.75*vec2f(x-0.022, -0.02) + vec2f(uv.x+0.000, uv.y-0.002)).y;
  col.b += 0.08 * iColor0(0.75*vec2f(x-0.02, -0.018) + vec2f(uv.x-0.002, uv.y+0.000)).z;
  col = clamp(col*0.6 + 0.4*col*col, vec3f(0.0), vec3f(1.0));
  let vig = 16.0 * uv.x*uv.y * (1.0-uv.x) * (1.0-uv.y);
  col = col * pow(vig, 0.3);
  col = col * vec3f(0.95, 1.05, 0.95) * 2.8;
  let scans = clamp(0.35 + 0.35*sin(3.5*U.iTime + uv.y*U.iResolution.y*1.5), 0.0, 1.0);
  col = col * (0.4 + 0.7*pow(scans, 1.7));
  col = col * (1.0 + 0.01*sin(110.0*U.iTime));
  if (uv.x < 0.0 || uv.x > 1.0) { col = col * 0.0; }
  if (uv.y < 0.0 || uv.y > 1.0) { col = col * 0.0; }
  col = col * (1.0 - 0.65 * clamp((fmod(fragCoord.x, 2.0) - 1.0) * 2.0, 0.0, 1.0));
  return vec4f(col, 1.0);
}`,glsl:`
vec2 curve(vec2 uv) {
  uv = (uv - 0.5) * 2.0;
  uv *= 1.1;
  uv.x *= 1.0 + pow((abs(uv.y) / 5.0), 2.0);
  uv.y *= 1.0 + pow((abs(uv.x) / 4.0), 2.0);
  uv = (uv / 2.0) + 0.5;
  uv = uv * 0.92 + 0.04;
  return uv;
}
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  vec2 q = fragCoord.xy / iResolution.xy;
  vec2 uv = q;
  uv = curve( uv );
  vec3 col;
  float x = sin(0.3*iTime+uv.y*21.0)*sin(0.7*iTime+uv.y*29.0)*sin(0.3+0.33*iTime+uv.y*31.0)*0.0017;
  col.r = texture2D(iChannel0,vec2(x+uv.x+0.001,uv.y+0.001)).x+0.05;
  col.g = texture2D(iChannel0,vec2(x+uv.x+0.000,uv.y-0.002)).y+0.05;
  col.b = texture2D(iChannel0,vec2(x+uv.x-0.002,uv.y+0.000)).z+0.05;
  col.r += 0.08*texture2D(iChannel0,0.75*vec2(x+0.025, -0.027)+vec2(uv.x+0.001,uv.y+0.001)).x;
  col.g += 0.05*texture2D(iChannel0,0.75*vec2(x+-0.022, -0.02)+vec2(uv.x+0.000,uv.y-0.002)).y;
  col.b += 0.08*texture2D(iChannel0,0.75*vec2(x+-0.02, -0.018)+vec2(uv.x-0.002,uv.y+0.000)).z;
  col = clamp(col*0.6+0.4*col*col*1.0,0.0,1.0);
  float vig = (0.0 + 1.0*16.0*uv.x*uv.y*(1.0-uv.x)*(1.0-uv.y));
  col *= vec3(pow(vig,0.3));
  col *= vec3(0.95,1.05,0.95);
  col *= 2.8;
  float scans = clamp( 0.35+0.35*sin(3.5*iTime+uv.y*iResolution.y*1.5), 0.0, 1.0);
  float s = pow(scans,1.7);
  col = col*vec3( 0.4+0.7*s) ;
  col *= 1.0+0.01*sin(110.0*iTime);
  if (uv.x < 0.0 || uv.x > 1.0) col *= 0.0;
  if (uv.y < 0.0 || uv.y > 1.0) col *= 0.0;
  col*=1.0-0.65*vec3(clamp((mod(fragCoord.x, 2.0)-1.0)*2.0,0.0,1.0));
  fragColor = vec4(col,1.0);
}`};var k5={name:"Distorted TV",scope:"screen",author:"ehj1",authorUrl:"https://www.shadertoy.com/user/ehj1",src:"https://www.shadertoy.com/view/ldXGW4",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn mod289_3(x: vec3f) -> vec3f { return x - floor(x * (1.0/289.0)) * 289.0; }
fn mod289_2(x: vec2f) -> vec2f { return x - floor(x * (1.0/289.0)) * 289.0; }
fn permute3(x: vec3f) -> vec3f { return mod289_3(((x*34.0)+1.0)*x); }
fn snoise(v: vec2f) -> f32 {
  let C = vec4f(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  var i = floor(v + dot(v, C.yy));
  let x0 = v - i + dot(i, C.xx);
  let i1 = select(vec2f(0.0, 1.0), vec2f(1.0, 0.0), x0.x > x0.y);
  var x12 = x0.xyxy + C.xxzz;
  x12 = vec4f(x12.x - i1.x, x12.y - i1.y, x12.z, x12.w);
  i = mod289_2(i);
  let p = permute3(permute3(i.y + vec3f(0.0, i1.y, 1.0)) + i.x + vec3f(0.0, i1.x, 1.0));
  var m = max(0.5 - vec3f(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), vec3f(0.0));
  m = m*m; m = m*m;
  let x = 2.0*fract(p * C.www) - 1.0;
  let h = abs(x) - 0.5;
  let ox = floor(x + 0.5);
  let a0 = x - ox;
  m = m * (1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h));
  var g: vec3f;
  g.x = a0.x*x0.x + h.x*x0.y;
  g.y = a0.y*x12.x + h.y*x12.y;
  g.z = a0.z*x12.z + h.z*x12.w;
  return 130.0 * dot(m, g);
}
fn staticV(uv: vec2f) -> f32 {
  let staticHeight = snoise(vec2f(9.0, U.iTime*1.2+3.0))*0.3 + 5.0;
  let staticAmount = snoise(vec2f(1.0, U.iTime*1.2-6.0))*0.1 + 0.3;
  let staticStrength = snoise(vec2f(-9.75, U.iTime*0.6-3.0))*2.0 + 2.0;
  return (1.0 - step(snoise(vec2f(5.0*pow(U.iTime,2.0)+pow(uv.x*7.0,1.2), pow((fmod(U.iTime,100.0)+100.0)*uv.y*0.3+3.0, staticHeight))), staticAmount)) * staticStrength;
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let vertMovementOpt = 1.0; let vertJerkOpt = 1.0; let bottomStaticOpt = 1.0;
  let scalinesOpt = 1.0; let rgbOffsetOpt = 1.0; let horzFuzzOpt = 1.0;
  let fuzzOffset = snoise(vec2f(U.iTime*15.0, uv.y*80.0)) * 0.003;
  let largeFuzzOffset = snoise(vec2f(U.iTime*1.0, uv.y*25.0)) * 0.004;
  let vertMovementOn = (1.0 - step(snoise(vec2f(U.iTime*0.2, 8.0)), 0.4)) * vertMovementOpt;
  let vertJerk = (1.0 - step(snoise(vec2f(U.iTime*1.5, 5.0)), 0.6)) * vertJerkOpt;
  let vertJerk2 = (1.0 - step(snoise(vec2f(U.iTime*5.5, 5.0)), 0.2)) * vertJerkOpt;
  let yOffset = abs(sin(U.iTime)*4.0)*vertMovementOn + vertJerk*vertJerk2*0.3;
  let y = fmod(uv.y + yOffset, 1.0);
  let xOffset = (fuzzOffset + largeFuzzOffset) * horzFuzzOpt;
  var staticVal = 0.0;
  for (var yy = -1.0; yy <= 1.0; yy = yy + 1.0) {
    let maxDist = 5.0 / 200.0;
    let dist = yy / 200.0;
    staticVal = staticVal + staticV(vec2f(uv.x, uv.y + dist)) * (maxDist - abs(dist)) * 1.5;
  }
  staticVal = staticVal * bottomStaticOpt;
  let red   = iColor0(vec2f(uv.x + xOffset - 0.01*rgbOffsetOpt, y)).r + staticVal;
  let green = iColor0(vec2f(uv.x + xOffset, y)).g + staticVal;
  let blue  = iColor0(vec2f(uv.x + xOffset + 0.01*rgbOffsetOpt, y)).b + staticVal;
  var color = vec3f(red, green, blue);
  color = color - sin(uv.y*800.0)*0.04*scalinesOpt;
  return vec4f(color, 1.0);
}`,glsl:`
float vertJerkOpt = 1.0; float vertMovementOpt = 1.0; float bottomStaticOpt = 1.0;
float scalinesOpt = 1.0; float rgbOffsetOpt = 1.0; float horzFuzzOpt = 1.0;
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
float staticV(vec2 uv) {
  float staticHeight = snoise(vec2(9.0,iTime*1.2+3.0))*0.3+5.0;
  float staticAmount = snoise(vec2(1.0,iTime*1.2-6.0))*0.1+0.3;
  float staticStrength = snoise(vec2(-9.75,iTime*0.6-3.0))*2.0+2.0;
  return (1.0-step(snoise(vec2(5.0*pow(iTime,2.0)+pow(uv.x*7.0,1.2),pow((mod(iTime,100.0)+100.0)*uv.y*0.3+3.0,staticHeight))),staticAmount))*staticStrength;
}
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  vec2 uv =  fragCoord.xy/iResolution.xy;
  float fuzzOffset = snoise(vec2(iTime*15.0,uv.y*80.0))*0.003;
  float largeFuzzOffset = snoise(vec2(iTime*1.0,uv.y*25.0))*0.004;
  float vertMovementOn = (1.0-step(snoise(vec2(iTime*0.2,8.0)),0.4))*vertMovementOpt;
  float vertJerk = (1.0-step(snoise(vec2(iTime*1.5,5.0)),0.6))*vertJerkOpt;
  float vertJerk2 = (1.0-step(snoise(vec2(iTime*5.5,5.0)),0.2))*vertJerkOpt;
  float yOffset = abs(sin(iTime)*4.0)*vertMovementOn+vertJerk*vertJerk2*0.3;
  float y = mod(uv.y+yOffset,1.0);
  float xOffset = (fuzzOffset + largeFuzzOffset) * horzFuzzOpt;
  float staticVal = 0.0;
  for (float yy = -1.0; yy <= 1.0; yy += 1.0) {
    float maxDist = 5.0/200.0;
    float dist = yy/200.0;
    staticVal += staticV(vec2(uv.x,uv.y+dist))*(maxDist-abs(dist))*1.5;
  }
  staticVal *= bottomStaticOpt;
  float red   = texture2D(iChannel0, vec2(uv.x + xOffset -0.01*rgbOffsetOpt,y)).r+staticVal;
  float green = texture2D(iChannel0, vec2(uv.x + xOffset,  y)).g+staticVal;
  float blue  = texture2D(iChannel0, vec2(uv.x + xOffset +0.01*rgbOffsetOpt,y)).b+staticVal;
  vec3 color = vec3(red,green,blue);
  float scanline = sin(uv.y*800.0)*0.04*scalinesOpt;
  color -= scanline;
  fragColor = vec4(color,1.0);
}`};var D5={name:"VCR distortion",scope:"screen",author:"ryk",authorUrl:"https://www.shadertoy.com/user/ryk",src:"https://www.shadertoy.com/view/ldjGzV",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn hash21(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(12.9898, 78.233))) * 43758.5453); }
fn vnoise(p: vec2f) -> f32 {
  let i = floor(p); let f = fract(p);
  let u = f*f*(3.0 - 2.0*f);
  return mix(mix(hash21(i), hash21(i+vec2f(1.0,0.0)), u.x),
             mix(hash21(i+vec2f(0.0,1.0)), hash21(i+vec2f(1.0,1.0)), u.x), u.y);
}
fn noise(p: vec2f) -> f32 {
  var s = vnoise(vec2f(1.0, 2.0*cos(U.iTime))*U.iTime*8.0 + p);
  s = s*s;
  return s;
}
fn onOff(a: f32, b: f32, c: f32) -> f32 { return step(c, sin(U.iTime + a*cos(U.iTime*b))); }
fn ramp(y: f32, start: f32, end: f32) -> f32 {
  let inside = step(start, y) - step(end, y);
  let fact = (y - start) / (end - start) * inside;
  return (1.0 - fact) * inside;
}
fn stripes(uv: vec2f) -> f32 {
  let noi = noise(uv*vec2f(0.5, 1.0) + vec2f(1.0, 3.0));
  return ramp(fmod(uv.y*4.0 + U.iTime/2.0 + sin(U.iTime + sin(U.iTime*0.63)), 1.0), 0.5, 0.6) * noi;
}
fn getVideo(uv0: vec2f) -> vec3f {
  var look = uv0;
  let window = 1.0 / (1.0 + 20.0*(look.y - fmod(U.iTime/4.0, 1.0))*(look.y - fmod(U.iTime/4.0, 1.0)));
  look.x = look.x + sin(look.y*10.0 + U.iTime)/50.0 * onOff(4.0,4.0,0.3) * (1.0 + cos(U.iTime*80.0)) * window;
  let vShift = 0.4*onOff(2.0,3.0,0.9) * (sin(U.iTime)*sin(U.iTime*20.0) + (0.5 + 0.1*sin(U.iTime*200.0)*cos(U.iTime)));
  look.y = fmod(look.y + vShift, 1.0);
  return iColor0(look).rgb;
}
fn screenDistort(uv0: vec2f) -> vec2f {
  var uv = uv0 - vec2f(0.5, 0.5);
  uv = uv*1.2*(1.0/1.2 + 2.0*uv.x*uv.x*uv.y*uv.y);
  uv = uv + vec2f(0.5, 0.5);
  return uv;
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  var uv = fragCoord / U.iResolution.xy;
  uv = screenDistort(uv);
  var video = getVideo(uv);
  let vigAmt = 3.0 + 0.3*sin(U.iTime + 5.0*cos(U.iTime*5.0));
  let vignette = (1.0 - vigAmt*(uv.y-0.5)*(uv.y-0.5)) * (1.0 - vigAmt*(uv.x-0.5)*(uv.x-0.5));
  video = video + stripes(uv);
  video = video + noise(uv*2.0)/2.0;
  video = video * vignette;
  video = video * (12.0 + fmod(uv.y*30.0 + U.iTime, 1.0)) / 13.0;
  return vec4f(video, 1.0);
}`,glsl:`
float hash21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// vnoise: procedural stand-in for the original's iChannel1 noise texture.
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0 - 2.0*f);
  return mix(mix(hash21(i), hash21(i+vec2(1.0,0.0)), u.x),
             mix(hash21(i+vec2(0.0,1.0)), hash21(i+vec2(1.0,1.0)), u.x), u.y);
}
float noise(vec2 p) {
  float s = vnoise(vec2(1.,2.*cos(iTime))*iTime*8. + p);
  s *= s;
  return s;
}
float onOff(float a, float b, float c) { return step(c, sin(iTime + a*cos(iTime*b))); }
float ramp(float y, float start, float end) {
  float inside = step(start,y) - step(end,y);
  float fact = (y-start)/(end-start)*inside;
  return (1.-fact) * inside;
}
float stripes(vec2 uv) {
  float noi = noise(uv*vec2(0.5,1.) + vec2(1.,3.));
  return ramp(mod(uv.y*4. + iTime/2.+sin(iTime + sin(iTime*0.63)),1.),0.5,0.6)*noi;
}
vec3 getVideo(vec2 uv) {
  vec2 look = uv;
  float window = 1./(1.+20.*(look.y-mod(iTime/4.,1.))*(look.y-mod(iTime/4.,1.)));
  look.x = look.x + sin(look.y*10. + iTime)/50.*onOff(4.,4.,.3)*(1.+cos(iTime*80.))*window;
  float vShift = 0.4*onOff(2.,3.,.9)*(sin(iTime)*sin(iTime*20.) + (0.5 + 0.1*sin(iTime*200.)*cos(iTime)));
  look.y = mod(look.y + vShift, 1.);
  vec3 video = vec3(texture2D(iChannel0,look));
  return video;
}
vec2 screenDistort(vec2 uv) {
  uv -= vec2(.5,.5);
  uv = uv*1.2*(1./1.2+2.*uv.x*uv.x*uv.y*uv.y);
  uv += vec2(.5,.5);
  return uv;
}
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  vec2 uv = fragCoord.xy / iResolution.xy;
  uv = screenDistort(uv);
  vec3 video = getVideo(uv);
  float vigAmt = 3.+.3*sin(iTime + 5.*cos(iTime*5.));
  float vignette = (1.-vigAmt*(uv.y-.5)*(uv.y-.5))*(1.-vigAmt*(uv.x-.5)*(uv.x-.5));
  video += stripes(uv);
  video += noise(uv*2.)/2.;
  video *= vignette;
  video *= (12.+mod(uv.y*30.+iTime,1.))/13.;
  fragColor = vec4(video,1.0);
}`};var F5={name:"Old TV effect",scope:"screen",author:"mackycheese21",authorUrl:"https://www.shadertoy.com/user/mackycheese21",src:"https://www.shadertoy.com/view/XldcDf",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn luma4(c: vec4f) -> f32 { return 0.2126*c.x + 0.7152*c.y + 0.0722*c.z; }
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  var sum = vec4f(0.0);
  var num = 0.0;
  for (var i = 0; i < 3; i = i + 1) {
    let fi = f32(i);
    let np = vec2f(uv.x*124.5523 + 5230.354323*U.iTime + 2523.254*fi,
                   uv.y*0.5364 + 624.667*U.iTime + 2523.789*fi);
    // iChan auto-mips the wildly-varying coord, so the offset stays locally
    // COHERENT: neighbouring pixels shift together and the image survives with a
    // rolling wobble instead of dissolving into snow.
    var offset = iChan(iNoiseRGBA, fract(np)).xy - 0.5;
    offset = offset * 1.9;
    sum = sum + vec4f(luma4(iColor0(uv + offset)));
    num = num + 1.0;
  }
  return sum / num;
}`,glsl:`
float luma(vec4 color){
  return 0.2126*color.x+0.7152*color.y+0.0722*color.z;
}
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  vec2 uv=fragCoord.xy/iResolution.xy;
  vec4 sum=vec4(0.0);
  float num=0.0;
  for(int i=0;i<3;i++){
    vec2 np=vec2(uv.x*124.5523+5230.354323*iTime+2523.254*float(i),uv.y*.5364+624.667*iTime+2523.789*float(i));
    vec2 offset=iChan(iNoiseRGBA, fract(np)).xy;
    offset-=0.5;
    offset*=1.9;
    sum+=vec4(luma(iColor0(uv+offset)));
    num++;
  }
  fragColor=sum/num;
}`};var O5={name:"glitch2",scope:"screen",author:"Coolok",authorUrl:"https://www.shadertoy.com/user/Coolok",src:"https://www.shadertoy.com/view/4dXBW2",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn sat1(t: f32) -> f32 { return clamp(t, 0.0, 1.0); }
fn remap01(t: f32, a: f32, b: f32) -> f32 { return sat1((t - a) / (b - a)); }
fn linterp(t: f32) -> f32 { return sat1(1.0 - abs(2.0*t - 1.0)); }
fn spectrum_offset(t: f32) -> vec3f {
  let lo = step(t, 0.5);
  let hi = 1.0 - lo;
  let w = linterp(remap01(t, 1.0/6.0, 5.0/6.0));
  let neg_w = 1.0 - w;
  let ret = vec3f(lo, 1.0, hi) * vec3f(neg_w, w, neg_w);
  return pow(ret, vec3f(1.0/2.2));
}
fn rnd(n: vec2f) -> f32 { return fract(sin(dot(n, vec2f(12.9898, 78.233))) * 43758.5453); }
fn mytrunc1(x: f32, levels: f32) -> f32 { return floor(x*levels) / levels; }
fn mytrunc2(x: vec2f, levels: f32) -> vec2f { return floor(x*levels) / levels; }
fn mainImage(fragCoord: vec2f) -> vec4f {
  var uv = fragCoord / U.iResolution.xy;
  let time = fmod(U.iTime*100.0, 32.0) / 110.0;
  let GLITCH = 0.1 + U.iMouse.x / U.iResolution.x;
  let gnm = sat1(GLITCH);
  let rnd0 = rnd(mytrunc2(vec2f(time, time), 6.0));
  let r0 = sat1((1.0-gnm)*0.7 + rnd0);
  let rnd1 = rnd(vec2f(mytrunc1(uv.x, 10.0*r0), time));
  var r1 = 0.5 - 0.5*gnm + rnd1;
  r1 = 1.0 - max(0.0, select(0.9999999, r1, r1 < 1.0));
  let rnd2 = rnd(vec2f(mytrunc1(uv.y, 40.0*r1), time));
  let r2 = sat1(rnd2);
  let rnd3 = rnd(vec2f(mytrunc1(uv.y, 10.0*r0), time));
  let r3 = (1.0 - sat1(rnd3 + 0.8)) - 0.1;
  let pxrnd = rnd(uv + time);
  var ofs = 0.05 * r2 * GLITCH * select(-1.0, 1.0, rnd0 > 0.5);
  ofs = ofs + 0.5*pxrnd*ofs;
  uv.y = uv.y + 0.1*r3*GLITCH;
  let RCP = 1.0 / 20.0;
  var sum = vec4f(0.0);
  var wsum = vec3f(0.0);
  for (var i = 0; i < 20; i = i + 1) {
    let t = f32(i) * RCP;
    uv.x = sat1(uv.x + ofs*t);
    let samplecol = iColor0(uv);
    let s = spectrum_offset(t);
    sum = sum + vec4f(samplecol.rgb * s, samplecol.a);
    wsum = wsum + s;
  }
  return vec4f(sum.rgb / wsum, 1.0);
}`,glsl:`
float sat( float t ) { return clamp( t, 0.0, 1.0 ); }
vec2 sat( vec2 t ) { return clamp( t, 0.0, 1.0 ); }
float remap  ( float t, float a, float b ) { return sat( (t - a) / (b - a) ); }
float linterp( float t ) { return sat( 1.0 - abs( 2.0*t - 1.0 ) ); }
vec3 spectrum_offset( float t ) {
  vec3 ret;
  float lo = step(t,0.5);
  float hi = 1.0-lo;
  float w = linterp( remap( t, 1.0/6.0, 5.0/6.0 ) );
  float neg_w = 1.0-w;
  ret = vec3(lo,1.0,hi) * vec3(neg_w, w, neg_w);
  return pow( ret, vec3(1.0/2.2) );
}
float rand( vec2 n ) { return fract(sin(dot(n.xy, vec2(12.9898, 78.233)))* 43758.5453); }
float mytrunc( float x, float num_levels ) { return floor(x*num_levels) / num_levels; }
vec2 mytrunc( vec2 x, float num_levels ) { return floor(x*num_levels) / num_levels; }
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  vec2 uv = fragCoord.xy / iResolution.xy;
  float time = mod(iTime*100.0, 32.0)/110.0;
  float GLITCH = 0.1 + iMouse.x / iResolution.x;
  float gnm = sat( GLITCH );
  float rnd0 = rand( mytrunc( vec2(time, time), 6.0 ) );
  float r0 = sat((1.0-gnm)*0.7 + rnd0);
  float rnd1 = rand( vec2(mytrunc( uv.x, 10.0*r0 ), time) );
  float r1 = 0.5 - 0.5 * gnm + rnd1;
  r1 = 1.0 - max( 0.0, ((r1<1.0) ? r1 : 0.9999999) );
  float rnd2 = rand( vec2(mytrunc( uv.y, 40.0*r1 ), time) );
  float r2 = sat( rnd2 );
  float rnd3 = rand( vec2(mytrunc( uv.y, 10.0*r0 ), time) );
  float r3 = (1.0-sat(rnd3+0.8)) - 0.1;
  float pxrnd = rand( uv + time );
  float ofs = 0.05 * r2 * GLITCH * ( rnd0 > 0.5 ? 1.0 : -1.0 );
  ofs += 0.5 * pxrnd * ofs;
  uv.y += 0.1 * r3 * GLITCH;
  const int NUM_SAMPLES = 20;
  const float RCP_NUM_SAMPLES_F = 1.0 / float(NUM_SAMPLES);
  vec4 sum = vec4(0.0);
  vec3 wsum = vec3(0.0);
  for( int i=0; i<NUM_SAMPLES; ++i ) {
    float t = float(i) * RCP_NUM_SAMPLES_F;
    uv.x = sat( uv.x + ofs * t );
    vec4 samplecol = texture2D( iChannel0, uv, -10.0 );
    vec3 s = spectrum_offset( t );
    samplecol.rgb = samplecol.rgb * s;
    sum += samplecol;
    wsum += s;
  }
  sum.rgb /= wsum;
  fragColor.rgb = sum.rgb;
  fragColor.a = 1.0;
}`};var U5={name:"There's a bug in the TV",scope:"screen",author:"thiagoborn",authorUrl:"https://www.shadertoy.com/user/thiagoborn",src:"https://www.shadertoy.com/view/WsBGRW",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn rand2d(co: vec2f) -> f32 { return fract(sin(dot(co, vec2f(12.9898, 78.233))) * 43758.5453); }
fn rand1(n: f32) -> f32 { return fract(sin(n) * 43758.5453123); }
fn noise1(p: f32) -> f32 { let fl = floor(p); return mix(rand1(fl), rand1(fl + 1.0), fract(p)); }
fn map1(val: f32, amin: f32, amax: f32, bmin: f32, bmax: f32) -> f32 {
  return bmin + ((val - amin) / (amax - amin)) * (bmax - bmin);
}
fn snoise1(p: f32) -> f32 { return map1(noise1(p), 0.0, 1.0, -1.0, 1.0); }
fn threshold(val: f32, cut: f32) -> f32 {
  var v = clamp(abs(val) - cut, 0.0, 1.0);
  v = sign(val) * v;
  return v * (1.0 / (1.0 - cut));
}
fn uv_curve(uv0: vec2f) -> vec2f {
  var uv = (uv0 - 0.5) * 2.0;
  uv = uv * 1.2;
  uv.x = uv.x * (1.0 + pow(abs(uv.y)/5.0, 2.0));
  uv.y = uv.y * (1.0 + pow(abs(uv.x)/4.0, 2.0));
  uv = uv / 1.15;
  uv = uv / 2.0 + 0.5;
  return uv;
}
fn colorAt(uv: vec2f) -> vec3f {
  var color = iColor0(uv).rgb;
  let bw = (color.r + color.g + color.b) / 3.0;
  color = mix(color, vec3f(bw), 0.95);
  color.r = pow(color.r, 1.5);
  color.g = pow(color.g, 1.4);
  color.b = pow(color.b, 1.5);
  return color;
}
fn ghost(uv: vec2f) -> vec3f {
  let n1 = threshold(snoise1(U.iTime*10.0), 0.85);
  let n2 = threshold(snoise1(2000.0 + U.iTime*10.0), 0.85);
  let n3 = threshold(snoise1(3000.0 + U.iTime*10.0), 0.85);
  let os = 0.05;
  let r = colorAt(uv + vec2f(n1*os, 0.0)).r;
  let g = colorAt(uv + vec2f(n2*os, 0.0)).g;
  let b = colorAt(uv + vec2f(0.0, n3*os)).b;
  return vec3f(r, g, b);
}
fn uv_ybug(uv0: vec2f) -> vec2f {
  var uv = uv0;
  uv.y = uv.y + clamp(noise1(200.0 + U.iTime*2.0)*14.0, 0.0, 2.0);
  uv.y = fmod(uv.y, 1.0);
  return uv;
}
fn uv_hstrip(uv0: vec2f) -> vec2f {
  var uv = uv0;
  let vn = snoise1(U.iTime*6.0);
  let hn = threshold(snoise1(U.iTime*10.0), 0.5);
  var line = (sin(uv.y*10.0 + vn) + 1.0) / 2.0;
  line = (clamp(line, 0.9, 1.0) - 0.9) * 10.0;
  uv.x = uv.x + line*0.03*hn;
  uv.x = fmod(uv.x, 1.0);
  return uv;
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let t = f32(i32(U.iTime * 11.0));
  var uv = fragCoord / U.iResolution.xy;
  if (U.iMouse.z > 0.0) { return iColor0(uv); }
  uv = uv_curve(uv);
  let ouv = uv;
  let xn = threshold(snoise1(U.iTime*10.0), 0.7) * 0.05;
  let yn = threshold(snoise1((500.0 + U.iTime)*10.0), 0.7) * 0.05;
  uv = uv + vec2f(xn, yn) * rand2d(uv + (t + 100.0)*0.01);
  uv = uv_ybug(uv);
  uv = uv_hstrip(uv);
  var color = ghost(uv);
  let scanA = (sin(uv.y*3.1415*U.iResolution.y/2.7) + 1.0) / 2.0;
  color = color * (0.75 + scanA*0.25);
  color = color * (0.96 + 0.04*(sin(U.iTime*100.0) + 1.0)/2.0);
  var vig = 44.0 * (ouv.x*(1.0-ouv.x)*ouv.y*(1.0-ouv.y));
  vig = vig * mix(0.7, 1.0, rand1(t + 0.5));
  color = color * (0.6 + 0.4*vig);
  color = color * (1.0 + rand2d(uv + t*0.01)*0.2);
  let backColor = vec3f(0.4, 0.4, 0.4);
  if (ouv.x < 0.0 || ouv.x > 1.0) { color = backColor; }
  if (ouv.y < 0.0 || ouv.y > 1.0) { color = backColor; }
  return vec4f(color, 1.0);
}`,glsl:`
float rand2d(vec2 co) { return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453); }
float rand(float n) { return fract(sin(n) * 43758.5453123); }
float noise(float p) { float fl = floor(p); return mix(rand(fl), rand(fl + 1.0), fract(p)); }
float map(float val, float amin, float amax, float bmin, float bmax) {
  float n = (val - amin) / (amax-amin);
  return bmin + n * (bmax-bmin);
}
float snoise(float p){ return map(noise(p),0.0,1.0,-1.0,1.0); }
float threshold(float val,float cut){
  float v = clamp(abs(val)-cut,0.0,1.0);
  v = sign(val) * v;
  return v * (1.0 / (1.0 - cut));
}
float FREQUENCY = 11.0;
vec2 uv_curve(vec2 uv) {
  uv = (uv - 0.5) * 2.0;
  uv *= 1.2;
  uv.x *= 1.0 + pow((abs(uv.y) / 5.0), 2.0);
  uv.y *= 1.0 + pow((abs(uv.x) / 4.0), 2.0);
  uv /= 1.15;
  uv = (uv / 2.0) + 0.5;
  return uv;
}
vec3 color(vec2 uv){
  vec3 color = texture2D(iChannel0,uv).rgb;
  float bw = (color.r + color.g + color.b) / 3.0;
  color = mix(color,vec3(bw,bw,bw),.95);
  color.r = pow(color.r,1.5);
  color.g = pow(color.g,1.4);
  color.b = pow(color.b,1.5);
  return color;
}
vec3 ghost(vec2 uv){
  float n1 = threshold(snoise(iTime*10.),.85);
  float n2 = threshold(snoise(2000.0+iTime*10.),.85);
  float n3 = threshold(snoise(3000.0+iTime*10.),.85);
  float os = .05;
  float r = color(uv + vec2(n1*os,0.)).r;
  float g = color(uv + vec2(n2*os,0.)).g;
  float b = color(uv + vec2(0.,n3*os)).b;
  return vec3(r,g,b);
}
vec2 uv_ybug(vec2 uv){
  float n4 = clamp(noise(200.0+iTime*2.)*14.,0.,2.);
  uv.y += n4; uv.y = mod(uv.y,1.);
  return uv;
}
vec2 uv_hstrip(vec2 uv){
  float vnoise = snoise(iTime*6.);
  float hnoise = threshold(snoise(iTime*10.),.5);
  float line = (sin(uv.y*10.+vnoise)+1.)/2.;
  line = (clamp(line,.9,1.)-.9)*10.;
  uv.x += line * 0.03 * hnoise; uv.x = mod(uv.x,1.);
  return uv;
}
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  float t = float(int(iTime * FREQUENCY));
  vec2 uv = fragCoord / iResolution.xy;
  if(iMouse.z>0.){ fragColor = texture2D(iChannel0,uv); return; }
  uv = uv_curve(uv);
  vec2 ouv = uv;
  float xn = threshold(snoise(iTime*10.),.7) * 0.05;
  float yn = threshold(snoise((500.0+iTime)*10.),.7) * 0.05;
  float r = rand2d(uv+(t+100.0)*.01);
  uv = uv + vec2(xn,yn) * r;
  uv = uv_ybug(uv);
  uv = uv_hstrip(uv);
  vec3 color = ghost(uv);
  float scanA = (sin(uv.y*3.1415*iResolution.y/2.7)+1.)/2.;
  color *= .75 + scanA * .25;
  float blink = .96 + .04*(sin(iTime*100.)+1.)/2.;
  color *= blink;
  float vig = 44.0 * (ouv.x * (1.0-ouv.x) * ouv.y * (1.0-ouv.y));
  vig *= mix( 0.7, 1.0, rand(t + 0.5));
  color *= .6 + .4*vig;
  color *= 1.0 + rand2d(uv+t*.01) * 0.2;
  vec3 backColor = vec3(.4,.4,.4);
  if (ouv.x < 0.0 || ouv.x > 1.0) color = backColor;
  if (ouv.y < 0.0 || ouv.y > 1.0) color = backColor;
  fragColor = vec4(color,1.0);
}`};var G5={name:"LED Display",scope:"screen",author:"CloneDeath",authorUrl:"https://www.shadertoy.com/user/CloneDeath",src:"https://www.shadertoy.com/view/lsSSD1",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn Distort(p0: vec2f) -> vec2f {
  var p = p0;
  let theta = atan2(p.y, p.x);
  let radius = pow(length(p), 1.01);   // BarrelPower
  p.x = radius * cos(theta);
  p.y = radius * sin(theta);
  return 0.5 * (p + 1.0);
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let pixelHeight = 100.0;
  let num_samples = 10.0;
  let pixel_vsep = 0.5;
  let scanline_speed = 0.1;
  let aspect = U.iResolution.y / U.iResolution.x;
  let pixelcount = vec2f(pixelHeight / aspect, pixelHeight);
  let pixelsize = 1.0 / pixelcount;
  var pixelpos = fragCoord / U.iResolution.xy;
  pixelpos = Distort(2.0*pixelpos - 1.0);
  var texpos = floor(pixelpos / pixelsize) * pixelsize + pixelsize/2.0;
  var count = 0.0;
  var color = vec4f(0.0);
  for (var x = 0.0; x <= num_samples; x = x + 1.0) {
    for (var y = 0.0; y <= num_samples; y = y + 1.0) {
      count = count + 1.0;
      color = color + iColor0(texpos + (vec2f(x, y) * pixelsize / num_samples));
    }
  }
  color = color / count;
  let line = fmod(-U.iTime * scanline_speed, 1.0);
  if (abs(pixelpos.y - line) < pixelsize.y / 4.0) { color = vec4f(color.rgb * 1.5, color.a); }
  var mod_pos = (fmod2(pixelpos, pixelsize) / pixelsize) - 0.5;
  var rgb = color.rgb * (1.0 - sqrt(mod_pos.x*mod_pos.x + mod_pos.y*mod_pos.y));
  mod_pos = mod_pos + 0.5;
  rgb.r = rgb.r * pow(1.0 - abs(mod_pos.x - 0.25), 2.0);
  rgb.g = rgb.g * pow(1.0 - abs(mod_pos.x - 0.5), 2.0);
  rgb.b = rgb.b * pow(1.0 - abs(mod_pos.x - 0.75), 2.0);
  rgb = rgb * vec3f(0.8, 0.75, 0.9) * 2.5;
  rgb = rgb * (0.9 - abs(pixelpos.x - 0.5));
  return vec4f(rgb, color.a);
}`,glsl:`
const float pixelHeight = 100.0;
const float num_samples = 10.0;
const float pixel_vsep = 0.5;
const float scanline_speed = 0.1;
const float BarrelPower = 1.01;
vec2 Distort(vec2 p) {
  float theta  = atan(p.y, p.x);
  float radius = length(p);
  radius = pow(radius, BarrelPower);
  p.x = radius * cos(theta);
  p.y = radius * sin(theta);
  return 0.5 * (p + 1.0);
}
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  float aspect = iResolution.y / iResolution.x;
  vec2 pixelcount = vec2(pixelHeight / aspect, pixelHeight);
  vec2 pixelsize = 1.0/pixelcount;
  vec2 pixelpos = fragCoord.xy / iResolution.xy;
  vec2 xy = 2.0 * pixelpos - 1.0;
  pixelpos = Distort(xy);
  vec2 texpos = pixelpos;
  texpos.xy = floor(texpos.xy / pixelsize) * pixelsize;
  texpos.xy += pixelsize/2.0;
  float count = 0.0;
  vec4 color = vec4(0);
  for (float x = 0.0; x <= num_samples; x += 1.0){
    for (float y = 0.0; y <= num_samples; y += 1.0){
      count ++;
      color += texture2D(iChannel0, texpos + (vec2(x, y) * pixelsize / num_samples));
    }
  }
  color /= count;
  float line = mod(-iTime * scanline_speed, 1.0);
  if (abs(pixelpos.y - line) < pixelsize.y / 4.0){ color.rgb *= 1.5; }
  vec2 mod_pos = (mod(pixelpos, pixelsize) / pixelsize) - 0.5;
  color.rgb *= 1.0 - sqrt(mod_pos.x * mod_pos.x + mod_pos.y * mod_pos.y);
  mod_pos += 0.5;
  color.r *= pow(1.0 - abs(mod_pos.x - 0.25), 2.0);
  color.g *= pow(1.0 - abs(mod_pos.x - 0.5), 2.0);
  color.b *= pow(1.0 - abs(mod_pos.x - 0.75), 2.0);
  color.rgb *= vec3(0.8, 0.75, 0.9);
  color.rgb *= 2.5;
  color.rgb *= 0.9 - sqrt(pow((pixelpos - 0.5).x, 2.0));
  fragColor = color;
}`};var H5={name:"Gameboy Classic",scope:"screen",author:"jilski",authorUrl:"https://www.shadertoy.com/user/jilski",src:"https://www.shadertoy.com/view/MdyfDR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let blend_factor = 1.0 - pow(0.5 + 0.5*cos(U.iTime/10.0), 2.0);
  let loudness = cos(U.iTime/0.5);
  let pix_size = 8.0;
  var palette = array<vec3f,4>(
    vec3f(180.0,210.0,46.0)/256.0,
    vec3f(155.0,195.0,40.0)/256.0,
    vec3f(108.0,151.0,35.0)/256.0,
    vec3f(54.0,112.0,30.0)/256.0);
  let line = palette[0] * 1.6;
  let coord = fragCoord / U.iResolution.xy;
  let resolution = vec2f(U.iResolution.x/pix_size, U.iResolution.y/pix_size);
  let uv = mix(coord, floor(coord*resolution) / resolution, blend_factor);
  let pix = uv * resolution;
  let orig = iColor0(uv).rgb;
  var col = line;
  let line_width = vec2f(1.0/U.iResolution.x, 1.0/U.iResolution.y);
  let pix_thresh = mix(vec2f(0.0), line_width, blend_factor);
  let is_pixel = (coord.x - uv.x) > pix_thresh.x && (coord.y - uv.y) > pix_thresh.y;
  let is_not_broken = i32(pix.x) != i32(resolution.x) - 2
    && (i32(pix.x) != i32(resolution.x) - 4 || fract(4.0*sin(U.iTime/10.0)) > 0.95)
    && i32(pix.x) != 1;
  if (is_pixel && is_not_broken) {
    let val = (orig.r + orig.g + orig.b) / 3.0;
    let shade = i32(min(3.0, 4.0*log(1.0 + val*1.71)));
    col = palette[shade];
    let cen = vec2f(0.5, 0.5) + 3.0*vec2f(0.5+0.5*sin(U.iTime), 0.5+0.5*cos(U.iTime/1.2));
    col = col + vec3f(0.1,0.14,0.01) * (0.5 + 0.5*sin(atan2(cen.x, cen.y)));
    col = col - vec3f(0.8,1.0,0.5) * 5.0 * sin(loudness) * length(uv - coord);
  }
  col = col * (1.1 - 0.3*distance(coord, vec2f(0.5, 0.5)));
  col = mix(orig, col, blend_factor);
  return vec4f(col, 1.0);
}`,glsl:`
vec3 rgb(int r, int g, int b) { return vec3(float(r)/256.,float(g)/256.,float(b)/256.); }
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  float blend_factor = 1.0-pow(0.5+0.5*cos(iTime/10.0),2.0);
  float loudness = cos(iTime/0.5);
  float pix_size = 8.0;
  vec3 palette[4];
  palette[0] = rgb(180,210,46); palette[1] = rgb(155,195,40);
  palette[2] = rgb(108,151,35); palette[3] = rgb(54,112,30);
  vec3 line = palette[0]*1.6;
  vec2 coord = fragCoord/iResolution.xy;
  vec2 resolution = vec2(iResolution.x/pix_size,iResolution.y/pix_size);
  vec2 uv = mix(coord,(floor(coord*resolution) / resolution),blend_factor);
  vec2 pix = uv * resolution;
  vec3 orig = texture2D(iChannel0,uv).rgb;
  vec3 col = line;
  vec2 line_width = vec2(1.0/iResolution.x,1.0/iResolution.y);
  vec2 pix_thresh = mix(vec2(0.),line_width,blend_factor);
  bool is_pixel = (coord.x-uv.x) > pix_thresh.x && (coord.y-uv.y) > pix_thresh.y;
  bool is_not_broken = int(pix.x) != int(resolution.x)-2
    && (int(pix.x) != int(resolution.x)-4 || fract(4.0*sin(iTime/10.))>0.95) && int(pix.x) != 1;
  if ( is_pixel && is_not_broken ) {
    float val = (orig.r+orig.g+orig.b)/3.0;
    int shade = int(min(3.0,4.0*log(1.0+val*1.71)));
    col = palette[shade];
    vec2 offs = 3.*vec2(0.5+0.5*sin(iTime), 0.5+0.5*cos(iTime/1.2));
    vec2 cen = vec2(0.5,0.5) + offs;
    col += vec3(0.1,0.14,0.01)*(0.5+0.5*sin(atan(cen.x,cen.y)));
    col -= vec3(0.8,1.0,0.5)*5.0*sin(loudness)*length(uv-coord);
  }
  col *= 1.1 - 0.3*distance(coord,vec2(0.5,0.5));
  col = mix(orig,col,blend_factor);
  fragColor = vec4(col,1.0);
}`};var B5={name:"CMYK Halftone",scope:"screen",author:"tsone",authorUrl:"https://www.shadertoy.com/user/tsone",src:"https://www.shadertoy.com/view/Mdf3Dn",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
fn rgb2cmyki(c: vec3f) -> vec4f {
  let k = max(max(c.r, c.g), c.b);
  return min(vec4f(c / k, k), vec4f(1.0));
}
fn cmyki2rgb(c: vec4f) -> vec3f { return c.rgb * c.a; }
fn grid(px: vec2f, S: f32) -> vec2f { return px - fmod2(px, vec2f(S)); }
fn ss4(v: vec4f) -> vec4f { return smoothstep(vec4f(0.888 - 0.288), vec4f(0.888 + 0.288), v); }
fn rotm(r: f32) -> mat2x2f {
  let cr = cos(r); let sr = sin(r);
  return mat2x2f(cr, -sr, sr, cr);
}
fn halftone(fc: vec2f, m: mat2x2f, S: f32) -> vec4f {
  let ORIGIN = 0.5 * U.iResolution.xy;
  let smp = (grid(m * fc, S) + 0.5*S) * m;
  let s = min(length(fc - smp) / (1.48 * 0.5 * S), 1.0);  // DOTSIZE 1.48
  var texc = iColor0((smp + ORIGIN) / U.iResolution.xy).rgb;
  texc = pow(texc, vec3f(2.2));                            // gamma decode
  return rgb2cmyki(texc) + s;
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let SPEED = 0.57; let MIN_S = 2.5; let MAX_S = 19.0;
  let ORIGIN = 0.5 * U.iResolution.xy;
  var R = SPEED * 0.333 * U.iTime;
  var S = MIN_S + (MAX_S - MIN_S) * (0.5 - 0.5*cos(SPEED*U.iTime));
  if (U.iMouse.z > 0.5) {
    S = MIN_S + (MAX_S - MIN_S) * 2.0 * abs(U.iMouse.x - ORIGIN.x) / U.iResolution.x;
    R = radians(180.0 * (U.iMouse.y - ORIGIN.y) / U.iResolution.y);
  }
  let fc = fragCoord - ORIGIN;
  let c = cmyki2rgb(ss4(vec4f(
    halftone(fc, rotm(R + radians(15.0)), S).r,
    halftone(fc, rotm(R + radians(75.0)), S).g,
    halftone(fc, rotm(R), S).b,
    halftone(fc, rotm(R + radians(45.0)), S).a)));
  return vec4f(pow(c, vec3f(1.0 / 2.2)), 1.0);              // gamma encode
}`,glsl:`
#define DOTSIZE 1.48
#define D2R(d) radians(d)
#define MIN_S 2.5
#define MAX_S 19.0
#define SPEED 0.57
#define SST 0.888
#define SSQ 0.288
#define ORIGIN (0.5 * iResolution.xy)
float R;
float S;
vec4 rgb2cmyki(in vec3 c) {
  float k = max(max(c.r, c.g), c.b);
  return min(vec4(c.rgb / k, k), 1.0);
}
vec3 cmyki2rgb(in vec4 c) { return c.rgb * c.a; }
vec2 px2uv(in vec2 px) { return vec2(px / iResolution.xy); }
vec2 grid(in vec2 px) { return px - mod(px,S); }
vec4 ss(in vec4 v) { return smoothstep(SST-SSQ, SST+SSQ, v); }
vec4 halftone(in vec2 fc,in mat2 m) {
  vec2 smp = (grid(m*fc) + 0.5*S) * m;
  float s = min(length(fc-smp) / (DOTSIZE*0.5*S), 1.0);
  vec3 texc = texture2D(iChannel0, px2uv(smp+ORIGIN)).rgb;
  texc = pow(texc, vec3(2.2));
  vec4 c = rgb2cmyki(texc);
  return c+s;
}
mat2 rotm(in float r) {
  float cr = cos(r); float sr = sin(r);
  return mat2(cr,-sr, sr,cr);
}
void mainImage( out vec4 fragColor, in vec2 fragCoord ) {
  R = SPEED*0.333*iTime;
  S = MIN_S + (MAX_S-MIN_S) * (0.5 - 0.5*cos(SPEED*iTime));
  if (iMouse.z > 0.5) {
    S = MIN_S + (MAX_S-MIN_S) * 2.0*abs(iMouse.x-ORIGIN.x) / iResolution.x;
    R = D2R(180.0 * (iMouse.y-ORIGIN.y) / iResolution.y);
  }
  vec2 fc = fragCoord.xy - ORIGIN;
  mat2 mc = rotm(R + D2R(15.0));
  mat2 mm = rotm(R + D2R(75.0));
  mat2 my = rotm(R);
  mat2 mk = rotm(R + D2R(45.0));
  vec3 c = cmyki2rgb(ss(vec4(
    halftone(fc, mc).r, halftone(fc, mm).g,
    halftone(fc, my).b, halftone(fc, mk).a
  )));
  c = pow(c, vec3(1.0/2.2));
  fragColor = vec4(c, 1.0);
}`};var W5=`
    0x3Cu,0x66u,0x6Eu,0x76u,0x66u,0x66u,0x3Cu,0x00u,
    0x18u,0x38u,0x18u,0x18u,0x18u,0x18u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x0Cu,0x18u,0x30u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x1Cu,0x06u,0x66u,0x3Cu,0x00u,
    0x0Cu,0x1Cu,0x3Cu,0x6Cu,0x7Eu,0x0Cu,0x0Cu,0x00u,
    0x7Eu,0x60u,0x7Cu,0x06u,0x06u,0x66u,0x3Cu,0x00u,
    0x1Cu,0x30u,0x60u,0x7Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x7Eu,0x06u,0x0Cu,0x18u,0x30u,0x30u,0x30u,0x00u,
    0x3Cu,0x66u,0x66u,0x3Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x3Cu,0x66u,0x66u,0x3Eu,0x06u,0x0Cu,0x38u,0x00u`,Z5={name:"matrix",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
fn mHash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn mLuma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
fn mGlyphBit(g: i32, gx: i32, gy: i32) -> f32 {
  var rows = array<u32, 80>(${W5});
  return f32((rows[g * 8 + gy] >> u32(7 - gx)) & 1u);
}
// Rain in a surface frame: c = across, f = fall. Returns (glyph intensity, head glow).
fn mRain(c: f32, f: f32, cell: f32, span: f32) -> vec2f {
  let col = floor(c / cell);
  var inten = 0.0; var headGlow = 0.0;
  for (var s = 0; s < 3; s = s + 1) {                              // several streams per column
    let h = mHash(vec2f(col, f32(s) * 17.0));
    let speed = 12.0 + h * 40.0;                                   // world units / sec
    let phase = mHash(vec2f(col, f32(s) * 5.0 + 1.0)) * span;
    let headF = fmod(U.iTime * speed + phase, span);
    let t = fmod(headF - fmod(f, span), span);                     // distance up-trail from the head
    let trail = span * (0.35 + h * 0.55);                          // scales with span -> gaps at any cell
    if (t < trail) {
      inten = max(inten, 1.0 - t / trail);
      headGlow = max(headGlow, 1.0 - smoothstep(0.0, cell * 1.5, t));
    }
  }
  let flip = floor(U.iTime * 6.0 + f * 0.02);
  let gi = i32(mHash(vec2f(col * 1.3 + floor(f / cell) * 2.7, flip)) * 10.0);
  let inCell = vec2f(fract(c / cell), fract(f / cell));
  return vec2f(inten * mGlyphBit(gi, i32(inCell.x * 8.0), i32(inCell.y * 8.0)), headGlow);
}
// Depth+normal edge strength at uv (0..1), same detector as the outline effect.
fn mNd(uv: vec2f) -> vec4f { return textureSampleLevel(iChannelND, iSampler, uv, 0.0); }
fn mEdge(uv: vec2f) -> f32 {
  let px = 1.5 / U.iResolution.xy;
  let cc = mNd(uv);
  let d0 = cc.w; let n0 = normalize(cc.xyz);
  var o = array(vec2f(px.x, 0.0), vec2f(-px.x, 0.0), vec2f(0.0, px.y), vec2f(0.0, -px.y));
  var e = 0.0;
  for (var i = 0; i < 4; i = i + 1) {
    let s = mNd(uv + o[i]);
    e = e + abs(s.w - d0) / max(d0, 1.0) + (1.0 - clamp(dot(normalize(s.xyz), n0), 0.0, 1.0));
  }
  return smoothstep(0.35, 0.7, e);
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let d = iDepth0(uv);
  if (d < 1.0) {
    if ((U.iFilterFlags & 1u) == 0u) { return iColor0(uv); }       // UI / weapon: leave alone unless explicitly targeted
    let rr = mRain(fragCoord.x, fragCoord.y, 10.0, 150.0);
    let code = mix(vec3f(0.15, 1.0, 0.35), vec3f(0.75, 1.0, 0.85), rr.y) * rr.x;
    let lum = mLuma(iColor0(uv).rgb);
    let body = vec3f(0.12, 0.9, 0.35) * (0.25 + 1.15 * lum);
    return vec4f(body + code, 1.0);
  }

  // Glowing outline: brightest on the edge (core), a disk of samples out to R px
  // for the falloff halo. Computed before the sky test so it bleeds into the void.
  let R = 6.0;
  let core = mEdge(uv);
  var halo = core;
  for (var i = 0; i < 12; i = i + 1) {
    let a = f32(i) * 2.39996323;                                   // golden angle spiral
    let r = R * (f32(i) + 1.0) / 12.0;
    halo = max(halo, mEdge(uv + vec2f(cos(a), sin(a)) * r / U.iResolution.xy) * (1.0 - r / R));
  }
  let outline = vec3f(0.1, 1.0, 0.35) * halo * 0.3                 // green glow
              + vec3f(0.7, 1.0, 0.85) * core * 0.1;                // white-hot core

  if (iDepth01(uv) >= 0.999) { return vec4f(outline, 1.0); }       // sky / far: just the glow

  let P = iWorldPos(uv);
  let N = normalize(iNormal0(uv));
  let aN = abs(N);
  let isSpr = step(1.5, iSpriteCategory(uv));   // 1 on world sprites (category >= 2)
  // Surface frame. c = across, f = fall/flow. Sprites are billboards, so ignore
  // the fake normal and force a vertical fall down their world-space plane.
  var c = 0.0; var f = 0.0;
  if (isSpr > 0.5) { c = (P.x + P.z) * 0.7071; f = -P.y; }
  else if (aN.y >= aN.x && aN.y >= aN.z) { c = P.x; f = P.z; }     // floor/ceiling: flow along Z
  else if (aN.x >= aN.z) { c = P.z; f = -P.y; }                    // X-facing wall: fall down
  else { c = P.x; f = -P.y; }                                      // Z-facing wall: fall down

  let cell = select(4.0, 2.0, isSpr > 0.5);                        // sprites: finer, faster code
  let span = select(60.0, 30.0, isSpr > 0.5);
  let rr = mRain(c, f, cell, span);
  let code = mix(vec3f(0.15, 1.0, 0.35), vec3f(0.75, 1.0, 0.85), rr.y) * rr.x;
  let lum = mLuma(iColor0(uv).rgb);

  if (isSpr > 0.5) {
    // Glowing green figure with the code streaming over it (the sprite as code).
    let body = vec3f(0.12, 0.9, 0.35) * (0.3 + 1.2 * lum);
    return vec4f(body + code + outline, 1.0);
  }
  let fade = clamp(1.0 - d / 12000.0, 0.15, 1.0);
  return vec4f(code * (0.25 + 1.6 * lum) * fade + outline, 1.0);
}`,glsl:`
float mHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mLuma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
float mGlyphBit(int g, int gx, int gy){
  uint rows[80] = uint[80](${W5});
  return float((rows[g * 8 + gy] >> uint(7 - gx)) & 1u);
}
vec2 mRain(float c, float f, float cell, float span){
  float col = floor(c / cell);
  float inten = 0.0, headGlow = 0.0;
  for (int s = 0; s < 3; s++) {
    float h = mHash(vec2(col, float(s) * 17.0));
    float speed = 12.0 + h * 40.0;
    float phase = mHash(vec2(col, float(s) * 5.0 + 1.0)) * span;
    float headF = mod(iTime * speed + phase, span);
    float t = mod(headF - mod(f, span), span);
    float trail = span * (0.35 + h * 0.55);
    if (t < trail) {
      inten = max(inten, 1.0 - t / trail);
      headGlow = max(headGlow, 1.0 - smoothstep(0.0, cell * 1.5, t));
    }
  }
  float flip = floor(iTime * 6.0 + f * 0.02);
  int gi = int(mHash(vec2(col * 1.3 + floor(f / cell) * 2.7, flip)) * 10.0);
  vec2 inCell = vec2(fract(c / cell), fract(f / cell));
  return vec2(inten * mGlyphBit(gi, int(inCell.x * 8.0), int(inCell.y * 8.0)), headGlow);
}
vec4 mNd(vec2 uv){ return texture(iChannelND, uv); }
float mEdge(vec2 uv){
  vec2 px = 1.5 / iResolution.xy;
  vec4 cc = mNd(uv);
  float d0 = cc.w; vec3 n0 = normalize(cc.xyz);
  vec2 o[4];
  o[0]=vec2(px.x,0.0); o[1]=vec2(-px.x,0.0); o[2]=vec2(0.0,px.y); o[3]=vec2(0.0,-px.y);
  float e = 0.0;
  for (int i=0;i<4;i++){
    vec4 s = mNd(uv+o[i]);
    e += abs(s.w-d0)/max(d0,1.0) + (1.0 - clamp(dot(normalize(s.xyz), n0), 0.0, 1.0));
  }
  return smoothstep(0.35, 0.7, e);
}
void mainImage( out vec4 fragColor, in vec2 fc ) {
  vec2 uv = fc / iResolution.xy;
  float d = iDepth0(uv);
  if (d < 1.0) {
    if ((iFilterFlags & 1u) == 0u) { fragColor = iColor0(uv); return; }
    vec2 rr = mRain(fc.x, iResolution.y - fc.y, 10.0, 150.0);
    vec3 code = mix(vec3(0.15, 1.0, 0.35), vec3(0.75, 1.0, 0.85), rr.y) * rr.x;
    float lum = mLuma(iColor0(uv).rgb);
    vec3 body = vec3(0.12, 0.9, 0.35) * (0.25 + 1.15 * lum);
    fragColor = vec4(body + code, 1.0);
    return;
  }

  float R = 6.0;
  float core = mEdge(uv);
  float halo = core;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.39996323;
    float r = R * (float(i) + 1.0) / 12.0;
    halo = max(halo, mEdge(uv + vec2(cos(a), sin(a)) * r / iResolution.xy) * (1.0 - r / R));
  }
  vec3 outline = vec3(0.1, 1.0, 0.35) * halo * 0.3
               + vec3(0.7, 1.0, 0.85) * core * 0.1;

  if (iDepth01(uv) >= 0.999) { fragColor = vec4(outline, 1.0); return; }

  vec3 P = iWorldPos(uv);
  vec3 N = normalize(iNormal0(uv));
  vec3 aN = abs(N);
  float isSpr = step(1.5, iSpriteCategory(uv));   // 1 on world sprites (category >= 2)
  float c, f;
  if (isSpr > 0.5) { c = (P.x + P.z) * 0.7071; f = -P.y; }
  else if (aN.y >= aN.x && aN.y >= aN.z) { c = P.x; f = P.z; }
  else if (aN.x >= aN.z) { c = P.z; f = -P.y; }
  else { c = P.x; f = -P.y; }

  float cell = isSpr > 0.5 ? 2.0 : 4.0;                            // sprites: finer, faster code
  float span = isSpr > 0.5 ? 30.0 : 60.0;
  vec2 rr = mRain(c, f, cell, span);
  vec3 code = mix(vec3(0.15, 1.0, 0.35), vec3(0.75, 1.0, 0.85), rr.y) * rr.x;
  float lum = mLuma(iColor0(uv).rgb);

  if (isSpr > 0.5) {
    vec3 body = vec3(0.12, 0.9, 0.35) * (0.3 + 1.2 * lum);
    fragColor = vec4(body + code + outline, 1.0);
    return;
  }
  float fade = clamp(1.0 - d / 12000.0, 0.15, 1.0);
  fragColor = vec4(code * (0.25 + 1.6 * lum) * fade + outline, 1.0);
}`};var z5={name:"crosshatch",scope:"surface",defaultOnOverlay:!1,author:"thespite (Jaume Sanchez Elias)",authorUrl:"https://spite.github.io/sketch/",src:"https://github.com/spite/sketch/tree/master/cross-hatch-viii",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
fn luma3(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
// Tone source: a small blur of scene luma. DOOM's floor/ceiling textures shimmer
// per-pixel at grazing angles; sampling raw luma makes the hatch thresholds flip
// pixel-to-pixel (salt-and-pepper). Averaging a few taps smooths the density.
fn sceneLuma(uv: vec2f) -> f32 {
  let px = 1.4 / U.iResolution.xy;
  var s = luma3(iColor0(uv).rgb) * 2.0;
  s = s + luma3(iColor0(uv + vec2f( px.x,  px.y)).rgb);
  s = s + luma3(iColor0(uv + vec2f(-px.x,  px.y)).rgb);
  s = s + luma3(iColor0(uv + vec2f( px.x, -px.y)).rgb);
  s = s + luma3(iColor0(uv + vec2f(-px.x, -px.y)).rgb);
  return s / 6.0;
}
fn rot2(p: vec2f, a: f32) -> vec2f { let c = cos(a); let s = sin(a); return vec2f(p.x * c - p.y * s, p.x * s + p.y * c); }
// One set of thin parallel ink strokes, returned as PAPER-ness (1 = paper, 0 =
// ink at a stroke centre). A thin anti-aliased line (distance-to-centre vs the
// pixel footprint fwidth) rather than a 50%-duty sine, so it reads as pen strokes
// instead of fat bands. When a pixel spans more than a stroke (grazing / far) the
// smoothstep naturally widens and the strokes fade to light tone \u2014 free LOD, no
// aliasing.
fn hpattern(qr: vec2f, angle: f32) -> f32 {
  let c = rot2(qr, angle);
  let x = c.y * 0.15915494;                                // /2pi: one stroke per unit
  let dc = min(fract(x), 1.0 - fract(x));                  // 0 at a stroke centre, 0.5 between
  let w = fwidth(x) + 1e-4;
  return smoothstep(0.09 - w, 0.09 + w, dc);               // thin ink line, AA + LOD fade
}
// Project the line pattern on the three world planes, weighted by the squared
// normal \u2014 strokes lie ON the surface (thespite's texCube).
fn texCube(p: vec3f, angle: f32, n: vec3f) -> f32 {
  let v = vec3f(hpattern(p.yz, angle), hpattern(p.zx, angle), hpattern(p.xy, angle));
  return dot(v, n * n);
}
// One octave of hatching: three tone-gated cross directions, returned as
// paper-ness (1 = paper, lower = inked strokes).
fn hatchLayers(coords: vec3f, n: vec3f, l: f32) -> f32 {
  let TAU = 6.28318530718;
  let a = 1.45;
  let h0 = texCube(coords, a, n);
  let h1 = texCube(2.0 * coords, a - TAU / 8.0, n);
  let h2 = texCube(2.0 * coords, a + TAU / 8.0, n);
  var line = mix(1.0, h0, smoothstep(0.12, 0.28, l));
  line = line * mix(1.0, h1, smoothstep(0.42, 0.58, l));
  line = line * mix(1.0, h2, smoothstep(0.72, 0.88, l));
  return line;
}
fn burn1(base: f32, blend: f32) -> f32 { if (blend <= 0.0) { return 0.0; } return max(1.0 - (1.0 - base) / blend, 0.0); }
fn colorBurn(base: vec3f, blend: vec3f, opacity: f32) -> vec3f {
  let b = vec3f(burn1(base.x, blend.x), burn1(base.y, blend.y), burn1(base.z, blend.z));
  return mix(base, b, opacity);
}

fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let grain = iChan(iNoiseValue, fragCoord / 512.0).r;
  let paper = vec3f(0.94, 0.92, 0.86) * (0.93 + 0.07 * grain);
  let ink = vec3f(0.06, 0.07, 0.10);

  let d = iDepth0(uv);
  let P = iWorldPos(uv);
  var N = normalize(iNormal0(uv));
  N = N * select(1.0, -1.0, dot(N, normalize(U.iCamPos - P)) < 0.0);

  // Sprites are flat billboards; fake a domed normal from the sprite UV so they
  // hatch like rounded volumes (centre faces the camera, edges bow away).
  var Nsh = N;
  if (iSpriteCategory(uv) > 1.5) {   // crisp, point-sampled sprite test (not the edge-smeared iSprite)
    let pc = (iUV0(uv) - vec2f(0.5, 0.5)) * 1.0;
    let z = sqrt(max(0.0, 1.0 - dot(pc, pc)));
    Nsh = normalize(U.iCamRight * pc.x - U.iCamUp * pc.y - U.iCamFwd * z);
  }

  // DOOM shades per-sector/-distance, so a flat wall is one tone -> one hatch
  // density. Add an artificial key light + a camera headlamp (angle + distance
  // falloff) so different-facing surfaces and nearer spots read lighter.
  let key = normalize(vec3f(0.5, 0.8, 0.35));
  let kL = max(dot(Nsh, key), 0.0);
  let toEye = U.iCamPos - P;
  let dist = length(toEye);
  let L = toEye / max(dist, 0.001);
  let head = max(dot(Nsh, L), 0.0) * clamp(1.0 - dist / 1400.0, 0.0, 1.0);
  // Brightness is the real scene tone PLUS additive artificial light, so lit /
  // near / camera-facing surfaces read lighter (fewer strokes) and shaded ones
  // stay dense \u2014 flat DOOM walls stop being one uniform field.
  let isOverlay = d < 1.0 && (U.iFilterFlags & 1u) != 0u;
  let scn = sceneLuma(uv);
  let bWorld = clamp(0.12 + 0.62 * scn + 0.24 * kL + 0.30 * head, 0.0, 1.0);
  let b = select(bWorld, clamp(0.10 + 0.85 * scn, 0.0, 1.0), isOverlay);
  let l = min(1.0 - b, 0.82);                             // ink density (capped: never solid black)

  // Distance-adaptive octaves: the stroke world-frequency halves every depth
  // octave, so screen stroke spacing stays ~constant WITHOUT a per-pixel
  // frequency warp (which bent the strokes into arcs). Two neighbouring octaves
  // crossfade, and each is still straight world-locked lines.
  let ld = log2(max(dist, 1.0) / 160.0);
  let oct = floor(ld);
  let fA = 6.4 * exp2(-oct);
  let pA = select(P * fA, vec3f(fragCoord * 0.35, 0.0), isOverlay);
  let pB = select(P * (fA * 0.5), vec3f(fragCoord * 0.175, 0.0), isOverlay);
  let nH = select(Nsh, vec3f(0.0, 0.0, 1.0), isOverlay);
  let blendOct = select(ld - oct, 0.0, isOverlay);
  let line = mix(hatchLayers(pA, nH, l), hatchLayers(pB, nH, l), blendOct);
  var col = colorBurn(paper, ink, 1.0 - line);

  // Ink outline: normal discontinuities (creases) + a depth SECOND difference
  // (Laplacian). Using the second difference, not the first, keeps grazing floors
  // and ceilings \u2014 which have a steep but smooth depth gradient \u2014 from reading as
  // one solid inked band, while real silhouettes still spike.
  let px = 1.3 / U.iResolution.xy;
  let dx = vec2f(px.x, 0.0);
  let dy = vec2f(0.0, px.y);
  let d0 = iDepth0(uv);
  let lap = abs(iDepth0(uv + dx) + iDepth0(uv - dx) - 2.0 * d0)
          + abs(iDepth0(uv + dy) + iDepth0(uv - dy) - 2.0 * d0);
  let edgeD = lap / max(d0, 1.0);
  let n0 = normalize(iNormal0(uv));
  var en = (1.0 - clamp(dot(normalize(iNormal0(uv + dx)), n0), 0.0, 1.0))
         + (1.0 - clamp(dot(normalize(iNormal0(uv - dx)), n0), 0.0, 1.0))
         + (1.0 - clamp(dot(normalize(iNormal0(uv + dy)), n0), 0.0, 1.0))
         + (1.0 - clamp(dot(normalize(iNormal0(uv - dy)), n0), 0.0, 1.0));
  if (!isOverlay) { col = mix(col, ink, smoothstep(0.9, 1.8, en + edgeD * 6.0)); }

  if (iDepth01(uv) >= 0.999) { col = paper; }             // sky / far = blank paper
  if (d < 1.0 && !isOverlay) { col = iColor0(uv).rgb; }   // UI / weapon: leave alone unless explicitly targeted
  return vec4f(col, 1.0);
}`,glsl:`
float luma3(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
// Blurred scene luma for tone (see WGSL note): smooths grazing-angle texture
// shimmer so the hatch density doesn't flip pixel-to-pixel.
float sceneLuma(vec2 uv) {
  vec2 px = 1.4 / iResolution.xy;
  float s = luma3(iColor0(uv).rgb) * 2.0;
  s += luma3(iColor0(uv + vec2( px.x,  px.y)).rgb);
  s += luma3(iColor0(uv + vec2(-px.x,  px.y)).rgb);
  s += luma3(iColor0(uv + vec2( px.x, -px.y)).rgb);
  s += luma3(iColor0(uv + vec2(-px.x, -px.y)).rgb);
  return s / 6.0;
}
vec2 rot2(vec2 p, float a) { float c = cos(a); float s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
// Thin ink stroke as paper-ness (see WGSL note): distance-to-centre vs pixel
// footprint, so strokes stay thin and fade to light tone when under-sampled.
float hpattern(vec2 qr, float angle) {
  vec2 c = rot2(qr, angle);
  float x = c.y * 0.15915494;                              // /2pi: one stroke per unit
  float dc = min(fract(x), 1.0 - fract(x));                // 0 at a stroke centre, 0.5 between
  float w = fwidth(x) + 1e-4;
  return smoothstep(0.09 - w, 0.09 + w, dc);
}
float texCube(vec3 p, float angle, vec3 n) {
  vec3 v = vec3(hpattern(p.yz, angle), hpattern(p.zx, angle), hpattern(p.xy, angle));
  return dot(v, n * n);
}
float hatchLayers(vec3 coords, vec3 n, float l) {
  float TAU = 6.28318530718;
  float a = 1.45;
  float h0 = texCube(coords, a, n);
  float h1 = texCube(2.0 * coords, a - TAU / 8.0, n);
  float h2 = texCube(2.0 * coords, a + TAU / 8.0, n);
  float line = mix(1.0, h0, smoothstep(0.12, 0.28, l));
  line *= mix(1.0, h1, smoothstep(0.42, 0.58, l));
  line *= mix(1.0, h2, smoothstep(0.72, 0.88, l));
  return line;
}
float burn1(float base, float blend) { return (blend <= 0.0) ? 0.0 : max(1.0 - (1.0 - base) / blend, 0.0); }
vec3 colorBurn(vec3 base, vec3 blend, float opacity) {
  vec3 b = vec3(burn1(base.r, blend.r), burn1(base.g, blend.g), burn1(base.b, blend.b));
  return mix(base, b, opacity);
}

void mainImage(out vec4 fragColor, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  float grain = iChan(iNoiseValue, fc / 512.0).r;
  vec3 paper = vec3(0.94, 0.92, 0.86) * (0.93 + 0.07 * grain);
  vec3 ink = vec3(0.06, 0.07, 0.10);

  float d = iDepth0(uv);
  vec3 P = iWorldPos(uv);
  vec3 N = normalize(iNormal0(uv));
  if (dot(N, normalize(iCamPos - P)) < 0.0) N = -N;

  vec3 Nsh = N;
  if (iSpriteCategory(uv) > 1.5) {   // crisp, point-sampled sprite test (not the edge-smeared iSprite)
    vec2 pc = (iUV0(uv) - vec2(0.5)) * 1.0;
    float z = sqrt(max(0.0, 1.0 - dot(pc, pc)));
    Nsh = normalize(iCamRight * pc.x - iCamUp * pc.y - iCamFwd * z);
  }

  vec3 key = normalize(vec3(0.5, 0.8, 0.35));
  float kL = max(dot(Nsh, key), 0.0);
  vec3 toEye = iCamPos - P;
  float dist = length(toEye);
  vec3 L = toEye / max(dist, 0.001);
  float head = max(dot(Nsh, L), 0.0) * clamp(1.0 - dist / 1400.0, 0.0, 1.0);
  bool isOverlay = d < 1.0 && (iFilterFlags & 1u) != 0u;
  float scn = sceneLuma(uv);
  float b = isOverlay ? clamp(0.10 + 0.85 * scn, 0.0, 1.0) : clamp(0.12 + 0.62 * scn + 0.24 * kL + 0.30 * head, 0.0, 1.0);
  float l = min(1.0 - b, 0.82);

  // Distance-adaptive octaves (see WGSL note): world-frequency halves each depth
  // octave for ~constant screen spacing without a per-pixel frequency warp.
  float ld = log2(max(dist, 1.0) / 160.0);
  float oct = floor(ld);
  float fA = 6.4 * exp2(-oct);
  vec3 pA = isOverlay ? vec3(fc * 0.35, 0.0) : P * fA;
  vec3 pB = isOverlay ? vec3(fc * 0.175, 0.0) : P * (fA * 0.5);
  vec3 nH = isOverlay ? vec3(0.0, 0.0, 1.0) : Nsh;
  float line = mix(hatchLayers(pA, nH, l), hatchLayers(pB, nH, l), isOverlay ? 0.0 : (ld - oct));
  vec3 col = colorBurn(paper, ink, 1.0 - line);

  // Ink outline: normal creases + depth SECOND difference (Laplacian), so grazing
  // floors/ceilings don't read as solid inked bands (see WGSL note).
  vec2 px = 1.3 / iResolution.xy;
  vec2 dx = vec2(px.x, 0.0);
  vec2 dy = vec2(0.0, px.y);
  float d0 = iDepth0(uv);
  float lap = abs(iDepth0(uv + dx) + iDepth0(uv - dx) - 2.0 * d0)
            + abs(iDepth0(uv + dy) + iDepth0(uv - dy) - 2.0 * d0);
  float edgeD = lap / max(d0, 1.0);
  vec3 n0 = normalize(iNormal0(uv));
  float en = (1.0 - clamp(dot(normalize(iNormal0(uv + dx)), n0), 0.0, 1.0))
           + (1.0 - clamp(dot(normalize(iNormal0(uv - dx)), n0), 0.0, 1.0))
           + (1.0 - clamp(dot(normalize(iNormal0(uv + dy)), n0), 0.0, 1.0))
           + (1.0 - clamp(dot(normalize(iNormal0(uv - dy)), n0), 0.0, 1.0));
  if (!isOverlay) col = mix(col, ink, smoothstep(0.9, 1.8, en + edgeD * 6.0));

  if (iDepth01(uv) >= 0.999) col = paper;
  if (d < 1.0 && !isOverlay) col = iColor0(uv).rgb;
  fragColor = vec4(col, 1.0);
}`};var V5={name:"chtest",scope:"surface",author:"Claude",hidden:!0,wgsl:`
// iChannel1: texture/test-checker.png
// iChannel2:
//   layers:
//     - texture/test-l0.png
//     - texture/test-l1.png
//     - texture/test-l2.png
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let checker = textureSample(iChannel1, iChannelSampler, uv * 4.0);
  let arr = textureSample(iChannel2, iChannelSampler, uv, i32(uv.x * 3.0));
  return select(arr, checker, uv.y > 0.5);
}`,glsl:`
// iChannel1: texture/test-checker.png
// iChannel2:
//   layers:
//     - texture/test-l0.png
//     - texture/test-l1.png
//     - texture/test-l2.png
void mainImage(out vec4 c, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  if (uv.y > 0.5) {
    c = texture(iChannel1, uv * 4.0);
  } else {
    int layer = int(uv.x * 3.0);
    c = texture(iChannel2, vec3(uv, float(layer)));
  }
}`};var Y5={name:"Sprite ID",scope:"surface",author:"Claude",wgsl:`fn sidTint(id: f32) -> vec3f {
    if (id < 2.5) { return vec3f(1.0, 0.15, 0.1); }   // 2 enemy   -> red
    if (id < 3.5) { return vec3f(0.15, 1.0, 0.2); }   // 3 powerup -> green
    if (id < 4.5) { return vec3f(1.0, 0.9, 0.15); }   // 4 effect  -> yellow
    if (id < 5.5) { return vec3f(0.22, 0.22, 0.25); } // 5 HUD     -> dark grey
    if (id < 6.5) { return vec3f(1.0, 1.0, 1.0); }    // 6 HUD num -> white
    return vec3f(1.0, 0.55, 0.1);                      // 7 weapon  -> orange
  }
  fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let c = iColor0(uv).rgb;
    let id = iSpriteCategory(uv);
    let luma = dot(c, vec3f(0.299, 0.587, 0.114));
    if (id < 1.5) { return vec4f(0.0, pow(luma, 1.5), 0.0, 1.0); }            // 1 world -> untouched
    return vec4f(sidTint(id) * (0.35 + 0.65 * luma), 1.0);
  }`,glsl:`vec3 sidTint(float id) {
    if (id < 2.5) return vec3(1.0, 0.15, 0.1);
    if (id < 3.5) return vec3(0.15, 1.0, 0.2);
    if (id < 4.5) return vec3(1.0, 0.9, 0.15);
    if (id < 5.5) return vec3(0.22, 0.22, 0.25);
    if (id < 6.5) return vec3(1.0, 1.0, 1.0);
    return vec3(1.0, 0.55, 0.1);
  }
  void mainImage(out vec4 col, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec3 c = iColor0(uv).rgb;
    float id = iSpriteCategory(uv);
    float luma = dot(c, vec3(0.299, 0.587, 0.114));
    if (id < 1.5) { col = vec4(0.0, pow(luma, 1.5), 0.0, 1.0); return; }
    col = vec4(sidTint(id) * (0.35 + 0.65 * luma), 1.0);
  }`};var K5={name:"Surface ID",scope:"surface",author:"Claude",wgsl:`fn surfTint(kind: f32) -> vec3f {
    if (kind < 1.5) { return vec3f(0.15, 0.35, 1.0); }   // 1 floor       -> blue
    if (kind < 2.5) { return vec3f(0.6, 0.2, 0.9); }     // 2 ceiling     -> purple
    if (kind < 3.5) { return vec3f(0.5, 0.65, 0.5); }    // 3 wall upper  -> pale green
    if (kind < 4.5) { return vec3f(0.9, 0.9, 0.55); }    // 4 wall middle -> sand
    if (kind < 5.5) { return vec3f(0.3, 0.5, 0.35); }    // 5 wall lower  -> dark green
    return vec3f(0.7, 0.7, 0.72);                        // 6 wall solid  -> grey
  }
  fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let c = iColor0(uv).rgb;
    let luma = dot(c, vec3f(0.299, 0.587, 0.114));
    let kind = iSurfaceKind(uv);
    if (kind < 0.5) { return vec4f(c, 1.0); }            // sprites / HUD / sky untouched

    var tint = surfTint(kind);
    // Specials win over the plain kind, most-interesting last.
    if (iSurfaceHas(uv, kSpcMover))    { tint = vec3f(0.45, 0.45, 0.9); }
    if (iSurfaceHas(uv, kSpcDamage))   { tint = vec3f(0.35, 1.0, 0.15); }
    if (iSurfaceHas(uv, kSpcSecret))   { tint = vec3f(1.0, 1.0, 0.3); }
    if (iSurfaceHas(uv, kSpcTeleport)) { tint = vec3f(0.2, 1.0, 1.0); }
    if (iSurfaceHas(uv, kSpcLift))     { tint = vec3f(0.1, 0.8, 0.95); }
    if (iSurfaceHas(uv, kSpcDoor))     { tint = vec3f(1.0, 0.55, 0.1); }
    if (iSurfaceHas(uv, kSpcSwitch))   { tint = vec3f(1.0, 0.15, 0.85); }
    if (iSurfaceHas(uv, kSpcExit))     { tint = vec3f(1.0, 0.1, 0.1); }
    return vec4f(tint * (0.3 + 0.7 * luma), 1.0);
  }`,glsl:`vec3 surfTint(float kind) {
    if (kind < 1.5) return vec3(0.15, 0.35, 1.0);
    if (kind < 2.5) return vec3(0.6, 0.2, 0.9);
    if (kind < 3.5) return vec3(0.5, 0.65, 0.5);
    if (kind < 4.5) return vec3(0.9, 0.9, 0.55);
    if (kind < 5.5) return vec3(0.3, 0.5, 0.35);
    return vec3(0.7, 0.7, 0.72);
  }
  void mainImage(out vec4 col, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec3 c = iColor0(uv).rgb;
    float luma = dot(c, vec3(0.299, 0.587, 0.114));
    float kind = iSurfaceKind(uv);
    if (kind < 0.5) { col = vec4(c, 1.0); return; }

    vec3 tint = surfTint(kind);
    if (iSurfaceHas(uv, kSpcMover))    tint = vec3(0.45, 0.45, 0.9);
    if (iSurfaceHas(uv, kSpcDamage))   tint = vec3(0.35, 1.0, 0.15);
    if (iSurfaceHas(uv, kSpcSecret))   tint = vec3(1.0, 1.0, 0.3);
    if (iSurfaceHas(uv, kSpcTeleport)) tint = vec3(0.2, 1.0, 1.0);
    if (iSurfaceHas(uv, kSpcLift))     tint = vec3(0.1, 0.8, 0.95);
    if (iSurfaceHas(uv, kSpcDoor))     tint = vec3(1.0, 0.55, 0.1);
    if (iSurfaceHas(uv, kSpcSwitch))   tint = vec3(1.0, 0.15, 0.85);
    if (iSurfaceHas(uv, kSpcExit))     tint = vec3(1.0, 0.1, 0.1);
    col = vec4(tint * (0.3 + 0.7 * luma), 1.0);
  }`};var j5={name:"materials",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`${Q0}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let src = iColor0(uv);
  let d = iDepth0(uv);
  if (d < 1.0) { return src; }                  // HUD / weapon: leave alone

  let P = iWorldPos(uv);
  let viewDir = normalize(P - U.iCamPos);

  // Sky is the only thing that writes category 0 with real depth. Point-sampled,
  // so the horizon stays crisp against the geometry in front of it.
  if (iSpriteCategory(uv) < 0.5) { return vec4f(env(viewDir), 1.0); }

  // Water/liquid realtime PBR is OFF by default and controlled by the UI toggle
  // (iWaterPbrEnabled()). When enabled, liquid flats shade procedurally.
  if (iWaterPbrEnabled() && iSurfaceIsLiquid(uv)) {
    let fp = d * (2.0 * U.iTanHalfFovY / U.iResolution.y);   // world size of one pixel
    return vec4f(slime(P, viewDir, fp), 1.0);
  }

  return src;
}`,glsl:`${J0}
void mainImage(out vec4 fragColor, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  vec4 src = iColor0(uv);
  float d = iDepth0(uv);
  if (d < 1.0) { fragColor = src; return; }

  vec3 P = iWorldPos(uv);
  vec3 viewDir = normalize(P - iCamPos);

  if (iSpriteCategory(uv) < 0.5) { fragColor = vec4(env(viewDir), 1.0); return; }

  if (iWaterPbrEnabled() && iSurfaceIsLiquid(uv)) {
    float fp = d * (2.0 * iTanHalfFovY / iResolution.y);
    fragColor = vec4(slime(P, viewDir, fp), 1.0);
    return;
  }

  fragColor = src;
}`};var X5={name:"chrome",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
// iChannel1:
//   faces:
//     - texture/pisa/posx.png
//     - texture/pisa/negx.png
//     - texture/pisa/posy.png
//     - texture/pisa/negy.png
//     - texture/pisa/posz.png
//     - texture/pisa/negz.png
fn env(dir: vec3f) -> vec3f {
  return textureSampleLevel(iChannel1, iChannelSampler, dir, 0.0).rgb;
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let d = iDepth0(uv);
  if (d < 1.0) {
    if ((U.iFilterFlags & 1u) == 0u) { return iColor0(uv); }       // UI / weapon: leave alone unless explicitly targeted
    let pc = (iUV0(uv) - vec2f(0.5, 0.5)) * 1.4;
    let z = sqrt(max(0.0, 1.0 - dot(pc, pc)));
    let N = normalize(U.iCamRight * pc.x - U.iCamUp * pc.y - U.iCamFwd * z);
    let vd = normalize(U.iCamFwd);
    let refl = env(reflect(vd, N));
    let base = iColor0(uv).rgb;
    let fres = pow(1.0 - max(dot(N, -vd), 0.0), 4.0);
    return vec4f(mix(refl * (0.7 + 0.6 * base), vec3f(1.0), fres * 0.5), 1.0);
  }

  let P = iWorldPos(uv);
  let viewDir = normalize(P - U.iCamPos);

  // Sky / far plane: show the environment straight along the view ray so the
  // level appears to sit inside the courtyard.
  if (iDepth01(uv) >= 0.999) { return vec4f(env(viewDir), 1.0); }

  var N = normalize(iNormal0(uv));
  N = N * select(1.0, -1.0, dot(N, normalize(U.iCamPos - P)) < 0.0);

  // Sprites are flat billboards; fake a domed normal from the sprite UV so they
  // reflect like curved chrome (centre faces the camera, edges bow away).
  if (iSpriteCategory(uv) > 1.5) {   // crisp, point-sampled sprite test (not the edge-smeared iSprite)
    let pc = (iUV0(uv) - vec2f(0.5, 0.5)) * 1.0;
    let z = sqrt(max(0.0, 1.0 - dot(pc, pc)));
    N = normalize(U.iCamRight * pc.x - U.iCamUp * pc.y - U.iCamFwd * z);
  }

  let refl = env(reflect(viewDir, N));
  let base = iColor0(uv).rgb;
  // Coloured metal: mostly the reflection, lightly tinted by the surface albedo,
  // plus a Fresnel rim that whitens at grazing angles like polished metal.
  let fres = pow(1.0 - max(dot(N, -viewDir), 0.0), 4.0);
  let col = mix(refl * (0.7 + 0.6 * base), vec3f(1.0), fres * 0.5);
  return vec4f(col, 1.0);
}`,glsl:`
// iChannel1:
//   faces:
//     - texture/pisa/posx.png
//     - texture/pisa/negx.png
//     - texture/pisa/posy.png
//     - texture/pisa/negy.png
//     - texture/pisa/posz.png
//     - texture/pisa/negz.png
vec3 env(vec3 dir) { return textureLod(iChannel1, dir, 0.0).rgb; }
void mainImage(out vec4 fragColor, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  float d = iDepth0(uv);
  if (d < 1.0) {
    if ((iFilterFlags & 1u) == 0u) { fragColor = iColor0(uv); return; }
    vec2 pc = (iUV0(uv) - vec2(0.5)) * 1.4;
    float z = sqrt(max(0.0, 1.0 - dot(pc, pc)));
    vec3 N = normalize(iCamRight * pc.x - iCamUp * pc.y - iCamFwd * z);
    vec3 vd = normalize(iCamFwd);
    vec3 refl = env(reflect(vd, N));
    vec3 base = iColor0(uv).rgb;
    float fres = pow(1.0 - max(dot(N, -vd), 0.0), 4.0);
    fragColor = vec4(mix(refl * (0.7 + 0.6 * base), vec3(1.0), fres * 0.5), 1.0);
    return;
  }

  vec3 P = iWorldPos(uv);
  vec3 viewDir = normalize(P - iCamPos);

  if (iDepth01(uv) >= 0.999) { fragColor = vec4(env(viewDir), 1.0); return; }

  vec3 N = normalize(iNormal0(uv));
  if (dot(N, normalize(iCamPos - P)) < 0.0) N = -N;

  if (iSpriteCategory(uv) > 1.5) {   // crisp, point-sampled sprite test (not the edge-smeared iSprite)
    vec2 pc = (iUV0(uv) - vec2(0.5)) * 1.0;
    float z = sqrt(max(0.0, 1.0 - dot(pc, pc)));
    N = normalize(iCamRight * pc.x - iCamUp * pc.y - iCamFwd * z);
  }

  vec3 refl = env(reflect(viewDir, N));
  vec3 base = iColor0(uv).rgb;
  float fres = pow(1.0 - max(dot(N, -viewDir), 0.0), 4.0);
  vec3 col = mix(refl * (0.7 + 0.6 * base), vec3(1.0), fres * 0.5);
  fragColor = vec4(col, 1.0);
}`};var q5={name:"SSAO",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
fn hash12(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.x, p.y, p.x) * 0.1031);
  p3 = p3 + dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let d = iDepth0(uv);
  if (d < 1.0) {
    if ((U.iFilterFlags & 1u) == 0u) { return iColor0(uv); }       // UI / weapon: leave alone unless explicitly targeted
    let lum = dot(iColor0(uv).rgb, vec3f(0.299, 0.587, 0.114));
    return vec4f(vec3f(0.35 + 0.65 * lum), 1.0);
  }
  if (iDepth01(uv) >= 0.999) { return vec4f(1.0); }        // sky / far = blank white

  let P = iWorldPos(uv);
  var N = normalize(iNormal0(uv));
  N = N * select(1.0, -1.0, dot(N, normalize(U.iCamPos - P)) < 0.0);

  // World AO radius -> screen-space sampling radius at this depth (perspective).
  let R = 96.0;
  let uvR = R / (2.0 * d) * vec2f(1.0 / U.iTanHalfFovX, 1.0 / U.iTanHalfFovY);
  let bias = 0.03;

  let SAMPLES = 24;
  let rot = hash12(fragCoord) * 6.2831853;
  var ao = 0.0;
  for (var i = 0; i < SAMPLES; i = i + 1) {
    let t = (f32(i) + 0.5) / f32(SAMPLES);
    let r = sqrt(t);                                        // uniform disk
    let a = f32(i) * 2.3999632 + rot;                       // golden angle + per-pixel rotation
    let Q = iWorldPos(uv + vec2f(cos(a), sin(a)) * r * uvR);
    let v = Q - P;
    let dl = length(v);
    let ndv = dot(N, v / max(dl, 1e-4));                    // is the neighbour above the tangent plane?
    let rangeW = clamp(1.0 - dl / R, 0.0, 1.0);             // ignore far neighbours (reduces haloing)
    ao = ao + max(ndv - bias, 0.0) * rangeW;
  }
  ao = ao / f32(SAMPLES);
  let occ = pow(clamp(1.0 - ao * 2.4, 0.0, 1.0), 1.4);      // strength + contrast

  let isSpr = iSpriteCategory(uv) > 1.5;
  let col = iColor0(uv).rgb;
  if (isSpr) {
    let lum = dot(col, vec3f(0.299, 0.587, 0.114)); // luma
    return vec4f(mix(col * occ, vec3f(1.0), 0.75), 1);
  }

  return vec4f(vec3f(occ), 1.0);
}`,glsl:`
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
void mainImage(out vec4 fragColor, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  float d = iDepth0(uv);
  if (d < 1.0) {
    if ((iFilterFlags & 1u) == 0u) { fragColor = iColor0(uv); return; }
    float lum = dot(iColor0(uv).rgb, vec3(0.299, 0.587, 0.114));
    fragColor = vec4(vec3(0.35 + 0.65 * lum), 1.0);
    return;
  }
  if (iDepth01(uv) >= 0.999) { fragColor = vec4(1.0); return; }

  vec3 P = iWorldPos(uv);
  vec3 N = normalize(iNormal0(uv));
  if (dot(N, normalize(iCamPos - P)) < 0.0) N = -N;

  float R = 96.0;
  vec2 uvR = R / (2.0 * d) * vec2(1.0 / iTanHalfFovX, 1.0 / iTanHalfFovY);
  float bias = 0.03;

  const int SAMPLES = 24;
  float rot = hash12(fc) * 6.2831853;
  float ao = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    float t = (float(i) + 0.5) / float(SAMPLES);
    float r = sqrt(t);
    float a = float(i) * 2.3999632 + rot;
    vec3 Q = iWorldPos(uv + vec2(cos(a), sin(a)) * r * uvR);
    vec3 v = Q - P;
    float dl = length(v);
    float ndv = dot(N, v / max(dl, 1e-4));
    float rangeW = clamp(1.0 - dl / R, 0.0, 1.0);
    ao += max(ndv - bias, 0.0) * rangeW;
  }
  ao /= float(SAMPLES);
  float occ = pow(clamp(1.0 - ao * 2.4, 0.0, 1.0), 1.4);

  bool isSpr = iSpriteCategory(uv) > 1.5;
  vec3 col = iColor0(uv).rgb;
  if (isSpr) {
    float lum = dot(col, vec3(0.299, 0.587, 0.114)); // luma
    fragColor = vec4(mix(col * occ, vec3(1.0), 0.75), 1);
    return;
  }

  fragColor = vec4(vec3(occ), 1.0);
}`};var $5={name:"1-bit",scope:"surface",author:"Claude",wgsl:`
fn luma3(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
// Ordered 8x8 Bayer threshold in [0,1), built recursively from the 2x2 pattern.
fn bayer2(a: vec2f) -> f32 { let b = floor(a); return fract(b.x * 0.5 + b.y * b.y * 0.75); }
fn bayer4(a: vec2f) -> f32 { return bayer2(a * 0.5) * 0.25 + bayer2(a); }
fn bayer8(a: vec2f) -> f32 { return bayer4(a * 0.5) * 0.25 + bayer2(a); }
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  var lum = luma3(iColor0(uv).rgb);
  // DOOM's palette is dark; lift the midtones so the dither lands near a 50/50
  // black/white balance instead of mostly black.
  lum = pow(clamp(lum * 1.5, 0.0, 1.0), 0.55);

  let bit = select(0.0, 1.0, lum > bayer8(fragCoord));
  let ink   = vec3f(0.07, 0.07, 0.09);
  let paper = vec3f(0.93, 0.91, 0.85);
  return vec4f(mix(ink, paper, bit), 1.0);
}`,glsl:`
float luma3(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float bayer2(vec2 a) { vec2 b = floor(a); return fract(b.x * 0.5 + b.y * b.y * 0.75); }
float bayer4(vec2 a) { return bayer2(a * 0.5) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(a * 0.5) * 0.25 + bayer2(a); }
void mainImage(out vec4 fragColor, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  float lum = luma3(iColor0(uv).rgb);
  lum = pow(clamp(lum * 1.5, 0.0, 1.0), 0.55);

  float bit = lum > bayer8(fc) ? 1.0 : 0.0;
  vec3 ink   = vec3(0.07, 0.07, 0.09);
  vec3 paper = vec3(0.93, 0.91, 0.85);
  fragColor = vec4(mix(ink, paper, bit), 1.0);
}`};var Q5=[b5,_5,v5,y5,A5,T5,P5,E5,L5,M5,R5,w5,C5,N5,I5,k5,D5,F5,O5,U5,G5,H5,B5,Z5,z5,Y5,K5,j5,X5,q5,$5,V5];var Th=["noiseRGBA","noiseValue","blueNoise","crosshatch"],ic=Th.length,Ce=1024;function Ph(e){let t=e>>>0;return()=>{t=t+1831565813|0;let r=Math.imul(t^t>>>15,1|t);return r=r+Math.imul(r^r>>>7,61|r)^r,((r^r>>>14)>>>0)/4294967296}}var J5=e=>e*e*(3-2*e);function Eh(e){let t=new Uint8Array(Ce*Ce*4);for(let r=0;r<t.length;r++)t[r]=e()*256|0;return t}function Lh(e){let r=new Float32Array(16384);for(let o=0;o<r.length;o++)r[o]=e();let n=new Uint8Array(Ce*Ce*4),a=128/Ce;for(let o=0;o<Ce;o++)for(let i=0;i<Ce;i++){let s=i*a,l=o*a,c=Math.floor(s)%128,f=Math.floor(l)%128,d=(c+1)%128,p=(f+1)%128,m=J5(s-Math.floor(s)),S=J5(l-Math.floor(l)),x=r[f*128+c],g=r[f*128+d],u=r[p*128+c],h=r[p*128+d],v=((x*(1-m)+g*m)*(1-S)+(u*(1-m)+h*m)*S)*255|0,F=(o*Ce+i)*4;n[F]=v,n[F+1]=v,n[F+2]=v,n[F+3]=255}return n}function Mh(e){let t=new Float32Array(Ce*Ce);for(let s=0;s<t.length;s++)t[s]=e();let r=3,n=1/(2*r+1),a=new Float32Array(Ce*Ce),o=new Float32Array(Ce*Ce);for(let s=0;s<Ce;s++){let l=0;for(let c=-r;c<=r;c++)l+=t[s*Ce+(c+Ce)%Ce];for(let c=0;c<Ce;c++)a[s*Ce+c]=l*n,l+=t[s*Ce+(c+r+1)%Ce]-t[s*Ce+(c-r+Ce)%Ce]}for(let s=0;s<Ce;s++){let l=0;for(let c=-r;c<=r;c++)l+=a[(c+Ce)%Ce*Ce+s];for(let c=0;c<Ce;c++)o[c*Ce+s]=l*n,l+=a[(c+r+1)%Ce*Ce+s]-a[(c-r+Ce)%Ce*Ce+s]}let i=new Uint8Array(Ce*Ce*4);for(let s=0;s<Ce*Ce;s++){let l=t[s]-o[s]+.5;l=l<0?0:l>1?1:l;let c=l*255|0,f=s*4;i[f]=c,i[f+1]=c,i[f+2]=c,i[f+3]=255}return i}function Rh(){let r=[{c:Math.cos(.785398),s:Math.sin(.785398),sp:8,th:1.3,t:.85},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:8,th:1.3,t:.6},{c:Math.cos(.785398),s:Math.sin(.785398),sp:4,th:1,t:.4},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:4,th:1,t:.2}],n=new Uint8Array(Ce*Ce*4);for(let a=0;a<Ce;a++)for(let o=0;o<Ce;o++){let i=0;for(let c of r){let f=(o*c.c+a*c.s)%c.sp;f<0&&(f+=c.sp),f<c.th&&(i=Math.max(i,c.t))}let s=i*255|0,l=(a*Ce+o)*4;n[l]=s,n[l+1]=s,n[l+2]=s,n[l+3]=255}return n}function e6(){let e=Ph(2654435769);return[Eh(e),Lh(e),Mh(e),Rh()]}var wh={mips:"2d",layers:"array",faces:"cube",slices:"3d"};function t6(e){let t=[],r=[],n=[];e.split(`
`).forEach((o,i)=>{let s=o.match(/^\s*\/\/ ?(.*?)\s*$/);s&&n.push({text:s[1],line:i+1})});let a=o=>{let i=o.match(/^\[(.*)\]$/);return i?i[1].split(",").map(s=>s.trim()).filter(Boolean):null};for(let o=0;o<n.length;o++){let i=n[o].text.match(/^iChannel(\d+):\s*(.*)$/);if(!i)continue;let s=Number(i[1]),l=i[2].trim(),c=n[o].line;if(s===0){r.push({line:c,message:"iChannel0 is the scene colour; user channels start at iChannel1"});continue}if(l&&!l.startsWith("#")){t.push({index:s,kind:"2d",urls:[l.replace(/\s+#.*$/,"")],explicitMips:!1,line:c});continue}let f=o+1<n.length?n[o+1].text.match(/^\s+(mips|layers|faces|slices):\s*(.*)$/):null;if(!f){r.push({line:c,message:`iChannel${s}: expected a url, or mips/layers/faces/slices`});continue}let d=wh[f[1]],p=f[1]==="mips",m=[],S=a(f[2].trim());if(S)m=S,o+=1;else for(o+=1;o+1<n.length&&/^\s+-\s+/.test(n[o+1].text);)m.push(n[o+1].text.replace(/^\s+-\s+/,"").replace(/\s+#.*$/,"").trim()),o+=1;if(m.length===0){r.push({line:c,message:`iChannel${s}: ${f[1]} list is empty`});continue}if(d==="cube"&&m.length!==6){r.push({line:c,message:`iChannel${s}: a cube map needs exactly 6 faces, got ${m.length}`});continue}t.push({index:s,kind:d,urls:m,explicitMips:p,line:c})}return{specs:t,errors:r}}async function Ch(e){let r=new OffscreenCanvas(e.width,e.height).getContext("2d");r.drawImage(e,0,0);let n=r.getImageData(0,0,e.width,e.height).data;return new Uint8Array(n.buffer.slice(0))}async function n6(e){let t=await Promise.all(e.urls.map(async o=>{let i;try{i=await fetch(o)}catch{throw new Error(`iChannel${e.index}: cannot fetch ${o}`)}if(!i.ok)throw new Error(`iChannel${e.index}: ${o} -> HTTP ${i.status}`);try{return await createImageBitmap(await i.blob())}catch{throw new Error(`iChannel${e.index}: ${o} is not a decodable image`)}})),r=t[0].width,n=t[0].height;if(e.kind==="cube"&&r!==n)throw new Error(`iChannel${e.index}: cube faces must be square (${r}x${n})`);if(e.explicitMips)for(let o=1;o<t.length;o++){let i=Math.max(1,r>>o),s=Math.max(1,n>>o);if(t[o].width!==i||t[o].height!==s)throw new Error(`iChannel${e.index}: mip ${o} must be ${i}x${s}, got ${t[o].width}x${t[o].height}`)}else if(e.kind!=="2d"){for(let o=1;o<t.length;o++)if(t[o].width!==r||t[o].height!==n)throw new Error(`iChannel${e.index}: all ${e.kind} images must be ${r}x${n}, image ${o} is ${t[o].width}x${t[o].height}`)}let a=await Promise.all(t.map(Ch));return{spec:e,width:r,height:n,images:a}}var qo={"2d":{wgsl:"texture_2d<f32>",glsl:"sampler2D",view:"2d",glTarget:"TEXTURE_2D"},array:{wgsl:"texture_2d_array<f32>",glsl:"sampler2DArray",view:"2d-array",glTarget:"TEXTURE_2D_ARRAY"},cube:{wgsl:"texture_cube<f32>",glsl:"samplerCube",view:"cube",glTarget:"TEXTURE_CUBE_MAP"},"3d":{wgsl:"texture_3d<f32>",glsl:"highp sampler3D",view:"3d",glTarget:"TEXTURE_3D"}};var Nh=`#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.0:-1.0, gl_VertexID==2?3.0:-1.0); gl_Position=vec4(p,0.0,1.0); }`,a6=`#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler3D;
precision highp usampler2D;
#define texture2D texture
uniform vec3 iResolution;
uniform float iTime;
uniform float iFrame;
uniform uint iWaterPbr;
uniform vec4 iMouse;
uniform sampler2D iChannel0;    // scene colour
uniform sampler2D iChannelND;   // normal.xyz + linear depth.w
uniform highp usampler2D iChannelMeta;   // integer meta: uv*65535, type-or-surface, category|flip<<3|rot<<4
uniform vec3 iCamPos;
uniform vec3 iCamRight;
uniform vec3 iCamUp;
uniform vec3 iCamFwd;
uniform float iTanHalfFovX;
uniform float iTanHalfFovY;
uniform float iViewOffsetY;
uniform float iViewScaleY;
uniform uint iCategoryMask;
uniform uint iFilterFlags;
uniform highp sampler2DArray iChannels;   // built-in noise/pattern library (repeat + mipmap)
out vec4 _outColor;
const int iNoiseRGBA = 0;   // uncorrelated per-texel rgba white noise
const int iNoiseValue = 1;  // smooth grey value noise
const int iBlueNoise = 2;   // approximate blue noise (dither)
const int iCrosshatch = 3;  // cross-hatch tonal-art-map (ink where luma < texel)
vec4 iChan(int layer, vec2 uv){ return texture(iChannels, vec3(uv, float(layer))); }
vec4 iColor0(vec2 uv){ return texture(iChannel0, uv); }        // == texture2D(iChannel0, uv)
vec3 iNormal0(vec2 uv){ return texture(iChannelND, uv).xyz; }
float iDepth0(vec2 uv){ return texture(iChannelND, uv).w; }    // map units
// Per-surface texture UV of the pixel at uv. Sprites/HUD read 0..1 across the
// patch; world walls/floors read 0..1 within a tile (wrapped). Sky reads its
// panorama u/v. Handy for aligning effects to a surface instead of the screen.
// Integer meta target, point-sampled (texelFetch) so ids never blend at edges.
uvec4 iMeta(vec2 uv){
  ivec2 maxPx = max(ivec2(iResolution.xy) - ivec2(1), ivec2(0));
  return texelFetch(iChannelMeta, clamp(ivec2(uv * iResolution.xy), ivec2(0), maxPx), 0);
}
vec2 iUV0(vec2 uv){ uvec4 m = iMeta(uv); return vec2(m.xy) / 65535.0; }
// category 1..7: 1 world, 2 enemy, 3 powerup, 4 effect, 5 HUD, 6 HUD num, 7 weapon (0 = sky).
float iSpriteCategory(vec2 uv){ return float(iMeta(uv).w & 7u); }
float iSpriteType(vec2 uv){ uvec4 m = iMeta(uv); return (m.w & 7u) == 1u ? 0.0 : float(m.z); }  // MT_* (0 = world/HUD/sky)
float iSpriteFlip(vec2 uv){ return float((iMeta(uv).w >> 3u) & 1u); }
float iSpriteRotation(vec2 uv){ return float((iMeta(uv).w >> 4u) & 7u); }
// ---- world surfaces (see src/surfaceid.ts) --------------------------------
const float kSurfFloor      = 1.0;
const float kSurfCeiling    = 2.0;
const float kSurfWallUpper  = 3.0;  // above a lower back ceiling \u2014 door faces
const float kSurfWallMiddle = 4.0;  // two-sided middle: grates, fences
const float kSurfWallLower  = 5.0;  // below a higher back floor \u2014 lift/step fronts
const float kSurfWallSolid  = 6.0;  // one-sided wall, floor to ceiling
float iSurfaceKind(vec2 uv){ uvec4 m = iMeta(uv); return (m.w & 7u) != 1u ? 0.0 : float(m.z & 7u); }
bool iSurfaceIsLiquid(vec2 uv){ uvec4 m = iMeta(uv); return (m.w & 7u) == 1u && (m.z & 8u) != 0u; }
bool iWaterPbrEnabled(){ return iWaterPbr != 0u; }
const float kSpcDoor     = 1.0;
const float kSpcSwitch   = 2.0;    // wall wearing an SW1/SW2 switch graphic
const float kSpcLift     = 4.0;
const float kSpcDamage   = 8.0;    // nukage / slime / hellslime \u2014 FLOORS only
const float kSpcSecret   = 16.0;   // FLOORS only
const float kSpcTeleport = 32.0;
const float kSpcExit     = 64.0;
const float kSpcMover    = 128.0;  // any other moving floor/ceiling: stairs, crushers
float iSurfaceFlags(vec2 uv){ uvec4 m = iMeta(uv); return (m.w & 7u) != 1u ? 0.0 : float((m.z >> 8u) & 255u); }
bool iSurfaceHas(vec2 uv, float flag){ return (uint(iSurfaceFlags(uv)) & uint(flag)) != 0u; }
float iDepth01(vec2 uv){ return clamp(iDepth0(uv) / 20000.0, 0.0, 1.0); }   // 0 = eye, 1 = far clip
// World-space position of the surface at uv, reconstructed from linear depth +
// the camera basis (Y up). Meaningless on sky (no geometry) or UI (depth ~0).
vec3 iWorldPos(vec2 uv){
  float d = iDepth0(uv);
  float vpY = ((1.0 - uv.y) - iViewOffsetY) / max(iViewScaleY, 1e-5);
  vec2 ndc = vec2(uv.x * 2.0 - 1.0, 1.0 - vpY * 2.0);
  return iCamPos + d * (iCamFwd + iCamRight * (ndc.x * iTanHalfFovX) + iCamUp * (ndc.y * iTanHalfFovY));
}
`,Ih=`
uint _pixelCategory(ivec2 px) {
  ivec2 maxPx = max(ivec2(iResolution.xy) - ivec2(1), ivec2(0));
  uvec4 m = texelFetch(iChannelMeta, clamp(px, ivec2(0), maxPx), 0);
  uint cat = m.w & 7u;
  if (cat == 0u) return 3u;
  if (cat == 1u) {
    uint kind = m.z & 7u;
    if (kind == 1u && (m.z & 8u) != 0u) return 2u;
    if (kind <= 2u) return 1u;
    return 0u;
  }
  if (cat == 2u) return 4u;
  if (cat == 3u) return 5u;
  if (cat == 4u) return 6u;
  if (cat == 7u) return 7u;
  return 8u;
}
void main(){
  vec4 c = vec4(0.0);
  mainImage(c, gl_FragCoord.xy);
  if (iCategoryMask != 0xffffffffu) {
    uint bit = 1u << _pixelCategory(ivec2(gl_FragCoord.xy));
    if ((iCategoryMask & bit) == 0u) discard;
  }
  _outColor = c;
}
`,r6=a6.split(`
`).length-1;function o6(e){let t=Q5.filter(M=>typeof M.glsl=="string"),r=e.createVertexArray(),n=e.createTexture();e.bindTexture(e.TEXTURE_2D_ARRAY,n);let a=new Uint8Array(1024*1024*4*ic);e6().forEach((M,N)=>a.set(M,N*1024*1024*4)),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,1024,1024,ic,0,e.RGBA,e.UNSIGNED_BYTE,a),e.generateMipmap(e.TEXTURE_2D_ARRAY),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.REPEAT);let o=[e.TEXTURE_CUBE_MAP_POSITIVE_X,e.TEXTURE_CUBE_MAP_NEGATIVE_X,e.TEXTURE_CUBE_MAP_POSITIVE_Y,e.TEXTURE_CUBE_MAP_NEGATIVE_Y,e.TEXTURE_CUBE_MAP_POSITIVE_Z,e.TEXTURE_CUBE_MAP_NEGATIVE_Z],i={};for(let M of["2d","array","cube","3d"]){let N=e[qo[M].glTarget],k=e.createTexture();e.bindTexture(N,k);let j=new Uint8Array([0,0,0,255]);if(M==="2d")e.texImage2D(N,0,e.RGBA8,1,1,0,e.RGBA,e.UNSIGNED_BYTE,j);else if(M==="cube")for(let I of o)e.texImage2D(I,0,e.RGBA8,1,1,0,e.RGBA,e.UNSIGNED_BYTE,j);else e.texImage3D(N,0,e.RGBA8,1,1,1,0,e.RGBA,e.UNSIGNED_BYTE,j);e.texParameteri(N,e.TEXTURE_MIN_FILTER,e.LINEAR),i[M]=k}let s=M=>{let N=new Uint8Array(M.reduce((j,I)=>j+I.length,0)),k=0;for(let j of M)N.set(j,k),k+=j.length;return N},l=M=>{let N=M.spec.kind,k=e[qo[N].glTarget],j=e.createTexture();e.bindTexture(k,j);let{width:I,height:K,images:oe}=M;N==="2d"&&M.spec.explicitMips?(oe.forEach((D,ee)=>e.texImage2D(k,ee,e.RGBA8,Math.max(1,I>>ee),Math.max(1,K>>ee),0,e.RGBA,e.UNSIGNED_BYTE,D)),e.texParameteri(k,e.TEXTURE_MAX_LEVEL,oe.length-1)):N==="2d"?(e.texImage2D(k,0,e.RGBA8,I,K,0,e.RGBA,e.UNSIGNED_BYTE,oe[0]),e.generateMipmap(k)):N==="cube"?(oe.forEach((D,ee)=>e.texImage2D(o[ee],0,e.RGBA8,I,K,0,e.RGBA,e.UNSIGNED_BYTE,D)),e.generateMipmap(k)):(e.texImage3D(k,0,e.RGBA8,I,K,oe.length,0,e.RGBA,e.UNSIGNED_BYTE,s(oe)),e.generateMipmap(k)),e.texParameteri(k,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(k,e.TEXTURE_MAG_FILTER,e.LINEAR);let Z=N==="cube"?e.CLAMP_TO_EDGE:e.REPEAT;return e.texParameteri(k,e.TEXTURE_WRAP_S,Z),e.texParameteri(k,e.TEXTURE_WRAP_T,Z),j},c=M=>{let{specs:N,errors:k}=t6(M),j=N.map(D=>`uniform ${qo[D.kind].glsl} iChannel${D.index};`).join(`
`),I=r6+(j?j.split(`
`).length:0),K;try{K=Ir(e,Nh,a6+(j?j+`
`:"")+M+Ih)}catch(D){throw D.headerLines=I,D}let oe={iResolution:e.getUniformLocation(K,"iResolution"),iTime:e.getUniformLocation(K,"iTime"),iFrame:e.getUniformLocation(K,"iFrame"),iWaterPbr:e.getUniformLocation(K,"iWaterPbr"),iMouse:e.getUniformLocation(K,"iMouse"),iChannel0:e.getUniformLocation(K,"iChannel0"),iChannelND:e.getUniformLocation(K,"iChannelND"),iChannelMeta:e.getUniformLocation(K,"iChannelMeta"),iChannels:e.getUniformLocation(K,"iChannels"),iCamPos:e.getUniformLocation(K,"iCamPos"),iCamRight:e.getUniformLocation(K,"iCamRight"),iCamUp:e.getUniformLocation(K,"iCamUp"),iCamFwd:e.getUniformLocation(K,"iCamFwd"),iTanHalfFovX:e.getUniformLocation(K,"iTanHalfFovX"),iTanHalfFovY:e.getUniformLocation(K,"iTanHalfFovY"),iViewOffsetY:e.getUniformLocation(K,"iViewOffsetY"),iViewScaleY:e.getUniformLocation(K,"iViewScaleY"),iCategoryMask:e.getUniformLocation(K,"iCategoryMask"),iFilterFlags:e.getUniformLocation(K,"iFilterFlags")},Z=N.map(D=>{let ee={spec:D,loc:e.getUniformLocation(K,`iChannel${D.index}`),tex:null,load:Promise.resolve()};return ee.load=n6(D).then(se=>{ee.tex=l(se)}).catch(se=>{ee.error=se.message,console.warn(se.message)}),ee});return{prog:K,loc:oe,channels:Z,headerLines:I,parseErrs:k}},f=new Map,d=null,p=M=>{if(M===fn&&d)return d;let N=f.get(M);if(!N){if(M===Ya){try{N=c(a5.glsl)}catch(j){console.warn("water-pbr shader failed to compile \u2014 falling back to passthrough:",j),N=f.get(t[0].name)??c(t[0].glsl)}return f.set(M,N),N}let k=t.find(j=>j.name===M)??t[0];try{N=c(k.glsl)}catch(j){console.warn(`post-process "${k.name}" failed to compile \u2014 falling back to passthrough:`,j),N=f.get(t[0].name)??c(t[0].glsl)}f.set(M,N)}return N};p(ve);let m=t.map(M=>({name:M.name,scope:M.scope,defaultOnOverlay:M.defaultOnOverlay,author:M.author,authorUrl:M.authorUrl,src:M.src,license:M.license,licenseUrl:M.licenseUrl,hidden:M.hidden})),S=null,x=null,g=null,u=null,h=null,_=0,v=0,F=Nr(),H=ve,te="surface",O=null,y=X0,T=!0,B=null,E=new Set,Se=0,C=0,U=new Float32Array([0,0,0,0]),G=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),X=(M,N)=>{u&&h&&_===M&&v===N||(u&&e.deleteTexture(u),h&&e.deleteFramebuffer(h),u=e.createTexture(),e.bindTexture(e.TEXTURE_2D,u),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,M,N,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),h=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,h),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,u,0),e.bindFramebuffer(e.FRAMEBUFFER,null),_=M,v=N)},Q=()=>{B=null;for(let M of $0(F,O,y))p(M.effect)},Ee=()=>(B||(B=$0(F,O,y&&T)),B);return{effects:m,language:"glsl",current:()=>O?fn:Va(F,H),setEffect(M){let N=m.find(k=>k.name===M);N&&(O=null,F=z0(M,m),H=M,te=jo(N)?"screen":"surface",Q())},getFilterConfig:()=>Ko(F),setFilterConfig(M){O=null,F=W0(M,m),H=Va(F,H),te=F.screen===H&&H!==ve?"screen":"surface",Q()},setScreenEffect(M){O=null,F=K4(F,M,m),te="screen",H=M===ve?Va(F):F.screen,Q()},setObjectEffect(M,N){O=null,F=j4(F,M,N,m),te="surface",H=N===ve?Va(F):F.objects[M],Q()},setAllObjectEffects(M){O=null,F=Z0(F,M,m),te="surface",H=M===ve?Va(F):M,Q()},resetFilters(){O=null,F=Nr(),H=ve,te="surface",Q()},isWaterPbrEnabled:()=>y,setWaterPbrEnabled(M){let N=!!M,k=N!==y;if(y=N,Q(),k)for(let j of E)j(y)},onWaterPbrChange(M){return E.add(M),()=>{E.delete(M)}},setLiquidVisible(M){let N=!!M;N!==T&&(T=N,B=null)},setMouse(M,N,k){U[0]=M,U[1]=N,U[2]=k?1:0},setCamera(M,N,k,j,I,K,oe=0,Z=1){G[0]=M[0],G[1]=M[1],G[2]=M[2],G[3]=N[0],G[4]=N[1],G[5]=N[2],G[6]=k[0],G[7]=k[1],G[8]=k[2],G[9]=j[0],G[10]=j[1],G[11]=j[2],G[12]=I,G[13]=K,G[14]=oe,G[15]=Z},sourceOf:M=>(t.find(N=>N.name===M)?.glsl??t[0].glsl).trim(),async setCustomSource(M){let N;try{N=c(M)}catch(k){let j=k,I=j.headerLines??r6,K=j.message??String(k),oe=[],Z=/ERROR:\s*\d+:(\d+):\s*(.*)/g,D;for(;D=Z.exec(K);)oe.push({line:Math.max(1,Number(D[1])-I),col:1,message:D[2].trim()});return oe.length?oe:[{line:1,col:1,message:K}]}return d=N,O||(te==="screen"&&F.screen!==ve?O={kind:"screen"}:te==="surface"&&H!==ve&&H!==fn&&Object.values(F.objects).includes(H)?O={kind:"surface",replaceEffect:H}:O={kind:"all"}),Q(),await Promise.all(N.channels.map(k=>k.load)),[...N.parseErrs.map(k=>({line:k.line,col:1,message:k.message,kind:"resource"})),...N.channels.filter(k=>k.error).map(k=>({line:k.spec.line,col:1,message:k.error,kind:"resource"}))]},setInputs(M,N,k){S=M,x=N,g=k},render(M,N,k,j){Se+=j/1e3,C+=1;let I=Ee();I.some(oe=>oe.target==="scratch"||oe.source==="scratch")&&X(N,k),e.viewport(0,0,N,k),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.bindVertexArray(r);let K;for(let oe of I){let Z=oe.target==="scratch"?h:M;Z!==K&&(e.bindFramebuffer(e.FRAMEBUFFER,Z),K=Z),oe.loadOp==="clear"&&oe.categoryMask!==4294967295&&(e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT));let D=p(oe.effect);e.useProgram(D.prog),e.uniform3f(D.loc.iResolution,N,k,1),e.uniform1f(D.loc.iTime,Se),e.uniform1f(D.loc.iFrame,C),D.loc.iWaterPbr!==null&&e.uniform1ui(D.loc.iWaterPbr,oe.waterPbrUniform),e.uniform4f(D.loc.iMouse,U[0],U[1],U[2],0),e.uniform3f(D.loc.iCamPos,G[0],G[1],G[2]),e.uniform3f(D.loc.iCamRight,G[3],G[4],G[5]),e.uniform3f(D.loc.iCamUp,G[6],G[7],G[8]),e.uniform3f(D.loc.iCamFwd,G[9],G[10],G[11]),e.uniform1f(D.loc.iTanHalfFovX,G[12]),e.uniform1f(D.loc.iTanHalfFovY,G[13]),D.loc.iViewOffsetY!==null&&e.uniform1f(D.loc.iViewOffsetY,G[14]),D.loc.iViewScaleY!==null&&e.uniform1f(D.loc.iViewScaleY,G[15]),D.loc.iCategoryMask!==null&&e.uniform1ui(D.loc.iCategoryMask,oe.categoryMask>>>0),D.loc.iFilterFlags!==null&&e.uniform1ui(D.loc.iFilterFlags,oe.flags>>>0);let ee=oe.source==="scratch"?u:S;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,ee),e.uniform1i(D.loc.iChannel0,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,x),e.uniform1i(D.loc.iChannelND,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D_ARRAY,n),e.uniform1i(D.loc.iChannels,2),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,g),e.uniform1i(D.loc.iChannelMeta,3),D.channels.forEach((se,Ne)=>{let ue=4+Ne,Re=e[qo[se.spec.kind].glTarget];e.activeTexture(e.TEXTURE0+ue),e.bindTexture(Re,se.tex??i[se.spec.kind]),e.uniform1i(se.loc,ue)}),e.drawArrays(e.TRIANGLES,0,3)}e.bindVertexArray(null)}}}function sc(e,t,r){e.textContent=t?r:"",e.href=t??"",e.style.display=t?"":"none"}function $o(e,t,r={}){e.replaceChildren();for(let n of t){let a=document.createElement("option");a.value=n.name,a.textContent=n.name,e.appendChild(a)}if(r.includeMixedOption){let n=document.createElement("option");n.value=fn,n.textContent="custom (mixed)",n.hidden=!0,n.disabled=!0,e.appendChild(n)}}function kh(e){try{return J4(window.localStorage.getItem(vs),e)}catch{return null}}function Dh(e){try{K0(e)?window.localStorage.setItem(vs,Q4(e)):window.localStorage.removeItem(vs)}catch{}}function Fh(){try{return window.localStorage.getItem(Ps)}catch{return null}}function Oh(e){try{e?window.localStorage.setItem(Ps,t5(!0)):window.localStorage.removeItem(Ps)}catch{}}function Uh(e,t,r){e.replaceChildren();let n=document.createElement("div");n.className="fx-panel-header";let a=document.createElement("span");a.className="fx-panel-title",a.textContent="Graphical Filters";let o=document.createElement("div");o.className="fx-panel-actions";let i=document.createElement("button");i.type="button",i.id="fx-reset-btn",i.className="fx-btn fx-btn-reset",i.textContent="reset all";let s=document.createElement("button");s.type="button",s.id="fx-close-btn",s.className="fx-btn fx-btn-close",s.textContent="\xD7",s.setAttribute("aria-label","Close filter panel"),o.append(i,s),n.append(a,o),e.appendChild(n);let l=document.createElement("section");l.className="fx-section",l.dataset.fxSection="screen";let c=document.createElement("div");c.className="fx-section-header";let f=document.createElement("span");f.className="fx-section-title",f.textContent="Screen Effect";let d=document.createElement("span");d.className="fx-section-hint",d.textContent="whole viewport",c.append(f,d);let p=document.createElement("div");p.className="fx-row",p.dataset.fxTarget="screen";let m=document.createElement("label");m.className="fx-label",m.htmlFor="fx-select-screen",m.textContent="Display";let S=document.createElement("div");S.className="fx-controls";let x=document.createElement("select");x.id="fx-select-screen",x.className="fx-select",$o(x,t),S.appendChild(x),p.append(m,S),l.append(c,p),e.appendChild(l);let g=document.createElement("section");g.className="fx-section",g.dataset.fxSection="objects";let u=document.createElement("div");u.className="fx-section-header";let h=document.createElement("span");h.className="fx-section-title",h.textContent="Per-Object / Surface Effects";let _=document.createElement("span");_.className="fx-section-hint",_.textContent="by draw category",u.append(h,_);let v=document.createElement("div");v.className="fx-row fx-row-preset",v.dataset.fxTarget="all";let F=document.createElement("label");F.className="fx-label",F.htmlFor="fx-select-all",F.textContent="All Surfaces";let H=document.createElement("div");H.className="fx-controls";let te=document.createElement("select");te.id="fx-select-all",te.className="fx-select",$o(te,r,{includeMixedOption:!0}),H.appendChild(te),v.append(F,H),g.append(u,v);let O=new Map,y=new Map,T;for(let B of W4){let E=document.createElement("div");E.className="fx-group",E.dataset.fxGroup=B.id;let Se=document.createElement("div");Se.className="fx-group-label",Se.textContent=B.label,E.appendChild(Se);for(let C of Vt){if(C.group!==B.id)continue;let U=document.createElement("div");U.className="fx-row",U.dataset.fxCategory=C.id;let G=document.createElement("label");G.className="fx-label",G.htmlFor=`fx-cat-${C.id}`,G.textContent=C.label;let X=document.createElement("div");X.className="fx-controls";let Q=document.createElement("select");if(Q.id=`fx-cat-${C.id}`,Q.className="fx-select",Q.dataset.fxCategory=C.id,$o(Q,r),X.appendChild(Q),U.append(G,X),E.appendChild(U),O.set(C.id,Q),y.set(C.id,U),C.id==="liquids"){let Ee=document.createElement("div");Ee.className="fx-row-extras",Ee.dataset.fxCategoryExtras="liquids";let M=document.createElement("label");M.className="fx-toggle",T=document.createElement("input"),T.type="checkbox",T.id="fx-water-pbr";let N=document.createElement("span");N.textContent="Realtime PBR",M.append(T,N);let k=document.createElement("span");k.textContent="off = classic flat",Ee.append(M,k),E.appendChild(Ee)}}g.appendChild(E)}return e.appendChild(g),{root:e,resetBtn:i,closeBtn:s,screenSelect:x,screenRow:p,allSelect:te,allRow:v,catSelects:O,catRows:y,waterPbrCheckbox:T}}function i6(e,t){let r=document.querySelector("#pp-screen"),n=document.querySelector("#pp"),a=document.querySelector("#filters-btn"),o=document.querySelector("#filters-badge"),i=document.querySelector("#filter-panel"),s=document.querySelector("#src"),l=document.querySelector("#author"),c=document.querySelector("#license"),f=new Map;for(let y of t.effects)f.set(y.name,y);let d=V4(t.effects),p=Y4(t.effects);r&&$o(r,d),$o(n,p,{includeMixedOption:!0});let m=i?Uh(i,d,p):null;function S(y){let T=f.get(y);sc(s,T?.src,"src"),sc(l,T?.authorUrl??(T?.author?"#":void 0),T?.author??""),sc(c,T?.licenseUrl??(T?.license?"#":void 0),T?.license??"")}function x(y,T){if(y){if(!Array.from(y.options).some(B=>B.value===T)){let B=document.createElement("option");B.value=T,B.textContent=T,B.hidden=!0,y.appendChild(B)}y.value=T}}function g(y,T){let B=$4(new URLSearchParams(location.search),y,t.effects);e5(B,T);let E=B.toString();history.replaceState(null,"",location.pathname+(E?`?${E}`:"")+location.hash)}function u(y={}){let T=t.getFilterConfig(),B=t.isWaterPbrEnabled(),E=V0(T,t.effects),C=Y0(T)+(B&&T.objects.liquids===ve?1:0),U=K0(T)||B;if(x(r,T.screen),x(n,E),m){x(m.screenSelect,T.screen),m.screenRow.classList.toggle("is-active",T.screen!==ve),x(m.allSelect,E),m.allRow.classList.toggle("is-active",E!==ve);for(let G of Vt){let X=T.objects[G.id];x(m.catSelects.get(G.id)??null,X);let Q=X!==ve||G.id==="liquids"&&B;m.catRows.get(G.id)?.classList.toggle("is-active",Q)}m.waterPbrCheckbox.checked=B,m.resetBtn.disabled=!U}a&&a.classList.toggle("has-active",C>0),o&&(C>0?(o.textContent=String(C),o.hidden=!1):(o.textContent="0",o.hidden=!0)),S(t.current()),y.persist&&(Dh(T),Oh(B)),y.updateUrl&&g(T,B),y.notifyEditor&&window.dispatchEvent(new CustomEvent("pp-filter-change",{detail:{effect:t.current()}}))}let h=X4(location.search)?q4(location.search,t.effects):kh(t.effects)??Nr();t.setFilterConfig(h),t.setWaterPbrEnabled(n5(location.search,Fh())),u(),t.onWaterPbrChange?.(()=>{u({persist:!0,updateUrl:!0})}),r?.addEventListener("change",()=>{t.setScreenEffect(r.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),n.addEventListener("change",()=>{n.value!==fn&&(t.setAllObjectEffects(n.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});function _(y){!m||!a||(m.root.hidden=!y,a.setAttribute("aria-expanded",y?"true":"false"),a.classList.toggle("is-open",y))}if(a?.addEventListener("click",()=>{m&&_(m.root.hidden)}),m){m.closeBtn.addEventListener("click",()=>{_(!1),e.focus()}),m.resetBtn.addEventListener("click",()=>{t.resetFilters(),t.setWaterPbrEnabled(!1),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.screenSelect.addEventListener("change",()=>{t.setScreenEffect(m.screenSelect.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.allSelect.addEventListener("change",()=>{m.allSelect.value!==fn&&(t.setAllObjectEffects(m.allSelect.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});for(let y of Vt){let T=m.catSelects.get(y.id);T.addEventListener("change",()=>{t.setObjectEffect(y.id,T.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()})}m.waterPbrCheckbox.addEventListener("change",()=>{t.setWaterPbrEnabled(m.waterPbrCheckbox.checked),u({persist:!0,updateUrl:!0})}),m.root.addEventListener("keydown",y=>{y.code==="Escape"&&(_(!1),e.focus()),y.stopPropagation()}),e.addEventListener("mousedown",()=>{m.root.hidden||_(!1)})}document.querySelector("#toolbar")?.addEventListener("keydown",y=>{let T=y.target;T&&(T.tagName==="SELECT"||T.tagName==="BUTTON"||T.tagName==="INPUT")&&y.stopPropagation()}),e.style.touchAction="none";let F=()=>Math.min(window.devicePixelRatio,2),H=!1,te=y=>{let T=e.getBoundingClientRect();t.setMouse((y.clientX-T.left)*F(),(y.clientY-T.top)*F(),H)},O=y=>{H=!1,te(y)};e.addEventListener("pointermove",te),e.addEventListener("pointerdown",y=>{H=!0;try{e.setPointerCapture(y.pointerId)}catch{}te(y)}),e.addEventListener("pointerup",O),e.addEventListener("pointercancel",O)}var Gh="https://esm.sh/codemirror@6.0.1",Hh="https://esm.sh/@codemirror/lint@6";async function Bh(e){let t=new CompressionStream("deflate"),r=t.writable.getWriter();r.write(new TextEncoder().encode(e)),r.close();let n=new Uint8Array(await new Response(t.readable).arrayBuffer()),a="";for(let o of n)a+=String.fromCharCode(o);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}async function Wh(e){let t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),r=new Uint8Array(t.length);for(let o=0;o<t.length;o++)r[o]=t.charCodeAt(o);let n=new DecompressionStream("deflate"),a=n.writable.getWriter();return a.write(r),a.close(),new Response(n.readable).text()}async function Zh(e,t,r){try{let n=await import(Gh),a=null;try{a=await import(Hh)}catch(d){console.warn("CodeMirror lint addon unavailable",d)}let{EditorView:o,basicSetup:i}=n,s,l=o.updateListener.of(d=>{d.docChanged&&r(s.state.doc.toString())}),c=o.theme({"&":{height:"100%",fontSize:"12px",color:"#e6e6e6",backgroundColor:"#1e1e1e"},".cm-content":{caretColor:"#fff"},".cm-cursor":{borderLeftColor:"#fff"},".cm-scroller":{overflow:"auto",fontFamily:"monospace",lineHeight:"1.5"},".cm-gutters":{backgroundColor:"#181818",color:"#7a7a7a",border:"none"},".cm-activeLine":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-activeLineGutter":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-tooltip":{maxWidth:"90%",whiteSpace:"pre-wrap",wordBreak:"break-word"}},{dark:!0}),f=[i,c,l];try{s=new o({doc:t,extensions:a?[...f,a.lintGutter()]:f,parent:e})}catch(d){console.warn("lint extension incompatible; editor without inline markers",d),a=null,e.replaceChildren(),s=new o({doc:t,extensions:f,parent:e})}return{getText:()=>s.state.doc.toString(),setText:d=>s.dispatch({changes:{from:0,to:s.state.doc.length,insert:d}}),setErrors:d=>{if(a)try{let p=d.map(m=>{let S=Math.min(Math.max(1,m.line),s.state.doc.lines),x=s.state.doc.line(S);return{from:Math.min(x.from+Math.max(0,m.col-1),x.to),to:x.to,severity:"error",message:m.message}});s.dispatch(a.setDiagnostics(s.state,p))}catch(p){console.warn("lint dispatch failed",p)}}}}catch(n){console.warn("CodeMirror failed to load; using a plain textarea",n);let a=document.createElement("textarea");return a.spellcheck=!1,a.value=t,a.style.cssText="width:100%;height:100%;box-sizing:border-box;resize:none;border:0;outline:0;background:#1e1e1e;color:#e6e6e6;font:12px/1.5 monospace;padding:8px",a.addEventListener("input",()=>r(a.value)),a.addEventListener("keydown",o=>{if(o.key!=="Tab")return;o.preventDefault();let i=a.selectionStart,s=a.selectionEnd;a.value=a.value.slice(0,i)+"  "+a.value.slice(s),a.selectionStart=a.selectionEnd=i+2,r(a.value)}),e.appendChild(a),{getText:()=>a.value,setText:o=>{a.value=o},setErrors:()=>{}}}}function s6(e,t){let r=document.querySelector("#editbtn"),n=document.querySelector("#editor-host"),a=document.querySelector("#savebtn"),o=document.querySelector("#editor-status"),i=document.querySelector("#editor-errors"),s=document.querySelector("#splitter"),l=document.querySelector("#stage"),c=document.querySelector("#pp");if(!r||!n||!a||!o||!i||!s||!l||!c)return;let f=document.querySelector("#pausebtn");f?.addEventListener("click",()=>{let y=window.__game;if(!y)return;let T=y.togglePause();f.textContent=T?"resume":"pause",f.classList.toggle("paused",T)});let d=null,p=!1,m=0,S=y=>{d?.setErrors(y),y.length?(o.textContent=`${y.length} error${y.length>1?"s":""}`,o.style.color="#f66",i.textContent=y.map(T=>`line ${T.line}: ${T.message}`).join(`

`),i.hidden=!1):(o.textContent="compiled \u2713",o.style.color="#8c8",i.textContent="",i.hidden=!0)},x=async y=>S(await t.setCustomSource(y)),g=y=>{p||(clearTimeout(m),m=window.setTimeout(()=>void x(y),300))},u=y=>{d&&(p=!0,d.setText(y),p=!1)},h=!1,_=()=>{h||(h=!0,requestAnimationFrame(()=>{h=!1,dispatchEvent(new Event("resize"))}))},v=async y=>{document.body.classList.add("editing"),r.textContent="close editor",e.style.flexBasis=Math.round(l.clientWidth*2/3)+"px";let T=y??t.sourceOf(t.current());d?u(T):d=await Zh(n,T,g),_(),y!==void 0?await x(y):(o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc",i.hidden=!0)},F=()=>{document.body.classList.remove("editing"),r.textContent="edit",e.style.flexBasis="",_()};r.addEventListener("click",()=>{document.body.classList.contains("editing")?F():v()});let H=!1;s.addEventListener("pointerdown",y=>{H=!0,s.setPointerCapture(y.pointerId),y.preventDefault()}),s.addEventListener("pointermove",y=>{if(!H)return;let T=l.getBoundingClientRect(),B=Math.max(220,Math.min(T.width-220,y.clientX-T.left));e.style.flexBasis=B+"px",_()});let te=y=>{if(H){H=!1;try{s.releasePointerCapture(y.pointerId)}catch{}_()}};s.addEventListener("pointerup",te),s.addEventListener("pointercancel",te),window.addEventListener("pp-filter-change",()=>{document.body.classList.contains("editing")&&(u(t.sourceOf(t.current())),S([]),o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc")}),a.addEventListener("click",async()=>{if(!d)return;let y="post="+await Bh(d.getText()),T=new URLSearchParams(location.search);T.delete("pp"),T.delete("screen"),T.delete("obj");let B=T.toString();history.replaceState(null,"",location.pathname+(B?`?${B}`:"")+"#"+y);try{await navigator.clipboard.writeText(location.href),o.textContent="URL copied to clipboard",o.style.color="#8c8"}catch{o.textContent="URL is in the address bar (clipboard blocked)",o.style.color="#8c8"}});let O=/(?:^|[#&])post=([^&]+)/.exec(location.hash);O&&Wh(O[1]).then(y=>v(y)).catch(y=>console.warn("bad #post= payload",y))}var l6="./doom1.wad";async function zh(){let e=document.querySelector("#screen"),t=await fetch(l6);if(!t.ok)throw new Error(`${l6}: ${t.status}`);let r=new ci(await t.arrayBuffer()),n=x5(e,r,{postProcessFactory:o6});i6(e,n.postProcess),s6(e,n.postProcess),await c5(e,r,n)}zh().catch(e=>{document.body.innerHTML=`<pre style="color:#f44;padding:1rem;white-space:pre-wrap">${e}

${e.stack??""}</pre>`,console.error(e)});
