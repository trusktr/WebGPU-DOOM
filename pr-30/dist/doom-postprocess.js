var Fi=class{lumps=[];bytes;index=new Map;constructor(t){this.bytes=new Uint8Array(t);let n=new DataView(t),r=String.fromCharCode(...this.bytes.subarray(0,4));if(r!=="IWAD"&&r!=="PWAD")throw new Error(`not a WAD (magic "${r}")`);let o=n.getInt32(4,!0),a=n.getInt32(8,!0);for(let i=0;i<o;i++){let s=a+i*16,l="";for(let c=0;c<8;c++){let u=this.bytes[s+8+c];if(u===0)break;l+=String.fromCharCode(u)}l=l.toUpperCase(),this.lumps.push({name:l,pos:n.getInt32(s,!0),size:n.getInt32(s+4,!0)}),this.index.set(l,i)}}checkNumForName(t){let n=this.index.get(t.toUpperCase());return n===void 0?-1:n}getNumForName(t){let n=this.checkNumForName(t);if(n<0)throw new Error(`W_GetNumForName: ${t} not found`);return n}lumpNum(t){let n=this.lumps[t];if(!n)throw new Error(`W_CacheLumpNum: ${t} out of range`);return this.bytes.subarray(n.pos,n.pos+n.size)}lump(t){return this.lumpNum(this.getNumForName(t))}};function pu(e){return e.checkNumForName("MAP01")>=0?"commercial":e.checkNumForName("E2M1")>=0?"registered":"shareware"}function Oo(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getInt16(0,!0),r=t.getInt16(2,!0),o=t.getInt16(4,!0),a=t.getInt16(6,!0);if(n<=0||r<=0||n>4096||r>4096)throw new Error(`bad patch dimensions ${n}x${r}`);let i=new Uint8Array(n*r*2);for(let s=0;s<n;s++){let l=t.getUint32(8+s*4,!0);if(l>=e.length)throw new Error(`patch column ${s} offset out of range`);for(;;){let c=e[l++];if(c===255)break;let u=e[l++];l++;for(let d=0;d<u;d++){let p=c+d;if(p>=0&&p<r){let m=(p*n+s)*2;i[m+0]=e[l+d],i[m+1]=255}}l+=u,l++}}return{width:n,height:r,data:i,leftOffset:o,topOffset:a}}function hu(e){let n=new Uint8Array(8192),r=Math.min(4096,e.length);for(let o=0;o<r;o++)n[o*2+0]=e[o],n[o*2+1]=255;return{width:64,height:64,data:n,leftOffset:0,topOffset:0}}function gl(e,t){let n="";for(let r=0;r<8;r++){let o=e[t+r];if(o===0)break;n+=String.fromCharCode(o)}return n.toUpperCase()}function pp(e){let t=e.lump("PNAMES"),r=new DataView(t.buffer,t.byteOffset,t.byteLength).getInt32(0,!0),o=[];for(let a=0;a<r;a++)o.push(gl(t,4+a*8));return o}function Su(e,t,n,r){if(e.checkNumForName(t)<0)return;let o=e.lump(t),a=new DataView(o.buffer,o.byteOffset,o.byteLength),i=a.getInt32(0,!0);for(let s=0;s<i;s++){let l=a.getInt32(4+s*4,!0),c=gl(o,l),u=a.getInt16(l+12,!0),d=a.getInt16(l+14,!0),p=a.getInt16(l+20,!0);if(u<=0||d<=0)continue;let m=new Uint8Array(u*d*2);for(let _=0;_<p;_++){let h=l+22+_*10,f=a.getInt16(h,!0),S=a.getInt16(h+2,!0),g=a.getInt16(h+4,!0),b=n[g];if(b===void 0)continue;let P=e.checkNumForName(b);if(P<0)continue;let N;try{N=Oo(e.lumpNum(P))}catch{continue}for(let E=0;E<N.height;E++){let M=S+E;if(!(M<0||M>=d))for(let w=0;w<N.width;w++){let C=f+w;if(C<0||C>=u)continue;let L=(E*N.width+w)*2;if(N.data[L+1]===0)continue;let W=(M*u+C)*2;m[W+0]=N.data[L+0],m[W+1]=255}}}let v=!1;for(let _=1;_<m.length;_+=2)if(m[_]===0){v=!0;break}r.set(c,{name:c,width:u,height:d,data:m,masked:v,leftOffset:0,topOffset:0,category:"walls"})}}function gu(e){let t=pp(e),n=new Map;return Su(e,"TEXTURE1",t,n),Su(e,"TEXTURE2",t,n),n}function bu(e){let t=new Map;for(let n of["TEXTURE1","TEXTURE2"]){if(e.checkNumForName(n)<0)continue;let r=e.lump(n),o=new DataView(r.buffer,r.byteOffset,r.byteLength),a=o.getInt32(0,!0);for(let i=0;i<a;i++){let s=o.getInt32(4+i*4,!0),l=gl(r,s),c=o.getInt16(s+14,!0);c>0&&t.set(l,c)}}return t}function vu(e,t){let n=1,r=1;for(let c of t)n=Math.max(n,c.width),r=Math.max(r,c.height);let o=e.limits.maxTextureArrayLayers;if(t.length>o)throw new Error(`${t.length} textures exceeds maxTextureArrayLayers (${o})`);let a=e.createTexture({label:"doom-textures",size:[n,r,t.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),i=new Map,s=new Float32Array(t.length*4);for(let c=0;c<t.length;c++){let u=t[c];i.set(u.name,c),s[c*4+0]=u.width,s[c*4+1]=u.height,s[c*4+2]=u.leftOffset,s[c*4+3]=u.topOffset,e.queue.writeTexture({texture:a,origin:[0,0,c]},u.data,{bytesPerRow:u.width*2,rowsPerImage:u.height},[u.width,u.height,1])}let l=e.createBuffer({label:"texture-sizes",size:Math.max(16,s.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(l,0,s),{texture:a,sizes:l,layerOf:i,layerCount:t.length}}function bl(e,t,n,r,o){if(e.length===0)return e;let a=s=>(s.x-t)*o-(s.y-n)*r,i=[];for(let s=0;s<e.length;s++){let l=e[s],c=e[(s+1)%e.length],u=a(l),d=a(c);if(u>=0&&i.push(l),u<0&&d>0||u>0&&d<0){let p=u/(u-d);i.push({x:l.x+p*(c.x-l.x),y:l.y+p*(c.y-l.y)})}}return i}function vl(e,t=.01){let n=[];for(let r of e){let o=n[n.length-1];o&&Math.abs(r.x-o.x)<t&&Math.abs(r.y-o.y)<t||n.push(r)}for(;n.length>1;){let r=n[0],o=n[n.length-1];if(Math.abs(r.x-o.x)<t&&Math.abs(r.y-o.y)<t)n.pop();else break}return n}function hp(e){let r=new Map,o=[],a=[];for(let i of e)if(i)for(let s=0;s<i.length;s++)o.push({poly:i,i:s});for(let i of o){let s=i.poly[i.i],l=Math.floor(s.x/2),c=Math.floor(s.y/2),u=null;for(let d=-1;d<=1&&!u;d++)for(let p=-1;p<=1&&!u;p++){let m=r.get(`${l+d},${c+p}`);if(m){for(let v of m)if((v.x-s.x)**2+(v.y-s.y)**2<1.44){u=v;break}}}if(!u){u={x:s.x,y:s.y,sx:0,sy:0,n:0};let d=`${l},${c}`,p=r.get(d);p||r.set(d,p=[]),p.push(u)}u.sx+=s.x,u.sy+=s.y,u.n++,a.push(u)}for(let i=0;i<o.length;i++){let s=a[i];o[i].poly[o[i].i].x=s.sx/s.n,o[i].poly[o[i].i].y=s.sy/s.n}for(let i=0;i<e.length;i++)e[i]&&(e[i]=vl(e[i]))}function Sp(e){let o=new Map,a=new Set;for(let i of e)if(i)for(let s of i){let l=`${Math.round(s.x*4)},${Math.round(s.y*4)}`;if(a.has(l))continue;a.add(l);let c=`${Math.floor(s.x/8)},${Math.floor(s.y/8)}`,u=o.get(c);u||o.set(c,u=[]),u.push(s)}for(let i=0;i<e.length;i++){let s=e[i];if(!s||s.length<3)continue;let l=0;for(let p=0;p<s.length;p++){let m=s[p],v=s[(p+1)%s.length];l+=m.x*v.y-v.x*m.y}let c=l>=0?1:-1,u=[];for(let p=0;p<s.length;p++){let m=s[p],v=s[(p+1)%s.length];u.push(m);let _=v.x-m.x,h=v.y-m.y,f=Math.hypot(_,h);if(f<2*1.5)continue;let S=_/f,g=h/f,b=[],P=Math.min(m.x,v.x)-2.5,N=Math.max(m.x,v.x)+2.5,E=Math.min(m.y,v.y)-2.5,M=Math.max(m.y,v.y)+2.5;for(let w=Math.floor(P/8);w<=Math.floor(N/8);w++)for(let C=Math.floor(E/8);C<=Math.floor(M/8);C++){let L=o.get(`${w},${C}`);if(L)for(let W of L){let Q=(W.x-m.x)*S+(W.y-m.y)*g;if(Q<1.5||Q>f-1.5)continue;let he=(_*(W.y-m.y)-h*(W.x-m.x))/f;Math.abs(he)>=2.5||he*c>.05||Math.abs(he)>.25*Math.min(Q,f-Q)||b.push({t:Q,v:W})}}b.sort((w,C)=>w.t-C.t);for(let w of b)u.push({x:w.v.x,y:w.v.y,ins:!0})}let d=!0;for(;d&&u.length>3;){d=!1;for(let p=0;p<u.length;p++){let m=u[(p-1+u.length)%u.length],v=u[p],_=u[(p+1)%u.length],h=(v.x-m.x)*(_.y-v.y)-(v.y-m.y)*(_.x-v.x),f=Math.hypot(v.x-m.x,v.y-m.y)*Math.hypot(_.x-v.x,_.y-v.y)||1;if(h/f*c>=-.002)continue;let S=v.ins,g=m.ins,b=_.ins,P=S?p:g?(p-1+u.length)%u.length:b?(p+1)%u.length:-1;if(P>=0){u.splice(P,1),d=!0;break}}}e[i]=vl(u)}}function xu(e){let t=new Array(e.subSectors.length),n=1/0,r=1/0,o=-1/0,a=-1/0;for(let c of e.vertexes)c.x<n&&(n=c.x),c.y<r&&(r=c.y),c.x>o&&(o=c.x),c.y>a&&(a=c.y);let i=1024;n-=i,r-=i,o+=i,a+=i;let s=e.nodes.length-1;if(s<0)return t;let l=(c,u)=>{if(c&32768){let p=c&-32769;if(p>=t.length)return;let m=u,v=e.subSectors[p];for(let _=0;_<v.numSegs&&m.length>0;_++){let h=e.segs[v.firstSeg+_];if(!h)continue;let f=e.vertexes[h.v1],S=e.vertexes[h.v2];!f||!S||(m=bl(m,f.x,f.y,S.x-f.x,S.y-f.y))}t[p]=vl(m);return}let d=e.nodes[c];d&&(l(d.children[0],bl(u,d.x,d.y,d.dx,d.dy)),l(d.children[1],bl(u,d.x,d.y,-d.dx,-d.dy)))};return l(s,[{x:n,y:r},{x:o,y:r},{x:o,y:a},{x:n,y:a}]),hp(t),Sp(t),t}function Wr(e,t){let n=e.subSectors[t],r=e.segs[n.firstSeg];if(!r)return-1;let o=e.lineDefs[r.lineDef];if(!o)return-1;let a=o.sideNum[r.side],i=e.sideDefs[a];return i?i.sector:-1}function Oa(e,t){let n="";for(let r=0;r<8;r++){let o=e[t+r];if(o===0)break;n+=String.fromCharCode(o)}return n.toUpperCase()}function Vr(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function _u(e,t){let n=e.getNumForName(t),r=[];{let h=e.lumpNum(n+4),f=Vr(h);for(let S=0;S+4<=h.length;S+=4)r.push({x:f.getInt16(S,!0),y:f.getInt16(S+2,!0)})}let o=[];{let h=e.lumpNum(n+8),f=Vr(h);for(let S=0;S+26<=h.length;S+=26)o.push({floorHeight:f.getInt16(S,!0),ceilingHeight:f.getInt16(S+2,!0),floorPic:Oa(h,S+4),ceilingPic:Oa(h,S+12),lightLevel:f.getInt16(S+20,!0),special:f.getInt16(S+22,!0),tag:f.getInt16(S+24,!0),lines:[]})}let a=[];{let h=e.lumpNum(n+3),f=Vr(h);for(let S=0;S+30<=h.length;S+=30)a.push({textureOffset:f.getInt16(S,!0),rowOffset:f.getInt16(S+2,!0),topTexture:Oa(h,S+4),bottomTexture:Oa(h,S+12),midTexture:Oa(h,S+20),sector:f.getInt16(S+28,!0)})}let i=[];{let h=e.lumpNum(n+2),f=Vr(h);for(let S=0;S+14<=h.length;S+=14)i.push({v1:f.getUint16(S,!0),v2:f.getUint16(S+2,!0),flags:f.getInt16(S+4,!0),special:f.getInt16(S+6,!0),tag:f.getInt16(S+8,!0),sideNum:[f.getInt16(S+10,!0),f.getInt16(S+12,!0)]})}let s=[];{let h=e.lumpNum(n+5),f=Vr(h);for(let S=0;S+12<=h.length;S+=12)s.push({v1:f.getUint16(S,!0),v2:f.getUint16(S+2,!0),angle:f.getInt16(S+4,!0),lineDef:f.getUint16(S+6,!0),side:f.getInt16(S+8,!0),offset:f.getInt16(S+10,!0)})}let l=[];{let h=e.lumpNum(n+6),f=Vr(h);for(let S=0;S+4<=h.length;S+=4)l.push({numSegs:f.getUint16(S,!0),firstSeg:f.getUint16(S+2,!0)})}let c=[];{let h=e.lumpNum(n+7),f=Vr(h);for(let S=0;S+28<=h.length;S+=28){let g=b=>[f.getInt16(S+8+b*8,!0),f.getInt16(S+10+b*8,!0),f.getInt16(S+12+b*8,!0),f.getInt16(S+14+b*8,!0)];c.push({x:f.getInt16(S,!0),y:f.getInt16(S+2,!0),dx:f.getInt16(S+4,!0),dy:f.getInt16(S+6,!0),bbox:[g(0),g(1)],children:[f.getUint16(S+24,!0),f.getUint16(S+26,!0)]})}}let u=e.lumpNum(n+10),d=new Int16Array(u.length>>1);{let h=Vr(u);for(let f=0;f<d.length;f++)d[f]=h.getInt16(f*2,!0)}let p={originX:d[0],originY:d[1],width:d[2],height:d[3],data:d},m=e.lumpNum(n+9),v=Math.ceil(o.length*o.length/8),_=m.length>=v?m:new Uint8Array(v);for(let h=0;h<i.length;h++){let f=i[h],S=f.sideNum[0]>=0?a[f.sideNum[0]]:void 0,g=f.sideNum[1]>=0?a[f.sideNum[1]]:void 0;S&&o[S.sector]&&o[S.sector].lines.push(h),g&&o[g.sector]&&g.sector!==S?.sector&&o[g.sector].lines.push(h)}return{name:t,vertexes:r,sectors:o,sideDefs:a,lineDefs:i,segs:s,subSectors:l,nodes:c,blockMap:p,reject:_}}function xl(e,t,n){let r=e.blockMap;if(t<0||n<0||t>=r.width||n>=r.height)return[];let o=r.data[4+n*r.width+t],a=[];for(;o<r.data.length&&r.data[o]!==-1;o++)a.push(r.data[o]);return a}function _e(e,t){let n=e>>16,r=e&65535,o=t>>16,a=t&65535;return(Math.imul(n,o)<<16)+Math.imul(n,a)+Math.imul(r,o)+(r*a>>>16)|0}function Pt(e,t){let n=Math.abs(e)|0,r=Math.abs(t)|0;return n>>14>=r?(e^t)<0?-2147483648:2147483647:gp(e/t*65536)}function gp(e){return Math.trunc(e)|0}var bp=[{istexture:!1,last:"NUKAGE3",first:"NUKAGE1",speed:8},{istexture:!1,last:"FWATER4",first:"FWATER1",speed:8},{istexture:!1,last:"SWATER4",first:"SWATER1",speed:8},{istexture:!1,last:"LAVA4",first:"LAVA1",speed:8},{istexture:!1,last:"BLOOD3",first:"BLOOD1",speed:8},{istexture:!1,last:"RROCK08",first:"RROCK05",speed:8},{istexture:!1,last:"SLIME04",first:"SLIME01",speed:8},{istexture:!1,last:"SLIME08",first:"SLIME05",speed:8},{istexture:!1,last:"SLIME12",first:"SLIME09",speed:8},{istexture:!0,last:"BLODGR4",first:"BLODGR1",speed:8},{istexture:!0,last:"SLADRIP3",first:"SLADRIP1",speed:8},{istexture:!0,last:"BLODRIP4",first:"BLODRIP1",speed:8},{istexture:!0,last:"FIREWALL",first:"FIREWALA",speed:8},{istexture:!0,last:"GSTFONT3",first:"GSTFONT1",speed:8},{istexture:!0,last:"FIRELAVA",first:"FIRELAV3",speed:8},{istexture:!0,last:"FIREMAG3",first:"FIREMAG1",speed:8},{istexture:!0,last:"FIREBLU2",first:"FIREBLU1",speed:8},{istexture:!0,last:"ROCKRED3",first:"ROCKRED1",speed:8},{istexture:!0,last:"BFALL4",first:"BFALL1",speed:8},{istexture:!0,last:"SFALL4",first:"SFALL1",speed:8},{istexture:!0,last:"WFALL4",first:"WFALL1",speed:8},{istexture:!0,last:"DBRAIN4",first:"DBRAIN1",speed:8}];function yu(e,t){let n=[];for(let r of bp){let o;if(r.istexture){let a=t.indexOf(r.first),i=t.indexOf(r.last);if(a<0||i<0||i<a)continue;o=t.slice(a,i+1)}else{let a=e.checkNumForName(r.first),i=e.checkNumForName(r.last);if(a<0||i<0||i<a)continue;o=[];for(let s=a;s<=i;s++)o.push(e.lumps[s].name.toUpperCase())}o.length>=2&&n.push({istexture:r.istexture,names:o,speed:r.speed})}return n}function Pu(e,t,n){for(let r of e){let o=r.layers.length,a=Math.floor(t/r.speed);for(let i=0;i<o;i++)n[r.layers[i]]=r.layers[(a+i)%o]}}function Au(e,t,n,r){return t===r?-1:e===n?1:0}var q={MF_SPECIAL:1,MF_SOLID:2,MF_SHOOTABLE:4,MF_NOSECTOR:8,MF_NOBLOCKMAP:16,MF_AMBUSH:32,MF_JUSTHIT:64,MF_JUSTATTACKED:128,MF_SPAWNCEILING:256,MF_NOGRAVITY:512,MF_DROPOFF:1024,MF_PICKUP:2048,MF_NOCLIP:4096,MF_SLIDE:8192,MF_FLOAT:16384,MF_TELEPORT:32768,MF_MISSILE:65536,MF_DROPPED:131072,MF_SHADOW:262144,MF_NOBLOOD:524288,MF_CORPSE:1048576,MF_INFLOAT:2097152,MF_COUNTKILL:4194304,MF_COUNTITEM:8388608,MF_SKULLFLY:16777216,MF_NOTDMATCH:33554432,MF_TRANSLATION:201326592,MF_TRANSSHIFT:26},ir=["TROO","SHTG","PUNG","PISG","PISF","SHTF","SHT2","CHGG","CHGF","MISG","MISF","SAWG","PLSG","PLSF","BFGG","BFGF","BLUD","PUFF","BAL1","BAL2","PLSS","PLSE","MISL","BFS1","BFE1","BFE2","TFOG","IFOG","PLAY","POSS","SPOS","VILE","FIRE","FATB","FBXP","SKEL","MANF","FATT","CPOS","SARG","HEAD","BAL7","BOSS","BOS2","SKUL","SPID","BSPI","APLS","APBX","CYBR","PAIN","SSWV","KEEN","BBRN","BOSF","ARM1","ARM2","BAR1","BEXP","FCAN","BON1","BON2","BKEY","RKEY","YKEY","BSKU","RSKU","YSKU","STIM","MEDI","SOUL","PINV","PSTR","PINS","MEGA","SUIT","PMAP","PVIS","CLIP","AMMO","ROCK","BROK","CELL","CELP","SHEL","SBOX","BPAK","BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2","COLU","SMT2","GOR1","POL2","POL5","POL4","POL3","POL1","POL6","GOR2","GOR3","GOR4","GOR5","SMIT","COL1","COL2","COL3","COL4","CAND","CBRA","COL6","TRE1","TRE2","ELEC","CEYE","FSKU","COL5","TBLU","TGRN","TRED","SMBT","SMGT","SMRT","HDB1","HDB2","HDB3","HDB4","HDB5","HDB6","POB1","POB2","BRS1","TLMP","TLP2"],Tt=[{sprite:0,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:1,frame:4,fullbright:!1,tics:0,action:"A_Light0",nextState:0},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:2},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:3},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:4},{sprite:2,frame:1,fullbright:!1,tics:4,action:null,nextState:6},{sprite:2,frame:2,fullbright:!1,tics:4,action:"A_Punch",nextState:7},{sprite:2,frame:3,fullbright:!1,tics:5,action:null,nextState:8},{sprite:2,frame:2,fullbright:!1,tics:4,action:null,nextState:9},{sprite:2,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:2},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:10},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:11},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:12},{sprite:3,frame:0,fullbright:!1,tics:4,action:null,nextState:14},{sprite:3,frame:1,fullbright:!1,tics:6,action:"A_FirePistol",nextState:15},{sprite:3,frame:2,fullbright:!1,tics:4,action:null,nextState:16},{sprite:3,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:10},{sprite:4,frame:0,fullbright:!0,tics:7,action:"A_Light1",nextState:1},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:18},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:19},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:20},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:22},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun",nextState:23},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:24},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:25},{sprite:1,frame:3,fullbright:!1,tics:4,action:null,nextState:26},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:27},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:28},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:29},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_ReFire",nextState:18},{sprite:5,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:31},{sprite:5,frame:1,fullbright:!0,tics:3,action:"A_Light2",nextState:1},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:32},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:33},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:34},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:36},{sprite:6,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun2",nextState:37},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:38},{sprite:6,frame:2,fullbright:!1,tics:7,action:"A_CheckReload",nextState:39},{sprite:6,frame:3,fullbright:!1,tics:7,action:"A_OpenShotgun2",nextState:40},{sprite:6,frame:4,fullbright:!1,tics:7,action:null,nextState:41},{sprite:6,frame:5,fullbright:!1,tics:7,action:"A_LoadShotgun2",nextState:42},{sprite:6,frame:6,fullbright:!1,tics:6,action:null,nextState:43},{sprite:6,frame:7,fullbright:!1,tics:6,action:"A_CloseShotgun2",nextState:44},{sprite:6,frame:0,fullbright:!1,tics:5,action:"A_ReFire",nextState:32},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:46},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:33},{sprite:6,frame:8,fullbright:!0,tics:5,action:"A_Light1",nextState:48},{sprite:6,frame:9,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:49},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:50},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:51},{sprite:7,frame:0,fullbright:!1,tics:4,action:"A_FireCGun",nextState:53},{sprite:7,frame:1,fullbright:!1,tics:4,action:"A_FireCGun",nextState:54},{sprite:7,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:49},{sprite:8,frame:0,fullbright:!0,tics:5,action:"A_Light1",nextState:1},{sprite:8,frame:1,fullbright:!0,tics:5,action:"A_Light2",nextState:1},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:57},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:58},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:59},{sprite:9,frame:1,fullbright:!1,tics:8,action:"A_GunFlash",nextState:61},{sprite:9,frame:1,fullbright:!1,tics:12,action:"A_FireMissile",nextState:62},{sprite:9,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:57},{sprite:10,frame:0,fullbright:!0,tics:3,action:"A_Light1",nextState:64},{sprite:10,frame:1,fullbright:!0,tics:4,action:null,nextState:65},{sprite:10,frame:2,fullbright:!0,tics:4,action:"A_Light2",nextState:66},{sprite:10,frame:3,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:11,frame:2,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:68},{sprite:11,frame:3,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:67},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Lower",nextState:69},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Raise",nextState:70},{sprite:11,frame:0,fullbright:!1,tics:4,action:"A_Saw",nextState:72},{sprite:11,frame:1,fullbright:!1,tics:4,action:"A_Saw",nextState:73},{sprite:11,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:67},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:74},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:75},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:76},{sprite:12,frame:0,fullbright:!1,tics:3,action:"A_FirePlasma",nextState:78},{sprite:12,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:74},{sprite:13,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:13,frame:1,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:81},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:82},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:83},{sprite:14,frame:0,fullbright:!1,tics:20,action:"A_BFGsound",nextState:85},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_GunFlash",nextState:86},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_FireBFG",nextState:87},{sprite:14,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:81},{sprite:15,frame:0,fullbright:!0,tics:11,action:"A_Light1",nextState:89},{sprite:15,frame:1,fullbright:!0,tics:6,action:"A_Light2",nextState:1},{sprite:16,frame:2,fullbright:!1,tics:8,action:null,nextState:91},{sprite:16,frame:1,fullbright:!1,tics:8,action:null,nextState:92},{sprite:16,frame:0,fullbright:!1,tics:8,action:null,nextState:0},{sprite:17,frame:0,fullbright:!0,tics:4,action:null,nextState:94},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:95},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:96},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:18,frame:0,fullbright:!0,tics:4,action:null,nextState:98},{sprite:18,frame:1,fullbright:!0,tics:4,action:null,nextState:97},{sprite:18,frame:2,fullbright:!0,tics:6,action:null,nextState:100},{sprite:18,frame:3,fullbright:!0,tics:6,action:null,nextState:101},{sprite:18,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:19,frame:0,fullbright:!0,tics:4,action:null,nextState:103},{sprite:19,frame:1,fullbright:!0,tics:4,action:null,nextState:102},{sprite:19,frame:2,fullbright:!0,tics:6,action:null,nextState:105},{sprite:19,frame:3,fullbright:!0,tics:6,action:null,nextState:106},{sprite:19,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:20,frame:0,fullbright:!0,tics:6,action:null,nextState:108},{sprite:20,frame:1,fullbright:!0,tics:6,action:null,nextState:107},{sprite:21,frame:0,fullbright:!0,tics:4,action:null,nextState:110},{sprite:21,frame:1,fullbright:!0,tics:4,action:null,nextState:111},{sprite:21,frame:2,fullbright:!0,tics:4,action:null,nextState:112},{sprite:21,frame:3,fullbright:!0,tics:4,action:null,nextState:113},{sprite:21,frame:4,fullbright:!0,tics:4,action:null,nextState:0},{sprite:22,frame:0,fullbright:!0,tics:1,action:null,nextState:114},{sprite:23,frame:0,fullbright:!0,tics:4,action:null,nextState:116},{sprite:23,frame:1,fullbright:!0,tics:4,action:null,nextState:115},{sprite:24,frame:0,fullbright:!0,tics:8,action:null,nextState:118},{sprite:24,frame:1,fullbright:!0,tics:8,action:null,nextState:119},{sprite:24,frame:2,fullbright:!0,tics:8,action:"A_BFGSpray",nextState:120},{sprite:24,frame:3,fullbright:!0,tics:8,action:null,nextState:121},{sprite:24,frame:4,fullbright:!0,tics:8,action:null,nextState:122},{sprite:24,frame:5,fullbright:!0,tics:8,action:null,nextState:0},{sprite:25,frame:0,fullbright:!0,tics:8,action:null,nextState:124},{sprite:25,frame:1,fullbright:!0,tics:8,action:null,nextState:125},{sprite:25,frame:2,fullbright:!0,tics:8,action:null,nextState:126},{sprite:25,frame:3,fullbright:!0,tics:8,action:null,nextState:0},{sprite:22,frame:1,fullbright:!0,tics:8,action:"A_Explode",nextState:128},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:129},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:131},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:132},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:133},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:134},{sprite:26,frame:2,fullbright:!0,tics:6,action:null,nextState:135},{sprite:26,frame:3,fullbright:!0,tics:6,action:null,nextState:136},{sprite:26,frame:4,fullbright:!0,tics:6,action:null,nextState:137},{sprite:26,frame:5,fullbright:!0,tics:6,action:null,nextState:138},{sprite:26,frame:6,fullbright:!0,tics:6,action:null,nextState:139},{sprite:26,frame:7,fullbright:!0,tics:6,action:null,nextState:140},{sprite:26,frame:8,fullbright:!0,tics:6,action:null,nextState:141},{sprite:26,frame:9,fullbright:!0,tics:6,action:null,nextState:0},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:143},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:144},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:145},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:146},{sprite:27,frame:2,fullbright:!0,tics:6,action:null,nextState:147},{sprite:27,frame:3,fullbright:!0,tics:6,action:null,nextState:148},{sprite:27,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:4,action:null,nextState:151},{sprite:28,frame:1,fullbright:!1,tics:4,action:null,nextState:152},{sprite:28,frame:2,fullbright:!1,tics:4,action:null,nextState:153},{sprite:28,frame:3,fullbright:!1,tics:4,action:null,nextState:150},{sprite:28,frame:4,fullbright:!1,tics:12,action:null,nextState:149},{sprite:28,frame:5,fullbright:!0,tics:6,action:null,nextState:154},{sprite:28,frame:6,fullbright:!1,tics:4,action:null,nextState:157},{sprite:28,frame:6,fullbright:!1,tics:4,action:"A_Pain",nextState:149},{sprite:28,frame:7,fullbright:!1,tics:10,action:null,nextState:159},{sprite:28,frame:8,fullbright:!1,tics:10,action:"A_PlayerScream",nextState:160},{sprite:28,frame:9,fullbright:!1,tics:10,action:"A_Fall",nextState:161},{sprite:28,frame:10,fullbright:!1,tics:10,action:null,nextState:162},{sprite:28,frame:11,fullbright:!1,tics:10,action:null,nextState:163},{sprite:28,frame:12,fullbright:!1,tics:10,action:null,nextState:164},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:14,fullbright:!1,tics:5,action:null,nextState:166},{sprite:28,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:167},{sprite:28,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:168},{sprite:28,frame:17,fullbright:!1,tics:5,action:null,nextState:169},{sprite:28,frame:18,fullbright:!1,tics:5,action:null,nextState:170},{sprite:28,frame:19,fullbright:!1,tics:5,action:null,nextState:171},{sprite:28,frame:20,fullbright:!1,tics:5,action:null,nextState:172},{sprite:28,frame:21,fullbright:!1,tics:5,action:null,nextState:173},{sprite:28,frame:22,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:175},{sprite:29,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:174},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:177},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:178},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:179},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:180},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:181},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:182},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:183},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:176},{sprite:29,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:185},{sprite:29,frame:5,fullbright:!1,tics:8,action:"A_PosAttack",nextState:186},{sprite:29,frame:4,fullbright:!1,tics:8,action:null,nextState:176},{sprite:29,frame:6,fullbright:!1,tics:3,action:null,nextState:188},{sprite:29,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:176},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:190},{sprite:29,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:191},{sprite:29,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:192},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:193},{sprite:29,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:12,fullbright:!1,tics:5,action:null,nextState:195},{sprite:29,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:196},{sprite:29,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:197},{sprite:29,frame:15,fullbright:!1,tics:5,action:null,nextState:198},{sprite:29,frame:16,fullbright:!1,tics:5,action:null,nextState:199},{sprite:29,frame:17,fullbright:!1,tics:5,action:null,nextState:200},{sprite:29,frame:18,fullbright:!1,tics:5,action:null,nextState:201},{sprite:29,frame:19,fullbright:!1,tics:5,action:null,nextState:202},{sprite:29,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:204},{sprite:29,frame:9,fullbright:!1,tics:5,action:null,nextState:205},{sprite:29,frame:8,fullbright:!1,tics:5,action:null,nextState:206},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:176},{sprite:30,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:208},{sprite:30,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:207},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:210},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:211},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:212},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:213},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:214},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:215},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:216},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:209},{sprite:30,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:218},{sprite:30,frame:5,fullbright:!0,tics:10,action:"A_SPosAttack",nextState:219},{sprite:30,frame:4,fullbright:!1,tics:10,action:null,nextState:209},{sprite:30,frame:6,fullbright:!1,tics:3,action:null,nextState:221},{sprite:30,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:209},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:223},{sprite:30,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:224},{sprite:30,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:225},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:226},{sprite:30,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:12,fullbright:!1,tics:5,action:null,nextState:228},{sprite:30,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:229},{sprite:30,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:230},{sprite:30,frame:15,fullbright:!1,tics:5,action:null,nextState:231},{sprite:30,frame:16,fullbright:!1,tics:5,action:null,nextState:232},{sprite:30,frame:17,fullbright:!1,tics:5,action:null,nextState:233},{sprite:30,frame:18,fullbright:!1,tics:5,action:null,nextState:234},{sprite:30,frame:19,fullbright:!1,tics:5,action:null,nextState:235},{sprite:30,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:11,fullbright:!1,tics:5,action:null,nextState:237},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:238},{sprite:30,frame:9,fullbright:!1,tics:5,action:null,nextState:239},{sprite:30,frame:8,fullbright:!1,tics:5,action:null,nextState:240},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:209},{sprite:31,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:242},{sprite:31,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:241},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:244},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:245},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:246},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:247},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:248},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:249},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:250},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:251},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:252},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:253},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:254},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:243},{sprite:31,frame:6,fullbright:!0,tics:0,action:"A_VileStart",nextState:256},{sprite:31,frame:6,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:257},{sprite:31,frame:7,fullbright:!0,tics:8,action:"A_VileTarget",nextState:258},{sprite:31,frame:8,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:259},{sprite:31,frame:9,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:260},{sprite:31,frame:10,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:261},{sprite:31,frame:11,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:262},{sprite:31,frame:12,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:263},{sprite:31,frame:13,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:264},{sprite:31,frame:14,fullbright:!0,tics:8,action:"A_VileAttack",nextState:265},{sprite:31,frame:15,fullbright:!0,tics:20,action:null,nextState:243},{sprite:31,frame:26,fullbright:!0,tics:10,action:null,nextState:267},{sprite:31,frame:27,fullbright:!0,tics:10,action:null,nextState:268},{sprite:31,frame:28,fullbright:!0,tics:10,action:null,nextState:243},{sprite:31,frame:16,fullbright:!1,tics:5,action:null,nextState:270},{sprite:31,frame:16,fullbright:!1,tics:5,action:"A_Pain",nextState:243},{sprite:31,frame:16,fullbright:!1,tics:7,action:null,nextState:272},{sprite:31,frame:17,fullbright:!1,tics:7,action:"A_Scream",nextState:273},{sprite:31,frame:18,fullbright:!1,tics:7,action:"A_Fall",nextState:274},{sprite:31,frame:19,fullbright:!1,tics:7,action:null,nextState:275},{sprite:31,frame:20,fullbright:!1,tics:7,action:null,nextState:276},{sprite:31,frame:21,fullbright:!1,tics:7,action:null,nextState:277},{sprite:31,frame:22,fullbright:!1,tics:7,action:null,nextState:278},{sprite:31,frame:23,fullbright:!1,tics:5,action:null,nextState:279},{sprite:31,frame:24,fullbright:!1,tics:5,action:null,nextState:280},{sprite:31,frame:25,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_StartFire",nextState:282},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:283},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_Fire",nextState:284},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:285},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:286},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:287},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:288},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:289},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:290},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:291},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:292},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:293},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:294},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:295},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:296},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:297},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:298},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:299},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:300},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:301},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:302},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:303},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:304},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:305},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:306},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:307},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:308},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:309},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:310},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:0},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:312},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:313},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:314},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:315},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:33,frame:0,fullbright:!0,tics:2,action:"A_Tracer",nextState:317},{sprite:33,frame:1,fullbright:!0,tics:2,action:"A_Tracer",nextState:316},{sprite:34,frame:0,fullbright:!0,tics:8,action:null,nextState:319},{sprite:34,frame:1,fullbright:!0,tics:6,action:null,nextState:320},{sprite:34,frame:2,fullbright:!0,tics:4,action:null,nextState:0},{sprite:35,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:322},{sprite:35,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:321},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:324},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:325},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:326},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:327},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:328},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:329},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:330},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:331},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:332},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:333},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:334},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:323},{sprite:35,frame:6,fullbright:!1,tics:0,action:"A_FaceTarget",nextState:336},{sprite:35,frame:6,fullbright:!1,tics:6,action:"A_SkelWhoosh",nextState:337},{sprite:35,frame:7,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:338},{sprite:35,frame:8,fullbright:!1,tics:6,action:"A_SkelFist",nextState:323},{sprite:35,frame:9,fullbright:!0,tics:0,action:"A_FaceTarget",nextState:340},{sprite:35,frame:9,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:341},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_SkelMissile",nextState:342},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:344},{sprite:35,frame:11,fullbright:!1,tics:5,action:"A_Pain",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:7,action:null,nextState:346},{sprite:35,frame:12,fullbright:!1,tics:7,action:null,nextState:347},{sprite:35,frame:13,fullbright:!1,tics:7,action:"A_Scream",nextState:348},{sprite:35,frame:14,fullbright:!1,tics:7,action:"A_Fall",nextState:349},{sprite:35,frame:15,fullbright:!1,tics:7,action:null,nextState:350},{sprite:35,frame:16,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:35,frame:16,fullbright:!1,tics:5,action:null,nextState:352},{sprite:35,frame:15,fullbright:!1,tics:5,action:null,nextState:353},{sprite:35,frame:14,fullbright:!1,tics:5,action:null,nextState:354},{sprite:35,frame:13,fullbright:!1,tics:5,action:null,nextState:355},{sprite:35,frame:12,fullbright:!1,tics:5,action:null,nextState:356},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:323},{sprite:36,frame:0,fullbright:!0,tics:4,action:null,nextState:358},{sprite:36,frame:1,fullbright:!0,tics:4,action:null,nextState:357},{sprite:22,frame:1,fullbright:!0,tics:8,action:null,nextState:360},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:361},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:37,frame:0,fullbright:!1,tics:15,action:"A_Look",nextState:363},{sprite:37,frame:1,fullbright:!1,tics:15,action:"A_Look",nextState:362},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:365},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:366},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:367},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:368},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:369},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:370},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:371},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:372},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:373},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:374},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:375},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:364},{sprite:37,frame:6,fullbright:!1,tics:20,action:"A_FatRaise",nextState:377},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack1",nextState:378},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:379},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:380},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack2",nextState:381},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:382},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:383},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack3",nextState:384},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:385},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:364},{sprite:37,frame:9,fullbright:!1,tics:3,action:null,nextState:387},{sprite:37,frame:9,fullbright:!1,tics:3,action:"A_Pain",nextState:364},{sprite:37,frame:10,fullbright:!1,tics:6,action:null,nextState:389},{sprite:37,frame:11,fullbright:!1,tics:6,action:"A_Scream",nextState:390},{sprite:37,frame:12,fullbright:!1,tics:6,action:"A_Fall",nextState:391},{sprite:37,frame:13,fullbright:!1,tics:6,action:null,nextState:392},{sprite:37,frame:14,fullbright:!1,tics:6,action:null,nextState:393},{sprite:37,frame:15,fullbright:!1,tics:6,action:null,nextState:394},{sprite:37,frame:16,fullbright:!1,tics:6,action:null,nextState:395},{sprite:37,frame:17,fullbright:!1,tics:6,action:null,nextState:396},{sprite:37,frame:18,fullbright:!1,tics:6,action:null,nextState:397},{sprite:37,frame:19,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:37,frame:17,fullbright:!1,tics:5,action:null,nextState:399},{sprite:37,frame:16,fullbright:!1,tics:5,action:null,nextState:400},{sprite:37,frame:15,fullbright:!1,tics:5,action:null,nextState:401},{sprite:37,frame:14,fullbright:!1,tics:5,action:null,nextState:402},{sprite:37,frame:13,fullbright:!1,tics:5,action:null,nextState:403},{sprite:37,frame:12,fullbright:!1,tics:5,action:null,nextState:404},{sprite:37,frame:11,fullbright:!1,tics:5,action:null,nextState:405},{sprite:37,frame:10,fullbright:!1,tics:5,action:null,nextState:364},{sprite:38,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:407},{sprite:38,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:406},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:409},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:410},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:411},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:412},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:413},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:414},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:415},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:408},{sprite:38,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:417},{sprite:38,frame:5,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:418},{sprite:38,frame:4,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:419},{sprite:38,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:417},{sprite:38,frame:6,fullbright:!1,tics:3,action:null,nextState:421},{sprite:38,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:408},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:423},{sprite:38,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:424},{sprite:38,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:425},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:426},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:427},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:428},{sprite:38,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:14,fullbright:!1,tics:5,action:null,nextState:430},{sprite:38,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:431},{sprite:38,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:432},{sprite:38,frame:17,fullbright:!1,tics:5,action:null,nextState:433},{sprite:38,frame:18,fullbright:!1,tics:5,action:null,nextState:434},{sprite:38,frame:19,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:13,fullbright:!1,tics:5,action:null,nextState:436},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:437},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:438},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:439},{sprite:38,frame:9,fullbright:!1,tics:5,action:null,nextState:440},{sprite:38,frame:8,fullbright:!1,tics:5,action:null,nextState:441},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:408},{sprite:0,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:443},{sprite:0,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:442},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:445},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:446},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:447},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:448},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:449},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:450},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:451},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:444},{sprite:0,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:453},{sprite:0,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:454},{sprite:0,frame:6,fullbright:!1,tics:6,action:"A_TroopAttack",nextState:444},{sprite:0,frame:7,fullbright:!1,tics:2,action:null,nextState:456},{sprite:0,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:444},{sprite:0,frame:8,fullbright:!1,tics:8,action:null,nextState:458},{sprite:0,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:459},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:460},{sprite:0,frame:11,fullbright:!1,tics:6,action:"A_Fall",nextState:461},{sprite:0,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:13,fullbright:!1,tics:5,action:null,nextState:463},{sprite:0,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:464},{sprite:0,frame:15,fullbright:!1,tics:5,action:null,nextState:465},{sprite:0,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:466},{sprite:0,frame:17,fullbright:!1,tics:5,action:null,nextState:467},{sprite:0,frame:18,fullbright:!1,tics:5,action:null,nextState:468},{sprite:0,frame:19,fullbright:!1,tics:5,action:null,nextState:469},{sprite:0,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:12,fullbright:!1,tics:8,action:null,nextState:471},{sprite:0,frame:11,fullbright:!1,tics:8,action:null,nextState:472},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:473},{sprite:0,frame:9,fullbright:!1,tics:6,action:null,nextState:474},{sprite:0,frame:8,fullbright:!1,tics:6,action:null,nextState:444},{sprite:39,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:476},{sprite:39,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:475},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:478},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:479},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:480},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:481},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:482},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:483},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:484},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:477},{sprite:39,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:486},{sprite:39,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:487},{sprite:39,frame:6,fullbright:!1,tics:8,action:"A_SargAttack",nextState:477},{sprite:39,frame:7,fullbright:!1,tics:2,action:null,nextState:489},{sprite:39,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:477},{sprite:39,frame:8,fullbright:!1,tics:8,action:null,nextState:491},{sprite:39,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:492},{sprite:39,frame:10,fullbright:!1,tics:4,action:null,nextState:493},{sprite:39,frame:11,fullbright:!1,tics:4,action:"A_Fall",nextState:494},{sprite:39,frame:12,fullbright:!1,tics:4,action:null,nextState:495},{sprite:39,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:39,frame:13,fullbright:!1,tics:5,action:null,nextState:497},{sprite:39,frame:12,fullbright:!1,tics:5,action:null,nextState:498},{sprite:39,frame:11,fullbright:!1,tics:5,action:null,nextState:499},{sprite:39,frame:10,fullbright:!1,tics:5,action:null,nextState:500},{sprite:39,frame:9,fullbright:!1,tics:5,action:null,nextState:501},{sprite:39,frame:8,fullbright:!1,tics:5,action:null,nextState:477},{sprite:40,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:502},{sprite:40,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:503},{sprite:40,frame:1,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:505},{sprite:40,frame:2,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:506},{sprite:40,frame:3,fullbright:!0,tics:5,action:"A_HeadAttack",nextState:503},{sprite:40,frame:4,fullbright:!1,tics:3,action:null,nextState:508},{sprite:40,frame:4,fullbright:!1,tics:3,action:"A_Pain",nextState:509},{sprite:40,frame:5,fullbright:!1,tics:6,action:null,nextState:503},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:511},{sprite:40,frame:7,fullbright:!1,tics:8,action:"A_Scream",nextState:512},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:513},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:514},{sprite:40,frame:10,fullbright:!1,tics:8,action:"A_Fall",nextState:515},{sprite:40,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:40,frame:11,fullbright:!1,tics:8,action:null,nextState:517},{sprite:40,frame:10,fullbright:!1,tics:8,action:null,nextState:518},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:519},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:520},{sprite:40,frame:7,fullbright:!1,tics:8,action:null,nextState:521},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:503},{sprite:41,frame:0,fullbright:!0,tics:4,action:null,nextState:523},{sprite:41,frame:1,fullbright:!0,tics:4,action:null,nextState:522},{sprite:41,frame:2,fullbright:!0,tics:6,action:null,nextState:525},{sprite:41,frame:3,fullbright:!0,tics:6,action:null,nextState:526},{sprite:41,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:42,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:528},{sprite:42,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:527},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:530},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:531},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:532},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:533},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:534},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:535},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:536},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:529},{sprite:42,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:538},{sprite:42,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:539},{sprite:42,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:529},{sprite:42,frame:7,fullbright:!1,tics:2,action:null,nextState:541},{sprite:42,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:529},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:543},{sprite:42,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:544},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:545},{sprite:42,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:546},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:547},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:548},{sprite:42,frame:14,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:42,frame:14,fullbright:!1,tics:8,action:null,nextState:550},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:551},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:552},{sprite:42,frame:11,fullbright:!1,tics:8,action:null,nextState:553},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:554},{sprite:42,frame:9,fullbright:!1,tics:8,action:null,nextState:555},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:529},{sprite:43,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:557},{sprite:43,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:556},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:559},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:560},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:561},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:562},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:563},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:564},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:565},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:558},{sprite:43,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:567},{sprite:43,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:568},{sprite:43,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:558},{sprite:43,frame:7,fullbright:!1,tics:2,action:null,nextState:570},{sprite:43,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:558},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:572},{sprite:43,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:573},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:574},{sprite:43,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:575},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:576},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:577},{sprite:43,frame:14,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:43,frame:14,fullbright:!1,tics:8,action:null,nextState:579},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:580},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:581},{sprite:43,frame:11,fullbright:!1,tics:8,action:null,nextState:582},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:583},{sprite:43,frame:9,fullbright:!1,tics:8,action:null,nextState:584},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:558},{sprite:44,frame:0,fullbright:!0,tics:10,action:"A_Look",nextState:586},{sprite:44,frame:1,fullbright:!0,tics:10,action:"A_Look",nextState:585},{sprite:44,frame:0,fullbright:!0,tics:6,action:"A_Chase",nextState:588},{sprite:44,frame:1,fullbright:!0,tics:6,action:"A_Chase",nextState:587},{sprite:44,frame:2,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:590},{sprite:44,frame:3,fullbright:!0,tics:4,action:"A_SkullAttack",nextState:591},{sprite:44,frame:2,fullbright:!0,tics:4,action:null,nextState:592},{sprite:44,frame:3,fullbright:!0,tics:4,action:null,nextState:591},{sprite:44,frame:4,fullbright:!0,tics:3,action:null,nextState:594},{sprite:44,frame:4,fullbright:!0,tics:3,action:"A_Pain",nextState:587},{sprite:44,frame:5,fullbright:!0,tics:6,action:null,nextState:596},{sprite:44,frame:6,fullbright:!0,tics:6,action:"A_Scream",nextState:597},{sprite:44,frame:7,fullbright:!0,tics:6,action:null,nextState:598},{sprite:44,frame:8,fullbright:!0,tics:6,action:"A_Fall",nextState:599},{sprite:44,frame:9,fullbright:!1,tics:6,action:null,nextState:600},{sprite:44,frame:10,fullbright:!1,tics:6,action:null,nextState:0},{sprite:45,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:602},{sprite:45,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:601},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Metal",nextState:604},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:605},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:606},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:607},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Metal",nextState:608},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:609},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:610},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:611},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Metal",nextState:612},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:613},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:614},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:603},{sprite:45,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:616},{sprite:45,frame:6,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:617},{sprite:45,frame:7,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:618},{sprite:45,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:616},{sprite:45,frame:8,fullbright:!1,tics:3,action:null,nextState:620},{sprite:45,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:603},{sprite:45,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:622},{sprite:45,frame:10,fullbright:!1,tics:10,action:"A_Fall",nextState:623},{sprite:45,frame:11,fullbright:!1,tics:10,action:null,nextState:624},{sprite:45,frame:12,fullbright:!1,tics:10,action:null,nextState:625},{sprite:45,frame:13,fullbright:!1,tics:10,action:null,nextState:626},{sprite:45,frame:14,fullbright:!1,tics:10,action:null,nextState:627},{sprite:45,frame:15,fullbright:!1,tics:10,action:null,nextState:628},{sprite:45,frame:16,fullbright:!1,tics:10,action:null,nextState:629},{sprite:45,frame:17,fullbright:!1,tics:10,action:null,nextState:630},{sprite:45,frame:18,fullbright:!1,tics:30,action:null,nextState:631},{sprite:45,frame:18,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:633},{sprite:46,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:632},{sprite:46,frame:0,fullbright:!1,tics:20,action:null,nextState:635},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:636},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:637},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:638},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:639},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:640},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:641},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:642},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:643},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:644},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:645},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:646},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:635},{sprite:46,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:648},{sprite:46,frame:6,fullbright:!0,tics:4,action:"A_BspiAttack",nextState:649},{sprite:46,frame:7,fullbright:!0,tics:4,action:null,nextState:650},{sprite:46,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:648},{sprite:46,frame:8,fullbright:!1,tics:3,action:null,nextState:652},{sprite:46,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:635},{sprite:46,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:654},{sprite:46,frame:10,fullbright:!1,tics:7,action:"A_Fall",nextState:655},{sprite:46,frame:11,fullbright:!1,tics:7,action:null,nextState:656},{sprite:46,frame:12,fullbright:!1,tics:7,action:null,nextState:657},{sprite:46,frame:13,fullbright:!1,tics:7,action:null,nextState:658},{sprite:46,frame:14,fullbright:!1,tics:7,action:null,nextState:659},{sprite:46,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:15,fullbright:!1,tics:5,action:null,nextState:661},{sprite:46,frame:14,fullbright:!1,tics:5,action:null,nextState:662},{sprite:46,frame:13,fullbright:!1,tics:5,action:null,nextState:663},{sprite:46,frame:12,fullbright:!1,tics:5,action:null,nextState:664},{sprite:46,frame:11,fullbright:!1,tics:5,action:null,nextState:665},{sprite:46,frame:10,fullbright:!1,tics:5,action:null,nextState:666},{sprite:46,frame:9,fullbright:!1,tics:5,action:null,nextState:635},{sprite:47,frame:0,fullbright:!0,tics:5,action:null,nextState:668},{sprite:47,frame:1,fullbright:!0,tics:5,action:null,nextState:667},{sprite:48,frame:0,fullbright:!0,tics:5,action:null,nextState:670},{sprite:48,frame:1,fullbright:!0,tics:5,action:null,nextState:671},{sprite:48,frame:2,fullbright:!0,tics:5,action:null,nextState:672},{sprite:48,frame:3,fullbright:!0,tics:5,action:null,nextState:673},{sprite:48,frame:4,fullbright:!0,tics:5,action:null,nextState:0},{sprite:49,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:675},{sprite:49,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:674},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Hoof",nextState:677},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:678},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:679},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:680},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:681},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:682},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Metal",nextState:683},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:676},{sprite:49,frame:4,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:685},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:686},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:687},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:688},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:689},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:676},{sprite:49,frame:6,fullbright:!1,tics:10,action:"A_Pain",nextState:676},{sprite:49,frame:7,fullbright:!1,tics:10,action:null,nextState:692},{sprite:49,frame:8,fullbright:!1,tics:10,action:"A_Scream",nextState:693},{sprite:49,frame:9,fullbright:!1,tics:10,action:null,nextState:694},{sprite:49,frame:10,fullbright:!1,tics:10,action:null,nextState:695},{sprite:49,frame:11,fullbright:!1,tics:10,action:null,nextState:696},{sprite:49,frame:12,fullbright:!1,tics:10,action:"A_Fall",nextState:697},{sprite:49,frame:13,fullbright:!1,tics:10,action:null,nextState:698},{sprite:49,frame:14,fullbright:!1,tics:10,action:null,nextState:699},{sprite:49,frame:15,fullbright:!1,tics:30,action:null,nextState:700},{sprite:49,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:50,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:701},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:703},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:704},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:705},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:706},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:707},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:702},{sprite:50,frame:3,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:709},{sprite:50,frame:4,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:710},{sprite:50,frame:5,fullbright:!0,tics:5,action:"A_FaceTarget",nextState:711},{sprite:50,frame:5,fullbright:!0,tics:0,action:"A_PainAttack",nextState:702},{sprite:50,frame:6,fullbright:!1,tics:6,action:null,nextState:713},{sprite:50,frame:6,fullbright:!1,tics:6,action:"A_Pain",nextState:702},{sprite:50,frame:7,fullbright:!0,tics:8,action:null,nextState:715},{sprite:50,frame:8,fullbright:!0,tics:8,action:"A_Scream",nextState:716},{sprite:50,frame:9,fullbright:!0,tics:8,action:null,nextState:717},{sprite:50,frame:10,fullbright:!0,tics:8,action:null,nextState:718},{sprite:50,frame:11,fullbright:!0,tics:8,action:"A_PainDie",nextState:719},{sprite:50,frame:12,fullbright:!0,tics:8,action:null,nextState:0},{sprite:50,frame:12,fullbright:!1,tics:8,action:null,nextState:721},{sprite:50,frame:11,fullbright:!1,tics:8,action:null,nextState:722},{sprite:50,frame:10,fullbright:!1,tics:8,action:null,nextState:723},{sprite:50,frame:9,fullbright:!1,tics:8,action:null,nextState:724},{sprite:50,frame:8,fullbright:!1,tics:8,action:null,nextState:725},{sprite:50,frame:7,fullbright:!1,tics:8,action:null,nextState:702},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:727},{sprite:51,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:726},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:729},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:730},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:731},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:732},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:733},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:734},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:735},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:728},{sprite:51,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:737},{sprite:51,frame:5,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:738},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:739},{sprite:51,frame:5,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:740},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:741},{sprite:51,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:737},{sprite:51,frame:7,fullbright:!1,tics:3,action:null,nextState:743},{sprite:51,frame:7,fullbright:!1,tics:3,action:"A_Pain",nextState:728},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:745},{sprite:51,frame:9,fullbright:!1,tics:5,action:"A_Scream",nextState:746},{sprite:51,frame:10,fullbright:!1,tics:5,action:"A_Fall",nextState:747},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:748},{sprite:51,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:13,fullbright:!1,tics:5,action:null,nextState:750},{sprite:51,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:751},{sprite:51,frame:15,fullbright:!1,tics:5,action:"A_Fall",nextState:752},{sprite:51,frame:16,fullbright:!1,tics:5,action:null,nextState:753},{sprite:51,frame:17,fullbright:!1,tics:5,action:null,nextState:754},{sprite:51,frame:18,fullbright:!1,tics:5,action:null,nextState:755},{sprite:51,frame:19,fullbright:!1,tics:5,action:null,nextState:756},{sprite:51,frame:20,fullbright:!1,tics:5,action:null,nextState:757},{sprite:51,frame:21,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:12,fullbright:!1,tics:5,action:null,nextState:759},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:760},{sprite:51,frame:10,fullbright:!1,tics:5,action:null,nextState:761},{sprite:51,frame:9,fullbright:!1,tics:5,action:null,nextState:762},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:728},{sprite:52,frame:0,fullbright:!1,tics:-1,action:null,nextState:763},{sprite:52,frame:0,fullbright:!1,tics:6,action:null,nextState:765},{sprite:52,frame:1,fullbright:!1,tics:6,action:null,nextState:766},{sprite:52,frame:2,fullbright:!1,tics:6,action:"A_Scream",nextState:767},{sprite:52,frame:3,fullbright:!1,tics:6,action:null,nextState:768},{sprite:52,frame:4,fullbright:!1,tics:6,action:null,nextState:769},{sprite:52,frame:5,fullbright:!1,tics:6,action:null,nextState:770},{sprite:52,frame:6,fullbright:!1,tics:6,action:null,nextState:771},{sprite:52,frame:7,fullbright:!1,tics:6,action:null,nextState:772},{sprite:52,frame:8,fullbright:!1,tics:6,action:null,nextState:773},{sprite:52,frame:9,fullbright:!1,tics:6,action:null,nextState:774},{sprite:52,frame:10,fullbright:!1,tics:6,action:"A_KeenDie",nextState:775},{sprite:52,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:52,frame:12,fullbright:!1,tics:4,action:null,nextState:777},{sprite:52,frame:12,fullbright:!1,tics:8,action:"A_Pain",nextState:763},{sprite:53,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:53,frame:1,fullbright:!1,tics:36,action:"A_BrainPain",nextState:778},{sprite:53,frame:0,fullbright:!1,tics:100,action:"A_BrainScream",nextState:781},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:782},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:783},{sprite:53,frame:0,fullbright:!1,tics:-1,action:"A_BrainDie",nextState:0},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:784},{sprite:51,frame:0,fullbright:!1,tics:181,action:"A_BrainAwake",nextState:786},{sprite:51,frame:0,fullbright:!1,tics:150,action:"A_BrainSpit",nextState:786},{sprite:54,frame:0,fullbright:!0,tics:3,action:"A_SpawnSound",nextState:788},{sprite:54,frame:1,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:789},{sprite:54,frame:2,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:790},{sprite:54,frame:3,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:787},{sprite:32,frame:0,fullbright:!0,tics:4,action:"A_Fire",nextState:792},{sprite:32,frame:1,fullbright:!0,tics:4,action:"A_Fire",nextState:793},{sprite:32,frame:2,fullbright:!0,tics:4,action:"A_Fire",nextState:794},{sprite:32,frame:3,fullbright:!0,tics:4,action:"A_Fire",nextState:795},{sprite:32,frame:4,fullbright:!0,tics:4,action:"A_Fire",nextState:796},{sprite:32,frame:5,fullbright:!0,tics:4,action:"A_Fire",nextState:797},{sprite:32,frame:6,fullbright:!0,tics:4,action:"A_Fire",nextState:798},{sprite:32,frame:7,fullbright:!0,tics:4,action:"A_Fire",nextState:0},{sprite:22,frame:1,fullbright:!0,tics:10,action:null,nextState:800},{sprite:22,frame:2,fullbright:!0,tics:10,action:null,nextState:801},{sprite:22,frame:3,fullbright:!0,tics:10,action:"A_BrainExplode",nextState:0},{sprite:55,frame:0,fullbright:!1,tics:6,action:null,nextState:803},{sprite:55,frame:1,fullbright:!0,tics:7,action:null,nextState:802},{sprite:56,frame:0,fullbright:!1,tics:6,action:null,nextState:805},{sprite:56,frame:1,fullbright:!0,tics:6,action:null,nextState:804},{sprite:57,frame:0,fullbright:!1,tics:6,action:null,nextState:807},{sprite:57,frame:1,fullbright:!1,tics:6,action:null,nextState:806},{sprite:58,frame:0,fullbright:!0,tics:5,action:null,nextState:809},{sprite:58,frame:1,fullbright:!0,tics:5,action:"A_Scream",nextState:810},{sprite:58,frame:2,fullbright:!0,tics:5,action:null,nextState:811},{sprite:58,frame:3,fullbright:!0,tics:10,action:"A_Explode",nextState:812},{sprite:58,frame:4,fullbright:!0,tics:10,action:null,nextState:0},{sprite:59,frame:0,fullbright:!0,tics:4,action:null,nextState:814},{sprite:59,frame:1,fullbright:!0,tics:4,action:null,nextState:815},{sprite:59,frame:2,fullbright:!0,tics:4,action:null,nextState:813},{sprite:60,frame:0,fullbright:!1,tics:6,action:null,nextState:817},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:818},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:819},{sprite:60,frame:3,fullbright:!1,tics:6,action:null,nextState:820},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:821},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:816},{sprite:61,frame:0,fullbright:!1,tics:6,action:null,nextState:823},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:824},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:825},{sprite:61,frame:3,fullbright:!1,tics:6,action:null,nextState:826},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:827},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:822},{sprite:62,frame:0,fullbright:!1,tics:10,action:null,nextState:829},{sprite:62,frame:1,fullbright:!0,tics:10,action:null,nextState:828},{sprite:63,frame:0,fullbright:!1,tics:10,action:null,nextState:831},{sprite:63,frame:1,fullbright:!0,tics:10,action:null,nextState:830},{sprite:64,frame:0,fullbright:!1,tics:10,action:null,nextState:833},{sprite:64,frame:1,fullbright:!0,tics:10,action:null,nextState:832},{sprite:65,frame:0,fullbright:!1,tics:10,action:null,nextState:835},{sprite:65,frame:1,fullbright:!0,tics:10,action:null,nextState:834},{sprite:66,frame:0,fullbright:!1,tics:10,action:null,nextState:837},{sprite:66,frame:1,fullbright:!0,tics:10,action:null,nextState:836},{sprite:67,frame:0,fullbright:!1,tics:10,action:null,nextState:839},{sprite:67,frame:1,fullbright:!0,tics:10,action:null,nextState:838},{sprite:68,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:69,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:70,frame:0,fullbright:!0,tics:6,action:null,nextState:843},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:844},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:845},{sprite:70,frame:3,fullbright:!0,tics:6,action:null,nextState:846},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:847},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:842},{sprite:71,frame:0,fullbright:!0,tics:6,action:null,nextState:849},{sprite:71,frame:1,fullbright:!0,tics:6,action:null,nextState:850},{sprite:71,frame:2,fullbright:!0,tics:6,action:null,nextState:851},{sprite:71,frame:3,fullbright:!0,tics:6,action:null,nextState:848},{sprite:72,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:73,frame:0,fullbright:!0,tics:6,action:null,nextState:854},{sprite:73,frame:1,fullbright:!0,tics:6,action:null,nextState:855},{sprite:73,frame:2,fullbright:!0,tics:6,action:null,nextState:856},{sprite:73,frame:3,fullbright:!0,tics:6,action:null,nextState:853},{sprite:74,frame:0,fullbright:!0,tics:6,action:null,nextState:858},{sprite:74,frame:1,fullbright:!0,tics:6,action:null,nextState:859},{sprite:74,frame:2,fullbright:!0,tics:6,action:null,nextState:860},{sprite:74,frame:3,fullbright:!0,tics:6,action:null,nextState:857},{sprite:75,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:76,frame:0,fullbright:!0,tics:6,action:null,nextState:863},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:864},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:865},{sprite:76,frame:3,fullbright:!0,tics:6,action:null,nextState:866},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:867},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:862},{sprite:77,frame:0,fullbright:!0,tics:6,action:null,nextState:869},{sprite:77,frame:1,fullbright:!1,tics:6,action:null,nextState:868},{sprite:78,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:79,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:80,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:81,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:82,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:83,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:84,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:85,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:86,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:87,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:88,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:89,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:90,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:91,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:92,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:93,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:94,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:95,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:96,frame:0,fullbright:!1,tics:10,action:null,nextState:889},{sprite:96,frame:1,fullbright:!1,tics:15,action:null,nextState:890},{sprite:96,frame:2,fullbright:!1,tics:8,action:null,nextState:891},{sprite:96,frame:1,fullbright:!1,tics:6,action:null,nextState:888},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:18,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:97,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:98,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:99,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:100,frame:0,fullbright:!0,tics:6,action:null,nextState:898},{sprite:100,frame:1,fullbright:!0,tics:6,action:null,nextState:897},{sprite:101,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:102,frame:0,fullbright:!1,tics:6,action:null,nextState:901},{sprite:102,frame:1,fullbright:!1,tics:8,action:null,nextState:900},{sprite:103,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:104,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:105,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:106,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:107,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:108,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:109,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:110,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:111,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:112,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:113,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:114,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:115,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:116,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:117,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:118,frame:0,fullbright:!0,tics:6,action:null,nextState:918},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:919},{sprite:118,frame:2,fullbright:!0,tics:6,action:null,nextState:920},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:917},{sprite:119,frame:0,fullbright:!0,tics:6,action:null,nextState:922},{sprite:119,frame:1,fullbright:!0,tics:6,action:null,nextState:923},{sprite:119,frame:2,fullbright:!0,tics:6,action:null,nextState:921},{sprite:120,frame:0,fullbright:!1,tics:14,action:null,nextState:925},{sprite:120,frame:1,fullbright:!1,tics:14,action:null,nextState:924},{sprite:121,frame:0,fullbright:!0,tics:4,action:null,nextState:927},{sprite:121,frame:1,fullbright:!0,tics:4,action:null,nextState:928},{sprite:121,frame:2,fullbright:!0,tics:4,action:null,nextState:929},{sprite:121,frame:3,fullbright:!0,tics:4,action:null,nextState:926},{sprite:122,frame:0,fullbright:!0,tics:4,action:null,nextState:931},{sprite:122,frame:1,fullbright:!0,tics:4,action:null,nextState:932},{sprite:122,frame:2,fullbright:!0,tics:4,action:null,nextState:933},{sprite:122,frame:3,fullbright:!0,tics:4,action:null,nextState:930},{sprite:123,frame:0,fullbright:!0,tics:4,action:null,nextState:935},{sprite:123,frame:1,fullbright:!0,tics:4,action:null,nextState:936},{sprite:123,frame:2,fullbright:!0,tics:4,action:null,nextState:937},{sprite:123,frame:3,fullbright:!0,tics:4,action:null,nextState:934},{sprite:124,frame:0,fullbright:!0,tics:4,action:null,nextState:939},{sprite:124,frame:1,fullbright:!0,tics:4,action:null,nextState:940},{sprite:124,frame:2,fullbright:!0,tics:4,action:null,nextState:941},{sprite:124,frame:3,fullbright:!0,tics:4,action:null,nextState:938},{sprite:125,frame:0,fullbright:!0,tics:4,action:null,nextState:943},{sprite:125,frame:1,fullbright:!0,tics:4,action:null,nextState:944},{sprite:125,frame:2,fullbright:!0,tics:4,action:null,nextState:945},{sprite:125,frame:3,fullbright:!0,tics:4,action:null,nextState:942},{sprite:126,frame:0,fullbright:!0,tics:4,action:null,nextState:947},{sprite:126,frame:1,fullbright:!0,tics:4,action:null,nextState:948},{sprite:126,frame:2,fullbright:!0,tics:4,action:null,nextState:949},{sprite:126,frame:3,fullbright:!0,tics:4,action:null,nextState:946},{sprite:127,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:128,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:129,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:130,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:131,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:132,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:133,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:134,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:135,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:136,frame:0,fullbright:!0,tics:4,action:null,nextState:960},{sprite:136,frame:1,fullbright:!0,tics:4,action:null,nextState:961},{sprite:136,frame:2,fullbright:!0,tics:4,action:null,nextState:962},{sprite:136,frame:3,fullbright:!0,tics:4,action:null,nextState:959},{sprite:137,frame:0,fullbright:!0,tics:4,action:null,nextState:964},{sprite:137,frame:1,fullbright:!0,tics:4,action:null,nextState:965},{sprite:137,frame:2,fullbright:!0,tics:4,action:null,nextState:966},{sprite:137,frame:3,fullbright:!0,tics:4,action:null,nextState:963}],De=[{doomedNum:-1,spawnState:149,spawnHealth:100,seeState:150,seeSound:"sfx_None",reactionTime:0,attackSound:"sfx_None",painState:156,painChance:255,painSound:"sfx_plpain",meleeState:0,missileState:154,deathState:158,xdeathState:165,deathSound:"sfx_pldeth",speed:0,radius:1048576,height:3670016,mass:100,damage:0,activeSound:"sfx_None",flags:33557510,raiseState:0},{doomedNum:3004,spawnState:174,spawnHealth:20,seeState:176,seeSound:"sfx_posit1",reactionTime:8,attackSound:"sfx_pistol",painState:187,painChance:200,painSound:"sfx_popain",meleeState:0,missileState:184,deathState:189,xdeathState:194,deathSound:"sfx_podth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:203},{doomedNum:9,spawnState:207,spawnHealth:30,seeState:209,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:220,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:217,deathState:222,xdeathState:227,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:236},{doomedNum:64,spawnState:241,spawnHealth:700,seeState:243,seeSound:"sfx_vilsit",reactionTime:8,attackSound:"0",painState:269,painChance:10,painSound:"sfx_vipain",meleeState:0,missileState:255,deathState:271,xdeathState:0,deathSound:"sfx_vildth",speed:15,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_vilact",flags:4194310,raiseState:0},{doomedNum:-1,spawnState:281,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:66,spawnState:321,spawnHealth:300,seeState:323,seeSound:"sfx_skesit",reactionTime:8,attackSound:"0",painState:343,painChance:100,painSound:"sfx_popain",meleeState:335,missileState:339,deathState:345,xdeathState:0,deathSound:"sfx_skedth",speed:10,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_skeact",flags:4194310,raiseState:351},{doomedNum:-1,spawnState:316,spawnHealth:1e3,seeState:0,seeSound:"sfx_skeatk",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:318,xdeathState:0,deathSound:"sfx_barexp",speed:655360,radius:720896,height:524288,mass:100,damage:10,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:311,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:67,spawnState:362,spawnHealth:600,seeState:364,seeSound:"sfx_mansit",reactionTime:8,attackSound:"0",painState:386,painChance:80,painSound:"sfx_mnpain",meleeState:0,missileState:376,deathState:388,xdeathState:0,deathSound:"sfx_mandth",speed:8,radius:3145728,height:4194304,mass:1e3,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:398},{doomedNum:-1,spawnState:357,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:359,xdeathState:0,deathSound:"sfx_firxpl",speed:1310720,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:65,spawnState:406,spawnHealth:70,seeState:408,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:420,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:416,deathState:422,xdeathState:429,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:435},{doomedNum:3001,spawnState:442,spawnHealth:60,seeState:444,seeSound:"sfx_bgsit1",reactionTime:8,attackSound:"0",painState:455,painChance:200,painSound:"sfx_popain",meleeState:452,missileState:452,deathState:457,xdeathState:462,deathSound:"sfx_bgdth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_bgact",flags:4194310,raiseState:470},{doomedNum:3002,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:496},{doomedNum:58,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4456454,raiseState:496},{doomedNum:3005,spawnState:502,spawnHealth:400,seeState:503,seeSound:"sfx_cacsit",reactionTime:8,attackSound:"0",painState:507,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:504,deathState:510,xdeathState:0,deathSound:"sfx_cacdth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:516},{doomedNum:3003,spawnState:527,spawnHealth:1e3,seeState:529,seeSound:"sfx_brssit",reactionTime:8,attackSound:"0",painState:540,painChance:50,painSound:"sfx_dmpain",meleeState:537,missileState:537,deathState:542,xdeathState:0,deathSound:"sfx_brsdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:549},{doomedNum:-1,spawnState:522,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:524,xdeathState:0,deathSound:"sfx_firxpl",speed:983040,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:69,spawnState:556,spawnHealth:500,seeState:558,seeSound:"sfx_kntsit",reactionTime:8,attackSound:"0",painState:569,painChance:50,painSound:"sfx_dmpain",meleeState:566,missileState:566,deathState:571,xdeathState:0,deathSound:"sfx_kntdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:578},{doomedNum:3006,spawnState:585,spawnHealth:100,seeState:587,seeSound:"0",reactionTime:8,attackSound:"sfx_sklatk",painState:593,painChance:256,painSound:"sfx_dmpain",meleeState:0,missileState:589,deathState:595,xdeathState:0,deathSound:"sfx_firxpl",speed:8,radius:1048576,height:3670016,mass:50,damage:3,activeSound:"sfx_dmact",flags:16902,raiseState:0},{doomedNum:7,spawnState:601,spawnHealth:3e3,seeState:603,seeSound:"sfx_spisit",reactionTime:8,attackSound:"sfx_shotgn",painState:619,painChance:40,painSound:"sfx_dmpain",meleeState:0,missileState:615,deathState:621,xdeathState:0,deathSound:"sfx_spidth",speed:12,radius:8388608,height:6553600,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:68,spawnState:632,spawnHealth:500,seeState:634,seeSound:"sfx_bspsit",reactionTime:8,attackSound:"0",painState:651,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:647,deathState:653,xdeathState:0,deathSound:"sfx_bspdth",speed:12,radius:4194304,height:4194304,mass:600,damage:0,activeSound:"sfx_bspact",flags:4194310,raiseState:660},{doomedNum:16,spawnState:674,spawnHealth:4e3,seeState:676,seeSound:"sfx_cybsit",reactionTime:8,attackSound:"0",painState:690,painChance:20,painSound:"sfx_dmpain",meleeState:0,missileState:684,deathState:691,xdeathState:0,deathSound:"sfx_cybdth",speed:16,radius:2621440,height:7208960,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:71,spawnState:701,spawnHealth:400,seeState:702,seeSound:"sfx_pesit",reactionTime:8,attackSound:"0",painState:712,painChance:128,painSound:"sfx_pepain",meleeState:0,missileState:708,deathState:714,xdeathState:0,deathSound:"sfx_pedth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:720},{doomedNum:84,spawnState:726,spawnHealth:50,seeState:728,seeSound:"sfx_sssit",reactionTime:8,attackSound:"0",painState:742,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:736,deathState:744,xdeathState:749,deathSound:"sfx_ssdth",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:758},{doomedNum:72,spawnState:763,spawnHealth:100,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:776,painChance:256,painSound:"sfx_keenpn",meleeState:0,missileState:0,deathState:764,xdeathState:0,deathSound:"sfx_keendt",speed:0,radius:1048576,height:4718592,mass:1e7,damage:0,activeSound:"sfx_None",flags:4195078,raiseState:0},{doomedNum:88,spawnState:778,spawnHealth:250,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:779,painChance:255,painSound:"sfx_bospn",meleeState:0,missileState:0,deathState:780,xdeathState:0,deathSound:"sfx_bosdth",speed:0,radius:1048576,height:1048576,mass:1e7,damage:0,activeSound:"sfx_None",flags:6,raiseState:0},{doomedNum:89,spawnState:784,spawnHealth:1e3,seeState:785,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:87,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:787,spawnHealth:1e3,seeState:0,seeSound:"sfx_bospit",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:2097152,mass:100,damage:3,activeSound:"sfx_None",flags:71184,raiseState:0},{doomedNum:-1,spawnState:791,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2035,spawnState:806,spawnHealth:20,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:808,xdeathState:0,deathSound:"sfx_barexp",speed:0,radius:655360,height:2752512,mass:100,damage:0,activeSound:"sfx_None",flags:524294,raiseState:0},{doomedNum:-1,spawnState:97,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:99,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:3,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:102,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:104,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:114,spawnHealth:1e3,seeState:0,seeSound:"sfx_rlaunc",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:127,xdeathState:0,deathSound:"sfx_barexp",speed:1310720,radius:720896,height:524288,mass:100,damage:20,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:107,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:109,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:115,spawnHealth:1e3,seeState:0,seeSound:"0",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:117,xdeathState:0,deathSound:"sfx_rxplod",speed:1638400,radius:851968,height:524288,mass:100,damage:100,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:667,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:669,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:93,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:90,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:-1,spawnState:130,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:142,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:14,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:123,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2018,spawnState:802,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2019,spawnState:804,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2014,spawnState:816,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2015,spawnState:822,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:5,spawnState:828,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:13,spawnState:830,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:6,spawnState:832,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:39,spawnState:838,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:38,spawnState:836,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:40,spawnState:834,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:2011,spawnState:840,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2012,spawnState:841,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2013,spawnState:842,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2022,spawnState:848,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2023,spawnState:852,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2024,spawnState:853,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2025,spawnState:861,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2026,spawnState:862,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2045,spawnState:868,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:83,spawnState:857,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2007,spawnState:870,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2048,spawnState:871,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2010,spawnState:872,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2046,spawnState:873,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2047,spawnState:874,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:17,spawnState:875,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2008,spawnState:876,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2049,spawnState:877,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:8,spawnState:878,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2006,spawnState:879,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2002,spawnState:880,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2005,spawnState:881,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2003,spawnState:882,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2004,spawnState:883,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2001,spawnState:884,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:82,spawnState:885,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:85,spawnState:959,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:86,spawnState:963,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:2028,spawnState:886,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:30,spawnState:907,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:31,spawnState:908,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:32,spawnState:909,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:33,spawnState:910,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:37,spawnState:913,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:36,spawnState:924,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:41,spawnState:917,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:42,spawnState:921,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:43,spawnState:914,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:44,spawnState:926,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:45,spawnState:930,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:46,spawnState:934,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:55,spawnState:938,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:56,spawnState:942,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:57,spawnState:946,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:47,spawnState:906,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:48,spawnState:916,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:34,spawnState:911,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:35,spawnState:912,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:49,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:50,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:51,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:52,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:53,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:59,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:60,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:61,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:62,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:63,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:22,spawnState:515,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:15,spawnState:164,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:18,spawnState:193,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:21,spawnState:495,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:23,spawnState:600,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:20,spawnState:461,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:19,spawnState:226,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:10,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:12,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:28,spawnState:894,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:24,spawnState:895,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:27,spawnState:896,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:29,spawnState:897,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:25,spawnState:899,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:26,spawnState:900,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:54,spawnState:915,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:2097152,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:70,spawnState:813,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:73,spawnState:950,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:74,spawnState:951,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:75,spawnState:952,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:76,spawnState:953,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:77,spawnState:954,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:78,spawnState:955,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:79,spawnState:956,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:80,spawnState:957,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:81,spawnState:958,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0}],_l=new Map(De.map((e,t)=>[e.doomedNum,t]).filter(([e])=>e>=0)),it={S_NULL:0,S_LIGHTDONE:1,S_PUNCH:2,S_PUNCHDOWN:3,S_PUNCHUP:4,S_PUNCH1:5,S_PUNCH2:6,S_PUNCH3:7,S_PUNCH4:8,S_PUNCH5:9,S_PISTOL:10,S_PISTOLDOWN:11,S_PISTOLUP:12,S_PISTOL1:13,S_PISTOL2:14,S_PISTOL3:15,S_PISTOL4:16,S_PISTOLFLASH:17,S_SGUN:18,S_SGUNDOWN:19,S_SGUNUP:20,S_SGUN1:21,S_SGUN2:22,S_SGUN3:23,S_SGUN4:24,S_SGUN5:25,S_SGUN6:26,S_SGUN7:27,S_SGUN8:28,S_SGUN9:29,S_SGUNFLASH1:30,S_SGUNFLASH2:31,S_DSGUN:32,S_DSGUNDOWN:33,S_DSGUNUP:34,S_DSGUN1:35,S_DSGUN2:36,S_DSGUN3:37,S_DSGUN4:38,S_DSGUN5:39,S_DSGUN6:40,S_DSGUN7:41,S_DSGUN8:42,S_DSGUN9:43,S_DSGUN10:44,S_DSNR1:45,S_DSNR2:46,S_DSGUNFLASH1:47,S_DSGUNFLASH2:48,S_CHAIN:49,S_CHAINDOWN:50,S_CHAINUP:51,S_CHAIN1:52,S_CHAIN2:53,S_CHAIN3:54,S_CHAINFLASH1:55,S_CHAINFLASH2:56,S_MISSILE:57,S_MISSILEDOWN:58,S_MISSILEUP:59,S_MISSILE1:60,S_MISSILE2:61,S_MISSILE3:62,S_MISSILEFLASH1:63,S_MISSILEFLASH2:64,S_MISSILEFLASH3:65,S_MISSILEFLASH4:66,S_SAW:67,S_SAWB:68,S_SAWDOWN:69,S_SAWUP:70,S_SAW1:71,S_SAW2:72,S_SAW3:73,S_PLASMA:74,S_PLASMADOWN:75,S_PLASMAUP:76,S_PLASMA1:77,S_PLASMA2:78,S_PLASMAFLASH1:79,S_PLASMAFLASH2:80,S_BFG:81,S_BFGDOWN:82,S_BFGUP:83,S_BFG1:84,S_BFG2:85,S_BFG3:86,S_BFG4:87,S_BFGFLASH1:88,S_BFGFLASH2:89,S_BLOOD1:90,S_BLOOD2:91,S_BLOOD3:92,S_PUFF1:93,S_PUFF2:94,S_PUFF3:95,S_PUFF4:96,S_TBALL1:97,S_TBALL2:98,S_TBALLX1:99,S_TBALLX2:100,S_TBALLX3:101,S_RBALL1:102,S_RBALL2:103,S_RBALLX1:104,S_RBALLX2:105,S_RBALLX3:106,S_PLASBALL:107,S_PLASBALL2:108,S_PLASEXP:109,S_PLASEXP2:110,S_PLASEXP3:111,S_PLASEXP4:112,S_PLASEXP5:113,S_ROCKET:114,S_BFGSHOT:115,S_BFGSHOT2:116,S_BFGLAND:117,S_BFGLAND2:118,S_BFGLAND3:119,S_BFGLAND4:120,S_BFGLAND5:121,S_BFGLAND6:122,S_BFGEXP:123,S_BFGEXP2:124,S_BFGEXP3:125,S_BFGEXP4:126,S_EXPLODE1:127,S_EXPLODE2:128,S_EXPLODE3:129,S_TFOG:130,S_TFOG01:131,S_TFOG02:132,S_TFOG2:133,S_TFOG3:134,S_TFOG4:135,S_TFOG5:136,S_TFOG6:137,S_TFOG7:138,S_TFOG8:139,S_TFOG9:140,S_TFOG10:141,S_IFOG:142,S_IFOG01:143,S_IFOG02:144,S_IFOG2:145,S_IFOG3:146,S_IFOG4:147,S_IFOG5:148,S_PLAY:149,S_PLAY_RUN1:150,S_PLAY_RUN2:151,S_PLAY_RUN3:152,S_PLAY_RUN4:153,S_PLAY_ATK1:154,S_PLAY_ATK2:155,S_PLAY_PAIN:156,S_PLAY_PAIN2:157,S_PLAY_DIE1:158,S_PLAY_DIE2:159,S_PLAY_DIE3:160,S_PLAY_DIE4:161,S_PLAY_DIE5:162,S_PLAY_DIE6:163,S_PLAY_DIE7:164,S_PLAY_XDIE1:165,S_PLAY_XDIE2:166,S_PLAY_XDIE3:167,S_PLAY_XDIE4:168,S_PLAY_XDIE5:169,S_PLAY_XDIE6:170,S_PLAY_XDIE7:171,S_PLAY_XDIE8:172,S_PLAY_XDIE9:173,S_POSS_STND:174,S_POSS_STND2:175,S_POSS_RUN1:176,S_POSS_RUN2:177,S_POSS_RUN3:178,S_POSS_RUN4:179,S_POSS_RUN5:180,S_POSS_RUN6:181,S_POSS_RUN7:182,S_POSS_RUN8:183,S_POSS_ATK1:184,S_POSS_ATK2:185,S_POSS_ATK3:186,S_POSS_PAIN:187,S_POSS_PAIN2:188,S_POSS_DIE1:189,S_POSS_DIE2:190,S_POSS_DIE3:191,S_POSS_DIE4:192,S_POSS_DIE5:193,S_POSS_XDIE1:194,S_POSS_XDIE2:195,S_POSS_XDIE3:196,S_POSS_XDIE4:197,S_POSS_XDIE5:198,S_POSS_XDIE6:199,S_POSS_XDIE7:200,S_POSS_XDIE8:201,S_POSS_XDIE9:202,S_POSS_RAISE1:203,S_POSS_RAISE2:204,S_POSS_RAISE3:205,S_POSS_RAISE4:206,S_SPOS_STND:207,S_SPOS_STND2:208,S_SPOS_RUN1:209,S_SPOS_RUN2:210,S_SPOS_RUN3:211,S_SPOS_RUN4:212,S_SPOS_RUN5:213,S_SPOS_RUN6:214,S_SPOS_RUN7:215,S_SPOS_RUN8:216,S_SPOS_ATK1:217,S_SPOS_ATK2:218,S_SPOS_ATK3:219,S_SPOS_PAIN:220,S_SPOS_PAIN2:221,S_SPOS_DIE1:222,S_SPOS_DIE2:223,S_SPOS_DIE3:224,S_SPOS_DIE4:225,S_SPOS_DIE5:226,S_SPOS_XDIE1:227,S_SPOS_XDIE2:228,S_SPOS_XDIE3:229,S_SPOS_XDIE4:230,S_SPOS_XDIE5:231,S_SPOS_XDIE6:232,S_SPOS_XDIE7:233,S_SPOS_XDIE8:234,S_SPOS_XDIE9:235,S_SPOS_RAISE1:236,S_SPOS_RAISE2:237,S_SPOS_RAISE3:238,S_SPOS_RAISE4:239,S_SPOS_RAISE5:240,S_VILE_STND:241,S_VILE_STND2:242,S_VILE_RUN1:243,S_VILE_RUN2:244,S_VILE_RUN3:245,S_VILE_RUN4:246,S_VILE_RUN5:247,S_VILE_RUN6:248,S_VILE_RUN7:249,S_VILE_RUN8:250,S_VILE_RUN9:251,S_VILE_RUN10:252,S_VILE_RUN11:253,S_VILE_RUN12:254,S_VILE_ATK1:255,S_VILE_ATK2:256,S_VILE_ATK3:257,S_VILE_ATK4:258,S_VILE_ATK5:259,S_VILE_ATK6:260,S_VILE_ATK7:261,S_VILE_ATK8:262,S_VILE_ATK9:263,S_VILE_ATK10:264,S_VILE_ATK11:265,S_VILE_HEAL1:266,S_VILE_HEAL2:267,S_VILE_HEAL3:268,S_VILE_PAIN:269,S_VILE_PAIN2:270,S_VILE_DIE1:271,S_VILE_DIE2:272,S_VILE_DIE3:273,S_VILE_DIE4:274,S_VILE_DIE5:275,S_VILE_DIE6:276,S_VILE_DIE7:277,S_VILE_DIE8:278,S_VILE_DIE9:279,S_VILE_DIE10:280,S_FIRE1:281,S_FIRE2:282,S_FIRE3:283,S_FIRE4:284,S_FIRE5:285,S_FIRE6:286,S_FIRE7:287,S_FIRE8:288,S_FIRE9:289,S_FIRE10:290,S_FIRE11:291,S_FIRE12:292,S_FIRE13:293,S_FIRE14:294,S_FIRE15:295,S_FIRE16:296,S_FIRE17:297,S_FIRE18:298,S_FIRE19:299,S_FIRE20:300,S_FIRE21:301,S_FIRE22:302,S_FIRE23:303,S_FIRE24:304,S_FIRE25:305,S_FIRE26:306,S_FIRE27:307,S_FIRE28:308,S_FIRE29:309,S_FIRE30:310,S_SMOKE1:311,S_SMOKE2:312,S_SMOKE3:313,S_SMOKE4:314,S_SMOKE5:315,S_TRACER:316,S_TRACER2:317,S_TRACEEXP1:318,S_TRACEEXP2:319,S_TRACEEXP3:320,S_SKEL_STND:321,S_SKEL_STND2:322,S_SKEL_RUN1:323,S_SKEL_RUN2:324,S_SKEL_RUN3:325,S_SKEL_RUN4:326,S_SKEL_RUN5:327,S_SKEL_RUN6:328,S_SKEL_RUN7:329,S_SKEL_RUN8:330,S_SKEL_RUN9:331,S_SKEL_RUN10:332,S_SKEL_RUN11:333,S_SKEL_RUN12:334,S_SKEL_FIST1:335,S_SKEL_FIST2:336,S_SKEL_FIST3:337,S_SKEL_FIST4:338,S_SKEL_MISS1:339,S_SKEL_MISS2:340,S_SKEL_MISS3:341,S_SKEL_MISS4:342,S_SKEL_PAIN:343,S_SKEL_PAIN2:344,S_SKEL_DIE1:345,S_SKEL_DIE2:346,S_SKEL_DIE3:347,S_SKEL_DIE4:348,S_SKEL_DIE5:349,S_SKEL_DIE6:350,S_SKEL_RAISE1:351,S_SKEL_RAISE2:352,S_SKEL_RAISE3:353,S_SKEL_RAISE4:354,S_SKEL_RAISE5:355,S_SKEL_RAISE6:356,S_FATSHOT1:357,S_FATSHOT2:358,S_FATSHOTX1:359,S_FATSHOTX2:360,S_FATSHOTX3:361,S_FATT_STND:362,S_FATT_STND2:363,S_FATT_RUN1:364,S_FATT_RUN2:365,S_FATT_RUN3:366,S_FATT_RUN4:367,S_FATT_RUN5:368,S_FATT_RUN6:369,S_FATT_RUN7:370,S_FATT_RUN8:371,S_FATT_RUN9:372,S_FATT_RUN10:373,S_FATT_RUN11:374,S_FATT_RUN12:375,S_FATT_ATK1:376,S_FATT_ATK2:377,S_FATT_ATK3:378,S_FATT_ATK4:379,S_FATT_ATK5:380,S_FATT_ATK6:381,S_FATT_ATK7:382,S_FATT_ATK8:383,S_FATT_ATK9:384,S_FATT_ATK10:385,S_FATT_PAIN:386,S_FATT_PAIN2:387,S_FATT_DIE1:388,S_FATT_DIE2:389,S_FATT_DIE3:390,S_FATT_DIE4:391,S_FATT_DIE5:392,S_FATT_DIE6:393,S_FATT_DIE7:394,S_FATT_DIE8:395,S_FATT_DIE9:396,S_FATT_DIE10:397,S_FATT_RAISE1:398,S_FATT_RAISE2:399,S_FATT_RAISE3:400,S_FATT_RAISE4:401,S_FATT_RAISE5:402,S_FATT_RAISE6:403,S_FATT_RAISE7:404,S_FATT_RAISE8:405,S_CPOS_STND:406,S_CPOS_STND2:407,S_CPOS_RUN1:408,S_CPOS_RUN2:409,S_CPOS_RUN3:410,S_CPOS_RUN4:411,S_CPOS_RUN5:412,S_CPOS_RUN6:413,S_CPOS_RUN7:414,S_CPOS_RUN8:415,S_CPOS_ATK1:416,S_CPOS_ATK2:417,S_CPOS_ATK3:418,S_CPOS_ATK4:419,S_CPOS_PAIN:420,S_CPOS_PAIN2:421,S_CPOS_DIE1:422,S_CPOS_DIE2:423,S_CPOS_DIE3:424,S_CPOS_DIE4:425,S_CPOS_DIE5:426,S_CPOS_DIE6:427,S_CPOS_DIE7:428,S_CPOS_XDIE1:429,S_CPOS_XDIE2:430,S_CPOS_XDIE3:431,S_CPOS_XDIE4:432,S_CPOS_XDIE5:433,S_CPOS_XDIE6:434,S_CPOS_RAISE1:435,S_CPOS_RAISE2:436,S_CPOS_RAISE3:437,S_CPOS_RAISE4:438,S_CPOS_RAISE5:439,S_CPOS_RAISE6:440,S_CPOS_RAISE7:441,S_TROO_STND:442,S_TROO_STND2:443,S_TROO_RUN1:444,S_TROO_RUN2:445,S_TROO_RUN3:446,S_TROO_RUN4:447,S_TROO_RUN5:448,S_TROO_RUN6:449,S_TROO_RUN7:450,S_TROO_RUN8:451,S_TROO_ATK1:452,S_TROO_ATK2:453,S_TROO_ATK3:454,S_TROO_PAIN:455,S_TROO_PAIN2:456,S_TROO_DIE1:457,S_TROO_DIE2:458,S_TROO_DIE3:459,S_TROO_DIE4:460,S_TROO_DIE5:461,S_TROO_XDIE1:462,S_TROO_XDIE2:463,S_TROO_XDIE3:464,S_TROO_XDIE4:465,S_TROO_XDIE5:466,S_TROO_XDIE6:467,S_TROO_XDIE7:468,S_TROO_XDIE8:469,S_TROO_RAISE1:470,S_TROO_RAISE2:471,S_TROO_RAISE3:472,S_TROO_RAISE4:473,S_TROO_RAISE5:474,S_SARG_STND:475,S_SARG_STND2:476,S_SARG_RUN1:477,S_SARG_RUN2:478,S_SARG_RUN3:479,S_SARG_RUN4:480,S_SARG_RUN5:481,S_SARG_RUN6:482,S_SARG_RUN7:483,S_SARG_RUN8:484,S_SARG_ATK1:485,S_SARG_ATK2:486,S_SARG_ATK3:487,S_SARG_PAIN:488,S_SARG_PAIN2:489,S_SARG_DIE1:490,S_SARG_DIE2:491,S_SARG_DIE3:492,S_SARG_DIE4:493,S_SARG_DIE5:494,S_SARG_DIE6:495,S_SARG_RAISE1:496,S_SARG_RAISE2:497,S_SARG_RAISE3:498,S_SARG_RAISE4:499,S_SARG_RAISE5:500,S_SARG_RAISE6:501,S_HEAD_STND:502,S_HEAD_RUN1:503,S_HEAD_ATK1:504,S_HEAD_ATK2:505,S_HEAD_ATK3:506,S_HEAD_PAIN:507,S_HEAD_PAIN2:508,S_HEAD_PAIN3:509,S_HEAD_DIE1:510,S_HEAD_DIE2:511,S_HEAD_DIE3:512,S_HEAD_DIE4:513,S_HEAD_DIE5:514,S_HEAD_DIE6:515,S_HEAD_RAISE1:516,S_HEAD_RAISE2:517,S_HEAD_RAISE3:518,S_HEAD_RAISE4:519,S_HEAD_RAISE5:520,S_HEAD_RAISE6:521,S_BRBALL1:522,S_BRBALL2:523,S_BRBALLX1:524,S_BRBALLX2:525,S_BRBALLX3:526,S_BOSS_STND:527,S_BOSS_STND2:528,S_BOSS_RUN1:529,S_BOSS_RUN2:530,S_BOSS_RUN3:531,S_BOSS_RUN4:532,S_BOSS_RUN5:533,S_BOSS_RUN6:534,S_BOSS_RUN7:535,S_BOSS_RUN8:536,S_BOSS_ATK1:537,S_BOSS_ATK2:538,S_BOSS_ATK3:539,S_BOSS_PAIN:540,S_BOSS_PAIN2:541,S_BOSS_DIE1:542,S_BOSS_DIE2:543,S_BOSS_DIE3:544,S_BOSS_DIE4:545,S_BOSS_DIE5:546,S_BOSS_DIE6:547,S_BOSS_DIE7:548,S_BOSS_RAISE1:549,S_BOSS_RAISE2:550,S_BOSS_RAISE3:551,S_BOSS_RAISE4:552,S_BOSS_RAISE5:553,S_BOSS_RAISE6:554,S_BOSS_RAISE7:555,S_BOS2_STND:556,S_BOS2_STND2:557,S_BOS2_RUN1:558,S_BOS2_RUN2:559,S_BOS2_RUN3:560,S_BOS2_RUN4:561,S_BOS2_RUN5:562,S_BOS2_RUN6:563,S_BOS2_RUN7:564,S_BOS2_RUN8:565,S_BOS2_ATK1:566,S_BOS2_ATK2:567,S_BOS2_ATK3:568,S_BOS2_PAIN:569,S_BOS2_PAIN2:570,S_BOS2_DIE1:571,S_BOS2_DIE2:572,S_BOS2_DIE3:573,S_BOS2_DIE4:574,S_BOS2_DIE5:575,S_BOS2_DIE6:576,S_BOS2_DIE7:577,S_BOS2_RAISE1:578,S_BOS2_RAISE2:579,S_BOS2_RAISE3:580,S_BOS2_RAISE4:581,S_BOS2_RAISE5:582,S_BOS2_RAISE6:583,S_BOS2_RAISE7:584,S_SKULL_STND:585,S_SKULL_STND2:586,S_SKULL_RUN1:587,S_SKULL_RUN2:588,S_SKULL_ATK1:589,S_SKULL_ATK2:590,S_SKULL_ATK3:591,S_SKULL_ATK4:592,S_SKULL_PAIN:593,S_SKULL_PAIN2:594,S_SKULL_DIE1:595,S_SKULL_DIE2:596,S_SKULL_DIE3:597,S_SKULL_DIE4:598,S_SKULL_DIE5:599,S_SKULL_DIE6:600,S_SPID_STND:601,S_SPID_STND2:602,S_SPID_RUN1:603,S_SPID_RUN2:604,S_SPID_RUN3:605,S_SPID_RUN4:606,S_SPID_RUN5:607,S_SPID_RUN6:608,S_SPID_RUN7:609,S_SPID_RUN8:610,S_SPID_RUN9:611,S_SPID_RUN10:612,S_SPID_RUN11:613,S_SPID_RUN12:614,S_SPID_ATK1:615,S_SPID_ATK2:616,S_SPID_ATK3:617,S_SPID_ATK4:618,S_SPID_PAIN:619,S_SPID_PAIN2:620,S_SPID_DIE1:621,S_SPID_DIE2:622,S_SPID_DIE3:623,S_SPID_DIE4:624,S_SPID_DIE5:625,S_SPID_DIE6:626,S_SPID_DIE7:627,S_SPID_DIE8:628,S_SPID_DIE9:629,S_SPID_DIE10:630,S_SPID_DIE11:631,S_BSPI_STND:632,S_BSPI_STND2:633,S_BSPI_SIGHT:634,S_BSPI_RUN1:635,S_BSPI_RUN2:636,S_BSPI_RUN3:637,S_BSPI_RUN4:638,S_BSPI_RUN5:639,S_BSPI_RUN6:640,S_BSPI_RUN7:641,S_BSPI_RUN8:642,S_BSPI_RUN9:643,S_BSPI_RUN10:644,S_BSPI_RUN11:645,S_BSPI_RUN12:646,S_BSPI_ATK1:647,S_BSPI_ATK2:648,S_BSPI_ATK3:649,S_BSPI_ATK4:650,S_BSPI_PAIN:651,S_BSPI_PAIN2:652,S_BSPI_DIE1:653,S_BSPI_DIE2:654,S_BSPI_DIE3:655,S_BSPI_DIE4:656,S_BSPI_DIE5:657,S_BSPI_DIE6:658,S_BSPI_DIE7:659,S_BSPI_RAISE1:660,S_BSPI_RAISE2:661,S_BSPI_RAISE3:662,S_BSPI_RAISE4:663,S_BSPI_RAISE5:664,S_BSPI_RAISE6:665,S_BSPI_RAISE7:666,S_ARACH_PLAZ:667,S_ARACH_PLAZ2:668,S_ARACH_PLEX:669,S_ARACH_PLEX2:670,S_ARACH_PLEX3:671,S_ARACH_PLEX4:672,S_ARACH_PLEX5:673,S_CYBER_STND:674,S_CYBER_STND2:675,S_CYBER_RUN1:676,S_CYBER_RUN2:677,S_CYBER_RUN3:678,S_CYBER_RUN4:679,S_CYBER_RUN5:680,S_CYBER_RUN6:681,S_CYBER_RUN7:682,S_CYBER_RUN8:683,S_CYBER_ATK1:684,S_CYBER_ATK2:685,S_CYBER_ATK3:686,S_CYBER_ATK4:687,S_CYBER_ATK5:688,S_CYBER_ATK6:689,S_CYBER_PAIN:690,S_CYBER_DIE1:691,S_CYBER_DIE2:692,S_CYBER_DIE3:693,S_CYBER_DIE4:694,S_CYBER_DIE5:695,S_CYBER_DIE6:696,S_CYBER_DIE7:697,S_CYBER_DIE8:698,S_CYBER_DIE9:699,S_CYBER_DIE10:700,S_PAIN_STND:701,S_PAIN_RUN1:702,S_PAIN_RUN2:703,S_PAIN_RUN3:704,S_PAIN_RUN4:705,S_PAIN_RUN5:706,S_PAIN_RUN6:707,S_PAIN_ATK1:708,S_PAIN_ATK2:709,S_PAIN_ATK3:710,S_PAIN_ATK4:711,S_PAIN_PAIN:712,S_PAIN_PAIN2:713,S_PAIN_DIE1:714,S_PAIN_DIE2:715,S_PAIN_DIE3:716,S_PAIN_DIE4:717,S_PAIN_DIE5:718,S_PAIN_DIE6:719,S_PAIN_RAISE1:720,S_PAIN_RAISE2:721,S_PAIN_RAISE3:722,S_PAIN_RAISE4:723,S_PAIN_RAISE5:724,S_PAIN_RAISE6:725,S_SSWV_STND:726,S_SSWV_STND2:727,S_SSWV_RUN1:728,S_SSWV_RUN2:729,S_SSWV_RUN3:730,S_SSWV_RUN4:731,S_SSWV_RUN5:732,S_SSWV_RUN6:733,S_SSWV_RUN7:734,S_SSWV_RUN8:735,S_SSWV_ATK1:736,S_SSWV_ATK2:737,S_SSWV_ATK3:738,S_SSWV_ATK4:739,S_SSWV_ATK5:740,S_SSWV_ATK6:741,S_SSWV_PAIN:742,S_SSWV_PAIN2:743,S_SSWV_DIE1:744,S_SSWV_DIE2:745,S_SSWV_DIE3:746,S_SSWV_DIE4:747,S_SSWV_DIE5:748,S_SSWV_XDIE1:749,S_SSWV_XDIE2:750,S_SSWV_XDIE3:751,S_SSWV_XDIE4:752,S_SSWV_XDIE5:753,S_SSWV_XDIE6:754,S_SSWV_XDIE7:755,S_SSWV_XDIE8:756,S_SSWV_XDIE9:757,S_SSWV_RAISE1:758,S_SSWV_RAISE2:759,S_SSWV_RAISE3:760,S_SSWV_RAISE4:761,S_SSWV_RAISE5:762,S_KEENSTND:763,S_COMMKEEN:764,S_COMMKEEN2:765,S_COMMKEEN3:766,S_COMMKEEN4:767,S_COMMKEEN5:768,S_COMMKEEN6:769,S_COMMKEEN7:770,S_COMMKEEN8:771,S_COMMKEEN9:772,S_COMMKEEN10:773,S_COMMKEEN11:774,S_COMMKEEN12:775,S_KEENPAIN:776,S_KEENPAIN2:777,S_BRAIN:778,S_BRAIN_PAIN:779,S_BRAIN_DIE1:780,S_BRAIN_DIE2:781,S_BRAIN_DIE3:782,S_BRAIN_DIE4:783,S_BRAINEYE:784,S_BRAINEYESEE:785,S_BRAINEYE1:786,S_SPAWN1:787,S_SPAWN2:788,S_SPAWN3:789,S_SPAWN4:790,S_SPAWNFIRE1:791,S_SPAWNFIRE2:792,S_SPAWNFIRE3:793,S_SPAWNFIRE4:794,S_SPAWNFIRE5:795,S_SPAWNFIRE6:796,S_SPAWNFIRE7:797,S_SPAWNFIRE8:798,S_BRAINEXPLODE1:799,S_BRAINEXPLODE2:800,S_BRAINEXPLODE3:801,S_ARM1:802,S_ARM1A:803,S_ARM2:804,S_ARM2A:805,S_BAR1:806,S_BAR2:807,S_BEXP:808,S_BEXP2:809,S_BEXP3:810,S_BEXP4:811,S_BEXP5:812,S_BBAR1:813,S_BBAR2:814,S_BBAR3:815,S_BON1:816,S_BON1A:817,S_BON1B:818,S_BON1C:819,S_BON1D:820,S_BON1E:821,S_BON2:822,S_BON2A:823,S_BON2B:824,S_BON2C:825,S_BON2D:826,S_BON2E:827,S_BKEY:828,S_BKEY2:829,S_RKEY:830,S_RKEY2:831,S_YKEY:832,S_YKEY2:833,S_BSKULL:834,S_BSKULL2:835,S_RSKULL:836,S_RSKULL2:837,S_YSKULL:838,S_YSKULL2:839,S_STIM:840,S_MEDI:841,S_SOUL:842,S_SOUL2:843,S_SOUL3:844,S_SOUL4:845,S_SOUL5:846,S_SOUL6:847,S_PINV:848,S_PINV2:849,S_PINV3:850,S_PINV4:851,S_PSTR:852,S_PINS:853,S_PINS2:854,S_PINS3:855,S_PINS4:856,S_MEGA:857,S_MEGA2:858,S_MEGA3:859,S_MEGA4:860,S_SUIT:861,S_PMAP:862,S_PMAP2:863,S_PMAP3:864,S_PMAP4:865,S_PMAP5:866,S_PMAP6:867,S_PVIS:868,S_PVIS2:869,S_CLIP:870,S_AMMO:871,S_ROCK:872,S_BROK:873,S_CELL:874,S_CELP:875,S_SHEL:876,S_SBOX:877,S_BPAK:878,S_BFUG:879,S_MGUN:880,S_CSAW:881,S_LAUN:882,S_PLAS:883,S_SHOT:884,S_SHOT2:885,S_COLU:886,S_STALAG:887,S_BLOODYTWITCH:888,S_BLOODYTWITCH2:889,S_BLOODYTWITCH3:890,S_BLOODYTWITCH4:891,S_DEADTORSO:892,S_DEADBOTTOM:893,S_HEADSONSTICK:894,S_GIBS:895,S_HEADONASTICK:896,S_HEADCANDLES:897,S_HEADCANDLES2:898,S_DEADSTICK:899,S_LIVESTICK:900,S_LIVESTICK2:901,S_MEAT2:902,S_MEAT3:903,S_MEAT4:904,S_MEAT5:905,S_STALAGTITE:906,S_TALLGRNCOL:907,S_SHRTGRNCOL:908,S_TALLREDCOL:909,S_SHRTREDCOL:910,S_CANDLESTIK:911,S_CANDELABRA:912,S_SKULLCOL:913,S_TORCHTREE:914,S_BIGTREE:915,S_TECHPILLAR:916,S_EVILEYE:917,S_EVILEYE2:918,S_EVILEYE3:919,S_EVILEYE4:920,S_FLOATSKULL:921,S_FLOATSKULL2:922,S_FLOATSKULL3:923,S_HEARTCOL:924,S_HEARTCOL2:925,S_BLUETORCH:926,S_BLUETORCH2:927,S_BLUETORCH3:928,S_BLUETORCH4:929,S_GREENTORCH:930,S_GREENTORCH2:931,S_GREENTORCH3:932,S_GREENTORCH4:933,S_REDTORCH:934,S_REDTORCH2:935,S_REDTORCH3:936,S_REDTORCH4:937,S_BTORCHSHRT:938,S_BTORCHSHRT2:939,S_BTORCHSHRT3:940,S_BTORCHSHRT4:941,S_GTORCHSHRT:942,S_GTORCHSHRT2:943,S_GTORCHSHRT3:944,S_GTORCHSHRT4:945,S_RTORCHSHRT:946,S_RTORCHSHRT2:947,S_RTORCHSHRT3:948,S_RTORCHSHRT4:949,S_HANGNOGUTS:950,S_HANGBNOBRAIN:951,S_HANGTLOOKDN:952,S_HANGTSKULL:953,S_HANGTLOOKUP:954,S_HANGTNOBRAIN:955,S_COLONGIBS:956,S_SMALLPOOL:957,S_BRAINSTEM:958,S_TECHLAMP:959,S_TECHLAMP2:960,S_TECHLAMP3:961,S_TECHLAMP4:962,S_TECH2LAMP:963,S_TECH2LAMP2:964,S_TECH2LAMP3:965,S_TECH2LAMP4:966},oe={MT_PLAYER:0,MT_POSSESSED:1,MT_SHOTGUY:2,MT_VILE:3,MT_FIRE:4,MT_UNDEAD:5,MT_TRACER:6,MT_SMOKE:7,MT_FATSO:8,MT_FATSHOT:9,MT_CHAINGUY:10,MT_TROOP:11,MT_SERGEANT:12,MT_SHADOWS:13,MT_HEAD:14,MT_BRUISER:15,MT_BRUISERSHOT:16,MT_KNIGHT:17,MT_SKULL:18,MT_SPIDER:19,MT_BABY:20,MT_CYBORG:21,MT_PAIN:22,MT_WOLFSS:23,MT_KEEN:24,MT_BOSSBRAIN:25,MT_BOSSSPIT:26,MT_BOSSTARGET:27,MT_SPAWNSHOT:28,MT_SPAWNFIRE:29,MT_BARREL:30,MT_TROOPSHOT:31,MT_HEADSHOT:32,MT_ROCKET:33,MT_PLASMA:34,MT_BFG:35,MT_ARACHPLAZ:36,MT_PUFF:37,MT_BLOOD:38,MT_TFOG:39,MT_IFOG:40,MT_TELEPORTMAN:41,MT_EXTRABFG:42,MT_MISC0:43,MT_MISC1:44,MT_MISC2:45,MT_MISC3:46,MT_MISC4:47,MT_MISC5:48,MT_MISC6:49,MT_MISC7:50,MT_MISC8:51,MT_MISC9:52,MT_MISC10:53,MT_MISC11:54,MT_MISC12:55,MT_INV:56,MT_MISC13:57,MT_INS:58,MT_MISC14:59,MT_MISC15:60,MT_MISC16:61,MT_MEGA:62,MT_CLIP:63,MT_MISC17:64,MT_MISC18:65,MT_MISC19:66,MT_MISC20:67,MT_MISC21:68,MT_MISC22:69,MT_MISC23:70,MT_MISC24:71,MT_MISC25:72,MT_CHAINGUN:73,MT_MISC26:74,MT_MISC27:75,MT_MISC28:76,MT_SHOTGUN:77,MT_SUPERSHOTGUN:78,MT_MISC29:79,MT_MISC30:80,MT_MISC31:81,MT_MISC32:82,MT_MISC33:83,MT_MISC34:84,MT_MISC35:85,MT_MISC36:86,MT_MISC37:87,MT_MISC38:88,MT_MISC39:89,MT_MISC40:90,MT_MISC41:91,MT_MISC42:92,MT_MISC43:93,MT_MISC44:94,MT_MISC45:95,MT_MISC46:96,MT_MISC47:97,MT_MISC48:98,MT_MISC49:99,MT_MISC50:100,MT_MISC51:101,MT_MISC52:102,MT_MISC53:103,MT_MISC54:104,MT_MISC55:105,MT_MISC56:106,MT_MISC57:107,MT_MISC58:108,MT_MISC59:109,MT_MISC60:110,MT_MISC61:111,MT_MISC62:112,MT_MISC63:113,MT_MISC64:114,MT_MISC65:115,MT_MISC66:116,MT_MISC67:117,MT_MISC68:118,MT_MISC69:119,MT_MISC70:120,MT_MISC71:121,MT_MISC72:122,MT_MISC73:123,MT_MISC74:124,MT_MISC75:125,MT_MISC76:126,MT_MISC77:127,MT_MISC78:128,MT_MISC79:129,MT_MISC80:130,MT_MISC81:131,MT_MISC82:132,MT_MISC83:133,MT_MISC84:134,MT_MISC85:135,MT_MISC86:136},yl=["A_BFGSpray","A_BFGsound","A_BabyMetal","A_BossDeath","A_BrainAwake","A_BrainDie","A_BrainExplode","A_BrainPain","A_BrainScream","A_BrainSpit","A_BruisAttack","A_BspiAttack","A_CPosAttack","A_CPosRefire","A_Chase","A_CheckReload","A_CloseShotgun2","A_CyberAttack","A_Explode","A_FaceTarget","A_Fall","A_FatAttack1","A_FatAttack2","A_FatAttack3","A_FatRaise","A_Fire","A_FireBFG","A_FireCGun","A_FireCrackle","A_FireMissile","A_FirePistol","A_FirePlasma","A_FireShotgun","A_FireShotgun2","A_GunFlash","A_HeadAttack","A_Hoof","A_KeenDie","A_Light0","A_Light1","A_Light2","A_LoadShotgun2","A_Look","A_Lower","A_Metal","A_OpenShotgun2","A_Pain","A_PainAttack","A_PainDie","A_PlayerScream","A_PosAttack","A_Punch","A_Raise","A_ReFire","A_SPosAttack","A_SargAttack","A_Saw","A_Scream","A_SkelFist","A_SkelMissile","A_SkelWhoosh","A_SkullAttack","A_SpawnFly","A_SpawnSound","A_SpidRefire","A_StartFire","A_Tracer","A_TroopAttack","A_VileAttack","A_VileChase","A_VileStart","A_VileTarget","A_WeaponReady","A_XScream"],St=[{ammo:4,upState:4,downState:3,readyState:2,atkState:5,flashState:0},{ammo:0,upState:12,downState:11,readyState:10,atkState:13,flashState:17},{ammo:1,upState:20,downState:19,readyState:18,atkState:21,flashState:30},{ammo:0,upState:51,downState:50,readyState:49,atkState:52,flashState:55},{ammo:3,upState:59,downState:58,readyState:57,atkState:60,flashState:63},{ammo:2,upState:76,downState:75,readyState:74,atkState:77,flashState:79},{ammo:2,upState:83,downState:82,readyState:81,atkState:84,flashState:88},{ammo:4,upState:70,downState:69,readyState:67,atkState:71,flashState:0},{ammo:1,upState:34,downState:33,readyState:32,atkState:35,flashState:47}],ae={wp_fist:0,wp_pistol:1,wp_shotgun:2,wp_chaingun:3,wp_missile:4,wp_plasma:5,wp_bfg:6,wp_chainsaw:7,wp_supershotgun:8,wp_nochange:9},wt={am_clip:0,am_shell:1,am_cell:2,am_misl:3,am_noammo:4},oo=[200,50,300,50],Pl=[10,4,20,1];function vp(e){return e===408||e===425||e===429||e>=500&&e<=504}function xp(e,t=Date.now()){if(e==null)return null;let n=e.trim();if(!n)return null;if(/^\d+$/.test(n)){let a=Number(n)*1e3;return a>0?a:null}let r=Date.parse(n);if(!Number.isFinite(r))return null;let o=r-t;return o>0?o:null}var Al=class{maxInFlight;tripThreshold;now;sleep;random;inFlightCount=0;waiters=[];cooldownUntil=0;trippedUntil=0;tripStatus=0;consecutiveFailures=0;constructor(t={}){this.maxInFlight=Math.max(1,Math.floor(t.maxInFlight??6)),this.tripThreshold=Math.max(1,Math.floor(t.tripThreshold??12)),this.now=t.now??(()=>Date.now()),this.sleep=t.sleep??(n=>new Promise(r=>setTimeout(r,n))),this.random=t.random??Math.random}get inFlight(){return this.inFlightCount}get cooldownRemainingMs(){return Math.max(0,this.cooldownUntil-this.now())}get trippedRemainingMs(){return Math.max(0,this.trippedUntil-this.now())}get rateLimited(){return this.trippedRemainingMs>0&&this.tripStatus===429}cooldown(t){t>0&&(this.cooldownUntil=Math.max(this.cooldownUntil,this.now()+t))}trip(t,n){if(!(t>0))return;let r=this.now()+Math.min(t,12e4);r>=this.trippedUntil&&(this.trippedUntil=r,this.tripStatus=n),this.consecutiveFailures=0}reset(){this.trippedUntil=0,this.tripStatus=0,this.consecutiveFailures=0}noteFailure(t){return this.consecutiveFailures++,this.consecutiveFailures>=this.tripThreshold?(this.trip(1e4,t),this.tripThreshold):this.consecutiveFailures}noteSuccess(){this.consecutiveFailures=0}trippedResponse(){let t=this.tripStatus||429;return new Response(null,{status:t,statusText:`asset fetch paused ${Math.ceil(this.trippedRemainingMs/1e3)}s (breaker open)`})}backoffDelay(t,n,r={}){let o=r.baseDelayMs??400,a=r.maxDelayMs??8e3,i=o*2**Math.max(0,t)*(.5+this.random());return Math.min(a,Math.max(i,n??0))}async acquire(){for(;;){let t=this.cooldownUntil-this.now();if(t>0){await this.sleep(t);continue}if(this.inFlightCount<this.maxInFlight){this.inFlightCount++;return}await new Promise(n=>this.waiters.push(n))}}release(){this.inFlightCount=Math.max(0,this.inFlightCount-1);let t=this.waiters.shift();t&&t()}},xr=new Al;async function ao(e,t,n=xr,r={}){let o=Math.max(1,Math.floor(r.maxAttempts??4)),a=r.maxDelayMs??8e3,i=null;for(let s=0;s<o;s++){if(n.trippedRemainingMs>0)return n.trippedResponse();await n.acquire();let l=null;try{l=await e(t,r.signal?{signal:r.signal}:void 0)}catch(u){if(r.signal?.aborted)throw u;l=null}finally{n.release()}if(l&&l.ok)return n.noteSuccess(),l;if(l&&!vp(l.status))return l;i=l;let c=l?xp(l.headers.get("retry-after"),n.now()):null;if(l&&l.status===429){if(c!==null&&c<=a&&s<o-1){n.cooldown(c);continue}return n.trip(c??2e4,429),l}if(n.noteFailure(l?.status??0),s===o-1)break;n.cooldown(n.backoffDelay(s,c,r))}return i}var _p="DTXB",yp=1,Tl=12,Pp="bundles",Ap=2;function Tp(e){return`${Pp}/${e}.bin`}var wl=class{constructor(t,n){this.files=t;this.payload=n}get fileCount(){return this.files.size}get payloadBytes(){return this.payload.byteLength}has(t){return this.files.has(t)}bytes(t){let n=this.files.get(t);return n?this.payload.subarray(n.offset,n.offset+n.length):null}blob(t,n="image/webp"){let r=this.bytes(t);return r?new Blob([r],{type:n}):null}};function wp(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<Tl||String.fromCharCode(t[0],t[1],t[2],t[3])!==_p)return null;let r=new DataView(t.buffer,t.byteOffset,t.byteLength);if(r.getUint32(4,!0)!==yp)return null;let o=r.getUint32(8,!0),a=Tl+o;if(o===0||a>t.byteLength)return null;let i;try{i=JSON.parse(new TextDecoder().decode(t.subarray(Tl,a)))}catch{return null}if(!i||typeof i!="object")return null;let s=i.files;if(!s||typeof s!="object")return null;let l=t.subarray(a),c=new Map;for(let[u,d]of Object.entries(s)){if(!Array.isArray(d)||d.length!==2)continue;let[p,m]=d;typeof p!="number"||typeof m!="number"||!Number.isInteger(p)||!Number.isInteger(m)||p<0||m<=0||p+m>l.byteLength||c.set(u,{offset:p,length:m})}return new wl(c,l)}async function Mp(e,t,n){try{let r=await ao(e,t,n);if(!r)return{kind:"unavailable",status:null};if(!r.ok)return r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status};let o=wp(await r.arrayBuffer());return o?{kind:"ok",bundle:o}:{kind:"missing"}}catch{return{kind:"unavailable",status:null}}}var Do=class{constructor(t,n=(...a)=>globalThis.fetch(...a),r=xr,o="texture-bundle"){this.resolveUrl=t;this.fetchImpl=n;this.gate=r;this.label=o}bundles=new Map;failures=new Map;warned=new Set;load(t){let n=this.bundles.get(t);if(!n){let r=Tp(t);n=Mp(this.fetchImpl,this.resolveUrl(r),this.gate).then(o=>{if(o.kind==="ok")return o.bundle;if(o.kind==="unavailable"){let a=o.status===429?0:(this.failures.get(t)??0)+1;this.failures.set(t,a),a<Ap&&this.bundles.get(t)===n&&this.bundles.delete(t)}return this.warned.has(t)||(this.warned.add(t),console.warn(`[${this.label}] bundle ${r} ${o.kind}; fetching ${t} tiles individually`)),null}),this.bundles.set(t,n)}return n}async loadAll(t){let n=new Map;return await Promise.all([...new Set(t)].map(async r=>{n.set(r,await this.load(r))})),n}};var Fo=2048,Ml=8,Uo=4,Ep=8,Rn=8,J7=Rn*4,Lp=1,Cp=2,zn="./texture/upscaled/manifest.json",kp=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(webp|png)$/;function Np(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.scale!="number"||!Number.isFinite(t.scale)||t.scale<=0||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let o of["walls","flats","sprites","hud"]){let a=n[o];if(!a||typeof a!="object")return null;let i=r[o];for(let[s,l]of Object.entries(a)){if(!l||typeof l!="object")continue;let c=l;typeof c.file!="string"||!kp.test(c.file)||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>Fo-2*Ml||c.height>Fo-2*Ml||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={file:c.file,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,masked:!!c.masked,tiling:!!c.tiling,leftOffset:typeof c.leftOffset=="number"?c.leftOffset:void 0,topOffset:typeof c.topOffset=="number"?c.topOffset:void 0})}}return{version:1,scale:t.scale,format:t.format,basePath:t.basePath,categories:r}}var Tu=(e,t)=>Math.ceil(e/t)*t;function Da(e,t,n=Fo,r=Ml,o=Ep){let a=new Float32Array(Math.max(1,e)*Rn);for(let m=0;m<Math.max(1,e);m++)a[m*Rn+4]=-1;let i=t.filter(m=>m.width>0&&m.height>0&&m.width+2*r<=n&&m.height+2*r<=n).slice().sort((m,v)=>v.height-m.height||v.width-m.width||m.layer-v.layer),s=[],l=0,c=0,u=0,d=0;for(let m of i){let v=Tu(m.width+2*r,o),_=Tu(m.height+2*r,o);c+v>n&&(c=0,u+=d,d=0),u+_>n&&(l++,c=0,u=0,d=0);let h=c+r,f=u+r;if(s.push({...m,page:l,x:h,y:f}),m.layer>=0&&m.layer<e){let S=m.layer*Rn;a[S+0]=h/n,a[S+1]=f/n,a[S+2]=m.width/n,a[S+3]=m.height/n,a[S+4]=l,a[S+5]=(m.tiling?Lp:0)|(m.masked?Cp:0),a[S+6]=m.width,a[S+7]=m.height}c+=v,_>d&&(d=_)}let p=s.length>0?l+1:1;return{pageSize:n,gutter:r,pageCount:p,placements:s,infoData:a}}function io(e){let t=new Float32Array(Math.max(1,e)*Rn);for(let n=0;n<Math.max(1,e);n++)t[n*Rn+4]=-1;return t}function Rp(e,t,n,r,o,a,i,s,l){e.drawImage(t,0,0,t.width,t.height,n,r,o,a);let c=s?Math.max(0,t.width-i):0,u=s?Math.min(i,t.width):1,d=s?0:t.width-1,p=s?Math.min(i,t.width):1,m=l?Math.max(0,t.height-i):0,v=l?Math.min(i,t.height):1,_=l?0:t.height-1,h=l?Math.min(i,t.height):1;e.drawImage(t,c,0,u,t.height,n-i,r,i,a),e.drawImage(t,d,0,p,t.height,n+o,r,i,a),e.drawImage(t,0,m,t.width,v,n,r-i,o,i),e.drawImage(t,0,_,t.width,h,n,r+a,o,i),e.drawImage(t,c,m,u,v,n-i,r-i,i,i),e.drawImage(t,d,m,p,v,n+o,r-i,i,i),e.drawImage(t,c,_,u,h,n-i,r+a,i,i),e.drawImage(t,d,_,p,h,n+o,r+a,i,i)}function wu(e,t,n=Uo,r){let o=[],a=[];for(let i=0;i<e.pageCount;i++){let s=document.createElement("canvas");s.width=e.pageSize,s.height=e.pageSize;let l=s.getContext("2d");l.imageSmoothingEnabled=!1,r?(l.fillStyle=r,l.fillRect(0,0,e.pageSize,e.pageSize)):l.clearRect(0,0,e.pageSize,e.pageSize),o.push(s),a.push(l)}for(let i of e.placements){let s=t.get(i.layer);if(!s)continue;let l=i.tiling||!!i.skyWrapX,c=i.tiling&&!i.skyWrapX;Rp(a[i.page],s,i.x,i.y,i.width,i.height,e.gutter,l,c)}return o.map(i=>{let s=[i],l=i;for(let c=1;c<n;c++){let u=Math.max(1,e.pageSize>>c),d=document.createElement("canvas");d.width=u,d.height=u;let p=d.getContext("2d");p.imageSmoothingEnabled=!0,p.imageSmoothingQuality="high",p.drawImage(l,0,0,l.width,l.height,0,0,u,u),s.push(d),l=d}return{levels:s}})}async function El(e,t,n){let r=await ao(e,t,n);return r?r.ok?{kind:"ok",blob:await r.blob()}:r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status}:{kind:"unavailable",status:null}}var Ui=class{constructor(t=zn,n=(...o)=>globalThis.fetch(...o),r=xr){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new Do(o=>this.resolveAssetUrl(o),n,r,"upscaled")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await ao(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let o=await r.json(),a=Np(o);return this.manifestData=a,a}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadBitmap(t,n,r){let o=this.manifestData;if(!o)return Promise.resolve(null);let a=n.toUpperCase(),i=o.categories[t]?.[a];if(!i)return Promise.resolve(null);let s=`${t}/${a}`,l=this.bitmapCache.get(s);return l||(l=(async()=>{try{let u=(r===void 0?await this.loadBundle(t):r)?.blob(i.file)??null;if(!u){let d=await El(this.fetchImpl,this.resolveAssetUrl(i.file),this.gate);if(d.kind==="unavailable")return this.bitmapCache.delete(s),null;if(d.kind==="missing")return null;u=d.blob}return await createImageBitmap(u)}catch{return this.bitmapCache.delete(s),null}})(),this.bitmapCache.set(s,l)),l}async loadAndPack(t,n,r=16){let o=await this.loadManifest();if(!o)return null;let a=new Set;for(let v of n)o.categories[v.category]?.[v.name.toUpperCase()]&&a.add(v.category);let i=await this.bundles.loadAll(a),s=new Map,l=[],c=0,u=async()=>{for(;c<n.length;){let v=n[c++],_=v.name.toUpperCase(),h=o.categories[v.category]?.[_];if(!h)continue;let f=await this.loadBitmap(v.category,_,i.get(v.category)??null);f&&(s.set(v.layer,f),l.push({layer:v.layer,width:f.width,height:f.height,tiling:h.tiling,masked:h.masked,skyWrapX:v.skyWrapX}))}},d=[],p=Math.min(r,Math.max(1,n.length));for(let v=0;v<p;v++)d.push(u());return await Promise.all(d),{layout:Da(t,l),bitmaps:s,loadedCount:l.length}}};async function Gi(e,t,n,r,o=16){let[a,i]=await Promise.all([n?n.loadManifest():Promise.resolve(null),r?r.loadManifest():Promise.resolve(null)]);if(n&&!a||r&&!i)return null;let s=new Set,l=new Set;for(let g of t){let b=g.name.toUpperCase();i?.categories[g.category]?.[b]?l.add(g.category):a?.categories[g.category]?.[b]&&s.add(g.category)}let[c,u]=await Promise.all([n&&s.size>0?Promise.all([...s].map(async g=>[g,await n.loadBundle(g)])).then(g=>new Map(g)):Promise.resolve(new Map),r&&l.size>0?Promise.all([...l].map(async g=>[g,await r.loadBundle(g)])).then(g=>new Map(g)):Promise.resolve(new Map)]),d=new Map,p=[],m=0,v=0,_=async()=>{for(;v<t.length;){let g=t[v++],b=g.name.toUpperCase(),P=i?.categories[g.category]?.[b];if(P&&r){let E=await r.loadBitmap(g.category,b,u.get(g.category)??null);if(E){d.set(g.layer,E),p.push({layer:g.layer,width:E.width,height:E.height,tiling:P.tiling,masked:P.masked,skyWrapX:g.skyWrapX}),m++;continue}}let N=a?.categories[g.category]?.[b];if(N&&n){let E=await n.loadBitmap(g.category,b,c.get(g.category)??null);E&&(d.set(g.layer,E),p.push({layer:g.layer,width:E.width,height:E.height,tiling:N.tiling,masked:N.masked,skyWrapX:g.skyWrapX}))}}},h=[],f=Math.min(o,Math.max(1,t.length));for(let g=0;g<f;g++)h.push(_());return await Promise.all(h),{layout:Da(e,p),bitmaps:d,loadedCount:p.length,overlayCount:m}}var Kn=`
struct HdEntry {
  rect : vec4f, // (u0, v0, uW, vH) in normalized atlas page coords
  info : vec4f, // x = page (<0 fallback), y = flags, zw = pixel size (w, h)
};

fn applyDoomPaletteTint(c : vec3f, palRow : u32) -> vec3f {
  if (palRow == 0u) { return c; }
  if (palRow <= 8u) {
    return mix(c, vec3f(1.0, 0.0, 0.0), f32(palRow) / 9.0);
  }
  if (palRow <= 12u) {
    return mix(c, vec3f(0.843, 0.725, 0.271), f32(palRow - 8u) / 8.0);
  }
  if (palRow == 13u) {
    return mix(c, vec3f(0.0, 1.0, 0.0), 0.125);
  }
  return c;
}

fn applyDoomShade(albedo : vec3f, row : i32, palRow : u32) -> vec3f {
  var c : vec3f;
  if (row == 32) {
    let luma = dot(albedo, vec3f(0.299, 0.587, 0.114));
    c = vec3f(1.0 - luma);
  } else {
    let shade = clamp(1.0 - f32(row) / 32.0, 0.02, 1.0);
    c = albedo * shade;
  }
  return applyDoomPaletteTint(c, palRow);
}
`;var Go="./texture/pbr/original/manifest.json",Cl="./texture/pbr/upscaled/manifest.json",ln=24,Ho=4,Bi=8,Wi=16,kl=32+ln*16*2,Ll=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(nrm|orm|emi)\.(webp|png)$/;function Ip(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.source!="string"||!t.source||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let o of["walls","flats","sprites","hud"]){let a=n[o];if(!a||typeof a!="object")return null;let i=r[o];for(let[s,l]of Object.entries(a)){if(!l||typeof l!="object")continue;let c=l;typeof c.normal!="string"||!Ll.test(c.normal)||typeof c.orm!="string"||!Ll.test(c.orm)||c.emissive!==void 0&&(typeof c.emissive!="string"||!Ll.test(c.emissive))||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>Fo-16||c.height>Fo-16||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={normal:c.normal,orm:c.orm,emissive:typeof c.emissive=="string"?c.emissive:void 0,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,tiling:!!c.tiling,masked:!!c.masked})}}return{version:1,source:t.source,format:t.format,basePath:t.basePath,categories:r}}var Hi=class{constructor(t=Go,n=(...o)=>globalThis.fetch(...o),r=xr){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new Do(o=>this.resolveAssetUrl(o),n,r,"pbr")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await ao(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let o=await r.json(),a=Ip(o);return this.manifestData=a,a}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadFileBitmap(t,n,r){let o=this.bitmapCache.get(t);return o||(o=(async()=>{try{let i=(r===void 0?await this.loadBundle(n):r)?.blob(t)??null;if(!i){let s=await El(this.fetchImpl,this.resolveAssetUrl(t),this.gate);if(s.kind==="unavailable")return this.bitmapCache.delete(t),null;if(s.kind==="missing")return null;i=s.blob}return await createImageBitmap(i)}catch{return this.bitmapCache.delete(t),null}})(),this.bitmapCache.set(t,o)),o}async loadAndPack(t,n,r=16){let o=await this.loadManifest();if(!o)return null;let a=new Set;for(let g of n)o.categories[g.category]?.[g.name.toUpperCase()]&&a.add(g.category);let i=await this.bundles.loadAll(a),s=new Map,l=new Map,c=new Map,u=[],d=new Set,p=new Set,m=new Set,v=0,_=async()=>{for(;v<n.length;){let g=n[v++],b=g.name.toUpperCase(),P=o.categories[g.category]?.[b];if(!P)continue;let N=i.get(g.category)??null,[E,M,w]=await Promise.all([this.loadFileBitmap(P.normal,g.category,N),this.loadFileBitmap(P.orm,g.category,N),P.emissive?this.loadFileBitmap(P.emissive,g.category,N):Promise.resolve(null)]);!E||!M||(s.set(g.layer,E),l.set(g.layer,M),w&&(c.set(g.layer,w),d.add(g.layer)),g.hudShade&&p.add(g.layer),g.liquid&&m.add(g.layer),u.push({layer:g.layer,width:E.width,height:E.height,tiling:P.tiling,masked:P.masked,skyWrapX:g.skyWrapX}))}},h=[],f=Math.min(r,Math.max(1,n.length));for(let g=0;g<f;g++)h.push(_());await Promise.all(h);let S=Da(t,u);for(let g of d)g>=0&&g<t&&(S.infoData[g*Rn+5]|=Ho);for(let g of p)g>=0&&g<t&&(S.infoData[g*Rn+5]|=Bi);for(let g of m)g>=0&&g<t&&(S.infoData[g*Rn+5]|=Wi);return{layout:S,normalBitmaps:s,ormBitmaps:l,emissiveBitmaps:c,loadedCount:u.length,emissiveCount:d.size}}};async function Vi(e,t,n,r,o=16){if(!r)return n.loadAndPack(e,t,o);let[a,i]=await Promise.all([n.loadManifest(),r.loadManifest()]);if(!a||!i)return null;let s=new Set,l=new Set;for(let E of t){let M=E.name.toUpperCase();i.categories[E.category]?.[M]?l.add(E.category):a.categories[E.category]?.[M]&&s.add(E.category)}let[c,u]=await Promise.all([s.size>0?Promise.all([...s].map(async E=>[E,await n.loadBundle(E)])).then(E=>new Map(E)):Promise.resolve(new Map),l.size>0?Promise.all([...l].map(async E=>[E,await r.loadBundle(E)])).then(E=>new Map(E)):Promise.resolve(new Map)]),d=new Map,p=new Map,m=new Map,v=[],_=new Set,h=new Set,f=new Set,S=0,g=async()=>{for(;S<t.length;){let E=t[S++],M=E.name.toUpperCase(),w=i.categories[E.category]?.[M],C=a.categories[E.category]?.[M],L=!!w,W=w??C;if(!W)continue;let Q=L?r:n,he=(L?u:c).get(E.category)??null,[ne,K,k]=await Promise.all([Q.loadFileBitmap(W.normal,E.category,he),Q.loadFileBitmap(W.orm,E.category,he),W.emissive?Q.loadFileBitmap(W.emissive,E.category,he):Promise.resolve(null)]);if((!ne||!K)&&L&&C){let I=c.get(E.category)??await n.loadBundle(E.category);[ne,K,k]=await Promise.all([n.loadFileBitmap(C.normal,E.category,I),n.loadFileBitmap(C.orm,E.category,I),C.emissive?n.loadFileBitmap(C.emissive,E.category,I):Promise.resolve(null)])}!ne||!K||(d.set(E.layer,ne),p.set(E.layer,K),k&&(m.set(E.layer,k),_.add(E.layer)),E.hudShade&&h.add(E.layer),E.liquid&&f.add(E.layer),v.push({layer:E.layer,width:ne.width,height:ne.height,tiling:W.tiling,masked:W.masked,skyWrapX:E.skyWrapX}))}},b=[],P=Math.min(o,Math.max(1,t.length));for(let E=0;E<P;E++)b.push(g());await Promise.all(b);let N=Da(e,v);for(let E of _)E>=0&&E<e&&(N.infoData[E*Rn+5]|=Ho);for(let E of h)E>=0&&E<e&&(N.infoData[E*Rn+5]|=Bi);for(let E of f)E>=0&&E<e&&(N.infoData[E*Rn+5]|=Wi);return{layout:N,normalBitmaps:d,ormBitmaps:p,emissiveBitmaps:m,loadedCount:v.length,emissiveCount:_.size}}var Bo=`
const PBR_PI : f32 = 3.14159265;
const PBR_INV_PI : f32 = 0.31830989;
const MAX_PBR_LIGHTS : u32 = ${ln}u;
const PBR_FLAG_EMISSIVE : u32 = ${Ho}u;
const PBR_FLAG_LIQUID : u32 = ${Wi}u;

struct PbrUniforms {
  camPos      : vec4f, // xyz = camera world pos
  params      : vec4f, // x = lightCount, y = timeSec, z = mode, w = unused
  lightPosRad : array<vec4f, ${ln}>, // xyz = world pos, w = 1 / (radius * radius)
  lightColInt : array<vec4f, ${ln}>, // rgb = linear color, w = intensity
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
`,Nl=`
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
`,Op=`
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
`,i9=`${Bo}${Op}${Nl}`,Mu=`
const PBR_FLAG_EMISSIVE : u32 = ${Ho}u;
const PBR_FLAG_HUD_SHADE : u32 = ${Bi}u;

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
`,Dp=`
const float PBR_PI = 3.14159265;
const float PBR_INV_PI = 0.31830989;
const int MAX_PBR_LIGHTS = ${ln};
const int PBR_FLAG_EMISSIVE = ${Ho};
const int PBR_FLAG_LIQUID = ${Wi};

uniform vec3 u_pbrCamPos;
uniform vec4 u_pbrParams;
uniform vec4 u_pbrLightPosRad[${ln}];
uniform vec4 u_pbrLightColInt[${ln}];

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
`,Fp=`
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
`,Up=`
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
`,s9=`${Dp}${Up}${Fp}`,l9=`
const int PBR_FLAG_EMISSIVE = ${Ho};
const int PBR_FLAG_HUD_SHADE = ${Bi};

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
`;var Il="./texture/christmas/retro/manifest.json",Ol="./texture/christmas/upscaled/manifest.json",Eu="./texture/christmas/pbr/original/manifest.json",Lu="./texture/christmas/pbr/upscaled/manifest.json",Cu=8,ku=Cu*4,Nu=8,Ru=Nu*4,Rl=8,Iu=Rl*4,Fa=[[1,.14,.12],[.12,.98,.28],[1,.78,.14],[.2,.62,1],[1,.94,.76]];function Ou(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Du(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619)>>>0;return t}function Fu(e,t){let n=Math.sin(e*3.1+t*6.2831853),r=Math.sin(e*5.3+t*17.4),o=.68+.22*n+.1*r;return Math.max(.35,Math.min(1,o))}function Gp(e,t,n){if(e.nodes.length===0)return e.subSectors.length>0?Wr(e,0):-1;let r=e.nodes.length-1,o=32768,a=0;for(;(r&o)===0&&a++<512;){let s=e.nodes[r];if(!s)return-1;let l=t-s.x,c=n-s.y,u=s.dy*l,p=c*s.dx<u?0:1;r=s.children[p]}let i=r&~o;return i<0||i>=e.subSectors.length?-1:Wr(e,i)}var Hp=["SW1","SW2","EXITSIGN","EXITDOOR","DOOR","BIGDOOR","SKY"];function Bp(e){if(!e||e==="-")return!1;let t=e.toUpperCase();for(let n of Hp)if(t.startsWith(n))return!1;return!0}function Wp(e){let t=[],n=[],r=[],o=(u,d,p,m,v,_,h,f)=>{t.push(u,d,p,m,v,_,h,f)},a=(u,d,p,m,v,_,h,f,S,g,b,P,N)=>{o(u,d+S,p,g,b,P,N,0),o(m,v+S,_,g,b,P,N,0),o(m,v-S,_,g*.72,b*.78,P*.72,N,0),o(u,d+S,p,g,b,P,N,0),o(m,v-S,_,g*.72,b*.78,P*.72,N,0),o(u,d-S,p,g*.72,b*.78,P*.72,N,0);let E=h*S*.85,M=f*S*.85;o(u+E,d,p+M,g*1.12,b*1.15,P*1.08,N,0),o(m+E,v,_+M,g*1.12,b*1.15,P*1.08,N,0),o(m-E,v,_-M,g*.65,b*.7,P*.65,N,0),o(u+E,d,p+M,g*1.12,b*1.15,P*1.08,N,0),o(m-E,v,_-M,g*.65,b*.7,P*.65,N,0),o(u-E,d,p-M,g*.65,b*.7,P*.65,N,0)},i=(u,d,p,m,v,_,h,f,S)=>{let g=[u,d+v*.75,p],b=[u,d-v*1.35,p],P=[[u+m,d,p],[u,d,p+m],[u-m,d,p],[u,d,p-m]];for(let N=0;N<4;N++){let E=P[N],M=P[N+1&3];o(g[0],g[1],g[2],_*.85,h*.85,f*.85,S,1),o(E[0],E[1],E[2],_,h,f,S,1),o(M[0],M[1],M[2],_,h,f,S,1),o(E[0],E[1],E[2],_,h,f,S,1),o(b[0],b[1],b[2],Math.min(1,_+.25),Math.min(1,h+.25),Math.min(1,f+.25),S,1),o(M[0],M[1],M[2],_,h,f,S,1)}},s=0,l=0,c=Ou(Du(e.name)^304464917);for(let u=0;u<e.lineDefs.length;u++){let d=e.lineDefs[u];if(d.sideNum[1]!==-1||d.sideNum[0]<0||d.special!==0)continue;let p=e.sideDefs[d.sideNum[0]];if(!p||!Bp(p.midTexture))continue;let m=e.sectors[p.sector];if(!m)continue;let v=m.ceilingHeight-m.floorHeight;if(v<64)continue;let _=e.vertexes[d.v1],h=e.vertexes[d.v2];if(!_||!h)continue;let f=h.x-_.x,S=h.y-_.y,g=Math.hypot(f,S);if(g<60)continue;let b=_.x,P=Xt(_.y),N=h.x,E=Xt(h.y),M=S/g,w=f/g,C=3,L=m.ceilingPic==="F_SKY1",W=v<88,Q=L?Math.min(m.ceilingHeight-16,m.floorHeight+112):W?m.ceilingHeight-5:Math.min(m.ceilingHeight-10,m.floorHeight+124),he=W?m.floorHeight+58:m.floorHeight+74,ne=Math.max(he,Q);if(ne>=m.ceilingHeight-3)continue;let K=Math.max(1,Math.min(6,Math.round(g/120))),k=Math.min(12,g*.1),I=g-k*2;if(I<44)continue;let A=I/K,Y=W?Math.min(8,Math.max(5,A*.085)):Math.min(18,Math.max(9,A*.13));for(let ge=0;ge<K;ge++){let be=(k+ge*A)/g,Ee=(k+(ge+1)*A)/g,Z=b+(N-b)*be+M*C,te=P+(E-P)*be+w*C,Se=b+(N-b)*Ee+M*C,D=P+(E-P)*Ee+w*C,ie=Math.max(6,Math.min(12,Math.round(A/16))),ue=Z,ke=ne,Ie=te,Ke=c();for(let Le=1;Le<=ie;Le++){let Re=Le/ie,Fe=4*Re*(1-Re)*Y,G=Z+(Se-Z)*Re,ce=ne-Fe,se=te+(D-te)*Re,me=.85+.25*(Le&1?1:0);a(ue,ke,Ie,G,ce,se,M,w,1.7,.07*me,.28*me,.1*me,Ke),ue=G,ke=ce,Ie=se}let Me=Math.max(3,Math.min(9,Math.floor(A/17))),R=Math.floor(c()*Fa.length),V=0,j=0,Pe=0;for(let Le=0;Le<Me;Le++){let Re=(Le+.5)/Me,Fe=4*Re*(1-Re)*Y,G=Z+(Se-Z)*Re+M*1.4,ce=ne-Fe-2.4,se=te+(D-te)*Re+w*1.4,me=Fa[(R+Le)%Fa.length],Ae=c();i(G,ce,se,1.55,2.35,me[0],me[1],me[2],Ae),n.push(G,ce-.5,se,7.5,me[0],me[1],me[2],Ae),V+=me[0],j+=me[1],Pe+=me[2],l++}let de=(Z+Se)*.5+M*18,Ce=ne-Y*.7,qe=(te+D)*.5+w*18,Te=Fa[(s+R)%Fa.length],H=V/Me,U=j/Me,le=Pe/Me;r.push({sectorIndex:p.sector,x:de,y:Ce,z:qe,radius:175,r:Math.min(1,H*.55+Te[0]*.45),g:Math.min(1,U*.55+Te[1]*.45),b:Math.min(1,le*.55+Te[2]*.45),intensity:1.35,phase:Ke}),s++}}return{wireVertices:new Float32Array(t),wireVertexCount:t.length/Cu,haloInstances:new Float32Array(n),haloCount:n.length/Nu,strandLights:r,strandCount:s,bulbCount:l}}function Vp(e,t){let n=[],r=new Set,o=0;for(let m=0;m<t.length;m++){let v=t[m];if(!v||v.length<3)continue;let _=Wr(e,m),h=e.sectors[_];if(!(!h||h.ceilingPic!=="F_SKY1")&&!(h.ceilingHeight<=h.floorHeight+12)){r.add(_);for(let f=1;f<v.length-1;f++){let S=v[0],g=v[f],b=v[f+1],P=Math.abs((g.x-S.x)*(b.y-S.y)-(b.x-S.x)*(g.y-S.y))*.5;P<4||(n.push({ax:S.x,ay:S.y,bx:g.x,by:g.y,cx:b.x,cy:b.y,area:P,floorY:h.floorHeight,ceilY:h.ceilingHeight}),o+=P)}}}if(n.length===0||o<=0)return{instances:new Float32Array(0),count:0,outdoorSectorCount:r.size,outdoorArea:0};let a=new Float64Array(n.length),i=0;for(let m=0;m<n.length;m++)i+=n[m].area,a[m]=i;let s=Math.max(360,Math.min(2200,Math.round(o/1200))),l=Ou(Du(e.name)^1510994339),c=[],u=(m,v)=>{let _=Gp(e,m,v);return _>=0&&e.sectors[_]?.ceilingPic==="F_SKY1"},d=0,p=s*4;for(;c.length/Rl<s&&d++<p;){let m=l()*o,v=0,_=n.length-1;for(;v<_;){let Q=v+_>>1;a[Q]<m?v=Q+1:_=Q}let h=n[v],f=l(),S=l();f+S>1&&(f=1-f,S=1-S);let g=1-f-S,b=h.ax*g+h.bx*f+h.cx*S,P=h.ay*g+h.by*f+h.cy*S;if(!u(b,P))continue;let N=3+l()*6.5,E=Q=>u(b+Q,P)&&u(b-Q,P)&&u(b,P+Q)&&u(b,P-Q);E(N)||(N=2,E(N)||(N=0));let M=Math.max(16,h.ceilY-h.floorY),w=l(),C=22+l()*24,L=2.2+l()*2.6,W=Xt(P);c.push(b,h.floorY,W,M,w,C,L,N)}return{instances:new Float32Array(c),count:c.length/Rl,outdoorSectorCount:r.size,outdoorArea:o}}function Uu(e,t){return{wallLights:Wp(e),snow:Vp(e,t)}}var Dl=112,Fl=e=>`
struct ChristmasUniforms {
  mvp      : mat4x4f,
  camRight : vec4f,
  camUp    : vec4f,
  params   : vec4f, // x = timeSec, y = retroMode (0 or 1), z = unused, w = unused
};
@group(0) @binding(0) var<uniform> u : ChristmasUniforms;

struct VsIn {
  @location(0) pos   : vec3f,
  @location(1) color : vec3f,
  @location(2) phase : f32,
  @location(3) kind  : f32,
};
struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) color      : vec3f,
  @location(1) phase      : f32,
  @location(2) kind       : f32,
  @location(3) viewDepth  : f32,
};
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vs(in : VsIn) -> VsOut {
  var out : VsOut;
  let c = u.mvp * vec4f(in.pos, 1.0);
  out.clip = c;
  out.color = in.color;
  out.phase = in.phase;
  out.kind = in.kind;
  out.viewDepth = c.w;
  return out;
}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  var rgb = in.color;
  if (in.kind > 0.5) {
    let t = u.params.x;
    let w1 = sin(t * 3.1 + in.phase * 6.2831853);
    let w2 = sin(t * 5.3 + in.phase * 17.4);
    let twinkle = clamp(0.68 + 0.22 * w1 + 0.10 * w2, 0.35, 1.0);
    // Warm incandescent core highlight at peak twinkle
    rgb = clamp(in.color * (0.65 + 0.65 * twinkle) + vec3f(0.18 * twinkle * twinkle), vec3f(0.0), vec3f(1.0));
  }
  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(0.0, 1.0, 0.0, in.viewDepth); o.mval = vec4u(0u, 0u, 0u, 4u); return o;":"return vec4f(rgb, 1.0);"}
}
`,Gu=e=>`
struct ChristmasUniforms {
  mvp      : mat4x4f,
  camRight : vec4f,
  camUp    : vec4f,
  params   : vec4f,
};
@group(0) @binding(0) var<uniform> u : ChristmasUniforms;

struct Inst {
  @builtin(vertex_index) vi : u32,
  @location(0) posRad : vec4f, // xyz = bulb pos, w = radius
  @location(1) colPh  : vec4f, // rgb = bulb color, w = phase
};
struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) uv         : vec2f,
  @location(1) color      : vec3f,
  @location(2) twinkle    : f32,
  @location(3) viewDepth  : f32,
};
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vs(in : Inst) -> VsOut {
  var corners = array(vec2f(-1,-1), vec2f(1,-1), vec2f(1,1), vec2f(-1,-1), vec2f(1,1), vec2f(-1,1));
  let c = corners[in.vi];
  let t = u.params.x;
  let ph = in.colPh.w;
  let twinkle = clamp(0.68 + 0.22 * sin(t * 3.1 + ph * 6.2831853) + 0.10 * sin(t * 5.3 + ph * 17.4), 0.35, 1.0);
  let r = in.posRad.w * (0.78 + 0.36 * twinkle);
  let world = in.posRad.xyz + u.camRight.xyz * (c.x * r) + u.camUp.xyz * (c.y * r);
  let clip = u.mvp * vec4f(world, 1.0);
  var out : VsOut;
  out.clip = clip;
  out.uv = c;
  out.color = in.colPh.rgb;
  out.twinkle = twinkle;
  out.viewDepth = clip.w;
  return out;
}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let d = length(in.uv);
  if (d >= 1.0) { discard; }
  let falloff = pow(1.0 - d, 2.2);
  let star = exp(-abs(in.uv.x) * 8.0) * exp(-abs(in.uv.y) * 2.5)
           + exp(-abs(in.uv.y) * 8.0) * exp(-abs(in.uv.x) * 2.5);
  let alpha = clamp((falloff * 0.72 + star * 0.22) * in.twinkle, 0.0, 0.92);
  let rgb = clamp(in.color * 1.15 + vec3f(0.28 * falloff), vec3f(0.0), vec3f(1.0));
  ${e?"var o : FsOut; o.color = vec4f(rgb, alpha); o.nd = vec4f(0.0, 0.0, 0.0, in.viewDepth); o.mval = vec4u(0u, 0u, 0u, 4u); return o;":"return vec4f(rgb, alpha);"}
}
`,Hu=e=>`
struct ChristmasUniforms {
  mvp      : mat4x4f,
  camRight : vec4f,
  camUp    : vec4f,
  params   : vec4f, // x = timeSec, y = retroMode
};
@group(0) @binding(0) var<uniform> u : ChristmasUniforms;

struct Inst {
  @builtin(vertex_index) vi : u32,
  @location(0) baseSpan : vec4f, // x, floorY, z, spanH
  @location(1) motion   : vec4f, // phase, speed, size, swayAmp
};
struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) uv         : vec2f,
  @location(1) fade       : f32,
  @location(2) spin       : f32,
  @location(3) viewDepth  : f32,
};
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vs(in : Inst) -> VsOut {
  var corners = array(vec2f(-1,-1), vec2f(1,-1), vec2f(1,1), vec2f(-1,-1), vec2f(1,1), vec2f(-1,1));
  let c = corners[in.vi];
  let tSec = u.params.x;
  let spanH = max(in.baseSpan.w, 1.0);
  let phase = in.motion.x;
  let speed = in.motion.y;
  let sz = in.motion.z;
  let sway = in.motion.w;

  let frac = fract(phase - (tSec * speed) / spanH);
  let y = in.baseSpan.y + frac * spanH;
  let x = in.baseSpan.x + sin(tSec * 1.35 + phase * 31.4159) * sway;
  let z = in.baseSpan.z + cos(tSec * 1.05 + phase * 23.71) * sway;

  let world = vec3f(x, y, z) + u.camRight.xyz * (c.x * sz) + u.camUp.xyz * (c.y * sz);
  let clip = u.mvp * vec4f(world, 1.0);
  let topFade = smoothstep(1.0, 0.90, frac);
  let botFade = smoothstep(0.0, 0.08, frac);

  var out : VsOut;
  out.clip = clip;
  out.uv = c;
  out.fade = topFade * botFade;
  out.spin = tSec * 0.9 + phase * 6.2831853;
  out.viewDepth = clip.w;
  return out;
}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  var p = in.uv;
  if (u.params.y > 0.5) {
    // Crisp retro pixel-art snowflake quantization in retro Christmas packs
    p = floor(p * 4.5 + 0.5) / 4.5;
  }
  let cs = cos(in.spin);
  let sn = sin(in.spin);
  let q = vec2f(p.x * cs - p.y * sn, p.x * sn + p.y * cs);
  let r = length(q);
  if (r >= 1.0) { discard; }

  // 6-pointed crystal star + soft snow core
  let ang = atan2(q.y, q.x);
  let star = 0.5 + 0.5 * cos(ang * 6.0);
  let edge = mix(0.42, 0.94, pow(star, 2.4));
  let crystal = smoothstep(edge, edge * 0.35, r);
  let core = exp(-r * r * 3.8);
  let mask = clamp(crystal * 0.72 + core * 0.55, 0.0, 1.0);
  if (mask < 0.08) { discard; }

  let distFade = clamp(1.0 - max(in.viewDepth - 1400.0, 0.0) / 1400.0, 0.25, 1.0);
  let alpha = clamp(mask * in.fade * distFade * 0.90, 0.0, 0.95);
  let rgb = mix(vec3f(0.84, 0.93, 1.0), vec3f(1.0, 1.0, 1.0), core);
  ${e?"var o : FsOut; o.color = vec4f(rgb, alpha); o.nd = vec4f(0.0, 0.0, 0.0, in.viewDepth); o.mval = vec4u(0u, 0u, 0u, 4u); return o;":"return vec4f(rgb, alpha);"}
}
`;function Zu(e,t,n,r,o,a,i=2e4){let s=Math.hypot(t[0],t[1],t[2])||1,l=Math.hypot(n[0],n[1],n[2])||1,c=Math.hypot(r[0],r[1],r[2])||1;return{cx:e[0],cy:e[1],cz:e[2],fx:t[0]/s,fy:t[1]/s,fz:t[2]/s,rx:n[0]/l,ry:n[1]/l,rz:n[2]/l,ux:r[0]/c,uy:r[1]/c,uz:r[2]/c,tanX:o,tanY:a,hypotX:Math.hypot(1,o),hypotY:Math.hypot(1,a),maxDist:i}}function Ul(e,t,n,r,o){let a=t-e.cx,i=n-e.cy,s=r-e.cz,l=a*e.fx+i*e.fy+s*e.fz;if(l+o<0||l-o>e.maxDist)return!1;let c=a*e.rx+i*e.ry+s*e.rz,u=l*e.tanX+o*e.hypotX;if(c>u||-c>u)return!1;let d=a*e.ux+i*e.uy+s*e.uz,p=l*e.tanY+o*e.hypotY;return!(d>p||-d>p)}function Zp(e,t){if(!t)return!1;let n=(r,o,a,i)=>{let s=r>=0?t.maxX:t.minX,l=o>=0?t.maxY:t.minY,c=a>=0?t.maxZ:t.minZ;return(s-e.cx)*r+(l-e.cy)*o+(c-e.cz)*a>=i};return!(!n(e.fx,e.fy,e.fz,0)||!n(-e.fx,-e.fy,-e.fz,-e.maxDist)||!n(e.rx+e.tanX*e.fx,e.ry+e.tanX*e.fy,e.rz+e.tanX*e.fz,0)||!n(-e.rx+e.tanX*e.fx,-e.ry+e.tanX*e.fy,-e.rz+e.tanX*e.fz,0)||!n(e.ux+e.tanY*e.fx,e.uy+e.tanY*e.fy,e.uz+e.tanY*e.fz,0)||!n(-e.ux+e.tanY*e.fx,-e.uy+e.tanY*e.fy,-e.uz+e.tanY*e.fz,0))}function Gl(e,t,n,r){if(!e||e.length===0||n<0||r<0||n>=t||r>=t)return!1;let o=n*t+r,a=o>>3;return a>=e.length?!1:(e[a]&1<<(o&7))!==0}function zu(e,t,n,r=0,o=-1){for(let a=0;a<t.length;a++){let i=t[a];if(!(o>=0&&Gl(n,r,o,i.sectorIndex))&&Zp(e,i))return!0}return!1}var Bu=new Set(["TLITE6_1","TLITE6_4","TLITE6_5","TLITE6_6","CEIL3_5","FLAT2","FLAT22","CEIL1_2","CEIL1_3"]),Wu=new Set(["NUKAGE1","NUKAGE2","NUKAGE3"]);function Ku(e,t){let n=new Map;for(let o=0;o<t.length;o++){let a=t[o];if(!a||a.length<3)continue;let i=Wr(e,o),s=e.sectors[i];if(!s)continue;let l=Bu.has(s.ceilingPic),c=Wu.has(s.floorPic);if(!l&&!c)continue;let u=n.get(i);u||(u={sumX:0,sumZ:0,count:0,minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0},n.set(i,u));for(let d of a){let p=-d.y;u.sumX+=d.x,u.sumZ+=p,u.count++,d.x<u.minX&&(u.minX=d.x),d.x>u.maxX&&(u.maxX=d.x),p<u.minZ&&(u.minZ=p),p>u.maxZ&&(u.maxZ=p)}}let r=[];for(let[o,a]of n){if(a.count===0)continue;let i=e.sectors[o],s=a.sumX/a.count,l=a.sumZ/a.count,c=Math.max(a.maxX-a.minX,a.maxZ-a.minZ,64);if(Bu.has(i.ceilingPic)){let u=i.ceilingPic==="TLITE6_5"||i.ceilingPic==="TLITE6_6";r.push({sectorIndex:o,x:s,y:Math.max(i.floorHeight+16,i.ceilingHeight-26),z:l,radius:Math.min(360,Math.max(210,c*1.45)),r:u?1:.96,g:u?.78:.94,b:u?.5:.88,intensity:1.45,kind:"ceiling"})}else Wu.has(i.floorPic)&&r.push({sectorIndex:o,x:s,y:i.floorHeight+24,z:l,radius:Math.min(380,Math.max(200,c*.9)),r:.25,g:1,b:.18,intensity:1.35,kind:"nukage"})}return r}var zp={r:1,g:.48,b:.12,intensity:3.4,radius:220,yOffset:10},Kp={r:1,g:.3,b:.24,intensity:3.4,radius:220,yOffset:12},Yp={r:.38,g:1,b:.22,intensity:3.8,radius:240,yOffset:14},jp={r:1,g:.55,b:.16,intensity:4.2,radius:260,yOffset:10},qp={r:.28,g:.72,b:1,intensity:3.8,radius:220,yOffset:10},Xp={r:.25,g:1,b:.32,intensity:4.8,radius:300,yOffset:14},$p={r:.35,g:1,b:.42,intensity:3.6,radius:220,yOffset:24},Qp={r:1,g:.52,b:.15,intensity:4.6,radius:280,yOffset:24},Jp={r:.32,g:.95,b:.22,intensity:.72,radius:115,yOffset:30},e6={r:.22,g:.55,b:1,intensity:.9,radius:110,yOffset:14},t6={r:1,g:.22,b:.18,intensity:.9,radius:110,yOffset:14},n6={r:1,g:.85,b:.2,intensity:.9,radius:110,yOffset:14},r6={r:.3,g:.7,b:1,intensity:1.25,radius:140,yOffset:24},o6={r:.95,g:.78,b:.35,intensity:1.25,radius:140,yOffset:24},a6={r:.96,g:.95,b:.85,intensity:2.35,radius:240,yOffset:44},i6={r:1,g:.68,b:.28,intensity:2.1,radius:210,yOffset:38,flicker:!0},s6={r:1,g:.42,b:.14,intensity:2.5,radius:240,yOffset:44,flicker:!0},l6={r:.28,g:.62,b:1,intensity:2.5,radius:240,yOffset:44,flicker:!0},c6={r:.28,g:1,b:.34,intensity:2.5,radius:240,yOffset:44,flicker:!0},u6={r:1,g:.75,b:.35,intensity:1.6,radius:110,yOffset:6},f6={r:1,g:.62,b:.24,intensity:2.2,radius:175,yOffset:34};function d6(e,t,n){switch(e){case oe.MT_TROOPSHOT:return zp;case oe.MT_HEADSHOT:return Kp;case oe.MT_BRUISERSHOT:return Yp;case oe.MT_ROCKET:return jp;case oe.MT_PLASMA:case oe.MT_ARACHPLAZ:return qp;case oe.MT_BFG:case oe.MT_EXTRABFG:return Xp;case oe.MT_TFOG:case oe.MT_IFOG:return $p;case oe.MT_BARREL:return n||t==="BEXP"?Qp:Jp;case oe.MT_MISC4:case oe.MT_MISC9:return e6;case oe.MT_MISC5:case oe.MT_MISC8:return t6;case oe.MT_MISC6:case oe.MT_MISC7:return n6;case oe.MT_MISC12:case oe.MT_INV:return r6;case oe.MT_MEGA:return o6;default:break}return t==="COLU"||t==="TLMP"||t==="TLP2"?a6:t==="CAND"||t==="CBRA"?i6:t==="TRED"||t==="SMRT"||t==="FCAN"?s6:t==="TBLU"||t==="SMBT"?l6:t==="TGRN"||t==="SMGT"?c6:t==="PUFF"?u6:n?f6:null}var Vu=[],zi=[];function Zi(e,t,n,r,o,a,i,s,l,c){let u=Vu[e];return u||(u={x:0,y:0,z:0,radius:0,r:0,g:0,b:0,intensity:0,score:0},Vu[e]=u),u.x=t,u.y=n,u.z=r,u.radius=o,u.r=a,u.g=i,u.b=s,u.intensity=l,u.score=c,zi[e]=u,e+1}function Yu(e,t,n,r,o,a,i,s,l,c=-1,u){let d=r[0],p=r[1],m=r[2],v=e.source.reject,_=e.sectors.length,h=0;if(t.extraLight>0){let g=o[0],b=o[1],P=o[2],N=3.2+Math.min(2,t.extraLight)*1.4;h=Zi(h,d+g*22,p-4+b*22,m+P*22,320,1,.68,.26,N,1e6)}for(let g=0;g<_;g++){let b=c>=0&&Gl(v,_,c,g),P=e.sectors[g].thingList;for(;P;){if(!P.player){let N=Tt[P.state],E=N?ir[N.sprite]:"",M=d6(P.type,E,!!N?.fullbright);if(!M&&u?.holidayMonsters&&P.health>0)if(P.type===oe.MT_TROOP){let w=Math.sin(a*2.6+P.x/65536*.05);M={r:w>0?1:.25,g:.72,b:w<0?.95:.22,intensity:1.05,radius:135,yOffset:34,flicker:!0}}else P.type===oe.MT_SERGEANT?M={r:1,g:.12,b:.1,intensity:1.35,radius:130,yOffset:32,flicker:!0}:P.type===oe.MT_BRUISER&&(M={r:.95,g:.35,b:.18,intensity:1.45,radius:170,yOffset:44,flicker:!0});if(M){let w=P.x/65536,C=P.z/65536+M.yOffset,L=-(P.y/65536),W=w-d,Q=C-p,he=L-m,ne=W*W+Q*Q+he*he,K=M.radius+64;if(b&&ne>=K*K){P=P.snext;continue}let k=M.radius+900;if(ne<k*k&&(!l||Ul(l,w,C,L,M.radius))){let I=M.flicker?.88+.14*Math.sin(a*14+w*.13+L*.09):1,A=M.intensity*I;h=Zi(h,w,C,L,M.radius,M.r,M.g,M.b,A,A*M.radius/(1+ne*1e-4))}}}P=P.snext}}for(let g=0;g<n.length;g++){let b=n[g],P=b.x-d,N=b.y-p,E=b.z-m,M=P*P+N*N+E*E,w=b.radius+64;if(c>=0&&M>=w*w&&Gl(v,_,c,b.sectorIndex))continue;let C=b.radius+900;if(M<C*C&&(!l||Ul(l,b.x,b.y,b.z,b.radius))){let L=e.sectors[b.sectorIndex],W=L?Math.max(.12,L.lightLevel/255):.7,Q=b.intensity*W;h=Zi(h,b.x,b.y,b.z,b.radius,b.r,b.g,b.b,Q,Q*b.radius*.55/(1+M*1e-4))}}let f=u?.strandLights;if(f&&f.length>0)for(let g=0;g<f.length;g++){let b=f[g],P=b.x-d,N=b.y-p,E=b.z-m,M=P*P+N*N+E*E,w=b.radius+520;if(M<w*w&&(!l||Ul(l,b.x,b.y,b.z,b.radius))){let C=Fu(a,b.phase),L=b.intensity*(.65+.5*C);h=Zi(h,b.x,b.y,b.z,b.radius,b.r,b.g,b.b,L,L*b.radius*.78/(1+M*14e-5))}}zi.length=h,h>ln&&zi.sort((g,b)=>b.score-g.score);let S=Math.min(h,ln);for(let g=0;g<S;g++){let b=zi[g],P=g*4;i[P+0]=b.x,i[P+1]=b.y,i[P+2]=b.z,i[P+3]=b.radius,s[P+0]=b.r,s[P+1]=b.g,s[P+2]=b.b,s[P+3]=b.intensity}return S}var m6=/^(?:NUKAGE[1-3]|FWATER[1-4]|SWATER[1-4]|LAVA[1-4]|BLOOD[1-3]|SLIME(?:0[1-9]|1[0-2]))$/;function Ki(e){return m6.test(e.toUpperCase())}var Hl=(e,t,n=!1)=>e&7|(n?8:0)|(t&255)<<8,p6=new Set([1,26,27,28,31,32,33,34,117,118]),h6=new Set([2,3,4,16,29,42,50,61,63,75,76,86,90,103,105,106,107,108,109,110,111,112,113,114,115,116]),S6=new Set([10,21,62,87,88,89,120,121,122,123]),g6=new Set([5,6,8,18,19,20,22,23,25,30,36,37,38,44,45,55,56,58,59,60,64,65,69,70,71,72,73,74,77,82,83,84,91,92,93,94,95,96,98,101,102,119,128,129,130,140]),b6=new Set([39,97,125,126]),v6=new Set([11,51,52,124]),x6=new Set([4,5,7,11,16]),_6=9;function ju(e){let t=new Uint8Array(e.sectors.length),n=new Uint8Array(e.lineDefs.length);for(let o=0;o<e.sectors.length;o++){let a=e.sectors[o].special;x6.has(a)&&(t[o]|=8),a===_6&&(t[o]|=16)}let r=new Map;for(let o=0;o<e.sectors.length;o++){let a=e.sectors[o].tag;if(a===0)continue;let i=r.get(a);i||r.set(a,i=[]),i.push(o)}for(let o=0;o<e.lineDefs.length;o++){let a=e.lineDefs[o],i=a.special;if(i===0)continue;if(b6.has(i)&&(n[o]|=32),v6.has(i)&&(n[o]|=64),p6.has(i)){n[o]|=1;let l=a.sideNum[1],c=l>=0?e.sideDefs[l]:void 0;c&&(t[c.sector]|=1);continue}let s=h6.has(i)?1:S6.has(i)?4:g6.has(i)?128:0;if(s)for(let l of r.get(a.tag)??[])t[l]|=s}return{sector:t,line:n}}function qu(e){let t=new Set(e),n=new Set;for(let r of t){if(!r.startsWith("SW1"))continue;let o="SW2"+r.slice(3);t.has(o)&&(n.add(r),n.add(o))}return n}var Xt=e=>-e,Wl=e=>e?36:32;function C6(e){let t=/^E(\d)M\d$/i.exec(e);if(t)return`SKY${t[1]}`;let n=/^MAP(\d{2})$/i.exec(e);if(n){let r=parseInt(n[1],10);return r<12?"SKY1":r<21?"SKY2":"SKY3"}return"SKY1"}function k6(e,t){let n=new Uint8Array(8192);for(let r=0;r<4096;r++)n[r*2+0]=t[r]??0,n[r*2+1]=255;return{name:e,width:64,height:64,data:n,masked:!1,leftOffset:0,topOffset:0,category:"flats"}}function N6(e){return e.startsWith("SW1")?"SW2"+e.slice(3):e.startsWith("SW2")?"SW1"+e.slice(3):null}var Ju=new WeakMap;function R6(e,t,n,r){let o=[],a=new Map,i=new Map,s=(h,f)=>{let S=h.get(f.name);return S===void 0&&(S=o.length,o.push(f),h.set(f.name,S)),S},l=h=>{let f=a.get(h);return f!==void 0?f:h==="F_SKY1"||e.checkNumForName(h)<0?-1:s(a,k6(h,e.lump(h)))},c=h=>s(i,h);for(let h of t.sectors)l(h.floorPic),l(h.ceilingPic);for(let h of t.sideDefs)for(let f of[h.topTexture,h.bottomTexture,h.midTexture]){if(f==="-")continue;let S=n.get(f);if(!S)continue;c(S);let g=N6(f);if(g){let b=n.get(g);b&&c(b)}}let u=C6(t.name),d=n.get(u)??n.get("SKY1");if(!d)throw new Error(`no sky texture (${u})`);let p=c(d),m=[];for(let h of yu(e,[...n.keys()])){let f=h.istexture?i:a;if(!h.names.some(g=>f.has(g)))continue;let S=h.names.map(g=>{if(h.istexture){let b=n.get(g);return b?c(b):-1}return l(g)});S.every(g=>g>=0)&&m.push({layers:S,speed:h.speed})}let v=xu(t),_={textures:o,flatLayerOf:a,wallLayerOf:i,cells:v,skyLayer:p,anims:m,scratch:new Float32Array(1<<17),liquidScratch:new Float32Array(8192),maskedScratch:new Float32Array(8192),skyScratch:new Float32Array(16384),surfaces:r?ju(t):null,switches:r?qu(n.keys()):new Set,staticLights:Ku(t,v),christmas:Uu(t,v)};return Ju.set(t,_),_}function Vl(e,t,n,r=!1){let o=Ju.get(t)??R6(e,t,n,r),{textures:a,flatLayerOf:i,wallLayerOf:s,cells:l,skyLayer:c,anims:u,surfaces:d,switches:p,staticLights:m,christmas:v}=o,_=Wl(r)/4,h=o.scratch,f=o.liquidScratch,S=o.maskedScratch,g=0,b=0,P=0,N=new Map,E=(K,k)=>{let I=K.length;for(;I<k;)I*=2;let A=new Float32Array(I);return A.set(K),A},M=(K,k,I,A,Y,ge,be,Ee,Z)=>{g+_>h.length&&(h=o.scratch=E(h,g+_)),h[g]=K,h[g+1]=k,h[g+2]=I,h[g+3]=A,h[g+4]=Y,h[g+5]=ge,h[g+6]=be,h[g+7]=Ee,r&&(h[g+8]=Z),g+=_},w=(K,k,I,A,Y,ge,be,Ee,Z)=>{b+_>f.length&&(f=o.liquidScratch=E(f,b+_)),f[b]=K,f[b+1]=k,f[b+2]=I,f[b+3]=A,f[b+4]=Y,f[b+5]=ge,f[b+6]=be,f[b+7]=Ee,r&&(f[b+8]=Z),b+=_;let te=N.get(ge);te?(K<te.minX&&(te.minX=K),K>te.maxX&&(te.maxX=K),k<te.minY&&(te.minY=k),k>te.maxY&&(te.maxY=k),I<te.minZ&&(te.minZ=I),I>te.maxZ&&(te.maxZ=I)):(te={sectorIndex:ge,minX:K,minY:k,minZ:I,maxX:K,maxY:k,maxZ:I},N.set(ge,te))},C=(K,k,I,A,Y,ge,be,Ee,Z)=>{P+_>S.length&&(S=o.maskedScratch=E(S,P+_)),S[P]=K,S[P+1]=k,S[P+2]=I,S[P+3]=A,S[P+4]=Y,S[P+5]=ge,S[P+6]=be,S[P+7]=Ee,r&&(S[P+8]=Z),P+=_},L=o.skyScratch,W=0,Q=(K,k,I)=>{if(W+3>L.length){let A=new Float32Array(L.length*2);A.set(L),L=o.skyScratch=A}L[W]=K,L[W+1]=k,L[W+2]=I,W+=3};for(let K=0;K<l.length;K++){let k=l[K];if(!k||k.length<3)continue;let I=Wr(t,K),A=t.sectors[I];if(!A)continue;let Y=I,ge=d?d.sector[I]:0;for(let[be,Ee,Z,te,Se]of[[A.floorPic,A.floorHeight,!1,1,ge],[A.ceilingPic,A.ceilingHeight,!0,2,ge&-25]]){if(be==="F_SKY1"){for(let Ie=1;Ie<k.length-1;Ie++){let Ke=Z?[k[Ie+1],k[Ie],k[0]]:[k[0],k[Ie],k[Ie+1]];for(let Me of Ke)Q(Me.x,Ee,Xt(Me.y))}continue}let D=i.get(be);if(D===void 0)continue;let ie=te===1&&Ki(be),ue=Hl(te,Se,ie),ke=ie?w:M;for(let Ie=1;Ie<k.length-1;Ie++){let Ke=Z?[k[Ie+1],k[Ie],k[0]]:[k[0],k[Ie],k[Ie+1]];for(let Me of Ke){let R=Xt(Me.y);ke(Me.x,Ee,R,Me.x/64,R/64,Y,D,2,ue)}}}}for(let K of t.segs){let k=t.lineDefs[K.lineDef];if(!k)continue;let I=t.sideDefs[k.sideNum[K.side]];if(!I)continue;let A=t.sectors[I.sector];if(!A)continue;let Y=k.sideNum[K.side^1],ge=Y>=0?t.sideDefs[Y]?.sector??-1:-1,be=ge>=0?t.sectors[ge]:void 0,Ee=t.vertexes[K.v1],Z=t.vertexes[K.v2];if(!Ee||!Z)continue;let te=Math.hypot(Z.x-Ee.x,Z.y-Ee.y);if(te===0)continue;let Se=I.sector,D=Au(Ee.x,Ee.y,Z.x,Z.y),ie=I.textureOffset+K.offset,ue=d?d.line[K.lineDef]|d.sector[I.sector]&133|(be?d.sector[ge]&133:0):0,ke=(Me,R,V,j,Pe)=>{if(R<=V)return;let de=n.get(Me);if(!de)return;let Ce=s.get(de.name);if(Ce===void 0)return;let qe=Hl(Pe,ue|(p.has(Me)?2:0)),Te=ie/de.width,H=(ie+te)/de.width,U=(j-R)/de.height,le=(j-V)/de.height,Le=Xt(Ee.y),Re=Xt(Z.y),Fe=Pe===4||de.masked?C:M;Fe(Ee.x,R,Le,Te,U,Se,Ce,D,qe),Fe(Z.x,V,Re,H,le,Se,Ce,D,qe),Fe(Z.x,R,Re,H,U,Se,Ce,D,qe),Fe(Ee.x,R,Le,Te,U,Se,Ce,D,qe),Fe(Ee.x,V,Le,Te,le,Se,Ce,D,qe),Fe(Z.x,V,Re,H,le,Se,Ce,D,qe)};if(!be){let Me=n.get(I.midTexture);if(Me){let R=k.flags&16?A.floorHeight+Me.height:A.ceilingHeight;ke(I.midTexture,A.ceilingHeight,A.floorHeight,R+I.rowOffset,6)}continue}let Ie=A.ceilingPic==="F_SKY1"&&be.ceilingPic==="F_SKY1";if(Ie&&A.ceilingHeight>be.ceilingHeight){let Me=Xt(Ee.y),R=Xt(Z.y),V=A.ceilingHeight,j=be.ceilingHeight;Q(Ee.x,V,Me),Q(Z.x,j,R),Q(Z.x,V,R),Q(Ee.x,V,Me),Q(Ee.x,j,Me),Q(Z.x,j,R)}else if(!Ie&&A.ceilingHeight>be.ceilingHeight&&I.topTexture!=="-"){let Me=n.get(I.topTexture);if(Me){let R=k.flags&8?A.ceilingHeight:be.ceilingHeight+Me.height;ke(I.topTexture,A.ceilingHeight,be.ceilingHeight,R+I.rowOffset,3)}}let Ke=A.floorPic==="F_SKY1"&&be.floorPic==="F_SKY1";if(Ke&&A.floorHeight<be.floorHeight){let Me=Xt(Ee.y),R=Xt(Z.y),V=be.floorHeight,j=A.floorHeight;Q(Ee.x,V,Me),Q(Z.x,j,R),Q(Z.x,V,R),Q(Ee.x,V,Me),Q(Ee.x,j,Me),Q(Z.x,j,R)}else if(!Ke&&A.floorHeight<be.floorHeight&&I.bottomTexture!=="-"&&n.get(I.bottomTexture)){let R=Ie?be.ceilingHeight:A.ceilingHeight,V=k.flags&16?R:be.floorHeight;ke(I.bottomTexture,be.floorHeight,A.floorHeight,V+I.rowOffset,5)}if(I.midTexture!=="-"){let Me=n.get(I.midTexture);if(Me){let R=Math.min(A.ceilingHeight,be.ceilingHeight),V=Math.max(A.floorHeight,be.floorHeight),j=(k.flags&16?V+Me.height:R)+I.rowOffset;ke(I.midTexture,Math.min(R,j),Math.max(V,j-Me.height),j,4)}}}let he=g+b+P;he>h.length&&(h=o.scratch=E(h,he)),b>0&&h.set(f.subarray(0,b),g),P>0&&h.set(S.subarray(0,P),g+b);let ne=[...N.values()];return{vertices:h.subarray(0,he),count:he/_,opaqueCount:g/_,liquidCount:b/_,maskedCount:P/_,liquidBounds:ne,skyVertices:L.subarray(0,W),skyCount:W/3,textures:a,skyLayer:c,anims:u,staticLights:m,christmas:v}}function e1(e,t){let n=!1;for(let r=0;r<e.length;r++){let o=e[r],a=t[r],i=o.floorHeight/65536,s=o.ceilingHeight/65536;(a.floorHeight!==i||a.ceilingHeight!==s||a.floorPic!==o.floorPic||a.ceilingPic!==o.ceilingPic)&&(a.floorHeight=i,a.ceilingHeight=s,a.floorPic=o.floorPic,a.ceilingPic=o.ceilingPic,n=!0)}return n}function F6(){return{rotate:!1,lump:new Array(8).fill(-1),flip:new Array(8).fill(!1),height:new Array(8).fill(0),topOffset:new Array(8).fill(0)}}function Ua(e){let t=e.checkNumForName("S_START"),n=e.checkNumForName("S_END");if(t<0||n<0)throw new Error("WAD has no S_START/S_END");let r=new Map,o=new Map,a=(s,l,c,u,d,p,m)=>{if(l>=29||c>8)throw new Error(`bad sprite frame chars in ${e.lumps[u].name}`);let v=r.get(s);v||(v=new Map,r.set(s,v));let _=v.get(l);_||(_=F6(),v.set(l,_));let h=o.get(s);if(h||(h=new Set,o.set(s,h)),c===0){if(_.rotate)throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);h.add(l),_.rotate=!1;for(let S=0;S<8;S++)_.lump[S]=u,_.flip[S]=d,_.height[S]=p,_.topOffset[S]=m;return}if(h.has(l))throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);_.rotate=!0;let f=c-1;if(_.lump[f]!==-1)throw new Error(`${s} frame ${String.fromCharCode(65+l)} rot ${c}: two lumps mapped`);_.lump[f]=u,_.flip[f]=d,_.height[f]=p,_.topOffset[f]=m};for(let s=t+1;s<n;s++){let l=e.lumps[s].name;if(l.length<6)continue;let c=e.lumpNum(s),u=new DataView(c.buffer,c.byteOffset,c.byteLength),d=c.byteLength>=8?u.getInt16(2,!0):0,p=c.byteLength>=8?u.getInt16(6,!0):0,m=l.slice(0,4);a(m,l.charCodeAt(4)-65,l.charCodeAt(5)-48,s,!1,d,p),l.length>=8&&a(m,l.charCodeAt(6)-65,l.charCodeAt(7)-48,s,!0,d,p)}let i=new Map;for(let[s,l]of r){let c=Math.max(...l.keys()),u=[];for(let d=0;d<=c;d++){let p=l.get(d);if(!p)throw new Error(`${s}: frame ${String.fromCharCode(65+d)} missing`);if(p.rotate){for(let m=0;m<8;m++)if(p.lump[m]===-1)throw new Error(`${s}: frame ${String.fromCharCode(65+d)} missing rotation ${m+1}`)}u.push(p)}i.set(s,{name:s,frames:u})}return i}function U6(e,t){let n=Math.PI*2,r=t-e+n/8*4.5;return r=(r%n+n)%n,Math.floor(r/n*8)&7}var Zr=[1,-1,1,-1,1,1,-1,1,1,-1,1,1,1,-1,1,1,1,-1,-1,-1,-1,1,-1,-1,1,1,1,1,-1,1,-1,1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,1,1,-1,1,-1,-1],G6=26/32,t1=Zr.map((e,t)=>{let n=0;for(;Zr[(t-n+Zr.length)%Zr.length]===-1;)n++;return 1-n}),n1=Zr.map((e,t)=>{let n=0;for(;Zr[(t-n+Zr.length)%Zr.length]===-1;)n++;return Number(Math.pow(G6,1+n).toFixed(4))}),H6=q.MF_NOGRAVITY|q.MF_MISSILE|q.MF_SPAWNCEILING;function Zl(e){return!(e.player||e.removed||e.state===0||e.flags&q.MF_NOSECTOR)}function B6(e,t,n){if(e.flags&H6||e.type===oe.MT_BLOOD||e.z>e.floorZ)return 0;let r=Math.max(0,t-n);if(r===0)return 0;let o=e.z/65536,a=e.ceilingZ/65536,i=Math.max(0,a-(o+n));return Math.min(r,i)}function r1(e,t,n,r,o,a,i,s,l){let c=0,u=[];for(let p of e){let m=p.thingList;for(;m;){if(!Zl(m)){m=m.snext;continue}let v=Tt[m.state],h=t.get(ir[v.sprite])?.frames[v.frame];if(!h){m=m.snext;continue}let f=h.rotate?U6(m.angle/4294967296*Math.PI*2,Math.atan2(m.y-a,m.x-o)):0,S=h.lump[f],g=S>=0?r(n.lumps[S].name):void 0;if(g===void 0){S>=0&&l&&l(S,n.lumps[S].name),m=m.snext;continue}let b=m.x/65536,P=m.z/65536+B6(m,h.height[f],h.topOffset[f]),N=Xt(m.y/65536),E=m.flags&q.MF_COUNTKILL?2:m.flags&q.MF_SPECIAL?3:4,M=(m.flags&q.MF_SHADOW)!==0,w=(h.flip[f]?1:0)|(M?2:0)|E<<2|f<<5|m.type<<8,C=v.fullbright?-1:Math.max(0,Math.min(15,(m.sector?.lightLevel??255)>>4));if(M){let L=(m.x-o)/65536,W=(m.y-a)/65536;u.push({x:b,y:P,z:N,layer:g,flags:w,light:C,distSq:L*L+W*W})}else if(c<s){let L=c*6;i[L+0]=b,i[L+1]=P,i[L+2]=N,i[L+3]=g,i[L+4]=w,i[L+5]=C,c++}m=m.snext}}let d=0;if(u.length>0&&c<s){u.sort((m,v)=>v.distSq-m.distSq);let p=Math.min(u.length,s-c);for(let m=0;m<p;m++){let v=u[m],_=(c+m)*6;i[_+0]=v.x,i[_+1]=v.y,i[_+2]=v.z,i[_+3]=v.layer,i[_+4]=v.flags,i[_+5]=v.light}d=p}return{opaqueCount:c,fuzzCount:d}}function Kl(e,t,n,r){let o=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,r*o,-1,0,0,r*n*o,0])}function Yl(e,t,n,r){let o=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,(r+n)*o,-1,0,0,2*r*n*o,0])}function jl(e,t,n){let r=a1(W6(e,t)),o=a1(o1(n,r)),a=o1(r,o);return new Float32Array([o[0],a[0],r[0],0,o[1],a[1],r[1],0,o[2],a[2],r[2],0,-zl(o,e),-zl(a,e),-zl(r,e),1])}function ql(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++)for(let o=0;o<4;o++)n[r*4+o]=e[o]*t[r*4]+e[4+o]*t[r*4+1]+e[8+o]*t[r*4+2]+e[12+o]*t[r*4+3];return n}var W6=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],zl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],o1=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function a1(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var Bn=320,In=200,Wo=168,V6=100,Z6=1.2,Ga=4/3;function i1(e){let t=e.damageCount,n=e.powers[1]|0;if(n>0){let o=12-(n>>6);o>t&&(t=o)}if(t>0){let o=t+7>>3;return o>=8&&(o=7),o+1}if(e.bonusCount>0){let o=e.bonusCount+7>>3;return o>=4&&(o=3),o+9}let r=e.powers[3]|0;return r>128||r>0&&(r&8)!==0?13:0}function ji(e,t,n){let r=Math.max(1,e),o=Math.max(1,t),a=r/o,i=n?Wo:In,s=i/In,l,c,u;a>=Ga?(c=o,l=o*Ga,u=0):(l=r,c=r/Ga,u=(o-c)*.5);let d=0,p=Math.max(0,Math.min(o-1,Math.round(u))),m=r,v=Math.max(1,Math.min(o-p,Math.round(c*s))),_=m/v,h=i*.5/(Bn*.5),f=h*_*Z6;return{vpX:d,vpY:p,vpW:m,vpH:v,vpAspect:_,tanHalfX:f,tanHalfY:h,hudScaleX:l/r,hudScaleY:c/o,viewOffsetY:p/o,viewScaleY:v/o}}function s1(e,t,n,r=In-Wo){if(!t||n<=0||r<=0||e>=1-1e-6)return[];let o=Bn*.5*(1/Math.max(1e-4,e)-1),a=Math.ceil((o+.001)/n),i=[];for(let s=0;s<a;s++)i.push({side:"left",x:-(s+1)*n,y:Wo,w:n,h:r});for(let s=0;s<a;s++)i.push({side:"right",x:Bn+s*n,y:Wo,w:n,h:r});return i}function l1(e,t,n,r){let o=n?Wo/2-V6:0,a=n?Wo:In,i=e.powers[2]|0,s=i>128||i>0&&(i&8)!==0,l;if(r>=0)l=r;else if(Tt[t.state]?.fullbright)l=0;else{let c=e.mo?.sector?.lightLevel??255,d=(15-Math.max(0,Math.min(15,(c>>4)+e.extraLight)))*4;l=Math.max(0,Math.min(31,d-23))}return{x:t.sx/65536,y:t.sy/65536+o,clipBottom:a,cmapRow:l,fuzz:s}}function c1(e,t,n,r,o){if(n<=0||r<=0)return null;if(o===void 0||t+r<=o)return{x:e,y:t,w:n,h:r,vMax:1};if(t>=o)return null;let a=o-t;return{x:e,y:t,w:n,h:a,vMax:a/r}}var _r=null;function u1(e){_r=e}function z(e,t){_r?.startSound(e,t)}function f1(e){_r?.stopSound?.(e)}function so(e){_r?.updateSounds?.(e)}function Ha(e){_r?.start?.(e)}function d1(){_r?.pauseSound?.()}function m1(){_r?.resumeSound?.()}function Vo(e,t){_r?.changeMusic(e,t)}function p1(){_r?.stopMusic()}var Ba=35,z6=9,K6=[30,75,120,90,165,180,180,30,165],Y6=[90,90,90,120,90,360,240,30,170],j6=[90,45,90,150,90,90,165,30,135],q6=[K6,Y6,j6],X6=[30,90,120,120,90,150,120,120,270,90,210,150,150,150,210,150,420,150,210,150,240,150,180,150,150,300,330,420,300,180,120,30];function g1(e){let t=/^E(\d)M(\d)$/i.exec(e);if(t){let r=parseInt(t[1],10),o=parseInt(t[2],10);return q6[r-1]?.[o-1]??0}let n=/^MAP(\d\d)$/i.exec(e);if(n){let r=parseInt(n[1],10);return X6[r-1]??0}return 0}function b1(e,t){let n=/^E(\d)M(\d)$/i.exec(e);if(n){let o=parseInt(n[1],10),a=parseInt(n[2],10);return t?`E${o}M9`:a===9?`E${o}M${o===1?4:o===2?6:o===3?7:o===4?3:4}`:a===8?`E${o}M1`:`E${o}M${a+1}`}let r=/^MAP(\d\d)$/i.exec(e);if(r){let o=parseInt(r[1],10);if(t){if(o===15)return"MAP31";if(o===31)return"MAP32"}return o===31||o===32?"MAP16":`MAP${String(o+1).padStart(2,"0")}`}return e}function es(e,t){return Math.floor(100*e/Math.max(1,t))}var h1=2,qi=50,Zo=50,Xi=16,$i=168,$6=4,Q6=[[185,164],[148,143],[69,122],[209,102],[116,89],[166,55],[71,56],[135,29],[71,24]],Qi=[[224,104],[184,160],[112,136],[72,112],[88,96],[64,48],[192,40],[136,16],[80,16],[64,24]],S1=Ba/3|0,v1=3,Ji=e=>e<10?"0"+e:""+e;function x1(){let e=["WIMAP0","WIF","WIENTER","WIOSTK","WIOSTI","WISCRT2","WITIME","WIPAR","WIPCNT","WICOLON","WIMINUS","WISUCKS","WISPLAT","WIURH0","WIURH1"];for(let t=0;t<=9;t++)e.push("WINUM"+t);for(let t=0;t<z6;t++)e.push("WILV0"+t);for(let t=0;t<Qi.length;t++)for(let n=0;n<v1;n++)e.push("WIA0"+Ji(t)+Ji(n));return e}function _1(){let e=Qi.map(()=>({ctr:-1,nexttic:0})),t=0,n="stat",r=!1,o=0,a=0,i=!1,s=!1,l=0,c=0,u=0,d=0,p=0,m=1,v=Ba,_=-1,h=-1,f=-1,S=-1,g=-1,b=0,P=!0,N={done:!1,start:L,tick:ne,advance:W,draw:K};function E(){for(let Z=0;Z<e.length;Z++)e[Z].ctr=-1,e[Z].nexttic=t+1+Z*7%S1}function M(){for(let Z of e)t>=Z.nexttic&&(++Z.ctr>=v1&&(Z.ctr=0),Z.nexttic=t+S1)}function w(){n="stat",r=!1,m=1,_=h=f=S=g=-1,v=Ba,E()}function C(){n="next",r=!1,b=$6*Ba,E()}function L(Z){o=Z.last,a=Z.next,i=Z.episodeEnd??!1,s=Z.didsecret??!1,l=Z.kills,c=Z.items,u=Z.secret,d=Z.time,p=Z.par,t=0,N.done=!1,w()}function W(){r=!0}function Q(){M(),r&&m!==10&&(r=!1,_=l,h=c,f=u,S=d,g=p,z(null,"sfx_barexp"),m=10),m===2?(_+=2,t&3||z(null,"sfx_pistol"),_>=l&&(_=l,z(null,"sfx_barexp"),m++)):m===4?(h+=2,t&3||z(null,"sfx_pistol"),h>=c&&(h=c,z(null,"sfx_barexp"),m++)):m===6?(f+=2,t&3||z(null,"sfx_pistol"),f>=u&&(f=u,z(null,"sfx_barexp"),m++)):m===8?(t&3||z(null,"sfx_pistol"),S+=3,S>=d&&(S=d),g+=3,g>=p&&(g=p,S>=d&&(z(null,"sfx_barexp"),m++))):m===10?r&&(z(null,"sfx_sgcock"),i?(n="done",N.done=!0):C()):m&1&&(--v||(m++,v=Ba,m===2?_=0:m===4?h=0:m===6?f=0:m===8&&(S=0,g=0)))}function he(){M(),!--b||r?(n="done",N.done=!0):P=(b&31)<20}function ne(){t++,n==="stat"?Q():n==="next"&&he()}function K(Z){let te=[{name:"WIMAP0",x:0,y:0}];for(let Se=0;Se<e.length;Se++)e[Se].ctr>=0&&te.push({name:"WIA0"+Ji(Se)+Ji(e[Se].ctr),x:Qi[Se][0],y:Qi[Se][1]});return n==="next"?Ee(te,Z):ge(te,Z),te}function k(Z,te,Se,D){let ie=te.get(Se),ue=ie?ie.width:0,ke=ie?ie.height:0;return Z.push({name:Se,x:(320-ue)/2|0,y:D}),ke}function I(Z,te,Se,D,ie,ue){let ke=te.get("WINUM0")?.width??0;if(ue<0)if(ie===0)ue=1;else{ue=0;let Ke=ie;for(;Ke;)Ke=Ke/10|0,ue++}let Ie=ie<0;for(Ie&&(ie=-ie);ue-- >0;)Se-=ke,Z.push({name:"WINUM"+ie%10,x:Se,y:D}),ie=ie/10|0;return Ie&&(Se-=8,Z.push({name:"WIMINUS",x:Se,y:D})),Se}function A(Z,te,Se,D,ie){ie<0||(Z.push({name:"WIPCNT",x:Se,y:D}),I(Z,te,Se,D,ie,-1))}function Y(Z,te,Se,D,ie){if(ie<0)return;let ue=te.get("WICOLON")?.width??0;if(ie<=3599){let ke=1;do{let Ie=(ie/ke|0)%60;Se=I(Z,te,Se,D,Ie,2)-ue,ke*=60,(ke===60||(ie/ke|0)>0)&&Z.push({name:"WICOLON",x:Se,y:D})}while((ie/ke|0)>0)}else{let ke=te.get("WISUCKS")?.width??0;Z.push({name:"WISUCKS",x:Se-ke,y:D})}}function ge(Z,te){let D=3*(te.get("WINUM0")?.height??0)/2|0,ie=h1,ue=k(Z,te,"WILV0"+o,ie);ie+=5*ue/4|0,k(Z,te,"WIF",ie);let ke=320-qi;Z.push({name:"WIOSTK",x:qi,y:Zo}),A(Z,te,ke,Zo,_),Z.push({name:"WIOSTI",x:qi,y:Zo+D}),A(Z,te,ke,Zo+D,h),Z.push({name:"WISCRT2",x:qi,y:Zo+2*D}),A(Z,te,ke,Zo+2*D,f),Z.push({name:"WITIME",x:Xi,y:$i}),Y(Z,te,160-Xi,$i,S),Z.push({name:"WIPAR",x:160+Xi,y:$i}),Y(Z,te,320-Xi,$i,g)}function be(Z,te,Se,D){let[ie,ue]=Q6[Se];for(let ke of D){let Ie=te.get(ke);if(!Ie)continue;let Ke=ie-Ie.leftOffset,Me=ue-Ie.topOffset;if(Ke>=0&&Ke+Ie.width<320&&Me>=0&&Me+Ie.height<200){Z.push({name:ke,x:ie,y:ue});return}}}function Ee(Z,te){let Se=o===8?a-1:o;for(let ue=0;ue<=Se;ue++)be(Z,te,ue,["WISPLAT"]);s&&be(Z,te,8,["WISPLAT"]),P&&be(Z,te,a,["WIURH0","WIURH1"]);let D=h1,ie=k(Z,te,"WIENTER",D);D+=5*ie/4|0,k(Z,te,"WILV0"+a,D)}return N}var Xl=`Once you beat the big badasses and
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
sequel, Inferno!`,J6=`You've done it! The hideous cyber-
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
DOOM! -- Inferno.`,eh=`The loathsome spiderdemon that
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
door with you ...`,th=`the spider mastermind must have sent forth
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

next stop, hell on earth!`,nh=[Xl,J6,eh,th],y1=["FLOOR4_8","SFLR6_1","MFLR8_4","MFLR8_3"];function P1(){return[...y1]}function A1(){return["HELP2","CREDIT","VICTORY2","ENDPIC"]}function T1(){let e=0,t=0,n=!1,r="FLOOR4_8",o="HELP2",a=Xl,i=!1;function s(){let c=Math.floor((t-10)/3);return c<=0?0:c>a.length?a.length:c}function l(){e=1,t=0,i=!0}return{get stage(){return e},get count(){return t},get done(){return n},get flat(){return r},get splash(){return o},get text(){return a},get visibleChars(){return s()},start(c={}){let u=Math.max(1,Math.min(4,c.episode??1)),d=c.shareware??!0;e=0,t=0,n=!1,i=!1,a=nh[u-1]??Xl,r=y1[u-1]??"FLOOR4_8",u===1?o=d?"HELP2":"CREDIT":u===2?o="VICTORY2":u===4?o="ENDPIC":o="CREDIT"},tick(){n||(t++,e===0&&t>a.length*3+250&&l())},advance(){n||(e===0?s()<a.length?t=10+a.length*3:l():n=!0)},consumeWipe(){return i?(i=!1,!0):!1},draw(c){if(e===1)return[{name:c.has(o)?o:c.has("CREDIT")?"CREDIT":"HELP2",x:0,y:0}];let u=[],d=c.has(r)?r:"FLOOR4_8";if(c.has(d))for(let _=0;_<200;_+=64)for(let h=0;h<320;h+=64)u.push({name:d,x:h,y:_});let p=10,m=10,v=s();for(let _=0;_<v;_++){let h=a[_];if(h===`
`){p=10,m+=11;continue}let f=h.toUpperCase().charCodeAt(0);if(f<33||f>95){p+=4;continue}let S=`STCFN${String(f).padStart(3,"0")}`,g=c.get(S);if(!g){p+=4;continue}p+g.width>320||(u.push({name:S,x:p,y:m}),p+=g.width)}return u}}}var $l=21,Wa=0,Va=$l-1,zr=10,Ql=40,rh=8,Jl=2*Math.PI/65536,oh=75,ts=oh*Math.PI/180,w1=200;function sr(e){let t=Math.round(e);return t<Wa?Wa:t>Va?Va:t}function Za(e){let t=sr(e);return Ql*Math.pow(10,(t-zr)/10)}function M1(e){return`${(Za(e)/Ql).toFixed(1)}X`}function e0(e){return`${(Za(e)/Ql).toFixed(1)}\xD7`}function lo(e){return Number.isFinite(e)?e<-ts?-ts:e>ts?ts:e:0}function co(e){return e===0?0:Math.round(Math.tan(lo(e))*65536)|0}var ns=class{_sensitivity=zr;_mouseMove=!0;_verticalLook=!1;_invertY=!1;turnAccum=0;forwardAccum=0;pitchAccum=0;get sensitivity(){return this._sensitivity}get factor(){return Za(this._sensitivity)}get mouseMove(){return this._mouseMove}get verticalLook(){return this._verticalLook}get invertY(){return this._invertY}get yAxisMode(){return this._verticalLook?"look":this._mouseMove?"move":"off"}setSensitivity(t){this._sensitivity=sr(t)}setMouseMove(t){this._mouseMove=t,t&&(this._verticalLook=!1),this.forwardAccum=0,this.pitchAccum=0}setVerticalLook(t){this._verticalLook=t,t&&(this._mouseMove=!1),this.forwardAccum=0,this.pitchAccum=0}setInvertY(t){this._invertY=t}onMouseMove(t,n){if(Math.abs(t)>w1||Math.abs(n)>w1)return;let r=this.factor;if(this.turnAccum-=t*r,this._verticalLook){let o=this._invertY?1:-1;this.pitchAccum+=n*o*r*Jl}else this._mouseMove&&(this.forwardAccum-=n*(r/rh))}clearAccumulators(){this.turnAccum=0,this.forwardAccum=0,this.pitchAccum=0}drainTic(t){let n=Math.round(this.turnAccum)||0,r=Math.max(-32768,Math.min(32767,n))||0;this.turnAccum=n===r?this.turnAccum-r:0;let o=0;if(this._mouseMove){let i=Math.round(this.forwardAccum)||0;o=Math.max(-t,Math.min(t,i))||0,this.forwardAccum=i===o?this.forwardAccum-o:0}else this.forwardAccum=0;let a=this._verticalLook?this.pitchAccum:0;return this.pitchAccum=0,{angleTurn:r,forwardMove:o,pitchDelta:a}}};var rs="webgpu-doom:options:v1",t0="webgpu-doom:controls:v1",n0="webgpu-doom:render-pack:v1",os="webgpu-doom:filter-config:v1",as="webgpu-doom:water-pbr:v1",r0="webgpu-doom:automap:v1",o0="webgpu-doom:touch:v1",ah=Object.freeze({options:rs,controls:t0,renderPack:n0,filters:os,waterPbr:as,automap:r0,touch:o0}),j9=Object.freeze(Object.values(ah));function ih(e){if(!e||typeof e!="object"&&typeof e!="function")return!1;let t=e;return typeof t.getItem=="function"&&typeof t.setItem=="function"&&typeof t.removeItem=="function"}function It(){try{let e=globalThis;if(typeof e.document>"u")return null;let t=e.localStorage;return ih(t)?t:null}catch{return null}}function Ya(e,t=It()){if(!t)return null;try{let n=t.getItem(e);return typeof n=="string"?n:null}catch{return null}}function zo(e,t=It()){let n=Ya(e,t);if(n===null)return null;try{return JSON.parse(n)}catch{return null}}function lr(e,t,n=It()){if(!n)return!1;try{return n.setItem(e,JSON.stringify(t)),!0}catch{return!1}}var is=e=>e&&typeof e=="object"&&!Array.isArray(e)?e:null,yr=(e,t)=>typeof e=="boolean"?e:t,ss=Object.freeze({alwaysRun:!1,mouseSens:zr,mouseMove:!0,verticalLook:!1,invertMouseY:!1,autoAim:!0,crosshair:!1});function E1(e){let t=ss,n=is(e);if(!n)return{...t};let r=n.mouseSens,o=typeof r=="number"&&Number.isFinite(r)?sr(r):t.mouseSens,a=yr(n.verticalLook,t.verticalLook),i=a?!1:yr(n.mouseMove,t.mouseMove);return{alwaysRun:yr(n.alwaysRun,t.alwaysRun),mouseSens:o,mouseMove:i,verticalLook:a,invertMouseY:yr(n.invertMouseY,t.invertMouseY),autoAim:yr(n.autoAim,t.autoAim),crosshair:yr(n.crosshair,t.crosshair)}}function L1(e){let t=ss;return e.alwaysRun===t.alwaysRun&&e.mouseSens===t.mouseSens&&e.mouseMove===t.mouseMove&&e.verticalLook===t.verticalLook&&e.invertMouseY===t.invertMouseY&&e.autoAim===t.autoAim&&e.crosshair===t.crosshair}function C1(e=It()){return E1(zo(t0,e))}function k1(e,t=It()){return lr(t0,{v:1,...E1(e)},t)}var a0=/^[a-z0-9][a-z0-9_-]*$/;function N1(e){let t=is(e),n=t?t.id:e;if(typeof n!="string")return null;let r=n.trim();return r.length>0&&r.length<=64&&a0.test(r)?r:null}function R1(e=It()){return N1(zo(n0,e))}function ls(e,t=It()){let n=N1(e);return n===null?!1:lr(n0,{v:1,id:n},t)}var sh=Object.freeze({followMode:!0,grid:!1});function I1(e){let t=sh,n=is(e);return n?{followMode:yr(n.followMode,t.followMode),grid:yr(n.grid,t.grid)}:{...t}}function O1(e=It()){return I1(zo(r0,e))}function D1(e,t=It()){return lr(r0,{v:1,...I1(e)},t)}var za=.25,Ka=1,F1=.05,U1=.7,cs=Object.freeze({mode:"auto",opacity:U1,leftHanded:!1});function us(e){if(!Number.isFinite(e))return U1;let t=e<za?za:e>Ka?Ka:e;return Math.round(t*20)/20}function G1(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="auto"?"auto":t==="on"||t==="1"||t==="true"||t==="yes"?"on":t==="off"||t==="0"||t==="false"||t==="no"?"off":null}function H1(e){let t=new URLSearchParams(e);if(!t.has("touch"))return null;let n=t.get("touch");return n===null||n.trim()===""?"on":G1(n)}function B1(e){let t=cs,n=is(e);if(!n)return{...t};let r=G1(n.mode)??t.mode,o=typeof n.opacity=="number"&&Number.isFinite(n.opacity)?us(n.opacity):t.opacity;return{mode:r,opacity:o,leftHanded:yr(n.leftHanded,t.leftHanded)}}function W1(e){let t=cs;return e.mode===t.mode&&Math.abs(e.opacity-t.opacity)<1e-6&&e.leftHanded===t.leftHanded}function V1(e=It()){return B1(zo(o0,e))}function Z1(e,t=It()){return lr(o0,{v:1,...B1(e)},t)}var cr=Object.freeze({sfxVol:8,musVol:8,screenSize:7,messagesOn:!0,detail:0,gamma:0}),ja=(e,t,n,r)=>{if(typeof e!="number"||!Number.isFinite(e))return r;let o=Math.round(e);return o<t?t:o>n?n:o};function fs(e){if(!e||typeof e!="object")return{...cr};let t=e;return{sfxVol:ja(t.sfxVol,0,15,cr.sfxVol),musVol:ja(t.musVol,0,15,cr.musVol),screenSize:ja(t.screenSize,0,8,cr.screenSize),messagesOn:typeof t.messagesOn=="boolean"?t.messagesOn:cr.messagesOn,detail:ja(t.detail,0,1,cr.detail),gamma:ja(t.gamma,0,4,cr.gamma)}}function z1(){return It()}function K1(e=z1()){let t=zo(rs,e);return t===null?{...cr}:fs(t)}function Y1(e,t=z1()){lr(rs,fs(e),t)}var mt=new Int32Array([25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3541,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5748,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22433,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30426,30471,30515,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36555,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40300,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47860,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50065,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53911,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54308,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64601,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65534,65534,65534,65533,65533,65532,65532,65531,65531,65530,65530,65529,65528,65527,65527,65526,65525,65524,65523,65522,65521,65520,65519,65518,65516,65515,65514,65513,65511,65510,65508,65507,65505,65504,65502,65501,65499,65497,65496,65494,65492,65490,65488,65486,65484,65482,65480,65478,65476,65474,65472,65470,65467,65465,65463,65460,65458,65455,65453,65450,65448,65445,65442,65440,65437,65434,65431,65429,65426,65423,65420,65417,65414,65411,65408,65404,65401,65398,65395,65391,65388,65385,65381,65378,65374,65371,65367,65363,65360,65356,65352,65349,65345,65341,65337,65333,65329,65325,65321,65317,65313,65309,65305,65300,65296,65292,65287,65283,65279,65274,65270,65265,65260,65256,65251,65246,65242,65237,65232,65227,65222,65217,65212,65207,65202,65197,65192,65187,65182,65177,65171,65166,65161,65155,65150,65144,65139,65133,65128,65122,65117,65111,65105,65099,65094,65088,65082,65076,65070,65064,65058,65052,65046,65040,65033,65027,65021,65015,65008,65002,64995,64989,64982,64976,64969,64963,64956,64949,64943,64936,64929,64922,64915,64908,64902,64895,64887,64880,64873,64866,64859,64852,64844,64837,64830,64822,64815,64808,64800,64793,64785,64777,64770,64762,64754,64747,64739,64731,64723,64715,64707,64699,64691,64683,64675,64667,64659,64651,64642,64634,64626,64617,64609,64600,64592,64584,64575,64566,64558,64549,64540,64532,64523,64514,64505,64496,64487,64478,64469,64460,64451,64442,64433,64424,64414,64405,64396,64387,64377,64368,64358,64349,64339,64330,64320,64310,64301,64291,64281,64271,64261,64252,64242,64232,64222,64212,64202,64192,64181,64171,64161,64151,64140,64130,64120,64109,64099,64088,64078,64067,64057,64046,64035,64025,64014,64003,63992,63981,63971,63960,63949,63938,63927,63915,63904,63893,63882,63871,63859,63848,63837,63825,63814,63803,63791,63779,63768,63756,63745,63733,63721,63709,63698,63686,63674,63662,63650,63638,63626,63614,63602,63590,63578,63565,63553,63541,63528,63516,63504,63491,63479,63466,63454,63441,63429,63416,63403,63390,63378,63365,63352,63339,63326,63313,63300,63287,63274,63261,63248,63235,63221,63208,63195,63182,63168,63155,63141,63128,63114,63101,63087,63074,63060,63046,63032,63019,63005,62991,62977,62963,62949,62935,62921,62907,62893,62879,62865,62850,62836,62822,62808,62793,62779,62764,62750,62735,62721,62706,62692,62677,62662,62648,62633,62618,62603,62588,62573,62558,62543,62528,62513,62498,62483,62468,62453,62437,62422,62407,62391,62376,62360,62345,62329,62314,62298,62283,62267,62251,62236,62220,62204,62188,62172,62156,62141,62125,62108,62092,62076,62060,62044,62028,62012,61995,61979,61963,61946,61930,61913,61897,61880,61864,61847,61831,61814,61797,61780,61764,61747,61730,61713,61696,61679,61662,61645,61628,61611,61594,61577,61559,61542,61525,61507,61490,61473,61455,61438,61420,61403,61385,61367,61350,61332,61314,61297,61279,61261,61243,61225,61207,61189,61171,61153,61135,61117,61099,61081,61062,61044,61026,61007,60989,60971,60952,60934,60915,60897,60878,60859,60841,60822,60803,60785,60766,60747,60728,60709,60690,60671,60652,60633,60614,60595,60576,60556,60537,60518,60499,60479,60460,60441,60421,60402,60382,60363,60343,60323,60304,60284,60264,60244,60225,60205,60185,60165,60145,60125,60105,60085,60065,60045,60025,60004,59984,59964,59944,59923,59903,59883,59862,59842,59821,59801,59780,59759,59739,59718,59697,59677,59656,59635,59614,59593,59572,59551,59530,59509,59488,59467,59446,59425,59404,59382,59361,59340,59318,59297,59276,59254,59233,59211,59190,59168,59146,59125,59103,59081,59059,59038,59016,58994,58972,58950,58928,58906,58884,58862,58840,58818,58795,58773,58751,58729,58706,58684,58662,58639,58617,58594,58572,58549,58527,58504,58481,58459,58436,58413,58390,58367,58345,58322,58299,58276,58253,58230,58207,58183,58160,58137,58114,58091,58067,58044,58021,57997,57974,57950,57927,57903,57880,57856,57833,57809,57785,57762,57738,57714,57690,57666,57642,57618,57594,57570,57546,57522,57498,57474,57450,57426,57402,57377,57353,57329,57304,57280,57255,57231,57206,57182,57157,57133,57108,57083,57059,57034,57009,56984,56959,56935,56910,56885,56860,56835,56810,56785,56760,56734,56709,56684,56659,56633,56608,56583,56557,56532,56507,56481,56456,56430,56404,56379,56353,56328,56302,56276,56250,56225,56199,56173,56147,56121,56095,56069,56043,56017,55991,55965,55938,55912,55886,55860,55833,55807,55781,55754,55728,55701,55675,55648,55622,55595,55569,55542,55515,55489,55462,55435,55408,55381,55354,55327,55300,55274,55246,55219,55192,55165,55138,55111,55084,55056,55029,55002,54974,54947,54920,54892,54865,54837,54810,54782,54755,54727,54699,54672,54644,54616,54588,54560,54533,54505,54477,54449,54421,54393,54365,54337,54308,54280,54252,54224,54196,54167,54139,54111,54082,54054,54026,53997,53969,53940,53911,53883,53854,53826,53797,53768,53739,53711,53682,53653,53624,53595,53566,53537,53508,53479,53450,53421,53392,53363,53334,53304,53275,53246,53216,53187,53158,53128,53099,53069,53040,53010,52981,52951,52922,52892,52862,52832,52803,52773,52743,52713,52683,52653,52624,52594,52564,52534,52503,52473,52443,52413,52383,52353,52322,52292,52262,52231,52201,52171,52140,52110,52079,52049,52018,51988,51957,51926,51896,51865,51834,51803,51773,51742,51711,51680,51649,51618,51587,51556,51525,51494,51463,51432,51401,51369,51338,51307,51276,51244,51213,51182,51150,51119,51087,51056,51024,50993,50961,50929,50898,50866,50834,50803,50771,50739,50707,50675,50644,50612,50580,50548,50516,50484,50452,50420,50387,50355,50323,50291,50259,50226,50194,50162,50129,50097,50065,50032,5e4,49967,49935,49902,49869,49837,49804,49771,49739,49706,49673,49640,49608,49575,49542,49509,49476,49443,49410,49377,49344,49311,49278,49244,49211,49178,49145,49112,49078,49045,49012,48978,48945,48911,48878,48844,48811,48777,48744,48710,48676,48643,48609,48575,48542,48508,48474,48440,48406,48372,48338,48304,48271,48237,48202,48168,48134,48100,48066,48032,47998,47963,47929,47895,47860,47826,47792,47757,47723,47688,47654,47619,47585,47550,47516,47481,47446,47412,47377,47342,47308,47273,47238,47203,47168,47133,47098,47063,47028,46993,46958,46923,46888,46853,46818,46783,46747,46712,46677,46642,46606,46571,46536,46500,46465,46429,46394,46358,46323,46287,46252,46216,46180,46145,46109,46073,46037,46002,45966,45930,45894,45858,45822,45786,45750,45714,45678,45642,45606,45570,45534,45498,45462,45425,45389,45353,45316,45280,45244,45207,45171,45135,45098,45062,45025,44989,44952,44915,44879,44842,44806,44769,44732,44695,44659,44622,44585,44548,44511,44474,44437,44400,44363,44326,44289,44252,44215,44178,44141,44104,44067,44029,43992,43955,43918,43880,43843,43806,43768,43731,43693,43656,43618,43581,43543,43506,43468,43430,43393,43355,43317,43280,43242,43204,43166,43128,43091,43053,43015,42977,42939,42901,42863,42825,42787,42749,42711,42672,42634,42596,42558,42520,42481,42443,42405,42366,42328,42290,42251,42213,42174,42136,42097,42059,42020,41982,41943,41904,41866,41827,41788,41750,41711,41672,41633,41595,41556,41517,41478,41439,41400,41361,41322,41283,41244,41205,41166,41127,41088,41048,41009,40970,40931,40891,40852,40813,40773,40734,40695,40655,40616,40576,40537,40497,40458,40418,40379,40339,40300,40260,40220,40180,40141,40101,40061,40021,39982,39942,39902,39862,39822,39782,39742,39702,39662,39622,39582,39542,39502,39462,39422,39382,39341,39301,39261,39221,39180,39140,39100,39059,39019,38979,38938,38898,38857,38817,38776,38736,38695,38655,38614,38573,38533,38492,38451,38411,38370,38329,38288,38248,38207,38166,38125,38084,38043,38002,37961,37920,37879,37838,37797,37756,37715,37674,37633,37592,37551,37509,37468,37427,37386,37344,37303,37262,37220,37179,37137,37096,37055,37013,36972,36930,36889,36847,36805,36764,36722,36681,36639,36597,36556,36514,36472,36430,36388,36347,36305,36263,36221,36179,36137,36095,36053,36011,35969,35927,35885,35843,35801,35759,35717,35675,35633,35590,35548,35506,35464,35421,35379,35337,35294,35252,35210,35167,35125,35082,35040,34997,34955,34912,34870,34827,34785,34742,34699,34657,34614,34571,34529,34486,34443,34400,34358,34315,34272,34229,34186,34143,34100,34057,34015,33972,33929,33886,33843,33799,33756,33713,33670,33627,33584,33541,33498,33454,33411,33368,33325,33281,33238,33195,33151,33108,33065,33021,32978,32934,32891,32847,32804,32760,32717,32673,32630,32586,32542,32499,32455,32411,32368,32324,32280,32236,32193,32149,32105,32061,32017,31974,31930,31886,31842,31798,31754,31710,31666,31622,31578,31534,31490,31446,31402,31357,31313,31269,31225,31181,31136,31092,31048,31004,30959,30915,30871,30826,30782,30738,30693,30649,30604,30560,30515,30471,30426,30382,30337,30293,30248,30204,30159,30114,30070,30025,29980,29936,29891,29846,29801,29757,29712,29667,29622,29577,29533,29488,29443,29398,29353,29308,29263,29218,29173,29128,29083,29038,28993,28948,28903,28858,28812,28767,28722,28677,28632,28586,28541,28496,28451,28405,28360,28315,28269,28224,28179,28133,28088,28042,27997,27952,27906,27861,27815,27770,27724,27678,27633,27587,27542,27496,27450,27405,27359,27313,27268,27222,27176,27131,27085,27039,26993,26947,26902,26856,26810,26764,26718,26672,26626,26580,26534,26488,26442,26396,26350,26304,26258,26212,26166,26120,26074,26028,25982,25936,25889,25843,25797,25751,25705,25658,25612,25566,25520,25473,25427,25381,25334,25288,25241,25195,25149,25102,25056,25009,24963,24916,24870,24823,24777,24730,24684,24637,24591,24544,24497,24451,24404,24357,24311,24264,24217,24171,24124,24077,24030,23984,23937,23890,23843,23796,23750,23703,23656,23609,23562,23515,23468,23421,23374,23327,23280,23233,23186,23139,23092,23045,22998,22951,22904,22857,22810,22763,22716,22668,22621,22574,22527,22480,22433,22385,22338,22291,22243,22196,22149,22102,22054,22007,21960,21912,21865,21817,21770,21723,21675,21628,21580,21533,21485,21438,21390,21343,21295,21248,21200,21153,21105,21057,21010,20962,20915,20867,20819,20772,20724,20676,20629,20581,20533,20485,20438,20390,20342,20294,20246,20199,20151,20103,20055,20007,19959,19912,19864,19816,19768,19720,19672,19624,19576,19528,19480,19432,19384,19336,19288,19240,19192,19144,19096,19048,19e3,18951,18903,18855,18807,18759,18711,18663,18614,18566,18518,18470,18421,18373,18325,18277,18228,18180,18132,18084,18035,17987,17939,17890,17842,17793,17745,17697,17648,17600,17551,17503,17455,17406,17358,17309,17261,17212,17164,17115,17067,17018,16970,16921,16872,16824,16775,16727,16678,16629,16581,16532,16484,16435,16386,16338,16289,16240,16191,16143,16094,16045,15997,15948,15899,15850,15802,15753,15704,15655,15606,15557,15509,15460,15411,15362,15313,15264,15215,15167,15118,15069,15020,14971,14922,14873,14824,14775,14726,14677,14628,14579,14530,14481,14432,14383,14334,14285,14236,14187,14138,14089,14040,13990,13941,13892,13843,13794,13745,13696,13646,13597,13548,13499,13450,13401,13351,13302,13253,13204,13154,13105,13056,13007,12957,12908,12859,12810,12760,12711,12662,12612,12563,12514,12464,12415,12366,12316,12267,12218,12168,12119,12069,12020,11970,11921,11872,11822,11773,11723,11674,11624,11575,11525,11476,11426,11377,11327,11278,11228,11179,11129,11080,11030,10981,10931,10882,10832,10782,10733,10683,10634,10584,10534,10485,10435,10386,10336,10286,10237,10187,10137,10088,10038,9988,9939,9889,9839,9790,9740,9690,9640,9591,9541,9491,9442,9392,9342,9292,9243,9193,9143,9093,9043,8994,8944,8894,8844,8794,8745,8695,8645,8595,8545,8496,8446,8396,8346,8296,8246,8196,8147,8097,8047,7997,7947,7897,7847,7797,7747,7697,7648,7598,7548,7498,7448,7398,7348,7298,7248,7198,7148,7098,7048,6998,6948,6898,6848,6798,6748,6698,6648,6598,6548,6498,6448,6398,6348,6298,6248,6198,6148,6098,6048,5998,5948,5898,5848,5798,5748,5697,5647,5597,5547,5497,5447,5397,5347,5297,5247,5197,5146,5096,5046,4996,4946,4896,4846,4796,4745,4695,4645,4595,4545,4495,4445,4394,4344,4294,4244,4194,4144,4093,4043,3993,3943,3893,3843,3792,3742,3692,3642,3592,3541,3491,3441,3391,3341,3291,3240,3190,3140,3090,3039,2989,2939,2889,2839,2788,2738,2688,2638,2587,2537,2487,2437,2387,2336,2286,2236,2186,2135,2085,2035,1985,1934,1884,1834,1784,1733,1683,1633,1583,1532,1482,1432,1382,1331,1281,1231,1181,1130,1080,1030,980,929,879,829,779,728,678,628,578,527,477,427,376,326,276,226,175,125,75,25,-25,-75,-125,-175,-226,-276,-326,-376,-427,-477,-527,-578,-628,-678,-728,-779,-829,-879,-929,-980,-1030,-1080,-1130,-1181,-1231,-1281,-1331,-1382,-1432,-1482,-1532,-1583,-1633,-1683,-1733,-1784,-1834,-1884,-1934,-1985,-2035,-2085,-2135,-2186,-2236,-2286,-2336,-2387,-2437,-2487,-2537,-2588,-2638,-2688,-2738,-2788,-2839,-2889,-2939,-2989,-3039,-3090,-3140,-3190,-3240,-3291,-3341,-3391,-3441,-3491,-3541,-3592,-3642,-3692,-3742,-3792,-3843,-3893,-3943,-3993,-4043,-4093,-4144,-4194,-4244,-4294,-4344,-4394,-4445,-4495,-4545,-4595,-4645,-4695,-4745,-4796,-4846,-4896,-4946,-4996,-5046,-5096,-5146,-5197,-5247,-5297,-5347,-5397,-5447,-5497,-5547,-5597,-5647,-5697,-5748,-5798,-5848,-5898,-5948,-5998,-6048,-6098,-6148,-6198,-6248,-6298,-6348,-6398,-6448,-6498,-6548,-6598,-6648,-6698,-6748,-6798,-6848,-6898,-6948,-6998,-7048,-7098,-7148,-7198,-7248,-7298,-7348,-7398,-7448,-7498,-7548,-7598,-7648,-7697,-7747,-7797,-7847,-7897,-7947,-7997,-8047,-8097,-8147,-8196,-8246,-8296,-8346,-8396,-8446,-8496,-8545,-8595,-8645,-8695,-8745,-8794,-8844,-8894,-8944,-8994,-9043,-9093,-9143,-9193,-9243,-9292,-9342,-9392,-9442,-9491,-9541,-9591,-9640,-9690,-9740,-9790,-9839,-9889,-9939,-9988,-10038,-10088,-10137,-10187,-10237,-10286,-10336,-10386,-10435,-10485,-10534,-10584,-10634,-10683,-10733,-10782,-10832,-10882,-10931,-10981,-11030,-11080,-11129,-11179,-11228,-11278,-11327,-11377,-11426,-11476,-11525,-11575,-11624,-11674,-11723,-11773,-11822,-11872,-11921,-11970,-12020,-12069,-12119,-12168,-12218,-12267,-12316,-12366,-12415,-12464,-12514,-12563,-12612,-12662,-12711,-12760,-12810,-12859,-12908,-12957,-13007,-13056,-13105,-13154,-13204,-13253,-13302,-13351,-13401,-13450,-13499,-13548,-13597,-13647,-13696,-13745,-13794,-13843,-13892,-13941,-13990,-14040,-14089,-14138,-14187,-14236,-14285,-14334,-14383,-14432,-14481,-14530,-14579,-14628,-14677,-14726,-14775,-14824,-14873,-14922,-14971,-15020,-15069,-15118,-15167,-15215,-15264,-15313,-15362,-15411,-15460,-15509,-15557,-15606,-15655,-15704,-15753,-15802,-15850,-15899,-15948,-15997,-16045,-16094,-16143,-16191,-16240,-16289,-16338,-16386,-16435,-16484,-16532,-16581,-16629,-16678,-16727,-16775,-16824,-16872,-16921,-16970,-17018,-17067,-17115,-17164,-17212,-17261,-17309,-17358,-17406,-17455,-17503,-17551,-17600,-17648,-17697,-17745,-17793,-17842,-17890,-17939,-17987,-18035,-18084,-18132,-18180,-18228,-18277,-18325,-18373,-18421,-18470,-18518,-18566,-18614,-18663,-18711,-18759,-18807,-18855,-18903,-18951,-19e3,-19048,-19096,-19144,-19192,-19240,-19288,-19336,-19384,-19432,-19480,-19528,-19576,-19624,-19672,-19720,-19768,-19816,-19864,-19912,-19959,-20007,-20055,-20103,-20151,-20199,-20246,-20294,-20342,-20390,-20438,-20485,-20533,-20581,-20629,-20676,-20724,-20772,-20819,-20867,-20915,-20962,-21010,-21057,-21105,-21153,-21200,-21248,-21295,-21343,-21390,-21438,-21485,-21533,-21580,-21628,-21675,-21723,-21770,-21817,-21865,-21912,-21960,-22007,-22054,-22102,-22149,-22196,-22243,-22291,-22338,-22385,-22433,-22480,-22527,-22574,-22621,-22668,-22716,-22763,-22810,-22857,-22904,-22951,-22998,-23045,-23092,-23139,-23186,-23233,-23280,-23327,-23374,-23421,-23468,-23515,-23562,-23609,-23656,-23703,-23750,-23796,-23843,-23890,-23937,-23984,-24030,-24077,-24124,-24171,-24217,-24264,-24311,-24357,-24404,-24451,-24497,-24544,-24591,-24637,-24684,-24730,-24777,-24823,-24870,-24916,-24963,-25009,-25056,-25102,-25149,-25195,-25241,-25288,-25334,-25381,-25427,-25473,-25520,-25566,-25612,-25658,-25705,-25751,-25797,-25843,-25889,-25936,-25982,-26028,-26074,-26120,-26166,-26212,-26258,-26304,-26350,-26396,-26442,-26488,-26534,-26580,-26626,-26672,-26718,-26764,-26810,-26856,-26902,-26947,-26993,-27039,-27085,-27131,-27176,-27222,-27268,-27313,-27359,-27405,-27450,-27496,-27542,-27587,-27633,-27678,-27724,-27770,-27815,-27861,-27906,-27952,-27997,-28042,-28088,-28133,-28179,-28224,-28269,-28315,-28360,-28405,-28451,-28496,-28541,-28586,-28632,-28677,-28722,-28767,-28812,-28858,-28903,-28948,-28993,-29038,-29083,-29128,-29173,-29218,-29263,-29308,-29353,-29398,-29443,-29488,-29533,-29577,-29622,-29667,-29712,-29757,-29801,-29846,-29891,-29936,-29980,-30025,-30070,-30114,-30159,-30204,-30248,-30293,-30337,-30382,-30426,-30471,-30515,-30560,-30604,-30649,-30693,-30738,-30782,-30826,-30871,-30915,-30959,-31004,-31048,-31092,-31136,-31181,-31225,-31269,-31313,-31357,-31402,-31446,-31490,-31534,-31578,-31622,-31666,-31710,-31754,-31798,-31842,-31886,-31930,-31974,-32017,-32061,-32105,-32149,-32193,-32236,-32280,-32324,-32368,-32411,-32455,-32499,-32542,-32586,-32630,-32673,-32717,-32760,-32804,-32847,-32891,-32934,-32978,-33021,-33065,-33108,-33151,-33195,-33238,-33281,-33325,-33368,-33411,-33454,-33498,-33541,-33584,-33627,-33670,-33713,-33756,-33799,-33843,-33886,-33929,-33972,-34015,-34057,-34100,-34143,-34186,-34229,-34272,-34315,-34358,-34400,-34443,-34486,-34529,-34571,-34614,-34657,-34699,-34742,-34785,-34827,-34870,-34912,-34955,-34997,-35040,-35082,-35125,-35167,-35210,-35252,-35294,-35337,-35379,-35421,-35464,-35506,-35548,-35590,-35633,-35675,-35717,-35759,-35801,-35843,-35885,-35927,-35969,-36011,-36053,-36095,-36137,-36179,-36221,-36263,-36305,-36347,-36388,-36430,-36472,-36514,-36555,-36597,-36639,-36681,-36722,-36764,-36805,-36847,-36889,-36930,-36972,-37013,-37055,-37096,-37137,-37179,-37220,-37262,-37303,-37344,-37386,-37427,-37468,-37509,-37551,-37592,-37633,-37674,-37715,-37756,-37797,-37838,-37879,-37920,-37961,-38002,-38043,-38084,-38125,-38166,-38207,-38248,-38288,-38329,-38370,-38411,-38451,-38492,-38533,-38573,-38614,-38655,-38695,-38736,-38776,-38817,-38857,-38898,-38938,-38979,-39019,-39059,-39100,-39140,-39180,-39221,-39261,-39301,-39341,-39382,-39422,-39462,-39502,-39542,-39582,-39622,-39662,-39702,-39742,-39782,-39822,-39862,-39902,-39942,-39982,-40021,-40061,-40101,-40141,-40180,-40220,-40260,-40299,-40339,-40379,-40418,-40458,-40497,-40537,-40576,-40616,-40655,-40695,-40734,-40773,-40813,-40852,-40891,-40931,-40970,-41009,-41048,-41087,-41127,-41166,-41205,-41244,-41283,-41322,-41361,-41400,-41439,-41478,-41517,-41556,-41595,-41633,-41672,-41711,-41750,-41788,-41827,-41866,-41904,-41943,-41982,-42020,-42059,-42097,-42136,-42174,-42213,-42251,-42290,-42328,-42366,-42405,-42443,-42481,-42520,-42558,-42596,-42634,-42672,-42711,-42749,-42787,-42825,-42863,-42901,-42939,-42977,-43015,-43053,-43091,-43128,-43166,-43204,-43242,-43280,-43317,-43355,-43393,-43430,-43468,-43506,-43543,-43581,-43618,-43656,-43693,-43731,-43768,-43806,-43843,-43880,-43918,-43955,-43992,-44029,-44067,-44104,-44141,-44178,-44215,-44252,-44289,-44326,-44363,-44400,-44437,-44474,-44511,-44548,-44585,-44622,-44659,-44695,-44732,-44769,-44806,-44842,-44879,-44915,-44952,-44989,-45025,-45062,-45098,-45135,-45171,-45207,-45244,-45280,-45316,-45353,-45389,-45425,-45462,-45498,-45534,-45570,-45606,-45642,-45678,-45714,-45750,-45786,-45822,-45858,-45894,-45930,-45966,-46002,-46037,-46073,-46109,-46145,-46180,-46216,-46252,-46287,-46323,-46358,-46394,-46429,-46465,-46500,-46536,-46571,-46606,-46642,-46677,-46712,-46747,-46783,-46818,-46853,-46888,-46923,-46958,-46993,-47028,-47063,-47098,-47133,-47168,-47203,-47238,-47273,-47308,-47342,-47377,-47412,-47446,-47481,-47516,-47550,-47585,-47619,-47654,-47688,-47723,-47757,-47792,-47826,-47860,-47895,-47929,-47963,-47998,-48032,-48066,-48100,-48134,-48168,-48202,-48236,-48271,-48304,-48338,-48372,-48406,-48440,-48474,-48508,-48542,-48575,-48609,-48643,-48676,-48710,-48744,-48777,-48811,-48844,-48878,-48911,-48945,-48978,-49012,-49045,-49078,-49112,-49145,-49178,-49211,-49244,-49278,-49311,-49344,-49377,-49410,-49443,-49476,-49509,-49542,-49575,-49608,-49640,-49673,-49706,-49739,-49771,-49804,-49837,-49869,-49902,-49935,-49967,-5e4,-50032,-50065,-50097,-50129,-50162,-50194,-50226,-50259,-50291,-50323,-50355,-50387,-50420,-50452,-50484,-50516,-50548,-50580,-50612,-50644,-50675,-50707,-50739,-50771,-50803,-50834,-50866,-50898,-50929,-50961,-50993,-51024,-51056,-51087,-51119,-51150,-51182,-51213,-51244,-51276,-51307,-51338,-51369,-51401,-51432,-51463,-51494,-51525,-51556,-51587,-51618,-51649,-51680,-51711,-51742,-51773,-51803,-51834,-51865,-51896,-51926,-51957,-51988,-52018,-52049,-52079,-52110,-52140,-52171,-52201,-52231,-52262,-52292,-52322,-52353,-52383,-52413,-52443,-52473,-52503,-52534,-52564,-52594,-52624,-52653,-52683,-52713,-52743,-52773,-52803,-52832,-52862,-52892,-52922,-52951,-52981,-53010,-53040,-53069,-53099,-53128,-53158,-53187,-53216,-53246,-53275,-53304,-53334,-53363,-53392,-53421,-53450,-53479,-53508,-53537,-53566,-53595,-53624,-53653,-53682,-53711,-53739,-53768,-53797,-53826,-53854,-53883,-53911,-53940,-53969,-53997,-54026,-54054,-54082,-54111,-54139,-54167,-54196,-54224,-54252,-54280,-54308,-54337,-54365,-54393,-54421,-54449,-54477,-54505,-54533,-54560,-54588,-54616,-54644,-54672,-54699,-54727,-54755,-54782,-54810,-54837,-54865,-54892,-54920,-54947,-54974,-55002,-55029,-55056,-55084,-55111,-55138,-55165,-55192,-55219,-55246,-55274,-55300,-55327,-55354,-55381,-55408,-55435,-55462,-55489,-55515,-55542,-55569,-55595,-55622,-55648,-55675,-55701,-55728,-55754,-55781,-55807,-55833,-55860,-55886,-55912,-55938,-55965,-55991,-56017,-56043,-56069,-56095,-56121,-56147,-56173,-56199,-56225,-56250,-56276,-56302,-56328,-56353,-56379,-56404,-56430,-56456,-56481,-56507,-56532,-56557,-56583,-56608,-56633,-56659,-56684,-56709,-56734,-56760,-56785,-56810,-56835,-56860,-56885,-56910,-56935,-56959,-56984,-57009,-57034,-57059,-57083,-57108,-57133,-57157,-57182,-57206,-57231,-57255,-57280,-57304,-57329,-57353,-57377,-57402,-57426,-57450,-57474,-57498,-57522,-57546,-57570,-57594,-57618,-57642,-57666,-57690,-57714,-57738,-57762,-57785,-57809,-57833,-57856,-57880,-57903,-57927,-57950,-57974,-57997,-58021,-58044,-58067,-58091,-58114,-58137,-58160,-58183,-58207,-58230,-58253,-58276,-58299,-58322,-58345,-58367,-58390,-58413,-58436,-58459,-58481,-58504,-58527,-58549,-58572,-58594,-58617,-58639,-58662,-58684,-58706,-58729,-58751,-58773,-58795,-58818,-58840,-58862,-58884,-58906,-58928,-58950,-58972,-58994,-59016,-59038,-59059,-59081,-59103,-59125,-59146,-59168,-59190,-59211,-59233,-59254,-59276,-59297,-59318,-59340,-59361,-59382,-59404,-59425,-59446,-59467,-59488,-59509,-59530,-59551,-59572,-59593,-59614,-59635,-59656,-59677,-59697,-59718,-59739,-59759,-59780,-59801,-59821,-59842,-59862,-59883,-59903,-59923,-59944,-59964,-59984,-60004,-60025,-60045,-60065,-60085,-60105,-60125,-60145,-60165,-60185,-60205,-60225,-60244,-60264,-60284,-60304,-60323,-60343,-60363,-60382,-60402,-60421,-60441,-60460,-60479,-60499,-60518,-60537,-60556,-60576,-60595,-60614,-60633,-60652,-60671,-60690,-60709,-60728,-60747,-60766,-60785,-60803,-60822,-60841,-60859,-60878,-60897,-60915,-60934,-60952,-60971,-60989,-61007,-61026,-61044,-61062,-61081,-61099,-61117,-61135,-61153,-61171,-61189,-61207,-61225,-61243,-61261,-61279,-61297,-61314,-61332,-61350,-61367,-61385,-61403,-61420,-61438,-61455,-61473,-61490,-61507,-61525,-61542,-61559,-61577,-61594,-61611,-61628,-61645,-61662,-61679,-61696,-61713,-61730,-61747,-61764,-61780,-61797,-61814,-61831,-61847,-61864,-61880,-61897,-61913,-61930,-61946,-61963,-61979,-61995,-62012,-62028,-62044,-62060,-62076,-62092,-62108,-62125,-62141,-62156,-62172,-62188,-62204,-62220,-62236,-62251,-62267,-62283,-62298,-62314,-62329,-62345,-62360,-62376,-62391,-62407,-62422,-62437,-62453,-62468,-62483,-62498,-62513,-62528,-62543,-62558,-62573,-62588,-62603,-62618,-62633,-62648,-62662,-62677,-62692,-62706,-62721,-62735,-62750,-62764,-62779,-62793,-62808,-62822,-62836,-62850,-62865,-62879,-62893,-62907,-62921,-62935,-62949,-62963,-62977,-62991,-63005,-63019,-63032,-63046,-63060,-63074,-63087,-63101,-63114,-63128,-63141,-63155,-63168,-63182,-63195,-63208,-63221,-63235,-63248,-63261,-63274,-63287,-63300,-63313,-63326,-63339,-63352,-63365,-63378,-63390,-63403,-63416,-63429,-63441,-63454,-63466,-63479,-63491,-63504,-63516,-63528,-63541,-63553,-63565,-63578,-63590,-63602,-63614,-63626,-63638,-63650,-63662,-63674,-63686,-63698,-63709,-63721,-63733,-63745,-63756,-63768,-63779,-63791,-63803,-63814,-63825,-63837,-63848,-63859,-63871,-63882,-63893,-63904,-63915,-63927,-63938,-63949,-63960,-63971,-63981,-63992,-64003,-64014,-64025,-64035,-64046,-64057,-64067,-64078,-64088,-64099,-64109,-64120,-64130,-64140,-64151,-64161,-64171,-64181,-64192,-64202,-64212,-64222,-64232,-64242,-64252,-64261,-64271,-64281,-64291,-64301,-64310,-64320,-64330,-64339,-64349,-64358,-64368,-64377,-64387,-64396,-64405,-64414,-64424,-64433,-64442,-64451,-64460,-64469,-64478,-64487,-64496,-64505,-64514,-64523,-64532,-64540,-64549,-64558,-64566,-64575,-64584,-64592,-64601,-64609,-64617,-64626,-64634,-64642,-64651,-64659,-64667,-64675,-64683,-64691,-64699,-64707,-64715,-64723,-64731,-64739,-64747,-64754,-64762,-64770,-64777,-64785,-64793,-64800,-64808,-64815,-64822,-64830,-64837,-64844,-64852,-64859,-64866,-64873,-64880,-64887,-64895,-64902,-64908,-64915,-64922,-64929,-64936,-64943,-64949,-64956,-64963,-64969,-64976,-64982,-64989,-64995,-65002,-65008,-65015,-65021,-65027,-65033,-65040,-65046,-65052,-65058,-65064,-65070,-65076,-65082,-65088,-65094,-65099,-65105,-65111,-65117,-65122,-65128,-65133,-65139,-65144,-65150,-65155,-65161,-65166,-65171,-65177,-65182,-65187,-65192,-65197,-65202,-65207,-65212,-65217,-65222,-65227,-65232,-65237,-65242,-65246,-65251,-65256,-65260,-65265,-65270,-65274,-65279,-65283,-65287,-65292,-65296,-65300,-65305,-65309,-65313,-65317,-65321,-65325,-65329,-65333,-65337,-65341,-65345,-65349,-65352,-65356,-65360,-65363,-65367,-65371,-65374,-65378,-65381,-65385,-65388,-65391,-65395,-65398,-65401,-65404,-65408,-65411,-65414,-65417,-65420,-65423,-65426,-65429,-65431,-65434,-65437,-65440,-65442,-65445,-65448,-65450,-65453,-65455,-65458,-65460,-65463,-65465,-65467,-65470,-65472,-65474,-65476,-65478,-65480,-65482,-65484,-65486,-65488,-65490,-65492,-65494,-65496,-65497,-65499,-65501,-65502,-65504,-65505,-65507,-65508,-65510,-65511,-65513,-65514,-65515,-65516,-65518,-65519,-65520,-65521,-65522,-65523,-65524,-65525,-65526,-65527,-65527,-65528,-65529,-65530,-65530,-65531,-65531,-65532,-65532,-65533,-65533,-65534,-65534,-65534,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65534,-65534,-65534,-65533,-65533,-65532,-65532,-65531,-65531,-65530,-65530,-65529,-65528,-65527,-65527,-65526,-65525,-65524,-65523,-65522,-65521,-65520,-65519,-65518,-65516,-65515,-65514,-65513,-65511,-65510,-65508,-65507,-65505,-65504,-65502,-65501,-65499,-65497,-65496,-65494,-65492,-65490,-65488,-65486,-65484,-65482,-65480,-65478,-65476,-65474,-65472,-65470,-65467,-65465,-65463,-65460,-65458,-65455,-65453,-65450,-65448,-65445,-65442,-65440,-65437,-65434,-65431,-65429,-65426,-65423,-65420,-65417,-65414,-65411,-65408,-65404,-65401,-65398,-65395,-65391,-65388,-65385,-65381,-65378,-65374,-65371,-65367,-65363,-65360,-65356,-65352,-65349,-65345,-65341,-65337,-65333,-65329,-65325,-65321,-65317,-65313,-65309,-65305,-65300,-65296,-65292,-65287,-65283,-65279,-65274,-65270,-65265,-65260,-65256,-65251,-65246,-65242,-65237,-65232,-65227,-65222,-65217,-65212,-65207,-65202,-65197,-65192,-65187,-65182,-65177,-65171,-65166,-65161,-65155,-65150,-65144,-65139,-65133,-65128,-65122,-65117,-65111,-65105,-65099,-65094,-65088,-65082,-65076,-65070,-65064,-65058,-65052,-65046,-65040,-65033,-65027,-65021,-65015,-65008,-65002,-64995,-64989,-64982,-64976,-64969,-64963,-64956,-64949,-64943,-64936,-64929,-64922,-64915,-64908,-64902,-64895,-64887,-64880,-64873,-64866,-64859,-64852,-64844,-64837,-64830,-64822,-64815,-64808,-64800,-64793,-64785,-64777,-64770,-64762,-64754,-64747,-64739,-64731,-64723,-64715,-64707,-64699,-64691,-64683,-64675,-64667,-64659,-64651,-64642,-64634,-64626,-64617,-64609,-64601,-64592,-64584,-64575,-64566,-64558,-64549,-64540,-64532,-64523,-64514,-64505,-64496,-64487,-64478,-64469,-64460,-64451,-64442,-64433,-64424,-64414,-64405,-64396,-64387,-64377,-64368,-64358,-64349,-64339,-64330,-64320,-64310,-64301,-64291,-64281,-64271,-64261,-64252,-64242,-64232,-64222,-64212,-64202,-64192,-64181,-64171,-64161,-64151,-64140,-64130,-64120,-64109,-64099,-64088,-64078,-64067,-64057,-64046,-64035,-64025,-64014,-64003,-63992,-63981,-63971,-63960,-63949,-63938,-63927,-63915,-63904,-63893,-63882,-63871,-63859,-63848,-63837,-63825,-63814,-63803,-63791,-63779,-63768,-63756,-63745,-63733,-63721,-63709,-63698,-63686,-63674,-63662,-63650,-63638,-63626,-63614,-63602,-63590,-63578,-63565,-63553,-63541,-63528,-63516,-63504,-63491,-63479,-63466,-63454,-63441,-63429,-63416,-63403,-63390,-63378,-63365,-63352,-63339,-63326,-63313,-63300,-63287,-63274,-63261,-63248,-63235,-63221,-63208,-63195,-63182,-63168,-63155,-63141,-63128,-63114,-63101,-63087,-63074,-63060,-63046,-63032,-63019,-63005,-62991,-62977,-62963,-62949,-62935,-62921,-62907,-62893,-62879,-62865,-62850,-62836,-62822,-62808,-62793,-62779,-62764,-62750,-62735,-62721,-62706,-62692,-62677,-62662,-62648,-62633,-62618,-62603,-62588,-62573,-62558,-62543,-62528,-62513,-62498,-62483,-62468,-62453,-62437,-62422,-62407,-62391,-62376,-62360,-62345,-62329,-62314,-62298,-62283,-62267,-62251,-62236,-62220,-62204,-62188,-62172,-62156,-62141,-62125,-62108,-62092,-62076,-62060,-62044,-62028,-62012,-61995,-61979,-61963,-61946,-61930,-61913,-61897,-61880,-61864,-61847,-61831,-61814,-61797,-61780,-61764,-61747,-61730,-61713,-61696,-61679,-61662,-61645,-61628,-61611,-61594,-61577,-61559,-61542,-61525,-61507,-61490,-61473,-61455,-61438,-61420,-61403,-61385,-61367,-61350,-61332,-61314,-61297,-61279,-61261,-61243,-61225,-61207,-61189,-61171,-61153,-61135,-61117,-61099,-61081,-61062,-61044,-61026,-61007,-60989,-60971,-60952,-60934,-60915,-60897,-60878,-60859,-60841,-60822,-60803,-60785,-60766,-60747,-60728,-60709,-60690,-60671,-60652,-60633,-60614,-60595,-60576,-60556,-60537,-60518,-60499,-60479,-60460,-60441,-60421,-60402,-60382,-60363,-60343,-60323,-60304,-60284,-60264,-60244,-60225,-60205,-60185,-60165,-60145,-60125,-60105,-60085,-60065,-60045,-60025,-60004,-59984,-59964,-59944,-59923,-59903,-59883,-59862,-59842,-59821,-59801,-59780,-59759,-59739,-59718,-59697,-59677,-59656,-59635,-59614,-59593,-59572,-59551,-59530,-59509,-59488,-59467,-59446,-59425,-59404,-59382,-59361,-59340,-59318,-59297,-59276,-59254,-59233,-59211,-59189,-59168,-59146,-59125,-59103,-59081,-59059,-59038,-59016,-58994,-58972,-58950,-58928,-58906,-58884,-58862,-58840,-58818,-58795,-58773,-58751,-58729,-58706,-58684,-58662,-58639,-58617,-58594,-58572,-58549,-58527,-58504,-58481,-58459,-58436,-58413,-58390,-58367,-58345,-58322,-58299,-58276,-58253,-58230,-58207,-58183,-58160,-58137,-58114,-58091,-58067,-58044,-58021,-57997,-57974,-57950,-57927,-57903,-57880,-57856,-57833,-57809,-57785,-57762,-57738,-57714,-57690,-57666,-57642,-57618,-57594,-57570,-57546,-57522,-57498,-57474,-57450,-57426,-57402,-57377,-57353,-57329,-57304,-57280,-57255,-57231,-57206,-57182,-57157,-57133,-57108,-57083,-57059,-57034,-57009,-56984,-56959,-56935,-56910,-56885,-56860,-56835,-56810,-56785,-56760,-56734,-56709,-56684,-56659,-56633,-56608,-56583,-56557,-56532,-56507,-56481,-56456,-56430,-56404,-56379,-56353,-56328,-56302,-56276,-56250,-56225,-56199,-56173,-56147,-56121,-56095,-56069,-56043,-56017,-55991,-55965,-55938,-55912,-55886,-55860,-55833,-55807,-55781,-55754,-55728,-55701,-55675,-55648,-55622,-55595,-55569,-55542,-55515,-55489,-55462,-55435,-55408,-55381,-55354,-55327,-55300,-55274,-55246,-55219,-55192,-55165,-55138,-55111,-55084,-55056,-55029,-55002,-54974,-54947,-54920,-54892,-54865,-54837,-54810,-54782,-54755,-54727,-54699,-54672,-54644,-54616,-54588,-54560,-54533,-54505,-54477,-54449,-54421,-54393,-54365,-54337,-54308,-54280,-54252,-54224,-54196,-54167,-54139,-54111,-54082,-54054,-54026,-53997,-53969,-53940,-53911,-53883,-53854,-53826,-53797,-53768,-53739,-53711,-53682,-53653,-53624,-53595,-53566,-53537,-53508,-53479,-53450,-53421,-53392,-53363,-53334,-53304,-53275,-53246,-53216,-53187,-53158,-53128,-53099,-53069,-53040,-53010,-52981,-52951,-52922,-52892,-52862,-52832,-52803,-52773,-52743,-52713,-52683,-52653,-52624,-52594,-52564,-52534,-52503,-52473,-52443,-52413,-52383,-52353,-52322,-52292,-52262,-52231,-52201,-52171,-52140,-52110,-52079,-52049,-52018,-51988,-51957,-51926,-51896,-51865,-51834,-51803,-51773,-51742,-51711,-51680,-51649,-51618,-51587,-51556,-51525,-51494,-51463,-51432,-51401,-51369,-51338,-51307,-51276,-51244,-51213,-51182,-51150,-51119,-51087,-51056,-51024,-50993,-50961,-50929,-50898,-50866,-50834,-50803,-50771,-50739,-50707,-50675,-50644,-50612,-50580,-50548,-50516,-50484,-50452,-50420,-50387,-50355,-50323,-50291,-50259,-50226,-50194,-50162,-50129,-50097,-50065,-50032,-5e4,-49967,-49935,-49902,-49869,-49837,-49804,-49771,-49739,-49706,-49673,-49640,-49608,-49575,-49542,-49509,-49476,-49443,-49410,-49377,-49344,-49311,-49278,-49244,-49211,-49178,-49145,-49112,-49078,-49045,-49012,-48978,-48945,-48911,-48878,-48844,-48811,-48777,-48744,-48710,-48676,-48643,-48609,-48575,-48542,-48508,-48474,-48440,-48406,-48372,-48338,-48305,-48271,-48237,-48202,-48168,-48134,-48100,-48066,-48032,-47998,-47963,-47929,-47895,-47860,-47826,-47792,-47757,-47723,-47688,-47654,-47619,-47585,-47550,-47516,-47481,-47446,-47412,-47377,-47342,-47307,-47273,-47238,-47203,-47168,-47133,-47098,-47063,-47028,-46993,-46958,-46923,-46888,-46853,-46818,-46783,-46747,-46712,-46677,-46642,-46606,-46571,-46536,-46500,-46465,-46429,-46394,-46358,-46323,-46287,-46251,-46216,-46180,-46145,-46109,-46073,-46037,-46002,-45966,-45930,-45894,-45858,-45822,-45786,-45750,-45714,-45678,-45642,-45606,-45570,-45534,-45498,-45462,-45425,-45389,-45353,-45316,-45280,-45244,-45207,-45171,-45135,-45098,-45062,-45025,-44989,-44952,-44915,-44879,-44842,-44806,-44769,-44732,-44695,-44659,-44622,-44585,-44548,-44511,-44474,-44437,-44400,-44363,-44326,-44289,-44252,-44215,-44178,-44141,-44104,-44067,-44029,-43992,-43955,-43918,-43880,-43843,-43806,-43768,-43731,-43693,-43656,-43618,-43581,-43543,-43506,-43468,-43430,-43393,-43355,-43317,-43280,-43242,-43204,-43166,-43128,-43091,-43053,-43015,-42977,-42939,-42901,-42863,-42825,-42787,-42749,-42711,-42672,-42634,-42596,-42558,-42520,-42481,-42443,-42405,-42366,-42328,-42290,-42251,-42213,-42174,-42136,-42097,-42059,-42020,-41982,-41943,-41904,-41866,-41827,-41788,-41750,-41711,-41672,-41633,-41595,-41556,-41517,-41478,-41439,-41400,-41361,-41322,-41283,-41244,-41205,-41166,-41127,-41087,-41048,-41009,-40970,-40931,-40891,-40852,-40813,-40773,-40734,-40695,-40655,-40616,-40576,-40537,-40497,-40458,-40418,-40379,-40339,-40299,-40260,-40220,-40180,-40141,-40101,-40061,-40021,-39982,-39942,-39902,-39862,-39822,-39782,-39742,-39702,-39662,-39622,-39582,-39542,-39502,-39462,-39422,-39382,-39341,-39301,-39261,-39221,-39180,-39140,-39100,-39059,-39019,-38979,-38938,-38898,-38857,-38817,-38776,-38736,-38695,-38655,-38614,-38573,-38533,-38492,-38451,-38411,-38370,-38329,-38288,-38248,-38207,-38166,-38125,-38084,-38043,-38002,-37961,-37920,-37879,-37838,-37797,-37756,-37715,-37674,-37633,-37592,-37550,-37509,-37468,-37427,-37386,-37344,-37303,-37262,-37220,-37179,-37137,-37096,-37055,-37013,-36972,-36930,-36889,-36847,-36805,-36764,-36722,-36681,-36639,-36597,-36556,-36514,-36472,-36430,-36388,-36347,-36305,-36263,-36221,-36179,-36137,-36095,-36053,-36011,-35969,-35927,-35885,-35843,-35801,-35759,-35717,-35675,-35633,-35590,-35548,-35506,-35464,-35421,-35379,-35337,-35294,-35252,-35210,-35167,-35125,-35082,-35040,-34997,-34955,-34912,-34870,-34827,-34785,-34742,-34699,-34657,-34614,-34571,-34529,-34486,-34443,-34400,-34358,-34315,-34272,-34229,-34186,-34143,-34100,-34057,-34015,-33972,-33929,-33886,-33843,-33799,-33756,-33713,-33670,-33627,-33584,-33541,-33498,-33454,-33411,-33368,-33325,-33281,-33238,-33195,-33151,-33108,-33065,-33021,-32978,-32934,-32891,-32847,-32804,-32760,-32717,-32673,-32630,-32586,-32542,-32499,-32455,-32411,-32368,-32324,-32280,-32236,-32193,-32149,-32105,-32061,-32017,-31974,-31930,-31886,-31842,-31798,-31754,-31710,-31666,-31622,-31578,-31534,-31490,-31446,-31402,-31357,-31313,-31269,-31225,-31181,-31136,-31092,-31048,-31004,-30959,-30915,-30871,-30826,-30782,-30738,-30693,-30649,-30604,-30560,-30515,-30471,-30426,-30382,-30337,-30293,-30248,-30204,-30159,-30114,-30070,-30025,-29980,-29936,-29891,-29846,-29801,-29757,-29712,-29667,-29622,-29577,-29533,-29488,-29443,-29398,-29353,-29308,-29263,-29218,-29173,-29128,-29083,-29038,-28993,-28948,-28903,-28858,-28812,-28767,-28722,-28677,-28632,-28586,-28541,-28496,-28451,-28405,-28360,-28315,-28269,-28224,-28179,-28133,-28088,-28042,-27997,-27952,-27906,-27861,-27815,-27770,-27724,-27678,-27633,-27587,-27542,-27496,-27450,-27405,-27359,-27313,-27268,-27222,-27176,-27131,-27085,-27039,-26993,-26947,-26902,-26856,-26810,-26764,-26718,-26672,-26626,-26580,-26534,-26488,-26442,-26396,-26350,-26304,-26258,-26212,-26166,-26120,-26074,-26028,-25982,-25936,-25889,-25843,-25797,-25751,-25705,-25658,-25612,-25566,-25520,-25473,-25427,-25381,-25334,-25288,-25241,-25195,-25149,-25102,-25056,-25009,-24963,-24916,-24870,-24823,-24777,-24730,-24684,-24637,-24591,-24544,-24497,-24451,-24404,-24357,-24311,-24264,-24217,-24171,-24124,-24077,-24030,-23984,-23937,-23890,-23843,-23796,-23750,-23703,-23656,-23609,-23562,-23515,-23468,-23421,-23374,-23327,-23280,-23233,-23186,-23139,-23092,-23045,-22998,-22951,-22904,-22857,-22810,-22763,-22716,-22668,-22621,-22574,-22527,-22480,-22432,-22385,-22338,-22291,-22243,-22196,-22149,-22102,-22054,-22007,-21960,-21912,-21865,-21817,-21770,-21723,-21675,-21628,-21580,-21533,-21485,-21438,-21390,-21343,-21295,-21248,-21200,-21153,-21105,-21057,-21010,-20962,-20915,-20867,-20819,-20772,-20724,-20676,-20629,-20581,-20533,-20485,-20438,-20390,-20342,-20294,-20246,-20199,-20151,-20103,-20055,-20007,-19959,-19912,-19864,-19816,-19768,-19720,-19672,-19624,-19576,-19528,-19480,-19432,-19384,-19336,-19288,-19240,-19192,-19144,-19096,-19048,-19e3,-18951,-18903,-18855,-18807,-18759,-18711,-18663,-18614,-18566,-18518,-18470,-18421,-18373,-18325,-18277,-18228,-18180,-18132,-18084,-18035,-17987,-17939,-17890,-17842,-17793,-17745,-17697,-17648,-17600,-17551,-17503,-17455,-17406,-17358,-17309,-17261,-17212,-17164,-17115,-17067,-17018,-16970,-16921,-16872,-16824,-16775,-16727,-16678,-16629,-16581,-16532,-16484,-16435,-16386,-16338,-16289,-16240,-16191,-16143,-16094,-16045,-15997,-15948,-15899,-15850,-15802,-15753,-15704,-15655,-15606,-15557,-15509,-15460,-15411,-15362,-15313,-15264,-15215,-15167,-15118,-15069,-15020,-14971,-14922,-14873,-14824,-14775,-14726,-14677,-14628,-14579,-14530,-14481,-14432,-14383,-14334,-14285,-14236,-14187,-14138,-14089,-14040,-13990,-13941,-13892,-13843,-13794,-13745,-13696,-13647,-13597,-13548,-13499,-13450,-13401,-13351,-13302,-13253,-13204,-13154,-13105,-13056,-13007,-12957,-12908,-12859,-12810,-12760,-12711,-12662,-12612,-12563,-12514,-12464,-12415,-12366,-12316,-12267,-12217,-12168,-12119,-12069,-12020,-11970,-11921,-11872,-11822,-11773,-11723,-11674,-11624,-11575,-11525,-11476,-11426,-11377,-11327,-11278,-11228,-11179,-11129,-11080,-11030,-10981,-10931,-10882,-10832,-10782,-10733,-10683,-10634,-10584,-10534,-10485,-10435,-10386,-10336,-10286,-10237,-10187,-10137,-10088,-10038,-9988,-9939,-9889,-9839,-9790,-9740,-9690,-9640,-9591,-9541,-9491,-9442,-9392,-9342,-9292,-9243,-9193,-9143,-9093,-9043,-8994,-8944,-8894,-8844,-8794,-8745,-8695,-8645,-8595,-8545,-8496,-8446,-8396,-8346,-8296,-8246,-8196,-8147,-8097,-8047,-7997,-7947,-7897,-7847,-7797,-7747,-7697,-7648,-7598,-7548,-7498,-7448,-7398,-7348,-7298,-7248,-7198,-7148,-7098,-7048,-6998,-6948,-6898,-6848,-6798,-6748,-6698,-6648,-6598,-6548,-6498,-6448,-6398,-6348,-6298,-6248,-6198,-6148,-6098,-6048,-5998,-5948,-5898,-5848,-5798,-5747,-5697,-5647,-5597,-5547,-5497,-5447,-5397,-5347,-5297,-5247,-5197,-5146,-5096,-5046,-4996,-4946,-4896,-4846,-4796,-4745,-4695,-4645,-4595,-4545,-4495,-4445,-4394,-4344,-4294,-4244,-4194,-4144,-4093,-4043,-3993,-3943,-3893,-3843,-3792,-3742,-3692,-3642,-3592,-3541,-3491,-3441,-3391,-3341,-3291,-3240,-3190,-3140,-3090,-3039,-2989,-2939,-2889,-2839,-2788,-2738,-2688,-2638,-2588,-2537,-2487,-2437,-2387,-2336,-2286,-2236,-2186,-2135,-2085,-2035,-1985,-1934,-1884,-1834,-1784,-1733,-1683,-1633,-1583,-1532,-1482,-1432,-1382,-1331,-1281,-1231,-1181,-1130,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3542,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5747,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22432,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30427,30471,30516,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36556,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40299,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47861,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50064,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53912,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54309,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64600,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535]),gt=mt.subarray(8192/4),Q9=new Int32Array([-170910304,-56965752,-34178904,-24413316,-18988036,-15535599,-13145455,-11392683,-10052327,-8994149,-8137527,-7429880,-6835455,-6329090,-5892567,-5512368,-5178251,-4882318,-4618375,-4381502,-4167737,-3973855,-3797206,-3635590,-3487165,-3350381,-3223918,-3106651,-2997613,-2895966,-2800983,-2712030,-2628549,-2550052,-2476104,-2406322,-2340362,-2277919,-2218719,-2162516,-2109087,-2058233,-2009771,-1963536,-1919378,-1877161,-1836758,-1798063,-1760956,-1725348,-1691149,-1658278,-1626658,-1596220,-1566898,-1538632,-1511367,-1485049,-1459630,-1435065,-1411312,-1388330,-1366084,-1344537,-1323658,-1303416,-1283783,-1264730,-1246234,-1228269,-1210813,-1193846,-1177345,-1161294,-1145673,-1130465,-1115654,-1101225,-1087164,-1073455,-1060087,-1047046,-1034322,-1021901,-1009774,-997931,-986361,-975054,-964003,-953199,-942633,-932298,-922186,-912289,-902602,-893117,-883829,-874730,-865817,-857081,-848520,-840127,-831898,-823827,-815910,-808143,-800521,-793041,-785699,-778490,-771411,-764460,-757631,-750922,-744331,-737853,-731486,-725227,-719074,-713023,-707072,-701219,-695462,-689797,-684223,-678737,-673338,-668024,-662792,-657640,-652568,-647572,-642651,-637803,-633028,-628323,-623686,-619117,-614613,-610174,-605798,-601483,-597229,-593033,-588896,-584815,-580789,-576818,-572901,-569035,-565221,-561456,-557741,-554074,-550455,-546881,-543354,-539870,-536431,-533034,-529680,-526366,-523094,-519861,-516667,-513512,-510394,-507313,-504269,-501261,-498287,-495348,-492443,-489571,-486732,-483925,-481150,-478406,-475692,-473009,-470355,-467730,-465133,-462565,-460024,-457511,-455024,-452564,-450129,-447720,-445337,-442978,-440643,-438332,-436045,-433781,-431540,-429321,-427125,-424951,-422798,-420666,-418555,-416465,-414395,-412344,-410314,-408303,-406311,-404338,-402384,-400448,-398530,-396630,-394747,-392882,-391034,-389202,-387387,-385589,-383807,-382040,-380290,-378555,-376835,-375130,-373440,-371765,-370105,-368459,-366826,-365208,-363604,-362013,-360436,-358872,-357321,-355783,-354257,-352744,-351244,-349756,-348280,-346816,-345364,-343924,-342495,-341078,-339671,-338276,-336892,-335519,-334157,-332805,-331464,-330133,-328812,-327502,-326201,-324910,-323629,-322358,-321097,-319844,-318601,-317368,-316143,-314928,-313721,-312524,-311335,-310154,-308983,-307819,-306664,-305517,-304379,-303248,-302126,-301011,-299904,-298805,-297714,-296630,-295554,-294485,-293423,-292369,-291322,-290282,-289249,-288223,-287204,-286192,-285186,-284188,-283195,-282210,-281231,-280258,-279292,-278332,-277378,-276430,-275489,-274553,-273624,-272700,-271782,-270871,-269965,-269064,-268169,-267280,-266397,-265519,-264646,-263779,-262917,-262060,-261209,-260363,-259522,-258686,-257855,-257029,-256208,-255392,-254581,-253774,-252973,-252176,-251384,-250596,-249813,-249035,-248261,-247492,-246727,-245966,-245210,-244458,-243711,-242967,-242228,-241493,-240763,-240036,-239314,-238595,-237881,-237170,-236463,-235761,-235062,-234367,-233676,-232988,-232304,-231624,-230948,-230275,-229606,-228941,-228279,-227621,-226966,-226314,-225666,-225022,-224381,-223743,-223108,-222477,-221849,-221225,-220603,-219985,-219370,-218758,-218149,-217544,-216941,-216341,-215745,-215151,-214561,-213973,-213389,-212807,-212228,-211652,-211079,-210509,-209941,-209376,-208815,-208255,-207699,-207145,-206594,-206045,-205500,-204956,-204416,-203878,-203342,-202809,-202279,-201751,-201226,-200703,-200182,-199664,-199149,-198636,-198125,-197616,-197110,-196606,-196105,-195606,-195109,-194614,-194122,-193631,-193143,-192658,-192174,-191693,-191213,-190736,-190261,-189789,-189318,-188849,-188382,-187918,-187455,-186995,-186536,-186080,-185625,-185173,-184722,-184274,-183827,-183382,-182939,-182498,-182059,-181622,-181186,-180753,-180321,-179891,-179463,-179037,-178612,-178190,-177769,-177349,-176932,-176516,-176102,-175690,-175279,-174870,-174463,-174057,-173653,-173251,-172850,-172451,-172053,-171657,-171263,-170870,-170479,-170089,-169701,-169315,-168930,-168546,-168164,-167784,-167405,-167027,-166651,-166277,-165904,-165532,-165162,-164793,-164426,-164060,-163695,-163332,-162970,-162610,-162251,-161893,-161537,-161182,-160828,-160476,-160125,-159775,-159427,-159079,-158734,-158389,-158046,-157704,-157363,-157024,-156686,-156349,-156013,-155678,-155345,-155013,-154682,-154352,-154024,-153697,-153370,-153045,-152722,-152399,-152077,-151757,-151438,-151120,-150803,-150487,-150172,-149859,-149546,-149235,-148924,-148615,-148307,-148e3,-147693,-147388,-147084,-146782,-146480,-146179,-145879,-145580,-145282,-144986,-144690,-144395,-144101,-143808,-143517,-143226,-142936,-142647,-142359,-142072,-141786,-141501,-141217,-140934,-140651,-140370,-140090,-139810,-139532,-139254,-138977,-138701,-138426,-138152,-137879,-137607,-137335,-137065,-136795,-136526,-136258,-135991,-135725,-135459,-135195,-134931,-134668,-134406,-134145,-133884,-133625,-133366,-133108,-132851,-132594,-132339,-132084,-131830,-131576,-131324,-131072,-130821,-130571,-130322,-130073,-129825,-129578,-129332,-129086,-128841,-128597,-128353,-128111,-127869,-127627,-127387,-127147,-126908,-126669,-126432,-126195,-125959,-125723,-125488,-125254,-125020,-124787,-124555,-124324,-124093,-123863,-123633,-123404,-123176,-122949,-122722,-122496,-122270,-122045,-121821,-121597,-121374,-121152,-120930,-120709,-120489,-120269,-120050,-119831,-119613,-119396,-119179,-118963,-118747,-118532,-118318,-118104,-117891,-117678,-117466,-117254,-117044,-116833,-116623,-116414,-116206,-115998,-115790,-115583,-115377,-115171,-114966,-114761,-114557,-114354,-114151,-113948,-113746,-113545,-113344,-113143,-112944,-112744,-112546,-112347,-112150,-111952,-111756,-111560,-111364,-111169,-110974,-110780,-110586,-110393,-110200,-110008,-109817,-109626,-109435,-109245,-109055,-108866,-108677,-108489,-108301,-108114,-107927,-107741,-107555,-107369,-107184,-107e3,-106816,-106632,-106449,-106266,-106084,-105902,-105721,-105540,-105360,-105180,-105e3,-104821,-104643,-104465,-104287,-104109,-103933,-103756,-103580,-103404,-103229,-103054,-102880,-102706,-102533,-102360,-102187,-102015,-101843,-101671,-101500,-101330,-101159,-100990,-100820,-100651,-100482,-100314,-100146,-99979,-99812,-99645,-99479,-99313,-99148,-98982,-98818,-98653,-98489,-98326,-98163,-98e3,-97837,-97675,-97513,-97352,-97191,-97030,-96870,-96710,-96551,-96391,-96233,-96074,-95916,-95758,-95601,-95444,-95287,-95131,-94975,-94819,-94664,-94509,-94354,-94200,-94046,-93892,-93739,-93586,-93434,-93281,-93129,-92978,-92826,-92675,-92525,-92375,-92225,-92075,-91926,-91777,-91628,-91480,-91332,-91184,-91036,-90889,-90742,-90596,-90450,-90304,-90158,-90013,-89868,-89724,-89579,-89435,-89292,-89148,-89005,-88862,-88720,-88577,-88435,-88294,-88152,-88011,-87871,-87730,-87590,-87450,-87310,-87171,-87032,-86893,-86755,-86616,-86479,-86341,-86204,-86066,-85930,-85793,-85657,-85521,-85385,-85250,-85114,-84980,-84845,-84710,-84576,-84443,-84309,-84176,-84043,-83910,-83777,-83645,-83513,-83381,-83250,-83118,-82987,-82857,-82726,-82596,-82466,-82336,-82207,-82078,-81949,-81820,-81691,-81563,-81435,-81307,-81180,-81053,-80925,-80799,-80672,-80546,-80420,-80294,-80168,-80043,-79918,-79793,-79668,-79544,-79420,-79296,-79172,-79048,-78925,-78802,-78679,-78557,-78434,-78312,-78190,-78068,-77947,-77826,-77705,-77584,-77463,-77343,-77223,-77103,-76983,-76864,-76744,-76625,-76506,-76388,-76269,-76151,-76033,-75915,-75797,-75680,-75563,-75446,-75329,-75213,-75096,-74980,-74864,-74748,-74633,-74517,-74402,-74287,-74172,-74058,-73944,-73829,-73715,-73602,-73488,-73375,-73262,-73149,-73036,-72923,-72811,-72699,-72587,-72475,-72363,-72252,-72140,-72029,-71918,-71808,-71697,-71587,-71477,-71367,-71257,-71147,-71038,-70929,-70820,-70711,-70602,-70494,-70385,-70277,-70169,-70061,-69954,-69846,-69739,-69632,-69525,-69418,-69312,-69205,-69099,-68993,-68887,-68781,-68676,-68570,-68465,-68360,-68255,-68151,-68046,-67942,-67837,-67733,-67629,-67526,-67422,-67319,-67216,-67113,-67010,-66907,-66804,-66702,-66600,-66498,-66396,-66294,-66192,-66091,-65989,-65888,-65787,-65686,-65586,-65485,-65385,-65285,-65185,-65085,-64985,-64885,-64786,-64687,-64587,-64488,-64389,-64291,-64192,-64094,-63996,-63897,-63799,-63702,-63604,-63506,-63409,-63312,-63215,-63118,-63021,-62924,-62828,-62731,-62635,-62539,-62443,-62347,-62251,-62156,-62060,-61965,-61870,-61775,-61680,-61585,-61491,-61396,-61302,-61208,-61114,-61020,-60926,-60833,-60739,-60646,-60552,-60459,-60366,-60273,-60181,-60088,-59996,-59903,-59811,-59719,-59627,-59535,-59444,-59352,-59261,-59169,-59078,-58987,-58896,-58805,-58715,-58624,-58534,-58443,-58353,-58263,-58173,-58083,-57994,-57904,-57815,-57725,-57636,-57547,-57458,-57369,-57281,-57192,-57104,-57015,-56927,-56839,-56751,-56663,-56575,-56487,-56400,-56312,-56225,-56138,-56051,-55964,-55877,-55790,-55704,-55617,-55531,-55444,-55358,-55272,-55186,-55100,-55015,-54929,-54843,-54758,-54673,-54587,-54502,-54417,-54333,-54248,-54163,-54079,-53994,-53910,-53826,-53741,-53657,-53574,-53490,-53406,-53322,-53239,-53156,-53072,-52989,-52906,-52823,-52740,-52657,-52575,-52492,-52410,-52327,-52245,-52163,-52081,-51999,-51917,-51835,-51754,-51672,-51591,-51509,-51428,-51347,-51266,-51185,-51104,-51023,-50942,-50862,-50781,-50701,-50621,-50540,-50460,-50380,-50300,-50221,-50141,-50061,-49982,-49902,-49823,-49744,-49664,-49585,-49506,-49427,-49349,-49270,-49191,-49113,-49034,-48956,-48878,-48799,-48721,-48643,-48565,-48488,-48410,-48332,-48255,-48177,-48100,-48022,-47945,-47868,-47791,-47714,-47637,-47560,-47484,-47407,-47331,-47254,-47178,-47102,-47025,-46949,-46873,-46797,-46721,-46646,-46570,-46494,-46419,-46343,-46268,-46193,-46118,-46042,-45967,-45892,-45818,-45743,-45668,-45593,-45519,-45444,-45370,-45296,-45221,-45147,-45073,-44999,-44925,-44851,-44778,-44704,-44630,-44557,-44483,-44410,-44337,-44263,-44190,-44117,-44044,-43971,-43898,-43826,-43753,-43680,-43608,-43535,-43463,-43390,-43318,-43246,-43174,-43102,-43030,-42958,-42886,-42814,-42743,-42671,-42600,-42528,-42457,-42385,-42314,-42243,-42172,-42101,-42030,-41959,-41888,-41817,-41747,-41676,-41605,-41535,-41465,-41394,-41324,-41254,-41184,-41113,-41043,-40973,-40904,-40834,-40764,-40694,-40625,-40555,-40486,-40416,-40347,-40278,-40208,-40139,-40070,-40001,-39932,-39863,-39794,-39726,-39657,-39588,-39520,-39451,-39383,-39314,-39246,-39178,-39110,-39042,-38973,-38905,-38837,-38770,-38702,-38634,-38566,-38499,-38431,-38364,-38296,-38229,-38161,-38094,-38027,-37960,-37893,-37826,-37759,-37692,-37625,-37558,-37491,-37425,-37358,-37291,-37225,-37158,-37092,-37026,-36959,-36893,-36827,-36761,-36695,-36629,-36563,-36497,-36431,-36365,-36300,-36234,-36168,-36103,-36037,-35972,-35907,-35841,-35776,-35711,-35646,-35580,-35515,-35450,-35385,-35321,-35256,-35191,-35126,-35062,-34997,-34932,-34868,-34803,-34739,-34675,-34610,-34546,-34482,-34418,-34354,-34289,-34225,-34162,-34098,-34034,-33970,-33906,-33843,-33779,-33715,-33652,-33588,-33525,-33461,-33398,-33335,-33272,-33208,-33145,-33082,-33019,-32956,-32893,-32830,-32767,-32705,-32642,-32579,-32516,-32454,-32391,-32329,-32266,-32204,-32141,-32079,-32017,-31955,-31892,-31830,-31768,-31706,-31644,-31582,-31520,-31458,-31396,-31335,-31273,-31211,-31150,-31088,-31026,-30965,-30904,-30842,-30781,-30719,-30658,-30597,-30536,-30474,-30413,-30352,-30291,-30230,-30169,-30108,-30048,-29987,-29926,-29865,-29805,-29744,-29683,-29623,-29562,-29502,-29441,-29381,-29321,-29260,-29200,-29140,-29080,-29020,-28959,-28899,-28839,-28779,-28719,-28660,-28600,-28540,-28480,-28420,-28361,-28301,-28241,-28182,-28122,-28063,-28003,-27944,-27884,-27825,-27766,-27707,-27647,-27588,-27529,-27470,-27411,-27352,-27293,-27234,-27175,-27116,-27057,-26998,-26940,-26881,-26822,-26763,-26705,-26646,-26588,-26529,-26471,-26412,-26354,-26295,-26237,-26179,-26120,-26062,-26004,-25946,-25888,-25830,-25772,-25714,-25656,-25598,-25540,-25482,-25424,-25366,-25308,-25251,-25193,-25135,-25078,-25020,-24962,-24905,-24847,-24790,-24732,-24675,-24618,-24560,-24503,-24446,-24389,-24331,-24274,-24217,-24160,-24103,-24046,-23989,-23932,-23875,-23818,-23761,-23704,-23647,-23591,-23534,-23477,-23420,-23364,-23307,-23250,-23194,-23137,-23081,-23024,-22968,-22911,-22855,-22799,-22742,-22686,-22630,-22573,-22517,-22461,-22405,-22349,-22293,-22237,-22181,-22125,-22069,-22013,-21957,-21901,-21845,-21789,-21733,-21678,-21622,-21566,-21510,-21455,-21399,-21343,-21288,-21232,-21177,-21121,-21066,-21010,-20955,-20900,-20844,-20789,-20734,-20678,-20623,-20568,-20513,-20457,-20402,-20347,-20292,-20237,-20182,-20127,-20072,-20017,-19962,-19907,-19852,-19797,-19742,-19688,-19633,-19578,-19523,-19469,-19414,-19359,-19305,-19250,-19195,-19141,-19086,-19032,-18977,-18923,-18868,-18814,-18760,-18705,-18651,-18597,-18542,-18488,-18434,-18380,-18325,-18271,-18217,-18163,-18109,-18055,-18001,-17946,-17892,-17838,-17784,-17731,-17677,-17623,-17569,-17515,-17461,-17407,-17353,-17300,-17246,-17192,-17138,-17085,-17031,-16977,-16924,-16870,-16817,-16763,-16710,-16656,-16603,-16549,-16496,-16442,-16389,-16335,-16282,-16229,-16175,-16122,-16069,-16015,-15962,-15909,-15856,-15802,-15749,-15696,-15643,-15590,-15537,-15484,-15431,-15378,-15325,-15272,-15219,-15166,-15113,-15060,-15007,-14954,-14901,-14848,-14795,-14743,-14690,-14637,-14584,-14531,-14479,-14426,-14373,-14321,-14268,-14215,-14163,-14110,-14057,-14005,-13952,-13900,-13847,-13795,-13742,-13690,-13637,-13585,-13533,-13480,-13428,-13375,-13323,-13271,-13218,-13166,-13114,-13062,-13009,-12957,-12905,-12853,-12800,-12748,-12696,-12644,-12592,-12540,-12488,-12436,-12383,-12331,-12279,-12227,-12175,-12123,-12071,-12019,-11967,-11916,-11864,-11812,-11760,-11708,-11656,-11604,-11552,-11501,-11449,-11397,-11345,-11293,-11242,-11190,-11138,-11086,-11035,-10983,-10931,-10880,-10828,-10777,-10725,-10673,-10622,-10570,-10519,-10467,-10415,-10364,-10312,-10261,-10209,-10158,-10106,-10055,-10004,-9952,-9901,-9849,-9798,-9747,-9695,-9644,-9592,-9541,-9490,-9438,-9387,-9336,-9285,-9233,-9182,-9131,-9080,-9028,-8977,-8926,-8875,-8824,-8772,-8721,-8670,-8619,-8568,-8517,-8466,-8414,-8363,-8312,-8261,-8210,-8159,-8108,-8057,-8006,-7955,-7904,-7853,-7802,-7751,-7700,-7649,-7598,-7547,-7496,-7445,-7395,-7344,-7293,-7242,-7191,-7140,-7089,-7038,-6988,-6937,-6886,-6835,-6784,-6733,-6683,-6632,-6581,-6530,-6480,-6429,-6378,-6327,-6277,-6226,-6175,-6124,-6074,-6023,-5972,-5922,-5871,-5820,-5770,-5719,-5668,-5618,-5567,-5517,-5466,-5415,-5365,-5314,-5264,-5213,-5162,-5112,-5061,-5011,-4960,-4910,-4859,-4808,-4758,-4707,-4657,-4606,-4556,-4505,-4455,-4404,-4354,-4303,-4253,-4202,-4152,-4101,-4051,-4001,-3950,-3900,-3849,-3799,-3748,-3698,-3648,-3597,-3547,-3496,-3446,-3395,-3345,-3295,-3244,-3194,-3144,-3093,-3043,-2992,-2942,-2892,-2841,-2791,-2741,-2690,-2640,-2590,-2539,-2489,-2439,-2388,-2338,-2288,-2237,-2187,-2137,-2086,-2036,-1986,-1935,-1885,-1835,-1784,-1734,-1684,-1633,-1583,-1533,-1483,-1432,-1382,-1332,-1281,-1231,-1181,-1131,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1131,1181,1231,1281,1332,1382,1432,1483,1533,1583,1633,1684,1734,1784,1835,1885,1935,1986,2036,2086,2137,2187,2237,2288,2338,2388,2439,2489,2539,2590,2640,2690,2741,2791,2841,2892,2942,2992,3043,3093,3144,3194,3244,3295,3345,3395,3446,3496,3547,3597,3648,3698,3748,3799,3849,3900,3950,4001,4051,4101,4152,4202,4253,4303,4354,4404,4455,4505,4556,4606,4657,4707,4758,4808,4859,4910,4960,5011,5061,5112,5162,5213,5264,5314,5365,5415,5466,5517,5567,5618,5668,5719,5770,5820,5871,5922,5972,6023,6074,6124,6175,6226,6277,6327,6378,6429,6480,6530,6581,6632,6683,6733,6784,6835,6886,6937,6988,7038,7089,7140,7191,7242,7293,7344,7395,7445,7496,7547,7598,7649,7700,7751,7802,7853,7904,7955,8006,8057,8108,8159,8210,8261,8312,8363,8414,8466,8517,8568,8619,8670,8721,8772,8824,8875,8926,8977,9028,9080,9131,9182,9233,9285,9336,9387,9438,9490,9541,9592,9644,9695,9747,9798,9849,9901,9952,10004,10055,10106,10158,10209,10261,10312,10364,10415,10467,10519,10570,10622,10673,10725,10777,10828,10880,10931,10983,11035,11086,11138,11190,11242,11293,11345,11397,11449,11501,11552,11604,11656,11708,11760,11812,11864,11916,11967,12019,12071,12123,12175,12227,12279,12331,12383,12436,12488,12540,12592,12644,12696,12748,12800,12853,12905,12957,13009,13062,13114,13166,13218,13271,13323,13375,13428,13480,13533,13585,13637,13690,13742,13795,13847,13900,13952,14005,14057,14110,14163,14215,14268,14321,14373,14426,14479,14531,14584,14637,14690,14743,14795,14848,14901,14954,15007,15060,15113,15166,15219,15272,15325,15378,15431,15484,15537,15590,15643,15696,15749,15802,15856,15909,15962,16015,16069,16122,16175,16229,16282,16335,16389,16442,16496,16549,16603,16656,16710,16763,16817,16870,16924,16977,17031,17085,17138,17192,17246,17300,17353,17407,17461,17515,17569,17623,17677,17731,17784,17838,17892,17946,18001,18055,18109,18163,18217,18271,18325,18380,18434,18488,18542,18597,18651,18705,18760,18814,18868,18923,18977,19032,19086,19141,19195,19250,19305,19359,19414,19469,19523,19578,19633,19688,19742,19797,19852,19907,19962,20017,20072,20127,20182,20237,20292,20347,20402,20457,20513,20568,20623,20678,20734,20789,20844,20900,20955,21010,21066,21121,21177,21232,21288,21343,21399,21455,21510,21566,21622,21678,21733,21789,21845,21901,21957,22013,22069,22125,22181,22237,22293,22349,22405,22461,22517,22573,22630,22686,22742,22799,22855,22911,22968,23024,23081,23137,23194,23250,23307,23364,23420,23477,23534,23591,23647,23704,23761,23818,23875,23932,23989,24046,24103,24160,24217,24274,24331,24389,24446,24503,24560,24618,24675,24732,24790,24847,24905,24962,25020,25078,25135,25193,25251,25308,25366,25424,25482,25540,25598,25656,25714,25772,25830,25888,25946,26004,26062,26120,26179,26237,26295,26354,26412,26471,26529,26588,26646,26705,26763,26822,26881,26940,26998,27057,27116,27175,27234,27293,27352,27411,27470,27529,27588,27647,27707,27766,27825,27884,27944,28003,28063,28122,28182,28241,28301,28361,28420,28480,28540,28600,28660,28719,28779,28839,28899,28959,29020,29080,29140,29200,29260,29321,29381,29441,29502,29562,29623,29683,29744,29805,29865,29926,29987,30048,30108,30169,30230,30291,30352,30413,30474,30536,30597,30658,30719,30781,30842,30904,30965,31026,31088,31150,31211,31273,31335,31396,31458,31520,31582,31644,31706,31768,31830,31892,31955,32017,32079,32141,32204,32266,32329,32391,32454,32516,32579,32642,32705,32767,32830,32893,32956,33019,33082,33145,33208,33272,33335,33398,33461,33525,33588,33652,33715,33779,33843,33906,33970,34034,34098,34162,34225,34289,34354,34418,34482,34546,34610,34675,34739,34803,34868,34932,34997,35062,35126,35191,35256,35321,35385,35450,35515,35580,35646,35711,35776,35841,35907,35972,36037,36103,36168,36234,36300,36365,36431,36497,36563,36629,36695,36761,36827,36893,36959,37026,37092,37158,37225,37291,37358,37425,37491,37558,37625,37692,37759,37826,37893,37960,38027,38094,38161,38229,38296,38364,38431,38499,38566,38634,38702,38770,38837,38905,38973,39042,39110,39178,39246,39314,39383,39451,39520,39588,39657,39726,39794,39863,39932,40001,40070,40139,40208,40278,40347,40416,40486,40555,40625,40694,40764,40834,40904,40973,41043,41113,41184,41254,41324,41394,41465,41535,41605,41676,41747,41817,41888,41959,42030,42101,42172,42243,42314,42385,42457,42528,42600,42671,42743,42814,42886,42958,43030,43102,43174,43246,43318,43390,43463,43535,43608,43680,43753,43826,43898,43971,44044,44117,44190,44263,44337,44410,44483,44557,44630,44704,44778,44851,44925,44999,45073,45147,45221,45296,45370,45444,45519,45593,45668,45743,45818,45892,45967,46042,46118,46193,46268,46343,46419,46494,46570,46646,46721,46797,46873,46949,47025,47102,47178,47254,47331,47407,47484,47560,47637,47714,47791,47868,47945,48022,48100,48177,48255,48332,48410,48488,48565,48643,48721,48799,48878,48956,49034,49113,49191,49270,49349,49427,49506,49585,49664,49744,49823,49902,49982,50061,50141,50221,50300,50380,50460,50540,50621,50701,50781,50862,50942,51023,51104,51185,51266,51347,51428,51509,51591,51672,51754,51835,51917,51999,52081,52163,52245,52327,52410,52492,52575,52657,52740,52823,52906,52989,53072,53156,53239,53322,53406,53490,53574,53657,53741,53826,53910,53994,54079,54163,54248,54333,54417,54502,54587,54673,54758,54843,54929,55015,55100,55186,55272,55358,55444,55531,55617,55704,55790,55877,55964,56051,56138,56225,56312,56400,56487,56575,56663,56751,56839,56927,57015,57104,57192,57281,57369,57458,57547,57636,57725,57815,57904,57994,58083,58173,58263,58353,58443,58534,58624,58715,58805,58896,58987,59078,59169,59261,59352,59444,59535,59627,59719,59811,59903,59996,60088,60181,60273,60366,60459,60552,60646,60739,60833,60926,61020,61114,61208,61302,61396,61491,61585,61680,61775,61870,61965,62060,62156,62251,62347,62443,62539,62635,62731,62828,62924,63021,63118,63215,63312,63409,63506,63604,63702,63799,63897,63996,64094,64192,64291,64389,64488,64587,64687,64786,64885,64985,65085,65185,65285,65385,65485,65586,65686,65787,65888,65989,66091,66192,66294,66396,66498,66600,66702,66804,66907,67010,67113,67216,67319,67422,67526,67629,67733,67837,67942,68046,68151,68255,68360,68465,68570,68676,68781,68887,68993,69099,69205,69312,69418,69525,69632,69739,69846,69954,70061,70169,70277,70385,70494,70602,70711,70820,70929,71038,71147,71257,71367,71477,71587,71697,71808,71918,72029,72140,72252,72363,72475,72587,72699,72811,72923,73036,73149,73262,73375,73488,73602,73715,73829,73944,74058,74172,74287,74402,74517,74633,74748,74864,74980,75096,75213,75329,75446,75563,75680,75797,75915,76033,76151,76269,76388,76506,76625,76744,76864,76983,77103,77223,77343,77463,77584,77705,77826,77947,78068,78190,78312,78434,78557,78679,78802,78925,79048,79172,79296,79420,79544,79668,79793,79918,80043,80168,80294,80420,80546,80672,80799,80925,81053,81180,81307,81435,81563,81691,81820,81949,82078,82207,82336,82466,82596,82726,82857,82987,83118,83250,83381,83513,83645,83777,83910,84043,84176,84309,84443,84576,84710,84845,84980,85114,85250,85385,85521,85657,85793,85930,86066,86204,86341,86479,86616,86755,86893,87032,87171,87310,87450,87590,87730,87871,88011,88152,88294,88435,88577,88720,88862,89005,89148,89292,89435,89579,89724,89868,90013,90158,90304,90450,90596,90742,90889,91036,91184,91332,91480,91628,91777,91926,92075,92225,92375,92525,92675,92826,92978,93129,93281,93434,93586,93739,93892,94046,94200,94354,94509,94664,94819,94975,95131,95287,95444,95601,95758,95916,96074,96233,96391,96551,96710,96870,97030,97191,97352,97513,97675,97837,98e3,98163,98326,98489,98653,98818,98982,99148,99313,99479,99645,99812,99979,100146,100314,100482,100651,100820,100990,101159,101330,101500,101671,101843,102015,102187,102360,102533,102706,102880,103054,103229,103404,103580,103756,103933,104109,104287,104465,104643,104821,105e3,105180,105360,105540,105721,105902,106084,106266,106449,106632,106816,107e3,107184,107369,107555,107741,107927,108114,108301,108489,108677,108866,109055,109245,109435,109626,109817,110008,110200,110393,110586,110780,110974,111169,111364,111560,111756,111952,112150,112347,112546,112744,112944,113143,113344,113545,113746,113948,114151,114354,114557,114761,114966,115171,115377,115583,115790,115998,116206,116414,116623,116833,117044,117254,117466,117678,117891,118104,118318,118532,118747,118963,119179,119396,119613,119831,120050,120269,120489,120709,120930,121152,121374,121597,121821,122045,122270,122496,122722,122949,123176,123404,123633,123863,124093,124324,124555,124787,125020,125254,125488,125723,125959,126195,126432,126669,126908,127147,127387,127627,127869,128111,128353,128597,128841,129086,129332,129578,129825,130073,130322,130571,130821,131072,131324,131576,131830,132084,132339,132594,132851,133108,133366,133625,133884,134145,134406,134668,134931,135195,135459,135725,135991,136258,136526,136795,137065,137335,137607,137879,138152,138426,138701,138977,139254,139532,139810,140090,140370,140651,140934,141217,141501,141786,142072,142359,142647,142936,143226,143517,143808,144101,144395,144690,144986,145282,145580,145879,146179,146480,146782,147084,147388,147693,148e3,148307,148615,148924,149235,149546,149859,150172,150487,150803,151120,151438,151757,152077,152399,152722,153045,153370,153697,154024,154352,154682,155013,155345,155678,156013,156349,156686,157024,157363,157704,158046,158389,158734,159079,159427,159775,160125,160476,160828,161182,161537,161893,162251,162610,162970,163332,163695,164060,164426,164793,165162,165532,165904,166277,166651,167027,167405,167784,168164,168546,168930,169315,169701,170089,170479,170870,171263,171657,172053,172451,172850,173251,173653,174057,174463,174870,175279,175690,176102,176516,176932,177349,177769,178190,178612,179037,179463,179891,180321,180753,181186,181622,182059,182498,182939,183382,183827,184274,184722,185173,185625,186080,186536,186995,187455,187918,188382,188849,189318,189789,190261,190736,191213,191693,192174,192658,193143,193631,194122,194614,195109,195606,196105,196606,197110,197616,198125,198636,199149,199664,200182,200703,201226,201751,202279,202809,203342,203878,204416,204956,205500,206045,206594,207145,207699,208255,208815,209376,209941,210509,211079,211652,212228,212807,213389,213973,214561,215151,215745,216341,216941,217544,218149,218758,219370,219985,220603,221225,221849,222477,223108,223743,224381,225022,225666,226314,226966,227621,228279,228941,229606,230275,230948,231624,232304,232988,233676,234367,235062,235761,236463,237170,237881,238595,239314,240036,240763,241493,242228,242967,243711,244458,245210,245966,246727,247492,248261,249035,249813,250596,251384,252176,252973,253774,254581,255392,256208,257029,257855,258686,259522,260363,261209,262060,262917,263779,264646,265519,266397,267280,268169,269064,269965,270871,271782,272700,273624,274553,275489,276430,277378,278332,279292,280258,281231,282210,283195,284188,285186,286192,287204,288223,289249,290282,291322,292369,293423,294485,295554,296630,297714,298805,299904,301011,302126,303248,304379,305517,306664,307819,308983,310154,311335,312524,313721,314928,316143,317368,318601,319844,321097,322358,323629,324910,326201,327502,328812,330133,331464,332805,334157,335519,336892,338276,339671,341078,342495,343924,345364,346816,348280,349756,351244,352744,354257,355783,357321,358872,360436,362013,363604,365208,366826,368459,370105,371765,373440,375130,376835,378555,380290,382040,383807,385589,387387,389202,391034,392882,394747,396630,398530,400448,402384,404338,406311,408303,410314,412344,414395,416465,418555,420666,422798,424951,427125,429321,431540,433781,436045,438332,440643,442978,445337,447720,450129,452564,455024,457511,460024,462565,465133,467730,470355,473009,475692,478406,481150,483925,486732,489571,492443,495348,498287,501261,504269,507313,510394,513512,516667,519861,523094,526366,529680,533034,536431,539870,543354,546881,550455,554074,557741,561456,565221,569035,572901,576818,580789,584815,588896,593033,597229,601483,605798,610174,614613,619117,623686,628323,633028,637803,642651,647572,652568,657640,662792,668024,673338,678737,684223,689797,695462,701219,707072,713023,719074,725227,731486,737853,744331,750922,757631,764460,771411,778490,785699,793041,800521,808143,815910,823827,831898,840127,848520,857081,865817,874730,883829,893117,902602,912289,922186,932298,942633,953199,964003,975054,986361,997931,1009774,1021901,1034322,1047046,1060087,1073455,1087164,1101225,1115654,1130465,1145673,1161294,1177345,1193846,1210813,1228269,1246234,1264730,1283783,1303416,1323658,1344537,1366084,1388330,1411312,1435065,1459630,1485049,1511367,1538632,1566898,1596220,1626658,1658278,1691149,1725348,1760956,1798063,1836758,1877161,1919378,1963536,2009771,2058233,2109087,2162516,2218719,2277919,2340362,2406322,2476104,2550052,2628549,2712030,2800983,2895966,2997613,3106651,3223918,3350381,3487165,3635590,3797206,3973855,4167737,4381502,4618375,4882318,5178251,5512368,5892567,6329090,6835455,7429880,8137527,8994149,10052327,11392683,13145455,15535599,18988036,24413316,34178904,56965752,170910304]),Pr=new Uint32Array([0,333772,667544,1001315,1335086,1668857,2002626,2336395,2670163,3003929,3337694,3671457,4005219,4338979,4672736,5006492,5340245,5673995,6007743,6341488,6675230,7008968,7342704,7676435,8010164,8343888,8677609,9011325,9345037,9678744,10012447,10346145,10679838,11013526,11347209,11680887,12014558,12348225,12681885,13015539,13349187,13682829,14016464,14350092,14683714,15017328,15350936,15684536,16018129,16351714,16685291,17018860,17352422,17685974,18019518,18353054,18686582,19020100,19353610,19687110,20020600,20354080,20687552,21021014,21354466,21687906,22021338,22354758,22688168,23021568,23354956,23688332,24021698,24355052,24688396,25021726,25355046,25688352,26021648,26354930,26688200,27021456,27354702,27687932,28021150,28354356,28687548,29020724,29353888,29687038,30020174,30353296,30686404,31019496,31352574,31685636,32018684,32351718,32684734,33017736,33350722,33683692,34016648,34349584,34682508,35015412,35348300,35681172,36014028,36346868,36679688,37012492,37345276,37678044,38010792,38343524,38676240,39008936,39341612,39674272,40006912,40339532,40672132,41004716,41337276,41669820,42002344,42334848,42667332,42999796,43332236,43664660,43997060,44329444,44661800,44994140,45326456,45658752,45991028,46323280,46655512,46987720,47319908,47652072,47984212,48316332,48648428,48980500,49312548,49644576,49976580,50308556,50640512,50972444,51304352,51636236,51968096,52299928,52631740,52963524,53295284,53627020,53958728,54290412,54622068,54953704,55285308,55616888,55948444,56279972,56611472,56942948,57274396,57605816,57937212,58268576,58599916,58931228,59262512,59593768,59924992,60256192,60587364,60918508,61249620,61580704,61911760,62242788,62573788,62904756,63235692,63566604,63897480,64228332,64559148,64889940,65220696,65551424,65882120,66212788,66543420,66874024,67204600,67535136,67865648,68196120,68526568,68856984,69187360,69517712,69848024,70178304,70508560,70838776,71168960,71499112,71829224,72159312,72489360,72819376,73149360,73479304,73809216,74139096,74468936,74798744,75128520,75458264,75787968,76117632,76447264,76776864,77106424,77435952,77765440,78094888,78424304,78753688,79083032,79412336,79741608,80070840,80400032,80729192,81058312,81387392,81716432,82045440,82374408,82703336,83032224,83361080,83689896,84018664,84347400,84676096,85004760,85333376,85661952,85990488,86318984,86647448,86975864,87304240,87632576,87960872,88289128,88617344,88945520,89273648,89601736,89929792,90257792,90585760,90913688,91241568,91569408,91897200,92224960,92552672,92880336,93207968,93535552,93863088,94190584,94518040,94845448,95172816,95500136,95827416,96154648,96481832,96808976,97136080,97463136,97790144,98117112,98444032,98770904,99097736,99424520,99751256,100077944,100404592,100731192,101057744,101384248,101710712,102037128,102363488,102689808,103016080,103342312,103668488,103994616,104320696,104646736,104972720,105298656,105624552,105950392,106276184,106601928,106927624,107253272,107578872,107904416,108229920,108555368,108880768,109206120,109531416,109856664,110181872,110507016,110832120,111157168,111482168,111807112,112132008,112456856,112781648,113106392,113431080,113755720,114080312,114404848,114729328,115053760,115378136,115702464,116026744,116350960,116675128,116999248,117323312,117647320,117971272,118295176,118619024,118942816,119266560,119590248,119913880,120237456,120560984,120884456,121207864,121531224,121854528,122177784,122500976,122824112,123147200,123470224,123793200,124116120,124438976,124761784,125084528,125407224,125729856,126052432,126374960,126697424,127019832,127342184,127664472,127986712,128308888,128631008,128953072,129275080,129597024,129918912,130240744,130562520,130884232,131205888,131527480,131849016,132170496,132491912,132813272,133134576,133455816,133776992,134098120,134419184,134740176,135061120,135382e3,135702816,136023584,136344272,136664912,136985488,137306016,137626464,137946864,138267184,138587456,138907664,139227808,139547904,139867920,140187888,140507776,140827616,141147392,141467104,141786752,142106336,142425856,142745312,143064720,143384048,143703312,144022512,144341664,144660736,144979744,145298704,145617584,145936400,146255168,146573856,146892480,147211040,147529536,147847968,148166336,148484640,148802880,149121056,149439152,149757200,150075168,150393072,150710912,151028688,151346400,151664048,151981616,152299136,152616576,152933952,153251264,153568496,153885680,154202784,154519824,154836784,155153696,155470528,155787296,156104e3,156420624,156737200,157053696,157370112,157686480,158002768,158318976,158635136,158951216,159267232,159583168,159899040,160214848,160530592,160846256,161161840,161477376,161792832,162108208,162423520,162738768,163053952,163369040,163684080,163999040,164313936,164628752,164943504,165258176,165572784,165887312,166201776,166516160,166830480,167144736,167458912,167773008,168087040,168400992,168714880,169028688,169342432,169656096,169969696,170283216,170596672,170910032,171223344,171536576,171849728,172162800,172475808,172788736,173101600,173414384,173727104,174039728,174352288,174664784,174977200,175289536,175601792,175913984,176226096,176538144,176850096,177161984,177473792,177785536,178097200,178408784,178720288,179031728,179343088,179654368,179965568,180276704,180587744,180898720,181209616,181520448,181831184,182141856,182452448,182762960,183073408,183383760,183694048,184004240,184314368,184624416,184934400,185244288,185554096,185863840,186173504,186483072,186792576,187102e3,187411344,187720608,188029808,188338912,188647936,188956896,189265760,189574560,189883264,190191904,190500448,190808928,191117312,191425632,191733872,192042016,192350096,192658096,192966e3,193273840,193581584,193889264,194196848,194504352,194811792,195119136,195426400,195733584,196040688,196347712,196654656,196961520,197268304,197574992,197881616,198188144,198494592,198800960,199107248,199413456,199719584,200025616,200331584,200637456,200943248,201248960,201554576,201860128,202165584,202470960,202776256,203081456,203386592,203691632,203996592,204301472,204606256,204910976,205215600,205520144,205824592,206128960,206433248,206737456,207041584,207345616,207649568,207953424,208257216,208560912,208864512,209168048,209471488,209774832,210078112,210381296,210684384,210987408,211290336,211593184,211895936,212198608,212501184,212803680,213106096,213408432,213710672,214012816,214314880,214616864,214918768,215220576,215522288,215823920,216125472,216426928,216728304,217029584,217330784,217631904,217932928,218233856,218534704,218835472,219136144,219436720,219737216,220037632,220337952,220638192,220938336,221238384,221538352,221838240,222138032,222437728,222737344,223036880,223336304,223635664,223934912,224234096,224533168,224832160,225131072,225429872,225728608,226027232,226325776,226624240,226922608,227220880,227519056,227817152,228115168,228413088,228710912,229008640,229306288,229603840,229901312,230198688,230495968,230793152,231090256,231387280,231684192,231981024,232277760,232574416,232870960,233167440,233463808,233760096,234056288,234352384,234648384,234944304,235240128,235535872,235831504,236127056,236422512,236717888,237013152,237308336,237603424,237898416,238193328,238488144,238782864,239077488,239372016,239666464,239960816,240255072,240549232,240843312,241137280,241431168,241724960,242018656,242312256,242605776,242899200,243192512,243485744,243778896,244071936,244364880,244657744,244950496,245243168,245535744,245828224,246120608,246412912,246705104,246997216,247289216,247581136,247872960,248164688,248456320,248747856,249039296,249330640,249621904,249913056,250204128,250495088,250785968,251076736,251367424,251658016,251948512,252238912,252529200,252819408,253109520,253399536,253689456,253979280,254269008,254558640,254848176,255137632,255426976,255716224,256005376,256294432,256583392,256872256,257161024,257449696,257738272,258026752,258315136,258603424,258891600,259179696,259467696,259755600,260043392,260331104,260618704,260906224,261193632,261480960,261768176,262055296,262342320,262629248,262916080,263202816,263489456,263776e3,264062432,264348784,264635024,264921168,265207216,265493168,265779024,266064784,266350448,266636e3,266921472,267206832,267492096,267777264,268062336,268347312,268632192,268916960,269201632,269486208,269770688,270055072,270339360,270623552,270907616,271191616,271475488,271759296,272042976,272326560,272610048,272893440,273176736,273459936,273743040,274026048,274308928,274591744,274874432,275157024,275439520,275721920,276004224,276286432,276568512,276850528,277132416,277414240,277695936,277977536,278259040,278540448,278821728,279102944,279384032,279665056,279945952,280226752,280507456,280788064,281068544,281348960,281629248,281909472,282189568,282469568,282749440,283029248,283308960,283588544,283868032,284147424,284426720,284705920,284985024,285264e3,285542912,285821696,286100384,286378976,286657440,286935840,287214112,287492320,287770400,288048384,288326240,288604032,288881696,289159264,289436768,289714112,289991392,290268576,290545632,290822592,291099456,291376224,291652896,291929440,292205888,292482272,292758528,293034656,293310720,293586656,293862496,294138240,294413888,294689440,294964864,295240192,295515424,295790560,296065600,296340512,296615360,296890080,297164704,297439200,297713632,297987936,298262144,298536256,298810240,299084160,299357952,299631648,299905248,300178720,300452128,300725408,300998592,301271680,301544640,301817536,302090304,302362976,302635520,302908e3,303180352,303452608,303724768,303996800,304268768,304540608,304812320,305083968,305355520,305626944,305898272,306169472,306440608,306711616,306982528,307253344,307524064,307794656,308065152,308335552,308605856,308876032,309146112,309416096,309685984,309955744,310225408,310494976,310764448,311033824,311303072,311572224,311841280,312110208,312379040,312647776,312916416,313184960,313453376,313721696,313989920,314258016,314526016,314793920,315061728,315329408,315597024,315864512,316131872,316399168,316666336,316933408,317200384,317467232,317733984,318000640,318267200,318533632,318799968,319066208,319332352,319598368,319864288,320130112,320395808,320661408,320926912,321192320,321457632,321722816,321987904,322252864,322517760,322782528,323047200,323311744,323576192,323840544,324104800,324368928,324632992,324896928,325160736,325424448,325688096,325951584,326215008,326478304,326741504,327004608,327267584,327530464,327793248,328055904,328318496,328580960,328843296,329105568,329367712,329629760,329891680,330153536,330415264,330676864,330938400,331199808,331461120,331722304,331983392,332244384,332505280,332766048,333026752,333287296,333547776,333808128,334068384,334328544,334588576,334848512,335108352,335368064,335627712,335887200,336146624,336405920,336665120,336924224,337183200,337442112,337700864,337959552,338218112,338476576,338734944,338993184,339251328,339509376,339767296,340025120,340282848,340540480,340797984,341055392,341312704,341569888,341826976,342083968,342340832,342597600,342854272,343110848,343367296,343623648,343879904,344136032,344392064,344648e3,344903808,345159520,345415136,345670656,345926048,346181344,346436512,346691616,346946592,347201440,347456224,347710880,347965440,348219872,348474208,348728448,348982592,349236608,349490528,349744320,349998048,350251648,350505152,350758528,351011808,351264992,351518048,351771040,352023872,352276640,352529280,352781824,353034272,353286592,353538816,353790944,354042944,354294880,354546656,354798368,355049952,355301440,355552800,355804096,356055264,356306304,356557280,356808128,357058848,357309504,357560032,357810464,358060768,358311008,358561088,358811104,359060992,359310784,359560480,359810048,360059520,360308896,360558144,360807296,361056352,361305312,361554144,361802880,362051488,362300032,362548448,362796736,363044960,363293056,363541024,363788928,364036704,364284384,364531936,364779392,365026752,365274016,365521152,365768192,366015136,366261952,366508672,366755296,367001792,367248192,367494496,367740704,367986784,368232768,368478656,368724416,368970080,369215648,369461088,369706432,369951680,370196800,370441824,370686752,370931584,371176288,371420896,371665408,371909792,372154080,372398272,372642336,372886304,373130176,373373952,373617600,373861152,374104608,374347936,374591168,374834304,375077312,375320224,375563040,375805760,376048352,376290848,376533248,376775520,377017696,377259776,377501728,377743584,377985344,378227008,378468544,378709984,378951328,379192544,379433664,379674688,379915584,380156416,380397088,380637696,380878176,381118560,381358848,381599040,381839104,382079072,382318912,382558656,382798304,383037856,383277280,383516640,383755840,383994976,384233984,384472896,384711712,384950400,385188992,385427488,385665888,385904160,386142336,386380384,386618368,386856224,387093984,387331616,387569152,387806592,388043936,388281152,388518272,388755296,388992224,389229024,389465728,389702336,389938816,390175200,390411488,390647680,390883744,391119712,391355584,391591328,391826976,392062528,392297984,392533312,392768544,393003680,393238720,393473632,393708448,393943168,394177760,394412256,394646656,394880960,395115136,395349216,395583200,395817088,396050848,396284512,396518080,396751520,396984864,397218112,397451264,397684288,397917248,398150080,398382784,398615424,398847936,399080320,399312640,399544832,399776928,400008928,400240832,400472608,400704288,400935872,401167328,401398720,401629984,401861120,402092192,402323136,402553984,402784736,403015360,403245888,403476320,403706656,403936896,404167008,404397024,404626944,404856736,405086432,405316032,405545536,405774912,406004224,406233408,406462464,406691456,406920320,407149088,407377760,407606336,407834784,408063136,408291392,408519520,408747584,408975520,409203360,409431072,409658720,409886240,410113664,410340992,410568192,410795296,411022304,411249216,411476032,411702720,411929312,412155808,412382176,412608480,412834656,413060736,413286720,413512576,413738336,413964e3,414189568,414415040,414640384,414865632,415090784,415315840,415540800,415765632,415990368,416215008,416439552,416663968,416888288,417112512,417336640,417560672,417784576,418008384,418232096,418455712,418679200,418902624,419125920,419349120,419572192,419795200,420018080,420240864,420463552,420686144,420908608,421130976,421353280,421575424,421797504,422019488,422241344,422463104,422684768,422906336,423127776,423349120,423570400,423791520,424012576,424233536,424454368,424675104,424895744,425116288,425336736,425557056,425777280,425997408,426217440,426437376,426657184,426876928,427096544,427316064,427535488,427754784,427974016,428193120,428412128,428631040,428849856,429068544,429287168,429505664,429724064,429942368,430160576,430378656,430596672,430814560,431032352,431250048,431467616,431685120,431902496,432119808,432336992,432554080,432771040,432987936,433204736,433421408,433637984,433854464,434070848,434287104,434503296,434719360,434935360,435151232,435367008,435582656,435798240,436013696,436229088,436444352,436659520,436874592,437089568,437304416,437519200,437733856,437948416,438162880,438377248,438591520,438805696,439019744,439233728,439447584,439661344,439875008,440088576,440302048,440515392,440728672,440941824,441154880,441367872,441580736,441793472,442006144,442218720,442431168,442643552,442855808,443067968,443280032,443492e3,443703872,443915648,444127296,444338880,444550336,444761696,444972992,445184160,445395232,445606176,445817056,446027840,446238496,446449088,446659552,446869920,447080192,447290400,447500448,447710432,447920320,448130112,448339776,448549376,448758848,448968224,449177536,449386720,449595808,449804800,450013664,450222464,450431168,450639776,450848256,451056640,451264960,451473152,451681248,451889248,452097152,452304960,452512672,452720288,452927808,453135232,453342528,453549760,453756864,453963904,454170816,454377632,454584384,454791008,454997536,455203968,455410304,455616544,455822688,456028704,456234656,456440512,456646240,456851904,457057472,457262912,457468256,457673536,457878688,458083744,458288736,458493600,458698368,458903040,459107616,459312096,459516480,459720768,459924960,460129056,460333056,460536960,460740736,460944448,461148064,461351584,461554976,461758304,461961536,462164640,462367680,462570592,462773440,462976160,463178816,463381344,463583776,463786144,463988384,464190560,464392608,464594560,464796448,464998208,465199872,465401472,465602944,465804320,466005600,466206816,466407904,466608896,466809824,467010624,467211328,467411936,467612480,467812896,468013216,468213440,468413600,468613632,468813568,469013440,469213184,469412832,469612416,469811872,470011232,470210528,470409696,470608800,470807776,471006688,471205472,471404192,471602784,471801312,471999712,472198048,472396288,472594400,472792448,472990400,473188256,473385984,473583648,473781216,473978688,474176064,474373344,474570528,474767616,474964608,475161504,475358336,475555040,475751648,475948192,476144608,476340928,476537184,476733312,476929376,477125344,477321184,477516960,477712640,477908224,478103712,478299104,478494400,478689600,478884704,479079744,479274656,479469504,479664224,479858880,480053408,480247872,480442240,480636512,480830656,481024736,481218752,481412640,481606432,481800128,481993760,482187264,482380704,482574016,482767264,482960416,483153472,483346432,483539296,483732064,483924768,484117344,484309856,484502240,484694560,484886784,485078912,485270944,485462880,485654720,485846464,486038144,486229696,486421184,486612576,486803840,486995040,487186176,487377184,487568096,487758912,487949664,488140320,488330880,488521312,488711712,488901984,489092160,489282240,489472256,489662176,489851968,490041696,490231328,490420896,490610336,490799712,490988960,491178144,491367232,491556224,491745120,491933920,492122656,492311264,492499808,492688256,492876608,493064864,493253056,493441120,493629120,493817024,494004832,494192544,494380160,494567712,494755136,494942496,495129760,495316928,495504e3,495691008,495877888,496064704,496251424,496438048,496624608,496811040,496997408,497183680,497369856,497555936,497741920,497927840,498113632,498299360,498484992,498670560,498856e3,499041376,499226656,499411840,499596928,499781920,499966848,500151680,500336416,500521056,500705600,500890080,501074464,501258752,501442944,501627040,501811072,501995008,502178848,502362592,502546240,502729824,502913312,503096704,50328e4,503463232,503646368,503829408,504012352,504195200,504377984,504560672,504743264,504925760,505108192,505290496,505472736,505654912,505836960,506018944,506200832,506382624,506564320,506745952,506927488,507108928,507290272,507471552,507652736,507833824,508014816,508195744,508376576,508557312,508737952,508918528,509099008,509279392,509459680,509639904,509820032,510000064,51018e4,510359872,510539648,510719328,510898944,511078432,511257856,511437216,511616448,511795616,511974688,512153664,512332576,512511392,512690112,512868768,513047296,513225792,513404160,513582432,513760640,513938784,514116800,514294752,514472608,514650368,514828064,515005664,515183168,515360608,515537952,515715200,515892352,516069440,516246432,516423328,516600160,516776896,516953536,517130112,517306592,517482976,517659264,517835488,518011616,518187680,518363648,518539520,518715296,518891008,519066624,519242144,519417600,519592960,519768256,519943424,520118528,520293568,520468480,520643328,520818112,520992800,521167392,521341888,521516320,521690656,521864896,522039072,522213152,522387168,522561056,522734912,522908640,523082304,523255872,523429376,523602784,523776096,523949312,524122464,524295552,524468512,524641440,524814240,524986976,525159616,525332192,525504640,525677056,525849344,526021568,526193728,526365792,526537760,526709632,526881440,527053152,527224800,527396352,527567840,527739200,527910528,528081728,528252864,528423936,528594880,528765760,528936576,529107296,529277920,529448480,529618944,529789344,529959648,530129856,5303e5,530470048,53064e4,530809888,530979712,531149440,531319072,531488608,531658080,531827488,531996800,532166016,532335168,532504224,532673184,532842080,533010912,533179616,533348288,533516832,533685312,533853728,534022048,534190272,534358432,534526496,534694496,534862400,535030240,535197984,535365632,535533216,535700704,535868128,536035456,536202720,536369888,536536992,536704e3,536870912]);var i0=0;var Ar=2;var cn=4,zt=32*65536,Kr=-2147483648,qa=2147483647,Ko=4*65536,ur=41*65536;var s0=[0,8,109,220,222,241,149,107,75,248,254,140,16,66,74,21,211,47,80,242,154,27,205,128,161,89,77,36,95,110,85,48,212,140,211,249,22,79,200,50,28,188,52,140,202,120,68,145,62,70,184,190,91,197,152,224,149,104,25,178,252,182,202,182,141,197,4,81,181,242,145,42,39,227,156,198,225,193,219,93,122,175,249,0,175,143,70,239,46,246,163,53,163,109,168,135,2,235,25,92,20,145,138,77,69,166,78,176,173,212,166,113,94,161,41,50,239,49,111,164,70,60,2,37,171,75,136,156,11,56,42,146,138,229,73,146,77,61,98,196,135,106,63,197,195,86,96,203,113,101,170,247,181,113,80,250,108,7,255,237,129,226,79,107,112,166,103,241,24,223,239,120,198,58,60,82,128,3,184,66,143,224,145,224,81,206,163,45,63,90,168,114,59,33,159,95,28,139,123,98,125,196,15,70,194,253,54,14,109,226,71,17,161,93,186,87,244,138,20,52,123,251,26,36,17,46,52,231,232,76,31,221,84,37,216,165,212,106,197,242,98,43,39,175,254,145,190,84,118,222,187,136,120,163,236,249],Yo=0,jo=0,lh=0;function ye(){return jo=jo+1&255,lh++,s0[jo]}function j1(){return Yo=Yo+1&255,s0[Yo]}function q1(){Yo=0,jo=0}function X1(e,t){Yo=e&255,jo=t&255}function $1(){return{rndIndex:Yo,prndIndex:jo}}var rb=s0.length;var uo=536870912,tn=1073741824,Sn=2147483648,Xa=3221225472;function Yr(e,t){if(t=t>>>0,t<512)return 2048;let n=(e>>>0<<3)/(t>>>8),r=Math.floor(n)>>>0;return r<=2048?r:2048}function $t(e,t,n,r){let o=n-e|0,a=r-t|0;return o===0&&a===0?0:o>=0?a>=0?o>a?Pr[Yr(a,o)]>>>0:tn-1-Pr[Yr(o,a)]>>>0:(a=-a,o>a?-Pr[Yr(a,o)]>>>0:Xa+Pr[Yr(o,a)]>>>0):(o=-o,a>=0?o>a?Sn-1-Pr[Yr(a,o)]>>>0:tn+Pr[Yr(o,a)]>>>0:(a=-a,o>a?Sn+Pr[Yr(a,o)]>>>0:Xa-1-Pr[Yr(o,a)]>>>0))}var jr=[],c0=!1;function Q1(){jr=[],c0=!1}function At(e){jr.push(e)}function Yn(e){e.removed=!0}function J1(){c0=!0;for(let t=0;t<jr.length;t++){let n=jr[t];n.removed||n.tick&&n.tick()}c0=!1;let e=!1;for(let t of jr)if(t.removed){e=!0;break}e&&(jr=jr.filter(t=>!t.removed))}function qo(){return jr}var $a=[],Xo=0,ds=0,ef=0,tf=0,nf,rf;function of(e,t){let n=e.blockMap;Xo=n.width,ds=n.height,ef=n.originX<<16,tf=n.originY<<16,$a=new Array(Xo*ds).fill(null),nf=t.sectorAt,rf=t.subSectorAt}function fo(e){e.flags&q.MF_NOSECTOR||(e.snext&&(e.snext.sprev=e.sprev),e.sprev?e.sprev.snext=e.snext:e.sector&&(e.sector.thingList=e.snext),e.snext=e.sprev=null,e.sector=null),e.flags&q.MF_NOBLOCKMAP||(e.bnext&&(e.bnext.bprev=e.bprev),e.bprev?e.bprev.bnext=e.bnext:e.blockIndex>=0&&($a[e.blockIndex]=e.bnext),e.bnext=e.bprev=null,e.blockIndex=-1)}function Tr(e){if(e.subSector=rf(e.x,e.y),!(e.flags&q.MF_NOSECTOR)){let t=nf(e.x,e.y);e.sector=t,e.sprev=null,e.snext=t.thingList,t.thingList&&(t.thingList.sprev=e),t.thingList=e}if(!(e.flags&q.MF_NOBLOCKMAP)){let t=e.x-ef>>23,n=e.y-tf>>23;if(t>=0&&t<Xo&&n>=0&&n<ds){let r=n*Xo+t,o=$a[r];e.bprev=null,e.bnext=o,o&&(o.bprev=e),$a[r]=e,e.blockIndex=r}else e.bnext=e.bprev=null,e.blockIndex=-1}}function jn(e,t,n){if(e<0||t<0||e>=Xo||t>=ds)return!0;let r=$a[t*Xo+e];for(;r;){let o=r.bnext;if(!n(r))return!1;r=o}return!0}function qn(e,t){return e=Math.abs(e)|0,t=Math.abs(t)|0,e<t?e+t-(e>>1)|0:e+t-(t>>1)|0}function un(e,t,n){if(n.dx===0)return e<=n.v1x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.v1y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.v1x|0,o=t-n.v1y|0,a=_e(n.dy>>16,r);return _e(o,n.dx>>16)<a?0:1}function uh(e){return{x:e.v1x,y:e.v1y,dx:e.dx,dy:e.dy}}function ms(e,t,n){if(n.dx===0)return e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,o=t-n.y|0;if((n.dy^n.dx^r^o)&2147483648)return(n.dy^r)&2147483648?1:0;let a=_e(n.dy>>8,r>>8);return _e(o>>8,n.dx>>8)<a?0:1}function lf(e,t){return e===0?1:t===0?0:(t^e)<0?3:2}function wr(e){if(e.sideNum[1]===-1||!e.frontSector||!e.backSector)return{top:0,bottom:0,range:0,lowFloor:0};let t=e.frontSector,n=e.backSector,r=t.ceilingHeight<n.ceilingHeight?t.ceilingHeight:n.ceilingHeight,o,a;return t.floorHeight>n.floorHeight?(o=t.floorHeight,a=n.floorHeight):(o=n.floorHeight,a=t.floorHeight),{top:r,bottom:o,range:r-o|0,lowFloor:a}}var gn=0,bn=1,vn=2,xn=3;function cf(e,t){let n,r;switch(t.slopeType){case 0:n=e[gn]>t.v1y?1:0,r=e[bn]>t.v1y?1:0,t.dx<0&&(n^=1,r^=1);break;case 1:n=e[xn]<t.v1x?1:0,r=e[vn]<t.v1x?1:0,t.dy<0&&(n^=1,r^=1);break;case 2:n=un(e[vn],e[gn],t),r=un(e[xn],e[bn],t);break;case 3:n=un(e[xn],e[gn],t),r=un(e[vn],e[bn],t);break;default:return-1}return n===r?n:-1}var Xn=1,Qa=2,fh=4,u0=8,f0=128,d0=0,uf=0;function qr(){return++d0}function ff(){d0=0,uf=0}var Qt={x:0,y:0,dx:0,dy:0};function df(){return Array.from({length:f0},()=>({frac:0,isALine:!1,line:null,thing:null}))}var m0={trace:Qt,intercepts:df(),count:0,earlyOut:!1},p0={trace:{x:0,y:0,dx:0,dy:0},intercepts:df(),count:0,earlyOut:!1},h0,ps;function mf(e){h0=e,ps=e.source}function pf(e,t){let n=_e(t.dy>>8,e.dx)-_e(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=_e(t.x-e.x>>8,t.dy)+_e(e.y-t.y>>8,t.dx)|0;return Pt(r,n)}function hf(e,t){let n=e.trace,r,o;if(n.dx>65536*16||n.dy>65536*16||n.dx<-65536*16||n.dy<-65536*16?(r=ms(t.v1x,t.v1y,n),o=ms(t.v2x,t.v2y,n)):(r=un(n.x,n.y,t),o=un(n.x+n.dx|0,n.y+n.dy|0,t)),r===o)return!0;let a=uh(t),i=pf(n,a);if(i<0)return!0;if(e.earlyOut&&i<65536&&!t.backSector)return!1;if(e.count<f0){let s=e.intercepts[e.count++];s.frac=i,s.isALine=!0,s.line=t,s.thing=null}return!0}function Sf(e,t){let n=e.trace,r=(n.dx^n.dy)>0,o,a,i,s;r?(o=t.x-t.radius|0,a=t.y+t.radius|0,i=t.x+t.radius|0,s=t.y-t.radius|0):(o=t.x-t.radius|0,a=t.y-t.radius|0,i=t.x+t.radius|0,s=t.y+t.radius|0);let l=ms(o,a,n),c=ms(i,s,n);if(l===c)return!0;let u={x:o,y:a,dx:i-o|0,dy:s-a|0},d=pf(n,u);if(d<0)return!0;if(e.count<f0){let p=e.intercepts[e.count++];p.frac=d,p.isALine=!1,p.line=null,p.thing=t}return!0}var dh=e=>hf(m0,e),mh=e=>Sf(m0,e),ph=e=>hf(p0,e),hh=e=>Sf(p0,e);function Sh(e,t,n){let r=e.count,o=e.intercepts,a=r;for(;a-- >0;){let i=2147483647,s=-1;for(let l=0;l<r;l++)o[l].frac<i&&(i=o[l].frac,s=l);if(i>n||s<0)return!0;if(!t(o[s]))return!1;o[s].frac=2147483647}return!0}function S0(e,t,n,r=d0){for(let o of xl(ps,e,t)){let a=h0.lines[o];if(a&&a.validCount!==r&&(a.validCount=r,!n(a)))return!1}return!0}function gh(e,t,n,r){for(let o of xl(ps,e,t)){let a=h0.lines[o];if(a&&a.amValidCount!==r&&(a.amValidCount=r,!n(a)))return!1}return!0}function fr(e,t,n,r,o,a){let i=(o&u0)!==0,s=i?p0:m0,l=i?++uf:qr();s.earlyOut=(o&fh)!==0,s.count=0;let c=ps.blockMap,u=c.originX<<16,d=c.originY<<16;(e-u&8388607)===0&&(e=e+65536|0),(t-d&8388607)===0&&(t=t+65536|0),s.trace.x=e,s.trace.y=t,s.trace.dx=n-e|0,s.trace.dy=r-t|0,e=e-u|0,t=t-d|0;let p=e>>23,m=t>>23;n=n-u|0,r=r-d|0;let v=n>>23,_=r>>23,h,f,S,g,b;v>p?(h=1,S=65536-(e>>7&65535),b=Pt(r-t|0,Math.abs(n-e)|0)):v<p?(h=-1,S=e>>7&65535,b=Pt(r-t|0,Math.abs(n-e)|0)):(h=0,S=65536,b=256*65536);let P=(t>>7)+_e(S,b)|0;_>m?(f=1,S=65536-(t>>7&65535),g=Pt(n-e|0,Math.abs(r-t)|0)):_<m?(f=-1,S=t>>7&65535,g=Pt(n-e|0,Math.abs(r-t)|0)):(f=0,S=65536,g=256*65536);let N=(e>>7)+_e(S,g)|0,E=p,M=m;for(let w=0;w<64;w++){if(o&Xn){if(i){if(!gh(E,M,ph,l))return!1}else if(!S0(E,M,dh,l))return!1}if(o&Qa&&!jn(E,M,i?hh:mh))return!1;if(E===v&&M===_)break;P>>16===M?(P=P+b|0,E+=h):N>>16===E&&(N=N+g|0,M+=f)}return Sh(s,a,65536)}var bf=new Map,gf=new Set;function vf(e){for(let[t,n]of Object.entries(e))bf.set(t,n)}function xf(e,t){let n=bf.get(e);return n?(n(t),!0):(gf.has(e)||(gf.add(e),console.warn(`action ${e}() not implemented \u2014 state will animate but do nothing`)),!1)}var _f=32768,bh=4,mo;function Af(e){mo=e}var $n={x:0,y:0,dx:0,dy:0},b0=0,v0=0,Ja=0,hs=0,Ss=0;function Qo(e,t,n){if(n.dx===0)return e===n.x?2:e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return e===n.y?2:t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,o=t-n.y|0,a=Math.imul(n.dy>>16,r>>16),i=Math.imul(o>>16,n.dx>>16);return i<a?0:a===i?2:1}function vh(e,t){let n=_e(t.dy>>8,e.dx)-_e(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=_e(t.x-e.x>>8,t.dy)+_e(e.y-t.y>>8,t.dx)|0;return Pt(r,n)}function yf(e,t){let n=mo.source,r=n.subSectors[e];if(!r)return!0;for(let o=0;o<r.numSegs;o++){let a=n.segs[r.firstSeg+o];if(!a)continue;let i=mo.lines[a.lineDef];if(!i||i.validCount===t)continue;i.validCount=t;let s=Qo(i.v1x,i.v1y,$n),l=Qo(i.v2x,i.v2y,$n);if(s===l)continue;let c={x:i.v1x,y:i.v1y,dx:i.dx,dy:i.dy};if(s=Qo($n.x,$n.y,c),l=Qo(b0,v0,c),s===l)continue;if(!(i.flags&bh))return!1;let u=i.frontSector,d=i.backSector;if(!u||!d)return!1;if(u.floorHeight===d.floorHeight&&u.ceilingHeight===d.ceilingHeight)continue;let p=u.ceilingHeight<d.ceilingHeight?u.ceilingHeight:d.ceilingHeight,m=u.floorHeight>d.floorHeight?u.floorHeight:d.floorHeight;if(m>=p)return!1;let v=vh($n,c);if(u.floorHeight!==d.floorHeight){let _=Pt(m-Ja|0,v);_>Ss&&(Ss=_)}if(u.ceilingHeight!==d.ceilingHeight){let _=Pt(p-Ja|0,v);_<hs&&(hs=_)}if(hs<=Ss)return!1}return!0}function g0(e,t){if(e&_f)return yf(e===-1?0:e&~_f,t);let n=mo.nodes[e];if(!n)return!0;let r=Qo($n.x,$n.y,n);return r===2&&(r=0),g0(n.children[r],t)?r===Qo(b0,v0,n)?!0:g0(n.children[r^1],t):!1}function Qn(e,t){let n=mo.source,r=Pf(e),o=Pf(t),a=r*mo.sectors.length+o,i=a>>3,s=1<<(a&7);if(n.reject.length>i&&n.reject[i]&s)return!1;let l=qr();return Ja=e.z+e.height-(e.height>>2)|0,hs=t.z+t.height-Ja|0,Ss=t.z-Ja|0,$n.x=e.x,$n.y=e.y,b0=t.x,v0=t.y,$n.dx=t.x-e.x|0,$n.dy=t.y-e.y|0,g0(mo.nodes.length-1,l)}function Pf(e){return e.sector?e.sector.index:0}var xh=4,_h=64,Jo=0,Mf=1,Ef=2,Lf=3,Cf=4,kf=5,Nf=6,gs=7,_n=8,Rf=4,If=64*65536,ea=2048*65536,Of=[65536,47e3,0,-47e3,-65536,-47e3,0,47e3],Df=[0,47e3,65536,47e3,0,-47e3,-65536,-47e3],yh=[Cf,kf,Nf,gs,Jo,Mf,Ef,Lf,_n],Ph=[Lf,Mf,kf,gs],He;function Ff(e){He=e}function Uf(e,t){let n=0,r=e.lastLook-1&3,o=He.players();for(;;e.lastLook=e.lastLook+1&3){if(!o[e.lastLook])continue;if(n++===2||e.lastLook===r)return!1;let a=o[e.lastLook];if(!(a.health<=0)&&a.mo&&Qn(e,a.mo)){if(!t){let i=$t(e.x,e.y,a.mo.x,a.mo.y)-e.angle>>>0;if(i>tn&&i<Xa&&qn(a.mo.x-e.x,a.mo.y-e.y)>If)continue}return e.target=a.mo,!0}}}var Gf=null;function _0(e,t,n){if(e.validCount===n&&e.soundTraversed<=t+1)return;e.validCount=n,e.soundTraversed=t+1,e.soundTarget=Gf;let r=He.lines();for(let o of e.lineIndices){let a=r[o];if(!(a.flags&xh)||wr(a).range<=0)continue;let i=a.frontSector===e?a.backSector:a.frontSector;i&&(a.flags&_h?t||_0(i,1,n):_0(i,t,n))}}function Hf(e,t){Gf=e;let n=qr();t.sector&&_0(t.sector,0,n)}function Bf(e){e.threshold=0;let t=e.sector?.soundTarget??null,n=!1;if(t&&t.flags&q.MF_SHOOTABLE&&(e.target=t,n=e.flags&q.MF_AMBUSH?Qn(e,t):!0),!n&&!Uf(e,!1))return;let r=De[e.type].seeSound,o=r;switch(r){case"sfx_posit1":case"sfx_posit2":case"sfx_posit3":o="sfx_posit"+(1+ye()%3);break;case"sfx_bgsit1":case"sfx_bgsit2":o="sfx_bgsit"+(1+ye()%2);break;default:break}if(r!=="sfx_None"){let a=e.type===oe.MT_SPIDER||e.type===oe.MT_CYBORG;z(a?null:e,o)}Ah?.(e),lt(e,De[e.type].seeState)}var Ah=null;function na(e){if(!e.target)return!1;let t=e.target;return qn(t.x-e.x,t.y-e.y)>=If-20*65536+t.radius?!1:Qn(e,t)}function Th(e){if(!e.target||!Qn(e,e.target))return!1;if(e.flags&q.MF_JUSTHIT)return e.flags&=~q.MF_JUSTHIT,!0;if(e.reactionTime)return!1;let t=qn(e.x-e.target.x,e.y-e.target.y)-64*65536|0;if(De[e.type].meleeState===0&&(t-=128*65536),t>>=16,e.type===oe.MT_VILE&&t>896)return!1;if(e.type===oe.MT_UNDEAD){if(t<196)return!1;t>>=1}return(e.type===oe.MT_CYBORG||e.type===oe.MT_SPIDER||e.type===oe.MT_SKULL)&&(t>>=1),t>200&&(t=200),e.type===oe.MT_CYBORG&&t>160&&(t=160),ye()>=t}function Wf(e){if(e.moveDir===_n)return!1;if(e.moveDir>=8)throw new Error("bad moveDir");let t=De[e.type].speed,n=e.x+t*Of[e.moveDir]|0,r=e.y+t*Df[e.moveDir]|0;if(!He.tryMove(e,n,r)){if(e.flags&q.MF_FLOAT&&He.floatOk?.())return e.z<(He.tmFloorZ?.()??e.z)?e.z=e.z+Ko|0:e.z=e.z-Ko|0,e.flags|=q.MF_INFLOAT,!0;let o=He.takeSpecHits();if(o.length===0)return!1;e.moveDir=_n;let a=!1;for(let i=o.length-1;i>=0;i--)He.useSpecialLine(e,o[i].lineIndex,0)&&(a=!0);return a}return e.flags&=~q.MF_INFLOAT,e.flags&q.MF_FLOAT||(e.z=e.floorZ),!0}function po(e){return Wf(e)?(e.moveCount=ye()&15,!0):!1}function Tf(e){if(!e.target)return;let t=e.moveDir,n=yh[t],r=e.target.x-e.x|0,o=e.target.y-e.y|0,a=[0,0,0];if(r>10*65536?a[1]=Jo:r<-10*65536?a[1]=Cf:a[1]=_n,o<-10*65536?a[2]=Nf:o>10*65536?a[2]=Ef:a[2]=_n,!(a[1]!==_n&&a[2]!==_n&&(e.moveDir=Ph[((o<0?1:0)<<1)+(r>0?1:0)],e.moveDir!==n&&po(e)))){if(ye()>200||Math.abs(o)>Math.abs(r)){let i=a[1];a[1]=a[2],a[2]=i}if(a[1]===n&&(a[1]=_n),a[2]===n&&(a[2]=_n),!(a[1]!==_n&&(e.moveDir=a[1],po(e)))&&!(a[2]!==_n&&(e.moveDir=a[2],po(e)))&&!(t!==_n&&(e.moveDir=t,po(e)))){if(ye()&1){for(let i=Jo;i<=gs;i++)if(i!==n&&(e.moveDir=i,po(e)))return}else for(let i=gs;i!==Jo-1;i--)if(i!==n&&(e.moveDir=i,po(e)))return;n!==_n&&(e.moveDir=n,po(e))||(e.moveDir=_n)}}}function kt(e){e.target&&(e.flags&=~q.MF_AMBUSH,e.angle=$t(e.x,e.y,e.target.x,e.target.y),e.target.flags&q.MF_SHADOW&&(e.angle=e.angle+(ye()-ye()<<21)>>>0))}function Vf(e){if(!e.target)return;kt(e),z(e,"sfx_pistol");let t=e.angle,n=He.aimLineAttack(e,t,ea),r=ye()-ye()<<20|0,o=(ye()%5+1)*3;He.lineAttack(e,t+r>>>0,ea,n,o)}function Zf(e){if(!e.target)return;z(e,"sfx_shotgn"),kt(e);let t=e.angle,n=He.aimLineAttack(e,t,ea);for(let r=0;r<3;r++){let o=t+(ye()-ye()<<20)>>>0,a=(ye()%5+1)*3;He.lineAttack(e,o,ea,n,a)}}function zf(e){if(e.target){if(kt(e),na(e)){z(e,"sfx_claw");let t=(ye()%8+1)*3;He.damageMobj(e.target,e,e,t);return}He.spawnMissile(e,e.target,oe.MT_TROOPSHOT)}}function Kf(e){if(e.target&&(kt(e),na(e))){let t=(ye()%10+1)*4;He.damageMobj(e.target,e,e,t)}}function Yf(e){if(e.target){if(kt(e),na(e)){let t=(ye()%6+1)*10;He.damageMobj(e.target,e,e,t);return}He.spawnMissile(e,e.target,oe.MT_HEADSHOT)}}function jf(e){e.target&&(kt(e),He.spawnMissile(e,e.target,oe.MT_ROCKET))}function qf(e){if(e.target){if(na(e)){z(e,"sfx_claw");let t=(ye()%8+1)*10;He.damageMobj(e.target,e,e,t);return}He.spawnMissile(e,e.target,oe.MT_BRUISERSHOT)}}function Xf(e){if(!e.target)return;kt(e),e.z=e.z+16*65536|0;let t=He.spawnMissile(e,e.target,oe.MT_TRACER);e.z=e.z-16*65536|0,t.x=t.x+t.momx|0,t.y=t.y+t.momy|0,t.tracer=e.target}var wf=201326592;function $f(e){if(He.gameTic()&3)return;He.spawnPuff(e.x,e.y,e.z,!1);let t=He.spawnMobj(e.x-e.momx|0,e.y-e.momy|0,e.z,oe.MT_SMOKE);t.momz=65536,t.tics-=ye()&3,t.tics<1&&(t.tics=1);let n=e.tracer;if(!n||n.health<=0)return;let r=$t(e.x,e.y,n.x,n.y);r!==e.angle&&(r-e.angle>>>0>2147483648?(e.angle=e.angle-wf>>>0,r-e.angle>>>0<2147483648&&(e.angle=r)):(e.angle=e.angle+wf>>>0,r-e.angle>>>0>2147483648&&(e.angle=r)));let o=e.angle>>>19&8191,a=De[e.type].speed;e.momx=_e(a,gt[o]),e.momy=_e(a,mt[o]);let i=qn(n.x-e.x,n.y-e.y);i=i/a|0,i<1&&(i=1),((n.z+40*65536-e.z)/i|0)<e.momz?e.momz=e.momz-65536/8|0:e.momz=e.momz+65536/8|0}function Qf(e){e.target&&(kt(e),z(e,"sfx_skeswg"))}function Jf(e){if(e.target&&(kt(e),na(e))){let t=(ye()%10+1)*6;z(e,"sfx_skepch"),He.damageMobj(e.target,e,e,t)}}function e2(e){kt(e),z(e,"sfx_manatk")}var ta=tn/8;function t2(e){if(!e.target)return;kt(e),e.angle=e.angle+ta>>>0,He.spawnMissile(e,e.target,oe.MT_FATSHOT);let t=He.spawnMissile(e,e.target,oe.MT_FATSHOT);t.angle=t.angle+ta>>>0;let n=t.angle>>>19&8191,r=De[t.type].speed;t.momx=_e(r,gt[n]),t.momy=_e(r,mt[n])}function n2(e){if(!e.target)return;kt(e),e.angle=e.angle-ta>>>0,He.spawnMissile(e,e.target,oe.MT_FATSHOT);let t=He.spawnMissile(e,e.target,oe.MT_FATSHOT);t.angle=t.angle-ta*2>>>0;let n=t.angle>>>19&8191,r=De[t.type].speed;t.momx=_e(r,gt[n]),t.momy=_e(r,mt[n])}function r2(e){if(!e.target)return;kt(e);let t=He.spawnMissile(e,e.target,oe.MT_FATSHOT);t.angle=t.angle-ta/2>>>0;let n=t.angle>>>19&8191,r=De[t.type].speed;t.momx=_e(r,gt[n]),t.momy=_e(r,mt[n]),t=He.spawnMissile(e,e.target,oe.MT_FATSHOT),t.angle=t.angle+ta/2>>>0,n=t.angle>>>19&8191,r=De[t.type].speed,t.momx=_e(r,gt[n]),t.momy=_e(r,mt[n])}var x0=20*65536;function y0(e){if(!e.target)return;let t=e.target;e.flags|=q.MF_SKULLFLY,z(e,De[e.type].attackSound),kt(e);let n=e.angle>>>19&8191;e.momx=_e(x0,gt[n]),e.momy=_e(x0,mt[n]);let r=qn(t.x-e.x,t.y-e.y);r=r/x0|0,r<1&&(r=1),e.momz=(t.z+(t.height>>1)-e.z)/r|0}function o2(e){if(!e.target)return;z(e,"sfx_shotgn"),kt(e);let t=e.angle,n=He.aimLineAttack(e,t,ea),r=t+(ye()-ye()<<20)>>>0,o=(ye()%5+1)*3;He.lineAttack(e,r,ea,n,o)}function a2(e){kt(e),!(ye()<40)&&(!e.target||e.target.health<=0||!Qn(e,e.target))&&lt(e,De[e.type].seeState)}function i2(e){kt(e),!(ye()<10)&&(!e.target||e.target.health<=0||!Qn(e,e.target))&&lt(e,De[e.type].seeState)}function s2(e){e.target&&(kt(e),He.spawnMissile(e,e.target,oe.MT_ARACHPLAZ))}function l2(e){He.radiusAttack(e,e.target,128)}function c2(e){let t=He.commercial?.()&&e.health<-50?"sfx_pdiehi":"sfx_pldeth";z(e,t)}function u2(e){z(e,"sfx_metal"),ra(e)}function f2(e){z(e,"sfx_bspwlk"),ra(e)}function d2(e){z(e,"sfx_hoof"),ra(e)}function m2(e){He.bossDeath?.(e)}function p2(e){bs(e),He.keenDie?.(e)}function h2(e){z(e,"sfx_vilatk")}function S2(e){z(e,"sfx_flamst"),ei(e)}function g2(e){z(e,"sfx_flame"),ei(e)}function ei(e){let t=e.tracer;if(!t||!e.target||!Qn(e.target,t))return;let n=t.angle>>>19&8191;He.unsetThingPosition(e),e.x=t.x+_e(24*65536,gt[n])|0,e.y=t.y+_e(24*65536,mt[n])|0,e.z=t.z,He.setThingPosition(e)}function b2(e){if(!e.target)return;kt(e);let t=He.spawnMobj(e.target.x,e.target.y,e.target.z,oe.MT_FIRE);e.tracer=t,t.target=e,t.tracer=e.target,ei(t)}function v2(e){if(!e.target||(kt(e),!Qn(e,e.target)))return;z(e,"sfx_barexp"),He.damageMobj(e.target,e,e,20),e.target.momz=1e3*65536/De[e.target.type].mass|0;let t=e.tracer;if(!t)return;let n=e.angle>>>19&8191;t.x=e.target.x-_e(24*65536,gt[n])|0,t.y=e.target.y-_e(24*65536,mt[n])|0,He.radiusAttack(t,e,70)}function x2(e){if(e.moveDir!==_n&&He.checkPosition&&He.blockMapOrigin){let t=He.checkPosition,n=He.blockThingsIterator??jn,{x:r,y:o}=He.blockMapOrigin(),a=e.x+De[e.type].speed*Of[e.moveDir]|0,i=e.y+De[e.type].speed*Df[e.moveDir]|0,s=a-r-zt*2>>23,l=a-r+zt*2>>23,c=i-o-zt*2>>23,u=i-o+zt*2>>23,d=null,p=m=>{if(!(m.flags&q.MF_CORPSE)||m.tics!==-1)return!0;let v=De[m.type];if(v.raiseState===it.S_NULL)return!0;let _=v.radius+De[oe.MT_VILE].radius|0;if(Math.abs(m.x-a)>_||Math.abs(m.y-i)>_)return!0;d=m,d.momx=d.momy=0,d.height<<=2;let h=t(d,d.x,d.y);return d.height>>=2,!h};for(let m=s;m<=l;m++)for(let v=c;v<=u;v++)if(!n(m,v,p)&&d){let _=d,h=e.target;e.target=_,kt(e),e.target=h,lt(e,it.S_VILE_HEAL1),z(_,"sfx_slop");let f=De[_.type];lt(_,f.raiseState),_.height<<=2,_.flags=f.flags,_.health=f.spawnHealth,_.target=null;return}}ra(e)}function _2(e,t,n){if(n()>20)return;let r=t>>>19&8191,o=4*65536+(3*(De[e.type].radius+De[oe.MT_SKULL].radius)/2|0)|0,a=e.x+_e(o,gt[r])|0,i=e.y+_e(o,mt[r])|0,s=e.z+8*65536|0,l=He.spawnMobj(a,i,s,oe.MT_SKULL);if(!He.tryMove(l,l.x,l.y)){He.damageMobj(l,e,e,1e4);return}l.target=e.target,y0(l)}function y2(e){e.target&&(kt(e),He.painShootSkull?.(e,e.angle))}function P2(e){bs(e),He.painShootSkull?.(e,e.angle+tn>>>0),He.painShootSkull?.(e,e.angle+Sn>>>0),He.painShootSkull?.(e,e.angle+Xa>>>0)}function A2(e){}function T2(e){}function w2(e){}function M2(e){}function E2(e){}function L2(e){}function C2(e){}function k2(e){}function bs(e){e.flags&=~q.MF_SOLID}function N2(e){let t=De[e.type].deathSound,n=t;switch(t){case"sfx_None":case"0":return;case"sfx_podth1":case"sfx_podth2":case"sfx_podth3":n="sfx_podth"+(1+ye()%3);break;case"sfx_bgdth1":case"sfx_bgdth2":n="sfx_bgdth"+(1+ye()%2);break;default:break}let r=e.type===oe.MT_SPIDER||e.type===oe.MT_CYBORG;z(r?null:e,n)}function R2(e){z(e,"sfx_slop")}function I2(e){let t=De[e.type].painSound;t!=="sfx_None"&&z(e,t)}function ra(e){if(e.reactionTime&&e.reactionTime--,e.threshold&&(!e.target||e.target.health<=0?e.threshold=0:e.threshold--),e.moveDir<8){e.angle=(e.angle&7<<29)>>>0;let o=e.angle-(e.moveDir<<29)|0;o>0?e.angle=e.angle-tn/2>>>0:o<0&&(e.angle=e.angle+tn/2>>>0)}if(!e.target||!(e.target.flags&q.MF_SHOOTABLE)){if(Uf(e,!0))return;lt(e,De[e.type].spawnState);return}let t=He.skill?.()??Ar,n=He.fastMonsters?.()??t===cn;if(e.flags&q.MF_JUSTATTACKED){e.flags&=~q.MF_JUSTATTACKED,t!==cn&&!n&&Tf(e);return}let r=De[e.type];if(r.meleeState&&na(e)){r.attackSound!=="sfx_None"&&z(e,r.attackSound),lt(e,r.meleeState);return}if(r.missileState&&(t>=cn||n||!e.moveCount)&&Th(e)){lt(e,r.missileState),e.flags|=q.MF_JUSTATTACKED;return}(--e.moveCount<0||!Wf(e))&&Tf(e),r.activeSound!=="sfx_None"&&ye()<3&&z(e,r.activeSound)}var P0=65536,dr=30*65536,vs=4096,O2=59392,D2=0,fn;function F2(e){fn=e}var A0=new WeakMap;function lt(e,t){do{if(t===D2)return e.state=D2,Mr(e),!1;let n=Tt[t];if(e.state=t,e.tics=n.tics,e.sprite=n.sprite,e.frame=n.frame,n.action&&(xf(n.action,e),e.removed))return!1;t=n.nextState}while(e.tics===0);return!0}function nn(e,t,n,r){let o=De[r],a=Tt[o.spawnState],i=o.flags,s={x:e,y:t,z:0,angle:0,momx:0,momy:0,momz:0,radius:o.radius,height:o.height,floorZ:0,ceilingZ:0,type:r,state:o.spawnState,tics:a.tics,sprite:a.sprite,frame:a.frame,flags:i,health:o.spawnHealth,subSector:0,player:null,removed:!1,bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1,target:null,tracer:null,lastLook:0,reactionTime:(fn.skill?.()??Ar)===cn?0:o.reactionTime,threshold:0,moveDir:Jo,moveCount:0,spawnPoint:{x:0,y:0,angle:0,type:0,options:0}};s.lastLook=ye()%Rf,Tr(s);let l=fn.sectorAt(e,t);s.floorZ=l.floorHeight,s.ceilingZ=l.ceilingHeight,n===Kr?s.z=s.floorZ:n===qa?s.z=s.ceilingZ-o.height|0:s.z=n;let c={removed:!1,tick:()=>G2(s),save:{kind:"mobj",data:s},mobj:s};return A0.set(s,c),At(c),s}function U2(e){let t={removed:!1,tick:()=>G2(e),save:{kind:"mobj",data:e},mobj:e};A0.set(e,t),At(t)}function Mr(e){fo(e),f1(e),e.removed=!0;let t=A0.get(e);t&&Yn(t)}function Mh(e){if(e.momx===0&&e.momy===0){e.flags&q.MF_SKULLFLY&&(e.flags&=~q.MF_SKULLFLY,e.momx=e.momy=e.momz=0,lt(e,De[e.type].spawnState));return}let t=e.player;e.momx>dr?e.momx=dr:e.momx<-dr&&(e.momx=-dr),e.momy>dr?e.momy=dr:e.momy<-dr&&(e.momy=-dr);let n=e.momx,r=e.momy;do{let o,a;if(n>dr/2||r>dr/2?(o=e.x+(n/2|0)|0,a=e.y+(r/2|0)|0,n>>=1,r>>=1):(o=e.x+n|0,a=e.y+r|0,n=r=0),!fn.tryMove(e,o,a))if(e.player)fn.slideMove(e);else if(e.flags&q.MF_MISSILE){if(fn.ceilingLine?.()?.backSector?.ceilingPic==="F_SKY1"){Mr(e);return}fn.explodeMissile(e);return}else e.momx=0,e.momy=0}while(n!==0||r!==0);e.flags&(q.MF_MISSILE|q.MF_SKULLFLY)||e.z>e.floorZ||e.flags&q.MF_CORPSE&&(e.momx>65536/4||e.momx<-65536/4||e.momy>65536/4||e.momy<-65536/4)&&e.floorZ!==fn.sectorAt(e.x,e.y).floorHeight||(e.momx>-vs&&e.momx<vs&&e.momy>-vs&&e.momy<vs&&(!t||t.cmd.forwardMove===0&&t.cmd.sideMove===0)?(t&&e.state-it.S_PLAY_RUN1>>>0<4&&lt(e,it.S_PLAY),e.momx=0,e.momy=0):(e.momx=_e(e.momx,O2),e.momy=_e(e.momy,O2)))}function Eh(e){if(e.player&&e.z<e.floorZ&&(e.player.viewHeight-=e.floorZ-e.z|0,e.player.deltaViewHeight=ur-e.player.viewHeight>>3),e.z=e.z+e.momz|0,e.flags&q.MF_FLOAT&&e.target&&!(e.flags&q.MF_SKULLFLY)&&!(e.flags&q.MF_INFLOAT)){let t=qn(e.x-e.target.x|0,e.y-e.target.y|0),n=e.target.z+(e.height>>1)-e.z|0;n<0&&t<-(n*3)?e.z=e.z-Ko|0:n>0&&t<n*3&&(e.z=e.z+Ko|0)}if(e.z<=e.floorZ){if(e.flags&q.MF_SKULLFLY&&(e.momz=-e.momz|0),e.momz<0&&(e.player&&e.momz<-P0*8&&(e.player.deltaViewHeight=e.momz>>3,z(e,"sfx_oof")),e.momz=0),e.z=e.floorZ,e.flags&q.MF_MISSILE&&!(e.flags&q.MF_NOCLIP)){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){Mr(e);return}fn.explodeMissile(e);return}}else e.flags&q.MF_NOGRAVITY||(e.momz===0?e.momz=-P0*2:e.momz=e.momz-P0|0);if(e.z+e.height>e.ceilingZ&&(e.momz>0&&(e.momz=0),e.z=e.ceilingZ-e.height|0,e.flags&q.MF_SKULLFLY&&(e.momz=-e.momz|0),e.flags&q.MF_MISSILE&&!(e.flags&q.MF_NOCLIP))){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){Mr(e);return}fn.explodeMissile(e);return}}var Lh=8;function Ch(e){let t=e.spawnPoint.x<<16|0,n=e.spawnPoint.y<<16|0;if(fn.checkPosition&&!fn.checkPosition(e,t,n))return;let r=e.sector?e.sector.floorHeight:e.floorZ,o=nn(e.x,e.y,r,oe.MT_TFOG);z(o,"sfx_telept");let a=fn.sectorAt(t,n),i=nn(t,n,a.floorHeight,oe.MT_TFOG);z(i,"sfx_telept");let s=e.spawnPoint,c=De[e.type].flags&q.MF_SPAWNCEILING?qa:Kr,u=nn(t,n,c,e.type);u.spawnPoint={...s},u.angle=uo*(s.angle/45|0)>>>0,s.options&Lh&&(u.flags|=q.MF_AMBUSH),u.reactionTime=18,Mr(e)}function G2(e){if(!((e.momx!==0||e.momy!==0||e.flags&q.MF_SKULLFLY)&&(Mh(e),e.removed))&&!((e.z!==e.floorZ||e.momz!==0)&&(Eh(e),e.removed)))if(e.tics!==-1)e.tics--,e.tics<=0&&lt(e,Tt[e.state].nextState);else{if(!(e.flags&q.MF_COUNTKILL)||!fn.respawnMonsters?.()||(e.moveCount++,e.moveCount<420)||(fn.levelTime?.()??0)&31||ye()>4)return;Ch(e)}}function T0(e){e.momx=e.momy=e.momz=0,lt(e,De[e.type].deathState),e.tics-=ye()&3,e.tics<1&&(e.tics=1),e.flags&=~q.MF_MISSILE,De[e.type].deathSound!=="sfx_None"&&z(e,De[e.type].deathSound)}function oa(e,t,n,r){n=n+(ye()-ye()<<10)|0;let o=nn(e,t,n,oe.MT_PUFF);o.momz=65536,o.tics-=ye()&3,o.tics<1&&(o.tics=1),r&&lt(o,it.S_PUFF3)}function H2(e,t,n,r){n=n+(ye()-ye()<<10)|0;let o=nn(e,t,n,oe.MT_BLOOD);o.momz=65536*2,o.tics-=ye()&3,o.tics<1&&(o.tics=1),r<=12&&r>=9?lt(o,it.S_BLOOD2):r<9&&lt(o,it.S_BLOOD3)}function B2(e){e.tics-=ye()&3,e.tics<1&&(e.tics=1),e.x=e.x+(e.momx>>1)|0,e.y=e.y+(e.momy>>1)|0,e.z=e.z+(e.momz>>1)|0,fn.tryMove(e,e.x,e.y)||T0(e)}function W2(e,t,n){let r=nn(e.x,e.y,e.z+32*65536|0,n);De[n].seeSound!=="sfx_None"&&z(r,De[n].seeSound),r.target=e;let o=$t(e.x,e.y,t.x,t.y);t.flags&q.MF_SHADOW&&(o=o+(ye()-ye()<<20)>>>0),r.angle=o;let a=o>>>19&8191,i=De[r.type].speed;r.momx=_e(i,gt[a]),r.momy=_e(i,mt[a]);let s=qn(t.x-e.x,t.y-e.y);return s=s/i|0,s<1&&(s=1),r.momz=(t.z-e.z)/s|0,B2(r),r}var Xr;function V2(e){Xr=e}function Z2(e,t){let n=e.player,r=n?n.autoAim!==!1:!0,o=n?n.pitch:0,a=o!==0?co(o):0,i=e.angle,s=a,l=!1;r&&(s=Xr.aimLineAttack(e,i,1024*65536,a),Xr.lineTarget()||(i=i+(1<<26)>>>0,s=Xr.aimLineAttack(e,i,1024*65536,a),Xr.lineTarget()||(i=i-(2<<26)>>>0,s=Xr.aimLineAttack(e,i,1024*65536,a)),Xr.lineTarget()||(i=e.angle,s=a)),l=!!Xr.lineTarget());let c=nn(e.x,e.y,e.z+32*65536|0,t);De[t].seeSound!=="sfx_None"&&z(c,De[t].seeSound),c.target=e,c.angle=i;let u=i>>>19&8191,d=De[t].speed;if(o===0)c.momx=_e(d,gt[u]),c.momy=_e(d,mt[u]),c.momz=_e(d,s);else{let p=l?Math.atan(s/65536):lo(o),m=Math.round(d*Math.cos(p))|0;c.momx=_e(m,gt[u]),c.momy=_e(m,mt[u]),c.momz=Math.round(d*Math.sin(p))|0}return B2(c),c}var E0=64*65536,kh=1,Nh=2,Rh=8,ut,ri=0,Ps=0,As=0,Et=[0,0,0,0],Wn=0,Cr=0,oi=0,ai=null,ys=!1,R0=[],$r=0,Ih,Ts,Rr;function K2(e,t){Ih=e,Ts=e.source,Rr=t,mf(e)}function Oh(e){if(Et[xn]<=e.bbox[vn]||Et[vn]>=e.bbox[xn]||Et[gn]<=e.bbox[bn]||Et[bn]>=e.bbox[gn]||cf(Et,e)!==-1)return!0;if(!e.backSector||!(ri&q.MF_MISSILE)&&(e.flags&kh||!ut.player&&e.flags&Nh))return!1;let t=wr(e);return t.top<Cr&&(Cr=t.top,ai=e),t.bottom>Wn&&(Wn=t.bottom),t.lowFloor<oi&&(oi=t.lowFloor),e.special&&$r<Rh&&(R0[$r++]=e),!0}function Dh(e){if(!(e.flags&(q.MF_SOLID|q.MF_SPECIAL|q.MF_SHOOTABLE)))return!0;let t=e.radius+ut.radius|0;if(Math.abs(e.x-Ps)>=t||Math.abs(e.y-As)>=t||e===ut)return!0;if(ut.flags&q.MF_SKULLFLY){let n=(ye()%8+1)*De[ut.type].damage;return Nr.damageMobj?.(e,ut,ut,n),ut.flags&=~q.MF_SKULLFLY,ut.momx=ut.momy=ut.momz=0,lt(ut,De[ut.type].spawnState),!1}if(ut.flags&q.MF_MISSILE){if(ut.z>e.z+e.height||ut.z+ut.height<e.z)return!0;if(ut.target&&(ut.target.type===e.type||ut.target.type===oe.MT_KNIGHT&&e.type===oe.MT_BRUISER||ut.target.type===oe.MT_BRUISER&&e.type===oe.MT_KNIGHT)){if(e===ut.target)return!0;if(e.type!==oe.MT_PLAYER)return!1}if(!(e.flags&q.MF_SHOOTABLE))return!(e.flags&q.MF_SOLID);let n=(ye()%8+1)*De[ut.type].damage;return Nr.damageMobj?.(e,ut,ut.target,n),!1}if(e.flags&q.MF_SPECIAL){let n=(e.flags&q.MF_SOLID)!==0;return ri&q.MF_PICKUP&&Rr.touchSpecialThing?.(e,ut),!n}return!(e.flags&q.MF_SOLID)}function ii(e,t,n){ut=e,ri=e.flags,Ps=t,As=n,Et[gn]=n+e.radius|0,Et[bn]=n-e.radius|0,Et[xn]=t+e.radius|0,Et[vn]=t-e.radius|0;let r=Rr.sectorAt(t,n);ai=null,Wn=oi=r.floorHeight,Cr=r.ceilingHeight;let o=qr();if($r=0,ri&q.MF_NOCLIP)return!0;let a=Ts.blockMap,i=a.originX<<16,s=a.originY<<16;{let p=Et[vn]-i-zt>>23,m=Et[xn]-i+zt>>23,v=Et[bn]-s-zt>>23,_=Et[gn]-s+zt>>23;for(let h=p;h<=m;h++)for(let f=v;f<=_;f++)if(!jn(h,f,Dh))return!1}let l=Et[vn]-i>>23,c=Et[xn]-i>>23,u=Et[bn]-s>>23,d=Et[gn]-s>>23;for(let p=l;p<=c;p++)for(let m=u;m<=d;m++)if(!S0(p,m,Oh,o))return!1;return!0}var L0=24*65536;function Y2(){let e=[];for(let t=0;t<$r;t++)e.push({lineIndex:R0[t].index});return e}function vo(e,t,n){if(ys=!1,!ii(e,t,n)||!(e.flags&q.MF_NOCLIP)&&(Cr-Wn<e.height||(ys=!0,!(e.flags&q.MF_TELEPORT)&&Cr-e.z<e.height)||!(e.flags&q.MF_TELEPORT)&&Wn-e.z>L0||!(e.flags&(q.MF_DROPOFF|q.MF_FLOAT))&&Wn-oi>L0))return!1;fo(e);let r=e.x,o=e.y;if(e.floorZ=Wn,e.ceilingZ=Cr,e.x=t,e.y=n,Tr(e),!(e.flags&(q.MF_TELEPORT|q.MF_NOCLIP))){for(;$r-- >0;){let a=R0[$r],i=un(e.x,e.y,a),s=un(r,o,a);i!==s&&a.special&&Rr.crossSpecialLine?.(a.index,s,e)}$r=0}return!0}var Lr,Kt=0,Jt=0,Yt=0,ho=0,So=0,xs=0,aa=null,ws=null,kr=!1,On=null,si=0,ia=!1;function Fh(e){if(e.isALine){let a=e.line;if(!(a.flags&Es))return!1;let i=wr(a);if(i.bottom>=i.top)return!1;let s=_e(Jt,e.frac);if(a.frontSector.floorHeight!==a.backSector.floorHeight){let l=Pt(i.bottom-Kt|0,s);l>So&&(So=l)}if(a.frontSector.ceilingHeight!==a.backSector.ceilingHeight){let l=Pt(i.top-Kt|0,s);l<ho&&(ho=l)}return!(ho<=So)}let t=e.thing;if(t===Lr||!(t.flags&q.MF_SHOOTABLE))return!0;let n=_e(Jt,e.frac),r=Pt(t.z+t.height-Kt|0,n);if(r<So)return!0;let o=Pt(t.z-Kt|0,n);return o>ho?!0:(r>ho&&(r=ho),o<So&&(o=So),Yt=(r+o)/2|0,aa=t,!1)}function Ms(e,t,n,r=0){let o=t>>>19&8191;Lr=e;let a=e.x+(n>>16)*gt[o]|0,i=e.y+(n>>16)*mt[o]|0;Kt=e.z+(e.height>>1)+8*65536|0;let s=100*65536/160|0;return ho=r+s|0,So=r-s|0,Jt=n,aa=null,fr(e.x,e.y,a,i,Xn|Qa,Fh),aa?Yt:r}var Nr={};function j2(e){Nr=e}function I0(e,t){if(!kr||!On||Yt===0)return!1;let n=_e(Jt,e),r=Kt+_e(Yt,n)|0,o=0,a=!1;if(Yt<0&&r<On.floorHeight)o=On.floorHeight,a=On.floorPic==="F_SKY1";else if(Yt>0&&r>On.ceilingHeight)o=On.ceilingHeight,a=On.ceilingPic==="F_SKY1";else return!1;let i=Pt(o-Kt|0,Yt);if(i<=0)return!1;let s=Pt(i,Jt);if(s<si||s>e)return!1;if(ia=!0,t&&!a){let l=Qt.x+_e(Qt.dx,s)|0,c=Qt.y+_e(Qt.dy,s)|0;oa(l,c,o,Jt===E0)}return!0}function Uh(e){if(I0(e.frac,!0))return!1;if(e.isALine){let c=e.line;c.special&&Nr.shootSpecialLine?.(Lr,c);let u=!(c.flags&Es);if(!u){let _=wr(c),h=_e(Jt,e.frac);c.frontSector.floorHeight!==c.backSector.floorHeight&&Pt(_.bottom-Kt|0,h)>Yt&&(u=!0),!u&&c.frontSector.ceilingHeight!==c.backSector.ceilingHeight&&Pt(_.top-Kt|0,h)<Yt&&(u=!0)}if(!u)return kr&&(On=un(Qt.x,Qt.y,c)===0?c.backSector:c.frontSector,si=e.frac),!0;ia=!0;let d=e.frac-Pt(4*65536,Jt)|0,p=Qt.x+_e(Qt.dx,d)|0,m=Qt.y+_e(Qt.dy,d)|0,v=Kt+_e(Yt,_e(d,Jt))|0;return c.frontSector.ceilingPic==="F_SKY1"&&(v>c.frontSector.ceilingHeight||c.backSector&&c.backSector.ceilingPic==="F_SKY1")||oa(p,m,v,Jt===E0),!1}let t=e.thing;if(t===Lr||!(t.flags&q.MF_SHOOTABLE))return!0;let n=_e(Jt,e.frac);if(Pt(t.z+t.height-Kt|0,n)<Yt||Pt(t.z-Kt|0,n)>Yt)return!0;ia=!0,ws=t;let a=e.frac-Pt(10*65536,Jt)|0,i=Qt.x+_e(Qt.dx,a)|0,s=Qt.y+_e(Qt.dy,a)|0,l=Kt+_e(Yt,_e(a,Jt))|0;return t.flags&q.MF_NOBLOOD?oa(i,s,l,Jt===E0):H2(i,s,l,xs),xs&&Nr.damageMobj&&Nr.damageMobj(t,Lr,Lr,xs),!1}function O0(e,t,n,r,o){let a=t>>>19&8191;Lr=e,xs=o,ws=null;let i=e.x+(n>>16)*gt[a]|0,s=e.y+(n>>16)*mt[a]|0;Kt=e.z+(e.height>>1)+8*65536|0,Jt=n,Yt=r,kr=!!(e.player&&(e.player.pitch!==0||e.player.autoAim===!1)),On=kr?Rr.sectorAt(e.x,e.y):null,si=0,ia=!1,fr(e.x,e.y,i,s,Xn|Qa,Uh),ia||I0(65536,!0),kr=!1,On=null}var C0=null;function Gh(e){if(I0(e.frac,!1))return!1;if(e.isALine){let r=e.line;if(!(r.flags&Es))return!1;let o=wr(r),a=_e(Jt,e.frac);return r.frontSector.floorHeight!==r.backSector.floorHeight&&Pt(o.bottom-Kt|0,a)>Yt||r.frontSector.ceilingHeight!==r.backSector.ceilingHeight&&Pt(o.top-Kt|0,a)<Yt?!1:(kr&&(On=un(Qt.x,Qt.y,r)===0?r.backSector:r.frontSector,si=e.frac),!0)}let t=e.thing;if(t===Lr||!(t.flags&q.MF_SHOOTABLE))return!0;let n=_e(Jt,e.frac);return Pt(t.z+t.height-Kt|0,n)<Yt||Pt(t.z-Kt|0,n)>Yt?!0:(C0=t,!1)}function q2(e,t,n,r){let o=t>>>19&8191;Lr=e,C0=null;let a=e.x+(n>>16)*gt[o]|0,i=e.y+(n>>16)*mt[o]|0;return Kt=e.z+(e.height>>1)+8*65536|0,Jt=n,Yt=r,kr=r!==0,On=kr?Rr.sectorAt(e.x,e.y):null,si=0,ia=!1,fr(e.x,e.y,a,i,Xn|Qa,Gh),kr=!1,On=null,C0}function Hh(e){if(!(e.flags&q.MF_SHOOTABLE))return!0;let t=e.radius+ut.radius|0;return Math.abs(e.x-Ps)>=t||Math.abs(e.y-As)>=t||e===ut?!0:ut.player?(Nr.damageMobj?.(e,ut,ut,1e4),!0):!1}function X2(e,t,n){ut=e,ri=e.flags,Ps=t,As=n,Et[gn]=n+e.radius|0,Et[bn]=n-e.radius|0,Et[xn]=t+e.radius|0,Et[vn]=t-e.radius|0;let r=Rr.sectorAt(t,n);ai=null,Wn=oi=r.floorHeight,Cr=r.ceilingHeight,qr(),$r=0;let o=Ts.blockMap,a=o.originX<<16,i=o.originY<<16,s=Et[vn]-a-zt>>23,l=Et[xn]-a+zt>>23,c=Et[bn]-i-zt>>23,u=Et[gn]-i+zt>>23;for(let d=s;d<=l;d++)for(let p=c;p<=u;p++)if(!jn(d,p,Hh))return!1;return fo(e),e.floorZ=Wn,e.ceilingZ=Cr,e.x=t,e.y=n,Tr(e),!0}var ti,$2=null,k0=0;function Bh(e){if(!(e.flags&q.MF_SHOOTABLE)||e.type===oe.MT_CYBORG||e.type===oe.MT_SPIDER)return!0;let t=Math.abs(e.x-ti.x),n=Math.abs(e.y-ti.y),r=t>n?t:n;return r=r-e.radius>>16,r<0&&(r=0),r>=k0||Qn(e,ti)&&Nr.damageMobj?.(e,ti,$2,k0-r),!0}function Q2(e,t,n){let r=Ts.blockMap,o=r.originX<<16,a=r.originY<<16,i=n+32<<16,s=e.y+i-a>>23,l=e.y-i-a>>23,c=e.x+i-o>>23,u=e.x-i-o>>23;ti=e,$2=t,k0=n;for(let d=l;d<=s;d++)for(let p=u;p<=c;p++)jn(p,d,Bh)}var N0=!1,J2=!1;function Wh(e){let t=e.z===e.floorZ;return ii(e,e.x,e.y),e.floorZ=Wn,e.ceilingZ=Cr,t?e.z=e.floorZ:e.z+e.height>e.ceilingZ&&(e.z=e.ceilingZ-e.height|0),e.ceilingZ-e.floorZ>=e.height}function Vh(e){if(Wh(e))return!0;if(e.health<=0)return lt(e,it.S_GIBS),e.flags&=~q.MF_SOLID,e.height=0,e.radius=0,!0;if(e.flags&q.MF_DROPPED)return Mr(e),!0;if(!(e.flags&q.MF_SHOOTABLE))return!0;if(N0=!0,J2&&!((Rr.levelTime?.()??0)&3)){Nr.damageMobj?.(e,null,null,10);let t=nn(e.x,e.y,e.z+(e.height>>1)|0,oe.MT_BLOOD);t.momx=ye()-ye()<<12|0,t.momy=ye()-ye()<<12|0}return!0}function ed(e,t){N0=!1,J2=t;for(let n=e.blockBox[vn];n<=e.blockBox[xn];n++)for(let r=e.blockBox[bn];r<=e.blockBox[gn];r++)jn(n,r,Vh);return N0}var z2=64*65536,ni;function Zh(e){let t=e.line;if(!t)return!0;if(!t.special)return wr(t).range<=0?(z(ni,"sfx_noway"),!1):!0;let n=0;return un(ni.x,ni.y,t)===1&&(n=1),Rr.useSpecialLine?.(ni,t,n),!1}function td(e){let t=e.mo;if(!t)return;ni=t;let n=t.angle>>>19&8191,r=t.x,o=t.y,a=r+(z2>>16)*gt[n]|0,i=o+(z2>>16)*mt[n]|0;fr(r,o,a,i,Xn,Zh)}var Er,dn=0,_s=null,go=0,bo=0,Es=4;function zh(e){if(e.slopeType===0){bo=0;return}if(e.slopeType===1){go=0;return}let t=un(Er.x,Er.y,e),n=$t(0,0,e.dx,e.dy);t===1&&(n=n+Sn>>>0);let o=$t(0,0,go,bo)-n>>>0;o>Sn&&(o=o+Sn>>>0);let a=n>>>19&8191,i=o>>>19&8191,s=qn(go,bo),l=_e(s,gt[i]);go=_e(l,gt[a]),bo=_e(l,mt[a])}function w0(e){let t=e.line;if(!e.isALine||!t)return!0;let n;if(t.flags&Es){let r=wr(t);n=r.range<Er.height||r.top-Er.z<Er.height||r.bottom-Er.z>L0}else{if(un(Er.x,Er.y,t))return!0;n=!0}return n?(e.frac<dn&&(dn=e.frac,_s=t),!1):!0}function M0(e){vo(e,e.x,e.y+e.momy|0)||vo(e,e.x+e.momx|0,e.y)}function nd(e){Er=e;let t=0;for(;;){if(++t===3){M0(e);return}let n,r;e.momx>0?(n=e.x+e.radius|0,r=e.x-e.radius|0):(n=e.x-e.radius|0,r=e.x+e.radius|0);let o,a;if(e.momy>0?(o=e.y+e.radius|0,a=e.y-e.radius|0):(o=e.y-e.radius|0,a=e.y+e.radius|0),dn=65537,_s=null,fr(n,o,n+e.momx|0,o+e.momy|0,Xn,w0),fr(r,o,r+e.momx|0,o+e.momy|0,Xn,w0),fr(n,a,n+e.momx|0,a+e.momy|0,Xn,w0),dn===65537){M0(e);return}if(dn=dn-2048|0,dn>0){let i=_e(e.momx,dn),s=_e(e.momy,dn);if(!vo(e,e.x+i|0,e.y+s|0)){M0(e);return}}if(dn=65536-(dn+2048)|0,dn>65536&&(dn=65536),dn<=0||(go=_e(e.momx,dn),bo=_e(e.momy,dn),_s&&zh(_s),e.momx=go,e.momy=bo,vo(e,e.x+go|0,e.y+bo|0)))return}}function Vn(e,t){return e.flags&4?e.frontSector===t?e.backSector:e.frontSector:null}function xo(e,t){let n=t.floorHeight;for(let r of t.lineIndices){let o=Vn(e.lines[r],t);o&&o.floorHeight<n&&(n=o.floorHeight)}return n}function li(e,t){let n=-32768e3;for(let r of t.lineIndices){let o=Vn(e.lines[r],t);o&&o.floorHeight>n&&(n=o.floorHeight)}return n}function ci(e,t,n){let r=Number.MAX_SAFE_INTEGER,o=!1;for(let a of t.lineIndices){let i=Vn(e.lines[a],t);i&&i.floorHeight>n&&i.floorHeight<r&&(r=i.floorHeight,o=!0)}return o?r:n}function rd(e,t){let n=2147483647;for(let r of t.lineIndices){let o=Vn(e.lines[r],t);o&&o.ceilingHeight<n&&(n=o.ceilingHeight)}return n}function od(e,t){let n=0;for(let r of t.lineIndices){let o=Vn(e.lines[r],t);o&&o.ceilingHeight>n&&(n=o.ceilingHeight)}return n}function sa(e,t,n){let r=n;for(let o of t.lineIndices){let a=Vn(e.lines[o],t);a&&a.lightLevel<r&&(r=a.lightLevel)}return r}var fi=0,la=1,rn;function ad(e){rn=e}var _o=65536;function mr(e,t,n,r,o,a){if(o===fi){if(a===-1){if(e.floorHeight-t<n){let l=e.floorHeight;return e.floorHeight=n,rn.changeSector(e,r)&&(e.floorHeight=l,rn.changeSector(e,r)),2}let s=e.floorHeight;return e.floorHeight=e.floorHeight-t|0,rn.changeSector(e,r)?(e.floorHeight=s,rn.changeSector(e,r),1):0}if(e.floorHeight+t>n){let s=e.floorHeight;return e.floorHeight=n,rn.changeSector(e,r)&&(e.floorHeight=s,rn.changeSector(e,r)),2}let i=e.floorHeight;return e.floorHeight=e.floorHeight+t|0,rn.changeSector(e,r)?(r||(e.floorHeight=i,rn.changeSector(e,r)),1):0}if(a===-1){if(e.ceilingHeight-t<n){let s=e.ceilingHeight;return e.ceilingHeight=n,rn.changeSector(e,r)&&(e.ceilingHeight=s,rn.changeSector(e,r)),2}let i=e.ceilingHeight;return e.ceilingHeight=e.ceilingHeight-t|0,rn.changeSector(e,r)?(r||(e.ceilingHeight=i,rn.changeSector(e,r)),1):0}if(e.ceilingHeight+t>n){let i=e.ceilingHeight;return e.ceilingHeight=n,rn.changeSector(e,r)&&(e.ceilingHeight=i,rn.changeSector(e,r)),2}return e.ceilingHeight=e.ceilingHeight+t|0,rn.changeSector(e,r),0}var on;function id(e){on=e}var sd=()=>0;function ld(e){sd=e}function ui(e){let t=mr(e.sector,e.speed,e.floorDestHeight,e.crush,fi,e.direction);sd()&7||z(e.sector.soundOrg,"sfx_stnmov"),t===2&&(e.sector.specialData=null,(e.direction===1&&e.type===11||e.direction===-1&&e.type===6)&&(e.sector.special=e.newSpecial,e.sector.floorPic=e.texture),Yn(e.thinker),z(e.sector.soundOrg,"sfx_pstop"))}function tt(e,t){let n=!1;for(let r of on.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let o={thinker:{removed:!1,tick:null},type:t,crush:!1,sector:r,direction:1,newSpecial:0,texture:r.floorPic,floorDestHeight:0,speed:_o};switch(o.thinker.tick=()=>ui(o),o.thinker.save={kind:"floor",data:o},r.specialData=o,At(o.thinker),t){case 0:o.direction=-1,o.floorDestHeight=li(on,r);break;case 1:o.direction=-1,o.floorDestHeight=xo(on,r);break;case 2:o.direction=-1,o.speed=_o*4,o.floorDestHeight=li(on,r),o.floorDestHeight!==r.floorHeight&&(o.floorDestHeight=o.floorDestHeight+8*65536|0);break;case 9:case 3:o.crush=t===9,o.direction=1,o.floorDestHeight=rd(on,r),o.floorDestHeight>r.ceilingHeight&&(o.floorDestHeight=r.ceilingHeight),t===9&&(o.floorDestHeight=o.floorDestHeight-8*65536|0);break;case 10:o.direction=1,o.speed=_o*4,o.floorDestHeight=ci(on,r,r.floorHeight);break;case 4:o.direction=1,o.floorDestHeight=ci(on,r,r.floorHeight);break;case 7:o.direction=1,o.floorDestHeight=r.floorHeight+24*65536|0;break;case 12:o.direction=1,o.floorDestHeight=r.floorHeight+512*65536|0;break;case 8:o.direction=1,o.floorDestHeight=r.floorHeight+24*65536|0,r.floorPic=e.frontSector.floorPic,r.special=e.frontSector.special;break;case 6:o.direction=-1,o.floorDestHeight=xo(on,r),o.texture=r.floorPic;for(let a of r.lineIndices){let i=Vn(on.lines[a],r);if(i&&i.floorHeight===o.floorDestHeight){o.texture=i.floorPic,o.newSpecial=i.special;break}}break;case 5:{let a=2147483647;for(let i of r.lineIndices){let s=on.lines[i];if(s.flags&4)for(let l of s.sideNum){if(l<0)continue;let c=on.source.sideDefs[l];if(!c||!c.bottomTexture||c.bottomTexture==="-")continue;let u=rn.textureHeight?.(c.bottomTexture);u!==void 0&&u<a&&(a=u)}}o.direction=1,o.floorDestHeight=a<2147483647?r.floorHeight+(a<<16)|0:r.floorHeight;break}default:break}}return n}function di(e,t){let n=!1,r=t===1?16*65536:8*65536,o=t===1?_o*4:_o/4;for(let a of on.sectors){if(a.tag!==e.tag||a.specialData)continue;n=!0;let i=a,s=i.floorHeight+r|0,l=i.floorPic,c=(d,p)=>{let m={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:d,direction:1,newSpecial:0,texture:d.floorPic,floorDestHeight:p,speed:o};m.thinker.tick=()=>ui(m),m.thinker.save={kind:"floor",data:m},d.specialData=m,At(m.thinker)};c(i,s);let u=!0;for(;u;){u=!1;for(let d of i.lineIndices){let p=on.lines[d];if(!(p.flags&4)||p.frontSector!==i)continue;let m=p.backSector;if(!(!m||m.floorPic!==l)&&(s=s+r|0,!m.specialData)){c(m,s),i=m,u=!0;break}}}}return n}function cd(e){let t=!1;for(let n of on.sectors){if(n.tag!==e.tag||n.specialData||n.lineIndices.length===0)continue;t=!0;let r=Vn(on.lines[n.lineIndices[0]],n);if(r)for(let o of r.lineIndices){let a=on.lines[o],i=Vn(a,r);if(!i||i===n)continue;let s={thinker:{removed:!1,tick:null},type:11,crush:!1,sector:r,direction:1,newSpecial:0,texture:i.floorPic,floorDestHeight:i.floorHeight,speed:_o/2};s.thinker.tick=()=>ui(s),s.thinker.save={kind:"floor",data:s},r.specialData=s,At(s.thinker);let l={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:n,direction:-1,newSpecial:0,texture:n.floorPic,floorDestHeight:i.floorHeight,speed:_o/2};l.thinker.tick=()=>ui(l),l.thinker.save={kind:"floor",data:l},n.specialData=l,At(l.thinker);break}}return t}function ud(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>ui(n),n.thinker.save={kind:"floor",data:n},e.specialData=n,At(n.thinker),n}function mi(e,t){let n=e.speed>=Qr*4,r=t?n?"sfx_bdopn":"sfx_doropn":n?"sfx_bdcls":"sfx_dorcls";z(e.sector.soundOrg,r)}var Qr=65536*2,dd=150;var D0;function md(e){D0=e}function ca(e){let t=2147483647;for(let n of D0.lines){if(n.frontSector!==e&&n.backSector!==e)continue;let r=n.frontSector===e?n.backSector:n.frontSector;r&&r.ceilingHeight<t&&(t=r.ceilingHeight)}return t}function pd(e){switch(e.direction){case 0:if(--e.topCountdown===0)switch(e.type){case 5:case 0:e.direction=-1,mi(e,!1);break;case 1:e.direction=1,mi(e,!0);break;default:break}break;case 2:--e.topCountdown===0&&e.type===4&&(e.direction=1,e.type=0,mi(e,!0));break;case-1:{let t=mr(e.sector,e.speed,e.sector.floorHeight,!1,la,e.direction);if(t===2)switch(e.type){case 5:case 7:case 0:case 2:e.sector.specialData=null,Yn(e.thinker);break;case 1:e.direction=0,e.topCountdown=1050;break;default:break}else if(t===1)switch(e.type){case 7:case 2:break;default:e.direction=1,z(e.sector.soundOrg,"sfx_doropn");break}break}case 1:{if(mr(e.sector,e.speed,e.topHeight,!1,la,e.direction)===2)switch(e.type){case 5:case 0:e.direction=0,e.topCountdown=e.topWait;break;case 1:case 6:case 3:e.sector.specialData=null,Yn(e.thinker);break;default:break}break}}}function Ls(e,t){let n={thinker:{removed:!1,tick:null},type:t,sector:e,topHeight:0,speed:Qr,direction:1,topWait:dd,topCountdown:0};return n.thinker.tick=()=>pd(n),n.thinker.save={kind:"door",data:n},e.specialData=n,At(n.thinker),n}function hd(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>pd(n),n.thinker.save={kind:"door",data:n},e.specialData=n,At(n.thinker),n}function Sd(e,t){if(e.sideNum[1]<0)return;let r=e.backSector;if(!r)return;let o=t.player;switch(e.special){case 26:case 32:if(!o)return;if(!o.cards[0]&&!o.cards[3]){o.message="YOU NEED A BLUE KEY TO OPEN THIS DOOR",z(t,"sfx_oof");return}break;case 27:case 34:if(!o)return;if(!o.cards[1]&&!o.cards[4]){o.message="YOU NEED A YELLOW KEY TO OPEN THIS DOOR",z(t,"sfx_oof");return}break;case 28:case 33:if(!o)return;if(!o.cards[2]&&!o.cards[5]){o.message="YOU NEED A RED KEY TO OPEN THIS DOOR",z(t,"sfx_oof");return}break}if(r.specialData){let i=r.specialData;switch(e.special){case 1:case 26:case 27:case 28:case 117:if(i.direction===-1)i.direction=1;else{if(!t.player)return;i.direction=-1}return;default:return}}let a=Ls(r,0);switch(e.special){case 1:case 26:case 27:case 28:a.type=0;break;case 31:case 32:case 33:case 34:a.type=3,e.special=0;break;case 117:a.type=5,a.speed=Qr*4;break;case 118:a.type=6,e.special=0,a.speed=Qr*4;break;default:break}a.topHeight=ca(r)-4*65536|0,a.direction=1,mi(a,!0)}function ft(e,t){let n=!1;for(let r of D0.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let o=Ls(r,t);switch(t){case 7:o.topHeight=ca(r)-4*65536|0,o.direction=-1,o.speed=Qr*4;break;case 2:o.topHeight=ca(r)-4*65536|0,o.direction=-1;break;case 1:o.topHeight=r.ceilingHeight,o.direction=-1;break;case 5:case 6:o.direction=1,o.speed=Qr*4,o.topHeight=ca(r)-4*65536|0;break;case 0:case 3:o.direction=1,o.topHeight=ca(r)-4*65536|0;break;default:break}mi(o,o.direction===1)}return n}function F0(e,t,n){let r=n.player;if(!r)return!1;switch(e.special){case 99:case 133:if(!r.cards[0]&&!r.cards[3])return r.message="YOU NEED A BLUE KEY TO ACTIVATE THIS OBJECT",z(n,"sfx_oof"),!1;break;case 134:case 135:if(!r.cards[2]&&!r.cards[5])return r.message="YOU NEED A RED KEY TO ACTIVATE THIS OBJECT",z(n,"sfx_oof"),!1;break;case 136:case 137:if(!r.cards[1]&&!r.cards[4])return r.message="YOU NEED A YELLOW KEY TO ACTIVATE THIS OBJECT",z(n,"sfx_oof"),!1;break}return ft(e,t)}function gd(e){e.special=0;let t=Ls(e,0);t.direction=0,t.speed=Qr,t.topCountdown=1050}function bd(e){e.special=0;let t=Ls(e,4);t.direction=2,t.speed=Qr,t.topHeight=ca(e)-4*65536|0,t.topWait=dd,t.topCountdown=300*35}var U0=3,ua=65536;var yo;function vd(e){yo=e,fa.length=0}var xd=()=>0;function _d(e){xd=e}var fa=[];function G0(e){switch(e.status){case 0:{let t=mr(e.sector,e.speed,e.high,e.crush,fi,1);if((e.type===2||e.type===3)&&(xd()&7||z(e.sector.soundOrg,"sfx_stnmov")),t===1&&!e.crush)e.count=e.wait,e.status=1,z(e.sector.soundOrg,"sfx_pstart");else if(t===2)switch(e.count=e.wait,e.status=2,z(e.sector.soundOrg,"sfx_pstop"),e.type){case 4:case 1:case 2:case 3:Kh(e);break;default:break}break}case 1:{mr(e.sector,e.speed,e.low,!1,fi,-1)===2&&(e.count=e.wait,e.status=2,z(e.sector.soundOrg,"sfx_pstop"));break}case 2:--e.count||(e.status=e.sector.floorHeight===e.low?0:1,z(e.sector.soundOrg,"sfx_pstart"));break;case 3:break}}function yd(e){fa.push(e)}function Kh(e){e.sector.specialData=null,Yn(e.thinker);let t=fa.indexOf(e);t>=0&&fa.splice(t,1)}function Yh(e){for(let t of fa)t.tag===e&&t.status===3&&(t.status=t.oldStatus,t.thinker.tick=()=>G0(t))}function H0(e){for(let t of fa)t.status!==3&&t.tag===e.tag&&(t.oldStatus=t.status,t.status=3,t.thinker.tick=null)}function Vt(e,t,n){let r=!1;t===0&&Yh(e.tag);for(let o of yo.sectors){if(o.tag!==e.tag||o.specialData)continue;r=!0;let a={thinker:{removed:!1,tick:null},sector:o,speed:ua,low:0,high:0,wait:0,count:0,status:0,oldStatus:0,crush:!1,tag:e.tag,type:t};switch(a.thinker.tick=()=>G0(a),a.thinker.save={kind:"plat",data:a},o.specialData=a,At(a.thinker),t){case 3:a.speed=ua/2,o.floorPic=e.frontSector.floorPic,a.high=ci(yo,o,o.floorHeight),a.wait=0,a.status=0,o.special=0;break;case 2:a.speed=ua/2,o.floorPic=e.frontSector.floorPic,a.high=o.floorHeight+n*65536|0,a.wait=0,a.status=0;break;case 1:a.speed=ua*4,a.low=xo(yo,o),a.low>o.floorHeight&&(a.low=o.floorHeight),a.high=o.floorHeight,a.wait=35*U0,a.status=1;break;case 4:a.speed=ua*8,a.low=xo(yo,o),a.low>o.floorHeight&&(a.low=o.floorHeight),a.high=o.floorHeight,a.wait=35*U0,a.status=1;break;case 0:a.speed=ua,a.low=xo(yo,o),a.low>o.floorHeight&&(a.low=o.floorHeight),a.high=li(yo,o),a.high<o.floorHeight&&(a.high=o.floorHeight),a.wait=35*U0,a.status=jh()&1?0:1;break;default:break}let i=t===2||t===3?"sfx_stnmov":"sfx_pstart";z(a.sector.soundOrg,i),yd(a)}return r}function Pd(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.status===3?null:()=>G0(n),n.thinker.save={kind:"plat",data:n},e.specialData=n,At(n.thinker),yd(n),n}var jh=()=>ye();var Po=65536;var B0,da=[];function Td(e){B0=e,da.length=0}var W0=()=>0;function wd(e){W0=e}function V0(e){switch(e.direction){case 0:break;case 1:{let t=mr(e.sector,e.speed,e.topHeight,!1,la,e.direction);if(!(W0()&7)&&e.type!==5&&z(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 1:Ad(e);break;case 5:z(e.sector.soundOrg,"sfx_pstop");case 4:case 3:e.direction=-1;break;default:break}break}case-1:{let t=mr(e.sector,e.speed,e.bottomHeight,e.crush,la,e.direction);if(!(W0()&7)&&e.type!==5&&z(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 5:z(e.sector.soundOrg,"sfx_pstop");case 3:e.speed=Po,e.direction=1;break;case 4:e.direction=1;break;case 2:case 0:Ad(e);break;default:break}else if(t===1)switch(e.type){case 5:case 3:case 2:e.speed=Po/8;break;default:break}break}}}function Md(e){da.push(e)}function Ad(e){e.sector.specialData=null,Yn(e.thinker);let t=da.indexOf(e);t>=0&&da.splice(t,1)}function qh(e){for(let t of da)t.tag===e.tag&&t.direction===0&&(t.direction=t.oldDirection,t.thinker.tick=()=>V0(t))}function Z0(e){let t=!1;for(let n of da)n.tag===e.tag&&n.direction!==0&&(n.oldDirection=n.direction,n.direction=0,n.thinker.tick=null,t=!0);return t}function Zn(e,t){(t===4||t===5||t===3)&&qh(e);let n=!1;for(let r of B0.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let o={thinker:{removed:!1,tick:null},type:t,sector:r,bottomHeight:0,topHeight:0,speed:Po,crush:!1,direction:-1,tag:r.tag,oldDirection:-1};switch(o.thinker.tick=()=>V0(o),o.thinker.save={kind:"ceiling",data:o},r.specialData=o,At(o.thinker),t){case 4:o.crush=!0,o.topHeight=r.ceilingHeight,o.bottomHeight=r.floorHeight+8*65536|0,o.direction=-1,o.speed=Po*2;break;case 5:case 3:o.crush=!0,o.topHeight=r.ceilingHeight,o.bottomHeight=r.floorHeight+8*65536|0,o.direction=-1,o.speed=Po;break;case 2:case 0:o.bottomHeight=r.floorHeight,t!==0&&(o.bottomHeight=o.bottomHeight+8*65536|0),o.direction=-1,o.speed=Po;break;case 1:o.topHeight=od(B0,r),o.direction=1,o.speed=Po;break}Md(o)}return n}function Ed(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.direction===0?null:()=>V0(n),n.thinker.save={kind:"ceiling",data:n},e.specialData=n,At(n.thinker),Md(n),n}var Xh=5,z0=15,K0=35,Cs=8,Jn;function Ld(e){Jn=e}function Cd(e){--e.count||(e.sector.lightLevel===e.maxLight?(e.sector.lightLevel=e.minLight,e.count=(ye()&e.minTime)+1):(e.sector.lightLevel=e.maxLight,e.count=(ye()&e.maxTime)+1))}function $h(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:sa(Jn,e,e.lightLevel),maxTime:64,minTime:7,count:0};t.count=(ye()&t.maxTime)+1,At({removed:!1,tick:()=>Cd(t),save:{kind:"lightFlash",data:t}})}function kd(e){--e.count||(e.sector.lightLevel===e.minLight?(e.sector.lightLevel=e.maxLight,e.count=e.brightTime):(e.sector.lightLevel=e.minLight,e.count=e.darkTime))}function ma(e,t,n){let r={sector:e,darkTime:t,brightTime:Xh,maxLight:e.lightLevel,minLight:sa(Jn,e,e.lightLevel),count:0};r.minLight===r.maxLight&&(r.minLight=0),e.special=0,r.count=n?1:(ye()&7)+1,At({removed:!1,tick:()=>kd(r),save:{kind:"strobe",data:r}})}function Nd(e){e.direction===-1?(e.sector.lightLevel-=Cs,e.sector.lightLevel<=e.minLight&&(e.sector.lightLevel+=Cs,e.direction=1)):(e.sector.lightLevel+=Cs,e.sector.lightLevel>=e.maxLight&&(e.sector.lightLevel-=Cs,e.direction=-1))}function Qh(e){let t={sector:e,minLight:sa(Jn,e,e.lightLevel),maxLight:e.lightLevel,direction:-1};e.special=0,At({removed:!1,tick:()=>Nd(t),save:{kind:"glow",data:t}})}function Rd(e){if(--e.count)return;let t=(ye()&3)*16;e.sector.lightLevel-t<e.minLight?e.sector.lightLevel=e.minLight:e.sector.lightLevel=e.maxLight-t,e.count=4}function Jh(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:sa(Jn,e,e.lightLevel)+16,count:4};At({removed:!1,tick:()=>Rd(t),save:{kind:"fireFlicker",data:t}})}function Id(e){for(let t of Jn.sectors)t.tag===e.tag&&(t.specialData||ma(t,K0,!1))}function Od(e){for(let t of Jn.sectors)t.tag===e.tag&&(t.lightLevel=sa(Jn,t,t.lightLevel))}function Dd(e,t){let n={sector:e,...t};At({removed:!1,tick:()=>Cd(n),save:{kind:"lightFlash",data:n}})}function Fd(e,t){let n={sector:e,...t};At({removed:!1,tick:()=>kd(n),save:{kind:"strobe",data:n}})}function Ud(e,t){let n={sector:e,...t};At({removed:!1,tick:()=>Nd(n),save:{kind:"glow",data:n}})}function Gd(e,t){let n={sector:e,...t};At({removed:!1,tick:()=>Rd(n),save:{kind:"fireFlicker",data:n}})}function Ir(e,t){for(let n of Jn.sectors)if(n.tag===e.tag){if(t===0)for(let r of n.lineIndices){let o=Vn(Jn.lines[r],n);o&&o.lightLevel>t&&(t=o.lightLevel)}n.lightLevel=t}}function Hd(){let e=0;for(let t of Jn.sectors)switch(t.special){case 1:$h(t);break;case 2:ma(t,z0,!1);break;case 3:ma(t,K0,!1);break;case 4:ma(t,z0,!1),t.special=4;break;case 8:Qh(t);break;case 9:e++;break;case 10:gd(t);break;case 12:ma(t,K0,!0);break;case 13:ma(t,z0,!0);break;case 14:bd(t);break;case 17:Jh(t);break;default:break}return e}var e8=35,t8=["topTexture","midTexture","bottomTexture"],ks=new Map,Ns=[],pr=[],pa=!1;function Rs(e,t){ks=new Map;for(let n of e){if(!n.startsWith("SW1"))continue;let r="SW2"+n.slice(3);e.has(r)&&(ks.set(n,r),ks.set(r,n))}Ns=t,pr=[],pa=!1}function n8(e,t,n,r,o,a,i){for(let l of pr)if(l.timer>0&&l.line===e)return;let s=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1};pr.push({line:e,side:t,slot:n,restore:r,timer:o,x:a,y:i,soundOrg:s})}function je(e,t,n=e.special){t||(e.special=0);let r=Ns[e.sideNum[0]];if(!r)return;let o=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1},a=n===11||n===51?"sfx_swtchx":"sfx_swtchn";for(let i of t8){let s=ks.get(r[i]);if(s===void 0)continue;if(t&&pr.some(c=>c.timer>0&&c.line===e)){z(o,a);return}let l=r[i];r[i]=s,pa=!0,z(o,a),t&&n8(e,r,i,l,e8,o.x,o.y);return}}function Bd(){for(let e=pr.length-1;e>=0;e--){let t=pr[e];--t.timer>0||(t.side[t.slot]=t.restore,pa=!0,z(t.soundOrg,"sfx_swtchn"),pr.splice(e,1))}}function Wd(){let e=pa;return pa=!1,e}function Vd(){let e=[];for(let t of pr){let n=Ns.indexOf(t.side);n>=0&&e.push({sideIndex:n,slot:t.slot,restore:t.restore,timer:t.timer,x:t.x,y:t.y})}return e}function Zd(e){pr=[],pa=!1;for(let t of e){let n=Ns[t.sideIndex];!n||t.timer<=0||pr.push({side:n,slot:t.slot,restore:t.restore,timer:t.timer|0,x:t.x|0,y:t.y|0,soundOrg:{x:t.x|0,y:t.y|0}})}}var wn={};function zd(e){wn=e}var Is=[],Os=!1;function Kd(e,t){Is=[],Os=!1;for(let n of e){if(n.special!==48)continue;let r=t[n.sideNum[0]];r&&Is.push(r)}}function Yd(){if(Is.length!==0){for(let e of Is)e.textureOffset+=1;Os=!0}}function jd(){let e=Os;return Os=!1,e}function qd(e,t){let n=e.mo,r=n.sector;if(r&&n.z===r.floorHeight)switch(r.special){case 5:!e.powers[3]&&!(t&31)&&wn.damageMobj?.(n,null,null,10);break;case 7:!e.powers[3]&&!(t&31)&&wn.damageMobj?.(n,null,null,5);break;case 16:case 4:(!e.powers[3]||ye()<5)&&(t&31||wn.damageMobj?.(n,null,null,20));break;case 9:e.secretCount++,r.special=0;break;case 11:e.cheatGod=!1,t&31||wn.damageMobj?.(n,null,null,20),e.health<=10&&wn.exitLevel?.(!1);break;default:break}}function Xd(e,t){if(!e.player&&t.special!==46)return;let n=t.special;switch(t.special){case 24:tt(t,3)&&je(t,!1,n);break;case 46:ft(t,3)&&je(t,!0,n);break;case 47:Vt(t,3,0)&&je(t,!1,n);break}}function Y0(e,t,n){if(n)return!1;let r=t.special;if(!e.player){if(t.flags&32)return!1;switch(t.special){case 1:case 32:case 33:case 34:break;default:return!1}}switch(t.special){case 1:case 26:case 27:case 28:case 31:case 32:case 33:case 34:case 117:case 118:return Sd(t,e),!0;case 7:return di(t,0)&&je(t,!1,r),!0;case 9:return cd(t)&&je(t,!1,r),!0;case 11:return je(t,!1,r),wn.exitLevel?.(!1),!0;case 14:return Vt(t,2,32)&&je(t,!1,r),!0;case 15:return Vt(t,2,24)&&je(t,!1,r),!0;case 18:return tt(t,4)&&je(t,!1,r),!0;case 20:return Vt(t,3,0)&&je(t,!1,r),!0;case 21:return Vt(t,1,0)&&je(t,!1,r),!0;case 23:return tt(t,1)&&je(t,!1,r),!0;case 29:return ft(t,0)&&je(t,!1,r),!0;case 41:return Zn(t,0)&&je(t,!1,r),!0;case 49:return Zn(t,3)&&je(t,!1,r),!0;case 50:return ft(t,2)&&je(t,!1,r),!0;case 51:return je(t,!1,r),wn.exitLevel?.(!0),!0;case 55:return tt(t,9)&&je(t,!1,r),!0;case 71:return tt(t,2)&&je(t,!1,r),!0;case 101:return tt(t,3)&&je(t,!1,r),!0;case 102:return tt(t,0)&&je(t,!1,r),!0;case 103:return ft(t,3)&&je(t,!1,r),!0;case 111:return ft(t,5)&&je(t,!1,r),!0;case 112:return ft(t,6)&&je(t,!1,r),!0;case 113:return ft(t,7)&&je(t,!1,r),!0;case 122:return Vt(t,4,0)&&je(t,!1,r),!0;case 127:return di(t,1)&&je(t,!1,r),!0;case 131:return tt(t,10)&&je(t,!1,r),!0;case 133:case 135:case 137:return F0(t,6,e)&&je(t,!1,r),!0;case 140:return tt(t,12)&&je(t,!1,r),!0;case 42:return ft(t,2)&&je(t,!0,r),!0;case 43:return Zn(t,0)&&je(t,!0,r),!0;case 45:return tt(t,0)&&je(t,!0,r),!0;case 60:return tt(t,1)&&je(t,!0,r),!0;case 61:return ft(t,3)&&je(t,!0,r),!0;case 62:return Vt(t,1,1)&&je(t,!0,r),!0;case 63:return ft(t,0)&&je(t,!0,r),!0;case 64:return tt(t,3)&&je(t,!0,r),!0;case 65:return tt(t,9)&&je(t,!0,r),!0;case 66:return Vt(t,2,24)&&je(t,!0,r),!0;case 67:return Vt(t,2,32)&&je(t,!0,r),!0;case 68:return Vt(t,3,0)&&je(t,!0,r),!0;case 69:return tt(t,4)&&je(t,!0,r),!0;case 70:return tt(t,2)&&je(t,!0,r),!0;case 99:case 134:case 136:return F0(t,6,e)&&je(t,!0,r),!0;case 114:return ft(t,5)&&je(t,!0,r),!0;case 115:return ft(t,6)&&je(t,!0,r),!0;case 116:return ft(t,7)&&je(t,!0,r),!0;case 123:return Vt(t,4,0)&&je(t,!0,r),!0;case 132:return tt(t,10)&&je(t,!0,r),!0;case 138:return Ir(t,255),je(t,!0,r),!0;case 139:return Ir(t,35),je(t,!0,r),!0;default:return!1}}function $d(e,t,n){if(!n.player){if(n.flags&65536)return!1;switch(e.special){case 39:case 97:case 125:case 126:case 4:case 10:case 88:break;default:return!1}}switch(e.special){case 2:return ft(e,3)&&(e.special=0),!0;case 3:return ft(e,2)&&(e.special=0),!0;case 4:return ft(e,0)&&(e.special=0),!0;case 16:return ft(e,1)&&(e.special=0),!0;case 108:return ft(e,5)&&(e.special=0),!0;case 109:return ft(e,6)&&(e.special=0),!0;case 110:return ft(e,7)&&(e.special=0),!0;case 5:return tt(e,3)&&(e.special=0),!0;case 8:return di(e,0)&&(e.special=0),!0;case 19:return tt(e,0)&&(e.special=0),!0;case 22:return Vt(e,3,0)&&(e.special=0),!0;case 30:return tt(e,5)&&(e.special=0),!0;case 36:return tt(e,2)&&(e.special=0),!0;case 37:return tt(e,6)&&(e.special=0),!0;case 38:return tt(e,1)&&(e.special=0),!0;case 56:return tt(e,9)&&(e.special=0),!0;case 58:return tt(e,7)&&(e.special=0),!0;case 59:return tt(e,8)&&(e.special=0),!0;case 100:return di(e,1)&&(e.special=0),!0;case 119:return tt(e,4)&&(e.special=0),!0;case 130:return tt(e,10)&&(e.special=0),!0;case 10:return Vt(e,1,0)&&(e.special=0),!0;case 53:return Vt(e,0,0),e.special=0,!0;case 54:return H0(e),e.special=0,!0;case 121:return Vt(e,4,0)&&(e.special=0),!0;case 6:return Zn(e,4)&&(e.special=0),!0;case 25:return Zn(e,3)&&(e.special=0),!0;case 40:return Zn(e,1),tt(e,1),e.special=0,!0;case 44:return Zn(e,2)&&(e.special=0),!0;case 57:return Z0(e)&&(e.special=0),!0;case 141:return Zn(e,5),e.special=0,!0;case 12:return Ir(e,0),e.special=0,!0;case 13:return Ir(e,255),e.special=0,!0;case 17:return Id(e),e.special=0,!0;case 35:return Ir(e,35),e.special=0,!0;case 104:return Od(e),e.special=0,!0;case 39:return wn.teleport?.(e,t,n)&&(e.special=0),!0;case 125:return!n.player&&wn.teleport?.(e,t,n)&&(e.special=0),!0;case 52:return wn.exitLevel?.(!1),!0;case 124:return wn.exitLevel?.(!0),!0;case 72:return Zn(e,2),!0;case 73:return Zn(e,3),!0;case 74:return Z0(e),!0;case 75:return ft(e,2),!0;case 76:return ft(e,1),!0;case 77:return Zn(e,4),!0;case 79:return Ir(e,35),!0;case 80:return Ir(e,0),!0;case 81:return Ir(e,255),!0;case 82:return tt(e,1),!0;case 83:return tt(e,0),!0;case 84:return tt(e,6),!0;case 86:return ft(e,3),!0;case 87:return Vt(e,0,0),!0;case 88:return Vt(e,1,0),!0;case 89:return H0(e),!0;case 90:return ft(e,0),!0;case 91:return tt(e,3),!0;case 92:return tt(e,7),!0;case 93:return tt(e,8),!0;case 94:return tt(e,9),!0;case 95:return Vt(e,3,0),!0;case 96:return tt(e,5),!0;case 97:return wn.teleport?.(e,t,n),!0;case 98:return tt(e,2),!0;case 105:return ft(e,5),!0;case 106:return ft(e,6),!0;case 107:return ft(e,7),!0;case 120:return Vt(e,4,0),!0;case 126:return n.player||wn.teleport?.(e,t,n),!0;case 128:return tt(e,4),!0;case 129:return tt(e,10),!0;default:return!1}}var a8=65536*6,i8=65536*6,j0=128*65536,q0=32*65536,Qd=40,Mn=0,hr=1,$0=2,yn=-1;function Jd(){return Array.from({length:$0},()=>({state:0,tics:0,sx:0,sy:0}))}var bt;function em(e){bt=e}function Sa(e,t){return t===ae.wp_plasma?e.checkNumForName("PLSGA0")>=0:t===ae.wp_bfg?e.checkNumForName("BFGGA0")>=0:t===ae.wp_supershotgun?e.checkNumForName("SHT2A0")>=0:t>=0&&t<ae.wp_nochange}var Ds=64*65536,tm=2048*65536,ha=0;function En(e,t,n){let r=e.psprites[t];do{if(!n){r.state=0;break}let o=Tt[n];if(r.state=n,r.tics=o.tics,o.action&&(l8(o.action,e,r),!r.state))break;n=Tt[r.state].nextState}while(!r.tics)}function nm(e){e.pendingWeapon===yn&&(e.pendingWeapon=e.readyWeapon),e.pendingWeapon===ae.wp_chainsaw&&z(e.mo,"sfx_sawup");let t=St[e.pendingWeapon].upState;e.pendingWeapon=yn,e.psprites[Mn].sy=j0,En(e,Mn,t)}function s8(e){return e===ae.wp_bfg?Qd:e===ae.wp_supershotgun?2:1}function Ao(e,t){let n=St[t];return n?n.ammo===wt.am_noammo?!0:e.ammo[n.ammo]>=s8(t):!1}function Q0(e){if(Ao(e,e.readyWeapon))return!0;let t=n=>!bt?.weaponAvailable||bt.weaponAvailable(n);do e.weaponOwned[ae.wp_plasma]&&e.ammo[wt.am_cell]&&t(ae.wp_plasma)?e.pendingWeapon=ae.wp_plasma:e.weaponOwned[ae.wp_supershotgun]&&e.ammo[wt.am_shell]>2&&t(ae.wp_supershotgun)?e.pendingWeapon=ae.wp_supershotgun:e.weaponOwned[ae.wp_chaingun]&&e.ammo[wt.am_clip]?e.pendingWeapon=ae.wp_chaingun:e.weaponOwned[ae.wp_shotgun]&&e.ammo[wt.am_shell]?e.pendingWeapon=ae.wp_shotgun:e.ammo[wt.am_clip]?e.pendingWeapon=ae.wp_pistol:e.weaponOwned[ae.wp_chainsaw]?e.pendingWeapon=ae.wp_chainsaw:e.weaponOwned[ae.wp_missile]&&e.ammo[wt.am_misl]?e.pendingWeapon=ae.wp_missile:e.weaponOwned[ae.wp_bfg]&&e.ammo[wt.am_cell]>40&&t(ae.wp_bfg)?e.pendingWeapon=ae.wp_bfg:e.pendingWeapon=ae.wp_fist;while(e.pendingWeapon===yn);return En(e,Mn,St[e.readyWeapon].downState),!1}function rm(e){Q0(e)&&(lt(e.mo,it.S_PLAY_ATK1),En(e,Mn,St[e.readyWeapon].atkState),bt.noiseAlert(e.mo,e.mo))}function om(e){En(e,Mn,St[e.readyWeapon].downState)}function am(e,t){let n=e.mo;if((n.state===it.S_PLAY_ATK1||n.state===it.S_PLAY_ATK2)&&lt(n,it.S_PLAY),e.readyWeapon===ae.wp_chainsaw&&t.state===it.S_SAW&&z(n,"sfx_sawidl"),e.pendingWeapon!==yn||!e.health){En(e,Mn,St[e.readyWeapon].downState);return}if(e.cmd.buttons&1){if(!e.attackDown||e.readyWeapon!==ae.wp_missile&&e.readyWeapon!==ae.wp_bfg){e.attackDown=!0,rm(e);return}}else e.attackDown=!1;let r=128*c8()&8191;t.sx=65536+_e(e.bob,gt[r])|0,r&=8192/2-1,t.sy=q0+_e(e.bob,mt[r])|0}function J0(e,t){e.cmd.buttons&1&&e.pendingWeapon===yn&&e.health?(e.refire++,rm(e)):(e.refire=0,Q0(e))}function im(e,t){Q0(e)}function sm(e,t){if(t.sy=t.sy+a8|0,!(t.sy<j0)){if(e.state===Ot){t.sy=j0;return}if(!e.health){En(e,Mn,0);return}e.readyWeapon=e.pendingWeapon,nm(e)}}function lm(e,t){t.sy=t.sy-i8|0,!(t.sy>q0)&&(t.sy=q0,En(e,Mn,St[e.readyWeapon].readyState))}function cm(e,t){lt(e.mo,it.S_PLAY_ATK2),En(e,hr,St[e.readyWeapon].flashState)}function Fs(e){let t=e.player,n=t?co(t.pitch):0;if(t&&t.autoAim===!1){ha=n;return}let r=e.angle;ha=bt.aimLineAttack(e,r,1024*65536,n),bt.lineTarget()||(r=r+(1<<26)>>>0,ha=bt.aimLineAttack(e,r,1024*65536,n),bt.lineTarget()||(r=r-(2<<26)>>>0,ha=bt.aimLineAttack(e,r,1024*65536,n)))}function ec(e,t){let n=5*(ye()%3+1),r=e.angle;t||(r=r+(ye()-ye()<<18)>>>0),bt.lineAttack(e,r,tm,ha,n)}function um(e,t){let n=ye()%10+1<<1;e.powers[1]&&(n*=10);let r=e.mo,o=r.angle+(ye()-ye()<<18)>>>0,a=co(e.pitch),i=e.autoAim!==!1,s=i?bt.aimLineAttack(r,o,Ds,a):a;bt.lineAttack(r,o,Ds,s,n);let l=i?bt.lineTarget():bt.lastShootTarget?.()??bt.lineTarget();l&&(z(r,"sfx_punch"),r.angle=$t(r.x,r.y,l.x,l.y))}function fm(e,t){let n=e.mo;z(n,"sfx_pistol"),lt(n,it.S_PLAY_ATK2),e.ammo[St[e.readyWeapon].ammo]--,En(e,hr,St[e.readyWeapon].flashState),Fs(n),ec(n,!e.refire)}function dm(e,t){let n=e.mo;z(n,"sfx_shotgn"),lt(n,it.S_PLAY_ATK2),e.ammo[St[e.readyWeapon].ammo]--,En(e,hr,St[e.readyWeapon].flashState),Fs(n);for(let r=0;r<7;r++)ec(n,!1)}function mm(e,t){let n=e.mo;e.ammo[St[e.readyWeapon].ammo]&&(z(n,"sfx_pistol"),lt(n,it.S_PLAY_ATK2),e.ammo[St[e.readyWeapon].ammo]--,En(e,hr,St[e.readyWeapon].flashState+t.state-it.S_CHAIN1),Fs(n),ec(n,!e.refire))}function pm(e,t){let n=2*(ye()%10+1),r=e.mo,o=r.angle+(ye()-ye()<<18)>>>0,a=co(e.pitch),i=e.autoAim!==!1,s=i?bt.aimLineAttack(r,o,Ds+1,a):a;bt.lineAttack(r,o,Ds+1,s,n);let l=i?bt.lineTarget():bt.lastShootTarget?.()??bt.lineTarget();if(!l){z(r,"sfx_sawful");return}z(r,"sfx_sawhit");let c=$t(r.x,r.y,l.x,l.y),u=c-r.angle>>>0;u>Sn?(u|0)<-tn/20?r.angle=c+tn/21>>>0:r.angle=r.angle-tn/20>>>0:u>tn/20?r.angle=c-tn/21>>>0:r.angle=r.angle+tn/20>>>0,r.flags|=q.MF_JUSTATTACKED}function hm(e,t){e.ammo[St[e.readyWeapon].ammo]--,bt.spawnPlayerMissile(e.mo,oe.MT_ROCKET)}function Sm(e,t){e.ammo[St[e.readyWeapon].ammo]--,En(e,hr,St[e.readyWeapon].flashState+(ye()&1)),bt.spawnPlayerMissile(e.mo,oe.MT_PLASMA)}function gm(e,t){e.ammo[St[e.readyWeapon].ammo]-=Qd,bt.spawnPlayerMissile(e.mo,oe.MT_BFG)}function bm(e,t){z(e.mo,"sfx_bfg")}function vm(e){let t=e.target;if(!t)return;let n=t.player,r=n?n.autoAim!==!1:!0,o=n?co(n.pitch):0;for(let a=0;a<40;a++){let i=e.angle-tn/2+tn/40*a>>>0,s;if(r?(bt.aimLineAttack(t,i,1024*65536,o),s=bt.lineTarget()):s=bt.traceLineTarget?.(t,i,1024*65536,o)??null,!s)continue;bt.spawnMobj(s.x,s.y,s.z+(s.height>>2)|0,oe.MT_EXTRABFG);let l=0;for(let c=0;c<15;c++)l+=(ye()&7)+1;bt.damageMobj(s,t,t,l)}}function xm(e,t){let n=e.mo;z(n,"sfx_dshtgn"),lt(n,it.S_PLAY_ATK2),e.ammo[St[e.readyWeapon].ammo]-=2,En(e,hr,St[e.readyWeapon].flashState),Fs(n);for(let r=0;r<20;r++){let o=5*(ye()%3+1),a=n.angle+(ye()-ye()<<19)>>>0;bt.lineAttack(n,a,tm,ha+(ye()-ye()<<5)|0,o)}}function _m(e,t){z(e.mo,"sfx_dbopn")}function ym(e,t){z(e.mo,"sfx_dbload")}function Pm(e,t){z(e.mo,"sfx_dbcls"),J0(e,t)}function Am(e,t){e.extraLight=0}function Tm(e,t){e.extraLight=1}function wm(e,t){e.extraLight=2}function Mm(e){for(let t=0;t<$0;t++)e.psprites[t].state=0;e.pendingWeapon=e.readyWeapon,nm(e)}function tc(e){for(let t=0;t<$0;t++){let n=e.psprites[t];n.state&&n.tics!==-1&&(n.tics--,n.tics||En(e,t,Tt[n.state].nextState))}e.psprites[hr].sx=e.psprites[Mn].sx,e.psprites[hr].sy=e.psprites[Mn].sy}var Em=new Map;function Lm(e){for(let[t,n]of Object.entries(e))Em.set(t,n)}function l8(e,t,n){Em.get(e)?.(t,n)}var Cm=()=>0;function km(e){Cm=e}var c8=()=>Cm();var Im=1073741824,f8=2147483648;var Us=Im/18|0,Nm=1048576,ga=0,Ot=1;var pi=!1;function Rm(e,t,n){let r=t>>>19&8191,o=e.mo;o.momx=o.momx+_e(n,gt[r])|0,o.momy=o.momy+_e(n,mt[r])|0}function d8(e){let t=e.cmd,n=e.mo;n.angle=n.angle+(t.angleTurn<<16)>>>0,pi=n.z<=n.floorZ,t.forwardMove!==0&&pi&&Rm(e,n.angle,t.forwardMove*2048),t.sideMove!==0&&pi&&Rm(e,n.angle-Im>>>0,t.sideMove*2048),(t.forwardMove!==0||t.sideMove!==0)&&n.state===it.S_PLAY&&lt(n,it.S_PLAY_RUN1)}function Om(e,t){let n=e.mo;if(e.bob=_e(n.momx,n.momx)+_e(n.momy,n.momy)|0,e.bob>>=2,e.bob>Nm&&(e.bob=Nm),!pi){e.viewZ=n.z+ur|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0),e.viewZ=n.z+e.viewHeight|0;return}let r=8192/20*t&8191,o=_e(e.bob/2,mt[r]);e.state===ga&&(e.viewHeight=e.viewHeight+e.deltaViewHeight|0,e.viewHeight>ur&&(e.viewHeight=ur,e.deltaViewHeight=0),e.viewHeight<ur/2&&(e.viewHeight=ur/2,e.deltaViewHeight<=0&&(e.deltaViewHeight=1)),e.deltaViewHeight!==0&&(e.deltaViewHeight=e.deltaViewHeight+65536/4|0,e.deltaViewHeight===0&&(e.deltaViewHeight=1))),e.viewZ=n.z+e.viewHeight+o|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0)}var Gs=1,hi=2,nc=4,m8=56,rc=3,p8=128,Dm={gameMode:()=>"registered"};function Fm(e){Dm=e}function h8(e,t,n=Dm.gameMode()){if(e.state===Ot||e.health<=0)return!1;let r=e.pendingWeapon!==yn?e.pendingWeapon:e.readyWeapon,o=t;if(o===ae.wp_fist&&e.weaponOwned[ae.wp_chainsaw]&&r!==ae.wp_chainsaw&&(o=ae.wp_chainsaw),n==="commercial"&&o===ae.wp_shotgun&&e.weaponOwned[ae.wp_supershotgun]&&r!==ae.wp_supershotgun&&Ao(e,ae.wp_supershotgun)&&(o=ae.wp_supershotgun),n==="shareware"&&(o===ae.wp_plasma||o===ae.wp_bfg)||!e.weaponOwned[o]||!Ao(e,o)||o===r)return!1;let a=St[e.readyWeapon],i=a!==void 0&&e.psprites[Mn].state===a.downState;return o===e.readyWeapon&&!i?e.pendingWeapon=yn:e.pendingWeapon=o,!0}function S8(e,t){let n=e.mo;if(tc(e),e.viewHeight>6*65536&&(e.viewHeight=e.viewHeight-65536|0),e.viewHeight<6*65536&&(e.viewHeight=6*65536),e.deltaViewHeight=0,e.pitch!==0&&(e.pitch*=.85,Math.abs(e.pitch)<.005&&(e.pitch=0)),pi=n.z<=n.floorZ,Om(e,t),e.attacker&&e.attacker!==n){let r=$t(n.x,n.y,e.attacker.x,e.attacker.y),o=r-n.angle>>>0;o<Us||o>-Us>>>0?(n.angle=r,e.damageCount&&e.damageCount--):o<f8?n.angle=n.angle+Us>>>0:n.angle=n.angle-Us>>>0}else e.damageCount&&e.damageCount--}function Um(e,t){let n=e.mo;if(n.flags&q.MF_JUSTATTACKED&&(e.cmd.angleTurn=0,e.cmd.forwardMove=51200/512|0,e.cmd.sideMove=0,n.flags&=~q.MF_JUSTATTACKED),e.state===Ot){S8(e,t);return}if(n.reactionTime?n.reactionTime--:d8(e),Om(e,t),e.mo.sector?.special&&qd(e,t),e.cmd.buttons&p8&&(e.cmd.buttons=0),e.cmd.buttons&nc){let o=(e.cmd.buttons&m8)>>rc;h8(e,o)}e.cmd.buttons&hi?e.useDown||(td(e),e.useDown=!0):e.useDown=!1,tc(e);let r=e.powers;r[1]&&r[1]++,r[0]&&r[0]--,r[2]&&!--r[2]&&(e.mo.flags&=~q.MF_SHADOW),r[5]&&r[5]--,r[3]&&r[3]--,e.damageCount&&e.damageCount--,e.bonusCount&&e.bonusCount--}var g8={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6};function Jr(e){if(!e||typeof e!="object")return!1;let t=e,n=typeof t.tagName=="string"?t.tagName.toUpperCase():"";return!!(n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||t.isContentEditable||typeof t.closest=="function"&&t.closest('[contenteditable=""], [contenteditable="true"]'))}function b8(e){return e.metaKey||e.repeat?null:e.code?g8[e.code]??null:e.key&&e.key>="1"&&e.key<="7"&&e.key.length===1?e.key.charCodeAt(0)-49:null}function Hm(e,t){return Jr(e.target)||t.mode!=="play"||t.menuActive||t.consoleOpen||t.freeCamActive||t.playerDead?null:b8(e)}function Bm(e){return!Number.isInteger(e)||e<0||e>6?0:nc|e<<rc}var Si=[25,50],ba=[24,40],Gm=[640,1280,320],v8=6,Pn=Si[1];var Ws=200;var Wm=new Set(["Space","Enter","ControlLeft","ControlRight","KeyE"]),Vm=new Set(["Space","Enter","KeyE"]),Zm=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),x8=new Set(["AltLeft","AltRight"]),_8=new Set(["AltLeft","AltRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"]),y8=new Set(["KeyW","KeyA","KeyS","KeyD","KeyE"]);function oc(e,t="keydown"){return e.metaKey?!1:t==="keyup"?x8.has(e.code):!!(_8.has(e.code)||!e.ctrlKey&&e.altKey&&y8.has(e.code))}function ac(e){return e==="MetaLeft"||e==="MetaRight"}function zm(e,t){if(e.length===1){let n=e.toLowerCase();if(/^[a-z0-9]$/.test(n))return n}return t.length===6&&t.startsWith("Digit")&&t[5]>="0"&&t[5]<="9"?t[5]:t.length===7&&t.startsWith("Numpad")&&t[6]>="0"&&t[6]<="9"?t[6]:null}function P8(e){return e.has("ShiftLeft")||e.has("ShiftRight")}function A8(e,t=!1){return P8(e)!==t?1:0}var Hs=(e,t,n)=>e<t?t:e>n?n:e,Bs=class{keys=new Set;mouseFire=!1;mouseUse=!1;mouseTurn=0;mouseRawX=0;turnHeld=0;alwaysRun=!1;keyDown(t){t&&this.keys.add(t)}keyUp(t){this.keys.delete(t)}isStrafeHeld(){return this.keys.has("AltLeft")||this.keys.has("AltRight")}setMouseButton(t,n){t===0&&(this.mouseFire=n),t===2&&(this.mouseUse=n)}addMouseTurn(t){this.mouseTurn+=t}addMouseMove(t){!Number.isFinite(t)||Math.abs(t)>Ws||(this.mouseRawX+=t)}setAlwaysRun(t){this.alwaysRun=t}speed(){return A8(this.keys,this.alwaysRun)}clearMouse(){this.mouseFire=!1,this.mouseUse=!1,this.mouseTurn=0,this.mouseRawX=0}clearHeld(){this.keys.clear(),this.clearMouse(),this.turnHeld=0}buildTicCmd(t,n=!1,r=8){if(t.forwardMove=0,t.sideMove=0,t.angleTurn=0,t.buttons=0,n){this.clearMouse(),this.turnHeld=0;return}let o=this.speed(),a=this.isStrafeHeld(),i=!a&&this.keys.has("ArrowLeft"),s=!a&&this.keys.has("ArrowRight");i||s?this.turnHeld++:this.turnHeld=0;let l=this.turnHeld<v8?2:o,c=0,u=0;if((this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(c+=Si[o]),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(c-=Si[o]),(this.keys.has("KeyD")||this.keys.has("Period"))&&(u+=ba[o]),(this.keys.has("KeyA")||this.keys.has("Comma"))&&(u-=ba[o]),a?(this.keys.has("ArrowRight")&&(u+=ba[o]),this.keys.has("ArrowLeft")&&(u-=ba[o])):(i&&(t.angleTurn+=Gm[l]),s&&(t.angleTurn-=Gm[l])),(this.keys.has("Space")||this.keys.has("KeyE")||this.mouseUse)&&(t.buttons|=hi),(this.keys.has("ControlLeft")||this.keys.has("ControlRight")||this.mouseFire)&&(t.buttons|=Gs),a)u+=Math.round(this.mouseRawX*(r/4)),this.mouseTurn=0;else{let d=this.mouseTurn-this.mouseRawX*r,p=Hs(Math.round(d),-32768,32767);t.angleTurn=Hs(t.angleTurn+p,-32768,32767),this.mouseTurn=0}this.mouseRawX=0,t.forwardMove=Hs(c,-Pn,Pn)||0,t.sideMove=Hs(u,-Pn,Pn)||0}};var ic=1e3,T8=24,w8=600;function Km(e){return!!(e.coarsePrimary&&e.hoverNone&&!e.anyFine||e.maxTouchPoints>0&&!e.finePrimary&&!e.anyFine&&!e.anyHover)}var M8=new Set(["","Unidentified","ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock","NumLock","ScrollLock","AudioVolumeUp","AudioVolumeDown","AudioVolumeMute","MediaPlayPause","MediaStop","MediaTrackNext","MediaTrackPrevious","BrowserBack","BrowserForward","BrowserRefresh","BrowserHome","Power","Sleep","WakeUp","BrightnessUp","BrightnessDown","Eject","Fn","FnLock","ContextMenu","Process"]);function E8(e,t){return!(Jr(e.target)||Jr(t)||e.isComposing||e.keyCode===229||e.key==="Unidentified"||e.key==="Process"||e.key==="Dead"||!e.code||M8.has(e.code))}var va={coarsePrimary:"(pointer: coarse)",finePrimary:"(pointer: fine)",hoverNone:"(hover: none)",anyFine:"(any-pointer: fine)",anyCoarse:"(any-pointer: coarse)",anyHover:"(any-hover: hover)"};function Ym(e,t){return{coarsePrimary:!!e.coarsePrimary?.matches,finePrimary:!!e.finePrimary?.matches,hoverNone:!!e.hoverNone?.matches,anyFine:!!e.anyFine?.matches,anyCoarse:!!e.anyCoarse?.matches,anyHover:!!e.anyHover?.matches,maxTouchPoints:t}}function L8(e,t){return e.coarsePrimary===t.coarsePrimary&&e.finePrimary===t.finePrimary&&e.hoverNone===t.hoverNone&&e.anyFine===t.anyFine&&e.anyCoarse===t.anyCoarse&&e.anyHover===t.anyHover&&e.maxTouchPoints===t.maxTouchPoints}function jm(e={}){let t=e.env,n=t?.now??(()=>typeof performance<"u"?performance.now():Date.now()),r=t?.matchMedia??(typeof window<"u"&&typeof window.matchMedia=="function"?I=>window.matchMedia(I):void 0),o=t?.maxTouchPoints??(typeof navigator<"u"&&typeof navigator.maxTouchPoints=="number"?navigator.maxTouchPoints:0),a=t?.getActiveElement??(()=>typeof document<"u"?document.activeElement:null),i=t?.getPointerLockElement??(()=>typeof document<"u"?document.pointerLockElement:null),s=t?.addWindowListener??(typeof window<"u"?(I,A,Y)=>window.addEventListener(I,A,Y):void 0),l=t?.removeWindowListener??(typeof window<"u"?(I,A,Y)=>window.removeEventListener(I,A,Y):void 0),c=t?.addDocumentListener??(typeof document<"u"?(I,A,Y)=>document.addEventListener(I,A,Y):void 0),u=t?.removeDocumentListener??(typeof document<"u"?(I,A,Y)=>document.removeEventListener(I,A,Y):void 0),d={coarsePrimary:r?r(va.coarsePrimary):null,finePrimary:r?r(va.finePrimary):null,hoverNone:r?r(va.hoverNone):null,anyFine:r?r(va.anyFine):null,anyCoarse:r?r(va.anyCoarse):null,anyHover:r?r(va.anyHover):null},p=e.mode??"auto",m=Ym(d,o),v=Km(m),_="capability",h=-1/0,f=0,S=null,g=null,b=-1/0,P=new Set,N=()=>p==="on"?!0:p==="off"?!1:v,E=N(),M=()=>{let I=N();if(I!==E){E=I;for(let A of P)A(I)}},w=()=>{f=0,S=null,g=null,b=-1/0},C=I=>{h=I,w(),v?_!=="touch-input"&&(_="touch-input"):(v=!0,_="touch-input",M())},L=I=>{let A=I;if(!A)return;let Y=n();if(A.pointerType==="touch"){C(Y);return}if(A.pointerType==="mouse"){if(Y-h<ic)return;w(),v&&(v=!1,_="mouse-input",M())}},W=I=>{let A=I;if(!A||A.pointerType!=="mouse")return;let Y=n();if(Y-h<ic||!v)return;let ge=typeof A.clientX=="number"?A.clientX:null,be=typeof A.clientY=="number"?A.clientY:null;ge===null||be===null||(Y-b>w8||S===null||g===null?f=0:f+=Math.hypot(ge-S,be-g),S=ge,g=be,b=Y,f>=T8&&(w(),v=!1,_="mouse-input",M()))},Q=()=>{C(n())},he=I=>{let A=I;A&&E8(A,a())&&(w(),v&&(v=!1,_="keyboard-input",M()))},ne=()=>{i()&&(w(),v&&(v=!1,_="mouse-input",M()))},K=()=>{let I=Ym(d,o);if(L8(m,I))return;m=I;let A=Km(I);w(),A!==v&&(v=A,_="media-change",M())},k=Object.values(d).filter(I=>I!==null);for(let I of k)typeof I.addEventListener=="function"?I.addEventListener("change",K):typeof I.addListener=="function"&&I.addListener(K);return s?.("pointerdown",L,!0),s?.("pointermove",W,!0),s?.("touchstart",Q,{capture:!0,passive:!0}),s?.("keydown",he,!0),c?.("pointerlockchange",ne),{isActive:N,isForcedOn:()=>p==="on",getMode:()=>p,setMode(I){p!==I&&(p=I,M())},getSource(){return p==="on"?"forced-on":p==="off"?"forced-off":_},getCapabilities:()=>({...m}),wasRecentTouch(I=n()){return I-h<ic},notifyTouchActivity(I=n()){C(I)},onChange(I){return P.add(I),()=>{P.delete(I)}},destroy(){for(let I of k)typeof I.removeEventListener=="function"?I.removeEventListener("change",K):typeof I.removeListener=="function"&&I.removeListener(K);l?.("pointerdown",L,!0),l?.("pointermove",W,!0),l?.("touchstart",Q,!0),l?.("keydown",he,!0),u?.("pointerlockchange",ne),P.clear()}}}function qm(e){ff();let t=e.sectors.map((s,l)=>({floorHeight:s.floorHeight<<16,ceilingHeight:s.ceilingHeight<<16,floorPic:s.floorPic,ceilingPic:s.ceilingPic,lightLevel:s.lightLevel,special:s.special,tag:s.tag,index:l,thingList:null,specialData:null,soundX:0,soundY:0,soundOrg:{x:0,y:0},soundTarget:null,soundTraversed:0,validCount:0,blockBox:[0,0,0,0],lineIndices:[]})),n=e.lineDefs.map((s,l)=>{let c=e.vertexes[s.v1],u=e.vertexes[s.v2],d=c.x<<16,p=c.y<<16,m=u.x<<16,v=u.y<<16,_=m-d|0,h=v-p|0,f=[0,0,0,0];f[gn]=Math.max(p,v),f[bn]=Math.min(p,v),f[vn]=Math.min(d,m),f[xn]=Math.max(d,m);let S=s.sideNum[0]>=0?e.sideDefs[s.sideNum[0]]:void 0,g=s.sideNum[1]>=0?e.sideDefs[s.sideNum[1]]:void 0;return{index:l,v1x:d,v1y:p,v2x:m,v2y:v,dx:_,dy:h,flags:s.flags,special:s.special,tag:s.tag,sideNum:[s.sideNum[0],s.sideNum[1]],bbox:f,slopeType:lf(_,h),frontSector:S?t[S.sector]??null:null,backSector:g?t[g.sector]??null:null,validCount:0,amValidCount:0,seen:!1}});for(let s=0;s<n.length;s++){let l=n[s];l.frontSector&&l.frontSector.lineIndices.push(s),l.backSector&&l.backSector!==l.frontSector&&l.backSector.lineIndices.push(s)}let r=e.blockMap,o=r.originX<<16,a=r.originY<<16;for(let s of t){let l=-1/0,c=1/0,u=1/0,d=-1/0;for(let m of s.lineIndices){let v=n[m];l=Math.max(l,v.v1y,v.v2y),c=Math.min(c,v.v1y,v.v2y),u=Math.min(u,v.v1x,v.v2x),d=Math.max(d,v.v1x,v.v2x)}Number.isFinite(l)||(l=c=u=d=0),s.soundX=(u+d)/2|0,s.soundY=(l+c)/2|0,s.soundOrg.x=s.soundX,s.soundOrg.y=s.soundY;let p=(m,v)=>m<0?0:m>=v?v-1:m;s.blockBox[gn]=p(l-a+zt>>23,r.height),s.blockBox[bn]=p(c-a-zt>>23,r.height),s.blockBox[xn]=p(d-o+zt>>23,r.width),s.blockBox[vn]=p(u-o-zt>>23,r.width)}let i=e.nodes.map(s=>({x:s.x<<16,y:s.y<<16,dx:s.dx<<16,dy:s.dy<<16,children:[s.children[0],s.children[1]]}));return{sectors:t,lines:n,nodes:i,source:e}}var gi,Xm;function $m(e,t){Xm=e,gi=t}function Qm(e,t,n){if(n.flags&65536||t===1)return!1;let r=e.tag;for(let o of Xm.sectors)if(o.tag===r)for(let a of qo()){if(a.removed||!a.mobj)continue;let i=a.mobj;if(i.removed||i.type!==oe.MT_TELEPORTMAN||gi.sectorOfSubSector(i.subSector)!==o)continue;let s=n.x,l=n.y,c=n.z;if(!gi.teleportMove(n,i.x,i.y))return!1;n.z=n.floorZ,n.player&&(n.player.viewZ=n.z+n.player.viewHeight|0);let u=gi.spawnMobj(s,l,c,oe.MT_TFOG);z(u,"sfx_telept");let d=i.angle>>>19&8191,p=gi.spawnMobj(i.x+20*gt[d]|0,i.y+20*mt[d]|0,n.z,oe.MT_TFOG);return z(p,"sfx_telept"),n.player&&(n.reactionTime=18),n.angle=i.angle,n.momx=n.momy=n.momz=0,!0}return!1}var bi=0;function Jm(){bi=0}function e3(e){bi=e|0}function mn(){return bi}function sc(e){for(let t of e)Um(t,bi);J1(),Bd(),Yd(),bi++}var C8=100,k8=[0,100,200],N8={ARM1:"PICKED UP THE ARMOR",ARM2:"PICKED UP THE MEGAARMOR",BON1:"PICKED UP A HEALTH BONUS",BON2:"PICKED UP AN ARMOR BONUS",SOUL:"PICKED UP A SOULSPHERE",MEGA:"PICKED UP A MEGASPHERE",BKEY:"PICKED UP A BLUE KEYCARD",YKEY:"PICKED UP A YELLOW KEYCARD",RKEY:"PICKED UP A RED KEYCARD",BSKU:"PICKED UP A BLUE SKULL KEY",YSKU:"PICKED UP A YELLOW SKULL KEY",RSKU:"PICKED UP A RED SKULL KEY",STIM:"PICKED UP A STIMPACK",MEDI:"PICKED UP A MEDIKIT",PINV:"PICKED UP INVULNERABILITY",PSTR:"PICKED UP BERSERK",PINS:"PICKED UP PARTIAL INVISIBILITY",SUIT:"PICKED UP A RADIATION SUIT",PMAP:"PICKED UP THE AREA MAP",PVIS:"PICKED UP LIGHT GOGGLES",CLIP:"PICKED UP A CLIP",AMMO:"PICKED UP A BOX OF BULLETS",ROCK:"PICKED UP A ROCKET",BROK:"PICKED UP A BOX OF ROCKETS",CELL:"PICKED UP AN ENERGY CELL",CELP:"PICKED UP AN ENERGY CELL PACK",SHEL:"PICKED UP SOME SHOTGUN SHELLS",SBOX:"PICKED UP A BOX OF SHELLS",BPAK:"PICKED UP A BACKPACK",BFUG:"PICKED UP THE BFG9000",MGUN:"PICKED UP THE CHAINGUN",CSAW:"PICKED UP THE CHAINSAW",LAUN:"PICKED UP THE ROCKET LAUNCHER",PLAS:"PICKED UP THE PLASMA GUN",SHOT:"PICKED UP THE SHOTGUN",SGN2:"PICKED UP THE SUPER SHOTGUN"};function Sr(e,t,n){if(t===wt.am_noammo||t<0||t>=oo.length||e.ammo[t]===e.maxAmmo[t])return!1;let r=n?n*Pl[t]:Pl[t]/2|0,o=Vs.skill();(o===0||o===4)&&(r<<=1);let a=e.ammo[t];if(e.ammo[t]+=r,e.ammo[t]>e.maxAmmo[t]&&(e.ammo[t]=e.maxAmmo[t]),a)return!0;switch(t){case wt.am_clip:e.readyWeapon===ae.wp_fist&&(e.pendingWeapon=e.weaponOwned[ae.wp_chaingun]?ae.wp_chaingun:ae.wp_pistol);break;case wt.am_shell:(e.readyWeapon===ae.wp_fist||e.readyWeapon===ae.wp_pistol)&&e.weaponOwned[ae.wp_shotgun]&&(e.pendingWeapon=ae.wp_shotgun);break;case wt.am_cell:(e.readyWeapon===ae.wp_fist||e.readyWeapon===ae.wp_pistol)&&e.weaponOwned[ae.wp_plasma]&&(e.pendingWeapon=ae.wp_plasma);break;case wt.am_misl:e.readyWeapon===ae.wp_fist&&e.weaponOwned[ae.wp_missile]&&(e.pendingWeapon=ae.wp_missile);break;default:break}return!0}function To(e,t,n){let r=St[t].ammo,o=!1,a=!1;return r!==wt.am_noammo&&(o=Sr(e,r,n?1:2)),e.weaponOwned[t]||(a=!0,e.weaponOwned[t]=!0,e.pendingWeapon=t),a||o}function cc(e,t){return e.health>=100?!1:(e.health+=t,e.health>100&&(e.health=100),e.mo&&(e.mo.health=e.health),!0)}function lc(e,t){let n=k8[t];return e.armorPoints>=n?!1:(e.armorType=t,e.armorPoints=n,!0)}function xa(e,t){e.cards[t]||(e.bonusCount=t3,e.cards[t]=!0)}var R8=1050,I8=2100,O8=4200,D8=2100;function eo(e,t){switch(t){case 0:return e.powers[t]=R8,!0;case 2:return e.powers[t]=I8,e.mo&&(e.mo.flags|=q.MF_SHADOW),!0;case 5:return e.powers[t]=O8,!0;case 3:return e.powers[t]=D8,!0;case 1:return cc(e,100),e.powers[t]=1,!0;default:return e.powers[t]?!1:(e.powers[t]=1,!0)}}var t3=6;function n3(e,t){let n=e.z-t.z;if(n>t.height||n<-8*65536)return;let r=t.player;if(!r||t.health<=0)return;let o=ir[e.sprite];switch(o){case"ARM1":if(!lc(r,1))return;break;case"ARM2":if(!lc(r,2))return;break;case"BON1":r.health++,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"BON2":r.armorPoints++,r.armorPoints>200&&(r.armorPoints=200),r.armorType||(r.armorType=1);break;case"SOUL":r.health+=100,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"MEGA":r.health=200,r.mo&&(r.mo.health=r.health),lc(r,2);break;case"BKEY":xa(r,0);break;case"YKEY":xa(r,1);break;case"RKEY":xa(r,2);break;case"BSKU":xa(r,3);break;case"YSKU":xa(r,4);break;case"RSKU":xa(r,5);break;case"STIM":if(!cc(r,10))return;break;case"MEDI":if(!cc(r,25))return;break;case"PINV":if(!eo(r,0))return;break;case"PSTR":if(!eo(r,1))return;r.readyWeapon!==ae.wp_fist&&(r.pendingWeapon=ae.wp_fist);break;case"PINS":if(!eo(r,2))return;break;case"SUIT":if(!eo(r,3))return;break;case"PMAP":if(!eo(r,4))return;break;case"PVIS":if(!eo(r,5))return;break;case"CLIP":if(!Sr(r,wt.am_clip,e.flags&q.MF_DROPPED?0:1))return;break;case"AMMO":if(!Sr(r,wt.am_clip,5))return;break;case"ROCK":if(!Sr(r,wt.am_misl,1))return;break;case"BROK":if(!Sr(r,wt.am_misl,5))return;break;case"CELL":if(!Sr(r,wt.am_cell,1))return;break;case"CELP":if(!Sr(r,wt.am_cell,5))return;break;case"SHEL":if(!Sr(r,wt.am_shell,1))return;break;case"SBOX":if(!Sr(r,wt.am_shell,5))return;break;case"BPAK":{if(!r.backpack){for(let s=0;s<oo.length;s++)r.maxAmmo[s]=oo[s]*2;r.backpack=!0}for(let s=0;s<oo.length;s++)Sr(r,s,1);break}case"BFUG":if(!To(r,ae.wp_bfg,!1))return;break;case"MGUN":if(!To(r,ae.wp_chaingun,(e.flags&q.MF_DROPPED)!==0))return;break;case"CSAW":if(!To(r,ae.wp_chainsaw,!1))return;break;case"LAUN":if(!To(r,ae.wp_missile,!1))return;break;case"PLAS":if(!To(r,ae.wp_plasma,!1))return;break;case"SHOT":if(!To(r,ae.wp_shotgun,(e.flags&q.MF_DROPPED)!==0))return;break;case"SGN2":if(!To(r,ae.wp_supershotgun,(e.flags&q.MF_DROPPED)!==0))return;break;default:return}e.flags&q.MF_COUNTITEM&&r.itemCount++,Mr(e),r.bonusCount+=t3;let a=N8[o];a&&(r.message=a);let i=["BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2"].includes(o)?"sfx_wpnup":["SOUL","MEGA","PINV","PSTR","PINS","SUIT","PMAP","PVIS"].includes(o)?"sfx_getpow":"sfx_itemup";z(null,i)}function uc(e,t){if(t.flags&=~(q.MF_SHOOTABLE|q.MF_FLOAT|q.MF_SKULLFLY),t.type!==oe.MT_SKULL&&(t.flags&=~q.MF_NOGRAVITY),t.flags|=q.MF_CORPSE|q.MF_DROPOFF,t.height>>=2,t.flags&q.MF_COUNTKILL)if(e&&e.player)e.player.killCount++;else{let a=Vs.player();a&&a.killCount++}t.player&&(t.flags&=~q.MF_SOLID,t.player.state=Ot,om(t.player));let n=De[t.type];t.health<-n.spawnHealth&&n.xdeathState?lt(t,n.xdeathState):lt(t,n.deathState),t.tics-=ye()&3,t.tics<1&&(t.tics=1);let r;switch(t.type){case oe.MT_WOLFSS:case oe.MT_POSSESSED:r=oe.MT_CLIP;break;case oe.MT_SHOTGUY:r=oe.MT_SHOTGUN;break;case oe.MT_CHAINGUY:r=oe.MT_CHAINGUN;break;default:return}let o=nn(t.x,t.y,Kr,r);o.flags|=q.MF_DROPPED}var Vs={skill:()=>2,player:()=>null};function r3(e){Vs=e}function vi(e,t,n,r){if(!(e.flags&q.MF_SHOOTABLE)||e.health<=0)return;e.flags&q.MF_SKULLFLY&&(e.momx=e.momy=e.momz=0);let o=e.player;if(o&&Vs.skill()===0&&(r>>=1),t&&!(e.flags&q.MF_NOCLIP)&&(!n||!n.player||n.player.readyWeapon!==ae.wp_chainsaw)){let a=$t(t.x,t.y,e.x,e.y),i=r*8192*100/De[e.type].mass|0;r<40&&r>e.health&&e.z-t.z>64*65536&&ye()&1&&(a=a+Sn>>>0,i*=4);let s=a>>>19&8191;e.momx=e.momx+_e(i,gt[s])|0,e.momy=e.momy+_e(i,mt[s])|0}if(o){if(e.sector&&e.sector.special===11&&r>=e.health&&(r=e.health-1),r<1e3&&(o.cheatGod||o.powers[0]))return;if(o.armorType){let a=o.armorType===1?Math.floor(r/3):Math.floor(r/2);o.armorPoints<=a&&(a=o.armorPoints,o.armorType=0),o.armorPoints-=a,r-=a}o.health-=r,o.health<0&&(o.health=0),o.attacker=n,o.damageCount+=r,o.damageCount>100&&(o.damageCount=100)}if(e.health-=r,e.health<=0){uc(n,e);return}ye()<De[e.type].painChance&&!(e.flags&q.MF_SKULLFLY)&&(e.flags|=q.MF_JUSTHIT,lt(e,De[e.type].painState)),e.reactionTime=0,(!e.threshold||e.type===oe.MT_VILE)&&n&&n!==e&&n.type!==oe.MT_VILE&&(e.target=n,e.threshold=C8,e.state===De[e.type].spawnState&&De[e.type].seeState!==it.S_NULL&&lt(e,De[e.type].seeState))}var o3={A_Look:Bf,A_Chase:ra,A_FaceTarget:kt,A_PosAttack:Vf,A_SPosAttack:Zf,A_CPosAttack:o2,A_CPosRefire:a2,A_SpidRefire:i2,A_BspiAttack:s2,A_TroopAttack:zf,A_SargAttack:Kf,A_HeadAttack:Yf,A_BruisAttack:qf,A_CyberAttack:jf,A_SkullAttack:y0,A_SkelMissile:Xf,A_SkelWhoosh:Qf,A_SkelFist:Jf,A_Tracer:$f,A_FatRaise:e2,A_FatAttack1:t2,A_FatAttack2:n2,A_FatAttack3:r2,A_VileStart:h2,A_VileTarget:b2,A_VileAttack:v2,A_VileChase:x2,A_StartFire:S2,A_Fire:ei,A_FireCrackle:g2,A_PainAttack:y2,A_PainDie:P2,A_Explode:l2,A_Fall:bs,A_Scream:N2,A_XScream:R2,A_Pain:I2,A_PlayerScream:c2,A_BossDeath:m2,A_KeenDie:p2,A_Metal:u2,A_BabyMetal:f2,A_Hoof:d2,A_BrainAwake:A2,A_BrainPain:T2,A_BrainScream:w2,A_BrainExplode:M2,A_BrainDie:E2,A_BrainSpit:L2,A_SpawnSound:C2,A_SpawnFly:k2},a3={A_WeaponReady:am,A_ReFire:J0,A_CheckReload:im,A_Lower:sm,A_Raise:lm,A_GunFlash:cm,A_Punch:um,A_Saw:pm,A_FirePistol:fm,A_FireShotgun:dm,A_FireShotgun2:xm,A_FireCGun:mm,A_FireMissile:hm,A_FirePlasma:Sm,A_FireBFG:gm,A_BFGsound:bm,A_OpenShotgun2:_m,A_LoadShotgun2:ym,A_CloseShotgun2:Pm,A_Light0:Am,A_Light1:Tm,A_Light2:wm},F8=Array.from({length:it.S_SARG_PAIN2-it.S_SARG_RUN1+1},(e,t)=>Tt[it.S_SARG_RUN1+t].tics),U8=De[oe.MT_BRUISERSHOT].speed,G8=De[oe.MT_HEADSHOT].speed,H8=De[oe.MT_TROOPSHOT].speed;function B8(e){for(let t=it.S_SARG_RUN1;t<=it.S_SARG_PAIN2;t++){let n=F8[t-it.S_SARG_RUN1];Tt[t].tics=e?n>>1:n}De[oe.MT_BRUISERSHOT].speed=e?20*65536:U8,De[oe.MT_HEADSHOT].speed=e?20*65536:G8,De[oe.MT_TROOPSHOT].speed=e?20*65536:H8}function W8(e){let t=e.nodes.length-1;return(n,r)=>{if(t<0)return 0;let o=t;for(;!(o&32768);){let a=e.nodes[o],i=a.dx|0,s=a.dy|0,l=a.x<<16|0,c=a.y<<16|0,u;if(i===0)u=n<=l?s>0?1:0:s<0?1:0;else if(s===0)u=r<=c?i<0?1:0:i>0?1:0;else{let d=n-l|0,p=r-c|0;((s^i^d^p)&2147483648)!==0?u=((s^d)&2147483648)!==0?1:0:u=_e(p,i)<_e(s,d)?0:1}o=a.children[u]}return o&32767}}function V8(e){return t=>{let n=e.subSectors[t];if(!n)return 0;let r=e.segs[n.firstSeg];if(!r)return 0;let o=e.lineDefs[r.lineDef];return o?e.sideDefs[o.sideNum[r.side]]?.sector??0:0}}function fc(e,t,n=Ar,r={}){n=Math.max(i0,Math.min(cn,n|0));let o=!!(r.fastMonsters||n===cn),a=!!(r.respawnMonsters||n===cn);B8(o);let i=null,s=null,l=_u(e,t),c=qm(l),u=bu(e),d=W8(l),p=V8(l),m=(h,f)=>c.sectors[p(d(h,f))];of(l,{sectorAt:m,subSectorAt:d}),Rs(new Set(u.keys()),l.sideDefs),F2({sectorAt:m,subSectorAt:d,tryMove:vo,slideMove:nd,explodeMissile:T0,ceilingLine:()=>ai,checkPosition:ii,skill:()=>n,respawnMonsters:()=>a,levelTime:mn}),K2(c,{sectorAt:m,useSpecialLine:(h,f,S)=>{Y0(h,f,S)},crossSpecialLine:(h,f,S)=>{$d(c.lines[h],f,S)},touchSpecialThing:n3,levelTime:mn}),ad({changeSector:ed,textureHeight:h=>u.get(h)}),id(c),ld(mn),vd(c),_d(mn),Td(c),wd(mn),Af(c),md(c),$m(c,{teleportMove:X2,spawnMobj:nn,sectorOfSubSector:h=>c.sectors[p(h)]}),zd({exitLevel:h=>{s=h?"secret":"normal"},teleport:Qm,damageMobj:vi}),Ff({players:()=>[i,null,null,null],tryMove:vo,takeSpecHits:Y2,useSpecialLine:(h,f,S)=>Y0(h,c.lines[f],S),aimLineAttack:Ms,lineAttack:O0,damageMobj:vi,spawnMissile:W2,spawnMobj:nn,spawnPuff:oa,radiusAttack:Q2,setThingPosition:Tr,unsetThingPosition:fo,gameTic:mn,lines:()=>c.lines,commercial:()=>e.checkNumForName("MAP01")>=0,skill:()=>n,fastMonsters:()=>o,floatOk:()=>ys,tmFloorZ:()=>Wn,checkPosition:ii,blockMapOrigin:()=>({x:l.blockMap.originX<<16,y:l.blockMap.originY<<16}),blockThingsIterator:jn,painShootSkull:(h,f)=>_2(h,f,()=>{let S=0;for(let g of c.sectors)for(let b=g.thingList;b;b=b.snext)b.type===oe.MT_SKULL&&S++;return S}),bossDeath:h=>{let f=l.name.toUpperCase(),S=/^MAP(\d{2})$/.exec(f),g=/^E(\d)M(\d)$/.exec(f);if(S){if(Number(S[1])!==7||h.type!==oe.MT_FATSO&&h.type!==oe.MT_BABY)return}else if(g){let b=Number(g[1]),P=Number(g[2]);if(b===1){if(P!==8||h.type!==oe.MT_BRUISER)return}else if(b===2){if(P!==8||h.type!==oe.MT_CYBORG)return}else if(b===3){if(P!==8||h.type!==oe.MT_SPIDER)return}else if(b===4)if(P===6){if(h.type!==oe.MT_CYBORG)return}else if(P===8){if(h.type!==oe.MT_SPIDER)return}else return;else if(P!==8)return}else return;if(!(!i||i.health<=0)){for(let b of c.sectors)for(let P=b.thingList;P;P=P.snext)if(P!==h&&P.type===h.type&&P.health>0)return;if(S){if(h.type===oe.MT_FATSO){tt({tag:666},1);return}if(h.type===oe.MT_BABY){tt({tag:667},5);return}}else if(g){let b=Number(g[1]),P=Number(g[2]);if(b===1){tt({tag:666},1);return}if(b===4){if(P===6){ft({tag:666},6);return}if(P===8){tt({tag:666},1);return}}}s="normal"}},keenDie:h=>{for(let f of c.sectors)for(let S=f.thingList;S;S=S.snext)if(S!==h&&S.type===h.type&&S.health>0)return;ft({tag:666},3)}}),j2({damageMobj:vi,shootSpecialLine:Xd}),r3({skill:()=>n,player:()=>i});let v=pu(e);Fm({gameMode:()=>v}),V2({aimLineAttack:Ms,lineTarget:()=>aa}),em({aimLineAttack:Ms,lineAttack:O0,lineTarget:()=>aa,lastShootTarget:()=>ws,traceLineTarget:q2,spawnPlayerMissile:Z2,spawnMobj:nn,damageMobj:vi,noiseAlert:Hf,weaponAvailable:h=>Sa(e,h)}),km(mn),vf({...o3,A_BFGSpray:vm}),Lm(a3);let _=yl.filter(h=>!(h in o3)&&!(h in a3)&&h!=="A_BFGSpray");return _.length&&console.warn(`${_.length} action(s) unimplemented: ${_.join(", ")}`),Q1(),Ld(c),{map:l,sim:c,skill:n,fastMonsters:o,respawnMonsters:a,subSectorAt:d,sectorAt:m,exitRequested:()=>s,setPlayer:h=>{i=h}}}function i3(e,t,n=Ar,r,o={}){let a=r!==void 0&&"health"in r,i=a?r:void 0,s=a?o:r??o;n=Math.max(i0,Math.min(cn,n|0));let l=!!s.noMonsters,c=fc(e,t,n,s),{map:u,sim:d,fastMonsters:p,respawnMonsters:m,subSectorAt:v,sectorAt:_,exitRequested:h}=c;Jm(),q1();let f=e.lumpNum(e.getNumForName(t)+1),S=new DataView(f.buffer,f.byteOffset,f.byteLength),g=8,b=16,P=n===0?1:n===4?4:1<<n-1,N=null,E=0,M=0;for(let W=0;W+10<=f.length;W+=10){let Q=S.getInt16(W,!0),he=S.getInt16(W+2,!0),ne=S.getInt16(W+4,!0),K=S.getInt16(W+6,!0),k=S.getInt16(W+8,!0);if(K===1){N=nn(Q<<16,he<<16,Kr,oe.MT_PLAYER),N.angle=uo*(ne/45|0)>>>0;continue}if(K<=4||k&b||!(k&P))continue;let I=_l.get(K);if(I===void 0)continue;let A=De[I];if(l&&(I===oe.MT_SKULL||A.flags&q.MF_COUNTKILL))continue;let Y=A.flags&q.MF_SPAWNCEILING?qa:Kr,ge=nn(Q<<16,he<<16,Y,I);ge.spawnPoint={x:Q,y:he,angle:ne,type:K,options:k},ge.tics>0&&(ge.tics=1+ye()%ge.tics),A.flags&q.MF_COUNTKILL&&E++,A.flags&q.MF_COUNTITEM&&M++,ge.angle=uo*(ne/45|0)>>>0,k&g&&(ge.flags|=q.MF_AMBUSH)}if(!N)throw new Error(`${t}: no player 1 start`);let w=N,C={mo:w,message:"",viewZ:0,viewHeight:ur,deltaViewHeight:0,bob:0,health:100,state:ga,armorPoints:0,armorType:0,ammo:[50,0,0,0],maxAmmo:[...oo],weaponOwned:Array.from({length:9},(W,Q)=>Q===ae.wp_fist||Q===ae.wp_pistol),readyWeapon:ae.wp_pistol,pendingWeapon:yn,cards:[!1,!1,!1,!1,!1,!1],powers:[0,0,0,0,0,0],attacker:null,damageCount:0,bonusCount:0,killCount:0,itemCount:0,secretCount:0,attackDown:!1,backpack:!1,cheatGod:!1,cheatNoClip:!1,psprites:Jd(),extraLight:0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:0,useDown:!1,pitch:0,autoAim:!0};c.setPlayer(C),w.player=C,C.viewZ=w.z+C.viewHeight|0,i&&i.state!==Ot&&i.health>0&&(C.health=i.health,C.armorPoints=i.armorPoints,C.armorType=i.armorType,C.ammo=[...i.ammo],C.maxAmmo=[...i.maxAmmo],C.weaponOwned=[...i.weaponOwned],C.readyWeapon=i.readyWeapon,C.backpack=i.backpack,C.cheatGod=i.cheatGod,C.cheatNoClip=i.cheatNoClip,w.health=i.health,C.cheatNoClip&&(w.flags|=q.MF_NOCLIP)),Mm(C);let L=Hd();return Kd(d.lines,u.sideDefs),{map:u,sim:d,player:C,skill:n,fastMonsters:p,respawnMonsters:m,subSectorAt:v,sectorAt:_,exitRequested:h,totalKills:E,totalItems:M,totalSecret:L}}var tr=6,_a=23,mc="WEBGPU_DOOM_SAVE",xi=1,s3="webgpu-doom:save:",pc=e=>`${s3}slot:${e}`,l3=e=>`${s3}meta:${e}`;function c3(){try{if(typeof globalThis.localStorage<"u")return globalThis.localStorage}catch{}return Z8()}function Z8(){let e=new Map;return{getItem:t=>e.get(t)??null,setItem:(t,n)=>{e.set(t,n)},removeItem:t=>{e.delete(t)}}}function dc(e){let t="";for(let n of e.toUpperCase()){let r=n.charCodeAt(0);if((r===32||r>=33&&r<=95)&&(t+=n,t.length>=_a))break}return t}function u3(e,t,n){let{map:r,sim:o,player:a}=e,i=qo().filter(f=>!f.removed&&f.save),s=new Map,l=0;for(let f of i)f.save.kind==="mobj"&&s.set(f.save.data,l++);let c=f=>f?s.get(f)??-1:-1,u=o.sectors.map(f=>({floorHeight:f.floorHeight,ceilingHeight:f.ceilingHeight,floorPic:f.floorPic,ceilingPic:f.ceilingPic,lightLevel:f.lightLevel,special:f.special,tag:f.tag,soundTargetId:c(f.soundTarget),soundTraversed:f.soundTraversed})),d=o.lines.map(f=>({flags:f.flags,special:f.special,tag:f.tag,seen:f.seen})),p=r.sideDefs.map(f=>({textureOffset:f.textureOffset,rowOffset:f.rowOffset,topTexture:f.topTexture,bottomTexture:f.bottomTexture,midTexture:f.midTexture})),m=[];for(let f of i){let{kind:S,data:g}=f.save;switch(S){case"mobj":{let b=g;m.push({kind:"mobj",id:s.get(b),x:b.x,y:b.y,z:b.z,angle:b.angle>>>0,momx:b.momx,momy:b.momy,momz:b.momz,radius:b.radius,height:b.height,floorZ:b.floorZ,ceilingZ:b.ceilingZ,type:b.type,state:b.state,tics:b.tics,sprite:b.sprite,frame:b.frame,flags:b.flags,health:b.health,targetId:c(b.target),tracerId:c(b.tracer),lastLook:b.lastLook,reactionTime:b.reactionTime,threshold:b.threshold,moveDir:b.moveDir,moveCount:b.moveCount,spawnPoint:b.spawnPoint?{...b.spawnPoint}:void 0});break}case"door":{let b=g;m.push({kind:"door",sector:b.sector.index,type:b.type,topHeight:b.topHeight,speed:b.speed,direction:b.direction,topWait:b.topWait,topCountdown:b.topCountdown});break}case"plat":{let b=g;m.push({kind:"plat",sector:b.sector.index,speed:b.speed,low:b.low,high:b.high,wait:b.wait,count:b.count,status:b.status,oldStatus:b.oldStatus,crush:b.crush,tag:b.tag,type:b.type});break}case"floor":{let b=g;m.push({kind:"floor",sector:b.sector.index,type:b.type,crush:b.crush,direction:b.direction,newSpecial:b.newSpecial,texture:b.texture,floorDestHeight:b.floorDestHeight,speed:b.speed});break}case"ceiling":{let b=g;m.push({kind:"ceiling",sector:b.sector.index,type:b.type,bottomHeight:b.bottomHeight,topHeight:b.topHeight,speed:b.speed,crush:b.crush,direction:b.direction,tag:b.tag,oldDirection:b.oldDirection});break}case"lightFlash":{let b=g;m.push({kind:"lightFlash",sector:b.sector.index,count:b.count,maxLight:b.maxLight,minLight:b.minLight,maxTime:b.maxTime,minTime:b.minTime});break}case"strobe":{let b=g;m.push({kind:"strobe",sector:b.sector.index,count:b.count,minLight:b.minLight,maxLight:b.maxLight,darkTime:b.darkTime,brightTime:b.brightTime});break}case"glow":{let b=g;m.push({kind:"glow",sector:b.sector.index,minLight:b.minLight,maxLight:b.maxLight,direction:b.direction});break}case"fireFlicker":{let b=g;m.push({kind:"fireFlicker",sector:b.sector.index,count:b.count,maxLight:b.maxLight,minLight:b.minLight});break}}}let{rndIndex:v,prndIndex:_}=$1(),h={moId:c(a.mo),viewZ:a.viewZ,viewHeight:a.viewHeight,deltaViewHeight:a.deltaViewHeight,bob:a.bob,health:a.health,state:a.state,armorPoints:a.armorPoints,armorType:a.armorType,ammo:[...a.ammo],maxAmmo:[...a.maxAmmo],weaponOwned:[...a.weaponOwned],readyWeapon:a.readyWeapon,pendingWeapon:a.pendingWeapon,cards:[...a.cards],powers:[...a.powers],attackerId:c(a.attacker),damageCount:a.damageCount,bonusCount:a.bonusCount,killCount:a.killCount,itemCount:a.itemCount,secretCount:a.secretCount,attackDown:a.attackDown,useDown:a.useDown,backpack:a.backpack,cheatGod:a.cheatGod,cheatNoClip:a.cheatNoClip,psprites:a.psprites.map(f=>({state:f.state,tics:f.tics,sx:f.sx,sy:f.sy})),extraLight:a.extraLight,refire:a.refire};return{magic:mc,version:xi,description:dc(n),savedAt:Date.now(),mapName:r.name,skill:t,levelTime:mn(),rndIndex:v,prndIndex:_,totalKills:e.totalKills,totalItems:e.totalItems,totalSecret:e.totalSecret,sectors:u,lines:d,sideDefs:p,thinkers:m,buttons:Vd(),player:h}}var gr=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),X=e=>typeof e=="number"&&Number.isInteger(e),er=e=>typeof e=="boolean",An=e=>typeof e=="string",z8=new Set(["topTexture","midTexture","bottomTexture"]);function K8(e,t){if(!gr(e)||e.magic!==mc||e.version!==xi||!An(e.description)||!An(e.mapName)||!/^E\dM\d$/.test(e.mapName)||t.checkNumForName(e.mapName)<0||!X(e.skill)||e.skill<0||e.skill>4||!X(e.levelTime)||e.levelTime<0||!X(e.rndIndex)||!X(e.prndIndex)||!X(e.totalKills)||!X(e.totalItems)||!X(e.totalSecret)||!Array.isArray(e.sectors)||!Array.isArray(e.lines)||!Array.isArray(e.sideDefs)||!Array.isArray(e.thinkers)||!Array.isArray(e.buttons)||!gr(e.player))return null;let n=e.sectors.length,r=e.sideDefs.length;for(let i of e.sectors)if(!gr(i)||!X(i.floorHeight)||!X(i.ceilingHeight)||!An(i.floorPic)||!An(i.ceilingPic)||!X(i.lightLevel)||!X(i.special)||!X(i.tag)||!X(i.soundTargetId)||!X(i.soundTraversed))return null;for(let i of e.lines)if(!gr(i)||!X(i.flags)||!X(i.special)||!X(i.tag)||!er(i.seen))return null;for(let i of e.sideDefs)if(!gr(i)||!X(i.textureOffset)||!X(i.rowOffset)||!An(i.topTexture)||!An(i.bottomTexture)||!An(i.midTexture))return null;let o=new Set;for(let i of e.thinkers){if(!gr(i)||!An(i.kind))return null;switch(i.kind){case"mobj":if(!X(i.id)||i.id<0||o.has(i.id)||!X(i.x)||!X(i.y)||!X(i.z)||!X(i.angle)||!X(i.momx)||!X(i.momy)||!X(i.momz)||!X(i.radius)||!X(i.height)||!X(i.floorZ)||!X(i.ceilingZ)||!X(i.type)||i.type<0||i.type>=De.length||!X(i.state)||i.state<0||i.state>=Tt.length||!X(i.tics)||!X(i.sprite)||!X(i.frame)||!X(i.flags)||!X(i.health)||!X(i.targetId)||!X(i.tracerId)||!X(i.lastLook)||!X(i.reactionTime)||!X(i.threshold)||!X(i.moveDir)||!X(i.moveCount))return null;o.add(i.id);break;case"door":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.type)||!X(i.topHeight)||!X(i.speed)||!X(i.direction)||!X(i.topWait)||!X(i.topCountdown))return null;break;case"plat":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.speed)||!X(i.low)||!X(i.high)||!X(i.wait)||!X(i.count)||!X(i.status)||!X(i.oldStatus)||!er(i.crush)||!X(i.tag)||!X(i.type))return null;break;case"floor":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.type)||!er(i.crush)||!X(i.direction)||!X(i.newSpecial)||!An(i.texture)||!X(i.floorDestHeight)||!X(i.speed))return null;break;case"ceiling":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.type)||!X(i.bottomHeight)||!X(i.topHeight)||!X(i.speed)||!er(i.crush)||!X(i.direction)||!X(i.tag)||!X(i.oldDirection))return null;break;case"lightFlash":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.count)||!X(i.maxLight)||!X(i.minLight)||!X(i.maxTime)||!X(i.minTime))return null;break;case"strobe":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.count)||!X(i.minLight)||!X(i.maxLight)||!X(i.darkTime)||!X(i.brightTime))return null;break;case"glow":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.minLight)||!X(i.maxLight)||!X(i.direction))return null;break;case"fireFlicker":if(!X(i.sector)||i.sector<0||i.sector>=n||!X(i.count)||!X(i.maxLight)||!X(i.minLight))return null;break;default:return null}}for(let i of e.buttons)if(!gr(i)||!X(i.sideIndex)||i.sideIndex<0||i.sideIndex>=r||!An(i.slot)||!z8.has(i.slot)||!An(i.restore)||!X(i.timer)||!X(i.x)||!X(i.y))return null;let a=e.player;if(!X(a.moId)||!o.has(a.moId)||!X(a.viewZ)||!X(a.viewHeight)||!X(a.deltaViewHeight)||!X(a.bob)||!X(a.health)||!X(a.state)||!X(a.armorPoints)||!X(a.armorType)||!X(a.readyWeapon)||a.readyWeapon<0||a.readyWeapon>=9||!X(a.pendingWeapon)||a.pendingWeapon<-1||a.pendingWeapon>=9||!X(a.attackerId)||!X(a.damageCount)||!X(a.bonusCount)||!X(a.killCount)||!X(a.itemCount)||!X(a.secretCount)||!er(a.attackDown)||!er(a.useDown)||!er(a.backpack)||!er(a.cheatGod)||!er(a.cheatNoClip)||!X(a.extraLight)||!X(a.refire)||!Array.isArray(a.ammo)||a.ammo.length!==4||!a.ammo.every(X)||!Array.isArray(a.maxAmmo)||a.maxAmmo.length!==4||!a.maxAmmo.every(X)||!Array.isArray(a.weaponOwned)||a.weaponOwned.length!==9||!a.weaponOwned.every(er)||!Array.isArray(a.cards)||a.cards.length!==6||!a.cards.every(er)||!Array.isArray(a.powers)||a.powers.length!==6||!a.powers.every(X)||!Array.isArray(a.psprites)||a.psprites.length!==2)return null;for(let i of a.psprites)if(!gr(i)||!X(i.state)||i.state<0||i.state>=Tt.length||!X(i.tics)||!X(i.sx)||!X(i.sy))return null;return e}function f3(e,t){let n=e.getNumForName(t.mapName),r=e.lumpNum(n+8).length/26|0,o=e.lumpNum(n+2).length/14|0,a=e.lumpNum(n+3).length/30|0;if(t.sectors.length!==r||t.lines.length!==o||t.sideDefs.length!==a)throw new Error(`Save geometry mismatch for ${t.mapName}`);let i=fc(e,t.mapName,t.skill),{map:s,sim:l,subSectorAt:c,sectorAt:u,exitRequested:d}=i;for(let f=0;f<l.sectors.length;f++){let S=t.sectors[f],g=l.sectors[f];g.floorHeight=S.floorHeight|0,g.ceilingHeight=S.ceilingHeight|0,g.floorPic=S.floorPic,g.ceilingPic=S.ceilingPic,g.lightLevel=S.lightLevel|0,g.special=S.special|0,g.tag=S.tag|0,g.soundTraversed=S.soundTraversed|0,g.soundTarget=null,g.specialData=null;let b=s.sectors[f];b.floorHeight=g.floorHeight>>16,b.ceilingHeight=g.ceilingHeight>>16,b.floorPic=g.floorPic,b.ceilingPic=g.ceilingPic,b.lightLevel=g.lightLevel,b.special=g.special,b.tag=g.tag}for(let f=0;f<l.lines.length;f++){let S=t.lines[f],g=l.lines[f];g.flags=S.flags|0,g.special=S.special|0,g.tag=S.tag|0,g.seen=S.seen}for(let f=0;f<s.sideDefs.length;f++){let S=t.sideDefs[f],g=s.sideDefs[f];g.textureOffset=S.textureOffset|0,g.rowOffset=S.rowOffset|0,g.topTexture=S.topTexture,g.bottomTexture=S.bottomTexture,g.midTexture=S.midTexture}let p=new Map,m=[];for(let f of t.thinkers)switch(f.kind){case"mobj":{let S={x:f.x|0,y:f.y|0,z:f.z|0,angle:f.angle>>>0,momx:f.momx|0,momy:f.momy|0,momz:f.momz|0,radius:f.radius|0,height:f.height|0,floorZ:f.floorZ|0,ceilingZ:f.ceilingZ|0,type:f.type|0,state:f.state|0,tics:f.tics|0,sprite:f.sprite|0,frame:f.frame|0,flags:f.flags|0,health:f.health|0,subSector:0,player:null,removed:!1,target:null,tracer:null,lastLook:f.lastLook|0,reactionTime:f.reactionTime|0,threshold:f.threshold|0,moveDir:f.moveDir|0,moveCount:f.moveCount|0,spawnPoint:f.spawnPoint??{x:f.x>>16|0,y:f.y>>16|0,angle:0,type:0,options:0},bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1};Tr(S),U2(S),p.set(f.id,S),m.push(f);break}case"door":hd(l.sectors[f.sector],{type:f.type,topHeight:f.topHeight|0,speed:f.speed|0,direction:f.direction|0,topWait:f.topWait|0,topCountdown:f.topCountdown|0});break;case"plat":Pd(l.sectors[f.sector],{speed:f.speed|0,low:f.low|0,high:f.high|0,wait:f.wait|0,count:f.count|0,status:f.status,oldStatus:f.oldStatus,crush:f.crush,tag:f.tag|0,type:f.type});break;case"floor":ud(l.sectors[f.sector],{type:f.type,crush:f.crush,direction:f.direction|0,newSpecial:f.newSpecial|0,texture:f.texture,floorDestHeight:f.floorDestHeight|0,speed:f.speed|0});break;case"ceiling":Ed(l.sectors[f.sector],{type:f.type,bottomHeight:f.bottomHeight|0,topHeight:f.topHeight|0,speed:f.speed|0,crush:f.crush,direction:f.direction|0,tag:f.tag|0,oldDirection:f.oldDirection|0});break;case"lightFlash":Dd(l.sectors[f.sector],{count:f.count|0,maxLight:f.maxLight|0,minLight:f.minLight|0,maxTime:f.maxTime|0,minTime:f.minTime|0});break;case"strobe":Fd(l.sectors[f.sector],{count:f.count|0,minLight:f.minLight|0,maxLight:f.maxLight|0,darkTime:f.darkTime|0,brightTime:f.brightTime|0});break;case"glow":Ud(l.sectors[f.sector],{minLight:f.minLight|0,maxLight:f.maxLight|0,direction:f.direction|0});break;case"fireFlicker":Gd(l.sectors[f.sector],{count:f.count|0,maxLight:f.maxLight|0,minLight:f.minLight|0});break}for(let f of m){let S=p.get(f.id);S.target=f.targetId>=0?p.get(f.targetId)??null:null,S.tracer=f.tracerId>=0?p.get(f.tracerId)??null:null}for(let f=0;f<l.sectors.length;f++){let S=t.sectors[f].soundTargetId;l.sectors[f].soundTarget=S>=0?p.get(S)??null:null}let v=t.player,_=p.get(v.moId);if(!_)throw new Error("Save missing player mobj");let h={mo:_,message:"",viewZ:v.viewZ|0,viewHeight:v.viewHeight|0,deltaViewHeight:v.deltaViewHeight|0,bob:v.bob|0,health:v.health|0,state:v.state|0,armorPoints:v.armorPoints|0,armorType:v.armorType|0,ammo:[...v.ammo],maxAmmo:[...v.maxAmmo],weaponOwned:[...v.weaponOwned],readyWeapon:v.readyWeapon|0,pendingWeapon:v.pendingWeapon|0,cards:[...v.cards],powers:[...v.powers],attacker:v.attackerId>=0?p.get(v.attackerId)??null:null,damageCount:v.damageCount|0,bonusCount:v.bonusCount|0,killCount:v.killCount|0,itemCount:v.itemCount|0,secretCount:v.secretCount|0,attackDown:v.attackDown,useDown:v.useDown,backpack:v.backpack,cheatGod:v.cheatGod,cheatNoClip:v.cheatNoClip,psprites:v.psprites.map(f=>({state:f.state|0,tics:f.tics|0,sx:f.sx|0,sy:f.sy|0})),extraLight:v.extraLight|0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:v.refire|0,pitch:0,autoAim:!0};return _.player=h,i.setPlayer(h),e3(t.levelTime),X1(t.rndIndex,t.prndIndex),{level:{map:s,sim:l,player:h,skill:i.skill,fastMonsters:i.fastMonsters,respawnMonsters:i.respawnMonsters,subSectorAt:c,sectorAt:u,exitRequested:d,totalKills:t.totalKills,totalItems:t.totalItems,totalSecret:t.totalSecret},skill:t.skill,buttons:t.buttons.map(f=>({...f}))}}function d3(e){let t=[];for(let n=0;n<tr;n++)t.push(Y8(e,n));return t}function Y8(e,t){if(!Number.isInteger(t)||t<0||t>=tr)return null;try{let n=e.getItem(pc(t));if(!n)return null;let r=e.getItem(l3(t));if(r){let a=JSON.parse(r);if(gr(a)&&a.v===xi&&An(a.description)&&An(a.mapName)&&X(a.skill)&&typeof a.savedAt=="number")return{slot:t,description:dc(a.description),mapName:a.mapName,skill:a.skill,savedAt:a.savedAt}}let o=JSON.parse(n);if(gr(o)&&o.magic===mc&&o.version===xi&&An(o.description)&&An(o.mapName)&&X(o.skill))return{slot:t,description:dc(o.description),mapName:o.mapName,skill:o.skill,savedAt:typeof o.savedAt=="number"?o.savedAt:0}}catch{}return null}function m3(e,t,n){if(!Number.isInteger(t)||t<0||t>=tr)return!1;try{let r=JSON.stringify(n),o=JSON.stringify({v:xi,description:n.description,mapName:n.mapName,skill:n.skill,savedAt:n.savedAt});return e.setItem(pc(t),r),e.setItem(l3(t),o),!0}catch{return!1}}function p3(e,t,n){if(!Number.isInteger(t)||t<0||t>=tr)return null;try{let r=e.getItem(pc(t));return r?K8(JSON.parse(r),n):null}catch{return null}}var j8=.12,q8=3.5,X8=.75,h3=500;function S3(e,t,n,r=j8){let o=Math.max(1,n),a=Math.hypot(e,t);if(!Number.isFinite(a)||a<=0)return{forward:0,strafe:0,knobX:0,knobY:0,magnitude:0};let i=Math.min(a,o),s=e/a,l=t/a,c=s*i,u=l*i,d=i/o;if(d<=r)return{forward:0,strafe:0,knobX:c,knobY:u,magnitude:0};let p=(d-r)/(1-r),m=.35*p*p+.65*p;return{forward:-l*m||0,strafe:s*m||0,knobX:c||0,knobY:u||0,magnitude:m}}var ya=(e,t,n)=>e<t?t:e>n?n:e,Zs=class{stickForward=0;stickStrafe=0;lookTurnAccum=0;lookPitchAccum=0;fireHeld=!1;useHeld=!1;pendingFire=!1;pendingUse=!1;runToggle=!1;get forward(){return this.stickForward}get strafe(){return this.stickStrafe}get isFiring(){return this.fireHeld}get isUsing(){return this.useHeld}get runToggled(){return this.runToggle}isRunning(t){return this.runToggle!==t}toggleRun(){this.runToggle=!this.runToggle}setRunToggle(t){this.runToggle=!!t}setStick(t,n){this.stickForward=Number.isFinite(t)?ya(t,-1,1):0,this.stickStrafe=Number.isFinite(n)?ya(n,-1,1):0}releaseStick(){this.stickForward=0,this.stickStrafe=0}setFire(t){this.fireHeld=t,t&&(this.pendingFire=!0)}setUse(t){this.useHeld=t,t&&(this.pendingUse=!0)}addLookDelta(t,n,r,o,a){if(!Number.isFinite(t)||!Number.isFinite(n)||Math.abs(t)>h3||Math.abs(n)>h3)return;let i=Za(r)*q8;if(this.lookTurnAccum-=t*i,o){let s=a?1:-1;this.lookPitchAccum+=n*s*i*X8*Jl}}clearHeld(){this.stickForward=0,this.stickStrafe=0,this.lookTurnAccum=0,this.lookPitchAccum=0,this.fireHeld=!1,this.useHeld=!1,this.pendingFire=!1,this.pendingUse=!1}drainTic(t){let n=t.maxForward??Pn,r=this.isRunning(t.alwaysRun)?1:0,o=ya(Math.round(this.stickForward*Si[r]),-n,n)||0,a=ya(Math.round(this.stickStrafe*ba[r]),-n,n)||0,i=Math.round(this.lookTurnAccum)||0,s=ya(i,-32768,32767)||0;this.lookTurnAccum=i===s?this.lookTurnAccum-s:0;let l=t.verticalLook?this.lookPitchAccum:0;this.lookPitchAccum=0;let c=this.fireHeld||this.pendingFire,u=this.useHeld||this.pendingUse;return this.pendingFire=!1,this.pendingUse=!1,{forwardMove:o,sideMove:a,angleTurn:s,pitchDelta:l,fire:c,use:u}}},$8=[ae.wp_fist,ae.wp_chainsaw,ae.wp_pistol,ae.wp_shotgun,ae.wp_supershotgun,ae.wp_chaingun,ae.wp_missile,ae.wp_plasma,ae.wp_bfg];function Q8(e){return e===ae.wp_chainsaw?0:e===ae.wp_supershotgun?2:ya(e,0,6)}function g3(e){switch(e){case ae.wp_fist:return"1 FIST";case ae.wp_chainsaw:return"1 SAW";case ae.wp_pistol:return"2 PSTL";case ae.wp_shotgun:return"3 SHTG";case ae.wp_supershotgun:return"3 SSG";case ae.wp_chaingun:return"4 CHGN";case ae.wp_missile:return"5 RCKT";case ae.wp_plasma:return"6 PLSM";case ae.wp_bfg:return"7 BFG";default:return"WEAP"}}function b3(e,t,n,r){let o=[];for(let c of $8)r&&(c===ae.wp_plasma||c===ae.wp_bfg)||n(c)&&e.weaponOwned[c]&&Ao(e,c)&&o.push(c);if(o.length<=1)return null;let a=e.pendingWeapon!==yn?e.pendingWeapon:e.readyWeapon,i=o.indexOf(a),s=i>=0?(i+t+o.length)%o.length:t>0?0:o.length-1,l=o[s];return l===a?null:Q8(l)}function v3(e,t,n,r){let o=e.pendingWeapon!==yn?e.pendingWeapon:e.readyWeapon,a=[];for(let i=0;i<=6;i++){let s=i===0?[ae.wp_fist,ae.wp_chainsaw]:i===2&&r?[ae.wp_shotgun,ae.wp_supershotgun]:[i],l=!1,c=!1,u=!1;for(let d of s)n&&(d===ae.wp_plasma||d===ae.wp_bfg)||t(d)&&(e.weaponOwned[d]&&(l=!0,Ao(e,d)&&(c=!0)),o===d&&(u=!0));a.push({slot:i,keyLabel:String(i+1),owned:l,hasAmmo:c,active:u})}return a}function yi(e,t,n,r=!0){if(n.width<=0||n.height<=0)return[0,0];let o=ji(n.width,n.height,r),a=n.width*o.hudScaleX,i=n.height*o.hudScaleY,s=n.left+(n.width-a)*.5,l=n.top+(n.height-i)*.5,c=a>0?(e-s)/a*Bn:0,u=i>0?(t-l)/i*In:0;return[c,u]}function _i(e){let t="";for(let n of e.toUpperCase()){let r=n.charCodeAt(0);if((r===32||r>=33&&r<=95)&&(t+=n,t.length>=_a))break}return t.trim()}function hc(e,t){let n=_i(e||"DOOM")||"DOOM",r=Number.isInteger(t)?t+1:1;return _i(`${n} SLOT ${r}`)}var x3="http://www.w3.org/2000/svg";function J8(e,t="0 0 24 24"){let n=document.createElementNS(x3,"svg");n.setAttribute("viewBox",t),n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width","2"),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round"),n.setAttribute("aria-hidden","true"),n.classList.add("th-icon");for(let r of e){let o=document.createElementNS(x3,"path");o.setAttribute("d",r),n.appendChild(o)}return n}function xt(e,t,n,r,o){let a=e.createElement("button");if(a.type="button",a.className=t,a.setAttribute("aria-label",n),r&&r.length>0&&a.appendChild(J8(r)),o!==void 0){let i=e.createElement("span");i.className="th-btn-label",i.textContent=o,a.appendChild(i)}return a}function wo(e,t){try{e.setPointerCapture?.(t)}catch{}}function nr(e,t){try{e.hasPointerCapture?.(t)&&e.releasePointerCapture(t)}catch{}}var eS=["M4 7h16","M4 12h16","M4 17h16"],tS=["M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z","M9 4v14","M15 6v14"],nS=["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"],rS=["M12 2v4","M12 18v4","M2 12h4","M18 12h4","M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"],oS=["M5 4h10v16H5z","M12 12h.01","M19 8v8","M16 12h3"],aS=["M13 5l5 7-5 7","M6 5l5 7-5 7"],_3=["M15 6l-6 6 6 6"],y3=["M9 6l6 6-6 6"],iS=["M6 15l6-6 6 6"],sS=["M6 9l6 6 6-6"],P3=["M19 12H5","M12 19l-7-7 7-7"];function A3(e,t){let n=e.ownerDocument??document,r=e.parentElement??n.body;n.getElementById("touch-hud")?.remove();let o=n.createElement("div");o.id="touch-hud",o.className="touch-hud",o.hidden=!0,o.dataset.screen="title",o.dataset.handed="right",o.setAttribute("aria-label","Touch controls");let a=n.createElement("div");a.className="th-surface",a.dataset.role="surface",o.appendChild(a);let i=n.createElement("div");i.className="th-top-bar";let s=n.createElement("div");s.className="th-top-group";let l=xt(n,"th-pill th-util-btn","In-game menu",eS,"MENU");l.dataset.action="menu";let c=xt(n,"th-pill th-util-btn","Toggle automap",tS,"MAP");c.dataset.action="automap",s.append(l,c);let u=n.createElement("div");u.className="th-top-group";let d=xt(n,"th-pill th-util-btn","Controls settings",nS);d.dataset.action="settings",u.append(d),i.append(s,u),o.appendChild(i);let p=n.createElement("div");p.className="th-play-layer";let m=n.createElement("div");m.className="th-move-zone",m.dataset.role="move-zone";let v=xt(n,"th-pill th-run-btn","Toggle run",aS,"RUN");v.dataset.action="run",v.setAttribute("aria-pressed","false");let _=n.createElement("div");_.className="th-stick-base",_.dataset.role="stick-base",_.setAttribute("aria-hidden","true");let h=n.createElement("div");h.className="th-stick-ring";let f=n.createElement("div");f.className="th-stick-knob",f.dataset.role="stick-knob",_.append(h,f),m.append(v,_);let S=n.createElement("div");S.className="th-action-zone",S.dataset.role="look-zone";let g=n.createElement("div");g.className="th-weapon-cluster";let b=n.createElement("div");b.className="th-weapon-row";let P=xt(n,"th-mini-btn","Previous weapon",_3);P.dataset.action="weapon-prev";let N=xt(n,"th-mini-btn th-weapon-badge","Select weapon",null,"2 PSTL");N.dataset.action="weapon-drawer",N.setAttribute("aria-expanded","false");let E=xt(n,"th-mini-btn","Next weapon",y3);E.dataset.action="weapon-next",b.append(P,N,E);let M=n.createElement("div");M.className="th-weapon-drawer",M.dataset.role="weapon-drawer",M.hidden=!0;let w=[];for(let y=0;y<=6;y++){let ee=n.createElement("button");ee.type="button",ee.className="th-slot-btn",ee.dataset.weaponSlot=String(y),ee.textContent=String(y+1),ee.setAttribute("aria-label",`Weapon ${y+1}`),M.appendChild(ee),w.push(ee)}g.append(b,M);let C=n.createElement("div");C.className="th-combat-cluster";let L=xt(n,"th-action-btn th-use-btn","Use or open",oS,"USE");L.dataset.action="use";let W=xt(n,"th-action-btn th-fire-btn","Fire (drag to aim)",rS,"FIRE");W.dataset.action="fire",C.append(L,W),S.append(g,C),p.append(m,S),o.appendChild(p);let Q=n.createElement("div");Q.className="th-automap-dock";let he=xt(n,"th-pill th-am-btn","Zoom out",null,"\u2212");he.dataset.action="am-zoom-out";let ne=xt(n,"th-pill th-am-btn","Zoom in",null,"+");ne.dataset.action="am-zoom-in";let K=xt(n,"th-pill th-am-btn","Fit whole map",null,"FIT");K.dataset.action="am-fit";let k=xt(n,"th-pill th-am-btn","Toggle follow mode",null,"FOLLOW");k.dataset.action="am-follow";let I=xt(n,"th-pill th-am-btn","Toggle map grid",null,"GRID");I.dataset.action="am-grid";let A=xt(n,"th-pill th-am-btn","Mark spot",null,"MARK");A.dataset.action="am-mark";let Y=xt(n,"th-pill th-am-btn","Clear marks",null,"CLR");Y.dataset.action="am-clear",Q.append(he,ne,K,k,I,A,Y),o.appendChild(Q);let ge=n.createElement("div");ge.className="th-menu-bar";let be=n.createElement("div");be.className="th-menu-group";let Ee=xt(n,"th-pill th-nav-btn","Menu up",iS);Ee.dataset.menuKey="ArrowUp";let Z=xt(n,"th-pill th-nav-btn","Menu down",sS);Z.dataset.menuKey="ArrowDown";let te=xt(n,"th-pill th-nav-btn","Decrease / left",_3);te.dataset.menuKey="ArrowLeft";let Se=xt(n,"th-pill th-nav-btn","Increase / right",y3);Se.dataset.menuKey="ArrowRight",be.append(Ee,Z,te,Se);let D=n.createElement("div");D.className="th-menu-group";let ie=xt(n,"th-pill th-primary-pill","Select menu item",null,"SELECT");ie.dataset.menuKey="Enter";let ue=xt(n,"th-pill","Back",P3,"BACK");ue.dataset.menuKey="Escape",D.append(ie,ue),ge.append(be,D),o.appendChild(ge);let ke=n.createElement("div");ke.className="th-modal-yn";let Ie=xt(n,"th-pill th-yes-btn","Confirm Yes",null,"YES (Y)");Ie.dataset.menuKey="KeyY";let Ke=xt(n,"th-pill th-no-btn","Cancel No",null,"NO (N)");Ke.dataset.menuKey="KeyN",ke.append(Ie,Ke),o.appendChild(ke);let Me=n.createElement("div");Me.className="th-prompt-bar";let R=xt(n,"th-pill th-primary-pill th-prompt-main","Continue",null,"TAP TO START");R.dataset.action="prompt-main";let V=xt(n,"th-pill","Back",P3,"BACK");V.dataset.action="prompt-back",V.hidden=!0,Me.append(R,V),o.appendChild(Me);let j=n.createElement("form");j.className="th-save-bar";let Pe=n.createElement("label");Pe.className="th-save-label",Pe.htmlFor="th-save-input",Pe.textContent="Save slot name";let de=n.createElement("input");de.id="th-save-input",de.className="th-save-input",de.type="text",de.maxLength=23,de.autocomplete="off",de.autocapitalize="characters",de.spellcheck=!1,de.setAttribute("enterkeyhint","done");let Ce=n.createElement("div");Ce.className="th-save-actions";let qe=xt(n,"th-pill th-primary-pill","Save game",null,"SAVE");qe.type="submit",qe.dataset.action="save-confirm";let Te=xt(n,"th-pill","Cancel save",null,"CANCEL");Te.dataset.action="save-cancel",Ce.append(qe,Te),j.append(Pe,de,Ce),o.appendChild(j),r.appendChild(o);let H=!1,U="title",le=!0,Le=!0,Re=!1,Fe="",G=null,ce="",se=null,me="",Ae=null,Qe=0,Je=0,B=48,fe=new Map,Be=new Set,ot=new Map,Dt=new Map,Lt=new Map,jt=null,Ht=null,pt=y=>H?!!(y.pointerType==="touch"||y.pointerType==="mouse"&&t.isForcedOn()):!1,an=y=>{t.unlockAudio(),y.pointerType==="touch"&&t.notifyTouchActivity()},Ct=()=>{_.classList.remove("is-active"),_.style.left="",_.style.top="",_.style.transform="",f.style.transform="translate3d(0px, 0px, 0px)"},sn=()=>{Ae=null,t.touchInput.releaseStick(),Ct()},Cn=()=>{sn();for(let y of fe.keys())nr(W,y);fe.clear(),W.classList.remove("is-pressed"),t.touchInput.setFire(!1);for(let y of Be)nr(L,y);Be.clear(),L.classList.remove("is-pressed"),t.touchInput.setUse(!1);for(let y of ot.keys())nr(S,y);ot.clear();for(let[y,ee]of Dt)t.automapKey(ee,!1),nr(ee==="Equal"?ne:he,y);Dt.clear(),ne.classList.remove("is-pressed"),he.classList.remove("is-pressed"),Lt.clear(),jt=null,Ht=null,t.touchInput.clearHeld()},Bt=()=>{Re&&(Re=!1,M.hidden=!0,N.setAttribute("aria-expanded","false"),N.classList.remove("is-active"))},Gn=y=>{if(!pt(y)||U!=="play"&&!(U==="automap"&&Le))return;let ee=y.target;if(ee&&ee.closest("button")||Ae!==null)return;y.preventDefault(),y.stopPropagation(),an(y),Bt();let re=m.getBoundingClientRect(),ve=_.getBoundingClientRect();B=Math.max(36,Math.min(60,(ve.width||108)*.44));let Ue=B+6,Ge=Math.max(Ue,Math.min(Math.max(Ue,re.width-Ue),y.clientX-re.left)),Zt=Math.max(Ue,Math.min(Math.max(Ue,re.height-Ue),y.clientY-re.top));Ae=y.pointerId,Qe=re.left+Ge,Je=re.top+Zt,_.style.left=`${Math.round(Ge)}px`,_.style.top=`${Math.round(Zt)}px`,_.style.transform="translate3d(-50%, -50%, 0)",_.classList.add("is-active"),f.style.transform="translate3d(0px, 0px, 0px)",wo(m,y.pointerId)},Nt=y=>{if(y.pointerId!==Ae)return;y.preventDefault();let ee=S3(y.clientX-Qe,y.clientY-Je,B);t.touchInput.setStick(ee.forward,ee.strafe),f.style.transform=`translate3d(${ee.knobX.toFixed(1)}px, ${ee.knobY.toFixed(1)}px, 0px)`},hn=y=>{y.pointerId===Ae&&(y.preventDefault(),nr(m,y.pointerId),sn())},Fr=y=>{if(!pt(y)||U!=="play")return;let ee=y.target;ee&&ee.closest("button, .th-weapon-drawer")||(y.preventDefault(),y.stopPropagation(),an(y),Bt(),ot.set(y.pointerId,{x:y.clientX,y:y.clientY}),wo(S,y.pointerId))},Ur=y=>{let ee=ot.get(y.pointerId);if(!ee)return;y.preventDefault();let re=y.clientX-ee.x,ve=y.clientY-ee.y;ee.x=y.clientX,ee.y=y.clientY,(re!==0||ve!==0)&&t.addLookDelta(re,ve)},rr=y=>{ot.delete(y.pointerId)&&(y.preventDefault(),nr(S,y.pointerId))},ka=y=>{pt(y)&&U==="play"&&(y.preventDefault(),y.stopPropagation(),an(y),Bt(),fe.set(y.pointerId,{x:y.clientX,y:y.clientY}),W.classList.add("is-pressed"),t.touchInput.setFire(!0),wo(W,y.pointerId))},we=y=>{let ee=fe.get(y.pointerId);if(!ee)return;y.preventDefault();let re=y.clientX-ee.x,ve=y.clientY-ee.y;ee.x=y.clientX,ee.y=y.clientY,(ot.size===0||Math.hypot(re,ve)>=2)&&(re!==0||ve!==0)&&t.addLookDelta(re,ve)},kn=y=>{fe.delete(y.pointerId)&&(y.preventDefault(),nr(W,y.pointerId),fe.size===0&&(W.classList.remove("is-pressed"),t.touchInput.setFire(!1)))},Tn=y=>{pt(y)&&U==="play"&&(y.preventDefault(),y.stopPropagation(),an(y),Bt(),Be.add(y.pointerId),L.classList.add("is-pressed"),t.touchInput.setUse(!0),wo(L,y.pointerId))},Wt=y=>{Be.delete(y.pointerId)&&(y.preventDefault(),nr(L,y.pointerId),Be.size===0&&(L.classList.remove("is-pressed"),t.touchInput.setUse(!1)))},Ft=(y,ee)=>{let re=Ue=>{pt(Ue)&&(Ue.preventDefault(),Ue.stopPropagation(),an(Ue),Dt.set(Ue.pointerId,ee),y.classList.add("is-pressed"),t.automapKey(ee,!0),wo(y,Ue.pointerId))},ve=Ue=>{if(Dt.get(Ue.pointerId)!==ee)return;Ue.preventDefault(),Dt.delete(Ue.pointerId),nr(y,Ue.pointerId),[...Dt.values()].includes(ee)||(y.classList.remove("is-pressed"),t.automapKey(ee,!1))};return y.addEventListener("pointerdown",re),y.addEventListener("pointerup",ve),y.addEventListener("pointercancel",ve),y.addEventListener("lostpointercapture",ve),()=>{y.removeEventListener("pointerdown",re),y.removeEventListener("pointerup",ve),y.removeEventListener("pointercancel",ve),y.removeEventListener("lostpointercapture",ve)}},at=(y,ee)=>{let re=Ge=>{pt(Ge)&&(Ge.preventDefault(),Ge.stopPropagation(),an(Ge),y.classList.add("is-pressed"),ee())},ve=()=>{y.classList.remove("is-pressed")},Ue=Ge=>{Ge.detail===0&&H?(Ge.preventDefault(),Ge.stopPropagation(),t.unlockAudio(),ee()):(Ge.preventDefault(),Ge.stopPropagation())};return y.addEventListener("pointerdown",re),y.addEventListener("pointerup",ve),y.addEventListener("pointercancel",ve),y.addEventListener("click",Ue),()=>{y.removeEventListener("pointerdown",re),y.removeEventListener("pointerup",ve),y.removeEventListener("pointercancel",ve),y.removeEventListener("click",Ue)}},br=y=>{if(pt(y)){if(y.preventDefault(),y.stopPropagation(),an(y),U==="title"){t.openMenu();return}if(U==="advance"){t.advanceScreen();return}if(U==="read"||U==="modal-ok"){t.sendMenuKey("Enter");return}if(U==="menu"){let ee=e.getBoundingClientRect(),[re,ve]=yi(y.clientX,y.clientY,ee,le);Ht=y.pointerId,wo(a,y.pointerId),t.menuPointerDown(re,ve);return}if(U==="automap")if(Lt.set(y.pointerId,{x:y.clientX,y:y.clientY}),wo(a,y.pointerId),Lt.size===2){let ee=[...Lt.values()];jt=Math.hypot(ee[1].x-ee[0].x,ee[1].y-ee[0].y)}else jt=null}},Gr=y=>{if(U==="menu"&&y.pointerId===Ht){y.preventDefault();let ee=e.getBoundingClientRect(),[re,ve]=yi(y.clientX,y.clientY,ee,le);t.menuPointerDrag(re,ve);return}if(U==="automap"&&Lt.has(y.pointerId)){y.preventDefault();let ee=Lt.get(y.pointerId),re=y.clientX-ee.x,ve=y.clientY-ee.y;ee.x=y.clientX,ee.y=y.clientY;let Ue=e.getBoundingClientRect();if(Lt.size===1)!Le&&Ue.width>0&&Ue.height>0&&t.automapPan(-(re/Ue.width)*2,ve/Ue.height*2);else if(Lt.size>=2){let Ge=[...Lt.values()],Zt=Math.hypot(Ge[1].x-Ge[0].x,Ge[1].y-Ge[0].y);jt!==null&&jt>8&&Zt>8&&t.automapZoom(Zt/jt),jt=Zt}}},Nn=y=>{if(y.pointerId===Ht&&(Ht=null,nr(a,y.pointerId)),Lt.delete(y.pointerId))if(nr(a,y.pointerId),Lt.size===2){let ee=[...Lt.values()];jt=Math.hypot(ee[1].x-ee[0].x,ee[1].y-ee[0].y)}else jt=null},Hr=()=>{if(U!=="save-typing")return;t.unlockAudio();let y=_i(de.value);de.blur(),t.commitSaveName(y||de.placeholder||"DOOM SAVE")},Br=y=>{y.preventDefault(),y.stopPropagation(),Hr()},or=()=>{let y=de.selectionStart,ee=de.value.toUpperCase();if(ee!==de.value&&(de.value=ee,y!==null))try{de.setSelectionRange(y,y)}catch{}},vr=()=>{de.blur(),t.cancelSaveName()},ar=y=>{y.code==="Escape"?(y.preventDefault(),y.stopPropagation(),vr()):y.stopPropagation()},_t=y=>{H&&y.preventDefault()},ht=y=>{H&&y.target!==de&&y.preventDefault()},Ut=y=>{if(!H)return;t.unlockAudio(),t.notifyTouchActivity();let ee=y.target;ee&&j.contains(ee)&&ee===de||y.cancelable&&y.preventDefault()};m.addEventListener("pointerdown",Gn),m.addEventListener("pointermove",Nt),m.addEventListener("pointerup",hn),m.addEventListener("pointercancel",hn),m.addEventListener("lostpointercapture",hn),S.addEventListener("pointerdown",Fr),S.addEventListener("pointermove",Ur),S.addEventListener("pointerup",rr),S.addEventListener("pointercancel",rr),S.addEventListener("lostpointercapture",rr),W.addEventListener("pointerdown",ka),W.addEventListener("pointermove",we),W.addEventListener("pointerup",kn),W.addEventListener("pointercancel",kn),W.addEventListener("lostpointercapture",kn),L.addEventListener("pointerdown",Tn),L.addEventListener("pointerup",Wt),L.addEventListener("pointercancel",Wt),L.addEventListener("lostpointercapture",Wt),a.addEventListener("pointerdown",br),a.addEventListener("pointermove",Gr),a.addEventListener("pointerup",Nn),a.addEventListener("pointercancel",Nn),a.addEventListener("lostpointercapture",Nn),j.addEventListener("submit",Br),de.addEventListener("input",or),de.addEventListener("keydown",ar),o.addEventListener("contextmenu",_t),o.addEventListener("selectstart",ht),o.addEventListener("touchstart",Ut,{passive:!1}),o.addEventListener("touchmove",Ut,{passive:!1});let Gt=[Ft(ne,"Equal"),Ft(he,"Minus"),at(l,()=>{Bt(),t.toggleMenu()}),at(c,()=>{Bt(),t.toggleAutomap()}),at(d,()=>{Bt(),Cn(),t.toggleSettings()}),at(v,()=>{t.touchInput.toggleRun()}),at(P,()=>{Bt(),t.cycleWeapon(-1)}),at(E,()=>{Bt(),t.cycleWeapon(1)}),at(N,()=>{Re=!Re,M.hidden=!Re,N.setAttribute("aria-expanded",String(Re)),N.classList.toggle("is-active",Re)}),...w.map((y,ee)=>at(y,()=>{t.selectWeaponSlot(ee),Bt()})),at(K,()=>t.automapKey("Digit0",!0)),at(k,()=>t.automapKey("KeyF",!0)),at(I,()=>t.automapKey("KeyG",!0)),at(A,()=>t.automapKey("KeyM",!0)),at(Y,()=>t.automapKey("KeyC",!0)),at(Ee,()=>t.sendMenuKey("ArrowUp")),at(Z,()=>t.sendMenuKey("ArrowDown")),at(te,()=>t.sendMenuKey("ArrowLeft")),at(Se,()=>t.sendMenuKey("ArrowRight")),at(ie,()=>t.sendMenuKey("Enter")),at(ue,()=>t.sendMenuKey("Escape")),at(Ie,()=>t.sendMenuKey("KeyY","y")),at(Ke,()=>t.sendMenuKey("KeyN","n")),at(R,()=>{U==="title"?t.openMenu():U==="dead"?t.respawnPlayer():U==="advance"?t.advanceScreen():(U==="read"||U==="modal-ok")&&t.sendMenuKey("Enter")}),at(V,()=>t.sendMenuKey("Escape")),at(qe,Hr),at(Te,vr)],qt=y=>{H!==y&&(H=y,o.hidden=!H,n.body?.classList.toggle("touch-active",H),H||(Bt(),Cn()))},en=y=>{o.style.setProperty("--touch-opacity",String(y.opacity)),o.dataset.handed=y.leftHanded?"left":"right"},pe=y=>{let ee=R.querySelector(".th-btn-label");ee&&(V.hidden=y!=="read",y==="title"?ee.textContent="TAP TO START":y==="dead"?ee.textContent="TAP TO RESPAWN":y==="advance"?ee.textContent="CONTINUE":y==="read"?ee.textContent="NEXT":y==="modal-ok"&&(ee.textContent="OK"))};return{root:o,setActive:qt,isActive:()=>H,applyPrefs:en,sync:y=>{if(le=y.statusBarVisible,Le=y.automapFollow,y.screen!==U){let ve=U;U=y.screen,o.dataset.screen=U,Bt(),(ve==="play"||ve==="automap")&&Cn(),pe(U)}let ee=`${y.automapActive?1:0}:${y.automapFollow?1:0}:${y.automapGrid?1:0}:${y.automapBig?1:0}`;ee!==ce&&(ce=ee,c.classList.toggle("is-active",y.automapActive),c.setAttribute("aria-pressed",String(y.automapActive)),k.classList.toggle("is-active",y.automapFollow),k.setAttribute("aria-pressed",String(y.automapFollow)),I.classList.toggle("is-active",y.automapGrid),I.setAttribute("aria-pressed",String(y.automapGrid)),K.classList.toggle("is-active",y.automapBig),K.setAttribute("aria-pressed",String(y.automapBig)),o.dataset.amFollow=y.automapFollow?"true":"false"),y.running!==G&&(G=y.running,v.classList.toggle("is-active",y.running),v.setAttribute("aria-pressed",String(y.running))),y.settingsOpen!==se&&(se=y.settingsOpen,d.classList.toggle("is-active",y.settingsOpen),d.setAttribute("aria-pressed",String(y.settingsOpen)));let re=`${y.activeWeapon}|${y.weaponSlots.map(ve=>`${ve.owned?1:0}${ve.hasAmmo?1:0}${ve.active?1:0}`).join("")}`;if(re!==Fe){Fe=re;let ve=N.querySelector(".th-btn-label");ve&&(ve.textContent=g3(y.activeWeapon));for(let Ue=0;Ue<w.length&&Ue<y.weaponSlots.length;Ue++){let Ge=y.weaponSlots[Ue],Zt=w[Ue];Zt.disabled=!Ge.owned||!Ge.hasAmmo,Zt.classList.toggle("is-owned",Ge.owned),Zt.classList.toggle("is-active",Ge.active)}}if(y.screen==="save-typing"){let ve=`${y.saveSlot}:${y.saveSlotOccupied?1:0}:${y.mapName}`;if(ve!==me){me=ve;let Ue=y.saveSlotOccupied&&y.saveString.trim()?_i(y.saveString):hc(y.mapName,y.saveSlot);Pe.textContent=`Save slot ${y.saveSlot+1}`,de.placeholder=hc(y.mapName,y.saveSlot),de.value=Ue}}else me!==""&&(me="",n.activeElement===de&&de.blur())},clearHeld:Cn,destroy:()=>{qt(!1),m.removeEventListener("pointerdown",Gn),m.removeEventListener("pointermove",Nt),m.removeEventListener("pointerup",hn),m.removeEventListener("pointercancel",hn),m.removeEventListener("lostpointercapture",hn),S.removeEventListener("pointerdown",Fr),S.removeEventListener("pointermove",Ur),S.removeEventListener("pointerup",rr),S.removeEventListener("pointercancel",rr),S.removeEventListener("lostpointercapture",rr),W.removeEventListener("pointerdown",ka),W.removeEventListener("pointermove",we),W.removeEventListener("pointerup",kn),W.removeEventListener("pointercancel",kn),W.removeEventListener("lostpointercapture",kn),L.removeEventListener("pointerdown",Tn),L.removeEventListener("pointerup",Wt),L.removeEventListener("pointercancel",Wt),L.removeEventListener("lostpointercapture",Wt),a.removeEventListener("pointerdown",br),a.removeEventListener("pointermove",Gr),a.removeEventListener("pointerup",Nn),a.removeEventListener("pointercancel",Nn),a.removeEventListener("lostpointercapture",Nn),j.removeEventListener("submit",Br),de.removeEventListener("input",or),de.removeEventListener("keydown",ar),o.removeEventListener("contextmenu",_t),o.removeEventListener("selectstart",ht),o.removeEventListener("touchstart",Ut),o.removeEventListener("touchmove",Ut);for(let y of Gt)y();o.remove()}}}var Ze="none",Dn="custom",to=4294967295,T3=1,w3=[{id:"world",label:"World Surfaces"},{id:"entities",label:"Entities"},{id:"overlay",label:"Overlay"}],pn=[{id:"walls",index:0,bit:1,label:"Walls",group:"world"},{id:"floors",index:1,bit:2,label:"Floors & Ceilings",group:"world"},{id:"liquids",index:2,bit:4,label:"Liquids / Water",group:"world"},{id:"sky",index:3,bit:8,label:"Sky",group:"world"},{id:"monsters",index:4,bit:16,label:"Monsters",group:"entities"},{id:"items",index:5,bit:32,label:"Items & Pickups",group:"entities"},{id:"props",index:6,bit:64,label:"Props & Effects",group:"entities"},{id:"weapons",index:7,bit:128,label:"Weapons",group:"overlay"},{id:"hud",index:8,bit:256,label:"HUD",group:"overlay"}],lS=(1<<pn.length)-1,cS=384,uS=new Map(pn.map(e=>[e.id,e]));function M3(e){return uS.has(e)}function Mo(){return{screen:Ze,objects:{walls:Ze,floors:Ze,liquids:Ze,sky:Ze,monsters:Ze,items:Ze,props:Ze,weapons:Ze,hud:Ze}}}function Pi(e){return{screen:e.screen,objects:{...e.objects}}}function Ai(e){return e.name!==Ze&&e.scope==="screen"}function E3(e){return e.name!==Ze&&e.scope!=="screen"}function L3(e){return e.filter(t=>!t.hidden&&(t.name===Ze||Ai(t)))}function C3(e){return e.filter(t=>!t.hidden&&(t.name===Ze||E3(t)))}function Eo(e){let t=new Map;for(let n of e)t.set(n.name,n);return t}function Sc(e,t){if(e===Ze)return!0;let n=t.get(e);return!!n&&Ai(n)}function zs(e,t){if(e===Ze)return!0;let n=t.get(e);return!!n&&E3(n)}function gc(e,t){let n=Mo();if(!e||typeof e!="object")return n;let r=Eo(t);typeof e.screen=="string"&&Sc(e.screen,r)&&(n.screen=e.screen);let o=e.objects;if(o&&typeof o=="object")for(let a of pn){if(!Object.prototype.hasOwnProperty.call(o,a.id))continue;let i=o[a.id];typeof i=="string"&&zs(i,r)&&(n.objects[a.id]=i)}return n}function k3(e,t,n){let r=Pi(e),o=Eo(n);return Sc(t,o)&&(r.screen=t),r}function N3(e,t,n,r){let o=Pi(e),a=Eo(r);return M3(t)&&zs(n,a)&&(o.objects[t]=n),o}function bc(e,t,n){let r=Pi(e),o=Eo(n);if(!zs(t,o))return r;let a=o.get(t),i=t===Ze?!0:a?.defaultOnOverlay!==!1;for(let s of pn)r.objects[s.id]=!i&&s.group==="overlay"?Ze:t;return r}function vc(e,t){let n=Mo(),o=Eo(t).get(e);return!o||o.name===Ze?n:Ai(o)?{...n,screen:o.name}:bc(n,o.name,t)}function xc(e,t){let n=e.objects[pn[0].id];if(pn.every(a=>e.objects[a.id]===n))return n;let r=Eo(t),o=e.objects.walls;if(o!==Ze){let a=r.get(o);if(a&&a.defaultOnOverlay===!1&&pn.every(s=>s.group==="overlay"?e.objects[s.id]===Ze:e.objects[s.id]===o))return o}return Dn}function _c(e){let t=0;for(let n of pn)e.objects[n.id]!==Ze&&t++;return t}function yc(e){return _c(e)+(e.screen!==Ze?1:0)}function R3(e){return yc(e)>0}function Pa(e,t){if(t&&t!==Ze&&(e.screen===t||pn.some(n=>e.objects[n.id]===t)))return t;for(let n of pn)if(e.objects[n.id]!==Ze)return e.objects[n.id];return e.screen!==Ze?e.screen:Ze}function fS(e){let t=new URLSearchParams(e);return t.has("pp")||t.has("screen")||t.has("obj")}function dS(e,t){let n=new URLSearchParams(e),r=Eo(t),o=Mo(),a=n.get("pp");a&&r.has(a)&&(o=vc(a,t));let i=n.get("screen");i!==null&&Sc(i,r)&&(o.screen=i);let s=n.get("obj");if(s)for(let l of s.split(",")){let c=l.indexOf(":");if(c<=0)continue;let u=l.slice(0,c).trim(),d=l.slice(c+1).trim();M3(u)&&zs(d,r)&&(o.objects[u]=d)}return o}function I3(e,t,n){e.delete("pp"),e.delete("screen"),e.delete("obj");let r=xc(t,n),o=t.screen!==Ze;if(!o&&r===Ze)return e;if(o&&r===Ze)return e.set("pp",t.screen),e;if(!o&&r!==Dn)return e.set("pp",r),e;o&&e.set("screen",t.screen);let a=[];for(let i of pn){let s=t.objects[i.id];s!==Ze&&a.push(`${i.id}:${s}`)}return a.length&&e.set("obj",a.join(",")),e}function mS(e,t){if(!e||typeof e!="string")return null;try{let n=JSON.parse(e);return!n||typeof n!="object"||Array.isArray(n)?null:gc(n,t)}catch{return null}}function pS(e,t=It()){return mS(Ya(os,t),e)}function O3(e,t=It()){return lr(os,{v:1,screen:e.screen,objects:e.objects},t)}function D3(e,t,n=It()){return fS(e)?dS(e,t):pS(t,n)??Mo()}function Ks(e,t=null){if(t?.kind==="all")return[{effect:Dn,source:"scene",target:"output",loadOp:"clear",categoryMask:to,flags:0}];let n=new Map,r=0;for(let c of pn){let u=e.objects[c.id];t?.kind==="surface"&&u===t.replaceEffect&&(u=Dn),u===Ze?r|=c.bit:n.set(u,(n.get(u)??0)|c.bit)}let o=t?.kind==="screen"?Dn:e.screen,a=o!==Ze,i=[...n.entries()];if(i.length===0)return[{effect:a?o:Ze,source:"scene",target:"output",loadOp:"clear",categoryMask:to,flags:0}];let s=a?"scratch":"output",l=[];if(i.length===1&&i[0][1]===lS){let[c]=i[0];l.push({effect:c,source:"scene",target:s,loadOp:"clear",categoryMask:to,flags:T3})}else{let c=!1;r!==0&&(l.push({effect:Ze,source:"scene",target:s,loadOp:"clear",categoryMask:to,flags:0}),c=!0);for(let[u,d]of i){let p=(d&cS)!==0?T3:0;l.push({effect:u,source:"scene",target:s,loadOp:c?"load":"clear",categoryMask:d,flags:p}),c=!0}}return a&&l.push({effect:o,source:"scratch",target:"output",loadOp:"clear",categoryMask:to,flags:0}),l}var Ac=!1,Pc="waterPbr",Aa="__water_pbr__";function hS(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="1"||t==="true"||t==="on"?!0:t==="0"||t==="false"||t==="off"?!1:null}function SS(e){let t=new URLSearchParams(e);return hS(t.get(Pc))}function F3(e,t){return t?e.set(Pc,"1"):e.delete(Pc),e}function gS(e){if(!e||typeof e!="string")return null;try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return null;let n=t.enabled;return typeof n=="boolean"?n:null}catch{return null}}function Tc(e=It()){return gS(Ya(as,e))}function Ys(e,t=It()){return lr(as,{v:1,enabled:!!e},t)}function wc(e,t){let n=SS(e);return n!==null?n:t}function U3(e,t=It()){return wc(e,Tc(t))??Ac}function G3(e,t,n){return t?!0:e&&!t?!1:n}function Mc(e,t,n){let r=n?1:0;if(!n||t?.kind==="all"||e.objects.liquids!==Ze)return Ks(e,t).map(i=>({...i,waterPbrUniform:r}));if(Object.values(e.objects).every(i=>i===Ze)){let i=Ks(e,t);return i.length===1&&i[0].effect===Ze?[{effect:Aa,source:"scene",target:"output",loadOp:"clear",categoryMask:to,flags:0,waterPbrUniform:1}]:[{effect:Aa,source:"scene",target:"scratch",loadOp:"clear",categoryMask:to,flags:0,waterPbrUniform:1},{...i[0],source:"scratch",target:"output",waterPbrUniform:1}]}let a={...e,objects:{...e.objects,liquids:Aa}};return Ks(a,t).map(i=>({...i,waterPbrUniform:1}))}var Ec=`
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
`,Lc=`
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
`,H3={name:Aa,wgsl:`${Ec}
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
}`,glsl:`${Lc}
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
}`};function B3(){return["BRDR_TL","BRDR_T","BRDR_TR","BRDR_L","BRDR_R","BRDR_BL","BRDR_B","BRDR_BR"]}function W3(){return["FLOOR7_2","GRNROCK"]}function V3(e){let n=Math.max(0,Math.min(8,Math.round(e)))+3;if(n>=11)return{screenblocks:11,x:0,y:0,w:320,h:200,bordered:!1,statusBar:!1};if(n===10)return{screenblocks:10,x:0,y:0,w:320,h:168,bordered:!1,statusBar:!0};let r=n*32,o=Math.floor(n*168/10)&-8,a=320-r>>1,i=168-o>>1;return{screenblocks:n,x:a,y:i,w:r,h:o,bordered:!0,statusBar:!0}}function Z3(e,t,n=!1){if(!e.bordered)return[];let r=[],o=n&&t.has("GRNROCK")?"GRNROCK":t.has("FLOOR7_2")?"FLOOR7_2":"GRNROCK";if(t.has(o))for(let a=0;a<168;a+=64)for(let i=0;i<320;i+=64)r.push({name:o,x:i,y:a});for(let a=0;a<e.w;a+=8)r.push({name:"BRDR_T",x:e.x+a,y:e.y-8}),r.push({name:"BRDR_B",x:e.x+a,y:e.y+e.h});for(let a=0;a<e.h;a+=8)r.push({name:"BRDR_L",x:e.x-8,y:e.y+a}),r.push({name:"BRDR_R",x:e.x+e.w,y:e.y+a});return r.push({name:"BRDR_TL",x:e.x-8,y:e.y-8}),r.push({name:"BRDR_TR",x:e.x+e.w,y:e.y-8}),r.push({name:"BRDR_BL",x:e.x-8,y:e.y+e.h}),r.push({name:"BRDR_BR",x:e.x+e.w,y:e.y+e.h}),r}function z3(e,t=!0){switch((e%6+6)%6){case 0:return{kind:"page",name:"TITLEPIC",tics:170};case 1:return{kind:"demo",num:1};case 2:return{kind:"page",name:"CREDIT",tics:200};case 3:return{kind:"demo",num:2};case 4:return{kind:"page",name:t?"HELP2":"CREDIT",tics:200};default:return{kind:"demo",num:3}}}var bS=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","OSLeft","OSRight","CapsLock","NumLock","ScrollLock","ContextMenu"]);function js(e){return bS.has(e)}function K3(e){if(e.code==="F12"||e.metaKey)return!0;let t=e.key??"";return!!(e.ctrlKey&&t.length===1||e.altKey&&(e.code==="Tab"||e.code==="F4"||e.code==="ArrowLeft"||e.code==="ArrowRight"))}var Y3=["#000000","#0000aa","#00aa00","#00aaaa","#aa0000","#aa00aa","#aa5500","#aaaaaa","#555555","#5555ff","#55ff55","#55ffff","#ff5555","#ff55ff","#ffff55","#ffffff"],vS=" \u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0 ";function xS(e){let t=[];for(let n=0;n<25;n++){let r=[];for(let o=0;o<80;o++){let a=(n*80+o)*2,i=a<e.length?e[a]:32,s=a+1<e.length?e[a+1]:7;r.push({ch:vS[i]??" ",fg:Y3[s&15],bg:Y3[s>>4&7],blink:(s&128)!==0})}t.push(r)}return t}function j3(e,t){document.getElementById("endoom-overlay")?.remove();let r=document.createElement("div");r.id="endoom-overlay",r.style.cssText="position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;cursor:pointer;user-select:none;";let o=document.createElement("pre");o.style.cssText='margin:0;padding:8px 10px;background:#000;font:bold min(1.5vw,16px)/1.0 "Courier New",Courier,monospace;letter-spacing:0;border:1px solid #333;box-shadow:0 0 24px rgba(0,0,0,0.9);';let a=xS(e);for(let d=0;d<a.length;d++){let p=document.createElement("div"),m=a[d],v=0;for(;v<m.length;){let{fg:_,bg:h}=m[v],f=m[v].ch,S=v+1;for(;S<m.length&&m[S].fg===_&&m[S].bg===h;)f+=m[S].ch,S++;let g=document.createElement("span");g.style.color=_,g.style.backgroundColor=h,g.textContent=f,p.appendChild(g),v=S}o.appendChild(p)}let i=document.createElement("div");i.style.cssText="margin-top:14px;color:#aaa;font:13px/1.4 monospace;letter-spacing:0.04em;",i.textContent="Press any key or tap to return to DOOM",r.appendChild(o),r.appendChild(i),document.body.appendChild(r);let s=!1,l=()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove(),t())},c=d=>{d.code==="F12"||d.metaKey||d.ctrlKey&&d.key.length===1||d.code==="ShiftLeft"||d.code==="ShiftRight"||d.code==="ControlLeft"||d.code==="ControlRight"||d.code==="AltLeft"||d.code==="AltRight"||d.code==="MetaLeft"||d.code==="MetaRight"||(d.preventDefault(),d.stopImmediatePropagation(),l())},u=d=>{d.preventDefault(),d.stopPropagation(),l()};return r.addEventListener("pointerdown",u),r.addEventListener("mousedown",u),addEventListener("keydown",c,!0),()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove())}}function q3(e){if(e.length<16||e[0]!==77||e[1]!==85||e[2]!==83)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint16(4,!0),r=t.getUint16(6,!0),o=t.getUint16(12,!0),a=[];for(let i=0;i<o;i++)a.push(t.getUint16(16+i*2,!0));return{score:e.subarray(r,r+n),instruments:a}}var wa=65536,qs=200,Ta=1200,Cc=96/128,kc=15/127,_S=8,X3=.45,$3=.8,yS=new Set(["sfx_itemup","sfx_tink"]),PS={sfx_telept:32,sfx_pldeth:32,sfx_pdiehi:32,sfx_brsdth:32,sfx_cybdth:32,sfx_spidth:32,sfx_bspdth:32,sfx_vildth:32,sfx_kntdth:32,sfx_pedth:32,sfx_skedth:32,sfx_flame:32,sfx_flamst:32,sfx_barexp:60,sfx_tink:60,sfx_getpow:60,sfx_radio:60,sfx_pistol:64,sfx_shotgn:64,sfx_sgcock:64,sfx_dshtgn:64,sfx_dbopn:64,sfx_dbload:64,sfx_dbcls:64,sfx_chgun:64,sfx_plasma:64,sfx_bfg:64,sfx_rlaunc:64,sfx_punch:64,sfx_sawup:64,sfx_sawful:64,sfx_sawhit:64,sfx_rxplod:70,sfx_firsht:70,sfx_firxpl:70,sfx_sklatk:70,sfx_sgtatk:70,sfx_skepch:70,sfx_vilatk:70,sfx_claw:70,sfx_skeswg:70,sfx_hoof:70,sfx_metal:70,sfx_manatk:70,sfx_mandth:70,sfx_skeact:70,sfx_skesit:70,sfx_skeatk:70,sfx_sssit:70,sfx_ssdth:70,sfx_keenpn:70,sfx_keendt:70,sfx_bospit:70,sfx_boscub:70,sfx_bossit:70,sfx_bospn:70,sfx_bosdth:70,sfx_podth1:70,sfx_podth2:70,sfx_podth3:70,sfx_bgdth1:70,sfx_bgdth2:70,sfx_sgtdth:70,sfx_cacdth:70,sfx_skldth:70,sfx_swtchn:78,sfx_swtchx:78,sfx_slop:78,sfx_itemup:78,sfx_wpnup:78,sfx_noway:78,sfx_brssit:90,sfx_spisit:90,sfx_bspsit:90,sfx_kntsit:90,sfx_vilsit:90,sfx_mansit:90,sfx_pesit:90,sfx_cybsit:92,sfx_plpain:96,sfx_dmpain:96,sfx_popain:96,sfx_vipain:96,sfx_mnpain:96,sfx_pepain:96,sfx_oof:96,sfx_posit1:98,sfx_posit2:98,sfx_posit3:98,sfx_bgsit1:98,sfx_bgsit2:98,sfx_sgtsit:98,sfx_cacsit:98,sfx_pstart:100,sfx_pstop:100,sfx_doropn:100,sfx_dorcls:100,sfx_bdopn:100,sfx_bdcls:100,sfx_itmbk:100,sfx_bspwlk:100,sfx_vilact:100,sfx_sawidl:118,sfx_stnmov:119,sfx_posact:120,sfx_bgact:120,sfx_dmact:120,sfx_bspact:120};function AS(e){return typeof e=="string"&&e.length>4&&e!=="sfx_None"&&e.startsWith("sfx_")}function TS(e){return e==="sfx_chgun"?"DSPISTOL":"DS"+e.slice(4).toUpperCase()}function wS(e){return PS[e]??64}function MS(e){return yS.has(e)}function ES(e){if(!e)return!1;let t=/^E\d+M(\d+)$/i.exec(e);if(t)return parseInt(t[1],10)===8;let n=/^MAP(\d+)$/i.exec(e);return n?parseInt(n[1],10)===8:!1}function e4(e){return e("D_INTROA")?"D_INTROA":e("D_INTRO")?"D_INTRO":"D_DM2TTL"}function t4(e){return e("MAP01")&&e("D_DM2INT")?"D_DM2INT":"D_INTER"}function n4(e){return e("MAP01")&&e("D_READ_M")?"D_READ_M":"D_VICTOR"}function r4(e){return"D_"+e}function LS(e){if(e.byteLength<8)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(t.getUint16(0,!0)!==3)return null;let n=t.getUint16(2,!0),r=n>=3e3&&n<=192e3?n:11025,o=t.getUint32(4,!0),a=8,i=Math.min(8+o,e.byteLength);i-a>32&&(a+=16,i-=16);let s=i-a;if(s<=0)return null;let l=new Float32Array(s);for(let c=0;c<s;c++)l[c]=(e[a+c]-128)/128;return{sampleRate:r,samples:l}}function Q3(e,t,n){if(!e||e.player)return{audible:!0,vol:1,pan:0};let r=e.x/wa-t.x,o=e.y/wa-t.y,a=Math.hypot(r,o),i;if(n)if(a<=qs)i=1;else if(a>=Ta)i=kc;else{let c=(Ta-a)/(Ta-qs);i=kc+(1-kc)*c}else{if(a>Ta)return{audible:!1,vol:0,pan:0};i=a<=qs?1:(Ta-a)/(Ta-qs)}if(r===0&&o===0)return{audible:!0,vol:i,pan:0};let s=Math.atan2(o,r)-t.angle/4294967296*Math.PI*2,l=Math.max(-Cc,Math.min(Cc,-Math.sin(s)*Cc));return{audible:!0,vol:i,pan:l}}var Nc=class{channels=[];seqCounter=0;lx=0;ly=0;lang=0;listenerObj=null;bossMap=!1;get activeCount(){return this.channels.length}getActiveChannels(){return this.channels}isBossMapActive(){return this.bossMap}setListener(t,n,r){this.listenerObj=null,this.lx=t/wa,this.ly=n/wa,this.lang=r}currentListener(){return this.listenerObj&&(this.lx=this.listenerObj.x/wa,this.ly=this.listenerObj.y/wa,this.lang=this.listenerObj.angle),{x:this.lx,y:this.ly,angle:this.lang}}start(t){this.stopAll(),this.bossMap=ES(t)}stopAll(){let t=this.channels;this.channels=[];for(let n of t)n.handle.stop()}stopSound(t){for(let n=this.channels.length-1;n>=0;n--)if(this.channels[n].origin===t){let[r]=this.channels.splice(n,1);r.handle.stop()}}effectivePriority(t,n){return wS(t)+Math.round((1-Math.max(0,Math.min(1,n)))*64)}startSound(t,n,r,o){if(!AS(n))return!1;let a=Q3(t,this.currentListener(),this.bossMap);if(!a.audible||!r(n))return!1;if(MS(n)){for(let d=this.channels.length-1;d>=0;d--)if(this.channels[d].sfx===n){let[p]=this.channels.splice(d,1);p.handle.stop()}}t!==null&&this.stopSound(t);let i=this.effectivePriority(n,a.vol);if(this.channels.length>=_S){let d=-1;for(let m=0;m<this.channels.length;m++){let v=this.channels[m];(d<0||v.effPriority>this.channels[d].effPriority||v.effPriority===this.channels[d].effPriority&&v.seq<this.channels[d].seq)&&(d=m)}if(d<0||this.channels[d].effPriority<i)return!1;let[p]=this.channels.splice(d,1);p.handle.stop()}let s=++this.seqCounter,l=null,c=()=>{if(!l)return;let d=this.channels.indexOf(l);d>=0&&this.channels.splice(d,1)},u=o(n,a.vol,a.pan,c);return u?(l={origin:t,sfx:n,vol:a.vol,pan:a.pan,effPriority:i,seq:s,handle:u},this.channels.push(l),!0):!1}updateSounds(t){t&&(this.listenerObj=t);let n=this.currentListener();for(let r=this.channels.length-1;r>=0;r--){let o=this.channels[r];if(!o.origin||o.origin.player)continue;let a=Q3(o.origin,n,this.bossMap);if(!a.audible){this.channels.splice(r,1),o.handle.stop();continue}o.vol=a.vol,o.pan=a.pan,o.effPriority=this.effectivePriority(o.sfx,a.vol),o.handle.setGain(a.vol),o.handle.setPan(a.pan)}}},J3=e=>Math.max(0,Math.min(1,e));function o4(e){let t=new AudioContext,n=t.createGain();n.gain.value=X3,n.connect(t.destination);let r=new Nc,o=new Map,a=null,i="",s=!0,l=!1,c=null;if(e.checkNumForName("GENMIDI")>=0){let M=c=t.createGain();M.gain.value=$3,M.connect(t.destination);let w=e.lump("GENMIDI").slice(),C=import.meta.url.replace(/[^/]*$/,"music-worklet.js");t.audioWorklet.addModule(C).then(()=>{let L=new AudioWorkletNode(t,"music-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{genmidi:w}});L.connect(M),a=L.port,_()}).catch(L=>console.error("music worklet failed to load",L))}let u=!1,d=typeof document<"u"?document.hidden:!1,p="",m=!0,v=!1;function _(){if(!a||!u||!p||v||e.checkNumForName(p)<0)return;let M=q3(e.lump(p));if(!M)return;let w=M.score.slice();a.postMessage({type:"play",score:w.buffer,loop:m},[w.buffer]),l&&a.postMessage({type:"pause"}),i=p,s=m,v=!0}function h(M,w){M===i&&w===s&&w&&v||(p=M,m=w,v=!1,u&&_())}function f(){p="",i="",v=!1,a?.postMessage({type:"stop"})}function S(){l=!0,a?.postMessage({type:"pause"})}function g(){l=!1,a?.postMessage({type:"resume"}),u&&!d&&t.state==="suspended"&&t.resume().then(()=>{d||_()}).catch(()=>{})}function b(){u=!0,!d&&t.state==="suspended"&&t.resume().then(()=>{d||_()}).catch(()=>{}),_()}typeof document<"u"&&document.addEventListener("visibilitychange",()=>{d=document.hidden,d?t.state==="running"&&t.suspend().catch(()=>{}):u&&t.state==="suspended"&&t.resume().then(()=>{d||_()}).catch(()=>{})});function P(M){let w=o.get(M);if(w!==void 0)return w;let C=null,L=TS(M);if(e.checkNumForName(L)>=0){let W=LS(e.lump(L));W&&(C=t.createBuffer(1,W.samples.length,W.sampleRate),C.getChannelData(0).set(W.samples))}return o.set(M,C),C}function N(M,w){!u||d||r.startSound(M,w,C=>P(C)!==null,(C,L,W,Q)=>{let he=P(C);if(!he)return null;let ne=t.createBufferSource();ne.buffer=he;let K=t.createGain();K.gain.value=L;let k=t.createStereoPanner();k.pan.value=W,ne.connect(K).connect(k).connect(n);let I=!1,A=()=>{if(!I){I=!0;try{ne.disconnect()}catch{}try{K.disconnect()}catch{}try{k.disconnect()}catch{}}};return ne.onended=()=>{A(),Q()},ne.start(),{setGain(Y){I||(K.gain.value=Y)},setPan(Y){I||(k.pan.value=Y)},stop(){if(!I){ne.onended=null;try{ne.stop()}catch{}A()}}}})}return u1({startSound:N,stopSound:M=>r.stopSound(M),updateSounds:M=>r.updateSounds(M),start:M=>r.start(M),pauseSound:S,resumeSound:g,changeMusic:h,stopMusic:f}),{setListener(M,w,C){r.setListener(M,w,C)},updateSounds(M){r.updateSounds(M)},stopAllSfx(){r.stopAll()},pause:S,resume:g,unlock:b,changeMusic:h,stopMusic:f,setSfxVolume(M){n.gain.value=J3(M)*X3},setMusicVolume(M){c&&(c.gain.value=J3(M)*$3)},getActiveSfxCount(){return r.activeCount},getCurrentMusic(){return i||p}}}var Xs="STBAR_SIDE";var CS="ZWRkZGNjYWNjYmNiYmNkZGRkZGRlZGRkZGFjZGVkZGNhZWViX2BgYWFiYmJiYmJjYmNkYmFhYWFhYV9gYWFjYGFiYmNjZGRjY2NjZGRjY2JiX2JjYmFhYWJkYWBgYWBfYWFiYWJiYmBhYGFhYWFgX2BhYmNgYmJiYmNkY2RkZGRqamppZ2VmZmZmaGhoaWlqagNpampragNnZ2ZnaGhpamhnaGVgYWJiY2dqZ2dnZ2dnZmZlZWVlYWFiYmBkZWVlZWdnaGlpaQNoaAMDaWloZmZlZGRmZWdoZmVkYmJjYmNkZWVmZmZkZGRkYmJhY2JjYWVlZWVmZ2doaWlqagNpampqamppaGdiY2hqaGdnampqagNpampra2poZmUDamppaGZnaGVkY2BkZmhoZ2dnZ2doaGhnZWFiY2RkYWRkYGZnA2dnA2ppAwNnaGhoaGhnZmVkYmRkZWZmZWNiYmJkY2VjY2VmZWRkY2NiY2JjZGRhZGNgZ2hoZ2doampqamkDbWtpZQNpaGZmZmcDaWdoaAMDA2ttamVoawNnZ2poamoDZ2hoZGVlaGVlZmZnZ2cDZ2VkZGVlY2RjYWJiZmdmZGVnaGdoaGhoaGhoAwNoZmZmZWVjY2VlZmZlZGNiYmRlZWVkZGVlZWRkY2RjY2NkZGNmZmZkZmcDZ2doaGgDAwNqA2hjZ2doZ2dnZmdnZ2tqamoDaWoDZGYDamloZWppA2oDaWVgXl5kZGcDZ2dnZwNnZmZnZ2ZkZGJgZGJiY2RoZ2RnZwNqagNoaGhoaGhnZmZlZWVlZGVmZmZlZGFjY2JlZGVmZmVlYmRjY2NkZGRkY2JkZGhmZWdnA2tqamppA2tqampoZ2VmZ2hoAwNnamkDagNqa2pramhmZmcDampqamRlZmFjZGJlZGJnZ2dnZ2dlZGhnZmNgYGBjY2RlZ2dnZ2hnA2poA2hoaGgDaGhnZWVlZWZmZWZmZGRkYWFjZWVlZWZmZGRkZGRkYmRkZGRjZGVnZmdnaGdoagMDamlobWtqaWkDaGhnZWhoZ2ZrampqamttampqagMDaGRragNqZWVjYGBgYGJiYmdnZ2doZwNqZ2dlYmBhY2dlZGVnZ2dnZ2YDa2loZmcDaGdoA2dnZmZjZmVnZmVkZGNkZGVlZWVlZmZmZWRlZWVlZWVkZWRlZGdmZmdnZmhqampqamprbG1qa2sDZWVnZ2dmZmtqamplZ2tta2xtamZlZwNnZ2pmZ2ZjYmJgYmJiZ2dmZQNnaGhqZ2VkYmJiZGRmZmZmZ2dnZgNqaQNoaGNoamlnaGdlZmVlZWVlZWRlZGVjZWVlZmZmZWZjZWNjYmRjY2NlZGZmZmZmZ2dmA2tqampnYwNqamlpaWpoZ2VnZ2dmA2lrA2pqA2tqamtraQNnZ2hpawNoZWBjZGBgYmRnZmVkZ2hoaANnZmJiYWBjZGZmZ2RlZmZmaANqaGZnaGdnaGhnaGdlZmRkZWZmZGVjY2NlZWVmZmVmZmZmY2JjY2JjZGNkZGZnZWZnZ2ZnA2traANqZ2gDaWZlamhoZmhlZWcDaWpoZ2dnA2poZWtpaGZqaQNraGhjX19fZGRlZmdjY2ZnZ2gDZmZlYWRjYmJjZmZmZmdmZGVoA2lnZWZmZmhnaGZoZ2ZmZWZlZmZlY2NlZGRlZWZmZmdnZWVlZGRkY2JjY2NlZmZmZ2ZlZmgDamoDaGZqaWhoZGJkbGpmZ2VlZWdoAwNlZ2oDaGdkZGptA2ZmZ2htbGViYmJjaANqZ2VjY2dnaANqaGZkYmFgX15kZGZkZWZlZGZnaGZlZmRmaGdmZWVlZmVlZWdnZ2VlZGRjYmBiZWVlZWRnZWVjZGRjYmNiYmVlZmVlZmVkZmcDAwNnZGtqA2hoZ2dmZ2hoaGhnA2lrZmYDa2hoaANoZmZqam1ubW1qZWVmZWNjZmhnZmZmZ2hqa2RmZ2RjZWhiYmRkZ2dmZmZmZ2hqaWZlZWZoZ2dnZmVkZmVlZWYDaGVkY2RkY2RlZmZmZmZmZWRjYmJjY2NjZGVnZmZmZmZnaGtrZmZmZ2gDaGdmZWRmZ2hoaGcDA2dmZmZnaANoZ2dlZmdrbG5tbWxmYmNjYmFiZWdnZ2dnZ2lramoDZWRkZGRjY2NkZ2ZmZmZoA2hmaGZlZ2dnZmdmZWVmZmhnZ2hnZWVlZGVlY2RkZmZmZmVkYmNkZGRjY2JiY2VnZ2ZmZmdoA2ZnZmZpamoDaGZpA2dnZ2doA2hnaANoaWlqagNoaGloaGpobG1ta2VkZWJlYmNkY2VmZ2hpamkDZ2dnZGJiZGRmZmZmZmZnaGhoZ2doZ2dnZ2hoaGhmaGdnZ2gDAwNmZGRlY2NkZWZmZWRkY2VkYmNiYmJjYmVnZ2dnZmZoaGhmaGkDaWkDA2gDA2dnAwNoZ2dmZ2hpaWhpaWkDA2lqA2psa2hoamttA2VmZGVlZWZnZmVlZmdpaWpqaGZlZWRmZmVkZmZmZmdmZmZoaQNoZmZnA2hnaGZnA2gDA2lqaWRkZGRlZWVlZWRmZWZmZWRkZWJjZWVlY2VnZmZnZmZmaGcDamgDaGlpampqaGdnZWcDaGZoaGhqaQNpaWttbGtqaWxrAwNoaGdmZWZmZGJkZ2ZnZ2doZ2hqaGpoZWRkZWVlZmZmZmVnaGdnZ2hqa2hpaGhoamoDZ2dnaWtpaWhnZ2RkZWZmZmZnaGhnZGZkZGRjY2RkY2NlZmdlZWdoZ2ZnaGhpaWhpampqaGhoZmdnZmhoZ2hoAwNpA2xrbWxsamlpa2lmaANnZ2VlZmVkZGVnZmdnZmgDaANoaWhmZWVlZWVlZmVnZ2dnZ2hoA2tpagNnaWhoA2tnZmZoamkDaGdnZWVlZmZnZ2ZnaGVlaGRkZGVlZmViY2ZmZmZnZ2hpAwNqamkDaWhqa2tpA2ZlZWhnaGdnaGdoaGkDaGlnA2oDZwNpaWhoaGZnZmVkZGVjZ2dnZ2dmZmZoaAMDZmZlZWVlZWZlZmVmZmZmZ2dnZ2hoaWhoaGhqA2hmaGhoaGhnZ2dlZmdnZ2dnZ2hnZ2VlZmVkY2NkZWViZWJiZ2hnZ2hpamxqA2tqa2oDaGppaGZlZWdnZ2cDaWhnaGhoaWhoZ2dnaQNoaGZoZmVmZ2ZkY2VlZmRmZmVmZ2lmZ2ZmZmZmZmZlZWdoZWRlZmZnaANpZmdnaAMDaGdoZ2gDaGhnZ2dmZ2VmZmdnaGhmaGZmZWVmZWNjZWVlY2JkZWVlaGhnZ2hoamoDA2kDbGpoZ2dnaGdmZ2ZnZmgDaGcDaGkDaWkDaGgDaGhoaANlaGZlZmVlZGZlZ2ZlZWZmaGdoZ2dmZmVlZmdmZmZlZWVlZWZnA2hoaANoA2lpaWhoA2hoaGhmZ2dmZ2dnZwNoZ2doaGZjZmVkZWVkYmRkZ2RlZmdlZmhnaWsDAwMDAwNqampoaGdlZWVnZmVoA2hoZ2doA2ppAwNnZ2gDaGhmaANoZWVlY2RlZmZkZWRlZWZoaGhmZ2dmZmZmZmZmZmZlZmVlaAMDZ2hnZ2gDaQNpZ2dnaAMDA2dmZmVmZ2cDA2hoZ2dmaGZmZGRjY2NlZGNjY2VlZ2VlZWdnZ2VnamgDa2ppaWhoZ2VmZ2hnZ2doZ2dnZ2dnA2hnZmdmZmhoZmdoZ2dlZWVlZWVmZGZlZmZmZmhoaWZnZ2ZmZmZmZWVmZmdmZmZnaGhmaGdnZ2hoaGZnZmdmaGdmZ2dnZmZlZmdoaGhnZ2ZnZWVlZGJiY2NlZWNmZmZmZmdnaGgDAwNoaGlqampqagNnZmdnZ2ZmZ2kDamhnZ2dnaGdmZmdnZ2hnZmZnZ2VlZmVkZWZmZWVlZmZmZ2dnZmZnZmZlZWZlZmdnZ2dmZmdpA2lpZ2ZnZ2hoZmZmZ2dnaGdmZ2ZmZmVmZmdoaGZmZWZlZWRiY2NiYmNkZmZmZWZmZmZnaWpsa2lpamtoA2lqaQNoZmNoaANnaANpaGdoaGoDA2loZ2hnZmhmZ2ZmZmVmZWZlZWRlZWVlZWVlaGdmZmVmZWVmZWVmZ2ZlaGhnZmhoamloZ2gDaQNqaGdmA2ZmaGdmZ2dmZmdnaGdnZ2ZnZ2ZlY2VjY2JiY2RnZGZnZ2dnZ2Vpa2ppAwNpaGpqaWVmagNnZmhnZmdoaANoZmhoaWgDagNoaGdnZ2hoZmZlZWVlZWZmZWRmZWVmZmZoaGhmZmZlZWZmZ2dnZmdnZ2ZmaGdoaGhmaAMDA2kDZ2ZoZ2dnaGdnZmZnZ2ZnZ2dnZ2ZnZmZlY2RjY2NjY2JnZ2dmZmZmZmgDagNnaGhqZmhpZWdqaGdjA2cDZ2doaGgDA2hoagNpaGdnZ2dmaGdmZmVjY2VlZGZoZmVkZGVmZ2dlZmdmZmZlZWZmZmZmZGdnZ2ZnaGhoaANoaAMDaGhnaGdoZmdoZmRmZWhnaGdnZ2dnZmdmY2NlZWVkY2JkZWVmZmVnZ2dlZmZraGRkZ2toaGhoZ2RqA2dmZ2doaGdoA2lqZ2oDaWdnA2loZmZnZ2ZmZWRlZmZjZmZkZWZmZmZoZmZmZmZmZWZmZ2dnZmZnZmZmZ2hnZ2hpaWloAwNoZmdpaWdmZmdoZ2ZmZmdnaGdoaGdnZ2VmZGZmZWNjYmJiZWZnZ2ZmZmRlZmtpZmVnaGhoaGdnZmVlZWhoaGdoaGdoAwMDA2lmA2hoaGZmaGdmZmZlZWVlZGZoZmZlZmZmZmZmZWZlZmVkZWVmZ2VmZmVlZmZoZmhnZmkDAwMDZ2doZmloZmcDZ2doZ2ZnaGhoA2hnaANnZ2dkY2VmaGdlZmdlZmZmZWZnaGlqA2dkZGZoA2poaGhmZ2dmA2gDaGdnaGkDAwNoaGhoA2gDaGdoZmZmZWZnZ2ZmZmdmZ2ZnZ2dnZmYDZmZmZWVmZmdnZmVmZmdnZ2hoaGhoAwMDaGdnZ2lnaWhoZ2hoZ2doZ2hoZ2hnaANoZ2dmZWVkZmZlZGVmZmNlZ2dnZWVoA2lmZmhoZ2lqaANqA2dnZ2hpaANnZmdpaWloA2hnaGgDaANoZ2ZmZ2ZmZmZlZWRmZWhmZWdmaGdnZmhnZmVlZWZmZmZlZmZnZmdnZmdmaWdpaQNoZ2hnaWdoA2doaGhoaGhnZWdoZ2dnZ2dnZmZlZGVlZGRlZWVlZmVkaGRlZmVlZmgDA2kDaWtpaGtqA2cDa2poZ2dnZ2hoaGlqA2doZ2hoA2gDaGlnZWZnZWVmZWZlZmdmZ2hnZ2hmZmZmZmVlZWZlZWVoZ2doZ2hnZ2hoaQMDaWlnZ2cDZ2hnaGhoZ2hnZ2dnZ2dnZ2hoaGZmZGRlZWVlZWRlZGVkZWVmZmZmaGhoaWpsamptbW9vb25tam0FBm5tb21tbm1vbW5sa2xsbm5tbWxsb21tbWtrbG1ub29ta29vbW5ua2psbGlra2tqa2tsa2lubm1ubmxqbW1ta2xsbWxtbW5sbm1vb21tbGtqamptbW1rbWxqa21ra2xrA2ltbWwDamtrbGpqbG1rbW1sbm9tbA==";function kS(){let e=atob(CS),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function a4(){let e=kS(),t=new Uint8Array(4096*2);for(let n=0;n<e.length;n++)t[n*2+0]=e[n],t[n*2+1]=255;return{width:128,height:32,data:t,leftOffset:0,topOffset:0}}function d4(){let e=[];for(let t=33;t<=95;t++)e.push(`STCFN${String(t).padStart(3,"0")}`);return e}function Ln(e,t,n,r){let o=[],a=n;for(let i of t.toUpperCase()){let s=i.charCodeAt(0);if(s===32){a+=4;continue}if(s<33||s>95){a+=4;continue}let l=`STCFN${String(s).padStart(3,"0")}`,c=e.get(l);c?(o.push({name:l,x:a,y:r}),a+=c.width):a+=4}return o}function Qs(e,t){let n=0;for(let r of t.toUpperCase()){let o=r.charCodeAt(0);if(o===32||o<33||o>95){n+=4;continue}let a=e?.get(`STCFN${String(o).padStart(3,"0")}`);n+=a?a.width:8}return n}function Fc(){let e=new Set,t=n=>{let r=n;for(let o=0;o<64;o++){if(r===0)return;let a=Tt[r];e.add(`${ir[a.sprite]}${String.fromCharCode(65+a.frame)}0`),r=a.nextState}};for(let n of St)t(n.upState),t(n.downState),t(n.readyState),t(n.atkState),t(n.flashState),n.flashState&&Tt[n.flashState+1]?.sprite===Tt[n.flashState].sprite&&t(n.flashState+1);return[...e]}function m4(e){if(e===0)return null;let t=Tt[e];return`${ir[t.sprite]}${String.fromCharCode(65+t.frame)}0`}var wi=35,$s=5,Js=3,p4=2,IS=3,h4=Js+p4+IS,Ic=Js,Oc=Ic+p4,S4=Oc+1,Rc=S4+1,Dc=$s*h4,s4=Dc+1,OS=2*wi,DS=Math.floor(wi/2),l4=1*wi,c4=1*wi,FS=2*wi,u4=20,US=(()=>{let e=[];for(let t=0;t<$s;t++){for(let n=0;n<Js;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e.push("STFGOD0","STFDEAD0"),e})();function g4(){let e=["STBAR","STARMS","STTPRCNT","STTMINUS","STFB0","STFDEAD0","STFGOD0"];for(let t=0;t<10;t++)e.push(`STTNUM${t}`,`STYSNUM${t}`);for(let t=2;t<=7;t++)e.push(`STGNUM${t}`);for(let t=0;t<6;t++)e.push(`STKEYS${t}`);for(let t=0;t<5;t++){for(let n=0;n<3;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e}var f4=168;function b4(e){let t=Math.max(0,Math.min(Math.trunc(e),100));return Math.min($s-1,Math.floor((100-t)*$s/101))}function no(e){return b4(e)*h4}function Ti(e,t,n,r,o,a){let i=Math.trunc(t),s=i<0,l=Math.abs(i),c=n;do e.push({name:`${o}${l%10}`,x:c-a,y:r,sid:6}),c-=a,l=Math.floor(l/10);while(l>0);s&&o==="STTNUM"&&e.push({name:"STTMINUS",x:c-8,y:r,sid:6})}function GS(e){return e.health<=0?"STFDEAD0":e.cheatGod||e.powers[0]>0?"STFGOD0":`STFST${b4(e.health)}1`}function v4(e={}){let t=e.random??j1,n=1,r=0,o=0,a=-1,i=100,s=Array.from({length:9},(p,m)=>m===0||m===1);function l(p){r=0,o=0,a=-1,p?(i=p.health,s=p.weaponOwned.map(Boolean),p.health<=0?n=s4:p.cheatGod||p.powers[0]>0?n=Dc:n=no(p.health)+1):(i=100,s=Array.from({length:9},(m,v)=>v===0||v===1),n=1)}function c(p){let m=t();if(o<10&&p.health<=0&&(o=9,n=s4,r=1),o<9&&p.bonusCount>0){let v=!1;for(let _=0;_<p.weaponOwned.length;_++){let h=!!p.weaponOwned[_];!!s[_]!==h&&(v=!0,s[_]=h)}v&&(o=8,r=OS,n=no(p.health)+S4)}if(o<8&&p.damageCount>0&&p.attacker&&p.mo&&p.attacker!==p.mo)if(i-p.health>u4)o=8,r=c4,n=no(p.health)+Oc;else{o=7;let v=$t(p.mo.x,p.mo.y,p.attacker.x,p.attacker.y),_=p.mo.angle>>>0,h=v-_>>>0,f=h>Sn?-h>>>0:h;r=l4,n=no(p.health),f<uo?n+=Rc:h>Sn?n+=Ic:n+=Ic+1}o<7&&p.damageCount>0&&(i-p.health>u4?(o=7,r=c4,n=no(p.health)+Oc):(o=6,r=l4,n=no(p.health)+Rc)),o<6&&(p.attackDown?a===-1?a=FS:--a===0&&(o=5,n=no(p.health)+Rc,r=1,a=1):a=-1),o<5&&(p.cheatGod||p.powers[0]>0)&&(o=4,n=Dc,r=1),r===0&&(n=no(p.health)+(m>>>0)%Js,r=DS,o=0),r--,i=p.health}function u(){return US[n]??"STFST01"}function d(p,m=1){return HS(p,u(),m)}return{reset:l,tick:c,faceLump:u,build:d}}function HS(e,t,n=1){let r=typeof t=="string"?t:void 0,o=typeof t=="number"?t:n,a=[];for(let d of s1(o,!0,128,32))a.push({name:Xs,x:d.x,y:d.y});a.push({name:"STBAR",x:0,y:f4}),a.push({name:"STARMS",x:104,y:f4});let i=BS(e);i>=0&&Ti(a,Math.max(0,Math.trunc(e.ammo[i])),44,171,"STTNUM",14),Ti(a,Math.max(0,Math.trunc(e.health)),90,171,"STTNUM",14),a.push({name:"STTPRCNT",x:90,y:171}),Ti(a,Math.max(0,Math.trunc(e.armorPoints)),221,171,"STTNUM",14),a.push({name:"STTPRCNT",x:221,y:171});let s=[111,123,135,111,123,135],l=[172,172,172,182,182,182];for(let d=0;d<6;d++){let p=e.weaponOwned[d+1]?"STYSNUM":"STGNUM";a.push({name:`${p}${d+2}`,x:s[d],y:l[d]})}a.push({name:r??GS(e),x:143,y:168});let c=[173,179,191,185];for(let d=0;d<4;d++)Ti(a,Math.max(0,Math.trunc(e.ammo[d])),288,c[d],"STYSNUM",4),Ti(a,Math.max(0,Math.trunc(e.maxAmmo[d])),314,c[d],"STYSNUM",4);let u=[171,181,191];for(let d=0;d<3;d++)e.cards[d+3]?a.push({name:`STKEYS${d+3}`,x:239,y:u[d]}):e.cards[d]&&a.push({name:`STKEYS${d}`,x:239,y:u[d]});return a}function BS(e){let t=St[e.readyWeapon].ammo;return t===wt.am_noammo?-1:t}var x4=["Gamma correction OFF","Gamma correction level 1","Gamma correction level 2","Gamma correction level 3","Gamma correction level 4"],WS=[new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255]),new Uint8Array([2,4,5,7,8,10,11,12,14,15,16,18,19,20,21,23,24,25,26,27,29,30,31,32,33,34,36,37,38,39,40,41,42,44,45,46,47,48,49,50,51,52,54,55,56,57,58,59,60,61,62,63,64,65,66,67,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,163,164,165,166,167,168,169,170,171,172,173,174,175,175,176,177,178,179,180,181,182,183,184,185,186,186,187,188,189,190,191,192,193,194,195,196,196,197,198,199,200,201,202,203,204,205,205,206,207,208,209,210,211,212,213,214,214,215,216,217,218,219,220,221,222,222,223,224,225,226,227,228,229,230,230,231,232,233,234,235,236,237,237,238,239,240,241,242,243,244,245,245,246,247,248,249,250,251,252,252,253,254,255]),new Uint8Array([4,7,9,11,13,15,17,19,21,22,24,26,27,29,30,32,33,35,36,38,39,40,42,43,45,46,47,48,50,51,52,54,55,56,57,59,60,61,62,63,65,66,67,68,69,70,72,73,74,75,76,77,78,79,80,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,133,134,135,136,137,138,139,140,141,142,143,144,144,145,146,147,148,149,150,151,152,153,153,154,155,156,157,158,159,160,160,161,162,163,164,165,166,166,167,168,169,170,171,172,172,173,174,175,176,177,178,178,179,180,181,182,183,183,184,185,186,187,188,188,189,190,191,192,193,193,194,195,196,197,197,198,199,200,201,201,202,203,204,205,206,206,207,208,209,210,210,211,212,213,213,214,215,216,217,217,218,219,220,221,221,222,223,224,224,225,226,227,228,228,229,230,231,231,232,233,234,235,235,236,237,238,238,239,240,241,241,242,243,244,244,245,246,247,247,248,249,250,251,251,252,253,254,254,255]),new Uint8Array([8,12,16,19,22,24,27,29,31,34,36,38,40,41,43,45,47,49,50,52,53,55,57,58,60,61,63,64,65,67,68,70,71,72,74,75,76,77,79,80,81,82,84,85,86,87,88,90,91,92,93,94,95,96,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,160,160,161,162,163,164,165,165,166,167,168,169,169,170,171,172,173,173,174,175,176,176,177,178,179,180,180,181,182,183,183,184,185,186,186,187,188,189,189,190,191,192,192,193,194,195,195,196,197,197,198,199,200,200,201,202,202,203,204,205,205,206,207,207,208,209,210,210,211,212,212,213,214,214,215,216,216,217,218,219,219,220,221,221,222,223,223,224,225,225,226,227,227,228,229,229,230,231,231,232,233,233,234,235,235,236,237,237,238,238,239,240,240,241,242,242,243,244,244,245,246,246,247,247,248,249,249,250,251,251,252,253,253,254,254,255]),new Uint8Array([16,23,28,32,36,39,42,45,48,50,53,55,57,60,62,64,66,68,69,71,73,75,76,78,80,81,83,84,86,87,89,90,92,93,94,96,97,98,100,101,102,103,105,106,107,108,109,110,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,159,160,161,162,163,163,164,165,166,166,167,168,169,169,170,171,172,172,173,174,175,175,176,177,177,178,179,180,180,181,182,182,183,184,184,185,186,187,187,188,189,189,190,191,191,192,193,193,194,195,195,196,196,197,198,198,199,200,200,201,202,202,203,203,204,205,205,206,207,207,208,208,209,210,210,211,211,212,213,213,214,214,215,216,216,217,217,218,219,219,220,220,221,221,222,223,223,224,224,225,225,226,227,227,228,228,229,229,230,230,231,232,232,233,233,234,234,235,235,236,236,237,237,238,239,239,240,240,241,241,242,242,243,243,244,244,245,245,246,246,247,247,248,248,249,249,250,250,251,251,252,252,253,254,254,255,255])];function VS(e,t=0,n=14){let r=Math.min(n,Math.floor(e.length/768)),o=Math.max(0,Math.min(4,Math.round(t))),a=WS[o],i=new Uint8Array(r*256*4);for(let s=0;s<r*256;s++)i[s*4+0]=a[e[s*3+0]],i[s*4+1]=a[e[s*3+1]],i[s*4+2]=a[e[s*3+2]],i[s*4+3]=255;return i}function _4(e,t){let n=t.lump("PLAYPAL"),r=t.lump("COLORMAP");if(n.length<14*256*3)throw new Error(`PLAYPAL too small: ${n.length}`);if(r.length<34*256)throw new Error(`COLORMAP too small: ${r.length}`);let o=e.createTexture({label:"PLAYPAL",size:[256,14],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});function a(s){let l=VS(n,s,14);e.queue.writeTexture({texture:o},l,{bytesPerRow:256*4,rowsPerImage:14},[256,14])}a(0);let i=e.createTexture({label:"COLORMAP",size:[256,34],format:"r8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:i},r.subarray(0,34*256),{bytesPerRow:256,rowsPerImage:34},[256,34]),{paletteTex:o,colormapTex:i,setGamma:a}}var Ma="__HOLIDAY_BANNER__",el="Happy Holidays!";var ZS=/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;function Lo(e){if(typeof e!="string")return null;let t=e.replace(ZS," ").replace(/\s+/g," ").trim();return t?t.length<=64?t:t.slice(0,64).trimEnd()||null:null}function P4(e){let t=new URLSearchParams(e),n=t.get("greeting")??t.get("holidayGreeting")??t.get("message");n===null&&t.forEach((o,a)=>{if(n!==null)return;let i=a.toLowerCase();(i==="greeting"||i==="holidaygreeting"||i==="message")&&(n=o)});let r=Lo(n);return r?{greeting:r,explicit:!0}:{greeting:null,explicit:!1}}function A4(e,t){let n=Lo(t);return!e&&!n?{visible:!1,text:el}:{visible:!0,text:n??el}}function zS(e){let t=(Lo(e)??el).toUpperCase();if(t.length<=17)return[t];let n=t.split(" ").filter(Boolean);if(n.length<=1){let a=Math.ceil(t.length/2);return[t.slice(0,a),t.slice(a)]}let r=1,o=1/0;for(let a=1;a<n.length;a++){let i=n.slice(0,a).join(" ").length,s=n.slice(a).join(" ").length,l=Math.abs(i-s);l<o&&(o=l,r=a)}return[n.slice(0,r).join(" "),n.slice(r).join(" ")]}function T4(){return{width:256,height:58,leftOffset:0,topOffset:0,data:new Uint8Array(256*58*2)}}function y4(e,t,n,r,o){e.save(),e.translate(t,n),e.scale(o*r,r);let a=(s,l,c)=>{e.save(),e.rotate(s),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(l*.28,-c*1.15,l*.52,-c*.55),e.quadraticCurveTo(l*.72,-c*.95,l,0),e.quadraticCurveTo(l*.72,c*.95,l*.52,c*.55),e.quadraticCurveTo(l*.28,c*1.15,0,0),e.closePath();let u=e.createLinearGradient(0,-c,l,c);u.addColorStop(0,"#125a24"),u.addColorStop(.5,"#1d8c37"),u.addColorStop(1,"#0b3d17"),e.fillStyle=u,e.fill(),e.lineWidth=2.6,e.strokeStyle="#051a0a",e.stroke(),e.beginPath(),e.moveTo(4,0),e.lineTo(l*.85,0),e.lineWidth=1.6,e.strokeStyle="#6fe07c",e.stroke(),e.restore()};a(-.52,40,14),a(.42,36,13),a(2.35,32,12);let i=[[-2,-2,7.2],[7,3,6.6],[-6,6,6.2]];for(let[s,l,c]of i){let u=e.createRadialGradient(s-c*.3,l-c*.3,c*.15,s,l,c);u.addColorStop(0,"#ff9a8a"),u.addColorStop(.35,"#e81818"),u.addColorStop(1,"#5e0404"),e.beginPath(),e.arc(s,l,c,0,Math.PI*2),e.fillStyle=u,e.fill(),e.lineWidth=2,e.strokeStyle="#1f0202",e.stroke()}e.restore()}function w4(e,t="upscaled"){let n=Lo(e)??el,r=zS(n),o=document.createElement("canvas");o.width=1024,o.height=232;let a=o.getContext("2d");a.clearRect(0,0,o.width,o.height);let s=o.width-56*2,l=r.length>1,u=l?82:124,d=w=>`900 ${w}px "Impact", "Arial Narrow", "Arial Black", "Helvetica Neue", sans-serif`;a.font=d(u);let p=1;for(let w of r)p=Math.max(p,a.measureText(w).width);p>s&&(u=Math.max(28,Math.floor(u*(s/p))));let m=Math.round(u*1.04),v=l?m*1.92:u*.96,_=Math.round((o.height-v)*.5+u*.78);a.save();let h=a.createRadialGradient(o.width*.5,o.height*.48,20,o.width*.5,o.height*.48,o.width*.48);h.addColorStop(0,"rgba(32, 6, 4, 0.48)"),h.addColorStop(.65,"rgba(18, 4, 2, 0.22)"),h.addColorStop(1,"rgba(0, 0, 0, 0.0)"),a.fillStyle=h,a.fillRect(0,0,o.width,o.height),a.restore();let f=(w,C)=>{a.save(),a.font=d(u),a.textAlign="center",a.textBaseline="alphabetic",a.lineJoin="miter",a.miterLimit=3;let L=[...w],W=L.map(Z=>a.measureText(Z).width),Q=Math.max(2,u*.035),he=W.reduce((Z,te)=>Z+te,0)+Math.max(0,L.length-1)*Q,ne=he>s?s/he:1,K=-u*.78,k=u*.04,I=o.width*.5,A=(Z,te,Se,D,ie,ue=!1)=>{let ke=I-he*ne*.5;for(let Ie=0;Ie<L.length;Ie++){let Ke=L[Ie],Me=W[Ie]*ne,R=ke+Me*.5,V=L.length>1?Ie/(L.length-1)*2-1:0,j=1+V*V*(l?.08:.14),Pe=V*V*(l?4:9);a.save(),a.translate(R+Z,C+te+Pe),a.scale(ne,j),ue&&(a.beginPath(),a.rect(-Me*.8/ne,K-u*.1,Me*1.6/ne,u*.21),a.clip()),D&&ie>0&&(a.strokeStyle=D,a.lineWidth=ie/Math.max(.5,ne),a.strokeText(Ke,0,0)),Se&&(a.fillStyle=Se,a.fillText(Ke,0,0)),a.restore(),ke+=Me+Q*ne}};A(9,13,"rgba(0, 0, 0, 0.85)","rgba(0, 0, 0, 0.85)",Math.max(10,u*.14));let Y=l?7:10;for(let Z=Y;Z>=1;Z--){let te=Math.round(28+(Y-Z)*7),Se=Math.round(te*1.45),D=`rgb(${Math.min(130,Se)}, ${Math.round(te*.68)}, ${Math.round(te*.42)})`;A(Z*.55,Z*1.15,D,"#120604",Math.max(6,u*.085))}A(0,0,null,"#090a12",Math.max(8,u*.11));let ge=a.createLinearGradient(0,K,0,k);ge.addColorStop(0,"#c8e4ff"),ge.addColorStop(.14,"#5a94d8"),ge.addColorStop(.36,"#234c8c"),ge.addColorStop(.47,"#111d34"),ge.addColorStop(.53,"#ffe052"),ge.addColorStop(.68,"#f06814"),ge.addColorStop(.86,"#d41a14"),ge.addColorStop(1,"#780808"),A(0,0,ge,null,0);let be=a.createLinearGradient(0,K,0,k);be.addColorStop(0,"rgba(255, 255, 255, 0.78)"),be.addColorStop(.42,"rgba(130, 195, 255, 0.42)"),be.addColorStop(.54,"rgba(255, 232, 118, 0.62)"),be.addColorStop(1,"rgba(255, 96, 48, 0.30)"),A(0,-1.5,null,be,Math.max(2.4,u*.025));let Ee=a.createLinearGradient(0,K-u*.04,0,K+u*.14);return Ee.addColorStop(0,"rgba(255, 255, 255, 0.96)"),Ee.addColorStop(.55,"rgba(224, 244, 255, 0.78)"),Ee.addColorStop(1,"rgba(140, 195, 240, 0.00)"),A(0,-1.5,Ee,"rgba(255, 255, 255, 0.45)",Math.max(1.2,u*.012),!0),a.restore(),Math.min(s,he*ne)},S=s;for(let w=0;w<r.length;w++){let C=f(r[w],_+w*m);w===0&&(S=C)}let g=Math.min(o.width*.5-56,S*.5+10),b=Math.max(38,_-u*.72);if(y4(a,o.width*.5-g,b,l?.95:1.15,1),y4(a,o.width*.5+g,b,l?.95:1.15,-1),t==="upscaled")return o;let P=document.createElement("canvas");P.width=256,P.height=58;let N=P.getContext("2d");N.imageSmoothingEnabled=!0,N.imageSmoothingQuality="high",N.drawImage(o,0,0,P.width,P.height);let E=N.getImageData(0,0,P.width,P.height),M=E.data;for(let w=0;w<M.length;w+=4)M[w+3]<108?(M[w]=0,M[w+1]=0,M[w+2]=0,M[w+3]=0):(M[w+0]=Math.min(255,Math.round(M[w+0]/8)*8),M[w+1]=Math.min(255,Math.round(M[w+1]/8)*8),M[w+2]=Math.min(255,Math.round(M[w+2]/8)*8),M[w+3]=255);return N.putImageData(E,0,0),P}var Ea=16,$S=-32,M4=80,E4=54,L4=180,Uc="empty slot",tl=`you can't save if you aren't playing!

press a key.`,QS=`you haven't picked a quicksave slot yet!

press a key.`,JS=`could not save game!
storage unavailable.

press a key.`,eg=`could not load saved game!

press a key.`,tg=`are you sure? this skill level
isn't even remotely fair.

press y or n.`,Gc=[`please don't leave, there's more
demons to toast!`,`let's beat it -- this is turning
into a bloodbath!`,`i wouldn't leave if i were you.
dos is much worse.`,`you're trying to say you like dos
better than me, right?`,`don't leave yet -- there's a
demon around that corner!`,`ya know, next time you come in here
i'm gonna toast ya.`,"go ahead and leave. see if i care.",`are you sure you want to
quit this great game?`],Hc=["sfx_pldeth","sfx_dmpain","sfx_popain","sfx_slop","sfx_telept","sfx_posit1","sfx_posit3","sfx_sgtatk"],ng=`are you sure you want to end the game?

press y or n.`,rg=`this is the shareware version of doom.

you need to order the entire trilogy.

press a key.`,og="(press y to quit)",ag=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock"]);function C4(){return["M_DOOM","M_NEWG","M_SKILL","M_EPISOD","M_EPI1","M_EPI2","M_EPI3","M_EPI4","M_NGAME","M_OPTION","M_LOADG","M_SAVEG","M_RDTHIS","M_QUITG","M_LGTTL","M_SGTTL","M_LSLEFT","M_LSCNTR","M_LSRGHT","M_ENDGAM","M_PAUSE","M_JKILL","M_ROUGH","M_HURT","M_ULTRA","M_NMARE","M_SKULL1","M_SKULL2","M_OPTTTL","M_MESSG","M_MSGON","M_MSGOFF","M_DETAIL","M_GDHIGH","M_GDLOW","M_SCRNSZ","M_MSENS","M_SVOL","M_SFXVOL","M_MUSVOL","M_THERML","M_THERMM","M_THERMR","M_THERMO","HELP1","HELP2","HELP"]}var Fn=(e,t,n)=>e<t?t:e>n?n:e;function ig(e,t){let n=0;for(let r of e.toUpperCase()){let o=r.charCodeAt(0);if(o<33||o>95){n+=4;continue}let a=t?.get(`STCFN${String(o).padStart(3,"0")}`);n+=a?a.width:7}return n}function sg(e,t){let n=e.split(`
`),r=(t?.get("STCFN033")?.height??7)+2,o=n.length*r,a=Math.floor(100-o/2),i=[];for(let s of n){if(s.length>0){let l=Math.floor(160-ig(s,t)/2);if(t)i.push(...Ln(t,s,l,a));else{let c=l;for(let u of s.toUpperCase()){let d=u.charCodeAt(0);if(d<33||d>95){c+=4;continue}i.push({name:`STCFN${String(d).padStart(3,"0")}`,x:c,y:a}),c+=7}}}a+=r}return i}var nl=class{constructor(t,n){this.hooks=t;let r=fs({...cr,...n});this.sfxVol=r.sfxVol,this.musVol=r.musVol,this.screenSize=r.screenSize,this.messagesOn=r.messagesOn,this.detail=r.detail,this.gamma=r.gamma;let o=n?.mouseSens;typeof o=="number"&&Number.isFinite(o)&&(this.mouseSens=sr(o));let a=c=>t.hasLump?t.hasLump(c):!0,i=a("HELP1")?"HELP1":a("HELP")?"HELP":"CREDIT",s=i==="HELP1"&&a("HELP2");this.readDef2={id:"read2",x:280,y:185,lastOn:0,readLump:"HELP2",items:[{lump:"",action:()=>this.finishReadThis()}]},this.readDef1={id:"read1",x:280,y:185,lastOn:0,readLump:i,items:[{lump:"",action:()=>{s?this.push(this.readDef2):this.finishReadThis()}}]},this.skillDef={id:"skill",titles:[{lump:"M_NEWG",x:96,y:14},{lump:"M_SKILL",x:54,y:38}],x:48,y:63,lastOn:2,items:[{lump:"M_JKILL",alphaKey:"i",action:()=>this.chooseSkill(0)},{lump:"M_ROUGH",alphaKey:"h",action:()=>this.chooseSkill(1)},{lump:"M_HURT",alphaKey:"h",action:()=>this.chooseSkill(2)},{lump:"M_ULTRA",alphaKey:"u",action:()=>this.chooseSkill(3)},{lump:"M_NMARE",alphaKey:"n",action:()=>this.chooseSkill(4)}]};let l=[{lump:"M_EPI1",alphaKey:"k",action:()=>this.chooseEpisode(1)},{lump:"M_EPI2",alphaKey:"t",action:()=>this.chooseEpisode(2)},{lump:"M_EPI3",alphaKey:"i",action:()=>this.chooseEpisode(3)}];t.hasLump?.("M_EPI4")&&t.hasEpisode?.(4)&&l.push({lump:"M_EPI4",alphaKey:"t",action:()=>this.chooseEpisode(4)}),this.episodeDef={id:"episode",titles:[{lump:"M_EPISOD",x:54,y:38}],x:48,y:63,lastOn:0,items:l},this.soundDef={id:"sound",titles:[{lump:"M_SVOL",x:60,y:38}],x:80,y:64,lastOn:0,items:[{lump:"M_SFXVOL",alphaKey:"s",slider:{value:()=>this.sfxVol,width:16,move:c=>this.setSfx(this.sfxVol+c),set:c=>this.setSfx(c)}},{lump:"M_MUSVOL",alphaKey:"m",slider:{value:()=>this.musVol,width:16,move:c=>this.setMus(this.musVol+c),set:c=>this.setMus(c)}}]},this.optionsDef={id:"options",titles:[{lump:"M_OPTTTL",x:108,y:15}],x:60,y:37,lastOn:0,items:[{lump:"M_ENDGAM",alphaKey:"e",action:()=>this.triggerEndGame(!0)},{lump:"M_MESSG",alphaKey:"m",indicator:()=>this.messagesOn?"M_MSGON":"M_MSGOFF",indicatorX:122,isToggle:!0,action:()=>this.toggleMessages(!0)},{lump:"M_DETAIL",alphaKey:"g",indicator:()=>this.detail?"M_GDLOW":"M_GDHIGH",indicatorX:178,isToggle:!0,action:()=>this.toggleDetail(!0)},{lump:"M_SCRNSZ",alphaKey:"s",slider:{value:()=>this.screenSize,width:9,move:c=>this.setScreen(this.screenSize+c),set:c=>this.setScreen(c)}},{lump:"M_MSENS",alphaKey:"m",slider:{value:()=>this.mouseSens,width:$l,move:c=>this.setSens(this.mouseSens+c),set:c=>this.setSens(c),valueText:()=>M1(this.mouseSens)}},{lump:"M_SVOL",alphaKey:"s",action:()=>this.push(this.soundDef)}]},this.loadDef={id:"load",titles:[{lump:"M_LGTTL",x:72,y:28}],x:M4,y:E4,lastOn:0,isSaveLoad:!0,items:Array.from({length:tr},(c,u)=>({action:()=>this.loadSelect(u)}))},this.saveDef={id:"save",titles:[{lump:"M_SGTTL",x:72,y:28}],x:M4,y:E4,lastOn:0,isSaveLoad:!0,items:Array.from({length:tr},(c,u)=>({action:()=>this.saveSelect(u)}))},this.mainDef={id:"main",titles:[{lump:"M_DOOM",x:94,y:2}],x:97,y:64,lastOn:0,items:[{lump:"M_NGAME",alphaKey:"n",action:()=>this.push(this.episodeDef)},{lump:"M_OPTION",alphaKey:"o",action:()=>this.push(this.optionsDef)},{lump:"M_LOADG",alphaKey:"l",action:()=>this.openLoadMenu()},{lump:"M_SAVEG",alphaKey:"s",action:()=>this.openSaveMenu()},{lump:"M_RDTHIS",alphaKey:"r",action:()=>this.push(this.readDef1)},{lump:"M_QUITG",alphaKey:"q",action:()=>this.triggerQuitGame(!0)}]},t.setSfxVolume?.(this.sfxVol/15),t.setMusicVolume?.(this.musVol/15),t.setMouseSens?.(this.mouseSens),t.setScreenSize?.(this.screenSize),t.setStatusBar?.(this.screenSize<8),t.setMessages?.(this.messagesOn),t.setDetail?.(this.detail),t.setGamma?.(this.gamma)}active=!1;stack=[];itemOn=0;skullTic=0;whichSkull=0;chosenEpisode=1;modal=null;sfxVol;musVol;screenSize;mouseSens=zr;messagesOn;detail;gamma;saveStrings=Array.from({length:tr},()=>Uc);slotOccupied=Array.from({length:tr},()=>!1);saveStringEnter=!1;saveSlot=0;saveOldString="";quickSaveSlot=-1;mainDef;episodeDef;skillDef;optionsDef;soundDef;loadDef;saveDef;readDef1;readDef2;get modalActive(){return this.modal!==null}get modalMessage(){return this.modal?.text??null}get modalNeedsInput(){return this.modal?.needsInput??!1}get messageText(){return this.modal?.text??null}get currentMenuId(){return this.active&&this.stack.length>0?this.current.id:null}get isReadPage(){return this.active&&this.stack.length>0&&!!this.current.readLump}get selectedIndex(){return this.itemOn}get skullFrame(){return this.whichSkull}isTyping(){return this.saveStringEnter}get activeSaveSlot(){return this.saveSlot}get activeSaveString(){return this.saveStrings[this.saveSlot]??""}get activeSaveSlotOccupied(){return!!this.slotOccupied[this.saveSlot]}hasMessage(){return this.modal!==null}currentMessage(){return this.modal?.text??null}slotLabels(){return this.saveStrings}commitSaveString(t,n){if(!this.saveStringEnter)return!1;let r="";for(let a of t.toUpperCase()){let i=a.charCodeAt(0);(i===32||i>=33&&i<=95)&&r.length<_a&&Qs(n,r+a)<=L4&&(r+=a)}this.saveStringEnter=!1;let o=r.trim();return o.length>0?(this.saveStrings[this.saveSlot]=o,this.doSave(this.saveSlot,o),!0):(this.saveStrings[this.saveSlot]=this.saveOldString,z(null,"sfx_swtchx"),!1)}cancelSaveString(){this.saveStringEnter&&(this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,z(null,"sfx_swtchx"))}get mouseSensitivity(){return this.mouseSens}syncMouseSens(t){this.mouseSens=sr(t)}getOptions(){return{sfxVol:this.sfxVol,musVol:this.musVol,screenSize:this.screenSize,messagesOn:this.messagesOn,detail:this.detail,gamma:this.gamma}}notifyOptions(){this.hooks.onOptionsChange?.(this.getOptions())}syncActive(t){t!==this.active&&this.hooks.onActiveChange?.(this.active)}setSfx(t){this.sfxVol=Fn(t,0,15),this.hooks.setSfxVolume?.(this.sfxVol/15),this.notifyOptions()}setMus(t){this.musVol=Fn(t,0,15),this.hooks.setMusicVolume?.(this.musVol/15),this.notifyOptions()}setSens(t){this.mouseSens=sr(t),this.hooks.setMouseSens?.(this.mouseSens)}setScreen(t){this.screenSize=Fn(t,0,8),this.hooks.setScreenSize?.(this.screenSize),this.hooks.setStatusBar?.(this.screenSize<8),this.notifyOptions()}adjustScreenSize(t){let n=this.screenSize;this.setScreen(this.screenSize+t),this.screenSize!==n&&z(null,"sfx_stnmov")}toggleMessages(t=!1){this.messagesOn=!this.messagesOn,this.hooks.setMessages?.(this.messagesOn),this.hooks.showMessage?.(this.messagesOn?"Messages ON":"Messages OFF",!0),z(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}toggleDetail(t=!1){this.detail^=1,this.hooks.setDetail?.(this.detail),this.hooks.showMessage?.(this.detail?"Low detail":"High detail",!0),z(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}cycleGamma(){return this.gamma=(this.gamma+1)%5,this.hooks.setGamma?.(this.gamma),this.hooks.showMessage?.(x4[this.gamma],!0),this.notifyOptions(),this.gamma}canSaveNow(){return this.hooks.canSave?this.hooks.canSave():!1}readSaveStrings(){let t=this.hooks.getSaveSlots?.()??[];for(let n=0;n<tr;n++){let r=t[n];r&&r.length>0?(this.saveStrings[n]=r,this.slotOccupied[n]=!0):(this.saveStrings[n]=Uc,this.slotOccupied[n]=!1)}}openLoadMenu(){this.readSaveStrings(),this.push(this.loadDef)}openSaveMenu(){if(!this.canSaveNow()){z(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}this.readSaveStrings(),this.push(this.saveDef)}openSaveMenuFromHotkey(){if(!this.canSaveNow()){z(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=Fn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.hooks.onOpen?.(),z(null,"sfx_swtchn"),this.syncActive(t)}openLoadMenuFromHotkey(){this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.loadDef],this.itemOn=Fn(this.loadDef.lastOn,0,this.loadDef.items.length-1),this.hooks.onOpen?.(),z(null,"sfx_swtchn"),this.syncActive(t)}quickSave(){if(!this.canSaveNow()){z(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}if(this.readSaveStrings(),this.quickSaveSlot<0){let n=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=Fn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.quickSaveSlot=-2,this.hooks.onOpen?.(),z(null,"sfx_swtchn"),this.syncActive(n);return}let t=this.saveStrings[this.quickSaveSlot];this.startModal(`quicksave over your game named

'${t}'?

press y or n.`,!0,this.active,()=>this.doSave(this.quickSaveSlot,t))}quickLoad(){if(this.readSaveStrings(),this.quickSaveSlot<0||!this.slotOccupied[this.quickSaveSlot]){z(null,"sfx_oof"),this.startModal(QS,!1,this.active);return}let t=this.quickSaveSlot,n=this.saveStrings[t];this.startModal(`do you want to quickload the game named

'${n}'?

press y or n.`,!0,this.active,()=>this.loadSelect(t))}saveSelect(t){if(!this.canSaveNow()){z(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}this.saveStringEnter=!0,this.saveSlot=t,this.saveOldString=this.saveStrings[t],this.slotOccupied[t]||(this.saveStrings[t]=""),z(null,"sfx_pistol")}doSave(t,n){if(!(this.hooks.saveGame?this.hooks.saveGame(t,n):!1)){this.saveStrings[t]=this.saveOldString||Uc,z(null,"sfx_oof"),this.startModal(JS,!1,this.active);return}this.saveStrings[t]=n,this.slotOccupied[t]=!0,this.saveDef.lastOn=t,this.quickSaveSlot===-2&&(this.quickSaveSlot=t),z(null,"sfx_pistol"),this.close()}loadSelect(t){if(!this.slotOccupied[t]){z(null,"sfx_oof");return}if(!(this.hooks.loadGame?this.hooks.loadGame(t):!1)){this.readSaveStrings(),z(null,"sfx_oof"),this.startModal(eg,!1,this.active);return}this.loadDef.lastOn=t,z(null,"sfx_pistol"),this.close()}open(){let t=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[this.mainDef],this.itemOn=Fn(this.mainDef.lastOn,0,this.mainDef.items.length-1),this.hooks.onOpen?.(),z(null,"sfx_swtchn"),this.syncActive(t)}close(){let t=this.active;this.stack.length>0&&!this.current.readLump&&(this.current.lastOn=this.itemOn),this.active=!1,this.saveStringEnter=!1,this.modal=null,this.stack=[],this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.syncActive(t)}openDirect(t){let n=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[t],this.itemOn=Fn(t.lastOn,0,t.items.length-1),this.hooks.onOpen?.(),z(null,"sfx_swtchn"),this.syncActive(n)}get current(){return this.stack[this.stack.length-1]}push(t){this.stack.length>0&&(this.current.lastOn=this.itemOn),this.stack.push(t),this.itemOn=Fn(t.lastOn,0,t.items.length-1),z(null,"sfx_pistol")}pop(){if(z(null,"sfx_swtchx"),this.stack.length>1){let t=this.stack.pop();t.readLump||(t.lastOn=this.itemOn),t===this.saveDef&&this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.itemOn=Fn(this.current.lastOn,0,this.current.items.length-1)}else this.stack.length===1&&(this.current.lastOn=this.itemOn),this.close()}finishReadThis(){for(z(null,"sfx_pistol");this.stack.length>0&&this.current.readLump;)this.stack.pop();this.stack.length>0?this.itemOn=Fn(this.current.lastOn,0,this.current.items.length-1):this.close()}startModal(t,n,r,o){let a=this.active;this.active=!0,this.modal={text:t,needsInput:n,prevMenuActive:r,onYes:o},this.hooks.onOpen?.(),this.syncActive(a)}chooseEpisode(t){if(!(this.hooks.hasEpisode?this.hooks.hasEpisode(t):t===1)){z(null,"sfx_pistol"),this.startModal(rg,!1,!0);return}this.chosenEpisode=t,this.push(this.skillDef)}chooseSkill(t){if(this.skillDef.lastOn=t,t===cn){z(null,"sfx_pistol"),this.startModal(tg,!0,!0,()=>{this.close(),this.hooks.newGame(cn,this.chosenEpisode)});return}z(null,"sfx_pistol"),this.close(),this.hooks.newGame(t,this.chosenEpisode)}triggerEndGame(t){if(!(this.hooks.isInGame?this.hooks.isInGame():!0)){z(null,"sfx_oof");return}z(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(ng,!0,t,()=>{z(null,"sfx_swtchx"),this.close(),this.hooks.endGame?.()})}triggerQuitGame(t){let n=this.hooks.random??Math.random,r=Math.floor(n()*Gc.length)%Gc.length,o=`${Gc[r]}

${og}`;z(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(o,!0,t,()=>{let a=Math.floor(n()*Hc.length)%Hc.length;z(null,Hc[a]),this.close(),this.hooks.quitGame?.()})}tick(){!this.active||this.modal||++this.skullTic>=8&&(this.skullTic=0,this.whichSkull^=1)}key(t,n,r){if(this.saveStringEnter){if(t==="Escape")return this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,z(null,"sfx_swtchx"),!0;if(t==="Enter"||t==="NumpadEnter"){this.saveStringEnter=!1;let s=this.saveStrings[this.saveSlot];return s.trim().length>0?this.doSave(this.saveSlot,s):(this.saveStrings[this.saveSlot]=this.saveOldString,z(null,"sfx_swtchx")),!0}if(t==="Backspace"){let s=this.saveStrings[this.saveSlot];return s.length>0&&(this.saveStrings[this.saveSlot]=s.slice(0,-1)),!0}let i=n&&n.length===1?n.toUpperCase():"";if(i){let s=i.charCodeAt(0);if(s===32||s>=33&&s<=95){let l=this.saveStrings[this.saveSlot];l.length<_a&&Qs(r,l+i)<=L4&&(this.saveStrings[this.saveSlot]=l+i)}}return!0}if(this.modal){let i=this.modal;if(i.needsInput){let s=(n??"").toLowerCase();return t==="KeyY"||s==="y"?(this.modal=null,i.onYes?.(),this.active&&!i.prevMenuActive&&this.close(),!0):((t==="KeyN"||s==="n"||t==="Escape")&&(this.modal=null,z(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0)}else return js(t)||ag.has(t)||(this.modal=null,z(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0}switch(t){case"F2":return this.openSaveMenuFromHotkey(),!0;case"F3":return this.openLoadMenuFromHotkey(),!0;case"F6":return this.quickSave(),!0;case"F9":return this.quickLoad(),!0}if(!this.active)switch(t){case"Escape":return this.open(),!0;case"F1":return this.openDirect(this.readDef1),!0;case"F4":return this.openDirect(this.soundDef),!0;case"F5":return this.toggleDetail(!1),!0;case"F7":return this.triggerEndGame(!1),!0;case"F8":return this.toggleMessages(!1),!0;case"F10":return this.triggerQuitGame(!1),!0;case"F11":return this.cycleGamma(),!0;default:return!1}if(t==="F11")return this.cycleGamma(),!0;if(this.current.readLump)switch(t){case"Enter":case"NumpadEnter":case"Space":return this.current.items[0].action?.(this),!0;case"Escape":case"Backspace":return this.pop(),!0;default:return!0}let o=this.current.items,a=o[this.itemOn];switch(t){case"ArrowDown":return this.itemOn=(this.itemOn+1)%o.length,this.current.lastOn=this.itemOn,z(null,"sfx_pstop"),!0;case"ArrowUp":return this.itemOn=(this.itemOn+o.length-1)%o.length,this.current.lastOn=this.itemOn,z(null,"sfx_pstop"),!0;case"ArrowLeft":return a.slider?(a.slider.move(-1),z(null,"sfx_stnmov")):a.isToggle&&a.action&&(a.action(this),z(null,"sfx_stnmov")),!0;case"ArrowRight":return a.slider?(a.slider.move(1),z(null,"sfx_stnmov")):a.isToggle&&a.action&&(a.action(this),z(null,"sfx_stnmov")),!0;case"Enter":case"NumpadEnter":case"Space":return a.action?(a.action(this),a.isToggle&&z(null,"sfx_pistol")):a.slider&&(a.slider.move(1),z(null,"sfx_stnmov")),!0;case"Escape":case"Backspace":return this.pop(),!0;default:{let i=n&&n.length===1?n.toLowerCase():t.startsWith("Key")&&t.length===4?t[3].toLowerCase():"";if(i>="a"&&i<="z")for(let s=1;s<=o.length;s++){let l=(this.itemOn+s)%o.length;if(o[l].alphaKey===i){l!==this.itemOn&&(this.itemOn=l,this.current.lastOn=l,z(null,"sfx_pstop"));break}}return!0}}}hitTest(t,n,r){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return null;let o=this.current,a=this.itemYs(o);for(let i=0;i<o.items.length;i++){let s=o.items[i],l=a[i];if(s.slider){let d=l+Ea,p=o.x,m=o.x+16+s.slider.width*8;if(n>=d-1&&n<d+Ea&&t>=p&&t<=m){let v;return t<o.x+8?v=s.slider.value()-1:t>=o.x+8+s.slider.width*8?v=s.slider.value()+1:v=Fn(Math.floor((t-(o.x+8))/8),0,s.slider.width-1),{index:i,onSlider:!0,sliderNotch:v}}}let c=s.lump?r?.get(s.lump)?.width??140:160,u=o.x+c;if(s.indicator){let d=r?.get(s.indicator())?.width??40;u=Math.max(u,o.x+(s.indicatorX??120)+d)}if(s.slider&&(u=Math.max(u,o.x+16+s.slider.width*8)),n>=l-1&&n<l+Ea&&t>=o.x-16&&t<=u+8)return{index:i,onSlider:!1,sliderNotch:0}}return null}pointerMove(t,n,r){if(!this.active)return!1;let o=this.hitTest(t,n,r);return o&&o.index!==this.itemOn&&(this.itemOn=o.index,this.current.lastOn=o.index,z(null,"sfx_pstop")),!0}pointerDown(t,n,r,o){if(!this.active)return!1;if(this.modal){let s=this.modal;return(!s.needsInput||r===2)&&(this.modal=null,z(null,"sfx_swtchx"),s.prevMenuActive||this.close()),!0}if(this.current.readLump)return r===2?this.pop():r===0&&this.current.items[0].action?.(this),!0;if(r===2)return this.pop(),!0;if(r!==0)return!0;let a=this.hitTest(t,n,o);if(!a)return!0;this.itemOn=a.index,this.current.lastOn=a.index;let i=this.current.items[a.index];return a.onSlider&&i.slider?(i.slider.set(a.sliderNotch),z(null,"sfx_stnmov")):i.action&&i.action(this),!0}pointerDrag(t,n,r){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return!1;let o=this.hitTest(t,n,r);if(!o||!o.onSlider)return!1;let a=this.current.items[o.index];if(!a?.slider)return!1;this.itemOn=o.index,this.current.lastOn=o.index;let i=a.slider.value();return a.slider.set(o.sliderNotch),a.slider.value()!==i&&z(null,"sfx_stnmov"),!0}itemYs(t){let n=[],r=t.y;for(let o of t.items)o.gapBefore&&(r+=o.gapBefore),n.push(r),r+=Ea,o.slider&&(r+=Ea);return n}drawThermo(t,n,r,o,a){t.push({name:"M_THERML",x:n,y:r});for(let i=0;i<o;i++)t.push({name:"M_THERMM",x:n+8+i*8,y:r});t.push({name:"M_THERMR",x:n+8+o*8,y:r}),t.push({name:"M_THERMO",x:n+8+Fn(a,0,o-1)*8,y:r})}drawSaveLoadBorder(t,n,r){t.push({name:"M_LSLEFT",x:n-8,y:r+7});for(let o=0;o<24;o++)t.push({name:"M_LSCNTR",x:n+o*8,y:r+7});t.push({name:"M_LSRGHT",x:n+192,y:r+7})}build(t){if(!this.active)return[];if(this.modal)return sg(this.modal.text,t);if(this.stack.length===0)return[];let n=this.current;if(n.readLump)return[{name:n.readLump,x:0,y:0}];let r=[];if(n.titles)for(let a of n.titles)a.lump==="M_DOOM"&&this.hooks.useHolidayBanner?.()?r.push({name:Ma,x:32,y:2,w:256,h:58}):r.push({name:a.lump,x:a.x,y:a.y});let o=this.itemYs(n);if(n.isSaveLoad){for(let a=0;a<tr;a++)if(this.drawSaveLoadBorder(r,n.x,o[a]),t){let i=this.saveStrings[a];if(r.push(...Ln(t,i,n.x,o[a])),this.saveStringEnter&&this.saveSlot===a){let s=n.x+Qs(t,i);r.push(...Ln(t,"_",s,o[a]))}}}else for(let a=0;a<n.items.length;a++){let i=n.items[a],s=i.label??i.text;if(i.lump?r.push({name:i.lump,x:n.x,y:o[a]}):s&&t&&r.push(...Ln(t,s,n.x,o[a])),i.indicator&&r.push({name:i.indicator(),x:n.x+(i.indicatorX??120),y:o[a]}),i.textValue&&t&&r.push(...Ln(t,i.textValue(),n.x+(i.textValueX??180),o[a])),i.slider){let l=o[a]+Ea;this.drawThermo(r,n.x,l,i.slider.width,i.slider.value()),i.slider.valueText&&t&&r.push(...Ln(t,i.slider.valueText(),n.x+8+i.slider.width*8+10,l+3))}}return r.push({name:this.whichSkull?"M_SKULL2":"M_SKULL1",x:n.x+$S,y:o[this.itemOn]-5}),r}};var lg=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter"]),k4="Walk by default; hold Shift to run (original DOOM)",cg="Run by default; hold Shift to walk",ug=L1;function N4(e,t,n){let r=n?.document??document,o=n?.window??window,a=r.querySelector("#controls-btn"),i=!1;if(!a){a=r.createElement("button"),a.type="button",a.id="controls-btn",a.className="c-controls",a.appendChild(r.createTextNode("Controls "));let G=r.createElement("span");G.className="ctrl-caret",G.setAttribute("aria-hidden","true"),G.textContent="\u25BE",a.appendChild(G);let ce=r.querySelector("#toolbar");if(ce){let se=ce.querySelector("#help");se?ce.insertBefore(a,se):ce.appendChild(a)}else a.classList.add("ctrl-floating"),r.body.appendChild(a);i=!0}a.setAttribute("aria-expanded","false"),a.setAttribute("aria-controls","controls-panel");let s=r.querySelector("#controls-panel");s&&s.parentNode&&s.parentNode.removeChild(s);let l=r.createElement("div");l.id="controls-panel",l.className="ctrl-panel",l.setAttribute("role","dialog"),l.setAttribute("aria-label","Movement, mouse and aim controls"),l.hidden=!0;let c=r.createElement("div");c.className="ctrl-header";let u=r.createElement("span");u.className="ctrl-title",u.textContent="Controls";let d=r.createElement("div");d.className="ctrl-header-actions";let p=r.createElement("button");p.type="button",p.id="ctrl-reset",p.className="ctrl-btn",p.textContent="Reset";let m=r.createElement("button");m.type="button",m.id="ctrl-close",m.className="ctrl-btn ctrl-close",m.setAttribute("aria-label","Close controls"),m.textContent="\xD7",d.appendChild(p),d.appendChild(m),c.appendChild(u),c.appendChild(d),l.appendChild(c);let v=(G,ce,se,me)=>{let Ae=r.createElement("label");Ae.htmlFor=G,Ae.className=me?`ctrl-row ${me}`:"ctrl-row";let Qe=r.createElement("span");Qe.className="ctrl-row-text";let Je=r.createElement("span");Je.className="ctrl-row-title",Je.textContent=ce;let B=r.createElement("span");B.id=`${G}-hint`,B.className="ctrl-row-hint",B.textContent=se,Qe.appendChild(Je),Qe.appendChild(B);let fe=r.createElement("input");return fe.type="checkbox",fe.id=G,fe.className="ctrl-switch",Ae.appendChild(Qe),Ae.appendChild(fe),{row:Ae,input:fe,hintEl:B}},_=r.createElement("div");_.className="ctrl-section";let h=r.createElement("div");h.className="ctrl-section-title",h.textContent="Movement",_.appendChild(h);let f=v("ctrl-always-run","Always Run",k4);_.appendChild(f.row),l.appendChild(_);let S=r.createElement("div");S.className="ctrl-section";let g=r.createElement("div");g.className="ctrl-section-title",g.textContent="Mouse",S.appendChild(g);let b=r.createElement("div");b.className="ctrl-slider-block";let P=r.createElement("div");P.className="ctrl-slider-top";let N=r.createElement("label");N.htmlFor="ctrl-mouse-sens",N.className="ctrl-label",N.textContent="Mouse Sensitivity";let E=r.createElement("span");E.id="ctrl-mouse-sens-val",E.className="ctrl-value",E.textContent=e0(zr),P.appendChild(N),P.appendChild(E);let M=r.createElement("input");M.type="range",M.id="ctrl-mouse-sens",M.className="ctrl-range",M.min=String(Wa),M.max=String(Va),M.step="1";let w=r.createElement("div");w.className="ctrl-scale";for(let G of["0.1\xD7","1.0\xD7 (default)","10.0\xD7"]){let ce=r.createElement("span");ce.textContent=G,w.appendChild(ce)}b.appendChild(P),b.appendChild(M),b.appendChild(w),S.appendChild(b);let C=v("ctrl-mouse-move","Mouse Forward/Back","Push/pull mouse to walk forward & back (original DOOM)"),L=v("ctrl-vertical-look","Vertical Mouse Look","Look up & down with mouse (\xB175\xB0; disables mouse walk)"),W=v("ctrl-invert-y","Invert Mouse Y","Requires Vertical Mouse Look","ctrl-subrow");S.appendChild(C.row),S.appendChild(L.row),S.appendChild(W.row),l.appendChild(S);let Q=r.createElement("div");Q.className="ctrl-section";let he=r.createElement("div");he.className="ctrl-section-title",he.textContent="Aim & HUD",Q.appendChild(he);let ne=v("ctrl-auto-aim","Auto-Aim","Vertical aim assist (off fires strictly along yaw/pitch)"),K=v("ctrl-crosshair","Visual Crosshair","Centered aiming reticle during first-person play");Q.appendChild(ne.row),Q.appendChild(K.row),l.appendChild(Q);let k=[],I=null,A=null,Y=null,ge=null;if(t.touch){let G=r.createElement("div");G.className="ctrl-section";let ce=r.createElement("div");ce.className="ctrl-section-title",ce.textContent="Touch Controls",G.appendChild(ce);let se=r.createElement("div");se.className="ctrl-seg-block";let me=r.createElement("div");me.className="ctrl-slider-top";let Ae=r.createElement("span");Ae.className="ctrl-label",Ae.textContent="On-Screen Controls";let Qe=r.createElement("span");Qe.id="ctrl-touch-mode-hint",Qe.className="ctrl-row-hint",I=Qe,me.append(Ae,Qe);let Je=r.createElement("div");Je.id="ctrl-touch-mode",Je.className="ctrl-seg-group",Je.setAttribute("role","group"),Je.setAttribute("aria-label","Touch controls visibility");for(let[Lt,jt]of[["auto","Auto"],["on","On"],["off","Off"]]){let Ht=r.createElement("button");Ht.type="button",Ht.id=`ctrl-touch-mode-${Lt}`,Ht.className="ctrl-seg-btn",Ht.dataset.touchMode=Lt,Ht.setAttribute("aria-pressed","false"),Ht.textContent=jt,Je.appendChild(Ht),k.push({mode:Lt,btn:Ht})}se.append(me,Je),G.appendChild(se);let B=r.createElement("div");B.className="ctrl-slider-block";let fe=r.createElement("div");fe.className="ctrl-slider-top";let Be=r.createElement("label");Be.htmlFor="ctrl-touch-opacity",Be.className="ctrl-label",Be.textContent="Control Opacity";let ot=r.createElement("span");ot.id="ctrl-touch-opacity-val",ot.className="ctrl-value",ot.textContent="70%",Y=ot,fe.append(Be,ot);let Dt=r.createElement("input");Dt.type="range",Dt.id="ctrl-touch-opacity",Dt.className="ctrl-range",Dt.min=String(Math.round(za*100)),Dt.max=String(Math.round(Ka*100)),Dt.step=String(Math.round(F1*100)),A=Dt,B.append(fe,Dt),G.appendChild(B),ge=v("ctrl-touch-left-handed","Left-Handed Layout","Swap move stick and look/fire sides"),G.appendChild(ge.row),l.appendChild(G)}r.body.appendChild(l);let be=()=>typeof l.closest=="function"&&!!l.closest(".mcfg-sheet"),Ee=(G,ce,se,me)=>{if(typeof G.style?.setProperty!="function"||me<=se)return;let Ae=Math.max(0,Math.min(100,(ce-se)/(me-se)*100));G.style.setProperty("--range-pct",`${Ae.toFixed(1)}%`)},Z=()=>{if(!be())try{e.focus({preventScroll:!0})}catch{e.focus()}},te=()=>{if(l.hidden||be())return;let G=Math.max(240,o.innerWidth||960),ce=Math.max(180,o.innerHeight||600),se=a.getBoundingClientRect?.()??{left:G-110,right:G-12,top:6,bottom:34,width:98,height:28},me=se.width>0||se.height>0||se.bottom>0,Ae=Math.max(8,Math.round((me?se.bottom:36)+6)),Qe=Math.max(120,Math.round(ce-Ae-8));l.style.top=`${Ae}px`,l.style.maxHeight=`${Qe}px`;let Je=l.getBoundingClientRect?.().width||0,B=Je>0?Je:Math.min(340,G-16),Be=(me?(se.left+se.right)/2:G-60)>G/2?(me?se.right:G-12)-B:me?se.left:12,ot=Math.max(8,G-B-8);Be=Math.max(8,Math.min(ot,Math.round(Be))),l.style.left=`${Be}px`},Se=()=>{let G=t.getState();f.input.checked=G.alwaysRun,f.hintEl.textContent=G.alwaysRun?cg:k4,M.value=String(G.mouseSens),Ee(M,G.mouseSens,Wa,Va),E.textContent=e0(G.mouseSens),C.input.checked=G.mouseMove,L.input.checked=G.verticalLook,W.input.checked=G.invertMouseY,W.input.disabled=!G.verticalLook,W.row.classList.toggle("is-disabled",!G.verticalLook),W.hintEl.textContent=G.verticalLook?"Pull back to look up":"Requires Vertical Mouse Look",ne.input.checked=G.autoAim,K.input.checked=G.crosshair;let ce=!1;if(t.touch){let me=t.touch.getState(),Ae=t.touch.getStatus(),Qe=Ae.urlOverride??me.mode;for(let{mode:B,btn:fe}of k){let Be=Qe===B;fe.classList.toggle("is-selected",Be),fe.setAttribute("aria-pressed",String(Be))}I&&(Ae.urlOverride?I.textContent=`URL ?touch=${Ae.urlOverride}`:me.mode==="auto"?I.textContent=Ae.active?"Auto (active)":"Auto (hidden)":me.mode==="on"?I.textContent="Always shown":I.textContent="Always hidden");let Je=Math.round(us(me.opacity)*100);A&&(A.value=String(Je),Ee(A,Je,Math.round(za*100),Math.round(Ka*100))),Y&&(Y.textContent=`${Je}%`),ge&&(ge.input.checked=me.leftHanded),ce=!W1(me)}let se=!ug(G)||ce;p.disabled=!se,se?a.dataset.custom="true":delete a.dataset.custom,n?.onSync?.(se)},D=()=>!l.hidden,ie=()=>{if(r.pointerLockElement&&typeof r.exitPointerLock=="function")try{r.exitPointerLock()}catch{}Se(),l.hidden=!1,a.setAttribute("aria-expanded","true"),a.classList.add("is-open"),te()},ue=(G=!1)=>{l.hidden||(l.hidden=!0),a.setAttribute("aria-expanded","false"),a.classList.remove("is-open");let ce=r.activeElement;ce&&(l.contains(ce)||ce===a)&&ce.blur?.(),G&&Z()},ke=G=>G.stopPropagation(),Ie=G=>{G.stopPropagation(),l.hidden?ie():ue(G.detail>0),G.detail>0&&(a.blur(),Z())},Ke=G=>{G.stopPropagation(),ue(!0)},Me=G=>{G.stopPropagation(),t.resetDefaults(),Se(),G.detail>0&&(p.blur(),Z())},R=()=>{let G=sr(Number(M.value));t.setMouseSens(G),Se()},V=()=>{M.blur(),Z()},j=!1,Pe=()=>{j=!0},de=()=>{j=!1},Ce=(G,ce)=>{let{row:se,input:me}=G,Ae=()=>{ce(me.checked),Se(),j&&(j=!1,me.blur(),Z())},Qe=Je=>{Je.stopPropagation(),(Je.detail>0||j)&&(j=!1,me.blur(),Z())};return se.addEventListener("pointerdown",Pe),se.addEventListener("mousedown",Pe),se.addEventListener("keydown",de),me.addEventListener("change",Ae),me.addEventListener("click",Qe),()=>{se.removeEventListener("pointerdown",Pe),se.removeEventListener("mousedown",Pe),se.removeEventListener("keydown",de),me.removeEventListener("change",Ae),me.removeEventListener("click",Qe)}},qe=G=>{lg.has(G.code)&&G.stopPropagation()},Te=G=>{if(l.hidden||be())return;let ce=G.target;ce&&(l.contains(ce)||a.contains(ce))||ue(!1)},H=()=>{r.pointerLockElement===e&&!l.hidden&&!be()&&ue(!1)},U=G=>{l.hidden||be()||G.code==="Escape"&&(ue(!0),G.preventDefault(),G.stopImmediatePropagation())},le=()=>{l.hidden||te()};for(let G of["mousedown","pointerdown"])a.addEventListener(G,ke),l.addEventListener(G,ke);l.addEventListener("click",ke),l.addEventListener("keydown",qe),a.addEventListener("click",Ie),m.addEventListener("click",Ke),p.addEventListener("click",Me),M.addEventListener("input",R),M.addEventListener("change",R),M.addEventListener("pointerup",V);let Le=[Ce(f,G=>t.setAlwaysRun(G)),Ce(C,G=>t.setMouseMove(G)),Ce(L,G=>t.setVerticalLook(G)),Ce(W,G=>t.setInvertMouseY(G)),Ce(ne,G=>t.setAutoAim(G)),Ce(K,G=>t.setCrosshair(G))],Re=[];if(t.touch){let G=t.touch;for(let{mode:ce,btn:se}of k){let me=Ae=>{Ae.stopPropagation(),G.setMode(ce),Se(),Ae.detail>0&&(se.blur(),Z())};se.addEventListener("click",me),Re.push(()=>se.removeEventListener("click",me))}if(A){let ce=A,se=()=>{G.setOpacity(us(Number(ce.value)/100)),Se()},me=()=>{ce.blur(),Z()};ce.addEventListener("input",se),ce.addEventListener("change",se),ce.addEventListener("pointerup",me),Re.push(()=>{ce.removeEventListener("input",se),ce.removeEventListener("change",se),ce.removeEventListener("pointerup",me)})}ge&&Re.push(Ce(ge,ce=>G.setLeftHanded(ce)))}return r.addEventListener("pointerdown",Te),r.addEventListener("pointerlockchange",H),o.addEventListener("keydown",U,!0),o.addEventListener("resize",le),Se(),{button:a,panel:l,sync:Se,open:ie,close:ue,isOpen:D,destroy:()=>{ue(!1);for(let G of["mousedown","pointerdown"])a.removeEventListener(G,ke),l.removeEventListener(G,ke);l.removeEventListener("click",ke),l.removeEventListener("keydown",qe),a.removeEventListener("click",Ie),m.removeEventListener("click",Ke),p.removeEventListener("click",Me),M.removeEventListener("input",R),M.removeEventListener("change",R),M.removeEventListener("pointerup",V);for(let G of Le)G();for(let G of Re)G();r.removeEventListener("pointerdown",Te),r.removeEventListener("pointerlockchange",H),o.removeEventListener("keydown",U,!0),o.removeEventListener("resize",le),l.parentNode&&l.parentNode.removeChild(l),i&&a.parentNode&&a.parentNode.removeChild(a)}}}var fg="(max-width: 760px), (max-height: 500px)";function dg(e,t,n=!1){return n?!1:e||t}function rl(e){if(!e)return!1;let t=e.trim();return!t||t==="#"?!1:/^https?:\/\//i.test(t)||t.startsWith("./")||t.startsWith("/")}var R4="http://www.w3.org/2000/svg",mg=["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"];function pg(e){if(typeof e.createElementNS!="function"){let n=e.createElement("span");return n.className="mcfg-icon",n.setAttribute("aria-hidden","true"),n.textContent="\u2699",n}let t=e.createElementNS(R4,"svg");t.setAttribute("viewBox","0 0 24 24"),t.setAttribute("fill","none"),t.setAttribute("stroke","currentColor"),t.setAttribute("stroke-width","2"),t.setAttribute("stroke-linecap","round"),t.setAttribute("stroke-linejoin","round"),t.setAttribute("aria-hidden","true"),t.classList.add("mcfg-icon");for(let n of mg){let r=e.createElementNS(R4,"path");r.setAttribute("d",n),t.appendChild(r)}return t}function hg(e,t){if(typeof e.createComment=="function")return e.createComment(t);let n=e.createElement("span");return n.hidden=!0,n.dataset.mcfgAnchor=t,n}function Bc(e,t,n,r){if(!t||!t.parentNode)return null;let o=t.parentNode,a=hg(e,r);return o.insertBefore(a,t),n.appendChild(t),{node:t,originalParent:o,placeholder:a}}function Wc(e){if(!e)return;let{node:t,originalParent:n,placeholder:r}=e;r.parentNode===n?(n.insertBefore(t,r),n.removeChild(r)):n.appendChild(t)}function I4(e,t,n){let r=n?.document??document,o=n?.window??window,a=n?.matchMedia??(typeof o<"u"&&typeof o.matchMedia=="function"?B=>o.matchMedia(B):void 0);for(let B of["config-trigger-wrap","mobile-config-backdrop"]){let fe=r.querySelector(`#${B}`);fe?.parentNode&&fe.parentNode.removeChild(fe)}let i=r.querySelector("#controls-panel"),s=r.querySelector("#filter-panel"),l=r.querySelector("#render-pack"),c=(l&&typeof l.closest=="function"?l.closest(".c-pack"):null)??r.querySelector("#toolbar .c-pack"),u=r.querySelector("#controls-btn"),d=r.querySelector("#filters-btn"),p=r.querySelector("#help"),m=r.querySelector("#src"),v=r.querySelector("#author"),_=r.querySelector("#license"),h=!!s,f=r.createElement("div");f.id="config-trigger-wrap",f.className="mcfg-trigger-wrap",f.hidden=!0;let S=r.createElement("span");S.id="config-pack-chip",S.className="mcfg-pack-chip",S.hidden=!0,S.setAttribute("aria-live","polite");let g=r.createElement("button");g.type="button",g.id="config-trigger",g.className="mcfg-trigger",g.setAttribute("aria-label","Open game settings"),g.setAttribute("aria-expanded","false"),g.setAttribute("aria-controls","mobile-config-sheet"),g.appendChild(pg(r));let b=r.createElement("span");b.id="config-trigger-badge",b.className="mcfg-trigger-badge",b.hidden=!0,g.appendChild(b),f.appendChild(S),f.appendChild(g),r.body.appendChild(f);let P=r.createElement("div");P.id="mobile-config-backdrop",P.className="mcfg-backdrop",P.hidden=!0;let N=r.createElement("div");N.id="mobile-config-sheet",N.className="mcfg-sheet",N.setAttribute("role","dialog"),N.setAttribute("aria-modal","true"),N.setAttribute("aria-label","Game settings");let E=r.createElement("div");E.className="mcfg-header";let M=null,w=null,C=null,L=null;if(h){let B=r.createElement("div");B.className="mcfg-tabs",B.setAttribute("role","tablist"),B.setAttribute("aria-label","Settings sections"),M=r.createElement("button"),M.type="button",M.id="mcfg-tab-controls",M.className="mcfg-tab is-active",M.setAttribute("role","tab"),M.setAttribute("aria-selected","true"),M.setAttribute("aria-controls","mcfg-pane-controls"),M.appendChild(r.createTextNode("Controls")),C=r.createElement("span"),C.className="mcfg-tab-dot",C.hidden=!0,M.appendChild(C),w=r.createElement("button"),w.type="button",w.id="mcfg-tab-graphics",w.className="mcfg-tab",w.setAttribute("role","tab"),w.setAttribute("aria-selected","false"),w.setAttribute("aria-controls","mcfg-pane-graphics"),w.appendChild(r.createTextNode("Graphics")),L=r.createElement("span"),L.id="mcfg-graphics-badge",L.className="mcfg-tab-badge",L.hidden=!0,w.appendChild(L),B.appendChild(M),B.appendChild(w),E.appendChild(B)}else{let B=r.createElement("span");B.className="mcfg-title",B.textContent="Settings",E.appendChild(B)}let W=r.createElement("button");W.type="button",W.id="mcfg-close",W.className="mcfg-done-btn",W.setAttribute("aria-label","Close settings and return to game"),W.textContent="Done",E.appendChild(W),N.appendChild(E);let Q=r.createElement("div");Q.className="mcfg-body";let he=r.createElement("section");he.className="mcfg-card mcfg-pack-card",he.setAttribute("aria-label","Render Pack");let ne=r.createElement("div");ne.className="mcfg-card-header";let K=r.createElement("label");K.className="mcfg-card-title",K.htmlFor="render-pack",K.textContent="Render Pack",ne.appendChild(K);let k=r.createElement("div");k.className="mcfg-pack-slot",he.appendChild(ne),he.appendChild(k);let I=r.createElement("div");I.className="mcfg-controls-slot";let A=r.createElement("div");A.className="mcfg-filters-slot";let Y=r.createElement("section");Y.className="mcfg-card mcfg-meta-card",Y.hidden=!0;let ge=r.createElement("div");ge.id="mcfg-pane-controls",ge.className="mcfg-pane",h&&ge.setAttribute("role","tabpanel");let be=r.createElement("div");be.id="mcfg-pane-graphics",be.className="mcfg-pane",h&&(be.setAttribute("role","tabpanel"),be.hidden=!0),h?(ge.appendChild(I),be.appendChild(he),be.appendChild(A),be.appendChild(Y),Q.appendChild(ge),Q.appendChild(be)):(ge.appendChild(he),ge.appendChild(I),Q.appendChild(ge)),N.appendChild(Q),P.appendChild(N),r.body.appendChild(P);let Ee=a?a(fg):null,Z=!1,te=!1,Se="controls",D=null,ie=null,ue=null,ke=!1,Ie=()=>{try{e.focus({preventScroll:!0})}catch{e.focus()}},Ke=()=>{if(!h)return;Y.textContent="";let B=[];if(m&&rl(m.getAttribute("href"))&&B.push({label:"Shader Source",href:m.getAttribute("href")}),v&&v.textContent?.trim()&&rl(v.getAttribute("href"))&&B.push({label:`Author: ${v.textContent.trim()}`,href:v.getAttribute("href")}),_&&_.textContent?.trim()&&rl(_.getAttribute("href"))&&B.push({label:`License: ${_.textContent.trim()}`,href:_.getAttribute("href")}),p&&rl(p.getAttribute("href"))&&B.push({label:"Shader Docs",href:p.getAttribute("href")}),B.length===0){Y.hidden=!0;return}Y.hidden=!1;let fe=r.createElement("div");fe.className="mcfg-meta-links";for(let Be of B){let ot=r.createElement("a");ot.className="mcfg-meta-link",ot.href=Be.href,ot.target="_blank",ot.rel="noopener noreferrer",ot.textContent=Be.label,fe.appendChild(ot)}Y.appendChild(fe)},Me=()=>{if(Z)if(h){let B=Se==="controls",fe=Se==="graphics";ge.hidden=!B,be.hidden=!fe,M?.classList.toggle("is-active",B),M?.setAttribute("aria-selected",String(B)),w?.classList.toggle("is-active",fe),w?.setAttribute("aria-selected",String(fe)),i&&(i.hidden=!(te&&B)),s&&(s.hidden=!(te&&fe))}else ge.hidden=!1,i&&(i.hidden=!te)},R=()=>{let B=t.getStatus(),fe=B.activeFilterCount+(B.nonDefaultPack?1:0),Be=B.controlsCustomized||fe>0;B.activeFilterCount>0?(b.textContent=String(B.activeFilterCount),b.classList.remove("is-dot"),b.hidden=!1):Be?(b.textContent="",b.classList.add("is-dot"),b.hidden=!1):(b.textContent="",b.classList.remove("is-dot"),b.hidden=!0),B.packStatus==="loading"||B.packStatus==="error"?(S.textContent=B.packStatusText||(B.packStatus==="loading"?"Loading pack...":"Pack error"),S.dataset.state=B.packStatus,S.hidden=te):(S.textContent="",delete S.dataset.state,S.hidden=!0),C&&(C.hidden=!B.controlsCustomized),L&&(fe>0?(L.textContent=String(fe),L.hidden=!1):(L.textContent="",L.hidden=!0)),Ke()},V=B=>{if(!Z)return;B&&(B==="controls"||B==="graphics"&&h)&&(Se=B),t.syncControls?.();let fe=te;te=!0,P.hidden=!1,r.body?.classList.add("config-open"),g.setAttribute("aria-expanded","true"),g.classList.add("is-open"),Me(),R(),fe||(Q.scrollTop=0,t.onOpenChange?.(!0))},j=(B=!1)=>{let fe=te;te=!1,P.hidden=!0,r.body?.classList.remove("config-open"),g.setAttribute("aria-expanded","false"),g.classList.remove("is-open"),Z&&(i&&(i.hidden=!0),s&&(s.hidden=!0));let Be=r.activeElement;Be&&(N.contains(Be)||Be===g)&&Be.blur?.(),R(),fe&&t.onOpenChange?.(!1),B&&Ie()},Pe=B=>{te?j(!0):V(B)},de=B=>{let fe=B==="graphics"&&h?"graphics":"controls";Se!==fe&&(Se=fe,Q.scrollTop=0,Me(),R())},Ce=()=>{if(Z)return;let B=!!(s&&!s.hidden),fe=!!(i&&!i.hidden);Z=!0,D=Bc(r,c,k,"mcfg-pack"),ie=Bc(r,i,I,"mcfg-controls"),i&&(i.style.top="",i.style.left="",i.style.maxHeight=""),h&&(ue=Bc(r,s,A,"mcfg-filters")),r.body?.classList.add("config-mobile"),f.hidden=!1,B&&h?V("graphics"):fe?V("controls"):(i&&(i.hidden=!0),s&&(s.hidden=!0),R()),t.onModeChange?.(!0)},qe=()=>{Z&&(te&&j(!1),Z=!1,Wc(D),Wc(ie),Wc(ue),D=null,ie=null,ue=null,i&&(i.hidden=!0),s&&(s.hidden=!0),u?.setAttribute("aria-expanded","false"),u?.classList.remove("is-open"),d?.setAttribute("aria-expanded","false"),d?.classList.remove("is-open"),r.body?.classList.remove("config-mobile"),f.hidden=!0,t.onModeChange?.(!1))},Te=()=>{let B=!!r.body?.classList.contains("editing"),fe=dg(t.isTouchActive(),!!Ee?.matches,B);fe&&!Z?Ce():!fe&&Z&&qe()},H=B=>B.stopPropagation(),U=B=>{B.stopPropagation(),Pe()},le=B=>{B.stopPropagation(),j(!0)},Le=B=>{B.stopPropagation(),de("controls")},Re=B=>{B.stopPropagation(),de("graphics")},Fe=B=>{B.stopPropagation(),ke=B.target===P},G=B=>{B.stopPropagation();let fe=ke&&B.target===P;ke=!1,fe&&j(!0)},ce=B=>{B.code!=="Escape"&&B.stopPropagation()},se=B=>{te&&B.code==="Escape"&&(j(!0),B.preventDefault(),B.stopImmediatePropagation())},me=()=>R();for(let B of["mousedown","pointerdown"])f.addEventListener(B,H),N.addEventListener(B,H);g.addEventListener("click",U),W.addEventListener("click",le),M?.addEventListener("click",Le),w?.addEventListener("click",Re),P.addEventListener("pointerdown",Fe),P.addEventListener("mousedown",Fe),P.addEventListener("click",G),N.addEventListener("click",H),N.addEventListener("keydown",ce),o.addEventListener("keydown",se,!0),o.addEventListener("pp-ui-sync",me);let Ae=()=>Te();Ee&&(typeof Ee.addEventListener=="function"?Ee.addEventListener("change",Ae):typeof Ee.addListener=="function"&&Ee.addListener(Ae));let Qe=t.onTouchActiveChange(()=>Te());return Te(),R(),{trigger:g,backdrop:P,sheet:N,isMobileMode:()=>Z,isOpen:()=>te,getActiveTab:()=>Se,open:V,close:j,toggle:Pe,setTab:de,syncStatus:R,destroy:()=>{qe(),Qe(),Ee&&(typeof Ee.removeEventListener=="function"?Ee.removeEventListener("change",Ae):typeof Ee.removeListener=="function"&&Ee.removeListener(Ae));for(let B of["mousedown","pointerdown"])f.removeEventListener(B,H),N.removeEventListener(B,H);g.removeEventListener("click",U),W.removeEventListener("click",le),M?.removeEventListener("click",Le),w?.removeEventListener("click",Re),P.removeEventListener("pointerdown",Fe),P.removeEventListener("mousedown",Fe),P.removeEventListener("click",G),N.removeEventListener("click",H),N.removeEventListener("keydown",ce),o.removeEventListener("keydown",se,!0),o.removeEventListener("pp-ui-sync",me),f.parentNode&&f.parentNode.removeChild(f),P.parentNode&&P.parentNode.removeChild(P)}}}var Or="retro",Vc="retro-upscale",Sg="retro-pbr",gg="retro-upscaled-pbr",bg="christmas-retro",vg="christmas-upscaled",xg="christmas-retro-pbr",_g="christmas-upscaled-pbr",O4={id:Or,label:"Retro",description:"Original indexed 1993 DOOM WAD textures and classic palette shading",order:0,textures:{mode:"wad",scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},yg={id:Vc,label:"Retro Upscale",description:"4x AI-upscaled WebP textures across all 901 WAD assets with classic shading",order:10,textures:{mode:"upscaled",manifestUrl:zn,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},Pg={id:Sg,label:"Retro PBR",description:"Original DOOM textures with 1x normal/ORM/emissive maps and realtime Cook-Torrance PBR",order:20,textures:{mode:"wad",scale:1},materials:{mode:"pbr",manifestUrl:Go,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},Ag={id:gg,label:"Retro Upscaled PBR",description:"4x AI-upscaled textures with high-res normal/ORM/emissive maps and realtime PBR lighting",order:30,textures:{mode:"upscaled",manifestUrl:zn,scale:4},materials:{mode:"pbr",manifestUrl:Cl,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},Tg={id:bg,label:"Christmas Retro",description:"Holiday edition of Retro with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:40,textures:{mode:"wad",overlayManifestUrl:Il,nearestFilter:!0,scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},wg={id:vg,label:"Christmas Upscaled",description:"Holiday edition of Retro Upscale with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:45,textures:{mode:"upscaled",manifestUrl:zn,overlayManifestUrl:Ol,nearestFilter:!1,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},Mg={id:xg,label:"Christmas Retro PBR",description:"Holiday edition of Retro PBR with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner",order:50,textures:{mode:"wad",overlayManifestUrl:Il,nearestFilter:!0,scale:1},materials:{mode:"pbr",manifestUrl:Go,overlayManifestUrl:Eu,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},Eg={id:_g,label:"Christmas Upscaled PBR",description:"Holiday edition of Retro Upscaled PBR with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner",order:55,textures:{mode:"upscaled",manifestUrl:zn,overlayManifestUrl:Ol,nearestFilter:!1,scale:4},materials:{mode:"pbr",manifestUrl:Cl,overlayManifestUrl:Lu,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},Lg=[O4,yg,Pg,Ag,Tg,wg,Mg,Eg];function Mi(e){return e?.holiday?.theme==="christmas"}var Cg=a0,Zc=class{entries=new Map;listeners=new Set;nextSeq=0;constructor(t=[]){for(let n of t)this.register(n)}register(t){if(!t||typeof t.id!="string"||!Cg.test(t.id))throw new Error(`Invalid render pack id: ${JSON.stringify(t?.id)}`);if(typeof t.label!="string"||!t.label.trim())throw new Error(`Render pack "${t.id}" must provide a non-empty label`);let n=this.entries.get(t.id);this.entries.set(t.id,{pack:t,seq:n?n.seq:this.nextSeq++}),this.emit()}unregister(t){let n=this.entries.delete(t);return n&&this.emit(),n}get(t){return this.entries.get(t)?.pack}has(t){return this.entries.has(t)}find(t){let n=t.trim().toLowerCase();if(!n)return;let r=this.entries.get(n);if(r)return r.pack;for(let{pack:o}of this.entries.values())if(o.label.trim().toLowerCase()===n)return o}list(t){let n=t?.includeHidden??!1;return[...this.entries.values()].filter(({pack:r})=>n||!r.hidden).sort((r,o)=>(r.pack.order??100)-(o.pack.order??100)||r.seq-o.seq).map(({pack:r})=>r)}resolveInitialPackId(t,n=Or,r=null){let o=new URLSearchParams(t),a=o.get("pack");if(a!==null){let s=this.find(a);if(s)return s.id}let i=o.get("hd")??o.get("upscaled");if(i!==null&&this.has(Vc)){let s=i.trim().toLowerCase();if(s===""||s==="1"||s==="true"||s==="on")return Vc}return typeof r=="string"&&this.has(r)?r:this.has(n)?n:this.list({includeHidden:!0})[0]?.id??n}onChange(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(){let t=this.list({includeHidden:!0});for(let n of this.listeners)n(t)}};function kg(){return new Zc(Lg)}var ol=kg();function D4(e,t=ol){let n=t.get(Or)??t.list({includeHidden:!0})[0]??O4,r=null,o="ready",a=null,i=0,s=new Set,l=()=>({activeId:n.id,activePack:n,pendingId:r,status:o,error:a}),c=()=>{let h=l();for(let f of s)f(h)},u=h=>h.materials?.liquidPbr??h.materials?.mode==="pbr",d=h=>{let f=h.textures?.mode==="upscaled",S=h.textures?.overlayManifestUrl,g=f||!!S;return e.upscaled?e.upscaled.setConfig?e.upscaled.setConfig({enabled:g,manifestUrl:f?h.textures?.manifestUrl??zn:void 0,overlayManifestUrl:S,nearestFilter:h.textures?.nearestFilter??h.textures?.scale===1}):e.upscaled.setEnabled(f):Promise.resolve(!f)},p=h=>{let f=h.materials?.mode==="pbr";return e.pbr?e.pbr.setConfig({enabled:f,manifestUrl:h.materials?.manifestUrl,overlayManifestUrl:h.materials?.overlayManifestUrl}):Promise.resolve(!f)};async function m(h,f){e.upscaled&&await d(h),e.pbr&&await p(h),e.postProcess?.setWaterPbrEnabled(f)}async function v(h,f){let S=t.find(h);if(!S)return!1;let g=++i,b=n,P=e.postProcess?.isWaterPbrEnabled()??!1,N=S.textures?.mode==="upscaled",E=!!(S.textures?.overlayManifestUrl&&e.upscaled?.setConfig),M=S.materials?.mode==="pbr";if(N&&!e.upscaled)return r=null,o="error",a=`Render pack "${S.label}" is unavailable on this backend`,c(),!1;if(M&&!e.pbr)return r=null,o="error",a="Realtime PBR is unavailable on this backend",c(),!1;if(S.id===b.id&&o==="ready"&&!r)return e.postProcess&&f?.waterPbrOverride!==void 0&&e.postProcess.setWaterPbrEnabled(f.waterPbrOverride),!0;if(r=S.id,o="loading",a=null,c(),b.id!==S.id&&b.deactivate){try{await b.deactivate({renderer:e,pack:b,previousPack:b})}catch(Q){console.warn(`[render-pack] deactivate("${b.id}") failed:`,Q)}if(g!==i)return!1}let w=d(S),C=p(S),[L,W]=await Promise.all([w,C]);if(g!==i)return!1;if((N||E)&&!L||M&&!W)return await m(b,P),g!==i||(r=null,o="error",a=(N||E)&&!L?`Failed to load texture assets for "${S.label}"`:`Failed to load PBR maps for "${S.label}"`,c()),!1;if(S.activate){let Q=!1;try{Q=!!await S.activate({renderer:e,pack:S,previousPack:b})}catch(he){console.warn(`[render-pack] activate("${S.id}") failed:`,he),Q=!1}if(g!==i){if(Q&&S.deactivate)try{await S.deactivate({renderer:e,pack:S,previousPack:b})}catch{}return!1}if(!Q)return await m(b,P),g!==i||(r=null,o="error",a=`Failed to activate render pack "${S.label}"`,c()),!1}if(e.postProcess){let Q=f?.waterPbrOverride!==void 0?f.waterPbrOverride:G3(u(b),u(S),e.postProcess.isWaterPbrEnabled());e.postProcess.setWaterPbrEnabled(Q)}return n=S,r=null,o="ready",a=null,c(),!0}async function _(){let h=t.list();if(h.length===0)return!1;let f=h.findIndex(g=>g.id===n.id),S=h[(f+1)%h.length];return v(S.id)}return{registry:t,get activeId(){return n.id},get activePack(){return n},get pendingId(){return r},get status(){return o},get error(){return a},list:h=>t.list(h),select:v,cycle:_,onChange(h){return s.add(h),()=>{s.delete(h)}}}}var Ng=e=>`
${Kn}
${Mu}
struct HudGlobals {
  scale       : vec2f,   // centered 4:3 NDC scale (hudScaleX, hudScaleY)
  fuzzTick    : u32,     // 35Hz tic counter for animated Partial Invisibility fuzz
  useUpscaled : u32,     // 1 when Retro Upscale / HD HUD atlas is active
  usePbr      : u32,     // 1 when a PBR Render Pack shades metallic HUD panels + weapons
  yawRad      : f32,     // player yaw: rotates the HUD key light as you turn
  playerLight : f32,     // player sector light 0..1 (weapon psprites)
  extraLight  : f32,     // weapon flash extralight 0..2
  timeSec     : f32,
  _p0         : f32,
  _p1         : f32,
  _p2         : f32,
};

@group(0) @binding(0) var palette   : texture_2d<f32>;
@group(0) @binding(1) var atlas     : texture_2d_array<u32>;
@group(0) @binding(2) var<storage, read> sizes : array<vec2f>;
@group(0) @binding(3) var colormap  : texture_2d<u32>;
@group(0) @binding(4) var<uniform> hud : HudGlobals;
@group(0) @binding(5) var hdAtlas   : texture_2d_array<f32>;
@group(0) @binding(6) var hdSampler : sampler;
@group(0) @binding(7) var<storage, read> hdInfo : array<HdEntry>;
@group(0) @binding(8) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(9) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(10) var pbrEmiAtlas   : texture_2d_array<f32>;
@group(0) @binding(11) var<storage, read> pbrInfo : array<HdEntry>;

struct Inst {
  @location(0) rect : vec4f,  // clipped x, y, w, h in 320x200 virtual space
  @location(1) info : vec4f,  // x = layer|(sid<<16), y = palRow|(fuzz<<8), z = cmapRow (-1=none), w = vMax
};
struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) uv      : vec2f,
  @location(1) virtPos : vec2f,
  @location(2) @interpolate(flat) layer   : u32,
  @location(3) @interpolate(flat) palRow  : u32,
  @location(4) @interpolate(flat) sid     : u32,
  @location(5) @interpolate(flat) cmapRow : i32,
  @location(6) @interpolate(flat) fuzz    : u32,
};

@vertex
fn vs(@builtin(vertex_index) vi : u32, in : Inst) -> VsOut {
  var corner = array(vec2f(0,0), vec2f(1,0), vec2f(1,1),
                     vec2f(0,0), vec2f(1,1), vec2f(0,1));
  let c = corner[vi];
  let px = in.rect.x + c.x * in.rect.z;
  let py = in.rect.y + c.y * in.rect.w;
  // 320x200 -> centered 4:3 NDC space, y down.
  let ndcX = (px / ${Bn}.0 * 2.0 - 1.0) * hud.scale.x;
  let ndcY = (1.0 - py / ${In}.0 * 2.0) * hud.scale.y;
  var out : VsOut;
  out.clip = vec4f(ndcX, ndcY, 0.0, 1.0);
  out.uv = vec2f(c.x, c.y * in.info.w);
  out.virtPos = vec2f(px, py);
  let packedLayer = u32(in.info.x);
  let packedPal = u32(in.info.y);
  out.layer = packedLayer & 0xffffu;
  out.sid = packedLayer >> 16u;
  out.palRow = packedPal & 0xffu;
  out.fuzz = (packedPal >> 8u) & 1u;
  out.cmapRow = i32(in.info.z);
  return out;
}

// meta target (rgba16uint): .rg = uv*65535, .b = 0, .a = category (SID_HUD/HUDNUM/WEAPON).
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);

  let hd = hdInfo[in.layer];
  let useHd = hud.useUpscaled != 0u && hd.info.x >= 0.0;
  // PBR Render Packs shade metallic panels + weapons; fuzzed (Partial Invisibility)
  // and Invulnerability (COLORMAP row 32) weapon frames keep the vanilla paths.
  let pe = pbrInfo[in.layer];
  let shadePbr = hud.usePbr != 0u && in.fuzz == 0u && in.cmapRow != 32 && pe.info.x >= 0.0
    && ((u32(pe.info.y) & PBR_FLAG_HUD_SHADE) != 0u);
  var rgb : vec3f;
  var alpha = 1.0;

  if (shadePbr) {
    var albedo0 : vec3f;
    if (useHd) {
      let halfTexel = vec2f(0.5) / max(hd.info.zw, vec2f(1.0));
      let sampleUV = hd.rect.xy + clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel) * hd.rect.zw;
      let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
      if (hdTex.a < 0.5) { discard; }
      albedo0 = hdTex.rgb;
    } else {
      let size = sizes[in.layer];
      let texel = vec2i(clamp(in.uv * size, vec2f(0.0), size - vec2f(1.0)));
      let idx = textureLoad(atlas, texel, in.layer, 0);
      if (idx.g == 0u) { discard; }   // patch transparency
      albedo0 = textureLoad(palette, vec2i(i32(idx.r), 0), 0).rgb;
    }
    let page = i32(pe.info.x);
    let halfTexel = vec2f(0.5) / max(pe.info.zw, vec2f(1.0));
    let pUv = pe.rect.xy + clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel) * pe.rect.zw;
    let pDx = duvdx * pe.rect.zw;
    let pDy = duvdy * pe.rect.zw;
    let nSample = textureSampleGrad(pbrNormalAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
    let ormSample = textureSampleGrad(pbrOrmAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
    var emiSample = vec3f(0.0);
    if ((u32(pe.info.y) & PBR_FLAG_EMISSIVE) != 0u) {
      emiSample = textureSampleGrad(pbrEmiAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
    }
    // Weapon psprites carry their exact vanilla COLORMAP row (fullbright flash
    // frames = row 0); map it onto the PBR key light instead of the sector uniform.
    let rowLight = select(hud.playerLight, 1.0 - f32(clamp(in.cmapRow, 0, 31)) / 31.0, in.cmapRow >= 0);
    rgb = shadeHudPbr(albedo0, nSample, ormSample, emiSample, in.uv, hud.yawRad, rowLight, hud.extraLight, in.sid == ${7}u, in.palRow);
  } else if (useHd && in.fuzz == 0u) {
    let halfTexel = vec2f(0.5) / max(hd.info.zw, vec2f(1.0));
    let sampleUV = hd.rect.xy + clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel) * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    if (hdTex.a < 0.5) { discard; }
    if (in.cmapRow >= 0) {
      rgb = applyDoomShade(hdTex.rgb, in.cmapRow, in.palRow);
    } else {
      rgb = applyDoomPaletteTint(hdTex.rgb, in.palRow);
    }
  } else {
    let size = sizes[in.layer];
    let texel = vec2i(clamp(in.uv * size, vec2f(0.0), size - vec2f(1.0)));
    let idx = textureLoad(atlas, texel, in.layer, 0);
    if (idx.g == 0u) { discard; }   // patch transparency

    var palIdx = i32(idx.r);
    if (in.fuzz != 0u) {
      // Partial Invisibility animated fuzz quantized to DOOM's 320x200 virtual
      // pixel grid, advancing at 35Hz (hud.fuzzTick).
      let cell = vec2u(max(floor(in.virtPos), vec2f(0.0)));
      let h = (cell.x * 374761393u) ^ (cell.y * 668265263u) ^ (hud.fuzzTick * 2147483647u);
      let n = (h ^ (h >> 13u)) * 1274126177u;
      let grain = f32((n >> 24u) & 255u) / 255.0;
      let darkRow = clamp(18 + i32(grain * 14.0), 18, 31);
      palIdx = i32(textureLoad(colormap, vec2i(palIdx, darkRow), 0).r);
      alpha = 0.28 + grain * 0.56;
    } else if (in.cmapRow >= 0) {
      palIdx = i32(textureLoad(colormap, vec2i(palIdx, in.cmapRow), 0).r);
    }
    rgb = textureLoad(palette, vec2i(palIdx, i32(in.palRow)), 0).rgb;
  }
  ${e?"var o : FsOut; o.color = vec4f(rgb, alpha); o.nd = vec4f(0.0, 0.0, 0.0, 0.0); o.mval = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), 0u, in.sid); return o;":"return vec4f(rgb, alpha);"}
}
`,Rg=e=>`
${Kn}
struct BannerGlobals {
  rect   : vec4f, // x, y, w, h in 320x200 virtual space
  scale  : vec2f, // hudScaleX, hudScaleY
  palRow : u32,
  _pad   : u32,
};
@group(0) @binding(0) var<uniform> b : BannerGlobals;
@group(0) @binding(1) var bannerTex : texture_2d<f32>;
@group(0) @binding(2) var bannerSampler : sampler;

struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) uv         : vec2f,
};
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vs(@builtin(vertex_index) vi : u32) -> VsOut {
  var corner = array(vec2f(0,0), vec2f(1,0), vec2f(1,1), vec2f(0,0), vec2f(1,1), vec2f(0,1));
  let c = corner[vi];
  let px = b.rect.x + c.x * b.rect.z;
  let py = b.rect.y + c.y * b.rect.w;
  var out : VsOut;
  out.clip = vec4f((px / ${Bn}.0 * 2.0 - 1.0) * b.scale.x, (1.0 - py / ${In}.0 * 2.0) * b.scale.y, 0.0, 1.0);
  out.uv = c;
  return out;
}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let tex = textureSample(bannerTex, bannerSampler, in.uv);
  if (tex.a < 0.02) { discard; }
  let rgb = applyDoomPaletteTint(tex.rgb, b.palRow);
  ${e?`var o : FsOut; o.color = vec4f(rgb, tex.a); o.nd = vec4f(0.0, 0.0, 0.0, 0.0); o.mval = vec4u(u32(in.uv.x * 65535.0), u32(in.uv.y * 65535.0), 0u, ${5}u); return o;`:"return vec4f(rgb, tex.a);"}
}
`,Co=8,al=Co*4;function F4(e,t,n,r,o,a,i,s=[],l=[]){let c=new Set,u=[];for(let H of a)c.has(H)||o.checkNumForName(H)<0||(c.add(H),u.push({name:H,img:Oo(o.lump(H))}));for(let H of s)c.has(H)||o.checkNumForName(H)<0||(c.add(H),u.push({name:H,img:hu(o.lump(H))}));for(let H of l)c.has(H.name)||(c.add(H.name),u.push(H));let d=1,p=1;for(let H of u)d=Math.max(d,H.img.width),p=Math.max(p,H.img.height);let m=e.createTexture({label:"hud-atlas",size:[d,p,u.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),v=new Map,_=new Map,h=new Float32Array(u.length*2);for(let H=0;H<u.length;H++){let{name:U,img:le}=u[H];v.set(U,H),_.set(U,le),h[H*2]=le.width,h[H*2+1]=le.height,e.queue.writeTexture({texture:m,origin:[0,0,H]},le.data,{bytesPerRow:le.width*2,rowsPerImage:le.height},[le.width,le.height,1])}let f=e.createBuffer({size:Math.max(16,h.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(f,0,h);let S=48,g=e.createBuffer({label:"hud-globals",size:S,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),b=new ArrayBuffer(S),P=new Float32Array(b),N=new Uint32Array(b);P[0]=1,P[1]=1,N[2]=0,N[3]=0,N[4]=0,P[5]=0,P[6]=.8,P[7]=0,P[8]=0,e.queue.writeBuffer(g,0,b);let E=e.createShaderModule({label:"hud2d",code:Ng(!!i)}),M=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),w={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},C=i?[{format:t,blend:w},{format:i},{format:"rgba16uint"}]:[{format:t,blend:w}],L=e.createRenderPipeline({label:"hud2d",layout:e.createPipelineLayout({bindGroupLayouts:[M]}),vertex:{module:E,entryPoint:"vs",buffers:[{arrayStride:al,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:E,entryPoint:"fs",targets:C},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),W=e.createSampler({label:"hud-hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",lodMaxClamp:3}),Q=e.createSampler({label:"hud-hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0}),he=!1,ne=e.createShaderModule({label:"hud-holiday-banner",code:Rg(!!i)}),K=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),k=e.createRenderPipeline({label:"hud-holiday-banner",layout:e.createPipelineLayout({bindGroupLayouts:[K]}),vertex:{module:ne,entryPoint:"vs"},fragment:{module:ne,entryPoint:"fs",targets:C},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),I=e.createBuffer({label:"hud-banner-uniform",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),A=new ArrayBuffer(32),Y=new Float32Array(A),ge=new Uint32Array(A),be=null,Ee=null,Z=[],te=(H,U,le,Le,Re)=>{let Fe=e.createTexture({label:H,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:Fe},new Uint8Array([U,le,Le,Re]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),Fe},Se=te("hud-hd-dummy",0,0,0,0),D=io(u.length),ie=e.createBuffer({label:"hud-hd-info",size:Math.max(32,D.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(ie,0,D);let ue=te("hud-pbr-nrm-dummy",128,128,255,255),ke=te("hud-pbr-orm-dummy",255,192,0,255),Ie=te("hud-pbr-emi-dummy",0,0,0,255),Ke=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,D.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(Ke,0,D);let Me=()=>e.createBindGroup({layout:M,entries:[{binding:0,resource:n},{binding:1,resource:m.createView()},{binding:2,resource:{buffer:f}},{binding:3,resource:r},{binding:4,resource:{buffer:g}},{binding:5,resource:Se.createView({dimension:"2d-array"})},{binding:6,resource:he?Q:W},{binding:7,resource:{buffer:ie}},{binding:8,resource:ue.createView({dimension:"2d-array"})},{binding:9,resource:ke.createView({dimension:"2d-array"})},{binding:10,resource:Ie.createView({dimension:"2d-array"})},{binding:11,resource:{buffer:Ke}}]}),R=Me(),V=512,j=new Float32Array(V*Co),Pe=e.createBuffer({label:"hud-instances",size:V*al,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),de=[];function Ce(H){if(H<=V)return;for(;V<H;)V*=2;let U=new Float32Array(V*Co);U.set(j.subarray(0,qe*Co)),j=U,de.push(Pe),Pe=e.createBuffer({label:"hud-instances",size:V*al,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}let qe=0,Te=!1;return{layerOf:v,patchNames:u.map(H=>H.name),patchOf:_,setGlobals(H,U,le){let Le=le>>>0;P[0]===H&&P[1]===U&&N[2]===Le||(P[0]=H,P[1]=U,N[2]=Le,Te=!0)},setUpscaled(H,U=!1){let le=H?1:0;N[3]!==le&&(N[3]=le,Te=!0),U!==he&&(he=U,R=Me())},setHdAtlas(H,U){de.push(ie),Se=H,ie=e.createBuffer({label:"hud-hd-info",size:Math.max(32,U.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(ie,0,U),R=Me()},setPbr(H,U=0,le=.8,Le=0,Re=0){let Fe=H?1:0;N[4]===Fe&&(!H||P[5]===U&&P[6]===le&&P[7]===Le&&P[8]===Re)||(N[4]=Fe,P[5]=U,P[6]=le,P[7]=Le,P[8]=Re,Te=!0)},setPbrAtlas(H,U,le,Le){de.push(Ke),ue=H,ke=U,Ie=le,Ke=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,Le.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(Ke,0,Le),R=Me()},setHolidayBanner(H,U=!1){if(be&&(Z.push(be),be=null,Ee=null),!H||H.width<=0||H.height<=0)return;let le=e.createTexture({label:"hud-holiday-banner-tex",size:[H.width,H.height],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});e.queue.copyExternalImageToTexture({source:H},{texture:le},[H.width,H.height]),be=le,Ee=e.createBindGroup({layout:K,entries:[{binding:0,resource:{buffer:I}},{binding:1,resource:le.createView()},{binding:2,resource:U?Q:W}]})},beginFrame(){for(qe=0;de.length>0;)de.pop().destroy();for(;Z.length>0;)Z.pop().destroy()},draw(H,U,le){if(U.length===0)return;Te&&(e.queue.writeBuffer(g,0,b),Te=!1);let Le=Fe=>{if(Fe.length===0)return;Ce(qe+Fe.length);let G=qe,ce=0;for(let se of Fe){let me=v.get(se.name),Ae=_.get(se.name);if(me===void 0||!Ae)continue;let Qe=se.w??Ae.width,Je=se.h??Ae.height,B=c1(se.x-Ae.leftOffset*(Qe/Ae.width),se.y-Ae.topOffset*(Je/Ae.height),Qe,Je,se.clipBottom);if(!B)continue;let fe=qe*Co;j[fe+0]=B.x,j[fe+1]=B.y,j[fe+2]=B.w,j[fe+3]=B.h,j[fe+4]=me|(se.sid??5)<<16,j[fe+5]=le&255|(se.fuzz?256:0),j[fe+6]=se.cmapRow??-1,j[fe+7]=B.vMax,qe++,ce++}ce!==0&&(e.queue.writeBuffer(Pe,G*al,j,G*Co,ce*Co),H.setPipeline(L),H.setBindGroup(0,R),H.setVertexBuffer(0,Pe),H.draw(6,ce,0,G))},Re=[];for(let Fe of U)if(Fe.name===Ma&&Ee){Le(Re),Re=[];let G=_.get(Fe.name),ce=Fe.w??G?.width??256,se=Fe.h??G?.height??58;Y[0]=Fe.x,Y[1]=Fe.y,Y[2]=ce,Y[3]=se,Y[4]=P[0],Y[5]=P[1],ge[6]=le&255,ge[7]=0,e.queue.writeBuffer(I,0,A),H.setPipeline(k),H.setBindGroup(0,Ee),H.draw(6)}else Re.push(Fe);Le(Re)}}}var Kc="__CROSSHAIR",U4=11,Ig=8,Og=0,Dg=112,Fg=["....OOO....","....OGO....","....OGO....","....OOO....","OOOO...OOOO","OGGO.G.OGGO","OOOO...OOOO","....OOO....","....OGO....","....OGO....","....OOO...."];function G4(){let e=U4,t=U4,n=new Uint8Array(e*t*2);for(let r=0;r<t;r++){let o=Fg[r];for(let a=0;a<e;a++){let i=o[a];if(i===".")continue;let s=(r*e+a)*2;n[s+0]=i==="G"?Dg:Og,n[s+1]=255}}return{width:e,height:t,data:n,leftOffset:e/2,topOffset:t/2}}function H4(e,t=Bn/2,n=In/2){let r=e>0&&Number.isFinite(e)?e:Bn/In,o=Ig,a=o*(Bn/In/r);return{name:Kc,x:t,y:n,w:a,h:o,sid:5}}function Yc(e){return e.enabled&&e.mode==="play"&&!e.menuActive&&!e.automapActive&&!e.consoleOpen&&!e.freeCamActive&&!e.playerDead}var ro=28.571428571428573,Ug=250,Gg=50,jc=class{accumulator=0;lastMs;wasFrozen=!1;constructor(t){this.lastMs=t}freeze(t){this.accumulator=0,this.wasFrozen=!0,t!==void 0&&(this.lastMs=t)}beginFrame(t,n){let r=Math.max(0,t-this.lastMs);this.lastMs=t;let o=Math.min(r,Ug);return n?(this.accumulator=0,this.wasFrozen=!0):this.wasFrozen?(this.wasFrozen=!1,this.accumulator=Math.min(o,ro)):this.accumulator+=o,o}hasTic(){return this.accumulator>=ro}consumeTic(){this.accumulator-=ro}drain(){this.accumulator=0}pendingMs(){return this.accumulator}},il=class{clock;toolbarPaused=!1;userPaused=!1;webConfigOpen=!1;pointerLocked=!1;programmaticUnlock=!1;pointerLockMenuOpenedAt=null;constructor(t){this.clock=new jc(t)}toggleToolbarPause(t){return this.setToolbarPause(!this.toolbarPaused,t),this.toolbarPaused}setToolbarPause(t,n){this.toolbarPaused!==t&&this.clock.freeze(n),this.toolbarPaused=t}isToolbarPaused(){return this.toolbarPaused}toggleUserPause(t,n,r){return t!=="play"||n?!1:(this.userPaused=!this.userPaused,this.clock.freeze(r),!0)}setUserPaused(t,n){this.userPaused!==t&&this.clock.freeze(n),this.userPaused=t}isUserPaused(){return this.userPaused}setWebConfigOpen(t,n){return this.webConfigOpen===t?{shouldExitPointerLock:!1,shouldClearInput:!1}:(this.webConfigOpen=t,this.clock.freeze(n),{shouldExitPointerLock:t,shouldClearInput:t})}isWebConfigOpen(){return this.webConfigOpen}isPaused(t,n){return this.toolbarPaused||t==="play"&&(n||this.userPaused||this.webConfigOpen)}isSimFrozen(t){return this.isPaused(t.mode,t.menuActive)||t.melting||t.mode==="finale"||t.mode==="play"&&t.devFrozen}showPauseBanner(t,n){return t==="play"&&this.userPaused&&!n}onMenuActiveChange(t,n){return this.clock.freeze(n),t||(this.pointerLockMenuOpenedAt=null),{shouldExitPointerLock:t,shouldClearInput:t}}markProgrammaticUnlock(){this.programmaticUnlock=!0}isPointerLocked(){return this.pointerLocked}handlePointerLockChange(t,n,r){let o=this.pointerLocked,a=this.programmaticUnlock;if(this.pointerLocked=t,this.programmaticUnlock=!1,t)return n.menuActive||n.consoleOpen||n.mode!=="play"?(this.programmaticUnlock=!0,{shouldOpenMenu:!1,shouldExitPointerLock:!0,shouldClearInput:!1}):{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1};if(o){let i=!a&&n.mode==="play"&&!n.menuActive&&!n.consoleOpen;return i&&(this.pointerLockMenuOpenedAt=r),{shouldOpenMenu:i,shouldExitPointerLock:!1,shouldClearInput:!0}}return{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1}}shouldSuppressDuplicateEscape(t){if(this.pointerLockMenuOpenedAt===null)return!1;let n=t-this.pointerLockMenuOpenedAt;return this.pointerLockMenuOpenedAt=null,n>=0&&n<Gg}};var sl=[],Hg=10;function B4(e,t,n){e.armorPoints=200,e.armorType=2;for(let r=0;r<ae.wp_nochange;r++)(n.weaponAvailable?n.weaponAvailable(r):r<ae.wp_supershotgun)&&(e.weaponOwned[r]=!0);for(let r=0;r<e.ammo.length;r++)e.ammo[r]=e.maxAmmo[r];if(t)for(let r=0;r<e.cards.length;r++)e.cards[r]=!0}function W4(e,t,n){if(!/^[a-z0-9]$/.test(e))return;for(sl.push(e);sl.length>Hg;)sl.shift();let r=sl.join(""),o=s=>{t.message=s},a=t.mo;if(r.endsWith("iddt")){n.revealMap?.();return}let i=r.match(/idclev(\d)(\d)$/);if(i){n.warp&&n.warp(Number(i[1]),Number(i[2]))!==!1&&o("Changing Level...");return}if((n.skill?.()??Ar)!==cn)if(r.endsWith("iddqd"))t.cheatGod=!t.cheatGod,t.cheatGod&&(t.health=100,a&&(a.health=100)),o(t.cheatGod?"GOD MODE ON":"GOD MODE OFF");else if(r.endsWith("idkfa"))B4(t,!0,n),o("ALL WEAPONS, AMMO AND KEYS");else if(r.endsWith("idfa"))B4(t,!1,n),o("ALL WEAPONS AND AMMO");else if(r.endsWith("idclip")||r.endsWith("idspispopd"))t.cheatNoClip=!t.cheatNoClip,a&&(t.cheatNoClip?a.flags|=q.MF_NOCLIP:a.flags&=~q.MF_NOCLIP),o(t.cheatNoClip?"NOCLIP ON":"NOCLIP OFF");else if(r.endsWith("idchoppers"))t.weaponOwned[ae.wp_chainsaw]=!0,t.powers[0]=1,o("CHAINSAW");else if(r.endsWith("idmypos")){if(a){let s=Math.round((a.angle>>>0)/4294967296*360)%360;o(`X ${a.x>>16}  Y ${a.y>>16}  ANGLE ${s}`)}}else if(r.endsWith("idbehold"))o("inVuln, Str, Inviso, Rad, Allmap, or Lite-amp");else{let s;if(s=r.match(/idbehold([vsiral])$/)){let l="vsiral".indexOf(s[1]);t.powers[l]?(t.powers[l]=0,l===2&&a&&(a.flags&=~q.MF_SHADOW)):eo(t,l),o("Power-up Toggled")}else if((s=r.match(/idmus(\d)(\d)$/))&&n.music){let l=n.music(`D_E${s[1]}M${s[2]}`);o(l===!1?"IMPOSSIBLE SELECTION":"MUSIC CHANGED")}}}var Wg=32,Vg=128,Zg=256,Un={WALL:[1,0,0],TELEPORT:[.608,0,0],FLOOR_DIFF:[.749,.482,.294],CEIL_DIFF:[1,1,0],TWO_SIDED:[.514,.514,.514],UNSEEN:[.435,.435,.435],GRID:[.31,.31,.31],THING:[.467,1,.435],PLAYER:[1,1,1],CROSSHAIR:[.514,.514,.514]},dt=128/7,zg=[[[-dt+dt/8,0],[dt,0]],[[dt,0],[dt-dt/2,dt/4]],[[dt,0],[dt-dt/2,-dt/4]],[[-dt+dt/8,0],[-dt-dt/8,dt/4]],[[-dt+dt/8,0],[-dt-dt/8,-dt/4]],[[-dt+3*dt/8,0],[-dt+dt/8,dt/4]],[[-dt+3*dt/8,0],[-dt+dt/8,-dt/4]]],ll=16,Kg=[[[-.5,-.7],[1,0]],[[1,0],[-.5,.7]],[[-.5,.7],[-.5,-.7]]],Yg={E1M1:"E1M1: Hangar",E1M2:"E1M2: Nuclear Plant",E1M3:"E1M3: Toxin Refinery",E1M4:"E1M4: Command Control",E1M5:"E1M5: Phobos Lab",E1M6:"E1M6: Central Processing",E1M7:"E1M7: Computer Station",E1M8:"E1M8: Phobos Anomaly",E1M9:"E1M9: Military Base",E2M1:"E2M1: Deimos Anomaly",E2M2:"E2M2: Containment Area",E2M3:"E2M3: Refinery",E2M4:"E2M4: Deimos Lab",E2M5:"E2M5: Command Center",E2M6:"E2M6: Halls of the Damned",E2M7:"E2M7: Spawning Vats",E2M8:"E2M8: Tower of Babel",E2M9:"E2M9: Fortress of Mystery",E3M1:"E3M1: Hell Keep",E3M2:"E3M2: Slough of Despair",E3M3:"E3M3: Pandemonium",E3M4:"E3M4: House of Pain",E3M5:"E3M5: Unholy Cathedral",E3M6:"E3M6: Mt. Erebus",E3M7:"E3M7: Limbo",E3M8:"E3M8: Dis",E3M9:"E3M9: Warrens",E4M1:"E4M1: Hell Beneath",E4M2:"E4M2: Perfect Hatred",E4M3:"E4M3: Sever The Wicked",E4M4:"E4M4: Unruly Evil",E4M5:"E4M5: They Will Repent",E4M6:"E4M6: Against Thee Wickedly",E4M7:"E4M7: And Hell Followed",E4M8:"E4M8: Unto The Cruel",E4M9:"E4M9: Fear"};function K4(e){return Yg[e.toUpperCase()]??e}function Xc(){let e=[];for(let t=0;t<10;t++)e.push(`AMMNUM${t}`);return e}var jg=1-168/200*2,cl=.0016,V4=1.025,Z4=1.05,z4=.04,qg=16,qc=10,Xg=1e-4;function $g(e,t,n){let r=n>=1,o=e.seen||(e.flags&Zg)!==0;if(!r){if(e.flags&Vg)return null;if(!o)return t?Un.UNSEEN:null}let a=e.frontSector,i=e.backSector;return!i||!a?Un.WALL:e.special===39?Un.TELEPORT:e.flags&Wg?Un.WALL:i.floorHeight!==a.floorHeight?Un.FLOOR_DIFF:i.ceilingHeight!==a.ceilingHeight?Un.CEIL_DIFF:r?Un.TWO_SIDED:null}var Qg=1,Y4=2,j4=4,q4=8;function ul(e,t,n,r,o,a){let i=0;return e<n?i|=Qg:e>r&&(i|=Y4),t<o?i|=j4:t>a&&(i|=q4),i}function Jg(e,t,n,r,o,a,i,s){let l=ul(e,t,o,a,i,s),c=ul(n,r,o,a,i,s);for(let u=0;u<8;u++){if((l|c)===0)return[e,t,n,r];if((l&c)!==0)return null;let d=l!==0?l:c,p=0,m=0,v=n-e,_=r-t;d&q4?(p=_!==0?e+v*(s-t)/_:e,m=s):d&j4?(p=_!==0?e+v*(i-t)/_:e,m=i):d&Y4?(m=v!==0?t+_*(a-e)/v:t,p=a):(m=v!==0?t+_*(o-e)/v:t,p=o),d===l?(e=p,t=m,l=ul(e,t,o,a,i,s)):(n=p,r=m,c=ul(n,r,o,a,i,s))}return null}function X4(e=1<<18){let t=new Float32Array(e/4),n=0,r=!1,o=!0,a=!1,i=!1,s=0,l=cl,c=cl,u=0,d=0,p=0,m=0,v=!1,_=!1,h=-1024,f=1024,S=-1024,g=1024,b=1.6,P=!0,N=Array.from({length:qc},()=>null),E=0,M=!1,w=!1,C=!1,L=!1,W=!1,Q=!1,he="",ne=D=>D?jg:-1,K=D=>1-ne(D),k=D=>(ne(D)+1)*.5;function I(){return K(P)/(2*qg)}function A(){let D=I();if(!_)return Math.min(Xg,D);let ie=Math.max(1,f-h),ue=Math.max(1,g-S),ke=1.9*b/ie,Ie=.95*K(P)/ue;return Math.min(D,Math.max(1e-5,Math.min(ke,Ie)))}function Y(D){let ie=A(),ue=I();return Number.isFinite(D)?D<ie?ie:D>ue?ue:D:ie}function ge(){_&&(p<h?p=h:p>f&&(p=f),m<S?m=S:m>g&&(m=g))}function be(){C=L=W=Q=!1}function Ee(){M=w=!1,be()}function Z(D,ie){if(D===0&&ie===0)return;i=!1;let ue=z4*b/l,ke=z4/l;p+=D*ue,m+=ie*ke,ge()}function te(){r=!1,Ee()}function Se(){te(),N.fill(null),E=0,i=!1,_=!1,v=!1,l=cl,c=cl,s=0,n=0}return{get active(){return r},get followMode(){return o},get grid(){return a},get bigState(){return i},get reveal(){return s},get zoom(){return l},get minZoom(){return A()},get maxZoom(){return I()},get centerX(){return p},get centerY(){return m},get marks(){return N},get data(){return t},get vertexCount(){return n},toggle(){r?te():r=!0},stop:te,resetLevel:Se,clearHeldKeys:Ee,panByNdc(D,ie){!r||o||!Number.isFinite(D)||!Number.isFinite(ie)||D===0&&ie===0||(i=!1,p+=D*b/l,m+=ie/l,ge())},zoomByFactor(D){r&&(!Number.isFinite(D)||D<=0||(i=!1,l=Y(l*D)))},setFollowMode(D){o=!!D,o&&be()},setGrid(D){a=!!D},cheatCycle(){return r?(s=(s+1)%3,!0):!1},consumeMessage(){let D=he;return he="",D},key(D,ie=!0,ue=!1){if(!ie)return D==="Equal"||D==="NumpadAdd"?M=!1:D==="Minus"||D==="NumpadSubtract"?w=!1:D==="ArrowLeft"?C=!1:D==="ArrowRight"?L=!1:D==="ArrowUp"?W=!1:D==="ArrowDown"&&(Q=!1),!1;if(!r)return!1;if(D==="Equal"||D==="NumpadAdd")return!ue&&!M&&(M=!0,i=!1,l=Y(l*Z4)),!0;if(D==="Minus"||D==="NumpadSubtract")return!ue&&!w&&(w=!0,i=!1,l=Y(l/Z4)),!0;if(D==="KeyF")return ue||(o=!o,o&&be(),he=o?"Follow Mode ON":"Follow Mode OFF"),!0;if(D==="KeyG")return ue||(a=!a,he=a?"Grid ON":"Grid OFF"),!0;if(D==="KeyM")return ue||(N[E]={x:p,y:m},he=`Marked Spot ${E}`,E=(E+1)%qc),!0;if(D==="KeyC")return ue||(N.fill(null),E=0,he="All Marks Cleared"),!0;if(D==="Digit0"||D==="Numpad0")return ue||(i=!i,i?(c=l,u=p,d=m,l=A(),_&&(p=(h+f)*.5,m=(S+g)*.5)):(l=Y(c),o||(p=u,m=d,ge()))),!0;if(!o){if(D==="ArrowLeft")return!ue&&!C&&(C=!0,Z(-1,0)),!0;if(D==="ArrowRight")return!ue&&!L&&(L=!0,Z(1,0)),!0;if(D==="ArrowUp")return!ue&&!W&&(W=!0,Z(0,1)),!0;if(D==="ArrowDown")return!ue&&!Q&&(Q=!0,Z(0,-1)),!0}return!1},tick(){if(r&&(M&&!w?(i=!1,l=Y(l*V4)):w&&!M&&(i=!1,l=Y(l/V4)),!o)){let D=(L?1:0)-(C?1:0),ie=(W?1:0)-(Q?1:0);(D!==0||ie!==0)&&Z(D,ie)}},prepare(D,ie,ue,ke,Ie,Ke=!0,Me=0,R=0){if(b=ke>0?ke:1,P=Ke,!_&&D.length>0){let G=1/0,ce=-1/0,se=1/0,me=-1/0;for(let Ae of D){let Qe=Ae.v1x/65536,Je=Ae.v1y/65536,B=Ae.v2x/65536,fe=Ae.v2y/65536;Qe<G&&(G=Qe),Qe>ce&&(ce=Qe),B<G&&(G=B),B>ce&&(ce=B),Je<se&&(se=Je),Je>me&&(me=Je),fe<se&&(se=fe),fe>me&&(me=fe)}Number.isFinite(G)&&(h=G,f=ce,S=se,g=me,_=!0)}l=i?A():Y(l);let V=ie.x/65536,j=ie.y/65536;i&&_?(p=(h+f)*.5,m=(S+g)*.5):o||!v?(p=V,m=j,v=!0):ge();let Pe=ne(Ke),de=1,Ce=k(Ke),qe=l/b,Te=l,H=0,U=(G,ce,se,me,Ae)=>{if(H+10>t.length)return;let Qe=Jg(G,ce,se,me,-1,1,Pe,de);Qe&&(t[H]=Qe[0],t[H+1]=Qe[1],t[H+2]=Ae[0],t[H+3]=Ae[1],t[H+4]=Ae[2],t[H+5]=Qe[2],t[H+6]=Qe[3],t[H+7]=Ae[0],t[H+8]=Ae[1],t[H+9]=Ae[2],H+=10)},le=(G,ce,se,me,Ae)=>{U((G-p)*qe,(ce-m)*Te+Ce,(se-p)*qe,(me-m)*Te+Ce,Ae)};if(a){let G=p-1/qe,ce=p+1/qe,se=m+(Pe-Ce)/Te,me=m+(de-Ce)/Te,Ae=128;for(;(ce-G)/Ae>200||(me-se)/Ae>200;)Ae*=2;let Qe=Me+Math.ceil((G-Me)/Ae)*Ae;for(let B=Qe;B<=ce;B+=Ae)le(B,se,B,me,Un.GRID);let Je=R+Math.ceil((se-R)/Ae)*Ae;for(let B=Je;B<=me;B+=Ae)le(G,B,ce,B,Un.GRID)}for(let G of D){let ce=$g(G,Ie,s);ce&&le(G.v1x/65536,G.v1y/65536,G.v2x/65536,G.v2y/65536,ce)}if(s>=2)for(let G of ue){if(G.player||G.type===oe.MT_TELEPORTMAN||G.state===it.S_NULL)continue;let ce=(G.angle>>>0)/4294967296*Math.PI*2,se=Math.cos(ce),me=Math.sin(ce),Ae=G.x/65536,Qe=G.y/65536;for(let[[Je,B],[fe,Be]]of Kg)le(Ae+(Je*se-B*me)*ll,Qe+(Je*me+B*se)*ll,Ae+(fe*se-Be*me)*ll,Qe+(fe*me+Be*se)*ll,Un.THING)}if(!o){let ce=.025/b;U(-ce,Ce,ce,Ce,Un.CROSSHAIR),U(0,Ce-.025,0,Ce+.025,Un.CROSSHAIR)}let Le=(ie.angle>>>0)/4294967296*Math.PI*2,Re=Math.cos(Le),Fe=Math.sin(Le);for(let[[G,ce],[se,me]]of zg)le(V+(G*Re-ce*Fe),j+(G*Fe+ce*Re),V+(se*Re-me*Fe),j+(se*Fe+me*Re),Un.PLAYER);return n=H/5,H},hudQuads(D,ie,ue=!0){if(!r)return[];let ke=[],Ie=ue?168:200,Ke=k(ue),Me=l/b,R=l;for(let Pe=0;Pe<qc;Pe++){let de=N[Pe];if(!de)continue;let Ce=(de.x-p)*Me,qe=(de.y-m)*R+Ke,Te=(Ce+1)*160,H=(1-qe)*100;Te>=2&&Te<=316&&H>=2&&H<=Ie-6&&ke.push({name:`AMMNUM${Pe}`,x:Math.round(Te-2),y:Math.round(H-2)})}let V=D.get("STCFN065")?.height??7,j=(ue?167:199)-V;return ke.push(...Ln(D,K4(ie),0,j)),ke}}}var $4=160,Q4=Math.PI*.6,J4=2400<<16;function e5(e){let t=e.x,n=e.y,r=(e.angle>>>0)/4294967296*Math.PI*2-Q4/2;for(let o=0;o<$4;o++){let a=r+Q4*(o/($4-1)),i=t+Math.cos(a)*J4|0,s=n+Math.sin(a)*J4|0;fr(t,n,i,s,Xn|u0,l=>{let c=l.line;if(!c)return!0;if(!c.backSector||!c.frontSector)return un(t,n,c)===1||c.frontSector&&c.frontSector.ceilingHeight<=c.frontSector.floorHeight?!0:(c.seen=!0,!1);c.seen=!0;let u=Math.min(c.frontSector.ceilingHeight,c.backSector.ceilingHeight),d=Math.max(c.frontSector.floorHeight,c.backSector.floorHeight);return u>d})}}var e7=e=>`
struct VSOut { @builtin(position) pos: vec4f, @location(0) color: vec3f };
@vertex fn vs(@location(0) p: vec2f, @location(1) c: vec3f) -> VSOut {
  var o: VSOut; o.pos = vec4f(p, 0.0, 1.0); o.color = c; return o;
}
${e?`
@vertex fn bgVs(@builtin(vertex_index) i: u32) -> VSOut {
  var p = array(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var o: VSOut; o.pos = vec4f(p[i], 0.0, 1.0); o.color = vec3f(0.0); return o;
}
struct FsOut { @location(0) color: vec4f, @location(1) nd: vec4f, @location(2) mval: vec4u };
@fragment fn fs(in: VSOut) -> FsOut {
  var o: FsOut;
  o.color = vec4f(in.color, 1.0);
  o.nd = vec4f(0.0, 0.0, 0.0, 0.0);
  o.mval = vec4u(0u, 0u, 0u, ${5}u);
  return o;
}
`:`
@fragment fn fs(in: VSOut) -> @location(0) vec4f { return vec4f(in.color, 1.0); }
`}
`;function t5(e,t,n){let r=!!n,o=e.createShaderModule({label:"automap",code:e7(r)}),a=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],i={format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"},s=e.createRenderPipeline({label:"automap-lines",layout:"auto",vertex:{module:o,entryPoint:"vs",buffers:[{arrayStride:20,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x3"}]}]},fragment:{module:o,entryPoint:"fs",targets:a},primitive:{topology:"line-list"},depthStencil:i}),l=r?e.createRenderPipeline({label:"automap-bg",layout:"auto",vertex:{module:o,entryPoint:"bgVs"},fragment:{module:o,entryPoint:"fs",targets:a},primitive:{topology:"triangle-list"},depthStencil:i}):null,c=1<<18,u=e.createBuffer({label:"automap-verts",size:c,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),d=X4(c);return{get active(){return d.active},get followMode(){return d.followMode},get grid(){return d.grid},get bigState(){return d.bigState},toggle:()=>d.toggle(),stop:()=>d.stop(),resetLevel:()=>d.resetLevel(),setFollowMode:p=>d.setFollowMode(p),setGrid:p=>d.setGrid(p),key:(p,m,v)=>d.key(p,m,v),clearHeldKeys:()=>d.clearHeldKeys(),panByNdc:(p,m)=>d.panByNdc(p,m),zoomByFactor:p=>d.zoomByFactor(p),tick:()=>d.tick(),cheatCycle:()=>d.cheatCycle(),consumeMessage:()=>d.consumeMessage(),prepare(p,m,v,_,h,f,S,g){let b=d.prepare(p,m,v,_,h,f,S,g);b>0&&e.queue.writeBuffer(u,0,d.data,0,b)},hudQuads(p,m,v){return d.hudQuads(p,m,v)},draw(p){l&&(p.setPipeline(l),p.draw(3)),d.vertexCount!==0&&(p.setPipeline(s),p.setVertexBuffer(0,u),p.draw(d.vertexCount))}}}var t7=new Set(["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ShiftLeft","ShiftRight"]);function n5(){let e=[0,0,0],t=0,n=0,r=new Set,o={active:!1,toggle(a,i){o.active=!o.active,r.clear(),o.active&&(e[0]=a[0],e[1]=a[1],e[2]=a[2],t=i,n=0)},key(a,i){return!o.active||!t7.has(a)?!1:(i?r.add(a):r.delete(a),!0)},clearKeys(){r.clear()},mouse(a,i){if(!o.active)return;t-=a*.002,n-=i*.002;let s=Math.PI/2-.01;n=Math.max(-s,Math.min(s,n))},update(a){if(!o.active)return;let s=(r.has("ShiftLeft")||r.has("ShiftRight")?900:400)*a,l=Math.cos(t),c=Math.sin(t),u=0,d=0,p=0;r.has("KeyW")&&(u+=1),r.has("KeyS")&&(u-=1),r.has("KeyD")&&(d+=1),r.has("KeyA")&&(d-=1),r.has("KeyE")&&(p+=1),r.has("KeyQ")&&(p-=1),e[0]+=(l*u+c*d)*s,e[2]+=(-c*u+l*d)*s,e[1]+=p*s},view(){let a=Math.cos(n),i=Math.sin(n),s=Math.cos(t)*a,l=i,c=-Math.sin(t)*a;return{eye:[e[0],e[1],e[2]],target:[e[0]+s,e[1]+l,e[2]+c]}}};return o}function r5(e,t){let n=e.lump(t);if(n.length<14)throw new Error(`${t}: too short to be a demo`);let r=n[0];if(r<104||r>109)throw new Error(`${t}: demo version ${r} unsupported (want 104-109)`);let o={name:t,version:r,skill:n[1],episode:n[2],map:n[3],deathmatch:n[4]!==0,respawnParm:n[5]!==0,fastParm:n[6]!==0,noMonsters:n[7]!==0,consolePlayer:n[8],playerInGame:[n[9]!==0,n[10]!==0,n[11]!==0,n[12]!==0],cmds:[]},a=13;for(;a<n.length&&n[a]!==128;){if(a+4>n.length)throw new Error(`${t}: truncated ticcmd at ${a}`);o.cmds.push({forwardMove:n[a]<<24>>24,sideMove:n[a+1]<<24>>24,angleTurn:n[a+2]<<8,buttons:n[a+3]}),a+=4}if(a>=n.length)throw new Error(`${t}: no DEMOMARKER \u2014 truncated`);return o}var n7="The server is rate limiting this visitor (HTTP 429); please try again in a minute.";function o5(e,t,n,r){let o=r?.document??document,a=r?.assetGate??xr,i=r?.storage===void 0?It():r.storage,s=o.querySelector("#render-pack"),l=o.querySelector("#render-pack-status"),c=s?.closest(".c-pack")??null,u=null;if(!s){s=o.createElement("select"),s.id="render-pack",s.setAttribute("aria-label","Render Pack"),l=o.createElement("span"),l.id="render-pack-status",l.setAttribute("aria-live","polite");let h=o.querySelector("#toolbar");if(h){let f=o.createElement("span");f.className="c-pack",f.appendChild(o.createTextNode("render pack: ")),f.appendChild(s),f.appendChild(l),h.insertBefore(f,h.querySelector("#controls-btn")),c=f}else{let f=o.createElement("div");f.id="render-pack-ui",f.style.cssText="position:fixed;top:8px;right:8px;z-index:20;display:inline-flex;align-items:center;gap:6px;font:12px/1.3 monospace;color:#d8dce0;background:rgba(14,14,18,0.88);border:1px solid #444;border-radius:5px;padding:4px 8px;user-select:none;letter-spacing:0.01em;transition:background 120ms,border-color 120ms;";let S=o.querySelector("#controls-btn.ctrl-floating");S&&(f.style.top=`${Math.round(S.getBoundingClientRect().bottom)+6}px`);let g=o.createElement("label");g.htmlFor="render-pack",g.textContent="Render Pack:",g.style.cssText="color:#aeb5bd;white-space:nowrap;",s.style.cssText="font:inherit;color:#fff;background:#24262b;border:1px solid #555;border-radius:3px;padding:2px 6px;cursor:pointer;outline:none;",l.style.cssText="font-size:11px;color:#9ecbff;white-space:nowrap;display:none;",f.appendChild(g),f.appendChild(s),f.appendChild(l),o.body.appendChild(f),c=f,u=f}}let d=h=>{let f=h.filter(g=>!g.hidden);s.replaceChildren();for(let g of f){let b=o.createElement("option");b.value=g.id,b.textContent=g.label,b.title=g.description,s.appendChild(b)}let S=t.pendingId??t.activeId;f.some(g=>g.id===S)&&(s.value=S)},p=h=>{let f=h.pendingId??h.activeId;Array.from(s.options).some(b=>b.value===f)&&(s.value=f),s.dataset.state=h.status,s.dataset.pack=h.activeId;let g=h.status==="error"&&a.rateLimited;s.title=g&&h.error?`${h.error} \u2014 ${n7}`:h.error??h.activePack.description,l&&(h.status==="loading"?(l.textContent="Loading...",l.style.color="#9ecbff",l.style.display=""):h.status==="error"?(l.textContent=g?"Rate limited":"Unavailable",l.style.color="#ff8b8b",l.style.display=""):(l.textContent="",l.style.display="none")),u&&(h.status==="loading"?(u.style.background="rgba(25,35,62,0.92)",u.style.borderColor="#58a6ff"):h.status==="error"?(u.style.background="rgba(85,24,24,0.92)",u.style.borderColor="#f85149"):h.activeId!==Or?(u.style.background="rgba(18,62,36,0.92)",u.style.borderColor="#3fb950"):(u.style.background="rgba(14,14,18,0.88)",u.style.borderColor="#444"))};d(t.registry.list({includeHidden:!0})),t.registry.onChange(d),t.onChange(p),p({activeId:t.activeId,activePack:t.activePack,pendingId:t.pendingId,status:t.status,error:t.error});let m=c??s;m.addEventListener("mousedown",h=>h.stopPropagation()),m.addEventListener("pointerdown",h=>h.stopPropagation()),m.addEventListener("click",h=>h.stopPropagation());let v=()=>typeof s.closest=="function"&&!!s.closest(".mcfg-sheet");s.addEventListener("keydown",h=>{if(v()){h.key!=="Escape"&&h.stopPropagation();return}h.stopPropagation(),h.key==="Escape"&&(s.blur(),e.focus())}),s.addEventListener("change",()=>{let h=s.value;v()||(s.blur(),e.focus()),a.reset(),t.select(h).then(f=>{if(f){n?.(`RENDER PACK: ${t.activePack.label.toUpperCase()}`),ls(t.activeId,i),r?.onUserSelect?.(t.activeId);let S=new URLSearchParams(location.search);S.delete("hd"),S.delete("upscaled"),t.activeId===Or?S.delete("pack"):S.set("pack",t.activeId);let g=S.toString();history.replaceState(null,"",g?`?${g}`:location.pathname)}else n?.(a.rateLimited?"RENDER PACK RATE LIMITED - RETRY SHORTLY":"RENDER PACK UNAVAILABLE")})});let _=t.registry.resolveInitialPackId(location.search,Or,R1(i));if(_!==t.activeId){let h=wc(location.search,Tc(i));t.select(_,h!==null?{waterPbrOverride:h}:void 0)}return s}var fl=new Stats;fl.showPanel(1);document.body.appendChild(fl.dom);var o7="E1M1",a5=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],$c=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};async function i5(e,t,n){let r=n5(),o=D4(n,ol),i=P4(location.search).greeting,s=!1,l="";function c(){let x=o.activePack,O=Mi(x),y=!!(x.holiday?.retroStyle??x.textures?.scale===1);n.setChristmasMode?.(O,y);let ee=A4(O&&(x.holiday?.menuGreeting??!0),i);s=ee.visible;let re=ee.visible?`${ee.text}|${y?"retro":"upscaled"}`:"";if(re!==l)if(l=re,ee.visible&&typeof document<"u"){let ve=w4(ee.text,y?"retro":"upscaled");n.setHolidayBanner?.(ve,y)}else n.setHolidayBanner?.(null,!1)}let u=new Float32Array(ln*4),d=new Float32Array(ln*4),p=gu(t),m=Ua(t),v=_1(),_=T1(),h=v4(),f=t.checkNumForName("HELP2")>=0,S=t.checkNumForName("MAP01")>=0,g=t.checkNumForName("E2M1")<0&&!S,b=o4(t),P=x=>t.checkNumForName(x)>=0,N=1024,E=new Float32Array(N*6),M=!!n.postProcess;function w(x,O){let y=Vl(t,x.map,p,M);return Rs(new Set(p.keys()),x.map.sideDefs),O&&Zd(O),n.setLevel(y,x.sim.sectors.length),{level:x,geo:y}}function C(x,O,y,ee={}){let re=i3(t,x,O,y,ee);return w(re)}let L=2,W=0,Q=!1,he=!0,ne=!1,K=new ns,k=C(o7,L);h.reset(k.level.player);function I(x){W++,k=x,Wt=null,j=!1,Pe=!1,h.reset(x.level.player),n.automap.resetLevel(),Ha(x.level.map.name),x.level.player.mo&&so(x.level.player.mo),x.level.player.autoAim=he,x.level.player.pitch=0,K.clearAccumulators(),Vo(r4(x.level.map.name),!0)}let A="title",Y=new il(performance.now()),ge="",be=new URLSearchParams(location.search),Ee=be.has("magenta"),Z=be.has("playerpos"),te=!1,Se=-1,D="TITLEPIC",ie=0,ue=null,ke=0;function Ie(x,O){n.automap.stop(),D=x,ie=O,A="title",Ha(),x==="TITLEPIC"&&Vo(e4(P),!1)}function Ke(x){ue=r5(t,`DEMO${x}`),ke=0,I(C(`E${ue.episode}M${ue.map}`,ue.skill,void 0,{fastMonsters:ue.fastParm,respawnMonsters:ue.respawnParm,noMonsters:ue.noMonsters})),k.level.player.autoAim=!0,k.level.player.pitch=0,A="attract"}function Me(){Se=(Se+1)%6;let x=z3(Se,f);x.kind==="page"?Ie(x.name,x.tics):Ke(x.num)}let R="",V=!1,j=!1,Pe=!1,de=x=>(parseInt(x.slice(3),10)||1)-1;function Ce(x){n.automap.stop();let O=k.level.player,y=k.level.map.name;/^E\dM9$/i.test(y)&&(Q=!0),R=b1(y,x),v.start({last:de(y),next:de(R),kills:es(O.killCount,k.level.totalKills),items:es(O.itemCount,k.level.totalItems),secret:es(O.secretCount,k.level.totalSecret),time:Math.floor(mn()/35),par:g1(y),episodeEnd:/M8$/i.test(y)&&!x,didsecret:Q}),Y.setUserPaused(!1,performance.now()),A="intermission",at(),Ha(),Vo(t4(P),!0)}function qe(){Y.setUserPaused(!1,performance.now()),Ft(),I(C(k.level.map.name,L)),A="play",Y.clock.freeze(performance.now())}let Te=!1,H="",U=["webgpu-doom console. try: god, noclip, warp E1M3, give, kill"];function le(x){let O=x.trim().toLowerCase();if(!O)return;U.push(`> ${O}`);let[y,ee]=O.split(/\s+/),re=k.level.player;switch(y){case"god":re.cheatGod=!re.cheatGod,re.cheatGod&&(re.health=Math.max(re.health,100),re.mo&&(re.mo.health=re.health)),U.push(`god mode ${re.cheatGod?"ON":"off"}`);break;case"noclip":re.cheatNoClip=!re.cheatNoClip,re.mo&&(re.mo.flags=re.cheatNoClip?re.mo.flags|q.MF_NOCLIP:re.mo.flags&~q.MF_NOCLIP),U.push(`noclip ${re.cheatNoClip?"ON":"off"}`);break;case"warp":case"map":{let ve=(ee??"").toUpperCase();/^E\dM\d$/.test(ve)&&t.checkNumForName(ve)>=0?(Y.setUserPaused(!1,performance.now()),I(C(ve,L,re)),A="play",Y.clock.freeze(performance.now()),U.push(`warped to ${ve}`)):U.push(`no such map: ${ee}`);break}case"give":for(let ve=0;ve<ae.wp_nochange;ve++)Sa(t,ve)&&(re.weaponOwned[ve]=!0);re.ammo=re.maxAmmo.map(ve=>ve);for(let ve=0;ve<6;ve++)re.cards[ve]=!0;re.armorPoints=200,re.armorType=2,U.push("gave all weapons, ammo, keys, armour");break;case"kill":{let ve=0;for(let Ue of k.level.sim.sectors)for(let Ge=Ue.thingList;Ge;Ge=Ge.snext)Ge.flags&q.MF_COUNTKILL&&Ge.health>0&&(Ge.health=0,uc(null,Ge),ve++);U.push(`killed ${ve} monsters`);break}case"skill":{let ve=parseInt(ee??"2",10);L=Number.isNaN(ve)?2:Math.max(0,Math.min(4,ve)),U.push(`skill = ${L} (applies on next level load)`);break}case"freecam":{let ve=re.mo;ve&&(r.toggle([ve.x/65536,re.viewZ/65536,Xt(ve.y/65536)],ve.angle/4294967296*Math.PI*2),r.active&&document.pointerLockElement!==e&&e.requestPointerLock()),U.push(`free camera ${r.active?"ON \u2014 WASD move, mouse look, Q/E down/up, Shift fast":"off"}`),Te=!1;break}case"pack":case"renderpack":{let ve=O.slice(y.length).trim();if(!ve){let Ge=o.list().map(Zt=>Zt.id).join(", ");U.push(`render pack: ${o.activeId} [${Ge}]`);break}if(ve==="next"||ve==="cycle"){o.cycle().then(Ge=>{for(Ge&&Ur(),U.push(Ge?`render pack: ${o.activePack.label}`:o.error??"render pack failed");U.length>6;)U.shift()}),U.push("switching render pack...");break}let Ue=o.registry.find(ve);if(!Ue){let Ge=o.list().map(Zt=>Zt.id).join(", ");U.push(`unknown pack: ${ve} [${Ge}]`);break}o.select(Ue.id).then(Ge=>{for(Ge&&Ur(),U.push(Ge?`render pack: ${o.activePack.label}`:o.error??"render pack failed");U.length>6;)U.shift()}),U.push(`loading render pack ${Ue.label}...`);break}case"greeting":{let ve=x.trim().slice(y.length).trim();i=ve?Lo(ve):null,c(),U.push(i?`holiday greeting: ${i}`:"holiday greeting reset to default");break}default:U.push(`unknown: ${y}`)}for(;U.length>6;)U.shift()}let Le="",Re="",Fe=0,G=4e3;function ce(x,O=!1){!O&&!Qe||(Le=x,Re=x,Fe=G)}let se=null,me=c3(),Ae=0,Qe=!0,Je=7,B=!0,fe=new Bs,Be=null,ot=null,Dt=!1,Lt=!1,jt=()=>({alwaysRun:fe.alwaysRun,mouseSens:K.sensitivity,mouseMove:K.mouseMove,verticalLook:K.verticalLook,invertMouseY:K.invertY,autoAim:he,crosshair:ne});function Ht(x){fe.setAlwaysRun(x.alwaysRun),K.setSensitivity(x.mouseSens),x.verticalLook?K.setVerticalLook(!0):K.setMouseMove(x.mouseMove),K.setInvertY(x.invertMouseY),he=x.autoAim,ne=x.crosshair,A!=="attract"&&(k.level.player.autoAim=he),k.level.player.pitch=0}function pt(){Lt&&k1(jt())}let an=C1();Ht(an);let Ct=V1(),sn=H1(location.search),Cn=()=>sn??Ct.mode;function Bt(){Lt&&Z1(Ct)}let Gn=new Zs,Nt=jm({mode:Cn()}),hn=O1();n.automap.setFollowMode(hn.followMode),n.automap.setGrid(hn.grid);function Fr(){let x={followMode:n.automap.followMode,grid:n.automap.grid};x.followMode===hn.followMode&&x.grid===hn.grid||(hn=x,D1(x))}function Ur(){ls(o.activeId),n.postProcess&&Ys(n.postProcess.isWaterPbrEnabled())}function rr(x,O){if(A!=="play"||k.level.player.state!==ga||k.level.player.health<=0)return!1;let y=u3(k.level,L,O);return m3(me,x,y)?(k.level.player.message="GAME SAVED.",!0):!1}function ka(x){let O=p3(me,x,t);if(!O)return!1;try{let y=f3(t,O);return L=y.skill,ue=null,te=!1,Pe=!1,j=!1,Y.setUserPaused(!1,performance.now()),Ft(),n.automap.active&&n.automap.toggle(),I(w(y.level,y.buttons)),A="play",Y.clock.freeze(performance.now()),Le="",Fe=0,Ae++,!0}catch{return!1}}let we=new nl({newGame:(x,O=1)=>{L=x,Q=!1,ue=null,Y.setUserPaused(!1,performance.now()),Ft(),I(C(`E${O}M1`,L)),A="play",Y.clock.freeze(performance.now()),we.close()},onActiveChange:x=>{let{shouldExitPointerLock:O,shouldClearInput:y}=Y.onMenuActiveChange(x,performance.now());y&&Ft(),O&&at(),x||fe.clearMouse()},endGame:()=>{Q=!1,Y.setUserPaused(!1,performance.now()),Ft(),ue=null,at(),Se=-1,Me()},quitGame:()=>{Q=!1,Y.setUserPaused(!1,performance.now()),Ft(),ue=null,at(),p1(),Se=-1,Me(),t.checkNumForName("ENDOOM")>=0&&(se?.(),se=j3(t.lump("ENDOOM"),()=>{se=null,Se=-1,Me()}))},isInGame:()=>A==="play"||A==="intermission"||A==="finale",hasEpisode:x=>t.checkNumForName(`E${x}M1`)>=0,hasLump:x=>t.checkNumForName(x)>=0,setSfxVolume:x=>b.setSfxVolume(x),setMusicVolume:x=>b.setMusicVolume(x),setScreenSize:x=>{Je=x,B=x<8},setStatusBar:x=>{B=x},setMessages:x=>{Qe=x},setGamma:x=>n.setGamma(x),setMouseSens:x=>{K.setSensitivity(x),Be?.sync(),pt()},showMessage:(x,O)=>ce(x,O),onOptionsChange:x=>Y1(x),canSave:()=>A==="play"&&k.level.player.state===ga&&k.level.player.health>0,getSaveSlots:()=>d3(me).map(x=>x?.description??null),saveGame:(x,O)=>rr(x,O),loadGame:x=>ka(x),onOpen:()=>{Ft(),at()},useHolidayBanner:()=>s},{...K1(),mouseSens:an.mouseSens});Be=N4(e,{getState:jt,setAlwaysRun:x=>{fe.setAlwaysRun(x),Be?.sync(),pt()},setMouseSens:x=>{K.setSensitivity(x),we.syncMouseSens(K.sensitivity),Be?.sync(),pt()},setMouseMove:x=>{K.setMouseMove(x),K.verticalLook||(k.level.player.pitch=0),Be?.sync(),pt()},setVerticalLook:x=>{K.setVerticalLook(x),K.verticalLook||(k.level.player.pitch=0),Be?.sync(),pt()},setInvertMouseY:x=>{K.setInvertY(x),Be?.sync(),pt()},setAutoAim:x=>{he=x,A!=="attract"&&(k.level.player.autoAim=x),Be?.sync(),pt()},setCrosshair:x=>{ne=x,Be?.sync(),pt()},resetDefaults:()=>{Ht({...ss}),we.syncMouseSens(K.sensitivity),Ct={...cs},sn=null,Nt.setMode(Ct.mode),Tn.applyPrefs(Ct),Be?.sync(),pt(),Bt()},touch:{getState:()=>({...Ct}),getStatus:()=>({active:Nt.isActive(),urlOverride:sn}),setMode:x=>{sn=null,Ct={...Ct,mode:x},Nt.setMode(x),Be?.sync(),Bt()},setOpacity:x=>{Ct={...Ct,opacity:x},Tn.applyPrefs(Ct),Be?.sync(),Bt()},setLeftHanded:x=>{Ct={...Ct,leftHanded:x},Tn.applyPrefs(Ct),Be?.sync(),Bt()}}},{onSync:x=>{Dt=x,ot?.syncStatus()}});let kn=x=>Sa(t,x),Tn=A3(e,{touchInput:Gn,isForcedOn:()=>Nt.isForcedOn(),notifyTouchActivity:()=>Nt.notifyTouchActivity(),unlockAudio:()=>b.unlock(),addLookDelta:(x,O)=>{A!=="play"||we.active||Te||r.active||te||Y.isPaused(A,we.active)||k.level.player.state===Ot||Gn.addLookDelta(x,O,K.sensitivity,K.verticalLook,K.invertY)},openMenu:()=>{we.active||we.open()},toggleMenu:()=>{we.active?we.key("Escape",void 0,n.patchOf):we.open()},sendMenuKey:(x,O)=>{we.key(x,O,n.patchOf),we.active&&(Wt=null)},menuPointerDown:(x,O)=>{we.pointerDown(x,O,0,n.patchOf)},menuPointerDrag:(x,O)=>{we.pointerDrag(x,O,n.patchOf)},commitSaveName:x=>{we.commitSaveString(x,n.patchOf)},cancelSaveName:()=>{we.cancelSaveString()},toggleAutomap:()=>{A==="play"&&!we.active&&!Te&&k.level.player.state!==Ot&&n.automap.toggle()},automapKey:(x,O)=>{if(n.automap.key(x,O,!1)){let y=n.automap.consumeMessage();y&&(k.level.player.message=y),Fr()}},automapPan:(x,O)=>{n.automap.panByNdc?.(x,O)},automapZoom:x=>{n.automap.zoomByFactor?.(x)},selectWeaponSlot:x=>{A!=="play"||we.active||Te||r.active||k.level.player.state===Ot||x>=0&&x<=6&&(Wt=x)},cycleWeapon:x=>{if(A!=="play"||we.active||Te||r.active||k.level.player.state===Ot)return;let O=b3(k.level.player,x,kn,g);O!==null&&(Wt=O)},advanceScreen:()=>{(A==="intermission"||A==="finale")&&(j=!0)},respawnPlayer:()=>{A==="play"&&k.level.player.state===Ot&&!we.active&&!Te&&(Pe=!0)},toggleSettings:()=>{if(ot?.isMobileMode()){ot.toggle();return}Be&&(Be.isOpen()?Be.close(!1):Be.open())}});Tn.applyPrefs(Ct),Tn.setActive(Nt.isActive()),Nt.onChange(x=>{Tn.setActive(x),Be?.sync()}),Lt=!0;let Wt=null;function Ft(){fe.clearHeld(),K.clearAccumulators(),Tn.clearHeld(),Gn.clearHeld(),Wt=null,r.clearKeys(),n.automap.clearHeldKeys()}function at(){document.pointerLockElement===e&&(Y.markProgrammaticUnlock(),document.exitPointerLock())}let br={warp:(x,O)=>{let y=`E${x}M${O}`;return t.checkNumForName(y)<0?!1:(n.automap.active&&n.automap.toggle(),Y.setUserPaused(!1,performance.now()),I(C(y,L)),A="play",Y.clock.freeze(performance.now()),ge!==""&&!te&&n.requestWipe(),ge=`${A}:${k.level.map.name}:${D}`,k.level.player.message="Changing Level...",!0)},music:x=>t.checkNumForName(x)<0?!1:(Vo(x,!0),!0),revealMap:()=>n.automap.cheatCycle(),skill:()=>L,weaponAvailable:x=>Sa(t,x)};addEventListener("keydown",x=>{if(Jr(x.target))return;if(x.metaKey||ac(x.code)){Ft();return}if(x.ctrlKey&&x.code!=="ControlLeft"&&x.code!=="ControlRight"||K3(x))return;if(b.unlock(),x.repeat&&(x.code==="Escape"||x.code==="Pause"||x.code==="Backquote")){x.preventDefault();return}if(x.code==="Backquote"&&!we.isTyping()&&!we.hasMessage()){Te=!Te,H="",Te&&(Ft(),at()),x.preventDefault();return}if(Te){if(x.code==="Enter"&&x.repeat){x.preventDefault();return}x.code==="Enter"?(le(H),H=""):x.code==="Backspace"?H=H.slice(0,-1):x.code==="Escape"?Te=!1:x.key.length===1&&(H+=x.key),x.preventDefault();return}if(x.code==="Escape"&&we.active&&Y.shouldSuppressDuplicateEscape(performance.now())){x.preventDefault();return}if(we.messageText!==null&&x.repeat){x.preventDefault();return}if(we.key(x.code,x.key,n.patchOf)){we.active&&(Wt=null),x.preventDefault();return}if(we.active)return;if(A==="attract"||A==="title"){if(js(x.code))return;x.repeat||we.open(),x.preventDefault();return}if(x.code==="Pause"&&Y.toggleUserPause(A,we.active,performance.now())){Ft(),x.preventDefault();return}if((A==="intermission"||A==="finale")&&(Wm.has(x.code)||A==="finale"&&x.code==="KeyE")){x.repeat||(j=!0),x.preventDefault();return}if(r.key(x.code,!0)){x.preventDefault();return}if(Y.isPaused(A,we.active))return;if(A==="play"&&k.level.player.state===Ot&&Vm.has(x.code)){x.repeat||(Pe=!0),x.preventDefault();return}if(A==="play"&&x.code==="Tab"){x.repeat||n.automap.toggle(),x.preventDefault();return}if(A==="play"&&!x.repeat&&!r.active&&!x.altKey&&!x.ctrlKey&&!x.metaKey){let y=zm(x.key,x.code);y&&W4(y,k.level.player,br)}if(n.automap.key(x.code,!0,x.repeat)){let y=n.automap.consumeMessage();y&&(k.level.player.message=y),Fr(),x.preventDefault();return}if(A==="play"&&(x.code==="Minus"||x.code==="NumpadSubtract")){we.adjustScreenSize(-1),x.preventDefault();return}if(A==="play"&&(x.code==="Equal"||x.code==="NumpadAdd")){we.adjustScreenSize(1),x.preventDefault();return}if(A==="play"&&(x.code==="Enter"||x.code==="NumpadEnter")&&!x.repeat){Re&&(Le=Re,Fe=G),x.preventDefault();return}let O=Hm(x,{mode:A,menuActive:we.active,consoleOpen:Te,freeCamActive:r.active,playerDead:k.level.player.state===Ot});O!==null&&(Wt=O,x.preventDefault()),fe.keyDown(x.code),(Zm.has(x.code)||oc(x,"keydown"))&&x.preventDefault()}),addEventListener("keyup",x=>{if(ac(x.code)){Ft();return}n.automap.key(x.code,!1),r.key(x.code,!1),fe.keyUp(x.code),!Jr(x.target)&&oc(x,"keyup")&&x.preventDefault()}),document.addEventListener("visibilitychange",()=>{document.hidden&&Ft()});let Gr=x=>yi(x.clientX,x.clientY,e.getBoundingClientRect(),B);e.addEventListener("mousemove",x=>{if(!we.active||Nt.wasRecentTouch()||Nt.isActive())return;let[O,y]=Gr(x);we.pointerMove(O,y,n.patchOf)}),e.addEventListener("mousedown",async x=>{if(!(Nt.wasRecentTouch()||Nt.isActive())){if(Jr(document.activeElement)&&document.activeElement.blur(),b.unlock(),we.active){let[O,y]=Gr(x);we.pointerDown(O,y,x.button,n.patchOf);return}if(!Te){if(A==="intermission"||A==="finale"){j=!0;return}if(A==="title"||A==="attract"){we.open();return}if(x.button===2&&A==="play"&&k.level.player.state===Ot){Pe=!0,document.pointerLockElement===e&&fe.setMouseButton(2,!0);return}if(!(Y.isPaused(A,we.active)&&!r.active)){if(document.pointerLockElement!==e){try{await e.requestPointerLock({unadjustedMovement:!0})}catch{e.requestPointerLock()}return}Y.isPaused(A,we.active)||fe.setMouseButton(x.button,!0)}}}}),addEventListener("mouseup",x=>{fe.setMouseButton(x.button,!1)}),e.addEventListener("contextmenu",x=>x.preventDefault()),document.addEventListener("pointerlockchange",()=>{let x=document.pointerLockElement===e,O=Y.handlePointerLockChange(x,{mode:A,menuActive:we.active,consoleOpen:Te},performance.now());(O.shouldClearInput||!x)&&Ft(),O.shouldExitPointerLock&&document.exitPointerLock(),O.shouldOpenMenu&&we.open()}),addEventListener("blur",()=>Ft()),addEventListener("mousemove",x=>{if(!we.active&&document.pointerLockElement===e&&!(we.active||Te)){if(r.active){if(Math.abs(x.movementX)>Ws||Math.abs(x.movementY)>Ws)return;r.mouse(x.movementX,x.movementY);return}A!=="play"||Y.isPaused(A,we.active)||te||k.level.player.state!==Ot&&K.onMouseMove(x.movementX,x.movementY)}});function Nn(){let x=k.level.player,O=x.cmd;if(r.active&&(Wt=null),fe.buildTicCmd(O,r.active,0),r.active){K.clearAccumulators();return}Wt!==null&&(O.buttons|=Bm(Wt),Wt=null);let y=K.drainTic(Pn),ee=Gn.drainTic({alwaysRun:fe.alwaysRun,mouseSens:K.sensitivity,verticalLook:K.verticalLook,invertMouseY:K.invertY,maxForward:Pn});fe.isStrafeHeld()?O.sideMove=Math.max(-Pn,Math.min(Pn,O.sideMove-Math.round(y.angleTurn/4))):O.angleTurn=Math.max(-32768,Math.min(32767,O.angleTurn+y.angleTurn)),O.angleTurn=Math.max(-32768,Math.min(32767,O.angleTurn+ee.angleTurn)),O.forwardMove=Math.max(-Pn,Math.min(Pn,O.forwardMove+y.forwardMove+ee.forwardMove)),O.sideMove=Math.max(-Pn,Math.min(Pn,O.sideMove+ee.sideMove)),ee.fire&&(O.buttons|=Gs),ee.use&&(O.buttons|=hi),K.verticalLook?x.pitch=lo(x.pitch+y.pitchDelta+ee.pitchDelta):x.pitch=0}function Hr(){return e1(k.level.sim.sectors,k.level.map.sectors)}function Br(){k.geo=Vl(t,k.level.map,p,M),n.updateGeometry(k.geo)}let or=new Set;function vr(x,O){return r1(k.level.sim.sectors,m,t,y=>n.spriteLayerOf(y),x,O,E,N,(y,ee)=>{or.has(y)||(or.add(y),console.warn(`sprite lump ${ee} has no atlas layer \u2014 frame will not draw`))})}let ar=()=>{n.resize(),Tn.clearHeld()};addEventListener("resize",ar),addEventListener("orientationchange",ar),window.visualViewport?.addEventListener("resize",()=>n.resize());let _t=0,ht=0,Ut=new Float32Array(0),Gt=new Uint32Array(0),qt=x=>{fl.begin();try{pe(x)}finally{fl.end(),requestAnimationFrame(qt)}},en=!1,pe=x=>{let O=Y.isPaused(A,we.active);O!==en&&(en=O,O?d1():m1());let y=Y.isSimFrozen({mode:A,menuActive:we.active,melting:n.isMelting(),devFrozen:te}),ee=Y.clock.beginFrame(x,y),re=k.level.player;if(re.message&&(ce(re.message,!1),re.message=""),!Y.isPaused(A,we.active)&&!n.isMelting()&&Fe>0&&(Fe-=ee),!n.isMelting())for(_t+=ee;_t>=ro;)_t-=ro,we.tick();if(y)if(A==="finale"&&!we.active&&!Y.isToolbarPaused()&&!n.isMelting()){for(j&&(j=!1,_.advance()),ht+=ee;ht>=ro;)ht-=ro,_.tick();if(_.consumeWipe()&&n.requestWipe(),_.done){ht=0,Se=-1,Me();return}}else ht=0;else if(A==="intermission"){for(j&&(j=!1,v.advance());Y.clock.hasTic();)Y.clock.consumeTic(),v.tick();if(v.done){if(V){let Oe=/^E(\d)M/i.exec(k.level.map.name),$e=Oe?parseInt(Oe[1],10):1;V=!1,_.start({episode:$e,shareware:g}),A="finale",Ha(),Vo(n4(P),!0)}else I(C(R,L,re)),A="play";return}}else for(;Y.clock.hasTic();){if(A==="title"){if(Y.clock.consumeTic(),--ie<=0){Me();return}continue}if(A==="attract"){if(!ue||ke>=ue.cmds.length){Me();return}let $e=ue.cmds[ke++];re.cmd.forwardMove=$e.forwardMove,re.cmd.sideMove=$e.sideMove,re.cmd.angleTurn=$e.angleTurn,re.cmd.buttons=$e.buttons,re.mo&&so(re.mo),sc([re]),re.mo&&so(re.mo),h.tick(re),Y.clock.consumeTic();continue}if(te){Y.clock.drain();break}if(re.mo&&so(re.mo),Nn(),sc([re]),re.mo&&so(re.mo),h.tick(re),n.automap.active?n.automap.tick():re.mo&&e5(re.mo),Y.clock.consumeTic(),re.state===Ot&&Pe){Pe=!1,qe();return}let Oe=k.level.exitRequested();if(Oe){Ce(Oe==="secret"),V=/M8$/.test(k.level.map.name)&&Oe==="normal",Y.clock.drain();break}}let ve=Wd(),Ue=jd();(A==="play"||A==="attract")&&(Hr()||ve||Ue)&&Br();let Ge=re.mo;so(Ge);let Zt=Ge.x/65536,Ni=re.viewZ/65536,No=Ge.angle/4294967296*Math.PI*2,Na=A==="attract"?0:lo(re.pitch),Ra=Math.cos(Na),T=Math.sin(Na),$=[Zt,Ni,Xt(Ge.y/65536)],J=[Math.cos(No)*Ra,T,Xt(Math.sin(No))*Ra],Ne=[$[0]+J[0],$[1]+J[1],$[2]+J[2]];if(r.active){!we.active&&!Te&&r.update(ee/1e3);let Oe=r.view();$=Oe.eye,Ne=Oe.target,J=$c([Ne[0]-$[0],Ne[1]-$[1],Ne[2]-$[2]])}let xe=ji(n.width,n.height,B),ze=n.clipZeroToOne?Kl(xe.tanHalfX,xe.tanHalfY,8,2e4):Yl(xe.tanHalfX,xe.tanHalfY,8,2e4),Ye=ql(ze,jl($,Ne,[0,1,0])),We=re.powers[0],Ve=re.powers[5],Xe=-1;We?Xe=We>128||We&8?32:-1:Ve&&(Xe=Ve>128||Ve&8?1:-1);let rt=A==="play"||A==="attract"?i1(re):0,et=k.level.sim;Ut.length!==et.sectors.length&&(Ut=new Float32Array(et.sectors.length));for(let Oe=0;Oe<et.sectors.length;Oe++)Ut[Oe]=et.sectors[Oe].lightLevel;if(Gt.length!==k.geo.textures.length){Gt=new Uint32Array(k.geo.textures.length);for(let Oe=0;Oe<Gt.length;Oe++)Gt[Oe]=Oe}k.geo.anims.length&&Pu(k.geo.anims,mn(),Gt);let yt=$c(a5(J,[0,1,0])),Ro=a5(yt,J),Ri=Zu($,J,yt,Ro,xe.tanHalfX,xe.tanHalfY);n.postProcess?.setCamera($,yt,Ro,J,xe.tanHalfX,xe.tanHalfY,xe.viewOffsetY,xe.viewScaleY);let Ii=r.active?-1:Ge.sector?.index??-1,hl=(A==="play"||A==="attract")&&!n.automap.active&&zu(Ri,k.geo.liquidBounds,et.source.reject,et.sectors.length,Ii);if(n.postProcess?.setLiquidVisible?.(hl),n.pbr?.enabled&&n.setPbrLighting&&(A==="play"||A==="attract")){let Oe=Mi(o.activePack)?{strandLights:o.activePack.holiday?.wallLights??!0?k.geo.christmas.wallLights.strandLights:void 0,holidayMonsters:!0}:void 0,$e=Yu(et,re,k.geo.staticLights,$,$c(J),x*.001,u,d,Ri,Ii,Oe);n.setPbrLighting($,u,d,$e,x*.001,No,(Ge.sector?.lightLevel??200)/255,re.extraLight)}let{opaqueCount:Io,fuzzCount:Oi}=vr(Ge.x,Ge.y);n.automap.active&&n.automap.prepare(et.lines,Ge,(function*(){for(let Oe of et.sectors){let $e=Oe.thingList;for(;$e;)Zl($e)&&(yield $e),$e=$e.snext}})(),xe.vpAspect,re.powers[4]>0,B,et.source.blockMap.originX,et.source.blockMap.originY);let Di=`${A}:${W}:${k.level.map.name}:${D}:${_.stage}:${Ae}`;if(Di!==ge&&(ge!==""&&!te&&n.requestWipe(),ge=Di,Fe=0,A==="play"&&(Re="")),n.beginFrame(Ee),n.setViewport(xe.vpX,xe.vpY,xe.vpW,xe.vpH,xe.hudScaleX,xe.hudScaleY,mn()),n.hudBeginFrame(),A==="play"||A==="attract"){let Oe=V3(Je);if(n.automap.active)n.drawAutomap();else{Oe.bordered&&(n.drawHud(Z3(Oe,n.patchOf,S),rt),n.setViewRect(Oe.x,Oe.y,Oe.w,Oe.h));let $e=Oe.bordered?n.width*xe.hudScaleX*(Oe.w/320)/Math.max(1,n.height*xe.hudScaleY*(Oe.h/200)):xe.vpAspect,Rt=xe.tanHalfX,Hn=Oe.bordered?Rt/($e*1.2):xe.tanHalfY,Sl=Oe.bordered?ql(n.clipZeroToOne?Kl(Rt,Hn,8,2e4):Yl(Rt,Hn,8,2e4),jl($,Ne,[0,1,0])):Ye;n.drawWorld(Sl,rt,Xe,re.extraLight,Ut,Gt),Ee||n.drawSky(Sl,yt,Ro,J,Rt,Hn,k.geo.skyLayer,rt),Io+Oi>0&&n.drawSprites(E,Io,Oi,yt,mn()),Mi(o.activePack)&&n.drawChristmasEffects&&n.drawChristmasEffects(Sl,yt,Ro,x*.001,{wallLights:o.activePack.holiday?.wallLights??!0,outdoorSnow:o.activePack.holiday?.outdoorSnow??!0,retroStyle:o.activePack.holiday?.retroStyle??!1});let fu=[];for(let mp of[Mn,hr]){let du=re.psprites[mp],mu=m4(du.state);if(mu){let Ia=l1(re,du,B,Xe);fu.push({name:mu,x:Ia.x,y:Ia.y,sid:7,cmapRow:Ia.cmapRow,fuzz:Ia.fuzz,clipBottom:Ia.clipBottom})}}n.drawHud(fu,rt),Yc({enabled:ne,mode:A,menuActive:we.active,automapActive:n.automap.active,consoleOpen:Te,freeCamActive:r.active,playerDead:re.state===Ot})&&n.drawHud([H4(Ga,Oe.x+Oe.w/2,Oe.y+Oe.h/2)],0),Oe.bordered&&n.resetViewRect()}if(B&&n.drawHud(h.build(re,xe.hudScaleX),rt),n.automap.active){let $e=n.automap.hudQuads(n.patchOf,k.level.map.name,B);$e.length&&n.drawHud($e,0)}if(Z&&re.mo){let $e=re.mo,Rt=Math.round(($e.angle>>>0)/4294967296*360)%360;n.drawHud(Ln(n.patchOf,`X ${$e.x>>16} Y ${$e.y>>16} A ${Rt}`,4,4),rt)}if(Y.showPauseBanner(A,we.active)){let $e=n.patchOf.get("M_PAUSE")?.width??68,Rt=Oe.bordered?Oe.x+(Oe.w-$e>>1):320-$e>>1,Hn=n.automap.active?4:Oe.bordered?Oe.y+4:4;n.drawHud([{name:"M_PAUSE",x:Rt,y:Hn}],0)}}if(A==="intermission"&&n.drawHud(v.draw(n.patchOf),0),A==="title"&&n.drawHud([{name:D,x:0,y:0}],0),A==="finale"&&n.drawHud(_.draw(n.patchOf),0),Fe>0&&n.drawHud(Ln(n.patchOf,Le,0,0),rt),n.drawHud(we.build(n.patchOf),rt),Te){let Oe=[];U.forEach(($e,Rt)=>Oe.push(...Ln(n.patchOf,$e,4,4+Rt*10))),Oe.push(...Ln(n.patchOf,`>${H}_`,4,4+U.length*10)),n.drawHud(Oe,0)}if(n.present(ee),Nt.isActive()){let Oe;we.isTyping()?Oe="save-typing":we.hasMessage()?Oe=we.modalNeedsInput?"modal-yn":"modal-ok":we.isReadPage?Oe="read":we.active?Oe="menu":A==="title"||A==="attract"?Oe="title":A==="intermission"||A==="finale"?Oe="advance":A==="play"&&re.state===Ot?Oe="dead":A==="play"&&n.automap.active?Oe="automap":Oe="play";let $e=re.pendingWeapon!==yn?re.pendingWeapon:re.readyWeapon;Tn.sync({screen:Oe,running:Gn.isRunning(fe.alwaysRun),automapActive:n.automap.active,automapFollow:n.automap.followMode,automapGrid:n.automap.grid,automapBig:n.automap.bigState,statusBarVisible:B,activeWeapon:$e,weaponSlots:v3(re,kn,g,S),mapName:k.level.map.name,saveSlot:we.activeSaveSlot,saveString:we.activeSaveString,saveSlotOccupied:we.activeSaveSlotOccupied,settingsOpen:(ot?.isMobileMode()?ot.isOpen():Be?.isOpen())??!1})}};Me(),requestAnimationFrame(qt),o.onChange(()=>{c(),ot?.syncStatus()}),o5(e,o,x=>{Qe&&A==="play"&&(Le=x,Fe=G)},{onUserSelect:()=>Ur()}),c(),ot=I4(e,{isTouchActive:()=>Nt.isActive(),onTouchActiveChange:x=>Nt.onChange(x),getStatus:()=>{let x=0;if(n.postProcess){let O=n.postProcess.getFilterConfig(),y=n.postProcess.isWaterPbrEnabled();x=yc(O)+(y&&O.objects.liquids===Ze?1:0)}return{controlsCustomized:Dt,activeFilterCount:x,nonDefaultPack:o.activeId!==Or,packStatus:o.status,packStatusText:o.status==="loading"?"Loading pack...":o.status==="error"?"Pack unavailable":void 0}},syncControls:()=>Be?.sync(),onOpenChange:x=>{let O=Y.setWebConfigOpen(x,performance.now());O.shouldClearInput&&Ft(),O.shouldExitPointerLock&&at()},onModeChange:()=>{requestAnimationFrame(()=>n.resize())}}),globalThis.__game={togglePause(){return Y.toggleToolbarPause(performance.now())},setPaused(x){Y.setToolbarPause(x,performance.now())},isPaused(){return Y.isPaused(A,we.active)},getRenderPack(){return o.activeId},setRenderPack(x){return o.select(x)},listRenderPacks(){return o.list().map(({id:x,label:O,description:y})=>({id:x,label:O,description:y}))},renderPackStatus(){return o.status},isChristmasPackActive(){return Mi(o.activePack)},getHolidayGreeting(){return i},setHolidayGreeting(x){return i=x?Lo(x):null,c(),i},isHolidayBannerActive(){return s},isPbrEnabled(){return!!n.pbr?.enabled},isWaterPbrEnabled(){return n.postProcess?n.postProcess.isWaterPbrEnabled():o.activePack.materials?.liquidPbr??!1},registerRenderPack(x){ol.register(x)}},be.has("dev")&&(globalThis.__dev={warp(x,O,y,ee,re=0){I(C(x,L)),A="play",te=!0;let ve=k.level.player,Ue=ve.mo;if(!Ue)return;Ue.x=Math.round(O*65536),Ue.y=Math.round(y*65536),Ue.angle=Math.round(ee/360*4294967296)>>>0,ve.pitch=lo(re*Math.PI/180),Ue.momx=Ue.momy=Ue.momz=0;let Ge=k.level.sectorAt(Ue.x,Ue.y);Ue.z=Ue.floorZ=Ge.floorHeight,ve.viewZ=Ue.z+ve.viewHeight|0},state(){let x=k.level.player,O=x.mo;return{mode:A,map:k.level.map.name,skill:L,levelTime:mn(),x:O?.x??0,y:O?.y??0,z:O?.z??0,angle:O?O.angle>>>0:0,pitch:x.pitch,health:x.health,playerState:x.state,armorPoints:x.armorPoints,armorType:x.armorType,ammo:[...x.ammo],weaponOwned:[...x.weaponOwned],readyWeapon:x.readyWeapon,cards:[...x.cards],killCount:x.killCount,itemCount:x.itemCount,secretCount:x.secretCount,hudMsg:Fe>0?Le:"",menuActive:we.active,menuId:we.currentMenuId,menuTyping:we.isTyping(),menuMessage:we.currentMessage(),menuSlots:[...we.slotLabels()],controls:jt(),touch:{active:Nt.isActive(),mode:Nt.getMode(),source:Nt.getSource(),prefs:{...Ct},urlOverride:sn,running:Gn.isRunning(fe.alwaysRun)},options:we.getOptions(),automap:{active:n.automap.active,followMode:n.automap.followMode,grid:n.automap.grid},renderPack:o.activeId,renderPackStatus:o.status,webConfig:{mobileMode:ot?.isMobileMode()??!1,open:ot?.isOpen()??!1,activeTab:ot?.getActiveTab()??"controls",paused:Y.isPaused(A,we.active),webConfigPaused:Y.isWebConfigOpen()},crosshairDrawn:Yc({enabled:ne,mode:A,menuActive:we.active,automapActive:n.automap.active,consoleOpen:Te,freeCamActive:r.active,playerDead:x.state===Ot})}}})}var dl=`
struct Globals {
  mvp         : mat4x4f,
  paletteRow  : u32,   // PLAYPAL index: damage/pickup/radsuit (vanilla swaps the palette outright)
  fixedMap    : i32,   // -1 = distance shading, >=0 = force COLORMAP row (32 = invulnerability)
  extralight  : f32,   // weapon flash / light-amp visor
  useUpscaled : u32,   // 0 = classic indexed WAD textures, 1 = AI-upscaled HD RGBA atlas
  usePbr      : u32,   // 0 = classic DOOM shading, 1 = realtime PBR + normal/ORM/emissive maps
  useWaterPbr : u32,   // 0 = standard liquid flat/PBR, 1 = deferred to post-process Water/Liquid PBR pass
  holidayMode : u32,   // 1 when a Christmas Render Pack is active (enables festive Spectre fuzz sheen)
  _p2         : u32,
};
`,Qc=`
@group(0) @binding(0) var<uniform> g : Globals;
@group(0) @binding(1) var palette  : texture_2d<f32>;
@group(0) @binding(2) var colormap : texture_2d<u32>;
@group(0) @binding(3) var atlas    : texture_2d_array<u32>;
// vec4f: xy = real size, zw = sprite anchor (unused here; walls anchor at the
// corner). Shared with billboard.ts \u2014 keep the layout in step.
@group(0) @binding(4) var<storage, read> texInfo : array<vec4f>;
// Live sector light, 0..255, one entry per sector. Updated every frame so
// flickering lights animate without a geometry rebuild.
@group(0) @binding(5) var<storage, read> sectorLight : array<f32>;
// Per-layer redirect: a texture's layer resolves through this to whichever
// animation frame shows this tic (identity for non-animated layers). DOOM's
// flattranslation[]/texturetranslation[] \u2014 animates without a rebuild.
@group(0) @binding(6) var<storage, read> texTrans : array<u32>;
@group(0) @binding(7) var hdAtlas   : texture_2d_array<f32>;
@group(0) @binding(8) var hdSampler : sampler;
@group(0) @binding(9) var<storage, read> hdInfo : array<HdEntry>;
`,a7=`
@group(0) @binding(10) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(11) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(12) var pbrEmiAtlas    : texture_2d_array<f32>;
@group(0) @binding(13) var<storage, read> pbrInfo : array<HdEntry>;
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
@group(0) @binding(15) var pbrAttrSampler : sampler;
`,Jc=(e,t)=>`
struct VsIn {
  @location(0) pos      : vec3f,
  @location(1) uv       : vec2f,
  @location(2) sector   : f32,   // sector index \u2014 light is resolved in the FS
  @location(3) layer    : f32,   // texture array layer
  @location(4) lightMod : f32,   // -1 E/W wall, 0 diag wall, +1 N/S wall, 2 flat (zlight)
  ${e?"@location(5) surface : f32,  // packed surface kind|flags (surfaceid.ts)":""}
};

struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) uv         : vec2f,
  @location(1) @interpolate(flat) sector   : u32,
  @location(2) viewDepth  : f32,
  @location(3) @interpolate(flat) layer    : u32,
  @location(4) @interpolate(flat) lightMod : i32,
  ${t?"@location(5) worldPos : vec3f,":""}
  ${e?"@location(6) @interpolate(flat) surface : u32,":""}
};

// meta target (rgba16uint): .rg = uv*65535, .b = surface kind|flags<<8
// (surfaceid.ts; the sprite passes put the mobj type here), .a = category.
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vs(in : VsIn) -> VsOut {
  var out : VsOut;
  let clip = g.mvp * vec4f(in.pos, 1.0);
  out.clip = clip;
  out.uv = in.uv;
  out.sector = u32(in.sector);
  out.viewDepth = clip.w;   // perspective w == view-space depth
  out.layer = u32(in.layer);
  out.lightMod = i32(round(in.lightMod));
  ${t?"out.worldPos = in.pos;":""}
  ${e?"out.surface = u32(in.surface);":""}
  return out;
}
`,eu=`
  let isFlat = in.lightMod == 2;
  var row : i32;
  if (g.fixedMap >= 0) {
    row = g.fixedMap;
  } else {
    // r_segs.c R_StoreWallRange / r_plane.c R_DrawPlanes: snap sector light to
    // 16 buckets (>> LIGHTSEGSHIFT), add wall fake contrast (-1 E/W, +1 N/S,
    // 0 diagonal/flat) and weapon extralight (0..2), then clamp to 0..15 before
    // diminishing-light lookup.
    let contrast = select(in.lightMod, 0, isFlat);
    let lightnum = clamp(i32(floor(sectorLight[in.sector] / 16.0)) + contrast + i32(round(g.extralight)), 0, 15);
    let startMap = (15 - lightnum) * 4;
    var brighten : i32;
    if (isFlat) {
      // r_main.c R_InitLightTables (zlight): 128-entry floor/ceiling curve.
      let j = i32(clamp(floor(in.viewDepth / 16.0), 0.0, 127.0));
      brighten = 80 / (j + 1);
    } else {
      // r_main.c R_ExecuteSetViewSize (scalelight): 48-entry 1/z wall curve.
      let j = i32(clamp(floor(2560.0 / max(in.viewDepth, 1.0)), 0.0, 47.0));
      brighten = j / 2;
    }
    row = clamp(startMap - brighten, 0, 31);
  }
`,i7=e=>`
${dl}
@group(0) @binding(0) var<uniform> g : Globals;
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vsDepth(@location(0) pos : vec3f) -> @builtin(position) vec4f {
  return g.mvp * vec4f(pos, 1.0);
}

@fragment
fn fsDepth() -> ${e?"FsOut":"@location(0) vec4f"} {
  ${e?"var o : FsOut; o.color = vec4f(0.0); o.nd = vec4f(0.0); o.mval = vec4u(0u); return o;":"return vec4f(0.0);"}
}
`,s5=(e,t)=>`
${Kn}
${dl}
${Qc}
${Jc(e,e)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  ${e?"let dPdx = dpdx(in.worldPos); let dPdy = dpdy(in.worldPos); let normal = normalize(cross(dPdy, dPdx));":""}

  let layer = texTrans[in.layer];
  ${eu}

  let tiled = fract(in.uv);
  let hd = hdInfo[layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var rgb : vec3f;
  if (useHd) {
    let sampleUV = hd.rect.xy + tiled * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    ${t?"if (hdTex.a < 0.5) { discard; }":""}
    rgb = applyDoomShade(hdTex.rgb, row, g.paletteRow);
  } else {
    let size = texInfo[layer].xy;
    let texel = clamp(vec2i(fract(in.uv) * size), vec2i(0), vec2i(size) - vec2i(1));
    let idx = textureLoad(atlas, texel, layer, 0);
    ${t?"if (idx.g == 0u) { discard; }":""}
    let remap = textureLoad(colormap, vec2i(i32(idx.r), row), 0).r;
    rgb = textureLoad(palette, vec2i(i32(remap), i32(g.paletteRow)), 0).rgb;
  }
  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(normal, in.viewDepth); o.mval = vec4u(u32(tiled.x * 65535.0), u32(tiled.y * 65535.0), in.surface, 1u); return o;":"return vec4f(rgb, 1.0);"}
}
`,l5=(e,t)=>`
${Kn}
${Bo}
${dl}
${Qc}
${a7}
${Jc(e,!0)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let dPdx = dpdx(in.worldPos);
  let dPdy = dpdy(in.worldPos);
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let geoN = cross(dPdy, dPdx);
  ${e?"let normal = normalize(geoN);":""}

  let layer = texTrans[in.layer];
  ${eu}

  let tiled = fract(in.uv);
  let hd = hdInfo[layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var baseAlbedo : vec3f;
  if (useHd) {
    let sampleUV = hd.rect.xy + tiled * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    ${t?"if (hdTex.a < 0.5) { discard; }":""}
    baseAlbedo = hdTex.rgb;
  } else {
    let size = texInfo[layer].xy;
    let texel = clamp(vec2i(fract(in.uv) * size), vec2i(0), vec2i(size) - vec2i(1));
    let idx = textureLoad(atlas, texel, layer, 0);
    ${t?"if (idx.g == 0u) { discard; }":""}
    baseAlbedo = textureLoad(palette, vec2i(i32(idx.r), 0), 0).rgb;
  }

  let pe = pbrInfo[layer];
  var nSample = vec3f(0.5, 0.5, 1.0);
  var ormSample = vec3f(1.0, 0.72, 0.0);
  var emiSample = vec3f(0.0);
  if (pe.info.x >= 0.0) {
    let page = i32(pe.info.x);
    let pUv = pe.rect.xy + tiled * pe.rect.zw;
    let pDx = duvdx * pe.rect.zw;
    let pDy = duvdy * pe.rect.zw;
    nSample = textureSampleGrad(pbrNormalAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
    ormSample = textureSampleGrad(pbrOrmAtlas, pbrAttrSampler, pUv, page, pDx, pDy).rgb;
    if ((u32(pe.info.y) & PBR_FLAG_EMISSIVE) != 0u) {
      emiSample = textureSampleGrad(pbrEmiAtlas, pbrAttrSampler, pUv, page, pDx, pDy).rgb;
    }
  }
  let N = perturbNormalDoom25D(isFlat, geoN, pbr.camPos.xyz - in.worldPos, nSample);
  let rgb = shadeDoomPbr(baseAlbedo, N, in.worldPos, ormSample, emiSample, row, g.paletteRow, g.fixedMap == 1);
  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(normal, in.viewDepth); o.mval = vec4u(u32(tiled.x * 65535.0), u32(tiled.y * 65535.0), in.surface, 1u); return o;":"return vec4f(rgb, 1.0);"}
}
`,s7=()=>`
${Kn}
${Bo}
${Nl}
${dl}
${Qc}
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
${Jc(!1,!0)}

@fragment
fn fs(in : VsOut) -> @location(0) vec4f {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let layer = texTrans[in.layer];
  ${eu}

  let tiled = fract(in.uv);
  let hd = hdInfo[layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var baseAlbedo : vec3f;
  if (useHd) {
    let sampleUV = hd.rect.xy + tiled * hd.rect.zw;
    baseAlbedo = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw).rgb;
  } else {
    let size = texInfo[layer].xy;
    let texel = clamp(vec2i(fract(in.uv) * size), vec2i(0), vec2i(size) - vec2i(1));
    let idx = textureLoad(atlas, texel, layer, 0);
    baseAlbedo = textureLoad(palette, vec2i(i32(idx.r), 0), 0).rgb;
  }
  let rgb = shadeDoomLiquidPbr(baseAlbedo, in.worldPos, in.viewDepth, row, g.paletteRow);
  return vec4f(rgb, 1.0);
}
`,c5=96;function u5(e,t,n){let r=!!n,o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),a=e.createPipelineLayout({bindGroupLayouts:[o]}),i=Wl(r),s=[{arrayStride:i,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"},...r?[{shaderLocation:5,offset:32,format:"float32"}]:[]]}],l=[{arrayStride:i,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}],c=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],u=n?[{format:t,writeMask:0},{format:n,writeMask:0},{format:"rgba16uint",writeMask:0}]:[{format:t,writeMask:0}],d=(L,W,Q,he="less",ne=!0)=>e.createRenderPipeline({label:L,layout:a,vertex:{module:W,entryPoint:"vs",buffers:s},fragment:{module:W,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:Q},depthStencil:{format:"depth24plus",depthWriteEnabled:ne,depthCompare:he}}),p=e.createShaderModule({label:"doom-depth-prepass",code:i7(r)}),m=e.createRenderPipeline({label:"doom-depth-prepass",layout:a,vertex:{module:p,entryPoint:"vsDepth",buffers:l},fragment:{module:p,entryPoint:"fsDepth",targets:u},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less",depthBias:2}}),v=e.createShaderModule({label:"doom-classic-opaque",code:s5(r,!1)}),_=e.createShaderModule({label:"doom-classic-masked",code:s5(r,!0)}),h=e.createShaderModule({label:"doom-pbr-opaque",code:l5(r,!1)}),f=e.createShaderModule({label:"doom-pbr-masked",code:l5(r,!0)}),S=d("doom-classic-opaque",v,"back"),g=r?d("doom-classic-opaque-eq",v,"back","less-equal",!1):null,b=d("doom-classic-masked",_,"none"),P=d("doom-pbr-opaque",h,"back","less",!0),N=d("doom-pbr-opaque-eq",h,"back","less-equal",!1),E=d("doom-pbr-masked",f,"none"),M=null,w=null;if(!r){let L=e.createShaderModule({label:"doom-pbr-liquid",code:s7()});M=d("doom-pbr-liquid",L,"back","less",!0),w=d("doom-pbr-liquid-eq",L,"back","less-equal",!1)}let C=e.createBuffer({label:"globals",size:c5,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:S,depthPrepassPipeline:m,classicOpaquePipeline:S,classicOpaqueEqPipeline:g,classicMaskedPipeline:b,pbrOpaquePipeline:P,pbrOpaqueEqPipeline:N,pbrLiquidPipeline:M,pbrLiquidEqPipeline:w,pbrMaskedPipeline:E,layout:o,globals:C}}var tu=new ArrayBuffer(c5),l7=new Float32Array(tu,0,16),ko=new DataView(tu);function f5(e,t,n,r,o,a,i=!1,s=!1,l=!1,c=!1){l7.set(n),ko.setUint32(64,r,!0),ko.setInt32(68,o,!0),ko.setFloat32(72,a,!0),ko.setUint32(76,i?1:0,!0),ko.setUint32(80,s?1:0,!0),ko.setUint32(84,l?1:0,!0),ko.setUint32(88,c?1:0,!0),e.queue.writeBuffer(t.globals,0,tu)}var c7=e=>`
${Kn}
struct SkyGlobals {
  mvp         : mat4x4f,
  right       : vec3f,
  tanHalfX    : f32,
  forward     : vec3f,
  tanHalfY    : f32,
  vpRect      : vec4f,   // x, y, w, h of the 3D viewport in canvas pixels (top-left origin)
  layer       : u32,
  paletteRow  : u32,
  useUpscaled : u32,
  _p1         : u32,
};

@group(0) @binding(0) var<uniform> s : SkyGlobals;
@group(0) @binding(1) var palette : texture_2d<f32>;
@group(0) @binding(2) var atlas   : texture_2d_array<u32>;
// vec4f: xy = real size, zw = sprite anchor (unused here). Shared layout with
// render.ts and billboard.ts.
@group(0) @binding(3) var<storage, read> texInfo : array<vec4f>;
@group(0) @binding(4) var hdAtlas   : texture_2d_array<f32>;
@group(0) @binding(5) var hdSampler : sampler;
@group(0) @binding(6) var<storage, read> hdInfo : array<HdEntry>;

struct VsOut {
  @builtin(position) clip : vec4f,
};

// Depth-tested sky polygon (F_SKY1 ceiling/floor or sky-both-sides height step).
@vertex
fn vsPoly(@location(0) pos : vec3f) -> VsOut {
  var out : VsOut;
  out.clip = s.mvp * vec4f(pos, 1.0);
  return out;
}

// Far-plane full-screen triangle fallback (clip.z = 1.0, draws only where nothing else did).
@vertex
fn vsBg(@builtin(vertex_index) i : u32) -> VsOut {
  var p = array(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var out : VsOut;
  out.clip = vec4f(p[i], 1.0, 1.0);
  return out;
}

const PI = 3.14159265359;

// meta target (rgba16uint): .rg = uv*65535, .b = 0, .a = 0 (sky: no category).
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let uvVp = (in.clip.xy - s.vpRect.xy) / s.vpRect.zw;
  let ndc = vec2f(uvVp.x * 2.0 - 1.0, 1.0 - uvVp.y * 2.0);

  let size = texInfo[s.layer].xy;

  // 4 repeats per revolution (ANGLETOSKYSHIFT). Normalize horizontal forward so
  // sky horizontal scale stays constant even if freecam pitches.
  let fwdXZ = vec3f(s.forward.x, 0.0, s.forward.z);
  let fwdH = fwdXZ / max(length(fwdXZ), 1e-5);
  let horiz = fwdH + s.right * (ndc.x * s.tanHalfX);
  let yaw = atan2(-horiz.z, horiz.x);
  let u = fract(yaw / (2.0 * PI) * 4.0);

  // Vanilla flat linear vertical row mapping: tex_y = 100 + (screen_y - centery),
  // where centery - screen_y = ndc.y * 160 * tanHalfY (84 with status bar, 100 fullscreen).
  let texY = 100.0 - (ndc.y * 160.0 * s.tanHalfY + 128.0 * s.forward.y);
  let rawV = texY / size.y;
  let v = clamp(rawV, 0.0, 1.0);

  var rgb : vec3f;
  let hd = hdInfo[s.layer];
  if (s.useUpscaled != 0u && hd.info.x >= 0.0) {
    let sampleUV = hd.rect.xy + vec2f(u, v) * hd.rect.zw;
    let hdRgb = textureSampleLevel(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), 0.0).rgb;
    rgb = applyDoomPaletteTint(hdRgb, s.paletteRow);
  } else {
    // Clamp texel coordinates strictly to [0, size - 1] so v = 1.0 never reads
    // out-of-bounds black row 128.
    let maxTexel = vec2i(size) - vec2i(1);
    let texel = clamp(vec2i(i32(floor(u * size.x)), i32(floor(texY))), vec2i(0), maxTexel);
    let idx = textureLoad(atlas, texel, s.layer, 0);

    // Full bright (no COLORMAP / exempt from Invulnerability fixedMap), tinted by PLAYPAL row.
    rgb = textureLoad(palette, vec2i(i32(idx.r), i32(s.paletteRow)), 0).rgb;
    // Smooth sky-dome cap when pitching steeply upward past row 0 so the top row
    // doesn't stretch into radial zenith streaks.
    if (rawV < 0.08) {
      var cap = vec3f(0.0);
      for (var k = 0; k < 8; k++) {
        let ci = textureLoad(atlas, vec2i(i32((f32(k) + 0.5) * 0.125 * size.x), 0), s.layer, 0);
        cap += textureLoad(palette, vec2i(i32(ci.r), i32(s.paletteRow)), 0).rgb;
      }
      rgb = mix(rgb, cap * 0.125, smoothstep(0.08, -0.08, rawV));
    }
  }
  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(0.0, 0.0, 0.0, 20000.0); o.mval = vec4u(u32(u * 65535.0), u32(v * 65535.0), 0u, 0u); return o;":"return vec4f(rgb, 1.0);"}
}
`,d5=128;function m5(e,t,n){let r=e.createShaderModule({label:"doom-sky",code:c7(!!n)}),o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),a=e.createPipelineLayout({bindGroupLayouts:[o]}),i=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],s=e.createRenderPipeline({label:"doom-sky-poly",layout:a,vertex:{module:r,entryPoint:"vsPoly",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),l=e.createRenderPipeline({label:"doom-sky-bg",layout:a,vertex:{module:r,entryPoint:"vsBg"},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"}}),c=e.createBuffer({label:"sky-globals",size:d5,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{polyPipeline:s,bgPipeline:l,layout:o,globals:c}}var ru=new ArrayBuffer(d5),Dr=new Float32Array(ru),nu=new Uint32Array(ru);function p5(e,t,n,r,o,a,i,s,l,c,u,d,p,m=!1){Dr.set(n,0),Dr.set(r,16),Dr[19]=a,Dr.set(o,20),Dr[23]=i,Dr[24]=s,Dr[25]=l,Dr[26]=c,Dr[27]=u,nu[28]=d,nu[29]=p,nu[30]=m?1:0,e.queue.writeBuffer(t.globals,0,ru)}var ou=(e,t)=>`
${Kn}
${t?Bo:""}
struct Globals {
  mvp         : mat4x4f,
  paletteRow  : u32,
  fixedMap    : i32,
  extralight  : f32,
  useUpscaled : u32,
  usePbr      : u32,   // 0 = classic DOOM shading, 1 = realtime PBR + normal/ORM/emissive maps
  useWaterPbr : u32,   // shared layout with render.ts
  holidayMode : u32,   // 1 when a Christmas Render Pack is active (festive Spectre shimmer)
  _p2         : u32,
};

struct Camera {
  right    : vec3f, // horizontal, normalised \u2014 the billboard's X axis
  fuzzTick : u32,   // 35Hz sim tic driving Spectre fuzz animation
};

@group(0) @binding(0) var<uniform> g : Globals;
@group(0) @binding(1) var palette  : texture_2d<f32>;
@group(0) @binding(2) var colormap : texture_2d<u32>;
@group(0) @binding(3) var atlas    : texture_2d_array<u32>;
@group(0) @binding(4) var<storage, read> texInfo : array<vec4f>;  // xy = size, zw = anchor
@group(0) @binding(5) var<uniform> cam : Camera;
@group(0) @binding(6) var hdAtlas   : texture_2d_array<f32>;
@group(0) @binding(7) var hdSampler : sampler;
@group(0) @binding(8) var<storage, read> hdInfo : array<HdEntry>;
${t?`
@group(0) @binding(9) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(10) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(11) var pbrEmiAtlas    : texture_2d_array<f32>;
@group(0) @binding(12) var<storage, read> pbrInfo : array<HdEntry>;
@group(0) @binding(13) var<uniform> pbr : PbrUniforms;
@group(0) @binding(14) var pbrAttrSampler : sampler;
`:""}

struct VsIn {
  @builtin(vertex_index)   vi   : u32,
  @location(0) pos    : vec3f,   // thing position; y includes any grounded floor lift
  @location(1) layer  : f32,
  @location(2) flip   : f32,     // packed flags: bit0 mirror, bit1 MF_SHADOW, bits2-4 sid, bits5-7 rot, bits8-15 type
  @location(3) light  : f32,
};

struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) uv         : vec2f,
  @location(1) @interpolate(flat) lightIdx : f32,
  @location(2) viewDepth  : f32,
  @location(3) @interpolate(flat) layer    : u32,
  ${t?"@location(4) worldPos : vec3f, @location(5) @interpolate(flat) mirror : u32, @location(6) @interpolate(flat) fullbright : u32,":""}
  ${e?"@location(7) @interpolate(flat) normal : vec3f, @location(8) @interpolate(flat) flags : u32,":""}
};

// meta target (rgba16uint): .rg = uv * 65535, .b = mobj type, .a = category |
// flip<<3 | rotation<<4. Read point-sampled in post-process (iSpriteType etc).
${e?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vs(in : VsIn) -> VsOut {
  let info = texInfo[u32(in.layer)];
  let size = info.xy;
  let leftOffset = info.z;
  let topOffset  = info.w;

  // r_things.c: the sprite's top sits at thing.z + topoffset, its left edge at
  // -leftoffset from the thing's centre. Bounded floor-clipping lift for
  // grounded actors/corpses is applied on CPU (computeSpriteLift in sprites.ts)
  // so missiles, explosions, blood, puffs and ceiling sprites are never shifted.
  // Holiday sprites with tall hats/antlers/bows carry extra headroom above the
  // original top edge (hd.info.w / scaleX > size.y) while keeping feet locked!
  let hd = hdInfo[u32(in.layer)];
  var extraTop = 0.0;
  if (g.useUpscaled != 0u && hd.info.x >= 0.0 && size.x > 0.0) {
    let scaleX = hd.info.z / size.x;
    if (scaleX > 0.0) {
      let worldH = hd.info.w / scaleX;
      extraTop = max(0.0, worldH - size.y);
    }
  }
  let top    = in.pos.y + topOffset + extraTop;
  let bottom = in.pos.y + topOffset - size.y;
  let left   = -leftOffset;
  let right  = left + size.x;

  // Two triangles: (0,1,2) (0,2,3) via an index pattern.
  var corner = array(vec2u(0u,0u), vec2u(1u,0u), vec2u(1u,1u),
                     vec2u(0u,0u), vec2u(1u,1u), vec2u(0u,1u));
  let c = corner[in.vi];

  let x = select(left, right, c.x == 1u);
  let y = select(top, bottom, c.y == 1u);

  let flags = u32(in.flip);
  var uv = vec2f(f32(c.x), f32(c.y));
  if ((flags & 1u) != 0u) { uv.x = 1.0 - uv.x; }

  let world = vec3f(in.pos.x, 0.0, in.pos.z) + cam.right * x + vec3f(0.0, y, 0.0);

  var out : VsOut;
  let clip = g.mvp * vec4f(world, 1.0);
  out.clip = clip;
  out.uv = uv;
  out.lightIdx = in.light;
  out.viewDepth = clip.w;
  out.layer = u32(in.layer);
  ${t?"out.worldPos = world; out.mirror = flags & 1u; out.fullbright = select(0u, 1u, in.light < 0.0);":""}
  ${e?"out.flags = flags;":""}
  // Billboard normal: horizontal, perpendicular to the sprite's world X axis
  // (cam.right), unit length. A consistent facing so show-normals / outline treat
  // sprites sanely.
  ${e?"out.normal = normalize(cross(cam.right, vec3f(0.0, 1.0, 0.0)));":""}
  return out;
}
`,u7=e=>`
${ou(e,!1)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);

  var row : i32;
  if (g.fixedMap >= 0) {
    row = g.fixedMap;
  } else if (in.lightIdx < 0.0) {
    row = 0;                       // fullbright state (bit 15 of the frame field)
  } else {
    // r_things.c R_AddSprites / R_ProjectSprite: scalelight[lightnum][j]
    let lightnum = clamp(i32(round(in.lightIdx)) + i32(round(g.extralight)), 0, 15);
    let startMap = (15 - lightnum) * 4;
    let j = i32(clamp(floor(2560.0 / max(in.viewDepth, 1.0)), 0.0, 47.0));
    row = clamp(startMap - (j / 2), 0, 31);
  }

  let hd = hdInfo[in.layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var rgb : vec3f;
  if (useHd) {
    let halfTexel = vec2f(0.5) / max(hd.info.zw, vec2f(1.0));
    let clampedUV = clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel);
    let sampleUV = hd.rect.xy + clampedUV * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    if (hdTex.a < 0.5) { discard; }
    rgb = applyDoomShade(hdTex.rgb, row, g.paletteRow);
  } else {
    let size = texInfo[in.layer].xy;
    let texel = vec2i(clamp(in.uv * size, vec2f(0.0), size - vec2f(1.0)));
    let idx = textureLoad(atlas, texel, in.layer, 0);
    if (idx.g == 0u) { discard; }   // sprite cut-out
    let remap = textureLoad(colormap, vec2i(i32(idx.r), row), 0).r;
    rgb = textureLoad(palette, vec2i(i32(remap), i32(g.paletteRow)), 0).rgb;
  }
  ${e?"let _meta = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), (in.flags >> 8u) & 255u, ((in.flags >> 2u) & 7u) | ((in.flags & 1u) << 3u) | (((in.flags >> 5u) & 7u) << 4u)); var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,f7=e=>`
${ou(e,!0)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);

  var row : i32;
  if (g.fixedMap >= 0) {
    row = g.fixedMap;
  } else if (in.lightIdx < 0.0) {
    row = 0;
  } else {
    let lightnum = clamp(i32(round(in.lightIdx)) + i32(round(g.extralight)), 0, 15);
    let startMap = (15 - lightnum) * 4;
    let j = i32(clamp(floor(2560.0 / max(in.viewDepth, 1.0)), 0.0, 47.0));
    row = clamp(startMap - (j / 2), 0, 31);
  }

  let hd = hdInfo[in.layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var baseAlbedo : vec3f;
  if (useHd) {
    let halfTexel = vec2f(0.5) / max(hd.info.zw, vec2f(1.0));
    let clampedUV = clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel);
    let sampleUV = hd.rect.xy + clampedUV * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    if (hdTex.a < 0.5) { discard; }
    baseAlbedo = hdTex.rgb;
  } else {
    let size = texInfo[in.layer].xy;
    let texel = vec2i(clamp(in.uv * size, vec2f(0.0), size - vec2f(1.0)));
    let idx = textureLoad(atlas, texel, in.layer, 0);
    if (idx.g == 0u) { discard; }
    baseAlbedo = textureLoad(palette, vec2i(i32(idx.r), 0), 0).rgb;
  }

  let pe = pbrInfo[in.layer];
  var nSample = vec3f(0.5, 0.5, 1.0);
  var pbrOrm = vec3f(1.0, 0.72, 0.0);
  var pbrEmi = vec3f(0.0);
  if (pe.info.x >= 0.0) {
    let page = i32(pe.info.x);
    let halfTexel = vec2f(0.5) / max(pe.info.zw, vec2f(1.0));
    let clampedPbrUV = clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel);
    let pUv = pe.rect.xy + clampedPbrUV * pe.rect.zw;
    let pDx = duvdx * pe.rect.zw;
    let pDy = duvdy * pe.rect.zw;
    nSample = textureSampleGrad(pbrNormalAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
    pbrOrm = textureSampleGrad(pbrOrmAtlas, pbrAttrSampler, pUv, page, pDx, pDy).rgb;
    if ((u32(pe.info.y) & PBR_FLAG_EMISSIVE) != 0u) {
      pbrEmi = textureSampleGrad(pbrEmiAtlas, pbrAttrSampler, pUv, page, pDx, pDy).rgb;
    }
  }
  let pbrN = perturbNormalSprite(cam.right, pbr.camPos.xyz - in.worldPos, in.mirror, nSample);
  let isFb = in.fullbright != 0u || g.fixedMap == 1;
  let rgb = shadeDoomPbr(baseAlbedo, pbrN, in.worldPos, pbrOrm, pbrEmi, row, g.paletteRow, isFb);
  ${e?"let _meta = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), (in.flags >> 8u) & 255u, ((in.flags >> 2u) & 7u) | ((in.flags & 1u) << 3u) | (((in.flags >> 5u) & 7u) << 4u)); var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,d7=e=>`
${ou(e,!1)}

@group(1) @binding(0) var fuzzBg : texture_2d<f32>;

const FUZZ_DY = array<i32, 50>(${t1.join(", ")});
const FUZZ_DARKEN = array<f32, 50>(${n1.join(", ")});

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let hd = hdInfo[in.layer];
  let useHdMask = g.useUpscaled != 0u && hd.info.x >= 0.0;
  if (useHdMask) {
    let halfTexel = vec2f(0.5) / max(hd.info.zw, vec2f(1.0));
    let clampedUV = clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel);
    let sampleUV = hd.rect.xy + clampedUV * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    if (hdTex.a < 0.5) { discard; }
  } else {
    let size = texInfo[in.layer].xy;
    let texel = vec2i(clamp(in.uv * size, vec2f(0.0), size - vec2f(1.0)));
    let idx = textureLoad(atlas, texel, in.layer, 0);
    if (idx.g == 0u) { discard; }   // sprite silhouette cut-out (Demon colors are ignored)
  }

  ${e?"let _meta = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), (in.flags >> 8u) & 255u, ((in.flags >> 2u) & 7u) | ((in.flags & 1u) << 3u) | (((in.flags >> 5u) & 7u) << 4u));":""}

  // Vanilla R_DrawFuzzColumn scaled to virtual 200-row DOOM resolution so fuzz
  // blocks stay crisp and consistent across DPR/window sizes.
  let texSize = vec2i(textureDimensions(fuzzBg));
  let cellSize = max(1.0, f32(texSize.y) / 200.0);
  let vx = u32(max(0.0, in.clip.x) / cellSize);
  let vy = u32(max(0.0, in.clip.y) / cellSize);
  let colHash = (vx * 1664525u + 1013904223u) ^ (cam.fuzzTick * 2246822519u);
  let phase = (colHash ^ (colHash >> 16u)) % 50u;
  let fuzzIdx = (vy + phase) % 50u;

  var fuzzDy = FUZZ_DY;
  var fuzzDark = FUZZ_DARKEN;
  let dyPx = i32(round(f32(fuzzDy[fuzzIdx]) * cellSize));
  let px = clamp(i32(in.clip.x), 0, texSize.x - 1);
  let py = clamp(i32(in.clip.y) + dyPx, 0, texSize.y - 1);
  let bg = textureLoad(fuzzBg, vec2i(px, py), 0).rgb;
  var rgb = bg * fuzzDark[fuzzIdx];
  if (g.holidayMode != 0u) {
    // Festive Spectre fuzz: subtle frosty silver/ruby/emerald holiday shimmer!
    let spark = f32((colHash ^ (vy * 2654435761u)) & 255u) / 255.0;
    let tint = select(
      select(vec3f(0.18, 0.42, 0.24), vec3f(0.48, 0.14, 0.16), spark > 0.66),
      vec3f(0.32, 0.44, 0.56),
      spark < 0.33,
    );
    rgb = clamp(rgb + tint * (0.20 + 0.22 * spark), vec3f(0.0), vec3f(1.0));
  }

  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,Ei=24;function h5(e,t,n){let r=!!n,o=e.createShaderModule({label:"doom-sprites",code:u7(r)}),a=e.createShaderModule({label:"doom-sprites-fuzz",code:d7(r)}),i=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:8,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),s=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),l={arrayStride:Ei,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32"}]},c=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],u=e.createPipelineLayout({bindGroupLayouts:[i]}),d=e.createRenderPipeline({label:"doom-sprites",layout:u,vertex:{module:o,entryPoint:"vs",buffers:[l]},fragment:{module:o,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),p=e.createRenderPipeline({label:"doom-sprites-fuzz",layout:e.createPipelineLayout({bindGroupLayouts:[i,s]}),vertex:{module:a,entryPoint:"vs",buffers:[l]},fragment:{module:a,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),m=null,v=()=>{if(!m){let h=e.createShaderModule({label:"doom-sprites-pbr",code:f7(r)});m=e.createRenderPipeline({label:"doom-sprites-pbr",layout:u,vertex:{module:h,entryPoint:"vs",buffers:[l]},fragment:{module:h,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}})}return m},_=e.createBuffer({label:"billboard-camera",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:d,getPbrPipeline:v,fuzzPipeline:p,layout:i,fuzzLayout:s,camera:_}}var au=28.571428571428573;function S5(){let e=495397697,t=()=>(e=Math.imul(e,1103515245)+12345&2147483647,e>>16&255),n=new Int16Array(160);return{y:n,init(){n[0]=-(t()%16);for(let r=1;r<160;r++){let o=n[r-1]+(t()%3-1);o>0?o=0:o===-16&&(o=-15),n[r]=o}},step(){let r=!0;for(let o=0;o<160;o++)if(n[o]<0)n[o]++,r=!1;else if(n[o]<200){let a=n[o]<16?n[o]+1:8;n[o]+a>=200&&(a=200-n[o]),n[o]+=a,r=!1}return r},normalized(r){for(let o=0;o<160;o++){let a=n[o]<=0?0:n[o]/200;r[o]=a>1?1:a}}}}var m7=`
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f };

@vertex fn vs(@builtin(vertex_index) i: u32) -> VSOut {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var o: VSOut;
  o.pos = vec4f(p[i], 0.0, 1.0);
  o.uv = vec2f(p[i].x * 0.5 + 0.5, 0.5 - p[i].y * 0.5); // uv.y = 0 at the top
  return o;
}

@group(0) @binding(0) var samp: sampler;
@group(0) @binding(1) var sceneTex: texture_2d<f32>; // the new screen
@group(0) @binding(2) var oldTex: texture_2d<f32>;   // the captured old screen
@group(0) @binding(3) var<storage, read> meltY: array<f32>; // per-column offset, 0..1
@group(0) @binding(4) var<uniform> melting: f32;

@fragment fn fs(in: VSOut) -> @location(0) vec4f {
  // textureSampleLevel (explicit LOD, no derivatives) so these are legal inside
  // the melt's data-dependent branching.
  if (melting < 0.5) {
    return textureSampleLevel(sceneTex, samp, in.uv, 0.0);
  }
  let col = min(${160}u - 1u, u32(in.uv.x * ${160}.0));
  let y = meltY[col];
  if (in.uv.y < y) {
    return textureSampleLevel(sceneTex, samp, in.uv, 0.0);            // new revealed at the top
  }
  return textureSampleLevel(oldTex, samp, vec2f(in.uv.x, in.uv.y - y), 0.0); // old slid down by y
}
`;function g5(e,t){let n=e.createShaderModule({code:m7}),r=e.createRenderPipeline({layout:"auto",vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),o=e.createSampler({magFilter:"linear",minFilter:"linear"}),a=e.createBuffer({size:640,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),i=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new Float32Array(160),l=S5(),c=new Float32Array(1),u=null,d=null,p=null,m=null,v=!1,_=!1,h=0,f=-1;function S(g,b){u?.destroy(),p?.destroy(),u=e.createTexture({size:[g,b],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),d=u.createView(),p=e.createTexture({size:[g,b],format:t,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),m=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:o},{binding:1,resource:d},{binding:2,resource:p.createView()},{binding:3,resource:{buffer:a}},{binding:4,resource:{buffer:i}}]}),_=!1,v=!1}return{melting:()=>_,sceneView:()=>d,sceneTexture:()=>u,resize:S,request(){_||(v=!0,l.init())},capture(g){!v||!u||!p||(g.copyTextureToTexture({texture:u},{texture:p},[u.width,u.height]),v=!1,_=!0,h=0)},present(g,b,P){if(_){h+=Math.min(P,250);let M=!1;for(;h>=au;)if(h-=au,l.step()){M=!0;break}l.normalized(s),e.queue.writeBuffer(a,0,s),M&&(_=!1)}let N=_?1:0;N!==f&&(f=N,c[0]=N,e.queue.writeBuffer(i,0,c));let E=g.beginRenderPass({colorAttachments:[{view:b,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});E.setPipeline(r),E.setBindGroup(0,m),E.draw(3),E.end()}}}function b5(e,t){let n=[],r=new Set;for(let o of t.values())for(let a of o.frames)for(let i of a.lump){if(i<0||r.has(i))continue;r.add(i);let s=Oo(e.lumpNum(i));n.push({name:e.lumps[i].name,width:s.width,height:s.height,data:s.data,masked:!0,leftOffset:s.leftOffset,topOffset:s.topOffset,category:"sprites"})}return n}var v5="rgba16float",p7={r:0,g:0,b:0,a:0},pl="rgba16uint",h7={r:0,g:0,b:0,a:0},S7=new Set(["STBAR","STARMS","STFB0"]);async function x5(e,t,n={}){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let r=await navigator.gpu.requestAdapter();if(!r)throw new Error("no WebGPU adapter");let o=600,a=r.limits.maxTextureArrayLayers,i=await r.requestDevice({requiredLimits:{maxTextureArrayLayers:a}});i.limits.maxTextureArrayLayers<o&&console.warn(`maxTextureArrayLayers is ${i.limits.maxTextureArrayLayers}; levels need up to 562.`);let s=T=>{console.error(T);let $=document.createElement("pre");$.style.cssText="position:fixed;top:0;left:0;right:0;margin:0;padding:8px;z-index:99;background:#600;color:#fff;font:12px monospace;white-space:pre-wrap",$.textContent=T,document.body.appendChild($)};i.lost.then(T=>s(`WebGPU DEVICE LOST: ${T.reason} \u2014 ${T.message}`)),i.addEventListener("uncapturederror",T=>console.error("WebGPU error:",T.error));let l=e.getContext("webgpu");if(!l)throw new Error("WebGPU canvas context not available");let c=navigator.gpu.getPreferredCanvasFormat();l.configure({device:i,format:c,alphaMode:"opaque"});let u=n.postProcessFactory?v5:void 0,d=n.postProcessFactory?n.postProcessFactory(i,c):null,p=g5(i,c),m=t5(i,c,u),v=_4(i,t),{paletteTex:_,colormapTex:h}=v,f=_.createView(),S=h.createView(),g=u5(i,c,u),b=m5(i,c,u),P=h5(i,c,u),N=Ua(t),E=b5(t,N),M=new Set(Fc()),w=F4(i,c,f,S,t,["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...g4(),...Fc(),...C4(),...d4(),...x1(),...A1(),...B3(),...Xc()],u,[...P1(),...W3()],[{name:Kc,img:G4()},{name:Xs,img:a4()},{name:Ma,img:T4()}]),C=i.createBuffer({label:"christmas-uniforms",size:Dl,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),L=new Float32Array(Dl/4),W=i.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),Q=i.createBindGroup({layout:W,entries:[{binding:0,resource:{buffer:C}}]}),he=i.createPipelineLayout({bindGroupLayouts:[W]}),ne=u?[{format:c},{format:u},{format:pl}]:[{format:c}],K={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},k={color:{srcFactor:"src-alpha",dstFactor:"one",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},I=u?[{format:c,blend:k},{format:u,writeMask:0},{format:pl,writeMask:0}]:[{format:c,blend:k}],A=u?[{format:c,blend:K},{format:u,writeMask:0},{format:pl,writeMask:0}]:[{format:c,blend:K}],Y=i.createRenderPipeline({label:"christmas-wire",layout:he,vertex:{module:i.createShaderModule({label:"christmas-wire",code:Fl(!!u)}),entryPoint:"vs",buffers:[{arrayStride:ku,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32"},{shaderLocation:3,offset:28,format:"float32"}]}]},fragment:{module:i.createShaderModule({label:"christmas-wire-fs",code:Fl(!!u)}),entryPoint:"fs",targets:ne},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),ge=i.createShaderModule({label:"christmas-halo",code:Gu(!!u)}),be=i.createRenderPipeline({label:"christmas-halo",layout:he,vertex:{module:ge,entryPoint:"vs",buffers:[{arrayStride:Ru,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:ge,entryPoint:"fs",targets:I},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Ee=i.createShaderModule({label:"christmas-snow",code:Hu(!!u)}),Z=i.createRenderPipeline({label:"christmas-snow",layout:he,vertex:{module:Ee,entryPoint:"vs",buffers:[{arrayStride:Iu,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Ee,entryPoint:"fs",targets:A},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),te=i.createSampler({label:"hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4,lodMaxClamp:Uo-1}),Se=i.createSampler({label:"pbr-attr-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:1,lodMaxClamp:Uo-1}),D=i.createSampler({label:"hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0});function ie(T,$,J,Ne,xe){let ze=i.createTexture({label:T,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return i.queue.writeTexture({texture:ze,origin:[0,0,0]},new Uint8Array([$,J,Ne,xe]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),ze}let ue=ie("hd-dummy",0,0,0,0),ke=ie("pbr-nrm-dummy",128,128,255,255),Ie=ie("pbr-orm-dummy",255,192,0,255),Ke=ie("pbr-emi-dummy",0,0,0,255),Me=i.createBuffer({label:"pbr-uniforms",size:kl,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),R=new Float32Array(kl/4);function V(T,$,J,Ne){let xe=wu($,J,Uo,Ne),ze=i.createTexture({label:T,size:[$.pageSize,$.pageSize,$.pageCount],mipLevelCount:Uo,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});for(let Ye=0;Ye<xe.length;Ye++)for(let We=0;We<xe[Ye].levels.length;We++){let Ve=xe[Ye].levels[We];i.queue.copyExternalImageToTexture({source:Ve},{texture:ze,origin:[0,0,Ye],mipLevel:We},[Ve.width,Ve.height])}return ze}function j(T,$){let J=i.createBuffer({label:T,size:Math.max(32,$.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(J,0,$),J}let Pe=new Map,de=new Map,Ce=T=>{let $=Pe.get(T);return $||($=new Ui(T),Pe.set(T,$)),$},qe=(T,$,J)=>`${T??"wad"}|${$??""}|${J?"n":"l"}`,Te=(T,$,J)=>{let Ne=qe(T,$,J),xe=de.get(Ne);return xe||(xe={key:Ne,baseUrl:T,overlayUrl:$,nearestFilter:J,sharedSet:null,sharedPromise:null},de.set(Ne,xe)),xe},H=!1,U=!1,le="off",Le=null,Re=!1,Fe=0,G=new Set,ce=new Map,se=new Map,me=T=>{let $=ce.get(T);return $||($=new Hi(T),ce.set(T,$)),$},Ae=(T,$)=>`${T}|${$??""}`,Qe=(T,$=null)=>{let J=Ae(T,$),Ne=se.get(J);return Ne||(Ne={key:J,baseUrl:T,overlayUrl:$,spriteSet:null,hudSet:null,sharedPromise:null},se.set(J,Ne)),Ne},Je=!1,B=!1,fe="off",Be=null,ot=null,Dt=0,Lt=new Set,jt=!1,Ht=!1,pt=0;function an(){for(let T of G)T(U,le)}function Ct(){for(let T of Lt)T(B,fe)}function sn(T,$){let J=T+E.length,Ne=io(J);return $&&Ne.set($,T*8),Ne}function Cn(T){let J=(Le?de.get(Le):null)?.sharedSet?.spriteTex??null,Ne=Re?D:te,xe=(T.worldHdTex??ue).createView({dimension:"2d-array"}),ze=(J??ue).createView({dimension:"2d-array"}),Ye=ot?se.get(ot)?.spriteSet??null:null,We=(T.worldPbr?.normalTex??ke).createView({dimension:"2d-array"}),Ve=(T.worldPbr?.ormTex??Ie).createView({dimension:"2d-array"}),Xe=(T.worldPbr?.emiTex??Ke).createView({dimension:"2d-array"}),rt=(Ye?.normalTex??ke).createView({dimension:"2d-array"}),et=(Ye?.ormTex??Ie).createView({dimension:"2d-array"}),yt=(Ye?.emiTex??Ke).createView({dimension:"2d-array"});T.bindGroup=i.createBindGroup({layout:g.layout,entries:[{binding:0,resource:{buffer:g.globals}},{binding:1,resource:f},{binding:2,resource:S},{binding:3,resource:T.atlas.texture.createView()},{binding:4,resource:{buffer:T.atlas.sizes}},{binding:5,resource:{buffer:T.sectorLightBuf}},{binding:6,resource:{buffer:T.texTransBuf}},{binding:7,resource:xe},{binding:8,resource:Ne},{binding:9,resource:{buffer:T.worldHdInfoBuf}},{binding:10,resource:We},{binding:11,resource:Ve},{binding:12,resource:Xe},{binding:13,resource:{buffer:T.worldPbrInfoBuf}},{binding:14,resource:{buffer:Me}},{binding:15,resource:Se}]}),T.skyBindGroup=i.createBindGroup({layout:b.layout,entries:[{binding:0,resource:{buffer:b.globals}},{binding:1,resource:f},{binding:2,resource:T.atlas.texture.createView()},{binding:3,resource:{buffer:T.atlas.sizes}},{binding:4,resource:xe},{binding:5,resource:Ne},{binding:6,resource:{buffer:T.worldHdInfoBuf}}]}),T.spriteBindGroup=i.createBindGroup({layout:P.layout,entries:[{binding:0,resource:{buffer:g.globals}},{binding:1,resource:f},{binding:2,resource:S},{binding:3,resource:T.atlas.texture.createView()},{binding:4,resource:{buffer:T.atlas.sizes}},{binding:5,resource:{buffer:P.camera}},{binding:6,resource:ze},{binding:7,resource:Ne},{binding:8,resource:{buffer:T.spriteHdInfoBuf}},{binding:9,resource:rt},{binding:10,resource:et},{binding:11,resource:yt},{binding:12,resource:{buffer:T.spritePbrInfoBuf}},{binding:13,resource:{buffer:Me}},{binding:14,resource:Se}]})}async function Bt(T){if(T.sharedSet)return!0;T.sharedPromise||(T.sharedPromise=(async()=>{let J=T.baseUrl?Ce(T.baseUrl):null,Ne=T.overlayUrl?Ce(T.overlayUrl):null,[xe,ze]=await Promise.all([J?J.loadManifest():Promise.resolve(null),Ne?Ne.loadManifest():Promise.resolve(null)]);if(J&&!xe||Ne&&!ze)return!1;let Ye=E.map((et,yt)=>({layer:yt,category:"sprites",name:et.name})),We=w.patchNames.map((et,yt)=>({layer:yt,category:M.has(et)?"sprites":"hud",name:et})),[Ve,Xe]=await Promise.all([Gi(E.length,Ye,J,Ne),Gi(w.patchNames.length,We,J,Ne)]);if(!Ve||!Xe||Ve.loadedCount===0&&Xe.loadedCount===0)return!1;let rt=!!(xe&&(Object.keys(xe.categories.walls).length>0||Object.keys(xe.categories.flats).length>0)||ze&&(Object.keys(ze.categories.walls).length>0||Object.keys(ze.categories.flats).length>0));return T.sharedSet={key:T.key,spriteTex:Ve.loadedCount>0?V("hd-sprites",Ve.layout,Ve.bitmaps):null,spriteInfo:Ve.layout.infoData,hudTex:Xe.loadedCount>0?V("hd-hud",Xe.layout,Xe.bitmaps):null,hudInfo:Xe.layout.infoData,hasWorldAssets:rt},!0})());let $=await T.sharedPromise;return $||(T.sharedPromise=null),$}async function Gn(T,$){let J=pe;if(!J)return!0;let Ne=T.sharedSet;if(!Ne?.hasWorldAssets)return J.worldHdTex?.destroy(),J.worldHdTex=null,J.worldHdKey=T.key,J.worldHdInfoBuf.destroy(),J.spriteHdInfoBuf.destroy(),J.worldHdInfoBuf=j("hd-world-info",io(J.worldTextures.length)),J.spriteHdInfoBuf=j("hd-sprite-info",sn(J.worldTextures.length,Ne?.spriteInfo??null)),Cn(J),!0;let xe=T.baseUrl?Ce(T.baseUrl):null,ze=T.overlayUrl?Ce(T.overlayUrl):null,Ye=J.worldTextures.map((Xe,rt)=>({layer:rt,category:Xe.category==="flats"?"flats":"walls",name:Xe.name,skyWrapX:rt===J.skyLayer})),We=await Gi(J.worldTextures.length,Ye,xe,ze);if(!We||$!==pt||pe!==J)return!1;let Ve=We.loadedCount>0?V("hd-world",We.layout,We.bitmaps):null;return $!==pt||pe!==J?(Ve?.destroy(),!1):(J.worldHdTex?.destroy(),J.worldHdInfoBuf.destroy(),J.spriteHdInfoBuf.destroy(),J.worldHdTex=Ve,J.worldHdKey=T.key,J.worldHdInfoBuf=j("hd-world-info",We.layout.infoData),J.spriteHdInfoBuf=j("hd-sprite-info",sn(J.worldTextures.length,Ne.spriteInfo)),Cn(J),!0)}async function Nt(T){if(T.spriteSet&&T.hudSet)return!0;T.sharedPromise||(T.sharedPromise=(async()=>{let J=me(T.baseUrl),Ne=T.overlayUrl?me(T.overlayUrl):null,[xe,ze]=await Promise.all([J.loadManifest(),Ne?Ne.loadManifest():Promise.resolve(null)]);if(!xe||Ne&&!ze)return!1;let Ye=E.map((rt,et)=>({layer:et,category:"sprites",name:rt.name})),We=[];for(let rt=0;rt<w.patchNames.length;rt++){let et=w.patchNames[rt],yt=M.has(et);!yt&&!S7.has(et)||We.push({layer:rt,category:yt?"sprites":"hud",name:et,hudShade:!0})}let[Ve,Xe]=await Promise.all([Vi(E.length,Ye,J,Ne),Vi(w.patchNames.length,We,J,Ne)]);return!Ve||Ve.loadedCount===0||!Xe?!1:(T.spriteSet={key:T.key,normalTex:V("pbr-spr-nrm",Ve.layout,Ve.normalBitmaps,"#8080ff"),ormTex:V("pbr-spr-orm",Ve.layout,Ve.ormBitmaps,"#ffc000"),emiTex:Ve.emissiveCount>0?V("pbr-spr-emi",Ve.layout,Ve.emissiveBitmaps,"#000000"):ie("pbr-spr-emi-empty",0,0,0,255),infoData:Ve.layout.infoData},T.hudSet={key:T.key,normalTex:V("pbr-hud-nrm",Xe.layout,Xe.normalBitmaps,"#8080ff"),ormTex:V("pbr-hud-orm",Xe.layout,Xe.ormBitmaps,"#ffc000"),emiTex:Xe.emissiveCount>0?V("pbr-hud-emi",Xe.layout,Xe.emissiveBitmaps,"#000000"):ie("pbr-hud-emi-empty",0,0,0,255),infoData:Xe.layout.infoData},!0)})());let $=await T.sharedPromise;return $||(T.sharedPromise=null),$}async function hn(T,$){let J=pe;if(!J)return!0;let Ne=me(T.baseUrl),xe=T.overlayUrl?me(T.overlayUrl):null,ze=J.worldTextures.map((et,yt)=>({layer:yt,category:et.category==="flats"?"flats":"walls",name:et.name,skyWrapX:yt===J.skyLayer,liquid:et.category==="flats"&&Ki(et.name)})),Ye=await Vi(J.worldTextures.length,ze,Ne,xe);if(!Ye||Ye.loadedCount===0||$!==pt||pe!==J)return!1;let We=V("pbr-world-nrm",Ye.layout,Ye.normalBitmaps,"#8080ff"),Ve=V("pbr-world-orm",Ye.layout,Ye.ormBitmaps,"#ffc000"),Xe=Ye.emissiveCount>0?V("pbr-world-emi",Ye.layout,Ye.emissiveBitmaps,"#000000"):ie("pbr-world-emi-empty",0,0,0,255);if($!==pt||pe!==J)return We.destroy(),Ve.destroy(),Xe.destroy(),!1;J.worldPbr&&(J.worldPbr.normalTex.destroy(),J.worldPbr.ormTex.destroy(),J.worldPbr.emiTex.destroy()),J.worldPbrInfoBuf.destroy(),J.spritePbrInfoBuf.destroy();let rt=j("pbr-world-info",Ye.layout.infoData);return J.worldPbr={key:T.key,normalTex:We,ormTex:Ve,emiTex:Xe},J.worldPbrInfoBuf=rt,J.spritePbrInfoBuf=j("pbr-sprite-info",sn(J.worldTextures.length,T.spriteSet?.infoData??null)),Cn(J),!0}async function Fr(T){let $=++Fe;if(H=T.enabled,!T.enabled)return U=!1,le="off",Re=!1,w.setUpscaled(!1,!1),an(),!1;let J=T.manifestUrl??(T.overlayManifestUrl?null:zn),Ne=T.overlayManifestUrl??null,xe=!!T.nearestFilter,ze=Te(J,Ne,xe),Ye=Le;if(Le=ze.key,Re=xe,U&&le==="on"&&Ye===ze.key&&(!pe||pe.worldHdKey===ze.key))return!0;le="loading",an();let We=await Bt(ze);if($!==Fe||!H)return!1;if(!We)return U=!1,le="error",w.setUpscaled(!1,!1),an(),!1;let Ve=ze.sharedSet;if(w.setHdAtlas(Ve.hudTex??ue,Ve.hudInfo),pe&&pe.worldHdKey!==ze.key){let Xe=await Gn(ze,pt);if($!==Fe||!H)return!1;if(!Xe)return U=!1,le="error",w.setUpscaled(!1,!1),an(),!1}else pe&&(pe.spriteHdInfoBuf.destroy(),pe.spriteHdInfoBuf=j("hd-sprite-info",sn(pe.worldTextures.length,Ve.spriteInfo)),Cn(pe));return $!==Fe||!H?!1:(U=!0,le="on",w.setUpscaled(!0,xe),an(),!0)}let Ur={get enabled(){return U},get status(){return le},get manifest(){let T=Le?de.get(Le):null,$=T?.overlayUrl??T?.baseUrl??zn;return Pe.get($)?.manifest??null},setEnabled(T){return Fr({enabled:T,manifestUrl:zn})},setConfig:Fr,toggle(){return this.setEnabled(!H)},onChange(T){return G.add(T),()=>{G.delete(T)}}},rr={get enabled(){return B},get status(){return fe},get activeManifestUrl(){return Be},get manifest(){return Be?me(Be).manifest:null},async setConfig(T){let $=++Dt;if(Je=T.enabled,!T.enabled)return B=!1,fe="off",w.setPbr(!1),Ct(),!0;let J=T.manifestUrl??Go,Ne=T.overlayManifestUrl??null,xe=Qe(J,Ne),ze=ot;if(Be=J,ot=xe.key,B&&fe==="on"&&ze===xe.key&&(!pe||pe.worldPbr?.key===xe.key))return!0;fe="loading",Ct();let Ye=await Nt(xe);if($!==Dt||!Je)return!1;if(!Ye)return B=!1,fe="error",w.setPbr(!1),Ct(),!1;if(pe&&pe.worldPbr?.key!==xe.key){let Ve=await hn(xe,pt);if($!==Dt||!Je)return!1;if(!Ve)return B=!1,fe="error",w.setPbr(!1),Ct(),!1}else pe&&(pe.spritePbrInfoBuf.destroy(),pe.spritePbrInfoBuf=j("pbr-sprite-info",sn(pe.worldTextures.length,xe.spriteSet?.infoData??null)),Cn(pe));let We=xe.hudSet;return We&&w.setPbrAtlas(We.normalTex,We.ormTex,We.emiTex,We.infoData),B=!0,fe="on",w.setPbr(!0),Ct(),!0},onChange(T){return Lt.add(T),()=>{Lt.delete(T)}}},we=i.createBuffer({label:"sprite-instances",size:1024*Ei,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),kn=new ArrayBuffer(16),Tn=new Float32Array(kn,0,3),Wt=new Uint32Array(kn,12,1),Ft=null,at=null,br=null,Gr=null,Nn=null,Hr=null,Br=null,or=null,vr=null,ar=null,_t=0,ht=0,Ut=0,Gt=0,qt=1,en=1,pe=null,x=null,O=null,y=!0;function ee(){let T=Math.min(window.devicePixelRatio,2);if(_t=e.width=Math.max(1,Math.floor(e.clientWidth*T)),ht=e.height=Math.max(1,Math.floor(e.clientHeight*T)),Ft?.destroy(),Ft=i.createTexture({size:[_t,ht],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),at=Ft.createView(),br?.destroy(),br=i.createTexture({label:"fuzz-bg",size:[_t,ht],format:c,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),Gr=i.createBindGroup({layout:P.fuzzLayout,entries:[{binding:0,resource:br.createView()}]}),p.resize(_t,ht),d){Nn?.destroy(),Hr?.destroy(),Br?.destroy();let $=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;Nn=i.createTexture({size:[_t,ht],format:c,usage:$|GPUTextureUsage.COPY_SRC}),Hr=i.createTexture({size:[_t,ht],format:v5,usage:$}),Br=i.createTexture({size:[_t,ht],format:pl,usage:$}),or=Nn.createView(),vr=Hr.createView(),ar=Br.createView(),d.setInputs(or,vr,ar)}}function re(T,$){pt++,pe&&(pe.atlas.texture.destroy(),pe.atlas.sizes.destroy(),pe.vbo.destroy(),pe.skyVbo.destroy(),pe.sectorLightBuf.destroy(),pe.texTransBuf.destroy(),pe.worldHdTex?.destroy(),pe.worldHdInfoBuf.destroy(),pe.spriteHdInfoBuf.destroy(),pe.worldPbr&&(pe.worldPbr.normalTex.destroy(),pe.worldPbr.ormTex.destroy(),pe.worldPbr.emiTex.destroy()),pe.worldPbrInfoBuf.destroy(),pe.spritePbrInfoBuf.destroy(),pe.christmasWireVbo?.destroy(),pe.christmasHaloVbo?.destroy(),pe.christmasSnowVbo?.destroy());let J=new Map;for(let $e=0;$e<E.length;$e++)J.set(E[$e].name,T.textures.length+$e);let Ne=vu(i,[...T.textures,...E]),xe=Math.max(16,Math.ceil(T.vertices.byteLength*1.5)),ze=i.createBuffer({label:"level",size:xe,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});T.vertices.byteLength>0&&i.queue.writeBuffer(ze,0,T.vertices);let Ye=Math.max(16,Math.ceil(T.skyVertices.byteLength*1.5)),We=i.createBuffer({label:"level-sky",size:Ye,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});T.skyVertices.byteLength>0&&i.queue.writeBuffer(We,0,T.skyVertices);let Ve=i.createBuffer({label:"sector-light",size:Math.max(16,$*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),Xe=new Uint32Array(T.textures.length);for(let $e=0;$e<Xe.length;$e++)Xe[$e]=$e;let rt=i.createBuffer({label:"tex-translation",size:Math.max(16,Xe.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});i.queue.writeBuffer(rt,0,Xe);let et=Le?de.get(Le)??null:null,yt=j("hd-world-info",io(T.textures.length)),Ro=j("hd-sprite-info",sn(T.textures.length,et?.sharedSet?.spriteInfo??null)),Ri=ot?se.get(ot)?.spriteSet?.infoData??null:null,Ii=j("pbr-world-info",io(T.textures.length)),hl=j("pbr-sprite-info",sn(T.textures.length,Ri)),Io=($e,Rt)=>{if(Rt.byteLength===0)return null;let Hn=i.createBuffer({label:$e,size:Rt.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(Hn,0,Rt),Hn},Oi=Io("christmas-wire-vbo",T.christmas.wallLights.wireVertices),Di=Io("christmas-halo-vbo",T.christmas.wallLights.haloInstances),Oe=Io("christmas-snow-vbo",T.christmas.snow.instances);if(pe={atlas:Ne,vbo:ze,vboCapacity:xe,count:T.count,opaqueCount:T.opaqueCount,liquidCount:T.liquidCount,maskedCount:T.maskedCount,skyVbo:We,skyVboCapacity:Ye,skyCount:T.skyCount,sectorLightBuf:Ve,texTransBuf:rt,bindGroup:null,skyBindGroup:null,spriteBindGroup:null,spriteLayer:J,worldTextures:T.textures,skyLayer:T.skyLayer,worldHdKey:null,worldHdTex:null,worldHdInfoBuf:yt,spriteHdInfoBuf:Ro,worldPbr:null,worldPbrInfoBuf:Ii,spritePbrInfoBuf:hl,christmasWireVbo:Oi,christmasWireCount:T.christmas.wallLights.wireVertexCount,christmasHaloVbo:Di,christmasHaloCount:T.christmas.wallLights.haloCount,christmasSnowVbo:Oe,christmasSnowCount:T.christmas.snow.count},Cn(pe),H&&et){let $e=pt,Rt=et;Bt(Rt).then(Hn=>{Hn&&H&&Le===Rt.key&&$e===pt&&Gn(Rt,$e)})}if(Je&&ot){let $e=pt,Rt=se.get(ot);Rt&&Nt(Rt).then(Hn=>{Hn&&Je&&ot===Rt.key&&$e===pt&&hn(Rt,$e)})}console.log(`${T.count/3} tris, ${Ne.layerCount} layers, ${qo().length} thinkers`)}function ve(T){pe&&(T.vertices.byteLength>pe.vboCapacity&&(pe.vboCapacity=Math.max(16,Math.ceil(T.vertices.byteLength*1.5)),pe.vbo.destroy(),pe.vbo=i.createBuffer({label:"level",size:pe.vboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),T.vertices.byteLength>0&&i.queue.writeBuffer(pe.vbo,0,T.vertices),pe.count=T.count,pe.opaqueCount=T.opaqueCount,pe.liquidCount=T.liquidCount,pe.maskedCount=T.maskedCount,T.skyVertices.byteLength>pe.skyVboCapacity&&(pe.skyVboCapacity=Math.max(16,Math.ceil(T.skyVertices.byteLength*1.5)),pe.skyVbo.destroy(),pe.skyVbo=i.createBuffer({label:"level-sky",size:pe.skyVboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),T.skyVertices.byteLength>0&&i.queue.writeBuffer(pe.skyVbo,0,T.skyVertices),pe.skyCount=T.skyCount)}let Ue={get active(){return m.active},get followMode(){return m.followMode},get grid(){return m.grid},get bigState(){return m.bigState},toggle:()=>m.toggle(),stop:()=>m.stop(),resetLevel:()=>m.resetLevel(),setFollowMode:T=>m.setFollowMode(T),setGrid:T=>m.setGrid(T),key:(T,$,J)=>m.key(T,$,J),clearHeldKeys:()=>m.clearHeldKeys(),panByNdc:(T,$)=>m.panByNdc?.(T,$),zoomByFactor:T=>m.zoomByFactor?.(T),tick:()=>m.tick(),cheatCycle:()=>m.cheatCycle(),consumeMessage:()=>m.consumeMessage(),prepare:(T,$,J,Ne,xe,ze,Ye,We)=>m.prepare(T,$,J,Ne,xe,ze,Ye,We),hudQuads:(T,$,J)=>m.hudQuads(T,$,J)};ee();let Ge=0,Zt=0,Ni=_t,No=ht,Na=1,Ra=1;return{clipZeroToOne:!0,patchOf:w.patchOf,get width(){return _t},get height(){return ht},automap:Ue,postProcess:d??void 0,upscaled:Ur,pbr:rr,setPbrLighting(T,$,J,Ne,xe,ze=0,Ye=.8,We=0){if(!B){w.setPbr(!1);return}R[0]=T[0],R[1]=T[1],R[2]=T[2],R[3]=1;let Ve=Math.min(Ne,ln);R[4]=Ve,R[5]=xe,R[6]=1,R[7]=0;for(let Xe=0;Xe<Ve;Xe++){let rt=Xe*4,et=8+rt;R[et]=$[rt],R[et+1]=$[rt+1],R[et+2]=$[rt+2];let yt=Math.max($[rt+3],1);R[et+3]=1/(yt*yt)}Ve>0&&R.set(J.subarray(0,Ve*4),8+ln*4),i.queue.writeBuffer(Me,0,R),w.setPbr(!0,ze,Ye,We,xe)},setChristmasMode(T,$=!1){jt=T,Ht=$},setHolidayBanner(T,$=!1){w.setHolidayBanner(T,$)},drawChristmasEffects(T,$,J,Ne,xe){if(!pe||!O)return;let ze=xe?.wallLights??!0,Ye=xe?.outdoorSnow??!0,We=xe?.retroStyle??Ht;!ze&&!Ye||(L.set(T,0),L[16]=$[0],L[17]=$[1],L[18]=$[2],L[19]=0,L[20]=J[0],L[21]=J[1],L[22]=J[2],L[23]=0,L[24]=Ne,L[25]=We?1:0,L[26]=0,L[27]=0,i.queue.writeBuffer(C,0,L),O.setViewport(Ut,Gt,qt,en,0,1),O.setBindGroup(0,Q),ze&&pe.christmasWireVbo&&pe.christmasWireCount>0&&(O.setPipeline(Y),O.setVertexBuffer(0,pe.christmasWireVbo),O.draw(pe.christmasWireCount)),ze&&pe.christmasHaloVbo&&pe.christmasHaloCount>0&&(O.setPipeline(be),O.setVertexBuffer(0,pe.christmasHaloVbo),O.draw(6,pe.christmasHaloCount)),Ye&&pe.christmasSnowVbo&&pe.christmasSnowCount>0&&(O.setPipeline(Z),O.setVertexBuffer(0,pe.christmasSnowVbo),O.draw(6,pe.christmasSnowCount)))},spriteLayerOf:T=>pe?.spriteLayer.get(T),resize:ee,setLevel:re,updateGeometry:ve,setGamma:T=>v.setGamma(T),setViewRect(T,$,J,Ne){if(!O||_t<=0||ht<=0)return;let xe=_t*Na,ze=ht*Ra,Ye=(_t-xe)*.5,We=(ht-ze)*.5,Ve=Math.max(0,Math.min(_t-1,Math.round(Ye+T/320*xe))),Xe=Math.max(0,Math.min(ht-1,Math.round(We+$/200*ze))),rt=Math.max(Ve+1,Math.min(_t,Math.round(Ye+(T+J)/320*xe))),et=Math.max(Xe+1,Math.min(ht,Math.round(We+($+Ne)/200*ze)));Ut=Ve,Gt=Xe,qt=rt-Ve,en=et-Xe,O.setViewport(Ut,Gt,qt,en,0,1),O.setScissorRect(Ut,Gt,qt,en)},resetViewRect(){!O||_t<=0||ht<=0||(Ut=Ge,Gt=Zt,qt=Ni,en=No,O.setViewport(0,0,_t,ht,0,1),O.setScissorRect(0,0,_t,ht))},isMelting:()=>p.melting(),requestWipe:()=>p.request(),beginFrame(T){x=i.createCommandEncoder(),p.capture(x);let $=T?{r:1,g:0,b:1,a:1}:{r:0,g:0,b:0,a:1},J=d?[{view:or,clearValue:$,loadOp:"clear",storeOp:"store"},{view:vr,clearValue:p7,loadOp:"clear",storeOp:"store"},{view:ar,clearValue:h7,loadOp:"clear",storeOp:"store"}]:[{view:p.sceneView(),clearValue:$,loadOp:"clear",storeOp:"store"}];O=x.beginRenderPass({colorAttachments:J,depthStencilAttachment:{view:at,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}})},setViewport(T,$,J,Ne,xe,ze,Ye){Ut=T,Gt=$,qt=J,en=Ne,Ge=T,Zt=$,Ni=J,No=Ne,Na=xe,Ra=ze,w.setGlobals(xe,ze,Ye)},hudBeginFrame:()=>w.beginFrame(),drawSky(T,$,J,Ne,xe,ze,Ye,We){p5(i,b,T,$,Ne,xe,ze,Ut,Gt,qt,en,Ye,We,U),O.setViewport(Ut,Gt,qt,en,0,1),O.setBindGroup(0,pe.skyBindGroup),pe.skyCount>0&&(O.setPipeline(b.polyPipeline),O.setVertexBuffer(0,pe.skyVbo),O.draw(pe.skyCount)),O.setPipeline(b.bgPipeline),O.draw(3)},drawWorld(T,$,J,Ne,xe,ze){let Ye=!!d?.isWaterPbrEnabled();f5(i,g,T,$,J,Ne,U,B,Ye,jt),i.queue.writeBuffer(pe.sectorLightBuf,0,xe),i.queue.writeBuffer(pe.texTransBuf,0,ze),O.setViewport(Ut,Gt,qt,en,0,1),O.setBindGroup(0,pe.bindGroup),O.setVertexBuffer(0,pe.vbo);let{opaqueCount:We,liquidCount:Ve,maskedCount:Xe}=pe,rt=We+Ve;if(!B)rt>0&&(O.setPipeline(g.classicOpaquePipeline),O.draw(rt,1,0,0)),Xe>0&&(O.setPipeline(g.classicMaskedPipeline),O.draw(Xe,1,rt,0));else{let et=y&&rt>0;et&&(O.setPipeline(g.depthPrepassPipeline),O.draw(rt,1,0,0));let yt=et?g.pbrOpaqueEqPipeline:g.pbrOpaquePipeline;d?Ye?(We>0&&(O.setPipeline(yt),O.draw(We,1,0,0)),Ve>0&&(O.setPipeline(et&&g.classicOpaqueEqPipeline?g.classicOpaqueEqPipeline:g.classicOpaquePipeline),O.draw(Ve,1,We,0))):rt>0&&(O.setPipeline(yt),O.draw(rt,1,0,0)):(We>0&&(O.setPipeline(yt),O.draw(We,1,0,0)),Ve>0&&g.pbrLiquidPipeline&&(O.setPipeline(et&&g.pbrLiquidEqPipeline?g.pbrLiquidEqPipeline:g.pbrLiquidPipeline),O.draw(Ve,1,We,0))),Xe>0&&(O.setPipeline(g.pbrMaskedPipeline),O.draw(Xe,1,rt,0))}},drawSprites(T,$,J,Ne,xe){let ze=$+J;if(!(ze<=0)&&(Tn.set(Ne,0),Wt[0]=xe>>>0,i.queue.writeBuffer(P.camera,0,kn),i.queue.writeBuffer(we,0,T,0,ze*(Ei/4)),O.setViewport(Ut,Gt,qt,en,0,1),$>0&&(O.setPipeline(B?P.getPbrPipeline():P.pipeline),O.setBindGroup(0,pe.spriteBindGroup),O.setVertexBuffer(0,we),O.draw(6,$)),J>0)){O.end();let Ye=d?Nn:p.sceneTexture();x.copyTextureToTexture({texture:Ye},{texture:br},[_t,ht]);let We=d?[{view:or,loadOp:"load",storeOp:"store"},{view:vr,loadOp:"load",storeOp:"store"},{view:ar,loadOp:"load",storeOp:"store"}]:[{view:p.sceneView(),loadOp:"load",storeOp:"store"}];O=x.beginRenderPass({colorAttachments:We,depthStencilAttachment:{view:at,depthLoadOp:"load",depthStoreOp:"store"}}),O.setViewport(Ut,Gt,qt,en,0,1),O.setPipeline(P.fuzzPipeline),O.setBindGroup(0,pe.spriteBindGroup),O.setBindGroup(1,Gr),O.setVertexBuffer(0,we,$*Ei),O.draw(6,J)}},drawAutomap:()=>{O.setViewport(Ut,Gt,qt,en,0,1),m.draw(O)},drawHud:(T,$)=>{O.setViewport(0,0,_t,ht,0,1),w.draw(O,T,$)},present(T){O.end(),d&&d.render(x,p.sceneView(),_t,ht,T),p.present(x,l.getCurrentTexture().createView(),T),i.queue.submit([x.finish()]),O=null,x=null}}}var _5={name:"none",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    return iColor0(fragCoord / U.iResolution.xy);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    c = texture2D(iChannel0, fc / iResolution.xy);
  }`},y5={name:"normals",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    return vec4f(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    c = vec4(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`},P5={name:"depth",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let z = pow(iDepth01(fragCoord / U.iResolution.xy), 0.25);
    return vec4f(vec3f(1.0 - z), 1.0); // near = white, far = black
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    float z = pow(iDepth01(fc / iResolution.xy), 0.25);
    c = vec4(vec3(1.0 - z), 1.0);
  }`},A5={name:"uvs",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let suv = iUV0(uv);
    let g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));  // grid lines
    return vec4f(max(vec3f(suv, 0.0), vec3f(g)), 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 suv = iUV0(uv);
    float g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));
    c = vec4(max(vec3(suv, 0.0), vec3(g)), 1.0);
  }`},T5={name:"outline",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},w5={name:"depth of field",scope:"screen",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},M5={name:"Sketch",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
}`},C5={name:"vhs",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},k5={name:"halftone",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},N5={name:"grayscale",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let l = dot(iColor0(fragCoord / U.iResolution.xy).rgb, vec3f(0.299, 0.587, 0.114));
  return vec4f(vec3f(pow(l, 0.8)), 1.0);                                  // whites wash out
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float l = dot(texture2D(iChannel0, fc / iResolution.xy).rgb, vec3(0.299, 0.587, 0.114));
  col = vec4(vec3(pow(l, 0.8)), 1.0);
}`},R5={name:"posterize",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let n = 5.0;
  return vec4f(floor(iColor0(fragCoord / U.iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float n = 5.0;
  col = vec4(floor(texture2D(iChannel0, fc / iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`},I5={name:"pixelate",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let px = 6.0;
  return vec4f(iColor0((floor(fragCoord / px) + 0.5) * px / U.iResolution.xy).rgb, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float px = 6.0;
  col = vec4(texture2D(iChannel0, (floor(fc / px) + 0.5) * px / iResolution.xy).rgb, 1.0);
}`};var O5={name:"MattiasCRT",scope:"screen",author:"Mattias",authorUrl:"https://www.shadertoy.com/user/Mattias",src:"https://www.shadertoy.com/view/Ms23DR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var D5={name:"Distorted TV",scope:"screen",author:"ehj1",authorUrl:"https://www.shadertoy.com/user/ehj1",src:"https://www.shadertoy.com/view/ldXGW4",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var F5={name:"VCR distortion",scope:"screen",author:"ryk",authorUrl:"https://www.shadertoy.com/user/ryk",src:"https://www.shadertoy.com/view/ldjGzV",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var U5={name:"Old TV effect",scope:"screen",author:"mackycheese21",authorUrl:"https://www.shadertoy.com/user/mackycheese21",src:"https://www.shadertoy.com/view/XldcDf",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var G5={name:"glitch2",scope:"screen",author:"Coolok",authorUrl:"https://www.shadertoy.com/user/Coolok",src:"https://www.shadertoy.com/view/4dXBW2",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var H5={name:"There's a bug in the TV",scope:"screen",author:"thiagoborn",authorUrl:"https://www.shadertoy.com/user/thiagoborn",src:"https://www.shadertoy.com/view/WsBGRW",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var B5={name:"LED Display",scope:"screen",author:"CloneDeath",authorUrl:"https://www.shadertoy.com/user/CloneDeath",src:"https://www.shadertoy.com/view/lsSSD1",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var W5={name:"Gameboy Classic",scope:"screen",author:"jilski",authorUrl:"https://www.shadertoy.com/user/jilski",src:"https://www.shadertoy.com/view/MdyfDR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var V5={name:"CMYK Halftone",scope:"screen",author:"tsone",authorUrl:"https://www.shadertoy.com/user/tsone",src:"https://www.shadertoy.com/view/Mdf3Dn",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var Z5=`
    0x3Cu,0x66u,0x6Eu,0x76u,0x66u,0x66u,0x3Cu,0x00u,
    0x18u,0x38u,0x18u,0x18u,0x18u,0x18u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x0Cu,0x18u,0x30u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x1Cu,0x06u,0x66u,0x3Cu,0x00u,
    0x0Cu,0x1Cu,0x3Cu,0x6Cu,0x7Eu,0x0Cu,0x0Cu,0x00u,
    0x7Eu,0x60u,0x7Cu,0x06u,0x06u,0x66u,0x3Cu,0x00u,
    0x1Cu,0x30u,0x60u,0x7Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x7Eu,0x06u,0x0Cu,0x18u,0x30u,0x30u,0x30u,0x00u,
    0x3Cu,0x66u,0x66u,0x3Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x3Cu,0x66u,0x66u,0x3Eu,0x06u,0x0Cu,0x38u,0x00u`,z5={name:"matrix",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
fn mHash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn mLuma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
fn mGlyphBit(g: i32, gx: i32, gy: i32) -> f32 {
  var rows = array<u32, 80>(${Z5});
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
  uint rows[80] = uint[80](${Z5});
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
}`};var K5={name:"crosshatch",scope:"surface",defaultOnOverlay:!1,author:"thespite (Jaume Sanchez Elias)",authorUrl:"https://spite.github.io/sketch/",src:"https://github.com/spite/sketch/tree/master/cross-hatch-viii",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var Y5={name:"chtest",scope:"surface",author:"Claude",hidden:!0,wgsl:`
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
}`};var j5={name:"Sprite ID",scope:"surface",author:"Claude",wgsl:`fn sidTint(id: f32) -> vec3f {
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
  }`};var q5={name:"Surface ID",scope:"surface",author:"Claude",wgsl:`fn surfTint(kind: f32) -> vec3f {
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
  }`};var X5={name:"materials",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`${Ec}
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
}`,glsl:`${Lc}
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
}`};var $5={name:"chrome",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var Q5={name:"SSAO",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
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
}`};var J5={name:"1-bit",scope:"surface",author:"Claude",wgsl:`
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
}`};var Ca=[_5,y5,P5,A5,T5,w5,M5,E5,L5,C5,k5,N5,R5,I5,O5,D5,F5,U5,G5,H5,B5,W5,V5,z5,K5,j5,q5,X5,$5,Q5,J5,Y5];var g7=["noiseRGBA","noiseValue","blueNoise","crosshatch"],tp=g7.length,nt=1024;function b7(e){let t=e>>>0;return()=>{t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}var ep=e=>e*e*(3-2*e);function v7(e){let t=new Uint8Array(nt*nt*4);for(let n=0;n<t.length;n++)t[n]=e()*256|0;return t}function x7(e){let n=new Float32Array(16384);for(let a=0;a<n.length;a++)n[a]=e();let r=new Uint8Array(nt*nt*4),o=128/nt;for(let a=0;a<nt;a++)for(let i=0;i<nt;i++){let s=i*o,l=a*o,c=Math.floor(s)%128,u=Math.floor(l)%128,d=(c+1)%128,p=(u+1)%128,m=ep(s-Math.floor(s)),v=ep(l-Math.floor(l)),_=n[u*128+c],h=n[u*128+d],f=n[p*128+c],S=n[p*128+d],b=((_*(1-m)+h*m)*(1-v)+(f*(1-m)+S*m)*v)*255|0,P=(a*nt+i)*4;r[P]=b,r[P+1]=b,r[P+2]=b,r[P+3]=255}return r}function _7(e){let t=new Float32Array(nt*nt);for(let s=0;s<t.length;s++)t[s]=e();let n=3,r=1/(2*n+1),o=new Float32Array(nt*nt),a=new Float32Array(nt*nt);for(let s=0;s<nt;s++){let l=0;for(let c=-n;c<=n;c++)l+=t[s*nt+(c+nt)%nt];for(let c=0;c<nt;c++)o[s*nt+c]=l*r,l+=t[s*nt+(c+n+1)%nt]-t[s*nt+(c-n+nt)%nt]}for(let s=0;s<nt;s++){let l=0;for(let c=-n;c<=n;c++)l+=o[(c+nt)%nt*nt+s];for(let c=0;c<nt;c++)a[c*nt+s]=l*r,l+=o[(c+n+1)%nt*nt+s]-o[(c-n+nt)%nt*nt+s]}let i=new Uint8Array(nt*nt*4);for(let s=0;s<nt*nt;s++){let l=t[s]-a[s]+.5;l=l<0?0:l>1?1:l;let c=l*255|0,u=s*4;i[u]=c,i[u+1]=c,i[u+2]=c,i[u+3]=255}return i}function y7(){let n=[{c:Math.cos(.785398),s:Math.sin(.785398),sp:8,th:1.3,t:.85},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:8,th:1.3,t:.6},{c:Math.cos(.785398),s:Math.sin(.785398),sp:4,th:1,t:.4},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:4,th:1,t:.2}],r=new Uint8Array(nt*nt*4);for(let o=0;o<nt;o++)for(let a=0;a<nt;a++){let i=0;for(let c of n){let u=(a*c.c+o*c.s)%c.sp;u<0&&(u+=c.sp),u<c.th&&(i=Math.max(i,c.t))}let s=i*255|0,l=(o*nt+a)*4;r[l]=s,r[l+1]=s,r[l+2]=s,r[l+3]=255}return r}function np(){let e=b7(2654435769);return[v7(e),x7(e),_7(e),y7()]}function rp(e,t){let n=[e],r=e,o=t;for(;o>1;){let a=o>>1,i=new Uint8Array(a*a*4);for(let s=0;s<a;s++)for(let l=0;l<a;l++){let c=(s*a+l)*4;for(let u=0;u<4;u++){let d=r[(2*s*o+2*l)*4+u],p=r[(2*s*o+2*l+1)*4+u],m=r[((2*s+1)*o+2*l)*4+u],v=r[((2*s+1)*o+2*l+1)*4+u];i[c+u]=d+p+m+v+2>>2}}n.push(i),r=i,o=a}return n}var P7={mips:"2d",layers:"array",faces:"cube",slices:"3d"};function iu(e){let t=[],n=[],r=[];e.split(`
`).forEach((a,i)=>{let s=a.match(/^\s*\/\/ ?(.*?)\s*$/);s&&r.push({text:s[1],line:i+1})});let o=a=>{let i=a.match(/^\[(.*)\]$/);return i?i[1].split(",").map(s=>s.trim()).filter(Boolean):null};for(let a=0;a<r.length;a++){let i=r[a].text.match(/^iChannel(\d+):\s*(.*)$/);if(!i)continue;let s=Number(i[1]),l=i[2].trim(),c=r[a].line;if(s===0){n.push({line:c,message:"iChannel0 is the scene colour; user channels start at iChannel1"});continue}if(l&&!l.startsWith("#")){t.push({index:s,kind:"2d",urls:[l.replace(/\s+#.*$/,"")],explicitMips:!1,line:c});continue}let u=a+1<r.length?r[a+1].text.match(/^\s+(mips|layers|faces|slices):\s*(.*)$/):null;if(!u){n.push({line:c,message:`iChannel${s}: expected a url, or mips/layers/faces/slices`});continue}let d=P7[u[1]],p=u[1]==="mips",m=[],v=o(u[2].trim());if(v)m=v,a+=1;else for(a+=1;a+1<r.length&&/^\s+-\s+/.test(r[a+1].text);)m.push(r[a+1].text.replace(/^\s+-\s+/,"").replace(/\s+#.*$/,"").trim()),a+=1;if(m.length===0){n.push({line:c,message:`iChannel${s}: ${u[1]} list is empty`});continue}if(d==="cube"&&m.length!==6){n.push({line:c,message:`iChannel${s}: a cube map needs exactly 6 faces, got ${m.length}`});continue}t.push({index:s,kind:d,urls:m,explicitMips:p,line:c})}return{specs:t,errors:n}}async function A7(e){let n=new OffscreenCanvas(e.width,e.height).getContext("2d");n.drawImage(e,0,0);let r=n.getImageData(0,0,e.width,e.height).data;return new Uint8Array(r.buffer.slice(0))}async function su(e){let t=await Promise.all(e.urls.map(async a=>{let i;try{i=await fetch(a)}catch{throw new Error(`iChannel${e.index}: cannot fetch ${a}`)}if(!i.ok)throw new Error(`iChannel${e.index}: ${a} -> HTTP ${i.status}`);try{return await createImageBitmap(await i.blob())}catch{throw new Error(`iChannel${e.index}: ${a} is not a decodable image`)}})),n=t[0].width,r=t[0].height;if(e.kind==="cube"&&n!==r)throw new Error(`iChannel${e.index}: cube faces must be square (${n}x${r})`);if(e.explicitMips)for(let a=1;a<t.length;a++){let i=Math.max(1,n>>a),s=Math.max(1,r>>a);if(t[a].width!==i||t[a].height!==s)throw new Error(`iChannel${e.index}: mip ${a} must be ${i}x${s}, got ${t[a].width}x${t[a].height}`)}else if(e.kind!=="2d"){for(let a=1;a<t.length;a++)if(t[a].width!==n||t[a].height!==r)throw new Error(`iChannel${e.index}: all ${e.kind} images must be ${n}x${r}, image ${a} is ${t[a].width}x${t[a].height}`)}let o=await Promise.all(t.map(A7));return{spec:e,width:n,height:r,images:o}}function lu(e,t,n){let r=[{data:e,w:t,h:n}],o=e,a=t,i=n;for(;a>1||i>1;){let s=Math.max(1,a>>1),l=Math.max(1,i>>1),c=new Uint8Array(s*l*4);for(let u=0;u<l;u++)for(let d=0;d<s;d++){let p=Math.min(2*d,a-1),m=Math.min(2*d+1,a-1),v=Math.min(2*u,i-1),_=Math.min(2*u+1,i-1),h=(u*s+d)*4;for(let f=0;f<4;f++){let S=o[(v*a+p)*4+f],g=o[(v*a+m)*4+f],b=o[(_*a+p)*4+f],P=o[(_*a+m)*4+f];c[h+f]=S+g+b+P+2>>2}}r.push({data:c,w:s,h:l}),o=c,a=s,i=l}return r}var Li={"2d":{wgsl:"texture_2d<f32>",glsl:"sampler2D",view:"2d",glTarget:"TEXTURE_2D"},array:{wgsl:"texture_2d_array<f32>",glsl:"sampler2DArray",view:"2d-array",glTarget:"TEXTURE_2D_ARRAY"},cube:{wgsl:"texture_cube<f32>",glsl:"samplerCube",view:"cube",glTarget:"TEXTURE_CUBE_MAP"},"3d":{wgsl:"texture_3d<f32>",glsl:"highp sampler3D",view:"3d",glTarget:"TEXTURE_3D"}};var cu=`
struct Uniforms {
  iResolution: vec3f, iTime: f32,
  iMouse: vec4f, iFrame: f32, iWaterPbr: u32,
  iCamPos: vec3f, iTanHalfFovX: f32,
  iCamRight: vec3f, iTanHalfFovY: f32,
  iCamUp: vec3f, iCategoryMask: u32,
  iCamFwd: vec3f, iFilterFlags: u32,
  iViewOffsetY: f32, iViewScaleY: f32, _padU0: f32, _padU1: f32,
};
@group(0) @binding(0) var iSampler : sampler;
@group(0) @binding(1) var iChannel0 : texture_2d<f32>;
@group(0) @binding(2) var iChannelND : texture_2d<f32>;
@group(0) @binding(3) var<uniform> U : Uniforms;
@group(0) @binding(4) var iChannels : texture_2d_array<f32>;   // built-in noise/pattern library
@group(0) @binding(5) var iChannelsSampler : sampler;          // repeat + mipmap
@group(0) @binding(6) var iChannelSampler : sampler;           // repeat + mipmap, for iChannel1..N
@group(0) @binding(7) var iChannelMeta : texture_2d<u32>;      // integer meta: uv*65535, type-or-surface, category|flip<<3|rot<<4

const iNoiseRGBA : i32 = 0;   // uncorrelated per-texel rgba white noise
const iNoiseValue : i32 = 1;  // smooth grey value noise
const iBlueNoise : i32 = 2;   // approximate blue noise (dither)
const iCrosshatch : i32 = 3;  // cross-hatch tonal-art-map (ink where luma < texel)
// Sample a built-in library layer. Call in uniform control flow (top level).
fn iChan(layer: i32, uv: vec2f) -> vec4f { return textureSample(iChannels, iChannelsSampler, uv, layer); }

fn iColor0(uv: vec2f) -> vec4f { return textureSampleLevel(iChannel0, iSampler, uv, 0.0); }
fn iNormal0(uv: vec2f) -> vec3f { return textureSampleLevel(iChannelND, iSampler, uv, 0.0).xyz; }
fn iDepth0(uv: vec2f) -> f32 { return textureSampleLevel(iChannelND, iSampler, uv, 0.0).w; }   // map units
// Per-surface texture UV of the pixel at uv. Sprites/HUD read 0..1 across the
// patch; world walls/floors read 0..1 within a tile (wrapped). Sky reads its
// panorama u/v. Handy for aligning effects to a surface instead of the screen.
// The meta target is integer + point-sampled (textureLoad) \u2014 ids never blend at
// silhouettes. iUV0 decodes uv; the rest expose the packed per-sprite fields.
fn iMeta(uv: vec2f) -> vec4u {
  let maxPx = max(vec2i(U.iResolution.xy) - vec2i(1), vec2i(0));
  return textureLoad(iChannelMeta, clamp(vec2i(uv * U.iResolution.xy), vec2i(0), maxPx), 0);
}
fn iUV0(uv: vec2f) -> vec2f { let m = iMeta(uv); return vec2f(f32(m.x), f32(m.y)) / 65535.0; }
// category 1..7 (see src/spriteid.ts): 1 world, 2 enemy, 3 powerup, 4 effect,
// 5 HUD, 6 HUD number, 7 weapon (0 = sky). Point-sampled, so crisp at edges.
fn iSpriteCategory(uv: vec2f) -> f32 { return f32(iMeta(uv).w & 7u); }
// mobj type (MT_*, e.g. 11 = imp, 1 = former human; 0 = world / HUD / sky).
fn iSpriteType(uv: vec2f) -> f32 { let m = iMeta(uv); if ((m.w & 7u) == 1u) { return 0.0; } return f32(m.z); }
// 1 if the sprite graphic is horizontally mirrored for this facing, else 0.
fn iSpriteFlip(uv: vec2f) -> f32 { return f32((iMeta(uv).w >> 3u) & 1u); }
// which of the 8 view rotations (0..7) is shown for this sprite.
fn iSpriteRotation(uv: vec2f) -> f32 { return f32((iMeta(uv).w >> 4u) & 7u); }

// ---- world surfaces (see src/surfaceid.ts) --------------------------------
// Walls, floors and ceilings share one category, so these say what a surface IS
// and what it DOES \u2014 enough to shade a door, a lift front or a slime pool
// differently from the plain wall next to it. Both return 0 off world geometry
// (sprites, HUD, sky), so they need no separate iSpriteCategory guard.
const kSurfFloor      : f32 = 1.0;
const kSurfCeiling    : f32 = 2.0;
const kSurfWallUpper  : f32 = 3.0;  // above a lower back ceiling \u2014 door faces
const kSurfWallMiddle : f32 = 4.0;  // two-sided middle: grates, fences
const kSurfWallLower  : f32 = 5.0;  // below a higher back floor \u2014 lift/step fronts
const kSurfWallSolid  : f32 = 6.0;  // one-sided wall, floor to ceiling
fn iSurfaceKind(uv: vec2f) -> f32 { let m = iMeta(uv); if ((m.w & 7u) != 1u) { return 0.0; } return f32(m.z & 7u); }
// True on animated liquid flats (NUKAGE*, FWATER*, SWATER*, LAVA*, BLOOD*, SLIME*).
fn iSurfaceIsLiquid(uv: vec2f) -> bool { let m = iMeta(uv); return (m.w & 7u) == 1u && (m.z & 8u) != 0u; }
// True when the Water/Liquid Realtime PBR toggle is enabled in the UI.
fn iWaterPbrEnabled() -> bool { return U.iWaterPbr != 0u; }

// What the surface DOES. A MASK, not an enum \u2014 the exit switch is both, and a
// slime floor in a lift sector is both. Test with iSurfaceHas(uv, kSpcDoor).
const kSpcDoor     : f32 = 1.0;
const kSpcSwitch   : f32 = 2.0;    // wall wearing an SW1/SW2 switch graphic
const kSpcLift     : f32 = 4.0;
const kSpcDamage   : f32 = 8.0;    // nukage / slime / hellslime \u2014 FLOORS only
const kSpcSecret   : f32 = 16.0;   // FLOORS only
const kSpcTeleport : f32 = 32.0;
const kSpcExit     : f32 = 64.0;
const kSpcMover    : f32 = 128.0;  // any other moving floor/ceiling: stairs, crushers
fn iSurfaceFlags(uv: vec2f) -> f32 { let m = iMeta(uv); if ((m.w & 7u) != 1u) { return 0.0; } return f32((m.z >> 8u) & 255u); }
fn iSurfaceHas(uv: vec2f, flag: f32) -> bool { return (u32(iSurfaceFlags(uv)) & u32(flag)) != 0u; }
fn iDepth01(uv: vec2f) -> f32 { return clamp(iDepth0(uv) / 20000.0, 0.0, 1.0); }                 // 0 = eye, 1 = far clip
// World-space position of the surface at uv, reconstructed from linear depth +
// the camera basis. Y is up. Meaningless where there is no geometry (sky) or on
// UI (depth ~0); guard with iDepth0.
fn iWorldPos(uv: vec2f) -> vec3f {
  let d = iDepth0(uv);
  let vpY = (uv.y - U.iViewOffsetY) / max(U.iViewScaleY, 1e-5);
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - vpY * 2.0);
  return U.iCamPos + d * (U.iCamFwd + U.iCamRight * (ndc.x * U.iTanHalfFovX) + U.iCamUp * (ndc.y * U.iTanHalfFovY));
}
fn fmod(x: f32, y: f32) -> f32 { return x - y * floor(x / y); }
fn fmod2(x: vec2f, y: vec2f) -> vec2f { return x - y * floor(x / y); }

struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> VSOut {
  var p = array(vec2f(-1.0,-1.0), vec2f(3.0,-1.0), vec2f(-1.0,3.0));
  var o: VSOut;
  o.pos = vec4f(p[i], 0.0, 1.0);
  o.uv = vec2f(p[i].x*0.5+0.5, 0.5 - p[i].y*0.5);
  return o;
}
`,op=`
fn _pixelCategory(px: vec2i) -> u32 {
  let maxPx = max(vec2i(U.iResolution.xy) - vec2i(1), vec2i(0));
  let m = textureLoad(iChannelMeta, clamp(px, vec2i(0), maxPx), 0);
  let cat = m.w & 7u;
  if (cat == 0u) { return 3u; }
  if (cat == 1u) {
    let kind = m.z & 7u;
    if (kind == 1u && (m.z & 8u) != 0u) { return 2u; }
    if (kind <= 2u) { return 1u; }
    return 0u;
  }
  if (cat == 2u) { return 4u; }
  if (cat == 3u) { return 5u; }
  if (cat == 4u) { return 6u; }
  if (cat == 7u) { return 7u; }
  return 8u;
}
@fragment fn fs(in: VSOut) -> @location(0) vec4f {
  let col = mainImage(in.pos.xy);
  if (U.iCategoryMask != 0xffffffffu) {
    let bit = 1u << _pixelCategory(vec2i(in.pos.xy));
    if ((U.iCategoryMask & bit) == 0u) { discard; }
  }
  return col;
}
`,T7=128,ap=12,ip=cu.split(`
`).length-1;function sp(e,t){let n=GPUShaderStage.FRAGMENT,r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),o=[{binding:0,visibility:n,sampler:{type:"filtering"}},{binding:1,visibility:n,texture:{sampleType:"float"}},{binding:2,visibility:n,texture:{sampleType:"float"}},{binding:3,visibility:n,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:4,visibility:n,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:n,sampler:{type:"filtering"}},{binding:6,visibility:n,sampler:{type:"filtering"}},{binding:7,visibility:n,texture:{sampleType:"uint"}}],a=e.createSampler({magFilter:"linear",minFilter:"linear"}),i=e.createBuffer({size:ap*r,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new ArrayBuffer(ap*r),l=new Float32Array(s),c=new Uint32Array(s),u=Math.log2(1024)+1,d=e.createTexture({size:[1024,1024,tp],format:"rgba8unorm",mipLevelCount:u,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});np().forEach((R,V)=>{rp(R,1024).forEach((j,Pe)=>{let de=1024>>Pe;e.queue.writeTexture({texture:d,mipLevel:Pe,origin:{x:0,y:0,z:V}},j,{bytesPerRow:de*4,rowsPerImage:de},{width:de,height:de,depthOrArrayLayers:1})})});let p=d.createView({dimension:"2d-array"}),m=e.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),v=R=>{let V=R==="cube"?6:1,j=e.createTexture({size:[1,1,V],dimension:R==="3d"?"3d":"2d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let Pe=0;Pe<V;Pe++)e.queue.writeTexture({texture:j,origin:{x:0,y:0,z:Pe}},new Uint8Array([0,0,0,255]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1,depthOrArrayLayers:1});return j.createView({dimension:Li[R].view})},_={"2d":v("2d"),array:v("array"),cube:v("cube"),"3d":v("3d")},h=R=>{let V=R.spec.kind,{width:j,height:Pe,images:de}=R,Ce=V==="2d"?1:de.length,qe=V==="3d"?1:V==="2d"&&R.spec.explicitMips?de.length:Math.floor(Math.log2(Math.max(j,Pe)))+1,Te=e.createTexture({size:[j,Pe,Ce],dimension:V==="3d"?"3d":"2d",format:"rgba8unorm",mipLevelCount:qe,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),H=(U,le,Le,Re,Fe)=>e.queue.writeTexture({texture:Te,mipLevel:Re,origin:{x:0,y:0,z:Fe}},U,{bytesPerRow:le*4,rowsPerImage:Le},{width:le,height:Le,depthOrArrayLayers:1});return V==="2d"&&R.spec.explicitMips?de.forEach((U,le)=>H(U,Math.max(1,j>>le),Math.max(1,Pe>>le),le,0)):V==="2d"?lu(de[0],j,Pe).forEach((U,le)=>H(U.data,U.w,U.h,le,0)):V==="3d"?de.forEach((U,le)=>H(U,j,Pe,0,le)):de.forEach((U,le)=>lu(U,j,Pe).forEach((Le,Re)=>H(Le.data,Le.w,Le.h,Re,le))),Te.createView({dimension:Li[V].view})},f=R=>R.map((V,j)=>`@group(0) @binding(${8+j}) var iChannel${V.index}: ${Li[V.kind].wgsl};`).join(`
`),S=R=>e.createBindGroupLayout({entries:[...o,...R.map((V,j)=>({binding:8+j,visibility:n,texture:{sampleType:"float",viewDimension:Li[V.kind].view}}))]}),g=(R,V,j,Pe)=>{let de=e.createShaderModule({label:Pe,code:cu+(V.length?f(V)+`
`:"")+R+op});return e.createRenderPipeline({label:Pe,layout:e.createPipelineLayout({bindGroupLayouts:[j]}),vertex:{module:de,entryPoint:"vs"},fragment:{module:de,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}})},b=R=>{let V=R===Aa?H3:Ca.find(qe=>qe.name===R)??Ca[0],{specs:j,errors:Pe}=iu(V.wgsl),de=S(j),Ce={pipeline:g(V.wgsl,j,de,`pp-${V.name}`),layout:de,channels:[],headerLines:ip,parseErrs:Pe,sceneBind:null,scratchBind:null};return Ce.channels=j.map(qe=>{let Te={spec:qe,view:null,load:Promise.resolve()};return Te.load=su(qe).then(H=>{Te.view=h(H),Ce.sceneBind=null,Ce.scratchBind=null}).catch(H=>{Te.error=H.message,console.warn(H.message)}),Te}),Ce},P=Ca.map(R=>({name:R.name,scope:R.scope,defaultOnOverlay:R.defaultOnOverlay,author:R.author,authorUrl:R.authorUrl,src:R.src,license:R.license,licenseUrl:R.licenseUrl,hidden:R.hidden})),N=null,E=null,M=null,w=null,C=null,L=0,W=0,Q=new Map,he=R=>{if(R===Dn&&I)return I;let V=Q.get(R);return V||(V=b(R),Q.set(R,V)),V};he(Ze);let ne=Mo(),K=Ze,k="surface",I=null,A=null,Y=Ac,ge=!0,be=null,Ee=new Set,Z=0,te=0,Se=new Float32Array([0,0,0,0]),D=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),ie=R=>{let V=j=>{R==="all"&&(j.sceneBind=null),j.scratchBind=null};for(let j of Q.values())V(j);I&&V(I)},ue=(R,V)=>e.createBindGroup({layout:R.layout,entries:[{binding:0,resource:a},{binding:1,resource:V},{binding:2,resource:E},{binding:3,resource:{buffer:i,offset:0,size:T7}},{binding:4,resource:p},{binding:5,resource:m},{binding:6,resource:m},{binding:7,resource:M},...R.channels.map((j,Pe)=>({binding:8+Pe,resource:j.view??_[j.spec.kind]}))]}),ke=(R,V)=>!N||!E||!M?null:V==="scratch"?C?(R.scratchBind||(R.scratchBind=ue(R,C)),R.scratchBind):null:(R.sceneBind||(R.sceneBind=ue(R,N)),R.sceneBind),Ie=(R,V)=>{w&&L===R&&W===V||(w?.destroy(),w=e.createTexture({size:[R,V],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),C=w.createView(),L=R,W=V,ie("scratch"))},Ke=()=>{be=null;for(let R of Mc(ne,A,Y))he(R.effect)},Me=()=>(be||(be=Mc(ne,A,Y&&ge)),be);return{effects:P,language:"wgsl",current:()=>A?Dn:Pa(ne,K),setEffect(R){let V=P.find(j=>j.name===R);V&&(A=null,ne=vc(R,P),K=R,k=Ai(V)?"screen":"surface",Ke())},getFilterConfig:()=>Pi(ne),setFilterConfig(R){A=null,ne=gc(R,P),K=Pa(ne,K),k=ne.screen===K&&K!==Ze?"screen":"surface",Ke()},setScreenEffect(R){A=null,ne=k3(ne,R,P),k="screen",K=R===Ze?Pa(ne):ne.screen,Ke()},setObjectEffect(R,V){A=null,ne=N3(ne,R,V,P),k="surface",K=V===Ze?Pa(ne):ne.objects[R],Ke()},setAllObjectEffects(R){A=null,ne=bc(ne,R,P),k="surface",K=R===Ze?Pa(ne):R,Ke()},resetFilters(){A=null,ne=Mo(),K=Ze,k="surface",Ke()},isWaterPbrEnabled:()=>Y,setWaterPbrEnabled(R){let V=!!R,j=V!==Y;if(Y=V,Ke(),j)for(let Pe of Ee)Pe(Y)},onWaterPbrChange(R){return Ee.add(R),()=>{Ee.delete(R)}},setLiquidVisible(R){let V=!!R;V!==ge&&(ge=V,be=null)},setMouse(R,V,j){Se[0]=R,Se[1]=V,Se[2]=j?1:0},setCamera(R,V,j,Pe,de,Ce,qe=0,Te=1){D[0]=R[0],D[1]=R[1],D[2]=R[2],D[3]=V[0],D[4]=V[1],D[5]=V[2],D[6]=j[0],D[7]=j[1],D[8]=j[2],D[9]=Pe[0],D[10]=Pe[1],D[11]=Pe[2],D[12]=de,D[13]=Ce,D[14]=qe,D[15]=Te},sourceOf:R=>(Ca.find(V=>V.name===R)?.wgsl??Ca[0].wgsl).trim(),async setCustomSource(R){let{specs:V,errors:j}=iu(R),Pe=ip+(V.length?f(V).split(`
`).length:0),de=S(V);e.pushErrorScope("validation");let Ce=e.createShaderModule({code:cu+(V.length?f(V)+`
`:"")+R+op}),qe=e.createRenderPipeline({layout:e.createPipelineLayout({bindGroupLayouts:[de]}),vertex:{module:Ce,entryPoint:"vs"},fragment:{module:Ce,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),Te=await e.popErrorScope(),H=(await Ce.getCompilationInfo()).messages.filter(le=>le.type==="error").map(le=>({line:Math.max(1,le.lineNum-Pe),col:Math.max(1,le.linePos),message:le.message}));if(H.length)return H;if(Te)return[{line:1,col:1,message:Te.message}];let U={pipeline:qe,layout:de,channels:[],headerLines:Pe,parseErrs:j,sceneBind:null,scratchBind:null};return U.channels=V.map(le=>{let Le={spec:le,view:null,load:Promise.resolve()};return Le.load=su(le).then(Re=>{Le.view=h(Re),U.sceneBind=null,U.scratchBind=null}).catch(Re=>{Le.error=Re.message,console.warn(Re.message)}),Le}),I=U,A||(k==="screen"&&ne.screen!==Ze?A={kind:"screen"}:k==="surface"&&K!==Ze&&K!==Dn&&Object.values(ne.objects).includes(K)?A={kind:"surface",replaceEffect:K}:A={kind:"all"}),Ke(),await Promise.all(U.channels.map(le=>le.load)),[...j.map(le=>({line:le.line,col:1,message:le.message,kind:"resource"})),...U.channels.filter(le=>le.error).map(le=>({line:le.spec.line,col:1,message:le.error,kind:"resource"}))]},setInputs(R,V,j){N=R,E=V,M=j,ie("all")},render(R,V,j,Pe,de){Z+=de/1e3,te+=1;let Ce=Me();Ce.some(H=>H.target==="scratch"||H.source==="scratch")&&Ie(j,Pe);let qe=r>>2;for(let H=0;H<Ce.length;H++){let U=H*qe;l[U+0]=j,l[U+1]=Pe,l[U+2]=1,l[U+3]=Z,l[U+4]=Se[0],l[U+5]=Se[1],l[U+6]=Se[2],l[U+7]=0,l[U+8]=te,c[U+9]=Ce[H].waterPbrUniform,l[U+12]=D[0],l[U+13]=D[1],l[U+14]=D[2],l[U+15]=D[12],l[U+16]=D[3],l[U+17]=D[4],l[U+18]=D[5],l[U+19]=D[13],l[U+20]=D[6],l[U+21]=D[7],l[U+22]=D[8],c[U+23]=Ce[H].categoryMask>>>0,l[U+24]=D[9],l[U+25]=D[10],l[U+26]=D[11],c[U+27]=Ce[H].flags>>>0,l[U+28]=D[14],l[U+29]=D[15],l[U+30]=0,l[U+31]=0}e.queue.writeBuffer(i,0,s,0,Ce.length*r);let Te=0;for(;Te<Ce.length;){let H=Ce[Te].target,U=H==="scratch"?C:V,le=R.beginRenderPass({colorAttachments:[{view:U,clearValue:{r:0,g:0,b:0,a:1},loadOp:Ce[Te].loadOp,storeOp:"store"}]});for(;Te<Ce.length&&Ce[Te].target===H;){let Le=he(Ce[Te].effect),Re=ke(Le,Ce[Te].source);Re&&(le.setPipeline(Le.pipeline),le.setBindGroup(0,Re,[Te*r]),le.draw(3)),Te++}le.end()}}}}function uu(e,t,n){e.textContent=t?n:"",e.href=t??"",e.style.display=t?"":"none"}function ki(e,t,n={}){e.replaceChildren();for(let r of t){let o=document.createElement("option");o.value=r.name,o.textContent=r.name,e.appendChild(o)}if(n.includeMixedOption){let r=document.createElement("option");r.value=Dn,r.textContent="custom (mixed)",r.hidden=!0,r.disabled=!0,e.appendChild(r)}}function w7(e,t,n){e.replaceChildren();let r=document.createElement("div");r.className="fx-panel-header";let o=document.createElement("span");o.className="fx-panel-title",o.textContent="Graphical Filters";let a=document.createElement("div");a.className="fx-panel-actions";let i=document.createElement("button");i.type="button",i.id="fx-reset-btn",i.className="fx-btn fx-btn-reset",i.textContent="reset all";let s=document.createElement("button");s.type="button",s.id="fx-close-btn",s.className="fx-btn fx-btn-close",s.textContent="\xD7",s.setAttribute("aria-label","Close filter panel"),a.append(i,s),r.append(o,a),e.appendChild(r);let l=document.createElement("section");l.className="fx-section",l.dataset.fxSection="screen";let c=document.createElement("div");c.className="fx-section-header";let u=document.createElement("span");u.className="fx-section-title",u.textContent="Screen Effect";let d=document.createElement("span");d.className="fx-section-hint",d.textContent="whole viewport",c.append(u,d);let p=document.createElement("div");p.className="fx-row",p.dataset.fxTarget="screen";let m=document.createElement("label");m.className="fx-label",m.htmlFor="fx-select-screen",m.textContent="Display";let v=document.createElement("div");v.className="fx-controls";let _=document.createElement("select");_.id="fx-select-screen",_.className="fx-select",ki(_,t),v.appendChild(_),p.append(m,v),l.append(c,p),e.appendChild(l);let h=document.createElement("section");h.className="fx-section",h.dataset.fxSection="objects";let f=document.createElement("div");f.className="fx-section-header";let S=document.createElement("span");S.className="fx-section-title",S.textContent="Per-Object / Surface Effects";let g=document.createElement("span");g.className="fx-section-hint",g.textContent="by draw category",f.append(S,g);let b=document.createElement("div");b.className="fx-row fx-row-preset",b.dataset.fxTarget="all";let P=document.createElement("label");P.className="fx-label",P.htmlFor="fx-select-all",P.textContent="All Surfaces";let N=document.createElement("div");N.className="fx-controls";let E=document.createElement("select");E.id="fx-select-all",E.className="fx-select",ki(E,n,{includeMixedOption:!0}),N.appendChild(E),b.append(P,N),h.append(f,b);let M=new Map,w=new Map,C;for(let L of w3){let W=document.createElement("div");W.className="fx-group",W.dataset.fxGroup=L.id;let Q=document.createElement("div");Q.className="fx-group-label",Q.textContent=L.label,W.appendChild(Q);for(let he of pn){if(he.group!==L.id)continue;let ne=document.createElement("div");ne.className="fx-row",ne.dataset.fxCategory=he.id;let K=document.createElement("label");K.className="fx-label",K.htmlFor=`fx-cat-${he.id}`,K.textContent=he.label;let k=document.createElement("div");k.className="fx-controls";let I=document.createElement("select");if(I.id=`fx-cat-${he.id}`,I.className="fx-select",I.dataset.fxCategory=he.id,ki(I,n),k.appendChild(I),ne.append(K,k),W.appendChild(ne),M.set(he.id,I),w.set(he.id,ne),he.id==="liquids"){let A=document.createElement("div");A.className="fx-row-extras",A.dataset.fxCategoryExtras="liquids";let Y=document.createElement("label");Y.className="fx-toggle",C=document.createElement("input"),C.type="checkbox",C.id="fx-water-pbr";let ge=document.createElement("span");ge.textContent="Realtime PBR",Y.append(C,ge);let be=document.createElement("span");be.textContent="off = classic flat",A.append(Y,be),W.appendChild(A)}}h.appendChild(W)}return e.appendChild(h),{root:e,resetBtn:i,closeBtn:s,screenSelect:_,screenRow:p,allSelect:E,allRow:b,catSelects:M,catRows:w,waterPbrCheckbox:C}}function lp(e,t){let n=document.querySelector("#pp-screen"),r=document.querySelector("#pp"),o=document.querySelector("#filters-btn"),a=document.querySelector("#filters-badge"),i=document.querySelector("#filter-panel"),s=document.querySelector("#src"),l=document.querySelector("#author"),c=document.querySelector("#license"),u=new Map;for(let C of t.effects)u.set(C.name,C);let d=L3(t.effects),p=C3(t.effects);n&&ki(n,d),ki(r,p,{includeMixedOption:!0});let m=i?w7(i,d,p):null,v=()=>!!(m&&typeof m.root.closest=="function"&&m.root.closest(".mcfg-sheet")),_=()=>{v()||e.focus()};function h(C){let L=u.get(C);uu(s,L?.src,"src"),uu(l,L?.authorUrl??(L?.author?"#":void 0),L?.author??""),uu(c,L?.licenseUrl??(L?.license?"#":void 0),L?.license??"")}function f(C,L){if(C){if(!Array.from(C.options).some(W=>W.value===L)){let W=document.createElement("option");W.value=L,W.textContent=L,W.hidden=!0,C.appendChild(W)}C.value=L}}function S(C,L){let W=I3(new URLSearchParams(location.search),C,t.effects);F3(W,L);let Q=W.toString();history.replaceState(null,"",location.pathname+(Q?`?${Q}`:"")+location.hash)}function g(C={}){let L=t.getFilterConfig(),W=t.isWaterPbrEnabled(),Q=xc(L,t.effects),ne=_c(L)+(W&&L.objects.liquids===Ze?1:0),K=R3(L)||W;if(f(n,L.screen),f(r,Q),m){f(m.screenSelect,L.screen),m.screenRow.classList.toggle("is-active",L.screen!==Ze),f(m.allSelect,Q),m.allRow.classList.toggle("is-active",Q!==Ze);for(let k of pn){let I=L.objects[k.id];f(m.catSelects.get(k.id)??null,I);let A=I!==Ze||k.id==="liquids"&&W;m.catRows.get(k.id)?.classList.toggle("is-active",A)}m.waterPbrCheckbox.checked=W,m.resetBtn.disabled=!K}o&&o.classList.toggle("has-active",ne>0),a&&(ne>0?(a.textContent=String(ne),a.hidden=!1):(a.textContent="0",a.hidden=!0)),h(t.current()),C.persistFilters&&O3(L),C.persistWaterPbr&&Ys(W),C.updateUrl&&S(L,W),C.notifyEditor&&window.dispatchEvent(new CustomEvent("pp-filter-change",{detail:{effect:t.current()}})),window.dispatchEvent(new CustomEvent("pp-ui-sync",{detail:{badgeCount:ne,anyActive:K,effect:t.current()}}))}t.setFilterConfig(D3(location.search,t.effects)),t.setWaterPbrEnabled(U3(location.search)),g(),t.onWaterPbrChange?.(()=>{g({updateUrl:!0})}),n?.addEventListener("change",()=>{t.setScreenEffect(n.value),g({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),r.addEventListener("change",()=>{r.value!==Dn&&(t.setAllObjectEffects(r.value),g({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});function b(C){!m||!o||(m.root.hidden=!C,o.setAttribute("aria-expanded",C?"true":"false"),o.classList.toggle("is-open",C))}if(o?.addEventListener("click",()=>{m&&b(m.root.hidden)}),m){m.closeBtn.addEventListener("click",()=>{b(!1),e.focus()}),m.resetBtn.addEventListener("click",()=>{t.resetFilters(),t.setWaterPbrEnabled(!1),g({persistFilters:!0,persistWaterPbr:!0,updateUrl:!0,notifyEditor:!0}),_()}),m.screenSelect.addEventListener("change",()=>{t.setScreenEffect(m.screenSelect.value),g({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),_()}),m.allSelect.addEventListener("change",()=>{m.allSelect.value!==Dn&&(t.setAllObjectEffects(m.allSelect.value),g({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),_())});for(let C of pn){let L=m.catSelects.get(C.id);L.addEventListener("change",()=>{t.setObjectEffect(C.id,L.value),g({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),_()})}m.waterPbrCheckbox.addEventListener("change",()=>{t.setWaterPbrEnabled(m.waterPbrCheckbox.checked),g({persistWaterPbr:!0,updateUrl:!0})}),m.root.addEventListener("keydown",C=>{if(v()){C.code!=="Escape"&&C.stopPropagation();return}C.code==="Escape"&&(b(!1),e.focus()),C.stopPropagation()}),e.addEventListener("mousedown",()=>{!m.root.hidden&&!v()&&b(!1)})}document.querySelector("#toolbar")?.addEventListener("keydown",C=>{let L=C.target;L&&(L.tagName==="SELECT"||L.tagName==="BUTTON"||L.tagName==="INPUT")&&C.stopPropagation()}),e.style.touchAction="none";let N=()=>Math.min(window.devicePixelRatio,2),E=!1,M=C=>{let L=e.getBoundingClientRect();t.setMouse((C.clientX-L.left)*N(),(C.clientY-L.top)*N(),E)},w=C=>{E=!1,M(C)};e.addEventListener("pointermove",M),e.addEventListener("pointerdown",C=>{E=!0;try{e.setPointerCapture(C.pointerId)}catch{}M(C)}),e.addEventListener("pointerup",w),e.addEventListener("pointercancel",w)}var M7="https://esm.sh/codemirror@6.0.1",E7="https://esm.sh/@codemirror/lint@6";async function L7(e){let t=new CompressionStream("deflate"),n=t.writable.getWriter();n.write(new TextEncoder().encode(e)),n.close();let r=new Uint8Array(await new Response(t.readable).arrayBuffer()),o="";for(let a of r)o+=String.fromCharCode(a);return btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}async function C7(e){let t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),n=new Uint8Array(t.length);for(let a=0;a<t.length;a++)n[a]=t.charCodeAt(a);let r=new DecompressionStream("deflate"),o=r.writable.getWriter();return o.write(n),o.close(),new Response(r.readable).text()}async function k7(e,t,n){try{let r=await import(M7),o=null;try{o=await import(E7)}catch(d){console.warn("CodeMirror lint addon unavailable",d)}let{EditorView:a,basicSetup:i}=r,s,l=a.updateListener.of(d=>{d.docChanged&&n(s.state.doc.toString())}),c=a.theme({"&":{height:"100%",fontSize:"12px",color:"#e6e6e6",backgroundColor:"#1e1e1e"},".cm-content":{caretColor:"#fff"},".cm-cursor":{borderLeftColor:"#fff"},".cm-scroller":{overflow:"auto",fontFamily:"monospace",lineHeight:"1.5"},".cm-gutters":{backgroundColor:"#181818",color:"#7a7a7a",border:"none"},".cm-activeLine":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-activeLineGutter":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-tooltip":{maxWidth:"90%",whiteSpace:"pre-wrap",wordBreak:"break-word"}},{dark:!0}),u=[i,c,l];try{s=new a({doc:t,extensions:o?[...u,o.lintGutter()]:u,parent:e})}catch(d){console.warn("lint extension incompatible; editor without inline markers",d),o=null,e.replaceChildren(),s=new a({doc:t,extensions:u,parent:e})}return{getText:()=>s.state.doc.toString(),setText:d=>s.dispatch({changes:{from:0,to:s.state.doc.length,insert:d}}),setErrors:d=>{if(o)try{let p=d.map(m=>{let v=Math.min(Math.max(1,m.line),s.state.doc.lines),_=s.state.doc.line(v);return{from:Math.min(_.from+Math.max(0,m.col-1),_.to),to:_.to,severity:"error",message:m.message}});s.dispatch(o.setDiagnostics(s.state,p))}catch(p){console.warn("lint dispatch failed",p)}}}}catch(r){console.warn("CodeMirror failed to load; using a plain textarea",r);let o=document.createElement("textarea");return o.spellcheck=!1,o.value=t,o.style.cssText="width:100%;height:100%;box-sizing:border-box;resize:none;border:0;outline:0;background:#1e1e1e;color:#e6e6e6;font:12px/1.5 monospace;padding:8px",o.addEventListener("input",()=>n(o.value)),o.addEventListener("keydown",a=>{if(a.key!=="Tab")return;a.preventDefault();let i=o.selectionStart,s=o.selectionEnd;o.value=o.value.slice(0,i)+"  "+o.value.slice(s),o.selectionStart=o.selectionEnd=i+2,n(o.value)}),e.appendChild(o),{getText:()=>o.value,setText:a=>{o.value=a},setErrors:()=>{}}}}function cp(e,t){let n=document.querySelector("#editbtn"),r=document.querySelector("#editor-host"),o=document.querySelector("#savebtn"),a=document.querySelector("#editor-status"),i=document.querySelector("#editor-errors"),s=document.querySelector("#splitter"),l=document.querySelector("#stage"),c=document.querySelector("#pp");if(!n||!r||!o||!a||!i||!s||!l||!c)return;let u=document.querySelector("#pausebtn");u?.addEventListener("click",()=>{let w=window.__game;if(!w)return;let C=w.togglePause();u.textContent=C?"resume":"pause",u.classList.toggle("paused",C)});let d=null,p=!1,m=0,v=w=>{d?.setErrors(w),w.length?(a.textContent=`${w.length} error${w.length>1?"s":""}`,a.style.color="#f66",i.textContent=w.map(C=>`line ${C.line}: ${C.message}`).join(`

`),i.hidden=!1):(a.textContent="compiled \u2713",a.style.color="#8c8",i.textContent="",i.hidden=!0)},_=async w=>v(await t.setCustomSource(w)),h=w=>{p||(clearTimeout(m),m=window.setTimeout(()=>void _(w),300))},f=w=>{d&&(p=!0,d.setText(w),p=!1)},S=!1,g=()=>{S||(S=!0,requestAnimationFrame(()=>{S=!1,dispatchEvent(new Event("resize"))}))},b=async w=>{document.body.classList.add("editing"),n.textContent="close editor",e.style.flexBasis=Math.round(l.clientWidth*2/3)+"px";let C=w??t.sourceOf(t.current());d?f(C):d=await k7(r,C,h),g(),w!==void 0?await _(w):(a.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,a.style.color="#ccc",i.hidden=!0)},P=()=>{document.body.classList.remove("editing"),n.textContent="edit",e.style.flexBasis="",g()};n.addEventListener("click",()=>{document.body.classList.contains("editing")?P():b()});let N=!1;s.addEventListener("pointerdown",w=>{N=!0,s.setPointerCapture(w.pointerId),w.preventDefault()}),s.addEventListener("pointermove",w=>{if(!N)return;let C=l.getBoundingClientRect(),L=Math.max(220,Math.min(C.width-220,w.clientX-C.left));e.style.flexBasis=L+"px",g()});let E=w=>{if(N){N=!1;try{s.releasePointerCapture(w.pointerId)}catch{}g()}};s.addEventListener("pointerup",E),s.addEventListener("pointercancel",E),window.addEventListener("pp-filter-change",()=>{document.body.classList.contains("editing")&&(f(t.sourceOf(t.current())),v([]),a.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,a.style.color="#ccc")}),o.addEventListener("click",async()=>{if(!d)return;let w="post="+await L7(d.getText()),C=new URLSearchParams(location.search);C.delete("pp"),C.delete("screen"),C.delete("obj");let L=C.toString();history.replaceState(null,"",location.pathname+(L?`?${L}`:"")+"#"+w);try{await navigator.clipboard.writeText(location.href),a.textContent="URL copied to clipboard",a.style.color="#8c8"}catch{a.textContent="URL is in the address bar (clipboard blocked)",a.style.color="#8c8"}});let M=/(?:^|[#&])post=([^&]+)/.exec(location.hash);M&&C7(M[1]).then(w=>b(w)).catch(w=>console.warn("bad #post= payload",w))}function up(e){return!navigator.gpu||/webgpu|adapter|requestdevice|gpuadapter/i.test(String(e))}function N7(e,t=typeof location<"u"?location.search:"",n=typeof location<"u"?location.hash:""){let r=t&&t!=="?"?t.startsWith("?")?t:`?${t}`:"",o=n&&n!=="#"?n.startsWith("#")?n:`#${n}`:"";return`${e}${r}${o}`}function R7(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}function fp(e){let t=N7(e),r=R7()?"This browser doesn\u2019t support WebGPU yet, but WebGL2 is ready to run the full game.":"Looks like your browser or device doesn\u2019t support WebGPU yet.",o=document.createElement("div");o.id="webgpu-fallback",o.style.cssText="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;height:100dvh;box-sizing:border-box;background:#111;color:#ddd;font:16px/1.5 system-ui,-apple-system,sans-serif;text-align:center;padding:max(1.5rem,env(safe-area-inset-top)) max(1.5rem,env(safe-area-inset-right)) max(1.5rem,env(safe-area-inset-bottom)) max(1.5rem,env(safe-area-inset-left));";let a=document.createElement("div");a.style.cssText="max-width:30rem;width:100%";let i=document.createElement("h1");i.style.cssText="font-size:1.4rem;margin:0 0 .75rem;color:#fff",i.textContent="WebGPU isn't available";let s=document.createElement("p");s.style.cssText="margin:0 0 1.4rem;color:#ccc",s.textContent=r;let l=document.createElement("p");l.style.cssText="margin:0";let c=document.createElement("a");c.href=t,c.style.cssText="display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:.75rem 1.35rem;border-radius:8px;background:#2b63eb;color:#fff;text-decoration:none;font-weight:600;font-size:1rem;box-sizing:border-box;",c.textContent="Play the WebGL2 version \u2192",l.appendChild(c),a.append(i,s,l),o.appendChild(a),document.body.replaceChildren(o)}var dp="./doom1.wad";async function I7(){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let e=document.querySelector("#screen"),t=await fetch(dp);if(!t.ok)throw new Error(`${dp}: ${t.status}`);let n=new Fi(await t.arrayBuffer()),r=await x5(e,n,{postProcessFactory:sp});lp(e,r.postProcess),cp(e,r.postProcess),await i5(e,n,r)}I7().catch(e=>{if(up(e)){fp("./index-postprocess-webgl2.html");return}document.body.innerHTML=`<pre style="color:#f44;padding:1rem;white-space:pre-wrap">${e}

${e.stack??""}</pre>`,console.error(e)});
