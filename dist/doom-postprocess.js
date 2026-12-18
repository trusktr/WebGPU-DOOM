var Eo=class{lumps=[];bytes;index=new Map;constructor(t){this.bytes=new Uint8Array(t);let n=new DataView(t),r=String.fromCharCode(...this.bytes.subarray(0,4));if(r!=="IWAD"&&r!=="PWAD")throw new Error(`not a WAD (magic "${r}")`);let a=n.getInt32(4,!0),o=n.getInt32(8,!0);for(let i=0;i<a;i++){let s=o+i*16,l="";for(let c=0;c<8;c++){let f=this.bytes[s+8+c];if(f===0)break;l+=String.fromCharCode(f)}l=l.toUpperCase(),this.lumps.push({name:l,pos:n.getInt32(s,!0),size:n.getInt32(s+4,!0)}),this.index.set(l,i)}}checkNumForName(t){let n=this.index.get(t.toUpperCase());return n===void 0?-1:n}getNumForName(t){let n=this.checkNumForName(t);if(n<0)throw new Error(`W_GetNumForName: ${t} not found`);return n}lumpNum(t){let n=this.lumps[t];if(!n)throw new Error(`W_CacheLumpNum: ${t} out of range`);return this.bytes.subarray(n.pos,n.pos+n.size)}lump(t){return this.lumpNum(this.getNumForName(t))}};function R0(e){return e.checkNumForName("MAP01")>=0?"commercial":e.checkNumForName("E2M1")>=0?"registered":"shareware"}function Vr(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getInt16(0,!0),r=t.getInt16(2,!0),a=t.getInt16(4,!0),o=t.getInt16(6,!0);if(n<=0||r<=0||n>4096||r>4096)throw new Error(`bad patch dimensions ${n}x${r}`);let i=new Uint8Array(n*r*2);for(let s=0;s<n;s++){let l=t.getUint32(8+s*4,!0);if(l>=e.length)throw new Error(`patch column ${s} offset out of range`);for(;;){let c=e[l++];if(c===255)break;let f=e[l++];l++;for(let m=0;m<f;m++){let h=c+m;if(h>=0&&h<r){let d=(h*n+s)*2;i[d+0]=e[l+m],i[d+1]=255}}l+=f,l++}}return{width:n,height:r,data:i,leftOffset:a,topOffset:o}}function I0(e){let n=new Uint8Array(8192),r=Math.min(4096,e.length);for(let a=0;a<r;a++)n[a*2+0]=e[a],n[a*2+1]=255;return{width:64,height:64,data:n,leftOffset:0,topOffset:0}}function Yi(e,t){let n="";for(let r=0;r<8;r++){let a=e[t+r];if(a===0)break;n+=String.fromCharCode(a)}return n.toUpperCase()}function U5(e){let t=e.lump("PNAMES"),r=new DataView(t.buffer,t.byteOffset,t.byteLength).getInt32(0,!0),a=[];for(let o=0;o<r;o++)a.push(Yi(t,4+o*8));return a}function O0(e,t,n,r){if(e.checkNumForName(t)<0)return;let a=e.lump(t),o=new DataView(a.buffer,a.byteOffset,a.byteLength),i=o.getInt32(0,!0);for(let s=0;s<i;s++){let l=o.getInt32(4+s*4,!0),c=Yi(a,l),f=o.getInt16(l+12,!0),m=o.getInt16(l+14,!0),h=o.getInt16(l+20,!0);if(f<=0||m<=0)continue;let d=new Uint8Array(f*m*2);for(let x=0;x<h;x++){let S=l+22+x*10,u=o.getInt16(S,!0),g=o.getInt16(S+2,!0),y=o.getInt16(S+4,!0),v=n[y];if(v===void 0)continue;let E=e.checkNumForName(v);if(E<0)continue;let G;try{G=Vr(e.lumpNum(E))}catch{continue}for(let Z=0;Z<G.height;Z++){let C=g+Z;if(!(C<0||C>=m))for(let P=0;P<G.width;P++){let M=u+P;if(M<0||M>=f)continue;let F=(Z*G.width+P)*2;if(G.data[F+1]===0)continue;let L=(C*f+M)*2;d[L+0]=G.data[F+0],d[L+1]=255}}}let p=!1;for(let x=1;x<d.length;x+=2)if(d[x]===0){p=!0;break}r.set(c,{name:c,width:f,height:m,data:d,masked:p,leftOffset:0,topOffset:0,category:"walls"})}}function D0(e){let t=U5(e),n=new Map;return O0(e,"TEXTURE1",t,n),O0(e,"TEXTURE2",t,n),n}function F0(e){let t=new Map;for(let n of["TEXTURE1","TEXTURE2"]){if(e.checkNumForName(n)<0)continue;let r=e.lump(n),a=new DataView(r.buffer,r.byteOffset,r.byteLength),o=a.getInt32(0,!0);for(let i=0;i<o;i++){let s=a.getInt32(4+i*4,!0),l=Yi(r,s),c=a.getInt16(s+14,!0);c>0&&t.set(l,c)}}return t}function U0(e,t){let n=1,r=1;for(let c of t)n=Math.max(n,c.width),r=Math.max(r,c.height);let a=e.limits.maxTextureArrayLayers;if(t.length>a)throw new Error(`${t.length} textures exceeds maxTextureArrayLayers (${a})`);let o=e.createTexture({label:"doom-textures",size:[n,r,t.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),i=new Map,s=new Float32Array(t.length*4);for(let c=0;c<t.length;c++){let f=t[c];i.set(f.name,c),s[c*4+0]=f.width,s[c*4+1]=f.height,s[c*4+2]=f.leftOffset,s[c*4+3]=f.topOffset,e.queue.writeTexture({texture:o,origin:[0,0,c]},f.data,{bytesPerRow:f.width*2,rowsPerImage:f.height},[f.width,f.height,1])}let l=e.createBuffer({label:"texture-sizes",size:Math.max(16,s.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(l,0,s),{texture:o,sizes:l,layerOf:i,layerCount:t.length}}function Xi(e,t,n,r,a){if(e.length===0)return e;let o=s=>(s.x-t)*a-(s.y-n)*r,i=[];for(let s=0;s<e.length;s++){let l=e[s],c=e[(s+1)%e.length],f=o(l),m=o(c);if(f>=0&&i.push(l),f<0&&m>0||f>0&&m<0){let h=f/(f-m);i.push({x:l.x+h*(c.x-l.x),y:l.y+h*(c.y-l.y)})}}return i}function qi(e,t=.01){let n=[];for(let r of e){let a=n[n.length-1];a&&Math.abs(r.x-a.x)<t&&Math.abs(r.y-a.y)<t||n.push(r)}for(;n.length>1;){let r=n[0],a=n[n.length-1];if(Math.abs(r.x-a.x)<t&&Math.abs(r.y-a.y)<t)n.pop();else break}return n}function G5(e){let r=new Map,a=[],o=[];for(let i of e)if(i)for(let s=0;s<i.length;s++)a.push({poly:i,i:s});for(let i of a){let s=i.poly[i.i],l=Math.floor(s.x/2),c=Math.floor(s.y/2),f=null;for(let m=-1;m<=1&&!f;m++)for(let h=-1;h<=1&&!f;h++){let d=r.get(`${l+m},${c+h}`);if(d){for(let p of d)if((p.x-s.x)**2+(p.y-s.y)**2<1.44){f=p;break}}}if(!f){f={x:s.x,y:s.y,sx:0,sy:0,n:0};let m=`${l},${c}`,h=r.get(m);h||r.set(m,h=[]),h.push(f)}f.sx+=s.x,f.sy+=s.y,f.n++,o.push(f)}for(let i=0;i<a.length;i++){let s=o[i];a[i].poly[a[i].i].x=s.sx/s.n,a[i].poly[a[i].i].y=s.sy/s.n}for(let i=0;i<e.length;i++)e[i]&&(e[i]=qi(e[i]))}function B5(e){let a=new Map,o=new Set;for(let i of e)if(i)for(let s of i){let l=`${Math.round(s.x*4)},${Math.round(s.y*4)}`;if(o.has(l))continue;o.add(l);let c=`${Math.floor(s.x/8)},${Math.floor(s.y/8)}`,f=a.get(c);f||a.set(c,f=[]),f.push(s)}for(let i=0;i<e.length;i++){let s=e[i];if(!s||s.length<3)continue;let l=0;for(let h=0;h<s.length;h++){let d=s[h],p=s[(h+1)%s.length];l+=d.x*p.y-p.x*d.y}let c=l>=0?1:-1,f=[];for(let h=0;h<s.length;h++){let d=s[h],p=s[(h+1)%s.length];f.push(d);let x=p.x-d.x,S=p.y-d.y,u=Math.hypot(x,S);if(u<2*1.5)continue;let g=x/u,y=S/u,v=[],E=Math.min(d.x,p.x)-2.5,G=Math.max(d.x,p.x)+2.5,Z=Math.min(d.y,p.y)-2.5,C=Math.max(d.y,p.y)+2.5;for(let P=Math.floor(E/8);P<=Math.floor(G/8);P++)for(let M=Math.floor(Z/8);M<=Math.floor(C/8);M++){let F=a.get(`${P},${M}`);if(F)for(let L of F){let ne=(L.x-d.x)*g+(L.y-d.y)*y;if(ne<1.5||ne>u-1.5)continue;let R=(x*(L.y-d.y)-S*(L.x-d.x))/u;Math.abs(R)>=2.5||R*c>.05||Math.abs(R)>.25*Math.min(ne,u-ne)||v.push({t:ne,v:L})}}v.sort((P,M)=>P.t-M.t);for(let P of v)f.push({x:P.v.x,y:P.v.y,ins:!0})}let m=!0;for(;m&&f.length>3;){m=!1;for(let h=0;h<f.length;h++){let d=f[(h-1+f.length)%f.length],p=f[h],x=f[(h+1)%f.length],S=(p.x-d.x)*(x.y-p.y)-(p.y-d.y)*(x.x-p.x),u=Math.hypot(p.x-d.x,p.y-d.y)*Math.hypot(x.x-p.x,x.y-p.y)||1;if(S/u*c>=-.002)continue;let g=p.ins,y=d.ins,v=x.ins,E=g?h:y?(h-1+f.length)%f.length:v?(h+1)%f.length:-1;if(E>=0){f.splice(E,1),m=!0;break}}}e[i]=qi(f)}}function G0(e){let t=new Array(e.subSectors.length),n=1/0,r=1/0,a=-1/0,o=-1/0;for(let c of e.vertexes)c.x<n&&(n=c.x),c.y<r&&(r=c.y),c.x>a&&(a=c.x),c.y>o&&(o=c.y);let i=1024;n-=i,r-=i,a+=i,o+=i;let s=e.nodes.length-1;if(s<0)return t;let l=(c,f)=>{if(c&32768){let h=c&-32769;if(h>=t.length)return;let d=f,p=e.subSectors[h];for(let x=0;x<p.numSegs&&d.length>0;x++){let S=e.segs[p.firstSeg+x];if(!S)continue;let u=e.vertexes[S.v1],g=e.vertexes[S.v2];!u||!g||(d=Xi(d,u.x,u.y,g.x-u.x,g.y-u.y))}t[h]=qi(d);return}let m=e.nodes[c];m&&(l(m.children[0],Xi(f,m.x,m.y,m.dx,m.dy)),l(m.children[1],Xi(f,m.x,m.y,-m.dx,-m.dy)))};return l(s,[{x:n,y:r},{x:a,y:r},{x:a,y:o},{x:n,y:o}]),G5(t),B5(t),t}function Lo(e,t){let n=e.subSectors[t],r=e.segs[n.firstSeg];if(!r)return-1;let a=e.lineDefs[r.lineDef];if(!a)return-1;let o=a.sideNum[r.side],i=e.sideDefs[o];return i?i.sector:-1}function Ia(e,t){let n="";for(let r=0;r<8;r++){let a=e[t+r];if(a===0)break;n+=String.fromCharCode(a)}return n.toUpperCase()}function ir(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function B0(e,t){let n=e.getNumForName(t),r=[];{let S=e.lumpNum(n+4),u=ir(S);for(let g=0;g+4<=S.length;g+=4)r.push({x:u.getInt16(g,!0),y:u.getInt16(g+2,!0)})}let a=[];{let S=e.lumpNum(n+8),u=ir(S);for(let g=0;g+26<=S.length;g+=26)a.push({floorHeight:u.getInt16(g,!0),ceilingHeight:u.getInt16(g+2,!0),floorPic:Ia(S,g+4),ceilingPic:Ia(S,g+12),lightLevel:u.getInt16(g+20,!0),special:u.getInt16(g+22,!0),tag:u.getInt16(g+24,!0),lines:[]})}let o=[];{let S=e.lumpNum(n+3),u=ir(S);for(let g=0;g+30<=S.length;g+=30)o.push({textureOffset:u.getInt16(g,!0),rowOffset:u.getInt16(g+2,!0),topTexture:Ia(S,g+4),bottomTexture:Ia(S,g+12),midTexture:Ia(S,g+20),sector:u.getInt16(g+28,!0)})}let i=[];{let S=e.lumpNum(n+2),u=ir(S);for(let g=0;g+14<=S.length;g+=14)i.push({v1:u.getUint16(g,!0),v2:u.getUint16(g+2,!0),flags:u.getInt16(g+4,!0),special:u.getInt16(g+6,!0),tag:u.getInt16(g+8,!0),sideNum:[u.getInt16(g+10,!0),u.getInt16(g+12,!0)]})}let s=[];{let S=e.lumpNum(n+5),u=ir(S);for(let g=0;g+12<=S.length;g+=12)s.push({v1:u.getUint16(g,!0),v2:u.getUint16(g+2,!0),angle:u.getInt16(g+4,!0),lineDef:u.getUint16(g+6,!0),side:u.getInt16(g+8,!0),offset:u.getInt16(g+10,!0)})}let l=[];{let S=e.lumpNum(n+6),u=ir(S);for(let g=0;g+4<=S.length;g+=4)l.push({numSegs:u.getUint16(g,!0),firstSeg:u.getUint16(g+2,!0)})}let c=[];{let S=e.lumpNum(n+7),u=ir(S);for(let g=0;g+28<=S.length;g+=28){let y=v=>[u.getInt16(g+8+v*8,!0),u.getInt16(g+10+v*8,!0),u.getInt16(g+12+v*8,!0),u.getInt16(g+14+v*8,!0)];c.push({x:u.getInt16(g,!0),y:u.getInt16(g+2,!0),dx:u.getInt16(g+4,!0),dy:u.getInt16(g+6,!0),bbox:[y(0),y(1)],children:[u.getUint16(g+24,!0),u.getUint16(g+26,!0)]})}}let f=e.lumpNum(n+10),m=new Int16Array(f.length>>1);{let S=ir(f);for(let u=0;u<m.length;u++)m[u]=S.getInt16(u*2,!0)}let h={originX:m[0],originY:m[1],width:m[2],height:m[3],data:m},d=e.lumpNum(n+9),p=Math.ceil(a.length*a.length/8),x=d.length>=p?d:new Uint8Array(p);for(let S=0;S<i.length;S++){let u=i[S],g=u.sideNum[0]>=0?o[u.sideNum[0]]:void 0,y=u.sideNum[1]>=0?o[u.sideNum[1]]:void 0;g&&a[g.sector]&&a[g.sector].lines.push(S),y&&a[y.sector]&&y.sector!==g?.sector&&a[y.sector].lines.push(S)}return{name:t,vertexes:r,sectors:a,sideDefs:o,lineDefs:i,segs:s,subSectors:l,nodes:c,blockMap:h,reject:x}}function $i(e,t,n){let r=e.blockMap;if(t<0||n<0||t>=r.width||n>=r.height)return[];let a=r.data[4+n*r.width+t],o=[];for(;a<r.data.length&&r.data[a]!==-1;a++)o.push(r.data[a]);return o}function K(e,t){let n=e>>16,r=e&65535,a=t>>16,o=t&65535;return(Math.imul(n,a)<<16)+Math.imul(n,o)+Math.imul(r,a)+(r*o>>>16)|0}function et(e,t){let n=Math.abs(e)|0,r=Math.abs(t)|0;return n>>14>=r?(e^t)<0?-2147483648:2147483647:H5(e/t*65536)}function H5(e){return Math.trunc(e)|0}var Z5=[{istexture:!1,last:"NUKAGE3",first:"NUKAGE1",speed:8},{istexture:!1,last:"FWATER4",first:"FWATER1",speed:8},{istexture:!1,last:"SWATER4",first:"SWATER1",speed:8},{istexture:!1,last:"LAVA4",first:"LAVA1",speed:8},{istexture:!1,last:"BLOOD3",first:"BLOOD1",speed:8},{istexture:!1,last:"RROCK08",first:"RROCK05",speed:8},{istexture:!1,last:"SLIME04",first:"SLIME01",speed:8},{istexture:!1,last:"SLIME08",first:"SLIME05",speed:8},{istexture:!1,last:"SLIME12",first:"SLIME09",speed:8},{istexture:!0,last:"BLODGR4",first:"BLODGR1",speed:8},{istexture:!0,last:"SLADRIP3",first:"SLADRIP1",speed:8},{istexture:!0,last:"BLODRIP4",first:"BLODRIP1",speed:8},{istexture:!0,last:"FIREWALL",first:"FIREWALA",speed:8},{istexture:!0,last:"GSTFONT3",first:"GSTFONT1",speed:8},{istexture:!0,last:"FIRELAVA",first:"FIRELAV3",speed:8},{istexture:!0,last:"FIREMAG3",first:"FIREMAG1",speed:8},{istexture:!0,last:"FIREBLU2",first:"FIREBLU1",speed:8},{istexture:!0,last:"ROCKRED3",first:"ROCKRED1",speed:8},{istexture:!0,last:"BFALL4",first:"BFALL1",speed:8},{istexture:!0,last:"SFALL4",first:"SFALL1",speed:8},{istexture:!0,last:"WFALL4",first:"WFALL1",speed:8},{istexture:!0,last:"DBRAIN4",first:"DBRAIN1",speed:8}];function H0(e,t){let n=[];for(let r of Z5){let a;if(r.istexture){let o=t.indexOf(r.first),i=t.indexOf(r.last);if(o<0||i<0||i<o)continue;a=t.slice(o,i+1)}else{let o=e.checkNumForName(r.first),i=e.checkNumForName(r.last);if(o<0||i<0||i<o)continue;a=[];for(let s=o;s<=i;s++)a.push(e.lumps[s].name.toUpperCase())}a.length>=2&&n.push({istexture:r.istexture,names:a,speed:r.speed})}return n}function Z0(e,t,n){for(let r of e){let a=r.layers.length,o=Math.floor(t/r.speed);for(let i=0;i<a;i++)n[r.layers[i]]=r.layers[(o+i)%a]}}function W0(e,t,n,r){return t===r?-1:e===n?1:0}var I={MF_SPECIAL:1,MF_SOLID:2,MF_SHOOTABLE:4,MF_NOSECTOR:8,MF_NOBLOCKMAP:16,MF_AMBUSH:32,MF_JUSTHIT:64,MF_JUSTATTACKED:128,MF_SPAWNCEILING:256,MF_NOGRAVITY:512,MF_DROPOFF:1024,MF_PICKUP:2048,MF_NOCLIP:4096,MF_SLIDE:8192,MF_FLOAT:16384,MF_TELEPORT:32768,MF_MISSILE:65536,MF_DROPPED:131072,MF_SHADOW:262144,MF_NOBLOOD:524288,MF_CORPSE:1048576,MF_INFLOAT:2097152,MF_COUNTKILL:4194304,MF_COUNTITEM:8388608,MF_SKULLFLY:16777216,MF_NOTDMATCH:33554432,MF_TRANSLATION:201326592,MF_TRANSSHIFT:26},An=["TROO","SHTG","PUNG","PISG","PISF","SHTF","SHT2","CHGG","CHGF","MISG","MISF","SAWG","PLSG","PLSF","BFGG","BFGF","BLUD","PUFF","BAL1","BAL2","PLSS","PLSE","MISL","BFS1","BFE1","BFE2","TFOG","IFOG","PLAY","POSS","SPOS","VILE","FIRE","FATB","FBXP","SKEL","MANF","FATT","CPOS","SARG","HEAD","BAL7","BOSS","BOS2","SKUL","SPID","BSPI","APLS","APBX","CYBR","PAIN","SSWV","KEEN","BBRN","BOSF","ARM1","ARM2","BAR1","BEXP","FCAN","BON1","BON2","BKEY","RKEY","YKEY","BSKU","RSKU","YSKU","STIM","MEDI","SOUL","PINV","PSTR","PINS","MEGA","SUIT","PMAP","PVIS","CLIP","AMMO","ROCK","BROK","CELL","CELP","SHEL","SBOX","BPAK","BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2","COLU","SMT2","GOR1","POL2","POL5","POL4","POL3","POL1","POL6","GOR2","GOR3","GOR4","GOR5","SMIT","COL1","COL2","COL3","COL4","CAND","CBRA","COL6","TRE1","TRE2","ELEC","CEYE","FSKU","COL5","TBLU","TGRN","TRED","SMBT","SMGT","SMRT","HDB1","HDB2","HDB3","HDB4","HDB5","HDB6","POB1","POB2","BRS1","TLMP","TLP2"],rt=[{sprite:0,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:1,frame:4,fullbright:!1,tics:0,action:"A_Light0",nextState:0},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:2},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:3},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:4},{sprite:2,frame:1,fullbright:!1,tics:4,action:null,nextState:6},{sprite:2,frame:2,fullbright:!1,tics:4,action:"A_Punch",nextState:7},{sprite:2,frame:3,fullbright:!1,tics:5,action:null,nextState:8},{sprite:2,frame:2,fullbright:!1,tics:4,action:null,nextState:9},{sprite:2,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:2},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:10},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:11},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:12},{sprite:3,frame:0,fullbright:!1,tics:4,action:null,nextState:14},{sprite:3,frame:1,fullbright:!1,tics:6,action:"A_FirePistol",nextState:15},{sprite:3,frame:2,fullbright:!1,tics:4,action:null,nextState:16},{sprite:3,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:10},{sprite:4,frame:0,fullbright:!0,tics:7,action:"A_Light1",nextState:1},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:18},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:19},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:20},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:22},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun",nextState:23},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:24},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:25},{sprite:1,frame:3,fullbright:!1,tics:4,action:null,nextState:26},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:27},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:28},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:29},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_ReFire",nextState:18},{sprite:5,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:31},{sprite:5,frame:1,fullbright:!0,tics:3,action:"A_Light2",nextState:1},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:32},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:33},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:34},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:36},{sprite:6,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun2",nextState:37},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:38},{sprite:6,frame:2,fullbright:!1,tics:7,action:"A_CheckReload",nextState:39},{sprite:6,frame:3,fullbright:!1,tics:7,action:"A_OpenShotgun2",nextState:40},{sprite:6,frame:4,fullbright:!1,tics:7,action:null,nextState:41},{sprite:6,frame:5,fullbright:!1,tics:7,action:"A_LoadShotgun2",nextState:42},{sprite:6,frame:6,fullbright:!1,tics:6,action:null,nextState:43},{sprite:6,frame:7,fullbright:!1,tics:6,action:"A_CloseShotgun2",nextState:44},{sprite:6,frame:0,fullbright:!1,tics:5,action:"A_ReFire",nextState:32},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:46},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:33},{sprite:6,frame:8,fullbright:!0,tics:5,action:"A_Light1",nextState:48},{sprite:6,frame:9,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:49},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:50},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:51},{sprite:7,frame:0,fullbright:!1,tics:4,action:"A_FireCGun",nextState:53},{sprite:7,frame:1,fullbright:!1,tics:4,action:"A_FireCGun",nextState:54},{sprite:7,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:49},{sprite:8,frame:0,fullbright:!0,tics:5,action:"A_Light1",nextState:1},{sprite:8,frame:1,fullbright:!0,tics:5,action:"A_Light2",nextState:1},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:57},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:58},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:59},{sprite:9,frame:1,fullbright:!1,tics:8,action:"A_GunFlash",nextState:61},{sprite:9,frame:1,fullbright:!1,tics:12,action:"A_FireMissile",nextState:62},{sprite:9,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:57},{sprite:10,frame:0,fullbright:!0,tics:3,action:"A_Light1",nextState:64},{sprite:10,frame:1,fullbright:!0,tics:4,action:null,nextState:65},{sprite:10,frame:2,fullbright:!0,tics:4,action:"A_Light2",nextState:66},{sprite:10,frame:3,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:11,frame:2,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:68},{sprite:11,frame:3,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:67},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Lower",nextState:69},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Raise",nextState:70},{sprite:11,frame:0,fullbright:!1,tics:4,action:"A_Saw",nextState:72},{sprite:11,frame:1,fullbright:!1,tics:4,action:"A_Saw",nextState:73},{sprite:11,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:67},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:74},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:75},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:76},{sprite:12,frame:0,fullbright:!1,tics:3,action:"A_FirePlasma",nextState:78},{sprite:12,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:74},{sprite:13,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:13,frame:1,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:81},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:82},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:83},{sprite:14,frame:0,fullbright:!1,tics:20,action:"A_BFGsound",nextState:85},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_GunFlash",nextState:86},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_FireBFG",nextState:87},{sprite:14,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:81},{sprite:15,frame:0,fullbright:!0,tics:11,action:"A_Light1",nextState:89},{sprite:15,frame:1,fullbright:!0,tics:6,action:"A_Light2",nextState:1},{sprite:16,frame:2,fullbright:!1,tics:8,action:null,nextState:91},{sprite:16,frame:1,fullbright:!1,tics:8,action:null,nextState:92},{sprite:16,frame:0,fullbright:!1,tics:8,action:null,nextState:0},{sprite:17,frame:0,fullbright:!0,tics:4,action:null,nextState:94},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:95},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:96},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:18,frame:0,fullbright:!0,tics:4,action:null,nextState:98},{sprite:18,frame:1,fullbright:!0,tics:4,action:null,nextState:97},{sprite:18,frame:2,fullbright:!0,tics:6,action:null,nextState:100},{sprite:18,frame:3,fullbright:!0,tics:6,action:null,nextState:101},{sprite:18,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:19,frame:0,fullbright:!0,tics:4,action:null,nextState:103},{sprite:19,frame:1,fullbright:!0,tics:4,action:null,nextState:102},{sprite:19,frame:2,fullbright:!0,tics:6,action:null,nextState:105},{sprite:19,frame:3,fullbright:!0,tics:6,action:null,nextState:106},{sprite:19,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:20,frame:0,fullbright:!0,tics:6,action:null,nextState:108},{sprite:20,frame:1,fullbright:!0,tics:6,action:null,nextState:107},{sprite:21,frame:0,fullbright:!0,tics:4,action:null,nextState:110},{sprite:21,frame:1,fullbright:!0,tics:4,action:null,nextState:111},{sprite:21,frame:2,fullbright:!0,tics:4,action:null,nextState:112},{sprite:21,frame:3,fullbright:!0,tics:4,action:null,nextState:113},{sprite:21,frame:4,fullbright:!0,tics:4,action:null,nextState:0},{sprite:22,frame:0,fullbright:!0,tics:1,action:null,nextState:114},{sprite:23,frame:0,fullbright:!0,tics:4,action:null,nextState:116},{sprite:23,frame:1,fullbright:!0,tics:4,action:null,nextState:115},{sprite:24,frame:0,fullbright:!0,tics:8,action:null,nextState:118},{sprite:24,frame:1,fullbright:!0,tics:8,action:null,nextState:119},{sprite:24,frame:2,fullbright:!0,tics:8,action:"A_BFGSpray",nextState:120},{sprite:24,frame:3,fullbright:!0,tics:8,action:null,nextState:121},{sprite:24,frame:4,fullbright:!0,tics:8,action:null,nextState:122},{sprite:24,frame:5,fullbright:!0,tics:8,action:null,nextState:0},{sprite:25,frame:0,fullbright:!0,tics:8,action:null,nextState:124},{sprite:25,frame:1,fullbright:!0,tics:8,action:null,nextState:125},{sprite:25,frame:2,fullbright:!0,tics:8,action:null,nextState:126},{sprite:25,frame:3,fullbright:!0,tics:8,action:null,nextState:0},{sprite:22,frame:1,fullbright:!0,tics:8,action:"A_Explode",nextState:128},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:129},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:131},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:132},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:133},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:134},{sprite:26,frame:2,fullbright:!0,tics:6,action:null,nextState:135},{sprite:26,frame:3,fullbright:!0,tics:6,action:null,nextState:136},{sprite:26,frame:4,fullbright:!0,tics:6,action:null,nextState:137},{sprite:26,frame:5,fullbright:!0,tics:6,action:null,nextState:138},{sprite:26,frame:6,fullbright:!0,tics:6,action:null,nextState:139},{sprite:26,frame:7,fullbright:!0,tics:6,action:null,nextState:140},{sprite:26,frame:8,fullbright:!0,tics:6,action:null,nextState:141},{sprite:26,frame:9,fullbright:!0,tics:6,action:null,nextState:0},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:143},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:144},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:145},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:146},{sprite:27,frame:2,fullbright:!0,tics:6,action:null,nextState:147},{sprite:27,frame:3,fullbright:!0,tics:6,action:null,nextState:148},{sprite:27,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:4,action:null,nextState:151},{sprite:28,frame:1,fullbright:!1,tics:4,action:null,nextState:152},{sprite:28,frame:2,fullbright:!1,tics:4,action:null,nextState:153},{sprite:28,frame:3,fullbright:!1,tics:4,action:null,nextState:150},{sprite:28,frame:4,fullbright:!1,tics:12,action:null,nextState:149},{sprite:28,frame:5,fullbright:!0,tics:6,action:null,nextState:154},{sprite:28,frame:6,fullbright:!1,tics:4,action:null,nextState:157},{sprite:28,frame:6,fullbright:!1,tics:4,action:"A_Pain",nextState:149},{sprite:28,frame:7,fullbright:!1,tics:10,action:null,nextState:159},{sprite:28,frame:8,fullbright:!1,tics:10,action:"A_PlayerScream",nextState:160},{sprite:28,frame:9,fullbright:!1,tics:10,action:"A_Fall",nextState:161},{sprite:28,frame:10,fullbright:!1,tics:10,action:null,nextState:162},{sprite:28,frame:11,fullbright:!1,tics:10,action:null,nextState:163},{sprite:28,frame:12,fullbright:!1,tics:10,action:null,nextState:164},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:14,fullbright:!1,tics:5,action:null,nextState:166},{sprite:28,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:167},{sprite:28,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:168},{sprite:28,frame:17,fullbright:!1,tics:5,action:null,nextState:169},{sprite:28,frame:18,fullbright:!1,tics:5,action:null,nextState:170},{sprite:28,frame:19,fullbright:!1,tics:5,action:null,nextState:171},{sprite:28,frame:20,fullbright:!1,tics:5,action:null,nextState:172},{sprite:28,frame:21,fullbright:!1,tics:5,action:null,nextState:173},{sprite:28,frame:22,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:175},{sprite:29,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:174},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:177},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:178},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:179},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:180},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:181},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:182},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:183},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:176},{sprite:29,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:185},{sprite:29,frame:5,fullbright:!1,tics:8,action:"A_PosAttack",nextState:186},{sprite:29,frame:4,fullbright:!1,tics:8,action:null,nextState:176},{sprite:29,frame:6,fullbright:!1,tics:3,action:null,nextState:188},{sprite:29,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:176},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:190},{sprite:29,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:191},{sprite:29,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:192},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:193},{sprite:29,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:12,fullbright:!1,tics:5,action:null,nextState:195},{sprite:29,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:196},{sprite:29,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:197},{sprite:29,frame:15,fullbright:!1,tics:5,action:null,nextState:198},{sprite:29,frame:16,fullbright:!1,tics:5,action:null,nextState:199},{sprite:29,frame:17,fullbright:!1,tics:5,action:null,nextState:200},{sprite:29,frame:18,fullbright:!1,tics:5,action:null,nextState:201},{sprite:29,frame:19,fullbright:!1,tics:5,action:null,nextState:202},{sprite:29,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:204},{sprite:29,frame:9,fullbright:!1,tics:5,action:null,nextState:205},{sprite:29,frame:8,fullbright:!1,tics:5,action:null,nextState:206},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:176},{sprite:30,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:208},{sprite:30,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:207},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:210},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:211},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:212},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:213},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:214},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:215},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:216},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:209},{sprite:30,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:218},{sprite:30,frame:5,fullbright:!0,tics:10,action:"A_SPosAttack",nextState:219},{sprite:30,frame:4,fullbright:!1,tics:10,action:null,nextState:209},{sprite:30,frame:6,fullbright:!1,tics:3,action:null,nextState:221},{sprite:30,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:209},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:223},{sprite:30,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:224},{sprite:30,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:225},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:226},{sprite:30,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:12,fullbright:!1,tics:5,action:null,nextState:228},{sprite:30,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:229},{sprite:30,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:230},{sprite:30,frame:15,fullbright:!1,tics:5,action:null,nextState:231},{sprite:30,frame:16,fullbright:!1,tics:5,action:null,nextState:232},{sprite:30,frame:17,fullbright:!1,tics:5,action:null,nextState:233},{sprite:30,frame:18,fullbright:!1,tics:5,action:null,nextState:234},{sprite:30,frame:19,fullbright:!1,tics:5,action:null,nextState:235},{sprite:30,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:11,fullbright:!1,tics:5,action:null,nextState:237},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:238},{sprite:30,frame:9,fullbright:!1,tics:5,action:null,nextState:239},{sprite:30,frame:8,fullbright:!1,tics:5,action:null,nextState:240},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:209},{sprite:31,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:242},{sprite:31,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:241},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:244},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:245},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:246},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:247},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:248},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:249},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:250},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:251},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:252},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:253},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:254},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:243},{sprite:31,frame:6,fullbright:!0,tics:0,action:"A_VileStart",nextState:256},{sprite:31,frame:6,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:257},{sprite:31,frame:7,fullbright:!0,tics:8,action:"A_VileTarget",nextState:258},{sprite:31,frame:8,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:259},{sprite:31,frame:9,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:260},{sprite:31,frame:10,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:261},{sprite:31,frame:11,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:262},{sprite:31,frame:12,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:263},{sprite:31,frame:13,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:264},{sprite:31,frame:14,fullbright:!0,tics:8,action:"A_VileAttack",nextState:265},{sprite:31,frame:15,fullbright:!0,tics:20,action:null,nextState:243},{sprite:31,frame:26,fullbright:!0,tics:10,action:null,nextState:267},{sprite:31,frame:27,fullbright:!0,tics:10,action:null,nextState:268},{sprite:31,frame:28,fullbright:!0,tics:10,action:null,nextState:243},{sprite:31,frame:16,fullbright:!1,tics:5,action:null,nextState:270},{sprite:31,frame:16,fullbright:!1,tics:5,action:"A_Pain",nextState:243},{sprite:31,frame:16,fullbright:!1,tics:7,action:null,nextState:272},{sprite:31,frame:17,fullbright:!1,tics:7,action:"A_Scream",nextState:273},{sprite:31,frame:18,fullbright:!1,tics:7,action:"A_Fall",nextState:274},{sprite:31,frame:19,fullbright:!1,tics:7,action:null,nextState:275},{sprite:31,frame:20,fullbright:!1,tics:7,action:null,nextState:276},{sprite:31,frame:21,fullbright:!1,tics:7,action:null,nextState:277},{sprite:31,frame:22,fullbright:!1,tics:7,action:null,nextState:278},{sprite:31,frame:23,fullbright:!1,tics:5,action:null,nextState:279},{sprite:31,frame:24,fullbright:!1,tics:5,action:null,nextState:280},{sprite:31,frame:25,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_StartFire",nextState:282},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:283},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_Fire",nextState:284},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:285},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:286},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:287},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:288},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:289},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:290},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:291},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:292},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:293},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:294},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:295},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:296},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:297},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:298},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:299},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:300},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:301},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:302},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:303},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:304},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:305},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:306},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:307},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:308},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:309},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:310},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:0},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:312},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:313},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:314},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:315},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:33,frame:0,fullbright:!0,tics:2,action:"A_Tracer",nextState:317},{sprite:33,frame:1,fullbright:!0,tics:2,action:"A_Tracer",nextState:316},{sprite:34,frame:0,fullbright:!0,tics:8,action:null,nextState:319},{sprite:34,frame:1,fullbright:!0,tics:6,action:null,nextState:320},{sprite:34,frame:2,fullbright:!0,tics:4,action:null,nextState:0},{sprite:35,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:322},{sprite:35,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:321},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:324},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:325},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:326},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:327},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:328},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:329},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:330},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:331},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:332},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:333},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:334},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:323},{sprite:35,frame:6,fullbright:!1,tics:0,action:"A_FaceTarget",nextState:336},{sprite:35,frame:6,fullbright:!1,tics:6,action:"A_SkelWhoosh",nextState:337},{sprite:35,frame:7,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:338},{sprite:35,frame:8,fullbright:!1,tics:6,action:"A_SkelFist",nextState:323},{sprite:35,frame:9,fullbright:!0,tics:0,action:"A_FaceTarget",nextState:340},{sprite:35,frame:9,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:341},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_SkelMissile",nextState:342},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:344},{sprite:35,frame:11,fullbright:!1,tics:5,action:"A_Pain",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:7,action:null,nextState:346},{sprite:35,frame:12,fullbright:!1,tics:7,action:null,nextState:347},{sprite:35,frame:13,fullbright:!1,tics:7,action:"A_Scream",nextState:348},{sprite:35,frame:14,fullbright:!1,tics:7,action:"A_Fall",nextState:349},{sprite:35,frame:15,fullbright:!1,tics:7,action:null,nextState:350},{sprite:35,frame:16,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:35,frame:16,fullbright:!1,tics:5,action:null,nextState:352},{sprite:35,frame:15,fullbright:!1,tics:5,action:null,nextState:353},{sprite:35,frame:14,fullbright:!1,tics:5,action:null,nextState:354},{sprite:35,frame:13,fullbright:!1,tics:5,action:null,nextState:355},{sprite:35,frame:12,fullbright:!1,tics:5,action:null,nextState:356},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:323},{sprite:36,frame:0,fullbright:!0,tics:4,action:null,nextState:358},{sprite:36,frame:1,fullbright:!0,tics:4,action:null,nextState:357},{sprite:22,frame:1,fullbright:!0,tics:8,action:null,nextState:360},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:361},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:37,frame:0,fullbright:!1,tics:15,action:"A_Look",nextState:363},{sprite:37,frame:1,fullbright:!1,tics:15,action:"A_Look",nextState:362},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:365},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:366},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:367},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:368},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:369},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:370},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:371},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:372},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:373},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:374},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:375},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:364},{sprite:37,frame:6,fullbright:!1,tics:20,action:"A_FatRaise",nextState:377},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack1",nextState:378},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:379},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:380},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack2",nextState:381},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:382},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:383},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack3",nextState:384},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:385},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:364},{sprite:37,frame:9,fullbright:!1,tics:3,action:null,nextState:387},{sprite:37,frame:9,fullbright:!1,tics:3,action:"A_Pain",nextState:364},{sprite:37,frame:10,fullbright:!1,tics:6,action:null,nextState:389},{sprite:37,frame:11,fullbright:!1,tics:6,action:"A_Scream",nextState:390},{sprite:37,frame:12,fullbright:!1,tics:6,action:"A_Fall",nextState:391},{sprite:37,frame:13,fullbright:!1,tics:6,action:null,nextState:392},{sprite:37,frame:14,fullbright:!1,tics:6,action:null,nextState:393},{sprite:37,frame:15,fullbright:!1,tics:6,action:null,nextState:394},{sprite:37,frame:16,fullbright:!1,tics:6,action:null,nextState:395},{sprite:37,frame:17,fullbright:!1,tics:6,action:null,nextState:396},{sprite:37,frame:18,fullbright:!1,tics:6,action:null,nextState:397},{sprite:37,frame:19,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:37,frame:17,fullbright:!1,tics:5,action:null,nextState:399},{sprite:37,frame:16,fullbright:!1,tics:5,action:null,nextState:400},{sprite:37,frame:15,fullbright:!1,tics:5,action:null,nextState:401},{sprite:37,frame:14,fullbright:!1,tics:5,action:null,nextState:402},{sprite:37,frame:13,fullbright:!1,tics:5,action:null,nextState:403},{sprite:37,frame:12,fullbright:!1,tics:5,action:null,nextState:404},{sprite:37,frame:11,fullbright:!1,tics:5,action:null,nextState:405},{sprite:37,frame:10,fullbright:!1,tics:5,action:null,nextState:364},{sprite:38,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:407},{sprite:38,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:406},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:409},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:410},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:411},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:412},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:413},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:414},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:415},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:408},{sprite:38,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:417},{sprite:38,frame:5,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:418},{sprite:38,frame:4,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:419},{sprite:38,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:417},{sprite:38,frame:6,fullbright:!1,tics:3,action:null,nextState:421},{sprite:38,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:408},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:423},{sprite:38,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:424},{sprite:38,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:425},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:426},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:427},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:428},{sprite:38,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:14,fullbright:!1,tics:5,action:null,nextState:430},{sprite:38,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:431},{sprite:38,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:432},{sprite:38,frame:17,fullbright:!1,tics:5,action:null,nextState:433},{sprite:38,frame:18,fullbright:!1,tics:5,action:null,nextState:434},{sprite:38,frame:19,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:13,fullbright:!1,tics:5,action:null,nextState:436},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:437},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:438},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:439},{sprite:38,frame:9,fullbright:!1,tics:5,action:null,nextState:440},{sprite:38,frame:8,fullbright:!1,tics:5,action:null,nextState:441},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:408},{sprite:0,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:443},{sprite:0,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:442},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:445},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:446},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:447},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:448},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:449},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:450},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:451},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:444},{sprite:0,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:453},{sprite:0,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:454},{sprite:0,frame:6,fullbright:!1,tics:6,action:"A_TroopAttack",nextState:444},{sprite:0,frame:7,fullbright:!1,tics:2,action:null,nextState:456},{sprite:0,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:444},{sprite:0,frame:8,fullbright:!1,tics:8,action:null,nextState:458},{sprite:0,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:459},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:460},{sprite:0,frame:11,fullbright:!1,tics:6,action:"A_Fall",nextState:461},{sprite:0,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:13,fullbright:!1,tics:5,action:null,nextState:463},{sprite:0,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:464},{sprite:0,frame:15,fullbright:!1,tics:5,action:null,nextState:465},{sprite:0,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:466},{sprite:0,frame:17,fullbright:!1,tics:5,action:null,nextState:467},{sprite:0,frame:18,fullbright:!1,tics:5,action:null,nextState:468},{sprite:0,frame:19,fullbright:!1,tics:5,action:null,nextState:469},{sprite:0,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:12,fullbright:!1,tics:8,action:null,nextState:471},{sprite:0,frame:11,fullbright:!1,tics:8,action:null,nextState:472},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:473},{sprite:0,frame:9,fullbright:!1,tics:6,action:null,nextState:474},{sprite:0,frame:8,fullbright:!1,tics:6,action:null,nextState:444},{sprite:39,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:476},{sprite:39,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:475},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:478},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:479},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:480},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:481},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:482},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:483},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:484},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:477},{sprite:39,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:486},{sprite:39,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:487},{sprite:39,frame:6,fullbright:!1,tics:8,action:"A_SargAttack",nextState:477},{sprite:39,frame:7,fullbright:!1,tics:2,action:null,nextState:489},{sprite:39,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:477},{sprite:39,frame:8,fullbright:!1,tics:8,action:null,nextState:491},{sprite:39,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:492},{sprite:39,frame:10,fullbright:!1,tics:4,action:null,nextState:493},{sprite:39,frame:11,fullbright:!1,tics:4,action:"A_Fall",nextState:494},{sprite:39,frame:12,fullbright:!1,tics:4,action:null,nextState:495},{sprite:39,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:39,frame:13,fullbright:!1,tics:5,action:null,nextState:497},{sprite:39,frame:12,fullbright:!1,tics:5,action:null,nextState:498},{sprite:39,frame:11,fullbright:!1,tics:5,action:null,nextState:499},{sprite:39,frame:10,fullbright:!1,tics:5,action:null,nextState:500},{sprite:39,frame:9,fullbright:!1,tics:5,action:null,nextState:501},{sprite:39,frame:8,fullbright:!1,tics:5,action:null,nextState:477},{sprite:40,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:502},{sprite:40,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:503},{sprite:40,frame:1,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:505},{sprite:40,frame:2,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:506},{sprite:40,frame:3,fullbright:!0,tics:5,action:"A_HeadAttack",nextState:503},{sprite:40,frame:4,fullbright:!1,tics:3,action:null,nextState:508},{sprite:40,frame:4,fullbright:!1,tics:3,action:"A_Pain",nextState:509},{sprite:40,frame:5,fullbright:!1,tics:6,action:null,nextState:503},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:511},{sprite:40,frame:7,fullbright:!1,tics:8,action:"A_Scream",nextState:512},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:513},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:514},{sprite:40,frame:10,fullbright:!1,tics:8,action:"A_Fall",nextState:515},{sprite:40,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:40,frame:11,fullbright:!1,tics:8,action:null,nextState:517},{sprite:40,frame:10,fullbright:!1,tics:8,action:null,nextState:518},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:519},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:520},{sprite:40,frame:7,fullbright:!1,tics:8,action:null,nextState:521},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:503},{sprite:41,frame:0,fullbright:!0,tics:4,action:null,nextState:523},{sprite:41,frame:1,fullbright:!0,tics:4,action:null,nextState:522},{sprite:41,frame:2,fullbright:!0,tics:6,action:null,nextState:525},{sprite:41,frame:3,fullbright:!0,tics:6,action:null,nextState:526},{sprite:41,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:42,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:528},{sprite:42,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:527},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:530},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:531},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:532},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:533},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:534},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:535},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:536},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:529},{sprite:42,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:538},{sprite:42,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:539},{sprite:42,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:529},{sprite:42,frame:7,fullbright:!1,tics:2,action:null,nextState:541},{sprite:42,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:529},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:543},{sprite:42,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:544},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:545},{sprite:42,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:546},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:547},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:548},{sprite:42,frame:14,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:42,frame:14,fullbright:!1,tics:8,action:null,nextState:550},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:551},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:552},{sprite:42,frame:11,fullbright:!1,tics:8,action:null,nextState:553},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:554},{sprite:42,frame:9,fullbright:!1,tics:8,action:null,nextState:555},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:529},{sprite:43,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:557},{sprite:43,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:556},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:559},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:560},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:561},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:562},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:563},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:564},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:565},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:558},{sprite:43,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:567},{sprite:43,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:568},{sprite:43,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:558},{sprite:43,frame:7,fullbright:!1,tics:2,action:null,nextState:570},{sprite:43,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:558},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:572},{sprite:43,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:573},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:574},{sprite:43,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:575},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:576},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:577},{sprite:43,frame:14,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:43,frame:14,fullbright:!1,tics:8,action:null,nextState:579},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:580},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:581},{sprite:43,frame:11,fullbright:!1,tics:8,action:null,nextState:582},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:583},{sprite:43,frame:9,fullbright:!1,tics:8,action:null,nextState:584},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:558},{sprite:44,frame:0,fullbright:!0,tics:10,action:"A_Look",nextState:586},{sprite:44,frame:1,fullbright:!0,tics:10,action:"A_Look",nextState:585},{sprite:44,frame:0,fullbright:!0,tics:6,action:"A_Chase",nextState:588},{sprite:44,frame:1,fullbright:!0,tics:6,action:"A_Chase",nextState:587},{sprite:44,frame:2,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:590},{sprite:44,frame:3,fullbright:!0,tics:4,action:"A_SkullAttack",nextState:591},{sprite:44,frame:2,fullbright:!0,tics:4,action:null,nextState:592},{sprite:44,frame:3,fullbright:!0,tics:4,action:null,nextState:591},{sprite:44,frame:4,fullbright:!0,tics:3,action:null,nextState:594},{sprite:44,frame:4,fullbright:!0,tics:3,action:"A_Pain",nextState:587},{sprite:44,frame:5,fullbright:!0,tics:6,action:null,nextState:596},{sprite:44,frame:6,fullbright:!0,tics:6,action:"A_Scream",nextState:597},{sprite:44,frame:7,fullbright:!0,tics:6,action:null,nextState:598},{sprite:44,frame:8,fullbright:!0,tics:6,action:"A_Fall",nextState:599},{sprite:44,frame:9,fullbright:!1,tics:6,action:null,nextState:600},{sprite:44,frame:10,fullbright:!1,tics:6,action:null,nextState:0},{sprite:45,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:602},{sprite:45,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:601},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Metal",nextState:604},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:605},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:606},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:607},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Metal",nextState:608},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:609},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:610},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:611},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Metal",nextState:612},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:613},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:614},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:603},{sprite:45,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:616},{sprite:45,frame:6,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:617},{sprite:45,frame:7,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:618},{sprite:45,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:616},{sprite:45,frame:8,fullbright:!1,tics:3,action:null,nextState:620},{sprite:45,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:603},{sprite:45,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:622},{sprite:45,frame:10,fullbright:!1,tics:10,action:"A_Fall",nextState:623},{sprite:45,frame:11,fullbright:!1,tics:10,action:null,nextState:624},{sprite:45,frame:12,fullbright:!1,tics:10,action:null,nextState:625},{sprite:45,frame:13,fullbright:!1,tics:10,action:null,nextState:626},{sprite:45,frame:14,fullbright:!1,tics:10,action:null,nextState:627},{sprite:45,frame:15,fullbright:!1,tics:10,action:null,nextState:628},{sprite:45,frame:16,fullbright:!1,tics:10,action:null,nextState:629},{sprite:45,frame:17,fullbright:!1,tics:10,action:null,nextState:630},{sprite:45,frame:18,fullbright:!1,tics:30,action:null,nextState:631},{sprite:45,frame:18,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:633},{sprite:46,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:632},{sprite:46,frame:0,fullbright:!1,tics:20,action:null,nextState:635},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:636},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:637},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:638},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:639},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:640},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:641},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:642},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:643},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:644},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:645},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:646},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:635},{sprite:46,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:648},{sprite:46,frame:6,fullbright:!0,tics:4,action:"A_BspiAttack",nextState:649},{sprite:46,frame:7,fullbright:!0,tics:4,action:null,nextState:650},{sprite:46,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:648},{sprite:46,frame:8,fullbright:!1,tics:3,action:null,nextState:652},{sprite:46,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:635},{sprite:46,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:654},{sprite:46,frame:10,fullbright:!1,tics:7,action:"A_Fall",nextState:655},{sprite:46,frame:11,fullbright:!1,tics:7,action:null,nextState:656},{sprite:46,frame:12,fullbright:!1,tics:7,action:null,nextState:657},{sprite:46,frame:13,fullbright:!1,tics:7,action:null,nextState:658},{sprite:46,frame:14,fullbright:!1,tics:7,action:null,nextState:659},{sprite:46,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:15,fullbright:!1,tics:5,action:null,nextState:661},{sprite:46,frame:14,fullbright:!1,tics:5,action:null,nextState:662},{sprite:46,frame:13,fullbright:!1,tics:5,action:null,nextState:663},{sprite:46,frame:12,fullbright:!1,tics:5,action:null,nextState:664},{sprite:46,frame:11,fullbright:!1,tics:5,action:null,nextState:665},{sprite:46,frame:10,fullbright:!1,tics:5,action:null,nextState:666},{sprite:46,frame:9,fullbright:!1,tics:5,action:null,nextState:635},{sprite:47,frame:0,fullbright:!0,tics:5,action:null,nextState:668},{sprite:47,frame:1,fullbright:!0,tics:5,action:null,nextState:667},{sprite:48,frame:0,fullbright:!0,tics:5,action:null,nextState:670},{sprite:48,frame:1,fullbright:!0,tics:5,action:null,nextState:671},{sprite:48,frame:2,fullbright:!0,tics:5,action:null,nextState:672},{sprite:48,frame:3,fullbright:!0,tics:5,action:null,nextState:673},{sprite:48,frame:4,fullbright:!0,tics:5,action:null,nextState:0},{sprite:49,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:675},{sprite:49,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:674},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Hoof",nextState:677},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:678},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:679},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:680},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:681},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:682},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Metal",nextState:683},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:676},{sprite:49,frame:4,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:685},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:686},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:687},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:688},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:689},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:676},{sprite:49,frame:6,fullbright:!1,tics:10,action:"A_Pain",nextState:676},{sprite:49,frame:7,fullbright:!1,tics:10,action:null,nextState:692},{sprite:49,frame:8,fullbright:!1,tics:10,action:"A_Scream",nextState:693},{sprite:49,frame:9,fullbright:!1,tics:10,action:null,nextState:694},{sprite:49,frame:10,fullbright:!1,tics:10,action:null,nextState:695},{sprite:49,frame:11,fullbright:!1,tics:10,action:null,nextState:696},{sprite:49,frame:12,fullbright:!1,tics:10,action:"A_Fall",nextState:697},{sprite:49,frame:13,fullbright:!1,tics:10,action:null,nextState:698},{sprite:49,frame:14,fullbright:!1,tics:10,action:null,nextState:699},{sprite:49,frame:15,fullbright:!1,tics:30,action:null,nextState:700},{sprite:49,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:50,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:701},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:703},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:704},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:705},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:706},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:707},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:702},{sprite:50,frame:3,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:709},{sprite:50,frame:4,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:710},{sprite:50,frame:5,fullbright:!0,tics:5,action:"A_FaceTarget",nextState:711},{sprite:50,frame:5,fullbright:!0,tics:0,action:"A_PainAttack",nextState:702},{sprite:50,frame:6,fullbright:!1,tics:6,action:null,nextState:713},{sprite:50,frame:6,fullbright:!1,tics:6,action:"A_Pain",nextState:702},{sprite:50,frame:7,fullbright:!0,tics:8,action:null,nextState:715},{sprite:50,frame:8,fullbright:!0,tics:8,action:"A_Scream",nextState:716},{sprite:50,frame:9,fullbright:!0,tics:8,action:null,nextState:717},{sprite:50,frame:10,fullbright:!0,tics:8,action:null,nextState:718},{sprite:50,frame:11,fullbright:!0,tics:8,action:"A_PainDie",nextState:719},{sprite:50,frame:12,fullbright:!0,tics:8,action:null,nextState:0},{sprite:50,frame:12,fullbright:!1,tics:8,action:null,nextState:721},{sprite:50,frame:11,fullbright:!1,tics:8,action:null,nextState:722},{sprite:50,frame:10,fullbright:!1,tics:8,action:null,nextState:723},{sprite:50,frame:9,fullbright:!1,tics:8,action:null,nextState:724},{sprite:50,frame:8,fullbright:!1,tics:8,action:null,nextState:725},{sprite:50,frame:7,fullbright:!1,tics:8,action:null,nextState:702},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:727},{sprite:51,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:726},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:729},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:730},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:731},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:732},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:733},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:734},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:735},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:728},{sprite:51,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:737},{sprite:51,frame:5,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:738},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:739},{sprite:51,frame:5,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:740},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:741},{sprite:51,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:737},{sprite:51,frame:7,fullbright:!1,tics:3,action:null,nextState:743},{sprite:51,frame:7,fullbright:!1,tics:3,action:"A_Pain",nextState:728},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:745},{sprite:51,frame:9,fullbright:!1,tics:5,action:"A_Scream",nextState:746},{sprite:51,frame:10,fullbright:!1,tics:5,action:"A_Fall",nextState:747},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:748},{sprite:51,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:13,fullbright:!1,tics:5,action:null,nextState:750},{sprite:51,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:751},{sprite:51,frame:15,fullbright:!1,tics:5,action:"A_Fall",nextState:752},{sprite:51,frame:16,fullbright:!1,tics:5,action:null,nextState:753},{sprite:51,frame:17,fullbright:!1,tics:5,action:null,nextState:754},{sprite:51,frame:18,fullbright:!1,tics:5,action:null,nextState:755},{sprite:51,frame:19,fullbright:!1,tics:5,action:null,nextState:756},{sprite:51,frame:20,fullbright:!1,tics:5,action:null,nextState:757},{sprite:51,frame:21,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:12,fullbright:!1,tics:5,action:null,nextState:759},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:760},{sprite:51,frame:10,fullbright:!1,tics:5,action:null,nextState:761},{sprite:51,frame:9,fullbright:!1,tics:5,action:null,nextState:762},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:728},{sprite:52,frame:0,fullbright:!1,tics:-1,action:null,nextState:763},{sprite:52,frame:0,fullbright:!1,tics:6,action:null,nextState:765},{sprite:52,frame:1,fullbright:!1,tics:6,action:null,nextState:766},{sprite:52,frame:2,fullbright:!1,tics:6,action:"A_Scream",nextState:767},{sprite:52,frame:3,fullbright:!1,tics:6,action:null,nextState:768},{sprite:52,frame:4,fullbright:!1,tics:6,action:null,nextState:769},{sprite:52,frame:5,fullbright:!1,tics:6,action:null,nextState:770},{sprite:52,frame:6,fullbright:!1,tics:6,action:null,nextState:771},{sprite:52,frame:7,fullbright:!1,tics:6,action:null,nextState:772},{sprite:52,frame:8,fullbright:!1,tics:6,action:null,nextState:773},{sprite:52,frame:9,fullbright:!1,tics:6,action:null,nextState:774},{sprite:52,frame:10,fullbright:!1,tics:6,action:"A_KeenDie",nextState:775},{sprite:52,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:52,frame:12,fullbright:!1,tics:4,action:null,nextState:777},{sprite:52,frame:12,fullbright:!1,tics:8,action:"A_Pain",nextState:763},{sprite:53,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:53,frame:1,fullbright:!1,tics:36,action:"A_BrainPain",nextState:778},{sprite:53,frame:0,fullbright:!1,tics:100,action:"A_BrainScream",nextState:781},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:782},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:783},{sprite:53,frame:0,fullbright:!1,tics:-1,action:"A_BrainDie",nextState:0},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:784},{sprite:51,frame:0,fullbright:!1,tics:181,action:"A_BrainAwake",nextState:786},{sprite:51,frame:0,fullbright:!1,tics:150,action:"A_BrainSpit",nextState:786},{sprite:54,frame:0,fullbright:!0,tics:3,action:"A_SpawnSound",nextState:788},{sprite:54,frame:1,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:789},{sprite:54,frame:2,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:790},{sprite:54,frame:3,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:787},{sprite:32,frame:0,fullbright:!0,tics:4,action:"A_Fire",nextState:792},{sprite:32,frame:1,fullbright:!0,tics:4,action:"A_Fire",nextState:793},{sprite:32,frame:2,fullbright:!0,tics:4,action:"A_Fire",nextState:794},{sprite:32,frame:3,fullbright:!0,tics:4,action:"A_Fire",nextState:795},{sprite:32,frame:4,fullbright:!0,tics:4,action:"A_Fire",nextState:796},{sprite:32,frame:5,fullbright:!0,tics:4,action:"A_Fire",nextState:797},{sprite:32,frame:6,fullbright:!0,tics:4,action:"A_Fire",nextState:798},{sprite:32,frame:7,fullbright:!0,tics:4,action:"A_Fire",nextState:0},{sprite:22,frame:1,fullbright:!0,tics:10,action:null,nextState:800},{sprite:22,frame:2,fullbright:!0,tics:10,action:null,nextState:801},{sprite:22,frame:3,fullbright:!0,tics:10,action:"A_BrainExplode",nextState:0},{sprite:55,frame:0,fullbright:!1,tics:6,action:null,nextState:803},{sprite:55,frame:1,fullbright:!0,tics:7,action:null,nextState:802},{sprite:56,frame:0,fullbright:!1,tics:6,action:null,nextState:805},{sprite:56,frame:1,fullbright:!0,tics:6,action:null,nextState:804},{sprite:57,frame:0,fullbright:!1,tics:6,action:null,nextState:807},{sprite:57,frame:1,fullbright:!1,tics:6,action:null,nextState:806},{sprite:58,frame:0,fullbright:!0,tics:5,action:null,nextState:809},{sprite:58,frame:1,fullbright:!0,tics:5,action:"A_Scream",nextState:810},{sprite:58,frame:2,fullbright:!0,tics:5,action:null,nextState:811},{sprite:58,frame:3,fullbright:!0,tics:10,action:"A_Explode",nextState:812},{sprite:58,frame:4,fullbright:!0,tics:10,action:null,nextState:0},{sprite:59,frame:0,fullbright:!0,tics:4,action:null,nextState:814},{sprite:59,frame:1,fullbright:!0,tics:4,action:null,nextState:815},{sprite:59,frame:2,fullbright:!0,tics:4,action:null,nextState:813},{sprite:60,frame:0,fullbright:!1,tics:6,action:null,nextState:817},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:818},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:819},{sprite:60,frame:3,fullbright:!1,tics:6,action:null,nextState:820},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:821},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:816},{sprite:61,frame:0,fullbright:!1,tics:6,action:null,nextState:823},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:824},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:825},{sprite:61,frame:3,fullbright:!1,tics:6,action:null,nextState:826},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:827},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:822},{sprite:62,frame:0,fullbright:!1,tics:10,action:null,nextState:829},{sprite:62,frame:1,fullbright:!0,tics:10,action:null,nextState:828},{sprite:63,frame:0,fullbright:!1,tics:10,action:null,nextState:831},{sprite:63,frame:1,fullbright:!0,tics:10,action:null,nextState:830},{sprite:64,frame:0,fullbright:!1,tics:10,action:null,nextState:833},{sprite:64,frame:1,fullbright:!0,tics:10,action:null,nextState:832},{sprite:65,frame:0,fullbright:!1,tics:10,action:null,nextState:835},{sprite:65,frame:1,fullbright:!0,tics:10,action:null,nextState:834},{sprite:66,frame:0,fullbright:!1,tics:10,action:null,nextState:837},{sprite:66,frame:1,fullbright:!0,tics:10,action:null,nextState:836},{sprite:67,frame:0,fullbright:!1,tics:10,action:null,nextState:839},{sprite:67,frame:1,fullbright:!0,tics:10,action:null,nextState:838},{sprite:68,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:69,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:70,frame:0,fullbright:!0,tics:6,action:null,nextState:843},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:844},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:845},{sprite:70,frame:3,fullbright:!0,tics:6,action:null,nextState:846},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:847},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:842},{sprite:71,frame:0,fullbright:!0,tics:6,action:null,nextState:849},{sprite:71,frame:1,fullbright:!0,tics:6,action:null,nextState:850},{sprite:71,frame:2,fullbright:!0,tics:6,action:null,nextState:851},{sprite:71,frame:3,fullbright:!0,tics:6,action:null,nextState:848},{sprite:72,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:73,frame:0,fullbright:!0,tics:6,action:null,nextState:854},{sprite:73,frame:1,fullbright:!0,tics:6,action:null,nextState:855},{sprite:73,frame:2,fullbright:!0,tics:6,action:null,nextState:856},{sprite:73,frame:3,fullbright:!0,tics:6,action:null,nextState:853},{sprite:74,frame:0,fullbright:!0,tics:6,action:null,nextState:858},{sprite:74,frame:1,fullbright:!0,tics:6,action:null,nextState:859},{sprite:74,frame:2,fullbright:!0,tics:6,action:null,nextState:860},{sprite:74,frame:3,fullbright:!0,tics:6,action:null,nextState:857},{sprite:75,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:76,frame:0,fullbright:!0,tics:6,action:null,nextState:863},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:864},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:865},{sprite:76,frame:3,fullbright:!0,tics:6,action:null,nextState:866},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:867},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:862},{sprite:77,frame:0,fullbright:!0,tics:6,action:null,nextState:869},{sprite:77,frame:1,fullbright:!1,tics:6,action:null,nextState:868},{sprite:78,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:79,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:80,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:81,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:82,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:83,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:84,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:85,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:86,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:87,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:88,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:89,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:90,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:91,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:92,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:93,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:94,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:95,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:96,frame:0,fullbright:!1,tics:10,action:null,nextState:889},{sprite:96,frame:1,fullbright:!1,tics:15,action:null,nextState:890},{sprite:96,frame:2,fullbright:!1,tics:8,action:null,nextState:891},{sprite:96,frame:1,fullbright:!1,tics:6,action:null,nextState:888},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:18,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:97,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:98,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:99,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:100,frame:0,fullbright:!0,tics:6,action:null,nextState:898},{sprite:100,frame:1,fullbright:!0,tics:6,action:null,nextState:897},{sprite:101,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:102,frame:0,fullbright:!1,tics:6,action:null,nextState:901},{sprite:102,frame:1,fullbright:!1,tics:8,action:null,nextState:900},{sprite:103,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:104,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:105,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:106,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:107,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:108,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:109,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:110,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:111,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:112,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:113,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:114,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:115,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:116,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:117,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:118,frame:0,fullbright:!0,tics:6,action:null,nextState:918},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:919},{sprite:118,frame:2,fullbright:!0,tics:6,action:null,nextState:920},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:917},{sprite:119,frame:0,fullbright:!0,tics:6,action:null,nextState:922},{sprite:119,frame:1,fullbright:!0,tics:6,action:null,nextState:923},{sprite:119,frame:2,fullbright:!0,tics:6,action:null,nextState:921},{sprite:120,frame:0,fullbright:!1,tics:14,action:null,nextState:925},{sprite:120,frame:1,fullbright:!1,tics:14,action:null,nextState:924},{sprite:121,frame:0,fullbright:!0,tics:4,action:null,nextState:927},{sprite:121,frame:1,fullbright:!0,tics:4,action:null,nextState:928},{sprite:121,frame:2,fullbright:!0,tics:4,action:null,nextState:929},{sprite:121,frame:3,fullbright:!0,tics:4,action:null,nextState:926},{sprite:122,frame:0,fullbright:!0,tics:4,action:null,nextState:931},{sprite:122,frame:1,fullbright:!0,tics:4,action:null,nextState:932},{sprite:122,frame:2,fullbright:!0,tics:4,action:null,nextState:933},{sprite:122,frame:3,fullbright:!0,tics:4,action:null,nextState:930},{sprite:123,frame:0,fullbright:!0,tics:4,action:null,nextState:935},{sprite:123,frame:1,fullbright:!0,tics:4,action:null,nextState:936},{sprite:123,frame:2,fullbright:!0,tics:4,action:null,nextState:937},{sprite:123,frame:3,fullbright:!0,tics:4,action:null,nextState:934},{sprite:124,frame:0,fullbright:!0,tics:4,action:null,nextState:939},{sprite:124,frame:1,fullbright:!0,tics:4,action:null,nextState:940},{sprite:124,frame:2,fullbright:!0,tics:4,action:null,nextState:941},{sprite:124,frame:3,fullbright:!0,tics:4,action:null,nextState:938},{sprite:125,frame:0,fullbright:!0,tics:4,action:null,nextState:943},{sprite:125,frame:1,fullbright:!0,tics:4,action:null,nextState:944},{sprite:125,frame:2,fullbright:!0,tics:4,action:null,nextState:945},{sprite:125,frame:3,fullbright:!0,tics:4,action:null,nextState:942},{sprite:126,frame:0,fullbright:!0,tics:4,action:null,nextState:947},{sprite:126,frame:1,fullbright:!0,tics:4,action:null,nextState:948},{sprite:126,frame:2,fullbright:!0,tics:4,action:null,nextState:949},{sprite:126,frame:3,fullbright:!0,tics:4,action:null,nextState:946},{sprite:127,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:128,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:129,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:130,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:131,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:132,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:133,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:134,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:135,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:136,frame:0,fullbright:!0,tics:4,action:null,nextState:960},{sprite:136,frame:1,fullbright:!0,tics:4,action:null,nextState:961},{sprite:136,frame:2,fullbright:!0,tics:4,action:null,nextState:962},{sprite:136,frame:3,fullbright:!0,tics:4,action:null,nextState:959},{sprite:137,frame:0,fullbright:!0,tics:4,action:null,nextState:964},{sprite:137,frame:1,fullbright:!0,tics:4,action:null,nextState:965},{sprite:137,frame:2,fullbright:!0,tics:4,action:null,nextState:966},{sprite:137,frame:3,fullbright:!0,tics:4,action:null,nextState:963}],me=[{doomedNum:-1,spawnState:149,spawnHealth:100,seeState:150,seeSound:"sfx_None",reactionTime:0,attackSound:"sfx_None",painState:156,painChance:255,painSound:"sfx_plpain",meleeState:0,missileState:154,deathState:158,xdeathState:165,deathSound:"sfx_pldeth",speed:0,radius:1048576,height:3670016,mass:100,damage:0,activeSound:"sfx_None",flags:33557510,raiseState:0},{doomedNum:3004,spawnState:174,spawnHealth:20,seeState:176,seeSound:"sfx_posit1",reactionTime:8,attackSound:"sfx_pistol",painState:187,painChance:200,painSound:"sfx_popain",meleeState:0,missileState:184,deathState:189,xdeathState:194,deathSound:"sfx_podth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:203},{doomedNum:9,spawnState:207,spawnHealth:30,seeState:209,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:220,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:217,deathState:222,xdeathState:227,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:236},{doomedNum:64,spawnState:241,spawnHealth:700,seeState:243,seeSound:"sfx_vilsit",reactionTime:8,attackSound:"0",painState:269,painChance:10,painSound:"sfx_vipain",meleeState:0,missileState:255,deathState:271,xdeathState:0,deathSound:"sfx_vildth",speed:15,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_vilact",flags:4194310,raiseState:0},{doomedNum:-1,spawnState:281,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:66,spawnState:321,spawnHealth:300,seeState:323,seeSound:"sfx_skesit",reactionTime:8,attackSound:"0",painState:343,painChance:100,painSound:"sfx_popain",meleeState:335,missileState:339,deathState:345,xdeathState:0,deathSound:"sfx_skedth",speed:10,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_skeact",flags:4194310,raiseState:351},{doomedNum:-1,spawnState:316,spawnHealth:1e3,seeState:0,seeSound:"sfx_skeatk",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:318,xdeathState:0,deathSound:"sfx_barexp",speed:655360,radius:720896,height:524288,mass:100,damage:10,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:311,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:67,spawnState:362,spawnHealth:600,seeState:364,seeSound:"sfx_mansit",reactionTime:8,attackSound:"0",painState:386,painChance:80,painSound:"sfx_mnpain",meleeState:0,missileState:376,deathState:388,xdeathState:0,deathSound:"sfx_mandth",speed:8,radius:3145728,height:4194304,mass:1e3,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:398},{doomedNum:-1,spawnState:357,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:359,xdeathState:0,deathSound:"sfx_firxpl",speed:1310720,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:65,spawnState:406,spawnHealth:70,seeState:408,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:420,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:416,deathState:422,xdeathState:429,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:435},{doomedNum:3001,spawnState:442,spawnHealth:60,seeState:444,seeSound:"sfx_bgsit1",reactionTime:8,attackSound:"0",painState:455,painChance:200,painSound:"sfx_popain",meleeState:452,missileState:452,deathState:457,xdeathState:462,deathSound:"sfx_bgdth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_bgact",flags:4194310,raiseState:470},{doomedNum:3002,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:496},{doomedNum:58,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4456454,raiseState:496},{doomedNum:3005,spawnState:502,spawnHealth:400,seeState:503,seeSound:"sfx_cacsit",reactionTime:8,attackSound:"0",painState:507,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:504,deathState:510,xdeathState:0,deathSound:"sfx_cacdth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:516},{doomedNum:3003,spawnState:527,spawnHealth:1e3,seeState:529,seeSound:"sfx_brssit",reactionTime:8,attackSound:"0",painState:540,painChance:50,painSound:"sfx_dmpain",meleeState:537,missileState:537,deathState:542,xdeathState:0,deathSound:"sfx_brsdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:549},{doomedNum:-1,spawnState:522,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:524,xdeathState:0,deathSound:"sfx_firxpl",speed:983040,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:69,spawnState:556,spawnHealth:500,seeState:558,seeSound:"sfx_kntsit",reactionTime:8,attackSound:"0",painState:569,painChance:50,painSound:"sfx_dmpain",meleeState:566,missileState:566,deathState:571,xdeathState:0,deathSound:"sfx_kntdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:578},{doomedNum:3006,spawnState:585,spawnHealth:100,seeState:587,seeSound:"0",reactionTime:8,attackSound:"sfx_sklatk",painState:593,painChance:256,painSound:"sfx_dmpain",meleeState:0,missileState:589,deathState:595,xdeathState:0,deathSound:"sfx_firxpl",speed:8,radius:1048576,height:3670016,mass:50,damage:3,activeSound:"sfx_dmact",flags:16902,raiseState:0},{doomedNum:7,spawnState:601,spawnHealth:3e3,seeState:603,seeSound:"sfx_spisit",reactionTime:8,attackSound:"sfx_shotgn",painState:619,painChance:40,painSound:"sfx_dmpain",meleeState:0,missileState:615,deathState:621,xdeathState:0,deathSound:"sfx_spidth",speed:12,radius:8388608,height:6553600,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:68,spawnState:632,spawnHealth:500,seeState:634,seeSound:"sfx_bspsit",reactionTime:8,attackSound:"0",painState:651,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:647,deathState:653,xdeathState:0,deathSound:"sfx_bspdth",speed:12,radius:4194304,height:4194304,mass:600,damage:0,activeSound:"sfx_bspact",flags:4194310,raiseState:660},{doomedNum:16,spawnState:674,spawnHealth:4e3,seeState:676,seeSound:"sfx_cybsit",reactionTime:8,attackSound:"0",painState:690,painChance:20,painSound:"sfx_dmpain",meleeState:0,missileState:684,deathState:691,xdeathState:0,deathSound:"sfx_cybdth",speed:16,radius:2621440,height:7208960,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:71,spawnState:701,spawnHealth:400,seeState:702,seeSound:"sfx_pesit",reactionTime:8,attackSound:"0",painState:712,painChance:128,painSound:"sfx_pepain",meleeState:0,missileState:708,deathState:714,xdeathState:0,deathSound:"sfx_pedth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:720},{doomedNum:84,spawnState:726,spawnHealth:50,seeState:728,seeSound:"sfx_sssit",reactionTime:8,attackSound:"0",painState:742,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:736,deathState:744,xdeathState:749,deathSound:"sfx_ssdth",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:758},{doomedNum:72,spawnState:763,spawnHealth:100,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:776,painChance:256,painSound:"sfx_keenpn",meleeState:0,missileState:0,deathState:764,xdeathState:0,deathSound:"sfx_keendt",speed:0,radius:1048576,height:4718592,mass:1e7,damage:0,activeSound:"sfx_None",flags:4195078,raiseState:0},{doomedNum:88,spawnState:778,spawnHealth:250,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:779,painChance:255,painSound:"sfx_bospn",meleeState:0,missileState:0,deathState:780,xdeathState:0,deathSound:"sfx_bosdth",speed:0,radius:1048576,height:1048576,mass:1e7,damage:0,activeSound:"sfx_None",flags:6,raiseState:0},{doomedNum:89,spawnState:784,spawnHealth:1e3,seeState:785,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:87,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:787,spawnHealth:1e3,seeState:0,seeSound:"sfx_bospit",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:2097152,mass:100,damage:3,activeSound:"sfx_None",flags:71184,raiseState:0},{doomedNum:-1,spawnState:791,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2035,spawnState:806,spawnHealth:20,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:808,xdeathState:0,deathSound:"sfx_barexp",speed:0,radius:655360,height:2752512,mass:100,damage:0,activeSound:"sfx_None",flags:524294,raiseState:0},{doomedNum:-1,spawnState:97,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:99,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:3,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:102,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:104,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:114,spawnHealth:1e3,seeState:0,seeSound:"sfx_rlaunc",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:127,xdeathState:0,deathSound:"sfx_barexp",speed:1310720,radius:720896,height:524288,mass:100,damage:20,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:107,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:109,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:115,spawnHealth:1e3,seeState:0,seeSound:"0",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:117,xdeathState:0,deathSound:"sfx_rxplod",speed:1638400,radius:851968,height:524288,mass:100,damage:100,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:667,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:669,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:93,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:90,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:-1,spawnState:130,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:142,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:14,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:123,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2018,spawnState:802,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2019,spawnState:804,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2014,spawnState:816,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2015,spawnState:822,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:5,spawnState:828,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:13,spawnState:830,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:6,spawnState:832,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:39,spawnState:838,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:38,spawnState:836,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:40,spawnState:834,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:2011,spawnState:840,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2012,spawnState:841,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2013,spawnState:842,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2022,spawnState:848,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2023,spawnState:852,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2024,spawnState:853,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2025,spawnState:861,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2026,spawnState:862,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2045,spawnState:868,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:83,spawnState:857,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2007,spawnState:870,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2048,spawnState:871,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2010,spawnState:872,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2046,spawnState:873,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2047,spawnState:874,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:17,spawnState:875,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2008,spawnState:876,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2049,spawnState:877,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:8,spawnState:878,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2006,spawnState:879,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2002,spawnState:880,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2005,spawnState:881,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2003,spawnState:882,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2004,spawnState:883,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2001,spawnState:884,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:82,spawnState:885,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:85,spawnState:959,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:86,spawnState:963,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:2028,spawnState:886,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:30,spawnState:907,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:31,spawnState:908,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:32,spawnState:909,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:33,spawnState:910,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:37,spawnState:913,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:36,spawnState:924,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:41,spawnState:917,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:42,spawnState:921,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:43,spawnState:914,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:44,spawnState:926,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:45,spawnState:930,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:46,spawnState:934,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:55,spawnState:938,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:56,spawnState:942,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:57,spawnState:946,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:47,spawnState:906,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:48,spawnState:916,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:34,spawnState:911,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:35,spawnState:912,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:49,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:50,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:51,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:52,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:53,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:59,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:60,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:61,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:62,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:63,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:22,spawnState:515,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:15,spawnState:164,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:18,spawnState:193,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:21,spawnState:495,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:23,spawnState:600,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:20,spawnState:461,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:19,spawnState:226,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:10,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:12,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:28,spawnState:894,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:24,spawnState:895,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:27,spawnState:896,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:29,spawnState:897,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:25,spawnState:899,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:26,spawnState:900,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:54,spawnState:915,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:2097152,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:70,spawnState:813,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:73,spawnState:950,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:74,spawnState:951,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:75,spawnState:952,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:76,spawnState:953,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:77,spawnState:954,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:78,spawnState:955,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:79,spawnState:956,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:80,spawnState:957,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:81,spawnState:958,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0}],Qi=new Map(me.map((e,t)=>[e.doomedNum,t]).filter(([e])=>e>=0)),Fe={S_NULL:0,S_LIGHTDONE:1,S_PUNCH:2,S_PUNCHDOWN:3,S_PUNCHUP:4,S_PUNCH1:5,S_PUNCH2:6,S_PUNCH3:7,S_PUNCH4:8,S_PUNCH5:9,S_PISTOL:10,S_PISTOLDOWN:11,S_PISTOLUP:12,S_PISTOL1:13,S_PISTOL2:14,S_PISTOL3:15,S_PISTOL4:16,S_PISTOLFLASH:17,S_SGUN:18,S_SGUNDOWN:19,S_SGUNUP:20,S_SGUN1:21,S_SGUN2:22,S_SGUN3:23,S_SGUN4:24,S_SGUN5:25,S_SGUN6:26,S_SGUN7:27,S_SGUN8:28,S_SGUN9:29,S_SGUNFLASH1:30,S_SGUNFLASH2:31,S_DSGUN:32,S_DSGUNDOWN:33,S_DSGUNUP:34,S_DSGUN1:35,S_DSGUN2:36,S_DSGUN3:37,S_DSGUN4:38,S_DSGUN5:39,S_DSGUN6:40,S_DSGUN7:41,S_DSGUN8:42,S_DSGUN9:43,S_DSGUN10:44,S_DSNR1:45,S_DSNR2:46,S_DSGUNFLASH1:47,S_DSGUNFLASH2:48,S_CHAIN:49,S_CHAINDOWN:50,S_CHAINUP:51,S_CHAIN1:52,S_CHAIN2:53,S_CHAIN3:54,S_CHAINFLASH1:55,S_CHAINFLASH2:56,S_MISSILE:57,S_MISSILEDOWN:58,S_MISSILEUP:59,S_MISSILE1:60,S_MISSILE2:61,S_MISSILE3:62,S_MISSILEFLASH1:63,S_MISSILEFLASH2:64,S_MISSILEFLASH3:65,S_MISSILEFLASH4:66,S_SAW:67,S_SAWB:68,S_SAWDOWN:69,S_SAWUP:70,S_SAW1:71,S_SAW2:72,S_SAW3:73,S_PLASMA:74,S_PLASMADOWN:75,S_PLASMAUP:76,S_PLASMA1:77,S_PLASMA2:78,S_PLASMAFLASH1:79,S_PLASMAFLASH2:80,S_BFG:81,S_BFGDOWN:82,S_BFGUP:83,S_BFG1:84,S_BFG2:85,S_BFG3:86,S_BFG4:87,S_BFGFLASH1:88,S_BFGFLASH2:89,S_BLOOD1:90,S_BLOOD2:91,S_BLOOD3:92,S_PUFF1:93,S_PUFF2:94,S_PUFF3:95,S_PUFF4:96,S_TBALL1:97,S_TBALL2:98,S_TBALLX1:99,S_TBALLX2:100,S_TBALLX3:101,S_RBALL1:102,S_RBALL2:103,S_RBALLX1:104,S_RBALLX2:105,S_RBALLX3:106,S_PLASBALL:107,S_PLASBALL2:108,S_PLASEXP:109,S_PLASEXP2:110,S_PLASEXP3:111,S_PLASEXP4:112,S_PLASEXP5:113,S_ROCKET:114,S_BFGSHOT:115,S_BFGSHOT2:116,S_BFGLAND:117,S_BFGLAND2:118,S_BFGLAND3:119,S_BFGLAND4:120,S_BFGLAND5:121,S_BFGLAND6:122,S_BFGEXP:123,S_BFGEXP2:124,S_BFGEXP3:125,S_BFGEXP4:126,S_EXPLODE1:127,S_EXPLODE2:128,S_EXPLODE3:129,S_TFOG:130,S_TFOG01:131,S_TFOG02:132,S_TFOG2:133,S_TFOG3:134,S_TFOG4:135,S_TFOG5:136,S_TFOG6:137,S_TFOG7:138,S_TFOG8:139,S_TFOG9:140,S_TFOG10:141,S_IFOG:142,S_IFOG01:143,S_IFOG02:144,S_IFOG2:145,S_IFOG3:146,S_IFOG4:147,S_IFOG5:148,S_PLAY:149,S_PLAY_RUN1:150,S_PLAY_RUN2:151,S_PLAY_RUN3:152,S_PLAY_RUN4:153,S_PLAY_ATK1:154,S_PLAY_ATK2:155,S_PLAY_PAIN:156,S_PLAY_PAIN2:157,S_PLAY_DIE1:158,S_PLAY_DIE2:159,S_PLAY_DIE3:160,S_PLAY_DIE4:161,S_PLAY_DIE5:162,S_PLAY_DIE6:163,S_PLAY_DIE7:164,S_PLAY_XDIE1:165,S_PLAY_XDIE2:166,S_PLAY_XDIE3:167,S_PLAY_XDIE4:168,S_PLAY_XDIE5:169,S_PLAY_XDIE6:170,S_PLAY_XDIE7:171,S_PLAY_XDIE8:172,S_PLAY_XDIE9:173,S_POSS_STND:174,S_POSS_STND2:175,S_POSS_RUN1:176,S_POSS_RUN2:177,S_POSS_RUN3:178,S_POSS_RUN4:179,S_POSS_RUN5:180,S_POSS_RUN6:181,S_POSS_RUN7:182,S_POSS_RUN8:183,S_POSS_ATK1:184,S_POSS_ATK2:185,S_POSS_ATK3:186,S_POSS_PAIN:187,S_POSS_PAIN2:188,S_POSS_DIE1:189,S_POSS_DIE2:190,S_POSS_DIE3:191,S_POSS_DIE4:192,S_POSS_DIE5:193,S_POSS_XDIE1:194,S_POSS_XDIE2:195,S_POSS_XDIE3:196,S_POSS_XDIE4:197,S_POSS_XDIE5:198,S_POSS_XDIE6:199,S_POSS_XDIE7:200,S_POSS_XDIE8:201,S_POSS_XDIE9:202,S_POSS_RAISE1:203,S_POSS_RAISE2:204,S_POSS_RAISE3:205,S_POSS_RAISE4:206,S_SPOS_STND:207,S_SPOS_STND2:208,S_SPOS_RUN1:209,S_SPOS_RUN2:210,S_SPOS_RUN3:211,S_SPOS_RUN4:212,S_SPOS_RUN5:213,S_SPOS_RUN6:214,S_SPOS_RUN7:215,S_SPOS_RUN8:216,S_SPOS_ATK1:217,S_SPOS_ATK2:218,S_SPOS_ATK3:219,S_SPOS_PAIN:220,S_SPOS_PAIN2:221,S_SPOS_DIE1:222,S_SPOS_DIE2:223,S_SPOS_DIE3:224,S_SPOS_DIE4:225,S_SPOS_DIE5:226,S_SPOS_XDIE1:227,S_SPOS_XDIE2:228,S_SPOS_XDIE3:229,S_SPOS_XDIE4:230,S_SPOS_XDIE5:231,S_SPOS_XDIE6:232,S_SPOS_XDIE7:233,S_SPOS_XDIE8:234,S_SPOS_XDIE9:235,S_SPOS_RAISE1:236,S_SPOS_RAISE2:237,S_SPOS_RAISE3:238,S_SPOS_RAISE4:239,S_SPOS_RAISE5:240,S_VILE_STND:241,S_VILE_STND2:242,S_VILE_RUN1:243,S_VILE_RUN2:244,S_VILE_RUN3:245,S_VILE_RUN4:246,S_VILE_RUN5:247,S_VILE_RUN6:248,S_VILE_RUN7:249,S_VILE_RUN8:250,S_VILE_RUN9:251,S_VILE_RUN10:252,S_VILE_RUN11:253,S_VILE_RUN12:254,S_VILE_ATK1:255,S_VILE_ATK2:256,S_VILE_ATK3:257,S_VILE_ATK4:258,S_VILE_ATK5:259,S_VILE_ATK6:260,S_VILE_ATK7:261,S_VILE_ATK8:262,S_VILE_ATK9:263,S_VILE_ATK10:264,S_VILE_ATK11:265,S_VILE_HEAL1:266,S_VILE_HEAL2:267,S_VILE_HEAL3:268,S_VILE_PAIN:269,S_VILE_PAIN2:270,S_VILE_DIE1:271,S_VILE_DIE2:272,S_VILE_DIE3:273,S_VILE_DIE4:274,S_VILE_DIE5:275,S_VILE_DIE6:276,S_VILE_DIE7:277,S_VILE_DIE8:278,S_VILE_DIE9:279,S_VILE_DIE10:280,S_FIRE1:281,S_FIRE2:282,S_FIRE3:283,S_FIRE4:284,S_FIRE5:285,S_FIRE6:286,S_FIRE7:287,S_FIRE8:288,S_FIRE9:289,S_FIRE10:290,S_FIRE11:291,S_FIRE12:292,S_FIRE13:293,S_FIRE14:294,S_FIRE15:295,S_FIRE16:296,S_FIRE17:297,S_FIRE18:298,S_FIRE19:299,S_FIRE20:300,S_FIRE21:301,S_FIRE22:302,S_FIRE23:303,S_FIRE24:304,S_FIRE25:305,S_FIRE26:306,S_FIRE27:307,S_FIRE28:308,S_FIRE29:309,S_FIRE30:310,S_SMOKE1:311,S_SMOKE2:312,S_SMOKE3:313,S_SMOKE4:314,S_SMOKE5:315,S_TRACER:316,S_TRACER2:317,S_TRACEEXP1:318,S_TRACEEXP2:319,S_TRACEEXP3:320,S_SKEL_STND:321,S_SKEL_STND2:322,S_SKEL_RUN1:323,S_SKEL_RUN2:324,S_SKEL_RUN3:325,S_SKEL_RUN4:326,S_SKEL_RUN5:327,S_SKEL_RUN6:328,S_SKEL_RUN7:329,S_SKEL_RUN8:330,S_SKEL_RUN9:331,S_SKEL_RUN10:332,S_SKEL_RUN11:333,S_SKEL_RUN12:334,S_SKEL_FIST1:335,S_SKEL_FIST2:336,S_SKEL_FIST3:337,S_SKEL_FIST4:338,S_SKEL_MISS1:339,S_SKEL_MISS2:340,S_SKEL_MISS3:341,S_SKEL_MISS4:342,S_SKEL_PAIN:343,S_SKEL_PAIN2:344,S_SKEL_DIE1:345,S_SKEL_DIE2:346,S_SKEL_DIE3:347,S_SKEL_DIE4:348,S_SKEL_DIE5:349,S_SKEL_DIE6:350,S_SKEL_RAISE1:351,S_SKEL_RAISE2:352,S_SKEL_RAISE3:353,S_SKEL_RAISE4:354,S_SKEL_RAISE5:355,S_SKEL_RAISE6:356,S_FATSHOT1:357,S_FATSHOT2:358,S_FATSHOTX1:359,S_FATSHOTX2:360,S_FATSHOTX3:361,S_FATT_STND:362,S_FATT_STND2:363,S_FATT_RUN1:364,S_FATT_RUN2:365,S_FATT_RUN3:366,S_FATT_RUN4:367,S_FATT_RUN5:368,S_FATT_RUN6:369,S_FATT_RUN7:370,S_FATT_RUN8:371,S_FATT_RUN9:372,S_FATT_RUN10:373,S_FATT_RUN11:374,S_FATT_RUN12:375,S_FATT_ATK1:376,S_FATT_ATK2:377,S_FATT_ATK3:378,S_FATT_ATK4:379,S_FATT_ATK5:380,S_FATT_ATK6:381,S_FATT_ATK7:382,S_FATT_ATK8:383,S_FATT_ATK9:384,S_FATT_ATK10:385,S_FATT_PAIN:386,S_FATT_PAIN2:387,S_FATT_DIE1:388,S_FATT_DIE2:389,S_FATT_DIE3:390,S_FATT_DIE4:391,S_FATT_DIE5:392,S_FATT_DIE6:393,S_FATT_DIE7:394,S_FATT_DIE8:395,S_FATT_DIE9:396,S_FATT_DIE10:397,S_FATT_RAISE1:398,S_FATT_RAISE2:399,S_FATT_RAISE3:400,S_FATT_RAISE4:401,S_FATT_RAISE5:402,S_FATT_RAISE6:403,S_FATT_RAISE7:404,S_FATT_RAISE8:405,S_CPOS_STND:406,S_CPOS_STND2:407,S_CPOS_RUN1:408,S_CPOS_RUN2:409,S_CPOS_RUN3:410,S_CPOS_RUN4:411,S_CPOS_RUN5:412,S_CPOS_RUN6:413,S_CPOS_RUN7:414,S_CPOS_RUN8:415,S_CPOS_ATK1:416,S_CPOS_ATK2:417,S_CPOS_ATK3:418,S_CPOS_ATK4:419,S_CPOS_PAIN:420,S_CPOS_PAIN2:421,S_CPOS_DIE1:422,S_CPOS_DIE2:423,S_CPOS_DIE3:424,S_CPOS_DIE4:425,S_CPOS_DIE5:426,S_CPOS_DIE6:427,S_CPOS_DIE7:428,S_CPOS_XDIE1:429,S_CPOS_XDIE2:430,S_CPOS_XDIE3:431,S_CPOS_XDIE4:432,S_CPOS_XDIE5:433,S_CPOS_XDIE6:434,S_CPOS_RAISE1:435,S_CPOS_RAISE2:436,S_CPOS_RAISE3:437,S_CPOS_RAISE4:438,S_CPOS_RAISE5:439,S_CPOS_RAISE6:440,S_CPOS_RAISE7:441,S_TROO_STND:442,S_TROO_STND2:443,S_TROO_RUN1:444,S_TROO_RUN2:445,S_TROO_RUN3:446,S_TROO_RUN4:447,S_TROO_RUN5:448,S_TROO_RUN6:449,S_TROO_RUN7:450,S_TROO_RUN8:451,S_TROO_ATK1:452,S_TROO_ATK2:453,S_TROO_ATK3:454,S_TROO_PAIN:455,S_TROO_PAIN2:456,S_TROO_DIE1:457,S_TROO_DIE2:458,S_TROO_DIE3:459,S_TROO_DIE4:460,S_TROO_DIE5:461,S_TROO_XDIE1:462,S_TROO_XDIE2:463,S_TROO_XDIE3:464,S_TROO_XDIE4:465,S_TROO_XDIE5:466,S_TROO_XDIE6:467,S_TROO_XDIE7:468,S_TROO_XDIE8:469,S_TROO_RAISE1:470,S_TROO_RAISE2:471,S_TROO_RAISE3:472,S_TROO_RAISE4:473,S_TROO_RAISE5:474,S_SARG_STND:475,S_SARG_STND2:476,S_SARG_RUN1:477,S_SARG_RUN2:478,S_SARG_RUN3:479,S_SARG_RUN4:480,S_SARG_RUN5:481,S_SARG_RUN6:482,S_SARG_RUN7:483,S_SARG_RUN8:484,S_SARG_ATK1:485,S_SARG_ATK2:486,S_SARG_ATK3:487,S_SARG_PAIN:488,S_SARG_PAIN2:489,S_SARG_DIE1:490,S_SARG_DIE2:491,S_SARG_DIE3:492,S_SARG_DIE4:493,S_SARG_DIE5:494,S_SARG_DIE6:495,S_SARG_RAISE1:496,S_SARG_RAISE2:497,S_SARG_RAISE3:498,S_SARG_RAISE4:499,S_SARG_RAISE5:500,S_SARG_RAISE6:501,S_HEAD_STND:502,S_HEAD_RUN1:503,S_HEAD_ATK1:504,S_HEAD_ATK2:505,S_HEAD_ATK3:506,S_HEAD_PAIN:507,S_HEAD_PAIN2:508,S_HEAD_PAIN3:509,S_HEAD_DIE1:510,S_HEAD_DIE2:511,S_HEAD_DIE3:512,S_HEAD_DIE4:513,S_HEAD_DIE5:514,S_HEAD_DIE6:515,S_HEAD_RAISE1:516,S_HEAD_RAISE2:517,S_HEAD_RAISE3:518,S_HEAD_RAISE4:519,S_HEAD_RAISE5:520,S_HEAD_RAISE6:521,S_BRBALL1:522,S_BRBALL2:523,S_BRBALLX1:524,S_BRBALLX2:525,S_BRBALLX3:526,S_BOSS_STND:527,S_BOSS_STND2:528,S_BOSS_RUN1:529,S_BOSS_RUN2:530,S_BOSS_RUN3:531,S_BOSS_RUN4:532,S_BOSS_RUN5:533,S_BOSS_RUN6:534,S_BOSS_RUN7:535,S_BOSS_RUN8:536,S_BOSS_ATK1:537,S_BOSS_ATK2:538,S_BOSS_ATK3:539,S_BOSS_PAIN:540,S_BOSS_PAIN2:541,S_BOSS_DIE1:542,S_BOSS_DIE2:543,S_BOSS_DIE3:544,S_BOSS_DIE4:545,S_BOSS_DIE5:546,S_BOSS_DIE6:547,S_BOSS_DIE7:548,S_BOSS_RAISE1:549,S_BOSS_RAISE2:550,S_BOSS_RAISE3:551,S_BOSS_RAISE4:552,S_BOSS_RAISE5:553,S_BOSS_RAISE6:554,S_BOSS_RAISE7:555,S_BOS2_STND:556,S_BOS2_STND2:557,S_BOS2_RUN1:558,S_BOS2_RUN2:559,S_BOS2_RUN3:560,S_BOS2_RUN4:561,S_BOS2_RUN5:562,S_BOS2_RUN6:563,S_BOS2_RUN7:564,S_BOS2_RUN8:565,S_BOS2_ATK1:566,S_BOS2_ATK2:567,S_BOS2_ATK3:568,S_BOS2_PAIN:569,S_BOS2_PAIN2:570,S_BOS2_DIE1:571,S_BOS2_DIE2:572,S_BOS2_DIE3:573,S_BOS2_DIE4:574,S_BOS2_DIE5:575,S_BOS2_DIE6:576,S_BOS2_DIE7:577,S_BOS2_RAISE1:578,S_BOS2_RAISE2:579,S_BOS2_RAISE3:580,S_BOS2_RAISE4:581,S_BOS2_RAISE5:582,S_BOS2_RAISE6:583,S_BOS2_RAISE7:584,S_SKULL_STND:585,S_SKULL_STND2:586,S_SKULL_RUN1:587,S_SKULL_RUN2:588,S_SKULL_ATK1:589,S_SKULL_ATK2:590,S_SKULL_ATK3:591,S_SKULL_ATK4:592,S_SKULL_PAIN:593,S_SKULL_PAIN2:594,S_SKULL_DIE1:595,S_SKULL_DIE2:596,S_SKULL_DIE3:597,S_SKULL_DIE4:598,S_SKULL_DIE5:599,S_SKULL_DIE6:600,S_SPID_STND:601,S_SPID_STND2:602,S_SPID_RUN1:603,S_SPID_RUN2:604,S_SPID_RUN3:605,S_SPID_RUN4:606,S_SPID_RUN5:607,S_SPID_RUN6:608,S_SPID_RUN7:609,S_SPID_RUN8:610,S_SPID_RUN9:611,S_SPID_RUN10:612,S_SPID_RUN11:613,S_SPID_RUN12:614,S_SPID_ATK1:615,S_SPID_ATK2:616,S_SPID_ATK3:617,S_SPID_ATK4:618,S_SPID_PAIN:619,S_SPID_PAIN2:620,S_SPID_DIE1:621,S_SPID_DIE2:622,S_SPID_DIE3:623,S_SPID_DIE4:624,S_SPID_DIE5:625,S_SPID_DIE6:626,S_SPID_DIE7:627,S_SPID_DIE8:628,S_SPID_DIE9:629,S_SPID_DIE10:630,S_SPID_DIE11:631,S_BSPI_STND:632,S_BSPI_STND2:633,S_BSPI_SIGHT:634,S_BSPI_RUN1:635,S_BSPI_RUN2:636,S_BSPI_RUN3:637,S_BSPI_RUN4:638,S_BSPI_RUN5:639,S_BSPI_RUN6:640,S_BSPI_RUN7:641,S_BSPI_RUN8:642,S_BSPI_RUN9:643,S_BSPI_RUN10:644,S_BSPI_RUN11:645,S_BSPI_RUN12:646,S_BSPI_ATK1:647,S_BSPI_ATK2:648,S_BSPI_ATK3:649,S_BSPI_ATK4:650,S_BSPI_PAIN:651,S_BSPI_PAIN2:652,S_BSPI_DIE1:653,S_BSPI_DIE2:654,S_BSPI_DIE3:655,S_BSPI_DIE4:656,S_BSPI_DIE5:657,S_BSPI_DIE6:658,S_BSPI_DIE7:659,S_BSPI_RAISE1:660,S_BSPI_RAISE2:661,S_BSPI_RAISE3:662,S_BSPI_RAISE4:663,S_BSPI_RAISE5:664,S_BSPI_RAISE6:665,S_BSPI_RAISE7:666,S_ARACH_PLAZ:667,S_ARACH_PLAZ2:668,S_ARACH_PLEX:669,S_ARACH_PLEX2:670,S_ARACH_PLEX3:671,S_ARACH_PLEX4:672,S_ARACH_PLEX5:673,S_CYBER_STND:674,S_CYBER_STND2:675,S_CYBER_RUN1:676,S_CYBER_RUN2:677,S_CYBER_RUN3:678,S_CYBER_RUN4:679,S_CYBER_RUN5:680,S_CYBER_RUN6:681,S_CYBER_RUN7:682,S_CYBER_RUN8:683,S_CYBER_ATK1:684,S_CYBER_ATK2:685,S_CYBER_ATK3:686,S_CYBER_ATK4:687,S_CYBER_ATK5:688,S_CYBER_ATK6:689,S_CYBER_PAIN:690,S_CYBER_DIE1:691,S_CYBER_DIE2:692,S_CYBER_DIE3:693,S_CYBER_DIE4:694,S_CYBER_DIE5:695,S_CYBER_DIE6:696,S_CYBER_DIE7:697,S_CYBER_DIE8:698,S_CYBER_DIE9:699,S_CYBER_DIE10:700,S_PAIN_STND:701,S_PAIN_RUN1:702,S_PAIN_RUN2:703,S_PAIN_RUN3:704,S_PAIN_RUN4:705,S_PAIN_RUN5:706,S_PAIN_RUN6:707,S_PAIN_ATK1:708,S_PAIN_ATK2:709,S_PAIN_ATK3:710,S_PAIN_ATK4:711,S_PAIN_PAIN:712,S_PAIN_PAIN2:713,S_PAIN_DIE1:714,S_PAIN_DIE2:715,S_PAIN_DIE3:716,S_PAIN_DIE4:717,S_PAIN_DIE5:718,S_PAIN_DIE6:719,S_PAIN_RAISE1:720,S_PAIN_RAISE2:721,S_PAIN_RAISE3:722,S_PAIN_RAISE4:723,S_PAIN_RAISE5:724,S_PAIN_RAISE6:725,S_SSWV_STND:726,S_SSWV_STND2:727,S_SSWV_RUN1:728,S_SSWV_RUN2:729,S_SSWV_RUN3:730,S_SSWV_RUN4:731,S_SSWV_RUN5:732,S_SSWV_RUN6:733,S_SSWV_RUN7:734,S_SSWV_RUN8:735,S_SSWV_ATK1:736,S_SSWV_ATK2:737,S_SSWV_ATK3:738,S_SSWV_ATK4:739,S_SSWV_ATK5:740,S_SSWV_ATK6:741,S_SSWV_PAIN:742,S_SSWV_PAIN2:743,S_SSWV_DIE1:744,S_SSWV_DIE2:745,S_SSWV_DIE3:746,S_SSWV_DIE4:747,S_SSWV_DIE5:748,S_SSWV_XDIE1:749,S_SSWV_XDIE2:750,S_SSWV_XDIE3:751,S_SSWV_XDIE4:752,S_SSWV_XDIE5:753,S_SSWV_XDIE6:754,S_SSWV_XDIE7:755,S_SSWV_XDIE8:756,S_SSWV_XDIE9:757,S_SSWV_RAISE1:758,S_SSWV_RAISE2:759,S_SSWV_RAISE3:760,S_SSWV_RAISE4:761,S_SSWV_RAISE5:762,S_KEENSTND:763,S_COMMKEEN:764,S_COMMKEEN2:765,S_COMMKEEN3:766,S_COMMKEEN4:767,S_COMMKEEN5:768,S_COMMKEEN6:769,S_COMMKEEN7:770,S_COMMKEEN8:771,S_COMMKEEN9:772,S_COMMKEEN10:773,S_COMMKEEN11:774,S_COMMKEEN12:775,S_KEENPAIN:776,S_KEENPAIN2:777,S_BRAIN:778,S_BRAIN_PAIN:779,S_BRAIN_DIE1:780,S_BRAIN_DIE2:781,S_BRAIN_DIE3:782,S_BRAIN_DIE4:783,S_BRAINEYE:784,S_BRAINEYESEE:785,S_BRAINEYE1:786,S_SPAWN1:787,S_SPAWN2:788,S_SPAWN3:789,S_SPAWN4:790,S_SPAWNFIRE1:791,S_SPAWNFIRE2:792,S_SPAWNFIRE3:793,S_SPAWNFIRE4:794,S_SPAWNFIRE5:795,S_SPAWNFIRE6:796,S_SPAWNFIRE7:797,S_SPAWNFIRE8:798,S_BRAINEXPLODE1:799,S_BRAINEXPLODE2:800,S_BRAINEXPLODE3:801,S_ARM1:802,S_ARM1A:803,S_ARM2:804,S_ARM2A:805,S_BAR1:806,S_BAR2:807,S_BEXP:808,S_BEXP2:809,S_BEXP3:810,S_BEXP4:811,S_BEXP5:812,S_BBAR1:813,S_BBAR2:814,S_BBAR3:815,S_BON1:816,S_BON1A:817,S_BON1B:818,S_BON1C:819,S_BON1D:820,S_BON1E:821,S_BON2:822,S_BON2A:823,S_BON2B:824,S_BON2C:825,S_BON2D:826,S_BON2E:827,S_BKEY:828,S_BKEY2:829,S_RKEY:830,S_RKEY2:831,S_YKEY:832,S_YKEY2:833,S_BSKULL:834,S_BSKULL2:835,S_RSKULL:836,S_RSKULL2:837,S_YSKULL:838,S_YSKULL2:839,S_STIM:840,S_MEDI:841,S_SOUL:842,S_SOUL2:843,S_SOUL3:844,S_SOUL4:845,S_SOUL5:846,S_SOUL6:847,S_PINV:848,S_PINV2:849,S_PINV3:850,S_PINV4:851,S_PSTR:852,S_PINS:853,S_PINS2:854,S_PINS3:855,S_PINS4:856,S_MEGA:857,S_MEGA2:858,S_MEGA3:859,S_MEGA4:860,S_SUIT:861,S_PMAP:862,S_PMAP2:863,S_PMAP3:864,S_PMAP4:865,S_PMAP5:866,S_PMAP6:867,S_PVIS:868,S_PVIS2:869,S_CLIP:870,S_AMMO:871,S_ROCK:872,S_BROK:873,S_CELL:874,S_CELP:875,S_SHEL:876,S_SBOX:877,S_BPAK:878,S_BFUG:879,S_MGUN:880,S_CSAW:881,S_LAUN:882,S_PLAS:883,S_SHOT:884,S_SHOT2:885,S_COLU:886,S_STALAG:887,S_BLOODYTWITCH:888,S_BLOODYTWITCH2:889,S_BLOODYTWITCH3:890,S_BLOODYTWITCH4:891,S_DEADTORSO:892,S_DEADBOTTOM:893,S_HEADSONSTICK:894,S_GIBS:895,S_HEADONASTICK:896,S_HEADCANDLES:897,S_HEADCANDLES2:898,S_DEADSTICK:899,S_LIVESTICK:900,S_LIVESTICK2:901,S_MEAT2:902,S_MEAT3:903,S_MEAT4:904,S_MEAT5:905,S_STALAGTITE:906,S_TALLGRNCOL:907,S_SHRTGRNCOL:908,S_TALLREDCOL:909,S_SHRTREDCOL:910,S_CANDLESTIK:911,S_CANDELABRA:912,S_SKULLCOL:913,S_TORCHTREE:914,S_BIGTREE:915,S_TECHPILLAR:916,S_EVILEYE:917,S_EVILEYE2:918,S_EVILEYE3:919,S_EVILEYE4:920,S_FLOATSKULL:921,S_FLOATSKULL2:922,S_FLOATSKULL3:923,S_HEARTCOL:924,S_HEARTCOL2:925,S_BLUETORCH:926,S_BLUETORCH2:927,S_BLUETORCH3:928,S_BLUETORCH4:929,S_GREENTORCH:930,S_GREENTORCH2:931,S_GREENTORCH3:932,S_GREENTORCH4:933,S_REDTORCH:934,S_REDTORCH2:935,S_REDTORCH3:936,S_REDTORCH4:937,S_BTORCHSHRT:938,S_BTORCHSHRT2:939,S_BTORCHSHRT3:940,S_BTORCHSHRT4:941,S_GTORCHSHRT:942,S_GTORCHSHRT2:943,S_GTORCHSHRT3:944,S_GTORCHSHRT4:945,S_RTORCHSHRT:946,S_RTORCHSHRT2:947,S_RTORCHSHRT3:948,S_RTORCHSHRT4:949,S_HANGNOGUTS:950,S_HANGBNOBRAIN:951,S_HANGTLOOKDN:952,S_HANGTSKULL:953,S_HANGTLOOKUP:954,S_HANGTNOBRAIN:955,S_COLONGIBS:956,S_SMALLPOOL:957,S_BRAINSTEM:958,S_TECHLAMP:959,S_TECHLAMP2:960,S_TECHLAMP3:961,S_TECHLAMP4:962,S_TECH2LAMP:963,S_TECH2LAMP2:964,S_TECH2LAMP3:965,S_TECH2LAMP4:966},W={MT_PLAYER:0,MT_POSSESSED:1,MT_SHOTGUY:2,MT_VILE:3,MT_FIRE:4,MT_UNDEAD:5,MT_TRACER:6,MT_SMOKE:7,MT_FATSO:8,MT_FATSHOT:9,MT_CHAINGUY:10,MT_TROOP:11,MT_SERGEANT:12,MT_SHADOWS:13,MT_HEAD:14,MT_BRUISER:15,MT_BRUISERSHOT:16,MT_KNIGHT:17,MT_SKULL:18,MT_SPIDER:19,MT_BABY:20,MT_CYBORG:21,MT_PAIN:22,MT_WOLFSS:23,MT_KEEN:24,MT_BOSSBRAIN:25,MT_BOSSSPIT:26,MT_BOSSTARGET:27,MT_SPAWNSHOT:28,MT_SPAWNFIRE:29,MT_BARREL:30,MT_TROOPSHOT:31,MT_HEADSHOT:32,MT_ROCKET:33,MT_PLASMA:34,MT_BFG:35,MT_ARACHPLAZ:36,MT_PUFF:37,MT_BLOOD:38,MT_TFOG:39,MT_IFOG:40,MT_TELEPORTMAN:41,MT_EXTRABFG:42,MT_MISC0:43,MT_MISC1:44,MT_MISC2:45,MT_MISC3:46,MT_MISC4:47,MT_MISC5:48,MT_MISC6:49,MT_MISC7:50,MT_MISC8:51,MT_MISC9:52,MT_MISC10:53,MT_MISC11:54,MT_MISC12:55,MT_INV:56,MT_MISC13:57,MT_INS:58,MT_MISC14:59,MT_MISC15:60,MT_MISC16:61,MT_MEGA:62,MT_CLIP:63,MT_MISC17:64,MT_MISC18:65,MT_MISC19:66,MT_MISC20:67,MT_MISC21:68,MT_MISC22:69,MT_MISC23:70,MT_MISC24:71,MT_MISC25:72,MT_CHAINGUN:73,MT_MISC26:74,MT_MISC27:75,MT_MISC28:76,MT_SHOTGUN:77,MT_SUPERSHOTGUN:78,MT_MISC29:79,MT_MISC30:80,MT_MISC31:81,MT_MISC32:82,MT_MISC33:83,MT_MISC34:84,MT_MISC35:85,MT_MISC36:86,MT_MISC37:87,MT_MISC38:88,MT_MISC39:89,MT_MISC40:90,MT_MISC41:91,MT_MISC42:92,MT_MISC43:93,MT_MISC44:94,MT_MISC45:95,MT_MISC46:96,MT_MISC47:97,MT_MISC48:98,MT_MISC49:99,MT_MISC50:100,MT_MISC51:101,MT_MISC52:102,MT_MISC53:103,MT_MISC54:104,MT_MISC55:105,MT_MISC56:106,MT_MISC57:107,MT_MISC58:108,MT_MISC59:109,MT_MISC60:110,MT_MISC61:111,MT_MISC62:112,MT_MISC63:113,MT_MISC64:114,MT_MISC65:115,MT_MISC66:116,MT_MISC67:117,MT_MISC68:118,MT_MISC69:119,MT_MISC70:120,MT_MISC71:121,MT_MISC72:122,MT_MISC73:123,MT_MISC74:124,MT_MISC75:125,MT_MISC76:126,MT_MISC77:127,MT_MISC78:128,MT_MISC79:129,MT_MISC80:130,MT_MISC81:131,MT_MISC82:132,MT_MISC83:133,MT_MISC84:134,MT_MISC85:135,MT_MISC86:136},Ji=["A_BFGSpray","A_BFGsound","A_BabyMetal","A_BossDeath","A_BrainAwake","A_BrainDie","A_BrainExplode","A_BrainPain","A_BrainScream","A_BrainSpit","A_BruisAttack","A_BspiAttack","A_CPosAttack","A_CPosRefire","A_Chase","A_CheckReload","A_CloseShotgun2","A_CyberAttack","A_Explode","A_FaceTarget","A_Fall","A_FatAttack1","A_FatAttack2","A_FatAttack3","A_FatRaise","A_Fire","A_FireBFG","A_FireCGun","A_FireCrackle","A_FireMissile","A_FirePistol","A_FirePlasma","A_FireShotgun","A_FireShotgun2","A_GunFlash","A_HeadAttack","A_Hoof","A_KeenDie","A_Light0","A_Light1","A_Light2","A_LoadShotgun2","A_Look","A_Lower","A_Metal","A_OpenShotgun2","A_Pain","A_PainAttack","A_PainDie","A_PlayerScream","A_PosAttack","A_Punch","A_Raise","A_ReFire","A_SPosAttack","A_SargAttack","A_Saw","A_Scream","A_SkelFist","A_SkelMissile","A_SkelWhoosh","A_SkullAttack","A_SpawnFly","A_SpawnSound","A_SpidRefire","A_StartFire","A_Tracer","A_TroopAttack","A_VileAttack","A_VileChase","A_VileStart","A_VileTarget","A_WeaponReady","A_XScream"],Xe=[{ammo:4,upState:4,downState:3,readyState:2,atkState:5,flashState:0},{ammo:0,upState:12,downState:11,readyState:10,atkState:13,flashState:17},{ammo:1,upState:20,downState:19,readyState:18,atkState:21,flashState:30},{ammo:0,upState:51,downState:50,readyState:49,atkState:52,flashState:55},{ammo:3,upState:59,downState:58,readyState:57,atkState:60,flashState:63},{ammo:2,upState:76,downState:75,readyState:74,atkState:77,flashState:79},{ammo:2,upState:83,downState:82,readyState:81,atkState:84,flashState:88},{ammo:4,upState:70,downState:69,readyState:67,atkState:71,flashState:0},{ammo:1,upState:34,downState:33,readyState:32,atkState:35,flashState:47}],te={wp_fist:0,wp_pistol:1,wp_shotgun:2,wp_chaingun:3,wp_missile:4,wp_plasma:5,wp_bfg:6,wp_chainsaw:7,wp_supershotgun:8,wp_nochange:9},at={am_clip:0,am_shell:1,am_cell:2,am_misl:3,am_noammo:4},vr=[200,50,300,50],es=[10,4,20,1];function W5(e){return e===408||e===425||e===429||e>=500&&e<=504}function V5(e,t=Date.now()){if(e==null)return null;let n=e.trim();if(!n)return null;if(/^\d+$/.test(n)){let o=Number(n)*1e3;return o>0?o:null}let r=Date.parse(n);if(!Number.isFinite(r))return null;let a=r-t;return a>0?a:null}var ts=class{maxInFlight;tripThreshold;now;sleep;random;inFlightCount=0;waiters=[];cooldownUntil=0;trippedUntil=0;tripStatus=0;consecutiveFailures=0;constructor(t={}){this.maxInFlight=Math.max(1,Math.floor(t.maxInFlight??6)),this.tripThreshold=Math.max(1,Math.floor(t.tripThreshold??12)),this.now=t.now??(()=>Date.now()),this.sleep=t.sleep??(n=>new Promise(r=>setTimeout(r,n))),this.random=t.random??Math.random}get inFlight(){return this.inFlightCount}get cooldownRemainingMs(){return Math.max(0,this.cooldownUntil-this.now())}get trippedRemainingMs(){return Math.max(0,this.trippedUntil-this.now())}get rateLimited(){return this.trippedRemainingMs>0&&this.tripStatus===429}cooldown(t){t>0&&(this.cooldownUntil=Math.max(this.cooldownUntil,this.now()+t))}trip(t,n){if(!(t>0))return;let r=this.now()+Math.min(t,12e4);r>=this.trippedUntil&&(this.trippedUntil=r,this.tripStatus=n),this.consecutiveFailures=0}reset(){this.trippedUntil=0,this.tripStatus=0,this.consecutiveFailures=0}noteFailure(t){return this.consecutiveFailures++,this.consecutiveFailures>=this.tripThreshold?(this.trip(1e4,t),this.tripThreshold):this.consecutiveFailures}noteSuccess(){this.consecutiveFailures=0}trippedResponse(){let t=this.tripStatus||429;return new Response(null,{status:t,statusText:`asset fetch paused ${Math.ceil(this.trippedRemainingMs/1e3)}s (breaker open)`})}backoffDelay(t,n,r={}){let a=r.baseDelayMs??400,o=r.maxDelayMs??8e3,i=a*2**Math.max(0,t)*(.5+this.random());return Math.min(o,Math.max(i,n??0))}async acquire(){for(;;){let t=this.cooldownUntil-this.now();if(t>0){await this.sleep(t);continue}if(this.inFlightCount<this.maxInFlight){this.inFlightCount++;return}await new Promise(n=>this.waiters.push(n))}}release(){this.inFlightCount=Math.max(0,this.inFlightCount-1);let t=this.waiters.shift();t&&t()}},Gn=new ts;async function _r(e,t,n=Gn,r={}){let a=Math.max(1,Math.floor(r.maxAttempts??4)),o=r.maxDelayMs??8e3,i=null;for(let s=0;s<a;s++){if(n.trippedRemainingMs>0)return n.trippedResponse();await n.acquire();let l=null;try{l=await e(t,r.signal?{signal:r.signal}:void 0)}catch(f){if(r.signal?.aborted)throw f;l=null}finally{n.release()}if(l&&l.ok)return n.noteSuccess(),l;if(l&&!W5(l.status))return l;i=l;let c=l?V5(l.headers.get("retry-after"),n.now()):null;if(l&&l.status===429){if(c!==null&&c<=o&&s<a-1){n.cooldown(c);continue}return n.trip(c??2e4,429),l}if(n.noteFailure(l?.status??0),s===a-1)break;n.cooldown(n.backoffDelay(s,c,r))}return i}var z5="DTXB",j5=1,ns=12,K5="bundles",Y5=2;function X5(e){return`${K5}/${e}.bin`}var rs=class{constructor(t,n){this.files=t;this.payload=n}get fileCount(){return this.files.size}get payloadBytes(){return this.payload.byteLength}has(t){return this.files.has(t)}bytes(t){let n=this.files.get(t);return n?this.payload.subarray(n.offset,n.offset+n.length):null}blob(t,n="image/webp"){let r=this.bytes(t);return r?new Blob([r],{type:n}):null}};function q5(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<ns||String.fromCharCode(t[0],t[1],t[2],t[3])!==z5)return null;let r=new DataView(t.buffer,t.byteOffset,t.byteLength);if(r.getUint32(4,!0)!==j5)return null;let a=r.getUint32(8,!0),o=ns+a;if(a===0||o>t.byteLength)return null;let i;try{i=JSON.parse(new TextDecoder().decode(t.subarray(ns,o)))}catch{return null}if(!i||typeof i!="object")return null;let s=i.files;if(!s||typeof s!="object")return null;let l=t.subarray(o),c=new Map;for(let[f,m]of Object.entries(s)){if(!Array.isArray(m)||m.length!==2)continue;let[h,d]=m;typeof h!="number"||typeof d!="number"||!Number.isInteger(h)||!Number.isInteger(d)||h<0||d<=0||h+d>l.byteLength||c.set(f,{offset:h,length:d})}return new rs(c,l)}async function $5(e,t,n){try{let r=await _r(e,t,n);if(!r)return{kind:"unavailable",status:null};if(!r.ok)return r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status};let a=q5(await r.arrayBuffer());return a?{kind:"ok",bundle:a}:{kind:"missing"}}catch{return{kind:"unavailable",status:null}}}var zr=class{constructor(t,n=(...o)=>globalThis.fetch(...o),r=Gn,a="texture-bundle"){this.resolveUrl=t;this.fetchImpl=n;this.gate=r;this.label=a}bundles=new Map;failures=new Map;warned=new Set;load(t){let n=this.bundles.get(t);if(!n){let r=X5(t);n=$5(this.fetchImpl,this.resolveUrl(r),this.gate).then(a=>{if(a.kind==="ok")return a.bundle;if(a.kind==="unavailable"){let o=a.status===429?0:(this.failures.get(t)??0)+1;this.failures.set(t,o),o<Y5&&this.bundles.get(t)===n&&this.bundles.delete(t)}return this.warned.has(t)||(this.warned.add(t),console.warn(`[${this.label}] bundle ${r} ${a.kind}; fetching ${t} tiles individually`)),null}),this.bundles.set(t,n)}return n}async loadAll(t){let n=new Map;return await Promise.all([...new Set(t)].map(async r=>{n.set(r,await this.load(r))})),n}};var jr=2048,as=8,Oa=4,Q5=8,Tn=8,rh=Tn*4,J5=1,e6=2,No="./texture/upscaled/manifest.json",t6=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(webp|png)$/;function n6(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.scale!="number"||!Number.isFinite(t.scale)||t.scale<=0||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=n[a];if(!o||typeof o!="object")return null;let i=r[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.file!="string"||!t6.test(c.file)||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>jr-2*as||c.height>jr-2*as||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={file:c.file,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,masked:!!c.masked,tiling:!!c.tiling,leftOffset:typeof c.leftOffset=="number"?c.leftOffset:void 0,topOffset:typeof c.topOffset=="number"?c.topOffset:void 0})}}return{version:1,scale:t.scale,format:t.format,basePath:t.basePath,categories:r}}var V0=(e,t)=>Math.ceil(e/t)*t;function os(e,t,n=jr,r=as,a=Q5){let o=new Float32Array(Math.max(1,e)*Tn);for(let d=0;d<Math.max(1,e);d++)o[d*Tn+4]=-1;let i=t.filter(d=>d.width>0&&d.height>0&&d.width+2*r<=n&&d.height+2*r<=n).slice().sort((d,p)=>p.height-d.height||p.width-d.width||d.layer-p.layer),s=[],l=0,c=0,f=0,m=0;for(let d of i){let p=V0(d.width+2*r,a),x=V0(d.height+2*r,a);c+p>n&&(c=0,f+=m,m=0),f+x>n&&(l++,c=0,f=0,m=0);let S=c+r,u=f+r;if(s.push({...d,page:l,x:S,y:u}),d.layer>=0&&d.layer<e){let g=d.layer*Tn;o[g+0]=S/n,o[g+1]=u/n,o[g+2]=d.width/n,o[g+3]=d.height/n,o[g+4]=l,o[g+5]=(d.tiling?J5:0)|(d.masked?e6:0),o[g+6]=d.width,o[g+7]=d.height}c+=p,x>m&&(m=x)}let h=s.length>0?l+1:1;return{pageSize:n,gutter:r,pageCount:h,placements:s,infoData:o}}function Kr(e){let t=new Float32Array(Math.max(1,e)*Tn);for(let n=0;n<Math.max(1,e);n++)t[n*Tn+4]=-1;return t}function r6(e,t,n,r,a,o,i,s,l){e.drawImage(t,0,0,t.width,t.height,n,r,a,o);let c=s?Math.max(0,t.width-i):0,f=s?Math.min(i,t.width):1,m=s?0:t.width-1,h=s?Math.min(i,t.width):1,d=l?Math.max(0,t.height-i):0,p=l?Math.min(i,t.height):1,x=l?0:t.height-1,S=l?Math.min(i,t.height):1;e.drawImage(t,c,0,f,t.height,n-i,r,i,o),e.drawImage(t,m,0,h,t.height,n+a,r,i,o),e.drawImage(t,0,d,t.width,p,n,r-i,a,i),e.drawImage(t,0,x,t.width,S,n,r+o,a,i),e.drawImage(t,c,d,f,p,n-i,r-i,i,i),e.drawImage(t,m,d,h,p,n+a,r-i,i,i),e.drawImage(t,c,x,f,S,n-i,r+o,i,i),e.drawImage(t,m,x,h,S,n+a,r+o,i,i)}function z0(e,t,n=Oa,r){let a=[],o=[];for(let i=0;i<e.pageCount;i++){let s=document.createElement("canvas");s.width=e.pageSize,s.height=e.pageSize;let l=s.getContext("2d");l.imageSmoothingEnabled=!1,r?(l.fillStyle=r,l.fillRect(0,0,e.pageSize,e.pageSize)):l.clearRect(0,0,e.pageSize,e.pageSize),a.push(s),o.push(l)}for(let i of e.placements){let s=t.get(i.layer);if(!s)continue;let l=i.tiling||!!i.skyWrapX,c=i.tiling&&!i.skyWrapX;r6(o[i.page],s,i.x,i.y,i.width,i.height,e.gutter,l,c)}return a.map(i=>{let s=[i],l=i;for(let c=1;c<n;c++){let f=Math.max(1,e.pageSize>>c),m=document.createElement("canvas");m.width=f,m.height=f;let h=m.getContext("2d");h.imageSmoothingEnabled=!0,h.imageSmoothingQuality="high",h.drawImage(l,0,0,l.width,l.height,0,0,f,f),s.push(m),l=m}return{levels:s}})}async function is(e,t,n){let r=await _r(e,t,n);return r?r.ok?{kind:"ok",blob:await r.blob()}:r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status}:{kind:"unavailable",status:null}}var Co=class{constructor(t=No,n=(...a)=>globalThis.fetch(...a),r=Gn){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new zr(a=>this.resolveAssetUrl(a),n,r,"upscaled")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await _r(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let a=await r.json(),o=n6(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadBitmap(t,n,r){let a=this.manifestData;if(!a)return Promise.resolve(null);let o=n.toUpperCase(),i=a.categories[t]?.[o];if(!i)return Promise.resolve(null);let s=`${t}/${o}`,l=this.bitmapCache.get(s);return l||(l=(async()=>{try{let f=(r===void 0?await this.loadBundle(t):r)?.blob(i.file)??null;if(!f){let m=await is(this.fetchImpl,this.resolveAssetUrl(i.file),this.gate);if(m.kind==="unavailable")return this.bitmapCache.delete(s),null;if(m.kind==="missing")return null;f=m.blob}return await createImageBitmap(f)}catch{return this.bitmapCache.delete(s),null}})(),this.bitmapCache.set(s,l)),l}async loadAndPack(t,n,r=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let p of n)a.categories[p.category]?.[p.name.toUpperCase()]&&o.add(p.category);let i=await this.bundles.loadAll(o),s=new Map,l=[],c=0,f=async()=>{for(;c<n.length;){let p=n[c++],x=p.name.toUpperCase(),S=a.categories[p.category]?.[x];if(!S)continue;let u=await this.loadBitmap(p.category,x,i.get(p.category)??null);u&&(s.set(p.layer,u),l.push({layer:p.layer,width:u.width,height:u.height,tiling:S.tiling,masked:S.masked,skyWrapX:p.skyWrapX}))}},m=[],h=Math.min(r,Math.max(1,n.length));for(let p=0;p<h;p++)m.push(f());return await Promise.all(m),{layout:os(t,l),bitmaps:s,loadedCount:l.length}}},sr=`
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
`;var Da="./texture/pbr/original/manifest.json",j0="./texture/pbr/upscaled/manifest.json",Rt=24,Fa=4,ls=8,cs=16,us=32+Rt*16*2,ss=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(nrm|orm|emi)\.(webp|png)$/;function a6(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.source!="string"||!t.source||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=n[a];if(!o||typeof o!="object")return null;let i=r[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.normal!="string"||!ss.test(c.normal)||typeof c.orm!="string"||!ss.test(c.orm)||c.emissive!==void 0&&(typeof c.emissive!="string"||!ss.test(c.emissive))||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>jr-16||c.height>jr-16||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={normal:c.normal,orm:c.orm,emissive:typeof c.emissive=="string"?c.emissive:void 0,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,tiling:!!c.tiling,masked:!!c.masked})}}return{version:1,source:t.source,format:t.format,basePath:t.basePath,categories:r}}var ko=class{constructor(t=Da,n=(...a)=>globalThis.fetch(...a),r=Gn){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new zr(a=>this.resolveAssetUrl(a),n,r,"pbr")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await _r(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let a=await r.json(),o=a6(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadFileBitmap(t,n,r){let a=this.bitmapCache.get(t);return a||(a=(async()=>{try{let i=(r===void 0?await this.loadBundle(n):r)?.blob(t)??null;if(!i){let s=await is(this.fetchImpl,this.resolveAssetUrl(t),this.gate);if(s.kind==="unavailable")return this.bitmapCache.delete(t),null;if(s.kind==="missing")return null;i=s.blob}return await createImageBitmap(i)}catch{return this.bitmapCache.delete(t),null}})(),this.bitmapCache.set(t,a)),a}async loadAndPack(t,n,r=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let y of n)a.categories[y.category]?.[y.name.toUpperCase()]&&o.add(y.category);let i=await this.bundles.loadAll(o),s=new Map,l=new Map,c=new Map,f=[],m=new Set,h=new Set,d=new Set,p=0,x=async()=>{for(;p<n.length;){let y=n[p++],v=y.name.toUpperCase(),E=a.categories[y.category]?.[v];if(!E)continue;let G=i.get(y.category)??null,[Z,C,P]=await Promise.all([this.loadFileBitmap(E.normal,y.category,G),this.loadFileBitmap(E.orm,y.category,G),E.emissive?this.loadFileBitmap(E.emissive,y.category,G):Promise.resolve(null)]);!Z||!C||(s.set(y.layer,Z),l.set(y.layer,C),P&&(c.set(y.layer,P),m.add(y.layer)),y.hudShade&&h.add(y.layer),y.liquid&&d.add(y.layer),f.push({layer:y.layer,width:Z.width,height:Z.height,tiling:E.tiling,masked:E.masked,skyWrapX:y.skyWrapX}))}},S=[],u=Math.min(r,Math.max(1,n.length));for(let y=0;y<u;y++)S.push(x());await Promise.all(S);let g=os(t,f);for(let y of m)y>=0&&y<t&&(g.infoData[y*Tn+5]|=Fa);for(let y of h)y>=0&&y<t&&(g.infoData[y*Tn+5]|=ls);for(let y of d)y>=0&&y<t&&(g.infoData[y*Tn+5]|=cs);return{layout:g,normalBitmaps:s,ormBitmaps:l,emissiveBitmaps:c,loadedCount:f.length,emissiveCount:m.size}}},Ro=`
const PBR_PI : f32 = 3.14159265;
const MAX_PBR_LIGHTS : u32 = ${Rt}u;
const PBR_FLAG_EMISSIVE : u32 = ${Fa}u;
const PBR_FLAG_LIQUID : u32 = ${cs}u;

struct PbrUniforms {
  camPos      : vec4f, // xyz = camera world pos
  params      : vec4f, // x = lightCount, y = timeSec, z = mode, w = unused
  lightPosRad : array<vec4f, ${Rt}>, // xyz = world pos, w = radius
  lightColInt : array<vec4f, ${Rt}>, // rgb = linear color, w = intensity
};

fn pbrToLinear(c : vec3f) -> vec3f {
  return pow(max(c, vec3f(0.0)), vec3f(2.2));
}

fn pbrToSrgb(c : vec3f) -> vec3f {
  return pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.2));
}

fn pbrDistributionGGX(NdotH : f32, roughness : f32) -> f32 {
  let a = roughness * roughness;
  let a2 = a * a;
  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(PBR_PI * denom * denom, 0.0001);
}

fn pbrGeometrySchlickGGX(NdotV : f32, roughness : f32) -> f32 {
  let r = roughness + 1.0;
  let k = (r * r) / 8.0;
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

// Sign-invariant screen-space tangent frame for world surfaces (identical across WebGPU/WebGL2).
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

fn perturbNormalSprite(camRight : vec3f, V : vec3f, mirror : u32, nSample : vec3f) -> vec3f {
  let rLen = max(length(camRight), 1e-5);
  let rightDir = camRight / rLen;
  var N = normalize(cross(rightDir, vec3f(0.0, 1.0, 0.0)));
  if (dot(N, V) < 0.0) { N = -N; }
  let T = select(rightDir, -rightDir, mirror != 0u);
  let B = vec3f(0.0, -1.0, 0.0);
  let nMap = nSample * 2.0 - vec3f(1.0);
  return normalize(T * nMap.x + B * nMap.y + N * max(nMap.z, 0.05));
}

// Procedural hemisphere + ceiling-strip / horizon environment IBL for metallic & glossy reflections.
fn evalPbrEnv(dir : vec3f, roughness : f32) -> vec3f {
  let y = dir.y;
  let upCol = vec3f(0.62, 0.66, 0.74);
  let horCol = vec3f(0.32, 0.28, 0.24);
  let dnCol = vec3f(0.08, 0.07, 0.06);
  var sky = mix(horCol, upCol, smoothstep(0.0, 0.75, y));
  sky = mix(sky, dnCol, smoothstep(0.0, 0.65, -y));
  // Directional overhead light bands (upper hemisphere only so ceilings don't catch sky glare)
  let band1 = pow(max(dot(dir, normalize(vec3f(0.55, 0.78, 0.32))), 0.0), mix(20.0, 2.5, roughness));
  let band2 = pow(max(dot(dir, normalize(vec3f(-0.62, 0.64, -0.45))), 0.0), mix(16.0, 2.5, roughness));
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
  let G = pbrGeometrySmith(NdotV, NdotL, roughness);
  let F = pbrFresnelSchlick(HdotV, F0);

  let spec = (NDF * G * F) / max(4.0 * NdotV * NdotL, 0.001);
  let kD = (vec3f(1.0) - F) * (1.0 - metallic);
  return (kD * albedoLin / PBR_PI + spec) * radiance * NdotL;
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
  pbr : PbrUniforms,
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

  // Faithful DOOM sector luminance & distance falloff (gamma 2.2 matches sRGB perception)
  let doomShade = select(clamp(1.0 - f32(row) / 32.0, 0.02, 1.0), 1.0, isFullbright);
  let sectorLin = pow(doomShade, 2.15);

  // Ambient + procedural IBL reflection (gives metals real directional sheen on camera motion)
  let F_ibl = pbrFresnelSchlickRoughness(NdotV, F0, roughness);
  let kD_ibl = (vec3f(1.0) - F_ibl) * (1.0 - metallic);
  let hemi = mix(vec3f(0.54, 0.50, 0.48), vec3f(1.05, 1.02, 0.98), N.y * 0.5 + 0.5);
  let R = reflect(-V, N);
  let envSample = evalPbrEnv(R, roughness);
  let envStrength = mix(0.28, 1.15, metallic) * (1.0 - 0.58 * roughness);
  let ambient = (kD_ibl * albedoLin * hemi * 0.52 + F_ibl * envSample * envStrength) * sectorLin * ao;

  // Overhead sector key light + opposing fill (no camera-centered headlight streak on flat ceilings/floors)
  let keyDir = normalize(vec3f(0.36, 0.84, 0.40));
  let keyRad = vec3f(1.08, 1.04, 0.98) * sectorLin * ao;
  var Lo = evalCookTorranceLight(N, V, keyDir, keyRad, albedoLin, metallic, roughness, F0);

  let bounceDir = normalize(vec3f(-0.42, -0.58, -0.68));
  let bounceNdotL = max(dot(N, bounceDir), 0.0);
  Lo += (1.0 - metallic) * (albedoLin / PBR_PI) * vec3f(0.28, 0.30, 0.34) * sectorLin * ao * bounceNdotL;

  // Dynamic point lights: muzzle flashes, fireballs, plasma, lamps, torches, nukage, ceiling lights
  let lightCount = min(u32(pbr.params.x + 0.5), MAX_PBR_LIGHTS);
  for (var i = 0u; i < lightCount; i++) {
    let lp = pbr.lightPosRad[i];
    let lc = pbr.lightColInt[i];
    let delta = lp.xyz - worldPos;
    let dist2 = dot(delta, delta);
    let rad = max(lp.w, 1.0);
    if (dist2 < rad * rad) {
      let dist = max(sqrt(dist2), 32.0);
      let L = delta / max(sqrt(dist2), 1.0);
      let win = clamp(1.0 - (dist / rad) * (dist / rad), 0.0, 1.0);
      let atten = (win * win) / (1.0 + dist * dist * 0.00020);
      let radiance = lc.rgb * (lc.w * atten);
      Lo += evalCookTorranceLight(N, V, L, radiance, albedoLin, metallic, roughness, F0);
    }
  }

  let emiLin = pbrToLinear(emissiveSrgb) * select(1.15, 1.55, isFullbright);
  let hdr = ambient + Lo + emiLin;
  // Gentle filmic shoulder prevents harsh specular clipping while preserving crisp highlights
  let mapped = hdr / (vec3f(1.0) + hdr * 0.18);
  let srgb = clamp(pbrToSrgb(mapped), vec3f(0.0), vec3f(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}

fn pbrLiquidHash21(p : vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453123);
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

fn pbrLiquidNz(world : vec2f, scale : f32, vel : vec2f, t : f32) -> f32 {
  return pbrLiquidValueNoise((world + vel * t) / max(scale, 1.0));
}

fn pbrLiquidSwell(p : vec2f, t : f32) -> f32 {
  return pbrLiquidNz(p, 70.0, vec2f(3.0, 1.7), t);
}

fn pbrLiquidSkin(p : vec2f, t : f32) -> f32 {
  return pbrLiquidSwell(p, t) * 0.55
       + pbrLiquidNz(p, 24.0, vec2f(-2.2, 2.8), t) * 0.30
       + pbrLiquidNz(p,  8.0, vec2f( 1.4, -1.9), t) * 0.15;
}

// Standalone single-pass liquid realtime PBR (world-space ripples, Beer-Lambert
// scattering, Fresnel reflections) when no post-process G-buffer liquid pass runs.
fn shadeDoomLiquidPbr(
  albedoSrgb : vec3f,
  worldPos : vec3f,
  viewDepth : f32,
  row : i32,
  palRow : u32,
  pbr : PbrUniforms,
) -> vec3f {
  if (row == 32) {
    let luma = dot(albedoSrgb, vec3f(0.299, 0.587, 0.114));
    return applyDoomPaletteTint(vec3f(1.0 - luma), palRow);
  }
  let viewDir = normalize(worldPos - pbr.camPos.xyz);
  let t = pbr.params.y;
  let fp = max(viewDepth * 0.0014, 0.05);
  let e = max(2.0, fp * 1.6);
  let h = pbrLiquidSkin(worldPos.xz, t);
  let gx = (h - pbrLiquidSkin(worldPos.xz + vec2f(e, 0.0), t)) / e;
  let gz = (h - pbrLiquidSkin(worldPos.xz + vec2f(0.0, e), t)) / e;
  let RELIEF = 11.0;
  let N = normalize(vec3f(gx * RELIEF, 1.0, gz * RELIEF));

  let eL = max(6.0, fp * 3.0);
  let s = pbrLiquidSwell(worldPos.xz, t);
  let sgx = (s - pbrLiquidSwell(worldPos.xz + vec2f(eL, 0.0), t)) / eL;
  let sgz = (s - pbrLiquidSwell(worldPos.xz + vec2f(0.0, eL), t)) / eL;
  let Nlo = normalize(vec3f(sgx * RELIEF, 1.0, sgz * RELIEF));

  let R = refract(viewDir, Nlo, 1.0 / 1.33);
  let murk = pbrLiquidNz(worldPos.xz + R.xz * 12.0, 120.0, vec2f(1.1, -0.9), t);
  let body = pbrLiquidNz(worldPos.xz + R.xz * 30.0, 300.0, vec2f(-0.5, 0.4), t);
  let thick = 0.30 + 1.70 * (body * 0.62 + murk * 0.38);

  let isGreen = albedoSrgb.g > albedoSrgb.r * 1.15 && albedoSrgb.g > albedoSrgb.b * 1.15;
  let tint = albedoSrgb / max(max(albedoSrgb.r, max(albedoSrgb.g, albedoSrgb.b)), 0.08);
  let absorb = select(vec3f(4.2) - tint * 3.1, vec3f(3.4, 0.95, 4.2), isGreen);
  let deepCol = select(tint * 0.06, vec3f(0.020, 0.055, 0.016), isGreen);
  let scatter = select(tint * 0.95, vec3f(0.42, 0.95, 0.24), isGreen);
  let trans = exp(-absorb * thick * 1.5);

  let sun = normalize(vec3f(0.458, 0.814, 0.356));
  let wrap = clamp(dot(N, sun) * 0.5 + 0.5, 0.0, 1.0);
  let fwd = pow(clamp(dot(viewDir, -sun) * 0.5 + 0.5, 0.0, 1.0), 4.0);
  let sectorShade = mix(0.45, 1.0, clamp(1.0 - f32(row) / 32.0, 0.02, 1.0));
  var col = (deepCol + trans * (wrap * 0.60 + fwd * 0.80) * scatter) * sectorShade;
  let murkCol = select(tint * 0.14, vec3f(0.06, 0.15, 0.035), isGreen);
  col += murkCol * murk * max(trans.g, max(trans.r, trans.b));

  let H = normalize(sun - viewDir);
  let spec = pow(max(dot(N, H), 0.0), 45.0);
  let fres = pow(1.0 - max(dot(N, -viewDir), 0.0), 5.0);
  let envSrgb = pbrToSrgb(evalPbrEnv(reflect(viewDir, N), 0.08));
  col = mix(col, envSrgb, clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3f(0.75, 0.95, 0.70) * spec * sectorShade;
  return applyDoomPaletteTint(clamp(col, vec3f(0.0), vec3f(1.0)), palRow);
}
`,K0=`
const PBR_FLAG_EMISSIVE : u32 = ${Fa}u;
const PBR_FLAG_HUD_SHADE : u32 = ${ls}u;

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
  let albedoLin = pow(max(albedoSrgb, vec3f(0.0)), vec3f(2.2));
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
  let rK = (roughness + 1.0);
  let k = (rK * rK) / 8.0;
  let G = (NdotV / max(NdotV * (1.0 - k) + k, 0.0001)) * (NdotL / max(NdotL * (1.0 - k) + k, 0.0001));
  let mF = clamp(1.0 - max(dot(H, V), 0.0), 0.0, 1.0);
  let F = F0 + (vec3f(1.0) - F0) * (mF * mF * mF * mF * mF);
  let spec = (NDF * G * F) / max(4.0 * NdotV * max(NdotL, 0.05), 0.002);
  let kD = (vec3f(1.0) - F) * (1.0 - metallic);

  let sectorBase = select(0.76, clamp(playerLight, 0.24, 1.0), isWeapon);
  let sectorLin = pow(sectorBase, 1.8);
  let flashBoost = clamp(extraLight, 0.0, 2.0) * select(0.28, 0.72, isWeapon);

  let R = reflect(-V, N);
  let envBand = pow(max(dot(R, keyDir), 0.0), mix(14.0, 2.0, roughness));
  let envCol = mix(vec3f(0.26, 0.25, 0.24), vec3f(0.75, 0.78, 0.85), R.y * 0.5 + 0.5) + vec3f(0.85, 0.80, 0.72) * (envBand * 0.55);
  let mIbl = clamp(1.0 - NdotV, 0.0, 1.0);
  let F_ibl = F0 + (max(vec3f(1.0 - roughness), F0) - F0) * (mIbl * mIbl * mIbl * mIbl * mIbl);

  let ambient = ((vec3f(1.0) - F_ibl) * (1.0 - metallic) * albedoLin * 0.62 + F_ibl * envCol * mix(0.25, 1.05, metallic) * (1.0 - 0.5 * roughness)) * sectorLin * ao;
  let keyTerm = (kD * albedoLin / 3.14159265 + spec) * vec3f(1.05, 1.02, 0.98) * (sectorLin + flashBoost * 0.45) * NdotL * ao;
  let flashDir = normalize(vec3f(0.0, 0.35, 0.93));
  let flashTerm = (kD * albedoLin * 0.32 + F0 * 0.35) * vec3f(1.0, 0.68, 0.28) * flashBoost * max(dot(N, flashDir), 0.0);
  let emiLin = pow(max(emiSample, vec3f(0.0)), vec3f(2.2)) * 1.25;

  let hdr = ambient + keyTerm + flashTerm + emiLin;
  let mapped = hdr / (vec3f(1.0) + hdr * 0.16);
  let srgb = clamp(pow(max(mapped, vec3f(0.0)), vec3f(1.0 / 2.2)), vec3f(0.0), vec3f(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}
`,uh=`
const float PBR_PI = 3.14159265;
const int MAX_PBR_LIGHTS = ${Rt};
const int PBR_FLAG_EMISSIVE = ${Fa};
const int PBR_FLAG_LIQUID = ${cs};

uniform vec3 u_pbrCamPos;
uniform vec4 u_pbrParams;
uniform vec4 u_pbrLightPosRad[${Rt}];
uniform vec4 u_pbrLightColInt[${Rt}];

vec3 pbrToLinear(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(2.2));
}

vec3 pbrToSrgb(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
}

float pbrDistributionGGX(float NdotH, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(PBR_PI * denom * denom, 0.0001);
}

float pbrGeometrySchlickGGX(float NdotV, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) / 8.0;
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

vec3 perturbNormalSprite(vec3 camRight, vec3 V, int mirror, vec3 nSample) {
  float rLen = max(length(camRight), 1e-5);
  vec3 rightDir = camRight / rLen;
  vec3 N = normalize(cross(rightDir, vec3(0.0, 1.0, 0.0)));
  if (dot(N, V) < 0.0) N = -N;
  vec3 T = (mirror != 0) ? -rightDir : rightDir;
  vec3 B = vec3(0.0, -1.0, 0.0);
  vec3 nMap = nSample * 2.0 - vec3(1.0);
  return normalize(T * nMap.x + B * nMap.y + N * max(nMap.z, 0.05));
}

vec3 evalPbrEnv(vec3 dir, float roughness) {
  float y = dir.y;
  vec3 upCol = vec3(0.62, 0.66, 0.74);
  vec3 horCol = vec3(0.32, 0.28, 0.24);
  vec3 dnCol = vec3(0.08, 0.07, 0.06);
  vec3 sky = mix(horCol, upCol, smoothstep(0.0, 0.75, y));
  sky = mix(sky, dnCol, smoothstep(0.0, 0.65, -y));
  float band1 = pow(max(dot(dir, normalize(vec3(0.55, 0.78, 0.32))), 0.0), mix(20.0, 2.5, roughness));
  float band2 = pow(max(dot(dir, normalize(vec3(-0.62, 0.64, -0.45))), 0.0), mix(16.0, 2.5, roughness));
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
  float G = pbrGeometrySmith(NdotV, NdotL, roughness);
  vec3 F = pbrFresnelSchlick(HdotV, F0);

  vec3 spec = (NDF * G * F) / max(4.0 * NdotV * NdotL, 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  return (kD * albedoLin / PBR_PI + spec) * radiance * NdotL;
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

  float doomShade = isFullbright ? 1.0 : clamp(1.0 - float(row) / 32.0, 0.02, 1.0);
  float sectorLin = pow(doomShade, 2.15);

  vec3 F_ibl = pbrFresnelSchlickRoughness(NdotV, F0, roughness);
  vec3 kD_ibl = (vec3(1.0) - F_ibl) * (1.0 - metallic);
  vec3 hemi = mix(vec3(0.54, 0.50, 0.48), vec3(1.05, 1.02, 0.98), N.y * 0.5 + 0.5);
  vec3 R = reflect(-V, N);
  vec3 envSample = evalPbrEnv(R, roughness);
  float envStrength = mix(0.28, 1.15, metallic) * (1.0 - 0.58 * roughness);
  vec3 ambient = (kD_ibl * albedoLin * hemi * 0.52 + F_ibl * envSample * envStrength) * sectorLin * ao;

  vec3 keyDir = normalize(vec3(0.36, 0.84, 0.40));
  vec3 keyRad = vec3(1.08, 1.04, 0.98) * sectorLin * ao;
  vec3 Lo = evalCookTorranceLight(N, V, keyDir, keyRad, albedoLin, metallic, roughness, F0);

  vec3 bounceDir = normalize(vec3(-0.42, -0.58, -0.68));
  float bounceNdotL = max(dot(N, bounceDir), 0.0);
  Lo += (1.0 - metallic) * (albedoLin / PBR_PI) * vec3(0.28, 0.30, 0.34) * sectorLin * ao * bounceNdotL;

  int lightCount = min(int(u_pbrParams.x + 0.5), MAX_PBR_LIGHTS);
  for (int i = 0; i < MAX_PBR_LIGHTS; i++) {
    if (i >= lightCount) break;
    vec4 lp = u_pbrLightPosRad[i];
    vec4 lc = u_pbrLightColInt[i];
    vec3 delta = lp.xyz - worldPos;
    float dist2 = dot(delta, delta);
    float rad = max(lp.w, 1.0);
    if (dist2 < rad * rad) {
      float dist = max(sqrt(dist2), 32.0);
      vec3 L = delta / max(sqrt(dist2), 1.0);
      float win = clamp(1.0 - (dist / rad) * (dist / rad), 0.0, 1.0);
      float atten = (win * win) / (1.0 + dist * dist * 0.00020);
      vec3 radiance = lc.rgb * (lc.w * atten);
      Lo += evalCookTorranceLight(N, V, L, radiance, albedoLin, metallic, roughness, F0);
    }
  }

  vec3 emiLin = pbrToLinear(emissiveSrgb) * (isFullbright ? 1.55 : 1.15);
  vec3 hdr = ambient + Lo + emiLin;
  vec3 mapped = hdr / (vec3(1.0) + hdr * 0.18);
  vec3 srgb = clamp(pbrToSrgb(mapped), vec3(0.0), vec3(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}

float pbrLiquidHash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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

float pbrLiquidNz(vec2 world, float scale, vec2 vel, float t) {
  return pbrLiquidValueNoise((world + vel * t) / max(scale, 1.0));
}

float pbrLiquidSwell(vec2 p, float t) {
  return pbrLiquidNz(p, 70.0, vec2(3.0, 1.7), t);
}

float pbrLiquidSkin(vec2 p, float t) {
  return pbrLiquidSwell(p, t) * 0.55
       + pbrLiquidNz(p, 24.0, vec2(-2.2, 2.8), t) * 0.30
       + pbrLiquidNz(p,  8.0, vec2( 1.4, -1.9), t) * 0.15;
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
  float h = pbrLiquidSkin(worldPos.xz, t);
  float gx = (h - pbrLiquidSkin(worldPos.xz + vec2(e, 0.0), t)) / e;
  float gz = (h - pbrLiquidSkin(worldPos.xz + vec2(0.0, e), t)) / e;
  float RELIEF = 11.0;
  vec3 N = normalize(vec3(gx * RELIEF, 1.0, gz * RELIEF));

  float eL = max(6.0, fp * 3.0);
  float s = pbrLiquidSwell(worldPos.xz, t);
  float sgx = (s - pbrLiquidSwell(worldPos.xz + vec2(eL, 0.0), t)) / eL;
  float sgz = (s - pbrLiquidSwell(worldPos.xz + vec2(0.0, eL), t)) / eL;
  vec3 Nlo = normalize(vec3(sgx * RELIEF, 1.0, sgz * RELIEF));

  vec3 R = refract(viewDir, Nlo, 1.0 / 1.33);
  float murk = pbrLiquidNz(worldPos.xz + R.xz * 12.0, 120.0, vec2(1.1, -0.9), t);
  float body = pbrLiquidNz(worldPos.xz + R.xz * 30.0, 300.0, vec2(-0.5, 0.4), t);
  float thick = 0.30 + 1.70 * (body * 0.62 + murk * 0.38);

  bool isGreen = albedoSrgb.g > albedoSrgb.r * 1.15 && albedoSrgb.g > albedoSrgb.b * 1.15;
  vec3 tint = albedoSrgb / max(max(albedoSrgb.r, max(albedoSrgb.g, albedoSrgb.b)), 0.08);
  vec3 absorb = isGreen ? vec3(3.4, 0.95, 4.2) : (vec3(4.2) - tint * 3.1);
  vec3 deepCol = isGreen ? vec3(0.020, 0.055, 0.016) : (tint * 0.06);
  vec3 scatter = isGreen ? vec3(0.42, 0.95, 0.24) : (tint * 0.95);
  vec3 trans = exp(-absorb * thick * 1.5);

  vec3 sun = normalize(vec3(0.458, 0.814, 0.356));
  float wrap = clamp(dot(N, sun) * 0.5 + 0.5, 0.0, 1.0);
  float fwd = pow(clamp(dot(viewDir, -sun) * 0.5 + 0.5, 0.0, 1.0), 4.0);
  float sectorShade = mix(0.45, 1.0, clamp(1.0 - float(row) / 32.0, 0.02, 1.0));
  vec3 col = (deepCol + trans * (wrap * 0.60 + fwd * 0.80) * scatter) * sectorShade;
  vec3 murkCol = isGreen ? vec3(0.06, 0.15, 0.035) : (tint * 0.14);
  col += murkCol * murk * max(trans.g, max(trans.r, trans.b));

  vec3 H = normalize(sun - viewDir);
  float spec = pow(max(dot(N, H), 0.0), 45.0);
  float fres = pow(1.0 - max(dot(N, -viewDir), 0.0), 5.0);
  vec3 envSrgb = pbrToSrgb(evalPbrEnv(reflect(viewDir, N), 0.08));
  col = mix(col, envSrgb, clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3(0.75, 0.95, 0.70) * spec * sectorShade;
  return applyDoomPaletteTint(clamp(col, vec3(0.0), vec3(1.0)), palRow);
}
`,fh=`
const int PBR_FLAG_EMISSIVE = ${Fa};
const int PBR_FLAG_HUD_SHADE = ${ls};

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
  vec3 albedoLin = pow(max(albedoSrgb, vec3(0.0)), vec3(2.2));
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
  float rK = (roughness + 1.0);
  float k = (rK * rK) / 8.0;
  float G = (NdotV / max(NdotV * (1.0 - k) + k, 0.0001)) * (NdotL / max(NdotL * (1.0 - k) + k, 0.0001));
  float mF = clamp(1.0 - max(dot(H, V), 0.0), 0.0, 1.0);
  vec3 F = F0 + (vec3(1.0) - F0) * (mF * mF * mF * mF * mF);
  vec3 spec = (NDF * G * F) / max(4.0 * NdotV * max(NdotL, 0.05), 0.002);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);

  float sectorBase = isWeapon ? clamp(playerLight, 0.24, 1.0) : 0.76;
  float sectorLin = pow(sectorBase, 1.8);
  float flashBoost = clamp(extraLight, 0.0, 2.0) * (isWeapon ? 0.72 : 0.28);

  vec3 R = reflect(-V, N);
  float envBand = pow(max(dot(R, keyDir), 0.0), mix(14.0, 2.0, roughness));
  vec3 envCol = mix(vec3(0.26, 0.25, 0.24), vec3(0.75, 0.78, 0.85), R.y * 0.5 + 0.5) + vec3(0.85, 0.80, 0.72) * (envBand * 0.55);
  float mIbl = clamp(1.0 - NdotV, 0.0, 1.0);
  vec3 F_ibl = F0 + (max(vec3(1.0 - roughness), F0) - F0) * (mIbl * mIbl * mIbl * mIbl * mIbl);

  vec3 ambient = ((vec3(1.0) - F_ibl) * (1.0 - metallic) * albedoLin * 0.62 + F_ibl * envCol * mix(0.25, 1.05, metallic) * (1.0 - 0.5 * roughness)) * sectorLin * ao;
  vec3 keyTerm = (kD * albedoLin / 3.14159265 + spec) * vec3(1.05, 1.02, 0.98) * (sectorLin + flashBoost * 0.45) * NdotL * ao;
  vec3 flashDir = normalize(vec3(0.0, 0.35, 0.93));
  vec3 flashTerm = (kD * albedoLin * 0.32 + F0 * 0.35) * vec3(1.0, 0.68, 0.28) * flashBoost * max(dot(N, flashDir), 0.0);
  vec3 emiLin = pow(max(emiSample, vec3(0.0)), vec3(2.2)) * 1.25;

  vec3 hdr = ambient + keyTerm + flashTerm + emiLin;
  vec3 mapped = hdr / (vec3(1.0) + hdr * 0.16);
  vec3 srgb = clamp(pow(max(mapped, vec3(0.0)), vec3(1.0 / 2.2)), vec3(0.0), vec3(1.0));
  return applyDoomPaletteTint(srgb, palRow);
}
`;var Y0=new Set(["TLITE6_1","TLITE6_4","TLITE6_5","TLITE6_6","CEIL3_5","FLAT2","FLAT22","CEIL1_2","CEIL1_3"]),X0=new Set(["NUKAGE1","NUKAGE2","NUKAGE3"]);function q0(e,t){let n=new Map;for(let a=0;a<t.length;a++){let o=t[a];if(!o||o.length<3)continue;let i=Lo(e,a),s=e.sectors[i];if(!s)continue;let l=Y0.has(s.ceilingPic),c=X0.has(s.floorPic);if(!l&&!c)continue;let f=n.get(i);f||(f={sumX:0,sumZ:0,count:0,minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0},n.set(i,f));for(let m of o){let h=-m.y;f.sumX+=m.x,f.sumZ+=h,f.count++,m.x<f.minX&&(f.minX=m.x),m.x>f.maxX&&(f.maxX=m.x),h<f.minZ&&(f.minZ=h),h>f.maxZ&&(f.maxZ=h)}}let r=[];for(let[a,o]of n){if(o.count===0)continue;let i=e.sectors[a],s=o.sumX/o.count,l=o.sumZ/o.count,c=Math.max(o.maxX-o.minX,o.maxZ-o.minZ,64);if(Y0.has(i.ceilingPic)){let f=i.ceilingPic==="TLITE6_5"||i.ceilingPic==="TLITE6_6";r.push({sectorIndex:a,x:s,y:Math.max(i.floorHeight+16,i.ceilingHeight-26),z:l,radius:Math.min(360,Math.max(210,c*1.45)),r:f?1:.96,g:f?.78:.94,b:f?.5:.88,intensity:1.45,kind:"ceiling"})}else X0.has(i.floorPic)&&r.push({sectorIndex:a,x:s,y:i.floorHeight+24,z:l,radius:Math.min(380,Math.max(200,c*.9)),r:.25,g:1,b:.18,intensity:1.35,kind:"nukage"})}return r}function o6(e,t,n){switch(e){case W.MT_TROOPSHOT:return{r:1,g:.48,b:.12,intensity:3.4,radius:220,yOffset:10};case W.MT_HEADSHOT:return{r:1,g:.3,b:.24,intensity:3.4,radius:220,yOffset:12};case W.MT_BRUISERSHOT:return{r:.38,g:1,b:.22,intensity:3.8,radius:240,yOffset:14};case W.MT_ROCKET:return{r:1,g:.55,b:.16,intensity:4.2,radius:260,yOffset:10};case W.MT_PLASMA:case W.MT_ARACHPLAZ:return{r:.28,g:.72,b:1,intensity:3.8,radius:220,yOffset:10};case W.MT_BFG:case W.MT_EXTRABFG:return{r:.25,g:1,b:.32,intensity:4.8,radius:300,yOffset:14};case W.MT_TFOG:case W.MT_IFOG:return{r:.35,g:1,b:.42,intensity:3.6,radius:220,yOffset:24};case W.MT_BARREL:return n||t==="BEXP"?{r:1,g:.52,b:.15,intensity:4.6,radius:280,yOffset:24}:{r:.32,g:.95,b:.22,intensity:.72,radius:115,yOffset:30};case W.MT_MISC4:case W.MT_MISC9:return{r:.22,g:.55,b:1,intensity:.9,radius:110,yOffset:14};case W.MT_MISC5:case W.MT_MISC8:return{r:1,g:.22,b:.18,intensity:.9,radius:110,yOffset:14};case W.MT_MISC6:case W.MT_MISC7:return{r:1,g:.85,b:.2,intensity:.9,radius:110,yOffset:14};case W.MT_MISC12:case W.MT_INV:return{r:.3,g:.7,b:1,intensity:1.25,radius:140,yOffset:24};case W.MT_MEGA:return{r:.95,g:.78,b:.35,intensity:1.25,radius:140,yOffset:24};default:break}return t==="COLU"||t==="TLMP"||t==="TLP2"?{r:.96,g:.95,b:.85,intensity:2.35,radius:240,yOffset:44}:t==="CAND"||t==="CBRA"?{r:1,g:.68,b:.28,intensity:2.1,radius:210,yOffset:38,flicker:!0}:t==="TRED"||t==="SMRT"||t==="FCAN"?{r:1,g:.42,b:.14,intensity:2.5,radius:240,yOffset:44,flicker:!0}:t==="TBLU"||t==="SMBT"?{r:.28,g:.62,b:1,intensity:2.5,radius:240,yOffset:44,flicker:!0}:t==="TGRN"||t==="SMGT"?{r:.28,g:1,b:.34,intensity:2.5,radius:240,yOffset:44,flicker:!0}:t==="PUFF"?{r:1,g:.75,b:.35,intensity:1.6,radius:110,yOffset:6}:n?{r:1,g:.62,b:.24,intensity:2.2,radius:175,yOffset:34}:null}function $0(e,t,n,r,a,o,i,s){let l=r[0],c=r[1],f=r[2],m=[];if(t.extraLight>0){let d=a[0],p=a[1],x=a[2],S=3.2+Math.min(2,t.extraLight)*1.4;m.push({x:l+d*22,y:c-4+p*22,z:f+x*22,radius:320,r:1,g:.68,b:.26,intensity:S,score:1e6})}for(let d=0;d<e.sectors.length;d++){let p=e.sectors[d].thingList;for(;p;){if(!p.player){let x=rt[p.state],S=x?An[x.sprite]:"",u=o6(p.type,S,!!x?.fullbright);if(u){let g=p.x/65536,y=p.z/65536+u.yOffset,v=-(p.y/65536),E=g-l,G=y-c,Z=v-f,C=E*E+G*G+Z*Z,P=u.radius+900;if(C<P*P){let M=u.flicker?.88+.14*Math.sin(o*14+g*.13+v*.09):1,F=u.intensity*M;m.push({x:g,y,z:v,radius:u.radius,r:u.r,g:u.g,b:u.b,intensity:F,score:F*u.radius/(1+C*1e-4)})}}}p=p.snext}}for(let d=0;d<n.length;d++){let p=n[d],x=e.sectors[p.sectorIndex],S=x?Math.max(.12,x.lightLevel/255):.7,u=p.x-l,g=p.y-c,y=p.z-f,v=u*u+g*g+y*y,E=p.radius+900;if(v<E*E){let G=p.intensity*S;m.push({x:p.x,y:p.y,z:p.z,radius:p.radius,r:p.r,g:p.g,b:p.b,intensity:G,score:G*p.radius*.55/(1+v*1e-4)})}}m.length>Rt&&m.sort((d,p)=>p.score-d.score);let h=Math.min(m.length,Rt);for(let d=0;d<h;d++){let p=m[d],x=d*4;i[x+0]=p.x,i[x+1]=p.y,i[x+2]=p.z,i[x+3]=p.radius,s[x+0]=p.r,s[x+1]=p.g,s[x+2]=p.b,s[x+3]=p.intensity}return h}var i6=/^(?:NUKAGE[1-3]|FWATER[1-4]|SWATER[1-4]|LAVA[1-4]|BLOOD[1-3]|SLIME(?:0[1-9]|1[0-2]))$/;function Io(e){return i6.test(e.toUpperCase())}var fs=(e,t,n=!1)=>e&7|(n?8:0)|(t&255)<<8,s6=new Set([1,26,27,28,31,32,33,34,117,118]),l6=new Set([2,3,4,16,29,42,50,61,63,75,76,86,90,103,105,106,107,108,109,110,111,112,113,114,115,116]),c6=new Set([10,21,62,87,88,89,120,121,122,123]),u6=new Set([5,6,8,18,19,20,22,23,25,30,36,37,38,44,45,55,56,58,59,60,64,65,69,70,71,72,73,74,77,82,83,84,91,92,93,94,95,96,98,101,102,119,128,129,130,140]),f6=new Set([39,97,125,126]),m6=new Set([11,51,52,124]),d6=new Set([4,5,7,11,16]),p6=9;function Q0(e){let t=new Uint8Array(e.sectors.length),n=new Uint8Array(e.lineDefs.length);for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].special;d6.has(o)&&(t[a]|=8),o===p6&&(t[a]|=16)}let r=new Map;for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].tag;if(o===0)continue;let i=r.get(o);i||r.set(o,i=[]),i.push(a)}for(let a=0;a<e.lineDefs.length;a++){let o=e.lineDefs[a],i=o.special;if(i===0)continue;if(f6.has(i)&&(n[a]|=32),m6.has(i)&&(n[a]|=64),s6.has(i)){n[a]|=1;let l=o.sideNum[1],c=l>=0?e.sideDefs[l]:void 0;c&&(t[c.sector]|=1);continue}let s=l6.has(i)?1:c6.has(i)?4:u6.has(i)?128:0;if(s)for(let l of r.get(o.tag)??[])t[l]|=s}return{sector:t,line:n}}function J0(e){let t=new Set(e),n=new Set;for(let r of t){if(!r.startsWith("SW1"))continue;let a="SW2"+r.slice(3);t.has(a)&&(n.add(r),n.add(a))}return n}var qt=e=>-e,ds=e=>e?36:32;function A6(e){let t=/^E(\d)M\d$/i.exec(e);if(t)return`SKY${t[1]}`;let n=/^MAP(\d{2})$/i.exec(e);if(n){let r=parseInt(n[1],10);return r<12?"SKY1":r<21?"SKY2":"SKY3"}return"SKY1"}function T6(e,t){let n=new Uint8Array(8192);for(let r=0;r<4096;r++)n[r*2+0]=t[r]??0,n[r*2+1]=255;return{name:e,width:64,height:64,data:n,masked:!1,leftOffset:0,topOffset:0,category:"flats"}}function w6(e){return e.startsWith("SW1")?"SW2"+e.slice(3):e.startsWith("SW2")?"SW1"+e.slice(3):null}var n1=new WeakMap;function M6(e,t,n,r){let a=[],o=new Map,i=new Map,s=(S,u)=>{let g=S.get(u.name);return g===void 0&&(g=a.length,a.push(u),S.set(u.name,g)),g},l=S=>{let u=o.get(S);return u!==void 0?u:S==="F_SKY1"||e.checkNumForName(S)<0?-1:s(o,T6(S,e.lump(S)))},c=S=>s(i,S);for(let S of t.sectors)l(S.floorPic),l(S.ceilingPic);for(let S of t.sideDefs)for(let u of[S.topTexture,S.bottomTexture,S.midTexture]){if(u==="-")continue;let g=n.get(u);if(!g)continue;c(g);let y=w6(u);if(y){let v=n.get(y);v&&c(v)}}let f=A6(t.name),m=n.get(f)??n.get("SKY1");if(!m)throw new Error(`no sky texture (${f})`);let h=c(m),d=[];for(let S of H0(e,[...n.keys()])){let u=S.istexture?i:o;if(!S.names.some(y=>u.has(y)))continue;let g=S.names.map(y=>{if(S.istexture){let v=n.get(y);return v?c(v):-1}return l(y)});g.every(y=>y>=0)&&d.push({layers:g,speed:S.speed})}let p=G0(t),x={textures:a,flatLayerOf:o,wallLayerOf:i,cells:p,skyLayer:h,anims:d,scratch:new Float32Array(1<<17),skyScratch:new Float32Array(16384),surfaces:r?Q0(t):null,switches:r?J0(n.keys()):new Set,staticLights:q0(t,p)};return n1.set(t,x),x}function ps(e,t,n,r=!1){let a=n1.get(t)??M6(e,t,n,r),{textures:o,flatLayerOf:i,wallLayerOf:s,cells:l,skyLayer:c,anims:f,surfaces:m,switches:h,staticLights:d}=a,p=ds(r)/4,x=a.scratch,S=0,u=(E,G,Z,C,P,M,F,L,ne)=>{if(S+p>x.length){let R=new Float32Array(x.length*2);R.set(x),x=a.scratch=R}x[S]=E,x[S+1]=G,x[S+2]=Z,x[S+3]=C,x[S+4]=P,x[S+5]=M,x[S+6]=F,x[S+7]=L,r&&(x[S+8]=ne),S+=p},g=a.skyScratch,y=0,v=(E,G,Z)=>{if(y+3>g.length){let C=new Float32Array(g.length*2);C.set(g),g=a.skyScratch=C}g[y]=E,g[y+1]=G,g[y+2]=Z,y+=3};for(let E=0;E<l.length;E++){let G=l[E];if(!G||G.length<3)continue;let Z=Lo(t,E),C=t.sectors[Z];if(!C)continue;let P=Z,M=m?m.sector[Z]:0;for(let[F,L,ne,R,B]of[[C.floorPic,C.floorHeight,!1,1,M],[C.ceilingPic,C.ceilingHeight,!0,2,M&-25]]){if(F==="F_SKY1"){for(let ue=1;ue<G.length-1;ue++){let de=ne?[G[ue+1],G[ue],G[0]]:[G[0],G[ue],G[ue+1]];for(let he of de)v(he.x,L,qt(he.y))}continue}let Q=i.get(F);if(Q===void 0)continue;let fe=fs(R,B,R===1&&Io(F));for(let ue=1;ue<G.length-1;ue++){let de=ne?[G[ue+1],G[ue],G[0]]:[G[0],G[ue],G[ue+1]];for(let he of de){let Ne=qt(he.y);u(he.x,L,Ne,he.x/64,Ne/64,P,Q,2,fe)}}}}for(let E of t.segs){let G=t.lineDefs[E.lineDef];if(!G)continue;let Z=t.sideDefs[G.sideNum[E.side]];if(!Z)continue;let C=t.sectors[Z.sector];if(!C)continue;let P=G.sideNum[E.side^1],M=P>=0?t.sideDefs[P]?.sector??-1:-1,F=M>=0?t.sectors[M]:void 0,L=t.vertexes[E.v1],ne=t.vertexes[E.v2];if(!L||!ne)continue;let R=Math.hypot(ne.x-L.x,ne.y-L.y);if(R===0)continue;let B=Z.sector,Q=W0(L.x,L.y,ne.x,ne.y),fe=Z.textureOffset+E.offset,ue=m?m.line[E.lineDef]|m.sector[Z.sector]&133|(F?m.sector[M]&133:0):0,de=(xe,be,D,V,Ae)=>{if(be<=D)return;let z=n.get(xe);if(!z)return;let X=s.get(z.name);if(X===void 0)return;let H=fs(Ae,ue|(h.has(xe)?2:0)),Y=fe/z.width,w=(fe+R)/z.width,U=(V-be)/z.height,J=(V-D)/z.height,ce=qt(L.y),ve=qt(ne.y);u(L.x,be,ce,Y,U,B,X,Q,H),u(ne.x,be,ve,w,U,B,X,Q,H),u(ne.x,D,ve,w,J,B,X,Q,H),u(L.x,be,ce,Y,U,B,X,Q,H),u(ne.x,D,ve,w,J,B,X,Q,H),u(L.x,D,ce,Y,J,B,X,Q,H)};if(!F){let xe=n.get(Z.midTexture);if(xe){let be=G.flags&16?C.floorHeight+xe.height:C.ceilingHeight;de(Z.midTexture,C.ceilingHeight,C.floorHeight,be+Z.rowOffset,6)}continue}let he=C.ceilingPic==="F_SKY1"&&F.ceilingPic==="F_SKY1";if(he&&C.ceilingHeight>F.ceilingHeight){let xe=qt(L.y),be=qt(ne.y),D=C.ceilingHeight,V=F.ceilingHeight;v(L.x,D,xe),v(ne.x,V,be),v(ne.x,D,be),v(L.x,D,xe),v(L.x,V,xe),v(ne.x,V,be)}else if(!he&&C.ceilingHeight>F.ceilingHeight&&Z.topTexture!=="-"){let xe=n.get(Z.topTexture);if(xe){let be=G.flags&8?C.ceilingHeight:F.ceilingHeight+xe.height;de(Z.topTexture,C.ceilingHeight,F.ceilingHeight,be+Z.rowOffset,3)}}let Ne=C.floorPic==="F_SKY1"&&F.floorPic==="F_SKY1";if(Ne&&C.floorHeight<F.floorHeight){let xe=qt(L.y),be=qt(ne.y),D=F.floorHeight,V=C.floorHeight;v(L.x,D,xe),v(ne.x,V,be),v(ne.x,D,be),v(L.x,D,xe),v(L.x,V,xe),v(ne.x,V,be)}else if(!Ne&&C.floorHeight<F.floorHeight&&Z.bottomTexture!=="-"&&n.get(Z.bottomTexture)){let be=he?F.ceilingHeight:C.ceilingHeight,D=G.flags&16?be:F.floorHeight;de(Z.bottomTexture,F.floorHeight,C.floorHeight,D+Z.rowOffset,5)}if(Z.midTexture!=="-"){let xe=n.get(Z.midTexture);if(xe){let be=Math.min(C.ceilingHeight,F.ceilingHeight),D=Math.max(C.floorHeight,F.floorHeight),V=(G.flags&16?D+xe.height:be)+Z.rowOffset;de(Z.midTexture,Math.min(be,V),Math.max(D,V-xe.height),V,4)}}}return{vertices:x.subarray(0,S),count:S/p,skyVertices:g.subarray(0,y),skyCount:y/3,textures:o,skyLayer:c,anims:f,staticLights:d}}function r1(e,t){let n=!1;for(let r=0;r<e.length;r++){let a=e[r],o=t[r],i=a.floorHeight/65536,s=a.ceilingHeight/65536;(o.floorHeight!==i||o.ceilingHeight!==s||o.floorPic!==a.floorPic||o.ceilingPic!==a.ceilingPic)&&(o.floorHeight=i,o.ceilingHeight=s,o.floorPic=a.floorPic,o.ceilingPic=a.ceilingPic,n=!0)}return n}function N6(){return{rotate:!1,lump:new Array(8).fill(-1),flip:new Array(8).fill(!1),height:new Array(8).fill(0),topOffset:new Array(8).fill(0)}}function Ua(e){let t=e.checkNumForName("S_START"),n=e.checkNumForName("S_END");if(t<0||n<0)throw new Error("WAD has no S_START/S_END");let r=new Map,a=new Map,o=(s,l,c,f,m,h,d)=>{if(l>=29||c>8)throw new Error(`bad sprite frame chars in ${e.lumps[f].name}`);let p=r.get(s);p||(p=new Map,r.set(s,p));let x=p.get(l);x||(x=N6(),p.set(l,x));let S=a.get(s);if(S||(S=new Set,a.set(s,S)),c===0){if(x.rotate)throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);S.add(l),x.rotate=!1;for(let g=0;g<8;g++)x.lump[g]=f,x.flip[g]=m,x.height[g]=h,x.topOffset[g]=d;return}if(S.has(l))throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);x.rotate=!0;let u=c-1;if(x.lump[u]!==-1)throw new Error(`${s} frame ${String.fromCharCode(65+l)} rot ${c}: two lumps mapped`);x.lump[u]=f,x.flip[u]=m,x.height[u]=h,x.topOffset[u]=d};for(let s=t+1;s<n;s++){let l=e.lumps[s].name;if(l.length<6)continue;let c=e.lumpNum(s),f=new DataView(c.buffer,c.byteOffset,c.byteLength),m=c.byteLength>=8?f.getInt16(2,!0):0,h=c.byteLength>=8?f.getInt16(6,!0):0,d=l.slice(0,4);o(d,l.charCodeAt(4)-65,l.charCodeAt(5)-48,s,!1,m,h),l.length>=8&&o(d,l.charCodeAt(6)-65,l.charCodeAt(7)-48,s,!0,m,h)}let i=new Map;for(let[s,l]of r){let c=Math.max(...l.keys()),f=[];for(let m=0;m<=c;m++){let h=l.get(m);if(!h)throw new Error(`${s}: frame ${String.fromCharCode(65+m)} missing`);if(h.rotate){for(let d=0;d<8;d++)if(h.lump[d]===-1)throw new Error(`${s}: frame ${String.fromCharCode(65+m)} missing rotation ${d+1}`)}f.push(h)}i.set(s,{name:s,frames:f})}return i}function k6(e,t){let n=Math.PI*2,r=t-e+n/8*4.5;return r=(r%n+n)%n,Math.floor(r/n*8)&7}var lr=[1,-1,1,-1,1,1,-1,1,1,-1,1,1,1,-1,1,1,1,-1,-1,-1,-1,1,-1,-1,1,1,1,1,-1,1,-1,1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,1,1,-1,1,-1,-1],R6=26/32,a1=lr.map((e,t)=>{let n=0;for(;lr[(t-n+lr.length)%lr.length]===-1;)n++;return 1-n}),o1=lr.map((e,t)=>{let n=0;for(;lr[(t-n+lr.length)%lr.length]===-1;)n++;return Number(Math.pow(R6,1+n).toFixed(4))}),I6=I.MF_NOGRAVITY|I.MF_MISSILE|I.MF_SPAWNCEILING;function hs(e){return!(e.player||e.removed||e.state===0||e.flags&I.MF_NOSECTOR)}function O6(e,t,n){if(e.flags&I6||e.type===W.MT_BLOOD||e.z>e.floorZ)return 0;let r=Math.max(0,t-n);if(r===0)return 0;let a=e.z/65536,o=e.ceilingZ/65536,i=Math.max(0,o-(a+n));return Math.min(r,i)}function i1(e,t,n,r,a,o,i,s,l){let c=0,f=[];for(let h of e){let d=h.thingList;for(;d;){if(!hs(d)){d=d.snext;continue}let p=rt[d.state],S=t.get(An[p.sprite])?.frames[p.frame];if(!S){d=d.snext;continue}let u=S.rotate?k6(d.angle/4294967296*Math.PI*2,Math.atan2(d.y-o,d.x-a)):0,g=S.lump[u],y=g>=0?r(n.lumps[g].name):void 0;if(y===void 0){g>=0&&l&&l(g,n.lumps[g].name),d=d.snext;continue}let v=d.x/65536,E=d.z/65536+O6(d,S.height[u],S.topOffset[u]),G=qt(d.y/65536),Z=d.flags&I.MF_COUNTKILL?2:d.flags&I.MF_SPECIAL?3:4,C=(d.flags&I.MF_SHADOW)!==0,P=(S.flip[u]?1:0)|(C?2:0)|Z<<2|u<<5|d.type<<8,M=p.fullbright?-1:Math.max(0,Math.min(15,(d.sector?.lightLevel??255)>>4));if(C){let F=(d.x-a)/65536,L=(d.y-o)/65536;f.push({x:v,y:E,z:G,layer:y,flags:P,light:M,distSq:F*F+L*L})}else if(c<s){let F=c*6;i[F+0]=v,i[F+1]=E,i[F+2]=G,i[F+3]=y,i[F+4]=P,i[F+5]=M,c++}d=d.snext}}let m=0;if(f.length>0&&c<s){f.sort((d,p)=>p.distSq-d.distSq);let h=Math.min(f.length,s-c);for(let d=0;d<h;d++){let p=f[d],x=(c+d)*6;i[x+0]=p.x,i[x+1]=p.y,i[x+2]=p.z,i[x+3]=p.layer,i[x+4]=p.flags,i[x+5]=p.light}m=h}return{opaqueCount:c,fuzzCount:m}}function gs(e,t,n,r){let a=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,r*a,-1,0,0,r*n*a,0])}function xs(e,t,n,r){let a=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,(r+n)*a,-1,0,0,2*r*n*a,0])}function bs(e,t,n){let r=l1(D6(e,t)),a=l1(s1(n,r)),o=s1(r,a);return new Float32Array([a[0],o[0],r[0],0,a[1],o[1],r[1],0,a[2],o[2],r[2],0,-Ss(a,e),-Ss(o,e),-Ss(r,e),1])}function vs(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++)for(let a=0;a<4;a++)n[r*4+a]=e[a]*t[r*4]+e[4+a]*t[r*4+1]+e[8+a]*t[r*4+2]+e[12+a]*t[r*4+3];return n}var D6=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Ss=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],s1=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function l1(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var Bn=320,wn=200,Yr=168,F6=100,U6=1.2,Ga=4/3;function c1(e){let t=e.damageCount,n=e.powers[1]|0;if(n>0){let a=12-(n>>6);a>t&&(t=a)}if(t>0){let a=t+7>>3;return a>=8&&(a=7),a+1}if(e.bonusCount>0){let a=e.bonusCount+7>>3;return a>=4&&(a=3),a+9}let r=e.powers[3]|0;return r>128||r>0&&(r&8)!==0?13:0}function u1(e,t,n){let r=Math.max(1,e),a=Math.max(1,t),o=r/a,i=n?Yr:wn,s=i/wn,l,c,f;o>=Ga?(c=a,l=a*Ga,f=0):(l=r,c=r/Ga,f=(a-c)*.5);let m=0,h=Math.max(0,Math.min(a-1,Math.round(f))),d=r,p=Math.max(1,Math.min(a-h,Math.round(c*s))),x=d/p,S=i*.5/(Bn*.5),u=S*x*U6;return{vpX:m,vpY:h,vpW:d,vpH:p,vpAspect:x,tanHalfX:u,tanHalfY:S,hudScaleX:l/r,hudScaleY:c/a,viewOffsetY:h/a,viewScaleY:p/a}}function f1(e,t,n,r=wn-Yr){if(!t||n<=0||r<=0||e>=1-1e-6)return[];let a=Bn*.5*(1/Math.max(1e-4,e)-1),o=Math.ceil((a+.001)/n),i=[];for(let s=0;s<o;s++)i.push({side:"left",x:-(s+1)*n,y:Yr,w:n,h:r});for(let s=0;s<o;s++)i.push({side:"right",x:Bn+s*n,y:Yr,w:n,h:r});return i}function m1(e,t,n,r){let a=n?Yr/2-F6:0,o=n?Yr:wn,i=e.powers[2]|0,s=i>128||i>0&&(i&8)!==0,l;if(r>=0)l=r;else if(rt[t.state]?.fullbright)l=0;else{let c=e.mo?.sector?.lightLevel??255,m=(15-Math.max(0,Math.min(15,(c>>4)+e.extraLight)))*4;l=Math.max(0,Math.min(31,m-23))}return{x:t.sx/65536,y:t.sy/65536+a,clipBottom:o,cmapRow:l,fuzz:s}}function d1(e,t,n,r,a){if(n<=0||r<=0)return null;if(a===void 0||t+r<=a)return{x:e,y:t,w:n,h:r,vMax:1};if(t>=a)return null;let o=a-t;return{x:e,y:t,w:n,h:o,vMax:o/r}}var Hn=null;function p1(e){Hn=e}function N(e,t){Hn?.startSound(e,t)}function h1(e){Hn?.stopSound?.(e)}function yr(e){Hn?.updateSounds?.(e)}function Ba(e){Hn?.start?.(e)}function S1(){Hn?.pauseSound?.()}function g1(){Hn?.resumeSound?.()}function Xr(e,t){Hn?.changeMusic(e,t)}function x1(){Hn?.stopMusic()}var Ha=35,G6=9,B6=[30,75,120,90,165,180,180,30,165],H6=[90,90,90,120,90,360,240,30,170],Z6=[90,45,90,150,90,90,165,30,135],W6=[B6,H6,Z6],V6=[30,90,120,120,90,150,120,120,270,90,210,150,150,150,210,150,420,150,210,150,240,150,180,150,150,300,330,420,300,180,120,30];function _1(e){let t=/^E(\d)M(\d)$/i.exec(e);if(t){let r=parseInt(t[1],10),a=parseInt(t[2],10);return W6[r-1]?.[a-1]??0}let n=/^MAP(\d\d)$/i.exec(e);if(n){let r=parseInt(n[1],10);return V6[r-1]??0}return 0}function y1(e,t){let n=/^E(\d)M(\d)$/i.exec(e);if(n){let a=parseInt(n[1],10),o=parseInt(n[2],10);return t?`E${a}M9`:o===9?`E${a}M${a===1?4:a===2?6:a===3?7:a===4?3:4}`:o===8?`E${a}M1`:`E${a}M${o+1}`}let r=/^MAP(\d\d)$/i.exec(e);if(r){let a=parseInt(r[1],10);if(t){if(a===15)return"MAP31";if(a===31)return"MAP32"}return a===31||a===32?"MAP16":`MAP${String(a+1).padStart(2,"0")}`}return e}function Ho(e,t){return Math.floor(100*e/Math.max(1,t))}var b1=2,Do=50,qr=50,Fo=16,Uo=168,z6=4,j6=[[185,164],[148,143],[69,122],[209,102],[116,89],[166,55],[71,56],[135,29],[71,24]],Go=[[224,104],[184,160],[112,136],[72,112],[88,96],[64,48],[192,40],[136,16],[80,16],[64,24]],v1=Ha/3|0,P1=3,Bo=e=>e<10?"0"+e:""+e;function A1(){let e=["WIMAP0","WIF","WIENTER","WIOSTK","WIOSTI","WISCRT2","WITIME","WIPAR","WIPCNT","WICOLON","WIMINUS","WISUCKS","WISPLAT","WIURH0","WIURH1"];for(let t=0;t<=9;t++)e.push("WINUM"+t);for(let t=0;t<G6;t++)e.push("WILV0"+t);for(let t=0;t<Go.length;t++)for(let n=0;n<P1;n++)e.push("WIA0"+Bo(t)+Bo(n));return e}function T1(){let e=Go.map(()=>({ctr:-1,nexttic:0})),t=0,n="stat",r=!1,a=0,o=0,i=!1,s=!1,l=0,c=0,f=0,m=0,h=0,d=1,p=Ha,x=-1,S=-1,u=-1,g=-1,y=-1,v=0,E=!0,G={done:!1,start:F,tick:B,advance:L,draw:Q};function Z(){for(let D=0;D<e.length;D++)e[D].ctr=-1,e[D].nexttic=t+1+D*7%v1}function C(){for(let D of e)t>=D.nexttic&&(++D.ctr>=P1&&(D.ctr=0),D.nexttic=t+v1)}function P(){n="stat",r=!1,d=1,x=S=u=g=y=-1,p=Ha,Z()}function M(){n="next",r=!1,v=z6*Ha,Z()}function F(D){a=D.last,o=D.next,i=D.episodeEnd??!1,s=D.didsecret??!1,l=D.kills,c=D.items,f=D.secret,m=D.time,h=D.par,t=0,G.done=!1,P()}function L(){r=!0}function ne(){C(),r&&d!==10&&(r=!1,x=l,S=c,u=f,g=m,y=h,N(null,"sfx_barexp"),d=10),d===2?(x+=2,t&3||N(null,"sfx_pistol"),x>=l&&(x=l,N(null,"sfx_barexp"),d++)):d===4?(S+=2,t&3||N(null,"sfx_pistol"),S>=c&&(S=c,N(null,"sfx_barexp"),d++)):d===6?(u+=2,t&3||N(null,"sfx_pistol"),u>=f&&(u=f,N(null,"sfx_barexp"),d++)):d===8?(t&3||N(null,"sfx_pistol"),g+=3,g>=m&&(g=m),y+=3,y>=h&&(y=h,g>=m&&(N(null,"sfx_barexp"),d++))):d===10?r&&(N(null,"sfx_sgcock"),i?(n="done",G.done=!0):M()):d&1&&(--p||(d++,p=Ha,d===2?x=0:d===4?S=0:d===6?u=0:d===8&&(g=0,y=0)))}function R(){C(),!--v||r?(n="done",G.done=!0):E=(v&31)<20}function B(){t++,n==="stat"?ne():n==="next"&&R()}function Q(D){let V=[{name:"WIMAP0",x:0,y:0}];for(let Ae=0;Ae<e.length;Ae++)e[Ae].ctr>=0&&V.push({name:"WIA0"+Bo(Ae)+Bo(e[Ae].ctr),x:Go[Ae][0],y:Go[Ae][1]});return n==="next"?be(V,D):Ne(V,D),V}function fe(D,V,Ae,z){let X=V.get(Ae),H=X?X.width:0,Y=X?X.height:0;return D.push({name:Ae,x:(320-H)/2|0,y:z}),Y}function ue(D,V,Ae,z,X,H){let Y=V.get("WINUM0")?.width??0;if(H<0)if(X===0)H=1;else{H=0;let U=X;for(;U;)U=U/10|0,H++}let w=X<0;for(w&&(X=-X);H-- >0;)Ae-=Y,D.push({name:"WINUM"+X%10,x:Ae,y:z}),X=X/10|0;return w&&(Ae-=8,D.push({name:"WIMINUS",x:Ae,y:z})),Ae}function de(D,V,Ae,z,X){X<0||(D.push({name:"WIPCNT",x:Ae,y:z}),ue(D,V,Ae,z,X,-1))}function he(D,V,Ae,z,X){if(X<0)return;let H=V.get("WICOLON")?.width??0;if(X<=3599){let Y=1;do{let w=(X/Y|0)%60;Ae=ue(D,V,Ae,z,w,2)-H,Y*=60,(Y===60||(X/Y|0)>0)&&D.push({name:"WICOLON",x:Ae,y:z})}while((X/Y|0)>0)}else{let Y=V.get("WISUCKS")?.width??0;D.push({name:"WISUCKS",x:Ae-Y,y:z})}}function Ne(D,V){let z=3*(V.get("WINUM0")?.height??0)/2|0,X=b1,H=fe(D,V,"WILV0"+a,X);X+=5*H/4|0,fe(D,V,"WIF",X);let Y=320-Do;D.push({name:"WIOSTK",x:Do,y:qr}),de(D,V,Y,qr,x),D.push({name:"WIOSTI",x:Do,y:qr+z}),de(D,V,Y,qr+z,S),D.push({name:"WISCRT2",x:Do,y:qr+2*z}),de(D,V,Y,qr+2*z,u),D.push({name:"WITIME",x:Fo,y:Uo}),he(D,V,160-Fo,Uo,g),D.push({name:"WIPAR",x:160+Fo,y:Uo}),he(D,V,320-Fo,Uo,y)}function xe(D,V,Ae,z){let[X,H]=j6[Ae];for(let Y of z){let w=V.get(Y);if(!w)continue;let U=X-w.leftOffset,J=H-w.topOffset;if(U>=0&&U+w.width<320&&J>=0&&J+w.height<200){D.push({name:Y,x:X,y:H});return}}}function be(D,V){let Ae=a===8?o-1:a;for(let H=0;H<=Ae;H++)xe(D,V,H,["WISPLAT"]);s&&xe(D,V,8,["WISPLAT"]),E&&xe(D,V,o,["WIURH0","WIURH1"]);let z=b1,X=fe(D,V,"WIENTER",z);z+=5*X/4|0,fe(D,V,"WILV0"+o,z)}return G}var _s=`Once you beat the big badasses and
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
sequel, Inferno!`,K6=`You've done it! The hideous cyber-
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
DOOM! -- Inferno.`,Y6=`The loathsome spiderdemon that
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
door with you ...`,X6=`the spider mastermind must have sent forth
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

next stop, hell on earth!`,q6=[_s,K6,Y6,X6],w1=["FLOOR4_8","SFLR6_1","MFLR8_4","MFLR8_3"];function M1(){return[...w1]}function E1(){return["HELP2","CREDIT","VICTORY2","ENDPIC"]}function L1(){let e=0,t=0,n=!1,r="FLOOR4_8",a="HELP2",o=_s,i=!1;function s(){let c=Math.floor((t-10)/3);return c<=0?0:c>o.length?o.length:c}function l(){e=1,t=0,i=!0}return{get stage(){return e},get count(){return t},get done(){return n},get flat(){return r},get splash(){return a},get text(){return o},get visibleChars(){return s()},start(c={}){let f=Math.max(1,Math.min(4,c.episode??1)),m=c.shareware??!0;e=0,t=0,n=!1,i=!1,o=q6[f-1]??_s,r=w1[f-1]??"FLOOR4_8",f===1?a=m?"HELP2":"CREDIT":f===2?a="VICTORY2":f===4?a="ENDPIC":a="CREDIT"},tick(){n||(t++,e===0&&t>o.length*3+250&&l())},advance(){n||(e===0?s()<o.length?t=10+o.length*3:l():n=!0)},consumeWipe(){return i?(i=!1,!0):!1},draw(c){if(e===1)return[{name:c.has(a)?a:c.has("CREDIT")?"CREDIT":"HELP2",x:0,y:0}];let f=[],m=c.has(r)?r:"FLOOR4_8";if(c.has(m))for(let x=0;x<200;x+=64)for(let S=0;S<320;S+=64)f.push({name:m,x:S,y:x});let h=10,d=10,p=s();for(let x=0;x<p;x++){let S=o[x];if(S===`
`){h=10,d+=11;continue}let u=S.toUpperCase().charCodeAt(0);if(u<33||u>95){h+=4;continue}let g=`STCFN${String(u).padStart(3,"0")}`,y=c.get(g);if(!y){h+=4;continue}h+y.width>320||(f.push({name:g,x:h,y:d}),h+=y.width)}return f}}}var C1="webgpu-doom:options:v1",cn=Object.freeze({sfxVol:8,musVol:8,screenSize:7,messagesOn:!0,detail:0,gamma:0}),Za=(e,t,n,r)=>{if(typeof e!="number"||!Number.isFinite(e))return r;let a=Math.round(e);return a<t?t:a>n?n:a};function Zo(e){if(!e||typeof e!="object")return{...cn};let t=e;return{sfxVol:Za(t.sfxVol,0,15,cn.sfxVol),musVol:Za(t.musVol,0,15,cn.musVol),screenSize:Za(t.screenSize,0,8,cn.screenSize),messagesOn:typeof t.messagesOn=="boolean"?t.messagesOn:cn.messagesOn,detail:Za(t.detail,0,1,cn.detail),gamma:Za(t.gamma,0,4,cn.gamma)}}function N1(){try{return typeof globalThis<"u"&&"localStorage"in globalThis?globalThis.localStorage:null}catch{return null}}function k1(e=N1()){if(!e)return{...cn};try{let t=e.getItem(C1);return t?Zo(JSON.parse(t)):{...cn}}catch{return{...cn}}}function R1(e,t=N1()){if(t)try{t.setItem(C1,JSON.stringify(Zo(e)))}catch{}}function I1(){return["BRDR_TL","BRDR_T","BRDR_TR","BRDR_L","BRDR_R","BRDR_BL","BRDR_B","BRDR_BR"]}function O1(){return["FLOOR7_2","GRNROCK"]}function D1(e){let n=Math.max(0,Math.min(8,Math.round(e)))+3;if(n>=11)return{screenblocks:11,x:0,y:0,w:320,h:200,bordered:!1,statusBar:!1};if(n===10)return{screenblocks:10,x:0,y:0,w:320,h:168,bordered:!1,statusBar:!0};let r=n*32,a=Math.floor(n*168/10)&-8,o=320-r>>1,i=168-a>>1;return{screenblocks:n,x:o,y:i,w:r,h:a,bordered:!0,statusBar:!0}}function F1(e,t,n=!1){if(!e.bordered)return[];let r=[],a=n&&t.has("GRNROCK")?"GRNROCK":t.has("FLOOR7_2")?"FLOOR7_2":"GRNROCK";if(t.has(a))for(let o=0;o<168;o+=64)for(let i=0;i<320;i+=64)r.push({name:a,x:i,y:o});for(let o=0;o<e.w;o+=8)r.push({name:"BRDR_T",x:e.x+o,y:e.y-8}),r.push({name:"BRDR_B",x:e.x+o,y:e.y+e.h});for(let o=0;o<e.h;o+=8)r.push({name:"BRDR_L",x:e.x-8,y:e.y+o}),r.push({name:"BRDR_R",x:e.x+e.w,y:e.y+o});return r.push({name:"BRDR_TL",x:e.x-8,y:e.y-8}),r.push({name:"BRDR_TR",x:e.x+e.w,y:e.y-8}),r.push({name:"BRDR_BL",x:e.x-8,y:e.y+e.h}),r.push({name:"BRDR_BR",x:e.x+e.w,y:e.y+e.h}),r}function U1(e,t=!0){switch((e%6+6)%6){case 0:return{kind:"page",name:"TITLEPIC",tics:170};case 1:return{kind:"demo",num:1};case 2:return{kind:"page",name:"CREDIT",tics:200};case 3:return{kind:"demo",num:2};case 4:return{kind:"page",name:t?"HELP2":"CREDIT",tics:200};default:return{kind:"demo",num:3}}}var $6=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","OSLeft","OSRight","CapsLock","NumLock","ScrollLock","ContextMenu"]);function Wo(e){return $6.has(e)}function G1(e){if(e.code==="F12"||e.metaKey)return!0;let t=e.key??"";return!!(e.ctrlKey&&t.length===1||e.altKey&&(e.code==="Tab"||e.code==="F4"||e.code==="ArrowLeft"||e.code==="ArrowRight"))}var B1=["#000000","#0000aa","#00aa00","#00aaaa","#aa0000","#aa00aa","#aa5500","#aaaaaa","#555555","#5555ff","#55ff55","#55ffff","#ff5555","#ff55ff","#ffff55","#ffffff"],Q6=" \u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0 ";function J6(e){let t=[];for(let n=0;n<25;n++){let r=[];for(let a=0;a<80;a++){let o=(n*80+a)*2,i=o<e.length?e[o]:32,s=o+1<e.length?e[o+1]:7;r.push({ch:Q6[i]??" ",fg:B1[s&15],bg:B1[s>>4&7],blink:(s&128)!==0})}t.push(r)}return t}function H1(e,t){document.getElementById("endoom-overlay")?.remove();let r=document.createElement("div");r.id="endoom-overlay",r.style.cssText="position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;cursor:pointer;user-select:none;";let a=document.createElement("pre");a.style.cssText='margin:0;padding:8px 10px;background:#000;font:bold min(1.5vw,16px)/1.0 "Courier New",Courier,monospace;letter-spacing:0;border:1px solid #333;box-shadow:0 0 24px rgba(0,0,0,0.9);';let o=J6(e);for(let f=0;f<o.length;f++){let m=document.createElement("div"),h=o[f],d=0;for(;d<h.length;){let{fg:p,bg:x}=h[d],S=h[d].ch,u=d+1;for(;u<h.length&&h[u].fg===p&&h[u].bg===x;)S+=h[u].ch,u++;let g=document.createElement("span");g.style.color=p,g.style.backgroundColor=x,g.textContent=S,m.appendChild(g),d=u}a.appendChild(m)}let i=document.createElement("div");i.style.cssText="margin-top:14px;color:#aaa;font:13px/1.4 monospace;letter-spacing:0.04em;",i.textContent="Press any key or click to return to DOOM",r.appendChild(a),r.appendChild(i),document.body.appendChild(r);let s=!1,l=()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove(),t())},c=f=>{f.code==="F12"||f.metaKey||f.ctrlKey&&f.key.length===1||f.code==="ShiftLeft"||f.code==="ShiftRight"||f.code==="ControlLeft"||f.code==="ControlRight"||f.code==="AltLeft"||f.code==="AltRight"||f.code==="MetaLeft"||f.code==="MetaRight"||(f.preventDefault(),f.stopImmediatePropagation(),l())};return r.addEventListener("mousedown",f=>{f.preventDefault(),f.stopPropagation(),l()}),addEventListener("keydown",c,!0),()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove())}}function Z1(e){if(e.length<16||e[0]!==77||e[1]!==85||e[2]!==83)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint16(4,!0),r=t.getUint16(6,!0),a=t.getUint16(12,!0),o=[];for(let i=0;i<a;i++)o.push(t.getUint16(16+i*2,!0));return{score:e.subarray(r,r+n),instruments:o}}var Qr=65536,Vo=200,$r=1200,ys=96/128,Ps=15/127,em=8,W1=.45,V1=.8,tm=new Set(["sfx_itemup","sfx_tink"]),nm={sfx_telept:32,sfx_pldeth:32,sfx_pdiehi:32,sfx_brsdth:32,sfx_cybdth:32,sfx_spidth:32,sfx_bspdth:32,sfx_vildth:32,sfx_kntdth:32,sfx_pedth:32,sfx_skedth:32,sfx_flame:32,sfx_flamst:32,sfx_barexp:60,sfx_tink:60,sfx_getpow:60,sfx_radio:60,sfx_pistol:64,sfx_shotgn:64,sfx_sgcock:64,sfx_dshtgn:64,sfx_dbopn:64,sfx_dbload:64,sfx_dbcls:64,sfx_chgun:64,sfx_plasma:64,sfx_bfg:64,sfx_rlaunc:64,sfx_punch:64,sfx_sawup:64,sfx_sawful:64,sfx_sawhit:64,sfx_rxplod:70,sfx_firsht:70,sfx_firxpl:70,sfx_sklatk:70,sfx_sgtatk:70,sfx_skepch:70,sfx_vilatk:70,sfx_claw:70,sfx_skeswg:70,sfx_hoof:70,sfx_metal:70,sfx_manatk:70,sfx_mandth:70,sfx_skeact:70,sfx_skesit:70,sfx_skeatk:70,sfx_sssit:70,sfx_ssdth:70,sfx_keenpn:70,sfx_keendt:70,sfx_bospit:70,sfx_boscub:70,sfx_bossit:70,sfx_bospn:70,sfx_bosdth:70,sfx_podth1:70,sfx_podth2:70,sfx_podth3:70,sfx_bgdth1:70,sfx_bgdth2:70,sfx_sgtdth:70,sfx_cacdth:70,sfx_skldth:70,sfx_swtchn:78,sfx_swtchx:78,sfx_slop:78,sfx_itemup:78,sfx_wpnup:78,sfx_noway:78,sfx_brssit:90,sfx_spisit:90,sfx_bspsit:90,sfx_kntsit:90,sfx_vilsit:90,sfx_mansit:90,sfx_pesit:90,sfx_cybsit:92,sfx_plpain:96,sfx_dmpain:96,sfx_popain:96,sfx_vipain:96,sfx_mnpain:96,sfx_pepain:96,sfx_oof:96,sfx_posit1:98,sfx_posit2:98,sfx_posit3:98,sfx_bgsit1:98,sfx_bgsit2:98,sfx_sgtsit:98,sfx_cacsit:98,sfx_pstart:100,sfx_pstop:100,sfx_doropn:100,sfx_dorcls:100,sfx_bdopn:100,sfx_bdcls:100,sfx_itmbk:100,sfx_bspwlk:100,sfx_vilact:100,sfx_sawidl:118,sfx_stnmov:119,sfx_posact:120,sfx_bgact:120,sfx_dmact:120,sfx_bspact:120};function rm(e){return typeof e=="string"&&e.length>4&&e!=="sfx_None"&&e.startsWith("sfx_")}function am(e){return e==="sfx_chgun"?"DSPISTOL":"DS"+e.slice(4).toUpperCase()}function om(e){return nm[e]??64}function im(e){return tm.has(e)}function sm(e){if(!e)return!1;let t=/^E\d+M(\d+)$/i.exec(e);if(t)return parseInt(t[1],10)===8;let n=/^MAP(\d+)$/i.exec(e);return n?parseInt(n[1],10)===8:!1}function K1(e){return e("D_INTROA")?"D_INTROA":e("D_INTRO")?"D_INTRO":"D_DM2TTL"}function Y1(e){return e("MAP01")&&e("D_DM2INT")?"D_DM2INT":"D_INTER"}function X1(e){return e("MAP01")&&e("D_READ_M")?"D_READ_M":"D_VICTOR"}function q1(e){return"D_"+e}function lm(e){if(e.byteLength<8)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(t.getUint16(0,!0)!==3)return null;let n=t.getUint16(2,!0),r=n>=3e3&&n<=192e3?n:11025,a=t.getUint32(4,!0),o=8,i=Math.min(8+a,e.byteLength);i-o>32&&(o+=16,i-=16);let s=i-o;if(s<=0)return null;let l=new Float32Array(s);for(let c=0;c<s;c++)l[c]=(e[o+c]-128)/128;return{sampleRate:r,samples:l}}function z1(e,t,n){if(!e||e.player)return{audible:!0,vol:1,pan:0};let r=e.x/Qr-t.x,a=e.y/Qr-t.y,o=Math.hypot(r,a),i;if(n)if(o<=Vo)i=1;else if(o>=$r)i=Ps;else{let c=($r-o)/($r-Vo);i=Ps+(1-Ps)*c}else{if(o>$r)return{audible:!1,vol:0,pan:0};i=o<=Vo?1:($r-o)/($r-Vo)}if(r===0&&a===0)return{audible:!0,vol:i,pan:0};let s=Math.atan2(a,r)-t.angle/4294967296*Math.PI*2,l=Math.max(-ys,Math.min(ys,-Math.sin(s)*ys));return{audible:!0,vol:i,pan:l}}var As=class{channels=[];seqCounter=0;lx=0;ly=0;lang=0;listenerObj=null;bossMap=!1;get activeCount(){return this.channels.length}getActiveChannels(){return this.channels}isBossMapActive(){return this.bossMap}setListener(t,n,r){this.listenerObj=null,this.lx=t/Qr,this.ly=n/Qr,this.lang=r}currentListener(){return this.listenerObj&&(this.lx=this.listenerObj.x/Qr,this.ly=this.listenerObj.y/Qr,this.lang=this.listenerObj.angle),{x:this.lx,y:this.ly,angle:this.lang}}start(t){this.stopAll(),this.bossMap=sm(t)}stopAll(){let t=this.channels;this.channels=[];for(let n of t)n.handle.stop()}stopSound(t){for(let n=this.channels.length-1;n>=0;n--)if(this.channels[n].origin===t){let[r]=this.channels.splice(n,1);r.handle.stop()}}effectivePriority(t,n){return om(t)+Math.round((1-Math.max(0,Math.min(1,n)))*64)}startSound(t,n,r,a){if(!rm(n))return!1;let o=z1(t,this.currentListener(),this.bossMap);if(!o.audible||!r(n))return!1;if(im(n)){for(let m=this.channels.length-1;m>=0;m--)if(this.channels[m].sfx===n){let[h]=this.channels.splice(m,1);h.handle.stop()}}t!==null&&this.stopSound(t);let i=this.effectivePriority(n,o.vol);if(this.channels.length>=em){let m=-1;for(let d=0;d<this.channels.length;d++){let p=this.channels[d];(m<0||p.effPriority>this.channels[m].effPriority||p.effPriority===this.channels[m].effPriority&&p.seq<this.channels[m].seq)&&(m=d)}if(m<0||this.channels[m].effPriority<i)return!1;let[h]=this.channels.splice(m,1);h.handle.stop()}let s=++this.seqCounter,l=null,c=()=>{if(!l)return;let m=this.channels.indexOf(l);m>=0&&this.channels.splice(m,1)},f=a(n,o.vol,o.pan,c);return f?(l={origin:t,sfx:n,vol:o.vol,pan:o.pan,effPriority:i,seq:s,handle:f},this.channels.push(l),!0):!1}updateSounds(t){t&&(this.listenerObj=t);let n=this.currentListener();for(let r=this.channels.length-1;r>=0;r--){let a=this.channels[r];if(!a.origin||a.origin.player)continue;let o=z1(a.origin,n,this.bossMap);if(!o.audible){this.channels.splice(r,1),a.handle.stop();continue}a.vol=o.vol,a.pan=o.pan,a.effPriority=this.effectivePriority(a.sfx,o.vol),a.handle.setGain(o.vol),a.handle.setPan(o.pan)}}},j1=e=>Math.max(0,Math.min(1,e));function $1(e){let t=new AudioContext,n=t.createGain();n.gain.value=W1,n.connect(t.destination);let r=new As,a=new Map,o=null,i="",s=!0,l=!1,c=null;if(e.checkNumForName("GENMIDI")>=0){let C=c=t.createGain();C.gain.value=V1,C.connect(t.destination);let P=e.lump("GENMIDI").slice(),M=import.meta.url.replace(/[^/]*$/,"music-worklet.js");t.audioWorklet.addModule(M).then(()=>{let F=new AudioWorkletNode(t,"music-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{genmidi:P}});F.connect(C),o=F.port,x()}).catch(F=>console.error("music worklet failed to load",F))}let f=!1,m=typeof document<"u"?document.hidden:!1,h="",d=!0,p=!1;function x(){if(!o||!f||!h||p||e.checkNumForName(h)<0)return;let C=Z1(e.lump(h));if(!C)return;let P=C.score.slice();o.postMessage({type:"play",score:P.buffer,loop:d},[P.buffer]),l&&o.postMessage({type:"pause"}),i=h,s=d,p=!0}function S(C,P){C===i&&P===s&&P&&p||(h=C,d=P,p=!1,f&&x())}function u(){h="",i="",p=!1,o?.postMessage({type:"stop"})}function g(){l=!0,o?.postMessage({type:"pause"})}function y(){l=!1,o?.postMessage({type:"resume"}),f&&!m&&t.state==="suspended"&&t.resume().then(()=>{m||x()}).catch(()=>{})}function v(){f=!0,!m&&t.state==="suspended"&&t.resume().then(()=>{m||x()}).catch(()=>{}),x()}typeof document<"u"&&document.addEventListener("visibilitychange",()=>{m=document.hidden,m?t.state==="running"&&t.suspend().catch(()=>{}):f&&t.state==="suspended"&&t.resume().then(()=>{m||x()}).catch(()=>{})});function E(C){let P=a.get(C);if(P!==void 0)return P;let M=null,F=am(C);if(e.checkNumForName(F)>=0){let L=lm(e.lump(F));L&&(M=t.createBuffer(1,L.samples.length,L.sampleRate),M.getChannelData(0).set(L.samples))}return a.set(C,M),M}function G(C,P){!f||m||r.startSound(C,P,M=>E(M)!==null,(M,F,L,ne)=>{let R=E(M);if(!R)return null;let B=t.createBufferSource();B.buffer=R;let Q=t.createGain();Q.gain.value=F;let fe=t.createStereoPanner();fe.pan.value=L,B.connect(Q).connect(fe).connect(n);let ue=!1,de=()=>{if(!ue){ue=!0;try{B.disconnect()}catch{}try{Q.disconnect()}catch{}try{fe.disconnect()}catch{}}};return B.onended=()=>{de(),ne()},B.start(),{setGain(he){ue||(Q.gain.value=he)},setPan(he){ue||(fe.pan.value=he)},stop(){if(!ue){B.onended=null;try{B.stop()}catch{}de()}}}})}return p1({startSound:G,stopSound:C=>r.stopSound(C),updateSounds:C=>r.updateSounds(C),start:C=>r.start(C),pauseSound:g,resumeSound:y,changeMusic:S,stopMusic:u}),{setListener(C,P,M){r.setListener(C,P,M)},updateSounds(C){r.updateSounds(C)},stopAllSfx(){r.stopAll()},pause:g,resume:y,unlock:v,changeMusic:S,stopMusic:u,setSfxVolume(C){n.gain.value=j1(C)*W1},setMusicVolume(C){c&&(c.gain.value=j1(C)*V1)},getActiveSfxCount(){return r.activeCount},getCurrentMusic(){return i||h}}}var Ye=new Int32Array([25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3541,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5748,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22433,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30426,30471,30515,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36555,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40300,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47860,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50065,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53911,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54308,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64601,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65534,65534,65534,65533,65533,65532,65532,65531,65531,65530,65530,65529,65528,65527,65527,65526,65525,65524,65523,65522,65521,65520,65519,65518,65516,65515,65514,65513,65511,65510,65508,65507,65505,65504,65502,65501,65499,65497,65496,65494,65492,65490,65488,65486,65484,65482,65480,65478,65476,65474,65472,65470,65467,65465,65463,65460,65458,65455,65453,65450,65448,65445,65442,65440,65437,65434,65431,65429,65426,65423,65420,65417,65414,65411,65408,65404,65401,65398,65395,65391,65388,65385,65381,65378,65374,65371,65367,65363,65360,65356,65352,65349,65345,65341,65337,65333,65329,65325,65321,65317,65313,65309,65305,65300,65296,65292,65287,65283,65279,65274,65270,65265,65260,65256,65251,65246,65242,65237,65232,65227,65222,65217,65212,65207,65202,65197,65192,65187,65182,65177,65171,65166,65161,65155,65150,65144,65139,65133,65128,65122,65117,65111,65105,65099,65094,65088,65082,65076,65070,65064,65058,65052,65046,65040,65033,65027,65021,65015,65008,65002,64995,64989,64982,64976,64969,64963,64956,64949,64943,64936,64929,64922,64915,64908,64902,64895,64887,64880,64873,64866,64859,64852,64844,64837,64830,64822,64815,64808,64800,64793,64785,64777,64770,64762,64754,64747,64739,64731,64723,64715,64707,64699,64691,64683,64675,64667,64659,64651,64642,64634,64626,64617,64609,64600,64592,64584,64575,64566,64558,64549,64540,64532,64523,64514,64505,64496,64487,64478,64469,64460,64451,64442,64433,64424,64414,64405,64396,64387,64377,64368,64358,64349,64339,64330,64320,64310,64301,64291,64281,64271,64261,64252,64242,64232,64222,64212,64202,64192,64181,64171,64161,64151,64140,64130,64120,64109,64099,64088,64078,64067,64057,64046,64035,64025,64014,64003,63992,63981,63971,63960,63949,63938,63927,63915,63904,63893,63882,63871,63859,63848,63837,63825,63814,63803,63791,63779,63768,63756,63745,63733,63721,63709,63698,63686,63674,63662,63650,63638,63626,63614,63602,63590,63578,63565,63553,63541,63528,63516,63504,63491,63479,63466,63454,63441,63429,63416,63403,63390,63378,63365,63352,63339,63326,63313,63300,63287,63274,63261,63248,63235,63221,63208,63195,63182,63168,63155,63141,63128,63114,63101,63087,63074,63060,63046,63032,63019,63005,62991,62977,62963,62949,62935,62921,62907,62893,62879,62865,62850,62836,62822,62808,62793,62779,62764,62750,62735,62721,62706,62692,62677,62662,62648,62633,62618,62603,62588,62573,62558,62543,62528,62513,62498,62483,62468,62453,62437,62422,62407,62391,62376,62360,62345,62329,62314,62298,62283,62267,62251,62236,62220,62204,62188,62172,62156,62141,62125,62108,62092,62076,62060,62044,62028,62012,61995,61979,61963,61946,61930,61913,61897,61880,61864,61847,61831,61814,61797,61780,61764,61747,61730,61713,61696,61679,61662,61645,61628,61611,61594,61577,61559,61542,61525,61507,61490,61473,61455,61438,61420,61403,61385,61367,61350,61332,61314,61297,61279,61261,61243,61225,61207,61189,61171,61153,61135,61117,61099,61081,61062,61044,61026,61007,60989,60971,60952,60934,60915,60897,60878,60859,60841,60822,60803,60785,60766,60747,60728,60709,60690,60671,60652,60633,60614,60595,60576,60556,60537,60518,60499,60479,60460,60441,60421,60402,60382,60363,60343,60323,60304,60284,60264,60244,60225,60205,60185,60165,60145,60125,60105,60085,60065,60045,60025,60004,59984,59964,59944,59923,59903,59883,59862,59842,59821,59801,59780,59759,59739,59718,59697,59677,59656,59635,59614,59593,59572,59551,59530,59509,59488,59467,59446,59425,59404,59382,59361,59340,59318,59297,59276,59254,59233,59211,59190,59168,59146,59125,59103,59081,59059,59038,59016,58994,58972,58950,58928,58906,58884,58862,58840,58818,58795,58773,58751,58729,58706,58684,58662,58639,58617,58594,58572,58549,58527,58504,58481,58459,58436,58413,58390,58367,58345,58322,58299,58276,58253,58230,58207,58183,58160,58137,58114,58091,58067,58044,58021,57997,57974,57950,57927,57903,57880,57856,57833,57809,57785,57762,57738,57714,57690,57666,57642,57618,57594,57570,57546,57522,57498,57474,57450,57426,57402,57377,57353,57329,57304,57280,57255,57231,57206,57182,57157,57133,57108,57083,57059,57034,57009,56984,56959,56935,56910,56885,56860,56835,56810,56785,56760,56734,56709,56684,56659,56633,56608,56583,56557,56532,56507,56481,56456,56430,56404,56379,56353,56328,56302,56276,56250,56225,56199,56173,56147,56121,56095,56069,56043,56017,55991,55965,55938,55912,55886,55860,55833,55807,55781,55754,55728,55701,55675,55648,55622,55595,55569,55542,55515,55489,55462,55435,55408,55381,55354,55327,55300,55274,55246,55219,55192,55165,55138,55111,55084,55056,55029,55002,54974,54947,54920,54892,54865,54837,54810,54782,54755,54727,54699,54672,54644,54616,54588,54560,54533,54505,54477,54449,54421,54393,54365,54337,54308,54280,54252,54224,54196,54167,54139,54111,54082,54054,54026,53997,53969,53940,53911,53883,53854,53826,53797,53768,53739,53711,53682,53653,53624,53595,53566,53537,53508,53479,53450,53421,53392,53363,53334,53304,53275,53246,53216,53187,53158,53128,53099,53069,53040,53010,52981,52951,52922,52892,52862,52832,52803,52773,52743,52713,52683,52653,52624,52594,52564,52534,52503,52473,52443,52413,52383,52353,52322,52292,52262,52231,52201,52171,52140,52110,52079,52049,52018,51988,51957,51926,51896,51865,51834,51803,51773,51742,51711,51680,51649,51618,51587,51556,51525,51494,51463,51432,51401,51369,51338,51307,51276,51244,51213,51182,51150,51119,51087,51056,51024,50993,50961,50929,50898,50866,50834,50803,50771,50739,50707,50675,50644,50612,50580,50548,50516,50484,50452,50420,50387,50355,50323,50291,50259,50226,50194,50162,50129,50097,50065,50032,5e4,49967,49935,49902,49869,49837,49804,49771,49739,49706,49673,49640,49608,49575,49542,49509,49476,49443,49410,49377,49344,49311,49278,49244,49211,49178,49145,49112,49078,49045,49012,48978,48945,48911,48878,48844,48811,48777,48744,48710,48676,48643,48609,48575,48542,48508,48474,48440,48406,48372,48338,48304,48271,48237,48202,48168,48134,48100,48066,48032,47998,47963,47929,47895,47860,47826,47792,47757,47723,47688,47654,47619,47585,47550,47516,47481,47446,47412,47377,47342,47308,47273,47238,47203,47168,47133,47098,47063,47028,46993,46958,46923,46888,46853,46818,46783,46747,46712,46677,46642,46606,46571,46536,46500,46465,46429,46394,46358,46323,46287,46252,46216,46180,46145,46109,46073,46037,46002,45966,45930,45894,45858,45822,45786,45750,45714,45678,45642,45606,45570,45534,45498,45462,45425,45389,45353,45316,45280,45244,45207,45171,45135,45098,45062,45025,44989,44952,44915,44879,44842,44806,44769,44732,44695,44659,44622,44585,44548,44511,44474,44437,44400,44363,44326,44289,44252,44215,44178,44141,44104,44067,44029,43992,43955,43918,43880,43843,43806,43768,43731,43693,43656,43618,43581,43543,43506,43468,43430,43393,43355,43317,43280,43242,43204,43166,43128,43091,43053,43015,42977,42939,42901,42863,42825,42787,42749,42711,42672,42634,42596,42558,42520,42481,42443,42405,42366,42328,42290,42251,42213,42174,42136,42097,42059,42020,41982,41943,41904,41866,41827,41788,41750,41711,41672,41633,41595,41556,41517,41478,41439,41400,41361,41322,41283,41244,41205,41166,41127,41088,41048,41009,40970,40931,40891,40852,40813,40773,40734,40695,40655,40616,40576,40537,40497,40458,40418,40379,40339,40300,40260,40220,40180,40141,40101,40061,40021,39982,39942,39902,39862,39822,39782,39742,39702,39662,39622,39582,39542,39502,39462,39422,39382,39341,39301,39261,39221,39180,39140,39100,39059,39019,38979,38938,38898,38857,38817,38776,38736,38695,38655,38614,38573,38533,38492,38451,38411,38370,38329,38288,38248,38207,38166,38125,38084,38043,38002,37961,37920,37879,37838,37797,37756,37715,37674,37633,37592,37551,37509,37468,37427,37386,37344,37303,37262,37220,37179,37137,37096,37055,37013,36972,36930,36889,36847,36805,36764,36722,36681,36639,36597,36556,36514,36472,36430,36388,36347,36305,36263,36221,36179,36137,36095,36053,36011,35969,35927,35885,35843,35801,35759,35717,35675,35633,35590,35548,35506,35464,35421,35379,35337,35294,35252,35210,35167,35125,35082,35040,34997,34955,34912,34870,34827,34785,34742,34699,34657,34614,34571,34529,34486,34443,34400,34358,34315,34272,34229,34186,34143,34100,34057,34015,33972,33929,33886,33843,33799,33756,33713,33670,33627,33584,33541,33498,33454,33411,33368,33325,33281,33238,33195,33151,33108,33065,33021,32978,32934,32891,32847,32804,32760,32717,32673,32630,32586,32542,32499,32455,32411,32368,32324,32280,32236,32193,32149,32105,32061,32017,31974,31930,31886,31842,31798,31754,31710,31666,31622,31578,31534,31490,31446,31402,31357,31313,31269,31225,31181,31136,31092,31048,31004,30959,30915,30871,30826,30782,30738,30693,30649,30604,30560,30515,30471,30426,30382,30337,30293,30248,30204,30159,30114,30070,30025,29980,29936,29891,29846,29801,29757,29712,29667,29622,29577,29533,29488,29443,29398,29353,29308,29263,29218,29173,29128,29083,29038,28993,28948,28903,28858,28812,28767,28722,28677,28632,28586,28541,28496,28451,28405,28360,28315,28269,28224,28179,28133,28088,28042,27997,27952,27906,27861,27815,27770,27724,27678,27633,27587,27542,27496,27450,27405,27359,27313,27268,27222,27176,27131,27085,27039,26993,26947,26902,26856,26810,26764,26718,26672,26626,26580,26534,26488,26442,26396,26350,26304,26258,26212,26166,26120,26074,26028,25982,25936,25889,25843,25797,25751,25705,25658,25612,25566,25520,25473,25427,25381,25334,25288,25241,25195,25149,25102,25056,25009,24963,24916,24870,24823,24777,24730,24684,24637,24591,24544,24497,24451,24404,24357,24311,24264,24217,24171,24124,24077,24030,23984,23937,23890,23843,23796,23750,23703,23656,23609,23562,23515,23468,23421,23374,23327,23280,23233,23186,23139,23092,23045,22998,22951,22904,22857,22810,22763,22716,22668,22621,22574,22527,22480,22433,22385,22338,22291,22243,22196,22149,22102,22054,22007,21960,21912,21865,21817,21770,21723,21675,21628,21580,21533,21485,21438,21390,21343,21295,21248,21200,21153,21105,21057,21010,20962,20915,20867,20819,20772,20724,20676,20629,20581,20533,20485,20438,20390,20342,20294,20246,20199,20151,20103,20055,20007,19959,19912,19864,19816,19768,19720,19672,19624,19576,19528,19480,19432,19384,19336,19288,19240,19192,19144,19096,19048,19e3,18951,18903,18855,18807,18759,18711,18663,18614,18566,18518,18470,18421,18373,18325,18277,18228,18180,18132,18084,18035,17987,17939,17890,17842,17793,17745,17697,17648,17600,17551,17503,17455,17406,17358,17309,17261,17212,17164,17115,17067,17018,16970,16921,16872,16824,16775,16727,16678,16629,16581,16532,16484,16435,16386,16338,16289,16240,16191,16143,16094,16045,15997,15948,15899,15850,15802,15753,15704,15655,15606,15557,15509,15460,15411,15362,15313,15264,15215,15167,15118,15069,15020,14971,14922,14873,14824,14775,14726,14677,14628,14579,14530,14481,14432,14383,14334,14285,14236,14187,14138,14089,14040,13990,13941,13892,13843,13794,13745,13696,13646,13597,13548,13499,13450,13401,13351,13302,13253,13204,13154,13105,13056,13007,12957,12908,12859,12810,12760,12711,12662,12612,12563,12514,12464,12415,12366,12316,12267,12218,12168,12119,12069,12020,11970,11921,11872,11822,11773,11723,11674,11624,11575,11525,11476,11426,11377,11327,11278,11228,11179,11129,11080,11030,10981,10931,10882,10832,10782,10733,10683,10634,10584,10534,10485,10435,10386,10336,10286,10237,10187,10137,10088,10038,9988,9939,9889,9839,9790,9740,9690,9640,9591,9541,9491,9442,9392,9342,9292,9243,9193,9143,9093,9043,8994,8944,8894,8844,8794,8745,8695,8645,8595,8545,8496,8446,8396,8346,8296,8246,8196,8147,8097,8047,7997,7947,7897,7847,7797,7747,7697,7648,7598,7548,7498,7448,7398,7348,7298,7248,7198,7148,7098,7048,6998,6948,6898,6848,6798,6748,6698,6648,6598,6548,6498,6448,6398,6348,6298,6248,6198,6148,6098,6048,5998,5948,5898,5848,5798,5748,5697,5647,5597,5547,5497,5447,5397,5347,5297,5247,5197,5146,5096,5046,4996,4946,4896,4846,4796,4745,4695,4645,4595,4545,4495,4445,4394,4344,4294,4244,4194,4144,4093,4043,3993,3943,3893,3843,3792,3742,3692,3642,3592,3541,3491,3441,3391,3341,3291,3240,3190,3140,3090,3039,2989,2939,2889,2839,2788,2738,2688,2638,2587,2537,2487,2437,2387,2336,2286,2236,2186,2135,2085,2035,1985,1934,1884,1834,1784,1733,1683,1633,1583,1532,1482,1432,1382,1331,1281,1231,1181,1130,1080,1030,980,929,879,829,779,728,678,628,578,527,477,427,376,326,276,226,175,125,75,25,-25,-75,-125,-175,-226,-276,-326,-376,-427,-477,-527,-578,-628,-678,-728,-779,-829,-879,-929,-980,-1030,-1080,-1130,-1181,-1231,-1281,-1331,-1382,-1432,-1482,-1532,-1583,-1633,-1683,-1733,-1784,-1834,-1884,-1934,-1985,-2035,-2085,-2135,-2186,-2236,-2286,-2336,-2387,-2437,-2487,-2537,-2588,-2638,-2688,-2738,-2788,-2839,-2889,-2939,-2989,-3039,-3090,-3140,-3190,-3240,-3291,-3341,-3391,-3441,-3491,-3541,-3592,-3642,-3692,-3742,-3792,-3843,-3893,-3943,-3993,-4043,-4093,-4144,-4194,-4244,-4294,-4344,-4394,-4445,-4495,-4545,-4595,-4645,-4695,-4745,-4796,-4846,-4896,-4946,-4996,-5046,-5096,-5146,-5197,-5247,-5297,-5347,-5397,-5447,-5497,-5547,-5597,-5647,-5697,-5748,-5798,-5848,-5898,-5948,-5998,-6048,-6098,-6148,-6198,-6248,-6298,-6348,-6398,-6448,-6498,-6548,-6598,-6648,-6698,-6748,-6798,-6848,-6898,-6948,-6998,-7048,-7098,-7148,-7198,-7248,-7298,-7348,-7398,-7448,-7498,-7548,-7598,-7648,-7697,-7747,-7797,-7847,-7897,-7947,-7997,-8047,-8097,-8147,-8196,-8246,-8296,-8346,-8396,-8446,-8496,-8545,-8595,-8645,-8695,-8745,-8794,-8844,-8894,-8944,-8994,-9043,-9093,-9143,-9193,-9243,-9292,-9342,-9392,-9442,-9491,-9541,-9591,-9640,-9690,-9740,-9790,-9839,-9889,-9939,-9988,-10038,-10088,-10137,-10187,-10237,-10286,-10336,-10386,-10435,-10485,-10534,-10584,-10634,-10683,-10733,-10782,-10832,-10882,-10931,-10981,-11030,-11080,-11129,-11179,-11228,-11278,-11327,-11377,-11426,-11476,-11525,-11575,-11624,-11674,-11723,-11773,-11822,-11872,-11921,-11970,-12020,-12069,-12119,-12168,-12218,-12267,-12316,-12366,-12415,-12464,-12514,-12563,-12612,-12662,-12711,-12760,-12810,-12859,-12908,-12957,-13007,-13056,-13105,-13154,-13204,-13253,-13302,-13351,-13401,-13450,-13499,-13548,-13597,-13647,-13696,-13745,-13794,-13843,-13892,-13941,-13990,-14040,-14089,-14138,-14187,-14236,-14285,-14334,-14383,-14432,-14481,-14530,-14579,-14628,-14677,-14726,-14775,-14824,-14873,-14922,-14971,-15020,-15069,-15118,-15167,-15215,-15264,-15313,-15362,-15411,-15460,-15509,-15557,-15606,-15655,-15704,-15753,-15802,-15850,-15899,-15948,-15997,-16045,-16094,-16143,-16191,-16240,-16289,-16338,-16386,-16435,-16484,-16532,-16581,-16629,-16678,-16727,-16775,-16824,-16872,-16921,-16970,-17018,-17067,-17115,-17164,-17212,-17261,-17309,-17358,-17406,-17455,-17503,-17551,-17600,-17648,-17697,-17745,-17793,-17842,-17890,-17939,-17987,-18035,-18084,-18132,-18180,-18228,-18277,-18325,-18373,-18421,-18470,-18518,-18566,-18614,-18663,-18711,-18759,-18807,-18855,-18903,-18951,-19e3,-19048,-19096,-19144,-19192,-19240,-19288,-19336,-19384,-19432,-19480,-19528,-19576,-19624,-19672,-19720,-19768,-19816,-19864,-19912,-19959,-20007,-20055,-20103,-20151,-20199,-20246,-20294,-20342,-20390,-20438,-20485,-20533,-20581,-20629,-20676,-20724,-20772,-20819,-20867,-20915,-20962,-21010,-21057,-21105,-21153,-21200,-21248,-21295,-21343,-21390,-21438,-21485,-21533,-21580,-21628,-21675,-21723,-21770,-21817,-21865,-21912,-21960,-22007,-22054,-22102,-22149,-22196,-22243,-22291,-22338,-22385,-22433,-22480,-22527,-22574,-22621,-22668,-22716,-22763,-22810,-22857,-22904,-22951,-22998,-23045,-23092,-23139,-23186,-23233,-23280,-23327,-23374,-23421,-23468,-23515,-23562,-23609,-23656,-23703,-23750,-23796,-23843,-23890,-23937,-23984,-24030,-24077,-24124,-24171,-24217,-24264,-24311,-24357,-24404,-24451,-24497,-24544,-24591,-24637,-24684,-24730,-24777,-24823,-24870,-24916,-24963,-25009,-25056,-25102,-25149,-25195,-25241,-25288,-25334,-25381,-25427,-25473,-25520,-25566,-25612,-25658,-25705,-25751,-25797,-25843,-25889,-25936,-25982,-26028,-26074,-26120,-26166,-26212,-26258,-26304,-26350,-26396,-26442,-26488,-26534,-26580,-26626,-26672,-26718,-26764,-26810,-26856,-26902,-26947,-26993,-27039,-27085,-27131,-27176,-27222,-27268,-27313,-27359,-27405,-27450,-27496,-27542,-27587,-27633,-27678,-27724,-27770,-27815,-27861,-27906,-27952,-27997,-28042,-28088,-28133,-28179,-28224,-28269,-28315,-28360,-28405,-28451,-28496,-28541,-28586,-28632,-28677,-28722,-28767,-28812,-28858,-28903,-28948,-28993,-29038,-29083,-29128,-29173,-29218,-29263,-29308,-29353,-29398,-29443,-29488,-29533,-29577,-29622,-29667,-29712,-29757,-29801,-29846,-29891,-29936,-29980,-30025,-30070,-30114,-30159,-30204,-30248,-30293,-30337,-30382,-30426,-30471,-30515,-30560,-30604,-30649,-30693,-30738,-30782,-30826,-30871,-30915,-30959,-31004,-31048,-31092,-31136,-31181,-31225,-31269,-31313,-31357,-31402,-31446,-31490,-31534,-31578,-31622,-31666,-31710,-31754,-31798,-31842,-31886,-31930,-31974,-32017,-32061,-32105,-32149,-32193,-32236,-32280,-32324,-32368,-32411,-32455,-32499,-32542,-32586,-32630,-32673,-32717,-32760,-32804,-32847,-32891,-32934,-32978,-33021,-33065,-33108,-33151,-33195,-33238,-33281,-33325,-33368,-33411,-33454,-33498,-33541,-33584,-33627,-33670,-33713,-33756,-33799,-33843,-33886,-33929,-33972,-34015,-34057,-34100,-34143,-34186,-34229,-34272,-34315,-34358,-34400,-34443,-34486,-34529,-34571,-34614,-34657,-34699,-34742,-34785,-34827,-34870,-34912,-34955,-34997,-35040,-35082,-35125,-35167,-35210,-35252,-35294,-35337,-35379,-35421,-35464,-35506,-35548,-35590,-35633,-35675,-35717,-35759,-35801,-35843,-35885,-35927,-35969,-36011,-36053,-36095,-36137,-36179,-36221,-36263,-36305,-36347,-36388,-36430,-36472,-36514,-36555,-36597,-36639,-36681,-36722,-36764,-36805,-36847,-36889,-36930,-36972,-37013,-37055,-37096,-37137,-37179,-37220,-37262,-37303,-37344,-37386,-37427,-37468,-37509,-37551,-37592,-37633,-37674,-37715,-37756,-37797,-37838,-37879,-37920,-37961,-38002,-38043,-38084,-38125,-38166,-38207,-38248,-38288,-38329,-38370,-38411,-38451,-38492,-38533,-38573,-38614,-38655,-38695,-38736,-38776,-38817,-38857,-38898,-38938,-38979,-39019,-39059,-39100,-39140,-39180,-39221,-39261,-39301,-39341,-39382,-39422,-39462,-39502,-39542,-39582,-39622,-39662,-39702,-39742,-39782,-39822,-39862,-39902,-39942,-39982,-40021,-40061,-40101,-40141,-40180,-40220,-40260,-40299,-40339,-40379,-40418,-40458,-40497,-40537,-40576,-40616,-40655,-40695,-40734,-40773,-40813,-40852,-40891,-40931,-40970,-41009,-41048,-41087,-41127,-41166,-41205,-41244,-41283,-41322,-41361,-41400,-41439,-41478,-41517,-41556,-41595,-41633,-41672,-41711,-41750,-41788,-41827,-41866,-41904,-41943,-41982,-42020,-42059,-42097,-42136,-42174,-42213,-42251,-42290,-42328,-42366,-42405,-42443,-42481,-42520,-42558,-42596,-42634,-42672,-42711,-42749,-42787,-42825,-42863,-42901,-42939,-42977,-43015,-43053,-43091,-43128,-43166,-43204,-43242,-43280,-43317,-43355,-43393,-43430,-43468,-43506,-43543,-43581,-43618,-43656,-43693,-43731,-43768,-43806,-43843,-43880,-43918,-43955,-43992,-44029,-44067,-44104,-44141,-44178,-44215,-44252,-44289,-44326,-44363,-44400,-44437,-44474,-44511,-44548,-44585,-44622,-44659,-44695,-44732,-44769,-44806,-44842,-44879,-44915,-44952,-44989,-45025,-45062,-45098,-45135,-45171,-45207,-45244,-45280,-45316,-45353,-45389,-45425,-45462,-45498,-45534,-45570,-45606,-45642,-45678,-45714,-45750,-45786,-45822,-45858,-45894,-45930,-45966,-46002,-46037,-46073,-46109,-46145,-46180,-46216,-46252,-46287,-46323,-46358,-46394,-46429,-46465,-46500,-46536,-46571,-46606,-46642,-46677,-46712,-46747,-46783,-46818,-46853,-46888,-46923,-46958,-46993,-47028,-47063,-47098,-47133,-47168,-47203,-47238,-47273,-47308,-47342,-47377,-47412,-47446,-47481,-47516,-47550,-47585,-47619,-47654,-47688,-47723,-47757,-47792,-47826,-47860,-47895,-47929,-47963,-47998,-48032,-48066,-48100,-48134,-48168,-48202,-48236,-48271,-48304,-48338,-48372,-48406,-48440,-48474,-48508,-48542,-48575,-48609,-48643,-48676,-48710,-48744,-48777,-48811,-48844,-48878,-48911,-48945,-48978,-49012,-49045,-49078,-49112,-49145,-49178,-49211,-49244,-49278,-49311,-49344,-49377,-49410,-49443,-49476,-49509,-49542,-49575,-49608,-49640,-49673,-49706,-49739,-49771,-49804,-49837,-49869,-49902,-49935,-49967,-5e4,-50032,-50065,-50097,-50129,-50162,-50194,-50226,-50259,-50291,-50323,-50355,-50387,-50420,-50452,-50484,-50516,-50548,-50580,-50612,-50644,-50675,-50707,-50739,-50771,-50803,-50834,-50866,-50898,-50929,-50961,-50993,-51024,-51056,-51087,-51119,-51150,-51182,-51213,-51244,-51276,-51307,-51338,-51369,-51401,-51432,-51463,-51494,-51525,-51556,-51587,-51618,-51649,-51680,-51711,-51742,-51773,-51803,-51834,-51865,-51896,-51926,-51957,-51988,-52018,-52049,-52079,-52110,-52140,-52171,-52201,-52231,-52262,-52292,-52322,-52353,-52383,-52413,-52443,-52473,-52503,-52534,-52564,-52594,-52624,-52653,-52683,-52713,-52743,-52773,-52803,-52832,-52862,-52892,-52922,-52951,-52981,-53010,-53040,-53069,-53099,-53128,-53158,-53187,-53216,-53246,-53275,-53304,-53334,-53363,-53392,-53421,-53450,-53479,-53508,-53537,-53566,-53595,-53624,-53653,-53682,-53711,-53739,-53768,-53797,-53826,-53854,-53883,-53911,-53940,-53969,-53997,-54026,-54054,-54082,-54111,-54139,-54167,-54196,-54224,-54252,-54280,-54308,-54337,-54365,-54393,-54421,-54449,-54477,-54505,-54533,-54560,-54588,-54616,-54644,-54672,-54699,-54727,-54755,-54782,-54810,-54837,-54865,-54892,-54920,-54947,-54974,-55002,-55029,-55056,-55084,-55111,-55138,-55165,-55192,-55219,-55246,-55274,-55300,-55327,-55354,-55381,-55408,-55435,-55462,-55489,-55515,-55542,-55569,-55595,-55622,-55648,-55675,-55701,-55728,-55754,-55781,-55807,-55833,-55860,-55886,-55912,-55938,-55965,-55991,-56017,-56043,-56069,-56095,-56121,-56147,-56173,-56199,-56225,-56250,-56276,-56302,-56328,-56353,-56379,-56404,-56430,-56456,-56481,-56507,-56532,-56557,-56583,-56608,-56633,-56659,-56684,-56709,-56734,-56760,-56785,-56810,-56835,-56860,-56885,-56910,-56935,-56959,-56984,-57009,-57034,-57059,-57083,-57108,-57133,-57157,-57182,-57206,-57231,-57255,-57280,-57304,-57329,-57353,-57377,-57402,-57426,-57450,-57474,-57498,-57522,-57546,-57570,-57594,-57618,-57642,-57666,-57690,-57714,-57738,-57762,-57785,-57809,-57833,-57856,-57880,-57903,-57927,-57950,-57974,-57997,-58021,-58044,-58067,-58091,-58114,-58137,-58160,-58183,-58207,-58230,-58253,-58276,-58299,-58322,-58345,-58367,-58390,-58413,-58436,-58459,-58481,-58504,-58527,-58549,-58572,-58594,-58617,-58639,-58662,-58684,-58706,-58729,-58751,-58773,-58795,-58818,-58840,-58862,-58884,-58906,-58928,-58950,-58972,-58994,-59016,-59038,-59059,-59081,-59103,-59125,-59146,-59168,-59190,-59211,-59233,-59254,-59276,-59297,-59318,-59340,-59361,-59382,-59404,-59425,-59446,-59467,-59488,-59509,-59530,-59551,-59572,-59593,-59614,-59635,-59656,-59677,-59697,-59718,-59739,-59759,-59780,-59801,-59821,-59842,-59862,-59883,-59903,-59923,-59944,-59964,-59984,-60004,-60025,-60045,-60065,-60085,-60105,-60125,-60145,-60165,-60185,-60205,-60225,-60244,-60264,-60284,-60304,-60323,-60343,-60363,-60382,-60402,-60421,-60441,-60460,-60479,-60499,-60518,-60537,-60556,-60576,-60595,-60614,-60633,-60652,-60671,-60690,-60709,-60728,-60747,-60766,-60785,-60803,-60822,-60841,-60859,-60878,-60897,-60915,-60934,-60952,-60971,-60989,-61007,-61026,-61044,-61062,-61081,-61099,-61117,-61135,-61153,-61171,-61189,-61207,-61225,-61243,-61261,-61279,-61297,-61314,-61332,-61350,-61367,-61385,-61403,-61420,-61438,-61455,-61473,-61490,-61507,-61525,-61542,-61559,-61577,-61594,-61611,-61628,-61645,-61662,-61679,-61696,-61713,-61730,-61747,-61764,-61780,-61797,-61814,-61831,-61847,-61864,-61880,-61897,-61913,-61930,-61946,-61963,-61979,-61995,-62012,-62028,-62044,-62060,-62076,-62092,-62108,-62125,-62141,-62156,-62172,-62188,-62204,-62220,-62236,-62251,-62267,-62283,-62298,-62314,-62329,-62345,-62360,-62376,-62391,-62407,-62422,-62437,-62453,-62468,-62483,-62498,-62513,-62528,-62543,-62558,-62573,-62588,-62603,-62618,-62633,-62648,-62662,-62677,-62692,-62706,-62721,-62735,-62750,-62764,-62779,-62793,-62808,-62822,-62836,-62850,-62865,-62879,-62893,-62907,-62921,-62935,-62949,-62963,-62977,-62991,-63005,-63019,-63032,-63046,-63060,-63074,-63087,-63101,-63114,-63128,-63141,-63155,-63168,-63182,-63195,-63208,-63221,-63235,-63248,-63261,-63274,-63287,-63300,-63313,-63326,-63339,-63352,-63365,-63378,-63390,-63403,-63416,-63429,-63441,-63454,-63466,-63479,-63491,-63504,-63516,-63528,-63541,-63553,-63565,-63578,-63590,-63602,-63614,-63626,-63638,-63650,-63662,-63674,-63686,-63698,-63709,-63721,-63733,-63745,-63756,-63768,-63779,-63791,-63803,-63814,-63825,-63837,-63848,-63859,-63871,-63882,-63893,-63904,-63915,-63927,-63938,-63949,-63960,-63971,-63981,-63992,-64003,-64014,-64025,-64035,-64046,-64057,-64067,-64078,-64088,-64099,-64109,-64120,-64130,-64140,-64151,-64161,-64171,-64181,-64192,-64202,-64212,-64222,-64232,-64242,-64252,-64261,-64271,-64281,-64291,-64301,-64310,-64320,-64330,-64339,-64349,-64358,-64368,-64377,-64387,-64396,-64405,-64414,-64424,-64433,-64442,-64451,-64460,-64469,-64478,-64487,-64496,-64505,-64514,-64523,-64532,-64540,-64549,-64558,-64566,-64575,-64584,-64592,-64601,-64609,-64617,-64626,-64634,-64642,-64651,-64659,-64667,-64675,-64683,-64691,-64699,-64707,-64715,-64723,-64731,-64739,-64747,-64754,-64762,-64770,-64777,-64785,-64793,-64800,-64808,-64815,-64822,-64830,-64837,-64844,-64852,-64859,-64866,-64873,-64880,-64887,-64895,-64902,-64908,-64915,-64922,-64929,-64936,-64943,-64949,-64956,-64963,-64969,-64976,-64982,-64989,-64995,-65002,-65008,-65015,-65021,-65027,-65033,-65040,-65046,-65052,-65058,-65064,-65070,-65076,-65082,-65088,-65094,-65099,-65105,-65111,-65117,-65122,-65128,-65133,-65139,-65144,-65150,-65155,-65161,-65166,-65171,-65177,-65182,-65187,-65192,-65197,-65202,-65207,-65212,-65217,-65222,-65227,-65232,-65237,-65242,-65246,-65251,-65256,-65260,-65265,-65270,-65274,-65279,-65283,-65287,-65292,-65296,-65300,-65305,-65309,-65313,-65317,-65321,-65325,-65329,-65333,-65337,-65341,-65345,-65349,-65352,-65356,-65360,-65363,-65367,-65371,-65374,-65378,-65381,-65385,-65388,-65391,-65395,-65398,-65401,-65404,-65408,-65411,-65414,-65417,-65420,-65423,-65426,-65429,-65431,-65434,-65437,-65440,-65442,-65445,-65448,-65450,-65453,-65455,-65458,-65460,-65463,-65465,-65467,-65470,-65472,-65474,-65476,-65478,-65480,-65482,-65484,-65486,-65488,-65490,-65492,-65494,-65496,-65497,-65499,-65501,-65502,-65504,-65505,-65507,-65508,-65510,-65511,-65513,-65514,-65515,-65516,-65518,-65519,-65520,-65521,-65522,-65523,-65524,-65525,-65526,-65527,-65527,-65528,-65529,-65530,-65530,-65531,-65531,-65532,-65532,-65533,-65533,-65534,-65534,-65534,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65534,-65534,-65534,-65533,-65533,-65532,-65532,-65531,-65531,-65530,-65530,-65529,-65528,-65527,-65527,-65526,-65525,-65524,-65523,-65522,-65521,-65520,-65519,-65518,-65516,-65515,-65514,-65513,-65511,-65510,-65508,-65507,-65505,-65504,-65502,-65501,-65499,-65497,-65496,-65494,-65492,-65490,-65488,-65486,-65484,-65482,-65480,-65478,-65476,-65474,-65472,-65470,-65467,-65465,-65463,-65460,-65458,-65455,-65453,-65450,-65448,-65445,-65442,-65440,-65437,-65434,-65431,-65429,-65426,-65423,-65420,-65417,-65414,-65411,-65408,-65404,-65401,-65398,-65395,-65391,-65388,-65385,-65381,-65378,-65374,-65371,-65367,-65363,-65360,-65356,-65352,-65349,-65345,-65341,-65337,-65333,-65329,-65325,-65321,-65317,-65313,-65309,-65305,-65300,-65296,-65292,-65287,-65283,-65279,-65274,-65270,-65265,-65260,-65256,-65251,-65246,-65242,-65237,-65232,-65227,-65222,-65217,-65212,-65207,-65202,-65197,-65192,-65187,-65182,-65177,-65171,-65166,-65161,-65155,-65150,-65144,-65139,-65133,-65128,-65122,-65117,-65111,-65105,-65099,-65094,-65088,-65082,-65076,-65070,-65064,-65058,-65052,-65046,-65040,-65033,-65027,-65021,-65015,-65008,-65002,-64995,-64989,-64982,-64976,-64969,-64963,-64956,-64949,-64943,-64936,-64929,-64922,-64915,-64908,-64902,-64895,-64887,-64880,-64873,-64866,-64859,-64852,-64844,-64837,-64830,-64822,-64815,-64808,-64800,-64793,-64785,-64777,-64770,-64762,-64754,-64747,-64739,-64731,-64723,-64715,-64707,-64699,-64691,-64683,-64675,-64667,-64659,-64651,-64642,-64634,-64626,-64617,-64609,-64601,-64592,-64584,-64575,-64566,-64558,-64549,-64540,-64532,-64523,-64514,-64505,-64496,-64487,-64478,-64469,-64460,-64451,-64442,-64433,-64424,-64414,-64405,-64396,-64387,-64377,-64368,-64358,-64349,-64339,-64330,-64320,-64310,-64301,-64291,-64281,-64271,-64261,-64252,-64242,-64232,-64222,-64212,-64202,-64192,-64181,-64171,-64161,-64151,-64140,-64130,-64120,-64109,-64099,-64088,-64078,-64067,-64057,-64046,-64035,-64025,-64014,-64003,-63992,-63981,-63971,-63960,-63949,-63938,-63927,-63915,-63904,-63893,-63882,-63871,-63859,-63848,-63837,-63825,-63814,-63803,-63791,-63779,-63768,-63756,-63745,-63733,-63721,-63709,-63698,-63686,-63674,-63662,-63650,-63638,-63626,-63614,-63602,-63590,-63578,-63565,-63553,-63541,-63528,-63516,-63504,-63491,-63479,-63466,-63454,-63441,-63429,-63416,-63403,-63390,-63378,-63365,-63352,-63339,-63326,-63313,-63300,-63287,-63274,-63261,-63248,-63235,-63221,-63208,-63195,-63182,-63168,-63155,-63141,-63128,-63114,-63101,-63087,-63074,-63060,-63046,-63032,-63019,-63005,-62991,-62977,-62963,-62949,-62935,-62921,-62907,-62893,-62879,-62865,-62850,-62836,-62822,-62808,-62793,-62779,-62764,-62750,-62735,-62721,-62706,-62692,-62677,-62662,-62648,-62633,-62618,-62603,-62588,-62573,-62558,-62543,-62528,-62513,-62498,-62483,-62468,-62453,-62437,-62422,-62407,-62391,-62376,-62360,-62345,-62329,-62314,-62298,-62283,-62267,-62251,-62236,-62220,-62204,-62188,-62172,-62156,-62141,-62125,-62108,-62092,-62076,-62060,-62044,-62028,-62012,-61995,-61979,-61963,-61946,-61930,-61913,-61897,-61880,-61864,-61847,-61831,-61814,-61797,-61780,-61764,-61747,-61730,-61713,-61696,-61679,-61662,-61645,-61628,-61611,-61594,-61577,-61559,-61542,-61525,-61507,-61490,-61473,-61455,-61438,-61420,-61403,-61385,-61367,-61350,-61332,-61314,-61297,-61279,-61261,-61243,-61225,-61207,-61189,-61171,-61153,-61135,-61117,-61099,-61081,-61062,-61044,-61026,-61007,-60989,-60971,-60952,-60934,-60915,-60897,-60878,-60859,-60841,-60822,-60803,-60785,-60766,-60747,-60728,-60709,-60690,-60671,-60652,-60633,-60614,-60595,-60576,-60556,-60537,-60518,-60499,-60479,-60460,-60441,-60421,-60402,-60382,-60363,-60343,-60323,-60304,-60284,-60264,-60244,-60225,-60205,-60185,-60165,-60145,-60125,-60105,-60085,-60065,-60045,-60025,-60004,-59984,-59964,-59944,-59923,-59903,-59883,-59862,-59842,-59821,-59801,-59780,-59759,-59739,-59718,-59697,-59677,-59656,-59635,-59614,-59593,-59572,-59551,-59530,-59509,-59488,-59467,-59446,-59425,-59404,-59382,-59361,-59340,-59318,-59297,-59276,-59254,-59233,-59211,-59189,-59168,-59146,-59125,-59103,-59081,-59059,-59038,-59016,-58994,-58972,-58950,-58928,-58906,-58884,-58862,-58840,-58818,-58795,-58773,-58751,-58729,-58706,-58684,-58662,-58639,-58617,-58594,-58572,-58549,-58527,-58504,-58481,-58459,-58436,-58413,-58390,-58367,-58345,-58322,-58299,-58276,-58253,-58230,-58207,-58183,-58160,-58137,-58114,-58091,-58067,-58044,-58021,-57997,-57974,-57950,-57927,-57903,-57880,-57856,-57833,-57809,-57785,-57762,-57738,-57714,-57690,-57666,-57642,-57618,-57594,-57570,-57546,-57522,-57498,-57474,-57450,-57426,-57402,-57377,-57353,-57329,-57304,-57280,-57255,-57231,-57206,-57182,-57157,-57133,-57108,-57083,-57059,-57034,-57009,-56984,-56959,-56935,-56910,-56885,-56860,-56835,-56810,-56785,-56760,-56734,-56709,-56684,-56659,-56633,-56608,-56583,-56557,-56532,-56507,-56481,-56456,-56430,-56404,-56379,-56353,-56328,-56302,-56276,-56250,-56225,-56199,-56173,-56147,-56121,-56095,-56069,-56043,-56017,-55991,-55965,-55938,-55912,-55886,-55860,-55833,-55807,-55781,-55754,-55728,-55701,-55675,-55648,-55622,-55595,-55569,-55542,-55515,-55489,-55462,-55435,-55408,-55381,-55354,-55327,-55300,-55274,-55246,-55219,-55192,-55165,-55138,-55111,-55084,-55056,-55029,-55002,-54974,-54947,-54920,-54892,-54865,-54837,-54810,-54782,-54755,-54727,-54699,-54672,-54644,-54616,-54588,-54560,-54533,-54505,-54477,-54449,-54421,-54393,-54365,-54337,-54308,-54280,-54252,-54224,-54196,-54167,-54139,-54111,-54082,-54054,-54026,-53997,-53969,-53940,-53911,-53883,-53854,-53826,-53797,-53768,-53739,-53711,-53682,-53653,-53624,-53595,-53566,-53537,-53508,-53479,-53450,-53421,-53392,-53363,-53334,-53304,-53275,-53246,-53216,-53187,-53158,-53128,-53099,-53069,-53040,-53010,-52981,-52951,-52922,-52892,-52862,-52832,-52803,-52773,-52743,-52713,-52683,-52653,-52624,-52594,-52564,-52534,-52503,-52473,-52443,-52413,-52383,-52353,-52322,-52292,-52262,-52231,-52201,-52171,-52140,-52110,-52079,-52049,-52018,-51988,-51957,-51926,-51896,-51865,-51834,-51803,-51773,-51742,-51711,-51680,-51649,-51618,-51587,-51556,-51525,-51494,-51463,-51432,-51401,-51369,-51338,-51307,-51276,-51244,-51213,-51182,-51150,-51119,-51087,-51056,-51024,-50993,-50961,-50929,-50898,-50866,-50834,-50803,-50771,-50739,-50707,-50675,-50644,-50612,-50580,-50548,-50516,-50484,-50452,-50420,-50387,-50355,-50323,-50291,-50259,-50226,-50194,-50162,-50129,-50097,-50065,-50032,-5e4,-49967,-49935,-49902,-49869,-49837,-49804,-49771,-49739,-49706,-49673,-49640,-49608,-49575,-49542,-49509,-49476,-49443,-49410,-49377,-49344,-49311,-49278,-49244,-49211,-49178,-49145,-49112,-49078,-49045,-49012,-48978,-48945,-48911,-48878,-48844,-48811,-48777,-48744,-48710,-48676,-48643,-48609,-48575,-48542,-48508,-48474,-48440,-48406,-48372,-48338,-48305,-48271,-48237,-48202,-48168,-48134,-48100,-48066,-48032,-47998,-47963,-47929,-47895,-47860,-47826,-47792,-47757,-47723,-47688,-47654,-47619,-47585,-47550,-47516,-47481,-47446,-47412,-47377,-47342,-47307,-47273,-47238,-47203,-47168,-47133,-47098,-47063,-47028,-46993,-46958,-46923,-46888,-46853,-46818,-46783,-46747,-46712,-46677,-46642,-46606,-46571,-46536,-46500,-46465,-46429,-46394,-46358,-46323,-46287,-46251,-46216,-46180,-46145,-46109,-46073,-46037,-46002,-45966,-45930,-45894,-45858,-45822,-45786,-45750,-45714,-45678,-45642,-45606,-45570,-45534,-45498,-45462,-45425,-45389,-45353,-45316,-45280,-45244,-45207,-45171,-45135,-45098,-45062,-45025,-44989,-44952,-44915,-44879,-44842,-44806,-44769,-44732,-44695,-44659,-44622,-44585,-44548,-44511,-44474,-44437,-44400,-44363,-44326,-44289,-44252,-44215,-44178,-44141,-44104,-44067,-44029,-43992,-43955,-43918,-43880,-43843,-43806,-43768,-43731,-43693,-43656,-43618,-43581,-43543,-43506,-43468,-43430,-43393,-43355,-43317,-43280,-43242,-43204,-43166,-43128,-43091,-43053,-43015,-42977,-42939,-42901,-42863,-42825,-42787,-42749,-42711,-42672,-42634,-42596,-42558,-42520,-42481,-42443,-42405,-42366,-42328,-42290,-42251,-42213,-42174,-42136,-42097,-42059,-42020,-41982,-41943,-41904,-41866,-41827,-41788,-41750,-41711,-41672,-41633,-41595,-41556,-41517,-41478,-41439,-41400,-41361,-41322,-41283,-41244,-41205,-41166,-41127,-41087,-41048,-41009,-40970,-40931,-40891,-40852,-40813,-40773,-40734,-40695,-40655,-40616,-40576,-40537,-40497,-40458,-40418,-40379,-40339,-40299,-40260,-40220,-40180,-40141,-40101,-40061,-40021,-39982,-39942,-39902,-39862,-39822,-39782,-39742,-39702,-39662,-39622,-39582,-39542,-39502,-39462,-39422,-39382,-39341,-39301,-39261,-39221,-39180,-39140,-39100,-39059,-39019,-38979,-38938,-38898,-38857,-38817,-38776,-38736,-38695,-38655,-38614,-38573,-38533,-38492,-38451,-38411,-38370,-38329,-38288,-38248,-38207,-38166,-38125,-38084,-38043,-38002,-37961,-37920,-37879,-37838,-37797,-37756,-37715,-37674,-37633,-37592,-37550,-37509,-37468,-37427,-37386,-37344,-37303,-37262,-37220,-37179,-37137,-37096,-37055,-37013,-36972,-36930,-36889,-36847,-36805,-36764,-36722,-36681,-36639,-36597,-36556,-36514,-36472,-36430,-36388,-36347,-36305,-36263,-36221,-36179,-36137,-36095,-36053,-36011,-35969,-35927,-35885,-35843,-35801,-35759,-35717,-35675,-35633,-35590,-35548,-35506,-35464,-35421,-35379,-35337,-35294,-35252,-35210,-35167,-35125,-35082,-35040,-34997,-34955,-34912,-34870,-34827,-34785,-34742,-34699,-34657,-34614,-34571,-34529,-34486,-34443,-34400,-34358,-34315,-34272,-34229,-34186,-34143,-34100,-34057,-34015,-33972,-33929,-33886,-33843,-33799,-33756,-33713,-33670,-33627,-33584,-33541,-33498,-33454,-33411,-33368,-33325,-33281,-33238,-33195,-33151,-33108,-33065,-33021,-32978,-32934,-32891,-32847,-32804,-32760,-32717,-32673,-32630,-32586,-32542,-32499,-32455,-32411,-32368,-32324,-32280,-32236,-32193,-32149,-32105,-32061,-32017,-31974,-31930,-31886,-31842,-31798,-31754,-31710,-31666,-31622,-31578,-31534,-31490,-31446,-31402,-31357,-31313,-31269,-31225,-31181,-31136,-31092,-31048,-31004,-30959,-30915,-30871,-30826,-30782,-30738,-30693,-30649,-30604,-30560,-30515,-30471,-30426,-30382,-30337,-30293,-30248,-30204,-30159,-30114,-30070,-30025,-29980,-29936,-29891,-29846,-29801,-29757,-29712,-29667,-29622,-29577,-29533,-29488,-29443,-29398,-29353,-29308,-29263,-29218,-29173,-29128,-29083,-29038,-28993,-28948,-28903,-28858,-28812,-28767,-28722,-28677,-28632,-28586,-28541,-28496,-28451,-28405,-28360,-28315,-28269,-28224,-28179,-28133,-28088,-28042,-27997,-27952,-27906,-27861,-27815,-27770,-27724,-27678,-27633,-27587,-27542,-27496,-27450,-27405,-27359,-27313,-27268,-27222,-27176,-27131,-27085,-27039,-26993,-26947,-26902,-26856,-26810,-26764,-26718,-26672,-26626,-26580,-26534,-26488,-26442,-26396,-26350,-26304,-26258,-26212,-26166,-26120,-26074,-26028,-25982,-25936,-25889,-25843,-25797,-25751,-25705,-25658,-25612,-25566,-25520,-25473,-25427,-25381,-25334,-25288,-25241,-25195,-25149,-25102,-25056,-25009,-24963,-24916,-24870,-24823,-24777,-24730,-24684,-24637,-24591,-24544,-24497,-24451,-24404,-24357,-24311,-24264,-24217,-24171,-24124,-24077,-24030,-23984,-23937,-23890,-23843,-23796,-23750,-23703,-23656,-23609,-23562,-23515,-23468,-23421,-23374,-23327,-23280,-23233,-23186,-23139,-23092,-23045,-22998,-22951,-22904,-22857,-22810,-22763,-22716,-22668,-22621,-22574,-22527,-22480,-22432,-22385,-22338,-22291,-22243,-22196,-22149,-22102,-22054,-22007,-21960,-21912,-21865,-21817,-21770,-21723,-21675,-21628,-21580,-21533,-21485,-21438,-21390,-21343,-21295,-21248,-21200,-21153,-21105,-21057,-21010,-20962,-20915,-20867,-20819,-20772,-20724,-20676,-20629,-20581,-20533,-20485,-20438,-20390,-20342,-20294,-20246,-20199,-20151,-20103,-20055,-20007,-19959,-19912,-19864,-19816,-19768,-19720,-19672,-19624,-19576,-19528,-19480,-19432,-19384,-19336,-19288,-19240,-19192,-19144,-19096,-19048,-19e3,-18951,-18903,-18855,-18807,-18759,-18711,-18663,-18614,-18566,-18518,-18470,-18421,-18373,-18325,-18277,-18228,-18180,-18132,-18084,-18035,-17987,-17939,-17890,-17842,-17793,-17745,-17697,-17648,-17600,-17551,-17503,-17455,-17406,-17358,-17309,-17261,-17212,-17164,-17115,-17067,-17018,-16970,-16921,-16872,-16824,-16775,-16727,-16678,-16629,-16581,-16532,-16484,-16435,-16386,-16338,-16289,-16240,-16191,-16143,-16094,-16045,-15997,-15948,-15899,-15850,-15802,-15753,-15704,-15655,-15606,-15557,-15509,-15460,-15411,-15362,-15313,-15264,-15215,-15167,-15118,-15069,-15020,-14971,-14922,-14873,-14824,-14775,-14726,-14677,-14628,-14579,-14530,-14481,-14432,-14383,-14334,-14285,-14236,-14187,-14138,-14089,-14040,-13990,-13941,-13892,-13843,-13794,-13745,-13696,-13647,-13597,-13548,-13499,-13450,-13401,-13351,-13302,-13253,-13204,-13154,-13105,-13056,-13007,-12957,-12908,-12859,-12810,-12760,-12711,-12662,-12612,-12563,-12514,-12464,-12415,-12366,-12316,-12267,-12217,-12168,-12119,-12069,-12020,-11970,-11921,-11872,-11822,-11773,-11723,-11674,-11624,-11575,-11525,-11476,-11426,-11377,-11327,-11278,-11228,-11179,-11129,-11080,-11030,-10981,-10931,-10882,-10832,-10782,-10733,-10683,-10634,-10584,-10534,-10485,-10435,-10386,-10336,-10286,-10237,-10187,-10137,-10088,-10038,-9988,-9939,-9889,-9839,-9790,-9740,-9690,-9640,-9591,-9541,-9491,-9442,-9392,-9342,-9292,-9243,-9193,-9143,-9093,-9043,-8994,-8944,-8894,-8844,-8794,-8745,-8695,-8645,-8595,-8545,-8496,-8446,-8396,-8346,-8296,-8246,-8196,-8147,-8097,-8047,-7997,-7947,-7897,-7847,-7797,-7747,-7697,-7648,-7598,-7548,-7498,-7448,-7398,-7348,-7298,-7248,-7198,-7148,-7098,-7048,-6998,-6948,-6898,-6848,-6798,-6748,-6698,-6648,-6598,-6548,-6498,-6448,-6398,-6348,-6298,-6248,-6198,-6148,-6098,-6048,-5998,-5948,-5898,-5848,-5798,-5747,-5697,-5647,-5597,-5547,-5497,-5447,-5397,-5347,-5297,-5247,-5197,-5146,-5096,-5046,-4996,-4946,-4896,-4846,-4796,-4745,-4695,-4645,-4595,-4545,-4495,-4445,-4394,-4344,-4294,-4244,-4194,-4144,-4093,-4043,-3993,-3943,-3893,-3843,-3792,-3742,-3692,-3642,-3592,-3541,-3491,-3441,-3391,-3341,-3291,-3240,-3190,-3140,-3090,-3039,-2989,-2939,-2889,-2839,-2788,-2738,-2688,-2638,-2588,-2537,-2487,-2437,-2387,-2336,-2286,-2236,-2186,-2135,-2085,-2035,-1985,-1934,-1884,-1834,-1784,-1733,-1683,-1633,-1583,-1532,-1482,-1432,-1382,-1331,-1281,-1231,-1181,-1130,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3542,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5747,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22432,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30427,30471,30516,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36556,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40299,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47861,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50064,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53912,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54309,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64600,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535]),qe=Ye.subarray(8192/4),$h=new Int32Array([-170910304,-56965752,-34178904,-24413316,-18988036,-15535599,-13145455,-11392683,-10052327,-8994149,-8137527,-7429880,-6835455,-6329090,-5892567,-5512368,-5178251,-4882318,-4618375,-4381502,-4167737,-3973855,-3797206,-3635590,-3487165,-3350381,-3223918,-3106651,-2997613,-2895966,-2800983,-2712030,-2628549,-2550052,-2476104,-2406322,-2340362,-2277919,-2218719,-2162516,-2109087,-2058233,-2009771,-1963536,-1919378,-1877161,-1836758,-1798063,-1760956,-1725348,-1691149,-1658278,-1626658,-1596220,-1566898,-1538632,-1511367,-1485049,-1459630,-1435065,-1411312,-1388330,-1366084,-1344537,-1323658,-1303416,-1283783,-1264730,-1246234,-1228269,-1210813,-1193846,-1177345,-1161294,-1145673,-1130465,-1115654,-1101225,-1087164,-1073455,-1060087,-1047046,-1034322,-1021901,-1009774,-997931,-986361,-975054,-964003,-953199,-942633,-932298,-922186,-912289,-902602,-893117,-883829,-874730,-865817,-857081,-848520,-840127,-831898,-823827,-815910,-808143,-800521,-793041,-785699,-778490,-771411,-764460,-757631,-750922,-744331,-737853,-731486,-725227,-719074,-713023,-707072,-701219,-695462,-689797,-684223,-678737,-673338,-668024,-662792,-657640,-652568,-647572,-642651,-637803,-633028,-628323,-623686,-619117,-614613,-610174,-605798,-601483,-597229,-593033,-588896,-584815,-580789,-576818,-572901,-569035,-565221,-561456,-557741,-554074,-550455,-546881,-543354,-539870,-536431,-533034,-529680,-526366,-523094,-519861,-516667,-513512,-510394,-507313,-504269,-501261,-498287,-495348,-492443,-489571,-486732,-483925,-481150,-478406,-475692,-473009,-470355,-467730,-465133,-462565,-460024,-457511,-455024,-452564,-450129,-447720,-445337,-442978,-440643,-438332,-436045,-433781,-431540,-429321,-427125,-424951,-422798,-420666,-418555,-416465,-414395,-412344,-410314,-408303,-406311,-404338,-402384,-400448,-398530,-396630,-394747,-392882,-391034,-389202,-387387,-385589,-383807,-382040,-380290,-378555,-376835,-375130,-373440,-371765,-370105,-368459,-366826,-365208,-363604,-362013,-360436,-358872,-357321,-355783,-354257,-352744,-351244,-349756,-348280,-346816,-345364,-343924,-342495,-341078,-339671,-338276,-336892,-335519,-334157,-332805,-331464,-330133,-328812,-327502,-326201,-324910,-323629,-322358,-321097,-319844,-318601,-317368,-316143,-314928,-313721,-312524,-311335,-310154,-308983,-307819,-306664,-305517,-304379,-303248,-302126,-301011,-299904,-298805,-297714,-296630,-295554,-294485,-293423,-292369,-291322,-290282,-289249,-288223,-287204,-286192,-285186,-284188,-283195,-282210,-281231,-280258,-279292,-278332,-277378,-276430,-275489,-274553,-273624,-272700,-271782,-270871,-269965,-269064,-268169,-267280,-266397,-265519,-264646,-263779,-262917,-262060,-261209,-260363,-259522,-258686,-257855,-257029,-256208,-255392,-254581,-253774,-252973,-252176,-251384,-250596,-249813,-249035,-248261,-247492,-246727,-245966,-245210,-244458,-243711,-242967,-242228,-241493,-240763,-240036,-239314,-238595,-237881,-237170,-236463,-235761,-235062,-234367,-233676,-232988,-232304,-231624,-230948,-230275,-229606,-228941,-228279,-227621,-226966,-226314,-225666,-225022,-224381,-223743,-223108,-222477,-221849,-221225,-220603,-219985,-219370,-218758,-218149,-217544,-216941,-216341,-215745,-215151,-214561,-213973,-213389,-212807,-212228,-211652,-211079,-210509,-209941,-209376,-208815,-208255,-207699,-207145,-206594,-206045,-205500,-204956,-204416,-203878,-203342,-202809,-202279,-201751,-201226,-200703,-200182,-199664,-199149,-198636,-198125,-197616,-197110,-196606,-196105,-195606,-195109,-194614,-194122,-193631,-193143,-192658,-192174,-191693,-191213,-190736,-190261,-189789,-189318,-188849,-188382,-187918,-187455,-186995,-186536,-186080,-185625,-185173,-184722,-184274,-183827,-183382,-182939,-182498,-182059,-181622,-181186,-180753,-180321,-179891,-179463,-179037,-178612,-178190,-177769,-177349,-176932,-176516,-176102,-175690,-175279,-174870,-174463,-174057,-173653,-173251,-172850,-172451,-172053,-171657,-171263,-170870,-170479,-170089,-169701,-169315,-168930,-168546,-168164,-167784,-167405,-167027,-166651,-166277,-165904,-165532,-165162,-164793,-164426,-164060,-163695,-163332,-162970,-162610,-162251,-161893,-161537,-161182,-160828,-160476,-160125,-159775,-159427,-159079,-158734,-158389,-158046,-157704,-157363,-157024,-156686,-156349,-156013,-155678,-155345,-155013,-154682,-154352,-154024,-153697,-153370,-153045,-152722,-152399,-152077,-151757,-151438,-151120,-150803,-150487,-150172,-149859,-149546,-149235,-148924,-148615,-148307,-148e3,-147693,-147388,-147084,-146782,-146480,-146179,-145879,-145580,-145282,-144986,-144690,-144395,-144101,-143808,-143517,-143226,-142936,-142647,-142359,-142072,-141786,-141501,-141217,-140934,-140651,-140370,-140090,-139810,-139532,-139254,-138977,-138701,-138426,-138152,-137879,-137607,-137335,-137065,-136795,-136526,-136258,-135991,-135725,-135459,-135195,-134931,-134668,-134406,-134145,-133884,-133625,-133366,-133108,-132851,-132594,-132339,-132084,-131830,-131576,-131324,-131072,-130821,-130571,-130322,-130073,-129825,-129578,-129332,-129086,-128841,-128597,-128353,-128111,-127869,-127627,-127387,-127147,-126908,-126669,-126432,-126195,-125959,-125723,-125488,-125254,-125020,-124787,-124555,-124324,-124093,-123863,-123633,-123404,-123176,-122949,-122722,-122496,-122270,-122045,-121821,-121597,-121374,-121152,-120930,-120709,-120489,-120269,-120050,-119831,-119613,-119396,-119179,-118963,-118747,-118532,-118318,-118104,-117891,-117678,-117466,-117254,-117044,-116833,-116623,-116414,-116206,-115998,-115790,-115583,-115377,-115171,-114966,-114761,-114557,-114354,-114151,-113948,-113746,-113545,-113344,-113143,-112944,-112744,-112546,-112347,-112150,-111952,-111756,-111560,-111364,-111169,-110974,-110780,-110586,-110393,-110200,-110008,-109817,-109626,-109435,-109245,-109055,-108866,-108677,-108489,-108301,-108114,-107927,-107741,-107555,-107369,-107184,-107e3,-106816,-106632,-106449,-106266,-106084,-105902,-105721,-105540,-105360,-105180,-105e3,-104821,-104643,-104465,-104287,-104109,-103933,-103756,-103580,-103404,-103229,-103054,-102880,-102706,-102533,-102360,-102187,-102015,-101843,-101671,-101500,-101330,-101159,-100990,-100820,-100651,-100482,-100314,-100146,-99979,-99812,-99645,-99479,-99313,-99148,-98982,-98818,-98653,-98489,-98326,-98163,-98e3,-97837,-97675,-97513,-97352,-97191,-97030,-96870,-96710,-96551,-96391,-96233,-96074,-95916,-95758,-95601,-95444,-95287,-95131,-94975,-94819,-94664,-94509,-94354,-94200,-94046,-93892,-93739,-93586,-93434,-93281,-93129,-92978,-92826,-92675,-92525,-92375,-92225,-92075,-91926,-91777,-91628,-91480,-91332,-91184,-91036,-90889,-90742,-90596,-90450,-90304,-90158,-90013,-89868,-89724,-89579,-89435,-89292,-89148,-89005,-88862,-88720,-88577,-88435,-88294,-88152,-88011,-87871,-87730,-87590,-87450,-87310,-87171,-87032,-86893,-86755,-86616,-86479,-86341,-86204,-86066,-85930,-85793,-85657,-85521,-85385,-85250,-85114,-84980,-84845,-84710,-84576,-84443,-84309,-84176,-84043,-83910,-83777,-83645,-83513,-83381,-83250,-83118,-82987,-82857,-82726,-82596,-82466,-82336,-82207,-82078,-81949,-81820,-81691,-81563,-81435,-81307,-81180,-81053,-80925,-80799,-80672,-80546,-80420,-80294,-80168,-80043,-79918,-79793,-79668,-79544,-79420,-79296,-79172,-79048,-78925,-78802,-78679,-78557,-78434,-78312,-78190,-78068,-77947,-77826,-77705,-77584,-77463,-77343,-77223,-77103,-76983,-76864,-76744,-76625,-76506,-76388,-76269,-76151,-76033,-75915,-75797,-75680,-75563,-75446,-75329,-75213,-75096,-74980,-74864,-74748,-74633,-74517,-74402,-74287,-74172,-74058,-73944,-73829,-73715,-73602,-73488,-73375,-73262,-73149,-73036,-72923,-72811,-72699,-72587,-72475,-72363,-72252,-72140,-72029,-71918,-71808,-71697,-71587,-71477,-71367,-71257,-71147,-71038,-70929,-70820,-70711,-70602,-70494,-70385,-70277,-70169,-70061,-69954,-69846,-69739,-69632,-69525,-69418,-69312,-69205,-69099,-68993,-68887,-68781,-68676,-68570,-68465,-68360,-68255,-68151,-68046,-67942,-67837,-67733,-67629,-67526,-67422,-67319,-67216,-67113,-67010,-66907,-66804,-66702,-66600,-66498,-66396,-66294,-66192,-66091,-65989,-65888,-65787,-65686,-65586,-65485,-65385,-65285,-65185,-65085,-64985,-64885,-64786,-64687,-64587,-64488,-64389,-64291,-64192,-64094,-63996,-63897,-63799,-63702,-63604,-63506,-63409,-63312,-63215,-63118,-63021,-62924,-62828,-62731,-62635,-62539,-62443,-62347,-62251,-62156,-62060,-61965,-61870,-61775,-61680,-61585,-61491,-61396,-61302,-61208,-61114,-61020,-60926,-60833,-60739,-60646,-60552,-60459,-60366,-60273,-60181,-60088,-59996,-59903,-59811,-59719,-59627,-59535,-59444,-59352,-59261,-59169,-59078,-58987,-58896,-58805,-58715,-58624,-58534,-58443,-58353,-58263,-58173,-58083,-57994,-57904,-57815,-57725,-57636,-57547,-57458,-57369,-57281,-57192,-57104,-57015,-56927,-56839,-56751,-56663,-56575,-56487,-56400,-56312,-56225,-56138,-56051,-55964,-55877,-55790,-55704,-55617,-55531,-55444,-55358,-55272,-55186,-55100,-55015,-54929,-54843,-54758,-54673,-54587,-54502,-54417,-54333,-54248,-54163,-54079,-53994,-53910,-53826,-53741,-53657,-53574,-53490,-53406,-53322,-53239,-53156,-53072,-52989,-52906,-52823,-52740,-52657,-52575,-52492,-52410,-52327,-52245,-52163,-52081,-51999,-51917,-51835,-51754,-51672,-51591,-51509,-51428,-51347,-51266,-51185,-51104,-51023,-50942,-50862,-50781,-50701,-50621,-50540,-50460,-50380,-50300,-50221,-50141,-50061,-49982,-49902,-49823,-49744,-49664,-49585,-49506,-49427,-49349,-49270,-49191,-49113,-49034,-48956,-48878,-48799,-48721,-48643,-48565,-48488,-48410,-48332,-48255,-48177,-48100,-48022,-47945,-47868,-47791,-47714,-47637,-47560,-47484,-47407,-47331,-47254,-47178,-47102,-47025,-46949,-46873,-46797,-46721,-46646,-46570,-46494,-46419,-46343,-46268,-46193,-46118,-46042,-45967,-45892,-45818,-45743,-45668,-45593,-45519,-45444,-45370,-45296,-45221,-45147,-45073,-44999,-44925,-44851,-44778,-44704,-44630,-44557,-44483,-44410,-44337,-44263,-44190,-44117,-44044,-43971,-43898,-43826,-43753,-43680,-43608,-43535,-43463,-43390,-43318,-43246,-43174,-43102,-43030,-42958,-42886,-42814,-42743,-42671,-42600,-42528,-42457,-42385,-42314,-42243,-42172,-42101,-42030,-41959,-41888,-41817,-41747,-41676,-41605,-41535,-41465,-41394,-41324,-41254,-41184,-41113,-41043,-40973,-40904,-40834,-40764,-40694,-40625,-40555,-40486,-40416,-40347,-40278,-40208,-40139,-40070,-40001,-39932,-39863,-39794,-39726,-39657,-39588,-39520,-39451,-39383,-39314,-39246,-39178,-39110,-39042,-38973,-38905,-38837,-38770,-38702,-38634,-38566,-38499,-38431,-38364,-38296,-38229,-38161,-38094,-38027,-37960,-37893,-37826,-37759,-37692,-37625,-37558,-37491,-37425,-37358,-37291,-37225,-37158,-37092,-37026,-36959,-36893,-36827,-36761,-36695,-36629,-36563,-36497,-36431,-36365,-36300,-36234,-36168,-36103,-36037,-35972,-35907,-35841,-35776,-35711,-35646,-35580,-35515,-35450,-35385,-35321,-35256,-35191,-35126,-35062,-34997,-34932,-34868,-34803,-34739,-34675,-34610,-34546,-34482,-34418,-34354,-34289,-34225,-34162,-34098,-34034,-33970,-33906,-33843,-33779,-33715,-33652,-33588,-33525,-33461,-33398,-33335,-33272,-33208,-33145,-33082,-33019,-32956,-32893,-32830,-32767,-32705,-32642,-32579,-32516,-32454,-32391,-32329,-32266,-32204,-32141,-32079,-32017,-31955,-31892,-31830,-31768,-31706,-31644,-31582,-31520,-31458,-31396,-31335,-31273,-31211,-31150,-31088,-31026,-30965,-30904,-30842,-30781,-30719,-30658,-30597,-30536,-30474,-30413,-30352,-30291,-30230,-30169,-30108,-30048,-29987,-29926,-29865,-29805,-29744,-29683,-29623,-29562,-29502,-29441,-29381,-29321,-29260,-29200,-29140,-29080,-29020,-28959,-28899,-28839,-28779,-28719,-28660,-28600,-28540,-28480,-28420,-28361,-28301,-28241,-28182,-28122,-28063,-28003,-27944,-27884,-27825,-27766,-27707,-27647,-27588,-27529,-27470,-27411,-27352,-27293,-27234,-27175,-27116,-27057,-26998,-26940,-26881,-26822,-26763,-26705,-26646,-26588,-26529,-26471,-26412,-26354,-26295,-26237,-26179,-26120,-26062,-26004,-25946,-25888,-25830,-25772,-25714,-25656,-25598,-25540,-25482,-25424,-25366,-25308,-25251,-25193,-25135,-25078,-25020,-24962,-24905,-24847,-24790,-24732,-24675,-24618,-24560,-24503,-24446,-24389,-24331,-24274,-24217,-24160,-24103,-24046,-23989,-23932,-23875,-23818,-23761,-23704,-23647,-23591,-23534,-23477,-23420,-23364,-23307,-23250,-23194,-23137,-23081,-23024,-22968,-22911,-22855,-22799,-22742,-22686,-22630,-22573,-22517,-22461,-22405,-22349,-22293,-22237,-22181,-22125,-22069,-22013,-21957,-21901,-21845,-21789,-21733,-21678,-21622,-21566,-21510,-21455,-21399,-21343,-21288,-21232,-21177,-21121,-21066,-21010,-20955,-20900,-20844,-20789,-20734,-20678,-20623,-20568,-20513,-20457,-20402,-20347,-20292,-20237,-20182,-20127,-20072,-20017,-19962,-19907,-19852,-19797,-19742,-19688,-19633,-19578,-19523,-19469,-19414,-19359,-19305,-19250,-19195,-19141,-19086,-19032,-18977,-18923,-18868,-18814,-18760,-18705,-18651,-18597,-18542,-18488,-18434,-18380,-18325,-18271,-18217,-18163,-18109,-18055,-18001,-17946,-17892,-17838,-17784,-17731,-17677,-17623,-17569,-17515,-17461,-17407,-17353,-17300,-17246,-17192,-17138,-17085,-17031,-16977,-16924,-16870,-16817,-16763,-16710,-16656,-16603,-16549,-16496,-16442,-16389,-16335,-16282,-16229,-16175,-16122,-16069,-16015,-15962,-15909,-15856,-15802,-15749,-15696,-15643,-15590,-15537,-15484,-15431,-15378,-15325,-15272,-15219,-15166,-15113,-15060,-15007,-14954,-14901,-14848,-14795,-14743,-14690,-14637,-14584,-14531,-14479,-14426,-14373,-14321,-14268,-14215,-14163,-14110,-14057,-14005,-13952,-13900,-13847,-13795,-13742,-13690,-13637,-13585,-13533,-13480,-13428,-13375,-13323,-13271,-13218,-13166,-13114,-13062,-13009,-12957,-12905,-12853,-12800,-12748,-12696,-12644,-12592,-12540,-12488,-12436,-12383,-12331,-12279,-12227,-12175,-12123,-12071,-12019,-11967,-11916,-11864,-11812,-11760,-11708,-11656,-11604,-11552,-11501,-11449,-11397,-11345,-11293,-11242,-11190,-11138,-11086,-11035,-10983,-10931,-10880,-10828,-10777,-10725,-10673,-10622,-10570,-10519,-10467,-10415,-10364,-10312,-10261,-10209,-10158,-10106,-10055,-10004,-9952,-9901,-9849,-9798,-9747,-9695,-9644,-9592,-9541,-9490,-9438,-9387,-9336,-9285,-9233,-9182,-9131,-9080,-9028,-8977,-8926,-8875,-8824,-8772,-8721,-8670,-8619,-8568,-8517,-8466,-8414,-8363,-8312,-8261,-8210,-8159,-8108,-8057,-8006,-7955,-7904,-7853,-7802,-7751,-7700,-7649,-7598,-7547,-7496,-7445,-7395,-7344,-7293,-7242,-7191,-7140,-7089,-7038,-6988,-6937,-6886,-6835,-6784,-6733,-6683,-6632,-6581,-6530,-6480,-6429,-6378,-6327,-6277,-6226,-6175,-6124,-6074,-6023,-5972,-5922,-5871,-5820,-5770,-5719,-5668,-5618,-5567,-5517,-5466,-5415,-5365,-5314,-5264,-5213,-5162,-5112,-5061,-5011,-4960,-4910,-4859,-4808,-4758,-4707,-4657,-4606,-4556,-4505,-4455,-4404,-4354,-4303,-4253,-4202,-4152,-4101,-4051,-4001,-3950,-3900,-3849,-3799,-3748,-3698,-3648,-3597,-3547,-3496,-3446,-3395,-3345,-3295,-3244,-3194,-3144,-3093,-3043,-2992,-2942,-2892,-2841,-2791,-2741,-2690,-2640,-2590,-2539,-2489,-2439,-2388,-2338,-2288,-2237,-2187,-2137,-2086,-2036,-1986,-1935,-1885,-1835,-1784,-1734,-1684,-1633,-1583,-1533,-1483,-1432,-1382,-1332,-1281,-1231,-1181,-1131,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1131,1181,1231,1281,1332,1382,1432,1483,1533,1583,1633,1684,1734,1784,1835,1885,1935,1986,2036,2086,2137,2187,2237,2288,2338,2388,2439,2489,2539,2590,2640,2690,2741,2791,2841,2892,2942,2992,3043,3093,3144,3194,3244,3295,3345,3395,3446,3496,3547,3597,3648,3698,3748,3799,3849,3900,3950,4001,4051,4101,4152,4202,4253,4303,4354,4404,4455,4505,4556,4606,4657,4707,4758,4808,4859,4910,4960,5011,5061,5112,5162,5213,5264,5314,5365,5415,5466,5517,5567,5618,5668,5719,5770,5820,5871,5922,5972,6023,6074,6124,6175,6226,6277,6327,6378,6429,6480,6530,6581,6632,6683,6733,6784,6835,6886,6937,6988,7038,7089,7140,7191,7242,7293,7344,7395,7445,7496,7547,7598,7649,7700,7751,7802,7853,7904,7955,8006,8057,8108,8159,8210,8261,8312,8363,8414,8466,8517,8568,8619,8670,8721,8772,8824,8875,8926,8977,9028,9080,9131,9182,9233,9285,9336,9387,9438,9490,9541,9592,9644,9695,9747,9798,9849,9901,9952,10004,10055,10106,10158,10209,10261,10312,10364,10415,10467,10519,10570,10622,10673,10725,10777,10828,10880,10931,10983,11035,11086,11138,11190,11242,11293,11345,11397,11449,11501,11552,11604,11656,11708,11760,11812,11864,11916,11967,12019,12071,12123,12175,12227,12279,12331,12383,12436,12488,12540,12592,12644,12696,12748,12800,12853,12905,12957,13009,13062,13114,13166,13218,13271,13323,13375,13428,13480,13533,13585,13637,13690,13742,13795,13847,13900,13952,14005,14057,14110,14163,14215,14268,14321,14373,14426,14479,14531,14584,14637,14690,14743,14795,14848,14901,14954,15007,15060,15113,15166,15219,15272,15325,15378,15431,15484,15537,15590,15643,15696,15749,15802,15856,15909,15962,16015,16069,16122,16175,16229,16282,16335,16389,16442,16496,16549,16603,16656,16710,16763,16817,16870,16924,16977,17031,17085,17138,17192,17246,17300,17353,17407,17461,17515,17569,17623,17677,17731,17784,17838,17892,17946,18001,18055,18109,18163,18217,18271,18325,18380,18434,18488,18542,18597,18651,18705,18760,18814,18868,18923,18977,19032,19086,19141,19195,19250,19305,19359,19414,19469,19523,19578,19633,19688,19742,19797,19852,19907,19962,20017,20072,20127,20182,20237,20292,20347,20402,20457,20513,20568,20623,20678,20734,20789,20844,20900,20955,21010,21066,21121,21177,21232,21288,21343,21399,21455,21510,21566,21622,21678,21733,21789,21845,21901,21957,22013,22069,22125,22181,22237,22293,22349,22405,22461,22517,22573,22630,22686,22742,22799,22855,22911,22968,23024,23081,23137,23194,23250,23307,23364,23420,23477,23534,23591,23647,23704,23761,23818,23875,23932,23989,24046,24103,24160,24217,24274,24331,24389,24446,24503,24560,24618,24675,24732,24790,24847,24905,24962,25020,25078,25135,25193,25251,25308,25366,25424,25482,25540,25598,25656,25714,25772,25830,25888,25946,26004,26062,26120,26179,26237,26295,26354,26412,26471,26529,26588,26646,26705,26763,26822,26881,26940,26998,27057,27116,27175,27234,27293,27352,27411,27470,27529,27588,27647,27707,27766,27825,27884,27944,28003,28063,28122,28182,28241,28301,28361,28420,28480,28540,28600,28660,28719,28779,28839,28899,28959,29020,29080,29140,29200,29260,29321,29381,29441,29502,29562,29623,29683,29744,29805,29865,29926,29987,30048,30108,30169,30230,30291,30352,30413,30474,30536,30597,30658,30719,30781,30842,30904,30965,31026,31088,31150,31211,31273,31335,31396,31458,31520,31582,31644,31706,31768,31830,31892,31955,32017,32079,32141,32204,32266,32329,32391,32454,32516,32579,32642,32705,32767,32830,32893,32956,33019,33082,33145,33208,33272,33335,33398,33461,33525,33588,33652,33715,33779,33843,33906,33970,34034,34098,34162,34225,34289,34354,34418,34482,34546,34610,34675,34739,34803,34868,34932,34997,35062,35126,35191,35256,35321,35385,35450,35515,35580,35646,35711,35776,35841,35907,35972,36037,36103,36168,36234,36300,36365,36431,36497,36563,36629,36695,36761,36827,36893,36959,37026,37092,37158,37225,37291,37358,37425,37491,37558,37625,37692,37759,37826,37893,37960,38027,38094,38161,38229,38296,38364,38431,38499,38566,38634,38702,38770,38837,38905,38973,39042,39110,39178,39246,39314,39383,39451,39520,39588,39657,39726,39794,39863,39932,40001,40070,40139,40208,40278,40347,40416,40486,40555,40625,40694,40764,40834,40904,40973,41043,41113,41184,41254,41324,41394,41465,41535,41605,41676,41747,41817,41888,41959,42030,42101,42172,42243,42314,42385,42457,42528,42600,42671,42743,42814,42886,42958,43030,43102,43174,43246,43318,43390,43463,43535,43608,43680,43753,43826,43898,43971,44044,44117,44190,44263,44337,44410,44483,44557,44630,44704,44778,44851,44925,44999,45073,45147,45221,45296,45370,45444,45519,45593,45668,45743,45818,45892,45967,46042,46118,46193,46268,46343,46419,46494,46570,46646,46721,46797,46873,46949,47025,47102,47178,47254,47331,47407,47484,47560,47637,47714,47791,47868,47945,48022,48100,48177,48255,48332,48410,48488,48565,48643,48721,48799,48878,48956,49034,49113,49191,49270,49349,49427,49506,49585,49664,49744,49823,49902,49982,50061,50141,50221,50300,50380,50460,50540,50621,50701,50781,50862,50942,51023,51104,51185,51266,51347,51428,51509,51591,51672,51754,51835,51917,51999,52081,52163,52245,52327,52410,52492,52575,52657,52740,52823,52906,52989,53072,53156,53239,53322,53406,53490,53574,53657,53741,53826,53910,53994,54079,54163,54248,54333,54417,54502,54587,54673,54758,54843,54929,55015,55100,55186,55272,55358,55444,55531,55617,55704,55790,55877,55964,56051,56138,56225,56312,56400,56487,56575,56663,56751,56839,56927,57015,57104,57192,57281,57369,57458,57547,57636,57725,57815,57904,57994,58083,58173,58263,58353,58443,58534,58624,58715,58805,58896,58987,59078,59169,59261,59352,59444,59535,59627,59719,59811,59903,59996,60088,60181,60273,60366,60459,60552,60646,60739,60833,60926,61020,61114,61208,61302,61396,61491,61585,61680,61775,61870,61965,62060,62156,62251,62347,62443,62539,62635,62731,62828,62924,63021,63118,63215,63312,63409,63506,63604,63702,63799,63897,63996,64094,64192,64291,64389,64488,64587,64687,64786,64885,64985,65085,65185,65285,65385,65485,65586,65686,65787,65888,65989,66091,66192,66294,66396,66498,66600,66702,66804,66907,67010,67113,67216,67319,67422,67526,67629,67733,67837,67942,68046,68151,68255,68360,68465,68570,68676,68781,68887,68993,69099,69205,69312,69418,69525,69632,69739,69846,69954,70061,70169,70277,70385,70494,70602,70711,70820,70929,71038,71147,71257,71367,71477,71587,71697,71808,71918,72029,72140,72252,72363,72475,72587,72699,72811,72923,73036,73149,73262,73375,73488,73602,73715,73829,73944,74058,74172,74287,74402,74517,74633,74748,74864,74980,75096,75213,75329,75446,75563,75680,75797,75915,76033,76151,76269,76388,76506,76625,76744,76864,76983,77103,77223,77343,77463,77584,77705,77826,77947,78068,78190,78312,78434,78557,78679,78802,78925,79048,79172,79296,79420,79544,79668,79793,79918,80043,80168,80294,80420,80546,80672,80799,80925,81053,81180,81307,81435,81563,81691,81820,81949,82078,82207,82336,82466,82596,82726,82857,82987,83118,83250,83381,83513,83645,83777,83910,84043,84176,84309,84443,84576,84710,84845,84980,85114,85250,85385,85521,85657,85793,85930,86066,86204,86341,86479,86616,86755,86893,87032,87171,87310,87450,87590,87730,87871,88011,88152,88294,88435,88577,88720,88862,89005,89148,89292,89435,89579,89724,89868,90013,90158,90304,90450,90596,90742,90889,91036,91184,91332,91480,91628,91777,91926,92075,92225,92375,92525,92675,92826,92978,93129,93281,93434,93586,93739,93892,94046,94200,94354,94509,94664,94819,94975,95131,95287,95444,95601,95758,95916,96074,96233,96391,96551,96710,96870,97030,97191,97352,97513,97675,97837,98e3,98163,98326,98489,98653,98818,98982,99148,99313,99479,99645,99812,99979,100146,100314,100482,100651,100820,100990,101159,101330,101500,101671,101843,102015,102187,102360,102533,102706,102880,103054,103229,103404,103580,103756,103933,104109,104287,104465,104643,104821,105e3,105180,105360,105540,105721,105902,106084,106266,106449,106632,106816,107e3,107184,107369,107555,107741,107927,108114,108301,108489,108677,108866,109055,109245,109435,109626,109817,110008,110200,110393,110586,110780,110974,111169,111364,111560,111756,111952,112150,112347,112546,112744,112944,113143,113344,113545,113746,113948,114151,114354,114557,114761,114966,115171,115377,115583,115790,115998,116206,116414,116623,116833,117044,117254,117466,117678,117891,118104,118318,118532,118747,118963,119179,119396,119613,119831,120050,120269,120489,120709,120930,121152,121374,121597,121821,122045,122270,122496,122722,122949,123176,123404,123633,123863,124093,124324,124555,124787,125020,125254,125488,125723,125959,126195,126432,126669,126908,127147,127387,127627,127869,128111,128353,128597,128841,129086,129332,129578,129825,130073,130322,130571,130821,131072,131324,131576,131830,132084,132339,132594,132851,133108,133366,133625,133884,134145,134406,134668,134931,135195,135459,135725,135991,136258,136526,136795,137065,137335,137607,137879,138152,138426,138701,138977,139254,139532,139810,140090,140370,140651,140934,141217,141501,141786,142072,142359,142647,142936,143226,143517,143808,144101,144395,144690,144986,145282,145580,145879,146179,146480,146782,147084,147388,147693,148e3,148307,148615,148924,149235,149546,149859,150172,150487,150803,151120,151438,151757,152077,152399,152722,153045,153370,153697,154024,154352,154682,155013,155345,155678,156013,156349,156686,157024,157363,157704,158046,158389,158734,159079,159427,159775,160125,160476,160828,161182,161537,161893,162251,162610,162970,163332,163695,164060,164426,164793,165162,165532,165904,166277,166651,167027,167405,167784,168164,168546,168930,169315,169701,170089,170479,170870,171263,171657,172053,172451,172850,173251,173653,174057,174463,174870,175279,175690,176102,176516,176932,177349,177769,178190,178612,179037,179463,179891,180321,180753,181186,181622,182059,182498,182939,183382,183827,184274,184722,185173,185625,186080,186536,186995,187455,187918,188382,188849,189318,189789,190261,190736,191213,191693,192174,192658,193143,193631,194122,194614,195109,195606,196105,196606,197110,197616,198125,198636,199149,199664,200182,200703,201226,201751,202279,202809,203342,203878,204416,204956,205500,206045,206594,207145,207699,208255,208815,209376,209941,210509,211079,211652,212228,212807,213389,213973,214561,215151,215745,216341,216941,217544,218149,218758,219370,219985,220603,221225,221849,222477,223108,223743,224381,225022,225666,226314,226966,227621,228279,228941,229606,230275,230948,231624,232304,232988,233676,234367,235062,235761,236463,237170,237881,238595,239314,240036,240763,241493,242228,242967,243711,244458,245210,245966,246727,247492,248261,249035,249813,250596,251384,252176,252973,253774,254581,255392,256208,257029,257855,258686,259522,260363,261209,262060,262917,263779,264646,265519,266397,267280,268169,269064,269965,270871,271782,272700,273624,274553,275489,276430,277378,278332,279292,280258,281231,282210,283195,284188,285186,286192,287204,288223,289249,290282,291322,292369,293423,294485,295554,296630,297714,298805,299904,301011,302126,303248,304379,305517,306664,307819,308983,310154,311335,312524,313721,314928,316143,317368,318601,319844,321097,322358,323629,324910,326201,327502,328812,330133,331464,332805,334157,335519,336892,338276,339671,341078,342495,343924,345364,346816,348280,349756,351244,352744,354257,355783,357321,358872,360436,362013,363604,365208,366826,368459,370105,371765,373440,375130,376835,378555,380290,382040,383807,385589,387387,389202,391034,392882,394747,396630,398530,400448,402384,404338,406311,408303,410314,412344,414395,416465,418555,420666,422798,424951,427125,429321,431540,433781,436045,438332,440643,442978,445337,447720,450129,452564,455024,457511,460024,462565,465133,467730,470355,473009,475692,478406,481150,483925,486732,489571,492443,495348,498287,501261,504269,507313,510394,513512,516667,519861,523094,526366,529680,533034,536431,539870,543354,546881,550455,554074,557741,561456,565221,569035,572901,576818,580789,584815,588896,593033,597229,601483,605798,610174,614613,619117,623686,628323,633028,637803,642651,647572,652568,657640,662792,668024,673338,678737,684223,689797,695462,701219,707072,713023,719074,725227,731486,737853,744331,750922,757631,764460,771411,778490,785699,793041,800521,808143,815910,823827,831898,840127,848520,857081,865817,874730,883829,893117,902602,912289,922186,932298,942633,953199,964003,975054,986361,997931,1009774,1021901,1034322,1047046,1060087,1073455,1087164,1101225,1115654,1130465,1145673,1161294,1177345,1193846,1210813,1228269,1246234,1264730,1283783,1303416,1323658,1344537,1366084,1388330,1411312,1435065,1459630,1485049,1511367,1538632,1566898,1596220,1626658,1658278,1691149,1725348,1760956,1798063,1836758,1877161,1919378,1963536,2009771,2058233,2109087,2162516,2218719,2277919,2340362,2406322,2476104,2550052,2628549,2712030,2800983,2895966,2997613,3106651,3223918,3350381,3487165,3635590,3797206,3973855,4167737,4381502,4618375,4882318,5178251,5512368,5892567,6329090,6835455,7429880,8137527,8994149,10052327,11392683,13145455,15535599,18988036,24413316,34178904,56965752,170910304]),Zn=new Uint32Array([0,333772,667544,1001315,1335086,1668857,2002626,2336395,2670163,3003929,3337694,3671457,4005219,4338979,4672736,5006492,5340245,5673995,6007743,6341488,6675230,7008968,7342704,7676435,8010164,8343888,8677609,9011325,9345037,9678744,10012447,10346145,10679838,11013526,11347209,11680887,12014558,12348225,12681885,13015539,13349187,13682829,14016464,14350092,14683714,15017328,15350936,15684536,16018129,16351714,16685291,17018860,17352422,17685974,18019518,18353054,18686582,19020100,19353610,19687110,20020600,20354080,20687552,21021014,21354466,21687906,22021338,22354758,22688168,23021568,23354956,23688332,24021698,24355052,24688396,25021726,25355046,25688352,26021648,26354930,26688200,27021456,27354702,27687932,28021150,28354356,28687548,29020724,29353888,29687038,30020174,30353296,30686404,31019496,31352574,31685636,32018684,32351718,32684734,33017736,33350722,33683692,34016648,34349584,34682508,35015412,35348300,35681172,36014028,36346868,36679688,37012492,37345276,37678044,38010792,38343524,38676240,39008936,39341612,39674272,40006912,40339532,40672132,41004716,41337276,41669820,42002344,42334848,42667332,42999796,43332236,43664660,43997060,44329444,44661800,44994140,45326456,45658752,45991028,46323280,46655512,46987720,47319908,47652072,47984212,48316332,48648428,48980500,49312548,49644576,49976580,50308556,50640512,50972444,51304352,51636236,51968096,52299928,52631740,52963524,53295284,53627020,53958728,54290412,54622068,54953704,55285308,55616888,55948444,56279972,56611472,56942948,57274396,57605816,57937212,58268576,58599916,58931228,59262512,59593768,59924992,60256192,60587364,60918508,61249620,61580704,61911760,62242788,62573788,62904756,63235692,63566604,63897480,64228332,64559148,64889940,65220696,65551424,65882120,66212788,66543420,66874024,67204600,67535136,67865648,68196120,68526568,68856984,69187360,69517712,69848024,70178304,70508560,70838776,71168960,71499112,71829224,72159312,72489360,72819376,73149360,73479304,73809216,74139096,74468936,74798744,75128520,75458264,75787968,76117632,76447264,76776864,77106424,77435952,77765440,78094888,78424304,78753688,79083032,79412336,79741608,80070840,80400032,80729192,81058312,81387392,81716432,82045440,82374408,82703336,83032224,83361080,83689896,84018664,84347400,84676096,85004760,85333376,85661952,85990488,86318984,86647448,86975864,87304240,87632576,87960872,88289128,88617344,88945520,89273648,89601736,89929792,90257792,90585760,90913688,91241568,91569408,91897200,92224960,92552672,92880336,93207968,93535552,93863088,94190584,94518040,94845448,95172816,95500136,95827416,96154648,96481832,96808976,97136080,97463136,97790144,98117112,98444032,98770904,99097736,99424520,99751256,100077944,100404592,100731192,101057744,101384248,101710712,102037128,102363488,102689808,103016080,103342312,103668488,103994616,104320696,104646736,104972720,105298656,105624552,105950392,106276184,106601928,106927624,107253272,107578872,107904416,108229920,108555368,108880768,109206120,109531416,109856664,110181872,110507016,110832120,111157168,111482168,111807112,112132008,112456856,112781648,113106392,113431080,113755720,114080312,114404848,114729328,115053760,115378136,115702464,116026744,116350960,116675128,116999248,117323312,117647320,117971272,118295176,118619024,118942816,119266560,119590248,119913880,120237456,120560984,120884456,121207864,121531224,121854528,122177784,122500976,122824112,123147200,123470224,123793200,124116120,124438976,124761784,125084528,125407224,125729856,126052432,126374960,126697424,127019832,127342184,127664472,127986712,128308888,128631008,128953072,129275080,129597024,129918912,130240744,130562520,130884232,131205888,131527480,131849016,132170496,132491912,132813272,133134576,133455816,133776992,134098120,134419184,134740176,135061120,135382e3,135702816,136023584,136344272,136664912,136985488,137306016,137626464,137946864,138267184,138587456,138907664,139227808,139547904,139867920,140187888,140507776,140827616,141147392,141467104,141786752,142106336,142425856,142745312,143064720,143384048,143703312,144022512,144341664,144660736,144979744,145298704,145617584,145936400,146255168,146573856,146892480,147211040,147529536,147847968,148166336,148484640,148802880,149121056,149439152,149757200,150075168,150393072,150710912,151028688,151346400,151664048,151981616,152299136,152616576,152933952,153251264,153568496,153885680,154202784,154519824,154836784,155153696,155470528,155787296,156104e3,156420624,156737200,157053696,157370112,157686480,158002768,158318976,158635136,158951216,159267232,159583168,159899040,160214848,160530592,160846256,161161840,161477376,161792832,162108208,162423520,162738768,163053952,163369040,163684080,163999040,164313936,164628752,164943504,165258176,165572784,165887312,166201776,166516160,166830480,167144736,167458912,167773008,168087040,168400992,168714880,169028688,169342432,169656096,169969696,170283216,170596672,170910032,171223344,171536576,171849728,172162800,172475808,172788736,173101600,173414384,173727104,174039728,174352288,174664784,174977200,175289536,175601792,175913984,176226096,176538144,176850096,177161984,177473792,177785536,178097200,178408784,178720288,179031728,179343088,179654368,179965568,180276704,180587744,180898720,181209616,181520448,181831184,182141856,182452448,182762960,183073408,183383760,183694048,184004240,184314368,184624416,184934400,185244288,185554096,185863840,186173504,186483072,186792576,187102e3,187411344,187720608,188029808,188338912,188647936,188956896,189265760,189574560,189883264,190191904,190500448,190808928,191117312,191425632,191733872,192042016,192350096,192658096,192966e3,193273840,193581584,193889264,194196848,194504352,194811792,195119136,195426400,195733584,196040688,196347712,196654656,196961520,197268304,197574992,197881616,198188144,198494592,198800960,199107248,199413456,199719584,200025616,200331584,200637456,200943248,201248960,201554576,201860128,202165584,202470960,202776256,203081456,203386592,203691632,203996592,204301472,204606256,204910976,205215600,205520144,205824592,206128960,206433248,206737456,207041584,207345616,207649568,207953424,208257216,208560912,208864512,209168048,209471488,209774832,210078112,210381296,210684384,210987408,211290336,211593184,211895936,212198608,212501184,212803680,213106096,213408432,213710672,214012816,214314880,214616864,214918768,215220576,215522288,215823920,216125472,216426928,216728304,217029584,217330784,217631904,217932928,218233856,218534704,218835472,219136144,219436720,219737216,220037632,220337952,220638192,220938336,221238384,221538352,221838240,222138032,222437728,222737344,223036880,223336304,223635664,223934912,224234096,224533168,224832160,225131072,225429872,225728608,226027232,226325776,226624240,226922608,227220880,227519056,227817152,228115168,228413088,228710912,229008640,229306288,229603840,229901312,230198688,230495968,230793152,231090256,231387280,231684192,231981024,232277760,232574416,232870960,233167440,233463808,233760096,234056288,234352384,234648384,234944304,235240128,235535872,235831504,236127056,236422512,236717888,237013152,237308336,237603424,237898416,238193328,238488144,238782864,239077488,239372016,239666464,239960816,240255072,240549232,240843312,241137280,241431168,241724960,242018656,242312256,242605776,242899200,243192512,243485744,243778896,244071936,244364880,244657744,244950496,245243168,245535744,245828224,246120608,246412912,246705104,246997216,247289216,247581136,247872960,248164688,248456320,248747856,249039296,249330640,249621904,249913056,250204128,250495088,250785968,251076736,251367424,251658016,251948512,252238912,252529200,252819408,253109520,253399536,253689456,253979280,254269008,254558640,254848176,255137632,255426976,255716224,256005376,256294432,256583392,256872256,257161024,257449696,257738272,258026752,258315136,258603424,258891600,259179696,259467696,259755600,260043392,260331104,260618704,260906224,261193632,261480960,261768176,262055296,262342320,262629248,262916080,263202816,263489456,263776e3,264062432,264348784,264635024,264921168,265207216,265493168,265779024,266064784,266350448,266636e3,266921472,267206832,267492096,267777264,268062336,268347312,268632192,268916960,269201632,269486208,269770688,270055072,270339360,270623552,270907616,271191616,271475488,271759296,272042976,272326560,272610048,272893440,273176736,273459936,273743040,274026048,274308928,274591744,274874432,275157024,275439520,275721920,276004224,276286432,276568512,276850528,277132416,277414240,277695936,277977536,278259040,278540448,278821728,279102944,279384032,279665056,279945952,280226752,280507456,280788064,281068544,281348960,281629248,281909472,282189568,282469568,282749440,283029248,283308960,283588544,283868032,284147424,284426720,284705920,284985024,285264e3,285542912,285821696,286100384,286378976,286657440,286935840,287214112,287492320,287770400,288048384,288326240,288604032,288881696,289159264,289436768,289714112,289991392,290268576,290545632,290822592,291099456,291376224,291652896,291929440,292205888,292482272,292758528,293034656,293310720,293586656,293862496,294138240,294413888,294689440,294964864,295240192,295515424,295790560,296065600,296340512,296615360,296890080,297164704,297439200,297713632,297987936,298262144,298536256,298810240,299084160,299357952,299631648,299905248,300178720,300452128,300725408,300998592,301271680,301544640,301817536,302090304,302362976,302635520,302908e3,303180352,303452608,303724768,303996800,304268768,304540608,304812320,305083968,305355520,305626944,305898272,306169472,306440608,306711616,306982528,307253344,307524064,307794656,308065152,308335552,308605856,308876032,309146112,309416096,309685984,309955744,310225408,310494976,310764448,311033824,311303072,311572224,311841280,312110208,312379040,312647776,312916416,313184960,313453376,313721696,313989920,314258016,314526016,314793920,315061728,315329408,315597024,315864512,316131872,316399168,316666336,316933408,317200384,317467232,317733984,318000640,318267200,318533632,318799968,319066208,319332352,319598368,319864288,320130112,320395808,320661408,320926912,321192320,321457632,321722816,321987904,322252864,322517760,322782528,323047200,323311744,323576192,323840544,324104800,324368928,324632992,324896928,325160736,325424448,325688096,325951584,326215008,326478304,326741504,327004608,327267584,327530464,327793248,328055904,328318496,328580960,328843296,329105568,329367712,329629760,329891680,330153536,330415264,330676864,330938400,331199808,331461120,331722304,331983392,332244384,332505280,332766048,333026752,333287296,333547776,333808128,334068384,334328544,334588576,334848512,335108352,335368064,335627712,335887200,336146624,336405920,336665120,336924224,337183200,337442112,337700864,337959552,338218112,338476576,338734944,338993184,339251328,339509376,339767296,340025120,340282848,340540480,340797984,341055392,341312704,341569888,341826976,342083968,342340832,342597600,342854272,343110848,343367296,343623648,343879904,344136032,344392064,344648e3,344903808,345159520,345415136,345670656,345926048,346181344,346436512,346691616,346946592,347201440,347456224,347710880,347965440,348219872,348474208,348728448,348982592,349236608,349490528,349744320,349998048,350251648,350505152,350758528,351011808,351264992,351518048,351771040,352023872,352276640,352529280,352781824,353034272,353286592,353538816,353790944,354042944,354294880,354546656,354798368,355049952,355301440,355552800,355804096,356055264,356306304,356557280,356808128,357058848,357309504,357560032,357810464,358060768,358311008,358561088,358811104,359060992,359310784,359560480,359810048,360059520,360308896,360558144,360807296,361056352,361305312,361554144,361802880,362051488,362300032,362548448,362796736,363044960,363293056,363541024,363788928,364036704,364284384,364531936,364779392,365026752,365274016,365521152,365768192,366015136,366261952,366508672,366755296,367001792,367248192,367494496,367740704,367986784,368232768,368478656,368724416,368970080,369215648,369461088,369706432,369951680,370196800,370441824,370686752,370931584,371176288,371420896,371665408,371909792,372154080,372398272,372642336,372886304,373130176,373373952,373617600,373861152,374104608,374347936,374591168,374834304,375077312,375320224,375563040,375805760,376048352,376290848,376533248,376775520,377017696,377259776,377501728,377743584,377985344,378227008,378468544,378709984,378951328,379192544,379433664,379674688,379915584,380156416,380397088,380637696,380878176,381118560,381358848,381599040,381839104,382079072,382318912,382558656,382798304,383037856,383277280,383516640,383755840,383994976,384233984,384472896,384711712,384950400,385188992,385427488,385665888,385904160,386142336,386380384,386618368,386856224,387093984,387331616,387569152,387806592,388043936,388281152,388518272,388755296,388992224,389229024,389465728,389702336,389938816,390175200,390411488,390647680,390883744,391119712,391355584,391591328,391826976,392062528,392297984,392533312,392768544,393003680,393238720,393473632,393708448,393943168,394177760,394412256,394646656,394880960,395115136,395349216,395583200,395817088,396050848,396284512,396518080,396751520,396984864,397218112,397451264,397684288,397917248,398150080,398382784,398615424,398847936,399080320,399312640,399544832,399776928,400008928,400240832,400472608,400704288,400935872,401167328,401398720,401629984,401861120,402092192,402323136,402553984,402784736,403015360,403245888,403476320,403706656,403936896,404167008,404397024,404626944,404856736,405086432,405316032,405545536,405774912,406004224,406233408,406462464,406691456,406920320,407149088,407377760,407606336,407834784,408063136,408291392,408519520,408747584,408975520,409203360,409431072,409658720,409886240,410113664,410340992,410568192,410795296,411022304,411249216,411476032,411702720,411929312,412155808,412382176,412608480,412834656,413060736,413286720,413512576,413738336,413964e3,414189568,414415040,414640384,414865632,415090784,415315840,415540800,415765632,415990368,416215008,416439552,416663968,416888288,417112512,417336640,417560672,417784576,418008384,418232096,418455712,418679200,418902624,419125920,419349120,419572192,419795200,420018080,420240864,420463552,420686144,420908608,421130976,421353280,421575424,421797504,422019488,422241344,422463104,422684768,422906336,423127776,423349120,423570400,423791520,424012576,424233536,424454368,424675104,424895744,425116288,425336736,425557056,425777280,425997408,426217440,426437376,426657184,426876928,427096544,427316064,427535488,427754784,427974016,428193120,428412128,428631040,428849856,429068544,429287168,429505664,429724064,429942368,430160576,430378656,430596672,430814560,431032352,431250048,431467616,431685120,431902496,432119808,432336992,432554080,432771040,432987936,433204736,433421408,433637984,433854464,434070848,434287104,434503296,434719360,434935360,435151232,435367008,435582656,435798240,436013696,436229088,436444352,436659520,436874592,437089568,437304416,437519200,437733856,437948416,438162880,438377248,438591520,438805696,439019744,439233728,439447584,439661344,439875008,440088576,440302048,440515392,440728672,440941824,441154880,441367872,441580736,441793472,442006144,442218720,442431168,442643552,442855808,443067968,443280032,443492e3,443703872,443915648,444127296,444338880,444550336,444761696,444972992,445184160,445395232,445606176,445817056,446027840,446238496,446449088,446659552,446869920,447080192,447290400,447500448,447710432,447920320,448130112,448339776,448549376,448758848,448968224,449177536,449386720,449595808,449804800,450013664,450222464,450431168,450639776,450848256,451056640,451264960,451473152,451681248,451889248,452097152,452304960,452512672,452720288,452927808,453135232,453342528,453549760,453756864,453963904,454170816,454377632,454584384,454791008,454997536,455203968,455410304,455616544,455822688,456028704,456234656,456440512,456646240,456851904,457057472,457262912,457468256,457673536,457878688,458083744,458288736,458493600,458698368,458903040,459107616,459312096,459516480,459720768,459924960,460129056,460333056,460536960,460740736,460944448,461148064,461351584,461554976,461758304,461961536,462164640,462367680,462570592,462773440,462976160,463178816,463381344,463583776,463786144,463988384,464190560,464392608,464594560,464796448,464998208,465199872,465401472,465602944,465804320,466005600,466206816,466407904,466608896,466809824,467010624,467211328,467411936,467612480,467812896,468013216,468213440,468413600,468613632,468813568,469013440,469213184,469412832,469612416,469811872,470011232,470210528,470409696,470608800,470807776,471006688,471205472,471404192,471602784,471801312,471999712,472198048,472396288,472594400,472792448,472990400,473188256,473385984,473583648,473781216,473978688,474176064,474373344,474570528,474767616,474964608,475161504,475358336,475555040,475751648,475948192,476144608,476340928,476537184,476733312,476929376,477125344,477321184,477516960,477712640,477908224,478103712,478299104,478494400,478689600,478884704,479079744,479274656,479469504,479664224,479858880,480053408,480247872,480442240,480636512,480830656,481024736,481218752,481412640,481606432,481800128,481993760,482187264,482380704,482574016,482767264,482960416,483153472,483346432,483539296,483732064,483924768,484117344,484309856,484502240,484694560,484886784,485078912,485270944,485462880,485654720,485846464,486038144,486229696,486421184,486612576,486803840,486995040,487186176,487377184,487568096,487758912,487949664,488140320,488330880,488521312,488711712,488901984,489092160,489282240,489472256,489662176,489851968,490041696,490231328,490420896,490610336,490799712,490988960,491178144,491367232,491556224,491745120,491933920,492122656,492311264,492499808,492688256,492876608,493064864,493253056,493441120,493629120,493817024,494004832,494192544,494380160,494567712,494755136,494942496,495129760,495316928,495504e3,495691008,495877888,496064704,496251424,496438048,496624608,496811040,496997408,497183680,497369856,497555936,497741920,497927840,498113632,498299360,498484992,498670560,498856e3,499041376,499226656,499411840,499596928,499781920,499966848,500151680,500336416,500521056,500705600,500890080,501074464,501258752,501442944,501627040,501811072,501995008,502178848,502362592,502546240,502729824,502913312,503096704,50328e4,503463232,503646368,503829408,504012352,504195200,504377984,504560672,504743264,504925760,505108192,505290496,505472736,505654912,505836960,506018944,506200832,506382624,506564320,506745952,506927488,507108928,507290272,507471552,507652736,507833824,508014816,508195744,508376576,508557312,508737952,508918528,509099008,509279392,509459680,509639904,509820032,510000064,51018e4,510359872,510539648,510719328,510898944,511078432,511257856,511437216,511616448,511795616,511974688,512153664,512332576,512511392,512690112,512868768,513047296,513225792,513404160,513582432,513760640,513938784,514116800,514294752,514472608,514650368,514828064,515005664,515183168,515360608,515537952,515715200,515892352,516069440,516246432,516423328,516600160,516776896,516953536,517130112,517306592,517482976,517659264,517835488,518011616,518187680,518363648,518539520,518715296,518891008,519066624,519242144,519417600,519592960,519768256,519943424,520118528,520293568,520468480,520643328,520818112,520992800,521167392,521341888,521516320,521690656,521864896,522039072,522213152,522387168,522561056,522734912,522908640,523082304,523255872,523429376,523602784,523776096,523949312,524122464,524295552,524468512,524641440,524814240,524986976,525159616,525332192,525504640,525677056,525849344,526021568,526193728,526365792,526537760,526709632,526881440,527053152,527224800,527396352,527567840,527739200,527910528,528081728,528252864,528423936,528594880,528765760,528936576,529107296,529277920,529448480,529618944,529789344,529959648,530129856,5303e5,530470048,53064e4,530809888,530979712,531149440,531319072,531488608,531658080,531827488,531996800,532166016,532335168,532504224,532673184,532842080,533010912,533179616,533348288,533516832,533685312,533853728,534022048,534190272,534358432,534526496,534694496,534862400,535030240,535197984,535365632,535533216,535700704,535868128,536035456,536202720,536369888,536536992,536704e3,536870912]);var Pr=536870912,Et=1073741824,Ht=2147483648,Wa=3221225472;function cr(e,t){if(t=t>>>0,t<512)return 2048;let n=(e>>>0<<3)/(t>>>8),r=Math.floor(n)>>>0;return r<=2048?r:2048}function At(e,t,n,r){let a=n-e|0,o=r-t|0;return a===0&&o===0?0:a>=0?o>=0?a>o?Zn[cr(o,a)]>>>0:Et-1-Zn[cr(a,o)]>>>0:(o=-o,a>o?-Zn[cr(o,a)]>>>0:Wa+Zn[cr(a,o)]>>>0):(a=-a,o>=0?a>o?Ht-1-Zn[cr(o,a)]>>>0:Et+Zn[cr(a,o)]>>>0:(o=-o,a>o?Ht+Zn[cr(o,a)]>>>0:Wa-1-Zn[cr(a,o)]>>>0))}var ws=[0,8,109,220,222,241,149,107,75,248,254,140,16,66,74,21,211,47,80,242,154,27,205,128,161,89,77,36,95,110,85,48,212,140,211,249,22,79,200,50,28,188,52,140,202,120,68,145,62,70,184,190,91,197,152,224,149,104,25,178,252,182,202,182,141,197,4,81,181,242,145,42,39,227,156,198,225,193,219,93,122,175,249,0,175,143,70,239,46,246,163,53,163,109,168,135,2,235,25,92,20,145,138,77,69,166,78,176,173,212,166,113,94,161,41,50,239,49,111,164,70,60,2,37,171,75,136,156,11,56,42,146,138,229,73,146,77,61,98,196,135,106,63,197,195,86,96,203,113,101,170,247,181,113,80,250,108,7,255,237,129,226,79,107,112,166,103,241,24,223,239,120,198,58,60,82,128,3,184,66,143,224,145,224,81,206,163,45,63,90,168,114,59,33,159,95,28,139,123,98,125,196,15,70,194,253,54,14,109,226,71,17,161,93,186,87,244,138,20,52,123,251,26,36,17,46,52,231,232,76,31,221,84,37,216,165,212,106,197,242,98,43,39,175,254,145,190,84,118,222,187,136,120,163,236,249],Jr=0,ea=0,cm=0;function q(){return ea=ea+1&255,cm++,ws[ea]}function Q1(){return Jr=Jr+1&255,ws[Jr]}function J1(){Jr=0,ea=0}function ec(e,t){Jr=e&255,ea=t&255}function tc(){return{rndIndex:Jr,prndIndex:ea}}var t7=ws.length;var zo="STBAR_SIDE";var um="ZWRkZGNjYWNjYmNiYmNkZGRkZGRlZGRkZGFjZGVkZGNhZWViX2BgYWFiYmJiYmJjYmNkYmFhYWFhYV9gYWFjYGFiYmNjZGRjY2NjZGRjY2JiX2JjYmFhYWJkYWBgYWBfYWFiYWJiYmBhYGFhYWFgX2BhYmNgYmJiYmNkY2RkZGRqamppZ2VmZmZmaGhoaWlqagNpampragNnZ2ZnaGhpamhnaGVgYWJiY2dqZ2dnZ2dnZmZlZWVlYWFiYmBkZWVlZWdnaGlpaQNoaAMDaWloZmZlZGRmZWdoZmVkYmJjYmNkZWVmZmZkZGRkYmJhY2JjYWVlZWVmZ2doaWlqagNpampqamppaGdiY2hqaGdnampqagNpampra2poZmUDamppaGZnaGVkY2BkZmhoZ2dnZ2doaGhnZWFiY2RkYWRkYGZnA2dnA2ppAwNnaGhoaGhnZmVkYmRkZWZmZWNiYmJkY2VjY2VmZWRkY2NiY2JjZGRhZGNgZ2hoZ2doampqamkDbWtpZQNpaGZmZmcDaWdoaAMDA2ttamVoawNnZ2poamoDZ2hoZGVlaGVlZmZnZ2cDZ2VkZGVlY2RjYWJiZmdmZGVnaGdoaGhoaGhoAwNoZmZmZWVjY2VlZmZlZGNiYmRlZWVkZGVlZWRkY2RjY2NkZGNmZmZkZmcDZ2doaGgDAwNqA2hjZ2doZ2dnZmdnZ2tqamoDaWoDZGYDamloZWppA2oDaWVgXl5kZGcDZ2dnZwNnZmZnZ2ZkZGJgZGJiY2RoZ2RnZwNqagNoaGhoaGhnZmZlZWVlZGVmZmZlZGFjY2JlZGVmZmVlYmRjY2NkZGRkY2JkZGhmZWdnA2tqamppA2tqampoZ2VmZ2hoAwNnamkDagNqa2pramhmZmcDampqamRlZmFjZGJlZGJnZ2dnZ2dlZGhnZmNgYGBjY2RlZ2dnZ2hnA2poA2hoaGgDaGhnZWVlZWZmZWZmZGRkYWFjZWVlZWZmZGRkZGRkYmRkZGRjZGVnZmdnaGdoagMDamlobWtqaWkDaGhnZWhoZ2ZrampqamttampqagMDaGRragNqZWVjYGBgYGJiYmdnZ2doZwNqZ2dlYmBhY2dlZGVnZ2dnZ2YDa2loZmcDaGdoA2dnZmZjZmVnZmVkZGNkZGVlZWVlZmZmZWRlZWVlZWVkZWRlZGdmZmdnZmhqampqamprbG1qa2sDZWVnZ2dmZmtqamplZ2tta2xtamZlZwNnZ2pmZ2ZjYmJgYmJiZ2dmZQNnaGhqZ2VkYmJiZGRmZmZmZ2dnZgNqaQNoaGNoamlnaGdlZmVlZWVlZWRlZGVjZWVlZmZmZWZjZWNjYmRjY2NlZGZmZmZmZ2dmA2tqampnYwNqamlpaWpoZ2VnZ2dmA2lrA2pqA2tqamtraQNnZ2hpawNoZWBjZGBgYmRnZmVkZ2hoaANnZmJiYWBjZGZmZ2RlZmZmaANqaGZnaGdnaGhnaGdlZmRkZWZmZGVjY2NlZWVmZmVmZmZmY2JjY2JjZGNkZGZnZWZnZ2ZnA2traANqZ2gDaWZlamhoZmhlZWcDaWpoZ2dnA2poZWtpaGZqaQNraGhjX19fZGRlZmdjY2ZnZ2gDZmZlYWRjYmJjZmZmZmdmZGVoA2lnZWZmZmhnaGZoZ2ZmZWZlZmZlY2NlZGRlZWZmZmdnZWVlZGRkY2JjY2NlZmZmZ2ZlZmgDamoDaGZqaWhoZGJkbGpmZ2VlZWdoAwNlZ2oDaGdkZGptA2ZmZ2htbGViYmJjaANqZ2VjY2dnaANqaGZkYmFgX15kZGZkZWZlZGZnaGZlZmRmaGdmZWVlZmVlZWdnZ2VlZGRjYmBiZWVlZWRnZWVjZGRjYmNiYmVlZmVlZmVkZmcDAwNnZGtqA2hoZ2dmZ2hoaGhnA2lrZmYDa2hoaANoZmZqam1ubW1qZWVmZWNjZmhnZmZmZ2hqa2RmZ2RjZWhiYmRkZ2dmZmZmZ2hqaWZlZWZoZ2dnZmVkZmVlZWYDaGVkY2RkY2RlZmZmZmZmZWRjYmJjY2NjZGVnZmZmZmZnaGtrZmZmZ2gDaGdmZWRmZ2hoaGcDA2dmZmZnaANoZ2dlZmdrbG5tbWxmYmNjYmFiZWdnZ2dnZ2lramoDZWRkZGRjY2NkZ2ZmZmZoA2hmaGZlZ2dnZmdmZWVmZmhnZ2hnZWVlZGVlY2RkZmZmZmVkYmNkZGRjY2JiY2VnZ2ZmZmdoA2ZnZmZpamoDaGZpA2dnZ2doA2hnaANoaWlqagNoaGloaGpobG1ta2VkZWJlYmNkY2VmZ2hpamkDZ2dnZGJiZGRmZmZmZmZnaGhoZ2doZ2dnZ2hoaGhmaGdnZ2gDAwNmZGRlY2NkZWZmZWRkY2VkYmNiYmJjYmVnZ2dnZmZoaGhmaGkDaWkDA2gDA2dnAwNoZ2dmZ2hpaWhpaWkDA2lqA2psa2hoamttA2VmZGVlZWZnZmVlZmdpaWpqaGZlZWRmZmVkZmZmZmdmZmZoaQNoZmZnA2hnaGZnA2gDA2lqaWRkZGRlZWVlZWRmZWZmZWRkZWJjZWVlY2VnZmZnZmZmaGcDamgDaGlpampqaGdnZWcDaGZoaGhqaQNpaWttbGtqaWxrAwNoaGdmZWZmZGJkZ2ZnZ2doZ2hqaGpoZWRkZWVlZmZmZmVnaGdnZ2hqa2hpaGhoamoDZ2dnaWtpaWhnZ2RkZWZmZmZnaGhnZGZkZGRjY2RkY2NlZmdlZWdoZ2ZnaGhpaWhpampqaGhoZmdnZmhoZ2hoAwNpA2xrbWxsamlpa2lmaANnZ2VlZmVkZGVnZmdnZmgDaANoaWhmZWVlZWVlZmVnZ2dnZ2hoA2tpagNnaWhoA2tnZmZoamkDaGdnZWVlZmZnZ2ZnaGVlaGRkZGVlZmViY2ZmZmZnZ2hpAwNqamkDaWhqa2tpA2ZlZWhnaGdnaGdoaGkDaGlnA2oDZwNpaWhoaGZnZmVkZGVjZ2dnZ2dmZmZoaAMDZmZlZWVlZWZlZmVmZmZmZ2dnZ2hoaWhoaGhqA2hmaGhoaGhnZ2dlZmdnZ2dnZ2hnZ2VlZmVkY2NkZWViZWJiZ2hnZ2hpamxqA2tqa2oDaGppaGZlZWdnZ2cDaWhnaGhoaWhoZ2dnaQNoaGZoZmVmZ2ZkY2VlZmRmZmVmZ2lmZ2ZmZmZmZmZlZWdoZWRlZmZnaANpZmdnaAMDaGdoZ2gDaGhnZ2dmZ2VmZmdnaGhmaGZmZWVmZWNjZWVlY2JkZWVlaGhnZ2hoamoDA2kDbGpoZ2dnaGdmZ2ZnZmgDaGcDaGkDaWkDaGgDaGhoaANlaGZlZmVlZGZlZ2ZlZWZmaGdoZ2dmZmVlZmdmZmZlZWVlZWZnA2hoaANoA2lpaWhoA2hoaGhmZ2dmZ2dnZwNoZ2doaGZjZmVkZWVkYmRkZ2RlZmdlZmhnaWsDAwMDAwNqampoaGdlZWVnZmVoA2hoZ2doA2ppAwNnZ2gDaGhmaANoZWVlY2RlZmZkZWRlZWZoaGhmZ2dmZmZmZmZmZmZlZmVlaAMDZ2hnZ2gDaQNpZ2dnaAMDA2dmZmVmZ2cDA2hoZ2dmaGZmZGRjY2NlZGNjY2VlZ2VlZWdnZ2VnamgDa2ppaWhoZ2VmZ2hnZ2doZ2dnZ2dnA2hnZmdmZmhoZmdoZ2dlZWVlZWVmZGZlZmZmZmhoaWZnZ2ZmZmZmZWVmZmdmZmZnaGhmaGdnZ2hoaGZnZmdmaGdmZ2dnZmZlZmdoaGhnZ2ZnZWVlZGJiY2NlZWNmZmZmZmdnaGgDAwNoaGlqampqagNnZmdnZ2ZmZ2kDamhnZ2dnaGdmZmdnZ2hnZmZnZ2VlZmVkZWZmZWVlZmZmZ2dnZmZnZmZlZWZlZmdnZ2dmZmdpA2lpZ2ZnZ2hoZmZmZ2dnaGdmZ2ZmZmVmZmdoaGZmZWZlZWRiY2NiYmNkZmZmZWZmZmZnaWpsa2lpamtoA2lqaQNoZmNoaANnaANpaGdoaGoDA2loZ2hnZmhmZ2ZmZmVmZWZlZWRlZWVlZWVlaGdmZmVmZWVmZWVmZ2ZlaGhnZmhoamloZ2gDaQNqaGdmA2ZmaGdmZ2dmZmdnaGdnZ2ZnZ2ZlY2VjY2JiY2RnZGZnZ2dnZ2Vpa2ppAwNpaGpqaWVmagNnZmhnZmdoaANoZmhoaWgDagNoaGdnZ2hoZmZlZWVlZWZmZWRmZWVmZmZoaGhmZmZlZWZmZ2dnZmdnZ2ZmaGdoaGhmaAMDA2kDZ2ZoZ2dnaGdnZmZnZ2ZnZ2dnZ2ZnZmZlY2RjY2NjY2JnZ2dmZmZmZmgDagNnaGhqZmhpZWdqaGdjA2cDZ2doaGgDA2hoagNpaGdnZ2dmaGdmZmVjY2VlZGZoZmVkZGVmZ2dlZmdmZmZlZWZmZmZmZGdnZ2ZnaGhoaANoaAMDaGhnaGdoZmdoZmRmZWhnaGdnZ2dnZmdmY2NlZWVkY2JkZWVmZmVnZ2dlZmZraGRkZ2toaGhoZ2RqA2dmZ2doaGdoA2lqZ2oDaWdnA2loZmZnZ2ZmZWRlZmZjZmZkZWZmZmZoZmZmZmZmZWZmZ2dnZmZnZmZmZ2hnZ2hpaWloAwNoZmdpaWdmZmdoZ2ZmZmdnaGdoaGdnZ2VmZGZmZWNjYmJiZWZnZ2ZmZmRlZmtpZmVnaGhoaGdnZmVlZWhoaGdoaGdoAwMDA2lmA2hoaGZmaGdmZmZlZWVlZGZoZmZlZmZmZmZmZWZlZmVkZWVmZ2VmZmVlZmZoZmhnZmkDAwMDZ2doZmloZmcDZ2doZ2ZnaGhoA2hnaANnZ2dkY2VmaGdlZmdlZmZmZWZnaGlqA2dkZGZoA2poaGhmZ2dmA2gDaGdnaGkDAwNoaGhoA2gDaGdoZmZmZWZnZ2ZmZmdmZ2ZnZ2dnZmYDZmZmZWVmZmdnZmVmZmdnZ2hoaGhoAwMDaGdnZ2lnaWhoZ2hoZ2doZ2hoZ2hnaANoZ2dmZWVkZmZlZGVmZmNlZ2dnZWVoA2lmZmhoZ2lqaANqA2dnZ2hpaANnZmdpaWloA2hnaGgDaANoZ2ZmZ2ZmZmZlZWRmZWhmZWdmaGdnZmhnZmVlZWZmZmZlZmZnZmdnZmdmaWdpaQNoZ2hnaWdoA2doaGhoaGhnZWdoZ2dnZ2dnZmZlZGVlZGRlZWVlZmVkaGRlZmVlZmgDA2kDaWtpaGtqA2cDa2poZ2dnZ2hoaGlqA2doZ2hoA2gDaGlnZWZnZWVmZWZlZmdmZ2hnZ2hmZmZmZmVlZWZlZWVoZ2doZ2hnZ2hoaQMDaWlnZ2cDZ2hnaGhoZ2hnZ2dnZ2dnZ2hoaGZmZGRlZWVlZWRlZGVkZWVmZmZmaGhoaWpsamptbW9vb25tam0FBm5tb21tbm1vbW5sa2xsbm5tbWxsb21tbWtrbG1ub29ta29vbW5ua2psbGlra2tqa2tsa2lubm1ubmxqbW1ta2xsbWxtbW5sbm1vb21tbGtqamptbW1rbWxqa21ra2xrA2ltbWwDamtrbGpqbG1rbW1sbm9tbA==";function fm(){let e=atob(um),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function nc(){let e=fm(),t=new Uint8Array(4096*2);for(let n=0;n<e.length;n++)t[n*2+0]=e[n],t[n*2+1]=255;return{width:128,height:32,data:t,leftOffset:0,topOffset:0}}function cc(){let e=[];for(let t=33;t<=95;t++)e.push(`STCFN${String(t).padStart(3,"0")}`);return e}function $t(e,t,n,r){let a=[],o=n;for(let i of t.toUpperCase()){let s=i.charCodeAt(0);if(s===32){o+=4;continue}if(s<33||s>95){o+=4;continue}let l=`STCFN${String(s).padStart(3,"0")}`,c=e.get(l);c?(a.push({name:l,x:o,y:r}),o+=c.width):o+=4}return a}function Ns(e,t){let n=0;for(let r of t.toUpperCase()){let a=r.charCodeAt(0);if(a===32||a<33||a>95){n+=4;continue}let o=e?.get(`STCFN${String(a).padStart(3,"0")}`);n+=o?o.width:8}return n}function ks(){let e=new Set,t=n=>{let r=n;for(let a=0;a<64;a++){if(r===0)return;let o=rt[r];e.add(`${An[o.sprite]}${String.fromCharCode(65+o.frame)}0`),r=o.nextState}};for(let n of Xe)t(n.upState),t(n.downState),t(n.readyState),t(n.atkState),t(n.flashState),n.flashState&&rt[n.flashState+1]?.sprite===rt[n.flashState].sprite&&t(n.flashState+1);return[...e]}function uc(e){if(e===0)return null;let t=rt[e];return`${An[t.sprite]}${String.fromCharCode(65+t.frame)}0`}var za=35,jo=5,Ko=3,fc=2,pm=3,mc=Ko+fc+pm,Es=Ko,Ls=Es+fc,dc=Ls+1,Ms=dc+1,Cs=jo*mc,ac=Cs+1,hm=2*za,Sm=Math.floor(za/2),oc=1*za,ic=1*za,gm=2*za,sc=20,xm=(()=>{let e=[];for(let t=0;t<jo;t++){for(let n=0;n<Ko;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e.push("STFGOD0","STFDEAD0"),e})();function pc(){let e=["STBAR","STARMS","STTPRCNT","STTMINUS","STFB0","STFDEAD0","STFGOD0"];for(let t=0;t<10;t++)e.push(`STTNUM${t}`,`STYSNUM${t}`);for(let t=2;t<=7;t++)e.push(`STGNUM${t}`);for(let t=0;t<6;t++)e.push(`STKEYS${t}`);for(let t=0;t<5;t++){for(let n=0;n<3;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e}var lc=168;function hc(e){let t=Math.max(0,Math.min(Math.trunc(e),100));return Math.min(jo-1,Math.floor((100-t)*jo/101))}function ur(e){return hc(e)*mc}function Va(e,t,n,r,a,o){let i=Math.trunc(t),s=i<0,l=Math.abs(i),c=n;do e.push({name:`${a}${l%10}`,x:c-o,y:r,sid:6}),c-=o,l=Math.floor(l/10);while(l>0);s&&a==="STTNUM"&&e.push({name:"STTMINUS",x:c-8,y:r,sid:6})}function bm(e){return e.health<=0?"STFDEAD0":e.cheatGod||e.powers[0]>0?"STFGOD0":`STFST${hc(e.health)}1`}function Sc(e={}){let t=e.random??Q1,n=1,r=0,a=0,o=-1,i=100,s=Array.from({length:9},(h,d)=>d===0||d===1);function l(h){r=0,a=0,o=-1,h?(i=h.health,s=h.weaponOwned.map(Boolean),h.health<=0?n=ac:h.cheatGod||h.powers[0]>0?n=Cs:n=ur(h.health)+1):(i=100,s=Array.from({length:9},(d,p)=>p===0||p===1),n=1)}function c(h){let d=t();if(a<10&&h.health<=0&&(a=9,n=ac,r=1),a<9&&h.bonusCount>0){let p=!1;for(let x=0;x<h.weaponOwned.length;x++){let S=!!h.weaponOwned[x];!!s[x]!==S&&(p=!0,s[x]=S)}p&&(a=8,r=hm,n=ur(h.health)+dc)}if(a<8&&h.damageCount>0&&h.attacker&&h.mo&&h.attacker!==h.mo)if(i-h.health>sc)a=8,r=ic,n=ur(h.health)+Ls;else{a=7;let p=At(h.mo.x,h.mo.y,h.attacker.x,h.attacker.y),x=h.mo.angle>>>0,S=p-x>>>0,u=S>Ht?-S>>>0:S;r=oc,n=ur(h.health),u<Pr?n+=Ms:S>Ht?n+=Es:n+=Es+1}a<7&&h.damageCount>0&&(i-h.health>sc?(a=7,r=ic,n=ur(h.health)+Ls):(a=6,r=oc,n=ur(h.health)+Ms)),a<6&&(h.attackDown?o===-1?o=gm:--o===0&&(a=5,n=ur(h.health)+Ms,r=1,o=1):o=-1),a<5&&(h.cheatGod||h.powers[0]>0)&&(a=4,n=Cs,r=1),r===0&&(n=ur(h.health)+(d>>>0)%Ko,r=Sm,a=0),r--,i=h.health}function f(){return xm[n]??"STFST01"}function m(h,d=1){return vm(h,f(),d)}return{reset:l,tick:c,faceLump:f,build:m}}function vm(e,t,n=1){let r=typeof t=="string"?t:void 0,a=typeof t=="number"?t:n,o=[];for(let m of f1(a,!0,128,32))o.push({name:zo,x:m.x,y:m.y});o.push({name:"STBAR",x:0,y:lc}),o.push({name:"STARMS",x:104,y:lc});let i=_m(e);i>=0&&Va(o,Math.max(0,Math.trunc(e.ammo[i])),44,171,"STTNUM",14),Va(o,Math.max(0,Math.trunc(e.health)),90,171,"STTNUM",14),o.push({name:"STTPRCNT",x:90,y:171}),Va(o,Math.max(0,Math.trunc(e.armorPoints)),221,171,"STTNUM",14),o.push({name:"STTPRCNT",x:221,y:171});let s=[111,123,135,111,123,135],l=[172,172,172,182,182,182];for(let m=0;m<6;m++){let h=e.weaponOwned[m+1]?"STYSNUM":"STGNUM";o.push({name:`${h}${m+2}`,x:s[m],y:l[m]})}o.push({name:r??bm(e),x:143,y:168});let c=[173,179,191,185];for(let m=0;m<4;m++)Va(o,Math.max(0,Math.trunc(e.ammo[m])),288,c[m],"STYSNUM",4),Va(o,Math.max(0,Math.trunc(e.maxAmmo[m])),314,c[m],"STYSNUM",4);let f=[171,181,191];for(let m=0;m<3;m++)e.cards[m+3]?o.push({name:`STKEYS${m+3}`,x:239,y:f[m]}):e.cards[m]&&o.push({name:`STKEYS${m}`,x:239,y:f[m]});return o}function _m(e){let t=Xe[e.readyWeapon].ammo;return t===at.am_noammo?-1:t}var gc=["Gamma correction OFF","Gamma correction level 1","Gamma correction level 2","Gamma correction level 3","Gamma correction level 4"],ym=[new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255]),new Uint8Array([2,4,5,7,8,10,11,12,14,15,16,18,19,20,21,23,24,25,26,27,29,30,31,32,33,34,36,37,38,39,40,41,42,44,45,46,47,48,49,50,51,52,54,55,56,57,58,59,60,61,62,63,64,65,66,67,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,163,164,165,166,167,168,169,170,171,172,173,174,175,175,176,177,178,179,180,181,182,183,184,185,186,186,187,188,189,190,191,192,193,194,195,196,196,197,198,199,200,201,202,203,204,205,205,206,207,208,209,210,211,212,213,214,214,215,216,217,218,219,220,221,222,222,223,224,225,226,227,228,229,230,230,231,232,233,234,235,236,237,237,238,239,240,241,242,243,244,245,245,246,247,248,249,250,251,252,252,253,254,255]),new Uint8Array([4,7,9,11,13,15,17,19,21,22,24,26,27,29,30,32,33,35,36,38,39,40,42,43,45,46,47,48,50,51,52,54,55,56,57,59,60,61,62,63,65,66,67,68,69,70,72,73,74,75,76,77,78,79,80,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,133,134,135,136,137,138,139,140,141,142,143,144,144,145,146,147,148,149,150,151,152,153,153,154,155,156,157,158,159,160,160,161,162,163,164,165,166,166,167,168,169,170,171,172,172,173,174,175,176,177,178,178,179,180,181,182,183,183,184,185,186,187,188,188,189,190,191,192,193,193,194,195,196,197,197,198,199,200,201,201,202,203,204,205,206,206,207,208,209,210,210,211,212,213,213,214,215,216,217,217,218,219,220,221,221,222,223,224,224,225,226,227,228,228,229,230,231,231,232,233,234,235,235,236,237,238,238,239,240,241,241,242,243,244,244,245,246,247,247,248,249,250,251,251,252,253,254,254,255]),new Uint8Array([8,12,16,19,22,24,27,29,31,34,36,38,40,41,43,45,47,49,50,52,53,55,57,58,60,61,63,64,65,67,68,70,71,72,74,75,76,77,79,80,81,82,84,85,86,87,88,90,91,92,93,94,95,96,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,160,160,161,162,163,164,165,165,166,167,168,169,169,170,171,172,173,173,174,175,176,176,177,178,179,180,180,181,182,183,183,184,185,186,186,187,188,189,189,190,191,192,192,193,194,195,195,196,197,197,198,199,200,200,201,202,202,203,204,205,205,206,207,207,208,209,210,210,211,212,212,213,214,214,215,216,216,217,218,219,219,220,221,221,222,223,223,224,225,225,226,227,227,228,229,229,230,231,231,232,233,233,234,235,235,236,237,237,238,238,239,240,240,241,242,242,243,244,244,245,246,246,247,247,248,249,249,250,251,251,252,253,253,254,254,255]),new Uint8Array([16,23,28,32,36,39,42,45,48,50,53,55,57,60,62,64,66,68,69,71,73,75,76,78,80,81,83,84,86,87,89,90,92,93,94,96,97,98,100,101,102,103,105,106,107,108,109,110,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,159,160,161,162,163,163,164,165,166,166,167,168,169,169,170,171,172,172,173,174,175,175,176,177,177,178,179,180,180,181,182,182,183,184,184,185,186,187,187,188,189,189,190,191,191,192,193,193,194,195,195,196,196,197,198,198,199,200,200,201,202,202,203,203,204,205,205,206,207,207,208,208,209,210,210,211,211,212,213,213,214,214,215,216,216,217,217,218,219,219,220,220,221,221,222,223,223,224,224,225,225,226,227,227,228,228,229,229,230,230,231,232,232,233,233,234,234,235,235,236,236,237,237,238,239,239,240,240,241,241,242,242,243,243,244,244,245,245,246,246,247,247,248,248,249,249,250,250,251,251,252,252,253,254,254,255,255])];function Pm(e,t=0,n=14){let r=Math.min(n,Math.floor(e.length/768)),a=Math.max(0,Math.min(4,Math.round(t))),o=ym[a],i=new Uint8Array(r*256*4);for(let s=0;s<r*256;s++)i[s*4+0]=o[e[s*3+0]],i[s*4+1]=o[e[s*3+1]],i[s*4+2]=o[e[s*3+2]],i[s*4+3]=255;return i}function xc(e,t){let n=t.lump("PLAYPAL"),r=t.lump("COLORMAP");if(n.length<14*256*3)throw new Error(`PLAYPAL too small: ${n.length}`);if(r.length<34*256)throw new Error(`COLORMAP too small: ${r.length}`);let a=e.createTexture({label:"PLAYPAL",size:[256,14],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});function o(s){let l=Pm(n,s,14);e.queue.writeTexture({texture:a},l,{bytesPerRow:256*4,rowsPerImage:14},[256,14])}o(0);let i=e.createTexture({label:"COLORMAP",size:[256,34],format:"r8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:i},r.subarray(0,34*256),{bytesPerRow:256,rowsPerImage:34},[256,34]),{paletteTex:a,colormapTex:i,setGamma:o}}var Rs=0;var Wn=2;var It=4,bt=32*65536,fr=-2147483648,ja=2147483647,ta=4*65536,Mn=41*65536;var Ka=[],na=0,Yo=0,bc=0,vc=0,_c,yc;function Pc(e,t){let n=e.blockMap;na=n.width,Yo=n.height,bc=n.originX<<16,vc=n.originY<<16,Ka=new Array(na*Yo).fill(null),_c=t.sectorAt,yc=t.subSectorAt}function Ar(e){e.flags&I.MF_NOSECTOR||(e.snext&&(e.snext.sprev=e.sprev),e.sprev?e.sprev.snext=e.snext:e.sector&&(e.sector.thingList=e.snext),e.snext=e.sprev=null,e.sector=null),e.flags&I.MF_NOBLOCKMAP||(e.bnext&&(e.bnext.bprev=e.bprev),e.bprev?e.bprev.bnext=e.bnext:e.blockIndex>=0&&(Ka[e.blockIndex]=e.bnext),e.bnext=e.bprev=null,e.blockIndex=-1)}function Vn(e){if(e.subSector=yc(e.x,e.y),!(e.flags&I.MF_NOSECTOR)){let t=_c(e.x,e.y);e.sector=t,e.sprev=null,e.snext=t.thingList,t.thingList&&(t.thingList.sprev=e),t.thingList=e}if(!(e.flags&I.MF_NOBLOCKMAP)){let t=e.x-bc>>23,n=e.y-vc>>23;if(t>=0&&t<na&&n>=0&&n<Yo){let r=n*na+t,a=Ka[r];e.bprev=null,e.bnext=a,a&&(a.bprev=e),Ka[r]=e,e.blockIndex=r}else e.bnext=e.bprev=null,e.blockIndex=-1}}function pn(e,t,n){if(e<0||t<0||e>=na||t>=Yo)return!0;let r=Ka[t*na+e];for(;r;){let a=r.bnext;if(!n(r))return!1;r=a}return!0}function hn(e,t){return e=Math.abs(e)|0,t=Math.abs(t)|0,e<t?e+t-(e>>1)|0:e+t-(t>>1)|0}function Ot(e,t,n){if(n.dx===0)return e<=n.v1x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.v1y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.v1x|0,a=t-n.v1y|0,o=K(n.dy>>16,r);return K(a,n.dx>>16)<o?0:1}function Tm(e){return{x:e.v1x,y:e.v1y,dx:e.dx,dy:e.dy}}function Xo(e,t,n){if(n.dx===0)return e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,a=t-n.y|0;if((n.dy^n.dx^r^a)&2147483648)return(n.dy^r)&2147483648?1:0;let o=K(n.dy>>8,r>>8);return K(a>>8,n.dx>>8)<o?0:1}function wc(e,t){return e===0?1:t===0?0:(t^e)<0?3:2}function zn(e){if(e.sideNum[1]===-1||!e.frontSector||!e.backSector)return{top:0,bottom:0,range:0,lowFloor:0};let t=e.frontSector,n=e.backSector,r=t.ceilingHeight<n.ceilingHeight?t.ceilingHeight:n.ceilingHeight,a,o;return t.floorHeight>n.floorHeight?(a=t.floorHeight,o=n.floorHeight):(a=n.floorHeight,o=t.floorHeight),{top:r,bottom:a,range:r-a|0,lowFloor:o}}var Zt=0,Wt=1,Vt=2,zt=3;function Mc(e,t){let n,r;switch(t.slopeType){case 0:n=e[Zt]>t.v1y?1:0,r=e[Wt]>t.v1y?1:0,t.dx<0&&(n^=1,r^=1);break;case 1:n=e[zt]<t.v1x?1:0,r=e[Vt]<t.v1x?1:0,t.dy<0&&(n^=1,r^=1);break;case 2:n=Ot(e[Vt],e[Zt],t),r=Ot(e[zt],e[Wt],t);break;case 3:n=Ot(e[zt],e[Zt],t),r=Ot(e[Vt],e[Wt],t);break;default:return-1}return n===r?n:-1}var Sn=1,Ya=2,wm=4,Is=8,Os=128,Ds=0,Ec=0;function mr(){return++Ds}function Lc(){Ds=0,Ec=0}var Tt={x:0,y:0,dx:0,dy:0};function Cc(){return Array.from({length:Os},()=>({frac:0,isALine:!1,line:null,thing:null}))}var Fs={trace:Tt,intercepts:Cc(),count:0,earlyOut:!1},Us={trace:{x:0,y:0,dx:0,dy:0},intercepts:Cc(),count:0,earlyOut:!1},Gs,qo;function Nc(e){Gs=e,qo=e.source}function kc(e,t){let n=K(t.dy>>8,e.dx)-K(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=K(t.x-e.x>>8,t.dy)+K(e.y-t.y>>8,t.dx)|0;return et(r,n)}function Rc(e,t){let n=e.trace,r,a;if(n.dx>65536*16||n.dy>65536*16||n.dx<-65536*16||n.dy<-65536*16?(r=Xo(t.v1x,t.v1y,n),a=Xo(t.v2x,t.v2y,n)):(r=Ot(n.x,n.y,t),a=Ot(n.x+n.dx|0,n.y+n.dy|0,t)),r===a)return!0;let o=Tm(t),i=kc(n,o);if(i<0)return!0;if(e.earlyOut&&i<65536&&!t.backSector)return!1;if(e.count<Os){let s=e.intercepts[e.count++];s.frac=i,s.isALine=!0,s.line=t,s.thing=null}return!0}function Ic(e,t){let n=e.trace,r=(n.dx^n.dy)>0,a,o,i,s;r?(a=t.x-t.radius|0,o=t.y+t.radius|0,i=t.x+t.radius|0,s=t.y-t.radius|0):(a=t.x-t.radius|0,o=t.y-t.radius|0,i=t.x+t.radius|0,s=t.y+t.radius|0);let l=Xo(a,o,n),c=Xo(i,s,n);if(l===c)return!0;let f={x:a,y:o,dx:i-a|0,dy:s-o|0},m=kc(n,f);if(m<0)return!0;if(e.count<Os){let h=e.intercepts[e.count++];h.frac=m,h.isALine=!1,h.line=null,h.thing=t}return!0}var Mm=e=>Rc(Fs,e),Em=e=>Ic(Fs,e),Lm=e=>Rc(Us,e),Cm=e=>Ic(Us,e);function Nm(e,t,n){let r=e.count,a=e.intercepts,o=r;for(;o-- >0;){let i=2147483647,s=-1;for(let l=0;l<r;l++)a[l].frac<i&&(i=a[l].frac,s=l);if(i>n||s<0)return!0;if(!t(a[s]))return!1;a[s].frac=2147483647}return!0}function Bs(e,t,n,r=Ds){for(let a of $i(qo,e,t)){let o=Gs.lines[a];if(o&&o.validCount!==r&&(o.validCount=r,!n(o)))return!1}return!0}function km(e,t,n,r){for(let a of $i(qo,e,t)){let o=Gs.lines[a];if(o&&o.amValidCount!==r&&(o.amValidCount=r,!n(o)))return!1}return!0}function En(e,t,n,r,a,o){let i=(a&Is)!==0,s=i?Us:Fs,l=i?++Ec:mr();s.earlyOut=(a&wm)!==0,s.count=0;let c=qo.blockMap,f=c.originX<<16,m=c.originY<<16;(e-f&8388607)===0&&(e=e+65536|0),(t-m&8388607)===0&&(t=t+65536|0),s.trace.x=e,s.trace.y=t,s.trace.dx=n-e|0,s.trace.dy=r-t|0,e=e-f|0,t=t-m|0;let h=e>>23,d=t>>23;n=n-f|0,r=r-m|0;let p=n>>23,x=r>>23,S,u,g,y,v;p>h?(S=1,g=65536-(e>>7&65535),v=et(r-t|0,Math.abs(n-e)|0)):p<h?(S=-1,g=e>>7&65535,v=et(r-t|0,Math.abs(n-e)|0)):(S=0,g=65536,v=256*65536);let E=(t>>7)+K(g,v)|0;x>d?(u=1,g=65536-(t>>7&65535),y=et(n-e|0,Math.abs(r-t)|0)):x<d?(u=-1,g=t>>7&65535,y=et(n-e|0,Math.abs(r-t)|0)):(u=0,g=65536,y=256*65536);let G=(e>>7)+K(g,y)|0,Z=h,C=d;for(let P=0;P<64;P++){if(a&Sn){if(i){if(!km(Z,C,Lm,l))return!1}else if(!Bs(Z,C,Mm,l))return!1}if(a&Ya&&!pn(Z,C,i?Cm:Em))return!1;if(Z===p&&C===x)break;E>>16===C?(E=E+v|0,Z+=S):G>>16===Z&&(G=G+y|0,C+=u)}return Nm(s,o,65536)}function Oc(e){Lc();let t=e.sectors.map((s,l)=>({floorHeight:s.floorHeight<<16,ceilingHeight:s.ceilingHeight<<16,floorPic:s.floorPic,ceilingPic:s.ceilingPic,lightLevel:s.lightLevel,special:s.special,tag:s.tag,index:l,thingList:null,specialData:null,soundX:0,soundY:0,soundOrg:{x:0,y:0},soundTarget:null,soundTraversed:0,validCount:0,blockBox:[0,0,0,0],lineIndices:[]})),n=e.lineDefs.map((s,l)=>{let c=e.vertexes[s.v1],f=e.vertexes[s.v2],m=c.x<<16,h=c.y<<16,d=f.x<<16,p=f.y<<16,x=d-m|0,S=p-h|0,u=[0,0,0,0];u[Zt]=Math.max(h,p),u[Wt]=Math.min(h,p),u[Vt]=Math.min(m,d),u[zt]=Math.max(m,d);let g=s.sideNum[0]>=0?e.sideDefs[s.sideNum[0]]:void 0,y=s.sideNum[1]>=0?e.sideDefs[s.sideNum[1]]:void 0;return{index:l,v1x:m,v1y:h,v2x:d,v2y:p,dx:x,dy:S,flags:s.flags,special:s.special,tag:s.tag,sideNum:[s.sideNum[0],s.sideNum[1]],bbox:u,slopeType:wc(x,S),frontSector:g?t[g.sector]??null:null,backSector:y?t[y.sector]??null:null,validCount:0,amValidCount:0,seen:!1}});for(let s=0;s<n.length;s++){let l=n[s];l.frontSector&&l.frontSector.lineIndices.push(s),l.backSector&&l.backSector!==l.frontSector&&l.backSector.lineIndices.push(s)}let r=e.blockMap,a=r.originX<<16,o=r.originY<<16;for(let s of t){let l=-1/0,c=1/0,f=1/0,m=-1/0;for(let d of s.lineIndices){let p=n[d];l=Math.max(l,p.v1y,p.v2y),c=Math.min(c,p.v1y,p.v2y),f=Math.min(f,p.v1x,p.v2x),m=Math.max(m,p.v1x,p.v2x)}Number.isFinite(l)||(l=c=f=m=0),s.soundX=(f+m)/2|0,s.soundY=(l+c)/2|0,s.soundOrg.x=s.soundX,s.soundOrg.y=s.soundY;let h=(d,p)=>d<0?0:d>=p?p-1:d;s.blockBox[Zt]=h(l-o+bt>>23,r.height),s.blockBox[Wt]=h(c-o-bt>>23,r.height),s.blockBox[zt]=h(m-a+bt>>23,r.width),s.blockBox[Vt]=h(f-a-bt>>23,r.width)}let i=e.nodes.map(s=>({x:s.x<<16,y:s.y<<16,dx:s.dx<<16,dy:s.dy<<16,children:[s.children[0],s.children[1]]}));return{sectors:t,lines:n,nodes:i,source:e}}var dr=[],Hs=!1;function Dc(){dr=[],Hs=!1}function tt(e){dr.push(e)}function gn(e){e.removed=!0}function Fc(){Hs=!0;for(let t=0;t<dr.length;t++){let n=dr[t];n.removed||n.tick&&n.tick()}Hs=!1;let e=!1;for(let t of dr)if(t.removed){e=!0;break}e&&(dr=dr.filter(t=>!t.removed))}function aa(){return dr}var Gc=new Map,Uc=new Set;function Bc(e){for(let[t,n]of Object.entries(e))Gc.set(t,n)}function Hc(e,t){let n=Gc.get(e);return n?(n(t),!0):(Uc.has(e)||(Uc.add(e),console.warn(`action ${e}() not implemented \u2014 state will animate but do nothing`)),!1)}var Zc=32768,Rm=4,Tr;function zc(e){Tr=e}var xn={x:0,y:0,dx:0,dy:0},Ws=0,Vs=0,Xa=0,$o=0,Qo=0;function oa(e,t,n){if(n.dx===0)return e===n.x?2:e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return e===n.y?2:t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,a=t-n.y|0,o=Math.imul(n.dy>>16,r>>16),i=Math.imul(a>>16,n.dx>>16);return i<o?0:o===i?2:1}function Im(e,t){let n=K(t.dy>>8,e.dx)-K(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=K(t.x-e.x>>8,t.dy)+K(e.y-t.y>>8,t.dx)|0;return et(r,n)}function Wc(e,t){let n=Tr.source,r=n.subSectors[e];if(!r)return!0;for(let a=0;a<r.numSegs;a++){let o=n.segs[r.firstSeg+a];if(!o)continue;let i=Tr.lines[o.lineDef];if(!i||i.validCount===t)continue;i.validCount=t;let s=oa(i.v1x,i.v1y,xn),l=oa(i.v2x,i.v2y,xn);if(s===l)continue;let c={x:i.v1x,y:i.v1y,dx:i.dx,dy:i.dy};if(s=oa(xn.x,xn.y,c),l=oa(Ws,Vs,c),s===l)continue;if(!(i.flags&Rm))return!1;let f=i.frontSector,m=i.backSector;if(!f||!m)return!1;if(f.floorHeight===m.floorHeight&&f.ceilingHeight===m.ceilingHeight)continue;let h=f.ceilingHeight<m.ceilingHeight?f.ceilingHeight:m.ceilingHeight,d=f.floorHeight>m.floorHeight?f.floorHeight:m.floorHeight;if(d>=h)return!1;let p=Im(xn,c);if(f.floorHeight!==m.floorHeight){let x=et(d-Xa|0,p);x>Qo&&(Qo=x)}if(f.ceilingHeight!==m.ceilingHeight){let x=et(h-Xa|0,p);x<$o&&($o=x)}if($o<=Qo)return!1}return!0}function Zs(e,t){if(e&Zc)return Wc(e===-1?0:e&~Zc,t);let n=Tr.nodes[e];if(!n)return!0;let r=oa(xn.x,xn.y,n);return r===2&&(r=0),Zs(n.children[r],t)?r===oa(Ws,Vs,n)?!0:Zs(n.children[r^1],t):!1}function bn(e,t){let n=Tr.source,r=Vc(e),a=Vc(t),o=r*Tr.sectors.length+a,i=o>>3,s=1<<(o&7);if(n.reject.length>i&&n.reject[i]&s)return!1;let l=mr();return Xa=e.z+e.height-(e.height>>2)|0,$o=t.z+t.height-Xa|0,Qo=t.z-Xa|0,xn.x=e.x,xn.y=e.y,Ws=t.x,Vs=t.y,xn.dx=t.x-e.x|0,xn.dy=t.y-e.y|0,Zs(Tr.nodes.length-1,l)}function Vc(e){return e.sector?e.sector.index:0}var Om=4,Dm=64,ia=0,Yc=1,Xc=2,qc=3,$c=4,Qc=5,Jc=6,Jo=7,jt=8,eu=4,tu=64*65536,sa=2048*65536,nu=[65536,47e3,0,-47e3,-65536,-47e3,0,47e3],ru=[0,47e3,65536,47e3,0,-47e3,-65536,-47e3],Fm=[$c,Qc,Jc,Jo,ia,Yc,Xc,qc,jt],Um=[qc,Yc,Qc,Jo],ge;function au(e){ge=e}function ou(e,t){let n=0,r=e.lastLook-1&3,a=ge.players();for(;;e.lastLook=e.lastLook+1&3){if(!a[e.lastLook])continue;if(n++===2||e.lastLook===r)return!1;let o=a[e.lastLook];if(!(o.health<=0)&&o.mo&&bn(e,o.mo)){if(!t){let i=At(e.x,e.y,o.mo.x,o.mo.y)-e.angle>>>0;if(i>Et&&i<Wa&&hn(o.mo.x-e.x,o.mo.y-e.y)>tu)continue}return e.target=o.mo,!0}}}var iu=null;function js(e,t,n){if(e.validCount===n&&e.soundTraversed<=t+1)return;e.validCount=n,e.soundTraversed=t+1,e.soundTarget=iu;let r=ge.lines();for(let a of e.lineIndices){let o=r[a];if(!(o.flags&Om)||zn(o).range<=0)continue;let i=o.frontSector===e?o.backSector:o.frontSector;i&&(o.flags&Dm?t||js(i,1,n):js(i,t,n))}}function su(e,t){iu=e;let n=mr();t.sector&&js(t.sector,0,n)}function lu(e){e.threshold=0;let t=e.sector?.soundTarget??null,n=!1;if(t&&t.flags&I.MF_SHOOTABLE&&(e.target=t,n=e.flags&I.MF_AMBUSH?bn(e,t):!0),!n&&!ou(e,!1))return;let r=me[e.type].seeSound,a=r;switch(r){case"sfx_posit1":case"sfx_posit2":case"sfx_posit3":a="sfx_posit"+(1+q()%3);break;case"sfx_bgsit1":case"sfx_bgsit2":a="sfx_bgsit"+(1+q()%2);break;default:break}if(r!=="sfx_None"){let o=e.type===W.MT_SPIDER||e.type===W.MT_CYBORG;N(o?null:e,a)}Gm?.(e),He(e,me[e.type].seeState)}var Gm=null;function ca(e){if(!e.target)return!1;let t=e.target;return hn(t.x-e.x,t.y-e.y)>=tu-20*65536+t.radius?!1:bn(e,t)}function Bm(e){if(!e.target||!bn(e,e.target))return!1;if(e.flags&I.MF_JUSTHIT)return e.flags&=~I.MF_JUSTHIT,!0;if(e.reactionTime)return!1;let t=hn(e.x-e.target.x,e.y-e.target.y)-64*65536|0;if(me[e.type].meleeState===0&&(t-=128*65536),t>>=16,e.type===W.MT_VILE&&t>896)return!1;if(e.type===W.MT_UNDEAD){if(t<196)return!1;t>>=1}return(e.type===W.MT_CYBORG||e.type===W.MT_SPIDER||e.type===W.MT_SKULL)&&(t>>=1),t>200&&(t=200),e.type===W.MT_CYBORG&&t>160&&(t=160),q()>=t}function cu(e){if(e.moveDir===jt)return!1;if(e.moveDir>=8)throw new Error("bad moveDir");let t=me[e.type].speed,n=e.x+t*nu[e.moveDir]|0,r=e.y+t*ru[e.moveDir]|0;if(!ge.tryMove(e,n,r)){if(e.flags&I.MF_FLOAT&&ge.floatOk?.())return e.z<(ge.tmFloorZ?.()??e.z)?e.z=e.z+ta|0:e.z=e.z-ta|0,e.flags|=I.MF_INFLOAT,!0;let a=ge.takeSpecHits();if(a.length===0)return!1;e.moveDir=jt;let o=!1;for(let i=a.length-1;i>=0;i--)ge.useSpecialLine(e,a[i].lineIndex,0)&&(o=!0);return o}return e.flags&=~I.MF_INFLOAT,e.flags&I.MF_FLOAT||(e.z=e.floorZ),!0}function wr(e){return cu(e)?(e.moveCount=q()&15,!0):!1}function jc(e){if(!e.target)return;let t=e.moveDir,n=Fm[t],r=e.target.x-e.x|0,a=e.target.y-e.y|0,o=[0,0,0];if(r>10*65536?o[1]=ia:r<-10*65536?o[1]=$c:o[1]=jt,a<-10*65536?o[2]=Jc:a>10*65536?o[2]=Xc:o[2]=jt,!(o[1]!==jt&&o[2]!==jt&&(e.moveDir=Um[((a<0?1:0)<<1)+(r>0?1:0)],e.moveDir!==n&&wr(e)))){if(q()>200||Math.abs(a)>Math.abs(r)){let i=o[1];o[1]=o[2],o[2]=i}if(o[1]===n&&(o[1]=jt),o[2]===n&&(o[2]=jt),!(o[1]!==jt&&(e.moveDir=o[1],wr(e)))&&!(o[2]!==jt&&(e.moveDir=o[2],wr(e)))&&!(t!==jt&&(e.moveDir=t,wr(e)))){if(q()&1){for(let i=ia;i<=Jo;i++)if(i!==n&&(e.moveDir=i,wr(e)))return}else for(let i=Jo;i!==ia-1;i--)if(i!==n&&(e.moveDir=i,wr(e)))return;n!==jt&&(e.moveDir=n,wr(e))||(e.moveDir=jt)}}}function lt(e){e.target&&(e.flags&=~I.MF_AMBUSH,e.angle=At(e.x,e.y,e.target.x,e.target.y),e.target.flags&I.MF_SHADOW&&(e.angle=e.angle+(q()-q()<<21)>>>0))}function uu(e){if(!e.target)return;lt(e),N(e,"sfx_pistol");let t=e.angle,n=ge.aimLineAttack(e,t,sa),r=q()-q()<<20|0,a=(q()%5+1)*3;ge.lineAttack(e,t+r>>>0,sa,n,a)}function fu(e){if(!e.target)return;N(e,"sfx_shotgn"),lt(e);let t=e.angle,n=ge.aimLineAttack(e,t,sa);for(let r=0;r<3;r++){let a=t+(q()-q()<<20)>>>0,o=(q()%5+1)*3;ge.lineAttack(e,a,sa,n,o)}}function mu(e){if(e.target){if(lt(e),ca(e)){N(e,"sfx_claw");let t=(q()%8+1)*3;ge.damageMobj(e.target,e,e,t);return}ge.spawnMissile(e,e.target,W.MT_TROOPSHOT)}}function du(e){if(e.target&&(lt(e),ca(e))){let t=(q()%10+1)*4;ge.damageMobj(e.target,e,e,t)}}function pu(e){if(e.target){if(lt(e),ca(e)){let t=(q()%6+1)*10;ge.damageMobj(e.target,e,e,t);return}ge.spawnMissile(e,e.target,W.MT_HEADSHOT)}}function hu(e){e.target&&(lt(e),ge.spawnMissile(e,e.target,W.MT_ROCKET))}function Su(e){if(e.target){if(ca(e)){N(e,"sfx_claw");let t=(q()%8+1)*10;ge.damageMobj(e.target,e,e,t);return}ge.spawnMissile(e,e.target,W.MT_BRUISERSHOT)}}function gu(e){if(!e.target)return;lt(e),e.z=e.z+16*65536|0;let t=ge.spawnMissile(e,e.target,W.MT_TRACER);e.z=e.z-16*65536|0,t.x=t.x+t.momx|0,t.y=t.y+t.momy|0,t.tracer=e.target}var Kc=201326592;function xu(e){if(ge.gameTic()&3)return;ge.spawnPuff(e.x,e.y,e.z,!1);let t=ge.spawnMobj(e.x-e.momx|0,e.y-e.momy|0,e.z,W.MT_SMOKE);t.momz=65536,t.tics-=q()&3,t.tics<1&&(t.tics=1);let n=e.tracer;if(!n||n.health<=0)return;let r=At(e.x,e.y,n.x,n.y);r!==e.angle&&(r-e.angle>>>0>2147483648?(e.angle=e.angle-Kc>>>0,r-e.angle>>>0<2147483648&&(e.angle=r)):(e.angle=e.angle+Kc>>>0,r-e.angle>>>0>2147483648&&(e.angle=r)));let a=e.angle>>>19&8191,o=me[e.type].speed;e.momx=K(o,qe[a]),e.momy=K(o,Ye[a]);let i=hn(n.x-e.x,n.y-e.y);i=i/o|0,i<1&&(i=1),((n.z+40*65536-e.z)/i|0)<e.momz?e.momz=e.momz-65536/8|0:e.momz=e.momz+65536/8|0}function bu(e){e.target&&(lt(e),N(e,"sfx_skeswg"))}function vu(e){if(e.target&&(lt(e),ca(e))){let t=(q()%10+1)*6;N(e,"sfx_skepch"),ge.damageMobj(e.target,e,e,t)}}function _u(e){lt(e),N(e,"sfx_manatk")}var la=Et/8;function yu(e){if(!e.target)return;lt(e),e.angle=e.angle+la>>>0,ge.spawnMissile(e,e.target,W.MT_FATSHOT);let t=ge.spawnMissile(e,e.target,W.MT_FATSHOT);t.angle=t.angle+la>>>0;let n=t.angle>>>19&8191,r=me[t.type].speed;t.momx=K(r,qe[n]),t.momy=K(r,Ye[n])}function Pu(e){if(!e.target)return;lt(e),e.angle=e.angle-la>>>0,ge.spawnMissile(e,e.target,W.MT_FATSHOT);let t=ge.spawnMissile(e,e.target,W.MT_FATSHOT);t.angle=t.angle-la*2>>>0;let n=t.angle>>>19&8191,r=me[t.type].speed;t.momx=K(r,qe[n]),t.momy=K(r,Ye[n])}function Au(e){if(!e.target)return;lt(e);let t=ge.spawnMissile(e,e.target,W.MT_FATSHOT);t.angle=t.angle-la/2>>>0;let n=t.angle>>>19&8191,r=me[t.type].speed;t.momx=K(r,qe[n]),t.momy=K(r,Ye[n]),t=ge.spawnMissile(e,e.target,W.MT_FATSHOT),t.angle=t.angle+la/2>>>0,n=t.angle>>>19&8191,r=me[t.type].speed,t.momx=K(r,qe[n]),t.momy=K(r,Ye[n])}var zs=20*65536;function Ks(e){if(!e.target)return;let t=e.target;e.flags|=I.MF_SKULLFLY,N(e,me[e.type].attackSound),lt(e);let n=e.angle>>>19&8191;e.momx=K(zs,qe[n]),e.momy=K(zs,Ye[n]);let r=hn(t.x-e.x,t.y-e.y);r=r/zs|0,r<1&&(r=1),e.momz=(t.z+(t.height>>1)-e.z)/r|0}function Tu(e){if(!e.target)return;N(e,"sfx_shotgn"),lt(e);let t=e.angle,n=ge.aimLineAttack(e,t,sa),r=t+(q()-q()<<20)>>>0,a=(q()%5+1)*3;ge.lineAttack(e,r,sa,n,a)}function wu(e){lt(e),!(q()<40)&&(!e.target||e.target.health<=0||!bn(e,e.target))&&He(e,me[e.type].seeState)}function Mu(e){lt(e),!(q()<10)&&(!e.target||e.target.health<=0||!bn(e,e.target))&&He(e,me[e.type].seeState)}function Eu(e){e.target&&(lt(e),ge.spawnMissile(e,e.target,W.MT_ARACHPLAZ))}function Lu(e){ge.radiusAttack(e,e.target,128)}function Cu(e){let t=ge.commercial?.()&&e.health<-50?"sfx_pdiehi":"sfx_pldeth";N(e,t)}function Nu(e){N(e,"sfx_metal"),ua(e)}function ku(e){N(e,"sfx_bspwlk"),ua(e)}function Ru(e){N(e,"sfx_hoof"),ua(e)}function Iu(e){ge.bossDeath?.(e)}function Ou(e){ei(e),ge.keenDie?.(e)}function Du(e){N(e,"sfx_vilatk")}function Fu(e){N(e,"sfx_flamst"),qa(e)}function Uu(e){N(e,"sfx_flame"),qa(e)}function qa(e){let t=e.tracer;if(!t||!e.target||!bn(e.target,t))return;let n=t.angle>>>19&8191;ge.unsetThingPosition(e),e.x=t.x+K(24*65536,qe[n])|0,e.y=t.y+K(24*65536,Ye[n])|0,e.z=t.z,ge.setThingPosition(e)}function Gu(e){if(!e.target)return;lt(e);let t=ge.spawnMobj(e.target.x,e.target.y,e.target.z,W.MT_FIRE);e.tracer=t,t.target=e,t.tracer=e.target,qa(t)}function Bu(e){if(!e.target||(lt(e),!bn(e,e.target)))return;N(e,"sfx_barexp"),ge.damageMobj(e.target,e,e,20),e.target.momz=1e3*65536/me[e.target.type].mass|0;let t=e.tracer;if(!t)return;let n=e.angle>>>19&8191;t.x=e.target.x-K(24*65536,qe[n])|0,t.y=e.target.y-K(24*65536,Ye[n])|0,ge.radiusAttack(t,e,70)}function Hu(e){if(e.moveDir!==jt&&ge.checkPosition&&ge.blockMapOrigin){let t=ge.checkPosition,n=ge.blockThingsIterator??pn,{x:r,y:a}=ge.blockMapOrigin(),o=e.x+me[e.type].speed*nu[e.moveDir]|0,i=e.y+me[e.type].speed*ru[e.moveDir]|0,s=o-r-bt*2>>23,l=o-r+bt*2>>23,c=i-a-bt*2>>23,f=i-a+bt*2>>23,m=null,h=d=>{if(!(d.flags&I.MF_CORPSE)||d.tics!==-1)return!0;let p=me[d.type];if(p.raiseState===Fe.S_NULL)return!0;let x=p.radius+me[W.MT_VILE].radius|0;if(Math.abs(d.x-o)>x||Math.abs(d.y-i)>x)return!0;m=d,m.momx=m.momy=0,m.height<<=2;let S=t(m,m.x,m.y);return m.height>>=2,!S};for(let d=s;d<=l;d++)for(let p=c;p<=f;p++)if(!n(d,p,h)&&m){let x=m,S=e.target;e.target=x,lt(e),e.target=S,He(e,Fe.S_VILE_HEAL1),N(x,"sfx_slop");let u=me[x.type];He(x,u.raiseState),x.height<<=2,x.flags=u.flags,x.health=u.spawnHealth,x.target=null;return}}ua(e)}function Zu(e,t,n){if(n()>20)return;let r=t>>>19&8191,a=4*65536+(3*(me[e.type].radius+me[W.MT_SKULL].radius)/2|0)|0,o=e.x+K(a,qe[r])|0,i=e.y+K(a,Ye[r])|0,s=e.z+8*65536|0,l=ge.spawnMobj(o,i,s,W.MT_SKULL);if(!ge.tryMove(l,l.x,l.y)){ge.damageMobj(l,e,e,1e4);return}l.target=e.target,Ks(l)}function Wu(e){e.target&&(lt(e),ge.painShootSkull?.(e,e.angle))}function Vu(e){ei(e),ge.painShootSkull?.(e,e.angle+Et>>>0),ge.painShootSkull?.(e,e.angle+Ht>>>0),ge.painShootSkull?.(e,e.angle+Wa>>>0)}function zu(e){}function ju(e){}function Ku(e){}function Yu(e){}function Xu(e){}function qu(e){}function $u(e){}function Qu(e){}function ei(e){e.flags&=~I.MF_SOLID}function Ju(e){let t=me[e.type].deathSound,n=t;switch(t){case"sfx_None":case"0":return;case"sfx_podth1":case"sfx_podth2":case"sfx_podth3":n="sfx_podth"+(1+q()%3);break;case"sfx_bgdth1":case"sfx_bgdth2":n="sfx_bgdth"+(1+q()%2);break;default:break}let r=e.type===W.MT_SPIDER||e.type===W.MT_CYBORG;N(r?null:e,n)}function e2(e){N(e,"sfx_slop")}function t2(e){let t=me[e.type].painSound;t!=="sfx_None"&&N(e,t)}function ua(e){if(e.reactionTime&&e.reactionTime--,e.threshold&&(!e.target||e.target.health<=0?e.threshold=0:e.threshold--),e.moveDir<8){e.angle=(e.angle&7<<29)>>>0;let a=e.angle-(e.moveDir<<29)|0;a>0?e.angle=e.angle-Et/2>>>0:a<0&&(e.angle=e.angle+Et/2>>>0)}if(!e.target||!(e.target.flags&I.MF_SHOOTABLE)){if(ou(e,!0))return;He(e,me[e.type].spawnState);return}let t=ge.skill?.()??Wn,n=ge.fastMonsters?.()??t===It;if(e.flags&I.MF_JUSTATTACKED){e.flags&=~I.MF_JUSTATTACKED,t!==It&&!n&&jc(e);return}let r=me[e.type];if(r.meleeState&&ca(e)){r.attackSound!=="sfx_None"&&N(e,r.attackSound),He(e,r.meleeState);return}if(r.missileState&&(t>=It||n||!e.moveCount)&&Bm(e)){He(e,r.missileState),e.flags|=I.MF_JUSTATTACKED;return}(--e.moveCount<0||!cu(e))&&jc(e),r.activeSound!=="sfx_None"&&q()<3&&N(e,r.activeSound)}var Ys=21,ni=0,ri=Ys-1,jn=10,Xs=40,Zm=8,Wm=2*Math.PI/65536,Vm=75,ti=Vm*Math.PI/180,n2=200;function Mr(e){let t=Math.round(e);return t<ni?ni:t>ri?ri:t}function qs(e){let t=Mr(e);return Xs*Math.pow(10,(t-jn)/10)}function r2(e){return`${(qs(e)/Xs).toFixed(1)}X`}function $s(e){return`${(qs(e)/Xs).toFixed(1)}\xD7`}function Er(e){return Number.isFinite(e)?e<-ti?-ti:e>ti?ti:e:0}function Lr(e){return e===0?0:Math.round(Math.tan(Er(e))*65536)|0}var ai=class{_sensitivity=jn;_mouseMove=!0;_verticalLook=!1;_invertY=!1;turnAccum=0;forwardAccum=0;pitchAccum=0;get sensitivity(){return this._sensitivity}get factor(){return qs(this._sensitivity)}get mouseMove(){return this._mouseMove}get verticalLook(){return this._verticalLook}get invertY(){return this._invertY}get yAxisMode(){return this._verticalLook?"look":this._mouseMove?"move":"off"}setSensitivity(t){this._sensitivity=Mr(t)}setMouseMove(t){this._mouseMove=t,t&&(this._verticalLook=!1),this.forwardAccum=0,this.pitchAccum=0}setVerticalLook(t){this._verticalLook=t,t&&(this._mouseMove=!1),this.forwardAccum=0,this.pitchAccum=0}setInvertY(t){this._invertY=t}onMouseMove(t,n){if(Math.abs(t)>n2||Math.abs(n)>n2)return;let r=this.factor;if(this.turnAccum-=t*r,this._verticalLook){let a=this._invertY?1:-1;this.pitchAccum+=n*a*r*Wm}else this._mouseMove&&(this.forwardAccum-=n*(r/Zm))}clearAccumulators(){this.turnAccum=0,this.forwardAccum=0,this.pitchAccum=0}drainTic(t){let n=Math.round(this.turnAccum)||0,r=Math.max(-32768,Math.min(32767,n))||0;this.turnAccum=n===r?this.turnAccum-r:0;let a=0;if(this._mouseMove){let i=Math.round(this.forwardAccum)||0;a=Math.max(-t,Math.min(t,i))||0,this.forwardAccum=i===a?this.forwardAccum-a:0}else this.forwardAccum=0;let o=this._verticalLook?this.pitchAccum:0;return this.pitchAccum=0,{angleTurn:r,forwardMove:a,pitchDelta:o}}};var Qs=65536,Ln=30*65536,oi=4096,a2=59392,o2=0,Dt;function i2(e){Dt=e}var Js=new WeakMap;function He(e,t){do{if(t===o2)return e.state=o2,Kn(e),!1;let n=rt[t];if(e.state=t,e.tics=n.tics,e.sprite=n.sprite,e.frame=n.frame,n.action&&(Hc(n.action,e),e.removed))return!1;t=n.nextState}while(e.tics===0);return!0}function Lt(e,t,n,r){let a=me[r],o=rt[a.spawnState],i=a.flags,s={x:e,y:t,z:0,angle:0,momx:0,momy:0,momz:0,radius:a.radius,height:a.height,floorZ:0,ceilingZ:0,type:r,state:a.spawnState,tics:o.tics,sprite:o.sprite,frame:o.frame,flags:i,health:a.spawnHealth,subSector:0,player:null,removed:!1,bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1,target:null,tracer:null,lastLook:0,reactionTime:(Dt.skill?.()??Wn)===It?0:a.reactionTime,threshold:0,moveDir:ia,moveCount:0,spawnPoint:{x:0,y:0,angle:0,type:0,options:0}};s.lastLook=q()%eu,Vn(s);let l=Dt.sectorAt(e,t);s.floorZ=l.floorHeight,s.ceilingZ=l.ceilingHeight,n===fr?s.z=s.floorZ:n===ja?s.z=s.ceilingZ-a.height|0:s.z=n;let c={removed:!1,tick:()=>l2(s),save:{kind:"mobj",data:s},mobj:s};return Js.set(s,c),tt(c),s}function s2(e){let t={removed:!1,tick:()=>l2(e),save:{kind:"mobj",data:e},mobj:e};Js.set(e,t),tt(t)}function Kn(e){Ar(e),h1(e),e.removed=!0;let t=Js.get(e);t&&gn(t)}function zm(e){if(e.momx===0&&e.momy===0){e.flags&I.MF_SKULLFLY&&(e.flags&=~I.MF_SKULLFLY,e.momx=e.momy=e.momz=0,He(e,me[e.type].spawnState));return}let t=e.player;e.momx>Ln?e.momx=Ln:e.momx<-Ln&&(e.momx=-Ln),e.momy>Ln?e.momy=Ln:e.momy<-Ln&&(e.momy=-Ln);let n=e.momx,r=e.momy;do{let a,o;if(n>Ln/2||r>Ln/2?(a=e.x+(n/2|0)|0,o=e.y+(r/2|0)|0,n>>=1,r>>=1):(a=e.x+n|0,o=e.y+r|0,n=r=0),!Dt.tryMove(e,a,o))if(e.player)Dt.slideMove(e);else if(e.flags&I.MF_MISSILE){if(Dt.ceilingLine?.()?.backSector?.ceilingPic==="F_SKY1"){Kn(e);return}Dt.explodeMissile(e);return}else e.momx=0,e.momy=0}while(n!==0||r!==0);e.flags&(I.MF_MISSILE|I.MF_SKULLFLY)||e.z>e.floorZ||e.flags&I.MF_CORPSE&&(e.momx>65536/4||e.momx<-65536/4||e.momy>65536/4||e.momy<-65536/4)&&e.floorZ!==Dt.sectorAt(e.x,e.y).floorHeight||(e.momx>-oi&&e.momx<oi&&e.momy>-oi&&e.momy<oi&&(!t||t.cmd.forwardMove===0&&t.cmd.sideMove===0)?(t&&e.state-Fe.S_PLAY_RUN1>>>0<4&&He(e,Fe.S_PLAY),e.momx=0,e.momy=0):(e.momx=K(e.momx,a2),e.momy=K(e.momy,a2)))}function jm(e){if(e.player&&e.z<e.floorZ&&(e.player.viewHeight-=e.floorZ-e.z|0,e.player.deltaViewHeight=Mn-e.player.viewHeight>>3),e.z=e.z+e.momz|0,e.flags&I.MF_FLOAT&&e.target&&!(e.flags&I.MF_SKULLFLY)&&!(e.flags&I.MF_INFLOAT)){let t=hn(e.x-e.target.x|0,e.y-e.target.y|0),n=e.target.z+(e.height>>1)-e.z|0;n<0&&t<-(n*3)?e.z=e.z-ta|0:n>0&&t<n*3&&(e.z=e.z+ta|0)}if(e.z<=e.floorZ){if(e.flags&I.MF_SKULLFLY&&(e.momz=-e.momz|0),e.momz<0&&(e.player&&e.momz<-Qs*8&&(e.player.deltaViewHeight=e.momz>>3,N(e,"sfx_oof")),e.momz=0),e.z=e.floorZ,e.flags&I.MF_MISSILE&&!(e.flags&I.MF_NOCLIP)){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){Kn(e);return}Dt.explodeMissile(e);return}}else e.flags&I.MF_NOGRAVITY||(e.momz===0?e.momz=-Qs*2:e.momz=e.momz-Qs|0);if(e.z+e.height>e.ceilingZ&&(e.momz>0&&(e.momz=0),e.z=e.ceilingZ-e.height|0,e.flags&I.MF_SKULLFLY&&(e.momz=-e.momz|0),e.flags&I.MF_MISSILE&&!(e.flags&I.MF_NOCLIP))){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){Kn(e);return}Dt.explodeMissile(e);return}}var Km=8;function Ym(e){let t=e.spawnPoint.x<<16|0,n=e.spawnPoint.y<<16|0;if(Dt.checkPosition&&!Dt.checkPosition(e,t,n))return;let r=e.sector?e.sector.floorHeight:e.floorZ,a=Lt(e.x,e.y,r,W.MT_TFOG);N(a,"sfx_telept");let o=Dt.sectorAt(t,n),i=Lt(t,n,o.floorHeight,W.MT_TFOG);N(i,"sfx_telept");let s=e.spawnPoint,c=me[e.type].flags&I.MF_SPAWNCEILING?ja:fr,f=Lt(t,n,c,e.type);f.spawnPoint={...s},f.angle=Pr*(s.angle/45|0)>>>0,s.options&Km&&(f.flags|=I.MF_AMBUSH),f.reactionTime=18,Kn(e)}function l2(e){if(!((e.momx!==0||e.momy!==0||e.flags&I.MF_SKULLFLY)&&(zm(e),e.removed))&&!((e.z!==e.floorZ||e.momz!==0)&&(jm(e),e.removed)))if(e.tics!==-1)e.tics--,e.tics<=0&&He(e,rt[e.state].nextState);else{if(!(e.flags&I.MF_COUNTKILL)||!Dt.respawnMonsters?.()||(e.moveCount++,e.moveCount<420)||(Dt.levelTime?.()??0)&31||q()>4)return;Ym(e)}}function el(e){e.momx=e.momy=e.momz=0,He(e,me[e.type].deathState),e.tics-=q()&3,e.tics<1&&(e.tics=1),e.flags&=~I.MF_MISSILE,me[e.type].deathSound!=="sfx_None"&&N(e,me[e.type].deathSound)}function fa(e,t,n,r){n=n+(q()-q()<<10)|0;let a=Lt(e,t,n,W.MT_PUFF);a.momz=65536,a.tics-=q()&3,a.tics<1&&(a.tics=1),r&&He(a,Fe.S_PUFF3)}function c2(e,t,n,r){n=n+(q()-q()<<10)|0;let a=Lt(e,t,n,W.MT_BLOOD);a.momz=65536*2,a.tics-=q()&3,a.tics<1&&(a.tics=1),r<=12&&r>=9?He(a,Fe.S_BLOOD2):r<9&&He(a,Fe.S_BLOOD3)}function u2(e){e.tics-=q()&3,e.tics<1&&(e.tics=1),e.x=e.x+(e.momx>>1)|0,e.y=e.y+(e.momy>>1)|0,e.z=e.z+(e.momz>>1)|0,Dt.tryMove(e,e.x,e.y)||el(e)}function f2(e,t,n){let r=Lt(e.x,e.y,e.z+32*65536|0,n);me[n].seeSound!=="sfx_None"&&N(r,me[n].seeSound),r.target=e;let a=At(e.x,e.y,t.x,t.y);t.flags&I.MF_SHADOW&&(a=a+(q()-q()<<20)>>>0),r.angle=a;let o=a>>>19&8191,i=me[r.type].speed;r.momx=K(i,qe[o]),r.momy=K(i,Ye[o]);let s=hn(t.x-e.x,t.y-e.y);return s=s/i|0,s<1&&(s=1),r.momz=(t.z-e.z)/s|0,u2(r),r}var pr;function m2(e){pr=e}function d2(e,t){let n=e.player,r=n?n.autoAim!==!1:!0,a=n?n.pitch:0,o=a!==0?Lr(a):0,i=e.angle,s=o,l=!1;r&&(s=pr.aimLineAttack(e,i,1024*65536,o),pr.lineTarget()||(i=i+(1<<26)>>>0,s=pr.aimLineAttack(e,i,1024*65536,o),pr.lineTarget()||(i=i-(2<<26)>>>0,s=pr.aimLineAttack(e,i,1024*65536,o)),pr.lineTarget()||(i=e.angle,s=o)),l=!!pr.lineTarget());let c=Lt(e.x,e.y,e.z+32*65536|0,t);me[t].seeSound!=="sfx_None"&&N(c,me[t].seeSound),c.target=e,c.angle=i;let f=i>>>19&8191,m=me[t].speed;if(a===0)c.momx=K(m,qe[f]),c.momy=K(m,Ye[f]),c.momz=K(m,s);else{let h=l?Math.atan(s/65536):Er(a),d=Math.round(m*Math.cos(h))|0;c.momx=K(d,qe[f]),c.momy=K(d,Ye[f]),c.momz=Math.round(m*Math.sin(h))|0}return u2(c),c}var rl=64*65536,Xm=1,qm=2,$m=8,ze,Ja=0,ci=0,ui=0,st=[0,0,0,0],un=0,qn=0,eo=0,to=null,li=!1,ll=[],hr=0,Qm,fi,Jn;function h2(e,t){Qm=e,fi=e.source,Jn=t,Nc(e)}function Jm(e){if(st[zt]<=e.bbox[Vt]||st[Vt]>=e.bbox[zt]||st[Zt]<=e.bbox[Wt]||st[Wt]>=e.bbox[Zt]||Mc(st,e)!==-1)return!0;if(!e.backSector||!(Ja&I.MF_MISSILE)&&(e.flags&Xm||!ze.player&&e.flags&qm))return!1;let t=zn(e);return t.top<qn&&(qn=t.top,to=e),t.bottom>un&&(un=t.bottom),t.lowFloor<eo&&(eo=t.lowFloor),e.special&&hr<$m&&(ll[hr++]=e),!0}function ed(e){if(!(e.flags&(I.MF_SOLID|I.MF_SPECIAL|I.MF_SHOOTABLE)))return!0;let t=e.radius+ze.radius|0;if(Math.abs(e.x-ci)>=t||Math.abs(e.y-ui)>=t||e===ze)return!0;if(ze.flags&I.MF_SKULLFLY){let n=(q()%8+1)*me[ze.type].damage;return Qn.damageMobj?.(e,ze,ze,n),ze.flags&=~I.MF_SKULLFLY,ze.momx=ze.momy=ze.momz=0,He(ze,me[ze.type].spawnState),!1}if(ze.flags&I.MF_MISSILE){if(ze.z>e.z+e.height||ze.z+ze.height<e.z)return!0;if(ze.target&&(ze.target.type===e.type||ze.target.type===W.MT_KNIGHT&&e.type===W.MT_BRUISER||ze.target.type===W.MT_BRUISER&&e.type===W.MT_KNIGHT)){if(e===ze.target)return!0;if(e.type!==W.MT_PLAYER)return!1}if(!(e.flags&I.MF_SHOOTABLE))return!(e.flags&I.MF_SOLID);let n=(q()%8+1)*me[ze.type].damage;return Qn.damageMobj?.(e,ze,ze.target,n),!1}if(e.flags&I.MF_SPECIAL){let n=(e.flags&I.MF_SOLID)!==0;return Ja&I.MF_PICKUP&&Jn.touchSpecialThing?.(e,ze),!n}return!(e.flags&I.MF_SOLID)}function no(e,t,n){ze=e,Ja=e.flags,ci=t,ui=n,st[Zt]=n+e.radius|0,st[Wt]=n-e.radius|0,st[zt]=t+e.radius|0,st[Vt]=t-e.radius|0;let r=Jn.sectorAt(t,n);to=null,un=eo=r.floorHeight,qn=r.ceilingHeight;let a=mr();if(hr=0,Ja&I.MF_NOCLIP)return!0;let o=fi.blockMap,i=o.originX<<16,s=o.originY<<16;{let h=st[Vt]-i-bt>>23,d=st[zt]-i+bt>>23,p=st[Wt]-s-bt>>23,x=st[Zt]-s+bt>>23;for(let S=h;S<=d;S++)for(let u=p;u<=x;u++)if(!pn(S,u,ed))return!1}let l=st[Vt]-i>>23,c=st[zt]-i>>23,f=st[Wt]-s>>23,m=st[Zt]-s>>23;for(let h=l;h<=c;h++)for(let d=f;d<=m;d++)if(!Bs(h,d,Jm,a))return!1;return!0}var al=24*65536;function S2(){let e=[];for(let t=0;t<hr;t++)e.push({lineIndex:ll[t].index});return e}function Ir(e,t,n){if(li=!1,!no(e,t,n)||!(e.flags&I.MF_NOCLIP)&&(qn-un<e.height||(li=!0,!(e.flags&I.MF_TELEPORT)&&qn-e.z<e.height)||!(e.flags&I.MF_TELEPORT)&&un-e.z>al||!(e.flags&(I.MF_DROPOFF|I.MF_FLOAT))&&un-eo>al))return!1;Ar(e);let r=e.x,a=e.y;if(e.floorZ=un,e.ceilingZ=qn,e.x=t,e.y=n,Vn(e),!(e.flags&(I.MF_TELEPORT|I.MF_NOCLIP))){for(;hr-- >0;){let o=ll[hr],i=Ot(e.x,e.y,o),s=Ot(r,a,o);i!==s&&o.special&&Jn.crossSpecialLine?.(o.index,s,e)}hr=0}return!0}var Xn,vt=0,wt=0,_t=0,Cr=0,Nr=0,ii=0,ma=null,mi=null,$n=!1,an=null,ro=0,da=!1;function td(e){if(e.isALine){let o=e.line;if(!(o.flags&pi))return!1;let i=zn(o);if(i.bottom>=i.top)return!1;let s=K(wt,e.frac);if(o.frontSector.floorHeight!==o.backSector.floorHeight){let l=et(i.bottom-vt|0,s);l>Nr&&(Nr=l)}if(o.frontSector.ceilingHeight!==o.backSector.ceilingHeight){let l=et(i.top-vt|0,s);l<Cr&&(Cr=l)}return!(Cr<=Nr)}let t=e.thing;if(t===Xn||!(t.flags&I.MF_SHOOTABLE))return!0;let n=K(wt,e.frac),r=et(t.z+t.height-vt|0,n);if(r<Nr)return!0;let a=et(t.z-vt|0,n);return a>Cr?!0:(r>Cr&&(r=Cr),a<Nr&&(a=Nr),_t=(r+a)/2|0,ma=t,!1)}function di(e,t,n,r=0){let a=t>>>19&8191;Xn=e;let o=e.x+(n>>16)*qe[a]|0,i=e.y+(n>>16)*Ye[a]|0;vt=e.z+(e.height>>1)+8*65536|0;let s=100*65536/160|0;return Cr=r+s|0,Nr=r-s|0,wt=n,ma=null,En(e.x,e.y,o,i,Sn|Ya,td),ma?_t:r}var Qn={};function g2(e){Qn=e}function cl(e,t){if(!$n||!an||_t===0)return!1;let n=K(wt,e),r=vt+K(_t,n)|0,a=0,o=!1;if(_t<0&&r<an.floorHeight)a=an.floorHeight,o=an.floorPic==="F_SKY1";else if(_t>0&&r>an.ceilingHeight)a=an.ceilingHeight,o=an.ceilingPic==="F_SKY1";else return!1;let i=et(a-vt|0,_t);if(i<=0)return!1;let s=et(i,wt);if(s<ro||s>e)return!1;if(da=!0,t&&!o){let l=Tt.x+K(Tt.dx,s)|0,c=Tt.y+K(Tt.dy,s)|0;fa(l,c,a,wt===rl)}return!0}function nd(e){if(cl(e.frac,!0))return!1;if(e.isALine){let c=e.line;c.special&&Qn.shootSpecialLine?.(Xn,c);let f=!(c.flags&pi);if(!f){let x=zn(c),S=K(wt,e.frac);c.frontSector.floorHeight!==c.backSector.floorHeight&&et(x.bottom-vt|0,S)>_t&&(f=!0),!f&&c.frontSector.ceilingHeight!==c.backSector.ceilingHeight&&et(x.top-vt|0,S)<_t&&(f=!0)}if(!f)return $n&&(an=Ot(Tt.x,Tt.y,c)===0?c.backSector:c.frontSector,ro=e.frac),!0;da=!0;let m=e.frac-et(4*65536,wt)|0,h=Tt.x+K(Tt.dx,m)|0,d=Tt.y+K(Tt.dy,m)|0,p=vt+K(_t,K(m,wt))|0;return c.frontSector.ceilingPic==="F_SKY1"&&(p>c.frontSector.ceilingHeight||c.backSector&&c.backSector.ceilingPic==="F_SKY1")||fa(h,d,p,wt===rl),!1}let t=e.thing;if(t===Xn||!(t.flags&I.MF_SHOOTABLE))return!0;let n=K(wt,e.frac);if(et(t.z+t.height-vt|0,n)<_t||et(t.z-vt|0,n)>_t)return!0;da=!0,mi=t;let o=e.frac-et(10*65536,wt)|0,i=Tt.x+K(Tt.dx,o)|0,s=Tt.y+K(Tt.dy,o)|0,l=vt+K(_t,K(o,wt))|0;return t.flags&I.MF_NOBLOOD?fa(i,s,l,wt===rl):c2(i,s,l,ii),ii&&Qn.damageMobj&&Qn.damageMobj(t,Xn,Xn,ii),!1}function ul(e,t,n,r,a){let o=t>>>19&8191;Xn=e,ii=a,mi=null;let i=e.x+(n>>16)*qe[o]|0,s=e.y+(n>>16)*Ye[o]|0;vt=e.z+(e.height>>1)+8*65536|0,wt=n,_t=r,$n=!!(e.player&&(e.player.pitch!==0||e.player.autoAim===!1)),an=$n?Jn.sectorAt(e.x,e.y):null,ro=0,da=!1,En(e.x,e.y,i,s,Sn|Ya,nd),da||cl(65536,!0),$n=!1,an=null}var ol=null;function rd(e){if(cl(e.frac,!1))return!1;if(e.isALine){let r=e.line;if(!(r.flags&pi))return!1;let a=zn(r),o=K(wt,e.frac);return r.frontSector.floorHeight!==r.backSector.floorHeight&&et(a.bottom-vt|0,o)>_t||r.frontSector.ceilingHeight!==r.backSector.ceilingHeight&&et(a.top-vt|0,o)<_t?!1:($n&&(an=Ot(Tt.x,Tt.y,r)===0?r.backSector:r.frontSector,ro=e.frac),!0)}let t=e.thing;if(t===Xn||!(t.flags&I.MF_SHOOTABLE))return!0;let n=K(wt,e.frac);return et(t.z+t.height-vt|0,n)<_t||et(t.z-vt|0,n)>_t?!0:(ol=t,!1)}function x2(e,t,n,r){let a=t>>>19&8191;Xn=e,ol=null;let o=e.x+(n>>16)*qe[a]|0,i=e.y+(n>>16)*Ye[a]|0;return vt=e.z+(e.height>>1)+8*65536|0,wt=n,_t=r,$n=r!==0,an=$n?Jn.sectorAt(e.x,e.y):null,ro=0,da=!1,En(e.x,e.y,o,i,Sn|Ya,rd),$n=!1,an=null,ol}function ad(e){if(!(e.flags&I.MF_SHOOTABLE))return!0;let t=e.radius+ze.radius|0;return Math.abs(e.x-ci)>=t||Math.abs(e.y-ui)>=t||e===ze?!0:ze.player?(Qn.damageMobj?.(e,ze,ze,1e4),!0):!1}function b2(e,t,n){ze=e,Ja=e.flags,ci=t,ui=n,st[Zt]=n+e.radius|0,st[Wt]=n-e.radius|0,st[zt]=t+e.radius|0,st[Vt]=t-e.radius|0;let r=Jn.sectorAt(t,n);to=null,un=eo=r.floorHeight,qn=r.ceilingHeight,mr(),hr=0;let a=fi.blockMap,o=a.originX<<16,i=a.originY<<16,s=st[Vt]-o-bt>>23,l=st[zt]-o+bt>>23,c=st[Wt]-i-bt>>23,f=st[Zt]-i+bt>>23;for(let m=s;m<=l;m++)for(let h=c;h<=f;h++)if(!pn(m,h,ad))return!1;return Ar(e),e.floorZ=un,e.ceilingZ=qn,e.x=t,e.y=n,Vn(e),!0}var $a,v2=null,il=0;function od(e){if(!(e.flags&I.MF_SHOOTABLE)||e.type===W.MT_CYBORG||e.type===W.MT_SPIDER)return!0;let t=Math.abs(e.x-$a.x),n=Math.abs(e.y-$a.y),r=t>n?t:n;return r=r-e.radius>>16,r<0&&(r=0),r>=il||bn(e,$a)&&Qn.damageMobj?.(e,$a,v2,il-r),!0}function _2(e,t,n){let r=fi.blockMap,a=r.originX<<16,o=r.originY<<16,i=n+32<<16,s=e.y+i-o>>23,l=e.y-i-o>>23,c=e.x+i-a>>23,f=e.x-i-a>>23;$a=e,v2=t,il=n;for(let m=l;m<=s;m++)for(let h=f;h<=c;h++)pn(h,m,od)}var sl=!1,y2=!1;function id(e){let t=e.z===e.floorZ;return no(e,e.x,e.y),e.floorZ=un,e.ceilingZ=qn,t?e.z=e.floorZ:e.z+e.height>e.ceilingZ&&(e.z=e.ceilingZ-e.height|0),e.ceilingZ-e.floorZ>=e.height}function sd(e){if(id(e))return!0;if(e.health<=0)return He(e,Fe.S_GIBS),e.flags&=~I.MF_SOLID,e.height=0,e.radius=0,!0;if(e.flags&I.MF_DROPPED)return Kn(e),!0;if(!(e.flags&I.MF_SHOOTABLE))return!0;if(sl=!0,y2&&!((Jn.levelTime?.()??0)&3)){Qn.damageMobj?.(e,null,null,10);let t=Lt(e.x,e.y,e.z+(e.height>>1)|0,W.MT_BLOOD);t.momx=q()-q()<<12|0,t.momy=q()-q()<<12|0}return!0}function P2(e,t){sl=!1,y2=t;for(let n=e.blockBox[Vt];n<=e.blockBox[zt];n++)for(let r=e.blockBox[Wt];r<=e.blockBox[Zt];r++)pn(n,r,sd);return sl}var p2=64*65536,Qa;function ld(e){let t=e.line;if(!t)return!0;if(!t.special)return zn(t).range<=0?(N(Qa,"sfx_noway"),!1):!0;let n=0;return Ot(Qa.x,Qa.y,t)===1&&(n=1),Jn.useSpecialLine?.(Qa,t,n),!1}function A2(e){let t=e.mo;if(!t)return;Qa=t;let n=t.angle>>>19&8191,r=t.x,a=t.y,o=r+(p2>>16)*qe[n]|0,i=a+(p2>>16)*Ye[n]|0;En(r,a,o,i,Sn,ld)}var Yn,Ft=0,si=null,kr=0,Rr=0,pi=4;function cd(e){if(e.slopeType===0){Rr=0;return}if(e.slopeType===1){kr=0;return}let t=Ot(Yn.x,Yn.y,e),n=At(0,0,e.dx,e.dy);t===1&&(n=n+Ht>>>0);let a=At(0,0,kr,Rr)-n>>>0;a>Ht&&(a=a+Ht>>>0);let o=n>>>19&8191,i=a>>>19&8191,s=hn(kr,Rr),l=K(s,qe[i]);kr=K(l,qe[o]),Rr=K(l,Ye[o])}function tl(e){let t=e.line;if(!e.isALine||!t)return!0;let n;if(t.flags&pi){let r=zn(t);n=r.range<Yn.height||r.top-Yn.z<Yn.height||r.bottom-Yn.z>al}else{if(Ot(Yn.x,Yn.y,t))return!0;n=!0}return n?(e.frac<Ft&&(Ft=e.frac,si=t),!1):!0}function nl(e){Ir(e,e.x,e.y+e.momy|0)||Ir(e,e.x+e.momx|0,e.y)}function T2(e){Yn=e;let t=0;for(;;){if(++t===3){nl(e);return}let n,r;e.momx>0?(n=e.x+e.radius|0,r=e.x-e.radius|0):(n=e.x-e.radius|0,r=e.x+e.radius|0);let a,o;if(e.momy>0?(a=e.y+e.radius|0,o=e.y-e.radius|0):(a=e.y-e.radius|0,o=e.y+e.radius|0),Ft=65537,si=null,En(n,a,n+e.momx|0,a+e.momy|0,Sn,tl),En(r,a,r+e.momx|0,a+e.momy|0,Sn,tl),En(n,o,n+e.momx|0,o+e.momy|0,Sn,tl),Ft===65537){nl(e);return}if(Ft=Ft-2048|0,Ft>0){let i=K(e.momx,Ft),s=K(e.momy,Ft);if(!Ir(e,e.x+i|0,e.y+s|0)){nl(e);return}}if(Ft=65536-(Ft+2048)|0,Ft>65536&&(Ft=65536),Ft<=0||(kr=K(e.momx,Ft),Rr=K(e.momy,Ft),si&&cd(si),e.momx=kr,e.momy=Rr,Ir(e,e.x+kr|0,e.y+Rr|0)))return}}var ao,w2;function M2(e,t){w2=e,ao=t}function E2(e,t,n){if(n.flags&65536||t===1)return!1;let r=e.tag;for(let a of w2.sectors)if(a.tag===r)for(let o of aa()){if(o.removed||!o.mobj)continue;let i=o.mobj;if(i.removed||i.type!==W.MT_TELEPORTMAN||ao.sectorOfSubSector(i.subSector)!==a)continue;let s=n.x,l=n.y,c=n.z;if(!ao.teleportMove(n,i.x,i.y))return!1;n.z=n.floorZ,n.player&&(n.player.viewZ=n.z+n.player.viewHeight|0);let f=ao.spawnMobj(s,l,c,W.MT_TFOG);N(f,"sfx_telept");let m=i.angle>>>19&8191,h=ao.spawnMobj(i.x+20*qe[m]|0,i.y+20*Ye[m]|0,n.z,W.MT_TFOG);return N(h,"sfx_telept"),n.player&&(n.reactionTime=18),n.angle=i.angle,n.momx=n.momy=n.momz=0,!0}return!1}function fn(e,t){return e.flags&4?e.frontSector===t?e.backSector:e.frontSector:null}function Or(e,t){let n=t.floorHeight;for(let r of t.lineIndices){let a=fn(e.lines[r],t);a&&a.floorHeight<n&&(n=a.floorHeight)}return n}function oo(e,t){let n=-32768e3;for(let r of t.lineIndices){let a=fn(e.lines[r],t);a&&a.floorHeight>n&&(n=a.floorHeight)}return n}function io(e,t,n){let r=Number.MAX_SAFE_INTEGER,a=!1;for(let o of t.lineIndices){let i=fn(e.lines[o],t);i&&i.floorHeight>n&&i.floorHeight<r&&(r=i.floorHeight,a=!0)}return a?r:n}function L2(e,t){let n=2147483647;for(let r of t.lineIndices){let a=fn(e.lines[r],t);a&&a.ceilingHeight<n&&(n=a.ceilingHeight)}return n}function C2(e,t){let n=0;for(let r of t.lineIndices){let a=fn(e.lines[r],t);a&&a.ceilingHeight>n&&(n=a.ceilingHeight)}return n}function pa(e,t,n){let r=n;for(let a of t.lineIndices){let o=fn(e.lines[a],t);o&&o.lightLevel<r&&(r=o.lightLevel)}return r}var lo=0,ha=1,Ct;function N2(e){Ct=e}var Dr=65536;function Cn(e,t,n,r,a,o){if(a===lo){if(o===-1){if(e.floorHeight-t<n){let l=e.floorHeight;return e.floorHeight=n,Ct.changeSector(e,r)&&(e.floorHeight=l,Ct.changeSector(e,r)),2}let s=e.floorHeight;return e.floorHeight=e.floorHeight-t|0,Ct.changeSector(e,r)?(e.floorHeight=s,Ct.changeSector(e,r),1):0}if(e.floorHeight+t>n){let s=e.floorHeight;return e.floorHeight=n,Ct.changeSector(e,r)&&(e.floorHeight=s,Ct.changeSector(e,r)),2}let i=e.floorHeight;return e.floorHeight=e.floorHeight+t|0,Ct.changeSector(e,r)?(r||(e.floorHeight=i,Ct.changeSector(e,r)),1):0}if(o===-1){if(e.ceilingHeight-t<n){let s=e.ceilingHeight;return e.ceilingHeight=n,Ct.changeSector(e,r)&&(e.ceilingHeight=s,Ct.changeSector(e,r)),2}let i=e.ceilingHeight;return e.ceilingHeight=e.ceilingHeight-t|0,Ct.changeSector(e,r)?(r||(e.ceilingHeight=i,Ct.changeSector(e,r)),1):0}if(e.ceilingHeight+t>n){let i=e.ceilingHeight;return e.ceilingHeight=n,Ct.changeSector(e,r)&&(e.ceilingHeight=i,Ct.changeSector(e,r)),2}return e.ceilingHeight=e.ceilingHeight+t|0,Ct.changeSector(e,r),0}var Nt;function k2(e){Nt=e}var R2=()=>0;function I2(e){R2=e}function so(e){let t=Cn(e.sector,e.speed,e.floorDestHeight,e.crush,lo,e.direction);R2()&7||N(e.sector.soundOrg,"sfx_stnmov"),t===2&&(e.sector.specialData=null,(e.direction===1&&e.type===11||e.direction===-1&&e.type===6)&&(e.sector.special=e.newSpecial,e.sector.floorPic=e.texture),gn(e.thinker),N(e.sector.soundOrg,"sfx_pstop"))}function Le(e,t){let n=!1;for(let r of Nt.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a={thinker:{removed:!1,tick:null},type:t,crush:!1,sector:r,direction:1,newSpecial:0,texture:r.floorPic,floorDestHeight:0,speed:Dr};switch(a.thinker.tick=()=>so(a),a.thinker.save={kind:"floor",data:a},r.specialData=a,tt(a.thinker),t){case 0:a.direction=-1,a.floorDestHeight=oo(Nt,r);break;case 1:a.direction=-1,a.floorDestHeight=Or(Nt,r);break;case 2:a.direction=-1,a.speed=Dr*4,a.floorDestHeight=oo(Nt,r),a.floorDestHeight!==r.floorHeight&&(a.floorDestHeight=a.floorDestHeight+8*65536|0);break;case 9:case 3:a.crush=t===9,a.direction=1,a.floorDestHeight=L2(Nt,r),a.floorDestHeight>r.ceilingHeight&&(a.floorDestHeight=r.ceilingHeight),t===9&&(a.floorDestHeight=a.floorDestHeight-8*65536|0);break;case 10:a.direction=1,a.speed=Dr*4,a.floorDestHeight=io(Nt,r,r.floorHeight);break;case 4:a.direction=1,a.floorDestHeight=io(Nt,r,r.floorHeight);break;case 7:a.direction=1,a.floorDestHeight=r.floorHeight+24*65536|0;break;case 12:a.direction=1,a.floorDestHeight=r.floorHeight+512*65536|0;break;case 8:a.direction=1,a.floorDestHeight=r.floorHeight+24*65536|0,r.floorPic=e.frontSector.floorPic,r.special=e.frontSector.special;break;case 6:a.direction=-1,a.floorDestHeight=Or(Nt,r),a.texture=r.floorPic;for(let o of r.lineIndices){let i=fn(Nt.lines[o],r);if(i&&i.floorHeight===a.floorDestHeight){a.texture=i.floorPic,a.newSpecial=i.special;break}}break;case 5:{let o=2147483647;for(let i of r.lineIndices){let s=Nt.lines[i];if(s.flags&4)for(let l of s.sideNum){if(l<0)continue;let c=Nt.source.sideDefs[l];if(!c||!c.bottomTexture||c.bottomTexture==="-")continue;let f=Ct.textureHeight?.(c.bottomTexture);f!==void 0&&f<o&&(o=f)}}a.direction=1,a.floorDestHeight=o<2147483647?r.floorHeight+(o<<16)|0:r.floorHeight;break}default:break}}return n}function co(e,t){let n=!1,r=t===1?16*65536:8*65536,a=t===1?Dr*4:Dr/4;for(let o of Nt.sectors){if(o.tag!==e.tag||o.specialData)continue;n=!0;let i=o,s=i.floorHeight+r|0,l=i.floorPic,c=(m,h)=>{let d={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:m,direction:1,newSpecial:0,texture:m.floorPic,floorDestHeight:h,speed:a};d.thinker.tick=()=>so(d),d.thinker.save={kind:"floor",data:d},m.specialData=d,tt(d.thinker)};c(i,s);let f=!0;for(;f;){f=!1;for(let m of i.lineIndices){let h=Nt.lines[m];if(!(h.flags&4)||h.frontSector!==i)continue;let d=h.backSector;if(!(!d||d.floorPic!==l)&&(s=s+r|0,!d.specialData)){c(d,s),i=d,f=!0;break}}}}return n}function O2(e){let t=!1;for(let n of Nt.sectors){if(n.tag!==e.tag||n.specialData||n.lineIndices.length===0)continue;t=!0;let r=fn(Nt.lines[n.lineIndices[0]],n);if(r)for(let a of r.lineIndices){let o=Nt.lines[a],i=fn(o,r);if(!i||i===n)continue;let s={thinker:{removed:!1,tick:null},type:11,crush:!1,sector:r,direction:1,newSpecial:0,texture:i.floorPic,floorDestHeight:i.floorHeight,speed:Dr/2};s.thinker.tick=()=>so(s),s.thinker.save={kind:"floor",data:s},r.specialData=s,tt(s.thinker);let l={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:n,direction:-1,newSpecial:0,texture:n.floorPic,floorDestHeight:i.floorHeight,speed:Dr/2};l.thinker.tick=()=>so(l),l.thinker.save={kind:"floor",data:l},n.specialData=l,tt(l.thinker);break}}return t}function D2(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>so(n),n.thinker.save={kind:"floor",data:n},e.specialData=n,tt(n.thinker),n}function uo(e,t){let n=e.speed>=Sr*4,r=t?n?"sfx_bdopn":"sfx_doropn":n?"sfx_bdcls":"sfx_dorcls";N(e.sector.soundOrg,r)}var Sr=65536*2,U2=150;var fl;function G2(e){fl=e}function Sa(e){let t=2147483647;for(let n of fl.lines){if(n.frontSector!==e&&n.backSector!==e)continue;let r=n.frontSector===e?n.backSector:n.frontSector;r&&r.ceilingHeight<t&&(t=r.ceilingHeight)}return t}function B2(e){switch(e.direction){case 0:if(--e.topCountdown===0)switch(e.type){case 5:case 0:e.direction=-1,uo(e,!1);break;case 1:e.direction=1,uo(e,!0);break;default:break}break;case 2:--e.topCountdown===0&&e.type===4&&(e.direction=1,e.type=0,uo(e,!0));break;case-1:{let t=Cn(e.sector,e.speed,e.sector.floorHeight,!1,ha,e.direction);if(t===2)switch(e.type){case 5:case 7:case 0:case 2:e.sector.specialData=null,gn(e.thinker);break;case 1:e.direction=0,e.topCountdown=1050;break;default:break}else if(t===1)switch(e.type){case 7:case 2:break;default:e.direction=1,N(e.sector.soundOrg,"sfx_doropn");break}break}case 1:{if(Cn(e.sector,e.speed,e.topHeight,!1,ha,e.direction)===2)switch(e.type){case 5:case 0:e.direction=0,e.topCountdown=e.topWait;break;case 1:case 6:case 3:e.sector.specialData=null,gn(e.thinker);break;default:break}break}}}function hi(e,t){let n={thinker:{removed:!1,tick:null},type:t,sector:e,topHeight:0,speed:Sr,direction:1,topWait:U2,topCountdown:0};return n.thinker.tick=()=>B2(n),n.thinker.save={kind:"door",data:n},e.specialData=n,tt(n.thinker),n}function H2(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>B2(n),n.thinker.save={kind:"door",data:n},e.specialData=n,tt(n.thinker),n}function Z2(e,t){if(e.sideNum[1]<0)return;let r=e.backSector;if(!r)return;let a=t.player;switch(e.special){case 26:case 32:if(!a)return;if(!a.cards[0]&&!a.cards[3]){a.message="YOU NEED A BLUE KEY TO OPEN THIS DOOR",N(t,"sfx_oof");return}break;case 27:case 34:if(!a)return;if(!a.cards[1]&&!a.cards[4]){a.message="YOU NEED A YELLOW KEY TO OPEN THIS DOOR",N(t,"sfx_oof");return}break;case 28:case 33:if(!a)return;if(!a.cards[2]&&!a.cards[5]){a.message="YOU NEED A RED KEY TO OPEN THIS DOOR",N(t,"sfx_oof");return}break}if(r.specialData){let i=r.specialData;switch(e.special){case 1:case 26:case 27:case 28:case 117:if(i.direction===-1)i.direction=1;else{if(!t.player)return;i.direction=-1}return;default:return}}let o=hi(r,0);switch(e.special){case 1:case 26:case 27:case 28:o.type=0;break;case 31:case 32:case 33:case 34:o.type=3,e.special=0;break;case 117:o.type=5,o.speed=Sr*4;break;case 118:o.type=6,e.special=0,o.speed=Sr*4;break;default:break}o.topHeight=Sa(r)-4*65536|0,o.direction=1,uo(o,!0)}function je(e,t){let n=!1;for(let r of fl.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a=hi(r,t);switch(t){case 7:a.topHeight=Sa(r)-4*65536|0,a.direction=-1,a.speed=Sr*4;break;case 2:a.topHeight=Sa(r)-4*65536|0,a.direction=-1;break;case 1:a.topHeight=r.ceilingHeight,a.direction=-1;break;case 5:case 6:a.direction=1,a.speed=Sr*4,a.topHeight=Sa(r)-4*65536|0;break;case 0:case 3:a.direction=1,a.topHeight=Sa(r)-4*65536|0;break;default:break}uo(a,a.direction===1)}return n}function ml(e,t,n){let r=n.player;if(!r)return!1;switch(e.special){case 99:case 133:if(!r.cards[0]&&!r.cards[3])return r.message="YOU NEED A BLUE KEY TO ACTIVATE THIS OBJECT",N(n,"sfx_oof"),!1;break;case 134:case 135:if(!r.cards[2]&&!r.cards[5])return r.message="YOU NEED A RED KEY TO ACTIVATE THIS OBJECT",N(n,"sfx_oof"),!1;break;case 136:case 137:if(!r.cards[1]&&!r.cards[4])return r.message="YOU NEED A YELLOW KEY TO ACTIVATE THIS OBJECT",N(n,"sfx_oof"),!1;break}return je(e,t)}function W2(e){e.special=0;let t=hi(e,0);t.direction=0,t.speed=Sr,t.topCountdown=1050}function V2(e){e.special=0;let t=hi(e,4);t.direction=2,t.speed=Sr,t.topHeight=Sa(e)-4*65536|0,t.topWait=U2,t.topCountdown=300*35}var dl=3,ga=65536;var Fr;function z2(e){Fr=e,xa.length=0}var j2=()=>0;function K2(e){j2=e}var xa=[];function pl(e){switch(e.status){case 0:{let t=Cn(e.sector,e.speed,e.high,e.crush,lo,1);if((e.type===2||e.type===3)&&(j2()&7||N(e.sector.soundOrg,"sfx_stnmov")),t===1&&!e.crush)e.count=e.wait,e.status=1,N(e.sector.soundOrg,"sfx_pstart");else if(t===2)switch(e.count=e.wait,e.status=2,N(e.sector.soundOrg,"sfx_pstop"),e.type){case 4:case 1:case 2:case 3:ud(e);break;default:break}break}case 1:{Cn(e.sector,e.speed,e.low,!1,lo,-1)===2&&(e.count=e.wait,e.status=2,N(e.sector.soundOrg,"sfx_pstop"));break}case 2:--e.count||(e.status=e.sector.floorHeight===e.low?0:1,N(e.sector.soundOrg,"sfx_pstart"));break;case 3:break}}function Y2(e){xa.push(e)}function ud(e){e.sector.specialData=null,gn(e.thinker);let t=xa.indexOf(e);t>=0&&xa.splice(t,1)}function fd(e){for(let t of xa)t.tag===e&&t.status===3&&(t.status=t.oldStatus,t.thinker.tick=()=>pl(t))}function hl(e){for(let t of xa)t.status!==3&&t.tag===e.tag&&(t.oldStatus=t.status,t.status=3,t.thinker.tick=null)}function gt(e,t,n){let r=!1;t===0&&fd(e.tag);for(let a of Fr.sectors){if(a.tag!==e.tag||a.specialData)continue;r=!0;let o={thinker:{removed:!1,tick:null},sector:a,speed:ga,low:0,high:0,wait:0,count:0,status:0,oldStatus:0,crush:!1,tag:e.tag,type:t};switch(o.thinker.tick=()=>pl(o),o.thinker.save={kind:"plat",data:o},a.specialData=o,tt(o.thinker),t){case 3:o.speed=ga/2,a.floorPic=e.frontSector.floorPic,o.high=io(Fr,a,a.floorHeight),o.wait=0,o.status=0,a.special=0;break;case 2:o.speed=ga/2,a.floorPic=e.frontSector.floorPic,o.high=a.floorHeight+n*65536|0,o.wait=0,o.status=0;break;case 1:o.speed=ga*4,o.low=Or(Fr,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*dl,o.status=1;break;case 4:o.speed=ga*8,o.low=Or(Fr,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*dl,o.status=1;break;case 0:o.speed=ga,o.low=Or(Fr,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=oo(Fr,a),o.high<a.floorHeight&&(o.high=a.floorHeight),o.wait=35*dl,o.status=md()&1?0:1;break;default:break}let i=t===2||t===3?"sfx_stnmov":"sfx_pstart";N(o.sector.soundOrg,i),Y2(o)}return r}function X2(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.status===3?null:()=>pl(n),n.thinker.save={kind:"plat",data:n},e.specialData=n,tt(n.thinker),Y2(n),n}var md=()=>q();var Ur=65536;var Sl,ba=[];function $2(e){Sl=e,ba.length=0}var gl=()=>0;function Q2(e){gl=e}function xl(e){switch(e.direction){case 0:break;case 1:{let t=Cn(e.sector,e.speed,e.topHeight,!1,ha,e.direction);if(!(gl()&7)&&e.type!==5&&N(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 1:q2(e);break;case 5:N(e.sector.soundOrg,"sfx_pstop");case 4:case 3:e.direction=-1;break;default:break}break}case-1:{let t=Cn(e.sector,e.speed,e.bottomHeight,e.crush,ha,e.direction);if(!(gl()&7)&&e.type!==5&&N(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 5:N(e.sector.soundOrg,"sfx_pstop");case 3:e.speed=Ur,e.direction=1;break;case 4:e.direction=1;break;case 2:case 0:q2(e);break;default:break}else if(t===1)switch(e.type){case 5:case 3:case 2:e.speed=Ur/8;break;default:break}break}}}function J2(e){ba.push(e)}function q2(e){e.sector.specialData=null,gn(e.thinker);let t=ba.indexOf(e);t>=0&&ba.splice(t,1)}function dd(e){for(let t of ba)t.tag===e.tag&&t.direction===0&&(t.direction=t.oldDirection,t.thinker.tick=()=>xl(t))}function bl(e){let t=!1;for(let n of ba)n.tag===e.tag&&n.direction!==0&&(n.oldDirection=n.direction,n.direction=0,n.thinker.tick=null,t=!0);return t}function mn(e,t){(t===4||t===5||t===3)&&dd(e);let n=!1;for(let r of Sl.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a={thinker:{removed:!1,tick:null},type:t,sector:r,bottomHeight:0,topHeight:0,speed:Ur,crush:!1,direction:-1,tag:r.tag,oldDirection:-1};switch(a.thinker.tick=()=>xl(a),a.thinker.save={kind:"ceiling",data:a},r.specialData=a,tt(a.thinker),t){case 4:a.crush=!0,a.topHeight=r.ceilingHeight,a.bottomHeight=r.floorHeight+8*65536|0,a.direction=-1,a.speed=Ur*2;break;case 5:case 3:a.crush=!0,a.topHeight=r.ceilingHeight,a.bottomHeight=r.floorHeight+8*65536|0,a.direction=-1,a.speed=Ur;break;case 2:case 0:a.bottomHeight=r.floorHeight,t!==0&&(a.bottomHeight=a.bottomHeight+8*65536|0),a.direction=-1,a.speed=Ur;break;case 1:a.topHeight=C2(Sl,r),a.direction=1,a.speed=Ur;break}J2(a)}return n}function ef(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.direction===0?null:()=>xl(n),n.thinker.save={kind:"ceiling",data:n},e.specialData=n,tt(n.thinker),J2(n),n}var pd=5,vl=15,_l=35,Si=8,vn;function tf(e){vn=e}function nf(e){--e.count||(e.sector.lightLevel===e.maxLight?(e.sector.lightLevel=e.minLight,e.count=(q()&e.minTime)+1):(e.sector.lightLevel=e.maxLight,e.count=(q()&e.maxTime)+1))}function hd(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:pa(vn,e,e.lightLevel),maxTime:64,minTime:7,count:0};t.count=(q()&t.maxTime)+1,tt({removed:!1,tick:()=>nf(t),save:{kind:"lightFlash",data:t}})}function rf(e){--e.count||(e.sector.lightLevel===e.minLight?(e.sector.lightLevel=e.maxLight,e.count=e.brightTime):(e.sector.lightLevel=e.minLight,e.count=e.darkTime))}function va(e,t,n){let r={sector:e,darkTime:t,brightTime:pd,maxLight:e.lightLevel,minLight:pa(vn,e,e.lightLevel),count:0};r.minLight===r.maxLight&&(r.minLight=0),e.special=0,r.count=n?1:(q()&7)+1,tt({removed:!1,tick:()=>rf(r),save:{kind:"strobe",data:r}})}function af(e){e.direction===-1?(e.sector.lightLevel-=Si,e.sector.lightLevel<=e.minLight&&(e.sector.lightLevel+=Si,e.direction=1)):(e.sector.lightLevel+=Si,e.sector.lightLevel>=e.maxLight&&(e.sector.lightLevel-=Si,e.direction=-1))}function Sd(e){let t={sector:e,minLight:pa(vn,e,e.lightLevel),maxLight:e.lightLevel,direction:-1};e.special=0,tt({removed:!1,tick:()=>af(t),save:{kind:"glow",data:t}})}function of(e){if(--e.count)return;let t=(q()&3)*16;e.sector.lightLevel-t<e.minLight?e.sector.lightLevel=e.minLight:e.sector.lightLevel=e.maxLight-t,e.count=4}function gd(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:pa(vn,e,e.lightLevel)+16,count:4};tt({removed:!1,tick:()=>of(t),save:{kind:"fireFlicker",data:t}})}function sf(e){for(let t of vn.sectors)t.tag===e.tag&&(t.specialData||va(t,_l,!1))}function lf(e){for(let t of vn.sectors)t.tag===e.tag&&(t.lightLevel=pa(vn,t,t.lightLevel))}function cf(e,t){let n={sector:e,...t};tt({removed:!1,tick:()=>nf(n),save:{kind:"lightFlash",data:n}})}function uf(e,t){let n={sector:e,...t};tt({removed:!1,tick:()=>rf(n),save:{kind:"strobe",data:n}})}function ff(e,t){let n={sector:e,...t};tt({removed:!1,tick:()=>af(n),save:{kind:"glow",data:n}})}function mf(e,t){let n={sector:e,...t};tt({removed:!1,tick:()=>of(n),save:{kind:"fireFlicker",data:n}})}function er(e,t){for(let n of vn.sectors)if(n.tag===e.tag){if(t===0)for(let r of n.lineIndices){let a=fn(vn.lines[r],n);a&&a.lightLevel>t&&(t=a.lightLevel)}n.lightLevel=t}}function df(){let e=0;for(let t of vn.sectors)switch(t.special){case 1:hd(t);break;case 2:va(t,vl,!1);break;case 3:va(t,_l,!1);break;case 4:va(t,vl,!1),t.special=4;break;case 8:Sd(t);break;case 9:e++;break;case 10:W2(t);break;case 12:va(t,_l,!0);break;case 13:va(t,vl,!0);break;case 14:V2(t);break;case 17:gd(t);break;default:break}return e}var xd=35,bd=["topTexture","midTexture","bottomTexture"],gi=new Map,xi=[],Nn=[],_a=!1;function bi(e,t){gi=new Map;for(let n of e){if(!n.startsWith("SW1"))continue;let r="SW2"+n.slice(3);e.has(r)&&(gi.set(n,r),gi.set(r,n))}xi=t,Nn=[],_a=!1}function vd(e,t,n,r,a,o,i){for(let l of Nn)if(l.timer>0&&l.line===e)return;let s=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1};Nn.push({line:e,side:t,slot:n,restore:r,timer:a,x:o,y:i,soundOrg:s})}function ye(e,t,n=e.special){t||(e.special=0);let r=xi[e.sideNum[0]];if(!r)return;let a=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1},o=n===11||n===51?"sfx_swtchx":"sfx_swtchn";for(let i of bd){let s=gi.get(r[i]);if(s===void 0)continue;if(t&&Nn.some(c=>c.timer>0&&c.line===e)){N(a,o);return}let l=r[i];r[i]=s,_a=!0,N(a,o),t&&vd(e,r,i,l,xd,a.x,a.y);return}}function pf(){for(let e=Nn.length-1;e>=0;e--){let t=Nn[e];--t.timer>0||(t.side[t.slot]=t.restore,_a=!0,N(t.soundOrg,"sfx_swtchn"),Nn.splice(e,1))}}function hf(){let e=_a;return _a=!1,e}function Sf(){let e=[];for(let t of Nn){let n=xi.indexOf(t.side);n>=0&&e.push({sideIndex:n,slot:t.slot,restore:t.restore,timer:t.timer,x:t.x,y:t.y})}return e}function gf(e){Nn=[],_a=!1;for(let t of e){let n=xi[t.sideIndex];!n||t.timer<=0||Nn.push({side:n,slot:t.slot,restore:t.restore,timer:t.timer|0,x:t.x|0,y:t.y|0,soundOrg:{x:t.x|0,y:t.y|0}})}}var Qt={};function xf(e){Qt=e}var vi=[],_i=!1;function bf(e,t){vi=[],_i=!1;for(let n of e){if(n.special!==48)continue;let r=t[n.sideNum[0]];r&&vi.push(r)}}function vf(){if(vi.length!==0){for(let e of vi)e.textureOffset+=1;_i=!0}}function _f(){let e=_i;return _i=!1,e}function yf(e,t){let n=e.mo,r=n.sector;if(r&&n.z===r.floorHeight)switch(r.special){case 5:!e.powers[3]&&!(t&31)&&Qt.damageMobj?.(n,null,null,10);break;case 7:!e.powers[3]&&!(t&31)&&Qt.damageMobj?.(n,null,null,5);break;case 16:case 4:(!e.powers[3]||q()<5)&&(t&31||Qt.damageMobj?.(n,null,null,20));break;case 9:e.secretCount++,r.special=0;break;case 11:e.cheatGod=!1,t&31||Qt.damageMobj?.(n,null,null,20),e.health<=10&&Qt.exitLevel?.(!1);break;default:break}}function Pf(e,t){if(!e.player&&t.special!==46)return;let n=t.special;switch(t.special){case 24:Le(t,3)&&ye(t,!1,n);break;case 46:je(t,3)&&ye(t,!0,n);break;case 47:gt(t,3,0)&&ye(t,!1,n);break}}function yl(e,t,n){if(n)return!1;let r=t.special;if(!e.player){if(t.flags&32)return!1;switch(t.special){case 1:case 32:case 33:case 34:break;default:return!1}}switch(t.special){case 1:case 26:case 27:case 28:case 31:case 32:case 33:case 34:case 117:case 118:return Z2(t,e),!0;case 7:return co(t,0)&&ye(t,!1,r),!0;case 9:return O2(t)&&ye(t,!1,r),!0;case 11:return ye(t,!1,r),Qt.exitLevel?.(!1),!0;case 14:return gt(t,2,32)&&ye(t,!1,r),!0;case 15:return gt(t,2,24)&&ye(t,!1,r),!0;case 18:return Le(t,4)&&ye(t,!1,r),!0;case 20:return gt(t,3,0)&&ye(t,!1,r),!0;case 21:return gt(t,1,0)&&ye(t,!1,r),!0;case 23:return Le(t,1)&&ye(t,!1,r),!0;case 29:return je(t,0)&&ye(t,!1,r),!0;case 41:return mn(t,0)&&ye(t,!1,r),!0;case 49:return mn(t,3)&&ye(t,!1,r),!0;case 50:return je(t,2)&&ye(t,!1,r),!0;case 51:return ye(t,!1,r),Qt.exitLevel?.(!0),!0;case 55:return Le(t,9)&&ye(t,!1,r),!0;case 71:return Le(t,2)&&ye(t,!1,r),!0;case 101:return Le(t,3)&&ye(t,!1,r),!0;case 102:return Le(t,0)&&ye(t,!1,r),!0;case 103:return je(t,3)&&ye(t,!1,r),!0;case 111:return je(t,5)&&ye(t,!1,r),!0;case 112:return je(t,6)&&ye(t,!1,r),!0;case 113:return je(t,7)&&ye(t,!1,r),!0;case 122:return gt(t,4,0)&&ye(t,!1,r),!0;case 127:return co(t,1)&&ye(t,!1,r),!0;case 131:return Le(t,10)&&ye(t,!1,r),!0;case 133:case 135:case 137:return ml(t,6,e)&&ye(t,!1,r),!0;case 140:return Le(t,12)&&ye(t,!1,r),!0;case 42:return je(t,2)&&ye(t,!0,r),!0;case 43:return mn(t,0)&&ye(t,!0,r),!0;case 45:return Le(t,0)&&ye(t,!0,r),!0;case 60:return Le(t,1)&&ye(t,!0,r),!0;case 61:return je(t,3)&&ye(t,!0,r),!0;case 62:return gt(t,1,1)&&ye(t,!0,r),!0;case 63:return je(t,0)&&ye(t,!0,r),!0;case 64:return Le(t,3)&&ye(t,!0,r),!0;case 65:return Le(t,9)&&ye(t,!0,r),!0;case 66:return gt(t,2,24)&&ye(t,!0,r),!0;case 67:return gt(t,2,32)&&ye(t,!0,r),!0;case 68:return gt(t,3,0)&&ye(t,!0,r),!0;case 69:return Le(t,4)&&ye(t,!0,r),!0;case 70:return Le(t,2)&&ye(t,!0,r),!0;case 99:case 134:case 136:return ml(t,6,e)&&ye(t,!0,r),!0;case 114:return je(t,5)&&ye(t,!0,r),!0;case 115:return je(t,6)&&ye(t,!0,r),!0;case 116:return je(t,7)&&ye(t,!0,r),!0;case 123:return gt(t,4,0)&&ye(t,!0,r),!0;case 132:return Le(t,10)&&ye(t,!0,r),!0;case 138:return er(t,255),ye(t,!0,r),!0;case 139:return er(t,35),ye(t,!0,r),!0;default:return!1}}function Af(e,t,n){if(!n.player){if(n.flags&65536)return!1;switch(e.special){case 39:case 97:case 125:case 126:case 4:case 10:case 88:break;default:return!1}}switch(e.special){case 2:return je(e,3)&&(e.special=0),!0;case 3:return je(e,2)&&(e.special=0),!0;case 4:return je(e,0)&&(e.special=0),!0;case 16:return je(e,1)&&(e.special=0),!0;case 108:return je(e,5)&&(e.special=0),!0;case 109:return je(e,6)&&(e.special=0),!0;case 110:return je(e,7)&&(e.special=0),!0;case 5:return Le(e,3)&&(e.special=0),!0;case 8:return co(e,0)&&(e.special=0),!0;case 19:return Le(e,0)&&(e.special=0),!0;case 22:return gt(e,3,0)&&(e.special=0),!0;case 30:return Le(e,5)&&(e.special=0),!0;case 36:return Le(e,2)&&(e.special=0),!0;case 37:return Le(e,6)&&(e.special=0),!0;case 38:return Le(e,1)&&(e.special=0),!0;case 56:return Le(e,9)&&(e.special=0),!0;case 58:return Le(e,7)&&(e.special=0),!0;case 59:return Le(e,8)&&(e.special=0),!0;case 100:return co(e,1)&&(e.special=0),!0;case 119:return Le(e,4)&&(e.special=0),!0;case 130:return Le(e,10)&&(e.special=0),!0;case 10:return gt(e,1,0)&&(e.special=0),!0;case 53:return gt(e,0,0),e.special=0,!0;case 54:return hl(e),e.special=0,!0;case 121:return gt(e,4,0)&&(e.special=0),!0;case 6:return mn(e,4)&&(e.special=0),!0;case 25:return mn(e,3)&&(e.special=0),!0;case 40:return mn(e,1),Le(e,1),e.special=0,!0;case 44:return mn(e,2)&&(e.special=0),!0;case 57:return bl(e)&&(e.special=0),!0;case 141:return mn(e,5),e.special=0,!0;case 12:return er(e,0),e.special=0,!0;case 13:return er(e,255),e.special=0,!0;case 17:return sf(e),e.special=0,!0;case 35:return er(e,35),e.special=0,!0;case 104:return lf(e),e.special=0,!0;case 39:return Qt.teleport?.(e,t,n)&&(e.special=0),!0;case 125:return!n.player&&Qt.teleport?.(e,t,n)&&(e.special=0),!0;case 52:return Qt.exitLevel?.(!1),!0;case 124:return Qt.exitLevel?.(!0),!0;case 72:return mn(e,2),!0;case 73:return mn(e,3),!0;case 74:return bl(e),!0;case 75:return je(e,2),!0;case 76:return je(e,1),!0;case 77:return mn(e,4),!0;case 79:return er(e,35),!0;case 80:return er(e,0),!0;case 81:return er(e,255),!0;case 82:return Le(e,1),!0;case 83:return Le(e,0),!0;case 84:return Le(e,6),!0;case 86:return je(e,3),!0;case 87:return gt(e,0,0),!0;case 88:return gt(e,1,0),!0;case 89:return hl(e),!0;case 90:return je(e,0),!0;case 91:return Le(e,3),!0;case 92:return Le(e,7),!0;case 93:return Le(e,8),!0;case 94:return Le(e,9),!0;case 95:return gt(e,3,0),!0;case 96:return Le(e,5),!0;case 97:return Qt.teleport?.(e,t,n),!0;case 98:return Le(e,2),!0;case 105:return je(e,5),!0;case 106:return je(e,6),!0;case 107:return je(e,7),!0;case 120:return gt(e,4,0),!0;case 126:return n.player||Qt.teleport?.(e,t,n),!0;case 128:return Le(e,4),!0;case 129:return Le(e,10),!0;default:return!1}}var Mf=1073741824,Pd=2147483648;var yi=Mf/18|0,Tf=1048576,ya=0,Ut=1;var fo=!1;function wf(e,t,n){let r=t>>>19&8191,a=e.mo;a.momx=a.momx+K(n,qe[r])|0,a.momy=a.momy+K(n,Ye[r])|0}function Ad(e){let t=e.cmd,n=e.mo;n.angle=n.angle+(t.angleTurn<<16)>>>0,fo=n.z<=n.floorZ,t.forwardMove!==0&&fo&&wf(e,n.angle,t.forwardMove*2048),t.sideMove!==0&&fo&&wf(e,n.angle-Mf>>>0,t.sideMove*2048),(t.forwardMove!==0||t.sideMove!==0)&&n.state===Fe.S_PLAY&&He(n,Fe.S_PLAY_RUN1)}function Ef(e,t){let n=e.mo;if(e.bob=K(n.momx,n.momx)+K(n.momy,n.momy)|0,e.bob>>=2,e.bob>Tf&&(e.bob=Tf),!fo){e.viewZ=n.z+Mn|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0),e.viewZ=n.z+e.viewHeight|0;return}let r=8192/20*t&8191,a=K(e.bob/2,Ye[r]);e.state===ya&&(e.viewHeight=e.viewHeight+e.deltaViewHeight|0,e.viewHeight>Mn&&(e.viewHeight=Mn,e.deltaViewHeight=0),e.viewHeight<Mn/2&&(e.viewHeight=Mn/2,e.deltaViewHeight<=0&&(e.deltaViewHeight=1)),e.deltaViewHeight!==0&&(e.deltaViewHeight=e.deltaViewHeight+65536/4|0,e.deltaViewHeight===0&&(e.deltaViewHeight=1))),e.viewZ=n.z+e.viewHeight+a|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0)}var Lf=1,Al=2,Tl=4,Td=56,wl=3,wd=128,Cf={gameMode:()=>"registered"};function Nf(e){Cf=e}function Md(e,t,n=Cf.gameMode()){if(e.state===Ut||e.health<=0)return!1;let r=e.pendingWeapon!==kn?e.pendingWeapon:e.readyWeapon,a=t;if(a===te.wp_fist&&e.weaponOwned[te.wp_chainsaw]&&r!==te.wp_chainsaw&&(a=te.wp_chainsaw),n==="commercial"&&a===te.wp_shotgun&&e.weaponOwned[te.wp_supershotgun]&&r!==te.wp_supershotgun&&Pi(e,te.wp_supershotgun)&&(a=te.wp_supershotgun),n==="shareware"&&(a===te.wp_plasma||a===te.wp_bfg)||!e.weaponOwned[a]||!Pi(e,a)||a===r)return!1;let o=Xe[e.readyWeapon],i=o!==void 0&&e.psprites[Jt].state===o.downState;return a===e.readyWeapon&&!i?e.pendingWeapon=kn:e.pendingWeapon=a,!0}function Ed(e,t){let n=e.mo;if(Ml(e),e.viewHeight>6*65536&&(e.viewHeight=e.viewHeight-65536|0),e.viewHeight<6*65536&&(e.viewHeight=6*65536),e.deltaViewHeight=0,e.pitch!==0&&(e.pitch*=.85,Math.abs(e.pitch)<.005&&(e.pitch=0)),fo=n.z<=n.floorZ,Ef(e,t),e.attacker&&e.attacker!==n){let r=At(n.x,n.y,e.attacker.x,e.attacker.y),a=r-n.angle>>>0;a<yi||a>-yi>>>0?(n.angle=r,e.damageCount&&e.damageCount--):a<Pd?n.angle=n.angle+yi>>>0:n.angle=n.angle-yi>>>0}else e.damageCount&&e.damageCount--}function kf(e,t){let n=e.mo;if(n.flags&I.MF_JUSTATTACKED&&(e.cmd.angleTurn=0,e.cmd.forwardMove=51200/512|0,e.cmd.sideMove=0,n.flags&=~I.MF_JUSTATTACKED),e.state===Ut){Ed(e,t);return}if(n.reactionTime?n.reactionTime--:Ad(e),Ef(e,t),e.mo.sector?.special&&yf(e,t),e.cmd.buttons&wd&&(e.cmd.buttons=0),e.cmd.buttons&Tl){let a=(e.cmd.buttons&Td)>>wl;Md(e,a)}e.cmd.buttons&Al?e.useDown||(A2(e),e.useDown=!0):e.useDown=!1,Ml(e);let r=e.powers;r[1]&&r[1]++,r[0]&&r[0]--,r[2]&&!--r[2]&&(e.mo.flags&=~I.MF_SHADOW),r[5]&&r[5]--,r[3]&&r[3]--,e.damageCount&&e.damageCount--,e.bonusCount&&e.bonusCount--}var Ld=65536*6,Cd=65536*6,El=128*65536,Ll=32*65536,Rf=40,Jt=0,Rn=1,Cl=2,kn=-1;function If(){return Array.from({length:Cl},()=>({state:0,tics:0,sx:0,sy:0}))}var $e;function Of(e){$e=e}function mo(e,t){return t===te.wp_plasma?e.checkNumForName("PLSGA0")>=0:t===te.wp_bfg?e.checkNumForName("BFGGA0")>=0:t===te.wp_supershotgun?e.checkNumForName("SHT2A0")>=0:t>=0&&t<te.wp_nochange}var Ai=64*65536,Df=2048*65536,Pa=0;function en(e,t,n){let r=e.psprites[t];do{if(!n){r.state=0;break}let a=rt[n];if(r.state=n,r.tics=a.tics,a.action&&(kd(a.action,e,r),!r.state))break;n=rt[r.state].nextState}while(!r.tics)}function Ff(e){e.pendingWeapon===kn&&(e.pendingWeapon=e.readyWeapon),e.pendingWeapon===te.wp_chainsaw&&N(e.mo,"sfx_sawup");let t=Xe[e.pendingWeapon].upState;e.pendingWeapon=kn,e.psprites[Jt].sy=El,en(e,Jt,t)}function Nd(e){return e===te.wp_bfg?Rf:e===te.wp_supershotgun?2:1}function Pi(e,t){let n=Xe[t];return n?n.ammo===at.am_noammo?!0:e.ammo[n.ammo]>=Nd(t):!1}function Nl(e){if(Pi(e,e.readyWeapon))return!0;let t=n=>!$e?.weaponAvailable||$e.weaponAvailable(n);do e.weaponOwned[te.wp_plasma]&&e.ammo[at.am_cell]&&t(te.wp_plasma)?e.pendingWeapon=te.wp_plasma:e.weaponOwned[te.wp_supershotgun]&&e.ammo[at.am_shell]>2&&t(te.wp_supershotgun)?e.pendingWeapon=te.wp_supershotgun:e.weaponOwned[te.wp_chaingun]&&e.ammo[at.am_clip]?e.pendingWeapon=te.wp_chaingun:e.weaponOwned[te.wp_shotgun]&&e.ammo[at.am_shell]?e.pendingWeapon=te.wp_shotgun:e.ammo[at.am_clip]?e.pendingWeapon=te.wp_pistol:e.weaponOwned[te.wp_chainsaw]?e.pendingWeapon=te.wp_chainsaw:e.weaponOwned[te.wp_missile]&&e.ammo[at.am_misl]?e.pendingWeapon=te.wp_missile:e.weaponOwned[te.wp_bfg]&&e.ammo[at.am_cell]>40&&t(te.wp_bfg)?e.pendingWeapon=te.wp_bfg:e.pendingWeapon=te.wp_fist;while(e.pendingWeapon===kn);return en(e,Jt,Xe[e.readyWeapon].downState),!1}function Uf(e){Nl(e)&&(He(e.mo,Fe.S_PLAY_ATK1),en(e,Jt,Xe[e.readyWeapon].atkState),$e.noiseAlert(e.mo,e.mo))}function Gf(e){en(e,Jt,Xe[e.readyWeapon].downState)}function Bf(e,t){let n=e.mo;if((n.state===Fe.S_PLAY_ATK1||n.state===Fe.S_PLAY_ATK2)&&He(n,Fe.S_PLAY),e.readyWeapon===te.wp_chainsaw&&t.state===Fe.S_SAW&&N(n,"sfx_sawidl"),e.pendingWeapon!==kn||!e.health){en(e,Jt,Xe[e.readyWeapon].downState);return}if(e.cmd.buttons&1){if(!e.attackDown||e.readyWeapon!==te.wp_missile&&e.readyWeapon!==te.wp_bfg){e.attackDown=!0,Uf(e);return}}else e.attackDown=!1;let r=128*Rd()&8191;t.sx=65536+K(e.bob,qe[r])|0,r&=8192/2-1,t.sy=Ll+K(e.bob,Ye[r])|0}function kl(e,t){e.cmd.buttons&1&&e.pendingWeapon===kn&&e.health?(e.refire++,Uf(e)):(e.refire=0,Nl(e))}function Hf(e,t){Nl(e)}function Zf(e,t){if(t.sy=t.sy+Ld|0,!(t.sy<El)){if(e.state===Ut){t.sy=El;return}if(!e.health){en(e,Jt,0);return}e.readyWeapon=e.pendingWeapon,Ff(e)}}function Wf(e,t){t.sy=t.sy-Cd|0,!(t.sy>Ll)&&(t.sy=Ll,en(e,Jt,Xe[e.readyWeapon].readyState))}function Vf(e,t){He(e.mo,Fe.S_PLAY_ATK2),en(e,Rn,Xe[e.readyWeapon].flashState)}function Ti(e){let t=e.player,n=t?Lr(t.pitch):0;if(t&&t.autoAim===!1){Pa=n;return}let r=e.angle;Pa=$e.aimLineAttack(e,r,1024*65536,n),$e.lineTarget()||(r=r+(1<<26)>>>0,Pa=$e.aimLineAttack(e,r,1024*65536,n),$e.lineTarget()||(r=r-(2<<26)>>>0,Pa=$e.aimLineAttack(e,r,1024*65536,n)))}function Rl(e,t){let n=5*(q()%3+1),r=e.angle;t||(r=r+(q()-q()<<18)>>>0),$e.lineAttack(e,r,Df,Pa,n)}function zf(e,t){let n=q()%10+1<<1;e.powers[1]&&(n*=10);let r=e.mo,a=r.angle+(q()-q()<<18)>>>0,o=Lr(e.pitch),i=e.autoAim!==!1,s=i?$e.aimLineAttack(r,a,Ai,o):o;$e.lineAttack(r,a,Ai,s,n);let l=i?$e.lineTarget():$e.lastShootTarget?.()??$e.lineTarget();l&&(N(r,"sfx_punch"),r.angle=At(r.x,r.y,l.x,l.y))}function jf(e,t){let n=e.mo;N(n,"sfx_pistol"),He(n,Fe.S_PLAY_ATK2),e.ammo[Xe[e.readyWeapon].ammo]--,en(e,Rn,Xe[e.readyWeapon].flashState),Ti(n),Rl(n,!e.refire)}function Kf(e,t){let n=e.mo;N(n,"sfx_shotgn"),He(n,Fe.S_PLAY_ATK2),e.ammo[Xe[e.readyWeapon].ammo]--,en(e,Rn,Xe[e.readyWeapon].flashState),Ti(n);for(let r=0;r<7;r++)Rl(n,!1)}function Yf(e,t){let n=e.mo;e.ammo[Xe[e.readyWeapon].ammo]&&(N(n,"sfx_pistol"),He(n,Fe.S_PLAY_ATK2),e.ammo[Xe[e.readyWeapon].ammo]--,en(e,Rn,Xe[e.readyWeapon].flashState+t.state-Fe.S_CHAIN1),Ti(n),Rl(n,!e.refire))}function Xf(e,t){let n=2*(q()%10+1),r=e.mo,a=r.angle+(q()-q()<<18)>>>0,o=Lr(e.pitch),i=e.autoAim!==!1,s=i?$e.aimLineAttack(r,a,Ai+1,o):o;$e.lineAttack(r,a,Ai+1,s,n);let l=i?$e.lineTarget():$e.lastShootTarget?.()??$e.lineTarget();if(!l){N(r,"sfx_sawful");return}N(r,"sfx_sawhit");let c=At(r.x,r.y,l.x,l.y),f=c-r.angle>>>0;f>Ht?(f|0)<-Et/20?r.angle=c+Et/21>>>0:r.angle=r.angle-Et/20>>>0:f>Et/20?r.angle=c-Et/21>>>0:r.angle=r.angle+Et/20>>>0,r.flags|=I.MF_JUSTATTACKED}function qf(e,t){e.ammo[Xe[e.readyWeapon].ammo]--,$e.spawnPlayerMissile(e.mo,W.MT_ROCKET)}function $f(e,t){e.ammo[Xe[e.readyWeapon].ammo]--,en(e,Rn,Xe[e.readyWeapon].flashState+(q()&1)),$e.spawnPlayerMissile(e.mo,W.MT_PLASMA)}function Qf(e,t){e.ammo[Xe[e.readyWeapon].ammo]-=Rf,$e.spawnPlayerMissile(e.mo,W.MT_BFG)}function Jf(e,t){N(e.mo,"sfx_bfg")}function e3(e){let t=e.target;if(!t)return;let n=t.player,r=n?n.autoAim!==!1:!0,a=n?Lr(n.pitch):0;for(let o=0;o<40;o++){let i=e.angle-Et/2+Et/40*o>>>0,s;if(r?($e.aimLineAttack(t,i,1024*65536,a),s=$e.lineTarget()):s=$e.traceLineTarget?.(t,i,1024*65536,a)??null,!s)continue;$e.spawnMobj(s.x,s.y,s.z+(s.height>>2)|0,W.MT_EXTRABFG);let l=0;for(let c=0;c<15;c++)l+=(q()&7)+1;$e.damageMobj(s,t,t,l)}}function t3(e,t){let n=e.mo;N(n,"sfx_dshtgn"),He(n,Fe.S_PLAY_ATK2),e.ammo[Xe[e.readyWeapon].ammo]-=2,en(e,Rn,Xe[e.readyWeapon].flashState),Ti(n);for(let r=0;r<20;r++){let a=5*(q()%3+1),o=n.angle+(q()-q()<<19)>>>0;$e.lineAttack(n,o,Df,Pa+(q()-q()<<5)|0,a)}}function n3(e,t){N(e.mo,"sfx_dbopn")}function r3(e,t){N(e.mo,"sfx_dbload")}function a3(e,t){N(e.mo,"sfx_dbcls"),kl(e,t)}function o3(e,t){e.extraLight=0}function i3(e,t){e.extraLight=1}function s3(e,t){e.extraLight=2}function l3(e){for(let t=0;t<Cl;t++)e.psprites[t].state=0;e.pendingWeapon=e.readyWeapon,Ff(e)}function Ml(e){for(let t=0;t<Cl;t++){let n=e.psprites[t];n.state&&n.tics!==-1&&(n.tics--,n.tics||en(e,t,rt[n.state].nextState))}e.psprites[Rn].sx=e.psprites[Jt].sx,e.psprites[Rn].sy=e.psprites[Jt].sy}var c3=new Map;function u3(e){for(let[t,n]of Object.entries(e))c3.set(t,n)}function kd(e,t,n){c3.get(e)?.(t,n)}var f3=()=>0;function m3(e){f3=e}var Rd=()=>f3();var po=0;function d3(){po=0}function p3(e){po=e|0}function Gt(){return po}function Il(e){for(let t of e)kf(t,po);Fc(),pf(),vf(),po++}var Od=100,Dd=[0,100,200],Fd={ARM1:"PICKED UP THE ARMOR",ARM2:"PICKED UP THE MEGAARMOR",BON1:"PICKED UP A HEALTH BONUS",BON2:"PICKED UP AN ARMOR BONUS",SOUL:"PICKED UP A SOULSPHERE",MEGA:"PICKED UP A MEGASPHERE",BKEY:"PICKED UP A BLUE KEYCARD",YKEY:"PICKED UP A YELLOW KEYCARD",RKEY:"PICKED UP A RED KEYCARD",BSKU:"PICKED UP A BLUE SKULL KEY",YSKU:"PICKED UP A YELLOW SKULL KEY",RSKU:"PICKED UP A RED SKULL KEY",STIM:"PICKED UP A STIMPACK",MEDI:"PICKED UP A MEDIKIT",PINV:"PICKED UP INVULNERABILITY",PSTR:"PICKED UP BERSERK",PINS:"PICKED UP PARTIAL INVISIBILITY",SUIT:"PICKED UP A RADIATION SUIT",PMAP:"PICKED UP THE AREA MAP",PVIS:"PICKED UP LIGHT GOGGLES",CLIP:"PICKED UP A CLIP",AMMO:"PICKED UP A BOX OF BULLETS",ROCK:"PICKED UP A ROCKET",BROK:"PICKED UP A BOX OF ROCKETS",CELL:"PICKED UP AN ENERGY CELL",CELP:"PICKED UP AN ENERGY CELL PACK",SHEL:"PICKED UP SOME SHOTGUN SHELLS",SBOX:"PICKED UP A BOX OF SHELLS",BPAK:"PICKED UP A BACKPACK",BFUG:"PICKED UP THE BFG9000",MGUN:"PICKED UP THE CHAINGUN",CSAW:"PICKED UP THE CHAINSAW",LAUN:"PICKED UP THE ROCKET LAUNCHER",PLAS:"PICKED UP THE PLASMA GUN",SHOT:"PICKED UP THE SHOTGUN",SGN2:"PICKED UP THE SUPER SHOTGUN"};function In(e,t,n){if(t===at.am_noammo||t<0||t>=vr.length||e.ammo[t]===e.maxAmmo[t])return!1;let r=n?n*es[t]:es[t]/2|0,a=wi.skill();(a===0||a===4)&&(r<<=1);let o=e.ammo[t];if(e.ammo[t]+=r,e.ammo[t]>e.maxAmmo[t]&&(e.ammo[t]=e.maxAmmo[t]),o)return!0;switch(t){case at.am_clip:e.readyWeapon===te.wp_fist&&(e.pendingWeapon=e.weaponOwned[te.wp_chaingun]?te.wp_chaingun:te.wp_pistol);break;case at.am_shell:(e.readyWeapon===te.wp_fist||e.readyWeapon===te.wp_pistol)&&e.weaponOwned[te.wp_shotgun]&&(e.pendingWeapon=te.wp_shotgun);break;case at.am_cell:(e.readyWeapon===te.wp_fist||e.readyWeapon===te.wp_pistol)&&e.weaponOwned[te.wp_plasma]&&(e.pendingWeapon=te.wp_plasma);break;case at.am_misl:e.readyWeapon===te.wp_fist&&e.weaponOwned[te.wp_missile]&&(e.pendingWeapon=te.wp_missile);break;default:break}return!0}function Gr(e,t,n){let r=Xe[t].ammo,a=!1,o=!1;return r!==at.am_noammo&&(a=In(e,r,n?1:2)),e.weaponOwned[t]||(o=!0,e.weaponOwned[t]=!0,e.pendingWeapon=t),o||a}function Dl(e,t){return e.health>=100?!1:(e.health+=t,e.health>100&&(e.health=100),e.mo&&(e.mo.health=e.health),!0)}function Ol(e,t){let n=Dd[t];return e.armorPoints>=n?!1:(e.armorType=t,e.armorPoints=n,!0)}function Aa(e,t){e.cards[t]||(e.bonusCount=h3,e.cards[t]=!0)}var Ud=1050,Gd=2100,Bd=4200,Hd=2100;function gr(e,t){switch(t){case 0:return e.powers[t]=Ud,!0;case 2:return e.powers[t]=Gd,e.mo&&(e.mo.flags|=I.MF_SHADOW),!0;case 5:return e.powers[t]=Bd,!0;case 3:return e.powers[t]=Hd,!0;case 1:return Dl(e,100),e.powers[t]=1,!0;default:return e.powers[t]?!1:(e.powers[t]=1,!0)}}var h3=6;function S3(e,t){let n=e.z-t.z;if(n>t.height||n<-8*65536)return;let r=t.player;if(!r||t.health<=0)return;let a=An[e.sprite];switch(a){case"ARM1":if(!Ol(r,1))return;break;case"ARM2":if(!Ol(r,2))return;break;case"BON1":r.health++,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"BON2":r.armorPoints++,r.armorPoints>200&&(r.armorPoints=200),r.armorType||(r.armorType=1);break;case"SOUL":r.health+=100,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"MEGA":r.health=200,r.mo&&(r.mo.health=r.health),Ol(r,2);break;case"BKEY":Aa(r,0);break;case"YKEY":Aa(r,1);break;case"RKEY":Aa(r,2);break;case"BSKU":Aa(r,3);break;case"YSKU":Aa(r,4);break;case"RSKU":Aa(r,5);break;case"STIM":if(!Dl(r,10))return;break;case"MEDI":if(!Dl(r,25))return;break;case"PINV":if(!gr(r,0))return;break;case"PSTR":if(!gr(r,1))return;r.readyWeapon!==te.wp_fist&&(r.pendingWeapon=te.wp_fist);break;case"PINS":if(!gr(r,2))return;break;case"SUIT":if(!gr(r,3))return;break;case"PMAP":if(!gr(r,4))return;break;case"PVIS":if(!gr(r,5))return;break;case"CLIP":if(!In(r,at.am_clip,e.flags&I.MF_DROPPED?0:1))return;break;case"AMMO":if(!In(r,at.am_clip,5))return;break;case"ROCK":if(!In(r,at.am_misl,1))return;break;case"BROK":if(!In(r,at.am_misl,5))return;break;case"CELL":if(!In(r,at.am_cell,1))return;break;case"CELP":if(!In(r,at.am_cell,5))return;break;case"SHEL":if(!In(r,at.am_shell,1))return;break;case"SBOX":if(!In(r,at.am_shell,5))return;break;case"BPAK":{if(!r.backpack){for(let s=0;s<vr.length;s++)r.maxAmmo[s]=vr[s]*2;r.backpack=!0}for(let s=0;s<vr.length;s++)In(r,s,1);break}case"BFUG":if(!Gr(r,te.wp_bfg,!1))return;break;case"MGUN":if(!Gr(r,te.wp_chaingun,(e.flags&I.MF_DROPPED)!==0))return;break;case"CSAW":if(!Gr(r,te.wp_chainsaw,!1))return;break;case"LAUN":if(!Gr(r,te.wp_missile,!1))return;break;case"PLAS":if(!Gr(r,te.wp_plasma,!1))return;break;case"SHOT":if(!Gr(r,te.wp_shotgun,(e.flags&I.MF_DROPPED)!==0))return;break;case"SGN2":if(!Gr(r,te.wp_supershotgun,(e.flags&I.MF_DROPPED)!==0))return;break;default:return}e.flags&I.MF_COUNTITEM&&r.itemCount++,Kn(e),r.bonusCount+=h3;let o=Fd[a];o&&(r.message=o);let i=["BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2"].includes(a)?"sfx_wpnup":["SOUL","MEGA","PINV","PSTR","PINS","SUIT","PMAP","PVIS"].includes(a)?"sfx_getpow":"sfx_itemup";N(null,i)}function Fl(e,t){if(t.flags&=~(I.MF_SHOOTABLE|I.MF_FLOAT|I.MF_SKULLFLY),t.type!==W.MT_SKULL&&(t.flags&=~I.MF_NOGRAVITY),t.flags|=I.MF_CORPSE|I.MF_DROPOFF,t.height>>=2,t.flags&I.MF_COUNTKILL)if(e&&e.player)e.player.killCount++;else{let o=wi.player();o&&o.killCount++}t.player&&(t.flags&=~I.MF_SOLID,t.player.state=Ut,Gf(t.player));let n=me[t.type];t.health<-n.spawnHealth&&n.xdeathState?He(t,n.xdeathState):He(t,n.deathState),t.tics-=q()&3,t.tics<1&&(t.tics=1);let r;switch(t.type){case W.MT_WOLFSS:case W.MT_POSSESSED:r=W.MT_CLIP;break;case W.MT_SHOTGUY:r=W.MT_SHOTGUN;break;case W.MT_CHAINGUY:r=W.MT_CHAINGUN;break;default:return}let a=Lt(t.x,t.y,fr,r);a.flags|=I.MF_DROPPED}var wi={skill:()=>2,player:()=>null};function g3(e){wi=e}function ho(e,t,n,r){if(!(e.flags&I.MF_SHOOTABLE)||e.health<=0)return;e.flags&I.MF_SKULLFLY&&(e.momx=e.momy=e.momz=0);let a=e.player;if(a&&wi.skill()===0&&(r>>=1),t&&!(e.flags&I.MF_NOCLIP)&&(!n||!n.player||n.player.readyWeapon!==te.wp_chainsaw)){let o=At(t.x,t.y,e.x,e.y),i=r*8192*100/me[e.type].mass|0;r<40&&r>e.health&&e.z-t.z>64*65536&&q()&1&&(o=o+Ht>>>0,i*=4);let s=o>>>19&8191;e.momx=e.momx+K(i,qe[s])|0,e.momy=e.momy+K(i,Ye[s])|0}if(a){if(e.sector&&e.sector.special===11&&r>=e.health&&(r=e.health-1),r<1e3&&(a.cheatGod||a.powers[0]))return;if(a.armorType){let o=a.armorType===1?Math.floor(r/3):Math.floor(r/2);a.armorPoints<=o&&(o=a.armorPoints,a.armorType=0),a.armorPoints-=o,r-=o}a.health-=r,a.health<0&&(a.health=0),a.attacker=n,a.damageCount+=r,a.damageCount>100&&(a.damageCount=100)}if(e.health-=r,e.health<=0){Fl(n,e);return}q()<me[e.type].painChance&&!(e.flags&I.MF_SKULLFLY)&&(e.flags|=I.MF_JUSTHIT,He(e,me[e.type].painState)),e.reactionTime=0,(!e.threshold||e.type===W.MT_VILE)&&n&&n!==e&&n.type!==W.MT_VILE&&(e.target=n,e.threshold=Od,e.state===me[e.type].spawnState&&me[e.type].seeState!==Fe.S_NULL&&He(e,me[e.type].seeState))}var x3={A_Look:lu,A_Chase:ua,A_FaceTarget:lt,A_PosAttack:uu,A_SPosAttack:fu,A_CPosAttack:Tu,A_CPosRefire:wu,A_SpidRefire:Mu,A_BspiAttack:Eu,A_TroopAttack:mu,A_SargAttack:du,A_HeadAttack:pu,A_BruisAttack:Su,A_CyberAttack:hu,A_SkullAttack:Ks,A_SkelMissile:gu,A_SkelWhoosh:bu,A_SkelFist:vu,A_Tracer:xu,A_FatRaise:_u,A_FatAttack1:yu,A_FatAttack2:Pu,A_FatAttack3:Au,A_VileStart:Du,A_VileTarget:Gu,A_VileAttack:Bu,A_VileChase:Hu,A_StartFire:Fu,A_Fire:qa,A_FireCrackle:Uu,A_PainAttack:Wu,A_PainDie:Vu,A_Explode:Lu,A_Fall:ei,A_Scream:Ju,A_XScream:e2,A_Pain:t2,A_PlayerScream:Cu,A_BossDeath:Iu,A_KeenDie:Ou,A_Metal:Nu,A_BabyMetal:ku,A_Hoof:Ru,A_BrainAwake:zu,A_BrainPain:ju,A_BrainScream:Ku,A_BrainExplode:Yu,A_BrainDie:Xu,A_BrainSpit:qu,A_SpawnSound:$u,A_SpawnFly:Qu},b3={A_WeaponReady:Bf,A_ReFire:kl,A_CheckReload:Hf,A_Lower:Zf,A_Raise:Wf,A_GunFlash:Vf,A_Punch:zf,A_Saw:Xf,A_FirePistol:jf,A_FireShotgun:Kf,A_FireShotgun2:t3,A_FireCGun:Yf,A_FireMissile:qf,A_FirePlasma:$f,A_FireBFG:Qf,A_BFGsound:Jf,A_OpenShotgun2:n3,A_LoadShotgun2:r3,A_CloseShotgun2:a3,A_Light0:o3,A_Light1:i3,A_Light2:s3},Zd=Array.from({length:Fe.S_SARG_PAIN2-Fe.S_SARG_RUN1+1},(e,t)=>rt[Fe.S_SARG_RUN1+t].tics),Wd=me[W.MT_BRUISERSHOT].speed,Vd=me[W.MT_HEADSHOT].speed,zd=me[W.MT_TROOPSHOT].speed;function jd(e){for(let t=Fe.S_SARG_RUN1;t<=Fe.S_SARG_PAIN2;t++){let n=Zd[t-Fe.S_SARG_RUN1];rt[t].tics=e?n>>1:n}me[W.MT_BRUISERSHOT].speed=e?20*65536:Wd,me[W.MT_HEADSHOT].speed=e?20*65536:Vd,me[W.MT_TROOPSHOT].speed=e?20*65536:zd}function Kd(e){let t=e.nodes.length-1;return(n,r)=>{if(t<0)return 0;let a=t;for(;!(a&32768);){let o=e.nodes[a],i=o.dx|0,s=o.dy|0,l=o.x<<16|0,c=o.y<<16|0,f;if(i===0)f=n<=l?s>0?1:0:s<0?1:0;else if(s===0)f=r<=c?i<0?1:0:i>0?1:0;else{let m=n-l|0,h=r-c|0;((s^i^m^h)&2147483648)!==0?f=((s^m)&2147483648)!==0?1:0:f=K(h,i)<K(s,m)?0:1}a=o.children[f]}return a&32767}}function Yd(e){return t=>{let n=e.subSectors[t];if(!n)return 0;let r=e.segs[n.firstSeg];if(!r)return 0;let a=e.lineDefs[r.lineDef];return a?e.sideDefs[a.sideNum[r.side]]?.sector??0:0}}function Ul(e,t,n=Wn,r={}){n=Math.max(Rs,Math.min(It,n|0));let a=!!(r.fastMonsters||n===It),o=!!(r.respawnMonsters||n===It);jd(a);let i=null,s=null,l=B0(e,t),c=Oc(l),f=F0(e),m=Kd(l),h=Yd(l),d=(S,u)=>c.sectors[h(m(S,u))];Pc(l,{sectorAt:d,subSectorAt:m}),bi(new Set(f.keys()),l.sideDefs),i2({sectorAt:d,subSectorAt:m,tryMove:Ir,slideMove:T2,explodeMissile:el,ceilingLine:()=>to,checkPosition:no,skill:()=>n,respawnMonsters:()=>o,levelTime:Gt}),h2(c,{sectorAt:d,useSpecialLine:(S,u,g)=>{yl(S,u,g)},crossSpecialLine:(S,u,g)=>{Af(c.lines[S],u,g)},touchSpecialThing:S3,levelTime:Gt}),N2({changeSector:P2,textureHeight:S=>f.get(S)}),k2(c),I2(Gt),z2(c),K2(Gt),$2(c),Q2(Gt),zc(c),G2(c),M2(c,{teleportMove:b2,spawnMobj:Lt,sectorOfSubSector:S=>c.sectors[h(S)]}),xf({exitLevel:S=>{s=S?"secret":"normal"},teleport:E2,damageMobj:ho}),au({players:()=>[i,null,null,null],tryMove:Ir,takeSpecHits:S2,useSpecialLine:(S,u,g)=>yl(S,c.lines[u],g),aimLineAttack:di,lineAttack:ul,damageMobj:ho,spawnMissile:f2,spawnMobj:Lt,spawnPuff:fa,radiusAttack:_2,setThingPosition:Vn,unsetThingPosition:Ar,gameTic:Gt,lines:()=>c.lines,commercial:()=>e.checkNumForName("MAP01")>=0,skill:()=>n,fastMonsters:()=>a,floatOk:()=>li,tmFloorZ:()=>un,checkPosition:no,blockMapOrigin:()=>({x:l.blockMap.originX<<16,y:l.blockMap.originY<<16}),blockThingsIterator:pn,painShootSkull:(S,u)=>Zu(S,u,()=>{let g=0;for(let y of c.sectors)for(let v=y.thingList;v;v=v.snext)v.type===W.MT_SKULL&&g++;return g}),bossDeath:S=>{let u=l.name.toUpperCase(),g=/^MAP(\d{2})$/.exec(u),y=/^E(\d)M(\d)$/.exec(u);if(g){if(Number(g[1])!==7||S.type!==W.MT_FATSO&&S.type!==W.MT_BABY)return}else if(y){let v=Number(y[1]),E=Number(y[2]);if(v===1){if(E!==8||S.type!==W.MT_BRUISER)return}else if(v===2){if(E!==8||S.type!==W.MT_CYBORG)return}else if(v===3){if(E!==8||S.type!==W.MT_SPIDER)return}else if(v===4)if(E===6){if(S.type!==W.MT_CYBORG)return}else if(E===8){if(S.type!==W.MT_SPIDER)return}else return;else if(E!==8)return}else return;if(!(!i||i.health<=0)){for(let v of c.sectors)for(let E=v.thingList;E;E=E.snext)if(E!==S&&E.type===S.type&&E.health>0)return;if(g){if(S.type===W.MT_FATSO){Le({tag:666},1);return}if(S.type===W.MT_BABY){Le({tag:667},5);return}}else if(y){let v=Number(y[1]),E=Number(y[2]);if(v===1){Le({tag:666},1);return}if(v===4){if(E===6){je({tag:666},6);return}if(E===8){Le({tag:666},1);return}}}s="normal"}},keenDie:S=>{for(let u of c.sectors)for(let g=u.thingList;g;g=g.snext)if(g!==S&&g.type===S.type&&g.health>0)return;je({tag:666},3)}}),g2({damageMobj:ho,shootSpecialLine:Pf}),g3({skill:()=>n,player:()=>i});let p=R0(e);Nf({gameMode:()=>p}),m2({aimLineAttack:di,lineTarget:()=>ma}),Of({aimLineAttack:di,lineAttack:ul,lineTarget:()=>ma,lastShootTarget:()=>mi,traceLineTarget:x2,spawnPlayerMissile:d2,spawnMobj:Lt,damageMobj:ho,noiseAlert:su,weaponAvailable:S=>mo(e,S)}),m3(Gt),Bc({...x3,A_BFGSpray:e3}),u3(b3);let x=Ji.filter(S=>!(S in x3)&&!(S in b3)&&S!=="A_BFGSpray");return x.length&&console.warn(`${x.length} action(s) unimplemented: ${x.join(", ")}`),Dc(),tf(c),{map:l,sim:c,skill:n,fastMonsters:a,respawnMonsters:o,subSectorAt:m,sectorAt:d,exitRequested:()=>s,setPlayer:S=>{i=S}}}function v3(e,t,n=Wn,r,a={}){let o=r!==void 0&&"health"in r,i=o?r:void 0,s=o?a:r??a;n=Math.max(Rs,Math.min(It,n|0));let l=!!s.noMonsters,c=Ul(e,t,n,s),{map:f,sim:m,fastMonsters:h,respawnMonsters:d,subSectorAt:p,sectorAt:x,exitRequested:S}=c;d3(),J1();let u=e.lumpNum(e.getNumForName(t)+1),g=new DataView(u.buffer,u.byteOffset,u.byteLength),y=8,v=16,E=n===0?1:n===4?4:1<<n-1,G=null,Z=0,C=0;for(let L=0;L+10<=u.length;L+=10){let ne=g.getInt16(L,!0),R=g.getInt16(L+2,!0),B=g.getInt16(L+4,!0),Q=g.getInt16(L+6,!0),fe=g.getInt16(L+8,!0);if(Q===1){G=Lt(ne<<16,R<<16,fr,W.MT_PLAYER),G.angle=Pr*(B/45|0)>>>0;continue}if(Q<=4||fe&v||!(fe&E))continue;let ue=Qi.get(Q);if(ue===void 0)continue;let de=me[ue];if(l&&(ue===W.MT_SKULL||de.flags&I.MF_COUNTKILL))continue;let he=de.flags&I.MF_SPAWNCEILING?ja:fr,Ne=Lt(ne<<16,R<<16,he,ue);Ne.spawnPoint={x:ne,y:R,angle:B,type:Q,options:fe},Ne.tics>0&&(Ne.tics=1+q()%Ne.tics),de.flags&I.MF_COUNTKILL&&Z++,de.flags&I.MF_COUNTITEM&&C++,Ne.angle=Pr*(B/45|0)>>>0,fe&y&&(Ne.flags|=I.MF_AMBUSH)}if(!G)throw new Error(`${t}: no player 1 start`);let P=G,M={mo:P,message:"",viewZ:0,viewHeight:Mn,deltaViewHeight:0,bob:0,health:100,state:ya,armorPoints:0,armorType:0,ammo:[50,0,0,0],maxAmmo:[...vr],weaponOwned:Array.from({length:9},(L,ne)=>ne===te.wp_fist||ne===te.wp_pistol),readyWeapon:te.wp_pistol,pendingWeapon:kn,cards:[!1,!1,!1,!1,!1,!1],powers:[0,0,0,0,0,0],attacker:null,damageCount:0,bonusCount:0,killCount:0,itemCount:0,secretCount:0,attackDown:!1,backpack:!1,cheatGod:!1,cheatNoClip:!1,psprites:If(),extraLight:0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:0,useDown:!1,pitch:0,autoAim:!0};c.setPlayer(M),P.player=M,M.viewZ=P.z+M.viewHeight|0,i&&i.state!==Ut&&i.health>0&&(M.health=i.health,M.armorPoints=i.armorPoints,M.armorType=i.armorType,M.ammo=[...i.ammo],M.maxAmmo=[...i.maxAmmo],M.weaponOwned=[...i.weaponOwned],M.readyWeapon=i.readyWeapon,M.backpack=i.backpack,M.cheatGod=i.cheatGod,M.cheatNoClip=i.cheatNoClip,P.health=i.health,M.cheatNoClip&&(P.flags|=I.MF_NOCLIP)),l3(M);let F=df();return bf(m.lines,f.sideDefs),{map:f,sim:m,player:M,skill:n,fastMonsters:h,respawnMonsters:d,subSectorAt:p,sectorAt:x,exitRequested:S,totalKills:Z,totalItems:C,totalSecret:F}}var yn=6,Bl=23,Hl="WEBGPU_DOOM_SAVE",So=1,_3="webgpu-doom:save:",Zl=e=>`${_3}slot:${e}`,y3=e=>`${_3}meta:${e}`;function P3(){try{if(typeof globalThis.localStorage<"u")return globalThis.localStorage}catch{}return Xd()}function Xd(){let e=new Map;return{getItem:t=>e.get(t)??null,setItem:(t,n)=>{e.set(t,n)},removeItem:t=>{e.delete(t)}}}function Gl(e){let t="";for(let n of e.toUpperCase()){let r=n.charCodeAt(0);if((r===32||r>=33&&r<=95)&&(t+=n,t.length>=Bl))break}return t}function A3(e,t,n){let{map:r,sim:a,player:o}=e,i=aa().filter(u=>!u.removed&&u.save),s=new Map,l=0;for(let u of i)u.save.kind==="mobj"&&s.set(u.save.data,l++);let c=u=>u?s.get(u)??-1:-1,f=a.sectors.map(u=>({floorHeight:u.floorHeight,ceilingHeight:u.ceilingHeight,floorPic:u.floorPic,ceilingPic:u.ceilingPic,lightLevel:u.lightLevel,special:u.special,tag:u.tag,soundTargetId:c(u.soundTarget),soundTraversed:u.soundTraversed})),m=a.lines.map(u=>({flags:u.flags,special:u.special,tag:u.tag,seen:u.seen})),h=r.sideDefs.map(u=>({textureOffset:u.textureOffset,rowOffset:u.rowOffset,topTexture:u.topTexture,bottomTexture:u.bottomTexture,midTexture:u.midTexture})),d=[];for(let u of i){let{kind:g,data:y}=u.save;switch(g){case"mobj":{let v=y;d.push({kind:"mobj",id:s.get(v),x:v.x,y:v.y,z:v.z,angle:v.angle>>>0,momx:v.momx,momy:v.momy,momz:v.momz,radius:v.radius,height:v.height,floorZ:v.floorZ,ceilingZ:v.ceilingZ,type:v.type,state:v.state,tics:v.tics,sprite:v.sprite,frame:v.frame,flags:v.flags,health:v.health,targetId:c(v.target),tracerId:c(v.tracer),lastLook:v.lastLook,reactionTime:v.reactionTime,threshold:v.threshold,moveDir:v.moveDir,moveCount:v.moveCount,spawnPoint:v.spawnPoint?{...v.spawnPoint}:void 0});break}case"door":{let v=y;d.push({kind:"door",sector:v.sector.index,type:v.type,topHeight:v.topHeight,speed:v.speed,direction:v.direction,topWait:v.topWait,topCountdown:v.topCountdown});break}case"plat":{let v=y;d.push({kind:"plat",sector:v.sector.index,speed:v.speed,low:v.low,high:v.high,wait:v.wait,count:v.count,status:v.status,oldStatus:v.oldStatus,crush:v.crush,tag:v.tag,type:v.type});break}case"floor":{let v=y;d.push({kind:"floor",sector:v.sector.index,type:v.type,crush:v.crush,direction:v.direction,newSpecial:v.newSpecial,texture:v.texture,floorDestHeight:v.floorDestHeight,speed:v.speed});break}case"ceiling":{let v=y;d.push({kind:"ceiling",sector:v.sector.index,type:v.type,bottomHeight:v.bottomHeight,topHeight:v.topHeight,speed:v.speed,crush:v.crush,direction:v.direction,tag:v.tag,oldDirection:v.oldDirection});break}case"lightFlash":{let v=y;d.push({kind:"lightFlash",sector:v.sector.index,count:v.count,maxLight:v.maxLight,minLight:v.minLight,maxTime:v.maxTime,minTime:v.minTime});break}case"strobe":{let v=y;d.push({kind:"strobe",sector:v.sector.index,count:v.count,minLight:v.minLight,maxLight:v.maxLight,darkTime:v.darkTime,brightTime:v.brightTime});break}case"glow":{let v=y;d.push({kind:"glow",sector:v.sector.index,minLight:v.minLight,maxLight:v.maxLight,direction:v.direction});break}case"fireFlicker":{let v=y;d.push({kind:"fireFlicker",sector:v.sector.index,count:v.count,maxLight:v.maxLight,minLight:v.minLight});break}}}let{rndIndex:p,prndIndex:x}=tc(),S={moId:c(o.mo),viewZ:o.viewZ,viewHeight:o.viewHeight,deltaViewHeight:o.deltaViewHeight,bob:o.bob,health:o.health,state:o.state,armorPoints:o.armorPoints,armorType:o.armorType,ammo:[...o.ammo],maxAmmo:[...o.maxAmmo],weaponOwned:[...o.weaponOwned],readyWeapon:o.readyWeapon,pendingWeapon:o.pendingWeapon,cards:[...o.cards],powers:[...o.powers],attackerId:c(o.attacker),damageCount:o.damageCount,bonusCount:o.bonusCount,killCount:o.killCount,itemCount:o.itemCount,secretCount:o.secretCount,attackDown:o.attackDown,useDown:o.useDown,backpack:o.backpack,cheatGod:o.cheatGod,cheatNoClip:o.cheatNoClip,psprites:o.psprites.map(u=>({state:u.state,tics:u.tics,sx:u.sx,sy:u.sy})),extraLight:o.extraLight,refire:o.refire};return{magic:Hl,version:So,description:Gl(n),savedAt:Date.now(),mapName:r.name,skill:t,levelTime:Gt(),rndIndex:p,prndIndex:x,totalKills:e.totalKills,totalItems:e.totalItems,totalSecret:e.totalSecret,sectors:f,lines:m,sideDefs:h,thinkers:d,buttons:Sf(),player:S}}var On=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),O=e=>typeof e=="number"&&Number.isInteger(e),_n=e=>typeof e=="boolean",Kt=e=>typeof e=="string",qd=new Set(["topTexture","midTexture","bottomTexture"]);function $d(e,t){if(!On(e)||e.magic!==Hl||e.version!==So||!Kt(e.description)||!Kt(e.mapName)||!/^E\dM\d$/.test(e.mapName)||t.checkNumForName(e.mapName)<0||!O(e.skill)||e.skill<0||e.skill>4||!O(e.levelTime)||e.levelTime<0||!O(e.rndIndex)||!O(e.prndIndex)||!O(e.totalKills)||!O(e.totalItems)||!O(e.totalSecret)||!Array.isArray(e.sectors)||!Array.isArray(e.lines)||!Array.isArray(e.sideDefs)||!Array.isArray(e.thinkers)||!Array.isArray(e.buttons)||!On(e.player))return null;let n=e.sectors.length,r=e.sideDefs.length;for(let i of e.sectors)if(!On(i)||!O(i.floorHeight)||!O(i.ceilingHeight)||!Kt(i.floorPic)||!Kt(i.ceilingPic)||!O(i.lightLevel)||!O(i.special)||!O(i.tag)||!O(i.soundTargetId)||!O(i.soundTraversed))return null;for(let i of e.lines)if(!On(i)||!O(i.flags)||!O(i.special)||!O(i.tag)||!_n(i.seen))return null;for(let i of e.sideDefs)if(!On(i)||!O(i.textureOffset)||!O(i.rowOffset)||!Kt(i.topTexture)||!Kt(i.bottomTexture)||!Kt(i.midTexture))return null;let a=new Set;for(let i of e.thinkers){if(!On(i)||!Kt(i.kind))return null;switch(i.kind){case"mobj":if(!O(i.id)||i.id<0||a.has(i.id)||!O(i.x)||!O(i.y)||!O(i.z)||!O(i.angle)||!O(i.momx)||!O(i.momy)||!O(i.momz)||!O(i.radius)||!O(i.height)||!O(i.floorZ)||!O(i.ceilingZ)||!O(i.type)||i.type<0||i.type>=me.length||!O(i.state)||i.state<0||i.state>=rt.length||!O(i.tics)||!O(i.sprite)||!O(i.frame)||!O(i.flags)||!O(i.health)||!O(i.targetId)||!O(i.tracerId)||!O(i.lastLook)||!O(i.reactionTime)||!O(i.threshold)||!O(i.moveDir)||!O(i.moveCount))return null;a.add(i.id);break;case"door":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.type)||!O(i.topHeight)||!O(i.speed)||!O(i.direction)||!O(i.topWait)||!O(i.topCountdown))return null;break;case"plat":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.speed)||!O(i.low)||!O(i.high)||!O(i.wait)||!O(i.count)||!O(i.status)||!O(i.oldStatus)||!_n(i.crush)||!O(i.tag)||!O(i.type))return null;break;case"floor":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.type)||!_n(i.crush)||!O(i.direction)||!O(i.newSpecial)||!Kt(i.texture)||!O(i.floorDestHeight)||!O(i.speed))return null;break;case"ceiling":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.type)||!O(i.bottomHeight)||!O(i.topHeight)||!O(i.speed)||!_n(i.crush)||!O(i.direction)||!O(i.tag)||!O(i.oldDirection))return null;break;case"lightFlash":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.count)||!O(i.maxLight)||!O(i.minLight)||!O(i.maxTime)||!O(i.minTime))return null;break;case"strobe":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.count)||!O(i.minLight)||!O(i.maxLight)||!O(i.darkTime)||!O(i.brightTime))return null;break;case"glow":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.minLight)||!O(i.maxLight)||!O(i.direction))return null;break;case"fireFlicker":if(!O(i.sector)||i.sector<0||i.sector>=n||!O(i.count)||!O(i.maxLight)||!O(i.minLight))return null;break;default:return null}}for(let i of e.buttons)if(!On(i)||!O(i.sideIndex)||i.sideIndex<0||i.sideIndex>=r||!Kt(i.slot)||!qd.has(i.slot)||!Kt(i.restore)||!O(i.timer)||!O(i.x)||!O(i.y))return null;let o=e.player;if(!O(o.moId)||!a.has(o.moId)||!O(o.viewZ)||!O(o.viewHeight)||!O(o.deltaViewHeight)||!O(o.bob)||!O(o.health)||!O(o.state)||!O(o.armorPoints)||!O(o.armorType)||!O(o.readyWeapon)||o.readyWeapon<0||o.readyWeapon>=9||!O(o.pendingWeapon)||o.pendingWeapon<-1||o.pendingWeapon>=9||!O(o.attackerId)||!O(o.damageCount)||!O(o.bonusCount)||!O(o.killCount)||!O(o.itemCount)||!O(o.secretCount)||!_n(o.attackDown)||!_n(o.useDown)||!_n(o.backpack)||!_n(o.cheatGod)||!_n(o.cheatNoClip)||!O(o.extraLight)||!O(o.refire)||!Array.isArray(o.ammo)||o.ammo.length!==4||!o.ammo.every(O)||!Array.isArray(o.maxAmmo)||o.maxAmmo.length!==4||!o.maxAmmo.every(O)||!Array.isArray(o.weaponOwned)||o.weaponOwned.length!==9||!o.weaponOwned.every(_n)||!Array.isArray(o.cards)||o.cards.length!==6||!o.cards.every(_n)||!Array.isArray(o.powers)||o.powers.length!==6||!o.powers.every(O)||!Array.isArray(o.psprites)||o.psprites.length!==2)return null;for(let i of o.psprites)if(!On(i)||!O(i.state)||i.state<0||i.state>=rt.length||!O(i.tics)||!O(i.sx)||!O(i.sy))return null;return e}function T3(e,t){let n=e.getNumForName(t.mapName),r=e.lumpNum(n+8).length/26|0,a=e.lumpNum(n+2).length/14|0,o=e.lumpNum(n+3).length/30|0;if(t.sectors.length!==r||t.lines.length!==a||t.sideDefs.length!==o)throw new Error(`Save geometry mismatch for ${t.mapName}`);let i=Ul(e,t.mapName,t.skill),{map:s,sim:l,subSectorAt:c,sectorAt:f,exitRequested:m}=i;for(let u=0;u<l.sectors.length;u++){let g=t.sectors[u],y=l.sectors[u];y.floorHeight=g.floorHeight|0,y.ceilingHeight=g.ceilingHeight|0,y.floorPic=g.floorPic,y.ceilingPic=g.ceilingPic,y.lightLevel=g.lightLevel|0,y.special=g.special|0,y.tag=g.tag|0,y.soundTraversed=g.soundTraversed|0,y.soundTarget=null,y.specialData=null;let v=s.sectors[u];v.floorHeight=y.floorHeight>>16,v.ceilingHeight=y.ceilingHeight>>16,v.floorPic=y.floorPic,v.ceilingPic=y.ceilingPic,v.lightLevel=y.lightLevel,v.special=y.special,v.tag=y.tag}for(let u=0;u<l.lines.length;u++){let g=t.lines[u],y=l.lines[u];y.flags=g.flags|0,y.special=g.special|0,y.tag=g.tag|0,y.seen=g.seen}for(let u=0;u<s.sideDefs.length;u++){let g=t.sideDefs[u],y=s.sideDefs[u];y.textureOffset=g.textureOffset|0,y.rowOffset=g.rowOffset|0,y.topTexture=g.topTexture,y.bottomTexture=g.bottomTexture,y.midTexture=g.midTexture}let h=new Map,d=[];for(let u of t.thinkers)switch(u.kind){case"mobj":{let g={x:u.x|0,y:u.y|0,z:u.z|0,angle:u.angle>>>0,momx:u.momx|0,momy:u.momy|0,momz:u.momz|0,radius:u.radius|0,height:u.height|0,floorZ:u.floorZ|0,ceilingZ:u.ceilingZ|0,type:u.type|0,state:u.state|0,tics:u.tics|0,sprite:u.sprite|0,frame:u.frame|0,flags:u.flags|0,health:u.health|0,subSector:0,player:null,removed:!1,target:null,tracer:null,lastLook:u.lastLook|0,reactionTime:u.reactionTime|0,threshold:u.threshold|0,moveDir:u.moveDir|0,moveCount:u.moveCount|0,spawnPoint:u.spawnPoint??{x:u.x>>16|0,y:u.y>>16|0,angle:0,type:0,options:0},bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1};Vn(g),s2(g),h.set(u.id,g),d.push(u);break}case"door":H2(l.sectors[u.sector],{type:u.type,topHeight:u.topHeight|0,speed:u.speed|0,direction:u.direction|0,topWait:u.topWait|0,topCountdown:u.topCountdown|0});break;case"plat":X2(l.sectors[u.sector],{speed:u.speed|0,low:u.low|0,high:u.high|0,wait:u.wait|0,count:u.count|0,status:u.status,oldStatus:u.oldStatus,crush:u.crush,tag:u.tag|0,type:u.type});break;case"floor":D2(l.sectors[u.sector],{type:u.type,crush:u.crush,direction:u.direction|0,newSpecial:u.newSpecial|0,texture:u.texture,floorDestHeight:u.floorDestHeight|0,speed:u.speed|0});break;case"ceiling":ef(l.sectors[u.sector],{type:u.type,bottomHeight:u.bottomHeight|0,topHeight:u.topHeight|0,speed:u.speed|0,crush:u.crush,direction:u.direction|0,tag:u.tag|0,oldDirection:u.oldDirection|0});break;case"lightFlash":cf(l.sectors[u.sector],{count:u.count|0,maxLight:u.maxLight|0,minLight:u.minLight|0,maxTime:u.maxTime|0,minTime:u.minTime|0});break;case"strobe":uf(l.sectors[u.sector],{count:u.count|0,minLight:u.minLight|0,maxLight:u.maxLight|0,darkTime:u.darkTime|0,brightTime:u.brightTime|0});break;case"glow":ff(l.sectors[u.sector],{minLight:u.minLight|0,maxLight:u.maxLight|0,direction:u.direction|0});break;case"fireFlicker":mf(l.sectors[u.sector],{count:u.count|0,maxLight:u.maxLight|0,minLight:u.minLight|0});break}for(let u of d){let g=h.get(u.id);g.target=u.targetId>=0?h.get(u.targetId)??null:null,g.tracer=u.tracerId>=0?h.get(u.tracerId)??null:null}for(let u=0;u<l.sectors.length;u++){let g=t.sectors[u].soundTargetId;l.sectors[u].soundTarget=g>=0?h.get(g)??null:null}let p=t.player,x=h.get(p.moId);if(!x)throw new Error("Save missing player mobj");let S={mo:x,message:"",viewZ:p.viewZ|0,viewHeight:p.viewHeight|0,deltaViewHeight:p.deltaViewHeight|0,bob:p.bob|0,health:p.health|0,state:p.state|0,armorPoints:p.armorPoints|0,armorType:p.armorType|0,ammo:[...p.ammo],maxAmmo:[...p.maxAmmo],weaponOwned:[...p.weaponOwned],readyWeapon:p.readyWeapon|0,pendingWeapon:p.pendingWeapon|0,cards:[...p.cards],powers:[...p.powers],attacker:p.attackerId>=0?h.get(p.attackerId)??null:null,damageCount:p.damageCount|0,bonusCount:p.bonusCount|0,killCount:p.killCount|0,itemCount:p.itemCount|0,secretCount:p.secretCount|0,attackDown:p.attackDown,useDown:p.useDown,backpack:p.backpack,cheatGod:p.cheatGod,cheatNoClip:p.cheatNoClip,psprites:p.psprites.map(u=>({state:u.state|0,tics:u.tics|0,sx:u.sx|0,sy:u.sy|0})),extraLight:p.extraLight|0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:p.refire|0,pitch:0,autoAim:!0};return x.player=S,i.setPlayer(S),p3(t.levelTime),ec(t.rndIndex,t.prndIndex),{level:{map:s,sim:l,player:S,skill:i.skill,fastMonsters:i.fastMonsters,respawnMonsters:i.respawnMonsters,subSectorAt:c,sectorAt:f,exitRequested:m,totalKills:t.totalKills,totalItems:t.totalItems,totalSecret:t.totalSecret},skill:t.skill,buttons:t.buttons.map(u=>({...u}))}}function w3(e){let t=[];for(let n=0;n<yn;n++)t.push(Qd(e,n));return t}function Qd(e,t){if(!Number.isInteger(t)||t<0||t>=yn)return null;try{let n=e.getItem(Zl(t));if(!n)return null;let r=e.getItem(y3(t));if(r){let o=JSON.parse(r);if(On(o)&&o.v===So&&Kt(o.description)&&Kt(o.mapName)&&O(o.skill)&&typeof o.savedAt=="number")return{slot:t,description:Gl(o.description),mapName:o.mapName,skill:o.skill,savedAt:o.savedAt}}let a=JSON.parse(n);if(On(a)&&a.magic===Hl&&a.version===So&&Kt(a.description)&&Kt(a.mapName)&&O(a.skill))return{slot:t,description:Gl(a.description),mapName:a.mapName,skill:a.skill,savedAt:typeof a.savedAt=="number"?a.savedAt:0}}catch{}return null}function M3(e,t,n){if(!Number.isInteger(t)||t<0||t>=yn)return!1;try{let r=JSON.stringify(n),a=JSON.stringify({v:So,description:n.description,mapName:n.mapName,skill:n.skill,savedAt:n.savedAt});return e.setItem(Zl(t),r),e.setItem(y3(t),a),!0}catch{return!1}}function E3(e,t,n){if(!Number.isInteger(t)||t<0||t>=yn)return null;try{let r=e.getItem(Zl(t));return r?$d(JSON.parse(r),n):null}catch{return null}}var Ta=16,ep=-32,L3=80,C3=54,tp=180,Wl="empty slot",Mi=`you can't save if you aren't playing!

press a key.`,np=`you haven't picked a quicksave slot yet!

press a key.`,rp=`could not save game!
storage unavailable.

press a key.`,ap=`could not load saved game!

press a key.`,op=`are you sure? this skill level
isn't even remotely fair.

press y or n.`,Vl=[`please don't leave, there's more
demons to toast!`,`let's beat it -- this is turning
into a bloodbath!`,`i wouldn't leave if i were you.
dos is much worse.`,`you're trying to say you like dos
better than me, right?`,`don't leave yet -- there's a
demon around that corner!`,`ya know, next time you come in here
i'm gonna toast ya.`,"go ahead and leave. see if i care.",`are you sure you want to
quit this great game?`],zl=["sfx_pldeth","sfx_dmpain","sfx_popain","sfx_slop","sfx_telept","sfx_posit1","sfx_posit3","sfx_sgtatk"],ip=`are you sure you want to end the game?

press y or n.`,sp=`this is the shareware version of doom.

you need to order the entire trilogy.

press a key.`,lp="(press y to quit)",cp=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock"]);function N3(){return["M_DOOM","M_NEWG","M_SKILL","M_EPISOD","M_EPI1","M_EPI2","M_EPI3","M_EPI4","M_NGAME","M_OPTION","M_LOADG","M_SAVEG","M_RDTHIS","M_QUITG","M_LGTTL","M_SGTTL","M_LSLEFT","M_LSCNTR","M_LSRGHT","M_ENDGAM","M_PAUSE","M_JKILL","M_ROUGH","M_HURT","M_ULTRA","M_NMARE","M_SKULL1","M_SKULL2","M_OPTTTL","M_MESSG","M_MSGON","M_MSGOFF","M_DETAIL","M_GDHIGH","M_GDLOW","M_SCRNSZ","M_MSENS","M_SVOL","M_SFXVOL","M_MUSVOL","M_THERML","M_THERMM","M_THERMR","M_THERMO","HELP1","HELP2","HELP"]}var on=(e,t,n)=>e<t?t:e>n?n:e;function up(e,t){let n=0;for(let r of e.toUpperCase()){let a=r.charCodeAt(0);if(a<33||a>95){n+=4;continue}let o=t?.get(`STCFN${String(a).padStart(3,"0")}`);n+=o?o.width:7}return n}function fp(e,t){let n=e.split(`
`),r=(t?.get("STCFN033")?.height??7)+2,a=n.length*r,o=Math.floor(100-a/2),i=[];for(let s of n){if(s.length>0){let l=Math.floor(160-up(s,t)/2);if(t)i.push(...$t(t,s,l,o));else{let c=l;for(let f of s.toUpperCase()){let m=f.charCodeAt(0);if(m<33||m>95){c+=4;continue}i.push({name:`STCFN${String(m).padStart(3,"0")}`,x:c,y:o}),c+=7}}}o+=r}return i}var Ei=class{constructor(t,n){this.hooks=t;let r=Zo({...cn,...n});this.sfxVol=r.sfxVol,this.musVol=r.musVol,this.screenSize=r.screenSize,this.messagesOn=r.messagesOn,this.detail=r.detail,this.gamma=r.gamma;let a=l=>t.hasLump?t.hasLump(l):!0,o=a("HELP1")?"HELP1":a("HELP")?"HELP":"CREDIT",i=o==="HELP1"&&a("HELP2");this.readDef2={id:"read2",x:280,y:185,lastOn:0,readLump:"HELP2",items:[{lump:"",action:()=>this.finishReadThis()}]},this.readDef1={id:"read1",x:280,y:185,lastOn:0,readLump:o,items:[{lump:"",action:()=>{i?this.push(this.readDef2):this.finishReadThis()}}]},this.skillDef={id:"skill",titles:[{lump:"M_NEWG",x:96,y:14},{lump:"M_SKILL",x:54,y:38}],x:48,y:63,lastOn:2,items:[{lump:"M_JKILL",alphaKey:"i",action:()=>this.chooseSkill(0)},{lump:"M_ROUGH",alphaKey:"h",action:()=>this.chooseSkill(1)},{lump:"M_HURT",alphaKey:"h",action:()=>this.chooseSkill(2)},{lump:"M_ULTRA",alphaKey:"u",action:()=>this.chooseSkill(3)},{lump:"M_NMARE",alphaKey:"n",action:()=>this.chooseSkill(4)}]};let s=[{lump:"M_EPI1",alphaKey:"k",action:()=>this.chooseEpisode(1)},{lump:"M_EPI2",alphaKey:"t",action:()=>this.chooseEpisode(2)},{lump:"M_EPI3",alphaKey:"i",action:()=>this.chooseEpisode(3)}];t.hasLump?.("M_EPI4")&&t.hasEpisode?.(4)&&s.push({lump:"M_EPI4",alphaKey:"t",action:()=>this.chooseEpisode(4)}),this.episodeDef={id:"episode",titles:[{lump:"M_EPISOD",x:54,y:38}],x:48,y:63,lastOn:0,items:s},this.soundDef={id:"sound",titles:[{lump:"M_SVOL",x:60,y:38}],x:80,y:64,lastOn:0,items:[{lump:"M_SFXVOL",alphaKey:"s",slider:{value:()=>this.sfxVol,width:16,move:l=>this.setSfx(this.sfxVol+l),set:l=>this.setSfx(l)}},{lump:"M_MUSVOL",alphaKey:"m",slider:{value:()=>this.musVol,width:16,move:l=>this.setMus(this.musVol+l),set:l=>this.setMus(l)}}]},this.optionsDef={id:"options",titles:[{lump:"M_OPTTTL",x:108,y:15}],x:60,y:37,lastOn:0,items:[{lump:"M_ENDGAM",alphaKey:"e",action:()=>this.triggerEndGame(!0)},{lump:"M_MESSG",alphaKey:"m",indicator:()=>this.messagesOn?"M_MSGON":"M_MSGOFF",indicatorX:122,isToggle:!0,action:()=>this.toggleMessages(!0)},{lump:"M_DETAIL",alphaKey:"g",indicator:()=>this.detail?"M_GDLOW":"M_GDHIGH",indicatorX:178,isToggle:!0,action:()=>this.toggleDetail(!0)},{lump:"M_SCRNSZ",alphaKey:"s",slider:{value:()=>this.screenSize,width:9,move:l=>this.setScreen(this.screenSize+l),set:l=>this.setScreen(l)}},{lump:"M_MSENS",alphaKey:"m",slider:{value:()=>this.mouseSens,width:Ys,move:l=>this.setSens(this.mouseSens+l),set:l=>this.setSens(l),valueText:()=>r2(this.mouseSens)}},{lump:"M_SVOL",alphaKey:"s",action:()=>this.push(this.soundDef)}]},this.loadDef={id:"load",titles:[{lump:"M_LGTTL",x:72,y:28}],x:L3,y:C3,lastOn:0,isSaveLoad:!0,items:Array.from({length:yn},(l,c)=>({action:()=>this.loadSelect(c)}))},this.saveDef={id:"save",titles:[{lump:"M_SGTTL",x:72,y:28}],x:L3,y:C3,lastOn:0,isSaveLoad:!0,items:Array.from({length:yn},(l,c)=>({action:()=>this.saveSelect(c)}))},this.mainDef={id:"main",titles:[{lump:"M_DOOM",x:94,y:2}],x:97,y:64,lastOn:0,items:[{lump:"M_NGAME",alphaKey:"n",action:()=>this.push(this.episodeDef)},{lump:"M_OPTION",alphaKey:"o",action:()=>this.push(this.optionsDef)},{lump:"M_LOADG",alphaKey:"l",action:()=>this.openLoadMenu()},{lump:"M_SAVEG",alphaKey:"s",action:()=>this.openSaveMenu()},{lump:"M_RDTHIS",alphaKey:"r",action:()=>this.push(this.readDef1)},{lump:"M_QUITG",alphaKey:"q",action:()=>this.triggerQuitGame(!0)}]},t.setSfxVolume?.(this.sfxVol/15),t.setMusicVolume?.(this.musVol/15),t.setMouseSens?.(this.mouseSens),t.setScreenSize?.(this.screenSize),t.setStatusBar?.(this.screenSize<8),t.setMessages?.(this.messagesOn),t.setDetail?.(this.detail),t.setGamma?.(this.gamma)}active=!1;stack=[];itemOn=0;skullTic=0;whichSkull=0;chosenEpisode=1;modal=null;sfxVol;musVol;screenSize;mouseSens=jn;messagesOn;detail;gamma;saveStrings=Array.from({length:yn},()=>Wl);slotOccupied=Array.from({length:yn},()=>!1);saveStringEnter=!1;saveSlot=0;saveOldString="";quickSaveSlot=-1;mainDef;episodeDef;skillDef;optionsDef;soundDef;loadDef;saveDef;readDef1;readDef2;get modalActive(){return this.modal!==null}get modalMessage(){return this.modal?.text??null}get messageText(){return this.modal?.text??null}get currentMenuId(){return this.active&&this.stack.length>0?this.current.id:null}get selectedIndex(){return this.itemOn}get skullFrame(){return this.whichSkull}isTyping(){return this.saveStringEnter}hasMessage(){return this.modal!==null}currentMessage(){return this.modal?.text??null}slotLabels(){return this.saveStrings}get mouseSensitivity(){return this.mouseSens}syncMouseSens(t){this.mouseSens=Mr(t)}getOptions(){return{sfxVol:this.sfxVol,musVol:this.musVol,screenSize:this.screenSize,messagesOn:this.messagesOn,detail:this.detail,gamma:this.gamma}}notifyOptions(){this.hooks.onOptionsChange?.(this.getOptions())}syncActive(t){t!==this.active&&this.hooks.onActiveChange?.(this.active)}setSfx(t){this.sfxVol=on(t,0,15),this.hooks.setSfxVolume?.(this.sfxVol/15),this.notifyOptions()}setMus(t){this.musVol=on(t,0,15),this.hooks.setMusicVolume?.(this.musVol/15),this.notifyOptions()}setSens(t){this.mouseSens=Mr(t),this.hooks.setMouseSens?.(this.mouseSens)}setScreen(t){this.screenSize=on(t,0,8),this.hooks.setScreenSize?.(this.screenSize),this.hooks.setStatusBar?.(this.screenSize<8),this.notifyOptions()}adjustScreenSize(t){let n=this.screenSize;this.setScreen(this.screenSize+t),this.screenSize!==n&&N(null,"sfx_stnmov")}toggleMessages(t=!1){this.messagesOn=!this.messagesOn,this.hooks.setMessages?.(this.messagesOn),this.hooks.showMessage?.(this.messagesOn?"Messages ON":"Messages OFF",!0),N(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}toggleDetail(t=!1){this.detail^=1,this.hooks.setDetail?.(this.detail),this.hooks.showMessage?.(this.detail?"Low detail":"High detail",!0),N(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}cycleGamma(){return this.gamma=(this.gamma+1)%5,this.hooks.setGamma?.(this.gamma),this.hooks.showMessage?.(gc[this.gamma],!0),this.notifyOptions(),this.gamma}canSaveNow(){return this.hooks.canSave?this.hooks.canSave():!1}readSaveStrings(){let t=this.hooks.getSaveSlots?.()??[];for(let n=0;n<yn;n++){let r=t[n];r&&r.length>0?(this.saveStrings[n]=r,this.slotOccupied[n]=!0):(this.saveStrings[n]=Wl,this.slotOccupied[n]=!1)}}openLoadMenu(){this.readSaveStrings(),this.push(this.loadDef)}openSaveMenu(){if(!this.canSaveNow()){N(null,"sfx_oof"),this.startModal(Mi,!1,this.active);return}this.readSaveStrings(),this.push(this.saveDef)}openSaveMenuFromHotkey(){if(!this.canSaveNow()){N(null,"sfx_oof"),this.startModal(Mi,!1,this.active);return}this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=on(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.hooks.onOpen?.(),N(null,"sfx_swtchn"),this.syncActive(t)}openLoadMenuFromHotkey(){this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.loadDef],this.itemOn=on(this.loadDef.lastOn,0,this.loadDef.items.length-1),this.hooks.onOpen?.(),N(null,"sfx_swtchn"),this.syncActive(t)}quickSave(){if(!this.canSaveNow()){N(null,"sfx_oof"),this.startModal(Mi,!1,this.active);return}if(this.readSaveStrings(),this.quickSaveSlot<0){let n=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=on(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.quickSaveSlot=-2,this.hooks.onOpen?.(),N(null,"sfx_swtchn"),this.syncActive(n);return}let t=this.saveStrings[this.quickSaveSlot];this.startModal(`quicksave over your game named

'${t}'?

press y or n.`,!0,this.active,()=>this.doSave(this.quickSaveSlot,t))}quickLoad(){if(this.readSaveStrings(),this.quickSaveSlot<0||!this.slotOccupied[this.quickSaveSlot]){N(null,"sfx_oof"),this.startModal(np,!1,this.active);return}let t=this.quickSaveSlot,n=this.saveStrings[t];this.startModal(`do you want to quickload the game named

'${n}'?

press y or n.`,!0,this.active,()=>this.loadSelect(t))}saveSelect(t){if(!this.canSaveNow()){N(null,"sfx_oof"),this.startModal(Mi,!1,this.active);return}this.saveStringEnter=!0,this.saveSlot=t,this.saveOldString=this.saveStrings[t],this.slotOccupied[t]||(this.saveStrings[t]=""),N(null,"sfx_pistol")}doSave(t,n){if(!(this.hooks.saveGame?this.hooks.saveGame(t,n):!1)){this.saveStrings[t]=this.saveOldString||Wl,N(null,"sfx_oof"),this.startModal(rp,!1,this.active);return}this.saveStrings[t]=n,this.slotOccupied[t]=!0,this.saveDef.lastOn=t,this.quickSaveSlot===-2&&(this.quickSaveSlot=t),N(null,"sfx_pistol"),this.close()}loadSelect(t){if(!this.slotOccupied[t]){N(null,"sfx_oof");return}if(!(this.hooks.loadGame?this.hooks.loadGame(t):!1)){this.readSaveStrings(),N(null,"sfx_oof"),this.startModal(ap,!1,this.active);return}this.loadDef.lastOn=t,N(null,"sfx_pistol"),this.close()}open(){let t=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[this.mainDef],this.itemOn=on(this.mainDef.lastOn,0,this.mainDef.items.length-1),this.hooks.onOpen?.(),N(null,"sfx_swtchn"),this.syncActive(t)}close(){let t=this.active;this.stack.length>0&&!this.current.readLump&&(this.current.lastOn=this.itemOn),this.active=!1,this.saveStringEnter=!1,this.modal=null,this.stack=[],this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.syncActive(t)}openDirect(t){let n=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[t],this.itemOn=on(t.lastOn,0,t.items.length-1),this.hooks.onOpen?.(),N(null,"sfx_swtchn"),this.syncActive(n)}get current(){return this.stack[this.stack.length-1]}push(t){this.stack.length>0&&(this.current.lastOn=this.itemOn),this.stack.push(t),this.itemOn=on(t.lastOn,0,t.items.length-1),N(null,"sfx_pistol")}pop(){if(N(null,"sfx_swtchx"),this.stack.length>1){let t=this.stack.pop();t.readLump||(t.lastOn=this.itemOn),t===this.saveDef&&this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.itemOn=on(this.current.lastOn,0,this.current.items.length-1)}else this.stack.length===1&&(this.current.lastOn=this.itemOn),this.close()}finishReadThis(){for(N(null,"sfx_pistol");this.stack.length>0&&this.current.readLump;)this.stack.pop();this.stack.length>0?this.itemOn=on(this.current.lastOn,0,this.current.items.length-1):this.close()}startModal(t,n,r,a){let o=this.active;this.active=!0,this.modal={text:t,needsInput:n,prevMenuActive:r,onYes:a},this.hooks.onOpen?.(),this.syncActive(o)}chooseEpisode(t){if(!(this.hooks.hasEpisode?this.hooks.hasEpisode(t):t===1)){N(null,"sfx_pistol"),this.startModal(sp,!1,!0);return}this.chosenEpisode=t,this.push(this.skillDef)}chooseSkill(t){if(this.skillDef.lastOn=t,t===It){N(null,"sfx_pistol"),this.startModal(op,!0,!0,()=>{this.close(),this.hooks.newGame(It,this.chosenEpisode)});return}N(null,"sfx_pistol"),this.close(),this.hooks.newGame(t,this.chosenEpisode)}triggerEndGame(t){if(!(this.hooks.isInGame?this.hooks.isInGame():!0)){N(null,"sfx_oof");return}N(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(ip,!0,t,()=>{N(null,"sfx_swtchx"),this.close(),this.hooks.endGame?.()})}triggerQuitGame(t){let n=this.hooks.random??Math.random,r=Math.floor(n()*Vl.length)%Vl.length,a=`${Vl[r]}

${lp}`;N(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(a,!0,t,()=>{let o=Math.floor(n()*zl.length)%zl.length;N(null,zl[o]),this.close(),this.hooks.quitGame?.()})}tick(){!this.active||this.modal||++this.skullTic>=8&&(this.skullTic=0,this.whichSkull^=1)}key(t,n,r){if(this.saveStringEnter){if(t==="Escape")return this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,N(null,"sfx_swtchx"),!0;if(t==="Enter"||t==="NumpadEnter"){this.saveStringEnter=!1;let s=this.saveStrings[this.saveSlot];return s.trim().length>0?this.doSave(this.saveSlot,s):(this.saveStrings[this.saveSlot]=this.saveOldString,N(null,"sfx_swtchx")),!0}if(t==="Backspace"){let s=this.saveStrings[this.saveSlot];return s.length>0&&(this.saveStrings[this.saveSlot]=s.slice(0,-1)),!0}let i=n&&n.length===1?n.toUpperCase():"";if(i){let s=i.charCodeAt(0);if(s===32||s>=33&&s<=95){let l=this.saveStrings[this.saveSlot];l.length<Bl&&Ns(r,l+i)<=tp&&(this.saveStrings[this.saveSlot]=l+i)}}return!0}if(this.modal){let i=this.modal;if(i.needsInput){let s=(n??"").toLowerCase();return t==="KeyY"||s==="y"?(this.modal=null,i.onYes?.(),this.active&&!i.prevMenuActive&&this.close(),!0):((t==="KeyN"||s==="n"||t==="Escape")&&(this.modal=null,N(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0)}else return Wo(t)||cp.has(t)||(this.modal=null,N(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0}switch(t){case"F2":return this.openSaveMenuFromHotkey(),!0;case"F3":return this.openLoadMenuFromHotkey(),!0;case"F6":return this.quickSave(),!0;case"F9":return this.quickLoad(),!0}if(!this.active)switch(t){case"Escape":return this.open(),!0;case"F1":return this.openDirect(this.readDef1),!0;case"F4":return this.openDirect(this.soundDef),!0;case"F5":return this.toggleDetail(!1),!0;case"F7":return this.triggerEndGame(!1),!0;case"F8":return this.toggleMessages(!1),!0;case"F10":return this.triggerQuitGame(!1),!0;case"F11":return this.cycleGamma(),!0;default:return!1}if(t==="F11")return this.cycleGamma(),!0;if(this.current.readLump)switch(t){case"Enter":case"NumpadEnter":case"Space":return this.current.items[0].action?.(this),!0;case"Escape":case"Backspace":return this.pop(),!0;default:return!0}let a=this.current.items,o=a[this.itemOn];switch(t){case"ArrowDown":return this.itemOn=(this.itemOn+1)%a.length,this.current.lastOn=this.itemOn,N(null,"sfx_pstop"),!0;case"ArrowUp":return this.itemOn=(this.itemOn+a.length-1)%a.length,this.current.lastOn=this.itemOn,N(null,"sfx_pstop"),!0;case"ArrowLeft":return o.slider?(o.slider.move(-1),N(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),N(null,"sfx_stnmov")),!0;case"ArrowRight":return o.slider?(o.slider.move(1),N(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),N(null,"sfx_stnmov")),!0;case"Enter":case"NumpadEnter":case"Space":return o.action?(o.action(this),o.isToggle&&N(null,"sfx_pistol")):o.slider&&(o.slider.move(1),N(null,"sfx_stnmov")),!0;case"Escape":case"Backspace":return this.pop(),!0;default:{let i=n&&n.length===1?n.toLowerCase():t.startsWith("Key")&&t.length===4?t[3].toLowerCase():"";if(i>="a"&&i<="z")for(let s=1;s<=a.length;s++){let l=(this.itemOn+s)%a.length;if(a[l].alphaKey===i){l!==this.itemOn&&(this.itemOn=l,this.current.lastOn=l,N(null,"sfx_pstop"));break}}return!0}}}hitTest(t,n,r){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return null;let a=this.current,o=this.itemYs(a);for(let i=0;i<a.items.length;i++){let s=a.items[i],l=o[i];if(s.slider){let m=l+Ta,h=a.x,d=a.x+16+s.slider.width*8;if(n>=m-1&&n<m+Ta&&t>=h&&t<=d){let p;return t<a.x+8?p=s.slider.value()-1:t>=a.x+8+s.slider.width*8?p=s.slider.value()+1:p=on(Math.floor((t-(a.x+8))/8),0,s.slider.width-1),{index:i,onSlider:!0,sliderNotch:p}}}let c=s.lump?r?.get(s.lump)?.width??140:160,f=a.x+c;if(s.indicator){let m=r?.get(s.indicator())?.width??40;f=Math.max(f,a.x+(s.indicatorX??120)+m)}if(s.slider&&(f=Math.max(f,a.x+16+s.slider.width*8)),n>=l-1&&n<l+Ta&&t>=a.x-16&&t<=f+8)return{index:i,onSlider:!1,sliderNotch:0}}return null}pointerMove(t,n,r){if(!this.active)return!1;let a=this.hitTest(t,n,r);return a&&a.index!==this.itemOn&&(this.itemOn=a.index,this.current.lastOn=a.index,N(null,"sfx_pstop")),!0}pointerDown(t,n,r,a){if(!this.active)return!1;if(this.modal){let s=this.modal;return(!s.needsInput||r===2)&&(this.modal=null,N(null,"sfx_swtchx"),s.prevMenuActive||this.close()),!0}if(this.current.readLump)return r===2?this.pop():r===0&&this.current.items[0].action?.(this),!0;if(r===2)return this.pop(),!0;if(r!==0)return!0;let o=this.hitTest(t,n,a);if(!o)return!0;this.itemOn=o.index,this.current.lastOn=o.index;let i=this.current.items[o.index];return o.onSlider&&i.slider?(i.slider.set(o.sliderNotch),N(null,"sfx_stnmov")):i.action&&i.action(this),!0}itemYs(t){let n=[],r=t.y;for(let a of t.items)a.gapBefore&&(r+=a.gapBefore),n.push(r),r+=Ta,a.slider&&(r+=Ta);return n}drawThermo(t,n,r,a,o){t.push({name:"M_THERML",x:n,y:r});for(let i=0;i<a;i++)t.push({name:"M_THERMM",x:n+8+i*8,y:r});t.push({name:"M_THERMR",x:n+8+a*8,y:r}),t.push({name:"M_THERMO",x:n+8+on(o,0,a-1)*8,y:r})}drawSaveLoadBorder(t,n,r){t.push({name:"M_LSLEFT",x:n-8,y:r+7});for(let a=0;a<24;a++)t.push({name:"M_LSCNTR",x:n+a*8,y:r+7});t.push({name:"M_LSRGHT",x:n+192,y:r+7})}build(t){if(!this.active)return[];if(this.modal)return fp(this.modal.text,t);if(this.stack.length===0)return[];let n=this.current;if(n.readLump)return[{name:n.readLump,x:0,y:0}];let r=[];if(n.titles)for(let o of n.titles)r.push({name:o.lump,x:o.x,y:o.y});let a=this.itemYs(n);if(n.isSaveLoad){for(let o=0;o<yn;o++)if(this.drawSaveLoadBorder(r,n.x,a[o]),t){let i=this.saveStrings[o];if(r.push(...$t(t,i,n.x,a[o])),this.saveStringEnter&&this.saveSlot===o){let s=n.x+Ns(t,i);r.push(...$t(t,"_",s,a[o]))}}}else for(let o=0;o<n.items.length;o++){let i=n.items[o],s=i.label??i.text;if(i.lump?r.push({name:i.lump,x:n.x,y:a[o]}):s&&t&&r.push(...$t(t,s,n.x,a[o])),i.indicator&&r.push({name:i.indicator(),x:n.x+(i.indicatorX??120),y:a[o]}),i.textValue&&t&&r.push(...$t(t,i.textValue(),n.x+(i.textValueX??180),a[o])),i.slider){let l=a[o]+Ta;this.drawThermo(r,n.x,l,i.slider.width,i.slider.value()),i.slider.valueText&&t&&r.push(...$t(t,i.slider.valueText(),n.x+8+i.slider.width*8+10,l+3))}}return r.push({name:this.whichSkull?"M_SKULL2":"M_SKULL1",x:n.x+ep,y:a[this.itemOn]-5}),r}};var mp=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter"]),k3="Walk by default; hold Shift to run (original DOOM)",dp="Run by default; hold Shift to walk";function pp(e){return!e.alwaysRun&&e.mouseSens===jn&&e.mouseMove===!0&&e.verticalLook===!1&&e.invertMouseY===!1&&e.autoAim===!0&&e.crosshair===!1}function R3(e,t,n){let r=n?.document??document,a=n?.window??window,o=r.querySelector("#controls-btn"),i=!1;if(!o){o=r.createElement("button"),o.type="button",o.id="controls-btn",o.className="c-controls",o.appendChild(r.createTextNode("Controls "));let A=r.createElement("span");A.className="ctrl-caret",A.setAttribute("aria-hidden","true"),A.textContent="\u25BE",o.appendChild(A);let $=r.querySelector("#toolbar");if($){let oe=$.querySelector("#help");oe?$.insertBefore(o,oe):$.appendChild(o)}else o.classList.add("ctrl-floating"),r.body.appendChild(o);i=!0}o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls","controls-panel");let s=r.querySelector("#controls-panel");s&&s.parentNode&&s.parentNode.removeChild(s);let l=r.createElement("div");l.id="controls-panel",l.className="ctrl-panel",l.setAttribute("role","dialog"),l.setAttribute("aria-label","Movement, mouse and aim controls"),l.hidden=!0;let c=r.createElement("div");c.className="ctrl-header";let f=r.createElement("span");f.className="ctrl-title",f.textContent="Controls";let m=r.createElement("div");m.className="ctrl-header-actions";let h=r.createElement("button");h.type="button",h.id="ctrl-reset",h.className="ctrl-btn",h.textContent="Reset";let d=r.createElement("button");d.type="button",d.id="ctrl-close",d.className="ctrl-btn ctrl-close",d.setAttribute("aria-label","Close controls"),d.textContent="\xD7",m.appendChild(h),m.appendChild(d),c.appendChild(f),c.appendChild(m),l.appendChild(c);let p=(A,$,oe,De)=>{let ot=r.createElement("label");ot.htmlFor=A,ot.className=De?`ctrl-row ${De}`:"ctrl-row";let yt=r.createElement("span");yt.className="ctrl-row-text";let ht=r.createElement("span");ht.className="ctrl-row-title",ht.textContent=$;let Mt=r.createElement("span");Mt.id=`${A}-hint`,Mt.className="ctrl-row-hint",Mt.textContent=oe,yt.appendChild(ht),yt.appendChild(Mt);let Ee=r.createElement("input");return Ee.type="checkbox",Ee.id=A,Ee.className="ctrl-switch",ot.appendChild(yt),ot.appendChild(Ee),{row:ot,input:Ee,hintEl:Mt}},x=r.createElement("div");x.className="ctrl-section";let S=r.createElement("div");S.className="ctrl-section-title",S.textContent="Movement",x.appendChild(S);let u=p("ctrl-always-run","Always Run",k3);x.appendChild(u.row),l.appendChild(x);let g=r.createElement("div");g.className="ctrl-section";let y=r.createElement("div");y.className="ctrl-section-title",y.textContent="Mouse",g.appendChild(y);let v=r.createElement("div");v.className="ctrl-slider-block";let E=r.createElement("div");E.className="ctrl-slider-top";let G=r.createElement("label");G.htmlFor="ctrl-mouse-sens",G.className="ctrl-label",G.textContent="Mouse Sensitivity";let Z=r.createElement("span");Z.id="ctrl-mouse-sens-val",Z.className="ctrl-value",Z.textContent=$s(jn),E.appendChild(G),E.appendChild(Z);let C=r.createElement("input");C.type="range",C.id="ctrl-mouse-sens",C.className="ctrl-range",C.min=String(ni),C.max=String(ri),C.step="1";let P=r.createElement("div");P.className="ctrl-scale";for(let A of["0.1\xD7","1.0\xD7 (default)","10.0\xD7"]){let $=r.createElement("span");$.textContent=A,P.appendChild($)}v.appendChild(E),v.appendChild(C),v.appendChild(P),g.appendChild(v);let M=p("ctrl-mouse-move","Mouse Forward/Back","Push/pull mouse to walk forward & back (original DOOM)"),F=p("ctrl-vertical-look","Vertical Mouse Look","Look up & down with mouse (\xB175\xB0; disables mouse walk)"),L=p("ctrl-invert-y","Invert Mouse Y","Requires Vertical Mouse Look","ctrl-subrow");g.appendChild(M.row),g.appendChild(F.row),g.appendChild(L.row),l.appendChild(g);let ne=r.createElement("div");ne.className="ctrl-section";let R=r.createElement("div");R.className="ctrl-section-title",R.textContent="Aim & HUD",ne.appendChild(R);let B=p("ctrl-auto-aim","Auto-Aim","Vertical aim assist (off fires strictly along yaw/pitch)"),Q=p("ctrl-crosshair","Visual Crosshair","Centered aiming reticle during first-person play");ne.appendChild(B.row),ne.appendChild(Q.row),l.appendChild(ne),r.body.appendChild(l);let fe=()=>{try{e.focus({preventScroll:!0})}catch{e.focus()}},ue=()=>{if(l.hidden)return;let A=Math.max(240,a.innerWidth||960),$=Math.max(180,a.innerHeight||600),oe=o.getBoundingClientRect?.()??{left:A-110,right:A-12,top:6,bottom:34,width:98,height:28},De=oe.width>0||oe.height>0||oe.bottom>0,ot=Math.max(8,Math.round((De?oe.bottom:36)+6)),yt=Math.max(120,Math.round($-ot-8));l.style.top=`${ot}px`,l.style.maxHeight=`${yt}px`;let ht=l.getBoundingClientRect?.().width||0,Mt=ht>0?ht:Math.min(340,A-16),Ue=(De?(oe.left+oe.right)/2:A-60)>A/2?(De?oe.right:A-12)-Mt:De?oe.left:12,Ze=Math.max(8,A-Mt-8);Ue=Math.max(8,Math.min(Ze,Math.round(Ue))),l.style.left=`${Ue}px`},de=()=>{let A=t.getState();u.input.checked=A.alwaysRun,u.hintEl.textContent=A.alwaysRun?dp:k3,C.value=String(A.mouseSens),Z.textContent=$s(A.mouseSens),M.input.checked=A.mouseMove,F.input.checked=A.verticalLook,L.input.checked=A.invertMouseY,L.input.disabled=!A.verticalLook,L.row.classList.toggle("is-disabled",!A.verticalLook),L.hintEl.textContent=A.verticalLook?"Pull back to look up":"Requires Vertical Mouse Look",B.input.checked=A.autoAim,Q.input.checked=A.crosshair;let $=!pp(A);h.disabled=!$,$?o.dataset.custom="true":delete o.dataset.custom},he=()=>!l.hidden,Ne=()=>{if(r.pointerLockElement&&typeof r.exitPointerLock=="function")try{r.exitPointerLock()}catch{}de(),l.hidden=!1,o.setAttribute("aria-expanded","true"),o.classList.add("is-open"),ue()},xe=(A=!1)=>{l.hidden||(l.hidden=!0),o.setAttribute("aria-expanded","false"),o.classList.remove("is-open");let $=r.activeElement;$&&(l.contains($)||$===o)&&$.blur?.(),A&&fe()},be=A=>A.stopPropagation(),D=A=>{A.stopPropagation(),l.hidden?Ne():xe(A.detail>0),A.detail>0&&(o.blur(),fe())},V=A=>{A.stopPropagation(),xe(!0)},Ae=A=>{A.stopPropagation(),t.resetDefaults(),de(),A.detail>0&&(h.blur(),fe())},z=()=>{let A=Mr(Number(C.value));t.setMouseSens(A),de()},X=()=>{C.blur(),fe()},H=!1,Y=()=>{H=!0},w=()=>{H=!1},U=(A,$)=>{let{row:oe,input:De}=A,ot=()=>{$(De.checked),de(),H&&(H=!1,De.blur(),fe())},yt=ht=>{ht.stopPropagation(),(ht.detail>0||H)&&(H=!1,De.blur(),fe())};return oe.addEventListener("pointerdown",Y),oe.addEventListener("mousedown",Y),oe.addEventListener("keydown",w),De.addEventListener("change",ot),De.addEventListener("click",yt),()=>{oe.removeEventListener("pointerdown",Y),oe.removeEventListener("mousedown",Y),oe.removeEventListener("keydown",w),De.removeEventListener("change",ot),De.removeEventListener("click",yt)}},J=A=>{mp.has(A.code)&&A.stopPropagation()},ce=A=>{if(l.hidden)return;let $=A.target;$&&(l.contains($)||o.contains($))||xe(!1)},ve=()=>{r.pointerLockElement===e&&!l.hidden&&xe(!1)},se=A=>{l.hidden||A.code==="Escape"&&(xe(!0),A.preventDefault(),A.stopImmediatePropagation())},Oe=()=>{l.hidden||ue()};for(let A of["mousedown","pointerdown"])o.addEventListener(A,be),l.addEventListener(A,be);l.addEventListener("click",be),l.addEventListener("keydown",J),o.addEventListener("click",D),d.addEventListener("click",V),h.addEventListener("click",Ae),C.addEventListener("input",z),C.addEventListener("change",z),C.addEventListener("pointerup",X);let le=[U(u,A=>t.setAlwaysRun(A)),U(M,A=>t.setMouseMove(A)),U(F,A=>t.setVerticalLook(A)),U(L,A=>t.setInvertMouseY(A)),U(B,A=>t.setAutoAim(A)),U(Q,A=>t.setCrosshair(A))];return r.addEventListener("pointerdown",ce),r.addEventListener("pointerlockchange",ve),a.addEventListener("keydown",se,!0),a.addEventListener("resize",Oe),de(),{button:o,panel:l,sync:de,open:Ne,close:xe,isOpen:he,destroy:()=>{xe(!1);for(let A of["mousedown","pointerdown"])o.removeEventListener(A,be),l.removeEventListener(A,be);l.removeEventListener("click",be),l.removeEventListener("keydown",J),o.removeEventListener("click",D),d.removeEventListener("click",V),h.removeEventListener("click",Ae),C.removeEventListener("input",z),C.removeEventListener("change",z),C.removeEventListener("pointerup",X);for(let A of le)A();r.removeEventListener("pointerdown",ce),r.removeEventListener("pointerlockchange",ve),a.removeEventListener("keydown",se,!0),a.removeEventListener("resize",Oe),l.parentNode&&l.parentNode.removeChild(l),i&&o.parentNode&&o.parentNode.removeChild(o)}}}var hp=e=>`
${sr}
${K0}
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
  let ndcY = (1.0 - py / ${wn}.0 * 2.0) * hud.scale.y;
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
`,Br=8,Li=Br*4;function I3(e,t,n,r,a,o,i,s=[],l=[]){let c=new Set,f=[];for(let H of o)c.has(H)||a.checkNumForName(H)<0||(c.add(H),f.push({name:H,img:Vr(a.lump(H))}));for(let H of s)c.has(H)||a.checkNumForName(H)<0||(c.add(H),f.push({name:H,img:I0(a.lump(H))}));for(let H of l)c.has(H.name)||(c.add(H.name),f.push(H));let m=1,h=1;for(let H of f)m=Math.max(m,H.img.width),h=Math.max(h,H.img.height);let d=e.createTexture({label:"hud-atlas",size:[m,h,f.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),p=new Map,x=new Map,S=new Float32Array(f.length*2);for(let H=0;H<f.length;H++){let{name:Y,img:w}=f[H];p.set(Y,H),x.set(Y,w),S[H*2]=w.width,S[H*2+1]=w.height,e.queue.writeTexture({texture:d,origin:[0,0,H]},w.data,{bytesPerRow:w.width*2,rowsPerImage:w.height},[w.width,w.height,1])}let u=e.createBuffer({size:Math.max(16,S.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(u,0,S);let g=48,y=e.createBuffer({label:"hud-globals",size:g,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),v=new ArrayBuffer(g),E=new Float32Array(v),G=new Uint32Array(v);E[0]=1,E[1]=1,G[2]=0,G[3]=0,G[4]=0,E[5]=0,E[6]=.8,E[7]=0,E[8]=0,e.queue.writeBuffer(y,0,v);let Z=e.createShaderModule({label:"hud2d",code:hp(!!i)}),C=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),P={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},M=i?[{format:t,blend:P},{format:i},{format:"rgba16uint"}]:[{format:t,blend:P}],F=e.createRenderPipeline({label:"hud2d",layout:e.createPipelineLayout({bindGroupLayouts:[C]}),vertex:{module:Z,entryPoint:"vs",buffers:[{arrayStride:Li,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Z,entryPoint:"fs",targets:M},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),L=e.createSampler({label:"hud-hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",lodMaxClamp:3}),ne=(H,Y,w,U,J)=>{let ce=e.createTexture({label:H,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:ce},new Uint8Array([Y,w,U,J]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),ce},R=ne("hud-hd-dummy",0,0,0,0),B=Kr(f.length),Q=e.createBuffer({label:"hud-hd-info",size:Math.max(32,B.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(Q,0,B);let fe=ne("hud-pbr-nrm-dummy",128,128,255,255),ue=ne("hud-pbr-orm-dummy",255,192,0,255),de=ne("hud-pbr-emi-dummy",0,0,0,255),he=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,B.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(he,0,B);let Ne=()=>e.createBindGroup({layout:C,entries:[{binding:0,resource:n},{binding:1,resource:d.createView()},{binding:2,resource:{buffer:u}},{binding:3,resource:r},{binding:4,resource:{buffer:y}},{binding:5,resource:R.createView({dimension:"2d-array"})},{binding:6,resource:L},{binding:7,resource:{buffer:Q}},{binding:8,resource:fe.createView({dimension:"2d-array"})},{binding:9,resource:ue.createView({dimension:"2d-array"})},{binding:10,resource:de.createView({dimension:"2d-array"})},{binding:11,resource:{buffer:he}}]}),xe=Ne(),be=512,D=new Float32Array(be*Br),V=e.createBuffer({label:"hud-instances",size:be*Li,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),Ae=[];function z(H){if(H<=be)return;for(;be<H;)be*=2;let Y=new Float32Array(be*Br);Y.set(D.subarray(0,X*Br)),D=Y,Ae.push(V),V=e.createBuffer({label:"hud-instances",size:be*Li,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}let X=0;return{layerOf:p,patchNames:f.map(H=>H.name),patchOf:x,setGlobals(H,Y,w){E[0]=H,E[1]=Y,G[2]=w>>>0,e.queue.writeBuffer(y,0,v)},setUpscaled(H){G[3]=H?1:0,e.queue.writeBuffer(y,0,v)},setHdAtlas(H,Y){R.destroy(),Q.destroy(),R=H,Q=e.createBuffer({label:"hud-hd-info",size:Math.max(32,Y.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(Q,0,Y),xe=Ne()},setPbr(H,Y=0,w=.8,U=0,J=0){G[4]=H?1:0,E[5]=Y,E[6]=w,E[7]=U,E[8]=J,e.queue.writeBuffer(y,0,v)},setPbrAtlas(H,Y,w,U){he.destroy(),fe=H,ue=Y,de=w,he=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,U.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(he,0,U),xe=Ne()},beginFrame(){for(X=0;Ae.length>0;)Ae.pop().destroy()},draw(H,Y,w){if(Y.length===0)return;z(X+Y.length);let U=X,J=0;for(let ce of Y){let ve=p.get(ce.name),se=x.get(ce.name);if(ve===void 0||!se)continue;let Oe=ce.w??se.width,le=ce.h??se.height,Pe=d1(ce.x-se.leftOffset*(Oe/se.width),ce.y-se.topOffset*(le/se.height),Oe,le,ce.clipBottom);if(!Pe)continue;let A=X*Br;D[A+0]=Pe.x,D[A+1]=Pe.y,D[A+2]=Pe.w,D[A+3]=Pe.h,D[A+4]=ve|(ce.sid??5)<<16,D[A+5]=w&255|(ce.fuzz?256:0),D[A+6]=ce.cmapRow??-1,D[A+7]=Pe.vMax,X++,J++}J!==0&&(e.queue.writeBuffer(V,U*Li,D,U*Br,J*Br),H.setPipeline(F),H.setBindGroup(0,xe),H.setVertexBuffer(0,V),H.draw(6,J,0,U))}}}var Kl="__CROSSHAIR",O3=11,Sp=8,gp=0,xp=112,bp=["....OOO....","....OGO....","....OGO....","....OOO....","OOOO...OOOO","OGGO.G.OGGO","OOOO...OOOO","....OOO....","....OGO....","....OGO....","....OOO...."];function D3(){let e=O3,t=O3,n=new Uint8Array(e*t*2);for(let r=0;r<t;r++){let a=bp[r];for(let o=0;o<e;o++){let i=a[o];if(i===".")continue;let s=(r*e+o)*2;n[s+0]=i==="G"?xp:gp,n[s+1]=255}}return{width:e,height:t,data:n,leftOffset:e/2,topOffset:t/2}}function F3(e,t=Bn/2,n=wn/2){let r=e>0&&Number.isFinite(e)?e:Bn/wn,a=Sp,o=a*(Bn/wn/r);return{name:Kl,x:t,y:n,w:o,h:a,sid:5}}function U3(e){return e.enabled&&e.mode==="play"&&!e.menuActive&&!e.automapActive&&!e.consoleOpen&&!e.freeCamActive&&!e.playerDead}var xr=28.571428571428573,vp=250,_p=50,Yl=class{accumulator=0;lastMs;wasFrozen=!1;constructor(t){this.lastMs=t}freeze(t){this.accumulator=0,this.wasFrozen=!0,t!==void 0&&(this.lastMs=t)}beginFrame(t,n){let r=Math.max(0,t-this.lastMs);this.lastMs=t;let a=Math.min(r,vp);return n?(this.accumulator=0,this.wasFrozen=!0):this.wasFrozen?(this.wasFrozen=!1,this.accumulator=Math.min(a,xr)):this.accumulator+=a,a}hasTic(){return this.accumulator>=xr}consumeTic(){this.accumulator-=xr}drain(){this.accumulator=0}pendingMs(){return this.accumulator}},Ci=class{clock;toolbarPaused=!1;userPaused=!1;pointerLocked=!1;programmaticUnlock=!1;pointerLockMenuOpenedAt=null;constructor(t){this.clock=new Yl(t)}toggleToolbarPause(t){return this.setToolbarPause(!this.toolbarPaused,t),this.toolbarPaused}setToolbarPause(t,n){this.toolbarPaused!==t&&this.clock.freeze(n),this.toolbarPaused=t}isToolbarPaused(){return this.toolbarPaused}toggleUserPause(t,n,r){return t!=="play"||n?!1:(this.userPaused=!this.userPaused,this.clock.freeze(r),!0)}setUserPaused(t,n){this.userPaused!==t&&this.clock.freeze(n),this.userPaused=t}isUserPaused(){return this.userPaused}isPaused(t,n){return this.toolbarPaused||t==="play"&&(n||this.userPaused)}isSimFrozen(t){return this.isPaused(t.mode,t.menuActive)||t.melting||t.mode==="finale"||t.mode==="play"&&t.devFrozen}showPauseBanner(t,n){return t==="play"&&this.userPaused&&!n}onMenuActiveChange(t,n){return this.clock.freeze(n),t||(this.pointerLockMenuOpenedAt=null),{shouldExitPointerLock:t,shouldClearInput:t}}markProgrammaticUnlock(){this.programmaticUnlock=!0}isPointerLocked(){return this.pointerLocked}handlePointerLockChange(t,n,r){let a=this.pointerLocked,o=this.programmaticUnlock;if(this.pointerLocked=t,this.programmaticUnlock=!1,t)return n.menuActive||n.consoleOpen||n.mode!=="play"?(this.programmaticUnlock=!0,{shouldOpenMenu:!1,shouldExitPointerLock:!0,shouldClearInput:!1}):{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1};if(a){let i=!o&&n.mode==="play"&&!n.menuActive&&!n.consoleOpen;return i&&(this.pointerLockMenuOpenedAt=r),{shouldOpenMenu:i,shouldExitPointerLock:!1,shouldClearInput:!0}}return{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1}}shouldSuppressDuplicateEscape(t){if(this.pointerLockMenuOpenedAt===null)return!1;let n=t-this.pointerLockMenuOpenedAt;return this.pointerLockMenuOpenedAt=null,n>=0&&n<_p}};var yp={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6};function xo(e){if(!e||typeof e!="object")return!1;let t=e,n=typeof t.tagName=="string"?t.tagName.toUpperCase():"";return!!(n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||t.isContentEditable||typeof t.closest=="function"&&t.closest('[contenteditable=""], [contenteditable="true"]'))}function Pp(e){return e.metaKey||e.repeat?null:e.code?yp[e.code]??null:e.key&&e.key>="1"&&e.key<="7"&&e.key.length===1?e.key.charCodeAt(0)-49:null}function B3(e,t){return xo(e.target)||t.mode!=="play"||t.menuActive||t.consoleOpen||t.freeCamActive||t.playerDead?null:Pp(e)}function H3(e){return!Number.isInteger(e)||e<0||e>6?0:Tl|e<<wl}var Xl=[25,50],Ni=[24,40],G3=[640,1280,320],Ap=6,Dn=Xl[1];var Ii=200;var Z3=new Set(["Space","Enter","ControlLeft","ControlRight","KeyE"]),W3=new Set(["Space","Enter","KeyE"]),V3=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),Tp=new Set(["AltLeft","AltRight"]),wp=new Set(["AltLeft","AltRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"]),Mp=new Set(["KeyW","KeyA","KeyS","KeyD","KeyE"]);function ql(e,t="keydown"){return e.metaKey?!1:t==="keyup"?Tp.has(e.code):!!(wp.has(e.code)||!e.ctrlKey&&e.altKey&&Mp.has(e.code))}function $l(e){return e==="MetaLeft"||e==="MetaRight"}function z3(e,t){if(e.length===1){let n=e.toLowerCase();if(/^[a-z0-9]$/.test(n))return n}return t.length===6&&t.startsWith("Digit")&&t[5]>="0"&&t[5]<="9"?t[5]:t.length===7&&t.startsWith("Numpad")&&t[6]>="0"&&t[6]<="9"?t[6]:null}function Ep(e){return e.has("ShiftLeft")||e.has("ShiftRight")}function Lp(e,t=!1){return Ep(e)!==t?1:0}var ki=(e,t,n)=>e<t?t:e>n?n:e,Ri=class{keys=new Set;mouseFire=!1;mouseUse=!1;mouseTurn=0;mouseRawX=0;turnHeld=0;alwaysRun=!1;keyDown(t){t&&this.keys.add(t)}keyUp(t){this.keys.delete(t)}isStrafeHeld(){return this.keys.has("AltLeft")||this.keys.has("AltRight")}setMouseButton(t,n){t===0&&(this.mouseFire=n),t===2&&(this.mouseUse=n)}addMouseTurn(t){this.mouseTurn+=t}addMouseMove(t){!Number.isFinite(t)||Math.abs(t)>Ii||(this.mouseRawX+=t)}setAlwaysRun(t){this.alwaysRun=t}speed(){return Lp(this.keys,this.alwaysRun)}clearMouse(){this.mouseFire=!1,this.mouseUse=!1,this.mouseTurn=0,this.mouseRawX=0}clearHeld(){this.keys.clear(),this.clearMouse(),this.turnHeld=0}buildTicCmd(t,n=!1,r=8){if(t.forwardMove=0,t.sideMove=0,t.angleTurn=0,t.buttons=0,n){this.clearMouse(),this.turnHeld=0;return}let a=this.speed(),o=this.isStrafeHeld(),i=!o&&this.keys.has("ArrowLeft"),s=!o&&this.keys.has("ArrowRight");i||s?this.turnHeld++:this.turnHeld=0;let l=this.turnHeld<Ap?2:a,c=0,f=0;if((this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(c+=Xl[a]),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(c-=Xl[a]),(this.keys.has("KeyD")||this.keys.has("Period"))&&(f+=Ni[a]),(this.keys.has("KeyA")||this.keys.has("Comma"))&&(f-=Ni[a]),o?(this.keys.has("ArrowRight")&&(f+=Ni[a]),this.keys.has("ArrowLeft")&&(f-=Ni[a])):(i&&(t.angleTurn+=G3[l]),s&&(t.angleTurn-=G3[l])),(this.keys.has("Space")||this.keys.has("KeyE")||this.mouseUse)&&(t.buttons|=Al),(this.keys.has("ControlLeft")||this.keys.has("ControlRight")||this.mouseFire)&&(t.buttons|=Lf),o)f+=Math.round(this.mouseRawX*(r/4)),this.mouseTurn=0;else{let m=this.mouseTurn-this.mouseRawX*r,h=ki(Math.round(m),-32768,32767);t.angleTurn=ki(t.angleTurn+h,-32768,32767),this.mouseTurn=0}this.mouseRawX=0,t.forwardMove=ki(c,-Dn,Dn)||0,t.sideMove=ki(f,-Dn,Dn)||0}};var Oi=[],Cp=10;function j3(e,t,n){e.armorPoints=200,e.armorType=2;for(let r=0;r<te.wp_nochange;r++)(n.weaponAvailable?n.weaponAvailable(r):r<te.wp_supershotgun)&&(e.weaponOwned[r]=!0);for(let r=0;r<e.ammo.length;r++)e.ammo[r]=e.maxAmmo[r];if(t)for(let r=0;r<e.cards.length;r++)e.cards[r]=!0}function K3(e,t,n){if(!/^[a-z0-9]$/.test(e))return;for(Oi.push(e);Oi.length>Cp;)Oi.shift();let r=Oi.join(""),a=s=>{t.message=s},o=t.mo;if(r.endsWith("iddt")){n.revealMap?.();return}let i=r.match(/idclev(\d)(\d)$/);if(i){n.warp&&n.warp(Number(i[1]),Number(i[2]))!==!1&&a("Changing Level...");return}if((n.skill?.()??Wn)!==It)if(r.endsWith("iddqd"))t.cheatGod=!t.cheatGod,t.cheatGod&&(t.health=100,o&&(o.health=100)),a(t.cheatGod?"GOD MODE ON":"GOD MODE OFF");else if(r.endsWith("idkfa"))j3(t,!0,n),a("ALL WEAPONS, AMMO AND KEYS");else if(r.endsWith("idfa"))j3(t,!1,n),a("ALL WEAPONS AND AMMO");else if(r.endsWith("idclip")||r.endsWith("idspispopd"))t.cheatNoClip=!t.cheatNoClip,o&&(t.cheatNoClip?o.flags|=I.MF_NOCLIP:o.flags&=~I.MF_NOCLIP),a(t.cheatNoClip?"NOCLIP ON":"NOCLIP OFF");else if(r.endsWith("idchoppers"))t.weaponOwned[te.wp_chainsaw]=!0,t.powers[0]=1,a("CHAINSAW");else if(r.endsWith("idmypos")){if(o){let s=Math.round((o.angle>>>0)/4294967296*360)%360;a(`X ${o.x>>16}  Y ${o.y>>16}  ANGLE ${s}`)}}else if(r.endsWith("idbehold"))a("inVuln, Str, Inviso, Rad, Allmap, or Lite-amp");else{let s;if(s=r.match(/idbehold([vsiral])$/)){let l="vsiral".indexOf(s[1]);t.powers[l]?(t.powers[l]=0,l===2&&o&&(o.flags&=~I.MF_SHADOW)):gr(t,l),a("Power-up Toggled")}else if((s=r.match(/idmus(\d)(\d)$/))&&n.music){let l=n.music(`D_E${s[1]}M${s[2]}`);a(l===!1?"IMPOSSIBLE SELECTION":"MUSIC CHANGED")}}}var kp=32,Rp=128,Ip=256,sn={WALL:[1,0,0],TELEPORT:[.608,0,0],FLOOR_DIFF:[.749,.482,.294],CEIL_DIFF:[1,1,0],TWO_SIDED:[.514,.514,.514],UNSEEN:[.435,.435,.435],GRID:[.31,.31,.31],THING:[.467,1,.435],PLAYER:[1,1,1],CROSSHAIR:[.514,.514,.514]},Ke=128/7,Op=[[[-Ke+Ke/8,0],[Ke,0]],[[Ke,0],[Ke-Ke/2,Ke/4]],[[Ke,0],[Ke-Ke/2,-Ke/4]],[[-Ke+Ke/8,0],[-Ke-Ke/8,Ke/4]],[[-Ke+Ke/8,0],[-Ke-Ke/8,-Ke/4]],[[-Ke+3*Ke/8,0],[-Ke+Ke/8,Ke/4]],[[-Ke+3*Ke/8,0],[-Ke+Ke/8,-Ke/4]]],Di=16,Dp=[[[-.5,-.7],[1,0]],[[1,0],[-.5,.7]],[[-.5,.7],[-.5,-.7]]],Fp={E1M1:"E1M1: Hangar",E1M2:"E1M2: Nuclear Plant",E1M3:"E1M3: Toxin Refinery",E1M4:"E1M4: Command Control",E1M5:"E1M5: Phobos Lab",E1M6:"E1M6: Central Processing",E1M7:"E1M7: Computer Station",E1M8:"E1M8: Phobos Anomaly",E1M9:"E1M9: Military Base",E2M1:"E2M1: Deimos Anomaly",E2M2:"E2M2: Containment Area",E2M3:"E2M3: Refinery",E2M4:"E2M4: Deimos Lab",E2M5:"E2M5: Command Center",E2M6:"E2M6: Halls of the Damned",E2M7:"E2M7: Spawning Vats",E2M8:"E2M8: Tower of Babel",E2M9:"E2M9: Fortress of Mystery",E3M1:"E3M1: Hell Keep",E3M2:"E3M2: Slough of Despair",E3M3:"E3M3: Pandemonium",E3M4:"E3M4: House of Pain",E3M5:"E3M5: Unholy Cathedral",E3M6:"E3M6: Mt. Erebus",E3M7:"E3M7: Limbo",E3M8:"E3M8: Dis",E3M9:"E3M9: Warrens",E4M1:"E4M1: Hell Beneath",E4M2:"E4M2: Perfect Hatred",E4M3:"E4M3: Sever The Wicked",E4M4:"E4M4: Unruly Evil",E4M5:"E4M5: They Will Repent",E4M6:"E4M6: Against Thee Wickedly",E4M7:"E4M7: And Hell Followed",E4M8:"E4M8: Unto The Cruel",E4M9:"E4M9: Fear"};function $3(e){return Fp[e.toUpperCase()]??e}function Jl(){let e=[];for(let t=0;t<10;t++)e.push(`AMMNUM${t}`);return e}var Up=1-168/200*2,Fi=.0016,Y3=1.025,X3=1.05,q3=.04,Gp=16,Ql=10,Bp=1e-4;function Hp(e,t,n){let r=n>=1,a=e.seen||(e.flags&Ip)!==0;if(!r){if(e.flags&Rp)return null;if(!a)return t?sn.UNSEEN:null}let o=e.frontSector,i=e.backSector;return!i||!o?sn.WALL:e.special===39?sn.TELEPORT:e.flags&kp?sn.WALL:i.floorHeight!==o.floorHeight?sn.FLOOR_DIFF:i.ceilingHeight!==o.ceilingHeight?sn.CEIL_DIFF:r?sn.TWO_SIDED:null}var Zp=1,Q3=2,J3=4,e4=8;function Ui(e,t,n,r,a,o){let i=0;return e<n?i|=Zp:e>r&&(i|=Q3),t<a?i|=J3:t>o&&(i|=e4),i}function Wp(e,t,n,r,a,o,i,s){let l=Ui(e,t,a,o,i,s),c=Ui(n,r,a,o,i,s);for(let f=0;f<8;f++){if((l|c)===0)return[e,t,n,r];if((l&c)!==0)return null;let m=l!==0?l:c,h=0,d=0,p=n-e,x=r-t;m&e4?(h=x!==0?e+p*(s-t)/x:e,d=s):m&J3?(h=x!==0?e+p*(i-t)/x:e,d=i):m&Q3?(d=p!==0?t+x*(o-e)/p:t,h=o):(d=p!==0?t+x*(a-e)/p:t,h=a),m===l?(e=h,t=d,l=Ui(e,t,a,o,i,s)):(n=h,r=d,c=Ui(n,r,a,o,i,s))}return null}function t4(e=1<<18){let t=new Float32Array(e/4),n=0,r=!1,a=!0,o=!1,i=!1,s=0,l=Fi,c=Fi,f=0,m=0,h=0,d=0,p=!1,x=!1,S=-1024,u=1024,g=-1024,y=1024,v=1.6,E=!0,G=Array.from({length:Ql},()=>null),Z=0,C=!1,P=!1,M=!1,F=!1,L=!1,ne=!1,R="",B=z=>z?Up:-1,Q=z=>1-B(z),fe=z=>(B(z)+1)*.5;function ue(){return Q(E)/(2*Gp)}function de(){let z=ue();if(!x)return Math.min(Bp,z);let X=Math.max(1,u-S),H=Math.max(1,y-g),Y=1.9*v/X,w=.95*Q(E)/H;return Math.min(z,Math.max(1e-5,Math.min(Y,w)))}function he(z){let X=de(),H=ue();return Number.isFinite(z)?z<X?X:z>H?H:z:X}function Ne(){x&&(h<S?h=S:h>u&&(h=u),d<g?d=g:d>y&&(d=y))}function xe(){M=F=L=ne=!1}function be(){C=P=!1,xe()}function D(z,X){if(z===0&&X===0)return;i=!1;let H=q3*v/l,Y=q3/l;h+=z*H,d+=X*Y,Ne()}function V(){r=!1,be()}function Ae(){V(),G.fill(null),Z=0,i=!1,x=!1,p=!1,l=Fi,c=Fi,s=0,n=0}return{get active(){return r},get followMode(){return a},get grid(){return o},get bigState(){return i},get reveal(){return s},get zoom(){return l},get minZoom(){return de()},get maxZoom(){return ue()},get centerX(){return h},get centerY(){return d},get marks(){return G},get data(){return t},get vertexCount(){return n},toggle(){r?V():r=!0},stop:V,resetLevel:Ae,clearHeldKeys:be,cheatCycle(){return r?(s=(s+1)%3,!0):!1},consumeMessage(){let z=R;return R="",z},key(z,X=!0,H=!1){if(!X)return z==="Equal"||z==="NumpadAdd"?C=!1:z==="Minus"||z==="NumpadSubtract"?P=!1:z==="ArrowLeft"?M=!1:z==="ArrowRight"?F=!1:z==="ArrowUp"?L=!1:z==="ArrowDown"&&(ne=!1),!1;if(!r)return!1;if(z==="Equal"||z==="NumpadAdd")return!H&&!C&&(C=!0,i=!1,l=he(l*X3)),!0;if(z==="Minus"||z==="NumpadSubtract")return!H&&!P&&(P=!0,i=!1,l=he(l/X3)),!0;if(z==="KeyF")return H||(a=!a,a&&xe(),R=a?"Follow Mode ON":"Follow Mode OFF"),!0;if(z==="KeyG")return H||(o=!o,R=o?"Grid ON":"Grid OFF"),!0;if(z==="KeyM")return H||(G[Z]={x:h,y:d},R=`Marked Spot ${Z}`,Z=(Z+1)%Ql),!0;if(z==="KeyC")return H||(G.fill(null),Z=0,R="All Marks Cleared"),!0;if(z==="Digit0"||z==="Numpad0")return H||(i=!i,i?(c=l,f=h,m=d,l=de(),x&&(h=(S+u)*.5,d=(g+y)*.5)):(l=he(c),a||(h=f,d=m,Ne()))),!0;if(!a){if(z==="ArrowLeft")return!H&&!M&&(M=!0,D(-1,0)),!0;if(z==="ArrowRight")return!H&&!F&&(F=!0,D(1,0)),!0;if(z==="ArrowUp")return!H&&!L&&(L=!0,D(0,1)),!0;if(z==="ArrowDown")return!H&&!ne&&(ne=!0,D(0,-1)),!0}return!1},tick(){if(r&&(C&&!P?(i=!1,l=he(l*Y3)):P&&!C&&(i=!1,l=he(l/Y3)),!a)){let z=(F?1:0)-(M?1:0),X=(L?1:0)-(ne?1:0);(z!==0||X!==0)&&D(z,X)}},prepare(z,X,H,Y,w,U=!0,J=0,ce=0){if(v=Y>0?Y:1,E=U,!x&&z.length>0){let Ee=1/0,Ue=-1/0,Ze=1/0,Ge=-1/0;for(let ke of z){let ft=ke.v1x/65536,Yt=ke.v1y/65536,re=ke.v2x/65536,mt=ke.v2y/65536;ft<Ee&&(Ee=ft),ft>Ue&&(Ue=ft),re<Ee&&(Ee=re),re>Ue&&(Ue=re),Yt<Ze&&(Ze=Yt),Yt>Ge&&(Ge=Yt),mt<Ze&&(Ze=mt),mt>Ge&&(Ge=mt)}Number.isFinite(Ee)&&(S=Ee,u=Ue,g=Ze,y=Ge,x=!0)}l=i?de():he(l);let ve=X.x/65536,se=X.y/65536;i&&x?(h=(S+u)*.5,d=(g+y)*.5):a||!p?(h=ve,d=se,p=!0):Ne();let Oe=B(U),le=1,Pe=fe(U),A=l/v,$=l,oe=0,De=(Ee,Ue,Ze,Ge,ke)=>{if(oe+10>t.length)return;let ft=Wp(Ee,Ue,Ze,Ge,-1,1,Oe,le);ft&&(t[oe]=ft[0],t[oe+1]=ft[1],t[oe+2]=ke[0],t[oe+3]=ke[1],t[oe+4]=ke[2],t[oe+5]=ft[2],t[oe+6]=ft[3],t[oe+7]=ke[0],t[oe+8]=ke[1],t[oe+9]=ke[2],oe+=10)},ot=(Ee,Ue,Ze,Ge,ke)=>{De((Ee-h)*A,(Ue-d)*$+Pe,(Ze-h)*A,(Ge-d)*$+Pe,ke)};if(o){let Ee=h-1/A,Ue=h+1/A,Ze=d+(Oe-Pe)/$,Ge=d+(le-Pe)/$,ke=128;for(;(Ue-Ee)/ke>200||(Ge-Ze)/ke>200;)ke*=2;let ft=J+Math.ceil((Ee-J)/ke)*ke;for(let re=ft;re<=Ue;re+=ke)ot(re,Ze,re,Ge,sn.GRID);let Yt=ce+Math.ceil((Ze-ce)/ke)*ke;for(let re=Yt;re<=Ge;re+=ke)ot(Ee,re,Ue,re,sn.GRID)}for(let Ee of z){let Ue=Hp(Ee,w,s);Ue&&ot(Ee.v1x/65536,Ee.v1y/65536,Ee.v2x/65536,Ee.v2y/65536,Ue)}if(s>=2)for(let Ee of H){if(Ee.player||Ee.type===W.MT_TELEPORTMAN||Ee.state===Fe.S_NULL)continue;let Ue=(Ee.angle>>>0)/4294967296*Math.PI*2,Ze=Math.cos(Ue),Ge=Math.sin(Ue),ke=Ee.x/65536,ft=Ee.y/65536;for(let[[Yt,re],[mt,ct]]of Dp)ot(ke+(Yt*Ze-re*Ge)*Di,ft+(Yt*Ge+re*Ze)*Di,ke+(mt*Ze-ct*Ge)*Di,ft+(mt*Ge+ct*Ze)*Di,sn.THING)}if(!a){let Ue=.025/v;De(-Ue,Pe,Ue,Pe,sn.CROSSHAIR),De(0,Pe-.025,0,Pe+.025,sn.CROSSHAIR)}let yt=(X.angle>>>0)/4294967296*Math.PI*2,ht=Math.cos(yt),Mt=Math.sin(yt);for(let[[Ee,Ue],[Ze,Ge]]of Op)ot(ve+(Ee*ht-Ue*Mt),se+(Ee*Mt+Ue*ht),ve+(Ze*ht-Ge*Mt),se+(Ze*Mt+Ge*ht),sn.PLAYER);return n=oe/5,oe},hudQuads(z,X,H=!0){if(!r)return[];let Y=[],w=H?168:200,U=fe(H),J=l/v,ce=l;for(let Oe=0;Oe<Ql;Oe++){let le=G[Oe];if(!le)continue;let Pe=(le.x-h)*J,A=(le.y-d)*ce+U,$=(Pe+1)*160,oe=(1-A)*100;$>=2&&$<=316&&oe>=2&&oe<=w-6&&Y.push({name:`AMMNUM${Oe}`,x:Math.round($-2),y:Math.round(oe-2)})}let ve=z.get("STCFN065")?.height??7,se=(H?167:199)-ve;return Y.push(...$t(z,$3(X),0,se)),Y}}}var n4=160,r4=Math.PI*.6,a4=2400<<16;function o4(e){let t=e.x,n=e.y,r=(e.angle>>>0)/4294967296*Math.PI*2-r4/2;for(let a=0;a<n4;a++){let o=r+r4*(a/(n4-1)),i=t+Math.cos(o)*a4|0,s=n+Math.sin(o)*a4|0;En(t,n,i,s,Sn|Is,l=>{let c=l.line;if(!c)return!0;if(!c.backSector||!c.frontSector)return Ot(t,n,c)===1||c.frontSector&&c.frontSector.ceilingHeight<=c.frontSector.floorHeight?!0:(c.seen=!0,!1);c.seen=!0;let f=Math.min(c.frontSector.ceilingHeight,c.backSector.ceilingHeight),m=Math.max(c.frontSector.floorHeight,c.backSector.floorHeight);return f>m})}}var Vp=e=>`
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
`;function i4(e,t,n){let r=!!n,a=e.createShaderModule({label:"automap",code:Vp(r)}),o=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],i={format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"},s=e.createRenderPipeline({label:"automap-lines",layout:"auto",vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:20,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x3"}]}]},fragment:{module:a,entryPoint:"fs",targets:o},primitive:{topology:"line-list"},depthStencil:i}),l=r?e.createRenderPipeline({label:"automap-bg",layout:"auto",vertex:{module:a,entryPoint:"bgVs"},fragment:{module:a,entryPoint:"fs",targets:o},primitive:{topology:"triangle-list"},depthStencil:i}):null,c=1<<18,f=e.createBuffer({label:"automap-verts",size:c,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),m=t4(c);return{get active(){return m.active},get followMode(){return m.followMode},toggle:()=>m.toggle(),stop:()=>m.stop(),resetLevel:()=>m.resetLevel(),key:(h,d,p)=>m.key(h,d,p),clearHeldKeys:()=>m.clearHeldKeys(),tick:()=>m.tick(),cheatCycle:()=>m.cheatCycle(),consumeMessage:()=>m.consumeMessage(),prepare(h,d,p,x,S,u,g,y){let v=m.prepare(h,d,p,x,S,u,g,y);v>0&&e.queue.writeBuffer(f,0,m.data,0,v)},hudQuads(h,d,p){return m.hudQuads(h,d,p)},draw(h){l&&(h.setPipeline(l),h.draw(3)),m.vertexCount!==0&&(h.setPipeline(s),h.setVertexBuffer(0,f),h.draw(m.vertexCount))}}}var zp=new Set(["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ShiftLeft","ShiftRight"]);function s4(){let e=[0,0,0],t=0,n=0,r=new Set,a={active:!1,toggle(o,i){a.active=!a.active,r.clear(),a.active&&(e[0]=o[0],e[1]=o[1],e[2]=o[2],t=i,n=0)},key(o,i){return!a.active||!zp.has(o)?!1:(i?r.add(o):r.delete(o),!0)},clearKeys(){r.clear()},mouse(o,i){if(!a.active)return;t-=o*.002,n-=i*.002;let s=Math.PI/2-.01;n=Math.max(-s,Math.min(s,n))},update(o){if(!a.active)return;let s=(r.has("ShiftLeft")||r.has("ShiftRight")?900:400)*o,l=Math.cos(t),c=Math.sin(t),f=0,m=0,h=0;r.has("KeyW")&&(f+=1),r.has("KeyS")&&(f-=1),r.has("KeyD")&&(m+=1),r.has("KeyA")&&(m-=1),r.has("KeyE")&&(h+=1),r.has("KeyQ")&&(h-=1),e[0]+=(l*f+c*m)*s,e[2]+=(-c*f+l*m)*s,e[1]+=h*s},view(){let o=Math.cos(n),i=Math.sin(n),s=Math.cos(t)*o,l=i,c=-Math.sin(t)*o;return{eye:[e[0],e[1],e[2]],target:[e[0]+s,e[1]+l,e[2]+c]}}};return a}function l4(e,t){let n=e.lump(t);if(n.length<14)throw new Error(`${t}: too short to be a demo`);let r=n[0];if(r<104||r>109)throw new Error(`${t}: demo version ${r} unsupported (want 104-109)`);let a={name:t,version:r,skill:n[1],episode:n[2],map:n[3],deathmatch:n[4]!==0,respawnParm:n[5]!==0,fastParm:n[6]!==0,noMonsters:n[7]!==0,consolePlayer:n[8],playerInGame:[n[9]!==0,n[10]!==0,n[11]!==0,n[12]!==0],cmds:[]},o=13;for(;o<n.length&&n[o]!==128;){if(o+4>n.length)throw new Error(`${t}: truncated ticcmd at ${o}`);a.cmds.push({forwardMove:n[o]<<24>>24,sideMove:n[o+1]<<24>>24,angleTurn:n[o+2]<<8,buttons:n[o+3]}),o+=4}if(o>=n.length)throw new Error(`${t}: no DEMOMARKER \u2014 truncated`);return a}var _e="none",ln="custom",Gi="webgpu-doom:filter-config:v1";var c4=[{id:"world",label:"World Surfaces"},{id:"entities",label:"Entities"},{id:"overlay",label:"Overlay"}],Bt=[{id:"walls",index:0,bit:1,label:"Walls",group:"world"},{id:"floors",index:1,bit:2,label:"Floors & Ceilings",group:"world"},{id:"liquids",index:2,bit:4,label:"Liquids / Water",group:"world"},{id:"sky",index:3,bit:8,label:"Sky",group:"world"},{id:"monsters",index:4,bit:16,label:"Monsters",group:"entities"},{id:"items",index:5,bit:32,label:"Items & Pickups",group:"entities"},{id:"props",index:6,bit:64,label:"Props & Effects",group:"entities"},{id:"weapons",index:7,bit:128,label:"Weapons",group:"overlay"},{id:"hud",index:8,bit:256,label:"HUD",group:"overlay"}],jp=(1<<Bt.length)-1,Kp=384,Yp=new Map(Bt.map(e=>[e.id,e]));function u4(e){return Yp.has(e)}function br(){return{screen:_e,objects:{walls:_e,floors:_e,liquids:_e,sky:_e,monsters:_e,items:_e,props:_e,weapons:_e,hud:_e}}}function bo(e){return{screen:e.screen,objects:{...e.objects}}}function vo(e){return e.name!==_e&&e.scope==="screen"}function f4(e){return e.name!==_e&&e.scope!=="screen"}function m4(e){return e.filter(t=>!t.hidden&&(t.name===_e||vo(t)))}function d4(e){return e.filter(t=>!t.hidden&&(t.name===_e||f4(t)))}function Hr(e){let t=new Map;for(let n of e)t.set(n.name,n);return t}function e0(e,t){if(e===_e)return!0;let n=t.get(e);return!!n&&vo(n)}function Bi(e,t){if(e===_e)return!0;let n=t.get(e);return!!n&&f4(n)}function t0(e,t){let n=br();if(!e||typeof e!="object")return n;let r=Hr(t);typeof e.screen=="string"&&e0(e.screen,r)&&(n.screen=e.screen);let a=e.objects;if(a&&typeof a=="object")for(let o of Bt){if(!Object.prototype.hasOwnProperty.call(a,o.id))continue;let i=a[o.id];typeof i=="string"&&Bi(i,r)&&(n.objects[o.id]=i)}return n}function p4(e,t,n){let r=bo(e),a=Hr(n);return e0(t,a)&&(r.screen=t),r}function h4(e,t,n,r){let a=bo(e),o=Hr(r);return u4(t)&&Bi(n,o)&&(a.objects[t]=n),a}function n0(e,t,n){let r=bo(e),a=Hr(n);if(!Bi(t,a))return r;let o=a.get(t),i=t===_e?!0:o?.defaultOnOverlay!==!1;for(let s of Bt)r.objects[s.id]=!i&&s.group==="overlay"?_e:t;return r}function r0(e,t){let n=br(),a=Hr(t).get(e);return!a||a.name===_e?n:vo(a)?{...n,screen:a.name}:n0(n,a.name,t)}function a0(e,t){let n=e.objects[Bt[0].id];if(Bt.every(o=>e.objects[o.id]===n))return n;let r=Hr(t),a=e.objects.walls;if(a!==_e){let o=r.get(a);if(o&&o.defaultOnOverlay===!1&&Bt.every(s=>s.group==="overlay"?e.objects[s.id]===_e:e.objects[s.id]===a))return a}return ln}function o0(e){let t=0;for(let n of Bt)e.objects[n.id]!==_e&&t++;return t}function Xp(e){return o0(e)+(e.screen!==_e?1:0)}function i0(e){return Xp(e)>0}function wa(e,t){if(t&&t!==_e&&(e.screen===t||Bt.some(n=>e.objects[n.id]===t)))return t;for(let n of Bt)if(e.objects[n.id]!==_e)return e.objects[n.id];return e.screen!==_e?e.screen:_e}function S4(e){let t=new URLSearchParams(e);return t.has("pp")||t.has("screen")||t.has("obj")}function g4(e,t){let n=new URLSearchParams(e),r=Hr(t),a=br(),o=n.get("pp");o&&r.has(o)&&(a=r0(o,t));let i=n.get("screen");i!==null&&e0(i,r)&&(a.screen=i);let s=n.get("obj");if(s)for(let l of s.split(",")){let c=l.indexOf(":");if(c<=0)continue;let f=l.slice(0,c).trim(),m=l.slice(c+1).trim();u4(f)&&Bi(m,r)&&(a.objects[f]=m)}return a}function x4(e,t,n){e.delete("pp"),e.delete("screen"),e.delete("obj");let r=a0(t,n),a=t.screen!==_e;if(!a&&r===_e)return e;if(a&&r===_e)return e.set("pp",t.screen),e;if(!a&&r!==ln)return e.set("pp",r),e;a&&e.set("screen",t.screen);let o=[];for(let i of Bt){let s=t.objects[i.id];s!==_e&&o.push(`${i.id}:${s}`)}return o.length&&e.set("obj",o.join(",")),e}function b4(e){return JSON.stringify({v:1,screen:e.screen,objects:e.objects})}function v4(e,t){if(!e||typeof e!="string")return null;try{let n=JSON.parse(e);return!n||typeof n!="object"||Array.isArray(n)?null:t0(n,t)}catch{return null}}function Hi(e,t=null){if(t?.kind==="all")return[{effect:ln,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}];let n=new Map,r=0;for(let c of Bt){let f=e.objects[c.id];t?.kind==="surface"&&f===t.replaceEffect&&(f=ln),f===_e?r|=c.bit:n.set(f,(n.get(f)??0)|c.bit)}let a=t?.kind==="screen"?ln:e.screen,o=a!==_e,i=[...n.entries()];if(i.length===0)return[{effect:o?a:_e,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}];let s=o?"scratch":"output",l=[];if(i.length===1&&i[0][1]===jp){let[c]=i[0];l.push({effect:c,source:"scene",target:s,loadOp:"clear",categoryMask:4294967295,flags:1})}else{let c=!1;r!==0&&(l.push({effect:_e,source:"scene",target:s,loadOp:"clear",categoryMask:4294967295,flags:0}),c=!0);for(let[f,m]of i){let h=(m&Kp)!==0?1:0;l.push({effect:f,source:"scene",target:s,loadOp:c?"load":"clear",categoryMask:m,flags:h}),c=!0}}return o&&l.push({effect:a,source:"scratch",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}),l}var l0=!1,Zi="webgpu-doom:water-pbr:v1",s0="waterPbr",Ma="__water_pbr__";function qp(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="1"||t==="true"||t==="on"?!0:t==="0"||t==="false"||t==="off"?!1:null}function c0(e){let t=new URLSearchParams(e);return qp(t.get(s0))}function y4(e,t){return t?e.set(s0,"1"):e.delete(s0),e}function P4(e){return JSON.stringify({v:1,enabled:!!e})}function $p(e){if(!e||typeof e!="string")return null;try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return null;let n=t.enabled;return typeof n=="boolean"?n:null}catch{return null}}function A4(e,t){let n=c0(e);if(n!==null)return n;let r=$p(t);return r!==null?r:l0}function T4(e,t,n){return t?!0:e&&!t?!1:n}function u0(e,t,n){let r=n?1:0;if(!n||t?.kind==="all"||e.objects.liquids!==_e)return Hi(e,t).map(i=>({...i,waterPbrUniform:r}));if(Object.values(e.objects).every(i=>i===_e)){let i=Hi(e,t);return i.length===1&&i[0].effect===_e?[{effect:Ma,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0,waterPbrUniform:1}]:[{effect:Ma,source:"scene",target:"scratch",loadOp:"clear",categoryMask:4294967295,flags:0,waterPbrUniform:1},{...i[0],source:"scratch",target:"output",waterPbrUniform:1}]}let o={...e,objects:{...e.objects,liquids:Ma}};return Hi(o,t).map(i=>({...i,waterPbrUniform:1}))}var f0=`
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

  // --- surface normal, differentiated from the skin height field ------------
  // Floors are axis-aligned (Y up), so the normal can be built directly in
  // world space \u2014 no tangent frame needed. The gradient is divided by e, so the
  // slope is per-world-unit and RELIEF stays meaningful even though e grows with
  // distance to keep the differentiation at the same scale as the filtering.
  let e = max(2.0, fp * 1.6);                   // map units between gradient taps
  let h  = skin(P.xz, t, fp);
  let gx = (h - skin(P.xz + vec2f(e, 0.0), t, fp)) / e;
  let gz = (h - skin(P.xz + vec2f(0.0, e), t, fp)) / e;
  let RELIEF = 11.0;                            // gentle: thick liquid, not choppy water
  let N = normalize(vec3f(gx * RELIEF, 1.0, gz * RELIEF));

  // --- layers under the surface --------------------------------------------
  // Offset along the refracted ray (water-ish IOR) so the deeper a layer sits,
  // the more it slides as you move \u2014 real parallax, not a scrolling overlay.
  let eL = max(6.0, fp * 3.0);
  let s  = swell(P.xz, t, fp);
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
  let fwd  = pow(clamp(dot(viewDir, -SUN) * 0.5 + 0.5, 0.0, 1.0), 4.0);
  var col = BODY + trans * (wrap * 0.60 + fwd * 0.80) * SCATTER;

  // Particulate caught in the upper layer, lit through the liquid above it.
  col += vec3f(0.06, 0.15, 0.035) * murk * trans.g;

  // --- surface: specular + Fresnel reflection of the same cubemap -----------
  // A real slick is glossy even head-on, so there is a floor under the Fresnel
  // term \u2014 without it the pool only shines at grazing angles and reads matte.
  let H = normalize(SUN - viewDir);
  let spec = pow(max(dot(N, H), 0.0), 45.0);
  let fres = pow(1.0 - max(dot(N, -viewDir), 0.0), 5.0);
  col = mix(col, env(reflect(viewDir, N)), clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3f(0.75, 0.95, 0.70) * spec * 1.0;
  return col;
}
`,m0=`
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
  float h  = skin(P.xz, t, fp);
  float gx = (h - skin(P.xz + vec2(e, 0.0), t, fp)) / e;
  float gz = (h - skin(P.xz + vec2(0.0, e), t, fp)) / e;
  vec3 N = normalize(vec3(gx * RELIEF, 1.0, gz * RELIEF));

  float eL = max(6.0, fp * 3.0);
  float s  = swell(P.xz, t, fp);
  float sgx = (s - swell(P.xz + vec2(eL, 0.0), t, fp)) / eL;
  float sgz = (s - swell(P.xz + vec2(0.0, eL), t, fp)) / eL;
  vec3 Nlo = normalize(vec3(sgx * RELIEF, 1.0, sgz * RELIEF));

  vec3 R = refract(viewDir, Nlo, 1.0 / 1.33);
  float murk = nz(P.xz + R.xz * 12.0, 120.0, vec2( 1.1, -0.9), t, fp, 0.5);
  float body = nz(P.xz + R.xz * 30.0, 300.0, vec2(-0.5,  0.4), t, fp, 1.0);

  float thick = 0.30 + 1.70 * (body * 0.62 + murk * 0.38);
  vec3 trans = exp(-ABSORB * thick * 1.5);

  float wrap = clamp(dot(N, SUN) * 0.5 + 0.5, 0.0, 1.0);
  float fwd  = pow(clamp(dot(viewDir, -SUN) * 0.5 + 0.5, 0.0, 1.0), 4.0);
  vec3 col = BODY + trans * (wrap * 0.60 + fwd * 0.80) * SCATTER;

  col += vec3(0.06, 0.15, 0.035) * murk * trans.g;

  vec3 H = normalize(SUN - viewDir);
  float spec = pow(max(dot(N, H), 0.0), 45.0);
  float fres = pow(1.0 - max(dot(N, -viewDir), 0.0), 5.0);
  col = mix(col, env(reflect(viewDir, N)), clamp(0.06 + fres * 0.85, 0.0, 0.62));
  col += vec3(0.75, 0.95, 0.70) * spec * 1.0;
  return col;
}
`,w4={name:Ma,wgsl:`${f0}
fn mainImage(fragCoord: vec2f) -> vec4f {
  let uv = fragCoord / U.iResolution.xy;
  let src = iColor0(uv);
  let d = iDepth0(uv);
  if (d < 1.0) { return src; }
  if (iWaterPbrEnabled() && iSurfaceIsLiquid(uv)) {
    let P = iWorldPos(uv);
    let viewDir = normalize(P - U.iCamPos);
    let fp = d * (2.0 * U.iTanHalfFovY / U.iResolution.y);
    return vec4f(slime(P, viewDir, fp), 1.0);
  }
  return src;
}`,glsl:`${m0}
void mainImage(out vec4 fragColor, in vec2 fc) {
  vec2 uv = fc / iResolution.xy;
  vec4 src = iColor0(uv);
  float d = iDepth0(uv);
  if (d < 1.0) { fragColor = src; return; }
  if (iWaterPbrEnabled() && iSurfaceIsLiquid(uv)) {
    vec3 P = iWorldPos(uv);
    vec3 viewDir = normalize(P - iCamPos);
    float fp = d * (2.0 * iTanHalfFovY / iResolution.y);
    fragColor = vec4(slime(P, viewDir, fp), 1.0);
    return;
  }
  fragColor = src;
}`};var Ea="retro",d0="retro-upscale",Qp="retro-pbr",Jp="retro-upscaled-pbr",M4={id:Ea,label:"Retro",description:"Original indexed 1993 DOOM WAD textures and classic palette shading",order:0,textures:{mode:"wad",scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},e8={id:d0,label:"Retro Upscale",description:"4x AI-upscaled WebP textures across all 901 WAD assets with classic shading",order:10,textures:{mode:"upscaled",manifestUrl:No,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},t8={id:Qp,label:"Retro PBR",description:"Original DOOM textures with 1x normal/ORM/emissive maps and realtime Cook-Torrance PBR",order:20,textures:{mode:"wad",scale:1},materials:{mode:"pbr",manifestUrl:Da,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},n8={id:Jp,label:"Retro Upscaled PBR",description:"4x AI-upscaled textures with high-res normal/ORM/emissive maps and realtime PBR lighting",order:30,textures:{mode:"upscaled",manifestUrl:No,scale:4},materials:{mode:"pbr",manifestUrl:j0,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},r8=[M4,e8,t8,n8],a8=/^[a-z0-9][a-z0-9_-]*$/,p0=class{entries=new Map;listeners=new Set;nextSeq=0;constructor(t=[]){for(let n of t)this.register(n)}register(t){if(!t||typeof t.id!="string"||!a8.test(t.id))throw new Error(`Invalid render pack id: ${JSON.stringify(t?.id)}`);if(typeof t.label!="string"||!t.label.trim())throw new Error(`Render pack "${t.id}" must provide a non-empty label`);let n=this.entries.get(t.id);this.entries.set(t.id,{pack:t,seq:n?n.seq:this.nextSeq++}),this.emit()}unregister(t){let n=this.entries.delete(t);return n&&this.emit(),n}get(t){return this.entries.get(t)?.pack}has(t){return this.entries.has(t)}find(t){let n=t.trim().toLowerCase();if(!n)return;let r=this.entries.get(n);if(r)return r.pack;for(let{pack:a}of this.entries.values())if(a.label.trim().toLowerCase()===n)return a}list(t){let n=t?.includeHidden??!1;return[...this.entries.values()].filter(({pack:r})=>n||!r.hidden).sort((r,a)=>(r.pack.order??100)-(a.pack.order??100)||r.seq-a.seq).map(({pack:r})=>r)}resolveInitialPackId(t,n=Ea){let r=new URLSearchParams(t),a=r.get("pack");if(a!==null){let i=this.find(a);if(i)return i.id}let o=r.get("hd")??r.get("upscaled");if(o!==null&&this.has(d0)){let i=o.trim().toLowerCase();if(i===""||i==="1"||i==="true"||i==="on")return d0}return this.has(n)?n:this.list({includeHidden:!0})[0]?.id??n}onChange(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(){let t=this.list({includeHidden:!0});for(let n of this.listeners)n(t)}};function o8(){return new p0(r8)}var Wi=o8();function E4(e,t=Wi){let n=t.get(Ea)??t.list({includeHidden:!0})[0]??M4,r=null,a="ready",o=null,i=0,s=new Set,l=()=>({activeId:n.id,activePack:n,pendingId:r,status:a,error:o}),c=()=>{let p=l();for(let x of s)x(p)},f=p=>p.materials?.liquidPbr??p.materials?.mode==="pbr";async function m(p,x){e.upscaled&&await e.upscaled.setEnabled(p.textures?.mode==="upscaled"),e.pbr&&await e.pbr.setConfig({enabled:p.materials?.mode==="pbr",manifestUrl:p.materials?.manifestUrl}),e.postProcess?.setWaterPbrEnabled(x)}async function h(p,x){let S=t.find(p);if(!S)return!1;let u=++i,g=n,y=e.postProcess?.isWaterPbrEnabled()??!1,v=S.textures?.mode==="upscaled",E=S.materials?.mode==="pbr";if(v&&!e.upscaled)return r=null,a="error",o=`Render pack "${S.label}" is unavailable on this backend`,c(),!1;if(E&&!e.pbr)return r=null,a="error",o="Realtime PBR is unavailable on this backend",c(),!1;if(S.id===g.id&&a==="ready"&&!r)return e.postProcess&&x?.waterPbrOverride!==void 0&&e.postProcess.setWaterPbrEnabled(x.waterPbrOverride),!0;if(r=S.id,a="loading",o=null,c(),g.id!==S.id&&g.deactivate){try{await g.deactivate({renderer:e,pack:g,previousPack:g})}catch(M){console.warn(`[render-pack] deactivate("${g.id}") failed:`,M)}if(u!==i)return!1}let G=e.upscaled?e.upscaled.setEnabled(v):Promise.resolve(!v),Z=e.pbr?e.pbr.setConfig({enabled:E,manifestUrl:S.materials?.manifestUrl}):Promise.resolve(!E),[C,P]=await Promise.all([G,Z]);if(u!==i)return!1;if(v&&!C||E&&!P)return await m(g,y),u!==i||(r=null,a="error",o=v&&!C?`Failed to load texture assets for "${S.label}"`:`Failed to load PBR maps for "${S.label}"`,c()),!1;if(S.activate){let M=!1;try{M=!!await S.activate({renderer:e,pack:S,previousPack:g})}catch(F){console.warn(`[render-pack] activate("${S.id}") failed:`,F),M=!1}if(u!==i){if(M&&S.deactivate)try{await S.deactivate({renderer:e,pack:S,previousPack:g})}catch{}return!1}if(!M)return await m(g,y),u!==i||(r=null,a="error",o=`Failed to activate render pack "${S.label}"`,c()),!1}if(e.postProcess){let M=x?.waterPbrOverride!==void 0?x.waterPbrOverride:T4(f(g),f(S),e.postProcess.isWaterPbrEnabled());e.postProcess.setWaterPbrEnabled(M)}return n=S,r=null,a="ready",o=null,c(),!0}async function d(){let p=t.list();if(p.length===0)return!1;let x=p.findIndex(u=>u.id===n.id),S=p[(x+1)%p.length];return h(S.id)}return{registry:t,get activeId(){return n.id},get activePack(){return n},get pendingId(){return r},get status(){return a},get error(){return o},list:p=>t.list(p),select:h,cycle:d,onChange(p){return s.add(p),()=>{s.delete(p)}}}}var i8="The server is rate limiting this visitor (HTTP 429); please try again in a minute.";function L4(e,t,n,r){let a=r?.document??document,o=r?.assetGate??Gn,i=a.querySelector("#render-pack"),s=a.querySelector("#render-pack-status"),l=i?.closest(".c-pack")??null,c=null;if(!i){i=a.createElement("select"),i.id="render-pack",i.setAttribute("aria-label","Render Pack"),s=a.createElement("span"),s.id="render-pack-status",s.setAttribute("aria-live","polite");let p=a.querySelector("#toolbar");if(p){let x=a.createElement("span");x.className="c-pack",x.appendChild(a.createTextNode("render pack: ")),x.appendChild(i),x.appendChild(s),p.insertBefore(x,p.querySelector("#controls-btn")),l=x}else{let x=a.createElement("div");x.id="render-pack-ui",x.style.cssText="position:fixed;top:8px;right:8px;z-index:20;display:inline-flex;align-items:center;gap:6px;font:12px/1.3 monospace;color:#d8dce0;background:rgba(14,14,18,0.88);border:1px solid #444;border-radius:5px;padding:4px 8px;user-select:none;letter-spacing:0.01em;transition:background 120ms,border-color 120ms;";let S=a.querySelector("#controls-btn.ctrl-floating");S&&(x.style.top=`${Math.round(S.getBoundingClientRect().bottom)+6}px`);let u=a.createElement("label");u.htmlFor="render-pack",u.textContent="Render Pack:",u.style.cssText="color:#aeb5bd;white-space:nowrap;",i.style.cssText="font:inherit;color:#fff;background:#24262b;border:1px solid #555;border-radius:3px;padding:2px 6px;cursor:pointer;outline:none;",s.style.cssText="font-size:11px;color:#9ecbff;white-space:nowrap;display:none;",x.appendChild(u),x.appendChild(i),x.appendChild(s),a.body.appendChild(x),l=x,c=x}}let f=p=>{let x=p.filter(u=>!u.hidden);i.replaceChildren();for(let u of x){let g=a.createElement("option");g.value=u.id,g.textContent=u.label,g.title=u.description,i.appendChild(g)}let S=t.pendingId??t.activeId;x.some(u=>u.id===S)&&(i.value=S)},m=p=>{let x=p.pendingId??p.activeId;Array.from(i.options).some(g=>g.value===x)&&(i.value=x),i.dataset.state=p.status,i.dataset.pack=p.activeId;let u=p.status==="error"&&o.rateLimited;i.title=u&&p.error?`${p.error} \u2014 ${i8}`:p.error??p.activePack.description,s&&(p.status==="loading"?(s.textContent="Loading...",s.style.color="#9ecbff",s.style.display=""):p.status==="error"?(s.textContent=u?"Rate limited":"Unavailable",s.style.color="#ff8b8b",s.style.display=""):(s.textContent="",s.style.display="none")),c&&(p.status==="loading"?(c.style.background="rgba(25,35,62,0.92)",c.style.borderColor="#58a6ff"):p.status==="error"?(c.style.background="rgba(85,24,24,0.92)",c.style.borderColor="#f85149"):p.activeId!==Ea?(c.style.background="rgba(18,62,36,0.92)",c.style.borderColor="#3fb950"):(c.style.background="rgba(14,14,18,0.88)",c.style.borderColor="#444"))};f(t.registry.list({includeHidden:!0})),t.registry.onChange(f),t.onChange(m),m({activeId:t.activeId,activePack:t.activePack,pendingId:t.pendingId,status:t.status,error:t.error});let h=l??i;h.addEventListener("mousedown",p=>p.stopPropagation()),h.addEventListener("pointerdown",p=>p.stopPropagation()),h.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{p.stopPropagation(),p.key==="Escape"&&(i.blur(),e.focus())}),i.addEventListener("change",()=>{let p=i.value;i.blur(),e.focus(),o.reset(),t.select(p).then(x=>{if(x){n?.(`RENDER PACK: ${t.activePack.label.toUpperCase()}`);let S=new URLSearchParams(location.search);S.delete("hd"),S.delete("upscaled"),t.activeId===Ea?S.delete("pack"):S.set("pack",t.activeId);let u=S.toString();history.replaceState(null,"",u?`?${u}`:location.pathname)}else n?.(o.rateLimited?"RENDER PACK RATE LIMITED - RETRY SHORTLY":"RENDER PACK UNAVAILABLE")})});let d=t.registry.resolveInitialPackId(location.search);if(d!==t.activeId){let p=c0(location.search);t.select(d,p===!1?{waterPbrOverride:!1}:void 0)}return i}var Vi=new Stats;Vi.showPanel(1);document.body.appendChild(Vi.dom);var l8="E1M1",C4=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],h0=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};async function N4(e,t,n){let r=s4(),a=E4(n,Wi),o=new Float32Array(Rt*4),i=new Float32Array(Rt*4),s=D0(t),l=Ua(t),c=T1(),f=L1(),m=Sc(),h=t.checkNumForName("HELP2")>=0,d=t.checkNumForName("MAP01")>=0,p=t.checkNumForName("E2M1")<0&&!d,x=$1(t),S=b=>t.checkNumForName(b)>=0,u=1024,g=new Float32Array(u*6),y=!!n.postProcess;function v(b,ee){let Se=ps(t,b.map,s,y);return bi(new Set(s.keys()),b.map.sideDefs),ee&&gf(ee),n.setLevel(Se,b.sim.sectors.length),{level:b,geo:Se}}function E(b,ee,Se,St={}){let _=v3(t,b,ee,Se,St);return v(_)}let G=2,Z=0,C=!1,P=!0,M=!1,F=new ai,L=E(l8,G);m.reset(L.level.player);function ne(b){Z++,L=b,mt=null,w=!1,U=!1,m.reset(b.level.player),n.automap.resetLevel(),Ba(b.level.map.name),b.level.player.mo&&yr(b.level.player.mo),b.level.player.autoAim=P,b.level.player.pitch=0,F.clearAccumulators(),Xr(q1(b.level.map.name),!0)}let R="title",B=new Ci(performance.now()),Q="",fe=new URLSearchParams(location.search),ue=fe.has("magenta"),de=fe.has("playerpos"),he=!1,Ne=-1,xe="TITLEPIC",be=0,D=null,V=0;function Ae(b,ee){n.automap.stop(),xe=b,be=ee,R="title",Ba(),b==="TITLEPIC"&&Xr(K1(S),!1)}function z(b){D=l4(t,`DEMO${b}`),V=0,ne(E(`E${D.episode}M${D.map}`,D.skill,void 0,{fastMonsters:D.fastParm,respawnMonsters:D.respawnParm,noMonsters:D.noMonsters})),L.level.player.autoAim=!0,L.level.player.pitch=0,R="attract"}function X(){Ne=(Ne+1)%6;let b=U1(Ne,h);b.kind==="page"?Ae(b.name,b.tics):z(b.num)}let H="",Y=!1,w=!1,U=!1,J=b=>(parseInt(b.slice(3),10)||1)-1;function ce(b){n.automap.stop();let ee=L.level.player,Se=L.level.map.name;/^E\dM9$/i.test(Se)&&(C=!0),H=y1(Se,b),c.start({last:J(Se),next:J(H),kills:Ho(ee.killCount,L.level.totalKills),items:Ho(ee.itemCount,L.level.totalItems),secret:Ho(ee.secretCount,L.level.totalSecret),time:Math.floor(Gt()/35),par:_1(Se),episodeEnd:/M8$/i.test(Se)&&!b,didsecret:C}),B.setUserPaused(!1,performance.now()),R="intermission",Je(),Ba(),Xr(Y1(S),!0)}function ve(){B.setUserPaused(!1,performance.now()),ct(),ne(E(L.level.map.name,G)),R="play",B.clock.freeze(performance.now())}let se=!1,Oe="",le=["webgpu-doom console. try: god, noclip, warp E1M3, give, kill"];function Pe(b){let ee=b.trim().toLowerCase();if(!ee)return;le.push(`> ${ee}`);let[Se,St]=ee.split(/\s+/),_=L.level.player;switch(Se){case"god":_.cheatGod=!_.cheatGod,_.cheatGod&&(_.health=Math.max(_.health,100),_.mo&&(_.mo.health=_.health)),le.push(`god mode ${_.cheatGod?"ON":"off"}`);break;case"noclip":_.cheatNoClip=!_.cheatNoClip,_.mo&&(_.mo.flags=_.cheatNoClip?_.mo.flags|I.MF_NOCLIP:_.mo.flags&~I.MF_NOCLIP),le.push(`noclip ${_.cheatNoClip?"ON":"off"}`);break;case"warp":case"map":{let k=(St??"").toUpperCase();/^E\dM\d$/.test(k)&&t.checkNumForName(k)>=0?(B.setUserPaused(!1,performance.now()),ne(E(k,G,_)),R="play",B.clock.freeze(performance.now()),le.push(`warped to ${k}`)):le.push(`no such map: ${St}`);break}case"give":for(let k=0;k<te.wp_nochange;k++)mo(t,k)&&(_.weaponOwned[k]=!0);_.ammo=_.maxAmmo.map(k=>k);for(let k=0;k<6;k++)_.cards[k]=!0;_.armorPoints=200,_.armorType=2,le.push("gave all weapons, ammo, keys, armour");break;case"kill":{let k=0;for(let j of L.level.sim.sectors)for(let ae=j.thingList;ae;ae=ae.snext)ae.flags&I.MF_COUNTKILL&&ae.health>0&&(ae.health=0,Fl(null,ae),k++);le.push(`killed ${k} monsters`);break}case"skill":{let k=parseInt(St??"2",10);G=Number.isNaN(k)?2:Math.max(0,Math.min(4,k)),le.push(`skill = ${G} (applies on next level load)`);break}case"freecam":{let k=_.mo;k&&(r.toggle([k.x/65536,_.viewZ/65536,qt(k.y/65536)],k.angle/4294967296*Math.PI*2),r.active&&document.pointerLockElement!==e&&e.requestPointerLock()),le.push(`free camera ${r.active?"ON \u2014 WASD move, mouse look, Q/E down/up, Shift fast":"off"}`),se=!1;break}case"pack":case"renderpack":{let k=ee.slice(Se.length).trim();if(!k){let ae=a.list().map(Te=>Te.id).join(", ");le.push(`render pack: ${a.activeId} [${ae}]`);break}if(k==="next"||k==="cycle"){a.cycle().then(ae=>{for(le.push(ae?`render pack: ${a.activePack.label}`:a.error??"render pack failed");le.length>6;)le.shift()}),le.push("switching render pack...");break}let j=a.registry.find(k);if(!j){let ae=a.list().map(Te=>Te.id).join(", ");le.push(`unknown pack: ${k} [${ae}]`);break}a.select(j.id).then(ae=>{for(le.push(ae?`render pack: ${a.activePack.label}`:a.error??"render pack failed");le.length>6;)le.shift()}),le.push(`loading render pack ${j.label}...`);break}default:le.push(`unknown: ${Se}`)}for(;le.length>6;)le.shift()}let A="",$="",oe=0,De=4e3;function ot(b,ee=!1){!ee&&!Ee||(A=b,$=b,oe=De)}let yt=null,ht=P3(),Mt=0,Ee=!0,Ue=7,Ze=!0,Ge=new Ri,ke=null;function ft(b,ee){if(R!=="play"||L.level.player.state!==ya||L.level.player.health<=0)return!1;let Se=A3(L.level,G,ee);return M3(ht,b,Se)?(L.level.player.message="GAME SAVED.",!0):!1}function Yt(b){let ee=E3(ht,b,t);if(!ee)return!1;try{let Se=T3(t,ee);return G=Se.skill,D=null,he=!1,U=!1,w=!1,B.setUserPaused(!1,performance.now()),ct(),n.automap.active&&n.automap.toggle(),ne(v(Se.level,Se.buttons)),R="play",B.clock.freeze(performance.now()),A="",oe=0,Mt++,!0}catch{return!1}}let re=new Ei({newGame:(b,ee=1)=>{G=b,C=!1,D=null,B.setUserPaused(!1,performance.now()),ct(),ne(E(`E${ee}M1`,G)),R="play",B.clock.freeze(performance.now()),re.close()},onActiveChange:b=>{let{shouldExitPointerLock:ee,shouldClearInput:Se}=B.onMenuActiveChange(b,performance.now());Se&&ct(),ee&&Je(),b||Ge.clearMouse()},endGame:()=>{C=!1,B.setUserPaused(!1,performance.now()),ct(),D=null,Je(),Ne=-1,X()},quitGame:()=>{C=!1,B.setUserPaused(!1,performance.now()),ct(),D=null,Je(),x1(),Ne=-1,X(),t.checkNumForName("ENDOOM")>=0&&(yt?.(),yt=H1(t.lump("ENDOOM"),()=>{yt=null,Ne=-1,X()}))},isInGame:()=>R==="play"||R==="intermission"||R==="finale",hasEpisode:b=>t.checkNumForName(`E${b}M1`)>=0,hasLump:b=>t.checkNumForName(b)>=0,setSfxVolume:b=>x.setSfxVolume(b),setMusicVolume:b=>x.setMusicVolume(b),setScreenSize:b=>{Ue=b,Ze=b<8},setStatusBar:b=>{Ze=b},setMessages:b=>{Ee=b},setGamma:b=>n.setGamma(b),setMouseSens:b=>{F.setSensitivity(b),ke?.sync()},showMessage:(b,ee)=>ot(b,ee),onOptionsChange:b=>R1(b),canSave:()=>R==="play"&&L.level.player.state===ya&&L.level.player.health>0,getSaveSlots:()=>w3(ht).map(b=>b?.description??null),saveGame:(b,ee)=>ft(b,ee),loadGame:b=>Yt(b),onOpen:()=>{ct(),Je()}},k1());ke=R3(e,{getState:()=>({alwaysRun:Ge.alwaysRun,mouseSens:F.sensitivity,mouseMove:F.mouseMove,verticalLook:F.verticalLook,invertMouseY:F.invertY,autoAim:P,crosshair:M}),setAlwaysRun:b=>{Ge.setAlwaysRun(b),ke?.sync()},setMouseSens:b=>{F.setSensitivity(b),re.syncMouseSens(F.sensitivity),ke?.sync()},setMouseMove:b=>{F.setMouseMove(b),F.verticalLook||(L.level.player.pitch=0),ke?.sync()},setVerticalLook:b=>{F.setVerticalLook(b),F.verticalLook||(L.level.player.pitch=0),ke?.sync()},setInvertMouseY:b=>{F.setInvertY(b),ke?.sync()},setAutoAim:b=>{P=b,R!=="attract"&&(L.level.player.autoAim=b),ke?.sync()},setCrosshair:b=>{M=b,ke?.sync()},resetDefaults:()=>{Ge.setAlwaysRun(!1),F.setSensitivity(jn),F.setInvertY(!1),F.setMouseMove(!0),P=!0,M=!1,L.level.player.pitch=0,R!=="attract"&&(L.level.player.autoAim=!0),re.syncMouseSens(F.sensitivity),ke?.sync()}});let mt=null;function ct(){Ge.clearHeld(),F.clearAccumulators(),mt=null,r.clearKeys(),n.automap.clearHeldKeys()}function Je(){document.pointerLockElement===e&&(B.markProgrammaticUnlock(),document.exitPointerLock())}let dt={warp:(b,ee)=>{let Se=`E${b}M${ee}`;return t.checkNumForName(Se)<0?!1:(n.automap.active&&n.automap.toggle(),B.setUserPaused(!1,performance.now()),ne(E(Se,G)),R="play",B.clock.freeze(performance.now()),Q!==""&&!he&&n.requestWipe(),Q=`${R}:${L.level.map.name}:${xe}`,L.level.player.message="Changing Level...",!0)},music:b=>t.checkNumForName(b)<0?!1:(Xr(b,!0),!0),revealMap:()=>n.automap.cheatCycle(),skill:()=>G,weaponAvailable:b=>mo(t,b)};addEventListener("keydown",b=>{if(xo(b.target))return;if(b.metaKey||$l(b.code)){ct();return}if(b.ctrlKey&&b.code!=="ControlLeft"&&b.code!=="ControlRight"||G1(b))return;if(x.unlock(),b.repeat&&(b.code==="Escape"||b.code==="Pause"||b.code==="Backquote")){b.preventDefault();return}if(b.code==="Backquote"&&!re.isTyping()&&!re.hasMessage()){se=!se,Oe="",se&&(ct(),Je()),b.preventDefault();return}if(se){if(b.code==="Enter"&&b.repeat){b.preventDefault();return}b.code==="Enter"?(Pe(Oe),Oe=""):b.code==="Backspace"?Oe=Oe.slice(0,-1):b.code==="Escape"?se=!1:b.key.length===1&&(Oe+=b.key),b.preventDefault();return}if(b.code==="Escape"&&re.active&&B.shouldSuppressDuplicateEscape(performance.now())){b.preventDefault();return}if(re.messageText!==null&&b.repeat){b.preventDefault();return}if(re.key(b.code,b.key,n.patchOf)){re.active&&(mt=null),b.preventDefault();return}if(re.active)return;if(R==="attract"||R==="title"){if(Wo(b.code))return;b.repeat||re.open(),b.preventDefault();return}if(b.code==="Pause"&&B.toggleUserPause(R,re.active,performance.now())){ct(),b.preventDefault();return}if((R==="intermission"||R==="finale")&&(Z3.has(b.code)||R==="finale"&&b.code==="KeyE")){b.repeat||(w=!0),b.preventDefault();return}if(r.key(b.code,!0)){b.preventDefault();return}if(B.isPaused(R,re.active))return;if(R==="play"&&L.level.player.state===Ut&&W3.has(b.code)){b.repeat||(U=!0),b.preventDefault();return}if(R==="play"&&b.code==="Tab"){b.repeat||n.automap.toggle(),b.preventDefault();return}if(R==="play"&&!b.repeat&&!r.active&&!b.altKey&&!b.ctrlKey&&!b.metaKey){let Se=z3(b.key,b.code);Se&&K3(Se,L.level.player,dt)}if(n.automap.key(b.code,!0,b.repeat)){let Se=n.automap.consumeMessage();Se&&(L.level.player.message=Se),b.preventDefault();return}if(R==="play"&&(b.code==="Minus"||b.code==="NumpadSubtract")){re.adjustScreenSize(-1),b.preventDefault();return}if(R==="play"&&(b.code==="Equal"||b.code==="NumpadAdd")){re.adjustScreenSize(1),b.preventDefault();return}if(R==="play"&&(b.code==="Enter"||b.code==="NumpadEnter")&&!b.repeat){$&&(A=$,oe=De),b.preventDefault();return}let ee=B3(b,{mode:R,menuActive:re.active,consoleOpen:se,freeCamActive:r.active,playerDead:L.level.player.state===Ut});ee!==null&&(mt=ee,b.preventDefault()),Ge.keyDown(b.code),(V3.has(b.code)||ql(b,"keydown"))&&b.preventDefault()}),addEventListener("keyup",b=>{if($l(b.code)){ct();return}n.automap.key(b.code,!1),r.key(b.code,!1),Ge.keyUp(b.code),!xo(b.target)&&ql(b,"keyup")&&b.preventDefault()}),document.addEventListener("visibilitychange",()=>{document.hidden&&ct()});let Xt=b=>{let ee=e.getBoundingClientRect(),Se=ee.width>0?(b.clientX-ee.left)/ee.width*320:0,St=ee.height>0?(b.clientY-ee.top)/ee.height*200:0;return[Se,St]};e.addEventListener("mousemove",b=>{if(!re.active)return;let[ee,Se]=Xt(b);re.pointerMove(ee,Se,n.patchOf)}),e.addEventListener("mousedown",async b=>{if(xo(document.activeElement)&&document.activeElement.blur(),x.unlock(),re.active){let[ee,Se]=Xt(b);re.pointerDown(ee,Se,b.button,n.patchOf);return}if(!se){if(R==="intermission"||R==="finale"){w=!0;return}if(R==="title"||R==="attract"){re.open();return}if(b.button===2&&R==="play"&&L.level.player.state===Ut){U=!0,document.pointerLockElement===e&&Ge.setMouseButton(2,!0);return}if(!(B.isPaused(R,re.active)&&!r.active)){if(document.pointerLockElement!==e){try{await e.requestPointerLock({unadjustedMovement:!0})}catch{e.requestPointerLock()}return}B.isPaused(R,re.active)||Ge.setMouseButton(b.button,!0)}}}),addEventListener("mouseup",b=>{Ge.setMouseButton(b.button,!1)}),e.addEventListener("contextmenu",b=>b.preventDefault()),document.addEventListener("pointerlockchange",()=>{let b=document.pointerLockElement===e,ee=B.handlePointerLockChange(b,{mode:R,menuActive:re.active,consoleOpen:se},performance.now());(ee.shouldClearInput||!b)&&ct(),ee.shouldExitPointerLock&&document.exitPointerLock(),ee.shouldOpenMenu&&re.open()}),addEventListener("blur",()=>ct()),addEventListener("mousemove",b=>{if(!re.active&&document.pointerLockElement===e&&!(re.active||se)){if(r.active){if(Math.abs(b.movementX)>Ii||Math.abs(b.movementY)>Ii)return;r.mouse(b.movementX,b.movementY);return}R!=="play"||B.isPaused(R,re.active)||he||L.level.player.state!==Ut&&F.onMouseMove(b.movementX,b.movementY)}});function tn(){let b=L.level.player,ee=b.cmd;if(r.active&&(mt=null),Ge.buildTicCmd(ee,r.active,0),r.active){F.clearAccumulators();return}mt!==null&&(ee.buttons|=H3(mt),mt=null);let Se=F.drainTic(Dn);Ge.isStrafeHeld()?ee.sideMove=Math.max(-Dn,Math.min(Dn,ee.sideMove-Math.round(Se.angleTurn/4))):ee.angleTurn=Math.max(-32768,Math.min(32767,ee.angleTurn+Se.angleTurn)),ee.forwardMove=Math.max(-Dn,Math.min(Dn,ee.forwardMove+Se.forwardMove)),F.verticalLook?b.pitch=Er(b.pitch+Se.pitchDelta):b.pitch=0}function nn(){return r1(L.level.sim.sectors,L.level.map.sectors)}function rn(){L.geo=ps(t,L.level.map,s,y),n.updateGeometry(L.geo)}let ie=new Set;function dn(b,ee){return i1(L.level.sim.sectors,l,t,Se=>n.spriteLayerOf(Se),b,ee,g,u,(Se,St)=>{ie.has(Se)||(ie.add(Se),console.warn(`sprite lump ${St} has no atlas layer \u2014 frame will not draw`))})}addEventListener("resize",()=>n.resize());let Re=0,nr=0,Zr=new Float32Array(0),rr=new Uint32Array(0),To=b=>{Vi.begin();try{wo(b)}finally{Vi.end(),requestAnimationFrame(To)}},Na=!1,wo=b=>{let ee=B.isPaused(R,re.active);ee!==Na&&(Na=ee,ee?S1():g1());let Se=B.isSimFrozen({mode:R,menuActive:re.active,melting:n.isMelting(),devFrozen:he}),St=B.clock.beginFrame(b,Se),_=L.level.player;if(_.message&&(ot(_.message,!1),_.message=""),!B.isPaused(R,re.active)&&!n.isMelting()&&oe>0&&(oe-=St),!n.isMelting())for(Re+=St;Re>=xr;)Re-=xr,re.tick();if(Se)if(R==="finale"&&!re.active&&!B.isToolbarPaused()&&!n.isMelting()){for(w&&(w=!1,f.advance()),nr+=St;nr>=xr;)nr-=xr,f.tick();if(f.consumeWipe()&&n.requestWipe(),f.done){nr=0,Ne=-1,X();return}}else nr=0;else if(R==="intermission"){for(w&&(w=!1,c.advance());B.clock.hasTic();)B.clock.consumeTic(),c.tick();if(c.done){if(Y){let we=/^E(\d)M/i.exec(L.level.map.name),nt=we?parseInt(we[1],10):1;Y=!1,f.start({episode:nt,shareware:p}),R="finale",Ba(),Xr(X1(S),!0)}else ne(E(H,G,_)),R="play";return}}else for(;B.clock.hasTic();){if(R==="title"){if(B.clock.consumeTic(),--be<=0){X();return}continue}if(R==="attract"){if(!D||V>=D.cmds.length){X();return}let nt=D.cmds[V++];_.cmd.forwardMove=nt.forwardMove,_.cmd.sideMove=nt.sideMove,_.cmd.angleTurn=nt.angleTurn,_.cmd.buttons=nt.buttons,_.mo&&yr(_.mo),Il([_]),_.mo&&yr(_.mo),m.tick(_),B.clock.consumeTic();continue}if(he){B.clock.drain();break}if(_.mo&&yr(_.mo),tn(),Il([_]),_.mo&&yr(_.mo),m.tick(_),n.automap.active?n.automap.tick():_.mo&&o4(_.mo),B.clock.consumeTic(),_.state===Ut&&U){U=!1,ve();return}let we=L.level.exitRequested();if(we){ce(we==="secret"),Y=/M8$/.test(L.level.map.name)&&we==="normal",B.clock.drain();break}}let k=hf(),j=_f();(R==="play"||R==="attract")&&(nn()||k||j)&&rn();let ae=_.mo;yr(ae);let Te=ae.x/65536,pe=_.viewZ/65536,Me=ae.angle/4294967296*Math.PI*2,Ie=R==="attract"?0:Er(_.pitch),We=Math.cos(Ie),Pt=Math.sin(Ie),pt=[Te,pe,qt(ae.y/65536)],kt=[Math.cos(Me)*We,Pt,qt(Math.sin(Me))*We],ar=[pt[0]+kt[0],pt[1]+kt[1],pt[2]+kt[2]];if(r.active){!re.active&&!se&&r.update(St/1e3);let we=r.view();pt=we.eye,ar=we.target,kt=h0([ar[0]-pt[0],ar[1]-pt[1],ar[2]-pt[2]])}let ut=u1(n.width,n.height,Ze),ji=n.clipZeroToOne?gs(ut.tanHalfX,ut.tanHalfY,8,2e4):xs(ut.tanHalfX,ut.tanHalfY,8,2e4),Ki=vs(ji,bs(pt,ar,[0,1,0])),xt=_.powers[0],Fn=_.powers[5],Wr=-1;xt?Wr=xt>128||xt&8?32:-1:Fn&&(Wr=Fn>128||Fn&8?1:-1);let or=R==="play"||R==="attract"?c1(_):0,Un=L.level.sim;Zr.length!==Un.sectors.length&&(Zr=new Float32Array(Un.sectors.length));for(let we=0;we<Un.sectors.length;we++)Zr[we]=Un.sectors[we].lightLevel;if(rr.length!==L.geo.textures.length){rr=new Uint32Array(L.geo.textures.length);for(let we=0;we<rr.length;we++)rr[we]=we}L.geo.anims.length&&Z0(L.geo.anims,Gt(),rr);let Mo=h0(C4(kt,[0,1,0])),T0=C4(Mo,kt);if(n.postProcess?.setCamera(pt,Mo,T0,kt,ut.tanHalfX,ut.tanHalfY,ut.viewOffsetY,ut.viewScaleY),n.pbr?.enabled&&n.setPbrLighting&&(R==="play"||R==="attract")){let we=$0(Un,_,L.geo.staticLights,pt,h0(kt),b*.001,o,i);n.setPbrLighting(pt,o,i,we,b*.001,Me,(ae.sector?.lightLevel??200)/255,_.extraLight)}let{opaqueCount:w0,fuzzCount:M0}=dn(ae.x,ae.y);n.automap.active&&n.automap.prepare(Un.lines,ae,(function*(){for(let we of Un.sectors){let nt=we.thingList;for(;nt;)hs(nt)&&(yield nt),nt=nt.snext}})(),ut.vpAspect,_.powers[4]>0,Ze,Un.source.blockMap.originX,Un.source.blockMap.originY);let E0=`${R}:${Z}:${L.level.map.name}:${xe}:${f.stage}:${Mt}`;if(E0!==Q&&(Q!==""&&!he&&n.requestWipe(),Q=E0,oe=0,R==="play"&&($="")),n.beginFrame(ue),n.setViewport(ut.vpX,ut.vpY,ut.vpW,ut.vpH,ut.hudScaleX,ut.hudScaleY,Gt()),n.hudBeginFrame(),R==="play"||R==="attract"){let we=D1(Ue);if(n.automap.active)n.drawAutomap();else{we.bordered&&(n.drawHud(F1(we,n.patchOf,d),or),n.setViewRect(we.x,we.y,we.w,we.h));let nt=we.bordered?n.width*ut.hudScaleX*(we.w/320)/Math.max(1,n.height*ut.hudScaleY*(we.h/200)):ut.vpAspect,Pn=ut.tanHalfX,ka=we.bordered?Pn/(nt*1.2):ut.tanHalfY,L0=we.bordered?vs(n.clipZeroToOne?gs(Pn,ka,8,2e4):xs(Pn,ka,8,2e4),bs(pt,ar,[0,1,0])):Ki;n.drawWorld(L0,or,Wr,_.extraLight,Zr,rr),ue||n.drawSky(L0,Mo,T0,kt,Pn,ka,L.geo.skyLayer,or),w0+M0>0&&n.drawSprites(g,w0,M0,Mo,Gt());let C0=[];for(let F5 of[Jt,Rn]){let N0=_.psprites[F5],k0=uc(N0.state);if(k0){let Ra=m1(_,N0,Ze,Wr);C0.push({name:k0,x:Ra.x,y:Ra.y,sid:7,cmapRow:Ra.cmapRow,fuzz:Ra.fuzz,clipBottom:Ra.clipBottom})}}n.drawHud(C0,or),U3({enabled:M,mode:R,menuActive:re.active,automapActive:n.automap.active,consoleOpen:se,freeCamActive:r.active,playerDead:_.state===Ut})&&n.drawHud([F3(Ga,we.x+we.w/2,we.y+we.h/2)],0),we.bordered&&n.resetViewRect()}if(Ze&&n.drawHud(m.build(_,ut.hudScaleX),or),n.automap.active){let nt=n.automap.hudQuads(n.patchOf,L.level.map.name,Ze);nt.length&&n.drawHud(nt,0)}if(de&&_.mo){let nt=_.mo,Pn=Math.round((nt.angle>>>0)/4294967296*360)%360;n.drawHud($t(n.patchOf,`X ${nt.x>>16} Y ${nt.y>>16} A ${Pn}`,4,4),or)}if(B.showPauseBanner(R,re.active)){let nt=n.patchOf.get("M_PAUSE")?.width??68,Pn=we.bordered?we.x+(we.w-nt>>1):320-nt>>1,ka=n.automap.active?4:we.bordered?we.y+4:4;n.drawHud([{name:"M_PAUSE",x:Pn,y:ka}],0)}}if(R==="intermission"&&n.drawHud(c.draw(n.patchOf),0),R==="title"&&n.drawHud([{name:xe,x:0,y:0}],0),R==="finale"&&n.drawHud(f.draw(n.patchOf),0),oe>0&&n.drawHud($t(n.patchOf,A,0,0),or),n.drawHud(re.build(n.patchOf),or),se){let we=[];le.forEach((nt,Pn)=>we.push(...$t(n.patchOf,nt,4,4+Pn*10))),we.push(...$t(n.patchOf,`>${Oe}_`,4,4+le.length*10)),n.drawHud(we,0)}n.present(St)};X(),requestAnimationFrame(To),L4(e,a,b=>{Ee&&R==="play"&&(A=b,oe=De)}),globalThis.__game={togglePause(){return B.toggleToolbarPause(performance.now())},setPaused(b){B.setToolbarPause(b,performance.now())},isPaused(){return B.isPaused(R,re.active)},getRenderPack(){return a.activeId},setRenderPack(b){return a.select(b)},listRenderPacks(){return a.list().map(({id:b,label:ee,description:Se})=>({id:b,label:ee,description:Se}))},renderPackStatus(){return a.status},isWaterPbrEnabled(){return n.postProcess?n.postProcess.isWaterPbrEnabled():a.activePack.materials?.liquidPbr??!1},registerRenderPack(b){Wi.register(b)}},fe.has("dev")&&(globalThis.__dev={warp(b,ee,Se,St,_=0){ne(E(b,G)),R="play",he=!0;let k=L.level.player,j=k.mo;if(!j)return;j.x=Math.round(ee*65536),j.y=Math.round(Se*65536),j.angle=Math.round(St/360*4294967296)>>>0,k.pitch=Er(_*Math.PI/180),j.momx=j.momy=j.momz=0;let ae=L.level.sectorAt(j.x,j.y);j.z=j.floorZ=ae.floorHeight,k.viewZ=j.z+k.viewHeight|0},state(){let b=L.level.player,ee=b.mo;return{mode:R,map:L.level.map.name,skill:G,levelTime:Gt(),x:ee?.x??0,y:ee?.y??0,z:ee?.z??0,angle:ee?ee.angle>>>0:0,health:b.health,playerState:b.state,armorPoints:b.armorPoints,armorType:b.armorType,ammo:[...b.ammo],weaponOwned:[...b.weaponOwned],readyWeapon:b.readyWeapon,cards:[...b.cards],killCount:b.killCount,itemCount:b.itemCount,secretCount:b.secretCount,hudMsg:oe>0?A:"",menuActive:re.active,menuId:re.currentMenuId,menuTyping:re.isTyping(),menuMessage:re.currentMessage(),menuSlots:[...re.slotLabels()]}}})}var c8=e=>`
${sr}
${Ro}
struct Globals {
  mvp         : mat4x4f,
  paletteRow  : u32,   // PLAYPAL index: damage/pickup/radsuit (vanilla swaps the palette outright)
  fixedMap    : i32,   // -1 = distance shading, >=0 = force COLORMAP row (32 = invulnerability)
  extralight  : f32,   // weapon flash / light-amp visor
  useUpscaled : u32,   // 0 = classic indexed WAD textures, 1 = AI-upscaled HD RGBA atlas
  usePbr      : u32,   // 0 = classic DOOM shading, 1 = realtime PBR + normal/ORM/emissive maps
  useWaterPbr : u32,   // 0 = standard liquid flat/PBR, 1 = deferred to post-process Water/Liquid PBR pass
  _p1         : u32,
  _p2         : u32,
};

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
@group(0) @binding(10) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(11) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(12) var pbrEmiAtlas    : texture_2d_array<f32>;
@group(0) @binding(13) var<storage, read> pbrInfo : array<HdEntry>;
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;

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
  @location(5) worldPos   : vec3f,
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
  out.worldPos = in.pos;
  ${e?"out.surface = u32(in.surface);":""}
  return out;
}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  // Screen-space derivatives of world position and uv, computed before any
  // discard so they stay in uniform control flow. Geometric normal: WebGPU
  // framebuffer Y points DOWN (unlike WebGL's Y-up), so cross(dpdy, dpdx)
  // produces outward wall normals and (0,+1,0) upward floor normals, matching
  // WebGL2 and billboard.ts (PBR re-orients toward the viewer anyway).
  let dPdx = dpdx(in.worldPos);
  let dPdy = dpdy(in.worldPos);
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  ${e?"let normal = normalize(cross(dPdy, dPdx));":""}

  let layer = texTrans[in.layer];   // resolve the animation frame for this tic

  var row : i32;
  if (g.fixedMap >= 0) {
    row = g.fixedMap;
  } else {
    // r_segs.c R_StoreWallRange / r_plane.c R_DrawPlanes: snap sector light to
    // 16 buckets (>> LIGHTSEGSHIFT), add wall fake contrast (-1 E/W, +1 N/S,
    // 0 diagonal/flat) and weapon extralight (0..2), then clamp to 0..15 before
    // diminishing-light lookup.
    let isFlat   = in.lightMod == 2;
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

  let tiled = fract(in.uv);
  let hd = hdInfo[layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var hdAlbedo = vec3f(0.0);
  var idx = vec4u(0u);
  if (useHd) {
    let sampleUV = hd.rect.xy + tiled * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    if (hdTex.a < 0.5) { discard; }
    hdAlbedo = hdTex.rgb;
  } else {
    // Wrap against the layer's REAL size, not the padded array size.
    // Clamp to size - 1: in IEEE-754 float32, fract(-1e-8) rounds to 1.0, which
    // would read padded texel size (coverage 0 -> discarded 1px hairline seam).
    let size = texInfo[layer].xy;
    let texel = clamp(vec2i(fract(in.uv) * size), vec2i(0), vec2i(size) - vec2i(1));
    idx = textureLoad(atlas, texel, layer, 0);
    if (idx.g == 0u) { discard; }   // uncovered texel: grates, fences
  }

  // Liquid flats defer to the post-process Water/Liquid PBR pass when that
  // toggle is on (G-buffer builds only); otherwise they shade right here.
  ${e?"let deferLiquid = g.useWaterPbr != 0u && (in.surface & 8u) != 0u;":"let deferLiquid = false;"}
  var rgb : vec3f;
  if (g.usePbr != 0u && !deferLiquid) {
    let baseAlbedo = select(textureLoad(palette, vec2i(i32(idx.r), 0), 0).rgb, hdAlbedo, useHd);
    let pe = pbrInfo[layer];
    if (${!e} && (u32(pe.info.y) & PBR_FLAG_LIQUID) != 0u) {
      rgb = shadeDoomLiquidPbr(baseAlbedo, in.worldPos, in.viewDepth, row, g.paletteRow, pbr);
    } else {
      var nSample = vec3f(0.5, 0.5, 1.0);
      var ormSample = vec3f(1.0, 0.72, 0.0);
      var emiSample = vec3f(0.0);
      if (pe.info.x >= 0.0) {
        let page = i32(pe.info.x);
        let pUv = pe.rect.xy + tiled * pe.rect.zw;
        let pDx = duvdx * pe.rect.zw;
        let pDy = duvdy * pe.rect.zw;
        nSample = textureSampleGrad(pbrNormalAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
        ormSample = textureSampleGrad(pbrOrmAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
        if ((u32(pe.info.y) & PBR_FLAG_EMISSIVE) != 0u) {
          emiSample = textureSampleGrad(pbrEmiAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
        }
      }
      let V = normalize(pbr.camPos.xyz - in.worldPos);
      let N = perturbNormalWorld(cross(dPdy, dPdx), V, dPdx, dPdy, duvdx, duvdy, nSample);
      rgb = shadeDoomPbr(baseAlbedo, N, in.worldPos, ormSample, emiSample, row, g.paletteRow, g.fixedMap == 1, pbr);
    }
  } else if (useHd) {
    rgb = applyDoomShade(hdAlbedo, row, g.paletteRow);
  } else {
    let remap = textureLoad(colormap, vec2i(i32(idx.r), row), 0).r;
    rgb = textureLoad(palette, vec2i(i32(remap), i32(g.paletteRow)), 0).rgb;
  }
  // meta: per-surface uv (wrapped to a tile), the packed surface kind|flags,
  // category = SID_WORLD (1).
  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(normal, in.viewDepth); o.mval = vec4u(u32(tiled.x * 65535.0), u32(tiled.y * 65535.0), in.surface, 1u); return o;":"return vec4f(rgb, 1.0);"}
}
`,k4=96;function R4(e,t,n){let r=!!n,a=e.createShaderModule({label:"doom-indexed",code:c8(r)}),o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),i=e.createRenderPipeline({label:"doom-indexed",layout:e.createPipelineLayout({bindGroupLayouts:[o]}),vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:ds(r),attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"},...r?[{shaderLocation:5,offset:32,format:"float32"}]:[]]}]},fragment:{module:a,entryPoint:"fs",targets:n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}]},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),s=e.createBuffer({label:"globals",size:k4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:i,layout:o,globals:s}}var S0=new ArrayBuffer(k4),u8=new Float32Array(S0,0,16),La=new DataView(S0);function I4(e,t,n,r,a,o,i=!1,s=!1,l=!1){u8.set(n),La.setUint32(64,r,!0),La.setInt32(68,a,!0),La.setFloat32(72,o,!0),La.setUint32(76,i?1:0,!0),La.setUint32(80,s?1:0,!0),La.setUint32(84,l?1:0,!0),e.queue.writeBuffer(t.globals,0,S0)}var f8=e=>`
${sr}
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
`,O4=128;function D4(e,t,n){let r=e.createShaderModule({label:"doom-sky",code:f8(!!n)}),a=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),o=e.createPipelineLayout({bindGroupLayouts:[a]}),i=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],s=e.createRenderPipeline({label:"doom-sky-poly",layout:o,vertex:{module:r,entryPoint:"vsPoly",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),l=e.createRenderPipeline({label:"doom-sky-bg",layout:o,vertex:{module:r,entryPoint:"vsBg"},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"}}),c=e.createBuffer({label:"sky-globals",size:O4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{polyPipeline:s,bgPipeline:l,layout:a,globals:c}}var x0=new ArrayBuffer(O4),tr=new Float32Array(x0),g0=new Uint32Array(x0);function F4(e,t,n,r,a,o,i,s,l,c,f,m,h,d=!1){tr.set(n,0),tr.set(r,16),tr[19]=o,tr.set(a,20),tr[23]=i,tr[24]=s,tr[25]=l,tr[26]=c,tr[27]=f,g0[28]=m,g0[29]=h,g0[30]=d?1:0,e.queue.writeBuffer(t.globals,0,x0)}var U4=e=>`
${sr}
${Ro}
struct Globals {
  mvp         : mat4x4f,
  paletteRow  : u32,
  fixedMap    : i32,
  extralight  : f32,
  useUpscaled : u32,
  usePbr      : u32,   // 0 = classic DOOM shading, 1 = realtime PBR + normal/ORM/emissive maps
  _p0         : u32,
  _p1         : u32,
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
@group(0) @binding(9) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(10) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(11) var pbrEmiAtlas    : texture_2d_array<f32>;
@group(0) @binding(12) var<storage, read> pbrInfo : array<HdEntry>;
@group(0) @binding(13) var<uniform> pbr : PbrUniforms;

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
  @location(4) worldPos   : vec3f,
  @location(5) @interpolate(flat) mirror   : u32,
  @location(6) @interpolate(flat) fullbright : u32,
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
  let top    = in.pos.y + topOffset;
  let bottom = top - size.y;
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
  out.worldPos = world;
  out.mirror = flags & 1u;
  out.fullbright = select(0u, 1u, in.light < 0.0);
  ${e?"out.flags = flags;":""}
  // Billboard normal: horizontal, perpendicular to the sprite's world X axis
  // (cam.right), unit length. A consistent facing so show-normals / outline treat
  // sprites sanely.
  ${e?"out.normal = normalize(cross(cam.right, vec3f(0.0, 1.0, 0.0)));":""}
  return out;
}
`,m8=e=>`
${U4(e)}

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
  var hdAlbedo = vec3f(0.0);
  var idx = vec4u(0u);
  if (useHd) {
    let halfTexel = vec2f(0.5) / max(hd.info.zw, vec2f(1.0));
    let clampedUV = clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel);
    let sampleUV = hd.rect.xy + clampedUV * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    if (hdTex.a < 0.5) { discard; }
    hdAlbedo = hdTex.rgb;
  } else {
    let size = texInfo[in.layer].xy;
    // Clamp rather than wrap: a sprite must not tile across its own quad.
    let texel = vec2i(clamp(in.uv * size, vec2f(0.0), size - vec2f(1.0)));
    idx = textureLoad(atlas, texel, in.layer, 0);
    if (idx.g == 0u) { discard; }   // sprite cut-out
  }

  ${e?"let _meta = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), (in.flags >> 8u) & 255u, ((in.flags >> 2u) & 7u) | ((in.flags & 1u) << 3u) | (((in.flags >> 5u) & 7u) << 4u));":""}

  // Realtime PBR Render Packs: palette/HD albedo + per-sprite normal, ORM and
  // emissive maps, lit by the dynamic point lights (billboard-space normal).
  let pbrActive = g.usePbr != 0u;
  var pbrN = vec3f(0.0, 0.0, 1.0);
  var pbrOrm = vec3f(1.0, 0.72, 0.0);
  var pbrEmi = vec3f(0.0);
  var baseAlbedo = vec3f(0.0);
  if (pbrActive) {
    baseAlbedo = select(textureLoad(palette, vec2i(i32(idx.r), 0), 0).rgb, hdAlbedo, useHd);
    let pe = pbrInfo[in.layer];
    var nSample = vec3f(0.5, 0.5, 1.0);
    if (pe.info.x >= 0.0) {
      let page = i32(pe.info.x);
      let halfTexel = vec2f(0.5) / max(pe.info.zw, vec2f(1.0));
      let clampedPbrUV = clamp(in.uv, halfTexel, vec2f(1.0) - halfTexel);
      let pUv = pe.rect.xy + clampedPbrUV * pe.rect.zw;
      let pDx = duvdx * pe.rect.zw;
      let pDy = duvdy * pe.rect.zw;
      nSample = textureSampleGrad(pbrNormalAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
      pbrOrm = textureSampleGrad(pbrOrmAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
      if ((u32(pe.info.y) & PBR_FLAG_EMISSIVE) != 0u) {
        pbrEmi = textureSampleGrad(pbrEmiAtlas, hdSampler, pUv, page, pDx, pDy).rgb;
      }
    }
    let V = normalize(pbr.camPos.xyz - in.worldPos);
    pbrN = perturbNormalSprite(cam.right, V, in.mirror, nSample);
  }
  let isFb = in.fullbright != 0u || g.fixedMap == 1;

  var rgb : vec3f;
  if (pbrActive) {
    rgb = shadeDoomPbr(baseAlbedo, pbrN, in.worldPos, pbrOrm, pbrEmi, row, g.paletteRow, isFb, pbr);
  } else if (useHd) {
    rgb = applyDoomShade(hdAlbedo, row, g.paletteRow);
  } else {
    let remap = textureLoad(colormap, vec2i(i32(idx.r), row), 0).r;
    rgb = textureLoad(palette, vec2i(i32(remap), i32(g.paletteRow)), 0).rgb;
  }
  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,d8=e=>`
${U4(e)}

@group(1) @binding(0) var fuzzBg : texture_2d<f32>;

const FUZZ_DY = array<i32, 50>(${a1.join(", ")});
const FUZZ_DARKEN = array<f32, 50>(${o1.join(", ")});

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let size = texInfo[in.layer].xy;
  let texel = vec2i(clamp(in.uv * size, vec2f(0.0), size - vec2f(1.0)));
  let idx = textureLoad(atlas, texel, in.layer, 0);

  if (idx.g == 0u) { discard; }   // sprite silhouette cut-out (Demon colors are ignored)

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
  let rgb = bg * fuzzDark[fuzzIdx];

  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,_o=24;function G4(e,t,n){let r=e.createShaderModule({label:"doom-sprites",code:m8(!!n)}),a=e.createShaderModule({label:"doom-sprites-fuzz",code:d8(!!n)}),o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),i=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),s={arrayStride:_o,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32"}]},l=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],c=e.createRenderPipeline({label:"doom-sprites",layout:e.createPipelineLayout({bindGroupLayouts:[o]}),vertex:{module:r,entryPoint:"vs",buffers:[s]},fragment:{module:r,entryPoint:"fs",targets:l},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),f=e.createRenderPipeline({label:"doom-sprites-fuzz",layout:e.createPipelineLayout({bindGroupLayouts:[o,i]}),vertex:{module:a,entryPoint:"vs",buffers:[s]},fragment:{module:a,entryPoint:"fs",targets:l},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),m=e.createBuffer({label:"billboard-camera",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:c,fuzzPipeline:f,layout:o,fuzzLayout:i,camera:m}}var b0=28.571428571428573;function B4(){let e=495397697,t=()=>(e=Math.imul(e,1103515245)+12345&2147483647,e>>16&255),n=new Int16Array(160);return{y:n,init(){n[0]=-(t()%16);for(let r=1;r<160;r++){let a=n[r-1]+(t()%3-1);a>0?a=0:a===-16&&(a=-15),n[r]=a}},step(){let r=!0;for(let a=0;a<160;a++)if(n[a]<0)n[a]++,r=!1;else if(n[a]<200){let o=n[a]<16?n[a]+1:8;n[a]+o>=200&&(o=200-n[a]),n[a]+=o,r=!1}return r},normalized(r){for(let a=0;a<160;a++){let o=n[a]<=0?0:n[a]/200;r[a]=o>1?1:o}}}}var p8=`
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
`;function H4(e,t){let n=e.createShaderModule({code:p8}),r=e.createRenderPipeline({layout:"auto",vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),a=e.createSampler({magFilter:"linear",minFilter:"linear"}),o=e.createBuffer({size:640,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),i=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new Float32Array(160),l=B4(),c=new Float32Array(1),f=null,m=null,h=null,d=!1,p=!1,x=0;function S(u,g){f?.destroy(),m?.destroy(),f=e.createTexture({size:[u,g],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),m=e.createTexture({size:[u,g],format:t,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),h=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:a},{binding:1,resource:f.createView()},{binding:2,resource:m.createView()},{binding:3,resource:{buffer:o}},{binding:4,resource:{buffer:i}}]}),p=!1,d=!1}return{melting:()=>p,sceneView:()=>f.createView(),sceneTexture:()=>f,resize:S,request(){p||(d=!0,l.init())},capture(u){!d||!f||!m||(u.copyTextureToTexture({texture:f},{texture:m},[f.width,f.height]),d=!1,p=!0,x=0)},present(u,g,y){if(p){x+=Math.min(y,250);let E=!1;for(;x>=b0;)if(x-=b0,l.step()){E=!0;break}l.normalized(s),e.queue.writeBuffer(o,0,s),E&&(p=!1)}c[0]=p?1:0,e.queue.writeBuffer(i,0,c);let v=u.beginRenderPass({colorAttachments:[{view:g,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});v.setPipeline(r),v.setBindGroup(0,h),v.draw(3),v.end()}}}function Z4(e,t){let n=[],r=new Set;for(let a of t.values())for(let o of a.frames)for(let i of o.lump){if(i<0||r.has(i))continue;r.add(i);let s=Vr(e.lumpNum(i));n.push({name:e.lumps[i].name,width:s.width,height:s.height,data:s.data,masked:!0,leftOffset:s.leftOffset,topOffset:s.topOffset,category:"sprites"})}return n}var W4="rgba16float",h8={r:0,g:0,b:0,a:0},S8="rgba16uint",g8={r:0,g:0,b:0,a:0},x8=new Set(["STBAR","STARMS","STFB0"]);async function V4(e,t,n={}){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let r=await navigator.gpu.requestAdapter();if(!r)throw new Error("no WebGPU adapter");let a=600,o=r.limits.maxTextureArrayLayers,i=await r.requestDevice({requiredLimits:{maxTextureArrayLayers:o}});i.limits.maxTextureArrayLayers<a&&console.warn(`maxTextureArrayLayers is ${i.limits.maxTextureArrayLayers}; levels need up to 562.`);let s=_=>{console.error(_);let k=document.createElement("pre");k.style.cssText="position:fixed;top:0;left:0;right:0;margin:0;padding:8px;z-index:99;background:#600;color:#fff;font:12px monospace;white-space:pre-wrap",k.textContent=_,document.body.appendChild(k)};i.lost.then(_=>s(`WebGPU DEVICE LOST: ${_.reason} \u2014 ${_.message}`)),i.addEventListener("uncapturederror",_=>console.error("WebGPU error:",_.error));let l=e.getContext("webgpu"),c=navigator.gpu.getPreferredCanvasFormat();l.configure({device:i,format:c,alphaMode:"opaque"});let f=n.postProcessFactory?W4:void 0,m=n.postProcessFactory?n.postProcessFactory(i,c):null,h=H4(i,c),d=i4(i,c,f),p=xc(i,t),{paletteTex:x,colormapTex:S}=p,u=R4(i,c,f),g=D4(i,c,f),y=G4(i,c,f),v=Ua(t),E=Z4(t,v),G=new Set(ks()),Z=I3(i,c,x.createView(),S.createView(),t,["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...pc(),...ks(),...N3(),...cc(),...A1(),...E1(),...I1(),...Jl()],f,[...M1(),...O1()],[{name:Kl,img:D3()},{name:zo,img:nc()}]),C=i.createSampler({label:"hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:8,lodMaxClamp:Oa-1});function P(_,k,j,ae,Te){let pe=i.createTexture({label:_,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return i.queue.writeTexture({texture:pe,origin:[0,0,0]},new Uint8Array([k,j,ae,Te]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),pe}let M=P("hd-dummy",0,0,0,0),F=P("pbr-nrm-dummy",128,128,255,255),L=P("pbr-orm-dummy",255,192,0,255),ne=P("pbr-emi-dummy",0,0,0,255),R=i.createBuffer({label:"pbr-uniforms",size:us,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),B=new Float32Array(us/4);function Q(_,k,j,ae){let Te=z0(k,j,Oa,ae),pe=i.createTexture({label:_,size:[k.pageSize,k.pageSize,k.pageCount],mipLevelCount:Oa,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});for(let Me=0;Me<Te.length;Me++)for(let Ie=0;Ie<Te[Me].levels.length;Ie++){let We=Te[Me].levels[Ie];i.queue.copyExternalImageToTexture({source:We},{texture:pe,origin:[0,0,Me],mipLevel:Ie},[We.width,We.height])}return pe}function fe(_,k){let j=i.createBuffer({label:_,size:Math.max(32,k.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(j,0,k),j}let ue=new Co,de=null,he=null,Ne=!1,xe=null,be=!1,D=!1,V="off",Ae=0,z=new Set,X=new Map,H=!1,Y=!1,w="off",U=null,J=0,ce=new Set,ve=0;function se(_){let k=X.get(_);return k||(k={loader:new ko(_),spriteSet:null,hudSet:null,sharedPromise:null},X.set(_,k)),k}function Oe(){for(let _ of z)_(D,V)}function le(){for(let _ of ce)_(Y,w)}function Pe(_,k){let j=_+E.length,ae=Kr(j);return k&&ae.set(k,_*8),ae}function A(_){let k=(_.worldHdTex??M).createView({dimension:"2d-array"}),j=(de??M).createView({dimension:"2d-array"}),ae=U?se(U).spriteSet:null,Te=(_.worldPbr?.normalTex??F).createView({dimension:"2d-array"}),pe=(_.worldPbr?.ormTex??L).createView({dimension:"2d-array"}),Me=(_.worldPbr?.emiTex??ne).createView({dimension:"2d-array"}),Ie=(ae?.normalTex??F).createView({dimension:"2d-array"}),We=(ae?.ormTex??L).createView({dimension:"2d-array"}),Pt=(ae?.emiTex??ne).createView({dimension:"2d-array"});_.bindGroup=i.createBindGroup({layout:u.layout,entries:[{binding:0,resource:{buffer:u.globals}},{binding:1,resource:x.createView()},{binding:2,resource:S.createView()},{binding:3,resource:_.atlas.texture.createView()},{binding:4,resource:{buffer:_.atlas.sizes}},{binding:5,resource:{buffer:_.sectorLightBuf}},{binding:6,resource:{buffer:_.texTransBuf}},{binding:7,resource:k},{binding:8,resource:C},{binding:9,resource:{buffer:_.worldHdInfoBuf}},{binding:10,resource:Te},{binding:11,resource:pe},{binding:12,resource:Me},{binding:13,resource:{buffer:_.worldPbrInfoBuf}},{binding:14,resource:{buffer:R}}]}),_.skyBindGroup=i.createBindGroup({layout:g.layout,entries:[{binding:0,resource:{buffer:g.globals}},{binding:1,resource:x.createView()},{binding:2,resource:_.atlas.texture.createView()},{binding:3,resource:{buffer:_.atlas.sizes}},{binding:4,resource:k},{binding:5,resource:C},{binding:6,resource:{buffer:_.worldHdInfoBuf}}]}),_.spriteBindGroup=i.createBindGroup({layout:y.layout,entries:[{binding:0,resource:{buffer:u.globals}},{binding:1,resource:x.createView()},{binding:2,resource:S.createView()},{binding:3,resource:_.atlas.texture.createView()},{binding:4,resource:{buffer:_.atlas.sizes}},{binding:5,resource:{buffer:y.camera}},{binding:6,resource:j},{binding:7,resource:C},{binding:8,resource:{buffer:_.spriteHdInfoBuf}},{binding:9,resource:Ie},{binding:10,resource:We},{binding:11,resource:Pt},{binding:12,resource:{buffer:_.spritePbrInfoBuf}},{binding:13,resource:{buffer:R}}]})}async function $(){if(de&&Ne)return!0;xe||(xe=(async()=>{if(!await ue.loadManifest())return!1;let j=E.map((Ie,We)=>({layer:We,category:"sprites",name:Ie.name})),ae=Z.patchNames.map((Ie,We)=>({layer:We,category:G.has(Ie)?"sprites":"hud",name:Ie})),[Te,pe]=await Promise.all([ue.loadAndPack(E.length,j),ue.loadAndPack(Z.patchNames.length,ae)]);if(!Te||!pe||Te.loadedCount===0&&pe.loadedCount===0)return!1;de=Q("hd-sprites",Te.layout,Te.bitmaps),he=Te.layout.infoData;let Me=Q("hd-hud",pe.layout,pe.bitmaps);return Z.setHdAtlas(Me,pe.layout.infoData),Ne=!0,!0})());let _=await xe;return _||(xe=null),_}async function oe(_){let k=ie;if(!k)return!0;let j=k.worldTextures.map((pe,Me)=>({layer:Me,category:pe.category==="flats"?"flats":"walls",name:pe.name,skyWrapX:Me===k.skyLayer})),ae=await ue.loadAndPack(k.worldTextures.length,j);if(!ae||_!==ve||ie!==k)return!1;let Te=Q("hd-world",ae.layout,ae.bitmaps);return _!==ve||ie!==k?(Te.destroy(),!1):(k.worldHdTex?.destroy(),k.worldHdInfoBuf.destroy(),k.spriteHdInfoBuf.destroy(),k.worldHdTex=Te,k.worldHdInfoBuf=fe("hd-world-info",ae.layout.infoData),k.spriteHdInfoBuf=fe("hd-sprite-info",Pe(k.worldTextures.length,he)),A(k),!0)}async function De(_){let k=se(_);if(k.spriteSet&&k.hudSet)return!0;k.sharedPromise||(k.sharedPromise=(async()=>{if(!await k.loader.loadManifest())return!1;let Te=E.map((We,Pt)=>({layer:Pt,category:"sprites",name:We.name})),pe=Z.patchNames.map((We,Pt)=>({layer:Pt,category:G.has(We)?"sprites":"hud",name:We,hudShade:G.has(We)||x8.has(We)})),[Me,Ie]=await Promise.all([k.loader.loadAndPack(E.length,Te),k.loader.loadAndPack(Z.patchNames.length,pe)]);return!Me||Me.loadedCount===0||!Ie?!1:(k.spriteSet={manifestUrl:_,normalTex:Q("pbr-spr-nrm",Me.layout,Me.normalBitmaps,"#8080ff"),ormTex:Q("pbr-spr-orm",Me.layout,Me.ormBitmaps,"#ffc000"),emiTex:Me.emissiveCount>0?Q("pbr-spr-emi",Me.layout,Me.emissiveBitmaps,"#000000"):P("pbr-spr-emi-empty",0,0,0,255),infoData:Me.layout.infoData},k.hudSet={manifestUrl:_,normalTex:Q("pbr-hud-nrm",Ie.layout,Ie.normalBitmaps,"#8080ff"),ormTex:Q("pbr-hud-orm",Ie.layout,Ie.ormBitmaps,"#ffc000"),emiTex:Ie.emissiveCount>0?Q("pbr-hud-emi",Ie.layout,Ie.emissiveBitmaps,"#000000"):P("pbr-hud-emi-empty",0,0,0,255),infoData:Ie.layout.infoData},!0)})());let j=await k.sharedPromise;return j||(k.sharedPromise=null),j}async function ot(_,k){let j=ie;if(!j)return!0;let ae=se(_),Te=j.worldTextures.map((pt,kt)=>({layer:kt,category:pt.category==="flats"?"flats":"walls",name:pt.name,skyWrapX:kt===j.skyLayer,liquid:pt.category==="flats"&&Io(pt.name)})),pe=await ae.loader.loadAndPack(j.worldTextures.length,Te);if(!pe||pe.loadedCount===0||k!==ve||ie!==j)return!1;let Me=Q("pbr-world-nrm",pe.layout,pe.normalBitmaps,"#8080ff"),Ie=Q("pbr-world-orm",pe.layout,pe.ormBitmaps,"#ffc000"),We=pe.emissiveCount>0?Q("pbr-world-emi",pe.layout,pe.emissiveBitmaps,"#000000"):P("pbr-world-emi-empty",0,0,0,255);if(k!==ve||ie!==j)return Me.destroy(),Ie.destroy(),We.destroy(),!1;j.worldPbr&&(j.worldPbr.normalTex.destroy(),j.worldPbr.ormTex.destroy(),j.worldPbr.emiTex.destroy()),j.worldPbrInfoBuf.destroy(),j.spritePbrInfoBuf.destroy();let Pt=fe("pbr-world-info",pe.layout.infoData);return j.worldPbr={manifestUrl:_,normalTex:Me,ormTex:Ie,emiTex:We},j.worldPbrInfoBuf=Pt,j.spritePbrInfoBuf=fe("pbr-sprite-info",Pe(j.worldTextures.length,ae.spriteSet?.infoData??null)),A(j),!0}let yt={get enabled(){return D},get status(){return V},get manifest(){return ue.manifest},async setEnabled(_){let k=++Ae;if(be=_,!_)return D=!1,V="off",Z.setUpscaled(!1),Oe(),!1;if(D&&V==="on"&&(!ie||ie.worldHdTex))return!0;V="loading",Oe();let j=await $();return k!==Ae||!be?!1:j?(ie&&!ie.worldHdTex&&await oe(ve),k!==Ae||!be?!1:(D=!0,V="on",Z.setUpscaled(!0),Oe(),!0)):(D=!1,V="error",Z.setUpscaled(!1),Oe(),!1)},toggle(){return this.setEnabled(!be)},onChange(_){return z.add(_),()=>{z.delete(_)}}},ht={get enabled(){return Y},get status(){return w},get activeManifestUrl(){return U},get manifest(){return U?se(U).loader.manifest:null},async setConfig(_){let k=++J;if(H=_.enabled,!_.enabled)return Y=!1,w="off",Z.setPbr(!1),le(),!0;let j=_.manifestUrl??Da,ae=U;if(U=j,Y&&w==="on"&&ae===j&&(!ie||ie.worldPbr?.manifestUrl===j))return!0;w="loading",le();let Te=await De(j);if(k!==J||!H)return!1;if(!Te)return Y=!1,w="error",Z.setPbr(!1),le(),!1;if(ie&&ie.worldPbr?.manifestUrl!==j){let Me=await ot(j,ve);if(k!==J||!H)return!1;if(!Me)return Y=!1,w="error",Z.setPbr(!1),le(),!1}else ie&&(ie.spritePbrInfoBuf.destroy(),ie.spritePbrInfoBuf=fe("pbr-sprite-info",Pe(ie.worldTextures.length,se(j).spriteSet?.infoData??null)),A(ie));let pe=se(j).hudSet;return pe&&Z.setPbrAtlas(pe.normalTex,pe.ormTex,pe.emiTex,pe.infoData),Y=!0,w="on",Z.setPbr(!0),le(),!0},onChange(_){return ce.add(_),()=>{ce.delete(_)}}},Ee=i.createBuffer({label:"sprite-instances",size:1024*_o,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),Ue=new ArrayBuffer(16),Ze=new Float32Array(Ue,0,3),Ge=new Uint32Array(Ue,12,1),ke=null,ft=null,Yt=null,re=null,mt=null,ct=null,Je=0,dt=0,Xt=0,tn=0,nn=1,rn=1,ie=null,dn=null,Re=null;function nr(){let _=Math.min(window.devicePixelRatio,2);if(Je=e.width=Math.max(1,Math.floor(e.clientWidth*_)),dt=e.height=Math.max(1,Math.floor(e.clientHeight*_)),ke?.destroy(),ke=i.createTexture({size:[Je,dt],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),ft?.destroy(),ft=i.createTexture({label:"fuzz-bg",size:[Je,dt],format:c,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),Yt=i.createBindGroup({layout:y.fuzzLayout,entries:[{binding:0,resource:ft.createView()}]}),h.resize(Je,dt),m){re?.destroy(),mt?.destroy(),ct?.destroy();let k=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;re=i.createTexture({size:[Je,dt],format:c,usage:k|GPUTextureUsage.COPY_SRC}),mt=i.createTexture({size:[Je,dt],format:W4,usage:k}),ct=i.createTexture({size:[Je,dt],format:S8,usage:k}),m.setInputs(re.createView(),mt.createView(),ct.createView())}}function Zr(_,k){ve++,ie&&(ie.atlas.texture.destroy(),ie.atlas.sizes.destroy(),ie.vbo.destroy(),ie.skyVbo.destroy(),ie.sectorLightBuf.destroy(),ie.texTransBuf.destroy(),ie.worldHdTex?.destroy(),ie.worldHdInfoBuf.destroy(),ie.spriteHdInfoBuf.destroy(),ie.worldPbr&&(ie.worldPbr.normalTex.destroy(),ie.worldPbr.ormTex.destroy(),ie.worldPbr.emiTex.destroy()),ie.worldPbrInfoBuf.destroy(),ie.spritePbrInfoBuf.destroy());let j=new Map;for(let xt=0;xt<E.length;xt++)j.set(E[xt].name,_.textures.length+xt);let ae=U0(i,[..._.textures,...E]),Te=Math.max(16,Math.ceil(_.vertices.byteLength*1.5)),pe=i.createBuffer({label:"level",size:Te,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});_.vertices.byteLength>0&&i.queue.writeBuffer(pe,0,_.vertices);let Me=Math.max(16,Math.ceil(_.skyVertices.byteLength*1.5)),Ie=i.createBuffer({label:"level-sky",size:Me,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});_.skyVertices.byteLength>0&&i.queue.writeBuffer(Ie,0,_.skyVertices);let We=i.createBuffer({label:"sector-light",size:Math.max(16,k*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),Pt=new Uint32Array(_.textures.length);for(let xt=0;xt<Pt.length;xt++)Pt[xt]=xt;let pt=i.createBuffer({label:"tex-translation",size:Math.max(16,Pt.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});i.queue.writeBuffer(pt,0,Pt);let kt=fe("hd-world-info",Kr(_.textures.length)),ar=fe("hd-sprite-info",Pe(_.textures.length,he)),ut=U?se(U).spriteSet?.infoData??null:null,ji=fe("pbr-world-info",Kr(_.textures.length)),Ki=fe("pbr-sprite-info",Pe(_.textures.length,ut));if(ie={atlas:ae,vbo:pe,vboCapacity:Te,count:_.count,skyVbo:Ie,skyVboCapacity:Me,skyCount:_.skyCount,sectorLightBuf:We,texTransBuf:pt,bindGroup:null,skyBindGroup:null,spriteBindGroup:null,spriteLayer:j,worldTextures:_.textures,skyLayer:_.skyLayer,worldHdTex:null,worldHdInfoBuf:kt,spriteHdInfoBuf:ar,worldPbr:null,worldPbrInfoBuf:ji,spritePbrInfoBuf:Ki},A(ie),be){let xt=ve;$().then(Fn=>{Fn&&be&&xt===ve&&oe(xt)})}if(H&&U){let xt=ve,Fn=U;De(Fn).then(Wr=>{Wr&&H&&U===Fn&&xt===ve&&ot(Fn,xt)})}console.log(`${_.count/3} tris, ${ae.layerCount} layers, ${aa().length} thinkers`)}function rr(_){ie&&(_.vertices.byteLength>ie.vboCapacity&&(ie.vboCapacity=Math.max(16,Math.ceil(_.vertices.byteLength*1.5)),ie.vbo.destroy(),ie.vbo=i.createBuffer({label:"level",size:ie.vboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),_.vertices.byteLength>0&&i.queue.writeBuffer(ie.vbo,0,_.vertices),ie.count=_.count,_.skyVertices.byteLength>ie.skyVboCapacity&&(ie.skyVboCapacity=Math.max(16,Math.ceil(_.skyVertices.byteLength*1.5)),ie.skyVbo.destroy(),ie.skyVbo=i.createBuffer({label:"level-sky",size:ie.skyVboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),_.skyVertices.byteLength>0&&i.queue.writeBuffer(ie.skyVbo,0,_.skyVertices),ie.skyCount=_.skyCount)}let To={get active(){return d.active},get followMode(){return d.followMode},toggle:()=>d.toggle(),stop:()=>d.stop(),resetLevel:()=>d.resetLevel(),key:(_,k,j)=>d.key(_,k,j),clearHeldKeys:()=>d.clearHeldKeys(),tick:()=>d.tick(),cheatCycle:()=>d.cheatCycle(),consumeMessage:()=>d.consumeMessage(),prepare:(_,k,j,ae,Te,pe,Me,Ie)=>d.prepare(_,k,j,ae,Te,pe,Me,Ie),hudQuads:(_,k,j)=>d.hudQuads(_,k,j)};nr();let Na=0,wo=0,b=Je,ee=dt,Se=1,St=1;return{clipZeroToOne:!0,patchOf:Z.patchOf,get width(){return Je},get height(){return dt},automap:To,postProcess:m??void 0,upscaled:yt,pbr:ht,setPbrLighting(_,k,j,ae,Te,pe=0,Me=.8,Ie=0){B[0]=_[0],B[1]=_[1],B[2]=_[2],B[3]=1;let We=Math.min(ae,Rt);B[4]=We,B[5]=Te,B[6]=Y?1:0,B[7]=0,We>0&&(B.set(k.subarray(0,We*4),8),B.set(j.subarray(0,We*4),8+Rt*4)),i.queue.writeBuffer(R,0,B),Z.setPbr(Y,pe,Me,Ie,Te)},spriteLayerOf:_=>ie?.spriteLayer.get(_),resize:nr,setLevel:Zr,updateGeometry:rr,setGamma:_=>p.setGamma(_),setViewRect(_,k,j,ae){if(!Re||Je<=0||dt<=0)return;let Te=Je*Se,pe=dt*St,Me=(Je-Te)*.5,Ie=(dt-pe)*.5,We=Math.max(0,Math.min(Je-1,Math.round(Me+_/320*Te))),Pt=Math.max(0,Math.min(dt-1,Math.round(Ie+k/200*pe))),pt=Math.max(We+1,Math.min(Je,Math.round(Me+(_+j)/320*Te))),kt=Math.max(Pt+1,Math.min(dt,Math.round(Ie+(k+ae)/200*pe)));Xt=We,tn=Pt,nn=pt-We,rn=kt-Pt,Re.setViewport(Xt,tn,nn,rn,0,1),Re.setScissorRect(Xt,tn,nn,rn)},resetViewRect(){!Re||Je<=0||dt<=0||(Xt=Na,tn=wo,nn=b,rn=ee,Re.setViewport(0,0,Je,dt,0,1),Re.setScissorRect(0,0,Je,dt))},isMelting:()=>h.melting(),requestWipe:()=>h.request(),beginFrame(_){dn=i.createCommandEncoder(),h.capture(dn);let k=_?{r:1,g:0,b:1,a:1}:{r:0,g:0,b:0,a:1},j=m?[{view:re.createView(),clearValue:k,loadOp:"clear",storeOp:"store"},{view:mt.createView(),clearValue:h8,loadOp:"clear",storeOp:"store"},{view:ct.createView(),clearValue:g8,loadOp:"clear",storeOp:"store"}]:[{view:h.sceneView(),clearValue:k,loadOp:"clear",storeOp:"store"}];Re=dn.beginRenderPass({colorAttachments:j,depthStencilAttachment:{view:ke.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}})},setViewport(_,k,j,ae,Te,pe,Me){Xt=_,tn=k,nn=j,rn=ae,Na=_,wo=k,b=j,ee=ae,Se=Te,St=pe,Z.setGlobals(Te,pe,Me)},hudBeginFrame:()=>Z.beginFrame(),drawSky(_,k,j,ae,Te,pe,Me,Ie){F4(i,g,_,k,ae,Te,pe,Xt,tn,nn,rn,Me,Ie,D),Re.setViewport(Xt,tn,nn,rn,0,1),Re.setBindGroup(0,ie.skyBindGroup),ie.skyCount>0&&(Re.setPipeline(g.polyPipeline),Re.setVertexBuffer(0,ie.skyVbo),Re.draw(ie.skyCount)),Re.setPipeline(g.bgPipeline),Re.draw(3)},drawWorld(_,k,j,ae,Te,pe){I4(i,u,_,k,j,ae,D,Y,!!m?.isWaterPbrEnabled()),i.queue.writeBuffer(ie.sectorLightBuf,0,Te),i.queue.writeBuffer(ie.texTransBuf,0,pe),Re.setViewport(Xt,tn,nn,rn,0,1),Re.setPipeline(u.pipeline),Re.setBindGroup(0,ie.bindGroup),Re.setVertexBuffer(0,ie.vbo),Re.draw(ie.count)},drawSprites(_,k,j,ae,Te){let pe=k+j;if(!(pe<=0)&&(Ze.set(ae,0),Ge[0]=Te>>>0,i.queue.writeBuffer(y.camera,0,Ue),i.queue.writeBuffer(Ee,0,_,0,pe*(_o/4)),Re.setViewport(Xt,tn,nn,rn,0,1),k>0&&(Re.setPipeline(y.pipeline),Re.setBindGroup(0,ie.spriteBindGroup),Re.setVertexBuffer(0,Ee),Re.draw(6,k)),j>0)){Re.end();let Me=m?re:h.sceneTexture();dn.copyTextureToTexture({texture:Me},{texture:ft},[Je,dt]);let Ie=m?[{view:re.createView(),loadOp:"load",storeOp:"store"},{view:mt.createView(),loadOp:"load",storeOp:"store"},{view:ct.createView(),loadOp:"load",storeOp:"store"}]:[{view:h.sceneView(),loadOp:"load",storeOp:"store"}];Re=dn.beginRenderPass({colorAttachments:Ie,depthStencilAttachment:{view:ke.createView(),depthLoadOp:"load",depthStoreOp:"store"}}),Re.setViewport(Xt,tn,nn,rn,0,1),Re.setPipeline(y.fuzzPipeline),Re.setBindGroup(0,ie.spriteBindGroup),Re.setBindGroup(1,Yt),Re.setVertexBuffer(0,Ee,k*_o),Re.draw(6,j)}},drawAutomap:()=>{Re.setViewport(Xt,tn,nn,rn,0,1),d.draw(Re)},drawHud:(_,k)=>{Re.setViewport(0,0,Je,dt,0,1),Z.draw(Re,_,k)},present(_){Re.end(),m&&m.render(dn,h.sceneView(),Je,dt,_),h.present(dn,l.getCurrentTexture().createView(),_),i.queue.submit([dn.finish()]),Re=null,dn=null}}}var z4={name:"none",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    return iColor0(fragCoord / U.iResolution.xy);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    c = texture2D(iChannel0, fc / iResolution.xy);
  }`},j4={name:"normals",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    return vec4f(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    c = vec4(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`},K4={name:"depth",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let z = pow(iDepth01(fragCoord / U.iResolution.xy), 0.25);
    return vec4f(vec3f(1.0 - z), 1.0); // near = white, far = black
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    float z = pow(iDepth01(fc / iResolution.xy), 0.25);
    c = vec4(vec3(1.0 - z), 1.0);
  }`},Y4={name:"uvs",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let suv = iUV0(uv);
    let g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));  // grid lines
    return vec4f(max(vec3f(suv, 0.0), vec3f(g)), 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 suv = iUV0(uv);
    float g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));
    c = vec4(max(vec3(suv, 0.0), vec3(g)), 1.0);
  }`},X4={name:"outline",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},q4={name:"depth of field",scope:"screen",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},$4={name:"Sketch",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`};var Q4={name:"blueprint",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},J4={name:"crt",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},e5={name:"vhs",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},t5={name:"halftone",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},n5={name:"grayscale",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let l = dot(iColor0(fragCoord / U.iResolution.xy).rgb, vec3f(0.299, 0.587, 0.114));
  return vec4f(vec3f(pow(l, 0.8)), 1.0);                                  // whites wash out
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float l = dot(texture2D(iChannel0, fc / iResolution.xy).rgb, vec3(0.299, 0.587, 0.114));
  col = vec4(vec3(pow(l, 0.8)), 1.0);
}`},r5={name:"posterize",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let n = 5.0;
  return vec4f(floor(iColor0(fragCoord / U.iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float n = 5.0;
  col = vec4(floor(texture2D(iChannel0, fc / iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`},a5={name:"pixelate",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let px = 6.0;
  return vec4f(iColor0((floor(fragCoord / px) + 0.5) * px / U.iResolution.xy).rgb, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float px = 6.0;
  col = vec4(texture2D(iChannel0, (floor(fc / px) + 0.5) * px / iResolution.xy).rgb, 1.0);
}`};var o5={name:"MattiasCRT",scope:"screen",author:"Mattias",authorUrl:"https://www.shadertoy.com/user/Mattias",src:"https://www.shadertoy.com/view/Ms23DR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var i5={name:"Distorted TV",scope:"screen",author:"ehj1",authorUrl:"https://www.shadertoy.com/user/ehj1",src:"https://www.shadertoy.com/view/ldXGW4",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var s5={name:"VCR distortion",scope:"screen",author:"ryk",authorUrl:"https://www.shadertoy.com/user/ryk",src:"https://www.shadertoy.com/view/ldjGzV",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var l5={name:"Old TV effect",scope:"screen",author:"mackycheese21",authorUrl:"https://www.shadertoy.com/user/mackycheese21",src:"https://www.shadertoy.com/view/XldcDf",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var c5={name:"glitch2",scope:"screen",author:"Coolok",authorUrl:"https://www.shadertoy.com/user/Coolok",src:"https://www.shadertoy.com/view/4dXBW2",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var u5={name:"There's a bug in the TV",scope:"screen",author:"thiagoborn",authorUrl:"https://www.shadertoy.com/user/thiagoborn",src:"https://www.shadertoy.com/view/WsBGRW",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var f5={name:"LED Display",scope:"screen",author:"CloneDeath",authorUrl:"https://www.shadertoy.com/user/CloneDeath",src:"https://www.shadertoy.com/view/lsSSD1",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var m5={name:"Gameboy Classic",scope:"screen",author:"jilski",authorUrl:"https://www.shadertoy.com/user/jilski",src:"https://www.shadertoy.com/view/MdyfDR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var d5={name:"CMYK Halftone",scope:"screen",author:"tsone",authorUrl:"https://www.shadertoy.com/user/tsone",src:"https://www.shadertoy.com/view/Mdf3Dn",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var p5=`
    0x3Cu,0x66u,0x6Eu,0x76u,0x66u,0x66u,0x3Cu,0x00u,
    0x18u,0x38u,0x18u,0x18u,0x18u,0x18u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x0Cu,0x18u,0x30u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x1Cu,0x06u,0x66u,0x3Cu,0x00u,
    0x0Cu,0x1Cu,0x3Cu,0x6Cu,0x7Eu,0x0Cu,0x0Cu,0x00u,
    0x7Eu,0x60u,0x7Cu,0x06u,0x06u,0x66u,0x3Cu,0x00u,
    0x1Cu,0x30u,0x60u,0x7Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x7Eu,0x06u,0x0Cu,0x18u,0x30u,0x30u,0x30u,0x00u,
    0x3Cu,0x66u,0x66u,0x3Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x3Cu,0x66u,0x66u,0x3Eu,0x06u,0x0Cu,0x38u,0x00u`,h5={name:"matrix",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
fn mHash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn mLuma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
fn mGlyphBit(g: i32, gx: i32, gy: i32) -> f32 {
  var rows = array<u32, 80>(${p5});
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
  uint rows[80] = uint[80](${p5});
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
}`};var S5={name:"crosshatch",scope:"surface",defaultOnOverlay:!1,author:"thespite (Jaume Sanchez Elias)",authorUrl:"https://spite.github.io/sketch/",src:"https://github.com/spite/sketch/tree/master/cross-hatch-viii",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var g5={name:"chtest",scope:"surface",author:"Claude",hidden:!0,wgsl:`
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
}`};var x5={name:"Sprite ID",scope:"surface",author:"Claude",wgsl:`fn sidTint(id: f32) -> vec3f {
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
  }`};var b5={name:"Surface ID",scope:"surface",author:"Claude",wgsl:`fn surfTint(kind: f32) -> vec3f {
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
  }`};var v5={name:"materials",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`${f0}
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
}`,glsl:`${m0}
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
}`};var _5={name:"chrome",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var y5={name:"SSAO",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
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
}`};var P5={name:"1-bit",scope:"surface",author:"Claude",wgsl:`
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
}`};var Ca=[z4,j4,K4,Y4,X4,q4,$4,Q4,J4,e5,t5,n5,r5,a5,o5,i5,s5,l5,c5,u5,f5,m5,d5,h5,S5,x5,b5,v5,_5,y5,P5,g5];var b8=["noiseRGBA","noiseValue","blueNoise","crosshatch"],T5=b8.length,Ce=1024;function v8(e){let t=e>>>0;return()=>{t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}var A5=e=>e*e*(3-2*e);function _8(e){let t=new Uint8Array(Ce*Ce*4);for(let n=0;n<t.length;n++)t[n]=e()*256|0;return t}function y8(e){let n=new Float32Array(16384);for(let o=0;o<n.length;o++)n[o]=e();let r=new Uint8Array(Ce*Ce*4),a=128/Ce;for(let o=0;o<Ce;o++)for(let i=0;i<Ce;i++){let s=i*a,l=o*a,c=Math.floor(s)%128,f=Math.floor(l)%128,m=(c+1)%128,h=(f+1)%128,d=A5(s-Math.floor(s)),p=A5(l-Math.floor(l)),x=n[f*128+c],S=n[f*128+m],u=n[h*128+c],g=n[h*128+m],v=((x*(1-d)+S*d)*(1-p)+(u*(1-d)+g*d)*p)*255|0,E=(o*Ce+i)*4;r[E]=v,r[E+1]=v,r[E+2]=v,r[E+3]=255}return r}function P8(e){let t=new Float32Array(Ce*Ce);for(let s=0;s<t.length;s++)t[s]=e();let n=3,r=1/(2*n+1),a=new Float32Array(Ce*Ce),o=new Float32Array(Ce*Ce);for(let s=0;s<Ce;s++){let l=0;for(let c=-n;c<=n;c++)l+=t[s*Ce+(c+Ce)%Ce];for(let c=0;c<Ce;c++)a[s*Ce+c]=l*r,l+=t[s*Ce+(c+n+1)%Ce]-t[s*Ce+(c-n+Ce)%Ce]}for(let s=0;s<Ce;s++){let l=0;for(let c=-n;c<=n;c++)l+=a[(c+Ce)%Ce*Ce+s];for(let c=0;c<Ce;c++)o[c*Ce+s]=l*r,l+=a[(c+n+1)%Ce*Ce+s]-a[(c-n+Ce)%Ce*Ce+s]}let i=new Uint8Array(Ce*Ce*4);for(let s=0;s<Ce*Ce;s++){let l=t[s]-o[s]+.5;l=l<0?0:l>1?1:l;let c=l*255|0,f=s*4;i[f]=c,i[f+1]=c,i[f+2]=c,i[f+3]=255}return i}function A8(){let n=[{c:Math.cos(.785398),s:Math.sin(.785398),sp:8,th:1.3,t:.85},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:8,th:1.3,t:.6},{c:Math.cos(.785398),s:Math.sin(.785398),sp:4,th:1,t:.4},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:4,th:1,t:.2}],r=new Uint8Array(Ce*Ce*4);for(let a=0;a<Ce;a++)for(let o=0;o<Ce;o++){let i=0;for(let c of n){let f=(o*c.c+a*c.s)%c.sp;f<0&&(f+=c.sp),f<c.th&&(i=Math.max(i,c.t))}let s=i*255|0,l=(a*Ce+o)*4;r[l]=s,r[l+1]=s,r[l+2]=s,r[l+3]=255}return r}function w5(){let e=v8(2654435769);return[_8(e),y8(e),P8(e),A8()]}function M5(e,t){let n=[e],r=e,a=t;for(;a>1;){let o=a>>1,i=new Uint8Array(o*o*4);for(let s=0;s<o;s++)for(let l=0;l<o;l++){let c=(s*o+l)*4;for(let f=0;f<4;f++){let m=r[(2*s*a+2*l)*4+f],h=r[(2*s*a+2*l+1)*4+f],d=r[((2*s+1)*a+2*l)*4+f],p=r[((2*s+1)*a+2*l+1)*4+f];i[c+f]=m+h+d+p+2>>2}}n.push(i),r=i,a=o}return n}var T8={mips:"2d",layers:"array",faces:"cube",slices:"3d"};function v0(e){let t=[],n=[],r=[];e.split(`
`).forEach((o,i)=>{let s=o.match(/^\s*\/\/ ?(.*?)\s*$/);s&&r.push({text:s[1],line:i+1})});let a=o=>{let i=o.match(/^\[(.*)\]$/);return i?i[1].split(",").map(s=>s.trim()).filter(Boolean):null};for(let o=0;o<r.length;o++){let i=r[o].text.match(/^iChannel(\d+):\s*(.*)$/);if(!i)continue;let s=Number(i[1]),l=i[2].trim(),c=r[o].line;if(s===0){n.push({line:c,message:"iChannel0 is the scene colour; user channels start at iChannel1"});continue}if(l&&!l.startsWith("#")){t.push({index:s,kind:"2d",urls:[l.replace(/\s+#.*$/,"")],explicitMips:!1,line:c});continue}let f=o+1<r.length?r[o+1].text.match(/^\s+(mips|layers|faces|slices):\s*(.*)$/):null;if(!f){n.push({line:c,message:`iChannel${s}: expected a url, or mips/layers/faces/slices`});continue}let m=T8[f[1]],h=f[1]==="mips",d=[],p=a(f[2].trim());if(p)d=p,o+=1;else for(o+=1;o+1<r.length&&/^\s+-\s+/.test(r[o+1].text);)d.push(r[o+1].text.replace(/^\s+-\s+/,"").replace(/\s+#.*$/,"").trim()),o+=1;if(d.length===0){n.push({line:c,message:`iChannel${s}: ${f[1]} list is empty`});continue}if(m==="cube"&&d.length!==6){n.push({line:c,message:`iChannel${s}: a cube map needs exactly 6 faces, got ${d.length}`});continue}t.push({index:s,kind:m,urls:d,explicitMips:h,line:c})}return{specs:t,errors:n}}async function w8(e){let n=new OffscreenCanvas(e.width,e.height).getContext("2d");n.drawImage(e,0,0);let r=n.getImageData(0,0,e.width,e.height).data;return new Uint8Array(r.buffer.slice(0))}async function _0(e){let t=await Promise.all(e.urls.map(async o=>{let i;try{i=await fetch(o)}catch{throw new Error(`iChannel${e.index}: cannot fetch ${o}`)}if(!i.ok)throw new Error(`iChannel${e.index}: ${o} -> HTTP ${i.status}`);try{return await createImageBitmap(await i.blob())}catch{throw new Error(`iChannel${e.index}: ${o} is not a decodable image`)}})),n=t[0].width,r=t[0].height;if(e.kind==="cube"&&n!==r)throw new Error(`iChannel${e.index}: cube faces must be square (${n}x${r})`);if(e.explicitMips)for(let o=1;o<t.length;o++){let i=Math.max(1,n>>o),s=Math.max(1,r>>o);if(t[o].width!==i||t[o].height!==s)throw new Error(`iChannel${e.index}: mip ${o} must be ${i}x${s}, got ${t[o].width}x${t[o].height}`)}else if(e.kind!=="2d"){for(let o=1;o<t.length;o++)if(t[o].width!==n||t[o].height!==r)throw new Error(`iChannel${e.index}: all ${e.kind} images must be ${n}x${r}, image ${o} is ${t[o].width}x${t[o].height}`)}let a=await Promise.all(t.map(w8));return{spec:e,width:n,height:r,images:a}}function y0(e,t,n){let r=[{data:e,w:t,h:n}],a=e,o=t,i=n;for(;o>1||i>1;){let s=Math.max(1,o>>1),l=Math.max(1,i>>1),c=new Uint8Array(s*l*4);for(let f=0;f<l;f++)for(let m=0;m<s;m++){let h=Math.min(2*m,o-1),d=Math.min(2*m+1,o-1),p=Math.min(2*f,i-1),x=Math.min(2*f+1,i-1),S=(f*s+m)*4;for(let u=0;u<4;u++){let g=a[(p*o+h)*4+u],y=a[(p*o+d)*4+u],v=a[(x*o+h)*4+u],E=a[(x*o+d)*4+u];c[S+u]=g+y+v+E+2>>2}}r.push({data:c,w:s,h:l}),a=c,o=s,i=l}return r}var yo={"2d":{wgsl:"texture_2d<f32>",glsl:"sampler2D",view:"2d",glTarget:"TEXTURE_2D"},array:{wgsl:"texture_2d_array<f32>",glsl:"sampler2DArray",view:"2d-array",glTarget:"TEXTURE_2D_ARRAY"},cube:{wgsl:"texture_cube<f32>",glsl:"samplerCube",view:"cube",glTarget:"TEXTURE_CUBE_MAP"},"3d":{wgsl:"texture_3d<f32>",glsl:"highp sampler3D",view:"3d",glTarget:"TEXTURE_3D"}};var P0=`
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
`,E5=`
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
`,M8=128,L5=12,C5=P0.split(`
`).length-1;function N5(e,t){let n=GPUShaderStage.FRAGMENT,r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),a=[{binding:0,visibility:n,sampler:{type:"filtering"}},{binding:1,visibility:n,texture:{sampleType:"float"}},{binding:2,visibility:n,texture:{sampleType:"float"}},{binding:3,visibility:n,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:4,visibility:n,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:n,sampler:{type:"filtering"}},{binding:6,visibility:n,sampler:{type:"filtering"}},{binding:7,visibility:n,texture:{sampleType:"uint"}}],o=e.createSampler({magFilter:"linear",minFilter:"linear"}),i=e.createBuffer({size:L5*r,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new ArrayBuffer(L5*r),l=new Float32Array(s),c=new Uint32Array(s),f=Math.log2(1024)+1,m=e.createTexture({size:[1024,1024,T5],format:"rgba8unorm",mipLevelCount:f,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});w5().forEach((w,U)=>{M5(w,1024).forEach((J,ce)=>{let ve=1024>>ce;e.queue.writeTexture({texture:m,mipLevel:ce,origin:{x:0,y:0,z:U}},J,{bytesPerRow:ve*4,rowsPerImage:ve},{width:ve,height:ve,depthOrArrayLayers:1})})});let h=m.createView({dimension:"2d-array"}),d=e.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),p=w=>{let U=w==="cube"?6:1,J=e.createTexture({size:[1,1,U],dimension:w==="3d"?"3d":"2d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let ce=0;ce<U;ce++)e.queue.writeTexture({texture:J,origin:{x:0,y:0,z:ce}},new Uint8Array([0,0,0,255]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1,depthOrArrayLayers:1});return J.createView({dimension:yo[w].view})},x={"2d":p("2d"),array:p("array"),cube:p("cube"),"3d":p("3d")},S=w=>{let U=w.spec.kind,{width:J,height:ce,images:ve}=w,se=U==="2d"?1:ve.length,Oe=U==="3d"?1:U==="2d"&&w.spec.explicitMips?ve.length:Math.floor(Math.log2(Math.max(J,ce)))+1,le=e.createTexture({size:[J,ce,se],dimension:U==="3d"?"3d":"2d",format:"rgba8unorm",mipLevelCount:Oe,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),Pe=(A,$,oe,De,ot)=>e.queue.writeTexture({texture:le,mipLevel:De,origin:{x:0,y:0,z:ot}},A,{bytesPerRow:$*4,rowsPerImage:oe},{width:$,height:oe,depthOrArrayLayers:1});return U==="2d"&&w.spec.explicitMips?ve.forEach((A,$)=>Pe(A,Math.max(1,J>>$),Math.max(1,ce>>$),$,0)):U==="2d"?y0(ve[0],J,ce).forEach((A,$)=>Pe(A.data,A.w,A.h,$,0)):U==="3d"?ve.forEach((A,$)=>Pe(A,J,ce,0,$)):ve.forEach((A,$)=>y0(A,J,ce).forEach((oe,De)=>Pe(oe.data,oe.w,oe.h,De,$))),le.createView({dimension:yo[U].view})},u=w=>w.map((U,J)=>`@group(0) @binding(${8+J}) var iChannel${U.index}: ${yo[U.kind].wgsl};`).join(`
`),g=w=>e.createBindGroupLayout({entries:[...a,...w.map((U,J)=>({binding:8+J,visibility:n,texture:{sampleType:"float",viewDimension:yo[U.kind].view}}))]}),y=(w,U,J,ce)=>{let ve=e.createShaderModule({label:ce,code:P0+(U.length?u(U)+`
`:"")+w+E5});return e.createRenderPipeline({label:ce,layout:e.createPipelineLayout({bindGroupLayouts:[J]}),vertex:{module:ve,entryPoint:"vs"},fragment:{module:ve,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}})},v=w=>{let U=w===Ma?w4:Ca.find(Oe=>Oe.name===w)??Ca[0],{specs:J,errors:ce}=v0(U.wgsl),ve=g(J),se={pipeline:y(U.wgsl,J,ve,`pp-${U.name}`),layout:ve,channels:[],headerLines:C5,parseErrs:ce,sceneBind:null,scratchBind:null};return se.channels=J.map(Oe=>{let le={spec:Oe,view:null,load:Promise.resolve()};return le.load=_0(Oe).then(Pe=>{le.view=S(Pe),se.sceneBind=null,se.scratchBind=null}).catch(Pe=>{le.error=Pe.message,console.warn(Pe.message)}),le}),se},E=Ca.map(w=>({name:w.name,scope:w.scope,defaultOnOverlay:w.defaultOnOverlay,author:w.author,authorUrl:w.authorUrl,src:w.src,license:w.license,licenseUrl:w.licenseUrl,hidden:w.hidden})),G=null,Z=null,C=null,P=null,M=null,F=0,L=0,ne=new Map,R=w=>{if(w===ln&&ue)return ue;let U=ne.get(w);return U||(U=v(w),ne.set(w,U)),U};R(_e);let B=br(),Q=_e,fe="surface",ue=null,de=null,he=l0,Ne=new Set,xe=0,be=0,D=new Float32Array([0,0,0,0]),V=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),Ae=w=>{let U=J=>{w==="all"&&(J.sceneBind=null),J.scratchBind=null};for(let J of ne.values())U(J);ue&&U(ue)},z=(w,U)=>e.createBindGroup({layout:w.layout,entries:[{binding:0,resource:o},{binding:1,resource:U},{binding:2,resource:Z},{binding:3,resource:{buffer:i,offset:0,size:M8}},{binding:4,resource:h},{binding:5,resource:d},{binding:6,resource:d},{binding:7,resource:C},...w.channels.map((J,ce)=>({binding:8+ce,resource:J.view??x[J.spec.kind]}))]}),X=(w,U)=>!G||!Z||!C?null:U==="scratch"?M?(w.scratchBind||(w.scratchBind=z(w,M)),w.scratchBind):null:(w.sceneBind||(w.sceneBind=z(w,G)),w.sceneBind),H=(w,U)=>{P&&F===w&&L===U||(P?.destroy(),P=e.createTexture({size:[w,U],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),M=P.createView(),F=w,L=U,Ae("scratch"))},Y=()=>{for(let w of u0(B,de,he))R(w.effect)};return{effects:E,language:"wgsl",current:()=>de?ln:wa(B,Q),setEffect(w){let U=E.find(J=>J.name===w);U&&(de=null,B=r0(w,E),Q=w,fe=vo(U)?"screen":"surface",Y())},getFilterConfig:()=>bo(B),setFilterConfig(w){de=null,B=t0(w,E),Q=wa(B,Q),fe=B.screen===Q&&Q!==_e?"screen":"surface",Y()},setScreenEffect(w){de=null,B=p4(B,w,E),fe="screen",Q=w===_e?wa(B):B.screen,Y()},setObjectEffect(w,U){de=null,B=h4(B,w,U,E),fe="surface",Q=U===_e?wa(B):B.objects[w],Y()},setAllObjectEffects(w){de=null,B=n0(B,w,E),fe="surface",Q=w===_e?wa(B):w,Y()},resetFilters(){de=null,B=br(),Q=_e,fe="surface",Y()},isWaterPbrEnabled:()=>he,setWaterPbrEnabled(w){let U=!!w,J=U!==he;if(he=U,Y(),J)for(let ce of Ne)ce(he)},onWaterPbrChange(w){return Ne.add(w),()=>{Ne.delete(w)}},setMouse(w,U,J){D[0]=w,D[1]=U,D[2]=J?1:0},setCamera(w,U,J,ce,ve,se,Oe=0,le=1){V[0]=w[0],V[1]=w[1],V[2]=w[2],V[3]=U[0],V[4]=U[1],V[5]=U[2],V[6]=J[0],V[7]=J[1],V[8]=J[2],V[9]=ce[0],V[10]=ce[1],V[11]=ce[2],V[12]=ve,V[13]=se,V[14]=Oe,V[15]=le},sourceOf:w=>(Ca.find(U=>U.name===w)?.wgsl??Ca[0].wgsl).trim(),async setCustomSource(w){let{specs:U,errors:J}=v0(w),ce=C5+(U.length?u(U).split(`
`).length:0),ve=g(U);e.pushErrorScope("validation");let se=e.createShaderModule({code:P0+(U.length?u(U)+`
`:"")+w+E5}),Oe=e.createRenderPipeline({layout:e.createPipelineLayout({bindGroupLayouts:[ve]}),vertex:{module:se,entryPoint:"vs"},fragment:{module:se,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),le=await e.popErrorScope(),Pe=(await se.getCompilationInfo()).messages.filter($=>$.type==="error").map($=>({line:Math.max(1,$.lineNum-ce),col:Math.max(1,$.linePos),message:$.message}));if(Pe.length)return Pe;if(le)return[{line:1,col:1,message:le.message}];let A={pipeline:Oe,layout:ve,channels:[],headerLines:ce,parseErrs:J,sceneBind:null,scratchBind:null};return A.channels=U.map($=>{let oe={spec:$,view:null,load:Promise.resolve()};return oe.load=_0($).then(De=>{oe.view=S(De),A.sceneBind=null,A.scratchBind=null}).catch(De=>{oe.error=De.message,console.warn(De.message)}),oe}),ue=A,de||(fe==="screen"&&B.screen!==_e?de={kind:"screen"}:fe==="surface"&&Q!==_e&&Q!==ln&&Object.values(B.objects).includes(Q)?de={kind:"surface",replaceEffect:Q}:de={kind:"all"}),Y(),await Promise.all(A.channels.map($=>$.load)),[...J.map($=>({line:$.line,col:1,message:$.message,kind:"resource"})),...A.channels.filter($=>$.error).map($=>({line:$.spec.line,col:1,message:$.error,kind:"resource"}))]},setInputs(w,U,J){G=w,Z=U,C=J,Ae("all")},render(w,U,J,ce,ve){xe+=ve/1e3,be+=1;let se=u0(B,de,he);se.some(Pe=>Pe.target==="scratch"||Pe.source==="scratch")&&H(J,ce);let Oe=r>>2;for(let Pe=0;Pe<se.length;Pe++){let A=Pe*Oe;l[A+0]=J,l[A+1]=ce,l[A+2]=1,l[A+3]=xe,l[A+4]=D[0],l[A+5]=D[1],l[A+6]=D[2],l[A+7]=0,l[A+8]=be,c[A+9]=se[Pe].waterPbrUniform,l[A+12]=V[0],l[A+13]=V[1],l[A+14]=V[2],l[A+15]=V[12],l[A+16]=V[3],l[A+17]=V[4],l[A+18]=V[5],l[A+19]=V[13],l[A+20]=V[6],l[A+21]=V[7],l[A+22]=V[8],c[A+23]=se[Pe].categoryMask>>>0,l[A+24]=V[9],l[A+25]=V[10],l[A+26]=V[11],c[A+27]=se[Pe].flags>>>0,l[A+28]=V[14],l[A+29]=V[15],l[A+30]=0,l[A+31]=0}e.queue.writeBuffer(i,0,s,0,se.length*r);let le=0;for(;le<se.length;){let Pe=se[le].target,A=Pe==="scratch"?M:U,$=w.beginRenderPass({colorAttachments:[{view:A,clearValue:{r:0,g:0,b:0,a:1},loadOp:se[le].loadOp,storeOp:"store"}]});for(;le<se.length&&se[le].target===Pe;){let oe=R(se[le].effect),De=X(oe,se[le].source);De&&($.setPipeline(oe.pipeline),$.setBindGroup(0,De,[le*r]),$.draw(3)),le++}$.end()}}}}function A0(e,t,n){e.textContent=t?n:"",e.href=t??"",e.style.display=t?"":"none"}function Ao(e,t,n={}){e.replaceChildren();for(let r of t){let a=document.createElement("option");a.value=r.name,a.textContent=r.name,e.appendChild(a)}if(n.includeMixedOption){let r=document.createElement("option");r.value=ln,r.textContent="custom (mixed)",r.hidden=!0,r.disabled=!0,e.appendChild(r)}}function E8(e){try{return v4(window.localStorage.getItem(Gi),e)}catch{return null}}function L8(e){try{i0(e)?window.localStorage.setItem(Gi,b4(e)):window.localStorage.removeItem(Gi)}catch{}}function C8(){try{return window.localStorage.getItem(Zi)}catch{return null}}function N8(e){try{e?window.localStorage.setItem(Zi,P4(!0)):window.localStorage.removeItem(Zi)}catch{}}function k8(e,t,n){e.replaceChildren();let r=document.createElement("div");r.className="fx-panel-header";let a=document.createElement("span");a.className="fx-panel-title",a.textContent="Graphical Filters";let o=document.createElement("div");o.className="fx-panel-actions";let i=document.createElement("button");i.type="button",i.id="fx-reset-btn",i.className="fx-btn fx-btn-reset",i.textContent="reset all";let s=document.createElement("button");s.type="button",s.id="fx-close-btn",s.className="fx-btn fx-btn-close",s.textContent="\xD7",s.setAttribute("aria-label","Close filter panel"),o.append(i,s),r.append(a,o),e.appendChild(r);let l=document.createElement("section");l.className="fx-section",l.dataset.fxSection="screen";let c=document.createElement("div");c.className="fx-section-header";let f=document.createElement("span");f.className="fx-section-title",f.textContent="Screen Effect";let m=document.createElement("span");m.className="fx-section-hint",m.textContent="whole viewport",c.append(f,m);let h=document.createElement("div");h.className="fx-row",h.dataset.fxTarget="screen";let d=document.createElement("label");d.className="fx-label",d.htmlFor="fx-select-screen",d.textContent="Display";let p=document.createElement("div");p.className="fx-controls";let x=document.createElement("select");x.id="fx-select-screen",x.className="fx-select",Ao(x,t),p.appendChild(x),h.append(d,p),l.append(c,h),e.appendChild(l);let S=document.createElement("section");S.className="fx-section",S.dataset.fxSection="objects";let u=document.createElement("div");u.className="fx-section-header";let g=document.createElement("span");g.className="fx-section-title",g.textContent="Per-Object / Surface Effects";let y=document.createElement("span");y.className="fx-section-hint",y.textContent="by draw category",u.append(g,y);let v=document.createElement("div");v.className="fx-row fx-row-preset",v.dataset.fxTarget="all";let E=document.createElement("label");E.className="fx-label",E.htmlFor="fx-select-all",E.textContent="All Surfaces";let G=document.createElement("div");G.className="fx-controls";let Z=document.createElement("select");Z.id="fx-select-all",Z.className="fx-select",Ao(Z,n,{includeMixedOption:!0}),G.appendChild(Z),v.append(E,G),S.append(u,v);let C=new Map,P=new Map,M;for(let F of c4){let L=document.createElement("div");L.className="fx-group",L.dataset.fxGroup=F.id;let ne=document.createElement("div");ne.className="fx-group-label",ne.textContent=F.label,L.appendChild(ne);for(let R of Bt){if(R.group!==F.id)continue;let B=document.createElement("div");B.className="fx-row",B.dataset.fxCategory=R.id;let Q=document.createElement("label");Q.className="fx-label",Q.htmlFor=`fx-cat-${R.id}`,Q.textContent=R.label;let fe=document.createElement("div");fe.className="fx-controls";let ue=document.createElement("select");if(ue.id=`fx-cat-${R.id}`,ue.className="fx-select",ue.dataset.fxCategory=R.id,Ao(ue,n),fe.appendChild(ue),B.append(Q,fe),L.appendChild(B),C.set(R.id,ue),P.set(R.id,B),R.id==="liquids"){let de=document.createElement("div");de.className="fx-row-extras",de.dataset.fxCategoryExtras="liquids";let he=document.createElement("label");he.className="fx-toggle",M=document.createElement("input"),M.type="checkbox",M.id="fx-water-pbr";let Ne=document.createElement("span");Ne.textContent="Realtime PBR",he.append(M,Ne);let xe=document.createElement("span");xe.textContent="off = classic flat",de.append(he,xe),L.appendChild(de)}}S.appendChild(L)}return e.appendChild(S),{root:e,resetBtn:i,closeBtn:s,screenSelect:x,screenRow:h,allSelect:Z,allRow:v,catSelects:C,catRows:P,waterPbrCheckbox:M}}function k5(e,t){let n=document.querySelector("#pp-screen"),r=document.querySelector("#pp"),a=document.querySelector("#filters-btn"),o=document.querySelector("#filters-badge"),i=document.querySelector("#filter-panel"),s=document.querySelector("#src"),l=document.querySelector("#author"),c=document.querySelector("#license"),f=new Map;for(let P of t.effects)f.set(P.name,P);let m=m4(t.effects),h=d4(t.effects);n&&Ao(n,m),Ao(r,h,{includeMixedOption:!0});let d=i?k8(i,m,h):null;function p(P){let M=f.get(P);A0(s,M?.src,"src"),A0(l,M?.authorUrl??(M?.author?"#":void 0),M?.author??""),A0(c,M?.licenseUrl??(M?.license?"#":void 0),M?.license??"")}function x(P,M){if(P){if(!Array.from(P.options).some(F=>F.value===M)){let F=document.createElement("option");F.value=M,F.textContent=M,F.hidden=!0,P.appendChild(F)}P.value=M}}function S(P,M){let F=x4(new URLSearchParams(location.search),P,t.effects);y4(F,M);let L=F.toString();history.replaceState(null,"",location.pathname+(L?`?${L}`:"")+location.hash)}function u(P={}){let M=t.getFilterConfig(),F=t.isWaterPbrEnabled(),L=a0(M,t.effects),R=o0(M)+(F&&M.objects.liquids===_e?1:0),B=i0(M)||F;if(x(n,M.screen),x(r,L),d){x(d.screenSelect,M.screen),d.screenRow.classList.toggle("is-active",M.screen!==_e),x(d.allSelect,L),d.allRow.classList.toggle("is-active",L!==_e);for(let Q of Bt){let fe=M.objects[Q.id];x(d.catSelects.get(Q.id)??null,fe);let ue=fe!==_e||Q.id==="liquids"&&F;d.catRows.get(Q.id)?.classList.toggle("is-active",ue)}d.waterPbrCheckbox.checked=F,d.resetBtn.disabled=!B}a&&a.classList.toggle("has-active",R>0),o&&(R>0?(o.textContent=String(R),o.hidden=!1):(o.textContent="0",o.hidden=!0)),p(t.current()),P.persist&&(L8(M),N8(F)),P.updateUrl&&S(M,F),P.notifyEditor&&window.dispatchEvent(new CustomEvent("pp-filter-change",{detail:{effect:t.current()}}))}let g=S4(location.search)?g4(location.search,t.effects):E8(t.effects)??br();t.setFilterConfig(g),t.setWaterPbrEnabled(A4(location.search,C8())),u(),t.onWaterPbrChange?.(()=>{u({persist:!0,updateUrl:!0})}),n?.addEventListener("change",()=>{t.setScreenEffect(n.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),r.addEventListener("change",()=>{r.value!==ln&&(t.setAllObjectEffects(r.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});function y(P){!d||!a||(d.root.hidden=!P,a.setAttribute("aria-expanded",P?"true":"false"),a.classList.toggle("is-open",P))}if(a?.addEventListener("click",()=>{d&&y(d.root.hidden)}),d){d.closeBtn.addEventListener("click",()=>{y(!1),e.focus()}),d.resetBtn.addEventListener("click",()=>{t.resetFilters(),t.setWaterPbrEnabled(!1),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),d.screenSelect.addEventListener("change",()=>{t.setScreenEffect(d.screenSelect.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),d.allSelect.addEventListener("change",()=>{d.allSelect.value!==ln&&(t.setAllObjectEffects(d.allSelect.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});for(let P of Bt){let M=d.catSelects.get(P.id);M.addEventListener("change",()=>{t.setObjectEffect(P.id,M.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()})}d.waterPbrCheckbox.addEventListener("change",()=>{t.setWaterPbrEnabled(d.waterPbrCheckbox.checked),u({persist:!0,updateUrl:!0})}),d.root.addEventListener("keydown",P=>{P.code==="Escape"&&(y(!1),e.focus()),P.stopPropagation()}),e.addEventListener("mousedown",()=>{d.root.hidden||y(!1)})}document.querySelector("#toolbar")?.addEventListener("keydown",P=>{let M=P.target;M&&(M.tagName==="SELECT"||M.tagName==="BUTTON"||M.tagName==="INPUT")&&P.stopPropagation()}),e.style.touchAction="none";let E=()=>Math.min(window.devicePixelRatio,2),G=!1,Z=P=>{let M=e.getBoundingClientRect();t.setMouse((P.clientX-M.left)*E(),(P.clientY-M.top)*E(),G)},C=P=>{G=!1,Z(P)};e.addEventListener("pointermove",Z),e.addEventListener("pointerdown",P=>{G=!0;try{e.setPointerCapture(P.pointerId)}catch{}Z(P)}),e.addEventListener("pointerup",C),e.addEventListener("pointercancel",C)}var R8="https://esm.sh/codemirror@6.0.1",I8="https://esm.sh/@codemirror/lint@6";async function O8(e){let t=new CompressionStream("deflate"),n=t.writable.getWriter();n.write(new TextEncoder().encode(e)),n.close();let r=new Uint8Array(await new Response(t.readable).arrayBuffer()),a="";for(let o of r)a+=String.fromCharCode(o);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}async function D8(e){let t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),n=new Uint8Array(t.length);for(let o=0;o<t.length;o++)n[o]=t.charCodeAt(o);let r=new DecompressionStream("deflate"),a=r.writable.getWriter();return a.write(n),a.close(),new Response(r.readable).text()}async function F8(e,t,n){try{let r=await import(R8),a=null;try{a=await import(I8)}catch(m){console.warn("CodeMirror lint addon unavailable",m)}let{EditorView:o,basicSetup:i}=r,s,l=o.updateListener.of(m=>{m.docChanged&&n(s.state.doc.toString())}),c=o.theme({"&":{height:"100%",fontSize:"12px",color:"#e6e6e6",backgroundColor:"#1e1e1e"},".cm-content":{caretColor:"#fff"},".cm-cursor":{borderLeftColor:"#fff"},".cm-scroller":{overflow:"auto",fontFamily:"monospace",lineHeight:"1.5"},".cm-gutters":{backgroundColor:"#181818",color:"#7a7a7a",border:"none"},".cm-activeLine":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-activeLineGutter":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-tooltip":{maxWidth:"90%",whiteSpace:"pre-wrap",wordBreak:"break-word"}},{dark:!0}),f=[i,c,l];try{s=new o({doc:t,extensions:a?[...f,a.lintGutter()]:f,parent:e})}catch(m){console.warn("lint extension incompatible; editor without inline markers",m),a=null,e.replaceChildren(),s=new o({doc:t,extensions:f,parent:e})}return{getText:()=>s.state.doc.toString(),setText:m=>s.dispatch({changes:{from:0,to:s.state.doc.length,insert:m}}),setErrors:m=>{if(a)try{let h=m.map(d=>{let p=Math.min(Math.max(1,d.line),s.state.doc.lines),x=s.state.doc.line(p);return{from:Math.min(x.from+Math.max(0,d.col-1),x.to),to:x.to,severity:"error",message:d.message}});s.dispatch(a.setDiagnostics(s.state,h))}catch(h){console.warn("lint dispatch failed",h)}}}}catch(r){console.warn("CodeMirror failed to load; using a plain textarea",r);let a=document.createElement("textarea");return a.spellcheck=!1,a.value=t,a.style.cssText="width:100%;height:100%;box-sizing:border-box;resize:none;border:0;outline:0;background:#1e1e1e;color:#e6e6e6;font:12px/1.5 monospace;padding:8px",a.addEventListener("input",()=>n(a.value)),a.addEventListener("keydown",o=>{if(o.key!=="Tab")return;o.preventDefault();let i=a.selectionStart,s=a.selectionEnd;a.value=a.value.slice(0,i)+"  "+a.value.slice(s),a.selectionStart=a.selectionEnd=i+2,n(a.value)}),e.appendChild(a),{getText:()=>a.value,setText:o=>{a.value=o},setErrors:()=>{}}}}function R5(e,t){let n=document.querySelector("#editbtn"),r=document.querySelector("#editor-host"),a=document.querySelector("#savebtn"),o=document.querySelector("#editor-status"),i=document.querySelector("#editor-errors"),s=document.querySelector("#splitter"),l=document.querySelector("#stage"),c=document.querySelector("#pp");if(!n||!r||!a||!o||!i||!s||!l||!c)return;let f=document.querySelector("#pausebtn");f?.addEventListener("click",()=>{let P=window.__game;if(!P)return;let M=P.togglePause();f.textContent=M?"resume":"pause",f.classList.toggle("paused",M)});let m=null,h=!1,d=0,p=P=>{m?.setErrors(P),P.length?(o.textContent=`${P.length} error${P.length>1?"s":""}`,o.style.color="#f66",i.textContent=P.map(M=>`line ${M.line}: ${M.message}`).join(`

`),i.hidden=!1):(o.textContent="compiled \u2713",o.style.color="#8c8",i.textContent="",i.hidden=!0)},x=async P=>p(await t.setCustomSource(P)),S=P=>{h||(clearTimeout(d),d=window.setTimeout(()=>void x(P),300))},u=P=>{m&&(h=!0,m.setText(P),h=!1)},g=!1,y=()=>{g||(g=!0,requestAnimationFrame(()=>{g=!1,dispatchEvent(new Event("resize"))}))},v=async P=>{document.body.classList.add("editing"),n.textContent="close editor",e.style.flexBasis=Math.round(l.clientWidth*2/3)+"px";let M=P??t.sourceOf(t.current());m?u(M):m=await F8(r,M,S),y(),P!==void 0?await x(P):(o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc",i.hidden=!0)},E=()=>{document.body.classList.remove("editing"),n.textContent="edit",e.style.flexBasis="",y()};n.addEventListener("click",()=>{document.body.classList.contains("editing")?E():v()});let G=!1;s.addEventListener("pointerdown",P=>{G=!0,s.setPointerCapture(P.pointerId),P.preventDefault()}),s.addEventListener("pointermove",P=>{if(!G)return;let M=l.getBoundingClientRect(),F=Math.max(220,Math.min(M.width-220,P.clientX-M.left));e.style.flexBasis=F+"px",y()});let Z=P=>{if(G){G=!1;try{s.releasePointerCapture(P.pointerId)}catch{}y()}};s.addEventListener("pointerup",Z),s.addEventListener("pointercancel",Z),window.addEventListener("pp-filter-change",()=>{document.body.classList.contains("editing")&&(u(t.sourceOf(t.current())),p([]),o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc")}),a.addEventListener("click",async()=>{if(!m)return;let P="post="+await O8(m.getText()),M=new URLSearchParams(location.search);M.delete("pp"),M.delete("screen"),M.delete("obj");let F=M.toString();history.replaceState(null,"",location.pathname+(F?`?${F}`:"")+"#"+P);try{await navigator.clipboard.writeText(location.href),o.textContent="URL copied to clipboard",o.style.color="#8c8"}catch{o.textContent="URL is in the address bar (clipboard blocked)",o.style.color="#8c8"}});let C=/(?:^|[#&])post=([^&]+)/.exec(location.hash);C&&D8(C[1]).then(P=>v(P)).catch(P=>console.warn("bad #post= payload",P))}function I5(e){return!navigator.gpu||/webgpu|adapter|requestdevice|gpuadapter/i.test(String(e))}function O5(e){let t=new URLSearchParams(location.search).get("pp"),n=t!==null?`${e}?pp=${encodeURIComponent(t)}`:e;document.body.innerHTML=`
    <div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;
                background:#111;color:#ddd;font:16px/1.5 system-ui,sans-serif;padding:1.5rem;text-align:center">
      <div style="max-width:34rem">
        <div style="font-size:2.5rem;margin-bottom:.5rem">\u{1F6AB}\u{1F5A5}\uFE0F</div>
        <h1 style="font-size:1.4rem;margin:0 0 .75rem;color:#fff">WebGPU isn't available</h1>
        <p style="margin:0 0 1.25rem">Looks like your browser or device doesn't support WebGPU yet.</p>
        <p style="margin:0">
          <a href="${n}"
             style="display:inline-block;padding:.6rem 1.1rem;border-radius:6px;
                    background:#3355dd;color:#fff;text-decoration:none;font-weight:600">
            Try the WebGL2 version instead \u2192
          </a>
        </p>
      </div>
    </div>`}var D5="./doom1.wad";async function U8(){let e=document.querySelector("#screen"),t=await fetch(D5);if(!t.ok)throw new Error(`${D5}: ${t.status}`);let n=new Eo(await t.arrayBuffer()),r=await V4(e,n,{postProcessFactory:N5});k5(e,r.postProcess),R5(e,r.postProcess),await N4(e,n,r)}U8().catch(e=>{if(I5(e)){O5("./index-postprocess-webgl2.html");return}document.body.innerHTML=`<pre style="color:#f44;padding:1rem;white-space:pre-wrap">${e}

${e.stack??""}</pre>`,console.error(e)});
