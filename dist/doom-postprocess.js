var Jo=class{lumps=[];bytes;index=new Map;constructor(t){this.bytes=new Uint8Array(t);let n=new DataView(t),r=String.fromCharCode(...this.bytes.subarray(0,4));if(r!=="IWAD"&&r!=="PWAD")throw new Error(`not a WAD (magic "${r}")`);let a=n.getInt32(4,!0),o=n.getInt32(8,!0);for(let i=0;i<a;i++){let s=o+i*16,l="";for(let c=0;c<8;c++){let f=this.bytes[s+8+c];if(f===0)break;l+=String.fromCharCode(f)}l=l.toUpperCase(),this.lumps.push({name:l,pos:n.getInt32(s,!0),size:n.getInt32(s+4,!0)}),this.index.set(l,i)}}checkNumForName(t){let n=this.index.get(t.toUpperCase());return n===void 0?-1:n}getNumForName(t){let n=this.checkNumForName(t);if(n<0)throw new Error(`W_GetNumForName: ${t} not found`);return n}lumpNum(t){let n=this.lumps[t];if(!n)throw new Error(`W_CacheLumpNum: ${t} out of range`);return this.bytes.subarray(n.pos,n.pos+n.size)}lump(t){return this.lumpNum(this.getNumForName(t))}};function rc(e){return e.checkNumForName("MAP01")>=0?"commercial":e.checkNumForName("E2M1")>=0?"registered":"shareware"}function oa(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getInt16(0,!0),r=t.getInt16(2,!0),a=t.getInt16(4,!0),o=t.getInt16(6,!0);if(n<=0||r<=0||n>4096||r>4096)throw new Error(`bad patch dimensions ${n}x${r}`);let i=new Uint8Array(n*r*2);for(let s=0;s<n;s++){let l=t.getUint32(8+s*4,!0);if(l>=e.length)throw new Error(`patch column ${s} offset out of range`);for(;;){let c=e[l++];if(c===255)break;let f=e[l++];l++;for(let d=0;d<f;d++){let h=c+d;if(h>=0&&h<r){let m=(h*n+s)*2;i[m+0]=e[l+d],i[m+1]=255}}l+=f,l++}}return{width:n,height:r,data:i,leftOffset:a,topOffset:o}}function ac(e){let n=new Uint8Array(8192),r=Math.min(4096,e.length);for(let a=0;a<r;a++)n[a*2+0]=e[a],n[a*2+1]=255;return{width:64,height:64,data:n,leftOffset:0,topOffset:0}}function Ps(e,t){let n="";for(let r=0;r<8;r++){let a=e[t+r];if(a===0)break;n+=String.fromCharCode(a)}return n.toUpperCase()}function Em(e){let t=e.lump("PNAMES"),r=new DataView(t.buffer,t.byteOffset,t.byteLength).getInt32(0,!0),a=[];for(let o=0;o<r;o++)a.push(Ps(t,4+o*8));return a}function oc(e,t,n,r){if(e.checkNumForName(t)<0)return;let a=e.lump(t),o=new DataView(a.buffer,a.byteOffset,a.byteLength),i=o.getInt32(0,!0);for(let s=0;s<i;s++){let l=o.getInt32(4+s*4,!0),c=Ps(a,l),f=o.getInt16(l+12,!0),d=o.getInt16(l+14,!0),h=o.getInt16(l+20,!0);if(f<=0||d<=0)continue;let m=new Uint8Array(f*d*2);for(let b=0;b<h;b++){let p=l+22+b*10,u=o.getInt16(p,!0),g=o.getInt16(p+2,!0),x=o.getInt16(p+4,!0),v=n[x];if(v===void 0)continue;let T=e.checkNumForName(v);if(T<0)continue;let R;try{R=oa(e.lumpNum(T))}catch{continue}for(let P=0;P<R.height;P++){let w=g+P;if(!(w<0||w>=d))for(let y=0;y<R.width;y++){let M=u+y;if(M<0||M>=f)continue;let B=(P*R.width+y)*2;if(R.data[B+1]===0)continue;let Z=(w*f+M)*2;m[Z+0]=R.data[B+0],m[Z+1]=255}}}let S=!1;for(let b=1;b<m.length;b+=2)if(m[b]===0){S=!0;break}r.set(c,{name:c,width:f,height:d,data:m,masked:S,leftOffset:0,topOffset:0,category:"walls"})}}function ic(e){let t=Em(e),n=new Map;return oc(e,"TEXTURE1",t,n),oc(e,"TEXTURE2",t,n),n}function sc(e){let t=new Map;for(let n of["TEXTURE1","TEXTURE2"]){if(e.checkNumForName(n)<0)continue;let r=e.lump(n),a=new DataView(r.buffer,r.byteOffset,r.byteLength),o=a.getInt32(0,!0);for(let i=0;i<o;i++){let s=a.getInt32(4+i*4,!0),l=Ps(r,s),c=a.getInt16(s+14,!0);c>0&&t.set(l,c)}}return t}function lc(e,t){let n=1,r=1;for(let c of t)n=Math.max(n,c.width),r=Math.max(r,c.height);let a=e.limits.maxTextureArrayLayers;if(t.length>a)throw new Error(`${t.length} textures exceeds maxTextureArrayLayers (${a})`);let o=e.createTexture({label:"doom-textures",size:[n,r,t.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),i=new Map,s=new Float32Array(t.length*4);for(let c=0;c<t.length;c++){let f=t[c];i.set(f.name,c),s[c*4+0]=f.width,s[c*4+1]=f.height,s[c*4+2]=f.leftOffset,s[c*4+3]=f.topOffset,e.queue.writeTexture({texture:o,origin:[0,0,c]},f.data,{bytesPerRow:f.width*2,rowsPerImage:f.height},[f.width,f.height,1])}let l=e.createBuffer({label:"texture-sizes",size:Math.max(16,s.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(l,0,s),{texture:o,sizes:l,layerOf:i,layerCount:t.length}}function As(e,t,n,r,a){if(e.length===0)return e;let o=s=>(s.x-t)*a-(s.y-n)*r,i=[];for(let s=0;s<e.length;s++){let l=e[s],c=e[(s+1)%e.length],f=o(l),d=o(c);if(f>=0&&i.push(l),f<0&&d>0||f>0&&d<0){let h=f/(f-d);i.push({x:l.x+h*(c.x-l.x),y:l.y+h*(c.y-l.y)})}}return i}function Ts(e,t=.01){let n=[];for(let r of e){let a=n[n.length-1];a&&Math.abs(r.x-a.x)<t&&Math.abs(r.y-a.y)<t||n.push(r)}for(;n.length>1;){let r=n[0],a=n[n.length-1];if(Math.abs(r.x-a.x)<t&&Math.abs(r.y-a.y)<t)n.pop();else break}return n}function Lm(e){let r=new Map,a=[],o=[];for(let i of e)if(i)for(let s=0;s<i.length;s++)a.push({poly:i,i:s});for(let i of a){let s=i.poly[i.i],l=Math.floor(s.x/2),c=Math.floor(s.y/2),f=null;for(let d=-1;d<=1&&!f;d++)for(let h=-1;h<=1&&!f;h++){let m=r.get(`${l+d},${c+h}`);if(m){for(let S of m)if((S.x-s.x)**2+(S.y-s.y)**2<1.44){f=S;break}}}if(!f){f={x:s.x,y:s.y,sx:0,sy:0,n:0};let d=`${l},${c}`,h=r.get(d);h||r.set(d,h=[]),h.push(f)}f.sx+=s.x,f.sy+=s.y,f.n++,o.push(f)}for(let i=0;i<a.length;i++){let s=o[i];a[i].poly[a[i].i].x=s.sx/s.n,a[i].poly[a[i].i].y=s.sy/s.n}for(let i=0;i<e.length;i++)e[i]&&(e[i]=Ts(e[i]))}function Cm(e){let a=new Map,o=new Set;for(let i of e)if(i)for(let s of i){let l=`${Math.round(s.x*4)},${Math.round(s.y*4)}`;if(o.has(l))continue;o.add(l);let c=`${Math.floor(s.x/8)},${Math.floor(s.y/8)}`,f=a.get(c);f||a.set(c,f=[]),f.push(s)}for(let i=0;i<e.length;i++){let s=e[i];if(!s||s.length<3)continue;let l=0;for(let h=0;h<s.length;h++){let m=s[h],S=s[(h+1)%s.length];l+=m.x*S.y-S.x*m.y}let c=l>=0?1:-1,f=[];for(let h=0;h<s.length;h++){let m=s[h],S=s[(h+1)%s.length];f.push(m);let b=S.x-m.x,p=S.y-m.y,u=Math.hypot(b,p);if(u<2*1.5)continue;let g=b/u,x=p/u,v=[],T=Math.min(m.x,S.x)-2.5,R=Math.max(m.x,S.x)+2.5,P=Math.min(m.y,S.y)-2.5,w=Math.max(m.y,S.y)+2.5;for(let y=Math.floor(T/8);y<=Math.floor(R/8);y++)for(let M=Math.floor(P/8);M<=Math.floor(w/8);M++){let B=a.get(`${y},${M}`);if(B)for(let Z of B){let j=(Z.x-m.x)*g+(Z.y-m.y)*x;if(j<1.5||j>u-1.5)continue;let ee=(b*(Z.y-m.y)-p*(Z.x-m.x))/u;Math.abs(ee)>=2.5||ee*c>.05||Math.abs(ee)>.25*Math.min(j,u-j)||v.push({t:j,v:Z})}}v.sort((y,M)=>y.t-M.t);for(let y of v)f.push({x:y.v.x,y:y.v.y,ins:!0})}let d=!0;for(;d&&f.length>3;){d=!1;for(let h=0;h<f.length;h++){let m=f[(h-1+f.length)%f.length],S=f[h],b=f[(h+1)%f.length],p=(S.x-m.x)*(b.y-S.y)-(S.y-m.y)*(b.x-S.x),u=Math.hypot(S.x-m.x,S.y-m.y)*Math.hypot(b.x-S.x,b.y-S.y)||1;if(p/u*c>=-.002)continue;let g=S.ins,x=m.ins,v=b.ins,T=g?h:x?(h-1+f.length)%f.length:v?(h+1)%f.length:-1;if(T>=0){f.splice(T,1),d=!0;break}}}e[i]=Ts(f)}}function cc(e){let t=new Array(e.subSectors.length),n=1/0,r=1/0,a=-1/0,o=-1/0;for(let c of e.vertexes)c.x<n&&(n=c.x),c.y<r&&(r=c.y),c.x>a&&(a=c.x),c.y>o&&(o=c.y);let i=1024;n-=i,r-=i,a+=i,o+=i;let s=e.nodes.length-1;if(s<0)return t;let l=(c,f)=>{if(c&32768){let h=c&-32769;if(h>=t.length)return;let m=f,S=e.subSectors[h];for(let b=0;b<S.numSegs&&m.length>0;b++){let p=e.segs[S.firstSeg+b];if(!p)continue;let u=e.vertexes[p.v1],g=e.vertexes[p.v2];!u||!g||(m=As(m,u.x,u.y,g.x-u.x,g.y-u.y))}t[h]=Ts(m);return}let d=e.nodes[c];d&&(l(d.children[0],As(f,d.x,d.y,d.dx,d.dy)),l(d.children[1],As(f,d.x,d.y,-d.dx,-d.dy)))};return l(s,[{x:n,y:r},{x:a,y:r},{x:a,y:o},{x:n,y:o}]),Lm(t),Cm(t),t}function dr(e,t){let n=e.subSectors[t],r=e.segs[n.firstSeg];if(!r)return-1;let a=e.lineDefs[r.lineDef];if(!a)return-1;let o=a.sideNum[r.side],i=e.sideDefs[o];return i?i.sector:-1}function $a(e,t){let n="";for(let r=0;r<8;r++){let a=e[t+r];if(a===0)break;n+=String.fromCharCode(a)}return n.toUpperCase()}function pr(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function uc(e,t){let n=e.getNumForName(t),r=[];{let p=e.lumpNum(n+4),u=pr(p);for(let g=0;g+4<=p.length;g+=4)r.push({x:u.getInt16(g,!0),y:u.getInt16(g+2,!0)})}let a=[];{let p=e.lumpNum(n+8),u=pr(p);for(let g=0;g+26<=p.length;g+=26)a.push({floorHeight:u.getInt16(g,!0),ceilingHeight:u.getInt16(g+2,!0),floorPic:$a(p,g+4),ceilingPic:$a(p,g+12),lightLevel:u.getInt16(g+20,!0),special:u.getInt16(g+22,!0),tag:u.getInt16(g+24,!0),lines:[]})}let o=[];{let p=e.lumpNum(n+3),u=pr(p);for(let g=0;g+30<=p.length;g+=30)o.push({textureOffset:u.getInt16(g,!0),rowOffset:u.getInt16(g+2,!0),topTexture:$a(p,g+4),bottomTexture:$a(p,g+12),midTexture:$a(p,g+20),sector:u.getInt16(g+28,!0)})}let i=[];{let p=e.lumpNum(n+2),u=pr(p);for(let g=0;g+14<=p.length;g+=14)i.push({v1:u.getUint16(g,!0),v2:u.getUint16(g+2,!0),flags:u.getInt16(g+4,!0),special:u.getInt16(g+6,!0),tag:u.getInt16(g+8,!0),sideNum:[u.getInt16(g+10,!0),u.getInt16(g+12,!0)]})}let s=[];{let p=e.lumpNum(n+5),u=pr(p);for(let g=0;g+12<=p.length;g+=12)s.push({v1:u.getUint16(g,!0),v2:u.getUint16(g+2,!0),angle:u.getInt16(g+4,!0),lineDef:u.getUint16(g+6,!0),side:u.getInt16(g+8,!0),offset:u.getInt16(g+10,!0)})}let l=[];{let p=e.lumpNum(n+6),u=pr(p);for(let g=0;g+4<=p.length;g+=4)l.push({numSegs:u.getUint16(g,!0),firstSeg:u.getUint16(g+2,!0)})}let c=[];{let p=e.lumpNum(n+7),u=pr(p);for(let g=0;g+28<=p.length;g+=28){let x=v=>[u.getInt16(g+8+v*8,!0),u.getInt16(g+10+v*8,!0),u.getInt16(g+12+v*8,!0),u.getInt16(g+14+v*8,!0)];c.push({x:u.getInt16(g,!0),y:u.getInt16(g+2,!0),dx:u.getInt16(g+4,!0),dy:u.getInt16(g+6,!0),bbox:[x(0),x(1)],children:[u.getUint16(g+24,!0),u.getUint16(g+26,!0)]})}}let f=e.lumpNum(n+10),d=new Int16Array(f.length>>1);{let p=pr(f);for(let u=0;u<d.length;u++)d[u]=p.getInt16(u*2,!0)}let h={originX:d[0],originY:d[1],width:d[2],height:d[3],data:d},m=e.lumpNum(n+9),S=Math.ceil(a.length*a.length/8),b=m.length>=S?m:new Uint8Array(S);for(let p=0;p<i.length;p++){let u=i[p],g=u.sideNum[0]>=0?o[u.sideNum[0]]:void 0,x=u.sideNum[1]>=0?o[u.sideNum[1]]:void 0;g&&a[g.sector]&&a[g.sector].lines.push(p),x&&a[x.sector]&&x.sector!==g?.sector&&a[x.sector].lines.push(p)}return{name:t,vertexes:r,sectors:a,sideDefs:o,lineDefs:i,segs:s,subSectors:l,nodes:c,blockMap:h,reject:b}}function ws(e,t,n){let r=e.blockMap;if(t<0||n<0||t>=r.width||n>=r.height)return[];let a=r.data[4+n*r.width+t],o=[];for(;a<r.data.length&&r.data[a]!==-1;a++)o.push(r.data[a]);return o}function ae(e,t){let n=e>>16,r=e&65535,a=t>>16,o=t&65535;return(Math.imul(n,a)<<16)+Math.imul(n,o)+Math.imul(r,a)+(r*o>>>16)|0}function ut(e,t){let n=Math.abs(e)|0,r=Math.abs(t)|0;return n>>14>=r?(e^t)<0?-2147483648:2147483647:Nm(e/t*65536)}function Nm(e){return Math.trunc(e)|0}var Rm=[{istexture:!1,last:"NUKAGE3",first:"NUKAGE1",speed:8},{istexture:!1,last:"FWATER4",first:"FWATER1",speed:8},{istexture:!1,last:"SWATER4",first:"SWATER1",speed:8},{istexture:!1,last:"LAVA4",first:"LAVA1",speed:8},{istexture:!1,last:"BLOOD3",first:"BLOOD1",speed:8},{istexture:!1,last:"RROCK08",first:"RROCK05",speed:8},{istexture:!1,last:"SLIME04",first:"SLIME01",speed:8},{istexture:!1,last:"SLIME08",first:"SLIME05",speed:8},{istexture:!1,last:"SLIME12",first:"SLIME09",speed:8},{istexture:!0,last:"BLODGR4",first:"BLODGR1",speed:8},{istexture:!0,last:"SLADRIP3",first:"SLADRIP1",speed:8},{istexture:!0,last:"BLODRIP4",first:"BLODRIP1",speed:8},{istexture:!0,last:"FIREWALL",first:"FIREWALA",speed:8},{istexture:!0,last:"GSTFONT3",first:"GSTFONT1",speed:8},{istexture:!0,last:"FIRELAVA",first:"FIRELAV3",speed:8},{istexture:!0,last:"FIREMAG3",first:"FIREMAG1",speed:8},{istexture:!0,last:"FIREBLU2",first:"FIREBLU1",speed:8},{istexture:!0,last:"ROCKRED3",first:"ROCKRED1",speed:8},{istexture:!0,last:"BFALL4",first:"BFALL1",speed:8},{istexture:!0,last:"SFALL4",first:"SFALL1",speed:8},{istexture:!0,last:"WFALL4",first:"WFALL1",speed:8},{istexture:!0,last:"DBRAIN4",first:"DBRAIN1",speed:8}];function fc(e,t){let n=[];for(let r of Rm){let a;if(r.istexture){let o=t.indexOf(r.first),i=t.indexOf(r.last);if(o<0||i<0||i<o)continue;a=t.slice(o,i+1)}else{let o=e.checkNumForName(r.first),i=e.checkNumForName(r.last);if(o<0||i<0||i<o)continue;a=[];for(let s=o;s<=i;s++)a.push(e.lumps[s].name.toUpperCase())}a.length>=2&&n.push({istexture:r.istexture,names:a,speed:r.speed})}return n}function mc(e,t,n){for(let r of e){let a=r.layers.length,o=Math.floor(t/r.speed);for(let i=0;i<a;i++)n[r.layers[i]]=r.layers[(o+i)%a]}}function dc(e,t,n,r){return t===r?-1:e===n?1:0}var O={MF_SPECIAL:1,MF_SOLID:2,MF_SHOOTABLE:4,MF_NOSECTOR:8,MF_NOBLOCKMAP:16,MF_AMBUSH:32,MF_JUSTHIT:64,MF_JUSTATTACKED:128,MF_SPAWNCEILING:256,MF_NOGRAVITY:512,MF_DROPOFF:1024,MF_PICKUP:2048,MF_NOCLIP:4096,MF_SLIDE:8192,MF_FLOAT:16384,MF_TELEPORT:32768,MF_MISSILE:65536,MF_DROPPED:131072,MF_SHADOW:262144,MF_NOBLOOD:524288,MF_CORPSE:1048576,MF_INFLOAT:2097152,MF_COUNTKILL:4194304,MF_COUNTITEM:8388608,MF_SKULLFLY:16777216,MF_NOTDMATCH:33554432,MF_TRANSLATION:201326592,MF_TRANSSHIFT:26},On=["TROO","SHTG","PUNG","PISG","PISF","SHTF","SHT2","CHGG","CHGF","MISG","MISF","SAWG","PLSG","PLSF","BFGG","BFGF","BLUD","PUFF","BAL1","BAL2","PLSS","PLSE","MISL","BFS1","BFE1","BFE2","TFOG","IFOG","PLAY","POSS","SPOS","VILE","FIRE","FATB","FBXP","SKEL","MANF","FATT","CPOS","SARG","HEAD","BAL7","BOSS","BOS2","SKUL","SPID","BSPI","APLS","APBX","CYBR","PAIN","SSWV","KEEN","BBRN","BOSF","ARM1","ARM2","BAR1","BEXP","FCAN","BON1","BON2","BKEY","RKEY","YKEY","BSKU","RSKU","YSKU","STIM","MEDI","SOUL","PINV","PSTR","PINS","MEGA","SUIT","PMAP","PVIS","CLIP","AMMO","ROCK","BROK","CELL","CELP","SHEL","SBOX","BPAK","BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2","COLU","SMT2","GOR1","POL2","POL5","POL4","POL3","POL1","POL6","GOR2","GOR3","GOR4","GOR5","SMIT","COL1","COL2","COL3","COL4","CAND","CBRA","COL6","TRE1","TRE2","ELEC","CEYE","FSKU","COL5","TBLU","TGRN","TRED","SMBT","SMGT","SMRT","HDB1","HDB2","HDB3","HDB4","HDB5","HDB6","POB1","POB2","BRS1","TLMP","TLP2"],mt=[{sprite:0,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:1,frame:4,fullbright:!1,tics:0,action:"A_Light0",nextState:0},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:2},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:3},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:4},{sprite:2,frame:1,fullbright:!1,tics:4,action:null,nextState:6},{sprite:2,frame:2,fullbright:!1,tics:4,action:"A_Punch",nextState:7},{sprite:2,frame:3,fullbright:!1,tics:5,action:null,nextState:8},{sprite:2,frame:2,fullbright:!1,tics:4,action:null,nextState:9},{sprite:2,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:2},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:10},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:11},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:12},{sprite:3,frame:0,fullbright:!1,tics:4,action:null,nextState:14},{sprite:3,frame:1,fullbright:!1,tics:6,action:"A_FirePistol",nextState:15},{sprite:3,frame:2,fullbright:!1,tics:4,action:null,nextState:16},{sprite:3,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:10},{sprite:4,frame:0,fullbright:!0,tics:7,action:"A_Light1",nextState:1},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:18},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:19},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:20},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:22},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun",nextState:23},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:24},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:25},{sprite:1,frame:3,fullbright:!1,tics:4,action:null,nextState:26},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:27},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:28},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:29},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_ReFire",nextState:18},{sprite:5,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:31},{sprite:5,frame:1,fullbright:!0,tics:3,action:"A_Light2",nextState:1},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:32},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:33},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:34},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:36},{sprite:6,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun2",nextState:37},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:38},{sprite:6,frame:2,fullbright:!1,tics:7,action:"A_CheckReload",nextState:39},{sprite:6,frame:3,fullbright:!1,tics:7,action:"A_OpenShotgun2",nextState:40},{sprite:6,frame:4,fullbright:!1,tics:7,action:null,nextState:41},{sprite:6,frame:5,fullbright:!1,tics:7,action:"A_LoadShotgun2",nextState:42},{sprite:6,frame:6,fullbright:!1,tics:6,action:null,nextState:43},{sprite:6,frame:7,fullbright:!1,tics:6,action:"A_CloseShotgun2",nextState:44},{sprite:6,frame:0,fullbright:!1,tics:5,action:"A_ReFire",nextState:32},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:46},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:33},{sprite:6,frame:8,fullbright:!0,tics:5,action:"A_Light1",nextState:48},{sprite:6,frame:9,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:49},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:50},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:51},{sprite:7,frame:0,fullbright:!1,tics:4,action:"A_FireCGun",nextState:53},{sprite:7,frame:1,fullbright:!1,tics:4,action:"A_FireCGun",nextState:54},{sprite:7,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:49},{sprite:8,frame:0,fullbright:!0,tics:5,action:"A_Light1",nextState:1},{sprite:8,frame:1,fullbright:!0,tics:5,action:"A_Light2",nextState:1},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:57},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:58},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:59},{sprite:9,frame:1,fullbright:!1,tics:8,action:"A_GunFlash",nextState:61},{sprite:9,frame:1,fullbright:!1,tics:12,action:"A_FireMissile",nextState:62},{sprite:9,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:57},{sprite:10,frame:0,fullbright:!0,tics:3,action:"A_Light1",nextState:64},{sprite:10,frame:1,fullbright:!0,tics:4,action:null,nextState:65},{sprite:10,frame:2,fullbright:!0,tics:4,action:"A_Light2",nextState:66},{sprite:10,frame:3,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:11,frame:2,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:68},{sprite:11,frame:3,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:67},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Lower",nextState:69},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Raise",nextState:70},{sprite:11,frame:0,fullbright:!1,tics:4,action:"A_Saw",nextState:72},{sprite:11,frame:1,fullbright:!1,tics:4,action:"A_Saw",nextState:73},{sprite:11,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:67},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:74},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:75},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:76},{sprite:12,frame:0,fullbright:!1,tics:3,action:"A_FirePlasma",nextState:78},{sprite:12,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:74},{sprite:13,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:13,frame:1,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:81},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:82},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:83},{sprite:14,frame:0,fullbright:!1,tics:20,action:"A_BFGsound",nextState:85},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_GunFlash",nextState:86},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_FireBFG",nextState:87},{sprite:14,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:81},{sprite:15,frame:0,fullbright:!0,tics:11,action:"A_Light1",nextState:89},{sprite:15,frame:1,fullbright:!0,tics:6,action:"A_Light2",nextState:1},{sprite:16,frame:2,fullbright:!1,tics:8,action:null,nextState:91},{sprite:16,frame:1,fullbright:!1,tics:8,action:null,nextState:92},{sprite:16,frame:0,fullbright:!1,tics:8,action:null,nextState:0},{sprite:17,frame:0,fullbright:!0,tics:4,action:null,nextState:94},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:95},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:96},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:18,frame:0,fullbright:!0,tics:4,action:null,nextState:98},{sprite:18,frame:1,fullbright:!0,tics:4,action:null,nextState:97},{sprite:18,frame:2,fullbright:!0,tics:6,action:null,nextState:100},{sprite:18,frame:3,fullbright:!0,tics:6,action:null,nextState:101},{sprite:18,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:19,frame:0,fullbright:!0,tics:4,action:null,nextState:103},{sprite:19,frame:1,fullbright:!0,tics:4,action:null,nextState:102},{sprite:19,frame:2,fullbright:!0,tics:6,action:null,nextState:105},{sprite:19,frame:3,fullbright:!0,tics:6,action:null,nextState:106},{sprite:19,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:20,frame:0,fullbright:!0,tics:6,action:null,nextState:108},{sprite:20,frame:1,fullbright:!0,tics:6,action:null,nextState:107},{sprite:21,frame:0,fullbright:!0,tics:4,action:null,nextState:110},{sprite:21,frame:1,fullbright:!0,tics:4,action:null,nextState:111},{sprite:21,frame:2,fullbright:!0,tics:4,action:null,nextState:112},{sprite:21,frame:3,fullbright:!0,tics:4,action:null,nextState:113},{sprite:21,frame:4,fullbright:!0,tics:4,action:null,nextState:0},{sprite:22,frame:0,fullbright:!0,tics:1,action:null,nextState:114},{sprite:23,frame:0,fullbright:!0,tics:4,action:null,nextState:116},{sprite:23,frame:1,fullbright:!0,tics:4,action:null,nextState:115},{sprite:24,frame:0,fullbright:!0,tics:8,action:null,nextState:118},{sprite:24,frame:1,fullbright:!0,tics:8,action:null,nextState:119},{sprite:24,frame:2,fullbright:!0,tics:8,action:"A_BFGSpray",nextState:120},{sprite:24,frame:3,fullbright:!0,tics:8,action:null,nextState:121},{sprite:24,frame:4,fullbright:!0,tics:8,action:null,nextState:122},{sprite:24,frame:5,fullbright:!0,tics:8,action:null,nextState:0},{sprite:25,frame:0,fullbright:!0,tics:8,action:null,nextState:124},{sprite:25,frame:1,fullbright:!0,tics:8,action:null,nextState:125},{sprite:25,frame:2,fullbright:!0,tics:8,action:null,nextState:126},{sprite:25,frame:3,fullbright:!0,tics:8,action:null,nextState:0},{sprite:22,frame:1,fullbright:!0,tics:8,action:"A_Explode",nextState:128},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:129},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:131},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:132},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:133},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:134},{sprite:26,frame:2,fullbright:!0,tics:6,action:null,nextState:135},{sprite:26,frame:3,fullbright:!0,tics:6,action:null,nextState:136},{sprite:26,frame:4,fullbright:!0,tics:6,action:null,nextState:137},{sprite:26,frame:5,fullbright:!0,tics:6,action:null,nextState:138},{sprite:26,frame:6,fullbright:!0,tics:6,action:null,nextState:139},{sprite:26,frame:7,fullbright:!0,tics:6,action:null,nextState:140},{sprite:26,frame:8,fullbright:!0,tics:6,action:null,nextState:141},{sprite:26,frame:9,fullbright:!0,tics:6,action:null,nextState:0},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:143},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:144},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:145},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:146},{sprite:27,frame:2,fullbright:!0,tics:6,action:null,nextState:147},{sprite:27,frame:3,fullbright:!0,tics:6,action:null,nextState:148},{sprite:27,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:4,action:null,nextState:151},{sprite:28,frame:1,fullbright:!1,tics:4,action:null,nextState:152},{sprite:28,frame:2,fullbright:!1,tics:4,action:null,nextState:153},{sprite:28,frame:3,fullbright:!1,tics:4,action:null,nextState:150},{sprite:28,frame:4,fullbright:!1,tics:12,action:null,nextState:149},{sprite:28,frame:5,fullbright:!0,tics:6,action:null,nextState:154},{sprite:28,frame:6,fullbright:!1,tics:4,action:null,nextState:157},{sprite:28,frame:6,fullbright:!1,tics:4,action:"A_Pain",nextState:149},{sprite:28,frame:7,fullbright:!1,tics:10,action:null,nextState:159},{sprite:28,frame:8,fullbright:!1,tics:10,action:"A_PlayerScream",nextState:160},{sprite:28,frame:9,fullbright:!1,tics:10,action:"A_Fall",nextState:161},{sprite:28,frame:10,fullbright:!1,tics:10,action:null,nextState:162},{sprite:28,frame:11,fullbright:!1,tics:10,action:null,nextState:163},{sprite:28,frame:12,fullbright:!1,tics:10,action:null,nextState:164},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:14,fullbright:!1,tics:5,action:null,nextState:166},{sprite:28,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:167},{sprite:28,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:168},{sprite:28,frame:17,fullbright:!1,tics:5,action:null,nextState:169},{sprite:28,frame:18,fullbright:!1,tics:5,action:null,nextState:170},{sprite:28,frame:19,fullbright:!1,tics:5,action:null,nextState:171},{sprite:28,frame:20,fullbright:!1,tics:5,action:null,nextState:172},{sprite:28,frame:21,fullbright:!1,tics:5,action:null,nextState:173},{sprite:28,frame:22,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:175},{sprite:29,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:174},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:177},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:178},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:179},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:180},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:181},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:182},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:183},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:176},{sprite:29,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:185},{sprite:29,frame:5,fullbright:!1,tics:8,action:"A_PosAttack",nextState:186},{sprite:29,frame:4,fullbright:!1,tics:8,action:null,nextState:176},{sprite:29,frame:6,fullbright:!1,tics:3,action:null,nextState:188},{sprite:29,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:176},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:190},{sprite:29,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:191},{sprite:29,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:192},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:193},{sprite:29,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:12,fullbright:!1,tics:5,action:null,nextState:195},{sprite:29,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:196},{sprite:29,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:197},{sprite:29,frame:15,fullbright:!1,tics:5,action:null,nextState:198},{sprite:29,frame:16,fullbright:!1,tics:5,action:null,nextState:199},{sprite:29,frame:17,fullbright:!1,tics:5,action:null,nextState:200},{sprite:29,frame:18,fullbright:!1,tics:5,action:null,nextState:201},{sprite:29,frame:19,fullbright:!1,tics:5,action:null,nextState:202},{sprite:29,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:204},{sprite:29,frame:9,fullbright:!1,tics:5,action:null,nextState:205},{sprite:29,frame:8,fullbright:!1,tics:5,action:null,nextState:206},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:176},{sprite:30,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:208},{sprite:30,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:207},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:210},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:211},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:212},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:213},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:214},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:215},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:216},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:209},{sprite:30,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:218},{sprite:30,frame:5,fullbright:!0,tics:10,action:"A_SPosAttack",nextState:219},{sprite:30,frame:4,fullbright:!1,tics:10,action:null,nextState:209},{sprite:30,frame:6,fullbright:!1,tics:3,action:null,nextState:221},{sprite:30,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:209},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:223},{sprite:30,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:224},{sprite:30,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:225},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:226},{sprite:30,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:12,fullbright:!1,tics:5,action:null,nextState:228},{sprite:30,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:229},{sprite:30,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:230},{sprite:30,frame:15,fullbright:!1,tics:5,action:null,nextState:231},{sprite:30,frame:16,fullbright:!1,tics:5,action:null,nextState:232},{sprite:30,frame:17,fullbright:!1,tics:5,action:null,nextState:233},{sprite:30,frame:18,fullbright:!1,tics:5,action:null,nextState:234},{sprite:30,frame:19,fullbright:!1,tics:5,action:null,nextState:235},{sprite:30,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:11,fullbright:!1,tics:5,action:null,nextState:237},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:238},{sprite:30,frame:9,fullbright:!1,tics:5,action:null,nextState:239},{sprite:30,frame:8,fullbright:!1,tics:5,action:null,nextState:240},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:209},{sprite:31,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:242},{sprite:31,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:241},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:244},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:245},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:246},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:247},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:248},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:249},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:250},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:251},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:252},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:253},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:254},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:243},{sprite:31,frame:6,fullbright:!0,tics:0,action:"A_VileStart",nextState:256},{sprite:31,frame:6,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:257},{sprite:31,frame:7,fullbright:!0,tics:8,action:"A_VileTarget",nextState:258},{sprite:31,frame:8,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:259},{sprite:31,frame:9,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:260},{sprite:31,frame:10,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:261},{sprite:31,frame:11,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:262},{sprite:31,frame:12,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:263},{sprite:31,frame:13,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:264},{sprite:31,frame:14,fullbright:!0,tics:8,action:"A_VileAttack",nextState:265},{sprite:31,frame:15,fullbright:!0,tics:20,action:null,nextState:243},{sprite:31,frame:26,fullbright:!0,tics:10,action:null,nextState:267},{sprite:31,frame:27,fullbright:!0,tics:10,action:null,nextState:268},{sprite:31,frame:28,fullbright:!0,tics:10,action:null,nextState:243},{sprite:31,frame:16,fullbright:!1,tics:5,action:null,nextState:270},{sprite:31,frame:16,fullbright:!1,tics:5,action:"A_Pain",nextState:243},{sprite:31,frame:16,fullbright:!1,tics:7,action:null,nextState:272},{sprite:31,frame:17,fullbright:!1,tics:7,action:"A_Scream",nextState:273},{sprite:31,frame:18,fullbright:!1,tics:7,action:"A_Fall",nextState:274},{sprite:31,frame:19,fullbright:!1,tics:7,action:null,nextState:275},{sprite:31,frame:20,fullbright:!1,tics:7,action:null,nextState:276},{sprite:31,frame:21,fullbright:!1,tics:7,action:null,nextState:277},{sprite:31,frame:22,fullbright:!1,tics:7,action:null,nextState:278},{sprite:31,frame:23,fullbright:!1,tics:5,action:null,nextState:279},{sprite:31,frame:24,fullbright:!1,tics:5,action:null,nextState:280},{sprite:31,frame:25,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_StartFire",nextState:282},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:283},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_Fire",nextState:284},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:285},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:286},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:287},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:288},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:289},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:290},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:291},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:292},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:293},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:294},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:295},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:296},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:297},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:298},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:299},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:300},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:301},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:302},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:303},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:304},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:305},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:306},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:307},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:308},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:309},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:310},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:0},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:312},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:313},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:314},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:315},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:33,frame:0,fullbright:!0,tics:2,action:"A_Tracer",nextState:317},{sprite:33,frame:1,fullbright:!0,tics:2,action:"A_Tracer",nextState:316},{sprite:34,frame:0,fullbright:!0,tics:8,action:null,nextState:319},{sprite:34,frame:1,fullbright:!0,tics:6,action:null,nextState:320},{sprite:34,frame:2,fullbright:!0,tics:4,action:null,nextState:0},{sprite:35,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:322},{sprite:35,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:321},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:324},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:325},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:326},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:327},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:328},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:329},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:330},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:331},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:332},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:333},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:334},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:323},{sprite:35,frame:6,fullbright:!1,tics:0,action:"A_FaceTarget",nextState:336},{sprite:35,frame:6,fullbright:!1,tics:6,action:"A_SkelWhoosh",nextState:337},{sprite:35,frame:7,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:338},{sprite:35,frame:8,fullbright:!1,tics:6,action:"A_SkelFist",nextState:323},{sprite:35,frame:9,fullbright:!0,tics:0,action:"A_FaceTarget",nextState:340},{sprite:35,frame:9,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:341},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_SkelMissile",nextState:342},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:344},{sprite:35,frame:11,fullbright:!1,tics:5,action:"A_Pain",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:7,action:null,nextState:346},{sprite:35,frame:12,fullbright:!1,tics:7,action:null,nextState:347},{sprite:35,frame:13,fullbright:!1,tics:7,action:"A_Scream",nextState:348},{sprite:35,frame:14,fullbright:!1,tics:7,action:"A_Fall",nextState:349},{sprite:35,frame:15,fullbright:!1,tics:7,action:null,nextState:350},{sprite:35,frame:16,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:35,frame:16,fullbright:!1,tics:5,action:null,nextState:352},{sprite:35,frame:15,fullbright:!1,tics:5,action:null,nextState:353},{sprite:35,frame:14,fullbright:!1,tics:5,action:null,nextState:354},{sprite:35,frame:13,fullbright:!1,tics:5,action:null,nextState:355},{sprite:35,frame:12,fullbright:!1,tics:5,action:null,nextState:356},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:323},{sprite:36,frame:0,fullbright:!0,tics:4,action:null,nextState:358},{sprite:36,frame:1,fullbright:!0,tics:4,action:null,nextState:357},{sprite:22,frame:1,fullbright:!0,tics:8,action:null,nextState:360},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:361},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:37,frame:0,fullbright:!1,tics:15,action:"A_Look",nextState:363},{sprite:37,frame:1,fullbright:!1,tics:15,action:"A_Look",nextState:362},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:365},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:366},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:367},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:368},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:369},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:370},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:371},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:372},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:373},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:374},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:375},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:364},{sprite:37,frame:6,fullbright:!1,tics:20,action:"A_FatRaise",nextState:377},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack1",nextState:378},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:379},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:380},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack2",nextState:381},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:382},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:383},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack3",nextState:384},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:385},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:364},{sprite:37,frame:9,fullbright:!1,tics:3,action:null,nextState:387},{sprite:37,frame:9,fullbright:!1,tics:3,action:"A_Pain",nextState:364},{sprite:37,frame:10,fullbright:!1,tics:6,action:null,nextState:389},{sprite:37,frame:11,fullbright:!1,tics:6,action:"A_Scream",nextState:390},{sprite:37,frame:12,fullbright:!1,tics:6,action:"A_Fall",nextState:391},{sprite:37,frame:13,fullbright:!1,tics:6,action:null,nextState:392},{sprite:37,frame:14,fullbright:!1,tics:6,action:null,nextState:393},{sprite:37,frame:15,fullbright:!1,tics:6,action:null,nextState:394},{sprite:37,frame:16,fullbright:!1,tics:6,action:null,nextState:395},{sprite:37,frame:17,fullbright:!1,tics:6,action:null,nextState:396},{sprite:37,frame:18,fullbright:!1,tics:6,action:null,nextState:397},{sprite:37,frame:19,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:37,frame:17,fullbright:!1,tics:5,action:null,nextState:399},{sprite:37,frame:16,fullbright:!1,tics:5,action:null,nextState:400},{sprite:37,frame:15,fullbright:!1,tics:5,action:null,nextState:401},{sprite:37,frame:14,fullbright:!1,tics:5,action:null,nextState:402},{sprite:37,frame:13,fullbright:!1,tics:5,action:null,nextState:403},{sprite:37,frame:12,fullbright:!1,tics:5,action:null,nextState:404},{sprite:37,frame:11,fullbright:!1,tics:5,action:null,nextState:405},{sprite:37,frame:10,fullbright:!1,tics:5,action:null,nextState:364},{sprite:38,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:407},{sprite:38,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:406},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:409},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:410},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:411},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:412},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:413},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:414},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:415},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:408},{sprite:38,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:417},{sprite:38,frame:5,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:418},{sprite:38,frame:4,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:419},{sprite:38,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:417},{sprite:38,frame:6,fullbright:!1,tics:3,action:null,nextState:421},{sprite:38,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:408},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:423},{sprite:38,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:424},{sprite:38,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:425},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:426},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:427},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:428},{sprite:38,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:14,fullbright:!1,tics:5,action:null,nextState:430},{sprite:38,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:431},{sprite:38,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:432},{sprite:38,frame:17,fullbright:!1,tics:5,action:null,nextState:433},{sprite:38,frame:18,fullbright:!1,tics:5,action:null,nextState:434},{sprite:38,frame:19,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:13,fullbright:!1,tics:5,action:null,nextState:436},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:437},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:438},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:439},{sprite:38,frame:9,fullbright:!1,tics:5,action:null,nextState:440},{sprite:38,frame:8,fullbright:!1,tics:5,action:null,nextState:441},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:408},{sprite:0,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:443},{sprite:0,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:442},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:445},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:446},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:447},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:448},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:449},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:450},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:451},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:444},{sprite:0,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:453},{sprite:0,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:454},{sprite:0,frame:6,fullbright:!1,tics:6,action:"A_TroopAttack",nextState:444},{sprite:0,frame:7,fullbright:!1,tics:2,action:null,nextState:456},{sprite:0,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:444},{sprite:0,frame:8,fullbright:!1,tics:8,action:null,nextState:458},{sprite:0,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:459},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:460},{sprite:0,frame:11,fullbright:!1,tics:6,action:"A_Fall",nextState:461},{sprite:0,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:13,fullbright:!1,tics:5,action:null,nextState:463},{sprite:0,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:464},{sprite:0,frame:15,fullbright:!1,tics:5,action:null,nextState:465},{sprite:0,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:466},{sprite:0,frame:17,fullbright:!1,tics:5,action:null,nextState:467},{sprite:0,frame:18,fullbright:!1,tics:5,action:null,nextState:468},{sprite:0,frame:19,fullbright:!1,tics:5,action:null,nextState:469},{sprite:0,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:12,fullbright:!1,tics:8,action:null,nextState:471},{sprite:0,frame:11,fullbright:!1,tics:8,action:null,nextState:472},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:473},{sprite:0,frame:9,fullbright:!1,tics:6,action:null,nextState:474},{sprite:0,frame:8,fullbright:!1,tics:6,action:null,nextState:444},{sprite:39,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:476},{sprite:39,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:475},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:478},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:479},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:480},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:481},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:482},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:483},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:484},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:477},{sprite:39,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:486},{sprite:39,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:487},{sprite:39,frame:6,fullbright:!1,tics:8,action:"A_SargAttack",nextState:477},{sprite:39,frame:7,fullbright:!1,tics:2,action:null,nextState:489},{sprite:39,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:477},{sprite:39,frame:8,fullbright:!1,tics:8,action:null,nextState:491},{sprite:39,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:492},{sprite:39,frame:10,fullbright:!1,tics:4,action:null,nextState:493},{sprite:39,frame:11,fullbright:!1,tics:4,action:"A_Fall",nextState:494},{sprite:39,frame:12,fullbright:!1,tics:4,action:null,nextState:495},{sprite:39,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:39,frame:13,fullbright:!1,tics:5,action:null,nextState:497},{sprite:39,frame:12,fullbright:!1,tics:5,action:null,nextState:498},{sprite:39,frame:11,fullbright:!1,tics:5,action:null,nextState:499},{sprite:39,frame:10,fullbright:!1,tics:5,action:null,nextState:500},{sprite:39,frame:9,fullbright:!1,tics:5,action:null,nextState:501},{sprite:39,frame:8,fullbright:!1,tics:5,action:null,nextState:477},{sprite:40,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:502},{sprite:40,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:503},{sprite:40,frame:1,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:505},{sprite:40,frame:2,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:506},{sprite:40,frame:3,fullbright:!0,tics:5,action:"A_HeadAttack",nextState:503},{sprite:40,frame:4,fullbright:!1,tics:3,action:null,nextState:508},{sprite:40,frame:4,fullbright:!1,tics:3,action:"A_Pain",nextState:509},{sprite:40,frame:5,fullbright:!1,tics:6,action:null,nextState:503},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:511},{sprite:40,frame:7,fullbright:!1,tics:8,action:"A_Scream",nextState:512},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:513},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:514},{sprite:40,frame:10,fullbright:!1,tics:8,action:"A_Fall",nextState:515},{sprite:40,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:40,frame:11,fullbright:!1,tics:8,action:null,nextState:517},{sprite:40,frame:10,fullbright:!1,tics:8,action:null,nextState:518},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:519},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:520},{sprite:40,frame:7,fullbright:!1,tics:8,action:null,nextState:521},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:503},{sprite:41,frame:0,fullbright:!0,tics:4,action:null,nextState:523},{sprite:41,frame:1,fullbright:!0,tics:4,action:null,nextState:522},{sprite:41,frame:2,fullbright:!0,tics:6,action:null,nextState:525},{sprite:41,frame:3,fullbright:!0,tics:6,action:null,nextState:526},{sprite:41,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:42,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:528},{sprite:42,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:527},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:530},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:531},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:532},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:533},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:534},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:535},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:536},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:529},{sprite:42,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:538},{sprite:42,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:539},{sprite:42,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:529},{sprite:42,frame:7,fullbright:!1,tics:2,action:null,nextState:541},{sprite:42,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:529},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:543},{sprite:42,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:544},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:545},{sprite:42,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:546},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:547},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:548},{sprite:42,frame:14,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:42,frame:14,fullbright:!1,tics:8,action:null,nextState:550},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:551},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:552},{sprite:42,frame:11,fullbright:!1,tics:8,action:null,nextState:553},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:554},{sprite:42,frame:9,fullbright:!1,tics:8,action:null,nextState:555},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:529},{sprite:43,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:557},{sprite:43,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:556},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:559},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:560},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:561},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:562},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:563},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:564},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:565},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:558},{sprite:43,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:567},{sprite:43,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:568},{sprite:43,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:558},{sprite:43,frame:7,fullbright:!1,tics:2,action:null,nextState:570},{sprite:43,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:558},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:572},{sprite:43,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:573},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:574},{sprite:43,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:575},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:576},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:577},{sprite:43,frame:14,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:43,frame:14,fullbright:!1,tics:8,action:null,nextState:579},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:580},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:581},{sprite:43,frame:11,fullbright:!1,tics:8,action:null,nextState:582},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:583},{sprite:43,frame:9,fullbright:!1,tics:8,action:null,nextState:584},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:558},{sprite:44,frame:0,fullbright:!0,tics:10,action:"A_Look",nextState:586},{sprite:44,frame:1,fullbright:!0,tics:10,action:"A_Look",nextState:585},{sprite:44,frame:0,fullbright:!0,tics:6,action:"A_Chase",nextState:588},{sprite:44,frame:1,fullbright:!0,tics:6,action:"A_Chase",nextState:587},{sprite:44,frame:2,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:590},{sprite:44,frame:3,fullbright:!0,tics:4,action:"A_SkullAttack",nextState:591},{sprite:44,frame:2,fullbright:!0,tics:4,action:null,nextState:592},{sprite:44,frame:3,fullbright:!0,tics:4,action:null,nextState:591},{sprite:44,frame:4,fullbright:!0,tics:3,action:null,nextState:594},{sprite:44,frame:4,fullbright:!0,tics:3,action:"A_Pain",nextState:587},{sprite:44,frame:5,fullbright:!0,tics:6,action:null,nextState:596},{sprite:44,frame:6,fullbright:!0,tics:6,action:"A_Scream",nextState:597},{sprite:44,frame:7,fullbright:!0,tics:6,action:null,nextState:598},{sprite:44,frame:8,fullbright:!0,tics:6,action:"A_Fall",nextState:599},{sprite:44,frame:9,fullbright:!1,tics:6,action:null,nextState:600},{sprite:44,frame:10,fullbright:!1,tics:6,action:null,nextState:0},{sprite:45,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:602},{sprite:45,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:601},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Metal",nextState:604},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:605},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:606},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:607},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Metal",nextState:608},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:609},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:610},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:611},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Metal",nextState:612},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:613},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:614},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:603},{sprite:45,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:616},{sprite:45,frame:6,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:617},{sprite:45,frame:7,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:618},{sprite:45,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:616},{sprite:45,frame:8,fullbright:!1,tics:3,action:null,nextState:620},{sprite:45,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:603},{sprite:45,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:622},{sprite:45,frame:10,fullbright:!1,tics:10,action:"A_Fall",nextState:623},{sprite:45,frame:11,fullbright:!1,tics:10,action:null,nextState:624},{sprite:45,frame:12,fullbright:!1,tics:10,action:null,nextState:625},{sprite:45,frame:13,fullbright:!1,tics:10,action:null,nextState:626},{sprite:45,frame:14,fullbright:!1,tics:10,action:null,nextState:627},{sprite:45,frame:15,fullbright:!1,tics:10,action:null,nextState:628},{sprite:45,frame:16,fullbright:!1,tics:10,action:null,nextState:629},{sprite:45,frame:17,fullbright:!1,tics:10,action:null,nextState:630},{sprite:45,frame:18,fullbright:!1,tics:30,action:null,nextState:631},{sprite:45,frame:18,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:633},{sprite:46,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:632},{sprite:46,frame:0,fullbright:!1,tics:20,action:null,nextState:635},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:636},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:637},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:638},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:639},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:640},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:641},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:642},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:643},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:644},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:645},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:646},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:635},{sprite:46,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:648},{sprite:46,frame:6,fullbright:!0,tics:4,action:"A_BspiAttack",nextState:649},{sprite:46,frame:7,fullbright:!0,tics:4,action:null,nextState:650},{sprite:46,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:648},{sprite:46,frame:8,fullbright:!1,tics:3,action:null,nextState:652},{sprite:46,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:635},{sprite:46,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:654},{sprite:46,frame:10,fullbright:!1,tics:7,action:"A_Fall",nextState:655},{sprite:46,frame:11,fullbright:!1,tics:7,action:null,nextState:656},{sprite:46,frame:12,fullbright:!1,tics:7,action:null,nextState:657},{sprite:46,frame:13,fullbright:!1,tics:7,action:null,nextState:658},{sprite:46,frame:14,fullbright:!1,tics:7,action:null,nextState:659},{sprite:46,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:15,fullbright:!1,tics:5,action:null,nextState:661},{sprite:46,frame:14,fullbright:!1,tics:5,action:null,nextState:662},{sprite:46,frame:13,fullbright:!1,tics:5,action:null,nextState:663},{sprite:46,frame:12,fullbright:!1,tics:5,action:null,nextState:664},{sprite:46,frame:11,fullbright:!1,tics:5,action:null,nextState:665},{sprite:46,frame:10,fullbright:!1,tics:5,action:null,nextState:666},{sprite:46,frame:9,fullbright:!1,tics:5,action:null,nextState:635},{sprite:47,frame:0,fullbright:!0,tics:5,action:null,nextState:668},{sprite:47,frame:1,fullbright:!0,tics:5,action:null,nextState:667},{sprite:48,frame:0,fullbright:!0,tics:5,action:null,nextState:670},{sprite:48,frame:1,fullbright:!0,tics:5,action:null,nextState:671},{sprite:48,frame:2,fullbright:!0,tics:5,action:null,nextState:672},{sprite:48,frame:3,fullbright:!0,tics:5,action:null,nextState:673},{sprite:48,frame:4,fullbright:!0,tics:5,action:null,nextState:0},{sprite:49,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:675},{sprite:49,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:674},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Hoof",nextState:677},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:678},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:679},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:680},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:681},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:682},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Metal",nextState:683},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:676},{sprite:49,frame:4,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:685},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:686},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:687},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:688},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:689},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:676},{sprite:49,frame:6,fullbright:!1,tics:10,action:"A_Pain",nextState:676},{sprite:49,frame:7,fullbright:!1,tics:10,action:null,nextState:692},{sprite:49,frame:8,fullbright:!1,tics:10,action:"A_Scream",nextState:693},{sprite:49,frame:9,fullbright:!1,tics:10,action:null,nextState:694},{sprite:49,frame:10,fullbright:!1,tics:10,action:null,nextState:695},{sprite:49,frame:11,fullbright:!1,tics:10,action:null,nextState:696},{sprite:49,frame:12,fullbright:!1,tics:10,action:"A_Fall",nextState:697},{sprite:49,frame:13,fullbright:!1,tics:10,action:null,nextState:698},{sprite:49,frame:14,fullbright:!1,tics:10,action:null,nextState:699},{sprite:49,frame:15,fullbright:!1,tics:30,action:null,nextState:700},{sprite:49,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:50,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:701},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:703},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:704},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:705},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:706},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:707},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:702},{sprite:50,frame:3,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:709},{sprite:50,frame:4,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:710},{sprite:50,frame:5,fullbright:!0,tics:5,action:"A_FaceTarget",nextState:711},{sprite:50,frame:5,fullbright:!0,tics:0,action:"A_PainAttack",nextState:702},{sprite:50,frame:6,fullbright:!1,tics:6,action:null,nextState:713},{sprite:50,frame:6,fullbright:!1,tics:6,action:"A_Pain",nextState:702},{sprite:50,frame:7,fullbright:!0,tics:8,action:null,nextState:715},{sprite:50,frame:8,fullbright:!0,tics:8,action:"A_Scream",nextState:716},{sprite:50,frame:9,fullbright:!0,tics:8,action:null,nextState:717},{sprite:50,frame:10,fullbright:!0,tics:8,action:null,nextState:718},{sprite:50,frame:11,fullbright:!0,tics:8,action:"A_PainDie",nextState:719},{sprite:50,frame:12,fullbright:!0,tics:8,action:null,nextState:0},{sprite:50,frame:12,fullbright:!1,tics:8,action:null,nextState:721},{sprite:50,frame:11,fullbright:!1,tics:8,action:null,nextState:722},{sprite:50,frame:10,fullbright:!1,tics:8,action:null,nextState:723},{sprite:50,frame:9,fullbright:!1,tics:8,action:null,nextState:724},{sprite:50,frame:8,fullbright:!1,tics:8,action:null,nextState:725},{sprite:50,frame:7,fullbright:!1,tics:8,action:null,nextState:702},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:727},{sprite:51,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:726},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:729},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:730},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:731},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:732},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:733},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:734},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:735},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:728},{sprite:51,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:737},{sprite:51,frame:5,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:738},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:739},{sprite:51,frame:5,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:740},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:741},{sprite:51,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:737},{sprite:51,frame:7,fullbright:!1,tics:3,action:null,nextState:743},{sprite:51,frame:7,fullbright:!1,tics:3,action:"A_Pain",nextState:728},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:745},{sprite:51,frame:9,fullbright:!1,tics:5,action:"A_Scream",nextState:746},{sprite:51,frame:10,fullbright:!1,tics:5,action:"A_Fall",nextState:747},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:748},{sprite:51,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:13,fullbright:!1,tics:5,action:null,nextState:750},{sprite:51,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:751},{sprite:51,frame:15,fullbright:!1,tics:5,action:"A_Fall",nextState:752},{sprite:51,frame:16,fullbright:!1,tics:5,action:null,nextState:753},{sprite:51,frame:17,fullbright:!1,tics:5,action:null,nextState:754},{sprite:51,frame:18,fullbright:!1,tics:5,action:null,nextState:755},{sprite:51,frame:19,fullbright:!1,tics:5,action:null,nextState:756},{sprite:51,frame:20,fullbright:!1,tics:5,action:null,nextState:757},{sprite:51,frame:21,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:12,fullbright:!1,tics:5,action:null,nextState:759},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:760},{sprite:51,frame:10,fullbright:!1,tics:5,action:null,nextState:761},{sprite:51,frame:9,fullbright:!1,tics:5,action:null,nextState:762},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:728},{sprite:52,frame:0,fullbright:!1,tics:-1,action:null,nextState:763},{sprite:52,frame:0,fullbright:!1,tics:6,action:null,nextState:765},{sprite:52,frame:1,fullbright:!1,tics:6,action:null,nextState:766},{sprite:52,frame:2,fullbright:!1,tics:6,action:"A_Scream",nextState:767},{sprite:52,frame:3,fullbright:!1,tics:6,action:null,nextState:768},{sprite:52,frame:4,fullbright:!1,tics:6,action:null,nextState:769},{sprite:52,frame:5,fullbright:!1,tics:6,action:null,nextState:770},{sprite:52,frame:6,fullbright:!1,tics:6,action:null,nextState:771},{sprite:52,frame:7,fullbright:!1,tics:6,action:null,nextState:772},{sprite:52,frame:8,fullbright:!1,tics:6,action:null,nextState:773},{sprite:52,frame:9,fullbright:!1,tics:6,action:null,nextState:774},{sprite:52,frame:10,fullbright:!1,tics:6,action:"A_KeenDie",nextState:775},{sprite:52,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:52,frame:12,fullbright:!1,tics:4,action:null,nextState:777},{sprite:52,frame:12,fullbright:!1,tics:8,action:"A_Pain",nextState:763},{sprite:53,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:53,frame:1,fullbright:!1,tics:36,action:"A_BrainPain",nextState:778},{sprite:53,frame:0,fullbright:!1,tics:100,action:"A_BrainScream",nextState:781},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:782},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:783},{sprite:53,frame:0,fullbright:!1,tics:-1,action:"A_BrainDie",nextState:0},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:784},{sprite:51,frame:0,fullbright:!1,tics:181,action:"A_BrainAwake",nextState:786},{sprite:51,frame:0,fullbright:!1,tics:150,action:"A_BrainSpit",nextState:786},{sprite:54,frame:0,fullbright:!0,tics:3,action:"A_SpawnSound",nextState:788},{sprite:54,frame:1,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:789},{sprite:54,frame:2,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:790},{sprite:54,frame:3,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:787},{sprite:32,frame:0,fullbright:!0,tics:4,action:"A_Fire",nextState:792},{sprite:32,frame:1,fullbright:!0,tics:4,action:"A_Fire",nextState:793},{sprite:32,frame:2,fullbright:!0,tics:4,action:"A_Fire",nextState:794},{sprite:32,frame:3,fullbright:!0,tics:4,action:"A_Fire",nextState:795},{sprite:32,frame:4,fullbright:!0,tics:4,action:"A_Fire",nextState:796},{sprite:32,frame:5,fullbright:!0,tics:4,action:"A_Fire",nextState:797},{sprite:32,frame:6,fullbright:!0,tics:4,action:"A_Fire",nextState:798},{sprite:32,frame:7,fullbright:!0,tics:4,action:"A_Fire",nextState:0},{sprite:22,frame:1,fullbright:!0,tics:10,action:null,nextState:800},{sprite:22,frame:2,fullbright:!0,tics:10,action:null,nextState:801},{sprite:22,frame:3,fullbright:!0,tics:10,action:"A_BrainExplode",nextState:0},{sprite:55,frame:0,fullbright:!1,tics:6,action:null,nextState:803},{sprite:55,frame:1,fullbright:!0,tics:7,action:null,nextState:802},{sprite:56,frame:0,fullbright:!1,tics:6,action:null,nextState:805},{sprite:56,frame:1,fullbright:!0,tics:6,action:null,nextState:804},{sprite:57,frame:0,fullbright:!1,tics:6,action:null,nextState:807},{sprite:57,frame:1,fullbright:!1,tics:6,action:null,nextState:806},{sprite:58,frame:0,fullbright:!0,tics:5,action:null,nextState:809},{sprite:58,frame:1,fullbright:!0,tics:5,action:"A_Scream",nextState:810},{sprite:58,frame:2,fullbright:!0,tics:5,action:null,nextState:811},{sprite:58,frame:3,fullbright:!0,tics:10,action:"A_Explode",nextState:812},{sprite:58,frame:4,fullbright:!0,tics:10,action:null,nextState:0},{sprite:59,frame:0,fullbright:!0,tics:4,action:null,nextState:814},{sprite:59,frame:1,fullbright:!0,tics:4,action:null,nextState:815},{sprite:59,frame:2,fullbright:!0,tics:4,action:null,nextState:813},{sprite:60,frame:0,fullbright:!1,tics:6,action:null,nextState:817},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:818},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:819},{sprite:60,frame:3,fullbright:!1,tics:6,action:null,nextState:820},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:821},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:816},{sprite:61,frame:0,fullbright:!1,tics:6,action:null,nextState:823},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:824},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:825},{sprite:61,frame:3,fullbright:!1,tics:6,action:null,nextState:826},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:827},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:822},{sprite:62,frame:0,fullbright:!1,tics:10,action:null,nextState:829},{sprite:62,frame:1,fullbright:!0,tics:10,action:null,nextState:828},{sprite:63,frame:0,fullbright:!1,tics:10,action:null,nextState:831},{sprite:63,frame:1,fullbright:!0,tics:10,action:null,nextState:830},{sprite:64,frame:0,fullbright:!1,tics:10,action:null,nextState:833},{sprite:64,frame:1,fullbright:!0,tics:10,action:null,nextState:832},{sprite:65,frame:0,fullbright:!1,tics:10,action:null,nextState:835},{sprite:65,frame:1,fullbright:!0,tics:10,action:null,nextState:834},{sprite:66,frame:0,fullbright:!1,tics:10,action:null,nextState:837},{sprite:66,frame:1,fullbright:!0,tics:10,action:null,nextState:836},{sprite:67,frame:0,fullbright:!1,tics:10,action:null,nextState:839},{sprite:67,frame:1,fullbright:!0,tics:10,action:null,nextState:838},{sprite:68,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:69,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:70,frame:0,fullbright:!0,tics:6,action:null,nextState:843},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:844},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:845},{sprite:70,frame:3,fullbright:!0,tics:6,action:null,nextState:846},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:847},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:842},{sprite:71,frame:0,fullbright:!0,tics:6,action:null,nextState:849},{sprite:71,frame:1,fullbright:!0,tics:6,action:null,nextState:850},{sprite:71,frame:2,fullbright:!0,tics:6,action:null,nextState:851},{sprite:71,frame:3,fullbright:!0,tics:6,action:null,nextState:848},{sprite:72,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:73,frame:0,fullbright:!0,tics:6,action:null,nextState:854},{sprite:73,frame:1,fullbright:!0,tics:6,action:null,nextState:855},{sprite:73,frame:2,fullbright:!0,tics:6,action:null,nextState:856},{sprite:73,frame:3,fullbright:!0,tics:6,action:null,nextState:853},{sprite:74,frame:0,fullbright:!0,tics:6,action:null,nextState:858},{sprite:74,frame:1,fullbright:!0,tics:6,action:null,nextState:859},{sprite:74,frame:2,fullbright:!0,tics:6,action:null,nextState:860},{sprite:74,frame:3,fullbright:!0,tics:6,action:null,nextState:857},{sprite:75,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:76,frame:0,fullbright:!0,tics:6,action:null,nextState:863},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:864},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:865},{sprite:76,frame:3,fullbright:!0,tics:6,action:null,nextState:866},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:867},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:862},{sprite:77,frame:0,fullbright:!0,tics:6,action:null,nextState:869},{sprite:77,frame:1,fullbright:!1,tics:6,action:null,nextState:868},{sprite:78,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:79,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:80,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:81,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:82,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:83,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:84,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:85,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:86,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:87,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:88,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:89,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:90,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:91,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:92,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:93,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:94,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:95,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:96,frame:0,fullbright:!1,tics:10,action:null,nextState:889},{sprite:96,frame:1,fullbright:!1,tics:15,action:null,nextState:890},{sprite:96,frame:2,fullbright:!1,tics:8,action:null,nextState:891},{sprite:96,frame:1,fullbright:!1,tics:6,action:null,nextState:888},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:18,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:97,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:98,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:99,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:100,frame:0,fullbright:!0,tics:6,action:null,nextState:898},{sprite:100,frame:1,fullbright:!0,tics:6,action:null,nextState:897},{sprite:101,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:102,frame:0,fullbright:!1,tics:6,action:null,nextState:901},{sprite:102,frame:1,fullbright:!1,tics:8,action:null,nextState:900},{sprite:103,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:104,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:105,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:106,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:107,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:108,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:109,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:110,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:111,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:112,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:113,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:114,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:115,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:116,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:117,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:118,frame:0,fullbright:!0,tics:6,action:null,nextState:918},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:919},{sprite:118,frame:2,fullbright:!0,tics:6,action:null,nextState:920},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:917},{sprite:119,frame:0,fullbright:!0,tics:6,action:null,nextState:922},{sprite:119,frame:1,fullbright:!0,tics:6,action:null,nextState:923},{sprite:119,frame:2,fullbright:!0,tics:6,action:null,nextState:921},{sprite:120,frame:0,fullbright:!1,tics:14,action:null,nextState:925},{sprite:120,frame:1,fullbright:!1,tics:14,action:null,nextState:924},{sprite:121,frame:0,fullbright:!0,tics:4,action:null,nextState:927},{sprite:121,frame:1,fullbright:!0,tics:4,action:null,nextState:928},{sprite:121,frame:2,fullbright:!0,tics:4,action:null,nextState:929},{sprite:121,frame:3,fullbright:!0,tics:4,action:null,nextState:926},{sprite:122,frame:0,fullbright:!0,tics:4,action:null,nextState:931},{sprite:122,frame:1,fullbright:!0,tics:4,action:null,nextState:932},{sprite:122,frame:2,fullbright:!0,tics:4,action:null,nextState:933},{sprite:122,frame:3,fullbright:!0,tics:4,action:null,nextState:930},{sprite:123,frame:0,fullbright:!0,tics:4,action:null,nextState:935},{sprite:123,frame:1,fullbright:!0,tics:4,action:null,nextState:936},{sprite:123,frame:2,fullbright:!0,tics:4,action:null,nextState:937},{sprite:123,frame:3,fullbright:!0,tics:4,action:null,nextState:934},{sprite:124,frame:0,fullbright:!0,tics:4,action:null,nextState:939},{sprite:124,frame:1,fullbright:!0,tics:4,action:null,nextState:940},{sprite:124,frame:2,fullbright:!0,tics:4,action:null,nextState:941},{sprite:124,frame:3,fullbright:!0,tics:4,action:null,nextState:938},{sprite:125,frame:0,fullbright:!0,tics:4,action:null,nextState:943},{sprite:125,frame:1,fullbright:!0,tics:4,action:null,nextState:944},{sprite:125,frame:2,fullbright:!0,tics:4,action:null,nextState:945},{sprite:125,frame:3,fullbright:!0,tics:4,action:null,nextState:942},{sprite:126,frame:0,fullbright:!0,tics:4,action:null,nextState:947},{sprite:126,frame:1,fullbright:!0,tics:4,action:null,nextState:948},{sprite:126,frame:2,fullbright:!0,tics:4,action:null,nextState:949},{sprite:126,frame:3,fullbright:!0,tics:4,action:null,nextState:946},{sprite:127,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:128,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:129,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:130,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:131,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:132,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:133,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:134,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:135,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:136,frame:0,fullbright:!0,tics:4,action:null,nextState:960},{sprite:136,frame:1,fullbright:!0,tics:4,action:null,nextState:961},{sprite:136,frame:2,fullbright:!0,tics:4,action:null,nextState:962},{sprite:136,frame:3,fullbright:!0,tics:4,action:null,nextState:959},{sprite:137,frame:0,fullbright:!0,tics:4,action:null,nextState:964},{sprite:137,frame:1,fullbright:!0,tics:4,action:null,nextState:965},{sprite:137,frame:2,fullbright:!0,tics:4,action:null,nextState:966},{sprite:137,frame:3,fullbright:!0,tics:4,action:null,nextState:963}],_e=[{doomedNum:-1,spawnState:149,spawnHealth:100,seeState:150,seeSound:"sfx_None",reactionTime:0,attackSound:"sfx_None",painState:156,painChance:255,painSound:"sfx_plpain",meleeState:0,missileState:154,deathState:158,xdeathState:165,deathSound:"sfx_pldeth",speed:0,radius:1048576,height:3670016,mass:100,damage:0,activeSound:"sfx_None",flags:33557510,raiseState:0},{doomedNum:3004,spawnState:174,spawnHealth:20,seeState:176,seeSound:"sfx_posit1",reactionTime:8,attackSound:"sfx_pistol",painState:187,painChance:200,painSound:"sfx_popain",meleeState:0,missileState:184,deathState:189,xdeathState:194,deathSound:"sfx_podth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:203},{doomedNum:9,spawnState:207,spawnHealth:30,seeState:209,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:220,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:217,deathState:222,xdeathState:227,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:236},{doomedNum:64,spawnState:241,spawnHealth:700,seeState:243,seeSound:"sfx_vilsit",reactionTime:8,attackSound:"0",painState:269,painChance:10,painSound:"sfx_vipain",meleeState:0,missileState:255,deathState:271,xdeathState:0,deathSound:"sfx_vildth",speed:15,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_vilact",flags:4194310,raiseState:0},{doomedNum:-1,spawnState:281,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:66,spawnState:321,spawnHealth:300,seeState:323,seeSound:"sfx_skesit",reactionTime:8,attackSound:"0",painState:343,painChance:100,painSound:"sfx_popain",meleeState:335,missileState:339,deathState:345,xdeathState:0,deathSound:"sfx_skedth",speed:10,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_skeact",flags:4194310,raiseState:351},{doomedNum:-1,spawnState:316,spawnHealth:1e3,seeState:0,seeSound:"sfx_skeatk",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:318,xdeathState:0,deathSound:"sfx_barexp",speed:655360,radius:720896,height:524288,mass:100,damage:10,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:311,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:67,spawnState:362,spawnHealth:600,seeState:364,seeSound:"sfx_mansit",reactionTime:8,attackSound:"0",painState:386,painChance:80,painSound:"sfx_mnpain",meleeState:0,missileState:376,deathState:388,xdeathState:0,deathSound:"sfx_mandth",speed:8,radius:3145728,height:4194304,mass:1e3,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:398},{doomedNum:-1,spawnState:357,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:359,xdeathState:0,deathSound:"sfx_firxpl",speed:1310720,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:65,spawnState:406,spawnHealth:70,seeState:408,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:420,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:416,deathState:422,xdeathState:429,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:435},{doomedNum:3001,spawnState:442,spawnHealth:60,seeState:444,seeSound:"sfx_bgsit1",reactionTime:8,attackSound:"0",painState:455,painChance:200,painSound:"sfx_popain",meleeState:452,missileState:452,deathState:457,xdeathState:462,deathSound:"sfx_bgdth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_bgact",flags:4194310,raiseState:470},{doomedNum:3002,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:496},{doomedNum:58,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4456454,raiseState:496},{doomedNum:3005,spawnState:502,spawnHealth:400,seeState:503,seeSound:"sfx_cacsit",reactionTime:8,attackSound:"0",painState:507,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:504,deathState:510,xdeathState:0,deathSound:"sfx_cacdth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:516},{doomedNum:3003,spawnState:527,spawnHealth:1e3,seeState:529,seeSound:"sfx_brssit",reactionTime:8,attackSound:"0",painState:540,painChance:50,painSound:"sfx_dmpain",meleeState:537,missileState:537,deathState:542,xdeathState:0,deathSound:"sfx_brsdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:549},{doomedNum:-1,spawnState:522,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:524,xdeathState:0,deathSound:"sfx_firxpl",speed:983040,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:69,spawnState:556,spawnHealth:500,seeState:558,seeSound:"sfx_kntsit",reactionTime:8,attackSound:"0",painState:569,painChance:50,painSound:"sfx_dmpain",meleeState:566,missileState:566,deathState:571,xdeathState:0,deathSound:"sfx_kntdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:578},{doomedNum:3006,spawnState:585,spawnHealth:100,seeState:587,seeSound:"0",reactionTime:8,attackSound:"sfx_sklatk",painState:593,painChance:256,painSound:"sfx_dmpain",meleeState:0,missileState:589,deathState:595,xdeathState:0,deathSound:"sfx_firxpl",speed:8,radius:1048576,height:3670016,mass:50,damage:3,activeSound:"sfx_dmact",flags:16902,raiseState:0},{doomedNum:7,spawnState:601,spawnHealth:3e3,seeState:603,seeSound:"sfx_spisit",reactionTime:8,attackSound:"sfx_shotgn",painState:619,painChance:40,painSound:"sfx_dmpain",meleeState:0,missileState:615,deathState:621,xdeathState:0,deathSound:"sfx_spidth",speed:12,radius:8388608,height:6553600,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:68,spawnState:632,spawnHealth:500,seeState:634,seeSound:"sfx_bspsit",reactionTime:8,attackSound:"0",painState:651,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:647,deathState:653,xdeathState:0,deathSound:"sfx_bspdth",speed:12,radius:4194304,height:4194304,mass:600,damage:0,activeSound:"sfx_bspact",flags:4194310,raiseState:660},{doomedNum:16,spawnState:674,spawnHealth:4e3,seeState:676,seeSound:"sfx_cybsit",reactionTime:8,attackSound:"0",painState:690,painChance:20,painSound:"sfx_dmpain",meleeState:0,missileState:684,deathState:691,xdeathState:0,deathSound:"sfx_cybdth",speed:16,radius:2621440,height:7208960,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:71,spawnState:701,spawnHealth:400,seeState:702,seeSound:"sfx_pesit",reactionTime:8,attackSound:"0",painState:712,painChance:128,painSound:"sfx_pepain",meleeState:0,missileState:708,deathState:714,xdeathState:0,deathSound:"sfx_pedth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:720},{doomedNum:84,spawnState:726,spawnHealth:50,seeState:728,seeSound:"sfx_sssit",reactionTime:8,attackSound:"0",painState:742,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:736,deathState:744,xdeathState:749,deathSound:"sfx_ssdth",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:758},{doomedNum:72,spawnState:763,spawnHealth:100,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:776,painChance:256,painSound:"sfx_keenpn",meleeState:0,missileState:0,deathState:764,xdeathState:0,deathSound:"sfx_keendt",speed:0,radius:1048576,height:4718592,mass:1e7,damage:0,activeSound:"sfx_None",flags:4195078,raiseState:0},{doomedNum:88,spawnState:778,spawnHealth:250,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:779,painChance:255,painSound:"sfx_bospn",meleeState:0,missileState:0,deathState:780,xdeathState:0,deathSound:"sfx_bosdth",speed:0,radius:1048576,height:1048576,mass:1e7,damage:0,activeSound:"sfx_None",flags:6,raiseState:0},{doomedNum:89,spawnState:784,spawnHealth:1e3,seeState:785,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:87,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:787,spawnHealth:1e3,seeState:0,seeSound:"sfx_bospit",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:2097152,mass:100,damage:3,activeSound:"sfx_None",flags:71184,raiseState:0},{doomedNum:-1,spawnState:791,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2035,spawnState:806,spawnHealth:20,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:808,xdeathState:0,deathSound:"sfx_barexp",speed:0,radius:655360,height:2752512,mass:100,damage:0,activeSound:"sfx_None",flags:524294,raiseState:0},{doomedNum:-1,spawnState:97,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:99,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:3,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:102,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:104,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:114,spawnHealth:1e3,seeState:0,seeSound:"sfx_rlaunc",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:127,xdeathState:0,deathSound:"sfx_barexp",speed:1310720,radius:720896,height:524288,mass:100,damage:20,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:107,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:109,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:115,spawnHealth:1e3,seeState:0,seeSound:"0",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:117,xdeathState:0,deathSound:"sfx_rxplod",speed:1638400,radius:851968,height:524288,mass:100,damage:100,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:667,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:669,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:93,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:90,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:-1,spawnState:130,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:142,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:14,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:123,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2018,spawnState:802,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2019,spawnState:804,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2014,spawnState:816,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2015,spawnState:822,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:5,spawnState:828,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:13,spawnState:830,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:6,spawnState:832,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:39,spawnState:838,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:38,spawnState:836,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:40,spawnState:834,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:2011,spawnState:840,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2012,spawnState:841,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2013,spawnState:842,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2022,spawnState:848,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2023,spawnState:852,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2024,spawnState:853,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2025,spawnState:861,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2026,spawnState:862,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2045,spawnState:868,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:83,spawnState:857,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2007,spawnState:870,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2048,spawnState:871,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2010,spawnState:872,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2046,spawnState:873,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2047,spawnState:874,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:17,spawnState:875,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2008,spawnState:876,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2049,spawnState:877,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:8,spawnState:878,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2006,spawnState:879,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2002,spawnState:880,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2005,spawnState:881,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2003,spawnState:882,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2004,spawnState:883,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2001,spawnState:884,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:82,spawnState:885,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:85,spawnState:959,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:86,spawnState:963,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:2028,spawnState:886,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:30,spawnState:907,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:31,spawnState:908,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:32,spawnState:909,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:33,spawnState:910,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:37,spawnState:913,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:36,spawnState:924,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:41,spawnState:917,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:42,spawnState:921,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:43,spawnState:914,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:44,spawnState:926,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:45,spawnState:930,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:46,spawnState:934,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:55,spawnState:938,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:56,spawnState:942,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:57,spawnState:946,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:47,spawnState:906,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:48,spawnState:916,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:34,spawnState:911,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:35,spawnState:912,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:49,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:50,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:51,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:52,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:53,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:59,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:60,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:61,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:62,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:63,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:22,spawnState:515,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:15,spawnState:164,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:18,spawnState:193,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:21,spawnState:495,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:23,spawnState:600,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:20,spawnState:461,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:19,spawnState:226,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:10,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:12,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:28,spawnState:894,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:24,spawnState:895,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:27,spawnState:896,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:29,spawnState:897,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:25,spawnState:899,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:26,spawnState:900,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:54,spawnState:915,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:2097152,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:70,spawnState:813,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:73,spawnState:950,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:74,spawnState:951,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:75,spawnState:952,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:76,spawnState:953,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:77,spawnState:954,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:78,spawnState:955,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:79,spawnState:956,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:80,spawnState:957,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:81,spawnState:958,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0}],Ms=new Map(_e.map((e,t)=>[e.doomedNum,t]).filter(([e])=>e>=0)),qe={S_NULL:0,S_LIGHTDONE:1,S_PUNCH:2,S_PUNCHDOWN:3,S_PUNCHUP:4,S_PUNCH1:5,S_PUNCH2:6,S_PUNCH3:7,S_PUNCH4:8,S_PUNCH5:9,S_PISTOL:10,S_PISTOLDOWN:11,S_PISTOLUP:12,S_PISTOL1:13,S_PISTOL2:14,S_PISTOL3:15,S_PISTOL4:16,S_PISTOLFLASH:17,S_SGUN:18,S_SGUNDOWN:19,S_SGUNUP:20,S_SGUN1:21,S_SGUN2:22,S_SGUN3:23,S_SGUN4:24,S_SGUN5:25,S_SGUN6:26,S_SGUN7:27,S_SGUN8:28,S_SGUN9:29,S_SGUNFLASH1:30,S_SGUNFLASH2:31,S_DSGUN:32,S_DSGUNDOWN:33,S_DSGUNUP:34,S_DSGUN1:35,S_DSGUN2:36,S_DSGUN3:37,S_DSGUN4:38,S_DSGUN5:39,S_DSGUN6:40,S_DSGUN7:41,S_DSGUN8:42,S_DSGUN9:43,S_DSGUN10:44,S_DSNR1:45,S_DSNR2:46,S_DSGUNFLASH1:47,S_DSGUNFLASH2:48,S_CHAIN:49,S_CHAINDOWN:50,S_CHAINUP:51,S_CHAIN1:52,S_CHAIN2:53,S_CHAIN3:54,S_CHAINFLASH1:55,S_CHAINFLASH2:56,S_MISSILE:57,S_MISSILEDOWN:58,S_MISSILEUP:59,S_MISSILE1:60,S_MISSILE2:61,S_MISSILE3:62,S_MISSILEFLASH1:63,S_MISSILEFLASH2:64,S_MISSILEFLASH3:65,S_MISSILEFLASH4:66,S_SAW:67,S_SAWB:68,S_SAWDOWN:69,S_SAWUP:70,S_SAW1:71,S_SAW2:72,S_SAW3:73,S_PLASMA:74,S_PLASMADOWN:75,S_PLASMAUP:76,S_PLASMA1:77,S_PLASMA2:78,S_PLASMAFLASH1:79,S_PLASMAFLASH2:80,S_BFG:81,S_BFGDOWN:82,S_BFGUP:83,S_BFG1:84,S_BFG2:85,S_BFG3:86,S_BFG4:87,S_BFGFLASH1:88,S_BFGFLASH2:89,S_BLOOD1:90,S_BLOOD2:91,S_BLOOD3:92,S_PUFF1:93,S_PUFF2:94,S_PUFF3:95,S_PUFF4:96,S_TBALL1:97,S_TBALL2:98,S_TBALLX1:99,S_TBALLX2:100,S_TBALLX3:101,S_RBALL1:102,S_RBALL2:103,S_RBALLX1:104,S_RBALLX2:105,S_RBALLX3:106,S_PLASBALL:107,S_PLASBALL2:108,S_PLASEXP:109,S_PLASEXP2:110,S_PLASEXP3:111,S_PLASEXP4:112,S_PLASEXP5:113,S_ROCKET:114,S_BFGSHOT:115,S_BFGSHOT2:116,S_BFGLAND:117,S_BFGLAND2:118,S_BFGLAND3:119,S_BFGLAND4:120,S_BFGLAND5:121,S_BFGLAND6:122,S_BFGEXP:123,S_BFGEXP2:124,S_BFGEXP3:125,S_BFGEXP4:126,S_EXPLODE1:127,S_EXPLODE2:128,S_EXPLODE3:129,S_TFOG:130,S_TFOG01:131,S_TFOG02:132,S_TFOG2:133,S_TFOG3:134,S_TFOG4:135,S_TFOG5:136,S_TFOG6:137,S_TFOG7:138,S_TFOG8:139,S_TFOG9:140,S_TFOG10:141,S_IFOG:142,S_IFOG01:143,S_IFOG02:144,S_IFOG2:145,S_IFOG3:146,S_IFOG4:147,S_IFOG5:148,S_PLAY:149,S_PLAY_RUN1:150,S_PLAY_RUN2:151,S_PLAY_RUN3:152,S_PLAY_RUN4:153,S_PLAY_ATK1:154,S_PLAY_ATK2:155,S_PLAY_PAIN:156,S_PLAY_PAIN2:157,S_PLAY_DIE1:158,S_PLAY_DIE2:159,S_PLAY_DIE3:160,S_PLAY_DIE4:161,S_PLAY_DIE5:162,S_PLAY_DIE6:163,S_PLAY_DIE7:164,S_PLAY_XDIE1:165,S_PLAY_XDIE2:166,S_PLAY_XDIE3:167,S_PLAY_XDIE4:168,S_PLAY_XDIE5:169,S_PLAY_XDIE6:170,S_PLAY_XDIE7:171,S_PLAY_XDIE8:172,S_PLAY_XDIE9:173,S_POSS_STND:174,S_POSS_STND2:175,S_POSS_RUN1:176,S_POSS_RUN2:177,S_POSS_RUN3:178,S_POSS_RUN4:179,S_POSS_RUN5:180,S_POSS_RUN6:181,S_POSS_RUN7:182,S_POSS_RUN8:183,S_POSS_ATK1:184,S_POSS_ATK2:185,S_POSS_ATK3:186,S_POSS_PAIN:187,S_POSS_PAIN2:188,S_POSS_DIE1:189,S_POSS_DIE2:190,S_POSS_DIE3:191,S_POSS_DIE4:192,S_POSS_DIE5:193,S_POSS_XDIE1:194,S_POSS_XDIE2:195,S_POSS_XDIE3:196,S_POSS_XDIE4:197,S_POSS_XDIE5:198,S_POSS_XDIE6:199,S_POSS_XDIE7:200,S_POSS_XDIE8:201,S_POSS_XDIE9:202,S_POSS_RAISE1:203,S_POSS_RAISE2:204,S_POSS_RAISE3:205,S_POSS_RAISE4:206,S_SPOS_STND:207,S_SPOS_STND2:208,S_SPOS_RUN1:209,S_SPOS_RUN2:210,S_SPOS_RUN3:211,S_SPOS_RUN4:212,S_SPOS_RUN5:213,S_SPOS_RUN6:214,S_SPOS_RUN7:215,S_SPOS_RUN8:216,S_SPOS_ATK1:217,S_SPOS_ATK2:218,S_SPOS_ATK3:219,S_SPOS_PAIN:220,S_SPOS_PAIN2:221,S_SPOS_DIE1:222,S_SPOS_DIE2:223,S_SPOS_DIE3:224,S_SPOS_DIE4:225,S_SPOS_DIE5:226,S_SPOS_XDIE1:227,S_SPOS_XDIE2:228,S_SPOS_XDIE3:229,S_SPOS_XDIE4:230,S_SPOS_XDIE5:231,S_SPOS_XDIE6:232,S_SPOS_XDIE7:233,S_SPOS_XDIE8:234,S_SPOS_XDIE9:235,S_SPOS_RAISE1:236,S_SPOS_RAISE2:237,S_SPOS_RAISE3:238,S_SPOS_RAISE4:239,S_SPOS_RAISE5:240,S_VILE_STND:241,S_VILE_STND2:242,S_VILE_RUN1:243,S_VILE_RUN2:244,S_VILE_RUN3:245,S_VILE_RUN4:246,S_VILE_RUN5:247,S_VILE_RUN6:248,S_VILE_RUN7:249,S_VILE_RUN8:250,S_VILE_RUN9:251,S_VILE_RUN10:252,S_VILE_RUN11:253,S_VILE_RUN12:254,S_VILE_ATK1:255,S_VILE_ATK2:256,S_VILE_ATK3:257,S_VILE_ATK4:258,S_VILE_ATK5:259,S_VILE_ATK6:260,S_VILE_ATK7:261,S_VILE_ATK8:262,S_VILE_ATK9:263,S_VILE_ATK10:264,S_VILE_ATK11:265,S_VILE_HEAL1:266,S_VILE_HEAL2:267,S_VILE_HEAL3:268,S_VILE_PAIN:269,S_VILE_PAIN2:270,S_VILE_DIE1:271,S_VILE_DIE2:272,S_VILE_DIE3:273,S_VILE_DIE4:274,S_VILE_DIE5:275,S_VILE_DIE6:276,S_VILE_DIE7:277,S_VILE_DIE8:278,S_VILE_DIE9:279,S_VILE_DIE10:280,S_FIRE1:281,S_FIRE2:282,S_FIRE3:283,S_FIRE4:284,S_FIRE5:285,S_FIRE6:286,S_FIRE7:287,S_FIRE8:288,S_FIRE9:289,S_FIRE10:290,S_FIRE11:291,S_FIRE12:292,S_FIRE13:293,S_FIRE14:294,S_FIRE15:295,S_FIRE16:296,S_FIRE17:297,S_FIRE18:298,S_FIRE19:299,S_FIRE20:300,S_FIRE21:301,S_FIRE22:302,S_FIRE23:303,S_FIRE24:304,S_FIRE25:305,S_FIRE26:306,S_FIRE27:307,S_FIRE28:308,S_FIRE29:309,S_FIRE30:310,S_SMOKE1:311,S_SMOKE2:312,S_SMOKE3:313,S_SMOKE4:314,S_SMOKE5:315,S_TRACER:316,S_TRACER2:317,S_TRACEEXP1:318,S_TRACEEXP2:319,S_TRACEEXP3:320,S_SKEL_STND:321,S_SKEL_STND2:322,S_SKEL_RUN1:323,S_SKEL_RUN2:324,S_SKEL_RUN3:325,S_SKEL_RUN4:326,S_SKEL_RUN5:327,S_SKEL_RUN6:328,S_SKEL_RUN7:329,S_SKEL_RUN8:330,S_SKEL_RUN9:331,S_SKEL_RUN10:332,S_SKEL_RUN11:333,S_SKEL_RUN12:334,S_SKEL_FIST1:335,S_SKEL_FIST2:336,S_SKEL_FIST3:337,S_SKEL_FIST4:338,S_SKEL_MISS1:339,S_SKEL_MISS2:340,S_SKEL_MISS3:341,S_SKEL_MISS4:342,S_SKEL_PAIN:343,S_SKEL_PAIN2:344,S_SKEL_DIE1:345,S_SKEL_DIE2:346,S_SKEL_DIE3:347,S_SKEL_DIE4:348,S_SKEL_DIE5:349,S_SKEL_DIE6:350,S_SKEL_RAISE1:351,S_SKEL_RAISE2:352,S_SKEL_RAISE3:353,S_SKEL_RAISE4:354,S_SKEL_RAISE5:355,S_SKEL_RAISE6:356,S_FATSHOT1:357,S_FATSHOT2:358,S_FATSHOTX1:359,S_FATSHOTX2:360,S_FATSHOTX3:361,S_FATT_STND:362,S_FATT_STND2:363,S_FATT_RUN1:364,S_FATT_RUN2:365,S_FATT_RUN3:366,S_FATT_RUN4:367,S_FATT_RUN5:368,S_FATT_RUN6:369,S_FATT_RUN7:370,S_FATT_RUN8:371,S_FATT_RUN9:372,S_FATT_RUN10:373,S_FATT_RUN11:374,S_FATT_RUN12:375,S_FATT_ATK1:376,S_FATT_ATK2:377,S_FATT_ATK3:378,S_FATT_ATK4:379,S_FATT_ATK5:380,S_FATT_ATK6:381,S_FATT_ATK7:382,S_FATT_ATK8:383,S_FATT_ATK9:384,S_FATT_ATK10:385,S_FATT_PAIN:386,S_FATT_PAIN2:387,S_FATT_DIE1:388,S_FATT_DIE2:389,S_FATT_DIE3:390,S_FATT_DIE4:391,S_FATT_DIE5:392,S_FATT_DIE6:393,S_FATT_DIE7:394,S_FATT_DIE8:395,S_FATT_DIE9:396,S_FATT_DIE10:397,S_FATT_RAISE1:398,S_FATT_RAISE2:399,S_FATT_RAISE3:400,S_FATT_RAISE4:401,S_FATT_RAISE5:402,S_FATT_RAISE6:403,S_FATT_RAISE7:404,S_FATT_RAISE8:405,S_CPOS_STND:406,S_CPOS_STND2:407,S_CPOS_RUN1:408,S_CPOS_RUN2:409,S_CPOS_RUN3:410,S_CPOS_RUN4:411,S_CPOS_RUN5:412,S_CPOS_RUN6:413,S_CPOS_RUN7:414,S_CPOS_RUN8:415,S_CPOS_ATK1:416,S_CPOS_ATK2:417,S_CPOS_ATK3:418,S_CPOS_ATK4:419,S_CPOS_PAIN:420,S_CPOS_PAIN2:421,S_CPOS_DIE1:422,S_CPOS_DIE2:423,S_CPOS_DIE3:424,S_CPOS_DIE4:425,S_CPOS_DIE5:426,S_CPOS_DIE6:427,S_CPOS_DIE7:428,S_CPOS_XDIE1:429,S_CPOS_XDIE2:430,S_CPOS_XDIE3:431,S_CPOS_XDIE4:432,S_CPOS_XDIE5:433,S_CPOS_XDIE6:434,S_CPOS_RAISE1:435,S_CPOS_RAISE2:436,S_CPOS_RAISE3:437,S_CPOS_RAISE4:438,S_CPOS_RAISE5:439,S_CPOS_RAISE6:440,S_CPOS_RAISE7:441,S_TROO_STND:442,S_TROO_STND2:443,S_TROO_RUN1:444,S_TROO_RUN2:445,S_TROO_RUN3:446,S_TROO_RUN4:447,S_TROO_RUN5:448,S_TROO_RUN6:449,S_TROO_RUN7:450,S_TROO_RUN8:451,S_TROO_ATK1:452,S_TROO_ATK2:453,S_TROO_ATK3:454,S_TROO_PAIN:455,S_TROO_PAIN2:456,S_TROO_DIE1:457,S_TROO_DIE2:458,S_TROO_DIE3:459,S_TROO_DIE4:460,S_TROO_DIE5:461,S_TROO_XDIE1:462,S_TROO_XDIE2:463,S_TROO_XDIE3:464,S_TROO_XDIE4:465,S_TROO_XDIE5:466,S_TROO_XDIE6:467,S_TROO_XDIE7:468,S_TROO_XDIE8:469,S_TROO_RAISE1:470,S_TROO_RAISE2:471,S_TROO_RAISE3:472,S_TROO_RAISE4:473,S_TROO_RAISE5:474,S_SARG_STND:475,S_SARG_STND2:476,S_SARG_RUN1:477,S_SARG_RUN2:478,S_SARG_RUN3:479,S_SARG_RUN4:480,S_SARG_RUN5:481,S_SARG_RUN6:482,S_SARG_RUN7:483,S_SARG_RUN8:484,S_SARG_ATK1:485,S_SARG_ATK2:486,S_SARG_ATK3:487,S_SARG_PAIN:488,S_SARG_PAIN2:489,S_SARG_DIE1:490,S_SARG_DIE2:491,S_SARG_DIE3:492,S_SARG_DIE4:493,S_SARG_DIE5:494,S_SARG_DIE6:495,S_SARG_RAISE1:496,S_SARG_RAISE2:497,S_SARG_RAISE3:498,S_SARG_RAISE4:499,S_SARG_RAISE5:500,S_SARG_RAISE6:501,S_HEAD_STND:502,S_HEAD_RUN1:503,S_HEAD_ATK1:504,S_HEAD_ATK2:505,S_HEAD_ATK3:506,S_HEAD_PAIN:507,S_HEAD_PAIN2:508,S_HEAD_PAIN3:509,S_HEAD_DIE1:510,S_HEAD_DIE2:511,S_HEAD_DIE3:512,S_HEAD_DIE4:513,S_HEAD_DIE5:514,S_HEAD_DIE6:515,S_HEAD_RAISE1:516,S_HEAD_RAISE2:517,S_HEAD_RAISE3:518,S_HEAD_RAISE4:519,S_HEAD_RAISE5:520,S_HEAD_RAISE6:521,S_BRBALL1:522,S_BRBALL2:523,S_BRBALLX1:524,S_BRBALLX2:525,S_BRBALLX3:526,S_BOSS_STND:527,S_BOSS_STND2:528,S_BOSS_RUN1:529,S_BOSS_RUN2:530,S_BOSS_RUN3:531,S_BOSS_RUN4:532,S_BOSS_RUN5:533,S_BOSS_RUN6:534,S_BOSS_RUN7:535,S_BOSS_RUN8:536,S_BOSS_ATK1:537,S_BOSS_ATK2:538,S_BOSS_ATK3:539,S_BOSS_PAIN:540,S_BOSS_PAIN2:541,S_BOSS_DIE1:542,S_BOSS_DIE2:543,S_BOSS_DIE3:544,S_BOSS_DIE4:545,S_BOSS_DIE5:546,S_BOSS_DIE6:547,S_BOSS_DIE7:548,S_BOSS_RAISE1:549,S_BOSS_RAISE2:550,S_BOSS_RAISE3:551,S_BOSS_RAISE4:552,S_BOSS_RAISE5:553,S_BOSS_RAISE6:554,S_BOSS_RAISE7:555,S_BOS2_STND:556,S_BOS2_STND2:557,S_BOS2_RUN1:558,S_BOS2_RUN2:559,S_BOS2_RUN3:560,S_BOS2_RUN4:561,S_BOS2_RUN5:562,S_BOS2_RUN6:563,S_BOS2_RUN7:564,S_BOS2_RUN8:565,S_BOS2_ATK1:566,S_BOS2_ATK2:567,S_BOS2_ATK3:568,S_BOS2_PAIN:569,S_BOS2_PAIN2:570,S_BOS2_DIE1:571,S_BOS2_DIE2:572,S_BOS2_DIE3:573,S_BOS2_DIE4:574,S_BOS2_DIE5:575,S_BOS2_DIE6:576,S_BOS2_DIE7:577,S_BOS2_RAISE1:578,S_BOS2_RAISE2:579,S_BOS2_RAISE3:580,S_BOS2_RAISE4:581,S_BOS2_RAISE5:582,S_BOS2_RAISE6:583,S_BOS2_RAISE7:584,S_SKULL_STND:585,S_SKULL_STND2:586,S_SKULL_RUN1:587,S_SKULL_RUN2:588,S_SKULL_ATK1:589,S_SKULL_ATK2:590,S_SKULL_ATK3:591,S_SKULL_ATK4:592,S_SKULL_PAIN:593,S_SKULL_PAIN2:594,S_SKULL_DIE1:595,S_SKULL_DIE2:596,S_SKULL_DIE3:597,S_SKULL_DIE4:598,S_SKULL_DIE5:599,S_SKULL_DIE6:600,S_SPID_STND:601,S_SPID_STND2:602,S_SPID_RUN1:603,S_SPID_RUN2:604,S_SPID_RUN3:605,S_SPID_RUN4:606,S_SPID_RUN5:607,S_SPID_RUN6:608,S_SPID_RUN7:609,S_SPID_RUN8:610,S_SPID_RUN9:611,S_SPID_RUN10:612,S_SPID_RUN11:613,S_SPID_RUN12:614,S_SPID_ATK1:615,S_SPID_ATK2:616,S_SPID_ATK3:617,S_SPID_ATK4:618,S_SPID_PAIN:619,S_SPID_PAIN2:620,S_SPID_DIE1:621,S_SPID_DIE2:622,S_SPID_DIE3:623,S_SPID_DIE4:624,S_SPID_DIE5:625,S_SPID_DIE6:626,S_SPID_DIE7:627,S_SPID_DIE8:628,S_SPID_DIE9:629,S_SPID_DIE10:630,S_SPID_DIE11:631,S_BSPI_STND:632,S_BSPI_STND2:633,S_BSPI_SIGHT:634,S_BSPI_RUN1:635,S_BSPI_RUN2:636,S_BSPI_RUN3:637,S_BSPI_RUN4:638,S_BSPI_RUN5:639,S_BSPI_RUN6:640,S_BSPI_RUN7:641,S_BSPI_RUN8:642,S_BSPI_RUN9:643,S_BSPI_RUN10:644,S_BSPI_RUN11:645,S_BSPI_RUN12:646,S_BSPI_ATK1:647,S_BSPI_ATK2:648,S_BSPI_ATK3:649,S_BSPI_ATK4:650,S_BSPI_PAIN:651,S_BSPI_PAIN2:652,S_BSPI_DIE1:653,S_BSPI_DIE2:654,S_BSPI_DIE3:655,S_BSPI_DIE4:656,S_BSPI_DIE5:657,S_BSPI_DIE6:658,S_BSPI_DIE7:659,S_BSPI_RAISE1:660,S_BSPI_RAISE2:661,S_BSPI_RAISE3:662,S_BSPI_RAISE4:663,S_BSPI_RAISE5:664,S_BSPI_RAISE6:665,S_BSPI_RAISE7:666,S_ARACH_PLAZ:667,S_ARACH_PLAZ2:668,S_ARACH_PLEX:669,S_ARACH_PLEX2:670,S_ARACH_PLEX3:671,S_ARACH_PLEX4:672,S_ARACH_PLEX5:673,S_CYBER_STND:674,S_CYBER_STND2:675,S_CYBER_RUN1:676,S_CYBER_RUN2:677,S_CYBER_RUN3:678,S_CYBER_RUN4:679,S_CYBER_RUN5:680,S_CYBER_RUN6:681,S_CYBER_RUN7:682,S_CYBER_RUN8:683,S_CYBER_ATK1:684,S_CYBER_ATK2:685,S_CYBER_ATK3:686,S_CYBER_ATK4:687,S_CYBER_ATK5:688,S_CYBER_ATK6:689,S_CYBER_PAIN:690,S_CYBER_DIE1:691,S_CYBER_DIE2:692,S_CYBER_DIE3:693,S_CYBER_DIE4:694,S_CYBER_DIE5:695,S_CYBER_DIE6:696,S_CYBER_DIE7:697,S_CYBER_DIE8:698,S_CYBER_DIE9:699,S_CYBER_DIE10:700,S_PAIN_STND:701,S_PAIN_RUN1:702,S_PAIN_RUN2:703,S_PAIN_RUN3:704,S_PAIN_RUN4:705,S_PAIN_RUN5:706,S_PAIN_RUN6:707,S_PAIN_ATK1:708,S_PAIN_ATK2:709,S_PAIN_ATK3:710,S_PAIN_ATK4:711,S_PAIN_PAIN:712,S_PAIN_PAIN2:713,S_PAIN_DIE1:714,S_PAIN_DIE2:715,S_PAIN_DIE3:716,S_PAIN_DIE4:717,S_PAIN_DIE5:718,S_PAIN_DIE6:719,S_PAIN_RAISE1:720,S_PAIN_RAISE2:721,S_PAIN_RAISE3:722,S_PAIN_RAISE4:723,S_PAIN_RAISE5:724,S_PAIN_RAISE6:725,S_SSWV_STND:726,S_SSWV_STND2:727,S_SSWV_RUN1:728,S_SSWV_RUN2:729,S_SSWV_RUN3:730,S_SSWV_RUN4:731,S_SSWV_RUN5:732,S_SSWV_RUN6:733,S_SSWV_RUN7:734,S_SSWV_RUN8:735,S_SSWV_ATK1:736,S_SSWV_ATK2:737,S_SSWV_ATK3:738,S_SSWV_ATK4:739,S_SSWV_ATK5:740,S_SSWV_ATK6:741,S_SSWV_PAIN:742,S_SSWV_PAIN2:743,S_SSWV_DIE1:744,S_SSWV_DIE2:745,S_SSWV_DIE3:746,S_SSWV_DIE4:747,S_SSWV_DIE5:748,S_SSWV_XDIE1:749,S_SSWV_XDIE2:750,S_SSWV_XDIE3:751,S_SSWV_XDIE4:752,S_SSWV_XDIE5:753,S_SSWV_XDIE6:754,S_SSWV_XDIE7:755,S_SSWV_XDIE8:756,S_SSWV_XDIE9:757,S_SSWV_RAISE1:758,S_SSWV_RAISE2:759,S_SSWV_RAISE3:760,S_SSWV_RAISE4:761,S_SSWV_RAISE5:762,S_KEENSTND:763,S_COMMKEEN:764,S_COMMKEEN2:765,S_COMMKEEN3:766,S_COMMKEEN4:767,S_COMMKEEN5:768,S_COMMKEEN6:769,S_COMMKEEN7:770,S_COMMKEEN8:771,S_COMMKEEN9:772,S_COMMKEEN10:773,S_COMMKEEN11:774,S_COMMKEEN12:775,S_KEENPAIN:776,S_KEENPAIN2:777,S_BRAIN:778,S_BRAIN_PAIN:779,S_BRAIN_DIE1:780,S_BRAIN_DIE2:781,S_BRAIN_DIE3:782,S_BRAIN_DIE4:783,S_BRAINEYE:784,S_BRAINEYESEE:785,S_BRAINEYE1:786,S_SPAWN1:787,S_SPAWN2:788,S_SPAWN3:789,S_SPAWN4:790,S_SPAWNFIRE1:791,S_SPAWNFIRE2:792,S_SPAWNFIRE3:793,S_SPAWNFIRE4:794,S_SPAWNFIRE5:795,S_SPAWNFIRE6:796,S_SPAWNFIRE7:797,S_SPAWNFIRE8:798,S_BRAINEXPLODE1:799,S_BRAINEXPLODE2:800,S_BRAINEXPLODE3:801,S_ARM1:802,S_ARM1A:803,S_ARM2:804,S_ARM2A:805,S_BAR1:806,S_BAR2:807,S_BEXP:808,S_BEXP2:809,S_BEXP3:810,S_BEXP4:811,S_BEXP5:812,S_BBAR1:813,S_BBAR2:814,S_BBAR3:815,S_BON1:816,S_BON1A:817,S_BON1B:818,S_BON1C:819,S_BON1D:820,S_BON1E:821,S_BON2:822,S_BON2A:823,S_BON2B:824,S_BON2C:825,S_BON2D:826,S_BON2E:827,S_BKEY:828,S_BKEY2:829,S_RKEY:830,S_RKEY2:831,S_YKEY:832,S_YKEY2:833,S_BSKULL:834,S_BSKULL2:835,S_RSKULL:836,S_RSKULL2:837,S_YSKULL:838,S_YSKULL2:839,S_STIM:840,S_MEDI:841,S_SOUL:842,S_SOUL2:843,S_SOUL3:844,S_SOUL4:845,S_SOUL5:846,S_SOUL6:847,S_PINV:848,S_PINV2:849,S_PINV3:850,S_PINV4:851,S_PSTR:852,S_PINS:853,S_PINS2:854,S_PINS3:855,S_PINS4:856,S_MEGA:857,S_MEGA2:858,S_MEGA3:859,S_MEGA4:860,S_SUIT:861,S_PMAP:862,S_PMAP2:863,S_PMAP3:864,S_PMAP4:865,S_PMAP5:866,S_PMAP6:867,S_PVIS:868,S_PVIS2:869,S_CLIP:870,S_AMMO:871,S_ROCK:872,S_BROK:873,S_CELL:874,S_CELP:875,S_SHEL:876,S_SBOX:877,S_BPAK:878,S_BFUG:879,S_MGUN:880,S_CSAW:881,S_LAUN:882,S_PLAS:883,S_SHOT:884,S_SHOT2:885,S_COLU:886,S_STALAG:887,S_BLOODYTWITCH:888,S_BLOODYTWITCH2:889,S_BLOODYTWITCH3:890,S_BLOODYTWITCH4:891,S_DEADTORSO:892,S_DEADBOTTOM:893,S_HEADSONSTICK:894,S_GIBS:895,S_HEADONASTICK:896,S_HEADCANDLES:897,S_HEADCANDLES2:898,S_DEADSTICK:899,S_LIVESTICK:900,S_LIVESTICK2:901,S_MEAT2:902,S_MEAT3:903,S_MEAT4:904,S_MEAT5:905,S_STALAGTITE:906,S_TALLGRNCOL:907,S_SHRTGRNCOL:908,S_TALLREDCOL:909,S_SHRTREDCOL:910,S_CANDLESTIK:911,S_CANDELABRA:912,S_SKULLCOL:913,S_TORCHTREE:914,S_BIGTREE:915,S_TECHPILLAR:916,S_EVILEYE:917,S_EVILEYE2:918,S_EVILEYE3:919,S_EVILEYE4:920,S_FLOATSKULL:921,S_FLOATSKULL2:922,S_FLOATSKULL3:923,S_HEARTCOL:924,S_HEARTCOL2:925,S_BLUETORCH:926,S_BLUETORCH2:927,S_BLUETORCH3:928,S_BLUETORCH4:929,S_GREENTORCH:930,S_GREENTORCH2:931,S_GREENTORCH3:932,S_GREENTORCH4:933,S_REDTORCH:934,S_REDTORCH2:935,S_REDTORCH3:936,S_REDTORCH4:937,S_BTORCHSHRT:938,S_BTORCHSHRT2:939,S_BTORCHSHRT3:940,S_BTORCHSHRT4:941,S_GTORCHSHRT:942,S_GTORCHSHRT2:943,S_GTORCHSHRT3:944,S_GTORCHSHRT4:945,S_RTORCHSHRT:946,S_RTORCHSHRT2:947,S_RTORCHSHRT3:948,S_RTORCHSHRT4:949,S_HANGNOGUTS:950,S_HANGBNOBRAIN:951,S_HANGTLOOKDN:952,S_HANGTSKULL:953,S_HANGTLOOKUP:954,S_HANGTNOBRAIN:955,S_COLONGIBS:956,S_SMALLPOOL:957,S_BRAINSTEM:958,S_TECHLAMP:959,S_TECHLAMP2:960,S_TECHLAMP3:961,S_TECHLAMP4:962,S_TECH2LAMP:963,S_TECH2LAMP2:964,S_TECH2LAMP3:965,S_TECH2LAMP4:966},V={MT_PLAYER:0,MT_POSSESSED:1,MT_SHOTGUY:2,MT_VILE:3,MT_FIRE:4,MT_UNDEAD:5,MT_TRACER:6,MT_SMOKE:7,MT_FATSO:8,MT_FATSHOT:9,MT_CHAINGUY:10,MT_TROOP:11,MT_SERGEANT:12,MT_SHADOWS:13,MT_HEAD:14,MT_BRUISER:15,MT_BRUISERSHOT:16,MT_KNIGHT:17,MT_SKULL:18,MT_SPIDER:19,MT_BABY:20,MT_CYBORG:21,MT_PAIN:22,MT_WOLFSS:23,MT_KEEN:24,MT_BOSSBRAIN:25,MT_BOSSSPIT:26,MT_BOSSTARGET:27,MT_SPAWNSHOT:28,MT_SPAWNFIRE:29,MT_BARREL:30,MT_TROOPSHOT:31,MT_HEADSHOT:32,MT_ROCKET:33,MT_PLASMA:34,MT_BFG:35,MT_ARACHPLAZ:36,MT_PUFF:37,MT_BLOOD:38,MT_TFOG:39,MT_IFOG:40,MT_TELEPORTMAN:41,MT_EXTRABFG:42,MT_MISC0:43,MT_MISC1:44,MT_MISC2:45,MT_MISC3:46,MT_MISC4:47,MT_MISC5:48,MT_MISC6:49,MT_MISC7:50,MT_MISC8:51,MT_MISC9:52,MT_MISC10:53,MT_MISC11:54,MT_MISC12:55,MT_INV:56,MT_MISC13:57,MT_INS:58,MT_MISC14:59,MT_MISC15:60,MT_MISC16:61,MT_MEGA:62,MT_CLIP:63,MT_MISC17:64,MT_MISC18:65,MT_MISC19:66,MT_MISC20:67,MT_MISC21:68,MT_MISC22:69,MT_MISC23:70,MT_MISC24:71,MT_MISC25:72,MT_CHAINGUN:73,MT_MISC26:74,MT_MISC27:75,MT_MISC28:76,MT_SHOTGUN:77,MT_SUPERSHOTGUN:78,MT_MISC29:79,MT_MISC30:80,MT_MISC31:81,MT_MISC32:82,MT_MISC33:83,MT_MISC34:84,MT_MISC35:85,MT_MISC36:86,MT_MISC37:87,MT_MISC38:88,MT_MISC39:89,MT_MISC40:90,MT_MISC41:91,MT_MISC42:92,MT_MISC43:93,MT_MISC44:94,MT_MISC45:95,MT_MISC46:96,MT_MISC47:97,MT_MISC48:98,MT_MISC49:99,MT_MISC50:100,MT_MISC51:101,MT_MISC52:102,MT_MISC53:103,MT_MISC54:104,MT_MISC55:105,MT_MISC56:106,MT_MISC57:107,MT_MISC58:108,MT_MISC59:109,MT_MISC60:110,MT_MISC61:111,MT_MISC62:112,MT_MISC63:113,MT_MISC64:114,MT_MISC65:115,MT_MISC66:116,MT_MISC67:117,MT_MISC68:118,MT_MISC69:119,MT_MISC70:120,MT_MISC71:121,MT_MISC72:122,MT_MISC73:123,MT_MISC74:124,MT_MISC75:125,MT_MISC76:126,MT_MISC77:127,MT_MISC78:128,MT_MISC79:129,MT_MISC80:130,MT_MISC81:131,MT_MISC82:132,MT_MISC83:133,MT_MISC84:134,MT_MISC85:135,MT_MISC86:136},Es=["A_BFGSpray","A_BFGsound","A_BabyMetal","A_BossDeath","A_BrainAwake","A_BrainDie","A_BrainExplode","A_BrainPain","A_BrainScream","A_BrainSpit","A_BruisAttack","A_BspiAttack","A_CPosAttack","A_CPosRefire","A_Chase","A_CheckReload","A_CloseShotgun2","A_CyberAttack","A_Explode","A_FaceTarget","A_Fall","A_FatAttack1","A_FatAttack2","A_FatAttack3","A_FatRaise","A_Fire","A_FireBFG","A_FireCGun","A_FireCrackle","A_FireMissile","A_FirePistol","A_FirePlasma","A_FireShotgun","A_FireShotgun2","A_GunFlash","A_HeadAttack","A_Hoof","A_KeenDie","A_Light0","A_Light1","A_Light2","A_LoadShotgun2","A_Look","A_Lower","A_Metal","A_OpenShotgun2","A_Pain","A_PainAttack","A_PainDie","A_PlayerScream","A_PosAttack","A_Punch","A_Raise","A_ReFire","A_SPosAttack","A_SargAttack","A_Saw","A_Scream","A_SkelFist","A_SkelMissile","A_SkelWhoosh","A_SkullAttack","A_SpawnFly","A_SpawnSound","A_SpidRefire","A_StartFire","A_Tracer","A_TroopAttack","A_VileAttack","A_VileChase","A_VileStart","A_VileTarget","A_WeaponReady","A_XScream"],it=[{ammo:4,upState:4,downState:3,readyState:2,atkState:5,flashState:0},{ammo:0,upState:12,downState:11,readyState:10,atkState:13,flashState:17},{ammo:1,upState:20,downState:19,readyState:18,atkState:21,flashState:30},{ammo:0,upState:51,downState:50,readyState:49,atkState:52,flashState:55},{ammo:3,upState:59,downState:58,readyState:57,atkState:60,flashState:63},{ammo:2,upState:76,downState:75,readyState:74,atkState:77,flashState:79},{ammo:2,upState:83,downState:82,readyState:81,atkState:84,flashState:88},{ammo:4,upState:70,downState:69,readyState:67,atkState:71,flashState:0},{ammo:1,upState:34,downState:33,readyState:32,atkState:35,flashState:47}],ce={wp_fist:0,wp_pistol:1,wp_shotgun:2,wp_chaingun:3,wp_missile:4,wp_plasma:5,wp_bfg:6,wp_chainsaw:7,wp_supershotgun:8,wp_nochange:9},dt={am_clip:0,am_shell:1,am_cell:2,am_misl:3,am_noammo:4},Lr=[200,50,300,50],Ls=[10,4,20,1];function km(e){return e===408||e===425||e===429||e>=500&&e<=504}function Im(e,t=Date.now()){if(e==null)return null;let n=e.trim();if(!n)return null;if(/^\d+$/.test(n)){let o=Number(n)*1e3;return o>0?o:null}let r=Date.parse(n);if(!Number.isFinite(r))return null;let a=r-t;return a>0?a:null}var Cs=class{maxInFlight;tripThreshold;now;sleep;random;inFlightCount=0;waiters=[];cooldownUntil=0;trippedUntil=0;tripStatus=0;consecutiveFailures=0;constructor(t={}){this.maxInFlight=Math.max(1,Math.floor(t.maxInFlight??6)),this.tripThreshold=Math.max(1,Math.floor(t.tripThreshold??12)),this.now=t.now??(()=>Date.now()),this.sleep=t.sleep??(n=>new Promise(r=>setTimeout(r,n))),this.random=t.random??Math.random}get inFlight(){return this.inFlightCount}get cooldownRemainingMs(){return Math.max(0,this.cooldownUntil-this.now())}get trippedRemainingMs(){return Math.max(0,this.trippedUntil-this.now())}get rateLimited(){return this.trippedRemainingMs>0&&this.tripStatus===429}cooldown(t){t>0&&(this.cooldownUntil=Math.max(this.cooldownUntil,this.now()+t))}trip(t,n){if(!(t>0))return;let r=this.now()+Math.min(t,12e4);r>=this.trippedUntil&&(this.trippedUntil=r,this.tripStatus=n),this.consecutiveFailures=0}reset(){this.trippedUntil=0,this.tripStatus=0,this.consecutiveFailures=0}noteFailure(t){return this.consecutiveFailures++,this.consecutiveFailures>=this.tripThreshold?(this.trip(1e4,t),this.tripThreshold):this.consecutiveFailures}noteSuccess(){this.consecutiveFailures=0}trippedResponse(){let t=this.tripStatus||429;return new Response(null,{status:t,statusText:`asset fetch paused ${Math.ceil(this.trippedRemainingMs/1e3)}s (breaker open)`})}backoffDelay(t,n,r={}){let a=r.baseDelayMs??400,o=r.maxDelayMs??8e3,i=a*2**Math.max(0,t)*(.5+this.random());return Math.min(o,Math.max(i,n??0))}async acquire(){for(;;){let t=this.cooldownUntil-this.now();if(t>0){await this.sleep(t);continue}if(this.inFlightCount<this.maxInFlight){this.inFlightCount++;return}await new Promise(n=>this.waiters.push(n))}}release(){this.inFlightCount=Math.max(0,this.inFlightCount-1);let t=this.waiters.shift();t&&t()}},jn=new Cs;async function Cr(e,t,n=jn,r={}){let a=Math.max(1,Math.floor(r.maxAttempts??4)),o=r.maxDelayMs??8e3,i=null;for(let s=0;s<a;s++){if(n.trippedRemainingMs>0)return n.trippedResponse();await n.acquire();let l=null;try{l=await e(t,r.signal?{signal:r.signal}:void 0)}catch(f){if(r.signal?.aborted)throw f;l=null}finally{n.release()}if(l&&l.ok)return n.noteSuccess(),l;if(l&&!km(l.status))return l;i=l;let c=l?Im(l.headers.get("retry-after"),n.now()):null;if(l&&l.status===429){if(c!==null&&c<=o&&s<a-1){n.cooldown(c);continue}return n.trip(c??2e4,429),l}if(n.noteFailure(l?.status??0),s===a-1)break;n.cooldown(n.backoffDelay(s,c,r))}return i}var Om="DTXB",Dm=1,Ns=12,Fm="bundles",Um=2;function Gm(e){return`${Fm}/${e}.bin`}var Rs=class{constructor(t,n){this.files=t;this.payload=n}get fileCount(){return this.files.size}get payloadBytes(){return this.payload.byteLength}has(t){return this.files.has(t)}bytes(t){let n=this.files.get(t);return n?this.payload.subarray(n.offset,n.offset+n.length):null}blob(t,n="image/webp"){let r=this.bytes(t);return r?new Blob([r],{type:n}):null}};function Hm(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<Ns||String.fromCharCode(t[0],t[1],t[2],t[3])!==Om)return null;let r=new DataView(t.buffer,t.byteOffset,t.byteLength);if(r.getUint32(4,!0)!==Dm)return null;let a=r.getUint32(8,!0),o=Ns+a;if(a===0||o>t.byteLength)return null;let i;try{i=JSON.parse(new TextDecoder().decode(t.subarray(Ns,o)))}catch{return null}if(!i||typeof i!="object")return null;let s=i.files;if(!s||typeof s!="object")return null;let l=t.subarray(o),c=new Map;for(let[f,d]of Object.entries(s)){if(!Array.isArray(d)||d.length!==2)continue;let[h,m]=d;typeof h!="number"||typeof m!="number"||!Number.isInteger(h)||!Number.isInteger(m)||h<0||m<=0||h+m>l.byteLength||c.set(f,{offset:h,length:m})}return new Rs(c,l)}async function Bm(e,t,n){try{let r=await Cr(e,t,n);if(!r)return{kind:"unavailable",status:null};if(!r.ok)return r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status};let a=Hm(await r.arrayBuffer());return a?{kind:"ok",bundle:a}:{kind:"missing"}}catch{return{kind:"unavailable",status:null}}}var ia=class{constructor(t,n=(...o)=>globalThis.fetch(...o),r=jn,a="texture-bundle"){this.resolveUrl=t;this.fetchImpl=n;this.gate=r;this.label=a}bundles=new Map;failures=new Map;warned=new Set;load(t){let n=this.bundles.get(t);if(!n){let r=Gm(t);n=Bm(this.fetchImpl,this.resolveUrl(r),this.gate).then(a=>{if(a.kind==="ok")return a.bundle;if(a.kind==="unavailable"){let o=a.status===429?0:(this.failures.get(t)??0)+1;this.failures.set(t,o),o<Um&&this.bundles.get(t)===n&&this.bundles.delete(t)}return this.warned.has(t)||(this.warned.add(t),console.warn(`[${this.label}] bundle ${r} ${a.kind}; fetching ${t} tiles individually`)),null}),this.bundles.set(t,n)}return n}async loadAll(t){let n=new Map;return await Promise.all([...new Set(t)].map(async r=>{n.set(r,await this.load(r))})),n}};var sa=2048,ks=8,Qa=4,Zm=8,cn=8,m7=cn*4,Wm=1,Vm=2,Pn="./texture/upscaled/manifest.json",zm=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(webp|png)$/;function Km(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.scale!="number"||!Number.isFinite(t.scale)||t.scale<=0||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=n[a];if(!o||typeof o!="object")return null;let i=r[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.file!="string"||!zm.test(c.file)||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>sa-2*ks||c.height>sa-2*ks||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={file:c.file,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,masked:!!c.masked,tiling:!!c.tiling,leftOffset:typeof c.leftOffset=="number"?c.leftOffset:void 0,topOffset:typeof c.topOffset=="number"?c.topOffset:void 0})}}return{version:1,scale:t.scale,format:t.format,basePath:t.basePath,categories:r}}var pc=(e,t)=>Math.ceil(e/t)*t;function Ja(e,t,n=sa,r=ks,a=Zm){let o=new Float32Array(Math.max(1,e)*cn);for(let m=0;m<Math.max(1,e);m++)o[m*cn+4]=-1;let i=t.filter(m=>m.width>0&&m.height>0&&m.width+2*r<=n&&m.height+2*r<=n).slice().sort((m,S)=>S.height-m.height||S.width-m.width||m.layer-S.layer),s=[],l=0,c=0,f=0,d=0;for(let m of i){let S=pc(m.width+2*r,a),b=pc(m.height+2*r,a);c+S>n&&(c=0,f+=d,d=0),f+b>n&&(l++,c=0,f=0,d=0);let p=c+r,u=f+r;if(s.push({...m,page:l,x:p,y:u}),m.layer>=0&&m.layer<e){let g=m.layer*cn;o[g+0]=p/n,o[g+1]=u/n,o[g+2]=m.width/n,o[g+3]=m.height/n,o[g+4]=l,o[g+5]=(m.tiling?Wm:0)|(m.masked?Vm:0),o[g+6]=m.width,o[g+7]=m.height}c+=S,b>d&&(d=b)}let h=s.length>0?l+1:1;return{pageSize:n,gutter:r,pageCount:h,placements:s,infoData:o}}function Nr(e){let t=new Float32Array(Math.max(1,e)*cn);for(let n=0;n<Math.max(1,e);n++)t[n*cn+4]=-1;return t}function jm(e,t,n,r,a,o,i,s,l){e.drawImage(t,0,0,t.width,t.height,n,r,a,o);let c=s?Math.max(0,t.width-i):0,f=s?Math.min(i,t.width):1,d=s?0:t.width-1,h=s?Math.min(i,t.width):1,m=l?Math.max(0,t.height-i):0,S=l?Math.min(i,t.height):1,b=l?0:t.height-1,p=l?Math.min(i,t.height):1;e.drawImage(t,c,0,f,t.height,n-i,r,i,o),e.drawImage(t,d,0,h,t.height,n+a,r,i,o),e.drawImage(t,0,m,t.width,S,n,r-i,a,i),e.drawImage(t,0,b,t.width,p,n,r+o,a,i),e.drawImage(t,c,m,f,S,n-i,r-i,i,i),e.drawImage(t,d,m,h,S,n+a,r-i,i,i),e.drawImage(t,c,b,f,p,n-i,r+o,i,i),e.drawImage(t,d,b,h,p,n+a,r+o,i,i)}function hc(e,t,n=Qa,r){let a=[],o=[];for(let i=0;i<e.pageCount;i++){let s=document.createElement("canvas");s.width=e.pageSize,s.height=e.pageSize;let l=s.getContext("2d");l.imageSmoothingEnabled=!1,r?(l.fillStyle=r,l.fillRect(0,0,e.pageSize,e.pageSize)):l.clearRect(0,0,e.pageSize,e.pageSize),a.push(s),o.push(l)}for(let i of e.placements){let s=t.get(i.layer);if(!s)continue;let l=i.tiling||!!i.skyWrapX,c=i.tiling&&!i.skyWrapX;jm(o[i.page],s,i.x,i.y,i.width,i.height,e.gutter,l,c)}return a.map(i=>{let s=[i],l=i;for(let c=1;c<n;c++){let f=Math.max(1,e.pageSize>>c),d=document.createElement("canvas");d.width=f,d.height=f;let h=d.getContext("2d");h.imageSmoothingEnabled=!0,h.imageSmoothingQuality="high",h.drawImage(l,0,0,l.width,l.height,0,0,f,f),s.push(d),l=d}return{levels:s}})}async function Is(e,t,n){let r=await Cr(e,t,n);return r?r.ok?{kind:"ok",blob:await r.blob()}:r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status}:{kind:"unavailable",status:null}}var ei=class{constructor(t=Pn,n=(...a)=>globalThis.fetch(...a),r=jn){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new ia(a=>this.resolveAssetUrl(a),n,r,"upscaled")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await Cr(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let a=await r.json(),o=Km(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadBitmap(t,n,r){let a=this.manifestData;if(!a)return Promise.resolve(null);let o=n.toUpperCase(),i=a.categories[t]?.[o];if(!i)return Promise.resolve(null);let s=`${t}/${o}`,l=this.bitmapCache.get(s);return l||(l=(async()=>{try{let f=(r===void 0?await this.loadBundle(t):r)?.blob(i.file)??null;if(!f){let d=await Is(this.fetchImpl,this.resolveAssetUrl(i.file),this.gate);if(d.kind==="unavailable")return this.bitmapCache.delete(s),null;if(d.kind==="missing")return null;f=d.blob}return await createImageBitmap(f)}catch{return this.bitmapCache.delete(s),null}})(),this.bitmapCache.set(s,l)),l}async loadAndPack(t,n,r=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let S of n)a.categories[S.category]?.[S.name.toUpperCase()]&&o.add(S.category);let i=await this.bundles.loadAll(o),s=new Map,l=[],c=0,f=async()=>{for(;c<n.length;){let S=n[c++],b=S.name.toUpperCase(),p=a.categories[S.category]?.[b];if(!p)continue;let u=await this.loadBitmap(S.category,b,i.get(S.category)??null);u&&(s.set(S.layer,u),l.push({layer:S.layer,width:u.width,height:u.height,tiling:p.tiling,masked:p.masked,skyWrapX:S.skyWrapX}))}},d=[],h=Math.min(r,Math.max(1,n.length));for(let S=0;S<h;S++)d.push(f());return await Promise.all(d),{layout:Ja(t,l),bitmaps:s,loadedCount:l.length}}};async function ti(e,t,n,r,a=16){let[o,i]=await Promise.all([n?n.loadManifest():Promise.resolve(null),r?r.loadManifest():Promise.resolve(null)]);if(n&&!o||r&&!i)return null;let s=new Set,l=new Set;for(let x of t){let v=x.name.toUpperCase();i?.categories[x.category]?.[v]?l.add(x.category):o?.categories[x.category]?.[v]&&s.add(x.category)}let[c,f]=await Promise.all([n&&s.size>0?Promise.all([...s].map(async x=>[x,await n.loadBundle(x)])).then(x=>new Map(x)):Promise.resolve(new Map),r&&l.size>0?Promise.all([...l].map(async x=>[x,await r.loadBundle(x)])).then(x=>new Map(x)):Promise.resolve(new Map)]),d=new Map,h=[],m=0,S=0,b=async()=>{for(;S<t.length;){let x=t[S++],v=x.name.toUpperCase(),T=i?.categories[x.category]?.[v];if(T&&r){let P=await r.loadBitmap(x.category,v,f.get(x.category)??null);if(P){d.set(x.layer,P),h.push({layer:x.layer,width:P.width,height:P.height,tiling:T.tiling,masked:T.masked,skyWrapX:x.skyWrapX}),m++;continue}}let R=o?.categories[x.category]?.[v];if(R&&n){let P=await n.loadBitmap(x.category,v,c.get(x.category)??null);P&&(d.set(x.layer,P),h.push({layer:x.layer,width:P.width,height:P.height,tiling:R.tiling,masked:R.masked,skyWrapX:x.skyWrapX}))}}},p=[],u=Math.min(a,Math.max(1,t.length));for(let x=0;x<u;x++)p.push(b());return await Promise.all(p),{layout:Ja(e,h),bitmaps:d,loadedCount:h.length,overlayCount:m}}var Yn=`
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
`;var la="./texture/pbr/original/manifest.json",Ds="./texture/pbr/upscaled/manifest.json",Gt=24,ca=4,ri=8,ai=16,Fs=32+Gt*16*2,Os=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(nrm|orm|emi)\.(webp|png)$/;function Ym(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.source!="string"||!t.source||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=n[a];if(!o||typeof o!="object")return null;let i=r[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.normal!="string"||!Os.test(c.normal)||typeof c.orm!="string"||!Os.test(c.orm)||c.emissive!==void 0&&(typeof c.emissive!="string"||!Os.test(c.emissive))||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>sa-16||c.height>sa-16||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={normal:c.normal,orm:c.orm,emissive:typeof c.emissive=="string"?c.emissive:void 0,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,tiling:!!c.tiling,masked:!!c.masked})}}return{version:1,source:t.source,format:t.format,basePath:t.basePath,categories:r}}var ni=class{constructor(t=la,n=(...a)=>globalThis.fetch(...a),r=jn){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new ia(a=>this.resolveAssetUrl(a),n,r,"pbr")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await Cr(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let a=await r.json(),o=Ym(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadFileBitmap(t,n,r){let a=this.bitmapCache.get(t);return a||(a=(async()=>{try{let i=(r===void 0?await this.loadBundle(n):r)?.blob(t)??null;if(!i){let s=await Is(this.fetchImpl,this.resolveAssetUrl(t),this.gate);if(s.kind==="unavailable")return this.bitmapCache.delete(t),null;if(s.kind==="missing")return null;i=s.blob}return await createImageBitmap(i)}catch{return this.bitmapCache.delete(t),null}})(),this.bitmapCache.set(t,a)),a}async loadAndPack(t,n,r=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let x of n)a.categories[x.category]?.[x.name.toUpperCase()]&&o.add(x.category);let i=await this.bundles.loadAll(o),s=new Map,l=new Map,c=new Map,f=[],d=new Set,h=new Set,m=new Set,S=0,b=async()=>{for(;S<n.length;){let x=n[S++],v=x.name.toUpperCase(),T=a.categories[x.category]?.[v];if(!T)continue;let R=i.get(x.category)??null,[P,w,y]=await Promise.all([this.loadFileBitmap(T.normal,x.category,R),this.loadFileBitmap(T.orm,x.category,R),T.emissive?this.loadFileBitmap(T.emissive,x.category,R):Promise.resolve(null)]);!P||!w||(s.set(x.layer,P),l.set(x.layer,w),y&&(c.set(x.layer,y),d.add(x.layer)),x.hudShade&&h.add(x.layer),x.liquid&&m.add(x.layer),f.push({layer:x.layer,width:P.width,height:P.height,tiling:T.tiling,masked:T.masked,skyWrapX:x.skyWrapX}))}},p=[],u=Math.min(r,Math.max(1,n.length));for(let x=0;x<u;x++)p.push(b());await Promise.all(p);let g=Ja(t,f);for(let x of d)x>=0&&x<t&&(g.infoData[x*cn+5]|=ca);for(let x of h)x>=0&&x<t&&(g.infoData[x*cn+5]|=ri);for(let x of m)x>=0&&x<t&&(g.infoData[x*cn+5]|=ai);return{layout:g,normalBitmaps:s,ormBitmaps:l,emissiveBitmaps:c,loadedCount:f.length,emissiveCount:d.size}}};async function oi(e,t,n,r,a=16){if(!r)return n.loadAndPack(e,t,a);let[o,i]=await Promise.all([n.loadManifest(),r.loadManifest()]);if(!o||!i)return null;let s=new Set,l=new Set;for(let P of t){let w=P.name.toUpperCase();i.categories[P.category]?.[w]?l.add(P.category):o.categories[P.category]?.[w]&&s.add(P.category)}let[c,f]=await Promise.all([s.size>0?Promise.all([...s].map(async P=>[P,await n.loadBundle(P)])).then(P=>new Map(P)):Promise.resolve(new Map),l.size>0?Promise.all([...l].map(async P=>[P,await r.loadBundle(P)])).then(P=>new Map(P)):Promise.resolve(new Map)]),d=new Map,h=new Map,m=new Map,S=[],b=new Set,p=new Set,u=new Set,g=0,x=async()=>{for(;g<t.length;){let P=t[g++],w=P.name.toUpperCase(),y=i.categories[P.category]?.[w],M=o.categories[P.category]?.[w],B=!!y,Z=y??M;if(!Z)continue;let j=B?r:n,ee=(B?f:c).get(P.category)??null,[$,Q,U]=await Promise.all([j.loadFileBitmap(Z.normal,P.category,ee),j.loadFileBitmap(Z.orm,P.category,ee),Z.emissive?j.loadFileBitmap(Z.emissive,P.category,ee):Promise.resolve(null)]);if((!$||!Q)&&B&&M){let be=c.get(P.category)??await n.loadBundle(P.category);[$,Q,U]=await Promise.all([n.loadFileBitmap(M.normal,P.category,be),n.loadFileBitmap(M.orm,P.category,be),M.emissive?n.loadFileBitmap(M.emissive,P.category,be):Promise.resolve(null)])}!$||!Q||(d.set(P.layer,$),h.set(P.layer,Q),U&&(m.set(P.layer,U),b.add(P.layer)),P.hudShade&&p.add(P.layer),P.liquid&&u.add(P.layer),S.push({layer:P.layer,width:$.width,height:$.height,tiling:Z.tiling,masked:Z.masked,skyWrapX:P.skyWrapX}))}},v=[],T=Math.min(a,Math.max(1,t.length));for(let P=0;P<T;P++)v.push(x());await Promise.all(v);let R=Ja(e,S);for(let P of b)P>=0&&P<e&&(R.infoData[P*cn+5]|=ca);for(let P of p)P>=0&&P<e&&(R.infoData[P*cn+5]|=ri);for(let P of u)P>=0&&P<e&&(R.infoData[P*cn+5]|=ai);return{layout:R,normalBitmaps:d,ormBitmaps:h,emissiveBitmaps:m,loadedCount:S.length,emissiveCount:b.size}}var ii=`
const PBR_PI : f32 = 3.14159265;
const MAX_PBR_LIGHTS : u32 = ${Gt}u;
const PBR_FLAG_EMISSIVE : u32 = ${ca}u;
const PBR_FLAG_LIQUID : u32 = ${ai}u;

struct PbrUniforms {
  camPos      : vec4f, // xyz = camera world pos
  params      : vec4f, // x = lightCount, y = timeSec, z = mode, w = unused
  lightPosRad : array<vec4f, ${Gt}>, // xyz = world pos, w = radius
  lightColInt : array<vec4f, ${Gt}>, // rgb = linear color, w = intensity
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
`,Sc=`
const PBR_FLAG_EMISSIVE : u32 = ${ca}u;
const PBR_FLAG_HUD_SHADE : u32 = ${ri}u;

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
`,x7=`
const float PBR_PI = 3.14159265;
const int MAX_PBR_LIGHTS = ${Gt};
const int PBR_FLAG_EMISSIVE = ${ca};
const int PBR_FLAG_LIQUID = ${ai};

uniform vec3 u_pbrCamPos;
uniform vec4 u_pbrParams;
uniform vec4 u_pbrLightPosRad[${Gt}];
uniform vec4 u_pbrLightColInt[${Gt}];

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
`,v7=`
const int PBR_FLAG_EMISSIVE = ${ca};
const int PBR_FLAG_HUD_SHADE = ${ri};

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
`;var Gs="./texture/christmas/retro/manifest.json",Hs="./texture/christmas/upscaled/manifest.json",gc="./texture/christmas/pbr/original/manifest.json",bc="./texture/christmas/pbr/upscaled/manifest.json",xc=8,vc=xc*4,_c=8,yc=_c*4,Us=8,Pc=Us*4,eo=[[1,.14,.12],[.12,.98,.28],[1,.78,.14],[.2,.62,1],[1,.94,.76]];function Ac(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Tc(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619)>>>0;return t}function wc(e,t){let n=Math.sin(e*3.1+t*6.2831853),r=Math.sin(e*5.3+t*17.4),a=.68+.22*n+.1*r;return Math.max(.35,Math.min(1,a))}function Xm(e,t,n){if(e.nodes.length===0)return e.subSectors.length>0?dr(e,0):-1;let r=e.nodes.length-1,a=32768,o=0;for(;(r&a)===0&&o++<512;){let s=e.nodes[r];if(!s)return-1;let l=t-s.x,c=n-s.y,f=s.dy*l,h=c*s.dx<f?0:1;r=s.children[h]}let i=r&~a;return i<0||i>=e.subSectors.length?-1:dr(e,i)}var qm=["SW1","SW2","EXITSIGN","EXITDOOR","DOOR","BIGDOOR","SKY"];function $m(e){if(!e||e==="-")return!1;let t=e.toUpperCase();for(let n of qm)if(t.startsWith(n))return!1;return!0}function Qm(e){let t=[],n=[],r=[],a=(f,d,h,m,S,b,p,u)=>{t.push(f,d,h,m,S,b,p,u)},o=(f,d,h,m,S,b,p,u,g,x,v,T,R)=>{a(f,d+g,h,x,v,T,R,0),a(m,S+g,b,x,v,T,R,0),a(m,S-g,b,x*.72,v*.78,T*.72,R,0),a(f,d+g,h,x,v,T,R,0),a(m,S-g,b,x*.72,v*.78,T*.72,R,0),a(f,d-g,h,x*.72,v*.78,T*.72,R,0);let P=p*g*.85,w=u*g*.85;a(f+P,d,h+w,x*1.12,v*1.15,T*1.08,R,0),a(m+P,S,b+w,x*1.12,v*1.15,T*1.08,R,0),a(m-P,S,b-w,x*.65,v*.7,T*.65,R,0),a(f+P,d,h+w,x*1.12,v*1.15,T*1.08,R,0),a(m-P,S,b-w,x*.65,v*.7,T*.65,R,0),a(f-P,d,h-w,x*.65,v*.7,T*.65,R,0)},i=(f,d,h,m,S,b,p,u,g)=>{let x=[f,d+S*.75,h],v=[f,d-S*1.35,h],T=[[f+m,d,h],[f,d,h+m],[f-m,d,h],[f,d,h-m]];for(let R=0;R<4;R++){let P=T[R],w=T[R+1&3];a(x[0],x[1],x[2],b*.85,p*.85,u*.85,g,1),a(P[0],P[1],P[2],b,p,u,g,1),a(w[0],w[1],w[2],b,p,u,g,1),a(P[0],P[1],P[2],b,p,u,g,1),a(v[0],v[1],v[2],Math.min(1,b+.25),Math.min(1,p+.25),Math.min(1,u+.25),g,1),a(w[0],w[1],w[2],b,p,u,g,1)}},s=0,l=0,c=Ac(Tc(e.name)^304464917);for(let f=0;f<e.lineDefs.length;f++){let d=e.lineDefs[f];if(d.sideNum[1]!==-1||d.sideNum[0]<0||d.special!==0)continue;let h=e.sideDefs[d.sideNum[0]];if(!h||!$m(h.midTexture))continue;let m=e.sectors[h.sector];if(!m)continue;let S=m.ceilingHeight-m.floorHeight;if(S<64)continue;let b=e.vertexes[d.v1],p=e.vertexes[d.v2];if(!b||!p)continue;let u=p.x-b.x,g=p.y-b.y,x=Math.hypot(u,g);if(x<60)continue;let v=b.x,T=Et(b.y),R=p.x,P=Et(p.y),w=g/x,y=u/x,M=3,B=m.ceilingPic==="F_SKY1",Z=S<88,j=B?Math.min(m.ceilingHeight-16,m.floorHeight+112):Z?m.ceilingHeight-5:Math.min(m.ceilingHeight-10,m.floorHeight+124),ee=Z?m.floorHeight+58:m.floorHeight+74,$=Math.max(ee,j);if($>=m.ceilingHeight-3)continue;let Q=Math.max(1,Math.min(6,Math.round(x/120))),U=Math.min(12,x*.1),be=x-U*2;if(be<44)continue;let N=be/Q,J=Z?Math.min(8,Math.max(5,N*.085)):Math.min(18,Math.max(9,N*.13));for(let Pe=0;Pe<Q;Pe++){let De=(U+Pe*N)/x,Ee=(U+(Pe+1)*N)/x,G=v+(R-v)*De+w*M,F=T+(P-T)*De+y*M,ue=v+(R-v)*Ee+w*M,z=T+(P-T)*Ee+y*M,ie=Math.max(6,Math.min(12,Math.round(N/16))),re=G,de=$,k=F,H=c();for(let We=1;We<=ie;We++){let Oe=We/ie,Ke=4*Oe*(1-Oe)*J,ye=G+(ue-G)*Oe,Ce=$-Ke,Xe=F+(z-F)*Oe,Ne=.85+.25*(We&1?1:0);o(re,de,k,ye,Ce,Xe,w,y,1.7,.07*Ne,.28*Ne,.1*Ne,H),re=ye,de=Ce,k=Xe}let Y=Math.max(3,Math.min(9,Math.floor(N/17))),ve=Math.floor(c()*eo.length),xe=0,me=0,Ze=0;for(let We=0;We<Y;We++){let Oe=(We+.5)/Y,Ke=4*Oe*(1-Oe)*J,ye=G+(ue-G)*Oe+w*1.4,Ce=$-Ke-2.4,Xe=F+(z-F)*Oe+y*1.4,Ne=eo[(ve+We)%eo.length],Fe=c();i(ye,Ce,Xe,1.55,2.35,Ne[0],Ne[1],Ne[2],Fe),n.push(ye,Ce-.5,Xe,7.5,Ne[0],Ne[1],Ne[2],Fe),xe+=Ne[0],me+=Ne[1],Ze+=Ne[2],l++}let He=(G+ue)*.5+w*18,Ie=$-J*.7,L=(F+z)*.5+y*18,E=eo[(s+ve)%eo.length],X=xe/Y,ne=me/Y,Ye=Ze/Y;r.push({sectorIndex:h.sector,x:He,y:Ie,z:L,radius:175,r:Math.min(1,X*.55+E[0]*.45),g:Math.min(1,ne*.55+E[1]*.45),b:Math.min(1,Ye*.55+E[2]*.45),intensity:1.35,phase:H}),s++}}return{wireVertices:new Float32Array(t),wireVertexCount:t.length/xc,haloInstances:new Float32Array(n),haloCount:n.length/_c,strandLights:r,strandCount:s,bulbCount:l}}function Jm(e,t){let n=[],r=new Set,a=0;for(let m=0;m<t.length;m++){let S=t[m];if(!S||S.length<3)continue;let b=dr(e,m),p=e.sectors[b];if(!(!p||p.ceilingPic!=="F_SKY1")&&!(p.ceilingHeight<=p.floorHeight+12)){r.add(b);for(let u=1;u<S.length-1;u++){let g=S[0],x=S[u],v=S[u+1],T=Math.abs((x.x-g.x)*(v.y-g.y)-(v.x-g.x)*(x.y-g.y))*.5;T<4||(n.push({ax:g.x,ay:g.y,bx:x.x,by:x.y,cx:v.x,cy:v.y,area:T,floorY:p.floorHeight,ceilY:p.ceilingHeight}),a+=T)}}}if(n.length===0||a<=0)return{instances:new Float32Array(0),count:0,outdoorSectorCount:r.size,outdoorArea:0};let o=new Float64Array(n.length),i=0;for(let m=0;m<n.length;m++)i+=n[m].area,o[m]=i;let s=Math.max(360,Math.min(2200,Math.round(a/1200))),l=Ac(Tc(e.name)^1510994339),c=[],f=(m,S)=>{let b=Xm(e,m,S);return b>=0&&e.sectors[b]?.ceilingPic==="F_SKY1"},d=0,h=s*4;for(;c.length/Us<s&&d++<h;){let m=l()*a,S=0,b=n.length-1;for(;S<b;){let j=S+b>>1;o[j]<m?S=j+1:b=j}let p=n[S],u=l(),g=l();u+g>1&&(u=1-u,g=1-g);let x=1-u-g,v=p.ax*x+p.bx*u+p.cx*g,T=p.ay*x+p.by*u+p.cy*g;if(!f(v,T))continue;let R=3+l()*6.5,P=j=>f(v+j,T)&&f(v-j,T)&&f(v,T+j)&&f(v,T-j);P(R)||(R=2,P(R)||(R=0));let w=Math.max(16,p.ceilY-p.floorY),y=l(),M=22+l()*24,B=2.2+l()*2.6,Z=Et(T);c.push(v,p.floorY,Z,w,y,M,B,R)}return{instances:new Float32Array(c),count:c.length/Us,outdoorSectorCount:r.size,outdoorArea:a}}function Mc(e,t){return{wallLights:Qm(e),snow:Jm(e,t)}}var Bs=112,Zs=e=>`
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
`,Ec=e=>`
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
`,Lc=e=>`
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
`;var Cc=new Set(["TLITE6_1","TLITE6_4","TLITE6_5","TLITE6_6","CEIL3_5","FLAT2","FLAT22","CEIL1_2","CEIL1_3"]),Nc=new Set(["NUKAGE1","NUKAGE2","NUKAGE3"]);function Rc(e,t){let n=new Map;for(let a=0;a<t.length;a++){let o=t[a];if(!o||o.length<3)continue;let i=dr(e,a),s=e.sectors[i];if(!s)continue;let l=Cc.has(s.ceilingPic),c=Nc.has(s.floorPic);if(!l&&!c)continue;let f=n.get(i);f||(f={sumX:0,sumZ:0,count:0,minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0},n.set(i,f));for(let d of o){let h=-d.y;f.sumX+=d.x,f.sumZ+=h,f.count++,d.x<f.minX&&(f.minX=d.x),d.x>f.maxX&&(f.maxX=d.x),h<f.minZ&&(f.minZ=h),h>f.maxZ&&(f.maxZ=h)}}let r=[];for(let[a,o]of n){if(o.count===0)continue;let i=e.sectors[a],s=o.sumX/o.count,l=o.sumZ/o.count,c=Math.max(o.maxX-o.minX,o.maxZ-o.minZ,64);if(Cc.has(i.ceilingPic)){let f=i.ceilingPic==="TLITE6_5"||i.ceilingPic==="TLITE6_6";r.push({sectorIndex:a,x:s,y:Math.max(i.floorHeight+16,i.ceilingHeight-26),z:l,radius:Math.min(360,Math.max(210,c*1.45)),r:f?1:.96,g:f?.78:.94,b:f?.5:.88,intensity:1.45,kind:"ceiling"})}else Nc.has(i.floorPic)&&r.push({sectorIndex:a,x:s,y:i.floorHeight+24,z:l,radius:Math.min(380,Math.max(200,c*.9)),r:.25,g:1,b:.18,intensity:1.35,kind:"nukage"})}return r}function e6(e,t,n){switch(e){case V.MT_TROOPSHOT:return{r:1,g:.48,b:.12,intensity:3.4,radius:220,yOffset:10};case V.MT_HEADSHOT:return{r:1,g:.3,b:.24,intensity:3.4,radius:220,yOffset:12};case V.MT_BRUISERSHOT:return{r:.38,g:1,b:.22,intensity:3.8,radius:240,yOffset:14};case V.MT_ROCKET:return{r:1,g:.55,b:.16,intensity:4.2,radius:260,yOffset:10};case V.MT_PLASMA:case V.MT_ARACHPLAZ:return{r:.28,g:.72,b:1,intensity:3.8,radius:220,yOffset:10};case V.MT_BFG:case V.MT_EXTRABFG:return{r:.25,g:1,b:.32,intensity:4.8,radius:300,yOffset:14};case V.MT_TFOG:case V.MT_IFOG:return{r:.35,g:1,b:.42,intensity:3.6,radius:220,yOffset:24};case V.MT_BARREL:return n||t==="BEXP"?{r:1,g:.52,b:.15,intensity:4.6,radius:280,yOffset:24}:{r:.32,g:.95,b:.22,intensity:.72,radius:115,yOffset:30};case V.MT_MISC4:case V.MT_MISC9:return{r:.22,g:.55,b:1,intensity:.9,radius:110,yOffset:14};case V.MT_MISC5:case V.MT_MISC8:return{r:1,g:.22,b:.18,intensity:.9,radius:110,yOffset:14};case V.MT_MISC6:case V.MT_MISC7:return{r:1,g:.85,b:.2,intensity:.9,radius:110,yOffset:14};case V.MT_MISC12:case V.MT_INV:return{r:.3,g:.7,b:1,intensity:1.25,radius:140,yOffset:24};case V.MT_MEGA:return{r:.95,g:.78,b:.35,intensity:1.25,radius:140,yOffset:24};default:break}return t==="COLU"||t==="TLMP"||t==="TLP2"?{r:.96,g:.95,b:.85,intensity:2.35,radius:240,yOffset:44}:t==="CAND"||t==="CBRA"?{r:1,g:.68,b:.28,intensity:2.1,radius:210,yOffset:38,flicker:!0}:t==="TRED"||t==="SMRT"||t==="FCAN"?{r:1,g:.42,b:.14,intensity:2.5,radius:240,yOffset:44,flicker:!0}:t==="TBLU"||t==="SMBT"?{r:.28,g:.62,b:1,intensity:2.5,radius:240,yOffset:44,flicker:!0}:t==="TGRN"||t==="SMGT"?{r:.28,g:1,b:.34,intensity:2.5,radius:240,yOffset:44,flicker:!0}:t==="PUFF"?{r:1,g:.75,b:.35,intensity:1.6,radius:110,yOffset:6}:n?{r:1,g:.62,b:.24,intensity:2.2,radius:175,yOffset:34}:null}function kc(e,t,n,r,a,o,i,s,l){let c=r[0],f=r[1],d=r[2],h=[];if(t.extraLight>0){let b=a[0],p=a[1],u=a[2],g=3.2+Math.min(2,t.extraLight)*1.4;h.push({x:c+b*22,y:f-4+p*22,z:d+u*22,radius:320,r:1,g:.68,b:.26,intensity:g,score:1e6})}for(let b=0;b<e.sectors.length;b++){let p=e.sectors[b].thingList;for(;p;){if(!p.player){let u=mt[p.state],g=u?On[u.sprite]:"",x=e6(p.type,g,!!u?.fullbright);if(!x&&l?.holidayMonsters&&p.health>0)if(p.type===V.MT_TROOP){let v=Math.sin(o*2.6+p.x/65536*.05);x={r:v>0?1:.25,g:.72,b:v<0?.95:.22,intensity:1.05,radius:135,yOffset:34,flicker:!0}}else p.type===V.MT_SERGEANT?x={r:1,g:.12,b:.1,intensity:1.35,radius:130,yOffset:32,flicker:!0}:p.type===V.MT_BRUISER&&(x={r:.95,g:.35,b:.18,intensity:1.45,radius:170,yOffset:44,flicker:!0});if(x){let v=p.x/65536,T=p.z/65536+x.yOffset,R=-(p.y/65536),P=v-c,w=T-f,y=R-d,M=P*P+w*w+y*y,B=x.radius+900;if(M<B*B){let Z=x.flicker?.88+.14*Math.sin(o*14+v*.13+R*.09):1,j=x.intensity*Z;h.push({x:v,y:T,z:R,radius:x.radius,r:x.r,g:x.g,b:x.b,intensity:j,score:j*x.radius/(1+M*1e-4)})}}}p=p.snext}}for(let b=0;b<n.length;b++){let p=n[b],u=e.sectors[p.sectorIndex],g=u?Math.max(.12,u.lightLevel/255):.7,x=p.x-c,v=p.y-f,T=p.z-d,R=x*x+v*v+T*T,P=p.radius+900;if(R<P*P){let w=p.intensity*g;h.push({x:p.x,y:p.y,z:p.z,radius:p.radius,r:p.r,g:p.g,b:p.b,intensity:w,score:w*p.radius*.55/(1+R*1e-4)})}}let m=l?.strandLights;if(m&&m.length>0)for(let b=0;b<m.length;b++){let p=m[b],u=p.x-c,g=p.y-f,x=p.z-d,v=u*u+g*g+x*x,T=p.radius+520;if(v<T*T){let R=wc(o,p.phase),P=p.intensity*(.65+.5*R);h.push({x:p.x,y:p.y,z:p.z,radius:p.radius,r:p.r,g:p.g,b:p.b,intensity:P,score:P*p.radius*.78/(1+v*14e-5)})}}h.length>Gt&&h.sort((b,p)=>p.score-b.score);let S=Math.min(h.length,Gt);for(let b=0;b<S;b++){let p=h[b],u=b*4;i[u+0]=p.x,i[u+1]=p.y,i[u+2]=p.z,i[u+3]=p.radius,s[u+0]=p.r,s[u+1]=p.g,s[u+2]=p.b,s[u+3]=p.intensity}return S}var t6=/^(?:NUKAGE[1-3]|FWATER[1-4]|SWATER[1-4]|LAVA[1-4]|BLOOD[1-3]|SLIME(?:0[1-9]|1[0-2]))$/;function si(e){return t6.test(e.toUpperCase())}var Ws=(e,t,n=!1)=>e&7|(n?8:0)|(t&255)<<8,n6=new Set([1,26,27,28,31,32,33,34,117,118]),r6=new Set([2,3,4,16,29,42,50,61,63,75,76,86,90,103,105,106,107,108,109,110,111,112,113,114,115,116]),a6=new Set([10,21,62,87,88,89,120,121,122,123]),o6=new Set([5,6,8,18,19,20,22,23,25,30,36,37,38,44,45,55,56,58,59,60,64,65,69,70,71,72,73,74,77,82,83,84,91,92,93,94,95,96,98,101,102,119,128,129,130,140]),i6=new Set([39,97,125,126]),s6=new Set([11,51,52,124]),l6=new Set([4,5,7,11,16]),c6=9;function Ic(e){let t=new Uint8Array(e.sectors.length),n=new Uint8Array(e.lineDefs.length);for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].special;l6.has(o)&&(t[a]|=8),o===c6&&(t[a]|=16)}let r=new Map;for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].tag;if(o===0)continue;let i=r.get(o);i||r.set(o,i=[]),i.push(a)}for(let a=0;a<e.lineDefs.length;a++){let o=e.lineDefs[a],i=o.special;if(i===0)continue;if(i6.has(i)&&(n[a]|=32),s6.has(i)&&(n[a]|=64),n6.has(i)){n[a]|=1;let l=o.sideNum[1],c=l>=0?e.sideDefs[l]:void 0;c&&(t[c.sector]|=1);continue}let s=r6.has(i)?1:a6.has(i)?4:o6.has(i)?128:0;if(s)for(let l of r.get(o.tag)??[])t[l]|=s}return{sector:t,line:n}}function Oc(e){let t=new Set(e),n=new Set;for(let r of t){if(!r.startsWith("SW1"))continue;let a="SW2"+r.slice(3);t.has(a)&&(n.add(r),n.add(a))}return n}var Et=e=>-e,zs=e=>e?36:32;function x6(e){let t=/^E(\d)M\d$/i.exec(e);if(t)return`SKY${t[1]}`;let n=/^MAP(\d{2})$/i.exec(e);if(n){let r=parseInt(n[1],10);return r<12?"SKY1":r<21?"SKY2":"SKY3"}return"SKY1"}function v6(e,t){let n=new Uint8Array(8192);for(let r=0;r<4096;r++)n[r*2+0]=t[r]??0,n[r*2+1]=255;return{name:e,width:64,height:64,data:n,masked:!1,leftOffset:0,topOffset:0,category:"flats"}}function _6(e){return e.startsWith("SW1")?"SW2"+e.slice(3):e.startsWith("SW2")?"SW1"+e.slice(3):null}var Uc=new WeakMap;function y6(e,t,n,r){let a=[],o=new Map,i=new Map,s=(p,u)=>{let g=p.get(u.name);return g===void 0&&(g=a.length,a.push(u),p.set(u.name,g)),g},l=p=>{let u=o.get(p);return u!==void 0?u:p==="F_SKY1"||e.checkNumForName(p)<0?-1:s(o,v6(p,e.lump(p)))},c=p=>s(i,p);for(let p of t.sectors)l(p.floorPic),l(p.ceilingPic);for(let p of t.sideDefs)for(let u of[p.topTexture,p.bottomTexture,p.midTexture]){if(u==="-")continue;let g=n.get(u);if(!g)continue;c(g);let x=_6(u);if(x){let v=n.get(x);v&&c(v)}}let f=x6(t.name),d=n.get(f)??n.get("SKY1");if(!d)throw new Error(`no sky texture (${f})`);let h=c(d),m=[];for(let p of fc(e,[...n.keys()])){let u=p.istexture?i:o;if(!p.names.some(x=>u.has(x)))continue;let g=p.names.map(x=>{if(p.istexture){let v=n.get(x);return v?c(v):-1}return l(x)});g.every(x=>x>=0)&&m.push({layers:g,speed:p.speed})}let S=cc(t),b={textures:a,flatLayerOf:o,wallLayerOf:i,cells:S,skyLayer:h,anims:m,scratch:new Float32Array(1<<17),skyScratch:new Float32Array(16384),surfaces:r?Ic(t):null,switches:r?Oc(n.keys()):new Set,staticLights:Rc(t,S),christmas:Mc(t,S)};return Uc.set(t,b),b}function Ks(e,t,n,r=!1){let a=Uc.get(t)??y6(e,t,n,r),{textures:o,flatLayerOf:i,wallLayerOf:s,cells:l,skyLayer:c,anims:f,surfaces:d,switches:h,staticLights:m,christmas:S}=a,b=zs(r)/4,p=a.scratch,u=0,g=(R,P,w,y,M,B,Z,j,ee)=>{if(u+b>p.length){let $=new Float32Array(p.length*2);$.set(p),p=a.scratch=$}p[u]=R,p[u+1]=P,p[u+2]=w,p[u+3]=y,p[u+4]=M,p[u+5]=B,p[u+6]=Z,p[u+7]=j,r&&(p[u+8]=ee),u+=b},x=a.skyScratch,v=0,T=(R,P,w)=>{if(v+3>x.length){let y=new Float32Array(x.length*2);y.set(x),x=a.skyScratch=y}x[v]=R,x[v+1]=P,x[v+2]=w,v+=3};for(let R=0;R<l.length;R++){let P=l[R];if(!P||P.length<3)continue;let w=dr(t,R),y=t.sectors[w];if(!y)continue;let M=w,B=d?d.sector[w]:0;for(let[Z,j,ee,$,Q]of[[y.floorPic,y.floorHeight,!1,1,B],[y.ceilingPic,y.ceilingHeight,!0,2,B&-25]]){if(Z==="F_SKY1"){for(let N=1;N<P.length-1;N++){let J=ee?[P[N+1],P[N],P[0]]:[P[0],P[N],P[N+1]];for(let Pe of J)T(Pe.x,j,Et(Pe.y))}continue}let U=i.get(Z);if(U===void 0)continue;let be=Ws($,Q,$===1&&si(Z));for(let N=1;N<P.length-1;N++){let J=ee?[P[N+1],P[N],P[0]]:[P[0],P[N],P[N+1]];for(let Pe of J){let De=Et(Pe.y);g(Pe.x,j,De,Pe.x/64,De/64,M,U,2,be)}}}}for(let R of t.segs){let P=t.lineDefs[R.lineDef];if(!P)continue;let w=t.sideDefs[P.sideNum[R.side]];if(!w)continue;let y=t.sectors[w.sector];if(!y)continue;let M=P.sideNum[R.side^1],B=M>=0?t.sideDefs[M]?.sector??-1:-1,Z=B>=0?t.sectors[B]:void 0,j=t.vertexes[R.v1],ee=t.vertexes[R.v2];if(!j||!ee)continue;let $=Math.hypot(ee.x-j.x,ee.y-j.y);if($===0)continue;let Q=w.sector,U=dc(j.x,j.y,ee.x,ee.y),be=w.textureOffset+R.offset,N=d?d.line[R.lineDef]|d.sector[w.sector]&133|(Z?d.sector[B]&133:0):0,J=(Ee,G,F,ue,z)=>{if(G<=F)return;let ie=n.get(Ee);if(!ie)return;let re=s.get(ie.name);if(re===void 0)return;let de=Ws(z,N|(h.has(Ee)?2:0)),k=be/ie.width,H=(be+$)/ie.width,Y=(ue-G)/ie.height,ve=(ue-F)/ie.height,xe=Et(j.y),me=Et(ee.y);g(j.x,G,xe,k,Y,Q,re,U,de),g(ee.x,G,me,H,Y,Q,re,U,de),g(ee.x,F,me,H,ve,Q,re,U,de),g(j.x,G,xe,k,Y,Q,re,U,de),g(ee.x,F,me,H,ve,Q,re,U,de),g(j.x,F,xe,k,ve,Q,re,U,de)};if(!Z){let Ee=n.get(w.midTexture);if(Ee){let G=P.flags&16?y.floorHeight+Ee.height:y.ceilingHeight;J(w.midTexture,y.ceilingHeight,y.floorHeight,G+w.rowOffset,6)}continue}let Pe=y.ceilingPic==="F_SKY1"&&Z.ceilingPic==="F_SKY1";if(Pe&&y.ceilingHeight>Z.ceilingHeight){let Ee=Et(j.y),G=Et(ee.y),F=y.ceilingHeight,ue=Z.ceilingHeight;T(j.x,F,Ee),T(ee.x,ue,G),T(ee.x,F,G),T(j.x,F,Ee),T(j.x,ue,Ee),T(ee.x,ue,G)}else if(!Pe&&y.ceilingHeight>Z.ceilingHeight&&w.topTexture!=="-"){let Ee=n.get(w.topTexture);if(Ee){let G=P.flags&8?y.ceilingHeight:Z.ceilingHeight+Ee.height;J(w.topTexture,y.ceilingHeight,Z.ceilingHeight,G+w.rowOffset,3)}}let De=y.floorPic==="F_SKY1"&&Z.floorPic==="F_SKY1";if(De&&y.floorHeight<Z.floorHeight){let Ee=Et(j.y),G=Et(ee.y),F=Z.floorHeight,ue=y.floorHeight;T(j.x,F,Ee),T(ee.x,ue,G),T(ee.x,F,G),T(j.x,F,Ee),T(j.x,ue,Ee),T(ee.x,ue,G)}else if(!De&&y.floorHeight<Z.floorHeight&&w.bottomTexture!=="-"&&n.get(w.bottomTexture)){let G=Pe?Z.ceilingHeight:y.ceilingHeight,F=P.flags&16?G:Z.floorHeight;J(w.bottomTexture,Z.floorHeight,y.floorHeight,F+w.rowOffset,5)}if(w.midTexture!=="-"){let Ee=n.get(w.midTexture);if(Ee){let G=Math.min(y.ceilingHeight,Z.ceilingHeight),F=Math.max(y.floorHeight,Z.floorHeight),ue=(P.flags&16?F+Ee.height:G)+w.rowOffset;J(w.midTexture,Math.min(G,ue),Math.max(F,ue-Ee.height),ue,4)}}}return{vertices:p.subarray(0,u),count:u/b,skyVertices:x.subarray(0,v),skyCount:v/3,textures:o,skyLayer:c,anims:f,staticLights:m,christmas:S}}function Gc(e,t){let n=!1;for(let r=0;r<e.length;r++){let a=e[r],o=t[r],i=a.floorHeight/65536,s=a.ceilingHeight/65536;(o.floorHeight!==i||o.ceilingHeight!==s||o.floorPic!==a.floorPic||o.ceilingPic!==a.ceilingPic)&&(o.floorHeight=i,o.ceilingHeight=s,o.floorPic=a.floorPic,o.ceilingPic=a.ceilingPic,n=!0)}return n}function w6(){return{rotate:!1,lump:new Array(8).fill(-1),flip:new Array(8).fill(!1),height:new Array(8).fill(0),topOffset:new Array(8).fill(0)}}function to(e){let t=e.checkNumForName("S_START"),n=e.checkNumForName("S_END");if(t<0||n<0)throw new Error("WAD has no S_START/S_END");let r=new Map,a=new Map,o=(s,l,c,f,d,h,m)=>{if(l>=29||c>8)throw new Error(`bad sprite frame chars in ${e.lumps[f].name}`);let S=r.get(s);S||(S=new Map,r.set(s,S));let b=S.get(l);b||(b=w6(),S.set(l,b));let p=a.get(s);if(p||(p=new Set,a.set(s,p)),c===0){if(b.rotate)throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);p.add(l),b.rotate=!1;for(let g=0;g<8;g++)b.lump[g]=f,b.flip[g]=d,b.height[g]=h,b.topOffset[g]=m;return}if(p.has(l))throw new Error(`${s} frame ${String.fromCharCode(65+l)}: rotations and a rot=0 lump`);b.rotate=!0;let u=c-1;if(b.lump[u]!==-1)throw new Error(`${s} frame ${String.fromCharCode(65+l)} rot ${c}: two lumps mapped`);b.lump[u]=f,b.flip[u]=d,b.height[u]=h,b.topOffset[u]=m};for(let s=t+1;s<n;s++){let l=e.lumps[s].name;if(l.length<6)continue;let c=e.lumpNum(s),f=new DataView(c.buffer,c.byteOffset,c.byteLength),d=c.byteLength>=8?f.getInt16(2,!0):0,h=c.byteLength>=8?f.getInt16(6,!0):0,m=l.slice(0,4);o(m,l.charCodeAt(4)-65,l.charCodeAt(5)-48,s,!1,d,h),l.length>=8&&o(m,l.charCodeAt(6)-65,l.charCodeAt(7)-48,s,!0,d,h)}let i=new Map;for(let[s,l]of r){let c=Math.max(...l.keys()),f=[];for(let d=0;d<=c;d++){let h=l.get(d);if(!h)throw new Error(`${s}: frame ${String.fromCharCode(65+d)} missing`);if(h.rotate){for(let m=0;m<8;m++)if(h.lump[m]===-1)throw new Error(`${s}: frame ${String.fromCharCode(65+d)} missing rotation ${m+1}`)}f.push(h)}i.set(s,{name:s,frames:f})}return i}function M6(e,t){let n=Math.PI*2,r=t-e+n/8*4.5;return r=(r%n+n)%n,Math.floor(r/n*8)&7}var hr=[1,-1,1,-1,1,1,-1,1,1,-1,1,1,1,-1,1,1,1,-1,-1,-1,-1,1,-1,-1,1,1,1,1,-1,1,-1,1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,1,1,-1,1,-1,-1],E6=26/32,Hc=hr.map((e,t)=>{let n=0;for(;hr[(t-n+hr.length)%hr.length]===-1;)n++;return 1-n}),Bc=hr.map((e,t)=>{let n=0;for(;hr[(t-n+hr.length)%hr.length]===-1;)n++;return Number(Math.pow(E6,1+n).toFixed(4))}),L6=O.MF_NOGRAVITY|O.MF_MISSILE|O.MF_SPAWNCEILING;function js(e){return!(e.player||e.removed||e.state===0||e.flags&O.MF_NOSECTOR)}function C6(e,t,n){if(e.flags&L6||e.type===V.MT_BLOOD||e.z>e.floorZ)return 0;let r=Math.max(0,t-n);if(r===0)return 0;let a=e.z/65536,o=e.ceilingZ/65536,i=Math.max(0,o-(a+n));return Math.min(r,i)}function Zc(e,t,n,r,a,o,i,s,l){let c=0,f=[];for(let h of e){let m=h.thingList;for(;m;){if(!js(m)){m=m.snext;continue}let S=mt[m.state],p=t.get(On[S.sprite])?.frames[S.frame];if(!p){m=m.snext;continue}let u=p.rotate?M6(m.angle/4294967296*Math.PI*2,Math.atan2(m.y-o,m.x-a)):0,g=p.lump[u],x=g>=0?r(n.lumps[g].name):void 0;if(x===void 0){g>=0&&l&&l(g,n.lumps[g].name),m=m.snext;continue}let v=m.x/65536,T=m.z/65536+C6(m,p.height[u],p.topOffset[u]),R=Et(m.y/65536),P=m.flags&O.MF_COUNTKILL?2:m.flags&O.MF_SPECIAL?3:4,w=(m.flags&O.MF_SHADOW)!==0,y=(p.flip[u]?1:0)|(w?2:0)|P<<2|u<<5|m.type<<8,M=S.fullbright?-1:Math.max(0,Math.min(15,(m.sector?.lightLevel??255)>>4));if(w){let B=(m.x-a)/65536,Z=(m.y-o)/65536;f.push({x:v,y:T,z:R,layer:x,flags:y,light:M,distSq:B*B+Z*Z})}else if(c<s){let B=c*6;i[B+0]=v,i[B+1]=T,i[B+2]=R,i[B+3]=x,i[B+4]=y,i[B+5]=M,c++}m=m.snext}}let d=0;if(f.length>0&&c<s){f.sort((m,S)=>S.distSq-m.distSq);let h=Math.min(f.length,s-c);for(let m=0;m<h;m++){let S=f[m],b=(c+m)*6;i[b+0]=S.x,i[b+1]=S.y,i[b+2]=S.z,i[b+3]=S.layer,i[b+4]=S.flags,i[b+5]=S.light}d=h}return{opaqueCount:c,fuzzCount:d}}function Xs(e,t,n,r){let a=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,r*a,-1,0,0,r*n*a,0])}function qs(e,t,n,r){let a=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,(r+n)*a,-1,0,0,2*r*n*a,0])}function $s(e,t,n){let r=Vc(N6(e,t)),a=Vc(Wc(n,r)),o=Wc(r,a);return new Float32Array([a[0],o[0],r[0],0,a[1],o[1],r[1],0,a[2],o[2],r[2],0,-Ys(a,e),-Ys(o,e),-Ys(r,e),1])}function Qs(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++)for(let a=0;a<4;a++)n[r*4+a]=e[a]*t[r*4]+e[4+a]*t[r*4+1]+e[8+a]*t[r*4+2]+e[12+a]*t[r*4+3];return n}var N6=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Ys=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Wc=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Vc(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var Dn=320,An=200,ua=168,R6=100,k6=1.2,no=4/3;function zc(e){let t=e.damageCount,n=e.powers[1]|0;if(n>0){let a=12-(n>>6);a>t&&(t=a)}if(t>0){let a=t+7>>3;return a>=8&&(a=7),a+1}if(e.bonusCount>0){let a=e.bonusCount+7>>3;return a>=4&&(a=3),a+9}let r=e.powers[3]|0;return r>128||r>0&&(r&8)!==0?13:0}function Kc(e,t,n){let r=Math.max(1,e),a=Math.max(1,t),o=r/a,i=n?ua:An,s=i/An,l,c,f;o>=no?(c=a,l=a*no,f=0):(l=r,c=r/no,f=(a-c)*.5);let d=0,h=Math.max(0,Math.min(a-1,Math.round(f))),m=r,S=Math.max(1,Math.min(a-h,Math.round(c*s))),b=m/S,p=i*.5/(Dn*.5),u=p*b*k6;return{vpX:d,vpY:h,vpW:m,vpH:S,vpAspect:b,tanHalfX:u,tanHalfY:p,hudScaleX:l/r,hudScaleY:c/a,viewOffsetY:h/a,viewScaleY:S/a}}function jc(e,t,n,r=An-ua){if(!t||n<=0||r<=0||e>=1-1e-6)return[];let a=Dn*.5*(1/Math.max(1e-4,e)-1),o=Math.ceil((a+.001)/n),i=[];for(let s=0;s<o;s++)i.push({side:"left",x:-(s+1)*n,y:ua,w:n,h:r});for(let s=0;s<o;s++)i.push({side:"right",x:Dn+s*n,y:ua,w:n,h:r});return i}function Yc(e,t,n,r){let a=n?ua/2-R6:0,o=n?ua:An,i=e.powers[2]|0,s=i>128||i>0&&(i&8)!==0,l;if(r>=0)l=r;else if(mt[t.state]?.fullbright)l=0;else{let c=e.mo?.sector?.lightLevel??255,d=(15-Math.max(0,Math.min(15,(c>>4)+e.extraLight)))*4;l=Math.max(0,Math.min(31,d-23))}return{x:t.sx/65536,y:t.sy/65536+a,clipBottom:o,cmapRow:l,fuzz:s}}function Xc(e,t,n,r,a){if(n<=0||r<=0)return null;if(a===void 0||t+r<=a)return{x:e,y:t,w:n,h:r,vMax:1};if(t>=a)return null;let o=a-t;return{x:e,y:t,w:n,h:o,vMax:o/r}}var Xn=null;function qc(e){Xn=e}function I(e,t){Xn?.startSound(e,t)}function $c(e){Xn?.stopSound?.(e)}function Rr(e){Xn?.updateSounds?.(e)}function ro(e){Xn?.start?.(e)}function Qc(){Xn?.pauseSound?.()}function Jc(){Xn?.resumeSound?.()}function fa(e,t){Xn?.changeMusic(e,t)}function e1(){Xn?.stopMusic()}var ao=35,I6=9,O6=[30,75,120,90,165,180,180,30,165],D6=[90,90,90,120,90,360,240,30,170],F6=[90,45,90,150,90,90,165,30,135],U6=[O6,D6,F6],G6=[30,90,120,120,90,150,120,120,270,90,210,150,150,150,210,150,420,150,210,150,240,150,180,150,150,300,330,420,300,180,120,30];function r1(e){let t=/^E(\d)M(\d)$/i.exec(e);if(t){let r=parseInt(t[1],10),a=parseInt(t[2],10);return U6[r-1]?.[a-1]??0}let n=/^MAP(\d\d)$/i.exec(e);if(n){let r=parseInt(n[1],10);return G6[r-1]??0}return 0}function a1(e,t){let n=/^E(\d)M(\d)$/i.exec(e);if(n){let a=parseInt(n[1],10),o=parseInt(n[2],10);return t?`E${a}M9`:o===9?`E${a}M${a===1?4:a===2?6:a===3?7:a===4?3:4}`:o===8?`E${a}M1`:`E${a}M${o+1}`}let r=/^MAP(\d\d)$/i.exec(e);if(r){let a=parseInt(r[1],10);if(t){if(a===15)return"MAP31";if(a===31)return"MAP32"}return a===31||a===32?"MAP16":`MAP${String(a+1).padStart(2,"0")}`}return e}function pi(e,t){return Math.floor(100*e/Math.max(1,t))}var t1=2,ci=50,ma=50,ui=16,fi=168,H6=4,B6=[[185,164],[148,143],[69,122],[209,102],[116,89],[166,55],[71,56],[135,29],[71,24]],mi=[[224,104],[184,160],[112,136],[72,112],[88,96],[64,48],[192,40],[136,16],[80,16],[64,24]],n1=ao/3|0,o1=3,di=e=>e<10?"0"+e:""+e;function i1(){let e=["WIMAP0","WIF","WIENTER","WIOSTK","WIOSTI","WISCRT2","WITIME","WIPAR","WIPCNT","WICOLON","WIMINUS","WISUCKS","WISPLAT","WIURH0","WIURH1"];for(let t=0;t<=9;t++)e.push("WINUM"+t);for(let t=0;t<I6;t++)e.push("WILV0"+t);for(let t=0;t<mi.length;t++)for(let n=0;n<o1;n++)e.push("WIA0"+di(t)+di(n));return e}function s1(){let e=mi.map(()=>({ctr:-1,nexttic:0})),t=0,n="stat",r=!1,a=0,o=0,i=!1,s=!1,l=0,c=0,f=0,d=0,h=0,m=1,S=ao,b=-1,p=-1,u=-1,g=-1,x=-1,v=0,T=!0,R={done:!1,start:B,tick:$,advance:Z,draw:Q};function P(){for(let G=0;G<e.length;G++)e[G].ctr=-1,e[G].nexttic=t+1+G*7%n1}function w(){for(let G of e)t>=G.nexttic&&(++G.ctr>=o1&&(G.ctr=0),G.nexttic=t+n1)}function y(){n="stat",r=!1,m=1,b=p=u=g=x=-1,S=ao,P()}function M(){n="next",r=!1,v=H6*ao,P()}function B(G){a=G.last,o=G.next,i=G.episodeEnd??!1,s=G.didsecret??!1,l=G.kills,c=G.items,f=G.secret,d=G.time,h=G.par,t=0,R.done=!1,y()}function Z(){r=!0}function j(){w(),r&&m!==10&&(r=!1,b=l,p=c,u=f,g=d,x=h,I(null,"sfx_barexp"),m=10),m===2?(b+=2,t&3||I(null,"sfx_pistol"),b>=l&&(b=l,I(null,"sfx_barexp"),m++)):m===4?(p+=2,t&3||I(null,"sfx_pistol"),p>=c&&(p=c,I(null,"sfx_barexp"),m++)):m===6?(u+=2,t&3||I(null,"sfx_pistol"),u>=f&&(u=f,I(null,"sfx_barexp"),m++)):m===8?(t&3||I(null,"sfx_pistol"),g+=3,g>=d&&(g=d),x+=3,x>=h&&(x=h,g>=d&&(I(null,"sfx_barexp"),m++))):m===10?r&&(I(null,"sfx_sgcock"),i?(n="done",R.done=!0):M()):m&1&&(--S||(m++,S=ao,m===2?b=0:m===4?p=0:m===6?u=0:m===8&&(g=0,x=0)))}function ee(){w(),!--v||r?(n="done",R.done=!0):T=(v&31)<20}function $(){t++,n==="stat"?j():n==="next"&&ee()}function Q(G){let F=[{name:"WIMAP0",x:0,y:0}];for(let ue=0;ue<e.length;ue++)e[ue].ctr>=0&&F.push({name:"WIA0"+di(ue)+di(e[ue].ctr),x:mi[ue][0],y:mi[ue][1]});return n==="next"?Ee(F,G):Pe(F,G),F}function U(G,F,ue,z){let ie=F.get(ue),re=ie?ie.width:0,de=ie?ie.height:0;return G.push({name:ue,x:(320-re)/2|0,y:z}),de}function be(G,F,ue,z,ie,re){let de=F.get("WINUM0")?.width??0;if(re<0)if(ie===0)re=1;else{re=0;let H=ie;for(;H;)H=H/10|0,re++}let k=ie<0;for(k&&(ie=-ie);re-- >0;)ue-=de,G.push({name:"WINUM"+ie%10,x:ue,y:z}),ie=ie/10|0;return k&&(ue-=8,G.push({name:"WIMINUS",x:ue,y:z})),ue}function N(G,F,ue,z,ie){ie<0||(G.push({name:"WIPCNT",x:ue,y:z}),be(G,F,ue,z,ie,-1))}function J(G,F,ue,z,ie){if(ie<0)return;let re=F.get("WICOLON")?.width??0;if(ie<=3599){let de=1;do{let k=(ie/de|0)%60;ue=be(G,F,ue,z,k,2)-re,de*=60,(de===60||(ie/de|0)>0)&&G.push({name:"WICOLON",x:ue,y:z})}while((ie/de|0)>0)}else{let de=F.get("WISUCKS")?.width??0;G.push({name:"WISUCKS",x:ue-de,y:z})}}function Pe(G,F){let z=3*(F.get("WINUM0")?.height??0)/2|0,ie=t1,re=U(G,F,"WILV0"+a,ie);ie+=5*re/4|0,U(G,F,"WIF",ie);let de=320-ci;G.push({name:"WIOSTK",x:ci,y:ma}),N(G,F,de,ma,b),G.push({name:"WIOSTI",x:ci,y:ma+z}),N(G,F,de,ma+z,p),G.push({name:"WISCRT2",x:ci,y:ma+2*z}),N(G,F,de,ma+2*z,u),G.push({name:"WITIME",x:ui,y:fi}),J(G,F,160-ui,fi,g),G.push({name:"WIPAR",x:160+ui,y:fi}),J(G,F,320-ui,fi,x)}function De(G,F,ue,z){let[ie,re]=B6[ue];for(let de of z){let k=F.get(de);if(!k)continue;let H=ie-k.leftOffset,Y=re-k.topOffset;if(H>=0&&H+k.width<320&&Y>=0&&Y+k.height<200){G.push({name:de,x:ie,y:re});return}}}function Ee(G,F){let ue=a===8?o-1:a;for(let re=0;re<=ue;re++)De(G,F,re,["WISPLAT"]);s&&De(G,F,8,["WISPLAT"]),T&&De(G,F,o,["WIURH0","WIURH1"]);let z=t1,ie=U(G,F,"WIENTER",z);z+=5*ie/4|0,U(G,F,"WILV0"+o,z)}return R}var Js=`Once you beat the big badasses and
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
sequel, Inferno!`,Z6=`You've done it! The hideous cyber-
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
DOOM! -- Inferno.`,W6=`The loathsome spiderdemon that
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
door with you ...`,V6=`the spider mastermind must have sent forth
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

next stop, hell on earth!`,z6=[Js,Z6,W6,V6],l1=["FLOOR4_8","SFLR6_1","MFLR8_4","MFLR8_3"];function c1(){return[...l1]}function u1(){return["HELP2","CREDIT","VICTORY2","ENDPIC"]}function f1(){let e=0,t=0,n=!1,r="FLOOR4_8",a="HELP2",o=Js,i=!1;function s(){let c=Math.floor((t-10)/3);return c<=0?0:c>o.length?o.length:c}function l(){e=1,t=0,i=!0}return{get stage(){return e},get count(){return t},get done(){return n},get flat(){return r},get splash(){return a},get text(){return o},get visibleChars(){return s()},start(c={}){let f=Math.max(1,Math.min(4,c.episode??1)),d=c.shareware??!0;e=0,t=0,n=!1,i=!1,o=z6[f-1]??Js,r=l1[f-1]??"FLOOR4_8",f===1?a=d?"HELP2":"CREDIT":f===2?a="VICTORY2":f===4?a="ENDPIC":a="CREDIT"},tick(){n||(t++,e===0&&t>o.length*3+250&&l())},advance(){n||(e===0?s()<o.length?t=10+o.length*3:l():n=!0)},consumeWipe(){return i?(i=!1,!0):!1},draw(c){if(e===1)return[{name:c.has(a)?a:c.has("CREDIT")?"CREDIT":"HELP2",x:0,y:0}];let f=[],d=c.has(r)?r:"FLOOR4_8";if(c.has(d))for(let b=0;b<200;b+=64)for(let p=0;p<320;p+=64)f.push({name:d,x:p,y:b});let h=10,m=10,S=s();for(let b=0;b<S;b++){let p=o[b];if(p===`
`){h=10,m+=11;continue}let u=p.toUpperCase().charCodeAt(0);if(u<33||u>95){h+=4;continue}let g=`STCFN${String(u).padStart(3,"0")}`,x=c.get(g);if(!x){h+=4;continue}h+x.width>320||(f.push({name:g,x:h,y:m}),h+=x.width)}return f}}}var m1="webgpu-doom:options:v1",gn=Object.freeze({sfxVol:8,musVol:8,screenSize:7,messagesOn:!0,detail:0,gamma:0}),oo=(e,t,n,r)=>{if(typeof e!="number"||!Number.isFinite(e))return r;let a=Math.round(e);return a<t?t:a>n?n:a};function hi(e){if(!e||typeof e!="object")return{...gn};let t=e;return{sfxVol:oo(t.sfxVol,0,15,gn.sfxVol),musVol:oo(t.musVol,0,15,gn.musVol),screenSize:oo(t.screenSize,0,8,gn.screenSize),messagesOn:typeof t.messagesOn=="boolean"?t.messagesOn:gn.messagesOn,detail:oo(t.detail,0,1,gn.detail),gamma:oo(t.gamma,0,4,gn.gamma)}}function d1(){try{return typeof globalThis<"u"&&"localStorage"in globalThis?globalThis.localStorage:null}catch{return null}}function p1(e=d1()){if(!e)return{...gn};try{let t=e.getItem(m1);return t?hi(JSON.parse(t)):{...gn}}catch{return{...gn}}}function h1(e,t=d1()){if(t)try{t.setItem(m1,JSON.stringify(hi(e)))}catch{}}function S1(){return["BRDR_TL","BRDR_T","BRDR_TR","BRDR_L","BRDR_R","BRDR_BL","BRDR_B","BRDR_BR"]}function g1(){return["FLOOR7_2","GRNROCK"]}function b1(e){let n=Math.max(0,Math.min(8,Math.round(e)))+3;if(n>=11)return{screenblocks:11,x:0,y:0,w:320,h:200,bordered:!1,statusBar:!1};if(n===10)return{screenblocks:10,x:0,y:0,w:320,h:168,bordered:!1,statusBar:!0};let r=n*32,a=Math.floor(n*168/10)&-8,o=320-r>>1,i=168-a>>1;return{screenblocks:n,x:o,y:i,w:r,h:a,bordered:!0,statusBar:!0}}function x1(e,t,n=!1){if(!e.bordered)return[];let r=[],a=n&&t.has("GRNROCK")?"GRNROCK":t.has("FLOOR7_2")?"FLOOR7_2":"GRNROCK";if(t.has(a))for(let o=0;o<168;o+=64)for(let i=0;i<320;i+=64)r.push({name:a,x:i,y:o});for(let o=0;o<e.w;o+=8)r.push({name:"BRDR_T",x:e.x+o,y:e.y-8}),r.push({name:"BRDR_B",x:e.x+o,y:e.y+e.h});for(let o=0;o<e.h;o+=8)r.push({name:"BRDR_L",x:e.x-8,y:e.y+o}),r.push({name:"BRDR_R",x:e.x+e.w,y:e.y+o});return r.push({name:"BRDR_TL",x:e.x-8,y:e.y-8}),r.push({name:"BRDR_TR",x:e.x+e.w,y:e.y-8}),r.push({name:"BRDR_BL",x:e.x-8,y:e.y+e.h}),r.push({name:"BRDR_BR",x:e.x+e.w,y:e.y+e.h}),r}function v1(e,t=!0){switch((e%6+6)%6){case 0:return{kind:"page",name:"TITLEPIC",tics:170};case 1:return{kind:"demo",num:1};case 2:return{kind:"page",name:"CREDIT",tics:200};case 3:return{kind:"demo",num:2};case 4:return{kind:"page",name:t?"HELP2":"CREDIT",tics:200};default:return{kind:"demo",num:3}}}var K6=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","OSLeft","OSRight","CapsLock","NumLock","ScrollLock","ContextMenu"]);function Si(e){return K6.has(e)}function _1(e){if(e.code==="F12"||e.metaKey)return!0;let t=e.key??"";return!!(e.ctrlKey&&t.length===1||e.altKey&&(e.code==="Tab"||e.code==="F4"||e.code==="ArrowLeft"||e.code==="ArrowRight"))}var y1=["#000000","#0000aa","#00aa00","#00aaaa","#aa0000","#aa00aa","#aa5500","#aaaaaa","#555555","#5555ff","#55ff55","#55ffff","#ff5555","#ff55ff","#ffff55","#ffffff"],j6=" \u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0 ";function Y6(e){let t=[];for(let n=0;n<25;n++){let r=[];for(let a=0;a<80;a++){let o=(n*80+a)*2,i=o<e.length?e[o]:32,s=o+1<e.length?e[o+1]:7;r.push({ch:j6[i]??" ",fg:y1[s&15],bg:y1[s>>4&7],blink:(s&128)!==0})}t.push(r)}return t}function P1(e,t){document.getElementById("endoom-overlay")?.remove();let r=document.createElement("div");r.id="endoom-overlay",r.style.cssText="position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;cursor:pointer;user-select:none;";let a=document.createElement("pre");a.style.cssText='margin:0;padding:8px 10px;background:#000;font:bold min(1.5vw,16px)/1.0 "Courier New",Courier,monospace;letter-spacing:0;border:1px solid #333;box-shadow:0 0 24px rgba(0,0,0,0.9);';let o=Y6(e);for(let f=0;f<o.length;f++){let d=document.createElement("div"),h=o[f],m=0;for(;m<h.length;){let{fg:S,bg:b}=h[m],p=h[m].ch,u=m+1;for(;u<h.length&&h[u].fg===S&&h[u].bg===b;)p+=h[u].ch,u++;let g=document.createElement("span");g.style.color=S,g.style.backgroundColor=b,g.textContent=p,d.appendChild(g),m=u}a.appendChild(d)}let i=document.createElement("div");i.style.cssText="margin-top:14px;color:#aaa;font:13px/1.4 monospace;letter-spacing:0.04em;",i.textContent="Press any key or click to return to DOOM",r.appendChild(a),r.appendChild(i),document.body.appendChild(r);let s=!1,l=()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove(),t())},c=f=>{f.code==="F12"||f.metaKey||f.ctrlKey&&f.key.length===1||f.code==="ShiftLeft"||f.code==="ShiftRight"||f.code==="ControlLeft"||f.code==="ControlRight"||f.code==="AltLeft"||f.code==="AltRight"||f.code==="MetaLeft"||f.code==="MetaRight"||(f.preventDefault(),f.stopImmediatePropagation(),l())};return r.addEventListener("mousedown",f=>{f.preventDefault(),f.stopPropagation(),l()}),addEventListener("keydown",c,!0),()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove())}}function A1(e){if(e.length<16||e[0]!==77||e[1]!==85||e[2]!==83)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint16(4,!0),r=t.getUint16(6,!0),a=t.getUint16(12,!0),o=[];for(let i=0;i<a;i++)o.push(t.getUint16(16+i*2,!0));return{score:e.subarray(r,r+n),instruments:o}}var pa=65536,gi=200,da=1200,el=96/128,tl=15/127,X6=8,T1=.45,w1=.8,q6=new Set(["sfx_itemup","sfx_tink"]),$6={sfx_telept:32,sfx_pldeth:32,sfx_pdiehi:32,sfx_brsdth:32,sfx_cybdth:32,sfx_spidth:32,sfx_bspdth:32,sfx_vildth:32,sfx_kntdth:32,sfx_pedth:32,sfx_skedth:32,sfx_flame:32,sfx_flamst:32,sfx_barexp:60,sfx_tink:60,sfx_getpow:60,sfx_radio:60,sfx_pistol:64,sfx_shotgn:64,sfx_sgcock:64,sfx_dshtgn:64,sfx_dbopn:64,sfx_dbload:64,sfx_dbcls:64,sfx_chgun:64,sfx_plasma:64,sfx_bfg:64,sfx_rlaunc:64,sfx_punch:64,sfx_sawup:64,sfx_sawful:64,sfx_sawhit:64,sfx_rxplod:70,sfx_firsht:70,sfx_firxpl:70,sfx_sklatk:70,sfx_sgtatk:70,sfx_skepch:70,sfx_vilatk:70,sfx_claw:70,sfx_skeswg:70,sfx_hoof:70,sfx_metal:70,sfx_manatk:70,sfx_mandth:70,sfx_skeact:70,sfx_skesit:70,sfx_skeatk:70,sfx_sssit:70,sfx_ssdth:70,sfx_keenpn:70,sfx_keendt:70,sfx_bospit:70,sfx_boscub:70,sfx_bossit:70,sfx_bospn:70,sfx_bosdth:70,sfx_podth1:70,sfx_podth2:70,sfx_podth3:70,sfx_bgdth1:70,sfx_bgdth2:70,sfx_sgtdth:70,sfx_cacdth:70,sfx_skldth:70,sfx_swtchn:78,sfx_swtchx:78,sfx_slop:78,sfx_itemup:78,sfx_wpnup:78,sfx_noway:78,sfx_brssit:90,sfx_spisit:90,sfx_bspsit:90,sfx_kntsit:90,sfx_vilsit:90,sfx_mansit:90,sfx_pesit:90,sfx_cybsit:92,sfx_plpain:96,sfx_dmpain:96,sfx_popain:96,sfx_vipain:96,sfx_mnpain:96,sfx_pepain:96,sfx_oof:96,sfx_posit1:98,sfx_posit2:98,sfx_posit3:98,sfx_bgsit1:98,sfx_bgsit2:98,sfx_sgtsit:98,sfx_cacsit:98,sfx_pstart:100,sfx_pstop:100,sfx_doropn:100,sfx_dorcls:100,sfx_bdopn:100,sfx_bdcls:100,sfx_itmbk:100,sfx_bspwlk:100,sfx_vilact:100,sfx_sawidl:118,sfx_stnmov:119,sfx_posact:120,sfx_bgact:120,sfx_dmact:120,sfx_bspact:120};function Q6(e){return typeof e=="string"&&e.length>4&&e!=="sfx_None"&&e.startsWith("sfx_")}function J6(e){return e==="sfx_chgun"?"DSPISTOL":"DS"+e.slice(4).toUpperCase()}function ed(e){return $6[e]??64}function td(e){return q6.has(e)}function nd(e){if(!e)return!1;let t=/^E\d+M(\d+)$/i.exec(e);if(t)return parseInt(t[1],10)===8;let n=/^MAP(\d+)$/i.exec(e);return n?parseInt(n[1],10)===8:!1}function L1(e){return e("D_INTROA")?"D_INTROA":e("D_INTRO")?"D_INTRO":"D_DM2TTL"}function C1(e){return e("MAP01")&&e("D_DM2INT")?"D_DM2INT":"D_INTER"}function N1(e){return e("MAP01")&&e("D_READ_M")?"D_READ_M":"D_VICTOR"}function R1(e){return"D_"+e}function rd(e){if(e.byteLength<8)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(t.getUint16(0,!0)!==3)return null;let n=t.getUint16(2,!0),r=n>=3e3&&n<=192e3?n:11025,a=t.getUint32(4,!0),o=8,i=Math.min(8+a,e.byteLength);i-o>32&&(o+=16,i-=16);let s=i-o;if(s<=0)return null;let l=new Float32Array(s);for(let c=0;c<s;c++)l[c]=(e[o+c]-128)/128;return{sampleRate:r,samples:l}}function M1(e,t,n){if(!e||e.player)return{audible:!0,vol:1,pan:0};let r=e.x/pa-t.x,a=e.y/pa-t.y,o=Math.hypot(r,a),i;if(n)if(o<=gi)i=1;else if(o>=da)i=tl;else{let c=(da-o)/(da-gi);i=tl+(1-tl)*c}else{if(o>da)return{audible:!1,vol:0,pan:0};i=o<=gi?1:(da-o)/(da-gi)}if(r===0&&a===0)return{audible:!0,vol:i,pan:0};let s=Math.atan2(a,r)-t.angle/4294967296*Math.PI*2,l=Math.max(-el,Math.min(el,-Math.sin(s)*el));return{audible:!0,vol:i,pan:l}}var nl=class{channels=[];seqCounter=0;lx=0;ly=0;lang=0;listenerObj=null;bossMap=!1;get activeCount(){return this.channels.length}getActiveChannels(){return this.channels}isBossMapActive(){return this.bossMap}setListener(t,n,r){this.listenerObj=null,this.lx=t/pa,this.ly=n/pa,this.lang=r}currentListener(){return this.listenerObj&&(this.lx=this.listenerObj.x/pa,this.ly=this.listenerObj.y/pa,this.lang=this.listenerObj.angle),{x:this.lx,y:this.ly,angle:this.lang}}start(t){this.stopAll(),this.bossMap=nd(t)}stopAll(){let t=this.channels;this.channels=[];for(let n of t)n.handle.stop()}stopSound(t){for(let n=this.channels.length-1;n>=0;n--)if(this.channels[n].origin===t){let[r]=this.channels.splice(n,1);r.handle.stop()}}effectivePriority(t,n){return ed(t)+Math.round((1-Math.max(0,Math.min(1,n)))*64)}startSound(t,n,r,a){if(!Q6(n))return!1;let o=M1(t,this.currentListener(),this.bossMap);if(!o.audible||!r(n))return!1;if(td(n)){for(let d=this.channels.length-1;d>=0;d--)if(this.channels[d].sfx===n){let[h]=this.channels.splice(d,1);h.handle.stop()}}t!==null&&this.stopSound(t);let i=this.effectivePriority(n,o.vol);if(this.channels.length>=X6){let d=-1;for(let m=0;m<this.channels.length;m++){let S=this.channels[m];(d<0||S.effPriority>this.channels[d].effPriority||S.effPriority===this.channels[d].effPriority&&S.seq<this.channels[d].seq)&&(d=m)}if(d<0||this.channels[d].effPriority<i)return!1;let[h]=this.channels.splice(d,1);h.handle.stop()}let s=++this.seqCounter,l=null,c=()=>{if(!l)return;let d=this.channels.indexOf(l);d>=0&&this.channels.splice(d,1)},f=a(n,o.vol,o.pan,c);return f?(l={origin:t,sfx:n,vol:o.vol,pan:o.pan,effPriority:i,seq:s,handle:f},this.channels.push(l),!0):!1}updateSounds(t){t&&(this.listenerObj=t);let n=this.currentListener();for(let r=this.channels.length-1;r>=0;r--){let a=this.channels[r];if(!a.origin||a.origin.player)continue;let o=M1(a.origin,n,this.bossMap);if(!o.audible){this.channels.splice(r,1),a.handle.stop();continue}a.vol=o.vol,a.pan=o.pan,a.effPriority=this.effectivePriority(a.sfx,o.vol),a.handle.setGain(o.vol),a.handle.setPan(o.pan)}}},E1=e=>Math.max(0,Math.min(1,e));function k1(e){let t=new AudioContext,n=t.createGain();n.gain.value=T1,n.connect(t.destination);let r=new nl,a=new Map,o=null,i="",s=!0,l=!1,c=null;if(e.checkNumForName("GENMIDI")>=0){let w=c=t.createGain();w.gain.value=w1,w.connect(t.destination);let y=e.lump("GENMIDI").slice(),M=import.meta.url.replace(/[^/]*$/,"music-worklet.js");t.audioWorklet.addModule(M).then(()=>{let B=new AudioWorkletNode(t,"music-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{genmidi:y}});B.connect(w),o=B.port,b()}).catch(B=>console.error("music worklet failed to load",B))}let f=!1,d=typeof document<"u"?document.hidden:!1,h="",m=!0,S=!1;function b(){if(!o||!f||!h||S||e.checkNumForName(h)<0)return;let w=A1(e.lump(h));if(!w)return;let y=w.score.slice();o.postMessage({type:"play",score:y.buffer,loop:m},[y.buffer]),l&&o.postMessage({type:"pause"}),i=h,s=m,S=!0}function p(w,y){w===i&&y===s&&y&&S||(h=w,m=y,S=!1,f&&b())}function u(){h="",i="",S=!1,o?.postMessage({type:"stop"})}function g(){l=!0,o?.postMessage({type:"pause"})}function x(){l=!1,o?.postMessage({type:"resume"}),f&&!d&&t.state==="suspended"&&t.resume().then(()=>{d||b()}).catch(()=>{})}function v(){f=!0,!d&&t.state==="suspended"&&t.resume().then(()=>{d||b()}).catch(()=>{}),b()}typeof document<"u"&&document.addEventListener("visibilitychange",()=>{d=document.hidden,d?t.state==="running"&&t.suspend().catch(()=>{}):f&&t.state==="suspended"&&t.resume().then(()=>{d||b()}).catch(()=>{})});function T(w){let y=a.get(w);if(y!==void 0)return y;let M=null,B=J6(w);if(e.checkNumForName(B)>=0){let Z=rd(e.lump(B));Z&&(M=t.createBuffer(1,Z.samples.length,Z.sampleRate),M.getChannelData(0).set(Z.samples))}return a.set(w,M),M}function R(w,y){!f||d||r.startSound(w,y,M=>T(M)!==null,(M,B,Z,j)=>{let ee=T(M);if(!ee)return null;let $=t.createBufferSource();$.buffer=ee;let Q=t.createGain();Q.gain.value=B;let U=t.createStereoPanner();U.pan.value=Z,$.connect(Q).connect(U).connect(n);let be=!1,N=()=>{if(!be){be=!0;try{$.disconnect()}catch{}try{Q.disconnect()}catch{}try{U.disconnect()}catch{}}};return $.onended=()=>{N(),j()},$.start(),{setGain(J){be||(Q.gain.value=J)},setPan(J){be||(U.pan.value=J)},stop(){if(!be){$.onended=null;try{$.stop()}catch{}N()}}}})}return qc({startSound:R,stopSound:w=>r.stopSound(w),updateSounds:w=>r.updateSounds(w),start:w=>r.start(w),pauseSound:g,resumeSound:x,changeMusic:p,stopMusic:u}),{setListener(w,y,M){r.setListener(w,y,M)},updateSounds(w){r.updateSounds(w)},stopAllSfx(){r.stopAll()},pause:g,resume:x,unlock:v,changeMusic:p,stopMusic:u,setSfxVolume(w){n.gain.value=E1(w)*T1},setMusicVolume(w){c&&(c.gain.value=E1(w)*w1)},getActiveSfxCount(){return r.activeCount},getCurrentMusic(){return i||h}}}var at=new Int32Array([25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3541,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5748,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22433,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30426,30471,30515,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36555,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40300,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47860,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50065,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53911,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54308,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64601,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65534,65534,65534,65533,65533,65532,65532,65531,65531,65530,65530,65529,65528,65527,65527,65526,65525,65524,65523,65522,65521,65520,65519,65518,65516,65515,65514,65513,65511,65510,65508,65507,65505,65504,65502,65501,65499,65497,65496,65494,65492,65490,65488,65486,65484,65482,65480,65478,65476,65474,65472,65470,65467,65465,65463,65460,65458,65455,65453,65450,65448,65445,65442,65440,65437,65434,65431,65429,65426,65423,65420,65417,65414,65411,65408,65404,65401,65398,65395,65391,65388,65385,65381,65378,65374,65371,65367,65363,65360,65356,65352,65349,65345,65341,65337,65333,65329,65325,65321,65317,65313,65309,65305,65300,65296,65292,65287,65283,65279,65274,65270,65265,65260,65256,65251,65246,65242,65237,65232,65227,65222,65217,65212,65207,65202,65197,65192,65187,65182,65177,65171,65166,65161,65155,65150,65144,65139,65133,65128,65122,65117,65111,65105,65099,65094,65088,65082,65076,65070,65064,65058,65052,65046,65040,65033,65027,65021,65015,65008,65002,64995,64989,64982,64976,64969,64963,64956,64949,64943,64936,64929,64922,64915,64908,64902,64895,64887,64880,64873,64866,64859,64852,64844,64837,64830,64822,64815,64808,64800,64793,64785,64777,64770,64762,64754,64747,64739,64731,64723,64715,64707,64699,64691,64683,64675,64667,64659,64651,64642,64634,64626,64617,64609,64600,64592,64584,64575,64566,64558,64549,64540,64532,64523,64514,64505,64496,64487,64478,64469,64460,64451,64442,64433,64424,64414,64405,64396,64387,64377,64368,64358,64349,64339,64330,64320,64310,64301,64291,64281,64271,64261,64252,64242,64232,64222,64212,64202,64192,64181,64171,64161,64151,64140,64130,64120,64109,64099,64088,64078,64067,64057,64046,64035,64025,64014,64003,63992,63981,63971,63960,63949,63938,63927,63915,63904,63893,63882,63871,63859,63848,63837,63825,63814,63803,63791,63779,63768,63756,63745,63733,63721,63709,63698,63686,63674,63662,63650,63638,63626,63614,63602,63590,63578,63565,63553,63541,63528,63516,63504,63491,63479,63466,63454,63441,63429,63416,63403,63390,63378,63365,63352,63339,63326,63313,63300,63287,63274,63261,63248,63235,63221,63208,63195,63182,63168,63155,63141,63128,63114,63101,63087,63074,63060,63046,63032,63019,63005,62991,62977,62963,62949,62935,62921,62907,62893,62879,62865,62850,62836,62822,62808,62793,62779,62764,62750,62735,62721,62706,62692,62677,62662,62648,62633,62618,62603,62588,62573,62558,62543,62528,62513,62498,62483,62468,62453,62437,62422,62407,62391,62376,62360,62345,62329,62314,62298,62283,62267,62251,62236,62220,62204,62188,62172,62156,62141,62125,62108,62092,62076,62060,62044,62028,62012,61995,61979,61963,61946,61930,61913,61897,61880,61864,61847,61831,61814,61797,61780,61764,61747,61730,61713,61696,61679,61662,61645,61628,61611,61594,61577,61559,61542,61525,61507,61490,61473,61455,61438,61420,61403,61385,61367,61350,61332,61314,61297,61279,61261,61243,61225,61207,61189,61171,61153,61135,61117,61099,61081,61062,61044,61026,61007,60989,60971,60952,60934,60915,60897,60878,60859,60841,60822,60803,60785,60766,60747,60728,60709,60690,60671,60652,60633,60614,60595,60576,60556,60537,60518,60499,60479,60460,60441,60421,60402,60382,60363,60343,60323,60304,60284,60264,60244,60225,60205,60185,60165,60145,60125,60105,60085,60065,60045,60025,60004,59984,59964,59944,59923,59903,59883,59862,59842,59821,59801,59780,59759,59739,59718,59697,59677,59656,59635,59614,59593,59572,59551,59530,59509,59488,59467,59446,59425,59404,59382,59361,59340,59318,59297,59276,59254,59233,59211,59190,59168,59146,59125,59103,59081,59059,59038,59016,58994,58972,58950,58928,58906,58884,58862,58840,58818,58795,58773,58751,58729,58706,58684,58662,58639,58617,58594,58572,58549,58527,58504,58481,58459,58436,58413,58390,58367,58345,58322,58299,58276,58253,58230,58207,58183,58160,58137,58114,58091,58067,58044,58021,57997,57974,57950,57927,57903,57880,57856,57833,57809,57785,57762,57738,57714,57690,57666,57642,57618,57594,57570,57546,57522,57498,57474,57450,57426,57402,57377,57353,57329,57304,57280,57255,57231,57206,57182,57157,57133,57108,57083,57059,57034,57009,56984,56959,56935,56910,56885,56860,56835,56810,56785,56760,56734,56709,56684,56659,56633,56608,56583,56557,56532,56507,56481,56456,56430,56404,56379,56353,56328,56302,56276,56250,56225,56199,56173,56147,56121,56095,56069,56043,56017,55991,55965,55938,55912,55886,55860,55833,55807,55781,55754,55728,55701,55675,55648,55622,55595,55569,55542,55515,55489,55462,55435,55408,55381,55354,55327,55300,55274,55246,55219,55192,55165,55138,55111,55084,55056,55029,55002,54974,54947,54920,54892,54865,54837,54810,54782,54755,54727,54699,54672,54644,54616,54588,54560,54533,54505,54477,54449,54421,54393,54365,54337,54308,54280,54252,54224,54196,54167,54139,54111,54082,54054,54026,53997,53969,53940,53911,53883,53854,53826,53797,53768,53739,53711,53682,53653,53624,53595,53566,53537,53508,53479,53450,53421,53392,53363,53334,53304,53275,53246,53216,53187,53158,53128,53099,53069,53040,53010,52981,52951,52922,52892,52862,52832,52803,52773,52743,52713,52683,52653,52624,52594,52564,52534,52503,52473,52443,52413,52383,52353,52322,52292,52262,52231,52201,52171,52140,52110,52079,52049,52018,51988,51957,51926,51896,51865,51834,51803,51773,51742,51711,51680,51649,51618,51587,51556,51525,51494,51463,51432,51401,51369,51338,51307,51276,51244,51213,51182,51150,51119,51087,51056,51024,50993,50961,50929,50898,50866,50834,50803,50771,50739,50707,50675,50644,50612,50580,50548,50516,50484,50452,50420,50387,50355,50323,50291,50259,50226,50194,50162,50129,50097,50065,50032,5e4,49967,49935,49902,49869,49837,49804,49771,49739,49706,49673,49640,49608,49575,49542,49509,49476,49443,49410,49377,49344,49311,49278,49244,49211,49178,49145,49112,49078,49045,49012,48978,48945,48911,48878,48844,48811,48777,48744,48710,48676,48643,48609,48575,48542,48508,48474,48440,48406,48372,48338,48304,48271,48237,48202,48168,48134,48100,48066,48032,47998,47963,47929,47895,47860,47826,47792,47757,47723,47688,47654,47619,47585,47550,47516,47481,47446,47412,47377,47342,47308,47273,47238,47203,47168,47133,47098,47063,47028,46993,46958,46923,46888,46853,46818,46783,46747,46712,46677,46642,46606,46571,46536,46500,46465,46429,46394,46358,46323,46287,46252,46216,46180,46145,46109,46073,46037,46002,45966,45930,45894,45858,45822,45786,45750,45714,45678,45642,45606,45570,45534,45498,45462,45425,45389,45353,45316,45280,45244,45207,45171,45135,45098,45062,45025,44989,44952,44915,44879,44842,44806,44769,44732,44695,44659,44622,44585,44548,44511,44474,44437,44400,44363,44326,44289,44252,44215,44178,44141,44104,44067,44029,43992,43955,43918,43880,43843,43806,43768,43731,43693,43656,43618,43581,43543,43506,43468,43430,43393,43355,43317,43280,43242,43204,43166,43128,43091,43053,43015,42977,42939,42901,42863,42825,42787,42749,42711,42672,42634,42596,42558,42520,42481,42443,42405,42366,42328,42290,42251,42213,42174,42136,42097,42059,42020,41982,41943,41904,41866,41827,41788,41750,41711,41672,41633,41595,41556,41517,41478,41439,41400,41361,41322,41283,41244,41205,41166,41127,41088,41048,41009,40970,40931,40891,40852,40813,40773,40734,40695,40655,40616,40576,40537,40497,40458,40418,40379,40339,40300,40260,40220,40180,40141,40101,40061,40021,39982,39942,39902,39862,39822,39782,39742,39702,39662,39622,39582,39542,39502,39462,39422,39382,39341,39301,39261,39221,39180,39140,39100,39059,39019,38979,38938,38898,38857,38817,38776,38736,38695,38655,38614,38573,38533,38492,38451,38411,38370,38329,38288,38248,38207,38166,38125,38084,38043,38002,37961,37920,37879,37838,37797,37756,37715,37674,37633,37592,37551,37509,37468,37427,37386,37344,37303,37262,37220,37179,37137,37096,37055,37013,36972,36930,36889,36847,36805,36764,36722,36681,36639,36597,36556,36514,36472,36430,36388,36347,36305,36263,36221,36179,36137,36095,36053,36011,35969,35927,35885,35843,35801,35759,35717,35675,35633,35590,35548,35506,35464,35421,35379,35337,35294,35252,35210,35167,35125,35082,35040,34997,34955,34912,34870,34827,34785,34742,34699,34657,34614,34571,34529,34486,34443,34400,34358,34315,34272,34229,34186,34143,34100,34057,34015,33972,33929,33886,33843,33799,33756,33713,33670,33627,33584,33541,33498,33454,33411,33368,33325,33281,33238,33195,33151,33108,33065,33021,32978,32934,32891,32847,32804,32760,32717,32673,32630,32586,32542,32499,32455,32411,32368,32324,32280,32236,32193,32149,32105,32061,32017,31974,31930,31886,31842,31798,31754,31710,31666,31622,31578,31534,31490,31446,31402,31357,31313,31269,31225,31181,31136,31092,31048,31004,30959,30915,30871,30826,30782,30738,30693,30649,30604,30560,30515,30471,30426,30382,30337,30293,30248,30204,30159,30114,30070,30025,29980,29936,29891,29846,29801,29757,29712,29667,29622,29577,29533,29488,29443,29398,29353,29308,29263,29218,29173,29128,29083,29038,28993,28948,28903,28858,28812,28767,28722,28677,28632,28586,28541,28496,28451,28405,28360,28315,28269,28224,28179,28133,28088,28042,27997,27952,27906,27861,27815,27770,27724,27678,27633,27587,27542,27496,27450,27405,27359,27313,27268,27222,27176,27131,27085,27039,26993,26947,26902,26856,26810,26764,26718,26672,26626,26580,26534,26488,26442,26396,26350,26304,26258,26212,26166,26120,26074,26028,25982,25936,25889,25843,25797,25751,25705,25658,25612,25566,25520,25473,25427,25381,25334,25288,25241,25195,25149,25102,25056,25009,24963,24916,24870,24823,24777,24730,24684,24637,24591,24544,24497,24451,24404,24357,24311,24264,24217,24171,24124,24077,24030,23984,23937,23890,23843,23796,23750,23703,23656,23609,23562,23515,23468,23421,23374,23327,23280,23233,23186,23139,23092,23045,22998,22951,22904,22857,22810,22763,22716,22668,22621,22574,22527,22480,22433,22385,22338,22291,22243,22196,22149,22102,22054,22007,21960,21912,21865,21817,21770,21723,21675,21628,21580,21533,21485,21438,21390,21343,21295,21248,21200,21153,21105,21057,21010,20962,20915,20867,20819,20772,20724,20676,20629,20581,20533,20485,20438,20390,20342,20294,20246,20199,20151,20103,20055,20007,19959,19912,19864,19816,19768,19720,19672,19624,19576,19528,19480,19432,19384,19336,19288,19240,19192,19144,19096,19048,19e3,18951,18903,18855,18807,18759,18711,18663,18614,18566,18518,18470,18421,18373,18325,18277,18228,18180,18132,18084,18035,17987,17939,17890,17842,17793,17745,17697,17648,17600,17551,17503,17455,17406,17358,17309,17261,17212,17164,17115,17067,17018,16970,16921,16872,16824,16775,16727,16678,16629,16581,16532,16484,16435,16386,16338,16289,16240,16191,16143,16094,16045,15997,15948,15899,15850,15802,15753,15704,15655,15606,15557,15509,15460,15411,15362,15313,15264,15215,15167,15118,15069,15020,14971,14922,14873,14824,14775,14726,14677,14628,14579,14530,14481,14432,14383,14334,14285,14236,14187,14138,14089,14040,13990,13941,13892,13843,13794,13745,13696,13646,13597,13548,13499,13450,13401,13351,13302,13253,13204,13154,13105,13056,13007,12957,12908,12859,12810,12760,12711,12662,12612,12563,12514,12464,12415,12366,12316,12267,12218,12168,12119,12069,12020,11970,11921,11872,11822,11773,11723,11674,11624,11575,11525,11476,11426,11377,11327,11278,11228,11179,11129,11080,11030,10981,10931,10882,10832,10782,10733,10683,10634,10584,10534,10485,10435,10386,10336,10286,10237,10187,10137,10088,10038,9988,9939,9889,9839,9790,9740,9690,9640,9591,9541,9491,9442,9392,9342,9292,9243,9193,9143,9093,9043,8994,8944,8894,8844,8794,8745,8695,8645,8595,8545,8496,8446,8396,8346,8296,8246,8196,8147,8097,8047,7997,7947,7897,7847,7797,7747,7697,7648,7598,7548,7498,7448,7398,7348,7298,7248,7198,7148,7098,7048,6998,6948,6898,6848,6798,6748,6698,6648,6598,6548,6498,6448,6398,6348,6298,6248,6198,6148,6098,6048,5998,5948,5898,5848,5798,5748,5697,5647,5597,5547,5497,5447,5397,5347,5297,5247,5197,5146,5096,5046,4996,4946,4896,4846,4796,4745,4695,4645,4595,4545,4495,4445,4394,4344,4294,4244,4194,4144,4093,4043,3993,3943,3893,3843,3792,3742,3692,3642,3592,3541,3491,3441,3391,3341,3291,3240,3190,3140,3090,3039,2989,2939,2889,2839,2788,2738,2688,2638,2587,2537,2487,2437,2387,2336,2286,2236,2186,2135,2085,2035,1985,1934,1884,1834,1784,1733,1683,1633,1583,1532,1482,1432,1382,1331,1281,1231,1181,1130,1080,1030,980,929,879,829,779,728,678,628,578,527,477,427,376,326,276,226,175,125,75,25,-25,-75,-125,-175,-226,-276,-326,-376,-427,-477,-527,-578,-628,-678,-728,-779,-829,-879,-929,-980,-1030,-1080,-1130,-1181,-1231,-1281,-1331,-1382,-1432,-1482,-1532,-1583,-1633,-1683,-1733,-1784,-1834,-1884,-1934,-1985,-2035,-2085,-2135,-2186,-2236,-2286,-2336,-2387,-2437,-2487,-2537,-2588,-2638,-2688,-2738,-2788,-2839,-2889,-2939,-2989,-3039,-3090,-3140,-3190,-3240,-3291,-3341,-3391,-3441,-3491,-3541,-3592,-3642,-3692,-3742,-3792,-3843,-3893,-3943,-3993,-4043,-4093,-4144,-4194,-4244,-4294,-4344,-4394,-4445,-4495,-4545,-4595,-4645,-4695,-4745,-4796,-4846,-4896,-4946,-4996,-5046,-5096,-5146,-5197,-5247,-5297,-5347,-5397,-5447,-5497,-5547,-5597,-5647,-5697,-5748,-5798,-5848,-5898,-5948,-5998,-6048,-6098,-6148,-6198,-6248,-6298,-6348,-6398,-6448,-6498,-6548,-6598,-6648,-6698,-6748,-6798,-6848,-6898,-6948,-6998,-7048,-7098,-7148,-7198,-7248,-7298,-7348,-7398,-7448,-7498,-7548,-7598,-7648,-7697,-7747,-7797,-7847,-7897,-7947,-7997,-8047,-8097,-8147,-8196,-8246,-8296,-8346,-8396,-8446,-8496,-8545,-8595,-8645,-8695,-8745,-8794,-8844,-8894,-8944,-8994,-9043,-9093,-9143,-9193,-9243,-9292,-9342,-9392,-9442,-9491,-9541,-9591,-9640,-9690,-9740,-9790,-9839,-9889,-9939,-9988,-10038,-10088,-10137,-10187,-10237,-10286,-10336,-10386,-10435,-10485,-10534,-10584,-10634,-10683,-10733,-10782,-10832,-10882,-10931,-10981,-11030,-11080,-11129,-11179,-11228,-11278,-11327,-11377,-11426,-11476,-11525,-11575,-11624,-11674,-11723,-11773,-11822,-11872,-11921,-11970,-12020,-12069,-12119,-12168,-12218,-12267,-12316,-12366,-12415,-12464,-12514,-12563,-12612,-12662,-12711,-12760,-12810,-12859,-12908,-12957,-13007,-13056,-13105,-13154,-13204,-13253,-13302,-13351,-13401,-13450,-13499,-13548,-13597,-13647,-13696,-13745,-13794,-13843,-13892,-13941,-13990,-14040,-14089,-14138,-14187,-14236,-14285,-14334,-14383,-14432,-14481,-14530,-14579,-14628,-14677,-14726,-14775,-14824,-14873,-14922,-14971,-15020,-15069,-15118,-15167,-15215,-15264,-15313,-15362,-15411,-15460,-15509,-15557,-15606,-15655,-15704,-15753,-15802,-15850,-15899,-15948,-15997,-16045,-16094,-16143,-16191,-16240,-16289,-16338,-16386,-16435,-16484,-16532,-16581,-16629,-16678,-16727,-16775,-16824,-16872,-16921,-16970,-17018,-17067,-17115,-17164,-17212,-17261,-17309,-17358,-17406,-17455,-17503,-17551,-17600,-17648,-17697,-17745,-17793,-17842,-17890,-17939,-17987,-18035,-18084,-18132,-18180,-18228,-18277,-18325,-18373,-18421,-18470,-18518,-18566,-18614,-18663,-18711,-18759,-18807,-18855,-18903,-18951,-19e3,-19048,-19096,-19144,-19192,-19240,-19288,-19336,-19384,-19432,-19480,-19528,-19576,-19624,-19672,-19720,-19768,-19816,-19864,-19912,-19959,-20007,-20055,-20103,-20151,-20199,-20246,-20294,-20342,-20390,-20438,-20485,-20533,-20581,-20629,-20676,-20724,-20772,-20819,-20867,-20915,-20962,-21010,-21057,-21105,-21153,-21200,-21248,-21295,-21343,-21390,-21438,-21485,-21533,-21580,-21628,-21675,-21723,-21770,-21817,-21865,-21912,-21960,-22007,-22054,-22102,-22149,-22196,-22243,-22291,-22338,-22385,-22433,-22480,-22527,-22574,-22621,-22668,-22716,-22763,-22810,-22857,-22904,-22951,-22998,-23045,-23092,-23139,-23186,-23233,-23280,-23327,-23374,-23421,-23468,-23515,-23562,-23609,-23656,-23703,-23750,-23796,-23843,-23890,-23937,-23984,-24030,-24077,-24124,-24171,-24217,-24264,-24311,-24357,-24404,-24451,-24497,-24544,-24591,-24637,-24684,-24730,-24777,-24823,-24870,-24916,-24963,-25009,-25056,-25102,-25149,-25195,-25241,-25288,-25334,-25381,-25427,-25473,-25520,-25566,-25612,-25658,-25705,-25751,-25797,-25843,-25889,-25936,-25982,-26028,-26074,-26120,-26166,-26212,-26258,-26304,-26350,-26396,-26442,-26488,-26534,-26580,-26626,-26672,-26718,-26764,-26810,-26856,-26902,-26947,-26993,-27039,-27085,-27131,-27176,-27222,-27268,-27313,-27359,-27405,-27450,-27496,-27542,-27587,-27633,-27678,-27724,-27770,-27815,-27861,-27906,-27952,-27997,-28042,-28088,-28133,-28179,-28224,-28269,-28315,-28360,-28405,-28451,-28496,-28541,-28586,-28632,-28677,-28722,-28767,-28812,-28858,-28903,-28948,-28993,-29038,-29083,-29128,-29173,-29218,-29263,-29308,-29353,-29398,-29443,-29488,-29533,-29577,-29622,-29667,-29712,-29757,-29801,-29846,-29891,-29936,-29980,-30025,-30070,-30114,-30159,-30204,-30248,-30293,-30337,-30382,-30426,-30471,-30515,-30560,-30604,-30649,-30693,-30738,-30782,-30826,-30871,-30915,-30959,-31004,-31048,-31092,-31136,-31181,-31225,-31269,-31313,-31357,-31402,-31446,-31490,-31534,-31578,-31622,-31666,-31710,-31754,-31798,-31842,-31886,-31930,-31974,-32017,-32061,-32105,-32149,-32193,-32236,-32280,-32324,-32368,-32411,-32455,-32499,-32542,-32586,-32630,-32673,-32717,-32760,-32804,-32847,-32891,-32934,-32978,-33021,-33065,-33108,-33151,-33195,-33238,-33281,-33325,-33368,-33411,-33454,-33498,-33541,-33584,-33627,-33670,-33713,-33756,-33799,-33843,-33886,-33929,-33972,-34015,-34057,-34100,-34143,-34186,-34229,-34272,-34315,-34358,-34400,-34443,-34486,-34529,-34571,-34614,-34657,-34699,-34742,-34785,-34827,-34870,-34912,-34955,-34997,-35040,-35082,-35125,-35167,-35210,-35252,-35294,-35337,-35379,-35421,-35464,-35506,-35548,-35590,-35633,-35675,-35717,-35759,-35801,-35843,-35885,-35927,-35969,-36011,-36053,-36095,-36137,-36179,-36221,-36263,-36305,-36347,-36388,-36430,-36472,-36514,-36555,-36597,-36639,-36681,-36722,-36764,-36805,-36847,-36889,-36930,-36972,-37013,-37055,-37096,-37137,-37179,-37220,-37262,-37303,-37344,-37386,-37427,-37468,-37509,-37551,-37592,-37633,-37674,-37715,-37756,-37797,-37838,-37879,-37920,-37961,-38002,-38043,-38084,-38125,-38166,-38207,-38248,-38288,-38329,-38370,-38411,-38451,-38492,-38533,-38573,-38614,-38655,-38695,-38736,-38776,-38817,-38857,-38898,-38938,-38979,-39019,-39059,-39100,-39140,-39180,-39221,-39261,-39301,-39341,-39382,-39422,-39462,-39502,-39542,-39582,-39622,-39662,-39702,-39742,-39782,-39822,-39862,-39902,-39942,-39982,-40021,-40061,-40101,-40141,-40180,-40220,-40260,-40299,-40339,-40379,-40418,-40458,-40497,-40537,-40576,-40616,-40655,-40695,-40734,-40773,-40813,-40852,-40891,-40931,-40970,-41009,-41048,-41087,-41127,-41166,-41205,-41244,-41283,-41322,-41361,-41400,-41439,-41478,-41517,-41556,-41595,-41633,-41672,-41711,-41750,-41788,-41827,-41866,-41904,-41943,-41982,-42020,-42059,-42097,-42136,-42174,-42213,-42251,-42290,-42328,-42366,-42405,-42443,-42481,-42520,-42558,-42596,-42634,-42672,-42711,-42749,-42787,-42825,-42863,-42901,-42939,-42977,-43015,-43053,-43091,-43128,-43166,-43204,-43242,-43280,-43317,-43355,-43393,-43430,-43468,-43506,-43543,-43581,-43618,-43656,-43693,-43731,-43768,-43806,-43843,-43880,-43918,-43955,-43992,-44029,-44067,-44104,-44141,-44178,-44215,-44252,-44289,-44326,-44363,-44400,-44437,-44474,-44511,-44548,-44585,-44622,-44659,-44695,-44732,-44769,-44806,-44842,-44879,-44915,-44952,-44989,-45025,-45062,-45098,-45135,-45171,-45207,-45244,-45280,-45316,-45353,-45389,-45425,-45462,-45498,-45534,-45570,-45606,-45642,-45678,-45714,-45750,-45786,-45822,-45858,-45894,-45930,-45966,-46002,-46037,-46073,-46109,-46145,-46180,-46216,-46252,-46287,-46323,-46358,-46394,-46429,-46465,-46500,-46536,-46571,-46606,-46642,-46677,-46712,-46747,-46783,-46818,-46853,-46888,-46923,-46958,-46993,-47028,-47063,-47098,-47133,-47168,-47203,-47238,-47273,-47308,-47342,-47377,-47412,-47446,-47481,-47516,-47550,-47585,-47619,-47654,-47688,-47723,-47757,-47792,-47826,-47860,-47895,-47929,-47963,-47998,-48032,-48066,-48100,-48134,-48168,-48202,-48236,-48271,-48304,-48338,-48372,-48406,-48440,-48474,-48508,-48542,-48575,-48609,-48643,-48676,-48710,-48744,-48777,-48811,-48844,-48878,-48911,-48945,-48978,-49012,-49045,-49078,-49112,-49145,-49178,-49211,-49244,-49278,-49311,-49344,-49377,-49410,-49443,-49476,-49509,-49542,-49575,-49608,-49640,-49673,-49706,-49739,-49771,-49804,-49837,-49869,-49902,-49935,-49967,-5e4,-50032,-50065,-50097,-50129,-50162,-50194,-50226,-50259,-50291,-50323,-50355,-50387,-50420,-50452,-50484,-50516,-50548,-50580,-50612,-50644,-50675,-50707,-50739,-50771,-50803,-50834,-50866,-50898,-50929,-50961,-50993,-51024,-51056,-51087,-51119,-51150,-51182,-51213,-51244,-51276,-51307,-51338,-51369,-51401,-51432,-51463,-51494,-51525,-51556,-51587,-51618,-51649,-51680,-51711,-51742,-51773,-51803,-51834,-51865,-51896,-51926,-51957,-51988,-52018,-52049,-52079,-52110,-52140,-52171,-52201,-52231,-52262,-52292,-52322,-52353,-52383,-52413,-52443,-52473,-52503,-52534,-52564,-52594,-52624,-52653,-52683,-52713,-52743,-52773,-52803,-52832,-52862,-52892,-52922,-52951,-52981,-53010,-53040,-53069,-53099,-53128,-53158,-53187,-53216,-53246,-53275,-53304,-53334,-53363,-53392,-53421,-53450,-53479,-53508,-53537,-53566,-53595,-53624,-53653,-53682,-53711,-53739,-53768,-53797,-53826,-53854,-53883,-53911,-53940,-53969,-53997,-54026,-54054,-54082,-54111,-54139,-54167,-54196,-54224,-54252,-54280,-54308,-54337,-54365,-54393,-54421,-54449,-54477,-54505,-54533,-54560,-54588,-54616,-54644,-54672,-54699,-54727,-54755,-54782,-54810,-54837,-54865,-54892,-54920,-54947,-54974,-55002,-55029,-55056,-55084,-55111,-55138,-55165,-55192,-55219,-55246,-55274,-55300,-55327,-55354,-55381,-55408,-55435,-55462,-55489,-55515,-55542,-55569,-55595,-55622,-55648,-55675,-55701,-55728,-55754,-55781,-55807,-55833,-55860,-55886,-55912,-55938,-55965,-55991,-56017,-56043,-56069,-56095,-56121,-56147,-56173,-56199,-56225,-56250,-56276,-56302,-56328,-56353,-56379,-56404,-56430,-56456,-56481,-56507,-56532,-56557,-56583,-56608,-56633,-56659,-56684,-56709,-56734,-56760,-56785,-56810,-56835,-56860,-56885,-56910,-56935,-56959,-56984,-57009,-57034,-57059,-57083,-57108,-57133,-57157,-57182,-57206,-57231,-57255,-57280,-57304,-57329,-57353,-57377,-57402,-57426,-57450,-57474,-57498,-57522,-57546,-57570,-57594,-57618,-57642,-57666,-57690,-57714,-57738,-57762,-57785,-57809,-57833,-57856,-57880,-57903,-57927,-57950,-57974,-57997,-58021,-58044,-58067,-58091,-58114,-58137,-58160,-58183,-58207,-58230,-58253,-58276,-58299,-58322,-58345,-58367,-58390,-58413,-58436,-58459,-58481,-58504,-58527,-58549,-58572,-58594,-58617,-58639,-58662,-58684,-58706,-58729,-58751,-58773,-58795,-58818,-58840,-58862,-58884,-58906,-58928,-58950,-58972,-58994,-59016,-59038,-59059,-59081,-59103,-59125,-59146,-59168,-59190,-59211,-59233,-59254,-59276,-59297,-59318,-59340,-59361,-59382,-59404,-59425,-59446,-59467,-59488,-59509,-59530,-59551,-59572,-59593,-59614,-59635,-59656,-59677,-59697,-59718,-59739,-59759,-59780,-59801,-59821,-59842,-59862,-59883,-59903,-59923,-59944,-59964,-59984,-60004,-60025,-60045,-60065,-60085,-60105,-60125,-60145,-60165,-60185,-60205,-60225,-60244,-60264,-60284,-60304,-60323,-60343,-60363,-60382,-60402,-60421,-60441,-60460,-60479,-60499,-60518,-60537,-60556,-60576,-60595,-60614,-60633,-60652,-60671,-60690,-60709,-60728,-60747,-60766,-60785,-60803,-60822,-60841,-60859,-60878,-60897,-60915,-60934,-60952,-60971,-60989,-61007,-61026,-61044,-61062,-61081,-61099,-61117,-61135,-61153,-61171,-61189,-61207,-61225,-61243,-61261,-61279,-61297,-61314,-61332,-61350,-61367,-61385,-61403,-61420,-61438,-61455,-61473,-61490,-61507,-61525,-61542,-61559,-61577,-61594,-61611,-61628,-61645,-61662,-61679,-61696,-61713,-61730,-61747,-61764,-61780,-61797,-61814,-61831,-61847,-61864,-61880,-61897,-61913,-61930,-61946,-61963,-61979,-61995,-62012,-62028,-62044,-62060,-62076,-62092,-62108,-62125,-62141,-62156,-62172,-62188,-62204,-62220,-62236,-62251,-62267,-62283,-62298,-62314,-62329,-62345,-62360,-62376,-62391,-62407,-62422,-62437,-62453,-62468,-62483,-62498,-62513,-62528,-62543,-62558,-62573,-62588,-62603,-62618,-62633,-62648,-62662,-62677,-62692,-62706,-62721,-62735,-62750,-62764,-62779,-62793,-62808,-62822,-62836,-62850,-62865,-62879,-62893,-62907,-62921,-62935,-62949,-62963,-62977,-62991,-63005,-63019,-63032,-63046,-63060,-63074,-63087,-63101,-63114,-63128,-63141,-63155,-63168,-63182,-63195,-63208,-63221,-63235,-63248,-63261,-63274,-63287,-63300,-63313,-63326,-63339,-63352,-63365,-63378,-63390,-63403,-63416,-63429,-63441,-63454,-63466,-63479,-63491,-63504,-63516,-63528,-63541,-63553,-63565,-63578,-63590,-63602,-63614,-63626,-63638,-63650,-63662,-63674,-63686,-63698,-63709,-63721,-63733,-63745,-63756,-63768,-63779,-63791,-63803,-63814,-63825,-63837,-63848,-63859,-63871,-63882,-63893,-63904,-63915,-63927,-63938,-63949,-63960,-63971,-63981,-63992,-64003,-64014,-64025,-64035,-64046,-64057,-64067,-64078,-64088,-64099,-64109,-64120,-64130,-64140,-64151,-64161,-64171,-64181,-64192,-64202,-64212,-64222,-64232,-64242,-64252,-64261,-64271,-64281,-64291,-64301,-64310,-64320,-64330,-64339,-64349,-64358,-64368,-64377,-64387,-64396,-64405,-64414,-64424,-64433,-64442,-64451,-64460,-64469,-64478,-64487,-64496,-64505,-64514,-64523,-64532,-64540,-64549,-64558,-64566,-64575,-64584,-64592,-64601,-64609,-64617,-64626,-64634,-64642,-64651,-64659,-64667,-64675,-64683,-64691,-64699,-64707,-64715,-64723,-64731,-64739,-64747,-64754,-64762,-64770,-64777,-64785,-64793,-64800,-64808,-64815,-64822,-64830,-64837,-64844,-64852,-64859,-64866,-64873,-64880,-64887,-64895,-64902,-64908,-64915,-64922,-64929,-64936,-64943,-64949,-64956,-64963,-64969,-64976,-64982,-64989,-64995,-65002,-65008,-65015,-65021,-65027,-65033,-65040,-65046,-65052,-65058,-65064,-65070,-65076,-65082,-65088,-65094,-65099,-65105,-65111,-65117,-65122,-65128,-65133,-65139,-65144,-65150,-65155,-65161,-65166,-65171,-65177,-65182,-65187,-65192,-65197,-65202,-65207,-65212,-65217,-65222,-65227,-65232,-65237,-65242,-65246,-65251,-65256,-65260,-65265,-65270,-65274,-65279,-65283,-65287,-65292,-65296,-65300,-65305,-65309,-65313,-65317,-65321,-65325,-65329,-65333,-65337,-65341,-65345,-65349,-65352,-65356,-65360,-65363,-65367,-65371,-65374,-65378,-65381,-65385,-65388,-65391,-65395,-65398,-65401,-65404,-65408,-65411,-65414,-65417,-65420,-65423,-65426,-65429,-65431,-65434,-65437,-65440,-65442,-65445,-65448,-65450,-65453,-65455,-65458,-65460,-65463,-65465,-65467,-65470,-65472,-65474,-65476,-65478,-65480,-65482,-65484,-65486,-65488,-65490,-65492,-65494,-65496,-65497,-65499,-65501,-65502,-65504,-65505,-65507,-65508,-65510,-65511,-65513,-65514,-65515,-65516,-65518,-65519,-65520,-65521,-65522,-65523,-65524,-65525,-65526,-65527,-65527,-65528,-65529,-65530,-65530,-65531,-65531,-65532,-65532,-65533,-65533,-65534,-65534,-65534,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65534,-65534,-65534,-65533,-65533,-65532,-65532,-65531,-65531,-65530,-65530,-65529,-65528,-65527,-65527,-65526,-65525,-65524,-65523,-65522,-65521,-65520,-65519,-65518,-65516,-65515,-65514,-65513,-65511,-65510,-65508,-65507,-65505,-65504,-65502,-65501,-65499,-65497,-65496,-65494,-65492,-65490,-65488,-65486,-65484,-65482,-65480,-65478,-65476,-65474,-65472,-65470,-65467,-65465,-65463,-65460,-65458,-65455,-65453,-65450,-65448,-65445,-65442,-65440,-65437,-65434,-65431,-65429,-65426,-65423,-65420,-65417,-65414,-65411,-65408,-65404,-65401,-65398,-65395,-65391,-65388,-65385,-65381,-65378,-65374,-65371,-65367,-65363,-65360,-65356,-65352,-65349,-65345,-65341,-65337,-65333,-65329,-65325,-65321,-65317,-65313,-65309,-65305,-65300,-65296,-65292,-65287,-65283,-65279,-65274,-65270,-65265,-65260,-65256,-65251,-65246,-65242,-65237,-65232,-65227,-65222,-65217,-65212,-65207,-65202,-65197,-65192,-65187,-65182,-65177,-65171,-65166,-65161,-65155,-65150,-65144,-65139,-65133,-65128,-65122,-65117,-65111,-65105,-65099,-65094,-65088,-65082,-65076,-65070,-65064,-65058,-65052,-65046,-65040,-65033,-65027,-65021,-65015,-65008,-65002,-64995,-64989,-64982,-64976,-64969,-64963,-64956,-64949,-64943,-64936,-64929,-64922,-64915,-64908,-64902,-64895,-64887,-64880,-64873,-64866,-64859,-64852,-64844,-64837,-64830,-64822,-64815,-64808,-64800,-64793,-64785,-64777,-64770,-64762,-64754,-64747,-64739,-64731,-64723,-64715,-64707,-64699,-64691,-64683,-64675,-64667,-64659,-64651,-64642,-64634,-64626,-64617,-64609,-64601,-64592,-64584,-64575,-64566,-64558,-64549,-64540,-64532,-64523,-64514,-64505,-64496,-64487,-64478,-64469,-64460,-64451,-64442,-64433,-64424,-64414,-64405,-64396,-64387,-64377,-64368,-64358,-64349,-64339,-64330,-64320,-64310,-64301,-64291,-64281,-64271,-64261,-64252,-64242,-64232,-64222,-64212,-64202,-64192,-64181,-64171,-64161,-64151,-64140,-64130,-64120,-64109,-64099,-64088,-64078,-64067,-64057,-64046,-64035,-64025,-64014,-64003,-63992,-63981,-63971,-63960,-63949,-63938,-63927,-63915,-63904,-63893,-63882,-63871,-63859,-63848,-63837,-63825,-63814,-63803,-63791,-63779,-63768,-63756,-63745,-63733,-63721,-63709,-63698,-63686,-63674,-63662,-63650,-63638,-63626,-63614,-63602,-63590,-63578,-63565,-63553,-63541,-63528,-63516,-63504,-63491,-63479,-63466,-63454,-63441,-63429,-63416,-63403,-63390,-63378,-63365,-63352,-63339,-63326,-63313,-63300,-63287,-63274,-63261,-63248,-63235,-63221,-63208,-63195,-63182,-63168,-63155,-63141,-63128,-63114,-63101,-63087,-63074,-63060,-63046,-63032,-63019,-63005,-62991,-62977,-62963,-62949,-62935,-62921,-62907,-62893,-62879,-62865,-62850,-62836,-62822,-62808,-62793,-62779,-62764,-62750,-62735,-62721,-62706,-62692,-62677,-62662,-62648,-62633,-62618,-62603,-62588,-62573,-62558,-62543,-62528,-62513,-62498,-62483,-62468,-62453,-62437,-62422,-62407,-62391,-62376,-62360,-62345,-62329,-62314,-62298,-62283,-62267,-62251,-62236,-62220,-62204,-62188,-62172,-62156,-62141,-62125,-62108,-62092,-62076,-62060,-62044,-62028,-62012,-61995,-61979,-61963,-61946,-61930,-61913,-61897,-61880,-61864,-61847,-61831,-61814,-61797,-61780,-61764,-61747,-61730,-61713,-61696,-61679,-61662,-61645,-61628,-61611,-61594,-61577,-61559,-61542,-61525,-61507,-61490,-61473,-61455,-61438,-61420,-61403,-61385,-61367,-61350,-61332,-61314,-61297,-61279,-61261,-61243,-61225,-61207,-61189,-61171,-61153,-61135,-61117,-61099,-61081,-61062,-61044,-61026,-61007,-60989,-60971,-60952,-60934,-60915,-60897,-60878,-60859,-60841,-60822,-60803,-60785,-60766,-60747,-60728,-60709,-60690,-60671,-60652,-60633,-60614,-60595,-60576,-60556,-60537,-60518,-60499,-60479,-60460,-60441,-60421,-60402,-60382,-60363,-60343,-60323,-60304,-60284,-60264,-60244,-60225,-60205,-60185,-60165,-60145,-60125,-60105,-60085,-60065,-60045,-60025,-60004,-59984,-59964,-59944,-59923,-59903,-59883,-59862,-59842,-59821,-59801,-59780,-59759,-59739,-59718,-59697,-59677,-59656,-59635,-59614,-59593,-59572,-59551,-59530,-59509,-59488,-59467,-59446,-59425,-59404,-59382,-59361,-59340,-59318,-59297,-59276,-59254,-59233,-59211,-59189,-59168,-59146,-59125,-59103,-59081,-59059,-59038,-59016,-58994,-58972,-58950,-58928,-58906,-58884,-58862,-58840,-58818,-58795,-58773,-58751,-58729,-58706,-58684,-58662,-58639,-58617,-58594,-58572,-58549,-58527,-58504,-58481,-58459,-58436,-58413,-58390,-58367,-58345,-58322,-58299,-58276,-58253,-58230,-58207,-58183,-58160,-58137,-58114,-58091,-58067,-58044,-58021,-57997,-57974,-57950,-57927,-57903,-57880,-57856,-57833,-57809,-57785,-57762,-57738,-57714,-57690,-57666,-57642,-57618,-57594,-57570,-57546,-57522,-57498,-57474,-57450,-57426,-57402,-57377,-57353,-57329,-57304,-57280,-57255,-57231,-57206,-57182,-57157,-57133,-57108,-57083,-57059,-57034,-57009,-56984,-56959,-56935,-56910,-56885,-56860,-56835,-56810,-56785,-56760,-56734,-56709,-56684,-56659,-56633,-56608,-56583,-56557,-56532,-56507,-56481,-56456,-56430,-56404,-56379,-56353,-56328,-56302,-56276,-56250,-56225,-56199,-56173,-56147,-56121,-56095,-56069,-56043,-56017,-55991,-55965,-55938,-55912,-55886,-55860,-55833,-55807,-55781,-55754,-55728,-55701,-55675,-55648,-55622,-55595,-55569,-55542,-55515,-55489,-55462,-55435,-55408,-55381,-55354,-55327,-55300,-55274,-55246,-55219,-55192,-55165,-55138,-55111,-55084,-55056,-55029,-55002,-54974,-54947,-54920,-54892,-54865,-54837,-54810,-54782,-54755,-54727,-54699,-54672,-54644,-54616,-54588,-54560,-54533,-54505,-54477,-54449,-54421,-54393,-54365,-54337,-54308,-54280,-54252,-54224,-54196,-54167,-54139,-54111,-54082,-54054,-54026,-53997,-53969,-53940,-53911,-53883,-53854,-53826,-53797,-53768,-53739,-53711,-53682,-53653,-53624,-53595,-53566,-53537,-53508,-53479,-53450,-53421,-53392,-53363,-53334,-53304,-53275,-53246,-53216,-53187,-53158,-53128,-53099,-53069,-53040,-53010,-52981,-52951,-52922,-52892,-52862,-52832,-52803,-52773,-52743,-52713,-52683,-52653,-52624,-52594,-52564,-52534,-52503,-52473,-52443,-52413,-52383,-52353,-52322,-52292,-52262,-52231,-52201,-52171,-52140,-52110,-52079,-52049,-52018,-51988,-51957,-51926,-51896,-51865,-51834,-51803,-51773,-51742,-51711,-51680,-51649,-51618,-51587,-51556,-51525,-51494,-51463,-51432,-51401,-51369,-51338,-51307,-51276,-51244,-51213,-51182,-51150,-51119,-51087,-51056,-51024,-50993,-50961,-50929,-50898,-50866,-50834,-50803,-50771,-50739,-50707,-50675,-50644,-50612,-50580,-50548,-50516,-50484,-50452,-50420,-50387,-50355,-50323,-50291,-50259,-50226,-50194,-50162,-50129,-50097,-50065,-50032,-5e4,-49967,-49935,-49902,-49869,-49837,-49804,-49771,-49739,-49706,-49673,-49640,-49608,-49575,-49542,-49509,-49476,-49443,-49410,-49377,-49344,-49311,-49278,-49244,-49211,-49178,-49145,-49112,-49078,-49045,-49012,-48978,-48945,-48911,-48878,-48844,-48811,-48777,-48744,-48710,-48676,-48643,-48609,-48575,-48542,-48508,-48474,-48440,-48406,-48372,-48338,-48305,-48271,-48237,-48202,-48168,-48134,-48100,-48066,-48032,-47998,-47963,-47929,-47895,-47860,-47826,-47792,-47757,-47723,-47688,-47654,-47619,-47585,-47550,-47516,-47481,-47446,-47412,-47377,-47342,-47307,-47273,-47238,-47203,-47168,-47133,-47098,-47063,-47028,-46993,-46958,-46923,-46888,-46853,-46818,-46783,-46747,-46712,-46677,-46642,-46606,-46571,-46536,-46500,-46465,-46429,-46394,-46358,-46323,-46287,-46251,-46216,-46180,-46145,-46109,-46073,-46037,-46002,-45966,-45930,-45894,-45858,-45822,-45786,-45750,-45714,-45678,-45642,-45606,-45570,-45534,-45498,-45462,-45425,-45389,-45353,-45316,-45280,-45244,-45207,-45171,-45135,-45098,-45062,-45025,-44989,-44952,-44915,-44879,-44842,-44806,-44769,-44732,-44695,-44659,-44622,-44585,-44548,-44511,-44474,-44437,-44400,-44363,-44326,-44289,-44252,-44215,-44178,-44141,-44104,-44067,-44029,-43992,-43955,-43918,-43880,-43843,-43806,-43768,-43731,-43693,-43656,-43618,-43581,-43543,-43506,-43468,-43430,-43393,-43355,-43317,-43280,-43242,-43204,-43166,-43128,-43091,-43053,-43015,-42977,-42939,-42901,-42863,-42825,-42787,-42749,-42711,-42672,-42634,-42596,-42558,-42520,-42481,-42443,-42405,-42366,-42328,-42290,-42251,-42213,-42174,-42136,-42097,-42059,-42020,-41982,-41943,-41904,-41866,-41827,-41788,-41750,-41711,-41672,-41633,-41595,-41556,-41517,-41478,-41439,-41400,-41361,-41322,-41283,-41244,-41205,-41166,-41127,-41087,-41048,-41009,-40970,-40931,-40891,-40852,-40813,-40773,-40734,-40695,-40655,-40616,-40576,-40537,-40497,-40458,-40418,-40379,-40339,-40299,-40260,-40220,-40180,-40141,-40101,-40061,-40021,-39982,-39942,-39902,-39862,-39822,-39782,-39742,-39702,-39662,-39622,-39582,-39542,-39502,-39462,-39422,-39382,-39341,-39301,-39261,-39221,-39180,-39140,-39100,-39059,-39019,-38979,-38938,-38898,-38857,-38817,-38776,-38736,-38695,-38655,-38614,-38573,-38533,-38492,-38451,-38411,-38370,-38329,-38288,-38248,-38207,-38166,-38125,-38084,-38043,-38002,-37961,-37920,-37879,-37838,-37797,-37756,-37715,-37674,-37633,-37592,-37550,-37509,-37468,-37427,-37386,-37344,-37303,-37262,-37220,-37179,-37137,-37096,-37055,-37013,-36972,-36930,-36889,-36847,-36805,-36764,-36722,-36681,-36639,-36597,-36556,-36514,-36472,-36430,-36388,-36347,-36305,-36263,-36221,-36179,-36137,-36095,-36053,-36011,-35969,-35927,-35885,-35843,-35801,-35759,-35717,-35675,-35633,-35590,-35548,-35506,-35464,-35421,-35379,-35337,-35294,-35252,-35210,-35167,-35125,-35082,-35040,-34997,-34955,-34912,-34870,-34827,-34785,-34742,-34699,-34657,-34614,-34571,-34529,-34486,-34443,-34400,-34358,-34315,-34272,-34229,-34186,-34143,-34100,-34057,-34015,-33972,-33929,-33886,-33843,-33799,-33756,-33713,-33670,-33627,-33584,-33541,-33498,-33454,-33411,-33368,-33325,-33281,-33238,-33195,-33151,-33108,-33065,-33021,-32978,-32934,-32891,-32847,-32804,-32760,-32717,-32673,-32630,-32586,-32542,-32499,-32455,-32411,-32368,-32324,-32280,-32236,-32193,-32149,-32105,-32061,-32017,-31974,-31930,-31886,-31842,-31798,-31754,-31710,-31666,-31622,-31578,-31534,-31490,-31446,-31402,-31357,-31313,-31269,-31225,-31181,-31136,-31092,-31048,-31004,-30959,-30915,-30871,-30826,-30782,-30738,-30693,-30649,-30604,-30560,-30515,-30471,-30426,-30382,-30337,-30293,-30248,-30204,-30159,-30114,-30070,-30025,-29980,-29936,-29891,-29846,-29801,-29757,-29712,-29667,-29622,-29577,-29533,-29488,-29443,-29398,-29353,-29308,-29263,-29218,-29173,-29128,-29083,-29038,-28993,-28948,-28903,-28858,-28812,-28767,-28722,-28677,-28632,-28586,-28541,-28496,-28451,-28405,-28360,-28315,-28269,-28224,-28179,-28133,-28088,-28042,-27997,-27952,-27906,-27861,-27815,-27770,-27724,-27678,-27633,-27587,-27542,-27496,-27450,-27405,-27359,-27313,-27268,-27222,-27176,-27131,-27085,-27039,-26993,-26947,-26902,-26856,-26810,-26764,-26718,-26672,-26626,-26580,-26534,-26488,-26442,-26396,-26350,-26304,-26258,-26212,-26166,-26120,-26074,-26028,-25982,-25936,-25889,-25843,-25797,-25751,-25705,-25658,-25612,-25566,-25520,-25473,-25427,-25381,-25334,-25288,-25241,-25195,-25149,-25102,-25056,-25009,-24963,-24916,-24870,-24823,-24777,-24730,-24684,-24637,-24591,-24544,-24497,-24451,-24404,-24357,-24311,-24264,-24217,-24171,-24124,-24077,-24030,-23984,-23937,-23890,-23843,-23796,-23750,-23703,-23656,-23609,-23562,-23515,-23468,-23421,-23374,-23327,-23280,-23233,-23186,-23139,-23092,-23045,-22998,-22951,-22904,-22857,-22810,-22763,-22716,-22668,-22621,-22574,-22527,-22480,-22432,-22385,-22338,-22291,-22243,-22196,-22149,-22102,-22054,-22007,-21960,-21912,-21865,-21817,-21770,-21723,-21675,-21628,-21580,-21533,-21485,-21438,-21390,-21343,-21295,-21248,-21200,-21153,-21105,-21057,-21010,-20962,-20915,-20867,-20819,-20772,-20724,-20676,-20629,-20581,-20533,-20485,-20438,-20390,-20342,-20294,-20246,-20199,-20151,-20103,-20055,-20007,-19959,-19912,-19864,-19816,-19768,-19720,-19672,-19624,-19576,-19528,-19480,-19432,-19384,-19336,-19288,-19240,-19192,-19144,-19096,-19048,-19e3,-18951,-18903,-18855,-18807,-18759,-18711,-18663,-18614,-18566,-18518,-18470,-18421,-18373,-18325,-18277,-18228,-18180,-18132,-18084,-18035,-17987,-17939,-17890,-17842,-17793,-17745,-17697,-17648,-17600,-17551,-17503,-17455,-17406,-17358,-17309,-17261,-17212,-17164,-17115,-17067,-17018,-16970,-16921,-16872,-16824,-16775,-16727,-16678,-16629,-16581,-16532,-16484,-16435,-16386,-16338,-16289,-16240,-16191,-16143,-16094,-16045,-15997,-15948,-15899,-15850,-15802,-15753,-15704,-15655,-15606,-15557,-15509,-15460,-15411,-15362,-15313,-15264,-15215,-15167,-15118,-15069,-15020,-14971,-14922,-14873,-14824,-14775,-14726,-14677,-14628,-14579,-14530,-14481,-14432,-14383,-14334,-14285,-14236,-14187,-14138,-14089,-14040,-13990,-13941,-13892,-13843,-13794,-13745,-13696,-13647,-13597,-13548,-13499,-13450,-13401,-13351,-13302,-13253,-13204,-13154,-13105,-13056,-13007,-12957,-12908,-12859,-12810,-12760,-12711,-12662,-12612,-12563,-12514,-12464,-12415,-12366,-12316,-12267,-12217,-12168,-12119,-12069,-12020,-11970,-11921,-11872,-11822,-11773,-11723,-11674,-11624,-11575,-11525,-11476,-11426,-11377,-11327,-11278,-11228,-11179,-11129,-11080,-11030,-10981,-10931,-10882,-10832,-10782,-10733,-10683,-10634,-10584,-10534,-10485,-10435,-10386,-10336,-10286,-10237,-10187,-10137,-10088,-10038,-9988,-9939,-9889,-9839,-9790,-9740,-9690,-9640,-9591,-9541,-9491,-9442,-9392,-9342,-9292,-9243,-9193,-9143,-9093,-9043,-8994,-8944,-8894,-8844,-8794,-8745,-8695,-8645,-8595,-8545,-8496,-8446,-8396,-8346,-8296,-8246,-8196,-8147,-8097,-8047,-7997,-7947,-7897,-7847,-7797,-7747,-7697,-7648,-7598,-7548,-7498,-7448,-7398,-7348,-7298,-7248,-7198,-7148,-7098,-7048,-6998,-6948,-6898,-6848,-6798,-6748,-6698,-6648,-6598,-6548,-6498,-6448,-6398,-6348,-6298,-6248,-6198,-6148,-6098,-6048,-5998,-5948,-5898,-5848,-5798,-5747,-5697,-5647,-5597,-5547,-5497,-5447,-5397,-5347,-5297,-5247,-5197,-5146,-5096,-5046,-4996,-4946,-4896,-4846,-4796,-4745,-4695,-4645,-4595,-4545,-4495,-4445,-4394,-4344,-4294,-4244,-4194,-4144,-4093,-4043,-3993,-3943,-3893,-3843,-3792,-3742,-3692,-3642,-3592,-3541,-3491,-3441,-3391,-3341,-3291,-3240,-3190,-3140,-3090,-3039,-2989,-2939,-2889,-2839,-2788,-2738,-2688,-2638,-2588,-2537,-2487,-2437,-2387,-2336,-2286,-2236,-2186,-2135,-2085,-2035,-1985,-1934,-1884,-1834,-1784,-1733,-1683,-1633,-1583,-1532,-1482,-1432,-1382,-1331,-1281,-1231,-1181,-1130,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3542,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5747,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22432,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30427,30471,30516,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36556,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40299,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47861,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50064,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53912,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54309,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64600,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535]),st=at.subarray(8192/4),fS=new Int32Array([-170910304,-56965752,-34178904,-24413316,-18988036,-15535599,-13145455,-11392683,-10052327,-8994149,-8137527,-7429880,-6835455,-6329090,-5892567,-5512368,-5178251,-4882318,-4618375,-4381502,-4167737,-3973855,-3797206,-3635590,-3487165,-3350381,-3223918,-3106651,-2997613,-2895966,-2800983,-2712030,-2628549,-2550052,-2476104,-2406322,-2340362,-2277919,-2218719,-2162516,-2109087,-2058233,-2009771,-1963536,-1919378,-1877161,-1836758,-1798063,-1760956,-1725348,-1691149,-1658278,-1626658,-1596220,-1566898,-1538632,-1511367,-1485049,-1459630,-1435065,-1411312,-1388330,-1366084,-1344537,-1323658,-1303416,-1283783,-1264730,-1246234,-1228269,-1210813,-1193846,-1177345,-1161294,-1145673,-1130465,-1115654,-1101225,-1087164,-1073455,-1060087,-1047046,-1034322,-1021901,-1009774,-997931,-986361,-975054,-964003,-953199,-942633,-932298,-922186,-912289,-902602,-893117,-883829,-874730,-865817,-857081,-848520,-840127,-831898,-823827,-815910,-808143,-800521,-793041,-785699,-778490,-771411,-764460,-757631,-750922,-744331,-737853,-731486,-725227,-719074,-713023,-707072,-701219,-695462,-689797,-684223,-678737,-673338,-668024,-662792,-657640,-652568,-647572,-642651,-637803,-633028,-628323,-623686,-619117,-614613,-610174,-605798,-601483,-597229,-593033,-588896,-584815,-580789,-576818,-572901,-569035,-565221,-561456,-557741,-554074,-550455,-546881,-543354,-539870,-536431,-533034,-529680,-526366,-523094,-519861,-516667,-513512,-510394,-507313,-504269,-501261,-498287,-495348,-492443,-489571,-486732,-483925,-481150,-478406,-475692,-473009,-470355,-467730,-465133,-462565,-460024,-457511,-455024,-452564,-450129,-447720,-445337,-442978,-440643,-438332,-436045,-433781,-431540,-429321,-427125,-424951,-422798,-420666,-418555,-416465,-414395,-412344,-410314,-408303,-406311,-404338,-402384,-400448,-398530,-396630,-394747,-392882,-391034,-389202,-387387,-385589,-383807,-382040,-380290,-378555,-376835,-375130,-373440,-371765,-370105,-368459,-366826,-365208,-363604,-362013,-360436,-358872,-357321,-355783,-354257,-352744,-351244,-349756,-348280,-346816,-345364,-343924,-342495,-341078,-339671,-338276,-336892,-335519,-334157,-332805,-331464,-330133,-328812,-327502,-326201,-324910,-323629,-322358,-321097,-319844,-318601,-317368,-316143,-314928,-313721,-312524,-311335,-310154,-308983,-307819,-306664,-305517,-304379,-303248,-302126,-301011,-299904,-298805,-297714,-296630,-295554,-294485,-293423,-292369,-291322,-290282,-289249,-288223,-287204,-286192,-285186,-284188,-283195,-282210,-281231,-280258,-279292,-278332,-277378,-276430,-275489,-274553,-273624,-272700,-271782,-270871,-269965,-269064,-268169,-267280,-266397,-265519,-264646,-263779,-262917,-262060,-261209,-260363,-259522,-258686,-257855,-257029,-256208,-255392,-254581,-253774,-252973,-252176,-251384,-250596,-249813,-249035,-248261,-247492,-246727,-245966,-245210,-244458,-243711,-242967,-242228,-241493,-240763,-240036,-239314,-238595,-237881,-237170,-236463,-235761,-235062,-234367,-233676,-232988,-232304,-231624,-230948,-230275,-229606,-228941,-228279,-227621,-226966,-226314,-225666,-225022,-224381,-223743,-223108,-222477,-221849,-221225,-220603,-219985,-219370,-218758,-218149,-217544,-216941,-216341,-215745,-215151,-214561,-213973,-213389,-212807,-212228,-211652,-211079,-210509,-209941,-209376,-208815,-208255,-207699,-207145,-206594,-206045,-205500,-204956,-204416,-203878,-203342,-202809,-202279,-201751,-201226,-200703,-200182,-199664,-199149,-198636,-198125,-197616,-197110,-196606,-196105,-195606,-195109,-194614,-194122,-193631,-193143,-192658,-192174,-191693,-191213,-190736,-190261,-189789,-189318,-188849,-188382,-187918,-187455,-186995,-186536,-186080,-185625,-185173,-184722,-184274,-183827,-183382,-182939,-182498,-182059,-181622,-181186,-180753,-180321,-179891,-179463,-179037,-178612,-178190,-177769,-177349,-176932,-176516,-176102,-175690,-175279,-174870,-174463,-174057,-173653,-173251,-172850,-172451,-172053,-171657,-171263,-170870,-170479,-170089,-169701,-169315,-168930,-168546,-168164,-167784,-167405,-167027,-166651,-166277,-165904,-165532,-165162,-164793,-164426,-164060,-163695,-163332,-162970,-162610,-162251,-161893,-161537,-161182,-160828,-160476,-160125,-159775,-159427,-159079,-158734,-158389,-158046,-157704,-157363,-157024,-156686,-156349,-156013,-155678,-155345,-155013,-154682,-154352,-154024,-153697,-153370,-153045,-152722,-152399,-152077,-151757,-151438,-151120,-150803,-150487,-150172,-149859,-149546,-149235,-148924,-148615,-148307,-148e3,-147693,-147388,-147084,-146782,-146480,-146179,-145879,-145580,-145282,-144986,-144690,-144395,-144101,-143808,-143517,-143226,-142936,-142647,-142359,-142072,-141786,-141501,-141217,-140934,-140651,-140370,-140090,-139810,-139532,-139254,-138977,-138701,-138426,-138152,-137879,-137607,-137335,-137065,-136795,-136526,-136258,-135991,-135725,-135459,-135195,-134931,-134668,-134406,-134145,-133884,-133625,-133366,-133108,-132851,-132594,-132339,-132084,-131830,-131576,-131324,-131072,-130821,-130571,-130322,-130073,-129825,-129578,-129332,-129086,-128841,-128597,-128353,-128111,-127869,-127627,-127387,-127147,-126908,-126669,-126432,-126195,-125959,-125723,-125488,-125254,-125020,-124787,-124555,-124324,-124093,-123863,-123633,-123404,-123176,-122949,-122722,-122496,-122270,-122045,-121821,-121597,-121374,-121152,-120930,-120709,-120489,-120269,-120050,-119831,-119613,-119396,-119179,-118963,-118747,-118532,-118318,-118104,-117891,-117678,-117466,-117254,-117044,-116833,-116623,-116414,-116206,-115998,-115790,-115583,-115377,-115171,-114966,-114761,-114557,-114354,-114151,-113948,-113746,-113545,-113344,-113143,-112944,-112744,-112546,-112347,-112150,-111952,-111756,-111560,-111364,-111169,-110974,-110780,-110586,-110393,-110200,-110008,-109817,-109626,-109435,-109245,-109055,-108866,-108677,-108489,-108301,-108114,-107927,-107741,-107555,-107369,-107184,-107e3,-106816,-106632,-106449,-106266,-106084,-105902,-105721,-105540,-105360,-105180,-105e3,-104821,-104643,-104465,-104287,-104109,-103933,-103756,-103580,-103404,-103229,-103054,-102880,-102706,-102533,-102360,-102187,-102015,-101843,-101671,-101500,-101330,-101159,-100990,-100820,-100651,-100482,-100314,-100146,-99979,-99812,-99645,-99479,-99313,-99148,-98982,-98818,-98653,-98489,-98326,-98163,-98e3,-97837,-97675,-97513,-97352,-97191,-97030,-96870,-96710,-96551,-96391,-96233,-96074,-95916,-95758,-95601,-95444,-95287,-95131,-94975,-94819,-94664,-94509,-94354,-94200,-94046,-93892,-93739,-93586,-93434,-93281,-93129,-92978,-92826,-92675,-92525,-92375,-92225,-92075,-91926,-91777,-91628,-91480,-91332,-91184,-91036,-90889,-90742,-90596,-90450,-90304,-90158,-90013,-89868,-89724,-89579,-89435,-89292,-89148,-89005,-88862,-88720,-88577,-88435,-88294,-88152,-88011,-87871,-87730,-87590,-87450,-87310,-87171,-87032,-86893,-86755,-86616,-86479,-86341,-86204,-86066,-85930,-85793,-85657,-85521,-85385,-85250,-85114,-84980,-84845,-84710,-84576,-84443,-84309,-84176,-84043,-83910,-83777,-83645,-83513,-83381,-83250,-83118,-82987,-82857,-82726,-82596,-82466,-82336,-82207,-82078,-81949,-81820,-81691,-81563,-81435,-81307,-81180,-81053,-80925,-80799,-80672,-80546,-80420,-80294,-80168,-80043,-79918,-79793,-79668,-79544,-79420,-79296,-79172,-79048,-78925,-78802,-78679,-78557,-78434,-78312,-78190,-78068,-77947,-77826,-77705,-77584,-77463,-77343,-77223,-77103,-76983,-76864,-76744,-76625,-76506,-76388,-76269,-76151,-76033,-75915,-75797,-75680,-75563,-75446,-75329,-75213,-75096,-74980,-74864,-74748,-74633,-74517,-74402,-74287,-74172,-74058,-73944,-73829,-73715,-73602,-73488,-73375,-73262,-73149,-73036,-72923,-72811,-72699,-72587,-72475,-72363,-72252,-72140,-72029,-71918,-71808,-71697,-71587,-71477,-71367,-71257,-71147,-71038,-70929,-70820,-70711,-70602,-70494,-70385,-70277,-70169,-70061,-69954,-69846,-69739,-69632,-69525,-69418,-69312,-69205,-69099,-68993,-68887,-68781,-68676,-68570,-68465,-68360,-68255,-68151,-68046,-67942,-67837,-67733,-67629,-67526,-67422,-67319,-67216,-67113,-67010,-66907,-66804,-66702,-66600,-66498,-66396,-66294,-66192,-66091,-65989,-65888,-65787,-65686,-65586,-65485,-65385,-65285,-65185,-65085,-64985,-64885,-64786,-64687,-64587,-64488,-64389,-64291,-64192,-64094,-63996,-63897,-63799,-63702,-63604,-63506,-63409,-63312,-63215,-63118,-63021,-62924,-62828,-62731,-62635,-62539,-62443,-62347,-62251,-62156,-62060,-61965,-61870,-61775,-61680,-61585,-61491,-61396,-61302,-61208,-61114,-61020,-60926,-60833,-60739,-60646,-60552,-60459,-60366,-60273,-60181,-60088,-59996,-59903,-59811,-59719,-59627,-59535,-59444,-59352,-59261,-59169,-59078,-58987,-58896,-58805,-58715,-58624,-58534,-58443,-58353,-58263,-58173,-58083,-57994,-57904,-57815,-57725,-57636,-57547,-57458,-57369,-57281,-57192,-57104,-57015,-56927,-56839,-56751,-56663,-56575,-56487,-56400,-56312,-56225,-56138,-56051,-55964,-55877,-55790,-55704,-55617,-55531,-55444,-55358,-55272,-55186,-55100,-55015,-54929,-54843,-54758,-54673,-54587,-54502,-54417,-54333,-54248,-54163,-54079,-53994,-53910,-53826,-53741,-53657,-53574,-53490,-53406,-53322,-53239,-53156,-53072,-52989,-52906,-52823,-52740,-52657,-52575,-52492,-52410,-52327,-52245,-52163,-52081,-51999,-51917,-51835,-51754,-51672,-51591,-51509,-51428,-51347,-51266,-51185,-51104,-51023,-50942,-50862,-50781,-50701,-50621,-50540,-50460,-50380,-50300,-50221,-50141,-50061,-49982,-49902,-49823,-49744,-49664,-49585,-49506,-49427,-49349,-49270,-49191,-49113,-49034,-48956,-48878,-48799,-48721,-48643,-48565,-48488,-48410,-48332,-48255,-48177,-48100,-48022,-47945,-47868,-47791,-47714,-47637,-47560,-47484,-47407,-47331,-47254,-47178,-47102,-47025,-46949,-46873,-46797,-46721,-46646,-46570,-46494,-46419,-46343,-46268,-46193,-46118,-46042,-45967,-45892,-45818,-45743,-45668,-45593,-45519,-45444,-45370,-45296,-45221,-45147,-45073,-44999,-44925,-44851,-44778,-44704,-44630,-44557,-44483,-44410,-44337,-44263,-44190,-44117,-44044,-43971,-43898,-43826,-43753,-43680,-43608,-43535,-43463,-43390,-43318,-43246,-43174,-43102,-43030,-42958,-42886,-42814,-42743,-42671,-42600,-42528,-42457,-42385,-42314,-42243,-42172,-42101,-42030,-41959,-41888,-41817,-41747,-41676,-41605,-41535,-41465,-41394,-41324,-41254,-41184,-41113,-41043,-40973,-40904,-40834,-40764,-40694,-40625,-40555,-40486,-40416,-40347,-40278,-40208,-40139,-40070,-40001,-39932,-39863,-39794,-39726,-39657,-39588,-39520,-39451,-39383,-39314,-39246,-39178,-39110,-39042,-38973,-38905,-38837,-38770,-38702,-38634,-38566,-38499,-38431,-38364,-38296,-38229,-38161,-38094,-38027,-37960,-37893,-37826,-37759,-37692,-37625,-37558,-37491,-37425,-37358,-37291,-37225,-37158,-37092,-37026,-36959,-36893,-36827,-36761,-36695,-36629,-36563,-36497,-36431,-36365,-36300,-36234,-36168,-36103,-36037,-35972,-35907,-35841,-35776,-35711,-35646,-35580,-35515,-35450,-35385,-35321,-35256,-35191,-35126,-35062,-34997,-34932,-34868,-34803,-34739,-34675,-34610,-34546,-34482,-34418,-34354,-34289,-34225,-34162,-34098,-34034,-33970,-33906,-33843,-33779,-33715,-33652,-33588,-33525,-33461,-33398,-33335,-33272,-33208,-33145,-33082,-33019,-32956,-32893,-32830,-32767,-32705,-32642,-32579,-32516,-32454,-32391,-32329,-32266,-32204,-32141,-32079,-32017,-31955,-31892,-31830,-31768,-31706,-31644,-31582,-31520,-31458,-31396,-31335,-31273,-31211,-31150,-31088,-31026,-30965,-30904,-30842,-30781,-30719,-30658,-30597,-30536,-30474,-30413,-30352,-30291,-30230,-30169,-30108,-30048,-29987,-29926,-29865,-29805,-29744,-29683,-29623,-29562,-29502,-29441,-29381,-29321,-29260,-29200,-29140,-29080,-29020,-28959,-28899,-28839,-28779,-28719,-28660,-28600,-28540,-28480,-28420,-28361,-28301,-28241,-28182,-28122,-28063,-28003,-27944,-27884,-27825,-27766,-27707,-27647,-27588,-27529,-27470,-27411,-27352,-27293,-27234,-27175,-27116,-27057,-26998,-26940,-26881,-26822,-26763,-26705,-26646,-26588,-26529,-26471,-26412,-26354,-26295,-26237,-26179,-26120,-26062,-26004,-25946,-25888,-25830,-25772,-25714,-25656,-25598,-25540,-25482,-25424,-25366,-25308,-25251,-25193,-25135,-25078,-25020,-24962,-24905,-24847,-24790,-24732,-24675,-24618,-24560,-24503,-24446,-24389,-24331,-24274,-24217,-24160,-24103,-24046,-23989,-23932,-23875,-23818,-23761,-23704,-23647,-23591,-23534,-23477,-23420,-23364,-23307,-23250,-23194,-23137,-23081,-23024,-22968,-22911,-22855,-22799,-22742,-22686,-22630,-22573,-22517,-22461,-22405,-22349,-22293,-22237,-22181,-22125,-22069,-22013,-21957,-21901,-21845,-21789,-21733,-21678,-21622,-21566,-21510,-21455,-21399,-21343,-21288,-21232,-21177,-21121,-21066,-21010,-20955,-20900,-20844,-20789,-20734,-20678,-20623,-20568,-20513,-20457,-20402,-20347,-20292,-20237,-20182,-20127,-20072,-20017,-19962,-19907,-19852,-19797,-19742,-19688,-19633,-19578,-19523,-19469,-19414,-19359,-19305,-19250,-19195,-19141,-19086,-19032,-18977,-18923,-18868,-18814,-18760,-18705,-18651,-18597,-18542,-18488,-18434,-18380,-18325,-18271,-18217,-18163,-18109,-18055,-18001,-17946,-17892,-17838,-17784,-17731,-17677,-17623,-17569,-17515,-17461,-17407,-17353,-17300,-17246,-17192,-17138,-17085,-17031,-16977,-16924,-16870,-16817,-16763,-16710,-16656,-16603,-16549,-16496,-16442,-16389,-16335,-16282,-16229,-16175,-16122,-16069,-16015,-15962,-15909,-15856,-15802,-15749,-15696,-15643,-15590,-15537,-15484,-15431,-15378,-15325,-15272,-15219,-15166,-15113,-15060,-15007,-14954,-14901,-14848,-14795,-14743,-14690,-14637,-14584,-14531,-14479,-14426,-14373,-14321,-14268,-14215,-14163,-14110,-14057,-14005,-13952,-13900,-13847,-13795,-13742,-13690,-13637,-13585,-13533,-13480,-13428,-13375,-13323,-13271,-13218,-13166,-13114,-13062,-13009,-12957,-12905,-12853,-12800,-12748,-12696,-12644,-12592,-12540,-12488,-12436,-12383,-12331,-12279,-12227,-12175,-12123,-12071,-12019,-11967,-11916,-11864,-11812,-11760,-11708,-11656,-11604,-11552,-11501,-11449,-11397,-11345,-11293,-11242,-11190,-11138,-11086,-11035,-10983,-10931,-10880,-10828,-10777,-10725,-10673,-10622,-10570,-10519,-10467,-10415,-10364,-10312,-10261,-10209,-10158,-10106,-10055,-10004,-9952,-9901,-9849,-9798,-9747,-9695,-9644,-9592,-9541,-9490,-9438,-9387,-9336,-9285,-9233,-9182,-9131,-9080,-9028,-8977,-8926,-8875,-8824,-8772,-8721,-8670,-8619,-8568,-8517,-8466,-8414,-8363,-8312,-8261,-8210,-8159,-8108,-8057,-8006,-7955,-7904,-7853,-7802,-7751,-7700,-7649,-7598,-7547,-7496,-7445,-7395,-7344,-7293,-7242,-7191,-7140,-7089,-7038,-6988,-6937,-6886,-6835,-6784,-6733,-6683,-6632,-6581,-6530,-6480,-6429,-6378,-6327,-6277,-6226,-6175,-6124,-6074,-6023,-5972,-5922,-5871,-5820,-5770,-5719,-5668,-5618,-5567,-5517,-5466,-5415,-5365,-5314,-5264,-5213,-5162,-5112,-5061,-5011,-4960,-4910,-4859,-4808,-4758,-4707,-4657,-4606,-4556,-4505,-4455,-4404,-4354,-4303,-4253,-4202,-4152,-4101,-4051,-4001,-3950,-3900,-3849,-3799,-3748,-3698,-3648,-3597,-3547,-3496,-3446,-3395,-3345,-3295,-3244,-3194,-3144,-3093,-3043,-2992,-2942,-2892,-2841,-2791,-2741,-2690,-2640,-2590,-2539,-2489,-2439,-2388,-2338,-2288,-2237,-2187,-2137,-2086,-2036,-1986,-1935,-1885,-1835,-1784,-1734,-1684,-1633,-1583,-1533,-1483,-1432,-1382,-1332,-1281,-1231,-1181,-1131,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1131,1181,1231,1281,1332,1382,1432,1483,1533,1583,1633,1684,1734,1784,1835,1885,1935,1986,2036,2086,2137,2187,2237,2288,2338,2388,2439,2489,2539,2590,2640,2690,2741,2791,2841,2892,2942,2992,3043,3093,3144,3194,3244,3295,3345,3395,3446,3496,3547,3597,3648,3698,3748,3799,3849,3900,3950,4001,4051,4101,4152,4202,4253,4303,4354,4404,4455,4505,4556,4606,4657,4707,4758,4808,4859,4910,4960,5011,5061,5112,5162,5213,5264,5314,5365,5415,5466,5517,5567,5618,5668,5719,5770,5820,5871,5922,5972,6023,6074,6124,6175,6226,6277,6327,6378,6429,6480,6530,6581,6632,6683,6733,6784,6835,6886,6937,6988,7038,7089,7140,7191,7242,7293,7344,7395,7445,7496,7547,7598,7649,7700,7751,7802,7853,7904,7955,8006,8057,8108,8159,8210,8261,8312,8363,8414,8466,8517,8568,8619,8670,8721,8772,8824,8875,8926,8977,9028,9080,9131,9182,9233,9285,9336,9387,9438,9490,9541,9592,9644,9695,9747,9798,9849,9901,9952,10004,10055,10106,10158,10209,10261,10312,10364,10415,10467,10519,10570,10622,10673,10725,10777,10828,10880,10931,10983,11035,11086,11138,11190,11242,11293,11345,11397,11449,11501,11552,11604,11656,11708,11760,11812,11864,11916,11967,12019,12071,12123,12175,12227,12279,12331,12383,12436,12488,12540,12592,12644,12696,12748,12800,12853,12905,12957,13009,13062,13114,13166,13218,13271,13323,13375,13428,13480,13533,13585,13637,13690,13742,13795,13847,13900,13952,14005,14057,14110,14163,14215,14268,14321,14373,14426,14479,14531,14584,14637,14690,14743,14795,14848,14901,14954,15007,15060,15113,15166,15219,15272,15325,15378,15431,15484,15537,15590,15643,15696,15749,15802,15856,15909,15962,16015,16069,16122,16175,16229,16282,16335,16389,16442,16496,16549,16603,16656,16710,16763,16817,16870,16924,16977,17031,17085,17138,17192,17246,17300,17353,17407,17461,17515,17569,17623,17677,17731,17784,17838,17892,17946,18001,18055,18109,18163,18217,18271,18325,18380,18434,18488,18542,18597,18651,18705,18760,18814,18868,18923,18977,19032,19086,19141,19195,19250,19305,19359,19414,19469,19523,19578,19633,19688,19742,19797,19852,19907,19962,20017,20072,20127,20182,20237,20292,20347,20402,20457,20513,20568,20623,20678,20734,20789,20844,20900,20955,21010,21066,21121,21177,21232,21288,21343,21399,21455,21510,21566,21622,21678,21733,21789,21845,21901,21957,22013,22069,22125,22181,22237,22293,22349,22405,22461,22517,22573,22630,22686,22742,22799,22855,22911,22968,23024,23081,23137,23194,23250,23307,23364,23420,23477,23534,23591,23647,23704,23761,23818,23875,23932,23989,24046,24103,24160,24217,24274,24331,24389,24446,24503,24560,24618,24675,24732,24790,24847,24905,24962,25020,25078,25135,25193,25251,25308,25366,25424,25482,25540,25598,25656,25714,25772,25830,25888,25946,26004,26062,26120,26179,26237,26295,26354,26412,26471,26529,26588,26646,26705,26763,26822,26881,26940,26998,27057,27116,27175,27234,27293,27352,27411,27470,27529,27588,27647,27707,27766,27825,27884,27944,28003,28063,28122,28182,28241,28301,28361,28420,28480,28540,28600,28660,28719,28779,28839,28899,28959,29020,29080,29140,29200,29260,29321,29381,29441,29502,29562,29623,29683,29744,29805,29865,29926,29987,30048,30108,30169,30230,30291,30352,30413,30474,30536,30597,30658,30719,30781,30842,30904,30965,31026,31088,31150,31211,31273,31335,31396,31458,31520,31582,31644,31706,31768,31830,31892,31955,32017,32079,32141,32204,32266,32329,32391,32454,32516,32579,32642,32705,32767,32830,32893,32956,33019,33082,33145,33208,33272,33335,33398,33461,33525,33588,33652,33715,33779,33843,33906,33970,34034,34098,34162,34225,34289,34354,34418,34482,34546,34610,34675,34739,34803,34868,34932,34997,35062,35126,35191,35256,35321,35385,35450,35515,35580,35646,35711,35776,35841,35907,35972,36037,36103,36168,36234,36300,36365,36431,36497,36563,36629,36695,36761,36827,36893,36959,37026,37092,37158,37225,37291,37358,37425,37491,37558,37625,37692,37759,37826,37893,37960,38027,38094,38161,38229,38296,38364,38431,38499,38566,38634,38702,38770,38837,38905,38973,39042,39110,39178,39246,39314,39383,39451,39520,39588,39657,39726,39794,39863,39932,40001,40070,40139,40208,40278,40347,40416,40486,40555,40625,40694,40764,40834,40904,40973,41043,41113,41184,41254,41324,41394,41465,41535,41605,41676,41747,41817,41888,41959,42030,42101,42172,42243,42314,42385,42457,42528,42600,42671,42743,42814,42886,42958,43030,43102,43174,43246,43318,43390,43463,43535,43608,43680,43753,43826,43898,43971,44044,44117,44190,44263,44337,44410,44483,44557,44630,44704,44778,44851,44925,44999,45073,45147,45221,45296,45370,45444,45519,45593,45668,45743,45818,45892,45967,46042,46118,46193,46268,46343,46419,46494,46570,46646,46721,46797,46873,46949,47025,47102,47178,47254,47331,47407,47484,47560,47637,47714,47791,47868,47945,48022,48100,48177,48255,48332,48410,48488,48565,48643,48721,48799,48878,48956,49034,49113,49191,49270,49349,49427,49506,49585,49664,49744,49823,49902,49982,50061,50141,50221,50300,50380,50460,50540,50621,50701,50781,50862,50942,51023,51104,51185,51266,51347,51428,51509,51591,51672,51754,51835,51917,51999,52081,52163,52245,52327,52410,52492,52575,52657,52740,52823,52906,52989,53072,53156,53239,53322,53406,53490,53574,53657,53741,53826,53910,53994,54079,54163,54248,54333,54417,54502,54587,54673,54758,54843,54929,55015,55100,55186,55272,55358,55444,55531,55617,55704,55790,55877,55964,56051,56138,56225,56312,56400,56487,56575,56663,56751,56839,56927,57015,57104,57192,57281,57369,57458,57547,57636,57725,57815,57904,57994,58083,58173,58263,58353,58443,58534,58624,58715,58805,58896,58987,59078,59169,59261,59352,59444,59535,59627,59719,59811,59903,59996,60088,60181,60273,60366,60459,60552,60646,60739,60833,60926,61020,61114,61208,61302,61396,61491,61585,61680,61775,61870,61965,62060,62156,62251,62347,62443,62539,62635,62731,62828,62924,63021,63118,63215,63312,63409,63506,63604,63702,63799,63897,63996,64094,64192,64291,64389,64488,64587,64687,64786,64885,64985,65085,65185,65285,65385,65485,65586,65686,65787,65888,65989,66091,66192,66294,66396,66498,66600,66702,66804,66907,67010,67113,67216,67319,67422,67526,67629,67733,67837,67942,68046,68151,68255,68360,68465,68570,68676,68781,68887,68993,69099,69205,69312,69418,69525,69632,69739,69846,69954,70061,70169,70277,70385,70494,70602,70711,70820,70929,71038,71147,71257,71367,71477,71587,71697,71808,71918,72029,72140,72252,72363,72475,72587,72699,72811,72923,73036,73149,73262,73375,73488,73602,73715,73829,73944,74058,74172,74287,74402,74517,74633,74748,74864,74980,75096,75213,75329,75446,75563,75680,75797,75915,76033,76151,76269,76388,76506,76625,76744,76864,76983,77103,77223,77343,77463,77584,77705,77826,77947,78068,78190,78312,78434,78557,78679,78802,78925,79048,79172,79296,79420,79544,79668,79793,79918,80043,80168,80294,80420,80546,80672,80799,80925,81053,81180,81307,81435,81563,81691,81820,81949,82078,82207,82336,82466,82596,82726,82857,82987,83118,83250,83381,83513,83645,83777,83910,84043,84176,84309,84443,84576,84710,84845,84980,85114,85250,85385,85521,85657,85793,85930,86066,86204,86341,86479,86616,86755,86893,87032,87171,87310,87450,87590,87730,87871,88011,88152,88294,88435,88577,88720,88862,89005,89148,89292,89435,89579,89724,89868,90013,90158,90304,90450,90596,90742,90889,91036,91184,91332,91480,91628,91777,91926,92075,92225,92375,92525,92675,92826,92978,93129,93281,93434,93586,93739,93892,94046,94200,94354,94509,94664,94819,94975,95131,95287,95444,95601,95758,95916,96074,96233,96391,96551,96710,96870,97030,97191,97352,97513,97675,97837,98e3,98163,98326,98489,98653,98818,98982,99148,99313,99479,99645,99812,99979,100146,100314,100482,100651,100820,100990,101159,101330,101500,101671,101843,102015,102187,102360,102533,102706,102880,103054,103229,103404,103580,103756,103933,104109,104287,104465,104643,104821,105e3,105180,105360,105540,105721,105902,106084,106266,106449,106632,106816,107e3,107184,107369,107555,107741,107927,108114,108301,108489,108677,108866,109055,109245,109435,109626,109817,110008,110200,110393,110586,110780,110974,111169,111364,111560,111756,111952,112150,112347,112546,112744,112944,113143,113344,113545,113746,113948,114151,114354,114557,114761,114966,115171,115377,115583,115790,115998,116206,116414,116623,116833,117044,117254,117466,117678,117891,118104,118318,118532,118747,118963,119179,119396,119613,119831,120050,120269,120489,120709,120930,121152,121374,121597,121821,122045,122270,122496,122722,122949,123176,123404,123633,123863,124093,124324,124555,124787,125020,125254,125488,125723,125959,126195,126432,126669,126908,127147,127387,127627,127869,128111,128353,128597,128841,129086,129332,129578,129825,130073,130322,130571,130821,131072,131324,131576,131830,132084,132339,132594,132851,133108,133366,133625,133884,134145,134406,134668,134931,135195,135459,135725,135991,136258,136526,136795,137065,137335,137607,137879,138152,138426,138701,138977,139254,139532,139810,140090,140370,140651,140934,141217,141501,141786,142072,142359,142647,142936,143226,143517,143808,144101,144395,144690,144986,145282,145580,145879,146179,146480,146782,147084,147388,147693,148e3,148307,148615,148924,149235,149546,149859,150172,150487,150803,151120,151438,151757,152077,152399,152722,153045,153370,153697,154024,154352,154682,155013,155345,155678,156013,156349,156686,157024,157363,157704,158046,158389,158734,159079,159427,159775,160125,160476,160828,161182,161537,161893,162251,162610,162970,163332,163695,164060,164426,164793,165162,165532,165904,166277,166651,167027,167405,167784,168164,168546,168930,169315,169701,170089,170479,170870,171263,171657,172053,172451,172850,173251,173653,174057,174463,174870,175279,175690,176102,176516,176932,177349,177769,178190,178612,179037,179463,179891,180321,180753,181186,181622,182059,182498,182939,183382,183827,184274,184722,185173,185625,186080,186536,186995,187455,187918,188382,188849,189318,189789,190261,190736,191213,191693,192174,192658,193143,193631,194122,194614,195109,195606,196105,196606,197110,197616,198125,198636,199149,199664,200182,200703,201226,201751,202279,202809,203342,203878,204416,204956,205500,206045,206594,207145,207699,208255,208815,209376,209941,210509,211079,211652,212228,212807,213389,213973,214561,215151,215745,216341,216941,217544,218149,218758,219370,219985,220603,221225,221849,222477,223108,223743,224381,225022,225666,226314,226966,227621,228279,228941,229606,230275,230948,231624,232304,232988,233676,234367,235062,235761,236463,237170,237881,238595,239314,240036,240763,241493,242228,242967,243711,244458,245210,245966,246727,247492,248261,249035,249813,250596,251384,252176,252973,253774,254581,255392,256208,257029,257855,258686,259522,260363,261209,262060,262917,263779,264646,265519,266397,267280,268169,269064,269965,270871,271782,272700,273624,274553,275489,276430,277378,278332,279292,280258,281231,282210,283195,284188,285186,286192,287204,288223,289249,290282,291322,292369,293423,294485,295554,296630,297714,298805,299904,301011,302126,303248,304379,305517,306664,307819,308983,310154,311335,312524,313721,314928,316143,317368,318601,319844,321097,322358,323629,324910,326201,327502,328812,330133,331464,332805,334157,335519,336892,338276,339671,341078,342495,343924,345364,346816,348280,349756,351244,352744,354257,355783,357321,358872,360436,362013,363604,365208,366826,368459,370105,371765,373440,375130,376835,378555,380290,382040,383807,385589,387387,389202,391034,392882,394747,396630,398530,400448,402384,404338,406311,408303,410314,412344,414395,416465,418555,420666,422798,424951,427125,429321,431540,433781,436045,438332,440643,442978,445337,447720,450129,452564,455024,457511,460024,462565,465133,467730,470355,473009,475692,478406,481150,483925,486732,489571,492443,495348,498287,501261,504269,507313,510394,513512,516667,519861,523094,526366,529680,533034,536431,539870,543354,546881,550455,554074,557741,561456,565221,569035,572901,576818,580789,584815,588896,593033,597229,601483,605798,610174,614613,619117,623686,628323,633028,637803,642651,647572,652568,657640,662792,668024,673338,678737,684223,689797,695462,701219,707072,713023,719074,725227,731486,737853,744331,750922,757631,764460,771411,778490,785699,793041,800521,808143,815910,823827,831898,840127,848520,857081,865817,874730,883829,893117,902602,912289,922186,932298,942633,953199,964003,975054,986361,997931,1009774,1021901,1034322,1047046,1060087,1073455,1087164,1101225,1115654,1130465,1145673,1161294,1177345,1193846,1210813,1228269,1246234,1264730,1283783,1303416,1323658,1344537,1366084,1388330,1411312,1435065,1459630,1485049,1511367,1538632,1566898,1596220,1626658,1658278,1691149,1725348,1760956,1798063,1836758,1877161,1919378,1963536,2009771,2058233,2109087,2162516,2218719,2277919,2340362,2406322,2476104,2550052,2628549,2712030,2800983,2895966,2997613,3106651,3223918,3350381,3487165,3635590,3797206,3973855,4167737,4381502,4618375,4882318,5178251,5512368,5892567,6329090,6835455,7429880,8137527,8994149,10052327,11392683,13145455,15535599,18988036,24413316,34178904,56965752,170910304]),qn=new Uint32Array([0,333772,667544,1001315,1335086,1668857,2002626,2336395,2670163,3003929,3337694,3671457,4005219,4338979,4672736,5006492,5340245,5673995,6007743,6341488,6675230,7008968,7342704,7676435,8010164,8343888,8677609,9011325,9345037,9678744,10012447,10346145,10679838,11013526,11347209,11680887,12014558,12348225,12681885,13015539,13349187,13682829,14016464,14350092,14683714,15017328,15350936,15684536,16018129,16351714,16685291,17018860,17352422,17685974,18019518,18353054,18686582,19020100,19353610,19687110,20020600,20354080,20687552,21021014,21354466,21687906,22021338,22354758,22688168,23021568,23354956,23688332,24021698,24355052,24688396,25021726,25355046,25688352,26021648,26354930,26688200,27021456,27354702,27687932,28021150,28354356,28687548,29020724,29353888,29687038,30020174,30353296,30686404,31019496,31352574,31685636,32018684,32351718,32684734,33017736,33350722,33683692,34016648,34349584,34682508,35015412,35348300,35681172,36014028,36346868,36679688,37012492,37345276,37678044,38010792,38343524,38676240,39008936,39341612,39674272,40006912,40339532,40672132,41004716,41337276,41669820,42002344,42334848,42667332,42999796,43332236,43664660,43997060,44329444,44661800,44994140,45326456,45658752,45991028,46323280,46655512,46987720,47319908,47652072,47984212,48316332,48648428,48980500,49312548,49644576,49976580,50308556,50640512,50972444,51304352,51636236,51968096,52299928,52631740,52963524,53295284,53627020,53958728,54290412,54622068,54953704,55285308,55616888,55948444,56279972,56611472,56942948,57274396,57605816,57937212,58268576,58599916,58931228,59262512,59593768,59924992,60256192,60587364,60918508,61249620,61580704,61911760,62242788,62573788,62904756,63235692,63566604,63897480,64228332,64559148,64889940,65220696,65551424,65882120,66212788,66543420,66874024,67204600,67535136,67865648,68196120,68526568,68856984,69187360,69517712,69848024,70178304,70508560,70838776,71168960,71499112,71829224,72159312,72489360,72819376,73149360,73479304,73809216,74139096,74468936,74798744,75128520,75458264,75787968,76117632,76447264,76776864,77106424,77435952,77765440,78094888,78424304,78753688,79083032,79412336,79741608,80070840,80400032,80729192,81058312,81387392,81716432,82045440,82374408,82703336,83032224,83361080,83689896,84018664,84347400,84676096,85004760,85333376,85661952,85990488,86318984,86647448,86975864,87304240,87632576,87960872,88289128,88617344,88945520,89273648,89601736,89929792,90257792,90585760,90913688,91241568,91569408,91897200,92224960,92552672,92880336,93207968,93535552,93863088,94190584,94518040,94845448,95172816,95500136,95827416,96154648,96481832,96808976,97136080,97463136,97790144,98117112,98444032,98770904,99097736,99424520,99751256,100077944,100404592,100731192,101057744,101384248,101710712,102037128,102363488,102689808,103016080,103342312,103668488,103994616,104320696,104646736,104972720,105298656,105624552,105950392,106276184,106601928,106927624,107253272,107578872,107904416,108229920,108555368,108880768,109206120,109531416,109856664,110181872,110507016,110832120,111157168,111482168,111807112,112132008,112456856,112781648,113106392,113431080,113755720,114080312,114404848,114729328,115053760,115378136,115702464,116026744,116350960,116675128,116999248,117323312,117647320,117971272,118295176,118619024,118942816,119266560,119590248,119913880,120237456,120560984,120884456,121207864,121531224,121854528,122177784,122500976,122824112,123147200,123470224,123793200,124116120,124438976,124761784,125084528,125407224,125729856,126052432,126374960,126697424,127019832,127342184,127664472,127986712,128308888,128631008,128953072,129275080,129597024,129918912,130240744,130562520,130884232,131205888,131527480,131849016,132170496,132491912,132813272,133134576,133455816,133776992,134098120,134419184,134740176,135061120,135382e3,135702816,136023584,136344272,136664912,136985488,137306016,137626464,137946864,138267184,138587456,138907664,139227808,139547904,139867920,140187888,140507776,140827616,141147392,141467104,141786752,142106336,142425856,142745312,143064720,143384048,143703312,144022512,144341664,144660736,144979744,145298704,145617584,145936400,146255168,146573856,146892480,147211040,147529536,147847968,148166336,148484640,148802880,149121056,149439152,149757200,150075168,150393072,150710912,151028688,151346400,151664048,151981616,152299136,152616576,152933952,153251264,153568496,153885680,154202784,154519824,154836784,155153696,155470528,155787296,156104e3,156420624,156737200,157053696,157370112,157686480,158002768,158318976,158635136,158951216,159267232,159583168,159899040,160214848,160530592,160846256,161161840,161477376,161792832,162108208,162423520,162738768,163053952,163369040,163684080,163999040,164313936,164628752,164943504,165258176,165572784,165887312,166201776,166516160,166830480,167144736,167458912,167773008,168087040,168400992,168714880,169028688,169342432,169656096,169969696,170283216,170596672,170910032,171223344,171536576,171849728,172162800,172475808,172788736,173101600,173414384,173727104,174039728,174352288,174664784,174977200,175289536,175601792,175913984,176226096,176538144,176850096,177161984,177473792,177785536,178097200,178408784,178720288,179031728,179343088,179654368,179965568,180276704,180587744,180898720,181209616,181520448,181831184,182141856,182452448,182762960,183073408,183383760,183694048,184004240,184314368,184624416,184934400,185244288,185554096,185863840,186173504,186483072,186792576,187102e3,187411344,187720608,188029808,188338912,188647936,188956896,189265760,189574560,189883264,190191904,190500448,190808928,191117312,191425632,191733872,192042016,192350096,192658096,192966e3,193273840,193581584,193889264,194196848,194504352,194811792,195119136,195426400,195733584,196040688,196347712,196654656,196961520,197268304,197574992,197881616,198188144,198494592,198800960,199107248,199413456,199719584,200025616,200331584,200637456,200943248,201248960,201554576,201860128,202165584,202470960,202776256,203081456,203386592,203691632,203996592,204301472,204606256,204910976,205215600,205520144,205824592,206128960,206433248,206737456,207041584,207345616,207649568,207953424,208257216,208560912,208864512,209168048,209471488,209774832,210078112,210381296,210684384,210987408,211290336,211593184,211895936,212198608,212501184,212803680,213106096,213408432,213710672,214012816,214314880,214616864,214918768,215220576,215522288,215823920,216125472,216426928,216728304,217029584,217330784,217631904,217932928,218233856,218534704,218835472,219136144,219436720,219737216,220037632,220337952,220638192,220938336,221238384,221538352,221838240,222138032,222437728,222737344,223036880,223336304,223635664,223934912,224234096,224533168,224832160,225131072,225429872,225728608,226027232,226325776,226624240,226922608,227220880,227519056,227817152,228115168,228413088,228710912,229008640,229306288,229603840,229901312,230198688,230495968,230793152,231090256,231387280,231684192,231981024,232277760,232574416,232870960,233167440,233463808,233760096,234056288,234352384,234648384,234944304,235240128,235535872,235831504,236127056,236422512,236717888,237013152,237308336,237603424,237898416,238193328,238488144,238782864,239077488,239372016,239666464,239960816,240255072,240549232,240843312,241137280,241431168,241724960,242018656,242312256,242605776,242899200,243192512,243485744,243778896,244071936,244364880,244657744,244950496,245243168,245535744,245828224,246120608,246412912,246705104,246997216,247289216,247581136,247872960,248164688,248456320,248747856,249039296,249330640,249621904,249913056,250204128,250495088,250785968,251076736,251367424,251658016,251948512,252238912,252529200,252819408,253109520,253399536,253689456,253979280,254269008,254558640,254848176,255137632,255426976,255716224,256005376,256294432,256583392,256872256,257161024,257449696,257738272,258026752,258315136,258603424,258891600,259179696,259467696,259755600,260043392,260331104,260618704,260906224,261193632,261480960,261768176,262055296,262342320,262629248,262916080,263202816,263489456,263776e3,264062432,264348784,264635024,264921168,265207216,265493168,265779024,266064784,266350448,266636e3,266921472,267206832,267492096,267777264,268062336,268347312,268632192,268916960,269201632,269486208,269770688,270055072,270339360,270623552,270907616,271191616,271475488,271759296,272042976,272326560,272610048,272893440,273176736,273459936,273743040,274026048,274308928,274591744,274874432,275157024,275439520,275721920,276004224,276286432,276568512,276850528,277132416,277414240,277695936,277977536,278259040,278540448,278821728,279102944,279384032,279665056,279945952,280226752,280507456,280788064,281068544,281348960,281629248,281909472,282189568,282469568,282749440,283029248,283308960,283588544,283868032,284147424,284426720,284705920,284985024,285264e3,285542912,285821696,286100384,286378976,286657440,286935840,287214112,287492320,287770400,288048384,288326240,288604032,288881696,289159264,289436768,289714112,289991392,290268576,290545632,290822592,291099456,291376224,291652896,291929440,292205888,292482272,292758528,293034656,293310720,293586656,293862496,294138240,294413888,294689440,294964864,295240192,295515424,295790560,296065600,296340512,296615360,296890080,297164704,297439200,297713632,297987936,298262144,298536256,298810240,299084160,299357952,299631648,299905248,300178720,300452128,300725408,300998592,301271680,301544640,301817536,302090304,302362976,302635520,302908e3,303180352,303452608,303724768,303996800,304268768,304540608,304812320,305083968,305355520,305626944,305898272,306169472,306440608,306711616,306982528,307253344,307524064,307794656,308065152,308335552,308605856,308876032,309146112,309416096,309685984,309955744,310225408,310494976,310764448,311033824,311303072,311572224,311841280,312110208,312379040,312647776,312916416,313184960,313453376,313721696,313989920,314258016,314526016,314793920,315061728,315329408,315597024,315864512,316131872,316399168,316666336,316933408,317200384,317467232,317733984,318000640,318267200,318533632,318799968,319066208,319332352,319598368,319864288,320130112,320395808,320661408,320926912,321192320,321457632,321722816,321987904,322252864,322517760,322782528,323047200,323311744,323576192,323840544,324104800,324368928,324632992,324896928,325160736,325424448,325688096,325951584,326215008,326478304,326741504,327004608,327267584,327530464,327793248,328055904,328318496,328580960,328843296,329105568,329367712,329629760,329891680,330153536,330415264,330676864,330938400,331199808,331461120,331722304,331983392,332244384,332505280,332766048,333026752,333287296,333547776,333808128,334068384,334328544,334588576,334848512,335108352,335368064,335627712,335887200,336146624,336405920,336665120,336924224,337183200,337442112,337700864,337959552,338218112,338476576,338734944,338993184,339251328,339509376,339767296,340025120,340282848,340540480,340797984,341055392,341312704,341569888,341826976,342083968,342340832,342597600,342854272,343110848,343367296,343623648,343879904,344136032,344392064,344648e3,344903808,345159520,345415136,345670656,345926048,346181344,346436512,346691616,346946592,347201440,347456224,347710880,347965440,348219872,348474208,348728448,348982592,349236608,349490528,349744320,349998048,350251648,350505152,350758528,351011808,351264992,351518048,351771040,352023872,352276640,352529280,352781824,353034272,353286592,353538816,353790944,354042944,354294880,354546656,354798368,355049952,355301440,355552800,355804096,356055264,356306304,356557280,356808128,357058848,357309504,357560032,357810464,358060768,358311008,358561088,358811104,359060992,359310784,359560480,359810048,360059520,360308896,360558144,360807296,361056352,361305312,361554144,361802880,362051488,362300032,362548448,362796736,363044960,363293056,363541024,363788928,364036704,364284384,364531936,364779392,365026752,365274016,365521152,365768192,366015136,366261952,366508672,366755296,367001792,367248192,367494496,367740704,367986784,368232768,368478656,368724416,368970080,369215648,369461088,369706432,369951680,370196800,370441824,370686752,370931584,371176288,371420896,371665408,371909792,372154080,372398272,372642336,372886304,373130176,373373952,373617600,373861152,374104608,374347936,374591168,374834304,375077312,375320224,375563040,375805760,376048352,376290848,376533248,376775520,377017696,377259776,377501728,377743584,377985344,378227008,378468544,378709984,378951328,379192544,379433664,379674688,379915584,380156416,380397088,380637696,380878176,381118560,381358848,381599040,381839104,382079072,382318912,382558656,382798304,383037856,383277280,383516640,383755840,383994976,384233984,384472896,384711712,384950400,385188992,385427488,385665888,385904160,386142336,386380384,386618368,386856224,387093984,387331616,387569152,387806592,388043936,388281152,388518272,388755296,388992224,389229024,389465728,389702336,389938816,390175200,390411488,390647680,390883744,391119712,391355584,391591328,391826976,392062528,392297984,392533312,392768544,393003680,393238720,393473632,393708448,393943168,394177760,394412256,394646656,394880960,395115136,395349216,395583200,395817088,396050848,396284512,396518080,396751520,396984864,397218112,397451264,397684288,397917248,398150080,398382784,398615424,398847936,399080320,399312640,399544832,399776928,400008928,400240832,400472608,400704288,400935872,401167328,401398720,401629984,401861120,402092192,402323136,402553984,402784736,403015360,403245888,403476320,403706656,403936896,404167008,404397024,404626944,404856736,405086432,405316032,405545536,405774912,406004224,406233408,406462464,406691456,406920320,407149088,407377760,407606336,407834784,408063136,408291392,408519520,408747584,408975520,409203360,409431072,409658720,409886240,410113664,410340992,410568192,410795296,411022304,411249216,411476032,411702720,411929312,412155808,412382176,412608480,412834656,413060736,413286720,413512576,413738336,413964e3,414189568,414415040,414640384,414865632,415090784,415315840,415540800,415765632,415990368,416215008,416439552,416663968,416888288,417112512,417336640,417560672,417784576,418008384,418232096,418455712,418679200,418902624,419125920,419349120,419572192,419795200,420018080,420240864,420463552,420686144,420908608,421130976,421353280,421575424,421797504,422019488,422241344,422463104,422684768,422906336,423127776,423349120,423570400,423791520,424012576,424233536,424454368,424675104,424895744,425116288,425336736,425557056,425777280,425997408,426217440,426437376,426657184,426876928,427096544,427316064,427535488,427754784,427974016,428193120,428412128,428631040,428849856,429068544,429287168,429505664,429724064,429942368,430160576,430378656,430596672,430814560,431032352,431250048,431467616,431685120,431902496,432119808,432336992,432554080,432771040,432987936,433204736,433421408,433637984,433854464,434070848,434287104,434503296,434719360,434935360,435151232,435367008,435582656,435798240,436013696,436229088,436444352,436659520,436874592,437089568,437304416,437519200,437733856,437948416,438162880,438377248,438591520,438805696,439019744,439233728,439447584,439661344,439875008,440088576,440302048,440515392,440728672,440941824,441154880,441367872,441580736,441793472,442006144,442218720,442431168,442643552,442855808,443067968,443280032,443492e3,443703872,443915648,444127296,444338880,444550336,444761696,444972992,445184160,445395232,445606176,445817056,446027840,446238496,446449088,446659552,446869920,447080192,447290400,447500448,447710432,447920320,448130112,448339776,448549376,448758848,448968224,449177536,449386720,449595808,449804800,450013664,450222464,450431168,450639776,450848256,451056640,451264960,451473152,451681248,451889248,452097152,452304960,452512672,452720288,452927808,453135232,453342528,453549760,453756864,453963904,454170816,454377632,454584384,454791008,454997536,455203968,455410304,455616544,455822688,456028704,456234656,456440512,456646240,456851904,457057472,457262912,457468256,457673536,457878688,458083744,458288736,458493600,458698368,458903040,459107616,459312096,459516480,459720768,459924960,460129056,460333056,460536960,460740736,460944448,461148064,461351584,461554976,461758304,461961536,462164640,462367680,462570592,462773440,462976160,463178816,463381344,463583776,463786144,463988384,464190560,464392608,464594560,464796448,464998208,465199872,465401472,465602944,465804320,466005600,466206816,466407904,466608896,466809824,467010624,467211328,467411936,467612480,467812896,468013216,468213440,468413600,468613632,468813568,469013440,469213184,469412832,469612416,469811872,470011232,470210528,470409696,470608800,470807776,471006688,471205472,471404192,471602784,471801312,471999712,472198048,472396288,472594400,472792448,472990400,473188256,473385984,473583648,473781216,473978688,474176064,474373344,474570528,474767616,474964608,475161504,475358336,475555040,475751648,475948192,476144608,476340928,476537184,476733312,476929376,477125344,477321184,477516960,477712640,477908224,478103712,478299104,478494400,478689600,478884704,479079744,479274656,479469504,479664224,479858880,480053408,480247872,480442240,480636512,480830656,481024736,481218752,481412640,481606432,481800128,481993760,482187264,482380704,482574016,482767264,482960416,483153472,483346432,483539296,483732064,483924768,484117344,484309856,484502240,484694560,484886784,485078912,485270944,485462880,485654720,485846464,486038144,486229696,486421184,486612576,486803840,486995040,487186176,487377184,487568096,487758912,487949664,488140320,488330880,488521312,488711712,488901984,489092160,489282240,489472256,489662176,489851968,490041696,490231328,490420896,490610336,490799712,490988960,491178144,491367232,491556224,491745120,491933920,492122656,492311264,492499808,492688256,492876608,493064864,493253056,493441120,493629120,493817024,494004832,494192544,494380160,494567712,494755136,494942496,495129760,495316928,495504e3,495691008,495877888,496064704,496251424,496438048,496624608,496811040,496997408,497183680,497369856,497555936,497741920,497927840,498113632,498299360,498484992,498670560,498856e3,499041376,499226656,499411840,499596928,499781920,499966848,500151680,500336416,500521056,500705600,500890080,501074464,501258752,501442944,501627040,501811072,501995008,502178848,502362592,502546240,502729824,502913312,503096704,50328e4,503463232,503646368,503829408,504012352,504195200,504377984,504560672,504743264,504925760,505108192,505290496,505472736,505654912,505836960,506018944,506200832,506382624,506564320,506745952,506927488,507108928,507290272,507471552,507652736,507833824,508014816,508195744,508376576,508557312,508737952,508918528,509099008,509279392,509459680,509639904,509820032,510000064,51018e4,510359872,510539648,510719328,510898944,511078432,511257856,511437216,511616448,511795616,511974688,512153664,512332576,512511392,512690112,512868768,513047296,513225792,513404160,513582432,513760640,513938784,514116800,514294752,514472608,514650368,514828064,515005664,515183168,515360608,515537952,515715200,515892352,516069440,516246432,516423328,516600160,516776896,516953536,517130112,517306592,517482976,517659264,517835488,518011616,518187680,518363648,518539520,518715296,518891008,519066624,519242144,519417600,519592960,519768256,519943424,520118528,520293568,520468480,520643328,520818112,520992800,521167392,521341888,521516320,521690656,521864896,522039072,522213152,522387168,522561056,522734912,522908640,523082304,523255872,523429376,523602784,523776096,523949312,524122464,524295552,524468512,524641440,524814240,524986976,525159616,525332192,525504640,525677056,525849344,526021568,526193728,526365792,526537760,526709632,526881440,527053152,527224800,527396352,527567840,527739200,527910528,528081728,528252864,528423936,528594880,528765760,528936576,529107296,529277920,529448480,529618944,529789344,529959648,530129856,5303e5,530470048,53064e4,530809888,530979712,531149440,531319072,531488608,531658080,531827488,531996800,532166016,532335168,532504224,532673184,532842080,533010912,533179616,533348288,533516832,533685312,533853728,534022048,534190272,534358432,534526496,534694496,534862400,535030240,535197984,535365632,535533216,535700704,535868128,536035456,536202720,536369888,536536992,536704e3,536870912]);var kr=536870912,It=1073741824,Yt=2147483648,io=3221225472;function Sr(e,t){if(t=t>>>0,t<512)return 2048;let n=(e>>>0<<3)/(t>>>8),r=Math.floor(n)>>>0;return r<=2048?r:2048}function Lt(e,t,n,r){let a=n-e|0,o=r-t|0;return a===0&&o===0?0:a>=0?o>=0?a>o?qn[Sr(o,a)]>>>0:It-1-qn[Sr(a,o)]>>>0:(o=-o,a>o?-qn[Sr(o,a)]>>>0:io+qn[Sr(a,o)]>>>0):(a=-a,o>=0?a>o?Yt-1-qn[Sr(o,a)]>>>0:It+qn[Sr(a,o)]>>>0:(o=-o,a>o?Yt+qn[Sr(o,a)]>>>0:io-1-qn[Sr(a,o)]>>>0))}var al=[0,8,109,220,222,241,149,107,75,248,254,140,16,66,74,21,211,47,80,242,154,27,205,128,161,89,77,36,95,110,85,48,212,140,211,249,22,79,200,50,28,188,52,140,202,120,68,145,62,70,184,190,91,197,152,224,149,104,25,178,252,182,202,182,141,197,4,81,181,242,145,42,39,227,156,198,225,193,219,93,122,175,249,0,175,143,70,239,46,246,163,53,163,109,168,135,2,235,25,92,20,145,138,77,69,166,78,176,173,212,166,113,94,161,41,50,239,49,111,164,70,60,2,37,171,75,136,156,11,56,42,146,138,229,73,146,77,61,98,196,135,106,63,197,195,86,96,203,113,101,170,247,181,113,80,250,108,7,255,237,129,226,79,107,112,166,103,241,24,223,239,120,198,58,60,82,128,3,184,66,143,224,145,224,81,206,163,45,63,90,168,114,59,33,159,95,28,139,123,98,125,196,15,70,194,253,54,14,109,226,71,17,161,93,186,87,244,138,20,52,123,251,26,36,17,46,52,231,232,76,31,221,84,37,216,165,212,106,197,242,98,43,39,175,254,145,190,84,118,222,187,136,120,163,236,249],ha=0,Sa=0,ad=0;function oe(){return Sa=Sa+1&255,ad++,al[Sa]}function I1(){return ha=ha+1&255,al[ha]}function O1(){ha=0,Sa=0}function D1(e,t){ha=e&255,Sa=t&255}function F1(){return{rndIndex:ha,prndIndex:Sa}}var hS=al.length;var bi="STBAR_SIDE";var od="ZWRkZGNjYWNjYmNiYmNkZGRkZGRlZGRkZGFjZGVkZGNhZWViX2BgYWFiYmJiYmJjYmNkYmFhYWFhYV9gYWFjYGFiYmNjZGRjY2NjZGRjY2JiX2JjYmFhYWJkYWBgYWBfYWFiYWJiYmBhYGFhYWFgX2BhYmNgYmJiYmNkY2RkZGRqamppZ2VmZmZmaGhoaWlqagNpampragNnZ2ZnaGhpamhnaGVgYWJiY2dqZ2dnZ2dnZmZlZWVlYWFiYmBkZWVlZWdnaGlpaQNoaAMDaWloZmZlZGRmZWdoZmVkYmJjYmNkZWVmZmZkZGRkYmJhY2JjYWVlZWVmZ2doaWlqagNpampqamppaGdiY2hqaGdnampqagNpampra2poZmUDamppaGZnaGVkY2BkZmhoZ2dnZ2doaGhnZWFiY2RkYWRkYGZnA2dnA2ppAwNnaGhoaGhnZmVkYmRkZWZmZWNiYmJkY2VjY2VmZWRkY2NiY2JjZGRhZGNgZ2hoZ2doampqamkDbWtpZQNpaGZmZmcDaWdoaAMDA2ttamVoawNnZ2poamoDZ2hoZGVlaGVlZmZnZ2cDZ2VkZGVlY2RjYWJiZmdmZGVnaGdoaGhoaGhoAwNoZmZmZWVjY2VlZmZlZGNiYmRlZWVkZGVlZWRkY2RjY2NkZGNmZmZkZmcDZ2doaGgDAwNqA2hjZ2doZ2dnZmdnZ2tqamoDaWoDZGYDamloZWppA2oDaWVgXl5kZGcDZ2dnZwNnZmZnZ2ZkZGJgZGJiY2RoZ2RnZwNqagNoaGhoaGhnZmZlZWVlZGVmZmZlZGFjY2JlZGVmZmVlYmRjY2NkZGRkY2JkZGhmZWdnA2tqamppA2tqampoZ2VmZ2hoAwNnamkDagNqa2pramhmZmcDampqamRlZmFjZGJlZGJnZ2dnZ2dlZGhnZmNgYGBjY2RlZ2dnZ2hnA2poA2hoaGgDaGhnZWVlZWZmZWZmZGRkYWFjZWVlZWZmZGRkZGRkYmRkZGRjZGVnZmdnaGdoagMDamlobWtqaWkDaGhnZWhoZ2ZrampqamttampqagMDaGRragNqZWVjYGBgYGJiYmdnZ2doZwNqZ2dlYmBhY2dlZGVnZ2dnZ2YDa2loZmcDaGdoA2dnZmZjZmVnZmVkZGNkZGVlZWVlZmZmZWRlZWVlZWVkZWRlZGdmZmdnZmhqampqamprbG1qa2sDZWVnZ2dmZmtqamplZ2tta2xtamZlZwNnZ2pmZ2ZjYmJgYmJiZ2dmZQNnaGhqZ2VkYmJiZGRmZmZmZ2dnZgNqaQNoaGNoamlnaGdlZmVlZWVlZWRlZGVjZWVlZmZmZWZjZWNjYmRjY2NlZGZmZmZmZ2dmA2tqampnYwNqamlpaWpoZ2VnZ2dmA2lrA2pqA2tqamtraQNnZ2hpawNoZWBjZGBgYmRnZmVkZ2hoaANnZmJiYWBjZGZmZ2RlZmZmaANqaGZnaGdnaGhnaGdlZmRkZWZmZGVjY2NlZWVmZmVmZmZmY2JjY2JjZGNkZGZnZWZnZ2ZnA2traANqZ2gDaWZlamhoZmhlZWcDaWpoZ2dnA2poZWtpaGZqaQNraGhjX19fZGRlZmdjY2ZnZ2gDZmZlYWRjYmJjZmZmZmdmZGVoA2lnZWZmZmhnaGZoZ2ZmZWZlZmZlY2NlZGRlZWZmZmdnZWVlZGRkY2JjY2NlZmZmZ2ZlZmgDamoDaGZqaWhoZGJkbGpmZ2VlZWdoAwNlZ2oDaGdkZGptA2ZmZ2htbGViYmJjaANqZ2VjY2dnaANqaGZkYmFgX15kZGZkZWZlZGZnaGZlZmRmaGdmZWVlZmVlZWdnZ2VlZGRjYmBiZWVlZWRnZWVjZGRjYmNiYmVlZmVlZmVkZmcDAwNnZGtqA2hoZ2dmZ2hoaGhnA2lrZmYDa2hoaANoZmZqam1ubW1qZWVmZWNjZmhnZmZmZ2hqa2RmZ2RjZWhiYmRkZ2dmZmZmZ2hqaWZlZWZoZ2dnZmVkZmVlZWYDaGVkY2RkY2RlZmZmZmZmZWRjYmJjY2NjZGVnZmZmZmZnaGtrZmZmZ2gDaGdmZWRmZ2hoaGcDA2dmZmZnaANoZ2dlZmdrbG5tbWxmYmNjYmFiZWdnZ2dnZ2lramoDZWRkZGRjY2NkZ2ZmZmZoA2hmaGZlZ2dnZmdmZWVmZmhnZ2hnZWVlZGVlY2RkZmZmZmVkYmNkZGRjY2JiY2VnZ2ZmZmdoA2ZnZmZpamoDaGZpA2dnZ2doA2hnaANoaWlqagNoaGloaGpobG1ta2VkZWJlYmNkY2VmZ2hpamkDZ2dnZGJiZGRmZmZmZmZnaGhoZ2doZ2dnZ2hoaGhmaGdnZ2gDAwNmZGRlY2NkZWZmZWRkY2VkYmNiYmJjYmVnZ2dnZmZoaGhmaGkDaWkDA2gDA2dnAwNoZ2dmZ2hpaWhpaWkDA2lqA2psa2hoamttA2VmZGVlZWZnZmVlZmdpaWpqaGZlZWRmZmVkZmZmZmdmZmZoaQNoZmZnA2hnaGZnA2gDA2lqaWRkZGRlZWVlZWRmZWZmZWRkZWJjZWVlY2VnZmZnZmZmaGcDamgDaGlpampqaGdnZWcDaGZoaGhqaQNpaWttbGtqaWxrAwNoaGdmZWZmZGJkZ2ZnZ2doZ2hqaGpoZWRkZWVlZmZmZmVnaGdnZ2hqa2hpaGhoamoDZ2dnaWtpaWhnZ2RkZWZmZmZnaGhnZGZkZGRjY2RkY2NlZmdlZWdoZ2ZnaGhpaWhpampqaGhoZmdnZmhoZ2hoAwNpA2xrbWxsamlpa2lmaANnZ2VlZmVkZGVnZmdnZmgDaANoaWhmZWVlZWVlZmVnZ2dnZ2hoA2tpagNnaWhoA2tnZmZoamkDaGdnZWVlZmZnZ2ZnaGVlaGRkZGVlZmViY2ZmZmZnZ2hpAwNqamkDaWhqa2tpA2ZlZWhnaGdnaGdoaGkDaGlnA2oDZwNpaWhoaGZnZmVkZGVjZ2dnZ2dmZmZoaAMDZmZlZWVlZWZlZmVmZmZmZ2dnZ2hoaWhoaGhqA2hmaGhoaGhnZ2dlZmdnZ2dnZ2hnZ2VlZmVkY2NkZWViZWJiZ2hnZ2hpamxqA2tqa2oDaGppaGZlZWdnZ2cDaWhnaGhoaWhoZ2dnaQNoaGZoZmVmZ2ZkY2VlZmRmZmVmZ2lmZ2ZmZmZmZmZlZWdoZWRlZmZnaANpZmdnaAMDaGdoZ2gDaGhnZ2dmZ2VmZmdnaGhmaGZmZWVmZWNjZWVlY2JkZWVlaGhnZ2hoamoDA2kDbGpoZ2dnaGdmZ2ZnZmgDaGcDaGkDaWkDaGgDaGhoaANlaGZlZmVlZGZlZ2ZlZWZmaGdoZ2dmZmVlZmdmZmZlZWVlZWZnA2hoaANoA2lpaWhoA2hoaGhmZ2dmZ2dnZwNoZ2doaGZjZmVkZWVkYmRkZ2RlZmdlZmhnaWsDAwMDAwNqampoaGdlZWVnZmVoA2hoZ2doA2ppAwNnZ2gDaGhmaANoZWVlY2RlZmZkZWRlZWZoaGhmZ2dmZmZmZmZmZmZlZmVlaAMDZ2hnZ2gDaQNpZ2dnaAMDA2dmZmVmZ2cDA2hoZ2dmaGZmZGRjY2NlZGNjY2VlZ2VlZWdnZ2VnamgDa2ppaWhoZ2VmZ2hnZ2doZ2dnZ2dnA2hnZmdmZmhoZmdoZ2dlZWVlZWVmZGZlZmZmZmhoaWZnZ2ZmZmZmZWVmZmdmZmZnaGhmaGdnZ2hoaGZnZmdmaGdmZ2dnZmZlZmdoaGhnZ2ZnZWVlZGJiY2NlZWNmZmZmZmdnaGgDAwNoaGlqampqagNnZmdnZ2ZmZ2kDamhnZ2dnaGdmZmdnZ2hnZmZnZ2VlZmVkZWZmZWVlZmZmZ2dnZmZnZmZlZWZlZmdnZ2dmZmdpA2lpZ2ZnZ2hoZmZmZ2dnaGdmZ2ZmZmVmZmdoaGZmZWZlZWRiY2NiYmNkZmZmZWZmZmZnaWpsa2lpamtoA2lqaQNoZmNoaANnaANpaGdoaGoDA2loZ2hnZmhmZ2ZmZmVmZWZlZWRlZWVlZWVlaGdmZmVmZWVmZWVmZ2ZlaGhnZmhoamloZ2gDaQNqaGdmA2ZmaGdmZ2dmZmdnaGdnZ2ZnZ2ZlY2VjY2JiY2RnZGZnZ2dnZ2Vpa2ppAwNpaGpqaWVmagNnZmhnZmdoaANoZmhoaWgDagNoaGdnZ2hoZmZlZWVlZWZmZWRmZWVmZmZoaGhmZmZlZWZmZ2dnZmdnZ2ZmaGdoaGhmaAMDA2kDZ2ZoZ2dnaGdnZmZnZ2ZnZ2dnZ2ZnZmZlY2RjY2NjY2JnZ2dmZmZmZmgDagNnaGhqZmhpZWdqaGdjA2cDZ2doaGgDA2hoagNpaGdnZ2dmaGdmZmVjY2VlZGZoZmVkZGVmZ2dlZmdmZmZlZWZmZmZmZGdnZ2ZnaGhoaANoaAMDaGhnaGdoZmdoZmRmZWhnaGdnZ2dnZmdmY2NlZWVkY2JkZWVmZmVnZ2dlZmZraGRkZ2toaGhoZ2RqA2dmZ2doaGdoA2lqZ2oDaWdnA2loZmZnZ2ZmZWRlZmZjZmZkZWZmZmZoZmZmZmZmZWZmZ2dnZmZnZmZmZ2hnZ2hpaWloAwNoZmdpaWdmZmdoZ2ZmZmdnaGdoaGdnZ2VmZGZmZWNjYmJiZWZnZ2ZmZmRlZmtpZmVnaGhoaGdnZmVlZWhoaGdoaGdoAwMDA2lmA2hoaGZmaGdmZmZlZWVlZGZoZmZlZmZmZmZmZWZlZmVkZWVmZ2VmZmVlZmZoZmhnZmkDAwMDZ2doZmloZmcDZ2doZ2ZnaGhoA2hnaANnZ2dkY2VmaGdlZmdlZmZmZWZnaGlqA2dkZGZoA2poaGhmZ2dmA2gDaGdnaGkDAwNoaGhoA2gDaGdoZmZmZWZnZ2ZmZmdmZ2ZnZ2dnZmYDZmZmZWVmZmdnZmVmZmdnZ2hoaGhoAwMDaGdnZ2lnaWhoZ2hoZ2doZ2hoZ2hnaANoZ2dmZWVkZmZlZGVmZmNlZ2dnZWVoA2lmZmhoZ2lqaANqA2dnZ2hpaANnZmdpaWloA2hnaGgDaANoZ2ZmZ2ZmZmZlZWRmZWhmZWdmaGdnZmhnZmVlZWZmZmZlZmZnZmdnZmdmaWdpaQNoZ2hnaWdoA2doaGhoaGhnZWdoZ2dnZ2dnZmZlZGVlZGRlZWVlZmVkaGRlZmVlZmgDA2kDaWtpaGtqA2cDa2poZ2dnZ2hoaGlqA2doZ2hoA2gDaGlnZWZnZWVmZWZlZmdmZ2hnZ2hmZmZmZmVlZWZlZWVoZ2doZ2hnZ2hoaQMDaWlnZ2cDZ2hnaGhoZ2hnZ2dnZ2dnZ2hoaGZmZGRlZWVlZWRlZGVkZWVmZmZmaGhoaWpsamptbW9vb25tam0FBm5tb21tbm1vbW5sa2xsbm5tbWxsb21tbWtrbG1ub29ta29vbW5ua2psbGlra2tqa2tsa2lubm1ubmxqbW1ta2xsbWxtbW5sbm1vb21tbGtqamptbW1rbWxqa21ra2xrA2ltbWwDamtrbGpqbG1rbW1sbm9tbA==";function id(){let e=atob(od),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function U1(){let e=id(),t=new Uint8Array(4096*2);for(let n=0;n<e.length;n++)t[n*2+0]=e[n],t[n*2+1]=255;return{width:128,height:32,data:t,leftOffset:0,topOffset:0}}function z1(){let e=[];for(let t=33;t<=95;t++)e.push(`STCFN${String(t).padStart(3,"0")}`);return e}function an(e,t,n,r){let a=[],o=n;for(let i of t.toUpperCase()){let s=i.charCodeAt(0);if(s===32){o+=4;continue}if(s<33||s>95){o+=4;continue}let l=`STCFN${String(s).padStart(3,"0")}`,c=e.get(l);c?(a.push({name:l,x:o,y:r}),o+=c.width):o+=4}return a}function cl(e,t){let n=0;for(let r of t.toUpperCase()){let a=r.charCodeAt(0);if(a===32||a<33||a>95){n+=4;continue}let o=e?.get(`STCFN${String(a).padStart(3,"0")}`);n+=o?o.width:8}return n}function ul(){let e=new Set,t=n=>{let r=n;for(let a=0;a<64;a++){if(r===0)return;let o=mt[r];e.add(`${On[o.sprite]}${String.fromCharCode(65+o.frame)}0`),r=o.nextState}};for(let n of it)t(n.upState),t(n.downState),t(n.readyState),t(n.atkState),t(n.flashState),n.flashState&&mt[n.flashState+1]?.sprite===mt[n.flashState].sprite&&t(n.flashState+1);return[...e]}function K1(e){if(e===0)return null;let t=mt[e];return`${On[t.sprite]}${String.fromCharCode(65+t.frame)}0`}var lo=35,xi=5,vi=3,j1=2,cd=3,Y1=vi+j1+cd,il=vi,sl=il+j1,X1=sl+1,ol=X1+1,ll=xi*Y1,H1=ll+1,ud=2*lo,fd=Math.floor(lo/2),B1=1*lo,Z1=1*lo,md=2*lo,W1=20,dd=(()=>{let e=[];for(let t=0;t<xi;t++){for(let n=0;n<vi;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e.push("STFGOD0","STFDEAD0"),e})();function q1(){let e=["STBAR","STARMS","STTPRCNT","STTMINUS","STFB0","STFDEAD0","STFGOD0"];for(let t=0;t<10;t++)e.push(`STTNUM${t}`,`STYSNUM${t}`);for(let t=2;t<=7;t++)e.push(`STGNUM${t}`);for(let t=0;t<6;t++)e.push(`STKEYS${t}`);for(let t=0;t<5;t++){for(let n=0;n<3;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e}var V1=168;function $1(e){let t=Math.max(0,Math.min(Math.trunc(e),100));return Math.min(xi-1,Math.floor((100-t)*xi/101))}function gr(e){return $1(e)*Y1}function so(e,t,n,r,a,o){let i=Math.trunc(t),s=i<0,l=Math.abs(i),c=n;do e.push({name:`${a}${l%10}`,x:c-o,y:r,sid:6}),c-=o,l=Math.floor(l/10);while(l>0);s&&a==="STTNUM"&&e.push({name:"STTMINUS",x:c-8,y:r,sid:6})}function pd(e){return e.health<=0?"STFDEAD0":e.cheatGod||e.powers[0]>0?"STFGOD0":`STFST${$1(e.health)}1`}function Q1(e={}){let t=e.random??I1,n=1,r=0,a=0,o=-1,i=100,s=Array.from({length:9},(h,m)=>m===0||m===1);function l(h){r=0,a=0,o=-1,h?(i=h.health,s=h.weaponOwned.map(Boolean),h.health<=0?n=H1:h.cheatGod||h.powers[0]>0?n=ll:n=gr(h.health)+1):(i=100,s=Array.from({length:9},(m,S)=>S===0||S===1),n=1)}function c(h){let m=t();if(a<10&&h.health<=0&&(a=9,n=H1,r=1),a<9&&h.bonusCount>0){let S=!1;for(let b=0;b<h.weaponOwned.length;b++){let p=!!h.weaponOwned[b];!!s[b]!==p&&(S=!0,s[b]=p)}S&&(a=8,r=ud,n=gr(h.health)+X1)}if(a<8&&h.damageCount>0&&h.attacker&&h.mo&&h.attacker!==h.mo)if(i-h.health>W1)a=8,r=Z1,n=gr(h.health)+sl;else{a=7;let S=Lt(h.mo.x,h.mo.y,h.attacker.x,h.attacker.y),b=h.mo.angle>>>0,p=S-b>>>0,u=p>Yt?-p>>>0:p;r=B1,n=gr(h.health),u<kr?n+=ol:p>Yt?n+=il:n+=il+1}a<7&&h.damageCount>0&&(i-h.health>W1?(a=7,r=Z1,n=gr(h.health)+sl):(a=6,r=B1,n=gr(h.health)+ol)),a<6&&(h.attackDown?o===-1?o=md:--o===0&&(a=5,n=gr(h.health)+ol,r=1,o=1):o=-1),a<5&&(h.cheatGod||h.powers[0]>0)&&(a=4,n=ll,r=1),r===0&&(n=gr(h.health)+(m>>>0)%vi,r=fd,a=0),r--,i=h.health}function f(){return dd[n]??"STFST01"}function d(h,m=1){return hd(h,f(),m)}return{reset:l,tick:c,faceLump:f,build:d}}function hd(e,t,n=1){let r=typeof t=="string"?t:void 0,a=typeof t=="number"?t:n,o=[];for(let d of jc(a,!0,128,32))o.push({name:bi,x:d.x,y:d.y});o.push({name:"STBAR",x:0,y:V1}),o.push({name:"STARMS",x:104,y:V1});let i=Sd(e);i>=0&&so(o,Math.max(0,Math.trunc(e.ammo[i])),44,171,"STTNUM",14),so(o,Math.max(0,Math.trunc(e.health)),90,171,"STTNUM",14),o.push({name:"STTPRCNT",x:90,y:171}),so(o,Math.max(0,Math.trunc(e.armorPoints)),221,171,"STTNUM",14),o.push({name:"STTPRCNT",x:221,y:171});let s=[111,123,135,111,123,135],l=[172,172,172,182,182,182];for(let d=0;d<6;d++){let h=e.weaponOwned[d+1]?"STYSNUM":"STGNUM";o.push({name:`${h}${d+2}`,x:s[d],y:l[d]})}o.push({name:r??pd(e),x:143,y:168});let c=[173,179,191,185];for(let d=0;d<4;d++)so(o,Math.max(0,Math.trunc(e.ammo[d])),288,c[d],"STYSNUM",4),so(o,Math.max(0,Math.trunc(e.maxAmmo[d])),314,c[d],"STYSNUM",4);let f=[171,181,191];for(let d=0;d<3;d++)e.cards[d+3]?o.push({name:`STKEYS${d+3}`,x:239,y:f[d]}):e.cards[d]&&o.push({name:`STKEYS${d}`,x:239,y:f[d]});return o}function Sd(e){let t=it[e.readyWeapon].ammo;return t===dt.am_noammo?-1:t}var J1=["Gamma correction OFF","Gamma correction level 1","Gamma correction level 2","Gamma correction level 3","Gamma correction level 4"],gd=[new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255]),new Uint8Array([2,4,5,7,8,10,11,12,14,15,16,18,19,20,21,23,24,25,26,27,29,30,31,32,33,34,36,37,38,39,40,41,42,44,45,46,47,48,49,50,51,52,54,55,56,57,58,59,60,61,62,63,64,65,66,67,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,163,164,165,166,167,168,169,170,171,172,173,174,175,175,176,177,178,179,180,181,182,183,184,185,186,186,187,188,189,190,191,192,193,194,195,196,196,197,198,199,200,201,202,203,204,205,205,206,207,208,209,210,211,212,213,214,214,215,216,217,218,219,220,221,222,222,223,224,225,226,227,228,229,230,230,231,232,233,234,235,236,237,237,238,239,240,241,242,243,244,245,245,246,247,248,249,250,251,252,252,253,254,255]),new Uint8Array([4,7,9,11,13,15,17,19,21,22,24,26,27,29,30,32,33,35,36,38,39,40,42,43,45,46,47,48,50,51,52,54,55,56,57,59,60,61,62,63,65,66,67,68,69,70,72,73,74,75,76,77,78,79,80,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,133,134,135,136,137,138,139,140,141,142,143,144,144,145,146,147,148,149,150,151,152,153,153,154,155,156,157,158,159,160,160,161,162,163,164,165,166,166,167,168,169,170,171,172,172,173,174,175,176,177,178,178,179,180,181,182,183,183,184,185,186,187,188,188,189,190,191,192,193,193,194,195,196,197,197,198,199,200,201,201,202,203,204,205,206,206,207,208,209,210,210,211,212,213,213,214,215,216,217,217,218,219,220,221,221,222,223,224,224,225,226,227,228,228,229,230,231,231,232,233,234,235,235,236,237,238,238,239,240,241,241,242,243,244,244,245,246,247,247,248,249,250,251,251,252,253,254,254,255]),new Uint8Array([8,12,16,19,22,24,27,29,31,34,36,38,40,41,43,45,47,49,50,52,53,55,57,58,60,61,63,64,65,67,68,70,71,72,74,75,76,77,79,80,81,82,84,85,86,87,88,90,91,92,93,94,95,96,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,160,160,161,162,163,164,165,165,166,167,168,169,169,170,171,172,173,173,174,175,176,176,177,178,179,180,180,181,182,183,183,184,185,186,186,187,188,189,189,190,191,192,192,193,194,195,195,196,197,197,198,199,200,200,201,202,202,203,204,205,205,206,207,207,208,209,210,210,211,212,212,213,214,214,215,216,216,217,218,219,219,220,221,221,222,223,223,224,225,225,226,227,227,228,229,229,230,231,231,232,233,233,234,235,235,236,237,237,238,238,239,240,240,241,242,242,243,244,244,245,246,246,247,247,248,249,249,250,251,251,252,253,253,254,254,255]),new Uint8Array([16,23,28,32,36,39,42,45,48,50,53,55,57,60,62,64,66,68,69,71,73,75,76,78,80,81,83,84,86,87,89,90,92,93,94,96,97,98,100,101,102,103,105,106,107,108,109,110,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,159,160,161,162,163,163,164,165,166,166,167,168,169,169,170,171,172,172,173,174,175,175,176,177,177,178,179,180,180,181,182,182,183,184,184,185,186,187,187,188,189,189,190,191,191,192,193,193,194,195,195,196,196,197,198,198,199,200,200,201,202,202,203,203,204,205,205,206,207,207,208,208,209,210,210,211,211,212,213,213,214,214,215,216,216,217,217,218,219,219,220,220,221,221,222,223,223,224,224,225,225,226,227,227,228,228,229,229,230,230,231,232,232,233,233,234,234,235,235,236,236,237,237,238,239,239,240,240,241,241,242,242,243,243,244,244,245,245,246,246,247,247,248,248,249,249,250,250,251,251,252,252,253,254,254,255,255])];function bd(e,t=0,n=14){let r=Math.min(n,Math.floor(e.length/768)),a=Math.max(0,Math.min(4,Math.round(t))),o=gd[a],i=new Uint8Array(r*256*4);for(let s=0;s<r*256;s++)i[s*4+0]=o[e[s*3+0]],i[s*4+1]=o[e[s*3+1]],i[s*4+2]=o[e[s*3+2]],i[s*4+3]=255;return i}function eu(e,t){let n=t.lump("PLAYPAL"),r=t.lump("COLORMAP");if(n.length<14*256*3)throw new Error(`PLAYPAL too small: ${n.length}`);if(r.length<34*256)throw new Error(`COLORMAP too small: ${r.length}`);let a=e.createTexture({label:"PLAYPAL",size:[256,14],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});function o(s){let l=bd(n,s,14);e.queue.writeTexture({texture:a},l,{bytesPerRow:256*4,rowsPerImage:14},[256,14])}o(0);let i=e.createTexture({label:"COLORMAP",size:[256,34],format:"r8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:i},r.subarray(0,34*256),{bytesPerRow:256,rowsPerImage:34},[256,34]),{paletteTex:a,colormapTex:i,setGamma:o}}var fl=0;var $n=2;var Ht=4,At=32*65536,br=-2147483648,co=2147483647,ga=4*65536,Fn=41*65536;var uo=[],ba=0,_i=0,tu=0,nu=0,ru,au;function ou(e,t){let n=e.blockMap;ba=n.width,_i=n.height,tu=n.originX<<16,nu=n.originY<<16,uo=new Array(ba*_i).fill(null),ru=t.sectorAt,au=t.subSectorAt}function Ir(e){e.flags&O.MF_NOSECTOR||(e.snext&&(e.snext.sprev=e.sprev),e.sprev?e.sprev.snext=e.snext:e.sector&&(e.sector.thingList=e.snext),e.snext=e.sprev=null,e.sector=null),e.flags&O.MF_NOBLOCKMAP||(e.bnext&&(e.bnext.bprev=e.bprev),e.bprev?e.bprev.bnext=e.bnext:e.blockIndex>=0&&(uo[e.blockIndex]=e.bnext),e.bnext=e.bprev=null,e.blockIndex=-1)}function Qn(e){if(e.subSector=au(e.x,e.y),!(e.flags&O.MF_NOSECTOR)){let t=ru(e.x,e.y);e.sector=t,e.sprev=null,e.snext=t.thingList,t.thingList&&(t.thingList.sprev=e),t.thingList=e}if(!(e.flags&O.MF_NOBLOCKMAP)){let t=e.x-tu>>23,n=e.y-nu>>23;if(t>=0&&t<ba&&n>=0&&n<_i){let r=n*ba+t,a=uo[r];e.bprev=null,e.bnext=a,a&&(a.bprev=e),uo[r]=e,e.blockIndex=r}else e.bnext=e.bprev=null,e.blockIndex=-1}}function Tn(e,t,n){if(e<0||t<0||e>=ba||t>=_i)return!0;let r=uo[t*ba+e];for(;r;){let a=r.bnext;if(!n(r))return!1;r=a}return!0}function wn(e,t){return e=Math.abs(e)|0,t=Math.abs(t)|0,e<t?e+t-(e>>1)|0:e+t-(t>>1)|0}function Bt(e,t,n){if(n.dx===0)return e<=n.v1x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.v1y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.v1x|0,a=t-n.v1y|0,o=ae(n.dy>>16,r);return ae(a,n.dx>>16)<o?0:1}function vd(e){return{x:e.v1x,y:e.v1y,dx:e.dx,dy:e.dy}}function yi(e,t,n){if(n.dx===0)return e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,a=t-n.y|0;if((n.dy^n.dx^r^a)&2147483648)return(n.dy^r)&2147483648?1:0;let o=ae(n.dy>>8,r>>8);return ae(a>>8,n.dx>>8)<o?0:1}function lu(e,t){return e===0?1:t===0?0:(t^e)<0?3:2}function Jn(e){if(e.sideNum[1]===-1||!e.frontSector||!e.backSector)return{top:0,bottom:0,range:0,lowFloor:0};let t=e.frontSector,n=e.backSector,r=t.ceilingHeight<n.ceilingHeight?t.ceilingHeight:n.ceilingHeight,a,o;return t.floorHeight>n.floorHeight?(a=t.floorHeight,o=n.floorHeight):(a=n.floorHeight,o=t.floorHeight),{top:r,bottom:a,range:r-a|0,lowFloor:o}}var Xt=0,qt=1,$t=2,Qt=3;function cu(e,t){let n,r;switch(t.slopeType){case 0:n=e[Xt]>t.v1y?1:0,r=e[qt]>t.v1y?1:0,t.dx<0&&(n^=1,r^=1);break;case 1:n=e[Qt]<t.v1x?1:0,r=e[$t]<t.v1x?1:0,t.dy<0&&(n^=1,r^=1);break;case 2:n=Bt(e[$t],e[Xt],t),r=Bt(e[Qt],e[qt],t);break;case 3:n=Bt(e[Qt],e[Xt],t),r=Bt(e[$t],e[qt],t);break;default:return-1}return n===r?n:-1}var Mn=1,fo=2,_d=4,ml=8,dl=128,pl=0,uu=0;function xr(){return++pl}function fu(){pl=0,uu=0}var Ct={x:0,y:0,dx:0,dy:0};function mu(){return Array.from({length:dl},()=>({frac:0,isALine:!1,line:null,thing:null}))}var hl={trace:Ct,intercepts:mu(),count:0,earlyOut:!1},Sl={trace:{x:0,y:0,dx:0,dy:0},intercepts:mu(),count:0,earlyOut:!1},gl,Pi;function du(e){gl=e,Pi=e.source}function pu(e,t){let n=ae(t.dy>>8,e.dx)-ae(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=ae(t.x-e.x>>8,t.dy)+ae(e.y-t.y>>8,t.dx)|0;return ut(r,n)}function hu(e,t){let n=e.trace,r,a;if(n.dx>65536*16||n.dy>65536*16||n.dx<-65536*16||n.dy<-65536*16?(r=yi(t.v1x,t.v1y,n),a=yi(t.v2x,t.v2y,n)):(r=Bt(n.x,n.y,t),a=Bt(n.x+n.dx|0,n.y+n.dy|0,t)),r===a)return!0;let o=vd(t),i=pu(n,o);if(i<0)return!0;if(e.earlyOut&&i<65536&&!t.backSector)return!1;if(e.count<dl){let s=e.intercepts[e.count++];s.frac=i,s.isALine=!0,s.line=t,s.thing=null}return!0}function Su(e,t){let n=e.trace,r=(n.dx^n.dy)>0,a,o,i,s;r?(a=t.x-t.radius|0,o=t.y+t.radius|0,i=t.x+t.radius|0,s=t.y-t.radius|0):(a=t.x-t.radius|0,o=t.y-t.radius|0,i=t.x+t.radius|0,s=t.y+t.radius|0);let l=yi(a,o,n),c=yi(i,s,n);if(l===c)return!0;let f={x:a,y:o,dx:i-a|0,dy:s-o|0},d=pu(n,f);if(d<0)return!0;if(e.count<dl){let h=e.intercepts[e.count++];h.frac=d,h.isALine=!1,h.line=null,h.thing=t}return!0}var yd=e=>hu(hl,e),Pd=e=>Su(hl,e),Ad=e=>hu(Sl,e),Td=e=>Su(Sl,e);function wd(e,t,n){let r=e.count,a=e.intercepts,o=r;for(;o-- >0;){let i=2147483647,s=-1;for(let l=0;l<r;l++)a[l].frac<i&&(i=a[l].frac,s=l);if(i>n||s<0)return!0;if(!t(a[s]))return!1;a[s].frac=2147483647}return!0}function bl(e,t,n,r=pl){for(let a of ws(Pi,e,t)){let o=gl.lines[a];if(o&&o.validCount!==r&&(o.validCount=r,!n(o)))return!1}return!0}function Md(e,t,n,r){for(let a of ws(Pi,e,t)){let o=gl.lines[a];if(o&&o.amValidCount!==r&&(o.amValidCount=r,!n(o)))return!1}return!0}function Un(e,t,n,r,a,o){let i=(a&ml)!==0,s=i?Sl:hl,l=i?++uu:xr();s.earlyOut=(a&_d)!==0,s.count=0;let c=Pi.blockMap,f=c.originX<<16,d=c.originY<<16;(e-f&8388607)===0&&(e=e+65536|0),(t-d&8388607)===0&&(t=t+65536|0),s.trace.x=e,s.trace.y=t,s.trace.dx=n-e|0,s.trace.dy=r-t|0,e=e-f|0,t=t-d|0;let h=e>>23,m=t>>23;n=n-f|0,r=r-d|0;let S=n>>23,b=r>>23,p,u,g,x,v;S>h?(p=1,g=65536-(e>>7&65535),v=ut(r-t|0,Math.abs(n-e)|0)):S<h?(p=-1,g=e>>7&65535,v=ut(r-t|0,Math.abs(n-e)|0)):(p=0,g=65536,v=256*65536);let T=(t>>7)+ae(g,v)|0;b>m?(u=1,g=65536-(t>>7&65535),x=ut(n-e|0,Math.abs(r-t)|0)):b<m?(u=-1,g=t>>7&65535,x=ut(n-e|0,Math.abs(r-t)|0)):(u=0,g=65536,x=256*65536);let R=(e>>7)+ae(g,x)|0,P=h,w=m;for(let y=0;y<64;y++){if(a&Mn){if(i){if(!Md(P,w,Ad,l))return!1}else if(!bl(P,w,yd,l))return!1}if(a&fo&&!Tn(P,w,i?Td:Pd))return!1;if(P===S&&w===b)break;T>>16===w?(T=T+v|0,P+=p):R>>16===P&&(R=R+x|0,w+=u)}return wd(s,o,65536)}function gu(e){fu();let t=e.sectors.map((s,l)=>({floorHeight:s.floorHeight<<16,ceilingHeight:s.ceilingHeight<<16,floorPic:s.floorPic,ceilingPic:s.ceilingPic,lightLevel:s.lightLevel,special:s.special,tag:s.tag,index:l,thingList:null,specialData:null,soundX:0,soundY:0,soundOrg:{x:0,y:0},soundTarget:null,soundTraversed:0,validCount:0,blockBox:[0,0,0,0],lineIndices:[]})),n=e.lineDefs.map((s,l)=>{let c=e.vertexes[s.v1],f=e.vertexes[s.v2],d=c.x<<16,h=c.y<<16,m=f.x<<16,S=f.y<<16,b=m-d|0,p=S-h|0,u=[0,0,0,0];u[Xt]=Math.max(h,S),u[qt]=Math.min(h,S),u[$t]=Math.min(d,m),u[Qt]=Math.max(d,m);let g=s.sideNum[0]>=0?e.sideDefs[s.sideNum[0]]:void 0,x=s.sideNum[1]>=0?e.sideDefs[s.sideNum[1]]:void 0;return{index:l,v1x:d,v1y:h,v2x:m,v2y:S,dx:b,dy:p,flags:s.flags,special:s.special,tag:s.tag,sideNum:[s.sideNum[0],s.sideNum[1]],bbox:u,slopeType:lu(b,p),frontSector:g?t[g.sector]??null:null,backSector:x?t[x.sector]??null:null,validCount:0,amValidCount:0,seen:!1}});for(let s=0;s<n.length;s++){let l=n[s];l.frontSector&&l.frontSector.lineIndices.push(s),l.backSector&&l.backSector!==l.frontSector&&l.backSector.lineIndices.push(s)}let r=e.blockMap,a=r.originX<<16,o=r.originY<<16;for(let s of t){let l=-1/0,c=1/0,f=1/0,d=-1/0;for(let m of s.lineIndices){let S=n[m];l=Math.max(l,S.v1y,S.v2y),c=Math.min(c,S.v1y,S.v2y),f=Math.min(f,S.v1x,S.v2x),d=Math.max(d,S.v1x,S.v2x)}Number.isFinite(l)||(l=c=f=d=0),s.soundX=(f+d)/2|0,s.soundY=(l+c)/2|0,s.soundOrg.x=s.soundX,s.soundOrg.y=s.soundY;let h=(m,S)=>m<0?0:m>=S?S-1:m;s.blockBox[Xt]=h(l-o+At>>23,r.height),s.blockBox[qt]=h(c-o-At>>23,r.height),s.blockBox[Qt]=h(d-a+At>>23,r.width),s.blockBox[$t]=h(f-a-At>>23,r.width)}let i=e.nodes.map(s=>({x:s.x<<16,y:s.y<<16,dx:s.dx<<16,dy:s.dy<<16,children:[s.children[0],s.children[1]]}));return{sectors:t,lines:n,nodes:i,source:e}}var vr=[],xl=!1;function bu(){vr=[],xl=!1}function ft(e){vr.push(e)}function En(e){e.removed=!0}function xu(){xl=!0;for(let t=0;t<vr.length;t++){let n=vr[t];n.removed||n.tick&&n.tick()}xl=!1;let e=!1;for(let t of vr)if(t.removed){e=!0;break}e&&(vr=vr.filter(t=>!t.removed))}function va(){return vr}var _u=new Map,vu=new Set;function yu(e){for(let[t,n]of Object.entries(e))_u.set(t,n)}function Pu(e,t){let n=_u.get(e);return n?(n(t),!0):(vu.has(e)||(vu.add(e),console.warn(`action ${e}() not implemented \u2014 state will animate but do nothing`)),!1)}var Au=32768,Ed=4,Or;function Mu(e){Or=e}var Ln={x:0,y:0,dx:0,dy:0},_l=0,yl=0,mo=0,Ai=0,Ti=0;function _a(e,t,n){if(n.dx===0)return e===n.x?2:e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return e===n.y?2:t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,a=t-n.y|0,o=Math.imul(n.dy>>16,r>>16),i=Math.imul(a>>16,n.dx>>16);return i<o?0:o===i?2:1}function Ld(e,t){let n=ae(t.dy>>8,e.dx)-ae(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=ae(t.x-e.x>>8,t.dy)+ae(e.y-t.y>>8,t.dx)|0;return ut(r,n)}function Tu(e,t){let n=Or.source,r=n.subSectors[e];if(!r)return!0;for(let a=0;a<r.numSegs;a++){let o=n.segs[r.firstSeg+a];if(!o)continue;let i=Or.lines[o.lineDef];if(!i||i.validCount===t)continue;i.validCount=t;let s=_a(i.v1x,i.v1y,Ln),l=_a(i.v2x,i.v2y,Ln);if(s===l)continue;let c={x:i.v1x,y:i.v1y,dx:i.dx,dy:i.dy};if(s=_a(Ln.x,Ln.y,c),l=_a(_l,yl,c),s===l)continue;if(!(i.flags&Ed))return!1;let f=i.frontSector,d=i.backSector;if(!f||!d)return!1;if(f.floorHeight===d.floorHeight&&f.ceilingHeight===d.ceilingHeight)continue;let h=f.ceilingHeight<d.ceilingHeight?f.ceilingHeight:d.ceilingHeight,m=f.floorHeight>d.floorHeight?f.floorHeight:d.floorHeight;if(m>=h)return!1;let S=Ld(Ln,c);if(f.floorHeight!==d.floorHeight){let b=ut(m-mo|0,S);b>Ti&&(Ti=b)}if(f.ceilingHeight!==d.ceilingHeight){let b=ut(h-mo|0,S);b<Ai&&(Ai=b)}if(Ai<=Ti)return!1}return!0}function vl(e,t){if(e&Au)return Tu(e===-1?0:e&~Au,t);let n=Or.nodes[e];if(!n)return!0;let r=_a(Ln.x,Ln.y,n);return r===2&&(r=0),vl(n.children[r],t)?r===_a(_l,yl,n)?!0:vl(n.children[r^1],t):!1}function Cn(e,t){let n=Or.source,r=wu(e),a=wu(t),o=r*Or.sectors.length+a,i=o>>3,s=1<<(o&7);if(n.reject.length>i&&n.reject[i]&s)return!1;let l=xr();return mo=e.z+e.height-(e.height>>2)|0,Ai=t.z+t.height-mo|0,Ti=t.z-mo|0,Ln.x=e.x,Ln.y=e.y,_l=t.x,yl=t.y,Ln.dx=t.x-e.x|0,Ln.dy=t.y-e.y|0,vl(Or.nodes.length-1,l)}function wu(e){return e.sector?e.sector.index:0}var Cd=4,Nd=64,ya=0,Cu=1,Nu=2,Ru=3,ku=4,Iu=5,Ou=6,wi=7,Jt=8,Du=4,Fu=64*65536,Pa=2048*65536,Uu=[65536,47e3,0,-47e3,-65536,-47e3,0,47e3],Gu=[0,47e3,65536,47e3,0,-47e3,-65536,-47e3],Rd=[ku,Iu,Ou,wi,ya,Cu,Nu,Ru,Jt],kd=[Ru,Cu,Iu,wi],Te;function Hu(e){Te=e}function Bu(e,t){let n=0,r=e.lastLook-1&3,a=Te.players();for(;;e.lastLook=e.lastLook+1&3){if(!a[e.lastLook])continue;if(n++===2||e.lastLook===r)return!1;let o=a[e.lastLook];if(!(o.health<=0)&&o.mo&&Cn(e,o.mo)){if(!t){let i=Lt(e.x,e.y,o.mo.x,o.mo.y)-e.angle>>>0;if(i>It&&i<io&&wn(o.mo.x-e.x,o.mo.y-e.y)>Fu)continue}return e.target=o.mo,!0}}}var Zu=null;function Al(e,t,n){if(e.validCount===n&&e.soundTraversed<=t+1)return;e.validCount=n,e.soundTraversed=t+1,e.soundTarget=Zu;let r=Te.lines();for(let a of e.lineIndices){let o=r[a];if(!(o.flags&Cd)||Jn(o).range<=0)continue;let i=o.frontSector===e?o.backSector:o.frontSector;i&&(o.flags&Nd?t||Al(i,1,n):Al(i,t,n))}}function Wu(e,t){Zu=e;let n=xr();t.sector&&Al(t.sector,0,n)}function Vu(e){e.threshold=0;let t=e.sector?.soundTarget??null,n=!1;if(t&&t.flags&O.MF_SHOOTABLE&&(e.target=t,n=e.flags&O.MF_AMBUSH?Cn(e,t):!0),!n&&!Bu(e,!1))return;let r=_e[e.type].seeSound,a=r;switch(r){case"sfx_posit1":case"sfx_posit2":case"sfx_posit3":a="sfx_posit"+(1+oe()%3);break;case"sfx_bgsit1":case"sfx_bgsit2":a="sfx_bgsit"+(1+oe()%2);break;default:break}if(r!=="sfx_None"){let o=e.type===V.MT_SPIDER||e.type===V.MT_CYBORG;I(o?null:e,a)}Id?.(e),Qe(e,_e[e.type].seeState)}var Id=null;function Ta(e){if(!e.target)return!1;let t=e.target;return wn(t.x-e.x,t.y-e.y)>=Fu-20*65536+t.radius?!1:Cn(e,t)}function Od(e){if(!e.target||!Cn(e,e.target))return!1;if(e.flags&O.MF_JUSTHIT)return e.flags&=~O.MF_JUSTHIT,!0;if(e.reactionTime)return!1;let t=wn(e.x-e.target.x,e.y-e.target.y)-64*65536|0;if(_e[e.type].meleeState===0&&(t-=128*65536),t>>=16,e.type===V.MT_VILE&&t>896)return!1;if(e.type===V.MT_UNDEAD){if(t<196)return!1;t>>=1}return(e.type===V.MT_CYBORG||e.type===V.MT_SPIDER||e.type===V.MT_SKULL)&&(t>>=1),t>200&&(t=200),e.type===V.MT_CYBORG&&t>160&&(t=160),oe()>=t}function zu(e){if(e.moveDir===Jt)return!1;if(e.moveDir>=8)throw new Error("bad moveDir");let t=_e[e.type].speed,n=e.x+t*Uu[e.moveDir]|0,r=e.y+t*Gu[e.moveDir]|0;if(!Te.tryMove(e,n,r)){if(e.flags&O.MF_FLOAT&&Te.floatOk?.())return e.z<(Te.tmFloorZ?.()??e.z)?e.z=e.z+ga|0:e.z=e.z-ga|0,e.flags|=O.MF_INFLOAT,!0;let a=Te.takeSpecHits();if(a.length===0)return!1;e.moveDir=Jt;let o=!1;for(let i=a.length-1;i>=0;i--)Te.useSpecialLine(e,a[i].lineIndex,0)&&(o=!0);return o}return e.flags&=~O.MF_INFLOAT,e.flags&O.MF_FLOAT||(e.z=e.floorZ),!0}function Dr(e){return zu(e)?(e.moveCount=oe()&15,!0):!1}function Eu(e){if(!e.target)return;let t=e.moveDir,n=Rd[t],r=e.target.x-e.x|0,a=e.target.y-e.y|0,o=[0,0,0];if(r>10*65536?o[1]=ya:r<-10*65536?o[1]=ku:o[1]=Jt,a<-10*65536?o[2]=Ou:a>10*65536?o[2]=Nu:o[2]=Jt,!(o[1]!==Jt&&o[2]!==Jt&&(e.moveDir=kd[((a<0?1:0)<<1)+(r>0?1:0)],e.moveDir!==n&&Dr(e)))){if(oe()>200||Math.abs(a)>Math.abs(r)){let i=o[1];o[1]=o[2],o[2]=i}if(o[1]===n&&(o[1]=Jt),o[2]===n&&(o[2]=Jt),!(o[1]!==Jt&&(e.moveDir=o[1],Dr(e)))&&!(o[2]!==Jt&&(e.moveDir=o[2],Dr(e)))&&!(t!==Jt&&(e.moveDir=t,Dr(e)))){if(oe()&1){for(let i=ya;i<=wi;i++)if(i!==n&&(e.moveDir=i,Dr(e)))return}else for(let i=wi;i!==ya-1;i--)if(i!==n&&(e.moveDir=i,Dr(e)))return;n!==Jt&&(e.moveDir=n,Dr(e))||(e.moveDir=Jt)}}}function vt(e){e.target&&(e.flags&=~O.MF_AMBUSH,e.angle=Lt(e.x,e.y,e.target.x,e.target.y),e.target.flags&O.MF_SHADOW&&(e.angle=e.angle+(oe()-oe()<<21)>>>0))}function Ku(e){if(!e.target)return;vt(e),I(e,"sfx_pistol");let t=e.angle,n=Te.aimLineAttack(e,t,Pa),r=oe()-oe()<<20|0,a=(oe()%5+1)*3;Te.lineAttack(e,t+r>>>0,Pa,n,a)}function ju(e){if(!e.target)return;I(e,"sfx_shotgn"),vt(e);let t=e.angle,n=Te.aimLineAttack(e,t,Pa);for(let r=0;r<3;r++){let a=t+(oe()-oe()<<20)>>>0,o=(oe()%5+1)*3;Te.lineAttack(e,a,Pa,n,o)}}function Yu(e){if(e.target){if(vt(e),Ta(e)){I(e,"sfx_claw");let t=(oe()%8+1)*3;Te.damageMobj(e.target,e,e,t);return}Te.spawnMissile(e,e.target,V.MT_TROOPSHOT)}}function Xu(e){if(e.target&&(vt(e),Ta(e))){let t=(oe()%10+1)*4;Te.damageMobj(e.target,e,e,t)}}function qu(e){if(e.target){if(vt(e),Ta(e)){let t=(oe()%6+1)*10;Te.damageMobj(e.target,e,e,t);return}Te.spawnMissile(e,e.target,V.MT_HEADSHOT)}}function $u(e){e.target&&(vt(e),Te.spawnMissile(e,e.target,V.MT_ROCKET))}function Qu(e){if(e.target){if(Ta(e)){I(e,"sfx_claw");let t=(oe()%8+1)*10;Te.damageMobj(e.target,e,e,t);return}Te.spawnMissile(e,e.target,V.MT_BRUISERSHOT)}}function Ju(e){if(!e.target)return;vt(e),e.z=e.z+16*65536|0;let t=Te.spawnMissile(e,e.target,V.MT_TRACER);e.z=e.z-16*65536|0,t.x=t.x+t.momx|0,t.y=t.y+t.momy|0,t.tracer=e.target}var Lu=201326592;function e2(e){if(Te.gameTic()&3)return;Te.spawnPuff(e.x,e.y,e.z,!1);let t=Te.spawnMobj(e.x-e.momx|0,e.y-e.momy|0,e.z,V.MT_SMOKE);t.momz=65536,t.tics-=oe()&3,t.tics<1&&(t.tics=1);let n=e.tracer;if(!n||n.health<=0)return;let r=Lt(e.x,e.y,n.x,n.y);r!==e.angle&&(r-e.angle>>>0>2147483648?(e.angle=e.angle-Lu>>>0,r-e.angle>>>0<2147483648&&(e.angle=r)):(e.angle=e.angle+Lu>>>0,r-e.angle>>>0>2147483648&&(e.angle=r)));let a=e.angle>>>19&8191,o=_e[e.type].speed;e.momx=ae(o,st[a]),e.momy=ae(o,at[a]);let i=wn(n.x-e.x,n.y-e.y);i=i/o|0,i<1&&(i=1),((n.z+40*65536-e.z)/i|0)<e.momz?e.momz=e.momz-65536/8|0:e.momz=e.momz+65536/8|0}function t2(e){e.target&&(vt(e),I(e,"sfx_skeswg"))}function n2(e){if(e.target&&(vt(e),Ta(e))){let t=(oe()%10+1)*6;I(e,"sfx_skepch"),Te.damageMobj(e.target,e,e,t)}}function r2(e){vt(e),I(e,"sfx_manatk")}var Aa=It/8;function a2(e){if(!e.target)return;vt(e),e.angle=e.angle+Aa>>>0,Te.spawnMissile(e,e.target,V.MT_FATSHOT);let t=Te.spawnMissile(e,e.target,V.MT_FATSHOT);t.angle=t.angle+Aa>>>0;let n=t.angle>>>19&8191,r=_e[t.type].speed;t.momx=ae(r,st[n]),t.momy=ae(r,at[n])}function o2(e){if(!e.target)return;vt(e),e.angle=e.angle-Aa>>>0,Te.spawnMissile(e,e.target,V.MT_FATSHOT);let t=Te.spawnMissile(e,e.target,V.MT_FATSHOT);t.angle=t.angle-Aa*2>>>0;let n=t.angle>>>19&8191,r=_e[t.type].speed;t.momx=ae(r,st[n]),t.momy=ae(r,at[n])}function i2(e){if(!e.target)return;vt(e);let t=Te.spawnMissile(e,e.target,V.MT_FATSHOT);t.angle=t.angle-Aa/2>>>0;let n=t.angle>>>19&8191,r=_e[t.type].speed;t.momx=ae(r,st[n]),t.momy=ae(r,at[n]),t=Te.spawnMissile(e,e.target,V.MT_FATSHOT),t.angle=t.angle+Aa/2>>>0,n=t.angle>>>19&8191,r=_e[t.type].speed,t.momx=ae(r,st[n]),t.momy=ae(r,at[n])}var Pl=20*65536;function Tl(e){if(!e.target)return;let t=e.target;e.flags|=O.MF_SKULLFLY,I(e,_e[e.type].attackSound),vt(e);let n=e.angle>>>19&8191;e.momx=ae(Pl,st[n]),e.momy=ae(Pl,at[n]);let r=wn(t.x-e.x,t.y-e.y);r=r/Pl|0,r<1&&(r=1),e.momz=(t.z+(t.height>>1)-e.z)/r|0}function s2(e){if(!e.target)return;I(e,"sfx_shotgn"),vt(e);let t=e.angle,n=Te.aimLineAttack(e,t,Pa),r=t+(oe()-oe()<<20)>>>0,a=(oe()%5+1)*3;Te.lineAttack(e,r,Pa,n,a)}function l2(e){vt(e),!(oe()<40)&&(!e.target||e.target.health<=0||!Cn(e,e.target))&&Qe(e,_e[e.type].seeState)}function c2(e){vt(e),!(oe()<10)&&(!e.target||e.target.health<=0||!Cn(e,e.target))&&Qe(e,_e[e.type].seeState)}function u2(e){e.target&&(vt(e),Te.spawnMissile(e,e.target,V.MT_ARACHPLAZ))}function f2(e){Te.radiusAttack(e,e.target,128)}function m2(e){let t=Te.commercial?.()&&e.health<-50?"sfx_pdiehi":"sfx_pldeth";I(e,t)}function d2(e){I(e,"sfx_metal"),wa(e)}function p2(e){I(e,"sfx_bspwlk"),wa(e)}function h2(e){I(e,"sfx_hoof"),wa(e)}function S2(e){Te.bossDeath?.(e)}function g2(e){Mi(e),Te.keenDie?.(e)}function b2(e){I(e,"sfx_vilatk")}function x2(e){I(e,"sfx_flamst"),po(e)}function v2(e){I(e,"sfx_flame"),po(e)}function po(e){let t=e.tracer;if(!t||!e.target||!Cn(e.target,t))return;let n=t.angle>>>19&8191;Te.unsetThingPosition(e),e.x=t.x+ae(24*65536,st[n])|0,e.y=t.y+ae(24*65536,at[n])|0,e.z=t.z,Te.setThingPosition(e)}function _2(e){if(!e.target)return;vt(e);let t=Te.spawnMobj(e.target.x,e.target.y,e.target.z,V.MT_FIRE);e.tracer=t,t.target=e,t.tracer=e.target,po(t)}function y2(e){if(!e.target||(vt(e),!Cn(e,e.target)))return;I(e,"sfx_barexp"),Te.damageMobj(e.target,e,e,20),e.target.momz=1e3*65536/_e[e.target.type].mass|0;let t=e.tracer;if(!t)return;let n=e.angle>>>19&8191;t.x=e.target.x-ae(24*65536,st[n])|0,t.y=e.target.y-ae(24*65536,at[n])|0,Te.radiusAttack(t,e,70)}function P2(e){if(e.moveDir!==Jt&&Te.checkPosition&&Te.blockMapOrigin){let t=Te.checkPosition,n=Te.blockThingsIterator??Tn,{x:r,y:a}=Te.blockMapOrigin(),o=e.x+_e[e.type].speed*Uu[e.moveDir]|0,i=e.y+_e[e.type].speed*Gu[e.moveDir]|0,s=o-r-At*2>>23,l=o-r+At*2>>23,c=i-a-At*2>>23,f=i-a+At*2>>23,d=null,h=m=>{if(!(m.flags&O.MF_CORPSE)||m.tics!==-1)return!0;let S=_e[m.type];if(S.raiseState===qe.S_NULL)return!0;let b=S.radius+_e[V.MT_VILE].radius|0;if(Math.abs(m.x-o)>b||Math.abs(m.y-i)>b)return!0;d=m,d.momx=d.momy=0,d.height<<=2;let p=t(d,d.x,d.y);return d.height>>=2,!p};for(let m=s;m<=l;m++)for(let S=c;S<=f;S++)if(!n(m,S,h)&&d){let b=d,p=e.target;e.target=b,vt(e),e.target=p,Qe(e,qe.S_VILE_HEAL1),I(b,"sfx_slop");let u=_e[b.type];Qe(b,u.raiseState),b.height<<=2,b.flags=u.flags,b.health=u.spawnHealth,b.target=null;return}}wa(e)}function A2(e,t,n){if(n()>20)return;let r=t>>>19&8191,a=4*65536+(3*(_e[e.type].radius+_e[V.MT_SKULL].radius)/2|0)|0,o=e.x+ae(a,st[r])|0,i=e.y+ae(a,at[r])|0,s=e.z+8*65536|0,l=Te.spawnMobj(o,i,s,V.MT_SKULL);if(!Te.tryMove(l,l.x,l.y)){Te.damageMobj(l,e,e,1e4);return}l.target=e.target,Tl(l)}function T2(e){e.target&&(vt(e),Te.painShootSkull?.(e,e.angle))}function w2(e){Mi(e),Te.painShootSkull?.(e,e.angle+It>>>0),Te.painShootSkull?.(e,e.angle+Yt>>>0),Te.painShootSkull?.(e,e.angle+io>>>0)}function M2(e){}function E2(e){}function L2(e){}function C2(e){}function N2(e){}function R2(e){}function k2(e){}function I2(e){}function Mi(e){e.flags&=~O.MF_SOLID}function O2(e){let t=_e[e.type].deathSound,n=t;switch(t){case"sfx_None":case"0":return;case"sfx_podth1":case"sfx_podth2":case"sfx_podth3":n="sfx_podth"+(1+oe()%3);break;case"sfx_bgdth1":case"sfx_bgdth2":n="sfx_bgdth"+(1+oe()%2);break;default:break}let r=e.type===V.MT_SPIDER||e.type===V.MT_CYBORG;I(r?null:e,n)}function D2(e){I(e,"sfx_slop")}function F2(e){let t=_e[e.type].painSound;t!=="sfx_None"&&I(e,t)}function wa(e){if(e.reactionTime&&e.reactionTime--,e.threshold&&(!e.target||e.target.health<=0?e.threshold=0:e.threshold--),e.moveDir<8){e.angle=(e.angle&7<<29)>>>0;let a=e.angle-(e.moveDir<<29)|0;a>0?e.angle=e.angle-It/2>>>0:a<0&&(e.angle=e.angle+It/2>>>0)}if(!e.target||!(e.target.flags&O.MF_SHOOTABLE)){if(Bu(e,!0))return;Qe(e,_e[e.type].spawnState);return}let t=Te.skill?.()??$n,n=Te.fastMonsters?.()??t===Ht;if(e.flags&O.MF_JUSTATTACKED){e.flags&=~O.MF_JUSTATTACKED,t!==Ht&&!n&&Eu(e);return}let r=_e[e.type];if(r.meleeState&&Ta(e)){r.attackSound!=="sfx_None"&&I(e,r.attackSound),Qe(e,r.meleeState);return}if(r.missileState&&(t>=Ht||n||!e.moveCount)&&Od(e)){Qe(e,r.missileState),e.flags|=O.MF_JUSTATTACKED;return}(--e.moveCount<0||!zu(e))&&Eu(e),r.activeSound!=="sfx_None"&&oe()<3&&I(e,r.activeSound)}var wl=21,Li=0,Ci=wl-1,er=10,Ml=40,Fd=8,Ud=2*Math.PI/65536,Gd=75,Ei=Gd*Math.PI/180,U2=200;function Fr(e){let t=Math.round(e);return t<Li?Li:t>Ci?Ci:t}function El(e){let t=Fr(e);return Ml*Math.pow(10,(t-er)/10)}function G2(e){return`${(El(e)/Ml).toFixed(1)}X`}function Ll(e){return`${(El(e)/Ml).toFixed(1)}\xD7`}function Ur(e){return Number.isFinite(e)?e<-Ei?-Ei:e>Ei?Ei:e:0}function Gr(e){return e===0?0:Math.round(Math.tan(Ur(e))*65536)|0}var Ni=class{_sensitivity=er;_mouseMove=!0;_verticalLook=!1;_invertY=!1;turnAccum=0;forwardAccum=0;pitchAccum=0;get sensitivity(){return this._sensitivity}get factor(){return El(this._sensitivity)}get mouseMove(){return this._mouseMove}get verticalLook(){return this._verticalLook}get invertY(){return this._invertY}get yAxisMode(){return this._verticalLook?"look":this._mouseMove?"move":"off"}setSensitivity(t){this._sensitivity=Fr(t)}setMouseMove(t){this._mouseMove=t,t&&(this._verticalLook=!1),this.forwardAccum=0,this.pitchAccum=0}setVerticalLook(t){this._verticalLook=t,t&&(this._mouseMove=!1),this.forwardAccum=0,this.pitchAccum=0}setInvertY(t){this._invertY=t}onMouseMove(t,n){if(Math.abs(t)>U2||Math.abs(n)>U2)return;let r=this.factor;if(this.turnAccum-=t*r,this._verticalLook){let a=this._invertY?1:-1;this.pitchAccum+=n*a*r*Ud}else this._mouseMove&&(this.forwardAccum-=n*(r/Fd))}clearAccumulators(){this.turnAccum=0,this.forwardAccum=0,this.pitchAccum=0}drainTic(t){let n=Math.round(this.turnAccum)||0,r=Math.max(-32768,Math.min(32767,n))||0;this.turnAccum=n===r?this.turnAccum-r:0;let a=0;if(this._mouseMove){let i=Math.round(this.forwardAccum)||0;a=Math.max(-t,Math.min(t,i))||0,this.forwardAccum=i===a?this.forwardAccum-a:0}else this.forwardAccum=0;let o=this._verticalLook?this.pitchAccum:0;return this.pitchAccum=0,{angleTurn:r,forwardMove:a,pitchDelta:o}}};var Cl=65536,Gn=30*65536,Ri=4096,H2=59392,B2=0,Zt;function Z2(e){Zt=e}var Nl=new WeakMap;function Qe(e,t){do{if(t===B2)return e.state=B2,tr(e),!1;let n=mt[t];if(e.state=t,e.tics=n.tics,e.sprite=n.sprite,e.frame=n.frame,n.action&&(Pu(n.action,e),e.removed))return!1;t=n.nextState}while(e.tics===0);return!0}function Ot(e,t,n,r){let a=_e[r],o=mt[a.spawnState],i=a.flags,s={x:e,y:t,z:0,angle:0,momx:0,momy:0,momz:0,radius:a.radius,height:a.height,floorZ:0,ceilingZ:0,type:r,state:a.spawnState,tics:o.tics,sprite:o.sprite,frame:o.frame,flags:i,health:a.spawnHealth,subSector:0,player:null,removed:!1,bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1,target:null,tracer:null,lastLook:0,reactionTime:(Zt.skill?.()??$n)===Ht?0:a.reactionTime,threshold:0,moveDir:ya,moveCount:0,spawnPoint:{x:0,y:0,angle:0,type:0,options:0}};s.lastLook=oe()%Du,Qn(s);let l=Zt.sectorAt(e,t);s.floorZ=l.floorHeight,s.ceilingZ=l.ceilingHeight,n===br?s.z=s.floorZ:n===co?s.z=s.ceilingZ-a.height|0:s.z=n;let c={removed:!1,tick:()=>V2(s),save:{kind:"mobj",data:s},mobj:s};return Nl.set(s,c),ft(c),s}function W2(e){let t={removed:!1,tick:()=>V2(e),save:{kind:"mobj",data:e},mobj:e};Nl.set(e,t),ft(t)}function tr(e){Ir(e),$c(e),e.removed=!0;let t=Nl.get(e);t&&En(t)}function Hd(e){if(e.momx===0&&e.momy===0){e.flags&O.MF_SKULLFLY&&(e.flags&=~O.MF_SKULLFLY,e.momx=e.momy=e.momz=0,Qe(e,_e[e.type].spawnState));return}let t=e.player;e.momx>Gn?e.momx=Gn:e.momx<-Gn&&(e.momx=-Gn),e.momy>Gn?e.momy=Gn:e.momy<-Gn&&(e.momy=-Gn);let n=e.momx,r=e.momy;do{let a,o;if(n>Gn/2||r>Gn/2?(a=e.x+(n/2|0)|0,o=e.y+(r/2|0)|0,n>>=1,r>>=1):(a=e.x+n|0,o=e.y+r|0,n=r=0),!Zt.tryMove(e,a,o))if(e.player)Zt.slideMove(e);else if(e.flags&O.MF_MISSILE){if(Zt.ceilingLine?.()?.backSector?.ceilingPic==="F_SKY1"){tr(e);return}Zt.explodeMissile(e);return}else e.momx=0,e.momy=0}while(n!==0||r!==0);e.flags&(O.MF_MISSILE|O.MF_SKULLFLY)||e.z>e.floorZ||e.flags&O.MF_CORPSE&&(e.momx>65536/4||e.momx<-65536/4||e.momy>65536/4||e.momy<-65536/4)&&e.floorZ!==Zt.sectorAt(e.x,e.y).floorHeight||(e.momx>-Ri&&e.momx<Ri&&e.momy>-Ri&&e.momy<Ri&&(!t||t.cmd.forwardMove===0&&t.cmd.sideMove===0)?(t&&e.state-qe.S_PLAY_RUN1>>>0<4&&Qe(e,qe.S_PLAY),e.momx=0,e.momy=0):(e.momx=ae(e.momx,H2),e.momy=ae(e.momy,H2)))}function Bd(e){if(e.player&&e.z<e.floorZ&&(e.player.viewHeight-=e.floorZ-e.z|0,e.player.deltaViewHeight=Fn-e.player.viewHeight>>3),e.z=e.z+e.momz|0,e.flags&O.MF_FLOAT&&e.target&&!(e.flags&O.MF_SKULLFLY)&&!(e.flags&O.MF_INFLOAT)){let t=wn(e.x-e.target.x|0,e.y-e.target.y|0),n=e.target.z+(e.height>>1)-e.z|0;n<0&&t<-(n*3)?e.z=e.z-ga|0:n>0&&t<n*3&&(e.z=e.z+ga|0)}if(e.z<=e.floorZ){if(e.flags&O.MF_SKULLFLY&&(e.momz=-e.momz|0),e.momz<0&&(e.player&&e.momz<-Cl*8&&(e.player.deltaViewHeight=e.momz>>3,I(e,"sfx_oof")),e.momz=0),e.z=e.floorZ,e.flags&O.MF_MISSILE&&!(e.flags&O.MF_NOCLIP)){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){tr(e);return}Zt.explodeMissile(e);return}}else e.flags&O.MF_NOGRAVITY||(e.momz===0?e.momz=-Cl*2:e.momz=e.momz-Cl|0);if(e.z+e.height>e.ceilingZ&&(e.momz>0&&(e.momz=0),e.z=e.ceilingZ-e.height|0,e.flags&O.MF_SKULLFLY&&(e.momz=-e.momz|0),e.flags&O.MF_MISSILE&&!(e.flags&O.MF_NOCLIP))){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){tr(e);return}Zt.explodeMissile(e);return}}var Zd=8;function Wd(e){let t=e.spawnPoint.x<<16|0,n=e.spawnPoint.y<<16|0;if(Zt.checkPosition&&!Zt.checkPosition(e,t,n))return;let r=e.sector?e.sector.floorHeight:e.floorZ,a=Ot(e.x,e.y,r,V.MT_TFOG);I(a,"sfx_telept");let o=Zt.sectorAt(t,n),i=Ot(t,n,o.floorHeight,V.MT_TFOG);I(i,"sfx_telept");let s=e.spawnPoint,c=_e[e.type].flags&O.MF_SPAWNCEILING?co:br,f=Ot(t,n,c,e.type);f.spawnPoint={...s},f.angle=kr*(s.angle/45|0)>>>0,s.options&Zd&&(f.flags|=O.MF_AMBUSH),f.reactionTime=18,tr(e)}function V2(e){if(!((e.momx!==0||e.momy!==0||e.flags&O.MF_SKULLFLY)&&(Hd(e),e.removed))&&!((e.z!==e.floorZ||e.momz!==0)&&(Bd(e),e.removed)))if(e.tics!==-1)e.tics--,e.tics<=0&&Qe(e,mt[e.state].nextState);else{if(!(e.flags&O.MF_COUNTKILL)||!Zt.respawnMonsters?.()||(e.moveCount++,e.moveCount<420)||(Zt.levelTime?.()??0)&31||oe()>4)return;Wd(e)}}function Rl(e){e.momx=e.momy=e.momz=0,Qe(e,_e[e.type].deathState),e.tics-=oe()&3,e.tics<1&&(e.tics=1),e.flags&=~O.MF_MISSILE,_e[e.type].deathSound!=="sfx_None"&&I(e,_e[e.type].deathSound)}function Ma(e,t,n,r){n=n+(oe()-oe()<<10)|0;let a=Ot(e,t,n,V.MT_PUFF);a.momz=65536,a.tics-=oe()&3,a.tics<1&&(a.tics=1),r&&Qe(a,qe.S_PUFF3)}function z2(e,t,n,r){n=n+(oe()-oe()<<10)|0;let a=Ot(e,t,n,V.MT_BLOOD);a.momz=65536*2,a.tics-=oe()&3,a.tics<1&&(a.tics=1),r<=12&&r>=9?Qe(a,qe.S_BLOOD2):r<9&&Qe(a,qe.S_BLOOD3)}function K2(e){e.tics-=oe()&3,e.tics<1&&(e.tics=1),e.x=e.x+(e.momx>>1)|0,e.y=e.y+(e.momy>>1)|0,e.z=e.z+(e.momz>>1)|0,Zt.tryMove(e,e.x,e.y)||Rl(e)}function j2(e,t,n){let r=Ot(e.x,e.y,e.z+32*65536|0,n);_e[n].seeSound!=="sfx_None"&&I(r,_e[n].seeSound),r.target=e;let a=Lt(e.x,e.y,t.x,t.y);t.flags&O.MF_SHADOW&&(a=a+(oe()-oe()<<20)>>>0),r.angle=a;let o=a>>>19&8191,i=_e[r.type].speed;r.momx=ae(i,st[o]),r.momy=ae(i,at[o]);let s=wn(t.x-e.x,t.y-e.y);return s=s/i|0,s<1&&(s=1),r.momz=(t.z-e.z)/s|0,K2(r),r}var _r;function Y2(e){_r=e}function X2(e,t){let n=e.player,r=n?n.autoAim!==!1:!0,a=n?n.pitch:0,o=a!==0?Gr(a):0,i=e.angle,s=o,l=!1;r&&(s=_r.aimLineAttack(e,i,1024*65536,o),_r.lineTarget()||(i=i+(1<<26)>>>0,s=_r.aimLineAttack(e,i,1024*65536,o),_r.lineTarget()||(i=i-(2<<26)>>>0,s=_r.aimLineAttack(e,i,1024*65536,o)),_r.lineTarget()||(i=e.angle,s=o)),l=!!_r.lineTarget());let c=Ot(e.x,e.y,e.z+32*65536|0,t);_e[t].seeSound!=="sfx_None"&&I(c,_e[t].seeSound),c.target=e,c.angle=i;let f=i>>>19&8191,d=_e[t].speed;if(a===0)c.momx=ae(d,st[f]),c.momy=ae(d,at[f]),c.momz=ae(d,s);else{let h=l?Math.atan(s/65536):Ur(a),m=Math.round(d*Math.cos(h))|0;c.momx=ae(m,st[f]),c.momy=ae(m,at[f]),c.momz=Math.round(d*Math.sin(h))|0}return K2(c),c}var Ol=64*65536,Vd=1,zd=2,Kd=8,et,go=0,Di=0,Fi=0,ht=[0,0,0,0],bn=0,ar=0,bo=0,xo=null,Oi=!1,Hl=[],yr=0,jd,Ui,sr;function $2(e,t){jd=e,Ui=e.source,sr=t,du(e)}function Yd(e){if(ht[Qt]<=e.bbox[$t]||ht[$t]>=e.bbox[Qt]||ht[Xt]<=e.bbox[qt]||ht[qt]>=e.bbox[Xt]||cu(ht,e)!==-1)return!0;if(!e.backSector||!(go&O.MF_MISSILE)&&(e.flags&Vd||!et.player&&e.flags&zd))return!1;let t=Jn(e);return t.top<ar&&(ar=t.top,xo=e),t.bottom>bn&&(bn=t.bottom),t.lowFloor<bo&&(bo=t.lowFloor),e.special&&yr<Kd&&(Hl[yr++]=e),!0}function Xd(e){if(!(e.flags&(O.MF_SOLID|O.MF_SPECIAL|O.MF_SHOOTABLE)))return!0;let t=e.radius+et.radius|0;if(Math.abs(e.x-Di)>=t||Math.abs(e.y-Fi)>=t||e===et)return!0;if(et.flags&O.MF_SKULLFLY){let n=(oe()%8+1)*_e[et.type].damage;return ir.damageMobj?.(e,et,et,n),et.flags&=~O.MF_SKULLFLY,et.momx=et.momy=et.momz=0,Qe(et,_e[et.type].spawnState),!1}if(et.flags&O.MF_MISSILE){if(et.z>e.z+e.height||et.z+et.height<e.z)return!0;if(et.target&&(et.target.type===e.type||et.target.type===V.MT_KNIGHT&&e.type===V.MT_BRUISER||et.target.type===V.MT_BRUISER&&e.type===V.MT_KNIGHT)){if(e===et.target)return!0;if(e.type!==V.MT_PLAYER)return!1}if(!(e.flags&O.MF_SHOOTABLE))return!(e.flags&O.MF_SOLID);let n=(oe()%8+1)*_e[et.type].damage;return ir.damageMobj?.(e,et,et.target,n),!1}if(e.flags&O.MF_SPECIAL){let n=(e.flags&O.MF_SOLID)!==0;return go&O.MF_PICKUP&&sr.touchSpecialThing?.(e,et),!n}return!(e.flags&O.MF_SOLID)}function vo(e,t,n){et=e,go=e.flags,Di=t,Fi=n,ht[Xt]=n+e.radius|0,ht[qt]=n-e.radius|0,ht[Qt]=t+e.radius|0,ht[$t]=t-e.radius|0;let r=sr.sectorAt(t,n);xo=null,bn=bo=r.floorHeight,ar=r.ceilingHeight;let a=xr();if(yr=0,go&O.MF_NOCLIP)return!0;let o=Ui.blockMap,i=o.originX<<16,s=o.originY<<16;{let h=ht[$t]-i-At>>23,m=ht[Qt]-i+At>>23,S=ht[qt]-s-At>>23,b=ht[Xt]-s+At>>23;for(let p=h;p<=m;p++)for(let u=S;u<=b;u++)if(!Tn(p,u,Xd))return!1}let l=ht[$t]-i>>23,c=ht[Qt]-i>>23,f=ht[qt]-s>>23,d=ht[Xt]-s>>23;for(let h=l;h<=c;h++)for(let m=f;m<=d;m++)if(!bl(h,m,Yd,a))return!1;return!0}var Dl=24*65536;function Q2(){let e=[];for(let t=0;t<yr;t++)e.push({lineIndex:Hl[t].index});return e}function Vr(e,t,n){if(Oi=!1,!vo(e,t,n)||!(e.flags&O.MF_NOCLIP)&&(ar-bn<e.height||(Oi=!0,!(e.flags&O.MF_TELEPORT)&&ar-e.z<e.height)||!(e.flags&O.MF_TELEPORT)&&bn-e.z>Dl||!(e.flags&(O.MF_DROPOFF|O.MF_FLOAT))&&bn-bo>Dl))return!1;Ir(e);let r=e.x,a=e.y;if(e.floorZ=bn,e.ceilingZ=ar,e.x=t,e.y=n,Qn(e),!(e.flags&(O.MF_TELEPORT|O.MF_NOCLIP))){for(;yr-- >0;){let o=Hl[yr],i=Bt(e.x,e.y,o),s=Bt(r,a,o);i!==s&&o.special&&sr.crossSpecialLine?.(o.index,s,e)}yr=0}return!0}var rr,Tt=0,Nt=0,wt=0,Hr=0,Br=0,ki=0,Ea=null,Gi=null,or=!1,un=null,_o=0,La=!1;function qd(e){if(e.isALine){let o=e.line;if(!(o.flags&Bi))return!1;let i=Jn(o);if(i.bottom>=i.top)return!1;let s=ae(Nt,e.frac);if(o.frontSector.floorHeight!==o.backSector.floorHeight){let l=ut(i.bottom-Tt|0,s);l>Br&&(Br=l)}if(o.frontSector.ceilingHeight!==o.backSector.ceilingHeight){let l=ut(i.top-Tt|0,s);l<Hr&&(Hr=l)}return!(Hr<=Br)}let t=e.thing;if(t===rr||!(t.flags&O.MF_SHOOTABLE))return!0;let n=ae(Nt,e.frac),r=ut(t.z+t.height-Tt|0,n);if(r<Br)return!0;let a=ut(t.z-Tt|0,n);return a>Hr?!0:(r>Hr&&(r=Hr),a<Br&&(a=Br),wt=(r+a)/2|0,Ea=t,!1)}function Hi(e,t,n,r=0){let a=t>>>19&8191;rr=e;let o=e.x+(n>>16)*st[a]|0,i=e.y+(n>>16)*at[a]|0;Tt=e.z+(e.height>>1)+8*65536|0;let s=100*65536/160|0;return Hr=r+s|0,Br=r-s|0,Nt=n,Ea=null,Un(e.x,e.y,o,i,Mn|fo,qd),Ea?wt:r}var ir={};function J2(e){ir=e}function Bl(e,t){if(!or||!un||wt===0)return!1;let n=ae(Nt,e),r=Tt+ae(wt,n)|0,a=0,o=!1;if(wt<0&&r<un.floorHeight)a=un.floorHeight,o=un.floorPic==="F_SKY1";else if(wt>0&&r>un.ceilingHeight)a=un.ceilingHeight,o=un.ceilingPic==="F_SKY1";else return!1;let i=ut(a-Tt|0,wt);if(i<=0)return!1;let s=ut(i,Nt);if(s<_o||s>e)return!1;if(La=!0,t&&!o){let l=Ct.x+ae(Ct.dx,s)|0,c=Ct.y+ae(Ct.dy,s)|0;Ma(l,c,a,Nt===Ol)}return!0}function $d(e){if(Bl(e.frac,!0))return!1;if(e.isALine){let c=e.line;c.special&&ir.shootSpecialLine?.(rr,c);let f=!(c.flags&Bi);if(!f){let b=Jn(c),p=ae(Nt,e.frac);c.frontSector.floorHeight!==c.backSector.floorHeight&&ut(b.bottom-Tt|0,p)>wt&&(f=!0),!f&&c.frontSector.ceilingHeight!==c.backSector.ceilingHeight&&ut(b.top-Tt|0,p)<wt&&(f=!0)}if(!f)return or&&(un=Bt(Ct.x,Ct.y,c)===0?c.backSector:c.frontSector,_o=e.frac),!0;La=!0;let d=e.frac-ut(4*65536,Nt)|0,h=Ct.x+ae(Ct.dx,d)|0,m=Ct.y+ae(Ct.dy,d)|0,S=Tt+ae(wt,ae(d,Nt))|0;return c.frontSector.ceilingPic==="F_SKY1"&&(S>c.frontSector.ceilingHeight||c.backSector&&c.backSector.ceilingPic==="F_SKY1")||Ma(h,m,S,Nt===Ol),!1}let t=e.thing;if(t===rr||!(t.flags&O.MF_SHOOTABLE))return!0;let n=ae(Nt,e.frac);if(ut(t.z+t.height-Tt|0,n)<wt||ut(t.z-Tt|0,n)>wt)return!0;La=!0,Gi=t;let o=e.frac-ut(10*65536,Nt)|0,i=Ct.x+ae(Ct.dx,o)|0,s=Ct.y+ae(Ct.dy,o)|0,l=Tt+ae(wt,ae(o,Nt))|0;return t.flags&O.MF_NOBLOOD?Ma(i,s,l,Nt===Ol):z2(i,s,l,ki),ki&&ir.damageMobj&&ir.damageMobj(t,rr,rr,ki),!1}function Zl(e,t,n,r,a){let o=t>>>19&8191;rr=e,ki=a,Gi=null;let i=e.x+(n>>16)*st[o]|0,s=e.y+(n>>16)*at[o]|0;Tt=e.z+(e.height>>1)+8*65536|0,Nt=n,wt=r,or=!!(e.player&&(e.player.pitch!==0||e.player.autoAim===!1)),un=or?sr.sectorAt(e.x,e.y):null,_o=0,La=!1,Un(e.x,e.y,i,s,Mn|fo,$d),La||Bl(65536,!0),or=!1,un=null}var Fl=null;function Qd(e){if(Bl(e.frac,!1))return!1;if(e.isALine){let r=e.line;if(!(r.flags&Bi))return!1;let a=Jn(r),o=ae(Nt,e.frac);return r.frontSector.floorHeight!==r.backSector.floorHeight&&ut(a.bottom-Tt|0,o)>wt||r.frontSector.ceilingHeight!==r.backSector.ceilingHeight&&ut(a.top-Tt|0,o)<wt?!1:(or&&(un=Bt(Ct.x,Ct.y,r)===0?r.backSector:r.frontSector,_o=e.frac),!0)}let t=e.thing;if(t===rr||!(t.flags&O.MF_SHOOTABLE))return!0;let n=ae(Nt,e.frac);return ut(t.z+t.height-Tt|0,n)<wt||ut(t.z-Tt|0,n)>wt?!0:(Fl=t,!1)}function ef(e,t,n,r){let a=t>>>19&8191;rr=e,Fl=null;let o=e.x+(n>>16)*st[a]|0,i=e.y+(n>>16)*at[a]|0;return Tt=e.z+(e.height>>1)+8*65536|0,Nt=n,wt=r,or=r!==0,un=or?sr.sectorAt(e.x,e.y):null,_o=0,La=!1,Un(e.x,e.y,o,i,Mn|fo,Qd),or=!1,un=null,Fl}function Jd(e){if(!(e.flags&O.MF_SHOOTABLE))return!0;let t=e.radius+et.radius|0;return Math.abs(e.x-Di)>=t||Math.abs(e.y-Fi)>=t||e===et?!0:et.player?(ir.damageMobj?.(e,et,et,1e4),!0):!1}function tf(e,t,n){et=e,go=e.flags,Di=t,Fi=n,ht[Xt]=n+e.radius|0,ht[qt]=n-e.radius|0,ht[Qt]=t+e.radius|0,ht[$t]=t-e.radius|0;let r=sr.sectorAt(t,n);xo=null,bn=bo=r.floorHeight,ar=r.ceilingHeight,xr(),yr=0;let a=Ui.blockMap,o=a.originX<<16,i=a.originY<<16,s=ht[$t]-o-At>>23,l=ht[Qt]-o+At>>23,c=ht[qt]-i-At>>23,f=ht[Xt]-i+At>>23;for(let d=s;d<=l;d++)for(let h=c;h<=f;h++)if(!Tn(d,h,Jd))return!1;return Ir(e),e.floorZ=bn,e.ceilingZ=ar,e.x=t,e.y=n,Qn(e),!0}var ho,nf=null,Ul=0;function ep(e){if(!(e.flags&O.MF_SHOOTABLE)||e.type===V.MT_CYBORG||e.type===V.MT_SPIDER)return!0;let t=Math.abs(e.x-ho.x),n=Math.abs(e.y-ho.y),r=t>n?t:n;return r=r-e.radius>>16,r<0&&(r=0),r>=Ul||Cn(e,ho)&&ir.damageMobj?.(e,ho,nf,Ul-r),!0}function rf(e,t,n){let r=Ui.blockMap,a=r.originX<<16,o=r.originY<<16,i=n+32<<16,s=e.y+i-o>>23,l=e.y-i-o>>23,c=e.x+i-a>>23,f=e.x-i-a>>23;ho=e,nf=t,Ul=n;for(let d=l;d<=s;d++)for(let h=f;h<=c;h++)Tn(h,d,ep)}var Gl=!1,af=!1;function tp(e){let t=e.z===e.floorZ;return vo(e,e.x,e.y),e.floorZ=bn,e.ceilingZ=ar,t?e.z=e.floorZ:e.z+e.height>e.ceilingZ&&(e.z=e.ceilingZ-e.height|0),e.ceilingZ-e.floorZ>=e.height}function np(e){if(tp(e))return!0;if(e.health<=0)return Qe(e,qe.S_GIBS),e.flags&=~O.MF_SOLID,e.height=0,e.radius=0,!0;if(e.flags&O.MF_DROPPED)return tr(e),!0;if(!(e.flags&O.MF_SHOOTABLE))return!0;if(Gl=!0,af&&!((sr.levelTime?.()??0)&3)){ir.damageMobj?.(e,null,null,10);let t=Ot(e.x,e.y,e.z+(e.height>>1)|0,V.MT_BLOOD);t.momx=oe()-oe()<<12|0,t.momy=oe()-oe()<<12|0}return!0}function of(e,t){Gl=!1,af=t;for(let n=e.blockBox[$t];n<=e.blockBox[Qt];n++)for(let r=e.blockBox[qt];r<=e.blockBox[Xt];r++)Tn(n,r,np);return Gl}var q2=64*65536,So;function rp(e){let t=e.line;if(!t)return!0;if(!t.special)return Jn(t).range<=0?(I(So,"sfx_noway"),!1):!0;let n=0;return Bt(So.x,So.y,t)===1&&(n=1),sr.useSpecialLine?.(So,t,n),!1}function sf(e){let t=e.mo;if(!t)return;So=t;let n=t.angle>>>19&8191,r=t.x,a=t.y,o=r+(q2>>16)*st[n]|0,i=a+(q2>>16)*at[n]|0;Un(r,a,o,i,Mn,rp)}var nr,Wt=0,Ii=null,Zr=0,Wr=0,Bi=4;function ap(e){if(e.slopeType===0){Wr=0;return}if(e.slopeType===1){Zr=0;return}let t=Bt(nr.x,nr.y,e),n=Lt(0,0,e.dx,e.dy);t===1&&(n=n+Yt>>>0);let a=Lt(0,0,Zr,Wr)-n>>>0;a>Yt&&(a=a+Yt>>>0);let o=n>>>19&8191,i=a>>>19&8191,s=wn(Zr,Wr),l=ae(s,st[i]);Zr=ae(l,st[o]),Wr=ae(l,at[o])}function kl(e){let t=e.line;if(!e.isALine||!t)return!0;let n;if(t.flags&Bi){let r=Jn(t);n=r.range<nr.height||r.top-nr.z<nr.height||r.bottom-nr.z>Dl}else{if(Bt(nr.x,nr.y,t))return!0;n=!0}return n?(e.frac<Wt&&(Wt=e.frac,Ii=t),!1):!0}function Il(e){Vr(e,e.x,e.y+e.momy|0)||Vr(e,e.x+e.momx|0,e.y)}function lf(e){nr=e;let t=0;for(;;){if(++t===3){Il(e);return}let n,r;e.momx>0?(n=e.x+e.radius|0,r=e.x-e.radius|0):(n=e.x-e.radius|0,r=e.x+e.radius|0);let a,o;if(e.momy>0?(a=e.y+e.radius|0,o=e.y-e.radius|0):(a=e.y-e.radius|0,o=e.y+e.radius|0),Wt=65537,Ii=null,Un(n,a,n+e.momx|0,a+e.momy|0,Mn,kl),Un(r,a,r+e.momx|0,a+e.momy|0,Mn,kl),Un(n,o,n+e.momx|0,o+e.momy|0,Mn,kl),Wt===65537){Il(e);return}if(Wt=Wt-2048|0,Wt>0){let i=ae(e.momx,Wt),s=ae(e.momy,Wt);if(!Vr(e,e.x+i|0,e.y+s|0)){Il(e);return}}if(Wt=65536-(Wt+2048)|0,Wt>65536&&(Wt=65536),Wt<=0||(Zr=ae(e.momx,Wt),Wr=ae(e.momy,Wt),Ii&&ap(Ii),e.momx=Zr,e.momy=Wr,Vr(e,e.x+Zr|0,e.y+Wr|0)))return}}var yo,cf;function uf(e,t){cf=e,yo=t}function ff(e,t,n){if(n.flags&65536||t===1)return!1;let r=e.tag;for(let a of cf.sectors)if(a.tag===r)for(let o of va()){if(o.removed||!o.mobj)continue;let i=o.mobj;if(i.removed||i.type!==V.MT_TELEPORTMAN||yo.sectorOfSubSector(i.subSector)!==a)continue;let s=n.x,l=n.y,c=n.z;if(!yo.teleportMove(n,i.x,i.y))return!1;n.z=n.floorZ,n.player&&(n.player.viewZ=n.z+n.player.viewHeight|0);let f=yo.spawnMobj(s,l,c,V.MT_TFOG);I(f,"sfx_telept");let d=i.angle>>>19&8191,h=yo.spawnMobj(i.x+20*st[d]|0,i.y+20*at[d]|0,n.z,V.MT_TFOG);return I(h,"sfx_telept"),n.player&&(n.reactionTime=18),n.angle=i.angle,n.momx=n.momy=n.momz=0,!0}return!1}function xn(e,t){return e.flags&4?e.frontSector===t?e.backSector:e.frontSector:null}function zr(e,t){let n=t.floorHeight;for(let r of t.lineIndices){let a=xn(e.lines[r],t);a&&a.floorHeight<n&&(n=a.floorHeight)}return n}function Po(e,t){let n=-32768e3;for(let r of t.lineIndices){let a=xn(e.lines[r],t);a&&a.floorHeight>n&&(n=a.floorHeight)}return n}function Ao(e,t,n){let r=Number.MAX_SAFE_INTEGER,a=!1;for(let o of t.lineIndices){let i=xn(e.lines[o],t);i&&i.floorHeight>n&&i.floorHeight<r&&(r=i.floorHeight,a=!0)}return a?r:n}function mf(e,t){let n=2147483647;for(let r of t.lineIndices){let a=xn(e.lines[r],t);a&&a.ceilingHeight<n&&(n=a.ceilingHeight)}return n}function df(e,t){let n=0;for(let r of t.lineIndices){let a=xn(e.lines[r],t);a&&a.ceilingHeight>n&&(n=a.ceilingHeight)}return n}function Ca(e,t,n){let r=n;for(let a of t.lineIndices){let o=xn(e.lines[a],t);o&&o.lightLevel<r&&(r=o.lightLevel)}return r}var wo=0,Na=1,Dt;function pf(e){Dt=e}var Kr=65536;function Hn(e,t,n,r,a,o){if(a===wo){if(o===-1){if(e.floorHeight-t<n){let l=e.floorHeight;return e.floorHeight=n,Dt.changeSector(e,r)&&(e.floorHeight=l,Dt.changeSector(e,r)),2}let s=e.floorHeight;return e.floorHeight=e.floorHeight-t|0,Dt.changeSector(e,r)?(e.floorHeight=s,Dt.changeSector(e,r),1):0}if(e.floorHeight+t>n){let s=e.floorHeight;return e.floorHeight=n,Dt.changeSector(e,r)&&(e.floorHeight=s,Dt.changeSector(e,r)),2}let i=e.floorHeight;return e.floorHeight=e.floorHeight+t|0,Dt.changeSector(e,r)?(r||(e.floorHeight=i,Dt.changeSector(e,r)),1):0}if(o===-1){if(e.ceilingHeight-t<n){let s=e.ceilingHeight;return e.ceilingHeight=n,Dt.changeSector(e,r)&&(e.ceilingHeight=s,Dt.changeSector(e,r)),2}let i=e.ceilingHeight;return e.ceilingHeight=e.ceilingHeight-t|0,Dt.changeSector(e,r)?(r||(e.ceilingHeight=i,Dt.changeSector(e,r)),1):0}if(e.ceilingHeight+t>n){let i=e.ceilingHeight;return e.ceilingHeight=n,Dt.changeSector(e,r)&&(e.ceilingHeight=i,Dt.changeSector(e,r)),2}return e.ceilingHeight=e.ceilingHeight+t|0,Dt.changeSector(e,r),0}var Ft;function hf(e){Ft=e}var Sf=()=>0;function gf(e){Sf=e}function To(e){let t=Hn(e.sector,e.speed,e.floorDestHeight,e.crush,wo,e.direction);Sf()&7||I(e.sector.soundOrg,"sfx_stnmov"),t===2&&(e.sector.specialData=null,(e.direction===1&&e.type===11||e.direction===-1&&e.type===6)&&(e.sector.special=e.newSpecial,e.sector.floorPic=e.texture),En(e.thinker),I(e.sector.soundOrg,"sfx_pstop"))}function Ue(e,t){let n=!1;for(let r of Ft.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a={thinker:{removed:!1,tick:null},type:t,crush:!1,sector:r,direction:1,newSpecial:0,texture:r.floorPic,floorDestHeight:0,speed:Kr};switch(a.thinker.tick=()=>To(a),a.thinker.save={kind:"floor",data:a},r.specialData=a,ft(a.thinker),t){case 0:a.direction=-1,a.floorDestHeight=Po(Ft,r);break;case 1:a.direction=-1,a.floorDestHeight=zr(Ft,r);break;case 2:a.direction=-1,a.speed=Kr*4,a.floorDestHeight=Po(Ft,r),a.floorDestHeight!==r.floorHeight&&(a.floorDestHeight=a.floorDestHeight+8*65536|0);break;case 9:case 3:a.crush=t===9,a.direction=1,a.floorDestHeight=mf(Ft,r),a.floorDestHeight>r.ceilingHeight&&(a.floorDestHeight=r.ceilingHeight),t===9&&(a.floorDestHeight=a.floorDestHeight-8*65536|0);break;case 10:a.direction=1,a.speed=Kr*4,a.floorDestHeight=Ao(Ft,r,r.floorHeight);break;case 4:a.direction=1,a.floorDestHeight=Ao(Ft,r,r.floorHeight);break;case 7:a.direction=1,a.floorDestHeight=r.floorHeight+24*65536|0;break;case 12:a.direction=1,a.floorDestHeight=r.floorHeight+512*65536|0;break;case 8:a.direction=1,a.floorDestHeight=r.floorHeight+24*65536|0,r.floorPic=e.frontSector.floorPic,r.special=e.frontSector.special;break;case 6:a.direction=-1,a.floorDestHeight=zr(Ft,r),a.texture=r.floorPic;for(let o of r.lineIndices){let i=xn(Ft.lines[o],r);if(i&&i.floorHeight===a.floorDestHeight){a.texture=i.floorPic,a.newSpecial=i.special;break}}break;case 5:{let o=2147483647;for(let i of r.lineIndices){let s=Ft.lines[i];if(s.flags&4)for(let l of s.sideNum){if(l<0)continue;let c=Ft.source.sideDefs[l];if(!c||!c.bottomTexture||c.bottomTexture==="-")continue;let f=Dt.textureHeight?.(c.bottomTexture);f!==void 0&&f<o&&(o=f)}}a.direction=1,a.floorDestHeight=o<2147483647?r.floorHeight+(o<<16)|0:r.floorHeight;break}default:break}}return n}function Mo(e,t){let n=!1,r=t===1?16*65536:8*65536,a=t===1?Kr*4:Kr/4;for(let o of Ft.sectors){if(o.tag!==e.tag||o.specialData)continue;n=!0;let i=o,s=i.floorHeight+r|0,l=i.floorPic,c=(d,h)=>{let m={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:d,direction:1,newSpecial:0,texture:d.floorPic,floorDestHeight:h,speed:a};m.thinker.tick=()=>To(m),m.thinker.save={kind:"floor",data:m},d.specialData=m,ft(m.thinker)};c(i,s);let f=!0;for(;f;){f=!1;for(let d of i.lineIndices){let h=Ft.lines[d];if(!(h.flags&4)||h.frontSector!==i)continue;let m=h.backSector;if(!(!m||m.floorPic!==l)&&(s=s+r|0,!m.specialData)){c(m,s),i=m,f=!0;break}}}}return n}function bf(e){let t=!1;for(let n of Ft.sectors){if(n.tag!==e.tag||n.specialData||n.lineIndices.length===0)continue;t=!0;let r=xn(Ft.lines[n.lineIndices[0]],n);if(r)for(let a of r.lineIndices){let o=Ft.lines[a],i=xn(o,r);if(!i||i===n)continue;let s={thinker:{removed:!1,tick:null},type:11,crush:!1,sector:r,direction:1,newSpecial:0,texture:i.floorPic,floorDestHeight:i.floorHeight,speed:Kr/2};s.thinker.tick=()=>To(s),s.thinker.save={kind:"floor",data:s},r.specialData=s,ft(s.thinker);let l={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:n,direction:-1,newSpecial:0,texture:n.floorPic,floorDestHeight:i.floorHeight,speed:Kr/2};l.thinker.tick=()=>To(l),l.thinker.save={kind:"floor",data:l},n.specialData=l,ft(l.thinker);break}}return t}function xf(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>To(n),n.thinker.save={kind:"floor",data:n},e.specialData=n,ft(n.thinker),n}function Eo(e,t){let n=e.speed>=Pr*4,r=t?n?"sfx_bdopn":"sfx_doropn":n?"sfx_bdcls":"sfx_dorcls";I(e.sector.soundOrg,r)}var Pr=65536*2,_f=150;var Wl;function yf(e){Wl=e}function Ra(e){let t=2147483647;for(let n of Wl.lines){if(n.frontSector!==e&&n.backSector!==e)continue;let r=n.frontSector===e?n.backSector:n.frontSector;r&&r.ceilingHeight<t&&(t=r.ceilingHeight)}return t}function Pf(e){switch(e.direction){case 0:if(--e.topCountdown===0)switch(e.type){case 5:case 0:e.direction=-1,Eo(e,!1);break;case 1:e.direction=1,Eo(e,!0);break;default:break}break;case 2:--e.topCountdown===0&&e.type===4&&(e.direction=1,e.type=0,Eo(e,!0));break;case-1:{let t=Hn(e.sector,e.speed,e.sector.floorHeight,!1,Na,e.direction);if(t===2)switch(e.type){case 5:case 7:case 0:case 2:e.sector.specialData=null,En(e.thinker);break;case 1:e.direction=0,e.topCountdown=1050;break;default:break}else if(t===1)switch(e.type){case 7:case 2:break;default:e.direction=1,I(e.sector.soundOrg,"sfx_doropn");break}break}case 1:{if(Hn(e.sector,e.speed,e.topHeight,!1,Na,e.direction)===2)switch(e.type){case 5:case 0:e.direction=0,e.topCountdown=e.topWait;break;case 1:case 6:case 3:e.sector.specialData=null,En(e.thinker);break;default:break}break}}}function Zi(e,t){let n={thinker:{removed:!1,tick:null},type:t,sector:e,topHeight:0,speed:Pr,direction:1,topWait:_f,topCountdown:0};return n.thinker.tick=()=>Pf(n),n.thinker.save={kind:"door",data:n},e.specialData=n,ft(n.thinker),n}function Af(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>Pf(n),n.thinker.save={kind:"door",data:n},e.specialData=n,ft(n.thinker),n}function Tf(e,t){if(e.sideNum[1]<0)return;let r=e.backSector;if(!r)return;let a=t.player;switch(e.special){case 26:case 32:if(!a)return;if(!a.cards[0]&&!a.cards[3]){a.message="YOU NEED A BLUE KEY TO OPEN THIS DOOR",I(t,"sfx_oof");return}break;case 27:case 34:if(!a)return;if(!a.cards[1]&&!a.cards[4]){a.message="YOU NEED A YELLOW KEY TO OPEN THIS DOOR",I(t,"sfx_oof");return}break;case 28:case 33:if(!a)return;if(!a.cards[2]&&!a.cards[5]){a.message="YOU NEED A RED KEY TO OPEN THIS DOOR",I(t,"sfx_oof");return}break}if(r.specialData){let i=r.specialData;switch(e.special){case 1:case 26:case 27:case 28:case 117:if(i.direction===-1)i.direction=1;else{if(!t.player)return;i.direction=-1}return;default:return}}let o=Zi(r,0);switch(e.special){case 1:case 26:case 27:case 28:o.type=0;break;case 31:case 32:case 33:case 34:o.type=3,e.special=0;break;case 117:o.type=5,o.speed=Pr*4;break;case 118:o.type=6,e.special=0,o.speed=Pr*4;break;default:break}o.topHeight=Ra(r)-4*65536|0,o.direction=1,Eo(o,!0)}function tt(e,t){let n=!1;for(let r of Wl.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a=Zi(r,t);switch(t){case 7:a.topHeight=Ra(r)-4*65536|0,a.direction=-1,a.speed=Pr*4;break;case 2:a.topHeight=Ra(r)-4*65536|0,a.direction=-1;break;case 1:a.topHeight=r.ceilingHeight,a.direction=-1;break;case 5:case 6:a.direction=1,a.speed=Pr*4,a.topHeight=Ra(r)-4*65536|0;break;case 0:case 3:a.direction=1,a.topHeight=Ra(r)-4*65536|0;break;default:break}Eo(a,a.direction===1)}return n}function Vl(e,t,n){let r=n.player;if(!r)return!1;switch(e.special){case 99:case 133:if(!r.cards[0]&&!r.cards[3])return r.message="YOU NEED A BLUE KEY TO ACTIVATE THIS OBJECT",I(n,"sfx_oof"),!1;break;case 134:case 135:if(!r.cards[2]&&!r.cards[5])return r.message="YOU NEED A RED KEY TO ACTIVATE THIS OBJECT",I(n,"sfx_oof"),!1;break;case 136:case 137:if(!r.cards[1]&&!r.cards[4])return r.message="YOU NEED A YELLOW KEY TO ACTIVATE THIS OBJECT",I(n,"sfx_oof"),!1;break}return tt(e,t)}function wf(e){e.special=0;let t=Zi(e,0);t.direction=0,t.speed=Pr,t.topCountdown=1050}function Mf(e){e.special=0;let t=Zi(e,4);t.direction=2,t.speed=Pr,t.topHeight=Ra(e)-4*65536|0,t.topWait=_f,t.topCountdown=300*35}var zl=3,ka=65536;var jr;function Ef(e){jr=e,Ia.length=0}var Lf=()=>0;function Cf(e){Lf=e}var Ia=[];function Kl(e){switch(e.status){case 0:{let t=Hn(e.sector,e.speed,e.high,e.crush,wo,1);if((e.type===2||e.type===3)&&(Lf()&7||I(e.sector.soundOrg,"sfx_stnmov")),t===1&&!e.crush)e.count=e.wait,e.status=1,I(e.sector.soundOrg,"sfx_pstart");else if(t===2)switch(e.count=e.wait,e.status=2,I(e.sector.soundOrg,"sfx_pstop"),e.type){case 4:case 1:case 2:case 3:op(e);break;default:break}break}case 1:{Hn(e.sector,e.speed,e.low,!1,wo,-1)===2&&(e.count=e.wait,e.status=2,I(e.sector.soundOrg,"sfx_pstop"));break}case 2:--e.count||(e.status=e.sector.floorHeight===e.low?0:1,I(e.sector.soundOrg,"sfx_pstart"));break;case 3:break}}function Nf(e){Ia.push(e)}function op(e){e.sector.specialData=null,En(e.thinker);let t=Ia.indexOf(e);t>=0&&Ia.splice(t,1)}function ip(e){for(let t of Ia)t.tag===e&&t.status===3&&(t.status=t.oldStatus,t.thinker.tick=()=>Kl(t))}function jl(e){for(let t of Ia)t.status!==3&&t.tag===e.tag&&(t.oldStatus=t.status,t.status=3,t.thinker.tick=null)}function Pt(e,t,n){let r=!1;t===0&&ip(e.tag);for(let a of jr.sectors){if(a.tag!==e.tag||a.specialData)continue;r=!0;let o={thinker:{removed:!1,tick:null},sector:a,speed:ka,low:0,high:0,wait:0,count:0,status:0,oldStatus:0,crush:!1,tag:e.tag,type:t};switch(o.thinker.tick=()=>Kl(o),o.thinker.save={kind:"plat",data:o},a.specialData=o,ft(o.thinker),t){case 3:o.speed=ka/2,a.floorPic=e.frontSector.floorPic,o.high=Ao(jr,a,a.floorHeight),o.wait=0,o.status=0,a.special=0;break;case 2:o.speed=ka/2,a.floorPic=e.frontSector.floorPic,o.high=a.floorHeight+n*65536|0,o.wait=0,o.status=0;break;case 1:o.speed=ka*4,o.low=zr(jr,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*zl,o.status=1;break;case 4:o.speed=ka*8,o.low=zr(jr,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*zl,o.status=1;break;case 0:o.speed=ka,o.low=zr(jr,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=Po(jr,a),o.high<a.floorHeight&&(o.high=a.floorHeight),o.wait=35*zl,o.status=sp()&1?0:1;break;default:break}let i=t===2||t===3?"sfx_stnmov":"sfx_pstart";I(o.sector.soundOrg,i),Nf(o)}return r}function Rf(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.status===3?null:()=>Kl(n),n.thinker.save={kind:"plat",data:n},e.specialData=n,ft(n.thinker),Nf(n),n}var sp=()=>oe();var Yr=65536;var Yl,Oa=[];function If(e){Yl=e,Oa.length=0}var Xl=()=>0;function Of(e){Xl=e}function ql(e){switch(e.direction){case 0:break;case 1:{let t=Hn(e.sector,e.speed,e.topHeight,!1,Na,e.direction);if(!(Xl()&7)&&e.type!==5&&I(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 1:kf(e);break;case 5:I(e.sector.soundOrg,"sfx_pstop");case 4:case 3:e.direction=-1;break;default:break}break}case-1:{let t=Hn(e.sector,e.speed,e.bottomHeight,e.crush,Na,e.direction);if(!(Xl()&7)&&e.type!==5&&I(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 5:I(e.sector.soundOrg,"sfx_pstop");case 3:e.speed=Yr,e.direction=1;break;case 4:e.direction=1;break;case 2:case 0:kf(e);break;default:break}else if(t===1)switch(e.type){case 5:case 3:case 2:e.speed=Yr/8;break;default:break}break}}}function Df(e){Oa.push(e)}function kf(e){e.sector.specialData=null,En(e.thinker);let t=Oa.indexOf(e);t>=0&&Oa.splice(t,1)}function lp(e){for(let t of Oa)t.tag===e.tag&&t.direction===0&&(t.direction=t.oldDirection,t.thinker.tick=()=>ql(t))}function $l(e){let t=!1;for(let n of Oa)n.tag===e.tag&&n.direction!==0&&(n.oldDirection=n.direction,n.direction=0,n.thinker.tick=null,t=!0);return t}function vn(e,t){(t===4||t===5||t===3)&&lp(e);let n=!1;for(let r of Yl.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a={thinker:{removed:!1,tick:null},type:t,sector:r,bottomHeight:0,topHeight:0,speed:Yr,crush:!1,direction:-1,tag:r.tag,oldDirection:-1};switch(a.thinker.tick=()=>ql(a),a.thinker.save={kind:"ceiling",data:a},r.specialData=a,ft(a.thinker),t){case 4:a.crush=!0,a.topHeight=r.ceilingHeight,a.bottomHeight=r.floorHeight+8*65536|0,a.direction=-1,a.speed=Yr*2;break;case 5:case 3:a.crush=!0,a.topHeight=r.ceilingHeight,a.bottomHeight=r.floorHeight+8*65536|0,a.direction=-1,a.speed=Yr;break;case 2:case 0:a.bottomHeight=r.floorHeight,t!==0&&(a.bottomHeight=a.bottomHeight+8*65536|0),a.direction=-1,a.speed=Yr;break;case 1:a.topHeight=df(Yl,r),a.direction=1,a.speed=Yr;break}Df(a)}return n}function Ff(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.direction===0?null:()=>ql(n),n.thinker.save={kind:"ceiling",data:n},e.specialData=n,ft(n.thinker),Df(n),n}var cp=5,Ql=15,Jl=35,Wi=8,Nn;function Uf(e){Nn=e}function Gf(e){--e.count||(e.sector.lightLevel===e.maxLight?(e.sector.lightLevel=e.minLight,e.count=(oe()&e.minTime)+1):(e.sector.lightLevel=e.maxLight,e.count=(oe()&e.maxTime)+1))}function up(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:Ca(Nn,e,e.lightLevel),maxTime:64,minTime:7,count:0};t.count=(oe()&t.maxTime)+1,ft({removed:!1,tick:()=>Gf(t),save:{kind:"lightFlash",data:t}})}function Hf(e){--e.count||(e.sector.lightLevel===e.minLight?(e.sector.lightLevel=e.maxLight,e.count=e.brightTime):(e.sector.lightLevel=e.minLight,e.count=e.darkTime))}function Da(e,t,n){let r={sector:e,darkTime:t,brightTime:cp,maxLight:e.lightLevel,minLight:Ca(Nn,e,e.lightLevel),count:0};r.minLight===r.maxLight&&(r.minLight=0),e.special=0,r.count=n?1:(oe()&7)+1,ft({removed:!1,tick:()=>Hf(r),save:{kind:"strobe",data:r}})}function Bf(e){e.direction===-1?(e.sector.lightLevel-=Wi,e.sector.lightLevel<=e.minLight&&(e.sector.lightLevel+=Wi,e.direction=1)):(e.sector.lightLevel+=Wi,e.sector.lightLevel>=e.maxLight&&(e.sector.lightLevel-=Wi,e.direction=-1))}function fp(e){let t={sector:e,minLight:Ca(Nn,e,e.lightLevel),maxLight:e.lightLevel,direction:-1};e.special=0,ft({removed:!1,tick:()=>Bf(t),save:{kind:"glow",data:t}})}function Zf(e){if(--e.count)return;let t=(oe()&3)*16;e.sector.lightLevel-t<e.minLight?e.sector.lightLevel=e.minLight:e.sector.lightLevel=e.maxLight-t,e.count=4}function mp(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:Ca(Nn,e,e.lightLevel)+16,count:4};ft({removed:!1,tick:()=>Zf(t),save:{kind:"fireFlicker",data:t}})}function Wf(e){for(let t of Nn.sectors)t.tag===e.tag&&(t.specialData||Da(t,Jl,!1))}function Vf(e){for(let t of Nn.sectors)t.tag===e.tag&&(t.lightLevel=Ca(Nn,t,t.lightLevel))}function zf(e,t){let n={sector:e,...t};ft({removed:!1,tick:()=>Gf(n),save:{kind:"lightFlash",data:n}})}function Kf(e,t){let n={sector:e,...t};ft({removed:!1,tick:()=>Hf(n),save:{kind:"strobe",data:n}})}function jf(e,t){let n={sector:e,...t};ft({removed:!1,tick:()=>Bf(n),save:{kind:"glow",data:n}})}function Yf(e,t){let n={sector:e,...t};ft({removed:!1,tick:()=>Zf(n),save:{kind:"fireFlicker",data:n}})}function lr(e,t){for(let n of Nn.sectors)if(n.tag===e.tag){if(t===0)for(let r of n.lineIndices){let a=xn(Nn.lines[r],n);a&&a.lightLevel>t&&(t=a.lightLevel)}n.lightLevel=t}}function Xf(){let e=0;for(let t of Nn.sectors)switch(t.special){case 1:up(t);break;case 2:Da(t,Ql,!1);break;case 3:Da(t,Jl,!1);break;case 4:Da(t,Ql,!1),t.special=4;break;case 8:fp(t);break;case 9:e++;break;case 10:wf(t);break;case 12:Da(t,Jl,!0);break;case 13:Da(t,Ql,!0);break;case 14:Mf(t);break;case 17:mp(t);break;default:break}return e}var dp=35,pp=["topTexture","midTexture","bottomTexture"],Vi=new Map,zi=[],Bn=[],Fa=!1;function Ki(e,t){Vi=new Map;for(let n of e){if(!n.startsWith("SW1"))continue;let r="SW2"+n.slice(3);e.has(r)&&(Vi.set(n,r),Vi.set(r,n))}zi=t,Bn=[],Fa=!1}function hp(e,t,n,r,a,o,i){for(let l of Bn)if(l.timer>0&&l.line===e)return;let s=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1};Bn.push({line:e,side:t,slot:n,restore:r,timer:a,x:o,y:i,soundOrg:s})}function Re(e,t,n=e.special){t||(e.special=0);let r=zi[e.sideNum[0]];if(!r)return;let a=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1},o=n===11||n===51?"sfx_swtchx":"sfx_swtchn";for(let i of pp){let s=Vi.get(r[i]);if(s===void 0)continue;if(t&&Bn.some(c=>c.timer>0&&c.line===e)){I(a,o);return}let l=r[i];r[i]=s,Fa=!0,I(a,o),t&&hp(e,r,i,l,dp,a.x,a.y);return}}function qf(){for(let e=Bn.length-1;e>=0;e--){let t=Bn[e];--t.timer>0||(t.side[t.slot]=t.restore,Fa=!0,I(t.soundOrg,"sfx_swtchn"),Bn.splice(e,1))}}function $f(){let e=Fa;return Fa=!1,e}function Qf(){let e=[];for(let t of Bn){let n=zi.indexOf(t.side);n>=0&&e.push({sideIndex:n,slot:t.slot,restore:t.restore,timer:t.timer,x:t.x,y:t.y})}return e}function Jf(e){Bn=[],Fa=!1;for(let t of e){let n=zi[t.sideIndex];!n||t.timer<=0||Bn.push({side:n,slot:t.slot,restore:t.restore,timer:t.timer|0,x:t.x|0,y:t.y|0,soundOrg:{x:t.x|0,y:t.y|0}})}}var on={};function e3(e){on=e}var ji=[],Yi=!1;function t3(e,t){ji=[],Yi=!1;for(let n of e){if(n.special!==48)continue;let r=t[n.sideNum[0]];r&&ji.push(r)}}function n3(){if(ji.length!==0){for(let e of ji)e.textureOffset+=1;Yi=!0}}function r3(){let e=Yi;return Yi=!1,e}function a3(e,t){let n=e.mo,r=n.sector;if(r&&n.z===r.floorHeight)switch(r.special){case 5:!e.powers[3]&&!(t&31)&&on.damageMobj?.(n,null,null,10);break;case 7:!e.powers[3]&&!(t&31)&&on.damageMobj?.(n,null,null,5);break;case 16:case 4:(!e.powers[3]||oe()<5)&&(t&31||on.damageMobj?.(n,null,null,20));break;case 9:e.secretCount++,r.special=0;break;case 11:e.cheatGod=!1,t&31||on.damageMobj?.(n,null,null,20),e.health<=10&&on.exitLevel?.(!1);break;default:break}}function o3(e,t){if(!e.player&&t.special!==46)return;let n=t.special;switch(t.special){case 24:Ue(t,3)&&Re(t,!1,n);break;case 46:tt(t,3)&&Re(t,!0,n);break;case 47:Pt(t,3,0)&&Re(t,!1,n);break}}function e0(e,t,n){if(n)return!1;let r=t.special;if(!e.player){if(t.flags&32)return!1;switch(t.special){case 1:case 32:case 33:case 34:break;default:return!1}}switch(t.special){case 1:case 26:case 27:case 28:case 31:case 32:case 33:case 34:case 117:case 118:return Tf(t,e),!0;case 7:return Mo(t,0)&&Re(t,!1,r),!0;case 9:return bf(t)&&Re(t,!1,r),!0;case 11:return Re(t,!1,r),on.exitLevel?.(!1),!0;case 14:return Pt(t,2,32)&&Re(t,!1,r),!0;case 15:return Pt(t,2,24)&&Re(t,!1,r),!0;case 18:return Ue(t,4)&&Re(t,!1,r),!0;case 20:return Pt(t,3,0)&&Re(t,!1,r),!0;case 21:return Pt(t,1,0)&&Re(t,!1,r),!0;case 23:return Ue(t,1)&&Re(t,!1,r),!0;case 29:return tt(t,0)&&Re(t,!1,r),!0;case 41:return vn(t,0)&&Re(t,!1,r),!0;case 49:return vn(t,3)&&Re(t,!1,r),!0;case 50:return tt(t,2)&&Re(t,!1,r),!0;case 51:return Re(t,!1,r),on.exitLevel?.(!0),!0;case 55:return Ue(t,9)&&Re(t,!1,r),!0;case 71:return Ue(t,2)&&Re(t,!1,r),!0;case 101:return Ue(t,3)&&Re(t,!1,r),!0;case 102:return Ue(t,0)&&Re(t,!1,r),!0;case 103:return tt(t,3)&&Re(t,!1,r),!0;case 111:return tt(t,5)&&Re(t,!1,r),!0;case 112:return tt(t,6)&&Re(t,!1,r),!0;case 113:return tt(t,7)&&Re(t,!1,r),!0;case 122:return Pt(t,4,0)&&Re(t,!1,r),!0;case 127:return Mo(t,1)&&Re(t,!1,r),!0;case 131:return Ue(t,10)&&Re(t,!1,r),!0;case 133:case 135:case 137:return Vl(t,6,e)&&Re(t,!1,r),!0;case 140:return Ue(t,12)&&Re(t,!1,r),!0;case 42:return tt(t,2)&&Re(t,!0,r),!0;case 43:return vn(t,0)&&Re(t,!0,r),!0;case 45:return Ue(t,0)&&Re(t,!0,r),!0;case 60:return Ue(t,1)&&Re(t,!0,r),!0;case 61:return tt(t,3)&&Re(t,!0,r),!0;case 62:return Pt(t,1,1)&&Re(t,!0,r),!0;case 63:return tt(t,0)&&Re(t,!0,r),!0;case 64:return Ue(t,3)&&Re(t,!0,r),!0;case 65:return Ue(t,9)&&Re(t,!0,r),!0;case 66:return Pt(t,2,24)&&Re(t,!0,r),!0;case 67:return Pt(t,2,32)&&Re(t,!0,r),!0;case 68:return Pt(t,3,0)&&Re(t,!0,r),!0;case 69:return Ue(t,4)&&Re(t,!0,r),!0;case 70:return Ue(t,2)&&Re(t,!0,r),!0;case 99:case 134:case 136:return Vl(t,6,e)&&Re(t,!0,r),!0;case 114:return tt(t,5)&&Re(t,!0,r),!0;case 115:return tt(t,6)&&Re(t,!0,r),!0;case 116:return tt(t,7)&&Re(t,!0,r),!0;case 123:return Pt(t,4,0)&&Re(t,!0,r),!0;case 132:return Ue(t,10)&&Re(t,!0,r),!0;case 138:return lr(t,255),Re(t,!0,r),!0;case 139:return lr(t,35),Re(t,!0,r),!0;default:return!1}}function i3(e,t,n){if(!n.player){if(n.flags&65536)return!1;switch(e.special){case 39:case 97:case 125:case 126:case 4:case 10:case 88:break;default:return!1}}switch(e.special){case 2:return tt(e,3)&&(e.special=0),!0;case 3:return tt(e,2)&&(e.special=0),!0;case 4:return tt(e,0)&&(e.special=0),!0;case 16:return tt(e,1)&&(e.special=0),!0;case 108:return tt(e,5)&&(e.special=0),!0;case 109:return tt(e,6)&&(e.special=0),!0;case 110:return tt(e,7)&&(e.special=0),!0;case 5:return Ue(e,3)&&(e.special=0),!0;case 8:return Mo(e,0)&&(e.special=0),!0;case 19:return Ue(e,0)&&(e.special=0),!0;case 22:return Pt(e,3,0)&&(e.special=0),!0;case 30:return Ue(e,5)&&(e.special=0),!0;case 36:return Ue(e,2)&&(e.special=0),!0;case 37:return Ue(e,6)&&(e.special=0),!0;case 38:return Ue(e,1)&&(e.special=0),!0;case 56:return Ue(e,9)&&(e.special=0),!0;case 58:return Ue(e,7)&&(e.special=0),!0;case 59:return Ue(e,8)&&(e.special=0),!0;case 100:return Mo(e,1)&&(e.special=0),!0;case 119:return Ue(e,4)&&(e.special=0),!0;case 130:return Ue(e,10)&&(e.special=0),!0;case 10:return Pt(e,1,0)&&(e.special=0),!0;case 53:return Pt(e,0,0),e.special=0,!0;case 54:return jl(e),e.special=0,!0;case 121:return Pt(e,4,0)&&(e.special=0),!0;case 6:return vn(e,4)&&(e.special=0),!0;case 25:return vn(e,3)&&(e.special=0),!0;case 40:return vn(e,1),Ue(e,1),e.special=0,!0;case 44:return vn(e,2)&&(e.special=0),!0;case 57:return $l(e)&&(e.special=0),!0;case 141:return vn(e,5),e.special=0,!0;case 12:return lr(e,0),e.special=0,!0;case 13:return lr(e,255),e.special=0,!0;case 17:return Wf(e),e.special=0,!0;case 35:return lr(e,35),e.special=0,!0;case 104:return Vf(e),e.special=0,!0;case 39:return on.teleport?.(e,t,n)&&(e.special=0),!0;case 125:return!n.player&&on.teleport?.(e,t,n)&&(e.special=0),!0;case 52:return on.exitLevel?.(!1),!0;case 124:return on.exitLevel?.(!0),!0;case 72:return vn(e,2),!0;case 73:return vn(e,3),!0;case 74:return $l(e),!0;case 75:return tt(e,2),!0;case 76:return tt(e,1),!0;case 77:return vn(e,4),!0;case 79:return lr(e,35),!0;case 80:return lr(e,0),!0;case 81:return lr(e,255),!0;case 82:return Ue(e,1),!0;case 83:return Ue(e,0),!0;case 84:return Ue(e,6),!0;case 86:return tt(e,3),!0;case 87:return Pt(e,0,0),!0;case 88:return Pt(e,1,0),!0;case 89:return jl(e),!0;case 90:return tt(e,0),!0;case 91:return Ue(e,3),!0;case 92:return Ue(e,7),!0;case 93:return Ue(e,8),!0;case 94:return Ue(e,9),!0;case 95:return Pt(e,3,0),!0;case 96:return Ue(e,5),!0;case 97:return on.teleport?.(e,t,n),!0;case 98:return Ue(e,2),!0;case 105:return tt(e,5),!0;case 106:return tt(e,6),!0;case 107:return tt(e,7),!0;case 120:return Pt(e,4,0),!0;case 126:return n.player||on.teleport?.(e,t,n),!0;case 128:return Ue(e,4),!0;case 129:return Ue(e,10),!0;default:return!1}}var c3=1073741824,bp=2147483648;var Xi=c3/18|0,s3=1048576,Ua=0,Vt=1;var Lo=!1;function l3(e,t,n){let r=t>>>19&8191,a=e.mo;a.momx=a.momx+ae(n,st[r])|0,a.momy=a.momy+ae(n,at[r])|0}function xp(e){let t=e.cmd,n=e.mo;n.angle=n.angle+(t.angleTurn<<16)>>>0,Lo=n.z<=n.floorZ,t.forwardMove!==0&&Lo&&l3(e,n.angle,t.forwardMove*2048),t.sideMove!==0&&Lo&&l3(e,n.angle-c3>>>0,t.sideMove*2048),(t.forwardMove!==0||t.sideMove!==0)&&n.state===qe.S_PLAY&&Qe(n,qe.S_PLAY_RUN1)}function u3(e,t){let n=e.mo;if(e.bob=ae(n.momx,n.momx)+ae(n.momy,n.momy)|0,e.bob>>=2,e.bob>s3&&(e.bob=s3),!Lo){e.viewZ=n.z+Fn|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0),e.viewZ=n.z+e.viewHeight|0;return}let r=8192/20*t&8191,a=ae(e.bob/2,at[r]);e.state===Ua&&(e.viewHeight=e.viewHeight+e.deltaViewHeight|0,e.viewHeight>Fn&&(e.viewHeight=Fn,e.deltaViewHeight=0),e.viewHeight<Fn/2&&(e.viewHeight=Fn/2,e.deltaViewHeight<=0&&(e.deltaViewHeight=1)),e.deltaViewHeight!==0&&(e.deltaViewHeight=e.deltaViewHeight+65536/4|0,e.deltaViewHeight===0&&(e.deltaViewHeight=1))),e.viewZ=n.z+e.viewHeight+a|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0)}var f3=1,n0=2,r0=4,vp=56,a0=3,_p=128,m3={gameMode:()=>"registered"};function d3(e){m3=e}function yp(e,t,n=m3.gameMode()){if(e.state===Vt||e.health<=0)return!1;let r=e.pendingWeapon!==Zn?e.pendingWeapon:e.readyWeapon,a=t;if(a===ce.wp_fist&&e.weaponOwned[ce.wp_chainsaw]&&r!==ce.wp_chainsaw&&(a=ce.wp_chainsaw),n==="commercial"&&a===ce.wp_shotgun&&e.weaponOwned[ce.wp_supershotgun]&&r!==ce.wp_supershotgun&&qi(e,ce.wp_supershotgun)&&(a=ce.wp_supershotgun),n==="shareware"&&(a===ce.wp_plasma||a===ce.wp_bfg)||!e.weaponOwned[a]||!qi(e,a)||a===r)return!1;let o=it[e.readyWeapon],i=o!==void 0&&e.psprites[sn].state===o.downState;return a===e.readyWeapon&&!i?e.pendingWeapon=Zn:e.pendingWeapon=a,!0}function Pp(e,t){let n=e.mo;if(o0(e),e.viewHeight>6*65536&&(e.viewHeight=e.viewHeight-65536|0),e.viewHeight<6*65536&&(e.viewHeight=6*65536),e.deltaViewHeight=0,e.pitch!==0&&(e.pitch*=.85,Math.abs(e.pitch)<.005&&(e.pitch=0)),Lo=n.z<=n.floorZ,u3(e,t),e.attacker&&e.attacker!==n){let r=Lt(n.x,n.y,e.attacker.x,e.attacker.y),a=r-n.angle>>>0;a<Xi||a>-Xi>>>0?(n.angle=r,e.damageCount&&e.damageCount--):a<bp?n.angle=n.angle+Xi>>>0:n.angle=n.angle-Xi>>>0}else e.damageCount&&e.damageCount--}function p3(e,t){let n=e.mo;if(n.flags&O.MF_JUSTATTACKED&&(e.cmd.angleTurn=0,e.cmd.forwardMove=51200/512|0,e.cmd.sideMove=0,n.flags&=~O.MF_JUSTATTACKED),e.state===Vt){Pp(e,t);return}if(n.reactionTime?n.reactionTime--:xp(e),u3(e,t),e.mo.sector?.special&&a3(e,t),e.cmd.buttons&_p&&(e.cmd.buttons=0),e.cmd.buttons&r0){let a=(e.cmd.buttons&vp)>>a0;yp(e,a)}e.cmd.buttons&n0?e.useDown||(sf(e),e.useDown=!0):e.useDown=!1,o0(e);let r=e.powers;r[1]&&r[1]++,r[0]&&r[0]--,r[2]&&!--r[2]&&(e.mo.flags&=~O.MF_SHADOW),r[5]&&r[5]--,r[3]&&r[3]--,e.damageCount&&e.damageCount--,e.bonusCount&&e.bonusCount--}var Ap=65536*6,Tp=65536*6,i0=128*65536,s0=32*65536,h3=40,sn=0,Wn=1,l0=2,Zn=-1;function S3(){return Array.from({length:l0},()=>({state:0,tics:0,sx:0,sy:0}))}var lt;function g3(e){lt=e}function Co(e,t){return t===ce.wp_plasma?e.checkNumForName("PLSGA0")>=0:t===ce.wp_bfg?e.checkNumForName("BFGGA0")>=0:t===ce.wp_supershotgun?e.checkNumForName("SHT2A0")>=0:t>=0&&t<ce.wp_nochange}var $i=64*65536,b3=2048*65536,Ga=0;function ln(e,t,n){let r=e.psprites[t];do{if(!n){r.state=0;break}let a=mt[n];if(r.state=n,r.tics=a.tics,a.action&&(Mp(a.action,e,r),!r.state))break;n=mt[r.state].nextState}while(!r.tics)}function x3(e){e.pendingWeapon===Zn&&(e.pendingWeapon=e.readyWeapon),e.pendingWeapon===ce.wp_chainsaw&&I(e.mo,"sfx_sawup");let t=it[e.pendingWeapon].upState;e.pendingWeapon=Zn,e.psprites[sn].sy=i0,ln(e,sn,t)}function wp(e){return e===ce.wp_bfg?h3:e===ce.wp_supershotgun?2:1}function qi(e,t){let n=it[t];return n?n.ammo===dt.am_noammo?!0:e.ammo[n.ammo]>=wp(t):!1}function c0(e){if(qi(e,e.readyWeapon))return!0;let t=n=>!lt?.weaponAvailable||lt.weaponAvailable(n);do e.weaponOwned[ce.wp_plasma]&&e.ammo[dt.am_cell]&&t(ce.wp_plasma)?e.pendingWeapon=ce.wp_plasma:e.weaponOwned[ce.wp_supershotgun]&&e.ammo[dt.am_shell]>2&&t(ce.wp_supershotgun)?e.pendingWeapon=ce.wp_supershotgun:e.weaponOwned[ce.wp_chaingun]&&e.ammo[dt.am_clip]?e.pendingWeapon=ce.wp_chaingun:e.weaponOwned[ce.wp_shotgun]&&e.ammo[dt.am_shell]?e.pendingWeapon=ce.wp_shotgun:e.ammo[dt.am_clip]?e.pendingWeapon=ce.wp_pistol:e.weaponOwned[ce.wp_chainsaw]?e.pendingWeapon=ce.wp_chainsaw:e.weaponOwned[ce.wp_missile]&&e.ammo[dt.am_misl]?e.pendingWeapon=ce.wp_missile:e.weaponOwned[ce.wp_bfg]&&e.ammo[dt.am_cell]>40&&t(ce.wp_bfg)?e.pendingWeapon=ce.wp_bfg:e.pendingWeapon=ce.wp_fist;while(e.pendingWeapon===Zn);return ln(e,sn,it[e.readyWeapon].downState),!1}function v3(e){c0(e)&&(Qe(e.mo,qe.S_PLAY_ATK1),ln(e,sn,it[e.readyWeapon].atkState),lt.noiseAlert(e.mo,e.mo))}function _3(e){ln(e,sn,it[e.readyWeapon].downState)}function y3(e,t){let n=e.mo;if((n.state===qe.S_PLAY_ATK1||n.state===qe.S_PLAY_ATK2)&&Qe(n,qe.S_PLAY),e.readyWeapon===ce.wp_chainsaw&&t.state===qe.S_SAW&&I(n,"sfx_sawidl"),e.pendingWeapon!==Zn||!e.health){ln(e,sn,it[e.readyWeapon].downState);return}if(e.cmd.buttons&1){if(!e.attackDown||e.readyWeapon!==ce.wp_missile&&e.readyWeapon!==ce.wp_bfg){e.attackDown=!0,v3(e);return}}else e.attackDown=!1;let r=128*Ep()&8191;t.sx=65536+ae(e.bob,st[r])|0,r&=8192/2-1,t.sy=s0+ae(e.bob,at[r])|0}function u0(e,t){e.cmd.buttons&1&&e.pendingWeapon===Zn&&e.health?(e.refire++,v3(e)):(e.refire=0,c0(e))}function P3(e,t){c0(e)}function A3(e,t){if(t.sy=t.sy+Ap|0,!(t.sy<i0)){if(e.state===Vt){t.sy=i0;return}if(!e.health){ln(e,sn,0);return}e.readyWeapon=e.pendingWeapon,x3(e)}}function T3(e,t){t.sy=t.sy-Tp|0,!(t.sy>s0)&&(t.sy=s0,ln(e,sn,it[e.readyWeapon].readyState))}function w3(e,t){Qe(e.mo,qe.S_PLAY_ATK2),ln(e,Wn,it[e.readyWeapon].flashState)}function Qi(e){let t=e.player,n=t?Gr(t.pitch):0;if(t&&t.autoAim===!1){Ga=n;return}let r=e.angle;Ga=lt.aimLineAttack(e,r,1024*65536,n),lt.lineTarget()||(r=r+(1<<26)>>>0,Ga=lt.aimLineAttack(e,r,1024*65536,n),lt.lineTarget()||(r=r-(2<<26)>>>0,Ga=lt.aimLineAttack(e,r,1024*65536,n)))}function f0(e,t){let n=5*(oe()%3+1),r=e.angle;t||(r=r+(oe()-oe()<<18)>>>0),lt.lineAttack(e,r,b3,Ga,n)}function M3(e,t){let n=oe()%10+1<<1;e.powers[1]&&(n*=10);let r=e.mo,a=r.angle+(oe()-oe()<<18)>>>0,o=Gr(e.pitch),i=e.autoAim!==!1,s=i?lt.aimLineAttack(r,a,$i,o):o;lt.lineAttack(r,a,$i,s,n);let l=i?lt.lineTarget():lt.lastShootTarget?.()??lt.lineTarget();l&&(I(r,"sfx_punch"),r.angle=Lt(r.x,r.y,l.x,l.y))}function E3(e,t){let n=e.mo;I(n,"sfx_pistol"),Qe(n,qe.S_PLAY_ATK2),e.ammo[it[e.readyWeapon].ammo]--,ln(e,Wn,it[e.readyWeapon].flashState),Qi(n),f0(n,!e.refire)}function L3(e,t){let n=e.mo;I(n,"sfx_shotgn"),Qe(n,qe.S_PLAY_ATK2),e.ammo[it[e.readyWeapon].ammo]--,ln(e,Wn,it[e.readyWeapon].flashState),Qi(n);for(let r=0;r<7;r++)f0(n,!1)}function C3(e,t){let n=e.mo;e.ammo[it[e.readyWeapon].ammo]&&(I(n,"sfx_pistol"),Qe(n,qe.S_PLAY_ATK2),e.ammo[it[e.readyWeapon].ammo]--,ln(e,Wn,it[e.readyWeapon].flashState+t.state-qe.S_CHAIN1),Qi(n),f0(n,!e.refire))}function N3(e,t){let n=2*(oe()%10+1),r=e.mo,a=r.angle+(oe()-oe()<<18)>>>0,o=Gr(e.pitch),i=e.autoAim!==!1,s=i?lt.aimLineAttack(r,a,$i+1,o):o;lt.lineAttack(r,a,$i+1,s,n);let l=i?lt.lineTarget():lt.lastShootTarget?.()??lt.lineTarget();if(!l){I(r,"sfx_sawful");return}I(r,"sfx_sawhit");let c=Lt(r.x,r.y,l.x,l.y),f=c-r.angle>>>0;f>Yt?(f|0)<-It/20?r.angle=c+It/21>>>0:r.angle=r.angle-It/20>>>0:f>It/20?r.angle=c-It/21>>>0:r.angle=r.angle+It/20>>>0,r.flags|=O.MF_JUSTATTACKED}function R3(e,t){e.ammo[it[e.readyWeapon].ammo]--,lt.spawnPlayerMissile(e.mo,V.MT_ROCKET)}function k3(e,t){e.ammo[it[e.readyWeapon].ammo]--,ln(e,Wn,it[e.readyWeapon].flashState+(oe()&1)),lt.spawnPlayerMissile(e.mo,V.MT_PLASMA)}function I3(e,t){e.ammo[it[e.readyWeapon].ammo]-=h3,lt.spawnPlayerMissile(e.mo,V.MT_BFG)}function O3(e,t){I(e.mo,"sfx_bfg")}function D3(e){let t=e.target;if(!t)return;let n=t.player,r=n?n.autoAim!==!1:!0,a=n?Gr(n.pitch):0;for(let o=0;o<40;o++){let i=e.angle-It/2+It/40*o>>>0,s;if(r?(lt.aimLineAttack(t,i,1024*65536,a),s=lt.lineTarget()):s=lt.traceLineTarget?.(t,i,1024*65536,a)??null,!s)continue;lt.spawnMobj(s.x,s.y,s.z+(s.height>>2)|0,V.MT_EXTRABFG);let l=0;for(let c=0;c<15;c++)l+=(oe()&7)+1;lt.damageMobj(s,t,t,l)}}function F3(e,t){let n=e.mo;I(n,"sfx_dshtgn"),Qe(n,qe.S_PLAY_ATK2),e.ammo[it[e.readyWeapon].ammo]-=2,ln(e,Wn,it[e.readyWeapon].flashState),Qi(n);for(let r=0;r<20;r++){let a=5*(oe()%3+1),o=n.angle+(oe()-oe()<<19)>>>0;lt.lineAttack(n,o,b3,Ga+(oe()-oe()<<5)|0,a)}}function U3(e,t){I(e.mo,"sfx_dbopn")}function G3(e,t){I(e.mo,"sfx_dbload")}function H3(e,t){I(e.mo,"sfx_dbcls"),u0(e,t)}function B3(e,t){e.extraLight=0}function Z3(e,t){e.extraLight=1}function W3(e,t){e.extraLight=2}function V3(e){for(let t=0;t<l0;t++)e.psprites[t].state=0;e.pendingWeapon=e.readyWeapon,x3(e)}function o0(e){for(let t=0;t<l0;t++){let n=e.psprites[t];n.state&&n.tics!==-1&&(n.tics--,n.tics||ln(e,t,mt[n.state].nextState))}e.psprites[Wn].sx=e.psprites[sn].sx,e.psprites[Wn].sy=e.psprites[sn].sy}var z3=new Map;function K3(e){for(let[t,n]of Object.entries(e))z3.set(t,n)}function Mp(e,t,n){z3.get(e)?.(t,n)}var j3=()=>0;function Y3(e){j3=e}var Ep=()=>j3();var No=0;function X3(){No=0}function q3(e){No=e|0}function zt(){return No}function m0(e){for(let t of e)p3(t,No);xu(),qf(),n3(),No++}var Cp=100,Np=[0,100,200],Rp={ARM1:"PICKED UP THE ARMOR",ARM2:"PICKED UP THE MEGAARMOR",BON1:"PICKED UP A HEALTH BONUS",BON2:"PICKED UP AN ARMOR BONUS",SOUL:"PICKED UP A SOULSPHERE",MEGA:"PICKED UP A MEGASPHERE",BKEY:"PICKED UP A BLUE KEYCARD",YKEY:"PICKED UP A YELLOW KEYCARD",RKEY:"PICKED UP A RED KEYCARD",BSKU:"PICKED UP A BLUE SKULL KEY",YSKU:"PICKED UP A YELLOW SKULL KEY",RSKU:"PICKED UP A RED SKULL KEY",STIM:"PICKED UP A STIMPACK",MEDI:"PICKED UP A MEDIKIT",PINV:"PICKED UP INVULNERABILITY",PSTR:"PICKED UP BERSERK",PINS:"PICKED UP PARTIAL INVISIBILITY",SUIT:"PICKED UP A RADIATION SUIT",PMAP:"PICKED UP THE AREA MAP",PVIS:"PICKED UP LIGHT GOGGLES",CLIP:"PICKED UP A CLIP",AMMO:"PICKED UP A BOX OF BULLETS",ROCK:"PICKED UP A ROCKET",BROK:"PICKED UP A BOX OF ROCKETS",CELL:"PICKED UP AN ENERGY CELL",CELP:"PICKED UP AN ENERGY CELL PACK",SHEL:"PICKED UP SOME SHOTGUN SHELLS",SBOX:"PICKED UP A BOX OF SHELLS",BPAK:"PICKED UP A BACKPACK",BFUG:"PICKED UP THE BFG9000",MGUN:"PICKED UP THE CHAINGUN",CSAW:"PICKED UP THE CHAINSAW",LAUN:"PICKED UP THE ROCKET LAUNCHER",PLAS:"PICKED UP THE PLASMA GUN",SHOT:"PICKED UP THE SHOTGUN",SGN2:"PICKED UP THE SUPER SHOTGUN"};function Vn(e,t,n){if(t===dt.am_noammo||t<0||t>=Lr.length||e.ammo[t]===e.maxAmmo[t])return!1;let r=n?n*Ls[t]:Ls[t]/2|0,a=Ji.skill();(a===0||a===4)&&(r<<=1);let o=e.ammo[t];if(e.ammo[t]+=r,e.ammo[t]>e.maxAmmo[t]&&(e.ammo[t]=e.maxAmmo[t]),o)return!0;switch(t){case dt.am_clip:e.readyWeapon===ce.wp_fist&&(e.pendingWeapon=e.weaponOwned[ce.wp_chaingun]?ce.wp_chaingun:ce.wp_pistol);break;case dt.am_shell:(e.readyWeapon===ce.wp_fist||e.readyWeapon===ce.wp_pistol)&&e.weaponOwned[ce.wp_shotgun]&&(e.pendingWeapon=ce.wp_shotgun);break;case dt.am_cell:(e.readyWeapon===ce.wp_fist||e.readyWeapon===ce.wp_pistol)&&e.weaponOwned[ce.wp_plasma]&&(e.pendingWeapon=ce.wp_plasma);break;case dt.am_misl:e.readyWeapon===ce.wp_fist&&e.weaponOwned[ce.wp_missile]&&(e.pendingWeapon=ce.wp_missile);break;default:break}return!0}function Xr(e,t,n){let r=it[t].ammo,a=!1,o=!1;return r!==dt.am_noammo&&(a=Vn(e,r,n?1:2)),e.weaponOwned[t]||(o=!0,e.weaponOwned[t]=!0,e.pendingWeapon=t),o||a}function p0(e,t){return e.health>=100?!1:(e.health+=t,e.health>100&&(e.health=100),e.mo&&(e.mo.health=e.health),!0)}function d0(e,t){let n=Np[t];return e.armorPoints>=n?!1:(e.armorType=t,e.armorPoints=n,!0)}function Ha(e,t){e.cards[t]||(e.bonusCount=$3,e.cards[t]=!0)}var kp=1050,Ip=2100,Op=4200,Dp=2100;function Ar(e,t){switch(t){case 0:return e.powers[t]=kp,!0;case 2:return e.powers[t]=Ip,e.mo&&(e.mo.flags|=O.MF_SHADOW),!0;case 5:return e.powers[t]=Op,!0;case 3:return e.powers[t]=Dp,!0;case 1:return p0(e,100),e.powers[t]=1,!0;default:return e.powers[t]?!1:(e.powers[t]=1,!0)}}var $3=6;function Q3(e,t){let n=e.z-t.z;if(n>t.height||n<-8*65536)return;let r=t.player;if(!r||t.health<=0)return;let a=On[e.sprite];switch(a){case"ARM1":if(!d0(r,1))return;break;case"ARM2":if(!d0(r,2))return;break;case"BON1":r.health++,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"BON2":r.armorPoints++,r.armorPoints>200&&(r.armorPoints=200),r.armorType||(r.armorType=1);break;case"SOUL":r.health+=100,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"MEGA":r.health=200,r.mo&&(r.mo.health=r.health),d0(r,2);break;case"BKEY":Ha(r,0);break;case"YKEY":Ha(r,1);break;case"RKEY":Ha(r,2);break;case"BSKU":Ha(r,3);break;case"YSKU":Ha(r,4);break;case"RSKU":Ha(r,5);break;case"STIM":if(!p0(r,10))return;break;case"MEDI":if(!p0(r,25))return;break;case"PINV":if(!Ar(r,0))return;break;case"PSTR":if(!Ar(r,1))return;r.readyWeapon!==ce.wp_fist&&(r.pendingWeapon=ce.wp_fist);break;case"PINS":if(!Ar(r,2))return;break;case"SUIT":if(!Ar(r,3))return;break;case"PMAP":if(!Ar(r,4))return;break;case"PVIS":if(!Ar(r,5))return;break;case"CLIP":if(!Vn(r,dt.am_clip,e.flags&O.MF_DROPPED?0:1))return;break;case"AMMO":if(!Vn(r,dt.am_clip,5))return;break;case"ROCK":if(!Vn(r,dt.am_misl,1))return;break;case"BROK":if(!Vn(r,dt.am_misl,5))return;break;case"CELL":if(!Vn(r,dt.am_cell,1))return;break;case"CELP":if(!Vn(r,dt.am_cell,5))return;break;case"SHEL":if(!Vn(r,dt.am_shell,1))return;break;case"SBOX":if(!Vn(r,dt.am_shell,5))return;break;case"BPAK":{if(!r.backpack){for(let s=0;s<Lr.length;s++)r.maxAmmo[s]=Lr[s]*2;r.backpack=!0}for(let s=0;s<Lr.length;s++)Vn(r,s,1);break}case"BFUG":if(!Xr(r,ce.wp_bfg,!1))return;break;case"MGUN":if(!Xr(r,ce.wp_chaingun,(e.flags&O.MF_DROPPED)!==0))return;break;case"CSAW":if(!Xr(r,ce.wp_chainsaw,!1))return;break;case"LAUN":if(!Xr(r,ce.wp_missile,!1))return;break;case"PLAS":if(!Xr(r,ce.wp_plasma,!1))return;break;case"SHOT":if(!Xr(r,ce.wp_shotgun,(e.flags&O.MF_DROPPED)!==0))return;break;case"SGN2":if(!Xr(r,ce.wp_supershotgun,(e.flags&O.MF_DROPPED)!==0))return;break;default:return}e.flags&O.MF_COUNTITEM&&r.itemCount++,tr(e),r.bonusCount+=$3;let o=Rp[a];o&&(r.message=o);let i=["BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2"].includes(a)?"sfx_wpnup":["SOUL","MEGA","PINV","PSTR","PINS","SUIT","PMAP","PVIS"].includes(a)?"sfx_getpow":"sfx_itemup";I(null,i)}function h0(e,t){if(t.flags&=~(O.MF_SHOOTABLE|O.MF_FLOAT|O.MF_SKULLFLY),t.type!==V.MT_SKULL&&(t.flags&=~O.MF_NOGRAVITY),t.flags|=O.MF_CORPSE|O.MF_DROPOFF,t.height>>=2,t.flags&O.MF_COUNTKILL)if(e&&e.player)e.player.killCount++;else{let o=Ji.player();o&&o.killCount++}t.player&&(t.flags&=~O.MF_SOLID,t.player.state=Vt,_3(t.player));let n=_e[t.type];t.health<-n.spawnHealth&&n.xdeathState?Qe(t,n.xdeathState):Qe(t,n.deathState),t.tics-=oe()&3,t.tics<1&&(t.tics=1);let r;switch(t.type){case V.MT_WOLFSS:case V.MT_POSSESSED:r=V.MT_CLIP;break;case V.MT_SHOTGUY:r=V.MT_SHOTGUN;break;case V.MT_CHAINGUY:r=V.MT_CHAINGUN;break;default:return}let a=Ot(t.x,t.y,br,r);a.flags|=O.MF_DROPPED}var Ji={skill:()=>2,player:()=>null};function J3(e){Ji=e}function Ro(e,t,n,r){if(!(e.flags&O.MF_SHOOTABLE)||e.health<=0)return;e.flags&O.MF_SKULLFLY&&(e.momx=e.momy=e.momz=0);let a=e.player;if(a&&Ji.skill()===0&&(r>>=1),t&&!(e.flags&O.MF_NOCLIP)&&(!n||!n.player||n.player.readyWeapon!==ce.wp_chainsaw)){let o=Lt(t.x,t.y,e.x,e.y),i=r*8192*100/_e[e.type].mass|0;r<40&&r>e.health&&e.z-t.z>64*65536&&oe()&1&&(o=o+Yt>>>0,i*=4);let s=o>>>19&8191;e.momx=e.momx+ae(i,st[s])|0,e.momy=e.momy+ae(i,at[s])|0}if(a){if(e.sector&&e.sector.special===11&&r>=e.health&&(r=e.health-1),r<1e3&&(a.cheatGod||a.powers[0]))return;if(a.armorType){let o=a.armorType===1?Math.floor(r/3):Math.floor(r/2);a.armorPoints<=o&&(o=a.armorPoints,a.armorType=0),a.armorPoints-=o,r-=o}a.health-=r,a.health<0&&(a.health=0),a.attacker=n,a.damageCount+=r,a.damageCount>100&&(a.damageCount=100)}if(e.health-=r,e.health<=0){h0(n,e);return}oe()<_e[e.type].painChance&&!(e.flags&O.MF_SKULLFLY)&&(e.flags|=O.MF_JUSTHIT,Qe(e,_e[e.type].painState)),e.reactionTime=0,(!e.threshold||e.type===V.MT_VILE)&&n&&n!==e&&n.type!==V.MT_VILE&&(e.target=n,e.threshold=Cp,e.state===_e[e.type].spawnState&&_e[e.type].seeState!==qe.S_NULL&&Qe(e,_e[e.type].seeState))}var e4={A_Look:Vu,A_Chase:wa,A_FaceTarget:vt,A_PosAttack:Ku,A_SPosAttack:ju,A_CPosAttack:s2,A_CPosRefire:l2,A_SpidRefire:c2,A_BspiAttack:u2,A_TroopAttack:Yu,A_SargAttack:Xu,A_HeadAttack:qu,A_BruisAttack:Qu,A_CyberAttack:$u,A_SkullAttack:Tl,A_SkelMissile:Ju,A_SkelWhoosh:t2,A_SkelFist:n2,A_Tracer:e2,A_FatRaise:r2,A_FatAttack1:a2,A_FatAttack2:o2,A_FatAttack3:i2,A_VileStart:b2,A_VileTarget:_2,A_VileAttack:y2,A_VileChase:P2,A_StartFire:x2,A_Fire:po,A_FireCrackle:v2,A_PainAttack:T2,A_PainDie:w2,A_Explode:f2,A_Fall:Mi,A_Scream:O2,A_XScream:D2,A_Pain:F2,A_PlayerScream:m2,A_BossDeath:S2,A_KeenDie:g2,A_Metal:d2,A_BabyMetal:p2,A_Hoof:h2,A_BrainAwake:M2,A_BrainPain:E2,A_BrainScream:L2,A_BrainExplode:C2,A_BrainDie:N2,A_BrainSpit:R2,A_SpawnSound:k2,A_SpawnFly:I2},t4={A_WeaponReady:y3,A_ReFire:u0,A_CheckReload:P3,A_Lower:A3,A_Raise:T3,A_GunFlash:w3,A_Punch:M3,A_Saw:N3,A_FirePistol:E3,A_FireShotgun:L3,A_FireShotgun2:F3,A_FireCGun:C3,A_FireMissile:R3,A_FirePlasma:k3,A_FireBFG:I3,A_BFGsound:O3,A_OpenShotgun2:U3,A_LoadShotgun2:G3,A_CloseShotgun2:H3,A_Light0:B3,A_Light1:Z3,A_Light2:W3},Fp=Array.from({length:qe.S_SARG_PAIN2-qe.S_SARG_RUN1+1},(e,t)=>mt[qe.S_SARG_RUN1+t].tics),Up=_e[V.MT_BRUISERSHOT].speed,Gp=_e[V.MT_HEADSHOT].speed,Hp=_e[V.MT_TROOPSHOT].speed;function Bp(e){for(let t=qe.S_SARG_RUN1;t<=qe.S_SARG_PAIN2;t++){let n=Fp[t-qe.S_SARG_RUN1];mt[t].tics=e?n>>1:n}_e[V.MT_BRUISERSHOT].speed=e?20*65536:Up,_e[V.MT_HEADSHOT].speed=e?20*65536:Gp,_e[V.MT_TROOPSHOT].speed=e?20*65536:Hp}function Zp(e){let t=e.nodes.length-1;return(n,r)=>{if(t<0)return 0;let a=t;for(;!(a&32768);){let o=e.nodes[a],i=o.dx|0,s=o.dy|0,l=o.x<<16|0,c=o.y<<16|0,f;if(i===0)f=n<=l?s>0?1:0:s<0?1:0;else if(s===0)f=r<=c?i<0?1:0:i>0?1:0;else{let d=n-l|0,h=r-c|0;((s^i^d^h)&2147483648)!==0?f=((s^d)&2147483648)!==0?1:0:f=ae(h,i)<ae(s,d)?0:1}a=o.children[f]}return a&32767}}function Wp(e){return t=>{let n=e.subSectors[t];if(!n)return 0;let r=e.segs[n.firstSeg];if(!r)return 0;let a=e.lineDefs[r.lineDef];return a?e.sideDefs[a.sideNum[r.side]]?.sector??0:0}}function S0(e,t,n=$n,r={}){n=Math.max(fl,Math.min(Ht,n|0));let a=!!(r.fastMonsters||n===Ht),o=!!(r.respawnMonsters||n===Ht);Bp(a);let i=null,s=null,l=uc(e,t),c=gu(l),f=sc(e),d=Zp(l),h=Wp(l),m=(p,u)=>c.sectors[h(d(p,u))];ou(l,{sectorAt:m,subSectorAt:d}),Ki(new Set(f.keys()),l.sideDefs),Z2({sectorAt:m,subSectorAt:d,tryMove:Vr,slideMove:lf,explodeMissile:Rl,ceilingLine:()=>xo,checkPosition:vo,skill:()=>n,respawnMonsters:()=>o,levelTime:zt}),$2(c,{sectorAt:m,useSpecialLine:(p,u,g)=>{e0(p,u,g)},crossSpecialLine:(p,u,g)=>{i3(c.lines[p],u,g)},touchSpecialThing:Q3,levelTime:zt}),pf({changeSector:of,textureHeight:p=>f.get(p)}),hf(c),gf(zt),Ef(c),Cf(zt),If(c),Of(zt),Mu(c),yf(c),uf(c,{teleportMove:tf,spawnMobj:Ot,sectorOfSubSector:p=>c.sectors[h(p)]}),e3({exitLevel:p=>{s=p?"secret":"normal"},teleport:ff,damageMobj:Ro}),Hu({players:()=>[i,null,null,null],tryMove:Vr,takeSpecHits:Q2,useSpecialLine:(p,u,g)=>e0(p,c.lines[u],g),aimLineAttack:Hi,lineAttack:Zl,damageMobj:Ro,spawnMissile:j2,spawnMobj:Ot,spawnPuff:Ma,radiusAttack:rf,setThingPosition:Qn,unsetThingPosition:Ir,gameTic:zt,lines:()=>c.lines,commercial:()=>e.checkNumForName("MAP01")>=0,skill:()=>n,fastMonsters:()=>a,floatOk:()=>Oi,tmFloorZ:()=>bn,checkPosition:vo,blockMapOrigin:()=>({x:l.blockMap.originX<<16,y:l.blockMap.originY<<16}),blockThingsIterator:Tn,painShootSkull:(p,u)=>A2(p,u,()=>{let g=0;for(let x of c.sectors)for(let v=x.thingList;v;v=v.snext)v.type===V.MT_SKULL&&g++;return g}),bossDeath:p=>{let u=l.name.toUpperCase(),g=/^MAP(\d{2})$/.exec(u),x=/^E(\d)M(\d)$/.exec(u);if(g){if(Number(g[1])!==7||p.type!==V.MT_FATSO&&p.type!==V.MT_BABY)return}else if(x){let v=Number(x[1]),T=Number(x[2]);if(v===1){if(T!==8||p.type!==V.MT_BRUISER)return}else if(v===2){if(T!==8||p.type!==V.MT_CYBORG)return}else if(v===3){if(T!==8||p.type!==V.MT_SPIDER)return}else if(v===4)if(T===6){if(p.type!==V.MT_CYBORG)return}else if(T===8){if(p.type!==V.MT_SPIDER)return}else return;else if(T!==8)return}else return;if(!(!i||i.health<=0)){for(let v of c.sectors)for(let T=v.thingList;T;T=T.snext)if(T!==p&&T.type===p.type&&T.health>0)return;if(g){if(p.type===V.MT_FATSO){Ue({tag:666},1);return}if(p.type===V.MT_BABY){Ue({tag:667},5);return}}else if(x){let v=Number(x[1]),T=Number(x[2]);if(v===1){Ue({tag:666},1);return}if(v===4){if(T===6){tt({tag:666},6);return}if(T===8){Ue({tag:666},1);return}}}s="normal"}},keenDie:p=>{for(let u of c.sectors)for(let g=u.thingList;g;g=g.snext)if(g!==p&&g.type===p.type&&g.health>0)return;tt({tag:666},3)}}),J2({damageMobj:Ro,shootSpecialLine:o3}),J3({skill:()=>n,player:()=>i});let S=rc(e);d3({gameMode:()=>S}),Y2({aimLineAttack:Hi,lineTarget:()=>Ea}),g3({aimLineAttack:Hi,lineAttack:Zl,lineTarget:()=>Ea,lastShootTarget:()=>Gi,traceLineTarget:ef,spawnPlayerMissile:X2,spawnMobj:Ot,damageMobj:Ro,noiseAlert:Wu,weaponAvailable:p=>Co(e,p)}),Y3(zt),yu({...e4,A_BFGSpray:D3}),K3(t4);let b=Es.filter(p=>!(p in e4)&&!(p in t4)&&p!=="A_BFGSpray");return b.length&&console.warn(`${b.length} action(s) unimplemented: ${b.join(", ")}`),bu(),Uf(c),{map:l,sim:c,skill:n,fastMonsters:a,respawnMonsters:o,subSectorAt:d,sectorAt:m,exitRequested:()=>s,setPlayer:p=>{i=p}}}function n4(e,t,n=$n,r,a={}){let o=r!==void 0&&"health"in r,i=o?r:void 0,s=o?a:r??a;n=Math.max(fl,Math.min(Ht,n|0));let l=!!s.noMonsters,c=S0(e,t,n,s),{map:f,sim:d,fastMonsters:h,respawnMonsters:m,subSectorAt:S,sectorAt:b,exitRequested:p}=c;X3(),O1();let u=e.lumpNum(e.getNumForName(t)+1),g=new DataView(u.buffer,u.byteOffset,u.byteLength),x=8,v=16,T=n===0?1:n===4?4:1<<n-1,R=null,P=0,w=0;for(let Z=0;Z+10<=u.length;Z+=10){let j=g.getInt16(Z,!0),ee=g.getInt16(Z+2,!0),$=g.getInt16(Z+4,!0),Q=g.getInt16(Z+6,!0),U=g.getInt16(Z+8,!0);if(Q===1){R=Ot(j<<16,ee<<16,br,V.MT_PLAYER),R.angle=kr*($/45|0)>>>0;continue}if(Q<=4||U&v||!(U&T))continue;let be=Ms.get(Q);if(be===void 0)continue;let N=_e[be];if(l&&(be===V.MT_SKULL||N.flags&O.MF_COUNTKILL))continue;let J=N.flags&O.MF_SPAWNCEILING?co:br,Pe=Ot(j<<16,ee<<16,J,be);Pe.spawnPoint={x:j,y:ee,angle:$,type:Q,options:U},Pe.tics>0&&(Pe.tics=1+oe()%Pe.tics),N.flags&O.MF_COUNTKILL&&P++,N.flags&O.MF_COUNTITEM&&w++,Pe.angle=kr*($/45|0)>>>0,U&x&&(Pe.flags|=O.MF_AMBUSH)}if(!R)throw new Error(`${t}: no player 1 start`);let y=R,M={mo:y,message:"",viewZ:0,viewHeight:Fn,deltaViewHeight:0,bob:0,health:100,state:Ua,armorPoints:0,armorType:0,ammo:[50,0,0,0],maxAmmo:[...Lr],weaponOwned:Array.from({length:9},(Z,j)=>j===ce.wp_fist||j===ce.wp_pistol),readyWeapon:ce.wp_pistol,pendingWeapon:Zn,cards:[!1,!1,!1,!1,!1,!1],powers:[0,0,0,0,0,0],attacker:null,damageCount:0,bonusCount:0,killCount:0,itemCount:0,secretCount:0,attackDown:!1,backpack:!1,cheatGod:!1,cheatNoClip:!1,psprites:S3(),extraLight:0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:0,useDown:!1,pitch:0,autoAim:!0};c.setPlayer(M),y.player=M,M.viewZ=y.z+M.viewHeight|0,i&&i.state!==Vt&&i.health>0&&(M.health=i.health,M.armorPoints=i.armorPoints,M.armorType=i.armorType,M.ammo=[...i.ammo],M.maxAmmo=[...i.maxAmmo],M.weaponOwned=[...i.weaponOwned],M.readyWeapon=i.readyWeapon,M.backpack=i.backpack,M.cheatGod=i.cheatGod,M.cheatNoClip=i.cheatNoClip,y.health=i.health,M.cheatNoClip&&(y.flags|=O.MF_NOCLIP)),V3(M);let B=Xf();return t3(d.lines,f.sideDefs),{map:f,sim:d,player:M,skill:n,fastMonsters:h,respawnMonsters:m,subSectorAt:S,sectorAt:b,exitRequested:p,totalKills:P,totalItems:w,totalSecret:B}}var kn=6,b0=23,x0="WEBGPU_DOOM_SAVE",ko=1,r4="webgpu-doom:save:",v0=e=>`${r4}slot:${e}`,a4=e=>`${r4}meta:${e}`;function o4(){try{if(typeof globalThis.localStorage<"u")return globalThis.localStorage}catch{}return Vp()}function Vp(){let e=new Map;return{getItem:t=>e.get(t)??null,setItem:(t,n)=>{e.set(t,n)},removeItem:t=>{e.delete(t)}}}function g0(e){let t="";for(let n of e.toUpperCase()){let r=n.charCodeAt(0);if((r===32||r>=33&&r<=95)&&(t+=n,t.length>=b0))break}return t}function i4(e,t,n){let{map:r,sim:a,player:o}=e,i=va().filter(u=>!u.removed&&u.save),s=new Map,l=0;for(let u of i)u.save.kind==="mobj"&&s.set(u.save.data,l++);let c=u=>u?s.get(u)??-1:-1,f=a.sectors.map(u=>({floorHeight:u.floorHeight,ceilingHeight:u.ceilingHeight,floorPic:u.floorPic,ceilingPic:u.ceilingPic,lightLevel:u.lightLevel,special:u.special,tag:u.tag,soundTargetId:c(u.soundTarget),soundTraversed:u.soundTraversed})),d=a.lines.map(u=>({flags:u.flags,special:u.special,tag:u.tag,seen:u.seen})),h=r.sideDefs.map(u=>({textureOffset:u.textureOffset,rowOffset:u.rowOffset,topTexture:u.topTexture,bottomTexture:u.bottomTexture,midTexture:u.midTexture})),m=[];for(let u of i){let{kind:g,data:x}=u.save;switch(g){case"mobj":{let v=x;m.push({kind:"mobj",id:s.get(v),x:v.x,y:v.y,z:v.z,angle:v.angle>>>0,momx:v.momx,momy:v.momy,momz:v.momz,radius:v.radius,height:v.height,floorZ:v.floorZ,ceilingZ:v.ceilingZ,type:v.type,state:v.state,tics:v.tics,sprite:v.sprite,frame:v.frame,flags:v.flags,health:v.health,targetId:c(v.target),tracerId:c(v.tracer),lastLook:v.lastLook,reactionTime:v.reactionTime,threshold:v.threshold,moveDir:v.moveDir,moveCount:v.moveCount,spawnPoint:v.spawnPoint?{...v.spawnPoint}:void 0});break}case"door":{let v=x;m.push({kind:"door",sector:v.sector.index,type:v.type,topHeight:v.topHeight,speed:v.speed,direction:v.direction,topWait:v.topWait,topCountdown:v.topCountdown});break}case"plat":{let v=x;m.push({kind:"plat",sector:v.sector.index,speed:v.speed,low:v.low,high:v.high,wait:v.wait,count:v.count,status:v.status,oldStatus:v.oldStatus,crush:v.crush,tag:v.tag,type:v.type});break}case"floor":{let v=x;m.push({kind:"floor",sector:v.sector.index,type:v.type,crush:v.crush,direction:v.direction,newSpecial:v.newSpecial,texture:v.texture,floorDestHeight:v.floorDestHeight,speed:v.speed});break}case"ceiling":{let v=x;m.push({kind:"ceiling",sector:v.sector.index,type:v.type,bottomHeight:v.bottomHeight,topHeight:v.topHeight,speed:v.speed,crush:v.crush,direction:v.direction,tag:v.tag,oldDirection:v.oldDirection});break}case"lightFlash":{let v=x;m.push({kind:"lightFlash",sector:v.sector.index,count:v.count,maxLight:v.maxLight,minLight:v.minLight,maxTime:v.maxTime,minTime:v.minTime});break}case"strobe":{let v=x;m.push({kind:"strobe",sector:v.sector.index,count:v.count,minLight:v.minLight,maxLight:v.maxLight,darkTime:v.darkTime,brightTime:v.brightTime});break}case"glow":{let v=x;m.push({kind:"glow",sector:v.sector.index,minLight:v.minLight,maxLight:v.maxLight,direction:v.direction});break}case"fireFlicker":{let v=x;m.push({kind:"fireFlicker",sector:v.sector.index,count:v.count,maxLight:v.maxLight,minLight:v.minLight});break}}}let{rndIndex:S,prndIndex:b}=F1(),p={moId:c(o.mo),viewZ:o.viewZ,viewHeight:o.viewHeight,deltaViewHeight:o.deltaViewHeight,bob:o.bob,health:o.health,state:o.state,armorPoints:o.armorPoints,armorType:o.armorType,ammo:[...o.ammo],maxAmmo:[...o.maxAmmo],weaponOwned:[...o.weaponOwned],readyWeapon:o.readyWeapon,pendingWeapon:o.pendingWeapon,cards:[...o.cards],powers:[...o.powers],attackerId:c(o.attacker),damageCount:o.damageCount,bonusCount:o.bonusCount,killCount:o.killCount,itemCount:o.itemCount,secretCount:o.secretCount,attackDown:o.attackDown,useDown:o.useDown,backpack:o.backpack,cheatGod:o.cheatGod,cheatNoClip:o.cheatNoClip,psprites:o.psprites.map(u=>({state:u.state,tics:u.tics,sx:u.sx,sy:u.sy})),extraLight:o.extraLight,refire:o.refire};return{magic:x0,version:ko,description:g0(n),savedAt:Date.now(),mapName:r.name,skill:t,levelTime:zt(),rndIndex:S,prndIndex:b,totalKills:e.totalKills,totalItems:e.totalItems,totalSecret:e.totalSecret,sectors:f,lines:d,sideDefs:h,thinkers:m,buttons:Qf(),player:p}}var zn=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),D=e=>typeof e=="number"&&Number.isInteger(e),Rn=e=>typeof e=="boolean",en=e=>typeof e=="string",zp=new Set(["topTexture","midTexture","bottomTexture"]);function Kp(e,t){if(!zn(e)||e.magic!==x0||e.version!==ko||!en(e.description)||!en(e.mapName)||!/^E\dM\d$/.test(e.mapName)||t.checkNumForName(e.mapName)<0||!D(e.skill)||e.skill<0||e.skill>4||!D(e.levelTime)||e.levelTime<0||!D(e.rndIndex)||!D(e.prndIndex)||!D(e.totalKills)||!D(e.totalItems)||!D(e.totalSecret)||!Array.isArray(e.sectors)||!Array.isArray(e.lines)||!Array.isArray(e.sideDefs)||!Array.isArray(e.thinkers)||!Array.isArray(e.buttons)||!zn(e.player))return null;let n=e.sectors.length,r=e.sideDefs.length;for(let i of e.sectors)if(!zn(i)||!D(i.floorHeight)||!D(i.ceilingHeight)||!en(i.floorPic)||!en(i.ceilingPic)||!D(i.lightLevel)||!D(i.special)||!D(i.tag)||!D(i.soundTargetId)||!D(i.soundTraversed))return null;for(let i of e.lines)if(!zn(i)||!D(i.flags)||!D(i.special)||!D(i.tag)||!Rn(i.seen))return null;for(let i of e.sideDefs)if(!zn(i)||!D(i.textureOffset)||!D(i.rowOffset)||!en(i.topTexture)||!en(i.bottomTexture)||!en(i.midTexture))return null;let a=new Set;for(let i of e.thinkers){if(!zn(i)||!en(i.kind))return null;switch(i.kind){case"mobj":if(!D(i.id)||i.id<0||a.has(i.id)||!D(i.x)||!D(i.y)||!D(i.z)||!D(i.angle)||!D(i.momx)||!D(i.momy)||!D(i.momz)||!D(i.radius)||!D(i.height)||!D(i.floorZ)||!D(i.ceilingZ)||!D(i.type)||i.type<0||i.type>=_e.length||!D(i.state)||i.state<0||i.state>=mt.length||!D(i.tics)||!D(i.sprite)||!D(i.frame)||!D(i.flags)||!D(i.health)||!D(i.targetId)||!D(i.tracerId)||!D(i.lastLook)||!D(i.reactionTime)||!D(i.threshold)||!D(i.moveDir)||!D(i.moveCount))return null;a.add(i.id);break;case"door":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.type)||!D(i.topHeight)||!D(i.speed)||!D(i.direction)||!D(i.topWait)||!D(i.topCountdown))return null;break;case"plat":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.speed)||!D(i.low)||!D(i.high)||!D(i.wait)||!D(i.count)||!D(i.status)||!D(i.oldStatus)||!Rn(i.crush)||!D(i.tag)||!D(i.type))return null;break;case"floor":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.type)||!Rn(i.crush)||!D(i.direction)||!D(i.newSpecial)||!en(i.texture)||!D(i.floorDestHeight)||!D(i.speed))return null;break;case"ceiling":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.type)||!D(i.bottomHeight)||!D(i.topHeight)||!D(i.speed)||!Rn(i.crush)||!D(i.direction)||!D(i.tag)||!D(i.oldDirection))return null;break;case"lightFlash":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.count)||!D(i.maxLight)||!D(i.minLight)||!D(i.maxTime)||!D(i.minTime))return null;break;case"strobe":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.count)||!D(i.minLight)||!D(i.maxLight)||!D(i.darkTime)||!D(i.brightTime))return null;break;case"glow":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.minLight)||!D(i.maxLight)||!D(i.direction))return null;break;case"fireFlicker":if(!D(i.sector)||i.sector<0||i.sector>=n||!D(i.count)||!D(i.maxLight)||!D(i.minLight))return null;break;default:return null}}for(let i of e.buttons)if(!zn(i)||!D(i.sideIndex)||i.sideIndex<0||i.sideIndex>=r||!en(i.slot)||!zp.has(i.slot)||!en(i.restore)||!D(i.timer)||!D(i.x)||!D(i.y))return null;let o=e.player;if(!D(o.moId)||!a.has(o.moId)||!D(o.viewZ)||!D(o.viewHeight)||!D(o.deltaViewHeight)||!D(o.bob)||!D(o.health)||!D(o.state)||!D(o.armorPoints)||!D(o.armorType)||!D(o.readyWeapon)||o.readyWeapon<0||o.readyWeapon>=9||!D(o.pendingWeapon)||o.pendingWeapon<-1||o.pendingWeapon>=9||!D(o.attackerId)||!D(o.damageCount)||!D(o.bonusCount)||!D(o.killCount)||!D(o.itemCount)||!D(o.secretCount)||!Rn(o.attackDown)||!Rn(o.useDown)||!Rn(o.backpack)||!Rn(o.cheatGod)||!Rn(o.cheatNoClip)||!D(o.extraLight)||!D(o.refire)||!Array.isArray(o.ammo)||o.ammo.length!==4||!o.ammo.every(D)||!Array.isArray(o.maxAmmo)||o.maxAmmo.length!==4||!o.maxAmmo.every(D)||!Array.isArray(o.weaponOwned)||o.weaponOwned.length!==9||!o.weaponOwned.every(Rn)||!Array.isArray(o.cards)||o.cards.length!==6||!o.cards.every(Rn)||!Array.isArray(o.powers)||o.powers.length!==6||!o.powers.every(D)||!Array.isArray(o.psprites)||o.psprites.length!==2)return null;for(let i of o.psprites)if(!zn(i)||!D(i.state)||i.state<0||i.state>=mt.length||!D(i.tics)||!D(i.sx)||!D(i.sy))return null;return e}function s4(e,t){let n=e.getNumForName(t.mapName),r=e.lumpNum(n+8).length/26|0,a=e.lumpNum(n+2).length/14|0,o=e.lumpNum(n+3).length/30|0;if(t.sectors.length!==r||t.lines.length!==a||t.sideDefs.length!==o)throw new Error(`Save geometry mismatch for ${t.mapName}`);let i=S0(e,t.mapName,t.skill),{map:s,sim:l,subSectorAt:c,sectorAt:f,exitRequested:d}=i;for(let u=0;u<l.sectors.length;u++){let g=t.sectors[u],x=l.sectors[u];x.floorHeight=g.floorHeight|0,x.ceilingHeight=g.ceilingHeight|0,x.floorPic=g.floorPic,x.ceilingPic=g.ceilingPic,x.lightLevel=g.lightLevel|0,x.special=g.special|0,x.tag=g.tag|0,x.soundTraversed=g.soundTraversed|0,x.soundTarget=null,x.specialData=null;let v=s.sectors[u];v.floorHeight=x.floorHeight>>16,v.ceilingHeight=x.ceilingHeight>>16,v.floorPic=x.floorPic,v.ceilingPic=x.ceilingPic,v.lightLevel=x.lightLevel,v.special=x.special,v.tag=x.tag}for(let u=0;u<l.lines.length;u++){let g=t.lines[u],x=l.lines[u];x.flags=g.flags|0,x.special=g.special|0,x.tag=g.tag|0,x.seen=g.seen}for(let u=0;u<s.sideDefs.length;u++){let g=t.sideDefs[u],x=s.sideDefs[u];x.textureOffset=g.textureOffset|0,x.rowOffset=g.rowOffset|0,x.topTexture=g.topTexture,x.bottomTexture=g.bottomTexture,x.midTexture=g.midTexture}let h=new Map,m=[];for(let u of t.thinkers)switch(u.kind){case"mobj":{let g={x:u.x|0,y:u.y|0,z:u.z|0,angle:u.angle>>>0,momx:u.momx|0,momy:u.momy|0,momz:u.momz|0,radius:u.radius|0,height:u.height|0,floorZ:u.floorZ|0,ceilingZ:u.ceilingZ|0,type:u.type|0,state:u.state|0,tics:u.tics|0,sprite:u.sprite|0,frame:u.frame|0,flags:u.flags|0,health:u.health|0,subSector:0,player:null,removed:!1,target:null,tracer:null,lastLook:u.lastLook|0,reactionTime:u.reactionTime|0,threshold:u.threshold|0,moveDir:u.moveDir|0,moveCount:u.moveCount|0,spawnPoint:u.spawnPoint??{x:u.x>>16|0,y:u.y>>16|0,angle:0,type:0,options:0},bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1};Qn(g),W2(g),h.set(u.id,g),m.push(u);break}case"door":Af(l.sectors[u.sector],{type:u.type,topHeight:u.topHeight|0,speed:u.speed|0,direction:u.direction|0,topWait:u.topWait|0,topCountdown:u.topCountdown|0});break;case"plat":Rf(l.sectors[u.sector],{speed:u.speed|0,low:u.low|0,high:u.high|0,wait:u.wait|0,count:u.count|0,status:u.status,oldStatus:u.oldStatus,crush:u.crush,tag:u.tag|0,type:u.type});break;case"floor":xf(l.sectors[u.sector],{type:u.type,crush:u.crush,direction:u.direction|0,newSpecial:u.newSpecial|0,texture:u.texture,floorDestHeight:u.floorDestHeight|0,speed:u.speed|0});break;case"ceiling":Ff(l.sectors[u.sector],{type:u.type,bottomHeight:u.bottomHeight|0,topHeight:u.topHeight|0,speed:u.speed|0,crush:u.crush,direction:u.direction|0,tag:u.tag|0,oldDirection:u.oldDirection|0});break;case"lightFlash":zf(l.sectors[u.sector],{count:u.count|0,maxLight:u.maxLight|0,minLight:u.minLight|0,maxTime:u.maxTime|0,minTime:u.minTime|0});break;case"strobe":Kf(l.sectors[u.sector],{count:u.count|0,minLight:u.minLight|0,maxLight:u.maxLight|0,darkTime:u.darkTime|0,brightTime:u.brightTime|0});break;case"glow":jf(l.sectors[u.sector],{minLight:u.minLight|0,maxLight:u.maxLight|0,direction:u.direction|0});break;case"fireFlicker":Yf(l.sectors[u.sector],{count:u.count|0,maxLight:u.maxLight|0,minLight:u.minLight|0});break}for(let u of m){let g=h.get(u.id);g.target=u.targetId>=0?h.get(u.targetId)??null:null,g.tracer=u.tracerId>=0?h.get(u.tracerId)??null:null}for(let u=0;u<l.sectors.length;u++){let g=t.sectors[u].soundTargetId;l.sectors[u].soundTarget=g>=0?h.get(g)??null:null}let S=t.player,b=h.get(S.moId);if(!b)throw new Error("Save missing player mobj");let p={mo:b,message:"",viewZ:S.viewZ|0,viewHeight:S.viewHeight|0,deltaViewHeight:S.deltaViewHeight|0,bob:S.bob|0,health:S.health|0,state:S.state|0,armorPoints:S.armorPoints|0,armorType:S.armorType|0,ammo:[...S.ammo],maxAmmo:[...S.maxAmmo],weaponOwned:[...S.weaponOwned],readyWeapon:S.readyWeapon|0,pendingWeapon:S.pendingWeapon|0,cards:[...S.cards],powers:[...S.powers],attacker:S.attackerId>=0?h.get(S.attackerId)??null:null,damageCount:S.damageCount|0,bonusCount:S.bonusCount|0,killCount:S.killCount|0,itemCount:S.itemCount|0,secretCount:S.secretCount|0,attackDown:S.attackDown,useDown:S.useDown,backpack:S.backpack,cheatGod:S.cheatGod,cheatNoClip:S.cheatNoClip,psprites:S.psprites.map(u=>({state:u.state|0,tics:u.tics|0,sx:u.sx|0,sy:u.sy|0})),extraLight:S.extraLight|0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:S.refire|0,pitch:0,autoAim:!0};return b.player=p,i.setPlayer(p),q3(t.levelTime),D1(t.rndIndex,t.prndIndex),{level:{map:s,sim:l,player:p,skill:i.skill,fastMonsters:i.fastMonsters,respawnMonsters:i.respawnMonsters,subSectorAt:c,sectorAt:f,exitRequested:d,totalKills:t.totalKills,totalItems:t.totalItems,totalSecret:t.totalSecret},skill:t.skill,buttons:t.buttons.map(u=>({...u}))}}function l4(e){let t=[];for(let n=0;n<kn;n++)t.push(jp(e,n));return t}function jp(e,t){if(!Number.isInteger(t)||t<0||t>=kn)return null;try{let n=e.getItem(v0(t));if(!n)return null;let r=e.getItem(a4(t));if(r){let o=JSON.parse(r);if(zn(o)&&o.v===ko&&en(o.description)&&en(o.mapName)&&D(o.skill)&&typeof o.savedAt=="number")return{slot:t,description:g0(o.description),mapName:o.mapName,skill:o.skill,savedAt:o.savedAt}}let a=JSON.parse(n);if(zn(a)&&a.magic===x0&&a.version===ko&&en(a.description)&&en(a.mapName)&&D(a.skill))return{slot:t,description:g0(a.description),mapName:a.mapName,skill:a.skill,savedAt:typeof a.savedAt=="number"?a.savedAt:0}}catch{}return null}function c4(e,t,n){if(!Number.isInteger(t)||t<0||t>=kn)return!1;try{let r=JSON.stringify(n),a=JSON.stringify({v:ko,description:n.description,mapName:n.mapName,skill:n.skill,savedAt:n.savedAt});return e.setItem(v0(t),r),e.setItem(a4(t),a),!0}catch{return!1}}function u4(e,t,n){if(!Number.isInteger(t)||t<0||t>=kn)return null;try{let r=e.getItem(v0(t));return r?Kp(JSON.parse(r),n):null}catch{return null}}var Ba="__HOLIDAY_BANNER__",es="Happy Holidays!";var Yp=/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;function qr(e){if(typeof e!="string")return null;let t=e.replace(Yp," ").replace(/\s+/g," ").trim();return t?t.length<=64?t:t.slice(0,64).trimEnd()||null:null}function m4(e){let t=new URLSearchParams(e),n=t.get("greeting")??t.get("holidayGreeting")??t.get("message");n===null&&t.forEach((a,o)=>{if(n!==null)return;let i=o.toLowerCase();(i==="greeting"||i==="holidaygreeting"||i==="message")&&(n=a)});let r=qr(n);return r?{greeting:r,explicit:!0}:{greeting:null,explicit:!1}}function d4(e,t){let n=qr(t);return!e&&!n?{visible:!1,text:es}:{visible:!0,text:n??es}}function Xp(e){let t=(qr(e)??es).toUpperCase();if(t.length<=17)return[t];let n=t.split(" ").filter(Boolean);if(n.length<=1){let o=Math.ceil(t.length/2);return[t.slice(0,o),t.slice(o)]}let r=1,a=1/0;for(let o=1;o<n.length;o++){let i=n.slice(0,o).join(" ").length,s=n.slice(o).join(" ").length,l=Math.abs(i-s);l<a&&(a=l,r=o)}return[n.slice(0,r).join(" "),n.slice(r).join(" ")]}function p4(){return{width:256,height:58,leftOffset:0,topOffset:0,data:new Uint8Array(256*58*2)}}function f4(e,t,n,r,a){e.save(),e.translate(t,n),e.scale(a*r,r);let o=(s,l,c)=>{e.save(),e.rotate(s),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(l*.28,-c*1.15,l*.52,-c*.55),e.quadraticCurveTo(l*.72,-c*.95,l,0),e.quadraticCurveTo(l*.72,c*.95,l*.52,c*.55),e.quadraticCurveTo(l*.28,c*1.15,0,0),e.closePath();let f=e.createLinearGradient(0,-c,l,c);f.addColorStop(0,"#125a24"),f.addColorStop(.5,"#1d8c37"),f.addColorStop(1,"#0b3d17"),e.fillStyle=f,e.fill(),e.lineWidth=2.6,e.strokeStyle="#051a0a",e.stroke(),e.beginPath(),e.moveTo(4,0),e.lineTo(l*.85,0),e.lineWidth=1.6,e.strokeStyle="#6fe07c",e.stroke(),e.restore()};o(-.52,40,14),o(.42,36,13),o(2.35,32,12);let i=[[-2,-2,7.2],[7,3,6.6],[-6,6,6.2]];for(let[s,l,c]of i){let f=e.createRadialGradient(s-c*.3,l-c*.3,c*.15,s,l,c);f.addColorStop(0,"#ff9a8a"),f.addColorStop(.35,"#e81818"),f.addColorStop(1,"#5e0404"),e.beginPath(),e.arc(s,l,c,0,Math.PI*2),e.fillStyle=f,e.fill(),e.lineWidth=2,e.strokeStyle="#1f0202",e.stroke()}e.restore()}function h4(e,t="upscaled"){let n=qr(e)??es,r=Xp(n),a=document.createElement("canvas");a.width=1024,a.height=232;let o=a.getContext("2d");o.clearRect(0,0,a.width,a.height);let s=a.width-56*2,l=r.length>1,f=l?82:124,d=y=>`900 ${y}px "Impact", "Arial Narrow", "Arial Black", "Helvetica Neue", sans-serif`;o.font=d(f);let h=1;for(let y of r)h=Math.max(h,o.measureText(y).width);h>s&&(f=Math.max(28,Math.floor(f*(s/h))));let m=Math.round(f*1.04),S=l?m*1.92:f*.96,b=Math.round((a.height-S)*.5+f*.78);o.save();let p=o.createRadialGradient(a.width*.5,a.height*.48,20,a.width*.5,a.height*.48,a.width*.48);p.addColorStop(0,"rgba(32, 6, 4, 0.48)"),p.addColorStop(.65,"rgba(18, 4, 2, 0.22)"),p.addColorStop(1,"rgba(0, 0, 0, 0.0)"),o.fillStyle=p,o.fillRect(0,0,a.width,a.height),o.restore();let u=(y,M)=>{o.save(),o.font=d(f),o.textAlign="center",o.textBaseline="alphabetic",o.lineJoin="miter",o.miterLimit=3;let B=[...y],Z=B.map(G=>o.measureText(G).width),j=Math.max(2,f*.035),ee=Z.reduce((G,F)=>G+F,0)+Math.max(0,B.length-1)*j,$=ee>s?s/ee:1,Q=-f*.78,U=f*.04,be=a.width*.5,N=(G,F,ue,z,ie,re=!1)=>{let de=be-ee*$*.5;for(let k=0;k<B.length;k++){let H=B[k],Y=Z[k]*$,ve=de+Y*.5,xe=B.length>1?k/(B.length-1)*2-1:0,me=1+xe*xe*(l?.08:.14),Ze=xe*xe*(l?4:9);o.save(),o.translate(ve+G,M+F+Ze),o.scale($,me),re&&(o.beginPath(),o.rect(-Y*.8/$,Q-f*.1,Y*1.6/$,f*.21),o.clip()),z&&ie>0&&(o.strokeStyle=z,o.lineWidth=ie/Math.max(.5,$),o.strokeText(H,0,0)),ue&&(o.fillStyle=ue,o.fillText(H,0,0)),o.restore(),de+=Y+j*$}};N(9,13,"rgba(0, 0, 0, 0.85)","rgba(0, 0, 0, 0.85)",Math.max(10,f*.14));let J=l?7:10;for(let G=J;G>=1;G--){let F=Math.round(28+(J-G)*7),ue=Math.round(F*1.45),z=`rgb(${Math.min(130,ue)}, ${Math.round(F*.68)}, ${Math.round(F*.42)})`;N(G*.55,G*1.15,z,"#120604",Math.max(6,f*.085))}N(0,0,null,"#090a12",Math.max(8,f*.11));let Pe=o.createLinearGradient(0,Q,0,U);Pe.addColorStop(0,"#c8e4ff"),Pe.addColorStop(.14,"#5a94d8"),Pe.addColorStop(.36,"#234c8c"),Pe.addColorStop(.47,"#111d34"),Pe.addColorStop(.53,"#ffe052"),Pe.addColorStop(.68,"#f06814"),Pe.addColorStop(.86,"#d41a14"),Pe.addColorStop(1,"#780808"),N(0,0,Pe,null,0);let De=o.createLinearGradient(0,Q,0,U);De.addColorStop(0,"rgba(255, 255, 255, 0.78)"),De.addColorStop(.42,"rgba(130, 195, 255, 0.42)"),De.addColorStop(.54,"rgba(255, 232, 118, 0.62)"),De.addColorStop(1,"rgba(255, 96, 48, 0.30)"),N(0,-1.5,null,De,Math.max(2.4,f*.025));let Ee=o.createLinearGradient(0,Q-f*.04,0,Q+f*.14);return Ee.addColorStop(0,"rgba(255, 255, 255, 0.96)"),Ee.addColorStop(.55,"rgba(224, 244, 255, 0.78)"),Ee.addColorStop(1,"rgba(140, 195, 240, 0.00)"),N(0,-1.5,Ee,"rgba(255, 255, 255, 0.45)",Math.max(1.2,f*.012),!0),o.restore(),Math.min(s,ee*$)},g=s;for(let y=0;y<r.length;y++){let M=u(r[y],b+y*m);y===0&&(g=M)}let x=Math.min(a.width*.5-56,g*.5+10),v=Math.max(38,b-f*.72);if(f4(o,a.width*.5-x,v,l?.95:1.15,1),f4(o,a.width*.5+x,v,l?.95:1.15,-1),t==="upscaled")return a;let T=document.createElement("canvas");T.width=256,T.height=58;let R=T.getContext("2d");R.imageSmoothingEnabled=!0,R.imageSmoothingQuality="high",R.drawImage(a,0,0,T.width,T.height);let P=R.getImageData(0,0,T.width,T.height),w=P.data;for(let y=0;y<w.length;y+=4)w[y+3]<108?(w[y]=0,w[y+1]=0,w[y+2]=0,w[y+3]=0):(w[y+0]=Math.min(255,Math.round(w[y+0]/8)*8),w[y+1]=Math.min(255,Math.round(w[y+1]/8)*8),w[y+2]=Math.min(255,Math.round(w[y+2]/8)*8),w[y+3]=255);return R.putImageData(P,0,0),T}var Za=16,t8=-32,S4=80,g4=54,n8=180,_0="empty slot",ts=`you can't save if you aren't playing!

press a key.`,r8=`you haven't picked a quicksave slot yet!

press a key.`,a8=`could not save game!
storage unavailable.

press a key.`,o8=`could not load saved game!

press a key.`,i8=`are you sure? this skill level
isn't even remotely fair.

press y or n.`,y0=[`please don't leave, there's more
demons to toast!`,`let's beat it -- this is turning
into a bloodbath!`,`i wouldn't leave if i were you.
dos is much worse.`,`you're trying to say you like dos
better than me, right?`,`don't leave yet -- there's a
demon around that corner!`,`ya know, next time you come in here
i'm gonna toast ya.`,"go ahead and leave. see if i care.",`are you sure you want to
quit this great game?`],P0=["sfx_pldeth","sfx_dmpain","sfx_popain","sfx_slop","sfx_telept","sfx_posit1","sfx_posit3","sfx_sgtatk"],s8=`are you sure you want to end the game?

press y or n.`,l8=`this is the shareware version of doom.

you need to order the entire trilogy.

press a key.`,c8="(press y to quit)",u8=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock"]);function b4(){return["M_DOOM","M_NEWG","M_SKILL","M_EPISOD","M_EPI1","M_EPI2","M_EPI3","M_EPI4","M_NGAME","M_OPTION","M_LOADG","M_SAVEG","M_RDTHIS","M_QUITG","M_LGTTL","M_SGTTL","M_LSLEFT","M_LSCNTR","M_LSRGHT","M_ENDGAM","M_PAUSE","M_JKILL","M_ROUGH","M_HURT","M_ULTRA","M_NMARE","M_SKULL1","M_SKULL2","M_OPTTTL","M_MESSG","M_MSGON","M_MSGOFF","M_DETAIL","M_GDHIGH","M_GDLOW","M_SCRNSZ","M_MSENS","M_SVOL","M_SFXVOL","M_MUSVOL","M_THERML","M_THERMM","M_THERMR","M_THERMO","HELP1","HELP2","HELP"]}var fn=(e,t,n)=>e<t?t:e>n?n:e;function f8(e,t){let n=0;for(let r of e.toUpperCase()){let a=r.charCodeAt(0);if(a<33||a>95){n+=4;continue}let o=t?.get(`STCFN${String(a).padStart(3,"0")}`);n+=o?o.width:7}return n}function m8(e,t){let n=e.split(`
`),r=(t?.get("STCFN033")?.height??7)+2,a=n.length*r,o=Math.floor(100-a/2),i=[];for(let s of n){if(s.length>0){let l=Math.floor(160-f8(s,t)/2);if(t)i.push(...an(t,s,l,o));else{let c=l;for(let f of s.toUpperCase()){let d=f.charCodeAt(0);if(d<33||d>95){c+=4;continue}i.push({name:`STCFN${String(d).padStart(3,"0")}`,x:c,y:o}),c+=7}}}o+=r}return i}var ns=class{constructor(t,n){this.hooks=t;let r=hi({...gn,...n});this.sfxVol=r.sfxVol,this.musVol=r.musVol,this.screenSize=r.screenSize,this.messagesOn=r.messagesOn,this.detail=r.detail,this.gamma=r.gamma;let a=l=>t.hasLump?t.hasLump(l):!0,o=a("HELP1")?"HELP1":a("HELP")?"HELP":"CREDIT",i=o==="HELP1"&&a("HELP2");this.readDef2={id:"read2",x:280,y:185,lastOn:0,readLump:"HELP2",items:[{lump:"",action:()=>this.finishReadThis()}]},this.readDef1={id:"read1",x:280,y:185,lastOn:0,readLump:o,items:[{lump:"",action:()=>{i?this.push(this.readDef2):this.finishReadThis()}}]},this.skillDef={id:"skill",titles:[{lump:"M_NEWG",x:96,y:14},{lump:"M_SKILL",x:54,y:38}],x:48,y:63,lastOn:2,items:[{lump:"M_JKILL",alphaKey:"i",action:()=>this.chooseSkill(0)},{lump:"M_ROUGH",alphaKey:"h",action:()=>this.chooseSkill(1)},{lump:"M_HURT",alphaKey:"h",action:()=>this.chooseSkill(2)},{lump:"M_ULTRA",alphaKey:"u",action:()=>this.chooseSkill(3)},{lump:"M_NMARE",alphaKey:"n",action:()=>this.chooseSkill(4)}]};let s=[{lump:"M_EPI1",alphaKey:"k",action:()=>this.chooseEpisode(1)},{lump:"M_EPI2",alphaKey:"t",action:()=>this.chooseEpisode(2)},{lump:"M_EPI3",alphaKey:"i",action:()=>this.chooseEpisode(3)}];t.hasLump?.("M_EPI4")&&t.hasEpisode?.(4)&&s.push({lump:"M_EPI4",alphaKey:"t",action:()=>this.chooseEpisode(4)}),this.episodeDef={id:"episode",titles:[{lump:"M_EPISOD",x:54,y:38}],x:48,y:63,lastOn:0,items:s},this.soundDef={id:"sound",titles:[{lump:"M_SVOL",x:60,y:38}],x:80,y:64,lastOn:0,items:[{lump:"M_SFXVOL",alphaKey:"s",slider:{value:()=>this.sfxVol,width:16,move:l=>this.setSfx(this.sfxVol+l),set:l=>this.setSfx(l)}},{lump:"M_MUSVOL",alphaKey:"m",slider:{value:()=>this.musVol,width:16,move:l=>this.setMus(this.musVol+l),set:l=>this.setMus(l)}}]},this.optionsDef={id:"options",titles:[{lump:"M_OPTTTL",x:108,y:15}],x:60,y:37,lastOn:0,items:[{lump:"M_ENDGAM",alphaKey:"e",action:()=>this.triggerEndGame(!0)},{lump:"M_MESSG",alphaKey:"m",indicator:()=>this.messagesOn?"M_MSGON":"M_MSGOFF",indicatorX:122,isToggle:!0,action:()=>this.toggleMessages(!0)},{lump:"M_DETAIL",alphaKey:"g",indicator:()=>this.detail?"M_GDLOW":"M_GDHIGH",indicatorX:178,isToggle:!0,action:()=>this.toggleDetail(!0)},{lump:"M_SCRNSZ",alphaKey:"s",slider:{value:()=>this.screenSize,width:9,move:l=>this.setScreen(this.screenSize+l),set:l=>this.setScreen(l)}},{lump:"M_MSENS",alphaKey:"m",slider:{value:()=>this.mouseSens,width:wl,move:l=>this.setSens(this.mouseSens+l),set:l=>this.setSens(l),valueText:()=>G2(this.mouseSens)}},{lump:"M_SVOL",alphaKey:"s",action:()=>this.push(this.soundDef)}]},this.loadDef={id:"load",titles:[{lump:"M_LGTTL",x:72,y:28}],x:S4,y:g4,lastOn:0,isSaveLoad:!0,items:Array.from({length:kn},(l,c)=>({action:()=>this.loadSelect(c)}))},this.saveDef={id:"save",titles:[{lump:"M_SGTTL",x:72,y:28}],x:S4,y:g4,lastOn:0,isSaveLoad:!0,items:Array.from({length:kn},(l,c)=>({action:()=>this.saveSelect(c)}))},this.mainDef={id:"main",titles:[{lump:"M_DOOM",x:94,y:2}],x:97,y:64,lastOn:0,items:[{lump:"M_NGAME",alphaKey:"n",action:()=>this.push(this.episodeDef)},{lump:"M_OPTION",alphaKey:"o",action:()=>this.push(this.optionsDef)},{lump:"M_LOADG",alphaKey:"l",action:()=>this.openLoadMenu()},{lump:"M_SAVEG",alphaKey:"s",action:()=>this.openSaveMenu()},{lump:"M_RDTHIS",alphaKey:"r",action:()=>this.push(this.readDef1)},{lump:"M_QUITG",alphaKey:"q",action:()=>this.triggerQuitGame(!0)}]},t.setSfxVolume?.(this.sfxVol/15),t.setMusicVolume?.(this.musVol/15),t.setMouseSens?.(this.mouseSens),t.setScreenSize?.(this.screenSize),t.setStatusBar?.(this.screenSize<8),t.setMessages?.(this.messagesOn),t.setDetail?.(this.detail),t.setGamma?.(this.gamma)}active=!1;stack=[];itemOn=0;skullTic=0;whichSkull=0;chosenEpisode=1;modal=null;sfxVol;musVol;screenSize;mouseSens=er;messagesOn;detail;gamma;saveStrings=Array.from({length:kn},()=>_0);slotOccupied=Array.from({length:kn},()=>!1);saveStringEnter=!1;saveSlot=0;saveOldString="";quickSaveSlot=-1;mainDef;episodeDef;skillDef;optionsDef;soundDef;loadDef;saveDef;readDef1;readDef2;get modalActive(){return this.modal!==null}get modalMessage(){return this.modal?.text??null}get messageText(){return this.modal?.text??null}get currentMenuId(){return this.active&&this.stack.length>0?this.current.id:null}get selectedIndex(){return this.itemOn}get skullFrame(){return this.whichSkull}isTyping(){return this.saveStringEnter}hasMessage(){return this.modal!==null}currentMessage(){return this.modal?.text??null}slotLabels(){return this.saveStrings}get mouseSensitivity(){return this.mouseSens}syncMouseSens(t){this.mouseSens=Fr(t)}getOptions(){return{sfxVol:this.sfxVol,musVol:this.musVol,screenSize:this.screenSize,messagesOn:this.messagesOn,detail:this.detail,gamma:this.gamma}}notifyOptions(){this.hooks.onOptionsChange?.(this.getOptions())}syncActive(t){t!==this.active&&this.hooks.onActiveChange?.(this.active)}setSfx(t){this.sfxVol=fn(t,0,15),this.hooks.setSfxVolume?.(this.sfxVol/15),this.notifyOptions()}setMus(t){this.musVol=fn(t,0,15),this.hooks.setMusicVolume?.(this.musVol/15),this.notifyOptions()}setSens(t){this.mouseSens=Fr(t),this.hooks.setMouseSens?.(this.mouseSens)}setScreen(t){this.screenSize=fn(t,0,8),this.hooks.setScreenSize?.(this.screenSize),this.hooks.setStatusBar?.(this.screenSize<8),this.notifyOptions()}adjustScreenSize(t){let n=this.screenSize;this.setScreen(this.screenSize+t),this.screenSize!==n&&I(null,"sfx_stnmov")}toggleMessages(t=!1){this.messagesOn=!this.messagesOn,this.hooks.setMessages?.(this.messagesOn),this.hooks.showMessage?.(this.messagesOn?"Messages ON":"Messages OFF",!0),I(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}toggleDetail(t=!1){this.detail^=1,this.hooks.setDetail?.(this.detail),this.hooks.showMessage?.(this.detail?"Low detail":"High detail",!0),I(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}cycleGamma(){return this.gamma=(this.gamma+1)%5,this.hooks.setGamma?.(this.gamma),this.hooks.showMessage?.(J1[this.gamma],!0),this.notifyOptions(),this.gamma}canSaveNow(){return this.hooks.canSave?this.hooks.canSave():!1}readSaveStrings(){let t=this.hooks.getSaveSlots?.()??[];for(let n=0;n<kn;n++){let r=t[n];r&&r.length>0?(this.saveStrings[n]=r,this.slotOccupied[n]=!0):(this.saveStrings[n]=_0,this.slotOccupied[n]=!1)}}openLoadMenu(){this.readSaveStrings(),this.push(this.loadDef)}openSaveMenu(){if(!this.canSaveNow()){I(null,"sfx_oof"),this.startModal(ts,!1,this.active);return}this.readSaveStrings(),this.push(this.saveDef)}openSaveMenuFromHotkey(){if(!this.canSaveNow()){I(null,"sfx_oof"),this.startModal(ts,!1,this.active);return}this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=fn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.hooks.onOpen?.(),I(null,"sfx_swtchn"),this.syncActive(t)}openLoadMenuFromHotkey(){this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.loadDef],this.itemOn=fn(this.loadDef.lastOn,0,this.loadDef.items.length-1),this.hooks.onOpen?.(),I(null,"sfx_swtchn"),this.syncActive(t)}quickSave(){if(!this.canSaveNow()){I(null,"sfx_oof"),this.startModal(ts,!1,this.active);return}if(this.readSaveStrings(),this.quickSaveSlot<0){let n=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=fn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.quickSaveSlot=-2,this.hooks.onOpen?.(),I(null,"sfx_swtchn"),this.syncActive(n);return}let t=this.saveStrings[this.quickSaveSlot];this.startModal(`quicksave over your game named

'${t}'?

press y or n.`,!0,this.active,()=>this.doSave(this.quickSaveSlot,t))}quickLoad(){if(this.readSaveStrings(),this.quickSaveSlot<0||!this.slotOccupied[this.quickSaveSlot]){I(null,"sfx_oof"),this.startModal(r8,!1,this.active);return}let t=this.quickSaveSlot,n=this.saveStrings[t];this.startModal(`do you want to quickload the game named

'${n}'?

press y or n.`,!0,this.active,()=>this.loadSelect(t))}saveSelect(t){if(!this.canSaveNow()){I(null,"sfx_oof"),this.startModal(ts,!1,this.active);return}this.saveStringEnter=!0,this.saveSlot=t,this.saveOldString=this.saveStrings[t],this.slotOccupied[t]||(this.saveStrings[t]=""),I(null,"sfx_pistol")}doSave(t,n){if(!(this.hooks.saveGame?this.hooks.saveGame(t,n):!1)){this.saveStrings[t]=this.saveOldString||_0,I(null,"sfx_oof"),this.startModal(a8,!1,this.active);return}this.saveStrings[t]=n,this.slotOccupied[t]=!0,this.saveDef.lastOn=t,this.quickSaveSlot===-2&&(this.quickSaveSlot=t),I(null,"sfx_pistol"),this.close()}loadSelect(t){if(!this.slotOccupied[t]){I(null,"sfx_oof");return}if(!(this.hooks.loadGame?this.hooks.loadGame(t):!1)){this.readSaveStrings(),I(null,"sfx_oof"),this.startModal(o8,!1,this.active);return}this.loadDef.lastOn=t,I(null,"sfx_pistol"),this.close()}open(){let t=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[this.mainDef],this.itemOn=fn(this.mainDef.lastOn,0,this.mainDef.items.length-1),this.hooks.onOpen?.(),I(null,"sfx_swtchn"),this.syncActive(t)}close(){let t=this.active;this.stack.length>0&&!this.current.readLump&&(this.current.lastOn=this.itemOn),this.active=!1,this.saveStringEnter=!1,this.modal=null,this.stack=[],this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.syncActive(t)}openDirect(t){let n=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[t],this.itemOn=fn(t.lastOn,0,t.items.length-1),this.hooks.onOpen?.(),I(null,"sfx_swtchn"),this.syncActive(n)}get current(){return this.stack[this.stack.length-1]}push(t){this.stack.length>0&&(this.current.lastOn=this.itemOn),this.stack.push(t),this.itemOn=fn(t.lastOn,0,t.items.length-1),I(null,"sfx_pistol")}pop(){if(I(null,"sfx_swtchx"),this.stack.length>1){let t=this.stack.pop();t.readLump||(t.lastOn=this.itemOn),t===this.saveDef&&this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.itemOn=fn(this.current.lastOn,0,this.current.items.length-1)}else this.stack.length===1&&(this.current.lastOn=this.itemOn),this.close()}finishReadThis(){for(I(null,"sfx_pistol");this.stack.length>0&&this.current.readLump;)this.stack.pop();this.stack.length>0?this.itemOn=fn(this.current.lastOn,0,this.current.items.length-1):this.close()}startModal(t,n,r,a){let o=this.active;this.active=!0,this.modal={text:t,needsInput:n,prevMenuActive:r,onYes:a},this.hooks.onOpen?.(),this.syncActive(o)}chooseEpisode(t){if(!(this.hooks.hasEpisode?this.hooks.hasEpisode(t):t===1)){I(null,"sfx_pistol"),this.startModal(l8,!1,!0);return}this.chosenEpisode=t,this.push(this.skillDef)}chooseSkill(t){if(this.skillDef.lastOn=t,t===Ht){I(null,"sfx_pistol"),this.startModal(i8,!0,!0,()=>{this.close(),this.hooks.newGame(Ht,this.chosenEpisode)});return}I(null,"sfx_pistol"),this.close(),this.hooks.newGame(t,this.chosenEpisode)}triggerEndGame(t){if(!(this.hooks.isInGame?this.hooks.isInGame():!0)){I(null,"sfx_oof");return}I(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(s8,!0,t,()=>{I(null,"sfx_swtchx"),this.close(),this.hooks.endGame?.()})}triggerQuitGame(t){let n=this.hooks.random??Math.random,r=Math.floor(n()*y0.length)%y0.length,a=`${y0[r]}

${c8}`;I(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(a,!0,t,()=>{let o=Math.floor(n()*P0.length)%P0.length;I(null,P0[o]),this.close(),this.hooks.quitGame?.()})}tick(){!this.active||this.modal||++this.skullTic>=8&&(this.skullTic=0,this.whichSkull^=1)}key(t,n,r){if(this.saveStringEnter){if(t==="Escape")return this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,I(null,"sfx_swtchx"),!0;if(t==="Enter"||t==="NumpadEnter"){this.saveStringEnter=!1;let s=this.saveStrings[this.saveSlot];return s.trim().length>0?this.doSave(this.saveSlot,s):(this.saveStrings[this.saveSlot]=this.saveOldString,I(null,"sfx_swtchx")),!0}if(t==="Backspace"){let s=this.saveStrings[this.saveSlot];return s.length>0&&(this.saveStrings[this.saveSlot]=s.slice(0,-1)),!0}let i=n&&n.length===1?n.toUpperCase():"";if(i){let s=i.charCodeAt(0);if(s===32||s>=33&&s<=95){let l=this.saveStrings[this.saveSlot];l.length<b0&&cl(r,l+i)<=n8&&(this.saveStrings[this.saveSlot]=l+i)}}return!0}if(this.modal){let i=this.modal;if(i.needsInput){let s=(n??"").toLowerCase();return t==="KeyY"||s==="y"?(this.modal=null,i.onYes?.(),this.active&&!i.prevMenuActive&&this.close(),!0):((t==="KeyN"||s==="n"||t==="Escape")&&(this.modal=null,I(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0)}else return Si(t)||u8.has(t)||(this.modal=null,I(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0}switch(t){case"F2":return this.openSaveMenuFromHotkey(),!0;case"F3":return this.openLoadMenuFromHotkey(),!0;case"F6":return this.quickSave(),!0;case"F9":return this.quickLoad(),!0}if(!this.active)switch(t){case"Escape":return this.open(),!0;case"F1":return this.openDirect(this.readDef1),!0;case"F4":return this.openDirect(this.soundDef),!0;case"F5":return this.toggleDetail(!1),!0;case"F7":return this.triggerEndGame(!1),!0;case"F8":return this.toggleMessages(!1),!0;case"F10":return this.triggerQuitGame(!1),!0;case"F11":return this.cycleGamma(),!0;default:return!1}if(t==="F11")return this.cycleGamma(),!0;if(this.current.readLump)switch(t){case"Enter":case"NumpadEnter":case"Space":return this.current.items[0].action?.(this),!0;case"Escape":case"Backspace":return this.pop(),!0;default:return!0}let a=this.current.items,o=a[this.itemOn];switch(t){case"ArrowDown":return this.itemOn=(this.itemOn+1)%a.length,this.current.lastOn=this.itemOn,I(null,"sfx_pstop"),!0;case"ArrowUp":return this.itemOn=(this.itemOn+a.length-1)%a.length,this.current.lastOn=this.itemOn,I(null,"sfx_pstop"),!0;case"ArrowLeft":return o.slider?(o.slider.move(-1),I(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),I(null,"sfx_stnmov")),!0;case"ArrowRight":return o.slider?(o.slider.move(1),I(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),I(null,"sfx_stnmov")),!0;case"Enter":case"NumpadEnter":case"Space":return o.action?(o.action(this),o.isToggle&&I(null,"sfx_pistol")):o.slider&&(o.slider.move(1),I(null,"sfx_stnmov")),!0;case"Escape":case"Backspace":return this.pop(),!0;default:{let i=n&&n.length===1?n.toLowerCase():t.startsWith("Key")&&t.length===4?t[3].toLowerCase():"";if(i>="a"&&i<="z")for(let s=1;s<=a.length;s++){let l=(this.itemOn+s)%a.length;if(a[l].alphaKey===i){l!==this.itemOn&&(this.itemOn=l,this.current.lastOn=l,I(null,"sfx_pstop"));break}}return!0}}}hitTest(t,n,r){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return null;let a=this.current,o=this.itemYs(a);for(let i=0;i<a.items.length;i++){let s=a.items[i],l=o[i];if(s.slider){let d=l+Za,h=a.x,m=a.x+16+s.slider.width*8;if(n>=d-1&&n<d+Za&&t>=h&&t<=m){let S;return t<a.x+8?S=s.slider.value()-1:t>=a.x+8+s.slider.width*8?S=s.slider.value()+1:S=fn(Math.floor((t-(a.x+8))/8),0,s.slider.width-1),{index:i,onSlider:!0,sliderNotch:S}}}let c=s.lump?r?.get(s.lump)?.width??140:160,f=a.x+c;if(s.indicator){let d=r?.get(s.indicator())?.width??40;f=Math.max(f,a.x+(s.indicatorX??120)+d)}if(s.slider&&(f=Math.max(f,a.x+16+s.slider.width*8)),n>=l-1&&n<l+Za&&t>=a.x-16&&t<=f+8)return{index:i,onSlider:!1,sliderNotch:0}}return null}pointerMove(t,n,r){if(!this.active)return!1;let a=this.hitTest(t,n,r);return a&&a.index!==this.itemOn&&(this.itemOn=a.index,this.current.lastOn=a.index,I(null,"sfx_pstop")),!0}pointerDown(t,n,r,a){if(!this.active)return!1;if(this.modal){let s=this.modal;return(!s.needsInput||r===2)&&(this.modal=null,I(null,"sfx_swtchx"),s.prevMenuActive||this.close()),!0}if(this.current.readLump)return r===2?this.pop():r===0&&this.current.items[0].action?.(this),!0;if(r===2)return this.pop(),!0;if(r!==0)return!0;let o=this.hitTest(t,n,a);if(!o)return!0;this.itemOn=o.index,this.current.lastOn=o.index;let i=this.current.items[o.index];return o.onSlider&&i.slider?(i.slider.set(o.sliderNotch),I(null,"sfx_stnmov")):i.action&&i.action(this),!0}itemYs(t){let n=[],r=t.y;for(let a of t.items)a.gapBefore&&(r+=a.gapBefore),n.push(r),r+=Za,a.slider&&(r+=Za);return n}drawThermo(t,n,r,a,o){t.push({name:"M_THERML",x:n,y:r});for(let i=0;i<a;i++)t.push({name:"M_THERMM",x:n+8+i*8,y:r});t.push({name:"M_THERMR",x:n+8+a*8,y:r}),t.push({name:"M_THERMO",x:n+8+fn(o,0,a-1)*8,y:r})}drawSaveLoadBorder(t,n,r){t.push({name:"M_LSLEFT",x:n-8,y:r+7});for(let a=0;a<24;a++)t.push({name:"M_LSCNTR",x:n+a*8,y:r+7});t.push({name:"M_LSRGHT",x:n+192,y:r+7})}build(t){if(!this.active)return[];if(this.modal)return m8(this.modal.text,t);if(this.stack.length===0)return[];let n=this.current;if(n.readLump)return[{name:n.readLump,x:0,y:0}];let r=[];if(n.titles)for(let o of n.titles)o.lump==="M_DOOM"&&this.hooks.useHolidayBanner?.()?r.push({name:Ba,x:32,y:2,w:256,h:58}):r.push({name:o.lump,x:o.x,y:o.y});let a=this.itemYs(n);if(n.isSaveLoad){for(let o=0;o<kn;o++)if(this.drawSaveLoadBorder(r,n.x,a[o]),t){let i=this.saveStrings[o];if(r.push(...an(t,i,n.x,a[o])),this.saveStringEnter&&this.saveSlot===o){let s=n.x+cl(t,i);r.push(...an(t,"_",s,a[o]))}}}else for(let o=0;o<n.items.length;o++){let i=n.items[o],s=i.label??i.text;if(i.lump?r.push({name:i.lump,x:n.x,y:a[o]}):s&&t&&r.push(...an(t,s,n.x,a[o])),i.indicator&&r.push({name:i.indicator(),x:n.x+(i.indicatorX??120),y:a[o]}),i.textValue&&t&&r.push(...an(t,i.textValue(),n.x+(i.textValueX??180),a[o])),i.slider){let l=a[o]+Za;this.drawThermo(r,n.x,l,i.slider.width,i.slider.value()),i.slider.valueText&&t&&r.push(...an(t,i.slider.valueText(),n.x+8+i.slider.width*8+10,l+3))}}return r.push({name:this.whichSkull?"M_SKULL2":"M_SKULL1",x:n.x+t8,y:a[this.itemOn]-5}),r}};var d8=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter"]),x4="Walk by default; hold Shift to run (original DOOM)",p8="Run by default; hold Shift to walk";function h8(e){return!e.alwaysRun&&e.mouseSens===er&&e.mouseMove===!0&&e.verticalLook===!1&&e.invertMouseY===!1&&e.autoAim===!0&&e.crosshair===!1}function v4(e,t,n){let r=n?.document??document,a=n?.window??window,o=r.querySelector("#controls-btn"),i=!1;if(!o){o=r.createElement("button"),o.type="button",o.id="controls-btn",o.className="c-controls",o.appendChild(r.createTextNode("Controls "));let L=r.createElement("span");L.className="ctrl-caret",L.setAttribute("aria-hidden","true"),L.textContent="\u25BE",o.appendChild(L);let E=r.querySelector("#toolbar");if(E){let X=E.querySelector("#help");X?E.insertBefore(o,X):E.appendChild(o)}else o.classList.add("ctrl-floating"),r.body.appendChild(o);i=!0}o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls","controls-panel");let s=r.querySelector("#controls-panel");s&&s.parentNode&&s.parentNode.removeChild(s);let l=r.createElement("div");l.id="controls-panel",l.className="ctrl-panel",l.setAttribute("role","dialog"),l.setAttribute("aria-label","Movement, mouse and aim controls"),l.hidden=!0;let c=r.createElement("div");c.className="ctrl-header";let f=r.createElement("span");f.className="ctrl-title",f.textContent="Controls";let d=r.createElement("div");d.className="ctrl-header-actions";let h=r.createElement("button");h.type="button",h.id="ctrl-reset",h.className="ctrl-btn",h.textContent="Reset";let m=r.createElement("button");m.type="button",m.id="ctrl-close",m.className="ctrl-btn ctrl-close",m.setAttribute("aria-label","Close controls"),m.textContent="\xD7",d.appendChild(h),d.appendChild(m),c.appendChild(f),c.appendChild(d),l.appendChild(c);let S=(L,E,X,ne)=>{let Ye=r.createElement("label");Ye.htmlFor=L,Ye.className=ne?`ctrl-row ${ne}`:"ctrl-row";let We=r.createElement("span");We.className="ctrl-row-text";let Oe=r.createElement("span");Oe.className="ctrl-row-title",Oe.textContent=E;let Ke=r.createElement("span");Ke.id=`${L}-hint`,Ke.className="ctrl-row-hint",Ke.textContent=X,We.appendChild(Oe),We.appendChild(Ke);let ye=r.createElement("input");return ye.type="checkbox",ye.id=L,ye.className="ctrl-switch",Ye.appendChild(We),Ye.appendChild(ye),{row:Ye,input:ye,hintEl:Ke}},b=r.createElement("div");b.className="ctrl-section";let p=r.createElement("div");p.className="ctrl-section-title",p.textContent="Movement",b.appendChild(p);let u=S("ctrl-always-run","Always Run",x4);b.appendChild(u.row),l.appendChild(b);let g=r.createElement("div");g.className="ctrl-section";let x=r.createElement("div");x.className="ctrl-section-title",x.textContent="Mouse",g.appendChild(x);let v=r.createElement("div");v.className="ctrl-slider-block";let T=r.createElement("div");T.className="ctrl-slider-top";let R=r.createElement("label");R.htmlFor="ctrl-mouse-sens",R.className="ctrl-label",R.textContent="Mouse Sensitivity";let P=r.createElement("span");P.id="ctrl-mouse-sens-val",P.className="ctrl-value",P.textContent=Ll(er),T.appendChild(R),T.appendChild(P);let w=r.createElement("input");w.type="range",w.id="ctrl-mouse-sens",w.className="ctrl-range",w.min=String(Li),w.max=String(Ci),w.step="1";let y=r.createElement("div");y.className="ctrl-scale";for(let L of["0.1\xD7","1.0\xD7 (default)","10.0\xD7"]){let E=r.createElement("span");E.textContent=L,y.appendChild(E)}v.appendChild(T),v.appendChild(w),v.appendChild(y),g.appendChild(v);let M=S("ctrl-mouse-move","Mouse Forward/Back","Push/pull mouse to walk forward & back (original DOOM)"),B=S("ctrl-vertical-look","Vertical Mouse Look","Look up & down with mouse (\xB175\xB0; disables mouse walk)"),Z=S("ctrl-invert-y","Invert Mouse Y","Requires Vertical Mouse Look","ctrl-subrow");g.appendChild(M.row),g.appendChild(B.row),g.appendChild(Z.row),l.appendChild(g);let j=r.createElement("div");j.className="ctrl-section";let ee=r.createElement("div");ee.className="ctrl-section-title",ee.textContent="Aim & HUD",j.appendChild(ee);let $=S("ctrl-auto-aim","Auto-Aim","Vertical aim assist (off fires strictly along yaw/pitch)"),Q=S("ctrl-crosshair","Visual Crosshair","Centered aiming reticle during first-person play");j.appendChild($.row),j.appendChild(Q.row),l.appendChild(j),r.body.appendChild(l);let U=()=>{try{e.focus({preventScroll:!0})}catch{e.focus()}},be=()=>{if(l.hidden)return;let L=Math.max(240,a.innerWidth||960),E=Math.max(180,a.innerHeight||600),X=o.getBoundingClientRect?.()??{left:L-110,right:L-12,top:6,bottom:34,width:98,height:28},ne=X.width>0||X.height>0||X.bottom>0,Ye=Math.max(8,Math.round((ne?X.bottom:36)+6)),We=Math.max(120,Math.round(E-Ye-8));l.style.top=`${Ye}px`,l.style.maxHeight=`${We}px`;let Oe=l.getBoundingClientRect?.().width||0,Ke=Oe>0?Oe:Math.min(340,L-16),Ce=(ne?(X.left+X.right)/2:L-60)>L/2?(ne?X.right:L-12)-Ke:ne?X.left:12,Xe=Math.max(8,L-Ke-8);Ce=Math.max(8,Math.min(Xe,Math.round(Ce))),l.style.left=`${Ce}px`},N=()=>{let L=t.getState();u.input.checked=L.alwaysRun,u.hintEl.textContent=L.alwaysRun?p8:x4,w.value=String(L.mouseSens),P.textContent=Ll(L.mouseSens),M.input.checked=L.mouseMove,B.input.checked=L.verticalLook,Z.input.checked=L.invertMouseY,Z.input.disabled=!L.verticalLook,Z.row.classList.toggle("is-disabled",!L.verticalLook),Z.hintEl.textContent=L.verticalLook?"Pull back to look up":"Requires Vertical Mouse Look",$.input.checked=L.autoAim,Q.input.checked=L.crosshair;let E=!h8(L);h.disabled=!E,E?o.dataset.custom="true":delete o.dataset.custom},J=()=>!l.hidden,Pe=()=>{if(r.pointerLockElement&&typeof r.exitPointerLock=="function")try{r.exitPointerLock()}catch{}N(),l.hidden=!1,o.setAttribute("aria-expanded","true"),o.classList.add("is-open"),be()},De=(L=!1)=>{l.hidden||(l.hidden=!0),o.setAttribute("aria-expanded","false"),o.classList.remove("is-open");let E=r.activeElement;E&&(l.contains(E)||E===o)&&E.blur?.(),L&&U()},Ee=L=>L.stopPropagation(),G=L=>{L.stopPropagation(),l.hidden?Pe():De(L.detail>0),L.detail>0&&(o.blur(),U())},F=L=>{L.stopPropagation(),De(!0)},ue=L=>{L.stopPropagation(),t.resetDefaults(),N(),L.detail>0&&(h.blur(),U())},z=()=>{let L=Fr(Number(w.value));t.setMouseSens(L),N()},ie=()=>{w.blur(),U()},re=!1,de=()=>{re=!0},k=()=>{re=!1},H=(L,E)=>{let{row:X,input:ne}=L,Ye=()=>{E(ne.checked),N(),re&&(re=!1,ne.blur(),U())},We=Oe=>{Oe.stopPropagation(),(Oe.detail>0||re)&&(re=!1,ne.blur(),U())};return X.addEventListener("pointerdown",de),X.addEventListener("mousedown",de),X.addEventListener("keydown",k),ne.addEventListener("change",Ye),ne.addEventListener("click",We),()=>{X.removeEventListener("pointerdown",de),X.removeEventListener("mousedown",de),X.removeEventListener("keydown",k),ne.removeEventListener("change",Ye),ne.removeEventListener("click",We)}},Y=L=>{d8.has(L.code)&&L.stopPropagation()},ve=L=>{if(l.hidden)return;let E=L.target;E&&(l.contains(E)||o.contains(E))||De(!1)},xe=()=>{r.pointerLockElement===e&&!l.hidden&&De(!1)},me=L=>{l.hidden||L.code==="Escape"&&(De(!0),L.preventDefault(),L.stopImmediatePropagation())},Ze=()=>{l.hidden||be()};for(let L of["mousedown","pointerdown"])o.addEventListener(L,Ee),l.addEventListener(L,Ee);l.addEventListener("click",Ee),l.addEventListener("keydown",Y),o.addEventListener("click",G),m.addEventListener("click",F),h.addEventListener("click",ue),w.addEventListener("input",z),w.addEventListener("change",z),w.addEventListener("pointerup",ie);let He=[H(u,L=>t.setAlwaysRun(L)),H(M,L=>t.setMouseMove(L)),H(B,L=>t.setVerticalLook(L)),H(Z,L=>t.setInvertMouseY(L)),H($,L=>t.setAutoAim(L)),H(Q,L=>t.setCrosshair(L))];return r.addEventListener("pointerdown",ve),r.addEventListener("pointerlockchange",xe),a.addEventListener("keydown",me,!0),a.addEventListener("resize",Ze),N(),{button:o,panel:l,sync:N,open:Pe,close:De,isOpen:J,destroy:()=>{De(!1);for(let L of["mousedown","pointerdown"])o.removeEventListener(L,Ee),l.removeEventListener(L,Ee);l.removeEventListener("click",Ee),l.removeEventListener("keydown",Y),o.removeEventListener("click",G),m.removeEventListener("click",F),h.removeEventListener("click",ue),w.removeEventListener("input",z),w.removeEventListener("change",z),w.removeEventListener("pointerup",ie);for(let L of He)L();r.removeEventListener("pointerdown",ve),r.removeEventListener("pointerlockchange",xe),a.removeEventListener("keydown",me,!0),a.removeEventListener("resize",Ze),l.parentNode&&l.parentNode.removeChild(l),i&&o.parentNode&&o.parentNode.removeChild(o)}}}var S8=e=>`
${Yn}
${Sc}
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
  let ndcX = (px / ${Dn}.0 * 2.0 - 1.0) * hud.scale.x;
  let ndcY = (1.0 - py / ${An}.0 * 2.0) * hud.scale.y;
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
`,g8=e=>`
${Yn}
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
  out.clip = vec4f((px / ${Dn}.0 * 2.0 - 1.0) * b.scale.x, (1.0 - py / ${An}.0 * 2.0) * b.scale.y, 0.0, 1.0);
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
`,$r=8,rs=$r*4;function _4(e,t,n,r,a,o,i,s=[],l=[]){let c=new Set,f=[];for(let E of o)c.has(E)||a.checkNumForName(E)<0||(c.add(E),f.push({name:E,img:oa(a.lump(E))}));for(let E of s)c.has(E)||a.checkNumForName(E)<0||(c.add(E),f.push({name:E,img:ac(a.lump(E))}));for(let E of l)c.has(E.name)||(c.add(E.name),f.push(E));let d=1,h=1;for(let E of f)d=Math.max(d,E.img.width),h=Math.max(h,E.img.height);let m=e.createTexture({label:"hud-atlas",size:[d,h,f.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),S=new Map,b=new Map,p=new Float32Array(f.length*2);for(let E=0;E<f.length;E++){let{name:X,img:ne}=f[E];S.set(X,E),b.set(X,ne),p[E*2]=ne.width,p[E*2+1]=ne.height,e.queue.writeTexture({texture:m,origin:[0,0,E]},ne.data,{bytesPerRow:ne.width*2,rowsPerImage:ne.height},[ne.width,ne.height,1])}let u=e.createBuffer({size:Math.max(16,p.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(u,0,p);let g=48,x=e.createBuffer({label:"hud-globals",size:g,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),v=new ArrayBuffer(g),T=new Float32Array(v),R=new Uint32Array(v);T[0]=1,T[1]=1,R[2]=0,R[3]=0,R[4]=0,T[5]=0,T[6]=.8,T[7]=0,T[8]=0,e.queue.writeBuffer(x,0,v);let P=e.createShaderModule({label:"hud2d",code:S8(!!i)}),w=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),y={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},M=i?[{format:t,blend:y},{format:i},{format:"rgba16uint"}]:[{format:t,blend:y}],B=e.createRenderPipeline({label:"hud2d",layout:e.createPipelineLayout({bindGroupLayouts:[w]}),vertex:{module:P,entryPoint:"vs",buffers:[{arrayStride:rs,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:P,entryPoint:"fs",targets:M},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),Z=e.createSampler({label:"hud-hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",lodMaxClamp:3}),j=e.createSampler({label:"hud-hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0}),ee=!1,$=e.createShaderModule({label:"hud-holiday-banner",code:g8(!!i)}),Q=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),U=e.createRenderPipeline({label:"hud-holiday-banner",layout:e.createPipelineLayout({bindGroupLayouts:[Q]}),vertex:{module:$,entryPoint:"vs"},fragment:{module:$,entryPoint:"fs",targets:M},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),be=e.createBuffer({label:"hud-banner-uniform",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),N=new ArrayBuffer(32),J=new Float32Array(N),Pe=new Uint32Array(N),De=null,Ee=null,G=[],F=(E,X,ne,Ye,We)=>{let Oe=e.createTexture({label:E,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:Oe},new Uint8Array([X,ne,Ye,We]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),Oe},ue=F("hud-hd-dummy",0,0,0,0),z=Nr(f.length),ie=e.createBuffer({label:"hud-hd-info",size:Math.max(32,z.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(ie,0,z);let re=F("hud-pbr-nrm-dummy",128,128,255,255),de=F("hud-pbr-orm-dummy",255,192,0,255),k=F("hud-pbr-emi-dummy",0,0,0,255),H=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,z.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(H,0,z);let Y=()=>e.createBindGroup({layout:w,entries:[{binding:0,resource:n},{binding:1,resource:m.createView()},{binding:2,resource:{buffer:u}},{binding:3,resource:r},{binding:4,resource:{buffer:x}},{binding:5,resource:ue.createView({dimension:"2d-array"})},{binding:6,resource:ee?j:Z},{binding:7,resource:{buffer:ie}},{binding:8,resource:re.createView({dimension:"2d-array"})},{binding:9,resource:de.createView({dimension:"2d-array"})},{binding:10,resource:k.createView({dimension:"2d-array"})},{binding:11,resource:{buffer:H}}]}),ve=Y(),xe=512,me=new Float32Array(xe*$r),Ze=e.createBuffer({label:"hud-instances",size:xe*rs,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),He=[];function Ie(E){if(E<=xe)return;for(;xe<E;)xe*=2;let X=new Float32Array(xe*$r);X.set(me.subarray(0,L*$r)),me=X,He.push(Ze),Ze=e.createBuffer({label:"hud-instances",size:xe*rs,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}let L=0;return{layerOf:S,patchNames:f.map(E=>E.name),patchOf:b,setGlobals(E,X,ne){T[0]=E,T[1]=X,R[2]=ne>>>0,e.queue.writeBuffer(x,0,v)},setUpscaled(E,X=!1){R[3]=E?1:0,e.queue.writeBuffer(x,0,v),X!==ee&&(ee=X,ve=Y())},setHdAtlas(E,X){He.push(ie),ue=E,ie=e.createBuffer({label:"hud-hd-info",size:Math.max(32,X.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(ie,0,X),ve=Y()},setPbr(E,X=0,ne=.8,Ye=0,We=0){R[4]=E?1:0,T[5]=X,T[6]=ne,T[7]=Ye,T[8]=We,e.queue.writeBuffer(x,0,v)},setPbrAtlas(E,X,ne,Ye){He.push(H),re=E,de=X,k=ne,H=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,Ye.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(H,0,Ye),ve=Y()},setHolidayBanner(E,X=!1){if(De&&(G.push(De),De=null,Ee=null),!E||E.width<=0||E.height<=0)return;let ne=e.createTexture({label:"hud-holiday-banner-tex",size:[E.width,E.height],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});e.queue.copyExternalImageToTexture({source:E},{texture:ne},[E.width,E.height]),De=ne,Ee=e.createBindGroup({layout:Q,entries:[{binding:0,resource:{buffer:be}},{binding:1,resource:ne.createView()},{binding:2,resource:X?j:Z}]})},beginFrame(){for(L=0;He.length>0;)He.pop().destroy();for(;G.length>0;)G.pop().destroy()},draw(E,X,ne){if(X.length===0)return;let Ye=Oe=>{if(Oe.length===0)return;Ie(L+Oe.length);let Ke=L,ye=0;for(let Ce of Oe){let Xe=S.get(Ce.name),Ne=b.get(Ce.name);if(Xe===void 0||!Ne)continue;let Fe=Ce.w??Ne.width,nt=Ce.h??Ne.height,St=Xc(Ce.x-Ne.leftOffset*(Fe/Ne.width),Ce.y-Ne.topOffset*(nt/Ne.height),Fe,nt,Ce.clipBottom);if(!St)continue;let Be=L*$r;me[Be+0]=St.x,me[Be+1]=St.y,me[Be+2]=St.w,me[Be+3]=St.h,me[Be+4]=Xe|(Ce.sid??5)<<16,me[Be+5]=ne&255|(Ce.fuzz?256:0),me[Be+6]=Ce.cmapRow??-1,me[Be+7]=St.vMax,L++,ye++}ye!==0&&(e.queue.writeBuffer(Ze,Ke*rs,me,Ke*$r,ye*$r),E.setPipeline(B),E.setBindGroup(0,ve),E.setVertexBuffer(0,Ze),E.draw(6,ye,0,Ke))},We=[];for(let Oe of X)if(Oe.name===Ba&&Ee){Ye(We),We=[];let Ke=b.get(Oe.name),ye=Oe.w??Ke?.width??256,Ce=Oe.h??Ke?.height??58;J[0]=Oe.x,J[1]=Oe.y,J[2]=ye,J[3]=Ce,J[4]=T[0],J[5]=T[1],Pe[6]=ne&255,Pe[7]=0,e.queue.writeBuffer(be,0,N),E.setPipeline(U),E.setBindGroup(0,Ee),E.draw(6)}else We.push(Oe);Ye(We)}}}var T0="__CROSSHAIR",y4=11,b8=8,x8=0,v8=112,_8=["....OOO....","....OGO....","....OGO....","....OOO....","OOOO...OOOO","OGGO.G.OGGO","OOOO...OOOO","....OOO....","....OGO....","....OGO....","....OOO...."];function P4(){let e=y4,t=y4,n=new Uint8Array(e*t*2);for(let r=0;r<t;r++){let a=_8[r];for(let o=0;o<e;o++){let i=a[o];if(i===".")continue;let s=(r*e+o)*2;n[s+0]=i==="G"?v8:x8,n[s+1]=255}}return{width:e,height:t,data:n,leftOffset:e/2,topOffset:t/2}}function A4(e,t=Dn/2,n=An/2){let r=e>0&&Number.isFinite(e)?e:Dn/An,a=b8,o=a*(Dn/An/r);return{name:T0,x:t,y:n,w:o,h:a,sid:5}}function T4(e){return e.enabled&&e.mode==="play"&&!e.menuActive&&!e.automapActive&&!e.consoleOpen&&!e.freeCamActive&&!e.playerDead}var Tr=28.571428571428573,y8=250,P8=50,w0=class{accumulator=0;lastMs;wasFrozen=!1;constructor(t){this.lastMs=t}freeze(t){this.accumulator=0,this.wasFrozen=!0,t!==void 0&&(this.lastMs=t)}beginFrame(t,n){let r=Math.max(0,t-this.lastMs);this.lastMs=t;let a=Math.min(r,y8);return n?(this.accumulator=0,this.wasFrozen=!0):this.wasFrozen?(this.wasFrozen=!1,this.accumulator=Math.min(a,Tr)):this.accumulator+=a,a}hasTic(){return this.accumulator>=Tr}consumeTic(){this.accumulator-=Tr}drain(){this.accumulator=0}pendingMs(){return this.accumulator}},as=class{clock;toolbarPaused=!1;userPaused=!1;pointerLocked=!1;programmaticUnlock=!1;pointerLockMenuOpenedAt=null;constructor(t){this.clock=new w0(t)}toggleToolbarPause(t){return this.setToolbarPause(!this.toolbarPaused,t),this.toolbarPaused}setToolbarPause(t,n){this.toolbarPaused!==t&&this.clock.freeze(n),this.toolbarPaused=t}isToolbarPaused(){return this.toolbarPaused}toggleUserPause(t,n,r){return t!=="play"||n?!1:(this.userPaused=!this.userPaused,this.clock.freeze(r),!0)}setUserPaused(t,n){this.userPaused!==t&&this.clock.freeze(n),this.userPaused=t}isUserPaused(){return this.userPaused}isPaused(t,n){return this.toolbarPaused||t==="play"&&(n||this.userPaused)}isSimFrozen(t){return this.isPaused(t.mode,t.menuActive)||t.melting||t.mode==="finale"||t.mode==="play"&&t.devFrozen}showPauseBanner(t,n){return t==="play"&&this.userPaused&&!n}onMenuActiveChange(t,n){return this.clock.freeze(n),t||(this.pointerLockMenuOpenedAt=null),{shouldExitPointerLock:t,shouldClearInput:t}}markProgrammaticUnlock(){this.programmaticUnlock=!0}isPointerLocked(){return this.pointerLocked}handlePointerLockChange(t,n,r){let a=this.pointerLocked,o=this.programmaticUnlock;if(this.pointerLocked=t,this.programmaticUnlock=!1,t)return n.menuActive||n.consoleOpen||n.mode!=="play"?(this.programmaticUnlock=!0,{shouldOpenMenu:!1,shouldExitPointerLock:!0,shouldClearInput:!1}):{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1};if(a){let i=!o&&n.mode==="play"&&!n.menuActive&&!n.consoleOpen;return i&&(this.pointerLockMenuOpenedAt=r),{shouldOpenMenu:i,shouldExitPointerLock:!1,shouldClearInput:!0}}return{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1}}shouldSuppressDuplicateEscape(t){if(this.pointerLockMenuOpenedAt===null)return!1;let n=t-this.pointerLockMenuOpenedAt;return this.pointerLockMenuOpenedAt=null,n>=0&&n<P8}};var A8={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6};function Io(e){if(!e||typeof e!="object")return!1;let t=e,n=typeof t.tagName=="string"?t.tagName.toUpperCase():"";return!!(n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||t.isContentEditable||typeof t.closest=="function"&&t.closest('[contenteditable=""], [contenteditable="true"]'))}function T8(e){return e.metaKey||e.repeat?null:e.code?A8[e.code]??null:e.key&&e.key>="1"&&e.key<="7"&&e.key.length===1?e.key.charCodeAt(0)-49:null}function M4(e,t){return Io(e.target)||t.mode!=="play"||t.menuActive||t.consoleOpen||t.freeCamActive||t.playerDead?null:T8(e)}function E4(e){return!Number.isInteger(e)||e<0||e>6?0:r0|e<<a0}var M0=[25,50],os=[24,40],w4=[640,1280,320],w8=6,Kn=M0[1];var ls=200;var L4=new Set(["Space","Enter","ControlLeft","ControlRight","KeyE"]),C4=new Set(["Space","Enter","KeyE"]),N4=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),M8=new Set(["AltLeft","AltRight"]),E8=new Set(["AltLeft","AltRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"]),L8=new Set(["KeyW","KeyA","KeyS","KeyD","KeyE"]);function E0(e,t="keydown"){return e.metaKey?!1:t==="keyup"?M8.has(e.code):!!(E8.has(e.code)||!e.ctrlKey&&e.altKey&&L8.has(e.code))}function L0(e){return e==="MetaLeft"||e==="MetaRight"}function R4(e,t){if(e.length===1){let n=e.toLowerCase();if(/^[a-z0-9]$/.test(n))return n}return t.length===6&&t.startsWith("Digit")&&t[5]>="0"&&t[5]<="9"?t[5]:t.length===7&&t.startsWith("Numpad")&&t[6]>="0"&&t[6]<="9"?t[6]:null}function C8(e){return e.has("ShiftLeft")||e.has("ShiftRight")}function N8(e,t=!1){return C8(e)!==t?1:0}var is=(e,t,n)=>e<t?t:e>n?n:e,ss=class{keys=new Set;mouseFire=!1;mouseUse=!1;mouseTurn=0;mouseRawX=0;turnHeld=0;alwaysRun=!1;keyDown(t){t&&this.keys.add(t)}keyUp(t){this.keys.delete(t)}isStrafeHeld(){return this.keys.has("AltLeft")||this.keys.has("AltRight")}setMouseButton(t,n){t===0&&(this.mouseFire=n),t===2&&(this.mouseUse=n)}addMouseTurn(t){this.mouseTurn+=t}addMouseMove(t){!Number.isFinite(t)||Math.abs(t)>ls||(this.mouseRawX+=t)}setAlwaysRun(t){this.alwaysRun=t}speed(){return N8(this.keys,this.alwaysRun)}clearMouse(){this.mouseFire=!1,this.mouseUse=!1,this.mouseTurn=0,this.mouseRawX=0}clearHeld(){this.keys.clear(),this.clearMouse(),this.turnHeld=0}buildTicCmd(t,n=!1,r=8){if(t.forwardMove=0,t.sideMove=0,t.angleTurn=0,t.buttons=0,n){this.clearMouse(),this.turnHeld=0;return}let a=this.speed(),o=this.isStrafeHeld(),i=!o&&this.keys.has("ArrowLeft"),s=!o&&this.keys.has("ArrowRight");i||s?this.turnHeld++:this.turnHeld=0;let l=this.turnHeld<w8?2:a,c=0,f=0;if((this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(c+=M0[a]),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(c-=M0[a]),(this.keys.has("KeyD")||this.keys.has("Period"))&&(f+=os[a]),(this.keys.has("KeyA")||this.keys.has("Comma"))&&(f-=os[a]),o?(this.keys.has("ArrowRight")&&(f+=os[a]),this.keys.has("ArrowLeft")&&(f-=os[a])):(i&&(t.angleTurn+=w4[l]),s&&(t.angleTurn-=w4[l])),(this.keys.has("Space")||this.keys.has("KeyE")||this.mouseUse)&&(t.buttons|=n0),(this.keys.has("ControlLeft")||this.keys.has("ControlRight")||this.mouseFire)&&(t.buttons|=f3),o)f+=Math.round(this.mouseRawX*(r/4)),this.mouseTurn=0;else{let d=this.mouseTurn-this.mouseRawX*r,h=is(Math.round(d),-32768,32767);t.angleTurn=is(t.angleTurn+h,-32768,32767),this.mouseTurn=0}this.mouseRawX=0,t.forwardMove=is(c,-Kn,Kn)||0,t.sideMove=is(f,-Kn,Kn)||0}};var cs=[],R8=10;function k4(e,t,n){e.armorPoints=200,e.armorType=2;for(let r=0;r<ce.wp_nochange;r++)(n.weaponAvailable?n.weaponAvailable(r):r<ce.wp_supershotgun)&&(e.weaponOwned[r]=!0);for(let r=0;r<e.ammo.length;r++)e.ammo[r]=e.maxAmmo[r];if(t)for(let r=0;r<e.cards.length;r++)e.cards[r]=!0}function I4(e,t,n){if(!/^[a-z0-9]$/.test(e))return;for(cs.push(e);cs.length>R8;)cs.shift();let r=cs.join(""),a=s=>{t.message=s},o=t.mo;if(r.endsWith("iddt")){n.revealMap?.();return}let i=r.match(/idclev(\d)(\d)$/);if(i){n.warp&&n.warp(Number(i[1]),Number(i[2]))!==!1&&a("Changing Level...");return}if((n.skill?.()??$n)!==Ht)if(r.endsWith("iddqd"))t.cheatGod=!t.cheatGod,t.cheatGod&&(t.health=100,o&&(o.health=100)),a(t.cheatGod?"GOD MODE ON":"GOD MODE OFF");else if(r.endsWith("idkfa"))k4(t,!0,n),a("ALL WEAPONS, AMMO AND KEYS");else if(r.endsWith("idfa"))k4(t,!1,n),a("ALL WEAPONS AND AMMO");else if(r.endsWith("idclip")||r.endsWith("idspispopd"))t.cheatNoClip=!t.cheatNoClip,o&&(t.cheatNoClip?o.flags|=O.MF_NOCLIP:o.flags&=~O.MF_NOCLIP),a(t.cheatNoClip?"NOCLIP ON":"NOCLIP OFF");else if(r.endsWith("idchoppers"))t.weaponOwned[ce.wp_chainsaw]=!0,t.powers[0]=1,a("CHAINSAW");else if(r.endsWith("idmypos")){if(o){let s=Math.round((o.angle>>>0)/4294967296*360)%360;a(`X ${o.x>>16}  Y ${o.y>>16}  ANGLE ${s}`)}}else if(r.endsWith("idbehold"))a("inVuln, Str, Inviso, Rad, Allmap, or Lite-amp");else{let s;if(s=r.match(/idbehold([vsiral])$/)){let l="vsiral".indexOf(s[1]);t.powers[l]?(t.powers[l]=0,l===2&&o&&(o.flags&=~O.MF_SHADOW)):Ar(t,l),a("Power-up Toggled")}else if((s=r.match(/idmus(\d)(\d)$/))&&n.music){let l=n.music(`D_E${s[1]}M${s[2]}`);a(l===!1?"IMPOSSIBLE SELECTION":"MUSIC CHANGED")}}}var I8=32,O8=128,D8=256,mn={WALL:[1,0,0],TELEPORT:[.608,0,0],FLOOR_DIFF:[.749,.482,.294],CEIL_DIFF:[1,1,0],TWO_SIDED:[.514,.514,.514],UNSEEN:[.435,.435,.435],GRID:[.31,.31,.31],THING:[.467,1,.435],PLAYER:[1,1,1],CROSSHAIR:[.514,.514,.514]},rt=128/7,F8=[[[-rt+rt/8,0],[rt,0]],[[rt,0],[rt-rt/2,rt/4]],[[rt,0],[rt-rt/2,-rt/4]],[[-rt+rt/8,0],[-rt-rt/8,rt/4]],[[-rt+rt/8,0],[-rt-rt/8,-rt/4]],[[-rt+3*rt/8,0],[-rt+rt/8,rt/4]],[[-rt+3*rt/8,0],[-rt+rt/8,-rt/4]]],us=16,U8=[[[-.5,-.7],[1,0]],[[1,0],[-.5,.7]],[[-.5,.7],[-.5,-.7]]],G8={E1M1:"E1M1: Hangar",E1M2:"E1M2: Nuclear Plant",E1M3:"E1M3: Toxin Refinery",E1M4:"E1M4: Command Control",E1M5:"E1M5: Phobos Lab",E1M6:"E1M6: Central Processing",E1M7:"E1M7: Computer Station",E1M8:"E1M8: Phobos Anomaly",E1M9:"E1M9: Military Base",E2M1:"E2M1: Deimos Anomaly",E2M2:"E2M2: Containment Area",E2M3:"E2M3: Refinery",E2M4:"E2M4: Deimos Lab",E2M5:"E2M5: Command Center",E2M6:"E2M6: Halls of the Damned",E2M7:"E2M7: Spawning Vats",E2M8:"E2M8: Tower of Babel",E2M9:"E2M9: Fortress of Mystery",E3M1:"E3M1: Hell Keep",E3M2:"E3M2: Slough of Despair",E3M3:"E3M3: Pandemonium",E3M4:"E3M4: House of Pain",E3M5:"E3M5: Unholy Cathedral",E3M6:"E3M6: Mt. Erebus",E3M7:"E3M7: Limbo",E3M8:"E3M8: Dis",E3M9:"E3M9: Warrens",E4M1:"E4M1: Hell Beneath",E4M2:"E4M2: Perfect Hatred",E4M3:"E4M3: Sever The Wicked",E4M4:"E4M4: Unruly Evil",E4M5:"E4M5: They Will Repent",E4M6:"E4M6: Against Thee Wickedly",E4M7:"E4M7: And Hell Followed",E4M8:"E4M8: Unto The Cruel",E4M9:"E4M9: Fear"};function U4(e){return G8[e.toUpperCase()]??e}function N0(){let e=[];for(let t=0;t<10;t++)e.push(`AMMNUM${t}`);return e}var H8=1-168/200*2,fs=.0016,O4=1.025,D4=1.05,F4=.04,B8=16,C0=10,Z8=1e-4;function W8(e,t,n){let r=n>=1,a=e.seen||(e.flags&D8)!==0;if(!r){if(e.flags&O8)return null;if(!a)return t?mn.UNSEEN:null}let o=e.frontSector,i=e.backSector;return!i||!o?mn.WALL:e.special===39?mn.TELEPORT:e.flags&I8?mn.WALL:i.floorHeight!==o.floorHeight?mn.FLOOR_DIFF:i.ceilingHeight!==o.ceilingHeight?mn.CEIL_DIFF:r?mn.TWO_SIDED:null}var V8=1,G4=2,H4=4,B4=8;function ms(e,t,n,r,a,o){let i=0;return e<n?i|=V8:e>r&&(i|=G4),t<a?i|=H4:t>o&&(i|=B4),i}function z8(e,t,n,r,a,o,i,s){let l=ms(e,t,a,o,i,s),c=ms(n,r,a,o,i,s);for(let f=0;f<8;f++){if((l|c)===0)return[e,t,n,r];if((l&c)!==0)return null;let d=l!==0?l:c,h=0,m=0,S=n-e,b=r-t;d&B4?(h=b!==0?e+S*(s-t)/b:e,m=s):d&H4?(h=b!==0?e+S*(i-t)/b:e,m=i):d&G4?(m=S!==0?t+b*(o-e)/S:t,h=o):(m=S!==0?t+b*(a-e)/S:t,h=a),d===l?(e=h,t=m,l=ms(e,t,a,o,i,s)):(n=h,r=m,c=ms(n,r,a,o,i,s))}return null}function Z4(e=1<<18){let t=new Float32Array(e/4),n=0,r=!1,a=!0,o=!1,i=!1,s=0,l=fs,c=fs,f=0,d=0,h=0,m=0,S=!1,b=!1,p=-1024,u=1024,g=-1024,x=1024,v=1.6,T=!0,R=Array.from({length:C0},()=>null),P=0,w=!1,y=!1,M=!1,B=!1,Z=!1,j=!1,ee="",$=z=>z?H8:-1,Q=z=>1-$(z),U=z=>($(z)+1)*.5;function be(){return Q(T)/(2*B8)}function N(){let z=be();if(!b)return Math.min(Z8,z);let ie=Math.max(1,u-p),re=Math.max(1,x-g),de=1.9*v/ie,k=.95*Q(T)/re;return Math.min(z,Math.max(1e-5,Math.min(de,k)))}function J(z){let ie=N(),re=be();return Number.isFinite(z)?z<ie?ie:z>re?re:z:ie}function Pe(){b&&(h<p?h=p:h>u&&(h=u),m<g?m=g:m>x&&(m=x))}function De(){M=B=Z=j=!1}function Ee(){w=y=!1,De()}function G(z,ie){if(z===0&&ie===0)return;i=!1;let re=F4*v/l,de=F4/l;h+=z*re,m+=ie*de,Pe()}function F(){r=!1,Ee()}function ue(){F(),R.fill(null),P=0,i=!1,b=!1,S=!1,l=fs,c=fs,s=0,n=0}return{get active(){return r},get followMode(){return a},get grid(){return o},get bigState(){return i},get reveal(){return s},get zoom(){return l},get minZoom(){return N()},get maxZoom(){return be()},get centerX(){return h},get centerY(){return m},get marks(){return R},get data(){return t},get vertexCount(){return n},toggle(){r?F():r=!0},stop:F,resetLevel:ue,clearHeldKeys:Ee,cheatCycle(){return r?(s=(s+1)%3,!0):!1},consumeMessage(){let z=ee;return ee="",z},key(z,ie=!0,re=!1){if(!ie)return z==="Equal"||z==="NumpadAdd"?w=!1:z==="Minus"||z==="NumpadSubtract"?y=!1:z==="ArrowLeft"?M=!1:z==="ArrowRight"?B=!1:z==="ArrowUp"?Z=!1:z==="ArrowDown"&&(j=!1),!1;if(!r)return!1;if(z==="Equal"||z==="NumpadAdd")return!re&&!w&&(w=!0,i=!1,l=J(l*D4)),!0;if(z==="Minus"||z==="NumpadSubtract")return!re&&!y&&(y=!0,i=!1,l=J(l/D4)),!0;if(z==="KeyF")return re||(a=!a,a&&De(),ee=a?"Follow Mode ON":"Follow Mode OFF"),!0;if(z==="KeyG")return re||(o=!o,ee=o?"Grid ON":"Grid OFF"),!0;if(z==="KeyM")return re||(R[P]={x:h,y:m},ee=`Marked Spot ${P}`,P=(P+1)%C0),!0;if(z==="KeyC")return re||(R.fill(null),P=0,ee="All Marks Cleared"),!0;if(z==="Digit0"||z==="Numpad0")return re||(i=!i,i?(c=l,f=h,d=m,l=N(),b&&(h=(p+u)*.5,m=(g+x)*.5)):(l=J(c),a||(h=f,m=d,Pe()))),!0;if(!a){if(z==="ArrowLeft")return!re&&!M&&(M=!0,G(-1,0)),!0;if(z==="ArrowRight")return!re&&!B&&(B=!0,G(1,0)),!0;if(z==="ArrowUp")return!re&&!Z&&(Z=!0,G(0,1)),!0;if(z==="ArrowDown")return!re&&!j&&(j=!0,G(0,-1)),!0}return!1},tick(){if(r&&(w&&!y?(i=!1,l=J(l*O4)):y&&!w&&(i=!1,l=J(l/O4)),!a)){let z=(B?1:0)-(M?1:0),ie=(Z?1:0)-(j?1:0);(z!==0||ie!==0)&&G(z,ie)}},prepare(z,ie,re,de,k,H=!0,Y=0,ve=0){if(v=de>0?de:1,T=H,!b&&z.length>0){let ye=1/0,Ce=-1/0,Xe=1/0,Ne=-1/0;for(let Fe of z){let nt=Fe.v1x/65536,St=Fe.v1y/65536,Be=Fe.v2x/65536,gt=Fe.v2y/65536;nt<ye&&(ye=nt),nt>Ce&&(Ce=nt),Be<ye&&(ye=Be),Be>Ce&&(Ce=Be),St<Xe&&(Xe=St),St>Ne&&(Ne=St),gt<Xe&&(Xe=gt),gt>Ne&&(Ne=gt)}Number.isFinite(ye)&&(p=ye,u=Ce,g=Xe,x=Ne,b=!0)}l=i?N():J(l);let xe=ie.x/65536,me=ie.y/65536;i&&b?(h=(p+u)*.5,m=(g+x)*.5):a||!S?(h=xe,m=me,S=!0):Pe();let Ze=$(H),He=1,Ie=U(H),L=l/v,E=l,X=0,ne=(ye,Ce,Xe,Ne,Fe)=>{if(X+10>t.length)return;let nt=z8(ye,Ce,Xe,Ne,-1,1,Ze,He);nt&&(t[X]=nt[0],t[X+1]=nt[1],t[X+2]=Fe[0],t[X+3]=Fe[1],t[X+4]=Fe[2],t[X+5]=nt[2],t[X+6]=nt[3],t[X+7]=Fe[0],t[X+8]=Fe[1],t[X+9]=Fe[2],X+=10)},Ye=(ye,Ce,Xe,Ne,Fe)=>{ne((ye-h)*L,(Ce-m)*E+Ie,(Xe-h)*L,(Ne-m)*E+Ie,Fe)};if(o){let ye=h-1/L,Ce=h+1/L,Xe=m+(Ze-Ie)/E,Ne=m+(He-Ie)/E,Fe=128;for(;(Ce-ye)/Fe>200||(Ne-Xe)/Fe>200;)Fe*=2;let nt=Y+Math.ceil((ye-Y)/Fe)*Fe;for(let Be=nt;Be<=Ce;Be+=Fe)Ye(Be,Xe,Be,Ne,mn.GRID);let St=ve+Math.ceil((Xe-ve)/Fe)*Fe;for(let Be=St;Be<=Ne;Be+=Fe)Ye(ye,Be,Ce,Be,mn.GRID)}for(let ye of z){let Ce=W8(ye,k,s);Ce&&Ye(ye.v1x/65536,ye.v1y/65536,ye.v2x/65536,ye.v2y/65536,Ce)}if(s>=2)for(let ye of re){if(ye.player||ye.type===V.MT_TELEPORTMAN||ye.state===qe.S_NULL)continue;let Ce=(ye.angle>>>0)/4294967296*Math.PI*2,Xe=Math.cos(Ce),Ne=Math.sin(Ce),Fe=ye.x/65536,nt=ye.y/65536;for(let[[St,Be],[gt,Rt]]of U8)Ye(Fe+(St*Xe-Be*Ne)*us,nt+(St*Ne+Be*Xe)*us,Fe+(gt*Xe-Rt*Ne)*us,nt+(gt*Ne+Rt*Xe)*us,mn.THING)}if(!a){let Ce=.025/v;ne(-Ce,Ie,Ce,Ie,mn.CROSSHAIR),ne(0,Ie-.025,0,Ie+.025,mn.CROSSHAIR)}let We=(ie.angle>>>0)/4294967296*Math.PI*2,Oe=Math.cos(We),Ke=Math.sin(We);for(let[[ye,Ce],[Xe,Ne]]of F8)Ye(xe+(ye*Oe-Ce*Ke),me+(ye*Ke+Ce*Oe),xe+(Xe*Oe-Ne*Ke),me+(Xe*Ke+Ne*Oe),mn.PLAYER);return n=X/5,X},hudQuads(z,ie,re=!0){if(!r)return[];let de=[],k=re?168:200,H=U(re),Y=l/v,ve=l;for(let Ze=0;Ze<C0;Ze++){let He=R[Ze];if(!He)continue;let Ie=(He.x-h)*Y,L=(He.y-m)*ve+H,E=(Ie+1)*160,X=(1-L)*100;E>=2&&E<=316&&X>=2&&X<=k-6&&de.push({name:`AMMNUM${Ze}`,x:Math.round(E-2),y:Math.round(X-2)})}let xe=z.get("STCFN065")?.height??7,me=(re?167:199)-xe;return de.push(...an(z,U4(ie),0,me)),de}}}var W4=160,V4=Math.PI*.6,z4=2400<<16;function K4(e){let t=e.x,n=e.y,r=(e.angle>>>0)/4294967296*Math.PI*2-V4/2;for(let a=0;a<W4;a++){let o=r+V4*(a/(W4-1)),i=t+Math.cos(o)*z4|0,s=n+Math.sin(o)*z4|0;Un(t,n,i,s,Mn|ml,l=>{let c=l.line;if(!c)return!0;if(!c.backSector||!c.frontSector)return Bt(t,n,c)===1||c.frontSector&&c.frontSector.ceilingHeight<=c.frontSector.floorHeight?!0:(c.seen=!0,!1);c.seen=!0;let f=Math.min(c.frontSector.ceilingHeight,c.backSector.ceilingHeight),d=Math.max(c.frontSector.floorHeight,c.backSector.floorHeight);return f>d})}}var K8=e=>`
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
`;function j4(e,t,n){let r=!!n,a=e.createShaderModule({label:"automap",code:K8(r)}),o=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],i={format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"},s=e.createRenderPipeline({label:"automap-lines",layout:"auto",vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:20,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x3"}]}]},fragment:{module:a,entryPoint:"fs",targets:o},primitive:{topology:"line-list"},depthStencil:i}),l=r?e.createRenderPipeline({label:"automap-bg",layout:"auto",vertex:{module:a,entryPoint:"bgVs"},fragment:{module:a,entryPoint:"fs",targets:o},primitive:{topology:"triangle-list"},depthStencil:i}):null,c=1<<18,f=e.createBuffer({label:"automap-verts",size:c,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),d=Z4(c);return{get active(){return d.active},get followMode(){return d.followMode},toggle:()=>d.toggle(),stop:()=>d.stop(),resetLevel:()=>d.resetLevel(),key:(h,m,S)=>d.key(h,m,S),clearHeldKeys:()=>d.clearHeldKeys(),tick:()=>d.tick(),cheatCycle:()=>d.cheatCycle(),consumeMessage:()=>d.consumeMessage(),prepare(h,m,S,b,p,u,g,x){let v=d.prepare(h,m,S,b,p,u,g,x);v>0&&e.queue.writeBuffer(f,0,d.data,0,v)},hudQuads(h,m,S){return d.hudQuads(h,m,S)},draw(h){l&&(h.setPipeline(l),h.draw(3)),d.vertexCount!==0&&(h.setPipeline(s),h.setVertexBuffer(0,f),h.draw(d.vertexCount))}}}var j8=new Set(["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ShiftLeft","ShiftRight"]);function Y4(){let e=[0,0,0],t=0,n=0,r=new Set,a={active:!1,toggle(o,i){a.active=!a.active,r.clear(),a.active&&(e[0]=o[0],e[1]=o[1],e[2]=o[2],t=i,n=0)},key(o,i){return!a.active||!j8.has(o)?!1:(i?r.add(o):r.delete(o),!0)},clearKeys(){r.clear()},mouse(o,i){if(!a.active)return;t-=o*.002,n-=i*.002;let s=Math.PI/2-.01;n=Math.max(-s,Math.min(s,n))},update(o){if(!a.active)return;let s=(r.has("ShiftLeft")||r.has("ShiftRight")?900:400)*o,l=Math.cos(t),c=Math.sin(t),f=0,d=0,h=0;r.has("KeyW")&&(f+=1),r.has("KeyS")&&(f-=1),r.has("KeyD")&&(d+=1),r.has("KeyA")&&(d-=1),r.has("KeyE")&&(h+=1),r.has("KeyQ")&&(h-=1),e[0]+=(l*f+c*d)*s,e[2]+=(-c*f+l*d)*s,e[1]+=h*s},view(){let o=Math.cos(n),i=Math.sin(n),s=Math.cos(t)*o,l=i,c=-Math.sin(t)*o;return{eye:[e[0],e[1],e[2]],target:[e[0]+s,e[1]+l,e[2]+c]}}};return a}function X4(e,t){let n=e.lump(t);if(n.length<14)throw new Error(`${t}: too short to be a demo`);let r=n[0];if(r<104||r>109)throw new Error(`${t}: demo version ${r} unsupported (want 104-109)`);let a={name:t,version:r,skill:n[1],episode:n[2],map:n[3],deathmatch:n[4]!==0,respawnParm:n[5]!==0,fastParm:n[6]!==0,noMonsters:n[7]!==0,consolePlayer:n[8],playerInGame:[n[9]!==0,n[10]!==0,n[11]!==0,n[12]!==0],cmds:[]},o=13;for(;o<n.length&&n[o]!==128;){if(o+4>n.length)throw new Error(`${t}: truncated ticcmd at ${o}`);a.cmds.push({forwardMove:n[o]<<24>>24,sideMove:n[o+1]<<24>>24,angleTurn:n[o+2]<<8,buttons:n[o+3]}),o+=4}if(o>=n.length)throw new Error(`${t}: no DEMOMARKER \u2014 truncated`);return a}var Le="none",dn="custom",ds="webgpu-doom:filter-config:v1";var q4=[{id:"world",label:"World Surfaces"},{id:"entities",label:"Entities"},{id:"overlay",label:"Overlay"}],Kt=[{id:"walls",index:0,bit:1,label:"Walls",group:"world"},{id:"floors",index:1,bit:2,label:"Floors & Ceilings",group:"world"},{id:"liquids",index:2,bit:4,label:"Liquids / Water",group:"world"},{id:"sky",index:3,bit:8,label:"Sky",group:"world"},{id:"monsters",index:4,bit:16,label:"Monsters",group:"entities"},{id:"items",index:5,bit:32,label:"Items & Pickups",group:"entities"},{id:"props",index:6,bit:64,label:"Props & Effects",group:"entities"},{id:"weapons",index:7,bit:128,label:"Weapons",group:"overlay"},{id:"hud",index:8,bit:256,label:"HUD",group:"overlay"}],Y8=(1<<Kt.length)-1,X8=384,q8=new Map(Kt.map(e=>[e.id,e]));function $4(e){return q8.has(e)}function wr(){return{screen:Le,objects:{walls:Le,floors:Le,liquids:Le,sky:Le,monsters:Le,items:Le,props:Le,weapons:Le,hud:Le}}}function Oo(e){return{screen:e.screen,objects:{...e.objects}}}function Do(e){return e.name!==Le&&e.scope==="screen"}function Q4(e){return e.name!==Le&&e.scope!=="screen"}function J4(e){return e.filter(t=>!t.hidden&&(t.name===Le||Do(t)))}function e5(e){return e.filter(t=>!t.hidden&&(t.name===Le||Q4(t)))}function Qr(e){let t=new Map;for(let n of e)t.set(n.name,n);return t}function R0(e,t){if(e===Le)return!0;let n=t.get(e);return!!n&&Do(n)}function ps(e,t){if(e===Le)return!0;let n=t.get(e);return!!n&&Q4(n)}function k0(e,t){let n=wr();if(!e||typeof e!="object")return n;let r=Qr(t);typeof e.screen=="string"&&R0(e.screen,r)&&(n.screen=e.screen);let a=e.objects;if(a&&typeof a=="object")for(let o of Kt){if(!Object.prototype.hasOwnProperty.call(a,o.id))continue;let i=a[o.id];typeof i=="string"&&ps(i,r)&&(n.objects[o.id]=i)}return n}function t5(e,t,n){let r=Oo(e),a=Qr(n);return R0(t,a)&&(r.screen=t),r}function n5(e,t,n,r){let a=Oo(e),o=Qr(r);return $4(t)&&ps(n,o)&&(a.objects[t]=n),a}function I0(e,t,n){let r=Oo(e),a=Qr(n);if(!ps(t,a))return r;let o=a.get(t),i=t===Le?!0:o?.defaultOnOverlay!==!1;for(let s of Kt)r.objects[s.id]=!i&&s.group==="overlay"?Le:t;return r}function O0(e,t){let n=wr(),a=Qr(t).get(e);return!a||a.name===Le?n:Do(a)?{...n,screen:a.name}:I0(n,a.name,t)}function D0(e,t){let n=e.objects[Kt[0].id];if(Kt.every(o=>e.objects[o.id]===n))return n;let r=Qr(t),a=e.objects.walls;if(a!==Le){let o=r.get(a);if(o&&o.defaultOnOverlay===!1&&Kt.every(s=>s.group==="overlay"?e.objects[s.id]===Le:e.objects[s.id]===a))return a}return dn}function F0(e){let t=0;for(let n of Kt)e.objects[n.id]!==Le&&t++;return t}function $8(e){return F0(e)+(e.screen!==Le?1:0)}function U0(e){return $8(e)>0}function Va(e,t){if(t&&t!==Le&&(e.screen===t||Kt.some(n=>e.objects[n.id]===t)))return t;for(let n of Kt)if(e.objects[n.id]!==Le)return e.objects[n.id];return e.screen!==Le?e.screen:Le}function r5(e){let t=new URLSearchParams(e);return t.has("pp")||t.has("screen")||t.has("obj")}function a5(e,t){let n=new URLSearchParams(e),r=Qr(t),a=wr(),o=n.get("pp");o&&r.has(o)&&(a=O0(o,t));let i=n.get("screen");i!==null&&R0(i,r)&&(a.screen=i);let s=n.get("obj");if(s)for(let l of s.split(",")){let c=l.indexOf(":");if(c<=0)continue;let f=l.slice(0,c).trim(),d=l.slice(c+1).trim();$4(f)&&ps(d,r)&&(a.objects[f]=d)}return a}function o5(e,t,n){e.delete("pp"),e.delete("screen"),e.delete("obj");let r=D0(t,n),a=t.screen!==Le;if(!a&&r===Le)return e;if(a&&r===Le)return e.set("pp",t.screen),e;if(!a&&r!==dn)return e.set("pp",r),e;a&&e.set("screen",t.screen);let o=[];for(let i of Kt){let s=t.objects[i.id];s!==Le&&o.push(`${i.id}:${s}`)}return o.length&&e.set("obj",o.join(",")),e}function i5(e){return JSON.stringify({v:1,screen:e.screen,objects:e.objects})}function s5(e,t){if(!e||typeof e!="string")return null;try{let n=JSON.parse(e);return!n||typeof n!="object"||Array.isArray(n)?null:k0(n,t)}catch{return null}}function hs(e,t=null){if(t?.kind==="all")return[{effect:dn,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}];let n=new Map,r=0;for(let c of Kt){let f=e.objects[c.id];t?.kind==="surface"&&f===t.replaceEffect&&(f=dn),f===Le?r|=c.bit:n.set(f,(n.get(f)??0)|c.bit)}let a=t?.kind==="screen"?dn:e.screen,o=a!==Le,i=[...n.entries()];if(i.length===0)return[{effect:o?a:Le,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}];let s=o?"scratch":"output",l=[];if(i.length===1&&i[0][1]===Y8){let[c]=i[0];l.push({effect:c,source:"scene",target:s,loadOp:"clear",categoryMask:4294967295,flags:1})}else{let c=!1;r!==0&&(l.push({effect:Le,source:"scene",target:s,loadOp:"clear",categoryMask:4294967295,flags:0}),c=!0);for(let[f,d]of i){let h=(d&X8)!==0?1:0;l.push({effect:f,source:"scene",target:s,loadOp:c?"load":"clear",categoryMask:d,flags:h}),c=!0}}return o&&l.push({effect:a,source:"scratch",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0}),l}var H0=!1,Ss="webgpu-doom:water-pbr:v1",G0="waterPbr",za="__water_pbr__";function Q8(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="1"||t==="true"||t==="on"?!0:t==="0"||t==="false"||t==="off"?!1:null}function B0(e){let t=new URLSearchParams(e);return Q8(t.get(G0))}function c5(e,t){return t?e.set(G0,"1"):e.delete(G0),e}function u5(e){return JSON.stringify({v:1,enabled:!!e})}function J8(e){if(!e||typeof e!="string")return null;try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return null;let n=t.enabled;return typeof n=="boolean"?n:null}catch{return null}}function f5(e,t){let n=B0(e);if(n!==null)return n;let r=J8(t);return r!==null?r:H0}function m5(e,t,n){return t?!0:e&&!t?!1:n}function Z0(e,t,n){let r=n?1:0;if(!n||t?.kind==="all"||e.objects.liquids!==Le)return hs(e,t).map(i=>({...i,waterPbrUniform:r}));if(Object.values(e.objects).every(i=>i===Le)){let i=hs(e,t);return i.length===1&&i[0].effect===Le?[{effect:za,source:"scene",target:"output",loadOp:"clear",categoryMask:4294967295,flags:0,waterPbrUniform:1}]:[{effect:za,source:"scene",target:"scratch",loadOp:"clear",categoryMask:4294967295,flags:0,waterPbrUniform:1},{...i[0],source:"scratch",target:"output",waterPbrUniform:1}]}let o={...e,objects:{...e.objects,liquids:za}};return hs(o,t).map(i=>({...i,waterPbrUniform:1}))}var W0=`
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
`,V0=`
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
`,d5={name:za,wgsl:`${W0}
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
}`,glsl:`${V0}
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
}`};var Ka="retro",z0="retro-upscale",eh="retro-pbr",th="retro-upscaled-pbr",nh="christmas-retro",rh="christmas-upscaled",ah="christmas-retro-pbr",oh="christmas-upscaled-pbr",p5={id:Ka,label:"Retro",description:"Original indexed 1993 DOOM WAD textures and classic palette shading",order:0,textures:{mode:"wad",scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},ih={id:z0,label:"Retro Upscale",description:"4x AI-upscaled WebP textures across all 901 WAD assets with classic shading",order:10,textures:{mode:"upscaled",manifestUrl:Pn,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},sh={id:eh,label:"Retro PBR",description:"Original DOOM textures with 1x normal/ORM/emissive maps and realtime Cook-Torrance PBR",order:20,textures:{mode:"wad",scale:1},materials:{mode:"pbr",manifestUrl:la,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},lh={id:th,label:"Retro Upscaled PBR",description:"4x AI-upscaled textures with high-res normal/ORM/emissive maps and realtime PBR lighting",order:30,textures:{mode:"upscaled",manifestUrl:Pn,scale:4},materials:{mode:"pbr",manifestUrl:Ds,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},ch={id:nh,label:"Christmas Retro",description:"Holiday edition of Retro with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:40,textures:{mode:"wad",overlayManifestUrl:Gs,nearestFilter:!0,scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},uh={id:rh,label:"Christmas Upscaled",description:"Holiday edition of Retro Upscale with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:45,textures:{mode:"upscaled",manifestUrl:Pn,overlayManifestUrl:Hs,nearestFilter:!1,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},fh={id:ah,label:"Christmas Retro PBR",description:"Holiday edition of Retro PBR with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner",order:50,textures:{mode:"wad",overlayManifestUrl:Gs,nearestFilter:!0,scale:1},materials:{mode:"pbr",manifestUrl:la,overlayManifestUrl:gc,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},mh={id:oh,label:"Christmas Upscaled PBR",description:"Holiday edition of Retro Upscaled PBR with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner",order:55,textures:{mode:"upscaled",manifestUrl:Pn,overlayManifestUrl:Hs,nearestFilter:!1,scale:4},materials:{mode:"pbr",manifestUrl:Ds,overlayManifestUrl:bc,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},dh=[p5,ih,sh,lh,ch,uh,fh,mh];function Fo(e){return e?.holiday?.theme==="christmas"}var ph=/^[a-z0-9][a-z0-9_-]*$/,K0=class{entries=new Map;listeners=new Set;nextSeq=0;constructor(t=[]){for(let n of t)this.register(n)}register(t){if(!t||typeof t.id!="string"||!ph.test(t.id))throw new Error(`Invalid render pack id: ${JSON.stringify(t?.id)}`);if(typeof t.label!="string"||!t.label.trim())throw new Error(`Render pack "${t.id}" must provide a non-empty label`);let n=this.entries.get(t.id);this.entries.set(t.id,{pack:t,seq:n?n.seq:this.nextSeq++}),this.emit()}unregister(t){let n=this.entries.delete(t);return n&&this.emit(),n}get(t){return this.entries.get(t)?.pack}has(t){return this.entries.has(t)}find(t){let n=t.trim().toLowerCase();if(!n)return;let r=this.entries.get(n);if(r)return r.pack;for(let{pack:a}of this.entries.values())if(a.label.trim().toLowerCase()===n)return a}list(t){let n=t?.includeHidden??!1;return[...this.entries.values()].filter(({pack:r})=>n||!r.hidden).sort((r,a)=>(r.pack.order??100)-(a.pack.order??100)||r.seq-a.seq).map(({pack:r})=>r)}resolveInitialPackId(t,n=Ka){let r=new URLSearchParams(t),a=r.get("pack");if(a!==null){let i=this.find(a);if(i)return i.id}let o=r.get("hd")??r.get("upscaled");if(o!==null&&this.has(z0)){let i=o.trim().toLowerCase();if(i===""||i==="1"||i==="true"||i==="on")return z0}return this.has(n)?n:this.list({includeHidden:!0})[0]?.id??n}onChange(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(){let t=this.list({includeHidden:!0});for(let n of this.listeners)n(t)}};function hh(){return new K0(dh)}var gs=hh();function h5(e,t=gs){let n=t.get(Ka)??t.list({includeHidden:!0})[0]??p5,r=null,a="ready",o=null,i=0,s=new Set,l=()=>({activeId:n.id,activePack:n,pendingId:r,status:a,error:o}),c=()=>{let p=l();for(let u of s)u(p)},f=p=>p.materials?.liquidPbr??p.materials?.mode==="pbr",d=p=>{let u=p.textures?.mode==="upscaled",g=p.textures?.overlayManifestUrl,x=u||!!g;return e.upscaled?e.upscaled.setConfig?e.upscaled.setConfig({enabled:x,manifestUrl:u?p.textures?.manifestUrl??Pn:void 0,overlayManifestUrl:g,nearestFilter:p.textures?.nearestFilter??p.textures?.scale===1}):e.upscaled.setEnabled(u):Promise.resolve(!u)},h=p=>{let u=p.materials?.mode==="pbr";return e.pbr?e.pbr.setConfig({enabled:u,manifestUrl:p.materials?.manifestUrl,overlayManifestUrl:p.materials?.overlayManifestUrl}):Promise.resolve(!u)};async function m(p,u){e.upscaled&&await d(p),e.pbr&&await h(p),e.postProcess?.setWaterPbrEnabled(u)}async function S(p,u){let g=t.find(p);if(!g)return!1;let x=++i,v=n,T=e.postProcess?.isWaterPbrEnabled()??!1,R=g.textures?.mode==="upscaled",P=!!(g.textures?.overlayManifestUrl&&e.upscaled?.setConfig),w=g.materials?.mode==="pbr";if(R&&!e.upscaled)return r=null,a="error",o=`Render pack "${g.label}" is unavailable on this backend`,c(),!1;if(w&&!e.pbr)return r=null,a="error",o="Realtime PBR is unavailable on this backend",c(),!1;if(g.id===v.id&&a==="ready"&&!r)return e.postProcess&&u?.waterPbrOverride!==void 0&&e.postProcess.setWaterPbrEnabled(u.waterPbrOverride),!0;if(r=g.id,a="loading",o=null,c(),v.id!==g.id&&v.deactivate){try{await v.deactivate({renderer:e,pack:v,previousPack:v})}catch(j){console.warn(`[render-pack] deactivate("${v.id}") failed:`,j)}if(x!==i)return!1}let y=d(g),M=h(g),[B,Z]=await Promise.all([y,M]);if(x!==i)return!1;if((R||P)&&!B||w&&!Z)return await m(v,T),x!==i||(r=null,a="error",o=(R||P)&&!B?`Failed to load texture assets for "${g.label}"`:`Failed to load PBR maps for "${g.label}"`,c()),!1;if(g.activate){let j=!1;try{j=!!await g.activate({renderer:e,pack:g,previousPack:v})}catch(ee){console.warn(`[render-pack] activate("${g.id}") failed:`,ee),j=!1}if(x!==i){if(j&&g.deactivate)try{await g.deactivate({renderer:e,pack:g,previousPack:v})}catch{}return!1}if(!j)return await m(v,T),x!==i||(r=null,a="error",o=`Failed to activate render pack "${g.label}"`,c()),!1}if(e.postProcess){let j=u?.waterPbrOverride!==void 0?u.waterPbrOverride:m5(f(v),f(g),e.postProcess.isWaterPbrEnabled());e.postProcess.setWaterPbrEnabled(j)}return n=g,r=null,a="ready",o=null,c(),!0}async function b(){let p=t.list();if(p.length===0)return!1;let u=p.findIndex(x=>x.id===n.id),g=p[(u+1)%p.length];return S(g.id)}return{registry:t,get activeId(){return n.id},get activePack(){return n},get pendingId(){return r},get status(){return a},get error(){return o},list:p=>t.list(p),select:S,cycle:b,onChange(p){return s.add(p),()=>{s.delete(p)}}}}var Sh="The server is rate limiting this visitor (HTTP 429); please try again in a minute.";function S5(e,t,n,r){let a=r?.document??document,o=r?.assetGate??jn,i=a.querySelector("#render-pack"),s=a.querySelector("#render-pack-status"),l=i?.closest(".c-pack")??null,c=null;if(!i){i=a.createElement("select"),i.id="render-pack",i.setAttribute("aria-label","Render Pack"),s=a.createElement("span"),s.id="render-pack-status",s.setAttribute("aria-live","polite");let S=a.querySelector("#toolbar");if(S){let b=a.createElement("span");b.className="c-pack",b.appendChild(a.createTextNode("render pack: ")),b.appendChild(i),b.appendChild(s),S.insertBefore(b,S.querySelector("#controls-btn")),l=b}else{let b=a.createElement("div");b.id="render-pack-ui",b.style.cssText="position:fixed;top:8px;right:8px;z-index:20;display:inline-flex;align-items:center;gap:6px;font:12px/1.3 monospace;color:#d8dce0;background:rgba(14,14,18,0.88);border:1px solid #444;border-radius:5px;padding:4px 8px;user-select:none;letter-spacing:0.01em;transition:background 120ms,border-color 120ms;";let p=a.querySelector("#controls-btn.ctrl-floating");p&&(b.style.top=`${Math.round(p.getBoundingClientRect().bottom)+6}px`);let u=a.createElement("label");u.htmlFor="render-pack",u.textContent="Render Pack:",u.style.cssText="color:#aeb5bd;white-space:nowrap;",i.style.cssText="font:inherit;color:#fff;background:#24262b;border:1px solid #555;border-radius:3px;padding:2px 6px;cursor:pointer;outline:none;",s.style.cssText="font-size:11px;color:#9ecbff;white-space:nowrap;display:none;",b.appendChild(u),b.appendChild(i),b.appendChild(s),a.body.appendChild(b),l=b,c=b}}let f=S=>{let b=S.filter(u=>!u.hidden);i.replaceChildren();for(let u of b){let g=a.createElement("option");g.value=u.id,g.textContent=u.label,g.title=u.description,i.appendChild(g)}let p=t.pendingId??t.activeId;b.some(u=>u.id===p)&&(i.value=p)},d=S=>{let b=S.pendingId??S.activeId;Array.from(i.options).some(g=>g.value===b)&&(i.value=b),i.dataset.state=S.status,i.dataset.pack=S.activeId;let u=S.status==="error"&&o.rateLimited;i.title=u&&S.error?`${S.error} \u2014 ${Sh}`:S.error??S.activePack.description,s&&(S.status==="loading"?(s.textContent="Loading...",s.style.color="#9ecbff",s.style.display=""):S.status==="error"?(s.textContent=u?"Rate limited":"Unavailable",s.style.color="#ff8b8b",s.style.display=""):(s.textContent="",s.style.display="none")),c&&(S.status==="loading"?(c.style.background="rgba(25,35,62,0.92)",c.style.borderColor="#58a6ff"):S.status==="error"?(c.style.background="rgba(85,24,24,0.92)",c.style.borderColor="#f85149"):S.activeId!==Ka?(c.style.background="rgba(18,62,36,0.92)",c.style.borderColor="#3fb950"):(c.style.background="rgba(14,14,18,0.88)",c.style.borderColor="#444"))};f(t.registry.list({includeHidden:!0})),t.registry.onChange(f),t.onChange(d),d({activeId:t.activeId,activePack:t.activePack,pendingId:t.pendingId,status:t.status,error:t.error});let h=l??i;h.addEventListener("mousedown",S=>S.stopPropagation()),h.addEventListener("pointerdown",S=>S.stopPropagation()),h.addEventListener("click",S=>S.stopPropagation()),i.addEventListener("keydown",S=>{S.stopPropagation(),S.key==="Escape"&&(i.blur(),e.focus())}),i.addEventListener("change",()=>{let S=i.value;i.blur(),e.focus(),o.reset(),t.select(S).then(b=>{if(b){n?.(`RENDER PACK: ${t.activePack.label.toUpperCase()}`);let p=new URLSearchParams(location.search);p.delete("hd"),p.delete("upscaled"),t.activeId===Ka?p.delete("pack"):p.set("pack",t.activeId);let u=p.toString();history.replaceState(null,"",u?`?${u}`:location.pathname)}else n?.(o.rateLimited?"RENDER PACK RATE LIMITED - RETRY SHORTLY":"RENDER PACK UNAVAILABLE")})});let m=t.registry.resolveInitialPackId(location.search);if(m!==t.activeId){let S=B0(location.search);t.select(m,S===!1?{waterPbrOverride:!1}:void 0)}return i}var bs=new Stats;bs.showPanel(1);document.body.appendChild(bs.dom);var bh="E1M1",g5=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],j0=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};async function b5(e,t,n){let r=Y4(),a=h5(n,gs),i=m4(location.search).greeting,s=!1,l="";function c(){let _=a.activePack,se=Fo(_),pe=!!(_.holiday?.retroStyle??_.textures?.scale===1);n.setChristmasMode?.(se,pe);let ot=d4(se&&(_.holiday?.menuGreeting??!0),i);s=ot.visible;let le=ot.visible?`${ot.text}|${pe?"retro":"upscaled"}`:"";if(le!==l)if(l=le,ot.visible&&typeof document<"u"){let he=h4(ot.text,pe?"retro":"upscaled");n.setHolidayBanner?.(he,pe)}else n.setHolidayBanner?.(null,!1)}let f=new Float32Array(Gt*4),d=new Float32Array(Gt*4),h=ic(t),m=to(t),S=s1(),b=f1(),p=Q1(),u=t.checkNumForName("HELP2")>=0,g=t.checkNumForName("MAP01")>=0,x=t.checkNumForName("E2M1")<0&&!g,v=k1(t),T=_=>t.checkNumForName(_)>=0,R=1024,P=new Float32Array(R*6),w=!!n.postProcess;function y(_,se){let pe=Ks(t,_.map,h,w);return Ki(new Set(h.keys()),_.map.sideDefs),se&&Jf(se),n.setLevel(pe,_.sim.sectors.length),{level:_,geo:pe}}function M(_,se,pe,ot={}){let le=n4(t,_,se,pe,ot);return y(le)}let B=2,Z=0,j=!1,ee=!0,$=!1,Q=new Ni,U=M(bh,B);p.reset(U.level.player);function be(_){Z++,U=_,tn=null,me=!1,Ze=!1,p.reset(_.level.player),n.automap.resetLevel(),ro(_.level.map.name),_.level.player.mo&&Rr(_.level.player.mo),_.level.player.autoAim=ee,_.level.player.pitch=0,Q.clearAccumulators(),fa(R1(_.level.map.name),!0)}let N="title",J=new as(performance.now()),Pe="",De=new URLSearchParams(location.search),Ee=De.has("magenta"),G=De.has("playerpos"),F=!1,ue=-1,z="TITLEPIC",ie=0,re=null,de=0;function k(_,se){n.automap.stop(),z=_,ie=se,N="title",ro(),_==="TITLEPIC"&&fa(L1(T),!1)}function H(_){re=X4(t,`DEMO${_}`),de=0,be(M(`E${re.episode}M${re.map}`,re.skill,void 0,{fastMonsters:re.fastParm,respawnMonsters:re.respawnParm,noMonsters:re.noMonsters})),U.level.player.autoAim=!0,U.level.player.pitch=0,N="attract"}function Y(){ue=(ue+1)%6;let _=v1(ue,u);_.kind==="page"?k(_.name,_.tics):H(_.num)}let ve="",xe=!1,me=!1,Ze=!1,He=_=>(parseInt(_.slice(3),10)||1)-1;function Ie(_){n.automap.stop();let se=U.level.player,pe=U.level.map.name;/^E\dM9$/i.test(pe)&&(j=!0),ve=a1(pe,_),S.start({last:He(pe),next:He(ve),kills:pi(se.killCount,U.level.totalKills),items:pi(se.itemCount,U.level.totalItems),secret:pi(se.secretCount,U.level.totalSecret),time:Math.floor(zt()/35),par:r1(pe),episodeEnd:/M8$/i.test(pe)&&!_,didsecret:j}),J.setUserPaused(!1,performance.now()),N="intermission",nn(),ro(),fa(C1(T),!0)}function L(){J.setUserPaused(!1,performance.now()),yt(),be(M(U.level.map.name,B)),N="play",J.clock.freeze(performance.now())}let E=!1,X="",ne=["webgpu-doom console. try: god, noclip, warp E1M3, give, kill"];function Ye(_){let se=_.trim().toLowerCase();if(!se)return;ne.push(`> ${se}`);let[pe,ot]=se.split(/\s+/),le=U.level.player;switch(pe){case"god":le.cheatGod=!le.cheatGod,le.cheatGod&&(le.health=Math.max(le.health,100),le.mo&&(le.mo.health=le.health)),ne.push(`god mode ${le.cheatGod?"ON":"off"}`);break;case"noclip":le.cheatNoClip=!le.cheatNoClip,le.mo&&(le.mo.flags=le.cheatNoClip?le.mo.flags|O.MF_NOCLIP:le.mo.flags&~O.MF_NOCLIP),ne.push(`noclip ${le.cheatNoClip?"ON":"off"}`);break;case"warp":case"map":{let he=(ot??"").toUpperCase();/^E\dM\d$/.test(he)&&t.checkNumForName(he)>=0?(J.setUserPaused(!1,performance.now()),be(M(he,B,le)),N="play",J.clock.freeze(performance.now()),ne.push(`warped to ${he}`)):ne.push(`no such map: ${ot}`);break}case"give":for(let he=0;he<ce.wp_nochange;he++)Co(t,he)&&(le.weaponOwned[he]=!0);le.ammo=le.maxAmmo.map(he=>he);for(let he=0;he<6;he++)le.cards[he]=!0;le.armorPoints=200,le.armorType=2,ne.push("gave all weapons, ammo, keys, armour");break;case"kill":{let he=0;for(let Ve of U.level.sim.sectors)for(let je=Ve.thingList;je;je=je.snext)je.flags&O.MF_COUNTKILL&&je.health>0&&(je.health=0,h0(null,je),he++);ne.push(`killed ${he} monsters`);break}case"skill":{let he=parseInt(ot??"2",10);B=Number.isNaN(he)?2:Math.max(0,Math.min(4,he)),ne.push(`skill = ${B} (applies on next level load)`);break}case"freecam":{let he=le.mo;he&&(r.toggle([he.x/65536,le.viewZ/65536,Et(he.y/65536)],he.angle/4294967296*Math.PI*2),r.active&&document.pointerLockElement!==e&&e.requestPointerLock()),ne.push(`free camera ${r.active?"ON \u2014 WASD move, mouse look, Q/E down/up, Shift fast":"off"}`),E=!1;break}case"pack":case"renderpack":{let he=se.slice(pe.length).trim();if(!he){let je=a.list().map(Mt=>Mt.id).join(", ");ne.push(`render pack: ${a.activeId} [${je}]`);break}if(he==="next"||he==="cycle"){a.cycle().then(je=>{for(ne.push(je?`render pack: ${a.activePack.label}`:a.error??"render pack failed");ne.length>6;)ne.shift()}),ne.push("switching render pack...");break}let Ve=a.registry.find(he);if(!Ve){let je=a.list().map(Mt=>Mt.id).join(", ");ne.push(`unknown pack: ${he} [${je}]`);break}a.select(Ve.id).then(je=>{for(ne.push(je?`render pack: ${a.activePack.label}`:a.error??"render pack failed");ne.length>6;)ne.shift()}),ne.push(`loading render pack ${Ve.label}...`);break}case"greeting":{let he=_.trim().slice(pe.length).trim();i=he?qr(he):null,c(),ne.push(i?`holiday greeting: ${i}`:"holiday greeting reset to default");break}default:ne.push(`unknown: ${pe}`)}for(;ne.length>6;)ne.shift()}let We="",Oe="",Ke=0,ye=4e3;function Ce(_,se=!1){!se&&!nt||(We=_,Oe=_,Ke=ye)}let Xe=null,Ne=o4(),Fe=0,nt=!0,St=7,Be=!0,gt=new ss,Rt=null;function Zo(_,se){if(N!=="play"||U.level.player.state!==Ua||U.level.player.health<=0)return!1;let pe=i4(U.level,B,se);return c4(Ne,_,pe)?(U.level.player.message="GAME SAVED.",!0):!1}function Wo(_){let se=u4(Ne,_,t);if(!se)return!1;try{let pe=s4(t,se);return B=pe.skill,re=null,F=!1,Ze=!1,me=!1,J.setUserPaused(!1,performance.now()),yt(),n.automap.active&&n.automap.toggle(),be(y(pe.level,pe.buttons)),N="play",J.clock.freeze(performance.now()),We="",Ke=0,Fe++,!0}catch{return!1}}let Me=new ns({newGame:(_,se=1)=>{B=_,j=!1,re=null,J.setUserPaused(!1,performance.now()),yt(),be(M(`E${se}M1`,B)),N="play",J.clock.freeze(performance.now()),Me.close()},onActiveChange:_=>{let{shouldExitPointerLock:se,shouldClearInput:pe}=J.onMenuActiveChange(_,performance.now());pe&&yt(),se&&nn(),_||gt.clearMouse()},endGame:()=>{j=!1,J.setUserPaused(!1,performance.now()),yt(),re=null,nn(),ue=-1,Y()},quitGame:()=>{j=!1,J.setUserPaused(!1,performance.now()),yt(),re=null,nn(),e1(),ue=-1,Y(),t.checkNumForName("ENDOOM")>=0&&(Xe?.(),Xe=P1(t.lump("ENDOOM"),()=>{Xe=null,ue=-1,Y()}))},isInGame:()=>N==="play"||N==="intermission"||N==="finale",hasEpisode:_=>t.checkNumForName(`E${_}M1`)>=0,hasLump:_=>t.checkNumForName(_)>=0,setSfxVolume:_=>v.setSfxVolume(_),setMusicVolume:_=>v.setMusicVolume(_),setScreenSize:_=>{St=_,Be=_<8},setStatusBar:_=>{Be=_},setMessages:_=>{nt=_},setGamma:_=>n.setGamma(_),setMouseSens:_=>{Q.setSensitivity(_),Rt?.sync()},showMessage:(_,se)=>Ce(_,se),onOptionsChange:_=>h1(_),canSave:()=>N==="play"&&U.level.player.state===Ua&&U.level.player.health>0,getSaveSlots:()=>l4(Ne).map(_=>_?.description??null),saveGame:(_,se)=>Zo(_,se),loadGame:_=>Wo(_),onOpen:()=>{yt(),nn()},useHolidayBanner:()=>s},p1());Rt=v4(e,{getState:()=>({alwaysRun:gt.alwaysRun,mouseSens:Q.sensitivity,mouseMove:Q.mouseMove,verticalLook:Q.verticalLook,invertMouseY:Q.invertY,autoAim:ee,crosshair:$}),setAlwaysRun:_=>{gt.setAlwaysRun(_),Rt?.sync()},setMouseSens:_=>{Q.setSensitivity(_),Me.syncMouseSens(Q.sensitivity),Rt?.sync()},setMouseMove:_=>{Q.setMouseMove(_),Q.verticalLook||(U.level.player.pitch=0),Rt?.sync()},setVerticalLook:_=>{Q.setVerticalLook(_),Q.verticalLook||(U.level.player.pitch=0),Rt?.sync()},setInvertMouseY:_=>{Q.setInvertY(_),Rt?.sync()},setAutoAim:_=>{ee=_,N!=="attract"&&(U.level.player.autoAim=_),Rt?.sync()},setCrosshair:_=>{$=_,Rt?.sync()},resetDefaults:()=>{gt.setAlwaysRun(!1),Q.setSensitivity(er),Q.setInvertY(!1),Q.setMouseMove(!0),ee=!0,$=!1,U.level.player.pitch=0,N!=="attract"&&(U.level.player.autoAim=!0),Me.syncMouseSens(Q.sensitivity),Rt?.sync()}});let tn=null;function yt(){gt.clearHeld(),Q.clearAccumulators(),tn=null,r.clearKeys(),n.automap.clearHeldKeys()}function nn(){document.pointerLockElement===e&&(J.markProgrammaticUnlock(),document.exitPointerLock())}let ur={warp:(_,se)=>{let pe=`E${_}M${se}`;return t.checkNumForName(pe)<0?!1:(n.automap.active&&n.automap.toggle(),J.setUserPaused(!1,performance.now()),be(M(pe,B)),N="play",J.clock.freeze(performance.now()),Pe!==""&&!F&&n.requestWipe(),Pe=`${N}:${U.level.map.name}:${z}`,U.level.player.message="Changing Level...",!0)},music:_=>t.checkNumForName(_)<0?!1:(fa(_,!0),!0),revealMap:()=>n.automap.cheatCycle(),skill:()=>B,weaponAvailable:_=>Co(t,_)};addEventListener("keydown",_=>{if(Io(_.target))return;if(_.metaKey||L0(_.code)){yt();return}if(_.ctrlKey&&_.code!=="ControlLeft"&&_.code!=="ControlRight"||_1(_))return;if(v.unlock(),_.repeat&&(_.code==="Escape"||_.code==="Pause"||_.code==="Backquote")){_.preventDefault();return}if(_.code==="Backquote"&&!Me.isTyping()&&!Me.hasMessage()){E=!E,X="",E&&(yt(),nn()),_.preventDefault();return}if(E){if(_.code==="Enter"&&_.repeat){_.preventDefault();return}_.code==="Enter"?(Ye(X),X=""):_.code==="Backspace"?X=X.slice(0,-1):_.code==="Escape"?E=!1:_.key.length===1&&(X+=_.key),_.preventDefault();return}if(_.code==="Escape"&&Me.active&&J.shouldSuppressDuplicateEscape(performance.now())){_.preventDefault();return}if(Me.messageText!==null&&_.repeat){_.preventDefault();return}if(Me.key(_.code,_.key,n.patchOf)){Me.active&&(tn=null),_.preventDefault();return}if(Me.active)return;if(N==="attract"||N==="title"){if(Si(_.code))return;_.repeat||Me.open(),_.preventDefault();return}if(_.code==="Pause"&&J.toggleUserPause(N,Me.active,performance.now())){yt(),_.preventDefault();return}if((N==="intermission"||N==="finale")&&(L4.has(_.code)||N==="finale"&&_.code==="KeyE")){_.repeat||(me=!0),_.preventDefault();return}if(r.key(_.code,!0)){_.preventDefault();return}if(J.isPaused(N,Me.active))return;if(N==="play"&&U.level.player.state===Vt&&C4.has(_.code)){_.repeat||(Ze=!0),_.preventDefault();return}if(N==="play"&&_.code==="Tab"){_.repeat||n.automap.toggle(),_.preventDefault();return}if(N==="play"&&!_.repeat&&!r.active&&!_.altKey&&!_.ctrlKey&&!_.metaKey){let pe=R4(_.key,_.code);pe&&I4(pe,U.level.player,ur)}if(n.automap.key(_.code,!0,_.repeat)){let pe=n.automap.consumeMessage();pe&&(U.level.player.message=pe),_.preventDefault();return}if(N==="play"&&(_.code==="Minus"||_.code==="NumpadSubtract")){Me.adjustScreenSize(-1),_.preventDefault();return}if(N==="play"&&(_.code==="Equal"||_.code==="NumpadAdd")){Me.adjustScreenSize(1),_.preventDefault();return}if(N==="play"&&(_.code==="Enter"||_.code==="NumpadEnter")&&!_.repeat){Oe&&(We=Oe,Ke=ye),_.preventDefault();return}let se=M4(_,{mode:N,menuActive:Me.active,consoleOpen:E,freeCamActive:r.active,playerDead:U.level.player.state===Vt});se!==null&&(tn=se,_.preventDefault()),gt.keyDown(_.code),(N4.has(_.code)||E0(_,"keydown"))&&_.preventDefault()}),addEventListener("keyup",_=>{if(L0(_.code)){yt();return}n.automap.key(_.code,!1),r.key(_.code,!1),gt.keyUp(_.code),!Io(_.target)&&E0(_,"keyup")&&_.preventDefault()}),document.addEventListener("visibilitychange",()=>{document.hidden&&yt()});let Ya=_=>{let se=e.getBoundingClientRect(),pe=se.width>0?(_.clientX-se.left)/se.width*320:0,ot=se.height>0?(_.clientY-se.top)/se.height*200:0;return[pe,ot]};e.addEventListener("mousemove",_=>{if(!Me.active)return;let[se,pe]=Ya(_);Me.pointerMove(se,pe,n.patchOf)}),e.addEventListener("mousedown",async _=>{if(Io(document.activeElement)&&document.activeElement.blur(),v.unlock(),Me.active){let[se,pe]=Ya(_);Me.pointerDown(se,pe,_.button,n.patchOf);return}if(!E){if(N==="intermission"||N==="finale"){me=!0;return}if(N==="title"||N==="attract"){Me.open();return}if(_.button===2&&N==="play"&&U.level.player.state===Vt){Ze=!0,document.pointerLockElement===e&&gt.setMouseButton(2,!0);return}if(!(J.isPaused(N,Me.active)&&!r.active)){if(document.pointerLockElement!==e){try{await e.requestPointerLock({unadjustedMovement:!0})}catch{e.requestPointerLock()}return}J.isPaused(N,Me.active)||gt.setMouseButton(_.button,!0)}}}),addEventListener("mouseup",_=>{gt.setMouseButton(_.button,!1)}),e.addEventListener("contextmenu",_=>_.preventDefault()),document.addEventListener("pointerlockchange",()=>{let _=document.pointerLockElement===e,se=J.handlePointerLockChange(_,{mode:N,menuActive:Me.active,consoleOpen:E},performance.now());(se.shouldClearInput||!_)&&yt(),se.shouldExitPointerLock&&document.exitPointerLock(),se.shouldOpenMenu&&Me.open()}),addEventListener("blur",()=>yt()),addEventListener("mousemove",_=>{if(!Me.active&&document.pointerLockElement===e&&!(Me.active||E)){if(r.active){if(Math.abs(_.movementX)>ls||Math.abs(_.movementY)>ls)return;r.mouse(_.movementX,_.movementY);return}N!=="play"||J.isPaused(N,Me.active)||F||U.level.player.state!==Vt&&Q.onMouseMove(_.movementX,_.movementY)}});function Vo(){let _=U.level.player,se=_.cmd;if(r.active&&(tn=null),gt.buildTicCmd(se,r.active,0),r.active){Q.clearAccumulators();return}tn!==null&&(se.buttons|=E4(tn),tn=null);let pe=Q.drainTic(Kn);gt.isStrafeHeld()?se.sideMove=Math.max(-Kn,Math.min(Kn,se.sideMove-Math.round(pe.angleTurn/4))):se.angleTurn=Math.max(-32768,Math.min(32767,se.angleTurn+pe.angleTurn)),se.forwardMove=Math.max(-Kn,Math.min(Kn,se.forwardMove+pe.forwardMove)),Q.verticalLook?_.pitch=Ur(_.pitch+pe.pitchDelta):_.pitch=0}function zo(){return Gc(U.level.sim.sectors,U.level.map.sectors)}function Ko(){U.geo=Ks(t,U.level.map,h,w),n.updateGeometry(U.geo)}let Xa=new Set;function _s(_,se){return Zc(U.level.sim.sectors,m,t,pe=>n.spriteLayerOf(pe),_,se,P,R,(pe,ot)=>{Xa.has(pe)||(Xa.add(pe),console.warn(`sprite lump ${ot} has no atlas layer \u2014 frame will not draw`))})}addEventListener("resize",()=>n.resize());let qa=0,ea=0,fr=new Float32Array(0),In=new Uint32Array(0),jo=_=>{bs.begin();try{ta(_)}finally{bs.end(),requestAnimationFrame(jo)}},Yo=!1,ta=_=>{let se=J.isPaused(N,Me.active);se!==Yo&&(Yo=se,se?Qc():Jc());let pe=J.isSimFrozen({mode:N,menuActive:Me.active,melting:n.isMelting(),devFrozen:F}),ot=J.clock.beginFrame(_,pe),le=U.level.player;if(le.message&&(Ce(le.message,!1),le.message=""),!J.isPaused(N,Me.active)&&!n.isMelting()&&Ke>0&&(Ke-=ot),!n.isMelting())for(qa+=ot;qa>=Tr;)qa-=Tr,Me.tick();if(pe)if(N==="finale"&&!Me.active&&!J.isToolbarPaused()&&!n.isMelting()){for(me&&(me=!1,b.advance()),ea+=ot;ea>=Tr;)ea-=Tr,b.tick();if(b.consumeWipe()&&n.requestWipe(),b.done){ea=0,ue=-1,Y();return}}else ea=0;else if(N==="intermission"){for(me&&(me=!1,S.advance());J.clock.hasTic();)J.clock.consumeTic(),S.tick();if(S.done){if(xe){let q=/^E(\d)M/i.exec(U.level.map.name),fe=q?parseInt(q[1],10):1;xe=!1,b.start({episode:fe,shareware:x}),N="finale",ro(),fa(N1(T),!0)}else be(M(ve,B,le)),N="play";return}}else for(;J.clock.hasTic();){if(N==="title"){if(J.clock.consumeTic(),--ie<=0){Y();return}continue}if(N==="attract"){if(!re||de>=re.cmds.length){Y();return}let fe=re.cmds[de++];le.cmd.forwardMove=fe.forwardMove,le.cmd.sideMove=fe.sideMove,le.cmd.angleTurn=fe.angleTurn,le.cmd.buttons=fe.buttons,le.mo&&Rr(le.mo),m0([le]),le.mo&&Rr(le.mo),p.tick(le),J.clock.consumeTic();continue}if(F){J.clock.drain();break}if(le.mo&&Rr(le.mo),Vo(),m0([le]),le.mo&&Rr(le.mo),p.tick(le),n.automap.active?n.automap.tick():le.mo&&K4(le.mo),J.clock.consumeTic(),le.state===Vt&&Ze){Ze=!1,L();return}let q=U.level.exitRequested();if(q){Ie(q==="secret"),xe=/M8$/.test(U.level.map.name)&&q==="normal",J.clock.drain();break}}let he=$f(),Ve=r3();(N==="play"||N==="attract")&&(zo()||he||Ve)&&Ko();let je=le.mo;Rr(je);let Mt=je.x/65536,rn=le.viewZ/65536,Ut=je.angle/4294967296*Math.PI*2,te=N==="attract"?0:Ur(le.pitch),pn=Math.cos(te),ke=Math.sin(te),jt=[Mt,rn,Et(je.y/65536)],_n=[Math.cos(Ut)*pn,ke,Et(Math.sin(Ut))*pn],mr=[jt[0]+_n[0],jt[1]+_n[1],jt[2]+_n[2]];if(r.active){!Me.active&&!E&&r.update(ot/1e3);let q=r.view();jt=q.eye,mr=q.target,_n=j0([mr[0]-jt[0],mr[1]-jt[1],mr[2]-jt[2]])}let _t=Kc(n.width,n.height,Be),Xo=n.clipZeroToOne?Xs(_t.tanHalfX,_t.tanHalfY,8,2e4):qs(_t.tanHalfX,_t.tanHalfY,8,2e4),qo=Qs(Xo,$s(jt,mr,[0,1,0])),na=le.powers[0],ra=le.powers[5],Mr=-1;na?Mr=na>128||na&8?32:-1:ra&&(Mr=ra>128||ra&8?1:-1);let yn=N==="play"||N==="attract"?zc(le):0,A=U.level.sim;fr.length!==A.sectors.length&&(fr=new Float32Array(A.sectors.length));for(let q=0;q<A.sectors.length;q++)fr[q]=A.sectors[q].lightLevel;if(In.length!==U.geo.textures.length){In=new Uint32Array(U.geo.textures.length);for(let q=0;q<In.length;q++)In[q]=q}U.geo.anims.length&&mc(U.geo.anims,zt(),In);let K=j0(g5(_n,[0,1,0])),W=g5(K,_n);if(n.postProcess?.setCamera(jt,K,W,_n,_t.tanHalfX,_t.tanHalfY,_t.viewOffsetY,_t.viewScaleY),n.pbr?.enabled&&n.setPbrLighting&&(N==="play"||N==="attract")){let q=Fo(a.activePack)?{strandLights:a.activePack.holiday?.wallLights??!0?U.geo.christmas.wallLights.strandLights:void 0,holidayMonsters:!0}:void 0,fe=kc(A,le,U.geo.staticLights,jt,j0(_n),_*.001,f,d,q);n.setPbrLighting(jt,f,d,fe,_*.001,Ut,(je.sector?.lightLevel??200)/255,le.extraLight)}let{opaqueCount:ge,fuzzCount:Se}=_s(je.x,je.y);n.automap.active&&n.automap.prepare(A.lines,je,(function*(){for(let q of A.sectors){let fe=q.thingList;for(;fe;)js(fe)&&(yield fe),fe=fe.snext}})(),_t.vpAspect,le.powers[4]>0,Be,A.source.blockMap.originX,A.source.blockMap.originY);let we=`${N}:${Z}:${U.level.map.name}:${z}:${b.stage}:${Fe}`;if(we!==Pe&&(Pe!==""&&!F&&n.requestWipe(),Pe=we,Ke=0,N==="play"&&(Oe="")),n.beginFrame(Ee),n.setViewport(_t.vpX,_t.vpY,_t.vpW,_t.vpH,_t.hudScaleX,_t.hudScaleY,zt()),n.hudBeginFrame(),N==="play"||N==="attract"){let q=b1(St);if(n.automap.active)n.drawAutomap();else{q.bordered&&(n.drawHud(x1(q,n.patchOf,g),yn),n.setViewRect(q.x,q.y,q.w,q.h));let fe=q.bordered?n.width*_t.hudScaleX*(q.w/320)/Math.max(1,n.height*_t.hudScaleY*(q.h/200)):_t.vpAspect,Ae=_t.tanHalfX,ze=q.bordered?Ae/(fe*1.2):_t.tanHalfY,bt=q.bordered?Qs(n.clipZeroToOne?Xs(Ae,ze,8,2e4):qs(Ae,ze,8,2e4),$s(jt,mr,[0,1,0])):qo;n.drawWorld(bt,yn,Mr,le.extraLight,fr,In),Ee||n.drawSky(bt,K,W,_n,Ae,ze,U.geo.skyLayer,yn),ge+Se>0&&n.drawSprites(P,ge,Se,K,zt()),Fo(a.activePack)&&n.drawChristmasEffects&&n.drawChristmasEffects(bt,K,W,_*.001,{wallLights:a.activePack.holiday?.wallLights??!0,outdoorSnow:a.activePack.holiday?.outdoorSnow??!0,retroStyle:a.activePack.holiday?.retroStyle??!1});let xt=[];for(let hn of[sn,Wn]){let $o=le.psprites[hn],Qo=K1($o.state);if(Qo){let Er=Yc(le,$o,Be,Mr);xt.push({name:Qo,x:Er.x,y:Er.y,sid:7,cmapRow:Er.cmapRow,fuzz:Er.fuzz,clipBottom:Er.clipBottom})}}n.drawHud(xt,yn),T4({enabled:$,mode:N,menuActive:Me.active,automapActive:n.automap.active,consoleOpen:E,freeCamActive:r.active,playerDead:le.state===Vt})&&n.drawHud([A4(no,q.x+q.w/2,q.y+q.h/2)],0),q.bordered&&n.resetViewRect()}if(Be&&n.drawHud(p.build(le,_t.hudScaleX),yn),n.automap.active){let fe=n.automap.hudQuads(n.patchOf,U.level.map.name,Be);fe.length&&n.drawHud(fe,0)}if(G&&le.mo){let fe=le.mo,Ae=Math.round((fe.angle>>>0)/4294967296*360)%360;n.drawHud(an(n.patchOf,`X ${fe.x>>16} Y ${fe.y>>16} A ${Ae}`,4,4),yn)}if(J.showPauseBanner(N,Me.active)){let fe=n.patchOf.get("M_PAUSE")?.width??68,Ae=q.bordered?q.x+(q.w-fe>>1):320-fe>>1,ze=n.automap.active?4:q.bordered?q.y+4:4;n.drawHud([{name:"M_PAUSE",x:Ae,y:ze}],0)}}if(N==="intermission"&&n.drawHud(S.draw(n.patchOf),0),N==="title"&&n.drawHud([{name:z,x:0,y:0}],0),N==="finale"&&n.drawHud(b.draw(n.patchOf),0),Ke>0&&n.drawHud(an(n.patchOf,We,0,0),yn),n.drawHud(Me.build(n.patchOf),yn),E){let q=[];ne.forEach((fe,Ae)=>q.push(...an(n.patchOf,fe,4,4+Ae*10))),q.push(...an(n.patchOf,`>${X}_`,4,4+ne.length*10)),n.drawHud(q,0)}n.present(ot)};Y(),requestAnimationFrame(jo),a.onChange(()=>c()),S5(e,a,_=>{nt&&N==="play"&&(We=_,Ke=ye)}),c(),globalThis.__game={togglePause(){return J.toggleToolbarPause(performance.now())},setPaused(_){J.setToolbarPause(_,performance.now())},isPaused(){return J.isPaused(N,Me.active)},getRenderPack(){return a.activeId},setRenderPack(_){return a.select(_)},listRenderPacks(){return a.list().map(({id:_,label:se,description:pe})=>({id:_,label:se,description:pe}))},renderPackStatus(){return a.status},isChristmasPackActive(){return Fo(a.activePack)},getHolidayGreeting(){return i},setHolidayGreeting(_){return i=_?qr(_):null,c(),i},isHolidayBannerActive(){return s},isPbrEnabled(){return!!n.pbr?.enabled},isWaterPbrEnabled(){return n.postProcess?n.postProcess.isWaterPbrEnabled():a.activePack.materials?.liquidPbr??!1},registerRenderPack(_){gs.register(_)}},De.has("dev")&&(globalThis.__dev={warp(_,se,pe,ot,le=0){be(M(_,B)),N="play",F=!0;let he=U.level.player,Ve=he.mo;if(!Ve)return;Ve.x=Math.round(se*65536),Ve.y=Math.round(pe*65536),Ve.angle=Math.round(ot/360*4294967296)>>>0,he.pitch=Ur(le*Math.PI/180),Ve.momx=Ve.momy=Ve.momz=0;let je=U.level.sectorAt(Ve.x,Ve.y);Ve.z=Ve.floorZ=je.floorHeight,he.viewZ=Ve.z+he.viewHeight|0},state(){let _=U.level.player,se=_.mo;return{mode:N,map:U.level.map.name,skill:B,levelTime:zt(),x:se?.x??0,y:se?.y??0,z:se?.z??0,angle:se?se.angle>>>0:0,health:_.health,playerState:_.state,armorPoints:_.armorPoints,armorType:_.armorType,ammo:[..._.ammo],weaponOwned:[..._.weaponOwned],readyWeapon:_.readyWeapon,cards:[..._.cards],killCount:_.killCount,itemCount:_.itemCount,secretCount:_.secretCount,hudMsg:Ke>0?We:"",menuActive:Me.active,menuId:Me.currentMenuId,menuTyping:Me.isTyping(),menuMessage:Me.currentMessage(),menuSlots:[...Me.slotLabels()]}}})}var xh=e=>`
${Yn}
${ii}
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
`,x5=96;function v5(e,t,n){let r=!!n,a=e.createShaderModule({label:"doom-indexed",code:xh(r)}),o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),i=e.createRenderPipeline({label:"doom-indexed",layout:e.createPipelineLayout({bindGroupLayouts:[o]}),vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:zs(r),attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"},...r?[{shaderLocation:5,offset:32,format:"float32"}]:[]]}]},fragment:{module:a,entryPoint:"fs",targets:n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}]},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),s=e.createBuffer({label:"globals",size:x5,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:i,layout:o,globals:s}}var Y0=new ArrayBuffer(x5),vh=new Float32Array(Y0,0,16),Jr=new DataView(Y0);function _5(e,t,n,r,a,o,i=!1,s=!1,l=!1,c=!1){vh.set(n),Jr.setUint32(64,r,!0),Jr.setInt32(68,a,!0),Jr.setFloat32(72,o,!0),Jr.setUint32(76,i?1:0,!0),Jr.setUint32(80,s?1:0,!0),Jr.setUint32(84,l?1:0,!0),Jr.setUint32(88,c?1:0,!0),e.queue.writeBuffer(t.globals,0,Y0)}var _h=e=>`
${Yn}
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
`,y5=128;function P5(e,t,n){let r=e.createShaderModule({label:"doom-sky",code:_h(!!n)}),a=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),o=e.createPipelineLayout({bindGroupLayouts:[a]}),i=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],s=e.createRenderPipeline({label:"doom-sky-poly",layout:o,vertex:{module:r,entryPoint:"vsPoly",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),l=e.createRenderPipeline({label:"doom-sky-bg",layout:o,vertex:{module:r,entryPoint:"vsBg"},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"}}),c=e.createBuffer({label:"sky-globals",size:y5,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{polyPipeline:s,bgPipeline:l,layout:a,globals:c}}var q0=new ArrayBuffer(y5),cr=new Float32Array(q0),X0=new Uint32Array(q0);function A5(e,t,n,r,a,o,i,s,l,c,f,d,h,m=!1){cr.set(n,0),cr.set(r,16),cr[19]=o,cr.set(a,20),cr[23]=i,cr[24]=s,cr[25]=l,cr[26]=c,cr[27]=f,X0[28]=d,X0[29]=h,X0[30]=m?1:0,e.queue.writeBuffer(t.globals,0,q0)}var T5=e=>`
${Yn}
${ii}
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
`,yh=e=>`
${T5(e)}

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
`,Ph=e=>`
${T5(e)}

@group(1) @binding(0) var fuzzBg : texture_2d<f32>;

const FUZZ_DY = array<i32, 50>(${Hc.join(", ")});
const FUZZ_DARKEN = array<f32, 50>(${Bc.join(", ")});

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
`,Uo=24;function w5(e,t,n){let r=e.createShaderModule({label:"doom-sprites",code:yh(!!n)}),a=e.createShaderModule({label:"doom-sprites-fuzz",code:Ph(!!n)}),o=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:8,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),i=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),s={arrayStride:Uo,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32"}]},l=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],c=e.createRenderPipeline({label:"doom-sprites",layout:e.createPipelineLayout({bindGroupLayouts:[o]}),vertex:{module:r,entryPoint:"vs",buffers:[s]},fragment:{module:r,entryPoint:"fs",targets:l},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),f=e.createRenderPipeline({label:"doom-sprites-fuzz",layout:e.createPipelineLayout({bindGroupLayouts:[o,i]}),vertex:{module:a,entryPoint:"vs",buffers:[s]},fragment:{module:a,entryPoint:"fs",targets:l},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),d=e.createBuffer({label:"billboard-camera",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:c,fuzzPipeline:f,layout:o,fuzzLayout:i,camera:d}}var $0=28.571428571428573;function M5(){let e=495397697,t=()=>(e=Math.imul(e,1103515245)+12345&2147483647,e>>16&255),n=new Int16Array(160);return{y:n,init(){n[0]=-(t()%16);for(let r=1;r<160;r++){let a=n[r-1]+(t()%3-1);a>0?a=0:a===-16&&(a=-15),n[r]=a}},step(){let r=!0;for(let a=0;a<160;a++)if(n[a]<0)n[a]++,r=!1;else if(n[a]<200){let o=n[a]<16?n[a]+1:8;n[a]+o>=200&&(o=200-n[a]),n[a]+=o,r=!1}return r},normalized(r){for(let a=0;a<160;a++){let o=n[a]<=0?0:n[a]/200;r[a]=o>1?1:o}}}}var Ah=`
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
`;function E5(e,t){let n=e.createShaderModule({code:Ah}),r=e.createRenderPipeline({layout:"auto",vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),a=e.createSampler({magFilter:"linear",minFilter:"linear"}),o=e.createBuffer({size:640,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),i=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new Float32Array(160),l=M5(),c=new Float32Array(1),f=null,d=null,h=null,m=!1,S=!1,b=0;function p(u,g){f?.destroy(),d?.destroy(),f=e.createTexture({size:[u,g],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),d=e.createTexture({size:[u,g],format:t,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),h=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:a},{binding:1,resource:f.createView()},{binding:2,resource:d.createView()},{binding:3,resource:{buffer:o}},{binding:4,resource:{buffer:i}}]}),S=!1,m=!1}return{melting:()=>S,sceneView:()=>f.createView(),sceneTexture:()=>f,resize:p,request(){S||(m=!0,l.init())},capture(u){!m||!f||!d||(u.copyTextureToTexture({texture:f},{texture:d},[f.width,f.height]),m=!1,S=!0,b=0)},present(u,g,x){if(S){b+=Math.min(x,250);let T=!1;for(;b>=$0;)if(b-=$0,l.step()){T=!0;break}l.normalized(s),e.queue.writeBuffer(o,0,s),T&&(S=!1)}c[0]=S?1:0,e.queue.writeBuffer(i,0,c);let v=u.beginRenderPass({colorAttachments:[{view:g,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});v.setPipeline(r),v.setBindGroup(0,h),v.draw(3),v.end()}}}function L5(e,t){let n=[],r=new Set;for(let a of t.values())for(let o of a.frames)for(let i of o.lump){if(i<0||r.has(i))continue;r.add(i);let s=oa(e.lumpNum(i));n.push({name:e.lumps[i].name,width:s.width,height:s.height,data:s.data,masked:!0,leftOffset:s.leftOffset,topOffset:s.topOffset,category:"sprites"})}return n}var C5="rgba16float",Th={r:0,g:0,b:0,a:0},vs="rgba16uint",wh={r:0,g:0,b:0,a:0},Mh=new Set(["STBAR","STARMS","STFB0"]);async function N5(e,t,n={}){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let r=await navigator.gpu.requestAdapter();if(!r)throw new Error("no WebGPU adapter");let a=600,o=r.limits.maxTextureArrayLayers,i=await r.requestDevice({requiredLimits:{maxTextureArrayLayers:o}});i.limits.maxTextureArrayLayers<a&&console.warn(`maxTextureArrayLayers is ${i.limits.maxTextureArrayLayers}; levels need up to 562.`);let s=A=>{console.error(A);let K=document.createElement("pre");K.style.cssText="position:fixed;top:0;left:0;right:0;margin:0;padding:8px;z-index:99;background:#600;color:#fff;font:12px monospace;white-space:pre-wrap",K.textContent=A,document.body.appendChild(K)};i.lost.then(A=>s(`WebGPU DEVICE LOST: ${A.reason} \u2014 ${A.message}`)),i.addEventListener("uncapturederror",A=>console.error("WebGPU error:",A.error));let l=e.getContext("webgpu"),c=navigator.gpu.getPreferredCanvasFormat();l.configure({device:i,format:c,alphaMode:"opaque"});let f=n.postProcessFactory?C5:void 0,d=n.postProcessFactory?n.postProcessFactory(i,c):null,h=E5(i,c),m=j4(i,c,f),S=eu(i,t),{paletteTex:b,colormapTex:p}=S,u=v5(i,c,f),g=P5(i,c,f),x=w5(i,c,f),v=to(t),T=L5(t,v),R=new Set(ul()),P=_4(i,c,b.createView(),p.createView(),t,["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...q1(),...ul(),...b4(),...z1(),...i1(),...u1(),...S1(),...N0()],f,[...c1(),...g1()],[{name:T0,img:P4()},{name:bi,img:U1()},{name:Ba,img:p4()}]),w=i.createBuffer({label:"christmas-uniforms",size:Bs,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),y=new Float32Array(Bs/4),M=i.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),B=i.createBindGroup({layout:M,entries:[{binding:0,resource:{buffer:w}}]}),Z=i.createPipelineLayout({bindGroupLayouts:[M]}),j=f?[{format:c},{format:f},{format:vs}]:[{format:c}],ee={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},$={color:{srcFactor:"src-alpha",dstFactor:"one",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},Q=f?[{format:c,blend:$},{format:f,writeMask:0},{format:vs,writeMask:0}]:[{format:c,blend:$}],U=f?[{format:c,blend:ee},{format:f,writeMask:0},{format:vs,writeMask:0}]:[{format:c,blend:ee}],be=i.createRenderPipeline({label:"christmas-wire",layout:Z,vertex:{module:i.createShaderModule({label:"christmas-wire",code:Zs(!!f)}),entryPoint:"vs",buffers:[{arrayStride:vc,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32"},{shaderLocation:3,offset:28,format:"float32"}]}]},fragment:{module:i.createShaderModule({label:"christmas-wire-fs",code:Zs(!!f)}),entryPoint:"fs",targets:j},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),N=i.createShaderModule({label:"christmas-halo",code:Ec(!!f)}),J=i.createRenderPipeline({label:"christmas-halo",layout:Z,vertex:{module:N,entryPoint:"vs",buffers:[{arrayStride:yc,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:N,entryPoint:"fs",targets:Q},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Pe=i.createShaderModule({label:"christmas-snow",code:Lc(!!f)}),De=i.createRenderPipeline({label:"christmas-snow",layout:Z,vertex:{module:Pe,entryPoint:"vs",buffers:[{arrayStride:Pc,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Pe,entryPoint:"fs",targets:U},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Ee=i.createSampler({label:"hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:8,lodMaxClamp:Qa-1}),G=i.createSampler({label:"hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0});function F(A,K,W,ge,Se){let we=i.createTexture({label:A,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return i.queue.writeTexture({texture:we,origin:[0,0,0]},new Uint8Array([K,W,ge,Se]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),we}let ue=F("hd-dummy",0,0,0,0),z=F("pbr-nrm-dummy",128,128,255,255),ie=F("pbr-orm-dummy",255,192,0,255),re=F("pbr-emi-dummy",0,0,0,255),de=i.createBuffer({label:"pbr-uniforms",size:Fs,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),k=new Float32Array(Fs/4);function H(A,K,W,ge){let Se=hc(K,W,Qa,ge),we=i.createTexture({label:A,size:[K.pageSize,K.pageSize,K.pageCount],mipLevelCount:Qa,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});for(let q=0;q<Se.length;q++)for(let fe=0;fe<Se[q].levels.length;fe++){let Ae=Se[q].levels[fe];i.queue.copyExternalImageToTexture({source:Ae},{texture:we,origin:[0,0,q],mipLevel:fe},[Ae.width,Ae.height])}return we}function Y(A,K){let W=i.createBuffer({label:A,size:Math.max(32,K.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(W,0,K),W}let ve=new Map,xe=new Map,me=A=>{let K=ve.get(A);return K||(K=new ei(A),ve.set(A,K)),K},Ze=(A,K,W)=>`${A??"wad"}|${K??""}|${W?"n":"l"}`,He=(A,K,W)=>{let ge=Ze(A,K,W),Se=xe.get(ge);return Se||(Se={key:ge,baseUrl:A,overlayUrl:K,nearestFilter:W,sharedSet:null,sharedPromise:null},xe.set(ge,Se)),Se},Ie=!1,L=!1,E="off",X=null,ne=!1,Ye=0,We=new Set,Oe=new Map,Ke=new Map,ye=A=>{let K=Oe.get(A);return K||(K=new ni(A),Oe.set(A,K)),K},Ce=(A,K)=>`${A}|${K??""}`,Xe=(A,K=null)=>{let W=Ce(A,K),ge=Ke.get(W);return ge||(ge={key:W,baseUrl:A,overlayUrl:K,spriteSet:null,hudSet:null,sharedPromise:null},Ke.set(W,ge)),ge},Ne=!1,Fe=!1,nt="off",St=null,Be=null,gt=0,Rt=new Set,Zo=!1,Wo=!1,Me=0;function tn(){for(let A of We)A(L,E)}function yt(){for(let A of Rt)A(Fe,nt)}function nn(A,K){let W=A+T.length,ge=Nr(W);return K&&ge.set(K,A*8),ge}function ur(A){let W=(X?xe.get(X):null)?.sharedSet?.spriteTex??null,ge=ne?G:Ee,Se=(A.worldHdTex??ue).createView({dimension:"2d-array"}),we=(W??ue).createView({dimension:"2d-array"}),q=Be?Ke.get(Be)?.spriteSet??null:null,fe=(A.worldPbr?.normalTex??z).createView({dimension:"2d-array"}),Ae=(A.worldPbr?.ormTex??ie).createView({dimension:"2d-array"}),ze=(A.worldPbr?.emiTex??re).createView({dimension:"2d-array"}),bt=(q?.normalTex??z).createView({dimension:"2d-array"}),xt=(q?.ormTex??ie).createView({dimension:"2d-array"}),hn=(q?.emiTex??re).createView({dimension:"2d-array"});A.bindGroup=i.createBindGroup({layout:u.layout,entries:[{binding:0,resource:{buffer:u.globals}},{binding:1,resource:b.createView()},{binding:2,resource:p.createView()},{binding:3,resource:A.atlas.texture.createView()},{binding:4,resource:{buffer:A.atlas.sizes}},{binding:5,resource:{buffer:A.sectorLightBuf}},{binding:6,resource:{buffer:A.texTransBuf}},{binding:7,resource:Se},{binding:8,resource:ge},{binding:9,resource:{buffer:A.worldHdInfoBuf}},{binding:10,resource:fe},{binding:11,resource:Ae},{binding:12,resource:ze},{binding:13,resource:{buffer:A.worldPbrInfoBuf}},{binding:14,resource:{buffer:de}}]}),A.skyBindGroup=i.createBindGroup({layout:g.layout,entries:[{binding:0,resource:{buffer:g.globals}},{binding:1,resource:b.createView()},{binding:2,resource:A.atlas.texture.createView()},{binding:3,resource:{buffer:A.atlas.sizes}},{binding:4,resource:Se},{binding:5,resource:ge},{binding:6,resource:{buffer:A.worldHdInfoBuf}}]}),A.spriteBindGroup=i.createBindGroup({layout:x.layout,entries:[{binding:0,resource:{buffer:u.globals}},{binding:1,resource:b.createView()},{binding:2,resource:p.createView()},{binding:3,resource:A.atlas.texture.createView()},{binding:4,resource:{buffer:A.atlas.sizes}},{binding:5,resource:{buffer:x.camera}},{binding:6,resource:we},{binding:7,resource:ge},{binding:8,resource:{buffer:A.spriteHdInfoBuf}},{binding:9,resource:bt},{binding:10,resource:xt},{binding:11,resource:hn},{binding:12,resource:{buffer:A.spritePbrInfoBuf}},{binding:13,resource:{buffer:de}}]})}async function Ya(A){if(A.sharedSet)return!0;A.sharedPromise||(A.sharedPromise=(async()=>{let W=A.baseUrl?me(A.baseUrl):null,ge=A.overlayUrl?me(A.overlayUrl):null,[Se,we]=await Promise.all([W?W.loadManifest():Promise.resolve(null),ge?ge.loadManifest():Promise.resolve(null)]);if(W&&!Se||ge&&!we)return!1;let q=T.map((xt,hn)=>({layer:hn,category:"sprites",name:xt.name})),fe=P.patchNames.map((xt,hn)=>({layer:hn,category:R.has(xt)?"sprites":"hud",name:xt})),[Ae,ze]=await Promise.all([ti(T.length,q,W,ge),ti(P.patchNames.length,fe,W,ge)]);if(!Ae||!ze||Ae.loadedCount===0&&ze.loadedCount===0)return!1;let bt=!!(Se&&(Object.keys(Se.categories.walls).length>0||Object.keys(Se.categories.flats).length>0)||we&&(Object.keys(we.categories.walls).length>0||Object.keys(we.categories.flats).length>0));return A.sharedSet={key:A.key,spriteTex:Ae.loadedCount>0?H("hd-sprites",Ae.layout,Ae.bitmaps):null,spriteInfo:Ae.layout.infoData,hudTex:ze.loadedCount>0?H("hd-hud",ze.layout,ze.bitmaps):null,hudInfo:ze.layout.infoData,hasWorldAssets:bt},!0})());let K=await A.sharedPromise;return K||(A.sharedPromise=null),K}async function Vo(A,K){let W=te;if(!W)return!0;let ge=A.sharedSet;if(!ge?.hasWorldAssets)return W.worldHdTex?.destroy(),W.worldHdTex=null,W.worldHdKey=A.key,W.worldHdInfoBuf.destroy(),W.spriteHdInfoBuf.destroy(),W.worldHdInfoBuf=Y("hd-world-info",Nr(W.worldTextures.length)),W.spriteHdInfoBuf=Y("hd-sprite-info",nn(W.worldTextures.length,ge?.spriteInfo??null)),ur(W),!0;let Se=A.baseUrl?me(A.baseUrl):null,we=A.overlayUrl?me(A.overlayUrl):null,q=W.worldTextures.map((ze,bt)=>({layer:bt,category:ze.category==="flats"?"flats":"walls",name:ze.name,skyWrapX:bt===W.skyLayer})),fe=await ti(W.worldTextures.length,q,Se,we);if(!fe||K!==Me||te!==W)return!1;let Ae=fe.loadedCount>0?H("hd-world",fe.layout,fe.bitmaps):null;return K!==Me||te!==W?(Ae?.destroy(),!1):(W.worldHdTex?.destroy(),W.worldHdInfoBuf.destroy(),W.spriteHdInfoBuf.destroy(),W.worldHdTex=Ae,W.worldHdKey=A.key,W.worldHdInfoBuf=Y("hd-world-info",fe.layout.infoData),W.spriteHdInfoBuf=Y("hd-sprite-info",nn(W.worldTextures.length,ge.spriteInfo)),ur(W),!0)}async function zo(A){if(A.spriteSet&&A.hudSet)return!0;A.sharedPromise||(A.sharedPromise=(async()=>{let W=ye(A.baseUrl),ge=A.overlayUrl?ye(A.overlayUrl):null,[Se,we]=await Promise.all([W.loadManifest(),ge?ge.loadManifest():Promise.resolve(null)]);if(!Se||ge&&!we)return!1;let q=T.map((bt,xt)=>({layer:xt,category:"sprites",name:bt.name})),fe=P.patchNames.map((bt,xt)=>({layer:xt,category:R.has(bt)?"sprites":"hud",name:bt,hudShade:R.has(bt)||Mh.has(bt)})),[Ae,ze]=await Promise.all([oi(T.length,q,W,ge),oi(P.patchNames.length,fe,W,ge)]);return!Ae||Ae.loadedCount===0||!ze?!1:(A.spriteSet={key:A.key,normalTex:H("pbr-spr-nrm",Ae.layout,Ae.normalBitmaps,"#8080ff"),ormTex:H("pbr-spr-orm",Ae.layout,Ae.ormBitmaps,"#ffc000"),emiTex:Ae.emissiveCount>0?H("pbr-spr-emi",Ae.layout,Ae.emissiveBitmaps,"#000000"):F("pbr-spr-emi-empty",0,0,0,255),infoData:Ae.layout.infoData},A.hudSet={key:A.key,normalTex:H("pbr-hud-nrm",ze.layout,ze.normalBitmaps,"#8080ff"),ormTex:H("pbr-hud-orm",ze.layout,ze.ormBitmaps,"#ffc000"),emiTex:ze.emissiveCount>0?H("pbr-hud-emi",ze.layout,ze.emissiveBitmaps,"#000000"):F("pbr-hud-emi-empty",0,0,0,255),infoData:ze.layout.infoData},!0)})());let K=await A.sharedPromise;return K||(A.sharedPromise=null),K}async function Ko(A,K){let W=te;if(!W)return!0;let ge=ye(A.baseUrl),Se=A.overlayUrl?ye(A.overlayUrl):null,we=W.worldTextures.map((xt,hn)=>({layer:hn,category:xt.category==="flats"?"flats":"walls",name:xt.name,skyWrapX:hn===W.skyLayer,liquid:xt.category==="flats"&&si(xt.name)})),q=await oi(W.worldTextures.length,we,ge,Se);if(!q||q.loadedCount===0||K!==Me||te!==W)return!1;let fe=H("pbr-world-nrm",q.layout,q.normalBitmaps,"#8080ff"),Ae=H("pbr-world-orm",q.layout,q.ormBitmaps,"#ffc000"),ze=q.emissiveCount>0?H("pbr-world-emi",q.layout,q.emissiveBitmaps,"#000000"):F("pbr-world-emi-empty",0,0,0,255);if(K!==Me||te!==W)return fe.destroy(),Ae.destroy(),ze.destroy(),!1;W.worldPbr&&(W.worldPbr.normalTex.destroy(),W.worldPbr.ormTex.destroy(),W.worldPbr.emiTex.destroy()),W.worldPbrInfoBuf.destroy(),W.spritePbrInfoBuf.destroy();let bt=Y("pbr-world-info",q.layout.infoData);return W.worldPbr={key:A.key,normalTex:fe,ormTex:Ae,emiTex:ze},W.worldPbrInfoBuf=bt,W.spritePbrInfoBuf=Y("pbr-sprite-info",nn(W.worldTextures.length,A.spriteSet?.infoData??null)),ur(W),!0}async function Xa(A){let K=++Ye;if(Ie=A.enabled,!A.enabled)return L=!1,E="off",ne=!1,P.setUpscaled(!1,!1),tn(),!1;let W=A.manifestUrl??(A.overlayManifestUrl?null:Pn),ge=A.overlayManifestUrl??null,Se=!!A.nearestFilter,we=He(W,ge,Se),q=X;if(X=we.key,ne=Se,L&&E==="on"&&q===we.key&&(!te||te.worldHdKey===we.key))return!0;E="loading",tn();let fe=await Ya(we);if(K!==Ye||!Ie)return!1;if(!fe)return L=!1,E="error",P.setUpscaled(!1,!1),tn(),!1;let Ae=we.sharedSet;if(P.setHdAtlas(Ae.hudTex??ue,Ae.hudInfo),te&&te.worldHdKey!==we.key){let ze=await Vo(we,Me);if(K!==Ye||!Ie)return!1;if(!ze)return L=!1,E="error",P.setUpscaled(!1,!1),tn(),!1}else te&&(te.spriteHdInfoBuf.destroy(),te.spriteHdInfoBuf=Y("hd-sprite-info",nn(te.worldTextures.length,Ae.spriteInfo)),ur(te));return K!==Ye||!Ie?!1:(L=!0,E="on",P.setUpscaled(!0,Se),tn(),!0)}let _s={get enabled(){return L},get status(){return E},get manifest(){let A=X?xe.get(X):null,K=A?.overlayUrl??A?.baseUrl??Pn;return ve.get(K)?.manifest??null},setEnabled(A){return Xa({enabled:A,manifestUrl:Pn})},setConfig:Xa,toggle(){return this.setEnabled(!Ie)},onChange(A){return We.add(A),()=>{We.delete(A)}}},qa={get enabled(){return Fe},get status(){return nt},get activeManifestUrl(){return St},get manifest(){return St?ye(St).manifest:null},async setConfig(A){let K=++gt;if(Ne=A.enabled,!A.enabled)return Fe=!1,nt="off",P.setPbr(!1),yt(),!0;let W=A.manifestUrl??la,ge=A.overlayManifestUrl??null,Se=Xe(W,ge),we=Be;if(St=W,Be=Se.key,Fe&&nt==="on"&&we===Se.key&&(!te||te.worldPbr?.key===Se.key))return!0;nt="loading",yt();let q=await zo(Se);if(K!==gt||!Ne)return!1;if(!q)return Fe=!1,nt="error",P.setPbr(!1),yt(),!1;if(te&&te.worldPbr?.key!==Se.key){let Ae=await Ko(Se,Me);if(K!==gt||!Ne)return!1;if(!Ae)return Fe=!1,nt="error",P.setPbr(!1),yt(),!1}else te&&(te.spritePbrInfoBuf.destroy(),te.spritePbrInfoBuf=Y("pbr-sprite-info",nn(te.worldTextures.length,Se.spriteSet?.infoData??null)),ur(te));let fe=Se.hudSet;return fe&&P.setPbrAtlas(fe.normalTex,fe.ormTex,fe.emiTex,fe.infoData),Fe=!0,nt="on",P.setPbr(!0),yt(),!0},onChange(A){return Rt.add(A),()=>{Rt.delete(A)}}},fr=i.createBuffer({label:"sprite-instances",size:1024*Uo,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),In=new ArrayBuffer(16),jo=new Float32Array(In,0,3),Yo=new Uint32Array(In,12,1),ta=null,_=null,se=null,pe=null,ot=null,le=null,he=0,Ve=0,je=0,Mt=0,rn=1,Ut=1,te=null,pn=null,ke=null;function jt(){let A=Math.min(window.devicePixelRatio,2);if(he=e.width=Math.max(1,Math.floor(e.clientWidth*A)),Ve=e.height=Math.max(1,Math.floor(e.clientHeight*A)),ta?.destroy(),ta=i.createTexture({size:[he,Ve],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),_?.destroy(),_=i.createTexture({label:"fuzz-bg",size:[he,Ve],format:c,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),se=i.createBindGroup({layout:x.fuzzLayout,entries:[{binding:0,resource:_.createView()}]}),h.resize(he,Ve),d){pe?.destroy(),ot?.destroy(),le?.destroy();let K=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;pe=i.createTexture({size:[he,Ve],format:c,usage:K|GPUTextureUsage.COPY_SRC}),ot=i.createTexture({size:[he,Ve],format:C5,usage:K}),le=i.createTexture({size:[he,Ve],format:vs,usage:K}),d.setInputs(pe.createView(),ot.createView(),le.createView())}}function _n(A,K){Me++,te&&(te.atlas.texture.destroy(),te.atlas.sizes.destroy(),te.vbo.destroy(),te.skyVbo.destroy(),te.sectorLightBuf.destroy(),te.texTransBuf.destroy(),te.worldHdTex?.destroy(),te.worldHdInfoBuf.destroy(),te.spriteHdInfoBuf.destroy(),te.worldPbr&&(te.worldPbr.normalTex.destroy(),te.worldPbr.ormTex.destroy(),te.worldPbr.emiTex.destroy()),te.worldPbrInfoBuf.destroy(),te.spritePbrInfoBuf.destroy(),te.christmasWireVbo?.destroy(),te.christmasHaloVbo?.destroy(),te.christmasSnowVbo?.destroy());let W=new Map;for(let kt=0;kt<T.length;kt++)W.set(T[kt].name,A.textures.length+kt);let ge=lc(i,[...A.textures,...T]),Se=Math.max(16,Math.ceil(A.vertices.byteLength*1.5)),we=i.createBuffer({label:"level",size:Se,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});A.vertices.byteLength>0&&i.queue.writeBuffer(we,0,A.vertices);let q=Math.max(16,Math.ceil(A.skyVertices.byteLength*1.5)),fe=i.createBuffer({label:"level-sky",size:q,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});A.skyVertices.byteLength>0&&i.queue.writeBuffer(fe,0,A.skyVertices);let Ae=i.createBuffer({label:"sector-light",size:Math.max(16,K*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),ze=new Uint32Array(A.textures.length);for(let kt=0;kt<ze.length;kt++)ze[kt]=kt;let bt=i.createBuffer({label:"tex-translation",size:Math.max(16,ze.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});i.queue.writeBuffer(bt,0,ze);let xt=X?xe.get(X)??null:null,hn=Y("hd-world-info",Nr(A.textures.length)),$o=Y("hd-sprite-info",nn(A.textures.length,xt?.sharedSet?.spriteInfo??null)),Qo=Be?Ke.get(Be)?.spriteSet?.infoData??null:null,Er=Y("pbr-world-info",Nr(A.textures.length)),Am=Y("pbr-sprite-info",nn(A.textures.length,Qo)),ys=(kt,Sn)=>{if(Sn.byteLength===0)return null;let aa=i.createBuffer({label:kt,size:Sn.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(aa,0,Sn),aa},Tm=ys("christmas-wire-vbo",A.christmas.wallLights.wireVertices),wm=ys("christmas-halo-vbo",A.christmas.wallLights.haloInstances),Mm=ys("christmas-snow-vbo",A.christmas.snow.instances);if(te={atlas:ge,vbo:we,vboCapacity:Se,count:A.count,skyVbo:fe,skyVboCapacity:q,skyCount:A.skyCount,sectorLightBuf:Ae,texTransBuf:bt,bindGroup:null,skyBindGroup:null,spriteBindGroup:null,spriteLayer:W,worldTextures:A.textures,skyLayer:A.skyLayer,worldHdKey:null,worldHdTex:null,worldHdInfoBuf:hn,spriteHdInfoBuf:$o,worldPbr:null,worldPbrInfoBuf:Er,spritePbrInfoBuf:Am,christmasWireVbo:Tm,christmasWireCount:A.christmas.wallLights.wireVertexCount,christmasHaloVbo:wm,christmasHaloCount:A.christmas.wallLights.haloCount,christmasSnowVbo:Mm,christmasSnowCount:A.christmas.snow.count},ur(te),Ie&&xt){let kt=Me,Sn=xt;Ya(Sn).then(aa=>{aa&&Ie&&X===Sn.key&&kt===Me&&Vo(Sn,kt)})}if(Ne&&Be){let kt=Me,Sn=Ke.get(Be);Sn&&zo(Sn).then(aa=>{aa&&Ne&&Be===Sn.key&&kt===Me&&Ko(Sn,kt)})}console.log(`${A.count/3} tris, ${ge.layerCount} layers, ${va().length} thinkers`)}function mr(A){te&&(A.vertices.byteLength>te.vboCapacity&&(te.vboCapacity=Math.max(16,Math.ceil(A.vertices.byteLength*1.5)),te.vbo.destroy(),te.vbo=i.createBuffer({label:"level",size:te.vboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),A.vertices.byteLength>0&&i.queue.writeBuffer(te.vbo,0,A.vertices),te.count=A.count,A.skyVertices.byteLength>te.skyVboCapacity&&(te.skyVboCapacity=Math.max(16,Math.ceil(A.skyVertices.byteLength*1.5)),te.skyVbo.destroy(),te.skyVbo=i.createBuffer({label:"level-sky",size:te.skyVboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),A.skyVertices.byteLength>0&&i.queue.writeBuffer(te.skyVbo,0,A.skyVertices),te.skyCount=A.skyCount)}let _t={get active(){return m.active},get followMode(){return m.followMode},toggle:()=>m.toggle(),stop:()=>m.stop(),resetLevel:()=>m.resetLevel(),key:(A,K,W)=>m.key(A,K,W),clearHeldKeys:()=>m.clearHeldKeys(),tick:()=>m.tick(),cheatCycle:()=>m.cheatCycle(),consumeMessage:()=>m.consumeMessage(),prepare:(A,K,W,ge,Se,we,q,fe)=>m.prepare(A,K,W,ge,Se,we,q,fe),hudQuads:(A,K,W)=>m.hudQuads(A,K,W)};jt();let Xo=0,qo=0,na=he,ra=Ve,Mr=1,yn=1;return{clipZeroToOne:!0,patchOf:P.patchOf,get width(){return he},get height(){return Ve},automap:_t,postProcess:d??void 0,upscaled:_s,pbr:qa,setPbrLighting(A,K,W,ge,Se,we=0,q=.8,fe=0){k[0]=A[0],k[1]=A[1],k[2]=A[2],k[3]=1;let Ae=Math.min(ge,Gt);k[4]=Ae,k[5]=Se,k[6]=Fe?1:0,k[7]=0,Ae>0&&(k.set(K.subarray(0,Ae*4),8),k.set(W.subarray(0,Ae*4),8+Gt*4)),i.queue.writeBuffer(de,0,k),P.setPbr(Fe,we,q,fe,Se)},setChristmasMode(A,K=!1){Zo=A,Wo=K},setHolidayBanner(A,K=!1){P.setHolidayBanner(A,K)},drawChristmasEffects(A,K,W,ge,Se){if(!te||!ke)return;let we=Se?.wallLights??!0,q=Se?.outdoorSnow??!0,fe=Se?.retroStyle??Wo;!we&&!q||(y.set(A,0),y[16]=K[0],y[17]=K[1],y[18]=K[2],y[19]=0,y[20]=W[0],y[21]=W[1],y[22]=W[2],y[23]=0,y[24]=ge,y[25]=fe?1:0,y[26]=0,y[27]=0,i.queue.writeBuffer(w,0,y),ke.setViewport(je,Mt,rn,Ut,0,1),ke.setBindGroup(0,B),we&&te.christmasWireVbo&&te.christmasWireCount>0&&(ke.setPipeline(be),ke.setVertexBuffer(0,te.christmasWireVbo),ke.draw(te.christmasWireCount)),we&&te.christmasHaloVbo&&te.christmasHaloCount>0&&(ke.setPipeline(J),ke.setVertexBuffer(0,te.christmasHaloVbo),ke.draw(6,te.christmasHaloCount)),q&&te.christmasSnowVbo&&te.christmasSnowCount>0&&(ke.setPipeline(De),ke.setVertexBuffer(0,te.christmasSnowVbo),ke.draw(6,te.christmasSnowCount)))},spriteLayerOf:A=>te?.spriteLayer.get(A),resize:jt,setLevel:_n,updateGeometry:mr,setGamma:A=>S.setGamma(A),setViewRect(A,K,W,ge){if(!ke||he<=0||Ve<=0)return;let Se=he*Mr,we=Ve*yn,q=(he-Se)*.5,fe=(Ve-we)*.5,Ae=Math.max(0,Math.min(he-1,Math.round(q+A/320*Se))),ze=Math.max(0,Math.min(Ve-1,Math.round(fe+K/200*we))),bt=Math.max(Ae+1,Math.min(he,Math.round(q+(A+W)/320*Se))),xt=Math.max(ze+1,Math.min(Ve,Math.round(fe+(K+ge)/200*we)));je=Ae,Mt=ze,rn=bt-Ae,Ut=xt-ze,ke.setViewport(je,Mt,rn,Ut,0,1),ke.setScissorRect(je,Mt,rn,Ut)},resetViewRect(){!ke||he<=0||Ve<=0||(je=Xo,Mt=qo,rn=na,Ut=ra,ke.setViewport(0,0,he,Ve,0,1),ke.setScissorRect(0,0,he,Ve))},isMelting:()=>h.melting(),requestWipe:()=>h.request(),beginFrame(A){pn=i.createCommandEncoder(),h.capture(pn);let K=A?{r:1,g:0,b:1,a:1}:{r:0,g:0,b:0,a:1},W=d?[{view:pe.createView(),clearValue:K,loadOp:"clear",storeOp:"store"},{view:ot.createView(),clearValue:Th,loadOp:"clear",storeOp:"store"},{view:le.createView(),clearValue:wh,loadOp:"clear",storeOp:"store"}]:[{view:h.sceneView(),clearValue:K,loadOp:"clear",storeOp:"store"}];ke=pn.beginRenderPass({colorAttachments:W,depthStencilAttachment:{view:ta.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}})},setViewport(A,K,W,ge,Se,we,q){je=A,Mt=K,rn=W,Ut=ge,Xo=A,qo=K,na=W,ra=ge,Mr=Se,yn=we,P.setGlobals(Se,we,q)},hudBeginFrame:()=>P.beginFrame(),drawSky(A,K,W,ge,Se,we,q,fe){A5(i,g,A,K,ge,Se,we,je,Mt,rn,Ut,q,fe,L),ke.setViewport(je,Mt,rn,Ut,0,1),ke.setBindGroup(0,te.skyBindGroup),te.skyCount>0&&(ke.setPipeline(g.polyPipeline),ke.setVertexBuffer(0,te.skyVbo),ke.draw(te.skyCount)),ke.setPipeline(g.bgPipeline),ke.draw(3)},drawWorld(A,K,W,ge,Se,we){_5(i,u,A,K,W,ge,L,Fe,!!d?.isWaterPbrEnabled(),Zo),i.queue.writeBuffer(te.sectorLightBuf,0,Se),i.queue.writeBuffer(te.texTransBuf,0,we),ke.setViewport(je,Mt,rn,Ut,0,1),ke.setPipeline(u.pipeline),ke.setBindGroup(0,te.bindGroup),ke.setVertexBuffer(0,te.vbo),ke.draw(te.count)},drawSprites(A,K,W,ge,Se){let we=K+W;if(!(we<=0)&&(jo.set(ge,0),Yo[0]=Se>>>0,i.queue.writeBuffer(x.camera,0,In),i.queue.writeBuffer(fr,0,A,0,we*(Uo/4)),ke.setViewport(je,Mt,rn,Ut,0,1),K>0&&(ke.setPipeline(x.pipeline),ke.setBindGroup(0,te.spriteBindGroup),ke.setVertexBuffer(0,fr),ke.draw(6,K)),W>0)){ke.end();let q=d?pe:h.sceneTexture();pn.copyTextureToTexture({texture:q},{texture:_},[he,Ve]);let fe=d?[{view:pe.createView(),loadOp:"load",storeOp:"store"},{view:ot.createView(),loadOp:"load",storeOp:"store"},{view:le.createView(),loadOp:"load",storeOp:"store"}]:[{view:h.sceneView(),loadOp:"load",storeOp:"store"}];ke=pn.beginRenderPass({colorAttachments:fe,depthStencilAttachment:{view:ta.createView(),depthLoadOp:"load",depthStoreOp:"store"}}),ke.setViewport(je,Mt,rn,Ut,0,1),ke.setPipeline(x.fuzzPipeline),ke.setBindGroup(0,te.spriteBindGroup),ke.setBindGroup(1,se),ke.setVertexBuffer(0,fr,K*Uo),ke.draw(6,W)}},drawAutomap:()=>{ke.setViewport(je,Mt,rn,Ut,0,1),m.draw(ke)},drawHud:(A,K)=>{ke.setViewport(0,0,he,Ve,0,1),P.draw(ke,A,K)},present(A){ke.end(),d&&d.render(pn,h.sceneView(),he,Ve,A),h.present(pn,l.getCurrentTexture().createView(),A),i.queue.submit([pn.finish()]),ke=null,pn=null}}}var R5={name:"none",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    return iColor0(fragCoord / U.iResolution.xy);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    c = texture2D(iChannel0, fc / iResolution.xy);
  }`},k5={name:"normals",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    return vec4f(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    c = vec4(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`},I5={name:"depth",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let z = pow(iDepth01(fragCoord / U.iResolution.xy), 0.25);
    return vec4f(vec3f(1.0 - z), 1.0); // near = white, far = black
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    float z = pow(iDepth01(fc / iResolution.xy), 0.25);
    c = vec4(vec3(1.0 - z), 1.0);
  }`},O5={name:"uvs",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let suv = iUV0(uv);
    let g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));  // grid lines
    return vec4f(max(vec3f(suv, 0.0), vec3f(g)), 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 suv = iUV0(uv);
    float g = smoothstep(0.02, 0.0, min(fract(suv.x), fract(suv.y)));
    c = vec4(max(vec3(suv, 0.0), vec3(g)), 1.0);
  }`},D5={name:"outline",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},F5={name:"depth of field",scope:"screen",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},U5={name:"Sketch",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`};var G5={name:"blueprint",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},H5={name:"crt",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},B5={name:"vhs",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},Z5={name:"halftone",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},W5={name:"grayscale",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let l = dot(iColor0(fragCoord / U.iResolution.xy).rgb, vec3f(0.299, 0.587, 0.114));
  return vec4f(vec3f(pow(l, 0.8)), 1.0);                                  // whites wash out
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float l = dot(texture2D(iChannel0, fc / iResolution.xy).rgb, vec3(0.299, 0.587, 0.114));
  col = vec4(vec3(pow(l, 0.8)), 1.0);
}`},V5={name:"posterize",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let n = 5.0;
  return vec4f(floor(iColor0(fragCoord / U.iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float n = 5.0;
  col = vec4(floor(texture2D(iChannel0, fc / iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`},z5={name:"pixelate",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let px = 6.0;
  return vec4f(iColor0((floor(fragCoord / px) + 0.5) * px / U.iResolution.xy).rgb, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float px = 6.0;
  col = vec4(texture2D(iChannel0, (floor(fc / px) + 0.5) * px / iResolution.xy).rgb, 1.0);
}`};var K5={name:"MattiasCRT",scope:"screen",author:"Mattias",authorUrl:"https://www.shadertoy.com/user/Mattias",src:"https://www.shadertoy.com/view/Ms23DR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var j5={name:"Distorted TV",scope:"screen",author:"ehj1",authorUrl:"https://www.shadertoy.com/user/ehj1",src:"https://www.shadertoy.com/view/ldXGW4",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var Y5={name:"VCR distortion",scope:"screen",author:"ryk",authorUrl:"https://www.shadertoy.com/user/ryk",src:"https://www.shadertoy.com/view/ldjGzV",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var X5={name:"Old TV effect",scope:"screen",author:"mackycheese21",authorUrl:"https://www.shadertoy.com/user/mackycheese21",src:"https://www.shadertoy.com/view/XldcDf",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var q5={name:"glitch2",scope:"screen",author:"Coolok",authorUrl:"https://www.shadertoy.com/user/Coolok",src:"https://www.shadertoy.com/view/4dXBW2",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var $5={name:"There's a bug in the TV",scope:"screen",author:"thiagoborn",authorUrl:"https://www.shadertoy.com/user/thiagoborn",src:"https://www.shadertoy.com/view/WsBGRW",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var Q5={name:"LED Display",scope:"screen",author:"CloneDeath",authorUrl:"https://www.shadertoy.com/user/CloneDeath",src:"https://www.shadertoy.com/view/lsSSD1",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var J5={name:"Gameboy Classic",scope:"screen",author:"jilski",authorUrl:"https://www.shadertoy.com/user/jilski",src:"https://www.shadertoy.com/view/MdyfDR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var em={name:"CMYK Halftone",scope:"screen",author:"tsone",authorUrl:"https://www.shadertoy.com/user/tsone",src:"https://www.shadertoy.com/view/Mdf3Dn",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var tm=`
    0x3Cu,0x66u,0x6Eu,0x76u,0x66u,0x66u,0x3Cu,0x00u,
    0x18u,0x38u,0x18u,0x18u,0x18u,0x18u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x0Cu,0x18u,0x30u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x1Cu,0x06u,0x66u,0x3Cu,0x00u,
    0x0Cu,0x1Cu,0x3Cu,0x6Cu,0x7Eu,0x0Cu,0x0Cu,0x00u,
    0x7Eu,0x60u,0x7Cu,0x06u,0x06u,0x66u,0x3Cu,0x00u,
    0x1Cu,0x30u,0x60u,0x7Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x7Eu,0x06u,0x0Cu,0x18u,0x30u,0x30u,0x30u,0x00u,
    0x3Cu,0x66u,0x66u,0x3Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x3Cu,0x66u,0x66u,0x3Eu,0x06u,0x0Cu,0x38u,0x00u`,nm={name:"matrix",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
fn mHash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn mLuma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
fn mGlyphBit(g: i32, gx: i32, gy: i32) -> f32 {
  var rows = array<u32, 80>(${tm});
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
  uint rows[80] = uint[80](${tm});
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
}`};var rm={name:"crosshatch",scope:"surface",defaultOnOverlay:!1,author:"thespite (Jaume Sanchez Elias)",authorUrl:"https://spite.github.io/sketch/",src:"https://github.com/spite/sketch/tree/master/cross-hatch-viii",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var am={name:"chtest",scope:"surface",author:"Claude",hidden:!0,wgsl:`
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
}`};var om={name:"Sprite ID",scope:"surface",author:"Claude",wgsl:`fn sidTint(id: f32) -> vec3f {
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
  }`};var im={name:"Surface ID",scope:"surface",author:"Claude",wgsl:`fn surfTint(kind: f32) -> vec3f {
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
  }`};var sm={name:"materials",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`${W0}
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
}`,glsl:`${V0}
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
}`};var lm={name:"chrome",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var cm={name:"SSAO",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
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
}`};var um={name:"1-bit",scope:"surface",author:"Claude",wgsl:`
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
}`};var ja=[R5,k5,I5,O5,D5,F5,U5,G5,H5,B5,Z5,W5,V5,z5,K5,j5,Y5,X5,q5,$5,Q5,J5,em,nm,rm,om,im,sm,lm,cm,um,am];var Eh=["noiseRGBA","noiseValue","blueNoise","crosshatch"],mm=Eh.length,Ge=1024;function Lh(e){let t=e>>>0;return()=>{t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}var fm=e=>e*e*(3-2*e);function Ch(e){let t=new Uint8Array(Ge*Ge*4);for(let n=0;n<t.length;n++)t[n]=e()*256|0;return t}function Nh(e){let n=new Float32Array(16384);for(let o=0;o<n.length;o++)n[o]=e();let r=new Uint8Array(Ge*Ge*4),a=128/Ge;for(let o=0;o<Ge;o++)for(let i=0;i<Ge;i++){let s=i*a,l=o*a,c=Math.floor(s)%128,f=Math.floor(l)%128,d=(c+1)%128,h=(f+1)%128,m=fm(s-Math.floor(s)),S=fm(l-Math.floor(l)),b=n[f*128+c],p=n[f*128+d],u=n[h*128+c],g=n[h*128+d],v=((b*(1-m)+p*m)*(1-S)+(u*(1-m)+g*m)*S)*255|0,T=(o*Ge+i)*4;r[T]=v,r[T+1]=v,r[T+2]=v,r[T+3]=255}return r}function Rh(e){let t=new Float32Array(Ge*Ge);for(let s=0;s<t.length;s++)t[s]=e();let n=3,r=1/(2*n+1),a=new Float32Array(Ge*Ge),o=new Float32Array(Ge*Ge);for(let s=0;s<Ge;s++){let l=0;for(let c=-n;c<=n;c++)l+=t[s*Ge+(c+Ge)%Ge];for(let c=0;c<Ge;c++)a[s*Ge+c]=l*r,l+=t[s*Ge+(c+n+1)%Ge]-t[s*Ge+(c-n+Ge)%Ge]}for(let s=0;s<Ge;s++){let l=0;for(let c=-n;c<=n;c++)l+=a[(c+Ge)%Ge*Ge+s];for(let c=0;c<Ge;c++)o[c*Ge+s]=l*r,l+=a[(c+n+1)%Ge*Ge+s]-a[(c-n+Ge)%Ge*Ge+s]}let i=new Uint8Array(Ge*Ge*4);for(let s=0;s<Ge*Ge;s++){let l=t[s]-o[s]+.5;l=l<0?0:l>1?1:l;let c=l*255|0,f=s*4;i[f]=c,i[f+1]=c,i[f+2]=c,i[f+3]=255}return i}function kh(){let n=[{c:Math.cos(.785398),s:Math.sin(.785398),sp:8,th:1.3,t:.85},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:8,th:1.3,t:.6},{c:Math.cos(.785398),s:Math.sin(.785398),sp:4,th:1,t:.4},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:4,th:1,t:.2}],r=new Uint8Array(Ge*Ge*4);for(let a=0;a<Ge;a++)for(let o=0;o<Ge;o++){let i=0;for(let c of n){let f=(o*c.c+a*c.s)%c.sp;f<0&&(f+=c.sp),f<c.th&&(i=Math.max(i,c.t))}let s=i*255|0,l=(a*Ge+o)*4;r[l]=s,r[l+1]=s,r[l+2]=s,r[l+3]=255}return r}function dm(){let e=Lh(2654435769);return[Ch(e),Nh(e),Rh(e),kh()]}function pm(e,t){let n=[e],r=e,a=t;for(;a>1;){let o=a>>1,i=new Uint8Array(o*o*4);for(let s=0;s<o;s++)for(let l=0;l<o;l++){let c=(s*o+l)*4;for(let f=0;f<4;f++){let d=r[(2*s*a+2*l)*4+f],h=r[(2*s*a+2*l+1)*4+f],m=r[((2*s+1)*a+2*l)*4+f],S=r[((2*s+1)*a+2*l+1)*4+f];i[c+f]=d+h+m+S+2>>2}}n.push(i),r=i,a=o}return n}var Ih={mips:"2d",layers:"array",faces:"cube",slices:"3d"};function Q0(e){let t=[],n=[],r=[];e.split(`
`).forEach((o,i)=>{let s=o.match(/^\s*\/\/ ?(.*?)\s*$/);s&&r.push({text:s[1],line:i+1})});let a=o=>{let i=o.match(/^\[(.*)\]$/);return i?i[1].split(",").map(s=>s.trim()).filter(Boolean):null};for(let o=0;o<r.length;o++){let i=r[o].text.match(/^iChannel(\d+):\s*(.*)$/);if(!i)continue;let s=Number(i[1]),l=i[2].trim(),c=r[o].line;if(s===0){n.push({line:c,message:"iChannel0 is the scene colour; user channels start at iChannel1"});continue}if(l&&!l.startsWith("#")){t.push({index:s,kind:"2d",urls:[l.replace(/\s+#.*$/,"")],explicitMips:!1,line:c});continue}let f=o+1<r.length?r[o+1].text.match(/^\s+(mips|layers|faces|slices):\s*(.*)$/):null;if(!f){n.push({line:c,message:`iChannel${s}: expected a url, or mips/layers/faces/slices`});continue}let d=Ih[f[1]],h=f[1]==="mips",m=[],S=a(f[2].trim());if(S)m=S,o+=1;else for(o+=1;o+1<r.length&&/^\s+-\s+/.test(r[o+1].text);)m.push(r[o+1].text.replace(/^\s+-\s+/,"").replace(/\s+#.*$/,"").trim()),o+=1;if(m.length===0){n.push({line:c,message:`iChannel${s}: ${f[1]} list is empty`});continue}if(d==="cube"&&m.length!==6){n.push({line:c,message:`iChannel${s}: a cube map needs exactly 6 faces, got ${m.length}`});continue}t.push({index:s,kind:d,urls:m,explicitMips:h,line:c})}return{specs:t,errors:n}}async function Oh(e){let n=new OffscreenCanvas(e.width,e.height).getContext("2d");n.drawImage(e,0,0);let r=n.getImageData(0,0,e.width,e.height).data;return new Uint8Array(r.buffer.slice(0))}async function J0(e){let t=await Promise.all(e.urls.map(async o=>{let i;try{i=await fetch(o)}catch{throw new Error(`iChannel${e.index}: cannot fetch ${o}`)}if(!i.ok)throw new Error(`iChannel${e.index}: ${o} -> HTTP ${i.status}`);try{return await createImageBitmap(await i.blob())}catch{throw new Error(`iChannel${e.index}: ${o} is not a decodable image`)}})),n=t[0].width,r=t[0].height;if(e.kind==="cube"&&n!==r)throw new Error(`iChannel${e.index}: cube faces must be square (${n}x${r})`);if(e.explicitMips)for(let o=1;o<t.length;o++){let i=Math.max(1,n>>o),s=Math.max(1,r>>o);if(t[o].width!==i||t[o].height!==s)throw new Error(`iChannel${e.index}: mip ${o} must be ${i}x${s}, got ${t[o].width}x${t[o].height}`)}else if(e.kind!=="2d"){for(let o=1;o<t.length;o++)if(t[o].width!==n||t[o].height!==r)throw new Error(`iChannel${e.index}: all ${e.kind} images must be ${n}x${r}, image ${o} is ${t[o].width}x${t[o].height}`)}let a=await Promise.all(t.map(Oh));return{spec:e,width:n,height:r,images:a}}function ec(e,t,n){let r=[{data:e,w:t,h:n}],a=e,o=t,i=n;for(;o>1||i>1;){let s=Math.max(1,o>>1),l=Math.max(1,i>>1),c=new Uint8Array(s*l*4);for(let f=0;f<l;f++)for(let d=0;d<s;d++){let h=Math.min(2*d,o-1),m=Math.min(2*d+1,o-1),S=Math.min(2*f,i-1),b=Math.min(2*f+1,i-1),p=(f*s+d)*4;for(let u=0;u<4;u++){let g=a[(S*o+h)*4+u],x=a[(S*o+m)*4+u],v=a[(b*o+h)*4+u],T=a[(b*o+m)*4+u];c[p+u]=g+x+v+T+2>>2}}r.push({data:c,w:s,h:l}),a=c,o=s,i=l}return r}var Go={"2d":{wgsl:"texture_2d<f32>",glsl:"sampler2D",view:"2d",glTarget:"TEXTURE_2D"},array:{wgsl:"texture_2d_array<f32>",glsl:"sampler2DArray",view:"2d-array",glTarget:"TEXTURE_2D_ARRAY"},cube:{wgsl:"texture_cube<f32>",glsl:"samplerCube",view:"cube",glTarget:"TEXTURE_CUBE_MAP"},"3d":{wgsl:"texture_3d<f32>",glsl:"highp sampler3D",view:"3d",glTarget:"TEXTURE_3D"}};var tc=`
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
`,hm=`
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
`,Dh=128,Sm=12,gm=tc.split(`
`).length-1;function bm(e,t){let n=GPUShaderStage.FRAGMENT,r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),a=[{binding:0,visibility:n,sampler:{type:"filtering"}},{binding:1,visibility:n,texture:{sampleType:"float"}},{binding:2,visibility:n,texture:{sampleType:"float"}},{binding:3,visibility:n,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:4,visibility:n,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:n,sampler:{type:"filtering"}},{binding:6,visibility:n,sampler:{type:"filtering"}},{binding:7,visibility:n,texture:{sampleType:"uint"}}],o=e.createSampler({magFilter:"linear",minFilter:"linear"}),i=e.createBuffer({size:Sm*r,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new ArrayBuffer(Sm*r),l=new Float32Array(s),c=new Uint32Array(s),f=Math.log2(1024)+1,d=e.createTexture({size:[1024,1024,mm],format:"rgba8unorm",mipLevelCount:f,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});dm().forEach((k,H)=>{pm(k,1024).forEach((Y,ve)=>{let xe=1024>>ve;e.queue.writeTexture({texture:d,mipLevel:ve,origin:{x:0,y:0,z:H}},Y,{bytesPerRow:xe*4,rowsPerImage:xe},{width:xe,height:xe,depthOrArrayLayers:1})})});let h=d.createView({dimension:"2d-array"}),m=e.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),S=k=>{let H=k==="cube"?6:1,Y=e.createTexture({size:[1,1,H],dimension:k==="3d"?"3d":"2d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let ve=0;ve<H;ve++)e.queue.writeTexture({texture:Y,origin:{x:0,y:0,z:ve}},new Uint8Array([0,0,0,255]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1,depthOrArrayLayers:1});return Y.createView({dimension:Go[k].view})},b={"2d":S("2d"),array:S("array"),cube:S("cube"),"3d":S("3d")},p=k=>{let H=k.spec.kind,{width:Y,height:ve,images:xe}=k,me=H==="2d"?1:xe.length,Ze=H==="3d"?1:H==="2d"&&k.spec.explicitMips?xe.length:Math.floor(Math.log2(Math.max(Y,ve)))+1,He=e.createTexture({size:[Y,ve,me],dimension:H==="3d"?"3d":"2d",format:"rgba8unorm",mipLevelCount:Ze,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),Ie=(L,E,X,ne,Ye)=>e.queue.writeTexture({texture:He,mipLevel:ne,origin:{x:0,y:0,z:Ye}},L,{bytesPerRow:E*4,rowsPerImage:X},{width:E,height:X,depthOrArrayLayers:1});return H==="2d"&&k.spec.explicitMips?xe.forEach((L,E)=>Ie(L,Math.max(1,Y>>E),Math.max(1,ve>>E),E,0)):H==="2d"?ec(xe[0],Y,ve).forEach((L,E)=>Ie(L.data,L.w,L.h,E,0)):H==="3d"?xe.forEach((L,E)=>Ie(L,Y,ve,0,E)):xe.forEach((L,E)=>ec(L,Y,ve).forEach((X,ne)=>Ie(X.data,X.w,X.h,ne,E))),He.createView({dimension:Go[H].view})},u=k=>k.map((H,Y)=>`@group(0) @binding(${8+Y}) var iChannel${H.index}: ${Go[H.kind].wgsl};`).join(`
`),g=k=>e.createBindGroupLayout({entries:[...a,...k.map((H,Y)=>({binding:8+Y,visibility:n,texture:{sampleType:"float",viewDimension:Go[H.kind].view}}))]}),x=(k,H,Y,ve)=>{let xe=e.createShaderModule({label:ve,code:tc+(H.length?u(H)+`
`:"")+k+hm});return e.createRenderPipeline({label:ve,layout:e.createPipelineLayout({bindGroupLayouts:[Y]}),vertex:{module:xe,entryPoint:"vs"},fragment:{module:xe,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}})},v=k=>{let H=k===za?d5:ja.find(Ze=>Ze.name===k)??ja[0],{specs:Y,errors:ve}=Q0(H.wgsl),xe=g(Y),me={pipeline:x(H.wgsl,Y,xe,`pp-${H.name}`),layout:xe,channels:[],headerLines:gm,parseErrs:ve,sceneBind:null,scratchBind:null};return me.channels=Y.map(Ze=>{let He={spec:Ze,view:null,load:Promise.resolve()};return He.load=J0(Ze).then(Ie=>{He.view=p(Ie),me.sceneBind=null,me.scratchBind=null}).catch(Ie=>{He.error=Ie.message,console.warn(Ie.message)}),He}),me},T=ja.map(k=>({name:k.name,scope:k.scope,defaultOnOverlay:k.defaultOnOverlay,author:k.author,authorUrl:k.authorUrl,src:k.src,license:k.license,licenseUrl:k.licenseUrl,hidden:k.hidden})),R=null,P=null,w=null,y=null,M=null,B=0,Z=0,j=new Map,ee=k=>{if(k===dn&&be)return be;let H=j.get(k);return H||(H=v(k),j.set(k,H)),H};ee(Le);let $=wr(),Q=Le,U="surface",be=null,N=null,J=H0,Pe=new Set,De=0,Ee=0,G=new Float32Array([0,0,0,0]),F=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),ue=k=>{let H=Y=>{k==="all"&&(Y.sceneBind=null),Y.scratchBind=null};for(let Y of j.values())H(Y);be&&H(be)},z=(k,H)=>e.createBindGroup({layout:k.layout,entries:[{binding:0,resource:o},{binding:1,resource:H},{binding:2,resource:P},{binding:3,resource:{buffer:i,offset:0,size:Dh}},{binding:4,resource:h},{binding:5,resource:m},{binding:6,resource:m},{binding:7,resource:w},...k.channels.map((Y,ve)=>({binding:8+ve,resource:Y.view??b[Y.spec.kind]}))]}),ie=(k,H)=>!R||!P||!w?null:H==="scratch"?M?(k.scratchBind||(k.scratchBind=z(k,M)),k.scratchBind):null:(k.sceneBind||(k.sceneBind=z(k,R)),k.sceneBind),re=(k,H)=>{y&&B===k&&Z===H||(y?.destroy(),y=e.createTexture({size:[k,H],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),M=y.createView(),B=k,Z=H,ue("scratch"))},de=()=>{for(let k of Z0($,N,J))ee(k.effect)};return{effects:T,language:"wgsl",current:()=>N?dn:Va($,Q),setEffect(k){let H=T.find(Y=>Y.name===k);H&&(N=null,$=O0(k,T),Q=k,U=Do(H)?"screen":"surface",de())},getFilterConfig:()=>Oo($),setFilterConfig(k){N=null,$=k0(k,T),Q=Va($,Q),U=$.screen===Q&&Q!==Le?"screen":"surface",de()},setScreenEffect(k){N=null,$=t5($,k,T),U="screen",Q=k===Le?Va($):$.screen,de()},setObjectEffect(k,H){N=null,$=n5($,k,H,T),U="surface",Q=H===Le?Va($):$.objects[k],de()},setAllObjectEffects(k){N=null,$=I0($,k,T),U="surface",Q=k===Le?Va($):k,de()},resetFilters(){N=null,$=wr(),Q=Le,U="surface",de()},isWaterPbrEnabled:()=>J,setWaterPbrEnabled(k){let H=!!k,Y=H!==J;if(J=H,de(),Y)for(let ve of Pe)ve(J)},onWaterPbrChange(k){return Pe.add(k),()=>{Pe.delete(k)}},setMouse(k,H,Y){G[0]=k,G[1]=H,G[2]=Y?1:0},setCamera(k,H,Y,ve,xe,me,Ze=0,He=1){F[0]=k[0],F[1]=k[1],F[2]=k[2],F[3]=H[0],F[4]=H[1],F[5]=H[2],F[6]=Y[0],F[7]=Y[1],F[8]=Y[2],F[9]=ve[0],F[10]=ve[1],F[11]=ve[2],F[12]=xe,F[13]=me,F[14]=Ze,F[15]=He},sourceOf:k=>(ja.find(H=>H.name===k)?.wgsl??ja[0].wgsl).trim(),async setCustomSource(k){let{specs:H,errors:Y}=Q0(k),ve=gm+(H.length?u(H).split(`
`).length:0),xe=g(H);e.pushErrorScope("validation");let me=e.createShaderModule({code:tc+(H.length?u(H)+`
`:"")+k+hm}),Ze=e.createRenderPipeline({layout:e.createPipelineLayout({bindGroupLayouts:[xe]}),vertex:{module:me,entryPoint:"vs"},fragment:{module:me,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),He=await e.popErrorScope(),Ie=(await me.getCompilationInfo()).messages.filter(E=>E.type==="error").map(E=>({line:Math.max(1,E.lineNum-ve),col:Math.max(1,E.linePos),message:E.message}));if(Ie.length)return Ie;if(He)return[{line:1,col:1,message:He.message}];let L={pipeline:Ze,layout:xe,channels:[],headerLines:ve,parseErrs:Y,sceneBind:null,scratchBind:null};return L.channels=H.map(E=>{let X={spec:E,view:null,load:Promise.resolve()};return X.load=J0(E).then(ne=>{X.view=p(ne),L.sceneBind=null,L.scratchBind=null}).catch(ne=>{X.error=ne.message,console.warn(ne.message)}),X}),be=L,N||(U==="screen"&&$.screen!==Le?N={kind:"screen"}:U==="surface"&&Q!==Le&&Q!==dn&&Object.values($.objects).includes(Q)?N={kind:"surface",replaceEffect:Q}:N={kind:"all"}),de(),await Promise.all(L.channels.map(E=>E.load)),[...Y.map(E=>({line:E.line,col:1,message:E.message,kind:"resource"})),...L.channels.filter(E=>E.error).map(E=>({line:E.spec.line,col:1,message:E.error,kind:"resource"}))]},setInputs(k,H,Y){R=k,P=H,w=Y,ue("all")},render(k,H,Y,ve,xe){De+=xe/1e3,Ee+=1;let me=Z0($,N,J);me.some(Ie=>Ie.target==="scratch"||Ie.source==="scratch")&&re(Y,ve);let Ze=r>>2;for(let Ie=0;Ie<me.length;Ie++){let L=Ie*Ze;l[L+0]=Y,l[L+1]=ve,l[L+2]=1,l[L+3]=De,l[L+4]=G[0],l[L+5]=G[1],l[L+6]=G[2],l[L+7]=0,l[L+8]=Ee,c[L+9]=me[Ie].waterPbrUniform,l[L+12]=F[0],l[L+13]=F[1],l[L+14]=F[2],l[L+15]=F[12],l[L+16]=F[3],l[L+17]=F[4],l[L+18]=F[5],l[L+19]=F[13],l[L+20]=F[6],l[L+21]=F[7],l[L+22]=F[8],c[L+23]=me[Ie].categoryMask>>>0,l[L+24]=F[9],l[L+25]=F[10],l[L+26]=F[11],c[L+27]=me[Ie].flags>>>0,l[L+28]=F[14],l[L+29]=F[15],l[L+30]=0,l[L+31]=0}e.queue.writeBuffer(i,0,s,0,me.length*r);let He=0;for(;He<me.length;){let Ie=me[He].target,L=Ie==="scratch"?M:H,E=k.beginRenderPass({colorAttachments:[{view:L,clearValue:{r:0,g:0,b:0,a:1},loadOp:me[He].loadOp,storeOp:"store"}]});for(;He<me.length&&me[He].target===Ie;){let X=ee(me[He].effect),ne=ie(X,me[He].source);ne&&(E.setPipeline(X.pipeline),E.setBindGroup(0,ne,[He*r]),E.draw(3)),He++}E.end()}}}}function nc(e,t,n){e.textContent=t?n:"",e.href=t??"",e.style.display=t?"":"none"}function Bo(e,t,n={}){e.replaceChildren();for(let r of t){let a=document.createElement("option");a.value=r.name,a.textContent=r.name,e.appendChild(a)}if(n.includeMixedOption){let r=document.createElement("option");r.value=dn,r.textContent="custom (mixed)",r.hidden=!0,r.disabled=!0,e.appendChild(r)}}function Fh(e){try{return s5(window.localStorage.getItem(ds),e)}catch{return null}}function Uh(e){try{U0(e)?window.localStorage.setItem(ds,i5(e)):window.localStorage.removeItem(ds)}catch{}}function Gh(){try{return window.localStorage.getItem(Ss)}catch{return null}}function Hh(e){try{e?window.localStorage.setItem(Ss,u5(!0)):window.localStorage.removeItem(Ss)}catch{}}function Bh(e,t,n){e.replaceChildren();let r=document.createElement("div");r.className="fx-panel-header";let a=document.createElement("span");a.className="fx-panel-title",a.textContent="Graphical Filters";let o=document.createElement("div");o.className="fx-panel-actions";let i=document.createElement("button");i.type="button",i.id="fx-reset-btn",i.className="fx-btn fx-btn-reset",i.textContent="reset all";let s=document.createElement("button");s.type="button",s.id="fx-close-btn",s.className="fx-btn fx-btn-close",s.textContent="\xD7",s.setAttribute("aria-label","Close filter panel"),o.append(i,s),r.append(a,o),e.appendChild(r);let l=document.createElement("section");l.className="fx-section",l.dataset.fxSection="screen";let c=document.createElement("div");c.className="fx-section-header";let f=document.createElement("span");f.className="fx-section-title",f.textContent="Screen Effect";let d=document.createElement("span");d.className="fx-section-hint",d.textContent="whole viewport",c.append(f,d);let h=document.createElement("div");h.className="fx-row",h.dataset.fxTarget="screen";let m=document.createElement("label");m.className="fx-label",m.htmlFor="fx-select-screen",m.textContent="Display";let S=document.createElement("div");S.className="fx-controls";let b=document.createElement("select");b.id="fx-select-screen",b.className="fx-select",Bo(b,t),S.appendChild(b),h.append(m,S),l.append(c,h),e.appendChild(l);let p=document.createElement("section");p.className="fx-section",p.dataset.fxSection="objects";let u=document.createElement("div");u.className="fx-section-header";let g=document.createElement("span");g.className="fx-section-title",g.textContent="Per-Object / Surface Effects";let x=document.createElement("span");x.className="fx-section-hint",x.textContent="by draw category",u.append(g,x);let v=document.createElement("div");v.className="fx-row fx-row-preset",v.dataset.fxTarget="all";let T=document.createElement("label");T.className="fx-label",T.htmlFor="fx-select-all",T.textContent="All Surfaces";let R=document.createElement("div");R.className="fx-controls";let P=document.createElement("select");P.id="fx-select-all",P.className="fx-select",Bo(P,n,{includeMixedOption:!0}),R.appendChild(P),v.append(T,R),p.append(u,v);let w=new Map,y=new Map,M;for(let B of q4){let Z=document.createElement("div");Z.className="fx-group",Z.dataset.fxGroup=B.id;let j=document.createElement("div");j.className="fx-group-label",j.textContent=B.label,Z.appendChild(j);for(let ee of Kt){if(ee.group!==B.id)continue;let $=document.createElement("div");$.className="fx-row",$.dataset.fxCategory=ee.id;let Q=document.createElement("label");Q.className="fx-label",Q.htmlFor=`fx-cat-${ee.id}`,Q.textContent=ee.label;let U=document.createElement("div");U.className="fx-controls";let be=document.createElement("select");if(be.id=`fx-cat-${ee.id}`,be.className="fx-select",be.dataset.fxCategory=ee.id,Bo(be,n),U.appendChild(be),$.append(Q,U),Z.appendChild($),w.set(ee.id,be),y.set(ee.id,$),ee.id==="liquids"){let N=document.createElement("div");N.className="fx-row-extras",N.dataset.fxCategoryExtras="liquids";let J=document.createElement("label");J.className="fx-toggle",M=document.createElement("input"),M.type="checkbox",M.id="fx-water-pbr";let Pe=document.createElement("span");Pe.textContent="Realtime PBR",J.append(M,Pe);let De=document.createElement("span");De.textContent="off = classic flat",N.append(J,De),Z.appendChild(N)}}p.appendChild(Z)}return e.appendChild(p),{root:e,resetBtn:i,closeBtn:s,screenSelect:b,screenRow:h,allSelect:P,allRow:v,catSelects:w,catRows:y,waterPbrCheckbox:M}}function xm(e,t){let n=document.querySelector("#pp-screen"),r=document.querySelector("#pp"),a=document.querySelector("#filters-btn"),o=document.querySelector("#filters-badge"),i=document.querySelector("#filter-panel"),s=document.querySelector("#src"),l=document.querySelector("#author"),c=document.querySelector("#license"),f=new Map;for(let y of t.effects)f.set(y.name,y);let d=J4(t.effects),h=e5(t.effects);n&&Bo(n,d),Bo(r,h,{includeMixedOption:!0});let m=i?Bh(i,d,h):null;function S(y){let M=f.get(y);nc(s,M?.src,"src"),nc(l,M?.authorUrl??(M?.author?"#":void 0),M?.author??""),nc(c,M?.licenseUrl??(M?.license?"#":void 0),M?.license??"")}function b(y,M){if(y){if(!Array.from(y.options).some(B=>B.value===M)){let B=document.createElement("option");B.value=M,B.textContent=M,B.hidden=!0,y.appendChild(B)}y.value=M}}function p(y,M){let B=o5(new URLSearchParams(location.search),y,t.effects);c5(B,M);let Z=B.toString();history.replaceState(null,"",location.pathname+(Z?`?${Z}`:"")+location.hash)}function u(y={}){let M=t.getFilterConfig(),B=t.isWaterPbrEnabled(),Z=D0(M,t.effects),ee=F0(M)+(B&&M.objects.liquids===Le?1:0),$=U0(M)||B;if(b(n,M.screen),b(r,Z),m){b(m.screenSelect,M.screen),m.screenRow.classList.toggle("is-active",M.screen!==Le),b(m.allSelect,Z),m.allRow.classList.toggle("is-active",Z!==Le);for(let Q of Kt){let U=M.objects[Q.id];b(m.catSelects.get(Q.id)??null,U);let be=U!==Le||Q.id==="liquids"&&B;m.catRows.get(Q.id)?.classList.toggle("is-active",be)}m.waterPbrCheckbox.checked=B,m.resetBtn.disabled=!$}a&&a.classList.toggle("has-active",ee>0),o&&(ee>0?(o.textContent=String(ee),o.hidden=!1):(o.textContent="0",o.hidden=!0)),S(t.current()),y.persist&&(Uh(M),Hh(B)),y.updateUrl&&p(M,B),y.notifyEditor&&window.dispatchEvent(new CustomEvent("pp-filter-change",{detail:{effect:t.current()}}))}let g=r5(location.search)?a5(location.search,t.effects):Fh(t.effects)??wr();t.setFilterConfig(g),t.setWaterPbrEnabled(f5(location.search,Gh())),u(),t.onWaterPbrChange?.(()=>{u({persist:!0,updateUrl:!0})}),n?.addEventListener("change",()=>{t.setScreenEffect(n.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),r.addEventListener("change",()=>{r.value!==dn&&(t.setAllObjectEffects(r.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});function x(y){!m||!a||(m.root.hidden=!y,a.setAttribute("aria-expanded",y?"true":"false"),a.classList.toggle("is-open",y))}if(a?.addEventListener("click",()=>{m&&x(m.root.hidden)}),m){m.closeBtn.addEventListener("click",()=>{x(!1),e.focus()}),m.resetBtn.addEventListener("click",()=>{t.resetFilters(),t.setWaterPbrEnabled(!1),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.screenSelect.addEventListener("change",()=>{t.setScreenEffect(m.screenSelect.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.allSelect.addEventListener("change",()=>{m.allSelect.value!==dn&&(t.setAllObjectEffects(m.allSelect.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});for(let y of Kt){let M=m.catSelects.get(y.id);M.addEventListener("change",()=>{t.setObjectEffect(y.id,M.value),u({persist:!0,updateUrl:!0,notifyEditor:!0}),e.focus()})}m.waterPbrCheckbox.addEventListener("change",()=>{t.setWaterPbrEnabled(m.waterPbrCheckbox.checked),u({persist:!0,updateUrl:!0})}),m.root.addEventListener("keydown",y=>{y.code==="Escape"&&(x(!1),e.focus()),y.stopPropagation()}),e.addEventListener("mousedown",()=>{m.root.hidden||x(!1)})}document.querySelector("#toolbar")?.addEventListener("keydown",y=>{let M=y.target;M&&(M.tagName==="SELECT"||M.tagName==="BUTTON"||M.tagName==="INPUT")&&y.stopPropagation()}),e.style.touchAction="none";let T=()=>Math.min(window.devicePixelRatio,2),R=!1,P=y=>{let M=e.getBoundingClientRect();t.setMouse((y.clientX-M.left)*T(),(y.clientY-M.top)*T(),R)},w=y=>{R=!1,P(y)};e.addEventListener("pointermove",P),e.addEventListener("pointerdown",y=>{R=!0;try{e.setPointerCapture(y.pointerId)}catch{}P(y)}),e.addEventListener("pointerup",w),e.addEventListener("pointercancel",w)}var Zh="https://esm.sh/codemirror@6.0.1",Wh="https://esm.sh/@codemirror/lint@6";async function Vh(e){let t=new CompressionStream("deflate"),n=t.writable.getWriter();n.write(new TextEncoder().encode(e)),n.close();let r=new Uint8Array(await new Response(t.readable).arrayBuffer()),a="";for(let o of r)a+=String.fromCharCode(o);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}async function zh(e){let t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),n=new Uint8Array(t.length);for(let o=0;o<t.length;o++)n[o]=t.charCodeAt(o);let r=new DecompressionStream("deflate"),a=r.writable.getWriter();return a.write(n),a.close(),new Response(r.readable).text()}async function Kh(e,t,n){try{let r=await import(Zh),a=null;try{a=await import(Wh)}catch(d){console.warn("CodeMirror lint addon unavailable",d)}let{EditorView:o,basicSetup:i}=r,s,l=o.updateListener.of(d=>{d.docChanged&&n(s.state.doc.toString())}),c=o.theme({"&":{height:"100%",fontSize:"12px",color:"#e6e6e6",backgroundColor:"#1e1e1e"},".cm-content":{caretColor:"#fff"},".cm-cursor":{borderLeftColor:"#fff"},".cm-scroller":{overflow:"auto",fontFamily:"monospace",lineHeight:"1.5"},".cm-gutters":{backgroundColor:"#181818",color:"#7a7a7a",border:"none"},".cm-activeLine":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-activeLineGutter":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-tooltip":{maxWidth:"90%",whiteSpace:"pre-wrap",wordBreak:"break-word"}},{dark:!0}),f=[i,c,l];try{s=new o({doc:t,extensions:a?[...f,a.lintGutter()]:f,parent:e})}catch(d){console.warn("lint extension incompatible; editor without inline markers",d),a=null,e.replaceChildren(),s=new o({doc:t,extensions:f,parent:e})}return{getText:()=>s.state.doc.toString(),setText:d=>s.dispatch({changes:{from:0,to:s.state.doc.length,insert:d}}),setErrors:d=>{if(a)try{let h=d.map(m=>{let S=Math.min(Math.max(1,m.line),s.state.doc.lines),b=s.state.doc.line(S);return{from:Math.min(b.from+Math.max(0,m.col-1),b.to),to:b.to,severity:"error",message:m.message}});s.dispatch(a.setDiagnostics(s.state,h))}catch(h){console.warn("lint dispatch failed",h)}}}}catch(r){console.warn("CodeMirror failed to load; using a plain textarea",r);let a=document.createElement("textarea");return a.spellcheck=!1,a.value=t,a.style.cssText="width:100%;height:100%;box-sizing:border-box;resize:none;border:0;outline:0;background:#1e1e1e;color:#e6e6e6;font:12px/1.5 monospace;padding:8px",a.addEventListener("input",()=>n(a.value)),a.addEventListener("keydown",o=>{if(o.key!=="Tab")return;o.preventDefault();let i=a.selectionStart,s=a.selectionEnd;a.value=a.value.slice(0,i)+"  "+a.value.slice(s),a.selectionStart=a.selectionEnd=i+2,n(a.value)}),e.appendChild(a),{getText:()=>a.value,setText:o=>{a.value=o},setErrors:()=>{}}}}function vm(e,t){let n=document.querySelector("#editbtn"),r=document.querySelector("#editor-host"),a=document.querySelector("#savebtn"),o=document.querySelector("#editor-status"),i=document.querySelector("#editor-errors"),s=document.querySelector("#splitter"),l=document.querySelector("#stage"),c=document.querySelector("#pp");if(!n||!r||!a||!o||!i||!s||!l||!c)return;let f=document.querySelector("#pausebtn");f?.addEventListener("click",()=>{let y=window.__game;if(!y)return;let M=y.togglePause();f.textContent=M?"resume":"pause",f.classList.toggle("paused",M)});let d=null,h=!1,m=0,S=y=>{d?.setErrors(y),y.length?(o.textContent=`${y.length} error${y.length>1?"s":""}`,o.style.color="#f66",i.textContent=y.map(M=>`line ${M.line}: ${M.message}`).join(`

`),i.hidden=!1):(o.textContent="compiled \u2713",o.style.color="#8c8",i.textContent="",i.hidden=!0)},b=async y=>S(await t.setCustomSource(y)),p=y=>{h||(clearTimeout(m),m=window.setTimeout(()=>void b(y),300))},u=y=>{d&&(h=!0,d.setText(y),h=!1)},g=!1,x=()=>{g||(g=!0,requestAnimationFrame(()=>{g=!1,dispatchEvent(new Event("resize"))}))},v=async y=>{document.body.classList.add("editing"),n.textContent="close editor",e.style.flexBasis=Math.round(l.clientWidth*2/3)+"px";let M=y??t.sourceOf(t.current());d?u(M):d=await Kh(r,M,p),x(),y!==void 0?await b(y):(o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc",i.hidden=!0)},T=()=>{document.body.classList.remove("editing"),n.textContent="edit",e.style.flexBasis="",x()};n.addEventListener("click",()=>{document.body.classList.contains("editing")?T():v()});let R=!1;s.addEventListener("pointerdown",y=>{R=!0,s.setPointerCapture(y.pointerId),y.preventDefault()}),s.addEventListener("pointermove",y=>{if(!R)return;let M=l.getBoundingClientRect(),B=Math.max(220,Math.min(M.width-220,y.clientX-M.left));e.style.flexBasis=B+"px",x()});let P=y=>{if(R){R=!1;try{s.releasePointerCapture(y.pointerId)}catch{}x()}};s.addEventListener("pointerup",P),s.addEventListener("pointercancel",P),window.addEventListener("pp-filter-change",()=>{document.body.classList.contains("editing")&&(u(t.sourceOf(t.current())),S([]),o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc")}),a.addEventListener("click",async()=>{if(!d)return;let y="post="+await Vh(d.getText()),M=new URLSearchParams(location.search);M.delete("pp"),M.delete("screen"),M.delete("obj");let B=M.toString();history.replaceState(null,"",location.pathname+(B?`?${B}`:"")+"#"+y);try{await navigator.clipboard.writeText(location.href),o.textContent="URL copied to clipboard",o.style.color="#8c8"}catch{o.textContent="URL is in the address bar (clipboard blocked)",o.style.color="#8c8"}});let w=/(?:^|[#&])post=([^&]+)/.exec(location.hash);w&&zh(w[1]).then(y=>v(y)).catch(y=>console.warn("bad #post= payload",y))}function _m(e){return!navigator.gpu||/webgpu|adapter|requestdevice|gpuadapter/i.test(String(e))}function ym(e){let t=new URLSearchParams(location.search).get("pp"),n=t!==null?`${e}?pp=${encodeURIComponent(t)}`:e;document.body.innerHTML=`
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
    </div>`}var Pm="./doom1.wad";async function jh(){let e=document.querySelector("#screen"),t=await fetch(Pm);if(!t.ok)throw new Error(`${Pm}: ${t.status}`);let n=new Jo(await t.arrayBuffer()),r=await N5(e,n,{postProcessFactory:bm});xm(e,r.postProcess),vm(e,r.postProcess),await b5(e,n,r)}jh().catch(e=>{if(_m(e)){ym("./index-postprocess-webgl2.html");return}document.body.innerHTML=`<pre style="color:#f44;padding:1rem;white-space:pre-wrap">${e}

${e.stack??""}</pre>`,console.error(e)});
