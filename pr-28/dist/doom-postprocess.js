var Ri=class{lumps=[];bytes;index=new Map;constructor(t){this.bytes=new Uint8Array(t);let n=new DataView(t),r=String.fromCharCode(...this.bytes.subarray(0,4));if(r!=="IWAD"&&r!=="PWAD")throw new Error(`not a WAD (magic "${r}")`);let o=n.getInt32(4,!0),a=n.getInt32(8,!0);for(let i=0;i<o;i++){let s=a+i*16,l="";for(let c=0;c<8;c++){let u=this.bytes[s+8+c];if(u===0)break;l+=String.fromCharCode(u)}l=l.toUpperCase(),this.lumps.push({name:l,pos:n.getInt32(s,!0),size:n.getInt32(s+4,!0)}),this.index.set(l,i)}}checkNumForName(t){let n=this.index.get(t.toUpperCase());return n===void 0?-1:n}getNumForName(t){let n=this.checkNumForName(t);if(n<0)throw new Error(`W_GetNumForName: ${t} not found`);return n}lumpNum(t){let n=this.lumps[t];if(!n)throw new Error(`W_CacheLumpNum: ${t} out of range`);return this.bytes.subarray(n.pos,n.pos+n.size)}lump(t){return this.lumpNum(this.getNumForName(t))}};function lu(e){return e.checkNumForName("MAP01")>=0?"commercial":e.checkNumForName("E2M1")>=0?"registered":"shareware"}function Fo(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getInt16(0,!0),r=t.getInt16(2,!0),o=t.getInt16(4,!0),a=t.getInt16(6,!0);if(n<=0||r<=0||n>4096||r>4096)throw new Error(`bad patch dimensions ${n}x${r}`);let i=new Uint8Array(n*r*2);for(let s=0;s<n;s++){let l=t.getUint32(8+s*4,!0);if(l>=e.length)throw new Error(`patch column ${s} offset out of range`);for(;;){let c=e[l++];if(c===255)break;let u=e[l++];l++;for(let f=0;f<u;f++){let p=c+f;if(p>=0&&p<r){let m=(p*n+s)*2;i[m+0]=e[l+f],i[m+1]=255}}l+=u,l++}}return{width:n,height:r,data:i,leftOffset:o,topOffset:a}}function cu(e){let n=new Uint8Array(8192),r=Math.min(4096,e.length);for(let o=0;o<r;o++)n[o*2+0]=e[o],n[o*2+1]=255;return{width:64,height:64,data:n,leftOffset:0,topOffset:0}}function hl(e,t){let n="";for(let r=0;r<8;r++){let o=e[t+r];if(o===0)break;n+=String.fromCharCode(o)}return n.toUpperCase()}function ip(e){let t=e.lump("PNAMES"),r=new DataView(t.buffer,t.byteOffset,t.byteLength).getInt32(0,!0),o=[];for(let a=0;a<r;a++)o.push(hl(t,4+a*8));return o}function uu(e,t,n,r){if(e.checkNumForName(t)<0)return;let o=e.lump(t),a=new DataView(o.buffer,o.byteOffset,o.byteLength),i=a.getInt32(0,!0);for(let s=0;s<i;s++){let l=a.getInt32(4+s*4,!0),c=hl(o,l),u=a.getInt16(l+12,!0),f=a.getInt16(l+14,!0),p=a.getInt16(l+20,!0);if(u<=0||f<=0)continue;let m=new Uint8Array(u*f*2);for(let v=0;v<p;v++){let h=l+22+v*10,d=a.getInt16(h,!0),S=a.getInt16(h+2,!0),x=a.getInt16(h+4,!0),g=n[x];if(g===void 0)continue;let A=e.checkNumForName(g);if(A<0)continue;let D;try{D=Fo(e.lumpNum(A))}catch{continue}for(let E=0;E<D.height;E++){let T=S+E;if(!(T<0||T>=f))for(let P=0;P<D.width;P++){let O=d+P;if(O<0||O>=u)continue;let F=(E*D.width+P)*2;if(D.data[F+1]===0)continue;let q=(T*u+O)*2;m[q+0]=D.data[F+0],m[q+1]=255}}}let b=!1;for(let v=1;v<m.length;v+=2)if(m[v]===0){b=!0;break}r.set(c,{name:c,width:u,height:f,data:m,masked:b,leftOffset:0,topOffset:0,category:"walls"})}}function fu(e){let t=ip(e),n=new Map;return uu(e,"TEXTURE1",t,n),uu(e,"TEXTURE2",t,n),n}function mu(e){let t=new Map;for(let n of["TEXTURE1","TEXTURE2"]){if(e.checkNumForName(n)<0)continue;let r=e.lump(n),o=new DataView(r.buffer,r.byteOffset,r.byteLength),a=o.getInt32(0,!0);for(let i=0;i<a;i++){let s=o.getInt32(4+i*4,!0),l=hl(r,s),c=o.getInt16(s+14,!0);c>0&&t.set(l,c)}}return t}function du(e,t){let n=1,r=1;for(let c of t)n=Math.max(n,c.width),r=Math.max(r,c.height);let o=e.limits.maxTextureArrayLayers;if(t.length>o)throw new Error(`${t.length} textures exceeds maxTextureArrayLayers (${o})`);let a=e.createTexture({label:"doom-textures",size:[n,r,t.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),i=new Map,s=new Float32Array(t.length*4);for(let c=0;c<t.length;c++){let u=t[c];i.set(u.name,c),s[c*4+0]=u.width,s[c*4+1]=u.height,s[c*4+2]=u.leftOffset,s[c*4+3]=u.topOffset,e.queue.writeTexture({texture:a,origin:[0,0,c]},u.data,{bytesPerRow:u.width*2,rowsPerImage:u.height},[u.width,u.height,1])}let l=e.createBuffer({label:"texture-sizes",size:Math.max(16,s.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(l,0,s),{texture:a,sizes:l,layerOf:i,layerCount:t.length}}function Sl(e,t,n,r,o){if(e.length===0)return e;let a=s=>(s.x-t)*o-(s.y-n)*r,i=[];for(let s=0;s<e.length;s++){let l=e[s],c=e[(s+1)%e.length],u=a(l),f=a(c);if(u>=0&&i.push(l),u<0&&f>0||u>0&&f<0){let p=u/(u-f);i.push({x:l.x+p*(c.x-l.x),y:l.y+p*(c.y-l.y)})}}return i}function gl(e,t=.01){let n=[];for(let r of e){let o=n[n.length-1];o&&Math.abs(r.x-o.x)<t&&Math.abs(r.y-o.y)<t||n.push(r)}for(;n.length>1;){let r=n[0],o=n[n.length-1];if(Math.abs(r.x-o.x)<t&&Math.abs(r.y-o.y)<t)n.pop();else break}return n}function sp(e){let r=new Map,o=[],a=[];for(let i of e)if(i)for(let s=0;s<i.length;s++)o.push({poly:i,i:s});for(let i of o){let s=i.poly[i.i],l=Math.floor(s.x/2),c=Math.floor(s.y/2),u=null;for(let f=-1;f<=1&&!u;f++)for(let p=-1;p<=1&&!u;p++){let m=r.get(`${l+f},${c+p}`);if(m){for(let b of m)if((b.x-s.x)**2+(b.y-s.y)**2<1.44){u=b;break}}}if(!u){u={x:s.x,y:s.y,sx:0,sy:0,n:0};let f=`${l},${c}`,p=r.get(f);p||r.set(f,p=[]),p.push(u)}u.sx+=s.x,u.sy+=s.y,u.n++,a.push(u)}for(let i=0;i<o.length;i++){let s=a[i];o[i].poly[o[i].i].x=s.sx/s.n,o[i].poly[o[i].i].y=s.sy/s.n}for(let i=0;i<e.length;i++)e[i]&&(e[i]=gl(e[i]))}function lp(e){let o=new Map,a=new Set;for(let i of e)if(i)for(let s of i){let l=`${Math.round(s.x*4)},${Math.round(s.y*4)}`;if(a.has(l))continue;a.add(l);let c=`${Math.floor(s.x/8)},${Math.floor(s.y/8)}`,u=o.get(c);u||o.set(c,u=[]),u.push(s)}for(let i=0;i<e.length;i++){let s=e[i];if(!s||s.length<3)continue;let l=0;for(let p=0;p<s.length;p++){let m=s[p],b=s[(p+1)%s.length];l+=m.x*b.y-b.x*m.y}let c=l>=0?1:-1,u=[];for(let p=0;p<s.length;p++){let m=s[p],b=s[(p+1)%s.length];u.push(m);let v=b.x-m.x,h=b.y-m.y,d=Math.hypot(v,h);if(d<2*1.5)continue;let S=v/d,x=h/d,g=[],A=Math.min(m.x,b.x)-2.5,D=Math.max(m.x,b.x)+2.5,E=Math.min(m.y,b.y)-2.5,T=Math.max(m.y,b.y)+2.5;for(let P=Math.floor(A/8);P<=Math.floor(D/8);P++)for(let O=Math.floor(E/8);O<=Math.floor(T/8);O++){let F=o.get(`${P},${O}`);if(F)for(let q of F){let ee=(q.x-m.x)*S+(q.y-m.y)*x;if(ee<1.5||ee>d-1.5)continue;let fe=(v*(q.y-m.y)-h*(q.x-m.x))/d;Math.abs(fe)>=2.5||fe*c>.05||Math.abs(fe)>.25*Math.min(ee,d-ee)||g.push({t:ee,v:q})}}g.sort((P,O)=>P.t-O.t);for(let P of g)u.push({x:P.v.x,y:P.v.y,ins:!0})}let f=!0;for(;f&&u.length>3;){f=!1;for(let p=0;p<u.length;p++){let m=u[(p-1+u.length)%u.length],b=u[p],v=u[(p+1)%u.length],h=(b.x-m.x)*(v.y-b.y)-(b.y-m.y)*(v.x-b.x),d=Math.hypot(b.x-m.x,b.y-m.y)*Math.hypot(v.x-b.x,v.y-b.y)||1;if(h/d*c>=-.002)continue;let S=b.ins,x=m.ins,g=v.ins,A=S?p:x?(p-1+u.length)%u.length:g?(p+1)%u.length:-1;if(A>=0){u.splice(A,1),f=!0;break}}}e[i]=gl(u)}}function pu(e){let t=new Array(e.subSectors.length),n=1/0,r=1/0,o=-1/0,a=-1/0;for(let c of e.vertexes)c.x<n&&(n=c.x),c.y<r&&(r=c.y),c.x>o&&(o=c.x),c.y>a&&(a=c.y);let i=1024;n-=i,r-=i,o+=i,a+=i;let s=e.nodes.length-1;if(s<0)return t;let l=(c,u)=>{if(c&32768){let p=c&-32769;if(p>=t.length)return;let m=u,b=e.subSectors[p];for(let v=0;v<b.numSegs&&m.length>0;v++){let h=e.segs[b.firstSeg+v];if(!h)continue;let d=e.vertexes[h.v1],S=e.vertexes[h.v2];!d||!S||(m=Sl(m,d.x,d.y,S.x-d.x,S.y-d.y))}t[p]=gl(m);return}let f=e.nodes[c];f&&(l(f.children[0],Sl(u,f.x,f.y,f.dx,f.dy)),l(f.children[1],Sl(u,f.x,f.y,-f.dx,-f.dy)))};return l(s,[{x:n,y:r},{x:o,y:r},{x:o,y:a},{x:n,y:a}]),sp(t),lp(t),t}function Hr(e,t){let n=e.subSectors[t],r=e.segs[n.firstSeg];if(!r)return-1;let o=e.lineDefs[r.lineDef];if(!o)return-1;let a=o.sideNum[r.side],i=e.sideDefs[a];return i?i.sector:-1}function Da(e,t){let n="";for(let r=0;r<8;r++){let o=e[t+r];if(o===0)break;n+=String.fromCharCode(o)}return n.toUpperCase()}function Wr(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function hu(e,t){let n=e.getNumForName(t),r=[];{let h=e.lumpNum(n+4),d=Wr(h);for(let S=0;S+4<=h.length;S+=4)r.push({x:d.getInt16(S,!0),y:d.getInt16(S+2,!0)})}let o=[];{let h=e.lumpNum(n+8),d=Wr(h);for(let S=0;S+26<=h.length;S+=26)o.push({floorHeight:d.getInt16(S,!0),ceilingHeight:d.getInt16(S+2,!0),floorPic:Da(h,S+4),ceilingPic:Da(h,S+12),lightLevel:d.getInt16(S+20,!0),special:d.getInt16(S+22,!0),tag:d.getInt16(S+24,!0),lines:[]})}let a=[];{let h=e.lumpNum(n+3),d=Wr(h);for(let S=0;S+30<=h.length;S+=30)a.push({textureOffset:d.getInt16(S,!0),rowOffset:d.getInt16(S+2,!0),topTexture:Da(h,S+4),bottomTexture:Da(h,S+12),midTexture:Da(h,S+20),sector:d.getInt16(S+28,!0)})}let i=[];{let h=e.lumpNum(n+2),d=Wr(h);for(let S=0;S+14<=h.length;S+=14)i.push({v1:d.getUint16(S,!0),v2:d.getUint16(S+2,!0),flags:d.getInt16(S+4,!0),special:d.getInt16(S+6,!0),tag:d.getInt16(S+8,!0),sideNum:[d.getInt16(S+10,!0),d.getInt16(S+12,!0)]})}let s=[];{let h=e.lumpNum(n+5),d=Wr(h);for(let S=0;S+12<=h.length;S+=12)s.push({v1:d.getUint16(S,!0),v2:d.getUint16(S+2,!0),angle:d.getInt16(S+4,!0),lineDef:d.getUint16(S+6,!0),side:d.getInt16(S+8,!0),offset:d.getInt16(S+10,!0)})}let l=[];{let h=e.lumpNum(n+6),d=Wr(h);for(let S=0;S+4<=h.length;S+=4)l.push({numSegs:d.getUint16(S,!0),firstSeg:d.getUint16(S+2,!0)})}let c=[];{let h=e.lumpNum(n+7),d=Wr(h);for(let S=0;S+28<=h.length;S+=28){let x=g=>[d.getInt16(S+8+g*8,!0),d.getInt16(S+10+g*8,!0),d.getInt16(S+12+g*8,!0),d.getInt16(S+14+g*8,!0)];c.push({x:d.getInt16(S,!0),y:d.getInt16(S+2,!0),dx:d.getInt16(S+4,!0),dy:d.getInt16(S+6,!0),bbox:[x(0),x(1)],children:[d.getUint16(S+24,!0),d.getUint16(S+26,!0)]})}}let u=e.lumpNum(n+10),f=new Int16Array(u.length>>1);{let h=Wr(u);for(let d=0;d<f.length;d++)f[d]=h.getInt16(d*2,!0)}let p={originX:f[0],originY:f[1],width:f[2],height:f[3],data:f},m=e.lumpNum(n+9),b=Math.ceil(o.length*o.length/8),v=m.length>=b?m:new Uint8Array(b);for(let h=0;h<i.length;h++){let d=i[h],S=d.sideNum[0]>=0?a[d.sideNum[0]]:void 0,x=d.sideNum[1]>=0?a[d.sideNum[1]]:void 0;S&&o[S.sector]&&o[S.sector].lines.push(h),x&&o[x.sector]&&x.sector!==S?.sector&&o[x.sector].lines.push(h)}return{name:t,vertexes:r,sectors:o,sideDefs:a,lineDefs:i,segs:s,subSectors:l,nodes:c,blockMap:p,reject:v}}function bl(e,t,n){let r=e.blockMap;if(t<0||n<0||t>=r.width||n>=r.height)return[];let o=r.data[4+n*r.width+t],a=[];for(;o<r.data.length&&r.data[o]!==-1;o++)a.push(r.data[o]);return a}function ue(e,t){let n=e>>16,r=e&65535,o=t>>16,a=t&65535;return(Math.imul(n,o)<<16)+Math.imul(n,a)+Math.imul(r,o)+(r*a>>>16)|0}function At(e,t){let n=Math.abs(e)|0,r=Math.abs(t)|0;return n>>14>=r?(e^t)<0?-2147483648:2147483647:cp(e/t*65536)}function cp(e){return Math.trunc(e)|0}var up=[{istexture:!1,last:"NUKAGE3",first:"NUKAGE1",speed:8},{istexture:!1,last:"FWATER4",first:"FWATER1",speed:8},{istexture:!1,last:"SWATER4",first:"SWATER1",speed:8},{istexture:!1,last:"LAVA4",first:"LAVA1",speed:8},{istexture:!1,last:"BLOOD3",first:"BLOOD1",speed:8},{istexture:!1,last:"RROCK08",first:"RROCK05",speed:8},{istexture:!1,last:"SLIME04",first:"SLIME01",speed:8},{istexture:!1,last:"SLIME08",first:"SLIME05",speed:8},{istexture:!1,last:"SLIME12",first:"SLIME09",speed:8},{istexture:!0,last:"BLODGR4",first:"BLODGR1",speed:8},{istexture:!0,last:"SLADRIP3",first:"SLADRIP1",speed:8},{istexture:!0,last:"BLODRIP4",first:"BLODRIP1",speed:8},{istexture:!0,last:"FIREWALL",first:"FIREWALA",speed:8},{istexture:!0,last:"GSTFONT3",first:"GSTFONT1",speed:8},{istexture:!0,last:"FIRELAVA",first:"FIRELAV3",speed:8},{istexture:!0,last:"FIREMAG3",first:"FIREMAG1",speed:8},{istexture:!0,last:"FIREBLU2",first:"FIREBLU1",speed:8},{istexture:!0,last:"ROCKRED3",first:"ROCKRED1",speed:8},{istexture:!0,last:"BFALL4",first:"BFALL1",speed:8},{istexture:!0,last:"SFALL4",first:"SFALL1",speed:8},{istexture:!0,last:"WFALL4",first:"WFALL1",speed:8},{istexture:!0,last:"DBRAIN4",first:"DBRAIN1",speed:8}];function Su(e,t){let n=[];for(let r of up){let o;if(r.istexture){let a=t.indexOf(r.first),i=t.indexOf(r.last);if(a<0||i<0||i<a)continue;o=t.slice(a,i+1)}else{let a=e.checkNumForName(r.first),i=e.checkNumForName(r.last);if(a<0||i<0||i<a)continue;o=[];for(let s=a;s<=i;s++)o.push(e.lumps[s].name.toUpperCase())}o.length>=2&&n.push({istexture:r.istexture,names:o,speed:r.speed})}return n}function gu(e,t,n){for(let r of e){let o=r.layers.length,a=Math.floor(t/r.speed);for(let i=0;i<o;i++)n[r.layers[i]]=r.layers[(a+i)%o]}}function bu(e,t,n,r){return t===r?-1:e===n?1:0}var Y={MF_SPECIAL:1,MF_SOLID:2,MF_SHOOTABLE:4,MF_NOSECTOR:8,MF_NOBLOCKMAP:16,MF_AMBUSH:32,MF_JUSTHIT:64,MF_JUSTATTACKED:128,MF_SPAWNCEILING:256,MF_NOGRAVITY:512,MF_DROPOFF:1024,MF_PICKUP:2048,MF_NOCLIP:4096,MF_SLIDE:8192,MF_FLOAT:16384,MF_TELEPORT:32768,MF_MISSILE:65536,MF_DROPPED:131072,MF_SHADOW:262144,MF_NOBLOOD:524288,MF_CORPSE:1048576,MF_INFLOAT:2097152,MF_COUNTKILL:4194304,MF_COUNTITEM:8388608,MF_SKULLFLY:16777216,MF_NOTDMATCH:33554432,MF_TRANSLATION:201326592,MF_TRANSSHIFT:26},ir=["TROO","SHTG","PUNG","PISG","PISF","SHTF","SHT2","CHGG","CHGF","MISG","MISF","SAWG","PLSG","PLSF","BFGG","BFGF","BLUD","PUFF","BAL1","BAL2","PLSS","PLSE","MISL","BFS1","BFE1","BFE2","TFOG","IFOG","PLAY","POSS","SPOS","VILE","FIRE","FATB","FBXP","SKEL","MANF","FATT","CPOS","SARG","HEAD","BAL7","BOSS","BOS2","SKUL","SPID","BSPI","APLS","APBX","CYBR","PAIN","SSWV","KEEN","BBRN","BOSF","ARM1","ARM2","BAR1","BEXP","FCAN","BON1","BON2","BKEY","RKEY","YKEY","BSKU","RSKU","YSKU","STIM","MEDI","SOUL","PINV","PSTR","PINS","MEGA","SUIT","PMAP","PVIS","CLIP","AMMO","ROCK","BROK","CELL","CELP","SHEL","SBOX","BPAK","BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2","COLU","SMT2","GOR1","POL2","POL5","POL4","POL3","POL1","POL6","GOR2","GOR3","GOR4","GOR5","SMIT","COL1","COL2","COL3","COL4","CAND","CBRA","COL6","TRE1","TRE2","ELEC","CEYE","FSKU","COL5","TBLU","TGRN","TRED","SMBT","SMGT","SMRT","HDB1","HDB2","HDB3","HDB4","HDB5","HDB6","POB1","POB2","BRS1","TLMP","TLP2"],wt=[{sprite:0,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:1,frame:4,fullbright:!1,tics:0,action:"A_Light0",nextState:0},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:2},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:3},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:4},{sprite:2,frame:1,fullbright:!1,tics:4,action:null,nextState:6},{sprite:2,frame:2,fullbright:!1,tics:4,action:"A_Punch",nextState:7},{sprite:2,frame:3,fullbright:!1,tics:5,action:null,nextState:8},{sprite:2,frame:2,fullbright:!1,tics:4,action:null,nextState:9},{sprite:2,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:2},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:10},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:11},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:12},{sprite:3,frame:0,fullbright:!1,tics:4,action:null,nextState:14},{sprite:3,frame:1,fullbright:!1,tics:6,action:"A_FirePistol",nextState:15},{sprite:3,frame:2,fullbright:!1,tics:4,action:null,nextState:16},{sprite:3,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:10},{sprite:4,frame:0,fullbright:!0,tics:7,action:"A_Light1",nextState:1},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:18},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:19},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:20},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:22},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun",nextState:23},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:24},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:25},{sprite:1,frame:3,fullbright:!1,tics:4,action:null,nextState:26},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:27},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:28},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:29},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_ReFire",nextState:18},{sprite:5,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:31},{sprite:5,frame:1,fullbright:!0,tics:3,action:"A_Light2",nextState:1},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:32},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:33},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:34},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:36},{sprite:6,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun2",nextState:37},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:38},{sprite:6,frame:2,fullbright:!1,tics:7,action:"A_CheckReload",nextState:39},{sprite:6,frame:3,fullbright:!1,tics:7,action:"A_OpenShotgun2",nextState:40},{sprite:6,frame:4,fullbright:!1,tics:7,action:null,nextState:41},{sprite:6,frame:5,fullbright:!1,tics:7,action:"A_LoadShotgun2",nextState:42},{sprite:6,frame:6,fullbright:!1,tics:6,action:null,nextState:43},{sprite:6,frame:7,fullbright:!1,tics:6,action:"A_CloseShotgun2",nextState:44},{sprite:6,frame:0,fullbright:!1,tics:5,action:"A_ReFire",nextState:32},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:46},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:33},{sprite:6,frame:8,fullbright:!0,tics:5,action:"A_Light1",nextState:48},{sprite:6,frame:9,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:49},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:50},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:51},{sprite:7,frame:0,fullbright:!1,tics:4,action:"A_FireCGun",nextState:53},{sprite:7,frame:1,fullbright:!1,tics:4,action:"A_FireCGun",nextState:54},{sprite:7,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:49},{sprite:8,frame:0,fullbright:!0,tics:5,action:"A_Light1",nextState:1},{sprite:8,frame:1,fullbright:!0,tics:5,action:"A_Light2",nextState:1},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:57},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:58},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:59},{sprite:9,frame:1,fullbright:!1,tics:8,action:"A_GunFlash",nextState:61},{sprite:9,frame:1,fullbright:!1,tics:12,action:"A_FireMissile",nextState:62},{sprite:9,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:57},{sprite:10,frame:0,fullbright:!0,tics:3,action:"A_Light1",nextState:64},{sprite:10,frame:1,fullbright:!0,tics:4,action:null,nextState:65},{sprite:10,frame:2,fullbright:!0,tics:4,action:"A_Light2",nextState:66},{sprite:10,frame:3,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:11,frame:2,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:68},{sprite:11,frame:3,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:67},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Lower",nextState:69},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Raise",nextState:70},{sprite:11,frame:0,fullbright:!1,tics:4,action:"A_Saw",nextState:72},{sprite:11,frame:1,fullbright:!1,tics:4,action:"A_Saw",nextState:73},{sprite:11,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:67},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:74},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:75},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:76},{sprite:12,frame:0,fullbright:!1,tics:3,action:"A_FirePlasma",nextState:78},{sprite:12,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:74},{sprite:13,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:13,frame:1,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:81},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:82},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:83},{sprite:14,frame:0,fullbright:!1,tics:20,action:"A_BFGsound",nextState:85},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_GunFlash",nextState:86},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_FireBFG",nextState:87},{sprite:14,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:81},{sprite:15,frame:0,fullbright:!0,tics:11,action:"A_Light1",nextState:89},{sprite:15,frame:1,fullbright:!0,tics:6,action:"A_Light2",nextState:1},{sprite:16,frame:2,fullbright:!1,tics:8,action:null,nextState:91},{sprite:16,frame:1,fullbright:!1,tics:8,action:null,nextState:92},{sprite:16,frame:0,fullbright:!1,tics:8,action:null,nextState:0},{sprite:17,frame:0,fullbright:!0,tics:4,action:null,nextState:94},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:95},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:96},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:18,frame:0,fullbright:!0,tics:4,action:null,nextState:98},{sprite:18,frame:1,fullbright:!0,tics:4,action:null,nextState:97},{sprite:18,frame:2,fullbright:!0,tics:6,action:null,nextState:100},{sprite:18,frame:3,fullbright:!0,tics:6,action:null,nextState:101},{sprite:18,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:19,frame:0,fullbright:!0,tics:4,action:null,nextState:103},{sprite:19,frame:1,fullbright:!0,tics:4,action:null,nextState:102},{sprite:19,frame:2,fullbright:!0,tics:6,action:null,nextState:105},{sprite:19,frame:3,fullbright:!0,tics:6,action:null,nextState:106},{sprite:19,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:20,frame:0,fullbright:!0,tics:6,action:null,nextState:108},{sprite:20,frame:1,fullbright:!0,tics:6,action:null,nextState:107},{sprite:21,frame:0,fullbright:!0,tics:4,action:null,nextState:110},{sprite:21,frame:1,fullbright:!0,tics:4,action:null,nextState:111},{sprite:21,frame:2,fullbright:!0,tics:4,action:null,nextState:112},{sprite:21,frame:3,fullbright:!0,tics:4,action:null,nextState:113},{sprite:21,frame:4,fullbright:!0,tics:4,action:null,nextState:0},{sprite:22,frame:0,fullbright:!0,tics:1,action:null,nextState:114},{sprite:23,frame:0,fullbright:!0,tics:4,action:null,nextState:116},{sprite:23,frame:1,fullbright:!0,tics:4,action:null,nextState:115},{sprite:24,frame:0,fullbright:!0,tics:8,action:null,nextState:118},{sprite:24,frame:1,fullbright:!0,tics:8,action:null,nextState:119},{sprite:24,frame:2,fullbright:!0,tics:8,action:"A_BFGSpray",nextState:120},{sprite:24,frame:3,fullbright:!0,tics:8,action:null,nextState:121},{sprite:24,frame:4,fullbright:!0,tics:8,action:null,nextState:122},{sprite:24,frame:5,fullbright:!0,tics:8,action:null,nextState:0},{sprite:25,frame:0,fullbright:!0,tics:8,action:null,nextState:124},{sprite:25,frame:1,fullbright:!0,tics:8,action:null,nextState:125},{sprite:25,frame:2,fullbright:!0,tics:8,action:null,nextState:126},{sprite:25,frame:3,fullbright:!0,tics:8,action:null,nextState:0},{sprite:22,frame:1,fullbright:!0,tics:8,action:"A_Explode",nextState:128},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:129},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:131},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:132},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:133},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:134},{sprite:26,frame:2,fullbright:!0,tics:6,action:null,nextState:135},{sprite:26,frame:3,fullbright:!0,tics:6,action:null,nextState:136},{sprite:26,frame:4,fullbright:!0,tics:6,action:null,nextState:137},{sprite:26,frame:5,fullbright:!0,tics:6,action:null,nextState:138},{sprite:26,frame:6,fullbright:!0,tics:6,action:null,nextState:139},{sprite:26,frame:7,fullbright:!0,tics:6,action:null,nextState:140},{sprite:26,frame:8,fullbright:!0,tics:6,action:null,nextState:141},{sprite:26,frame:9,fullbright:!0,tics:6,action:null,nextState:0},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:143},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:144},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:145},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:146},{sprite:27,frame:2,fullbright:!0,tics:6,action:null,nextState:147},{sprite:27,frame:3,fullbright:!0,tics:6,action:null,nextState:148},{sprite:27,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:4,action:null,nextState:151},{sprite:28,frame:1,fullbright:!1,tics:4,action:null,nextState:152},{sprite:28,frame:2,fullbright:!1,tics:4,action:null,nextState:153},{sprite:28,frame:3,fullbright:!1,tics:4,action:null,nextState:150},{sprite:28,frame:4,fullbright:!1,tics:12,action:null,nextState:149},{sprite:28,frame:5,fullbright:!0,tics:6,action:null,nextState:154},{sprite:28,frame:6,fullbright:!1,tics:4,action:null,nextState:157},{sprite:28,frame:6,fullbright:!1,tics:4,action:"A_Pain",nextState:149},{sprite:28,frame:7,fullbright:!1,tics:10,action:null,nextState:159},{sprite:28,frame:8,fullbright:!1,tics:10,action:"A_PlayerScream",nextState:160},{sprite:28,frame:9,fullbright:!1,tics:10,action:"A_Fall",nextState:161},{sprite:28,frame:10,fullbright:!1,tics:10,action:null,nextState:162},{sprite:28,frame:11,fullbright:!1,tics:10,action:null,nextState:163},{sprite:28,frame:12,fullbright:!1,tics:10,action:null,nextState:164},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:14,fullbright:!1,tics:5,action:null,nextState:166},{sprite:28,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:167},{sprite:28,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:168},{sprite:28,frame:17,fullbright:!1,tics:5,action:null,nextState:169},{sprite:28,frame:18,fullbright:!1,tics:5,action:null,nextState:170},{sprite:28,frame:19,fullbright:!1,tics:5,action:null,nextState:171},{sprite:28,frame:20,fullbright:!1,tics:5,action:null,nextState:172},{sprite:28,frame:21,fullbright:!1,tics:5,action:null,nextState:173},{sprite:28,frame:22,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:175},{sprite:29,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:174},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:177},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:178},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:179},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:180},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:181},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:182},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:183},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:176},{sprite:29,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:185},{sprite:29,frame:5,fullbright:!1,tics:8,action:"A_PosAttack",nextState:186},{sprite:29,frame:4,fullbright:!1,tics:8,action:null,nextState:176},{sprite:29,frame:6,fullbright:!1,tics:3,action:null,nextState:188},{sprite:29,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:176},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:190},{sprite:29,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:191},{sprite:29,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:192},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:193},{sprite:29,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:12,fullbright:!1,tics:5,action:null,nextState:195},{sprite:29,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:196},{sprite:29,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:197},{sprite:29,frame:15,fullbright:!1,tics:5,action:null,nextState:198},{sprite:29,frame:16,fullbright:!1,tics:5,action:null,nextState:199},{sprite:29,frame:17,fullbright:!1,tics:5,action:null,nextState:200},{sprite:29,frame:18,fullbright:!1,tics:5,action:null,nextState:201},{sprite:29,frame:19,fullbright:!1,tics:5,action:null,nextState:202},{sprite:29,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:204},{sprite:29,frame:9,fullbright:!1,tics:5,action:null,nextState:205},{sprite:29,frame:8,fullbright:!1,tics:5,action:null,nextState:206},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:176},{sprite:30,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:208},{sprite:30,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:207},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:210},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:211},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:212},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:213},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:214},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:215},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:216},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:209},{sprite:30,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:218},{sprite:30,frame:5,fullbright:!0,tics:10,action:"A_SPosAttack",nextState:219},{sprite:30,frame:4,fullbright:!1,tics:10,action:null,nextState:209},{sprite:30,frame:6,fullbright:!1,tics:3,action:null,nextState:221},{sprite:30,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:209},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:223},{sprite:30,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:224},{sprite:30,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:225},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:226},{sprite:30,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:12,fullbright:!1,tics:5,action:null,nextState:228},{sprite:30,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:229},{sprite:30,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:230},{sprite:30,frame:15,fullbright:!1,tics:5,action:null,nextState:231},{sprite:30,frame:16,fullbright:!1,tics:5,action:null,nextState:232},{sprite:30,frame:17,fullbright:!1,tics:5,action:null,nextState:233},{sprite:30,frame:18,fullbright:!1,tics:5,action:null,nextState:234},{sprite:30,frame:19,fullbright:!1,tics:5,action:null,nextState:235},{sprite:30,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:11,fullbright:!1,tics:5,action:null,nextState:237},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:238},{sprite:30,frame:9,fullbright:!1,tics:5,action:null,nextState:239},{sprite:30,frame:8,fullbright:!1,tics:5,action:null,nextState:240},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:209},{sprite:31,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:242},{sprite:31,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:241},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:244},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:245},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:246},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:247},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:248},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:249},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:250},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:251},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:252},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:253},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:254},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:243},{sprite:31,frame:6,fullbright:!0,tics:0,action:"A_VileStart",nextState:256},{sprite:31,frame:6,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:257},{sprite:31,frame:7,fullbright:!0,tics:8,action:"A_VileTarget",nextState:258},{sprite:31,frame:8,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:259},{sprite:31,frame:9,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:260},{sprite:31,frame:10,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:261},{sprite:31,frame:11,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:262},{sprite:31,frame:12,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:263},{sprite:31,frame:13,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:264},{sprite:31,frame:14,fullbright:!0,tics:8,action:"A_VileAttack",nextState:265},{sprite:31,frame:15,fullbright:!0,tics:20,action:null,nextState:243},{sprite:31,frame:26,fullbright:!0,tics:10,action:null,nextState:267},{sprite:31,frame:27,fullbright:!0,tics:10,action:null,nextState:268},{sprite:31,frame:28,fullbright:!0,tics:10,action:null,nextState:243},{sprite:31,frame:16,fullbright:!1,tics:5,action:null,nextState:270},{sprite:31,frame:16,fullbright:!1,tics:5,action:"A_Pain",nextState:243},{sprite:31,frame:16,fullbright:!1,tics:7,action:null,nextState:272},{sprite:31,frame:17,fullbright:!1,tics:7,action:"A_Scream",nextState:273},{sprite:31,frame:18,fullbright:!1,tics:7,action:"A_Fall",nextState:274},{sprite:31,frame:19,fullbright:!1,tics:7,action:null,nextState:275},{sprite:31,frame:20,fullbright:!1,tics:7,action:null,nextState:276},{sprite:31,frame:21,fullbright:!1,tics:7,action:null,nextState:277},{sprite:31,frame:22,fullbright:!1,tics:7,action:null,nextState:278},{sprite:31,frame:23,fullbright:!1,tics:5,action:null,nextState:279},{sprite:31,frame:24,fullbright:!1,tics:5,action:null,nextState:280},{sprite:31,frame:25,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_StartFire",nextState:282},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:283},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_Fire",nextState:284},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:285},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:286},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:287},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:288},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:289},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:290},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:291},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:292},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:293},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:294},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:295},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:296},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:297},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:298},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:299},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:300},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:301},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:302},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:303},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:304},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:305},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:306},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:307},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:308},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:309},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:310},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:0},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:312},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:313},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:314},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:315},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:33,frame:0,fullbright:!0,tics:2,action:"A_Tracer",nextState:317},{sprite:33,frame:1,fullbright:!0,tics:2,action:"A_Tracer",nextState:316},{sprite:34,frame:0,fullbright:!0,tics:8,action:null,nextState:319},{sprite:34,frame:1,fullbright:!0,tics:6,action:null,nextState:320},{sprite:34,frame:2,fullbright:!0,tics:4,action:null,nextState:0},{sprite:35,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:322},{sprite:35,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:321},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:324},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:325},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:326},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:327},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:328},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:329},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:330},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:331},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:332},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:333},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:334},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:323},{sprite:35,frame:6,fullbright:!1,tics:0,action:"A_FaceTarget",nextState:336},{sprite:35,frame:6,fullbright:!1,tics:6,action:"A_SkelWhoosh",nextState:337},{sprite:35,frame:7,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:338},{sprite:35,frame:8,fullbright:!1,tics:6,action:"A_SkelFist",nextState:323},{sprite:35,frame:9,fullbright:!0,tics:0,action:"A_FaceTarget",nextState:340},{sprite:35,frame:9,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:341},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_SkelMissile",nextState:342},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:344},{sprite:35,frame:11,fullbright:!1,tics:5,action:"A_Pain",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:7,action:null,nextState:346},{sprite:35,frame:12,fullbright:!1,tics:7,action:null,nextState:347},{sprite:35,frame:13,fullbright:!1,tics:7,action:"A_Scream",nextState:348},{sprite:35,frame:14,fullbright:!1,tics:7,action:"A_Fall",nextState:349},{sprite:35,frame:15,fullbright:!1,tics:7,action:null,nextState:350},{sprite:35,frame:16,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:35,frame:16,fullbright:!1,tics:5,action:null,nextState:352},{sprite:35,frame:15,fullbright:!1,tics:5,action:null,nextState:353},{sprite:35,frame:14,fullbright:!1,tics:5,action:null,nextState:354},{sprite:35,frame:13,fullbright:!1,tics:5,action:null,nextState:355},{sprite:35,frame:12,fullbright:!1,tics:5,action:null,nextState:356},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:323},{sprite:36,frame:0,fullbright:!0,tics:4,action:null,nextState:358},{sprite:36,frame:1,fullbright:!0,tics:4,action:null,nextState:357},{sprite:22,frame:1,fullbright:!0,tics:8,action:null,nextState:360},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:361},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:37,frame:0,fullbright:!1,tics:15,action:"A_Look",nextState:363},{sprite:37,frame:1,fullbright:!1,tics:15,action:"A_Look",nextState:362},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:365},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:366},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:367},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:368},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:369},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:370},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:371},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:372},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:373},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:374},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:375},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:364},{sprite:37,frame:6,fullbright:!1,tics:20,action:"A_FatRaise",nextState:377},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack1",nextState:378},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:379},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:380},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack2",nextState:381},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:382},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:383},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack3",nextState:384},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:385},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:364},{sprite:37,frame:9,fullbright:!1,tics:3,action:null,nextState:387},{sprite:37,frame:9,fullbright:!1,tics:3,action:"A_Pain",nextState:364},{sprite:37,frame:10,fullbright:!1,tics:6,action:null,nextState:389},{sprite:37,frame:11,fullbright:!1,tics:6,action:"A_Scream",nextState:390},{sprite:37,frame:12,fullbright:!1,tics:6,action:"A_Fall",nextState:391},{sprite:37,frame:13,fullbright:!1,tics:6,action:null,nextState:392},{sprite:37,frame:14,fullbright:!1,tics:6,action:null,nextState:393},{sprite:37,frame:15,fullbright:!1,tics:6,action:null,nextState:394},{sprite:37,frame:16,fullbright:!1,tics:6,action:null,nextState:395},{sprite:37,frame:17,fullbright:!1,tics:6,action:null,nextState:396},{sprite:37,frame:18,fullbright:!1,tics:6,action:null,nextState:397},{sprite:37,frame:19,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:37,frame:17,fullbright:!1,tics:5,action:null,nextState:399},{sprite:37,frame:16,fullbright:!1,tics:5,action:null,nextState:400},{sprite:37,frame:15,fullbright:!1,tics:5,action:null,nextState:401},{sprite:37,frame:14,fullbright:!1,tics:5,action:null,nextState:402},{sprite:37,frame:13,fullbright:!1,tics:5,action:null,nextState:403},{sprite:37,frame:12,fullbright:!1,tics:5,action:null,nextState:404},{sprite:37,frame:11,fullbright:!1,tics:5,action:null,nextState:405},{sprite:37,frame:10,fullbright:!1,tics:5,action:null,nextState:364},{sprite:38,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:407},{sprite:38,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:406},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:409},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:410},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:411},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:412},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:413},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:414},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:415},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:408},{sprite:38,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:417},{sprite:38,frame:5,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:418},{sprite:38,frame:4,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:419},{sprite:38,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:417},{sprite:38,frame:6,fullbright:!1,tics:3,action:null,nextState:421},{sprite:38,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:408},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:423},{sprite:38,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:424},{sprite:38,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:425},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:426},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:427},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:428},{sprite:38,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:14,fullbright:!1,tics:5,action:null,nextState:430},{sprite:38,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:431},{sprite:38,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:432},{sprite:38,frame:17,fullbright:!1,tics:5,action:null,nextState:433},{sprite:38,frame:18,fullbright:!1,tics:5,action:null,nextState:434},{sprite:38,frame:19,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:13,fullbright:!1,tics:5,action:null,nextState:436},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:437},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:438},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:439},{sprite:38,frame:9,fullbright:!1,tics:5,action:null,nextState:440},{sprite:38,frame:8,fullbright:!1,tics:5,action:null,nextState:441},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:408},{sprite:0,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:443},{sprite:0,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:442},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:445},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:446},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:447},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:448},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:449},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:450},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:451},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:444},{sprite:0,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:453},{sprite:0,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:454},{sprite:0,frame:6,fullbright:!1,tics:6,action:"A_TroopAttack",nextState:444},{sprite:0,frame:7,fullbright:!1,tics:2,action:null,nextState:456},{sprite:0,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:444},{sprite:0,frame:8,fullbright:!1,tics:8,action:null,nextState:458},{sprite:0,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:459},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:460},{sprite:0,frame:11,fullbright:!1,tics:6,action:"A_Fall",nextState:461},{sprite:0,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:13,fullbright:!1,tics:5,action:null,nextState:463},{sprite:0,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:464},{sprite:0,frame:15,fullbright:!1,tics:5,action:null,nextState:465},{sprite:0,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:466},{sprite:0,frame:17,fullbright:!1,tics:5,action:null,nextState:467},{sprite:0,frame:18,fullbright:!1,tics:5,action:null,nextState:468},{sprite:0,frame:19,fullbright:!1,tics:5,action:null,nextState:469},{sprite:0,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:12,fullbright:!1,tics:8,action:null,nextState:471},{sprite:0,frame:11,fullbright:!1,tics:8,action:null,nextState:472},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:473},{sprite:0,frame:9,fullbright:!1,tics:6,action:null,nextState:474},{sprite:0,frame:8,fullbright:!1,tics:6,action:null,nextState:444},{sprite:39,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:476},{sprite:39,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:475},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:478},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:479},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:480},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:481},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:482},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:483},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:484},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:477},{sprite:39,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:486},{sprite:39,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:487},{sprite:39,frame:6,fullbright:!1,tics:8,action:"A_SargAttack",nextState:477},{sprite:39,frame:7,fullbright:!1,tics:2,action:null,nextState:489},{sprite:39,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:477},{sprite:39,frame:8,fullbright:!1,tics:8,action:null,nextState:491},{sprite:39,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:492},{sprite:39,frame:10,fullbright:!1,tics:4,action:null,nextState:493},{sprite:39,frame:11,fullbright:!1,tics:4,action:"A_Fall",nextState:494},{sprite:39,frame:12,fullbright:!1,tics:4,action:null,nextState:495},{sprite:39,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:39,frame:13,fullbright:!1,tics:5,action:null,nextState:497},{sprite:39,frame:12,fullbright:!1,tics:5,action:null,nextState:498},{sprite:39,frame:11,fullbright:!1,tics:5,action:null,nextState:499},{sprite:39,frame:10,fullbright:!1,tics:5,action:null,nextState:500},{sprite:39,frame:9,fullbright:!1,tics:5,action:null,nextState:501},{sprite:39,frame:8,fullbright:!1,tics:5,action:null,nextState:477},{sprite:40,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:502},{sprite:40,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:503},{sprite:40,frame:1,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:505},{sprite:40,frame:2,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:506},{sprite:40,frame:3,fullbright:!0,tics:5,action:"A_HeadAttack",nextState:503},{sprite:40,frame:4,fullbright:!1,tics:3,action:null,nextState:508},{sprite:40,frame:4,fullbright:!1,tics:3,action:"A_Pain",nextState:509},{sprite:40,frame:5,fullbright:!1,tics:6,action:null,nextState:503},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:511},{sprite:40,frame:7,fullbright:!1,tics:8,action:"A_Scream",nextState:512},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:513},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:514},{sprite:40,frame:10,fullbright:!1,tics:8,action:"A_Fall",nextState:515},{sprite:40,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:40,frame:11,fullbright:!1,tics:8,action:null,nextState:517},{sprite:40,frame:10,fullbright:!1,tics:8,action:null,nextState:518},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:519},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:520},{sprite:40,frame:7,fullbright:!1,tics:8,action:null,nextState:521},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:503},{sprite:41,frame:0,fullbright:!0,tics:4,action:null,nextState:523},{sprite:41,frame:1,fullbright:!0,tics:4,action:null,nextState:522},{sprite:41,frame:2,fullbright:!0,tics:6,action:null,nextState:525},{sprite:41,frame:3,fullbright:!0,tics:6,action:null,nextState:526},{sprite:41,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:42,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:528},{sprite:42,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:527},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:530},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:531},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:532},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:533},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:534},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:535},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:536},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:529},{sprite:42,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:538},{sprite:42,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:539},{sprite:42,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:529},{sprite:42,frame:7,fullbright:!1,tics:2,action:null,nextState:541},{sprite:42,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:529},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:543},{sprite:42,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:544},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:545},{sprite:42,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:546},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:547},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:548},{sprite:42,frame:14,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:42,frame:14,fullbright:!1,tics:8,action:null,nextState:550},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:551},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:552},{sprite:42,frame:11,fullbright:!1,tics:8,action:null,nextState:553},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:554},{sprite:42,frame:9,fullbright:!1,tics:8,action:null,nextState:555},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:529},{sprite:43,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:557},{sprite:43,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:556},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:559},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:560},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:561},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:562},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:563},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:564},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:565},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:558},{sprite:43,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:567},{sprite:43,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:568},{sprite:43,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:558},{sprite:43,frame:7,fullbright:!1,tics:2,action:null,nextState:570},{sprite:43,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:558},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:572},{sprite:43,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:573},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:574},{sprite:43,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:575},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:576},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:577},{sprite:43,frame:14,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:43,frame:14,fullbright:!1,tics:8,action:null,nextState:579},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:580},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:581},{sprite:43,frame:11,fullbright:!1,tics:8,action:null,nextState:582},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:583},{sprite:43,frame:9,fullbright:!1,tics:8,action:null,nextState:584},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:558},{sprite:44,frame:0,fullbright:!0,tics:10,action:"A_Look",nextState:586},{sprite:44,frame:1,fullbright:!0,tics:10,action:"A_Look",nextState:585},{sprite:44,frame:0,fullbright:!0,tics:6,action:"A_Chase",nextState:588},{sprite:44,frame:1,fullbright:!0,tics:6,action:"A_Chase",nextState:587},{sprite:44,frame:2,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:590},{sprite:44,frame:3,fullbright:!0,tics:4,action:"A_SkullAttack",nextState:591},{sprite:44,frame:2,fullbright:!0,tics:4,action:null,nextState:592},{sprite:44,frame:3,fullbright:!0,tics:4,action:null,nextState:591},{sprite:44,frame:4,fullbright:!0,tics:3,action:null,nextState:594},{sprite:44,frame:4,fullbright:!0,tics:3,action:"A_Pain",nextState:587},{sprite:44,frame:5,fullbright:!0,tics:6,action:null,nextState:596},{sprite:44,frame:6,fullbright:!0,tics:6,action:"A_Scream",nextState:597},{sprite:44,frame:7,fullbright:!0,tics:6,action:null,nextState:598},{sprite:44,frame:8,fullbright:!0,tics:6,action:"A_Fall",nextState:599},{sprite:44,frame:9,fullbright:!1,tics:6,action:null,nextState:600},{sprite:44,frame:10,fullbright:!1,tics:6,action:null,nextState:0},{sprite:45,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:602},{sprite:45,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:601},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Metal",nextState:604},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:605},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:606},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:607},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Metal",nextState:608},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:609},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:610},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:611},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Metal",nextState:612},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:613},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:614},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:603},{sprite:45,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:616},{sprite:45,frame:6,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:617},{sprite:45,frame:7,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:618},{sprite:45,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:616},{sprite:45,frame:8,fullbright:!1,tics:3,action:null,nextState:620},{sprite:45,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:603},{sprite:45,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:622},{sprite:45,frame:10,fullbright:!1,tics:10,action:"A_Fall",nextState:623},{sprite:45,frame:11,fullbright:!1,tics:10,action:null,nextState:624},{sprite:45,frame:12,fullbright:!1,tics:10,action:null,nextState:625},{sprite:45,frame:13,fullbright:!1,tics:10,action:null,nextState:626},{sprite:45,frame:14,fullbright:!1,tics:10,action:null,nextState:627},{sprite:45,frame:15,fullbright:!1,tics:10,action:null,nextState:628},{sprite:45,frame:16,fullbright:!1,tics:10,action:null,nextState:629},{sprite:45,frame:17,fullbright:!1,tics:10,action:null,nextState:630},{sprite:45,frame:18,fullbright:!1,tics:30,action:null,nextState:631},{sprite:45,frame:18,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:633},{sprite:46,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:632},{sprite:46,frame:0,fullbright:!1,tics:20,action:null,nextState:635},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:636},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:637},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:638},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:639},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:640},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:641},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:642},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:643},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:644},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:645},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:646},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:635},{sprite:46,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:648},{sprite:46,frame:6,fullbright:!0,tics:4,action:"A_BspiAttack",nextState:649},{sprite:46,frame:7,fullbright:!0,tics:4,action:null,nextState:650},{sprite:46,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:648},{sprite:46,frame:8,fullbright:!1,tics:3,action:null,nextState:652},{sprite:46,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:635},{sprite:46,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:654},{sprite:46,frame:10,fullbright:!1,tics:7,action:"A_Fall",nextState:655},{sprite:46,frame:11,fullbright:!1,tics:7,action:null,nextState:656},{sprite:46,frame:12,fullbright:!1,tics:7,action:null,nextState:657},{sprite:46,frame:13,fullbright:!1,tics:7,action:null,nextState:658},{sprite:46,frame:14,fullbright:!1,tics:7,action:null,nextState:659},{sprite:46,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:15,fullbright:!1,tics:5,action:null,nextState:661},{sprite:46,frame:14,fullbright:!1,tics:5,action:null,nextState:662},{sprite:46,frame:13,fullbright:!1,tics:5,action:null,nextState:663},{sprite:46,frame:12,fullbright:!1,tics:5,action:null,nextState:664},{sprite:46,frame:11,fullbright:!1,tics:5,action:null,nextState:665},{sprite:46,frame:10,fullbright:!1,tics:5,action:null,nextState:666},{sprite:46,frame:9,fullbright:!1,tics:5,action:null,nextState:635},{sprite:47,frame:0,fullbright:!0,tics:5,action:null,nextState:668},{sprite:47,frame:1,fullbright:!0,tics:5,action:null,nextState:667},{sprite:48,frame:0,fullbright:!0,tics:5,action:null,nextState:670},{sprite:48,frame:1,fullbright:!0,tics:5,action:null,nextState:671},{sprite:48,frame:2,fullbright:!0,tics:5,action:null,nextState:672},{sprite:48,frame:3,fullbright:!0,tics:5,action:null,nextState:673},{sprite:48,frame:4,fullbright:!0,tics:5,action:null,nextState:0},{sprite:49,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:675},{sprite:49,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:674},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Hoof",nextState:677},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:678},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:679},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:680},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:681},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:682},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Metal",nextState:683},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:676},{sprite:49,frame:4,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:685},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:686},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:687},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:688},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:689},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:676},{sprite:49,frame:6,fullbright:!1,tics:10,action:"A_Pain",nextState:676},{sprite:49,frame:7,fullbright:!1,tics:10,action:null,nextState:692},{sprite:49,frame:8,fullbright:!1,tics:10,action:"A_Scream",nextState:693},{sprite:49,frame:9,fullbright:!1,tics:10,action:null,nextState:694},{sprite:49,frame:10,fullbright:!1,tics:10,action:null,nextState:695},{sprite:49,frame:11,fullbright:!1,tics:10,action:null,nextState:696},{sprite:49,frame:12,fullbright:!1,tics:10,action:"A_Fall",nextState:697},{sprite:49,frame:13,fullbright:!1,tics:10,action:null,nextState:698},{sprite:49,frame:14,fullbright:!1,tics:10,action:null,nextState:699},{sprite:49,frame:15,fullbright:!1,tics:30,action:null,nextState:700},{sprite:49,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:50,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:701},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:703},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:704},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:705},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:706},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:707},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:702},{sprite:50,frame:3,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:709},{sprite:50,frame:4,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:710},{sprite:50,frame:5,fullbright:!0,tics:5,action:"A_FaceTarget",nextState:711},{sprite:50,frame:5,fullbright:!0,tics:0,action:"A_PainAttack",nextState:702},{sprite:50,frame:6,fullbright:!1,tics:6,action:null,nextState:713},{sprite:50,frame:6,fullbright:!1,tics:6,action:"A_Pain",nextState:702},{sprite:50,frame:7,fullbright:!0,tics:8,action:null,nextState:715},{sprite:50,frame:8,fullbright:!0,tics:8,action:"A_Scream",nextState:716},{sprite:50,frame:9,fullbright:!0,tics:8,action:null,nextState:717},{sprite:50,frame:10,fullbright:!0,tics:8,action:null,nextState:718},{sprite:50,frame:11,fullbright:!0,tics:8,action:"A_PainDie",nextState:719},{sprite:50,frame:12,fullbright:!0,tics:8,action:null,nextState:0},{sprite:50,frame:12,fullbright:!1,tics:8,action:null,nextState:721},{sprite:50,frame:11,fullbright:!1,tics:8,action:null,nextState:722},{sprite:50,frame:10,fullbright:!1,tics:8,action:null,nextState:723},{sprite:50,frame:9,fullbright:!1,tics:8,action:null,nextState:724},{sprite:50,frame:8,fullbright:!1,tics:8,action:null,nextState:725},{sprite:50,frame:7,fullbright:!1,tics:8,action:null,nextState:702},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:727},{sprite:51,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:726},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:729},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:730},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:731},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:732},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:733},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:734},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:735},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:728},{sprite:51,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:737},{sprite:51,frame:5,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:738},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:739},{sprite:51,frame:5,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:740},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:741},{sprite:51,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:737},{sprite:51,frame:7,fullbright:!1,tics:3,action:null,nextState:743},{sprite:51,frame:7,fullbright:!1,tics:3,action:"A_Pain",nextState:728},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:745},{sprite:51,frame:9,fullbright:!1,tics:5,action:"A_Scream",nextState:746},{sprite:51,frame:10,fullbright:!1,tics:5,action:"A_Fall",nextState:747},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:748},{sprite:51,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:13,fullbright:!1,tics:5,action:null,nextState:750},{sprite:51,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:751},{sprite:51,frame:15,fullbright:!1,tics:5,action:"A_Fall",nextState:752},{sprite:51,frame:16,fullbright:!1,tics:5,action:null,nextState:753},{sprite:51,frame:17,fullbright:!1,tics:5,action:null,nextState:754},{sprite:51,frame:18,fullbright:!1,tics:5,action:null,nextState:755},{sprite:51,frame:19,fullbright:!1,tics:5,action:null,nextState:756},{sprite:51,frame:20,fullbright:!1,tics:5,action:null,nextState:757},{sprite:51,frame:21,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:12,fullbright:!1,tics:5,action:null,nextState:759},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:760},{sprite:51,frame:10,fullbright:!1,tics:5,action:null,nextState:761},{sprite:51,frame:9,fullbright:!1,tics:5,action:null,nextState:762},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:728},{sprite:52,frame:0,fullbright:!1,tics:-1,action:null,nextState:763},{sprite:52,frame:0,fullbright:!1,tics:6,action:null,nextState:765},{sprite:52,frame:1,fullbright:!1,tics:6,action:null,nextState:766},{sprite:52,frame:2,fullbright:!1,tics:6,action:"A_Scream",nextState:767},{sprite:52,frame:3,fullbright:!1,tics:6,action:null,nextState:768},{sprite:52,frame:4,fullbright:!1,tics:6,action:null,nextState:769},{sprite:52,frame:5,fullbright:!1,tics:6,action:null,nextState:770},{sprite:52,frame:6,fullbright:!1,tics:6,action:null,nextState:771},{sprite:52,frame:7,fullbright:!1,tics:6,action:null,nextState:772},{sprite:52,frame:8,fullbright:!1,tics:6,action:null,nextState:773},{sprite:52,frame:9,fullbright:!1,tics:6,action:null,nextState:774},{sprite:52,frame:10,fullbright:!1,tics:6,action:"A_KeenDie",nextState:775},{sprite:52,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:52,frame:12,fullbright:!1,tics:4,action:null,nextState:777},{sprite:52,frame:12,fullbright:!1,tics:8,action:"A_Pain",nextState:763},{sprite:53,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:53,frame:1,fullbright:!1,tics:36,action:"A_BrainPain",nextState:778},{sprite:53,frame:0,fullbright:!1,tics:100,action:"A_BrainScream",nextState:781},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:782},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:783},{sprite:53,frame:0,fullbright:!1,tics:-1,action:"A_BrainDie",nextState:0},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:784},{sprite:51,frame:0,fullbright:!1,tics:181,action:"A_BrainAwake",nextState:786},{sprite:51,frame:0,fullbright:!1,tics:150,action:"A_BrainSpit",nextState:786},{sprite:54,frame:0,fullbright:!0,tics:3,action:"A_SpawnSound",nextState:788},{sprite:54,frame:1,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:789},{sprite:54,frame:2,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:790},{sprite:54,frame:3,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:787},{sprite:32,frame:0,fullbright:!0,tics:4,action:"A_Fire",nextState:792},{sprite:32,frame:1,fullbright:!0,tics:4,action:"A_Fire",nextState:793},{sprite:32,frame:2,fullbright:!0,tics:4,action:"A_Fire",nextState:794},{sprite:32,frame:3,fullbright:!0,tics:4,action:"A_Fire",nextState:795},{sprite:32,frame:4,fullbright:!0,tics:4,action:"A_Fire",nextState:796},{sprite:32,frame:5,fullbright:!0,tics:4,action:"A_Fire",nextState:797},{sprite:32,frame:6,fullbright:!0,tics:4,action:"A_Fire",nextState:798},{sprite:32,frame:7,fullbright:!0,tics:4,action:"A_Fire",nextState:0},{sprite:22,frame:1,fullbright:!0,tics:10,action:null,nextState:800},{sprite:22,frame:2,fullbright:!0,tics:10,action:null,nextState:801},{sprite:22,frame:3,fullbright:!0,tics:10,action:"A_BrainExplode",nextState:0},{sprite:55,frame:0,fullbright:!1,tics:6,action:null,nextState:803},{sprite:55,frame:1,fullbright:!0,tics:7,action:null,nextState:802},{sprite:56,frame:0,fullbright:!1,tics:6,action:null,nextState:805},{sprite:56,frame:1,fullbright:!0,tics:6,action:null,nextState:804},{sprite:57,frame:0,fullbright:!1,tics:6,action:null,nextState:807},{sprite:57,frame:1,fullbright:!1,tics:6,action:null,nextState:806},{sprite:58,frame:0,fullbright:!0,tics:5,action:null,nextState:809},{sprite:58,frame:1,fullbright:!0,tics:5,action:"A_Scream",nextState:810},{sprite:58,frame:2,fullbright:!0,tics:5,action:null,nextState:811},{sprite:58,frame:3,fullbright:!0,tics:10,action:"A_Explode",nextState:812},{sprite:58,frame:4,fullbright:!0,tics:10,action:null,nextState:0},{sprite:59,frame:0,fullbright:!0,tics:4,action:null,nextState:814},{sprite:59,frame:1,fullbright:!0,tics:4,action:null,nextState:815},{sprite:59,frame:2,fullbright:!0,tics:4,action:null,nextState:813},{sprite:60,frame:0,fullbright:!1,tics:6,action:null,nextState:817},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:818},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:819},{sprite:60,frame:3,fullbright:!1,tics:6,action:null,nextState:820},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:821},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:816},{sprite:61,frame:0,fullbright:!1,tics:6,action:null,nextState:823},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:824},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:825},{sprite:61,frame:3,fullbright:!1,tics:6,action:null,nextState:826},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:827},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:822},{sprite:62,frame:0,fullbright:!1,tics:10,action:null,nextState:829},{sprite:62,frame:1,fullbright:!0,tics:10,action:null,nextState:828},{sprite:63,frame:0,fullbright:!1,tics:10,action:null,nextState:831},{sprite:63,frame:1,fullbright:!0,tics:10,action:null,nextState:830},{sprite:64,frame:0,fullbright:!1,tics:10,action:null,nextState:833},{sprite:64,frame:1,fullbright:!0,tics:10,action:null,nextState:832},{sprite:65,frame:0,fullbright:!1,tics:10,action:null,nextState:835},{sprite:65,frame:1,fullbright:!0,tics:10,action:null,nextState:834},{sprite:66,frame:0,fullbright:!1,tics:10,action:null,nextState:837},{sprite:66,frame:1,fullbright:!0,tics:10,action:null,nextState:836},{sprite:67,frame:0,fullbright:!1,tics:10,action:null,nextState:839},{sprite:67,frame:1,fullbright:!0,tics:10,action:null,nextState:838},{sprite:68,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:69,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:70,frame:0,fullbright:!0,tics:6,action:null,nextState:843},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:844},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:845},{sprite:70,frame:3,fullbright:!0,tics:6,action:null,nextState:846},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:847},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:842},{sprite:71,frame:0,fullbright:!0,tics:6,action:null,nextState:849},{sprite:71,frame:1,fullbright:!0,tics:6,action:null,nextState:850},{sprite:71,frame:2,fullbright:!0,tics:6,action:null,nextState:851},{sprite:71,frame:3,fullbright:!0,tics:6,action:null,nextState:848},{sprite:72,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:73,frame:0,fullbright:!0,tics:6,action:null,nextState:854},{sprite:73,frame:1,fullbright:!0,tics:6,action:null,nextState:855},{sprite:73,frame:2,fullbright:!0,tics:6,action:null,nextState:856},{sprite:73,frame:3,fullbright:!0,tics:6,action:null,nextState:853},{sprite:74,frame:0,fullbright:!0,tics:6,action:null,nextState:858},{sprite:74,frame:1,fullbright:!0,tics:6,action:null,nextState:859},{sprite:74,frame:2,fullbright:!0,tics:6,action:null,nextState:860},{sprite:74,frame:3,fullbright:!0,tics:6,action:null,nextState:857},{sprite:75,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:76,frame:0,fullbright:!0,tics:6,action:null,nextState:863},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:864},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:865},{sprite:76,frame:3,fullbright:!0,tics:6,action:null,nextState:866},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:867},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:862},{sprite:77,frame:0,fullbright:!0,tics:6,action:null,nextState:869},{sprite:77,frame:1,fullbright:!1,tics:6,action:null,nextState:868},{sprite:78,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:79,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:80,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:81,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:82,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:83,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:84,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:85,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:86,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:87,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:88,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:89,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:90,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:91,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:92,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:93,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:94,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:95,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:96,frame:0,fullbright:!1,tics:10,action:null,nextState:889},{sprite:96,frame:1,fullbright:!1,tics:15,action:null,nextState:890},{sprite:96,frame:2,fullbright:!1,tics:8,action:null,nextState:891},{sprite:96,frame:1,fullbright:!1,tics:6,action:null,nextState:888},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:18,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:97,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:98,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:99,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:100,frame:0,fullbright:!0,tics:6,action:null,nextState:898},{sprite:100,frame:1,fullbright:!0,tics:6,action:null,nextState:897},{sprite:101,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:102,frame:0,fullbright:!1,tics:6,action:null,nextState:901},{sprite:102,frame:1,fullbright:!1,tics:8,action:null,nextState:900},{sprite:103,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:104,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:105,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:106,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:107,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:108,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:109,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:110,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:111,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:112,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:113,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:114,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:115,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:116,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:117,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:118,frame:0,fullbright:!0,tics:6,action:null,nextState:918},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:919},{sprite:118,frame:2,fullbright:!0,tics:6,action:null,nextState:920},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:917},{sprite:119,frame:0,fullbright:!0,tics:6,action:null,nextState:922},{sprite:119,frame:1,fullbright:!0,tics:6,action:null,nextState:923},{sprite:119,frame:2,fullbright:!0,tics:6,action:null,nextState:921},{sprite:120,frame:0,fullbright:!1,tics:14,action:null,nextState:925},{sprite:120,frame:1,fullbright:!1,tics:14,action:null,nextState:924},{sprite:121,frame:0,fullbright:!0,tics:4,action:null,nextState:927},{sprite:121,frame:1,fullbright:!0,tics:4,action:null,nextState:928},{sprite:121,frame:2,fullbright:!0,tics:4,action:null,nextState:929},{sprite:121,frame:3,fullbright:!0,tics:4,action:null,nextState:926},{sprite:122,frame:0,fullbright:!0,tics:4,action:null,nextState:931},{sprite:122,frame:1,fullbright:!0,tics:4,action:null,nextState:932},{sprite:122,frame:2,fullbright:!0,tics:4,action:null,nextState:933},{sprite:122,frame:3,fullbright:!0,tics:4,action:null,nextState:930},{sprite:123,frame:0,fullbright:!0,tics:4,action:null,nextState:935},{sprite:123,frame:1,fullbright:!0,tics:4,action:null,nextState:936},{sprite:123,frame:2,fullbright:!0,tics:4,action:null,nextState:937},{sprite:123,frame:3,fullbright:!0,tics:4,action:null,nextState:934},{sprite:124,frame:0,fullbright:!0,tics:4,action:null,nextState:939},{sprite:124,frame:1,fullbright:!0,tics:4,action:null,nextState:940},{sprite:124,frame:2,fullbright:!0,tics:4,action:null,nextState:941},{sprite:124,frame:3,fullbright:!0,tics:4,action:null,nextState:938},{sprite:125,frame:0,fullbright:!0,tics:4,action:null,nextState:943},{sprite:125,frame:1,fullbright:!0,tics:4,action:null,nextState:944},{sprite:125,frame:2,fullbright:!0,tics:4,action:null,nextState:945},{sprite:125,frame:3,fullbright:!0,tics:4,action:null,nextState:942},{sprite:126,frame:0,fullbright:!0,tics:4,action:null,nextState:947},{sprite:126,frame:1,fullbright:!0,tics:4,action:null,nextState:948},{sprite:126,frame:2,fullbright:!0,tics:4,action:null,nextState:949},{sprite:126,frame:3,fullbright:!0,tics:4,action:null,nextState:946},{sprite:127,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:128,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:129,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:130,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:131,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:132,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:133,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:134,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:135,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:136,frame:0,fullbright:!0,tics:4,action:null,nextState:960},{sprite:136,frame:1,fullbright:!0,tics:4,action:null,nextState:961},{sprite:136,frame:2,fullbright:!0,tics:4,action:null,nextState:962},{sprite:136,frame:3,fullbright:!0,tics:4,action:null,nextState:959},{sprite:137,frame:0,fullbright:!0,tics:4,action:null,nextState:964},{sprite:137,frame:1,fullbright:!0,tics:4,action:null,nextState:965},{sprite:137,frame:2,fullbright:!0,tics:4,action:null,nextState:966},{sprite:137,frame:3,fullbright:!0,tics:4,action:null,nextState:963}],Re=[{doomedNum:-1,spawnState:149,spawnHealth:100,seeState:150,seeSound:"sfx_None",reactionTime:0,attackSound:"sfx_None",painState:156,painChance:255,painSound:"sfx_plpain",meleeState:0,missileState:154,deathState:158,xdeathState:165,deathSound:"sfx_pldeth",speed:0,radius:1048576,height:3670016,mass:100,damage:0,activeSound:"sfx_None",flags:33557510,raiseState:0},{doomedNum:3004,spawnState:174,spawnHealth:20,seeState:176,seeSound:"sfx_posit1",reactionTime:8,attackSound:"sfx_pistol",painState:187,painChance:200,painSound:"sfx_popain",meleeState:0,missileState:184,deathState:189,xdeathState:194,deathSound:"sfx_podth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:203},{doomedNum:9,spawnState:207,spawnHealth:30,seeState:209,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:220,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:217,deathState:222,xdeathState:227,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:236},{doomedNum:64,spawnState:241,spawnHealth:700,seeState:243,seeSound:"sfx_vilsit",reactionTime:8,attackSound:"0",painState:269,painChance:10,painSound:"sfx_vipain",meleeState:0,missileState:255,deathState:271,xdeathState:0,deathSound:"sfx_vildth",speed:15,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_vilact",flags:4194310,raiseState:0},{doomedNum:-1,spawnState:281,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:66,spawnState:321,spawnHealth:300,seeState:323,seeSound:"sfx_skesit",reactionTime:8,attackSound:"0",painState:343,painChance:100,painSound:"sfx_popain",meleeState:335,missileState:339,deathState:345,xdeathState:0,deathSound:"sfx_skedth",speed:10,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_skeact",flags:4194310,raiseState:351},{doomedNum:-1,spawnState:316,spawnHealth:1e3,seeState:0,seeSound:"sfx_skeatk",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:318,xdeathState:0,deathSound:"sfx_barexp",speed:655360,radius:720896,height:524288,mass:100,damage:10,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:311,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:67,spawnState:362,spawnHealth:600,seeState:364,seeSound:"sfx_mansit",reactionTime:8,attackSound:"0",painState:386,painChance:80,painSound:"sfx_mnpain",meleeState:0,missileState:376,deathState:388,xdeathState:0,deathSound:"sfx_mandth",speed:8,radius:3145728,height:4194304,mass:1e3,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:398},{doomedNum:-1,spawnState:357,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:359,xdeathState:0,deathSound:"sfx_firxpl",speed:1310720,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:65,spawnState:406,spawnHealth:70,seeState:408,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:420,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:416,deathState:422,xdeathState:429,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:435},{doomedNum:3001,spawnState:442,spawnHealth:60,seeState:444,seeSound:"sfx_bgsit1",reactionTime:8,attackSound:"0",painState:455,painChance:200,painSound:"sfx_popain",meleeState:452,missileState:452,deathState:457,xdeathState:462,deathSound:"sfx_bgdth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_bgact",flags:4194310,raiseState:470},{doomedNum:3002,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:496},{doomedNum:58,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4456454,raiseState:496},{doomedNum:3005,spawnState:502,spawnHealth:400,seeState:503,seeSound:"sfx_cacsit",reactionTime:8,attackSound:"0",painState:507,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:504,deathState:510,xdeathState:0,deathSound:"sfx_cacdth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:516},{doomedNum:3003,spawnState:527,spawnHealth:1e3,seeState:529,seeSound:"sfx_brssit",reactionTime:8,attackSound:"0",painState:540,painChance:50,painSound:"sfx_dmpain",meleeState:537,missileState:537,deathState:542,xdeathState:0,deathSound:"sfx_brsdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:549},{doomedNum:-1,spawnState:522,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:524,xdeathState:0,deathSound:"sfx_firxpl",speed:983040,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:69,spawnState:556,spawnHealth:500,seeState:558,seeSound:"sfx_kntsit",reactionTime:8,attackSound:"0",painState:569,painChance:50,painSound:"sfx_dmpain",meleeState:566,missileState:566,deathState:571,xdeathState:0,deathSound:"sfx_kntdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:578},{doomedNum:3006,spawnState:585,spawnHealth:100,seeState:587,seeSound:"0",reactionTime:8,attackSound:"sfx_sklatk",painState:593,painChance:256,painSound:"sfx_dmpain",meleeState:0,missileState:589,deathState:595,xdeathState:0,deathSound:"sfx_firxpl",speed:8,radius:1048576,height:3670016,mass:50,damage:3,activeSound:"sfx_dmact",flags:16902,raiseState:0},{doomedNum:7,spawnState:601,spawnHealth:3e3,seeState:603,seeSound:"sfx_spisit",reactionTime:8,attackSound:"sfx_shotgn",painState:619,painChance:40,painSound:"sfx_dmpain",meleeState:0,missileState:615,deathState:621,xdeathState:0,deathSound:"sfx_spidth",speed:12,radius:8388608,height:6553600,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:68,spawnState:632,spawnHealth:500,seeState:634,seeSound:"sfx_bspsit",reactionTime:8,attackSound:"0",painState:651,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:647,deathState:653,xdeathState:0,deathSound:"sfx_bspdth",speed:12,radius:4194304,height:4194304,mass:600,damage:0,activeSound:"sfx_bspact",flags:4194310,raiseState:660},{doomedNum:16,spawnState:674,spawnHealth:4e3,seeState:676,seeSound:"sfx_cybsit",reactionTime:8,attackSound:"0",painState:690,painChance:20,painSound:"sfx_dmpain",meleeState:0,missileState:684,deathState:691,xdeathState:0,deathSound:"sfx_cybdth",speed:16,radius:2621440,height:7208960,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:71,spawnState:701,spawnHealth:400,seeState:702,seeSound:"sfx_pesit",reactionTime:8,attackSound:"0",painState:712,painChance:128,painSound:"sfx_pepain",meleeState:0,missileState:708,deathState:714,xdeathState:0,deathSound:"sfx_pedth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:720},{doomedNum:84,spawnState:726,spawnHealth:50,seeState:728,seeSound:"sfx_sssit",reactionTime:8,attackSound:"0",painState:742,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:736,deathState:744,xdeathState:749,deathSound:"sfx_ssdth",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:758},{doomedNum:72,spawnState:763,spawnHealth:100,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:776,painChance:256,painSound:"sfx_keenpn",meleeState:0,missileState:0,deathState:764,xdeathState:0,deathSound:"sfx_keendt",speed:0,radius:1048576,height:4718592,mass:1e7,damage:0,activeSound:"sfx_None",flags:4195078,raiseState:0},{doomedNum:88,spawnState:778,spawnHealth:250,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:779,painChance:255,painSound:"sfx_bospn",meleeState:0,missileState:0,deathState:780,xdeathState:0,deathSound:"sfx_bosdth",speed:0,radius:1048576,height:1048576,mass:1e7,damage:0,activeSound:"sfx_None",flags:6,raiseState:0},{doomedNum:89,spawnState:784,spawnHealth:1e3,seeState:785,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:87,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:787,spawnHealth:1e3,seeState:0,seeSound:"sfx_bospit",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:2097152,mass:100,damage:3,activeSound:"sfx_None",flags:71184,raiseState:0},{doomedNum:-1,spawnState:791,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2035,spawnState:806,spawnHealth:20,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:808,xdeathState:0,deathSound:"sfx_barexp",speed:0,radius:655360,height:2752512,mass:100,damage:0,activeSound:"sfx_None",flags:524294,raiseState:0},{doomedNum:-1,spawnState:97,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:99,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:3,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:102,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:104,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:114,spawnHealth:1e3,seeState:0,seeSound:"sfx_rlaunc",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:127,xdeathState:0,deathSound:"sfx_barexp",speed:1310720,radius:720896,height:524288,mass:100,damage:20,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:107,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:109,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:115,spawnHealth:1e3,seeState:0,seeSound:"0",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:117,xdeathState:0,deathSound:"sfx_rxplod",speed:1638400,radius:851968,height:524288,mass:100,damage:100,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:667,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:669,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:93,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:90,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:-1,spawnState:130,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:142,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:14,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:123,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2018,spawnState:802,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2019,spawnState:804,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2014,spawnState:816,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2015,spawnState:822,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:5,spawnState:828,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:13,spawnState:830,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:6,spawnState:832,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:39,spawnState:838,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:38,spawnState:836,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:40,spawnState:834,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:2011,spawnState:840,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2012,spawnState:841,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2013,spawnState:842,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2022,spawnState:848,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2023,spawnState:852,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2024,spawnState:853,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2025,spawnState:861,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2026,spawnState:862,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2045,spawnState:868,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:83,spawnState:857,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2007,spawnState:870,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2048,spawnState:871,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2010,spawnState:872,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2046,spawnState:873,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2047,spawnState:874,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:17,spawnState:875,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2008,spawnState:876,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2049,spawnState:877,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:8,spawnState:878,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2006,spawnState:879,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2002,spawnState:880,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2005,spawnState:881,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2003,spawnState:882,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2004,spawnState:883,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2001,spawnState:884,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:82,spawnState:885,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:85,spawnState:959,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:86,spawnState:963,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:2028,spawnState:886,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:30,spawnState:907,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:31,spawnState:908,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:32,spawnState:909,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:33,spawnState:910,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:37,spawnState:913,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:36,spawnState:924,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:41,spawnState:917,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:42,spawnState:921,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:43,spawnState:914,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:44,spawnState:926,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:45,spawnState:930,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:46,spawnState:934,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:55,spawnState:938,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:56,spawnState:942,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:57,spawnState:946,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:47,spawnState:906,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:48,spawnState:916,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:34,spawnState:911,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:35,spawnState:912,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:49,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:50,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:51,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:52,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:53,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:59,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:60,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:61,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:62,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:63,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:22,spawnState:515,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:15,spawnState:164,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:18,spawnState:193,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:21,spawnState:495,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:23,spawnState:600,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:20,spawnState:461,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:19,spawnState:226,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:10,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:12,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:28,spawnState:894,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:24,spawnState:895,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:27,spawnState:896,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:29,spawnState:897,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:25,spawnState:899,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:26,spawnState:900,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:54,spawnState:915,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:2097152,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:70,spawnState:813,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:73,spawnState:950,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:74,spawnState:951,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:75,spawnState:952,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:76,spawnState:953,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:77,spawnState:954,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:78,spawnState:955,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:79,spawnState:956,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:80,spawnState:957,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:81,spawnState:958,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0}],xl=new Map(Re.map((e,t)=>[e.doomedNum,t]).filter(([e])=>e>=0)),rt={S_NULL:0,S_LIGHTDONE:1,S_PUNCH:2,S_PUNCHDOWN:3,S_PUNCHUP:4,S_PUNCH1:5,S_PUNCH2:6,S_PUNCH3:7,S_PUNCH4:8,S_PUNCH5:9,S_PISTOL:10,S_PISTOLDOWN:11,S_PISTOLUP:12,S_PISTOL1:13,S_PISTOL2:14,S_PISTOL3:15,S_PISTOL4:16,S_PISTOLFLASH:17,S_SGUN:18,S_SGUNDOWN:19,S_SGUNUP:20,S_SGUN1:21,S_SGUN2:22,S_SGUN3:23,S_SGUN4:24,S_SGUN5:25,S_SGUN6:26,S_SGUN7:27,S_SGUN8:28,S_SGUN9:29,S_SGUNFLASH1:30,S_SGUNFLASH2:31,S_DSGUN:32,S_DSGUNDOWN:33,S_DSGUNUP:34,S_DSGUN1:35,S_DSGUN2:36,S_DSGUN3:37,S_DSGUN4:38,S_DSGUN5:39,S_DSGUN6:40,S_DSGUN7:41,S_DSGUN8:42,S_DSGUN9:43,S_DSGUN10:44,S_DSNR1:45,S_DSNR2:46,S_DSGUNFLASH1:47,S_DSGUNFLASH2:48,S_CHAIN:49,S_CHAINDOWN:50,S_CHAINUP:51,S_CHAIN1:52,S_CHAIN2:53,S_CHAIN3:54,S_CHAINFLASH1:55,S_CHAINFLASH2:56,S_MISSILE:57,S_MISSILEDOWN:58,S_MISSILEUP:59,S_MISSILE1:60,S_MISSILE2:61,S_MISSILE3:62,S_MISSILEFLASH1:63,S_MISSILEFLASH2:64,S_MISSILEFLASH3:65,S_MISSILEFLASH4:66,S_SAW:67,S_SAWB:68,S_SAWDOWN:69,S_SAWUP:70,S_SAW1:71,S_SAW2:72,S_SAW3:73,S_PLASMA:74,S_PLASMADOWN:75,S_PLASMAUP:76,S_PLASMA1:77,S_PLASMA2:78,S_PLASMAFLASH1:79,S_PLASMAFLASH2:80,S_BFG:81,S_BFGDOWN:82,S_BFGUP:83,S_BFG1:84,S_BFG2:85,S_BFG3:86,S_BFG4:87,S_BFGFLASH1:88,S_BFGFLASH2:89,S_BLOOD1:90,S_BLOOD2:91,S_BLOOD3:92,S_PUFF1:93,S_PUFF2:94,S_PUFF3:95,S_PUFF4:96,S_TBALL1:97,S_TBALL2:98,S_TBALLX1:99,S_TBALLX2:100,S_TBALLX3:101,S_RBALL1:102,S_RBALL2:103,S_RBALLX1:104,S_RBALLX2:105,S_RBALLX3:106,S_PLASBALL:107,S_PLASBALL2:108,S_PLASEXP:109,S_PLASEXP2:110,S_PLASEXP3:111,S_PLASEXP4:112,S_PLASEXP5:113,S_ROCKET:114,S_BFGSHOT:115,S_BFGSHOT2:116,S_BFGLAND:117,S_BFGLAND2:118,S_BFGLAND3:119,S_BFGLAND4:120,S_BFGLAND5:121,S_BFGLAND6:122,S_BFGEXP:123,S_BFGEXP2:124,S_BFGEXP3:125,S_BFGEXP4:126,S_EXPLODE1:127,S_EXPLODE2:128,S_EXPLODE3:129,S_TFOG:130,S_TFOG01:131,S_TFOG02:132,S_TFOG2:133,S_TFOG3:134,S_TFOG4:135,S_TFOG5:136,S_TFOG6:137,S_TFOG7:138,S_TFOG8:139,S_TFOG9:140,S_TFOG10:141,S_IFOG:142,S_IFOG01:143,S_IFOG02:144,S_IFOG2:145,S_IFOG3:146,S_IFOG4:147,S_IFOG5:148,S_PLAY:149,S_PLAY_RUN1:150,S_PLAY_RUN2:151,S_PLAY_RUN3:152,S_PLAY_RUN4:153,S_PLAY_ATK1:154,S_PLAY_ATK2:155,S_PLAY_PAIN:156,S_PLAY_PAIN2:157,S_PLAY_DIE1:158,S_PLAY_DIE2:159,S_PLAY_DIE3:160,S_PLAY_DIE4:161,S_PLAY_DIE5:162,S_PLAY_DIE6:163,S_PLAY_DIE7:164,S_PLAY_XDIE1:165,S_PLAY_XDIE2:166,S_PLAY_XDIE3:167,S_PLAY_XDIE4:168,S_PLAY_XDIE5:169,S_PLAY_XDIE6:170,S_PLAY_XDIE7:171,S_PLAY_XDIE8:172,S_PLAY_XDIE9:173,S_POSS_STND:174,S_POSS_STND2:175,S_POSS_RUN1:176,S_POSS_RUN2:177,S_POSS_RUN3:178,S_POSS_RUN4:179,S_POSS_RUN5:180,S_POSS_RUN6:181,S_POSS_RUN7:182,S_POSS_RUN8:183,S_POSS_ATK1:184,S_POSS_ATK2:185,S_POSS_ATK3:186,S_POSS_PAIN:187,S_POSS_PAIN2:188,S_POSS_DIE1:189,S_POSS_DIE2:190,S_POSS_DIE3:191,S_POSS_DIE4:192,S_POSS_DIE5:193,S_POSS_XDIE1:194,S_POSS_XDIE2:195,S_POSS_XDIE3:196,S_POSS_XDIE4:197,S_POSS_XDIE5:198,S_POSS_XDIE6:199,S_POSS_XDIE7:200,S_POSS_XDIE8:201,S_POSS_XDIE9:202,S_POSS_RAISE1:203,S_POSS_RAISE2:204,S_POSS_RAISE3:205,S_POSS_RAISE4:206,S_SPOS_STND:207,S_SPOS_STND2:208,S_SPOS_RUN1:209,S_SPOS_RUN2:210,S_SPOS_RUN3:211,S_SPOS_RUN4:212,S_SPOS_RUN5:213,S_SPOS_RUN6:214,S_SPOS_RUN7:215,S_SPOS_RUN8:216,S_SPOS_ATK1:217,S_SPOS_ATK2:218,S_SPOS_ATK3:219,S_SPOS_PAIN:220,S_SPOS_PAIN2:221,S_SPOS_DIE1:222,S_SPOS_DIE2:223,S_SPOS_DIE3:224,S_SPOS_DIE4:225,S_SPOS_DIE5:226,S_SPOS_XDIE1:227,S_SPOS_XDIE2:228,S_SPOS_XDIE3:229,S_SPOS_XDIE4:230,S_SPOS_XDIE5:231,S_SPOS_XDIE6:232,S_SPOS_XDIE7:233,S_SPOS_XDIE8:234,S_SPOS_XDIE9:235,S_SPOS_RAISE1:236,S_SPOS_RAISE2:237,S_SPOS_RAISE3:238,S_SPOS_RAISE4:239,S_SPOS_RAISE5:240,S_VILE_STND:241,S_VILE_STND2:242,S_VILE_RUN1:243,S_VILE_RUN2:244,S_VILE_RUN3:245,S_VILE_RUN4:246,S_VILE_RUN5:247,S_VILE_RUN6:248,S_VILE_RUN7:249,S_VILE_RUN8:250,S_VILE_RUN9:251,S_VILE_RUN10:252,S_VILE_RUN11:253,S_VILE_RUN12:254,S_VILE_ATK1:255,S_VILE_ATK2:256,S_VILE_ATK3:257,S_VILE_ATK4:258,S_VILE_ATK5:259,S_VILE_ATK6:260,S_VILE_ATK7:261,S_VILE_ATK8:262,S_VILE_ATK9:263,S_VILE_ATK10:264,S_VILE_ATK11:265,S_VILE_HEAL1:266,S_VILE_HEAL2:267,S_VILE_HEAL3:268,S_VILE_PAIN:269,S_VILE_PAIN2:270,S_VILE_DIE1:271,S_VILE_DIE2:272,S_VILE_DIE3:273,S_VILE_DIE4:274,S_VILE_DIE5:275,S_VILE_DIE6:276,S_VILE_DIE7:277,S_VILE_DIE8:278,S_VILE_DIE9:279,S_VILE_DIE10:280,S_FIRE1:281,S_FIRE2:282,S_FIRE3:283,S_FIRE4:284,S_FIRE5:285,S_FIRE6:286,S_FIRE7:287,S_FIRE8:288,S_FIRE9:289,S_FIRE10:290,S_FIRE11:291,S_FIRE12:292,S_FIRE13:293,S_FIRE14:294,S_FIRE15:295,S_FIRE16:296,S_FIRE17:297,S_FIRE18:298,S_FIRE19:299,S_FIRE20:300,S_FIRE21:301,S_FIRE22:302,S_FIRE23:303,S_FIRE24:304,S_FIRE25:305,S_FIRE26:306,S_FIRE27:307,S_FIRE28:308,S_FIRE29:309,S_FIRE30:310,S_SMOKE1:311,S_SMOKE2:312,S_SMOKE3:313,S_SMOKE4:314,S_SMOKE5:315,S_TRACER:316,S_TRACER2:317,S_TRACEEXP1:318,S_TRACEEXP2:319,S_TRACEEXP3:320,S_SKEL_STND:321,S_SKEL_STND2:322,S_SKEL_RUN1:323,S_SKEL_RUN2:324,S_SKEL_RUN3:325,S_SKEL_RUN4:326,S_SKEL_RUN5:327,S_SKEL_RUN6:328,S_SKEL_RUN7:329,S_SKEL_RUN8:330,S_SKEL_RUN9:331,S_SKEL_RUN10:332,S_SKEL_RUN11:333,S_SKEL_RUN12:334,S_SKEL_FIST1:335,S_SKEL_FIST2:336,S_SKEL_FIST3:337,S_SKEL_FIST4:338,S_SKEL_MISS1:339,S_SKEL_MISS2:340,S_SKEL_MISS3:341,S_SKEL_MISS4:342,S_SKEL_PAIN:343,S_SKEL_PAIN2:344,S_SKEL_DIE1:345,S_SKEL_DIE2:346,S_SKEL_DIE3:347,S_SKEL_DIE4:348,S_SKEL_DIE5:349,S_SKEL_DIE6:350,S_SKEL_RAISE1:351,S_SKEL_RAISE2:352,S_SKEL_RAISE3:353,S_SKEL_RAISE4:354,S_SKEL_RAISE5:355,S_SKEL_RAISE6:356,S_FATSHOT1:357,S_FATSHOT2:358,S_FATSHOTX1:359,S_FATSHOTX2:360,S_FATSHOTX3:361,S_FATT_STND:362,S_FATT_STND2:363,S_FATT_RUN1:364,S_FATT_RUN2:365,S_FATT_RUN3:366,S_FATT_RUN4:367,S_FATT_RUN5:368,S_FATT_RUN6:369,S_FATT_RUN7:370,S_FATT_RUN8:371,S_FATT_RUN9:372,S_FATT_RUN10:373,S_FATT_RUN11:374,S_FATT_RUN12:375,S_FATT_ATK1:376,S_FATT_ATK2:377,S_FATT_ATK3:378,S_FATT_ATK4:379,S_FATT_ATK5:380,S_FATT_ATK6:381,S_FATT_ATK7:382,S_FATT_ATK8:383,S_FATT_ATK9:384,S_FATT_ATK10:385,S_FATT_PAIN:386,S_FATT_PAIN2:387,S_FATT_DIE1:388,S_FATT_DIE2:389,S_FATT_DIE3:390,S_FATT_DIE4:391,S_FATT_DIE5:392,S_FATT_DIE6:393,S_FATT_DIE7:394,S_FATT_DIE8:395,S_FATT_DIE9:396,S_FATT_DIE10:397,S_FATT_RAISE1:398,S_FATT_RAISE2:399,S_FATT_RAISE3:400,S_FATT_RAISE4:401,S_FATT_RAISE5:402,S_FATT_RAISE6:403,S_FATT_RAISE7:404,S_FATT_RAISE8:405,S_CPOS_STND:406,S_CPOS_STND2:407,S_CPOS_RUN1:408,S_CPOS_RUN2:409,S_CPOS_RUN3:410,S_CPOS_RUN4:411,S_CPOS_RUN5:412,S_CPOS_RUN6:413,S_CPOS_RUN7:414,S_CPOS_RUN8:415,S_CPOS_ATK1:416,S_CPOS_ATK2:417,S_CPOS_ATK3:418,S_CPOS_ATK4:419,S_CPOS_PAIN:420,S_CPOS_PAIN2:421,S_CPOS_DIE1:422,S_CPOS_DIE2:423,S_CPOS_DIE3:424,S_CPOS_DIE4:425,S_CPOS_DIE5:426,S_CPOS_DIE6:427,S_CPOS_DIE7:428,S_CPOS_XDIE1:429,S_CPOS_XDIE2:430,S_CPOS_XDIE3:431,S_CPOS_XDIE4:432,S_CPOS_XDIE5:433,S_CPOS_XDIE6:434,S_CPOS_RAISE1:435,S_CPOS_RAISE2:436,S_CPOS_RAISE3:437,S_CPOS_RAISE4:438,S_CPOS_RAISE5:439,S_CPOS_RAISE6:440,S_CPOS_RAISE7:441,S_TROO_STND:442,S_TROO_STND2:443,S_TROO_RUN1:444,S_TROO_RUN2:445,S_TROO_RUN3:446,S_TROO_RUN4:447,S_TROO_RUN5:448,S_TROO_RUN6:449,S_TROO_RUN7:450,S_TROO_RUN8:451,S_TROO_ATK1:452,S_TROO_ATK2:453,S_TROO_ATK3:454,S_TROO_PAIN:455,S_TROO_PAIN2:456,S_TROO_DIE1:457,S_TROO_DIE2:458,S_TROO_DIE3:459,S_TROO_DIE4:460,S_TROO_DIE5:461,S_TROO_XDIE1:462,S_TROO_XDIE2:463,S_TROO_XDIE3:464,S_TROO_XDIE4:465,S_TROO_XDIE5:466,S_TROO_XDIE6:467,S_TROO_XDIE7:468,S_TROO_XDIE8:469,S_TROO_RAISE1:470,S_TROO_RAISE2:471,S_TROO_RAISE3:472,S_TROO_RAISE4:473,S_TROO_RAISE5:474,S_SARG_STND:475,S_SARG_STND2:476,S_SARG_RUN1:477,S_SARG_RUN2:478,S_SARG_RUN3:479,S_SARG_RUN4:480,S_SARG_RUN5:481,S_SARG_RUN6:482,S_SARG_RUN7:483,S_SARG_RUN8:484,S_SARG_ATK1:485,S_SARG_ATK2:486,S_SARG_ATK3:487,S_SARG_PAIN:488,S_SARG_PAIN2:489,S_SARG_DIE1:490,S_SARG_DIE2:491,S_SARG_DIE3:492,S_SARG_DIE4:493,S_SARG_DIE5:494,S_SARG_DIE6:495,S_SARG_RAISE1:496,S_SARG_RAISE2:497,S_SARG_RAISE3:498,S_SARG_RAISE4:499,S_SARG_RAISE5:500,S_SARG_RAISE6:501,S_HEAD_STND:502,S_HEAD_RUN1:503,S_HEAD_ATK1:504,S_HEAD_ATK2:505,S_HEAD_ATK3:506,S_HEAD_PAIN:507,S_HEAD_PAIN2:508,S_HEAD_PAIN3:509,S_HEAD_DIE1:510,S_HEAD_DIE2:511,S_HEAD_DIE3:512,S_HEAD_DIE4:513,S_HEAD_DIE5:514,S_HEAD_DIE6:515,S_HEAD_RAISE1:516,S_HEAD_RAISE2:517,S_HEAD_RAISE3:518,S_HEAD_RAISE4:519,S_HEAD_RAISE5:520,S_HEAD_RAISE6:521,S_BRBALL1:522,S_BRBALL2:523,S_BRBALLX1:524,S_BRBALLX2:525,S_BRBALLX3:526,S_BOSS_STND:527,S_BOSS_STND2:528,S_BOSS_RUN1:529,S_BOSS_RUN2:530,S_BOSS_RUN3:531,S_BOSS_RUN4:532,S_BOSS_RUN5:533,S_BOSS_RUN6:534,S_BOSS_RUN7:535,S_BOSS_RUN8:536,S_BOSS_ATK1:537,S_BOSS_ATK2:538,S_BOSS_ATK3:539,S_BOSS_PAIN:540,S_BOSS_PAIN2:541,S_BOSS_DIE1:542,S_BOSS_DIE2:543,S_BOSS_DIE3:544,S_BOSS_DIE4:545,S_BOSS_DIE5:546,S_BOSS_DIE6:547,S_BOSS_DIE7:548,S_BOSS_RAISE1:549,S_BOSS_RAISE2:550,S_BOSS_RAISE3:551,S_BOSS_RAISE4:552,S_BOSS_RAISE5:553,S_BOSS_RAISE6:554,S_BOSS_RAISE7:555,S_BOS2_STND:556,S_BOS2_STND2:557,S_BOS2_RUN1:558,S_BOS2_RUN2:559,S_BOS2_RUN3:560,S_BOS2_RUN4:561,S_BOS2_RUN5:562,S_BOS2_RUN6:563,S_BOS2_RUN7:564,S_BOS2_RUN8:565,S_BOS2_ATK1:566,S_BOS2_ATK2:567,S_BOS2_ATK3:568,S_BOS2_PAIN:569,S_BOS2_PAIN2:570,S_BOS2_DIE1:571,S_BOS2_DIE2:572,S_BOS2_DIE3:573,S_BOS2_DIE4:574,S_BOS2_DIE5:575,S_BOS2_DIE6:576,S_BOS2_DIE7:577,S_BOS2_RAISE1:578,S_BOS2_RAISE2:579,S_BOS2_RAISE3:580,S_BOS2_RAISE4:581,S_BOS2_RAISE5:582,S_BOS2_RAISE6:583,S_BOS2_RAISE7:584,S_SKULL_STND:585,S_SKULL_STND2:586,S_SKULL_RUN1:587,S_SKULL_RUN2:588,S_SKULL_ATK1:589,S_SKULL_ATK2:590,S_SKULL_ATK3:591,S_SKULL_ATK4:592,S_SKULL_PAIN:593,S_SKULL_PAIN2:594,S_SKULL_DIE1:595,S_SKULL_DIE2:596,S_SKULL_DIE3:597,S_SKULL_DIE4:598,S_SKULL_DIE5:599,S_SKULL_DIE6:600,S_SPID_STND:601,S_SPID_STND2:602,S_SPID_RUN1:603,S_SPID_RUN2:604,S_SPID_RUN3:605,S_SPID_RUN4:606,S_SPID_RUN5:607,S_SPID_RUN6:608,S_SPID_RUN7:609,S_SPID_RUN8:610,S_SPID_RUN9:611,S_SPID_RUN10:612,S_SPID_RUN11:613,S_SPID_RUN12:614,S_SPID_ATK1:615,S_SPID_ATK2:616,S_SPID_ATK3:617,S_SPID_ATK4:618,S_SPID_PAIN:619,S_SPID_PAIN2:620,S_SPID_DIE1:621,S_SPID_DIE2:622,S_SPID_DIE3:623,S_SPID_DIE4:624,S_SPID_DIE5:625,S_SPID_DIE6:626,S_SPID_DIE7:627,S_SPID_DIE8:628,S_SPID_DIE9:629,S_SPID_DIE10:630,S_SPID_DIE11:631,S_BSPI_STND:632,S_BSPI_STND2:633,S_BSPI_SIGHT:634,S_BSPI_RUN1:635,S_BSPI_RUN2:636,S_BSPI_RUN3:637,S_BSPI_RUN4:638,S_BSPI_RUN5:639,S_BSPI_RUN6:640,S_BSPI_RUN7:641,S_BSPI_RUN8:642,S_BSPI_RUN9:643,S_BSPI_RUN10:644,S_BSPI_RUN11:645,S_BSPI_RUN12:646,S_BSPI_ATK1:647,S_BSPI_ATK2:648,S_BSPI_ATK3:649,S_BSPI_ATK4:650,S_BSPI_PAIN:651,S_BSPI_PAIN2:652,S_BSPI_DIE1:653,S_BSPI_DIE2:654,S_BSPI_DIE3:655,S_BSPI_DIE4:656,S_BSPI_DIE5:657,S_BSPI_DIE6:658,S_BSPI_DIE7:659,S_BSPI_RAISE1:660,S_BSPI_RAISE2:661,S_BSPI_RAISE3:662,S_BSPI_RAISE4:663,S_BSPI_RAISE5:664,S_BSPI_RAISE6:665,S_BSPI_RAISE7:666,S_ARACH_PLAZ:667,S_ARACH_PLAZ2:668,S_ARACH_PLEX:669,S_ARACH_PLEX2:670,S_ARACH_PLEX3:671,S_ARACH_PLEX4:672,S_ARACH_PLEX5:673,S_CYBER_STND:674,S_CYBER_STND2:675,S_CYBER_RUN1:676,S_CYBER_RUN2:677,S_CYBER_RUN3:678,S_CYBER_RUN4:679,S_CYBER_RUN5:680,S_CYBER_RUN6:681,S_CYBER_RUN7:682,S_CYBER_RUN8:683,S_CYBER_ATK1:684,S_CYBER_ATK2:685,S_CYBER_ATK3:686,S_CYBER_ATK4:687,S_CYBER_ATK5:688,S_CYBER_ATK6:689,S_CYBER_PAIN:690,S_CYBER_DIE1:691,S_CYBER_DIE2:692,S_CYBER_DIE3:693,S_CYBER_DIE4:694,S_CYBER_DIE5:695,S_CYBER_DIE6:696,S_CYBER_DIE7:697,S_CYBER_DIE8:698,S_CYBER_DIE9:699,S_CYBER_DIE10:700,S_PAIN_STND:701,S_PAIN_RUN1:702,S_PAIN_RUN2:703,S_PAIN_RUN3:704,S_PAIN_RUN4:705,S_PAIN_RUN5:706,S_PAIN_RUN6:707,S_PAIN_ATK1:708,S_PAIN_ATK2:709,S_PAIN_ATK3:710,S_PAIN_ATK4:711,S_PAIN_PAIN:712,S_PAIN_PAIN2:713,S_PAIN_DIE1:714,S_PAIN_DIE2:715,S_PAIN_DIE3:716,S_PAIN_DIE4:717,S_PAIN_DIE5:718,S_PAIN_DIE6:719,S_PAIN_RAISE1:720,S_PAIN_RAISE2:721,S_PAIN_RAISE3:722,S_PAIN_RAISE4:723,S_PAIN_RAISE5:724,S_PAIN_RAISE6:725,S_SSWV_STND:726,S_SSWV_STND2:727,S_SSWV_RUN1:728,S_SSWV_RUN2:729,S_SSWV_RUN3:730,S_SSWV_RUN4:731,S_SSWV_RUN5:732,S_SSWV_RUN6:733,S_SSWV_RUN7:734,S_SSWV_RUN8:735,S_SSWV_ATK1:736,S_SSWV_ATK2:737,S_SSWV_ATK3:738,S_SSWV_ATK4:739,S_SSWV_ATK5:740,S_SSWV_ATK6:741,S_SSWV_PAIN:742,S_SSWV_PAIN2:743,S_SSWV_DIE1:744,S_SSWV_DIE2:745,S_SSWV_DIE3:746,S_SSWV_DIE4:747,S_SSWV_DIE5:748,S_SSWV_XDIE1:749,S_SSWV_XDIE2:750,S_SSWV_XDIE3:751,S_SSWV_XDIE4:752,S_SSWV_XDIE5:753,S_SSWV_XDIE6:754,S_SSWV_XDIE7:755,S_SSWV_XDIE8:756,S_SSWV_XDIE9:757,S_SSWV_RAISE1:758,S_SSWV_RAISE2:759,S_SSWV_RAISE3:760,S_SSWV_RAISE4:761,S_SSWV_RAISE5:762,S_KEENSTND:763,S_COMMKEEN:764,S_COMMKEEN2:765,S_COMMKEEN3:766,S_COMMKEEN4:767,S_COMMKEEN5:768,S_COMMKEEN6:769,S_COMMKEEN7:770,S_COMMKEEN8:771,S_COMMKEEN9:772,S_COMMKEEN10:773,S_COMMKEEN11:774,S_COMMKEEN12:775,S_KEENPAIN:776,S_KEENPAIN2:777,S_BRAIN:778,S_BRAIN_PAIN:779,S_BRAIN_DIE1:780,S_BRAIN_DIE2:781,S_BRAIN_DIE3:782,S_BRAIN_DIE4:783,S_BRAINEYE:784,S_BRAINEYESEE:785,S_BRAINEYE1:786,S_SPAWN1:787,S_SPAWN2:788,S_SPAWN3:789,S_SPAWN4:790,S_SPAWNFIRE1:791,S_SPAWNFIRE2:792,S_SPAWNFIRE3:793,S_SPAWNFIRE4:794,S_SPAWNFIRE5:795,S_SPAWNFIRE6:796,S_SPAWNFIRE7:797,S_SPAWNFIRE8:798,S_BRAINEXPLODE1:799,S_BRAINEXPLODE2:800,S_BRAINEXPLODE3:801,S_ARM1:802,S_ARM1A:803,S_ARM2:804,S_ARM2A:805,S_BAR1:806,S_BAR2:807,S_BEXP:808,S_BEXP2:809,S_BEXP3:810,S_BEXP4:811,S_BEXP5:812,S_BBAR1:813,S_BBAR2:814,S_BBAR3:815,S_BON1:816,S_BON1A:817,S_BON1B:818,S_BON1C:819,S_BON1D:820,S_BON1E:821,S_BON2:822,S_BON2A:823,S_BON2B:824,S_BON2C:825,S_BON2D:826,S_BON2E:827,S_BKEY:828,S_BKEY2:829,S_RKEY:830,S_RKEY2:831,S_YKEY:832,S_YKEY2:833,S_BSKULL:834,S_BSKULL2:835,S_RSKULL:836,S_RSKULL2:837,S_YSKULL:838,S_YSKULL2:839,S_STIM:840,S_MEDI:841,S_SOUL:842,S_SOUL2:843,S_SOUL3:844,S_SOUL4:845,S_SOUL5:846,S_SOUL6:847,S_PINV:848,S_PINV2:849,S_PINV3:850,S_PINV4:851,S_PSTR:852,S_PINS:853,S_PINS2:854,S_PINS3:855,S_PINS4:856,S_MEGA:857,S_MEGA2:858,S_MEGA3:859,S_MEGA4:860,S_SUIT:861,S_PMAP:862,S_PMAP2:863,S_PMAP3:864,S_PMAP4:865,S_PMAP5:866,S_PMAP6:867,S_PVIS:868,S_PVIS2:869,S_CLIP:870,S_AMMO:871,S_ROCK:872,S_BROK:873,S_CELL:874,S_CELP:875,S_SHEL:876,S_SBOX:877,S_BPAK:878,S_BFUG:879,S_MGUN:880,S_CSAW:881,S_LAUN:882,S_PLAS:883,S_SHOT:884,S_SHOT2:885,S_COLU:886,S_STALAG:887,S_BLOODYTWITCH:888,S_BLOODYTWITCH2:889,S_BLOODYTWITCH3:890,S_BLOODYTWITCH4:891,S_DEADTORSO:892,S_DEADBOTTOM:893,S_HEADSONSTICK:894,S_GIBS:895,S_HEADONASTICK:896,S_HEADCANDLES:897,S_HEADCANDLES2:898,S_DEADSTICK:899,S_LIVESTICK:900,S_LIVESTICK2:901,S_MEAT2:902,S_MEAT3:903,S_MEAT4:904,S_MEAT5:905,S_STALAGTITE:906,S_TALLGRNCOL:907,S_SHRTGRNCOL:908,S_TALLREDCOL:909,S_SHRTREDCOL:910,S_CANDLESTIK:911,S_CANDELABRA:912,S_SKULLCOL:913,S_TORCHTREE:914,S_BIGTREE:915,S_TECHPILLAR:916,S_EVILEYE:917,S_EVILEYE2:918,S_EVILEYE3:919,S_EVILEYE4:920,S_FLOATSKULL:921,S_FLOATSKULL2:922,S_FLOATSKULL3:923,S_HEARTCOL:924,S_HEARTCOL2:925,S_BLUETORCH:926,S_BLUETORCH2:927,S_BLUETORCH3:928,S_BLUETORCH4:929,S_GREENTORCH:930,S_GREENTORCH2:931,S_GREENTORCH3:932,S_GREENTORCH4:933,S_REDTORCH:934,S_REDTORCH2:935,S_REDTORCH3:936,S_REDTORCH4:937,S_BTORCHSHRT:938,S_BTORCHSHRT2:939,S_BTORCHSHRT3:940,S_BTORCHSHRT4:941,S_GTORCHSHRT:942,S_GTORCHSHRT2:943,S_GTORCHSHRT3:944,S_GTORCHSHRT4:945,S_RTORCHSHRT:946,S_RTORCHSHRT2:947,S_RTORCHSHRT3:948,S_RTORCHSHRT4:949,S_HANGNOGUTS:950,S_HANGBNOBRAIN:951,S_HANGTLOOKDN:952,S_HANGTSKULL:953,S_HANGTLOOKUP:954,S_HANGTNOBRAIN:955,S_COLONGIBS:956,S_SMALLPOOL:957,S_BRAINSTEM:958,S_TECHLAMP:959,S_TECHLAMP2:960,S_TECHLAMP3:961,S_TECHLAMP4:962,S_TECH2LAMP:963,S_TECH2LAMP2:964,S_TECH2LAMP3:965,S_TECH2LAMP4:966},J={MT_PLAYER:0,MT_POSSESSED:1,MT_SHOTGUY:2,MT_VILE:3,MT_FIRE:4,MT_UNDEAD:5,MT_TRACER:6,MT_SMOKE:7,MT_FATSO:8,MT_FATSHOT:9,MT_CHAINGUY:10,MT_TROOP:11,MT_SERGEANT:12,MT_SHADOWS:13,MT_HEAD:14,MT_BRUISER:15,MT_BRUISERSHOT:16,MT_KNIGHT:17,MT_SKULL:18,MT_SPIDER:19,MT_BABY:20,MT_CYBORG:21,MT_PAIN:22,MT_WOLFSS:23,MT_KEEN:24,MT_BOSSBRAIN:25,MT_BOSSSPIT:26,MT_BOSSTARGET:27,MT_SPAWNSHOT:28,MT_SPAWNFIRE:29,MT_BARREL:30,MT_TROOPSHOT:31,MT_HEADSHOT:32,MT_ROCKET:33,MT_PLASMA:34,MT_BFG:35,MT_ARACHPLAZ:36,MT_PUFF:37,MT_BLOOD:38,MT_TFOG:39,MT_IFOG:40,MT_TELEPORTMAN:41,MT_EXTRABFG:42,MT_MISC0:43,MT_MISC1:44,MT_MISC2:45,MT_MISC3:46,MT_MISC4:47,MT_MISC5:48,MT_MISC6:49,MT_MISC7:50,MT_MISC8:51,MT_MISC9:52,MT_MISC10:53,MT_MISC11:54,MT_MISC12:55,MT_INV:56,MT_MISC13:57,MT_INS:58,MT_MISC14:59,MT_MISC15:60,MT_MISC16:61,MT_MEGA:62,MT_CLIP:63,MT_MISC17:64,MT_MISC18:65,MT_MISC19:66,MT_MISC20:67,MT_MISC21:68,MT_MISC22:69,MT_MISC23:70,MT_MISC24:71,MT_MISC25:72,MT_CHAINGUN:73,MT_MISC26:74,MT_MISC27:75,MT_MISC28:76,MT_SHOTGUN:77,MT_SUPERSHOTGUN:78,MT_MISC29:79,MT_MISC30:80,MT_MISC31:81,MT_MISC32:82,MT_MISC33:83,MT_MISC34:84,MT_MISC35:85,MT_MISC36:86,MT_MISC37:87,MT_MISC38:88,MT_MISC39:89,MT_MISC40:90,MT_MISC41:91,MT_MISC42:92,MT_MISC43:93,MT_MISC44:94,MT_MISC45:95,MT_MISC46:96,MT_MISC47:97,MT_MISC48:98,MT_MISC49:99,MT_MISC50:100,MT_MISC51:101,MT_MISC52:102,MT_MISC53:103,MT_MISC54:104,MT_MISC55:105,MT_MISC56:106,MT_MISC57:107,MT_MISC58:108,MT_MISC59:109,MT_MISC60:110,MT_MISC61:111,MT_MISC62:112,MT_MISC63:113,MT_MISC64:114,MT_MISC65:115,MT_MISC66:116,MT_MISC67:117,MT_MISC68:118,MT_MISC69:119,MT_MISC70:120,MT_MISC71:121,MT_MISC72:122,MT_MISC73:123,MT_MISC74:124,MT_MISC75:125,MT_MISC76:126,MT_MISC77:127,MT_MISC78:128,MT_MISC79:129,MT_MISC80:130,MT_MISC81:131,MT_MISC82:132,MT_MISC83:133,MT_MISC84:134,MT_MISC85:135,MT_MISC86:136},vl=["A_BFGSpray","A_BFGsound","A_BabyMetal","A_BossDeath","A_BrainAwake","A_BrainDie","A_BrainExplode","A_BrainPain","A_BrainScream","A_BrainSpit","A_BruisAttack","A_BspiAttack","A_CPosAttack","A_CPosRefire","A_Chase","A_CheckReload","A_CloseShotgun2","A_CyberAttack","A_Explode","A_FaceTarget","A_Fall","A_FatAttack1","A_FatAttack2","A_FatAttack3","A_FatRaise","A_Fire","A_FireBFG","A_FireCGun","A_FireCrackle","A_FireMissile","A_FirePistol","A_FirePlasma","A_FireShotgun","A_FireShotgun2","A_GunFlash","A_HeadAttack","A_Hoof","A_KeenDie","A_Light0","A_Light1","A_Light2","A_LoadShotgun2","A_Look","A_Lower","A_Metal","A_OpenShotgun2","A_Pain","A_PainAttack","A_PainDie","A_PlayerScream","A_PosAttack","A_Punch","A_Raise","A_ReFire","A_SPosAttack","A_SargAttack","A_Saw","A_Scream","A_SkelFist","A_SkelMissile","A_SkelWhoosh","A_SkullAttack","A_SpawnFly","A_SpawnSound","A_SpidRefire","A_StartFire","A_Tracer","A_TroopAttack","A_VileAttack","A_VileChase","A_VileStart","A_VileTarget","A_WeaponReady","A_XScream"],gt=[{ammo:4,upState:4,downState:3,readyState:2,atkState:5,flashState:0},{ammo:0,upState:12,downState:11,readyState:10,atkState:13,flashState:17},{ammo:1,upState:20,downState:19,readyState:18,atkState:21,flashState:30},{ammo:0,upState:51,downState:50,readyState:49,atkState:52,flashState:55},{ammo:3,upState:59,downState:58,readyState:57,atkState:60,flashState:63},{ammo:2,upState:76,downState:75,readyState:74,atkState:77,flashState:79},{ammo:2,upState:83,downState:82,readyState:81,atkState:84,flashState:88},{ammo:4,upState:70,downState:69,readyState:67,atkState:71,flashState:0},{ammo:1,upState:34,downState:33,readyState:32,atkState:35,flashState:47}],te={wp_fist:0,wp_pistol:1,wp_shotgun:2,wp_chaingun:3,wp_missile:4,wp_plasma:5,wp_bfg:6,wp_chainsaw:7,wp_supershotgun:8,wp_nochange:9},Mt={am_clip:0,am_shell:1,am_cell:2,am_misl:3,am_noammo:4},ao=[200,50,300,50],_l=[10,4,20,1];function fp(e){return e===408||e===425||e===429||e>=500&&e<=504}function mp(e,t=Date.now()){if(e==null)return null;let n=e.trim();if(!n)return null;if(/^\d+$/.test(n)){let a=Number(n)*1e3;return a>0?a:null}let r=Date.parse(n);if(!Number.isFinite(r))return null;let o=r-t;return o>0?o:null}var yl=class{maxInFlight;tripThreshold;now;sleep;random;inFlightCount=0;waiters=[];cooldownUntil=0;trippedUntil=0;tripStatus=0;consecutiveFailures=0;constructor(t={}){this.maxInFlight=Math.max(1,Math.floor(t.maxInFlight??6)),this.tripThreshold=Math.max(1,Math.floor(t.tripThreshold??12)),this.now=t.now??(()=>Date.now()),this.sleep=t.sleep??(n=>new Promise(r=>setTimeout(r,n))),this.random=t.random??Math.random}get inFlight(){return this.inFlightCount}get cooldownRemainingMs(){return Math.max(0,this.cooldownUntil-this.now())}get trippedRemainingMs(){return Math.max(0,this.trippedUntil-this.now())}get rateLimited(){return this.trippedRemainingMs>0&&this.tripStatus===429}cooldown(t){t>0&&(this.cooldownUntil=Math.max(this.cooldownUntil,this.now()+t))}trip(t,n){if(!(t>0))return;let r=this.now()+Math.min(t,12e4);r>=this.trippedUntil&&(this.trippedUntil=r,this.tripStatus=n),this.consecutiveFailures=0}reset(){this.trippedUntil=0,this.tripStatus=0,this.consecutiveFailures=0}noteFailure(t){return this.consecutiveFailures++,this.consecutiveFailures>=this.tripThreshold?(this.trip(1e4,t),this.tripThreshold):this.consecutiveFailures}noteSuccess(){this.consecutiveFailures=0}trippedResponse(){let t=this.tripStatus||429;return new Response(null,{status:t,statusText:`asset fetch paused ${Math.ceil(this.trippedRemainingMs/1e3)}s (breaker open)`})}backoffDelay(t,n,r={}){let o=r.baseDelayMs??400,a=r.maxDelayMs??8e3,i=o*2**Math.max(0,t)*(.5+this.random());return Math.min(a,Math.max(i,n??0))}async acquire(){for(;;){let t=this.cooldownUntil-this.now();if(t>0){await this.sleep(t);continue}if(this.inFlightCount<this.maxInFlight){this.inFlightCount++;return}await new Promise(n=>this.waiters.push(n))}}release(){this.inFlightCount=Math.max(0,this.inFlightCount-1);let t=this.waiters.shift();t&&t()}},yr=new yl;async function io(e,t,n=yr,r={}){let o=Math.max(1,Math.floor(r.maxAttempts??4)),a=r.maxDelayMs??8e3,i=null;for(let s=0;s<o;s++){if(n.trippedRemainingMs>0)return n.trippedResponse();await n.acquire();let l=null;try{l=await e(t,r.signal?{signal:r.signal}:void 0)}catch(u){if(r.signal?.aborted)throw u;l=null}finally{n.release()}if(l&&l.ok)return n.noteSuccess(),l;if(l&&!fp(l.status))return l;i=l;let c=l?mp(l.headers.get("retry-after"),n.now()):null;if(l&&l.status===429){if(c!==null&&c<=a&&s<o-1){n.cooldown(c);continue}return n.trip(c??2e4,429),l}if(n.noteFailure(l?.status??0),s===o-1)break;n.cooldown(n.backoffDelay(s,c,r))}return i}var dp="DTXB",pp=1,Pl=12,hp="bundles",Sp=2;function gp(e){return`${hp}/${e}.bin`}var Al=class{constructor(t,n){this.files=t;this.payload=n}get fileCount(){return this.files.size}get payloadBytes(){return this.payload.byteLength}has(t){return this.files.has(t)}bytes(t){let n=this.files.get(t);return n?this.payload.subarray(n.offset,n.offset+n.length):null}blob(t,n="image/webp"){let r=this.bytes(t);return r?new Blob([r],{type:n}):null}};function bp(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<Pl||String.fromCharCode(t[0],t[1],t[2],t[3])!==dp)return null;let r=new DataView(t.buffer,t.byteOffset,t.byteLength);if(r.getUint32(4,!0)!==pp)return null;let o=r.getUint32(8,!0),a=Pl+o;if(o===0||a>t.byteLength)return null;let i;try{i=JSON.parse(new TextDecoder().decode(t.subarray(Pl,a)))}catch{return null}if(!i||typeof i!="object")return null;let s=i.files;if(!s||typeof s!="object")return null;let l=t.subarray(a),c=new Map;for(let[u,f]of Object.entries(s)){if(!Array.isArray(f)||f.length!==2)continue;let[p,m]=f;typeof p!="number"||typeof m!="number"||!Number.isInteger(p)||!Number.isInteger(m)||p<0||m<=0||p+m>l.byteLength||c.set(u,{offset:p,length:m})}return new Al(c,l)}async function xp(e,t,n){try{let r=await io(e,t,n);if(!r)return{kind:"unavailable",status:null};if(!r.ok)return r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status};let o=bp(await r.arrayBuffer());return o?{kind:"ok",bundle:o}:{kind:"missing"}}catch{return{kind:"unavailable",status:null}}}var Uo=class{constructor(t,n=(...a)=>globalThis.fetch(...a),r=yr,o="texture-bundle"){this.resolveUrl=t;this.fetchImpl=n;this.gate=r;this.label=o}bundles=new Map;failures=new Map;warned=new Set;load(t){let n=this.bundles.get(t);if(!n){let r=gp(t);n=xp(this.fetchImpl,this.resolveUrl(r),this.gate).then(o=>{if(o.kind==="ok")return o.bundle;if(o.kind==="unavailable"){let a=o.status===429?0:(this.failures.get(t)??0)+1;this.failures.set(t,a),a<Sp&&this.bundles.get(t)===n&&this.bundles.delete(t)}return this.warned.has(t)||(this.warned.add(t),console.warn(`[${this.label}] bundle ${r} ${o.kind}; fetching ${t} tiles individually`)),null}),this.bundles.set(t,n)}return n}async loadAll(t){let n=new Map;return await Promise.all([...new Set(t)].map(async r=>{n.set(r,await this.load(r))})),n}};var Go=2048,Tl=8,Bo=4,vp=8,Rn=8,Hg=Rn*4,_p=1,yp=2,Yn="./texture/upscaled/manifest.json",Pp=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(webp|png)$/;function Ap(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.scale!="number"||!Number.isFinite(t.scale)||t.scale<=0||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let o of["walls","flats","sprites","hud"]){let a=n[o];if(!a||typeof a!="object")return null;let i=r[o];for(let[s,l]of Object.entries(a)){if(!l||typeof l!="object")continue;let c=l;typeof c.file!="string"||!Pp.test(c.file)||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>Go-2*Tl||c.height>Go-2*Tl||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={file:c.file,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,masked:!!c.masked,tiling:!!c.tiling,leftOffset:typeof c.leftOffset=="number"?c.leftOffset:void 0,topOffset:typeof c.topOffset=="number"?c.topOffset:void 0})}}return{version:1,scale:t.scale,format:t.format,basePath:t.basePath,categories:r}}var xu=(e,t)=>Math.ceil(e/t)*t;function Fa(e,t,n=Go,r=Tl,o=vp){let a=new Float32Array(Math.max(1,e)*Rn);for(let m=0;m<Math.max(1,e);m++)a[m*Rn+4]=-1;let i=t.filter(m=>m.width>0&&m.height>0&&m.width+2*r<=n&&m.height+2*r<=n).slice().sort((m,b)=>b.height-m.height||b.width-m.width||m.layer-b.layer),s=[],l=0,c=0,u=0,f=0;for(let m of i){let b=xu(m.width+2*r,o),v=xu(m.height+2*r,o);c+b>n&&(c=0,u+=f,f=0),u+v>n&&(l++,c=0,u=0,f=0);let h=c+r,d=u+r;if(s.push({...m,page:l,x:h,y:d}),m.layer>=0&&m.layer<e){let S=m.layer*Rn;a[S+0]=h/n,a[S+1]=d/n,a[S+2]=m.width/n,a[S+3]=m.height/n,a[S+4]=l,a[S+5]=(m.tiling?_p:0)|(m.masked?yp:0),a[S+6]=m.width,a[S+7]=m.height}c+=b,v>f&&(f=v)}let p=s.length>0?l+1:1;return{pageSize:n,gutter:r,pageCount:p,placements:s,infoData:a}}function so(e){let t=new Float32Array(Math.max(1,e)*Rn);for(let n=0;n<Math.max(1,e);n++)t[n*Rn+4]=-1;return t}function Tp(e,t,n,r,o,a,i,s,l){e.drawImage(t,0,0,t.width,t.height,n,r,o,a);let c=s?Math.max(0,t.width-i):0,u=s?Math.min(i,t.width):1,f=s?0:t.width-1,p=s?Math.min(i,t.width):1,m=l?Math.max(0,t.height-i):0,b=l?Math.min(i,t.height):1,v=l?0:t.height-1,h=l?Math.min(i,t.height):1;e.drawImage(t,c,0,u,t.height,n-i,r,i,a),e.drawImage(t,f,0,p,t.height,n+o,r,i,a),e.drawImage(t,0,m,t.width,b,n,r-i,o,i),e.drawImage(t,0,v,t.width,h,n,r+a,o,i),e.drawImage(t,c,m,u,b,n-i,r-i,i,i),e.drawImage(t,f,m,p,b,n+o,r-i,i,i),e.drawImage(t,c,v,u,h,n-i,r+a,i,i),e.drawImage(t,f,v,p,h,n+o,r+a,i,i)}function vu(e,t,n=Bo,r){let o=[],a=[];for(let i=0;i<e.pageCount;i++){let s=document.createElement("canvas");s.width=e.pageSize,s.height=e.pageSize;let l=s.getContext("2d");l.imageSmoothingEnabled=!1,r?(l.fillStyle=r,l.fillRect(0,0,e.pageSize,e.pageSize)):l.clearRect(0,0,e.pageSize,e.pageSize),o.push(s),a.push(l)}for(let i of e.placements){let s=t.get(i.layer);if(!s)continue;let l=i.tiling||!!i.skyWrapX,c=i.tiling&&!i.skyWrapX;Tp(a[i.page],s,i.x,i.y,i.width,i.height,e.gutter,l,c)}return o.map(i=>{let s=[i],l=i;for(let c=1;c<n;c++){let u=Math.max(1,e.pageSize>>c),f=document.createElement("canvas");f.width=u,f.height=u;let p=f.getContext("2d");p.imageSmoothingEnabled=!0,p.imageSmoothingQuality="high",p.drawImage(l,0,0,l.width,l.height,0,0,u,u),s.push(f),l=f}return{levels:s}})}async function wl(e,t,n){let r=await io(e,t,n);return r?r.ok?{kind:"ok",blob:await r.blob()}:r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status}:{kind:"unavailable",status:null}}var Ii=class{constructor(t=Yn,n=(...o)=>globalThis.fetch(...o),r=yr){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new Uo(o=>this.resolveAssetUrl(o),n,r,"upscaled")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await io(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let o=await r.json(),a=Ap(o);return this.manifestData=a,a}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadBitmap(t,n,r){let o=this.manifestData;if(!o)return Promise.resolve(null);let a=n.toUpperCase(),i=o.categories[t]?.[a];if(!i)return Promise.resolve(null);let s=`${t}/${a}`,l=this.bitmapCache.get(s);return l||(l=(async()=>{try{let u=(r===void 0?await this.loadBundle(t):r)?.blob(i.file)??null;if(!u){let f=await wl(this.fetchImpl,this.resolveAssetUrl(i.file),this.gate);if(f.kind==="unavailable")return this.bitmapCache.delete(s),null;if(f.kind==="missing")return null;u=f.blob}return await createImageBitmap(u)}catch{return this.bitmapCache.delete(s),null}})(),this.bitmapCache.set(s,l)),l}async loadAndPack(t,n,r=16){let o=await this.loadManifest();if(!o)return null;let a=new Set;for(let b of n)o.categories[b.category]?.[b.name.toUpperCase()]&&a.add(b.category);let i=await this.bundles.loadAll(a),s=new Map,l=[],c=0,u=async()=>{for(;c<n.length;){let b=n[c++],v=b.name.toUpperCase(),h=o.categories[b.category]?.[v];if(!h)continue;let d=await this.loadBitmap(b.category,v,i.get(b.category)??null);d&&(s.set(b.layer,d),l.push({layer:b.layer,width:d.width,height:d.height,tiling:h.tiling,masked:h.masked,skyWrapX:b.skyWrapX}))}},f=[],p=Math.min(r,Math.max(1,n.length));for(let b=0;b<p;b++)f.push(u());return await Promise.all(f),{layout:Fa(t,l),bitmaps:s,loadedCount:l.length}}};async function Oi(e,t,n,r,o=16){let[a,i]=await Promise.all([n?n.loadManifest():Promise.resolve(null),r?r.loadManifest():Promise.resolve(null)]);if(n&&!a||r&&!i)return null;let s=new Set,l=new Set;for(let x of t){let g=x.name.toUpperCase();i?.categories[x.category]?.[g]?l.add(x.category):a?.categories[x.category]?.[g]&&s.add(x.category)}let[c,u]=await Promise.all([n&&s.size>0?Promise.all([...s].map(async x=>[x,await n.loadBundle(x)])).then(x=>new Map(x)):Promise.resolve(new Map),r&&l.size>0?Promise.all([...l].map(async x=>[x,await r.loadBundle(x)])).then(x=>new Map(x)):Promise.resolve(new Map)]),f=new Map,p=[],m=0,b=0,v=async()=>{for(;b<t.length;){let x=t[b++],g=x.name.toUpperCase(),A=i?.categories[x.category]?.[g];if(A&&r){let E=await r.loadBitmap(x.category,g,u.get(x.category)??null);if(E){f.set(x.layer,E),p.push({layer:x.layer,width:E.width,height:E.height,tiling:A.tiling,masked:A.masked,skyWrapX:x.skyWrapX}),m++;continue}}let D=a?.categories[x.category]?.[g];if(D&&n){let E=await n.loadBitmap(x.category,g,c.get(x.category)??null);E&&(f.set(x.layer,E),p.push({layer:x.layer,width:E.width,height:E.height,tiling:D.tiling,masked:D.masked,skyWrapX:x.skyWrapX}))}}},h=[],d=Math.min(o,Math.max(1,t.length));for(let x=0;x<d;x++)h.push(v());return await Promise.all(h),{layout:Fa(e,p),bitmaps:f,loadedCount:p.length,overlayCount:m}}var jn=`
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
`;var Ho="./texture/pbr/original/manifest.json",El="./texture/pbr/upscaled/manifest.json",ln=24,Wo=4,Fi=8,Ui=16,Ll=32+ln*16*2,Ml=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(nrm|orm|emi)\.(webp|png)$/;function wp(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.source!="string"||!t.source||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let o of["walls","flats","sprites","hud"]){let a=n[o];if(!a||typeof a!="object")return null;let i=r[o];for(let[s,l]of Object.entries(a)){if(!l||typeof l!="object")continue;let c=l;typeof c.normal!="string"||!Ml.test(c.normal)||typeof c.orm!="string"||!Ml.test(c.orm)||c.emissive!==void 0&&(typeof c.emissive!="string"||!Ml.test(c.emissive))||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>Go-16||c.height>Go-16||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={normal:c.normal,orm:c.orm,emissive:typeof c.emissive=="string"?c.emissive:void 0,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,tiling:!!c.tiling,masked:!!c.masked})}}return{version:1,source:t.source,format:t.format,basePath:t.basePath,categories:r}}var Di=class{constructor(t=Ho,n=(...o)=>globalThis.fetch(...o),r=yr){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new Uo(o=>this.resolveAssetUrl(o),n,r,"pbr")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await io(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let o=await r.json(),a=wp(o);return this.manifestData=a,a}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadFileBitmap(t,n,r){let o=this.bitmapCache.get(t);return o||(o=(async()=>{try{let i=(r===void 0?await this.loadBundle(n):r)?.blob(t)??null;if(!i){let s=await wl(this.fetchImpl,this.resolveAssetUrl(t),this.gate);if(s.kind==="unavailable")return this.bitmapCache.delete(t),null;if(s.kind==="missing")return null;i=s.blob}return await createImageBitmap(i)}catch{return this.bitmapCache.delete(t),null}})(),this.bitmapCache.set(t,o)),o}async loadAndPack(t,n,r=16){let o=await this.loadManifest();if(!o)return null;let a=new Set;for(let x of n)o.categories[x.category]?.[x.name.toUpperCase()]&&a.add(x.category);let i=await this.bundles.loadAll(a),s=new Map,l=new Map,c=new Map,u=[],f=new Set,p=new Set,m=new Set,b=0,v=async()=>{for(;b<n.length;){let x=n[b++],g=x.name.toUpperCase(),A=o.categories[x.category]?.[g];if(!A)continue;let D=i.get(x.category)??null,[E,T,P]=await Promise.all([this.loadFileBitmap(A.normal,x.category,D),this.loadFileBitmap(A.orm,x.category,D),A.emissive?this.loadFileBitmap(A.emissive,x.category,D):Promise.resolve(null)]);!E||!T||(s.set(x.layer,E),l.set(x.layer,T),P&&(c.set(x.layer,P),f.add(x.layer)),x.hudShade&&p.add(x.layer),x.liquid&&m.add(x.layer),u.push({layer:x.layer,width:E.width,height:E.height,tiling:A.tiling,masked:A.masked,skyWrapX:x.skyWrapX}))}},h=[],d=Math.min(r,Math.max(1,n.length));for(let x=0;x<d;x++)h.push(v());await Promise.all(h);let S=Fa(t,u);for(let x of f)x>=0&&x<t&&(S.infoData[x*Rn+5]|=Wo);for(let x of p)x>=0&&x<t&&(S.infoData[x*Rn+5]|=Fi);for(let x of m)x>=0&&x<t&&(S.infoData[x*Rn+5]|=Ui);return{layout:S,normalBitmaps:s,ormBitmaps:l,emissiveBitmaps:c,loadedCount:u.length,emissiveCount:f.size}}};async function Gi(e,t,n,r,o=16){if(!r)return n.loadAndPack(e,t,o);let[a,i]=await Promise.all([n.loadManifest(),r.loadManifest()]);if(!a||!i)return null;let s=new Set,l=new Set;for(let E of t){let T=E.name.toUpperCase();i.categories[E.category]?.[T]?l.add(E.category):a.categories[E.category]?.[T]&&s.add(E.category)}let[c,u]=await Promise.all([s.size>0?Promise.all([...s].map(async E=>[E,await n.loadBundle(E)])).then(E=>new Map(E)):Promise.resolve(new Map),l.size>0?Promise.all([...l].map(async E=>[E,await r.loadBundle(E)])).then(E=>new Map(E)):Promise.resolve(new Map)]),f=new Map,p=new Map,m=new Map,b=[],v=new Set,h=new Set,d=new Set,S=0,x=async()=>{for(;S<t.length;){let E=t[S++],T=E.name.toUpperCase(),P=i.categories[E.category]?.[T],O=a.categories[E.category]?.[T],F=!!P,q=P??O;if(!q)continue;let ee=F?r:n,fe=(F?u:c).get(E.category)??null,[ne,V,C]=await Promise.all([ee.loadFileBitmap(q.normal,E.category,fe),ee.loadFileBitmap(q.orm,E.category,fe),q.emissive?ee.loadFileBitmap(q.emissive,E.category,fe):Promise.resolve(null)]);if((!ne||!V)&&F&&O){let R=c.get(E.category)??await n.loadBundle(E.category);[ne,V,C]=await Promise.all([n.loadFileBitmap(O.normal,E.category,R),n.loadFileBitmap(O.orm,E.category,R),O.emissive?n.loadFileBitmap(O.emissive,E.category,R):Promise.resolve(null)])}!ne||!V||(f.set(E.layer,ne),p.set(E.layer,V),C&&(m.set(E.layer,C),v.add(E.layer)),E.hudShade&&h.add(E.layer),E.liquid&&d.add(E.layer),b.push({layer:E.layer,width:ne.width,height:ne.height,tiling:q.tiling,masked:q.masked,skyWrapX:E.skyWrapX}))}},g=[],A=Math.min(o,Math.max(1,t.length));for(let E=0;E<A;E++)g.push(x());await Promise.all(g);let D=Fa(e,b);for(let E of v)E>=0&&E<e&&(D.infoData[E*Rn+5]|=Wo);for(let E of h)E>=0&&E<e&&(D.infoData[E*Rn+5]|=Fi);for(let E of d)E>=0&&E<e&&(D.infoData[E*Rn+5]|=Ui);return{layout:D,normalBitmaps:f,ormBitmaps:p,emissiveBitmaps:m,loadedCount:b.length,emissiveCount:v.size}}var Vo=`
const PBR_PI : f32 = 3.14159265;
const PBR_INV_PI : f32 = 0.31830989;
const MAX_PBR_LIGHTS : u32 = ${ln}u;
const PBR_FLAG_EMISSIVE : u32 = ${Wo}u;
const PBR_FLAG_LIQUID : u32 = ${Ui}u;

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
`,Cl=`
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
`,Mp=`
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
`,jg=`${Vo}${Mp}${Cl}`,_u=`
const PBR_FLAG_EMISSIVE : u32 = ${Wo}u;
const PBR_FLAG_HUD_SHADE : u32 = ${Fi}u;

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
`,Ep=`
const float PBR_PI = 3.14159265;
const float PBR_INV_PI = 0.31830989;
const int MAX_PBR_LIGHTS = ${ln};
const int PBR_FLAG_EMISSIVE = ${Wo};
const int PBR_FLAG_LIQUID = ${Ui};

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
`,Lp=`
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
`,Cp=`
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
`,qg=`${Ep}${Cp}${Lp}`,Xg=`
const int PBR_FLAG_EMISSIVE = ${Wo};
const int PBR_FLAG_HUD_SHADE = ${Fi};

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
`;var Nl="./texture/christmas/retro/manifest.json",Rl="./texture/christmas/upscaled/manifest.json",yu="./texture/christmas/pbr/original/manifest.json",Pu="./texture/christmas/pbr/upscaled/manifest.json",Au=8,Tu=Au*4,wu=8,Mu=wu*4,kl=8,Eu=kl*4,Ua=[[1,.14,.12],[.12,.98,.28],[1,.78,.14],[.2,.62,1],[1,.94,.76]];function Lu(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Cu(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619)>>>0;return t}function ku(e,t){let n=Math.sin(e*3.1+t*6.2831853),r=Math.sin(e*5.3+t*17.4),o=.68+.22*n+.1*r;return Math.max(.35,Math.min(1,o))}function kp(e,t,n){if(e.nodes.length===0)return e.subSectors.length>0?Hr(e,0):-1;let r=e.nodes.length-1,o=32768,a=0;for(;(r&o)===0&&a++<512;){let s=e.nodes[r];if(!s)return-1;let l=t-s.x,c=n-s.y,u=s.dy*l,p=c*s.dx<u?0:1;r=s.children[p]}let i=r&~o;return i<0||i>=e.subSectors.length?-1:Hr(e,i)}var Np=["SW1","SW2","EXITSIGN","EXITDOOR","DOOR","BIGDOOR","SKY"];function Rp(e){if(!e||e==="-")return!1;let t=e.toUpperCase();for(let n of Np)if(t.startsWith(n))return!1;return!0}function Ip(e){let t=[],n=[],r=[],o=(u,f,p,m,b,v,h,d)=>{t.push(u,f,p,m,b,v,h,d)},a=(u,f,p,m,b,v,h,d,S,x,g,A,D)=>{o(u,f+S,p,x,g,A,D,0),o(m,b+S,v,x,g,A,D,0),o(m,b-S,v,x*.72,g*.78,A*.72,D,0),o(u,f+S,p,x,g,A,D,0),o(m,b-S,v,x*.72,g*.78,A*.72,D,0),o(u,f-S,p,x*.72,g*.78,A*.72,D,0);let E=h*S*.85,T=d*S*.85;o(u+E,f,p+T,x*1.12,g*1.15,A*1.08,D,0),o(m+E,b,v+T,x*1.12,g*1.15,A*1.08,D,0),o(m-E,b,v-T,x*.65,g*.7,A*.65,D,0),o(u+E,f,p+T,x*1.12,g*1.15,A*1.08,D,0),o(m-E,b,v-T,x*.65,g*.7,A*.65,D,0),o(u-E,f,p-T,x*.65,g*.7,A*.65,D,0)},i=(u,f,p,m,b,v,h,d,S)=>{let x=[u,f+b*.75,p],g=[u,f-b*1.35,p],A=[[u+m,f,p],[u,f,p+m],[u-m,f,p],[u,f,p-m]];for(let D=0;D<4;D++){let E=A[D],T=A[D+1&3];o(x[0],x[1],x[2],v*.85,h*.85,d*.85,S,1),o(E[0],E[1],E[2],v,h,d,S,1),o(T[0],T[1],T[2],v,h,d,S,1),o(E[0],E[1],E[2],v,h,d,S,1),o(g[0],g[1],g[2],Math.min(1,v+.25),Math.min(1,h+.25),Math.min(1,d+.25),S,1),o(T[0],T[1],T[2],v,h,d,S,1)}},s=0,l=0,c=Lu(Cu(e.name)^304464917);for(let u=0;u<e.lineDefs.length;u++){let f=e.lineDefs[u];if(f.sideNum[1]!==-1||f.sideNum[0]<0||f.special!==0)continue;let p=e.sideDefs[f.sideNum[0]];if(!p||!Rp(p.midTexture))continue;let m=e.sectors[p.sector];if(!m)continue;let b=m.ceilingHeight-m.floorHeight;if(b<64)continue;let v=e.vertexes[f.v1],h=e.vertexes[f.v2];if(!v||!h)continue;let d=h.x-v.x,S=h.y-v.y,x=Math.hypot(d,S);if(x<60)continue;let g=v.x,A=Kt(v.y),D=h.x,E=Kt(h.y),T=S/x,P=d/x,O=3,F=m.ceilingPic==="F_SKY1",q=b<88,ee=F?Math.min(m.ceilingHeight-16,m.floorHeight+112):q?m.ceilingHeight-5:Math.min(m.ceilingHeight-10,m.floorHeight+124),fe=q?m.floorHeight+58:m.floorHeight+74,ne=Math.max(fe,ee);if(ne>=m.ceilingHeight-3)continue;let V=Math.max(1,Math.min(6,Math.round(x/120))),C=Math.min(12,x*.1),R=x-C*2;if(R<44)continue;let M=R/V,X=q?Math.min(8,Math.max(5,M*.085)):Math.min(18,Math.max(9,M*.13));for(let be=0;be<V;be++){let pe=(C+be*M)/x,Ie=(C+(be+1)*M)/x,Z=g+(D-g)*pe+T*O,oe=A+(E-A)*pe+P*O,xe=g+(D-g)*Ie+T*O,N=A+(E-A)*Ie+P*O,re=Math.max(6,Math.min(12,Math.round(M/16))),me=Z,Oe=ne,Fe=oe,Ze=c();for(let Me=1;Me<=re;Me++){let G=Me/re,ie=4*G*(1-G)*X,le=Z+(xe-Z)*G,he=ne-ie,ve=oe+(N-oe)*G,Te=.85+.25*(Me&1?1:0);a(me,Oe,Fe,le,he,ve,T,P,1.7,.07*Te,.28*Te,.1*Te,Ze),me=le,Oe=he,Fe=ve}let ye=Math.max(3,Math.min(9,Math.floor(M/17))),k=Math.floor(c()*Ua.length),W=0,$=0,Se=0;for(let Me=0;Me<ye;Me++){let G=(Me+.5)/ye,ie=4*G*(1-G)*X,le=Z+(xe-Z)*G+T*1.4,he=ne-ie-2.4,ve=oe+(N-oe)*G+P*1.4,Te=Ua[(k+Me)%Ua.length],we=c();i(le,he,ve,1.55,2.35,Te[0],Te[1],Te[2],we),n.push(le,he-.5,ve,7.5,Te[0],Te[1],Te[2],we),W+=Te[0],$+=Te[1],Se+=Te[2],l++}let ce=(Z+xe)*.5+T*18,Le=ne-X*.7,je=(oe+N)*.5+P*18,_e=Ua[(s+k)%Ua.length],B=W/ye,U=$/ye,ae=Se/ye;r.push({sectorIndex:p.sector,x:ce,y:Le,z:je,radius:175,r:Math.min(1,B*.55+_e[0]*.45),g:Math.min(1,U*.55+_e[1]*.45),b:Math.min(1,ae*.55+_e[2]*.45),intensity:1.35,phase:Ze}),s++}}return{wireVertices:new Float32Array(t),wireVertexCount:t.length/Au,haloInstances:new Float32Array(n),haloCount:n.length/wu,strandLights:r,strandCount:s,bulbCount:l}}function Op(e,t){let n=[],r=new Set,o=0;for(let m=0;m<t.length;m++){let b=t[m];if(!b||b.length<3)continue;let v=Hr(e,m),h=e.sectors[v];if(!(!h||h.ceilingPic!=="F_SKY1")&&!(h.ceilingHeight<=h.floorHeight+12)){r.add(v);for(let d=1;d<b.length-1;d++){let S=b[0],x=b[d],g=b[d+1],A=Math.abs((x.x-S.x)*(g.y-S.y)-(g.x-S.x)*(x.y-S.y))*.5;A<4||(n.push({ax:S.x,ay:S.y,bx:x.x,by:x.y,cx:g.x,cy:g.y,area:A,floorY:h.floorHeight,ceilY:h.ceilingHeight}),o+=A)}}}if(n.length===0||o<=0)return{instances:new Float32Array(0),count:0,outdoorSectorCount:r.size,outdoorArea:0};let a=new Float64Array(n.length),i=0;for(let m=0;m<n.length;m++)i+=n[m].area,a[m]=i;let s=Math.max(360,Math.min(2200,Math.round(o/1200))),l=Lu(Cu(e.name)^1510994339),c=[],u=(m,b)=>{let v=kp(e,m,b);return v>=0&&e.sectors[v]?.ceilingPic==="F_SKY1"},f=0,p=s*4;for(;c.length/kl<s&&f++<p;){let m=l()*o,b=0,v=n.length-1;for(;b<v;){let ee=b+v>>1;a[ee]<m?b=ee+1:v=ee}let h=n[b],d=l(),S=l();d+S>1&&(d=1-d,S=1-S);let x=1-d-S,g=h.ax*x+h.bx*d+h.cx*S,A=h.ay*x+h.by*d+h.cy*S;if(!u(g,A))continue;let D=3+l()*6.5,E=ee=>u(g+ee,A)&&u(g-ee,A)&&u(g,A+ee)&&u(g,A-ee);E(D)||(D=2,E(D)||(D=0));let T=Math.max(16,h.ceilY-h.floorY),P=l(),O=22+l()*24,F=2.2+l()*2.6,q=Kt(A);c.push(g,h.floorY,q,T,P,O,F,D)}return{instances:new Float32Array(c),count:c.length/kl,outdoorSectorCount:r.size,outdoorArea:o}}function Nu(e,t){return{wallLights:Ip(e),snow:Op(e,t)}}var Il=112,Ol=e=>`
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
`,Ru=e=>`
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
`,Iu=e=>`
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
`;function Uu(e,t,n,r,o,a,i=2e4){let s=Math.hypot(t[0],t[1],t[2])||1,l=Math.hypot(n[0],n[1],n[2])||1,c=Math.hypot(r[0],r[1],r[2])||1;return{cx:e[0],cy:e[1],cz:e[2],fx:t[0]/s,fy:t[1]/s,fz:t[2]/s,rx:n[0]/l,ry:n[1]/l,rz:n[2]/l,ux:r[0]/c,uy:r[1]/c,uz:r[2]/c,tanX:o,tanY:a,hypotX:Math.hypot(1,o),hypotY:Math.hypot(1,a),maxDist:i}}function Dl(e,t,n,r,o){let a=t-e.cx,i=n-e.cy,s=r-e.cz,l=a*e.fx+i*e.fy+s*e.fz;if(l+o<0||l-o>e.maxDist)return!1;let c=a*e.rx+i*e.ry+s*e.rz,u=l*e.tanX+o*e.hypotX;if(c>u||-c>u)return!1;let f=a*e.ux+i*e.uy+s*e.uz,p=l*e.tanY+o*e.hypotY;return!(f>p||-f>p)}function Dp(e,t){if(!t)return!1;let n=(r,o,a,i)=>{let s=r>=0?t.maxX:t.minX,l=o>=0?t.maxY:t.minY,c=a>=0?t.maxZ:t.minZ;return(s-e.cx)*r+(l-e.cy)*o+(c-e.cz)*a>=i};return!(!n(e.fx,e.fy,e.fz,0)||!n(-e.fx,-e.fy,-e.fz,-e.maxDist)||!n(e.rx+e.tanX*e.fx,e.ry+e.tanX*e.fy,e.rz+e.tanX*e.fz,0)||!n(-e.rx+e.tanX*e.fx,-e.ry+e.tanX*e.fy,-e.rz+e.tanX*e.fz,0)||!n(e.ux+e.tanY*e.fx,e.uy+e.tanY*e.fy,e.uz+e.tanY*e.fz,0)||!n(-e.ux+e.tanY*e.fx,-e.uy+e.tanY*e.fy,-e.uz+e.tanY*e.fz,0))}function Fl(e,t,n,r){if(!e||e.length===0||n<0||r<0||n>=t||r>=t)return!1;let o=n*t+r,a=o>>3;return a>=e.length?!1:(e[a]&1<<(o&7))!==0}function Gu(e,t,n,r=0,o=-1){for(let a=0;a<t.length;a++){let i=t[a];if(!(o>=0&&Fl(n,r,o,i.sectorIndex))&&Dp(e,i))return!0}return!1}var Ou=new Set(["TLITE6_1","TLITE6_4","TLITE6_5","TLITE6_6","CEIL3_5","FLAT2","FLAT22","CEIL1_2","CEIL1_3"]),Du=new Set(["NUKAGE1","NUKAGE2","NUKAGE3"]);function Bu(e,t){let n=new Map;for(let o=0;o<t.length;o++){let a=t[o];if(!a||a.length<3)continue;let i=Hr(e,o),s=e.sectors[i];if(!s)continue;let l=Ou.has(s.ceilingPic),c=Du.has(s.floorPic);if(!l&&!c)continue;let u=n.get(i);u||(u={sumX:0,sumZ:0,count:0,minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0},n.set(i,u));for(let f of a){let p=-f.y;u.sumX+=f.x,u.sumZ+=p,u.count++,f.x<u.minX&&(u.minX=f.x),f.x>u.maxX&&(u.maxX=f.x),p<u.minZ&&(u.minZ=p),p>u.maxZ&&(u.maxZ=p)}}let r=[];for(let[o,a]of n){if(a.count===0)continue;let i=e.sectors[o],s=a.sumX/a.count,l=a.sumZ/a.count,c=Math.max(a.maxX-a.minX,a.maxZ-a.minZ,64);if(Ou.has(i.ceilingPic)){let u=i.ceilingPic==="TLITE6_5"||i.ceilingPic==="TLITE6_6";r.push({sectorIndex:o,x:s,y:Math.max(i.floorHeight+16,i.ceilingHeight-26),z:l,radius:Math.min(360,Math.max(210,c*1.45)),r:u?1:.96,g:u?.78:.94,b:u?.5:.88,intensity:1.45,kind:"ceiling"})}else Du.has(i.floorPic)&&r.push({sectorIndex:o,x:s,y:i.floorHeight+24,z:l,radius:Math.min(380,Math.max(200,c*.9)),r:.25,g:1,b:.18,intensity:1.35,kind:"nukage"})}return r}var Fp={r:1,g:.48,b:.12,intensity:3.4,radius:220,yOffset:10},Up={r:1,g:.3,b:.24,intensity:3.4,radius:220,yOffset:12},Gp={r:.38,g:1,b:.22,intensity:3.8,radius:240,yOffset:14},Bp={r:1,g:.55,b:.16,intensity:4.2,radius:260,yOffset:10},Hp={r:.28,g:.72,b:1,intensity:3.8,radius:220,yOffset:10},Wp={r:.25,g:1,b:.32,intensity:4.8,radius:300,yOffset:14},Vp={r:.35,g:1,b:.42,intensity:3.6,radius:220,yOffset:24},Zp={r:1,g:.52,b:.15,intensity:4.6,radius:280,yOffset:24},zp={r:.32,g:.95,b:.22,intensity:.72,radius:115,yOffset:30},Kp={r:.22,g:.55,b:1,intensity:.9,radius:110,yOffset:14},Yp={r:1,g:.22,b:.18,intensity:.9,radius:110,yOffset:14},jp={r:1,g:.85,b:.2,intensity:.9,radius:110,yOffset:14},qp={r:.3,g:.7,b:1,intensity:1.25,radius:140,yOffset:24},Xp={r:.95,g:.78,b:.35,intensity:1.25,radius:140,yOffset:24},$p={r:.96,g:.95,b:.85,intensity:2.35,radius:240,yOffset:44},Qp={r:1,g:.68,b:.28,intensity:2.1,radius:210,yOffset:38,flicker:!0},Jp={r:1,g:.42,b:.14,intensity:2.5,radius:240,yOffset:44,flicker:!0},e6={r:.28,g:.62,b:1,intensity:2.5,radius:240,yOffset:44,flicker:!0},t6={r:.28,g:1,b:.34,intensity:2.5,radius:240,yOffset:44,flicker:!0},n6={r:1,g:.75,b:.35,intensity:1.6,radius:110,yOffset:6},r6={r:1,g:.62,b:.24,intensity:2.2,radius:175,yOffset:34};function o6(e,t,n){switch(e){case J.MT_TROOPSHOT:return Fp;case J.MT_HEADSHOT:return Up;case J.MT_BRUISERSHOT:return Gp;case J.MT_ROCKET:return Bp;case J.MT_PLASMA:case J.MT_ARACHPLAZ:return Hp;case J.MT_BFG:case J.MT_EXTRABFG:return Wp;case J.MT_TFOG:case J.MT_IFOG:return Vp;case J.MT_BARREL:return n||t==="BEXP"?Zp:zp;case J.MT_MISC4:case J.MT_MISC9:return Kp;case J.MT_MISC5:case J.MT_MISC8:return Yp;case J.MT_MISC6:case J.MT_MISC7:return jp;case J.MT_MISC12:case J.MT_INV:return qp;case J.MT_MEGA:return Xp;default:break}return t==="COLU"||t==="TLMP"||t==="TLP2"?$p:t==="CAND"||t==="CBRA"?Qp:t==="TRED"||t==="SMRT"||t==="FCAN"?Jp:t==="TBLU"||t==="SMBT"?e6:t==="TGRN"||t==="SMGT"?t6:t==="PUFF"?n6:n?r6:null}var Fu=[],Hi=[];function Bi(e,t,n,r,o,a,i,s,l,c){let u=Fu[e];return u||(u={x:0,y:0,z:0,radius:0,r:0,g:0,b:0,intensity:0,score:0},Fu[e]=u),u.x=t,u.y=n,u.z=r,u.radius=o,u.r=a,u.g=i,u.b=s,u.intensity=l,u.score=c,Hi[e]=u,e+1}function Hu(e,t,n,r,o,a,i,s,l,c=-1,u){let f=r[0],p=r[1],m=r[2],b=e.source.reject,v=e.sectors.length,h=0;if(t.extraLight>0){let x=o[0],g=o[1],A=o[2],D=3.2+Math.min(2,t.extraLight)*1.4;h=Bi(h,f+x*22,p-4+g*22,m+A*22,320,1,.68,.26,D,1e6)}for(let x=0;x<v;x++){let g=c>=0&&Fl(b,v,c,x),A=e.sectors[x].thingList;for(;A;){if(!A.player){let D=wt[A.state],E=D?ir[D.sprite]:"",T=o6(A.type,E,!!D?.fullbright);if(!T&&u?.holidayMonsters&&A.health>0)if(A.type===J.MT_TROOP){let P=Math.sin(a*2.6+A.x/65536*.05);T={r:P>0?1:.25,g:.72,b:P<0?.95:.22,intensity:1.05,radius:135,yOffset:34,flicker:!0}}else A.type===J.MT_SERGEANT?T={r:1,g:.12,b:.1,intensity:1.35,radius:130,yOffset:32,flicker:!0}:A.type===J.MT_BRUISER&&(T={r:.95,g:.35,b:.18,intensity:1.45,radius:170,yOffset:44,flicker:!0});if(T){let P=A.x/65536,O=A.z/65536+T.yOffset,F=-(A.y/65536),q=P-f,ee=O-p,fe=F-m,ne=q*q+ee*ee+fe*fe,V=T.radius+64;if(g&&ne>=V*V){A=A.snext;continue}let C=T.radius+900;if(ne<C*C&&(!l||Dl(l,P,O,F,T.radius))){let R=T.flicker?.88+.14*Math.sin(a*14+P*.13+F*.09):1,M=T.intensity*R;h=Bi(h,P,O,F,T.radius,T.r,T.g,T.b,M,M*T.radius/(1+ne*1e-4))}}}A=A.snext}}for(let x=0;x<n.length;x++){let g=n[x],A=g.x-f,D=g.y-p,E=g.z-m,T=A*A+D*D+E*E,P=g.radius+64;if(c>=0&&T>=P*P&&Fl(b,v,c,g.sectorIndex))continue;let O=g.radius+900;if(T<O*O&&(!l||Dl(l,g.x,g.y,g.z,g.radius))){let F=e.sectors[g.sectorIndex],q=F?Math.max(.12,F.lightLevel/255):.7,ee=g.intensity*q;h=Bi(h,g.x,g.y,g.z,g.radius,g.r,g.g,g.b,ee,ee*g.radius*.55/(1+T*1e-4))}}let d=u?.strandLights;if(d&&d.length>0)for(let x=0;x<d.length;x++){let g=d[x],A=g.x-f,D=g.y-p,E=g.z-m,T=A*A+D*D+E*E,P=g.radius+520;if(T<P*P&&(!l||Dl(l,g.x,g.y,g.z,g.radius))){let O=ku(a,g.phase),F=g.intensity*(.65+.5*O);h=Bi(h,g.x,g.y,g.z,g.radius,g.r,g.g,g.b,F,F*g.radius*.78/(1+T*14e-5))}}Hi.length=h,h>ln&&Hi.sort((x,g)=>g.score-x.score);let S=Math.min(h,ln);for(let x=0;x<S;x++){let g=Hi[x],A=x*4;i[A+0]=g.x,i[A+1]=g.y,i[A+2]=g.z,i[A+3]=g.radius,s[A+0]=g.r,s[A+1]=g.g,s[A+2]=g.b,s[A+3]=g.intensity}return S}var a6=/^(?:NUKAGE[1-3]|FWATER[1-4]|SWATER[1-4]|LAVA[1-4]|BLOOD[1-3]|SLIME(?:0[1-9]|1[0-2]))$/;function Wi(e){return a6.test(e.toUpperCase())}var Ul=(e,t,n=!1)=>e&7|(n?8:0)|(t&255)<<8,i6=new Set([1,26,27,28,31,32,33,34,117,118]),s6=new Set([2,3,4,16,29,42,50,61,63,75,76,86,90,103,105,106,107,108,109,110,111,112,113,114,115,116]),l6=new Set([10,21,62,87,88,89,120,121,122,123]),c6=new Set([5,6,8,18,19,20,22,23,25,30,36,37,38,44,45,55,56,58,59,60,64,65,69,70,71,72,73,74,77,82,83,84,91,92,93,94,95,96,98,101,102,119,128,129,130,140]),u6=new Set([39,97,125,126]),f6=new Set([11,51,52,124]),m6=new Set([4,5,7,11,16]),d6=9;function Wu(e){let t=new Uint8Array(e.sectors.length),n=new Uint8Array(e.lineDefs.length);for(let o=0;o<e.sectors.length;o++){let a=e.sectors[o].special;m6.has(a)&&(t[o]|=8),a===d6&&(t[o]|=16)}let r=new Map;for(let o=0;o<e.sectors.length;o++){let a=e.sectors[o].tag;if(a===0)continue;let i=r.get(a);i||r.set(a,i=[]),i.push(o)}for(let o=0;o<e.lineDefs.length;o++){let a=e.lineDefs[o],i=a.special;if(i===0)continue;if(u6.has(i)&&(n[o]|=32),f6.has(i)&&(n[o]|=64),i6.has(i)){n[o]|=1;let l=a.sideNum[1],c=l>=0?e.sideDefs[l]:void 0;c&&(t[c.sector]|=1);continue}let s=s6.has(i)?1:l6.has(i)?4:c6.has(i)?128:0;if(s)for(let l of r.get(a.tag)??[])t[l]|=s}return{sector:t,line:n}}function Vu(e){let t=new Set(e),n=new Set;for(let r of t){if(!r.startsWith("SW1"))continue;let o="SW2"+r.slice(3);t.has(o)&&(n.add(r),n.add(o))}return n}var Kt=e=>-e,Bl=e=>e?36:32;function y6(e){let t=/^E(\d)M\d$/i.exec(e);if(t)return`SKY${t[1]}`;let n=/^MAP(\d{2})$/i.exec(e);if(n){let r=parseInt(n[1],10);return r<12?"SKY1":r<21?"SKY2":"SKY3"}return"SKY1"}function P6(e,t){let n=new Uint8Array(8192);for(let r=0;r<4096;r++)n[r*2+0]=t[r]??0,n[r*2+1]=255;return{name:e,width:64,height:64,data:n,masked:!1,leftOffset:0,topOffset:0,category:"flats"}}function A6(e){return e.startsWith("SW1")?"SW2"+e.slice(3):e.startsWith("SW2")?"SW1"+e.slice(3):null}var Yu=new WeakMap;function T6(e,t,n,r){let o=[],a=new Map,i=new Map,s=(h,d)=>{let S=h.get(d.name);return S===void 0&&(S=o.length,o.push(d),h.set(d.name,S)),S},l=h=>{let d=a.get(h);return d!==void 0?d:h==="F_SKY1"||e.checkNumForName(h)<0?-1:s(a,P6(h,e.lump(h)))},c=h=>s(i,h);for(let h of t.sectors)l(h.floorPic),l(h.ceilingPic);for(let h of t.sideDefs)for(let d of[h.topTexture,h.bottomTexture,h.midTexture]){if(d==="-")continue;let S=n.get(d);if(!S)continue;c(S);let x=A6(d);if(x){let g=n.get(x);g&&c(g)}}let u=y6(t.name),f=n.get(u)??n.get("SKY1");if(!f)throw new Error(`no sky texture (${u})`);let p=c(f),m=[];for(let h of Su(e,[...n.keys()])){let d=h.istexture?i:a;if(!h.names.some(x=>d.has(x)))continue;let S=h.names.map(x=>{if(h.istexture){let g=n.get(x);return g?c(g):-1}return l(x)});S.every(x=>x>=0)&&m.push({layers:S,speed:h.speed})}let b=pu(t),v={textures:o,flatLayerOf:a,wallLayerOf:i,cells:b,skyLayer:p,anims:m,scratch:new Float32Array(1<<17),liquidScratch:new Float32Array(8192),maskedScratch:new Float32Array(8192),skyScratch:new Float32Array(16384),surfaces:r?Wu(t):null,switches:r?Vu(n.keys()):new Set,staticLights:Bu(t,b),christmas:Nu(t,b)};return Yu.set(t,v),v}function Hl(e,t,n,r=!1){let o=Yu.get(t)??T6(e,t,n,r),{textures:a,flatLayerOf:i,wallLayerOf:s,cells:l,skyLayer:c,anims:u,surfaces:f,switches:p,staticLights:m,christmas:b}=o,v=Bl(r)/4,h=o.scratch,d=o.liquidScratch,S=o.maskedScratch,x=0,g=0,A=0,D=new Map,E=(V,C)=>{let R=V.length;for(;R<C;)R*=2;let M=new Float32Array(R);return M.set(V),M},T=(V,C,R,M,X,be,pe,Ie,Z)=>{x+v>h.length&&(h=o.scratch=E(h,x+v)),h[x]=V,h[x+1]=C,h[x+2]=R,h[x+3]=M,h[x+4]=X,h[x+5]=be,h[x+6]=pe,h[x+7]=Ie,r&&(h[x+8]=Z),x+=v},P=(V,C,R,M,X,be,pe,Ie,Z)=>{g+v>d.length&&(d=o.liquidScratch=E(d,g+v)),d[g]=V,d[g+1]=C,d[g+2]=R,d[g+3]=M,d[g+4]=X,d[g+5]=be,d[g+6]=pe,d[g+7]=Ie,r&&(d[g+8]=Z),g+=v;let oe=D.get(be);oe?(V<oe.minX&&(oe.minX=V),V>oe.maxX&&(oe.maxX=V),C<oe.minY&&(oe.minY=C),C>oe.maxY&&(oe.maxY=C),R<oe.minZ&&(oe.minZ=R),R>oe.maxZ&&(oe.maxZ=R)):(oe={sectorIndex:be,minX:V,minY:C,minZ:R,maxX:V,maxY:C,maxZ:R},D.set(be,oe))},O=(V,C,R,M,X,be,pe,Ie,Z)=>{A+v>S.length&&(S=o.maskedScratch=E(S,A+v)),S[A]=V,S[A+1]=C,S[A+2]=R,S[A+3]=M,S[A+4]=X,S[A+5]=be,S[A+6]=pe,S[A+7]=Ie,r&&(S[A+8]=Z),A+=v},F=o.skyScratch,q=0,ee=(V,C,R)=>{if(q+3>F.length){let M=new Float32Array(F.length*2);M.set(F),F=o.skyScratch=M}F[q]=V,F[q+1]=C,F[q+2]=R,q+=3};for(let V=0;V<l.length;V++){let C=l[V];if(!C||C.length<3)continue;let R=Hr(t,V),M=t.sectors[R];if(!M)continue;let X=R,be=f?f.sector[R]:0;for(let[pe,Ie,Z,oe,xe]of[[M.floorPic,M.floorHeight,!1,1,be],[M.ceilingPic,M.ceilingHeight,!0,2,be&-25]]){if(pe==="F_SKY1"){for(let Fe=1;Fe<C.length-1;Fe++){let Ze=Z?[C[Fe+1],C[Fe],C[0]]:[C[0],C[Fe],C[Fe+1]];for(let ye of Ze)ee(ye.x,Ie,Kt(ye.y))}continue}let N=i.get(pe);if(N===void 0)continue;let re=oe===1&&Wi(pe),me=Ul(oe,xe,re),Oe=re?P:T;for(let Fe=1;Fe<C.length-1;Fe++){let Ze=Z?[C[Fe+1],C[Fe],C[0]]:[C[0],C[Fe],C[Fe+1]];for(let ye of Ze){let k=Kt(ye.y);Oe(ye.x,Ie,k,ye.x/64,k/64,X,N,2,me)}}}}for(let V of t.segs){let C=t.lineDefs[V.lineDef];if(!C)continue;let R=t.sideDefs[C.sideNum[V.side]];if(!R)continue;let M=t.sectors[R.sector];if(!M)continue;let X=C.sideNum[V.side^1],be=X>=0?t.sideDefs[X]?.sector??-1:-1,pe=be>=0?t.sectors[be]:void 0,Ie=t.vertexes[V.v1],Z=t.vertexes[V.v2];if(!Ie||!Z)continue;let oe=Math.hypot(Z.x-Ie.x,Z.y-Ie.y);if(oe===0)continue;let xe=R.sector,N=bu(Ie.x,Ie.y,Z.x,Z.y),re=R.textureOffset+V.offset,me=f?f.line[V.lineDef]|f.sector[R.sector]&133|(pe?f.sector[be]&133:0):0,Oe=(ye,k,W,$,Se)=>{if(k<=W)return;let ce=n.get(ye);if(!ce)return;let Le=s.get(ce.name);if(Le===void 0)return;let je=Ul(Se,me|(p.has(ye)?2:0)),_e=re/ce.width,B=(re+oe)/ce.width,U=($-k)/ce.height,ae=($-W)/ce.height,Me=Kt(Ie.y),G=Kt(Z.y),ie=Se===4||ce.masked?O:T;ie(Ie.x,k,Me,_e,U,xe,Le,N,je),ie(Z.x,W,G,B,ae,xe,Le,N,je),ie(Z.x,k,G,B,U,xe,Le,N,je),ie(Ie.x,k,Me,_e,U,xe,Le,N,je),ie(Ie.x,W,Me,_e,ae,xe,Le,N,je),ie(Z.x,W,G,B,ae,xe,Le,N,je)};if(!pe){let ye=n.get(R.midTexture);if(ye){let k=C.flags&16?M.floorHeight+ye.height:M.ceilingHeight;Oe(R.midTexture,M.ceilingHeight,M.floorHeight,k+R.rowOffset,6)}continue}let Fe=M.ceilingPic==="F_SKY1"&&pe.ceilingPic==="F_SKY1";if(Fe&&M.ceilingHeight>pe.ceilingHeight){let ye=Kt(Ie.y),k=Kt(Z.y),W=M.ceilingHeight,$=pe.ceilingHeight;ee(Ie.x,W,ye),ee(Z.x,$,k),ee(Z.x,W,k),ee(Ie.x,W,ye),ee(Ie.x,$,ye),ee(Z.x,$,k)}else if(!Fe&&M.ceilingHeight>pe.ceilingHeight&&R.topTexture!=="-"){let ye=n.get(R.topTexture);if(ye){let k=C.flags&8?M.ceilingHeight:pe.ceilingHeight+ye.height;Oe(R.topTexture,M.ceilingHeight,pe.ceilingHeight,k+R.rowOffset,3)}}let Ze=M.floorPic==="F_SKY1"&&pe.floorPic==="F_SKY1";if(Ze&&M.floorHeight<pe.floorHeight){let ye=Kt(Ie.y),k=Kt(Z.y),W=pe.floorHeight,$=M.floorHeight;ee(Ie.x,W,ye),ee(Z.x,$,k),ee(Z.x,W,k),ee(Ie.x,W,ye),ee(Ie.x,$,ye),ee(Z.x,$,k)}else if(!Ze&&M.floorHeight<pe.floorHeight&&R.bottomTexture!=="-"&&n.get(R.bottomTexture)){let k=Fe?pe.ceilingHeight:M.ceilingHeight,W=C.flags&16?k:pe.floorHeight;Oe(R.bottomTexture,pe.floorHeight,M.floorHeight,W+R.rowOffset,5)}if(R.midTexture!=="-"){let ye=n.get(R.midTexture);if(ye){let k=Math.min(M.ceilingHeight,pe.ceilingHeight),W=Math.max(M.floorHeight,pe.floorHeight),$=(C.flags&16?W+ye.height:k)+R.rowOffset;Oe(R.midTexture,Math.min(k,$),Math.max(W,$-ye.height),$,4)}}}let fe=x+g+A;fe>h.length&&(h=o.scratch=E(h,fe)),g>0&&h.set(d.subarray(0,g),x),A>0&&h.set(S.subarray(0,A),x+g);let ne=[...D.values()];return{vertices:h.subarray(0,fe),count:fe/v,opaqueCount:x/v,liquidCount:g/v,maskedCount:A/v,liquidBounds:ne,skyVertices:F.subarray(0,q),skyCount:q/3,textures:a,skyLayer:c,anims:u,staticLights:m,christmas:b}}function ju(e,t){let n=!1;for(let r=0;r<e.length;r++){let o=e[r],a=t[r],i=o.floorHeight/65536,s=o.ceilingHeight/65536;(a.floorHeight!==i||a.ceilingHeight!==s||a.floorPic!==o.floorPic||a.ceilingPic!==o.ceilingPic)&&(a.floorHeight=i,a.ceilingHeight=s,a.floorPic=o.floorPic,a.ceilingPic=o.ceilingPic,n=!0)}return n}function L6(){return{rotate:!1,lump:new Array(8).fill(-1),flip:new Array(8).fill(!1),height:new Array(8).fill(0),topOffset:new Array(8).fill(0)}}function Ga(e){let t=e.checkNumForName("S_START"),n=e.checkNumForName("S_END");if(t<0||n<0)throw new Error("WAD has no S_START/S_END");let r=new Map,o=new Map,a=(s,l,c,u,f,p,m)=>{if(l>=29||c>8)throw new Error(`bad sprite frame chars in ${e.lumps[u].name}`);let b=r.get(s);b||(b=new Map,r.set(s,b));let v=b.get(l);v||(v=L6(),b.set(l,v));let h=o.get(s);if(h||(h=new Set,o.set(s,h)),c===0){if(v.rotate)throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);h.add(l),v.rotate=!1;for(let S=0;S<8;S++)v.lump[S]=u,v.flip[S]=f,v.height[S]=p,v.topOffset[S]=m;return}if(h.has(l))throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);v.rotate=!0;let d=c-1;if(v.lump[d]!==-1)throw new Error(`${s} frame ${String.fromCharCode(65+l)} rot ${c}: two lumps mapped`);v.lump[d]=u,v.flip[d]=f,v.height[d]=p,v.topOffset[d]=m};for(let s=t+1;s<n;s++){let l=e.lumps[s].name;if(l.length<6)continue;let c=e.lumpNum(s),u=new DataView(c.buffer,c.byteOffset,c.byteLength),f=c.byteLength>=8?u.getInt16(2,!0):0,p=c.byteLength>=8?u.getInt16(6,!0):0,m=l.slice(0,4);a(m,l.charCodeAt(4)-65,l.charCodeAt(5)-48,s,!1,f,p),l.length>=8&&a(m,l.charCodeAt(6)-65,l.charCodeAt(7)-48,s,!0,f,p)}let i=new Map;for(let[s,l]of r){let c=Math.max(...l.keys()),u=[];for(let f=0;f<=c;f++){let p=l.get(f);if(!p)throw new Error(`${s}: frame ${String.fromCharCode(65+f)} missing`);if(p.rotate){for(let m=0;m<8;m++)if(p.lump[m]===-1)throw new Error(`${s}: frame ${String.fromCharCode(65+f)} missing rotation ${m+1}`)}u.push(p)}i.set(s,{name:s,frames:u})}return i}function C6(e,t){let n=Math.PI*2,r=t-e+n/8*4.5;return r=(r%n+n)%n,Math.floor(r/n*8)&7}var Vr=[1,-1,1,-1,1,1,-1,1,1,-1,1,1,1,-1,1,1,1,-1,-1,-1,-1,1,-1,-1,1,1,1,1,-1,1,-1,1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,1,1,-1,1,-1,-1],k6=26/32,qu=Vr.map((e,t)=>{let n=0;for(;Vr[(t-n+Vr.length)%Vr.length]===-1;)n++;return 1-n}),Xu=Vr.map((e,t)=>{let n=0;for(;Vr[(t-n+Vr.length)%Vr.length]===-1;)n++;return Number(Math.pow(k6,1+n).toFixed(4))}),N6=Y.MF_NOGRAVITY|Y.MF_MISSILE|Y.MF_SPAWNCEILING;function Wl(e){return!(e.player||e.removed||e.state===0||e.flags&Y.MF_NOSECTOR)}function R6(e,t,n){if(e.flags&N6||e.type===J.MT_BLOOD||e.z>e.floorZ)return 0;let r=Math.max(0,t-n);if(r===0)return 0;let o=e.z/65536,a=e.ceilingZ/65536,i=Math.max(0,a-(o+n));return Math.min(r,i)}function $u(e,t,n,r,o,a,i,s,l){let c=0,u=[];for(let p of e){let m=p.thingList;for(;m;){if(!Wl(m)){m=m.snext;continue}let b=wt[m.state],h=t.get(ir[b.sprite])?.frames[b.frame];if(!h){m=m.snext;continue}let d=h.rotate?C6(m.angle/4294967296*Math.PI*2,Math.atan2(m.y-a,m.x-o)):0,S=h.lump[d],x=S>=0?r(n.lumps[S].name):void 0;if(x===void 0){S>=0&&l&&l(S,n.lumps[S].name),m=m.snext;continue}let g=m.x/65536,A=m.z/65536+R6(m,h.height[d],h.topOffset[d]),D=Kt(m.y/65536),E=m.flags&Y.MF_COUNTKILL?2:m.flags&Y.MF_SPECIAL?3:4,T=(m.flags&Y.MF_SHADOW)!==0,P=(h.flip[d]?1:0)|(T?2:0)|E<<2|d<<5|m.type<<8,O=b.fullbright?-1:Math.max(0,Math.min(15,(m.sector?.lightLevel??255)>>4));if(T){let F=(m.x-o)/65536,q=(m.y-a)/65536;u.push({x:g,y:A,z:D,layer:x,flags:P,light:O,distSq:F*F+q*q})}else if(c<s){let F=c*6;i[F+0]=g,i[F+1]=A,i[F+2]=D,i[F+3]=x,i[F+4]=P,i[F+5]=O,c++}m=m.snext}}let f=0;if(u.length>0&&c<s){u.sort((m,b)=>b.distSq-m.distSq);let p=Math.min(u.length,s-c);for(let m=0;m<p;m++){let b=u[m],v=(c+m)*6;i[v+0]=b.x,i[v+1]=b.y,i[v+2]=b.z,i[v+3]=b.layer,i[v+4]=b.flags,i[v+5]=b.light}f=p}return{opaqueCount:c,fuzzCount:f}}function Zl(e,t,n,r){let o=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,r*o,-1,0,0,r*n*o,0])}function zl(e,t,n,r){let o=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,(r+n)*o,-1,0,0,2*r*n*o,0])}function Kl(e,t,n){let r=Ju(I6(e,t)),o=Ju(Qu(n,r)),a=Qu(r,o);return new Float32Array([o[0],a[0],r[0],0,o[1],a[1],r[1],0,o[2],a[2],r[2],0,-Vl(o,e),-Vl(a,e),-Vl(r,e),1])}function Yl(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++)for(let o=0;o<4;o++)n[r*4+o]=e[o]*t[r*4]+e[4+o]*t[r*4+1]+e[8+o]*t[r*4+2]+e[12+o]*t[r*4+3];return n}var I6=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Vl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Qu=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Ju(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var Bn=320,In=200,Zo=168,O6=100,D6=1.2,Ba=4/3;function e1(e){let t=e.damageCount,n=e.powers[1]|0;if(n>0){let o=12-(n>>6);o>t&&(t=o)}if(t>0){let o=t+7>>3;return o>=8&&(o=7),o+1}if(e.bonusCount>0){let o=e.bonusCount+7>>3;return o>=4&&(o=3),o+9}let r=e.powers[3]|0;return r>128||r>0&&(r&8)!==0?13:0}function Zi(e,t,n){let r=Math.max(1,e),o=Math.max(1,t),a=r/o,i=n?Zo:In,s=i/In,l,c,u;a>=Ba?(c=o,l=o*Ba,u=0):(l=r,c=r/Ba,u=(o-c)*.5);let f=0,p=Math.max(0,Math.min(o-1,Math.round(u))),m=r,b=Math.max(1,Math.min(o-p,Math.round(c*s))),v=m/b,h=i*.5/(Bn*.5),d=h*v*D6;return{vpX:f,vpY:p,vpW:m,vpH:b,vpAspect:v,tanHalfX:d,tanHalfY:h,hudScaleX:l/r,hudScaleY:c/o,viewOffsetY:p/o,viewScaleY:b/o}}function t1(e,t,n,r=In-Zo){if(!t||n<=0||r<=0||e>=1-1e-6)return[];let o=Bn*.5*(1/Math.max(1e-4,e)-1),a=Math.ceil((o+.001)/n),i=[];for(let s=0;s<a;s++)i.push({side:"left",x:-(s+1)*n,y:Zo,w:n,h:r});for(let s=0;s<a;s++)i.push({side:"right",x:Bn+s*n,y:Zo,w:n,h:r});return i}function n1(e,t,n,r){let o=n?Zo/2-O6:0,a=n?Zo:In,i=e.powers[2]|0,s=i>128||i>0&&(i&8)!==0,l;if(r>=0)l=r;else if(wt[t.state]?.fullbright)l=0;else{let c=e.mo?.sector?.lightLevel??255,f=(15-Math.max(0,Math.min(15,(c>>4)+e.extraLight)))*4;l=Math.max(0,Math.min(31,f-23))}return{x:t.sx/65536,y:t.sy/65536+o,clipBottom:a,cmapRow:l,fuzz:s}}function r1(e,t,n,r,o){if(n<=0||r<=0)return null;if(o===void 0||t+r<=o)return{x:e,y:t,w:n,h:r,vMax:1};if(t>=o)return null;let a=o-t;return{x:e,y:t,w:n,h:a,vMax:a/r}}var Pr=null;function o1(e){Pr=e}function H(e,t){Pr?.startSound(e,t)}function a1(e){Pr?.stopSound?.(e)}function lo(e){Pr?.updateSounds?.(e)}function Ha(e){Pr?.start?.(e)}function i1(){Pr?.pauseSound?.()}function s1(){Pr?.resumeSound?.()}function zo(e,t){Pr?.changeMusic(e,t)}function l1(){Pr?.stopMusic()}var Wa=35,F6=9,U6=[30,75,120,90,165,180,180,30,165],G6=[90,90,90,120,90,360,240,30,170],B6=[90,45,90,150,90,90,165,30,135],H6=[U6,G6,B6],W6=[30,90,120,120,90,150,120,120,270,90,210,150,150,150,210,150,420,150,210,150,240,150,180,150,150,300,330,420,300,180,120,30];function f1(e){let t=/^E(\d)M(\d)$/i.exec(e);if(t){let r=parseInt(t[1],10),o=parseInt(t[2],10);return H6[r-1]?.[o-1]??0}let n=/^MAP(\d\d)$/i.exec(e);if(n){let r=parseInt(n[1],10);return W6[r-1]??0}return 0}function m1(e,t){let n=/^E(\d)M(\d)$/i.exec(e);if(n){let o=parseInt(n[1],10),a=parseInt(n[2],10);return t?`E${o}M9`:a===9?`E${o}M${o===1?4:o===2?6:o===3?7:o===4?3:4}`:a===8?`E${o}M1`:`E${o}M${a+1}`}let r=/^MAP(\d\d)$/i.exec(e);if(r){let o=parseInt(r[1],10);if(t){if(o===15)return"MAP31";if(o===31)return"MAP32"}return o===31||o===32?"MAP16":`MAP${String(o+1).padStart(2,"0")}`}return e}function Xi(e,t){return Math.floor(100*e/Math.max(1,t))}var c1=2,zi=50,Ko=50,Ki=16,Yi=168,V6=4,Z6=[[185,164],[148,143],[69,122],[209,102],[116,89],[166,55],[71,56],[135,29],[71,24]],ji=[[224,104],[184,160],[112,136],[72,112],[88,96],[64,48],[192,40],[136,16],[80,16],[64,24]],u1=Wa/3|0,d1=3,qi=e=>e<10?"0"+e:""+e;function p1(){let e=["WIMAP0","WIF","WIENTER","WIOSTK","WIOSTI","WISCRT2","WITIME","WIPAR","WIPCNT","WICOLON","WIMINUS","WISUCKS","WISPLAT","WIURH0","WIURH1"];for(let t=0;t<=9;t++)e.push("WINUM"+t);for(let t=0;t<F6;t++)e.push("WILV0"+t);for(let t=0;t<ji.length;t++)for(let n=0;n<d1;n++)e.push("WIA0"+qi(t)+qi(n));return e}function h1(){let e=ji.map(()=>({ctr:-1,nexttic:0})),t=0,n="stat",r=!1,o=0,a=0,i=!1,s=!1,l=0,c=0,u=0,f=0,p=0,m=1,b=Wa,v=-1,h=-1,d=-1,S=-1,x=-1,g=0,A=!0,D={done:!1,start:F,tick:ne,advance:q,draw:V};function E(){for(let Z=0;Z<e.length;Z++)e[Z].ctr=-1,e[Z].nexttic=t+1+Z*7%u1}function T(){for(let Z of e)t>=Z.nexttic&&(++Z.ctr>=d1&&(Z.ctr=0),Z.nexttic=t+u1)}function P(){n="stat",r=!1,m=1,v=h=d=S=x=-1,b=Wa,E()}function O(){n="next",r=!1,g=V6*Wa,E()}function F(Z){o=Z.last,a=Z.next,i=Z.episodeEnd??!1,s=Z.didsecret??!1,l=Z.kills,c=Z.items,u=Z.secret,f=Z.time,p=Z.par,t=0,D.done=!1,P()}function q(){r=!0}function ee(){T(),r&&m!==10&&(r=!1,v=l,h=c,d=u,S=f,x=p,H(null,"sfx_barexp"),m=10),m===2?(v+=2,t&3||H(null,"sfx_pistol"),v>=l&&(v=l,H(null,"sfx_barexp"),m++)):m===4?(h+=2,t&3||H(null,"sfx_pistol"),h>=c&&(h=c,H(null,"sfx_barexp"),m++)):m===6?(d+=2,t&3||H(null,"sfx_pistol"),d>=u&&(d=u,H(null,"sfx_barexp"),m++)):m===8?(t&3||H(null,"sfx_pistol"),S+=3,S>=f&&(S=f),x+=3,x>=p&&(x=p,S>=f&&(H(null,"sfx_barexp"),m++))):m===10?r&&(H(null,"sfx_sgcock"),i?(n="done",D.done=!0):O()):m&1&&(--b||(m++,b=Wa,m===2?v=0:m===4?h=0:m===6?d=0:m===8&&(S=0,x=0)))}function fe(){T(),!--g||r?(n="done",D.done=!0):A=(g&31)<20}function ne(){t++,n==="stat"?ee():n==="next"&&fe()}function V(Z){let oe=[{name:"WIMAP0",x:0,y:0}];for(let xe=0;xe<e.length;xe++)e[xe].ctr>=0&&oe.push({name:"WIA0"+qi(xe)+qi(e[xe].ctr),x:ji[xe][0],y:ji[xe][1]});return n==="next"?Ie(oe,Z):be(oe,Z),oe}function C(Z,oe,xe,N){let re=oe.get(xe),me=re?re.width:0,Oe=re?re.height:0;return Z.push({name:xe,x:(320-me)/2|0,y:N}),Oe}function R(Z,oe,xe,N,re,me){let Oe=oe.get("WINUM0")?.width??0;if(me<0)if(re===0)me=1;else{me=0;let Ze=re;for(;Ze;)Ze=Ze/10|0,me++}let Fe=re<0;for(Fe&&(re=-re);me-- >0;)xe-=Oe,Z.push({name:"WINUM"+re%10,x:xe,y:N}),re=re/10|0;return Fe&&(xe-=8,Z.push({name:"WIMINUS",x:xe,y:N})),xe}function M(Z,oe,xe,N,re){re<0||(Z.push({name:"WIPCNT",x:xe,y:N}),R(Z,oe,xe,N,re,-1))}function X(Z,oe,xe,N,re){if(re<0)return;let me=oe.get("WICOLON")?.width??0;if(re<=3599){let Oe=1;do{let Fe=(re/Oe|0)%60;xe=R(Z,oe,xe,N,Fe,2)-me,Oe*=60,(Oe===60||(re/Oe|0)>0)&&Z.push({name:"WICOLON",x:xe,y:N})}while((re/Oe|0)>0)}else{let Oe=oe.get("WISUCKS")?.width??0;Z.push({name:"WISUCKS",x:xe-Oe,y:N})}}function be(Z,oe){let N=3*(oe.get("WINUM0")?.height??0)/2|0,re=c1,me=C(Z,oe,"WILV0"+o,re);re+=5*me/4|0,C(Z,oe,"WIF",re);let Oe=320-zi;Z.push({name:"WIOSTK",x:zi,y:Ko}),M(Z,oe,Oe,Ko,v),Z.push({name:"WIOSTI",x:zi,y:Ko+N}),M(Z,oe,Oe,Ko+N,h),Z.push({name:"WISCRT2",x:zi,y:Ko+2*N}),M(Z,oe,Oe,Ko+2*N,d),Z.push({name:"WITIME",x:Ki,y:Yi}),X(Z,oe,160-Ki,Yi,S),Z.push({name:"WIPAR",x:160+Ki,y:Yi}),X(Z,oe,320-Ki,Yi,x)}function pe(Z,oe,xe,N){let[re,me]=Z6[xe];for(let Oe of N){let Fe=oe.get(Oe);if(!Fe)continue;let Ze=re-Fe.leftOffset,ye=me-Fe.topOffset;if(Ze>=0&&Ze+Fe.width<320&&ye>=0&&ye+Fe.height<200){Z.push({name:Oe,x:re,y:me});return}}}function Ie(Z,oe){let xe=o===8?a-1:o;for(let me=0;me<=xe;me++)pe(Z,oe,me,["WISPLAT"]);s&&pe(Z,oe,8,["WISPLAT"]),A&&pe(Z,oe,a,["WIURH0","WIURH1"]);let N=c1,re=C(Z,oe,"WIENTER",N);N+=5*re/4|0,C(Z,oe,"WILV0"+a,N)}return D}var jl=`Once you beat the big badasses and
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
sequel, Inferno!`,z6=`You've done it! The hideous cyber-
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
DOOM! -- Inferno.`,K6=`The loathsome spiderdemon that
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
door with you ...`,Y6=`the spider mastermind must have sent forth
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

next stop, hell on earth!`,j6=[jl,z6,K6,Y6],S1=["FLOOR4_8","SFLR6_1","MFLR8_4","MFLR8_3"];function g1(){return[...S1]}function b1(){return["HELP2","CREDIT","VICTORY2","ENDPIC"]}function x1(){let e=0,t=0,n=!1,r="FLOOR4_8",o="HELP2",a=jl,i=!1;function s(){let c=Math.floor((t-10)/3);return c<=0?0:c>a.length?a.length:c}function l(){e=1,t=0,i=!0}return{get stage(){return e},get count(){return t},get done(){return n},get flat(){return r},get splash(){return o},get text(){return a},get visibleChars(){return s()},start(c={}){let u=Math.max(1,Math.min(4,c.episode??1)),f=c.shareware??!0;e=0,t=0,n=!1,i=!1,a=j6[u-1]??jl,r=S1[u-1]??"FLOOR4_8",u===1?o=f?"HELP2":"CREDIT":u===2?o="VICTORY2":u===4?o="ENDPIC":o="CREDIT"},tick(){n||(t++,e===0&&t>a.length*3+250&&l())},advance(){n||(e===0?s()<a.length?t=10+a.length*3:l():n=!0)},consumeWipe(){return i?(i=!1,!0):!1},draw(c){if(e===1)return[{name:c.has(o)?o:c.has("CREDIT")?"CREDIT":"HELP2",x:0,y:0}];let u=[],f=c.has(r)?r:"FLOOR4_8";if(c.has(f))for(let v=0;v<200;v+=64)for(let h=0;h<320;h+=64)u.push({name:f,x:h,y:v});let p=10,m=10,b=s();for(let v=0;v<b;v++){let h=a[v];if(h===`
`){p=10,m+=11;continue}let d=h.toUpperCase().charCodeAt(0);if(d<33||d>95){p+=4;continue}let S=`STCFN${String(d).padStart(3,"0")}`,x=c.get(S);if(!x){p+=4;continue}p+x.width>320||(u.push({name:S,x:p,y:m}),p+=x.width)}return u}}}var ql=21,Qi=0,Ji=ql-1,Zr=10,Xl=40,q6=8,$l=2*Math.PI/65536,X6=75,$i=X6*Math.PI/180,v1=200;function sr(e){let t=Math.round(e);return t<Qi?Qi:t>Ji?Ji:t}function Va(e){let t=sr(e);return Xl*Math.pow(10,(t-Zr)/10)}function _1(e){return`${(Va(e)/Xl).toFixed(1)}X`}function Ql(e){return`${(Va(e)/Xl).toFixed(1)}\xD7`}function co(e){return Number.isFinite(e)?e<-$i?-$i:e>$i?$i:e:0}function uo(e){return e===0?0:Math.round(Math.tan(co(e))*65536)|0}var es=class{_sensitivity=Zr;_mouseMove=!0;_verticalLook=!1;_invertY=!1;turnAccum=0;forwardAccum=0;pitchAccum=0;get sensitivity(){return this._sensitivity}get factor(){return Va(this._sensitivity)}get mouseMove(){return this._mouseMove}get verticalLook(){return this._verticalLook}get invertY(){return this._invertY}get yAxisMode(){return this._verticalLook?"look":this._mouseMove?"move":"off"}setSensitivity(t){this._sensitivity=sr(t)}setMouseMove(t){this._mouseMove=t,t&&(this._verticalLook=!1),this.forwardAccum=0,this.pitchAccum=0}setVerticalLook(t){this._verticalLook=t,t&&(this._mouseMove=!1),this.forwardAccum=0,this.pitchAccum=0}setInvertY(t){this._invertY=t}onMouseMove(t,n){if(Math.abs(t)>v1||Math.abs(n)>v1)return;let r=this.factor;if(this.turnAccum-=t*r,this._verticalLook){let o=this._invertY?1:-1;this.pitchAccum+=n*o*r*$l}else this._mouseMove&&(this.forwardAccum-=n*(r/q6))}clearAccumulators(){this.turnAccum=0,this.forwardAccum=0,this.pitchAccum=0}drainTic(t){let n=Math.round(this.turnAccum)||0,r=Math.max(-32768,Math.min(32767,n))||0;this.turnAccum=n===r?this.turnAccum-r:0;let o=0;if(this._mouseMove){let i=Math.round(this.forwardAccum)||0;o=Math.max(-t,Math.min(t,i))||0,this.forwardAccum=i===o?this.forwardAccum-o:0}else this.forwardAccum=0;let a=this._verticalLook?this.pitchAccum:0;return this.pitchAccum=0,{angleTurn:r,forwardMove:o,pitchDelta:a}}};var rs="webgpu-doom:options:v1",Jl="webgpu-doom:controls:v1",e0="webgpu-doom:render-pack:v1",os="webgpu-doom:filter-config:v1",as="webgpu-doom:water-pbr:v1",t0="webgpu-doom:automap:v1",n0="webgpu-doom:touch:v1",$6=Object.freeze({options:rs,controls:Jl,renderPack:e0,filters:os,waterPbr:as,automap:t0,touch:n0}),D9=Object.freeze(Object.values($6));function Q6(e){if(!e||typeof e!="object"&&typeof e!="function")return!1;let t=e;return typeof t.getItem=="function"&&typeof t.setItem=="function"&&typeof t.removeItem=="function"}function It(){try{let e=globalThis;if(typeof e.document>"u")return null;let t=e.localStorage;return Q6(t)?t:null}catch{return null}}function Za(e,t=It()){if(!t)return null;try{let n=t.getItem(e);return typeof n=="string"?n:null}catch{return null}}function Yo(e,t=It()){let n=Za(e,t);if(n===null)return null;try{return JSON.parse(n)}catch{return null}}function lr(e,t,n=It()){if(!n)return!1;try{return n.setItem(e,JSON.stringify(t)),!0}catch{return!1}}var is=e=>e&&typeof e=="object"&&!Array.isArray(e)?e:null,Ar=(e,t)=>typeof e=="boolean"?e:t,ss=Object.freeze({alwaysRun:!1,mouseSens:Zr,mouseMove:!0,verticalLook:!1,invertMouseY:!1,autoAim:!0,crosshair:!1});function y1(e){let t=ss,n=is(e);if(!n)return{...t};let r=n.mouseSens,o=typeof r=="number"&&Number.isFinite(r)?sr(r):t.mouseSens,a=Ar(n.verticalLook,t.verticalLook),i=a?!1:Ar(n.mouseMove,t.mouseMove);return{alwaysRun:Ar(n.alwaysRun,t.alwaysRun),mouseSens:o,mouseMove:i,verticalLook:a,invertMouseY:Ar(n.invertMouseY,t.invertMouseY),autoAim:Ar(n.autoAim,t.autoAim),crosshair:Ar(n.crosshair,t.crosshair)}}function P1(e){let t=ss;return e.alwaysRun===t.alwaysRun&&e.mouseSens===t.mouseSens&&e.mouseMove===t.mouseMove&&e.verticalLook===t.verticalLook&&e.invertMouseY===t.invertMouseY&&e.autoAim===t.autoAim&&e.crosshair===t.crosshair}function A1(e=It()){return y1(Yo(Jl,e))}function T1(e,t=It()){return lr(Jl,{v:1,...y1(e)},t)}var r0=/^[a-z0-9][a-z0-9_-]*$/;function w1(e){let t=is(e),n=t?t.id:e;if(typeof n!="string")return null;let r=n.trim();return r.length>0&&r.length<=64&&r0.test(r)?r:null}function M1(e=It()){return w1(Yo(e0,e))}function ls(e,t=It()){let n=w1(e);return n===null?!1:lr(e0,{v:1,id:n},t)}var J6=Object.freeze({followMode:!0,grid:!1});function E1(e){let t=J6,n=is(e);return n?{followMode:Ar(n.followMode,t.followMode),grid:Ar(n.grid,t.grid)}:{...t}}function L1(e=It()){return E1(Yo(t0,e))}function C1(e,t=It()){return lr(t0,{v:1,...E1(e)},t)}var ts=.25,ns=1,k1=.05,N1=.7,cs=Object.freeze({mode:"auto",opacity:N1,leftHanded:!1});function us(e){if(!Number.isFinite(e))return N1;let t=e<ts?ts:e>ns?ns:e;return Math.round(t*20)/20}function R1(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="auto"?"auto":t==="on"||t==="1"||t==="true"||t==="yes"?"on":t==="off"||t==="0"||t==="false"||t==="no"?"off":null}function I1(e){let t=new URLSearchParams(e);if(!t.has("touch"))return null;let n=t.get("touch");return n===null||n.trim()===""?"on":R1(n)}function O1(e){let t=cs,n=is(e);if(!n)return{...t};let r=R1(n.mode)??t.mode,o=typeof n.opacity=="number"&&Number.isFinite(n.opacity)?us(n.opacity):t.opacity;return{mode:r,opacity:o,leftHanded:Ar(n.leftHanded,t.leftHanded)}}function D1(e){let t=cs;return e.mode===t.mode&&Math.abs(e.opacity-t.opacity)<1e-6&&e.leftHanded===t.leftHanded}function F1(e=It()){return O1(Yo(n0,e))}function U1(e,t=It()){return lr(n0,{v:1,...O1(e)},t)}var cr=Object.freeze({sfxVol:8,musVol:8,screenSize:7,messagesOn:!0,detail:0,gamma:0}),za=(e,t,n,r)=>{if(typeof e!="number"||!Number.isFinite(e))return r;let o=Math.round(e);return o<t?t:o>n?n:o};function fs(e){if(!e||typeof e!="object")return{...cr};let t=e;return{sfxVol:za(t.sfxVol,0,15,cr.sfxVol),musVol:za(t.musVol,0,15,cr.musVol),screenSize:za(t.screenSize,0,8,cr.screenSize),messagesOn:typeof t.messagesOn=="boolean"?t.messagesOn:cr.messagesOn,detail:za(t.detail,0,1,cr.detail),gamma:za(t.gamma,0,4,cr.gamma)}}function G1(){return It()}function B1(e=G1()){let t=Yo(rs,e);return t===null?{...cr}:fs(t)}function H1(e,t=G1()){lr(rs,fs(e),t)}var ht=new Int32Array([25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3541,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5748,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22433,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30426,30471,30515,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36555,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40300,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47860,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50065,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53911,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54308,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64601,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65534,65534,65534,65533,65533,65532,65532,65531,65531,65530,65530,65529,65528,65527,65527,65526,65525,65524,65523,65522,65521,65520,65519,65518,65516,65515,65514,65513,65511,65510,65508,65507,65505,65504,65502,65501,65499,65497,65496,65494,65492,65490,65488,65486,65484,65482,65480,65478,65476,65474,65472,65470,65467,65465,65463,65460,65458,65455,65453,65450,65448,65445,65442,65440,65437,65434,65431,65429,65426,65423,65420,65417,65414,65411,65408,65404,65401,65398,65395,65391,65388,65385,65381,65378,65374,65371,65367,65363,65360,65356,65352,65349,65345,65341,65337,65333,65329,65325,65321,65317,65313,65309,65305,65300,65296,65292,65287,65283,65279,65274,65270,65265,65260,65256,65251,65246,65242,65237,65232,65227,65222,65217,65212,65207,65202,65197,65192,65187,65182,65177,65171,65166,65161,65155,65150,65144,65139,65133,65128,65122,65117,65111,65105,65099,65094,65088,65082,65076,65070,65064,65058,65052,65046,65040,65033,65027,65021,65015,65008,65002,64995,64989,64982,64976,64969,64963,64956,64949,64943,64936,64929,64922,64915,64908,64902,64895,64887,64880,64873,64866,64859,64852,64844,64837,64830,64822,64815,64808,64800,64793,64785,64777,64770,64762,64754,64747,64739,64731,64723,64715,64707,64699,64691,64683,64675,64667,64659,64651,64642,64634,64626,64617,64609,64600,64592,64584,64575,64566,64558,64549,64540,64532,64523,64514,64505,64496,64487,64478,64469,64460,64451,64442,64433,64424,64414,64405,64396,64387,64377,64368,64358,64349,64339,64330,64320,64310,64301,64291,64281,64271,64261,64252,64242,64232,64222,64212,64202,64192,64181,64171,64161,64151,64140,64130,64120,64109,64099,64088,64078,64067,64057,64046,64035,64025,64014,64003,63992,63981,63971,63960,63949,63938,63927,63915,63904,63893,63882,63871,63859,63848,63837,63825,63814,63803,63791,63779,63768,63756,63745,63733,63721,63709,63698,63686,63674,63662,63650,63638,63626,63614,63602,63590,63578,63565,63553,63541,63528,63516,63504,63491,63479,63466,63454,63441,63429,63416,63403,63390,63378,63365,63352,63339,63326,63313,63300,63287,63274,63261,63248,63235,63221,63208,63195,63182,63168,63155,63141,63128,63114,63101,63087,63074,63060,63046,63032,63019,63005,62991,62977,62963,62949,62935,62921,62907,62893,62879,62865,62850,62836,62822,62808,62793,62779,62764,62750,62735,62721,62706,62692,62677,62662,62648,62633,62618,62603,62588,62573,62558,62543,62528,62513,62498,62483,62468,62453,62437,62422,62407,62391,62376,62360,62345,62329,62314,62298,62283,62267,62251,62236,62220,62204,62188,62172,62156,62141,62125,62108,62092,62076,62060,62044,62028,62012,61995,61979,61963,61946,61930,61913,61897,61880,61864,61847,61831,61814,61797,61780,61764,61747,61730,61713,61696,61679,61662,61645,61628,61611,61594,61577,61559,61542,61525,61507,61490,61473,61455,61438,61420,61403,61385,61367,61350,61332,61314,61297,61279,61261,61243,61225,61207,61189,61171,61153,61135,61117,61099,61081,61062,61044,61026,61007,60989,60971,60952,60934,60915,60897,60878,60859,60841,60822,60803,60785,60766,60747,60728,60709,60690,60671,60652,60633,60614,60595,60576,60556,60537,60518,60499,60479,60460,60441,60421,60402,60382,60363,60343,60323,60304,60284,60264,60244,60225,60205,60185,60165,60145,60125,60105,60085,60065,60045,60025,60004,59984,59964,59944,59923,59903,59883,59862,59842,59821,59801,59780,59759,59739,59718,59697,59677,59656,59635,59614,59593,59572,59551,59530,59509,59488,59467,59446,59425,59404,59382,59361,59340,59318,59297,59276,59254,59233,59211,59190,59168,59146,59125,59103,59081,59059,59038,59016,58994,58972,58950,58928,58906,58884,58862,58840,58818,58795,58773,58751,58729,58706,58684,58662,58639,58617,58594,58572,58549,58527,58504,58481,58459,58436,58413,58390,58367,58345,58322,58299,58276,58253,58230,58207,58183,58160,58137,58114,58091,58067,58044,58021,57997,57974,57950,57927,57903,57880,57856,57833,57809,57785,57762,57738,57714,57690,57666,57642,57618,57594,57570,57546,57522,57498,57474,57450,57426,57402,57377,57353,57329,57304,57280,57255,57231,57206,57182,57157,57133,57108,57083,57059,57034,57009,56984,56959,56935,56910,56885,56860,56835,56810,56785,56760,56734,56709,56684,56659,56633,56608,56583,56557,56532,56507,56481,56456,56430,56404,56379,56353,56328,56302,56276,56250,56225,56199,56173,56147,56121,56095,56069,56043,56017,55991,55965,55938,55912,55886,55860,55833,55807,55781,55754,55728,55701,55675,55648,55622,55595,55569,55542,55515,55489,55462,55435,55408,55381,55354,55327,55300,55274,55246,55219,55192,55165,55138,55111,55084,55056,55029,55002,54974,54947,54920,54892,54865,54837,54810,54782,54755,54727,54699,54672,54644,54616,54588,54560,54533,54505,54477,54449,54421,54393,54365,54337,54308,54280,54252,54224,54196,54167,54139,54111,54082,54054,54026,53997,53969,53940,53911,53883,53854,53826,53797,53768,53739,53711,53682,53653,53624,53595,53566,53537,53508,53479,53450,53421,53392,53363,53334,53304,53275,53246,53216,53187,53158,53128,53099,53069,53040,53010,52981,52951,52922,52892,52862,52832,52803,52773,52743,52713,52683,52653,52624,52594,52564,52534,52503,52473,52443,52413,52383,52353,52322,52292,52262,52231,52201,52171,52140,52110,52079,52049,52018,51988,51957,51926,51896,51865,51834,51803,51773,51742,51711,51680,51649,51618,51587,51556,51525,51494,51463,51432,51401,51369,51338,51307,51276,51244,51213,51182,51150,51119,51087,51056,51024,50993,50961,50929,50898,50866,50834,50803,50771,50739,50707,50675,50644,50612,50580,50548,50516,50484,50452,50420,50387,50355,50323,50291,50259,50226,50194,50162,50129,50097,50065,50032,5e4,49967,49935,49902,49869,49837,49804,49771,49739,49706,49673,49640,49608,49575,49542,49509,49476,49443,49410,49377,49344,49311,49278,49244,49211,49178,49145,49112,49078,49045,49012,48978,48945,48911,48878,48844,48811,48777,48744,48710,48676,48643,48609,48575,48542,48508,48474,48440,48406,48372,48338,48304,48271,48237,48202,48168,48134,48100,48066,48032,47998,47963,47929,47895,47860,47826,47792,47757,47723,47688,47654,47619,47585,47550,47516,47481,47446,47412,47377,47342,47308,47273,47238,47203,47168,47133,47098,47063,47028,46993,46958,46923,46888,46853,46818,46783,46747,46712,46677,46642,46606,46571,46536,46500,46465,46429,46394,46358,46323,46287,46252,46216,46180,46145,46109,46073,46037,46002,45966,45930,45894,45858,45822,45786,45750,45714,45678,45642,45606,45570,45534,45498,45462,45425,45389,45353,45316,45280,45244,45207,45171,45135,45098,45062,45025,44989,44952,44915,44879,44842,44806,44769,44732,44695,44659,44622,44585,44548,44511,44474,44437,44400,44363,44326,44289,44252,44215,44178,44141,44104,44067,44029,43992,43955,43918,43880,43843,43806,43768,43731,43693,43656,43618,43581,43543,43506,43468,43430,43393,43355,43317,43280,43242,43204,43166,43128,43091,43053,43015,42977,42939,42901,42863,42825,42787,42749,42711,42672,42634,42596,42558,42520,42481,42443,42405,42366,42328,42290,42251,42213,42174,42136,42097,42059,42020,41982,41943,41904,41866,41827,41788,41750,41711,41672,41633,41595,41556,41517,41478,41439,41400,41361,41322,41283,41244,41205,41166,41127,41088,41048,41009,40970,40931,40891,40852,40813,40773,40734,40695,40655,40616,40576,40537,40497,40458,40418,40379,40339,40300,40260,40220,40180,40141,40101,40061,40021,39982,39942,39902,39862,39822,39782,39742,39702,39662,39622,39582,39542,39502,39462,39422,39382,39341,39301,39261,39221,39180,39140,39100,39059,39019,38979,38938,38898,38857,38817,38776,38736,38695,38655,38614,38573,38533,38492,38451,38411,38370,38329,38288,38248,38207,38166,38125,38084,38043,38002,37961,37920,37879,37838,37797,37756,37715,37674,37633,37592,37551,37509,37468,37427,37386,37344,37303,37262,37220,37179,37137,37096,37055,37013,36972,36930,36889,36847,36805,36764,36722,36681,36639,36597,36556,36514,36472,36430,36388,36347,36305,36263,36221,36179,36137,36095,36053,36011,35969,35927,35885,35843,35801,35759,35717,35675,35633,35590,35548,35506,35464,35421,35379,35337,35294,35252,35210,35167,35125,35082,35040,34997,34955,34912,34870,34827,34785,34742,34699,34657,34614,34571,34529,34486,34443,34400,34358,34315,34272,34229,34186,34143,34100,34057,34015,33972,33929,33886,33843,33799,33756,33713,33670,33627,33584,33541,33498,33454,33411,33368,33325,33281,33238,33195,33151,33108,33065,33021,32978,32934,32891,32847,32804,32760,32717,32673,32630,32586,32542,32499,32455,32411,32368,32324,32280,32236,32193,32149,32105,32061,32017,31974,31930,31886,31842,31798,31754,31710,31666,31622,31578,31534,31490,31446,31402,31357,31313,31269,31225,31181,31136,31092,31048,31004,30959,30915,30871,30826,30782,30738,30693,30649,30604,30560,30515,30471,30426,30382,30337,30293,30248,30204,30159,30114,30070,30025,29980,29936,29891,29846,29801,29757,29712,29667,29622,29577,29533,29488,29443,29398,29353,29308,29263,29218,29173,29128,29083,29038,28993,28948,28903,28858,28812,28767,28722,28677,28632,28586,28541,28496,28451,28405,28360,28315,28269,28224,28179,28133,28088,28042,27997,27952,27906,27861,27815,27770,27724,27678,27633,27587,27542,27496,27450,27405,27359,27313,27268,27222,27176,27131,27085,27039,26993,26947,26902,26856,26810,26764,26718,26672,26626,26580,26534,26488,26442,26396,26350,26304,26258,26212,26166,26120,26074,26028,25982,25936,25889,25843,25797,25751,25705,25658,25612,25566,25520,25473,25427,25381,25334,25288,25241,25195,25149,25102,25056,25009,24963,24916,24870,24823,24777,24730,24684,24637,24591,24544,24497,24451,24404,24357,24311,24264,24217,24171,24124,24077,24030,23984,23937,23890,23843,23796,23750,23703,23656,23609,23562,23515,23468,23421,23374,23327,23280,23233,23186,23139,23092,23045,22998,22951,22904,22857,22810,22763,22716,22668,22621,22574,22527,22480,22433,22385,22338,22291,22243,22196,22149,22102,22054,22007,21960,21912,21865,21817,21770,21723,21675,21628,21580,21533,21485,21438,21390,21343,21295,21248,21200,21153,21105,21057,21010,20962,20915,20867,20819,20772,20724,20676,20629,20581,20533,20485,20438,20390,20342,20294,20246,20199,20151,20103,20055,20007,19959,19912,19864,19816,19768,19720,19672,19624,19576,19528,19480,19432,19384,19336,19288,19240,19192,19144,19096,19048,19e3,18951,18903,18855,18807,18759,18711,18663,18614,18566,18518,18470,18421,18373,18325,18277,18228,18180,18132,18084,18035,17987,17939,17890,17842,17793,17745,17697,17648,17600,17551,17503,17455,17406,17358,17309,17261,17212,17164,17115,17067,17018,16970,16921,16872,16824,16775,16727,16678,16629,16581,16532,16484,16435,16386,16338,16289,16240,16191,16143,16094,16045,15997,15948,15899,15850,15802,15753,15704,15655,15606,15557,15509,15460,15411,15362,15313,15264,15215,15167,15118,15069,15020,14971,14922,14873,14824,14775,14726,14677,14628,14579,14530,14481,14432,14383,14334,14285,14236,14187,14138,14089,14040,13990,13941,13892,13843,13794,13745,13696,13646,13597,13548,13499,13450,13401,13351,13302,13253,13204,13154,13105,13056,13007,12957,12908,12859,12810,12760,12711,12662,12612,12563,12514,12464,12415,12366,12316,12267,12218,12168,12119,12069,12020,11970,11921,11872,11822,11773,11723,11674,11624,11575,11525,11476,11426,11377,11327,11278,11228,11179,11129,11080,11030,10981,10931,10882,10832,10782,10733,10683,10634,10584,10534,10485,10435,10386,10336,10286,10237,10187,10137,10088,10038,9988,9939,9889,9839,9790,9740,9690,9640,9591,9541,9491,9442,9392,9342,9292,9243,9193,9143,9093,9043,8994,8944,8894,8844,8794,8745,8695,8645,8595,8545,8496,8446,8396,8346,8296,8246,8196,8147,8097,8047,7997,7947,7897,7847,7797,7747,7697,7648,7598,7548,7498,7448,7398,7348,7298,7248,7198,7148,7098,7048,6998,6948,6898,6848,6798,6748,6698,6648,6598,6548,6498,6448,6398,6348,6298,6248,6198,6148,6098,6048,5998,5948,5898,5848,5798,5748,5697,5647,5597,5547,5497,5447,5397,5347,5297,5247,5197,5146,5096,5046,4996,4946,4896,4846,4796,4745,4695,4645,4595,4545,4495,4445,4394,4344,4294,4244,4194,4144,4093,4043,3993,3943,3893,3843,3792,3742,3692,3642,3592,3541,3491,3441,3391,3341,3291,3240,3190,3140,3090,3039,2989,2939,2889,2839,2788,2738,2688,2638,2587,2537,2487,2437,2387,2336,2286,2236,2186,2135,2085,2035,1985,1934,1884,1834,1784,1733,1683,1633,1583,1532,1482,1432,1382,1331,1281,1231,1181,1130,1080,1030,980,929,879,829,779,728,678,628,578,527,477,427,376,326,276,226,175,125,75,25,-25,-75,-125,-175,-226,-276,-326,-376,-427,-477,-527,-578,-628,-678,-728,-779,-829,-879,-929,-980,-1030,-1080,-1130,-1181,-1231,-1281,-1331,-1382,-1432,-1482,-1532,-1583,-1633,-1683,-1733,-1784,-1834,-1884,-1934,-1985,-2035,-2085,-2135,-2186,-2236,-2286,-2336,-2387,-2437,-2487,-2537,-2588,-2638,-2688,-2738,-2788,-2839,-2889,-2939,-2989,-3039,-3090,-3140,-3190,-3240,-3291,-3341,-3391,-3441,-3491,-3541,-3592,-3642,-3692,-3742,-3792,-3843,-3893,-3943,-3993,-4043,-4093,-4144,-4194,-4244,-4294,-4344,-4394,-4445,-4495,-4545,-4595,-4645,-4695,-4745,-4796,-4846,-4896,-4946,-4996,-5046,-5096,-5146,-5197,-5247,-5297,-5347,-5397,-5447,-5497,-5547,-5597,-5647,-5697,-5748,-5798,-5848,-5898,-5948,-5998,-6048,-6098,-6148,-6198,-6248,-6298,-6348,-6398,-6448,-6498,-6548,-6598,-6648,-6698,-6748,-6798,-6848,-6898,-6948,-6998,-7048,-7098,-7148,-7198,-7248,-7298,-7348,-7398,-7448,-7498,-7548,-7598,-7648,-7697,-7747,-7797,-7847,-7897,-7947,-7997,-8047,-8097,-8147,-8196,-8246,-8296,-8346,-8396,-8446,-8496,-8545,-8595,-8645,-8695,-8745,-8794,-8844,-8894,-8944,-8994,-9043,-9093,-9143,-9193,-9243,-9292,-9342,-9392,-9442,-9491,-9541,-9591,-9640,-9690,-9740,-9790,-9839,-9889,-9939,-9988,-10038,-10088,-10137,-10187,-10237,-10286,-10336,-10386,-10435,-10485,-10534,-10584,-10634,-10683,-10733,-10782,-10832,-10882,-10931,-10981,-11030,-11080,-11129,-11179,-11228,-11278,-11327,-11377,-11426,-11476,-11525,-11575,-11624,-11674,-11723,-11773,-11822,-11872,-11921,-11970,-12020,-12069,-12119,-12168,-12218,-12267,-12316,-12366,-12415,-12464,-12514,-12563,-12612,-12662,-12711,-12760,-12810,-12859,-12908,-12957,-13007,-13056,-13105,-13154,-13204,-13253,-13302,-13351,-13401,-13450,-13499,-13548,-13597,-13647,-13696,-13745,-13794,-13843,-13892,-13941,-13990,-14040,-14089,-14138,-14187,-14236,-14285,-14334,-14383,-14432,-14481,-14530,-14579,-14628,-14677,-14726,-14775,-14824,-14873,-14922,-14971,-15020,-15069,-15118,-15167,-15215,-15264,-15313,-15362,-15411,-15460,-15509,-15557,-15606,-15655,-15704,-15753,-15802,-15850,-15899,-15948,-15997,-16045,-16094,-16143,-16191,-16240,-16289,-16338,-16386,-16435,-16484,-16532,-16581,-16629,-16678,-16727,-16775,-16824,-16872,-16921,-16970,-17018,-17067,-17115,-17164,-17212,-17261,-17309,-17358,-17406,-17455,-17503,-17551,-17600,-17648,-17697,-17745,-17793,-17842,-17890,-17939,-17987,-18035,-18084,-18132,-18180,-18228,-18277,-18325,-18373,-18421,-18470,-18518,-18566,-18614,-18663,-18711,-18759,-18807,-18855,-18903,-18951,-19e3,-19048,-19096,-19144,-19192,-19240,-19288,-19336,-19384,-19432,-19480,-19528,-19576,-19624,-19672,-19720,-19768,-19816,-19864,-19912,-19959,-20007,-20055,-20103,-20151,-20199,-20246,-20294,-20342,-20390,-20438,-20485,-20533,-20581,-20629,-20676,-20724,-20772,-20819,-20867,-20915,-20962,-21010,-21057,-21105,-21153,-21200,-21248,-21295,-21343,-21390,-21438,-21485,-21533,-21580,-21628,-21675,-21723,-21770,-21817,-21865,-21912,-21960,-22007,-22054,-22102,-22149,-22196,-22243,-22291,-22338,-22385,-22433,-22480,-22527,-22574,-22621,-22668,-22716,-22763,-22810,-22857,-22904,-22951,-22998,-23045,-23092,-23139,-23186,-23233,-23280,-23327,-23374,-23421,-23468,-23515,-23562,-23609,-23656,-23703,-23750,-23796,-23843,-23890,-23937,-23984,-24030,-24077,-24124,-24171,-24217,-24264,-24311,-24357,-24404,-24451,-24497,-24544,-24591,-24637,-24684,-24730,-24777,-24823,-24870,-24916,-24963,-25009,-25056,-25102,-25149,-25195,-25241,-25288,-25334,-25381,-25427,-25473,-25520,-25566,-25612,-25658,-25705,-25751,-25797,-25843,-25889,-25936,-25982,-26028,-26074,-26120,-26166,-26212,-26258,-26304,-26350,-26396,-26442,-26488,-26534,-26580,-26626,-26672,-26718,-26764,-26810,-26856,-26902,-26947,-26993,-27039,-27085,-27131,-27176,-27222,-27268,-27313,-27359,-27405,-27450,-27496,-27542,-27587,-27633,-27678,-27724,-27770,-27815,-27861,-27906,-27952,-27997,-28042,-28088,-28133,-28179,-28224,-28269,-28315,-28360,-28405,-28451,-28496,-28541,-28586,-28632,-28677,-28722,-28767,-28812,-28858,-28903,-28948,-28993,-29038,-29083,-29128,-29173,-29218,-29263,-29308,-29353,-29398,-29443,-29488,-29533,-29577,-29622,-29667,-29712,-29757,-29801,-29846,-29891,-29936,-29980,-30025,-30070,-30114,-30159,-30204,-30248,-30293,-30337,-30382,-30426,-30471,-30515,-30560,-30604,-30649,-30693,-30738,-30782,-30826,-30871,-30915,-30959,-31004,-31048,-31092,-31136,-31181,-31225,-31269,-31313,-31357,-31402,-31446,-31490,-31534,-31578,-31622,-31666,-31710,-31754,-31798,-31842,-31886,-31930,-31974,-32017,-32061,-32105,-32149,-32193,-32236,-32280,-32324,-32368,-32411,-32455,-32499,-32542,-32586,-32630,-32673,-32717,-32760,-32804,-32847,-32891,-32934,-32978,-33021,-33065,-33108,-33151,-33195,-33238,-33281,-33325,-33368,-33411,-33454,-33498,-33541,-33584,-33627,-33670,-33713,-33756,-33799,-33843,-33886,-33929,-33972,-34015,-34057,-34100,-34143,-34186,-34229,-34272,-34315,-34358,-34400,-34443,-34486,-34529,-34571,-34614,-34657,-34699,-34742,-34785,-34827,-34870,-34912,-34955,-34997,-35040,-35082,-35125,-35167,-35210,-35252,-35294,-35337,-35379,-35421,-35464,-35506,-35548,-35590,-35633,-35675,-35717,-35759,-35801,-35843,-35885,-35927,-35969,-36011,-36053,-36095,-36137,-36179,-36221,-36263,-36305,-36347,-36388,-36430,-36472,-36514,-36555,-36597,-36639,-36681,-36722,-36764,-36805,-36847,-36889,-36930,-36972,-37013,-37055,-37096,-37137,-37179,-37220,-37262,-37303,-37344,-37386,-37427,-37468,-37509,-37551,-37592,-37633,-37674,-37715,-37756,-37797,-37838,-37879,-37920,-37961,-38002,-38043,-38084,-38125,-38166,-38207,-38248,-38288,-38329,-38370,-38411,-38451,-38492,-38533,-38573,-38614,-38655,-38695,-38736,-38776,-38817,-38857,-38898,-38938,-38979,-39019,-39059,-39100,-39140,-39180,-39221,-39261,-39301,-39341,-39382,-39422,-39462,-39502,-39542,-39582,-39622,-39662,-39702,-39742,-39782,-39822,-39862,-39902,-39942,-39982,-40021,-40061,-40101,-40141,-40180,-40220,-40260,-40299,-40339,-40379,-40418,-40458,-40497,-40537,-40576,-40616,-40655,-40695,-40734,-40773,-40813,-40852,-40891,-40931,-40970,-41009,-41048,-41087,-41127,-41166,-41205,-41244,-41283,-41322,-41361,-41400,-41439,-41478,-41517,-41556,-41595,-41633,-41672,-41711,-41750,-41788,-41827,-41866,-41904,-41943,-41982,-42020,-42059,-42097,-42136,-42174,-42213,-42251,-42290,-42328,-42366,-42405,-42443,-42481,-42520,-42558,-42596,-42634,-42672,-42711,-42749,-42787,-42825,-42863,-42901,-42939,-42977,-43015,-43053,-43091,-43128,-43166,-43204,-43242,-43280,-43317,-43355,-43393,-43430,-43468,-43506,-43543,-43581,-43618,-43656,-43693,-43731,-43768,-43806,-43843,-43880,-43918,-43955,-43992,-44029,-44067,-44104,-44141,-44178,-44215,-44252,-44289,-44326,-44363,-44400,-44437,-44474,-44511,-44548,-44585,-44622,-44659,-44695,-44732,-44769,-44806,-44842,-44879,-44915,-44952,-44989,-45025,-45062,-45098,-45135,-45171,-45207,-45244,-45280,-45316,-45353,-45389,-45425,-45462,-45498,-45534,-45570,-45606,-45642,-45678,-45714,-45750,-45786,-45822,-45858,-45894,-45930,-45966,-46002,-46037,-46073,-46109,-46145,-46180,-46216,-46252,-46287,-46323,-46358,-46394,-46429,-46465,-46500,-46536,-46571,-46606,-46642,-46677,-46712,-46747,-46783,-46818,-46853,-46888,-46923,-46958,-46993,-47028,-47063,-47098,-47133,-47168,-47203,-47238,-47273,-47308,-47342,-47377,-47412,-47446,-47481,-47516,-47550,-47585,-47619,-47654,-47688,-47723,-47757,-47792,-47826,-47860,-47895,-47929,-47963,-47998,-48032,-48066,-48100,-48134,-48168,-48202,-48236,-48271,-48304,-48338,-48372,-48406,-48440,-48474,-48508,-48542,-48575,-48609,-48643,-48676,-48710,-48744,-48777,-48811,-48844,-48878,-48911,-48945,-48978,-49012,-49045,-49078,-49112,-49145,-49178,-49211,-49244,-49278,-49311,-49344,-49377,-49410,-49443,-49476,-49509,-49542,-49575,-49608,-49640,-49673,-49706,-49739,-49771,-49804,-49837,-49869,-49902,-49935,-49967,-5e4,-50032,-50065,-50097,-50129,-50162,-50194,-50226,-50259,-50291,-50323,-50355,-50387,-50420,-50452,-50484,-50516,-50548,-50580,-50612,-50644,-50675,-50707,-50739,-50771,-50803,-50834,-50866,-50898,-50929,-50961,-50993,-51024,-51056,-51087,-51119,-51150,-51182,-51213,-51244,-51276,-51307,-51338,-51369,-51401,-51432,-51463,-51494,-51525,-51556,-51587,-51618,-51649,-51680,-51711,-51742,-51773,-51803,-51834,-51865,-51896,-51926,-51957,-51988,-52018,-52049,-52079,-52110,-52140,-52171,-52201,-52231,-52262,-52292,-52322,-52353,-52383,-52413,-52443,-52473,-52503,-52534,-52564,-52594,-52624,-52653,-52683,-52713,-52743,-52773,-52803,-52832,-52862,-52892,-52922,-52951,-52981,-53010,-53040,-53069,-53099,-53128,-53158,-53187,-53216,-53246,-53275,-53304,-53334,-53363,-53392,-53421,-53450,-53479,-53508,-53537,-53566,-53595,-53624,-53653,-53682,-53711,-53739,-53768,-53797,-53826,-53854,-53883,-53911,-53940,-53969,-53997,-54026,-54054,-54082,-54111,-54139,-54167,-54196,-54224,-54252,-54280,-54308,-54337,-54365,-54393,-54421,-54449,-54477,-54505,-54533,-54560,-54588,-54616,-54644,-54672,-54699,-54727,-54755,-54782,-54810,-54837,-54865,-54892,-54920,-54947,-54974,-55002,-55029,-55056,-55084,-55111,-55138,-55165,-55192,-55219,-55246,-55274,-55300,-55327,-55354,-55381,-55408,-55435,-55462,-55489,-55515,-55542,-55569,-55595,-55622,-55648,-55675,-55701,-55728,-55754,-55781,-55807,-55833,-55860,-55886,-55912,-55938,-55965,-55991,-56017,-56043,-56069,-56095,-56121,-56147,-56173,-56199,-56225,-56250,-56276,-56302,-56328,-56353,-56379,-56404,-56430,-56456,-56481,-56507,-56532,-56557,-56583,-56608,-56633,-56659,-56684,-56709,-56734,-56760,-56785,-56810,-56835,-56860,-56885,-56910,-56935,-56959,-56984,-57009,-57034,-57059,-57083,-57108,-57133,-57157,-57182,-57206,-57231,-57255,-57280,-57304,-57329,-57353,-57377,-57402,-57426,-57450,-57474,-57498,-57522,-57546,-57570,-57594,-57618,-57642,-57666,-57690,-57714,-57738,-57762,-57785,-57809,-57833,-57856,-57880,-57903,-57927,-57950,-57974,-57997,-58021,-58044,-58067,-58091,-58114,-58137,-58160,-58183,-58207,-58230,-58253,-58276,-58299,-58322,-58345,-58367,-58390,-58413,-58436,-58459,-58481,-58504,-58527,-58549,-58572,-58594,-58617,-58639,-58662,-58684,-58706,-58729,-58751,-58773,-58795,-58818,-58840,-58862,-58884,-58906,-58928,-58950,-58972,-58994,-59016,-59038,-59059,-59081,-59103,-59125,-59146,-59168,-59190,-59211,-59233,-59254,-59276,-59297,-59318,-59340,-59361,-59382,-59404,-59425,-59446,-59467,-59488,-59509,-59530,-59551,-59572,-59593,-59614,-59635,-59656,-59677,-59697,-59718,-59739,-59759,-59780,-59801,-59821,-59842,-59862,-59883,-59903,-59923,-59944,-59964,-59984,-60004,-60025,-60045,-60065,-60085,-60105,-60125,-60145,-60165,-60185,-60205,-60225,-60244,-60264,-60284,-60304,-60323,-60343,-60363,-60382,-60402,-60421,-60441,-60460,-60479,-60499,-60518,-60537,-60556,-60576,-60595,-60614,-60633,-60652,-60671,-60690,-60709,-60728,-60747,-60766,-60785,-60803,-60822,-60841,-60859,-60878,-60897,-60915,-60934,-60952,-60971,-60989,-61007,-61026,-61044,-61062,-61081,-61099,-61117,-61135,-61153,-61171,-61189,-61207,-61225,-61243,-61261,-61279,-61297,-61314,-61332,-61350,-61367,-61385,-61403,-61420,-61438,-61455,-61473,-61490,-61507,-61525,-61542,-61559,-61577,-61594,-61611,-61628,-61645,-61662,-61679,-61696,-61713,-61730,-61747,-61764,-61780,-61797,-61814,-61831,-61847,-61864,-61880,-61897,-61913,-61930,-61946,-61963,-61979,-61995,-62012,-62028,-62044,-62060,-62076,-62092,-62108,-62125,-62141,-62156,-62172,-62188,-62204,-62220,-62236,-62251,-62267,-62283,-62298,-62314,-62329,-62345,-62360,-62376,-62391,-62407,-62422,-62437,-62453,-62468,-62483,-62498,-62513,-62528,-62543,-62558,-62573,-62588,-62603,-62618,-62633,-62648,-62662,-62677,-62692,-62706,-62721,-62735,-62750,-62764,-62779,-62793,-62808,-62822,-62836,-62850,-62865,-62879,-62893,-62907,-62921,-62935,-62949,-62963,-62977,-62991,-63005,-63019,-63032,-63046,-63060,-63074,-63087,-63101,-63114,-63128,-63141,-63155,-63168,-63182,-63195,-63208,-63221,-63235,-63248,-63261,-63274,-63287,-63300,-63313,-63326,-63339,-63352,-63365,-63378,-63390,-63403,-63416,-63429,-63441,-63454,-63466,-63479,-63491,-63504,-63516,-63528,-63541,-63553,-63565,-63578,-63590,-63602,-63614,-63626,-63638,-63650,-63662,-63674,-63686,-63698,-63709,-63721,-63733,-63745,-63756,-63768,-63779,-63791,-63803,-63814,-63825,-63837,-63848,-63859,-63871,-63882,-63893,-63904,-63915,-63927,-63938,-63949,-63960,-63971,-63981,-63992,-64003,-64014,-64025,-64035,-64046,-64057,-64067,-64078,-64088,-64099,-64109,-64120,-64130,-64140,-64151,-64161,-64171,-64181,-64192,-64202,-64212,-64222,-64232,-64242,-64252,-64261,-64271,-64281,-64291,-64301,-64310,-64320,-64330,-64339,-64349,-64358,-64368,-64377,-64387,-64396,-64405,-64414,-64424,-64433,-64442,-64451,-64460,-64469,-64478,-64487,-64496,-64505,-64514,-64523,-64532,-64540,-64549,-64558,-64566,-64575,-64584,-64592,-64601,-64609,-64617,-64626,-64634,-64642,-64651,-64659,-64667,-64675,-64683,-64691,-64699,-64707,-64715,-64723,-64731,-64739,-64747,-64754,-64762,-64770,-64777,-64785,-64793,-64800,-64808,-64815,-64822,-64830,-64837,-64844,-64852,-64859,-64866,-64873,-64880,-64887,-64895,-64902,-64908,-64915,-64922,-64929,-64936,-64943,-64949,-64956,-64963,-64969,-64976,-64982,-64989,-64995,-65002,-65008,-65015,-65021,-65027,-65033,-65040,-65046,-65052,-65058,-65064,-65070,-65076,-65082,-65088,-65094,-65099,-65105,-65111,-65117,-65122,-65128,-65133,-65139,-65144,-65150,-65155,-65161,-65166,-65171,-65177,-65182,-65187,-65192,-65197,-65202,-65207,-65212,-65217,-65222,-65227,-65232,-65237,-65242,-65246,-65251,-65256,-65260,-65265,-65270,-65274,-65279,-65283,-65287,-65292,-65296,-65300,-65305,-65309,-65313,-65317,-65321,-65325,-65329,-65333,-65337,-65341,-65345,-65349,-65352,-65356,-65360,-65363,-65367,-65371,-65374,-65378,-65381,-65385,-65388,-65391,-65395,-65398,-65401,-65404,-65408,-65411,-65414,-65417,-65420,-65423,-65426,-65429,-65431,-65434,-65437,-65440,-65442,-65445,-65448,-65450,-65453,-65455,-65458,-65460,-65463,-65465,-65467,-65470,-65472,-65474,-65476,-65478,-65480,-65482,-65484,-65486,-65488,-65490,-65492,-65494,-65496,-65497,-65499,-65501,-65502,-65504,-65505,-65507,-65508,-65510,-65511,-65513,-65514,-65515,-65516,-65518,-65519,-65520,-65521,-65522,-65523,-65524,-65525,-65526,-65527,-65527,-65528,-65529,-65530,-65530,-65531,-65531,-65532,-65532,-65533,-65533,-65534,-65534,-65534,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65534,-65534,-65534,-65533,-65533,-65532,-65532,-65531,-65531,-65530,-65530,-65529,-65528,-65527,-65527,-65526,-65525,-65524,-65523,-65522,-65521,-65520,-65519,-65518,-65516,-65515,-65514,-65513,-65511,-65510,-65508,-65507,-65505,-65504,-65502,-65501,-65499,-65497,-65496,-65494,-65492,-65490,-65488,-65486,-65484,-65482,-65480,-65478,-65476,-65474,-65472,-65470,-65467,-65465,-65463,-65460,-65458,-65455,-65453,-65450,-65448,-65445,-65442,-65440,-65437,-65434,-65431,-65429,-65426,-65423,-65420,-65417,-65414,-65411,-65408,-65404,-65401,-65398,-65395,-65391,-65388,-65385,-65381,-65378,-65374,-65371,-65367,-65363,-65360,-65356,-65352,-65349,-65345,-65341,-65337,-65333,-65329,-65325,-65321,-65317,-65313,-65309,-65305,-65300,-65296,-65292,-65287,-65283,-65279,-65274,-65270,-65265,-65260,-65256,-65251,-65246,-65242,-65237,-65232,-65227,-65222,-65217,-65212,-65207,-65202,-65197,-65192,-65187,-65182,-65177,-65171,-65166,-65161,-65155,-65150,-65144,-65139,-65133,-65128,-65122,-65117,-65111,-65105,-65099,-65094,-65088,-65082,-65076,-65070,-65064,-65058,-65052,-65046,-65040,-65033,-65027,-65021,-65015,-65008,-65002,-64995,-64989,-64982,-64976,-64969,-64963,-64956,-64949,-64943,-64936,-64929,-64922,-64915,-64908,-64902,-64895,-64887,-64880,-64873,-64866,-64859,-64852,-64844,-64837,-64830,-64822,-64815,-64808,-64800,-64793,-64785,-64777,-64770,-64762,-64754,-64747,-64739,-64731,-64723,-64715,-64707,-64699,-64691,-64683,-64675,-64667,-64659,-64651,-64642,-64634,-64626,-64617,-64609,-64601,-64592,-64584,-64575,-64566,-64558,-64549,-64540,-64532,-64523,-64514,-64505,-64496,-64487,-64478,-64469,-64460,-64451,-64442,-64433,-64424,-64414,-64405,-64396,-64387,-64377,-64368,-64358,-64349,-64339,-64330,-64320,-64310,-64301,-64291,-64281,-64271,-64261,-64252,-64242,-64232,-64222,-64212,-64202,-64192,-64181,-64171,-64161,-64151,-64140,-64130,-64120,-64109,-64099,-64088,-64078,-64067,-64057,-64046,-64035,-64025,-64014,-64003,-63992,-63981,-63971,-63960,-63949,-63938,-63927,-63915,-63904,-63893,-63882,-63871,-63859,-63848,-63837,-63825,-63814,-63803,-63791,-63779,-63768,-63756,-63745,-63733,-63721,-63709,-63698,-63686,-63674,-63662,-63650,-63638,-63626,-63614,-63602,-63590,-63578,-63565,-63553,-63541,-63528,-63516,-63504,-63491,-63479,-63466,-63454,-63441,-63429,-63416,-63403,-63390,-63378,-63365,-63352,-63339,-63326,-63313,-63300,-63287,-63274,-63261,-63248,-63235,-63221,-63208,-63195,-63182,-63168,-63155,-63141,-63128,-63114,-63101,-63087,-63074,-63060,-63046,-63032,-63019,-63005,-62991,-62977,-62963,-62949,-62935,-62921,-62907,-62893,-62879,-62865,-62850,-62836,-62822,-62808,-62793,-62779,-62764,-62750,-62735,-62721,-62706,-62692,-62677,-62662,-62648,-62633,-62618,-62603,-62588,-62573,-62558,-62543,-62528,-62513,-62498,-62483,-62468,-62453,-62437,-62422,-62407,-62391,-62376,-62360,-62345,-62329,-62314,-62298,-62283,-62267,-62251,-62236,-62220,-62204,-62188,-62172,-62156,-62141,-62125,-62108,-62092,-62076,-62060,-62044,-62028,-62012,-61995,-61979,-61963,-61946,-61930,-61913,-61897,-61880,-61864,-61847,-61831,-61814,-61797,-61780,-61764,-61747,-61730,-61713,-61696,-61679,-61662,-61645,-61628,-61611,-61594,-61577,-61559,-61542,-61525,-61507,-61490,-61473,-61455,-61438,-61420,-61403,-61385,-61367,-61350,-61332,-61314,-61297,-61279,-61261,-61243,-61225,-61207,-61189,-61171,-61153,-61135,-61117,-61099,-61081,-61062,-61044,-61026,-61007,-60989,-60971,-60952,-60934,-60915,-60897,-60878,-60859,-60841,-60822,-60803,-60785,-60766,-60747,-60728,-60709,-60690,-60671,-60652,-60633,-60614,-60595,-60576,-60556,-60537,-60518,-60499,-60479,-60460,-60441,-60421,-60402,-60382,-60363,-60343,-60323,-60304,-60284,-60264,-60244,-60225,-60205,-60185,-60165,-60145,-60125,-60105,-60085,-60065,-60045,-60025,-60004,-59984,-59964,-59944,-59923,-59903,-59883,-59862,-59842,-59821,-59801,-59780,-59759,-59739,-59718,-59697,-59677,-59656,-59635,-59614,-59593,-59572,-59551,-59530,-59509,-59488,-59467,-59446,-59425,-59404,-59382,-59361,-59340,-59318,-59297,-59276,-59254,-59233,-59211,-59189,-59168,-59146,-59125,-59103,-59081,-59059,-59038,-59016,-58994,-58972,-58950,-58928,-58906,-58884,-58862,-58840,-58818,-58795,-58773,-58751,-58729,-58706,-58684,-58662,-58639,-58617,-58594,-58572,-58549,-58527,-58504,-58481,-58459,-58436,-58413,-58390,-58367,-58345,-58322,-58299,-58276,-58253,-58230,-58207,-58183,-58160,-58137,-58114,-58091,-58067,-58044,-58021,-57997,-57974,-57950,-57927,-57903,-57880,-57856,-57833,-57809,-57785,-57762,-57738,-57714,-57690,-57666,-57642,-57618,-57594,-57570,-57546,-57522,-57498,-57474,-57450,-57426,-57402,-57377,-57353,-57329,-57304,-57280,-57255,-57231,-57206,-57182,-57157,-57133,-57108,-57083,-57059,-57034,-57009,-56984,-56959,-56935,-56910,-56885,-56860,-56835,-56810,-56785,-56760,-56734,-56709,-56684,-56659,-56633,-56608,-56583,-56557,-56532,-56507,-56481,-56456,-56430,-56404,-56379,-56353,-56328,-56302,-56276,-56250,-56225,-56199,-56173,-56147,-56121,-56095,-56069,-56043,-56017,-55991,-55965,-55938,-55912,-55886,-55860,-55833,-55807,-55781,-55754,-55728,-55701,-55675,-55648,-55622,-55595,-55569,-55542,-55515,-55489,-55462,-55435,-55408,-55381,-55354,-55327,-55300,-55274,-55246,-55219,-55192,-55165,-55138,-55111,-55084,-55056,-55029,-55002,-54974,-54947,-54920,-54892,-54865,-54837,-54810,-54782,-54755,-54727,-54699,-54672,-54644,-54616,-54588,-54560,-54533,-54505,-54477,-54449,-54421,-54393,-54365,-54337,-54308,-54280,-54252,-54224,-54196,-54167,-54139,-54111,-54082,-54054,-54026,-53997,-53969,-53940,-53911,-53883,-53854,-53826,-53797,-53768,-53739,-53711,-53682,-53653,-53624,-53595,-53566,-53537,-53508,-53479,-53450,-53421,-53392,-53363,-53334,-53304,-53275,-53246,-53216,-53187,-53158,-53128,-53099,-53069,-53040,-53010,-52981,-52951,-52922,-52892,-52862,-52832,-52803,-52773,-52743,-52713,-52683,-52653,-52624,-52594,-52564,-52534,-52503,-52473,-52443,-52413,-52383,-52353,-52322,-52292,-52262,-52231,-52201,-52171,-52140,-52110,-52079,-52049,-52018,-51988,-51957,-51926,-51896,-51865,-51834,-51803,-51773,-51742,-51711,-51680,-51649,-51618,-51587,-51556,-51525,-51494,-51463,-51432,-51401,-51369,-51338,-51307,-51276,-51244,-51213,-51182,-51150,-51119,-51087,-51056,-51024,-50993,-50961,-50929,-50898,-50866,-50834,-50803,-50771,-50739,-50707,-50675,-50644,-50612,-50580,-50548,-50516,-50484,-50452,-50420,-50387,-50355,-50323,-50291,-50259,-50226,-50194,-50162,-50129,-50097,-50065,-50032,-5e4,-49967,-49935,-49902,-49869,-49837,-49804,-49771,-49739,-49706,-49673,-49640,-49608,-49575,-49542,-49509,-49476,-49443,-49410,-49377,-49344,-49311,-49278,-49244,-49211,-49178,-49145,-49112,-49078,-49045,-49012,-48978,-48945,-48911,-48878,-48844,-48811,-48777,-48744,-48710,-48676,-48643,-48609,-48575,-48542,-48508,-48474,-48440,-48406,-48372,-48338,-48305,-48271,-48237,-48202,-48168,-48134,-48100,-48066,-48032,-47998,-47963,-47929,-47895,-47860,-47826,-47792,-47757,-47723,-47688,-47654,-47619,-47585,-47550,-47516,-47481,-47446,-47412,-47377,-47342,-47307,-47273,-47238,-47203,-47168,-47133,-47098,-47063,-47028,-46993,-46958,-46923,-46888,-46853,-46818,-46783,-46747,-46712,-46677,-46642,-46606,-46571,-46536,-46500,-46465,-46429,-46394,-46358,-46323,-46287,-46251,-46216,-46180,-46145,-46109,-46073,-46037,-46002,-45966,-45930,-45894,-45858,-45822,-45786,-45750,-45714,-45678,-45642,-45606,-45570,-45534,-45498,-45462,-45425,-45389,-45353,-45316,-45280,-45244,-45207,-45171,-45135,-45098,-45062,-45025,-44989,-44952,-44915,-44879,-44842,-44806,-44769,-44732,-44695,-44659,-44622,-44585,-44548,-44511,-44474,-44437,-44400,-44363,-44326,-44289,-44252,-44215,-44178,-44141,-44104,-44067,-44029,-43992,-43955,-43918,-43880,-43843,-43806,-43768,-43731,-43693,-43656,-43618,-43581,-43543,-43506,-43468,-43430,-43393,-43355,-43317,-43280,-43242,-43204,-43166,-43128,-43091,-43053,-43015,-42977,-42939,-42901,-42863,-42825,-42787,-42749,-42711,-42672,-42634,-42596,-42558,-42520,-42481,-42443,-42405,-42366,-42328,-42290,-42251,-42213,-42174,-42136,-42097,-42059,-42020,-41982,-41943,-41904,-41866,-41827,-41788,-41750,-41711,-41672,-41633,-41595,-41556,-41517,-41478,-41439,-41400,-41361,-41322,-41283,-41244,-41205,-41166,-41127,-41087,-41048,-41009,-40970,-40931,-40891,-40852,-40813,-40773,-40734,-40695,-40655,-40616,-40576,-40537,-40497,-40458,-40418,-40379,-40339,-40299,-40260,-40220,-40180,-40141,-40101,-40061,-40021,-39982,-39942,-39902,-39862,-39822,-39782,-39742,-39702,-39662,-39622,-39582,-39542,-39502,-39462,-39422,-39382,-39341,-39301,-39261,-39221,-39180,-39140,-39100,-39059,-39019,-38979,-38938,-38898,-38857,-38817,-38776,-38736,-38695,-38655,-38614,-38573,-38533,-38492,-38451,-38411,-38370,-38329,-38288,-38248,-38207,-38166,-38125,-38084,-38043,-38002,-37961,-37920,-37879,-37838,-37797,-37756,-37715,-37674,-37633,-37592,-37550,-37509,-37468,-37427,-37386,-37344,-37303,-37262,-37220,-37179,-37137,-37096,-37055,-37013,-36972,-36930,-36889,-36847,-36805,-36764,-36722,-36681,-36639,-36597,-36556,-36514,-36472,-36430,-36388,-36347,-36305,-36263,-36221,-36179,-36137,-36095,-36053,-36011,-35969,-35927,-35885,-35843,-35801,-35759,-35717,-35675,-35633,-35590,-35548,-35506,-35464,-35421,-35379,-35337,-35294,-35252,-35210,-35167,-35125,-35082,-35040,-34997,-34955,-34912,-34870,-34827,-34785,-34742,-34699,-34657,-34614,-34571,-34529,-34486,-34443,-34400,-34358,-34315,-34272,-34229,-34186,-34143,-34100,-34057,-34015,-33972,-33929,-33886,-33843,-33799,-33756,-33713,-33670,-33627,-33584,-33541,-33498,-33454,-33411,-33368,-33325,-33281,-33238,-33195,-33151,-33108,-33065,-33021,-32978,-32934,-32891,-32847,-32804,-32760,-32717,-32673,-32630,-32586,-32542,-32499,-32455,-32411,-32368,-32324,-32280,-32236,-32193,-32149,-32105,-32061,-32017,-31974,-31930,-31886,-31842,-31798,-31754,-31710,-31666,-31622,-31578,-31534,-31490,-31446,-31402,-31357,-31313,-31269,-31225,-31181,-31136,-31092,-31048,-31004,-30959,-30915,-30871,-30826,-30782,-30738,-30693,-30649,-30604,-30560,-30515,-30471,-30426,-30382,-30337,-30293,-30248,-30204,-30159,-30114,-30070,-30025,-29980,-29936,-29891,-29846,-29801,-29757,-29712,-29667,-29622,-29577,-29533,-29488,-29443,-29398,-29353,-29308,-29263,-29218,-29173,-29128,-29083,-29038,-28993,-28948,-28903,-28858,-28812,-28767,-28722,-28677,-28632,-28586,-28541,-28496,-28451,-28405,-28360,-28315,-28269,-28224,-28179,-28133,-28088,-28042,-27997,-27952,-27906,-27861,-27815,-27770,-27724,-27678,-27633,-27587,-27542,-27496,-27450,-27405,-27359,-27313,-27268,-27222,-27176,-27131,-27085,-27039,-26993,-26947,-26902,-26856,-26810,-26764,-26718,-26672,-26626,-26580,-26534,-26488,-26442,-26396,-26350,-26304,-26258,-26212,-26166,-26120,-26074,-26028,-25982,-25936,-25889,-25843,-25797,-25751,-25705,-25658,-25612,-25566,-25520,-25473,-25427,-25381,-25334,-25288,-25241,-25195,-25149,-25102,-25056,-25009,-24963,-24916,-24870,-24823,-24777,-24730,-24684,-24637,-24591,-24544,-24497,-24451,-24404,-24357,-24311,-24264,-24217,-24171,-24124,-24077,-24030,-23984,-23937,-23890,-23843,-23796,-23750,-23703,-23656,-23609,-23562,-23515,-23468,-23421,-23374,-23327,-23280,-23233,-23186,-23139,-23092,-23045,-22998,-22951,-22904,-22857,-22810,-22763,-22716,-22668,-22621,-22574,-22527,-22480,-22432,-22385,-22338,-22291,-22243,-22196,-22149,-22102,-22054,-22007,-21960,-21912,-21865,-21817,-21770,-21723,-21675,-21628,-21580,-21533,-21485,-21438,-21390,-21343,-21295,-21248,-21200,-21153,-21105,-21057,-21010,-20962,-20915,-20867,-20819,-20772,-20724,-20676,-20629,-20581,-20533,-20485,-20438,-20390,-20342,-20294,-20246,-20199,-20151,-20103,-20055,-20007,-19959,-19912,-19864,-19816,-19768,-19720,-19672,-19624,-19576,-19528,-19480,-19432,-19384,-19336,-19288,-19240,-19192,-19144,-19096,-19048,-19e3,-18951,-18903,-18855,-18807,-18759,-18711,-18663,-18614,-18566,-18518,-18470,-18421,-18373,-18325,-18277,-18228,-18180,-18132,-18084,-18035,-17987,-17939,-17890,-17842,-17793,-17745,-17697,-17648,-17600,-17551,-17503,-17455,-17406,-17358,-17309,-17261,-17212,-17164,-17115,-17067,-17018,-16970,-16921,-16872,-16824,-16775,-16727,-16678,-16629,-16581,-16532,-16484,-16435,-16386,-16338,-16289,-16240,-16191,-16143,-16094,-16045,-15997,-15948,-15899,-15850,-15802,-15753,-15704,-15655,-15606,-15557,-15509,-15460,-15411,-15362,-15313,-15264,-15215,-15167,-15118,-15069,-15020,-14971,-14922,-14873,-14824,-14775,-14726,-14677,-14628,-14579,-14530,-14481,-14432,-14383,-14334,-14285,-14236,-14187,-14138,-14089,-14040,-13990,-13941,-13892,-13843,-13794,-13745,-13696,-13647,-13597,-13548,-13499,-13450,-13401,-13351,-13302,-13253,-13204,-13154,-13105,-13056,-13007,-12957,-12908,-12859,-12810,-12760,-12711,-12662,-12612,-12563,-12514,-12464,-12415,-12366,-12316,-12267,-12217,-12168,-12119,-12069,-12020,-11970,-11921,-11872,-11822,-11773,-11723,-11674,-11624,-11575,-11525,-11476,-11426,-11377,-11327,-11278,-11228,-11179,-11129,-11080,-11030,-10981,-10931,-10882,-10832,-10782,-10733,-10683,-10634,-10584,-10534,-10485,-10435,-10386,-10336,-10286,-10237,-10187,-10137,-10088,-10038,-9988,-9939,-9889,-9839,-9790,-9740,-9690,-9640,-9591,-9541,-9491,-9442,-9392,-9342,-9292,-9243,-9193,-9143,-9093,-9043,-8994,-8944,-8894,-8844,-8794,-8745,-8695,-8645,-8595,-8545,-8496,-8446,-8396,-8346,-8296,-8246,-8196,-8147,-8097,-8047,-7997,-7947,-7897,-7847,-7797,-7747,-7697,-7648,-7598,-7548,-7498,-7448,-7398,-7348,-7298,-7248,-7198,-7148,-7098,-7048,-6998,-6948,-6898,-6848,-6798,-6748,-6698,-6648,-6598,-6548,-6498,-6448,-6398,-6348,-6298,-6248,-6198,-6148,-6098,-6048,-5998,-5948,-5898,-5848,-5798,-5747,-5697,-5647,-5597,-5547,-5497,-5447,-5397,-5347,-5297,-5247,-5197,-5146,-5096,-5046,-4996,-4946,-4896,-4846,-4796,-4745,-4695,-4645,-4595,-4545,-4495,-4445,-4394,-4344,-4294,-4244,-4194,-4144,-4093,-4043,-3993,-3943,-3893,-3843,-3792,-3742,-3692,-3642,-3592,-3541,-3491,-3441,-3391,-3341,-3291,-3240,-3190,-3140,-3090,-3039,-2989,-2939,-2889,-2839,-2788,-2738,-2688,-2638,-2588,-2537,-2487,-2437,-2387,-2336,-2286,-2236,-2186,-2135,-2085,-2035,-1985,-1934,-1884,-1834,-1784,-1733,-1683,-1633,-1583,-1532,-1482,-1432,-1382,-1331,-1281,-1231,-1181,-1130,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3542,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5747,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22432,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30427,30471,30516,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36556,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40299,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47861,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50064,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53912,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54309,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64600,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535]),bt=ht.subarray(8192/4),B9=new Int32Array([-170910304,-56965752,-34178904,-24413316,-18988036,-15535599,-13145455,-11392683,-10052327,-8994149,-8137527,-7429880,-6835455,-6329090,-5892567,-5512368,-5178251,-4882318,-4618375,-4381502,-4167737,-3973855,-3797206,-3635590,-3487165,-3350381,-3223918,-3106651,-2997613,-2895966,-2800983,-2712030,-2628549,-2550052,-2476104,-2406322,-2340362,-2277919,-2218719,-2162516,-2109087,-2058233,-2009771,-1963536,-1919378,-1877161,-1836758,-1798063,-1760956,-1725348,-1691149,-1658278,-1626658,-1596220,-1566898,-1538632,-1511367,-1485049,-1459630,-1435065,-1411312,-1388330,-1366084,-1344537,-1323658,-1303416,-1283783,-1264730,-1246234,-1228269,-1210813,-1193846,-1177345,-1161294,-1145673,-1130465,-1115654,-1101225,-1087164,-1073455,-1060087,-1047046,-1034322,-1021901,-1009774,-997931,-986361,-975054,-964003,-953199,-942633,-932298,-922186,-912289,-902602,-893117,-883829,-874730,-865817,-857081,-848520,-840127,-831898,-823827,-815910,-808143,-800521,-793041,-785699,-778490,-771411,-764460,-757631,-750922,-744331,-737853,-731486,-725227,-719074,-713023,-707072,-701219,-695462,-689797,-684223,-678737,-673338,-668024,-662792,-657640,-652568,-647572,-642651,-637803,-633028,-628323,-623686,-619117,-614613,-610174,-605798,-601483,-597229,-593033,-588896,-584815,-580789,-576818,-572901,-569035,-565221,-561456,-557741,-554074,-550455,-546881,-543354,-539870,-536431,-533034,-529680,-526366,-523094,-519861,-516667,-513512,-510394,-507313,-504269,-501261,-498287,-495348,-492443,-489571,-486732,-483925,-481150,-478406,-475692,-473009,-470355,-467730,-465133,-462565,-460024,-457511,-455024,-452564,-450129,-447720,-445337,-442978,-440643,-438332,-436045,-433781,-431540,-429321,-427125,-424951,-422798,-420666,-418555,-416465,-414395,-412344,-410314,-408303,-406311,-404338,-402384,-400448,-398530,-396630,-394747,-392882,-391034,-389202,-387387,-385589,-383807,-382040,-380290,-378555,-376835,-375130,-373440,-371765,-370105,-368459,-366826,-365208,-363604,-362013,-360436,-358872,-357321,-355783,-354257,-352744,-351244,-349756,-348280,-346816,-345364,-343924,-342495,-341078,-339671,-338276,-336892,-335519,-334157,-332805,-331464,-330133,-328812,-327502,-326201,-324910,-323629,-322358,-321097,-319844,-318601,-317368,-316143,-314928,-313721,-312524,-311335,-310154,-308983,-307819,-306664,-305517,-304379,-303248,-302126,-301011,-299904,-298805,-297714,-296630,-295554,-294485,-293423,-292369,-291322,-290282,-289249,-288223,-287204,-286192,-285186,-284188,-283195,-282210,-281231,-280258,-279292,-278332,-277378,-276430,-275489,-274553,-273624,-272700,-271782,-270871,-269965,-269064,-268169,-267280,-266397,-265519,-264646,-263779,-262917,-262060,-261209,-260363,-259522,-258686,-257855,-257029,-256208,-255392,-254581,-253774,-252973,-252176,-251384,-250596,-249813,-249035,-248261,-247492,-246727,-245966,-245210,-244458,-243711,-242967,-242228,-241493,-240763,-240036,-239314,-238595,-237881,-237170,-236463,-235761,-235062,-234367,-233676,-232988,-232304,-231624,-230948,-230275,-229606,-228941,-228279,-227621,-226966,-226314,-225666,-225022,-224381,-223743,-223108,-222477,-221849,-221225,-220603,-219985,-219370,-218758,-218149,-217544,-216941,-216341,-215745,-215151,-214561,-213973,-213389,-212807,-212228,-211652,-211079,-210509,-209941,-209376,-208815,-208255,-207699,-207145,-206594,-206045,-205500,-204956,-204416,-203878,-203342,-202809,-202279,-201751,-201226,-200703,-200182,-199664,-199149,-198636,-198125,-197616,-197110,-196606,-196105,-195606,-195109,-194614,-194122,-193631,-193143,-192658,-192174,-191693,-191213,-190736,-190261,-189789,-189318,-188849,-188382,-187918,-187455,-186995,-186536,-186080,-185625,-185173,-184722,-184274,-183827,-183382,-182939,-182498,-182059,-181622,-181186,-180753,-180321,-179891,-179463,-179037,-178612,-178190,-177769,-177349,-176932,-176516,-176102,-175690,-175279,-174870,-174463,-174057,-173653,-173251,-172850,-172451,-172053,-171657,-171263,-170870,-170479,-170089,-169701,-169315,-168930,-168546,-168164,-167784,-167405,-167027,-166651,-166277,-165904,-165532,-165162,-164793,-164426,-164060,-163695,-163332,-162970,-162610,-162251,-161893,-161537,-161182,-160828,-160476,-160125,-159775,-159427,-159079,-158734,-158389,-158046,-157704,-157363,-157024,-156686,-156349,-156013,-155678,-155345,-155013,-154682,-154352,-154024,-153697,-153370,-153045,-152722,-152399,-152077,-151757,-151438,-151120,-150803,-150487,-150172,-149859,-149546,-149235,-148924,-148615,-148307,-148e3,-147693,-147388,-147084,-146782,-146480,-146179,-145879,-145580,-145282,-144986,-144690,-144395,-144101,-143808,-143517,-143226,-142936,-142647,-142359,-142072,-141786,-141501,-141217,-140934,-140651,-140370,-140090,-139810,-139532,-139254,-138977,-138701,-138426,-138152,-137879,-137607,-137335,-137065,-136795,-136526,-136258,-135991,-135725,-135459,-135195,-134931,-134668,-134406,-134145,-133884,-133625,-133366,-133108,-132851,-132594,-132339,-132084,-131830,-131576,-131324,-131072,-130821,-130571,-130322,-130073,-129825,-129578,-129332,-129086,-128841,-128597,-128353,-128111,-127869,-127627,-127387,-127147,-126908,-126669,-126432,-126195,-125959,-125723,-125488,-125254,-125020,-124787,-124555,-124324,-124093,-123863,-123633,-123404,-123176,-122949,-122722,-122496,-122270,-122045,-121821,-121597,-121374,-121152,-120930,-120709,-120489,-120269,-120050,-119831,-119613,-119396,-119179,-118963,-118747,-118532,-118318,-118104,-117891,-117678,-117466,-117254,-117044,-116833,-116623,-116414,-116206,-115998,-115790,-115583,-115377,-115171,-114966,-114761,-114557,-114354,-114151,-113948,-113746,-113545,-113344,-113143,-112944,-112744,-112546,-112347,-112150,-111952,-111756,-111560,-111364,-111169,-110974,-110780,-110586,-110393,-110200,-110008,-109817,-109626,-109435,-109245,-109055,-108866,-108677,-108489,-108301,-108114,-107927,-107741,-107555,-107369,-107184,-107e3,-106816,-106632,-106449,-106266,-106084,-105902,-105721,-105540,-105360,-105180,-105e3,-104821,-104643,-104465,-104287,-104109,-103933,-103756,-103580,-103404,-103229,-103054,-102880,-102706,-102533,-102360,-102187,-102015,-101843,-101671,-101500,-101330,-101159,-100990,-100820,-100651,-100482,-100314,-100146,-99979,-99812,-99645,-99479,-99313,-99148,-98982,-98818,-98653,-98489,-98326,-98163,-98e3,-97837,-97675,-97513,-97352,-97191,-97030,-96870,-96710,-96551,-96391,-96233,-96074,-95916,-95758,-95601,-95444,-95287,-95131,-94975,-94819,-94664,-94509,-94354,-94200,-94046,-93892,-93739,-93586,-93434,-93281,-93129,-92978,-92826,-92675,-92525,-92375,-92225,-92075,-91926,-91777,-91628,-91480,-91332,-91184,-91036,-90889,-90742,-90596,-90450,-90304,-90158,-90013,-89868,-89724,-89579,-89435,-89292,-89148,-89005,-88862,-88720,-88577,-88435,-88294,-88152,-88011,-87871,-87730,-87590,-87450,-87310,-87171,-87032,-86893,-86755,-86616,-86479,-86341,-86204,-86066,-85930,-85793,-85657,-85521,-85385,-85250,-85114,-84980,-84845,-84710,-84576,-84443,-84309,-84176,-84043,-83910,-83777,-83645,-83513,-83381,-83250,-83118,-82987,-82857,-82726,-82596,-82466,-82336,-82207,-82078,-81949,-81820,-81691,-81563,-81435,-81307,-81180,-81053,-80925,-80799,-80672,-80546,-80420,-80294,-80168,-80043,-79918,-79793,-79668,-79544,-79420,-79296,-79172,-79048,-78925,-78802,-78679,-78557,-78434,-78312,-78190,-78068,-77947,-77826,-77705,-77584,-77463,-77343,-77223,-77103,-76983,-76864,-76744,-76625,-76506,-76388,-76269,-76151,-76033,-75915,-75797,-75680,-75563,-75446,-75329,-75213,-75096,-74980,-74864,-74748,-74633,-74517,-74402,-74287,-74172,-74058,-73944,-73829,-73715,-73602,-73488,-73375,-73262,-73149,-73036,-72923,-72811,-72699,-72587,-72475,-72363,-72252,-72140,-72029,-71918,-71808,-71697,-71587,-71477,-71367,-71257,-71147,-71038,-70929,-70820,-70711,-70602,-70494,-70385,-70277,-70169,-70061,-69954,-69846,-69739,-69632,-69525,-69418,-69312,-69205,-69099,-68993,-68887,-68781,-68676,-68570,-68465,-68360,-68255,-68151,-68046,-67942,-67837,-67733,-67629,-67526,-67422,-67319,-67216,-67113,-67010,-66907,-66804,-66702,-66600,-66498,-66396,-66294,-66192,-66091,-65989,-65888,-65787,-65686,-65586,-65485,-65385,-65285,-65185,-65085,-64985,-64885,-64786,-64687,-64587,-64488,-64389,-64291,-64192,-64094,-63996,-63897,-63799,-63702,-63604,-63506,-63409,-63312,-63215,-63118,-63021,-62924,-62828,-62731,-62635,-62539,-62443,-62347,-62251,-62156,-62060,-61965,-61870,-61775,-61680,-61585,-61491,-61396,-61302,-61208,-61114,-61020,-60926,-60833,-60739,-60646,-60552,-60459,-60366,-60273,-60181,-60088,-59996,-59903,-59811,-59719,-59627,-59535,-59444,-59352,-59261,-59169,-59078,-58987,-58896,-58805,-58715,-58624,-58534,-58443,-58353,-58263,-58173,-58083,-57994,-57904,-57815,-57725,-57636,-57547,-57458,-57369,-57281,-57192,-57104,-57015,-56927,-56839,-56751,-56663,-56575,-56487,-56400,-56312,-56225,-56138,-56051,-55964,-55877,-55790,-55704,-55617,-55531,-55444,-55358,-55272,-55186,-55100,-55015,-54929,-54843,-54758,-54673,-54587,-54502,-54417,-54333,-54248,-54163,-54079,-53994,-53910,-53826,-53741,-53657,-53574,-53490,-53406,-53322,-53239,-53156,-53072,-52989,-52906,-52823,-52740,-52657,-52575,-52492,-52410,-52327,-52245,-52163,-52081,-51999,-51917,-51835,-51754,-51672,-51591,-51509,-51428,-51347,-51266,-51185,-51104,-51023,-50942,-50862,-50781,-50701,-50621,-50540,-50460,-50380,-50300,-50221,-50141,-50061,-49982,-49902,-49823,-49744,-49664,-49585,-49506,-49427,-49349,-49270,-49191,-49113,-49034,-48956,-48878,-48799,-48721,-48643,-48565,-48488,-48410,-48332,-48255,-48177,-48100,-48022,-47945,-47868,-47791,-47714,-47637,-47560,-47484,-47407,-47331,-47254,-47178,-47102,-47025,-46949,-46873,-46797,-46721,-46646,-46570,-46494,-46419,-46343,-46268,-46193,-46118,-46042,-45967,-45892,-45818,-45743,-45668,-45593,-45519,-45444,-45370,-45296,-45221,-45147,-45073,-44999,-44925,-44851,-44778,-44704,-44630,-44557,-44483,-44410,-44337,-44263,-44190,-44117,-44044,-43971,-43898,-43826,-43753,-43680,-43608,-43535,-43463,-43390,-43318,-43246,-43174,-43102,-43030,-42958,-42886,-42814,-42743,-42671,-42600,-42528,-42457,-42385,-42314,-42243,-42172,-42101,-42030,-41959,-41888,-41817,-41747,-41676,-41605,-41535,-41465,-41394,-41324,-41254,-41184,-41113,-41043,-40973,-40904,-40834,-40764,-40694,-40625,-40555,-40486,-40416,-40347,-40278,-40208,-40139,-40070,-40001,-39932,-39863,-39794,-39726,-39657,-39588,-39520,-39451,-39383,-39314,-39246,-39178,-39110,-39042,-38973,-38905,-38837,-38770,-38702,-38634,-38566,-38499,-38431,-38364,-38296,-38229,-38161,-38094,-38027,-37960,-37893,-37826,-37759,-37692,-37625,-37558,-37491,-37425,-37358,-37291,-37225,-37158,-37092,-37026,-36959,-36893,-36827,-36761,-36695,-36629,-36563,-36497,-36431,-36365,-36300,-36234,-36168,-36103,-36037,-35972,-35907,-35841,-35776,-35711,-35646,-35580,-35515,-35450,-35385,-35321,-35256,-35191,-35126,-35062,-34997,-34932,-34868,-34803,-34739,-34675,-34610,-34546,-34482,-34418,-34354,-34289,-34225,-34162,-34098,-34034,-33970,-33906,-33843,-33779,-33715,-33652,-33588,-33525,-33461,-33398,-33335,-33272,-33208,-33145,-33082,-33019,-32956,-32893,-32830,-32767,-32705,-32642,-32579,-32516,-32454,-32391,-32329,-32266,-32204,-32141,-32079,-32017,-31955,-31892,-31830,-31768,-31706,-31644,-31582,-31520,-31458,-31396,-31335,-31273,-31211,-31150,-31088,-31026,-30965,-30904,-30842,-30781,-30719,-30658,-30597,-30536,-30474,-30413,-30352,-30291,-30230,-30169,-30108,-30048,-29987,-29926,-29865,-29805,-29744,-29683,-29623,-29562,-29502,-29441,-29381,-29321,-29260,-29200,-29140,-29080,-29020,-28959,-28899,-28839,-28779,-28719,-28660,-28600,-28540,-28480,-28420,-28361,-28301,-28241,-28182,-28122,-28063,-28003,-27944,-27884,-27825,-27766,-27707,-27647,-27588,-27529,-27470,-27411,-27352,-27293,-27234,-27175,-27116,-27057,-26998,-26940,-26881,-26822,-26763,-26705,-26646,-26588,-26529,-26471,-26412,-26354,-26295,-26237,-26179,-26120,-26062,-26004,-25946,-25888,-25830,-25772,-25714,-25656,-25598,-25540,-25482,-25424,-25366,-25308,-25251,-25193,-25135,-25078,-25020,-24962,-24905,-24847,-24790,-24732,-24675,-24618,-24560,-24503,-24446,-24389,-24331,-24274,-24217,-24160,-24103,-24046,-23989,-23932,-23875,-23818,-23761,-23704,-23647,-23591,-23534,-23477,-23420,-23364,-23307,-23250,-23194,-23137,-23081,-23024,-22968,-22911,-22855,-22799,-22742,-22686,-22630,-22573,-22517,-22461,-22405,-22349,-22293,-22237,-22181,-22125,-22069,-22013,-21957,-21901,-21845,-21789,-21733,-21678,-21622,-21566,-21510,-21455,-21399,-21343,-21288,-21232,-21177,-21121,-21066,-21010,-20955,-20900,-20844,-20789,-20734,-20678,-20623,-20568,-20513,-20457,-20402,-20347,-20292,-20237,-20182,-20127,-20072,-20017,-19962,-19907,-19852,-19797,-19742,-19688,-19633,-19578,-19523,-19469,-19414,-19359,-19305,-19250,-19195,-19141,-19086,-19032,-18977,-18923,-18868,-18814,-18760,-18705,-18651,-18597,-18542,-18488,-18434,-18380,-18325,-18271,-18217,-18163,-18109,-18055,-18001,-17946,-17892,-17838,-17784,-17731,-17677,-17623,-17569,-17515,-17461,-17407,-17353,-17300,-17246,-17192,-17138,-17085,-17031,-16977,-16924,-16870,-16817,-16763,-16710,-16656,-16603,-16549,-16496,-16442,-16389,-16335,-16282,-16229,-16175,-16122,-16069,-16015,-15962,-15909,-15856,-15802,-15749,-15696,-15643,-15590,-15537,-15484,-15431,-15378,-15325,-15272,-15219,-15166,-15113,-15060,-15007,-14954,-14901,-14848,-14795,-14743,-14690,-14637,-14584,-14531,-14479,-14426,-14373,-14321,-14268,-14215,-14163,-14110,-14057,-14005,-13952,-13900,-13847,-13795,-13742,-13690,-13637,-13585,-13533,-13480,-13428,-13375,-13323,-13271,-13218,-13166,-13114,-13062,-13009,-12957,-12905,-12853,-12800,-12748,-12696,-12644,-12592,-12540,-12488,-12436,-12383,-12331,-12279,-12227,-12175,-12123,-12071,-12019,-11967,-11916,-11864,-11812,-11760,-11708,-11656,-11604,-11552,-11501,-11449,-11397,-11345,-11293,-11242,-11190,-11138,-11086,-11035,-10983,-10931,-10880,-10828,-10777,-10725,-10673,-10622,-10570,-10519,-10467,-10415,-10364,-10312,-10261,-10209,-10158,-10106,-10055,-10004,-9952,-9901,-9849,-9798,-9747,-9695,-9644,-9592,-9541,-9490,-9438,-9387,-9336,-9285,-9233,-9182,-9131,-9080,-9028,-8977,-8926,-8875,-8824,-8772,-8721,-8670,-8619,-8568,-8517,-8466,-8414,-8363,-8312,-8261,-8210,-8159,-8108,-8057,-8006,-7955,-7904,-7853,-7802,-7751,-7700,-7649,-7598,-7547,-7496,-7445,-7395,-7344,-7293,-7242,-7191,-7140,-7089,-7038,-6988,-6937,-6886,-6835,-6784,-6733,-6683,-6632,-6581,-6530,-6480,-6429,-6378,-6327,-6277,-6226,-6175,-6124,-6074,-6023,-5972,-5922,-5871,-5820,-5770,-5719,-5668,-5618,-5567,-5517,-5466,-5415,-5365,-5314,-5264,-5213,-5162,-5112,-5061,-5011,-4960,-4910,-4859,-4808,-4758,-4707,-4657,-4606,-4556,-4505,-4455,-4404,-4354,-4303,-4253,-4202,-4152,-4101,-4051,-4001,-3950,-3900,-3849,-3799,-3748,-3698,-3648,-3597,-3547,-3496,-3446,-3395,-3345,-3295,-3244,-3194,-3144,-3093,-3043,-2992,-2942,-2892,-2841,-2791,-2741,-2690,-2640,-2590,-2539,-2489,-2439,-2388,-2338,-2288,-2237,-2187,-2137,-2086,-2036,-1986,-1935,-1885,-1835,-1784,-1734,-1684,-1633,-1583,-1533,-1483,-1432,-1382,-1332,-1281,-1231,-1181,-1131,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1131,1181,1231,1281,1332,1382,1432,1483,1533,1583,1633,1684,1734,1784,1835,1885,1935,1986,2036,2086,2137,2187,2237,2288,2338,2388,2439,2489,2539,2590,2640,2690,2741,2791,2841,2892,2942,2992,3043,3093,3144,3194,3244,3295,3345,3395,3446,3496,3547,3597,3648,3698,3748,3799,3849,3900,3950,4001,4051,4101,4152,4202,4253,4303,4354,4404,4455,4505,4556,4606,4657,4707,4758,4808,4859,4910,4960,5011,5061,5112,5162,5213,5264,5314,5365,5415,5466,5517,5567,5618,5668,5719,5770,5820,5871,5922,5972,6023,6074,6124,6175,6226,6277,6327,6378,6429,6480,6530,6581,6632,6683,6733,6784,6835,6886,6937,6988,7038,7089,7140,7191,7242,7293,7344,7395,7445,7496,7547,7598,7649,7700,7751,7802,7853,7904,7955,8006,8057,8108,8159,8210,8261,8312,8363,8414,8466,8517,8568,8619,8670,8721,8772,8824,8875,8926,8977,9028,9080,9131,9182,9233,9285,9336,9387,9438,9490,9541,9592,9644,9695,9747,9798,9849,9901,9952,10004,10055,10106,10158,10209,10261,10312,10364,10415,10467,10519,10570,10622,10673,10725,10777,10828,10880,10931,10983,11035,11086,11138,11190,11242,11293,11345,11397,11449,11501,11552,11604,11656,11708,11760,11812,11864,11916,11967,12019,12071,12123,12175,12227,12279,12331,12383,12436,12488,12540,12592,12644,12696,12748,12800,12853,12905,12957,13009,13062,13114,13166,13218,13271,13323,13375,13428,13480,13533,13585,13637,13690,13742,13795,13847,13900,13952,14005,14057,14110,14163,14215,14268,14321,14373,14426,14479,14531,14584,14637,14690,14743,14795,14848,14901,14954,15007,15060,15113,15166,15219,15272,15325,15378,15431,15484,15537,15590,15643,15696,15749,15802,15856,15909,15962,16015,16069,16122,16175,16229,16282,16335,16389,16442,16496,16549,16603,16656,16710,16763,16817,16870,16924,16977,17031,17085,17138,17192,17246,17300,17353,17407,17461,17515,17569,17623,17677,17731,17784,17838,17892,17946,18001,18055,18109,18163,18217,18271,18325,18380,18434,18488,18542,18597,18651,18705,18760,18814,18868,18923,18977,19032,19086,19141,19195,19250,19305,19359,19414,19469,19523,19578,19633,19688,19742,19797,19852,19907,19962,20017,20072,20127,20182,20237,20292,20347,20402,20457,20513,20568,20623,20678,20734,20789,20844,20900,20955,21010,21066,21121,21177,21232,21288,21343,21399,21455,21510,21566,21622,21678,21733,21789,21845,21901,21957,22013,22069,22125,22181,22237,22293,22349,22405,22461,22517,22573,22630,22686,22742,22799,22855,22911,22968,23024,23081,23137,23194,23250,23307,23364,23420,23477,23534,23591,23647,23704,23761,23818,23875,23932,23989,24046,24103,24160,24217,24274,24331,24389,24446,24503,24560,24618,24675,24732,24790,24847,24905,24962,25020,25078,25135,25193,25251,25308,25366,25424,25482,25540,25598,25656,25714,25772,25830,25888,25946,26004,26062,26120,26179,26237,26295,26354,26412,26471,26529,26588,26646,26705,26763,26822,26881,26940,26998,27057,27116,27175,27234,27293,27352,27411,27470,27529,27588,27647,27707,27766,27825,27884,27944,28003,28063,28122,28182,28241,28301,28361,28420,28480,28540,28600,28660,28719,28779,28839,28899,28959,29020,29080,29140,29200,29260,29321,29381,29441,29502,29562,29623,29683,29744,29805,29865,29926,29987,30048,30108,30169,30230,30291,30352,30413,30474,30536,30597,30658,30719,30781,30842,30904,30965,31026,31088,31150,31211,31273,31335,31396,31458,31520,31582,31644,31706,31768,31830,31892,31955,32017,32079,32141,32204,32266,32329,32391,32454,32516,32579,32642,32705,32767,32830,32893,32956,33019,33082,33145,33208,33272,33335,33398,33461,33525,33588,33652,33715,33779,33843,33906,33970,34034,34098,34162,34225,34289,34354,34418,34482,34546,34610,34675,34739,34803,34868,34932,34997,35062,35126,35191,35256,35321,35385,35450,35515,35580,35646,35711,35776,35841,35907,35972,36037,36103,36168,36234,36300,36365,36431,36497,36563,36629,36695,36761,36827,36893,36959,37026,37092,37158,37225,37291,37358,37425,37491,37558,37625,37692,37759,37826,37893,37960,38027,38094,38161,38229,38296,38364,38431,38499,38566,38634,38702,38770,38837,38905,38973,39042,39110,39178,39246,39314,39383,39451,39520,39588,39657,39726,39794,39863,39932,40001,40070,40139,40208,40278,40347,40416,40486,40555,40625,40694,40764,40834,40904,40973,41043,41113,41184,41254,41324,41394,41465,41535,41605,41676,41747,41817,41888,41959,42030,42101,42172,42243,42314,42385,42457,42528,42600,42671,42743,42814,42886,42958,43030,43102,43174,43246,43318,43390,43463,43535,43608,43680,43753,43826,43898,43971,44044,44117,44190,44263,44337,44410,44483,44557,44630,44704,44778,44851,44925,44999,45073,45147,45221,45296,45370,45444,45519,45593,45668,45743,45818,45892,45967,46042,46118,46193,46268,46343,46419,46494,46570,46646,46721,46797,46873,46949,47025,47102,47178,47254,47331,47407,47484,47560,47637,47714,47791,47868,47945,48022,48100,48177,48255,48332,48410,48488,48565,48643,48721,48799,48878,48956,49034,49113,49191,49270,49349,49427,49506,49585,49664,49744,49823,49902,49982,50061,50141,50221,50300,50380,50460,50540,50621,50701,50781,50862,50942,51023,51104,51185,51266,51347,51428,51509,51591,51672,51754,51835,51917,51999,52081,52163,52245,52327,52410,52492,52575,52657,52740,52823,52906,52989,53072,53156,53239,53322,53406,53490,53574,53657,53741,53826,53910,53994,54079,54163,54248,54333,54417,54502,54587,54673,54758,54843,54929,55015,55100,55186,55272,55358,55444,55531,55617,55704,55790,55877,55964,56051,56138,56225,56312,56400,56487,56575,56663,56751,56839,56927,57015,57104,57192,57281,57369,57458,57547,57636,57725,57815,57904,57994,58083,58173,58263,58353,58443,58534,58624,58715,58805,58896,58987,59078,59169,59261,59352,59444,59535,59627,59719,59811,59903,59996,60088,60181,60273,60366,60459,60552,60646,60739,60833,60926,61020,61114,61208,61302,61396,61491,61585,61680,61775,61870,61965,62060,62156,62251,62347,62443,62539,62635,62731,62828,62924,63021,63118,63215,63312,63409,63506,63604,63702,63799,63897,63996,64094,64192,64291,64389,64488,64587,64687,64786,64885,64985,65085,65185,65285,65385,65485,65586,65686,65787,65888,65989,66091,66192,66294,66396,66498,66600,66702,66804,66907,67010,67113,67216,67319,67422,67526,67629,67733,67837,67942,68046,68151,68255,68360,68465,68570,68676,68781,68887,68993,69099,69205,69312,69418,69525,69632,69739,69846,69954,70061,70169,70277,70385,70494,70602,70711,70820,70929,71038,71147,71257,71367,71477,71587,71697,71808,71918,72029,72140,72252,72363,72475,72587,72699,72811,72923,73036,73149,73262,73375,73488,73602,73715,73829,73944,74058,74172,74287,74402,74517,74633,74748,74864,74980,75096,75213,75329,75446,75563,75680,75797,75915,76033,76151,76269,76388,76506,76625,76744,76864,76983,77103,77223,77343,77463,77584,77705,77826,77947,78068,78190,78312,78434,78557,78679,78802,78925,79048,79172,79296,79420,79544,79668,79793,79918,80043,80168,80294,80420,80546,80672,80799,80925,81053,81180,81307,81435,81563,81691,81820,81949,82078,82207,82336,82466,82596,82726,82857,82987,83118,83250,83381,83513,83645,83777,83910,84043,84176,84309,84443,84576,84710,84845,84980,85114,85250,85385,85521,85657,85793,85930,86066,86204,86341,86479,86616,86755,86893,87032,87171,87310,87450,87590,87730,87871,88011,88152,88294,88435,88577,88720,88862,89005,89148,89292,89435,89579,89724,89868,90013,90158,90304,90450,90596,90742,90889,91036,91184,91332,91480,91628,91777,91926,92075,92225,92375,92525,92675,92826,92978,93129,93281,93434,93586,93739,93892,94046,94200,94354,94509,94664,94819,94975,95131,95287,95444,95601,95758,95916,96074,96233,96391,96551,96710,96870,97030,97191,97352,97513,97675,97837,98e3,98163,98326,98489,98653,98818,98982,99148,99313,99479,99645,99812,99979,100146,100314,100482,100651,100820,100990,101159,101330,101500,101671,101843,102015,102187,102360,102533,102706,102880,103054,103229,103404,103580,103756,103933,104109,104287,104465,104643,104821,105e3,105180,105360,105540,105721,105902,106084,106266,106449,106632,106816,107e3,107184,107369,107555,107741,107927,108114,108301,108489,108677,108866,109055,109245,109435,109626,109817,110008,110200,110393,110586,110780,110974,111169,111364,111560,111756,111952,112150,112347,112546,112744,112944,113143,113344,113545,113746,113948,114151,114354,114557,114761,114966,115171,115377,115583,115790,115998,116206,116414,116623,116833,117044,117254,117466,117678,117891,118104,118318,118532,118747,118963,119179,119396,119613,119831,120050,120269,120489,120709,120930,121152,121374,121597,121821,122045,122270,122496,122722,122949,123176,123404,123633,123863,124093,124324,124555,124787,125020,125254,125488,125723,125959,126195,126432,126669,126908,127147,127387,127627,127869,128111,128353,128597,128841,129086,129332,129578,129825,130073,130322,130571,130821,131072,131324,131576,131830,132084,132339,132594,132851,133108,133366,133625,133884,134145,134406,134668,134931,135195,135459,135725,135991,136258,136526,136795,137065,137335,137607,137879,138152,138426,138701,138977,139254,139532,139810,140090,140370,140651,140934,141217,141501,141786,142072,142359,142647,142936,143226,143517,143808,144101,144395,144690,144986,145282,145580,145879,146179,146480,146782,147084,147388,147693,148e3,148307,148615,148924,149235,149546,149859,150172,150487,150803,151120,151438,151757,152077,152399,152722,153045,153370,153697,154024,154352,154682,155013,155345,155678,156013,156349,156686,157024,157363,157704,158046,158389,158734,159079,159427,159775,160125,160476,160828,161182,161537,161893,162251,162610,162970,163332,163695,164060,164426,164793,165162,165532,165904,166277,166651,167027,167405,167784,168164,168546,168930,169315,169701,170089,170479,170870,171263,171657,172053,172451,172850,173251,173653,174057,174463,174870,175279,175690,176102,176516,176932,177349,177769,178190,178612,179037,179463,179891,180321,180753,181186,181622,182059,182498,182939,183382,183827,184274,184722,185173,185625,186080,186536,186995,187455,187918,188382,188849,189318,189789,190261,190736,191213,191693,192174,192658,193143,193631,194122,194614,195109,195606,196105,196606,197110,197616,198125,198636,199149,199664,200182,200703,201226,201751,202279,202809,203342,203878,204416,204956,205500,206045,206594,207145,207699,208255,208815,209376,209941,210509,211079,211652,212228,212807,213389,213973,214561,215151,215745,216341,216941,217544,218149,218758,219370,219985,220603,221225,221849,222477,223108,223743,224381,225022,225666,226314,226966,227621,228279,228941,229606,230275,230948,231624,232304,232988,233676,234367,235062,235761,236463,237170,237881,238595,239314,240036,240763,241493,242228,242967,243711,244458,245210,245966,246727,247492,248261,249035,249813,250596,251384,252176,252973,253774,254581,255392,256208,257029,257855,258686,259522,260363,261209,262060,262917,263779,264646,265519,266397,267280,268169,269064,269965,270871,271782,272700,273624,274553,275489,276430,277378,278332,279292,280258,281231,282210,283195,284188,285186,286192,287204,288223,289249,290282,291322,292369,293423,294485,295554,296630,297714,298805,299904,301011,302126,303248,304379,305517,306664,307819,308983,310154,311335,312524,313721,314928,316143,317368,318601,319844,321097,322358,323629,324910,326201,327502,328812,330133,331464,332805,334157,335519,336892,338276,339671,341078,342495,343924,345364,346816,348280,349756,351244,352744,354257,355783,357321,358872,360436,362013,363604,365208,366826,368459,370105,371765,373440,375130,376835,378555,380290,382040,383807,385589,387387,389202,391034,392882,394747,396630,398530,400448,402384,404338,406311,408303,410314,412344,414395,416465,418555,420666,422798,424951,427125,429321,431540,433781,436045,438332,440643,442978,445337,447720,450129,452564,455024,457511,460024,462565,465133,467730,470355,473009,475692,478406,481150,483925,486732,489571,492443,495348,498287,501261,504269,507313,510394,513512,516667,519861,523094,526366,529680,533034,536431,539870,543354,546881,550455,554074,557741,561456,565221,569035,572901,576818,580789,584815,588896,593033,597229,601483,605798,610174,614613,619117,623686,628323,633028,637803,642651,647572,652568,657640,662792,668024,673338,678737,684223,689797,695462,701219,707072,713023,719074,725227,731486,737853,744331,750922,757631,764460,771411,778490,785699,793041,800521,808143,815910,823827,831898,840127,848520,857081,865817,874730,883829,893117,902602,912289,922186,932298,942633,953199,964003,975054,986361,997931,1009774,1021901,1034322,1047046,1060087,1073455,1087164,1101225,1115654,1130465,1145673,1161294,1177345,1193846,1210813,1228269,1246234,1264730,1283783,1303416,1323658,1344537,1366084,1388330,1411312,1435065,1459630,1485049,1511367,1538632,1566898,1596220,1626658,1658278,1691149,1725348,1760956,1798063,1836758,1877161,1919378,1963536,2009771,2058233,2109087,2162516,2218719,2277919,2340362,2406322,2476104,2550052,2628549,2712030,2800983,2895966,2997613,3106651,3223918,3350381,3487165,3635590,3797206,3973855,4167737,4381502,4618375,4882318,5178251,5512368,5892567,6329090,6835455,7429880,8137527,8994149,10052327,11392683,13145455,15535599,18988036,24413316,34178904,56965752,170910304]),Tr=new Uint32Array([0,333772,667544,1001315,1335086,1668857,2002626,2336395,2670163,3003929,3337694,3671457,4005219,4338979,4672736,5006492,5340245,5673995,6007743,6341488,6675230,7008968,7342704,7676435,8010164,8343888,8677609,9011325,9345037,9678744,10012447,10346145,10679838,11013526,11347209,11680887,12014558,12348225,12681885,13015539,13349187,13682829,14016464,14350092,14683714,15017328,15350936,15684536,16018129,16351714,16685291,17018860,17352422,17685974,18019518,18353054,18686582,19020100,19353610,19687110,20020600,20354080,20687552,21021014,21354466,21687906,22021338,22354758,22688168,23021568,23354956,23688332,24021698,24355052,24688396,25021726,25355046,25688352,26021648,26354930,26688200,27021456,27354702,27687932,28021150,28354356,28687548,29020724,29353888,29687038,30020174,30353296,30686404,31019496,31352574,31685636,32018684,32351718,32684734,33017736,33350722,33683692,34016648,34349584,34682508,35015412,35348300,35681172,36014028,36346868,36679688,37012492,37345276,37678044,38010792,38343524,38676240,39008936,39341612,39674272,40006912,40339532,40672132,41004716,41337276,41669820,42002344,42334848,42667332,42999796,43332236,43664660,43997060,44329444,44661800,44994140,45326456,45658752,45991028,46323280,46655512,46987720,47319908,47652072,47984212,48316332,48648428,48980500,49312548,49644576,49976580,50308556,50640512,50972444,51304352,51636236,51968096,52299928,52631740,52963524,53295284,53627020,53958728,54290412,54622068,54953704,55285308,55616888,55948444,56279972,56611472,56942948,57274396,57605816,57937212,58268576,58599916,58931228,59262512,59593768,59924992,60256192,60587364,60918508,61249620,61580704,61911760,62242788,62573788,62904756,63235692,63566604,63897480,64228332,64559148,64889940,65220696,65551424,65882120,66212788,66543420,66874024,67204600,67535136,67865648,68196120,68526568,68856984,69187360,69517712,69848024,70178304,70508560,70838776,71168960,71499112,71829224,72159312,72489360,72819376,73149360,73479304,73809216,74139096,74468936,74798744,75128520,75458264,75787968,76117632,76447264,76776864,77106424,77435952,77765440,78094888,78424304,78753688,79083032,79412336,79741608,80070840,80400032,80729192,81058312,81387392,81716432,82045440,82374408,82703336,83032224,83361080,83689896,84018664,84347400,84676096,85004760,85333376,85661952,85990488,86318984,86647448,86975864,87304240,87632576,87960872,88289128,88617344,88945520,89273648,89601736,89929792,90257792,90585760,90913688,91241568,91569408,91897200,92224960,92552672,92880336,93207968,93535552,93863088,94190584,94518040,94845448,95172816,95500136,95827416,96154648,96481832,96808976,97136080,97463136,97790144,98117112,98444032,98770904,99097736,99424520,99751256,100077944,100404592,100731192,101057744,101384248,101710712,102037128,102363488,102689808,103016080,103342312,103668488,103994616,104320696,104646736,104972720,105298656,105624552,105950392,106276184,106601928,106927624,107253272,107578872,107904416,108229920,108555368,108880768,109206120,109531416,109856664,110181872,110507016,110832120,111157168,111482168,111807112,112132008,112456856,112781648,113106392,113431080,113755720,114080312,114404848,114729328,115053760,115378136,115702464,116026744,116350960,116675128,116999248,117323312,117647320,117971272,118295176,118619024,118942816,119266560,119590248,119913880,120237456,120560984,120884456,121207864,121531224,121854528,122177784,122500976,122824112,123147200,123470224,123793200,124116120,124438976,124761784,125084528,125407224,125729856,126052432,126374960,126697424,127019832,127342184,127664472,127986712,128308888,128631008,128953072,129275080,129597024,129918912,130240744,130562520,130884232,131205888,131527480,131849016,132170496,132491912,132813272,133134576,133455816,133776992,134098120,134419184,134740176,135061120,135382e3,135702816,136023584,136344272,136664912,136985488,137306016,137626464,137946864,138267184,138587456,138907664,139227808,139547904,139867920,140187888,140507776,140827616,141147392,141467104,141786752,142106336,142425856,142745312,143064720,143384048,143703312,144022512,144341664,144660736,144979744,145298704,145617584,145936400,146255168,146573856,146892480,147211040,147529536,147847968,148166336,148484640,148802880,149121056,149439152,149757200,150075168,150393072,150710912,151028688,151346400,151664048,151981616,152299136,152616576,152933952,153251264,153568496,153885680,154202784,154519824,154836784,155153696,155470528,155787296,156104e3,156420624,156737200,157053696,157370112,157686480,158002768,158318976,158635136,158951216,159267232,159583168,159899040,160214848,160530592,160846256,161161840,161477376,161792832,162108208,162423520,162738768,163053952,163369040,163684080,163999040,164313936,164628752,164943504,165258176,165572784,165887312,166201776,166516160,166830480,167144736,167458912,167773008,168087040,168400992,168714880,169028688,169342432,169656096,169969696,170283216,170596672,170910032,171223344,171536576,171849728,172162800,172475808,172788736,173101600,173414384,173727104,174039728,174352288,174664784,174977200,175289536,175601792,175913984,176226096,176538144,176850096,177161984,177473792,177785536,178097200,178408784,178720288,179031728,179343088,179654368,179965568,180276704,180587744,180898720,181209616,181520448,181831184,182141856,182452448,182762960,183073408,183383760,183694048,184004240,184314368,184624416,184934400,185244288,185554096,185863840,186173504,186483072,186792576,187102e3,187411344,187720608,188029808,188338912,188647936,188956896,189265760,189574560,189883264,190191904,190500448,190808928,191117312,191425632,191733872,192042016,192350096,192658096,192966e3,193273840,193581584,193889264,194196848,194504352,194811792,195119136,195426400,195733584,196040688,196347712,196654656,196961520,197268304,197574992,197881616,198188144,198494592,198800960,199107248,199413456,199719584,200025616,200331584,200637456,200943248,201248960,201554576,201860128,202165584,202470960,202776256,203081456,203386592,203691632,203996592,204301472,204606256,204910976,205215600,205520144,205824592,206128960,206433248,206737456,207041584,207345616,207649568,207953424,208257216,208560912,208864512,209168048,209471488,209774832,210078112,210381296,210684384,210987408,211290336,211593184,211895936,212198608,212501184,212803680,213106096,213408432,213710672,214012816,214314880,214616864,214918768,215220576,215522288,215823920,216125472,216426928,216728304,217029584,217330784,217631904,217932928,218233856,218534704,218835472,219136144,219436720,219737216,220037632,220337952,220638192,220938336,221238384,221538352,221838240,222138032,222437728,222737344,223036880,223336304,223635664,223934912,224234096,224533168,224832160,225131072,225429872,225728608,226027232,226325776,226624240,226922608,227220880,227519056,227817152,228115168,228413088,228710912,229008640,229306288,229603840,229901312,230198688,230495968,230793152,231090256,231387280,231684192,231981024,232277760,232574416,232870960,233167440,233463808,233760096,234056288,234352384,234648384,234944304,235240128,235535872,235831504,236127056,236422512,236717888,237013152,237308336,237603424,237898416,238193328,238488144,238782864,239077488,239372016,239666464,239960816,240255072,240549232,240843312,241137280,241431168,241724960,242018656,242312256,242605776,242899200,243192512,243485744,243778896,244071936,244364880,244657744,244950496,245243168,245535744,245828224,246120608,246412912,246705104,246997216,247289216,247581136,247872960,248164688,248456320,248747856,249039296,249330640,249621904,249913056,250204128,250495088,250785968,251076736,251367424,251658016,251948512,252238912,252529200,252819408,253109520,253399536,253689456,253979280,254269008,254558640,254848176,255137632,255426976,255716224,256005376,256294432,256583392,256872256,257161024,257449696,257738272,258026752,258315136,258603424,258891600,259179696,259467696,259755600,260043392,260331104,260618704,260906224,261193632,261480960,261768176,262055296,262342320,262629248,262916080,263202816,263489456,263776e3,264062432,264348784,264635024,264921168,265207216,265493168,265779024,266064784,266350448,266636e3,266921472,267206832,267492096,267777264,268062336,268347312,268632192,268916960,269201632,269486208,269770688,270055072,270339360,270623552,270907616,271191616,271475488,271759296,272042976,272326560,272610048,272893440,273176736,273459936,273743040,274026048,274308928,274591744,274874432,275157024,275439520,275721920,276004224,276286432,276568512,276850528,277132416,277414240,277695936,277977536,278259040,278540448,278821728,279102944,279384032,279665056,279945952,280226752,280507456,280788064,281068544,281348960,281629248,281909472,282189568,282469568,282749440,283029248,283308960,283588544,283868032,284147424,284426720,284705920,284985024,285264e3,285542912,285821696,286100384,286378976,286657440,286935840,287214112,287492320,287770400,288048384,288326240,288604032,288881696,289159264,289436768,289714112,289991392,290268576,290545632,290822592,291099456,291376224,291652896,291929440,292205888,292482272,292758528,293034656,293310720,293586656,293862496,294138240,294413888,294689440,294964864,295240192,295515424,295790560,296065600,296340512,296615360,296890080,297164704,297439200,297713632,297987936,298262144,298536256,298810240,299084160,299357952,299631648,299905248,300178720,300452128,300725408,300998592,301271680,301544640,301817536,302090304,302362976,302635520,302908e3,303180352,303452608,303724768,303996800,304268768,304540608,304812320,305083968,305355520,305626944,305898272,306169472,306440608,306711616,306982528,307253344,307524064,307794656,308065152,308335552,308605856,308876032,309146112,309416096,309685984,309955744,310225408,310494976,310764448,311033824,311303072,311572224,311841280,312110208,312379040,312647776,312916416,313184960,313453376,313721696,313989920,314258016,314526016,314793920,315061728,315329408,315597024,315864512,316131872,316399168,316666336,316933408,317200384,317467232,317733984,318000640,318267200,318533632,318799968,319066208,319332352,319598368,319864288,320130112,320395808,320661408,320926912,321192320,321457632,321722816,321987904,322252864,322517760,322782528,323047200,323311744,323576192,323840544,324104800,324368928,324632992,324896928,325160736,325424448,325688096,325951584,326215008,326478304,326741504,327004608,327267584,327530464,327793248,328055904,328318496,328580960,328843296,329105568,329367712,329629760,329891680,330153536,330415264,330676864,330938400,331199808,331461120,331722304,331983392,332244384,332505280,332766048,333026752,333287296,333547776,333808128,334068384,334328544,334588576,334848512,335108352,335368064,335627712,335887200,336146624,336405920,336665120,336924224,337183200,337442112,337700864,337959552,338218112,338476576,338734944,338993184,339251328,339509376,339767296,340025120,340282848,340540480,340797984,341055392,341312704,341569888,341826976,342083968,342340832,342597600,342854272,343110848,343367296,343623648,343879904,344136032,344392064,344648e3,344903808,345159520,345415136,345670656,345926048,346181344,346436512,346691616,346946592,347201440,347456224,347710880,347965440,348219872,348474208,348728448,348982592,349236608,349490528,349744320,349998048,350251648,350505152,350758528,351011808,351264992,351518048,351771040,352023872,352276640,352529280,352781824,353034272,353286592,353538816,353790944,354042944,354294880,354546656,354798368,355049952,355301440,355552800,355804096,356055264,356306304,356557280,356808128,357058848,357309504,357560032,357810464,358060768,358311008,358561088,358811104,359060992,359310784,359560480,359810048,360059520,360308896,360558144,360807296,361056352,361305312,361554144,361802880,362051488,362300032,362548448,362796736,363044960,363293056,363541024,363788928,364036704,364284384,364531936,364779392,365026752,365274016,365521152,365768192,366015136,366261952,366508672,366755296,367001792,367248192,367494496,367740704,367986784,368232768,368478656,368724416,368970080,369215648,369461088,369706432,369951680,370196800,370441824,370686752,370931584,371176288,371420896,371665408,371909792,372154080,372398272,372642336,372886304,373130176,373373952,373617600,373861152,374104608,374347936,374591168,374834304,375077312,375320224,375563040,375805760,376048352,376290848,376533248,376775520,377017696,377259776,377501728,377743584,377985344,378227008,378468544,378709984,378951328,379192544,379433664,379674688,379915584,380156416,380397088,380637696,380878176,381118560,381358848,381599040,381839104,382079072,382318912,382558656,382798304,383037856,383277280,383516640,383755840,383994976,384233984,384472896,384711712,384950400,385188992,385427488,385665888,385904160,386142336,386380384,386618368,386856224,387093984,387331616,387569152,387806592,388043936,388281152,388518272,388755296,388992224,389229024,389465728,389702336,389938816,390175200,390411488,390647680,390883744,391119712,391355584,391591328,391826976,392062528,392297984,392533312,392768544,393003680,393238720,393473632,393708448,393943168,394177760,394412256,394646656,394880960,395115136,395349216,395583200,395817088,396050848,396284512,396518080,396751520,396984864,397218112,397451264,397684288,397917248,398150080,398382784,398615424,398847936,399080320,399312640,399544832,399776928,400008928,400240832,400472608,400704288,400935872,401167328,401398720,401629984,401861120,402092192,402323136,402553984,402784736,403015360,403245888,403476320,403706656,403936896,404167008,404397024,404626944,404856736,405086432,405316032,405545536,405774912,406004224,406233408,406462464,406691456,406920320,407149088,407377760,407606336,407834784,408063136,408291392,408519520,408747584,408975520,409203360,409431072,409658720,409886240,410113664,410340992,410568192,410795296,411022304,411249216,411476032,411702720,411929312,412155808,412382176,412608480,412834656,413060736,413286720,413512576,413738336,413964e3,414189568,414415040,414640384,414865632,415090784,415315840,415540800,415765632,415990368,416215008,416439552,416663968,416888288,417112512,417336640,417560672,417784576,418008384,418232096,418455712,418679200,418902624,419125920,419349120,419572192,419795200,420018080,420240864,420463552,420686144,420908608,421130976,421353280,421575424,421797504,422019488,422241344,422463104,422684768,422906336,423127776,423349120,423570400,423791520,424012576,424233536,424454368,424675104,424895744,425116288,425336736,425557056,425777280,425997408,426217440,426437376,426657184,426876928,427096544,427316064,427535488,427754784,427974016,428193120,428412128,428631040,428849856,429068544,429287168,429505664,429724064,429942368,430160576,430378656,430596672,430814560,431032352,431250048,431467616,431685120,431902496,432119808,432336992,432554080,432771040,432987936,433204736,433421408,433637984,433854464,434070848,434287104,434503296,434719360,434935360,435151232,435367008,435582656,435798240,436013696,436229088,436444352,436659520,436874592,437089568,437304416,437519200,437733856,437948416,438162880,438377248,438591520,438805696,439019744,439233728,439447584,439661344,439875008,440088576,440302048,440515392,440728672,440941824,441154880,441367872,441580736,441793472,442006144,442218720,442431168,442643552,442855808,443067968,443280032,443492e3,443703872,443915648,444127296,444338880,444550336,444761696,444972992,445184160,445395232,445606176,445817056,446027840,446238496,446449088,446659552,446869920,447080192,447290400,447500448,447710432,447920320,448130112,448339776,448549376,448758848,448968224,449177536,449386720,449595808,449804800,450013664,450222464,450431168,450639776,450848256,451056640,451264960,451473152,451681248,451889248,452097152,452304960,452512672,452720288,452927808,453135232,453342528,453549760,453756864,453963904,454170816,454377632,454584384,454791008,454997536,455203968,455410304,455616544,455822688,456028704,456234656,456440512,456646240,456851904,457057472,457262912,457468256,457673536,457878688,458083744,458288736,458493600,458698368,458903040,459107616,459312096,459516480,459720768,459924960,460129056,460333056,460536960,460740736,460944448,461148064,461351584,461554976,461758304,461961536,462164640,462367680,462570592,462773440,462976160,463178816,463381344,463583776,463786144,463988384,464190560,464392608,464594560,464796448,464998208,465199872,465401472,465602944,465804320,466005600,466206816,466407904,466608896,466809824,467010624,467211328,467411936,467612480,467812896,468013216,468213440,468413600,468613632,468813568,469013440,469213184,469412832,469612416,469811872,470011232,470210528,470409696,470608800,470807776,471006688,471205472,471404192,471602784,471801312,471999712,472198048,472396288,472594400,472792448,472990400,473188256,473385984,473583648,473781216,473978688,474176064,474373344,474570528,474767616,474964608,475161504,475358336,475555040,475751648,475948192,476144608,476340928,476537184,476733312,476929376,477125344,477321184,477516960,477712640,477908224,478103712,478299104,478494400,478689600,478884704,479079744,479274656,479469504,479664224,479858880,480053408,480247872,480442240,480636512,480830656,481024736,481218752,481412640,481606432,481800128,481993760,482187264,482380704,482574016,482767264,482960416,483153472,483346432,483539296,483732064,483924768,484117344,484309856,484502240,484694560,484886784,485078912,485270944,485462880,485654720,485846464,486038144,486229696,486421184,486612576,486803840,486995040,487186176,487377184,487568096,487758912,487949664,488140320,488330880,488521312,488711712,488901984,489092160,489282240,489472256,489662176,489851968,490041696,490231328,490420896,490610336,490799712,490988960,491178144,491367232,491556224,491745120,491933920,492122656,492311264,492499808,492688256,492876608,493064864,493253056,493441120,493629120,493817024,494004832,494192544,494380160,494567712,494755136,494942496,495129760,495316928,495504e3,495691008,495877888,496064704,496251424,496438048,496624608,496811040,496997408,497183680,497369856,497555936,497741920,497927840,498113632,498299360,498484992,498670560,498856e3,499041376,499226656,499411840,499596928,499781920,499966848,500151680,500336416,500521056,500705600,500890080,501074464,501258752,501442944,501627040,501811072,501995008,502178848,502362592,502546240,502729824,502913312,503096704,50328e4,503463232,503646368,503829408,504012352,504195200,504377984,504560672,504743264,504925760,505108192,505290496,505472736,505654912,505836960,506018944,506200832,506382624,506564320,506745952,506927488,507108928,507290272,507471552,507652736,507833824,508014816,508195744,508376576,508557312,508737952,508918528,509099008,509279392,509459680,509639904,509820032,510000064,51018e4,510359872,510539648,510719328,510898944,511078432,511257856,511437216,511616448,511795616,511974688,512153664,512332576,512511392,512690112,512868768,513047296,513225792,513404160,513582432,513760640,513938784,514116800,514294752,514472608,514650368,514828064,515005664,515183168,515360608,515537952,515715200,515892352,516069440,516246432,516423328,516600160,516776896,516953536,517130112,517306592,517482976,517659264,517835488,518011616,518187680,518363648,518539520,518715296,518891008,519066624,519242144,519417600,519592960,519768256,519943424,520118528,520293568,520468480,520643328,520818112,520992800,521167392,521341888,521516320,521690656,521864896,522039072,522213152,522387168,522561056,522734912,522908640,523082304,523255872,523429376,523602784,523776096,523949312,524122464,524295552,524468512,524641440,524814240,524986976,525159616,525332192,525504640,525677056,525849344,526021568,526193728,526365792,526537760,526709632,526881440,527053152,527224800,527396352,527567840,527739200,527910528,528081728,528252864,528423936,528594880,528765760,528936576,529107296,529277920,529448480,529618944,529789344,529959648,530129856,5303e5,530470048,53064e4,530809888,530979712,531149440,531319072,531488608,531658080,531827488,531996800,532166016,532335168,532504224,532673184,532842080,533010912,533179616,533348288,533516832,533685312,533853728,534022048,534190272,534358432,534526496,534694496,534862400,535030240,535197984,535365632,535533216,535700704,535868128,536035456,536202720,536369888,536536992,536704e3,536870912]);var o0=0;var wr=2;var cn=4,Wt=32*65536,zr=-2147483648,Ka=2147483647,jo=4*65536,ur=41*65536;var a0=[0,8,109,220,222,241,149,107,75,248,254,140,16,66,74,21,211,47,80,242,154,27,205,128,161,89,77,36,95,110,85,48,212,140,211,249,22,79,200,50,28,188,52,140,202,120,68,145,62,70,184,190,91,197,152,224,149,104,25,178,252,182,202,182,141,197,4,81,181,242,145,42,39,227,156,198,225,193,219,93,122,175,249,0,175,143,70,239,46,246,163,53,163,109,168,135,2,235,25,92,20,145,138,77,69,166,78,176,173,212,166,113,94,161,41,50,239,49,111,164,70,60,2,37,171,75,136,156,11,56,42,146,138,229,73,146,77,61,98,196,135,106,63,197,195,86,96,203,113,101,170,247,181,113,80,250,108,7,255,237,129,226,79,107,112,166,103,241,24,223,239,120,198,58,60,82,128,3,184,66,143,224,145,224,81,206,163,45,63,90,168,114,59,33,159,95,28,139,123,98,125,196,15,70,194,253,54,14,109,226,71,17,161,93,186,87,244,138,20,52,123,251,26,36,17,46,52,231,232,76,31,221,84,37,216,165,212,106,197,242,98,43,39,175,254,145,190,84,118,222,187,136,120,163,236,249],qo=0,Xo=0,eh=0;function de(){return Xo=Xo+1&255,eh++,a0[Xo]}function W1(){return qo=qo+1&255,a0[qo]}function V1(){qo=0,Xo=0}function Z1(e,t){qo=e&255,Xo=t&255}function z1(){return{rndIndex:qo,prndIndex:Xo}}var z9=a0.length;var fo=536870912,Jt=1073741824,gn=2147483648,Ya=3221225472;function Kr(e,t){if(t=t>>>0,t<512)return 2048;let n=(e>>>0<<3)/(t>>>8),r=Math.floor(n)>>>0;return r<=2048?r:2048}function Yt(e,t,n,r){let o=n-e|0,a=r-t|0;return o===0&&a===0?0:o>=0?a>=0?o>a?Tr[Kr(a,o)]>>>0:Jt-1-Tr[Kr(o,a)]>>>0:(a=-a,o>a?-Tr[Kr(a,o)]>>>0:Ya+Tr[Kr(o,a)]>>>0):(o=-o,a>=0?o>a?gn-1-Tr[Kr(a,o)]>>>0:Jt+Tr[Kr(o,a)]>>>0:(a=-a,o>a?gn+Tr[Kr(a,o)]>>>0:Ya-1-Tr[Kr(o,a)]>>>0))}var Yr=[],s0=!1;function K1(){Yr=[],s0=!1}function Tt(e){Yr.push(e)}function qn(e){e.removed=!0}function Y1(){s0=!0;for(let t=0;t<Yr.length;t++){let n=Yr[t];n.removed||n.tick&&n.tick()}s0=!1;let e=!1;for(let t of Yr)if(t.removed){e=!0;break}e&&(Yr=Yr.filter(t=>!t.removed))}function $o(){return Yr}var ja=[],Qo=0,ms=0,j1=0,q1=0,X1,$1;function Q1(e,t){let n=e.blockMap;Qo=n.width,ms=n.height,j1=n.originX<<16,q1=n.originY<<16,ja=new Array(Qo*ms).fill(null),X1=t.sectorAt,$1=t.subSectorAt}function mo(e){e.flags&Y.MF_NOSECTOR||(e.snext&&(e.snext.sprev=e.sprev),e.sprev?e.sprev.snext=e.snext:e.sector&&(e.sector.thingList=e.snext),e.snext=e.sprev=null,e.sector=null),e.flags&Y.MF_NOBLOCKMAP||(e.bnext&&(e.bnext.bprev=e.bprev),e.bprev?e.bprev.bnext=e.bnext:e.blockIndex>=0&&(ja[e.blockIndex]=e.bnext),e.bnext=e.bprev=null,e.blockIndex=-1)}function Mr(e){if(e.subSector=$1(e.x,e.y),!(e.flags&Y.MF_NOSECTOR)){let t=X1(e.x,e.y);e.sector=t,e.sprev=null,e.snext=t.thingList,t.thingList&&(t.thingList.sprev=e),t.thingList=e}if(!(e.flags&Y.MF_NOBLOCKMAP)){let t=e.x-j1>>23,n=e.y-q1>>23;if(t>=0&&t<Qo&&n>=0&&n<ms){let r=n*Qo+t,o=ja[r];e.bprev=null,e.bnext=o,o&&(o.bprev=e),ja[r]=e,e.blockIndex=r}else e.bnext=e.bprev=null,e.blockIndex=-1}}function Xn(e,t,n){if(e<0||t<0||e>=Qo||t>=ms)return!0;let r=ja[t*Qo+e];for(;r;){let o=r.bnext;if(!n(r))return!1;r=o}return!0}function $n(e,t){return e=Math.abs(e)|0,t=Math.abs(t)|0,e<t?e+t-(e>>1)|0:e+t-(t>>1)|0}function un(e,t,n){if(n.dx===0)return e<=n.v1x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.v1y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.v1x|0,o=t-n.v1y|0,a=ue(n.dy>>16,r);return ue(o,n.dx>>16)<a?0:1}function nh(e){return{x:e.v1x,y:e.v1y,dx:e.dx,dy:e.dy}}function ds(e,t,n){if(n.dx===0)return e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,o=t-n.y|0;if((n.dy^n.dx^r^o)&2147483648)return(n.dy^r)&2147483648?1:0;let a=ue(n.dy>>8,r>>8);return ue(o>>8,n.dx>>8)<a?0:1}function tf(e,t){return e===0?1:t===0?0:(t^e)<0?3:2}function Er(e){if(e.sideNum[1]===-1||!e.frontSector||!e.backSector)return{top:0,bottom:0,range:0,lowFloor:0};let t=e.frontSector,n=e.backSector,r=t.ceilingHeight<n.ceilingHeight?t.ceilingHeight:n.ceilingHeight,o,a;return t.floorHeight>n.floorHeight?(o=t.floorHeight,a=n.floorHeight):(o=n.floorHeight,a=t.floorHeight),{top:r,bottom:o,range:r-o|0,lowFloor:a}}var bn=0,xn=1,vn=2,_n=3;function nf(e,t){let n,r;switch(t.slopeType){case 0:n=e[bn]>t.v1y?1:0,r=e[xn]>t.v1y?1:0,t.dx<0&&(n^=1,r^=1);break;case 1:n=e[_n]<t.v1x?1:0,r=e[vn]<t.v1x?1:0,t.dy<0&&(n^=1,r^=1);break;case 2:n=un(e[vn],e[bn],t),r=un(e[_n],e[xn],t);break;case 3:n=un(e[_n],e[bn],t),r=un(e[vn],e[xn],t);break;default:return-1}return n===r?n:-1}var Qn=1,qa=2,rh=4,l0=8,c0=128,u0=0,rf=0;function jr(){return++u0}function of(){u0=0,rf=0}var jt={x:0,y:0,dx:0,dy:0};function af(){return Array.from({length:c0},()=>({frac:0,isALine:!1,line:null,thing:null}))}var f0={trace:jt,intercepts:af(),count:0,earlyOut:!1},m0={trace:{x:0,y:0,dx:0,dy:0},intercepts:af(),count:0,earlyOut:!1},d0,ps;function sf(e){d0=e,ps=e.source}function lf(e,t){let n=ue(t.dy>>8,e.dx)-ue(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=ue(t.x-e.x>>8,t.dy)+ue(e.y-t.y>>8,t.dx)|0;return At(r,n)}function cf(e,t){let n=e.trace,r,o;if(n.dx>65536*16||n.dy>65536*16||n.dx<-65536*16||n.dy<-65536*16?(r=ds(t.v1x,t.v1y,n),o=ds(t.v2x,t.v2y,n)):(r=un(n.x,n.y,t),o=un(n.x+n.dx|0,n.y+n.dy|0,t)),r===o)return!0;let a=nh(t),i=lf(n,a);if(i<0)return!0;if(e.earlyOut&&i<65536&&!t.backSector)return!1;if(e.count<c0){let s=e.intercepts[e.count++];s.frac=i,s.isALine=!0,s.line=t,s.thing=null}return!0}function uf(e,t){let n=e.trace,r=(n.dx^n.dy)>0,o,a,i,s;r?(o=t.x-t.radius|0,a=t.y+t.radius|0,i=t.x+t.radius|0,s=t.y-t.radius|0):(o=t.x-t.radius|0,a=t.y-t.radius|0,i=t.x+t.radius|0,s=t.y+t.radius|0);let l=ds(o,a,n),c=ds(i,s,n);if(l===c)return!0;let u={x:o,y:a,dx:i-o|0,dy:s-a|0},f=lf(n,u);if(f<0)return!0;if(e.count<c0){let p=e.intercepts[e.count++];p.frac=f,p.isALine=!1,p.line=null,p.thing=t}return!0}var oh=e=>cf(f0,e),ah=e=>uf(f0,e),ih=e=>cf(m0,e),sh=e=>uf(m0,e);function lh(e,t,n){let r=e.count,o=e.intercepts,a=r;for(;a-- >0;){let i=2147483647,s=-1;for(let l=0;l<r;l++)o[l].frac<i&&(i=o[l].frac,s=l);if(i>n||s<0)return!0;if(!t(o[s]))return!1;o[s].frac=2147483647}return!0}function p0(e,t,n,r=u0){for(let o of bl(ps,e,t)){let a=d0.lines[o];if(a&&a.validCount!==r&&(a.validCount=r,!n(a)))return!1}return!0}function ch(e,t,n,r){for(let o of bl(ps,e,t)){let a=d0.lines[o];if(a&&a.amValidCount!==r&&(a.amValidCount=r,!n(a)))return!1}return!0}function fr(e,t,n,r,o,a){let i=(o&l0)!==0,s=i?m0:f0,l=i?++rf:jr();s.earlyOut=(o&rh)!==0,s.count=0;let c=ps.blockMap,u=c.originX<<16,f=c.originY<<16;(e-u&8388607)===0&&(e=e+65536|0),(t-f&8388607)===0&&(t=t+65536|0),s.trace.x=e,s.trace.y=t,s.trace.dx=n-e|0,s.trace.dy=r-t|0,e=e-u|0,t=t-f|0;let p=e>>23,m=t>>23;n=n-u|0,r=r-f|0;let b=n>>23,v=r>>23,h,d,S,x,g;b>p?(h=1,S=65536-(e>>7&65535),g=At(r-t|0,Math.abs(n-e)|0)):b<p?(h=-1,S=e>>7&65535,g=At(r-t|0,Math.abs(n-e)|0)):(h=0,S=65536,g=256*65536);let A=(t>>7)+ue(S,g)|0;v>m?(d=1,S=65536-(t>>7&65535),x=At(n-e|0,Math.abs(r-t)|0)):v<m?(d=-1,S=t>>7&65535,x=At(n-e|0,Math.abs(r-t)|0)):(d=0,S=65536,x=256*65536);let D=(e>>7)+ue(S,x)|0,E=p,T=m;for(let P=0;P<64;P++){if(o&Qn){if(i){if(!ch(E,T,ih,l))return!1}else if(!p0(E,T,oh,l))return!1}if(o&qa&&!Xn(E,T,i?sh:ah))return!1;if(E===b&&T===v)break;A>>16===T?(A=A+g|0,E+=h):D>>16===E&&(D=D+x|0,T+=d)}return lh(s,a,65536)}var mf=new Map,ff=new Set;function df(e){for(let[t,n]of Object.entries(e))mf.set(t,n)}function pf(e,t){let n=mf.get(e);return n?(n(t),!0):(ff.has(e)||(ff.add(e),console.warn(`action ${e}() not implemented \u2014 state will animate but do nothing`)),!1)}var hf=32768,uh=4,po;function bf(e){po=e}var Jn={x:0,y:0,dx:0,dy:0},S0=0,g0=0,Xa=0,hs=0,Ss=0;function ea(e,t,n){if(n.dx===0)return e===n.x?2:e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return e===n.y?2:t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,o=t-n.y|0,a=Math.imul(n.dy>>16,r>>16),i=Math.imul(o>>16,n.dx>>16);return i<a?0:a===i?2:1}function fh(e,t){let n=ue(t.dy>>8,e.dx)-ue(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=ue(t.x-e.x>>8,t.dy)+ue(e.y-t.y>>8,t.dx)|0;return At(r,n)}function Sf(e,t){let n=po.source,r=n.subSectors[e];if(!r)return!0;for(let o=0;o<r.numSegs;o++){let a=n.segs[r.firstSeg+o];if(!a)continue;let i=po.lines[a.lineDef];if(!i||i.validCount===t)continue;i.validCount=t;let s=ea(i.v1x,i.v1y,Jn),l=ea(i.v2x,i.v2y,Jn);if(s===l)continue;let c={x:i.v1x,y:i.v1y,dx:i.dx,dy:i.dy};if(s=ea(Jn.x,Jn.y,c),l=ea(S0,g0,c),s===l)continue;if(!(i.flags&uh))return!1;let u=i.frontSector,f=i.backSector;if(!u||!f)return!1;if(u.floorHeight===f.floorHeight&&u.ceilingHeight===f.ceilingHeight)continue;let p=u.ceilingHeight<f.ceilingHeight?u.ceilingHeight:f.ceilingHeight,m=u.floorHeight>f.floorHeight?u.floorHeight:f.floorHeight;if(m>=p)return!1;let b=fh(Jn,c);if(u.floorHeight!==f.floorHeight){let v=At(m-Xa|0,b);v>Ss&&(Ss=v)}if(u.ceilingHeight!==f.ceilingHeight){let v=At(p-Xa|0,b);v<hs&&(hs=v)}if(hs<=Ss)return!1}return!0}function h0(e,t){if(e&hf)return Sf(e===-1?0:e&~hf,t);let n=po.nodes[e];if(!n)return!0;let r=ea(Jn.x,Jn.y,n);return r===2&&(r=0),h0(n.children[r],t)?r===ea(S0,g0,n)?!0:h0(n.children[r^1],t):!1}function er(e,t){let n=po.source,r=gf(e),o=gf(t),a=r*po.sectors.length+o,i=a>>3,s=1<<(a&7);if(n.reject.length>i&&n.reject[i]&s)return!1;let l=jr();return Xa=e.z+e.height-(e.height>>2)|0,hs=t.z+t.height-Xa|0,Ss=t.z-Xa|0,Jn.x=e.x,Jn.y=e.y,S0=t.x,g0=t.y,Jn.dx=t.x-e.x|0,Jn.dy=t.y-e.y|0,h0(po.nodes.length-1,l)}function gf(e){return e.sector?e.sector.index:0}var mh=4,dh=64,ta=0,_f=1,yf=2,Pf=3,Af=4,Tf=5,wf=6,gs=7,yn=8,Mf=4,Ef=64*65536,na=2048*65536,Lf=[65536,47e3,0,-47e3,-65536,-47e3,0,47e3],Cf=[0,47e3,65536,47e3,0,-47e3,-65536,-47e3],ph=[Af,Tf,wf,gs,ta,_f,yf,Pf,yn],hh=[Pf,_f,Tf,gs],Be;function kf(e){Be=e}function Nf(e,t){let n=0,r=e.lastLook-1&3,o=Be.players();for(;;e.lastLook=e.lastLook+1&3){if(!o[e.lastLook])continue;if(n++===2||e.lastLook===r)return!1;let a=o[e.lastLook];if(!(a.health<=0)&&a.mo&&er(e,a.mo)){if(!t){let i=Yt(e.x,e.y,a.mo.x,a.mo.y)-e.angle>>>0;if(i>Jt&&i<Ya&&$n(a.mo.x-e.x,a.mo.y-e.y)>Ef)continue}return e.target=a.mo,!0}}}var Rf=null;function x0(e,t,n){if(e.validCount===n&&e.soundTraversed<=t+1)return;e.validCount=n,e.soundTraversed=t+1,e.soundTarget=Rf;let r=Be.lines();for(let o of e.lineIndices){let a=r[o];if(!(a.flags&mh)||Er(a).range<=0)continue;let i=a.frontSector===e?a.backSector:a.frontSector;i&&(a.flags&dh?t||x0(i,1,n):x0(i,t,n))}}function If(e,t){Rf=e;let n=jr();t.sector&&x0(t.sector,0,n)}function Of(e){e.threshold=0;let t=e.sector?.soundTarget??null,n=!1;if(t&&t.flags&Y.MF_SHOOTABLE&&(e.target=t,n=e.flags&Y.MF_AMBUSH?er(e,t):!0),!n&&!Nf(e,!1))return;let r=Re[e.type].seeSound,o=r;switch(r){case"sfx_posit1":case"sfx_posit2":case"sfx_posit3":o="sfx_posit"+(1+de()%3);break;case"sfx_bgsit1":case"sfx_bgsit2":o="sfx_bgsit"+(1+de()%2);break;default:break}if(r!=="sfx_None"){let a=e.type===J.MT_SPIDER||e.type===J.MT_CYBORG;H(a?null:e,o)}Sh?.(e),it(e,Re[e.type].seeState)}var Sh=null;function oa(e){if(!e.target)return!1;let t=e.target;return $n(t.x-e.x,t.y-e.y)>=Ef-20*65536+t.radius?!1:er(e,t)}function gh(e){if(!e.target||!er(e,e.target))return!1;if(e.flags&Y.MF_JUSTHIT)return e.flags&=~Y.MF_JUSTHIT,!0;if(e.reactionTime)return!1;let t=$n(e.x-e.target.x,e.y-e.target.y)-64*65536|0;if(Re[e.type].meleeState===0&&(t-=128*65536),t>>=16,e.type===J.MT_VILE&&t>896)return!1;if(e.type===J.MT_UNDEAD){if(t<196)return!1;t>>=1}return(e.type===J.MT_CYBORG||e.type===J.MT_SPIDER||e.type===J.MT_SKULL)&&(t>>=1),t>200&&(t=200),e.type===J.MT_CYBORG&&t>160&&(t=160),de()>=t}function Df(e){if(e.moveDir===yn)return!1;if(e.moveDir>=8)throw new Error("bad moveDir");let t=Re[e.type].speed,n=e.x+t*Lf[e.moveDir]|0,r=e.y+t*Cf[e.moveDir]|0;if(!Be.tryMove(e,n,r)){if(e.flags&Y.MF_FLOAT&&Be.floatOk?.())return e.z<(Be.tmFloorZ?.()??e.z)?e.z=e.z+jo|0:e.z=e.z-jo|0,e.flags|=Y.MF_INFLOAT,!0;let o=Be.takeSpecHits();if(o.length===0)return!1;e.moveDir=yn;let a=!1;for(let i=o.length-1;i>=0;i--)Be.useSpecialLine(e,o[i].lineIndex,0)&&(a=!0);return a}return e.flags&=~Y.MF_INFLOAT,e.flags&Y.MF_FLOAT||(e.z=e.floorZ),!0}function ho(e){return Df(e)?(e.moveCount=de()&15,!0):!1}function xf(e){if(!e.target)return;let t=e.moveDir,n=ph[t],r=e.target.x-e.x|0,o=e.target.y-e.y|0,a=[0,0,0];if(r>10*65536?a[1]=ta:r<-10*65536?a[1]=Af:a[1]=yn,o<-10*65536?a[2]=wf:o>10*65536?a[2]=yf:a[2]=yn,!(a[1]!==yn&&a[2]!==yn&&(e.moveDir=hh[((o<0?1:0)<<1)+(r>0?1:0)],e.moveDir!==n&&ho(e)))){if(de()>200||Math.abs(o)>Math.abs(r)){let i=a[1];a[1]=a[2],a[2]=i}if(a[1]===n&&(a[1]=yn),a[2]===n&&(a[2]=yn),!(a[1]!==yn&&(e.moveDir=a[1],ho(e)))&&!(a[2]!==yn&&(e.moveDir=a[2],ho(e)))&&!(t!==yn&&(e.moveDir=t,ho(e)))){if(de()&1){for(let i=ta;i<=gs;i++)if(i!==n&&(e.moveDir=i,ho(e)))return}else for(let i=gs;i!==ta-1;i--)if(i!==n&&(e.moveDir=i,ho(e)))return;n!==yn&&(e.moveDir=n,ho(e))||(e.moveDir=yn)}}}function kt(e){e.target&&(e.flags&=~Y.MF_AMBUSH,e.angle=Yt(e.x,e.y,e.target.x,e.target.y),e.target.flags&Y.MF_SHADOW&&(e.angle=e.angle+(de()-de()<<21)>>>0))}function Ff(e){if(!e.target)return;kt(e),H(e,"sfx_pistol");let t=e.angle,n=Be.aimLineAttack(e,t,na),r=de()-de()<<20|0,o=(de()%5+1)*3;Be.lineAttack(e,t+r>>>0,na,n,o)}function Uf(e){if(!e.target)return;H(e,"sfx_shotgn"),kt(e);let t=e.angle,n=Be.aimLineAttack(e,t,na);for(let r=0;r<3;r++){let o=t+(de()-de()<<20)>>>0,a=(de()%5+1)*3;Be.lineAttack(e,o,na,n,a)}}function Gf(e){if(e.target){if(kt(e),oa(e)){H(e,"sfx_claw");let t=(de()%8+1)*3;Be.damageMobj(e.target,e,e,t);return}Be.spawnMissile(e,e.target,J.MT_TROOPSHOT)}}function Bf(e){if(e.target&&(kt(e),oa(e))){let t=(de()%10+1)*4;Be.damageMobj(e.target,e,e,t)}}function Hf(e){if(e.target){if(kt(e),oa(e)){let t=(de()%6+1)*10;Be.damageMobj(e.target,e,e,t);return}Be.spawnMissile(e,e.target,J.MT_HEADSHOT)}}function Wf(e){e.target&&(kt(e),Be.spawnMissile(e,e.target,J.MT_ROCKET))}function Vf(e){if(e.target){if(oa(e)){H(e,"sfx_claw");let t=(de()%8+1)*10;Be.damageMobj(e.target,e,e,t);return}Be.spawnMissile(e,e.target,J.MT_BRUISERSHOT)}}function Zf(e){if(!e.target)return;kt(e),e.z=e.z+16*65536|0;let t=Be.spawnMissile(e,e.target,J.MT_TRACER);e.z=e.z-16*65536|0,t.x=t.x+t.momx|0,t.y=t.y+t.momy|0,t.tracer=e.target}var vf=201326592;function zf(e){if(Be.gameTic()&3)return;Be.spawnPuff(e.x,e.y,e.z,!1);let t=Be.spawnMobj(e.x-e.momx|0,e.y-e.momy|0,e.z,J.MT_SMOKE);t.momz=65536,t.tics-=de()&3,t.tics<1&&(t.tics=1);let n=e.tracer;if(!n||n.health<=0)return;let r=Yt(e.x,e.y,n.x,n.y);r!==e.angle&&(r-e.angle>>>0>2147483648?(e.angle=e.angle-vf>>>0,r-e.angle>>>0<2147483648&&(e.angle=r)):(e.angle=e.angle+vf>>>0,r-e.angle>>>0>2147483648&&(e.angle=r)));let o=e.angle>>>19&8191,a=Re[e.type].speed;e.momx=ue(a,bt[o]),e.momy=ue(a,ht[o]);let i=$n(n.x-e.x,n.y-e.y);i=i/a|0,i<1&&(i=1),((n.z+40*65536-e.z)/i|0)<e.momz?e.momz=e.momz-65536/8|0:e.momz=e.momz+65536/8|0}function Kf(e){e.target&&(kt(e),H(e,"sfx_skeswg"))}function Yf(e){if(e.target&&(kt(e),oa(e))){let t=(de()%10+1)*6;H(e,"sfx_skepch"),Be.damageMobj(e.target,e,e,t)}}function jf(e){kt(e),H(e,"sfx_manatk")}var ra=Jt/8;function qf(e){if(!e.target)return;kt(e),e.angle=e.angle+ra>>>0,Be.spawnMissile(e,e.target,J.MT_FATSHOT);let t=Be.spawnMissile(e,e.target,J.MT_FATSHOT);t.angle=t.angle+ra>>>0;let n=t.angle>>>19&8191,r=Re[t.type].speed;t.momx=ue(r,bt[n]),t.momy=ue(r,ht[n])}function Xf(e){if(!e.target)return;kt(e),e.angle=e.angle-ra>>>0,Be.spawnMissile(e,e.target,J.MT_FATSHOT);let t=Be.spawnMissile(e,e.target,J.MT_FATSHOT);t.angle=t.angle-ra*2>>>0;let n=t.angle>>>19&8191,r=Re[t.type].speed;t.momx=ue(r,bt[n]),t.momy=ue(r,ht[n])}function $f(e){if(!e.target)return;kt(e);let t=Be.spawnMissile(e,e.target,J.MT_FATSHOT);t.angle=t.angle-ra/2>>>0;let n=t.angle>>>19&8191,r=Re[t.type].speed;t.momx=ue(r,bt[n]),t.momy=ue(r,ht[n]),t=Be.spawnMissile(e,e.target,J.MT_FATSHOT),t.angle=t.angle+ra/2>>>0,n=t.angle>>>19&8191,r=Re[t.type].speed,t.momx=ue(r,bt[n]),t.momy=ue(r,ht[n])}var b0=20*65536;function v0(e){if(!e.target)return;let t=e.target;e.flags|=Y.MF_SKULLFLY,H(e,Re[e.type].attackSound),kt(e);let n=e.angle>>>19&8191;e.momx=ue(b0,bt[n]),e.momy=ue(b0,ht[n]);let r=$n(t.x-e.x,t.y-e.y);r=r/b0|0,r<1&&(r=1),e.momz=(t.z+(t.height>>1)-e.z)/r|0}function Qf(e){if(!e.target)return;H(e,"sfx_shotgn"),kt(e);let t=e.angle,n=Be.aimLineAttack(e,t,na),r=t+(de()-de()<<20)>>>0,o=(de()%5+1)*3;Be.lineAttack(e,r,na,n,o)}function Jf(e){kt(e),!(de()<40)&&(!e.target||e.target.health<=0||!er(e,e.target))&&it(e,Re[e.type].seeState)}function e2(e){kt(e),!(de()<10)&&(!e.target||e.target.health<=0||!er(e,e.target))&&it(e,Re[e.type].seeState)}function t2(e){e.target&&(kt(e),Be.spawnMissile(e,e.target,J.MT_ARACHPLAZ))}function n2(e){Be.radiusAttack(e,e.target,128)}function r2(e){let t=Be.commercial?.()&&e.health<-50?"sfx_pdiehi":"sfx_pldeth";H(e,t)}function o2(e){H(e,"sfx_metal"),aa(e)}function a2(e){H(e,"sfx_bspwlk"),aa(e)}function i2(e){H(e,"sfx_hoof"),aa(e)}function s2(e){Be.bossDeath?.(e)}function l2(e){bs(e),Be.keenDie?.(e)}function c2(e){H(e,"sfx_vilatk")}function u2(e){H(e,"sfx_flamst"),$a(e)}function f2(e){H(e,"sfx_flame"),$a(e)}function $a(e){let t=e.tracer;if(!t||!e.target||!er(e.target,t))return;let n=t.angle>>>19&8191;Be.unsetThingPosition(e),e.x=t.x+ue(24*65536,bt[n])|0,e.y=t.y+ue(24*65536,ht[n])|0,e.z=t.z,Be.setThingPosition(e)}function m2(e){if(!e.target)return;kt(e);let t=Be.spawnMobj(e.target.x,e.target.y,e.target.z,J.MT_FIRE);e.tracer=t,t.target=e,t.tracer=e.target,$a(t)}function d2(e){if(!e.target||(kt(e),!er(e,e.target)))return;H(e,"sfx_barexp"),Be.damageMobj(e.target,e,e,20),e.target.momz=1e3*65536/Re[e.target.type].mass|0;let t=e.tracer;if(!t)return;let n=e.angle>>>19&8191;t.x=e.target.x-ue(24*65536,bt[n])|0,t.y=e.target.y-ue(24*65536,ht[n])|0,Be.radiusAttack(t,e,70)}function p2(e){if(e.moveDir!==yn&&Be.checkPosition&&Be.blockMapOrigin){let t=Be.checkPosition,n=Be.blockThingsIterator??Xn,{x:r,y:o}=Be.blockMapOrigin(),a=e.x+Re[e.type].speed*Lf[e.moveDir]|0,i=e.y+Re[e.type].speed*Cf[e.moveDir]|0,s=a-r-Wt*2>>23,l=a-r+Wt*2>>23,c=i-o-Wt*2>>23,u=i-o+Wt*2>>23,f=null,p=m=>{if(!(m.flags&Y.MF_CORPSE)||m.tics!==-1)return!0;let b=Re[m.type];if(b.raiseState===rt.S_NULL)return!0;let v=b.radius+Re[J.MT_VILE].radius|0;if(Math.abs(m.x-a)>v||Math.abs(m.y-i)>v)return!0;f=m,f.momx=f.momy=0,f.height<<=2;let h=t(f,f.x,f.y);return f.height>>=2,!h};for(let m=s;m<=l;m++)for(let b=c;b<=u;b++)if(!n(m,b,p)&&f){let v=f,h=e.target;e.target=v,kt(e),e.target=h,it(e,rt.S_VILE_HEAL1),H(v,"sfx_slop");let d=Re[v.type];it(v,d.raiseState),v.height<<=2,v.flags=d.flags,v.health=d.spawnHealth,v.target=null;return}}aa(e)}function h2(e,t,n){if(n()>20)return;let r=t>>>19&8191,o=4*65536+(3*(Re[e.type].radius+Re[J.MT_SKULL].radius)/2|0)|0,a=e.x+ue(o,bt[r])|0,i=e.y+ue(o,ht[r])|0,s=e.z+8*65536|0,l=Be.spawnMobj(a,i,s,J.MT_SKULL);if(!Be.tryMove(l,l.x,l.y)){Be.damageMobj(l,e,e,1e4);return}l.target=e.target,v0(l)}function S2(e){e.target&&(kt(e),Be.painShootSkull?.(e,e.angle))}function g2(e){bs(e),Be.painShootSkull?.(e,e.angle+Jt>>>0),Be.painShootSkull?.(e,e.angle+gn>>>0),Be.painShootSkull?.(e,e.angle+Ya>>>0)}function b2(e){}function x2(e){}function v2(e){}function _2(e){}function y2(e){}function P2(e){}function A2(e){}function T2(e){}function bs(e){e.flags&=~Y.MF_SOLID}function w2(e){let t=Re[e.type].deathSound,n=t;switch(t){case"sfx_None":case"0":return;case"sfx_podth1":case"sfx_podth2":case"sfx_podth3":n="sfx_podth"+(1+de()%3);break;case"sfx_bgdth1":case"sfx_bgdth2":n="sfx_bgdth"+(1+de()%2);break;default:break}let r=e.type===J.MT_SPIDER||e.type===J.MT_CYBORG;H(r?null:e,n)}function M2(e){H(e,"sfx_slop")}function E2(e){let t=Re[e.type].painSound;t!=="sfx_None"&&H(e,t)}function aa(e){if(e.reactionTime&&e.reactionTime--,e.threshold&&(!e.target||e.target.health<=0?e.threshold=0:e.threshold--),e.moveDir<8){e.angle=(e.angle&7<<29)>>>0;let o=e.angle-(e.moveDir<<29)|0;o>0?e.angle=e.angle-Jt/2>>>0:o<0&&(e.angle=e.angle+Jt/2>>>0)}if(!e.target||!(e.target.flags&Y.MF_SHOOTABLE)){if(Nf(e,!0))return;it(e,Re[e.type].spawnState);return}let t=Be.skill?.()??wr,n=Be.fastMonsters?.()??t===cn;if(e.flags&Y.MF_JUSTATTACKED){e.flags&=~Y.MF_JUSTATTACKED,t!==cn&&!n&&xf(e);return}let r=Re[e.type];if(r.meleeState&&oa(e)){r.attackSound!=="sfx_None"&&H(e,r.attackSound),it(e,r.meleeState);return}if(r.missileState&&(t>=cn||n||!e.moveCount)&&gh(e)){it(e,r.missileState),e.flags|=Y.MF_JUSTATTACKED;return}(--e.moveCount<0||!Df(e))&&xf(e),r.activeSound!=="sfx_None"&&de()<3&&H(e,r.activeSound)}var _0=65536,mr=30*65536,xs=4096,L2=59392,C2=0,fn;function k2(e){fn=e}var y0=new WeakMap;function it(e,t){do{if(t===C2)return e.state=C2,Lr(e),!1;let n=wt[t];if(e.state=t,e.tics=n.tics,e.sprite=n.sprite,e.frame=n.frame,n.action&&(pf(n.action,e),e.removed))return!1;t=n.nextState}while(e.tics===0);return!0}function en(e,t,n,r){let o=Re[r],a=wt[o.spawnState],i=o.flags,s={x:e,y:t,z:0,angle:0,momx:0,momy:0,momz:0,radius:o.radius,height:o.height,floorZ:0,ceilingZ:0,type:r,state:o.spawnState,tics:a.tics,sprite:a.sprite,frame:a.frame,flags:i,health:o.spawnHealth,subSector:0,player:null,removed:!1,bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1,target:null,tracer:null,lastLook:0,reactionTime:(fn.skill?.()??wr)===cn?0:o.reactionTime,threshold:0,moveDir:ta,moveCount:0,spawnPoint:{x:0,y:0,angle:0,type:0,options:0}};s.lastLook=de()%Mf,Mr(s);let l=fn.sectorAt(e,t);s.floorZ=l.floorHeight,s.ceilingZ=l.ceilingHeight,n===zr?s.z=s.floorZ:n===Ka?s.z=s.ceilingZ-o.height|0:s.z=n;let c={removed:!1,tick:()=>R2(s),save:{kind:"mobj",data:s},mobj:s};return y0.set(s,c),Tt(c),s}function N2(e){let t={removed:!1,tick:()=>R2(e),save:{kind:"mobj",data:e},mobj:e};y0.set(e,t),Tt(t)}function Lr(e){mo(e),a1(e),e.removed=!0;let t=y0.get(e);t&&qn(t)}function xh(e){if(e.momx===0&&e.momy===0){e.flags&Y.MF_SKULLFLY&&(e.flags&=~Y.MF_SKULLFLY,e.momx=e.momy=e.momz=0,it(e,Re[e.type].spawnState));return}let t=e.player;e.momx>mr?e.momx=mr:e.momx<-mr&&(e.momx=-mr),e.momy>mr?e.momy=mr:e.momy<-mr&&(e.momy=-mr);let n=e.momx,r=e.momy;do{let o,a;if(n>mr/2||r>mr/2?(o=e.x+(n/2|0)|0,a=e.y+(r/2|0)|0,n>>=1,r>>=1):(o=e.x+n|0,a=e.y+r|0,n=r=0),!fn.tryMove(e,o,a))if(e.player)fn.slideMove(e);else if(e.flags&Y.MF_MISSILE){if(fn.ceilingLine?.()?.backSector?.ceilingPic==="F_SKY1"){Lr(e);return}fn.explodeMissile(e);return}else e.momx=0,e.momy=0}while(n!==0||r!==0);e.flags&(Y.MF_MISSILE|Y.MF_SKULLFLY)||e.z>e.floorZ||e.flags&Y.MF_CORPSE&&(e.momx>65536/4||e.momx<-65536/4||e.momy>65536/4||e.momy<-65536/4)&&e.floorZ!==fn.sectorAt(e.x,e.y).floorHeight||(e.momx>-xs&&e.momx<xs&&e.momy>-xs&&e.momy<xs&&(!t||t.cmd.forwardMove===0&&t.cmd.sideMove===0)?(t&&e.state-rt.S_PLAY_RUN1>>>0<4&&it(e,rt.S_PLAY),e.momx=0,e.momy=0):(e.momx=ue(e.momx,L2),e.momy=ue(e.momy,L2)))}function vh(e){if(e.player&&e.z<e.floorZ&&(e.player.viewHeight-=e.floorZ-e.z|0,e.player.deltaViewHeight=ur-e.player.viewHeight>>3),e.z=e.z+e.momz|0,e.flags&Y.MF_FLOAT&&e.target&&!(e.flags&Y.MF_SKULLFLY)&&!(e.flags&Y.MF_INFLOAT)){let t=$n(e.x-e.target.x|0,e.y-e.target.y|0),n=e.target.z+(e.height>>1)-e.z|0;n<0&&t<-(n*3)?e.z=e.z-jo|0:n>0&&t<n*3&&(e.z=e.z+jo|0)}if(e.z<=e.floorZ){if(e.flags&Y.MF_SKULLFLY&&(e.momz=-e.momz|0),e.momz<0&&(e.player&&e.momz<-_0*8&&(e.player.deltaViewHeight=e.momz>>3,H(e,"sfx_oof")),e.momz=0),e.z=e.floorZ,e.flags&Y.MF_MISSILE&&!(e.flags&Y.MF_NOCLIP)){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){Lr(e);return}fn.explodeMissile(e);return}}else e.flags&Y.MF_NOGRAVITY||(e.momz===0?e.momz=-_0*2:e.momz=e.momz-_0|0);if(e.z+e.height>e.ceilingZ&&(e.momz>0&&(e.momz=0),e.z=e.ceilingZ-e.height|0,e.flags&Y.MF_SKULLFLY&&(e.momz=-e.momz|0),e.flags&Y.MF_MISSILE&&!(e.flags&Y.MF_NOCLIP))){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){Lr(e);return}fn.explodeMissile(e);return}}var _h=8;function yh(e){let t=e.spawnPoint.x<<16|0,n=e.spawnPoint.y<<16|0;if(fn.checkPosition&&!fn.checkPosition(e,t,n))return;let r=e.sector?e.sector.floorHeight:e.floorZ,o=en(e.x,e.y,r,J.MT_TFOG);H(o,"sfx_telept");let a=fn.sectorAt(t,n),i=en(t,n,a.floorHeight,J.MT_TFOG);H(i,"sfx_telept");let s=e.spawnPoint,c=Re[e.type].flags&Y.MF_SPAWNCEILING?Ka:zr,u=en(t,n,c,e.type);u.spawnPoint={...s},u.angle=fo*(s.angle/45|0)>>>0,s.options&_h&&(u.flags|=Y.MF_AMBUSH),u.reactionTime=18,Lr(e)}function R2(e){if(!((e.momx!==0||e.momy!==0||e.flags&Y.MF_SKULLFLY)&&(xh(e),e.removed))&&!((e.z!==e.floorZ||e.momz!==0)&&(vh(e),e.removed)))if(e.tics!==-1)e.tics--,e.tics<=0&&it(e,wt[e.state].nextState);else{if(!(e.flags&Y.MF_COUNTKILL)||!fn.respawnMonsters?.()||(e.moveCount++,e.moveCount<420)||(fn.levelTime?.()??0)&31||de()>4)return;yh(e)}}function P0(e){e.momx=e.momy=e.momz=0,it(e,Re[e.type].deathState),e.tics-=de()&3,e.tics<1&&(e.tics=1),e.flags&=~Y.MF_MISSILE,Re[e.type].deathSound!=="sfx_None"&&H(e,Re[e.type].deathSound)}function ia(e,t,n,r){n=n+(de()-de()<<10)|0;let o=en(e,t,n,J.MT_PUFF);o.momz=65536,o.tics-=de()&3,o.tics<1&&(o.tics=1),r&&it(o,rt.S_PUFF3)}function I2(e,t,n,r){n=n+(de()-de()<<10)|0;let o=en(e,t,n,J.MT_BLOOD);o.momz=65536*2,o.tics-=de()&3,o.tics<1&&(o.tics=1),r<=12&&r>=9?it(o,rt.S_BLOOD2):r<9&&it(o,rt.S_BLOOD3)}function O2(e){e.tics-=de()&3,e.tics<1&&(e.tics=1),e.x=e.x+(e.momx>>1)|0,e.y=e.y+(e.momy>>1)|0,e.z=e.z+(e.momz>>1)|0,fn.tryMove(e,e.x,e.y)||P0(e)}function D2(e,t,n){let r=en(e.x,e.y,e.z+32*65536|0,n);Re[n].seeSound!=="sfx_None"&&H(r,Re[n].seeSound),r.target=e;let o=Yt(e.x,e.y,t.x,t.y);t.flags&Y.MF_SHADOW&&(o=o+(de()-de()<<20)>>>0),r.angle=o;let a=o>>>19&8191,i=Re[r.type].speed;r.momx=ue(i,bt[a]),r.momy=ue(i,ht[a]);let s=$n(t.x-e.x,t.y-e.y);return s=s/i|0,s<1&&(s=1),r.momz=(t.z-e.z)/s|0,O2(r),r}var qr;function F2(e){qr=e}function U2(e,t){let n=e.player,r=n?n.autoAim!==!1:!0,o=n?n.pitch:0,a=o!==0?uo(o):0,i=e.angle,s=a,l=!1;r&&(s=qr.aimLineAttack(e,i,1024*65536,a),qr.lineTarget()||(i=i+(1<<26)>>>0,s=qr.aimLineAttack(e,i,1024*65536,a),qr.lineTarget()||(i=i-(2<<26)>>>0,s=qr.aimLineAttack(e,i,1024*65536,a)),qr.lineTarget()||(i=e.angle,s=a)),l=!!qr.lineTarget());let c=en(e.x,e.y,e.z+32*65536|0,t);Re[t].seeSound!=="sfx_None"&&H(c,Re[t].seeSound),c.target=e,c.angle=i;let u=i>>>19&8191,f=Re[t].speed;if(o===0)c.momx=ue(f,bt[u]),c.momy=ue(f,ht[u]),c.momz=ue(f,s);else{let p=l?Math.atan(s/65536):co(o),m=Math.round(f*Math.cos(p))|0;c.momx=ue(m,bt[u]),c.momy=ue(m,ht[u]),c.momz=Math.round(f*Math.sin(p))|0}return O2(c),c}var w0=64*65536,Ph=1,Ah=2,Th=8,lt,ei=0,Ps=0,As=0,Lt=[0,0,0,0],Hn=0,Nr=0,ti=0,ni=null,ys=!1,k0=[],Xr=0,wh,Ts,Or;function B2(e,t){wh=e,Ts=e.source,Or=t,sf(e)}function Mh(e){if(Lt[_n]<=e.bbox[vn]||Lt[vn]>=e.bbox[_n]||Lt[bn]<=e.bbox[xn]||Lt[xn]>=e.bbox[bn]||nf(Lt,e)!==-1)return!0;if(!e.backSector||!(ei&Y.MF_MISSILE)&&(e.flags&Ph||!lt.player&&e.flags&Ah))return!1;let t=Er(e);return t.top<Nr&&(Nr=t.top,ni=e),t.bottom>Hn&&(Hn=t.bottom),t.lowFloor<ti&&(ti=t.lowFloor),e.special&&Xr<Th&&(k0[Xr++]=e),!0}function Eh(e){if(!(e.flags&(Y.MF_SOLID|Y.MF_SPECIAL|Y.MF_SHOOTABLE)))return!0;let t=e.radius+lt.radius|0;if(Math.abs(e.x-Ps)>=t||Math.abs(e.y-As)>=t||e===lt)return!0;if(lt.flags&Y.MF_SKULLFLY){let n=(de()%8+1)*Re[lt.type].damage;return Ir.damageMobj?.(e,lt,lt,n),lt.flags&=~Y.MF_SKULLFLY,lt.momx=lt.momy=lt.momz=0,it(lt,Re[lt.type].spawnState),!1}if(lt.flags&Y.MF_MISSILE){if(lt.z>e.z+e.height||lt.z+lt.height<e.z)return!0;if(lt.target&&(lt.target.type===e.type||lt.target.type===J.MT_KNIGHT&&e.type===J.MT_BRUISER||lt.target.type===J.MT_BRUISER&&e.type===J.MT_KNIGHT)){if(e===lt.target)return!0;if(e.type!==J.MT_PLAYER)return!1}if(!(e.flags&Y.MF_SHOOTABLE))return!(e.flags&Y.MF_SOLID);let n=(de()%8+1)*Re[lt.type].damage;return Ir.damageMobj?.(e,lt,lt.target,n),!1}if(e.flags&Y.MF_SPECIAL){let n=(e.flags&Y.MF_SOLID)!==0;return ei&Y.MF_PICKUP&&Or.touchSpecialThing?.(e,lt),!n}return!(e.flags&Y.MF_SOLID)}function ri(e,t,n){lt=e,ei=e.flags,Ps=t,As=n,Lt[bn]=n+e.radius|0,Lt[xn]=n-e.radius|0,Lt[_n]=t+e.radius|0,Lt[vn]=t-e.radius|0;let r=Or.sectorAt(t,n);ni=null,Hn=ti=r.floorHeight,Nr=r.ceilingHeight;let o=jr();if(Xr=0,ei&Y.MF_NOCLIP)return!0;let a=Ts.blockMap,i=a.originX<<16,s=a.originY<<16;{let p=Lt[vn]-i-Wt>>23,m=Lt[_n]-i+Wt>>23,b=Lt[xn]-s-Wt>>23,v=Lt[bn]-s+Wt>>23;for(let h=p;h<=m;h++)for(let d=b;d<=v;d++)if(!Xn(h,d,Eh))return!1}let l=Lt[vn]-i>>23,c=Lt[_n]-i>>23,u=Lt[xn]-s>>23,f=Lt[bn]-s>>23;for(let p=l;p<=c;p++)for(let m=u;m<=f;m++)if(!p0(p,m,Mh,o))return!1;return!0}var M0=24*65536;function H2(){let e=[];for(let t=0;t<Xr;t++)e.push({lineIndex:k0[t].index});return e}function vo(e,t,n){if(ys=!1,!ri(e,t,n)||!(e.flags&Y.MF_NOCLIP)&&(Nr-Hn<e.height||(ys=!0,!(e.flags&Y.MF_TELEPORT)&&Nr-e.z<e.height)||!(e.flags&Y.MF_TELEPORT)&&Hn-e.z>M0||!(e.flags&(Y.MF_DROPOFF|Y.MF_FLOAT))&&Hn-ti>M0))return!1;mo(e);let r=e.x,o=e.y;if(e.floorZ=Hn,e.ceilingZ=Nr,e.x=t,e.y=n,Mr(e),!(e.flags&(Y.MF_TELEPORT|Y.MF_NOCLIP))){for(;Xr-- >0;){let a=k0[Xr],i=un(e.x,e.y,a),s=un(r,o,a);i!==s&&a.special&&Or.crossSpecialLine?.(a.index,s,e)}Xr=0}return!0}var kr,Vt=0,qt=0,Zt=0,So=0,go=0,vs=0,sa=null,ws=null,Rr=!1,On=null,oi=0,la=!1;function Lh(e){if(e.isALine){let a=e.line;if(!(a.flags&Es))return!1;let i=Er(a);if(i.bottom>=i.top)return!1;let s=ue(qt,e.frac);if(a.frontSector.floorHeight!==a.backSector.floorHeight){let l=At(i.bottom-Vt|0,s);l>go&&(go=l)}if(a.frontSector.ceilingHeight!==a.backSector.ceilingHeight){let l=At(i.top-Vt|0,s);l<So&&(So=l)}return!(So<=go)}let t=e.thing;if(t===kr||!(t.flags&Y.MF_SHOOTABLE))return!0;let n=ue(qt,e.frac),r=At(t.z+t.height-Vt|0,n);if(r<go)return!0;let o=At(t.z-Vt|0,n);return o>So?!0:(r>So&&(r=So),o<go&&(o=go),Zt=(r+o)/2|0,sa=t,!1)}function Ms(e,t,n,r=0){let o=t>>>19&8191;kr=e;let a=e.x+(n>>16)*bt[o]|0,i=e.y+(n>>16)*ht[o]|0;Vt=e.z+(e.height>>1)+8*65536|0;let s=100*65536/160|0;return So=r+s|0,go=r-s|0,qt=n,sa=null,fr(e.x,e.y,a,i,Qn|qa,Lh),sa?Zt:r}var Ir={};function W2(e){Ir=e}function N0(e,t){if(!Rr||!On||Zt===0)return!1;let n=ue(qt,e),r=Vt+ue(Zt,n)|0,o=0,a=!1;if(Zt<0&&r<On.floorHeight)o=On.floorHeight,a=On.floorPic==="F_SKY1";else if(Zt>0&&r>On.ceilingHeight)o=On.ceilingHeight,a=On.ceilingPic==="F_SKY1";else return!1;let i=At(o-Vt|0,Zt);if(i<=0)return!1;let s=At(i,qt);if(s<oi||s>e)return!1;if(la=!0,t&&!a){let l=jt.x+ue(jt.dx,s)|0,c=jt.y+ue(jt.dy,s)|0;ia(l,c,o,qt===w0)}return!0}function Ch(e){if(N0(e.frac,!0))return!1;if(e.isALine){let c=e.line;c.special&&Ir.shootSpecialLine?.(kr,c);let u=!(c.flags&Es);if(!u){let v=Er(c),h=ue(qt,e.frac);c.frontSector.floorHeight!==c.backSector.floorHeight&&At(v.bottom-Vt|0,h)>Zt&&(u=!0),!u&&c.frontSector.ceilingHeight!==c.backSector.ceilingHeight&&At(v.top-Vt|0,h)<Zt&&(u=!0)}if(!u)return Rr&&(On=un(jt.x,jt.y,c)===0?c.backSector:c.frontSector,oi=e.frac),!0;la=!0;let f=e.frac-At(4*65536,qt)|0,p=jt.x+ue(jt.dx,f)|0,m=jt.y+ue(jt.dy,f)|0,b=Vt+ue(Zt,ue(f,qt))|0;return c.frontSector.ceilingPic==="F_SKY1"&&(b>c.frontSector.ceilingHeight||c.backSector&&c.backSector.ceilingPic==="F_SKY1")||ia(p,m,b,qt===w0),!1}let t=e.thing;if(t===kr||!(t.flags&Y.MF_SHOOTABLE))return!0;let n=ue(qt,e.frac);if(At(t.z+t.height-Vt|0,n)<Zt||At(t.z-Vt|0,n)>Zt)return!0;la=!0,ws=t;let a=e.frac-At(10*65536,qt)|0,i=jt.x+ue(jt.dx,a)|0,s=jt.y+ue(jt.dy,a)|0,l=Vt+ue(Zt,ue(a,qt))|0;return t.flags&Y.MF_NOBLOOD?ia(i,s,l,qt===w0):I2(i,s,l,vs),vs&&Ir.damageMobj&&Ir.damageMobj(t,kr,kr,vs),!1}function R0(e,t,n,r,o){let a=t>>>19&8191;kr=e,vs=o,ws=null;let i=e.x+(n>>16)*bt[a]|0,s=e.y+(n>>16)*ht[a]|0;Vt=e.z+(e.height>>1)+8*65536|0,qt=n,Zt=r,Rr=!!(e.player&&(e.player.pitch!==0||e.player.autoAim===!1)),On=Rr?Or.sectorAt(e.x,e.y):null,oi=0,la=!1,fr(e.x,e.y,i,s,Qn|qa,Ch),la||N0(65536,!0),Rr=!1,On=null}var E0=null;function kh(e){if(N0(e.frac,!1))return!1;if(e.isALine){let r=e.line;if(!(r.flags&Es))return!1;let o=Er(r),a=ue(qt,e.frac);return r.frontSector.floorHeight!==r.backSector.floorHeight&&At(o.bottom-Vt|0,a)>Zt||r.frontSector.ceilingHeight!==r.backSector.ceilingHeight&&At(o.top-Vt|0,a)<Zt?!1:(Rr&&(On=un(jt.x,jt.y,r)===0?r.backSector:r.frontSector,oi=e.frac),!0)}let t=e.thing;if(t===kr||!(t.flags&Y.MF_SHOOTABLE))return!0;let n=ue(qt,e.frac);return At(t.z+t.height-Vt|0,n)<Zt||At(t.z-Vt|0,n)>Zt?!0:(E0=t,!1)}function V2(e,t,n,r){let o=t>>>19&8191;kr=e,E0=null;let a=e.x+(n>>16)*bt[o]|0,i=e.y+(n>>16)*ht[o]|0;return Vt=e.z+(e.height>>1)+8*65536|0,qt=n,Zt=r,Rr=r!==0,On=Rr?Or.sectorAt(e.x,e.y):null,oi=0,la=!1,fr(e.x,e.y,a,i,Qn|qa,kh),Rr=!1,On=null,E0}function Nh(e){if(!(e.flags&Y.MF_SHOOTABLE))return!0;let t=e.radius+lt.radius|0;return Math.abs(e.x-Ps)>=t||Math.abs(e.y-As)>=t||e===lt?!0:lt.player?(Ir.damageMobj?.(e,lt,lt,1e4),!0):!1}function Z2(e,t,n){lt=e,ei=e.flags,Ps=t,As=n,Lt[bn]=n+e.radius|0,Lt[xn]=n-e.radius|0,Lt[_n]=t+e.radius|0,Lt[vn]=t-e.radius|0;let r=Or.sectorAt(t,n);ni=null,Hn=ti=r.floorHeight,Nr=r.ceilingHeight,jr(),Xr=0;let o=Ts.blockMap,a=o.originX<<16,i=o.originY<<16,s=Lt[vn]-a-Wt>>23,l=Lt[_n]-a+Wt>>23,c=Lt[xn]-i-Wt>>23,u=Lt[bn]-i+Wt>>23;for(let f=s;f<=l;f++)for(let p=c;p<=u;p++)if(!Xn(f,p,Nh))return!1;return mo(e),e.floorZ=Hn,e.ceilingZ=Nr,e.x=t,e.y=n,Mr(e),!0}var Qa,z2=null,L0=0;function Rh(e){if(!(e.flags&Y.MF_SHOOTABLE)||e.type===J.MT_CYBORG||e.type===J.MT_SPIDER)return!0;let t=Math.abs(e.x-Qa.x),n=Math.abs(e.y-Qa.y),r=t>n?t:n;return r=r-e.radius>>16,r<0&&(r=0),r>=L0||er(e,Qa)&&Ir.damageMobj?.(e,Qa,z2,L0-r),!0}function K2(e,t,n){let r=Ts.blockMap,o=r.originX<<16,a=r.originY<<16,i=n+32<<16,s=e.y+i-a>>23,l=e.y-i-a>>23,c=e.x+i-o>>23,u=e.x-i-o>>23;Qa=e,z2=t,L0=n;for(let f=l;f<=s;f++)for(let p=u;p<=c;p++)Xn(p,f,Rh)}var C0=!1,Y2=!1;function Ih(e){let t=e.z===e.floorZ;return ri(e,e.x,e.y),e.floorZ=Hn,e.ceilingZ=Nr,t?e.z=e.floorZ:e.z+e.height>e.ceilingZ&&(e.z=e.ceilingZ-e.height|0),e.ceilingZ-e.floorZ>=e.height}function Oh(e){if(Ih(e))return!0;if(e.health<=0)return it(e,rt.S_GIBS),e.flags&=~Y.MF_SOLID,e.height=0,e.radius=0,!0;if(e.flags&Y.MF_DROPPED)return Lr(e),!0;if(!(e.flags&Y.MF_SHOOTABLE))return!0;if(C0=!0,Y2&&!((Or.levelTime?.()??0)&3)){Ir.damageMobj?.(e,null,null,10);let t=en(e.x,e.y,e.z+(e.height>>1)|0,J.MT_BLOOD);t.momx=de()-de()<<12|0,t.momy=de()-de()<<12|0}return!0}function j2(e,t){C0=!1,Y2=t;for(let n=e.blockBox[vn];n<=e.blockBox[_n];n++)for(let r=e.blockBox[xn];r<=e.blockBox[bn];r++)Xn(n,r,Oh);return C0}var G2=64*65536,Ja;function Dh(e){let t=e.line;if(!t)return!0;if(!t.special)return Er(t).range<=0?(H(Ja,"sfx_noway"),!1):!0;let n=0;return un(Ja.x,Ja.y,t)===1&&(n=1),Or.useSpecialLine?.(Ja,t,n),!1}function q2(e){let t=e.mo;if(!t)return;Ja=t;let n=t.angle>>>19&8191,r=t.x,o=t.y,a=r+(G2>>16)*bt[n]|0,i=o+(G2>>16)*ht[n]|0;fr(r,o,a,i,Qn,Dh)}var Cr,mn=0,_s=null,bo=0,xo=0,Es=4;function Fh(e){if(e.slopeType===0){xo=0;return}if(e.slopeType===1){bo=0;return}let t=un(Cr.x,Cr.y,e),n=Yt(0,0,e.dx,e.dy);t===1&&(n=n+gn>>>0);let o=Yt(0,0,bo,xo)-n>>>0;o>gn&&(o=o+gn>>>0);let a=n>>>19&8191,i=o>>>19&8191,s=$n(bo,xo),l=ue(s,bt[i]);bo=ue(l,bt[a]),xo=ue(l,ht[a])}function A0(e){let t=e.line;if(!e.isALine||!t)return!0;let n;if(t.flags&Es){let r=Er(t);n=r.range<Cr.height||r.top-Cr.z<Cr.height||r.bottom-Cr.z>M0}else{if(un(Cr.x,Cr.y,t))return!0;n=!0}return n?(e.frac<mn&&(mn=e.frac,_s=t),!1):!0}function T0(e){vo(e,e.x,e.y+e.momy|0)||vo(e,e.x+e.momx|0,e.y)}function X2(e){Cr=e;let t=0;for(;;){if(++t===3){T0(e);return}let n,r;e.momx>0?(n=e.x+e.radius|0,r=e.x-e.radius|0):(n=e.x-e.radius|0,r=e.x+e.radius|0);let o,a;if(e.momy>0?(o=e.y+e.radius|0,a=e.y-e.radius|0):(o=e.y-e.radius|0,a=e.y+e.radius|0),mn=65537,_s=null,fr(n,o,n+e.momx|0,o+e.momy|0,Qn,A0),fr(r,o,r+e.momx|0,o+e.momy|0,Qn,A0),fr(n,a,n+e.momx|0,a+e.momy|0,Qn,A0),mn===65537){T0(e);return}if(mn=mn-2048|0,mn>0){let i=ue(e.momx,mn),s=ue(e.momy,mn);if(!vo(e,e.x+i|0,e.y+s|0)){T0(e);return}}if(mn=65536-(mn+2048)|0,mn>65536&&(mn=65536),mn<=0||(bo=ue(e.momx,mn),xo=ue(e.momy,mn),_s&&Fh(_s),e.momx=bo,e.momy=xo,vo(e,e.x+bo|0,e.y+xo|0)))return}}function Wn(e,t){return e.flags&4?e.frontSector===t?e.backSector:e.frontSector:null}function _o(e,t){let n=t.floorHeight;for(let r of t.lineIndices){let o=Wn(e.lines[r],t);o&&o.floorHeight<n&&(n=o.floorHeight)}return n}function ai(e,t){let n=-32768e3;for(let r of t.lineIndices){let o=Wn(e.lines[r],t);o&&o.floorHeight>n&&(n=o.floorHeight)}return n}function ii(e,t,n){let r=Number.MAX_SAFE_INTEGER,o=!1;for(let a of t.lineIndices){let i=Wn(e.lines[a],t);i&&i.floorHeight>n&&i.floorHeight<r&&(r=i.floorHeight,o=!0)}return o?r:n}function $2(e,t){let n=2147483647;for(let r of t.lineIndices){let o=Wn(e.lines[r],t);o&&o.ceilingHeight<n&&(n=o.ceilingHeight)}return n}function Q2(e,t){let n=0;for(let r of t.lineIndices){let o=Wn(e.lines[r],t);o&&o.ceilingHeight>n&&(n=o.ceilingHeight)}return n}function ca(e,t,n){let r=n;for(let o of t.lineIndices){let a=Wn(e.lines[o],t);a&&a.lightLevel<r&&(r=a.lightLevel)}return r}var li=0,ua=1,tn;function J2(e){tn=e}var yo=65536;function dr(e,t,n,r,o,a){if(o===li){if(a===-1){if(e.floorHeight-t<n){let l=e.floorHeight;return e.floorHeight=n,tn.changeSector(e,r)&&(e.floorHeight=l,tn.changeSector(e,r)),2}let s=e.floorHeight;return e.floorHeight=e.floorHeight-t|0,tn.changeSector(e,r)?(e.floorHeight=s,tn.changeSector(e,r),1):0}if(e.floorHeight+t>n){let s=e.floorHeight;return e.floorHeight=n,tn.changeSector(e,r)&&(e.floorHeight=s,tn.changeSector(e,r)),2}let i=e.floorHeight;return e.floorHeight=e.floorHeight+t|0,tn.changeSector(e,r)?(r||(e.floorHeight=i,tn.changeSector(e,r)),1):0}if(a===-1){if(e.ceilingHeight-t<n){let s=e.ceilingHeight;return e.ceilingHeight=n,tn.changeSector(e,r)&&(e.ceilingHeight=s,tn.changeSector(e,r)),2}let i=e.ceilingHeight;return e.ceilingHeight=e.ceilingHeight-t|0,tn.changeSector(e,r)?(r||(e.ceilingHeight=i,tn.changeSector(e,r)),1):0}if(e.ceilingHeight+t>n){let i=e.ceilingHeight;return e.ceilingHeight=n,tn.changeSector(e,r)&&(e.ceilingHeight=i,tn.changeSector(e,r)),2}return e.ceilingHeight=e.ceilingHeight+t|0,tn.changeSector(e,r),0}var nn;function e3(e){nn=e}var t3=()=>0;function n3(e){t3=e}function si(e){let t=dr(e.sector,e.speed,e.floorDestHeight,e.crush,li,e.direction);t3()&7||H(e.sector.soundOrg,"sfx_stnmov"),t===2&&(e.sector.specialData=null,(e.direction===1&&e.type===11||e.direction===-1&&e.type===6)&&(e.sector.special=e.newSpecial,e.sector.floorPic=e.texture),qn(e.thinker),H(e.sector.soundOrg,"sfx_pstop"))}function qe(e,t){let n=!1;for(let r of nn.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let o={thinker:{removed:!1,tick:null},type:t,crush:!1,sector:r,direction:1,newSpecial:0,texture:r.floorPic,floorDestHeight:0,speed:yo};switch(o.thinker.tick=()=>si(o),o.thinker.save={kind:"floor",data:o},r.specialData=o,Tt(o.thinker),t){case 0:o.direction=-1,o.floorDestHeight=ai(nn,r);break;case 1:o.direction=-1,o.floorDestHeight=_o(nn,r);break;case 2:o.direction=-1,o.speed=yo*4,o.floorDestHeight=ai(nn,r),o.floorDestHeight!==r.floorHeight&&(o.floorDestHeight=o.floorDestHeight+8*65536|0);break;case 9:case 3:o.crush=t===9,o.direction=1,o.floorDestHeight=$2(nn,r),o.floorDestHeight>r.ceilingHeight&&(o.floorDestHeight=r.ceilingHeight),t===9&&(o.floorDestHeight=o.floorDestHeight-8*65536|0);break;case 10:o.direction=1,o.speed=yo*4,o.floorDestHeight=ii(nn,r,r.floorHeight);break;case 4:o.direction=1,o.floorDestHeight=ii(nn,r,r.floorHeight);break;case 7:o.direction=1,o.floorDestHeight=r.floorHeight+24*65536|0;break;case 12:o.direction=1,o.floorDestHeight=r.floorHeight+512*65536|0;break;case 8:o.direction=1,o.floorDestHeight=r.floorHeight+24*65536|0,r.floorPic=e.frontSector.floorPic,r.special=e.frontSector.special;break;case 6:o.direction=-1,o.floorDestHeight=_o(nn,r),o.texture=r.floorPic;for(let a of r.lineIndices){let i=Wn(nn.lines[a],r);if(i&&i.floorHeight===o.floorDestHeight){o.texture=i.floorPic,o.newSpecial=i.special;break}}break;case 5:{let a=2147483647;for(let i of r.lineIndices){let s=nn.lines[i];if(s.flags&4)for(let l of s.sideNum){if(l<0)continue;let c=nn.source.sideDefs[l];if(!c||!c.bottomTexture||c.bottomTexture==="-")continue;let u=tn.textureHeight?.(c.bottomTexture);u!==void 0&&u<a&&(a=u)}}o.direction=1,o.floorDestHeight=a<2147483647?r.floorHeight+(a<<16)|0:r.floorHeight;break}default:break}}return n}function ci(e,t){let n=!1,r=t===1?16*65536:8*65536,o=t===1?yo*4:yo/4;for(let a of nn.sectors){if(a.tag!==e.tag||a.specialData)continue;n=!0;let i=a,s=i.floorHeight+r|0,l=i.floorPic,c=(f,p)=>{let m={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:f,direction:1,newSpecial:0,texture:f.floorPic,floorDestHeight:p,speed:o};m.thinker.tick=()=>si(m),m.thinker.save={kind:"floor",data:m},f.specialData=m,Tt(m.thinker)};c(i,s);let u=!0;for(;u;){u=!1;for(let f of i.lineIndices){let p=nn.lines[f];if(!(p.flags&4)||p.frontSector!==i)continue;let m=p.backSector;if(!(!m||m.floorPic!==l)&&(s=s+r|0,!m.specialData)){c(m,s),i=m,u=!0;break}}}}return n}function r3(e){let t=!1;for(let n of nn.sectors){if(n.tag!==e.tag||n.specialData||n.lineIndices.length===0)continue;t=!0;let r=Wn(nn.lines[n.lineIndices[0]],n);if(r)for(let o of r.lineIndices){let a=nn.lines[o],i=Wn(a,r);if(!i||i===n)continue;let s={thinker:{removed:!1,tick:null},type:11,crush:!1,sector:r,direction:1,newSpecial:0,texture:i.floorPic,floorDestHeight:i.floorHeight,speed:yo/2};s.thinker.tick=()=>si(s),s.thinker.save={kind:"floor",data:s},r.specialData=s,Tt(s.thinker);let l={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:n,direction:-1,newSpecial:0,texture:n.floorPic,floorDestHeight:i.floorHeight,speed:yo/2};l.thinker.tick=()=>si(l),l.thinker.save={kind:"floor",data:l},n.specialData=l,Tt(l.thinker);break}}return t}function o3(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>si(n),n.thinker.save={kind:"floor",data:n},e.specialData=n,Tt(n.thinker),n}function ui(e,t){let n=e.speed>=$r*4,r=t?n?"sfx_bdopn":"sfx_doropn":n?"sfx_bdcls":"sfx_dorcls";H(e.sector.soundOrg,r)}var $r=65536*2,i3=150;var I0;function s3(e){I0=e}function fa(e){let t=2147483647;for(let n of I0.lines){if(n.frontSector!==e&&n.backSector!==e)continue;let r=n.frontSector===e?n.backSector:n.frontSector;r&&r.ceilingHeight<t&&(t=r.ceilingHeight)}return t}function l3(e){switch(e.direction){case 0:if(--e.topCountdown===0)switch(e.type){case 5:case 0:e.direction=-1,ui(e,!1);break;case 1:e.direction=1,ui(e,!0);break;default:break}break;case 2:--e.topCountdown===0&&e.type===4&&(e.direction=1,e.type=0,ui(e,!0));break;case-1:{let t=dr(e.sector,e.speed,e.sector.floorHeight,!1,ua,e.direction);if(t===2)switch(e.type){case 5:case 7:case 0:case 2:e.sector.specialData=null,qn(e.thinker);break;case 1:e.direction=0,e.topCountdown=1050;break;default:break}else if(t===1)switch(e.type){case 7:case 2:break;default:e.direction=1,H(e.sector.soundOrg,"sfx_doropn");break}break}case 1:{if(dr(e.sector,e.speed,e.topHeight,!1,ua,e.direction)===2)switch(e.type){case 5:case 0:e.direction=0,e.topCountdown=e.topWait;break;case 1:case 6:case 3:e.sector.specialData=null,qn(e.thinker);break;default:break}break}}}function Ls(e,t){let n={thinker:{removed:!1,tick:null},type:t,sector:e,topHeight:0,speed:$r,direction:1,topWait:i3,topCountdown:0};return n.thinker.tick=()=>l3(n),n.thinker.save={kind:"door",data:n},e.specialData=n,Tt(n.thinker),n}function c3(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>l3(n),n.thinker.save={kind:"door",data:n},e.specialData=n,Tt(n.thinker),n}function u3(e,t){if(e.sideNum[1]<0)return;let r=e.backSector;if(!r)return;let o=t.player;switch(e.special){case 26:case 32:if(!o)return;if(!o.cards[0]&&!o.cards[3]){o.message="YOU NEED A BLUE KEY TO OPEN THIS DOOR",H(t,"sfx_oof");return}break;case 27:case 34:if(!o)return;if(!o.cards[1]&&!o.cards[4]){o.message="YOU NEED A YELLOW KEY TO OPEN THIS DOOR",H(t,"sfx_oof");return}break;case 28:case 33:if(!o)return;if(!o.cards[2]&&!o.cards[5]){o.message="YOU NEED A RED KEY TO OPEN THIS DOOR",H(t,"sfx_oof");return}break}if(r.specialData){let i=r.specialData;switch(e.special){case 1:case 26:case 27:case 28:case 117:if(i.direction===-1)i.direction=1;else{if(!t.player)return;i.direction=-1}return;default:return}}let a=Ls(r,0);switch(e.special){case 1:case 26:case 27:case 28:a.type=0;break;case 31:case 32:case 33:case 34:a.type=3,e.special=0;break;case 117:a.type=5,a.speed=$r*4;break;case 118:a.type=6,e.special=0,a.speed=$r*4;break;default:break}a.topHeight=fa(r)-4*65536|0,a.direction=1,ui(a,!0)}function ft(e,t){let n=!1;for(let r of I0.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let o=Ls(r,t);switch(t){case 7:o.topHeight=fa(r)-4*65536|0,o.direction=-1,o.speed=$r*4;break;case 2:o.topHeight=fa(r)-4*65536|0,o.direction=-1;break;case 1:o.topHeight=r.ceilingHeight,o.direction=-1;break;case 5:case 6:o.direction=1,o.speed=$r*4,o.topHeight=fa(r)-4*65536|0;break;case 0:case 3:o.direction=1,o.topHeight=fa(r)-4*65536|0;break;default:break}ui(o,o.direction===1)}return n}function O0(e,t,n){let r=n.player;if(!r)return!1;switch(e.special){case 99:case 133:if(!r.cards[0]&&!r.cards[3])return r.message="YOU NEED A BLUE KEY TO ACTIVATE THIS OBJECT",H(n,"sfx_oof"),!1;break;case 134:case 135:if(!r.cards[2]&&!r.cards[5])return r.message="YOU NEED A RED KEY TO ACTIVATE THIS OBJECT",H(n,"sfx_oof"),!1;break;case 136:case 137:if(!r.cards[1]&&!r.cards[4])return r.message="YOU NEED A YELLOW KEY TO ACTIVATE THIS OBJECT",H(n,"sfx_oof"),!1;break}return ft(e,t)}function f3(e){e.special=0;let t=Ls(e,0);t.direction=0,t.speed=$r,t.topCountdown=1050}function m3(e){e.special=0;let t=Ls(e,4);t.direction=2,t.speed=$r,t.topHeight=fa(e)-4*65536|0,t.topWait=i3,t.topCountdown=300*35}var D0=3,ma=65536;var Po;function d3(e){Po=e,da.length=0}var p3=()=>0;function h3(e){p3=e}var da=[];function F0(e){switch(e.status){case 0:{let t=dr(e.sector,e.speed,e.high,e.crush,li,1);if((e.type===2||e.type===3)&&(p3()&7||H(e.sector.soundOrg,"sfx_stnmov")),t===1&&!e.crush)e.count=e.wait,e.status=1,H(e.sector.soundOrg,"sfx_pstart");else if(t===2)switch(e.count=e.wait,e.status=2,H(e.sector.soundOrg,"sfx_pstop"),e.type){case 4:case 1:case 2:case 3:Uh(e);break;default:break}break}case 1:{dr(e.sector,e.speed,e.low,!1,li,-1)===2&&(e.count=e.wait,e.status=2,H(e.sector.soundOrg,"sfx_pstop"));break}case 2:--e.count||(e.status=e.sector.floorHeight===e.low?0:1,H(e.sector.soundOrg,"sfx_pstart"));break;case 3:break}}function S3(e){da.push(e)}function Uh(e){e.sector.specialData=null,qn(e.thinker);let t=da.indexOf(e);t>=0&&da.splice(t,1)}function Gh(e){for(let t of da)t.tag===e&&t.status===3&&(t.status=t.oldStatus,t.thinker.tick=()=>F0(t))}function U0(e){for(let t of da)t.status!==3&&t.tag===e.tag&&(t.oldStatus=t.status,t.status=3,t.thinker.tick=null)}function Gt(e,t,n){let r=!1;t===0&&Gh(e.tag);for(let o of Po.sectors){if(o.tag!==e.tag||o.specialData)continue;r=!0;let a={thinker:{removed:!1,tick:null},sector:o,speed:ma,low:0,high:0,wait:0,count:0,status:0,oldStatus:0,crush:!1,tag:e.tag,type:t};switch(a.thinker.tick=()=>F0(a),a.thinker.save={kind:"plat",data:a},o.specialData=a,Tt(a.thinker),t){case 3:a.speed=ma/2,o.floorPic=e.frontSector.floorPic,a.high=ii(Po,o,o.floorHeight),a.wait=0,a.status=0,o.special=0;break;case 2:a.speed=ma/2,o.floorPic=e.frontSector.floorPic,a.high=o.floorHeight+n*65536|0,a.wait=0,a.status=0;break;case 1:a.speed=ma*4,a.low=_o(Po,o),a.low>o.floorHeight&&(a.low=o.floorHeight),a.high=o.floorHeight,a.wait=35*D0,a.status=1;break;case 4:a.speed=ma*8,a.low=_o(Po,o),a.low>o.floorHeight&&(a.low=o.floorHeight),a.high=o.floorHeight,a.wait=35*D0,a.status=1;break;case 0:a.speed=ma,a.low=_o(Po,o),a.low>o.floorHeight&&(a.low=o.floorHeight),a.high=ai(Po,o),a.high<o.floorHeight&&(a.high=o.floorHeight),a.wait=35*D0,a.status=Bh()&1?0:1;break;default:break}let i=t===2||t===3?"sfx_stnmov":"sfx_pstart";H(a.sector.soundOrg,i),S3(a)}return r}function g3(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.status===3?null:()=>F0(n),n.thinker.save={kind:"plat",data:n},e.specialData=n,Tt(n.thinker),S3(n),n}var Bh=()=>de();var Ao=65536;var G0,pa=[];function x3(e){G0=e,pa.length=0}var B0=()=>0;function v3(e){B0=e}function H0(e){switch(e.direction){case 0:break;case 1:{let t=dr(e.sector,e.speed,e.topHeight,!1,ua,e.direction);if(!(B0()&7)&&e.type!==5&&H(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 1:b3(e);break;case 5:H(e.sector.soundOrg,"sfx_pstop");case 4:case 3:e.direction=-1;break;default:break}break}case-1:{let t=dr(e.sector,e.speed,e.bottomHeight,e.crush,ua,e.direction);if(!(B0()&7)&&e.type!==5&&H(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 5:H(e.sector.soundOrg,"sfx_pstop");case 3:e.speed=Ao,e.direction=1;break;case 4:e.direction=1;break;case 2:case 0:b3(e);break;default:break}else if(t===1)switch(e.type){case 5:case 3:case 2:e.speed=Ao/8;break;default:break}break}}}function _3(e){pa.push(e)}function b3(e){e.sector.specialData=null,qn(e.thinker);let t=pa.indexOf(e);t>=0&&pa.splice(t,1)}function Hh(e){for(let t of pa)t.tag===e.tag&&t.direction===0&&(t.direction=t.oldDirection,t.thinker.tick=()=>H0(t))}function W0(e){let t=!1;for(let n of pa)n.tag===e.tag&&n.direction!==0&&(n.oldDirection=n.direction,n.direction=0,n.thinker.tick=null,t=!0);return t}function Vn(e,t){(t===4||t===5||t===3)&&Hh(e);let n=!1;for(let r of G0.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let o={thinker:{removed:!1,tick:null},type:t,sector:r,bottomHeight:0,topHeight:0,speed:Ao,crush:!1,direction:-1,tag:r.tag,oldDirection:-1};switch(o.thinker.tick=()=>H0(o),o.thinker.save={kind:"ceiling",data:o},r.specialData=o,Tt(o.thinker),t){case 4:o.crush=!0,o.topHeight=r.ceilingHeight,o.bottomHeight=r.floorHeight+8*65536|0,o.direction=-1,o.speed=Ao*2;break;case 5:case 3:o.crush=!0,o.topHeight=r.ceilingHeight,o.bottomHeight=r.floorHeight+8*65536|0,o.direction=-1,o.speed=Ao;break;case 2:case 0:o.bottomHeight=r.floorHeight,t!==0&&(o.bottomHeight=o.bottomHeight+8*65536|0),o.direction=-1,o.speed=Ao;break;case 1:o.topHeight=Q2(G0,r),o.direction=1,o.speed=Ao;break}_3(o)}return n}function y3(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.direction===0?null:()=>H0(n),n.thinker.save={kind:"ceiling",data:n},e.specialData=n,Tt(n.thinker),_3(n),n}var Wh=5,V0=15,Z0=35,Cs=8,tr;function P3(e){tr=e}function A3(e){--e.count||(e.sector.lightLevel===e.maxLight?(e.sector.lightLevel=e.minLight,e.count=(de()&e.minTime)+1):(e.sector.lightLevel=e.maxLight,e.count=(de()&e.maxTime)+1))}function Vh(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:ca(tr,e,e.lightLevel),maxTime:64,minTime:7,count:0};t.count=(de()&t.maxTime)+1,Tt({removed:!1,tick:()=>A3(t),save:{kind:"lightFlash",data:t}})}function T3(e){--e.count||(e.sector.lightLevel===e.minLight?(e.sector.lightLevel=e.maxLight,e.count=e.brightTime):(e.sector.lightLevel=e.minLight,e.count=e.darkTime))}function ha(e,t,n){let r={sector:e,darkTime:t,brightTime:Wh,maxLight:e.lightLevel,minLight:ca(tr,e,e.lightLevel),count:0};r.minLight===r.maxLight&&(r.minLight=0),e.special=0,r.count=n?1:(de()&7)+1,Tt({removed:!1,tick:()=>T3(r),save:{kind:"strobe",data:r}})}function w3(e){e.direction===-1?(e.sector.lightLevel-=Cs,e.sector.lightLevel<=e.minLight&&(e.sector.lightLevel+=Cs,e.direction=1)):(e.sector.lightLevel+=Cs,e.sector.lightLevel>=e.maxLight&&(e.sector.lightLevel-=Cs,e.direction=-1))}function Zh(e){let t={sector:e,minLight:ca(tr,e,e.lightLevel),maxLight:e.lightLevel,direction:-1};e.special=0,Tt({removed:!1,tick:()=>w3(t),save:{kind:"glow",data:t}})}function M3(e){if(--e.count)return;let t=(de()&3)*16;e.sector.lightLevel-t<e.minLight?e.sector.lightLevel=e.minLight:e.sector.lightLevel=e.maxLight-t,e.count=4}function zh(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:ca(tr,e,e.lightLevel)+16,count:4};Tt({removed:!1,tick:()=>M3(t),save:{kind:"fireFlicker",data:t}})}function E3(e){for(let t of tr.sectors)t.tag===e.tag&&(t.specialData||ha(t,Z0,!1))}function L3(e){for(let t of tr.sectors)t.tag===e.tag&&(t.lightLevel=ca(tr,t,t.lightLevel))}function C3(e,t){let n={sector:e,...t};Tt({removed:!1,tick:()=>A3(n),save:{kind:"lightFlash",data:n}})}function k3(e,t){let n={sector:e,...t};Tt({removed:!1,tick:()=>T3(n),save:{kind:"strobe",data:n}})}function N3(e,t){let n={sector:e,...t};Tt({removed:!1,tick:()=>w3(n),save:{kind:"glow",data:n}})}function R3(e,t){let n={sector:e,...t};Tt({removed:!1,tick:()=>M3(n),save:{kind:"fireFlicker",data:n}})}function Dr(e,t){for(let n of tr.sectors)if(n.tag===e.tag){if(t===0)for(let r of n.lineIndices){let o=Wn(tr.lines[r],n);o&&o.lightLevel>t&&(t=o.lightLevel)}n.lightLevel=t}}function I3(){let e=0;for(let t of tr.sectors)switch(t.special){case 1:Vh(t);break;case 2:ha(t,V0,!1);break;case 3:ha(t,Z0,!1);break;case 4:ha(t,V0,!1),t.special=4;break;case 8:Zh(t);break;case 9:e++;break;case 10:f3(t);break;case 12:ha(t,Z0,!0);break;case 13:ha(t,V0,!0);break;case 14:m3(t);break;case 17:zh(t);break;default:break}return e}var Kh=35,Yh=["topTexture","midTexture","bottomTexture"],ks=new Map,Ns=[],pr=[],Sa=!1;function Rs(e,t){ks=new Map;for(let n of e){if(!n.startsWith("SW1"))continue;let r="SW2"+n.slice(3);e.has(r)&&(ks.set(n,r),ks.set(r,n))}Ns=t,pr=[],Sa=!1}function jh(e,t,n,r,o,a,i){for(let l of pr)if(l.timer>0&&l.line===e)return;let s=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1};pr.push({line:e,side:t,slot:n,restore:r,timer:o,x:a,y:i,soundOrg:s})}function Ke(e,t,n=e.special){t||(e.special=0);let r=Ns[e.sideNum[0]];if(!r)return;let o=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1},a=n===11||n===51?"sfx_swtchx":"sfx_swtchn";for(let i of Yh){let s=ks.get(r[i]);if(s===void 0)continue;if(t&&pr.some(c=>c.timer>0&&c.line===e)){H(o,a);return}let l=r[i];r[i]=s,Sa=!0,H(o,a),t&&jh(e,r,i,l,Kh,o.x,o.y);return}}function O3(){for(let e=pr.length-1;e>=0;e--){let t=pr[e];--t.timer>0||(t.side[t.slot]=t.restore,Sa=!0,H(t.soundOrg,"sfx_swtchn"),pr.splice(e,1))}}function D3(){let e=Sa;return Sa=!1,e}function F3(){let e=[];for(let t of pr){let n=Ns.indexOf(t.side);n>=0&&e.push({sideIndex:n,slot:t.slot,restore:t.restore,timer:t.timer,x:t.x,y:t.y})}return e}function U3(e){pr=[],Sa=!1;for(let t of e){let n=Ns[t.sideIndex];!n||t.timer<=0||pr.push({side:n,slot:t.slot,restore:t.restore,timer:t.timer|0,x:t.x|0,y:t.y|0,soundOrg:{x:t.x|0,y:t.y|0}})}}var wn={};function G3(e){wn=e}var Is=[],Os=!1;function B3(e,t){Is=[],Os=!1;for(let n of e){if(n.special!==48)continue;let r=t[n.sideNum[0]];r&&Is.push(r)}}function H3(){if(Is.length!==0){for(let e of Is)e.textureOffset+=1;Os=!0}}function W3(){let e=Os;return Os=!1,e}function V3(e,t){let n=e.mo,r=n.sector;if(r&&n.z===r.floorHeight)switch(r.special){case 5:!e.powers[3]&&!(t&31)&&wn.damageMobj?.(n,null,null,10);break;case 7:!e.powers[3]&&!(t&31)&&wn.damageMobj?.(n,null,null,5);break;case 16:case 4:(!e.powers[3]||de()<5)&&(t&31||wn.damageMobj?.(n,null,null,20));break;case 9:e.secretCount++,r.special=0;break;case 11:e.cheatGod=!1,t&31||wn.damageMobj?.(n,null,null,20),e.health<=10&&wn.exitLevel?.(!1);break;default:break}}function Z3(e,t){if(!e.player&&t.special!==46)return;let n=t.special;switch(t.special){case 24:qe(t,3)&&Ke(t,!1,n);break;case 46:ft(t,3)&&Ke(t,!0,n);break;case 47:Gt(t,3,0)&&Ke(t,!1,n);break}}function z0(e,t,n){if(n)return!1;let r=t.special;if(!e.player){if(t.flags&32)return!1;switch(t.special){case 1:case 32:case 33:case 34:break;default:return!1}}switch(t.special){case 1:case 26:case 27:case 28:case 31:case 32:case 33:case 34:case 117:case 118:return u3(t,e),!0;case 7:return ci(t,0)&&Ke(t,!1,r),!0;case 9:return r3(t)&&Ke(t,!1,r),!0;case 11:return Ke(t,!1,r),wn.exitLevel?.(!1),!0;case 14:return Gt(t,2,32)&&Ke(t,!1,r),!0;case 15:return Gt(t,2,24)&&Ke(t,!1,r),!0;case 18:return qe(t,4)&&Ke(t,!1,r),!0;case 20:return Gt(t,3,0)&&Ke(t,!1,r),!0;case 21:return Gt(t,1,0)&&Ke(t,!1,r),!0;case 23:return qe(t,1)&&Ke(t,!1,r),!0;case 29:return ft(t,0)&&Ke(t,!1,r),!0;case 41:return Vn(t,0)&&Ke(t,!1,r),!0;case 49:return Vn(t,3)&&Ke(t,!1,r),!0;case 50:return ft(t,2)&&Ke(t,!1,r),!0;case 51:return Ke(t,!1,r),wn.exitLevel?.(!0),!0;case 55:return qe(t,9)&&Ke(t,!1,r),!0;case 71:return qe(t,2)&&Ke(t,!1,r),!0;case 101:return qe(t,3)&&Ke(t,!1,r),!0;case 102:return qe(t,0)&&Ke(t,!1,r),!0;case 103:return ft(t,3)&&Ke(t,!1,r),!0;case 111:return ft(t,5)&&Ke(t,!1,r),!0;case 112:return ft(t,6)&&Ke(t,!1,r),!0;case 113:return ft(t,7)&&Ke(t,!1,r),!0;case 122:return Gt(t,4,0)&&Ke(t,!1,r),!0;case 127:return ci(t,1)&&Ke(t,!1,r),!0;case 131:return qe(t,10)&&Ke(t,!1,r),!0;case 133:case 135:case 137:return O0(t,6,e)&&Ke(t,!1,r),!0;case 140:return qe(t,12)&&Ke(t,!1,r),!0;case 42:return ft(t,2)&&Ke(t,!0,r),!0;case 43:return Vn(t,0)&&Ke(t,!0,r),!0;case 45:return qe(t,0)&&Ke(t,!0,r),!0;case 60:return qe(t,1)&&Ke(t,!0,r),!0;case 61:return ft(t,3)&&Ke(t,!0,r),!0;case 62:return Gt(t,1,1)&&Ke(t,!0,r),!0;case 63:return ft(t,0)&&Ke(t,!0,r),!0;case 64:return qe(t,3)&&Ke(t,!0,r),!0;case 65:return qe(t,9)&&Ke(t,!0,r),!0;case 66:return Gt(t,2,24)&&Ke(t,!0,r),!0;case 67:return Gt(t,2,32)&&Ke(t,!0,r),!0;case 68:return Gt(t,3,0)&&Ke(t,!0,r),!0;case 69:return qe(t,4)&&Ke(t,!0,r),!0;case 70:return qe(t,2)&&Ke(t,!0,r),!0;case 99:case 134:case 136:return O0(t,6,e)&&Ke(t,!0,r),!0;case 114:return ft(t,5)&&Ke(t,!0,r),!0;case 115:return ft(t,6)&&Ke(t,!0,r),!0;case 116:return ft(t,7)&&Ke(t,!0,r),!0;case 123:return Gt(t,4,0)&&Ke(t,!0,r),!0;case 132:return qe(t,10)&&Ke(t,!0,r),!0;case 138:return Dr(t,255),Ke(t,!0,r),!0;case 139:return Dr(t,35),Ke(t,!0,r),!0;default:return!1}}function z3(e,t,n){if(!n.player){if(n.flags&65536)return!1;switch(e.special){case 39:case 97:case 125:case 126:case 4:case 10:case 88:break;default:return!1}}switch(e.special){case 2:return ft(e,3)&&(e.special=0),!0;case 3:return ft(e,2)&&(e.special=0),!0;case 4:return ft(e,0)&&(e.special=0),!0;case 16:return ft(e,1)&&(e.special=0),!0;case 108:return ft(e,5)&&(e.special=0),!0;case 109:return ft(e,6)&&(e.special=0),!0;case 110:return ft(e,7)&&(e.special=0),!0;case 5:return qe(e,3)&&(e.special=0),!0;case 8:return ci(e,0)&&(e.special=0),!0;case 19:return qe(e,0)&&(e.special=0),!0;case 22:return Gt(e,3,0)&&(e.special=0),!0;case 30:return qe(e,5)&&(e.special=0),!0;case 36:return qe(e,2)&&(e.special=0),!0;case 37:return qe(e,6)&&(e.special=0),!0;case 38:return qe(e,1)&&(e.special=0),!0;case 56:return qe(e,9)&&(e.special=0),!0;case 58:return qe(e,7)&&(e.special=0),!0;case 59:return qe(e,8)&&(e.special=0),!0;case 100:return ci(e,1)&&(e.special=0),!0;case 119:return qe(e,4)&&(e.special=0),!0;case 130:return qe(e,10)&&(e.special=0),!0;case 10:return Gt(e,1,0)&&(e.special=0),!0;case 53:return Gt(e,0,0),e.special=0,!0;case 54:return U0(e),e.special=0,!0;case 121:return Gt(e,4,0)&&(e.special=0),!0;case 6:return Vn(e,4)&&(e.special=0),!0;case 25:return Vn(e,3)&&(e.special=0),!0;case 40:return Vn(e,1),qe(e,1),e.special=0,!0;case 44:return Vn(e,2)&&(e.special=0),!0;case 57:return W0(e)&&(e.special=0),!0;case 141:return Vn(e,5),e.special=0,!0;case 12:return Dr(e,0),e.special=0,!0;case 13:return Dr(e,255),e.special=0,!0;case 17:return E3(e),e.special=0,!0;case 35:return Dr(e,35),e.special=0,!0;case 104:return L3(e),e.special=0,!0;case 39:return wn.teleport?.(e,t,n)&&(e.special=0),!0;case 125:return!n.player&&wn.teleport?.(e,t,n)&&(e.special=0),!0;case 52:return wn.exitLevel?.(!1),!0;case 124:return wn.exitLevel?.(!0),!0;case 72:return Vn(e,2),!0;case 73:return Vn(e,3),!0;case 74:return W0(e),!0;case 75:return ft(e,2),!0;case 76:return ft(e,1),!0;case 77:return Vn(e,4),!0;case 79:return Dr(e,35),!0;case 80:return Dr(e,0),!0;case 81:return Dr(e,255),!0;case 82:return qe(e,1),!0;case 83:return qe(e,0),!0;case 84:return qe(e,6),!0;case 86:return ft(e,3),!0;case 87:return Gt(e,0,0),!0;case 88:return Gt(e,1,0),!0;case 89:return U0(e),!0;case 90:return ft(e,0),!0;case 91:return qe(e,3),!0;case 92:return qe(e,7),!0;case 93:return qe(e,8),!0;case 94:return qe(e,9),!0;case 95:return Gt(e,3,0),!0;case 96:return qe(e,5),!0;case 97:return wn.teleport?.(e,t,n),!0;case 98:return qe(e,2),!0;case 105:return ft(e,5),!0;case 106:return ft(e,6),!0;case 107:return ft(e,7),!0;case 120:return Gt(e,4,0),!0;case 126:return n.player||wn.teleport?.(e,t,n),!0;case 128:return qe(e,4),!0;case 129:return qe(e,10),!0;default:return!1}}var $h=65536*6,Qh=65536*6,K0=128*65536,Y0=32*65536,K3=40,Mn=0,hr=1,q0=2,Pn=-1;function Y3(){return Array.from({length:q0},()=>({state:0,tics:0,sx:0,sy:0}))}var xt;function j3(e){xt=e}function ba(e,t){return t===te.wp_plasma?e.checkNumForName("PLSGA0")>=0:t===te.wp_bfg?e.checkNumForName("BFGGA0")>=0:t===te.wp_supershotgun?e.checkNumForName("SHT2A0")>=0:t>=0&&t<te.wp_nochange}var Ds=64*65536,q3=2048*65536,ga=0;function En(e,t,n){let r=e.psprites[t];do{if(!n){r.state=0;break}let o=wt[n];if(r.state=n,r.tics=o.tics,o.action&&(e8(o.action,e,r),!r.state))break;n=wt[r.state].nextState}while(!r.tics)}function X3(e){e.pendingWeapon===Pn&&(e.pendingWeapon=e.readyWeapon),e.pendingWeapon===te.wp_chainsaw&&H(e.mo,"sfx_sawup");let t=gt[e.pendingWeapon].upState;e.pendingWeapon=Pn,e.psprites[Mn].sy=K0,En(e,Mn,t)}function Jh(e){return e===te.wp_bfg?K3:e===te.wp_supershotgun?2:1}function To(e,t){let n=gt[t];return n?n.ammo===Mt.am_noammo?!0:e.ammo[n.ammo]>=Jh(t):!1}function X0(e){if(To(e,e.readyWeapon))return!0;let t=n=>!xt?.weaponAvailable||xt.weaponAvailable(n);do e.weaponOwned[te.wp_plasma]&&e.ammo[Mt.am_cell]&&t(te.wp_plasma)?e.pendingWeapon=te.wp_plasma:e.weaponOwned[te.wp_supershotgun]&&e.ammo[Mt.am_shell]>2&&t(te.wp_supershotgun)?e.pendingWeapon=te.wp_supershotgun:e.weaponOwned[te.wp_chaingun]&&e.ammo[Mt.am_clip]?e.pendingWeapon=te.wp_chaingun:e.weaponOwned[te.wp_shotgun]&&e.ammo[Mt.am_shell]?e.pendingWeapon=te.wp_shotgun:e.ammo[Mt.am_clip]?e.pendingWeapon=te.wp_pistol:e.weaponOwned[te.wp_chainsaw]?e.pendingWeapon=te.wp_chainsaw:e.weaponOwned[te.wp_missile]&&e.ammo[Mt.am_misl]?e.pendingWeapon=te.wp_missile:e.weaponOwned[te.wp_bfg]&&e.ammo[Mt.am_cell]>40&&t(te.wp_bfg)?e.pendingWeapon=te.wp_bfg:e.pendingWeapon=te.wp_fist;while(e.pendingWeapon===Pn);return En(e,Mn,gt[e.readyWeapon].downState),!1}function $3(e){X0(e)&&(it(e.mo,rt.S_PLAY_ATK1),En(e,Mn,gt[e.readyWeapon].atkState),xt.noiseAlert(e.mo,e.mo))}function Q3(e){En(e,Mn,gt[e.readyWeapon].downState)}function J3(e,t){let n=e.mo;if((n.state===rt.S_PLAY_ATK1||n.state===rt.S_PLAY_ATK2)&&it(n,rt.S_PLAY),e.readyWeapon===te.wp_chainsaw&&t.state===rt.S_SAW&&H(n,"sfx_sawidl"),e.pendingWeapon!==Pn||!e.health){En(e,Mn,gt[e.readyWeapon].downState);return}if(e.cmd.buttons&1){if(!e.attackDown||e.readyWeapon!==te.wp_missile&&e.readyWeapon!==te.wp_bfg){e.attackDown=!0,$3(e);return}}else e.attackDown=!1;let r=128*t8()&8191;t.sx=65536+ue(e.bob,bt[r])|0,r&=8192/2-1,t.sy=Y0+ue(e.bob,ht[r])|0}function $0(e,t){e.cmd.buttons&1&&e.pendingWeapon===Pn&&e.health?(e.refire++,$3(e)):(e.refire=0,X0(e))}function em(e,t){X0(e)}function tm(e,t){if(t.sy=t.sy+$h|0,!(t.sy<K0)){if(e.state===Ot){t.sy=K0;return}if(!e.health){En(e,Mn,0);return}e.readyWeapon=e.pendingWeapon,X3(e)}}function nm(e,t){t.sy=t.sy-Qh|0,!(t.sy>Y0)&&(t.sy=Y0,En(e,Mn,gt[e.readyWeapon].readyState))}function rm(e,t){it(e.mo,rt.S_PLAY_ATK2),En(e,hr,gt[e.readyWeapon].flashState)}function Fs(e){let t=e.player,n=t?uo(t.pitch):0;if(t&&t.autoAim===!1){ga=n;return}let r=e.angle;ga=xt.aimLineAttack(e,r,1024*65536,n),xt.lineTarget()||(r=r+(1<<26)>>>0,ga=xt.aimLineAttack(e,r,1024*65536,n),xt.lineTarget()||(r=r-(2<<26)>>>0,ga=xt.aimLineAttack(e,r,1024*65536,n)))}function Q0(e,t){let n=5*(de()%3+1),r=e.angle;t||(r=r+(de()-de()<<18)>>>0),xt.lineAttack(e,r,q3,ga,n)}function om(e,t){let n=de()%10+1<<1;e.powers[1]&&(n*=10);let r=e.mo,o=r.angle+(de()-de()<<18)>>>0,a=uo(e.pitch),i=e.autoAim!==!1,s=i?xt.aimLineAttack(r,o,Ds,a):a;xt.lineAttack(r,o,Ds,s,n);let l=i?xt.lineTarget():xt.lastShootTarget?.()??xt.lineTarget();l&&(H(r,"sfx_punch"),r.angle=Yt(r.x,r.y,l.x,l.y))}function am(e,t){let n=e.mo;H(n,"sfx_pistol"),it(n,rt.S_PLAY_ATK2),e.ammo[gt[e.readyWeapon].ammo]--,En(e,hr,gt[e.readyWeapon].flashState),Fs(n),Q0(n,!e.refire)}function im(e,t){let n=e.mo;H(n,"sfx_shotgn"),it(n,rt.S_PLAY_ATK2),e.ammo[gt[e.readyWeapon].ammo]--,En(e,hr,gt[e.readyWeapon].flashState),Fs(n);for(let r=0;r<7;r++)Q0(n,!1)}function sm(e,t){let n=e.mo;e.ammo[gt[e.readyWeapon].ammo]&&(H(n,"sfx_pistol"),it(n,rt.S_PLAY_ATK2),e.ammo[gt[e.readyWeapon].ammo]--,En(e,hr,gt[e.readyWeapon].flashState+t.state-rt.S_CHAIN1),Fs(n),Q0(n,!e.refire))}function lm(e,t){let n=2*(de()%10+1),r=e.mo,o=r.angle+(de()-de()<<18)>>>0,a=uo(e.pitch),i=e.autoAim!==!1,s=i?xt.aimLineAttack(r,o,Ds+1,a):a;xt.lineAttack(r,o,Ds+1,s,n);let l=i?xt.lineTarget():xt.lastShootTarget?.()??xt.lineTarget();if(!l){H(r,"sfx_sawful");return}H(r,"sfx_sawhit");let c=Yt(r.x,r.y,l.x,l.y),u=c-r.angle>>>0;u>gn?(u|0)<-Jt/20?r.angle=c+Jt/21>>>0:r.angle=r.angle-Jt/20>>>0:u>Jt/20?r.angle=c-Jt/21>>>0:r.angle=r.angle+Jt/20>>>0,r.flags|=Y.MF_JUSTATTACKED}function cm(e,t){e.ammo[gt[e.readyWeapon].ammo]--,xt.spawnPlayerMissile(e.mo,J.MT_ROCKET)}function um(e,t){e.ammo[gt[e.readyWeapon].ammo]--,En(e,hr,gt[e.readyWeapon].flashState+(de()&1)),xt.spawnPlayerMissile(e.mo,J.MT_PLASMA)}function fm(e,t){e.ammo[gt[e.readyWeapon].ammo]-=K3,xt.spawnPlayerMissile(e.mo,J.MT_BFG)}function mm(e,t){H(e.mo,"sfx_bfg")}function dm(e){let t=e.target;if(!t)return;let n=t.player,r=n?n.autoAim!==!1:!0,o=n?uo(n.pitch):0;for(let a=0;a<40;a++){let i=e.angle-Jt/2+Jt/40*a>>>0,s;if(r?(xt.aimLineAttack(t,i,1024*65536,o),s=xt.lineTarget()):s=xt.traceLineTarget?.(t,i,1024*65536,o)??null,!s)continue;xt.spawnMobj(s.x,s.y,s.z+(s.height>>2)|0,J.MT_EXTRABFG);let l=0;for(let c=0;c<15;c++)l+=(de()&7)+1;xt.damageMobj(s,t,t,l)}}function pm(e,t){let n=e.mo;H(n,"sfx_dshtgn"),it(n,rt.S_PLAY_ATK2),e.ammo[gt[e.readyWeapon].ammo]-=2,En(e,hr,gt[e.readyWeapon].flashState),Fs(n);for(let r=0;r<20;r++){let o=5*(de()%3+1),a=n.angle+(de()-de()<<19)>>>0;xt.lineAttack(n,a,q3,ga+(de()-de()<<5)|0,o)}}function hm(e,t){H(e.mo,"sfx_dbopn")}function Sm(e,t){H(e.mo,"sfx_dbload")}function gm(e,t){H(e.mo,"sfx_dbcls"),$0(e,t)}function bm(e,t){e.extraLight=0}function xm(e,t){e.extraLight=1}function vm(e,t){e.extraLight=2}function _m(e){for(let t=0;t<q0;t++)e.psprites[t].state=0;e.pendingWeapon=e.readyWeapon,X3(e)}function J0(e){for(let t=0;t<q0;t++){let n=e.psprites[t];n.state&&n.tics!==-1&&(n.tics--,n.tics||En(e,t,wt[n.state].nextState))}e.psprites[hr].sx=e.psprites[Mn].sx,e.psprites[hr].sy=e.psprites[Mn].sy}var ym=new Map;function Pm(e){for(let[t,n]of Object.entries(e))ym.set(t,n)}function e8(e,t,n){ym.get(e)?.(t,n)}var Am=()=>0;function Tm(e){Am=e}var t8=()=>Am();var Em=1073741824,r8=2147483648;var Us=Em/18|0,wm=1048576,xa=0,Ot=1;var fi=!1;function Mm(e,t,n){let r=t>>>19&8191,o=e.mo;o.momx=o.momx+ue(n,bt[r])|0,o.momy=o.momy+ue(n,ht[r])|0}function o8(e){let t=e.cmd,n=e.mo;n.angle=n.angle+(t.angleTurn<<16)>>>0,fi=n.z<=n.floorZ,t.forwardMove!==0&&fi&&Mm(e,n.angle,t.forwardMove*2048),t.sideMove!==0&&fi&&Mm(e,n.angle-Em>>>0,t.sideMove*2048),(t.forwardMove!==0||t.sideMove!==0)&&n.state===rt.S_PLAY&&it(n,rt.S_PLAY_RUN1)}function Lm(e,t){let n=e.mo;if(e.bob=ue(n.momx,n.momx)+ue(n.momy,n.momy)|0,e.bob>>=2,e.bob>wm&&(e.bob=wm),!fi){e.viewZ=n.z+ur|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0),e.viewZ=n.z+e.viewHeight|0;return}let r=8192/20*t&8191,o=ue(e.bob/2,ht[r]);e.state===xa&&(e.viewHeight=e.viewHeight+e.deltaViewHeight|0,e.viewHeight>ur&&(e.viewHeight=ur,e.deltaViewHeight=0),e.viewHeight<ur/2&&(e.viewHeight=ur/2,e.deltaViewHeight<=0&&(e.deltaViewHeight=1)),e.deltaViewHeight!==0&&(e.deltaViewHeight=e.deltaViewHeight+65536/4|0,e.deltaViewHeight===0&&(e.deltaViewHeight=1))),e.viewZ=n.z+e.viewHeight+o|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0)}var Gs=1,mi=2,ec=4,a8=56,tc=3,i8=128,Cm={gameMode:()=>"registered"};function km(e){Cm=e}function s8(e,t,n=Cm.gameMode()){if(e.state===Ot||e.health<=0)return!1;let r=e.pendingWeapon!==Pn?e.pendingWeapon:e.readyWeapon,o=t;if(o===te.wp_fist&&e.weaponOwned[te.wp_chainsaw]&&r!==te.wp_chainsaw&&(o=te.wp_chainsaw),n==="commercial"&&o===te.wp_shotgun&&e.weaponOwned[te.wp_supershotgun]&&r!==te.wp_supershotgun&&To(e,te.wp_supershotgun)&&(o=te.wp_supershotgun),n==="shareware"&&(o===te.wp_plasma||o===te.wp_bfg)||!e.weaponOwned[o]||!To(e,o)||o===r)return!1;let a=gt[e.readyWeapon],i=a!==void 0&&e.psprites[Mn].state===a.downState;return o===e.readyWeapon&&!i?e.pendingWeapon=Pn:e.pendingWeapon=o,!0}function l8(e,t){let n=e.mo;if(J0(e),e.viewHeight>6*65536&&(e.viewHeight=e.viewHeight-65536|0),e.viewHeight<6*65536&&(e.viewHeight=6*65536),e.deltaViewHeight=0,e.pitch!==0&&(e.pitch*=.85,Math.abs(e.pitch)<.005&&(e.pitch=0)),fi=n.z<=n.floorZ,Lm(e,t),e.attacker&&e.attacker!==n){let r=Yt(n.x,n.y,e.attacker.x,e.attacker.y),o=r-n.angle>>>0;o<Us||o>-Us>>>0?(n.angle=r,e.damageCount&&e.damageCount--):o<r8?n.angle=n.angle+Us>>>0:n.angle=n.angle-Us>>>0}else e.damageCount&&e.damageCount--}function Nm(e,t){let n=e.mo;if(n.flags&Y.MF_JUSTATTACKED&&(e.cmd.angleTurn=0,e.cmd.forwardMove=51200/512|0,e.cmd.sideMove=0,n.flags&=~Y.MF_JUSTATTACKED),e.state===Ot){l8(e,t);return}if(n.reactionTime?n.reactionTime--:o8(e),Lm(e,t),e.mo.sector?.special&&V3(e,t),e.cmd.buttons&i8&&(e.cmd.buttons=0),e.cmd.buttons&ec){let o=(e.cmd.buttons&a8)>>tc;s8(e,o)}e.cmd.buttons&mi?e.useDown||(q2(e),e.useDown=!0):e.useDown=!1,J0(e);let r=e.powers;r[1]&&r[1]++,r[0]&&r[0]--,r[2]&&!--r[2]&&(e.mo.flags&=~Y.MF_SHADOW),r[5]&&r[5]--,r[3]&&r[3]--,e.damageCount&&e.damageCount--,e.bonusCount&&e.bonusCount--}var c8={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6};function Qr(e){if(!e||typeof e!="object")return!1;let t=e,n=typeof t.tagName=="string"?t.tagName.toUpperCase():"";return!!(n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||t.isContentEditable||typeof t.closest=="function"&&t.closest('[contenteditable=""], [contenteditable="true"]'))}function u8(e){return e.metaKey||e.repeat?null:e.code?c8[e.code]??null:e.key&&e.key>="1"&&e.key<="7"&&e.key.length===1?e.key.charCodeAt(0)-49:null}function Im(e,t){return Qr(e.target)||t.mode!=="play"||t.menuActive||t.consoleOpen||t.freeCamActive||t.playerDead?null:u8(e)}function Om(e){return!Number.isInteger(e)||e<0||e>6?0:ec|e<<tc}var di=[25,50],va=[24,40],Rm=[640,1280,320],f8=6,An=di[1];var Ws=200;var Dm=new Set(["Space","Enter","ControlLeft","ControlRight","KeyE"]),Fm=new Set(["Space","Enter","KeyE"]),Um=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),m8=new Set(["AltLeft","AltRight"]),d8=new Set(["AltLeft","AltRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"]),p8=new Set(["KeyW","KeyA","KeyS","KeyD","KeyE"]);function nc(e,t="keydown"){return e.metaKey?!1:t==="keyup"?m8.has(e.code):!!(d8.has(e.code)||!e.ctrlKey&&e.altKey&&p8.has(e.code))}function rc(e){return e==="MetaLeft"||e==="MetaRight"}function Gm(e,t){if(e.length===1){let n=e.toLowerCase();if(/^[a-z0-9]$/.test(n))return n}return t.length===6&&t.startsWith("Digit")&&t[5]>="0"&&t[5]<="9"?t[5]:t.length===7&&t.startsWith("Numpad")&&t[6]>="0"&&t[6]<="9"?t[6]:null}function h8(e){return e.has("ShiftLeft")||e.has("ShiftRight")}function S8(e,t=!1){return h8(e)!==t?1:0}var Bs=(e,t,n)=>e<t?t:e>n?n:e,Hs=class{keys=new Set;mouseFire=!1;mouseUse=!1;mouseTurn=0;mouseRawX=0;turnHeld=0;alwaysRun=!1;keyDown(t){t&&this.keys.add(t)}keyUp(t){this.keys.delete(t)}isStrafeHeld(){return this.keys.has("AltLeft")||this.keys.has("AltRight")}setMouseButton(t,n){t===0&&(this.mouseFire=n),t===2&&(this.mouseUse=n)}addMouseTurn(t){this.mouseTurn+=t}addMouseMove(t){!Number.isFinite(t)||Math.abs(t)>Ws||(this.mouseRawX+=t)}setAlwaysRun(t){this.alwaysRun=t}speed(){return S8(this.keys,this.alwaysRun)}clearMouse(){this.mouseFire=!1,this.mouseUse=!1,this.mouseTurn=0,this.mouseRawX=0}clearHeld(){this.keys.clear(),this.clearMouse(),this.turnHeld=0}buildTicCmd(t,n=!1,r=8){if(t.forwardMove=0,t.sideMove=0,t.angleTurn=0,t.buttons=0,n){this.clearMouse(),this.turnHeld=0;return}let o=this.speed(),a=this.isStrafeHeld(),i=!a&&this.keys.has("ArrowLeft"),s=!a&&this.keys.has("ArrowRight");i||s?this.turnHeld++:this.turnHeld=0;let l=this.turnHeld<f8?2:o,c=0,u=0;if((this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(c+=di[o]),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(c-=di[o]),(this.keys.has("KeyD")||this.keys.has("Period"))&&(u+=va[o]),(this.keys.has("KeyA")||this.keys.has("Comma"))&&(u-=va[o]),a?(this.keys.has("ArrowRight")&&(u+=va[o]),this.keys.has("ArrowLeft")&&(u-=va[o])):(i&&(t.angleTurn+=Rm[l]),s&&(t.angleTurn-=Rm[l])),(this.keys.has("Space")||this.keys.has("KeyE")||this.mouseUse)&&(t.buttons|=mi),(this.keys.has("ControlLeft")||this.keys.has("ControlRight")||this.mouseFire)&&(t.buttons|=Gs),a)u+=Math.round(this.mouseRawX*(r/4)),this.mouseTurn=0;else{let f=this.mouseTurn-this.mouseRawX*r,p=Bs(Math.round(f),-32768,32767);t.angleTurn=Bs(t.angleTurn+p,-32768,32767),this.mouseTurn=0}this.mouseRawX=0,t.forwardMove=Bs(c,-An,An)||0,t.sideMove=Bs(u,-An,An)||0}};var oc=1e3,g8=24,b8=600;function Bm(e){return!!(e.coarsePrimary&&e.hoverNone&&!e.anyFine||e.maxTouchPoints>0&&!e.finePrimary&&!e.anyFine&&!e.anyHover)}var x8=new Set(["","Unidentified","ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock","NumLock","ScrollLock","AudioVolumeUp","AudioVolumeDown","AudioVolumeMute","MediaPlayPause","MediaStop","MediaTrackNext","MediaTrackPrevious","BrowserBack","BrowserForward","BrowserRefresh","BrowserHome","Power","Sleep","WakeUp","BrightnessUp","BrightnessDown","Eject","Fn","FnLock","ContextMenu","Process"]);function v8(e,t){return!(Qr(e.target)||Qr(t)||e.isComposing||e.keyCode===229||e.key==="Unidentified"||e.key==="Process"||e.key==="Dead"||!e.code||x8.has(e.code))}var _a={coarsePrimary:"(pointer: coarse)",finePrimary:"(pointer: fine)",hoverNone:"(hover: none)",anyFine:"(any-pointer: fine)",anyCoarse:"(any-pointer: coarse)",anyHover:"(any-hover: hover)"};function Hm(e,t){return{coarsePrimary:!!e.coarsePrimary?.matches,finePrimary:!!e.finePrimary?.matches,hoverNone:!!e.hoverNone?.matches,anyFine:!!e.anyFine?.matches,anyCoarse:!!e.anyCoarse?.matches,anyHover:!!e.anyHover?.matches,maxTouchPoints:t}}function _8(e,t){return e.coarsePrimary===t.coarsePrimary&&e.finePrimary===t.finePrimary&&e.hoverNone===t.hoverNone&&e.anyFine===t.anyFine&&e.anyCoarse===t.anyCoarse&&e.anyHover===t.anyHover&&e.maxTouchPoints===t.maxTouchPoints}function Wm(e={}){let t=e.env,n=t?.now??(()=>typeof performance<"u"?performance.now():Date.now()),r=t?.matchMedia??(typeof window<"u"&&typeof window.matchMedia=="function"?R=>window.matchMedia(R):void 0),o=t?.maxTouchPoints??(typeof navigator<"u"&&typeof navigator.maxTouchPoints=="number"?navigator.maxTouchPoints:0),a=t?.getActiveElement??(()=>typeof document<"u"?document.activeElement:null),i=t?.getPointerLockElement??(()=>typeof document<"u"?document.pointerLockElement:null),s=t?.addWindowListener??(typeof window<"u"?(R,M,X)=>window.addEventListener(R,M,X):void 0),l=t?.removeWindowListener??(typeof window<"u"?(R,M,X)=>window.removeEventListener(R,M,X):void 0),c=t?.addDocumentListener??(typeof document<"u"?(R,M,X)=>document.addEventListener(R,M,X):void 0),u=t?.removeDocumentListener??(typeof document<"u"?(R,M,X)=>document.removeEventListener(R,M,X):void 0),f={coarsePrimary:r?r(_a.coarsePrimary):null,finePrimary:r?r(_a.finePrimary):null,hoverNone:r?r(_a.hoverNone):null,anyFine:r?r(_a.anyFine):null,anyCoarse:r?r(_a.anyCoarse):null,anyHover:r?r(_a.anyHover):null},p=e.mode??"auto",m=Hm(f,o),b=Bm(m),v="capability",h=-1/0,d=0,S=null,x=null,g=-1/0,A=new Set,D=()=>p==="on"?!0:p==="off"?!1:b,E=D(),T=()=>{let R=D();if(R!==E){E=R;for(let M of A)M(R)}},P=()=>{d=0,S=null,x=null,g=-1/0},O=R=>{h=R,P(),b?v!=="touch-input"&&(v="touch-input"):(b=!0,v="touch-input",T())},F=R=>{let M=R;if(!M)return;let X=n();if(M.pointerType==="touch"){O(X);return}if(M.pointerType==="mouse"){if(X-h<oc)return;P(),b&&(b=!1,v="mouse-input",T())}},q=R=>{let M=R;if(!M||M.pointerType!=="mouse")return;let X=n();if(X-h<oc||!b)return;let be=typeof M.clientX=="number"?M.clientX:null,pe=typeof M.clientY=="number"?M.clientY:null;be===null||pe===null||(X-g>b8||S===null||x===null?d=0:d+=Math.hypot(be-S,pe-x),S=be,x=pe,g=X,d>=g8&&(P(),b=!1,v="mouse-input",T()))},ee=()=>{O(n())},fe=R=>{let M=R;M&&v8(M,a())&&(P(),b&&(b=!1,v="keyboard-input",T()))},ne=()=>{i()&&(P(),b&&(b=!1,v="mouse-input",T()))},V=()=>{let R=Hm(f,o);if(_8(m,R))return;m=R;let M=Bm(R);P(),M!==b&&(b=M,v="media-change",T())},C=Object.values(f).filter(R=>R!==null);for(let R of C)typeof R.addEventListener=="function"?R.addEventListener("change",V):typeof R.addListener=="function"&&R.addListener(V);return s?.("pointerdown",F,!0),s?.("pointermove",q,!0),s?.("touchstart",ee,{capture:!0,passive:!0}),s?.("keydown",fe,!0),c?.("pointerlockchange",ne),{isActive:D,isForcedOn:()=>p==="on",getMode:()=>p,setMode(R){p!==R&&(p=R,T())},getSource(){return p==="on"?"forced-on":p==="off"?"forced-off":v},getCapabilities:()=>({...m}),wasRecentTouch(R=n()){return R-h<oc},notifyTouchActivity(R=n()){O(R)},onChange(R){return A.add(R),()=>{A.delete(R)}},destroy(){for(let R of C)typeof R.removeEventListener=="function"?R.removeEventListener("change",V):typeof R.removeListener=="function"&&R.removeListener(V);l?.("pointerdown",F,!0),l?.("pointermove",q,!0),l?.("touchstart",ee,!0),l?.("keydown",fe,!0),u?.("pointerlockchange",ne),A.clear()}}}function Vm(e){of();let t=e.sectors.map((s,l)=>({floorHeight:s.floorHeight<<16,ceilingHeight:s.ceilingHeight<<16,floorPic:s.floorPic,ceilingPic:s.ceilingPic,lightLevel:s.lightLevel,special:s.special,tag:s.tag,index:l,thingList:null,specialData:null,soundX:0,soundY:0,soundOrg:{x:0,y:0},soundTarget:null,soundTraversed:0,validCount:0,blockBox:[0,0,0,0],lineIndices:[]})),n=e.lineDefs.map((s,l)=>{let c=e.vertexes[s.v1],u=e.vertexes[s.v2],f=c.x<<16,p=c.y<<16,m=u.x<<16,b=u.y<<16,v=m-f|0,h=b-p|0,d=[0,0,0,0];d[bn]=Math.max(p,b),d[xn]=Math.min(p,b),d[vn]=Math.min(f,m),d[_n]=Math.max(f,m);let S=s.sideNum[0]>=0?e.sideDefs[s.sideNum[0]]:void 0,x=s.sideNum[1]>=0?e.sideDefs[s.sideNum[1]]:void 0;return{index:l,v1x:f,v1y:p,v2x:m,v2y:b,dx:v,dy:h,flags:s.flags,special:s.special,tag:s.tag,sideNum:[s.sideNum[0],s.sideNum[1]],bbox:d,slopeType:tf(v,h),frontSector:S?t[S.sector]??null:null,backSector:x?t[x.sector]??null:null,validCount:0,amValidCount:0,seen:!1}});for(let s=0;s<n.length;s++){let l=n[s];l.frontSector&&l.frontSector.lineIndices.push(s),l.backSector&&l.backSector!==l.frontSector&&l.backSector.lineIndices.push(s)}let r=e.blockMap,o=r.originX<<16,a=r.originY<<16;for(let s of t){let l=-1/0,c=1/0,u=1/0,f=-1/0;for(let m of s.lineIndices){let b=n[m];l=Math.max(l,b.v1y,b.v2y),c=Math.min(c,b.v1y,b.v2y),u=Math.min(u,b.v1x,b.v2x),f=Math.max(f,b.v1x,b.v2x)}Number.isFinite(l)||(l=c=u=f=0),s.soundX=(u+f)/2|0,s.soundY=(l+c)/2|0,s.soundOrg.x=s.soundX,s.soundOrg.y=s.soundY;let p=(m,b)=>m<0?0:m>=b?b-1:m;s.blockBox[bn]=p(l-a+Wt>>23,r.height),s.blockBox[xn]=p(c-a-Wt>>23,r.height),s.blockBox[_n]=p(f-o+Wt>>23,r.width),s.blockBox[vn]=p(u-o-Wt>>23,r.width)}let i=e.nodes.map(s=>({x:s.x<<16,y:s.y<<16,dx:s.dx<<16,dy:s.dy<<16,children:[s.children[0],s.children[1]]}));return{sectors:t,lines:n,nodes:i,source:e}}var pi,Zm;function zm(e,t){Zm=e,pi=t}function Km(e,t,n){if(n.flags&65536||t===1)return!1;let r=e.tag;for(let o of Zm.sectors)if(o.tag===r)for(let a of $o()){if(a.removed||!a.mobj)continue;let i=a.mobj;if(i.removed||i.type!==J.MT_TELEPORTMAN||pi.sectorOfSubSector(i.subSector)!==o)continue;let s=n.x,l=n.y,c=n.z;if(!pi.teleportMove(n,i.x,i.y))return!1;n.z=n.floorZ,n.player&&(n.player.viewZ=n.z+n.player.viewHeight|0);let u=pi.spawnMobj(s,l,c,J.MT_TFOG);H(u,"sfx_telept");let f=i.angle>>>19&8191,p=pi.spawnMobj(i.x+20*bt[f]|0,i.y+20*ht[f]|0,n.z,J.MT_TFOG);return H(p,"sfx_telept"),n.player&&(n.reactionTime=18),n.angle=i.angle,n.momx=n.momy=n.momz=0,!0}return!1}var hi=0;function Ym(){hi=0}function jm(e){hi=e|0}function dn(){return hi}function ac(e){for(let t of e)Nm(t,hi);Y1(),O3(),H3(),hi++}var y8=100,P8=[0,100,200],A8={ARM1:"PICKED UP THE ARMOR",ARM2:"PICKED UP THE MEGAARMOR",BON1:"PICKED UP A HEALTH BONUS",BON2:"PICKED UP AN ARMOR BONUS",SOUL:"PICKED UP A SOULSPHERE",MEGA:"PICKED UP A MEGASPHERE",BKEY:"PICKED UP A BLUE KEYCARD",YKEY:"PICKED UP A YELLOW KEYCARD",RKEY:"PICKED UP A RED KEYCARD",BSKU:"PICKED UP A BLUE SKULL KEY",YSKU:"PICKED UP A YELLOW SKULL KEY",RSKU:"PICKED UP A RED SKULL KEY",STIM:"PICKED UP A STIMPACK",MEDI:"PICKED UP A MEDIKIT",PINV:"PICKED UP INVULNERABILITY",PSTR:"PICKED UP BERSERK",PINS:"PICKED UP PARTIAL INVISIBILITY",SUIT:"PICKED UP A RADIATION SUIT",PMAP:"PICKED UP THE AREA MAP",PVIS:"PICKED UP LIGHT GOGGLES",CLIP:"PICKED UP A CLIP",AMMO:"PICKED UP A BOX OF BULLETS",ROCK:"PICKED UP A ROCKET",BROK:"PICKED UP A BOX OF ROCKETS",CELL:"PICKED UP AN ENERGY CELL",CELP:"PICKED UP AN ENERGY CELL PACK",SHEL:"PICKED UP SOME SHOTGUN SHELLS",SBOX:"PICKED UP A BOX OF SHELLS",BPAK:"PICKED UP A BACKPACK",BFUG:"PICKED UP THE BFG9000",MGUN:"PICKED UP THE CHAINGUN",CSAW:"PICKED UP THE CHAINSAW",LAUN:"PICKED UP THE ROCKET LAUNCHER",PLAS:"PICKED UP THE PLASMA GUN",SHOT:"PICKED UP THE SHOTGUN",SGN2:"PICKED UP THE SUPER SHOTGUN"};function Sr(e,t,n){if(t===Mt.am_noammo||t<0||t>=ao.length||e.ammo[t]===e.maxAmmo[t])return!1;let r=n?n*_l[t]:_l[t]/2|0,o=Vs.skill();(o===0||o===4)&&(r<<=1);let a=e.ammo[t];if(e.ammo[t]+=r,e.ammo[t]>e.maxAmmo[t]&&(e.ammo[t]=e.maxAmmo[t]),a)return!0;switch(t){case Mt.am_clip:e.readyWeapon===te.wp_fist&&(e.pendingWeapon=e.weaponOwned[te.wp_chaingun]?te.wp_chaingun:te.wp_pistol);break;case Mt.am_shell:(e.readyWeapon===te.wp_fist||e.readyWeapon===te.wp_pistol)&&e.weaponOwned[te.wp_shotgun]&&(e.pendingWeapon=te.wp_shotgun);break;case Mt.am_cell:(e.readyWeapon===te.wp_fist||e.readyWeapon===te.wp_pistol)&&e.weaponOwned[te.wp_plasma]&&(e.pendingWeapon=te.wp_plasma);break;case Mt.am_misl:e.readyWeapon===te.wp_fist&&e.weaponOwned[te.wp_missile]&&(e.pendingWeapon=te.wp_missile);break;default:break}return!0}function wo(e,t,n){let r=gt[t].ammo,o=!1,a=!1;return r!==Mt.am_noammo&&(o=Sr(e,r,n?1:2)),e.weaponOwned[t]||(a=!0,e.weaponOwned[t]=!0,e.pendingWeapon=t),a||o}function sc(e,t){return e.health>=100?!1:(e.health+=t,e.health>100&&(e.health=100),e.mo&&(e.mo.health=e.health),!0)}function ic(e,t){let n=P8[t];return e.armorPoints>=n?!1:(e.armorType=t,e.armorPoints=n,!0)}function ya(e,t){e.cards[t]||(e.bonusCount=qm,e.cards[t]=!0)}var T8=1050,w8=2100,M8=4200,E8=2100;function Jr(e,t){switch(t){case 0:return e.powers[t]=T8,!0;case 2:return e.powers[t]=w8,e.mo&&(e.mo.flags|=Y.MF_SHADOW),!0;case 5:return e.powers[t]=M8,!0;case 3:return e.powers[t]=E8,!0;case 1:return sc(e,100),e.powers[t]=1,!0;default:return e.powers[t]?!1:(e.powers[t]=1,!0)}}var qm=6;function Xm(e,t){let n=e.z-t.z;if(n>t.height||n<-8*65536)return;let r=t.player;if(!r||t.health<=0)return;let o=ir[e.sprite];switch(o){case"ARM1":if(!ic(r,1))return;break;case"ARM2":if(!ic(r,2))return;break;case"BON1":r.health++,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"BON2":r.armorPoints++,r.armorPoints>200&&(r.armorPoints=200),r.armorType||(r.armorType=1);break;case"SOUL":r.health+=100,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"MEGA":r.health=200,r.mo&&(r.mo.health=r.health),ic(r,2);break;case"BKEY":ya(r,0);break;case"YKEY":ya(r,1);break;case"RKEY":ya(r,2);break;case"BSKU":ya(r,3);break;case"YSKU":ya(r,4);break;case"RSKU":ya(r,5);break;case"STIM":if(!sc(r,10))return;break;case"MEDI":if(!sc(r,25))return;break;case"PINV":if(!Jr(r,0))return;break;case"PSTR":if(!Jr(r,1))return;r.readyWeapon!==te.wp_fist&&(r.pendingWeapon=te.wp_fist);break;case"PINS":if(!Jr(r,2))return;break;case"SUIT":if(!Jr(r,3))return;break;case"PMAP":if(!Jr(r,4))return;break;case"PVIS":if(!Jr(r,5))return;break;case"CLIP":if(!Sr(r,Mt.am_clip,e.flags&Y.MF_DROPPED?0:1))return;break;case"AMMO":if(!Sr(r,Mt.am_clip,5))return;break;case"ROCK":if(!Sr(r,Mt.am_misl,1))return;break;case"BROK":if(!Sr(r,Mt.am_misl,5))return;break;case"CELL":if(!Sr(r,Mt.am_cell,1))return;break;case"CELP":if(!Sr(r,Mt.am_cell,5))return;break;case"SHEL":if(!Sr(r,Mt.am_shell,1))return;break;case"SBOX":if(!Sr(r,Mt.am_shell,5))return;break;case"BPAK":{if(!r.backpack){for(let s=0;s<ao.length;s++)r.maxAmmo[s]=ao[s]*2;r.backpack=!0}for(let s=0;s<ao.length;s++)Sr(r,s,1);break}case"BFUG":if(!wo(r,te.wp_bfg,!1))return;break;case"MGUN":if(!wo(r,te.wp_chaingun,(e.flags&Y.MF_DROPPED)!==0))return;break;case"CSAW":if(!wo(r,te.wp_chainsaw,!1))return;break;case"LAUN":if(!wo(r,te.wp_missile,!1))return;break;case"PLAS":if(!wo(r,te.wp_plasma,!1))return;break;case"SHOT":if(!wo(r,te.wp_shotgun,(e.flags&Y.MF_DROPPED)!==0))return;break;case"SGN2":if(!wo(r,te.wp_supershotgun,(e.flags&Y.MF_DROPPED)!==0))return;break;default:return}e.flags&Y.MF_COUNTITEM&&r.itemCount++,Lr(e),r.bonusCount+=qm;let a=A8[o];a&&(r.message=a);let i=["BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2"].includes(o)?"sfx_wpnup":["SOUL","MEGA","PINV","PSTR","PINS","SUIT","PMAP","PVIS"].includes(o)?"sfx_getpow":"sfx_itemup";H(null,i)}function lc(e,t){if(t.flags&=~(Y.MF_SHOOTABLE|Y.MF_FLOAT|Y.MF_SKULLFLY),t.type!==J.MT_SKULL&&(t.flags&=~Y.MF_NOGRAVITY),t.flags|=Y.MF_CORPSE|Y.MF_DROPOFF,t.height>>=2,t.flags&Y.MF_COUNTKILL)if(e&&e.player)e.player.killCount++;else{let a=Vs.player();a&&a.killCount++}t.player&&(t.flags&=~Y.MF_SOLID,t.player.state=Ot,Q3(t.player));let n=Re[t.type];t.health<-n.spawnHealth&&n.xdeathState?it(t,n.xdeathState):it(t,n.deathState),t.tics-=de()&3,t.tics<1&&(t.tics=1);let r;switch(t.type){case J.MT_WOLFSS:case J.MT_POSSESSED:r=J.MT_CLIP;break;case J.MT_SHOTGUY:r=J.MT_SHOTGUN;break;case J.MT_CHAINGUY:r=J.MT_CHAINGUN;break;default:return}let o=en(t.x,t.y,zr,r);o.flags|=Y.MF_DROPPED}var Vs={skill:()=>2,player:()=>null};function $m(e){Vs=e}function Si(e,t,n,r){if(!(e.flags&Y.MF_SHOOTABLE)||e.health<=0)return;e.flags&Y.MF_SKULLFLY&&(e.momx=e.momy=e.momz=0);let o=e.player;if(o&&Vs.skill()===0&&(r>>=1),t&&!(e.flags&Y.MF_NOCLIP)&&(!n||!n.player||n.player.readyWeapon!==te.wp_chainsaw)){let a=Yt(t.x,t.y,e.x,e.y),i=r*8192*100/Re[e.type].mass|0;r<40&&r>e.health&&e.z-t.z>64*65536&&de()&1&&(a=a+gn>>>0,i*=4);let s=a>>>19&8191;e.momx=e.momx+ue(i,bt[s])|0,e.momy=e.momy+ue(i,ht[s])|0}if(o){if(e.sector&&e.sector.special===11&&r>=e.health&&(r=e.health-1),r<1e3&&(o.cheatGod||o.powers[0]))return;if(o.armorType){let a=o.armorType===1?Math.floor(r/3):Math.floor(r/2);o.armorPoints<=a&&(a=o.armorPoints,o.armorType=0),o.armorPoints-=a,r-=a}o.health-=r,o.health<0&&(o.health=0),o.attacker=n,o.damageCount+=r,o.damageCount>100&&(o.damageCount=100)}if(e.health-=r,e.health<=0){lc(n,e);return}de()<Re[e.type].painChance&&!(e.flags&Y.MF_SKULLFLY)&&(e.flags|=Y.MF_JUSTHIT,it(e,Re[e.type].painState)),e.reactionTime=0,(!e.threshold||e.type===J.MT_VILE)&&n&&n!==e&&n.type!==J.MT_VILE&&(e.target=n,e.threshold=y8,e.state===Re[e.type].spawnState&&Re[e.type].seeState!==rt.S_NULL&&it(e,Re[e.type].seeState))}var Qm={A_Look:Of,A_Chase:aa,A_FaceTarget:kt,A_PosAttack:Ff,A_SPosAttack:Uf,A_CPosAttack:Qf,A_CPosRefire:Jf,A_SpidRefire:e2,A_BspiAttack:t2,A_TroopAttack:Gf,A_SargAttack:Bf,A_HeadAttack:Hf,A_BruisAttack:Vf,A_CyberAttack:Wf,A_SkullAttack:v0,A_SkelMissile:Zf,A_SkelWhoosh:Kf,A_SkelFist:Yf,A_Tracer:zf,A_FatRaise:jf,A_FatAttack1:qf,A_FatAttack2:Xf,A_FatAttack3:$f,A_VileStart:c2,A_VileTarget:m2,A_VileAttack:d2,A_VileChase:p2,A_StartFire:u2,A_Fire:$a,A_FireCrackle:f2,A_PainAttack:S2,A_PainDie:g2,A_Explode:n2,A_Fall:bs,A_Scream:w2,A_XScream:M2,A_Pain:E2,A_PlayerScream:r2,A_BossDeath:s2,A_KeenDie:l2,A_Metal:o2,A_BabyMetal:a2,A_Hoof:i2,A_BrainAwake:b2,A_BrainPain:x2,A_BrainScream:v2,A_BrainExplode:_2,A_BrainDie:y2,A_BrainSpit:P2,A_SpawnSound:A2,A_SpawnFly:T2},Jm={A_WeaponReady:J3,A_ReFire:$0,A_CheckReload:em,A_Lower:tm,A_Raise:nm,A_GunFlash:rm,A_Punch:om,A_Saw:lm,A_FirePistol:am,A_FireShotgun:im,A_FireShotgun2:pm,A_FireCGun:sm,A_FireMissile:cm,A_FirePlasma:um,A_FireBFG:fm,A_BFGsound:mm,A_OpenShotgun2:hm,A_LoadShotgun2:Sm,A_CloseShotgun2:gm,A_Light0:bm,A_Light1:xm,A_Light2:vm},L8=Array.from({length:rt.S_SARG_PAIN2-rt.S_SARG_RUN1+1},(e,t)=>wt[rt.S_SARG_RUN1+t].tics),C8=Re[J.MT_BRUISERSHOT].speed,k8=Re[J.MT_HEADSHOT].speed,N8=Re[J.MT_TROOPSHOT].speed;function R8(e){for(let t=rt.S_SARG_RUN1;t<=rt.S_SARG_PAIN2;t++){let n=L8[t-rt.S_SARG_RUN1];wt[t].tics=e?n>>1:n}Re[J.MT_BRUISERSHOT].speed=e?20*65536:C8,Re[J.MT_HEADSHOT].speed=e?20*65536:k8,Re[J.MT_TROOPSHOT].speed=e?20*65536:N8}function I8(e){let t=e.nodes.length-1;return(n,r)=>{if(t<0)return 0;let o=t;for(;!(o&32768);){let a=e.nodes[o],i=a.dx|0,s=a.dy|0,l=a.x<<16|0,c=a.y<<16|0,u;if(i===0)u=n<=l?s>0?1:0:s<0?1:0;else if(s===0)u=r<=c?i<0?1:0:i>0?1:0;else{let f=n-l|0,p=r-c|0;((s^i^f^p)&2147483648)!==0?u=((s^f)&2147483648)!==0?1:0:u=ue(p,i)<ue(s,f)?0:1}o=a.children[u]}return o&32767}}function O8(e){return t=>{let n=e.subSectors[t];if(!n)return 0;let r=e.segs[n.firstSeg];if(!r)return 0;let o=e.lineDefs[r.lineDef];return o?e.sideDefs[o.sideNum[r.side]]?.sector??0:0}}function cc(e,t,n=wr,r={}){n=Math.max(o0,Math.min(cn,n|0));let o=!!(r.fastMonsters||n===cn),a=!!(r.respawnMonsters||n===cn);R8(o);let i=null,s=null,l=hu(e,t),c=Vm(l),u=mu(e),f=I8(l),p=O8(l),m=(h,d)=>c.sectors[p(f(h,d))];Q1(l,{sectorAt:m,subSectorAt:f}),Rs(new Set(u.keys()),l.sideDefs),k2({sectorAt:m,subSectorAt:f,tryMove:vo,slideMove:X2,explodeMissile:P0,ceilingLine:()=>ni,checkPosition:ri,skill:()=>n,respawnMonsters:()=>a,levelTime:dn}),B2(c,{sectorAt:m,useSpecialLine:(h,d,S)=>{z0(h,d,S)},crossSpecialLine:(h,d,S)=>{z3(c.lines[h],d,S)},touchSpecialThing:Xm,levelTime:dn}),J2({changeSector:j2,textureHeight:h=>u.get(h)}),e3(c),n3(dn),d3(c),h3(dn),x3(c),v3(dn),bf(c),s3(c),zm(c,{teleportMove:Z2,spawnMobj:en,sectorOfSubSector:h=>c.sectors[p(h)]}),G3({exitLevel:h=>{s=h?"secret":"normal"},teleport:Km,damageMobj:Si}),kf({players:()=>[i,null,null,null],tryMove:vo,takeSpecHits:H2,useSpecialLine:(h,d,S)=>z0(h,c.lines[d],S),aimLineAttack:Ms,lineAttack:R0,damageMobj:Si,spawnMissile:D2,spawnMobj:en,spawnPuff:ia,radiusAttack:K2,setThingPosition:Mr,unsetThingPosition:mo,gameTic:dn,lines:()=>c.lines,commercial:()=>e.checkNumForName("MAP01")>=0,skill:()=>n,fastMonsters:()=>o,floatOk:()=>ys,tmFloorZ:()=>Hn,checkPosition:ri,blockMapOrigin:()=>({x:l.blockMap.originX<<16,y:l.blockMap.originY<<16}),blockThingsIterator:Xn,painShootSkull:(h,d)=>h2(h,d,()=>{let S=0;for(let x of c.sectors)for(let g=x.thingList;g;g=g.snext)g.type===J.MT_SKULL&&S++;return S}),bossDeath:h=>{let d=l.name.toUpperCase(),S=/^MAP(\d{2})$/.exec(d),x=/^E(\d)M(\d)$/.exec(d);if(S){if(Number(S[1])!==7||h.type!==J.MT_FATSO&&h.type!==J.MT_BABY)return}else if(x){let g=Number(x[1]),A=Number(x[2]);if(g===1){if(A!==8||h.type!==J.MT_BRUISER)return}else if(g===2){if(A!==8||h.type!==J.MT_CYBORG)return}else if(g===3){if(A!==8||h.type!==J.MT_SPIDER)return}else if(g===4)if(A===6){if(h.type!==J.MT_CYBORG)return}else if(A===8){if(h.type!==J.MT_SPIDER)return}else return;else if(A!==8)return}else return;if(!(!i||i.health<=0)){for(let g of c.sectors)for(let A=g.thingList;A;A=A.snext)if(A!==h&&A.type===h.type&&A.health>0)return;if(S){if(h.type===J.MT_FATSO){qe({tag:666},1);return}if(h.type===J.MT_BABY){qe({tag:667},5);return}}else if(x){let g=Number(x[1]),A=Number(x[2]);if(g===1){qe({tag:666},1);return}if(g===4){if(A===6){ft({tag:666},6);return}if(A===8){qe({tag:666},1);return}}}s="normal"}},keenDie:h=>{for(let d of c.sectors)for(let S=d.thingList;S;S=S.snext)if(S!==h&&S.type===h.type&&S.health>0)return;ft({tag:666},3)}}),W2({damageMobj:Si,shootSpecialLine:Z3}),$m({skill:()=>n,player:()=>i});let b=lu(e);km({gameMode:()=>b}),F2({aimLineAttack:Ms,lineTarget:()=>sa}),j3({aimLineAttack:Ms,lineAttack:R0,lineTarget:()=>sa,lastShootTarget:()=>ws,traceLineTarget:V2,spawnPlayerMissile:U2,spawnMobj:en,damageMobj:Si,noiseAlert:If,weaponAvailable:h=>ba(e,h)}),Tm(dn),df({...Qm,A_BFGSpray:dm}),Pm(Jm);let v=vl.filter(h=>!(h in Qm)&&!(h in Jm)&&h!=="A_BFGSpray");return v.length&&console.warn(`${v.length} action(s) unimplemented: ${v.join(", ")}`),K1(),P3(c),{map:l,sim:c,skill:n,fastMonsters:o,respawnMonsters:a,subSectorAt:f,sectorAt:m,exitRequested:()=>s,setPlayer:h=>{i=h}}}function ed(e,t,n=wr,r,o={}){let a=r!==void 0&&"health"in r,i=a?r:void 0,s=a?o:r??o;n=Math.max(o0,Math.min(cn,n|0));let l=!!s.noMonsters,c=cc(e,t,n,s),{map:u,sim:f,fastMonsters:p,respawnMonsters:m,subSectorAt:b,sectorAt:v,exitRequested:h}=c;Ym(),V1();let d=e.lumpNum(e.getNumForName(t)+1),S=new DataView(d.buffer,d.byteOffset,d.byteLength),x=8,g=16,A=n===0?1:n===4?4:1<<n-1,D=null,E=0,T=0;for(let q=0;q+10<=d.length;q+=10){let ee=S.getInt16(q,!0),fe=S.getInt16(q+2,!0),ne=S.getInt16(q+4,!0),V=S.getInt16(q+6,!0),C=S.getInt16(q+8,!0);if(V===1){D=en(ee<<16,fe<<16,zr,J.MT_PLAYER),D.angle=fo*(ne/45|0)>>>0;continue}if(V<=4||C&g||!(C&A))continue;let R=xl.get(V);if(R===void 0)continue;let M=Re[R];if(l&&(R===J.MT_SKULL||M.flags&Y.MF_COUNTKILL))continue;let X=M.flags&Y.MF_SPAWNCEILING?Ka:zr,be=en(ee<<16,fe<<16,X,R);be.spawnPoint={x:ee,y:fe,angle:ne,type:V,options:C},be.tics>0&&(be.tics=1+de()%be.tics),M.flags&Y.MF_COUNTKILL&&E++,M.flags&Y.MF_COUNTITEM&&T++,be.angle=fo*(ne/45|0)>>>0,C&x&&(be.flags|=Y.MF_AMBUSH)}if(!D)throw new Error(`${t}: no player 1 start`);let P=D,O={mo:P,message:"",viewZ:0,viewHeight:ur,deltaViewHeight:0,bob:0,health:100,state:xa,armorPoints:0,armorType:0,ammo:[50,0,0,0],maxAmmo:[...ao],weaponOwned:Array.from({length:9},(q,ee)=>ee===te.wp_fist||ee===te.wp_pistol),readyWeapon:te.wp_pistol,pendingWeapon:Pn,cards:[!1,!1,!1,!1,!1,!1],powers:[0,0,0,0,0,0],attacker:null,damageCount:0,bonusCount:0,killCount:0,itemCount:0,secretCount:0,attackDown:!1,backpack:!1,cheatGod:!1,cheatNoClip:!1,psprites:Y3(),extraLight:0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:0,useDown:!1,pitch:0,autoAim:!0};c.setPlayer(O),P.player=O,O.viewZ=P.z+O.viewHeight|0,i&&i.state!==Ot&&i.health>0&&(O.health=i.health,O.armorPoints=i.armorPoints,O.armorType=i.armorType,O.ammo=[...i.ammo],O.maxAmmo=[...i.maxAmmo],O.weaponOwned=[...i.weaponOwned],O.readyWeapon=i.readyWeapon,O.backpack=i.backpack,O.cheatGod=i.cheatGod,O.cheatNoClip=i.cheatNoClip,P.health=i.health,O.cheatNoClip&&(P.flags|=Y.MF_NOCLIP)),_m(O);let F=I3();return B3(f.lines,u.sideDefs),{map:u,sim:f,player:O,skill:n,fastMonsters:p,respawnMonsters:m,subSectorAt:b,sectorAt:v,exitRequested:h,totalKills:E,totalItems:T,totalSecret:F}}var rr=6,Pa=23,fc="WEBGPU_DOOM_SAVE",gi=1,td="webgpu-doom:save:",mc=e=>`${td}slot:${e}`,nd=e=>`${td}meta:${e}`;function rd(){try{if(typeof globalThis.localStorage<"u")return globalThis.localStorage}catch{}return D8()}function D8(){let e=new Map;return{getItem:t=>e.get(t)??null,setItem:(t,n)=>{e.set(t,n)},removeItem:t=>{e.delete(t)}}}function uc(e){let t="";for(let n of e.toUpperCase()){let r=n.charCodeAt(0);if((r===32||r>=33&&r<=95)&&(t+=n,t.length>=Pa))break}return t}function od(e,t,n){let{map:r,sim:o,player:a}=e,i=$o().filter(d=>!d.removed&&d.save),s=new Map,l=0;for(let d of i)d.save.kind==="mobj"&&s.set(d.save.data,l++);let c=d=>d?s.get(d)??-1:-1,u=o.sectors.map(d=>({floorHeight:d.floorHeight,ceilingHeight:d.ceilingHeight,floorPic:d.floorPic,ceilingPic:d.ceilingPic,lightLevel:d.lightLevel,special:d.special,tag:d.tag,soundTargetId:c(d.soundTarget),soundTraversed:d.soundTraversed})),f=o.lines.map(d=>({flags:d.flags,special:d.special,tag:d.tag,seen:d.seen})),p=r.sideDefs.map(d=>({textureOffset:d.textureOffset,rowOffset:d.rowOffset,topTexture:d.topTexture,bottomTexture:d.bottomTexture,midTexture:d.midTexture})),m=[];for(let d of i){let{kind:S,data:x}=d.save;switch(S){case"mobj":{let g=x;m.push({kind:"mobj",id:s.get(g),x:g.x,y:g.y,z:g.z,angle:g.angle>>>0,momx:g.momx,momy:g.momy,momz:g.momz,radius:g.radius,height:g.height,floorZ:g.floorZ,ceilingZ:g.ceilingZ,type:g.type,state:g.state,tics:g.tics,sprite:g.sprite,frame:g.frame,flags:g.flags,health:g.health,targetId:c(g.target),tracerId:c(g.tracer),lastLook:g.lastLook,reactionTime:g.reactionTime,threshold:g.threshold,moveDir:g.moveDir,moveCount:g.moveCount,spawnPoint:g.spawnPoint?{...g.spawnPoint}:void 0});break}case"door":{let g=x;m.push({kind:"door",sector:g.sector.index,type:g.type,topHeight:g.topHeight,speed:g.speed,direction:g.direction,topWait:g.topWait,topCountdown:g.topCountdown});break}case"plat":{let g=x;m.push({kind:"plat",sector:g.sector.index,speed:g.speed,low:g.low,high:g.high,wait:g.wait,count:g.count,status:g.status,oldStatus:g.oldStatus,crush:g.crush,tag:g.tag,type:g.type});break}case"floor":{let g=x;m.push({kind:"floor",sector:g.sector.index,type:g.type,crush:g.crush,direction:g.direction,newSpecial:g.newSpecial,texture:g.texture,floorDestHeight:g.floorDestHeight,speed:g.speed});break}case"ceiling":{let g=x;m.push({kind:"ceiling",sector:g.sector.index,type:g.type,bottomHeight:g.bottomHeight,topHeight:g.topHeight,speed:g.speed,crush:g.crush,direction:g.direction,tag:g.tag,oldDirection:g.oldDirection});break}case"lightFlash":{let g=x;m.push({kind:"lightFlash",sector:g.sector.index,count:g.count,maxLight:g.maxLight,minLight:g.minLight,maxTime:g.maxTime,minTime:g.minTime});break}case"strobe":{let g=x;m.push({kind:"strobe",sector:g.sector.index,count:g.count,minLight:g.minLight,maxLight:g.maxLight,darkTime:g.darkTime,brightTime:g.brightTime});break}case"glow":{let g=x;m.push({kind:"glow",sector:g.sector.index,minLight:g.minLight,maxLight:g.maxLight,direction:g.direction});break}case"fireFlicker":{let g=x;m.push({kind:"fireFlicker",sector:g.sector.index,count:g.count,maxLight:g.maxLight,minLight:g.minLight});break}}}let{rndIndex:b,prndIndex:v}=z1(),h={moId:c(a.mo),viewZ:a.viewZ,viewHeight:a.viewHeight,deltaViewHeight:a.deltaViewHeight,bob:a.bob,health:a.health,state:a.state,armorPoints:a.armorPoints,armorType:a.armorType,ammo:[...a.ammo],maxAmmo:[...a.maxAmmo],weaponOwned:[...a.weaponOwned],readyWeapon:a.readyWeapon,pendingWeapon:a.pendingWeapon,cards:[...a.cards],powers:[...a.powers],attackerId:c(a.attacker),damageCount:a.damageCount,bonusCount:a.bonusCount,killCount:a.killCount,itemCount:a.itemCount,secretCount:a.secretCount,attackDown:a.attackDown,useDown:a.useDown,backpack:a.backpack,cheatGod:a.cheatGod,cheatNoClip:a.cheatNoClip,psprites:a.psprites.map(d=>({state:d.state,tics:d.tics,sx:d.sx,sy:d.sy})),extraLight:a.extraLight,refire:a.refire};return{magic:fc,version:gi,description:uc(n),savedAt:Date.now(),mapName:r.name,skill:t,levelTime:dn(),rndIndex:b,prndIndex:v,totalKills:e.totalKills,totalItems:e.totalItems,totalSecret:e.totalSecret,sectors:u,lines:f,sideDefs:p,thinkers:m,buttons:F3(),player:h}}var gr=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),j=e=>typeof e=="number"&&Number.isInteger(e),nr=e=>typeof e=="boolean",Tn=e=>typeof e=="string",F8=new Set(["topTexture","midTexture","bottomTexture"]);function U8(e,t){if(!gr(e)||e.magic!==fc||e.version!==gi||!Tn(e.description)||!Tn(e.mapName)||!/^E\dM\d$/.test(e.mapName)||t.checkNumForName(e.mapName)<0||!j(e.skill)||e.skill<0||e.skill>4||!j(e.levelTime)||e.levelTime<0||!j(e.rndIndex)||!j(e.prndIndex)||!j(e.totalKills)||!j(e.totalItems)||!j(e.totalSecret)||!Array.isArray(e.sectors)||!Array.isArray(e.lines)||!Array.isArray(e.sideDefs)||!Array.isArray(e.thinkers)||!Array.isArray(e.buttons)||!gr(e.player))return null;let n=e.sectors.length,r=e.sideDefs.length;for(let i of e.sectors)if(!gr(i)||!j(i.floorHeight)||!j(i.ceilingHeight)||!Tn(i.floorPic)||!Tn(i.ceilingPic)||!j(i.lightLevel)||!j(i.special)||!j(i.tag)||!j(i.soundTargetId)||!j(i.soundTraversed))return null;for(let i of e.lines)if(!gr(i)||!j(i.flags)||!j(i.special)||!j(i.tag)||!nr(i.seen))return null;for(let i of e.sideDefs)if(!gr(i)||!j(i.textureOffset)||!j(i.rowOffset)||!Tn(i.topTexture)||!Tn(i.bottomTexture)||!Tn(i.midTexture))return null;let o=new Set;for(let i of e.thinkers){if(!gr(i)||!Tn(i.kind))return null;switch(i.kind){case"mobj":if(!j(i.id)||i.id<0||o.has(i.id)||!j(i.x)||!j(i.y)||!j(i.z)||!j(i.angle)||!j(i.momx)||!j(i.momy)||!j(i.momz)||!j(i.radius)||!j(i.height)||!j(i.floorZ)||!j(i.ceilingZ)||!j(i.type)||i.type<0||i.type>=Re.length||!j(i.state)||i.state<0||i.state>=wt.length||!j(i.tics)||!j(i.sprite)||!j(i.frame)||!j(i.flags)||!j(i.health)||!j(i.targetId)||!j(i.tracerId)||!j(i.lastLook)||!j(i.reactionTime)||!j(i.threshold)||!j(i.moveDir)||!j(i.moveCount))return null;o.add(i.id);break;case"door":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.type)||!j(i.topHeight)||!j(i.speed)||!j(i.direction)||!j(i.topWait)||!j(i.topCountdown))return null;break;case"plat":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.speed)||!j(i.low)||!j(i.high)||!j(i.wait)||!j(i.count)||!j(i.status)||!j(i.oldStatus)||!nr(i.crush)||!j(i.tag)||!j(i.type))return null;break;case"floor":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.type)||!nr(i.crush)||!j(i.direction)||!j(i.newSpecial)||!Tn(i.texture)||!j(i.floorDestHeight)||!j(i.speed))return null;break;case"ceiling":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.type)||!j(i.bottomHeight)||!j(i.topHeight)||!j(i.speed)||!nr(i.crush)||!j(i.direction)||!j(i.tag)||!j(i.oldDirection))return null;break;case"lightFlash":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.count)||!j(i.maxLight)||!j(i.minLight)||!j(i.maxTime)||!j(i.minTime))return null;break;case"strobe":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.count)||!j(i.minLight)||!j(i.maxLight)||!j(i.darkTime)||!j(i.brightTime))return null;break;case"glow":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.minLight)||!j(i.maxLight)||!j(i.direction))return null;break;case"fireFlicker":if(!j(i.sector)||i.sector<0||i.sector>=n||!j(i.count)||!j(i.maxLight)||!j(i.minLight))return null;break;default:return null}}for(let i of e.buttons)if(!gr(i)||!j(i.sideIndex)||i.sideIndex<0||i.sideIndex>=r||!Tn(i.slot)||!F8.has(i.slot)||!Tn(i.restore)||!j(i.timer)||!j(i.x)||!j(i.y))return null;let a=e.player;if(!j(a.moId)||!o.has(a.moId)||!j(a.viewZ)||!j(a.viewHeight)||!j(a.deltaViewHeight)||!j(a.bob)||!j(a.health)||!j(a.state)||!j(a.armorPoints)||!j(a.armorType)||!j(a.readyWeapon)||a.readyWeapon<0||a.readyWeapon>=9||!j(a.pendingWeapon)||a.pendingWeapon<-1||a.pendingWeapon>=9||!j(a.attackerId)||!j(a.damageCount)||!j(a.bonusCount)||!j(a.killCount)||!j(a.itemCount)||!j(a.secretCount)||!nr(a.attackDown)||!nr(a.useDown)||!nr(a.backpack)||!nr(a.cheatGod)||!nr(a.cheatNoClip)||!j(a.extraLight)||!j(a.refire)||!Array.isArray(a.ammo)||a.ammo.length!==4||!a.ammo.every(j)||!Array.isArray(a.maxAmmo)||a.maxAmmo.length!==4||!a.maxAmmo.every(j)||!Array.isArray(a.weaponOwned)||a.weaponOwned.length!==9||!a.weaponOwned.every(nr)||!Array.isArray(a.cards)||a.cards.length!==6||!a.cards.every(nr)||!Array.isArray(a.powers)||a.powers.length!==6||!a.powers.every(j)||!Array.isArray(a.psprites)||a.psprites.length!==2)return null;for(let i of a.psprites)if(!gr(i)||!j(i.state)||i.state<0||i.state>=wt.length||!j(i.tics)||!j(i.sx)||!j(i.sy))return null;return e}function ad(e,t){let n=e.getNumForName(t.mapName),r=e.lumpNum(n+8).length/26|0,o=e.lumpNum(n+2).length/14|0,a=e.lumpNum(n+3).length/30|0;if(t.sectors.length!==r||t.lines.length!==o||t.sideDefs.length!==a)throw new Error(`Save geometry mismatch for ${t.mapName}`);let i=cc(e,t.mapName,t.skill),{map:s,sim:l,subSectorAt:c,sectorAt:u,exitRequested:f}=i;for(let d=0;d<l.sectors.length;d++){let S=t.sectors[d],x=l.sectors[d];x.floorHeight=S.floorHeight|0,x.ceilingHeight=S.ceilingHeight|0,x.floorPic=S.floorPic,x.ceilingPic=S.ceilingPic,x.lightLevel=S.lightLevel|0,x.special=S.special|0,x.tag=S.tag|0,x.soundTraversed=S.soundTraversed|0,x.soundTarget=null,x.specialData=null;let g=s.sectors[d];g.floorHeight=x.floorHeight>>16,g.ceilingHeight=x.ceilingHeight>>16,g.floorPic=x.floorPic,g.ceilingPic=x.ceilingPic,g.lightLevel=x.lightLevel,g.special=x.special,g.tag=x.tag}for(let d=0;d<l.lines.length;d++){let S=t.lines[d],x=l.lines[d];x.flags=S.flags|0,x.special=S.special|0,x.tag=S.tag|0,x.seen=S.seen}for(let d=0;d<s.sideDefs.length;d++){let S=t.sideDefs[d],x=s.sideDefs[d];x.textureOffset=S.textureOffset|0,x.rowOffset=S.rowOffset|0,x.topTexture=S.topTexture,x.bottomTexture=S.bottomTexture,x.midTexture=S.midTexture}let p=new Map,m=[];for(let d of t.thinkers)switch(d.kind){case"mobj":{let S={x:d.x|0,y:d.y|0,z:d.z|0,angle:d.angle>>>0,momx:d.momx|0,momy:d.momy|0,momz:d.momz|0,radius:d.radius|0,height:d.height|0,floorZ:d.floorZ|0,ceilingZ:d.ceilingZ|0,type:d.type|0,state:d.state|0,tics:d.tics|0,sprite:d.sprite|0,frame:d.frame|0,flags:d.flags|0,health:d.health|0,subSector:0,player:null,removed:!1,target:null,tracer:null,lastLook:d.lastLook|0,reactionTime:d.reactionTime|0,threshold:d.threshold|0,moveDir:d.moveDir|0,moveCount:d.moveCount|0,spawnPoint:d.spawnPoint??{x:d.x>>16|0,y:d.y>>16|0,angle:0,type:0,options:0},bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1};Mr(S),N2(S),p.set(d.id,S),m.push(d);break}case"door":c3(l.sectors[d.sector],{type:d.type,topHeight:d.topHeight|0,speed:d.speed|0,direction:d.direction|0,topWait:d.topWait|0,topCountdown:d.topCountdown|0});break;case"plat":g3(l.sectors[d.sector],{speed:d.speed|0,low:d.low|0,high:d.high|0,wait:d.wait|0,count:d.count|0,status:d.status,oldStatus:d.oldStatus,crush:d.crush,tag:d.tag|0,type:d.type});break;case"floor":o3(l.sectors[d.sector],{type:d.type,crush:d.crush,direction:d.direction|0,newSpecial:d.newSpecial|0,texture:d.texture,floorDestHeight:d.floorDestHeight|0,speed:d.speed|0});break;case"ceiling":y3(l.sectors[d.sector],{type:d.type,bottomHeight:d.bottomHeight|0,topHeight:d.topHeight|0,speed:d.speed|0,crush:d.crush,direction:d.direction|0,tag:d.tag|0,oldDirection:d.oldDirection|0});break;case"lightFlash":C3(l.sectors[d.sector],{count:d.count|0,maxLight:d.maxLight|0,minLight:d.minLight|0,maxTime:d.maxTime|0,minTime:d.minTime|0});break;case"strobe":k3(l.sectors[d.sector],{count:d.count|0,minLight:d.minLight|0,maxLight:d.maxLight|0,darkTime:d.darkTime|0,brightTime:d.brightTime|0});break;case"glow":N3(l.sectors[d.sector],{minLight:d.minLight|0,maxLight:d.maxLight|0,direction:d.direction|0});break;case"fireFlicker":R3(l.sectors[d.sector],{count:d.count|0,maxLight:d.maxLight|0,minLight:d.minLight|0});break}for(let d of m){let S=p.get(d.id);S.target=d.targetId>=0?p.get(d.targetId)??null:null,S.tracer=d.tracerId>=0?p.get(d.tracerId)??null:null}for(let d=0;d<l.sectors.length;d++){let S=t.sectors[d].soundTargetId;l.sectors[d].soundTarget=S>=0?p.get(S)??null:null}let b=t.player,v=p.get(b.moId);if(!v)throw new Error("Save missing player mobj");let h={mo:v,message:"",viewZ:b.viewZ|0,viewHeight:b.viewHeight|0,deltaViewHeight:b.deltaViewHeight|0,bob:b.bob|0,health:b.health|0,state:b.state|0,armorPoints:b.armorPoints|0,armorType:b.armorType|0,ammo:[...b.ammo],maxAmmo:[...b.maxAmmo],weaponOwned:[...b.weaponOwned],readyWeapon:b.readyWeapon|0,pendingWeapon:b.pendingWeapon|0,cards:[...b.cards],powers:[...b.powers],attacker:b.attackerId>=0?p.get(b.attackerId)??null:null,damageCount:b.damageCount|0,bonusCount:b.bonusCount|0,killCount:b.killCount|0,itemCount:b.itemCount|0,secretCount:b.secretCount|0,attackDown:b.attackDown,useDown:b.useDown,backpack:b.backpack,cheatGod:b.cheatGod,cheatNoClip:b.cheatNoClip,psprites:b.psprites.map(d=>({state:d.state|0,tics:d.tics|0,sx:d.sx|0,sy:d.sy|0})),extraLight:b.extraLight|0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:b.refire|0,pitch:0,autoAim:!0};return v.player=h,i.setPlayer(h),jm(t.levelTime),Z1(t.rndIndex,t.prndIndex),{level:{map:s,sim:l,player:h,skill:i.skill,fastMonsters:i.fastMonsters,respawnMonsters:i.respawnMonsters,subSectorAt:c,sectorAt:u,exitRequested:f,totalKills:t.totalKills,totalItems:t.totalItems,totalSecret:t.totalSecret},skill:t.skill,buttons:t.buttons.map(d=>({...d}))}}function id(e){let t=[];for(let n=0;n<rr;n++)t.push(G8(e,n));return t}function G8(e,t){if(!Number.isInteger(t)||t<0||t>=rr)return null;try{let n=e.getItem(mc(t));if(!n)return null;let r=e.getItem(nd(t));if(r){let a=JSON.parse(r);if(gr(a)&&a.v===gi&&Tn(a.description)&&Tn(a.mapName)&&j(a.skill)&&typeof a.savedAt=="number")return{slot:t,description:uc(a.description),mapName:a.mapName,skill:a.skill,savedAt:a.savedAt}}let o=JSON.parse(n);if(gr(o)&&o.magic===fc&&o.version===gi&&Tn(o.description)&&Tn(o.mapName)&&j(o.skill))return{slot:t,description:uc(o.description),mapName:o.mapName,skill:o.skill,savedAt:typeof o.savedAt=="number"?o.savedAt:0}}catch{}return null}function sd(e,t,n){if(!Number.isInteger(t)||t<0||t>=rr)return!1;try{let r=JSON.stringify(n),o=JSON.stringify({v:gi,description:n.description,mapName:n.mapName,skill:n.skill,savedAt:n.savedAt});return e.setItem(mc(t),r),e.setItem(nd(t),o),!0}catch{return!1}}function ld(e,t,n){if(!Number.isInteger(t)||t<0||t>=rr)return null;try{let r=e.getItem(mc(t));return r?U8(JSON.parse(r),n):null}catch{return null}}var B8=.12,H8=3.5,W8=.75,cd=500;function ud(e,t,n,r=B8){let o=Math.max(1,n),a=Math.hypot(e,t);if(!Number.isFinite(a)||a<=0)return{forward:0,strafe:0,knobX:0,knobY:0,magnitude:0};let i=Math.min(a,o),s=e/a,l=t/a,c=s*i,u=l*i,f=i/o;if(f<=r)return{forward:0,strafe:0,knobX:c,knobY:u,magnitude:0};let p=(f-r)/(1-r),m=.35*p*p+.65*p;return{forward:-l*m||0,strafe:s*m||0,knobX:c||0,knobY:u||0,magnitude:m}}var Aa=(e,t,n)=>e<t?t:e>n?n:e,Zs=class{stickForward=0;stickStrafe=0;lookTurnAccum=0;lookPitchAccum=0;fireHeld=!1;useHeld=!1;pendingFire=!1;pendingUse=!1;runToggle=!1;get forward(){return this.stickForward}get strafe(){return this.stickStrafe}get isFiring(){return this.fireHeld}get isUsing(){return this.useHeld}get runToggled(){return this.runToggle}isRunning(t){return this.runToggle!==t}toggleRun(){this.runToggle=!this.runToggle}setRunToggle(t){this.runToggle=!!t}setStick(t,n){this.stickForward=Number.isFinite(t)?Aa(t,-1,1):0,this.stickStrafe=Number.isFinite(n)?Aa(n,-1,1):0}releaseStick(){this.stickForward=0,this.stickStrafe=0}setFire(t){this.fireHeld=t,t&&(this.pendingFire=!0)}setUse(t){this.useHeld=t,t&&(this.pendingUse=!0)}addLookDelta(t,n,r,o,a){if(!Number.isFinite(t)||!Number.isFinite(n)||Math.abs(t)>cd||Math.abs(n)>cd)return;let i=Va(r)*H8;if(this.lookTurnAccum-=t*i,o){let s=a?1:-1;this.lookPitchAccum+=n*s*i*W8*$l}}clearHeld(){this.stickForward=0,this.stickStrafe=0,this.lookTurnAccum=0,this.lookPitchAccum=0,this.fireHeld=!1,this.useHeld=!1,this.pendingFire=!1,this.pendingUse=!1}drainTic(t){let n=t.maxForward??An,r=this.isRunning(t.alwaysRun)?1:0,o=Aa(Math.round(this.stickForward*di[r]),-n,n)||0,a=Aa(Math.round(this.stickStrafe*va[r]),-n,n)||0,i=Math.round(this.lookTurnAccum)||0,s=Aa(i,-32768,32767)||0;this.lookTurnAccum=i===s?this.lookTurnAccum-s:0;let l=t.verticalLook?this.lookPitchAccum:0;this.lookPitchAccum=0;let c=this.fireHeld||this.pendingFire,u=this.useHeld||this.pendingUse;return this.pendingFire=!1,this.pendingUse=!1,{forwardMove:o,sideMove:a,angleTurn:s,pitchDelta:l,fire:c,use:u}}},V8=[te.wp_fist,te.wp_chainsaw,te.wp_pistol,te.wp_shotgun,te.wp_supershotgun,te.wp_chaingun,te.wp_missile,te.wp_plasma,te.wp_bfg];function Z8(e){return e===te.wp_chainsaw?0:e===te.wp_supershotgun?2:Aa(e,0,6)}function fd(e){switch(e){case te.wp_fist:return"1 FIST";case te.wp_chainsaw:return"1 SAW";case te.wp_pistol:return"2 PSTL";case te.wp_shotgun:return"3 SHTG";case te.wp_supershotgun:return"3 SSG";case te.wp_chaingun:return"4 CHGN";case te.wp_missile:return"5 RCKT";case te.wp_plasma:return"6 PLSM";case te.wp_bfg:return"7 BFG";default:return"WEAP"}}function md(e,t,n,r){let o=[];for(let c of V8)r&&(c===te.wp_plasma||c===te.wp_bfg)||n(c)&&e.weaponOwned[c]&&To(e,c)&&o.push(c);if(o.length<=1)return null;let a=e.pendingWeapon!==Pn?e.pendingWeapon:e.readyWeapon,i=o.indexOf(a),s=i>=0?(i+t+o.length)%o.length:t>0?0:o.length-1,l=o[s];return l===a?null:Z8(l)}function dd(e,t,n,r){let o=e.pendingWeapon!==Pn?e.pendingWeapon:e.readyWeapon,a=[];for(let i=0;i<=6;i++){let s=i===0?[te.wp_fist,te.wp_chainsaw]:i===2&&r?[te.wp_shotgun,te.wp_supershotgun]:[i],l=!1,c=!1,u=!1;for(let f of s)n&&(f===te.wp_plasma||f===te.wp_bfg)||t(f)&&(e.weaponOwned[f]&&(l=!0,To(e,f)&&(c=!0)),o===f&&(u=!0));a.push({slot:i,keyLabel:String(i+1),owned:l,hasAmmo:c,active:u})}return a}function xi(e,t,n,r=!0){if(n.width<=0||n.height<=0)return[0,0];let o=Zi(n.width,n.height,r),a=n.width*o.hudScaleX,i=n.height*o.hudScaleY,s=n.left+(n.width-a)*.5,l=n.top+(n.height-i)*.5,c=a>0?(e-s)/a*Bn:0,u=i>0?(t-l)/i*In:0;return[c,u]}function bi(e){let t="";for(let n of e.toUpperCase()){let r=n.charCodeAt(0);if((r===32||r>=33&&r<=95)&&(t+=n,t.length>=Pa))break}return t.trim()}function dc(e,t){let n=bi(e||"DOOM")||"DOOM",r=Number.isInteger(t)?t+1:1;return bi(`${n} SLOT ${r}`)}var pd="http://www.w3.org/2000/svg";function z8(e,t="0 0 24 24"){let n=document.createElementNS(pd,"svg");n.setAttribute("viewBox",t),n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width","2"),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round"),n.setAttribute("aria-hidden","true"),n.classList.add("th-icon");for(let r of e){let o=document.createElementNS(pd,"path");o.setAttribute("d",r),n.appendChild(o)}return n}function Pt(e,t,n,r,o){let a=e.createElement("button");if(a.type="button",a.className=t,a.setAttribute("aria-label",n),r&&r.length>0&&a.appendChild(z8(r)),o!==void 0){let i=e.createElement("span");i.className="th-btn-label",i.textContent=o,a.appendChild(i)}return a}function Mo(e,t){try{e.setPointerCapture?.(t)}catch{}}function or(e,t){try{e.hasPointerCapture?.(t)&&e.releasePointerCapture(t)}catch{}}var K8=["M4 7h16","M4 12h16","M4 17h16"],Y8=["M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z","M9 4v14","M15 6v14"],j8=["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"],q8=["M12 2v4","M12 18v4","M2 12h4","M18 12h4","M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"],X8=["M5 4h10v16H5z","M12 12h.01","M19 8v8","M16 12h3"],$8=["M13 5l5 7-5 7","M6 5l5 7-5 7"],hd=["M15 6l-6 6 6 6"],Sd=["M9 6l6 6-6 6"],Q8=["M6 15l6-6 6 6"],J8=["M6 9l6 6 6-6"],gd=["M19 12H5","M12 19l-7-7 7-7"];function bd(e,t){let n=e.ownerDocument??document,r=e.parentElement??n.body;n.getElementById("touch-hud")?.remove();let o=n.createElement("div");o.id="touch-hud",o.className="touch-hud",o.hidden=!0,o.dataset.screen="title",o.dataset.handed="right",o.setAttribute("aria-label","Touch controls");let a=n.createElement("div");a.className="th-surface",a.dataset.role="surface",o.appendChild(a);let i=n.createElement("div");i.className="th-top-bar";let s=n.createElement("div");s.className="th-top-group";let l=Pt(n,"th-pill th-util-btn","In-game menu",K8,"MENU");l.dataset.action="menu";let c=Pt(n,"th-pill th-util-btn","Toggle automap",Y8,"MAP");c.dataset.action="automap",s.append(l,c);let u=n.createElement("div");u.className="th-top-group";let f=Pt(n,"th-pill th-util-btn","Controls settings",j8);f.dataset.action="settings",u.append(f),i.append(s,u),o.appendChild(i);let p=n.createElement("div");p.className="th-play-layer";let m=n.createElement("div");m.className="th-move-zone",m.dataset.role="move-zone";let b=Pt(n,"th-pill th-run-btn","Toggle run",$8,"RUN");b.dataset.action="run",b.setAttribute("aria-pressed","false");let v=n.createElement("div");v.className="th-stick-base",v.dataset.role="stick-base",v.setAttribute("aria-hidden","true");let h=n.createElement("div");h.className="th-stick-ring";let d=n.createElement("div");d.className="th-stick-knob",d.dataset.role="stick-knob",v.append(h,d),m.append(b,v);let S=n.createElement("div");S.className="th-action-zone",S.dataset.role="look-zone";let x=n.createElement("div");x.className="th-weapon-cluster";let g=n.createElement("div");g.className="th-weapon-row";let A=Pt(n,"th-mini-btn","Previous weapon",hd);A.dataset.action="weapon-prev";let D=Pt(n,"th-mini-btn th-weapon-badge","Select weapon",null,"2 PSTL");D.dataset.action="weapon-drawer",D.setAttribute("aria-expanded","false");let E=Pt(n,"th-mini-btn","Next weapon",Sd);E.dataset.action="weapon-next",g.append(A,D,E);let T=n.createElement("div");T.className="th-weapon-drawer",T.dataset.role="weapon-drawer",T.hidden=!0;let P=[];for(let y=0;y<=6;y++){let K=n.createElement("button");K.type="button",K.className="th-slot-btn",K.dataset.weaponSlot=String(y),K.textContent=String(y+1),K.setAttribute("aria-label",`Weapon ${y+1}`),T.appendChild(K),P.push(K)}x.append(g,T);let O=n.createElement("div");O.className="th-combat-cluster";let F=Pt(n,"th-action-btn th-use-btn","Use or open",X8,"USE");F.dataset.action="use";let q=Pt(n,"th-action-btn th-fire-btn","Fire (drag to aim)",q8,"FIRE");q.dataset.action="fire",O.append(F,q),S.append(x,O),p.append(m,S),o.appendChild(p);let ee=n.createElement("div");ee.className="th-automap-dock";let fe=Pt(n,"th-pill th-am-btn","Zoom out",null,"\u2212");fe.dataset.action="am-zoom-out";let ne=Pt(n,"th-pill th-am-btn","Zoom in",null,"+");ne.dataset.action="am-zoom-in";let V=Pt(n,"th-pill th-am-btn","Fit whole map",null,"FIT");V.dataset.action="am-fit";let C=Pt(n,"th-pill th-am-btn","Toggle follow mode",null,"FOLLOW");C.dataset.action="am-follow";let R=Pt(n,"th-pill th-am-btn","Toggle map grid",null,"GRID");R.dataset.action="am-grid";let M=Pt(n,"th-pill th-am-btn","Mark spot",null,"MARK");M.dataset.action="am-mark";let X=Pt(n,"th-pill th-am-btn","Clear marks",null,"CLR");X.dataset.action="am-clear",ee.append(fe,ne,V,C,R,M,X),o.appendChild(ee);let be=n.createElement("div");be.className="th-menu-bar";let pe=n.createElement("div");pe.className="th-menu-group";let Ie=Pt(n,"th-pill th-nav-btn","Menu up",Q8);Ie.dataset.menuKey="ArrowUp";let Z=Pt(n,"th-pill th-nav-btn","Menu down",J8);Z.dataset.menuKey="ArrowDown";let oe=Pt(n,"th-pill th-nav-btn","Decrease / left",hd);oe.dataset.menuKey="ArrowLeft";let xe=Pt(n,"th-pill th-nav-btn","Increase / right",Sd);xe.dataset.menuKey="ArrowRight",pe.append(Ie,Z,oe,xe);let N=n.createElement("div");N.className="th-menu-group";let re=Pt(n,"th-pill th-primary-pill","Select menu item",null,"SELECT");re.dataset.menuKey="Enter";let me=Pt(n,"th-pill","Back",gd,"BACK");me.dataset.menuKey="Escape",N.append(re,me),be.append(pe,N),o.appendChild(be);let Oe=n.createElement("div");Oe.className="th-modal-yn";let Fe=Pt(n,"th-pill th-yes-btn","Confirm Yes",null,"YES (Y)");Fe.dataset.menuKey="KeyY";let Ze=Pt(n,"th-pill th-no-btn","Cancel No",null,"NO (N)");Ze.dataset.menuKey="KeyN",Oe.append(Fe,Ze),o.appendChild(Oe);let ye=n.createElement("div");ye.className="th-prompt-bar";let k=Pt(n,"th-pill th-primary-pill th-prompt-main","Continue",null,"TAP TO START");k.dataset.action="prompt-main";let W=Pt(n,"th-pill","Back",gd,"BACK");W.dataset.action="prompt-back",W.hidden=!0,ye.append(k,W),o.appendChild(ye);let $=n.createElement("form");$.className="th-save-bar";let Se=n.createElement("label");Se.className="th-save-label",Se.htmlFor="th-save-input",Se.textContent="Save slot name";let ce=n.createElement("input");ce.id="th-save-input",ce.className="th-save-input",ce.type="text",ce.maxLength=23,ce.autocomplete="off",ce.autocapitalize="characters",ce.spellcheck=!1,ce.setAttribute("enterkeyhint","done");let Le=n.createElement("div");Le.className="th-save-actions";let je=Pt(n,"th-pill th-primary-pill","Save game",null,"SAVE");je.type="submit",je.dataset.action="save-confirm";let _e=Pt(n,"th-pill","Cancel save",null,"CANCEL");_e.dataset.action="save-cancel",Le.append(je,_e),$.append(Se,ce,Le),o.appendChild($),r.appendChild(o);let B=!1,U="title",ae=!0,Me=!0,G=!1,ie="",le=null,he="",ve=null,Te="",we=null,$e=0,tt=0,ke=48,He=new Map,Qe=new Set,Ct=new Map,rn=new Map,vt=new Map,Dt=null,Zn=null,ot=y=>B?!!(y.pointerType==="touch"||y.pointerType==="mouse"&&t.isForcedOn()):!1,Bt=y=>{t.unlockAudio(),y.pointerType==="touch"&&t.notifyTouchActivity()},br=()=>{v.classList.remove("is-active"),v.style.left="",v.style.top="",v.style.transform="",d.style.transform="translate3d(0px, 0px, 0px)"},hn=()=>{we=null,t.touchInput.releaseStick(),br()},zt=()=>{hn();for(let y of He.keys())or(q,y);He.clear(),q.classList.remove("is-pressed"),t.touchInput.setFire(!1);for(let y of Qe)or(F,y);Qe.clear(),F.classList.remove("is-pressed"),t.touchInput.setUse(!1);for(let y of Ct.keys())or(S,y);Ct.clear();for(let[y,K]of rn)t.automapKey(K,!1),or(K==="Equal"?ne:fe,y);rn.clear(),ne.classList.remove("is-pressed"),fe.classList.remove("is-pressed"),vt.clear(),Dt=null,Zn=null,t.touchInput.clearHeld()},mt=()=>{G&&(G=!1,T.hidden=!0,D.setAttribute("aria-expanded","false"),D.classList.remove("is-active"))},zn=y=>{if(!ot(y)||U!=="play"&&!(U==="automap"&&Me))return;let K=y.target;if(K&&K.closest("button")||we!==null)return;y.preventDefault(),y.stopPropagation(),Bt(y),mt();let Ye=m.getBoundingClientRect(),Ae=v.getBoundingClientRect();ke=Math.max(36,Math.min(60,(Ae.width||108)*.44));let Je=ke+6,St=Math.max(Je,Math.min(Math.max(Je,Ye.width-Je),y.clientX-Ye.left)),Qt=Math.max(Je,Math.min(Math.max(Je,Ye.height-Je),y.clientY-Ye.top));we=y.pointerId,$e=Ye.left+St,tt=Ye.top+Qt,v.style.left=`${Math.round(St)}px`,v.style.top=`${Math.round(Qt)}px`,v.style.transform="translate3d(-50%, -50%, 0)",v.classList.add("is-active"),d.style.transform="translate3d(0px, 0px, 0px)",Mo(m,y.pointerId)},Ur=y=>{if(y.pointerId!==we)return;y.preventDefault();let K=ud(y.clientX-$e,y.clientY-tt,ke);t.touchInput.setStick(K.forward,K.strafe),d.style.transform=`translate3d(${K.knobX.toFixed(1)}px, ${K.knobY.toFixed(1)}px, 0px)`},Cn=y=>{y.pointerId===we&&(y.preventDefault(),or(m,y.pointerId),hn())},ro=y=>{if(!ot(y)||U!=="play")return;let K=y.target;K&&K.closest("button, .th-weapon-drawer")||(y.preventDefault(),y.stopPropagation(),Bt(y),mt(),Ct.set(y.pointerId,{x:y.clientX,y:y.clientY}),Mo(S,y.pointerId))},Io=y=>{let K=Ct.get(y.pointerId);if(!K)return;y.preventDefault();let Ye=y.clientX-K.x,Ae=y.clientY-K.y;K.x=y.clientX,K.y=y.clientY,(Ye!==0||Ae!==0)&&t.addLookDelta(Ye,Ae)},ge=y=>{Ct.delete(y.pointerId)&&(y.preventDefault(),or(S,y.pointerId))},Oo=y=>{ot(y)&&U==="play"&&(y.preventDefault(),y.stopPropagation(),Bt(y),mt(),He.set(y.pointerId,{x:y.clientX,y:y.clientY}),q.classList.add("is-pressed"),t.touchInput.setFire(!0),Mo(q,y.pointerId))},on=y=>{let K=He.get(y.pointerId);if(!K)return;y.preventDefault();let Ye=y.clientX-K.x,Ae=y.clientY-K.y;K.x=y.clientX,K.y=y.clientY,(Ct.size===0||Math.hypot(Ye,Ae)>=2)&&(Ye!==0||Ae!==0)&&t.addLookDelta(Ye,Ae)},Ft=y=>{He.delete(y.pointerId)&&(y.preventDefault(),or(q,y.pointerId),He.size===0&&(q.classList.remove("is-pressed"),t.touchInput.setFire(!1)))},Ht=y=>{ot(y)&&U==="play"&&(y.preventDefault(),y.stopPropagation(),Bt(y),mt(),Qe.add(y.pointerId),F.classList.add("is-pressed"),t.touchInput.setUse(!0),Mo(F,y.pointerId))},Sn=y=>{Qe.delete(y.pointerId)&&(y.preventDefault(),or(F,y.pointerId),Qe.size===0&&(F.classList.remove("is-pressed"),t.touchInput.setUse(!1)))},Gr=(y,K)=>{let Ye=Je=>{ot(Je)&&(Je.preventDefault(),Je.stopPropagation(),Bt(Je),rn.set(Je.pointerId,K),y.classList.add("is-pressed"),t.automapKey(K,!0),Mo(y,Je.pointerId))},Ae=Je=>{if(rn.get(Je.pointerId)!==K)return;Je.preventDefault(),rn.delete(Je.pointerId),or(y,Je.pointerId),[...rn.values()].includes(K)||(y.classList.remove("is-pressed"),t.automapKey(K,!1))};return y.addEventListener("pointerdown",Ye),y.addEventListener("pointerup",Ae),y.addEventListener("pointercancel",Ae),y.addEventListener("lostpointercapture",Ae),()=>{y.removeEventListener("pointerdown",Ye),y.removeEventListener("pointerup",Ae),y.removeEventListener("pointercancel",Ae),y.removeEventListener("lostpointercapture",Ae)}},ct=(y,K)=>{let Ye=St=>{ot(St)&&(St.preventDefault(),St.stopPropagation(),Bt(St),y.classList.add("is-pressed"),K())},Ae=()=>{y.classList.remove("is-pressed")},Je=St=>{St.detail===0&&B?(St.preventDefault(),St.stopPropagation(),t.unlockAudio(),K()):(St.preventDefault(),St.stopPropagation())};return y.addEventListener("pointerdown",Ye),y.addEventListener("pointerup",Ae),y.addEventListener("pointercancel",Ae),y.addEventListener("click",Je),()=>{y.removeEventListener("pointerdown",Ye),y.removeEventListener("pointerup",Ae),y.removeEventListener("pointercancel",Ae),y.removeEventListener("click",Je)}},xr=y=>{if(ot(y)){if(y.preventDefault(),y.stopPropagation(),Bt(y),U==="title"){t.openMenu();return}if(U==="advance"){t.advanceScreen();return}if(U==="read"||U==="modal-ok"){t.sendMenuKey("Enter");return}if(U==="menu"){let K=e.getBoundingClientRect(),[Ye,Ae]=xi(y.clientX,y.clientY,K,ae);Zn=y.pointerId,Mo(a,y.pointerId),t.menuPointerDown(Ye,Ae);return}if(U==="automap")if(vt.set(y.pointerId,{x:y.clientX,y:y.clientY}),Mo(a,y.pointerId),vt.size===2){let K=[...vt.values()];Dt=Math.hypot(K[1].x-K[0].x,K[1].y-K[0].y)}else Dt=null}},oo=y=>{if(U==="menu"&&y.pointerId===Zn){y.preventDefault();let K=e.getBoundingClientRect(),[Ye,Ae]=xi(y.clientX,y.clientY,K,ae);t.menuPointerDrag(Ye,Ae);return}if(U==="automap"&&vt.has(y.pointerId)){y.preventDefault();let K=vt.get(y.pointerId),Ye=y.clientX-K.x,Ae=y.clientY-K.y;K.x=y.clientX,K.y=y.clientY;let Je=e.getBoundingClientRect();if(vt.size===1)!Me&&Je.width>0&&Je.height>0&&t.automapPan(-(Ye/Je.width)*2,Ae/Je.height*2);else if(vt.size>=2){let St=[...vt.values()],Qt=Math.hypot(St[1].x-St[0].x,St[1].y-St[0].y);Dt!==null&&Dt>8&&Qt>8&&t.automapZoom(Qt/Dt),Dt=Qt}}},kn=y=>{if(y.pointerId===Zn&&(Zn=null,or(a,y.pointerId)),vt.delete(y.pointerId))if(or(a,y.pointerId),vt.size===2){let K=[...vt.values()];Dt=Math.hypot(K[1].x-K[0].x,K[1].y-K[0].y)}else Dt=null},vr=()=>{if(U!=="save-typing")return;t.unlockAudio();let y=bi(ce.value);ce.blur(),t.commitSaveName(y||ce.placeholder||"DOOM SAVE")},Br=y=>{y.preventDefault(),y.stopPropagation(),vr()},ar=()=>{let y=ce.selectionStart,K=ce.value.toUpperCase();if(K!==ce.value&&(ce.value=K,y!==null))try{ce.setSelectionRange(y,y)}catch{}},Kn=()=>{ce.blur(),t.cancelSaveName()},Nn=y=>{y.code==="Escape"?(y.preventDefault(),y.stopPropagation(),Kn()):y.stopPropagation()},_t=y=>{B&&y.preventDefault()},pt=y=>{B&&y.target!==ce&&y.preventDefault()},Ut=y=>{if(!B)return;t.unlockAudio(),t.notifyTouchActivity();let K=y.target;K&&$.contains(K)&&K===ce||y.cancelable&&y.preventDefault()};m.addEventListener("pointerdown",zn),m.addEventListener("pointermove",Ur),m.addEventListener("pointerup",Cn),m.addEventListener("pointercancel",Cn),m.addEventListener("lostpointercapture",Cn),S.addEventListener("pointerdown",ro),S.addEventListener("pointermove",Io),S.addEventListener("pointerup",ge),S.addEventListener("pointercancel",ge),S.addEventListener("lostpointercapture",ge),q.addEventListener("pointerdown",Oo),q.addEventListener("pointermove",on),q.addEventListener("pointerup",Ft),q.addEventListener("pointercancel",Ft),q.addEventListener("lostpointercapture",Ft),F.addEventListener("pointerdown",Ht),F.addEventListener("pointerup",Sn),F.addEventListener("pointercancel",Sn),F.addEventListener("lostpointercapture",Sn),a.addEventListener("pointerdown",xr),a.addEventListener("pointermove",oo),a.addEventListener("pointerup",kn),a.addEventListener("pointercancel",kn),a.addEventListener("lostpointercapture",kn),$.addEventListener("submit",Br),ce.addEventListener("input",ar),ce.addEventListener("keydown",Nn),o.addEventListener("contextmenu",_t),o.addEventListener("selectstart",pt),o.addEventListener("touchstart",Ut,{passive:!1}),o.addEventListener("touchmove",Ut,{passive:!1});let Xt=[Gr(ne,"Equal"),Gr(fe,"Minus"),ct(l,()=>{mt(),t.toggleMenu()}),ct(c,()=>{mt(),t.toggleAutomap()}),ct(f,()=>{mt(),zt(),t.toggleSettings()}),ct(b,()=>{t.touchInput.toggleRun()}),ct(A,()=>{mt(),t.cycleWeapon(-1)}),ct(E,()=>{mt(),t.cycleWeapon(1)}),ct(D,()=>{G=!G,T.hidden=!G,D.setAttribute("aria-expanded",String(G)),D.classList.toggle("is-active",G)}),...P.map((y,K)=>ct(y,()=>{t.selectWeaponSlot(K),mt()})),ct(V,()=>t.automapKey("Digit0",!0)),ct(C,()=>t.automapKey("KeyF",!0)),ct(R,()=>t.automapKey("KeyG",!0)),ct(M,()=>t.automapKey("KeyM",!0)),ct(X,()=>t.automapKey("KeyC",!0)),ct(Ie,()=>t.sendMenuKey("ArrowUp")),ct(Z,()=>t.sendMenuKey("ArrowDown")),ct(oe,()=>t.sendMenuKey("ArrowLeft")),ct(xe,()=>t.sendMenuKey("ArrowRight")),ct(re,()=>t.sendMenuKey("Enter")),ct(me,()=>t.sendMenuKey("Escape")),ct(Fe,()=>t.sendMenuKey("KeyY","y")),ct(Ze,()=>t.sendMenuKey("KeyN","n")),ct(k,()=>{U==="title"?t.openMenu():U==="dead"?t.respawnPlayer():U==="advance"?t.advanceScreen():(U==="read"||U==="modal-ok")&&t.sendMenuKey("Enter")}),ct(W,()=>t.sendMenuKey("Escape")),ct(je,vr),ct(_e,Kn)],$t=y=>{B!==y&&(B=y,o.hidden=!B,n.body?.classList.toggle("touch-active",B),B||(mt(),zt()))},_=y=>{o.style.setProperty("--touch-opacity",String(y.opacity)),o.dataset.handed=y.leftHanded?"left":"right"},L=y=>{let K=k.querySelector(".th-btn-label");K&&(W.hidden=y!=="read",y==="title"?K.textContent="TAP TO START":y==="dead"?K.textContent="TAP TO RESPAWN":y==="advance"?K.textContent="CONTINUE":y==="read"?K.textContent="NEXT":y==="modal-ok"&&(K.textContent="OK"))};return{root:o,setActive:$t,isActive:()=>B,applyPrefs:_,sync:y=>{if(ae=y.statusBarVisible,Me=y.automapFollow,y.screen!==U){let Ae=U;U=y.screen,o.dataset.screen=U,mt(),(Ae==="play"||Ae==="automap")&&zt(),L(U)}let K=`${y.automapActive?1:0}:${y.automapFollow?1:0}:${y.automapGrid?1:0}:${y.automapBig?1:0}`;K!==he&&(he=K,c.classList.toggle("is-active",y.automapActive),c.setAttribute("aria-pressed",String(y.automapActive)),C.classList.toggle("is-active",y.automapFollow),C.setAttribute("aria-pressed",String(y.automapFollow)),R.classList.toggle("is-active",y.automapGrid),R.setAttribute("aria-pressed",String(y.automapGrid)),V.classList.toggle("is-active",y.automapBig),V.setAttribute("aria-pressed",String(y.automapBig)),o.dataset.amFollow=y.automapFollow?"true":"false"),y.running!==le&&(le=y.running,b.classList.toggle("is-active",y.running),b.setAttribute("aria-pressed",String(y.running))),y.settingsOpen!==ve&&(ve=y.settingsOpen,f.classList.toggle("is-active",y.settingsOpen),f.setAttribute("aria-pressed",String(y.settingsOpen)));let Ye=`${y.activeWeapon}|${y.weaponSlots.map(Ae=>`${Ae.owned?1:0}${Ae.hasAmmo?1:0}${Ae.active?1:0}`).join("")}`;if(Ye!==ie){ie=Ye;let Ae=D.querySelector(".th-btn-label");Ae&&(Ae.textContent=fd(y.activeWeapon));for(let Je=0;Je<P.length&&Je<y.weaponSlots.length;Je++){let St=y.weaponSlots[Je],Qt=P[Je];Qt.disabled=!St.owned||!St.hasAmmo,Qt.classList.toggle("is-owned",St.owned),Qt.classList.toggle("is-active",St.active)}}if(y.screen==="save-typing"){let Ae=`${y.saveSlot}:${y.saveSlotOccupied?1:0}:${y.mapName}`;if(Ae!==Te){Te=Ae;let Je=y.saveSlotOccupied&&y.saveString.trim()?bi(y.saveString):dc(y.mapName,y.saveSlot);Se.textContent=`Save slot ${y.saveSlot+1}`,ce.placeholder=dc(y.mapName,y.saveSlot),ce.value=Je}}else Te!==""&&(Te="",n.activeElement===ce&&ce.blur())},clearHeld:zt,destroy:()=>{$t(!1),m.removeEventListener("pointerdown",zn),m.removeEventListener("pointermove",Ur),m.removeEventListener("pointerup",Cn),m.removeEventListener("pointercancel",Cn),m.removeEventListener("lostpointercapture",Cn),S.removeEventListener("pointerdown",ro),S.removeEventListener("pointermove",Io),S.removeEventListener("pointerup",ge),S.removeEventListener("pointercancel",ge),S.removeEventListener("lostpointercapture",ge),q.removeEventListener("pointerdown",Oo),q.removeEventListener("pointermove",on),q.removeEventListener("pointerup",Ft),q.removeEventListener("pointercancel",Ft),q.removeEventListener("lostpointercapture",Ft),F.removeEventListener("pointerdown",Ht),F.removeEventListener("pointerup",Sn),F.removeEventListener("pointercancel",Sn),F.removeEventListener("lostpointercapture",Sn),a.removeEventListener("pointerdown",xr),a.removeEventListener("pointermove",oo),a.removeEventListener("pointerup",kn),a.removeEventListener("pointercancel",kn),a.removeEventListener("lostpointercapture",kn),$.removeEventListener("submit",Br),ce.removeEventListener("input",ar),ce.removeEventListener("keydown",Nn),o.removeEventListener("contextmenu",_t),o.removeEventListener("selectstart",pt),o.removeEventListener("touchstart",Ut),o.removeEventListener("touchmove",Ut);for(let y of Xt)y();o.remove()}}}var ze="none",Dn="custom",eo=4294967295,xd=1,vd=[{id:"world",label:"World Surfaces"},{id:"entities",label:"Entities"},{id:"overlay",label:"Overlay"}],pn=[{id:"walls",index:0,bit:1,label:"Walls",group:"world"},{id:"floors",index:1,bit:2,label:"Floors & Ceilings",group:"world"},{id:"liquids",index:2,bit:4,label:"Liquids / Water",group:"world"},{id:"sky",index:3,bit:8,label:"Sky",group:"world"},{id:"monsters",index:4,bit:16,label:"Monsters",group:"entities"},{id:"items",index:5,bit:32,label:"Items & Pickups",group:"entities"},{id:"props",index:6,bit:64,label:"Props & Effects",group:"entities"},{id:"weapons",index:7,bit:128,label:"Weapons",group:"overlay"},{id:"hud",index:8,bit:256,label:"HUD",group:"overlay"}],eS=(1<<pn.length)-1,tS=384,nS=new Map(pn.map(e=>[e.id,e]));function _d(e){return nS.has(e)}function Eo(){return{screen:ze,objects:{walls:ze,floors:ze,liquids:ze,sky:ze,monsters:ze,items:ze,props:ze,weapons:ze,hud:ze}}}function vi(e){return{screen:e.screen,objects:{...e.objects}}}function _i(e){return e.name!==ze&&e.scope==="screen"}function yd(e){return e.name!==ze&&e.scope!=="screen"}function Pd(e){return e.filter(t=>!t.hidden&&(t.name===ze||_i(t)))}function Ad(e){return e.filter(t=>!t.hidden&&(t.name===ze||yd(t)))}function Lo(e){let t=new Map;for(let n of e)t.set(n.name,n);return t}function pc(e,t){if(e===ze)return!0;let n=t.get(e);return!!n&&_i(n)}function zs(e,t){if(e===ze)return!0;let n=t.get(e);return!!n&&yd(n)}function hc(e,t){let n=Eo();if(!e||typeof e!="object")return n;let r=Lo(t);typeof e.screen=="string"&&pc(e.screen,r)&&(n.screen=e.screen);let o=e.objects;if(o&&typeof o=="object")for(let a of pn){if(!Object.prototype.hasOwnProperty.call(o,a.id))continue;let i=o[a.id];typeof i=="string"&&zs(i,r)&&(n.objects[a.id]=i)}return n}function Td(e,t,n){let r=vi(e),o=Lo(n);return pc(t,o)&&(r.screen=t),r}function wd(e,t,n,r){let o=vi(e),a=Lo(r);return _d(t)&&zs(n,a)&&(o.objects[t]=n),o}function Sc(e,t,n){let r=vi(e),o=Lo(n);if(!zs(t,o))return r;let a=o.get(t),i=t===ze?!0:a?.defaultOnOverlay!==!1;for(let s of pn)r.objects[s.id]=!i&&s.group==="overlay"?ze:t;return r}function gc(e,t){let n=Eo(),o=Lo(t).get(e);return!o||o.name===ze?n:_i(o)?{...n,screen:o.name}:Sc(n,o.name,t)}function bc(e,t){let n=e.objects[pn[0].id];if(pn.every(a=>e.objects[a.id]===n))return n;let r=Lo(t),o=e.objects.walls;if(o!==ze){let a=r.get(o);if(a&&a.defaultOnOverlay===!1&&pn.every(s=>s.group==="overlay"?e.objects[s.id]===ze:e.objects[s.id]===o))return o}return Dn}function xc(e){let t=0;for(let n of pn)e.objects[n.id]!==ze&&t++;return t}function rS(e){return xc(e)+(e.screen!==ze?1:0)}function Md(e){return rS(e)>0}function Ta(e,t){if(t&&t!==ze&&(e.screen===t||pn.some(n=>e.objects[n.id]===t)))return t;for(let n of pn)if(e.objects[n.id]!==ze)return e.objects[n.id];return e.screen!==ze?e.screen:ze}function oS(e){let t=new URLSearchParams(e);return t.has("pp")||t.has("screen")||t.has("obj")}function aS(e,t){let n=new URLSearchParams(e),r=Lo(t),o=Eo(),a=n.get("pp");a&&r.has(a)&&(o=gc(a,t));let i=n.get("screen");i!==null&&pc(i,r)&&(o.screen=i);let s=n.get("obj");if(s)for(let l of s.split(",")){let c=l.indexOf(":");if(c<=0)continue;let u=l.slice(0,c).trim(),f=l.slice(c+1).trim();_d(u)&&zs(f,r)&&(o.objects[u]=f)}return o}function Ed(e,t,n){e.delete("pp"),e.delete("screen"),e.delete("obj");let r=bc(t,n),o=t.screen!==ze;if(!o&&r===ze)return e;if(o&&r===ze)return e.set("pp",t.screen),e;if(!o&&r!==Dn)return e.set("pp",r),e;o&&e.set("screen",t.screen);let a=[];for(let i of pn){let s=t.objects[i.id];s!==ze&&a.push(`${i.id}:${s}`)}return a.length&&e.set("obj",a.join(",")),e}function iS(e,t){if(!e||typeof e!="string")return null;try{let n=JSON.parse(e);return!n||typeof n!="object"||Array.isArray(n)?null:hc(n,t)}catch{return null}}function sS(e,t=It()){return iS(Za(os,t),e)}function Ld(e,t=It()){return lr(os,{v:1,screen:e.screen,objects:e.objects},t)}function Cd(e,t,n=It()){return oS(e)?aS(e,t):sS(t,n)??Eo()}function Ks(e,t=null){if(t?.kind==="all")return[{effect:Dn,source:"scene",target:"output",loadOp:"clear",categoryMask:eo,flags:0}];let n=new Map,r=0;for(let c of pn){let u=e.objects[c.id];t?.kind==="surface"&&u===t.replaceEffect&&(u=Dn),u===ze?r|=c.bit:n.set(u,(n.get(u)??0)|c.bit)}let o=t?.kind==="screen"?Dn:e.screen,a=o!==ze,i=[...n.entries()];if(i.length===0)return[{effect:a?o:ze,source:"scene",target:"output",loadOp:"clear",categoryMask:eo,flags:0}];let s=a?"scratch":"output",l=[];if(i.length===1&&i[0][1]===eS){let[c]=i[0];l.push({effect:c,source:"scene",target:s,loadOp:"clear",categoryMask:eo,flags:xd})}else{let c=!1;r!==0&&(l.push({effect:ze,source:"scene",target:s,loadOp:"clear",categoryMask:eo,flags:0}),c=!0);for(let[u,f]of i){let p=(f&tS)!==0?xd:0;l.push({effect:u,source:"scene",target:s,loadOp:c?"load":"clear",categoryMask:f,flags:p}),c=!0}}return a&&l.push({effect:o,source:"scratch",target:"output",loadOp:"clear",categoryMask:eo,flags:0}),l}var _c=!1,vc="waterPbr",wa="__water_pbr__";function lS(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="1"||t==="true"||t==="on"?!0:t==="0"||t==="false"||t==="off"?!1:null}function cS(e){let t=new URLSearchParams(e);return lS(t.get(vc))}function kd(e,t){return t?e.set(vc,"1"):e.delete(vc),e}function uS(e){if(!e||typeof e!="string")return null;try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return null;let n=t.enabled;return typeof n=="boolean"?n:null}catch{return null}}function yc(e=It()){return uS(Za(as,e))}function Ys(e,t=It()){return lr(as,{v:1,enabled:!!e},t)}function Pc(e,t){let n=cS(e);return n!==null?n:t}function Nd(e,t=It()){return Pc(e,yc(t))??_c}function Rd(e,t,n){return t?!0:e&&!t?!1:n}function Ac(e,t,n){let r=n?1:0;if(!n||t?.kind==="all"||e.objects.liquids!==ze)return Ks(e,t).map(i=>({...i,waterPbrUniform:r}));if(Object.values(e.objects).every(i=>i===ze)){let i=Ks(e,t);return i.length===1&&i[0].effect===ze?[{effect:wa,source:"scene",target:"output",loadOp:"clear",categoryMask:eo,flags:0,waterPbrUniform:1}]:[{effect:wa,source:"scene",target:"scratch",loadOp:"clear",categoryMask:eo,flags:0,waterPbrUniform:1},{...i[0],source:"scratch",target:"output",waterPbrUniform:1}]}let a={...e,objects:{...e.objects,liquids:wa}};return Ks(a,t).map(i=>({...i,waterPbrUniform:1}))}var Tc=`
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
`,wc=`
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
`,Id={name:wa,wgsl:`${Tc}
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
}`,glsl:`${wc}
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
}`};function Od(){return["BRDR_TL","BRDR_T","BRDR_TR","BRDR_L","BRDR_R","BRDR_BL","BRDR_B","BRDR_BR"]}function Dd(){return["FLOOR7_2","GRNROCK"]}function Fd(e){let n=Math.max(0,Math.min(8,Math.round(e)))+3;if(n>=11)return{screenblocks:11,x:0,y:0,w:320,h:200,bordered:!1,statusBar:!1};if(n===10)return{screenblocks:10,x:0,y:0,w:320,h:168,bordered:!1,statusBar:!0};let r=n*32,o=Math.floor(n*168/10)&-8,a=320-r>>1,i=168-o>>1;return{screenblocks:n,x:a,y:i,w:r,h:o,bordered:!0,statusBar:!0}}function Ud(e,t,n=!1){if(!e.bordered)return[];let r=[],o=n&&t.has("GRNROCK")?"GRNROCK":t.has("FLOOR7_2")?"FLOOR7_2":"GRNROCK";if(t.has(o))for(let a=0;a<168;a+=64)for(let i=0;i<320;i+=64)r.push({name:o,x:i,y:a});for(let a=0;a<e.w;a+=8)r.push({name:"BRDR_T",x:e.x+a,y:e.y-8}),r.push({name:"BRDR_B",x:e.x+a,y:e.y+e.h});for(let a=0;a<e.h;a+=8)r.push({name:"BRDR_L",x:e.x-8,y:e.y+a}),r.push({name:"BRDR_R",x:e.x+e.w,y:e.y+a});return r.push({name:"BRDR_TL",x:e.x-8,y:e.y-8}),r.push({name:"BRDR_TR",x:e.x+e.w,y:e.y-8}),r.push({name:"BRDR_BL",x:e.x-8,y:e.y+e.h}),r.push({name:"BRDR_BR",x:e.x+e.w,y:e.y+e.h}),r}function Gd(e,t=!0){switch((e%6+6)%6){case 0:return{kind:"page",name:"TITLEPIC",tics:170};case 1:return{kind:"demo",num:1};case 2:return{kind:"page",name:"CREDIT",tics:200};case 3:return{kind:"demo",num:2};case 4:return{kind:"page",name:t?"HELP2":"CREDIT",tics:200};default:return{kind:"demo",num:3}}}var fS=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","OSLeft","OSRight","CapsLock","NumLock","ScrollLock","ContextMenu"]);function js(e){return fS.has(e)}function Bd(e){if(e.code==="F12"||e.metaKey)return!0;let t=e.key??"";return!!(e.ctrlKey&&t.length===1||e.altKey&&(e.code==="Tab"||e.code==="F4"||e.code==="ArrowLeft"||e.code==="ArrowRight"))}var Hd=["#000000","#0000aa","#00aa00","#00aaaa","#aa0000","#aa00aa","#aa5500","#aaaaaa","#555555","#5555ff","#55ff55","#55ffff","#ff5555","#ff55ff","#ffff55","#ffffff"],mS=" \u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0 ";function dS(e){let t=[];for(let n=0;n<25;n++){let r=[];for(let o=0;o<80;o++){let a=(n*80+o)*2,i=a<e.length?e[a]:32,s=a+1<e.length?e[a+1]:7;r.push({ch:mS[i]??" ",fg:Hd[s&15],bg:Hd[s>>4&7],blink:(s&128)!==0})}t.push(r)}return t}function Wd(e,t){document.getElementById("endoom-overlay")?.remove();let r=document.createElement("div");r.id="endoom-overlay",r.style.cssText="position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;cursor:pointer;user-select:none;";let o=document.createElement("pre");o.style.cssText='margin:0;padding:8px 10px;background:#000;font:bold min(1.5vw,16px)/1.0 "Courier New",Courier,monospace;letter-spacing:0;border:1px solid #333;box-shadow:0 0 24px rgba(0,0,0,0.9);';let a=dS(e);for(let f=0;f<a.length;f++){let p=document.createElement("div"),m=a[f],b=0;for(;b<m.length;){let{fg:v,bg:h}=m[b],d=m[b].ch,S=b+1;for(;S<m.length&&m[S].fg===v&&m[S].bg===h;)d+=m[S].ch,S++;let x=document.createElement("span");x.style.color=v,x.style.backgroundColor=h,x.textContent=d,p.appendChild(x),b=S}o.appendChild(p)}let i=document.createElement("div");i.style.cssText="margin-top:14px;color:#aaa;font:13px/1.4 monospace;letter-spacing:0.04em;",i.textContent="Press any key or tap to return to DOOM",r.appendChild(o),r.appendChild(i),document.body.appendChild(r);let s=!1,l=()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove(),t())},c=f=>{f.code==="F12"||f.metaKey||f.ctrlKey&&f.key.length===1||f.code==="ShiftLeft"||f.code==="ShiftRight"||f.code==="ControlLeft"||f.code==="ControlRight"||f.code==="AltLeft"||f.code==="AltRight"||f.code==="MetaLeft"||f.code==="MetaRight"||(f.preventDefault(),f.stopImmediatePropagation(),l())},u=f=>{f.preventDefault(),f.stopPropagation(),l()};return r.addEventListener("pointerdown",u),r.addEventListener("mousedown",u),addEventListener("keydown",c,!0),()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove())}}function Vd(e){if(e.length<16||e[0]!==77||e[1]!==85||e[2]!==83)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint16(4,!0),r=t.getUint16(6,!0),o=t.getUint16(12,!0),a=[];for(let i=0;i<o;i++)a.push(t.getUint16(16+i*2,!0));return{score:e.subarray(r,r+n),instruments:a}}var Ea=65536,qs=200,Ma=1200,Mc=96/128,Ec=15/127,pS=8,Zd=.45,zd=.8,hS=new Set(["sfx_itemup","sfx_tink"]),SS={sfx_telept:32,sfx_pldeth:32,sfx_pdiehi:32,sfx_brsdth:32,sfx_cybdth:32,sfx_spidth:32,sfx_bspdth:32,sfx_vildth:32,sfx_kntdth:32,sfx_pedth:32,sfx_skedth:32,sfx_flame:32,sfx_flamst:32,sfx_barexp:60,sfx_tink:60,sfx_getpow:60,sfx_radio:60,sfx_pistol:64,sfx_shotgn:64,sfx_sgcock:64,sfx_dshtgn:64,sfx_dbopn:64,sfx_dbload:64,sfx_dbcls:64,sfx_chgun:64,sfx_plasma:64,sfx_bfg:64,sfx_rlaunc:64,sfx_punch:64,sfx_sawup:64,sfx_sawful:64,sfx_sawhit:64,sfx_rxplod:70,sfx_firsht:70,sfx_firxpl:70,sfx_sklatk:70,sfx_sgtatk:70,sfx_skepch:70,sfx_vilatk:70,sfx_claw:70,sfx_skeswg:70,sfx_hoof:70,sfx_metal:70,sfx_manatk:70,sfx_mandth:70,sfx_skeact:70,sfx_skesit:70,sfx_skeatk:70,sfx_sssit:70,sfx_ssdth:70,sfx_keenpn:70,sfx_keendt:70,sfx_bospit:70,sfx_boscub:70,sfx_bossit:70,sfx_bospn:70,sfx_bosdth:70,sfx_podth1:70,sfx_podth2:70,sfx_podth3:70,sfx_bgdth1:70,sfx_bgdth2:70,sfx_sgtdth:70,sfx_cacdth:70,sfx_skldth:70,sfx_swtchn:78,sfx_swtchx:78,sfx_slop:78,sfx_itemup:78,sfx_wpnup:78,sfx_noway:78,sfx_brssit:90,sfx_spisit:90,sfx_bspsit:90,sfx_kntsit:90,sfx_vilsit:90,sfx_mansit:90,sfx_pesit:90,sfx_cybsit:92,sfx_plpain:96,sfx_dmpain:96,sfx_popain:96,sfx_vipain:96,sfx_mnpain:96,sfx_pepain:96,sfx_oof:96,sfx_posit1:98,sfx_posit2:98,sfx_posit3:98,sfx_bgsit1:98,sfx_bgsit2:98,sfx_sgtsit:98,sfx_cacsit:98,sfx_pstart:100,sfx_pstop:100,sfx_doropn:100,sfx_dorcls:100,sfx_bdopn:100,sfx_bdcls:100,sfx_itmbk:100,sfx_bspwlk:100,sfx_vilact:100,sfx_sawidl:118,sfx_stnmov:119,sfx_posact:120,sfx_bgact:120,sfx_dmact:120,sfx_bspact:120};function gS(e){return typeof e=="string"&&e.length>4&&e!=="sfx_None"&&e.startsWith("sfx_")}function bS(e){return e==="sfx_chgun"?"DSPISTOL":"DS"+e.slice(4).toUpperCase()}function xS(e){return SS[e]??64}function vS(e){return hS.has(e)}function _S(e){if(!e)return!1;let t=/^E\d+M(\d+)$/i.exec(e);if(t)return parseInt(t[1],10)===8;let n=/^MAP(\d+)$/i.exec(e);return n?parseInt(n[1],10)===8:!1}function jd(e){return e("D_INTROA")?"D_INTROA":e("D_INTRO")?"D_INTRO":"D_DM2TTL"}function qd(e){return e("MAP01")&&e("D_DM2INT")?"D_DM2INT":"D_INTER"}function Xd(e){return e("MAP01")&&e("D_READ_M")?"D_READ_M":"D_VICTOR"}function $d(e){return"D_"+e}function yS(e){if(e.byteLength<8)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(t.getUint16(0,!0)!==3)return null;let n=t.getUint16(2,!0),r=n>=3e3&&n<=192e3?n:11025,o=t.getUint32(4,!0),a=8,i=Math.min(8+o,e.byteLength);i-a>32&&(a+=16,i-=16);let s=i-a;if(s<=0)return null;let l=new Float32Array(s);for(let c=0;c<s;c++)l[c]=(e[a+c]-128)/128;return{sampleRate:r,samples:l}}function Kd(e,t,n){if(!e||e.player)return{audible:!0,vol:1,pan:0};let r=e.x/Ea-t.x,o=e.y/Ea-t.y,a=Math.hypot(r,o),i;if(n)if(a<=qs)i=1;else if(a>=Ma)i=Ec;else{let c=(Ma-a)/(Ma-qs);i=Ec+(1-Ec)*c}else{if(a>Ma)return{audible:!1,vol:0,pan:0};i=a<=qs?1:(Ma-a)/(Ma-qs)}if(r===0&&o===0)return{audible:!0,vol:i,pan:0};let s=Math.atan2(o,r)-t.angle/4294967296*Math.PI*2,l=Math.max(-Mc,Math.min(Mc,-Math.sin(s)*Mc));return{audible:!0,vol:i,pan:l}}var Lc=class{channels=[];seqCounter=0;lx=0;ly=0;lang=0;listenerObj=null;bossMap=!1;get activeCount(){return this.channels.length}getActiveChannels(){return this.channels}isBossMapActive(){return this.bossMap}setListener(t,n,r){this.listenerObj=null,this.lx=t/Ea,this.ly=n/Ea,this.lang=r}currentListener(){return this.listenerObj&&(this.lx=this.listenerObj.x/Ea,this.ly=this.listenerObj.y/Ea,this.lang=this.listenerObj.angle),{x:this.lx,y:this.ly,angle:this.lang}}start(t){this.stopAll(),this.bossMap=_S(t)}stopAll(){let t=this.channels;this.channels=[];for(let n of t)n.handle.stop()}stopSound(t){for(let n=this.channels.length-1;n>=0;n--)if(this.channels[n].origin===t){let[r]=this.channels.splice(n,1);r.handle.stop()}}effectivePriority(t,n){return xS(t)+Math.round((1-Math.max(0,Math.min(1,n)))*64)}startSound(t,n,r,o){if(!gS(n))return!1;let a=Kd(t,this.currentListener(),this.bossMap);if(!a.audible||!r(n))return!1;if(vS(n)){for(let f=this.channels.length-1;f>=0;f--)if(this.channels[f].sfx===n){let[p]=this.channels.splice(f,1);p.handle.stop()}}t!==null&&this.stopSound(t);let i=this.effectivePriority(n,a.vol);if(this.channels.length>=pS){let f=-1;for(let m=0;m<this.channels.length;m++){let b=this.channels[m];(f<0||b.effPriority>this.channels[f].effPriority||b.effPriority===this.channels[f].effPriority&&b.seq<this.channels[f].seq)&&(f=m)}if(f<0||this.channels[f].effPriority<i)return!1;let[p]=this.channels.splice(f,1);p.handle.stop()}let s=++this.seqCounter,l=null,c=()=>{if(!l)return;let f=this.channels.indexOf(l);f>=0&&this.channels.splice(f,1)},u=o(n,a.vol,a.pan,c);return u?(l={origin:t,sfx:n,vol:a.vol,pan:a.pan,effPriority:i,seq:s,handle:u},this.channels.push(l),!0):!1}updateSounds(t){t&&(this.listenerObj=t);let n=this.currentListener();for(let r=this.channels.length-1;r>=0;r--){let o=this.channels[r];if(!o.origin||o.origin.player)continue;let a=Kd(o.origin,n,this.bossMap);if(!a.audible){this.channels.splice(r,1),o.handle.stop();continue}o.vol=a.vol,o.pan=a.pan,o.effPriority=this.effectivePriority(o.sfx,a.vol),o.handle.setGain(a.vol),o.handle.setPan(a.pan)}}},Yd=e=>Math.max(0,Math.min(1,e));function Qd(e){let t=new AudioContext,n=t.createGain();n.gain.value=Zd,n.connect(t.destination);let r=new Lc,o=new Map,a=null,i="",s=!0,l=!1,c=null;if(e.checkNumForName("GENMIDI")>=0){let T=c=t.createGain();T.gain.value=zd,T.connect(t.destination);let P=e.lump("GENMIDI").slice(),O=import.meta.url.replace(/[^/]*$/,"music-worklet.js");t.audioWorklet.addModule(O).then(()=>{let F=new AudioWorkletNode(t,"music-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{genmidi:P}});F.connect(T),a=F.port,v()}).catch(F=>console.error("music worklet failed to load",F))}let u=!1,f=typeof document<"u"?document.hidden:!1,p="",m=!0,b=!1;function v(){if(!a||!u||!p||b||e.checkNumForName(p)<0)return;let T=Vd(e.lump(p));if(!T)return;let P=T.score.slice();a.postMessage({type:"play",score:P.buffer,loop:m},[P.buffer]),l&&a.postMessage({type:"pause"}),i=p,s=m,b=!0}function h(T,P){T===i&&P===s&&P&&b||(p=T,m=P,b=!1,u&&v())}function d(){p="",i="",b=!1,a?.postMessage({type:"stop"})}function S(){l=!0,a?.postMessage({type:"pause"})}function x(){l=!1,a?.postMessage({type:"resume"}),u&&!f&&t.state==="suspended"&&t.resume().then(()=>{f||v()}).catch(()=>{})}function g(){u=!0,!f&&t.state==="suspended"&&t.resume().then(()=>{f||v()}).catch(()=>{}),v()}typeof document<"u"&&document.addEventListener("visibilitychange",()=>{f=document.hidden,f?t.state==="running"&&t.suspend().catch(()=>{}):u&&t.state==="suspended"&&t.resume().then(()=>{f||v()}).catch(()=>{})});function A(T){let P=o.get(T);if(P!==void 0)return P;let O=null,F=bS(T);if(e.checkNumForName(F)>=0){let q=yS(e.lump(F));q&&(O=t.createBuffer(1,q.samples.length,q.sampleRate),O.getChannelData(0).set(q.samples))}return o.set(T,O),O}function D(T,P){!u||f||r.startSound(T,P,O=>A(O)!==null,(O,F,q,ee)=>{let fe=A(O);if(!fe)return null;let ne=t.createBufferSource();ne.buffer=fe;let V=t.createGain();V.gain.value=F;let C=t.createStereoPanner();C.pan.value=q,ne.connect(V).connect(C).connect(n);let R=!1,M=()=>{if(!R){R=!0;try{ne.disconnect()}catch{}try{V.disconnect()}catch{}try{C.disconnect()}catch{}}};return ne.onended=()=>{M(),ee()},ne.start(),{setGain(X){R||(V.gain.value=X)},setPan(X){R||(C.pan.value=X)},stop(){if(!R){ne.onended=null;try{ne.stop()}catch{}M()}}}})}return o1({startSound:D,stopSound:T=>r.stopSound(T),updateSounds:T=>r.updateSounds(T),start:T=>r.start(T),pauseSound:S,resumeSound:x,changeMusic:h,stopMusic:d}),{setListener(T,P,O){r.setListener(T,P,O)},updateSounds(T){r.updateSounds(T)},stopAllSfx(){r.stopAll()},pause:S,resume:x,unlock:g,changeMusic:h,stopMusic:d,setSfxVolume(T){n.gain.value=Yd(T)*Zd},setMusicVolume(T){c&&(c.gain.value=Yd(T)*zd)},getActiveSfxCount(){return r.activeCount},getCurrentMusic(){return i||p}}}var Xs="STBAR_SIDE";var PS="ZWRkZGNjYWNjYmNiYmNkZGRkZGRlZGRkZGFjZGVkZGNhZWViX2BgYWFiYmJiYmJjYmNkYmFhYWFhYV9gYWFjYGFiYmNjZGRjY2NjZGRjY2JiX2JjYmFhYWJkYWBgYWBfYWFiYWJiYmBhYGFhYWFgX2BhYmNgYmJiYmNkY2RkZGRqamppZ2VmZmZmaGhoaWlqagNpampragNnZ2ZnaGhpamhnaGVgYWJiY2dqZ2dnZ2dnZmZlZWVlYWFiYmBkZWVlZWdnaGlpaQNoaAMDaWloZmZlZGRmZWdoZmVkYmJjYmNkZWVmZmZkZGRkYmJhY2JjYWVlZWVmZ2doaWlqagNpampqamppaGdiY2hqaGdnampqagNpampra2poZmUDamppaGZnaGVkY2BkZmhoZ2dnZ2doaGhnZWFiY2RkYWRkYGZnA2dnA2ppAwNnaGhoaGhnZmVkYmRkZWZmZWNiYmJkY2VjY2VmZWRkY2NiY2JjZGRhZGNgZ2hoZ2doampqamkDbWtpZQNpaGZmZmcDaWdoaAMDA2ttamVoawNnZ2poamoDZ2hoZGVlaGVlZmZnZ2cDZ2VkZGVlY2RjYWJiZmdmZGVnaGdoaGhoaGhoAwNoZmZmZWVjY2VlZmZlZGNiYmRlZWVkZGVlZWRkY2RjY2NkZGNmZmZkZmcDZ2doaGgDAwNqA2hjZ2doZ2dnZmdnZ2tqamoDaWoDZGYDamloZWppA2oDaWVgXl5kZGcDZ2dnZwNnZmZnZ2ZkZGJgZGJiY2RoZ2RnZwNqagNoaGhoaGhnZmZlZWVlZGVmZmZlZGFjY2JlZGVmZmVlYmRjY2NkZGRkY2JkZGhmZWdnA2tqamppA2tqampoZ2VmZ2hoAwNnamkDagNqa2pramhmZmcDampqamRlZmFjZGJlZGJnZ2dnZ2dlZGhnZmNgYGBjY2RlZ2dnZ2hnA2poA2hoaGgDaGhnZWVlZWZmZWZmZGRkYWFjZWVlZWZmZGRkZGRkYmRkZGRjZGVnZmdnaGdoagMDamlobWtqaWkDaGhnZWhoZ2ZrampqamttampqagMDaGRragNqZWVjYGBgYGJiYmdnZ2doZwNqZ2dlYmBhY2dlZGVnZ2dnZ2YDa2loZmcDaGdoA2dnZmZjZmVnZmVkZGNkZGVlZWVlZmZmZWRlZWVlZWVkZWRlZGdmZmdnZmhqampqamprbG1qa2sDZWVnZ2dmZmtqamplZ2tta2xtamZlZwNnZ2pmZ2ZjYmJgYmJiZ2dmZQNnaGhqZ2VkYmJiZGRmZmZmZ2dnZgNqaQNoaGNoamlnaGdlZmVlZWVlZWRlZGVjZWVlZmZmZWZjZWNjYmRjY2NlZGZmZmZmZ2dmA2tqampnYwNqamlpaWpoZ2VnZ2dmA2lrA2pqA2tqamtraQNnZ2hpawNoZWBjZGBgYmRnZmVkZ2hoaANnZmJiYWBjZGZmZ2RlZmZmaANqaGZnaGdnaGhnaGdlZmRkZWZmZGVjY2NlZWVmZmVmZmZmY2JjY2JjZGNkZGZnZWZnZ2ZnA2traANqZ2gDaWZlamhoZmhlZWcDaWpoZ2dnA2poZWtpaGZqaQNraGhjX19fZGRlZmdjY2ZnZ2gDZmZlYWRjYmJjZmZmZmdmZGVoA2lnZWZmZmhnaGZoZ2ZmZWZlZmZlY2NlZGRlZWZmZmdnZWVlZGRkY2JjY2NlZmZmZ2ZlZmgDamoDaGZqaWhoZGJkbGpmZ2VlZWdoAwNlZ2oDaGdkZGptA2ZmZ2htbGViYmJjaANqZ2VjY2dnaANqaGZkYmFgX15kZGZkZWZlZGZnaGZlZmRmaGdmZWVlZmVlZWdnZ2VlZGRjYmBiZWVlZWRnZWVjZGRjYmNiYmVlZmVlZmVkZmcDAwNnZGtqA2hoZ2dmZ2hoaGhnA2lrZmYDa2hoaANoZmZqam1ubW1qZWVmZWNjZmhnZmZmZ2hqa2RmZ2RjZWhiYmRkZ2dmZmZmZ2hqaWZlZWZoZ2dnZmVkZmVlZWYDaGVkY2RkY2RlZmZmZmZmZWRjYmJjY2NjZGVnZmZmZmZnaGtrZmZmZ2gDaGdmZWRmZ2hoaGcDA2dmZmZnaANoZ2dlZmdrbG5tbWxmYmNjYmFiZWdnZ2dnZ2lramoDZWRkZGRjY2NkZ2ZmZmZoA2hmaGZlZ2dnZmdmZWVmZmhnZ2hnZWVlZGVlY2RkZmZmZmVkYmNkZGRjY2JiY2VnZ2ZmZmdoA2ZnZmZpamoDaGZpA2dnZ2doA2hnaANoaWlqagNoaGloaGpobG1ta2VkZWJlYmNkY2VmZ2hpamkDZ2dnZGJiZGRmZmZmZmZnaGhoZ2doZ2dnZ2hoaGhmaGdnZ2gDAwNmZGRlY2NkZWZmZWRkY2VkYmNiYmJjYmVnZ2dnZmZoaGhmaGkDaWkDA2gDA2dnAwNoZ2dmZ2hpaWhpaWkDA2lqA2psa2hoamttA2VmZGVlZWZnZmVlZmdpaWpqaGZlZWRmZmVkZmZmZmdmZmZoaQNoZmZnA2hnaGZnA2gDA2lqaWRkZGRlZWVlZWRmZWZmZWRkZWJjZWVlY2VnZmZnZmZmaGcDamgDaGlpampqaGdnZWcDaGZoaGhqaQNpaWttbGtqaWxrAwNoaGdmZWZmZGJkZ2ZnZ2doZ2hqaGpoZWRkZWVlZmZmZmVnaGdnZ2hqa2hpaGhoamoDZ2dnaWtpaWhnZ2RkZWZmZmZnaGhnZGZkZGRjY2RkY2NlZmdlZWdoZ2ZnaGhpaWhpampqaGhoZmdnZmhoZ2hoAwNpA2xrbWxsamlpa2lmaANnZ2VlZmVkZGVnZmdnZmgDaANoaWhmZWVlZWVlZmVnZ2dnZ2hoA2tpagNnaWhoA2tnZmZoamkDaGdnZWVlZmZnZ2ZnaGVlaGRkZGVlZmViY2ZmZmZnZ2hpAwNqamkDaWhqa2tpA2ZlZWhnaGdnaGdoaGkDaGlnA2oDZwNpaWhoaGZnZmVkZGVjZ2dnZ2dmZmZoaAMDZmZlZWVlZWZlZmVmZmZmZ2dnZ2hoaWhoaGhqA2hmaGhoaGhnZ2dlZmdnZ2dnZ2hnZ2VlZmVkY2NkZWViZWJiZ2hnZ2hpamxqA2tqa2oDaGppaGZlZWdnZ2cDaWhnaGhoaWhoZ2dnaQNoaGZoZmVmZ2ZkY2VlZmRmZmVmZ2lmZ2ZmZmZmZmZlZWdoZWRlZmZnaANpZmdnaAMDaGdoZ2gDaGhnZ2dmZ2VmZmdnaGhmaGZmZWVmZWNjZWVlY2JkZWVlaGhnZ2hoamoDA2kDbGpoZ2dnaGdmZ2ZnZmgDaGcDaGkDaWkDaGgDaGhoaANlaGZlZmVlZGZlZ2ZlZWZmaGdoZ2dmZmVlZmdmZmZlZWVlZWZnA2hoaANoA2lpaWhoA2hoaGhmZ2dmZ2dnZwNoZ2doaGZjZmVkZWVkYmRkZ2RlZmdlZmhnaWsDAwMDAwNqampoaGdlZWVnZmVoA2hoZ2doA2ppAwNnZ2gDaGhmaANoZWVlY2RlZmZkZWRlZWZoaGhmZ2dmZmZmZmZmZmZlZmVlaAMDZ2hnZ2gDaQNpZ2dnaAMDA2dmZmVmZ2cDA2hoZ2dmaGZmZGRjY2NlZGNjY2VlZ2VlZWdnZ2VnamgDa2ppaWhoZ2VmZ2hnZ2doZ2dnZ2dnA2hnZmdmZmhoZmdoZ2dlZWVlZWVmZGZlZmZmZmhoaWZnZ2ZmZmZmZWVmZmdmZmZnaGhmaGdnZ2hoaGZnZmdmaGdmZ2dnZmZlZmdoaGhnZ2ZnZWVlZGJiY2NlZWNmZmZmZmdnaGgDAwNoaGlqampqagNnZmdnZ2ZmZ2kDamhnZ2dnaGdmZmdnZ2hnZmZnZ2VlZmVkZWZmZWVlZmZmZ2dnZmZnZmZlZWZlZmdnZ2dmZmdpA2lpZ2ZnZ2hoZmZmZ2dnaGdmZ2ZmZmVmZmdoaGZmZWZlZWRiY2NiYmNkZmZmZWZmZmZnaWpsa2lpamtoA2lqaQNoZmNoaANnaANpaGdoaGoDA2loZ2hnZmhmZ2ZmZmVmZWZlZWRlZWVlZWVlaGdmZmVmZWVmZWVmZ2ZlaGhnZmhoamloZ2gDaQNqaGdmA2ZmaGdmZ2dmZmdnaGdnZ2ZnZ2ZlY2VjY2JiY2RnZGZnZ2dnZ2Vpa2ppAwNpaGpqaWVmagNnZmhnZmdoaANoZmhoaWgDagNoaGdnZ2hoZmZlZWVlZWZmZWRmZWVmZmZoaGhmZmZlZWZmZ2dnZmdnZ2ZmaGdoaGhmaAMDA2kDZ2ZoZ2dnaGdnZmZnZ2ZnZ2dnZ2ZnZmZlY2RjY2NjY2JnZ2dmZmZmZmgDagNnaGhqZmhpZWdqaGdjA2cDZ2doaGgDA2hoagNpaGdnZ2dmaGdmZmVjY2VlZGZoZmVkZGVmZ2dlZmdmZmZlZWZmZmZmZGdnZ2ZnaGhoaANoaAMDaGhnaGdoZmdoZmRmZWhnaGdnZ2dnZmdmY2NlZWVkY2JkZWVmZmVnZ2dlZmZraGRkZ2toaGhoZ2RqA2dmZ2doaGdoA2lqZ2oDaWdnA2loZmZnZ2ZmZWRlZmZjZmZkZWZmZmZoZmZmZmZmZWZmZ2dnZmZnZmZmZ2hnZ2hpaWloAwNoZmdpaWdmZmdoZ2ZmZmdnaGdoaGdnZ2VmZGZmZWNjYmJiZWZnZ2ZmZmRlZmtpZmVnaGhoaGdnZmVlZWhoaGdoaGdoAwMDA2lmA2hoaGZmaGdmZmZlZWVlZGZoZmZlZmZmZmZmZWZlZmVkZWVmZ2VmZmVlZmZoZmhnZmkDAwMDZ2doZmloZmcDZ2doZ2ZnaGhoA2hnaANnZ2dkY2VmaGdlZmdlZmZmZWZnaGlqA2dkZGZoA2poaGhmZ2dmA2gDaGdnaGkDAwNoaGhoA2gDaGdoZmZmZWZnZ2ZmZmdmZ2ZnZ2dnZmYDZmZmZWVmZmdnZmVmZmdnZ2hoaGhoAwMDaGdnZ2lnaWhoZ2hoZ2doZ2hoZ2hnaANoZ2dmZWVkZmZlZGVmZmNlZ2dnZWVoA2lmZmhoZ2lqaANqA2dnZ2hpaANnZmdpaWloA2hnaGgDaANoZ2ZmZ2ZmZmZlZWRmZWhmZWdmaGdnZmhnZmVlZWZmZmZlZmZnZmdnZmdmaWdpaQNoZ2hnaWdoA2doaGhoaGhnZWdoZ2dnZ2dnZmZlZGVlZGRlZWVlZmVkaGRlZmVlZmgDA2kDaWtpaGtqA2cDa2poZ2dnZ2hoaGlqA2doZ2hoA2gDaGlnZWZnZWVmZWZlZmdmZ2hnZ2hmZmZmZmVlZWZlZWVoZ2doZ2hnZ2hoaQMDaWlnZ2cDZ2hnaGhoZ2hnZ2dnZ2dnZ2hoaGZmZGRlZWVlZWRlZGVkZWVmZmZmaGhoaWpsamptbW9vb25tam0FBm5tb21tbm1vbW5sa2xsbm5tbWxsb21tbWtrbG1ub29ta29vbW5ua2psbGlra2tqa2tsa2lubm1ubmxqbW1ta2xsbWxtbW5sbm1vb21tbGtqamptbW1rbWxqa21ra2xrA2ltbWwDamtrbGpqbG1rbW1sbm9tbA==";function AS(){let e=atob(PS),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function Jd(){let e=AS(),t=new Uint8Array(4096*2);for(let n=0;n<e.length;n++)t[n*2+0]=e[n],t[n*2+1]=255;return{width:128,height:32,data:t,leftOffset:0,topOffset:0}}function i4(){let e=[];for(let t=33;t<=95;t++)e.push(`STCFN${String(t).padStart(3,"0")}`);return e}function Ln(e,t,n,r){let o=[],a=n;for(let i of t.toUpperCase()){let s=i.charCodeAt(0);if(s===32){a+=4;continue}if(s<33||s>95){a+=4;continue}let l=`STCFN${String(s).padStart(3,"0")}`,c=e.get(l);c?(o.push({name:l,x:a,y:r}),a+=c.width):a+=4}return o}function Qs(e,t){let n=0;for(let r of t.toUpperCase()){let o=r.charCodeAt(0);if(o===32||o<33||o>95){n+=4;continue}let a=e?.get(`STCFN${String(o).padStart(3,"0")}`);n+=a?a.width:8}return n}function Ic(){let e=new Set,t=n=>{let r=n;for(let o=0;o<64;o++){if(r===0)return;let a=wt[r];e.add(`${ir[a.sprite]}${String.fromCharCode(65+a.frame)}0`),r=a.nextState}};for(let n of gt)t(n.upState),t(n.downState),t(n.readyState),t(n.atkState),t(n.flashState),n.flashState&&wt[n.flashState+1]?.sprite===wt[n.flashState].sprite&&t(n.flashState+1);return[...e]}function s4(e){if(e===0)return null;let t=wt[e];return`${ir[t.sprite]}${String.fromCharCode(65+t.frame)}0`}var Pi=35,$s=5,Js=3,l4=2,MS=3,c4=Js+l4+MS,kc=Js,Nc=kc+l4,u4=Nc+1,Cc=u4+1,Rc=$s*c4,t4=Rc+1,ES=2*Pi,LS=Math.floor(Pi/2),n4=1*Pi,r4=1*Pi,CS=2*Pi,o4=20,kS=(()=>{let e=[];for(let t=0;t<$s;t++){for(let n=0;n<Js;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e.push("STFGOD0","STFDEAD0"),e})();function f4(){let e=["STBAR","STARMS","STTPRCNT","STTMINUS","STFB0","STFDEAD0","STFGOD0"];for(let t=0;t<10;t++)e.push(`STTNUM${t}`,`STYSNUM${t}`);for(let t=2;t<=7;t++)e.push(`STGNUM${t}`);for(let t=0;t<6;t++)e.push(`STKEYS${t}`);for(let t=0;t<5;t++){for(let n=0;n<3;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e}var a4=168;function m4(e){let t=Math.max(0,Math.min(Math.trunc(e),100));return Math.min($s-1,Math.floor((100-t)*$s/101))}function to(e){return m4(e)*c4}function yi(e,t,n,r,o,a){let i=Math.trunc(t),s=i<0,l=Math.abs(i),c=n;do e.push({name:`${o}${l%10}`,x:c-a,y:r,sid:6}),c-=a,l=Math.floor(l/10);while(l>0);s&&o==="STTNUM"&&e.push({name:"STTMINUS",x:c-8,y:r,sid:6})}function NS(e){return e.health<=0?"STFDEAD0":e.cheatGod||e.powers[0]>0?"STFGOD0":`STFST${m4(e.health)}1`}function d4(e={}){let t=e.random??W1,n=1,r=0,o=0,a=-1,i=100,s=Array.from({length:9},(p,m)=>m===0||m===1);function l(p){r=0,o=0,a=-1,p?(i=p.health,s=p.weaponOwned.map(Boolean),p.health<=0?n=t4:p.cheatGod||p.powers[0]>0?n=Rc:n=to(p.health)+1):(i=100,s=Array.from({length:9},(m,b)=>b===0||b===1),n=1)}function c(p){let m=t();if(o<10&&p.health<=0&&(o=9,n=t4,r=1),o<9&&p.bonusCount>0){let b=!1;for(let v=0;v<p.weaponOwned.length;v++){let h=!!p.weaponOwned[v];!!s[v]!==h&&(b=!0,s[v]=h)}b&&(o=8,r=ES,n=to(p.health)+u4)}if(o<8&&p.damageCount>0&&p.attacker&&p.mo&&p.attacker!==p.mo)if(i-p.health>o4)o=8,r=r4,n=to(p.health)+Nc;else{o=7;let b=Yt(p.mo.x,p.mo.y,p.attacker.x,p.attacker.y),v=p.mo.angle>>>0,h=b-v>>>0,d=h>gn?-h>>>0:h;r=n4,n=to(p.health),d<fo?n+=Cc:h>gn?n+=kc:n+=kc+1}o<7&&p.damageCount>0&&(i-p.health>o4?(o=7,r=r4,n=to(p.health)+Nc):(o=6,r=n4,n=to(p.health)+Cc)),o<6&&(p.attackDown?a===-1?a=CS:--a===0&&(o=5,n=to(p.health)+Cc,r=1,a=1):a=-1),o<5&&(p.cheatGod||p.powers[0]>0)&&(o=4,n=Rc,r=1),r===0&&(n=to(p.health)+(m>>>0)%Js,r=LS,o=0),r--,i=p.health}function u(){return kS[n]??"STFST01"}function f(p,m=1){return RS(p,u(),m)}return{reset:l,tick:c,faceLump:u,build:f}}function RS(e,t,n=1){let r=typeof t=="string"?t:void 0,o=typeof t=="number"?t:n,a=[];for(let f of t1(o,!0,128,32))a.push({name:Xs,x:f.x,y:f.y});a.push({name:"STBAR",x:0,y:a4}),a.push({name:"STARMS",x:104,y:a4});let i=IS(e);i>=0&&yi(a,Math.max(0,Math.trunc(e.ammo[i])),44,171,"STTNUM",14),yi(a,Math.max(0,Math.trunc(e.health)),90,171,"STTNUM",14),a.push({name:"STTPRCNT",x:90,y:171}),yi(a,Math.max(0,Math.trunc(e.armorPoints)),221,171,"STTNUM",14),a.push({name:"STTPRCNT",x:221,y:171});let s=[111,123,135,111,123,135],l=[172,172,172,182,182,182];for(let f=0;f<6;f++){let p=e.weaponOwned[f+1]?"STYSNUM":"STGNUM";a.push({name:`${p}${f+2}`,x:s[f],y:l[f]})}a.push({name:r??NS(e),x:143,y:168});let c=[173,179,191,185];for(let f=0;f<4;f++)yi(a,Math.max(0,Math.trunc(e.ammo[f])),288,c[f],"STYSNUM",4),yi(a,Math.max(0,Math.trunc(e.maxAmmo[f])),314,c[f],"STYSNUM",4);let u=[171,181,191];for(let f=0;f<3;f++)e.cards[f+3]?a.push({name:`STKEYS${f+3}`,x:239,y:u[f]}):e.cards[f]&&a.push({name:`STKEYS${f}`,x:239,y:u[f]});return a}function IS(e){let t=gt[e.readyWeapon].ammo;return t===Mt.am_noammo?-1:t}var p4=["Gamma correction OFF","Gamma correction level 1","Gamma correction level 2","Gamma correction level 3","Gamma correction level 4"],OS=[new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255]),new Uint8Array([2,4,5,7,8,10,11,12,14,15,16,18,19,20,21,23,24,25,26,27,29,30,31,32,33,34,36,37,38,39,40,41,42,44,45,46,47,48,49,50,51,52,54,55,56,57,58,59,60,61,62,63,64,65,66,67,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,163,164,165,166,167,168,169,170,171,172,173,174,175,175,176,177,178,179,180,181,182,183,184,185,186,186,187,188,189,190,191,192,193,194,195,196,196,197,198,199,200,201,202,203,204,205,205,206,207,208,209,210,211,212,213,214,214,215,216,217,218,219,220,221,222,222,223,224,225,226,227,228,229,230,230,231,232,233,234,235,236,237,237,238,239,240,241,242,243,244,245,245,246,247,248,249,250,251,252,252,253,254,255]),new Uint8Array([4,7,9,11,13,15,17,19,21,22,24,26,27,29,30,32,33,35,36,38,39,40,42,43,45,46,47,48,50,51,52,54,55,56,57,59,60,61,62,63,65,66,67,68,69,70,72,73,74,75,76,77,78,79,80,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,133,134,135,136,137,138,139,140,141,142,143,144,144,145,146,147,148,149,150,151,152,153,153,154,155,156,157,158,159,160,160,161,162,163,164,165,166,166,167,168,169,170,171,172,172,173,174,175,176,177,178,178,179,180,181,182,183,183,184,185,186,187,188,188,189,190,191,192,193,193,194,195,196,197,197,198,199,200,201,201,202,203,204,205,206,206,207,208,209,210,210,211,212,213,213,214,215,216,217,217,218,219,220,221,221,222,223,224,224,225,226,227,228,228,229,230,231,231,232,233,234,235,235,236,237,238,238,239,240,241,241,242,243,244,244,245,246,247,247,248,249,250,251,251,252,253,254,254,255]),new Uint8Array([8,12,16,19,22,24,27,29,31,34,36,38,40,41,43,45,47,49,50,52,53,55,57,58,60,61,63,64,65,67,68,70,71,72,74,75,76,77,79,80,81,82,84,85,86,87,88,90,91,92,93,94,95,96,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,160,160,161,162,163,164,165,165,166,167,168,169,169,170,171,172,173,173,174,175,176,176,177,178,179,180,180,181,182,183,183,184,185,186,186,187,188,189,189,190,191,192,192,193,194,195,195,196,197,197,198,199,200,200,201,202,202,203,204,205,205,206,207,207,208,209,210,210,211,212,212,213,214,214,215,216,216,217,218,219,219,220,221,221,222,223,223,224,225,225,226,227,227,228,229,229,230,231,231,232,233,233,234,235,235,236,237,237,238,238,239,240,240,241,242,242,243,244,244,245,246,246,247,247,248,249,249,250,251,251,252,253,253,254,254,255]),new Uint8Array([16,23,28,32,36,39,42,45,48,50,53,55,57,60,62,64,66,68,69,71,73,75,76,78,80,81,83,84,86,87,89,90,92,93,94,96,97,98,100,101,102,103,105,106,107,108,109,110,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,159,160,161,162,163,163,164,165,166,166,167,168,169,169,170,171,172,172,173,174,175,175,176,177,177,178,179,180,180,181,182,182,183,184,184,185,186,187,187,188,189,189,190,191,191,192,193,193,194,195,195,196,196,197,198,198,199,200,200,201,202,202,203,203,204,205,205,206,207,207,208,208,209,210,210,211,211,212,213,213,214,214,215,216,216,217,217,218,219,219,220,220,221,221,222,223,223,224,224,225,225,226,227,227,228,228,229,229,230,230,231,232,232,233,233,234,234,235,235,236,236,237,237,238,239,239,240,240,241,241,242,242,243,243,244,244,245,245,246,246,247,247,248,248,249,249,250,250,251,251,252,252,253,254,254,255,255])];function DS(e,t=0,n=14){let r=Math.min(n,Math.floor(e.length/768)),o=Math.max(0,Math.min(4,Math.round(t))),a=OS[o],i=new Uint8Array(r*256*4);for(let s=0;s<r*256;s++)i[s*4+0]=a[e[s*3+0]],i[s*4+1]=a[e[s*3+1]],i[s*4+2]=a[e[s*3+2]],i[s*4+3]=255;return i}function h4(e,t){let n=t.lump("PLAYPAL"),r=t.lump("COLORMAP");if(n.length<14*256*3)throw new Error(`PLAYPAL too small: ${n.length}`);if(r.length<34*256)throw new Error(`COLORMAP too small: ${r.length}`);let o=e.createTexture({label:"PLAYPAL",size:[256,14],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});function a(s){let l=DS(n,s,14);e.queue.writeTexture({texture:o},l,{bytesPerRow:256*4,rowsPerImage:14},[256,14])}a(0);let i=e.createTexture({label:"COLORMAP",size:[256,34],format:"r8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:i},r.subarray(0,34*256),{bytesPerRow:256,rowsPerImage:34},[256,34]),{paletteTex:o,colormapTex:i,setGamma:a}}var La="__HOLIDAY_BANNER__",el="Happy Holidays!";var FS=/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;function Co(e){if(typeof e!="string")return null;let t=e.replace(FS," ").replace(/\s+/g," ").trim();return t?t.length<=64?t:t.slice(0,64).trimEnd()||null:null}function g4(e){let t=new URLSearchParams(e),n=t.get("greeting")??t.get("holidayGreeting")??t.get("message");n===null&&t.forEach((o,a)=>{if(n!==null)return;let i=a.toLowerCase();(i==="greeting"||i==="holidaygreeting"||i==="message")&&(n=o)});let r=Co(n);return r?{greeting:r,explicit:!0}:{greeting:null,explicit:!1}}function b4(e,t){let n=Co(t);return!e&&!n?{visible:!1,text:el}:{visible:!0,text:n??el}}function US(e){let t=(Co(e)??el).toUpperCase();if(t.length<=17)return[t];let n=t.split(" ").filter(Boolean);if(n.length<=1){let a=Math.ceil(t.length/2);return[t.slice(0,a),t.slice(a)]}let r=1,o=1/0;for(let a=1;a<n.length;a++){let i=n.slice(0,a).join(" ").length,s=n.slice(a).join(" ").length,l=Math.abs(i-s);l<o&&(o=l,r=a)}return[n.slice(0,r).join(" "),n.slice(r).join(" ")]}function x4(){return{width:256,height:58,leftOffset:0,topOffset:0,data:new Uint8Array(256*58*2)}}function S4(e,t,n,r,o){e.save(),e.translate(t,n),e.scale(o*r,r);let a=(s,l,c)=>{e.save(),e.rotate(s),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(l*.28,-c*1.15,l*.52,-c*.55),e.quadraticCurveTo(l*.72,-c*.95,l,0),e.quadraticCurveTo(l*.72,c*.95,l*.52,c*.55),e.quadraticCurveTo(l*.28,c*1.15,0,0),e.closePath();let u=e.createLinearGradient(0,-c,l,c);u.addColorStop(0,"#125a24"),u.addColorStop(.5,"#1d8c37"),u.addColorStop(1,"#0b3d17"),e.fillStyle=u,e.fill(),e.lineWidth=2.6,e.strokeStyle="#051a0a",e.stroke(),e.beginPath(),e.moveTo(4,0),e.lineTo(l*.85,0),e.lineWidth=1.6,e.strokeStyle="#6fe07c",e.stroke(),e.restore()};a(-.52,40,14),a(.42,36,13),a(2.35,32,12);let i=[[-2,-2,7.2],[7,3,6.6],[-6,6,6.2]];for(let[s,l,c]of i){let u=e.createRadialGradient(s-c*.3,l-c*.3,c*.15,s,l,c);u.addColorStop(0,"#ff9a8a"),u.addColorStop(.35,"#e81818"),u.addColorStop(1,"#5e0404"),e.beginPath(),e.arc(s,l,c,0,Math.PI*2),e.fillStyle=u,e.fill(),e.lineWidth=2,e.strokeStyle="#1f0202",e.stroke()}e.restore()}function v4(e,t="upscaled"){let n=Co(e)??el,r=US(n),o=document.createElement("canvas");o.width=1024,o.height=232;let a=o.getContext("2d");a.clearRect(0,0,o.width,o.height);let s=o.width-56*2,l=r.length>1,u=l?82:124,f=P=>`900 ${P}px "Impact", "Arial Narrow", "Arial Black", "Helvetica Neue", sans-serif`;a.font=f(u);let p=1;for(let P of r)p=Math.max(p,a.measureText(P).width);p>s&&(u=Math.max(28,Math.floor(u*(s/p))));let m=Math.round(u*1.04),b=l?m*1.92:u*.96,v=Math.round((o.height-b)*.5+u*.78);a.save();let h=a.createRadialGradient(o.width*.5,o.height*.48,20,o.width*.5,o.height*.48,o.width*.48);h.addColorStop(0,"rgba(32, 6, 4, 0.48)"),h.addColorStop(.65,"rgba(18, 4, 2, 0.22)"),h.addColorStop(1,"rgba(0, 0, 0, 0.0)"),a.fillStyle=h,a.fillRect(0,0,o.width,o.height),a.restore();let d=(P,O)=>{a.save(),a.font=f(u),a.textAlign="center",a.textBaseline="alphabetic",a.lineJoin="miter",a.miterLimit=3;let F=[...P],q=F.map(Z=>a.measureText(Z).width),ee=Math.max(2,u*.035),fe=q.reduce((Z,oe)=>Z+oe,0)+Math.max(0,F.length-1)*ee,ne=fe>s?s/fe:1,V=-u*.78,C=u*.04,R=o.width*.5,M=(Z,oe,xe,N,re,me=!1)=>{let Oe=R-fe*ne*.5;for(let Fe=0;Fe<F.length;Fe++){let Ze=F[Fe],ye=q[Fe]*ne,k=Oe+ye*.5,W=F.length>1?Fe/(F.length-1)*2-1:0,$=1+W*W*(l?.08:.14),Se=W*W*(l?4:9);a.save(),a.translate(k+Z,O+oe+Se),a.scale(ne,$),me&&(a.beginPath(),a.rect(-ye*.8/ne,V-u*.1,ye*1.6/ne,u*.21),a.clip()),N&&re>0&&(a.strokeStyle=N,a.lineWidth=re/Math.max(.5,ne),a.strokeText(Ze,0,0)),xe&&(a.fillStyle=xe,a.fillText(Ze,0,0)),a.restore(),Oe+=ye+ee*ne}};M(9,13,"rgba(0, 0, 0, 0.85)","rgba(0, 0, 0, 0.85)",Math.max(10,u*.14));let X=l?7:10;for(let Z=X;Z>=1;Z--){let oe=Math.round(28+(X-Z)*7),xe=Math.round(oe*1.45),N=`rgb(${Math.min(130,xe)}, ${Math.round(oe*.68)}, ${Math.round(oe*.42)})`;M(Z*.55,Z*1.15,N,"#120604",Math.max(6,u*.085))}M(0,0,null,"#090a12",Math.max(8,u*.11));let be=a.createLinearGradient(0,V,0,C);be.addColorStop(0,"#c8e4ff"),be.addColorStop(.14,"#5a94d8"),be.addColorStop(.36,"#234c8c"),be.addColorStop(.47,"#111d34"),be.addColorStop(.53,"#ffe052"),be.addColorStop(.68,"#f06814"),be.addColorStop(.86,"#d41a14"),be.addColorStop(1,"#780808"),M(0,0,be,null,0);let pe=a.createLinearGradient(0,V,0,C);pe.addColorStop(0,"rgba(255, 255, 255, 0.78)"),pe.addColorStop(.42,"rgba(130, 195, 255, 0.42)"),pe.addColorStop(.54,"rgba(255, 232, 118, 0.62)"),pe.addColorStop(1,"rgba(255, 96, 48, 0.30)"),M(0,-1.5,null,pe,Math.max(2.4,u*.025));let Ie=a.createLinearGradient(0,V-u*.04,0,V+u*.14);return Ie.addColorStop(0,"rgba(255, 255, 255, 0.96)"),Ie.addColorStop(.55,"rgba(224, 244, 255, 0.78)"),Ie.addColorStop(1,"rgba(140, 195, 240, 0.00)"),M(0,-1.5,Ie,"rgba(255, 255, 255, 0.45)",Math.max(1.2,u*.012),!0),a.restore(),Math.min(s,fe*ne)},S=s;for(let P=0;P<r.length;P++){let O=d(r[P],v+P*m);P===0&&(S=O)}let x=Math.min(o.width*.5-56,S*.5+10),g=Math.max(38,v-u*.72);if(S4(a,o.width*.5-x,g,l?.95:1.15,1),S4(a,o.width*.5+x,g,l?.95:1.15,-1),t==="upscaled")return o;let A=document.createElement("canvas");A.width=256,A.height=58;let D=A.getContext("2d");D.imageSmoothingEnabled=!0,D.imageSmoothingQuality="high",D.drawImage(o,0,0,A.width,A.height);let E=D.getImageData(0,0,A.width,A.height),T=E.data;for(let P=0;P<T.length;P+=4)T[P+3]<108?(T[P]=0,T[P+1]=0,T[P+2]=0,T[P+3]=0):(T[P+0]=Math.min(255,Math.round(T[P+0]/8)*8),T[P+1]=Math.min(255,Math.round(T[P+1]/8)*8),T[P+2]=Math.min(255,Math.round(T[P+2]/8)*8),T[P+3]=255);return D.putImageData(E,0,0),A}var Ca=16,ZS=-32,_4=80,y4=54,P4=180,Oc="empty slot",tl=`you can't save if you aren't playing!

press a key.`,zS=`you haven't picked a quicksave slot yet!

press a key.`,KS=`could not save game!
storage unavailable.

press a key.`,YS=`could not load saved game!

press a key.`,jS=`are you sure? this skill level
isn't even remotely fair.

press y or n.`,Dc=[`please don't leave, there's more
demons to toast!`,`let's beat it -- this is turning
into a bloodbath!`,`i wouldn't leave if i were you.
dos is much worse.`,`you're trying to say you like dos
better than me, right?`,`don't leave yet -- there's a
demon around that corner!`,`ya know, next time you come in here
i'm gonna toast ya.`,"go ahead and leave. see if i care.",`are you sure you want to
quit this great game?`],Fc=["sfx_pldeth","sfx_dmpain","sfx_popain","sfx_slop","sfx_telept","sfx_posit1","sfx_posit3","sfx_sgtatk"],qS=`are you sure you want to end the game?

press y or n.`,XS=`this is the shareware version of doom.

you need to order the entire trilogy.

press a key.`,$S="(press y to quit)",QS=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock"]);function A4(){return["M_DOOM","M_NEWG","M_SKILL","M_EPISOD","M_EPI1","M_EPI2","M_EPI3","M_EPI4","M_NGAME","M_OPTION","M_LOADG","M_SAVEG","M_RDTHIS","M_QUITG","M_LGTTL","M_SGTTL","M_LSLEFT","M_LSCNTR","M_LSRGHT","M_ENDGAM","M_PAUSE","M_JKILL","M_ROUGH","M_HURT","M_ULTRA","M_NMARE","M_SKULL1","M_SKULL2","M_OPTTTL","M_MESSG","M_MSGON","M_MSGOFF","M_DETAIL","M_GDHIGH","M_GDLOW","M_SCRNSZ","M_MSENS","M_SVOL","M_SFXVOL","M_MUSVOL","M_THERML","M_THERMM","M_THERMR","M_THERMO","HELP1","HELP2","HELP"]}var Fn=(e,t,n)=>e<t?t:e>n?n:e;function JS(e,t){let n=0;for(let r of e.toUpperCase()){let o=r.charCodeAt(0);if(o<33||o>95){n+=4;continue}let a=t?.get(`STCFN${String(o).padStart(3,"0")}`);n+=a?a.width:7}return n}function e7(e,t){let n=e.split(`
`),r=(t?.get("STCFN033")?.height??7)+2,o=n.length*r,a=Math.floor(100-o/2),i=[];for(let s of n){if(s.length>0){let l=Math.floor(160-JS(s,t)/2);if(t)i.push(...Ln(t,s,l,a));else{let c=l;for(let u of s.toUpperCase()){let f=u.charCodeAt(0);if(f<33||f>95){c+=4;continue}i.push({name:`STCFN${String(f).padStart(3,"0")}`,x:c,y:a}),c+=7}}}a+=r}return i}var nl=class{constructor(t,n){this.hooks=t;let r=fs({...cr,...n});this.sfxVol=r.sfxVol,this.musVol=r.musVol,this.screenSize=r.screenSize,this.messagesOn=r.messagesOn,this.detail=r.detail,this.gamma=r.gamma;let o=n?.mouseSens;typeof o=="number"&&Number.isFinite(o)&&(this.mouseSens=sr(o));let a=c=>t.hasLump?t.hasLump(c):!0,i=a("HELP1")?"HELP1":a("HELP")?"HELP":"CREDIT",s=i==="HELP1"&&a("HELP2");this.readDef2={id:"read2",x:280,y:185,lastOn:0,readLump:"HELP2",items:[{lump:"",action:()=>this.finishReadThis()}]},this.readDef1={id:"read1",x:280,y:185,lastOn:0,readLump:i,items:[{lump:"",action:()=>{s?this.push(this.readDef2):this.finishReadThis()}}]},this.skillDef={id:"skill",titles:[{lump:"M_NEWG",x:96,y:14},{lump:"M_SKILL",x:54,y:38}],x:48,y:63,lastOn:2,items:[{lump:"M_JKILL",alphaKey:"i",action:()=>this.chooseSkill(0)},{lump:"M_ROUGH",alphaKey:"h",action:()=>this.chooseSkill(1)},{lump:"M_HURT",alphaKey:"h",action:()=>this.chooseSkill(2)},{lump:"M_ULTRA",alphaKey:"u",action:()=>this.chooseSkill(3)},{lump:"M_NMARE",alphaKey:"n",action:()=>this.chooseSkill(4)}]};let l=[{lump:"M_EPI1",alphaKey:"k",action:()=>this.chooseEpisode(1)},{lump:"M_EPI2",alphaKey:"t",action:()=>this.chooseEpisode(2)},{lump:"M_EPI3",alphaKey:"i",action:()=>this.chooseEpisode(3)}];t.hasLump?.("M_EPI4")&&t.hasEpisode?.(4)&&l.push({lump:"M_EPI4",alphaKey:"t",action:()=>this.chooseEpisode(4)}),this.episodeDef={id:"episode",titles:[{lump:"M_EPISOD",x:54,y:38}],x:48,y:63,lastOn:0,items:l},this.soundDef={id:"sound",titles:[{lump:"M_SVOL",x:60,y:38}],x:80,y:64,lastOn:0,items:[{lump:"M_SFXVOL",alphaKey:"s",slider:{value:()=>this.sfxVol,width:16,move:c=>this.setSfx(this.sfxVol+c),set:c=>this.setSfx(c)}},{lump:"M_MUSVOL",alphaKey:"m",slider:{value:()=>this.musVol,width:16,move:c=>this.setMus(this.musVol+c),set:c=>this.setMus(c)}}]},this.optionsDef={id:"options",titles:[{lump:"M_OPTTTL",x:108,y:15}],x:60,y:37,lastOn:0,items:[{lump:"M_ENDGAM",alphaKey:"e",action:()=>this.triggerEndGame(!0)},{lump:"M_MESSG",alphaKey:"m",indicator:()=>this.messagesOn?"M_MSGON":"M_MSGOFF",indicatorX:122,isToggle:!0,action:()=>this.toggleMessages(!0)},{lump:"M_DETAIL",alphaKey:"g",indicator:()=>this.detail?"M_GDLOW":"M_GDHIGH",indicatorX:178,isToggle:!0,action:()=>this.toggleDetail(!0)},{lump:"M_SCRNSZ",alphaKey:"s",slider:{value:()=>this.screenSize,width:9,move:c=>this.setScreen(this.screenSize+c),set:c=>this.setScreen(c)}},{lump:"M_MSENS",alphaKey:"m",slider:{value:()=>this.mouseSens,width:ql,move:c=>this.setSens(this.mouseSens+c),set:c=>this.setSens(c),valueText:()=>_1(this.mouseSens)}},{lump:"M_SVOL",alphaKey:"s",action:()=>this.push(this.soundDef)}]},this.loadDef={id:"load",titles:[{lump:"M_LGTTL",x:72,y:28}],x:_4,y:y4,lastOn:0,isSaveLoad:!0,items:Array.from({length:rr},(c,u)=>({action:()=>this.loadSelect(u)}))},this.saveDef={id:"save",titles:[{lump:"M_SGTTL",x:72,y:28}],x:_4,y:y4,lastOn:0,isSaveLoad:!0,items:Array.from({length:rr},(c,u)=>({action:()=>this.saveSelect(u)}))},this.mainDef={id:"main",titles:[{lump:"M_DOOM",x:94,y:2}],x:97,y:64,lastOn:0,items:[{lump:"M_NGAME",alphaKey:"n",action:()=>this.push(this.episodeDef)},{lump:"M_OPTION",alphaKey:"o",action:()=>this.push(this.optionsDef)},{lump:"M_LOADG",alphaKey:"l",action:()=>this.openLoadMenu()},{lump:"M_SAVEG",alphaKey:"s",action:()=>this.openSaveMenu()},{lump:"M_RDTHIS",alphaKey:"r",action:()=>this.push(this.readDef1)},{lump:"M_QUITG",alphaKey:"q",action:()=>this.triggerQuitGame(!0)}]},t.setSfxVolume?.(this.sfxVol/15),t.setMusicVolume?.(this.musVol/15),t.setMouseSens?.(this.mouseSens),t.setScreenSize?.(this.screenSize),t.setStatusBar?.(this.screenSize<8),t.setMessages?.(this.messagesOn),t.setDetail?.(this.detail),t.setGamma?.(this.gamma)}active=!1;stack=[];itemOn=0;skullTic=0;whichSkull=0;chosenEpisode=1;modal=null;sfxVol;musVol;screenSize;mouseSens=Zr;messagesOn;detail;gamma;saveStrings=Array.from({length:rr},()=>Oc);slotOccupied=Array.from({length:rr},()=>!1);saveStringEnter=!1;saveSlot=0;saveOldString="";quickSaveSlot=-1;mainDef;episodeDef;skillDef;optionsDef;soundDef;loadDef;saveDef;readDef1;readDef2;get modalActive(){return this.modal!==null}get modalMessage(){return this.modal?.text??null}get modalNeedsInput(){return this.modal?.needsInput??!1}get messageText(){return this.modal?.text??null}get currentMenuId(){return this.active&&this.stack.length>0?this.current.id:null}get isReadPage(){return this.active&&this.stack.length>0&&!!this.current.readLump}get selectedIndex(){return this.itemOn}get skullFrame(){return this.whichSkull}isTyping(){return this.saveStringEnter}get activeSaveSlot(){return this.saveSlot}get activeSaveString(){return this.saveStrings[this.saveSlot]??""}get activeSaveSlotOccupied(){return!!this.slotOccupied[this.saveSlot]}hasMessage(){return this.modal!==null}currentMessage(){return this.modal?.text??null}slotLabels(){return this.saveStrings}commitSaveString(t,n){if(!this.saveStringEnter)return!1;let r="";for(let a of t.toUpperCase()){let i=a.charCodeAt(0);(i===32||i>=33&&i<=95)&&r.length<Pa&&Qs(n,r+a)<=P4&&(r+=a)}this.saveStringEnter=!1;let o=r.trim();return o.length>0?(this.saveStrings[this.saveSlot]=o,this.doSave(this.saveSlot,o),!0):(this.saveStrings[this.saveSlot]=this.saveOldString,H(null,"sfx_swtchx"),!1)}cancelSaveString(){this.saveStringEnter&&(this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,H(null,"sfx_swtchx"))}get mouseSensitivity(){return this.mouseSens}syncMouseSens(t){this.mouseSens=sr(t)}getOptions(){return{sfxVol:this.sfxVol,musVol:this.musVol,screenSize:this.screenSize,messagesOn:this.messagesOn,detail:this.detail,gamma:this.gamma}}notifyOptions(){this.hooks.onOptionsChange?.(this.getOptions())}syncActive(t){t!==this.active&&this.hooks.onActiveChange?.(this.active)}setSfx(t){this.sfxVol=Fn(t,0,15),this.hooks.setSfxVolume?.(this.sfxVol/15),this.notifyOptions()}setMus(t){this.musVol=Fn(t,0,15),this.hooks.setMusicVolume?.(this.musVol/15),this.notifyOptions()}setSens(t){this.mouseSens=sr(t),this.hooks.setMouseSens?.(this.mouseSens)}setScreen(t){this.screenSize=Fn(t,0,8),this.hooks.setScreenSize?.(this.screenSize),this.hooks.setStatusBar?.(this.screenSize<8),this.notifyOptions()}adjustScreenSize(t){let n=this.screenSize;this.setScreen(this.screenSize+t),this.screenSize!==n&&H(null,"sfx_stnmov")}toggleMessages(t=!1){this.messagesOn=!this.messagesOn,this.hooks.setMessages?.(this.messagesOn),this.hooks.showMessage?.(this.messagesOn?"Messages ON":"Messages OFF",!0),H(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}toggleDetail(t=!1){this.detail^=1,this.hooks.setDetail?.(this.detail),this.hooks.showMessage?.(this.detail?"Low detail":"High detail",!0),H(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}cycleGamma(){return this.gamma=(this.gamma+1)%5,this.hooks.setGamma?.(this.gamma),this.hooks.showMessage?.(p4[this.gamma],!0),this.notifyOptions(),this.gamma}canSaveNow(){return this.hooks.canSave?this.hooks.canSave():!1}readSaveStrings(){let t=this.hooks.getSaveSlots?.()??[];for(let n=0;n<rr;n++){let r=t[n];r&&r.length>0?(this.saveStrings[n]=r,this.slotOccupied[n]=!0):(this.saveStrings[n]=Oc,this.slotOccupied[n]=!1)}}openLoadMenu(){this.readSaveStrings(),this.push(this.loadDef)}openSaveMenu(){if(!this.canSaveNow()){H(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}this.readSaveStrings(),this.push(this.saveDef)}openSaveMenuFromHotkey(){if(!this.canSaveNow()){H(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=Fn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.hooks.onOpen?.(),H(null,"sfx_swtchn"),this.syncActive(t)}openLoadMenuFromHotkey(){this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.loadDef],this.itemOn=Fn(this.loadDef.lastOn,0,this.loadDef.items.length-1),this.hooks.onOpen?.(),H(null,"sfx_swtchn"),this.syncActive(t)}quickSave(){if(!this.canSaveNow()){H(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}if(this.readSaveStrings(),this.quickSaveSlot<0){let n=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=Fn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.quickSaveSlot=-2,this.hooks.onOpen?.(),H(null,"sfx_swtchn"),this.syncActive(n);return}let t=this.saveStrings[this.quickSaveSlot];this.startModal(`quicksave over your game named

'${t}'?

press y or n.`,!0,this.active,()=>this.doSave(this.quickSaveSlot,t))}quickLoad(){if(this.readSaveStrings(),this.quickSaveSlot<0||!this.slotOccupied[this.quickSaveSlot]){H(null,"sfx_oof"),this.startModal(zS,!1,this.active);return}let t=this.quickSaveSlot,n=this.saveStrings[t];this.startModal(`do you want to quickload the game named

'${n}'?

press y or n.`,!0,this.active,()=>this.loadSelect(t))}saveSelect(t){if(!this.canSaveNow()){H(null,"sfx_oof"),this.startModal(tl,!1,this.active);return}this.saveStringEnter=!0,this.saveSlot=t,this.saveOldString=this.saveStrings[t],this.slotOccupied[t]||(this.saveStrings[t]=""),H(null,"sfx_pistol")}doSave(t,n){if(!(this.hooks.saveGame?this.hooks.saveGame(t,n):!1)){this.saveStrings[t]=this.saveOldString||Oc,H(null,"sfx_oof"),this.startModal(KS,!1,this.active);return}this.saveStrings[t]=n,this.slotOccupied[t]=!0,this.saveDef.lastOn=t,this.quickSaveSlot===-2&&(this.quickSaveSlot=t),H(null,"sfx_pistol"),this.close()}loadSelect(t){if(!this.slotOccupied[t]){H(null,"sfx_oof");return}if(!(this.hooks.loadGame?this.hooks.loadGame(t):!1)){this.readSaveStrings(),H(null,"sfx_oof"),this.startModal(YS,!1,this.active);return}this.loadDef.lastOn=t,H(null,"sfx_pistol"),this.close()}open(){let t=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[this.mainDef],this.itemOn=Fn(this.mainDef.lastOn,0,this.mainDef.items.length-1),this.hooks.onOpen?.(),H(null,"sfx_swtchn"),this.syncActive(t)}close(){let t=this.active;this.stack.length>0&&!this.current.readLump&&(this.current.lastOn=this.itemOn),this.active=!1,this.saveStringEnter=!1,this.modal=null,this.stack=[],this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.syncActive(t)}openDirect(t){let n=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[t],this.itemOn=Fn(t.lastOn,0,t.items.length-1),this.hooks.onOpen?.(),H(null,"sfx_swtchn"),this.syncActive(n)}get current(){return this.stack[this.stack.length-1]}push(t){this.stack.length>0&&(this.current.lastOn=this.itemOn),this.stack.push(t),this.itemOn=Fn(t.lastOn,0,t.items.length-1),H(null,"sfx_pistol")}pop(){if(H(null,"sfx_swtchx"),this.stack.length>1){let t=this.stack.pop();t.readLump||(t.lastOn=this.itemOn),t===this.saveDef&&this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.itemOn=Fn(this.current.lastOn,0,this.current.items.length-1)}else this.stack.length===1&&(this.current.lastOn=this.itemOn),this.close()}finishReadThis(){for(H(null,"sfx_pistol");this.stack.length>0&&this.current.readLump;)this.stack.pop();this.stack.length>0?this.itemOn=Fn(this.current.lastOn,0,this.current.items.length-1):this.close()}startModal(t,n,r,o){let a=this.active;this.active=!0,this.modal={text:t,needsInput:n,prevMenuActive:r,onYes:o},this.hooks.onOpen?.(),this.syncActive(a)}chooseEpisode(t){if(!(this.hooks.hasEpisode?this.hooks.hasEpisode(t):t===1)){H(null,"sfx_pistol"),this.startModal(XS,!1,!0);return}this.chosenEpisode=t,this.push(this.skillDef)}chooseSkill(t){if(this.skillDef.lastOn=t,t===cn){H(null,"sfx_pistol"),this.startModal(jS,!0,!0,()=>{this.close(),this.hooks.newGame(cn,this.chosenEpisode)});return}H(null,"sfx_pistol"),this.close(),this.hooks.newGame(t,this.chosenEpisode)}triggerEndGame(t){if(!(this.hooks.isInGame?this.hooks.isInGame():!0)){H(null,"sfx_oof");return}H(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(qS,!0,t,()=>{H(null,"sfx_swtchx"),this.close(),this.hooks.endGame?.()})}triggerQuitGame(t){let n=this.hooks.random??Math.random,r=Math.floor(n()*Dc.length)%Dc.length,o=`${Dc[r]}

${$S}`;H(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(o,!0,t,()=>{let a=Math.floor(n()*Fc.length)%Fc.length;H(null,Fc[a]),this.close(),this.hooks.quitGame?.()})}tick(){!this.active||this.modal||++this.skullTic>=8&&(this.skullTic=0,this.whichSkull^=1)}key(t,n,r){if(this.saveStringEnter){if(t==="Escape")return this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,H(null,"sfx_swtchx"),!0;if(t==="Enter"||t==="NumpadEnter"){this.saveStringEnter=!1;let s=this.saveStrings[this.saveSlot];return s.trim().length>0?this.doSave(this.saveSlot,s):(this.saveStrings[this.saveSlot]=this.saveOldString,H(null,"sfx_swtchx")),!0}if(t==="Backspace"){let s=this.saveStrings[this.saveSlot];return s.length>0&&(this.saveStrings[this.saveSlot]=s.slice(0,-1)),!0}let i=n&&n.length===1?n.toUpperCase():"";if(i){let s=i.charCodeAt(0);if(s===32||s>=33&&s<=95){let l=this.saveStrings[this.saveSlot];l.length<Pa&&Qs(r,l+i)<=P4&&(this.saveStrings[this.saveSlot]=l+i)}}return!0}if(this.modal){let i=this.modal;if(i.needsInput){let s=(n??"").toLowerCase();return t==="KeyY"||s==="y"?(this.modal=null,i.onYes?.(),this.active&&!i.prevMenuActive&&this.close(),!0):((t==="KeyN"||s==="n"||t==="Escape")&&(this.modal=null,H(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0)}else return js(t)||QS.has(t)||(this.modal=null,H(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0}switch(t){case"F2":return this.openSaveMenuFromHotkey(),!0;case"F3":return this.openLoadMenuFromHotkey(),!0;case"F6":return this.quickSave(),!0;case"F9":return this.quickLoad(),!0}if(!this.active)switch(t){case"Escape":return this.open(),!0;case"F1":return this.openDirect(this.readDef1),!0;case"F4":return this.openDirect(this.soundDef),!0;case"F5":return this.toggleDetail(!1),!0;case"F7":return this.triggerEndGame(!1),!0;case"F8":return this.toggleMessages(!1),!0;case"F10":return this.triggerQuitGame(!1),!0;case"F11":return this.cycleGamma(),!0;default:return!1}if(t==="F11")return this.cycleGamma(),!0;if(this.current.readLump)switch(t){case"Enter":case"NumpadEnter":case"Space":return this.current.items[0].action?.(this),!0;case"Escape":case"Backspace":return this.pop(),!0;default:return!0}let o=this.current.items,a=o[this.itemOn];switch(t){case"ArrowDown":return this.itemOn=(this.itemOn+1)%o.length,this.current.lastOn=this.itemOn,H(null,"sfx_pstop"),!0;case"ArrowUp":return this.itemOn=(this.itemOn+o.length-1)%o.length,this.current.lastOn=this.itemOn,H(null,"sfx_pstop"),!0;case"ArrowLeft":return a.slider?(a.slider.move(-1),H(null,"sfx_stnmov")):a.isToggle&&a.action&&(a.action(this),H(null,"sfx_stnmov")),!0;case"ArrowRight":return a.slider?(a.slider.move(1),H(null,"sfx_stnmov")):a.isToggle&&a.action&&(a.action(this),H(null,"sfx_stnmov")),!0;case"Enter":case"NumpadEnter":case"Space":return a.action?(a.action(this),a.isToggle&&H(null,"sfx_pistol")):a.slider&&(a.slider.move(1),H(null,"sfx_stnmov")),!0;case"Escape":case"Backspace":return this.pop(),!0;default:{let i=n&&n.length===1?n.toLowerCase():t.startsWith("Key")&&t.length===4?t[3].toLowerCase():"";if(i>="a"&&i<="z")for(let s=1;s<=o.length;s++){let l=(this.itemOn+s)%o.length;if(o[l].alphaKey===i){l!==this.itemOn&&(this.itemOn=l,this.current.lastOn=l,H(null,"sfx_pstop"));break}}return!0}}}hitTest(t,n,r){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return null;let o=this.current,a=this.itemYs(o);for(let i=0;i<o.items.length;i++){let s=o.items[i],l=a[i];if(s.slider){let f=l+Ca,p=o.x,m=o.x+16+s.slider.width*8;if(n>=f-1&&n<f+Ca&&t>=p&&t<=m){let b;return t<o.x+8?b=s.slider.value()-1:t>=o.x+8+s.slider.width*8?b=s.slider.value()+1:b=Fn(Math.floor((t-(o.x+8))/8),0,s.slider.width-1),{index:i,onSlider:!0,sliderNotch:b}}}let c=s.lump?r?.get(s.lump)?.width??140:160,u=o.x+c;if(s.indicator){let f=r?.get(s.indicator())?.width??40;u=Math.max(u,o.x+(s.indicatorX??120)+f)}if(s.slider&&(u=Math.max(u,o.x+16+s.slider.width*8)),n>=l-1&&n<l+Ca&&t>=o.x-16&&t<=u+8)return{index:i,onSlider:!1,sliderNotch:0}}return null}pointerMove(t,n,r){if(!this.active)return!1;let o=this.hitTest(t,n,r);return o&&o.index!==this.itemOn&&(this.itemOn=o.index,this.current.lastOn=o.index,H(null,"sfx_pstop")),!0}pointerDown(t,n,r,o){if(!this.active)return!1;if(this.modal){let s=this.modal;return(!s.needsInput||r===2)&&(this.modal=null,H(null,"sfx_swtchx"),s.prevMenuActive||this.close()),!0}if(this.current.readLump)return r===2?this.pop():r===0&&this.current.items[0].action?.(this),!0;if(r===2)return this.pop(),!0;if(r!==0)return!0;let a=this.hitTest(t,n,o);if(!a)return!0;this.itemOn=a.index,this.current.lastOn=a.index;let i=this.current.items[a.index];return a.onSlider&&i.slider?(i.slider.set(a.sliderNotch),H(null,"sfx_stnmov")):i.action&&i.action(this),!0}pointerDrag(t,n,r){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return!1;let o=this.hitTest(t,n,r);if(!o||!o.onSlider)return!1;let a=this.current.items[o.index];if(!a?.slider)return!1;this.itemOn=o.index,this.current.lastOn=o.index;let i=a.slider.value();return a.slider.set(o.sliderNotch),a.slider.value()!==i&&H(null,"sfx_stnmov"),!0}itemYs(t){let n=[],r=t.y;for(let o of t.items)o.gapBefore&&(r+=o.gapBefore),n.push(r),r+=Ca,o.slider&&(r+=Ca);return n}drawThermo(t,n,r,o,a){t.push({name:"M_THERML",x:n,y:r});for(let i=0;i<o;i++)t.push({name:"M_THERMM",x:n+8+i*8,y:r});t.push({name:"M_THERMR",x:n+8+o*8,y:r}),t.push({name:"M_THERMO",x:n+8+Fn(a,0,o-1)*8,y:r})}drawSaveLoadBorder(t,n,r){t.push({name:"M_LSLEFT",x:n-8,y:r+7});for(let o=0;o<24;o++)t.push({name:"M_LSCNTR",x:n+o*8,y:r+7});t.push({name:"M_LSRGHT",x:n+192,y:r+7})}build(t){if(!this.active)return[];if(this.modal)return e7(this.modal.text,t);if(this.stack.length===0)return[];let n=this.current;if(n.readLump)return[{name:n.readLump,x:0,y:0}];let r=[];if(n.titles)for(let a of n.titles)a.lump==="M_DOOM"&&this.hooks.useHolidayBanner?.()?r.push({name:La,x:32,y:2,w:256,h:58}):r.push({name:a.lump,x:a.x,y:a.y});let o=this.itemYs(n);if(n.isSaveLoad){for(let a=0;a<rr;a++)if(this.drawSaveLoadBorder(r,n.x,o[a]),t){let i=this.saveStrings[a];if(r.push(...Ln(t,i,n.x,o[a])),this.saveStringEnter&&this.saveSlot===a){let s=n.x+Qs(t,i);r.push(...Ln(t,"_",s,o[a]))}}}else for(let a=0;a<n.items.length;a++){let i=n.items[a],s=i.label??i.text;if(i.lump?r.push({name:i.lump,x:n.x,y:o[a]}):s&&t&&r.push(...Ln(t,s,n.x,o[a])),i.indicator&&r.push({name:i.indicator(),x:n.x+(i.indicatorX??120),y:o[a]}),i.textValue&&t&&r.push(...Ln(t,i.textValue(),n.x+(i.textValueX??180),o[a])),i.slider){let l=o[a]+Ca;this.drawThermo(r,n.x,l,i.slider.width,i.slider.value()),i.slider.valueText&&t&&r.push(...Ln(t,i.slider.valueText(),n.x+8+i.slider.width*8+10,l+3))}}return r.push({name:this.whichSkull?"M_SKULL2":"M_SKULL1",x:n.x+ZS,y:o[this.itemOn]-5}),r}};var t7=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter"]),T4="Walk by default; hold Shift to run (original DOOM)",n7="Run by default; hold Shift to walk",r7=P1;function w4(e,t,n){let r=n?.document??document,o=n?.window??window,a=r.querySelector("#controls-btn"),i=!1;if(!a){a=r.createElement("button"),a.type="button",a.id="controls-btn",a.className="c-controls",a.appendChild(r.createTextNode("Controls "));let G=r.createElement("span");G.className="ctrl-caret",G.setAttribute("aria-hidden","true"),G.textContent="\u25BE",a.appendChild(G);let ie=r.querySelector("#toolbar");if(ie){let le=ie.querySelector("#help");le?ie.insertBefore(a,le):ie.appendChild(a)}else a.classList.add("ctrl-floating"),r.body.appendChild(a);i=!0}a.setAttribute("aria-expanded","false"),a.setAttribute("aria-controls","controls-panel");let s=r.querySelector("#controls-panel");s&&s.parentNode&&s.parentNode.removeChild(s);let l=r.createElement("div");l.id="controls-panel",l.className="ctrl-panel",l.setAttribute("role","dialog"),l.setAttribute("aria-label","Movement, mouse and aim controls"),l.hidden=!0;let c=r.createElement("div");c.className="ctrl-header";let u=r.createElement("span");u.className="ctrl-title",u.textContent="Controls";let f=r.createElement("div");f.className="ctrl-header-actions";let p=r.createElement("button");p.type="button",p.id="ctrl-reset",p.className="ctrl-btn",p.textContent="Reset";let m=r.createElement("button");m.type="button",m.id="ctrl-close",m.className="ctrl-btn ctrl-close",m.setAttribute("aria-label","Close controls"),m.textContent="\xD7",f.appendChild(p),f.appendChild(m),c.appendChild(u),c.appendChild(f),l.appendChild(c);let b=(G,ie,le,he)=>{let ve=r.createElement("label");ve.htmlFor=G,ve.className=he?`ctrl-row ${he}`:"ctrl-row";let Te=r.createElement("span");Te.className="ctrl-row-text";let we=r.createElement("span");we.className="ctrl-row-title",we.textContent=ie;let $e=r.createElement("span");$e.id=`${G}-hint`,$e.className="ctrl-row-hint",$e.textContent=le,Te.appendChild(we),Te.appendChild($e);let tt=r.createElement("input");return tt.type="checkbox",tt.id=G,tt.className="ctrl-switch",ve.appendChild(Te),ve.appendChild(tt),{row:ve,input:tt,hintEl:$e}},v=r.createElement("div");v.className="ctrl-section";let h=r.createElement("div");h.className="ctrl-section-title",h.textContent="Movement",v.appendChild(h);let d=b("ctrl-always-run","Always Run",T4);v.appendChild(d.row),l.appendChild(v);let S=r.createElement("div");S.className="ctrl-section";let x=r.createElement("div");x.className="ctrl-section-title",x.textContent="Mouse",S.appendChild(x);let g=r.createElement("div");g.className="ctrl-slider-block";let A=r.createElement("div");A.className="ctrl-slider-top";let D=r.createElement("label");D.htmlFor="ctrl-mouse-sens",D.className="ctrl-label",D.textContent="Mouse Sensitivity";let E=r.createElement("span");E.id="ctrl-mouse-sens-val",E.className="ctrl-value",E.textContent=Ql(Zr),A.appendChild(D),A.appendChild(E);let T=r.createElement("input");T.type="range",T.id="ctrl-mouse-sens",T.className="ctrl-range",T.min=String(Qi),T.max=String(Ji),T.step="1";let P=r.createElement("div");P.className="ctrl-scale";for(let G of["0.1\xD7","1.0\xD7 (default)","10.0\xD7"]){let ie=r.createElement("span");ie.textContent=G,P.appendChild(ie)}g.appendChild(A),g.appendChild(T),g.appendChild(P),S.appendChild(g);let O=b("ctrl-mouse-move","Mouse Forward/Back","Push/pull mouse to walk forward & back (original DOOM)"),F=b("ctrl-vertical-look","Vertical Mouse Look","Look up & down with mouse (\xB175\xB0; disables mouse walk)"),q=b("ctrl-invert-y","Invert Mouse Y","Requires Vertical Mouse Look","ctrl-subrow");S.appendChild(O.row),S.appendChild(F.row),S.appendChild(q.row),l.appendChild(S);let ee=r.createElement("div");ee.className="ctrl-section";let fe=r.createElement("div");fe.className="ctrl-section-title",fe.textContent="Aim & HUD",ee.appendChild(fe);let ne=b("ctrl-auto-aim","Auto-Aim","Vertical aim assist (off fires strictly along yaw/pitch)"),V=b("ctrl-crosshair","Visual Crosshair","Centered aiming reticle during first-person play");ee.appendChild(ne.row),ee.appendChild(V.row),l.appendChild(ee);let C=[],R=null,M=null,X=null,be=null;if(t.touch){let G=r.createElement("div");G.className="ctrl-section";let ie=r.createElement("div");ie.className="ctrl-section-title",ie.textContent="Touch Controls",G.appendChild(ie);let le=r.createElement("div");le.className="ctrl-seg-block";let he=r.createElement("div");he.className="ctrl-slider-top";let ve=r.createElement("span");ve.className="ctrl-label",ve.textContent="On-Screen Controls";let Te=r.createElement("span");Te.id="ctrl-touch-mode-hint",Te.className="ctrl-row-hint",R=Te,he.append(ve,Te);let we=r.createElement("div");we.id="ctrl-touch-mode",we.className="ctrl-seg-group",we.setAttribute("role","group"),we.setAttribute("aria-label","Touch controls visibility");for(let[Ct,rn]of[["auto","Auto"],["on","On"],["off","Off"]]){let vt=r.createElement("button");vt.type="button",vt.id=`ctrl-touch-mode-${Ct}`,vt.className="ctrl-seg-btn",vt.dataset.touchMode=Ct,vt.setAttribute("aria-pressed","false"),vt.textContent=rn,we.appendChild(vt),C.push({mode:Ct,btn:vt})}le.append(he,we),G.appendChild(le);let $e=r.createElement("div");$e.className="ctrl-slider-block";let tt=r.createElement("div");tt.className="ctrl-slider-top";let ke=r.createElement("label");ke.htmlFor="ctrl-touch-opacity",ke.className="ctrl-label",ke.textContent="Control Opacity";let He=r.createElement("span");He.id="ctrl-touch-opacity-val",He.className="ctrl-value",He.textContent="70%",X=He,tt.append(ke,He);let Qe=r.createElement("input");Qe.type="range",Qe.id="ctrl-touch-opacity",Qe.className="ctrl-range",Qe.min=String(Math.round(ts*100)),Qe.max=String(Math.round(ns*100)),Qe.step=String(Math.round(k1*100)),M=Qe,$e.append(tt,Qe),G.appendChild($e),be=b("ctrl-touch-left-handed","Left-Handed Layout","Swap move stick and look/fire sides"),G.appendChild(be.row),l.appendChild(G)}r.body.appendChild(l);let pe=()=>{try{e.focus({preventScroll:!0})}catch{e.focus()}},Ie=()=>{if(l.hidden)return;let G=Math.max(240,o.innerWidth||960),ie=Math.max(180,o.innerHeight||600),le=a.getBoundingClientRect?.()??{left:G-110,right:G-12,top:6,bottom:34,width:98,height:28},he=le.width>0||le.height>0||le.bottom>0,ve=Math.max(8,Math.round((he?le.bottom:36)+6)),Te=Math.max(120,Math.round(ie-ve-8));l.style.top=`${ve}px`,l.style.maxHeight=`${Te}px`;let we=l.getBoundingClientRect?.().width||0,$e=we>0?we:Math.min(340,G-16),ke=(he?(le.left+le.right)/2:G-60)>G/2?(he?le.right:G-12)-$e:he?le.left:12,He=Math.max(8,G-$e-8);ke=Math.max(8,Math.min(He,Math.round(ke))),l.style.left=`${ke}px`},Z=()=>{let G=t.getState();d.input.checked=G.alwaysRun,d.hintEl.textContent=G.alwaysRun?n7:T4,T.value=String(G.mouseSens),E.textContent=Ql(G.mouseSens),O.input.checked=G.mouseMove,F.input.checked=G.verticalLook,q.input.checked=G.invertMouseY,q.input.disabled=!G.verticalLook,q.row.classList.toggle("is-disabled",!G.verticalLook),q.hintEl.textContent=G.verticalLook?"Pull back to look up":"Requires Vertical Mouse Look",ne.input.checked=G.autoAim,V.input.checked=G.crosshair;let ie=!1;if(t.touch){let he=t.touch.getState(),ve=t.touch.getStatus(),Te=ve.urlOverride??he.mode;for(let{mode:$e,btn:tt}of C){let ke=Te===$e;tt.classList.toggle("is-selected",ke),tt.setAttribute("aria-pressed",String(ke))}R&&(ve.urlOverride?R.textContent=`URL ?touch=${ve.urlOverride}`:he.mode==="auto"?R.textContent=ve.active?"Auto (active)":"Auto (hidden)":he.mode==="on"?R.textContent="Always shown":R.textContent="Always hidden");let we=Math.round(us(he.opacity)*100);M&&(M.value=String(we)),X&&(X.textContent=`${we}%`),be&&(be.input.checked=he.leftHanded),ie=!D1(he)}let le=!r7(G)||ie;p.disabled=!le,le?a.dataset.custom="true":delete a.dataset.custom},oe=()=>!l.hidden,xe=()=>{if(r.pointerLockElement&&typeof r.exitPointerLock=="function")try{r.exitPointerLock()}catch{}Z(),l.hidden=!1,a.setAttribute("aria-expanded","true"),a.classList.add("is-open"),Ie()},N=(G=!1)=>{l.hidden||(l.hidden=!0),a.setAttribute("aria-expanded","false"),a.classList.remove("is-open");let ie=r.activeElement;ie&&(l.contains(ie)||ie===a)&&ie.blur?.(),G&&pe()},re=G=>G.stopPropagation(),me=G=>{G.stopPropagation(),l.hidden?xe():N(G.detail>0),G.detail>0&&(a.blur(),pe())},Oe=G=>{G.stopPropagation(),N(!0)},Fe=G=>{G.stopPropagation(),t.resetDefaults(),Z(),G.detail>0&&(p.blur(),pe())},Ze=()=>{let G=sr(Number(T.value));t.setMouseSens(G),Z()},ye=()=>{T.blur(),pe()},k=!1,W=()=>{k=!0},$=()=>{k=!1},Se=(G,ie)=>{let{row:le,input:he}=G,ve=()=>{ie(he.checked),Z(),k&&(k=!1,he.blur(),pe())},Te=we=>{we.stopPropagation(),(we.detail>0||k)&&(k=!1,he.blur(),pe())};return le.addEventListener("pointerdown",W),le.addEventListener("mousedown",W),le.addEventListener("keydown",$),he.addEventListener("change",ve),he.addEventListener("click",Te),()=>{le.removeEventListener("pointerdown",W),le.removeEventListener("mousedown",W),le.removeEventListener("keydown",$),he.removeEventListener("change",ve),he.removeEventListener("click",Te)}},ce=G=>{t7.has(G.code)&&G.stopPropagation()},Le=G=>{if(l.hidden)return;let ie=G.target;ie&&(l.contains(ie)||a.contains(ie))||N(!1)},je=()=>{r.pointerLockElement===e&&!l.hidden&&N(!1)},_e=G=>{l.hidden||G.code==="Escape"&&(N(!0),G.preventDefault(),G.stopImmediatePropagation())},B=()=>{l.hidden||Ie()};for(let G of["mousedown","pointerdown"])a.addEventListener(G,re),l.addEventListener(G,re);l.addEventListener("click",re),l.addEventListener("keydown",ce),a.addEventListener("click",me),m.addEventListener("click",Oe),p.addEventListener("click",Fe),T.addEventListener("input",Ze),T.addEventListener("change",Ze),T.addEventListener("pointerup",ye);let U=[Se(d,G=>t.setAlwaysRun(G)),Se(O,G=>t.setMouseMove(G)),Se(F,G=>t.setVerticalLook(G)),Se(q,G=>t.setInvertMouseY(G)),Se(ne,G=>t.setAutoAim(G)),Se(V,G=>t.setCrosshair(G))],ae=[];if(t.touch){let G=t.touch;for(let{mode:ie,btn:le}of C){let he=ve=>{ve.stopPropagation(),G.setMode(ie),Z(),ve.detail>0&&(le.blur(),pe())};le.addEventListener("click",he),ae.push(()=>le.removeEventListener("click",he))}if(M){let ie=M,le=()=>{G.setOpacity(us(Number(ie.value)/100)),Z()},he=()=>{ie.blur(),pe()};ie.addEventListener("input",le),ie.addEventListener("change",le),ie.addEventListener("pointerup",he),ae.push(()=>{ie.removeEventListener("input",le),ie.removeEventListener("change",le),ie.removeEventListener("pointerup",he)})}be&&ae.push(Se(be,ie=>G.setLeftHanded(ie)))}return r.addEventListener("pointerdown",Le),r.addEventListener("pointerlockchange",je),o.addEventListener("keydown",_e,!0),o.addEventListener("resize",B),Z(),{button:a,panel:l,sync:Z,open:xe,close:N,isOpen:oe,destroy:()=>{N(!1);for(let G of["mousedown","pointerdown"])a.removeEventListener(G,re),l.removeEventListener(G,re);l.removeEventListener("click",re),l.removeEventListener("keydown",ce),a.removeEventListener("click",me),m.removeEventListener("click",Oe),p.removeEventListener("click",Fe),T.removeEventListener("input",Ze),T.removeEventListener("change",Ze),T.removeEventListener("pointerup",ye);for(let G of U)G();for(let G of ae)G();r.removeEventListener("pointerdown",Le),r.removeEventListener("pointerlockchange",je),o.removeEventListener("keydown",_e,!0),o.removeEventListener("resize",B),l.parentNode&&l.parentNode.removeChild(l),i&&a.parentNode&&a.parentNode.removeChild(a)}}}var o7=e=>`
${jn}
${_u}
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
`,a7=e=>`
${jn}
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
`,ko=8,rl=ko*4;function M4(e,t,n,r,o,a,i,s=[],l=[]){let c=new Set,u=[];for(let B of a)c.has(B)||o.checkNumForName(B)<0||(c.add(B),u.push({name:B,img:Fo(o.lump(B))}));for(let B of s)c.has(B)||o.checkNumForName(B)<0||(c.add(B),u.push({name:B,img:cu(o.lump(B))}));for(let B of l)c.has(B.name)||(c.add(B.name),u.push(B));let f=1,p=1;for(let B of u)f=Math.max(f,B.img.width),p=Math.max(p,B.img.height);let m=e.createTexture({label:"hud-atlas",size:[f,p,u.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),b=new Map,v=new Map,h=new Float32Array(u.length*2);for(let B=0;B<u.length;B++){let{name:U,img:ae}=u[B];b.set(U,B),v.set(U,ae),h[B*2]=ae.width,h[B*2+1]=ae.height,e.queue.writeTexture({texture:m,origin:[0,0,B]},ae.data,{bytesPerRow:ae.width*2,rowsPerImage:ae.height},[ae.width,ae.height,1])}let d=e.createBuffer({size:Math.max(16,h.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(d,0,h);let S=48,x=e.createBuffer({label:"hud-globals",size:S,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),g=new ArrayBuffer(S),A=new Float32Array(g),D=new Uint32Array(g);A[0]=1,A[1]=1,D[2]=0,D[3]=0,D[4]=0,A[5]=0,A[6]=.8,A[7]=0,A[8]=0,e.queue.writeBuffer(x,0,g);let E=e.createShaderModule({label:"hud2d",code:o7(!!i)}),T=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),P={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},O=i?[{format:t,blend:P},{format:i},{format:"rgba16uint"}]:[{format:t,blend:P}],F=e.createRenderPipeline({label:"hud2d",layout:e.createPipelineLayout({bindGroupLayouts:[T]}),vertex:{module:E,entryPoint:"vs",buffers:[{arrayStride:rl,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:E,entryPoint:"fs",targets:O},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),q=e.createSampler({label:"hud-hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",lodMaxClamp:3}),ee=e.createSampler({label:"hud-hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0}),fe=!1,ne=e.createShaderModule({label:"hud-holiday-banner",code:a7(!!i)}),V=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),C=e.createRenderPipeline({label:"hud-holiday-banner",layout:e.createPipelineLayout({bindGroupLayouts:[V]}),vertex:{module:ne,entryPoint:"vs"},fragment:{module:ne,entryPoint:"fs",targets:O},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),R=e.createBuffer({label:"hud-banner-uniform",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),M=new ArrayBuffer(32),X=new Float32Array(M),be=new Uint32Array(M),pe=null,Ie=null,Z=[],oe=(B,U,ae,Me,G)=>{let ie=e.createTexture({label:B,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:ie},new Uint8Array([U,ae,Me,G]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),ie},xe=oe("hud-hd-dummy",0,0,0,0),N=so(u.length),re=e.createBuffer({label:"hud-hd-info",size:Math.max(32,N.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(re,0,N);let me=oe("hud-pbr-nrm-dummy",128,128,255,255),Oe=oe("hud-pbr-orm-dummy",255,192,0,255),Fe=oe("hud-pbr-emi-dummy",0,0,0,255),Ze=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,N.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(Ze,0,N);let ye=()=>e.createBindGroup({layout:T,entries:[{binding:0,resource:n},{binding:1,resource:m.createView()},{binding:2,resource:{buffer:d}},{binding:3,resource:r},{binding:4,resource:{buffer:x}},{binding:5,resource:xe.createView({dimension:"2d-array"})},{binding:6,resource:fe?ee:q},{binding:7,resource:{buffer:re}},{binding:8,resource:me.createView({dimension:"2d-array"})},{binding:9,resource:Oe.createView({dimension:"2d-array"})},{binding:10,resource:Fe.createView({dimension:"2d-array"})},{binding:11,resource:{buffer:Ze}}]}),k=ye(),W=512,$=new Float32Array(W*ko),Se=e.createBuffer({label:"hud-instances",size:W*rl,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),ce=[];function Le(B){if(B<=W)return;for(;W<B;)W*=2;let U=new Float32Array(W*ko);U.set($.subarray(0,je*ko)),$=U,ce.push(Se),Se=e.createBuffer({label:"hud-instances",size:W*rl,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}let je=0,_e=!1;return{layerOf:b,patchNames:u.map(B=>B.name),patchOf:v,setGlobals(B,U,ae){let Me=ae>>>0;A[0]===B&&A[1]===U&&D[2]===Me||(A[0]=B,A[1]=U,D[2]=Me,_e=!0)},setUpscaled(B,U=!1){let ae=B?1:0;D[3]!==ae&&(D[3]=ae,_e=!0),U!==fe&&(fe=U,k=ye())},setHdAtlas(B,U){ce.push(re),xe=B,re=e.createBuffer({label:"hud-hd-info",size:Math.max(32,U.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(re,0,U),k=ye()},setPbr(B,U=0,ae=.8,Me=0,G=0){let ie=B?1:0;D[4]===ie&&(!B||A[5]===U&&A[6]===ae&&A[7]===Me&&A[8]===G)||(D[4]=ie,A[5]=U,A[6]=ae,A[7]=Me,A[8]=G,_e=!0)},setPbrAtlas(B,U,ae,Me){ce.push(Ze),me=B,Oe=U,Fe=ae,Ze=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,Me.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(Ze,0,Me),k=ye()},setHolidayBanner(B,U=!1){if(pe&&(Z.push(pe),pe=null,Ie=null),!B||B.width<=0||B.height<=0)return;let ae=e.createTexture({label:"hud-holiday-banner-tex",size:[B.width,B.height],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});e.queue.copyExternalImageToTexture({source:B},{texture:ae},[B.width,B.height]),pe=ae,Ie=e.createBindGroup({layout:V,entries:[{binding:0,resource:{buffer:R}},{binding:1,resource:ae.createView()},{binding:2,resource:U?ee:q}]})},beginFrame(){for(je=0;ce.length>0;)ce.pop().destroy();for(;Z.length>0;)Z.pop().destroy()},draw(B,U,ae){if(U.length===0)return;_e&&(e.queue.writeBuffer(x,0,g),_e=!1);let Me=ie=>{if(ie.length===0)return;Le(je+ie.length);let le=je,he=0;for(let ve of ie){let Te=b.get(ve.name),we=v.get(ve.name);if(Te===void 0||!we)continue;let $e=ve.w??we.width,tt=ve.h??we.height,ke=r1(ve.x-we.leftOffset*($e/we.width),ve.y-we.topOffset*(tt/we.height),$e,tt,ve.clipBottom);if(!ke)continue;let He=je*ko;$[He+0]=ke.x,$[He+1]=ke.y,$[He+2]=ke.w,$[He+3]=ke.h,$[He+4]=Te|(ve.sid??5)<<16,$[He+5]=ae&255|(ve.fuzz?256:0),$[He+6]=ve.cmapRow??-1,$[He+7]=ke.vMax,je++,he++}he!==0&&(e.queue.writeBuffer(Se,le*rl,$,le*ko,he*ko),B.setPipeline(F),B.setBindGroup(0,k),B.setVertexBuffer(0,Se),B.draw(6,he,0,le))},G=[];for(let ie of U)if(ie.name===La&&Ie){Me(G),G=[];let le=v.get(ie.name),he=ie.w??le?.width??256,ve=ie.h??le?.height??58;X[0]=ie.x,X[1]=ie.y,X[2]=he,X[3]=ve,X[4]=A[0],X[5]=A[1],be[6]=ae&255,be[7]=0,e.queue.writeBuffer(R,0,M),B.setPipeline(C),B.setBindGroup(0,Ie),B.draw(6)}else G.push(ie);Me(G)}}}var Gc="__CROSSHAIR",E4=11,i7=8,s7=0,l7=112,c7=["....OOO....","....OGO....","....OGO....","....OOO....","OOOO...OOOO","OGGO.G.OGGO","OOOO...OOOO","....OOO....","....OGO....","....OGO....","....OOO...."];function L4(){let e=E4,t=E4,n=new Uint8Array(e*t*2);for(let r=0;r<t;r++){let o=c7[r];for(let a=0;a<e;a++){let i=o[a];if(i===".")continue;let s=(r*e+a)*2;n[s+0]=i==="G"?l7:s7,n[s+1]=255}}return{width:e,height:t,data:n,leftOffset:e/2,topOffset:t/2}}function C4(e,t=Bn/2,n=In/2){let r=e>0&&Number.isFinite(e)?e:Bn/In,o=i7,a=o*(Bn/In/r);return{name:Gc,x:t,y:n,w:a,h:o,sid:5}}function Bc(e){return e.enabled&&e.mode==="play"&&!e.menuActive&&!e.automapActive&&!e.consoleOpen&&!e.freeCamActive&&!e.playerDead}var no=28.571428571428573,u7=250,f7=50,Hc=class{accumulator=0;lastMs;wasFrozen=!1;constructor(t){this.lastMs=t}freeze(t){this.accumulator=0,this.wasFrozen=!0,t!==void 0&&(this.lastMs=t)}beginFrame(t,n){let r=Math.max(0,t-this.lastMs);this.lastMs=t;let o=Math.min(r,u7);return n?(this.accumulator=0,this.wasFrozen=!0):this.wasFrozen?(this.wasFrozen=!1,this.accumulator=Math.min(o,no)):this.accumulator+=o,o}hasTic(){return this.accumulator>=no}consumeTic(){this.accumulator-=no}drain(){this.accumulator=0}pendingMs(){return this.accumulator}},ol=class{clock;toolbarPaused=!1;userPaused=!1;pointerLocked=!1;programmaticUnlock=!1;pointerLockMenuOpenedAt=null;constructor(t){this.clock=new Hc(t)}toggleToolbarPause(t){return this.setToolbarPause(!this.toolbarPaused,t),this.toolbarPaused}setToolbarPause(t,n){this.toolbarPaused!==t&&this.clock.freeze(n),this.toolbarPaused=t}isToolbarPaused(){return this.toolbarPaused}toggleUserPause(t,n,r){return t!=="play"||n?!1:(this.userPaused=!this.userPaused,this.clock.freeze(r),!0)}setUserPaused(t,n){this.userPaused!==t&&this.clock.freeze(n),this.userPaused=t}isUserPaused(){return this.userPaused}isPaused(t,n){return this.toolbarPaused||t==="play"&&(n||this.userPaused)}isSimFrozen(t){return this.isPaused(t.mode,t.menuActive)||t.melting||t.mode==="finale"||t.mode==="play"&&t.devFrozen}showPauseBanner(t,n){return t==="play"&&this.userPaused&&!n}onMenuActiveChange(t,n){return this.clock.freeze(n),t||(this.pointerLockMenuOpenedAt=null),{shouldExitPointerLock:t,shouldClearInput:t}}markProgrammaticUnlock(){this.programmaticUnlock=!0}isPointerLocked(){return this.pointerLocked}handlePointerLockChange(t,n,r){let o=this.pointerLocked,a=this.programmaticUnlock;if(this.pointerLocked=t,this.programmaticUnlock=!1,t)return n.menuActive||n.consoleOpen||n.mode!=="play"?(this.programmaticUnlock=!0,{shouldOpenMenu:!1,shouldExitPointerLock:!0,shouldClearInput:!1}):{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1};if(o){let i=!a&&n.mode==="play"&&!n.menuActive&&!n.consoleOpen;return i&&(this.pointerLockMenuOpenedAt=r),{shouldOpenMenu:i,shouldExitPointerLock:!1,shouldClearInput:!0}}return{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1}}shouldSuppressDuplicateEscape(t){if(this.pointerLockMenuOpenedAt===null)return!1;let n=t-this.pointerLockMenuOpenedAt;return this.pointerLockMenuOpenedAt=null,n>=0&&n<f7}};var al=[],m7=10;function k4(e,t,n){e.armorPoints=200,e.armorType=2;for(let r=0;r<te.wp_nochange;r++)(n.weaponAvailable?n.weaponAvailable(r):r<te.wp_supershotgun)&&(e.weaponOwned[r]=!0);for(let r=0;r<e.ammo.length;r++)e.ammo[r]=e.maxAmmo[r];if(t)for(let r=0;r<e.cards.length;r++)e.cards[r]=!0}function N4(e,t,n){if(!/^[a-z0-9]$/.test(e))return;for(al.push(e);al.length>m7;)al.shift();let r=al.join(""),o=s=>{t.message=s},a=t.mo;if(r.endsWith("iddt")){n.revealMap?.();return}let i=r.match(/idclev(\d)(\d)$/);if(i){n.warp&&n.warp(Number(i[1]),Number(i[2]))!==!1&&o("Changing Level...");return}if((n.skill?.()??wr)!==cn)if(r.endsWith("iddqd"))t.cheatGod=!t.cheatGod,t.cheatGod&&(t.health=100,a&&(a.health=100)),o(t.cheatGod?"GOD MODE ON":"GOD MODE OFF");else if(r.endsWith("idkfa"))k4(t,!0,n),o("ALL WEAPONS, AMMO AND KEYS");else if(r.endsWith("idfa"))k4(t,!1,n),o("ALL WEAPONS AND AMMO");else if(r.endsWith("idclip")||r.endsWith("idspispopd"))t.cheatNoClip=!t.cheatNoClip,a&&(t.cheatNoClip?a.flags|=Y.MF_NOCLIP:a.flags&=~Y.MF_NOCLIP),o(t.cheatNoClip?"NOCLIP ON":"NOCLIP OFF");else if(r.endsWith("idchoppers"))t.weaponOwned[te.wp_chainsaw]=!0,t.powers[0]=1,o("CHAINSAW");else if(r.endsWith("idmypos")){if(a){let s=Math.round((a.angle>>>0)/4294967296*360)%360;o(`X ${a.x>>16}  Y ${a.y>>16}  ANGLE ${s}`)}}else if(r.endsWith("idbehold"))o("inVuln, Str, Inviso, Rad, Allmap, or Lite-amp");else{let s;if(s=r.match(/idbehold([vsiral])$/)){let l="vsiral".indexOf(s[1]);t.powers[l]?(t.powers[l]=0,l===2&&a&&(a.flags&=~Y.MF_SHADOW)):Jr(t,l),o("Power-up Toggled")}else if((s=r.match(/idmus(\d)(\d)$/))&&n.music){let l=n.music(`D_E${s[1]}M${s[2]}`);o(l===!1?"IMPOSSIBLE SELECTION":"MUSIC CHANGED")}}}var p7=32,h7=128,S7=256,Un={WALL:[1,0,0],TELEPORT:[.608,0,0],FLOOR_DIFF:[.749,.482,.294],CEIL_DIFF:[1,1,0],TWO_SIDED:[.514,.514,.514],UNSEEN:[.435,.435,.435],GRID:[.31,.31,.31],THING:[.467,1,.435],PLAYER:[1,1,1],CROSSHAIR:[.514,.514,.514]},dt=128/7,g7=[[[-dt+dt/8,0],[dt,0]],[[dt,0],[dt-dt/2,dt/4]],[[dt,0],[dt-dt/2,-dt/4]],[[-dt+dt/8,0],[-dt-dt/8,dt/4]],[[-dt+dt/8,0],[-dt-dt/8,-dt/4]],[[-dt+3*dt/8,0],[-dt+dt/8,dt/4]],[[-dt+3*dt/8,0],[-dt+dt/8,-dt/4]]],il=16,b7=[[[-.5,-.7],[1,0]],[[1,0],[-.5,.7]],[[-.5,.7],[-.5,-.7]]],x7={E1M1:"E1M1: Hangar",E1M2:"E1M2: Nuclear Plant",E1M3:"E1M3: Toxin Refinery",E1M4:"E1M4: Command Control",E1M5:"E1M5: Phobos Lab",E1M6:"E1M6: Central Processing",E1M7:"E1M7: Computer Station",E1M8:"E1M8: Phobos Anomaly",E1M9:"E1M9: Military Base",E2M1:"E2M1: Deimos Anomaly",E2M2:"E2M2: Containment Area",E2M3:"E2M3: Refinery",E2M4:"E2M4: Deimos Lab",E2M5:"E2M5: Command Center",E2M6:"E2M6: Halls of the Damned",E2M7:"E2M7: Spawning Vats",E2M8:"E2M8: Tower of Babel",E2M9:"E2M9: Fortress of Mystery",E3M1:"E3M1: Hell Keep",E3M2:"E3M2: Slough of Despair",E3M3:"E3M3: Pandemonium",E3M4:"E3M4: House of Pain",E3M5:"E3M5: Unholy Cathedral",E3M6:"E3M6: Mt. Erebus",E3M7:"E3M7: Limbo",E3M8:"E3M8: Dis",E3M9:"E3M9: Warrens",E4M1:"E4M1: Hell Beneath",E4M2:"E4M2: Perfect Hatred",E4M3:"E4M3: Sever The Wicked",E4M4:"E4M4: Unruly Evil",E4M5:"E4M5: They Will Repent",E4M6:"E4M6: Against Thee Wickedly",E4M7:"E4M7: And Hell Followed",E4M8:"E4M8: Unto The Cruel",E4M9:"E4M9: Fear"};function D4(e){return x7[e.toUpperCase()]??e}function Vc(){let e=[];for(let t=0;t<10;t++)e.push(`AMMNUM${t}`);return e}var v7=1-168/200*2,sl=.0016,R4=1.025,I4=1.05,O4=.04,_7=16,Wc=10,y7=1e-4;function P7(e,t,n){let r=n>=1,o=e.seen||(e.flags&S7)!==0;if(!r){if(e.flags&h7)return null;if(!o)return t?Un.UNSEEN:null}let a=e.frontSector,i=e.backSector;return!i||!a?Un.WALL:e.special===39?Un.TELEPORT:e.flags&p7?Un.WALL:i.floorHeight!==a.floorHeight?Un.FLOOR_DIFF:i.ceilingHeight!==a.ceilingHeight?Un.CEIL_DIFF:r?Un.TWO_SIDED:null}var A7=1,F4=2,U4=4,G4=8;function ll(e,t,n,r,o,a){let i=0;return e<n?i|=A7:e>r&&(i|=F4),t<o?i|=U4:t>a&&(i|=G4),i}function T7(e,t,n,r,o,a,i,s){let l=ll(e,t,o,a,i,s),c=ll(n,r,o,a,i,s);for(let u=0;u<8;u++){if((l|c)===0)return[e,t,n,r];if((l&c)!==0)return null;let f=l!==0?l:c,p=0,m=0,b=n-e,v=r-t;f&G4?(p=v!==0?e+b*(s-t)/v:e,m=s):f&U4?(p=v!==0?e+b*(i-t)/v:e,m=i):f&F4?(m=b!==0?t+v*(a-e)/b:t,p=a):(m=b!==0?t+v*(o-e)/b:t,p=o),f===l?(e=p,t=m,l=ll(e,t,o,a,i,s)):(n=p,r=m,c=ll(n,r,o,a,i,s))}return null}function B4(e=1<<18){let t=new Float32Array(e/4),n=0,r=!1,o=!0,a=!1,i=!1,s=0,l=sl,c=sl,u=0,f=0,p=0,m=0,b=!1,v=!1,h=-1024,d=1024,S=-1024,x=1024,g=1.6,A=!0,D=Array.from({length:Wc},()=>null),E=0,T=!1,P=!1,O=!1,F=!1,q=!1,ee=!1,fe="",ne=N=>N?v7:-1,V=N=>1-ne(N),C=N=>(ne(N)+1)*.5;function R(){return V(A)/(2*_7)}function M(){let N=R();if(!v)return Math.min(y7,N);let re=Math.max(1,d-h),me=Math.max(1,x-S),Oe=1.9*g/re,Fe=.95*V(A)/me;return Math.min(N,Math.max(1e-5,Math.min(Oe,Fe)))}function X(N){let re=M(),me=R();return Number.isFinite(N)?N<re?re:N>me?me:N:re}function be(){v&&(p<h?p=h:p>d&&(p=d),m<S?m=S:m>x&&(m=x))}function pe(){O=F=q=ee=!1}function Ie(){T=P=!1,pe()}function Z(N,re){if(N===0&&re===0)return;i=!1;let me=O4*g/l,Oe=O4/l;p+=N*me,m+=re*Oe,be()}function oe(){r=!1,Ie()}function xe(){oe(),D.fill(null),E=0,i=!1,v=!1,b=!1,l=sl,c=sl,s=0,n=0}return{get active(){return r},get followMode(){return o},get grid(){return a},get bigState(){return i},get reveal(){return s},get zoom(){return l},get minZoom(){return M()},get maxZoom(){return R()},get centerX(){return p},get centerY(){return m},get marks(){return D},get data(){return t},get vertexCount(){return n},toggle(){r?oe():r=!0},stop:oe,resetLevel:xe,clearHeldKeys:Ie,panByNdc(N,re){!r||o||!Number.isFinite(N)||!Number.isFinite(re)||N===0&&re===0||(i=!1,p+=N*g/l,m+=re/l,be())},zoomByFactor(N){r&&(!Number.isFinite(N)||N<=0||(i=!1,l=X(l*N)))},setFollowMode(N){o=!!N,o&&pe()},setGrid(N){a=!!N},cheatCycle(){return r?(s=(s+1)%3,!0):!1},consumeMessage(){let N=fe;return fe="",N},key(N,re=!0,me=!1){if(!re)return N==="Equal"||N==="NumpadAdd"?T=!1:N==="Minus"||N==="NumpadSubtract"?P=!1:N==="ArrowLeft"?O=!1:N==="ArrowRight"?F=!1:N==="ArrowUp"?q=!1:N==="ArrowDown"&&(ee=!1),!1;if(!r)return!1;if(N==="Equal"||N==="NumpadAdd")return!me&&!T&&(T=!0,i=!1,l=X(l*I4)),!0;if(N==="Minus"||N==="NumpadSubtract")return!me&&!P&&(P=!0,i=!1,l=X(l/I4)),!0;if(N==="KeyF")return me||(o=!o,o&&pe(),fe=o?"Follow Mode ON":"Follow Mode OFF"),!0;if(N==="KeyG")return me||(a=!a,fe=a?"Grid ON":"Grid OFF"),!0;if(N==="KeyM")return me||(D[E]={x:p,y:m},fe=`Marked Spot ${E}`,E=(E+1)%Wc),!0;if(N==="KeyC")return me||(D.fill(null),E=0,fe="All Marks Cleared"),!0;if(N==="Digit0"||N==="Numpad0")return me||(i=!i,i?(c=l,u=p,f=m,l=M(),v&&(p=(h+d)*.5,m=(S+x)*.5)):(l=X(c),o||(p=u,m=f,be()))),!0;if(!o){if(N==="ArrowLeft")return!me&&!O&&(O=!0,Z(-1,0)),!0;if(N==="ArrowRight")return!me&&!F&&(F=!0,Z(1,0)),!0;if(N==="ArrowUp")return!me&&!q&&(q=!0,Z(0,1)),!0;if(N==="ArrowDown")return!me&&!ee&&(ee=!0,Z(0,-1)),!0}return!1},tick(){if(r&&(T&&!P?(i=!1,l=X(l*R4)):P&&!T&&(i=!1,l=X(l/R4)),!o)){let N=(F?1:0)-(O?1:0),re=(q?1:0)-(ee?1:0);(N!==0||re!==0)&&Z(N,re)}},prepare(N,re,me,Oe,Fe,Ze=!0,ye=0,k=0){if(g=Oe>0?Oe:1,A=Ze,!v&&N.length>0){let le=1/0,he=-1/0,ve=1/0,Te=-1/0;for(let we of N){let $e=we.v1x/65536,tt=we.v1y/65536,ke=we.v2x/65536,He=we.v2y/65536;$e<le&&(le=$e),$e>he&&(he=$e),ke<le&&(le=ke),ke>he&&(he=ke),tt<ve&&(ve=tt),tt>Te&&(Te=tt),He<ve&&(ve=He),He>Te&&(Te=He)}Number.isFinite(le)&&(h=le,d=he,S=ve,x=Te,v=!0)}l=i?M():X(l);let W=re.x/65536,$=re.y/65536;i&&v?(p=(h+d)*.5,m=(S+x)*.5):o||!b?(p=W,m=$,b=!0):be();let Se=ne(Ze),ce=1,Le=C(Ze),je=l/g,_e=l,B=0,U=(le,he,ve,Te,we)=>{if(B+10>t.length)return;let $e=T7(le,he,ve,Te,-1,1,Se,ce);$e&&(t[B]=$e[0],t[B+1]=$e[1],t[B+2]=we[0],t[B+3]=we[1],t[B+4]=we[2],t[B+5]=$e[2],t[B+6]=$e[3],t[B+7]=we[0],t[B+8]=we[1],t[B+9]=we[2],B+=10)},ae=(le,he,ve,Te,we)=>{U((le-p)*je,(he-m)*_e+Le,(ve-p)*je,(Te-m)*_e+Le,we)};if(a){let le=p-1/je,he=p+1/je,ve=m+(Se-Le)/_e,Te=m+(ce-Le)/_e,we=128;for(;(he-le)/we>200||(Te-ve)/we>200;)we*=2;let $e=ye+Math.ceil((le-ye)/we)*we;for(let ke=$e;ke<=he;ke+=we)ae(ke,ve,ke,Te,Un.GRID);let tt=k+Math.ceil((ve-k)/we)*we;for(let ke=tt;ke<=Te;ke+=we)ae(le,ke,he,ke,Un.GRID)}for(let le of N){let he=P7(le,Fe,s);he&&ae(le.v1x/65536,le.v1y/65536,le.v2x/65536,le.v2y/65536,he)}if(s>=2)for(let le of me){if(le.player||le.type===J.MT_TELEPORTMAN||le.state===rt.S_NULL)continue;let he=(le.angle>>>0)/4294967296*Math.PI*2,ve=Math.cos(he),Te=Math.sin(he),we=le.x/65536,$e=le.y/65536;for(let[[tt,ke],[He,Qe]]of b7)ae(we+(tt*ve-ke*Te)*il,$e+(tt*Te+ke*ve)*il,we+(He*ve-Qe*Te)*il,$e+(He*Te+Qe*ve)*il,Un.THING)}if(!o){let he=.025/g;U(-he,Le,he,Le,Un.CROSSHAIR),U(0,Le-.025,0,Le+.025,Un.CROSSHAIR)}let Me=(re.angle>>>0)/4294967296*Math.PI*2,G=Math.cos(Me),ie=Math.sin(Me);for(let[[le,he],[ve,Te]]of g7)ae(W+(le*G-he*ie),$+(le*ie+he*G),W+(ve*G-Te*ie),$+(ve*ie+Te*G),Un.PLAYER);return n=B/5,B},hudQuads(N,re,me=!0){if(!r)return[];let Oe=[],Fe=me?168:200,Ze=C(me),ye=l/g,k=l;for(let Se=0;Se<Wc;Se++){let ce=D[Se];if(!ce)continue;let Le=(ce.x-p)*ye,je=(ce.y-m)*k+Ze,_e=(Le+1)*160,B=(1-je)*100;_e>=2&&_e<=316&&B>=2&&B<=Fe-6&&Oe.push({name:`AMMNUM${Se}`,x:Math.round(_e-2),y:Math.round(B-2)})}let W=N.get("STCFN065")?.height??7,$=(me?167:199)-W;return Oe.push(...Ln(N,D4(re),0,$)),Oe}}}var H4=160,W4=Math.PI*.6,V4=2400<<16;function Z4(e){let t=e.x,n=e.y,r=(e.angle>>>0)/4294967296*Math.PI*2-W4/2;for(let o=0;o<H4;o++){let a=r+W4*(o/(H4-1)),i=t+Math.cos(a)*V4|0,s=n+Math.sin(a)*V4|0;fr(t,n,i,s,Qn|l0,l=>{let c=l.line;if(!c)return!0;if(!c.backSector||!c.frontSector)return un(t,n,c)===1||c.frontSector&&c.frontSector.ceilingHeight<=c.frontSector.floorHeight?!0:(c.seen=!0,!1);c.seen=!0;let u=Math.min(c.frontSector.ceilingHeight,c.backSector.ceilingHeight),f=Math.max(c.frontSector.floorHeight,c.backSector.floorHeight);return u>f})}}var w7=e=>`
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
`;function z4(e,t,n){let r=!!n,o=e.createShaderModule({label:"automap",code:w7(r)}),a=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],i={format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"},s=e.createRenderPipeline({label:"automap-lines",layout:"auto",vertex:{module:o,entryPoint:"vs",buffers:[{arrayStride:20,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x3"}]}]},fragment:{module:o,entryPoint:"fs",targets:a},primitive:{topology:"line-list"},depthStencil:i}),l=r?e.createRenderPipeline({label:"automap-bg",layout:"auto",vertex:{module:o,entryPoint:"bgVs"},fragment:{module:o,entryPoint:"fs",targets:a},primitive:{topology:"triangle-list"},depthStencil:i}):null,c=1<<18,u=e.createBuffer({label:"automap-verts",size:c,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),f=B4(c);return{get active(){return f.active},get followMode(){return f.followMode},get grid(){return f.grid},get bigState(){return f.bigState},toggle:()=>f.toggle(),stop:()=>f.stop(),resetLevel:()=>f.resetLevel(),setFollowMode:p=>f.setFollowMode(p),setGrid:p=>f.setGrid(p),key:(p,m,b)=>f.key(p,m,b),clearHeldKeys:()=>f.clearHeldKeys(),panByNdc:(p,m)=>f.panByNdc(p,m),zoomByFactor:p=>f.zoomByFactor(p),tick:()=>f.tick(),cheatCycle:()=>f.cheatCycle(),consumeMessage:()=>f.consumeMessage(),prepare(p,m,b,v,h,d,S,x){let g=f.prepare(p,m,b,v,h,d,S,x);g>0&&e.queue.writeBuffer(u,0,f.data,0,g)},hudQuads(p,m,b){return f.hudQuads(p,m,b)},draw(p){l&&(p.setPipeline(l),p.draw(3)),f.vertexCount!==0&&(p.setPipeline(s),p.setVertexBuffer(0,u),p.draw(f.vertexCount))}}}var M7=new Set(["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ShiftLeft","ShiftRight"]);function K4(){let e=[0,0,0],t=0,n=0,r=new Set,o={active:!1,toggle(a,i){o.active=!o.active,r.clear(),o.active&&(e[0]=a[0],e[1]=a[1],e[2]=a[2],t=i,n=0)},key(a,i){return!o.active||!M7.has(a)?!1:(i?r.add(a):r.delete(a),!0)},clearKeys(){r.clear()},mouse(a,i){if(!o.active)return;t-=a*.002,n-=i*.002;let s=Math.PI/2-.01;n=Math.max(-s,Math.min(s,n))},update(a){if(!o.active)return;let s=(r.has("ShiftLeft")||r.has("ShiftRight")?900:400)*a,l=Math.cos(t),c=Math.sin(t),u=0,f=0,p=0;r.has("KeyW")&&(u+=1),r.has("KeyS")&&(u-=1),r.has("KeyD")&&(f+=1),r.has("KeyA")&&(f-=1),r.has("KeyE")&&(p+=1),r.has("KeyQ")&&(p-=1),e[0]+=(l*u+c*f)*s,e[2]+=(-c*u+l*f)*s,e[1]+=p*s},view(){let a=Math.cos(n),i=Math.sin(n),s=Math.cos(t)*a,l=i,c=-Math.sin(t)*a;return{eye:[e[0],e[1],e[2]],target:[e[0]+s,e[1]+l,e[2]+c]}}};return o}function Y4(e,t){let n=e.lump(t);if(n.length<14)throw new Error(`${t}: too short to be a demo`);let r=n[0];if(r<104||r>109)throw new Error(`${t}: demo version ${r} unsupported (want 104-109)`);let o={name:t,version:r,skill:n[1],episode:n[2],map:n[3],deathmatch:n[4]!==0,respawnParm:n[5]!==0,fastParm:n[6]!==0,noMonsters:n[7]!==0,consolePlayer:n[8],playerInGame:[n[9]!==0,n[10]!==0,n[11]!==0,n[12]!==0],cmds:[]},a=13;for(;a<n.length&&n[a]!==128;){if(a+4>n.length)throw new Error(`${t}: truncated ticcmd at ${a}`);o.cmds.push({forwardMove:n[a]<<24>>24,sideMove:n[a+1]<<24>>24,angleTurn:n[a+2]<<8,buttons:n[a+3]}),a+=4}if(a>=n.length)throw new Error(`${t}: no DEMOMARKER \u2014 truncated`);return o}var No="retro",Zc="retro-upscale",E7="retro-pbr",L7="retro-upscaled-pbr",C7="christmas-retro",k7="christmas-upscaled",N7="christmas-retro-pbr",R7="christmas-upscaled-pbr",j4={id:No,label:"Retro",description:"Original indexed 1993 DOOM WAD textures and classic palette shading",order:0,textures:{mode:"wad",scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},I7={id:Zc,label:"Retro Upscale",description:"4x AI-upscaled WebP textures across all 901 WAD assets with classic shading",order:10,textures:{mode:"upscaled",manifestUrl:Yn,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},O7={id:E7,label:"Retro PBR",description:"Original DOOM textures with 1x normal/ORM/emissive maps and realtime Cook-Torrance PBR",order:20,textures:{mode:"wad",scale:1},materials:{mode:"pbr",manifestUrl:Ho,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},D7={id:L7,label:"Retro Upscaled PBR",description:"4x AI-upscaled textures with high-res normal/ORM/emissive maps and realtime PBR lighting",order:30,textures:{mode:"upscaled",manifestUrl:Yn,scale:4},materials:{mode:"pbr",manifestUrl:El,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},F7={id:C7,label:"Christmas Retro",description:"Holiday edition of Retro with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:40,textures:{mode:"wad",overlayManifestUrl:Nl,nearestFilter:!0,scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},U7={id:k7,label:"Christmas Upscaled",description:"Holiday edition of Retro Upscale with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:45,textures:{mode:"upscaled",manifestUrl:Yn,overlayManifestUrl:Rl,nearestFilter:!1,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},G7={id:N7,label:"Christmas Retro PBR",description:"Holiday edition of Retro PBR with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner",order:50,textures:{mode:"wad",overlayManifestUrl:Nl,nearestFilter:!0,scale:1},materials:{mode:"pbr",manifestUrl:Ho,overlayManifestUrl:yu,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},B7={id:R7,label:"Christmas Upscaled PBR",description:"Holiday edition of Retro Upscaled PBR with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner",order:55,textures:{mode:"upscaled",manifestUrl:Yn,overlayManifestUrl:Rl,nearestFilter:!1,scale:4},materials:{mode:"pbr",manifestUrl:El,overlayManifestUrl:Pu,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},H7=[j4,I7,O7,D7,F7,U7,G7,B7];function Ai(e){return e?.holiday?.theme==="christmas"}var W7=r0,zc=class{entries=new Map;listeners=new Set;nextSeq=0;constructor(t=[]){for(let n of t)this.register(n)}register(t){if(!t||typeof t.id!="string"||!W7.test(t.id))throw new Error(`Invalid render pack id: ${JSON.stringify(t?.id)}`);if(typeof t.label!="string"||!t.label.trim())throw new Error(`Render pack "${t.id}" must provide a non-empty label`);let n=this.entries.get(t.id);this.entries.set(t.id,{pack:t,seq:n?n.seq:this.nextSeq++}),this.emit()}unregister(t){let n=this.entries.delete(t);return n&&this.emit(),n}get(t){return this.entries.get(t)?.pack}has(t){return this.entries.has(t)}find(t){let n=t.trim().toLowerCase();if(!n)return;let r=this.entries.get(n);if(r)return r.pack;for(let{pack:o}of this.entries.values())if(o.label.trim().toLowerCase()===n)return o}list(t){let n=t?.includeHidden??!1;return[...this.entries.values()].filter(({pack:r})=>n||!r.hidden).sort((r,o)=>(r.pack.order??100)-(o.pack.order??100)||r.seq-o.seq).map(({pack:r})=>r)}resolveInitialPackId(t,n=No,r=null){let o=new URLSearchParams(t),a=o.get("pack");if(a!==null){let s=this.find(a);if(s)return s.id}let i=o.get("hd")??o.get("upscaled");if(i!==null&&this.has(Zc)){let s=i.trim().toLowerCase();if(s===""||s==="1"||s==="true"||s==="on")return Zc}return typeof r=="string"&&this.has(r)?r:this.has(n)?n:this.list({includeHidden:!0})[0]?.id??n}onChange(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(){let t=this.list({includeHidden:!0});for(let n of this.listeners)n(t)}};function V7(){return new zc(H7)}var cl=V7();function q4(e,t=cl){let n=t.get(No)??t.list({includeHidden:!0})[0]??j4,r=null,o="ready",a=null,i=0,s=new Set,l=()=>({activeId:n.id,activePack:n,pendingId:r,status:o,error:a}),c=()=>{let h=l();for(let d of s)d(h)},u=h=>h.materials?.liquidPbr??h.materials?.mode==="pbr",f=h=>{let d=h.textures?.mode==="upscaled",S=h.textures?.overlayManifestUrl,x=d||!!S;return e.upscaled?e.upscaled.setConfig?e.upscaled.setConfig({enabled:x,manifestUrl:d?h.textures?.manifestUrl??Yn:void 0,overlayManifestUrl:S,nearestFilter:h.textures?.nearestFilter??h.textures?.scale===1}):e.upscaled.setEnabled(d):Promise.resolve(!d)},p=h=>{let d=h.materials?.mode==="pbr";return e.pbr?e.pbr.setConfig({enabled:d,manifestUrl:h.materials?.manifestUrl,overlayManifestUrl:h.materials?.overlayManifestUrl}):Promise.resolve(!d)};async function m(h,d){e.upscaled&&await f(h),e.pbr&&await p(h),e.postProcess?.setWaterPbrEnabled(d)}async function b(h,d){let S=t.find(h);if(!S)return!1;let x=++i,g=n,A=e.postProcess?.isWaterPbrEnabled()??!1,D=S.textures?.mode==="upscaled",E=!!(S.textures?.overlayManifestUrl&&e.upscaled?.setConfig),T=S.materials?.mode==="pbr";if(D&&!e.upscaled)return r=null,o="error",a=`Render pack "${S.label}" is unavailable on this backend`,c(),!1;if(T&&!e.pbr)return r=null,o="error",a="Realtime PBR is unavailable on this backend",c(),!1;if(S.id===g.id&&o==="ready"&&!r)return e.postProcess&&d?.waterPbrOverride!==void 0&&e.postProcess.setWaterPbrEnabled(d.waterPbrOverride),!0;if(r=S.id,o="loading",a=null,c(),g.id!==S.id&&g.deactivate){try{await g.deactivate({renderer:e,pack:g,previousPack:g})}catch(ee){console.warn(`[render-pack] deactivate("${g.id}") failed:`,ee)}if(x!==i)return!1}let P=f(S),O=p(S),[F,q]=await Promise.all([P,O]);if(x!==i)return!1;if((D||E)&&!F||T&&!q)return await m(g,A),x!==i||(r=null,o="error",a=(D||E)&&!F?`Failed to load texture assets for "${S.label}"`:`Failed to load PBR maps for "${S.label}"`,c()),!1;if(S.activate){let ee=!1;try{ee=!!await S.activate({renderer:e,pack:S,previousPack:g})}catch(fe){console.warn(`[render-pack] activate("${S.id}") failed:`,fe),ee=!1}if(x!==i){if(ee&&S.deactivate)try{await S.deactivate({renderer:e,pack:S,previousPack:g})}catch{}return!1}if(!ee)return await m(g,A),x!==i||(r=null,o="error",a=`Failed to activate render pack "${S.label}"`,c()),!1}if(e.postProcess){let ee=d?.waterPbrOverride!==void 0?d.waterPbrOverride:Rd(u(g),u(S),e.postProcess.isWaterPbrEnabled());e.postProcess.setWaterPbrEnabled(ee)}return n=S,r=null,o="ready",a=null,c(),!0}async function v(){let h=t.list();if(h.length===0)return!1;let d=h.findIndex(x=>x.id===n.id),S=h[(d+1)%h.length];return b(S.id)}return{registry:t,get activeId(){return n.id},get activePack(){return n},get pendingId(){return r},get status(){return o},get error(){return a},list:h=>t.list(h),select:b,cycle:v,onChange(h){return s.add(h),()=>{s.delete(h)}}}}var Z7="The server is rate limiting this visitor (HTTP 429); please try again in a minute.";function X4(e,t,n,r){let o=r?.document??document,a=r?.assetGate??yr,i=r?.storage===void 0?It():r.storage,s=o.querySelector("#render-pack"),l=o.querySelector("#render-pack-status"),c=s?.closest(".c-pack")??null,u=null;if(!s){s=o.createElement("select"),s.id="render-pack",s.setAttribute("aria-label","Render Pack"),l=o.createElement("span"),l.id="render-pack-status",l.setAttribute("aria-live","polite");let v=o.querySelector("#toolbar");if(v){let h=o.createElement("span");h.className="c-pack",h.appendChild(o.createTextNode("render pack: ")),h.appendChild(s),h.appendChild(l),v.insertBefore(h,v.querySelector("#controls-btn")),c=h}else{let h=o.createElement("div");h.id="render-pack-ui",h.style.cssText="position:fixed;top:8px;right:8px;z-index:20;display:inline-flex;align-items:center;gap:6px;font:12px/1.3 monospace;color:#d8dce0;background:rgba(14,14,18,0.88);border:1px solid #444;border-radius:5px;padding:4px 8px;user-select:none;letter-spacing:0.01em;transition:background 120ms,border-color 120ms;";let d=o.querySelector("#controls-btn.ctrl-floating");d&&(h.style.top=`${Math.round(d.getBoundingClientRect().bottom)+6}px`);let S=o.createElement("label");S.htmlFor="render-pack",S.textContent="Render Pack:",S.style.cssText="color:#aeb5bd;white-space:nowrap;",s.style.cssText="font:inherit;color:#fff;background:#24262b;border:1px solid #555;border-radius:3px;padding:2px 6px;cursor:pointer;outline:none;",l.style.cssText="font-size:11px;color:#9ecbff;white-space:nowrap;display:none;",h.appendChild(S),h.appendChild(s),h.appendChild(l),o.body.appendChild(h),c=h,u=h}}let f=v=>{let h=v.filter(S=>!S.hidden);s.replaceChildren();for(let S of h){let x=o.createElement("option");x.value=S.id,x.textContent=S.label,x.title=S.description,s.appendChild(x)}let d=t.pendingId??t.activeId;h.some(S=>S.id===d)&&(s.value=d)},p=v=>{let h=v.pendingId??v.activeId;Array.from(s.options).some(x=>x.value===h)&&(s.value=h),s.dataset.state=v.status,s.dataset.pack=v.activeId;let S=v.status==="error"&&a.rateLimited;s.title=S&&v.error?`${v.error} \u2014 ${Z7}`:v.error??v.activePack.description,l&&(v.status==="loading"?(l.textContent="Loading...",l.style.color="#9ecbff",l.style.display=""):v.status==="error"?(l.textContent=S?"Rate limited":"Unavailable",l.style.color="#ff8b8b",l.style.display=""):(l.textContent="",l.style.display="none")),u&&(v.status==="loading"?(u.style.background="rgba(25,35,62,0.92)",u.style.borderColor="#58a6ff"):v.status==="error"?(u.style.background="rgba(85,24,24,0.92)",u.style.borderColor="#f85149"):v.activeId!==No?(u.style.background="rgba(18,62,36,0.92)",u.style.borderColor="#3fb950"):(u.style.background="rgba(14,14,18,0.88)",u.style.borderColor="#444"))};f(t.registry.list({includeHidden:!0})),t.registry.onChange(f),t.onChange(p),p({activeId:t.activeId,activePack:t.activePack,pendingId:t.pendingId,status:t.status,error:t.error});let m=c??s;m.addEventListener("mousedown",v=>v.stopPropagation()),m.addEventListener("pointerdown",v=>v.stopPropagation()),m.addEventListener("click",v=>v.stopPropagation()),s.addEventListener("keydown",v=>{v.stopPropagation(),v.key==="Escape"&&(s.blur(),e.focus())}),s.addEventListener("change",()=>{let v=s.value;s.blur(),e.focus(),a.reset(),t.select(v).then(h=>{if(h){n?.(`RENDER PACK: ${t.activePack.label.toUpperCase()}`),ls(t.activeId,i),r?.onUserSelect?.(t.activeId);let d=new URLSearchParams(location.search);d.delete("hd"),d.delete("upscaled"),t.activeId===No?d.delete("pack"):d.set("pack",t.activeId);let S=d.toString();history.replaceState(null,"",S?`?${S}`:location.pathname)}else n?.(a.rateLimited?"RENDER PACK RATE LIMITED - RETRY SHORTLY":"RENDER PACK UNAVAILABLE")})});let b=t.registry.resolveInitialPackId(location.search,No,M1(i));if(b!==t.activeId){let v=Pc(location.search,yc(i));t.select(b,v!==null?{waterPbrOverride:v}:void 0)}return s}var ul=new Stats;ul.showPanel(1);document.body.appendChild(ul.dom);var K7="E1M1",$4=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Kc=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};async function Q4(e,t,n){let r=K4(),o=q4(n,cl),i=g4(location.search).greeting,s=!1,l="";function c(){let _=o.activePack,L=Ai(_),Pe=!!(_.holiday?.retroStyle??_.textures?.scale===1);n.setChristmasMode?.(L,Pe);let se=b4(L&&(_.holiday?.menuGreeting??!0),i);s=se.visible;let y=se.visible?`${se.text}|${Pe?"retro":"upscaled"}`:"";if(y!==l)if(l=y,se.visible&&typeof document<"u"){let K=v4(se.text,Pe?"retro":"upscaled");n.setHolidayBanner?.(K,Pe)}else n.setHolidayBanner?.(null,!1)}let u=new Float32Array(ln*4),f=new Float32Array(ln*4),p=fu(t),m=Ga(t),b=h1(),v=x1(),h=d4(),d=t.checkNumForName("HELP2")>=0,S=t.checkNumForName("MAP01")>=0,x=t.checkNumForName("E2M1")<0&&!S,g=Qd(t),A=_=>t.checkNumForName(_)>=0,D=1024,E=new Float32Array(D*6),T=!!n.postProcess;function P(_,L){let Pe=Hl(t,_.map,p,T);return Rs(new Set(p.keys()),_.map.sideDefs),L&&U3(L),n.setLevel(Pe,_.sim.sectors.length),{level:_,geo:Pe}}function O(_,L,Pe,se={}){let y=ed(t,_,L,Pe,se);return P(y)}let F=2,q=0,ee=!1,fe=!0,ne=!1,V=new es,C=O(K7,F);h.reset(C.level.player);function R(_){q++,C=_,Ft=null,$=!1,Se=!1,h.reset(_.level.player),n.automap.resetLevel(),Ha(_.level.map.name),_.level.player.mo&&lo(_.level.player.mo),_.level.player.autoAim=fe,_.level.player.pitch=0,V.clearAccumulators(),zo($d(_.level.map.name),!0)}let M="title",X=new ol(performance.now()),be="",pe=new URLSearchParams(location.search),Ie=pe.has("magenta"),Z=pe.has("playerpos"),oe=!1,xe=-1,N="TITLEPIC",re=0,me=null,Oe=0;function Fe(_,L){n.automap.stop(),N=_,re=L,M="title",Ha(),_==="TITLEPIC"&&zo(jd(A),!1)}function Ze(_){me=Y4(t,`DEMO${_}`),Oe=0,R(O(`E${me.episode}M${me.map}`,me.skill,void 0,{fastMonsters:me.fastParm,respawnMonsters:me.respawnParm,noMonsters:me.noMonsters})),C.level.player.autoAim=!0,C.level.player.pitch=0,M="attract"}function ye(){xe=(xe+1)%6;let _=Gd(xe,d);_.kind==="page"?Fe(_.name,_.tics):Ze(_.num)}let k="",W=!1,$=!1,Se=!1,ce=_=>(parseInt(_.slice(3),10)||1)-1;function Le(_){n.automap.stop();let L=C.level.player,Pe=C.level.map.name;/^E\dM9$/i.test(Pe)&&(ee=!0),k=m1(Pe,_),b.start({last:ce(Pe),next:ce(k),kills:Xi(L.killCount,C.level.totalKills),items:Xi(L.itemCount,C.level.totalItems),secret:Xi(L.secretCount,C.level.totalSecret),time:Math.floor(dn()/35),par:f1(Pe),episodeEnd:/M8$/i.test(Pe)&&!_,didsecret:ee}),X.setUserPaused(!1,performance.now()),M="intermission",Sn(),Ha(),zo(qd(A),!0)}function je(){X.setUserPaused(!1,performance.now()),Ht(),R(O(C.level.map.name,F)),M="play",X.clock.freeze(performance.now())}let _e=!1,B="",U=["webgpu-doom console. try: god, noclip, warp E1M3, give, kill"];function ae(_){let L=_.trim().toLowerCase();if(!L)return;U.push(`> ${L}`);let[Pe,se]=L.split(/\s+/),y=C.level.player;switch(Pe){case"god":y.cheatGod=!y.cheatGod,y.cheatGod&&(y.health=Math.max(y.health,100),y.mo&&(y.mo.health=y.health)),U.push(`god mode ${y.cheatGod?"ON":"off"}`);break;case"noclip":y.cheatNoClip=!y.cheatNoClip,y.mo&&(y.mo.flags=y.cheatNoClip?y.mo.flags|Y.MF_NOCLIP:y.mo.flags&~Y.MF_NOCLIP),U.push(`noclip ${y.cheatNoClip?"ON":"off"}`);break;case"warp":case"map":{let K=(se??"").toUpperCase();/^E\dM\d$/.test(K)&&t.checkNumForName(K)>=0?(X.setUserPaused(!1,performance.now()),R(O(K,F,y)),M="play",X.clock.freeze(performance.now()),U.push(`warped to ${K}`)):U.push(`no such map: ${se}`);break}case"give":for(let K=0;K<te.wp_nochange;K++)ba(t,K)&&(y.weaponOwned[K]=!0);y.ammo=y.maxAmmo.map(K=>K);for(let K=0;K<6;K++)y.cards[K]=!0;y.armorPoints=200,y.armorType=2,U.push("gave all weapons, ammo, keys, armour");break;case"kill":{let K=0;for(let Ye of C.level.sim.sectors)for(let Ae=Ye.thingList;Ae;Ae=Ae.snext)Ae.flags&Y.MF_COUNTKILL&&Ae.health>0&&(Ae.health=0,lc(null,Ae),K++);U.push(`killed ${K} monsters`);break}case"skill":{let K=parseInt(se??"2",10);F=Number.isNaN(K)?2:Math.max(0,Math.min(4,K)),U.push(`skill = ${F} (applies on next level load)`);break}case"freecam":{let K=y.mo;K&&(r.toggle([K.x/65536,y.viewZ/65536,Kt(K.y/65536)],K.angle/4294967296*Math.PI*2),r.active&&document.pointerLockElement!==e&&e.requestPointerLock()),U.push(`free camera ${r.active?"ON \u2014 WASD move, mouse look, Q/E down/up, Shift fast":"off"}`),_e=!1;break}case"pack":case"renderpack":{let K=L.slice(Pe.length).trim();if(!K){let Ae=o.list().map(Je=>Je.id).join(", ");U.push(`render pack: ${o.activeId} [${Ae}]`);break}if(K==="next"||K==="cycle"){o.cycle().then(Ae=>{for(Ae&&Cn(),U.push(Ae?`render pack: ${o.activePack.label}`:o.error??"render pack failed");U.length>6;)U.shift()}),U.push("switching render pack...");break}let Ye=o.registry.find(K);if(!Ye){let Ae=o.list().map(Je=>Je.id).join(", ");U.push(`unknown pack: ${K} [${Ae}]`);break}o.select(Ye.id).then(Ae=>{for(Ae&&Cn(),U.push(Ae?`render pack: ${o.activePack.label}`:o.error??"render pack failed");U.length>6;)U.shift()}),U.push(`loading render pack ${Ye.label}...`);break}case"greeting":{let K=_.trim().slice(Pe.length).trim();i=K?Co(K):null,c(),U.push(i?`holiday greeting: ${i}`:"holiday greeting reset to default");break}default:U.push(`unknown: ${Pe}`)}for(;U.length>6;)U.shift()}let Me="",G="",ie=0,le=4e3;function he(_,L=!1){!L&&!$e||(Me=_,G=_,ie=le)}let ve=null,Te=rd(),we=0,$e=!0,tt=7,ke=!0,He=new Hs,Qe=null,Ct=!1,rn=()=>({alwaysRun:He.alwaysRun,mouseSens:V.sensitivity,mouseMove:V.mouseMove,verticalLook:V.verticalLook,invertMouseY:V.invertY,autoAim:fe,crosshair:ne});function vt(_){He.setAlwaysRun(_.alwaysRun),V.setSensitivity(_.mouseSens),_.verticalLook?V.setVerticalLook(!0):V.setMouseMove(_.mouseMove),V.setInvertY(_.invertMouseY),fe=_.autoAim,ne=_.crosshair,M!=="attract"&&(C.level.player.autoAim=fe),C.level.player.pitch=0}function Dt(){Ct&&T1(rn())}let Zn=A1();vt(Zn);let ot=F1(),Bt=I1(location.search),br=()=>Bt??ot.mode;function hn(){Ct&&U1(ot)}let zt=new Zs,mt=Wm({mode:br()}),zn=L1();n.automap.setFollowMode(zn.followMode),n.automap.setGrid(zn.grid);function Ur(){let _={followMode:n.automap.followMode,grid:n.automap.grid};_.followMode===zn.followMode&&_.grid===zn.grid||(zn=_,C1(_))}function Cn(){ls(o.activeId),n.postProcess&&Ys(n.postProcess.isWaterPbrEnabled())}function ro(_,L){if(M!=="play"||C.level.player.state!==xa||C.level.player.health<=0)return!1;let Pe=od(C.level,F,L);return sd(Te,_,Pe)?(C.level.player.message="GAME SAVED.",!0):!1}function Io(_){let L=ld(Te,_,t);if(!L)return!1;try{let Pe=ad(t,L);return F=Pe.skill,me=null,oe=!1,Se=!1,$=!1,X.setUserPaused(!1,performance.now()),Ht(),n.automap.active&&n.automap.toggle(),R(P(Pe.level,Pe.buttons)),M="play",X.clock.freeze(performance.now()),Me="",ie=0,we++,!0}catch{return!1}}let ge=new nl({newGame:(_,L=1)=>{F=_,ee=!1,me=null,X.setUserPaused(!1,performance.now()),Ht(),R(O(`E${L}M1`,F)),M="play",X.clock.freeze(performance.now()),ge.close()},onActiveChange:_=>{let{shouldExitPointerLock:L,shouldClearInput:Pe}=X.onMenuActiveChange(_,performance.now());Pe&&Ht(),L&&Sn(),_||He.clearMouse()},endGame:()=>{ee=!1,X.setUserPaused(!1,performance.now()),Ht(),me=null,Sn(),xe=-1,ye()},quitGame:()=>{ee=!1,X.setUserPaused(!1,performance.now()),Ht(),me=null,Sn(),l1(),xe=-1,ye(),t.checkNumForName("ENDOOM")>=0&&(ve?.(),ve=Wd(t.lump("ENDOOM"),()=>{ve=null,xe=-1,ye()}))},isInGame:()=>M==="play"||M==="intermission"||M==="finale",hasEpisode:_=>t.checkNumForName(`E${_}M1`)>=0,hasLump:_=>t.checkNumForName(_)>=0,setSfxVolume:_=>g.setSfxVolume(_),setMusicVolume:_=>g.setMusicVolume(_),setScreenSize:_=>{tt=_,ke=_<8},setStatusBar:_=>{ke=_},setMessages:_=>{$e=_},setGamma:_=>n.setGamma(_),setMouseSens:_=>{V.setSensitivity(_),Qe?.sync(),Dt()},showMessage:(_,L)=>he(_,L),onOptionsChange:_=>H1(_),canSave:()=>M==="play"&&C.level.player.state===xa&&C.level.player.health>0,getSaveSlots:()=>id(Te).map(_=>_?.description??null),saveGame:(_,L)=>ro(_,L),loadGame:_=>Io(_),onOpen:()=>{Ht(),Sn()},useHolidayBanner:()=>s},{...B1(),mouseSens:Zn.mouseSens});Qe=w4(e,{getState:rn,setAlwaysRun:_=>{He.setAlwaysRun(_),Qe?.sync(),Dt()},setMouseSens:_=>{V.setSensitivity(_),ge.syncMouseSens(V.sensitivity),Qe?.sync(),Dt()},setMouseMove:_=>{V.setMouseMove(_),V.verticalLook||(C.level.player.pitch=0),Qe?.sync(),Dt()},setVerticalLook:_=>{V.setVerticalLook(_),V.verticalLook||(C.level.player.pitch=0),Qe?.sync(),Dt()},setInvertMouseY:_=>{V.setInvertY(_),Qe?.sync(),Dt()},setAutoAim:_=>{fe=_,M!=="attract"&&(C.level.player.autoAim=_),Qe?.sync(),Dt()},setCrosshair:_=>{ne=_,Qe?.sync(),Dt()},resetDefaults:()=>{vt({...ss}),ge.syncMouseSens(V.sensitivity),ot={...cs},Bt=null,mt.setMode(ot.mode),on.applyPrefs(ot),Qe?.sync(),Dt(),hn()},touch:{getState:()=>({...ot}),getStatus:()=>({active:mt.isActive(),urlOverride:Bt}),setMode:_=>{Bt=null,ot={...ot,mode:_},mt.setMode(_),Qe?.sync(),hn()},setOpacity:_=>{ot={...ot,opacity:_},on.applyPrefs(ot),Qe?.sync(),hn()},setLeftHanded:_=>{ot={...ot,leftHanded:_},on.applyPrefs(ot),Qe?.sync(),hn()}}});let Oo=_=>ba(t,_),on=bd(e,{touchInput:zt,isForcedOn:()=>mt.isForcedOn(),notifyTouchActivity:()=>mt.notifyTouchActivity(),unlockAudio:()=>g.unlock(),addLookDelta:(_,L)=>{M!=="play"||ge.active||_e||r.active||oe||X.isPaused(M,ge.active)||C.level.player.state===Ot||zt.addLookDelta(_,L,V.sensitivity,V.verticalLook,V.invertY)},openMenu:()=>{ge.active||ge.open()},toggleMenu:()=>{ge.active?ge.key("Escape",void 0,n.patchOf):ge.open()},sendMenuKey:(_,L)=>{ge.key(_,L,n.patchOf),ge.active&&(Ft=null)},menuPointerDown:(_,L)=>{ge.pointerDown(_,L,0,n.patchOf)},menuPointerDrag:(_,L)=>{ge.pointerDrag(_,L,n.patchOf)},commitSaveName:_=>{ge.commitSaveString(_,n.patchOf)},cancelSaveName:()=>{ge.cancelSaveString()},toggleAutomap:()=>{M==="play"&&!ge.active&&!_e&&C.level.player.state!==Ot&&n.automap.toggle()},automapKey:(_,L)=>{if(n.automap.key(_,L,!1)){let Pe=n.automap.consumeMessage();Pe&&(C.level.player.message=Pe),Ur()}},automapPan:(_,L)=>{n.automap.panByNdc?.(_,L)},automapZoom:_=>{n.automap.zoomByFactor?.(_)},selectWeaponSlot:_=>{M!=="play"||ge.active||_e||r.active||C.level.player.state===Ot||_>=0&&_<=6&&(Ft=_)},cycleWeapon:_=>{if(M!=="play"||ge.active||_e||r.active||C.level.player.state===Ot)return;let L=md(C.level.player,_,Oo,x);L!==null&&(Ft=L)},advanceScreen:()=>{(M==="intermission"||M==="finale")&&($=!0)},respawnPlayer:()=>{M==="play"&&C.level.player.state===Ot&&!ge.active&&!_e&&(Se=!0)},toggleSettings:()=>{Qe&&(Qe.isOpen()?Qe.close(!1):Qe.open())}});on.applyPrefs(ot),on.setActive(mt.isActive()),mt.onChange(_=>{on.setActive(_),Qe?.sync()}),Ct=!0;let Ft=null;function Ht(){He.clearHeld(),V.clearAccumulators(),on.clearHeld(),zt.clearHeld(),Ft=null,r.clearKeys(),n.automap.clearHeldKeys()}function Sn(){document.pointerLockElement===e&&(X.markProgrammaticUnlock(),document.exitPointerLock())}let Gr={warp:(_,L)=>{let Pe=`E${_}M${L}`;return t.checkNumForName(Pe)<0?!1:(n.automap.active&&n.automap.toggle(),X.setUserPaused(!1,performance.now()),R(O(Pe,F)),M="play",X.clock.freeze(performance.now()),be!==""&&!oe&&n.requestWipe(),be=`${M}:${C.level.map.name}:${N}`,C.level.player.message="Changing Level...",!0)},music:_=>t.checkNumForName(_)<0?!1:(zo(_,!0),!0),revealMap:()=>n.automap.cheatCycle(),skill:()=>F,weaponAvailable:_=>ba(t,_)};addEventListener("keydown",_=>{if(Qr(_.target))return;if(_.metaKey||rc(_.code)){Ht();return}if(_.ctrlKey&&_.code!=="ControlLeft"&&_.code!=="ControlRight"||Bd(_))return;if(g.unlock(),_.repeat&&(_.code==="Escape"||_.code==="Pause"||_.code==="Backquote")){_.preventDefault();return}if(_.code==="Backquote"&&!ge.isTyping()&&!ge.hasMessage()){_e=!_e,B="",_e&&(Ht(),Sn()),_.preventDefault();return}if(_e){if(_.code==="Enter"&&_.repeat){_.preventDefault();return}_.code==="Enter"?(ae(B),B=""):_.code==="Backspace"?B=B.slice(0,-1):_.code==="Escape"?_e=!1:_.key.length===1&&(B+=_.key),_.preventDefault();return}if(_.code==="Escape"&&ge.active&&X.shouldSuppressDuplicateEscape(performance.now())){_.preventDefault();return}if(ge.messageText!==null&&_.repeat){_.preventDefault();return}if(ge.key(_.code,_.key,n.patchOf)){ge.active&&(Ft=null),_.preventDefault();return}if(ge.active)return;if(M==="attract"||M==="title"){if(js(_.code))return;_.repeat||ge.open(),_.preventDefault();return}if(_.code==="Pause"&&X.toggleUserPause(M,ge.active,performance.now())){Ht(),_.preventDefault();return}if((M==="intermission"||M==="finale")&&(Dm.has(_.code)||M==="finale"&&_.code==="KeyE")){_.repeat||($=!0),_.preventDefault();return}if(r.key(_.code,!0)){_.preventDefault();return}if(X.isPaused(M,ge.active))return;if(M==="play"&&C.level.player.state===Ot&&Fm.has(_.code)){_.repeat||(Se=!0),_.preventDefault();return}if(M==="play"&&_.code==="Tab"){_.repeat||n.automap.toggle(),_.preventDefault();return}if(M==="play"&&!_.repeat&&!r.active&&!_.altKey&&!_.ctrlKey&&!_.metaKey){let Pe=Gm(_.key,_.code);Pe&&N4(Pe,C.level.player,Gr)}if(n.automap.key(_.code,!0,_.repeat)){let Pe=n.automap.consumeMessage();Pe&&(C.level.player.message=Pe),Ur(),_.preventDefault();return}if(M==="play"&&(_.code==="Minus"||_.code==="NumpadSubtract")){ge.adjustScreenSize(-1),_.preventDefault();return}if(M==="play"&&(_.code==="Equal"||_.code==="NumpadAdd")){ge.adjustScreenSize(1),_.preventDefault();return}if(M==="play"&&(_.code==="Enter"||_.code==="NumpadEnter")&&!_.repeat){G&&(Me=G,ie=le),_.preventDefault();return}let L=Im(_,{mode:M,menuActive:ge.active,consoleOpen:_e,freeCamActive:r.active,playerDead:C.level.player.state===Ot});L!==null&&(Ft=L,_.preventDefault()),He.keyDown(_.code),(Um.has(_.code)||nc(_,"keydown"))&&_.preventDefault()}),addEventListener("keyup",_=>{if(rc(_.code)){Ht();return}n.automap.key(_.code,!1),r.key(_.code,!1),He.keyUp(_.code),!Qr(_.target)&&nc(_,"keyup")&&_.preventDefault()}),document.addEventListener("visibilitychange",()=>{document.hidden&&Ht()});let ct=_=>xi(_.clientX,_.clientY,e.getBoundingClientRect(),ke);e.addEventListener("mousemove",_=>{if(!ge.active||mt.wasRecentTouch()||mt.isActive())return;let[L,Pe]=ct(_);ge.pointerMove(L,Pe,n.patchOf)}),e.addEventListener("mousedown",async _=>{if(!(mt.wasRecentTouch()||mt.isActive())){if(Qr(document.activeElement)&&document.activeElement.blur(),g.unlock(),ge.active){let[L,Pe]=ct(_);ge.pointerDown(L,Pe,_.button,n.patchOf);return}if(!_e){if(M==="intermission"||M==="finale"){$=!0;return}if(M==="title"||M==="attract"){ge.open();return}if(_.button===2&&M==="play"&&C.level.player.state===Ot){Se=!0,document.pointerLockElement===e&&He.setMouseButton(2,!0);return}if(!(X.isPaused(M,ge.active)&&!r.active)){if(document.pointerLockElement!==e){try{await e.requestPointerLock({unadjustedMovement:!0})}catch{e.requestPointerLock()}return}X.isPaused(M,ge.active)||He.setMouseButton(_.button,!0)}}}}),addEventListener("mouseup",_=>{He.setMouseButton(_.button,!1)}),e.addEventListener("contextmenu",_=>_.preventDefault()),document.addEventListener("pointerlockchange",()=>{let _=document.pointerLockElement===e,L=X.handlePointerLockChange(_,{mode:M,menuActive:ge.active,consoleOpen:_e},performance.now());(L.shouldClearInput||!_)&&Ht(),L.shouldExitPointerLock&&document.exitPointerLock(),L.shouldOpenMenu&&ge.open()}),addEventListener("blur",()=>Ht()),addEventListener("mousemove",_=>{if(!ge.active&&document.pointerLockElement===e&&!(ge.active||_e)){if(r.active){if(Math.abs(_.movementX)>Ws||Math.abs(_.movementY)>Ws)return;r.mouse(_.movementX,_.movementY);return}M!=="play"||X.isPaused(M,ge.active)||oe||C.level.player.state!==Ot&&V.onMouseMove(_.movementX,_.movementY)}});function xr(){let _=C.level.player,L=_.cmd;if(r.active&&(Ft=null),He.buildTicCmd(L,r.active,0),r.active){V.clearAccumulators();return}Ft!==null&&(L.buttons|=Om(Ft),Ft=null);let Pe=V.drainTic(An),se=zt.drainTic({alwaysRun:He.alwaysRun,mouseSens:V.sensitivity,verticalLook:V.verticalLook,invertMouseY:V.invertY,maxForward:An});He.isStrafeHeld()?L.sideMove=Math.max(-An,Math.min(An,L.sideMove-Math.round(Pe.angleTurn/4))):L.angleTurn=Math.max(-32768,Math.min(32767,L.angleTurn+Pe.angleTurn)),L.angleTurn=Math.max(-32768,Math.min(32767,L.angleTurn+se.angleTurn)),L.forwardMove=Math.max(-An,Math.min(An,L.forwardMove+Pe.forwardMove+se.forwardMove)),L.sideMove=Math.max(-An,Math.min(An,L.sideMove+se.sideMove)),se.fire&&(L.buttons|=Gs),se.use&&(L.buttons|=mi),V.verticalLook?_.pitch=co(_.pitch+Pe.pitchDelta+se.pitchDelta):_.pitch=0}function oo(){return ju(C.level.sim.sectors,C.level.map.sectors)}function kn(){C.geo=Hl(t,C.level.map,p,T),n.updateGeometry(C.geo)}let vr=new Set;function Br(_,L){return $u(C.level.sim.sectors,m,t,Pe=>n.spriteLayerOf(Pe),_,L,E,D,(Pe,se)=>{vr.has(Pe)||(vr.add(Pe),console.warn(`sprite lump ${se} has no atlas layer \u2014 frame will not draw`))})}let ar=()=>{n.resize(),on.clearHeld()};addEventListener("resize",ar),addEventListener("orientationchange",ar),window.visualViewport?.addEventListener("resize",()=>n.resize());let Kn=0,Nn=0,_t=new Float32Array(0),pt=new Uint32Array(0),Ut=_=>{ul.begin();try{$t(_)}finally{ul.end(),requestAnimationFrame(Ut)}},Xt=!1,$t=_=>{let L=X.isPaused(M,ge.active);L!==Xt&&(Xt=L,L?i1():s1());let Pe=X.isSimFrozen({mode:M,menuActive:ge.active,melting:n.isMelting(),devFrozen:oe}),se=X.clock.beginFrame(_,Pe),y=C.level.player;if(y.message&&(he(y.message,!1),y.message=""),!X.isPaused(M,ge.active)&&!n.isMelting()&&ie>0&&(ie-=se),!n.isMelting())for(Kn+=se;Kn>=no;)Kn-=no,ge.tick();if(Pe)if(M==="finale"&&!ge.active&&!X.isToolbarPaused()&&!n.isMelting()){for($&&($=!1,v.advance()),Nn+=se;Nn>=no;)Nn-=no,v.tick();if(v.consumeWipe()&&n.requestWipe(),v.done){Nn=0,xe=-1,ye();return}}else Nn=0;else if(M==="intermission"){for($&&($=!1,b.advance());X.clock.hasTic();)X.clock.consumeTic(),b.tick();if(b.done){if(W){let Ne=/^E(\d)M/i.exec(C.level.map.name),ut=Ne?parseInt(Ne[1],10):1;W=!1,v.start({episode:ut,shareware:x}),M="finale",Ha(),zo(Xd(A),!0)}else R(O(k,F,y)),M="play";return}}else for(;X.clock.hasTic();){if(M==="title"){if(X.clock.consumeTic(),--re<=0){ye();return}continue}if(M==="attract"){if(!me||Oe>=me.cmds.length){ye();return}let ut=me.cmds[Oe++];y.cmd.forwardMove=ut.forwardMove,y.cmd.sideMove=ut.sideMove,y.cmd.angleTurn=ut.angleTurn,y.cmd.buttons=ut.buttons,y.mo&&lo(y.mo),ac([y]),y.mo&&lo(y.mo),h.tick(y),X.clock.consumeTic();continue}if(oe){X.clock.drain();break}if(y.mo&&lo(y.mo),xr(),ac([y]),y.mo&&lo(y.mo),h.tick(y),n.automap.active?n.automap.tick():y.mo&&Z4(y.mo),X.clock.consumeTic(),y.state===Ot&&Se){Se=!1,je();return}let Ne=C.level.exitRequested();if(Ne){Le(Ne==="secret"),W=/M8$/.test(C.level.map.name)&&Ne==="normal",X.clock.drain();break}}let K=D3(),Ye=W3();(M==="play"||M==="attract")&&(oo()||K||Ye)&&kn();let Ae=y.mo;lo(Ae);let Je=Ae.x/65536,St=y.viewZ/65536,Qt=Ae.angle/4294967296*Math.PI*2,Ra=M==="attract"?0:co(y.pitch),Ia=Math.cos(Ra),Li=Math.sin(Ra),an=[Je,St,Kt(Ae.y/65536)],w=[Math.cos(Qt)*Ia,Li,Kt(Math.sin(Qt))*Ia],Q=[an[0]+w[0],an[1]+w[1],an[2]+w[2]];if(r.active){!ge.active&&!_e&&r.update(se/1e3);let Ne=r.view();an=Ne.eye,Q=Ne.target,w=Kc([Q[0]-an[0],Q[1]-an[1],Q[2]-an[2]])}let z=Zi(n.width,n.height,ke),Ce=n.clipZeroToOne?Zl(z.tanHalfX,z.tanHalfY,8,2e4):zl(z.tanHalfX,z.tanHalfY,8,2e4),Ee=Yl(Ce,Kl(an,Q,[0,1,0])),Ue=y.powers[0],We=y.powers[5],Ge=-1;Ue?Ge=Ue>128||Ue&8?32:-1:We&&(Ge=We>128||We&8?1:-1);let De=M==="play"||M==="attract"?e1(y):0,Ve=C.level.sim;_t.length!==Ve.sectors.length&&(_t=new Float32Array(Ve.sectors.length));for(let Ne=0;Ne<Ve.sectors.length;Ne++)_t[Ne]=Ve.sectors[Ne].lightLevel;if(pt.length!==C.geo.textures.length){pt=new Uint32Array(C.geo.textures.length);for(let Ne=0;Ne<pt.length;Ne++)pt[Ne]=Ne}C.geo.anims.length&&gu(C.geo.anims,dn(),pt);let et=Kc($4(w,[0,1,0])),nt=$4(et,w),Nt=Uu(an,w,et,nt,z.tanHalfX,z.tanHalfY);n.postProcess?.setCamera(an,et,nt,w,z.tanHalfX,z.tanHalfY,z.viewOffsetY,z.viewScaleY);let Ci=r.active?-1:Ae.sector?.index??-1,pl=(M==="play"||M==="attract")&&!n.automap.active&&Gu(Nt,C.geo.liquidBounds,Ve.source.reject,Ve.sectors.length,Ci);if(n.postProcess?.setLiquidVisible?.(pl),n.pbr?.enabled&&n.setPbrLighting&&(M==="play"||M==="attract")){let Ne=Ai(o.activePack)?{strandLights:o.activePack.holiday?.wallLights??!0?C.geo.christmas.wallLights.strandLights:void 0,holidayMonsters:!0}:void 0,ut=Hu(Ve,y,C.geo.staticLights,an,Kc(w),_*.001,u,f,Nt,Ci,Ne);n.setPbrLighting(an,u,f,ut,_*.001,Qt,(Ae.sector?.lightLevel??200)/255,y.extraLight)}let{opaqueCount:ki,fuzzCount:Ni}=Br(Ae.x,Ae.y);n.automap.active&&n.automap.prepare(Ve.lines,Ae,(function*(){for(let Ne of Ve.sectors){let ut=Ne.thingList;for(;ut;)Wl(ut)&&(yield ut),ut=ut.snext}})(),z.vpAspect,y.powers[4]>0,ke,Ve.source.blockMap.originX,Ve.source.blockMap.originY);let Do=`${M}:${q}:${C.level.map.name}:${N}:${v.stage}:${we}`;if(Do!==be&&(be!==""&&!oe&&n.requestWipe(),be=Do,ie=0,M==="play"&&(G="")),n.beginFrame(Ie),n.setViewport(z.vpX,z.vpY,z.vpW,z.vpH,z.hudScaleX,z.hudScaleY,dn()),n.hudBeginFrame(),M==="play"||M==="attract"){let Ne=Fd(tt);if(n.automap.active)n.drawAutomap();else{Ne.bordered&&(n.drawHud(Ud(Ne,n.patchOf,S),De),n.setViewRect(Ne.x,Ne.y,Ne.w,Ne.h));let ut=Ne.bordered?n.width*z.hudScaleX*(Ne.w/320)/Math.max(1,n.height*z.hudScaleY*(Ne.h/200)):z.vpAspect,Gn=z.tanHalfX,Rt=Ne.bordered?Gn/(ut*1.2):z.tanHalfY,sn=Ne.bordered?Yl(n.clipZeroToOne?Zl(Gn,Rt,8,2e4):zl(Gn,Rt,8,2e4),Kl(an,Q,[0,1,0])):Ee;n.drawWorld(sn,De,Ge,y.extraLight,_t,pt),Ie||n.drawSky(sn,et,nt,w,Gn,Rt,C.geo.skyLayer,De),ki+Ni>0&&n.drawSprites(E,ki,Ni,et,dn()),Ai(o.activePack)&&n.drawChristmasEffects&&n.drawChristmasEffects(sn,et,nt,_*.001,{wallLights:o.activePack.holiday?.wallLights??!0,outdoorSnow:o.activePack.holiday?.outdoorSnow??!0,retroStyle:o.activePack.holiday?.retroStyle??!1});let _r=[];for(let ap of[Mn,hr]){let iu=y.psprites[ap],su=s4(iu.state);if(su){let Oa=n1(y,iu,ke,Ge);_r.push({name:su,x:Oa.x,y:Oa.y,sid:7,cmapRow:Oa.cmapRow,fuzz:Oa.fuzz,clipBottom:Oa.clipBottom})}}n.drawHud(_r,De),Bc({enabled:ne,mode:M,menuActive:ge.active,automapActive:n.automap.active,consoleOpen:_e,freeCamActive:r.active,playerDead:y.state===Ot})&&n.drawHud([C4(Ba,Ne.x+Ne.w/2,Ne.y+Ne.h/2)],0),Ne.bordered&&n.resetViewRect()}if(ke&&n.drawHud(h.build(y,z.hudScaleX),De),n.automap.active){let ut=n.automap.hudQuads(n.patchOf,C.level.map.name,ke);ut.length&&n.drawHud(ut,0)}if(Z&&y.mo){let ut=y.mo,Gn=Math.round((ut.angle>>>0)/4294967296*360)%360;n.drawHud(Ln(n.patchOf,`X ${ut.x>>16} Y ${ut.y>>16} A ${Gn}`,4,4),De)}if(X.showPauseBanner(M,ge.active)){let ut=n.patchOf.get("M_PAUSE")?.width??68,Gn=Ne.bordered?Ne.x+(Ne.w-ut>>1):320-ut>>1,Rt=n.automap.active?4:Ne.bordered?Ne.y+4:4;n.drawHud([{name:"M_PAUSE",x:Gn,y:Rt}],0)}}if(M==="intermission"&&n.drawHud(b.draw(n.patchOf),0),M==="title"&&n.drawHud([{name:N,x:0,y:0}],0),M==="finale"&&n.drawHud(v.draw(n.patchOf),0),ie>0&&n.drawHud(Ln(n.patchOf,Me,0,0),De),n.drawHud(ge.build(n.patchOf),De),_e){let Ne=[];U.forEach((ut,Gn)=>Ne.push(...Ln(n.patchOf,ut,4,4+Gn*10))),Ne.push(...Ln(n.patchOf,`>${B}_`,4,4+U.length*10)),n.drawHud(Ne,0)}if(n.present(se),mt.isActive()){let Ne;ge.isTyping()?Ne="save-typing":ge.hasMessage()?Ne=ge.modalNeedsInput?"modal-yn":"modal-ok":ge.isReadPage?Ne="read":ge.active?Ne="menu":M==="title"||M==="attract"?Ne="title":M==="intermission"||M==="finale"?Ne="advance":M==="play"&&y.state===Ot?Ne="dead":M==="play"&&n.automap.active?Ne="automap":Ne="play";let ut=y.pendingWeapon!==Pn?y.pendingWeapon:y.readyWeapon;on.sync({screen:Ne,running:zt.isRunning(He.alwaysRun),automapActive:n.automap.active,automapFollow:n.automap.followMode,automapGrid:n.automap.grid,automapBig:n.automap.bigState,statusBarVisible:ke,activeWeapon:ut,weaponSlots:dd(y,Oo,x,S),mapName:C.level.map.name,saveSlot:ge.activeSaveSlot,saveString:ge.activeSaveString,saveSlotOccupied:ge.activeSaveSlotOccupied,settingsOpen:Qe?.isOpen()??!1})}};ye(),requestAnimationFrame(Ut),o.onChange(()=>c()),X4(e,o,_=>{$e&&M==="play"&&(Me=_,ie=le)},{onUserSelect:()=>Cn()}),c(),globalThis.__game={togglePause(){return X.toggleToolbarPause(performance.now())},setPaused(_){X.setToolbarPause(_,performance.now())},isPaused(){return X.isPaused(M,ge.active)},getRenderPack(){return o.activeId},setRenderPack(_){return o.select(_)},listRenderPacks(){return o.list().map(({id:_,label:L,description:Pe})=>({id:_,label:L,description:Pe}))},renderPackStatus(){return o.status},isChristmasPackActive(){return Ai(o.activePack)},getHolidayGreeting(){return i},setHolidayGreeting(_){return i=_?Co(_):null,c(),i},isHolidayBannerActive(){return s},isPbrEnabled(){return!!n.pbr?.enabled},isWaterPbrEnabled(){return n.postProcess?n.postProcess.isWaterPbrEnabled():o.activePack.materials?.liquidPbr??!1},registerRenderPack(_){cl.register(_)}},pe.has("dev")&&(globalThis.__dev={warp(_,L,Pe,se,y=0){R(O(_,F)),M="play",oe=!0;let K=C.level.player,Ye=K.mo;if(!Ye)return;Ye.x=Math.round(L*65536),Ye.y=Math.round(Pe*65536),Ye.angle=Math.round(se/360*4294967296)>>>0,K.pitch=co(y*Math.PI/180),Ye.momx=Ye.momy=Ye.momz=0;let Ae=C.level.sectorAt(Ye.x,Ye.y);Ye.z=Ye.floorZ=Ae.floorHeight,K.viewZ=Ye.z+K.viewHeight|0},state(){let _=C.level.player,L=_.mo;return{mode:M,map:C.level.map.name,skill:F,levelTime:dn(),x:L?.x??0,y:L?.y??0,z:L?.z??0,angle:L?L.angle>>>0:0,pitch:_.pitch,health:_.health,playerState:_.state,armorPoints:_.armorPoints,armorType:_.armorType,ammo:[..._.ammo],weaponOwned:[..._.weaponOwned],readyWeapon:_.readyWeapon,cards:[..._.cards],killCount:_.killCount,itemCount:_.itemCount,secretCount:_.secretCount,hudMsg:ie>0?Me:"",menuActive:ge.active,menuId:ge.currentMenuId,menuTyping:ge.isTyping(),menuMessage:ge.currentMessage(),menuSlots:[...ge.slotLabels()],controls:rn(),touch:{active:mt.isActive(),mode:mt.getMode(),source:mt.getSource(),prefs:{...ot},urlOverride:Bt,running:zt.isRunning(He.alwaysRun)},options:ge.getOptions(),automap:{active:n.automap.active,followMode:n.automap.followMode,grid:n.automap.grid},renderPack:o.activeId,renderPackStatus:o.status,crosshairDrawn:Bc({enabled:ne,mode:M,menuActive:ge.active,automapActive:n.automap.active,consoleOpen:_e,freeCamActive:r.active,playerDead:_.state===Ot})}}})}var fl=`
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
`,Yc=`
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
`,Y7=`
@group(0) @binding(10) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(11) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(12) var pbrEmiAtlas    : texture_2d_array<f32>;
@group(0) @binding(13) var<storage, read> pbrInfo : array<HdEntry>;
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
@group(0) @binding(15) var pbrAttrSampler : sampler;
`,jc=(e,t)=>`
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
`,qc=`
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
`,j7=e=>`
${fl}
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
`,J4=(e,t)=>`
${jn}
${fl}
${Yc}
${jc(e,e)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  ${e?"let dPdx = dpdx(in.worldPos); let dPdy = dpdy(in.worldPos); let normal = normalize(cross(dPdy, dPdx));":""}

  let layer = texTrans[in.layer];
  ${qc}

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
`,e5=(e,t)=>`
${jn}
${Vo}
${fl}
${Yc}
${Y7}
${jc(e,!0)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let dPdx = dpdx(in.worldPos);
  let dPdy = dpdy(in.worldPos);
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let geoN = cross(dPdy, dPdx);
  ${e?"let normal = normalize(geoN);":""}

  let layer = texTrans[in.layer];
  ${qc}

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
`,q7=()=>`
${jn}
${Vo}
${Cl}
${fl}
${Yc}
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
${jc(!1,!0)}

@fragment
fn fs(in : VsOut) -> @location(0) vec4f {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let layer = texTrans[in.layer];
  ${qc}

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
`,t5=96;function n5(e,t,n){let r=!!n,o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),a=e.createPipelineLayout({bindGroupLayouts:[o]}),i=Bl(r),s=[{arrayStride:i,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"},...r?[{shaderLocation:5,offset:32,format:"float32"}]:[]]}],l=[{arrayStride:i,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}],c=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],u=n?[{format:t,writeMask:0},{format:n,writeMask:0},{format:"rgba16uint",writeMask:0}]:[{format:t,writeMask:0}],f=(F,q,ee,fe="less",ne=!0)=>e.createRenderPipeline({label:F,layout:a,vertex:{module:q,entryPoint:"vs",buffers:s},fragment:{module:q,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:ee},depthStencil:{format:"depth24plus",depthWriteEnabled:ne,depthCompare:fe}}),p=e.createShaderModule({label:"doom-depth-prepass",code:j7(r)}),m=e.createRenderPipeline({label:"doom-depth-prepass",layout:a,vertex:{module:p,entryPoint:"vsDepth",buffers:l},fragment:{module:p,entryPoint:"fsDepth",targets:u},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less",depthBias:2}}),b=e.createShaderModule({label:"doom-classic-opaque",code:J4(r,!1)}),v=e.createShaderModule({label:"doom-classic-masked",code:J4(r,!0)}),h=e.createShaderModule({label:"doom-pbr-opaque",code:e5(r,!1)}),d=e.createShaderModule({label:"doom-pbr-masked",code:e5(r,!0)}),S=f("doom-classic-opaque",b,"back"),x=r?f("doom-classic-opaque-eq",b,"back","less-equal",!1):null,g=f("doom-classic-masked",v,"none"),A=f("doom-pbr-opaque",h,"back","less",!0),D=f("doom-pbr-opaque-eq",h,"back","less-equal",!1),E=f("doom-pbr-masked",d,"none"),T=null,P=null;if(!r){let F=e.createShaderModule({label:"doom-pbr-liquid",code:q7()});T=f("doom-pbr-liquid",F,"back","less",!0),P=f("doom-pbr-liquid-eq",F,"back","less-equal",!1)}let O=e.createBuffer({label:"globals",size:t5,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:S,depthPrepassPipeline:m,classicOpaquePipeline:S,classicOpaqueEqPipeline:x,classicMaskedPipeline:g,pbrOpaquePipeline:A,pbrOpaqueEqPipeline:D,pbrLiquidPipeline:T,pbrLiquidEqPipeline:P,pbrMaskedPipeline:E,layout:o,globals:O}}var Xc=new ArrayBuffer(t5),X7=new Float32Array(Xc,0,16),Ro=new DataView(Xc);function r5(e,t,n,r,o,a,i=!1,s=!1,l=!1,c=!1){X7.set(n),Ro.setUint32(64,r,!0),Ro.setInt32(68,o,!0),Ro.setFloat32(72,a,!0),Ro.setUint32(76,i?1:0,!0),Ro.setUint32(80,s?1:0,!0),Ro.setUint32(84,l?1:0,!0),Ro.setUint32(88,c?1:0,!0),e.queue.writeBuffer(t.globals,0,Xc)}var $7=e=>`
${jn}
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
`,o5=128;function a5(e,t,n){let r=e.createShaderModule({label:"doom-sky",code:$7(!!n)}),o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),a=e.createPipelineLayout({bindGroupLayouts:[o]}),i=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],s=e.createRenderPipeline({label:"doom-sky-poly",layout:a,vertex:{module:r,entryPoint:"vsPoly",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),l=e.createRenderPipeline({label:"doom-sky-bg",layout:a,vertex:{module:r,entryPoint:"vsBg"},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"}}),c=e.createBuffer({label:"sky-globals",size:o5,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{polyPipeline:s,bgPipeline:l,layout:o,globals:c}}var Qc=new ArrayBuffer(o5),Fr=new Float32Array(Qc),$c=new Uint32Array(Qc);function i5(e,t,n,r,o,a,i,s,l,c,u,f,p,m=!1){Fr.set(n,0),Fr.set(r,16),Fr[19]=a,Fr.set(o,20),Fr[23]=i,Fr[24]=s,Fr[25]=l,Fr[26]=c,Fr[27]=u,$c[28]=f,$c[29]=p,$c[30]=m?1:0,e.queue.writeBuffer(t.globals,0,Qc)}var Jc=(e,t)=>`
${jn}
${t?Vo:""}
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
`,Q7=e=>`
${Jc(e,!1)}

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
`,J7=e=>`
${Jc(e,!0)}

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
`,eg=e=>`
${Jc(e,!1)}

@group(1) @binding(0) var fuzzBg : texture_2d<f32>;

const FUZZ_DY = array<i32, 50>(${qu.join(", ")});
const FUZZ_DARKEN = array<f32, 50>(${Xu.join(", ")});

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
`,Ti=24;function s5(e,t,n){let r=!!n,o=e.createShaderModule({label:"doom-sprites",code:Q7(r)}),a=e.createShaderModule({label:"doom-sprites-fuzz",code:eg(r)}),i=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:8,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),s=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),l={arrayStride:Ti,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32"}]},c=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],u=e.createPipelineLayout({bindGroupLayouts:[i]}),f=e.createRenderPipeline({label:"doom-sprites",layout:u,vertex:{module:o,entryPoint:"vs",buffers:[l]},fragment:{module:o,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),p=e.createRenderPipeline({label:"doom-sprites-fuzz",layout:e.createPipelineLayout({bindGroupLayouts:[i,s]}),vertex:{module:a,entryPoint:"vs",buffers:[l]},fragment:{module:a,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),m=null,b=()=>{if(!m){let h=e.createShaderModule({label:"doom-sprites-pbr",code:J7(r)});m=e.createRenderPipeline({label:"doom-sprites-pbr",layout:u,vertex:{module:h,entryPoint:"vs",buffers:[l]},fragment:{module:h,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}})}return m},v=e.createBuffer({label:"billboard-camera",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:f,getPbrPipeline:b,fuzzPipeline:p,layout:i,fuzzLayout:s,camera:v}}var eu=28.571428571428573;function l5(){let e=495397697,t=()=>(e=Math.imul(e,1103515245)+12345&2147483647,e>>16&255),n=new Int16Array(160);return{y:n,init(){n[0]=-(t()%16);for(let r=1;r<160;r++){let o=n[r-1]+(t()%3-1);o>0?o=0:o===-16&&(o=-15),n[r]=o}},step(){let r=!0;for(let o=0;o<160;o++)if(n[o]<0)n[o]++,r=!1;else if(n[o]<200){let a=n[o]<16?n[o]+1:8;n[o]+a>=200&&(a=200-n[o]),n[o]+=a,r=!1}return r},normalized(r){for(let o=0;o<160;o++){let a=n[o]<=0?0:n[o]/200;r[o]=a>1?1:a}}}}var tg=`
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
`;function c5(e,t){let n=e.createShaderModule({code:tg}),r=e.createRenderPipeline({layout:"auto",vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),o=e.createSampler({magFilter:"linear",minFilter:"linear"}),a=e.createBuffer({size:640,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),i=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new Float32Array(160),l=l5(),c=new Float32Array(1),u=null,f=null,p=null,m=null,b=!1,v=!1,h=0,d=-1;function S(x,g){u?.destroy(),p?.destroy(),u=e.createTexture({size:[x,g],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),f=u.createView(),p=e.createTexture({size:[x,g],format:t,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),m=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:o},{binding:1,resource:f},{binding:2,resource:p.createView()},{binding:3,resource:{buffer:a}},{binding:4,resource:{buffer:i}}]}),v=!1,b=!1}return{melting:()=>v,sceneView:()=>f,sceneTexture:()=>u,resize:S,request(){v||(b=!0,l.init())},capture(x){!b||!u||!p||(x.copyTextureToTexture({texture:u},{texture:p},[u.width,u.height]),b=!1,v=!0,h=0)},present(x,g,A){if(v){h+=Math.min(A,250);let T=!1;for(;h>=eu;)if(h-=eu,l.step()){T=!0;break}l.normalized(s),e.queue.writeBuffer(a,0,s),T&&(v=!1)}let D=v?1:0;D!==d&&(d=D,c[0]=D,e.queue.writeBuffer(i,0,c));let E=x.beginRenderPass({colorAttachments:[{view:g,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});E.setPipeline(r),E.setBindGroup(0,m),E.draw(3),E.end()}}}function u5(e,t){let n=[],r=new Set;for(let o of t.values())for(let a of o.frames)for(let i of a.lump){if(i<0||r.has(i))continue;r.add(i);let s=Fo(e.lumpNum(i));n.push({name:e.lumps[i].name,width:s.width,height:s.height,data:s.data,masked:!0,leftOffset:s.leftOffset,topOffset:s.topOffset,category:"sprites"})}return n}var f5="rgba16float",ng={r:0,g:0,b:0,a:0},dl="rgba16uint",rg={r:0,g:0,b:0,a:0},og=new Set(["STBAR","STARMS","STFB0"]);async function m5(e,t,n={}){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let r=await navigator.gpu.requestAdapter();if(!r)throw new Error("no WebGPU adapter");let o=600,a=r.limits.maxTextureArrayLayers,i=await r.requestDevice({requiredLimits:{maxTextureArrayLayers:a}});i.limits.maxTextureArrayLayers<o&&console.warn(`maxTextureArrayLayers is ${i.limits.maxTextureArrayLayers}; levels need up to 562.`);let s=w=>{console.error(w);let Q=document.createElement("pre");Q.style.cssText="position:fixed;top:0;left:0;right:0;margin:0;padding:8px;z-index:99;background:#600;color:#fff;font:12px monospace;white-space:pre-wrap",Q.textContent=w,document.body.appendChild(Q)};i.lost.then(w=>s(`WebGPU DEVICE LOST: ${w.reason} \u2014 ${w.message}`)),i.addEventListener("uncapturederror",w=>console.error("WebGPU error:",w.error));let l=e.getContext("webgpu");if(!l)throw new Error("WebGPU canvas context not available");let c=navigator.gpu.getPreferredCanvasFormat();l.configure({device:i,format:c,alphaMode:"opaque"});let u=n.postProcessFactory?f5:void 0,f=n.postProcessFactory?n.postProcessFactory(i,c):null,p=c5(i,c),m=z4(i,c,u),b=h4(i,t),{paletteTex:v,colormapTex:h}=b,d=v.createView(),S=h.createView(),x=n5(i,c,u),g=a5(i,c,u),A=s5(i,c,u),D=Ga(t),E=u5(t,D),T=new Set(Ic()),P=M4(i,c,d,S,t,["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...f4(),...Ic(),...A4(),...i4(),...p1(),...b1(),...Od(),...Vc()],u,[...g1(),...Dd()],[{name:Gc,img:L4()},{name:Xs,img:Jd()},{name:La,img:x4()}]),O=i.createBuffer({label:"christmas-uniforms",size:Il,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),F=new Float32Array(Il/4),q=i.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),ee=i.createBindGroup({layout:q,entries:[{binding:0,resource:{buffer:O}}]}),fe=i.createPipelineLayout({bindGroupLayouts:[q]}),ne=u?[{format:c},{format:u},{format:dl}]:[{format:c}],V={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},C={color:{srcFactor:"src-alpha",dstFactor:"one",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},R=u?[{format:c,blend:C},{format:u,writeMask:0},{format:dl,writeMask:0}]:[{format:c,blend:C}],M=u?[{format:c,blend:V},{format:u,writeMask:0},{format:dl,writeMask:0}]:[{format:c,blend:V}],X=i.createRenderPipeline({label:"christmas-wire",layout:fe,vertex:{module:i.createShaderModule({label:"christmas-wire",code:Ol(!!u)}),entryPoint:"vs",buffers:[{arrayStride:Tu,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32"},{shaderLocation:3,offset:28,format:"float32"}]}]},fragment:{module:i.createShaderModule({label:"christmas-wire-fs",code:Ol(!!u)}),entryPoint:"fs",targets:ne},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),be=i.createShaderModule({label:"christmas-halo",code:Ru(!!u)}),pe=i.createRenderPipeline({label:"christmas-halo",layout:fe,vertex:{module:be,entryPoint:"vs",buffers:[{arrayStride:Mu,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:be,entryPoint:"fs",targets:R},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Ie=i.createShaderModule({label:"christmas-snow",code:Iu(!!u)}),Z=i.createRenderPipeline({label:"christmas-snow",layout:fe,vertex:{module:Ie,entryPoint:"vs",buffers:[{arrayStride:Eu,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Ie,entryPoint:"fs",targets:M},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),oe=i.createSampler({label:"hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4,lodMaxClamp:Bo-1}),xe=i.createSampler({label:"pbr-attr-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:1,lodMaxClamp:Bo-1}),N=i.createSampler({label:"hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0});function re(w,Q,z,Ce,Ee){let Ue=i.createTexture({label:w,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return i.queue.writeTexture({texture:Ue,origin:[0,0,0]},new Uint8Array([Q,z,Ce,Ee]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),Ue}let me=re("hd-dummy",0,0,0,0),Oe=re("pbr-nrm-dummy",128,128,255,255),Fe=re("pbr-orm-dummy",255,192,0,255),Ze=re("pbr-emi-dummy",0,0,0,255),ye=i.createBuffer({label:"pbr-uniforms",size:Ll,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),k=new Float32Array(Ll/4);function W(w,Q,z,Ce){let Ee=vu(Q,z,Bo,Ce),Ue=i.createTexture({label:w,size:[Q.pageSize,Q.pageSize,Q.pageCount],mipLevelCount:Bo,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});for(let We=0;We<Ee.length;We++)for(let Ge=0;Ge<Ee[We].levels.length;Ge++){let De=Ee[We].levels[Ge];i.queue.copyExternalImageToTexture({source:De},{texture:Ue,origin:[0,0,We],mipLevel:Ge},[De.width,De.height])}return Ue}function $(w,Q){let z=i.createBuffer({label:w,size:Math.max(32,Q.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(z,0,Q),z}let Se=new Map,ce=new Map,Le=w=>{let Q=Se.get(w);return Q||(Q=new Ii(w),Se.set(w,Q)),Q},je=(w,Q,z)=>`${w??"wad"}|${Q??""}|${z?"n":"l"}`,_e=(w,Q,z)=>{let Ce=je(w,Q,z),Ee=ce.get(Ce);return Ee||(Ee={key:Ce,baseUrl:w,overlayUrl:Q,nearestFilter:z,sharedSet:null,sharedPromise:null},ce.set(Ce,Ee)),Ee},B=!1,U=!1,ae="off",Me=null,G=!1,ie=0,le=new Set,he=new Map,ve=new Map,Te=w=>{let Q=he.get(w);return Q||(Q=new Di(w),he.set(w,Q)),Q},we=(w,Q)=>`${w}|${Q??""}`,$e=(w,Q=null)=>{let z=we(w,Q),Ce=ve.get(z);return Ce||(Ce={key:z,baseUrl:w,overlayUrl:Q,spriteSet:null,hudSet:null,sharedPromise:null},ve.set(z,Ce)),Ce},tt=!1,ke=!1,He="off",Qe=null,Ct=null,rn=0,vt=new Set,Dt=!1,Zn=!1,ot=0;function Bt(){for(let w of le)w(U,ae)}function br(){for(let w of vt)w(ke,He)}function hn(w,Q){let z=w+E.length,Ce=so(z);return Q&&Ce.set(Q,w*8),Ce}function zt(w){let z=(Me?ce.get(Me):null)?.sharedSet?.spriteTex??null,Ce=G?N:oe,Ee=(w.worldHdTex??me).createView({dimension:"2d-array"}),Ue=(z??me).createView({dimension:"2d-array"}),We=Ct?ve.get(Ct)?.spriteSet??null:null,Ge=(w.worldPbr?.normalTex??Oe).createView({dimension:"2d-array"}),De=(w.worldPbr?.ormTex??Fe).createView({dimension:"2d-array"}),Ve=(w.worldPbr?.emiTex??Ze).createView({dimension:"2d-array"}),et=(We?.normalTex??Oe).createView({dimension:"2d-array"}),nt=(We?.ormTex??Fe).createView({dimension:"2d-array"}),Nt=(We?.emiTex??Ze).createView({dimension:"2d-array"});w.bindGroup=i.createBindGroup({layout:x.layout,entries:[{binding:0,resource:{buffer:x.globals}},{binding:1,resource:d},{binding:2,resource:S},{binding:3,resource:w.atlas.texture.createView()},{binding:4,resource:{buffer:w.atlas.sizes}},{binding:5,resource:{buffer:w.sectorLightBuf}},{binding:6,resource:{buffer:w.texTransBuf}},{binding:7,resource:Ee},{binding:8,resource:Ce},{binding:9,resource:{buffer:w.worldHdInfoBuf}},{binding:10,resource:Ge},{binding:11,resource:De},{binding:12,resource:Ve},{binding:13,resource:{buffer:w.worldPbrInfoBuf}},{binding:14,resource:{buffer:ye}},{binding:15,resource:xe}]}),w.skyBindGroup=i.createBindGroup({layout:g.layout,entries:[{binding:0,resource:{buffer:g.globals}},{binding:1,resource:d},{binding:2,resource:w.atlas.texture.createView()},{binding:3,resource:{buffer:w.atlas.sizes}},{binding:4,resource:Ee},{binding:5,resource:Ce},{binding:6,resource:{buffer:w.worldHdInfoBuf}}]}),w.spriteBindGroup=i.createBindGroup({layout:A.layout,entries:[{binding:0,resource:{buffer:x.globals}},{binding:1,resource:d},{binding:2,resource:S},{binding:3,resource:w.atlas.texture.createView()},{binding:4,resource:{buffer:w.atlas.sizes}},{binding:5,resource:{buffer:A.camera}},{binding:6,resource:Ue},{binding:7,resource:Ce},{binding:8,resource:{buffer:w.spriteHdInfoBuf}},{binding:9,resource:et},{binding:10,resource:nt},{binding:11,resource:Nt},{binding:12,resource:{buffer:w.spritePbrInfoBuf}},{binding:13,resource:{buffer:ye}},{binding:14,resource:xe}]})}async function mt(w){if(w.sharedSet)return!0;w.sharedPromise||(w.sharedPromise=(async()=>{let z=w.baseUrl?Le(w.baseUrl):null,Ce=w.overlayUrl?Le(w.overlayUrl):null,[Ee,Ue]=await Promise.all([z?z.loadManifest():Promise.resolve(null),Ce?Ce.loadManifest():Promise.resolve(null)]);if(z&&!Ee||Ce&&!Ue)return!1;let We=E.map((nt,Nt)=>({layer:Nt,category:"sprites",name:nt.name})),Ge=P.patchNames.map((nt,Nt)=>({layer:Nt,category:T.has(nt)?"sprites":"hud",name:nt})),[De,Ve]=await Promise.all([Oi(E.length,We,z,Ce),Oi(P.patchNames.length,Ge,z,Ce)]);if(!De||!Ve||De.loadedCount===0&&Ve.loadedCount===0)return!1;let et=!!(Ee&&(Object.keys(Ee.categories.walls).length>0||Object.keys(Ee.categories.flats).length>0)||Ue&&(Object.keys(Ue.categories.walls).length>0||Object.keys(Ue.categories.flats).length>0));return w.sharedSet={key:w.key,spriteTex:De.loadedCount>0?W("hd-sprites",De.layout,De.bitmaps):null,spriteInfo:De.layout.infoData,hudTex:Ve.loadedCount>0?W("hd-hud",Ve.layout,Ve.bitmaps):null,hudInfo:Ve.layout.infoData,hasWorldAssets:et},!0})());let Q=await w.sharedPromise;return Q||(w.sharedPromise=null),Q}async function zn(w,Q){let z=L;if(!z)return!0;let Ce=w.sharedSet;if(!Ce?.hasWorldAssets)return z.worldHdTex?.destroy(),z.worldHdTex=null,z.worldHdKey=w.key,z.worldHdInfoBuf.destroy(),z.spriteHdInfoBuf.destroy(),z.worldHdInfoBuf=$("hd-world-info",so(z.worldTextures.length)),z.spriteHdInfoBuf=$("hd-sprite-info",hn(z.worldTextures.length,Ce?.spriteInfo??null)),zt(z),!0;let Ee=w.baseUrl?Le(w.baseUrl):null,Ue=w.overlayUrl?Le(w.overlayUrl):null,We=z.worldTextures.map((Ve,et)=>({layer:et,category:Ve.category==="flats"?"flats":"walls",name:Ve.name,skyWrapX:et===z.skyLayer})),Ge=await Oi(z.worldTextures.length,We,Ee,Ue);if(!Ge||Q!==ot||L!==z)return!1;let De=Ge.loadedCount>0?W("hd-world",Ge.layout,Ge.bitmaps):null;return Q!==ot||L!==z?(De?.destroy(),!1):(z.worldHdTex?.destroy(),z.worldHdInfoBuf.destroy(),z.spriteHdInfoBuf.destroy(),z.worldHdTex=De,z.worldHdKey=w.key,z.worldHdInfoBuf=$("hd-world-info",Ge.layout.infoData),z.spriteHdInfoBuf=$("hd-sprite-info",hn(z.worldTextures.length,Ce.spriteInfo)),zt(z),!0)}async function Ur(w){if(w.spriteSet&&w.hudSet)return!0;w.sharedPromise||(w.sharedPromise=(async()=>{let z=Te(w.baseUrl),Ce=w.overlayUrl?Te(w.overlayUrl):null,[Ee,Ue]=await Promise.all([z.loadManifest(),Ce?Ce.loadManifest():Promise.resolve(null)]);if(!Ee||Ce&&!Ue)return!1;let We=E.map((et,nt)=>({layer:nt,category:"sprites",name:et.name})),Ge=[];for(let et=0;et<P.patchNames.length;et++){let nt=P.patchNames[et],Nt=T.has(nt);!Nt&&!og.has(nt)||Ge.push({layer:et,category:Nt?"sprites":"hud",name:nt,hudShade:!0})}let[De,Ve]=await Promise.all([Gi(E.length,We,z,Ce),Gi(P.patchNames.length,Ge,z,Ce)]);return!De||De.loadedCount===0||!Ve?!1:(w.spriteSet={key:w.key,normalTex:W("pbr-spr-nrm",De.layout,De.normalBitmaps,"#8080ff"),ormTex:W("pbr-spr-orm",De.layout,De.ormBitmaps,"#ffc000"),emiTex:De.emissiveCount>0?W("pbr-spr-emi",De.layout,De.emissiveBitmaps,"#000000"):re("pbr-spr-emi-empty",0,0,0,255),infoData:De.layout.infoData},w.hudSet={key:w.key,normalTex:W("pbr-hud-nrm",Ve.layout,Ve.normalBitmaps,"#8080ff"),ormTex:W("pbr-hud-orm",Ve.layout,Ve.ormBitmaps,"#ffc000"),emiTex:Ve.emissiveCount>0?W("pbr-hud-emi",Ve.layout,Ve.emissiveBitmaps,"#000000"):re("pbr-hud-emi-empty",0,0,0,255),infoData:Ve.layout.infoData},!0)})());let Q=await w.sharedPromise;return Q||(w.sharedPromise=null),Q}async function Cn(w,Q){let z=L;if(!z)return!0;let Ce=Te(w.baseUrl),Ee=w.overlayUrl?Te(w.overlayUrl):null,Ue=z.worldTextures.map((nt,Nt)=>({layer:Nt,category:nt.category==="flats"?"flats":"walls",name:nt.name,skyWrapX:Nt===z.skyLayer,liquid:nt.category==="flats"&&Wi(nt.name)})),We=await Gi(z.worldTextures.length,Ue,Ce,Ee);if(!We||We.loadedCount===0||Q!==ot||L!==z)return!1;let Ge=W("pbr-world-nrm",We.layout,We.normalBitmaps,"#8080ff"),De=W("pbr-world-orm",We.layout,We.ormBitmaps,"#ffc000"),Ve=We.emissiveCount>0?W("pbr-world-emi",We.layout,We.emissiveBitmaps,"#000000"):re("pbr-world-emi-empty",0,0,0,255);if(Q!==ot||L!==z)return Ge.destroy(),De.destroy(),Ve.destroy(),!1;z.worldPbr&&(z.worldPbr.normalTex.destroy(),z.worldPbr.ormTex.destroy(),z.worldPbr.emiTex.destroy()),z.worldPbrInfoBuf.destroy(),z.spritePbrInfoBuf.destroy();let et=$("pbr-world-info",We.layout.infoData);return z.worldPbr={key:w.key,normalTex:Ge,ormTex:De,emiTex:Ve},z.worldPbrInfoBuf=et,z.spritePbrInfoBuf=$("pbr-sprite-info",hn(z.worldTextures.length,w.spriteSet?.infoData??null)),zt(z),!0}async function ro(w){let Q=++ie;if(B=w.enabled,!w.enabled)return U=!1,ae="off",G=!1,P.setUpscaled(!1,!1),Bt(),!1;let z=w.manifestUrl??(w.overlayManifestUrl?null:Yn),Ce=w.overlayManifestUrl??null,Ee=!!w.nearestFilter,Ue=_e(z,Ce,Ee),We=Me;if(Me=Ue.key,G=Ee,U&&ae==="on"&&We===Ue.key&&(!L||L.worldHdKey===Ue.key))return!0;ae="loading",Bt();let Ge=await mt(Ue);if(Q!==ie||!B)return!1;if(!Ge)return U=!1,ae="error",P.setUpscaled(!1,!1),Bt(),!1;let De=Ue.sharedSet;if(P.setHdAtlas(De.hudTex??me,De.hudInfo),L&&L.worldHdKey!==Ue.key){let Ve=await zn(Ue,ot);if(Q!==ie||!B)return!1;if(!Ve)return U=!1,ae="error",P.setUpscaled(!1,!1),Bt(),!1}else L&&(L.spriteHdInfoBuf.destroy(),L.spriteHdInfoBuf=$("hd-sprite-info",hn(L.worldTextures.length,De.spriteInfo)),zt(L));return Q!==ie||!B?!1:(U=!0,ae="on",P.setUpscaled(!0,Ee),Bt(),!0)}let Io={get enabled(){return U},get status(){return ae},get manifest(){let w=Me?ce.get(Me):null,Q=w?.overlayUrl??w?.baseUrl??Yn;return Se.get(Q)?.manifest??null},setEnabled(w){return ro({enabled:w,manifestUrl:Yn})},setConfig:ro,toggle(){return this.setEnabled(!B)},onChange(w){return le.add(w),()=>{le.delete(w)}}},ge={get enabled(){return ke},get status(){return He},get activeManifestUrl(){return Qe},get manifest(){return Qe?Te(Qe).manifest:null},async setConfig(w){let Q=++rn;if(tt=w.enabled,!w.enabled)return ke=!1,He="off",P.setPbr(!1),br(),!0;let z=w.manifestUrl??Ho,Ce=w.overlayManifestUrl??null,Ee=$e(z,Ce),Ue=Ct;if(Qe=z,Ct=Ee.key,ke&&He==="on"&&Ue===Ee.key&&(!L||L.worldPbr?.key===Ee.key))return!0;He="loading",br();let We=await Ur(Ee);if(Q!==rn||!tt)return!1;if(!We)return ke=!1,He="error",P.setPbr(!1),br(),!1;if(L&&L.worldPbr?.key!==Ee.key){let De=await Cn(Ee,ot);if(Q!==rn||!tt)return!1;if(!De)return ke=!1,He="error",P.setPbr(!1),br(),!1}else L&&(L.spritePbrInfoBuf.destroy(),L.spritePbrInfoBuf=$("pbr-sprite-info",hn(L.worldTextures.length,Ee.spriteSet?.infoData??null)),zt(L));let Ge=Ee.hudSet;return Ge&&P.setPbrAtlas(Ge.normalTex,Ge.ormTex,Ge.emiTex,Ge.infoData),ke=!0,He="on",P.setPbr(!0),br(),!0},onChange(w){return vt.add(w),()=>{vt.delete(w)}}},on=i.createBuffer({label:"sprite-instances",size:1024*Ti,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),Ft=new ArrayBuffer(16),Ht=new Float32Array(Ft,0,3),Sn=new Uint32Array(Ft,12,1),Gr=null,ct=null,xr=null,oo=null,kn=null,vr=null,Br=null,ar=null,Kn=null,Nn=null,_t=0,pt=0,Ut=0,Xt=0,$t=1,_=1,L=null,Pe=null,se=null,y=!0;function K(){let w=Math.min(window.devicePixelRatio,2);if(_t=e.width=Math.max(1,Math.floor(e.clientWidth*w)),pt=e.height=Math.max(1,Math.floor(e.clientHeight*w)),Gr?.destroy(),Gr=i.createTexture({size:[_t,pt],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),ct=Gr.createView(),xr?.destroy(),xr=i.createTexture({label:"fuzz-bg",size:[_t,pt],format:c,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),oo=i.createBindGroup({layout:A.fuzzLayout,entries:[{binding:0,resource:xr.createView()}]}),p.resize(_t,pt),f){kn?.destroy(),vr?.destroy(),Br?.destroy();let Q=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;kn=i.createTexture({size:[_t,pt],format:c,usage:Q|GPUTextureUsage.COPY_SRC}),vr=i.createTexture({size:[_t,pt],format:f5,usage:Q}),Br=i.createTexture({size:[_t,pt],format:dl,usage:Q}),ar=kn.createView(),Kn=vr.createView(),Nn=Br.createView(),f.setInputs(ar,Kn,Nn)}}function Ye(w,Q){ot++,L&&(L.atlas.texture.destroy(),L.atlas.sizes.destroy(),L.vbo.destroy(),L.skyVbo.destroy(),L.sectorLightBuf.destroy(),L.texTransBuf.destroy(),L.worldHdTex?.destroy(),L.worldHdInfoBuf.destroy(),L.spriteHdInfoBuf.destroy(),L.worldPbr&&(L.worldPbr.normalTex.destroy(),L.worldPbr.ormTex.destroy(),L.worldPbr.emiTex.destroy()),L.worldPbrInfoBuf.destroy(),L.spritePbrInfoBuf.destroy(),L.christmasWireVbo?.destroy(),L.christmasHaloVbo?.destroy(),L.christmasSnowVbo?.destroy());let z=new Map;for(let Rt=0;Rt<E.length;Rt++)z.set(E[Rt].name,w.textures.length+Rt);let Ce=du(i,[...w.textures,...E]),Ee=Math.max(16,Math.ceil(w.vertices.byteLength*1.5)),Ue=i.createBuffer({label:"level",size:Ee,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});w.vertices.byteLength>0&&i.queue.writeBuffer(Ue,0,w.vertices);let We=Math.max(16,Math.ceil(w.skyVertices.byteLength*1.5)),Ge=i.createBuffer({label:"level-sky",size:We,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});w.skyVertices.byteLength>0&&i.queue.writeBuffer(Ge,0,w.skyVertices);let De=i.createBuffer({label:"sector-light",size:Math.max(16,Q*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),Ve=new Uint32Array(w.textures.length);for(let Rt=0;Rt<Ve.length;Rt++)Ve[Rt]=Rt;let et=i.createBuffer({label:"tex-translation",size:Math.max(16,Ve.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});i.queue.writeBuffer(et,0,Ve);let nt=Me?ce.get(Me)??null:null,Nt=$("hd-world-info",so(w.textures.length)),Ci=$("hd-sprite-info",hn(w.textures.length,nt?.sharedSet?.spriteInfo??null)),pl=Ct?ve.get(Ct)?.spriteSet?.infoData??null:null,ki=$("pbr-world-info",so(w.textures.length)),Ni=$("pbr-sprite-info",hn(w.textures.length,pl)),Do=(Rt,sn)=>{if(sn.byteLength===0)return null;let _r=i.createBuffer({label:Rt,size:sn.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(_r,0,sn),_r},Ne=Do("christmas-wire-vbo",w.christmas.wallLights.wireVertices),ut=Do("christmas-halo-vbo",w.christmas.wallLights.haloInstances),Gn=Do("christmas-snow-vbo",w.christmas.snow.instances);if(L={atlas:Ce,vbo:Ue,vboCapacity:Ee,count:w.count,opaqueCount:w.opaqueCount,liquidCount:w.liquidCount,maskedCount:w.maskedCount,skyVbo:Ge,skyVboCapacity:We,skyCount:w.skyCount,sectorLightBuf:De,texTransBuf:et,bindGroup:null,skyBindGroup:null,spriteBindGroup:null,spriteLayer:z,worldTextures:w.textures,skyLayer:w.skyLayer,worldHdKey:null,worldHdTex:null,worldHdInfoBuf:Nt,spriteHdInfoBuf:Ci,worldPbr:null,worldPbrInfoBuf:ki,spritePbrInfoBuf:Ni,christmasWireVbo:Ne,christmasWireCount:w.christmas.wallLights.wireVertexCount,christmasHaloVbo:ut,christmasHaloCount:w.christmas.wallLights.haloCount,christmasSnowVbo:Gn,christmasSnowCount:w.christmas.snow.count},zt(L),B&&nt){let Rt=ot,sn=nt;mt(sn).then(_r=>{_r&&B&&Me===sn.key&&Rt===ot&&zn(sn,Rt)})}if(tt&&Ct){let Rt=ot,sn=ve.get(Ct);sn&&Ur(sn).then(_r=>{_r&&tt&&Ct===sn.key&&Rt===ot&&Cn(sn,Rt)})}console.log(`${w.count/3} tris, ${Ce.layerCount} layers, ${$o().length} thinkers`)}function Ae(w){L&&(w.vertices.byteLength>L.vboCapacity&&(L.vboCapacity=Math.max(16,Math.ceil(w.vertices.byteLength*1.5)),L.vbo.destroy(),L.vbo=i.createBuffer({label:"level",size:L.vboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),w.vertices.byteLength>0&&i.queue.writeBuffer(L.vbo,0,w.vertices),L.count=w.count,L.opaqueCount=w.opaqueCount,L.liquidCount=w.liquidCount,L.maskedCount=w.maskedCount,w.skyVertices.byteLength>L.skyVboCapacity&&(L.skyVboCapacity=Math.max(16,Math.ceil(w.skyVertices.byteLength*1.5)),L.skyVbo.destroy(),L.skyVbo=i.createBuffer({label:"level-sky",size:L.skyVboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),w.skyVertices.byteLength>0&&i.queue.writeBuffer(L.skyVbo,0,w.skyVertices),L.skyCount=w.skyCount)}let Je={get active(){return m.active},get followMode(){return m.followMode},get grid(){return m.grid},get bigState(){return m.bigState},toggle:()=>m.toggle(),stop:()=>m.stop(),resetLevel:()=>m.resetLevel(),setFollowMode:w=>m.setFollowMode(w),setGrid:w=>m.setGrid(w),key:(w,Q,z)=>m.key(w,Q,z),clearHeldKeys:()=>m.clearHeldKeys(),panByNdc:(w,Q)=>m.panByNdc?.(w,Q),zoomByFactor:w=>m.zoomByFactor?.(w),tick:()=>m.tick(),cheatCycle:()=>m.cheatCycle(),consumeMessage:()=>m.consumeMessage(),prepare:(w,Q,z,Ce,Ee,Ue,We,Ge)=>m.prepare(w,Q,z,Ce,Ee,Ue,We,Ge),hudQuads:(w,Q,z)=>m.hudQuads(w,Q,z)};K();let St=0,Qt=0,Ra=_t,Ia=pt,Li=1,an=1;return{clipZeroToOne:!0,patchOf:P.patchOf,get width(){return _t},get height(){return pt},automap:Je,postProcess:f??void 0,upscaled:Io,pbr:ge,setPbrLighting(w,Q,z,Ce,Ee,Ue=0,We=.8,Ge=0){if(!ke){P.setPbr(!1);return}k[0]=w[0],k[1]=w[1],k[2]=w[2],k[3]=1;let De=Math.min(Ce,ln);k[4]=De,k[5]=Ee,k[6]=1,k[7]=0;for(let Ve=0;Ve<De;Ve++){let et=Ve*4,nt=8+et;k[nt]=Q[et],k[nt+1]=Q[et+1],k[nt+2]=Q[et+2];let Nt=Math.max(Q[et+3],1);k[nt+3]=1/(Nt*Nt)}De>0&&k.set(z.subarray(0,De*4),8+ln*4),i.queue.writeBuffer(ye,0,k),P.setPbr(!0,Ue,We,Ge,Ee)},setChristmasMode(w,Q=!1){Dt=w,Zn=Q},setHolidayBanner(w,Q=!1){P.setHolidayBanner(w,Q)},drawChristmasEffects(w,Q,z,Ce,Ee){if(!L||!se)return;let Ue=Ee?.wallLights??!0,We=Ee?.outdoorSnow??!0,Ge=Ee?.retroStyle??Zn;!Ue&&!We||(F.set(w,0),F[16]=Q[0],F[17]=Q[1],F[18]=Q[2],F[19]=0,F[20]=z[0],F[21]=z[1],F[22]=z[2],F[23]=0,F[24]=Ce,F[25]=Ge?1:0,F[26]=0,F[27]=0,i.queue.writeBuffer(O,0,F),se.setViewport(Ut,Xt,$t,_,0,1),se.setBindGroup(0,ee),Ue&&L.christmasWireVbo&&L.christmasWireCount>0&&(se.setPipeline(X),se.setVertexBuffer(0,L.christmasWireVbo),se.draw(L.christmasWireCount)),Ue&&L.christmasHaloVbo&&L.christmasHaloCount>0&&(se.setPipeline(pe),se.setVertexBuffer(0,L.christmasHaloVbo),se.draw(6,L.christmasHaloCount)),We&&L.christmasSnowVbo&&L.christmasSnowCount>0&&(se.setPipeline(Z),se.setVertexBuffer(0,L.christmasSnowVbo),se.draw(6,L.christmasSnowCount)))},spriteLayerOf:w=>L?.spriteLayer.get(w),resize:K,setLevel:Ye,updateGeometry:Ae,setGamma:w=>b.setGamma(w),setViewRect(w,Q,z,Ce){if(!se||_t<=0||pt<=0)return;let Ee=_t*Li,Ue=pt*an,We=(_t-Ee)*.5,Ge=(pt-Ue)*.5,De=Math.max(0,Math.min(_t-1,Math.round(We+w/320*Ee))),Ve=Math.max(0,Math.min(pt-1,Math.round(Ge+Q/200*Ue))),et=Math.max(De+1,Math.min(_t,Math.round(We+(w+z)/320*Ee))),nt=Math.max(Ve+1,Math.min(pt,Math.round(Ge+(Q+Ce)/200*Ue)));Ut=De,Xt=Ve,$t=et-De,_=nt-Ve,se.setViewport(Ut,Xt,$t,_,0,1),se.setScissorRect(Ut,Xt,$t,_)},resetViewRect(){!se||_t<=0||pt<=0||(Ut=St,Xt=Qt,$t=Ra,_=Ia,se.setViewport(0,0,_t,pt,0,1),se.setScissorRect(0,0,_t,pt))},isMelting:()=>p.melting(),requestWipe:()=>p.request(),beginFrame(w){Pe=i.createCommandEncoder(),p.capture(Pe);let Q=w?{r:1,g:0,b:1,a:1}:{r:0,g:0,b:0,a:1},z=f?[{view:ar,clearValue:Q,loadOp:"clear",storeOp:"store"},{view:Kn,clearValue:ng,loadOp:"clear",storeOp:"store"},{view:Nn,clearValue:rg,loadOp:"clear",storeOp:"store"}]:[{view:p.sceneView(),clearValue:Q,loadOp:"clear",storeOp:"store"}];se=Pe.beginRenderPass({colorAttachments:z,depthStencilAttachment:{view:ct,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}})},setViewport(w,Q,z,Ce,Ee,Ue,We){Ut=w,Xt=Q,$t=z,_=Ce,St=w,Qt=Q,Ra=z,Ia=Ce,Li=Ee,an=Ue,P.setGlobals(Ee,Ue,We)},hudBeginFrame:()=>P.beginFrame(),drawSky(w,Q,z,Ce,Ee,Ue,We,Ge){i5(i,g,w,Q,Ce,Ee,Ue,Ut,Xt,$t,_,We,Ge,U),se.setViewport(Ut,Xt,$t,_,0,1),se.setBindGroup(0,L.skyBindGroup),L.skyCount>0&&(se.setPipeline(g.polyPipeline),se.setVertexBuffer(0,L.skyVbo),se.draw(L.skyCount)),se.setPipeline(g.bgPipeline),se.draw(3)},drawWorld(w,Q,z,Ce,Ee,Ue){let We=!!f?.isWaterPbrEnabled();r5(i,x,w,Q,z,Ce,U,ke,We,Dt),i.queue.writeBuffer(L.sectorLightBuf,0,Ee),i.queue.writeBuffer(L.texTransBuf,0,Ue),se.setViewport(Ut,Xt,$t,_,0,1),se.setBindGroup(0,L.bindGroup),se.setVertexBuffer(0,L.vbo);let{opaqueCount:Ge,liquidCount:De,maskedCount:Ve}=L,et=Ge+De;if(!ke)et>0&&(se.setPipeline(x.classicOpaquePipeline),se.draw(et,1,0,0)),Ve>0&&(se.setPipeline(x.classicMaskedPipeline),se.draw(Ve,1,et,0));else{let nt=y&&et>0;nt&&(se.setPipeline(x.depthPrepassPipeline),se.draw(et,1,0,0));let Nt=nt?x.pbrOpaqueEqPipeline:x.pbrOpaquePipeline;f?We?(Ge>0&&(se.setPipeline(Nt),se.draw(Ge,1,0,0)),De>0&&(se.setPipeline(nt&&x.classicOpaqueEqPipeline?x.classicOpaqueEqPipeline:x.classicOpaquePipeline),se.draw(De,1,Ge,0))):et>0&&(se.setPipeline(Nt),se.draw(et,1,0,0)):(Ge>0&&(se.setPipeline(Nt),se.draw(Ge,1,0,0)),De>0&&x.pbrLiquidPipeline&&(se.setPipeline(nt&&x.pbrLiquidEqPipeline?x.pbrLiquidEqPipeline:x.pbrLiquidPipeline),se.draw(De,1,Ge,0))),Ve>0&&(se.setPipeline(x.pbrMaskedPipeline),se.draw(Ve,1,et,0))}},drawSprites(w,Q,z,Ce,Ee){let Ue=Q+z;if(!(Ue<=0)&&(Ht.set(Ce,0),Sn[0]=Ee>>>0,i.queue.writeBuffer(A.camera,0,Ft),i.queue.writeBuffer(on,0,w,0,Ue*(Ti/4)),se.setViewport(Ut,Xt,$t,_,0,1),Q>0&&(se.setPipeline(ke?A.getPbrPipeline():A.pipeline),se.setBindGroup(0,L.spriteBindGroup),se.setVertexBuffer(0,on),se.draw(6,Q)),z>0)){se.end();let We=f?kn:p.sceneTexture();Pe.copyTextureToTexture({texture:We},{texture:xr},[_t,pt]);let Ge=f?[{view:ar,loadOp:"load",storeOp:"store"},{view:Kn,loadOp:"load",storeOp:"store"},{view:Nn,loadOp:"load",storeOp:"store"}]:[{view:p.sceneView(),loadOp:"load",storeOp:"store"}];se=Pe.beginRenderPass({colorAttachments:Ge,depthStencilAttachment:{view:ct,depthLoadOp:"load",depthStoreOp:"store"}}),se.setViewport(Ut,Xt,$t,_,0,1),se.setPipeline(A.fuzzPipeline),se.setBindGroup(0,L.spriteBindGroup),se.setBindGroup(1,oo),se.setVertexBuffer(0,on,Q*Ti),se.draw(6,z)}},drawAutomap:()=>{se.setViewport(Ut,Xt,$t,_,0,1),m.draw(se)},drawHud:(w,Q)=>{se.setViewport(0,0,_t,pt,0,1),P.draw(se,w,Q)},present(w){se.end(),f&&f.render(Pe,p.sceneView(),_t,pt,w),p.present(Pe,l.getCurrentTexture().createView(),w),i.queue.submit([Pe.finish()]),se=null,Pe=null}}}var d5={name:"none",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    return iColor0(fragCoord / U.iResolution.xy);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    c = texture2D(iChannel0, fc / iResolution.xy);
  }`},p5={name:"normals",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    return vec4f(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    c = vec4(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`},h5={name:"depth",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let z = pow(iDepth01(fragCoord / U.iResolution.xy), 0.25);
    return vec4f(vec3f(1.0 - z), 1.0); // near = white, far = black
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    float z = pow(iDepth01(fc / iResolution.xy), 0.25);
    c = vec4(vec3(1.0 - z), 1.0);
  }`},S5={name:"uvs",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let suv = iUV0(uv);
    let g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));  // grid lines
    return vec4f(max(vec3f(suv, 0.0), vec3f(g)), 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 suv = iUV0(uv);
    float g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));
    c = vec4(max(vec3(suv, 0.0), vec3(g)), 1.0);
  }`},g5={name:"outline",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},b5={name:"depth of field",scope:"screen",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},x5={name:"Sketch",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`};var v5={name:"blueprint",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},_5={name:"crt",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},y5={name:"vhs",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},P5={name:"halftone",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},A5={name:"grayscale",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let l = dot(iColor0(fragCoord / U.iResolution.xy).rgb, vec3f(0.299, 0.587, 0.114));
  return vec4f(vec3f(pow(l, 0.8)), 1.0);                                  // whites wash out
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float l = dot(texture2D(iChannel0, fc / iResolution.xy).rgb, vec3(0.299, 0.587, 0.114));
  col = vec4(vec3(pow(l, 0.8)), 1.0);
}`},T5={name:"posterize",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let n = 5.0;
  return vec4f(floor(iColor0(fragCoord / U.iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float n = 5.0;
  col = vec4(floor(texture2D(iChannel0, fc / iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`},w5={name:"pixelate",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let px = 6.0;
  return vec4f(iColor0((floor(fragCoord / px) + 0.5) * px / U.iResolution.xy).rgb, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float px = 6.0;
  col = vec4(texture2D(iChannel0, (floor(fc / px) + 0.5) * px / iResolution.xy).rgb, 1.0);
}`};var M5={name:"MattiasCRT",scope:"screen",author:"Mattias",authorUrl:"https://www.shadertoy.com/user/Mattias",src:"https://www.shadertoy.com/view/Ms23DR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var E5={name:"Distorted TV",scope:"screen",author:"ehj1",authorUrl:"https://www.shadertoy.com/user/ehj1",src:"https://www.shadertoy.com/view/ldXGW4",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var L5={name:"VCR distortion",scope:"screen",author:"ryk",authorUrl:"https://www.shadertoy.com/user/ryk",src:"https://www.shadertoy.com/view/ldjGzV",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var C5={name:"Old TV effect",scope:"screen",author:"mackycheese21",authorUrl:"https://www.shadertoy.com/user/mackycheese21",src:"https://www.shadertoy.com/view/XldcDf",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var k5={name:"glitch2",scope:"screen",author:"Coolok",authorUrl:"https://www.shadertoy.com/user/Coolok",src:"https://www.shadertoy.com/view/4dXBW2",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var N5={name:"There's a bug in the TV",scope:"screen",author:"thiagoborn",authorUrl:"https://www.shadertoy.com/user/thiagoborn",src:"https://www.shadertoy.com/view/WsBGRW",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var R5={name:"LED Display",scope:"screen",author:"CloneDeath",authorUrl:"https://www.shadertoy.com/user/CloneDeath",src:"https://www.shadertoy.com/view/lsSSD1",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var I5={name:"Gameboy Classic",scope:"screen",author:"jilski",authorUrl:"https://www.shadertoy.com/user/jilski",src:"https://www.shadertoy.com/view/MdyfDR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var O5={name:"CMYK Halftone",scope:"screen",author:"tsone",authorUrl:"https://www.shadertoy.com/user/tsone",src:"https://www.shadertoy.com/view/Mdf3Dn",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var D5=`
    0x3Cu,0x66u,0x6Eu,0x76u,0x66u,0x66u,0x3Cu,0x00u,
    0x18u,0x38u,0x18u,0x18u,0x18u,0x18u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x0Cu,0x18u,0x30u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x1Cu,0x06u,0x66u,0x3Cu,0x00u,
    0x0Cu,0x1Cu,0x3Cu,0x6Cu,0x7Eu,0x0Cu,0x0Cu,0x00u,
    0x7Eu,0x60u,0x7Cu,0x06u,0x06u,0x66u,0x3Cu,0x00u,
    0x1Cu,0x30u,0x60u,0x7Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x7Eu,0x06u,0x0Cu,0x18u,0x30u,0x30u,0x30u,0x00u,
    0x3Cu,0x66u,0x66u,0x3Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x3Cu,0x66u,0x66u,0x3Eu,0x06u,0x0Cu,0x38u,0x00u`,F5={name:"matrix",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
fn mHash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn mLuma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
fn mGlyphBit(g: i32, gx: i32, gy: i32) -> f32 {
  var rows = array<u32, 80>(${D5});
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
  uint rows[80] = uint[80](${D5});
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
}`};var U5={name:"crosshatch",scope:"surface",defaultOnOverlay:!1,author:"thespite (Jaume Sanchez Elias)",authorUrl:"https://spite.github.io/sketch/",src:"https://github.com/spite/sketch/tree/master/cross-hatch-viii",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var G5={name:"chtest",scope:"surface",author:"Claude",hidden:!0,wgsl:`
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
}`};var B5={name:"Sprite ID",scope:"surface",author:"Claude",wgsl:`fn sidTint(id: f32) -> vec3f {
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
  }`};var H5={name:"Surface ID",scope:"surface",author:"Claude",wgsl:`fn surfTint(kind: f32) -> vec3f {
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
  }`};var W5={name:"materials",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`${Tc}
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
}`,glsl:`${wc}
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
}`};var V5={name:"chrome",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var Z5={name:"SSAO",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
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
}`};var z5={name:"1-bit",scope:"surface",author:"Claude",wgsl:`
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
}`};var Na=[d5,p5,h5,S5,g5,b5,x5,v5,_5,y5,P5,A5,T5,w5,M5,E5,L5,C5,k5,N5,R5,I5,O5,F5,U5,B5,H5,W5,V5,Z5,z5,G5];var ag=["noiseRGBA","noiseValue","blueNoise","crosshatch"],Y5=ag.length,Xe=1024;function ig(e){let t=e>>>0;return()=>{t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}var K5=e=>e*e*(3-2*e);function sg(e){let t=new Uint8Array(Xe*Xe*4);for(let n=0;n<t.length;n++)t[n]=e()*256|0;return t}function lg(e){let n=new Float32Array(16384);for(let a=0;a<n.length;a++)n[a]=e();let r=new Uint8Array(Xe*Xe*4),o=128/Xe;for(let a=0;a<Xe;a++)for(let i=0;i<Xe;i++){let s=i*o,l=a*o,c=Math.floor(s)%128,u=Math.floor(l)%128,f=(c+1)%128,p=(u+1)%128,m=K5(s-Math.floor(s)),b=K5(l-Math.floor(l)),v=n[u*128+c],h=n[u*128+f],d=n[p*128+c],S=n[p*128+f],g=((v*(1-m)+h*m)*(1-b)+(d*(1-m)+S*m)*b)*255|0,A=(a*Xe+i)*4;r[A]=g,r[A+1]=g,r[A+2]=g,r[A+3]=255}return r}function cg(e){let t=new Float32Array(Xe*Xe);for(let s=0;s<t.length;s++)t[s]=e();let n=3,r=1/(2*n+1),o=new Float32Array(Xe*Xe),a=new Float32Array(Xe*Xe);for(let s=0;s<Xe;s++){let l=0;for(let c=-n;c<=n;c++)l+=t[s*Xe+(c+Xe)%Xe];for(let c=0;c<Xe;c++)o[s*Xe+c]=l*r,l+=t[s*Xe+(c+n+1)%Xe]-t[s*Xe+(c-n+Xe)%Xe]}for(let s=0;s<Xe;s++){let l=0;for(let c=-n;c<=n;c++)l+=o[(c+Xe)%Xe*Xe+s];for(let c=0;c<Xe;c++)a[c*Xe+s]=l*r,l+=o[(c+n+1)%Xe*Xe+s]-o[(c-n+Xe)%Xe*Xe+s]}let i=new Uint8Array(Xe*Xe*4);for(let s=0;s<Xe*Xe;s++){let l=t[s]-a[s]+.5;l=l<0?0:l>1?1:l;let c=l*255|0,u=s*4;i[u]=c,i[u+1]=c,i[u+2]=c,i[u+3]=255}return i}function ug(){let n=[{c:Math.cos(.785398),s:Math.sin(.785398),sp:8,th:1.3,t:.85},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:8,th:1.3,t:.6},{c:Math.cos(.785398),s:Math.sin(.785398),sp:4,th:1,t:.4},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:4,th:1,t:.2}],r=new Uint8Array(Xe*Xe*4);for(let o=0;o<Xe;o++)for(let a=0;a<Xe;a++){let i=0;for(let c of n){let u=(a*c.c+o*c.s)%c.sp;u<0&&(u+=c.sp),u<c.th&&(i=Math.max(i,c.t))}let s=i*255|0,l=(o*Xe+a)*4;r[l]=s,r[l+1]=s,r[l+2]=s,r[l+3]=255}return r}function j5(){let e=ig(2654435769);return[sg(e),lg(e),cg(e),ug()]}function q5(e,t){let n=[e],r=e,o=t;for(;o>1;){let a=o>>1,i=new Uint8Array(a*a*4);for(let s=0;s<a;s++)for(let l=0;l<a;l++){let c=(s*a+l)*4;for(let u=0;u<4;u++){let f=r[(2*s*o+2*l)*4+u],p=r[(2*s*o+2*l+1)*4+u],m=r[((2*s+1)*o+2*l)*4+u],b=r[((2*s+1)*o+2*l+1)*4+u];i[c+u]=f+p+m+b+2>>2}}n.push(i),r=i,o=a}return n}var fg={mips:"2d",layers:"array",faces:"cube",slices:"3d"};function tu(e){let t=[],n=[],r=[];e.split(`
`).forEach((a,i)=>{let s=a.match(/^\s*\/\/ ?(.*?)\s*$/);s&&r.push({text:s[1],line:i+1})});let o=a=>{let i=a.match(/^\[(.*)\]$/);return i?i[1].split(",").map(s=>s.trim()).filter(Boolean):null};for(let a=0;a<r.length;a++){let i=r[a].text.match(/^iChannel(\d+):\s*(.*)$/);if(!i)continue;let s=Number(i[1]),l=i[2].trim(),c=r[a].line;if(s===0){n.push({line:c,message:"iChannel0 is the scene colour; user channels start at iChannel1"});continue}if(l&&!l.startsWith("#")){t.push({index:s,kind:"2d",urls:[l.replace(/\s+#.*$/,"")],explicitMips:!1,line:c});continue}let u=a+1<r.length?r[a+1].text.match(/^\s+(mips|layers|faces|slices):\s*(.*)$/):null;if(!u){n.push({line:c,message:`iChannel${s}: expected a url, or mips/layers/faces/slices`});continue}let f=fg[u[1]],p=u[1]==="mips",m=[],b=o(u[2].trim());if(b)m=b,a+=1;else for(a+=1;a+1<r.length&&/^\s+-\s+/.test(r[a+1].text);)m.push(r[a+1].text.replace(/^\s+-\s+/,"").replace(/\s+#.*$/,"").trim()),a+=1;if(m.length===0){n.push({line:c,message:`iChannel${s}: ${u[1]} list is empty`});continue}if(f==="cube"&&m.length!==6){n.push({line:c,message:`iChannel${s}: a cube map needs exactly 6 faces, got ${m.length}`});continue}t.push({index:s,kind:f,urls:m,explicitMips:p,line:c})}return{specs:t,errors:n}}async function mg(e){let n=new OffscreenCanvas(e.width,e.height).getContext("2d");n.drawImage(e,0,0);let r=n.getImageData(0,0,e.width,e.height).data;return new Uint8Array(r.buffer.slice(0))}async function nu(e){let t=await Promise.all(e.urls.map(async a=>{let i;try{i=await fetch(a)}catch{throw new Error(`iChannel${e.index}: cannot fetch ${a}`)}if(!i.ok)throw new Error(`iChannel${e.index}: ${a} -> HTTP ${i.status}`);try{return await createImageBitmap(await i.blob())}catch{throw new Error(`iChannel${e.index}: ${a} is not a decodable image`)}})),n=t[0].width,r=t[0].height;if(e.kind==="cube"&&n!==r)throw new Error(`iChannel${e.index}: cube faces must be square (${n}x${r})`);if(e.explicitMips)for(let a=1;a<t.length;a++){let i=Math.max(1,n>>a),s=Math.max(1,r>>a);if(t[a].width!==i||t[a].height!==s)throw new Error(`iChannel${e.index}: mip ${a} must be ${i}x${s}, got ${t[a].width}x${t[a].height}`)}else if(e.kind!=="2d"){for(let a=1;a<t.length;a++)if(t[a].width!==n||t[a].height!==r)throw new Error(`iChannel${e.index}: all ${e.kind} images must be ${n}x${r}, image ${a} is ${t[a].width}x${t[a].height}`)}let o=await Promise.all(t.map(mg));return{spec:e,width:n,height:r,images:o}}function ru(e,t,n){let r=[{data:e,w:t,h:n}],o=e,a=t,i=n;for(;a>1||i>1;){let s=Math.max(1,a>>1),l=Math.max(1,i>>1),c=new Uint8Array(s*l*4);for(let u=0;u<l;u++)for(let f=0;f<s;f++){let p=Math.min(2*f,a-1),m=Math.min(2*f+1,a-1),b=Math.min(2*u,i-1),v=Math.min(2*u+1,i-1),h=(u*s+f)*4;for(let d=0;d<4;d++){let S=o[(b*a+p)*4+d],x=o[(b*a+m)*4+d],g=o[(v*a+p)*4+d],A=o[(v*a+m)*4+d];c[h+d]=S+x+g+A+2>>2}}r.push({data:c,w:s,h:l}),o=c,a=s,i=l}return r}var wi={"2d":{wgsl:"texture_2d<f32>",glsl:"sampler2D",view:"2d",glTarget:"TEXTURE_2D"},array:{wgsl:"texture_2d_array<f32>",glsl:"sampler2DArray",view:"2d-array",glTarget:"TEXTURE_2D_ARRAY"},cube:{wgsl:"texture_cube<f32>",glsl:"samplerCube",view:"cube",glTarget:"TEXTURE_CUBE_MAP"},"3d":{wgsl:"texture_3d<f32>",glsl:"highp sampler3D",view:"3d",glTarget:"TEXTURE_3D"}};var ou=`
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
`,X5=`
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
`,dg=128,$5=12,Q5=ou.split(`
`).length-1;function J5(e,t){let n=GPUShaderStage.FRAGMENT,r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),o=[{binding:0,visibility:n,sampler:{type:"filtering"}},{binding:1,visibility:n,texture:{sampleType:"float"}},{binding:2,visibility:n,texture:{sampleType:"float"}},{binding:3,visibility:n,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:4,visibility:n,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:n,sampler:{type:"filtering"}},{binding:6,visibility:n,sampler:{type:"filtering"}},{binding:7,visibility:n,texture:{sampleType:"uint"}}],a=e.createSampler({magFilter:"linear",minFilter:"linear"}),i=e.createBuffer({size:$5*r,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new ArrayBuffer($5*r),l=new Float32Array(s),c=new Uint32Array(s),u=Math.log2(1024)+1,f=e.createTexture({size:[1024,1024,Y5],format:"rgba8unorm",mipLevelCount:u,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});j5().forEach((k,W)=>{q5(k,1024).forEach(($,Se)=>{let ce=1024>>Se;e.queue.writeTexture({texture:f,mipLevel:Se,origin:{x:0,y:0,z:W}},$,{bytesPerRow:ce*4,rowsPerImage:ce},{width:ce,height:ce,depthOrArrayLayers:1})})});let p=f.createView({dimension:"2d-array"}),m=e.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),b=k=>{let W=k==="cube"?6:1,$=e.createTexture({size:[1,1,W],dimension:k==="3d"?"3d":"2d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let Se=0;Se<W;Se++)e.queue.writeTexture({texture:$,origin:{x:0,y:0,z:Se}},new Uint8Array([0,0,0,255]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1,depthOrArrayLayers:1});return $.createView({dimension:wi[k].view})},v={"2d":b("2d"),array:b("array"),cube:b("cube"),"3d":b("3d")},h=k=>{let W=k.spec.kind,{width:$,height:Se,images:ce}=k,Le=W==="2d"?1:ce.length,je=W==="3d"?1:W==="2d"&&k.spec.explicitMips?ce.length:Math.floor(Math.log2(Math.max($,Se)))+1,_e=e.createTexture({size:[$,Se,Le],dimension:W==="3d"?"3d":"2d",format:"rgba8unorm",mipLevelCount:je,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),B=(U,ae,Me,G,ie)=>e.queue.writeTexture({texture:_e,mipLevel:G,origin:{x:0,y:0,z:ie}},U,{bytesPerRow:ae*4,rowsPerImage:Me},{width:ae,height:Me,depthOrArrayLayers:1});return W==="2d"&&k.spec.explicitMips?ce.forEach((U,ae)=>B(U,Math.max(1,$>>ae),Math.max(1,Se>>ae),ae,0)):W==="2d"?ru(ce[0],$,Se).forEach((U,ae)=>B(U.data,U.w,U.h,ae,0)):W==="3d"?ce.forEach((U,ae)=>B(U,$,Se,0,ae)):ce.forEach((U,ae)=>ru(U,$,Se).forEach((Me,G)=>B(Me.data,Me.w,Me.h,G,ae))),_e.createView({dimension:wi[W].view})},d=k=>k.map((W,$)=>`@group(0) @binding(${8+$}) var iChannel${W.index}: ${wi[W.kind].wgsl};`).join(`
`),S=k=>e.createBindGroupLayout({entries:[...o,...k.map((W,$)=>({binding:8+$,visibility:n,texture:{sampleType:"float",viewDimension:wi[W.kind].view}}))]}),x=(k,W,$,Se)=>{let ce=e.createShaderModule({label:Se,code:ou+(W.length?d(W)+`
`:"")+k+X5});return e.createRenderPipeline({label:Se,layout:e.createPipelineLayout({bindGroupLayouts:[$]}),vertex:{module:ce,entryPoint:"vs"},fragment:{module:ce,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}})},g=k=>{let W=k===wa?Id:Na.find(je=>je.name===k)??Na[0],{specs:$,errors:Se}=tu(W.wgsl),ce=S($),Le={pipeline:x(W.wgsl,$,ce,`pp-${W.name}`),layout:ce,channels:[],headerLines:Q5,parseErrs:Se,sceneBind:null,scratchBind:null};return Le.channels=$.map(je=>{let _e={spec:je,view:null,load:Promise.resolve()};return _e.load=nu(je).then(B=>{_e.view=h(B),Le.sceneBind=null,Le.scratchBind=null}).catch(B=>{_e.error=B.message,console.warn(B.message)}),_e}),Le},A=Na.map(k=>({name:k.name,scope:k.scope,defaultOnOverlay:k.defaultOnOverlay,author:k.author,authorUrl:k.authorUrl,src:k.src,license:k.license,licenseUrl:k.licenseUrl,hidden:k.hidden})),D=null,E=null,T=null,P=null,O=null,F=0,q=0,ee=new Map,fe=k=>{if(k===Dn&&R)return R;let W=ee.get(k);return W||(W=g(k),ee.set(k,W)),W};fe(ze);let ne=Eo(),V=ze,C="surface",R=null,M=null,X=_c,be=!0,pe=null,Ie=new Set,Z=0,oe=0,xe=new Float32Array([0,0,0,0]),N=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),re=k=>{let W=$=>{k==="all"&&($.sceneBind=null),$.scratchBind=null};for(let $ of ee.values())W($);R&&W(R)},me=(k,W)=>e.createBindGroup({layout:k.layout,entries:[{binding:0,resource:a},{binding:1,resource:W},{binding:2,resource:E},{binding:3,resource:{buffer:i,offset:0,size:dg}},{binding:4,resource:p},{binding:5,resource:m},{binding:6,resource:m},{binding:7,resource:T},...k.channels.map(($,Se)=>({binding:8+Se,resource:$.view??v[$.spec.kind]}))]}),Oe=(k,W)=>!D||!E||!T?null:W==="scratch"?O?(k.scratchBind||(k.scratchBind=me(k,O)),k.scratchBind):null:(k.sceneBind||(k.sceneBind=me(k,D)),k.sceneBind),Fe=(k,W)=>{P&&F===k&&q===W||(P?.destroy(),P=e.createTexture({size:[k,W],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),O=P.createView(),F=k,q=W,re("scratch"))},Ze=()=>{pe=null;for(let k of Ac(ne,M,X))fe(k.effect)},ye=()=>(pe||(pe=Ac(ne,M,X&&be)),pe);return{effects:A,language:"wgsl",current:()=>M?Dn:Ta(ne,V),setEffect(k){let W=A.find($=>$.name===k);W&&(M=null,ne=gc(k,A),V=k,C=_i(W)?"screen":"surface",Ze())},getFilterConfig:()=>vi(ne),setFilterConfig(k){M=null,ne=hc(k,A),V=Ta(ne,V),C=ne.screen===V&&V!==ze?"screen":"surface",Ze()},setScreenEffect(k){M=null,ne=Td(ne,k,A),C="screen",V=k===ze?Ta(ne):ne.screen,Ze()},setObjectEffect(k,W){M=null,ne=wd(ne,k,W,A),C="surface",V=W===ze?Ta(ne):ne.objects[k],Ze()},setAllObjectEffects(k){M=null,ne=Sc(ne,k,A),C="surface",V=k===ze?Ta(ne):k,Ze()},resetFilters(){M=null,ne=Eo(),V=ze,C="surface",Ze()},isWaterPbrEnabled:()=>X,setWaterPbrEnabled(k){let W=!!k,$=W!==X;if(X=W,Ze(),$)for(let Se of Ie)Se(X)},onWaterPbrChange(k){return Ie.add(k),()=>{Ie.delete(k)}},setLiquidVisible(k){let W=!!k;W!==be&&(be=W,pe=null)},setMouse(k,W,$){xe[0]=k,xe[1]=W,xe[2]=$?1:0},setCamera(k,W,$,Se,ce,Le,je=0,_e=1){N[0]=k[0],N[1]=k[1],N[2]=k[2],N[3]=W[0],N[4]=W[1],N[5]=W[2],N[6]=$[0],N[7]=$[1],N[8]=$[2],N[9]=Se[0],N[10]=Se[1],N[11]=Se[2],N[12]=ce,N[13]=Le,N[14]=je,N[15]=_e},sourceOf:k=>(Na.find(W=>W.name===k)?.wgsl??Na[0].wgsl).trim(),async setCustomSource(k){let{specs:W,errors:$}=tu(k),Se=Q5+(W.length?d(W).split(`
`).length:0),ce=S(W);e.pushErrorScope("validation");let Le=e.createShaderModule({code:ou+(W.length?d(W)+`
`:"")+k+X5}),je=e.createRenderPipeline({layout:e.createPipelineLayout({bindGroupLayouts:[ce]}),vertex:{module:Le,entryPoint:"vs"},fragment:{module:Le,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),_e=await e.popErrorScope(),B=(await Le.getCompilationInfo()).messages.filter(ae=>ae.type==="error").map(ae=>({line:Math.max(1,ae.lineNum-Se),col:Math.max(1,ae.linePos),message:ae.message}));if(B.length)return B;if(_e)return[{line:1,col:1,message:_e.message}];let U={pipeline:je,layout:ce,channels:[],headerLines:Se,parseErrs:$,sceneBind:null,scratchBind:null};return U.channels=W.map(ae=>{let Me={spec:ae,view:null,load:Promise.resolve()};return Me.load=nu(ae).then(G=>{Me.view=h(G),U.sceneBind=null,U.scratchBind=null}).catch(G=>{Me.error=G.message,console.warn(G.message)}),Me}),R=U,M||(C==="screen"&&ne.screen!==ze?M={kind:"screen"}:C==="surface"&&V!==ze&&V!==Dn&&Object.values(ne.objects).includes(V)?M={kind:"surface",replaceEffect:V}:M={kind:"all"}),Ze(),await Promise.all(U.channels.map(ae=>ae.load)),[...$.map(ae=>({line:ae.line,col:1,message:ae.message,kind:"resource"})),...U.channels.filter(ae=>ae.error).map(ae=>({line:ae.spec.line,col:1,message:ae.error,kind:"resource"}))]},setInputs(k,W,$){D=k,E=W,T=$,re("all")},render(k,W,$,Se,ce){Z+=ce/1e3,oe+=1;let Le=ye();Le.some(B=>B.target==="scratch"||B.source==="scratch")&&Fe($,Se);let je=r>>2;for(let B=0;B<Le.length;B++){let U=B*je;l[U+0]=$,l[U+1]=Se,l[U+2]=1,l[U+3]=Z,l[U+4]=xe[0],l[U+5]=xe[1],l[U+6]=xe[2],l[U+7]=0,l[U+8]=oe,c[U+9]=Le[B].waterPbrUniform,l[U+12]=N[0],l[U+13]=N[1],l[U+14]=N[2],l[U+15]=N[12],l[U+16]=N[3],l[U+17]=N[4],l[U+18]=N[5],l[U+19]=N[13],l[U+20]=N[6],l[U+21]=N[7],l[U+22]=N[8],c[U+23]=Le[B].categoryMask>>>0,l[U+24]=N[9],l[U+25]=N[10],l[U+26]=N[11],c[U+27]=Le[B].flags>>>0,l[U+28]=N[14],l[U+29]=N[15],l[U+30]=0,l[U+31]=0}e.queue.writeBuffer(i,0,s,0,Le.length*r);let _e=0;for(;_e<Le.length;){let B=Le[_e].target,U=B==="scratch"?O:W,ae=k.beginRenderPass({colorAttachments:[{view:U,clearValue:{r:0,g:0,b:0,a:1},loadOp:Le[_e].loadOp,storeOp:"store"}]});for(;_e<Le.length&&Le[_e].target===B;){let Me=fe(Le[_e].effect),G=Oe(Me,Le[_e].source);G&&(ae.setPipeline(Me.pipeline),ae.setBindGroup(0,G,[_e*r]),ae.draw(3)),_e++}ae.end()}}}}function au(e,t,n){e.textContent=t?n:"",e.href=t??"",e.style.display=t?"":"none"}function Ei(e,t,n={}){e.replaceChildren();for(let r of t){let o=document.createElement("option");o.value=r.name,o.textContent=r.name,e.appendChild(o)}if(n.includeMixedOption){let r=document.createElement("option");r.value=Dn,r.textContent="custom (mixed)",r.hidden=!0,r.disabled=!0,e.appendChild(r)}}function pg(e,t,n){e.replaceChildren();let r=document.createElement("div");r.className="fx-panel-header";let o=document.createElement("span");o.className="fx-panel-title",o.textContent="Graphical Filters";let a=document.createElement("div");a.className="fx-panel-actions";let i=document.createElement("button");i.type="button",i.id="fx-reset-btn",i.className="fx-btn fx-btn-reset",i.textContent="reset all";let s=document.createElement("button");s.type="button",s.id="fx-close-btn",s.className="fx-btn fx-btn-close",s.textContent="\xD7",s.setAttribute("aria-label","Close filter panel"),a.append(i,s),r.append(o,a),e.appendChild(r);let l=document.createElement("section");l.className="fx-section",l.dataset.fxSection="screen";let c=document.createElement("div");c.className="fx-section-header";let u=document.createElement("span");u.className="fx-section-title",u.textContent="Screen Effect";let f=document.createElement("span");f.className="fx-section-hint",f.textContent="whole viewport",c.append(u,f);let p=document.createElement("div");p.className="fx-row",p.dataset.fxTarget="screen";let m=document.createElement("label");m.className="fx-label",m.htmlFor="fx-select-screen",m.textContent="Display";let b=document.createElement("div");b.className="fx-controls";let v=document.createElement("select");v.id="fx-select-screen",v.className="fx-select",Ei(v,t),b.appendChild(v),p.append(m,b),l.append(c,p),e.appendChild(l);let h=document.createElement("section");h.className="fx-section",h.dataset.fxSection="objects";let d=document.createElement("div");d.className="fx-section-header";let S=document.createElement("span");S.className="fx-section-title",S.textContent="Per-Object / Surface Effects";let x=document.createElement("span");x.className="fx-section-hint",x.textContent="by draw category",d.append(S,x);let g=document.createElement("div");g.className="fx-row fx-row-preset",g.dataset.fxTarget="all";let A=document.createElement("label");A.className="fx-label",A.htmlFor="fx-select-all",A.textContent="All Surfaces";let D=document.createElement("div");D.className="fx-controls";let E=document.createElement("select");E.id="fx-select-all",E.className="fx-select",Ei(E,n,{includeMixedOption:!0}),D.appendChild(E),g.append(A,D),h.append(d,g);let T=new Map,P=new Map,O;for(let F of vd){let q=document.createElement("div");q.className="fx-group",q.dataset.fxGroup=F.id;let ee=document.createElement("div");ee.className="fx-group-label",ee.textContent=F.label,q.appendChild(ee);for(let fe of pn){if(fe.group!==F.id)continue;let ne=document.createElement("div");ne.className="fx-row",ne.dataset.fxCategory=fe.id;let V=document.createElement("label");V.className="fx-label",V.htmlFor=`fx-cat-${fe.id}`,V.textContent=fe.label;let C=document.createElement("div");C.className="fx-controls";let R=document.createElement("select");if(R.id=`fx-cat-${fe.id}`,R.className="fx-select",R.dataset.fxCategory=fe.id,Ei(R,n),C.appendChild(R),ne.append(V,C),q.appendChild(ne),T.set(fe.id,R),P.set(fe.id,ne),fe.id==="liquids"){let M=document.createElement("div");M.className="fx-row-extras",M.dataset.fxCategoryExtras="liquids";let X=document.createElement("label");X.className="fx-toggle",O=document.createElement("input"),O.type="checkbox",O.id="fx-water-pbr";let be=document.createElement("span");be.textContent="Realtime PBR",X.append(O,be);let pe=document.createElement("span");pe.textContent="off = classic flat",M.append(X,pe),q.appendChild(M)}}h.appendChild(q)}return e.appendChild(h),{root:e,resetBtn:i,closeBtn:s,screenSelect:v,screenRow:p,allSelect:E,allRow:g,catSelects:T,catRows:P,waterPbrCheckbox:O}}function ep(e,t){let n=document.querySelector("#pp-screen"),r=document.querySelector("#pp"),o=document.querySelector("#filters-btn"),a=document.querySelector("#filters-badge"),i=document.querySelector("#filter-panel"),s=document.querySelector("#src"),l=document.querySelector("#author"),c=document.querySelector("#license"),u=new Map;for(let T of t.effects)u.set(T.name,T);let f=Pd(t.effects),p=Ad(t.effects);n&&Ei(n,f),Ei(r,p,{includeMixedOption:!0});let m=i?pg(i,f,p):null;function b(T){let P=u.get(T);au(s,P?.src,"src"),au(l,P?.authorUrl??(P?.author?"#":void 0),P?.author??""),au(c,P?.licenseUrl??(P?.license?"#":void 0),P?.license??"")}function v(T,P){if(T){if(!Array.from(T.options).some(O=>O.value===P)){let O=document.createElement("option");O.value=P,O.textContent=P,O.hidden=!0,T.appendChild(O)}T.value=P}}function h(T,P){let O=Ed(new URLSearchParams(location.search),T,t.effects);kd(O,P);let F=O.toString();history.replaceState(null,"",location.pathname+(F?`?${F}`:"")+location.hash)}function d(T={}){let P=t.getFilterConfig(),O=t.isWaterPbrEnabled(),F=bc(P,t.effects),ee=xc(P)+(O&&P.objects.liquids===ze?1:0),fe=Md(P)||O;if(v(n,P.screen),v(r,F),m){v(m.screenSelect,P.screen),m.screenRow.classList.toggle("is-active",P.screen!==ze),v(m.allSelect,F),m.allRow.classList.toggle("is-active",F!==ze);for(let ne of pn){let V=P.objects[ne.id];v(m.catSelects.get(ne.id)??null,V);let C=V!==ze||ne.id==="liquids"&&O;m.catRows.get(ne.id)?.classList.toggle("is-active",C)}m.waterPbrCheckbox.checked=O,m.resetBtn.disabled=!fe}o&&o.classList.toggle("has-active",ee>0),a&&(ee>0?(a.textContent=String(ee),a.hidden=!1):(a.textContent="0",a.hidden=!0)),b(t.current()),T.persistFilters&&Ld(P),T.persistWaterPbr&&Ys(O),T.updateUrl&&h(P,O),T.notifyEditor&&window.dispatchEvent(new CustomEvent("pp-filter-change",{detail:{effect:t.current()}}))}t.setFilterConfig(Cd(location.search,t.effects)),t.setWaterPbrEnabled(Nd(location.search)),d(),t.onWaterPbrChange?.(()=>{d({updateUrl:!0})}),n?.addEventListener("change",()=>{t.setScreenEffect(n.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),r.addEventListener("change",()=>{r.value!==Dn&&(t.setAllObjectEffects(r.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});function S(T){!m||!o||(m.root.hidden=!T,o.setAttribute("aria-expanded",T?"true":"false"),o.classList.toggle("is-open",T))}if(o?.addEventListener("click",()=>{m&&S(m.root.hidden)}),m){m.closeBtn.addEventListener("click",()=>{S(!1),e.focus()}),m.resetBtn.addEventListener("click",()=>{t.resetFilters(),t.setWaterPbrEnabled(!1),d({persistFilters:!0,persistWaterPbr:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.screenSelect.addEventListener("change",()=>{t.setScreenEffect(m.screenSelect.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.allSelect.addEventListener("change",()=>{m.allSelect.value!==Dn&&(t.setAllObjectEffects(m.allSelect.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});for(let T of pn){let P=m.catSelects.get(T.id);P.addEventListener("change",()=>{t.setObjectEffect(T.id,P.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus()})}m.waterPbrCheckbox.addEventListener("change",()=>{t.setWaterPbrEnabled(m.waterPbrCheckbox.checked),d({persistWaterPbr:!0,updateUrl:!0})}),m.root.addEventListener("keydown",T=>{T.code==="Escape"&&(S(!1),e.focus()),T.stopPropagation()}),e.addEventListener("mousedown",()=>{m.root.hidden||S(!1)})}document.querySelector("#toolbar")?.addEventListener("keydown",T=>{let P=T.target;P&&(P.tagName==="SELECT"||P.tagName==="BUTTON"||P.tagName==="INPUT")&&T.stopPropagation()}),e.style.touchAction="none";let g=()=>Math.min(window.devicePixelRatio,2),A=!1,D=T=>{let P=e.getBoundingClientRect();t.setMouse((T.clientX-P.left)*g(),(T.clientY-P.top)*g(),A)},E=T=>{A=!1,D(T)};e.addEventListener("pointermove",D),e.addEventListener("pointerdown",T=>{A=!0;try{e.setPointerCapture(T.pointerId)}catch{}D(T)}),e.addEventListener("pointerup",E),e.addEventListener("pointercancel",E)}var hg="https://esm.sh/codemirror@6.0.1",Sg="https://esm.sh/@codemirror/lint@6";async function gg(e){let t=new CompressionStream("deflate"),n=t.writable.getWriter();n.write(new TextEncoder().encode(e)),n.close();let r=new Uint8Array(await new Response(t.readable).arrayBuffer()),o="";for(let a of r)o+=String.fromCharCode(a);return btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}async function bg(e){let t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),n=new Uint8Array(t.length);for(let a=0;a<t.length;a++)n[a]=t.charCodeAt(a);let r=new DecompressionStream("deflate"),o=r.writable.getWriter();return o.write(n),o.close(),new Response(r.readable).text()}async function xg(e,t,n){try{let r=await import(hg),o=null;try{o=await import(Sg)}catch(f){console.warn("CodeMirror lint addon unavailable",f)}let{EditorView:a,basicSetup:i}=r,s,l=a.updateListener.of(f=>{f.docChanged&&n(s.state.doc.toString())}),c=a.theme({"&":{height:"100%",fontSize:"12px",color:"#e6e6e6",backgroundColor:"#1e1e1e"},".cm-content":{caretColor:"#fff"},".cm-cursor":{borderLeftColor:"#fff"},".cm-scroller":{overflow:"auto",fontFamily:"monospace",lineHeight:"1.5"},".cm-gutters":{backgroundColor:"#181818",color:"#7a7a7a",border:"none"},".cm-activeLine":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-activeLineGutter":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-tooltip":{maxWidth:"90%",whiteSpace:"pre-wrap",wordBreak:"break-word"}},{dark:!0}),u=[i,c,l];try{s=new a({doc:t,extensions:o?[...u,o.lintGutter()]:u,parent:e})}catch(f){console.warn("lint extension incompatible; editor without inline markers",f),o=null,e.replaceChildren(),s=new a({doc:t,extensions:u,parent:e})}return{getText:()=>s.state.doc.toString(),setText:f=>s.dispatch({changes:{from:0,to:s.state.doc.length,insert:f}}),setErrors:f=>{if(o)try{let p=f.map(m=>{let b=Math.min(Math.max(1,m.line),s.state.doc.lines),v=s.state.doc.line(b);return{from:Math.min(v.from+Math.max(0,m.col-1),v.to),to:v.to,severity:"error",message:m.message}});s.dispatch(o.setDiagnostics(s.state,p))}catch(p){console.warn("lint dispatch failed",p)}}}}catch(r){console.warn("CodeMirror failed to load; using a plain textarea",r);let o=document.createElement("textarea");return o.spellcheck=!1,o.value=t,o.style.cssText="width:100%;height:100%;box-sizing:border-box;resize:none;border:0;outline:0;background:#1e1e1e;color:#e6e6e6;font:12px/1.5 monospace;padding:8px",o.addEventListener("input",()=>n(o.value)),o.addEventListener("keydown",a=>{if(a.key!=="Tab")return;a.preventDefault();let i=o.selectionStart,s=o.selectionEnd;o.value=o.value.slice(0,i)+"  "+o.value.slice(s),o.selectionStart=o.selectionEnd=i+2,n(o.value)}),e.appendChild(o),{getText:()=>o.value,setText:a=>{o.value=a},setErrors:()=>{}}}}function tp(e,t){let n=document.querySelector("#editbtn"),r=document.querySelector("#editor-host"),o=document.querySelector("#savebtn"),a=document.querySelector("#editor-status"),i=document.querySelector("#editor-errors"),s=document.querySelector("#splitter"),l=document.querySelector("#stage"),c=document.querySelector("#pp");if(!n||!r||!o||!a||!i||!s||!l||!c)return;let u=document.querySelector("#pausebtn");u?.addEventListener("click",()=>{let P=window.__game;if(!P)return;let O=P.togglePause();u.textContent=O?"resume":"pause",u.classList.toggle("paused",O)});let f=null,p=!1,m=0,b=P=>{f?.setErrors(P),P.length?(a.textContent=`${P.length} error${P.length>1?"s":""}`,a.style.color="#f66",i.textContent=P.map(O=>`line ${O.line}: ${O.message}`).join(`

`),i.hidden=!1):(a.textContent="compiled \u2713",a.style.color="#8c8",i.textContent="",i.hidden=!0)},v=async P=>b(await t.setCustomSource(P)),h=P=>{p||(clearTimeout(m),m=window.setTimeout(()=>void v(P),300))},d=P=>{f&&(p=!0,f.setText(P),p=!1)},S=!1,x=()=>{S||(S=!0,requestAnimationFrame(()=>{S=!1,dispatchEvent(new Event("resize"))}))},g=async P=>{document.body.classList.add("editing"),n.textContent="close editor",e.style.flexBasis=Math.round(l.clientWidth*2/3)+"px";let O=P??t.sourceOf(t.current());f?d(O):f=await xg(r,O,h),x(),P!==void 0?await v(P):(a.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,a.style.color="#ccc",i.hidden=!0)},A=()=>{document.body.classList.remove("editing"),n.textContent="edit",e.style.flexBasis="",x()};n.addEventListener("click",()=>{document.body.classList.contains("editing")?A():g()});let D=!1;s.addEventListener("pointerdown",P=>{D=!0,s.setPointerCapture(P.pointerId),P.preventDefault()}),s.addEventListener("pointermove",P=>{if(!D)return;let O=l.getBoundingClientRect(),F=Math.max(220,Math.min(O.width-220,P.clientX-O.left));e.style.flexBasis=F+"px",x()});let E=P=>{if(D){D=!1;try{s.releasePointerCapture(P.pointerId)}catch{}x()}};s.addEventListener("pointerup",E),s.addEventListener("pointercancel",E),window.addEventListener("pp-filter-change",()=>{document.body.classList.contains("editing")&&(d(t.sourceOf(t.current())),b([]),a.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,a.style.color="#ccc")}),o.addEventListener("click",async()=>{if(!f)return;let P="post="+await gg(f.getText()),O=new URLSearchParams(location.search);O.delete("pp"),O.delete("screen"),O.delete("obj");let F=O.toString();history.replaceState(null,"",location.pathname+(F?`?${F}`:"")+"#"+P);try{await navigator.clipboard.writeText(location.href),a.textContent="URL copied to clipboard",a.style.color="#8c8"}catch{a.textContent="URL is in the address bar (clipboard blocked)",a.style.color="#8c8"}});let T=/(?:^|[#&])post=([^&]+)/.exec(location.hash);T&&bg(T[1]).then(P=>g(P)).catch(P=>console.warn("bad #post= payload",P))}function np(e){return!navigator.gpu||/webgpu|adapter|requestdevice|gpuadapter/i.test(String(e))}function vg(e,t=typeof location<"u"?location.search:"",n=typeof location<"u"?location.hash:""){let r=t&&t!=="?"?t.startsWith("?")?t:`?${t}`:"",o=n&&n!=="#"?n.startsWith("#")?n:`#${n}`:"";return`${e}${r}${o}`}function _g(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}function rp(e){let t=vg(e),r=_g()?"This browser doesn\u2019t support WebGPU yet, but WebGL2 is ready to run the full game.":"Looks like your browser or device doesn\u2019t support WebGPU yet.",o=document.createElement("div");o.id="webgpu-fallback",o.style.cssText="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;height:100dvh;box-sizing:border-box;background:#111;color:#ddd;font:16px/1.5 system-ui,-apple-system,sans-serif;text-align:center;padding:max(1.5rem,env(safe-area-inset-top)) max(1.5rem,env(safe-area-inset-right)) max(1.5rem,env(safe-area-inset-bottom)) max(1.5rem,env(safe-area-inset-left));";let a=document.createElement("div");a.style.cssText="max-width:30rem;width:100%";let i=document.createElement("h1");i.style.cssText="font-size:1.4rem;margin:0 0 .75rem;color:#fff",i.textContent="WebGPU isn't available";let s=document.createElement("p");s.style.cssText="margin:0 0 1.4rem;color:#ccc",s.textContent=r;let l=document.createElement("p");l.style.cssText="margin:0";let c=document.createElement("a");c.href=t,c.style.cssText="display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:.75rem 1.35rem;border-radius:8px;background:#2b63eb;color:#fff;text-decoration:none;font-weight:600;font-size:1rem;box-sizing:border-box;",c.textContent="Play the WebGL2 version \u2192",l.appendChild(c),a.append(i,s,l),o.appendChild(a),document.body.replaceChildren(o)}var op="./doom1.wad";async function yg(){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let e=document.querySelector("#screen"),t=await fetch(op);if(!t.ok)throw new Error(`${op}: ${t.status}`);let n=new Ri(await t.arrayBuffer()),r=await m5(e,n,{postProcessFactory:J5});ep(e,r.postProcess),tp(e,r.postProcess),await Q4(e,n,r)}yg().catch(e=>{if(np(e)){rp("./index-postprocess-webgl2.html");return}document.body.innerHTML=`<pre style="color:#f44;padding:1rem;white-space:pre-wrap">${e}

${e.stack??""}</pre>`,console.error(e)});
