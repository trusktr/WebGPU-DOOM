function Ti(e){if(!(e instanceof ArrayBuffer))throw new Error("WAD data must be an ArrayBuffer");if(e.byteLength<12)throw new Error(`WAD file is too small (${e.byteLength} bytes)`);if(e.byteLength>134217728)throw new Error(`WAD file exceeds ${134217728/(1024*1024)|0} MB limit`);let t=new Uint8Array(e),n=String.fromCharCode(t[0],t[1],t[2],t[3]);if(n!=="IWAD"&&n!=="PWAD")throw new Error(`not a WAD (expected IWAD or PWAD header, got "${n.replace(/[^\x20-\x7e]/g,"?")}")`);let r=new DataView(e),a=r.getInt32(4,!0),o=r.getInt32(8,!0);if(a<0||a>65536)throw new Error(`invalid WAD lump count (${a})`);if(o<12||o+a*16>e.byteLength)throw new Error(`invalid WAD directory offset (${o} for ${a} lumps in ${e.byteLength} bytes)`);return{magic:n,numLumps:a,dirOfs:o}}var ir=class e{magic;byteLength;lumps=[];sources=[];index=new Map;constructor(t,n=[]){let r=Ti(t);this.magic=r.magic;let a=t.byteLength;this.appendBuffer(t,r);for(let o of n){let i=Ti(o);if(a+=o.byteLength,a>134217728)throw new Error(`combined WAD size exceeds ${134217728/(1024*1024)|0} MB limit`);this.appendBuffer(o,i)}this.byteLength=a}static compose(t,n=[]){return new e(t,n)}appendBuffer(t,n){let r=this.sources.length,a=new Uint8Array(t);this.sources.push(a);let o=new DataView(t);for(let i=0;i<n.numLumps;i++){let s=n.dirOfs+i*16,l=o.getInt32(s,!0),c=o.getInt32(s+4,!0);if(c<0||c>0&&(l<0||l+c>t.byteLength))throw new Error(`WAD lump #${i} out of bounds (pos=${l}, size=${c}, file=${t.byteLength})`);let u="";for(let h=0;h<8;h++){let m=a[s+8+h];if(m===0)break;u+=String.fromCharCode(m)}u=u.toUpperCase();let f=this.lumps.length;this.lumps.push({name:u,pos:l,size:c,sourceIndex:r}),this.index.set(u,f)}}fingerprint=null;contentFingerprint(){if(this.fingerprint!==null)return this.fingerprint;let t=-2128831035,n=-1756908916,r=o=>{t=Math.imul(t^o,16777619);let i=Math.imul(o,3432918353);i=i<<15|i>>>17,i=Math.imul(i,461845907),n^=i,n=n<<13|n>>>19,n=Math.imul(n,5)+3864292196|0};for(let o of this.sources){r(o.byteLength);let i=o.byteLength>>>2,s=new DataView(o.buffer,o.byteOffset,o.byteLength);for(let c=0;c<i;c++)r(s.getUint32(c*4,!0));let l=0;for(let c=i*4;c<o.byteLength;c++)l=l<<8|o[c];r(l)}let a=o=>(o>>>0).toString(16).padStart(8,"0");return this.fingerprint=a(t)+a(n),this.fingerprint}checkNumForName(t){let n=this.index.get(t.toUpperCase());return n===void 0?-1:n}getNumForName(t){let n=this.checkNumForName(t);if(n<0)throw new Error(`W_GetNumForName: ${t} not found`);return n}lumpNum(t){let n=this.lumps[t];if(!n)throw new Error(`W_CacheLumpNum: ${t} out of range`);return this.sources[n.sourceIndex].subarray(n.pos,n.pos+n.size)}lump(t){return this.lumpNum(this.getNumForName(t))}};function Ca(e){return e.checkNumForName("MAP01")>=0?"commercial":e.checkNumForName("E4M1")>=0?"retail":e.checkNumForName("E2M1")>=0||e.checkNumForName("E3M1")>=0?"registered":"shareware"}function Mi(e){let t=[];for(let n=1;n<=4;n++)e.checkNumForName(`E${n}M1`)>=0&&t.push(n);return t}var Q5=["PLAYPAL","COLORMAP","PNAMES","TEXTURE1","S_START","S_END"];function hu(e){let t=Ca(e);if(t==="commercial"&&e.checkNumForName("E1M1")<0)return{ok:!1,reason:"DOOM II (MAP01) IWADs are not yet supported \u2014 please load DOOM / The Ultimate DOOM (DOOM.WAD) or Freedoom: Phase 1 (freedoom1.wad)."};for(let n of Q5)if(e.checkNumForName(n)<0)return{ok:!1,reason:`WAD is missing required lump "${n}".`};return Mi(e).length===0?{ok:!1,reason:"WAD contains no Doom 1 episode maps (expected E1M1..E4M9)."}:{ok:!0,gameMode:t}}var J5=4196020;function Tr(e,t={}){let n=t.source??"bundled",r=t.fileName??"doom1.wad",a=t.pwadNames?[...t.pwadNames]:[],o=Ca(e),i=Mi(e),s=e.checkNumForName("FREEDOOM")>=0,l,c;s&&o==="retail"?(l="Freedoom: Phase 1",c="Freedoom 1"):o==="retail"?(l="The Ultimate DOOM",c="Ultimate DOOM"):o==="registered"?(l="DOOM Registered",c="DOOM (Ep 1-3)"):o==="commercial"?(l="DOOM II",c="DOOM II"):(l=e.byteLength===J5?"DOOM Shareware v1.9":"DOOM Shareware",c="Shareware");let u=a.length>0?` + ${a.join(", ")}`:"",f=`${l} (${r}${u})`;a.length>0&&(c=`${c} +${a.length} PWAD`);let h=n==="bundled"&&a.length===0?"":`${o}:${e.contentFingerprint()}`;return{source:n,fileName:r,gameMode:o,episodes:i,byteLength:e.byteLength,isFreedoom:s,pwadNames:a,title:f,shortLabel:c,saveScopeKey:h}}var Su=["Gamma correction OFF","Gamma correction level 1","Gamma correction level 2","Gamma correction level 3","Gamma correction level 4"],e6=[new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255]),new Uint8Array([2,4,5,7,8,10,11,12,14,15,16,18,19,20,21,23,24,25,26,27,29,30,31,32,33,34,36,37,38,39,40,41,42,44,45,46,47,48,49,50,51,52,54,55,56,57,58,59,60,61,62,63,64,65,66,67,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,163,164,165,166,167,168,169,170,171,172,173,174,175,175,176,177,178,179,180,181,182,183,184,185,186,186,187,188,189,190,191,192,193,194,195,196,196,197,198,199,200,201,202,203,204,205,205,206,207,208,209,210,211,212,213,214,214,215,216,217,218,219,220,221,222,222,223,224,225,226,227,228,229,230,230,231,232,233,234,235,236,237,237,238,239,240,241,242,243,244,245,245,246,247,248,249,250,251,252,252,253,254,255]),new Uint8Array([4,7,9,11,13,15,17,19,21,22,24,26,27,29,30,32,33,35,36,38,39,40,42,43,45,46,47,48,50,51,52,54,55,56,57,59,60,61,62,63,65,66,67,68,69,70,72,73,74,75,76,77,78,79,80,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,133,134,135,136,137,138,139,140,141,142,143,144,144,145,146,147,148,149,150,151,152,153,153,154,155,156,157,158,159,160,160,161,162,163,164,165,166,166,167,168,169,170,171,172,172,173,174,175,176,177,178,178,179,180,181,182,183,183,184,185,186,187,188,188,189,190,191,192,193,193,194,195,196,197,197,198,199,200,201,201,202,203,204,205,206,206,207,208,209,210,210,211,212,213,213,214,215,216,217,217,218,219,220,221,221,222,223,224,224,225,226,227,228,228,229,230,231,231,232,233,234,235,235,236,237,238,238,239,240,241,241,242,243,244,244,245,246,247,247,248,249,250,251,251,252,253,254,254,255]),new Uint8Array([8,12,16,19,22,24,27,29,31,34,36,38,40,41,43,45,47,49,50,52,53,55,57,58,60,61,63,64,65,67,68,70,71,72,74,75,76,77,79,80,81,82,84,85,86,87,88,90,91,92,93,94,95,96,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,160,160,161,162,163,164,165,165,166,167,168,169,169,170,171,172,173,173,174,175,176,176,177,178,179,180,180,181,182,183,183,184,185,186,186,187,188,189,189,190,191,192,192,193,194,195,195,196,197,197,198,199,200,200,201,202,202,203,204,205,205,206,207,207,208,209,210,210,211,212,212,213,214,214,215,216,216,217,218,219,219,220,221,221,222,223,223,224,225,225,226,227,227,228,229,229,230,231,231,232,233,233,234,235,235,236,237,237,238,238,239,240,240,241,242,242,243,244,244,245,246,246,247,247,248,249,249,250,251,251,252,253,253,254,254,255]),new Uint8Array([16,23,28,32,36,39,42,45,48,50,53,55,57,60,62,64,66,68,69,71,73,75,76,78,80,81,83,84,86,87,89,90,92,93,94,96,97,98,100,101,102,103,105,106,107,108,109,110,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,128,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,143,144,145,146,147,148,149,150,150,151,152,153,154,155,155,156,157,158,159,159,160,161,162,163,163,164,165,166,166,167,168,169,169,170,171,172,172,173,174,175,175,176,177,177,178,179,180,180,181,182,182,183,184,184,185,186,187,187,188,189,189,190,191,191,192,193,193,194,195,195,196,196,197,198,198,199,200,200,201,202,202,203,203,204,205,205,206,207,207,208,208,209,210,210,211,211,212,213,213,214,214,215,216,216,217,217,218,219,219,220,220,221,221,222,223,223,224,224,225,225,226,227,227,228,228,229,229,230,230,231,232,232,233,233,234,234,235,235,236,236,237,237,238,239,239,240,240,241,241,242,242,243,243,244,244,245,245,246,246,247,247,248,248,249,249,250,250,251,251,252,252,253,254,254,255,255])];function t6(e,t=0,n=14){let r=Math.min(n,Math.floor(e.length/768)),a=Math.max(0,Math.min(4,Math.round(t))),o=e6[a],i=new Uint8Array(r*256*4);for(let s=0;s<r*256;s++)i[s*4+0]=o[e[s*3+0]],i[s*4+1]=o[e[s*3+1]],i[s*4+2]=o[e[s*3+2]],i[s*4+3]=255;return i}function gu(e,t){let n=t.lump("PLAYPAL"),r=t.lump("COLORMAP");if(n.length<14*256*3)throw new Error(`PLAYPAL too small: ${n.length}`);if(r.length<34*256)throw new Error(`COLORMAP too small: ${r.length}`);let a=e.createTexture({label:"PLAYPAL",size:[256,14],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});function o(s){let l=t6(n,s,14);e.queue.writeTexture({texture:a},l,{bytesPerRow:256*4,rowsPerImage:14},[256,14])}o(0);let i=e.createTexture({label:"COLORMAP",size:[256,34],format:"r8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:i},r.subarray(0,34*256),{bytesPerRow:256,rowsPerImage:34},[256,34]),{paletteTex:a,colormapTex:i,setGamma:o}}function Na(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getInt16(0,!0),r=t.getInt16(2,!0),a=t.getInt16(4,!0),o=t.getInt16(6,!0);if(n<=0||r<=0||n>4096||r>4096)throw new Error(`bad patch dimensions ${n}x${r}`);let i=new Uint8Array(n*r*2);for(let s=0;s<n;s++){let l=t.getUint32(8+s*4,!0);if(l>=e.length)throw new Error(`patch column ${s} offset out of range`);for(;;){let c=e[l++];if(c===255)break;let u=e[l++];l++;for(let f=0;f<u;f++){let h=c+f;if(h>=0&&h<r){let m=(h*n+s)*2;i[m+0]=e[l+f],i[m+1]=255}}l+=u,l++}}return{width:n,height:r,data:i,leftOffset:a,topOffset:o}}function bu(e){let n=new Uint8Array(8192),r=Math.min(4096,e.length);for(let a=0;a<r;a++)n[a*2+0]=e[a],n[a*2+1]=255;return{width:64,height:64,data:n,leftOffset:0,topOffset:0}}function ul(e,t){let n="";for(let r=0;r<8;r++){let a=e[t+r];if(a===0)break;n+=String.fromCharCode(a)}return n.toUpperCase()}function n6(e){let t=e.lump("PNAMES"),r=new DataView(t.buffer,t.byteOffset,t.byteLength).getInt32(0,!0),a=[];for(let o=0;o<r;o++)a.push(ul(t,4+o*8));return a}function xu(e,t,n,r){if(e.checkNumForName(t)<0)return;let a=e.lump(t),o=new DataView(a.buffer,a.byteOffset,a.byteLength),i=o.getInt32(0,!0);for(let s=0;s<i;s++){let l=o.getInt32(4+s*4,!0),c=ul(a,l),u=o.getInt16(l+12,!0),f=o.getInt16(l+14,!0),h=o.getInt16(l+20,!0);if(u<=0||f<=0)continue;let m=new Uint8Array(u*f*2);for(let x=0;x<h;x++){let S=l+22+x*10,d=o.getInt16(S,!0),g=o.getInt16(S+2,!0),v=o.getInt16(S+4,!0),p=n[v];if(p===void 0)continue;let w=e.checkNumForName(p);if(w<0)continue;let C;try{C=Na(e.lumpNum(w))}catch{continue}for(let R=0;R<C.height;R++){let y=g+R;if(!(y<0||y>=f))for(let A=0;A<C.width;A++){let E=d+A;if(E<0||E>=u)continue;let Z=(R*C.width+A)*2;if(C.data[Z+1]===0)continue;let j=(y*u+E)*2;m[j+0]=C.data[Z+0],m[j+1]=255}}}let b=!1;for(let x=1;x<m.length;x+=2)if(m[x]===0){b=!0;break}r.set(c,{name:c,width:u,height:f,data:m,masked:b,leftOffset:0,topOffset:0,category:"walls"})}}function Ei(e){let t=n6(e),n=new Map;return xu(e,"TEXTURE1",t,n),xu(e,"TEXTURE2",t,n),n}function Li(e){let t=new Map;for(let n of["TEXTURE1","TEXTURE2"]){if(e.checkNumForName(n)<0)continue;let r=e.lump(n),a=new DataView(r.buffer,r.byteOffset,r.byteLength),o=a.getInt32(0,!0);for(let i=0;i<o;i++){let s=a.getInt32(4+i*4,!0),l=ul(r,s),c=a.getInt16(s+14,!0);c>0&&t.set(l,c)}}return t}function vu(e,t){let n=1,r=1;for(let c of t)n=Math.max(n,c.width),r=Math.max(r,c.height);let a=e.limits.maxTextureArrayLayers;if(t.length>a)throw new Error(`${t.length} textures exceeds maxTextureArrayLayers (${a})`);let o=e.createTexture({label:"doom-textures",size:[n,r,t.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),i=new Map,s=new Float32Array(t.length*4);for(let c=0;c<t.length;c++){let u=t[c];i.set(u.name,c),s[c*4+0]=u.width,s[c*4+1]=u.height,s[c*4+2]=u.leftOffset,s[c*4+3]=u.topOffset,e.queue.writeTexture({texture:o,origin:[0,0,c]},u.data,{bytesPerRow:u.width*2,rowsPerImage:u.height},[u.width,u.height,1])}let l=e.createBuffer({label:"texture-sizes",size:Math.max(16,s.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(l,0,s),{texture:o,sizes:l,layerOf:i,layerCount:t.length}}var F={MF_SPECIAL:1,MF_SOLID:2,MF_SHOOTABLE:4,MF_NOSECTOR:8,MF_NOBLOCKMAP:16,MF_AMBUSH:32,MF_JUSTHIT:64,MF_JUSTATTACKED:128,MF_SPAWNCEILING:256,MF_NOGRAVITY:512,MF_DROPOFF:1024,MF_PICKUP:2048,MF_NOCLIP:4096,MF_SLIDE:8192,MF_FLOAT:16384,MF_TELEPORT:32768,MF_MISSILE:65536,MF_DROPPED:131072,MF_SHADOW:262144,MF_NOBLOOD:524288,MF_CORPSE:1048576,MF_INFLOAT:2097152,MF_COUNTKILL:4194304,MF_COUNTITEM:8388608,MF_SKULLFLY:16777216,MF_NOTDMATCH:33554432,MF_TRANSLATION:201326592,MF_TRANSSHIFT:26},Bn=["TROO","SHTG","PUNG","PISG","PISF","SHTF","SHT2","CHGG","CHGF","MISG","MISF","SAWG","PLSG","PLSF","BFGG","BFGF","BLUD","PUFF","BAL1","BAL2","PLSS","PLSE","MISL","BFS1","BFE1","BFE2","TFOG","IFOG","PLAY","POSS","SPOS","VILE","FIRE","FATB","FBXP","SKEL","MANF","FATT","CPOS","SARG","HEAD","BAL7","BOSS","BOS2","SKUL","SPID","BSPI","APLS","APBX","CYBR","PAIN","SSWV","KEEN","BBRN","BOSF","ARM1","ARM2","BAR1","BEXP","FCAN","BON1","BON2","BKEY","RKEY","YKEY","BSKU","RSKU","YSKU","STIM","MEDI","SOUL","PINV","PSTR","PINS","MEGA","SUIT","PMAP","PVIS","CLIP","AMMO","ROCK","BROK","CELL","CELP","SHEL","SBOX","BPAK","BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2","COLU","SMT2","GOR1","POL2","POL5","POL4","POL3","POL1","POL6","GOR2","GOR3","GOR4","GOR5","SMIT","COL1","COL2","COL3","COL4","CAND","CBRA","COL6","TRE1","TRE2","ELEC","CEYE","FSKU","COL5","TBLU","TGRN","TRED","SMBT","SMGT","SMRT","HDB1","HDB2","HDB3","HDB4","HDB5","HDB6","POB1","POB2","BRS1","TLMP","TLP2"],gt=[{sprite:0,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:1,frame:4,fullbright:!1,tics:0,action:"A_Light0",nextState:0},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:2},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:3},{sprite:2,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:4},{sprite:2,frame:1,fullbright:!1,tics:4,action:null,nextState:6},{sprite:2,frame:2,fullbright:!1,tics:4,action:"A_Punch",nextState:7},{sprite:2,frame:3,fullbright:!1,tics:5,action:null,nextState:8},{sprite:2,frame:2,fullbright:!1,tics:4,action:null,nextState:9},{sprite:2,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:2},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:10},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:11},{sprite:3,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:12},{sprite:3,frame:0,fullbright:!1,tics:4,action:null,nextState:14},{sprite:3,frame:1,fullbright:!1,tics:6,action:"A_FirePistol",nextState:15},{sprite:3,frame:2,fullbright:!1,tics:4,action:null,nextState:16},{sprite:3,frame:1,fullbright:!1,tics:5,action:"A_ReFire",nextState:10},{sprite:4,frame:0,fullbright:!0,tics:7,action:"A_Light1",nextState:1},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:18},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:19},{sprite:1,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:20},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:22},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun",nextState:23},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:24},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:25},{sprite:1,frame:3,fullbright:!1,tics:4,action:null,nextState:26},{sprite:1,frame:2,fullbright:!1,tics:5,action:null,nextState:27},{sprite:1,frame:1,fullbright:!1,tics:5,action:null,nextState:28},{sprite:1,frame:0,fullbright:!1,tics:3,action:null,nextState:29},{sprite:1,frame:0,fullbright:!1,tics:7,action:"A_ReFire",nextState:18},{sprite:5,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:31},{sprite:5,frame:1,fullbright:!0,tics:3,action:"A_Light2",nextState:1},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:32},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:33},{sprite:6,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:34},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:36},{sprite:6,frame:0,fullbright:!1,tics:7,action:"A_FireShotgun2",nextState:37},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:38},{sprite:6,frame:2,fullbright:!1,tics:7,action:"A_CheckReload",nextState:39},{sprite:6,frame:3,fullbright:!1,tics:7,action:"A_OpenShotgun2",nextState:40},{sprite:6,frame:4,fullbright:!1,tics:7,action:null,nextState:41},{sprite:6,frame:5,fullbright:!1,tics:7,action:"A_LoadShotgun2",nextState:42},{sprite:6,frame:6,fullbright:!1,tics:6,action:null,nextState:43},{sprite:6,frame:7,fullbright:!1,tics:6,action:"A_CloseShotgun2",nextState:44},{sprite:6,frame:0,fullbright:!1,tics:5,action:"A_ReFire",nextState:32},{sprite:6,frame:1,fullbright:!1,tics:7,action:null,nextState:46},{sprite:6,frame:0,fullbright:!1,tics:3,action:null,nextState:33},{sprite:6,frame:8,fullbright:!0,tics:5,action:"A_Light1",nextState:48},{sprite:6,frame:9,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:49},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:50},{sprite:7,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:51},{sprite:7,frame:0,fullbright:!1,tics:4,action:"A_FireCGun",nextState:53},{sprite:7,frame:1,fullbright:!1,tics:4,action:"A_FireCGun",nextState:54},{sprite:7,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:49},{sprite:8,frame:0,fullbright:!0,tics:5,action:"A_Light1",nextState:1},{sprite:8,frame:1,fullbright:!0,tics:5,action:"A_Light2",nextState:1},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:57},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:58},{sprite:9,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:59},{sprite:9,frame:1,fullbright:!1,tics:8,action:"A_GunFlash",nextState:61},{sprite:9,frame:1,fullbright:!1,tics:12,action:"A_FireMissile",nextState:62},{sprite:9,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:57},{sprite:10,frame:0,fullbright:!0,tics:3,action:"A_Light1",nextState:64},{sprite:10,frame:1,fullbright:!0,tics:4,action:null,nextState:65},{sprite:10,frame:2,fullbright:!0,tics:4,action:"A_Light2",nextState:66},{sprite:10,frame:3,fullbright:!0,tics:4,action:"A_Light2",nextState:1},{sprite:11,frame:2,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:68},{sprite:11,frame:3,fullbright:!1,tics:4,action:"A_WeaponReady",nextState:67},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Lower",nextState:69},{sprite:11,frame:2,fullbright:!1,tics:1,action:"A_Raise",nextState:70},{sprite:11,frame:0,fullbright:!1,tics:4,action:"A_Saw",nextState:72},{sprite:11,frame:1,fullbright:!1,tics:4,action:"A_Saw",nextState:73},{sprite:11,frame:1,fullbright:!1,tics:0,action:"A_ReFire",nextState:67},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:74},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:75},{sprite:12,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:76},{sprite:12,frame:0,fullbright:!1,tics:3,action:"A_FirePlasma",nextState:78},{sprite:12,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:74},{sprite:13,frame:0,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:13,frame:1,fullbright:!0,tics:4,action:"A_Light1",nextState:1},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_WeaponReady",nextState:81},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Lower",nextState:82},{sprite:14,frame:0,fullbright:!1,tics:1,action:"A_Raise",nextState:83},{sprite:14,frame:0,fullbright:!1,tics:20,action:"A_BFGsound",nextState:85},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_GunFlash",nextState:86},{sprite:14,frame:1,fullbright:!1,tics:10,action:"A_FireBFG",nextState:87},{sprite:14,frame:1,fullbright:!1,tics:20,action:"A_ReFire",nextState:81},{sprite:15,frame:0,fullbright:!0,tics:11,action:"A_Light1",nextState:89},{sprite:15,frame:1,fullbright:!0,tics:6,action:"A_Light2",nextState:1},{sprite:16,frame:2,fullbright:!1,tics:8,action:null,nextState:91},{sprite:16,frame:1,fullbright:!1,tics:8,action:null,nextState:92},{sprite:16,frame:0,fullbright:!1,tics:8,action:null,nextState:0},{sprite:17,frame:0,fullbright:!0,tics:4,action:null,nextState:94},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:95},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:96},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:18,frame:0,fullbright:!0,tics:4,action:null,nextState:98},{sprite:18,frame:1,fullbright:!0,tics:4,action:null,nextState:97},{sprite:18,frame:2,fullbright:!0,tics:6,action:null,nextState:100},{sprite:18,frame:3,fullbright:!0,tics:6,action:null,nextState:101},{sprite:18,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:19,frame:0,fullbright:!0,tics:4,action:null,nextState:103},{sprite:19,frame:1,fullbright:!0,tics:4,action:null,nextState:102},{sprite:19,frame:2,fullbright:!0,tics:6,action:null,nextState:105},{sprite:19,frame:3,fullbright:!0,tics:6,action:null,nextState:106},{sprite:19,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:20,frame:0,fullbright:!0,tics:6,action:null,nextState:108},{sprite:20,frame:1,fullbright:!0,tics:6,action:null,nextState:107},{sprite:21,frame:0,fullbright:!0,tics:4,action:null,nextState:110},{sprite:21,frame:1,fullbright:!0,tics:4,action:null,nextState:111},{sprite:21,frame:2,fullbright:!0,tics:4,action:null,nextState:112},{sprite:21,frame:3,fullbright:!0,tics:4,action:null,nextState:113},{sprite:21,frame:4,fullbright:!0,tics:4,action:null,nextState:0},{sprite:22,frame:0,fullbright:!0,tics:1,action:null,nextState:114},{sprite:23,frame:0,fullbright:!0,tics:4,action:null,nextState:116},{sprite:23,frame:1,fullbright:!0,tics:4,action:null,nextState:115},{sprite:24,frame:0,fullbright:!0,tics:8,action:null,nextState:118},{sprite:24,frame:1,fullbright:!0,tics:8,action:null,nextState:119},{sprite:24,frame:2,fullbright:!0,tics:8,action:"A_BFGSpray",nextState:120},{sprite:24,frame:3,fullbright:!0,tics:8,action:null,nextState:121},{sprite:24,frame:4,fullbright:!0,tics:8,action:null,nextState:122},{sprite:24,frame:5,fullbright:!0,tics:8,action:null,nextState:0},{sprite:25,frame:0,fullbright:!0,tics:8,action:null,nextState:124},{sprite:25,frame:1,fullbright:!0,tics:8,action:null,nextState:125},{sprite:25,frame:2,fullbright:!0,tics:8,action:null,nextState:126},{sprite:25,frame:3,fullbright:!0,tics:8,action:null,nextState:0},{sprite:22,frame:1,fullbright:!0,tics:8,action:"A_Explode",nextState:128},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:129},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:131},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:132},{sprite:26,frame:0,fullbright:!0,tics:6,action:null,nextState:133},{sprite:26,frame:1,fullbright:!0,tics:6,action:null,nextState:134},{sprite:26,frame:2,fullbright:!0,tics:6,action:null,nextState:135},{sprite:26,frame:3,fullbright:!0,tics:6,action:null,nextState:136},{sprite:26,frame:4,fullbright:!0,tics:6,action:null,nextState:137},{sprite:26,frame:5,fullbright:!0,tics:6,action:null,nextState:138},{sprite:26,frame:6,fullbright:!0,tics:6,action:null,nextState:139},{sprite:26,frame:7,fullbright:!0,tics:6,action:null,nextState:140},{sprite:26,frame:8,fullbright:!0,tics:6,action:null,nextState:141},{sprite:26,frame:9,fullbright:!0,tics:6,action:null,nextState:0},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:143},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:144},{sprite:27,frame:0,fullbright:!0,tics:6,action:null,nextState:145},{sprite:27,frame:1,fullbright:!0,tics:6,action:null,nextState:146},{sprite:27,frame:2,fullbright:!0,tics:6,action:null,nextState:147},{sprite:27,frame:3,fullbright:!0,tics:6,action:null,nextState:148},{sprite:27,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:0,fullbright:!1,tics:4,action:null,nextState:151},{sprite:28,frame:1,fullbright:!1,tics:4,action:null,nextState:152},{sprite:28,frame:2,fullbright:!1,tics:4,action:null,nextState:153},{sprite:28,frame:3,fullbright:!1,tics:4,action:null,nextState:150},{sprite:28,frame:4,fullbright:!1,tics:12,action:null,nextState:149},{sprite:28,frame:5,fullbright:!0,tics:6,action:null,nextState:154},{sprite:28,frame:6,fullbright:!1,tics:4,action:null,nextState:157},{sprite:28,frame:6,fullbright:!1,tics:4,action:"A_Pain",nextState:149},{sprite:28,frame:7,fullbright:!1,tics:10,action:null,nextState:159},{sprite:28,frame:8,fullbright:!1,tics:10,action:"A_PlayerScream",nextState:160},{sprite:28,frame:9,fullbright:!1,tics:10,action:"A_Fall",nextState:161},{sprite:28,frame:10,fullbright:!1,tics:10,action:null,nextState:162},{sprite:28,frame:11,fullbright:!1,tics:10,action:null,nextState:163},{sprite:28,frame:12,fullbright:!1,tics:10,action:null,nextState:164},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:14,fullbright:!1,tics:5,action:null,nextState:166},{sprite:28,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:167},{sprite:28,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:168},{sprite:28,frame:17,fullbright:!1,tics:5,action:null,nextState:169},{sprite:28,frame:18,fullbright:!1,tics:5,action:null,nextState:170},{sprite:28,frame:19,fullbright:!1,tics:5,action:null,nextState:171},{sprite:28,frame:20,fullbright:!1,tics:5,action:null,nextState:172},{sprite:28,frame:21,fullbright:!1,tics:5,action:null,nextState:173},{sprite:28,frame:22,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:175},{sprite:29,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:174},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:177},{sprite:29,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:178},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:179},{sprite:29,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:180},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:181},{sprite:29,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:182},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:183},{sprite:29,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:176},{sprite:29,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:185},{sprite:29,frame:5,fullbright:!1,tics:8,action:"A_PosAttack",nextState:186},{sprite:29,frame:4,fullbright:!1,tics:8,action:null,nextState:176},{sprite:29,frame:6,fullbright:!1,tics:3,action:null,nextState:188},{sprite:29,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:176},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:190},{sprite:29,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:191},{sprite:29,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:192},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:193},{sprite:29,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:12,fullbright:!1,tics:5,action:null,nextState:195},{sprite:29,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:196},{sprite:29,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:197},{sprite:29,frame:15,fullbright:!1,tics:5,action:null,nextState:198},{sprite:29,frame:16,fullbright:!1,tics:5,action:null,nextState:199},{sprite:29,frame:17,fullbright:!1,tics:5,action:null,nextState:200},{sprite:29,frame:18,fullbright:!1,tics:5,action:null,nextState:201},{sprite:29,frame:19,fullbright:!1,tics:5,action:null,nextState:202},{sprite:29,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:29,frame:10,fullbright:!1,tics:5,action:null,nextState:204},{sprite:29,frame:9,fullbright:!1,tics:5,action:null,nextState:205},{sprite:29,frame:8,fullbright:!1,tics:5,action:null,nextState:206},{sprite:29,frame:7,fullbright:!1,tics:5,action:null,nextState:176},{sprite:30,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:208},{sprite:30,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:207},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:210},{sprite:30,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:211},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:212},{sprite:30,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:213},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:214},{sprite:30,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:215},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:216},{sprite:30,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:209},{sprite:30,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:218},{sprite:30,frame:5,fullbright:!0,tics:10,action:"A_SPosAttack",nextState:219},{sprite:30,frame:4,fullbright:!1,tics:10,action:null,nextState:209},{sprite:30,frame:6,fullbright:!1,tics:3,action:null,nextState:221},{sprite:30,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:209},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:223},{sprite:30,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:224},{sprite:30,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:225},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:226},{sprite:30,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:12,fullbright:!1,tics:5,action:null,nextState:228},{sprite:30,frame:13,fullbright:!1,tics:5,action:"A_XScream",nextState:229},{sprite:30,frame:14,fullbright:!1,tics:5,action:"A_Fall",nextState:230},{sprite:30,frame:15,fullbright:!1,tics:5,action:null,nextState:231},{sprite:30,frame:16,fullbright:!1,tics:5,action:null,nextState:232},{sprite:30,frame:17,fullbright:!1,tics:5,action:null,nextState:233},{sprite:30,frame:18,fullbright:!1,tics:5,action:null,nextState:234},{sprite:30,frame:19,fullbright:!1,tics:5,action:null,nextState:235},{sprite:30,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:30,frame:11,fullbright:!1,tics:5,action:null,nextState:237},{sprite:30,frame:10,fullbright:!1,tics:5,action:null,nextState:238},{sprite:30,frame:9,fullbright:!1,tics:5,action:null,nextState:239},{sprite:30,frame:8,fullbright:!1,tics:5,action:null,nextState:240},{sprite:30,frame:7,fullbright:!1,tics:5,action:null,nextState:209},{sprite:31,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:242},{sprite:31,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:241},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:244},{sprite:31,frame:0,fullbright:!1,tics:2,action:"A_VileChase",nextState:245},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:246},{sprite:31,frame:1,fullbright:!1,tics:2,action:"A_VileChase",nextState:247},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:248},{sprite:31,frame:2,fullbright:!1,tics:2,action:"A_VileChase",nextState:249},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:250},{sprite:31,frame:3,fullbright:!1,tics:2,action:"A_VileChase",nextState:251},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:252},{sprite:31,frame:4,fullbright:!1,tics:2,action:"A_VileChase",nextState:253},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:254},{sprite:31,frame:5,fullbright:!1,tics:2,action:"A_VileChase",nextState:243},{sprite:31,frame:6,fullbright:!0,tics:0,action:"A_VileStart",nextState:256},{sprite:31,frame:6,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:257},{sprite:31,frame:7,fullbright:!0,tics:8,action:"A_VileTarget",nextState:258},{sprite:31,frame:8,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:259},{sprite:31,frame:9,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:260},{sprite:31,frame:10,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:261},{sprite:31,frame:11,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:262},{sprite:31,frame:12,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:263},{sprite:31,frame:13,fullbright:!0,tics:8,action:"A_FaceTarget",nextState:264},{sprite:31,frame:14,fullbright:!0,tics:8,action:"A_VileAttack",nextState:265},{sprite:31,frame:15,fullbright:!0,tics:20,action:null,nextState:243},{sprite:31,frame:26,fullbright:!0,tics:10,action:null,nextState:267},{sprite:31,frame:27,fullbright:!0,tics:10,action:null,nextState:268},{sprite:31,frame:28,fullbright:!0,tics:10,action:null,nextState:243},{sprite:31,frame:16,fullbright:!1,tics:5,action:null,nextState:270},{sprite:31,frame:16,fullbright:!1,tics:5,action:"A_Pain",nextState:243},{sprite:31,frame:16,fullbright:!1,tics:7,action:null,nextState:272},{sprite:31,frame:17,fullbright:!1,tics:7,action:"A_Scream",nextState:273},{sprite:31,frame:18,fullbright:!1,tics:7,action:"A_Fall",nextState:274},{sprite:31,frame:19,fullbright:!1,tics:7,action:null,nextState:275},{sprite:31,frame:20,fullbright:!1,tics:7,action:null,nextState:276},{sprite:31,frame:21,fullbright:!1,tics:7,action:null,nextState:277},{sprite:31,frame:22,fullbright:!1,tics:7,action:null,nextState:278},{sprite:31,frame:23,fullbright:!1,tics:5,action:null,nextState:279},{sprite:31,frame:24,fullbright:!1,tics:5,action:null,nextState:280},{sprite:31,frame:25,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_StartFire",nextState:282},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:283},{sprite:32,frame:0,fullbright:!0,tics:2,action:"A_Fire",nextState:284},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:285},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:286},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:287},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:288},{sprite:32,frame:1,fullbright:!0,tics:2,action:"A_Fire",nextState:289},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:290},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:291},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:292},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:293},{sprite:32,frame:2,fullbright:!0,tics:2,action:"A_Fire",nextState:294},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:295},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:296},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:297},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:298},{sprite:32,frame:3,fullbright:!0,tics:2,action:"A_Fire",nextState:299},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_FireCrackle",nextState:300},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:301},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:302},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:303},{sprite:32,frame:4,fullbright:!0,tics:2,action:"A_Fire",nextState:304},{sprite:32,frame:5,fullbright:!0,tics:2,action:"A_Fire",nextState:305},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:306},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:307},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:308},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:309},{sprite:32,frame:6,fullbright:!0,tics:2,action:"A_Fire",nextState:310},{sprite:32,frame:7,fullbright:!0,tics:2,action:"A_Fire",nextState:0},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:312},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:313},{sprite:17,frame:1,fullbright:!1,tics:4,action:null,nextState:314},{sprite:17,frame:2,fullbright:!1,tics:4,action:null,nextState:315},{sprite:17,frame:3,fullbright:!1,tics:4,action:null,nextState:0},{sprite:33,frame:0,fullbright:!0,tics:2,action:"A_Tracer",nextState:317},{sprite:33,frame:1,fullbright:!0,tics:2,action:"A_Tracer",nextState:316},{sprite:34,frame:0,fullbright:!0,tics:8,action:null,nextState:319},{sprite:34,frame:1,fullbright:!0,tics:6,action:null,nextState:320},{sprite:34,frame:2,fullbright:!0,tics:4,action:null,nextState:0},{sprite:35,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:322},{sprite:35,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:321},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:324},{sprite:35,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:325},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:326},{sprite:35,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:327},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:328},{sprite:35,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:329},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:330},{sprite:35,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:331},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:332},{sprite:35,frame:4,fullbright:!1,tics:2,action:"A_Chase",nextState:333},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:334},{sprite:35,frame:5,fullbright:!1,tics:2,action:"A_Chase",nextState:323},{sprite:35,frame:6,fullbright:!1,tics:0,action:"A_FaceTarget",nextState:336},{sprite:35,frame:6,fullbright:!1,tics:6,action:"A_SkelWhoosh",nextState:337},{sprite:35,frame:7,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:338},{sprite:35,frame:8,fullbright:!1,tics:6,action:"A_SkelFist",nextState:323},{sprite:35,frame:9,fullbright:!0,tics:0,action:"A_FaceTarget",nextState:340},{sprite:35,frame:9,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:341},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_SkelMissile",nextState:342},{sprite:35,frame:10,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:344},{sprite:35,frame:11,fullbright:!1,tics:5,action:"A_Pain",nextState:323},{sprite:35,frame:11,fullbright:!1,tics:7,action:null,nextState:346},{sprite:35,frame:12,fullbright:!1,tics:7,action:null,nextState:347},{sprite:35,frame:13,fullbright:!1,tics:7,action:"A_Scream",nextState:348},{sprite:35,frame:14,fullbright:!1,tics:7,action:"A_Fall",nextState:349},{sprite:35,frame:15,fullbright:!1,tics:7,action:null,nextState:350},{sprite:35,frame:16,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:35,frame:16,fullbright:!1,tics:5,action:null,nextState:352},{sprite:35,frame:15,fullbright:!1,tics:5,action:null,nextState:353},{sprite:35,frame:14,fullbright:!1,tics:5,action:null,nextState:354},{sprite:35,frame:13,fullbright:!1,tics:5,action:null,nextState:355},{sprite:35,frame:12,fullbright:!1,tics:5,action:null,nextState:356},{sprite:35,frame:11,fullbright:!1,tics:5,action:null,nextState:323},{sprite:36,frame:0,fullbright:!0,tics:4,action:null,nextState:358},{sprite:36,frame:1,fullbright:!0,tics:4,action:null,nextState:357},{sprite:22,frame:1,fullbright:!0,tics:8,action:null,nextState:360},{sprite:22,frame:2,fullbright:!0,tics:6,action:null,nextState:361},{sprite:22,frame:3,fullbright:!0,tics:4,action:null,nextState:0},{sprite:37,frame:0,fullbright:!1,tics:15,action:"A_Look",nextState:363},{sprite:37,frame:1,fullbright:!1,tics:15,action:"A_Look",nextState:362},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:365},{sprite:37,frame:0,fullbright:!1,tics:4,action:"A_Chase",nextState:366},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:367},{sprite:37,frame:1,fullbright:!1,tics:4,action:"A_Chase",nextState:368},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:369},{sprite:37,frame:2,fullbright:!1,tics:4,action:"A_Chase",nextState:370},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:371},{sprite:37,frame:3,fullbright:!1,tics:4,action:"A_Chase",nextState:372},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:373},{sprite:37,frame:4,fullbright:!1,tics:4,action:"A_Chase",nextState:374},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:375},{sprite:37,frame:5,fullbright:!1,tics:4,action:"A_Chase",nextState:364},{sprite:37,frame:6,fullbright:!1,tics:20,action:"A_FatRaise",nextState:377},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack1",nextState:378},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:379},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:380},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack2",nextState:381},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:382},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:383},{sprite:37,frame:7,fullbright:!0,tics:10,action:"A_FatAttack3",nextState:384},{sprite:37,frame:8,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:385},{sprite:37,frame:6,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:364},{sprite:37,frame:9,fullbright:!1,tics:3,action:null,nextState:387},{sprite:37,frame:9,fullbright:!1,tics:3,action:"A_Pain",nextState:364},{sprite:37,frame:10,fullbright:!1,tics:6,action:null,nextState:389},{sprite:37,frame:11,fullbright:!1,tics:6,action:"A_Scream",nextState:390},{sprite:37,frame:12,fullbright:!1,tics:6,action:"A_Fall",nextState:391},{sprite:37,frame:13,fullbright:!1,tics:6,action:null,nextState:392},{sprite:37,frame:14,fullbright:!1,tics:6,action:null,nextState:393},{sprite:37,frame:15,fullbright:!1,tics:6,action:null,nextState:394},{sprite:37,frame:16,fullbright:!1,tics:6,action:null,nextState:395},{sprite:37,frame:17,fullbright:!1,tics:6,action:null,nextState:396},{sprite:37,frame:18,fullbright:!1,tics:6,action:null,nextState:397},{sprite:37,frame:19,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:37,frame:17,fullbright:!1,tics:5,action:null,nextState:399},{sprite:37,frame:16,fullbright:!1,tics:5,action:null,nextState:400},{sprite:37,frame:15,fullbright:!1,tics:5,action:null,nextState:401},{sprite:37,frame:14,fullbright:!1,tics:5,action:null,nextState:402},{sprite:37,frame:13,fullbright:!1,tics:5,action:null,nextState:403},{sprite:37,frame:12,fullbright:!1,tics:5,action:null,nextState:404},{sprite:37,frame:11,fullbright:!1,tics:5,action:null,nextState:405},{sprite:37,frame:10,fullbright:!1,tics:5,action:null,nextState:364},{sprite:38,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:407},{sprite:38,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:406},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:409},{sprite:38,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:410},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:411},{sprite:38,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:412},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:413},{sprite:38,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:414},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:415},{sprite:38,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:408},{sprite:38,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:417},{sprite:38,frame:5,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:418},{sprite:38,frame:4,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:419},{sprite:38,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:417},{sprite:38,frame:6,fullbright:!1,tics:3,action:null,nextState:421},{sprite:38,frame:6,fullbright:!1,tics:3,action:"A_Pain",nextState:408},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:423},{sprite:38,frame:8,fullbright:!1,tics:5,action:"A_Scream",nextState:424},{sprite:38,frame:9,fullbright:!1,tics:5,action:"A_Fall",nextState:425},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:426},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:427},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:428},{sprite:38,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:14,fullbright:!1,tics:5,action:null,nextState:430},{sprite:38,frame:15,fullbright:!1,tics:5,action:"A_XScream",nextState:431},{sprite:38,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:432},{sprite:38,frame:17,fullbright:!1,tics:5,action:null,nextState:433},{sprite:38,frame:18,fullbright:!1,tics:5,action:null,nextState:434},{sprite:38,frame:19,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:38,frame:13,fullbright:!1,tics:5,action:null,nextState:436},{sprite:38,frame:12,fullbright:!1,tics:5,action:null,nextState:437},{sprite:38,frame:11,fullbright:!1,tics:5,action:null,nextState:438},{sprite:38,frame:10,fullbright:!1,tics:5,action:null,nextState:439},{sprite:38,frame:9,fullbright:!1,tics:5,action:null,nextState:440},{sprite:38,frame:8,fullbright:!1,tics:5,action:null,nextState:441},{sprite:38,frame:7,fullbright:!1,tics:5,action:null,nextState:408},{sprite:0,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:443},{sprite:0,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:442},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:445},{sprite:0,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:446},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:447},{sprite:0,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:448},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:449},{sprite:0,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:450},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:451},{sprite:0,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:444},{sprite:0,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:453},{sprite:0,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:454},{sprite:0,frame:6,fullbright:!1,tics:6,action:"A_TroopAttack",nextState:444},{sprite:0,frame:7,fullbright:!1,tics:2,action:null,nextState:456},{sprite:0,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:444},{sprite:0,frame:8,fullbright:!1,tics:8,action:null,nextState:458},{sprite:0,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:459},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:460},{sprite:0,frame:11,fullbright:!1,tics:6,action:"A_Fall",nextState:461},{sprite:0,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:13,fullbright:!1,tics:5,action:null,nextState:463},{sprite:0,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:464},{sprite:0,frame:15,fullbright:!1,tics:5,action:null,nextState:465},{sprite:0,frame:16,fullbright:!1,tics:5,action:"A_Fall",nextState:466},{sprite:0,frame:17,fullbright:!1,tics:5,action:null,nextState:467},{sprite:0,frame:18,fullbright:!1,tics:5,action:null,nextState:468},{sprite:0,frame:19,fullbright:!1,tics:5,action:null,nextState:469},{sprite:0,frame:20,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:0,frame:12,fullbright:!1,tics:8,action:null,nextState:471},{sprite:0,frame:11,fullbright:!1,tics:8,action:null,nextState:472},{sprite:0,frame:10,fullbright:!1,tics:6,action:null,nextState:473},{sprite:0,frame:9,fullbright:!1,tics:6,action:null,nextState:474},{sprite:0,frame:8,fullbright:!1,tics:6,action:null,nextState:444},{sprite:39,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:476},{sprite:39,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:475},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:478},{sprite:39,frame:0,fullbright:!1,tics:2,action:"A_Chase",nextState:479},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:480},{sprite:39,frame:1,fullbright:!1,tics:2,action:"A_Chase",nextState:481},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:482},{sprite:39,frame:2,fullbright:!1,tics:2,action:"A_Chase",nextState:483},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:484},{sprite:39,frame:3,fullbright:!1,tics:2,action:"A_Chase",nextState:477},{sprite:39,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:486},{sprite:39,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:487},{sprite:39,frame:6,fullbright:!1,tics:8,action:"A_SargAttack",nextState:477},{sprite:39,frame:7,fullbright:!1,tics:2,action:null,nextState:489},{sprite:39,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:477},{sprite:39,frame:8,fullbright:!1,tics:8,action:null,nextState:491},{sprite:39,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:492},{sprite:39,frame:10,fullbright:!1,tics:4,action:null,nextState:493},{sprite:39,frame:11,fullbright:!1,tics:4,action:"A_Fall",nextState:494},{sprite:39,frame:12,fullbright:!1,tics:4,action:null,nextState:495},{sprite:39,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:39,frame:13,fullbright:!1,tics:5,action:null,nextState:497},{sprite:39,frame:12,fullbright:!1,tics:5,action:null,nextState:498},{sprite:39,frame:11,fullbright:!1,tics:5,action:null,nextState:499},{sprite:39,frame:10,fullbright:!1,tics:5,action:null,nextState:500},{sprite:39,frame:9,fullbright:!1,tics:5,action:null,nextState:501},{sprite:39,frame:8,fullbright:!1,tics:5,action:null,nextState:477},{sprite:40,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:502},{sprite:40,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:503},{sprite:40,frame:1,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:505},{sprite:40,frame:2,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:506},{sprite:40,frame:3,fullbright:!0,tics:5,action:"A_HeadAttack",nextState:503},{sprite:40,frame:4,fullbright:!1,tics:3,action:null,nextState:508},{sprite:40,frame:4,fullbright:!1,tics:3,action:"A_Pain",nextState:509},{sprite:40,frame:5,fullbright:!1,tics:6,action:null,nextState:503},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:511},{sprite:40,frame:7,fullbright:!1,tics:8,action:"A_Scream",nextState:512},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:513},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:514},{sprite:40,frame:10,fullbright:!1,tics:8,action:"A_Fall",nextState:515},{sprite:40,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:40,frame:11,fullbright:!1,tics:8,action:null,nextState:517},{sprite:40,frame:10,fullbright:!1,tics:8,action:null,nextState:518},{sprite:40,frame:9,fullbright:!1,tics:8,action:null,nextState:519},{sprite:40,frame:8,fullbright:!1,tics:8,action:null,nextState:520},{sprite:40,frame:7,fullbright:!1,tics:8,action:null,nextState:521},{sprite:40,frame:6,fullbright:!1,tics:8,action:null,nextState:503},{sprite:41,frame:0,fullbright:!0,tics:4,action:null,nextState:523},{sprite:41,frame:1,fullbright:!0,tics:4,action:null,nextState:522},{sprite:41,frame:2,fullbright:!0,tics:6,action:null,nextState:525},{sprite:41,frame:3,fullbright:!0,tics:6,action:null,nextState:526},{sprite:41,frame:4,fullbright:!0,tics:6,action:null,nextState:0},{sprite:42,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:528},{sprite:42,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:527},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:530},{sprite:42,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:531},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:532},{sprite:42,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:533},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:534},{sprite:42,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:535},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:536},{sprite:42,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:529},{sprite:42,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:538},{sprite:42,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:539},{sprite:42,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:529},{sprite:42,frame:7,fullbright:!1,tics:2,action:null,nextState:541},{sprite:42,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:529},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:543},{sprite:42,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:544},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:545},{sprite:42,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:546},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:547},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:548},{sprite:42,frame:14,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:42,frame:14,fullbright:!1,tics:8,action:null,nextState:550},{sprite:42,frame:13,fullbright:!1,tics:8,action:null,nextState:551},{sprite:42,frame:12,fullbright:!1,tics:8,action:null,nextState:552},{sprite:42,frame:11,fullbright:!1,tics:8,action:null,nextState:553},{sprite:42,frame:10,fullbright:!1,tics:8,action:null,nextState:554},{sprite:42,frame:9,fullbright:!1,tics:8,action:null,nextState:555},{sprite:42,frame:8,fullbright:!1,tics:8,action:null,nextState:529},{sprite:43,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:557},{sprite:43,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:556},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:559},{sprite:43,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:560},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:561},{sprite:43,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:562},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:563},{sprite:43,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:564},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:565},{sprite:43,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:558},{sprite:43,frame:4,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:567},{sprite:43,frame:5,fullbright:!1,tics:8,action:"A_FaceTarget",nextState:568},{sprite:43,frame:6,fullbright:!1,tics:8,action:"A_BruisAttack",nextState:558},{sprite:43,frame:7,fullbright:!1,tics:2,action:null,nextState:570},{sprite:43,frame:7,fullbright:!1,tics:2,action:"A_Pain",nextState:558},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:572},{sprite:43,frame:9,fullbright:!1,tics:8,action:"A_Scream",nextState:573},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:574},{sprite:43,frame:11,fullbright:!1,tics:8,action:"A_Fall",nextState:575},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:576},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:577},{sprite:43,frame:14,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:43,frame:14,fullbright:!1,tics:8,action:null,nextState:579},{sprite:43,frame:13,fullbright:!1,tics:8,action:null,nextState:580},{sprite:43,frame:12,fullbright:!1,tics:8,action:null,nextState:581},{sprite:43,frame:11,fullbright:!1,tics:8,action:null,nextState:582},{sprite:43,frame:10,fullbright:!1,tics:8,action:null,nextState:583},{sprite:43,frame:9,fullbright:!1,tics:8,action:null,nextState:584},{sprite:43,frame:8,fullbright:!1,tics:8,action:null,nextState:558},{sprite:44,frame:0,fullbright:!0,tics:10,action:"A_Look",nextState:586},{sprite:44,frame:1,fullbright:!0,tics:10,action:"A_Look",nextState:585},{sprite:44,frame:0,fullbright:!0,tics:6,action:"A_Chase",nextState:588},{sprite:44,frame:1,fullbright:!0,tics:6,action:"A_Chase",nextState:587},{sprite:44,frame:2,fullbright:!0,tics:10,action:"A_FaceTarget",nextState:590},{sprite:44,frame:3,fullbright:!0,tics:4,action:"A_SkullAttack",nextState:591},{sprite:44,frame:2,fullbright:!0,tics:4,action:null,nextState:592},{sprite:44,frame:3,fullbright:!0,tics:4,action:null,nextState:591},{sprite:44,frame:4,fullbright:!0,tics:3,action:null,nextState:594},{sprite:44,frame:4,fullbright:!0,tics:3,action:"A_Pain",nextState:587},{sprite:44,frame:5,fullbright:!0,tics:6,action:null,nextState:596},{sprite:44,frame:6,fullbright:!0,tics:6,action:"A_Scream",nextState:597},{sprite:44,frame:7,fullbright:!0,tics:6,action:null,nextState:598},{sprite:44,frame:8,fullbright:!0,tics:6,action:"A_Fall",nextState:599},{sprite:44,frame:9,fullbright:!1,tics:6,action:null,nextState:600},{sprite:44,frame:10,fullbright:!1,tics:6,action:null,nextState:0},{sprite:45,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:602},{sprite:45,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:601},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Metal",nextState:604},{sprite:45,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:605},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:606},{sprite:45,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:607},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Metal",nextState:608},{sprite:45,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:609},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:610},{sprite:45,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:611},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Metal",nextState:612},{sprite:45,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:613},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:614},{sprite:45,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:603},{sprite:45,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:616},{sprite:45,frame:6,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:617},{sprite:45,frame:7,fullbright:!0,tics:4,action:"A_SPosAttack",nextState:618},{sprite:45,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:616},{sprite:45,frame:8,fullbright:!1,tics:3,action:null,nextState:620},{sprite:45,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:603},{sprite:45,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:622},{sprite:45,frame:10,fullbright:!1,tics:10,action:"A_Fall",nextState:623},{sprite:45,frame:11,fullbright:!1,tics:10,action:null,nextState:624},{sprite:45,frame:12,fullbright:!1,tics:10,action:null,nextState:625},{sprite:45,frame:13,fullbright:!1,tics:10,action:null,nextState:626},{sprite:45,frame:14,fullbright:!1,tics:10,action:null,nextState:627},{sprite:45,frame:15,fullbright:!1,tics:10,action:null,nextState:628},{sprite:45,frame:16,fullbright:!1,tics:10,action:null,nextState:629},{sprite:45,frame:17,fullbright:!1,tics:10,action:null,nextState:630},{sprite:45,frame:18,fullbright:!1,tics:30,action:null,nextState:631},{sprite:45,frame:18,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:633},{sprite:46,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:632},{sprite:46,frame:0,fullbright:!1,tics:20,action:null,nextState:635},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:636},{sprite:46,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:637},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:638},{sprite:46,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:639},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:640},{sprite:46,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:641},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_BabyMetal",nextState:642},{sprite:46,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:643},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:644},{sprite:46,frame:4,fullbright:!1,tics:3,action:"A_Chase",nextState:645},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:646},{sprite:46,frame:5,fullbright:!1,tics:3,action:"A_Chase",nextState:635},{sprite:46,frame:0,fullbright:!0,tics:20,action:"A_FaceTarget",nextState:648},{sprite:46,frame:6,fullbright:!0,tics:4,action:"A_BspiAttack",nextState:649},{sprite:46,frame:7,fullbright:!0,tics:4,action:null,nextState:650},{sprite:46,frame:7,fullbright:!0,tics:1,action:"A_SpidRefire",nextState:648},{sprite:46,frame:8,fullbright:!1,tics:3,action:null,nextState:652},{sprite:46,frame:8,fullbright:!1,tics:3,action:"A_Pain",nextState:635},{sprite:46,frame:9,fullbright:!1,tics:20,action:"A_Scream",nextState:654},{sprite:46,frame:10,fullbright:!1,tics:7,action:"A_Fall",nextState:655},{sprite:46,frame:11,fullbright:!1,tics:7,action:null,nextState:656},{sprite:46,frame:12,fullbright:!1,tics:7,action:null,nextState:657},{sprite:46,frame:13,fullbright:!1,tics:7,action:null,nextState:658},{sprite:46,frame:14,fullbright:!1,tics:7,action:null,nextState:659},{sprite:46,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:46,frame:15,fullbright:!1,tics:5,action:null,nextState:661},{sprite:46,frame:14,fullbright:!1,tics:5,action:null,nextState:662},{sprite:46,frame:13,fullbright:!1,tics:5,action:null,nextState:663},{sprite:46,frame:12,fullbright:!1,tics:5,action:null,nextState:664},{sprite:46,frame:11,fullbright:!1,tics:5,action:null,nextState:665},{sprite:46,frame:10,fullbright:!1,tics:5,action:null,nextState:666},{sprite:46,frame:9,fullbright:!1,tics:5,action:null,nextState:635},{sprite:47,frame:0,fullbright:!0,tics:5,action:null,nextState:668},{sprite:47,frame:1,fullbright:!0,tics:5,action:null,nextState:667},{sprite:48,frame:0,fullbright:!0,tics:5,action:null,nextState:670},{sprite:48,frame:1,fullbright:!0,tics:5,action:null,nextState:671},{sprite:48,frame:2,fullbright:!0,tics:5,action:null,nextState:672},{sprite:48,frame:3,fullbright:!0,tics:5,action:null,nextState:673},{sprite:48,frame:4,fullbright:!0,tics:5,action:null,nextState:0},{sprite:49,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:675},{sprite:49,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:674},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Hoof",nextState:677},{sprite:49,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:678},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:679},{sprite:49,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:680},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:681},{sprite:49,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:682},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Metal",nextState:683},{sprite:49,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:676},{sprite:49,frame:4,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:685},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:686},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:687},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:688},{sprite:49,frame:4,fullbright:!1,tics:12,action:"A_FaceTarget",nextState:689},{sprite:49,frame:5,fullbright:!1,tics:12,action:"A_CyberAttack",nextState:676},{sprite:49,frame:6,fullbright:!1,tics:10,action:"A_Pain",nextState:676},{sprite:49,frame:7,fullbright:!1,tics:10,action:null,nextState:692},{sprite:49,frame:8,fullbright:!1,tics:10,action:"A_Scream",nextState:693},{sprite:49,frame:9,fullbright:!1,tics:10,action:null,nextState:694},{sprite:49,frame:10,fullbright:!1,tics:10,action:null,nextState:695},{sprite:49,frame:11,fullbright:!1,tics:10,action:null,nextState:696},{sprite:49,frame:12,fullbright:!1,tics:10,action:"A_Fall",nextState:697},{sprite:49,frame:13,fullbright:!1,tics:10,action:null,nextState:698},{sprite:49,frame:14,fullbright:!1,tics:10,action:null,nextState:699},{sprite:49,frame:15,fullbright:!1,tics:30,action:null,nextState:700},{sprite:49,frame:15,fullbright:!1,tics:-1,action:"A_BossDeath",nextState:0},{sprite:50,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:701},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:703},{sprite:50,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:704},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:705},{sprite:50,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:706},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:707},{sprite:50,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:702},{sprite:50,frame:3,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:709},{sprite:50,frame:4,fullbright:!1,tics:5,action:"A_FaceTarget",nextState:710},{sprite:50,frame:5,fullbright:!0,tics:5,action:"A_FaceTarget",nextState:711},{sprite:50,frame:5,fullbright:!0,tics:0,action:"A_PainAttack",nextState:702},{sprite:50,frame:6,fullbright:!1,tics:6,action:null,nextState:713},{sprite:50,frame:6,fullbright:!1,tics:6,action:"A_Pain",nextState:702},{sprite:50,frame:7,fullbright:!0,tics:8,action:null,nextState:715},{sprite:50,frame:8,fullbright:!0,tics:8,action:"A_Scream",nextState:716},{sprite:50,frame:9,fullbright:!0,tics:8,action:null,nextState:717},{sprite:50,frame:10,fullbright:!0,tics:8,action:null,nextState:718},{sprite:50,frame:11,fullbright:!0,tics:8,action:"A_PainDie",nextState:719},{sprite:50,frame:12,fullbright:!0,tics:8,action:null,nextState:0},{sprite:50,frame:12,fullbright:!1,tics:8,action:null,nextState:721},{sprite:50,frame:11,fullbright:!1,tics:8,action:null,nextState:722},{sprite:50,frame:10,fullbright:!1,tics:8,action:null,nextState:723},{sprite:50,frame:9,fullbright:!1,tics:8,action:null,nextState:724},{sprite:50,frame:8,fullbright:!1,tics:8,action:null,nextState:725},{sprite:50,frame:7,fullbright:!1,tics:8,action:null,nextState:702},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:727},{sprite:51,frame:1,fullbright:!1,tics:10,action:"A_Look",nextState:726},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:729},{sprite:51,frame:0,fullbright:!1,tics:3,action:"A_Chase",nextState:730},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:731},{sprite:51,frame:1,fullbright:!1,tics:3,action:"A_Chase",nextState:732},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:733},{sprite:51,frame:2,fullbright:!1,tics:3,action:"A_Chase",nextState:734},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:735},{sprite:51,frame:3,fullbright:!1,tics:3,action:"A_Chase",nextState:728},{sprite:51,frame:4,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:737},{sprite:51,frame:5,fullbright:!1,tics:10,action:"A_FaceTarget",nextState:738},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:739},{sprite:51,frame:5,fullbright:!1,tics:6,action:"A_FaceTarget",nextState:740},{sprite:51,frame:6,fullbright:!0,tics:4,action:"A_CPosAttack",nextState:741},{sprite:51,frame:5,fullbright:!1,tics:1,action:"A_CPosRefire",nextState:737},{sprite:51,frame:7,fullbright:!1,tics:3,action:null,nextState:743},{sprite:51,frame:7,fullbright:!1,tics:3,action:"A_Pain",nextState:728},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:745},{sprite:51,frame:9,fullbright:!1,tics:5,action:"A_Scream",nextState:746},{sprite:51,frame:10,fullbright:!1,tics:5,action:"A_Fall",nextState:747},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:748},{sprite:51,frame:12,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:13,fullbright:!1,tics:5,action:null,nextState:750},{sprite:51,frame:14,fullbright:!1,tics:5,action:"A_XScream",nextState:751},{sprite:51,frame:15,fullbright:!1,tics:5,action:"A_Fall",nextState:752},{sprite:51,frame:16,fullbright:!1,tics:5,action:null,nextState:753},{sprite:51,frame:17,fullbright:!1,tics:5,action:null,nextState:754},{sprite:51,frame:18,fullbright:!1,tics:5,action:null,nextState:755},{sprite:51,frame:19,fullbright:!1,tics:5,action:null,nextState:756},{sprite:51,frame:20,fullbright:!1,tics:5,action:null,nextState:757},{sprite:51,frame:21,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:51,frame:12,fullbright:!1,tics:5,action:null,nextState:759},{sprite:51,frame:11,fullbright:!1,tics:5,action:null,nextState:760},{sprite:51,frame:10,fullbright:!1,tics:5,action:null,nextState:761},{sprite:51,frame:9,fullbright:!1,tics:5,action:null,nextState:762},{sprite:51,frame:8,fullbright:!1,tics:5,action:null,nextState:728},{sprite:52,frame:0,fullbright:!1,tics:-1,action:null,nextState:763},{sprite:52,frame:0,fullbright:!1,tics:6,action:null,nextState:765},{sprite:52,frame:1,fullbright:!1,tics:6,action:null,nextState:766},{sprite:52,frame:2,fullbright:!1,tics:6,action:"A_Scream",nextState:767},{sprite:52,frame:3,fullbright:!1,tics:6,action:null,nextState:768},{sprite:52,frame:4,fullbright:!1,tics:6,action:null,nextState:769},{sprite:52,frame:5,fullbright:!1,tics:6,action:null,nextState:770},{sprite:52,frame:6,fullbright:!1,tics:6,action:null,nextState:771},{sprite:52,frame:7,fullbright:!1,tics:6,action:null,nextState:772},{sprite:52,frame:8,fullbright:!1,tics:6,action:null,nextState:773},{sprite:52,frame:9,fullbright:!1,tics:6,action:null,nextState:774},{sprite:52,frame:10,fullbright:!1,tics:6,action:"A_KeenDie",nextState:775},{sprite:52,frame:11,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:52,frame:12,fullbright:!1,tics:4,action:null,nextState:777},{sprite:52,frame:12,fullbright:!1,tics:8,action:"A_Pain",nextState:763},{sprite:53,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:53,frame:1,fullbright:!1,tics:36,action:"A_BrainPain",nextState:778},{sprite:53,frame:0,fullbright:!1,tics:100,action:"A_BrainScream",nextState:781},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:782},{sprite:53,frame:0,fullbright:!1,tics:10,action:null,nextState:783},{sprite:53,frame:0,fullbright:!1,tics:-1,action:"A_BrainDie",nextState:0},{sprite:51,frame:0,fullbright:!1,tics:10,action:"A_Look",nextState:784},{sprite:51,frame:0,fullbright:!1,tics:181,action:"A_BrainAwake",nextState:786},{sprite:51,frame:0,fullbright:!1,tics:150,action:"A_BrainSpit",nextState:786},{sprite:54,frame:0,fullbright:!0,tics:3,action:"A_SpawnSound",nextState:788},{sprite:54,frame:1,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:789},{sprite:54,frame:2,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:790},{sprite:54,frame:3,fullbright:!0,tics:3,action:"A_SpawnFly",nextState:787},{sprite:32,frame:0,fullbright:!0,tics:4,action:"A_Fire",nextState:792},{sprite:32,frame:1,fullbright:!0,tics:4,action:"A_Fire",nextState:793},{sprite:32,frame:2,fullbright:!0,tics:4,action:"A_Fire",nextState:794},{sprite:32,frame:3,fullbright:!0,tics:4,action:"A_Fire",nextState:795},{sprite:32,frame:4,fullbright:!0,tics:4,action:"A_Fire",nextState:796},{sprite:32,frame:5,fullbright:!0,tics:4,action:"A_Fire",nextState:797},{sprite:32,frame:6,fullbright:!0,tics:4,action:"A_Fire",nextState:798},{sprite:32,frame:7,fullbright:!0,tics:4,action:"A_Fire",nextState:0},{sprite:22,frame:1,fullbright:!0,tics:10,action:null,nextState:800},{sprite:22,frame:2,fullbright:!0,tics:10,action:null,nextState:801},{sprite:22,frame:3,fullbright:!0,tics:10,action:"A_BrainExplode",nextState:0},{sprite:55,frame:0,fullbright:!1,tics:6,action:null,nextState:803},{sprite:55,frame:1,fullbright:!0,tics:7,action:null,nextState:802},{sprite:56,frame:0,fullbright:!1,tics:6,action:null,nextState:805},{sprite:56,frame:1,fullbright:!0,tics:6,action:null,nextState:804},{sprite:57,frame:0,fullbright:!1,tics:6,action:null,nextState:807},{sprite:57,frame:1,fullbright:!1,tics:6,action:null,nextState:806},{sprite:58,frame:0,fullbright:!0,tics:5,action:null,nextState:809},{sprite:58,frame:1,fullbright:!0,tics:5,action:"A_Scream",nextState:810},{sprite:58,frame:2,fullbright:!0,tics:5,action:null,nextState:811},{sprite:58,frame:3,fullbright:!0,tics:10,action:"A_Explode",nextState:812},{sprite:58,frame:4,fullbright:!0,tics:10,action:null,nextState:0},{sprite:59,frame:0,fullbright:!0,tics:4,action:null,nextState:814},{sprite:59,frame:1,fullbright:!0,tics:4,action:null,nextState:815},{sprite:59,frame:2,fullbright:!0,tics:4,action:null,nextState:813},{sprite:60,frame:0,fullbright:!1,tics:6,action:null,nextState:817},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:818},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:819},{sprite:60,frame:3,fullbright:!1,tics:6,action:null,nextState:820},{sprite:60,frame:2,fullbright:!1,tics:6,action:null,nextState:821},{sprite:60,frame:1,fullbright:!1,tics:6,action:null,nextState:816},{sprite:61,frame:0,fullbright:!1,tics:6,action:null,nextState:823},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:824},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:825},{sprite:61,frame:3,fullbright:!1,tics:6,action:null,nextState:826},{sprite:61,frame:2,fullbright:!1,tics:6,action:null,nextState:827},{sprite:61,frame:1,fullbright:!1,tics:6,action:null,nextState:822},{sprite:62,frame:0,fullbright:!1,tics:10,action:null,nextState:829},{sprite:62,frame:1,fullbright:!0,tics:10,action:null,nextState:828},{sprite:63,frame:0,fullbright:!1,tics:10,action:null,nextState:831},{sprite:63,frame:1,fullbright:!0,tics:10,action:null,nextState:830},{sprite:64,frame:0,fullbright:!1,tics:10,action:null,nextState:833},{sprite:64,frame:1,fullbright:!0,tics:10,action:null,nextState:832},{sprite:65,frame:0,fullbright:!1,tics:10,action:null,nextState:835},{sprite:65,frame:1,fullbright:!0,tics:10,action:null,nextState:834},{sprite:66,frame:0,fullbright:!1,tics:10,action:null,nextState:837},{sprite:66,frame:1,fullbright:!0,tics:10,action:null,nextState:836},{sprite:67,frame:0,fullbright:!1,tics:10,action:null,nextState:839},{sprite:67,frame:1,fullbright:!0,tics:10,action:null,nextState:838},{sprite:68,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:69,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:70,frame:0,fullbright:!0,tics:6,action:null,nextState:843},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:844},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:845},{sprite:70,frame:3,fullbright:!0,tics:6,action:null,nextState:846},{sprite:70,frame:2,fullbright:!0,tics:6,action:null,nextState:847},{sprite:70,frame:1,fullbright:!0,tics:6,action:null,nextState:842},{sprite:71,frame:0,fullbright:!0,tics:6,action:null,nextState:849},{sprite:71,frame:1,fullbright:!0,tics:6,action:null,nextState:850},{sprite:71,frame:2,fullbright:!0,tics:6,action:null,nextState:851},{sprite:71,frame:3,fullbright:!0,tics:6,action:null,nextState:848},{sprite:72,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:73,frame:0,fullbright:!0,tics:6,action:null,nextState:854},{sprite:73,frame:1,fullbright:!0,tics:6,action:null,nextState:855},{sprite:73,frame:2,fullbright:!0,tics:6,action:null,nextState:856},{sprite:73,frame:3,fullbright:!0,tics:6,action:null,nextState:853},{sprite:74,frame:0,fullbright:!0,tics:6,action:null,nextState:858},{sprite:74,frame:1,fullbright:!0,tics:6,action:null,nextState:859},{sprite:74,frame:2,fullbright:!0,tics:6,action:null,nextState:860},{sprite:74,frame:3,fullbright:!0,tics:6,action:null,nextState:857},{sprite:75,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:76,frame:0,fullbright:!0,tics:6,action:null,nextState:863},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:864},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:865},{sprite:76,frame:3,fullbright:!0,tics:6,action:null,nextState:866},{sprite:76,frame:2,fullbright:!0,tics:6,action:null,nextState:867},{sprite:76,frame:1,fullbright:!0,tics:6,action:null,nextState:862},{sprite:77,frame:0,fullbright:!0,tics:6,action:null,nextState:869},{sprite:77,frame:1,fullbright:!1,tics:6,action:null,nextState:868},{sprite:78,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:79,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:80,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:81,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:82,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:83,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:84,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:85,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:86,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:87,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:88,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:89,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:90,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:91,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:92,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:93,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:94,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:95,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:96,frame:0,fullbright:!1,tics:10,action:null,nextState:889},{sprite:96,frame:1,fullbright:!1,tics:15,action:null,nextState:890},{sprite:96,frame:2,fullbright:!1,tics:8,action:null,nextState:891},{sprite:96,frame:1,fullbright:!1,tics:6,action:null,nextState:888},{sprite:28,frame:13,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:28,frame:18,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:97,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:98,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:99,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:100,frame:0,fullbright:!0,tics:6,action:null,nextState:898},{sprite:100,frame:1,fullbright:!0,tics:6,action:null,nextState:897},{sprite:101,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:102,frame:0,fullbright:!1,tics:6,action:null,nextState:901},{sprite:102,frame:1,fullbright:!1,tics:8,action:null,nextState:900},{sprite:103,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:104,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:105,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:106,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:107,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:108,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:109,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:110,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:111,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:112,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:113,frame:0,fullbright:!0,tics:-1,action:null,nextState:0},{sprite:114,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:115,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:116,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:117,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:118,frame:0,fullbright:!0,tics:6,action:null,nextState:918},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:919},{sprite:118,frame:2,fullbright:!0,tics:6,action:null,nextState:920},{sprite:118,frame:1,fullbright:!0,tics:6,action:null,nextState:917},{sprite:119,frame:0,fullbright:!0,tics:6,action:null,nextState:922},{sprite:119,frame:1,fullbright:!0,tics:6,action:null,nextState:923},{sprite:119,frame:2,fullbright:!0,tics:6,action:null,nextState:921},{sprite:120,frame:0,fullbright:!1,tics:14,action:null,nextState:925},{sprite:120,frame:1,fullbright:!1,tics:14,action:null,nextState:924},{sprite:121,frame:0,fullbright:!0,tics:4,action:null,nextState:927},{sprite:121,frame:1,fullbright:!0,tics:4,action:null,nextState:928},{sprite:121,frame:2,fullbright:!0,tics:4,action:null,nextState:929},{sprite:121,frame:3,fullbright:!0,tics:4,action:null,nextState:926},{sprite:122,frame:0,fullbright:!0,tics:4,action:null,nextState:931},{sprite:122,frame:1,fullbright:!0,tics:4,action:null,nextState:932},{sprite:122,frame:2,fullbright:!0,tics:4,action:null,nextState:933},{sprite:122,frame:3,fullbright:!0,tics:4,action:null,nextState:930},{sprite:123,frame:0,fullbright:!0,tics:4,action:null,nextState:935},{sprite:123,frame:1,fullbright:!0,tics:4,action:null,nextState:936},{sprite:123,frame:2,fullbright:!0,tics:4,action:null,nextState:937},{sprite:123,frame:3,fullbright:!0,tics:4,action:null,nextState:934},{sprite:124,frame:0,fullbright:!0,tics:4,action:null,nextState:939},{sprite:124,frame:1,fullbright:!0,tics:4,action:null,nextState:940},{sprite:124,frame:2,fullbright:!0,tics:4,action:null,nextState:941},{sprite:124,frame:3,fullbright:!0,tics:4,action:null,nextState:938},{sprite:125,frame:0,fullbright:!0,tics:4,action:null,nextState:943},{sprite:125,frame:1,fullbright:!0,tics:4,action:null,nextState:944},{sprite:125,frame:2,fullbright:!0,tics:4,action:null,nextState:945},{sprite:125,frame:3,fullbright:!0,tics:4,action:null,nextState:942},{sprite:126,frame:0,fullbright:!0,tics:4,action:null,nextState:947},{sprite:126,frame:1,fullbright:!0,tics:4,action:null,nextState:948},{sprite:126,frame:2,fullbright:!0,tics:4,action:null,nextState:949},{sprite:126,frame:3,fullbright:!0,tics:4,action:null,nextState:946},{sprite:127,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:128,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:129,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:130,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:131,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:132,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:133,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:134,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:135,frame:0,fullbright:!1,tics:-1,action:null,nextState:0},{sprite:136,frame:0,fullbright:!0,tics:4,action:null,nextState:960},{sprite:136,frame:1,fullbright:!0,tics:4,action:null,nextState:961},{sprite:136,frame:2,fullbright:!0,tics:4,action:null,nextState:962},{sprite:136,frame:3,fullbright:!0,tics:4,action:null,nextState:959},{sprite:137,frame:0,fullbright:!0,tics:4,action:null,nextState:964},{sprite:137,frame:1,fullbright:!0,tics:4,action:null,nextState:965},{sprite:137,frame:2,fullbright:!0,tics:4,action:null,nextState:966},{sprite:137,frame:3,fullbright:!0,tics:4,action:null,nextState:963}],Re=[{doomedNum:-1,spawnState:149,spawnHealth:100,seeState:150,seeSound:"sfx_None",reactionTime:0,attackSound:"sfx_None",painState:156,painChance:255,painSound:"sfx_plpain",meleeState:0,missileState:154,deathState:158,xdeathState:165,deathSound:"sfx_pldeth",speed:0,radius:1048576,height:3670016,mass:100,damage:0,activeSound:"sfx_None",flags:33557510,raiseState:0},{doomedNum:3004,spawnState:174,spawnHealth:20,seeState:176,seeSound:"sfx_posit1",reactionTime:8,attackSound:"sfx_pistol",painState:187,painChance:200,painSound:"sfx_popain",meleeState:0,missileState:184,deathState:189,xdeathState:194,deathSound:"sfx_podth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:203},{doomedNum:9,spawnState:207,spawnHealth:30,seeState:209,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:220,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:217,deathState:222,xdeathState:227,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:236},{doomedNum:64,spawnState:241,spawnHealth:700,seeState:243,seeSound:"sfx_vilsit",reactionTime:8,attackSound:"0",painState:269,painChance:10,painSound:"sfx_vipain",meleeState:0,missileState:255,deathState:271,xdeathState:0,deathSound:"sfx_vildth",speed:15,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_vilact",flags:4194310,raiseState:0},{doomedNum:-1,spawnState:281,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:66,spawnState:321,spawnHealth:300,seeState:323,seeSound:"sfx_skesit",reactionTime:8,attackSound:"0",painState:343,painChance:100,painSound:"sfx_popain",meleeState:335,missileState:339,deathState:345,xdeathState:0,deathSound:"sfx_skedth",speed:10,radius:1310720,height:3670016,mass:500,damage:0,activeSound:"sfx_skeact",flags:4194310,raiseState:351},{doomedNum:-1,spawnState:316,spawnHealth:1e3,seeState:0,seeSound:"sfx_skeatk",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:318,xdeathState:0,deathSound:"sfx_barexp",speed:655360,radius:720896,height:524288,mass:100,damage:10,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:311,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:67,spawnState:362,spawnHealth:600,seeState:364,seeSound:"sfx_mansit",reactionTime:8,attackSound:"0",painState:386,painChance:80,painSound:"sfx_mnpain",meleeState:0,missileState:376,deathState:388,xdeathState:0,deathSound:"sfx_mandth",speed:8,radius:3145728,height:4194304,mass:1e3,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:398},{doomedNum:-1,spawnState:357,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:359,xdeathState:0,deathSound:"sfx_firxpl",speed:1310720,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:65,spawnState:406,spawnHealth:70,seeState:408,seeSound:"sfx_posit2",reactionTime:8,attackSound:"0",painState:420,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:416,deathState:422,xdeathState:429,deathSound:"sfx_podth2",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:435},{doomedNum:3001,spawnState:442,spawnHealth:60,seeState:444,seeSound:"sfx_bgsit1",reactionTime:8,attackSound:"0",painState:455,painChance:200,painSound:"sfx_popain",meleeState:452,missileState:452,deathState:457,xdeathState:462,deathSound:"sfx_bgdth1",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_bgact",flags:4194310,raiseState:470},{doomedNum:3002,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:496},{doomedNum:58,spawnState:475,spawnHealth:150,seeState:477,seeSound:"sfx_sgtsit",reactionTime:8,attackSound:"sfx_sgtatk",painState:488,painChance:180,painSound:"sfx_dmpain",meleeState:485,missileState:0,deathState:490,xdeathState:0,deathSound:"sfx_sgtdth",speed:10,radius:1966080,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4456454,raiseState:496},{doomedNum:3005,spawnState:502,spawnHealth:400,seeState:503,seeSound:"sfx_cacsit",reactionTime:8,attackSound:"0",painState:507,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:504,deathState:510,xdeathState:0,deathSound:"sfx_cacdth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:516},{doomedNum:3003,spawnState:527,spawnHealth:1e3,seeState:529,seeSound:"sfx_brssit",reactionTime:8,attackSound:"0",painState:540,painChance:50,painSound:"sfx_dmpain",meleeState:537,missileState:537,deathState:542,xdeathState:0,deathSound:"sfx_brsdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:549},{doomedNum:-1,spawnState:522,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:524,xdeathState:0,deathSound:"sfx_firxpl",speed:983040,radius:393216,height:524288,mass:100,damage:8,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:69,spawnState:556,spawnHealth:500,seeState:558,seeSound:"sfx_kntsit",reactionTime:8,attackSound:"0",painState:569,painChance:50,painSound:"sfx_dmpain",meleeState:566,missileState:566,deathState:571,xdeathState:0,deathSound:"sfx_kntdth",speed:8,radius:1572864,height:4194304,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:578},{doomedNum:3006,spawnState:585,spawnHealth:100,seeState:587,seeSound:"0",reactionTime:8,attackSound:"sfx_sklatk",painState:593,painChance:256,painSound:"sfx_dmpain",meleeState:0,missileState:589,deathState:595,xdeathState:0,deathSound:"sfx_firxpl",speed:8,radius:1048576,height:3670016,mass:50,damage:3,activeSound:"sfx_dmact",flags:16902,raiseState:0},{doomedNum:7,spawnState:601,spawnHealth:3e3,seeState:603,seeSound:"sfx_spisit",reactionTime:8,attackSound:"sfx_shotgn",painState:619,painChance:40,painSound:"sfx_dmpain",meleeState:0,missileState:615,deathState:621,xdeathState:0,deathSound:"sfx_spidth",speed:12,radius:8388608,height:6553600,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:68,spawnState:632,spawnHealth:500,seeState:634,seeSound:"sfx_bspsit",reactionTime:8,attackSound:"0",painState:651,painChance:128,painSound:"sfx_dmpain",meleeState:0,missileState:647,deathState:653,xdeathState:0,deathSound:"sfx_bspdth",speed:12,radius:4194304,height:4194304,mass:600,damage:0,activeSound:"sfx_bspact",flags:4194310,raiseState:660},{doomedNum:16,spawnState:674,spawnHealth:4e3,seeState:676,seeSound:"sfx_cybsit",reactionTime:8,attackSound:"0",painState:690,painChance:20,painSound:"sfx_dmpain",meleeState:0,missileState:684,deathState:691,xdeathState:0,deathSound:"sfx_cybdth",speed:16,radius:2621440,height:7208960,mass:1e3,damage:0,activeSound:"sfx_dmact",flags:4194310,raiseState:0},{doomedNum:71,spawnState:701,spawnHealth:400,seeState:702,seeSound:"sfx_pesit",reactionTime:8,attackSound:"0",painState:712,painChance:128,painSound:"sfx_pepain",meleeState:0,missileState:708,deathState:714,xdeathState:0,deathSound:"sfx_pedth",speed:8,radius:2031616,height:3670016,mass:400,damage:0,activeSound:"sfx_dmact",flags:4211206,raiseState:720},{doomedNum:84,spawnState:726,spawnHealth:50,seeState:728,seeSound:"sfx_sssit",reactionTime:8,attackSound:"0",painState:742,painChance:170,painSound:"sfx_popain",meleeState:0,missileState:736,deathState:744,xdeathState:749,deathSound:"sfx_ssdth",speed:8,radius:1310720,height:3670016,mass:100,damage:0,activeSound:"sfx_posact",flags:4194310,raiseState:758},{doomedNum:72,spawnState:763,spawnHealth:100,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:776,painChance:256,painSound:"sfx_keenpn",meleeState:0,missileState:0,deathState:764,xdeathState:0,deathSound:"sfx_keendt",speed:0,radius:1048576,height:4718592,mass:1e7,damage:0,activeSound:"sfx_None",flags:4195078,raiseState:0},{doomedNum:88,spawnState:778,spawnHealth:250,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:779,painChance:255,painSound:"sfx_bospn",meleeState:0,missileState:0,deathState:780,xdeathState:0,deathSound:"sfx_bosdth",speed:0,radius:1048576,height:1048576,mass:1e7,damage:0,activeSound:"sfx_None",flags:6,raiseState:0},{doomedNum:89,spawnState:784,spawnHealth:1e3,seeState:785,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:87,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:2097152,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:787,spawnHealth:1e3,seeState:0,seeSound:"sfx_bospit",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:2097152,mass:100,damage:3,activeSound:"sfx_None",flags:71184,raiseState:0},{doomedNum:-1,spawnState:791,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2035,spawnState:806,spawnHealth:20,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:808,xdeathState:0,deathSound:"sfx_barexp",speed:0,radius:655360,height:2752512,mass:100,damage:0,activeSound:"sfx_None",flags:524294,raiseState:0},{doomedNum:-1,spawnState:97,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:99,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:3,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:102,spawnHealth:1e3,seeState:0,seeSound:"sfx_firsht",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:104,xdeathState:0,deathSound:"sfx_firxpl",speed:655360,radius:393216,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:114,spawnHealth:1e3,seeState:0,seeSound:"sfx_rlaunc",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:127,xdeathState:0,deathSound:"sfx_barexp",speed:1310720,radius:720896,height:524288,mass:100,damage:20,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:107,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:109,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:115,spawnHealth:1e3,seeState:0,seeSound:"0",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:117,xdeathState:0,deathSound:"sfx_rxplod",speed:1638400,radius:851968,height:524288,mass:100,damage:100,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:667,spawnHealth:1e3,seeState:0,seeSound:"sfx_plasma",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:669,xdeathState:0,deathSound:"sfx_firxpl",speed:1638400,radius:851968,height:524288,mass:100,damage:5,activeSound:"sfx_None",flags:67088,raiseState:0},{doomedNum:-1,spawnState:93,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:90,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:-1,spawnState:130,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:-1,spawnState:142,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:14,spawnState:0,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:24,raiseState:0},{doomedNum:-1,spawnState:123,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:528,raiseState:0},{doomedNum:2018,spawnState:802,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2019,spawnState:804,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2014,spawnState:816,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2015,spawnState:822,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:5,spawnState:828,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:13,spawnState:830,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:6,spawnState:832,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:39,spawnState:838,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:38,spawnState:836,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:40,spawnState:834,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:33554433,raiseState:0},{doomedNum:2011,spawnState:840,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2012,spawnState:841,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2013,spawnState:842,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2022,spawnState:848,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2023,spawnState:852,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2024,spawnState:853,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2025,spawnState:861,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2026,spawnState:862,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2045,spawnState:868,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:83,spawnState:857,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:8388609,raiseState:0},{doomedNum:2007,spawnState:870,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2048,spawnState:871,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2010,spawnState:872,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2046,spawnState:873,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2047,spawnState:874,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:17,spawnState:875,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2008,spawnState:876,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2049,spawnState:877,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:8,spawnState:878,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2006,spawnState:879,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2002,spawnState:880,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2005,spawnState:881,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2003,spawnState:882,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2004,spawnState:883,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:2001,spawnState:884,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:82,spawnState:885,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:1,raiseState:0},{doomedNum:85,spawnState:959,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:86,spawnState:963,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:2028,spawnState:886,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:30,spawnState:907,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:31,spawnState:908,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:32,spawnState:909,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:33,spawnState:910,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:37,spawnState:913,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:36,spawnState:924,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:41,spawnState:917,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:42,spawnState:921,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:43,spawnState:914,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:44,spawnState:926,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:45,spawnState:930,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:46,spawnState:934,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:55,spawnState:938,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:56,spawnState:942,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:57,spawnState:946,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:47,spawnState:906,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:48,spawnState:916,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:34,spawnState:911,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:35,spawnState:912,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:49,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:50,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:51,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:52,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:53,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:59,spawnState:902,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:5505024,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:60,spawnState:904,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:61,spawnState:903,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:62,spawnState:905,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:3407872,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:63,spawnState:888,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:4456448,mass:100,damage:0,activeSound:"sfx_None",flags:768,raiseState:0},{doomedNum:22,spawnState:515,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:15,spawnState:164,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:18,spawnState:193,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:21,spawnState:495,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:23,spawnState:600,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:20,spawnState:461,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:19,spawnState:226,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:10,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:12,spawnState:173,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:28,spawnState:894,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:24,spawnState:895,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:0,raiseState:0},{doomedNum:27,spawnState:896,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:29,spawnState:897,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:25,spawnState:899,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:26,spawnState:900,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:54,spawnState:915,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:2097152,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:70,spawnState:813,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:2,raiseState:0},{doomedNum:73,spawnState:950,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:74,spawnState:951,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:5767168,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:75,spawnState:952,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:76,spawnState:953,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:77,spawnState:954,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:78,spawnState:955,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1048576,height:4194304,mass:100,damage:0,activeSound:"sfx_None",flags:770,raiseState:0},{doomedNum:79,spawnState:956,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:80,spawnState:957,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0},{doomedNum:81,spawnState:958,spawnHealth:1e3,seeState:0,seeSound:"sfx_None",reactionTime:8,attackSound:"sfx_None",painState:0,painChance:0,painSound:"sfx_None",meleeState:0,missileState:0,deathState:0,xdeathState:0,deathSound:"sfx_None",speed:0,radius:1310720,height:1048576,mass:100,damage:0,activeSound:"sfx_None",flags:16,raiseState:0}],fl=new Map(Re.map((e,t)=>[e.doomedNum,t]).filter(([e])=>e>=0)),et={S_NULL:0,S_LIGHTDONE:1,S_PUNCH:2,S_PUNCHDOWN:3,S_PUNCHUP:4,S_PUNCH1:5,S_PUNCH2:6,S_PUNCH3:7,S_PUNCH4:8,S_PUNCH5:9,S_PISTOL:10,S_PISTOLDOWN:11,S_PISTOLUP:12,S_PISTOL1:13,S_PISTOL2:14,S_PISTOL3:15,S_PISTOL4:16,S_PISTOLFLASH:17,S_SGUN:18,S_SGUNDOWN:19,S_SGUNUP:20,S_SGUN1:21,S_SGUN2:22,S_SGUN3:23,S_SGUN4:24,S_SGUN5:25,S_SGUN6:26,S_SGUN7:27,S_SGUN8:28,S_SGUN9:29,S_SGUNFLASH1:30,S_SGUNFLASH2:31,S_DSGUN:32,S_DSGUNDOWN:33,S_DSGUNUP:34,S_DSGUN1:35,S_DSGUN2:36,S_DSGUN3:37,S_DSGUN4:38,S_DSGUN5:39,S_DSGUN6:40,S_DSGUN7:41,S_DSGUN8:42,S_DSGUN9:43,S_DSGUN10:44,S_DSNR1:45,S_DSNR2:46,S_DSGUNFLASH1:47,S_DSGUNFLASH2:48,S_CHAIN:49,S_CHAINDOWN:50,S_CHAINUP:51,S_CHAIN1:52,S_CHAIN2:53,S_CHAIN3:54,S_CHAINFLASH1:55,S_CHAINFLASH2:56,S_MISSILE:57,S_MISSILEDOWN:58,S_MISSILEUP:59,S_MISSILE1:60,S_MISSILE2:61,S_MISSILE3:62,S_MISSILEFLASH1:63,S_MISSILEFLASH2:64,S_MISSILEFLASH3:65,S_MISSILEFLASH4:66,S_SAW:67,S_SAWB:68,S_SAWDOWN:69,S_SAWUP:70,S_SAW1:71,S_SAW2:72,S_SAW3:73,S_PLASMA:74,S_PLASMADOWN:75,S_PLASMAUP:76,S_PLASMA1:77,S_PLASMA2:78,S_PLASMAFLASH1:79,S_PLASMAFLASH2:80,S_BFG:81,S_BFGDOWN:82,S_BFGUP:83,S_BFG1:84,S_BFG2:85,S_BFG3:86,S_BFG4:87,S_BFGFLASH1:88,S_BFGFLASH2:89,S_BLOOD1:90,S_BLOOD2:91,S_BLOOD3:92,S_PUFF1:93,S_PUFF2:94,S_PUFF3:95,S_PUFF4:96,S_TBALL1:97,S_TBALL2:98,S_TBALLX1:99,S_TBALLX2:100,S_TBALLX3:101,S_RBALL1:102,S_RBALL2:103,S_RBALLX1:104,S_RBALLX2:105,S_RBALLX3:106,S_PLASBALL:107,S_PLASBALL2:108,S_PLASEXP:109,S_PLASEXP2:110,S_PLASEXP3:111,S_PLASEXP4:112,S_PLASEXP5:113,S_ROCKET:114,S_BFGSHOT:115,S_BFGSHOT2:116,S_BFGLAND:117,S_BFGLAND2:118,S_BFGLAND3:119,S_BFGLAND4:120,S_BFGLAND5:121,S_BFGLAND6:122,S_BFGEXP:123,S_BFGEXP2:124,S_BFGEXP3:125,S_BFGEXP4:126,S_EXPLODE1:127,S_EXPLODE2:128,S_EXPLODE3:129,S_TFOG:130,S_TFOG01:131,S_TFOG02:132,S_TFOG2:133,S_TFOG3:134,S_TFOG4:135,S_TFOG5:136,S_TFOG6:137,S_TFOG7:138,S_TFOG8:139,S_TFOG9:140,S_TFOG10:141,S_IFOG:142,S_IFOG01:143,S_IFOG02:144,S_IFOG2:145,S_IFOG3:146,S_IFOG4:147,S_IFOG5:148,S_PLAY:149,S_PLAY_RUN1:150,S_PLAY_RUN2:151,S_PLAY_RUN3:152,S_PLAY_RUN4:153,S_PLAY_ATK1:154,S_PLAY_ATK2:155,S_PLAY_PAIN:156,S_PLAY_PAIN2:157,S_PLAY_DIE1:158,S_PLAY_DIE2:159,S_PLAY_DIE3:160,S_PLAY_DIE4:161,S_PLAY_DIE5:162,S_PLAY_DIE6:163,S_PLAY_DIE7:164,S_PLAY_XDIE1:165,S_PLAY_XDIE2:166,S_PLAY_XDIE3:167,S_PLAY_XDIE4:168,S_PLAY_XDIE5:169,S_PLAY_XDIE6:170,S_PLAY_XDIE7:171,S_PLAY_XDIE8:172,S_PLAY_XDIE9:173,S_POSS_STND:174,S_POSS_STND2:175,S_POSS_RUN1:176,S_POSS_RUN2:177,S_POSS_RUN3:178,S_POSS_RUN4:179,S_POSS_RUN5:180,S_POSS_RUN6:181,S_POSS_RUN7:182,S_POSS_RUN8:183,S_POSS_ATK1:184,S_POSS_ATK2:185,S_POSS_ATK3:186,S_POSS_PAIN:187,S_POSS_PAIN2:188,S_POSS_DIE1:189,S_POSS_DIE2:190,S_POSS_DIE3:191,S_POSS_DIE4:192,S_POSS_DIE5:193,S_POSS_XDIE1:194,S_POSS_XDIE2:195,S_POSS_XDIE3:196,S_POSS_XDIE4:197,S_POSS_XDIE5:198,S_POSS_XDIE6:199,S_POSS_XDIE7:200,S_POSS_XDIE8:201,S_POSS_XDIE9:202,S_POSS_RAISE1:203,S_POSS_RAISE2:204,S_POSS_RAISE3:205,S_POSS_RAISE4:206,S_SPOS_STND:207,S_SPOS_STND2:208,S_SPOS_RUN1:209,S_SPOS_RUN2:210,S_SPOS_RUN3:211,S_SPOS_RUN4:212,S_SPOS_RUN5:213,S_SPOS_RUN6:214,S_SPOS_RUN7:215,S_SPOS_RUN8:216,S_SPOS_ATK1:217,S_SPOS_ATK2:218,S_SPOS_ATK3:219,S_SPOS_PAIN:220,S_SPOS_PAIN2:221,S_SPOS_DIE1:222,S_SPOS_DIE2:223,S_SPOS_DIE3:224,S_SPOS_DIE4:225,S_SPOS_DIE5:226,S_SPOS_XDIE1:227,S_SPOS_XDIE2:228,S_SPOS_XDIE3:229,S_SPOS_XDIE4:230,S_SPOS_XDIE5:231,S_SPOS_XDIE6:232,S_SPOS_XDIE7:233,S_SPOS_XDIE8:234,S_SPOS_XDIE9:235,S_SPOS_RAISE1:236,S_SPOS_RAISE2:237,S_SPOS_RAISE3:238,S_SPOS_RAISE4:239,S_SPOS_RAISE5:240,S_VILE_STND:241,S_VILE_STND2:242,S_VILE_RUN1:243,S_VILE_RUN2:244,S_VILE_RUN3:245,S_VILE_RUN4:246,S_VILE_RUN5:247,S_VILE_RUN6:248,S_VILE_RUN7:249,S_VILE_RUN8:250,S_VILE_RUN9:251,S_VILE_RUN10:252,S_VILE_RUN11:253,S_VILE_RUN12:254,S_VILE_ATK1:255,S_VILE_ATK2:256,S_VILE_ATK3:257,S_VILE_ATK4:258,S_VILE_ATK5:259,S_VILE_ATK6:260,S_VILE_ATK7:261,S_VILE_ATK8:262,S_VILE_ATK9:263,S_VILE_ATK10:264,S_VILE_ATK11:265,S_VILE_HEAL1:266,S_VILE_HEAL2:267,S_VILE_HEAL3:268,S_VILE_PAIN:269,S_VILE_PAIN2:270,S_VILE_DIE1:271,S_VILE_DIE2:272,S_VILE_DIE3:273,S_VILE_DIE4:274,S_VILE_DIE5:275,S_VILE_DIE6:276,S_VILE_DIE7:277,S_VILE_DIE8:278,S_VILE_DIE9:279,S_VILE_DIE10:280,S_FIRE1:281,S_FIRE2:282,S_FIRE3:283,S_FIRE4:284,S_FIRE5:285,S_FIRE6:286,S_FIRE7:287,S_FIRE8:288,S_FIRE9:289,S_FIRE10:290,S_FIRE11:291,S_FIRE12:292,S_FIRE13:293,S_FIRE14:294,S_FIRE15:295,S_FIRE16:296,S_FIRE17:297,S_FIRE18:298,S_FIRE19:299,S_FIRE20:300,S_FIRE21:301,S_FIRE22:302,S_FIRE23:303,S_FIRE24:304,S_FIRE25:305,S_FIRE26:306,S_FIRE27:307,S_FIRE28:308,S_FIRE29:309,S_FIRE30:310,S_SMOKE1:311,S_SMOKE2:312,S_SMOKE3:313,S_SMOKE4:314,S_SMOKE5:315,S_TRACER:316,S_TRACER2:317,S_TRACEEXP1:318,S_TRACEEXP2:319,S_TRACEEXP3:320,S_SKEL_STND:321,S_SKEL_STND2:322,S_SKEL_RUN1:323,S_SKEL_RUN2:324,S_SKEL_RUN3:325,S_SKEL_RUN4:326,S_SKEL_RUN5:327,S_SKEL_RUN6:328,S_SKEL_RUN7:329,S_SKEL_RUN8:330,S_SKEL_RUN9:331,S_SKEL_RUN10:332,S_SKEL_RUN11:333,S_SKEL_RUN12:334,S_SKEL_FIST1:335,S_SKEL_FIST2:336,S_SKEL_FIST3:337,S_SKEL_FIST4:338,S_SKEL_MISS1:339,S_SKEL_MISS2:340,S_SKEL_MISS3:341,S_SKEL_MISS4:342,S_SKEL_PAIN:343,S_SKEL_PAIN2:344,S_SKEL_DIE1:345,S_SKEL_DIE2:346,S_SKEL_DIE3:347,S_SKEL_DIE4:348,S_SKEL_DIE5:349,S_SKEL_DIE6:350,S_SKEL_RAISE1:351,S_SKEL_RAISE2:352,S_SKEL_RAISE3:353,S_SKEL_RAISE4:354,S_SKEL_RAISE5:355,S_SKEL_RAISE6:356,S_FATSHOT1:357,S_FATSHOT2:358,S_FATSHOTX1:359,S_FATSHOTX2:360,S_FATSHOTX3:361,S_FATT_STND:362,S_FATT_STND2:363,S_FATT_RUN1:364,S_FATT_RUN2:365,S_FATT_RUN3:366,S_FATT_RUN4:367,S_FATT_RUN5:368,S_FATT_RUN6:369,S_FATT_RUN7:370,S_FATT_RUN8:371,S_FATT_RUN9:372,S_FATT_RUN10:373,S_FATT_RUN11:374,S_FATT_RUN12:375,S_FATT_ATK1:376,S_FATT_ATK2:377,S_FATT_ATK3:378,S_FATT_ATK4:379,S_FATT_ATK5:380,S_FATT_ATK6:381,S_FATT_ATK7:382,S_FATT_ATK8:383,S_FATT_ATK9:384,S_FATT_ATK10:385,S_FATT_PAIN:386,S_FATT_PAIN2:387,S_FATT_DIE1:388,S_FATT_DIE2:389,S_FATT_DIE3:390,S_FATT_DIE4:391,S_FATT_DIE5:392,S_FATT_DIE6:393,S_FATT_DIE7:394,S_FATT_DIE8:395,S_FATT_DIE9:396,S_FATT_DIE10:397,S_FATT_RAISE1:398,S_FATT_RAISE2:399,S_FATT_RAISE3:400,S_FATT_RAISE4:401,S_FATT_RAISE5:402,S_FATT_RAISE6:403,S_FATT_RAISE7:404,S_FATT_RAISE8:405,S_CPOS_STND:406,S_CPOS_STND2:407,S_CPOS_RUN1:408,S_CPOS_RUN2:409,S_CPOS_RUN3:410,S_CPOS_RUN4:411,S_CPOS_RUN5:412,S_CPOS_RUN6:413,S_CPOS_RUN7:414,S_CPOS_RUN8:415,S_CPOS_ATK1:416,S_CPOS_ATK2:417,S_CPOS_ATK3:418,S_CPOS_ATK4:419,S_CPOS_PAIN:420,S_CPOS_PAIN2:421,S_CPOS_DIE1:422,S_CPOS_DIE2:423,S_CPOS_DIE3:424,S_CPOS_DIE4:425,S_CPOS_DIE5:426,S_CPOS_DIE6:427,S_CPOS_DIE7:428,S_CPOS_XDIE1:429,S_CPOS_XDIE2:430,S_CPOS_XDIE3:431,S_CPOS_XDIE4:432,S_CPOS_XDIE5:433,S_CPOS_XDIE6:434,S_CPOS_RAISE1:435,S_CPOS_RAISE2:436,S_CPOS_RAISE3:437,S_CPOS_RAISE4:438,S_CPOS_RAISE5:439,S_CPOS_RAISE6:440,S_CPOS_RAISE7:441,S_TROO_STND:442,S_TROO_STND2:443,S_TROO_RUN1:444,S_TROO_RUN2:445,S_TROO_RUN3:446,S_TROO_RUN4:447,S_TROO_RUN5:448,S_TROO_RUN6:449,S_TROO_RUN7:450,S_TROO_RUN8:451,S_TROO_ATK1:452,S_TROO_ATK2:453,S_TROO_ATK3:454,S_TROO_PAIN:455,S_TROO_PAIN2:456,S_TROO_DIE1:457,S_TROO_DIE2:458,S_TROO_DIE3:459,S_TROO_DIE4:460,S_TROO_DIE5:461,S_TROO_XDIE1:462,S_TROO_XDIE2:463,S_TROO_XDIE3:464,S_TROO_XDIE4:465,S_TROO_XDIE5:466,S_TROO_XDIE6:467,S_TROO_XDIE7:468,S_TROO_XDIE8:469,S_TROO_RAISE1:470,S_TROO_RAISE2:471,S_TROO_RAISE3:472,S_TROO_RAISE4:473,S_TROO_RAISE5:474,S_SARG_STND:475,S_SARG_STND2:476,S_SARG_RUN1:477,S_SARG_RUN2:478,S_SARG_RUN3:479,S_SARG_RUN4:480,S_SARG_RUN5:481,S_SARG_RUN6:482,S_SARG_RUN7:483,S_SARG_RUN8:484,S_SARG_ATK1:485,S_SARG_ATK2:486,S_SARG_ATK3:487,S_SARG_PAIN:488,S_SARG_PAIN2:489,S_SARG_DIE1:490,S_SARG_DIE2:491,S_SARG_DIE3:492,S_SARG_DIE4:493,S_SARG_DIE5:494,S_SARG_DIE6:495,S_SARG_RAISE1:496,S_SARG_RAISE2:497,S_SARG_RAISE3:498,S_SARG_RAISE4:499,S_SARG_RAISE5:500,S_SARG_RAISE6:501,S_HEAD_STND:502,S_HEAD_RUN1:503,S_HEAD_ATK1:504,S_HEAD_ATK2:505,S_HEAD_ATK3:506,S_HEAD_PAIN:507,S_HEAD_PAIN2:508,S_HEAD_PAIN3:509,S_HEAD_DIE1:510,S_HEAD_DIE2:511,S_HEAD_DIE3:512,S_HEAD_DIE4:513,S_HEAD_DIE5:514,S_HEAD_DIE6:515,S_HEAD_RAISE1:516,S_HEAD_RAISE2:517,S_HEAD_RAISE3:518,S_HEAD_RAISE4:519,S_HEAD_RAISE5:520,S_HEAD_RAISE6:521,S_BRBALL1:522,S_BRBALL2:523,S_BRBALLX1:524,S_BRBALLX2:525,S_BRBALLX3:526,S_BOSS_STND:527,S_BOSS_STND2:528,S_BOSS_RUN1:529,S_BOSS_RUN2:530,S_BOSS_RUN3:531,S_BOSS_RUN4:532,S_BOSS_RUN5:533,S_BOSS_RUN6:534,S_BOSS_RUN7:535,S_BOSS_RUN8:536,S_BOSS_ATK1:537,S_BOSS_ATK2:538,S_BOSS_ATK3:539,S_BOSS_PAIN:540,S_BOSS_PAIN2:541,S_BOSS_DIE1:542,S_BOSS_DIE2:543,S_BOSS_DIE3:544,S_BOSS_DIE4:545,S_BOSS_DIE5:546,S_BOSS_DIE6:547,S_BOSS_DIE7:548,S_BOSS_RAISE1:549,S_BOSS_RAISE2:550,S_BOSS_RAISE3:551,S_BOSS_RAISE4:552,S_BOSS_RAISE5:553,S_BOSS_RAISE6:554,S_BOSS_RAISE7:555,S_BOS2_STND:556,S_BOS2_STND2:557,S_BOS2_RUN1:558,S_BOS2_RUN2:559,S_BOS2_RUN3:560,S_BOS2_RUN4:561,S_BOS2_RUN5:562,S_BOS2_RUN6:563,S_BOS2_RUN7:564,S_BOS2_RUN8:565,S_BOS2_ATK1:566,S_BOS2_ATK2:567,S_BOS2_ATK3:568,S_BOS2_PAIN:569,S_BOS2_PAIN2:570,S_BOS2_DIE1:571,S_BOS2_DIE2:572,S_BOS2_DIE3:573,S_BOS2_DIE4:574,S_BOS2_DIE5:575,S_BOS2_DIE6:576,S_BOS2_DIE7:577,S_BOS2_RAISE1:578,S_BOS2_RAISE2:579,S_BOS2_RAISE3:580,S_BOS2_RAISE4:581,S_BOS2_RAISE5:582,S_BOS2_RAISE6:583,S_BOS2_RAISE7:584,S_SKULL_STND:585,S_SKULL_STND2:586,S_SKULL_RUN1:587,S_SKULL_RUN2:588,S_SKULL_ATK1:589,S_SKULL_ATK2:590,S_SKULL_ATK3:591,S_SKULL_ATK4:592,S_SKULL_PAIN:593,S_SKULL_PAIN2:594,S_SKULL_DIE1:595,S_SKULL_DIE2:596,S_SKULL_DIE3:597,S_SKULL_DIE4:598,S_SKULL_DIE5:599,S_SKULL_DIE6:600,S_SPID_STND:601,S_SPID_STND2:602,S_SPID_RUN1:603,S_SPID_RUN2:604,S_SPID_RUN3:605,S_SPID_RUN4:606,S_SPID_RUN5:607,S_SPID_RUN6:608,S_SPID_RUN7:609,S_SPID_RUN8:610,S_SPID_RUN9:611,S_SPID_RUN10:612,S_SPID_RUN11:613,S_SPID_RUN12:614,S_SPID_ATK1:615,S_SPID_ATK2:616,S_SPID_ATK3:617,S_SPID_ATK4:618,S_SPID_PAIN:619,S_SPID_PAIN2:620,S_SPID_DIE1:621,S_SPID_DIE2:622,S_SPID_DIE3:623,S_SPID_DIE4:624,S_SPID_DIE5:625,S_SPID_DIE6:626,S_SPID_DIE7:627,S_SPID_DIE8:628,S_SPID_DIE9:629,S_SPID_DIE10:630,S_SPID_DIE11:631,S_BSPI_STND:632,S_BSPI_STND2:633,S_BSPI_SIGHT:634,S_BSPI_RUN1:635,S_BSPI_RUN2:636,S_BSPI_RUN3:637,S_BSPI_RUN4:638,S_BSPI_RUN5:639,S_BSPI_RUN6:640,S_BSPI_RUN7:641,S_BSPI_RUN8:642,S_BSPI_RUN9:643,S_BSPI_RUN10:644,S_BSPI_RUN11:645,S_BSPI_RUN12:646,S_BSPI_ATK1:647,S_BSPI_ATK2:648,S_BSPI_ATK3:649,S_BSPI_ATK4:650,S_BSPI_PAIN:651,S_BSPI_PAIN2:652,S_BSPI_DIE1:653,S_BSPI_DIE2:654,S_BSPI_DIE3:655,S_BSPI_DIE4:656,S_BSPI_DIE5:657,S_BSPI_DIE6:658,S_BSPI_DIE7:659,S_BSPI_RAISE1:660,S_BSPI_RAISE2:661,S_BSPI_RAISE3:662,S_BSPI_RAISE4:663,S_BSPI_RAISE5:664,S_BSPI_RAISE6:665,S_BSPI_RAISE7:666,S_ARACH_PLAZ:667,S_ARACH_PLAZ2:668,S_ARACH_PLEX:669,S_ARACH_PLEX2:670,S_ARACH_PLEX3:671,S_ARACH_PLEX4:672,S_ARACH_PLEX5:673,S_CYBER_STND:674,S_CYBER_STND2:675,S_CYBER_RUN1:676,S_CYBER_RUN2:677,S_CYBER_RUN3:678,S_CYBER_RUN4:679,S_CYBER_RUN5:680,S_CYBER_RUN6:681,S_CYBER_RUN7:682,S_CYBER_RUN8:683,S_CYBER_ATK1:684,S_CYBER_ATK2:685,S_CYBER_ATK3:686,S_CYBER_ATK4:687,S_CYBER_ATK5:688,S_CYBER_ATK6:689,S_CYBER_PAIN:690,S_CYBER_DIE1:691,S_CYBER_DIE2:692,S_CYBER_DIE3:693,S_CYBER_DIE4:694,S_CYBER_DIE5:695,S_CYBER_DIE6:696,S_CYBER_DIE7:697,S_CYBER_DIE8:698,S_CYBER_DIE9:699,S_CYBER_DIE10:700,S_PAIN_STND:701,S_PAIN_RUN1:702,S_PAIN_RUN2:703,S_PAIN_RUN3:704,S_PAIN_RUN4:705,S_PAIN_RUN5:706,S_PAIN_RUN6:707,S_PAIN_ATK1:708,S_PAIN_ATK2:709,S_PAIN_ATK3:710,S_PAIN_ATK4:711,S_PAIN_PAIN:712,S_PAIN_PAIN2:713,S_PAIN_DIE1:714,S_PAIN_DIE2:715,S_PAIN_DIE3:716,S_PAIN_DIE4:717,S_PAIN_DIE5:718,S_PAIN_DIE6:719,S_PAIN_RAISE1:720,S_PAIN_RAISE2:721,S_PAIN_RAISE3:722,S_PAIN_RAISE4:723,S_PAIN_RAISE5:724,S_PAIN_RAISE6:725,S_SSWV_STND:726,S_SSWV_STND2:727,S_SSWV_RUN1:728,S_SSWV_RUN2:729,S_SSWV_RUN3:730,S_SSWV_RUN4:731,S_SSWV_RUN5:732,S_SSWV_RUN6:733,S_SSWV_RUN7:734,S_SSWV_RUN8:735,S_SSWV_ATK1:736,S_SSWV_ATK2:737,S_SSWV_ATK3:738,S_SSWV_ATK4:739,S_SSWV_ATK5:740,S_SSWV_ATK6:741,S_SSWV_PAIN:742,S_SSWV_PAIN2:743,S_SSWV_DIE1:744,S_SSWV_DIE2:745,S_SSWV_DIE3:746,S_SSWV_DIE4:747,S_SSWV_DIE5:748,S_SSWV_XDIE1:749,S_SSWV_XDIE2:750,S_SSWV_XDIE3:751,S_SSWV_XDIE4:752,S_SSWV_XDIE5:753,S_SSWV_XDIE6:754,S_SSWV_XDIE7:755,S_SSWV_XDIE8:756,S_SSWV_XDIE9:757,S_SSWV_RAISE1:758,S_SSWV_RAISE2:759,S_SSWV_RAISE3:760,S_SSWV_RAISE4:761,S_SSWV_RAISE5:762,S_KEENSTND:763,S_COMMKEEN:764,S_COMMKEEN2:765,S_COMMKEEN3:766,S_COMMKEEN4:767,S_COMMKEEN5:768,S_COMMKEEN6:769,S_COMMKEEN7:770,S_COMMKEEN8:771,S_COMMKEEN9:772,S_COMMKEEN10:773,S_COMMKEEN11:774,S_COMMKEEN12:775,S_KEENPAIN:776,S_KEENPAIN2:777,S_BRAIN:778,S_BRAIN_PAIN:779,S_BRAIN_DIE1:780,S_BRAIN_DIE2:781,S_BRAIN_DIE3:782,S_BRAIN_DIE4:783,S_BRAINEYE:784,S_BRAINEYESEE:785,S_BRAINEYE1:786,S_SPAWN1:787,S_SPAWN2:788,S_SPAWN3:789,S_SPAWN4:790,S_SPAWNFIRE1:791,S_SPAWNFIRE2:792,S_SPAWNFIRE3:793,S_SPAWNFIRE4:794,S_SPAWNFIRE5:795,S_SPAWNFIRE6:796,S_SPAWNFIRE7:797,S_SPAWNFIRE8:798,S_BRAINEXPLODE1:799,S_BRAINEXPLODE2:800,S_BRAINEXPLODE3:801,S_ARM1:802,S_ARM1A:803,S_ARM2:804,S_ARM2A:805,S_BAR1:806,S_BAR2:807,S_BEXP:808,S_BEXP2:809,S_BEXP3:810,S_BEXP4:811,S_BEXP5:812,S_BBAR1:813,S_BBAR2:814,S_BBAR3:815,S_BON1:816,S_BON1A:817,S_BON1B:818,S_BON1C:819,S_BON1D:820,S_BON1E:821,S_BON2:822,S_BON2A:823,S_BON2B:824,S_BON2C:825,S_BON2D:826,S_BON2E:827,S_BKEY:828,S_BKEY2:829,S_RKEY:830,S_RKEY2:831,S_YKEY:832,S_YKEY2:833,S_BSKULL:834,S_BSKULL2:835,S_RSKULL:836,S_RSKULL2:837,S_YSKULL:838,S_YSKULL2:839,S_STIM:840,S_MEDI:841,S_SOUL:842,S_SOUL2:843,S_SOUL3:844,S_SOUL4:845,S_SOUL5:846,S_SOUL6:847,S_PINV:848,S_PINV2:849,S_PINV3:850,S_PINV4:851,S_PSTR:852,S_PINS:853,S_PINS2:854,S_PINS3:855,S_PINS4:856,S_MEGA:857,S_MEGA2:858,S_MEGA3:859,S_MEGA4:860,S_SUIT:861,S_PMAP:862,S_PMAP2:863,S_PMAP3:864,S_PMAP4:865,S_PMAP5:866,S_PMAP6:867,S_PVIS:868,S_PVIS2:869,S_CLIP:870,S_AMMO:871,S_ROCK:872,S_BROK:873,S_CELL:874,S_CELP:875,S_SHEL:876,S_SBOX:877,S_BPAK:878,S_BFUG:879,S_MGUN:880,S_CSAW:881,S_LAUN:882,S_PLAS:883,S_SHOT:884,S_SHOT2:885,S_COLU:886,S_STALAG:887,S_BLOODYTWITCH:888,S_BLOODYTWITCH2:889,S_BLOODYTWITCH3:890,S_BLOODYTWITCH4:891,S_DEADTORSO:892,S_DEADBOTTOM:893,S_HEADSONSTICK:894,S_GIBS:895,S_HEADONASTICK:896,S_HEADCANDLES:897,S_HEADCANDLES2:898,S_DEADSTICK:899,S_LIVESTICK:900,S_LIVESTICK2:901,S_MEAT2:902,S_MEAT3:903,S_MEAT4:904,S_MEAT5:905,S_STALAGTITE:906,S_TALLGRNCOL:907,S_SHRTGRNCOL:908,S_TALLREDCOL:909,S_SHRTREDCOL:910,S_CANDLESTIK:911,S_CANDELABRA:912,S_SKULLCOL:913,S_TORCHTREE:914,S_BIGTREE:915,S_TECHPILLAR:916,S_EVILEYE:917,S_EVILEYE2:918,S_EVILEYE3:919,S_EVILEYE4:920,S_FLOATSKULL:921,S_FLOATSKULL2:922,S_FLOATSKULL3:923,S_HEARTCOL:924,S_HEARTCOL2:925,S_BLUETORCH:926,S_BLUETORCH2:927,S_BLUETORCH3:928,S_BLUETORCH4:929,S_GREENTORCH:930,S_GREENTORCH2:931,S_GREENTORCH3:932,S_GREENTORCH4:933,S_REDTORCH:934,S_REDTORCH2:935,S_REDTORCH3:936,S_REDTORCH4:937,S_BTORCHSHRT:938,S_BTORCHSHRT2:939,S_BTORCHSHRT3:940,S_BTORCHSHRT4:941,S_GTORCHSHRT:942,S_GTORCHSHRT2:943,S_GTORCHSHRT3:944,S_GTORCHSHRT4:945,S_RTORCHSHRT:946,S_RTORCHSHRT2:947,S_RTORCHSHRT3:948,S_RTORCHSHRT4:949,S_HANGNOGUTS:950,S_HANGBNOBRAIN:951,S_HANGTLOOKDN:952,S_HANGTSKULL:953,S_HANGTLOOKUP:954,S_HANGTNOBRAIN:955,S_COLONGIBS:956,S_SMALLPOOL:957,S_BRAINSTEM:958,S_TECHLAMP:959,S_TECHLAMP2:960,S_TECHLAMP3:961,S_TECHLAMP4:962,S_TECH2LAMP:963,S_TECH2LAMP2:964,S_TECH2LAMP3:965,S_TECH2LAMP4:966},$={MT_PLAYER:0,MT_POSSESSED:1,MT_SHOTGUY:2,MT_VILE:3,MT_FIRE:4,MT_UNDEAD:5,MT_TRACER:6,MT_SMOKE:7,MT_FATSO:8,MT_FATSHOT:9,MT_CHAINGUY:10,MT_TROOP:11,MT_SERGEANT:12,MT_SHADOWS:13,MT_HEAD:14,MT_BRUISER:15,MT_BRUISERSHOT:16,MT_KNIGHT:17,MT_SKULL:18,MT_SPIDER:19,MT_BABY:20,MT_CYBORG:21,MT_PAIN:22,MT_WOLFSS:23,MT_KEEN:24,MT_BOSSBRAIN:25,MT_BOSSSPIT:26,MT_BOSSTARGET:27,MT_SPAWNSHOT:28,MT_SPAWNFIRE:29,MT_BARREL:30,MT_TROOPSHOT:31,MT_HEADSHOT:32,MT_ROCKET:33,MT_PLASMA:34,MT_BFG:35,MT_ARACHPLAZ:36,MT_PUFF:37,MT_BLOOD:38,MT_TFOG:39,MT_IFOG:40,MT_TELEPORTMAN:41,MT_EXTRABFG:42,MT_MISC0:43,MT_MISC1:44,MT_MISC2:45,MT_MISC3:46,MT_MISC4:47,MT_MISC5:48,MT_MISC6:49,MT_MISC7:50,MT_MISC8:51,MT_MISC9:52,MT_MISC10:53,MT_MISC11:54,MT_MISC12:55,MT_INV:56,MT_MISC13:57,MT_INS:58,MT_MISC14:59,MT_MISC15:60,MT_MISC16:61,MT_MEGA:62,MT_CLIP:63,MT_MISC17:64,MT_MISC18:65,MT_MISC19:66,MT_MISC20:67,MT_MISC21:68,MT_MISC22:69,MT_MISC23:70,MT_MISC24:71,MT_MISC25:72,MT_CHAINGUN:73,MT_MISC26:74,MT_MISC27:75,MT_MISC28:76,MT_SHOTGUN:77,MT_SUPERSHOTGUN:78,MT_MISC29:79,MT_MISC30:80,MT_MISC31:81,MT_MISC32:82,MT_MISC33:83,MT_MISC34:84,MT_MISC35:85,MT_MISC36:86,MT_MISC37:87,MT_MISC38:88,MT_MISC39:89,MT_MISC40:90,MT_MISC41:91,MT_MISC42:92,MT_MISC43:93,MT_MISC44:94,MT_MISC45:95,MT_MISC46:96,MT_MISC47:97,MT_MISC48:98,MT_MISC49:99,MT_MISC50:100,MT_MISC51:101,MT_MISC52:102,MT_MISC53:103,MT_MISC54:104,MT_MISC55:105,MT_MISC56:106,MT_MISC57:107,MT_MISC58:108,MT_MISC59:109,MT_MISC60:110,MT_MISC61:111,MT_MISC62:112,MT_MISC63:113,MT_MISC64:114,MT_MISC65:115,MT_MISC66:116,MT_MISC67:117,MT_MISC68:118,MT_MISC69:119,MT_MISC70:120,MT_MISC71:121,MT_MISC72:122,MT_MISC73:123,MT_MISC74:124,MT_MISC75:125,MT_MISC76:126,MT_MISC77:127,MT_MISC78:128,MT_MISC79:129,MT_MISC80:130,MT_MISC81:131,MT_MISC82:132,MT_MISC83:133,MT_MISC84:134,MT_MISC85:135,MT_MISC86:136},dl=["A_BFGSpray","A_BFGsound","A_BabyMetal","A_BossDeath","A_BrainAwake","A_BrainDie","A_BrainExplode","A_BrainPain","A_BrainScream","A_BrainSpit","A_BruisAttack","A_BspiAttack","A_CPosAttack","A_CPosRefire","A_Chase","A_CheckReload","A_CloseShotgun2","A_CyberAttack","A_Explode","A_FaceTarget","A_Fall","A_FatAttack1","A_FatAttack2","A_FatAttack3","A_FatRaise","A_Fire","A_FireBFG","A_FireCGun","A_FireCrackle","A_FireMissile","A_FirePistol","A_FirePlasma","A_FireShotgun","A_FireShotgun2","A_GunFlash","A_HeadAttack","A_Hoof","A_KeenDie","A_Light0","A_Light1","A_Light2","A_LoadShotgun2","A_Look","A_Lower","A_Metal","A_OpenShotgun2","A_Pain","A_PainAttack","A_PainDie","A_PlayerScream","A_PosAttack","A_Punch","A_Raise","A_ReFire","A_SPosAttack","A_SargAttack","A_Saw","A_Scream","A_SkelFist","A_SkelMissile","A_SkelWhoosh","A_SkullAttack","A_SpawnFly","A_SpawnSound","A_SpidRefire","A_StartFire","A_Tracer","A_TroopAttack","A_VileAttack","A_VileChase","A_VileStart","A_VileTarget","A_WeaponReady","A_XScream"],ft=[{ammo:4,upState:4,downState:3,readyState:2,atkState:5,flashState:0},{ammo:0,upState:12,downState:11,readyState:10,atkState:13,flashState:17},{ammo:1,upState:20,downState:19,readyState:18,atkState:21,flashState:30},{ammo:0,upState:51,downState:50,readyState:49,atkState:52,flashState:55},{ammo:3,upState:59,downState:58,readyState:57,atkState:60,flashState:63},{ammo:2,upState:76,downState:75,readyState:74,atkState:77,flashState:79},{ammo:2,upState:83,downState:82,readyState:81,atkState:84,flashState:88},{ammo:4,upState:70,downState:69,readyState:67,atkState:71,flashState:0},{ammo:1,upState:34,downState:33,readyState:32,atkState:35,flashState:47}],ge={wp_fist:0,wp_pistol:1,wp_shotgun:2,wp_chaingun:3,wp_missile:4,wp_plasma:5,wp_bfg:6,wp_chainsaw:7,wp_supershotgun:8,wp_nochange:9},bt={am_clip:0,am_shell:1,am_cell:2,am_misl:3,am_noammo:4},Xr=[200,50,300,50],ml=[10,4,20,1];function ce(e,t){let n=e>>16,r=e&65535,a=t>>16,o=t&65535;return(Math.imul(n,a)<<16)+Math.imul(n,o)+Math.imul(r,a)+(r*o>>>16)|0}function ht(e,t){let n=Math.abs(e)|0,r=Math.abs(t)|0;return n>>14>=r?(e^t)<0?-2147483648:2147483647:r6(e/t*65536)}function r6(e){return Math.trunc(e)|0}function pl(e,t,n,r,a){if(e.length===0)return e;let o=s=>(s.x-t)*a-(s.y-n)*r,i=[];for(let s=0;s<e.length;s++){let l=e[s],c=e[(s+1)%e.length],u=o(l),f=o(c);if(u>=0&&i.push(l),u<0&&f>0||u>0&&f<0){let h=u/(u-f);i.push({x:l.x+h*(c.x-l.x),y:l.y+h*(c.y-l.y)})}}return i}function hl(e,t=.01){let n=[];for(let r of e){let a=n[n.length-1];a&&Math.abs(r.x-a.x)<t&&Math.abs(r.y-a.y)<t||n.push(r)}for(;n.length>1;){let r=n[0],a=n[n.length-1];if(Math.abs(r.x-a.x)<t&&Math.abs(r.y-a.y)<t)n.pop();else break}return n}function a6(e){let r=new Map,a=[],o=[];for(let i of e)if(i)for(let s=0;s<i.length;s++)a.push({poly:i,i:s});for(let i of a){let s=i.poly[i.i],l=Math.floor(s.x/2),c=Math.floor(s.y/2),u=null;for(let f=-1;f<=1&&!u;f++)for(let h=-1;h<=1&&!u;h++){let m=r.get(`${l+f},${c+h}`);if(m){for(let b of m)if((b.x-s.x)**2+(b.y-s.y)**2<1.44){u=b;break}}}if(!u){u={x:s.x,y:s.y,sx:0,sy:0,n:0};let f=`${l},${c}`,h=r.get(f);h||r.set(f,h=[]),h.push(u)}u.sx+=s.x,u.sy+=s.y,u.n++,o.push(u)}for(let i=0;i<a.length;i++){let s=o[i];a[i].poly[a[i].i].x=s.sx/s.n,a[i].poly[a[i].i].y=s.sy/s.n}for(let i=0;i<e.length;i++)e[i]&&(e[i]=hl(e[i]))}function o6(e){let a=new Map,o=new Set;for(let i of e)if(i)for(let s of i){let l=`${Math.round(s.x*4)},${Math.round(s.y*4)}`;if(o.has(l))continue;o.add(l);let c=`${Math.floor(s.x/8)},${Math.floor(s.y/8)}`,u=a.get(c);u||a.set(c,u=[]),u.push(s)}for(let i=0;i<e.length;i++){let s=e[i];if(!s||s.length<3)continue;let l=0;for(let h=0;h<s.length;h++){let m=s[h],b=s[(h+1)%s.length];l+=m.x*b.y-b.x*m.y}let c=l>=0?1:-1,u=[];for(let h=0;h<s.length;h++){let m=s[h],b=s[(h+1)%s.length];u.push(m);let x=b.x-m.x,S=b.y-m.y,d=Math.hypot(x,S);if(d<2*1.5)continue;let g=x/d,v=S/d,p=[],w=Math.min(m.x,b.x)-2.5,C=Math.max(m.x,b.x)+2.5,R=Math.min(m.y,b.y)-2.5,y=Math.max(m.y,b.y)+2.5;for(let A=Math.floor(w/8);A<=Math.floor(C/8);A++)for(let E=Math.floor(R/8);E<=Math.floor(y/8);E++){let Z=a.get(`${A},${E}`);if(Z)for(let j of Z){let ne=(j.x-m.x)*g+(j.y-m.y)*v;if(ne<1.5||ne>d-1.5)continue;let Se=(x*(j.y-m.y)-S*(j.x-m.x))/d;Math.abs(Se)>=2.5||Se*c>.05||Math.abs(Se)>.25*Math.min(ne,d-ne)||p.push({t:ne,v:j})}}p.sort((A,E)=>A.t-E.t);for(let A of p)u.push({x:A.v.x,y:A.v.y,ins:!0})}let f=!0;for(;f&&u.length>3;){f=!1;for(let h=0;h<u.length;h++){let m=u[(h-1+u.length)%u.length],b=u[h],x=u[(h+1)%u.length],S=(b.x-m.x)*(x.y-b.y)-(b.y-m.y)*(x.x-b.x),d=Math.hypot(b.x-m.x,b.y-m.y)*Math.hypot(x.x-b.x,x.y-b.y)||1;if(S/d*c>=-.002)continue;let g=b.ins,v=m.ins,p=x.ins,w=g?h:v?(h-1+u.length)%u.length:p?(h+1)%u.length:-1;if(w>=0){u.splice(w,1),f=!0;break}}}e[i]=hl(u)}}function _u(e){let t=new Array(e.subSectors.length),n=1/0,r=1/0,a=-1/0,o=-1/0;for(let c of e.vertexes)c.x<n&&(n=c.x),c.y<r&&(r=c.y),c.x>a&&(a=c.x),c.y>o&&(o=c.y);let i=1024;n-=i,r-=i,a+=i,o+=i;let s=e.nodes.length-1;if(s<0)return t;let l=(c,u)=>{if(c&32768){let h=c&-32769;if(h>=t.length)return;let m=u,b=e.subSectors[h];for(let x=0;x<b.numSegs&&m.length>0;x++){let S=e.segs[b.firstSeg+x];if(!S)continue;let d=e.vertexes[S.v1],g=e.vertexes[S.v2];!d||!g||(m=pl(m,d.x,d.y,g.x-d.x,g.y-d.y))}t[h]=hl(m);return}let f=e.nodes[c];f&&(l(f.children[0],pl(u,f.x,f.y,f.dx,f.dy)),l(f.children[1],pl(u,f.x,f.y,-f.dx,-f.dy)))};return l(s,[{x:n,y:r},{x:a,y:r},{x:a,y:o},{x:n,y:o}]),a6(t),o6(t),t}function Mr(e,t){let n=e.subSectors[t],r=e.segs[n.firstSeg];if(!r)return-1;let a=e.lineDefs[r.lineDef];if(!a)return-1;let o=a.sideNum[r.side],i=e.sideDefs[o];return i?i.sector:-1}function Lo(e,t){let n="";for(let r=0;r<8;r++){let a=e[t+r];if(a===0)break;n+=String.fromCharCode(a)}return n.toUpperCase()}function Er(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function Ci(e,t){let n=e.getNumForName(t),r=[];{let S=e.lumpNum(n+4),d=Er(S);for(let g=0;g+4<=S.length;g+=4)r.push({x:d.getInt16(g,!0),y:d.getInt16(g+2,!0)})}let a=[];{let S=e.lumpNum(n+8),d=Er(S);for(let g=0;g+26<=S.length;g+=26)a.push({floorHeight:d.getInt16(g,!0),ceilingHeight:d.getInt16(g+2,!0),floorPic:Lo(S,g+4),ceilingPic:Lo(S,g+12),lightLevel:d.getInt16(g+20,!0),special:d.getInt16(g+22,!0),tag:d.getInt16(g+24,!0),lines:[]})}let o=[];{let S=e.lumpNum(n+3),d=Er(S);for(let g=0;g+30<=S.length;g+=30)o.push({textureOffset:d.getInt16(g,!0),rowOffset:d.getInt16(g+2,!0),topTexture:Lo(S,g+4),bottomTexture:Lo(S,g+12),midTexture:Lo(S,g+20),sector:d.getInt16(g+28,!0)})}let i=[];{let S=e.lumpNum(n+2),d=Er(S);for(let g=0;g+14<=S.length;g+=14)i.push({v1:d.getUint16(g,!0),v2:d.getUint16(g+2,!0),flags:d.getInt16(g+4,!0),special:d.getInt16(g+6,!0),tag:d.getInt16(g+8,!0),sideNum:[d.getInt16(g+10,!0),d.getInt16(g+12,!0)]})}let s=[];{let S=e.lumpNum(n+5),d=Er(S);for(let g=0;g+12<=S.length;g+=12)s.push({v1:d.getUint16(g,!0),v2:d.getUint16(g+2,!0),angle:d.getInt16(g+4,!0),lineDef:d.getUint16(g+6,!0),side:d.getInt16(g+8,!0),offset:d.getInt16(g+10,!0)})}let l=[];{let S=e.lumpNum(n+6),d=Er(S);for(let g=0;g+4<=S.length;g+=4)l.push({numSegs:d.getUint16(g,!0),firstSeg:d.getUint16(g+2,!0)})}let c=[];{let S=e.lumpNum(n+7),d=Er(S);for(let g=0;g+28<=S.length;g+=28){let v=p=>[d.getInt16(g+8+p*8,!0),d.getInt16(g+10+p*8,!0),d.getInt16(g+12+p*8,!0),d.getInt16(g+14+p*8,!0)];c.push({x:d.getInt16(g,!0),y:d.getInt16(g+2,!0),dx:d.getInt16(g+4,!0),dy:d.getInt16(g+6,!0),bbox:[v(0),v(1)],children:[d.getUint16(g+24,!0),d.getUint16(g+26,!0)]})}}let u=e.lumpNum(n+10),f=new Int16Array(u.length>>1);{let S=Er(u);for(let d=0;d<f.length;d++)f[d]=S.getInt16(d*2,!0)}let h={originX:f[0],originY:f[1],width:f[2],height:f[3],data:f},m=e.lumpNum(n+9),b=Math.ceil(a.length*a.length/8),x=m.length>=b?m:new Uint8Array(b);for(let S=0;S<i.length;S++){let d=i[S],g=d.sideNum[0]>=0?o[d.sideNum[0]]:void 0,v=d.sideNum[1]>=0?o[d.sideNum[1]]:void 0;g&&a[g.sector]&&a[g.sector].lines.push(S),v&&a[v.sector]&&v.sector!==g?.sector&&a[v.sector].lines.push(S)}return{name:t,vertexes:r,sectors:a,sideDefs:o,lineDefs:i,segs:s,subSectors:l,nodes:c,blockMap:h,reject:x}}function Sl(e,t,n){let r=e.blockMap;if(t<0||n<0||t>=r.width||n>=r.height)return[];let a=r.data[4+n*r.width+t],o=[];for(;a<r.data.length&&r.data[a]!==-1;a++)o.push(r.data[a]);return o}var i6=[{istexture:!1,last:"NUKAGE3",first:"NUKAGE1",speed:8},{istexture:!1,last:"FWATER4",first:"FWATER1",speed:8},{istexture:!1,last:"SWATER4",first:"SWATER1",speed:8},{istexture:!1,last:"LAVA4",first:"LAVA1",speed:8},{istexture:!1,last:"BLOOD3",first:"BLOOD1",speed:8},{istexture:!1,last:"RROCK08",first:"RROCK05",speed:8},{istexture:!1,last:"SLIME04",first:"SLIME01",speed:8},{istexture:!1,last:"SLIME08",first:"SLIME05",speed:8},{istexture:!1,last:"SLIME12",first:"SLIME09",speed:8},{istexture:!0,last:"BLODGR4",first:"BLODGR1",speed:8},{istexture:!0,last:"SLADRIP3",first:"SLADRIP1",speed:8},{istexture:!0,last:"BLODRIP4",first:"BLODRIP1",speed:8},{istexture:!0,last:"FIREWALL",first:"FIREWALA",speed:8},{istexture:!0,last:"GSTFONT3",first:"GSTFONT1",speed:8},{istexture:!0,last:"FIRELAVA",first:"FIRELAV3",speed:8},{istexture:!0,last:"FIREMAG3",first:"FIREMAG1",speed:8},{istexture:!0,last:"FIREBLU2",first:"FIREBLU1",speed:8},{istexture:!0,last:"ROCKRED3",first:"ROCKRED1",speed:8},{istexture:!0,last:"BFALL4",first:"BFALL1",speed:8},{istexture:!0,last:"SFALL4",first:"SFALL1",speed:8},{istexture:!0,last:"WFALL4",first:"WFALL1",speed:8},{istexture:!0,last:"DBRAIN4",first:"DBRAIN1",speed:8}];function yu(e,t){let n=[];for(let r of i6){let a;if(r.istexture){let o=t.indexOf(r.first),i=t.indexOf(r.last);if(o<0||i<0||i<o)continue;a=t.slice(o,i+1)}else{let o=e.checkNumForName(r.first),i=e.checkNumForName(r.last);if(o<0||i<0||i<o)continue;a=[];for(let s=o;s<=i;s++)a.push(e.lumps[s].name.toUpperCase())}a.length>=2&&n.push({istexture:r.istexture,names:a,speed:r.speed})}return n}function Pu(e,t,n){for(let r of e){let a=r.layers.length,o=Math.floor(t/r.speed);for(let i=0;i<a;i++)n[r.layers[i]]=r.layers[(o+i)%a]}}function Au(e,t,n,r){return t===r?-1:e===n?1:0}function s6(e){return e===408||e===425||e===429||e>=500&&e<=504}function l6(e,t=Date.now()){if(e==null)return null;let n=e.trim();if(!n)return null;if(/^\d+$/.test(n)){let o=Number(n)*1e3;return o>0?o:null}let r=Date.parse(n);if(!Number.isFinite(r))return null;let a=r-t;return a>0?a:null}var gl=class{maxInFlight;tripThreshold;now;sleep;random;inFlightCount=0;waiters=[];cooldownUntil=0;trippedUntil=0;tripStatus=0;consecutiveFailures=0;constructor(t={}){this.maxInFlight=Math.max(1,Math.floor(t.maxInFlight??6)),this.tripThreshold=Math.max(1,Math.floor(t.tripThreshold??12)),this.now=t.now??(()=>Date.now()),this.sleep=t.sleep??(n=>new Promise(r=>setTimeout(r,n))),this.random=t.random??Math.random}get inFlight(){return this.inFlightCount}get cooldownRemainingMs(){return Math.max(0,this.cooldownUntil-this.now())}get trippedRemainingMs(){return Math.max(0,this.trippedUntil-this.now())}get rateLimited(){return this.trippedRemainingMs>0&&this.tripStatus===429}cooldown(t){t>0&&(this.cooldownUntil=Math.max(this.cooldownUntil,this.now()+t))}trip(t,n){if(!(t>0))return;let r=this.now()+Math.min(t,12e4);r>=this.trippedUntil&&(this.trippedUntil=r,this.tripStatus=n),this.consecutiveFailures=0}reset(){this.trippedUntil=0,this.tripStatus=0,this.consecutiveFailures=0}noteFailure(t){return this.consecutiveFailures++,this.consecutiveFailures>=this.tripThreshold?(this.trip(1e4,t),this.tripThreshold):this.consecutiveFailures}noteSuccess(){this.consecutiveFailures=0}trippedResponse(){let t=this.tripStatus||429;return new Response(null,{status:t,statusText:`asset fetch paused ${Math.ceil(this.trippedRemainingMs/1e3)}s (breaker open)`})}backoffDelay(t,n,r={}){let a=r.baseDelayMs??400,o=r.maxDelayMs??8e3,i=a*2**Math.max(0,t)*(.5+this.random());return Math.min(o,Math.max(i,n??0))}async acquire(){for(;;){let t=this.cooldownUntil-this.now();if(t>0){await this.sleep(t);continue}if(this.inFlightCount<this.maxInFlight){this.inFlightCount++;return}await new Promise(n=>this.waiters.push(n))}}release(){this.inFlightCount=Math.max(0,this.inFlightCount-1);let t=this.waiters.shift();t&&t()}},sr=new gl;async function $r(e,t,n=sr,r={}){let a=Math.max(1,Math.floor(r.maxAttempts??4)),o=r.maxDelayMs??8e3,i=null;for(let s=0;s<a;s++){if(n.trippedRemainingMs>0)return n.trippedResponse();await n.acquire();let l=null;try{l=await e(t,r.signal?{signal:r.signal}:void 0)}catch(u){if(r.signal?.aborted)throw u;l=null}finally{n.release()}if(l&&l.ok)return n.noteSuccess(),l;if(l&&!s6(l.status))return l;i=l;let c=l?l6(l.headers.get("retry-after"),n.now()):null;if(l&&l.status===429){if(c!==null&&c<=o&&s<a-1){n.cooldown(c);continue}return n.trip(c??2e4,429),l}if(n.noteFailure(l?.status??0),s===a-1)break;n.cooldown(n.backoffDelay(s,c,r))}return i}var c6="DTXB",u6=1,bl=12,f6="bundles",d6=2;function m6(e){return`${f6}/${e}.bin`}var xl=class{constructor(t,n){this.files=t;this.payload=n}get fileCount(){return this.files.size}get payloadBytes(){return this.payload.byteLength}has(t){return this.files.has(t)}bytes(t){let n=this.files.get(t);return n?this.payload.subarray(n.offset,n.offset+n.length):null}blob(t,n="image/webp"){let r=this.bytes(t);return r?new Blob([r],{type:n}):null}};function p6(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength<bl||String.fromCharCode(t[0],t[1],t[2],t[3])!==c6)return null;let r=new DataView(t.buffer,t.byteOffset,t.byteLength);if(r.getUint32(4,!0)!==u6)return null;let a=r.getUint32(8,!0),o=bl+a;if(a===0||o>t.byteLength)return null;let i;try{i=JSON.parse(new TextDecoder().decode(t.subarray(bl,o)))}catch{return null}if(!i||typeof i!="object")return null;let s=i.files;if(!s||typeof s!="object")return null;let l=t.subarray(o),c=new Map;for(let[u,f]of Object.entries(s)){if(!Array.isArray(f)||f.length!==2)continue;let[h,m]=f;typeof h!="number"||typeof m!="number"||!Number.isInteger(h)||!Number.isInteger(m)||h<0||m<=0||h+m>l.byteLength||c.set(u,{offset:h,length:m})}return new xl(c,l)}async function h6(e,t,n){try{let r=await $r(e,t,n);if(!r)return{kind:"unavailable",status:null};if(!r.ok)return r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status};let a=p6(await r.arrayBuffer());return a?{kind:"ok",bundle:a}:{kind:"missing"}}catch{return{kind:"unavailable",status:null}}}var ka=class{constructor(t,n=(...o)=>globalThis.fetch(...o),r=sr,a="texture-bundle"){this.resolveUrl=t;this.fetchImpl=n;this.gate=r;this.label=a}bundles=new Map;failures=new Map;warned=new Set;load(t){let n=this.bundles.get(t);if(!n){let r=m6(t);n=h6(this.fetchImpl,this.resolveUrl(r),this.gate).then(a=>{if(a.kind==="ok")return a.bundle;if(a.kind==="unavailable"){let o=a.status===429?0:(this.failures.get(t)??0)+1;this.failures.set(t,o),o<d6&&this.bundles.get(t)===n&&this.bundles.delete(t)}return this.warned.has(t)||(this.warned.add(t),console.warn(`[${this.label}] bundle ${r} ${a.kind}; fetching ${t} tiles individually`)),null}),this.bundles.set(t,n)}return n}async loadAll(t){let n=new Map;return await Promise.all([...new Set(t)].map(async r=>{n.set(r,await this.load(r))})),n}};var Ra=2048,vl=8,Ia=4,S6=8,cn=8,Rg=cn*4,g6=1,b6=2,Tn="./texture/upscaled/manifest.json",x6=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(webp|png)$/;function v6(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.scale!="number"||!Number.isFinite(t.scale)||t.scale<=0||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=n[a];if(!o||typeof o!="object")return null;let i=r[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.file!="string"||!x6.test(c.file)||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>Ra-2*vl||c.height>Ra-2*vl||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={file:c.file,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,masked:!!c.masked,tiling:!!c.tiling,leftOffset:typeof c.leftOffset=="number"?c.leftOffset:void 0,topOffset:typeof c.topOffset=="number"?c.topOffset:void 0})}}return{version:1,scale:t.scale,format:t.format,basePath:t.basePath,categories:r}}var wu=(e,t)=>Math.ceil(e/t)*t;function Co(e,t,n=Ra,r=vl,a=S6){let o=new Float32Array(Math.max(1,e)*cn);for(let m=0;m<Math.max(1,e);m++)o[m*cn+4]=-1;let i=t.filter(m=>m.width>0&&m.height>0&&m.width+2*r<=n&&m.height+2*r<=n).slice().sort((m,b)=>b.height-m.height||b.width-m.width||m.layer-b.layer),s=[],l=0,c=0,u=0,f=0;for(let m of i){let b=wu(m.width+2*r,a),x=wu(m.height+2*r,a);c+b>n&&(c=0,u+=f,f=0),u+x>n&&(l++,c=0,u=0,f=0);let S=c+r,d=u+r;if(s.push({...m,page:l,x:S,y:d}),m.layer>=0&&m.layer<e){let g=m.layer*cn;o[g+0]=S/n,o[g+1]=d/n,o[g+2]=m.width/n,o[g+3]=m.height/n,o[g+4]=l,o[g+5]=(m.tiling?g6:0)|(m.masked?b6:0),o[g+6]=m.width,o[g+7]=m.height}c+=b,x>f&&(f=x)}let h=s.length>0?l+1:1;return{pageSize:n,gutter:r,pageCount:h,placements:s,infoData:o}}function Qr(e){let t=new Float32Array(Math.max(1,e)*cn);for(let n=0;n<Math.max(1,e);n++)t[n*cn+4]=-1;return t}function _6(e,t,n,r,a,o,i,s,l){e.drawImage(t,0,0,t.width,t.height,n,r,a,o);let c=s?Math.max(0,t.width-i):0,u=s?Math.min(i,t.width):1,f=s?0:t.width-1,h=s?Math.min(i,t.width):1,m=l?Math.max(0,t.height-i):0,b=l?Math.min(i,t.height):1,x=l?0:t.height-1,S=l?Math.min(i,t.height):1;e.drawImage(t,c,0,u,t.height,n-i,r,i,o),e.drawImage(t,f,0,h,t.height,n+a,r,i,o),e.drawImage(t,0,m,t.width,b,n,r-i,a,i),e.drawImage(t,0,x,t.width,S,n,r+o,a,i),e.drawImage(t,c,m,u,b,n-i,r-i,i,i),e.drawImage(t,f,m,h,b,n+a,r-i,i,i),e.drawImage(t,c,x,u,S,n-i,r+o,i,i),e.drawImage(t,f,x,h,S,n+a,r+o,i,i)}function Tu(e,t,n=Ia,r){let a=[],o=[];for(let i=0;i<e.pageCount;i++){let s=document.createElement("canvas");s.width=e.pageSize,s.height=e.pageSize;let l=s.getContext("2d");l.imageSmoothingEnabled=!1,r?(l.fillStyle=r,l.fillRect(0,0,e.pageSize,e.pageSize)):l.clearRect(0,0,e.pageSize,e.pageSize),a.push(s),o.push(l)}for(let i of e.placements){let s=t.get(i.layer);if(!s)continue;let l=i.tiling||!!i.skyWrapX,c=i.tiling&&!i.skyWrapX;_6(o[i.page],s,i.x,i.y,i.width,i.height,e.gutter,l,c)}return a.map(i=>{let s=[i],l=i;for(let c=1;c<n;c++){let u=Math.max(1,e.pageSize>>c),f=document.createElement("canvas");f.width=u,f.height=u;let h=f.getContext("2d");h.imageSmoothingEnabled=!0,h.imageSmoothingQuality="high",h.drawImage(l,0,0,l.width,l.height,0,0,u,u),s.push(f),l=f}return{levels:s}})}async function _l(e,t,n){let r=await $r(e,t,n);return r?r.ok?{kind:"ok",blob:await r.blob()}:r.status===404||r.status===410?{kind:"missing"}:{kind:"unavailable",status:r.status}:{kind:"unavailable",status:null}}var Ni=class{constructor(t=Tn,n=(...a)=>globalThis.fetch(...a),r=sr){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new ka(a=>this.resolveAssetUrl(a),n,r,"upscaled")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await $r(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let a=await r.json(),o=v6(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadBitmap(t,n,r){let a=this.manifestData;if(!a)return Promise.resolve(null);let o=n.toUpperCase(),i=a.categories[t]?.[o];if(!i)return Promise.resolve(null);let s=`${t}/${o}`,l=this.bitmapCache.get(s);return l||(l=(async()=>{try{let u=(r===void 0?await this.loadBundle(t):r)?.blob(i.file)??null;if(!u){let f=await _l(this.fetchImpl,this.resolveAssetUrl(i.file),this.gate);if(f.kind==="unavailable")return this.bitmapCache.delete(s),null;if(f.kind==="missing")return null;u=f.blob}return await createImageBitmap(u)}catch{return this.bitmapCache.delete(s),null}})(),this.bitmapCache.set(s,l)),l}async loadAndPack(t,n,r=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let b of n)a.categories[b.category]?.[b.name.toUpperCase()]&&o.add(b.category);let i=await this.bundles.loadAll(o),s=new Map,l=[],c=0,u=async()=>{for(;c<n.length;){let b=n[c++],x=b.name.toUpperCase(),S=a.categories[b.category]?.[x];if(!S)continue;let d=await this.loadBitmap(b.category,x,i.get(b.category)??null);d&&(s.set(b.layer,d),l.push({layer:b.layer,width:d.width,height:d.height,tiling:S.tiling,masked:S.masked,skyWrapX:b.skyWrapX}))}},f=[],h=Math.min(r,Math.max(1,n.length));for(let b=0;b<h;b++)f.push(u());return await Promise.all(f),{layout:Co(t,l),bitmaps:s,loadedCount:l.length}}};async function ki(e,t,n,r,a=16){let[o,i]=await Promise.all([n?n.loadManifest():Promise.resolve(null),r?r.loadManifest():Promise.resolve(null)]);if(n&&!o||r&&!i)return null;let s=new Set,l=new Set;for(let p of t){let w=p.name.toUpperCase();i?.categories[p.category]?.[w]?l.add(p.category):o?.categories[p.category]?.[w]&&s.add(p.category)}let[c,u]=await Promise.all([n&&s.size>0?Promise.all([...s].map(async p=>[p,await n.loadBundle(p)])).then(p=>new Map(p)):Promise.resolve(new Map),r&&l.size>0?Promise.all([...l].map(async p=>[p,await r.loadBundle(p)])).then(p=>new Map(p)):Promise.resolve(new Map)]),f=new Map,h=[],m=0,b=0,x=0,S=async()=>{for(;x<t.length;){let p=t[x++],w=p.name.toUpperCase(),C=i?.categories[p.category]?.[w],R=o?.categories[p.category]?.[w];if((C||R)&&m++,C&&r){let y=await r.loadBitmap(p.category,w,u.get(p.category)??null);if(y){f.set(p.layer,y),h.push({layer:p.layer,width:y.width,height:y.height,tiling:C.tiling,masked:C.masked,skyWrapX:p.skyWrapX}),b++;continue}}if(R&&n){let y=c.has(p.category)?c.get(p.category)??null:void 0,A=await n.loadBitmap(p.category,w,y);A&&(f.set(p.layer,A),h.push({layer:p.layer,width:A.width,height:A.height,tiling:R.tiling,masked:R.masked,skyWrapX:p.skyWrapX}))}}},d=[],g=Math.min(a,Math.max(1,t.length));for(let p=0;p<g;p++)d.push(S());return await Promise.all(d),{layout:Co(e,h),bitmaps:f,matchedCount:m,loadedCount:h.length,overlayCount:b}}var Mn=`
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
`;var Da="./texture/pbr/original/manifest.json",Pl="./texture/pbr/upscaled/manifest.json",Ht=24,Oa=4,Ii=8,Di=16,Al=32+Ht*16*2,yl=/^(walls|flats|sprites|hud)\/[A-Za-z0-9_[\]^\\-]+\.(nrm|orm|emi)\.(webp|png)$/;function y6(e){if(!e||typeof e!="object")return null;let t=e;if(t.version!==1||typeof t.source!="string"||!t.source||typeof t.format!="string"||!t.format||typeof t.basePath!="string"||!t.basePath||!t.categories||typeof t.categories!="object")return null;let n=t.categories,r={walls:{},flats:{},sprites:{},hud:{}};for(let a of["walls","flats","sprites","hud"]){let o=n[a];if(!o||typeof o!="object")return null;let i=r[a];for(let[s,l]of Object.entries(o)){if(!l||typeof l!="object")continue;let c=l;typeof c.normal!="string"||!yl.test(c.normal)||typeof c.orm!="string"||!yl.test(c.orm)||c.emissive!==void 0&&(typeof c.emissive!="string"||!yl.test(c.emissive))||typeof c.width!="number"||typeof c.height!="number"||c.width<=0||c.height<=0||c.width>Ra-16||c.height>Ra-16||typeof c.origWidth!="number"||typeof c.origHeight!="number"||c.origWidth<=0||c.origHeight<=0||(i[s.toUpperCase()]={normal:c.normal,orm:c.orm,emissive:typeof c.emissive=="string"?c.emissive:void 0,origWidth:c.origWidth,origHeight:c.origHeight,width:c.width,height:c.height,scale:typeof c.scale=="number"&&c.scale>0?c.scale:c.width/c.origWidth,tiling:!!c.tiling,masked:!!c.masked})}}return{version:1,source:t.source,format:t.format,basePath:t.basePath,categories:r}}var Ri=class{constructor(t=Da,n=(...a)=>globalThis.fetch(...a),r=sr){this.manifestUrl=t;this.fetchImpl=n;this.gate=r;this.bundles=new ka(a=>this.resolveAssetUrl(a),n,r,"pbr")}manifestPromise=null;manifestData=null;bitmapCache=new Map;bundles;get manifest(){return this.manifestData}async loadManifest(){let t=this.manifestPromise;t||(t=(async()=>{try{let r=await $r(this.fetchImpl,this.manifestUrl,this.gate);if(!r||!r.ok)return null;let a=await r.json(),o=y6(a);return this.manifestData=o,o}catch{return null}})(),this.manifestPromise=t);let n=await t;return!n&&this.manifestPromise===t&&(this.manifestPromise=null),n}resolveAssetUrl(t){let n=this.manifestUrl.lastIndexOf("/");return(n>=0?this.manifestUrl.slice(0,n+1):"./")+t}loadBundle(t){return this.bundles.load(t)}loadFileBitmap(t,n,r){let a=this.bitmapCache.get(t);return a||(a=(async()=>{try{let i=(r===void 0?await this.loadBundle(n):r)?.blob(t)??null;if(!i){let s=await _l(this.fetchImpl,this.resolveAssetUrl(t),this.gate);if(s.kind==="unavailable")return this.bitmapCache.delete(t),null;if(s.kind==="missing")return null;i=s.blob}return await createImageBitmap(i)}catch{return this.bitmapCache.delete(t),null}})(),this.bitmapCache.set(t,a)),a}async loadAndPack(t,n,r=16){let a=await this.loadManifest();if(!a)return null;let o=new Set;for(let p of n)a.categories[p.category]?.[p.name.toUpperCase()]&&o.add(p.category);let i=await this.bundles.loadAll(o),s=new Map,l=new Map,c=new Map,u=[],f=new Set,h=new Set,m=new Set,b=0,x=0,S=async()=>{for(;x<n.length;){let p=n[x++],w=p.name.toUpperCase(),C=a.categories[p.category]?.[w];if(!C)continue;b++;let R=i.get(p.category)??null,[y,A,E]=await Promise.all([this.loadFileBitmap(C.normal,p.category,R),this.loadFileBitmap(C.orm,p.category,R),C.emissive?this.loadFileBitmap(C.emissive,p.category,R):Promise.resolve(null)]);!y||!A||(s.set(p.layer,y),l.set(p.layer,A),E&&(c.set(p.layer,E),f.add(p.layer)),p.hudShade&&h.add(p.layer),p.liquid&&m.add(p.layer),u.push({layer:p.layer,width:y.width,height:y.height,tiling:C.tiling,masked:C.masked,skyWrapX:p.skyWrapX}))}},d=[],g=Math.min(r,Math.max(1,n.length));for(let p=0;p<g;p++)d.push(S());await Promise.all(d);let v=Co(t,u);for(let p of f)p>=0&&p<t&&(v.infoData[p*cn+5]|=Oa);for(let p of h)p>=0&&p<t&&(v.infoData[p*cn+5]|=Ii);for(let p of m)p>=0&&p<t&&(v.infoData[p*cn+5]|=Di);return{layout:v,normalBitmaps:s,ormBitmaps:l,emissiveBitmaps:c,matchedCount:b,loadedCount:u.length,emissiveCount:f.size}}};async function Oi(e,t,n,r,a=16){if(!r)return n.loadAndPack(e,t,a);let[o,i]=await Promise.all([n.loadManifest(),r.loadManifest()]);if(!o||!i)return null;let s=new Set,l=new Set;for(let y of t){let A=y.name.toUpperCase();i.categories[y.category]?.[A]?l.add(y.category):o.categories[y.category]?.[A]&&s.add(y.category)}let[c,u]=await Promise.all([s.size>0?Promise.all([...s].map(async y=>[y,await n.loadBundle(y)])).then(y=>new Map(y)):Promise.resolve(new Map),l.size>0?Promise.all([...l].map(async y=>[y,await r.loadBundle(y)])).then(y=>new Map(y)):Promise.resolve(new Map)]),f=new Map,h=new Map,m=new Map,b=[],x=new Set,S=new Set,d=new Set,g=0,v=0,p=async()=>{for(;v<t.length;){let y=t[v++],A=y.name.toUpperCase(),E=i.categories[y.category]?.[A],Z=o.categories[y.category]?.[A],j=!!E,ne=E??Z;if(!ne)continue;g++;let Se=j?r:n,O=(j?u:c).get(y.category)??null,[K,z,J]=await Promise.all([Se.loadFileBitmap(ne.normal,y.category,O),Se.loadFileBitmap(ne.orm,y.category,O),ne.emissive?Se.loadFileBitmap(ne.emissive,y.category,O):Promise.resolve(null)]);!K||!z||(f.set(y.layer,K),h.set(y.layer,z),J&&(m.set(y.layer,J),x.add(y.layer)),y.hudShade&&S.add(y.layer),y.liquid&&d.add(y.layer),b.push({layer:y.layer,width:K.width,height:K.height,tiling:ne.tiling,masked:ne.masked,skyWrapX:y.skyWrapX}))}},w=[],C=Math.min(a,Math.max(1,t.length));for(let y=0;y<C;y++)w.push(p());await Promise.all(w);let R=Co(e,b);for(let y of x)y>=0&&y<e&&(R.infoData[y*cn+5]|=Oa);for(let y of S)y>=0&&y<e&&(R.infoData[y*cn+5]|=Ii);for(let y of d)y>=0&&y<e&&(R.infoData[y*cn+5]|=Di);return{layout:R,normalBitmaps:f,ormBitmaps:h,emissiveBitmaps:m,matchedCount:g,loadedCount:b.length,emissiveCount:x.size}}var Fa=`
const PBR_PI : f32 = 3.14159265;
const PBR_INV_PI : f32 = 0.31830989;
const MAX_PBR_LIGHTS : u32 = ${Ht}u;
const PBR_FLAG_EMISSIVE : u32 = ${Oa}u;
const PBR_FLAG_LIQUID : u32 = ${Di}u;

struct PbrUniforms {
  camPos      : vec4f, // xyz = camera world pos
  params      : vec4f, // x = lightCount, y = timeSec, z = mode, w = unused
  lightPosRad : array<vec4f, ${Ht}>, // xyz = world pos, w = 1 / (radius * radius)
  lightColInt : array<vec4f, ${Ht}>, // rgb = linear color, w = intensity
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
`,wl=`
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
`,P6=`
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
`,Bg=`${Fa}${P6}${wl}`,Mu=`
const PBR_FLAG_EMISSIVE : u32 = ${Oa}u;
const PBR_FLAG_HUD_SHADE : u32 = ${Ii}u;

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
`,A6=`
const float PBR_PI = 3.14159265;
const float PBR_INV_PI = 0.31830989;
const int MAX_PBR_LIGHTS = ${Ht};
const int PBR_FLAG_EMISSIVE = ${Oa};
const int PBR_FLAG_LIQUID = ${Di};

uniform vec3 u_pbrCamPos;
uniform vec4 u_pbrParams;
uniform vec4 u_pbrLightPosRad[${Ht}];
uniform vec4 u_pbrLightColInt[${Ht}];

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
`,w6=`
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
`,T6=`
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
`,Hg=`${A6}${T6}${w6}`,Wg=`
const int PBR_FLAG_EMISSIVE = ${Oa};
const int PBR_FLAG_HUD_SHADE = ${Ii};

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
`;var El="./texture/christmas/retro/manifest.json",Ll="./texture/christmas/upscaled/manifest.json",Eu="./texture/christmas/pbr/original/manifest.json",Lu="./texture/christmas/pbr/upscaled/manifest.json",Cu=8,Nu=Cu*4,ku=8,Ru=ku*4,Tl=8,Iu=Tl*4,No=[[1,.14,.12],[.12,.98,.28],[1,.78,.14],[.2,.62,1],[1,.94,.76]];function Du(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Ou(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619)>>>0;return t}function Fu(e,t){let n=Math.sin(e*3.1+t*6.2831853),r=Math.sin(e*5.3+t*17.4),a=.68+.22*n+.1*r;return Math.max(.35,Math.min(1,a))}function M6(e,t,n){if(e.nodes.length===0)return e.subSectors.length>0?Mr(e,0):-1;let r=e.nodes.length-1,a=32768,o=0;for(;(r&a)===0&&o++<512;){let s=e.nodes[r];if(!s)return-1;let l=t-s.x,c=n-s.y,u=s.dy*l,h=c*s.dx<u?0:1;r=s.children[h]}let i=r&~a;return i<0||i>=e.subSectors.length?-1:Mr(e,i)}var E6=["SW1","SW2","EXITSIGN","EXITDOOR","DOOR","BIGDOOR","SKY"];function L6(e){if(!e||e==="-")return!1;let t=e.toUpperCase();for(let n of E6)if(t.startsWith(n))return!1;return!0}function C6(e){let t=[],n=[],r=[],a=(u,f,h,m,b,x,S,d)=>{t.push(u,f,h,m,b,x,S,d)},o=(u,f,h,m,b,x,S,d,g,v,p,w,C)=>{a(u,f+g,h,v,p,w,C,0),a(m,b+g,x,v,p,w,C,0),a(m,b-g,x,v*.72,p*.78,w*.72,C,0),a(u,f+g,h,v,p,w,C,0),a(m,b-g,x,v*.72,p*.78,w*.72,C,0),a(u,f-g,h,v*.72,p*.78,w*.72,C,0);let R=S*g*.85,y=d*g*.85;a(u+R,f,h+y,v*1.12,p*1.15,w*1.08,C,0),a(m+R,b,x+y,v*1.12,p*1.15,w*1.08,C,0),a(m-R,b,x-y,v*.65,p*.7,w*.65,C,0),a(u+R,f,h+y,v*1.12,p*1.15,w*1.08,C,0),a(m-R,b,x-y,v*.65,p*.7,w*.65,C,0),a(u-R,f,h-y,v*.65,p*.7,w*.65,C,0)},i=(u,f,h,m,b,x,S,d,g)=>{let v=[u,f+b*.75,h],p=[u,f-b*1.35,h],w=[[u+m,f,h],[u,f,h+m],[u-m,f,h],[u,f,h-m]];for(let C=0;C<4;C++){let R=w[C],y=w[C+1&3];a(v[0],v[1],v[2],x*.85,S*.85,d*.85,g,1),a(R[0],R[1],R[2],x,S,d,g,1),a(y[0],y[1],y[2],x,S,d,g,1),a(R[0],R[1],R[2],x,S,d,g,1),a(p[0],p[1],p[2],Math.min(1,x+.25),Math.min(1,S+.25),Math.min(1,d+.25),g,1),a(y[0],y[1],y[2],x,S,d,g,1)}},s=0,l=0,c=Du(Ou(e.name)^304464917);for(let u=0;u<e.lineDefs.length;u++){let f=e.lineDefs[u];if(f.sideNum[1]!==-1||f.sideNum[0]<0||f.special!==0)continue;let h=e.sideDefs[f.sideNum[0]];if(!h||!L6(h.midTexture))continue;let m=e.sectors[h.sector];if(!m)continue;let b=m.ceilingHeight-m.floorHeight;if(b<64)continue;let x=e.vertexes[f.v1],S=e.vertexes[f.v2];if(!x||!S)continue;let d=S.x-x.x,g=S.y-x.y,v=Math.hypot(d,g);if(v<60)continue;let p=x.x,w=Ct(x.y),C=S.x,R=Ct(S.y),y=g/v,A=d/v,E=3,Z=m.ceilingPic==="F_SKY1",j=b<88,ne=Z?Math.min(m.ceilingHeight-16,m.floorHeight+112):j?m.ceilingHeight-5:Math.min(m.ceilingHeight-10,m.floorHeight+124),Se=j?m.floorHeight+58:m.floorHeight+74,O=Math.max(Se,ne);if(O>=m.ceilingHeight-3)continue;let K=Math.max(1,Math.min(6,Math.round(v/120))),z=Math.min(12,v*.1),J=v-z*2;if(J<44)continue;let ue=J/K,be=j?Math.min(8,Math.max(5,ue*.085)):Math.min(18,Math.max(9,ue*.13));for(let xe=0;xe<K;xe++){let pe=(z+xe*ue)/v,fe=(z+(xe+1)*ue)/v,Y=p+(C-p)*pe+y*E,ke=w+(R-w)*pe+A*E,V=p+(C-p)*fe+y*E,T=w+(R-w)*fe+A*E,W=Math.max(6,Math.min(12,Math.round(ue/16))),te=Y,he=O,_e=ke,re=c();for(let Ee=1;Ee<=W;Ee++){let Me=Ee/W,Ye=4*Me*(1-Me)*be,De=Y+(V-Y)*Me,Ne=O-Ye,Fe=ke+(T-ke)*Me,Ae=.85+.25*(Ee&1?1:0);o(te,he,_e,De,Ne,Fe,y,A,1.7,.07*Ae,.28*Ae,.1*Ae,re),te=De,he=Ne,_e=Fe}let se=Math.max(3,Math.min(9,Math.floor(ue/17))),M=Math.floor(c()*No.length),D=0,X=0,ve=0;for(let Ee=0;Ee<se;Ee++){let Me=(Ee+.5)/se,Ye=4*Me*(1-Me)*be,De=Y+(V-Y)*Me+y*1.4,Ne=O-Ye-2.4,Fe=ke+(T-ke)*Me+A*1.4,Ae=No[(M+Ee)%No.length],H=c();i(De,Ne,Fe,1.55,2.35,Ae[0],Ae[1],Ae[2],H),n.push(De,Ne-.5,Fe,7.5,Ae[0],Ae[1],Ae[2],H),D+=Ae[0],X+=Ae[1],ve+=Ae[2],l++}let Ce=(Y+V)*.5+y*18,Oe=O-be*.7,G=(ke+T)*.5+A*18,de=No[(s+M)%No.length],N=D/se,B=X/se,Q=ve/se;r.push({sectorIndex:h.sector,x:Ce,y:Oe,z:G,radius:175,r:Math.min(1,N*.55+de[0]*.45),g:Math.min(1,B*.55+de[1]*.45),b:Math.min(1,Q*.55+de[2]*.45),intensity:1.35,phase:re}),s++}}return{wireVertices:new Float32Array(t),wireVertexCount:t.length/Cu,haloInstances:new Float32Array(n),haloCount:n.length/ku,strandLights:r,strandCount:s,bulbCount:l}}var Ml=(e,t)=>e.sectors[t]?.ceilingPic==="F_SKY1";function N6(e){let t=[];for(let n of e.lineDefs){let r=e.sideDefs[n.sideNum[0]]?.sector??-1,a=n.sideNum[1]>=0?e.sideDefs[n.sideNum[1]]?.sector??-1:-1,o=r>=0&&Ml(e,r),i=a>=0&&Ml(e,a);if(o===i&&a>=0||!o&&!i)continue;let s=e.vertexes[n.v1],l=e.vertexes[n.v2];t.push(s.x,s.y,l.x,l.y)}return new Float64Array(t)}function k6(e,t,n){let r=1/0;for(let a=0;a<e.length;a+=4){let o=e[a],i=e[a+1],s=e[a+2],l=e[a+3],c=s-o,u=l-i,f=c*c+u*u,h=f>0?Math.max(0,Math.min(1,((t-o)*c+(n-i)*u)/f)):0,m=o+h*c-t,b=i+h*u-n,x=m*m+b*b;x<r&&(r=x)}return Math.sqrt(r)}function R6(e,t){let n=[],r=new Set,a=0;for(let b=0;b<t.length;b++){let x=t[b];if(!x||x.length<3)continue;let S=Mr(e,b),d=e.sectors[S];if(!(!d||d.ceilingPic!=="F_SKY1")&&!(d.ceilingHeight<=d.floorHeight+12)){r.add(S);for(let g=1;g<x.length-1;g++){let v=x[0],p=x[g],w=x[g+1],C=Math.abs((p.x-v.x)*(w.y-v.y)-(w.x-v.x)*(p.y-v.y))*.5;C<4||(n.push({ax:v.x,ay:v.y,bx:p.x,by:p.y,cx:w.x,cy:w.y,area:C,floorY:d.floorHeight,ceilY:d.ceilingHeight}),a+=C)}}}if(n.length===0||a<=0)return{instances:new Float32Array(0),count:0,outdoorSectorCount:r.size,outdoorArea:0};let o=new Float64Array(n.length),i=0;for(let b=0;b<n.length;b++)i+=n[b].area,o[b]=i;let s=Math.max(360,Math.min(2200,Math.round(a/1200))),l=Du(Ou(e.name)^1510994339),c=[],u=(b,x)=>{let S=M6(e,b,x);return S>=0&&Ml(e,S)},f=N6(e),h=0,m=s*4;for(;c.length/Tl<s&&h++<m;){let b=l()*a,x=0,S=n.length-1;for(;x<S;){let O=x+S>>1;o[O]<b?x=O+1:S=O}let d=n[x],g=l(),v=l();g+v>1&&(g=1-g,v=1-v);let p=1-g-v,w=d.ax*p+d.bx*g+d.cx*v,C=d.ay*p+d.by*g+d.cy*v;if(!u(w,C))continue;let R=3+l()*6.5,y=Math.max(16,d.ceilY-d.floorY),A=l(),E=22+l()*24,Z=2.2+l()*2.6,ne=(k6(f,w,C)-.25)/Math.SQRT2-Z;if(ne<0)continue;R=Math.min(R,ne);let Se=Ct(C);c.push(w,d.floorY,Se,y,A,E,Z,R)}return{instances:new Float32Array(c),count:c.length/Tl,outdoorSectorCount:r.size,outdoorArea:a}}function Uu(e,t){return{wallLights:C6(e),snow:R6(e,t)}}var Cl=112,Nl=e=>`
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
`,Bu=e=>`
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
  let topFade = 1.0 - smoothstep(0.90, 1.0, frac);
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
  let crystal = 1.0 - smoothstep(edge * 0.35, edge, r);
  let core = exp(-r * r * 3.8);
  let mask = clamp(crystal * 0.72 + core * 0.55, 0.0, 1.0);
  if (mask < 0.08) { discard; }

  let distFade = clamp(1.0 - max(in.viewDepth - 1400.0, 0.0) / 1400.0, 0.25, 1.0);
  let alpha = clamp(mask * in.fade * distFade * 0.90, 0.0, 0.95);
  let rgb = mix(vec3f(0.84, 0.93, 1.0), vec3f(1.0, 1.0, 1.0), core);
  ${e?"var o : FsOut; o.color = vec4f(rgb, alpha); o.nd = vec4f(0.0, 0.0, 0.0, in.viewDepth); o.mval = vec4u(0u, 0u, 0u, 4u); return o;":"return vec4f(rgb, alpha);"}
}
`;function Vu(e,t,n,r,a,o,i=2e4){let s=Math.hypot(t[0],t[1],t[2])||1,l=Math.hypot(n[0],n[1],n[2])||1,c=Math.hypot(r[0],r[1],r[2])||1;return{cx:e[0],cy:e[1],cz:e[2],fx:t[0]/s,fy:t[1]/s,fz:t[2]/s,rx:n[0]/l,ry:n[1]/l,rz:n[2]/l,ux:r[0]/c,uy:r[1]/c,uz:r[2]/c,tanX:a,tanY:o,hypotX:Math.hypot(1,a),hypotY:Math.hypot(1,o),maxDist:i}}function kl(e,t,n,r,a){let o=t-e.cx,i=n-e.cy,s=r-e.cz,l=o*e.fx+i*e.fy+s*e.fz;if(l+a<0||l-a>e.maxDist)return!1;let c=o*e.rx+i*e.ry+s*e.rz,u=l*e.tanX+a*e.hypotX;if(c>u||-c>u)return!1;let f=o*e.ux+i*e.uy+s*e.uz,h=l*e.tanY+a*e.hypotY;return!(f>h||-f>h)}function I6(e,t){if(!t)return!1;let n=(r,a,o,i)=>{let s=r>=0?t.maxX:t.minX,l=a>=0?t.maxY:t.minY,c=o>=0?t.maxZ:t.minZ;return(s-e.cx)*r+(l-e.cy)*a+(c-e.cz)*o>=i};return!(!n(e.fx,e.fy,e.fz,0)||!n(-e.fx,-e.fy,-e.fz,-e.maxDist)||!n(e.rx+e.tanX*e.fx,e.ry+e.tanX*e.fy,e.rz+e.tanX*e.fz,0)||!n(-e.rx+e.tanX*e.fx,-e.ry+e.tanX*e.fy,-e.rz+e.tanX*e.fz,0)||!n(e.ux+e.tanY*e.fx,e.uy+e.tanY*e.fy,e.uz+e.tanY*e.fz,0)||!n(-e.ux+e.tanY*e.fx,-e.uy+e.tanY*e.fy,-e.uz+e.tanY*e.fz,0))}function Rl(e,t,n,r){if(!e||e.length===0||n<0||r<0||n>=t||r>=t)return!1;let a=n*t+r,o=a>>3;return o>=e.length?!1:(e[o]&1<<(a&7))!==0}function zu(e,t,n,r=0,a=-1){for(let o=0;o<t.length;o++){let i=t[o];if(!(a>=0&&Rl(n,r,a,i.sectorIndex))&&I6(e,i))return!0}return!1}var Hu=new Set(["TLITE6_1","TLITE6_4","TLITE6_5","TLITE6_6","CEIL3_5","FLAT2","FLAT22","CEIL1_2","CEIL1_3"]),Wu=new Set(["NUKAGE1","NUKAGE2","NUKAGE3"]);function Ku(e,t){let n=new Map;for(let a=0;a<t.length;a++){let o=t[a];if(!o||o.length<3)continue;let i=Mr(e,a),s=e.sectors[i];if(!s)continue;let l=Hu.has(s.ceilingPic),c=Wu.has(s.floorPic);if(!l&&!c)continue;let u=n.get(i);u||(u={sumX:0,sumZ:0,count:0,minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0},n.set(i,u));for(let f of o){let h=-f.y;u.sumX+=f.x,u.sumZ+=h,u.count++,f.x<u.minX&&(u.minX=f.x),f.x>u.maxX&&(u.maxX=f.x),h<u.minZ&&(u.minZ=h),h>u.maxZ&&(u.maxZ=h)}}let r=[];for(let[a,o]of n){if(o.count===0)continue;let i=e.sectors[a],s=o.sumX/o.count,l=o.sumZ/o.count,c=Math.max(o.maxX-o.minX,o.maxZ-o.minZ,64);if(Hu.has(i.ceilingPic)){let u=i.ceilingPic==="TLITE6_5"||i.ceilingPic==="TLITE6_6";r.push({sectorIndex:a,x:s,y:Math.max(i.floorHeight+16,i.ceilingHeight-26),z:l,radius:Math.min(360,Math.max(210,c*1.45)),r:u?1:.96,g:u?.78:.94,b:u?.5:.88,intensity:1.45,kind:"ceiling"})}else Wu.has(i.floorPic)&&r.push({sectorIndex:a,x:s,y:i.floorHeight+24,z:l,radius:Math.min(380,Math.max(200,c*.9)),r:.25,g:1,b:.18,intensity:1.35,kind:"nukage"})}return r}var D6={r:1,g:.48,b:.12,intensity:3.4,radius:220,yOffset:10},O6={r:1,g:.3,b:.24,intensity:3.4,radius:220,yOffset:12},F6={r:.38,g:1,b:.22,intensity:3.8,radius:240,yOffset:14},U6={r:1,g:.55,b:.16,intensity:4.2,radius:260,yOffset:10},G6={r:.28,g:.72,b:1,intensity:3.8,radius:220,yOffset:10},B6={r:.25,g:1,b:.32,intensity:4.8,radius:300,yOffset:14},H6={r:.35,g:1,b:.42,intensity:3.6,radius:220,yOffset:24},W6={r:1,g:.52,b:.15,intensity:4.6,radius:280,yOffset:24},Z6={r:.32,g:.95,b:.22,intensity:.72,radius:115,yOffset:30},V6={r:.22,g:.55,b:1,intensity:.9,radius:110,yOffset:14},z6={r:1,g:.22,b:.18,intensity:.9,radius:110,yOffset:14},K6={r:1,g:.85,b:.2,intensity:.9,radius:110,yOffset:14},Y6={r:.3,g:.7,b:1,intensity:1.25,radius:140,yOffset:24},j6={r:.95,g:.78,b:.35,intensity:1.25,radius:140,yOffset:24},q6={r:.96,g:.95,b:.85,intensity:2.35,radius:240,yOffset:44},X6={r:1,g:.68,b:.28,intensity:2.1,radius:210,yOffset:38,flicker:!0},$6={r:1,g:.42,b:.14,intensity:2.5,radius:240,yOffset:44,flicker:!0},Q6={r:.28,g:.62,b:1,intensity:2.5,radius:240,yOffset:44,flicker:!0},J6={r:.28,g:1,b:.34,intensity:2.5,radius:240,yOffset:44,flicker:!0},ep={r:1,g:.75,b:.35,intensity:1.6,radius:110,yOffset:6},tp={r:1,g:.62,b:.24,intensity:2.2,radius:175,yOffset:34};function np(e,t,n){switch(e){case $.MT_TROOPSHOT:return D6;case $.MT_HEADSHOT:return O6;case $.MT_BRUISERSHOT:return F6;case $.MT_ROCKET:return U6;case $.MT_PLASMA:case $.MT_ARACHPLAZ:return G6;case $.MT_BFG:case $.MT_EXTRABFG:return B6;case $.MT_TFOG:case $.MT_IFOG:return H6;case $.MT_BARREL:return n||t==="BEXP"?W6:Z6;case $.MT_MISC4:case $.MT_MISC9:return V6;case $.MT_MISC5:case $.MT_MISC8:return z6;case $.MT_MISC6:case $.MT_MISC7:return K6;case $.MT_MISC12:case $.MT_INV:return Y6;case $.MT_MEGA:return j6;default:break}return t==="COLU"||t==="TLMP"||t==="TLP2"?q6:t==="CAND"||t==="CBRA"?X6:t==="TRED"||t==="SMRT"||t==="FCAN"?$6:t==="TBLU"||t==="SMBT"?Q6:t==="TGRN"||t==="SMGT"?J6:t==="PUFF"?ep:n?tp:null}var Zu=[],Ui=[];function Fi(e,t,n,r,a,o,i,s,l,c){let u=Zu[e];return u||(u={x:0,y:0,z:0,radius:0,r:0,g:0,b:0,intensity:0,score:0},Zu[e]=u),u.x=t,u.y=n,u.z=r,u.radius=a,u.r=o,u.g=i,u.b=s,u.intensity=l,u.score=c,Ui[e]=u,e+1}function Yu(e,t,n,r,a,o,i,s,l,c=-1,u){let f=r[0],h=r[1],m=r[2],b=e.source.reject,x=e.sectors.length,S=0;if(t.extraLight>0){let v=a[0],p=a[1],w=a[2],C=3.2+Math.min(2,t.extraLight)*1.4;S=Fi(S,f+v*22,h-4+p*22,m+w*22,320,1,.68,.26,C,1e6)}for(let v=0;v<x;v++){let p=c>=0&&Rl(b,x,c,v),w=e.sectors[v].thingList;for(;w;){if(!w.player){let C=gt[w.state],R=C?Bn[C.sprite]:"",y=np(w.type,R,!!C?.fullbright);if(!y&&u?.holidayMonsters&&w.health>0)if(w.type===$.MT_TROOP){let A=Math.sin(o*2.6+w.x/65536*.05);y={r:A>0?1:.25,g:.72,b:A<0?.95:.22,intensity:1.05,radius:135,yOffset:34,flicker:!0}}else w.type===$.MT_SERGEANT?y={r:1,g:.12,b:.1,intensity:1.35,radius:130,yOffset:32,flicker:!0}:w.type===$.MT_BRUISER&&(y={r:.95,g:.35,b:.18,intensity:1.45,radius:170,yOffset:44,flicker:!0});if(y){let A=w.x/65536,E=w.z/65536+y.yOffset,Z=-(w.y/65536),j=A-f,ne=E-h,Se=Z-m,O=j*j+ne*ne+Se*Se,K=y.radius+64;if(p&&O>=K*K){w=w.snext;continue}let z=y.radius+900;if(O<z*z&&(!l||kl(l,A,E,Z,y.radius))){let J=y.flicker?.88+.14*Math.sin(o*14+A*.13+Z*.09):1,ue=y.intensity*J;S=Fi(S,A,E,Z,y.radius,y.r,y.g,y.b,ue,ue*y.radius/(1+O*1e-4))}}}w=w.snext}}for(let v=0;v<n.length;v++){let p=n[v],w=p.x-f,C=p.y-h,R=p.z-m,y=w*w+C*C+R*R,A=p.radius+64;if(c>=0&&y>=A*A&&Rl(b,x,c,p.sectorIndex))continue;let E=p.radius+900;if(y<E*E&&(!l||kl(l,p.x,p.y,p.z,p.radius))){let Z=e.sectors[p.sectorIndex],j=Z?Math.max(.12,Z.lightLevel/255):.7,ne=p.intensity*j;S=Fi(S,p.x,p.y,p.z,p.radius,p.r,p.g,p.b,ne,ne*p.radius*.55/(1+y*1e-4))}}let d=u?.strandLights;if(d&&d.length>0)for(let v=0;v<d.length;v++){let p=d[v],w=p.x-f,C=p.y-h,R=p.z-m,y=w*w+C*C+R*R,A=p.radius+520;if(y<A*A&&(!l||kl(l,p.x,p.y,p.z,p.radius))){let E=Fu(o,p.phase),Z=p.intensity*(.65+.5*E);S=Fi(S,p.x,p.y,p.z,p.radius,p.r,p.g,p.b,Z,Z*p.radius*.78/(1+y*14e-5))}}Ui.length=S,S>Ht&&Ui.sort((v,p)=>p.score-v.score);let g=Math.min(S,Ht);for(let v=0;v<g;v++){let p=Ui[v],w=v*4;i[w+0]=p.x,i[w+1]=p.y,i[w+2]=p.z,i[w+3]=p.radius,s[w+0]=p.r,s[w+1]=p.g,s[w+2]=p.b,s[w+3]=p.intensity}return g}var rp=/^(?:NUKAGE[1-3]|FWATER[1-4]|SWATER[1-4]|LAVA[1-4]|BLOOD[1-3]|SLIME(?:0[1-9]|1[0-2]))$/;function Gi(e){return rp.test(e.toUpperCase())}var Il=(e,t,n=!1)=>e&7|(n?8:0)|(t&255)<<8,ap=new Set([1,26,27,28,31,32,33,34,117,118]),op=new Set([2,3,4,16,29,42,50,61,63,75,76,86,90,103,105,106,107,108,109,110,111,112,113,114,115,116]),ip=new Set([10,21,62,87,88,89,120,121,122,123]),sp=new Set([5,6,8,18,19,20,22,23,25,30,36,37,38,44,45,55,56,58,59,60,64,65,69,70,71,72,73,74,77,82,83,84,91,92,93,94,95,96,98,101,102,119,128,129,130,140]),lp=new Set([39,97,125,126]),cp=new Set([11,51,52,124]),up=new Set([4,5,7,11,16]),fp=9;function ju(e){let t=new Uint8Array(e.sectors.length),n=new Uint8Array(e.lineDefs.length);for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].special;up.has(o)&&(t[a]|=8),o===fp&&(t[a]|=16)}let r=new Map;for(let a=0;a<e.sectors.length;a++){let o=e.sectors[a].tag;if(o===0)continue;let i=r.get(o);i||r.set(o,i=[]),i.push(a)}for(let a=0;a<e.lineDefs.length;a++){let o=e.lineDefs[a],i=o.special;if(i===0)continue;if(lp.has(i)&&(n[a]|=32),cp.has(i)&&(n[a]|=64),ap.has(i)){n[a]|=1;let l=o.sideNum[1],c=l>=0?e.sideDefs[l]:void 0;c&&(t[c.sector]|=1);continue}let s=op.has(i)?1:ip.has(i)?4:sp.has(i)?128:0;if(s)for(let l of r.get(o.tag)??[])t[l]|=s}return{sector:t,line:n}}function qu(e){let t=new Set(e),n=new Set;for(let r of t){if(!r.startsWith("SW1"))continue;let a="SW2"+r.slice(3);t.has(a)&&(n.add(r),n.add(a))}return n}var Ct=e=>-e,Ol=e=>e?36:32;function vp(e){let t=/^E(\d)M\d$/i.exec(e);if(t)return`SKY${t[1]}`;let n=/^MAP(\d{2})$/i.exec(e);if(n){let r=parseInt(n[1],10);return r<12?"SKY1":r<21?"SKY2":"SKY3"}return"SKY1"}function _p(e,t){let n=new Uint8Array(8192);for(let r=0;r<4096;r++)n[r*2+0]=t[r]??0,n[r*2+1]=255;return{name:e,width:64,height:64,data:n,masked:!1,leftOffset:0,topOffset:0,category:"flats"}}function yp(e){return e.startsWith("SW1")?"SW2"+e.slice(3):e.startsWith("SW2")?"SW1"+e.slice(3):null}var Ju=new WeakMap;function Pp(e,t,n,r){let a=[],o=new Map,i=new Map,s=(S,d)=>{let g=S.get(d.name);return g===void 0&&(g=a.length,a.push(d),S.set(d.name,g)),g},l=S=>{let d=o.get(S);return d!==void 0?d:S==="F_SKY1"||e.checkNumForName(S)<0?-1:s(o,_p(S,e.lump(S)))},c=S=>s(i,S);for(let S of t.sectors)l(S.floorPic),l(S.ceilingPic);for(let S of t.sideDefs)for(let d of[S.topTexture,S.bottomTexture,S.midTexture]){if(d==="-")continue;let g=n.get(d);if(!g)continue;c(g);let v=yp(d);if(v){let p=n.get(v);p&&c(p)}}let u=vp(t.name),f=n.get(u)??n.get("SKY1");if(!f)throw new Error(`no sky texture (${u})`);let h=c(f),m=[];for(let S of yu(e,[...n.keys()])){let d=S.istexture?i:o;if(!S.names.some(v=>d.has(v)))continue;let g=S.names.map(v=>{if(S.istexture){let p=n.get(v);return p?c(p):-1}return l(v)});g.every(v=>v>=0)&&m.push({layers:g,speed:S.speed})}let b=_u(t),x={textures:a,flatLayerOf:o,wallLayerOf:i,cells:b,skyLayer:h,anims:m,scratch:new Float32Array(1<<17),liquidScratch:new Float32Array(8192),maskedScratch:new Float32Array(8192),skyScratch:new Float32Array(16384),surfaces:r?ju(t):null,switches:r?qu(n.keys()):new Set,staticLights:Ku(t,b),christmas:null};return Ju.set(t,x),x}function Fl(e,t,n,r=!1){let a=Ju.get(t)??Pp(e,t,n,r),{textures:o,flatLayerOf:i,wallLayerOf:s,cells:l,skyLayer:c,anims:u,surfaces:f,switches:h,staticLights:m}=a,b=Ol(r)/4,x=a.scratch,S=a.liquidScratch,d=a.maskedScratch,g=0,v=0,p=0,w=new Map,C=(O,K)=>{let z=O.length;for(;z<K;)z*=2;let J=new Float32Array(z);return J.set(O),J},R=(O,K,z,J,ue,be,xe,pe,fe)=>{g+b>x.length&&(x=a.scratch=C(x,g+b)),x[g]=O,x[g+1]=K,x[g+2]=z,x[g+3]=J,x[g+4]=ue,x[g+5]=be,x[g+6]=xe,x[g+7]=pe,r&&(x[g+8]=fe),g+=b},y=(O,K,z,J,ue,be,xe,pe,fe)=>{v+b>S.length&&(S=a.liquidScratch=C(S,v+b)),S[v]=O,S[v+1]=K,S[v+2]=z,S[v+3]=J,S[v+4]=ue,S[v+5]=be,S[v+6]=xe,S[v+7]=pe,r&&(S[v+8]=fe),v+=b;let Y=w.get(be);Y?(O<Y.minX&&(Y.minX=O),O>Y.maxX&&(Y.maxX=O),K<Y.minY&&(Y.minY=K),K>Y.maxY&&(Y.maxY=K),z<Y.minZ&&(Y.minZ=z),z>Y.maxZ&&(Y.maxZ=z)):(Y={sectorIndex:be,minX:O,minY:K,minZ:z,maxX:O,maxY:K,maxZ:z},w.set(be,Y))},A=(O,K,z,J,ue,be,xe,pe,fe)=>{p+b>d.length&&(d=a.maskedScratch=C(d,p+b)),d[p]=O,d[p+1]=K,d[p+2]=z,d[p+3]=J,d[p+4]=ue,d[p+5]=be,d[p+6]=xe,d[p+7]=pe,r&&(d[p+8]=fe),p+=b},E=a.skyScratch,Z=0,j=(O,K,z)=>{if(Z+3>E.length){let J=new Float32Array(E.length*2);J.set(E),E=a.skyScratch=J}E[Z]=O,E[Z+1]=K,E[Z+2]=z,Z+=3};for(let O=0;O<l.length;O++){let K=l[O];if(!K||K.length<3)continue;let z=Mr(t,O),J=t.sectors[z];if(!J)continue;let ue=z,be=f?f.sector[z]:0;for(let[xe,pe,fe,Y,ke]of[[J.floorPic,J.floorHeight,!1,1,be],[J.ceilingPic,J.ceilingHeight,!0,2,be&-25]]){if(xe==="F_SKY1"){for(let he=1;he<K.length-1;he++){let _e=fe?[K[he+1],K[he],K[0]]:[K[0],K[he],K[he+1]];for(let re of _e)j(re.x,pe,Ct(re.y))}continue}let V=i.get(xe);if(V===void 0)continue;let T=Y===1&&Gi(xe),W=Il(Y,ke,T),te=T?y:R;for(let he=1;he<K.length-1;he++){let _e=fe?[K[he+1],K[he],K[0]]:[K[0],K[he],K[he+1]];for(let re of _e){let se=Ct(re.y);te(re.x,pe,se,re.x/64,se/64,ue,V,2,W)}}}}for(let O of t.segs){let K=t.lineDefs[O.lineDef];if(!K)continue;let z=t.sideDefs[K.sideNum[O.side]];if(!z)continue;let J=t.sectors[z.sector];if(!J)continue;let ue=K.sideNum[O.side^1],be=ue>=0?t.sideDefs[ue]?.sector??-1:-1,xe=be>=0?t.sectors[be]:void 0,pe=t.vertexes[O.v1],fe=t.vertexes[O.v2];if(!pe||!fe)continue;let Y=Math.hypot(fe.x-pe.x,fe.y-pe.y);if(Y===0)continue;let ke=z.sector,V=Au(pe.x,pe.y,fe.x,fe.y),T=z.textureOffset+O.offset,W=f?f.line[O.lineDef]|f.sector[z.sector]&133|(xe?f.sector[be]&133:0):0,te=(re,se,M,D,X)=>{if(se<=M)return;let ve=n.get(re);if(!ve)return;let Ce=s.get(ve.name);if(Ce===void 0)return;let Oe=Il(X,W|(h.has(re)?2:0)),G=T/ve.width,de=(T+Y)/ve.width,N=(D-se)/ve.height,B=(D-M)/ve.height,Q=Ct(pe.y),Ee=Ct(fe.y),Me=X===4||ve.masked?A:R;Me(pe.x,se,Q,G,N,ke,Ce,V,Oe),Me(fe.x,M,Ee,de,B,ke,Ce,V,Oe),Me(fe.x,se,Ee,de,N,ke,Ce,V,Oe),Me(pe.x,se,Q,G,N,ke,Ce,V,Oe),Me(pe.x,M,Q,G,B,ke,Ce,V,Oe),Me(fe.x,M,Ee,de,B,ke,Ce,V,Oe)};if(!xe){let re=n.get(z.midTexture);if(re){let se=K.flags&16?J.floorHeight+re.height:J.ceilingHeight;te(z.midTexture,J.ceilingHeight,J.floorHeight,se+z.rowOffset,6)}continue}let he=J.ceilingPic==="F_SKY1"&&xe.ceilingPic==="F_SKY1";if(he&&J.ceilingHeight>xe.ceilingHeight){let re=Ct(pe.y),se=Ct(fe.y),M=J.ceilingHeight,D=xe.ceilingHeight;j(pe.x,M,re),j(fe.x,D,se),j(fe.x,M,se),j(pe.x,M,re),j(pe.x,D,re),j(fe.x,D,se)}else if(!he&&J.ceilingHeight>xe.ceilingHeight&&z.topTexture!=="-"){let re=n.get(z.topTexture);if(re){let se=K.flags&8?J.ceilingHeight:xe.ceilingHeight+re.height;te(z.topTexture,J.ceilingHeight,xe.ceilingHeight,se+z.rowOffset,3)}}let _e=J.floorPic==="F_SKY1"&&xe.floorPic==="F_SKY1";if(_e&&J.floorHeight<xe.floorHeight){let re=Ct(pe.y),se=Ct(fe.y),M=xe.floorHeight,D=J.floorHeight;j(pe.x,M,re),j(fe.x,D,se),j(fe.x,M,se),j(pe.x,M,re),j(pe.x,D,re),j(fe.x,D,se)}else if(!_e&&J.floorHeight<xe.floorHeight&&z.bottomTexture!=="-"&&n.get(z.bottomTexture)){let se=he?xe.ceilingHeight:J.ceilingHeight,M=K.flags&16?se:xe.floorHeight;te(z.bottomTexture,xe.floorHeight,J.floorHeight,M+z.rowOffset,5)}if(z.midTexture!=="-"){let re=n.get(z.midTexture);if(re){let se=Math.min(J.ceilingHeight,xe.ceilingHeight),M=Math.max(J.floorHeight,xe.floorHeight),D=(K.flags&16?M+re.height:se)+z.rowOffset;te(z.midTexture,Math.min(se,D),Math.max(M,D-re.height),D,4)}}}let ne=g+v+p;ne>x.length&&(x=a.scratch=C(x,ne)),v>0&&x.set(S.subarray(0,v),g),p>0&&x.set(d.subarray(0,p),g+v);let Se=[...w.values()];return{vertices:x.subarray(0,ne),count:ne/b,opaqueCount:g/b,liquidCount:v/b,maskedCount:p/b,liquidBounds:Se,skyVertices:E.subarray(0,Z),skyCount:Z/3,textures:o,skyLayer:c,anims:u,staticLights:m,get christmas(){return a.christmas??=Uu(t,l)}}}function e1(e,t){let n=!1;for(let r=0;r<e.length;r++){let a=e[r],o=t[r],i=a.floorHeight/65536,s=a.ceilingHeight/65536;(o.floorHeight!==i||o.ceilingHeight!==s||o.floorPic!==a.floorPic||o.ceilingPic!==a.ceilingPic)&&(o.floorHeight=i,o.ceilingHeight=s,o.floorPic=a.floorPic,o.ceilingPic=a.ceilingPic,n=!0)}return n}function Mp(){return{rotate:!1,lump:new Array(8).fill(-1),flip:new Array(8).fill(!1),height:new Array(8).fill(0),topOffset:new Array(8).fill(0)}}function Ep(e){let t=new Map,n=!1,r=!1,a=!1;for(let i=0;i<e.lumps.length;i++){let s=e.lumps[i].name;if(s==="S_START"||s==="SS_START"){a=!0,n=!0;continue}if(s==="S_END"||s==="SS_END"){a=!1,r=!0;continue}!a||s.length<6||t.set(s,i)}if(!n||!r)throw new Error("WAD has no S_START/S_END");let o=[];for(let[i,s]of t){let l=e.checkNumForName(i);o.push(l>s?l:s)}return o.sort((i,s)=>i-s)}function Jr(e){let t=Ep(e),n=new Map,r=new Map,a=new Map,o=(s,l,c,u,f,h,m)=>{if(l>=29||c>8)throw new Error(`bad sprite frame chars in ${e.lumps[u].name}`);let b=e.lumps[u].sourceIndex,x=n.get(s);x||(x=new Map,n.set(s,x));let S=x.get(l);S||(S=Mp(),x.set(l,S),r.set(S,new Array(8).fill(-1)));let d=r.get(S),g=String.fromCharCode(65+l);if(c===0){if(S.rotate&&d.includes(b))throw new Error(`${s} frame ${g}: rotations and a rot=0 lump`);a.set(S,b),S.rotate=!1;for(let w=0;w<8;w++)S.lump[w]=u,S.flip[w]=f,S.height[w]=h,S.topOffset[w]=m,d[w]=b;return}let v=a.get(S);if(v!==void 0){if(v===b)throw new Error(`${s} frame ${g}: rotations and a rot=0 lump`);a.delete(S),S.lump.fill(-1),S.flip.fill(!1),d.fill(-1)}S.rotate=!0;let p=c-1;if(S.lump[p]!==-1&&d[p]===b)throw new Error(`${s} frame ${g} rot ${c}: two lumps mapped`);S.lump[p]=u,S.flip[p]=f,S.height[p]=h,S.topOffset[p]=m,d[p]=b};for(let s of t){let l=e.lumps[s].name,c=e.lumpNum(s),u=new DataView(c.buffer,c.byteOffset,c.byteLength),f=c.byteLength>=8?u.getInt16(2,!0):0,h=c.byteLength>=8?u.getInt16(6,!0):0,m=l.slice(0,4);o(m,l.charCodeAt(4)-65,l.charCodeAt(5)-48,s,!1,f,h),l.length>=8&&o(m,l.charCodeAt(6)-65,l.charCodeAt(7)-48,s,!0,f,h)}let i=new Map;for(let[s,l]of n){let c=Math.max(...l.keys()),u=[];for(let f=0;f<=c;f++){let h=l.get(f);if(!h)throw new Error(`${s}: frame ${String.fromCharCode(65+f)} missing`);if(h.rotate){for(let m=0;m<8;m++)if(h.lump[m]===-1)throw new Error(`${s}: frame ${String.fromCharCode(65+f)} missing rotation ${m+1}`)}u.push(h)}i.set(s,{name:s,frames:u})}return i}function Lp(e,t){let n=Math.PI*2,r=t-e+n/8*4.5;return r=(r%n+n)%n,Math.floor(r/n*8)&7}var Lr=[1,-1,1,-1,1,1,-1,1,1,-1,1,1,1,-1,1,1,1,-1,-1,-1,-1,1,-1,-1,1,1,1,1,-1,1,-1,1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,1,1,-1,1,-1,-1],Cp=26/32,t1=Lr.map((e,t)=>{let n=0;for(;Lr[(t-n+Lr.length)%Lr.length]===-1;)n++;return 1-n}),n1=Lr.map((e,t)=>{let n=0;for(;Lr[(t-n+Lr.length)%Lr.length]===-1;)n++;return Number(Math.pow(Cp,1+n).toFixed(4))}),Np=F.MF_NOGRAVITY|F.MF_MISSILE|F.MF_SPAWNCEILING;function Ul(e){return!(e.player||e.removed||e.state===0||e.flags&F.MF_NOSECTOR)}function kp(e,t,n){if(e.flags&Np||e.type===$.MT_BLOOD||e.z>e.floorZ)return 0;let r=Math.max(0,t-n);if(r===0)return 0;let a=e.z/65536,o=e.ceilingZ/65536,i=Math.max(0,o-(a+n));return Math.min(r,i)}function r1(e,t,n,r,a,o,i,s,l){let c=0,u=[];for(let h of e){let m=h.thingList;for(;m;){if(!Ul(m)){m=m.snext;continue}let b=gt[m.state],S=t.get(Bn[b.sprite])?.frames[b.frame];if(!S){m=m.snext;continue}let d=S.rotate?Lp(m.angle/4294967296*Math.PI*2,Math.atan2(m.y-o,m.x-a)):0,g=S.lump[d],v=g>=0?r(n.lumps[g].name):void 0;if(v===void 0){g>=0&&l&&l(g,n.lumps[g].name),m=m.snext;continue}let p=m.x/65536,w=m.z/65536+kp(m,S.height[d],S.topOffset[d]),C=Ct(m.y/65536),R=m.flags&F.MF_COUNTKILL?2:m.flags&F.MF_SPECIAL?3:4,y=(m.flags&F.MF_SHADOW)!==0,A=(S.flip[d]?1:0)|(y?2:0)|R<<2|d<<5|m.type<<8,E=b.fullbright?-1:Math.max(0,Math.min(15,(m.sector?.lightLevel??255)>>4));if(y){let Z=(m.x-a)/65536,j=(m.y-o)/65536;u.push({x:p,y:w,z:C,layer:v,flags:A,light:E,distSq:Z*Z+j*j})}else if(c<s){let Z=c*6;i[Z+0]=p,i[Z+1]=w,i[Z+2]=C,i[Z+3]=v,i[Z+4]=A,i[Z+5]=E,c++}m=m.snext}}let f=0;if(u.length>0&&c<s){u.sort((m,b)=>b.distSq-m.distSq);let h=Math.min(u.length,s-c);for(let m=0;m<h;m++){let b=u[m],x=(c+m)*6;i[x+0]=b.x,i[x+1]=b.y,i[x+2]=b.z,i[x+3]=b.layer,i[x+4]=b.flags,i[x+5]=b.light}f=h}return{opaqueCount:c,fuzzCount:f}}var Dp="webgpu-doom:wads:v1",Hn="wads",Gl="active-iwad",Bl="active-pwads",o1="./doom1.wad",Hl="doom1.wad",Hi=8;function i1(e,t="custom.wad"){if(typeof e!="string")return t;let r=(e.split(/[\\/]/).pop()??"").replace(/[\x00-\x1f\x7f]/g,"").trim();return r?r.slice(0,96):t}function s1(e){return!Number.isFinite(e)||e<0?"0 B":e>=1024*1024?`${(e/(1024*1024)).toFixed(1)} MB`:e>=1024?`${Math.round(e/1024)} KB`:`${Math.round(e)} B`}function Op(e){if(!e||typeof e!="object")return!1;let t=e;return t.version!==1||typeof t.fileName!="string"||typeof t.byteLength!="number"?!1:t.data instanceof ArrayBuffer||ArrayBuffer.isView(t.data)}function a1(e){if(!Op(e))return null;let t=e,n=t.data instanceof ArrayBuffer?t.data:t.data.buffer.slice(t.data.byteOffset,t.data.byteOffset+t.data.byteLength);return{version:1,fileName:i1(t.fileName),data:n,byteLength:n.byteLength,savedAt:typeof t.savedAt=="number"&&Number.isFinite(t.savedAt)?t.savedAt:0}}function Fp(){try{let e=globalThis;if(typeof e.document>"u")return null;let t=e.indexedDB;return t&&typeof t.open=="function"?t:null}catch{return null}}function Ua(e=Fp()){let t=null,n=()=>e?(t||(t=new Promise(s=>{try{let l=e.open(Dp,1);l.onupgradeneeded=()=>{let c=l.result;c.objectStoreNames.contains(Hn)||c.createObjectStore(Hn)},l.onsuccess=()=>{let c=l.result;c.onversionchange=()=>{c.close(),t=null},c.onclose=()=>{t=null},s(c)},l.onerror=()=>{t=null,s(null)},l.onblocked=()=>{t=null,s(null)}}catch{t=null,s(null)}})),t):Promise.resolve(null),r=async s=>{let l=await n();return l?new Promise(c=>{try{let u=l.transaction(Hn,"readonly"),f=u.objectStore(Hn).get(s);f.onsuccess=()=>c(f.result??null),f.onerror=()=>c(null),u.onabort=()=>c(null)}catch{c(null)}}):null},a=async(s,l)=>{let c=await n();return c?new Promise(u=>{try{let f=c.transaction(Hn,"readwrite");f.objectStore(Hn).put(l,s),f.oncomplete=()=>u(!0),f.onerror=()=>u(!1),f.onabort=()=>u(!1)}catch{u(!1)}}):!1},o=async s=>{let l=await n();return l?new Promise(c=>{try{let u=l.transaction(Hn,"readwrite");u.objectStore(Hn).delete(s),u.oncomplete=()=>c(!0),u.onerror=()=>c(!1),u.onabort=()=>c(!1)}catch{c(!1)}}):!1},i=async()=>{let s=await n();return s?new Promise(l=>{try{let c=s.transaction(Hn,"readwrite");c.objectStore(Hn).clear(),c.oncomplete=()=>l(!0),c.onerror=()=>l(!1),c.onabort=()=>l(!1)}catch{l(!1)}}):!1};return{async getIwad(){return a1(await r(Gl))},saveIwad(s){return a(Gl,s)},deleteIwad(){return o(Gl)},async getPwads(){let s=await r(Bl);if(!s||typeof s!="object")return[];let l=s;if(l.version!==1||!Array.isArray(l.files))return[];let c=[];for(let u of l.files){let f=a1(u);if(f&&c.push(f),c.length>=Hi)break}return c},savePwads(s){if(s.length===0)return o(Bl);let l={version:1,files:s.slice(0,Hi)};return a(Bl,l)},clear(){return i()}}}async function l1(e,t){let n=await t(e);if(!n.ok)throw new Error(`${e}: HTTP ${n.status}`);return n.arrayBuffer()}function c1(e){return new URLSearchParams(e).get("wad")?.trim().toLowerCase()==="shareware"}function u1(e){let t=new URL(e);return c1(t.search)?(t.searchParams.delete("wad"),t.href):null}function Up(e){let t=(r,a)=>{try{return a(),null}catch(o){return`${r}: ${o instanceof Error?o.message:String(o)}`}},n=t("PLAYPAL",()=>{let r=e.lump("PLAYPAL").byteLength;if(r<14*256*3)throw new Error(`too small (${r} bytes)`)})??t("COLORMAP",()=>{let r=e.lump("COLORMAP").byteLength;if(r<34*256)throw new Error(`too small (${r} bytes)`)})??t("wall textures",()=>{Ei(e),Li(e)})??t("sprites",()=>{Jr(e)})??(()=>{let r=`E${Mi(e)[0]??1}M1`;return t(r,()=>{let a=Ci(e,r);if(a.sectors.length===0||a.lineDefs.length===0)throw new Error("map has no geometry")})})();return n?{ok:!1,reason:`WAD data is corrupt (${n}).`}:{ok:!0}}function Wi(e){let t=hu(e);return t.ok?Up(e):t}async function f1(e={}){let t=e.defaultUrl??o1,n=e.store??Ua(),r=e.fetchImpl??globalThis.fetch.bind(globalThis),a=e.search??(typeof location<"u"?location.search:""),o=c1(a),i=null,s=[];if(!o)try{[i,s]=await Promise.all([n.getIwad(),n.getPwads()])}catch{i=null,s=[]}let l;if(i)try{let h=ir.compose(i.data,s.map(b=>b.data)),m=Wi(h);if(m.ok){let b=Tr(h,{source:"custom",fileName:i.fileName,pwadNames:s.map(x=>x.fileName)});return{wad:h,info:b,persisted:!0}}await n.clear(),l=`Stored WAD "${i.fileName}" was invalid (${m.reason}); reset to bundled doom1.wad.`}catch{await n.clear(),l=`Stored WAD "${i.fileName}" could not be read; reset to bundled doom1.wad.`}let c=await l1(t,r);if(!o&&s.length>0&&!l)try{let h=ir.compose(c,s.map(b=>b.data)),m=Wi(h);if(m.ok){let b=Tr(h,{source:"bundled",fileName:Hl,pwadNames:s.map(x=>x.fileName)});return{wad:h,info:b,persisted:!0}}await n.savePwads([]),l=`Stored PWAD overlay was invalid (${m.reason}); reset to bundled doom1.wad.`}catch{await n.savePwads([]),l="Stored PWAD overlay could not be read; reset to bundled doom1.wad."}let u=new ir(c),f=Tr(u,{source:"bundled",fileName:Hl});return l?{wad:u,info:f,persisted:!1,warning:l}:{wad:u,info:f,persisted:!1}}async function d1(e,t,n={}){let r=n.store??Ua(),a=n.defaultUrl??o1,o=n.fetchImpl??globalThis.fetch.bind(globalThis),i=i1(t),s;try{s=Ti(e).magic}catch(g){return{ok:!1,error:g instanceof Error?g.message:"Invalid WAD file."}}if(s==="IWAD"){let g;try{g=new ir(e)}catch(R){return{ok:!1,error:R instanceof Error?R.message:"Corrupt IWAD file."}}let v=Wi(g);if(!v.ok)return{ok:!1,error:v.reason};let p={version:1,fileName:i,data:e,byteLength:e.byteLength,savedAt:Date.now()};return await r.saveIwad(p)?(await r.savePwads([]),{ok:!0,info:Tr(g,{source:"custom",fileName:i}),magic:"IWAD",persisted:!0}):{ok:!1,error:"Could not save WAD to browser storage (IndexedDB unavailable or storage quota exceeded)."}}try{new ir(e)}catch(g){return{ok:!1,error:g instanceof Error?g.message:"Corrupt PWAD file."}}let l=await r.getIwad(),c,u,f;if(l)c=l.data,u=l.fileName,f="custom";else try{c=await l1(a,o),u=Hl,f="bundled"}catch{return{ok:!1,error:"Failed to read base IWAD while validating PWAD."}}let m=(await r.getPwads()).filter(g=>g.fileName.toLowerCase()!==i.toLowerCase());m.push({version:1,fileName:i,data:e,byteLength:e.byteLength,savedAt:Date.now()}),m.length>Hi&&m.splice(0,m.length-Hi);let b;try{b=ir.compose(c,m.map(g=>g.data))}catch(g){return{ok:!1,error:g instanceof Error?g.message:"Failed to apply PWAD."}}let x=Wi(b);return x.ok?await r.savePwads(m)?{ok:!0,info:Tr(b,{source:f,fileName:u,pwadNames:m.map(g=>g.fileName)}),magic:"PWAD",persisted:!0}:{ok:!1,error:"Could not save PWAD to browser storage (IndexedDB unavailable or storage quota exceeded)."}:{ok:!1,error:x.reason}}async function Wl(e=Ua()){return e.clear()}async function m1(e=Ua()){return e.savePwads([])}var Gp=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter","NumpadEnter","Tab"]);function Bp(e){return e.length===0?"No episodes":e.length===1?`Episode ${e[0]} only`:e.every((n,r)=>n===e[0]+r)?`Episodes ${e[0]}\u2013${e[e.length-1]}`:`Episodes ${e.join(", ")}`}function Hp(e){if(e.isFreedoom&&e.gameMode==="retail")return"Freedoom \xB7 Retail";switch(e.gameMode){case"retail":return"Ultimate DOOM";case"registered":return"Registered";case"commercial":return"DOOM II";default:return"Shareware"}}function p1(e,t,n){let r=n?.document??document,a=n?.window??window,o=r.querySelector("#wad-btn"),i=!1;if(!o){o=r.createElement("button"),o.type="button",o.id="wad-btn",o.className="c-wad";let H=r.querySelector("#toolbar");if(H){let Ie=H.querySelector("#controls-btn");Ie?H.insertBefore(o,Ie):H.appendChild(o)}else o.classList.add("wad-floating"),r.body.appendChild(o);i=!0}o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls","wad-panel");let s=r.createElement("span");s.id="wad-btn-label";let l=r.createElement("span");l.className="ctrl-caret",l.setAttribute("aria-hidden","true"),l.textContent="\u25BE",o.replaceChildren(s,r.createTextNode(" "),l);let c=r.querySelector("#wad-panel");c?.parentNode&&c.parentNode.removeChild(c);let u=r.querySelector("#wad-drop-overlay");u?.parentNode&&u.parentNode.removeChild(u);let f=r.createElement("div");f.id="wad-panel",f.className="ctrl-panel wad-panel",f.setAttribute("role","dialog"),f.setAttribute("aria-label","WAD file loader"),f.hidden=!0;let h=r.createElement("div");h.className="ctrl-header";let m=r.createElement("span");m.className="ctrl-title",m.textContent="WAD File";let b=r.createElement("div");b.className="ctrl-header-actions";let x=r.createElement("button");x.type="button",x.id="wad-reset-btn",x.className="ctrl-btn",x.textContent="Reset to Shareware";let S=r.createElement("button");S.type="button",S.id="wad-close-btn",S.className="ctrl-btn ctrl-close",S.setAttribute("aria-label","Close WAD panel"),S.textContent="\xD7",b.appendChild(x),b.appendChild(S),h.appendChild(m),h.appendChild(b),f.appendChild(h);let d=r.createElement("div");d.className="ctrl-section";let g=r.createElement("div");g.className="ctrl-section-title",g.textContent="Active Game Data",d.appendChild(g);let v=r.createElement("div");v.className="wad-active-card";let p=r.createElement("div");p.className="wad-active-top";let w=r.createElement("span");w.id="wad-active-name",w.className="wad-active-name";let C=r.createElement("span");C.id="wad-edition-badge",C.className="wad-badge",p.appendChild(w),p.appendChild(C);let R=r.createElement("div");R.id="wad-active-meta",R.className="wad-active-meta";let y=r.createElement("div");y.id="wad-pwad-row",y.className="wad-pwad-row",y.hidden=!0;let A=r.createElement("span");A.id="wad-pwad-list",A.className="wad-pwad-list";let E=r.createElement("button");E.type="button",E.id="wad-clear-pwads-btn",E.className="ctrl-btn",E.textContent="Clear PWADs",y.appendChild(A),y.appendChild(E),v.appendChild(p),v.appendChild(R),v.appendChild(y),d.appendChild(v),f.appendChild(d);let Z=r.createElement("div");Z.className="ctrl-section";let j=r.createElement("div");j.className="ctrl-section-title",j.textContent="Bring Your Own WAD",Z.appendChild(j);let ne=r.createElement("input");ne.type="file",ne.id="wad-file-input",ne.accept=".wad,.WAD",ne.hidden=!0;let Se=r.createElement("div");Se.id="wad-dropzone",Se.className="wad-dropzone";let O=r.createElement("button");O.type="button",O.id="wad-load-btn",O.className="wad-primary-btn",O.textContent="Load WAD (DOOM.WAD)\u2026";let K=r.createElement("div");K.className="wad-drop-hint",K.textContent="Or drag & drop any .WAD file anywhere on the viewport",Se.appendChild(O),Se.appendChild(K),Se.appendChild(ne),Z.appendChild(Se);let z=r.createElement("div");z.id="wad-status",z.className="wad-status",z.setAttribute("aria-live","polite"),z.hidden=!0,Z.appendChild(z);let J=r.createElement("p");J.className="wad-note",J.textContent="Load your own legally owned Ultimate DOOM (DOOM.WAD from Steam/GOG/Bethesda) or Freedoom: Phase 1 to unlock Episodes 1\u20134 and the updated E1M1 courtyard switch. Drop a PWAD to overlay custom maps. Saved locally in IndexedDB \u2014 never uploaded.",Z.appendChild(J),f.appendChild(Z),r.body.appendChild(f);let ue=r.createElement("div");ue.id="wad-drop-overlay",ue.className="wad-drop-overlay",ue.hidden=!0;let be=r.createElement("div");be.className="wad-drop-overlay-box";let xe=r.createElement("div");xe.className="wad-drop-overlay-title",xe.textContent="Drop .WAD file to load";let pe=r.createElement("div");pe.className="wad-drop-overlay-sub",pe.textContent="Supports Ultimate DOOM (DOOM.WAD), Registered DOOM, Freedoom: Phase 1, and PWADs",be.appendChild(xe),be.appendChild(pe),ue.appendChild(be),(r.querySelector("#stage")??r.body).appendChild(ue);let Y=()=>{try{e.focus({preventScroll:!0})}catch{e.focus()}},ke=()=>{if(f.hidden)return;let H=Math.max(240,a.innerWidth||960),Ie=Math.max(180,a.innerHeight||600),Qe=o.getBoundingClientRect?.()??{left:H-220,right:H-110,top:6,bottom:34,width:110,height:28},He=Qe.width>0||Qe.height>0||Qe.bottom>0,rt=Math.max(8,Math.round((He?Qe.bottom:36)+6)),pn=Math.max(120,Math.round(Ie-rt-8));f.style.top=`${rt}px`,f.style.maxHeight=`${pn}px`;let yn=f.getBoundingClientRect?.().width||0,ln=yn>0?yn:Math.min(360,H-16),Pn=(He?(Qe.left+Qe.right)/2:H-140)>H/2?(He?Qe.right:H-12)-ln:He?Qe.left:12,Vr=Math.max(8,H-ln-8);Pn=Math.max(8,Math.min(Vr,Math.round(Pn))),f.style.left=`${Pn}px`},V=(H,Ie="info")=>{if(!H){z.textContent="",z.hidden=!0,delete z.dataset.kind;return}z.textContent=H,z.dataset.kind=Ie,z.hidden=!1},T=()=>{let H=t.getInfo(),Ie=H.source==="custom"||H.pwadNames.length>0;s.textContent=`WAD: ${H.shortLabel}`,o.title=`${H.title} \u2014 click to load DOOM.WAD or drop a .wad file`,o.dataset.mode=H.gameMode,Ie?o.dataset.custom="true":delete o.dataset.custom,w.textContent=H.title,C.textContent=Hp(H),C.dataset.mode=H.gameMode;let Qe=H.source==="custom"?"Saved in IndexedDB":"Bundled default";R.textContent=`${Bp(H.episodes)} \xB7 ${s1(H.byteLength)} \xB7 ${Qe}`,H.pwadNames.length>0?(A.textContent=`PWADs: ${H.pwadNames.join(", ")}`,y.hidden=!1):(A.textContent="",y.hidden=!0),x.disabled=!Ie},W=()=>!f.hidden,te=()=>{if(r.pointerLockElement&&typeof r.exitPointerLock=="function")try{r.exitPointerLock()}catch{}T(),f.hidden=!1,o.setAttribute("aria-expanded","true"),o.classList.add("is-open"),ke()},he=(H=!1)=>{f.hidden||(f.hidden=!0),o.setAttribute("aria-expanded","false"),o.classList.remove("is-open");let Ie=r.activeElement;Ie&&(f.contains(Ie)||Ie===o)&&Ie.blur?.(),H&&Y()},_e=!1,re=async H=>{if(!(!H||_e)){_e=!0,O.disabled=!0,x.disabled=!0,V(`Loading ${H.name}\u2026`,"info");try{let Ie=await t.loadFile(H);if(!Ie.ok){f.hidden&&te(),V(Ie.error,"error"),T();return}V(`Loaded ${Ie.info.title} \u2014 reloading\u2026`,"success"),T()}catch(Ie){f.hidden&&te(),V(Ie instanceof Error?Ie.message:"Failed to load WAD file.","error"),T()}finally{_e=!1,O.disabled=!1,T()}}},se=H=>H.stopPropagation(),M=H=>{H.stopPropagation(),f.hidden?te():he(H.detail>0),H.detail>0&&(o.blur(),Y())},D=H=>{H.stopPropagation(),he(!0)},X=H=>{H.stopPropagation(),ne.value="",ne.click()},ve=()=>{let H=ne.files?.[0];H&&re(H)},Ce=H=>{H.stopPropagation(),!_e&&(_e=!0,x.disabled=!0,V("Resetting to Shareware doom1.wad\u2026","info"),t.resetToShareware().finally(()=>{_e=!1,T()}))},Oe=H=>{H.stopPropagation(),!_e&&(_e=!0,E.disabled=!0,V("Clearing PWAD overlays\u2026","info"),t.clearPwads().finally(()=>{_e=!1,E.disabled=!1,T()}))},G=0,de=H=>{let Ie=H.dataTransfer?.types;return Ie?Array.from(Ie).includes("Files"):!1},N=H=>{de(H)&&(H.preventDefault(),G++,ue.hidden=!1,Se.classList.add("is-dragover"))},B=H=>{de(H)&&(H.preventDefault(),H.dataTransfer&&(H.dataTransfer.dropEffect="copy"))},Q=H=>{de(H)&&(H.preventDefault(),G=Math.max(0,G-1),G===0&&(ue.hidden=!0,Se.classList.remove("is-dragover")))},Ee=H=>{if(!de(H))return;H.preventDefault(),H.stopPropagation(),G=0,ue.hidden=!0,Se.classList.remove("is-dragover");let Ie=H.dataTransfer?.files;if(!Ie||Ie.length===0)return;let Qe=Array.from(Ie).find(He=>/\.wad$/i.test(He.name))??Ie[0];Qe&&re(Qe)},Me=H=>{Gp.has(H.code)&&H.stopPropagation()},Ye=H=>{if(f.hidden)return;let Ie=H.target;Ie&&(f.contains(Ie)||o.contains(Ie))||he(!1)},De=()=>{r.pointerLockElement===e&&!f.hidden&&he(!1)},Ne=H=>{f.hidden||H.code==="Escape"&&(he(!0),H.preventDefault(),H.stopImmediatePropagation())},Fe=()=>{f.hidden||ke()};for(let H of["mousedown","pointerdown"])o.addEventListener(H,se),f.addEventListener(H,se);return f.addEventListener("click",se),f.addEventListener("keydown",Me),o.addEventListener("keydown",Me),o.addEventListener("click",M),S.addEventListener("click",D),O.addEventListener("click",X),ne.addEventListener("change",ve),x.addEventListener("click",Ce),E.addEventListener("click",Oe),r.addEventListener("pointerdown",Ye),r.addEventListener("pointerlockchange",De),r.addEventListener("dragenter",N),r.addEventListener("dragover",B),r.addEventListener("dragleave",Q),r.addEventListener("drop",Ee),a.addEventListener("keydown",Ne,!0),a.addEventListener("resize",Fe),T(),{button:o,panel:f,fileInput:ne,dropOverlay:ue,open:te,close:he,isOpen:W,setStatus:V,sync:T,destroy:()=>{he(!1);for(let H of["mousedown","pointerdown"])o.removeEventListener(H,se),f.removeEventListener(H,se);f.removeEventListener("click",se),f.removeEventListener("keydown",Me),o.removeEventListener("keydown",Me),o.removeEventListener("click",M),S.removeEventListener("click",D),O.removeEventListener("click",X),ne.removeEventListener("change",ve),x.removeEventListener("click",Ce),E.removeEventListener("click",Oe),r.removeEventListener("pointerdown",Ye),r.removeEventListener("pointerlockchange",De),r.removeEventListener("dragenter",N),r.removeEventListener("dragover",B),r.removeEventListener("dragleave",Q),r.removeEventListener("drop",Ee),a.removeEventListener("keydown",Ne,!0),a.removeEventListener("resize",Fe),f.parentNode&&f.parentNode.removeChild(f),ue.parentNode&&ue.parentNode.removeChild(ue),i&&o.parentNode&&o.parentNode.removeChild(o)}}}function Vl(e,t,n,r){let a=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,r*a,-1,0,0,r*n*a,0])}function zl(e,t,n,r){let a=1/(n-r);return new Float32Array([1/e,0,0,0,0,1/t,0,0,0,0,(r+n)*a,-1,0,0,2*r*n*a,0])}function Kl(e,t,n){let r=S1(Wp(e,t)),a=S1(h1(n,r)),o=h1(r,a);return new Float32Array([a[0],o[0],r[0],0,a[1],o[1],r[1],0,a[2],o[2],r[2],0,-Zl(a,e),-Zl(o,e),-Zl(r,e),1])}function Yl(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++)for(let a=0;a<4;a++)n[r*4+a]=e[a]*t[r*4]+e[4+a]*t[r*4+1]+e[8+a]*t[r*4+2]+e[12+a]*t[r*4+3];return n}var Wp=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Zl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],h1=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function S1(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var Wn=320,En=200,Ga=168,Zp=100,Vp=1.2,ko=4/3;function g1(e){let t=e.damageCount,n=e.powers[1]|0;if(n>0){let a=12-(n>>6);a>t&&(t=a)}if(t>0){let a=t+7>>3;return a>=8&&(a=7),a+1}if(e.bonusCount>0){let a=e.bonusCount+7>>3;return a>=4&&(a=3),a+9}let r=e.powers[3]|0;return r>128||r>0&&(r&8)!==0?13:0}function b1(e,t,n){let r=Math.max(1,e),a=Math.max(1,t),o=r/a,i=n?Ga:En,s=i/En,l,c,u;o>=ko?(c=a,l=a*ko,u=0):(l=r,c=r/ko,u=(a-c)*.5);let f=0,h=Math.max(0,Math.min(a-1,Math.round(u))),m=r,b=Math.max(1,Math.min(a-h,Math.round(c*s))),x=m/b,S=i*.5/(Wn*.5),d=S*x*Vp;return{vpX:f,vpY:h,vpW:m,vpH:b,vpAspect:x,tanHalfX:d,tanHalfY:S,hudScaleX:l/r,hudScaleY:c/a,viewOffsetY:h/a,viewScaleY:b/a}}function x1(e,t,n,r=En-Ga){if(!t||n<=0||r<=0||e>=1-1e-6)return[];let a=Wn*.5*(1/Math.max(1e-4,e)-1),o=Math.ceil((a+.001)/n),i=[];for(let s=0;s<o;s++)i.push({side:"left",x:-(s+1)*n,y:Ga,w:n,h:r});for(let s=0;s<o;s++)i.push({side:"right",x:Wn+s*n,y:Ga,w:n,h:r});return i}function v1(e,t,n,r){let a=n?Ga/2-Zp:0,o=n?Ga:En,i=e.powers[2]|0,s=i>128||i>0&&(i&8)!==0,l;if(r>=0)l=r;else if(gt[t.state]?.fullbright)l=0;else{let c=e.mo?.sector?.lightLevel??255,f=(15-Math.max(0,Math.min(15,(c>>4)+e.extraLight)))*4;l=Math.max(0,Math.min(31,f-23))}return{x:t.sx/65536,y:t.sy/65536+a,clipBottom:o,cmapRow:l,fuzz:s}}function _1(e,t,n,r,a){if(n<=0||r<=0)return null;if(a===void 0||t+r<=a)return{x:e,y:t,w:n,h:r,vMax:1};if(t>=a)return null;let o=a-t;return{x:e,y:t,w:n,h:o,vMax:o/r}}var lr=null;function y1(e){lr=e}function k(e,t){lr?.startSound(e,t)}function P1(e){lr?.stopSound?.(e)}function ea(e){lr?.updateSounds?.(e)}function Ro(e){lr?.start?.(e)}function A1(){lr?.pauseSound?.()}function w1(){lr?.resumeSound?.()}function ta(e,t){lr?.changeMusic(e,t)}function T1(){lr?.stopMusic()}var Ha=35,jl=9,E1=4,zp=[30,75,120,90,165,180,180,30,165],Kp=[90,90,90,120,90,360,240,30,170],Yp=[90,45,90,150,90,90,165,30,135],jp=[zp,Kp,Yp],qp=[30,90,120,120,90,150,120,120,270,90,210,150,150,150,210,150,420,150,210,150,240,150,180,150,150,300,330,420,300,180,120,30];function L1(e){let t=/^E(\d)M(\d)$/i.exec(e);if(t){let r=parseInt(t[1],10),a=parseInt(t[2],10);return jp[r-1]?.[a-1]??0}let n=/^MAP(\d\d)$/i.exec(e);if(n){let r=parseInt(n[1],10);return qp[r-1]??0}return 0}function C1(e,t){let n=/^E(\d)M(\d)$/i.exec(e);if(n){let a=parseInt(n[1],10),o=parseInt(n[2],10);return t?`E${a}M9`:o===9?`E${a}M${a===1?4:a===2?6:a===3?7:a===4?3:4}`:o===8?`E${a}M1`:`E${a}M${o+1}`}let r=/^MAP(\d\d)$/i.exec(e);if(r){let a=parseInt(r[1],10);if(t){if(a===15)return"MAP31";if(a===31)return"MAP32"}return a===31||a===32?"MAP16":`MAP${String(a+1).padStart(2,"0")}`}return e}function Yi(e,t){return Math.floor(100*e/Math.max(1,t))}var M1=2,Zi=50,Ba=50,Vi=16,zi=168,Xp=4,$p=[[[185,164],[148,143],[69,122],[209,102],[116,89],[166,55],[71,56],[135,29],[71,24]],[[254,25],[97,50],[188,64],[128,78],[214,92],[133,130],[208,136],[148,140],[235,158]],[[156,168],[48,154],[174,95],[265,75],[130,48],[279,23],[198,48],[140,25],[281,136]]],qt=Ha/3|0,Qp=Ha/4|0,ql=[[[224,104],[184,160],[112,136],[72,112],[88,96],[64,48],[192,40],[136,16],[80,16],[64,24]].map((e,t)=>({type:"always",period:qt,nanims:3,loc:e,lumpIndex:t})),[{type:"level",period:qt,nanims:1,loc:[128,136],data1:1,lumpIndex:0},{type:"level",period:qt,nanims:1,loc:[128,136],data1:2,lumpIndex:1},{type:"level",period:qt,nanims:1,loc:[128,136],data1:3,lumpIndex:2},{type:"level",period:qt,nanims:1,loc:[128,136],data1:4,lumpIndex:3},{type:"level",period:qt,nanims:1,loc:[128,136],data1:5,lumpIndex:4},{type:"level",period:qt,nanims:1,loc:[128,136],data1:6,lumpIndex:5},{type:"level",period:qt,nanims:1,loc:[128,136],data1:7,lumpIndex:6},{type:"level",period:qt,nanims:3,loc:[192,144],data1:8,lumpIndex:7},{type:"level",period:qt,nanims:1,loc:[128,136],data1:8,lumpIndex:4}],[{type:"always",period:qt,nanims:3,loc:[104,168],lumpIndex:0},{type:"always",period:qt,nanims:3,loc:[40,136],lumpIndex:1},{type:"always",period:qt,nanims:3,loc:[160,96],lumpIndex:2},{type:"always",period:qt,nanims:3,loc:[104,80],lumpIndex:3},{type:"always",period:qt,nanims:3,loc:[120,32],lumpIndex:4},{type:"always",period:Qp,nanims:3,loc:[40,0],lumpIndex:5}],[]],Ki=e=>e<10?"0"+e:""+e;function N1(){let e=["WIMAP0","WIMAP1","WIMAP2","INTERPIC","WIF","WIENTER","WIOSTK","WIOSTI","WISCRT2","WITIME","WIPAR","WIPCNT","WICOLON","WIMINUS","WISUCKS","WISPLAT","WIURH0","WIURH1"];for(let n=0;n<=9;n++)e.push("WINUM"+n);for(let n=0;n<E1;n++)for(let r=0;r<jl;r++)e.push(`WILV${n}${r}`);let t=new Set;for(let n=0;n<ql.length;n++)for(let r of ql[n])for(let a=0;a<r.nanims;a++){let o=`WIA${n}${Ki(r.lumpIndex)}${Ki(a)}`;t.has(o)||(t.add(o),e.push(o))}return e}function k1(){let e=[],t=0,n="stat",r=!1,a=0,o=0,i=0,s=!1,l=!1,c=0,u=0,f=0,h=0,m=0,b=1,x=Ha,S=-1,d=-1,g=-1,v=-1,p=-1,w=0,C=!0,R={done:!1,start:j,tick:K,advance:ne,draw:ue};function y(){e=(ql[a]??[]).map((W,te)=>({def:W,ctr:-1,nexttic:W.type==="always"?t+1+te*7%W.period:t+1}))}function A(){for(let T=0;T<e.length;T++){let W=e[T];t<W.nexttic||(W.def.type==="always"?(++W.ctr>=W.def.nanims&&(W.ctr=0),W.nexttic=t+W.def.period):W.def.type==="level"&&!(n==="stat"&&T===7)&&i===W.def.data1&&(W.ctr++,W.ctr>=W.def.nanims&&(W.ctr=W.def.nanims-1),W.nexttic=t+W.def.period))}}function E(){n="stat",r=!1,b=1,S=d=g=v=p=-1,x=Ha,y()}function Z(){n="next",r=!1,w=Xp*Ha,y()}function j(T){a=Math.max(0,Math.min(E1-1,(T.episode??1)-1)),o=Math.max(0,Math.min(jl-1,T.last)),i=Math.max(0,Math.min(jl-1,T.next)),s=T.episodeEnd??!1,l=T.didsecret??!1,c=T.kills,u=T.items,f=T.secret,h=T.time,m=T.par,t=0,R.done=!1,E()}function ne(){r=!0}function Se(){A(),r&&b!==10&&(r=!1,S=c,d=u,g=f,v=h,p=m,k(null,"sfx_barexp"),b=10),b===2?(S+=2,t&3||k(null,"sfx_pistol"),S>=c&&(S=c,k(null,"sfx_barexp"),b++)):b===4?(d+=2,t&3||k(null,"sfx_pistol"),d>=u&&(d=u,k(null,"sfx_barexp"),b++)):b===6?(g+=2,t&3||k(null,"sfx_pistol"),g>=f&&(g=f,k(null,"sfx_barexp"),b++)):b===8?(t&3||k(null,"sfx_pistol"),v+=3,v>=h&&(v=h),p+=3,p>=m&&(p=m,v>=h&&(k(null,"sfx_barexp"),b++))):b===10?r&&(k(null,"sfx_sgcock"),s?(n="done",R.done=!0):Z()):b&1&&(--x||(b++,x=Ha,b===2?S=0:b===4?d=0:b===6?g=0:b===8&&(v=0,p=0)))}function O(){A(),!--w||r?(n="done",R.done=!0):C=(w&31)<20}function K(){t++,n==="stat"?Se():n==="next"&&O()}function z(T){if(a===3)return T.has("INTERPIC")?"INTERPIC":T.has("WIMAP0")?"WIMAP0":"INTERPIC";let W=`WIMAP${a}`;return T.has(W)?W:T.has("INTERPIC")?"INTERPIC":"WIMAP0"}function J(T,W){let te=`WILV${a}${W}`;return T.has(te)?te:`WILV0${W}`}function ue(T){let W=[{name:z(T),x:0,y:0}];for(let te of e)if(te.ctr>=0){let he=`WIA${a}${Ki(te.def.lumpIndex)}${Ki(te.ctr)}`;T.has(he)&&W.push({name:he,x:te.def.loc[0],y:te.def.loc[1]})}return n==="next"?V(W,T):Y(W,T),W}function be(T,W,te,he){let _e=W.get(te),re=_e?_e.width:0,se=_e?_e.height:0;return T.push({name:te,x:(320-re)/2|0,y:he}),se}function xe(T,W,te,he,_e,re){let se=W.get("WINUM0")?.width??0;if(re<0)if(_e===0)re=1;else{re=0;let D=_e;for(;D;)D=D/10|0,re++}let M=_e<0;for(M&&(_e=-_e);re-- >0;)te-=se,T.push({name:"WINUM"+_e%10,x:te,y:he}),_e=_e/10|0;return M&&(te-=8,T.push({name:"WIMINUS",x:te,y:he})),te}function pe(T,W,te,he,_e){_e<0||(T.push({name:"WIPCNT",x:te,y:he}),xe(T,W,te,he,_e,-1))}function fe(T,W,te,he,_e){if(_e<0)return;let re=W.get("WICOLON")?.width??0;if(_e<=3599){let se=1;do{let M=(_e/se|0)%60;te=xe(T,W,te,he,M,2)-re,se*=60,(se===60||(_e/se|0)>0)&&T.push({name:"WICOLON",x:te,y:he})}while((_e/se|0)>0)}else{let se=W.get("WISUCKS")?.width??0;T.push({name:"WISUCKS",x:te-se,y:he})}}function Y(T,W){let he=3*(W.get("WINUM0")?.height??0)/2|0,_e=M1,re=be(T,W,J(W,o),_e);_e+=5*re/4|0,be(T,W,"WIF",_e);let se=320-Zi;T.push({name:"WIOSTK",x:Zi,y:Ba}),pe(T,W,se,Ba,S),T.push({name:"WIOSTI",x:Zi,y:Ba+he}),pe(T,W,se,Ba+he,d),T.push({name:"WISCRT2",x:Zi,y:Ba+2*he}),pe(T,W,se,Ba+2*he,g),T.push({name:"WITIME",x:Vi,y:zi}),fe(T,W,160-Vi,zi,v),(a<3||m>0)&&(T.push({name:"WIPAR",x:160+Vi,y:zi}),fe(T,W,320-Vi,zi,p))}function ke(T,W,te,he){let _e=$p[a];if(!_e||!_e[te])return;let[re,se]=_e[te];for(let M of he){let D=W.get(M);if(!D)continue;let X=re-D.leftOffset,ve=se-D.topOffset;if(X>=0&&X+D.width<320&&ve>=0&&ve+D.height<200){T.push({name:M,x:re,y:se});return}}}function V(T,W){if(a<3){let _e=o===8?i-1:o;for(let re=0;re<=_e;re++)ke(T,W,re,["WISPLAT"]);l&&ke(T,W,8,["WISPLAT"]),C&&ke(T,W,i,["WIURH0","WIURH1"])}let te=M1,he=be(T,W,"WIENTER",te);te+=5*he/4|0,be(T,W,J(W,i),te)}return R}var Xl=3,Jp=250,e8=230,$l=360,t8=5,Ql=`Once you beat the big badasses and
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
sequel, Inferno!`,n8=`You've done it! The hideous cyber-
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
DOOM! -- Inferno.`,r8=`The loathsome spiderdemon that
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
door with you ...`,a8=`the spider mastermind must have sent forth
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

next stop, hell on earth!`,o8=[Ql,n8,r8,a8],R1=["FLOOR4_8","SFLR6_1","MFLR8_4","MFLR8_3"];function I1(){return[...R1]}function D1(){return["HELP2","CREDIT","VICTORY2","ENDPIC","PFUB1","PFUB2","END0","END1","END2","END3","END4","END5","END6"]}function O1(){let e=1,t=0,n=0,r=!1,a="FLOOR4_8",o="HELP2",i=Ql,s=!1,l=null,c=!1,u=-1;function f(){let m=Math.floor((n-10)/Xl);return m<=0?0:m>i.length?i.length:m}function h(){t=1,n=0,c=!1,u=-1,s=!0,e===3&&(l="D_BUNNY")}return{get episode(){return e},get stage(){return t},get count(){return n},get done(){return r},get flat(){return a},get splash(){return o},get text(){return i},get visibleChars(){return f()},start(m={}){e=Math.max(1,Math.min(4,m.episode??1));let b=m.shareware??!0;t=0,n=0,r=!1,s=!1,l=null,c=!1,u=-1,i=o8[e-1]??Ql,a=R1[e-1]??"FLOOR4_8",e===1?o=b?"HELP2":"CREDIT":e===2?o="VICTORY2":e===3?o="PFUB1":e===4?o="ENDPIC":o="CREDIT"},tick(){if(!r){if(n++,t===0&&n>i.length*Xl+Jp)h();else if(t===1&&e===3&&(!c&&n>=e8&&(c=!0,s=!0),c&&n>=$l)){let m=Math.min(6,Math.floor((n-$l)/t8));m>u&&(u=m,u>0&&k(null,"sfx_pistol"))}}},advance(){r||(t===0?f()<i.length?n=10+i.length*Xl:h():e===3&&!c?(c=!0,n=$l,u=6,s=!0):r=!0)},consumeWipe(){return s?(s=!1,!0):!1},consumeMusicChange(){let m=l;return l=null,m},draw(m){if(t===1){if(e===3&&m.has("PFUB1")&&m.has("PFUB2")){let w=[{name:c?"PFUB2":"PFUB1",x:0,y:0}];if(c&&u>=0){let C=`END${Math.min(6,u)}`;m.has(C)&&w.push({name:C,x:108,y:68})}return w}return[{name:m.has(o)?o:m.has("CREDIT")?"CREDIT":"HELP2",x:0,y:0}]}let b=[],x=m.has(a)?a:"FLOOR4_8";if(m.has(x))for(let v=0;v<200;v+=64)for(let p=0;p<320;p+=64)b.push({name:x,x:p,y:v});let S=10,d=10,g=f();for(let v=0;v<g;v++){let p=i[v];if(p===`
`){S=10,d+=11;continue}let w=p.toUpperCase().charCodeAt(0);if(w<33||w>95){S+=4;continue}let C=`STCFN${String(w).padStart(3,"0")}`,R=m.get(C);if(!R){S+=4;continue}S+R.width>320||(b.push({name:C,x:S,y:d}),S+=R.width)}return b}}}var Jl=21,qi=0,Xi=Jl-1,Cr=10,e0=40,i8=8,s8=2*Math.PI/65536,l8=75,ji=l8*Math.PI/180,F1=200;function Zn(e){let t=Math.round(e);return t<qi?qi:t>Xi?Xi:t}function t0(e){let t=Zn(e);return e0*Math.pow(10,(t-Cr)/10)}function U1(e){return`${(t0(e)/e0).toFixed(1)}X`}function n0(e){return`${(t0(e)/e0).toFixed(1)}\xD7`}function na(e){return Number.isFinite(e)?e<-ji?-ji:e>ji?ji:e:0}function ra(e){return e===0?0:Math.round(Math.tan(na(e))*65536)|0}var $i=class{_sensitivity=Cr;_mouseMove=!0;_verticalLook=!1;_invertY=!1;turnAccum=0;forwardAccum=0;pitchAccum=0;get sensitivity(){return this._sensitivity}get factor(){return t0(this._sensitivity)}get mouseMove(){return this._mouseMove}get verticalLook(){return this._verticalLook}get invertY(){return this._invertY}get yAxisMode(){return this._verticalLook?"look":this._mouseMove?"move":"off"}setSensitivity(t){this._sensitivity=Zn(t)}setMouseMove(t){this._mouseMove=t,t&&(this._verticalLook=!1),this.forwardAccum=0,this.pitchAccum=0}setVerticalLook(t){this._verticalLook=t,t&&(this._mouseMove=!1),this.forwardAccum=0,this.pitchAccum=0}setInvertY(t){this._invertY=t}onMouseMove(t,n){if(Math.abs(t)>F1||Math.abs(n)>F1)return;let r=this.factor;if(this.turnAccum-=t*r,this._verticalLook){let a=this._invertY?1:-1;this.pitchAccum+=n*a*r*s8}else this._mouseMove&&(this.forwardAccum-=n*(r/i8))}clearAccumulators(){this.turnAccum=0,this.forwardAccum=0,this.pitchAccum=0}drainTic(t){let n=Math.round(this.turnAccum)||0,r=Math.max(-32768,Math.min(32767,n))||0;this.turnAccum=n===r?this.turnAccum-r:0;let a=0;if(this._mouseMove){let i=Math.round(this.forwardAccum)||0;a=Math.max(-t,Math.min(t,i))||0,this.forwardAccum=i===a?this.forwardAccum-a:0}else this.forwardAccum=0;let o=this._verticalLook?this.pitchAccum:0;return this.pitchAccum=0,{angleTurn:r,forwardMove:a,pitchDelta:o}}};var Qi="webgpu-doom:options:v1",r0="webgpu-doom:controls:v1",a0="webgpu-doom:render-pack:v1",Ji="webgpu-doom:filter-config:v1",es="webgpu-doom:water-pbr:v1",o0="webgpu-doom:automap:v1",c8=Object.freeze({options:Qi,controls:r0,renderPack:a0,filters:Ji,waterPbr:es,automap:o0}),F9=Object.freeze(Object.values(c8));function u8(e){if(!e||typeof e!="object"&&typeof e!="function")return!1;let t=e;return typeof t.getItem=="function"&&typeof t.setItem=="function"&&typeof t.removeItem=="function"}function Pt(){try{let e=globalThis;if(typeof e.document>"u")return null;let t=e.localStorage;return u8(t)?t:null}catch{return null}}function Io(e,t=Pt()){if(!t)return null;try{let n=t.getItem(e);return typeof n=="string"?n:null}catch{return null}}function Do(e,t=Pt()){let n=Io(e,t);if(n===null)return null;try{return JSON.parse(n)}catch{return null}}function cr(e,t,n=Pt()){if(!n)return!1;try{return n.setItem(e,JSON.stringify(t)),!0}catch{return!1}}var i0=e=>e&&typeof e=="object"&&!Array.isArray(e)?e:null,Nr=(e,t)=>typeof e=="boolean"?e:t,ts=Object.freeze({alwaysRun:!1,mouseSens:Cr,mouseMove:!0,verticalLook:!1,invertMouseY:!1,autoAim:!0,crosshair:!1});function G1(e){let t=ts,n=i0(e);if(!n)return{...t};let r=n.mouseSens,a=typeof r=="number"&&Number.isFinite(r)?Zn(r):t.mouseSens,o=Nr(n.verticalLook,t.verticalLook),i=o?!1:Nr(n.mouseMove,t.mouseMove);return{alwaysRun:Nr(n.alwaysRun,t.alwaysRun),mouseSens:a,mouseMove:i,verticalLook:o,invertMouseY:Nr(n.invertMouseY,t.invertMouseY),autoAim:Nr(n.autoAim,t.autoAim),crosshair:Nr(n.crosshair,t.crosshair)}}function B1(e){let t=ts;return e.alwaysRun===t.alwaysRun&&e.mouseSens===t.mouseSens&&e.mouseMove===t.mouseMove&&e.verticalLook===t.verticalLook&&e.invertMouseY===t.invertMouseY&&e.autoAim===t.autoAim&&e.crosshair===t.crosshair}function H1(e=Pt()){return G1(Do(r0,e))}function W1(e,t=Pt()){return cr(r0,{v:1,...G1(e)},t)}var s0=/^[a-z0-9][a-z0-9_-]*$/;function Z1(e){let t=i0(e),n=t?t.id:e;if(typeof n!="string")return null;let r=n.trim();return r.length>0&&r.length<=64&&s0.test(r)?r:null}function V1(e=Pt()){return Z1(Do(a0,e))}function ns(e,t=Pt()){let n=Z1(e);return n===null?!1:cr(a0,{v:1,id:n},t)}var f8=Object.freeze({followMode:!0,grid:!1});function z1(e){let t=f8,n=i0(e);return n?{followMode:Nr(n.followMode,t.followMode),grid:Nr(n.grid,t.grid)}:{...t}}function K1(e=Pt()){return z1(Do(o0,e))}function Y1(e,t=Pt()){return cr(o0,{v:1,...z1(e)},t)}var Vn=Object.freeze({sfxVol:8,musVol:8,screenSize:7,messagesOn:!0,detail:0,gamma:0}),Oo=(e,t,n,r)=>{if(typeof e!="number"||!Number.isFinite(e))return r;let a=Math.round(e);return a<t?t:a>n?n:a};function rs(e){if(!e||typeof e!="object")return{...Vn};let t=e;return{sfxVol:Oo(t.sfxVol,0,15,Vn.sfxVol),musVol:Oo(t.musVol,0,15,Vn.musVol),screenSize:Oo(t.screenSize,0,8,Vn.screenSize),messagesOn:typeof t.messagesOn=="boolean"?t.messagesOn:Vn.messagesOn,detail:Oo(t.detail,0,1,Vn.detail),gamma:Oo(t.gamma,0,4,Vn.gamma)}}function j1(){return Pt()}function q1(e=j1()){let t=Do(Qi,e);return t===null?{...Vn}:rs(t)}function X1(e,t=j1()){cr(Qi,rs(e),t)}var We="none",un="custom",kr=4294967295,$1=1,Q1=[{id:"world",label:"World Surfaces"},{id:"entities",label:"Entities"},{id:"overlay",label:"Overlay"}],Wt=[{id:"walls",index:0,bit:1,label:"Walls",group:"world"},{id:"floors",index:1,bit:2,label:"Floors & Ceilings",group:"world"},{id:"liquids",index:2,bit:4,label:"Liquids / Water",group:"world"},{id:"sky",index:3,bit:8,label:"Sky",group:"world"},{id:"monsters",index:4,bit:16,label:"Monsters",group:"entities"},{id:"items",index:5,bit:32,label:"Items & Pickups",group:"entities"},{id:"props",index:6,bit:64,label:"Props & Effects",group:"entities"},{id:"weapons",index:7,bit:128,label:"Weapons",group:"overlay"},{id:"hud",index:8,bit:256,label:"HUD",group:"overlay"}],d8=(1<<Wt.length)-1,m8=384,p8=new Map(Wt.map(e=>[e.id,e]));function J1(e){return p8.has(e)}function aa(){return{screen:We,objects:{walls:We,floors:We,liquids:We,sky:We,monsters:We,items:We,props:We,weapons:We,hud:We}}}function Fo(e){return{screen:e.screen,objects:{...e.objects}}}function Uo(e){return e.name!==We&&e.scope==="screen"}function ef(e){return e.name!==We&&e.scope!=="screen"}function tf(e){return e.filter(t=>!t.hidden&&(t.name===We||Uo(t)))}function nf(e){return e.filter(t=>!t.hidden&&(t.name===We||ef(t)))}function oa(e){let t=new Map;for(let n of e)t.set(n.name,n);return t}function l0(e,t){if(e===We)return!0;let n=t.get(e);return!!n&&Uo(n)}function as(e,t){if(e===We)return!0;let n=t.get(e);return!!n&&ef(n)}function c0(e,t){let n=aa();if(!e||typeof e!="object")return n;let r=oa(t);typeof e.screen=="string"&&l0(e.screen,r)&&(n.screen=e.screen);let a=e.objects;if(a&&typeof a=="object")for(let o of Wt){if(!Object.prototype.hasOwnProperty.call(a,o.id))continue;let i=a[o.id];typeof i=="string"&&as(i,r)&&(n.objects[o.id]=i)}return n}function rf(e,t,n){let r=Fo(e),a=oa(n);return l0(t,a)&&(r.screen=t),r}function af(e,t,n,r){let a=Fo(e),o=oa(r);return J1(t)&&as(n,o)&&(a.objects[t]=n),a}function u0(e,t,n){let r=Fo(e),a=oa(n);if(!as(t,a))return r;let o=a.get(t),i=t===We?!0:o?.defaultOnOverlay!==!1;for(let s of Wt)r.objects[s.id]=!i&&s.group==="overlay"?We:t;return r}function f0(e,t){let n=aa(),a=oa(t).get(e);return!a||a.name===We?n:Uo(a)?{...n,screen:a.name}:u0(n,a.name,t)}function d0(e,t){let n=e.objects[Wt[0].id];if(Wt.every(o=>e.objects[o.id]===n))return n;let r=oa(t),a=e.objects.walls;if(a!==We){let o=r.get(a);if(o&&o.defaultOnOverlay===!1&&Wt.every(s=>s.group==="overlay"?e.objects[s.id]===We:e.objects[s.id]===a))return a}return un}function m0(e){let t=0;for(let n of Wt)e.objects[n.id]!==We&&t++;return t}function h8(e){return m0(e)+(e.screen!==We?1:0)}function of(e){return h8(e)>0}function Wa(e,t){if(t&&t!==We&&(e.screen===t||Wt.some(n=>e.objects[n.id]===t)))return t;for(let n of Wt)if(e.objects[n.id]!==We)return e.objects[n.id];return e.screen!==We?e.screen:We}function S8(e){let t=new URLSearchParams(e);return t.has("pp")||t.has("screen")||t.has("obj")}function g8(e,t){let n=new URLSearchParams(e),r=oa(t),a=aa(),o=n.get("pp");o&&r.has(o)&&(a=f0(o,t));let i=n.get("screen");i!==null&&l0(i,r)&&(a.screen=i);let s=n.get("obj");if(s)for(let l of s.split(",")){let c=l.indexOf(":");if(c<=0)continue;let u=l.slice(0,c).trim(),f=l.slice(c+1).trim();J1(u)&&as(f,r)&&(a.objects[u]=f)}return a}function sf(e,t,n){e.delete("pp"),e.delete("screen"),e.delete("obj");let r=d0(t,n),a=t.screen!==We;if(!a&&r===We)return e;if(a&&r===We)return e.set("pp",t.screen),e;if(!a&&r!==un)return e.set("pp",r),e;a&&e.set("screen",t.screen);let o=[];for(let i of Wt){let s=t.objects[i.id];s!==We&&o.push(`${i.id}:${s}`)}return o.length&&e.set("obj",o.join(",")),e}function b8(e,t){if(!e||typeof e!="string")return null;try{let n=JSON.parse(e);return!n||typeof n!="object"||Array.isArray(n)?null:c0(n,t)}catch{return null}}function x8(e,t=Pt()){return b8(Io(Ji,t),e)}function lf(e,t=Pt()){return cr(Ji,{v:1,screen:e.screen,objects:e.objects},t)}function cf(e,t,n=Pt()){return S8(e)?g8(e,t):x8(t,n)??aa()}function os(e,t=null){if(t?.kind==="all")return[{effect:un,source:"scene",target:"output",loadOp:"clear",categoryMask:kr,flags:0}];let n=new Map,r=0;for(let c of Wt){let u=e.objects[c.id];t?.kind==="surface"&&u===t.replaceEffect&&(u=un),u===We?r|=c.bit:n.set(u,(n.get(u)??0)|c.bit)}let a=t?.kind==="screen"?un:e.screen,o=a!==We,i=[...n.entries()];if(i.length===0)return[{effect:o?a:We,source:"scene",target:"output",loadOp:"clear",categoryMask:kr,flags:0}];let s=o?"scratch":"output",l=[];if(i.length===1&&i[0][1]===d8){let[c]=i[0];l.push({effect:c,source:"scene",target:s,loadOp:"clear",categoryMask:kr,flags:$1})}else{let c=!1;r!==0&&(l.push({effect:We,source:"scene",target:s,loadOp:"clear",categoryMask:kr,flags:0}),c=!0);for(let[u,f]of i){let h=(f&m8)!==0?$1:0;l.push({effect:u,source:"scene",target:s,loadOp:c?"load":"clear",categoryMask:f,flags:h}),c=!0}}return o&&l.push({effect:a,source:"scratch",target:"output",loadOp:"clear",categoryMask:kr,flags:0}),l}var h0=!1,p0="waterPbr",Za="__water_pbr__";function v8(e){if(typeof e!="string")return null;let t=e.trim().toLowerCase();return t==="1"||t==="true"||t==="on"?!0:t==="0"||t==="false"||t==="off"?!1:null}function _8(e){let t=new URLSearchParams(e);return v8(t.get(p0))}function uf(e,t){return t?e.set(p0,"1"):e.delete(p0),e}function y8(e){if(!e||typeof e!="string")return null;try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return null;let n=t.enabled;return typeof n=="boolean"?n:null}catch{return null}}function S0(e=Pt()){return y8(Io(es,e))}function is(e,t=Pt()){return cr(es,{v:1,enabled:!!e},t)}function g0(e,t){let n=_8(e);return n!==null?n:t}function ff(e,t=Pt()){return g0(e,S0(t))??h0}function df(e,t,n){return t?!0:e&&!t?!1:n}function b0(e,t,n){let r=n?1:0;if(!n||t?.kind==="all"||e.objects.liquids!==We)return os(e,t).map(i=>({...i,waterPbrUniform:r}));if(Object.values(e.objects).every(i=>i===We)){let i=os(e,t);return i.length===1&&i[0].effect===We?[{effect:Za,source:"scene",target:"output",loadOp:"clear",categoryMask:kr,flags:0,waterPbrUniform:1}]:[{effect:Za,source:"scene",target:"scratch",loadOp:"clear",categoryMask:kr,flags:0,waterPbrUniform:1},{...i[0],source:"scratch",target:"output",waterPbrUniform:1}]}let o={...e,objects:{...e.objects,liquids:Za}};return os(o,t).map(i=>({...i,waterPbrUniform:1}))}var x0=`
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
`,v0=`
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
`,mf={name:Za,wgsl:`${x0}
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
}`,glsl:`${v0}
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
}`};function pf(){return["BRDR_TL","BRDR_T","BRDR_TR","BRDR_L","BRDR_R","BRDR_BL","BRDR_B","BRDR_BR"]}function hf(){return["FLOOR7_2","GRNROCK"]}function Sf(e){let n=Math.max(0,Math.min(8,Math.round(e)))+3;if(n>=11)return{screenblocks:11,x:0,y:0,w:320,h:200,bordered:!1,statusBar:!1};if(n===10)return{screenblocks:10,x:0,y:0,w:320,h:168,bordered:!1,statusBar:!0};let r=n*32,a=Math.floor(n*168/10)&-8,o=320-r>>1,i=168-a>>1;return{screenblocks:n,x:o,y:i,w:r,h:a,bordered:!0,statusBar:!0}}function gf(e,t,n=!1){if(!e.bordered)return[];let r=[],a=n&&t.has("GRNROCK")?"GRNROCK":t.has("FLOOR7_2")?"FLOOR7_2":"GRNROCK";if(t.has(a))for(let o=0;o<168;o+=64)for(let i=0;i<320;i+=64)r.push({name:a,x:i,y:o});for(let o=0;o<e.w;o+=8)r.push({name:"BRDR_T",x:e.x+o,y:e.y-8}),r.push({name:"BRDR_B",x:e.x+o,y:e.y+e.h});for(let o=0;o<e.h;o+=8)r.push({name:"BRDR_L",x:e.x-8,y:e.y+o}),r.push({name:"BRDR_R",x:e.x+e.w,y:e.y+o});return r.push({name:"BRDR_TL",x:e.x-8,y:e.y-8}),r.push({name:"BRDR_TR",x:e.x+e.w,y:e.y-8}),r.push({name:"BRDR_BL",x:e.x-8,y:e.y+e.h}),r.push({name:"BRDR_BR",x:e.x+e.w,y:e.y+e.h}),r}function bf(e,t=!0,n=!1){let r=n?7:6;switch((e%r+r)%r){case 0:return{kind:"page",name:"TITLEPIC",tics:170};case 1:return{kind:"demo",num:1};case 2:return{kind:"page",name:"CREDIT",tics:200};case 3:return{kind:"demo",num:2};case 4:return{kind:"page",name:t?"HELP2":"CREDIT",tics:200};case 5:return{kind:"demo",num:3};default:return{kind:"demo",num:4}}}var P8=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","OSLeft","OSRight","CapsLock","NumLock","ScrollLock","ContextMenu"]);function ss(e){return P8.has(e)}function xf(e){if(e.code==="F12"||e.metaKey)return!0;let t=e.key??"";return!!(e.ctrlKey&&t.length===1||e.altKey&&(e.code==="Tab"||e.code==="F4"||e.code==="ArrowLeft"||e.code==="ArrowRight"))}var vf=["#000000","#0000aa","#00aa00","#00aaaa","#aa0000","#aa00aa","#aa5500","#aaaaaa","#555555","#5555ff","#55ff55","#55ffff","#ff5555","#ff55ff","#ffff55","#ffffff"],A8=" \u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0 ";function w8(e){let t=[];for(let n=0;n<25;n++){let r=[];for(let a=0;a<80;a++){let o=(n*80+a)*2,i=o<e.length?e[o]:32,s=o+1<e.length?e[o+1]:7;r.push({ch:A8[i]??" ",fg:vf[s&15],bg:vf[s>>4&7],blink:(s&128)!==0})}t.push(r)}return t}function _f(e,t){document.getElementById("endoom-overlay")?.remove();let r=document.createElement("div");r.id="endoom-overlay",r.style.cssText="position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;cursor:pointer;user-select:none;";let a=document.createElement("pre");a.style.cssText='margin:0;padding:8px 10px;background:#000;font:bold min(1.5vw,16px)/1.0 "Courier New",Courier,monospace;letter-spacing:0;border:1px solid #333;box-shadow:0 0 24px rgba(0,0,0,0.9);';let o=w8(e);for(let u=0;u<o.length;u++){let f=document.createElement("div"),h=o[u],m=0;for(;m<h.length;){let{fg:b,bg:x}=h[m],S=h[m].ch,d=m+1;for(;d<h.length&&h[d].fg===b&&h[d].bg===x;)S+=h[d].ch,d++;let g=document.createElement("span");g.style.color=b,g.style.backgroundColor=x,g.textContent=S,f.appendChild(g),m=d}a.appendChild(f)}let i=document.createElement("div");i.style.cssText="margin-top:14px;color:#aaa;font:13px/1.4 monospace;letter-spacing:0.04em;",i.textContent="Press any key or click to return to DOOM",r.appendChild(a),r.appendChild(i),document.body.appendChild(r);let s=!1,l=()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove(),t())},c=u=>{u.code==="F12"||u.metaKey||u.ctrlKey&&u.key.length===1||u.code==="ShiftLeft"||u.code==="ShiftRight"||u.code==="ControlLeft"||u.code==="ControlRight"||u.code==="AltLeft"||u.code==="AltRight"||u.code==="MetaLeft"||u.code==="MetaRight"||(u.preventDefault(),u.stopImmediatePropagation(),l())};return r.addEventListener("mousedown",u=>{u.preventDefault(),u.stopPropagation(),l()}),addEventListener("keydown",c,!0),()=>{s||(s=!0,removeEventListener("keydown",c,!0),r.remove())}}function yf(e){if(e.length<16||e[0]!==77||e[1]!==85||e[2]!==83)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint16(4,!0),r=t.getUint16(6,!0),a=t.getUint16(12,!0),o=[];for(let i=0;i<a;i++)o.push(t.getUint16(16+i*2,!0));return{score:e.subarray(r,r+n),instruments:o}}var za=65536,ls=200,Va=1200,_0=96/128,y0=15/127,T8=8,Pf=.45,Af=.8,M8=new Set(["sfx_itemup","sfx_tink"]),E8={sfx_telept:32,sfx_pldeth:32,sfx_pdiehi:32,sfx_brsdth:32,sfx_cybdth:32,sfx_spidth:32,sfx_bspdth:32,sfx_vildth:32,sfx_kntdth:32,sfx_pedth:32,sfx_skedth:32,sfx_flame:32,sfx_flamst:32,sfx_barexp:60,sfx_tink:60,sfx_getpow:60,sfx_radio:60,sfx_pistol:64,sfx_shotgn:64,sfx_sgcock:64,sfx_dshtgn:64,sfx_dbopn:64,sfx_dbload:64,sfx_dbcls:64,sfx_chgun:64,sfx_plasma:64,sfx_bfg:64,sfx_rlaunc:64,sfx_punch:64,sfx_sawup:64,sfx_sawful:64,sfx_sawhit:64,sfx_rxplod:70,sfx_firsht:70,sfx_firxpl:70,sfx_sklatk:70,sfx_sgtatk:70,sfx_skepch:70,sfx_vilatk:70,sfx_claw:70,sfx_skeswg:70,sfx_hoof:70,sfx_metal:70,sfx_manatk:70,sfx_mandth:70,sfx_skeact:70,sfx_skesit:70,sfx_skeatk:70,sfx_sssit:70,sfx_ssdth:70,sfx_keenpn:70,sfx_keendt:70,sfx_bospit:70,sfx_boscub:70,sfx_bossit:70,sfx_bospn:70,sfx_bosdth:70,sfx_podth1:70,sfx_podth2:70,sfx_podth3:70,sfx_bgdth1:70,sfx_bgdth2:70,sfx_sgtdth:70,sfx_cacdth:70,sfx_skldth:70,sfx_swtchn:78,sfx_swtchx:78,sfx_slop:78,sfx_itemup:78,sfx_wpnup:78,sfx_noway:78,sfx_brssit:90,sfx_spisit:90,sfx_bspsit:90,sfx_kntsit:90,sfx_vilsit:90,sfx_mansit:90,sfx_pesit:90,sfx_cybsit:92,sfx_plpain:96,sfx_dmpain:96,sfx_popain:96,sfx_vipain:96,sfx_mnpain:96,sfx_pepain:96,sfx_oof:96,sfx_posit1:98,sfx_posit2:98,sfx_posit3:98,sfx_bgsit1:98,sfx_bgsit2:98,sfx_sgtsit:98,sfx_cacsit:98,sfx_pstart:100,sfx_pstop:100,sfx_doropn:100,sfx_dorcls:100,sfx_bdopn:100,sfx_bdcls:100,sfx_itmbk:100,sfx_bspwlk:100,sfx_vilact:100,sfx_sawidl:118,sfx_stnmov:119,sfx_posact:120,sfx_bgact:120,sfx_dmact:120,sfx_bspact:120};function L8(e){return typeof e=="string"&&e.length>4&&e!=="sfx_None"&&e.startsWith("sfx_")}function C8(e){return e==="sfx_chgun"?"DSPISTOL":"DS"+e.slice(4).toUpperCase()}function N8(e){return E8[e]??64}function k8(e){return M8.has(e)}function R8(e){if(!e)return!1;let t=/^E\d+M(\d+)$/i.exec(e);if(t)return parseInt(t[1],10)===8;let n=/^MAP(\d+)$/i.exec(e);return n?parseInt(n[1],10)===8:!1}function Mf(e){return e("D_INTROA")?"D_INTROA":e("D_INTRO")?"D_INTRO":"D_DM2TTL"}function Ef(e){return e("MAP01")&&e("D_DM2INT")?"D_DM2INT":"D_INTER"}function Lf(e){return e("MAP01")&&e("D_READ_M")?"D_READ_M":"D_VICTOR"}var I8=["D_E3M4","D_E3M2","D_E3M3","D_E1M5","D_E2M7","D_E2M4","D_E2M6","D_E2M5","D_E1M9"];function A0(e,t){let n=e.toUpperCase(),r="D_"+n;if(!t||t(r))return r;let a=/^E4M([1-9])$/.exec(n);if(a){let o=I8[parseInt(a[1],10)-1];if(o&&t(o))return o}return r}function D8(e){if(e.byteLength<8)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(t.getUint16(0,!0)!==3)return null;let n=t.getUint16(2,!0),r=n>=3e3&&n<=192e3?n:11025,a=t.getUint32(4,!0),o=8,i=Math.min(8+a,e.byteLength);i-o>32&&(o+=16,i-=16);let s=i-o;if(s<=0)return null;let l=new Float32Array(s);for(let c=0;c<s;c++)l[c]=(e[o+c]-128)/128;return{sampleRate:r,samples:l}}function wf(e,t,n){if(!e||e.player)return{audible:!0,vol:1,pan:0};let r=e.x/za-t.x,a=e.y/za-t.y,o=Math.hypot(r,a),i;if(n)if(o<=ls)i=1;else if(o>=Va)i=y0;else{let c=(Va-o)/(Va-ls);i=y0+(1-y0)*c}else{if(o>Va)return{audible:!1,vol:0,pan:0};i=o<=ls?1:(Va-o)/(Va-ls)}if(r===0&&a===0)return{audible:!0,vol:i,pan:0};let s=Math.atan2(a,r)-t.angle/4294967296*Math.PI*2,l=Math.max(-_0,Math.min(_0,-Math.sin(s)*_0));return{audible:!0,vol:i,pan:l}}var P0=class{channels=[];seqCounter=0;lx=0;ly=0;lang=0;listenerObj=null;bossMap=!1;get activeCount(){return this.channels.length}getActiveChannels(){return this.channels}isBossMapActive(){return this.bossMap}setListener(t,n,r){this.listenerObj=null,this.lx=t/za,this.ly=n/za,this.lang=r}currentListener(){return this.listenerObj&&(this.lx=this.listenerObj.x/za,this.ly=this.listenerObj.y/za,this.lang=this.listenerObj.angle),{x:this.lx,y:this.ly,angle:this.lang}}start(t){this.stopAll(),this.bossMap=R8(t)}stopAll(){let t=this.channels;this.channels=[];for(let n of t)n.handle.stop()}stopSound(t){for(let n=this.channels.length-1;n>=0;n--)if(this.channels[n].origin===t){let[r]=this.channels.splice(n,1);r.handle.stop()}}effectivePriority(t,n){return N8(t)+Math.round((1-Math.max(0,Math.min(1,n)))*64)}startSound(t,n,r,a){if(!L8(n))return!1;let o=wf(t,this.currentListener(),this.bossMap);if(!o.audible||!r(n))return!1;if(k8(n)){for(let f=this.channels.length-1;f>=0;f--)if(this.channels[f].sfx===n){let[h]=this.channels.splice(f,1);h.handle.stop()}}t!==null&&this.stopSound(t);let i=this.effectivePriority(n,o.vol);if(this.channels.length>=T8){let f=-1;for(let m=0;m<this.channels.length;m++){let b=this.channels[m];(f<0||b.effPriority>this.channels[f].effPriority||b.effPriority===this.channels[f].effPriority&&b.seq<this.channels[f].seq)&&(f=m)}if(f<0||this.channels[f].effPriority<i)return!1;let[h]=this.channels.splice(f,1);h.handle.stop()}let s=++this.seqCounter,l=null,c=()=>{if(!l)return;let f=this.channels.indexOf(l);f>=0&&this.channels.splice(f,1)},u=a(n,o.vol,o.pan,c);return u?(l={origin:t,sfx:n,vol:o.vol,pan:o.pan,effPriority:i,seq:s,handle:u},this.channels.push(l),!0):!1}updateSounds(t){t&&(this.listenerObj=t);let n=this.currentListener();for(let r=this.channels.length-1;r>=0;r--){let a=this.channels[r];if(!a.origin||a.origin.player)continue;let o=wf(a.origin,n,this.bossMap);if(!o.audible){this.channels.splice(r,1),a.handle.stop();continue}a.vol=o.vol,a.pan=o.pan,a.effPriority=this.effectivePriority(a.sfx,o.vol),a.handle.setGain(o.vol),a.handle.setPan(o.pan)}}},Tf=e=>Math.max(0,Math.min(1,e));function Cf(e){let t=new AudioContext,n=t.createGain();n.gain.value=Pf,n.connect(t.destination);let r=new P0,a=new Map,o=null,i="",s=!0,l=!1,c=null;if(e.checkNumForName("GENMIDI")>=0){let y=c=t.createGain();y.gain.value=Af,y.connect(t.destination);let A=e.lump("GENMIDI").slice(),E=import.meta.url.replace(/[^/]*$/,"music-worklet.js");t.audioWorklet.addModule(E).then(()=>{let Z=new AudioWorkletNode(t,"music-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{genmidi:A}});Z.connect(y),o=Z.port,x()}).catch(Z=>console.error("music worklet failed to load",Z))}let u=!1,f=typeof document<"u"?document.hidden:!1,h="",m=!0,b=!1;function x(){if(!o||!u||!h||b||e.checkNumForName(h)<0)return;let y=yf(e.lump(h));if(!y)return;let A=y.score.slice();o.postMessage({type:"play",score:A.buffer,loop:m},[A.buffer]),l&&o.postMessage({type:"pause"}),i=h,s=m,b=!0}function S(y,A){y===i&&A===s&&A&&b||(h=y,m=A,b=!1,u&&x())}function d(){h="",i="",b=!1,o?.postMessage({type:"stop"})}function g(){l=!0,o?.postMessage({type:"pause"})}function v(){l=!1,o?.postMessage({type:"resume"}),u&&!f&&t.state==="suspended"&&t.resume().then(()=>{f||x()}).catch(()=>{})}function p(){u=!0,!f&&t.state==="suspended"&&t.resume().then(()=>{f||x()}).catch(()=>{}),x()}typeof document<"u"&&document.addEventListener("visibilitychange",()=>{f=document.hidden,f?t.state==="running"&&t.suspend().catch(()=>{}):u&&t.state==="suspended"&&t.resume().then(()=>{f||x()}).catch(()=>{})});function w(y){let A=a.get(y);if(A!==void 0)return A;let E=null,Z=C8(y);if(e.checkNumForName(Z)>=0){let j=D8(e.lump(Z));j&&(E=t.createBuffer(1,j.samples.length,j.sampleRate),E.getChannelData(0).set(j.samples))}return a.set(y,E),E}function C(y,A){!u||f||r.startSound(y,A,E=>w(E)!==null,(E,Z,j,ne)=>{let Se=w(E);if(!Se)return null;let O=t.createBufferSource();O.buffer=Se;let K=t.createGain();K.gain.value=Z;let z=t.createStereoPanner();z.pan.value=j,O.connect(K).connect(z).connect(n);let J=!1,ue=()=>{if(!J){J=!0;try{O.disconnect()}catch{}try{K.disconnect()}catch{}try{z.disconnect()}catch{}}};return O.onended=()=>{ue(),ne()},O.start(),{setGain(be){J||(K.gain.value=be)},setPan(be){J||(z.pan.value=be)},stop(){if(!J){O.onended=null;try{O.stop()}catch{}ue()}}}})}return y1({startSound:C,stopSound:y=>r.stopSound(y),updateSounds:y=>r.updateSounds(y),start:y=>r.start(y),pauseSound:g,resumeSound:v,changeMusic:S,stopMusic:d}),{setListener(y,A,E){r.setListener(y,A,E)},updateSounds(y){r.updateSounds(y)},stopAllSfx(){r.stopAll()},pause:g,resume:v,unlock:p,changeMusic:S,stopMusic:d,setSfxVolume(y){n.gain.value=Tf(y)*Pf},setMusicVolume(y){c&&(c.gain.value=Tf(y)*Af)},getActiveSfxCount(){return r.activeCount},getCurrentMusic(){return i||h}}}var ut=new Int32Array([25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3541,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5748,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22433,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30426,30471,30515,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36555,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40300,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47860,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50065,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53911,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54308,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64601,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65534,65534,65534,65533,65533,65532,65532,65531,65531,65530,65530,65529,65528,65527,65527,65526,65525,65524,65523,65522,65521,65520,65519,65518,65516,65515,65514,65513,65511,65510,65508,65507,65505,65504,65502,65501,65499,65497,65496,65494,65492,65490,65488,65486,65484,65482,65480,65478,65476,65474,65472,65470,65467,65465,65463,65460,65458,65455,65453,65450,65448,65445,65442,65440,65437,65434,65431,65429,65426,65423,65420,65417,65414,65411,65408,65404,65401,65398,65395,65391,65388,65385,65381,65378,65374,65371,65367,65363,65360,65356,65352,65349,65345,65341,65337,65333,65329,65325,65321,65317,65313,65309,65305,65300,65296,65292,65287,65283,65279,65274,65270,65265,65260,65256,65251,65246,65242,65237,65232,65227,65222,65217,65212,65207,65202,65197,65192,65187,65182,65177,65171,65166,65161,65155,65150,65144,65139,65133,65128,65122,65117,65111,65105,65099,65094,65088,65082,65076,65070,65064,65058,65052,65046,65040,65033,65027,65021,65015,65008,65002,64995,64989,64982,64976,64969,64963,64956,64949,64943,64936,64929,64922,64915,64908,64902,64895,64887,64880,64873,64866,64859,64852,64844,64837,64830,64822,64815,64808,64800,64793,64785,64777,64770,64762,64754,64747,64739,64731,64723,64715,64707,64699,64691,64683,64675,64667,64659,64651,64642,64634,64626,64617,64609,64600,64592,64584,64575,64566,64558,64549,64540,64532,64523,64514,64505,64496,64487,64478,64469,64460,64451,64442,64433,64424,64414,64405,64396,64387,64377,64368,64358,64349,64339,64330,64320,64310,64301,64291,64281,64271,64261,64252,64242,64232,64222,64212,64202,64192,64181,64171,64161,64151,64140,64130,64120,64109,64099,64088,64078,64067,64057,64046,64035,64025,64014,64003,63992,63981,63971,63960,63949,63938,63927,63915,63904,63893,63882,63871,63859,63848,63837,63825,63814,63803,63791,63779,63768,63756,63745,63733,63721,63709,63698,63686,63674,63662,63650,63638,63626,63614,63602,63590,63578,63565,63553,63541,63528,63516,63504,63491,63479,63466,63454,63441,63429,63416,63403,63390,63378,63365,63352,63339,63326,63313,63300,63287,63274,63261,63248,63235,63221,63208,63195,63182,63168,63155,63141,63128,63114,63101,63087,63074,63060,63046,63032,63019,63005,62991,62977,62963,62949,62935,62921,62907,62893,62879,62865,62850,62836,62822,62808,62793,62779,62764,62750,62735,62721,62706,62692,62677,62662,62648,62633,62618,62603,62588,62573,62558,62543,62528,62513,62498,62483,62468,62453,62437,62422,62407,62391,62376,62360,62345,62329,62314,62298,62283,62267,62251,62236,62220,62204,62188,62172,62156,62141,62125,62108,62092,62076,62060,62044,62028,62012,61995,61979,61963,61946,61930,61913,61897,61880,61864,61847,61831,61814,61797,61780,61764,61747,61730,61713,61696,61679,61662,61645,61628,61611,61594,61577,61559,61542,61525,61507,61490,61473,61455,61438,61420,61403,61385,61367,61350,61332,61314,61297,61279,61261,61243,61225,61207,61189,61171,61153,61135,61117,61099,61081,61062,61044,61026,61007,60989,60971,60952,60934,60915,60897,60878,60859,60841,60822,60803,60785,60766,60747,60728,60709,60690,60671,60652,60633,60614,60595,60576,60556,60537,60518,60499,60479,60460,60441,60421,60402,60382,60363,60343,60323,60304,60284,60264,60244,60225,60205,60185,60165,60145,60125,60105,60085,60065,60045,60025,60004,59984,59964,59944,59923,59903,59883,59862,59842,59821,59801,59780,59759,59739,59718,59697,59677,59656,59635,59614,59593,59572,59551,59530,59509,59488,59467,59446,59425,59404,59382,59361,59340,59318,59297,59276,59254,59233,59211,59190,59168,59146,59125,59103,59081,59059,59038,59016,58994,58972,58950,58928,58906,58884,58862,58840,58818,58795,58773,58751,58729,58706,58684,58662,58639,58617,58594,58572,58549,58527,58504,58481,58459,58436,58413,58390,58367,58345,58322,58299,58276,58253,58230,58207,58183,58160,58137,58114,58091,58067,58044,58021,57997,57974,57950,57927,57903,57880,57856,57833,57809,57785,57762,57738,57714,57690,57666,57642,57618,57594,57570,57546,57522,57498,57474,57450,57426,57402,57377,57353,57329,57304,57280,57255,57231,57206,57182,57157,57133,57108,57083,57059,57034,57009,56984,56959,56935,56910,56885,56860,56835,56810,56785,56760,56734,56709,56684,56659,56633,56608,56583,56557,56532,56507,56481,56456,56430,56404,56379,56353,56328,56302,56276,56250,56225,56199,56173,56147,56121,56095,56069,56043,56017,55991,55965,55938,55912,55886,55860,55833,55807,55781,55754,55728,55701,55675,55648,55622,55595,55569,55542,55515,55489,55462,55435,55408,55381,55354,55327,55300,55274,55246,55219,55192,55165,55138,55111,55084,55056,55029,55002,54974,54947,54920,54892,54865,54837,54810,54782,54755,54727,54699,54672,54644,54616,54588,54560,54533,54505,54477,54449,54421,54393,54365,54337,54308,54280,54252,54224,54196,54167,54139,54111,54082,54054,54026,53997,53969,53940,53911,53883,53854,53826,53797,53768,53739,53711,53682,53653,53624,53595,53566,53537,53508,53479,53450,53421,53392,53363,53334,53304,53275,53246,53216,53187,53158,53128,53099,53069,53040,53010,52981,52951,52922,52892,52862,52832,52803,52773,52743,52713,52683,52653,52624,52594,52564,52534,52503,52473,52443,52413,52383,52353,52322,52292,52262,52231,52201,52171,52140,52110,52079,52049,52018,51988,51957,51926,51896,51865,51834,51803,51773,51742,51711,51680,51649,51618,51587,51556,51525,51494,51463,51432,51401,51369,51338,51307,51276,51244,51213,51182,51150,51119,51087,51056,51024,50993,50961,50929,50898,50866,50834,50803,50771,50739,50707,50675,50644,50612,50580,50548,50516,50484,50452,50420,50387,50355,50323,50291,50259,50226,50194,50162,50129,50097,50065,50032,5e4,49967,49935,49902,49869,49837,49804,49771,49739,49706,49673,49640,49608,49575,49542,49509,49476,49443,49410,49377,49344,49311,49278,49244,49211,49178,49145,49112,49078,49045,49012,48978,48945,48911,48878,48844,48811,48777,48744,48710,48676,48643,48609,48575,48542,48508,48474,48440,48406,48372,48338,48304,48271,48237,48202,48168,48134,48100,48066,48032,47998,47963,47929,47895,47860,47826,47792,47757,47723,47688,47654,47619,47585,47550,47516,47481,47446,47412,47377,47342,47308,47273,47238,47203,47168,47133,47098,47063,47028,46993,46958,46923,46888,46853,46818,46783,46747,46712,46677,46642,46606,46571,46536,46500,46465,46429,46394,46358,46323,46287,46252,46216,46180,46145,46109,46073,46037,46002,45966,45930,45894,45858,45822,45786,45750,45714,45678,45642,45606,45570,45534,45498,45462,45425,45389,45353,45316,45280,45244,45207,45171,45135,45098,45062,45025,44989,44952,44915,44879,44842,44806,44769,44732,44695,44659,44622,44585,44548,44511,44474,44437,44400,44363,44326,44289,44252,44215,44178,44141,44104,44067,44029,43992,43955,43918,43880,43843,43806,43768,43731,43693,43656,43618,43581,43543,43506,43468,43430,43393,43355,43317,43280,43242,43204,43166,43128,43091,43053,43015,42977,42939,42901,42863,42825,42787,42749,42711,42672,42634,42596,42558,42520,42481,42443,42405,42366,42328,42290,42251,42213,42174,42136,42097,42059,42020,41982,41943,41904,41866,41827,41788,41750,41711,41672,41633,41595,41556,41517,41478,41439,41400,41361,41322,41283,41244,41205,41166,41127,41088,41048,41009,40970,40931,40891,40852,40813,40773,40734,40695,40655,40616,40576,40537,40497,40458,40418,40379,40339,40300,40260,40220,40180,40141,40101,40061,40021,39982,39942,39902,39862,39822,39782,39742,39702,39662,39622,39582,39542,39502,39462,39422,39382,39341,39301,39261,39221,39180,39140,39100,39059,39019,38979,38938,38898,38857,38817,38776,38736,38695,38655,38614,38573,38533,38492,38451,38411,38370,38329,38288,38248,38207,38166,38125,38084,38043,38002,37961,37920,37879,37838,37797,37756,37715,37674,37633,37592,37551,37509,37468,37427,37386,37344,37303,37262,37220,37179,37137,37096,37055,37013,36972,36930,36889,36847,36805,36764,36722,36681,36639,36597,36556,36514,36472,36430,36388,36347,36305,36263,36221,36179,36137,36095,36053,36011,35969,35927,35885,35843,35801,35759,35717,35675,35633,35590,35548,35506,35464,35421,35379,35337,35294,35252,35210,35167,35125,35082,35040,34997,34955,34912,34870,34827,34785,34742,34699,34657,34614,34571,34529,34486,34443,34400,34358,34315,34272,34229,34186,34143,34100,34057,34015,33972,33929,33886,33843,33799,33756,33713,33670,33627,33584,33541,33498,33454,33411,33368,33325,33281,33238,33195,33151,33108,33065,33021,32978,32934,32891,32847,32804,32760,32717,32673,32630,32586,32542,32499,32455,32411,32368,32324,32280,32236,32193,32149,32105,32061,32017,31974,31930,31886,31842,31798,31754,31710,31666,31622,31578,31534,31490,31446,31402,31357,31313,31269,31225,31181,31136,31092,31048,31004,30959,30915,30871,30826,30782,30738,30693,30649,30604,30560,30515,30471,30426,30382,30337,30293,30248,30204,30159,30114,30070,30025,29980,29936,29891,29846,29801,29757,29712,29667,29622,29577,29533,29488,29443,29398,29353,29308,29263,29218,29173,29128,29083,29038,28993,28948,28903,28858,28812,28767,28722,28677,28632,28586,28541,28496,28451,28405,28360,28315,28269,28224,28179,28133,28088,28042,27997,27952,27906,27861,27815,27770,27724,27678,27633,27587,27542,27496,27450,27405,27359,27313,27268,27222,27176,27131,27085,27039,26993,26947,26902,26856,26810,26764,26718,26672,26626,26580,26534,26488,26442,26396,26350,26304,26258,26212,26166,26120,26074,26028,25982,25936,25889,25843,25797,25751,25705,25658,25612,25566,25520,25473,25427,25381,25334,25288,25241,25195,25149,25102,25056,25009,24963,24916,24870,24823,24777,24730,24684,24637,24591,24544,24497,24451,24404,24357,24311,24264,24217,24171,24124,24077,24030,23984,23937,23890,23843,23796,23750,23703,23656,23609,23562,23515,23468,23421,23374,23327,23280,23233,23186,23139,23092,23045,22998,22951,22904,22857,22810,22763,22716,22668,22621,22574,22527,22480,22433,22385,22338,22291,22243,22196,22149,22102,22054,22007,21960,21912,21865,21817,21770,21723,21675,21628,21580,21533,21485,21438,21390,21343,21295,21248,21200,21153,21105,21057,21010,20962,20915,20867,20819,20772,20724,20676,20629,20581,20533,20485,20438,20390,20342,20294,20246,20199,20151,20103,20055,20007,19959,19912,19864,19816,19768,19720,19672,19624,19576,19528,19480,19432,19384,19336,19288,19240,19192,19144,19096,19048,19e3,18951,18903,18855,18807,18759,18711,18663,18614,18566,18518,18470,18421,18373,18325,18277,18228,18180,18132,18084,18035,17987,17939,17890,17842,17793,17745,17697,17648,17600,17551,17503,17455,17406,17358,17309,17261,17212,17164,17115,17067,17018,16970,16921,16872,16824,16775,16727,16678,16629,16581,16532,16484,16435,16386,16338,16289,16240,16191,16143,16094,16045,15997,15948,15899,15850,15802,15753,15704,15655,15606,15557,15509,15460,15411,15362,15313,15264,15215,15167,15118,15069,15020,14971,14922,14873,14824,14775,14726,14677,14628,14579,14530,14481,14432,14383,14334,14285,14236,14187,14138,14089,14040,13990,13941,13892,13843,13794,13745,13696,13646,13597,13548,13499,13450,13401,13351,13302,13253,13204,13154,13105,13056,13007,12957,12908,12859,12810,12760,12711,12662,12612,12563,12514,12464,12415,12366,12316,12267,12218,12168,12119,12069,12020,11970,11921,11872,11822,11773,11723,11674,11624,11575,11525,11476,11426,11377,11327,11278,11228,11179,11129,11080,11030,10981,10931,10882,10832,10782,10733,10683,10634,10584,10534,10485,10435,10386,10336,10286,10237,10187,10137,10088,10038,9988,9939,9889,9839,9790,9740,9690,9640,9591,9541,9491,9442,9392,9342,9292,9243,9193,9143,9093,9043,8994,8944,8894,8844,8794,8745,8695,8645,8595,8545,8496,8446,8396,8346,8296,8246,8196,8147,8097,8047,7997,7947,7897,7847,7797,7747,7697,7648,7598,7548,7498,7448,7398,7348,7298,7248,7198,7148,7098,7048,6998,6948,6898,6848,6798,6748,6698,6648,6598,6548,6498,6448,6398,6348,6298,6248,6198,6148,6098,6048,5998,5948,5898,5848,5798,5748,5697,5647,5597,5547,5497,5447,5397,5347,5297,5247,5197,5146,5096,5046,4996,4946,4896,4846,4796,4745,4695,4645,4595,4545,4495,4445,4394,4344,4294,4244,4194,4144,4093,4043,3993,3943,3893,3843,3792,3742,3692,3642,3592,3541,3491,3441,3391,3341,3291,3240,3190,3140,3090,3039,2989,2939,2889,2839,2788,2738,2688,2638,2587,2537,2487,2437,2387,2336,2286,2236,2186,2135,2085,2035,1985,1934,1884,1834,1784,1733,1683,1633,1583,1532,1482,1432,1382,1331,1281,1231,1181,1130,1080,1030,980,929,879,829,779,728,678,628,578,527,477,427,376,326,276,226,175,125,75,25,-25,-75,-125,-175,-226,-276,-326,-376,-427,-477,-527,-578,-628,-678,-728,-779,-829,-879,-929,-980,-1030,-1080,-1130,-1181,-1231,-1281,-1331,-1382,-1432,-1482,-1532,-1583,-1633,-1683,-1733,-1784,-1834,-1884,-1934,-1985,-2035,-2085,-2135,-2186,-2236,-2286,-2336,-2387,-2437,-2487,-2537,-2588,-2638,-2688,-2738,-2788,-2839,-2889,-2939,-2989,-3039,-3090,-3140,-3190,-3240,-3291,-3341,-3391,-3441,-3491,-3541,-3592,-3642,-3692,-3742,-3792,-3843,-3893,-3943,-3993,-4043,-4093,-4144,-4194,-4244,-4294,-4344,-4394,-4445,-4495,-4545,-4595,-4645,-4695,-4745,-4796,-4846,-4896,-4946,-4996,-5046,-5096,-5146,-5197,-5247,-5297,-5347,-5397,-5447,-5497,-5547,-5597,-5647,-5697,-5748,-5798,-5848,-5898,-5948,-5998,-6048,-6098,-6148,-6198,-6248,-6298,-6348,-6398,-6448,-6498,-6548,-6598,-6648,-6698,-6748,-6798,-6848,-6898,-6948,-6998,-7048,-7098,-7148,-7198,-7248,-7298,-7348,-7398,-7448,-7498,-7548,-7598,-7648,-7697,-7747,-7797,-7847,-7897,-7947,-7997,-8047,-8097,-8147,-8196,-8246,-8296,-8346,-8396,-8446,-8496,-8545,-8595,-8645,-8695,-8745,-8794,-8844,-8894,-8944,-8994,-9043,-9093,-9143,-9193,-9243,-9292,-9342,-9392,-9442,-9491,-9541,-9591,-9640,-9690,-9740,-9790,-9839,-9889,-9939,-9988,-10038,-10088,-10137,-10187,-10237,-10286,-10336,-10386,-10435,-10485,-10534,-10584,-10634,-10683,-10733,-10782,-10832,-10882,-10931,-10981,-11030,-11080,-11129,-11179,-11228,-11278,-11327,-11377,-11426,-11476,-11525,-11575,-11624,-11674,-11723,-11773,-11822,-11872,-11921,-11970,-12020,-12069,-12119,-12168,-12218,-12267,-12316,-12366,-12415,-12464,-12514,-12563,-12612,-12662,-12711,-12760,-12810,-12859,-12908,-12957,-13007,-13056,-13105,-13154,-13204,-13253,-13302,-13351,-13401,-13450,-13499,-13548,-13597,-13647,-13696,-13745,-13794,-13843,-13892,-13941,-13990,-14040,-14089,-14138,-14187,-14236,-14285,-14334,-14383,-14432,-14481,-14530,-14579,-14628,-14677,-14726,-14775,-14824,-14873,-14922,-14971,-15020,-15069,-15118,-15167,-15215,-15264,-15313,-15362,-15411,-15460,-15509,-15557,-15606,-15655,-15704,-15753,-15802,-15850,-15899,-15948,-15997,-16045,-16094,-16143,-16191,-16240,-16289,-16338,-16386,-16435,-16484,-16532,-16581,-16629,-16678,-16727,-16775,-16824,-16872,-16921,-16970,-17018,-17067,-17115,-17164,-17212,-17261,-17309,-17358,-17406,-17455,-17503,-17551,-17600,-17648,-17697,-17745,-17793,-17842,-17890,-17939,-17987,-18035,-18084,-18132,-18180,-18228,-18277,-18325,-18373,-18421,-18470,-18518,-18566,-18614,-18663,-18711,-18759,-18807,-18855,-18903,-18951,-19e3,-19048,-19096,-19144,-19192,-19240,-19288,-19336,-19384,-19432,-19480,-19528,-19576,-19624,-19672,-19720,-19768,-19816,-19864,-19912,-19959,-20007,-20055,-20103,-20151,-20199,-20246,-20294,-20342,-20390,-20438,-20485,-20533,-20581,-20629,-20676,-20724,-20772,-20819,-20867,-20915,-20962,-21010,-21057,-21105,-21153,-21200,-21248,-21295,-21343,-21390,-21438,-21485,-21533,-21580,-21628,-21675,-21723,-21770,-21817,-21865,-21912,-21960,-22007,-22054,-22102,-22149,-22196,-22243,-22291,-22338,-22385,-22433,-22480,-22527,-22574,-22621,-22668,-22716,-22763,-22810,-22857,-22904,-22951,-22998,-23045,-23092,-23139,-23186,-23233,-23280,-23327,-23374,-23421,-23468,-23515,-23562,-23609,-23656,-23703,-23750,-23796,-23843,-23890,-23937,-23984,-24030,-24077,-24124,-24171,-24217,-24264,-24311,-24357,-24404,-24451,-24497,-24544,-24591,-24637,-24684,-24730,-24777,-24823,-24870,-24916,-24963,-25009,-25056,-25102,-25149,-25195,-25241,-25288,-25334,-25381,-25427,-25473,-25520,-25566,-25612,-25658,-25705,-25751,-25797,-25843,-25889,-25936,-25982,-26028,-26074,-26120,-26166,-26212,-26258,-26304,-26350,-26396,-26442,-26488,-26534,-26580,-26626,-26672,-26718,-26764,-26810,-26856,-26902,-26947,-26993,-27039,-27085,-27131,-27176,-27222,-27268,-27313,-27359,-27405,-27450,-27496,-27542,-27587,-27633,-27678,-27724,-27770,-27815,-27861,-27906,-27952,-27997,-28042,-28088,-28133,-28179,-28224,-28269,-28315,-28360,-28405,-28451,-28496,-28541,-28586,-28632,-28677,-28722,-28767,-28812,-28858,-28903,-28948,-28993,-29038,-29083,-29128,-29173,-29218,-29263,-29308,-29353,-29398,-29443,-29488,-29533,-29577,-29622,-29667,-29712,-29757,-29801,-29846,-29891,-29936,-29980,-30025,-30070,-30114,-30159,-30204,-30248,-30293,-30337,-30382,-30426,-30471,-30515,-30560,-30604,-30649,-30693,-30738,-30782,-30826,-30871,-30915,-30959,-31004,-31048,-31092,-31136,-31181,-31225,-31269,-31313,-31357,-31402,-31446,-31490,-31534,-31578,-31622,-31666,-31710,-31754,-31798,-31842,-31886,-31930,-31974,-32017,-32061,-32105,-32149,-32193,-32236,-32280,-32324,-32368,-32411,-32455,-32499,-32542,-32586,-32630,-32673,-32717,-32760,-32804,-32847,-32891,-32934,-32978,-33021,-33065,-33108,-33151,-33195,-33238,-33281,-33325,-33368,-33411,-33454,-33498,-33541,-33584,-33627,-33670,-33713,-33756,-33799,-33843,-33886,-33929,-33972,-34015,-34057,-34100,-34143,-34186,-34229,-34272,-34315,-34358,-34400,-34443,-34486,-34529,-34571,-34614,-34657,-34699,-34742,-34785,-34827,-34870,-34912,-34955,-34997,-35040,-35082,-35125,-35167,-35210,-35252,-35294,-35337,-35379,-35421,-35464,-35506,-35548,-35590,-35633,-35675,-35717,-35759,-35801,-35843,-35885,-35927,-35969,-36011,-36053,-36095,-36137,-36179,-36221,-36263,-36305,-36347,-36388,-36430,-36472,-36514,-36555,-36597,-36639,-36681,-36722,-36764,-36805,-36847,-36889,-36930,-36972,-37013,-37055,-37096,-37137,-37179,-37220,-37262,-37303,-37344,-37386,-37427,-37468,-37509,-37551,-37592,-37633,-37674,-37715,-37756,-37797,-37838,-37879,-37920,-37961,-38002,-38043,-38084,-38125,-38166,-38207,-38248,-38288,-38329,-38370,-38411,-38451,-38492,-38533,-38573,-38614,-38655,-38695,-38736,-38776,-38817,-38857,-38898,-38938,-38979,-39019,-39059,-39100,-39140,-39180,-39221,-39261,-39301,-39341,-39382,-39422,-39462,-39502,-39542,-39582,-39622,-39662,-39702,-39742,-39782,-39822,-39862,-39902,-39942,-39982,-40021,-40061,-40101,-40141,-40180,-40220,-40260,-40299,-40339,-40379,-40418,-40458,-40497,-40537,-40576,-40616,-40655,-40695,-40734,-40773,-40813,-40852,-40891,-40931,-40970,-41009,-41048,-41087,-41127,-41166,-41205,-41244,-41283,-41322,-41361,-41400,-41439,-41478,-41517,-41556,-41595,-41633,-41672,-41711,-41750,-41788,-41827,-41866,-41904,-41943,-41982,-42020,-42059,-42097,-42136,-42174,-42213,-42251,-42290,-42328,-42366,-42405,-42443,-42481,-42520,-42558,-42596,-42634,-42672,-42711,-42749,-42787,-42825,-42863,-42901,-42939,-42977,-43015,-43053,-43091,-43128,-43166,-43204,-43242,-43280,-43317,-43355,-43393,-43430,-43468,-43506,-43543,-43581,-43618,-43656,-43693,-43731,-43768,-43806,-43843,-43880,-43918,-43955,-43992,-44029,-44067,-44104,-44141,-44178,-44215,-44252,-44289,-44326,-44363,-44400,-44437,-44474,-44511,-44548,-44585,-44622,-44659,-44695,-44732,-44769,-44806,-44842,-44879,-44915,-44952,-44989,-45025,-45062,-45098,-45135,-45171,-45207,-45244,-45280,-45316,-45353,-45389,-45425,-45462,-45498,-45534,-45570,-45606,-45642,-45678,-45714,-45750,-45786,-45822,-45858,-45894,-45930,-45966,-46002,-46037,-46073,-46109,-46145,-46180,-46216,-46252,-46287,-46323,-46358,-46394,-46429,-46465,-46500,-46536,-46571,-46606,-46642,-46677,-46712,-46747,-46783,-46818,-46853,-46888,-46923,-46958,-46993,-47028,-47063,-47098,-47133,-47168,-47203,-47238,-47273,-47308,-47342,-47377,-47412,-47446,-47481,-47516,-47550,-47585,-47619,-47654,-47688,-47723,-47757,-47792,-47826,-47860,-47895,-47929,-47963,-47998,-48032,-48066,-48100,-48134,-48168,-48202,-48236,-48271,-48304,-48338,-48372,-48406,-48440,-48474,-48508,-48542,-48575,-48609,-48643,-48676,-48710,-48744,-48777,-48811,-48844,-48878,-48911,-48945,-48978,-49012,-49045,-49078,-49112,-49145,-49178,-49211,-49244,-49278,-49311,-49344,-49377,-49410,-49443,-49476,-49509,-49542,-49575,-49608,-49640,-49673,-49706,-49739,-49771,-49804,-49837,-49869,-49902,-49935,-49967,-5e4,-50032,-50065,-50097,-50129,-50162,-50194,-50226,-50259,-50291,-50323,-50355,-50387,-50420,-50452,-50484,-50516,-50548,-50580,-50612,-50644,-50675,-50707,-50739,-50771,-50803,-50834,-50866,-50898,-50929,-50961,-50993,-51024,-51056,-51087,-51119,-51150,-51182,-51213,-51244,-51276,-51307,-51338,-51369,-51401,-51432,-51463,-51494,-51525,-51556,-51587,-51618,-51649,-51680,-51711,-51742,-51773,-51803,-51834,-51865,-51896,-51926,-51957,-51988,-52018,-52049,-52079,-52110,-52140,-52171,-52201,-52231,-52262,-52292,-52322,-52353,-52383,-52413,-52443,-52473,-52503,-52534,-52564,-52594,-52624,-52653,-52683,-52713,-52743,-52773,-52803,-52832,-52862,-52892,-52922,-52951,-52981,-53010,-53040,-53069,-53099,-53128,-53158,-53187,-53216,-53246,-53275,-53304,-53334,-53363,-53392,-53421,-53450,-53479,-53508,-53537,-53566,-53595,-53624,-53653,-53682,-53711,-53739,-53768,-53797,-53826,-53854,-53883,-53911,-53940,-53969,-53997,-54026,-54054,-54082,-54111,-54139,-54167,-54196,-54224,-54252,-54280,-54308,-54337,-54365,-54393,-54421,-54449,-54477,-54505,-54533,-54560,-54588,-54616,-54644,-54672,-54699,-54727,-54755,-54782,-54810,-54837,-54865,-54892,-54920,-54947,-54974,-55002,-55029,-55056,-55084,-55111,-55138,-55165,-55192,-55219,-55246,-55274,-55300,-55327,-55354,-55381,-55408,-55435,-55462,-55489,-55515,-55542,-55569,-55595,-55622,-55648,-55675,-55701,-55728,-55754,-55781,-55807,-55833,-55860,-55886,-55912,-55938,-55965,-55991,-56017,-56043,-56069,-56095,-56121,-56147,-56173,-56199,-56225,-56250,-56276,-56302,-56328,-56353,-56379,-56404,-56430,-56456,-56481,-56507,-56532,-56557,-56583,-56608,-56633,-56659,-56684,-56709,-56734,-56760,-56785,-56810,-56835,-56860,-56885,-56910,-56935,-56959,-56984,-57009,-57034,-57059,-57083,-57108,-57133,-57157,-57182,-57206,-57231,-57255,-57280,-57304,-57329,-57353,-57377,-57402,-57426,-57450,-57474,-57498,-57522,-57546,-57570,-57594,-57618,-57642,-57666,-57690,-57714,-57738,-57762,-57785,-57809,-57833,-57856,-57880,-57903,-57927,-57950,-57974,-57997,-58021,-58044,-58067,-58091,-58114,-58137,-58160,-58183,-58207,-58230,-58253,-58276,-58299,-58322,-58345,-58367,-58390,-58413,-58436,-58459,-58481,-58504,-58527,-58549,-58572,-58594,-58617,-58639,-58662,-58684,-58706,-58729,-58751,-58773,-58795,-58818,-58840,-58862,-58884,-58906,-58928,-58950,-58972,-58994,-59016,-59038,-59059,-59081,-59103,-59125,-59146,-59168,-59190,-59211,-59233,-59254,-59276,-59297,-59318,-59340,-59361,-59382,-59404,-59425,-59446,-59467,-59488,-59509,-59530,-59551,-59572,-59593,-59614,-59635,-59656,-59677,-59697,-59718,-59739,-59759,-59780,-59801,-59821,-59842,-59862,-59883,-59903,-59923,-59944,-59964,-59984,-60004,-60025,-60045,-60065,-60085,-60105,-60125,-60145,-60165,-60185,-60205,-60225,-60244,-60264,-60284,-60304,-60323,-60343,-60363,-60382,-60402,-60421,-60441,-60460,-60479,-60499,-60518,-60537,-60556,-60576,-60595,-60614,-60633,-60652,-60671,-60690,-60709,-60728,-60747,-60766,-60785,-60803,-60822,-60841,-60859,-60878,-60897,-60915,-60934,-60952,-60971,-60989,-61007,-61026,-61044,-61062,-61081,-61099,-61117,-61135,-61153,-61171,-61189,-61207,-61225,-61243,-61261,-61279,-61297,-61314,-61332,-61350,-61367,-61385,-61403,-61420,-61438,-61455,-61473,-61490,-61507,-61525,-61542,-61559,-61577,-61594,-61611,-61628,-61645,-61662,-61679,-61696,-61713,-61730,-61747,-61764,-61780,-61797,-61814,-61831,-61847,-61864,-61880,-61897,-61913,-61930,-61946,-61963,-61979,-61995,-62012,-62028,-62044,-62060,-62076,-62092,-62108,-62125,-62141,-62156,-62172,-62188,-62204,-62220,-62236,-62251,-62267,-62283,-62298,-62314,-62329,-62345,-62360,-62376,-62391,-62407,-62422,-62437,-62453,-62468,-62483,-62498,-62513,-62528,-62543,-62558,-62573,-62588,-62603,-62618,-62633,-62648,-62662,-62677,-62692,-62706,-62721,-62735,-62750,-62764,-62779,-62793,-62808,-62822,-62836,-62850,-62865,-62879,-62893,-62907,-62921,-62935,-62949,-62963,-62977,-62991,-63005,-63019,-63032,-63046,-63060,-63074,-63087,-63101,-63114,-63128,-63141,-63155,-63168,-63182,-63195,-63208,-63221,-63235,-63248,-63261,-63274,-63287,-63300,-63313,-63326,-63339,-63352,-63365,-63378,-63390,-63403,-63416,-63429,-63441,-63454,-63466,-63479,-63491,-63504,-63516,-63528,-63541,-63553,-63565,-63578,-63590,-63602,-63614,-63626,-63638,-63650,-63662,-63674,-63686,-63698,-63709,-63721,-63733,-63745,-63756,-63768,-63779,-63791,-63803,-63814,-63825,-63837,-63848,-63859,-63871,-63882,-63893,-63904,-63915,-63927,-63938,-63949,-63960,-63971,-63981,-63992,-64003,-64014,-64025,-64035,-64046,-64057,-64067,-64078,-64088,-64099,-64109,-64120,-64130,-64140,-64151,-64161,-64171,-64181,-64192,-64202,-64212,-64222,-64232,-64242,-64252,-64261,-64271,-64281,-64291,-64301,-64310,-64320,-64330,-64339,-64349,-64358,-64368,-64377,-64387,-64396,-64405,-64414,-64424,-64433,-64442,-64451,-64460,-64469,-64478,-64487,-64496,-64505,-64514,-64523,-64532,-64540,-64549,-64558,-64566,-64575,-64584,-64592,-64601,-64609,-64617,-64626,-64634,-64642,-64651,-64659,-64667,-64675,-64683,-64691,-64699,-64707,-64715,-64723,-64731,-64739,-64747,-64754,-64762,-64770,-64777,-64785,-64793,-64800,-64808,-64815,-64822,-64830,-64837,-64844,-64852,-64859,-64866,-64873,-64880,-64887,-64895,-64902,-64908,-64915,-64922,-64929,-64936,-64943,-64949,-64956,-64963,-64969,-64976,-64982,-64989,-64995,-65002,-65008,-65015,-65021,-65027,-65033,-65040,-65046,-65052,-65058,-65064,-65070,-65076,-65082,-65088,-65094,-65099,-65105,-65111,-65117,-65122,-65128,-65133,-65139,-65144,-65150,-65155,-65161,-65166,-65171,-65177,-65182,-65187,-65192,-65197,-65202,-65207,-65212,-65217,-65222,-65227,-65232,-65237,-65242,-65246,-65251,-65256,-65260,-65265,-65270,-65274,-65279,-65283,-65287,-65292,-65296,-65300,-65305,-65309,-65313,-65317,-65321,-65325,-65329,-65333,-65337,-65341,-65345,-65349,-65352,-65356,-65360,-65363,-65367,-65371,-65374,-65378,-65381,-65385,-65388,-65391,-65395,-65398,-65401,-65404,-65408,-65411,-65414,-65417,-65420,-65423,-65426,-65429,-65431,-65434,-65437,-65440,-65442,-65445,-65448,-65450,-65453,-65455,-65458,-65460,-65463,-65465,-65467,-65470,-65472,-65474,-65476,-65478,-65480,-65482,-65484,-65486,-65488,-65490,-65492,-65494,-65496,-65497,-65499,-65501,-65502,-65504,-65505,-65507,-65508,-65510,-65511,-65513,-65514,-65515,-65516,-65518,-65519,-65520,-65521,-65522,-65523,-65524,-65525,-65526,-65527,-65527,-65528,-65529,-65530,-65530,-65531,-65531,-65532,-65532,-65533,-65533,-65534,-65534,-65534,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65535,-65534,-65534,-65534,-65533,-65533,-65532,-65532,-65531,-65531,-65530,-65530,-65529,-65528,-65527,-65527,-65526,-65525,-65524,-65523,-65522,-65521,-65520,-65519,-65518,-65516,-65515,-65514,-65513,-65511,-65510,-65508,-65507,-65505,-65504,-65502,-65501,-65499,-65497,-65496,-65494,-65492,-65490,-65488,-65486,-65484,-65482,-65480,-65478,-65476,-65474,-65472,-65470,-65467,-65465,-65463,-65460,-65458,-65455,-65453,-65450,-65448,-65445,-65442,-65440,-65437,-65434,-65431,-65429,-65426,-65423,-65420,-65417,-65414,-65411,-65408,-65404,-65401,-65398,-65395,-65391,-65388,-65385,-65381,-65378,-65374,-65371,-65367,-65363,-65360,-65356,-65352,-65349,-65345,-65341,-65337,-65333,-65329,-65325,-65321,-65317,-65313,-65309,-65305,-65300,-65296,-65292,-65287,-65283,-65279,-65274,-65270,-65265,-65260,-65256,-65251,-65246,-65242,-65237,-65232,-65227,-65222,-65217,-65212,-65207,-65202,-65197,-65192,-65187,-65182,-65177,-65171,-65166,-65161,-65155,-65150,-65144,-65139,-65133,-65128,-65122,-65117,-65111,-65105,-65099,-65094,-65088,-65082,-65076,-65070,-65064,-65058,-65052,-65046,-65040,-65033,-65027,-65021,-65015,-65008,-65002,-64995,-64989,-64982,-64976,-64969,-64963,-64956,-64949,-64943,-64936,-64929,-64922,-64915,-64908,-64902,-64895,-64887,-64880,-64873,-64866,-64859,-64852,-64844,-64837,-64830,-64822,-64815,-64808,-64800,-64793,-64785,-64777,-64770,-64762,-64754,-64747,-64739,-64731,-64723,-64715,-64707,-64699,-64691,-64683,-64675,-64667,-64659,-64651,-64642,-64634,-64626,-64617,-64609,-64601,-64592,-64584,-64575,-64566,-64558,-64549,-64540,-64532,-64523,-64514,-64505,-64496,-64487,-64478,-64469,-64460,-64451,-64442,-64433,-64424,-64414,-64405,-64396,-64387,-64377,-64368,-64358,-64349,-64339,-64330,-64320,-64310,-64301,-64291,-64281,-64271,-64261,-64252,-64242,-64232,-64222,-64212,-64202,-64192,-64181,-64171,-64161,-64151,-64140,-64130,-64120,-64109,-64099,-64088,-64078,-64067,-64057,-64046,-64035,-64025,-64014,-64003,-63992,-63981,-63971,-63960,-63949,-63938,-63927,-63915,-63904,-63893,-63882,-63871,-63859,-63848,-63837,-63825,-63814,-63803,-63791,-63779,-63768,-63756,-63745,-63733,-63721,-63709,-63698,-63686,-63674,-63662,-63650,-63638,-63626,-63614,-63602,-63590,-63578,-63565,-63553,-63541,-63528,-63516,-63504,-63491,-63479,-63466,-63454,-63441,-63429,-63416,-63403,-63390,-63378,-63365,-63352,-63339,-63326,-63313,-63300,-63287,-63274,-63261,-63248,-63235,-63221,-63208,-63195,-63182,-63168,-63155,-63141,-63128,-63114,-63101,-63087,-63074,-63060,-63046,-63032,-63019,-63005,-62991,-62977,-62963,-62949,-62935,-62921,-62907,-62893,-62879,-62865,-62850,-62836,-62822,-62808,-62793,-62779,-62764,-62750,-62735,-62721,-62706,-62692,-62677,-62662,-62648,-62633,-62618,-62603,-62588,-62573,-62558,-62543,-62528,-62513,-62498,-62483,-62468,-62453,-62437,-62422,-62407,-62391,-62376,-62360,-62345,-62329,-62314,-62298,-62283,-62267,-62251,-62236,-62220,-62204,-62188,-62172,-62156,-62141,-62125,-62108,-62092,-62076,-62060,-62044,-62028,-62012,-61995,-61979,-61963,-61946,-61930,-61913,-61897,-61880,-61864,-61847,-61831,-61814,-61797,-61780,-61764,-61747,-61730,-61713,-61696,-61679,-61662,-61645,-61628,-61611,-61594,-61577,-61559,-61542,-61525,-61507,-61490,-61473,-61455,-61438,-61420,-61403,-61385,-61367,-61350,-61332,-61314,-61297,-61279,-61261,-61243,-61225,-61207,-61189,-61171,-61153,-61135,-61117,-61099,-61081,-61062,-61044,-61026,-61007,-60989,-60971,-60952,-60934,-60915,-60897,-60878,-60859,-60841,-60822,-60803,-60785,-60766,-60747,-60728,-60709,-60690,-60671,-60652,-60633,-60614,-60595,-60576,-60556,-60537,-60518,-60499,-60479,-60460,-60441,-60421,-60402,-60382,-60363,-60343,-60323,-60304,-60284,-60264,-60244,-60225,-60205,-60185,-60165,-60145,-60125,-60105,-60085,-60065,-60045,-60025,-60004,-59984,-59964,-59944,-59923,-59903,-59883,-59862,-59842,-59821,-59801,-59780,-59759,-59739,-59718,-59697,-59677,-59656,-59635,-59614,-59593,-59572,-59551,-59530,-59509,-59488,-59467,-59446,-59425,-59404,-59382,-59361,-59340,-59318,-59297,-59276,-59254,-59233,-59211,-59189,-59168,-59146,-59125,-59103,-59081,-59059,-59038,-59016,-58994,-58972,-58950,-58928,-58906,-58884,-58862,-58840,-58818,-58795,-58773,-58751,-58729,-58706,-58684,-58662,-58639,-58617,-58594,-58572,-58549,-58527,-58504,-58481,-58459,-58436,-58413,-58390,-58367,-58345,-58322,-58299,-58276,-58253,-58230,-58207,-58183,-58160,-58137,-58114,-58091,-58067,-58044,-58021,-57997,-57974,-57950,-57927,-57903,-57880,-57856,-57833,-57809,-57785,-57762,-57738,-57714,-57690,-57666,-57642,-57618,-57594,-57570,-57546,-57522,-57498,-57474,-57450,-57426,-57402,-57377,-57353,-57329,-57304,-57280,-57255,-57231,-57206,-57182,-57157,-57133,-57108,-57083,-57059,-57034,-57009,-56984,-56959,-56935,-56910,-56885,-56860,-56835,-56810,-56785,-56760,-56734,-56709,-56684,-56659,-56633,-56608,-56583,-56557,-56532,-56507,-56481,-56456,-56430,-56404,-56379,-56353,-56328,-56302,-56276,-56250,-56225,-56199,-56173,-56147,-56121,-56095,-56069,-56043,-56017,-55991,-55965,-55938,-55912,-55886,-55860,-55833,-55807,-55781,-55754,-55728,-55701,-55675,-55648,-55622,-55595,-55569,-55542,-55515,-55489,-55462,-55435,-55408,-55381,-55354,-55327,-55300,-55274,-55246,-55219,-55192,-55165,-55138,-55111,-55084,-55056,-55029,-55002,-54974,-54947,-54920,-54892,-54865,-54837,-54810,-54782,-54755,-54727,-54699,-54672,-54644,-54616,-54588,-54560,-54533,-54505,-54477,-54449,-54421,-54393,-54365,-54337,-54308,-54280,-54252,-54224,-54196,-54167,-54139,-54111,-54082,-54054,-54026,-53997,-53969,-53940,-53911,-53883,-53854,-53826,-53797,-53768,-53739,-53711,-53682,-53653,-53624,-53595,-53566,-53537,-53508,-53479,-53450,-53421,-53392,-53363,-53334,-53304,-53275,-53246,-53216,-53187,-53158,-53128,-53099,-53069,-53040,-53010,-52981,-52951,-52922,-52892,-52862,-52832,-52803,-52773,-52743,-52713,-52683,-52653,-52624,-52594,-52564,-52534,-52503,-52473,-52443,-52413,-52383,-52353,-52322,-52292,-52262,-52231,-52201,-52171,-52140,-52110,-52079,-52049,-52018,-51988,-51957,-51926,-51896,-51865,-51834,-51803,-51773,-51742,-51711,-51680,-51649,-51618,-51587,-51556,-51525,-51494,-51463,-51432,-51401,-51369,-51338,-51307,-51276,-51244,-51213,-51182,-51150,-51119,-51087,-51056,-51024,-50993,-50961,-50929,-50898,-50866,-50834,-50803,-50771,-50739,-50707,-50675,-50644,-50612,-50580,-50548,-50516,-50484,-50452,-50420,-50387,-50355,-50323,-50291,-50259,-50226,-50194,-50162,-50129,-50097,-50065,-50032,-5e4,-49967,-49935,-49902,-49869,-49837,-49804,-49771,-49739,-49706,-49673,-49640,-49608,-49575,-49542,-49509,-49476,-49443,-49410,-49377,-49344,-49311,-49278,-49244,-49211,-49178,-49145,-49112,-49078,-49045,-49012,-48978,-48945,-48911,-48878,-48844,-48811,-48777,-48744,-48710,-48676,-48643,-48609,-48575,-48542,-48508,-48474,-48440,-48406,-48372,-48338,-48305,-48271,-48237,-48202,-48168,-48134,-48100,-48066,-48032,-47998,-47963,-47929,-47895,-47860,-47826,-47792,-47757,-47723,-47688,-47654,-47619,-47585,-47550,-47516,-47481,-47446,-47412,-47377,-47342,-47307,-47273,-47238,-47203,-47168,-47133,-47098,-47063,-47028,-46993,-46958,-46923,-46888,-46853,-46818,-46783,-46747,-46712,-46677,-46642,-46606,-46571,-46536,-46500,-46465,-46429,-46394,-46358,-46323,-46287,-46251,-46216,-46180,-46145,-46109,-46073,-46037,-46002,-45966,-45930,-45894,-45858,-45822,-45786,-45750,-45714,-45678,-45642,-45606,-45570,-45534,-45498,-45462,-45425,-45389,-45353,-45316,-45280,-45244,-45207,-45171,-45135,-45098,-45062,-45025,-44989,-44952,-44915,-44879,-44842,-44806,-44769,-44732,-44695,-44659,-44622,-44585,-44548,-44511,-44474,-44437,-44400,-44363,-44326,-44289,-44252,-44215,-44178,-44141,-44104,-44067,-44029,-43992,-43955,-43918,-43880,-43843,-43806,-43768,-43731,-43693,-43656,-43618,-43581,-43543,-43506,-43468,-43430,-43393,-43355,-43317,-43280,-43242,-43204,-43166,-43128,-43091,-43053,-43015,-42977,-42939,-42901,-42863,-42825,-42787,-42749,-42711,-42672,-42634,-42596,-42558,-42520,-42481,-42443,-42405,-42366,-42328,-42290,-42251,-42213,-42174,-42136,-42097,-42059,-42020,-41982,-41943,-41904,-41866,-41827,-41788,-41750,-41711,-41672,-41633,-41595,-41556,-41517,-41478,-41439,-41400,-41361,-41322,-41283,-41244,-41205,-41166,-41127,-41087,-41048,-41009,-40970,-40931,-40891,-40852,-40813,-40773,-40734,-40695,-40655,-40616,-40576,-40537,-40497,-40458,-40418,-40379,-40339,-40299,-40260,-40220,-40180,-40141,-40101,-40061,-40021,-39982,-39942,-39902,-39862,-39822,-39782,-39742,-39702,-39662,-39622,-39582,-39542,-39502,-39462,-39422,-39382,-39341,-39301,-39261,-39221,-39180,-39140,-39100,-39059,-39019,-38979,-38938,-38898,-38857,-38817,-38776,-38736,-38695,-38655,-38614,-38573,-38533,-38492,-38451,-38411,-38370,-38329,-38288,-38248,-38207,-38166,-38125,-38084,-38043,-38002,-37961,-37920,-37879,-37838,-37797,-37756,-37715,-37674,-37633,-37592,-37550,-37509,-37468,-37427,-37386,-37344,-37303,-37262,-37220,-37179,-37137,-37096,-37055,-37013,-36972,-36930,-36889,-36847,-36805,-36764,-36722,-36681,-36639,-36597,-36556,-36514,-36472,-36430,-36388,-36347,-36305,-36263,-36221,-36179,-36137,-36095,-36053,-36011,-35969,-35927,-35885,-35843,-35801,-35759,-35717,-35675,-35633,-35590,-35548,-35506,-35464,-35421,-35379,-35337,-35294,-35252,-35210,-35167,-35125,-35082,-35040,-34997,-34955,-34912,-34870,-34827,-34785,-34742,-34699,-34657,-34614,-34571,-34529,-34486,-34443,-34400,-34358,-34315,-34272,-34229,-34186,-34143,-34100,-34057,-34015,-33972,-33929,-33886,-33843,-33799,-33756,-33713,-33670,-33627,-33584,-33541,-33498,-33454,-33411,-33368,-33325,-33281,-33238,-33195,-33151,-33108,-33065,-33021,-32978,-32934,-32891,-32847,-32804,-32760,-32717,-32673,-32630,-32586,-32542,-32499,-32455,-32411,-32368,-32324,-32280,-32236,-32193,-32149,-32105,-32061,-32017,-31974,-31930,-31886,-31842,-31798,-31754,-31710,-31666,-31622,-31578,-31534,-31490,-31446,-31402,-31357,-31313,-31269,-31225,-31181,-31136,-31092,-31048,-31004,-30959,-30915,-30871,-30826,-30782,-30738,-30693,-30649,-30604,-30560,-30515,-30471,-30426,-30382,-30337,-30293,-30248,-30204,-30159,-30114,-30070,-30025,-29980,-29936,-29891,-29846,-29801,-29757,-29712,-29667,-29622,-29577,-29533,-29488,-29443,-29398,-29353,-29308,-29263,-29218,-29173,-29128,-29083,-29038,-28993,-28948,-28903,-28858,-28812,-28767,-28722,-28677,-28632,-28586,-28541,-28496,-28451,-28405,-28360,-28315,-28269,-28224,-28179,-28133,-28088,-28042,-27997,-27952,-27906,-27861,-27815,-27770,-27724,-27678,-27633,-27587,-27542,-27496,-27450,-27405,-27359,-27313,-27268,-27222,-27176,-27131,-27085,-27039,-26993,-26947,-26902,-26856,-26810,-26764,-26718,-26672,-26626,-26580,-26534,-26488,-26442,-26396,-26350,-26304,-26258,-26212,-26166,-26120,-26074,-26028,-25982,-25936,-25889,-25843,-25797,-25751,-25705,-25658,-25612,-25566,-25520,-25473,-25427,-25381,-25334,-25288,-25241,-25195,-25149,-25102,-25056,-25009,-24963,-24916,-24870,-24823,-24777,-24730,-24684,-24637,-24591,-24544,-24497,-24451,-24404,-24357,-24311,-24264,-24217,-24171,-24124,-24077,-24030,-23984,-23937,-23890,-23843,-23796,-23750,-23703,-23656,-23609,-23562,-23515,-23468,-23421,-23374,-23327,-23280,-23233,-23186,-23139,-23092,-23045,-22998,-22951,-22904,-22857,-22810,-22763,-22716,-22668,-22621,-22574,-22527,-22480,-22432,-22385,-22338,-22291,-22243,-22196,-22149,-22102,-22054,-22007,-21960,-21912,-21865,-21817,-21770,-21723,-21675,-21628,-21580,-21533,-21485,-21438,-21390,-21343,-21295,-21248,-21200,-21153,-21105,-21057,-21010,-20962,-20915,-20867,-20819,-20772,-20724,-20676,-20629,-20581,-20533,-20485,-20438,-20390,-20342,-20294,-20246,-20199,-20151,-20103,-20055,-20007,-19959,-19912,-19864,-19816,-19768,-19720,-19672,-19624,-19576,-19528,-19480,-19432,-19384,-19336,-19288,-19240,-19192,-19144,-19096,-19048,-19e3,-18951,-18903,-18855,-18807,-18759,-18711,-18663,-18614,-18566,-18518,-18470,-18421,-18373,-18325,-18277,-18228,-18180,-18132,-18084,-18035,-17987,-17939,-17890,-17842,-17793,-17745,-17697,-17648,-17600,-17551,-17503,-17455,-17406,-17358,-17309,-17261,-17212,-17164,-17115,-17067,-17018,-16970,-16921,-16872,-16824,-16775,-16727,-16678,-16629,-16581,-16532,-16484,-16435,-16386,-16338,-16289,-16240,-16191,-16143,-16094,-16045,-15997,-15948,-15899,-15850,-15802,-15753,-15704,-15655,-15606,-15557,-15509,-15460,-15411,-15362,-15313,-15264,-15215,-15167,-15118,-15069,-15020,-14971,-14922,-14873,-14824,-14775,-14726,-14677,-14628,-14579,-14530,-14481,-14432,-14383,-14334,-14285,-14236,-14187,-14138,-14089,-14040,-13990,-13941,-13892,-13843,-13794,-13745,-13696,-13647,-13597,-13548,-13499,-13450,-13401,-13351,-13302,-13253,-13204,-13154,-13105,-13056,-13007,-12957,-12908,-12859,-12810,-12760,-12711,-12662,-12612,-12563,-12514,-12464,-12415,-12366,-12316,-12267,-12217,-12168,-12119,-12069,-12020,-11970,-11921,-11872,-11822,-11773,-11723,-11674,-11624,-11575,-11525,-11476,-11426,-11377,-11327,-11278,-11228,-11179,-11129,-11080,-11030,-10981,-10931,-10882,-10832,-10782,-10733,-10683,-10634,-10584,-10534,-10485,-10435,-10386,-10336,-10286,-10237,-10187,-10137,-10088,-10038,-9988,-9939,-9889,-9839,-9790,-9740,-9690,-9640,-9591,-9541,-9491,-9442,-9392,-9342,-9292,-9243,-9193,-9143,-9093,-9043,-8994,-8944,-8894,-8844,-8794,-8745,-8695,-8645,-8595,-8545,-8496,-8446,-8396,-8346,-8296,-8246,-8196,-8147,-8097,-8047,-7997,-7947,-7897,-7847,-7797,-7747,-7697,-7648,-7598,-7548,-7498,-7448,-7398,-7348,-7298,-7248,-7198,-7148,-7098,-7048,-6998,-6948,-6898,-6848,-6798,-6748,-6698,-6648,-6598,-6548,-6498,-6448,-6398,-6348,-6298,-6248,-6198,-6148,-6098,-6048,-5998,-5948,-5898,-5848,-5798,-5747,-5697,-5647,-5597,-5547,-5497,-5447,-5397,-5347,-5297,-5247,-5197,-5146,-5096,-5046,-4996,-4946,-4896,-4846,-4796,-4745,-4695,-4645,-4595,-4545,-4495,-4445,-4394,-4344,-4294,-4244,-4194,-4144,-4093,-4043,-3993,-3943,-3893,-3843,-3792,-3742,-3692,-3642,-3592,-3541,-3491,-3441,-3391,-3341,-3291,-3240,-3190,-3140,-3090,-3039,-2989,-2939,-2889,-2839,-2788,-2738,-2688,-2638,-2588,-2537,-2487,-2437,-2387,-2336,-2286,-2236,-2186,-2135,-2085,-2035,-1985,-1934,-1884,-1834,-1784,-1733,-1683,-1633,-1583,-1532,-1482,-1432,-1382,-1331,-1281,-1231,-1181,-1130,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1130,1181,1231,1281,1331,1382,1432,1482,1532,1583,1633,1683,1733,1784,1834,1884,1934,1985,2035,2085,2135,2186,2236,2286,2336,2387,2437,2487,2537,2587,2638,2688,2738,2788,2839,2889,2939,2989,3039,3090,3140,3190,3240,3291,3341,3391,3441,3491,3542,3592,3642,3692,3742,3792,3843,3893,3943,3993,4043,4093,4144,4194,4244,4294,4344,4394,4445,4495,4545,4595,4645,4695,4745,4796,4846,4896,4946,4996,5046,5096,5146,5197,5247,5297,5347,5397,5447,5497,5547,5597,5647,5697,5747,5798,5848,5898,5948,5998,6048,6098,6148,6198,6248,6298,6348,6398,6448,6498,6548,6598,6648,6698,6748,6798,6848,6898,6948,6998,7048,7098,7148,7198,7248,7298,7348,7398,7448,7498,7548,7598,7648,7697,7747,7797,7847,7897,7947,7997,8047,8097,8147,8196,8246,8296,8346,8396,8446,8496,8545,8595,8645,8695,8745,8794,8844,8894,8944,8994,9043,9093,9143,9193,9243,9292,9342,9392,9442,9491,9541,9591,9640,9690,9740,9790,9839,9889,9939,9988,10038,10088,10137,10187,10237,10286,10336,10386,10435,10485,10534,10584,10634,10683,10733,10782,10832,10882,10931,10981,11030,11080,11129,11179,11228,11278,11327,11377,11426,11476,11525,11575,11624,11674,11723,11773,11822,11872,11921,11970,12020,12069,12119,12168,12218,12267,12316,12366,12415,12464,12514,12563,12612,12662,12711,12760,12810,12859,12908,12957,13007,13056,13105,13154,13204,13253,13302,13351,13401,13450,13499,13548,13597,13647,13696,13745,13794,13843,13892,13941,13990,14040,14089,14138,14187,14236,14285,14334,14383,14432,14481,14530,14579,14628,14677,14726,14775,14824,14873,14922,14971,15020,15069,15118,15167,15215,15264,15313,15362,15411,15460,15509,15557,15606,15655,15704,15753,15802,15850,15899,15948,15997,16045,16094,16143,16191,16240,16289,16338,16386,16435,16484,16532,16581,16629,16678,16727,16775,16824,16872,16921,16970,17018,17067,17115,17164,17212,17261,17309,17358,17406,17455,17503,17551,17600,17648,17697,17745,17793,17842,17890,17939,17987,18035,18084,18132,18180,18228,18277,18325,18373,18421,18470,18518,18566,18614,18663,18711,18759,18807,18855,18903,18951,19e3,19048,19096,19144,19192,19240,19288,19336,19384,19432,19480,19528,19576,19624,19672,19720,19768,19816,19864,19912,19959,20007,20055,20103,20151,20199,20246,20294,20342,20390,20438,20485,20533,20581,20629,20676,20724,20772,20819,20867,20915,20962,21010,21057,21105,21153,21200,21248,21295,21343,21390,21438,21485,21533,21580,21628,21675,21723,21770,21817,21865,21912,21960,22007,22054,22102,22149,22196,22243,22291,22338,22385,22432,22480,22527,22574,22621,22668,22716,22763,22810,22857,22904,22951,22998,23045,23092,23139,23186,23233,23280,23327,23374,23421,23468,23515,23562,23609,23656,23703,23750,23796,23843,23890,23937,23984,24030,24077,24124,24171,24217,24264,24311,24357,24404,24451,24497,24544,24591,24637,24684,24730,24777,24823,24870,24916,24963,25009,25056,25102,25149,25195,25241,25288,25334,25381,25427,25473,25520,25566,25612,25658,25705,25751,25797,25843,25889,25936,25982,26028,26074,26120,26166,26212,26258,26304,26350,26396,26442,26488,26534,26580,26626,26672,26718,26764,26810,26856,26902,26947,26993,27039,27085,27131,27176,27222,27268,27313,27359,27405,27450,27496,27542,27587,27633,27678,27724,27770,27815,27861,27906,27952,27997,28042,28088,28133,28179,28224,28269,28315,28360,28405,28451,28496,28541,28586,28632,28677,28722,28767,28812,28858,28903,28948,28993,29038,29083,29128,29173,29218,29263,29308,29353,29398,29443,29488,29533,29577,29622,29667,29712,29757,29801,29846,29891,29936,29980,30025,30070,30114,30159,30204,30248,30293,30337,30382,30427,30471,30516,30560,30604,30649,30693,30738,30782,30826,30871,30915,30959,31004,31048,31092,31136,31181,31225,31269,31313,31357,31402,31446,31490,31534,31578,31622,31666,31710,31754,31798,31842,31886,31930,31974,32017,32061,32105,32149,32193,32236,32280,32324,32368,32411,32455,32499,32542,32586,32630,32673,32717,32760,32804,32847,32891,32934,32978,33021,33065,33108,33151,33195,33238,33281,33325,33368,33411,33454,33498,33541,33584,33627,33670,33713,33756,33799,33843,33886,33929,33972,34015,34057,34100,34143,34186,34229,34272,34315,34358,34400,34443,34486,34529,34571,34614,34657,34699,34742,34785,34827,34870,34912,34955,34997,35040,35082,35125,35167,35210,35252,35294,35337,35379,35421,35464,35506,35548,35590,35633,35675,35717,35759,35801,35843,35885,35927,35969,36011,36053,36095,36137,36179,36221,36263,36305,36347,36388,36430,36472,36514,36556,36597,36639,36681,36722,36764,36805,36847,36889,36930,36972,37013,37055,37096,37137,37179,37220,37262,37303,37344,37386,37427,37468,37509,37551,37592,37633,37674,37715,37756,37797,37838,37879,37920,37961,38002,38043,38084,38125,38166,38207,38248,38288,38329,38370,38411,38451,38492,38533,38573,38614,38655,38695,38736,38776,38817,38857,38898,38938,38979,39019,39059,39100,39140,39180,39221,39261,39301,39341,39382,39422,39462,39502,39542,39582,39622,39662,39702,39742,39782,39822,39862,39902,39942,39982,40021,40061,40101,40141,40180,40220,40260,40299,40339,40379,40418,40458,40497,40537,40576,40616,40655,40695,40734,40773,40813,40852,40891,40931,40970,41009,41048,41087,41127,41166,41205,41244,41283,41322,41361,41400,41439,41478,41517,41556,41595,41633,41672,41711,41750,41788,41827,41866,41904,41943,41982,42020,42059,42097,42136,42174,42213,42251,42290,42328,42366,42405,42443,42481,42520,42558,42596,42634,42672,42711,42749,42787,42825,42863,42901,42939,42977,43015,43053,43091,43128,43166,43204,43242,43280,43317,43355,43393,43430,43468,43506,43543,43581,43618,43656,43693,43731,43768,43806,43843,43880,43918,43955,43992,44029,44067,44104,44141,44178,44215,44252,44289,44326,44363,44400,44437,44474,44511,44548,44585,44622,44659,44695,44732,44769,44806,44842,44879,44915,44952,44989,45025,45062,45098,45135,45171,45207,45244,45280,45316,45353,45389,45425,45462,45498,45534,45570,45606,45642,45678,45714,45750,45786,45822,45858,45894,45930,45966,46002,46037,46073,46109,46145,46180,46216,46252,46287,46323,46358,46394,46429,46465,46500,46536,46571,46606,46642,46677,46712,46747,46783,46818,46853,46888,46923,46958,46993,47028,47063,47098,47133,47168,47203,47238,47273,47308,47342,47377,47412,47446,47481,47516,47550,47585,47619,47654,47688,47723,47757,47792,47826,47861,47895,47929,47963,47998,48032,48066,48100,48134,48168,48202,48237,48271,48305,48338,48372,48406,48440,48474,48508,48542,48575,48609,48643,48676,48710,48744,48777,48811,48844,48878,48911,48945,48978,49012,49045,49078,49112,49145,49178,49211,49244,49278,49311,49344,49377,49410,49443,49476,49509,49542,49575,49608,49640,49673,49706,49739,49771,49804,49837,49869,49902,49935,49967,5e4,50032,50064,50097,50129,50162,50194,50226,50259,50291,50323,50355,50387,50420,50452,50484,50516,50548,50580,50612,50644,50675,50707,50739,50771,50803,50834,50866,50898,50929,50961,50993,51024,51056,51087,51119,51150,51182,51213,51244,51276,51307,51338,51369,51401,51432,51463,51494,51525,51556,51587,51618,51649,51680,51711,51742,51773,51803,51834,51865,51896,51926,51957,51988,52018,52049,52079,52110,52140,52171,52201,52231,52262,52292,52322,52353,52383,52413,52443,52473,52503,52534,52564,52594,52624,52653,52683,52713,52743,52773,52803,52832,52862,52892,52922,52951,52981,53010,53040,53069,53099,53128,53158,53187,53216,53246,53275,53304,53334,53363,53392,53421,53450,53479,53508,53537,53566,53595,53624,53653,53682,53711,53739,53768,53797,53826,53854,53883,53912,53940,53969,53997,54026,54054,54082,54111,54139,54167,54196,54224,54252,54280,54309,54337,54365,54393,54421,54449,54477,54505,54533,54560,54588,54616,54644,54672,54699,54727,54755,54782,54810,54837,54865,54892,54920,54947,54974,55002,55029,55056,55084,55111,55138,55165,55192,55219,55246,55274,55300,55327,55354,55381,55408,55435,55462,55489,55515,55542,55569,55595,55622,55648,55675,55701,55728,55754,55781,55807,55833,55860,55886,55912,55938,55965,55991,56017,56043,56069,56095,56121,56147,56173,56199,56225,56250,56276,56302,56328,56353,56379,56404,56430,56456,56481,56507,56532,56557,56583,56608,56633,56659,56684,56709,56734,56760,56785,56810,56835,56860,56885,56910,56935,56959,56984,57009,57034,57059,57083,57108,57133,57157,57182,57206,57231,57255,57280,57304,57329,57353,57377,57402,57426,57450,57474,57498,57522,57546,57570,57594,57618,57642,57666,57690,57714,57738,57762,57785,57809,57833,57856,57880,57903,57927,57950,57974,57997,58021,58044,58067,58091,58114,58137,58160,58183,58207,58230,58253,58276,58299,58322,58345,58367,58390,58413,58436,58459,58481,58504,58527,58549,58572,58594,58617,58639,58662,58684,58706,58729,58751,58773,58795,58818,58840,58862,58884,58906,58928,58950,58972,58994,59016,59038,59059,59081,59103,59125,59146,59168,59190,59211,59233,59254,59276,59297,59318,59340,59361,59382,59404,59425,59446,59467,59488,59509,59530,59551,59572,59593,59614,59635,59656,59677,59697,59718,59739,59759,59780,59801,59821,59842,59862,59883,59903,59923,59944,59964,59984,60004,60025,60045,60065,60085,60105,60125,60145,60165,60185,60205,60225,60244,60264,60284,60304,60323,60343,60363,60382,60402,60421,60441,60460,60479,60499,60518,60537,60556,60576,60595,60614,60633,60652,60671,60690,60709,60728,60747,60766,60785,60803,60822,60841,60859,60878,60897,60915,60934,60952,60971,60989,61007,61026,61044,61062,61081,61099,61117,61135,61153,61171,61189,61207,61225,61243,61261,61279,61297,61314,61332,61350,61367,61385,61403,61420,61438,61455,61473,61490,61507,61525,61542,61559,61577,61594,61611,61628,61645,61662,61679,61696,61713,61730,61747,61764,61780,61797,61814,61831,61847,61864,61880,61897,61913,61930,61946,61963,61979,61995,62012,62028,62044,62060,62076,62092,62108,62125,62141,62156,62172,62188,62204,62220,62236,62251,62267,62283,62298,62314,62329,62345,62360,62376,62391,62407,62422,62437,62453,62468,62483,62498,62513,62528,62543,62558,62573,62588,62603,62618,62633,62648,62662,62677,62692,62706,62721,62735,62750,62764,62779,62793,62808,62822,62836,62850,62865,62879,62893,62907,62921,62935,62949,62963,62977,62991,63005,63019,63032,63046,63060,63074,63087,63101,63114,63128,63141,63155,63168,63182,63195,63208,63221,63235,63248,63261,63274,63287,63300,63313,63326,63339,63352,63365,63378,63390,63403,63416,63429,63441,63454,63466,63479,63491,63504,63516,63528,63541,63553,63565,63578,63590,63602,63614,63626,63638,63650,63662,63674,63686,63698,63709,63721,63733,63745,63756,63768,63779,63791,63803,63814,63825,63837,63848,63859,63871,63882,63893,63904,63915,63927,63938,63949,63960,63971,63981,63992,64003,64014,64025,64035,64046,64057,64067,64078,64088,64099,64109,64120,64130,64140,64151,64161,64171,64181,64192,64202,64212,64222,64232,64242,64252,64261,64271,64281,64291,64301,64310,64320,64330,64339,64349,64358,64368,64377,64387,64396,64405,64414,64424,64433,64442,64451,64460,64469,64478,64487,64496,64505,64514,64523,64532,64540,64549,64558,64566,64575,64584,64592,64600,64609,64617,64626,64634,64642,64651,64659,64667,64675,64683,64691,64699,64707,64715,64723,64731,64739,64747,64754,64762,64770,64777,64785,64793,64800,64808,64815,64822,64830,64837,64844,64852,64859,64866,64873,64880,64887,64895,64902,64908,64915,64922,64929,64936,64943,64949,64956,64963,64969,64976,64982,64989,64995,65002,65008,65015,65021,65027,65033,65040,65046,65052,65058,65064,65070,65076,65082,65088,65094,65099,65105,65111,65117,65122,65128,65133,65139,65144,65150,65155,65161,65166,65171,65177,65182,65187,65192,65197,65202,65207,65212,65217,65222,65227,65232,65237,65242,65246,65251,65256,65260,65265,65270,65274,65279,65283,65287,65292,65296,65300,65305,65309,65313,65317,65321,65325,65329,65333,65337,65341,65345,65349,65352,65356,65360,65363,65367,65371,65374,65378,65381,65385,65388,65391,65395,65398,65401,65404,65408,65411,65414,65417,65420,65423,65426,65429,65431,65434,65437,65440,65442,65445,65448,65450,65453,65455,65458,65460,65463,65465,65467,65470,65472,65474,65476,65478,65480,65482,65484,65486,65488,65490,65492,65494,65496,65497,65499,65501,65502,65504,65505,65507,65508,65510,65511,65513,65514,65515,65516,65518,65519,65520,65521,65522,65523,65524,65525,65526,65527,65527,65528,65529,65530,65530,65531,65531,65532,65532,65533,65533,65534,65534,65534,65535,65535,65535,65535,65535,65535,65535]),dt=ut.subarray(8192/4),J9=new Int32Array([-170910304,-56965752,-34178904,-24413316,-18988036,-15535599,-13145455,-11392683,-10052327,-8994149,-8137527,-7429880,-6835455,-6329090,-5892567,-5512368,-5178251,-4882318,-4618375,-4381502,-4167737,-3973855,-3797206,-3635590,-3487165,-3350381,-3223918,-3106651,-2997613,-2895966,-2800983,-2712030,-2628549,-2550052,-2476104,-2406322,-2340362,-2277919,-2218719,-2162516,-2109087,-2058233,-2009771,-1963536,-1919378,-1877161,-1836758,-1798063,-1760956,-1725348,-1691149,-1658278,-1626658,-1596220,-1566898,-1538632,-1511367,-1485049,-1459630,-1435065,-1411312,-1388330,-1366084,-1344537,-1323658,-1303416,-1283783,-1264730,-1246234,-1228269,-1210813,-1193846,-1177345,-1161294,-1145673,-1130465,-1115654,-1101225,-1087164,-1073455,-1060087,-1047046,-1034322,-1021901,-1009774,-997931,-986361,-975054,-964003,-953199,-942633,-932298,-922186,-912289,-902602,-893117,-883829,-874730,-865817,-857081,-848520,-840127,-831898,-823827,-815910,-808143,-800521,-793041,-785699,-778490,-771411,-764460,-757631,-750922,-744331,-737853,-731486,-725227,-719074,-713023,-707072,-701219,-695462,-689797,-684223,-678737,-673338,-668024,-662792,-657640,-652568,-647572,-642651,-637803,-633028,-628323,-623686,-619117,-614613,-610174,-605798,-601483,-597229,-593033,-588896,-584815,-580789,-576818,-572901,-569035,-565221,-561456,-557741,-554074,-550455,-546881,-543354,-539870,-536431,-533034,-529680,-526366,-523094,-519861,-516667,-513512,-510394,-507313,-504269,-501261,-498287,-495348,-492443,-489571,-486732,-483925,-481150,-478406,-475692,-473009,-470355,-467730,-465133,-462565,-460024,-457511,-455024,-452564,-450129,-447720,-445337,-442978,-440643,-438332,-436045,-433781,-431540,-429321,-427125,-424951,-422798,-420666,-418555,-416465,-414395,-412344,-410314,-408303,-406311,-404338,-402384,-400448,-398530,-396630,-394747,-392882,-391034,-389202,-387387,-385589,-383807,-382040,-380290,-378555,-376835,-375130,-373440,-371765,-370105,-368459,-366826,-365208,-363604,-362013,-360436,-358872,-357321,-355783,-354257,-352744,-351244,-349756,-348280,-346816,-345364,-343924,-342495,-341078,-339671,-338276,-336892,-335519,-334157,-332805,-331464,-330133,-328812,-327502,-326201,-324910,-323629,-322358,-321097,-319844,-318601,-317368,-316143,-314928,-313721,-312524,-311335,-310154,-308983,-307819,-306664,-305517,-304379,-303248,-302126,-301011,-299904,-298805,-297714,-296630,-295554,-294485,-293423,-292369,-291322,-290282,-289249,-288223,-287204,-286192,-285186,-284188,-283195,-282210,-281231,-280258,-279292,-278332,-277378,-276430,-275489,-274553,-273624,-272700,-271782,-270871,-269965,-269064,-268169,-267280,-266397,-265519,-264646,-263779,-262917,-262060,-261209,-260363,-259522,-258686,-257855,-257029,-256208,-255392,-254581,-253774,-252973,-252176,-251384,-250596,-249813,-249035,-248261,-247492,-246727,-245966,-245210,-244458,-243711,-242967,-242228,-241493,-240763,-240036,-239314,-238595,-237881,-237170,-236463,-235761,-235062,-234367,-233676,-232988,-232304,-231624,-230948,-230275,-229606,-228941,-228279,-227621,-226966,-226314,-225666,-225022,-224381,-223743,-223108,-222477,-221849,-221225,-220603,-219985,-219370,-218758,-218149,-217544,-216941,-216341,-215745,-215151,-214561,-213973,-213389,-212807,-212228,-211652,-211079,-210509,-209941,-209376,-208815,-208255,-207699,-207145,-206594,-206045,-205500,-204956,-204416,-203878,-203342,-202809,-202279,-201751,-201226,-200703,-200182,-199664,-199149,-198636,-198125,-197616,-197110,-196606,-196105,-195606,-195109,-194614,-194122,-193631,-193143,-192658,-192174,-191693,-191213,-190736,-190261,-189789,-189318,-188849,-188382,-187918,-187455,-186995,-186536,-186080,-185625,-185173,-184722,-184274,-183827,-183382,-182939,-182498,-182059,-181622,-181186,-180753,-180321,-179891,-179463,-179037,-178612,-178190,-177769,-177349,-176932,-176516,-176102,-175690,-175279,-174870,-174463,-174057,-173653,-173251,-172850,-172451,-172053,-171657,-171263,-170870,-170479,-170089,-169701,-169315,-168930,-168546,-168164,-167784,-167405,-167027,-166651,-166277,-165904,-165532,-165162,-164793,-164426,-164060,-163695,-163332,-162970,-162610,-162251,-161893,-161537,-161182,-160828,-160476,-160125,-159775,-159427,-159079,-158734,-158389,-158046,-157704,-157363,-157024,-156686,-156349,-156013,-155678,-155345,-155013,-154682,-154352,-154024,-153697,-153370,-153045,-152722,-152399,-152077,-151757,-151438,-151120,-150803,-150487,-150172,-149859,-149546,-149235,-148924,-148615,-148307,-148e3,-147693,-147388,-147084,-146782,-146480,-146179,-145879,-145580,-145282,-144986,-144690,-144395,-144101,-143808,-143517,-143226,-142936,-142647,-142359,-142072,-141786,-141501,-141217,-140934,-140651,-140370,-140090,-139810,-139532,-139254,-138977,-138701,-138426,-138152,-137879,-137607,-137335,-137065,-136795,-136526,-136258,-135991,-135725,-135459,-135195,-134931,-134668,-134406,-134145,-133884,-133625,-133366,-133108,-132851,-132594,-132339,-132084,-131830,-131576,-131324,-131072,-130821,-130571,-130322,-130073,-129825,-129578,-129332,-129086,-128841,-128597,-128353,-128111,-127869,-127627,-127387,-127147,-126908,-126669,-126432,-126195,-125959,-125723,-125488,-125254,-125020,-124787,-124555,-124324,-124093,-123863,-123633,-123404,-123176,-122949,-122722,-122496,-122270,-122045,-121821,-121597,-121374,-121152,-120930,-120709,-120489,-120269,-120050,-119831,-119613,-119396,-119179,-118963,-118747,-118532,-118318,-118104,-117891,-117678,-117466,-117254,-117044,-116833,-116623,-116414,-116206,-115998,-115790,-115583,-115377,-115171,-114966,-114761,-114557,-114354,-114151,-113948,-113746,-113545,-113344,-113143,-112944,-112744,-112546,-112347,-112150,-111952,-111756,-111560,-111364,-111169,-110974,-110780,-110586,-110393,-110200,-110008,-109817,-109626,-109435,-109245,-109055,-108866,-108677,-108489,-108301,-108114,-107927,-107741,-107555,-107369,-107184,-107e3,-106816,-106632,-106449,-106266,-106084,-105902,-105721,-105540,-105360,-105180,-105e3,-104821,-104643,-104465,-104287,-104109,-103933,-103756,-103580,-103404,-103229,-103054,-102880,-102706,-102533,-102360,-102187,-102015,-101843,-101671,-101500,-101330,-101159,-100990,-100820,-100651,-100482,-100314,-100146,-99979,-99812,-99645,-99479,-99313,-99148,-98982,-98818,-98653,-98489,-98326,-98163,-98e3,-97837,-97675,-97513,-97352,-97191,-97030,-96870,-96710,-96551,-96391,-96233,-96074,-95916,-95758,-95601,-95444,-95287,-95131,-94975,-94819,-94664,-94509,-94354,-94200,-94046,-93892,-93739,-93586,-93434,-93281,-93129,-92978,-92826,-92675,-92525,-92375,-92225,-92075,-91926,-91777,-91628,-91480,-91332,-91184,-91036,-90889,-90742,-90596,-90450,-90304,-90158,-90013,-89868,-89724,-89579,-89435,-89292,-89148,-89005,-88862,-88720,-88577,-88435,-88294,-88152,-88011,-87871,-87730,-87590,-87450,-87310,-87171,-87032,-86893,-86755,-86616,-86479,-86341,-86204,-86066,-85930,-85793,-85657,-85521,-85385,-85250,-85114,-84980,-84845,-84710,-84576,-84443,-84309,-84176,-84043,-83910,-83777,-83645,-83513,-83381,-83250,-83118,-82987,-82857,-82726,-82596,-82466,-82336,-82207,-82078,-81949,-81820,-81691,-81563,-81435,-81307,-81180,-81053,-80925,-80799,-80672,-80546,-80420,-80294,-80168,-80043,-79918,-79793,-79668,-79544,-79420,-79296,-79172,-79048,-78925,-78802,-78679,-78557,-78434,-78312,-78190,-78068,-77947,-77826,-77705,-77584,-77463,-77343,-77223,-77103,-76983,-76864,-76744,-76625,-76506,-76388,-76269,-76151,-76033,-75915,-75797,-75680,-75563,-75446,-75329,-75213,-75096,-74980,-74864,-74748,-74633,-74517,-74402,-74287,-74172,-74058,-73944,-73829,-73715,-73602,-73488,-73375,-73262,-73149,-73036,-72923,-72811,-72699,-72587,-72475,-72363,-72252,-72140,-72029,-71918,-71808,-71697,-71587,-71477,-71367,-71257,-71147,-71038,-70929,-70820,-70711,-70602,-70494,-70385,-70277,-70169,-70061,-69954,-69846,-69739,-69632,-69525,-69418,-69312,-69205,-69099,-68993,-68887,-68781,-68676,-68570,-68465,-68360,-68255,-68151,-68046,-67942,-67837,-67733,-67629,-67526,-67422,-67319,-67216,-67113,-67010,-66907,-66804,-66702,-66600,-66498,-66396,-66294,-66192,-66091,-65989,-65888,-65787,-65686,-65586,-65485,-65385,-65285,-65185,-65085,-64985,-64885,-64786,-64687,-64587,-64488,-64389,-64291,-64192,-64094,-63996,-63897,-63799,-63702,-63604,-63506,-63409,-63312,-63215,-63118,-63021,-62924,-62828,-62731,-62635,-62539,-62443,-62347,-62251,-62156,-62060,-61965,-61870,-61775,-61680,-61585,-61491,-61396,-61302,-61208,-61114,-61020,-60926,-60833,-60739,-60646,-60552,-60459,-60366,-60273,-60181,-60088,-59996,-59903,-59811,-59719,-59627,-59535,-59444,-59352,-59261,-59169,-59078,-58987,-58896,-58805,-58715,-58624,-58534,-58443,-58353,-58263,-58173,-58083,-57994,-57904,-57815,-57725,-57636,-57547,-57458,-57369,-57281,-57192,-57104,-57015,-56927,-56839,-56751,-56663,-56575,-56487,-56400,-56312,-56225,-56138,-56051,-55964,-55877,-55790,-55704,-55617,-55531,-55444,-55358,-55272,-55186,-55100,-55015,-54929,-54843,-54758,-54673,-54587,-54502,-54417,-54333,-54248,-54163,-54079,-53994,-53910,-53826,-53741,-53657,-53574,-53490,-53406,-53322,-53239,-53156,-53072,-52989,-52906,-52823,-52740,-52657,-52575,-52492,-52410,-52327,-52245,-52163,-52081,-51999,-51917,-51835,-51754,-51672,-51591,-51509,-51428,-51347,-51266,-51185,-51104,-51023,-50942,-50862,-50781,-50701,-50621,-50540,-50460,-50380,-50300,-50221,-50141,-50061,-49982,-49902,-49823,-49744,-49664,-49585,-49506,-49427,-49349,-49270,-49191,-49113,-49034,-48956,-48878,-48799,-48721,-48643,-48565,-48488,-48410,-48332,-48255,-48177,-48100,-48022,-47945,-47868,-47791,-47714,-47637,-47560,-47484,-47407,-47331,-47254,-47178,-47102,-47025,-46949,-46873,-46797,-46721,-46646,-46570,-46494,-46419,-46343,-46268,-46193,-46118,-46042,-45967,-45892,-45818,-45743,-45668,-45593,-45519,-45444,-45370,-45296,-45221,-45147,-45073,-44999,-44925,-44851,-44778,-44704,-44630,-44557,-44483,-44410,-44337,-44263,-44190,-44117,-44044,-43971,-43898,-43826,-43753,-43680,-43608,-43535,-43463,-43390,-43318,-43246,-43174,-43102,-43030,-42958,-42886,-42814,-42743,-42671,-42600,-42528,-42457,-42385,-42314,-42243,-42172,-42101,-42030,-41959,-41888,-41817,-41747,-41676,-41605,-41535,-41465,-41394,-41324,-41254,-41184,-41113,-41043,-40973,-40904,-40834,-40764,-40694,-40625,-40555,-40486,-40416,-40347,-40278,-40208,-40139,-40070,-40001,-39932,-39863,-39794,-39726,-39657,-39588,-39520,-39451,-39383,-39314,-39246,-39178,-39110,-39042,-38973,-38905,-38837,-38770,-38702,-38634,-38566,-38499,-38431,-38364,-38296,-38229,-38161,-38094,-38027,-37960,-37893,-37826,-37759,-37692,-37625,-37558,-37491,-37425,-37358,-37291,-37225,-37158,-37092,-37026,-36959,-36893,-36827,-36761,-36695,-36629,-36563,-36497,-36431,-36365,-36300,-36234,-36168,-36103,-36037,-35972,-35907,-35841,-35776,-35711,-35646,-35580,-35515,-35450,-35385,-35321,-35256,-35191,-35126,-35062,-34997,-34932,-34868,-34803,-34739,-34675,-34610,-34546,-34482,-34418,-34354,-34289,-34225,-34162,-34098,-34034,-33970,-33906,-33843,-33779,-33715,-33652,-33588,-33525,-33461,-33398,-33335,-33272,-33208,-33145,-33082,-33019,-32956,-32893,-32830,-32767,-32705,-32642,-32579,-32516,-32454,-32391,-32329,-32266,-32204,-32141,-32079,-32017,-31955,-31892,-31830,-31768,-31706,-31644,-31582,-31520,-31458,-31396,-31335,-31273,-31211,-31150,-31088,-31026,-30965,-30904,-30842,-30781,-30719,-30658,-30597,-30536,-30474,-30413,-30352,-30291,-30230,-30169,-30108,-30048,-29987,-29926,-29865,-29805,-29744,-29683,-29623,-29562,-29502,-29441,-29381,-29321,-29260,-29200,-29140,-29080,-29020,-28959,-28899,-28839,-28779,-28719,-28660,-28600,-28540,-28480,-28420,-28361,-28301,-28241,-28182,-28122,-28063,-28003,-27944,-27884,-27825,-27766,-27707,-27647,-27588,-27529,-27470,-27411,-27352,-27293,-27234,-27175,-27116,-27057,-26998,-26940,-26881,-26822,-26763,-26705,-26646,-26588,-26529,-26471,-26412,-26354,-26295,-26237,-26179,-26120,-26062,-26004,-25946,-25888,-25830,-25772,-25714,-25656,-25598,-25540,-25482,-25424,-25366,-25308,-25251,-25193,-25135,-25078,-25020,-24962,-24905,-24847,-24790,-24732,-24675,-24618,-24560,-24503,-24446,-24389,-24331,-24274,-24217,-24160,-24103,-24046,-23989,-23932,-23875,-23818,-23761,-23704,-23647,-23591,-23534,-23477,-23420,-23364,-23307,-23250,-23194,-23137,-23081,-23024,-22968,-22911,-22855,-22799,-22742,-22686,-22630,-22573,-22517,-22461,-22405,-22349,-22293,-22237,-22181,-22125,-22069,-22013,-21957,-21901,-21845,-21789,-21733,-21678,-21622,-21566,-21510,-21455,-21399,-21343,-21288,-21232,-21177,-21121,-21066,-21010,-20955,-20900,-20844,-20789,-20734,-20678,-20623,-20568,-20513,-20457,-20402,-20347,-20292,-20237,-20182,-20127,-20072,-20017,-19962,-19907,-19852,-19797,-19742,-19688,-19633,-19578,-19523,-19469,-19414,-19359,-19305,-19250,-19195,-19141,-19086,-19032,-18977,-18923,-18868,-18814,-18760,-18705,-18651,-18597,-18542,-18488,-18434,-18380,-18325,-18271,-18217,-18163,-18109,-18055,-18001,-17946,-17892,-17838,-17784,-17731,-17677,-17623,-17569,-17515,-17461,-17407,-17353,-17300,-17246,-17192,-17138,-17085,-17031,-16977,-16924,-16870,-16817,-16763,-16710,-16656,-16603,-16549,-16496,-16442,-16389,-16335,-16282,-16229,-16175,-16122,-16069,-16015,-15962,-15909,-15856,-15802,-15749,-15696,-15643,-15590,-15537,-15484,-15431,-15378,-15325,-15272,-15219,-15166,-15113,-15060,-15007,-14954,-14901,-14848,-14795,-14743,-14690,-14637,-14584,-14531,-14479,-14426,-14373,-14321,-14268,-14215,-14163,-14110,-14057,-14005,-13952,-13900,-13847,-13795,-13742,-13690,-13637,-13585,-13533,-13480,-13428,-13375,-13323,-13271,-13218,-13166,-13114,-13062,-13009,-12957,-12905,-12853,-12800,-12748,-12696,-12644,-12592,-12540,-12488,-12436,-12383,-12331,-12279,-12227,-12175,-12123,-12071,-12019,-11967,-11916,-11864,-11812,-11760,-11708,-11656,-11604,-11552,-11501,-11449,-11397,-11345,-11293,-11242,-11190,-11138,-11086,-11035,-10983,-10931,-10880,-10828,-10777,-10725,-10673,-10622,-10570,-10519,-10467,-10415,-10364,-10312,-10261,-10209,-10158,-10106,-10055,-10004,-9952,-9901,-9849,-9798,-9747,-9695,-9644,-9592,-9541,-9490,-9438,-9387,-9336,-9285,-9233,-9182,-9131,-9080,-9028,-8977,-8926,-8875,-8824,-8772,-8721,-8670,-8619,-8568,-8517,-8466,-8414,-8363,-8312,-8261,-8210,-8159,-8108,-8057,-8006,-7955,-7904,-7853,-7802,-7751,-7700,-7649,-7598,-7547,-7496,-7445,-7395,-7344,-7293,-7242,-7191,-7140,-7089,-7038,-6988,-6937,-6886,-6835,-6784,-6733,-6683,-6632,-6581,-6530,-6480,-6429,-6378,-6327,-6277,-6226,-6175,-6124,-6074,-6023,-5972,-5922,-5871,-5820,-5770,-5719,-5668,-5618,-5567,-5517,-5466,-5415,-5365,-5314,-5264,-5213,-5162,-5112,-5061,-5011,-4960,-4910,-4859,-4808,-4758,-4707,-4657,-4606,-4556,-4505,-4455,-4404,-4354,-4303,-4253,-4202,-4152,-4101,-4051,-4001,-3950,-3900,-3849,-3799,-3748,-3698,-3648,-3597,-3547,-3496,-3446,-3395,-3345,-3295,-3244,-3194,-3144,-3093,-3043,-2992,-2942,-2892,-2841,-2791,-2741,-2690,-2640,-2590,-2539,-2489,-2439,-2388,-2338,-2288,-2237,-2187,-2137,-2086,-2036,-1986,-1935,-1885,-1835,-1784,-1734,-1684,-1633,-1583,-1533,-1483,-1432,-1382,-1332,-1281,-1231,-1181,-1131,-1080,-1030,-980,-929,-879,-829,-779,-728,-678,-628,-578,-527,-477,-427,-376,-326,-276,-226,-175,-125,-75,-25,25,75,125,175,226,276,326,376,427,477,527,578,628,678,728,779,829,879,929,980,1030,1080,1131,1181,1231,1281,1332,1382,1432,1483,1533,1583,1633,1684,1734,1784,1835,1885,1935,1986,2036,2086,2137,2187,2237,2288,2338,2388,2439,2489,2539,2590,2640,2690,2741,2791,2841,2892,2942,2992,3043,3093,3144,3194,3244,3295,3345,3395,3446,3496,3547,3597,3648,3698,3748,3799,3849,3900,3950,4001,4051,4101,4152,4202,4253,4303,4354,4404,4455,4505,4556,4606,4657,4707,4758,4808,4859,4910,4960,5011,5061,5112,5162,5213,5264,5314,5365,5415,5466,5517,5567,5618,5668,5719,5770,5820,5871,5922,5972,6023,6074,6124,6175,6226,6277,6327,6378,6429,6480,6530,6581,6632,6683,6733,6784,6835,6886,6937,6988,7038,7089,7140,7191,7242,7293,7344,7395,7445,7496,7547,7598,7649,7700,7751,7802,7853,7904,7955,8006,8057,8108,8159,8210,8261,8312,8363,8414,8466,8517,8568,8619,8670,8721,8772,8824,8875,8926,8977,9028,9080,9131,9182,9233,9285,9336,9387,9438,9490,9541,9592,9644,9695,9747,9798,9849,9901,9952,10004,10055,10106,10158,10209,10261,10312,10364,10415,10467,10519,10570,10622,10673,10725,10777,10828,10880,10931,10983,11035,11086,11138,11190,11242,11293,11345,11397,11449,11501,11552,11604,11656,11708,11760,11812,11864,11916,11967,12019,12071,12123,12175,12227,12279,12331,12383,12436,12488,12540,12592,12644,12696,12748,12800,12853,12905,12957,13009,13062,13114,13166,13218,13271,13323,13375,13428,13480,13533,13585,13637,13690,13742,13795,13847,13900,13952,14005,14057,14110,14163,14215,14268,14321,14373,14426,14479,14531,14584,14637,14690,14743,14795,14848,14901,14954,15007,15060,15113,15166,15219,15272,15325,15378,15431,15484,15537,15590,15643,15696,15749,15802,15856,15909,15962,16015,16069,16122,16175,16229,16282,16335,16389,16442,16496,16549,16603,16656,16710,16763,16817,16870,16924,16977,17031,17085,17138,17192,17246,17300,17353,17407,17461,17515,17569,17623,17677,17731,17784,17838,17892,17946,18001,18055,18109,18163,18217,18271,18325,18380,18434,18488,18542,18597,18651,18705,18760,18814,18868,18923,18977,19032,19086,19141,19195,19250,19305,19359,19414,19469,19523,19578,19633,19688,19742,19797,19852,19907,19962,20017,20072,20127,20182,20237,20292,20347,20402,20457,20513,20568,20623,20678,20734,20789,20844,20900,20955,21010,21066,21121,21177,21232,21288,21343,21399,21455,21510,21566,21622,21678,21733,21789,21845,21901,21957,22013,22069,22125,22181,22237,22293,22349,22405,22461,22517,22573,22630,22686,22742,22799,22855,22911,22968,23024,23081,23137,23194,23250,23307,23364,23420,23477,23534,23591,23647,23704,23761,23818,23875,23932,23989,24046,24103,24160,24217,24274,24331,24389,24446,24503,24560,24618,24675,24732,24790,24847,24905,24962,25020,25078,25135,25193,25251,25308,25366,25424,25482,25540,25598,25656,25714,25772,25830,25888,25946,26004,26062,26120,26179,26237,26295,26354,26412,26471,26529,26588,26646,26705,26763,26822,26881,26940,26998,27057,27116,27175,27234,27293,27352,27411,27470,27529,27588,27647,27707,27766,27825,27884,27944,28003,28063,28122,28182,28241,28301,28361,28420,28480,28540,28600,28660,28719,28779,28839,28899,28959,29020,29080,29140,29200,29260,29321,29381,29441,29502,29562,29623,29683,29744,29805,29865,29926,29987,30048,30108,30169,30230,30291,30352,30413,30474,30536,30597,30658,30719,30781,30842,30904,30965,31026,31088,31150,31211,31273,31335,31396,31458,31520,31582,31644,31706,31768,31830,31892,31955,32017,32079,32141,32204,32266,32329,32391,32454,32516,32579,32642,32705,32767,32830,32893,32956,33019,33082,33145,33208,33272,33335,33398,33461,33525,33588,33652,33715,33779,33843,33906,33970,34034,34098,34162,34225,34289,34354,34418,34482,34546,34610,34675,34739,34803,34868,34932,34997,35062,35126,35191,35256,35321,35385,35450,35515,35580,35646,35711,35776,35841,35907,35972,36037,36103,36168,36234,36300,36365,36431,36497,36563,36629,36695,36761,36827,36893,36959,37026,37092,37158,37225,37291,37358,37425,37491,37558,37625,37692,37759,37826,37893,37960,38027,38094,38161,38229,38296,38364,38431,38499,38566,38634,38702,38770,38837,38905,38973,39042,39110,39178,39246,39314,39383,39451,39520,39588,39657,39726,39794,39863,39932,40001,40070,40139,40208,40278,40347,40416,40486,40555,40625,40694,40764,40834,40904,40973,41043,41113,41184,41254,41324,41394,41465,41535,41605,41676,41747,41817,41888,41959,42030,42101,42172,42243,42314,42385,42457,42528,42600,42671,42743,42814,42886,42958,43030,43102,43174,43246,43318,43390,43463,43535,43608,43680,43753,43826,43898,43971,44044,44117,44190,44263,44337,44410,44483,44557,44630,44704,44778,44851,44925,44999,45073,45147,45221,45296,45370,45444,45519,45593,45668,45743,45818,45892,45967,46042,46118,46193,46268,46343,46419,46494,46570,46646,46721,46797,46873,46949,47025,47102,47178,47254,47331,47407,47484,47560,47637,47714,47791,47868,47945,48022,48100,48177,48255,48332,48410,48488,48565,48643,48721,48799,48878,48956,49034,49113,49191,49270,49349,49427,49506,49585,49664,49744,49823,49902,49982,50061,50141,50221,50300,50380,50460,50540,50621,50701,50781,50862,50942,51023,51104,51185,51266,51347,51428,51509,51591,51672,51754,51835,51917,51999,52081,52163,52245,52327,52410,52492,52575,52657,52740,52823,52906,52989,53072,53156,53239,53322,53406,53490,53574,53657,53741,53826,53910,53994,54079,54163,54248,54333,54417,54502,54587,54673,54758,54843,54929,55015,55100,55186,55272,55358,55444,55531,55617,55704,55790,55877,55964,56051,56138,56225,56312,56400,56487,56575,56663,56751,56839,56927,57015,57104,57192,57281,57369,57458,57547,57636,57725,57815,57904,57994,58083,58173,58263,58353,58443,58534,58624,58715,58805,58896,58987,59078,59169,59261,59352,59444,59535,59627,59719,59811,59903,59996,60088,60181,60273,60366,60459,60552,60646,60739,60833,60926,61020,61114,61208,61302,61396,61491,61585,61680,61775,61870,61965,62060,62156,62251,62347,62443,62539,62635,62731,62828,62924,63021,63118,63215,63312,63409,63506,63604,63702,63799,63897,63996,64094,64192,64291,64389,64488,64587,64687,64786,64885,64985,65085,65185,65285,65385,65485,65586,65686,65787,65888,65989,66091,66192,66294,66396,66498,66600,66702,66804,66907,67010,67113,67216,67319,67422,67526,67629,67733,67837,67942,68046,68151,68255,68360,68465,68570,68676,68781,68887,68993,69099,69205,69312,69418,69525,69632,69739,69846,69954,70061,70169,70277,70385,70494,70602,70711,70820,70929,71038,71147,71257,71367,71477,71587,71697,71808,71918,72029,72140,72252,72363,72475,72587,72699,72811,72923,73036,73149,73262,73375,73488,73602,73715,73829,73944,74058,74172,74287,74402,74517,74633,74748,74864,74980,75096,75213,75329,75446,75563,75680,75797,75915,76033,76151,76269,76388,76506,76625,76744,76864,76983,77103,77223,77343,77463,77584,77705,77826,77947,78068,78190,78312,78434,78557,78679,78802,78925,79048,79172,79296,79420,79544,79668,79793,79918,80043,80168,80294,80420,80546,80672,80799,80925,81053,81180,81307,81435,81563,81691,81820,81949,82078,82207,82336,82466,82596,82726,82857,82987,83118,83250,83381,83513,83645,83777,83910,84043,84176,84309,84443,84576,84710,84845,84980,85114,85250,85385,85521,85657,85793,85930,86066,86204,86341,86479,86616,86755,86893,87032,87171,87310,87450,87590,87730,87871,88011,88152,88294,88435,88577,88720,88862,89005,89148,89292,89435,89579,89724,89868,90013,90158,90304,90450,90596,90742,90889,91036,91184,91332,91480,91628,91777,91926,92075,92225,92375,92525,92675,92826,92978,93129,93281,93434,93586,93739,93892,94046,94200,94354,94509,94664,94819,94975,95131,95287,95444,95601,95758,95916,96074,96233,96391,96551,96710,96870,97030,97191,97352,97513,97675,97837,98e3,98163,98326,98489,98653,98818,98982,99148,99313,99479,99645,99812,99979,100146,100314,100482,100651,100820,100990,101159,101330,101500,101671,101843,102015,102187,102360,102533,102706,102880,103054,103229,103404,103580,103756,103933,104109,104287,104465,104643,104821,105e3,105180,105360,105540,105721,105902,106084,106266,106449,106632,106816,107e3,107184,107369,107555,107741,107927,108114,108301,108489,108677,108866,109055,109245,109435,109626,109817,110008,110200,110393,110586,110780,110974,111169,111364,111560,111756,111952,112150,112347,112546,112744,112944,113143,113344,113545,113746,113948,114151,114354,114557,114761,114966,115171,115377,115583,115790,115998,116206,116414,116623,116833,117044,117254,117466,117678,117891,118104,118318,118532,118747,118963,119179,119396,119613,119831,120050,120269,120489,120709,120930,121152,121374,121597,121821,122045,122270,122496,122722,122949,123176,123404,123633,123863,124093,124324,124555,124787,125020,125254,125488,125723,125959,126195,126432,126669,126908,127147,127387,127627,127869,128111,128353,128597,128841,129086,129332,129578,129825,130073,130322,130571,130821,131072,131324,131576,131830,132084,132339,132594,132851,133108,133366,133625,133884,134145,134406,134668,134931,135195,135459,135725,135991,136258,136526,136795,137065,137335,137607,137879,138152,138426,138701,138977,139254,139532,139810,140090,140370,140651,140934,141217,141501,141786,142072,142359,142647,142936,143226,143517,143808,144101,144395,144690,144986,145282,145580,145879,146179,146480,146782,147084,147388,147693,148e3,148307,148615,148924,149235,149546,149859,150172,150487,150803,151120,151438,151757,152077,152399,152722,153045,153370,153697,154024,154352,154682,155013,155345,155678,156013,156349,156686,157024,157363,157704,158046,158389,158734,159079,159427,159775,160125,160476,160828,161182,161537,161893,162251,162610,162970,163332,163695,164060,164426,164793,165162,165532,165904,166277,166651,167027,167405,167784,168164,168546,168930,169315,169701,170089,170479,170870,171263,171657,172053,172451,172850,173251,173653,174057,174463,174870,175279,175690,176102,176516,176932,177349,177769,178190,178612,179037,179463,179891,180321,180753,181186,181622,182059,182498,182939,183382,183827,184274,184722,185173,185625,186080,186536,186995,187455,187918,188382,188849,189318,189789,190261,190736,191213,191693,192174,192658,193143,193631,194122,194614,195109,195606,196105,196606,197110,197616,198125,198636,199149,199664,200182,200703,201226,201751,202279,202809,203342,203878,204416,204956,205500,206045,206594,207145,207699,208255,208815,209376,209941,210509,211079,211652,212228,212807,213389,213973,214561,215151,215745,216341,216941,217544,218149,218758,219370,219985,220603,221225,221849,222477,223108,223743,224381,225022,225666,226314,226966,227621,228279,228941,229606,230275,230948,231624,232304,232988,233676,234367,235062,235761,236463,237170,237881,238595,239314,240036,240763,241493,242228,242967,243711,244458,245210,245966,246727,247492,248261,249035,249813,250596,251384,252176,252973,253774,254581,255392,256208,257029,257855,258686,259522,260363,261209,262060,262917,263779,264646,265519,266397,267280,268169,269064,269965,270871,271782,272700,273624,274553,275489,276430,277378,278332,279292,280258,281231,282210,283195,284188,285186,286192,287204,288223,289249,290282,291322,292369,293423,294485,295554,296630,297714,298805,299904,301011,302126,303248,304379,305517,306664,307819,308983,310154,311335,312524,313721,314928,316143,317368,318601,319844,321097,322358,323629,324910,326201,327502,328812,330133,331464,332805,334157,335519,336892,338276,339671,341078,342495,343924,345364,346816,348280,349756,351244,352744,354257,355783,357321,358872,360436,362013,363604,365208,366826,368459,370105,371765,373440,375130,376835,378555,380290,382040,383807,385589,387387,389202,391034,392882,394747,396630,398530,400448,402384,404338,406311,408303,410314,412344,414395,416465,418555,420666,422798,424951,427125,429321,431540,433781,436045,438332,440643,442978,445337,447720,450129,452564,455024,457511,460024,462565,465133,467730,470355,473009,475692,478406,481150,483925,486732,489571,492443,495348,498287,501261,504269,507313,510394,513512,516667,519861,523094,526366,529680,533034,536431,539870,543354,546881,550455,554074,557741,561456,565221,569035,572901,576818,580789,584815,588896,593033,597229,601483,605798,610174,614613,619117,623686,628323,633028,637803,642651,647572,652568,657640,662792,668024,673338,678737,684223,689797,695462,701219,707072,713023,719074,725227,731486,737853,744331,750922,757631,764460,771411,778490,785699,793041,800521,808143,815910,823827,831898,840127,848520,857081,865817,874730,883829,893117,902602,912289,922186,932298,942633,953199,964003,975054,986361,997931,1009774,1021901,1034322,1047046,1060087,1073455,1087164,1101225,1115654,1130465,1145673,1161294,1177345,1193846,1210813,1228269,1246234,1264730,1283783,1303416,1323658,1344537,1366084,1388330,1411312,1435065,1459630,1485049,1511367,1538632,1566898,1596220,1626658,1658278,1691149,1725348,1760956,1798063,1836758,1877161,1919378,1963536,2009771,2058233,2109087,2162516,2218719,2277919,2340362,2406322,2476104,2550052,2628549,2712030,2800983,2895966,2997613,3106651,3223918,3350381,3487165,3635590,3797206,3973855,4167737,4381502,4618375,4882318,5178251,5512368,5892567,6329090,6835455,7429880,8137527,8994149,10052327,11392683,13145455,15535599,18988036,24413316,34178904,56965752,170910304]),ur=new Uint32Array([0,333772,667544,1001315,1335086,1668857,2002626,2336395,2670163,3003929,3337694,3671457,4005219,4338979,4672736,5006492,5340245,5673995,6007743,6341488,6675230,7008968,7342704,7676435,8010164,8343888,8677609,9011325,9345037,9678744,10012447,10346145,10679838,11013526,11347209,11680887,12014558,12348225,12681885,13015539,13349187,13682829,14016464,14350092,14683714,15017328,15350936,15684536,16018129,16351714,16685291,17018860,17352422,17685974,18019518,18353054,18686582,19020100,19353610,19687110,20020600,20354080,20687552,21021014,21354466,21687906,22021338,22354758,22688168,23021568,23354956,23688332,24021698,24355052,24688396,25021726,25355046,25688352,26021648,26354930,26688200,27021456,27354702,27687932,28021150,28354356,28687548,29020724,29353888,29687038,30020174,30353296,30686404,31019496,31352574,31685636,32018684,32351718,32684734,33017736,33350722,33683692,34016648,34349584,34682508,35015412,35348300,35681172,36014028,36346868,36679688,37012492,37345276,37678044,38010792,38343524,38676240,39008936,39341612,39674272,40006912,40339532,40672132,41004716,41337276,41669820,42002344,42334848,42667332,42999796,43332236,43664660,43997060,44329444,44661800,44994140,45326456,45658752,45991028,46323280,46655512,46987720,47319908,47652072,47984212,48316332,48648428,48980500,49312548,49644576,49976580,50308556,50640512,50972444,51304352,51636236,51968096,52299928,52631740,52963524,53295284,53627020,53958728,54290412,54622068,54953704,55285308,55616888,55948444,56279972,56611472,56942948,57274396,57605816,57937212,58268576,58599916,58931228,59262512,59593768,59924992,60256192,60587364,60918508,61249620,61580704,61911760,62242788,62573788,62904756,63235692,63566604,63897480,64228332,64559148,64889940,65220696,65551424,65882120,66212788,66543420,66874024,67204600,67535136,67865648,68196120,68526568,68856984,69187360,69517712,69848024,70178304,70508560,70838776,71168960,71499112,71829224,72159312,72489360,72819376,73149360,73479304,73809216,74139096,74468936,74798744,75128520,75458264,75787968,76117632,76447264,76776864,77106424,77435952,77765440,78094888,78424304,78753688,79083032,79412336,79741608,80070840,80400032,80729192,81058312,81387392,81716432,82045440,82374408,82703336,83032224,83361080,83689896,84018664,84347400,84676096,85004760,85333376,85661952,85990488,86318984,86647448,86975864,87304240,87632576,87960872,88289128,88617344,88945520,89273648,89601736,89929792,90257792,90585760,90913688,91241568,91569408,91897200,92224960,92552672,92880336,93207968,93535552,93863088,94190584,94518040,94845448,95172816,95500136,95827416,96154648,96481832,96808976,97136080,97463136,97790144,98117112,98444032,98770904,99097736,99424520,99751256,100077944,100404592,100731192,101057744,101384248,101710712,102037128,102363488,102689808,103016080,103342312,103668488,103994616,104320696,104646736,104972720,105298656,105624552,105950392,106276184,106601928,106927624,107253272,107578872,107904416,108229920,108555368,108880768,109206120,109531416,109856664,110181872,110507016,110832120,111157168,111482168,111807112,112132008,112456856,112781648,113106392,113431080,113755720,114080312,114404848,114729328,115053760,115378136,115702464,116026744,116350960,116675128,116999248,117323312,117647320,117971272,118295176,118619024,118942816,119266560,119590248,119913880,120237456,120560984,120884456,121207864,121531224,121854528,122177784,122500976,122824112,123147200,123470224,123793200,124116120,124438976,124761784,125084528,125407224,125729856,126052432,126374960,126697424,127019832,127342184,127664472,127986712,128308888,128631008,128953072,129275080,129597024,129918912,130240744,130562520,130884232,131205888,131527480,131849016,132170496,132491912,132813272,133134576,133455816,133776992,134098120,134419184,134740176,135061120,135382e3,135702816,136023584,136344272,136664912,136985488,137306016,137626464,137946864,138267184,138587456,138907664,139227808,139547904,139867920,140187888,140507776,140827616,141147392,141467104,141786752,142106336,142425856,142745312,143064720,143384048,143703312,144022512,144341664,144660736,144979744,145298704,145617584,145936400,146255168,146573856,146892480,147211040,147529536,147847968,148166336,148484640,148802880,149121056,149439152,149757200,150075168,150393072,150710912,151028688,151346400,151664048,151981616,152299136,152616576,152933952,153251264,153568496,153885680,154202784,154519824,154836784,155153696,155470528,155787296,156104e3,156420624,156737200,157053696,157370112,157686480,158002768,158318976,158635136,158951216,159267232,159583168,159899040,160214848,160530592,160846256,161161840,161477376,161792832,162108208,162423520,162738768,163053952,163369040,163684080,163999040,164313936,164628752,164943504,165258176,165572784,165887312,166201776,166516160,166830480,167144736,167458912,167773008,168087040,168400992,168714880,169028688,169342432,169656096,169969696,170283216,170596672,170910032,171223344,171536576,171849728,172162800,172475808,172788736,173101600,173414384,173727104,174039728,174352288,174664784,174977200,175289536,175601792,175913984,176226096,176538144,176850096,177161984,177473792,177785536,178097200,178408784,178720288,179031728,179343088,179654368,179965568,180276704,180587744,180898720,181209616,181520448,181831184,182141856,182452448,182762960,183073408,183383760,183694048,184004240,184314368,184624416,184934400,185244288,185554096,185863840,186173504,186483072,186792576,187102e3,187411344,187720608,188029808,188338912,188647936,188956896,189265760,189574560,189883264,190191904,190500448,190808928,191117312,191425632,191733872,192042016,192350096,192658096,192966e3,193273840,193581584,193889264,194196848,194504352,194811792,195119136,195426400,195733584,196040688,196347712,196654656,196961520,197268304,197574992,197881616,198188144,198494592,198800960,199107248,199413456,199719584,200025616,200331584,200637456,200943248,201248960,201554576,201860128,202165584,202470960,202776256,203081456,203386592,203691632,203996592,204301472,204606256,204910976,205215600,205520144,205824592,206128960,206433248,206737456,207041584,207345616,207649568,207953424,208257216,208560912,208864512,209168048,209471488,209774832,210078112,210381296,210684384,210987408,211290336,211593184,211895936,212198608,212501184,212803680,213106096,213408432,213710672,214012816,214314880,214616864,214918768,215220576,215522288,215823920,216125472,216426928,216728304,217029584,217330784,217631904,217932928,218233856,218534704,218835472,219136144,219436720,219737216,220037632,220337952,220638192,220938336,221238384,221538352,221838240,222138032,222437728,222737344,223036880,223336304,223635664,223934912,224234096,224533168,224832160,225131072,225429872,225728608,226027232,226325776,226624240,226922608,227220880,227519056,227817152,228115168,228413088,228710912,229008640,229306288,229603840,229901312,230198688,230495968,230793152,231090256,231387280,231684192,231981024,232277760,232574416,232870960,233167440,233463808,233760096,234056288,234352384,234648384,234944304,235240128,235535872,235831504,236127056,236422512,236717888,237013152,237308336,237603424,237898416,238193328,238488144,238782864,239077488,239372016,239666464,239960816,240255072,240549232,240843312,241137280,241431168,241724960,242018656,242312256,242605776,242899200,243192512,243485744,243778896,244071936,244364880,244657744,244950496,245243168,245535744,245828224,246120608,246412912,246705104,246997216,247289216,247581136,247872960,248164688,248456320,248747856,249039296,249330640,249621904,249913056,250204128,250495088,250785968,251076736,251367424,251658016,251948512,252238912,252529200,252819408,253109520,253399536,253689456,253979280,254269008,254558640,254848176,255137632,255426976,255716224,256005376,256294432,256583392,256872256,257161024,257449696,257738272,258026752,258315136,258603424,258891600,259179696,259467696,259755600,260043392,260331104,260618704,260906224,261193632,261480960,261768176,262055296,262342320,262629248,262916080,263202816,263489456,263776e3,264062432,264348784,264635024,264921168,265207216,265493168,265779024,266064784,266350448,266636e3,266921472,267206832,267492096,267777264,268062336,268347312,268632192,268916960,269201632,269486208,269770688,270055072,270339360,270623552,270907616,271191616,271475488,271759296,272042976,272326560,272610048,272893440,273176736,273459936,273743040,274026048,274308928,274591744,274874432,275157024,275439520,275721920,276004224,276286432,276568512,276850528,277132416,277414240,277695936,277977536,278259040,278540448,278821728,279102944,279384032,279665056,279945952,280226752,280507456,280788064,281068544,281348960,281629248,281909472,282189568,282469568,282749440,283029248,283308960,283588544,283868032,284147424,284426720,284705920,284985024,285264e3,285542912,285821696,286100384,286378976,286657440,286935840,287214112,287492320,287770400,288048384,288326240,288604032,288881696,289159264,289436768,289714112,289991392,290268576,290545632,290822592,291099456,291376224,291652896,291929440,292205888,292482272,292758528,293034656,293310720,293586656,293862496,294138240,294413888,294689440,294964864,295240192,295515424,295790560,296065600,296340512,296615360,296890080,297164704,297439200,297713632,297987936,298262144,298536256,298810240,299084160,299357952,299631648,299905248,300178720,300452128,300725408,300998592,301271680,301544640,301817536,302090304,302362976,302635520,302908e3,303180352,303452608,303724768,303996800,304268768,304540608,304812320,305083968,305355520,305626944,305898272,306169472,306440608,306711616,306982528,307253344,307524064,307794656,308065152,308335552,308605856,308876032,309146112,309416096,309685984,309955744,310225408,310494976,310764448,311033824,311303072,311572224,311841280,312110208,312379040,312647776,312916416,313184960,313453376,313721696,313989920,314258016,314526016,314793920,315061728,315329408,315597024,315864512,316131872,316399168,316666336,316933408,317200384,317467232,317733984,318000640,318267200,318533632,318799968,319066208,319332352,319598368,319864288,320130112,320395808,320661408,320926912,321192320,321457632,321722816,321987904,322252864,322517760,322782528,323047200,323311744,323576192,323840544,324104800,324368928,324632992,324896928,325160736,325424448,325688096,325951584,326215008,326478304,326741504,327004608,327267584,327530464,327793248,328055904,328318496,328580960,328843296,329105568,329367712,329629760,329891680,330153536,330415264,330676864,330938400,331199808,331461120,331722304,331983392,332244384,332505280,332766048,333026752,333287296,333547776,333808128,334068384,334328544,334588576,334848512,335108352,335368064,335627712,335887200,336146624,336405920,336665120,336924224,337183200,337442112,337700864,337959552,338218112,338476576,338734944,338993184,339251328,339509376,339767296,340025120,340282848,340540480,340797984,341055392,341312704,341569888,341826976,342083968,342340832,342597600,342854272,343110848,343367296,343623648,343879904,344136032,344392064,344648e3,344903808,345159520,345415136,345670656,345926048,346181344,346436512,346691616,346946592,347201440,347456224,347710880,347965440,348219872,348474208,348728448,348982592,349236608,349490528,349744320,349998048,350251648,350505152,350758528,351011808,351264992,351518048,351771040,352023872,352276640,352529280,352781824,353034272,353286592,353538816,353790944,354042944,354294880,354546656,354798368,355049952,355301440,355552800,355804096,356055264,356306304,356557280,356808128,357058848,357309504,357560032,357810464,358060768,358311008,358561088,358811104,359060992,359310784,359560480,359810048,360059520,360308896,360558144,360807296,361056352,361305312,361554144,361802880,362051488,362300032,362548448,362796736,363044960,363293056,363541024,363788928,364036704,364284384,364531936,364779392,365026752,365274016,365521152,365768192,366015136,366261952,366508672,366755296,367001792,367248192,367494496,367740704,367986784,368232768,368478656,368724416,368970080,369215648,369461088,369706432,369951680,370196800,370441824,370686752,370931584,371176288,371420896,371665408,371909792,372154080,372398272,372642336,372886304,373130176,373373952,373617600,373861152,374104608,374347936,374591168,374834304,375077312,375320224,375563040,375805760,376048352,376290848,376533248,376775520,377017696,377259776,377501728,377743584,377985344,378227008,378468544,378709984,378951328,379192544,379433664,379674688,379915584,380156416,380397088,380637696,380878176,381118560,381358848,381599040,381839104,382079072,382318912,382558656,382798304,383037856,383277280,383516640,383755840,383994976,384233984,384472896,384711712,384950400,385188992,385427488,385665888,385904160,386142336,386380384,386618368,386856224,387093984,387331616,387569152,387806592,388043936,388281152,388518272,388755296,388992224,389229024,389465728,389702336,389938816,390175200,390411488,390647680,390883744,391119712,391355584,391591328,391826976,392062528,392297984,392533312,392768544,393003680,393238720,393473632,393708448,393943168,394177760,394412256,394646656,394880960,395115136,395349216,395583200,395817088,396050848,396284512,396518080,396751520,396984864,397218112,397451264,397684288,397917248,398150080,398382784,398615424,398847936,399080320,399312640,399544832,399776928,400008928,400240832,400472608,400704288,400935872,401167328,401398720,401629984,401861120,402092192,402323136,402553984,402784736,403015360,403245888,403476320,403706656,403936896,404167008,404397024,404626944,404856736,405086432,405316032,405545536,405774912,406004224,406233408,406462464,406691456,406920320,407149088,407377760,407606336,407834784,408063136,408291392,408519520,408747584,408975520,409203360,409431072,409658720,409886240,410113664,410340992,410568192,410795296,411022304,411249216,411476032,411702720,411929312,412155808,412382176,412608480,412834656,413060736,413286720,413512576,413738336,413964e3,414189568,414415040,414640384,414865632,415090784,415315840,415540800,415765632,415990368,416215008,416439552,416663968,416888288,417112512,417336640,417560672,417784576,418008384,418232096,418455712,418679200,418902624,419125920,419349120,419572192,419795200,420018080,420240864,420463552,420686144,420908608,421130976,421353280,421575424,421797504,422019488,422241344,422463104,422684768,422906336,423127776,423349120,423570400,423791520,424012576,424233536,424454368,424675104,424895744,425116288,425336736,425557056,425777280,425997408,426217440,426437376,426657184,426876928,427096544,427316064,427535488,427754784,427974016,428193120,428412128,428631040,428849856,429068544,429287168,429505664,429724064,429942368,430160576,430378656,430596672,430814560,431032352,431250048,431467616,431685120,431902496,432119808,432336992,432554080,432771040,432987936,433204736,433421408,433637984,433854464,434070848,434287104,434503296,434719360,434935360,435151232,435367008,435582656,435798240,436013696,436229088,436444352,436659520,436874592,437089568,437304416,437519200,437733856,437948416,438162880,438377248,438591520,438805696,439019744,439233728,439447584,439661344,439875008,440088576,440302048,440515392,440728672,440941824,441154880,441367872,441580736,441793472,442006144,442218720,442431168,442643552,442855808,443067968,443280032,443492e3,443703872,443915648,444127296,444338880,444550336,444761696,444972992,445184160,445395232,445606176,445817056,446027840,446238496,446449088,446659552,446869920,447080192,447290400,447500448,447710432,447920320,448130112,448339776,448549376,448758848,448968224,449177536,449386720,449595808,449804800,450013664,450222464,450431168,450639776,450848256,451056640,451264960,451473152,451681248,451889248,452097152,452304960,452512672,452720288,452927808,453135232,453342528,453549760,453756864,453963904,454170816,454377632,454584384,454791008,454997536,455203968,455410304,455616544,455822688,456028704,456234656,456440512,456646240,456851904,457057472,457262912,457468256,457673536,457878688,458083744,458288736,458493600,458698368,458903040,459107616,459312096,459516480,459720768,459924960,460129056,460333056,460536960,460740736,460944448,461148064,461351584,461554976,461758304,461961536,462164640,462367680,462570592,462773440,462976160,463178816,463381344,463583776,463786144,463988384,464190560,464392608,464594560,464796448,464998208,465199872,465401472,465602944,465804320,466005600,466206816,466407904,466608896,466809824,467010624,467211328,467411936,467612480,467812896,468013216,468213440,468413600,468613632,468813568,469013440,469213184,469412832,469612416,469811872,470011232,470210528,470409696,470608800,470807776,471006688,471205472,471404192,471602784,471801312,471999712,472198048,472396288,472594400,472792448,472990400,473188256,473385984,473583648,473781216,473978688,474176064,474373344,474570528,474767616,474964608,475161504,475358336,475555040,475751648,475948192,476144608,476340928,476537184,476733312,476929376,477125344,477321184,477516960,477712640,477908224,478103712,478299104,478494400,478689600,478884704,479079744,479274656,479469504,479664224,479858880,480053408,480247872,480442240,480636512,480830656,481024736,481218752,481412640,481606432,481800128,481993760,482187264,482380704,482574016,482767264,482960416,483153472,483346432,483539296,483732064,483924768,484117344,484309856,484502240,484694560,484886784,485078912,485270944,485462880,485654720,485846464,486038144,486229696,486421184,486612576,486803840,486995040,487186176,487377184,487568096,487758912,487949664,488140320,488330880,488521312,488711712,488901984,489092160,489282240,489472256,489662176,489851968,490041696,490231328,490420896,490610336,490799712,490988960,491178144,491367232,491556224,491745120,491933920,492122656,492311264,492499808,492688256,492876608,493064864,493253056,493441120,493629120,493817024,494004832,494192544,494380160,494567712,494755136,494942496,495129760,495316928,495504e3,495691008,495877888,496064704,496251424,496438048,496624608,496811040,496997408,497183680,497369856,497555936,497741920,497927840,498113632,498299360,498484992,498670560,498856e3,499041376,499226656,499411840,499596928,499781920,499966848,500151680,500336416,500521056,500705600,500890080,501074464,501258752,501442944,501627040,501811072,501995008,502178848,502362592,502546240,502729824,502913312,503096704,50328e4,503463232,503646368,503829408,504012352,504195200,504377984,504560672,504743264,504925760,505108192,505290496,505472736,505654912,505836960,506018944,506200832,506382624,506564320,506745952,506927488,507108928,507290272,507471552,507652736,507833824,508014816,508195744,508376576,508557312,508737952,508918528,509099008,509279392,509459680,509639904,509820032,510000064,51018e4,510359872,510539648,510719328,510898944,511078432,511257856,511437216,511616448,511795616,511974688,512153664,512332576,512511392,512690112,512868768,513047296,513225792,513404160,513582432,513760640,513938784,514116800,514294752,514472608,514650368,514828064,515005664,515183168,515360608,515537952,515715200,515892352,516069440,516246432,516423328,516600160,516776896,516953536,517130112,517306592,517482976,517659264,517835488,518011616,518187680,518363648,518539520,518715296,518891008,519066624,519242144,519417600,519592960,519768256,519943424,520118528,520293568,520468480,520643328,520818112,520992800,521167392,521341888,521516320,521690656,521864896,522039072,522213152,522387168,522561056,522734912,522908640,523082304,523255872,523429376,523602784,523776096,523949312,524122464,524295552,524468512,524641440,524814240,524986976,525159616,525332192,525504640,525677056,525849344,526021568,526193728,526365792,526537760,526709632,526881440,527053152,527224800,527396352,527567840,527739200,527910528,528081728,528252864,528423936,528594880,528765760,528936576,529107296,529277920,529448480,529618944,529789344,529959648,530129856,5303e5,530470048,53064e4,530809888,530979712,531149440,531319072,531488608,531658080,531827488,531996800,532166016,532335168,532504224,532673184,532842080,533010912,533179616,533348288,533516832,533685312,533853728,534022048,534190272,534358432,534526496,534694496,534862400,535030240,535197984,535365632,535533216,535700704,535868128,536035456,536202720,536369888,536536992,536704e3,536870912]);var ia=536870912,Dt=1073741824,Xt=2147483648,Go=3221225472;function Rr(e,t){if(t=t>>>0,t<512)return 2048;let n=(e>>>0<<3)/(t>>>8),r=Math.floor(n)>>>0;return r<=2048?r:2048}function Nt(e,t,n,r){let a=n-e|0,o=r-t|0;return a===0&&o===0?0:a>=0?o>=0?a>o?ur[Rr(o,a)]>>>0:Dt-1-ur[Rr(a,o)]>>>0:(o=-o,a>o?-ur[Rr(o,a)]>>>0:Go+ur[Rr(a,o)]>>>0):(a=-a,o>=0?a>o?Xt-1-ur[Rr(o,a)]>>>0:Dt+ur[Rr(a,o)]>>>0:(o=-o,a>o?Xt+ur[Rr(o,a)]>>>0:Go-1-ur[Rr(a,o)]>>>0))}var T0=[0,8,109,220,222,241,149,107,75,248,254,140,16,66,74,21,211,47,80,242,154,27,205,128,161,89,77,36,95,110,85,48,212,140,211,249,22,79,200,50,28,188,52,140,202,120,68,145,62,70,184,190,91,197,152,224,149,104,25,178,252,182,202,182,141,197,4,81,181,242,145,42,39,227,156,198,225,193,219,93,122,175,249,0,175,143,70,239,46,246,163,53,163,109,168,135,2,235,25,92,20,145,138,77,69,166,78,176,173,212,166,113,94,161,41,50,239,49,111,164,70,60,2,37,171,75,136,156,11,56,42,146,138,229,73,146,77,61,98,196,135,106,63,197,195,86,96,203,113,101,170,247,181,113,80,250,108,7,255,237,129,226,79,107,112,166,103,241,24,223,239,120,198,58,60,82,128,3,184,66,143,224,145,224,81,206,163,45,63,90,168,114,59,33,159,95,28,139,123,98,125,196,15,70,194,253,54,14,109,226,71,17,161,93,186,87,244,138,20,52,123,251,26,36,17,46,52,231,232,76,31,221,84,37,216,165,212,106,197,242,98,43,39,175,254,145,190,84,118,222,187,136,120,163,236,249],Ka=0,Ya=0,O8=0;function me(){return Ya=Ya+1&255,O8++,T0[Ya]}function Nf(){return Ka=Ka+1&255,T0[Ka]}function kf(){Ka=0,Ya=0}function Rf(e,t){Ka=e&255,Ya=t&255}function If(){return{rndIndex:Ka,prndIndex:Ya}}var rb=T0.length;var cs="STBAR_SIDE";var F8="ZWRkZGNjYWNjYmNiYmNkZGRkZGRlZGRkZGFjZGVkZGNhZWViX2BgYWFiYmJiYmJjYmNkYmFhYWFhYV9gYWFjYGFiYmNjZGRjY2NjZGRjY2JiX2JjYmFhYWJkYWBgYWBfYWFiYWJiYmBhYGFhYWFgX2BhYmNgYmJiYmNkY2RkZGRqamppZ2VmZmZmaGhoaWlqagNpampragNnZ2ZnaGhpamhnaGVgYWJiY2dqZ2dnZ2dnZmZlZWVlYWFiYmBkZWVlZWdnaGlpaQNoaAMDaWloZmZlZGRmZWdoZmVkYmJjYmNkZWVmZmZkZGRkYmJhY2JjYWVlZWVmZ2doaWlqagNpampqamppaGdiY2hqaGdnampqagNpampra2poZmUDamppaGZnaGVkY2BkZmhoZ2dnZ2doaGhnZWFiY2RkYWRkYGZnA2dnA2ppAwNnaGhoaGhnZmVkYmRkZWZmZWNiYmJkY2VjY2VmZWRkY2NiY2JjZGRhZGNgZ2hoZ2doampqamkDbWtpZQNpaGZmZmcDaWdoaAMDA2ttamVoawNnZ2poamoDZ2hoZGVlaGVlZmZnZ2cDZ2VkZGVlY2RjYWJiZmdmZGVnaGdoaGhoaGhoAwNoZmZmZWVjY2VlZmZlZGNiYmRlZWVkZGVlZWRkY2RjY2NkZGNmZmZkZmcDZ2doaGgDAwNqA2hjZ2doZ2dnZmdnZ2tqamoDaWoDZGYDamloZWppA2oDaWVgXl5kZGcDZ2dnZwNnZmZnZ2ZkZGJgZGJiY2RoZ2RnZwNqagNoaGhoaGhnZmZlZWVlZGVmZmZlZGFjY2JlZGVmZmVlYmRjY2NkZGRkY2JkZGhmZWdnA2tqamppA2tqampoZ2VmZ2hoAwNnamkDagNqa2pramhmZmcDampqamRlZmFjZGJlZGJnZ2dnZ2dlZGhnZmNgYGBjY2RlZ2dnZ2hnA2poA2hoaGgDaGhnZWVlZWZmZWZmZGRkYWFjZWVlZWZmZGRkZGRkYmRkZGRjZGVnZmdnaGdoagMDamlobWtqaWkDaGhnZWhoZ2ZrampqamttampqagMDaGRragNqZWVjYGBgYGJiYmdnZ2doZwNqZ2dlYmBhY2dlZGVnZ2dnZ2YDa2loZmcDaGdoA2dnZmZjZmVnZmVkZGNkZGVlZWVlZmZmZWRlZWVlZWVkZWRlZGdmZmdnZmhqampqamprbG1qa2sDZWVnZ2dmZmtqamplZ2tta2xtamZlZwNnZ2pmZ2ZjYmJgYmJiZ2dmZQNnaGhqZ2VkYmJiZGRmZmZmZ2dnZgNqaQNoaGNoamlnaGdlZmVlZWVlZWRlZGVjZWVlZmZmZWZjZWNjYmRjY2NlZGZmZmZmZ2dmA2tqampnYwNqamlpaWpoZ2VnZ2dmA2lrA2pqA2tqamtraQNnZ2hpawNoZWBjZGBgYmRnZmVkZ2hoaANnZmJiYWBjZGZmZ2RlZmZmaANqaGZnaGdnaGhnaGdlZmRkZWZmZGVjY2NlZWVmZmVmZmZmY2JjY2JjZGNkZGZnZWZnZ2ZnA2traANqZ2gDaWZlamhoZmhlZWcDaWpoZ2dnA2poZWtpaGZqaQNraGhjX19fZGRlZmdjY2ZnZ2gDZmZlYWRjYmJjZmZmZmdmZGVoA2lnZWZmZmhnaGZoZ2ZmZWZlZmZlY2NlZGRlZWZmZmdnZWVlZGRkY2JjY2NlZmZmZ2ZlZmgDamoDaGZqaWhoZGJkbGpmZ2VlZWdoAwNlZ2oDaGdkZGptA2ZmZ2htbGViYmJjaANqZ2VjY2dnaANqaGZkYmFgX15kZGZkZWZlZGZnaGZlZmRmaGdmZWVlZmVlZWdnZ2VlZGRjYmBiZWVlZWRnZWVjZGRjYmNiYmVlZmVlZmVkZmcDAwNnZGtqA2hoZ2dmZ2hoaGhnA2lrZmYDa2hoaANoZmZqam1ubW1qZWVmZWNjZmhnZmZmZ2hqa2RmZ2RjZWhiYmRkZ2dmZmZmZ2hqaWZlZWZoZ2dnZmVkZmVlZWYDaGVkY2RkY2RlZmZmZmZmZWRjYmJjY2NjZGVnZmZmZmZnaGtrZmZmZ2gDaGdmZWRmZ2hoaGcDA2dmZmZnaANoZ2dlZmdrbG5tbWxmYmNjYmFiZWdnZ2dnZ2lramoDZWRkZGRjY2NkZ2ZmZmZoA2hmaGZlZ2dnZmdmZWVmZmhnZ2hnZWVlZGVlY2RkZmZmZmVkYmNkZGRjY2JiY2VnZ2ZmZmdoA2ZnZmZpamoDaGZpA2dnZ2doA2hnaANoaWlqagNoaGloaGpobG1ta2VkZWJlYmNkY2VmZ2hpamkDZ2dnZGJiZGRmZmZmZmZnaGhoZ2doZ2dnZ2hoaGhmaGdnZ2gDAwNmZGRlY2NkZWZmZWRkY2VkYmNiYmJjYmVnZ2dnZmZoaGhmaGkDaWkDA2gDA2dnAwNoZ2dmZ2hpaWhpaWkDA2lqA2psa2hoamttA2VmZGVlZWZnZmVlZmdpaWpqaGZlZWRmZmVkZmZmZmdmZmZoaQNoZmZnA2hnaGZnA2gDA2lqaWRkZGRlZWVlZWRmZWZmZWRkZWJjZWVlY2VnZmZnZmZmaGcDamgDaGlpampqaGdnZWcDaGZoaGhqaQNpaWttbGtqaWxrAwNoaGdmZWZmZGJkZ2ZnZ2doZ2hqaGpoZWRkZWVlZmZmZmVnaGdnZ2hqa2hpaGhoamoDZ2dnaWtpaWhnZ2RkZWZmZmZnaGhnZGZkZGRjY2RkY2NlZmdlZWdoZ2ZnaGhpaWhpampqaGhoZmdnZmhoZ2hoAwNpA2xrbWxsamlpa2lmaANnZ2VlZmVkZGVnZmdnZmgDaANoaWhmZWVlZWVlZmVnZ2dnZ2hoA2tpagNnaWhoA2tnZmZoamkDaGdnZWVlZmZnZ2ZnaGVlaGRkZGVlZmViY2ZmZmZnZ2hpAwNqamkDaWhqa2tpA2ZlZWhnaGdnaGdoaGkDaGlnA2oDZwNpaWhoaGZnZmVkZGVjZ2dnZ2dmZmZoaAMDZmZlZWVlZWZlZmVmZmZmZ2dnZ2hoaWhoaGhqA2hmaGhoaGhnZ2dlZmdnZ2dnZ2hnZ2VlZmVkY2NkZWViZWJiZ2hnZ2hpamxqA2tqa2oDaGppaGZlZWdnZ2cDaWhnaGhoaWhoZ2dnaQNoaGZoZmVmZ2ZkY2VlZmRmZmVmZ2lmZ2ZmZmZmZmZlZWdoZWRlZmZnaANpZmdnaAMDaGdoZ2gDaGhnZ2dmZ2VmZmdnaGhmaGZmZWVmZWNjZWVlY2JkZWVlaGhnZ2hoamoDA2kDbGpoZ2dnaGdmZ2ZnZmgDaGcDaGkDaWkDaGgDaGhoaANlaGZlZmVlZGZlZ2ZlZWZmaGdoZ2dmZmVlZmdmZmZlZWVlZWZnA2hoaANoA2lpaWhoA2hoaGhmZ2dmZ2dnZwNoZ2doaGZjZmVkZWVkYmRkZ2RlZmdlZmhnaWsDAwMDAwNqampoaGdlZWVnZmVoA2hoZ2doA2ppAwNnZ2gDaGhmaANoZWVlY2RlZmZkZWRlZWZoaGhmZ2dmZmZmZmZmZmZlZmVlaAMDZ2hnZ2gDaQNpZ2dnaAMDA2dmZmVmZ2cDA2hoZ2dmaGZmZGRjY2NlZGNjY2VlZ2VlZWdnZ2VnamgDa2ppaWhoZ2VmZ2hnZ2doZ2dnZ2dnA2hnZmdmZmhoZmdoZ2dlZWVlZWVmZGZlZmZmZmhoaWZnZ2ZmZmZmZWVmZmdmZmZnaGhmaGdnZ2hoaGZnZmdmaGdmZ2dnZmZlZmdoaGhnZ2ZnZWVlZGJiY2NlZWNmZmZmZmdnaGgDAwNoaGlqampqagNnZmdnZ2ZmZ2kDamhnZ2dnaGdmZmdnZ2hnZmZnZ2VlZmVkZWZmZWVlZmZmZ2dnZmZnZmZlZWZlZmdnZ2dmZmdpA2lpZ2ZnZ2hoZmZmZ2dnaGdmZ2ZmZmVmZmdoaGZmZWZlZWRiY2NiYmNkZmZmZWZmZmZnaWpsa2lpamtoA2lqaQNoZmNoaANnaANpaGdoaGoDA2loZ2hnZmhmZ2ZmZmVmZWZlZWRlZWVlZWVlaGdmZmVmZWVmZWVmZ2ZlaGhnZmhoamloZ2gDaQNqaGdmA2ZmaGdmZ2dmZmdnaGdnZ2ZnZ2ZlY2VjY2JiY2RnZGZnZ2dnZ2Vpa2ppAwNpaGpqaWVmagNnZmhnZmdoaANoZmhoaWgDagNoaGdnZ2hoZmZlZWVlZWZmZWRmZWVmZmZoaGhmZmZlZWZmZ2dnZmdnZ2ZmaGdoaGhmaAMDA2kDZ2ZoZ2dnaGdnZmZnZ2ZnZ2dnZ2ZnZmZlY2RjY2NjY2JnZ2dmZmZmZmgDagNnaGhqZmhpZWdqaGdjA2cDZ2doaGgDA2hoagNpaGdnZ2dmaGdmZmVjY2VlZGZoZmVkZGVmZ2dlZmdmZmZlZWZmZmZmZGdnZ2ZnaGhoaANoaAMDaGhnaGdoZmdoZmRmZWhnaGdnZ2dnZmdmY2NlZWVkY2JkZWVmZmVnZ2dlZmZraGRkZ2toaGhoZ2RqA2dmZ2doaGdoA2lqZ2oDaWdnA2loZmZnZ2ZmZWRlZmZjZmZkZWZmZmZoZmZmZmZmZWZmZ2dnZmZnZmZmZ2hnZ2hpaWloAwNoZmdpaWdmZmdoZ2ZmZmdnaGdoaGdnZ2VmZGZmZWNjYmJiZWZnZ2ZmZmRlZmtpZmVnaGhoaGdnZmVlZWhoaGdoaGdoAwMDA2lmA2hoaGZmaGdmZmZlZWVlZGZoZmZlZmZmZmZmZWZlZmVkZWVmZ2VmZmVlZmZoZmhnZmkDAwMDZ2doZmloZmcDZ2doZ2ZnaGhoA2hnaANnZ2dkY2VmaGdlZmdlZmZmZWZnaGlqA2dkZGZoA2poaGhmZ2dmA2gDaGdnaGkDAwNoaGhoA2gDaGdoZmZmZWZnZ2ZmZmdmZ2ZnZ2dnZmYDZmZmZWVmZmdnZmVmZmdnZ2hoaGhoAwMDaGdnZ2lnaWhoZ2hoZ2doZ2hoZ2hnaANoZ2dmZWVkZmZlZGVmZmNlZ2dnZWVoA2lmZmhoZ2lqaANqA2dnZ2hpaANnZmdpaWloA2hnaGgDaANoZ2ZmZ2ZmZmZlZWRmZWhmZWdmaGdnZmhnZmVlZWZmZmZlZmZnZmdnZmdmaWdpaQNoZ2hnaWdoA2doaGhoaGhnZWdoZ2dnZ2dnZmZlZGVlZGRlZWVlZmVkaGRlZmVlZmgDA2kDaWtpaGtqA2cDa2poZ2dnZ2hoaGlqA2doZ2hoA2gDaGlnZWZnZWVmZWZlZmdmZ2hnZ2hmZmZmZmVlZWZlZWVoZ2doZ2hnZ2hoaQMDaWlnZ2cDZ2hnaGhoZ2hnZ2dnZ2dnZ2hoaGZmZGRlZWVlZWRlZGVkZWVmZmZmaGhoaWpsamptbW9vb25tam0FBm5tb21tbm1vbW5sa2xsbm5tbWxsb21tbWtrbG1ub29ta29vbW5ua2psbGlra2tqa2tsa2lubm1ubmxqbW1ta2xsbWxtbW5sbm1vb21tbGtqamptbW1rbWxqa21ra2xrA2ltbWwDamtrbGpqbG1rbW1sbm9tbA==";function U8(){let e=atob(F8),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function Df(){let e=U8(),t=new Uint8Array(4096*2);for(let n=0;n<e.length;n++)t[n*2+0]=e[n],t[n*2+1]=255;return{width:128,height:32,data:t,leftOffset:0,topOffset:0}}function Wf(){let e=[];for(let t=33;t<=95;t++)e.push(`STCFN${String(t).padStart(3,"0")}`);return e}function rn(e,t,n,r){let a=[],o=n;for(let i of t.toUpperCase()){let s=i.charCodeAt(0);if(s===32){o+=4;continue}if(s<33||s>95){o+=4;continue}let l=`STCFN${String(s).padStart(3,"0")}`,c=e.get(l);c?(a.push({name:l,x:o,y:r}),o+=c.width):o+=4}return a}function N0(e,t){let n=0;for(let r of t.toUpperCase()){let a=r.charCodeAt(0);if(a===32||a<33||a>95){n+=4;continue}let o=e?.get(`STCFN${String(a).padStart(3,"0")}`);n+=o?o.width:8}return n}function k0(){let e=new Set,t=n=>{let r=n;for(let a=0;a<64;a++){if(r===0)return;let o=gt[r];e.add(`${Bn[o.sprite]}${String.fromCharCode(65+o.frame)}0`),r=o.nextState}};for(let n of ft)t(n.upState),t(n.downState),t(n.readyState),t(n.atkState),t(n.flashState),n.flashState&&gt[n.flashState+1]?.sprite===gt[n.flashState].sprite&&t(n.flashState+1);return[...e]}function Zf(e){if(e===0)return null;let t=gt[e];return`${Bn[t.sprite]}${String.fromCharCode(65+t.frame)}0`}var Ho=35,us=5,fs=3,Vf=2,H8=3,zf=fs+Vf+H8,E0=fs,L0=E0+Vf,Kf=L0+1,M0=Kf+1,C0=us*zf,Ff=C0+1,W8=2*Ho,Z8=Math.floor(Ho/2),Uf=1*Ho,Gf=1*Ho,V8=2*Ho,Bf=20,z8=(()=>{let e=[];for(let t=0;t<us;t++){for(let n=0;n<fs;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e.push("STFGOD0","STFDEAD0"),e})();function Yf(){let e=["STBAR","STARMS","STTPRCNT","STTMINUS","STFB0","STFDEAD0","STFGOD0"];for(let t=0;t<10;t++)e.push(`STTNUM${t}`,`STYSNUM${t}`);for(let t=2;t<=7;t++)e.push(`STGNUM${t}`);for(let t=0;t<6;t++)e.push(`STKEYS${t}`);for(let t=0;t<5;t++){for(let n=0;n<3;n++)e.push(`STFST${t}${n}`);e.push(`STFTR${t}0`,`STFTL${t}0`,`STFOUCH${t}`,`STFEVL${t}`,`STFKILL${t}`)}return e}var Hf=168;function jf(e){let t=Math.max(0,Math.min(Math.trunc(e),100));return Math.min(us-1,Math.floor((100-t)*us/101))}function Ir(e){return jf(e)*zf}function Bo(e,t,n,r,a,o){let i=Math.trunc(t),s=i<0,l=Math.abs(i),c=n;do e.push({name:`${a}${l%10}`,x:c-o,y:r,sid:6}),c-=o,l=Math.floor(l/10);while(l>0);s&&a==="STTNUM"&&e.push({name:"STTMINUS",x:c-8,y:r,sid:6})}function K8(e){return e.health<=0?"STFDEAD0":e.cheatGod||e.powers[0]>0?"STFGOD0":`STFST${jf(e.health)}1`}function qf(e={}){let t=e.random??Nf,n=1,r=0,a=0,o=-1,i=100,s=Array.from({length:9},(h,m)=>m===0||m===1);function l(h){r=0,a=0,o=-1,h?(i=h.health,s=h.weaponOwned.map(Boolean),h.health<=0?n=Ff:h.cheatGod||h.powers[0]>0?n=C0:n=Ir(h.health)+1):(i=100,s=Array.from({length:9},(m,b)=>b===0||b===1),n=1)}function c(h){let m=t();if(a<10&&h.health<=0&&(a=9,n=Ff,r=1),a<9&&h.bonusCount>0){let b=!1;for(let x=0;x<h.weaponOwned.length;x++){let S=!!h.weaponOwned[x];!!s[x]!==S&&(b=!0,s[x]=S)}b&&(a=8,r=W8,n=Ir(h.health)+Kf)}if(a<8&&h.damageCount>0&&h.attacker&&h.mo&&h.attacker!==h.mo)if(i-h.health>Bf)a=8,r=Gf,n=Ir(h.health)+L0;else{a=7;let b=Nt(h.mo.x,h.mo.y,h.attacker.x,h.attacker.y),x=h.mo.angle>>>0,S=b-x>>>0,d=S>Xt?-S>>>0:S;r=Uf,n=Ir(h.health),d<ia?n+=M0:S>Xt?n+=E0:n+=E0+1}a<7&&h.damageCount>0&&(i-h.health>Bf?(a=7,r=Gf,n=Ir(h.health)+L0):(a=6,r=Uf,n=Ir(h.health)+M0)),a<6&&(h.attackDown?o===-1?o=V8:--o===0&&(a=5,n=Ir(h.health)+M0,r=1,o=1):o=-1),a<5&&(h.cheatGod||h.powers[0]>0)&&(a=4,n=C0,r=1),r===0&&(n=Ir(h.health)+(m>>>0)%fs,r=Z8,a=0),r--,i=h.health}function u(){return z8[n]??"STFST01"}function f(h,m=1){return Y8(h,u(),m)}return{reset:l,tick:c,faceLump:u,build:f}}function Y8(e,t,n=1){let r=typeof t=="string"?t:void 0,a=typeof t=="number"?t:n,o=[];for(let f of x1(a,!0,128,32))o.push({name:cs,x:f.x,y:f.y});o.push({name:"STBAR",x:0,y:Hf}),o.push({name:"STARMS",x:104,y:Hf});let i=j8(e);i>=0&&Bo(o,Math.max(0,Math.trunc(e.ammo[i])),44,171,"STTNUM",14),Bo(o,Math.max(0,Math.trunc(e.health)),90,171,"STTNUM",14),o.push({name:"STTPRCNT",x:90,y:171}),Bo(o,Math.max(0,Math.trunc(e.armorPoints)),221,171,"STTNUM",14),o.push({name:"STTPRCNT",x:221,y:171});let s=[111,123,135,111,123,135],l=[172,172,172,182,182,182];for(let f=0;f<6;f++){let h=e.weaponOwned[f+1]?"STYSNUM":"STGNUM";o.push({name:`${h}${f+2}`,x:s[f],y:l[f]})}o.push({name:r??K8(e),x:143,y:168});let c=[173,179,191,185];for(let f=0;f<4;f++)Bo(o,Math.max(0,Math.trunc(e.ammo[f])),288,c[f],"STYSNUM",4),Bo(o,Math.max(0,Math.trunc(e.maxAmmo[f])),314,c[f],"STYSNUM",4);let u=[171,181,191];for(let f=0;f<3;f++)e.cards[f+3]?o.push({name:`STKEYS${f+3}`,x:239,y:u[f]}):e.cards[f]&&o.push({name:`STKEYS${f}`,x:239,y:u[f]});return o}function j8(e){let t=ft[e.readyWeapon].ammo;return t===bt.am_noammo?-1:t}var R0=0;var fr=2;var Zt=4,Mt=32*65536,Dr=-2147483648,Wo=2147483647,ja=4*65536,zn=41*65536;var Zo=[],qa=0,ds=0,Xf=0,$f=0,Qf,Jf;function e2(e,t){let n=e.blockMap;qa=n.width,ds=n.height,Xf=n.originX<<16,$f=n.originY<<16,Zo=new Array(qa*ds).fill(null),Qf=t.sectorAt,Jf=t.subSectorAt}function sa(e){e.flags&F.MF_NOSECTOR||(e.snext&&(e.snext.sprev=e.sprev),e.sprev?e.sprev.snext=e.snext:e.sector&&(e.sector.thingList=e.snext),e.snext=e.sprev=null,e.sector=null),e.flags&F.MF_NOBLOCKMAP||(e.bnext&&(e.bnext.bprev=e.bprev),e.bprev?e.bprev.bnext=e.bnext:e.blockIndex>=0&&(Zo[e.blockIndex]=e.bnext),e.bnext=e.bprev=null,e.blockIndex=-1)}function dr(e){if(e.subSector=Jf(e.x,e.y),!(e.flags&F.MF_NOSECTOR)){let t=Qf(e.x,e.y);e.sector=t,e.sprev=null,e.snext=t.thingList,t.thingList&&(t.thingList.sprev=e),t.thingList=e}if(!(e.flags&F.MF_NOBLOCKMAP)){let t=e.x-Xf>>23,n=e.y-$f>>23;if(t>=0&&t<qa&&n>=0&&n<ds){let r=n*qa+t,a=Zo[r];e.bprev=null,e.bnext=a,a&&(a.bprev=e),Zo[r]=e,e.blockIndex=r}else e.bnext=e.bprev=null,e.blockIndex=-1}}function Ln(e,t,n){if(e<0||t<0||e>=qa||t>=ds)return!0;let r=Zo[t*qa+e];for(;r;){let a=r.bnext;if(!n(r))return!1;r=a}return!0}function Cn(e,t){return e=Math.abs(e)|0,t=Math.abs(t)|0,e<t?e+t-(e>>1)|0:e+t-(t>>1)|0}function Vt(e,t,n){if(n.dx===0)return e<=n.v1x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.v1y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.v1x|0,a=t-n.v1y|0,o=ce(n.dy>>16,r);return ce(a,n.dx>>16)<o?0:1}function X8(e){return{x:e.v1x,y:e.v1y,dx:e.dx,dy:e.dy}}function ms(e,t,n){if(n.dx===0)return e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,a=t-n.y|0;if((n.dy^n.dx^r^a)&2147483648)return(n.dy^r)&2147483648?1:0;let o=ce(n.dy>>8,r>>8);return ce(a>>8,n.dx>>8)<o?0:1}function r2(e,t){return e===0?1:t===0?0:(t^e)<0?3:2}function mr(e){if(e.sideNum[1]===-1||!e.frontSector||!e.backSector)return{top:0,bottom:0,range:0,lowFloor:0};let t=e.frontSector,n=e.backSector,r=t.ceilingHeight<n.ceilingHeight?t.ceilingHeight:n.ceilingHeight,a,o;return t.floorHeight>n.floorHeight?(a=t.floorHeight,o=n.floorHeight):(a=n.floorHeight,o=t.floorHeight),{top:r,bottom:a,range:r-a|0,lowFloor:o}}var $t=0,Qt=1,Jt=2,en=3;function a2(e,t){let n,r;switch(t.slopeType){case 0:n=e[$t]>t.v1y?1:0,r=e[Qt]>t.v1y?1:0,t.dx<0&&(n^=1,r^=1);break;case 1:n=e[en]<t.v1x?1:0,r=e[Jt]<t.v1x?1:0,t.dy<0&&(n^=1,r^=1);break;case 2:n=Vt(e[Jt],e[$t],t),r=Vt(e[en],e[Qt],t);break;case 3:n=Vt(e[en],e[$t],t),r=Vt(e[Jt],e[Qt],t);break;default:return-1}return n===r?n:-1}var Nn=1,Vo=2,$8=4,I0=8,D0=128,O0=0,o2=0;function Or(){return++O0}function i2(){O0=0,o2=0}var kt={x:0,y:0,dx:0,dy:0};function s2(){return Array.from({length:D0},()=>({frac:0,isALine:!1,line:null,thing:null}))}var F0={trace:kt,intercepts:s2(),count:0,earlyOut:!1},U0={trace:{x:0,y:0,dx:0,dy:0},intercepts:s2(),count:0,earlyOut:!1},G0,ps;function l2(e){G0=e,ps=e.source}function c2(e,t){let n=ce(t.dy>>8,e.dx)-ce(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=ce(t.x-e.x>>8,t.dy)+ce(e.y-t.y>>8,t.dx)|0;return ht(r,n)}function u2(e,t){let n=e.trace,r,a;if(n.dx>65536*16||n.dy>65536*16||n.dx<-65536*16||n.dy<-65536*16?(r=ms(t.v1x,t.v1y,n),a=ms(t.v2x,t.v2y,n)):(r=Vt(n.x,n.y,t),a=Vt(n.x+n.dx|0,n.y+n.dy|0,t)),r===a)return!0;let o=X8(t),i=c2(n,o);if(i<0)return!0;if(e.earlyOut&&i<65536&&!t.backSector)return!1;if(e.count<D0){let s=e.intercepts[e.count++];s.frac=i,s.isALine=!0,s.line=t,s.thing=null}return!0}function f2(e,t){let n=e.trace,r=(n.dx^n.dy)>0,a,o,i,s;r?(a=t.x-t.radius|0,o=t.y+t.radius|0,i=t.x+t.radius|0,s=t.y-t.radius|0):(a=t.x-t.radius|0,o=t.y-t.radius|0,i=t.x+t.radius|0,s=t.y+t.radius|0);let l=ms(a,o,n),c=ms(i,s,n);if(l===c)return!0;let u={x:a,y:o,dx:i-a|0,dy:s-o|0},f=c2(n,u);if(f<0)return!0;if(e.count<D0){let h=e.intercepts[e.count++];h.frac=f,h.isALine=!1,h.line=null,h.thing=t}return!0}var Q8=e=>u2(F0,e),J8=e=>f2(F0,e),eh=e=>u2(U0,e),th=e=>f2(U0,e);function nh(e,t,n){let r=e.count,a=e.intercepts,o=r;for(;o-- >0;){let i=2147483647,s=-1;for(let l=0;l<r;l++)a[l].frac<i&&(i=a[l].frac,s=l);if(i>n||s<0)return!0;if(!t(a[s]))return!1;a[s].frac=2147483647}return!0}function B0(e,t,n,r=O0){for(let a of Sl(ps,e,t)){let o=G0.lines[a];if(o&&o.validCount!==r&&(o.validCount=r,!n(o)))return!1}return!0}function rh(e,t,n,r){for(let a of Sl(ps,e,t)){let o=G0.lines[a];if(o&&o.amValidCount!==r&&(o.amValidCount=r,!n(o)))return!1}return!0}function Kn(e,t,n,r,a,o){let i=(a&I0)!==0,s=i?U0:F0,l=i?++o2:Or();s.earlyOut=(a&$8)!==0,s.count=0;let c=ps.blockMap,u=c.originX<<16,f=c.originY<<16;(e-u&8388607)===0&&(e=e+65536|0),(t-f&8388607)===0&&(t=t+65536|0),s.trace.x=e,s.trace.y=t,s.trace.dx=n-e|0,s.trace.dy=r-t|0,e=e-u|0,t=t-f|0;let h=e>>23,m=t>>23;n=n-u|0,r=r-f|0;let b=n>>23,x=r>>23,S,d,g,v,p;b>h?(S=1,g=65536-(e>>7&65535),p=ht(r-t|0,Math.abs(n-e)|0)):b<h?(S=-1,g=e>>7&65535,p=ht(r-t|0,Math.abs(n-e)|0)):(S=0,g=65536,p=256*65536);let w=(t>>7)+ce(g,p)|0;x>m?(d=1,g=65536-(t>>7&65535),v=ht(n-e|0,Math.abs(r-t)|0)):x<m?(d=-1,g=t>>7&65535,v=ht(n-e|0,Math.abs(r-t)|0)):(d=0,g=65536,v=256*65536);let C=(e>>7)+ce(g,v)|0,R=h,y=m;for(let A=0;A<64;A++){if(a&Nn){if(i){if(!rh(R,y,eh,l))return!1}else if(!B0(R,y,Q8,l))return!1}if(a&Vo&&!Ln(R,y,i?th:J8))return!1;if(R===b&&y===x)break;w>>16===y?(w=w+p|0,R+=S):C>>16===R&&(C=C+v|0,y+=d)}return nh(s,o,65536)}function d2(e){i2();let t=e.sectors.map((s,l)=>({floorHeight:s.floorHeight<<16,ceilingHeight:s.ceilingHeight<<16,floorPic:s.floorPic,ceilingPic:s.ceilingPic,lightLevel:s.lightLevel,special:s.special,tag:s.tag,index:l,thingList:null,specialData:null,soundX:0,soundY:0,soundOrg:{x:0,y:0},soundTarget:null,soundTraversed:0,validCount:0,blockBox:[0,0,0,0],lineIndices:[]})),n=e.lineDefs.map((s,l)=>{let c=e.vertexes[s.v1],u=e.vertexes[s.v2],f=c.x<<16,h=c.y<<16,m=u.x<<16,b=u.y<<16,x=m-f|0,S=b-h|0,d=[0,0,0,0];d[$t]=Math.max(h,b),d[Qt]=Math.min(h,b),d[Jt]=Math.min(f,m),d[en]=Math.max(f,m);let g=s.sideNum[0]>=0?e.sideDefs[s.sideNum[0]]:void 0,v=s.sideNum[1]>=0?e.sideDefs[s.sideNum[1]]:void 0;return{index:l,v1x:f,v1y:h,v2x:m,v2y:b,dx:x,dy:S,flags:s.flags,special:s.special,tag:s.tag,sideNum:[s.sideNum[0],s.sideNum[1]],bbox:d,slopeType:r2(x,S),frontSector:g?t[g.sector]??null:null,backSector:v?t[v.sector]??null:null,validCount:0,amValidCount:0,seen:!1}});for(let s=0;s<n.length;s++){let l=n[s];l.frontSector&&l.frontSector.lineIndices.push(s),l.backSector&&l.backSector!==l.frontSector&&l.backSector.lineIndices.push(s)}let r=e.blockMap,a=r.originX<<16,o=r.originY<<16;for(let s of t){let l=-1/0,c=1/0,u=1/0,f=-1/0;for(let m of s.lineIndices){let b=n[m];l=Math.max(l,b.v1y,b.v2y),c=Math.min(c,b.v1y,b.v2y),u=Math.min(u,b.v1x,b.v2x),f=Math.max(f,b.v1x,b.v2x)}Number.isFinite(l)||(l=c=u=f=0),s.soundX=(u+f)/2|0,s.soundY=(l+c)/2|0,s.soundOrg.x=s.soundX,s.soundOrg.y=s.soundY;let h=(m,b)=>m<0?0:m>=b?b-1:m;s.blockBox[$t]=h(l-o+Mt>>23,r.height),s.blockBox[Qt]=h(c-o-Mt>>23,r.height),s.blockBox[en]=h(f-a+Mt>>23,r.width),s.blockBox[Jt]=h(u-a-Mt>>23,r.width)}let i=e.nodes.map(s=>({x:s.x<<16,y:s.y<<16,dx:s.dx<<16,dy:s.dy<<16,children:[s.children[0],s.children[1]]}));return{sectors:t,lines:n,nodes:i,source:e}}var Fr=[],H0=!1;function m2(){Fr=[],H0=!1}function St(e){Fr.push(e)}function kn(e){e.removed=!0}function p2(){H0=!0;for(let t=0;t<Fr.length;t++){let n=Fr[t];n.removed||n.tick&&n.tick()}H0=!1;let e=!1;for(let t of Fr)if(t.removed){e=!0;break}e&&(Fr=Fr.filter(t=>!t.removed))}function $a(){return Fr}var S2=new Map,h2=new Set;function g2(e){for(let[t,n]of Object.entries(e))S2.set(t,n)}function b2(e,t){let n=S2.get(e);return n?(n(t),!0):(h2.has(e)||(h2.add(e),console.warn(`action ${e}() not implemented \u2014 state will animate but do nothing`)),!1)}var x2=32768,ah=4,la;function y2(e){la=e}var Rn={x:0,y:0,dx:0,dy:0},Z0=0,V0=0,zo=0,hs=0,Ss=0;function Qa(e,t,n){if(n.dx===0)return e===n.x?2:e<=n.x?n.dy>0?1:0:n.dy<0?1:0;if(n.dy===0)return e===n.y?2:t<=n.y?n.dx<0?1:0:n.dx>0?1:0;let r=e-n.x|0,a=t-n.y|0,o=Math.imul(n.dy>>16,r>>16),i=Math.imul(a>>16,n.dx>>16);return i<o?0:o===i?2:1}function oh(e,t){let n=ce(t.dy>>8,e.dx)-ce(t.dx>>8,e.dy)|0;if(n===0)return 0;let r=ce(t.x-e.x>>8,t.dy)+ce(e.y-t.y>>8,t.dx)|0;return ht(r,n)}function v2(e,t){let n=la.source,r=n.subSectors[e];if(!r)return!0;for(let a=0;a<r.numSegs;a++){let o=n.segs[r.firstSeg+a];if(!o)continue;let i=la.lines[o.lineDef];if(!i||i.validCount===t)continue;i.validCount=t;let s=Qa(i.v1x,i.v1y,Rn),l=Qa(i.v2x,i.v2y,Rn);if(s===l)continue;let c={x:i.v1x,y:i.v1y,dx:i.dx,dy:i.dy};if(s=Qa(Rn.x,Rn.y,c),l=Qa(Z0,V0,c),s===l)continue;if(!(i.flags&ah))return!1;let u=i.frontSector,f=i.backSector;if(!u||!f)return!1;if(u.floorHeight===f.floorHeight&&u.ceilingHeight===f.ceilingHeight)continue;let h=u.ceilingHeight<f.ceilingHeight?u.ceilingHeight:f.ceilingHeight,m=u.floorHeight>f.floorHeight?u.floorHeight:f.floorHeight;if(m>=h)return!1;let b=oh(Rn,c);if(u.floorHeight!==f.floorHeight){let x=ht(m-zo|0,b);x>Ss&&(Ss=x)}if(u.ceilingHeight!==f.ceilingHeight){let x=ht(h-zo|0,b);x<hs&&(hs=x)}if(hs<=Ss)return!1}return!0}function W0(e,t){if(e&x2)return v2(e===-1?0:e&~x2,t);let n=la.nodes[e];if(!n)return!0;let r=Qa(Rn.x,Rn.y,n);return r===2&&(r=0),W0(n.children[r],t)?r===Qa(Z0,V0,n)?!0:W0(n.children[r^1],t):!1}function In(e,t){let n=la.source,r=_2(e),a=_2(t),o=r*la.sectors.length+a,i=o>>3,s=1<<(o&7);if(n.reject.length>i&&n.reject[i]&s)return!1;let l=Or();return zo=e.z+e.height-(e.height>>2)|0,hs=t.z+t.height-zo|0,Ss=t.z-zo|0,Rn.x=e.x,Rn.y=e.y,Z0=t.x,V0=t.y,Rn.dx=t.x-e.x|0,Rn.dy=t.y-e.y|0,W0(la.nodes.length-1,l)}function _2(e){return e.sector?e.sector.index:0}var ih=4,sh=64,Ja=0,w2=1,T2=2,M2=3,E2=4,L2=5,C2=6,gs=7,tn=8,N2=4,k2=64*65536,eo=2048*65536,R2=[65536,47e3,0,-47e3,-65536,-47e3,0,47e3],I2=[0,47e3,65536,47e3,0,-47e3,-65536,-47e3],lh=[E2,L2,C2,gs,Ja,w2,T2,M2,tn],ch=[M2,w2,L2,gs],Be;function D2(e){Be=e}function O2(e,t){let n=0,r=e.lastLook-1&3,a=Be.players();for(;;e.lastLook=e.lastLook+1&3){if(!a[e.lastLook])continue;if(n++===2||e.lastLook===r)return!1;let o=a[e.lastLook];if(!(o.health<=0)&&o.mo&&In(e,o.mo)){if(!t){let i=Nt(e.x,e.y,o.mo.x,o.mo.y)-e.angle>>>0;if(i>Dt&&i<Go&&Cn(o.mo.x-e.x,o.mo.y-e.y)>k2)continue}return e.target=o.mo,!0}}}var F2=null;function K0(e,t,n){if(e.validCount===n&&e.soundTraversed<=t+1)return;e.validCount=n,e.soundTraversed=t+1,e.soundTarget=F2;let r=Be.lines();for(let a of e.lineIndices){let o=r[a];if(!(o.flags&ih)||mr(o).range<=0)continue;let i=o.frontSector===e?o.backSector:o.frontSector;i&&(o.flags&sh?t||K0(i,1,n):K0(i,t,n))}}function U2(e,t){F2=e;let n=Or();t.sector&&K0(t.sector,0,n)}function G2(e){e.threshold=0;let t=e.sector?.soundTarget??null,n=!1;if(t&&t.flags&F.MF_SHOOTABLE&&(e.target=t,n=e.flags&F.MF_AMBUSH?In(e,t):!0),!n&&!O2(e,!1))return;let r=Re[e.type].seeSound,a=r;switch(r){case"sfx_posit1":case"sfx_posit2":case"sfx_posit3":a="sfx_posit"+(1+me()%3);break;case"sfx_bgsit1":case"sfx_bgsit2":a="sfx_bgsit"+(1+me()%2);break;default:break}if(r!=="sfx_None"){let o=e.type===$.MT_SPIDER||e.type===$.MT_CYBORG;k(o?null:e,a)}uh?.(e),nt(e,Re[e.type].seeState)}var uh=null;function no(e){if(!e.target)return!1;let t=e.target;return Cn(t.x-e.x,t.y-e.y)>=k2-20*65536+t.radius?!1:In(e,t)}function fh(e){if(!e.target||!In(e,e.target))return!1;if(e.flags&F.MF_JUSTHIT)return e.flags&=~F.MF_JUSTHIT,!0;if(e.reactionTime)return!1;let t=Cn(e.x-e.target.x,e.y-e.target.y)-64*65536|0;if(Re[e.type].meleeState===0&&(t-=128*65536),t>>=16,e.type===$.MT_VILE&&t>896)return!1;if(e.type===$.MT_UNDEAD){if(t<196)return!1;t>>=1}return(e.type===$.MT_CYBORG||e.type===$.MT_SPIDER||e.type===$.MT_SKULL)&&(t>>=1),t>200&&(t=200),e.type===$.MT_CYBORG&&t>160&&(t=160),me()>=t}function B2(e){if(e.moveDir===tn)return!1;if(e.moveDir>=8)throw new Error("bad moveDir");let t=Re[e.type].speed,n=e.x+t*R2[e.moveDir]|0,r=e.y+t*I2[e.moveDir]|0;if(!Be.tryMove(e,n,r)){if(e.flags&F.MF_FLOAT&&Be.floatOk?.())return e.z<(Be.tmFloorZ?.()??e.z)?e.z=e.z+ja|0:e.z=e.z-ja|0,e.flags|=F.MF_INFLOAT,!0;let a=Be.takeSpecHits();if(a.length===0)return!1;e.moveDir=tn;let o=!1;for(let i=a.length-1;i>=0;i--)Be.useSpecialLine(e,a[i].lineIndex,0)&&(o=!0);return o}return e.flags&=~F.MF_INFLOAT,e.flags&F.MF_FLOAT||(e.z=e.floorZ),!0}function ca(e){return B2(e)?(e.moveCount=me()&15,!0):!1}function P2(e){if(!e.target)return;let t=e.moveDir,n=lh[t],r=e.target.x-e.x|0,a=e.target.y-e.y|0,o=[0,0,0];if(r>10*65536?o[1]=Ja:r<-10*65536?o[1]=E2:o[1]=tn,a<-10*65536?o[2]=C2:a>10*65536?o[2]=T2:o[2]=tn,!(o[1]!==tn&&o[2]!==tn&&(e.moveDir=ch[((a<0?1:0)<<1)+(r>0?1:0)],e.moveDir!==n&&ca(e)))){if(me()>200||Math.abs(a)>Math.abs(r)){let i=o[1];o[1]=o[2],o[2]=i}if(o[1]===n&&(o[1]=tn),o[2]===n&&(o[2]=tn),!(o[1]!==tn&&(e.moveDir=o[1],ca(e)))&&!(o[2]!==tn&&(e.moveDir=o[2],ca(e)))&&!(t!==tn&&(e.moveDir=t,ca(e)))){if(me()&1){for(let i=Ja;i<=gs;i++)if(i!==n&&(e.moveDir=i,ca(e)))return}else for(let i=gs;i!==Ja-1;i--)if(i!==n&&(e.moveDir=i,ca(e)))return;n!==tn&&(e.moveDir=n,ca(e))||(e.moveDir=tn)}}}function yt(e){e.target&&(e.flags&=~F.MF_AMBUSH,e.angle=Nt(e.x,e.y,e.target.x,e.target.y),e.target.flags&F.MF_SHADOW&&(e.angle=e.angle+(me()-me()<<21)>>>0))}function H2(e){if(!e.target)return;yt(e),k(e,"sfx_pistol");let t=e.angle,n=Be.aimLineAttack(e,t,eo),r=me()-me()<<20|0,a=(me()%5+1)*3;Be.lineAttack(e,t+r>>>0,eo,n,a)}function W2(e){if(!e.target)return;k(e,"sfx_shotgn"),yt(e);let t=e.angle,n=Be.aimLineAttack(e,t,eo);for(let r=0;r<3;r++){let a=t+(me()-me()<<20)>>>0,o=(me()%5+1)*3;Be.lineAttack(e,a,eo,n,o)}}function Z2(e){if(e.target){if(yt(e),no(e)){k(e,"sfx_claw");let t=(me()%8+1)*3;Be.damageMobj(e.target,e,e,t);return}Be.spawnMissile(e,e.target,$.MT_TROOPSHOT)}}function V2(e){if(e.target&&(yt(e),no(e))){let t=(me()%10+1)*4;Be.damageMobj(e.target,e,e,t)}}function z2(e){if(e.target){if(yt(e),no(e)){let t=(me()%6+1)*10;Be.damageMobj(e.target,e,e,t);return}Be.spawnMissile(e,e.target,$.MT_HEADSHOT)}}function K2(e){e.target&&(yt(e),Be.spawnMissile(e,e.target,$.MT_ROCKET))}function Y2(e){if(e.target){if(no(e)){k(e,"sfx_claw");let t=(me()%8+1)*10;Be.damageMobj(e.target,e,e,t);return}Be.spawnMissile(e,e.target,$.MT_BRUISERSHOT)}}function j2(e){if(!e.target)return;yt(e),e.z=e.z+16*65536|0;let t=Be.spawnMissile(e,e.target,$.MT_TRACER);e.z=e.z-16*65536|0,t.x=t.x+t.momx|0,t.y=t.y+t.momy|0,t.tracer=e.target}var A2=201326592;function q2(e){if(Be.gameTic()&3)return;Be.spawnPuff(e.x,e.y,e.z,!1);let t=Be.spawnMobj(e.x-e.momx|0,e.y-e.momy|0,e.z,$.MT_SMOKE);t.momz=65536,t.tics-=me()&3,t.tics<1&&(t.tics=1);let n=e.tracer;if(!n||n.health<=0)return;let r=Nt(e.x,e.y,n.x,n.y);r!==e.angle&&(r-e.angle>>>0>2147483648?(e.angle=e.angle-A2>>>0,r-e.angle>>>0<2147483648&&(e.angle=r)):(e.angle=e.angle+A2>>>0,r-e.angle>>>0>2147483648&&(e.angle=r)));let a=e.angle>>>19&8191,o=Re[e.type].speed;e.momx=ce(o,dt[a]),e.momy=ce(o,ut[a]);let i=Cn(n.x-e.x,n.y-e.y);i=i/o|0,i<1&&(i=1),((n.z+40*65536-e.z)/i|0)<e.momz?e.momz=e.momz-65536/8|0:e.momz=e.momz+65536/8|0}function X2(e){e.target&&(yt(e),k(e,"sfx_skeswg"))}function $2(e){if(e.target&&(yt(e),no(e))){let t=(me()%10+1)*6;k(e,"sfx_skepch"),Be.damageMobj(e.target,e,e,t)}}function Q2(e){yt(e),k(e,"sfx_manatk")}var to=Dt/8;function J2(e){if(!e.target)return;yt(e),e.angle=e.angle+to>>>0,Be.spawnMissile(e,e.target,$.MT_FATSHOT);let t=Be.spawnMissile(e,e.target,$.MT_FATSHOT);t.angle=t.angle+to>>>0;let n=t.angle>>>19&8191,r=Re[t.type].speed;t.momx=ce(r,dt[n]),t.momy=ce(r,ut[n])}function e3(e){if(!e.target)return;yt(e),e.angle=e.angle-to>>>0,Be.spawnMissile(e,e.target,$.MT_FATSHOT);let t=Be.spawnMissile(e,e.target,$.MT_FATSHOT);t.angle=t.angle-to*2>>>0;let n=t.angle>>>19&8191,r=Re[t.type].speed;t.momx=ce(r,dt[n]),t.momy=ce(r,ut[n])}function t3(e){if(!e.target)return;yt(e);let t=Be.spawnMissile(e,e.target,$.MT_FATSHOT);t.angle=t.angle-to/2>>>0;let n=t.angle>>>19&8191,r=Re[t.type].speed;t.momx=ce(r,dt[n]),t.momy=ce(r,ut[n]),t=Be.spawnMissile(e,e.target,$.MT_FATSHOT),t.angle=t.angle+to/2>>>0,n=t.angle>>>19&8191,r=Re[t.type].speed,t.momx=ce(r,dt[n]),t.momy=ce(r,ut[n])}var z0=20*65536;function Y0(e){if(!e.target)return;let t=e.target;e.flags|=F.MF_SKULLFLY,k(e,Re[e.type].attackSound),yt(e);let n=e.angle>>>19&8191;e.momx=ce(z0,dt[n]),e.momy=ce(z0,ut[n]);let r=Cn(t.x-e.x,t.y-e.y);r=r/z0|0,r<1&&(r=1),e.momz=(t.z+(t.height>>1)-e.z)/r|0}function n3(e){if(!e.target)return;k(e,"sfx_shotgn"),yt(e);let t=e.angle,n=Be.aimLineAttack(e,t,eo),r=t+(me()-me()<<20)>>>0,a=(me()%5+1)*3;Be.lineAttack(e,r,eo,n,a)}function r3(e){yt(e),!(me()<40)&&(!e.target||e.target.health<=0||!In(e,e.target))&&nt(e,Re[e.type].seeState)}function a3(e){yt(e),!(me()<10)&&(!e.target||e.target.health<=0||!In(e,e.target))&&nt(e,Re[e.type].seeState)}function o3(e){e.target&&(yt(e),Be.spawnMissile(e,e.target,$.MT_ARACHPLAZ))}function i3(e){Be.radiusAttack(e,e.target,128)}function s3(e){let t=Be.commercial?.()&&e.health<-50?"sfx_pdiehi":"sfx_pldeth";k(e,t)}function l3(e){k(e,"sfx_metal"),ro(e)}function c3(e){k(e,"sfx_bspwlk"),ro(e)}function u3(e){k(e,"sfx_hoof"),ro(e)}function f3(e){Be.bossDeath?.(e)}function d3(e){bs(e),Be.keenDie?.(e)}function m3(e){k(e,"sfx_vilatk")}function p3(e){k(e,"sfx_flamst"),Ko(e)}function h3(e){k(e,"sfx_flame"),Ko(e)}function Ko(e){let t=e.tracer;if(!t||!e.target||!In(e.target,t))return;let n=t.angle>>>19&8191;Be.unsetThingPosition(e),e.x=t.x+ce(24*65536,dt[n])|0,e.y=t.y+ce(24*65536,ut[n])|0,e.z=t.z,Be.setThingPosition(e)}function S3(e){if(!e.target)return;yt(e);let t=Be.spawnMobj(e.target.x,e.target.y,e.target.z,$.MT_FIRE);e.tracer=t,t.target=e,t.tracer=e.target,Ko(t)}function g3(e){if(!e.target||(yt(e),!In(e,e.target)))return;k(e,"sfx_barexp"),Be.damageMobj(e.target,e,e,20),e.target.momz=1e3*65536/Re[e.target.type].mass|0;let t=e.tracer;if(!t)return;let n=e.angle>>>19&8191;t.x=e.target.x-ce(24*65536,dt[n])|0,t.y=e.target.y-ce(24*65536,ut[n])|0,Be.radiusAttack(t,e,70)}function b3(e){if(e.moveDir!==tn&&Be.checkPosition&&Be.blockMapOrigin){let t=Be.checkPosition,n=Be.blockThingsIterator??Ln,{x:r,y:a}=Be.blockMapOrigin(),o=e.x+Re[e.type].speed*R2[e.moveDir]|0,i=e.y+Re[e.type].speed*I2[e.moveDir]|0,s=o-r-Mt*2>>23,l=o-r+Mt*2>>23,c=i-a-Mt*2>>23,u=i-a+Mt*2>>23,f=null,h=m=>{if(!(m.flags&F.MF_CORPSE)||m.tics!==-1)return!0;let b=Re[m.type];if(b.raiseState===et.S_NULL)return!0;let x=b.radius+Re[$.MT_VILE].radius|0;if(Math.abs(m.x-o)>x||Math.abs(m.y-i)>x)return!0;f=m,f.momx=f.momy=0,f.height<<=2;let S=t(f,f.x,f.y);return f.height>>=2,!S};for(let m=s;m<=l;m++)for(let b=c;b<=u;b++)if(!n(m,b,h)&&f){let x=f,S=e.target;e.target=x,yt(e),e.target=S,nt(e,et.S_VILE_HEAL1),k(x,"sfx_slop");let d=Re[x.type];nt(x,d.raiseState),x.height<<=2,x.flags=d.flags,x.health=d.spawnHealth,x.target=null;return}}ro(e)}function x3(e,t,n){if(n()>20)return;let r=t>>>19&8191,a=4*65536+(3*(Re[e.type].radius+Re[$.MT_SKULL].radius)/2|0)|0,o=e.x+ce(a,dt[r])|0,i=e.y+ce(a,ut[r])|0,s=e.z+8*65536|0,l=Be.spawnMobj(o,i,s,$.MT_SKULL);if(!Be.tryMove(l,l.x,l.y)){Be.damageMobj(l,e,e,1e4);return}l.target=e.target,Y0(l)}function v3(e){e.target&&(yt(e),Be.painShootSkull?.(e,e.angle))}function _3(e){bs(e),Be.painShootSkull?.(e,e.angle+Dt>>>0),Be.painShootSkull?.(e,e.angle+Xt>>>0),Be.painShootSkull?.(e,e.angle+Go>>>0)}function y3(e){}function P3(e){}function A3(e){}function w3(e){}function T3(e){}function M3(e){}function E3(e){}function L3(e){}function bs(e){e.flags&=~F.MF_SOLID}function C3(e){let t=Re[e.type].deathSound,n=t;switch(t){case"sfx_None":case"0":return;case"sfx_podth1":case"sfx_podth2":case"sfx_podth3":n="sfx_podth"+(1+me()%3);break;case"sfx_bgdth1":case"sfx_bgdth2":n="sfx_bgdth"+(1+me()%2);break;default:break}let r=e.type===$.MT_SPIDER||e.type===$.MT_CYBORG;k(r?null:e,n)}function N3(e){k(e,"sfx_slop")}function k3(e){let t=Re[e.type].painSound;t!=="sfx_None"&&k(e,t)}function ro(e){if(e.reactionTime&&e.reactionTime--,e.threshold&&(!e.target||e.target.health<=0?e.threshold=0:e.threshold--),e.moveDir<8){e.angle=(e.angle&7<<29)>>>0;let a=e.angle-(e.moveDir<<29)|0;a>0?e.angle=e.angle-Dt/2>>>0:a<0&&(e.angle=e.angle+Dt/2>>>0)}if(!e.target||!(e.target.flags&F.MF_SHOOTABLE)){if(O2(e,!0))return;nt(e,Re[e.type].spawnState);return}let t=Be.skill?.()??fr,n=Be.fastMonsters?.()??t===Zt;if(e.flags&F.MF_JUSTATTACKED){e.flags&=~F.MF_JUSTATTACKED,t!==Zt&&!n&&P2(e);return}let r=Re[e.type];if(r.meleeState&&no(e)){r.attackSound!=="sfx_None"&&k(e,r.attackSound),nt(e,r.meleeState);return}if(r.missileState&&(t>=Zt||n||!e.moveCount)&&fh(e)){nt(e,r.missileState),e.flags|=F.MF_JUSTATTACKED;return}(--e.moveCount<0||!B2(e))&&P2(e),r.activeSound!=="sfx_None"&&me()<3&&k(e,r.activeSound)}var j0=65536,Yn=30*65536,xs=4096,R3=59392,I3=0,zt;function D3(e){zt=e}var q0=new WeakMap;function nt(e,t){do{if(t===I3)return e.state=I3,pr(e),!1;let n=gt[t];if(e.state=t,e.tics=n.tics,e.sprite=n.sprite,e.frame=n.frame,n.action&&(b2(n.action,e),e.removed))return!1;t=n.nextState}while(e.tics===0);return!0}function Ot(e,t,n,r){let a=Re[r],o=gt[a.spawnState],i=a.flags,s={x:e,y:t,z:0,angle:0,momx:0,momy:0,momz:0,radius:a.radius,height:a.height,floorZ:0,ceilingZ:0,type:r,state:a.spawnState,tics:o.tics,sprite:o.sprite,frame:o.frame,flags:i,health:a.spawnHealth,subSector:0,player:null,removed:!1,bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1,target:null,tracer:null,lastLook:0,reactionTime:(zt.skill?.()??fr)===Zt?0:a.reactionTime,threshold:0,moveDir:Ja,moveCount:0,spawnPoint:{x:0,y:0,angle:0,type:0,options:0}};s.lastLook=me()%N2,dr(s);let l=zt.sectorAt(e,t);s.floorZ=l.floorHeight,s.ceilingZ=l.ceilingHeight,n===Dr?s.z=s.floorZ:n===Wo?s.z=s.ceilingZ-a.height|0:s.z=n;let c={removed:!1,tick:()=>F3(s),save:{kind:"mobj",data:s},mobj:s};return q0.set(s,c),St(c),s}function O3(e){let t={removed:!1,tick:()=>F3(e),save:{kind:"mobj",data:e},mobj:e};q0.set(e,t),St(t)}function pr(e){sa(e),P1(e),e.removed=!0;let t=q0.get(e);t&&kn(t)}function mh(e){if(e.momx===0&&e.momy===0){e.flags&F.MF_SKULLFLY&&(e.flags&=~F.MF_SKULLFLY,e.momx=e.momy=e.momz=0,nt(e,Re[e.type].spawnState));return}let t=e.player;e.momx>Yn?e.momx=Yn:e.momx<-Yn&&(e.momx=-Yn),e.momy>Yn?e.momy=Yn:e.momy<-Yn&&(e.momy=-Yn);let n=e.momx,r=e.momy;do{let a,o;if(n>Yn/2||r>Yn/2?(a=e.x+(n/2|0)|0,o=e.y+(r/2|0)|0,n>>=1,r>>=1):(a=e.x+n|0,o=e.y+r|0,n=r=0),!zt.tryMove(e,a,o))if(e.player)zt.slideMove(e);else if(e.flags&F.MF_MISSILE){if(zt.ceilingLine?.()?.backSector?.ceilingPic==="F_SKY1"){pr(e);return}zt.explodeMissile(e);return}else e.momx=0,e.momy=0}while(n!==0||r!==0);e.flags&(F.MF_MISSILE|F.MF_SKULLFLY)||e.z>e.floorZ||e.flags&F.MF_CORPSE&&(e.momx>65536/4||e.momx<-65536/4||e.momy>65536/4||e.momy<-65536/4)&&e.floorZ!==zt.sectorAt(e.x,e.y).floorHeight||(e.momx>-xs&&e.momx<xs&&e.momy>-xs&&e.momy<xs&&(!t||t.cmd.forwardMove===0&&t.cmd.sideMove===0)?(t&&e.state-et.S_PLAY_RUN1>>>0<4&&nt(e,et.S_PLAY),e.momx=0,e.momy=0):(e.momx=ce(e.momx,R3),e.momy=ce(e.momy,R3)))}function ph(e){if(e.player&&e.z<e.floorZ&&(e.player.viewHeight-=e.floorZ-e.z|0,e.player.deltaViewHeight=zn-e.player.viewHeight>>3),e.z=e.z+e.momz|0,e.flags&F.MF_FLOAT&&e.target&&!(e.flags&F.MF_SKULLFLY)&&!(e.flags&F.MF_INFLOAT)){let t=Cn(e.x-e.target.x|0,e.y-e.target.y|0),n=e.target.z+(e.height>>1)-e.z|0;n<0&&t<-(n*3)?e.z=e.z-ja|0:n>0&&t<n*3&&(e.z=e.z+ja|0)}if(e.z<=e.floorZ){if(e.flags&F.MF_SKULLFLY&&(e.momz=-e.momz|0),e.momz<0&&(e.player&&e.momz<-j0*8&&(e.player.deltaViewHeight=e.momz>>3,k(e,"sfx_oof")),e.momz=0),e.z=e.floorZ,e.flags&F.MF_MISSILE&&!(e.flags&F.MF_NOCLIP)){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){pr(e);return}zt.explodeMissile(e);return}}else e.flags&F.MF_NOGRAVITY||(e.momz===0?e.momz=-j0*2:e.momz=e.momz-j0|0);if(e.z+e.height>e.ceilingZ&&(e.momz>0&&(e.momz=0),e.z=e.ceilingZ-e.height|0,e.flags&F.MF_SKULLFLY&&(e.momz=-e.momz|0),e.flags&F.MF_MISSILE&&!(e.flags&F.MF_NOCLIP))){if(e.sector?.ceilingPic==="F_SKY1"&&e.target?.player&&e.target.player.pitch!==0){pr(e);return}zt.explodeMissile(e);return}}var hh=8;function Sh(e){let t=e.spawnPoint.x<<16|0,n=e.spawnPoint.y<<16|0;if(zt.checkPosition&&!zt.checkPosition(e,t,n))return;let r=e.sector?e.sector.floorHeight:e.floorZ,a=Ot(e.x,e.y,r,$.MT_TFOG);k(a,"sfx_telept");let o=zt.sectorAt(t,n),i=Ot(t,n,o.floorHeight,$.MT_TFOG);k(i,"sfx_telept");let s=e.spawnPoint,c=Re[e.type].flags&F.MF_SPAWNCEILING?Wo:Dr,u=Ot(t,n,c,e.type);u.spawnPoint={...s},u.angle=ia*(s.angle/45|0)>>>0,s.options&hh&&(u.flags|=F.MF_AMBUSH),u.reactionTime=18,pr(e)}function F3(e){if(!((e.momx!==0||e.momy!==0||e.flags&F.MF_SKULLFLY)&&(mh(e),e.removed))&&!((e.z!==e.floorZ||e.momz!==0)&&(ph(e),e.removed)))if(e.tics!==-1)e.tics--,e.tics<=0&&nt(e,gt[e.state].nextState);else{if(!(e.flags&F.MF_COUNTKILL)||!zt.respawnMonsters?.()||(e.moveCount++,e.moveCount<420)||(zt.levelTime?.()??0)&31||me()>4)return;Sh(e)}}function X0(e){e.momx=e.momy=e.momz=0,nt(e,Re[e.type].deathState),e.tics-=me()&3,e.tics<1&&(e.tics=1),e.flags&=~F.MF_MISSILE,Re[e.type].deathSound!=="sfx_None"&&k(e,Re[e.type].deathSound)}function ao(e,t,n,r){n=n+(me()-me()<<10)|0;let a=Ot(e,t,n,$.MT_PUFF);a.momz=65536,a.tics-=me()&3,a.tics<1&&(a.tics=1),r&&nt(a,et.S_PUFF3)}function U3(e,t,n,r){n=n+(me()-me()<<10)|0;let a=Ot(e,t,n,$.MT_BLOOD);a.momz=65536*2,a.tics-=me()&3,a.tics<1&&(a.tics=1),r<=12&&r>=9?nt(a,et.S_BLOOD2):r<9&&nt(a,et.S_BLOOD3)}function G3(e){e.tics-=me()&3,e.tics<1&&(e.tics=1),e.x=e.x+(e.momx>>1)|0,e.y=e.y+(e.momy>>1)|0,e.z=e.z+(e.momz>>1)|0,zt.tryMove(e,e.x,e.y)||X0(e)}function B3(e,t,n){let r=Ot(e.x,e.y,e.z+32*65536|0,n);Re[n].seeSound!=="sfx_None"&&k(r,Re[n].seeSound),r.target=e;let a=Nt(e.x,e.y,t.x,t.y);t.flags&F.MF_SHADOW&&(a=a+(me()-me()<<20)>>>0),r.angle=a;let o=a>>>19&8191,i=Re[r.type].speed;r.momx=ce(i,dt[o]),r.momy=ce(i,ut[o]);let s=Cn(t.x-e.x,t.y-e.y);return s=s/i|0,s<1&&(s=1),r.momz=(t.z-e.z)/s|0,G3(r),r}var Ur;function H3(e){Ur=e}function W3(e,t){let n=e.player,r=n?n.autoAim!==!1:!0,a=n?n.pitch:0,o=a!==0?ra(a):0,i=e.angle,s=o,l=!1;r&&(s=Ur.aimLineAttack(e,i,1024*65536,o),Ur.lineTarget()||(i=i+(1<<26)>>>0,s=Ur.aimLineAttack(e,i,1024*65536,o),Ur.lineTarget()||(i=i-(2<<26)>>>0,s=Ur.aimLineAttack(e,i,1024*65536,o)),Ur.lineTarget()||(i=e.angle,s=o)),l=!!Ur.lineTarget());let c=Ot(e.x,e.y,e.z+32*65536|0,t);Re[t].seeSound!=="sfx_None"&&k(c,Re[t].seeSound),c.target=e,c.angle=i;let u=i>>>19&8191,f=Re[t].speed;if(a===0)c.momx=ce(f,dt[u]),c.momy=ce(f,ut[u]),c.momz=ce(f,s);else{let h=l?Math.atan(s/65536):na(a),m=Math.round(f*Math.cos(h))|0;c.momx=ce(m,dt[u]),c.momy=ce(m,ut[u]),c.momz=Math.round(f*Math.sin(h))|0}return G3(c),c}var J0=64*65536,gh=1,bh=2,xh=8,it,qo=0,Ps=0,As=0,_t=[0,0,0,0],xn=0,gr=0,Xo=0,$o=null,ys=!1,ac=[],Gr=0,vh,ws,vr;function V3(e,t){vh=e,ws=e.source,vr=t,l2(e)}function _h(e){if(_t[en]<=e.bbox[Jt]||_t[Jt]>=e.bbox[en]||_t[$t]<=e.bbox[Qt]||_t[Qt]>=e.bbox[$t]||a2(_t,e)!==-1)return!0;if(!e.backSector||!(qo&F.MF_MISSILE)&&(e.flags&gh||!it.player&&e.flags&bh))return!1;let t=mr(e);return t.top<gr&&(gr=t.top,$o=e),t.bottom>xn&&(xn=t.bottom),t.lowFloor<Xo&&(Xo=t.lowFloor),e.special&&Gr<xh&&(ac[Gr++]=e),!0}function yh(e){if(!(e.flags&(F.MF_SOLID|F.MF_SPECIAL|F.MF_SHOOTABLE)))return!0;let t=e.radius+it.radius|0;if(Math.abs(e.x-Ps)>=t||Math.abs(e.y-As)>=t||e===it)return!0;if(it.flags&F.MF_SKULLFLY){let n=(me()%8+1)*Re[it.type].damage;return xr.damageMobj?.(e,it,it,n),it.flags&=~F.MF_SKULLFLY,it.momx=it.momy=it.momz=0,nt(it,Re[it.type].spawnState),!1}if(it.flags&F.MF_MISSILE){if(it.z>e.z+e.height||it.z+it.height<e.z)return!0;if(it.target&&(it.target.type===e.type||it.target.type===$.MT_KNIGHT&&e.type===$.MT_BRUISER||it.target.type===$.MT_BRUISER&&e.type===$.MT_KNIGHT)){if(e===it.target)return!0;if(e.type!==$.MT_PLAYER)return!1}if(!(e.flags&F.MF_SHOOTABLE))return!(e.flags&F.MF_SOLID);let n=(me()%8+1)*Re[it.type].damage;return xr.damageMobj?.(e,it,it.target,n),!1}if(e.flags&F.MF_SPECIAL){let n=(e.flags&F.MF_SOLID)!==0;return qo&F.MF_PICKUP&&vr.touchSpecialThing?.(e,it),!n}return!(e.flags&F.MF_SOLID)}function Qo(e,t,n){it=e,qo=e.flags,Ps=t,As=n,_t[$t]=n+e.radius|0,_t[Qt]=n-e.radius|0,_t[en]=t+e.radius|0,_t[Jt]=t-e.radius|0;let r=vr.sectorAt(t,n);$o=null,xn=Xo=r.floorHeight,gr=r.ceilingHeight;let a=Or();if(Gr=0,qo&F.MF_NOCLIP)return!0;let o=ws.blockMap,i=o.originX<<16,s=o.originY<<16;{let h=_t[Jt]-i-Mt>>23,m=_t[en]-i+Mt>>23,b=_t[Qt]-s-Mt>>23,x=_t[$t]-s+Mt>>23;for(let S=h;S<=m;S++)for(let d=b;d<=x;d++)if(!Ln(S,d,yh))return!1}let l=_t[Jt]-i>>23,c=_t[en]-i>>23,u=_t[Qt]-s>>23,f=_t[$t]-s>>23;for(let h=l;h<=c;h++)for(let m=u;m<=f;m++)if(!B0(h,m,_h,a))return!1;return!0}var ec=24*65536;function z3(){let e=[];for(let t=0;t<Gr;t++)e.push({lineIndex:ac[t].index});return e}function pa(e,t,n){if(ys=!1,!Qo(e,t,n)||!(e.flags&F.MF_NOCLIP)&&(gr-xn<e.height||(ys=!0,!(e.flags&F.MF_TELEPORT)&&gr-e.z<e.height)||!(e.flags&F.MF_TELEPORT)&&xn-e.z>ec||!(e.flags&(F.MF_DROPOFF|F.MF_FLOAT))&&xn-Xo>ec))return!1;sa(e);let r=e.x,a=e.y;if(e.floorZ=xn,e.ceilingZ=gr,e.x=t,e.y=n,dr(e),!(e.flags&(F.MF_TELEPORT|F.MF_NOCLIP))){for(;Gr-- >0;){let o=ac[Gr],i=Vt(e.x,e.y,o),s=Vt(r,a,o);i!==s&&o.special&&vr.crossSpecialLine?.(o.index,s,e)}Gr=0}return!0}var Sr,Et=0,Rt=0,Lt=0,ua=0,fa=0,vs=0,oo=null,Ts=null,br=!1,fn=null,Jo=0,io=!1;function Ph(e){if(e.isALine){let o=e.line;if(!(o.flags&Es))return!1;let i=mr(o);if(i.bottom>=i.top)return!1;let s=ce(Rt,e.frac);if(o.frontSector.floorHeight!==o.backSector.floorHeight){let l=ht(i.bottom-Et|0,s);l>fa&&(fa=l)}if(o.frontSector.ceilingHeight!==o.backSector.ceilingHeight){let l=ht(i.top-Et|0,s);l<ua&&(ua=l)}return!(ua<=fa)}let t=e.thing;if(t===Sr||!(t.flags&F.MF_SHOOTABLE))return!0;let n=ce(Rt,e.frac),r=ht(t.z+t.height-Et|0,n);if(r<fa)return!0;let a=ht(t.z-Et|0,n);return a>ua?!0:(r>ua&&(r=ua),a<fa&&(a=fa),Lt=(r+a)/2|0,oo=t,!1)}function Ms(e,t,n,r=0){let a=t>>>19&8191;Sr=e;let o=e.x+(n>>16)*dt[a]|0,i=e.y+(n>>16)*ut[a]|0;Et=e.z+(e.height>>1)+8*65536|0;let s=100*65536/160|0;return ua=r+s|0,fa=r-s|0,Rt=n,oo=null,Kn(e.x,e.y,o,i,Nn|Vo,Ph),oo?Lt:r}var xr={};function K3(e){xr=e}function oc(e,t){if(!br||!fn||Lt===0)return!1;let n=ce(Rt,e),r=Et+ce(Lt,n)|0,a=0,o=!1;if(Lt<0&&r<fn.floorHeight)a=fn.floorHeight,o=fn.floorPic==="F_SKY1";else if(Lt>0&&r>fn.ceilingHeight)a=fn.ceilingHeight,o=fn.ceilingPic==="F_SKY1";else return!1;let i=ht(a-Et|0,Lt);if(i<=0)return!1;let s=ht(i,Rt);if(s<Jo||s>e)return!1;if(io=!0,t&&!o){let l=kt.x+ce(kt.dx,s)|0,c=kt.y+ce(kt.dy,s)|0;ao(l,c,a,Rt===J0)}return!0}function Ah(e){if(oc(e.frac,!0))return!1;if(e.isALine){let c=e.line;c.special&&xr.shootSpecialLine?.(Sr,c);let u=!(c.flags&Es);if(!u){let x=mr(c),S=ce(Rt,e.frac);c.frontSector.floorHeight!==c.backSector.floorHeight&&ht(x.bottom-Et|0,S)>Lt&&(u=!0),!u&&c.frontSector.ceilingHeight!==c.backSector.ceilingHeight&&ht(x.top-Et|0,S)<Lt&&(u=!0)}if(!u)return br&&(fn=Vt(kt.x,kt.y,c)===0?c.backSector:c.frontSector,Jo=e.frac),!0;io=!0;let f=e.frac-ht(4*65536,Rt)|0,h=kt.x+ce(kt.dx,f)|0,m=kt.y+ce(kt.dy,f)|0,b=Et+ce(Lt,ce(f,Rt))|0;return c.frontSector.ceilingPic==="F_SKY1"&&(b>c.frontSector.ceilingHeight||c.backSector&&c.backSector.ceilingPic==="F_SKY1")||ao(h,m,b,Rt===J0),!1}let t=e.thing;if(t===Sr||!(t.flags&F.MF_SHOOTABLE))return!0;let n=ce(Rt,e.frac);if(ht(t.z+t.height-Et|0,n)<Lt||ht(t.z-Et|0,n)>Lt)return!0;io=!0,Ts=t;let o=e.frac-ht(10*65536,Rt)|0,i=kt.x+ce(kt.dx,o)|0,s=kt.y+ce(kt.dy,o)|0,l=Et+ce(Lt,ce(o,Rt))|0;return t.flags&F.MF_NOBLOOD?ao(i,s,l,Rt===J0):U3(i,s,l,vs),vs&&xr.damageMobj&&xr.damageMobj(t,Sr,Sr,vs),!1}function ic(e,t,n,r,a){let o=t>>>19&8191;Sr=e,vs=a,Ts=null;let i=e.x+(n>>16)*dt[o]|0,s=e.y+(n>>16)*ut[o]|0;Et=e.z+(e.height>>1)+8*65536|0,Rt=n,Lt=r,br=!!(e.player&&(e.player.pitch!==0||e.player.autoAim===!1)),fn=br?vr.sectorAt(e.x,e.y):null,Jo=0,io=!1,Kn(e.x,e.y,i,s,Nn|Vo,Ah),io||oc(65536,!0),br=!1,fn=null}var tc=null;function wh(e){if(oc(e.frac,!1))return!1;if(e.isALine){let r=e.line;if(!(r.flags&Es))return!1;let a=mr(r),o=ce(Rt,e.frac);return r.frontSector.floorHeight!==r.backSector.floorHeight&&ht(a.bottom-Et|0,o)>Lt||r.frontSector.ceilingHeight!==r.backSector.ceilingHeight&&ht(a.top-Et|0,o)<Lt?!1:(br&&(fn=Vt(kt.x,kt.y,r)===0?r.backSector:r.frontSector,Jo=e.frac),!0)}let t=e.thing;if(t===Sr||!(t.flags&F.MF_SHOOTABLE))return!0;let n=ce(Rt,e.frac);return ht(t.z+t.height-Et|0,n)<Lt||ht(t.z-Et|0,n)>Lt?!0:(tc=t,!1)}function Y3(e,t,n,r){let a=t>>>19&8191;Sr=e,tc=null;let o=e.x+(n>>16)*dt[a]|0,i=e.y+(n>>16)*ut[a]|0;return Et=e.z+(e.height>>1)+8*65536|0,Rt=n,Lt=r,br=r!==0,fn=br?vr.sectorAt(e.x,e.y):null,Jo=0,io=!1,Kn(e.x,e.y,o,i,Nn|Vo,wh),br=!1,fn=null,tc}function Th(e){if(!(e.flags&F.MF_SHOOTABLE))return!0;let t=e.radius+it.radius|0;return Math.abs(e.x-Ps)>=t||Math.abs(e.y-As)>=t||e===it?!0:it.player?(xr.damageMobj?.(e,it,it,1e4),!0):!1}function j3(e,t,n){it=e,qo=e.flags,Ps=t,As=n,_t[$t]=n+e.radius|0,_t[Qt]=n-e.radius|0,_t[en]=t+e.radius|0,_t[Jt]=t-e.radius|0;let r=vr.sectorAt(t,n);$o=null,xn=Xo=r.floorHeight,gr=r.ceilingHeight,Or(),Gr=0;let a=ws.blockMap,o=a.originX<<16,i=a.originY<<16,s=_t[Jt]-o-Mt>>23,l=_t[en]-o+Mt>>23,c=_t[Qt]-i-Mt>>23,u=_t[$t]-i+Mt>>23;for(let f=s;f<=l;f++)for(let h=c;h<=u;h++)if(!Ln(f,h,Th))return!1;return sa(e),e.floorZ=xn,e.ceilingZ=gr,e.x=t,e.y=n,dr(e),!0}var Yo,q3=null,nc=0;function Mh(e){if(!(e.flags&F.MF_SHOOTABLE)||e.type===$.MT_CYBORG||e.type===$.MT_SPIDER)return!0;let t=Math.abs(e.x-Yo.x),n=Math.abs(e.y-Yo.y),r=t>n?t:n;return r=r-e.radius>>16,r<0&&(r=0),r>=nc||In(e,Yo)&&xr.damageMobj?.(e,Yo,q3,nc-r),!0}function X3(e,t,n){let r=ws.blockMap,a=r.originX<<16,o=r.originY<<16,i=n+32<<16,s=e.y+i-o>>23,l=e.y-i-o>>23,c=e.x+i-a>>23,u=e.x-i-a>>23;Yo=e,q3=t,nc=n;for(let f=l;f<=s;f++)for(let h=u;h<=c;h++)Ln(h,f,Mh)}var rc=!1,$3=!1;function Eh(e){let t=e.z===e.floorZ;return Qo(e,e.x,e.y),e.floorZ=xn,e.ceilingZ=gr,t?e.z=e.floorZ:e.z+e.height>e.ceilingZ&&(e.z=e.ceilingZ-e.height|0),e.ceilingZ-e.floorZ>=e.height}function Lh(e){if(Eh(e))return!0;if(e.health<=0)return nt(e,et.S_GIBS),e.flags&=~F.MF_SOLID,e.height=0,e.radius=0,!0;if(e.flags&F.MF_DROPPED)return pr(e),!0;if(!(e.flags&F.MF_SHOOTABLE))return!0;if(rc=!0,$3&&!((vr.levelTime?.()??0)&3)){xr.damageMobj?.(e,null,null,10);let t=Ot(e.x,e.y,e.z+(e.height>>1)|0,$.MT_BLOOD);t.momx=me()-me()<<12|0,t.momy=me()-me()<<12|0}return!0}function Q3(e,t){rc=!1,$3=t;for(let n=e.blockBox[Jt];n<=e.blockBox[en];n++)for(let r=e.blockBox[Qt];r<=e.blockBox[$t];r++)Ln(n,r,Lh);return rc}var Z3=64*65536,jo;function Ch(e){let t=e.line;if(!t)return!0;if(!t.special)return mr(t).range<=0?(k(jo,"sfx_noway"),!1):!0;let n=0;return Vt(jo.x,jo.y,t)===1&&(n=1),vr.useSpecialLine?.(jo,t,n),!1}function J3(e){let t=e.mo;if(!t)return;jo=t;let n=t.angle>>>19&8191,r=t.x,a=t.y,o=r+(Z3>>16)*dt[n]|0,i=a+(Z3>>16)*ut[n]|0;Kn(r,a,o,i,Nn,Ch)}var hr,Kt=0,_s=null,da=0,ma=0,Es=4;function Nh(e){if(e.slopeType===0){ma=0;return}if(e.slopeType===1){da=0;return}let t=Vt(hr.x,hr.y,e),n=Nt(0,0,e.dx,e.dy);t===1&&(n=n+Xt>>>0);let a=Nt(0,0,da,ma)-n>>>0;a>Xt&&(a=a+Xt>>>0);let o=n>>>19&8191,i=a>>>19&8191,s=Cn(da,ma),l=ce(s,dt[i]);da=ce(l,dt[o]),ma=ce(l,ut[o])}function $0(e){let t=e.line;if(!e.isALine||!t)return!0;let n;if(t.flags&Es){let r=mr(t);n=r.range<hr.height||r.top-hr.z<hr.height||r.bottom-hr.z>ec}else{if(Vt(hr.x,hr.y,t))return!0;n=!0}return n?(e.frac<Kt&&(Kt=e.frac,_s=t),!1):!0}function Q0(e){pa(e,e.x,e.y+e.momy|0)||pa(e,e.x+e.momx|0,e.y)}function ed(e){hr=e;let t=0;for(;;){if(++t===3){Q0(e);return}let n,r;e.momx>0?(n=e.x+e.radius|0,r=e.x-e.radius|0):(n=e.x-e.radius|0,r=e.x+e.radius|0);let a,o;if(e.momy>0?(a=e.y+e.radius|0,o=e.y-e.radius|0):(a=e.y-e.radius|0,o=e.y+e.radius|0),Kt=65537,_s=null,Kn(n,a,n+e.momx|0,a+e.momy|0,Nn,$0),Kn(r,a,r+e.momx|0,a+e.momy|0,Nn,$0),Kn(n,o,n+e.momx|0,o+e.momy|0,Nn,$0),Kt===65537){Q0(e);return}if(Kt=Kt-2048|0,Kt>0){let i=ce(e.momx,Kt),s=ce(e.momy,Kt);if(!pa(e,e.x+i|0,e.y+s|0)){Q0(e);return}}if(Kt=65536-(Kt+2048)|0,Kt>65536&&(Kt=65536),Kt<=0||(da=ce(e.momx,Kt),ma=ce(e.momy,Kt),_s&&Nh(_s),e.momx=da,e.momy=ma,pa(e,e.x+da|0,e.y+ma|0)))return}}var ei,td;function nd(e,t){td=e,ei=t}function rd(e,t,n){if(n.flags&65536||t===1)return!1;let r=e.tag;for(let a of td.sectors)if(a.tag===r)for(let o of $a()){if(o.removed||!o.mobj)continue;let i=o.mobj;if(i.removed||i.type!==$.MT_TELEPORTMAN||ei.sectorOfSubSector(i.subSector)!==a)continue;let s=n.x,l=n.y,c=n.z;if(!ei.teleportMove(n,i.x,i.y))return!1;n.z=n.floorZ,n.player&&(n.player.viewZ=n.z+n.player.viewHeight|0);let u=ei.spawnMobj(s,l,c,$.MT_TFOG);k(u,"sfx_telept");let f=i.angle>>>19&8191,h=ei.spawnMobj(i.x+20*dt[f]|0,i.y+20*ut[f]|0,n.z,$.MT_TFOG);return k(h,"sfx_telept"),n.player&&(n.reactionTime=18),n.angle=i.angle,n.momx=n.momy=n.momz=0,!0}return!1}function vn(e,t){return e.flags&4?e.frontSector===t?e.backSector:e.frontSector:null}function ha(e,t){let n=t.floorHeight;for(let r of t.lineIndices){let a=vn(e.lines[r],t);a&&a.floorHeight<n&&(n=a.floorHeight)}return n}function ti(e,t){let n=-32768e3;for(let r of t.lineIndices){let a=vn(e.lines[r],t);a&&a.floorHeight>n&&(n=a.floorHeight)}return n}function ni(e,t,n){let r=Number.MAX_SAFE_INTEGER,a=!1;for(let o of t.lineIndices){let i=vn(e.lines[o],t);i&&i.floorHeight>n&&i.floorHeight<r&&(r=i.floorHeight,a=!0)}return a?r:n}function ad(e,t){let n=2147483647;for(let r of t.lineIndices){let a=vn(e.lines[r],t);a&&a.ceilingHeight<n&&(n=a.ceilingHeight)}return n}function od(e,t){let n=0;for(let r of t.lineIndices){let a=vn(e.lines[r],t);a&&a.ceilingHeight>n&&(n=a.ceilingHeight)}return n}function so(e,t,n){let r=n;for(let a of t.lineIndices){let o=vn(e.lines[a],t);o&&o.lightLevel<r&&(r=o.lightLevel)}return r}var ai=0,lo=1,Ft;function id(e){Ft=e}var Sa=65536;function jn(e,t,n,r,a,o){if(a===ai){if(o===-1){if(e.floorHeight-t<n){let l=e.floorHeight;return e.floorHeight=n,Ft.changeSector(e,r)&&(e.floorHeight=l,Ft.changeSector(e,r)),2}let s=e.floorHeight;return e.floorHeight=e.floorHeight-t|0,Ft.changeSector(e,r)?(e.floorHeight=s,Ft.changeSector(e,r),1):0}if(e.floorHeight+t>n){let s=e.floorHeight;return e.floorHeight=n,Ft.changeSector(e,r)&&(e.floorHeight=s,Ft.changeSector(e,r)),2}let i=e.floorHeight;return e.floorHeight=e.floorHeight+t|0,Ft.changeSector(e,r)?(r||(e.floorHeight=i,Ft.changeSector(e,r)),1):0}if(o===-1){if(e.ceilingHeight-t<n){let s=e.ceilingHeight;return e.ceilingHeight=n,Ft.changeSector(e,r)&&(e.ceilingHeight=s,Ft.changeSector(e,r)),2}let i=e.ceilingHeight;return e.ceilingHeight=e.ceilingHeight-t|0,Ft.changeSector(e,r)?(r||(e.ceilingHeight=i,Ft.changeSector(e,r)),1):0}if(e.ceilingHeight+t>n){let i=e.ceilingHeight;return e.ceilingHeight=n,Ft.changeSector(e,r)&&(e.ceilingHeight=i,Ft.changeSector(e,r)),2}return e.ceilingHeight=e.ceilingHeight+t|0,Ft.changeSector(e,r),0}var Ut;function sd(e){Ut=e}var ld=()=>0;function cd(e){ld=e}function ri(e){let t=jn(e.sector,e.speed,e.floorDestHeight,e.crush,ai,e.direction);ld()&7||k(e.sector.soundOrg,"sfx_stnmov"),t===2&&(e.sector.specialData=null,(e.direction===1&&e.type===11||e.direction===-1&&e.type===6)&&(e.sector.special=e.newSpecial,e.sector.floorPic=e.texture),kn(e.thinker),k(e.sector.soundOrg,"sfx_pstop"))}function je(e,t){let n=!1;for(let r of Ut.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a={thinker:{removed:!1,tick:null},type:t,crush:!1,sector:r,direction:1,newSpecial:0,texture:r.floorPic,floorDestHeight:0,speed:Sa};switch(a.thinker.tick=()=>ri(a),a.thinker.save={kind:"floor",data:a},r.specialData=a,St(a.thinker),t){case 0:a.direction=-1,a.floorDestHeight=ti(Ut,r);break;case 1:a.direction=-1,a.floorDestHeight=ha(Ut,r);break;case 2:a.direction=-1,a.speed=Sa*4,a.floorDestHeight=ti(Ut,r),a.floorDestHeight!==r.floorHeight&&(a.floorDestHeight=a.floorDestHeight+8*65536|0);break;case 9:case 3:a.crush=t===9,a.direction=1,a.floorDestHeight=ad(Ut,r),a.floorDestHeight>r.ceilingHeight&&(a.floorDestHeight=r.ceilingHeight),t===9&&(a.floorDestHeight=a.floorDestHeight-8*65536|0);break;case 10:a.direction=1,a.speed=Sa*4,a.floorDestHeight=ni(Ut,r,r.floorHeight);break;case 4:a.direction=1,a.floorDestHeight=ni(Ut,r,r.floorHeight);break;case 7:a.direction=1,a.floorDestHeight=r.floorHeight+24*65536|0;break;case 12:a.direction=1,a.floorDestHeight=r.floorHeight+512*65536|0;break;case 8:a.direction=1,a.floorDestHeight=r.floorHeight+24*65536|0,r.floorPic=e.frontSector.floorPic,r.special=e.frontSector.special;break;case 6:a.direction=-1,a.floorDestHeight=ha(Ut,r),a.texture=r.floorPic;for(let o of r.lineIndices){let i=vn(Ut.lines[o],r);if(i&&i.floorHeight===a.floorDestHeight){a.texture=i.floorPic,a.newSpecial=i.special;break}}break;case 5:{let o=2147483647;for(let i of r.lineIndices){let s=Ut.lines[i];if(s.flags&4)for(let l of s.sideNum){if(l<0)continue;let c=Ut.source.sideDefs[l];if(!c||!c.bottomTexture||c.bottomTexture==="-")continue;let u=Ft.textureHeight?.(c.bottomTexture);u!==void 0&&u<o&&(o=u)}}a.direction=1,a.floorDestHeight=o<2147483647?r.floorHeight+(o<<16)|0:r.floorHeight;break}default:break}}return n}function oi(e,t){let n=!1,r=t===1?16*65536:8*65536,a=t===1?Sa*4:Sa/4;for(let o of Ut.sectors){if(o.tag!==e.tag||o.specialData)continue;n=!0;let i=o,s=i.floorHeight+r|0,l=i.floorPic,c=(f,h)=>{let m={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:f,direction:1,newSpecial:0,texture:f.floorPic,floorDestHeight:h,speed:a};m.thinker.tick=()=>ri(m),m.thinker.save={kind:"floor",data:m},f.specialData=m,St(m.thinker)};c(i,s);let u=!0;for(;u;){u=!1;for(let f of i.lineIndices){let h=Ut.lines[f];if(!(h.flags&4)||h.frontSector!==i)continue;let m=h.backSector;if(!(!m||m.floorPic!==l)&&(s=s+r|0,!m.specialData)){c(m,s),i=m,u=!0;break}}}}return n}function ud(e){let t=!1;for(let n of Ut.sectors){if(n.tag!==e.tag||n.specialData||n.lineIndices.length===0)continue;t=!0;let r=vn(Ut.lines[n.lineIndices[0]],n);if(r)for(let a of r.lineIndices){let o=Ut.lines[a],i=vn(o,r);if(!i||i===n)continue;let s={thinker:{removed:!1,tick:null},type:11,crush:!1,sector:r,direction:1,newSpecial:0,texture:i.floorPic,floorDestHeight:i.floorHeight,speed:Sa/2};s.thinker.tick=()=>ri(s),s.thinker.save={kind:"floor",data:s},r.specialData=s,St(s.thinker);let l={thinker:{removed:!1,tick:null},type:0,crush:!1,sector:n,direction:-1,newSpecial:0,texture:n.floorPic,floorDestHeight:i.floorHeight,speed:Sa/2};l.thinker.tick=()=>ri(l),l.thinker.save={kind:"floor",data:l},n.specialData=l,St(l.thinker);break}}return t}function fd(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>ri(n),n.thinker.save={kind:"floor",data:n},e.specialData=n,St(n.thinker),n}function ii(e,t){let n=e.speed>=Br*4,r=t?n?"sfx_bdopn":"sfx_doropn":n?"sfx_bdcls":"sfx_dorcls";k(e.sector.soundOrg,r)}var Br=65536*2,md=150;var sc;function pd(e){sc=e}function co(e){let t=2147483647;for(let n of sc.lines){if(n.frontSector!==e&&n.backSector!==e)continue;let r=n.frontSector===e?n.backSector:n.frontSector;r&&r.ceilingHeight<t&&(t=r.ceilingHeight)}return t}function hd(e){switch(e.direction){case 0:if(--e.topCountdown===0)switch(e.type){case 5:case 0:e.direction=-1,ii(e,!1);break;case 1:e.direction=1,ii(e,!0);break;default:break}break;case 2:--e.topCountdown===0&&e.type===4&&(e.direction=1,e.type=0,ii(e,!0));break;case-1:{let t=jn(e.sector,e.speed,e.sector.floorHeight,!1,lo,e.direction);if(t===2)switch(e.type){case 5:case 7:case 0:case 2:e.sector.specialData=null,kn(e.thinker);break;case 1:e.direction=0,e.topCountdown=1050;break;default:break}else if(t===1)switch(e.type){case 7:case 2:break;default:e.direction=1,k(e.sector.soundOrg,"sfx_doropn");break}break}case 1:{if(jn(e.sector,e.speed,e.topHeight,!1,lo,e.direction)===2)switch(e.type){case 5:case 0:e.direction=0,e.topCountdown=e.topWait;break;case 1:case 6:case 3:e.sector.specialData=null,kn(e.thinker);break;default:break}break}}}function Ls(e,t){let n={thinker:{removed:!1,tick:null},type:t,sector:e,topHeight:0,speed:Br,direction:1,topWait:md,topCountdown:0};return n.thinker.tick=()=>hd(n),n.thinker.save={kind:"door",data:n},e.specialData=n,St(n.thinker),n}function Sd(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=()=>hd(n),n.thinker.save={kind:"door",data:n},e.specialData=n,St(n.thinker),n}function gd(e,t){if(e.sideNum[1]<0)return;let r=e.backSector;if(!r)return;let a=t.player;switch(e.special){case 26:case 32:if(!a)return;if(!a.cards[0]&&!a.cards[3]){a.message="YOU NEED A BLUE KEY TO OPEN THIS DOOR",k(t,"sfx_oof");return}break;case 27:case 34:if(!a)return;if(!a.cards[1]&&!a.cards[4]){a.message="YOU NEED A YELLOW KEY TO OPEN THIS DOOR",k(t,"sfx_oof");return}break;case 28:case 33:if(!a)return;if(!a.cards[2]&&!a.cards[5]){a.message="YOU NEED A RED KEY TO OPEN THIS DOOR",k(t,"sfx_oof");return}break}if(r.specialData){let i=r.specialData;switch(e.special){case 1:case 26:case 27:case 28:case 117:if(i.direction===-1)i.direction=1;else{if(!t.player)return;i.direction=-1}return;default:return}}let o=Ls(r,0);switch(e.special){case 1:case 26:case 27:case 28:o.type=0;break;case 31:case 32:case 33:case 34:o.type=3,e.special=0;break;case 117:o.type=5,o.speed=Br*4;break;case 118:o.type=6,e.special=0,o.speed=Br*4;break;default:break}o.topHeight=co(r)-4*65536|0,o.direction=1,ii(o,!0)}function st(e,t){let n=!1;for(let r of sc.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a=Ls(r,t);switch(t){case 7:a.topHeight=co(r)-4*65536|0,a.direction=-1,a.speed=Br*4;break;case 2:a.topHeight=co(r)-4*65536|0,a.direction=-1;break;case 1:a.topHeight=r.ceilingHeight,a.direction=-1;break;case 5:case 6:a.direction=1,a.speed=Br*4,a.topHeight=co(r)-4*65536|0;break;case 0:case 3:a.direction=1,a.topHeight=co(r)-4*65536|0;break;default:break}ii(a,a.direction===1)}return n}function lc(e,t,n){let r=n.player;if(!r)return!1;switch(e.special){case 99:case 133:if(!r.cards[0]&&!r.cards[3])return r.message="YOU NEED A BLUE KEY TO ACTIVATE THIS OBJECT",k(n,"sfx_oof"),!1;break;case 134:case 135:if(!r.cards[2]&&!r.cards[5])return r.message="YOU NEED A RED KEY TO ACTIVATE THIS OBJECT",k(n,"sfx_oof"),!1;break;case 136:case 137:if(!r.cards[1]&&!r.cards[4])return r.message="YOU NEED A YELLOW KEY TO ACTIVATE THIS OBJECT",k(n,"sfx_oof"),!1;break}return st(e,t)}function bd(e){e.special=0;let t=Ls(e,0);t.direction=0,t.speed=Br,t.topCountdown=1050}function xd(e){e.special=0;let t=Ls(e,4);t.direction=2,t.speed=Br,t.topHeight=co(e)-4*65536|0,t.topWait=md,t.topCountdown=300*35}var cc=3,uo=65536;var ga;function vd(e){ga=e,fo.length=0}var _d=()=>0;function yd(e){_d=e}var fo=[];function uc(e){switch(e.status){case 0:{let t=jn(e.sector,e.speed,e.high,e.crush,ai,1);if((e.type===2||e.type===3)&&(_d()&7||k(e.sector.soundOrg,"sfx_stnmov")),t===1&&!e.crush)e.count=e.wait,e.status=1,k(e.sector.soundOrg,"sfx_pstart");else if(t===2)switch(e.count=e.wait,e.status=2,k(e.sector.soundOrg,"sfx_pstop"),e.type){case 4:case 1:case 2:case 3:kh(e);break;default:break}break}case 1:{jn(e.sector,e.speed,e.low,!1,ai,-1)===2&&(e.count=e.wait,e.status=2,k(e.sector.soundOrg,"sfx_pstop"));break}case 2:--e.count||(e.status=e.sector.floorHeight===e.low?0:1,k(e.sector.soundOrg,"sfx_pstart"));break;case 3:break}}function Pd(e){fo.push(e)}function kh(e){e.sector.specialData=null,kn(e.thinker);let t=fo.indexOf(e);t>=0&&fo.splice(t,1)}function Rh(e){for(let t of fo)t.tag===e&&t.status===3&&(t.status=t.oldStatus,t.thinker.tick=()=>uc(t))}function fc(e){for(let t of fo)t.status!==3&&t.tag===e.tag&&(t.oldStatus=t.status,t.status=3,t.thinker.tick=null)}function wt(e,t,n){let r=!1;t===0&&Rh(e.tag);for(let a of ga.sectors){if(a.tag!==e.tag||a.specialData)continue;r=!0;let o={thinker:{removed:!1,tick:null},sector:a,speed:uo,low:0,high:0,wait:0,count:0,status:0,oldStatus:0,crush:!1,tag:e.tag,type:t};switch(o.thinker.tick=()=>uc(o),o.thinker.save={kind:"plat",data:o},a.specialData=o,St(o.thinker),t){case 3:o.speed=uo/2,a.floorPic=e.frontSector.floorPic,o.high=ni(ga,a,a.floorHeight),o.wait=0,o.status=0,a.special=0;break;case 2:o.speed=uo/2,a.floorPic=e.frontSector.floorPic,o.high=a.floorHeight+n*65536|0,o.wait=0,o.status=0;break;case 1:o.speed=uo*4,o.low=ha(ga,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*cc,o.status=1;break;case 4:o.speed=uo*8,o.low=ha(ga,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=a.floorHeight,o.wait=35*cc,o.status=1;break;case 0:o.speed=uo,o.low=ha(ga,a),o.low>a.floorHeight&&(o.low=a.floorHeight),o.high=ti(ga,a),o.high<a.floorHeight&&(o.high=a.floorHeight),o.wait=35*cc,o.status=Ih()&1?0:1;break;default:break}let i=t===2||t===3?"sfx_stnmov":"sfx_pstart";k(o.sector.soundOrg,i),Pd(o)}return r}function Ad(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.status===3?null:()=>uc(n),n.thinker.save={kind:"plat",data:n},e.specialData=n,St(n.thinker),Pd(n),n}var Ih=()=>me();var ba=65536;var dc,mo=[];function Td(e){dc=e,mo.length=0}var mc=()=>0;function Md(e){mc=e}function pc(e){switch(e.direction){case 0:break;case 1:{let t=jn(e.sector,e.speed,e.topHeight,!1,lo,e.direction);if(!(mc()&7)&&e.type!==5&&k(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 1:wd(e);break;case 5:k(e.sector.soundOrg,"sfx_pstop");case 4:case 3:e.direction=-1;break;default:break}break}case-1:{let t=jn(e.sector,e.speed,e.bottomHeight,e.crush,lo,e.direction);if(!(mc()&7)&&e.type!==5&&k(e.sector.soundOrg,"sfx_stnmov"),t===2)switch(e.type){case 5:k(e.sector.soundOrg,"sfx_pstop");case 3:e.speed=ba,e.direction=1;break;case 4:e.direction=1;break;case 2:case 0:wd(e);break;default:break}else if(t===1)switch(e.type){case 5:case 3:case 2:e.speed=ba/8;break;default:break}break}}}function Ed(e){mo.push(e)}function wd(e){e.sector.specialData=null,kn(e.thinker);let t=mo.indexOf(e);t>=0&&mo.splice(t,1)}function Dh(e){for(let t of mo)t.tag===e.tag&&t.direction===0&&(t.direction=t.oldDirection,t.thinker.tick=()=>pc(t))}function hc(e){let t=!1;for(let n of mo)n.tag===e.tag&&n.direction!==0&&(n.oldDirection=n.direction,n.direction=0,n.thinker.tick=null,t=!0);return t}function _n(e,t){(t===4||t===5||t===3)&&Dh(e);let n=!1;for(let r of dc.sectors){if(r.tag!==e.tag||r.specialData)continue;n=!0;let a={thinker:{removed:!1,tick:null},type:t,sector:r,bottomHeight:0,topHeight:0,speed:ba,crush:!1,direction:-1,tag:r.tag,oldDirection:-1};switch(a.thinker.tick=()=>pc(a),a.thinker.save={kind:"ceiling",data:a},r.specialData=a,St(a.thinker),t){case 4:a.crush=!0,a.topHeight=r.ceilingHeight,a.bottomHeight=r.floorHeight+8*65536|0,a.direction=-1,a.speed=ba*2;break;case 5:case 3:a.crush=!0,a.topHeight=r.ceilingHeight,a.bottomHeight=r.floorHeight+8*65536|0,a.direction=-1,a.speed=ba;break;case 2:case 0:a.bottomHeight=r.floorHeight,t!==0&&(a.bottomHeight=a.bottomHeight+8*65536|0),a.direction=-1,a.speed=ba;break;case 1:a.topHeight=od(dc,r),a.direction=1,a.speed=ba;break}Ed(a)}return n}function Ld(e,t){let n={thinker:{removed:!1,tick:null},sector:e,...t};return n.thinker.tick=n.direction===0?null:()=>pc(n),n.thinker.save={kind:"ceiling",data:n},e.specialData=n,St(n.thinker),Ed(n),n}var Oh=5,Sc=15,gc=35,Cs=8,Dn;function Cd(e){Dn=e}function Nd(e){--e.count||(e.sector.lightLevel===e.maxLight?(e.sector.lightLevel=e.minLight,e.count=(me()&e.minTime)+1):(e.sector.lightLevel=e.maxLight,e.count=(me()&e.maxTime)+1))}function Fh(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:so(Dn,e,e.lightLevel),maxTime:64,minTime:7,count:0};t.count=(me()&t.maxTime)+1,St({removed:!1,tick:()=>Nd(t),save:{kind:"lightFlash",data:t}})}function kd(e){--e.count||(e.sector.lightLevel===e.minLight?(e.sector.lightLevel=e.maxLight,e.count=e.brightTime):(e.sector.lightLevel=e.minLight,e.count=e.darkTime))}function po(e,t,n){let r={sector:e,darkTime:t,brightTime:Oh,maxLight:e.lightLevel,minLight:so(Dn,e,e.lightLevel),count:0};r.minLight===r.maxLight&&(r.minLight=0),e.special=0,r.count=n?1:(me()&7)+1,St({removed:!1,tick:()=>kd(r),save:{kind:"strobe",data:r}})}function Rd(e){e.direction===-1?(e.sector.lightLevel-=Cs,e.sector.lightLevel<=e.minLight&&(e.sector.lightLevel+=Cs,e.direction=1)):(e.sector.lightLevel+=Cs,e.sector.lightLevel>=e.maxLight&&(e.sector.lightLevel-=Cs,e.direction=-1))}function Uh(e){let t={sector:e,minLight:so(Dn,e,e.lightLevel),maxLight:e.lightLevel,direction:-1};e.special=0,St({removed:!1,tick:()=>Rd(t),save:{kind:"glow",data:t}})}function Id(e){if(--e.count)return;let t=(me()&3)*16;e.sector.lightLevel-t<e.minLight?e.sector.lightLevel=e.minLight:e.sector.lightLevel=e.maxLight-t,e.count=4}function Gh(e){e.special=0;let t={sector:e,maxLight:e.lightLevel,minLight:so(Dn,e,e.lightLevel)+16,count:4};St({removed:!1,tick:()=>Id(t),save:{kind:"fireFlicker",data:t}})}function Dd(e){for(let t of Dn.sectors)t.tag===e.tag&&(t.specialData||po(t,gc,!1))}function Od(e){for(let t of Dn.sectors)t.tag===e.tag&&(t.lightLevel=so(Dn,t,t.lightLevel))}function Fd(e,t){let n={sector:e,...t};St({removed:!1,tick:()=>Nd(n),save:{kind:"lightFlash",data:n}})}function Ud(e,t){let n={sector:e,...t};St({removed:!1,tick:()=>kd(n),save:{kind:"strobe",data:n}})}function Gd(e,t){let n={sector:e,...t};St({removed:!1,tick:()=>Rd(n),save:{kind:"glow",data:n}})}function Bd(e,t){let n={sector:e,...t};St({removed:!1,tick:()=>Id(n),save:{kind:"fireFlicker",data:n}})}function _r(e,t){for(let n of Dn.sectors)if(n.tag===e.tag){if(t===0)for(let r of n.lineIndices){let a=vn(Dn.lines[r],n);a&&a.lightLevel>t&&(t=a.lightLevel)}n.lightLevel=t}}function Hd(){let e=0;for(let t of Dn.sectors)switch(t.special){case 1:Fh(t);break;case 2:po(t,Sc,!1);break;case 3:po(t,gc,!1);break;case 4:po(t,Sc,!1),t.special=4;break;case 8:Uh(t);break;case 9:e++;break;case 10:bd(t);break;case 12:po(t,gc,!0);break;case 13:po(t,Sc,!0);break;case 14:xd(t);break;case 17:Gh(t);break;default:break}return e}var Bh=35,Hh=["topTexture","midTexture","bottomTexture"],Ns=new Map,ks=[],qn=[],ho=!1;function Rs(e,t){Ns=new Map;for(let n of e){if(!n.startsWith("SW1"))continue;let r="SW2"+n.slice(3);e.has(r)&&(Ns.set(n,r),Ns.set(r,n))}ks=t,qn=[],ho=!1}function Wh(e,t,n,r,a,o,i){for(let l of qn)if(l.timer>0&&l.line===e)return;let s=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1};qn.push({line:e,side:t,slot:n,restore:r,timer:a,x:o,y:i,soundOrg:s})}function Ze(e,t,n=e.special){t||(e.special=0);let r=ks[e.sideNum[0]];if(!r)return;let a=e.frontSector?.soundOrg??{x:e.v1x+e.v2x>>1,y:e.v1y+e.v2y>>1},o=n===11||n===51?"sfx_swtchx":"sfx_swtchn";for(let i of Hh){let s=Ns.get(r[i]);if(s===void 0)continue;if(t&&qn.some(c=>c.timer>0&&c.line===e)){k(a,o);return}let l=r[i];r[i]=s,ho=!0,k(a,o),t&&Wh(e,r,i,l,Bh,a.x,a.y);return}}function Wd(){for(let e=qn.length-1;e>=0;e--){let t=qn[e];--t.timer>0||(t.side[t.slot]=t.restore,ho=!0,k(t.soundOrg,"sfx_swtchn"),qn.splice(e,1))}}function Zd(){let e=ho;return ho=!1,e}function Vd(){let e=[];for(let t of qn){let n=ks.indexOf(t.side);n>=0&&e.push({sideIndex:n,slot:t.slot,restore:t.restore,timer:t.timer,x:t.x,y:t.y})}return e}function zd(e){qn=[],ho=!1;for(let t of e){let n=ks[t.sideIndex];!n||t.timer<=0||qn.push({side:n,slot:t.slot,restore:t.restore,timer:t.timer|0,x:t.x|0,y:t.y|0,soundOrg:{x:t.x|0,y:t.y|0}})}}var an={};function Kd(e){an=e}var Is=[],Ds=!1;function Yd(e,t){Is=[],Ds=!1;for(let n of e){if(n.special!==48)continue;let r=t[n.sideNum[0]];r&&Is.push(r)}}function jd(){if(Is.length!==0){for(let e of Is)e.textureOffset+=1;Ds=!0}}function qd(){let e=Ds;return Ds=!1,e}function Xd(e,t){let n=e.mo,r=n.sector;if(r&&n.z===r.floorHeight)switch(r.special){case 5:!e.powers[3]&&!(t&31)&&an.damageMobj?.(n,null,null,10);break;case 7:!e.powers[3]&&!(t&31)&&an.damageMobj?.(n,null,null,5);break;case 16:case 4:(!e.powers[3]||me()<5)&&(t&31||an.damageMobj?.(n,null,null,20));break;case 9:e.secretCount++,r.special=0;break;case 11:e.cheatGod=!1,t&31||an.damageMobj?.(n,null,null,20),e.health<=10&&an.exitLevel?.(!1);break;default:break}}function $d(e,t){if(!e.player&&t.special!==46)return;let n=t.special;switch(t.special){case 24:je(t,3)&&Ze(t,!1,n);break;case 46:st(t,3)&&Ze(t,!0,n);break;case 47:wt(t,3,0)&&Ze(t,!1,n);break}}function bc(e,t,n){if(n)return!1;let r=t.special;if(!e.player){if(t.flags&32)return!1;switch(t.special){case 1:case 32:case 33:case 34:break;default:return!1}}switch(t.special){case 1:case 26:case 27:case 28:case 31:case 32:case 33:case 34:case 117:case 118:return gd(t,e),!0;case 7:return oi(t,0)&&Ze(t,!1,r),!0;case 9:return ud(t)&&Ze(t,!1,r),!0;case 11:return Ze(t,!1,r),an.exitLevel?.(!1),!0;case 14:return wt(t,2,32)&&Ze(t,!1,r),!0;case 15:return wt(t,2,24)&&Ze(t,!1,r),!0;case 18:return je(t,4)&&Ze(t,!1,r),!0;case 20:return wt(t,3,0)&&Ze(t,!1,r),!0;case 21:return wt(t,1,0)&&Ze(t,!1,r),!0;case 23:return je(t,1)&&Ze(t,!1,r),!0;case 29:return st(t,0)&&Ze(t,!1,r),!0;case 41:return _n(t,0)&&Ze(t,!1,r),!0;case 49:return _n(t,3)&&Ze(t,!1,r),!0;case 50:return st(t,2)&&Ze(t,!1,r),!0;case 51:return Ze(t,!1,r),an.exitLevel?.(!0),!0;case 55:return je(t,9)&&Ze(t,!1,r),!0;case 71:return je(t,2)&&Ze(t,!1,r),!0;case 101:return je(t,3)&&Ze(t,!1,r),!0;case 102:return je(t,0)&&Ze(t,!1,r),!0;case 103:return st(t,3)&&Ze(t,!1,r),!0;case 111:return st(t,5)&&Ze(t,!1,r),!0;case 112:return st(t,6)&&Ze(t,!1,r),!0;case 113:return st(t,7)&&Ze(t,!1,r),!0;case 122:return wt(t,4,0)&&Ze(t,!1,r),!0;case 127:return oi(t,1)&&Ze(t,!1,r),!0;case 131:return je(t,10)&&Ze(t,!1,r),!0;case 133:case 135:case 137:return lc(t,6,e)&&Ze(t,!1,r),!0;case 140:return je(t,12)&&Ze(t,!1,r),!0;case 42:return st(t,2)&&Ze(t,!0,r),!0;case 43:return _n(t,0)&&Ze(t,!0,r),!0;case 45:return je(t,0)&&Ze(t,!0,r),!0;case 60:return je(t,1)&&Ze(t,!0,r),!0;case 61:return st(t,3)&&Ze(t,!0,r),!0;case 62:return wt(t,1,1)&&Ze(t,!0,r),!0;case 63:return st(t,0)&&Ze(t,!0,r),!0;case 64:return je(t,3)&&Ze(t,!0,r),!0;case 65:return je(t,9)&&Ze(t,!0,r),!0;case 66:return wt(t,2,24)&&Ze(t,!0,r),!0;case 67:return wt(t,2,32)&&Ze(t,!0,r),!0;case 68:return wt(t,3,0)&&Ze(t,!0,r),!0;case 69:return je(t,4)&&Ze(t,!0,r),!0;case 70:return je(t,2)&&Ze(t,!0,r),!0;case 99:case 134:case 136:return lc(t,6,e)&&Ze(t,!0,r),!0;case 114:return st(t,5)&&Ze(t,!0,r),!0;case 115:return st(t,6)&&Ze(t,!0,r),!0;case 116:return st(t,7)&&Ze(t,!0,r),!0;case 123:return wt(t,4,0)&&Ze(t,!0,r),!0;case 132:return je(t,10)&&Ze(t,!0,r),!0;case 138:return _r(t,255),Ze(t,!0,r),!0;case 139:return _r(t,35),Ze(t,!0,r),!0;default:return!1}}function Qd(e,t,n){if(!n.player){if(n.flags&65536)return!1;switch(e.special){case 39:case 97:case 125:case 126:case 4:case 10:case 88:break;default:return!1}}switch(e.special){case 2:return st(e,3)&&(e.special=0),!0;case 3:return st(e,2)&&(e.special=0),!0;case 4:return st(e,0)&&(e.special=0),!0;case 16:return st(e,1)&&(e.special=0),!0;case 108:return st(e,5)&&(e.special=0),!0;case 109:return st(e,6)&&(e.special=0),!0;case 110:return st(e,7)&&(e.special=0),!0;case 5:return je(e,3)&&(e.special=0),!0;case 8:return oi(e,0)&&(e.special=0),!0;case 19:return je(e,0)&&(e.special=0),!0;case 22:return wt(e,3,0)&&(e.special=0),!0;case 30:return je(e,5)&&(e.special=0),!0;case 36:return je(e,2)&&(e.special=0),!0;case 37:return je(e,6)&&(e.special=0),!0;case 38:return je(e,1)&&(e.special=0),!0;case 56:return je(e,9)&&(e.special=0),!0;case 58:return je(e,7)&&(e.special=0),!0;case 59:return je(e,8)&&(e.special=0),!0;case 100:return oi(e,1)&&(e.special=0),!0;case 119:return je(e,4)&&(e.special=0),!0;case 130:return je(e,10)&&(e.special=0),!0;case 10:return wt(e,1,0)&&(e.special=0),!0;case 53:return wt(e,0,0),e.special=0,!0;case 54:return fc(e),e.special=0,!0;case 121:return wt(e,4,0)&&(e.special=0),!0;case 6:return _n(e,4)&&(e.special=0),!0;case 25:return _n(e,3)&&(e.special=0),!0;case 40:return _n(e,1),je(e,1),e.special=0,!0;case 44:return _n(e,2)&&(e.special=0),!0;case 57:return hc(e)&&(e.special=0),!0;case 141:return _n(e,5),e.special=0,!0;case 12:return _r(e,0),e.special=0,!0;case 13:return _r(e,255),e.special=0,!0;case 17:return Dd(e),e.special=0,!0;case 35:return _r(e,35),e.special=0,!0;case 104:return Od(e),e.special=0,!0;case 39:return an.teleport?.(e,t,n)&&(e.special=0),!0;case 125:return!n.player&&an.teleport?.(e,t,n)&&(e.special=0),!0;case 52:return an.exitLevel?.(!1),!0;case 124:return an.exitLevel?.(!0),!0;case 72:return _n(e,2),!0;case 73:return _n(e,3),!0;case 74:return hc(e),!0;case 75:return st(e,2),!0;case 76:return st(e,1),!0;case 77:return _n(e,4),!0;case 79:return _r(e,35),!0;case 80:return _r(e,0),!0;case 81:return _r(e,255),!0;case 82:return je(e,1),!0;case 83:return je(e,0),!0;case 84:return je(e,6),!0;case 86:return st(e,3),!0;case 87:return wt(e,0,0),!0;case 88:return wt(e,1,0),!0;case 89:return fc(e),!0;case 90:return st(e,0),!0;case 91:return je(e,3),!0;case 92:return je(e,7),!0;case 93:return je(e,8),!0;case 94:return je(e,9),!0;case 95:return wt(e,3,0),!0;case 96:return je(e,5),!0;case 97:return an.teleport?.(e,t,n),!0;case 98:return je(e,2),!0;case 105:return st(e,5),!0;case 106:return st(e,6),!0;case 107:return st(e,7),!0;case 120:return wt(e,4,0),!0;case 126:return n.player||an.teleport?.(e,t,n),!0;case 128:return je(e,4),!0;case 129:return je(e,10),!0;default:return!1}}var t4=1073741824,zh=2147483648;var Os=t4/18|0,Jd=1048576,So=0,Gt=1;var si=!1;function e4(e,t,n){let r=t>>>19&8191,a=e.mo;a.momx=a.momx+ce(n,dt[r])|0,a.momy=a.momy+ce(n,ut[r])|0}function Kh(e){let t=e.cmd,n=e.mo;n.angle=n.angle+(t.angleTurn<<16)>>>0,si=n.z<=n.floorZ,t.forwardMove!==0&&si&&e4(e,n.angle,t.forwardMove*2048),t.sideMove!==0&&si&&e4(e,n.angle-t4>>>0,t.sideMove*2048),(t.forwardMove!==0||t.sideMove!==0)&&n.state===et.S_PLAY&&nt(n,et.S_PLAY_RUN1)}function n4(e,t){let n=e.mo;if(e.bob=ce(n.momx,n.momx)+ce(n.momy,n.momy)|0,e.bob>>=2,e.bob>Jd&&(e.bob=Jd),!si){e.viewZ=n.z+zn|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0),e.viewZ=n.z+e.viewHeight|0;return}let r=8192/20*t&8191,a=ce(e.bob/2,ut[r]);e.state===So&&(e.viewHeight=e.viewHeight+e.deltaViewHeight|0,e.viewHeight>zn&&(e.viewHeight=zn,e.deltaViewHeight=0),e.viewHeight<zn/2&&(e.viewHeight=zn/2,e.deltaViewHeight<=0&&(e.deltaViewHeight=1)),e.deltaViewHeight!==0&&(e.deltaViewHeight=e.deltaViewHeight+65536/4|0,e.deltaViewHeight===0&&(e.deltaViewHeight=1))),e.viewZ=n.z+e.viewHeight+a|0,e.viewZ>n.ceilingZ-4*65536&&(e.viewZ=n.ceilingZ-4*65536|0)}var r4=1,vc=2,_c=4,Yh=56,yc=3,jh=128,a4={gameMode:()=>"registered"};function o4(e){a4=e}function qh(e,t,n=a4.gameMode()){if(e.state===Gt||e.health<=0)return!1;let r=e.pendingWeapon!==Xn?e.pendingWeapon:e.readyWeapon,a=t;if(a===ge.wp_fist&&e.weaponOwned[ge.wp_chainsaw]&&r!==ge.wp_chainsaw&&(a=ge.wp_chainsaw),n==="commercial"&&a===ge.wp_shotgun&&e.weaponOwned[ge.wp_supershotgun]&&r!==ge.wp_supershotgun&&Fs(e,ge.wp_supershotgun)&&(a=ge.wp_supershotgun),n==="shareware"&&(a===ge.wp_plasma||a===ge.wp_bfg)||!e.weaponOwned[a]||!Fs(e,a)||a===r)return!1;let o=ft[e.readyWeapon],i=o!==void 0&&e.psprites[on].state===o.downState;return a===e.readyWeapon&&!i?e.pendingWeapon=Xn:e.pendingWeapon=a,!0}function Xh(e,t){let n=e.mo;if(Pc(e),e.viewHeight>6*65536&&(e.viewHeight=e.viewHeight-65536|0),e.viewHeight<6*65536&&(e.viewHeight=6*65536),e.deltaViewHeight=0,e.pitch!==0&&(e.pitch*=.85,Math.abs(e.pitch)<.005&&(e.pitch=0)),si=n.z<=n.floorZ,n4(e,t),e.attacker&&e.attacker!==n){let r=Nt(n.x,n.y,e.attacker.x,e.attacker.y),a=r-n.angle>>>0;a<Os||a>-Os>>>0?(n.angle=r,e.damageCount&&e.damageCount--):a<zh?n.angle=n.angle+Os>>>0:n.angle=n.angle-Os>>>0}else e.damageCount&&e.damageCount--}function i4(e,t){let n=e.mo;if(n.flags&F.MF_JUSTATTACKED&&(e.cmd.angleTurn=0,e.cmd.forwardMove=51200/512|0,e.cmd.sideMove=0,n.flags&=~F.MF_JUSTATTACKED),e.state===Gt){Xh(e,t);return}if(n.reactionTime?n.reactionTime--:Kh(e),n4(e,t),e.mo.sector?.special&&Xd(e,t),e.cmd.buttons&jh&&(e.cmd.buttons=0),e.cmd.buttons&_c){let a=(e.cmd.buttons&Yh)>>yc;qh(e,a)}e.cmd.buttons&vc?e.useDown||(J3(e),e.useDown=!0):e.useDown=!1,Pc(e);let r=e.powers;r[1]&&r[1]++,r[0]&&r[0]--,r[2]&&!--r[2]&&(e.mo.flags&=~F.MF_SHADOW),r[5]&&r[5]--,r[3]&&r[3]--,e.damageCount&&e.damageCount--,e.bonusCount&&e.bonusCount--}var $h=65536*6,Qh=65536*6,Ac=128*65536,wc=32*65536,s4=40,on=0,$n=1,Tc=2,Xn=-1;function l4(){return Array.from({length:Tc},()=>({state:0,tics:0,sx:0,sy:0}))}var mt;function c4(e){mt=e}function li(e,t){return t===ge.wp_plasma?e.checkNumForName("PLSGA0")>=0:t===ge.wp_bfg?e.checkNumForName("BFGGA0")>=0:t===ge.wp_supershotgun?e.checkNumForName("SHT2A0")>=0:t>=0&&t<ge.wp_nochange}var Us=64*65536,u4=2048*65536,go=0;function sn(e,t,n){let r=e.psprites[t];do{if(!n){r.state=0;break}let a=gt[n];if(r.state=n,r.tics=a.tics,a.action&&(eS(a.action,e,r),!r.state))break;n=gt[r.state].nextState}while(!r.tics)}function f4(e){e.pendingWeapon===Xn&&(e.pendingWeapon=e.readyWeapon),e.pendingWeapon===ge.wp_chainsaw&&k(e.mo,"sfx_sawup");let t=ft[e.pendingWeapon].upState;e.pendingWeapon=Xn,e.psprites[on].sy=Ac,sn(e,on,t)}function Jh(e){return e===ge.wp_bfg?s4:e===ge.wp_supershotgun?2:1}function Fs(e,t){let n=ft[t];return n?n.ammo===bt.am_noammo?!0:e.ammo[n.ammo]>=Jh(t):!1}function Mc(e){if(Fs(e,e.readyWeapon))return!0;let t=n=>!mt?.weaponAvailable||mt.weaponAvailable(n);do e.weaponOwned[ge.wp_plasma]&&e.ammo[bt.am_cell]&&t(ge.wp_plasma)?e.pendingWeapon=ge.wp_plasma:e.weaponOwned[ge.wp_supershotgun]&&e.ammo[bt.am_shell]>2&&t(ge.wp_supershotgun)?e.pendingWeapon=ge.wp_supershotgun:e.weaponOwned[ge.wp_chaingun]&&e.ammo[bt.am_clip]?e.pendingWeapon=ge.wp_chaingun:e.weaponOwned[ge.wp_shotgun]&&e.ammo[bt.am_shell]?e.pendingWeapon=ge.wp_shotgun:e.ammo[bt.am_clip]?e.pendingWeapon=ge.wp_pistol:e.weaponOwned[ge.wp_chainsaw]?e.pendingWeapon=ge.wp_chainsaw:e.weaponOwned[ge.wp_missile]&&e.ammo[bt.am_misl]?e.pendingWeapon=ge.wp_missile:e.weaponOwned[ge.wp_bfg]&&e.ammo[bt.am_cell]>40&&t(ge.wp_bfg)?e.pendingWeapon=ge.wp_bfg:e.pendingWeapon=ge.wp_fist;while(e.pendingWeapon===Xn);return sn(e,on,ft[e.readyWeapon].downState),!1}function d4(e){Mc(e)&&(nt(e.mo,et.S_PLAY_ATK1),sn(e,on,ft[e.readyWeapon].atkState),mt.noiseAlert(e.mo,e.mo))}function m4(e){sn(e,on,ft[e.readyWeapon].downState)}function p4(e,t){let n=e.mo;if((n.state===et.S_PLAY_ATK1||n.state===et.S_PLAY_ATK2)&&nt(n,et.S_PLAY),e.readyWeapon===ge.wp_chainsaw&&t.state===et.S_SAW&&k(n,"sfx_sawidl"),e.pendingWeapon!==Xn||!e.health){sn(e,on,ft[e.readyWeapon].downState);return}if(e.cmd.buttons&1){if(!e.attackDown||e.readyWeapon!==ge.wp_missile&&e.readyWeapon!==ge.wp_bfg){e.attackDown=!0,d4(e);return}}else e.attackDown=!1;let r=128*tS()&8191;t.sx=65536+ce(e.bob,dt[r])|0,r&=8192/2-1,t.sy=wc+ce(e.bob,ut[r])|0}function Ec(e,t){e.cmd.buttons&1&&e.pendingWeapon===Xn&&e.health?(e.refire++,d4(e)):(e.refire=0,Mc(e))}function h4(e,t){Mc(e)}function S4(e,t){if(t.sy=t.sy+$h|0,!(t.sy<Ac)){if(e.state===Gt){t.sy=Ac;return}if(!e.health){sn(e,on,0);return}e.readyWeapon=e.pendingWeapon,f4(e)}}function g4(e,t){t.sy=t.sy-Qh|0,!(t.sy>wc)&&(t.sy=wc,sn(e,on,ft[e.readyWeapon].readyState))}function b4(e,t){nt(e.mo,et.S_PLAY_ATK2),sn(e,$n,ft[e.readyWeapon].flashState)}function Gs(e){let t=e.player,n=t?ra(t.pitch):0;if(t&&t.autoAim===!1){go=n;return}let r=e.angle;go=mt.aimLineAttack(e,r,1024*65536,n),mt.lineTarget()||(r=r+(1<<26)>>>0,go=mt.aimLineAttack(e,r,1024*65536,n),mt.lineTarget()||(r=r-(2<<26)>>>0,go=mt.aimLineAttack(e,r,1024*65536,n)))}function Lc(e,t){let n=5*(me()%3+1),r=e.angle;t||(r=r+(me()-me()<<18)>>>0),mt.lineAttack(e,r,u4,go,n)}function x4(e,t){let n=me()%10+1<<1;e.powers[1]&&(n*=10);let r=e.mo,a=r.angle+(me()-me()<<18)>>>0,o=ra(e.pitch),i=e.autoAim!==!1,s=i?mt.aimLineAttack(r,a,Us,o):o;mt.lineAttack(r,a,Us,s,n);let l=i?mt.lineTarget():mt.lastShootTarget?.()??mt.lineTarget();l&&(k(r,"sfx_punch"),r.angle=Nt(r.x,r.y,l.x,l.y))}function v4(e,t){let n=e.mo;k(n,"sfx_pistol"),nt(n,et.S_PLAY_ATK2),e.ammo[ft[e.readyWeapon].ammo]--,sn(e,$n,ft[e.readyWeapon].flashState),Gs(n),Lc(n,!e.refire)}function _4(e,t){let n=e.mo;k(n,"sfx_shotgn"),nt(n,et.S_PLAY_ATK2),e.ammo[ft[e.readyWeapon].ammo]--,sn(e,$n,ft[e.readyWeapon].flashState),Gs(n);for(let r=0;r<7;r++)Lc(n,!1)}function y4(e,t){let n=e.mo;e.ammo[ft[e.readyWeapon].ammo]&&(k(n,"sfx_pistol"),nt(n,et.S_PLAY_ATK2),e.ammo[ft[e.readyWeapon].ammo]--,sn(e,$n,ft[e.readyWeapon].flashState+t.state-et.S_CHAIN1),Gs(n),Lc(n,!e.refire))}function P4(e,t){let n=2*(me()%10+1),r=e.mo,a=r.angle+(me()-me()<<18)>>>0,o=ra(e.pitch),i=e.autoAim!==!1,s=i?mt.aimLineAttack(r,a,Us+1,o):o;mt.lineAttack(r,a,Us+1,s,n);let l=i?mt.lineTarget():mt.lastShootTarget?.()??mt.lineTarget();if(!l){k(r,"sfx_sawful");return}k(r,"sfx_sawhit");let c=Nt(r.x,r.y,l.x,l.y),u=c-r.angle>>>0;u>Xt?(u|0)<-Dt/20?r.angle=c+Dt/21>>>0:r.angle=r.angle-Dt/20>>>0:u>Dt/20?r.angle=c-Dt/21>>>0:r.angle=r.angle+Dt/20>>>0,r.flags|=F.MF_JUSTATTACKED}function A4(e,t){e.ammo[ft[e.readyWeapon].ammo]--,mt.spawnPlayerMissile(e.mo,$.MT_ROCKET)}function w4(e,t){e.ammo[ft[e.readyWeapon].ammo]--,sn(e,$n,ft[e.readyWeapon].flashState+(me()&1)),mt.spawnPlayerMissile(e.mo,$.MT_PLASMA)}function T4(e,t){e.ammo[ft[e.readyWeapon].ammo]-=s4,mt.spawnPlayerMissile(e.mo,$.MT_BFG)}function M4(e,t){k(e.mo,"sfx_bfg")}function E4(e){let t=e.target;if(!t)return;let n=t.player,r=n?n.autoAim!==!1:!0,a=n?ra(n.pitch):0;for(let o=0;o<40;o++){let i=e.angle-Dt/2+Dt/40*o>>>0,s;if(r?(mt.aimLineAttack(t,i,1024*65536,a),s=mt.lineTarget()):s=mt.traceLineTarget?.(t,i,1024*65536,a)??null,!s)continue;mt.spawnMobj(s.x,s.y,s.z+(s.height>>2)|0,$.MT_EXTRABFG);let l=0;for(let c=0;c<15;c++)l+=(me()&7)+1;mt.damageMobj(s,t,t,l)}}function L4(e,t){let n=e.mo;k(n,"sfx_dshtgn"),nt(n,et.S_PLAY_ATK2),e.ammo[ft[e.readyWeapon].ammo]-=2,sn(e,$n,ft[e.readyWeapon].flashState),Gs(n);for(let r=0;r<20;r++){let a=5*(me()%3+1),o=n.angle+(me()-me()<<19)>>>0;mt.lineAttack(n,o,u4,go+(me()-me()<<5)|0,a)}}function C4(e,t){k(e.mo,"sfx_dbopn")}function N4(e,t){k(e.mo,"sfx_dbload")}function k4(e,t){k(e.mo,"sfx_dbcls"),Ec(e,t)}function R4(e,t){e.extraLight=0}function I4(e,t){e.extraLight=1}function D4(e,t){e.extraLight=2}function O4(e){for(let t=0;t<Tc;t++)e.psprites[t].state=0;e.pendingWeapon=e.readyWeapon,f4(e)}function Pc(e){for(let t=0;t<Tc;t++){let n=e.psprites[t];n.state&&n.tics!==-1&&(n.tics--,n.tics||sn(e,t,gt[n.state].nextState))}e.psprites[$n].sx=e.psprites[on].sx,e.psprites[$n].sy=e.psprites[on].sy}var F4=new Map;function U4(e){for(let[t,n]of Object.entries(e))F4.set(t,n)}function eS(e,t,n){F4.get(e)?.(t,n)}var G4=()=>0;function B4(e){G4=e}var tS=()=>G4();var ci=0;function H4(){ci=0}function W4(e){ci=e|0}function Yt(){return ci}function Cc(e){for(let t of e)i4(t,ci);p2(),Wd(),jd(),ci++}var rS=100,aS=[0,100,200],oS={ARM1:"PICKED UP THE ARMOR",ARM2:"PICKED UP THE MEGAARMOR",BON1:"PICKED UP A HEALTH BONUS",BON2:"PICKED UP AN ARMOR BONUS",SOUL:"PICKED UP A SOULSPHERE",MEGA:"PICKED UP A MEGASPHERE",BKEY:"PICKED UP A BLUE KEYCARD",YKEY:"PICKED UP A YELLOW KEYCARD",RKEY:"PICKED UP A RED KEYCARD",BSKU:"PICKED UP A BLUE SKULL KEY",YSKU:"PICKED UP A YELLOW SKULL KEY",RSKU:"PICKED UP A RED SKULL KEY",STIM:"PICKED UP A STIMPACK",MEDI:"PICKED UP A MEDIKIT",PINV:"PICKED UP INVULNERABILITY",PSTR:"PICKED UP BERSERK",PINS:"PICKED UP PARTIAL INVISIBILITY",SUIT:"PICKED UP A RADIATION SUIT",PMAP:"PICKED UP THE AREA MAP",PVIS:"PICKED UP LIGHT GOGGLES",CLIP:"PICKED UP A CLIP",AMMO:"PICKED UP A BOX OF BULLETS",ROCK:"PICKED UP A ROCKET",BROK:"PICKED UP A BOX OF ROCKETS",CELL:"PICKED UP AN ENERGY CELL",CELP:"PICKED UP AN ENERGY CELL PACK",SHEL:"PICKED UP SOME SHOTGUN SHELLS",SBOX:"PICKED UP A BOX OF SHELLS",BPAK:"PICKED UP A BACKPACK",BFUG:"PICKED UP THE BFG9000",MGUN:"PICKED UP THE CHAINGUN",CSAW:"PICKED UP THE CHAINSAW",LAUN:"PICKED UP THE ROCKET LAUNCHER",PLAS:"PICKED UP THE PLASMA GUN",SHOT:"PICKED UP THE SHOTGUN",SGN2:"PICKED UP THE SUPER SHOTGUN"};function Qn(e,t,n){if(t===bt.am_noammo||t<0||t>=Xr.length||e.ammo[t]===e.maxAmmo[t])return!1;let r=n?n*ml[t]:ml[t]/2|0,a=Bs.skill();(a===0||a===4)&&(r<<=1);let o=e.ammo[t];if(e.ammo[t]+=r,e.ammo[t]>e.maxAmmo[t]&&(e.ammo[t]=e.maxAmmo[t]),o)return!0;switch(t){case bt.am_clip:e.readyWeapon===ge.wp_fist&&(e.pendingWeapon=e.weaponOwned[ge.wp_chaingun]?ge.wp_chaingun:ge.wp_pistol);break;case bt.am_shell:(e.readyWeapon===ge.wp_fist||e.readyWeapon===ge.wp_pistol)&&e.weaponOwned[ge.wp_shotgun]&&(e.pendingWeapon=ge.wp_shotgun);break;case bt.am_cell:(e.readyWeapon===ge.wp_fist||e.readyWeapon===ge.wp_pistol)&&e.weaponOwned[ge.wp_plasma]&&(e.pendingWeapon=ge.wp_plasma);break;case bt.am_misl:e.readyWeapon===ge.wp_fist&&e.weaponOwned[ge.wp_missile]&&(e.pendingWeapon=ge.wp_missile);break;default:break}return!0}function xa(e,t,n){let r=ft[t].ammo,a=!1,o=!1;return r!==bt.am_noammo&&(a=Qn(e,r,n?1:2)),e.weaponOwned[t]||(o=!0,e.weaponOwned[t]=!0,e.pendingWeapon=t),o||a}function kc(e,t){return e.health>=100?!1:(e.health+=t,e.health>100&&(e.health=100),e.mo&&(e.mo.health=e.health),!0)}function Nc(e,t){let n=aS[t];return e.armorPoints>=n?!1:(e.armorType=t,e.armorPoints=n,!0)}function bo(e,t){e.cards[t]||(e.bonusCount=Z4,e.cards[t]=!0)}var iS=1050,sS=2100,lS=4200,cS=2100;function Hr(e,t){switch(t){case 0:return e.powers[t]=iS,!0;case 2:return e.powers[t]=sS,e.mo&&(e.mo.flags|=F.MF_SHADOW),!0;case 5:return e.powers[t]=lS,!0;case 3:return e.powers[t]=cS,!0;case 1:return kc(e,100),e.powers[t]=1,!0;default:return e.powers[t]?!1:(e.powers[t]=1,!0)}}var Z4=6;function V4(e,t){let n=e.z-t.z;if(n>t.height||n<-8*65536)return;let r=t.player;if(!r||t.health<=0)return;let a=Bn[e.sprite];switch(a){case"ARM1":if(!Nc(r,1))return;break;case"ARM2":if(!Nc(r,2))return;break;case"BON1":r.health++,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"BON2":r.armorPoints++,r.armorPoints>200&&(r.armorPoints=200),r.armorType||(r.armorType=1);break;case"SOUL":r.health+=100,r.health>200&&(r.health=200),r.mo&&(r.mo.health=r.health);break;case"MEGA":r.health=200,r.mo&&(r.mo.health=r.health),Nc(r,2);break;case"BKEY":bo(r,0);break;case"YKEY":bo(r,1);break;case"RKEY":bo(r,2);break;case"BSKU":bo(r,3);break;case"YSKU":bo(r,4);break;case"RSKU":bo(r,5);break;case"STIM":if(!kc(r,10))return;break;case"MEDI":if(!kc(r,25))return;break;case"PINV":if(!Hr(r,0))return;break;case"PSTR":if(!Hr(r,1))return;r.readyWeapon!==ge.wp_fist&&(r.pendingWeapon=ge.wp_fist);break;case"PINS":if(!Hr(r,2))return;break;case"SUIT":if(!Hr(r,3))return;break;case"PMAP":if(!Hr(r,4))return;break;case"PVIS":if(!Hr(r,5))return;break;case"CLIP":if(!Qn(r,bt.am_clip,e.flags&F.MF_DROPPED?0:1))return;break;case"AMMO":if(!Qn(r,bt.am_clip,5))return;break;case"ROCK":if(!Qn(r,bt.am_misl,1))return;break;case"BROK":if(!Qn(r,bt.am_misl,5))return;break;case"CELL":if(!Qn(r,bt.am_cell,1))return;break;case"CELP":if(!Qn(r,bt.am_cell,5))return;break;case"SHEL":if(!Qn(r,bt.am_shell,1))return;break;case"SBOX":if(!Qn(r,bt.am_shell,5))return;break;case"BPAK":{if(!r.backpack){for(let s=0;s<Xr.length;s++)r.maxAmmo[s]=Xr[s]*2;r.backpack=!0}for(let s=0;s<Xr.length;s++)Qn(r,s,1);break}case"BFUG":if(!xa(r,ge.wp_bfg,!1))return;break;case"MGUN":if(!xa(r,ge.wp_chaingun,(e.flags&F.MF_DROPPED)!==0))return;break;case"CSAW":if(!xa(r,ge.wp_chainsaw,!1))return;break;case"LAUN":if(!xa(r,ge.wp_missile,!1))return;break;case"PLAS":if(!xa(r,ge.wp_plasma,!1))return;break;case"SHOT":if(!xa(r,ge.wp_shotgun,(e.flags&F.MF_DROPPED)!==0))return;break;case"SGN2":if(!xa(r,ge.wp_supershotgun,(e.flags&F.MF_DROPPED)!==0))return;break;default:return}e.flags&F.MF_COUNTITEM&&r.itemCount++,pr(e),r.bonusCount+=Z4;let o=oS[a];o&&(r.message=o);let i=["BFUG","MGUN","CSAW","LAUN","PLAS","SHOT","SGN2"].includes(a)?"sfx_wpnup":["SOUL","MEGA","PINV","PSTR","PINS","SUIT","PMAP","PVIS"].includes(a)?"sfx_getpow":"sfx_itemup";k(null,i)}function Rc(e,t){if(t.flags&=~(F.MF_SHOOTABLE|F.MF_FLOAT|F.MF_SKULLFLY),t.type!==$.MT_SKULL&&(t.flags&=~F.MF_NOGRAVITY),t.flags|=F.MF_CORPSE|F.MF_DROPOFF,t.height>>=2,t.flags&F.MF_COUNTKILL)if(e&&e.player)e.player.killCount++;else{let o=Bs.player();o&&o.killCount++}t.player&&(t.flags&=~F.MF_SOLID,t.player.state=Gt,m4(t.player));let n=Re[t.type];t.health<-n.spawnHealth&&n.xdeathState?nt(t,n.xdeathState):nt(t,n.deathState),t.tics-=me()&3,t.tics<1&&(t.tics=1);let r;switch(t.type){case $.MT_WOLFSS:case $.MT_POSSESSED:r=$.MT_CLIP;break;case $.MT_SHOTGUY:r=$.MT_SHOTGUN;break;case $.MT_CHAINGUY:r=$.MT_CHAINGUN;break;default:return}let a=Ot(t.x,t.y,Dr,r);a.flags|=F.MF_DROPPED}var Bs={skill:()=>2,player:()=>null};function z4(e){Bs=e}function ui(e,t,n,r){if(!(e.flags&F.MF_SHOOTABLE)||e.health<=0)return;e.flags&F.MF_SKULLFLY&&(e.momx=e.momy=e.momz=0);let a=e.player;if(a&&Bs.skill()===0&&(r>>=1),t&&!(e.flags&F.MF_NOCLIP)&&(!n||!n.player||n.player.readyWeapon!==ge.wp_chainsaw)){let o=Nt(t.x,t.y,e.x,e.y),i=r*8192*100/Re[e.type].mass|0;r<40&&r>e.health&&e.z-t.z>64*65536&&me()&1&&(o=o+Xt>>>0,i*=4);let s=o>>>19&8191;e.momx=e.momx+ce(i,dt[s])|0,e.momy=e.momy+ce(i,ut[s])|0}if(a){if(e.sector&&e.sector.special===11&&r>=e.health&&(r=e.health-1),r<1e3&&(a.cheatGod||a.powers[0]))return;if(a.armorType){let o=a.armorType===1?Math.floor(r/3):Math.floor(r/2);a.armorPoints<=o&&(o=a.armorPoints,a.armorType=0),a.armorPoints-=o,r-=o}a.health-=r,a.health<0&&(a.health=0),a.attacker=n,a.damageCount+=r,a.damageCount>100&&(a.damageCount=100)}if(e.health-=r,e.health<=0){Rc(n,e);return}me()<Re[e.type].painChance&&!(e.flags&F.MF_SKULLFLY)&&(e.flags|=F.MF_JUSTHIT,nt(e,Re[e.type].painState)),e.reactionTime=0,(!e.threshold||e.type===$.MT_VILE)&&n&&n!==e&&n.type!==$.MT_VILE&&(e.target=n,e.threshold=rS,e.state===Re[e.type].spawnState&&Re[e.type].seeState!==et.S_NULL&&nt(e,Re[e.type].seeState))}var K4={A_Look:G2,A_Chase:ro,A_FaceTarget:yt,A_PosAttack:H2,A_SPosAttack:W2,A_CPosAttack:n3,A_CPosRefire:r3,A_SpidRefire:a3,A_BspiAttack:o3,A_TroopAttack:Z2,A_SargAttack:V2,A_HeadAttack:z2,A_BruisAttack:Y2,A_CyberAttack:K2,A_SkullAttack:Y0,A_SkelMissile:j2,A_SkelWhoosh:X2,A_SkelFist:$2,A_Tracer:q2,A_FatRaise:Q2,A_FatAttack1:J2,A_FatAttack2:e3,A_FatAttack3:t3,A_VileStart:m3,A_VileTarget:S3,A_VileAttack:g3,A_VileChase:b3,A_StartFire:p3,A_Fire:Ko,A_FireCrackle:h3,A_PainAttack:v3,A_PainDie:_3,A_Explode:i3,A_Fall:bs,A_Scream:C3,A_XScream:N3,A_Pain:k3,A_PlayerScream:s3,A_BossDeath:f3,A_KeenDie:d3,A_Metal:l3,A_BabyMetal:c3,A_Hoof:u3,A_BrainAwake:y3,A_BrainPain:P3,A_BrainScream:A3,A_BrainExplode:w3,A_BrainDie:T3,A_BrainSpit:M3,A_SpawnSound:E3,A_SpawnFly:L3},Y4={A_WeaponReady:p4,A_ReFire:Ec,A_CheckReload:h4,A_Lower:S4,A_Raise:g4,A_GunFlash:b4,A_Punch:x4,A_Saw:P4,A_FirePistol:v4,A_FireShotgun:_4,A_FireShotgun2:L4,A_FireCGun:y4,A_FireMissile:A4,A_FirePlasma:w4,A_FireBFG:T4,A_BFGsound:M4,A_OpenShotgun2:C4,A_LoadShotgun2:N4,A_CloseShotgun2:k4,A_Light0:R4,A_Light1:I4,A_Light2:D4},uS=Array.from({length:et.S_SARG_PAIN2-et.S_SARG_RUN1+1},(e,t)=>gt[et.S_SARG_RUN1+t].tics),fS=Re[$.MT_BRUISERSHOT].speed,dS=Re[$.MT_HEADSHOT].speed,mS=Re[$.MT_TROOPSHOT].speed;function pS(e){for(let t=et.S_SARG_RUN1;t<=et.S_SARG_PAIN2;t++){let n=uS[t-et.S_SARG_RUN1];gt[t].tics=e?n>>1:n}Re[$.MT_BRUISERSHOT].speed=e?20*65536:fS,Re[$.MT_HEADSHOT].speed=e?20*65536:dS,Re[$.MT_TROOPSHOT].speed=e?20*65536:mS}function hS(e){let t=e.nodes.length-1;return(n,r)=>{if(t<0)return 0;let a=t;for(;!(a&32768);){let o=e.nodes[a],i=o.dx|0,s=o.dy|0,l=o.x<<16|0,c=o.y<<16|0,u;if(i===0)u=n<=l?s>0?1:0:s<0?1:0;else if(s===0)u=r<=c?i<0?1:0:i>0?1:0;else{let f=n-l|0,h=r-c|0;((s^i^f^h)&2147483648)!==0?u=((s^f)&2147483648)!==0?1:0:u=ce(h,i)<ce(s,f)?0:1}a=o.children[u]}return a&32767}}function SS(e){return t=>{let n=e.subSectors[t];if(!n)return 0;let r=e.segs[n.firstSeg];if(!r)return 0;let a=e.lineDefs[r.lineDef];return a?e.sideDefs[a.sideNum[r.side]]?.sector??0:0}}function Ic(e,t,n=fr,r={}){n=Math.max(R0,Math.min(Zt,n|0));let a=!!(r.fastMonsters||n===Zt),o=!!(r.respawnMonsters||n===Zt);pS(a);let i=null,s=null,l=Ci(e,t),c=d2(l),u=Li(e),f=hS(l),h=SS(l),m=(S,d)=>c.sectors[h(f(S,d))];e2(l,{sectorAt:m,subSectorAt:f}),Rs(new Set(u.keys()),l.sideDefs),D3({sectorAt:m,subSectorAt:f,tryMove:pa,slideMove:ed,explodeMissile:X0,ceilingLine:()=>$o,checkPosition:Qo,skill:()=>n,respawnMonsters:()=>o,levelTime:Yt}),V3(c,{sectorAt:m,useSpecialLine:(S,d,g)=>{bc(S,d,g)},crossSpecialLine:(S,d,g)=>{Qd(c.lines[S],d,g)},touchSpecialThing:V4,levelTime:Yt}),id({changeSector:Q3,textureHeight:S=>u.get(S)}),sd(c),cd(Yt),vd(c),yd(Yt),Td(c),Md(Yt),y2(c),pd(c),nd(c,{teleportMove:j3,spawnMobj:Ot,sectorOfSubSector:S=>c.sectors[h(S)]}),Kd({exitLevel:S=>{s=S?"secret":"normal"},teleport:rd,damageMobj:ui}),D2({players:()=>[i,null,null,null],tryMove:pa,takeSpecHits:z3,useSpecialLine:(S,d,g)=>bc(S,c.lines[d],g),aimLineAttack:Ms,lineAttack:ic,damageMobj:ui,spawnMissile:B3,spawnMobj:Ot,spawnPuff:ao,radiusAttack:X3,setThingPosition:dr,unsetThingPosition:sa,gameTic:Yt,lines:()=>c.lines,commercial:()=>e.checkNumForName("MAP01")>=0,skill:()=>n,fastMonsters:()=>a,floatOk:()=>ys,tmFloorZ:()=>xn,checkPosition:Qo,blockMapOrigin:()=>({x:l.blockMap.originX<<16,y:l.blockMap.originY<<16}),blockThingsIterator:Ln,painShootSkull:(S,d)=>x3(S,d,()=>{let g=0;for(let v of c.sectors)for(let p=v.thingList;p;p=p.snext)p.type===$.MT_SKULL&&g++;return g}),bossDeath:S=>{let d=l.name.toUpperCase(),g=/^MAP(\d{2})$/.exec(d),v=/^E(\d)M(\d)$/.exec(d);if(g){if(Number(g[1])!==7||S.type!==$.MT_FATSO&&S.type!==$.MT_BABY)return}else if(v){let p=Number(v[1]),w=Number(v[2]);if(p===1){if(w!==8||S.type!==$.MT_BRUISER)return}else if(p===2){if(w!==8||S.type!==$.MT_CYBORG)return}else if(p===3){if(w!==8||S.type!==$.MT_SPIDER)return}else if(p===4)if(w===6){if(S.type!==$.MT_CYBORG)return}else if(w===8){if(S.type!==$.MT_SPIDER)return}else return;else if(w!==8)return}else return;if(!(!i||i.health<=0)){for(let p of c.sectors)for(let w=p.thingList;w;w=w.snext)if(w!==S&&w.type===S.type&&w.health>0)return;if(g){if(S.type===$.MT_FATSO){je({tag:666},1);return}if(S.type===$.MT_BABY){je({tag:667},5);return}}else if(v){let p=Number(v[1]),w=Number(v[2]);if(p===1){je({tag:666},1);return}if(p===4){if(w===6){st({tag:666},6);return}if(w===8){je({tag:666},1);return}}}s="normal"}},keenDie:S=>{for(let d of c.sectors)for(let g=d.thingList;g;g=g.snext)if(g!==S&&g.type===S.type&&g.health>0)return;st({tag:666},3)}}),K3({damageMobj:ui,shootSpecialLine:$d}),z4({skill:()=>n,player:()=>i});let b=Ca(e);o4({gameMode:()=>b}),H3({aimLineAttack:Ms,lineTarget:()=>oo}),c4({aimLineAttack:Ms,lineAttack:ic,lineTarget:()=>oo,lastShootTarget:()=>Ts,traceLineTarget:Y3,spawnPlayerMissile:W3,spawnMobj:Ot,damageMobj:ui,noiseAlert:U2,weaponAvailable:S=>li(e,S)}),B4(Yt),g2({...K4,A_BFGSpray:E4}),U4(Y4);let x=dl.filter(S=>!(S in K4)&&!(S in Y4)&&S!=="A_BFGSpray");return x.length&&console.warn(`${x.length} action(s) unimplemented: ${x.join(", ")}`),m2(),Cd(c),{map:l,sim:c,skill:n,fastMonsters:a,respawnMonsters:o,subSectorAt:f,sectorAt:m,exitRequested:()=>s,setPlayer:S=>{i=S}}}function j4(e,t,n=fr,r,a={}){let o=r!==void 0&&"health"in r,i=o?r:void 0,s=o?a:r??a;n=Math.max(R0,Math.min(Zt,n|0));let l=!!s.noMonsters,c=Ic(e,t,n,s),{map:u,sim:f,fastMonsters:h,respawnMonsters:m,subSectorAt:b,sectorAt:x,exitRequested:S}=c;H4(),kf();let d=e.lumpNum(e.getNumForName(t)+1),g=new DataView(d.buffer,d.byteOffset,d.byteLength),v=8,p=16,w=n===0?1:n===4?4:1<<n-1,C=null,R=0,y=0;for(let j=0;j+10<=d.length;j+=10){let ne=g.getInt16(j,!0),Se=g.getInt16(j+2,!0),O=g.getInt16(j+4,!0),K=g.getInt16(j+6,!0),z=g.getInt16(j+8,!0);if(K===1){C=Ot(ne<<16,Se<<16,Dr,$.MT_PLAYER),C.angle=ia*(O/45|0)>>>0;continue}if(K<=4||z&p||!(z&w))continue;let J=fl.get(K);if(J===void 0)continue;let ue=Re[J];if(l&&(J===$.MT_SKULL||ue.flags&F.MF_COUNTKILL))continue;let be=ue.flags&F.MF_SPAWNCEILING?Wo:Dr,xe=Ot(ne<<16,Se<<16,be,J);xe.spawnPoint={x:ne,y:Se,angle:O,type:K,options:z},xe.tics>0&&(xe.tics=1+me()%xe.tics),ue.flags&F.MF_COUNTKILL&&R++,ue.flags&F.MF_COUNTITEM&&y++,xe.angle=ia*(O/45|0)>>>0,z&v&&(xe.flags|=F.MF_AMBUSH)}if(!C)throw new Error(`${t}: no player 1 start`);let A=C,E={mo:A,message:"",viewZ:0,viewHeight:zn,deltaViewHeight:0,bob:0,health:100,state:So,armorPoints:0,armorType:0,ammo:[50,0,0,0],maxAmmo:[...Xr],weaponOwned:Array.from({length:9},(j,ne)=>ne===ge.wp_fist||ne===ge.wp_pistol),readyWeapon:ge.wp_pistol,pendingWeapon:Xn,cards:[!1,!1,!1,!1,!1,!1],powers:[0,0,0,0,0,0],attacker:null,damageCount:0,bonusCount:0,killCount:0,itemCount:0,secretCount:0,attackDown:!1,backpack:!1,cheatGod:!1,cheatNoClip:!1,psprites:l4(),extraLight:0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:0,useDown:!1,pitch:0,autoAim:!0};c.setPlayer(E),A.player=E,E.viewZ=A.z+E.viewHeight|0,i&&i.state!==Gt&&i.health>0&&(E.health=i.health,E.armorPoints=i.armorPoints,E.armorType=i.armorType,E.ammo=[...i.ammo],E.maxAmmo=[...i.maxAmmo],E.weaponOwned=[...i.weaponOwned],E.readyWeapon=i.readyWeapon,E.backpack=i.backpack,E.cheatGod=i.cheatGod,E.cheatNoClip=i.cheatNoClip,A.health=i.health,E.cheatNoClip&&(A.flags|=F.MF_NOCLIP)),O4(E);let Z=Hd();return Yd(f.lines,u.sideDefs),{map:u,sim:f,player:E,skill:n,fastMonsters:h,respawnMonsters:m,subSectorAt:b,sectorAt:x,exitRequested:S,totalKills:R,totalItems:y,totalSecret:Z}}var Fn=6,Oc=23,Fc="WEBGPU_DOOM_SAVE",fi=1,q4="webgpu-doom:save:",Uc=e=>`${q4}slot:${e}`,X4=e=>`${q4}meta:${e}`;function $4(){try{if(typeof globalThis.localStorage<"u")return globalThis.localStorage}catch{}return gS()}function gS(){let e=new Map;return{getItem:t=>e.get(t)??null,setItem:(t,n)=>{e.set(t,n)},removeItem:t=>{e.delete(t)}}}function Dc(e){let t="";for(let n of e.toUpperCase()){let r=n.charCodeAt(0);if((r===32||r>=33&&r<=95)&&(t+=n,t.length>=Oc))break}return t}function Q4(e,t,n){let{map:r,sim:a,player:o}=e,i=$a().filter(d=>!d.removed&&d.save),s=new Map,l=0;for(let d of i)d.save.kind==="mobj"&&s.set(d.save.data,l++);let c=d=>d?s.get(d)??-1:-1,u=a.sectors.map(d=>({floorHeight:d.floorHeight,ceilingHeight:d.ceilingHeight,floorPic:d.floorPic,ceilingPic:d.ceilingPic,lightLevel:d.lightLevel,special:d.special,tag:d.tag,soundTargetId:c(d.soundTarget),soundTraversed:d.soundTraversed})),f=a.lines.map(d=>({flags:d.flags,special:d.special,tag:d.tag,seen:d.seen})),h=r.sideDefs.map(d=>({textureOffset:d.textureOffset,rowOffset:d.rowOffset,topTexture:d.topTexture,bottomTexture:d.bottomTexture,midTexture:d.midTexture})),m=[];for(let d of i){let{kind:g,data:v}=d.save;switch(g){case"mobj":{let p=v;m.push({kind:"mobj",id:s.get(p),x:p.x,y:p.y,z:p.z,angle:p.angle>>>0,momx:p.momx,momy:p.momy,momz:p.momz,radius:p.radius,height:p.height,floorZ:p.floorZ,ceilingZ:p.ceilingZ,type:p.type,state:p.state,tics:p.tics,sprite:p.sprite,frame:p.frame,flags:p.flags,health:p.health,targetId:c(p.target),tracerId:c(p.tracer),lastLook:p.lastLook,reactionTime:p.reactionTime,threshold:p.threshold,moveDir:p.moveDir,moveCount:p.moveCount,spawnPoint:p.spawnPoint?{...p.spawnPoint}:void 0});break}case"door":{let p=v;m.push({kind:"door",sector:p.sector.index,type:p.type,topHeight:p.topHeight,speed:p.speed,direction:p.direction,topWait:p.topWait,topCountdown:p.topCountdown});break}case"plat":{let p=v;m.push({kind:"plat",sector:p.sector.index,speed:p.speed,low:p.low,high:p.high,wait:p.wait,count:p.count,status:p.status,oldStatus:p.oldStatus,crush:p.crush,tag:p.tag,type:p.type});break}case"floor":{let p=v;m.push({kind:"floor",sector:p.sector.index,type:p.type,crush:p.crush,direction:p.direction,newSpecial:p.newSpecial,texture:p.texture,floorDestHeight:p.floorDestHeight,speed:p.speed});break}case"ceiling":{let p=v;m.push({kind:"ceiling",sector:p.sector.index,type:p.type,bottomHeight:p.bottomHeight,topHeight:p.topHeight,speed:p.speed,crush:p.crush,direction:p.direction,tag:p.tag,oldDirection:p.oldDirection});break}case"lightFlash":{let p=v;m.push({kind:"lightFlash",sector:p.sector.index,count:p.count,maxLight:p.maxLight,minLight:p.minLight,maxTime:p.maxTime,minTime:p.minTime});break}case"strobe":{let p=v;m.push({kind:"strobe",sector:p.sector.index,count:p.count,minLight:p.minLight,maxLight:p.maxLight,darkTime:p.darkTime,brightTime:p.brightTime});break}case"glow":{let p=v;m.push({kind:"glow",sector:p.sector.index,minLight:p.minLight,maxLight:p.maxLight,direction:p.direction});break}case"fireFlicker":{let p=v;m.push({kind:"fireFlicker",sector:p.sector.index,count:p.count,maxLight:p.maxLight,minLight:p.minLight});break}}}let{rndIndex:b,prndIndex:x}=If(),S={moId:c(o.mo),viewZ:o.viewZ,viewHeight:o.viewHeight,deltaViewHeight:o.deltaViewHeight,bob:o.bob,health:o.health,state:o.state,armorPoints:o.armorPoints,armorType:o.armorType,ammo:[...o.ammo],maxAmmo:[...o.maxAmmo],weaponOwned:[...o.weaponOwned],readyWeapon:o.readyWeapon,pendingWeapon:o.pendingWeapon,cards:[...o.cards],powers:[...o.powers],attackerId:c(o.attacker),damageCount:o.damageCount,bonusCount:o.bonusCount,killCount:o.killCount,itemCount:o.itemCount,secretCount:o.secretCount,attackDown:o.attackDown,useDown:o.useDown,backpack:o.backpack,cheatGod:o.cheatGod,cheatNoClip:o.cheatNoClip,psprites:o.psprites.map(d=>({state:d.state,tics:d.tics,sx:d.sx,sy:d.sy})),extraLight:o.extraLight,refire:o.refire};return{magic:Fc,version:fi,description:Dc(n),savedAt:Date.now(),mapName:r.name,skill:t,levelTime:Yt(),rndIndex:b,prndIndex:x,totalKills:e.totalKills,totalItems:e.totalItems,totalSecret:e.totalSecret,sectors:u,lines:f,sideDefs:h,thinkers:m,buttons:Vd(),player:S}}var Jn=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),U=e=>typeof e=="number"&&Number.isInteger(e),On=e=>typeof e=="boolean",nn=e=>typeof e=="string",bS=new Set(["topTexture","midTexture","bottomTexture"]);function xS(e,t){if(!Jn(e)||e.magic!==Fc||e.version!==fi||!nn(e.description)||!nn(e.mapName)||!/^E\dM\d$/.test(e.mapName)||t.checkNumForName(e.mapName)<0||!U(e.skill)||e.skill<0||e.skill>4||!U(e.levelTime)||e.levelTime<0||!U(e.rndIndex)||!U(e.prndIndex)||!U(e.totalKills)||!U(e.totalItems)||!U(e.totalSecret)||!Array.isArray(e.sectors)||!Array.isArray(e.lines)||!Array.isArray(e.sideDefs)||!Array.isArray(e.thinkers)||!Array.isArray(e.buttons)||!Jn(e.player))return null;let n=e.sectors.length,r=e.sideDefs.length;for(let i of e.sectors)if(!Jn(i)||!U(i.floorHeight)||!U(i.ceilingHeight)||!nn(i.floorPic)||!nn(i.ceilingPic)||!U(i.lightLevel)||!U(i.special)||!U(i.tag)||!U(i.soundTargetId)||!U(i.soundTraversed))return null;for(let i of e.lines)if(!Jn(i)||!U(i.flags)||!U(i.special)||!U(i.tag)||!On(i.seen))return null;for(let i of e.sideDefs)if(!Jn(i)||!U(i.textureOffset)||!U(i.rowOffset)||!nn(i.topTexture)||!nn(i.bottomTexture)||!nn(i.midTexture))return null;let a=new Set;for(let i of e.thinkers){if(!Jn(i)||!nn(i.kind))return null;switch(i.kind){case"mobj":if(!U(i.id)||i.id<0||a.has(i.id)||!U(i.x)||!U(i.y)||!U(i.z)||!U(i.angle)||!U(i.momx)||!U(i.momy)||!U(i.momz)||!U(i.radius)||!U(i.height)||!U(i.floorZ)||!U(i.ceilingZ)||!U(i.type)||i.type<0||i.type>=Re.length||!U(i.state)||i.state<0||i.state>=gt.length||!U(i.tics)||!U(i.sprite)||!U(i.frame)||!U(i.flags)||!U(i.health)||!U(i.targetId)||!U(i.tracerId)||!U(i.lastLook)||!U(i.reactionTime)||!U(i.threshold)||!U(i.moveDir)||!U(i.moveCount))return null;a.add(i.id);break;case"door":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.type)||!U(i.topHeight)||!U(i.speed)||!U(i.direction)||!U(i.topWait)||!U(i.topCountdown))return null;break;case"plat":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.speed)||!U(i.low)||!U(i.high)||!U(i.wait)||!U(i.count)||!U(i.status)||!U(i.oldStatus)||!On(i.crush)||!U(i.tag)||!U(i.type))return null;break;case"floor":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.type)||!On(i.crush)||!U(i.direction)||!U(i.newSpecial)||!nn(i.texture)||!U(i.floorDestHeight)||!U(i.speed))return null;break;case"ceiling":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.type)||!U(i.bottomHeight)||!U(i.topHeight)||!U(i.speed)||!On(i.crush)||!U(i.direction)||!U(i.tag)||!U(i.oldDirection))return null;break;case"lightFlash":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.count)||!U(i.maxLight)||!U(i.minLight)||!U(i.maxTime)||!U(i.minTime))return null;break;case"strobe":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.count)||!U(i.minLight)||!U(i.maxLight)||!U(i.darkTime)||!U(i.brightTime))return null;break;case"glow":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.minLight)||!U(i.maxLight)||!U(i.direction))return null;break;case"fireFlicker":if(!U(i.sector)||i.sector<0||i.sector>=n||!U(i.count)||!U(i.maxLight)||!U(i.minLight))return null;break;default:return null}}for(let i of e.buttons)if(!Jn(i)||!U(i.sideIndex)||i.sideIndex<0||i.sideIndex>=r||!nn(i.slot)||!bS.has(i.slot)||!nn(i.restore)||!U(i.timer)||!U(i.x)||!U(i.y))return null;let o=e.player;if(!U(o.moId)||!a.has(o.moId)||!U(o.viewZ)||!U(o.viewHeight)||!U(o.deltaViewHeight)||!U(o.bob)||!U(o.health)||!U(o.state)||!U(o.armorPoints)||!U(o.armorType)||!U(o.readyWeapon)||o.readyWeapon<0||o.readyWeapon>=9||!U(o.pendingWeapon)||o.pendingWeapon<-1||o.pendingWeapon>=9||!U(o.attackerId)||!U(o.damageCount)||!U(o.bonusCount)||!U(o.killCount)||!U(o.itemCount)||!U(o.secretCount)||!On(o.attackDown)||!On(o.useDown)||!On(o.backpack)||!On(o.cheatGod)||!On(o.cheatNoClip)||!U(o.extraLight)||!U(o.refire)||!Array.isArray(o.ammo)||o.ammo.length!==4||!o.ammo.every(U)||!Array.isArray(o.maxAmmo)||o.maxAmmo.length!==4||!o.maxAmmo.every(U)||!Array.isArray(o.weaponOwned)||o.weaponOwned.length!==9||!o.weaponOwned.every(On)||!Array.isArray(o.cards)||o.cards.length!==6||!o.cards.every(On)||!Array.isArray(o.powers)||o.powers.length!==6||!o.powers.every(U)||!Array.isArray(o.psprites)||o.psprites.length!==2)return null;for(let i of o.psprites)if(!Jn(i)||!U(i.state)||i.state<0||i.state>=gt.length||!U(i.tics)||!U(i.sx)||!U(i.sy))return null;return e}function J4(e,t){let n=e.getNumForName(t.mapName),r=e.lumpNum(n+8).length/26|0,a=e.lumpNum(n+2).length/14|0,o=e.lumpNum(n+3).length/30|0;if(t.sectors.length!==r||t.lines.length!==a||t.sideDefs.length!==o)throw new Error(`Save geometry mismatch for ${t.mapName}`);let i=Ic(e,t.mapName,t.skill),{map:s,sim:l,subSectorAt:c,sectorAt:u,exitRequested:f}=i;for(let d=0;d<l.sectors.length;d++){let g=t.sectors[d],v=l.sectors[d];v.floorHeight=g.floorHeight|0,v.ceilingHeight=g.ceilingHeight|0,v.floorPic=g.floorPic,v.ceilingPic=g.ceilingPic,v.lightLevel=g.lightLevel|0,v.special=g.special|0,v.tag=g.tag|0,v.soundTraversed=g.soundTraversed|0,v.soundTarget=null,v.specialData=null;let p=s.sectors[d];p.floorHeight=v.floorHeight>>16,p.ceilingHeight=v.ceilingHeight>>16,p.floorPic=v.floorPic,p.ceilingPic=v.ceilingPic,p.lightLevel=v.lightLevel,p.special=v.special,p.tag=v.tag}for(let d=0;d<l.lines.length;d++){let g=t.lines[d],v=l.lines[d];v.flags=g.flags|0,v.special=g.special|0,v.tag=g.tag|0,v.seen=g.seen}for(let d=0;d<s.sideDefs.length;d++){let g=t.sideDefs[d],v=s.sideDefs[d];v.textureOffset=g.textureOffset|0,v.rowOffset=g.rowOffset|0,v.topTexture=g.topTexture,v.bottomTexture=g.bottomTexture,v.midTexture=g.midTexture}let h=new Map,m=[];for(let d of t.thinkers)switch(d.kind){case"mobj":{let g={x:d.x|0,y:d.y|0,z:d.z|0,angle:d.angle>>>0,momx:d.momx|0,momy:d.momy|0,momz:d.momz|0,radius:d.radius|0,height:d.height|0,floorZ:d.floorZ|0,ceilingZ:d.ceilingZ|0,type:d.type|0,state:d.state|0,tics:d.tics|0,sprite:d.sprite|0,frame:d.frame|0,flags:d.flags|0,health:d.health|0,subSector:0,player:null,removed:!1,target:null,tracer:null,lastLook:d.lastLook|0,reactionTime:d.reactionTime|0,threshold:d.threshold|0,moveDir:d.moveDir|0,moveCount:d.moveCount|0,spawnPoint:d.spawnPoint??{x:d.x>>16|0,y:d.y>>16|0,angle:0,type:0,options:0},bnext:null,bprev:null,snext:null,sprev:null,sector:null,blockIndex:-1};dr(g),O3(g),h.set(d.id,g),m.push(d);break}case"door":Sd(l.sectors[d.sector],{type:d.type,topHeight:d.topHeight|0,speed:d.speed|0,direction:d.direction|0,topWait:d.topWait|0,topCountdown:d.topCountdown|0});break;case"plat":Ad(l.sectors[d.sector],{speed:d.speed|0,low:d.low|0,high:d.high|0,wait:d.wait|0,count:d.count|0,status:d.status,oldStatus:d.oldStatus,crush:d.crush,tag:d.tag|0,type:d.type});break;case"floor":fd(l.sectors[d.sector],{type:d.type,crush:d.crush,direction:d.direction|0,newSpecial:d.newSpecial|0,texture:d.texture,floorDestHeight:d.floorDestHeight|0,speed:d.speed|0});break;case"ceiling":Ld(l.sectors[d.sector],{type:d.type,bottomHeight:d.bottomHeight|0,topHeight:d.topHeight|0,speed:d.speed|0,crush:d.crush,direction:d.direction|0,tag:d.tag|0,oldDirection:d.oldDirection|0});break;case"lightFlash":Fd(l.sectors[d.sector],{count:d.count|0,maxLight:d.maxLight|0,minLight:d.minLight|0,maxTime:d.maxTime|0,minTime:d.minTime|0});break;case"strobe":Ud(l.sectors[d.sector],{count:d.count|0,minLight:d.minLight|0,maxLight:d.maxLight|0,darkTime:d.darkTime|0,brightTime:d.brightTime|0});break;case"glow":Gd(l.sectors[d.sector],{minLight:d.minLight|0,maxLight:d.maxLight|0,direction:d.direction|0});break;case"fireFlicker":Bd(l.sectors[d.sector],{count:d.count|0,maxLight:d.maxLight|0,minLight:d.minLight|0});break}for(let d of m){let g=h.get(d.id);g.target=d.targetId>=0?h.get(d.targetId)??null:null,g.tracer=d.tracerId>=0?h.get(d.tracerId)??null:null}for(let d=0;d<l.sectors.length;d++){let g=t.sectors[d].soundTargetId;l.sectors[d].soundTarget=g>=0?h.get(g)??null:null}let b=t.player,x=h.get(b.moId);if(!x)throw new Error("Save missing player mobj");let S={mo:x,message:"",viewZ:b.viewZ|0,viewHeight:b.viewHeight|0,deltaViewHeight:b.deltaViewHeight|0,bob:b.bob|0,health:b.health|0,state:b.state|0,armorPoints:b.armorPoints|0,armorType:b.armorType|0,ammo:[...b.ammo],maxAmmo:[...b.maxAmmo],weaponOwned:[...b.weaponOwned],readyWeapon:b.readyWeapon|0,pendingWeapon:b.pendingWeapon|0,cards:[...b.cards],powers:[...b.powers],attacker:b.attackerId>=0?h.get(b.attackerId)??null:null,damageCount:b.damageCount|0,bonusCount:b.bonusCount|0,killCount:b.killCount|0,itemCount:b.itemCount|0,secretCount:b.secretCount|0,attackDown:b.attackDown,useDown:b.useDown,backpack:b.backpack,cheatGod:b.cheatGod,cheatNoClip:b.cheatNoClip,psprites:b.psprites.map(d=>({state:d.state|0,tics:d.tics|0,sx:d.sx|0,sy:d.sy|0})),extraLight:b.extraLight|0,cmd:{forwardMove:0,sideMove:0,angleTurn:0,buttons:0},refire:b.refire|0,pitch:0,autoAim:!0};return x.player=S,i.setPlayer(S),W4(t.levelTime),Rf(t.rndIndex,t.prndIndex),{level:{map:s,sim:l,player:S,skill:i.skill,fastMonsters:i.fastMonsters,respawnMonsters:i.respawnMonsters,subSectorAt:c,sectorAt:u,exitRequested:f,totalKills:t.totalKills,totalItems:t.totalItems,totalSecret:t.totalSecret},skill:t.skill,buttons:t.buttons.map(d=>({...d}))}}function em(e){let t=[];for(let n=0;n<Fn;n++)t.push(vS(e,n));return t}function vS(e,t){if(!Number.isInteger(t)||t<0||t>=Fn)return null;try{let n=e.getItem(Uc(t));if(!n)return null;let r=e.getItem(X4(t));if(r){let o=JSON.parse(r);if(Jn(o)&&o.v===fi&&nn(o.description)&&nn(o.mapName)&&U(o.skill)&&typeof o.savedAt=="number")return{slot:t,description:Dc(o.description),mapName:o.mapName,skill:o.skill,savedAt:o.savedAt}}let a=JSON.parse(n);if(Jn(a)&&a.magic===Fc&&a.version===fi&&nn(a.description)&&nn(a.mapName)&&U(a.skill))return{slot:t,description:Dc(a.description),mapName:a.mapName,skill:a.skill,savedAt:typeof a.savedAt=="number"?a.savedAt:0}}catch{}return null}function tm(e,t,n){if(!Number.isInteger(t)||t<0||t>=Fn)return!1;try{let r=JSON.stringify(n),a=JSON.stringify({v:fi,description:n.description,mapName:n.mapName,skill:n.skill,savedAt:n.savedAt});return e.setItem(Uc(t),r),e.setItem(X4(t),a),!0}catch{return!1}}function nm(e,t,n){if(!Number.isInteger(t)||t<0||t>=Fn)return null;try{let r=e.getItem(Uc(t));return r?xS(JSON.parse(r),n):null}catch{return null}}var xo="__HOLIDAY_BANNER__",Hs="Happy Holidays!";var _S=/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,rm=typeof Intl<"u"&&typeof Intl.Segmenter=="function"?new Intl.Segmenter(void 0,{granularity:"grapheme"}):null;function Gc(e){return rm?Array.from(rm.segment(e),t=>t.segment):[...e]}function va(e){if(typeof e!="string")return null;let t=e.replace(_S," ").replace(/\s+/g," ").trim();if(!t)return null;let n=Gc(t);return n.length<=64?t:n.slice(0,64).join("").trimEnd()||null}function om(e){let t=new URLSearchParams(e),n=t.get("greeting")??t.get("holidayGreeting")??t.get("message");n===null&&t.forEach((a,o)=>{if(n!==null)return;let i=o.toLowerCase();(i==="greeting"||i==="holidaygreeting"||i==="message")&&(n=a)});let r=va(n);return r?{greeting:r,explicit:!0}:{greeting:null,explicit:!1}}function im(e,t){let n=va(t);return!e&&!n?{visible:!1,text:Hs}:{visible:!0,text:n??Hs}}function yS(e){let t=(va(e)??Hs).toUpperCase(),n=Gc(t);if(n.length<=17)return[t];let r=t.split(" ").filter(Boolean);if(r.length<=1){let s=Math.ceil(n.length/2);return[n.slice(0,s).join(""),n.slice(s).join("")]}let a=s=>Gc(s).length,o=1,i=1/0;for(let s=1;s<r.length;s++){let l=a(r.slice(0,s).join(" ")),c=a(r.slice(s).join(" ")),u=Math.abs(l-c);u<i&&(i=u,o=s)}return[r.slice(0,o).join(" "),r.slice(o).join(" ")]}function sm(){return{width:256,height:58,leftOffset:0,topOffset:0,data:new Uint8Array(256*58*2)}}function am(e,t,n,r,a){e.save(),e.translate(t,n),e.scale(a*r,r);let o=(s,l,c)=>{e.save(),e.rotate(s),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(l*.28,-c*1.15,l*.52,-c*.55),e.quadraticCurveTo(l*.72,-c*.95,l,0),e.quadraticCurveTo(l*.72,c*.95,l*.52,c*.55),e.quadraticCurveTo(l*.28,c*1.15,0,0),e.closePath();let u=e.createLinearGradient(0,-c,l,c);u.addColorStop(0,"#125a24"),u.addColorStop(.5,"#1d8c37"),u.addColorStop(1,"#0b3d17"),e.fillStyle=u,e.fill(),e.lineWidth=2.6,e.strokeStyle="#051a0a",e.stroke(),e.beginPath(),e.moveTo(4,0),e.lineTo(l*.85,0),e.lineWidth=1.6,e.strokeStyle="#6fe07c",e.stroke(),e.restore()};o(-.52,40,14),o(.42,36,13),o(2.35,32,12);let i=[[-2,-2,7.2],[7,3,6.6],[-6,6,6.2]];for(let[s,l,c]of i){let u=e.createRadialGradient(s-c*.3,l-c*.3,c*.15,s,l,c);u.addColorStop(0,"#ff9a8a"),u.addColorStop(.35,"#e81818"),u.addColorStop(1,"#5e0404"),e.beginPath(),e.arc(s,l,c,0,Math.PI*2),e.fillStyle=u,e.fill(),e.lineWidth=2,e.strokeStyle="#1f0202",e.stroke()}e.restore()}function lm(e,t="upscaled"){let n=va(e)??Hs,r=yS(n),a=document.createElement("canvas");a.width=1024,a.height=232;let o=a.getContext("2d");o.clearRect(0,0,a.width,a.height);let s=a.width-56*2,l=r.length>1,u=l?82:124,f=A=>`900 ${A}px "Impact", "Arial Narrow", "Arial Black", "Helvetica Neue", sans-serif`;o.font=f(u);let h=1;for(let A of r)h=Math.max(h,o.measureText(A).width);h>s&&(u=Math.max(28,Math.floor(u*(s/h))));let m=Math.round(u*1.04),b=l?m*1.92:u*.96,x=Math.round((a.height-b)*.5+u*.78);o.save();let S=o.createRadialGradient(a.width*.5,a.height*.48,20,a.width*.5,a.height*.48,a.width*.48);S.addColorStop(0,"rgba(32, 6, 4, 0.48)"),S.addColorStop(.65,"rgba(18, 4, 2, 0.22)"),S.addColorStop(1,"rgba(0, 0, 0, 0.0)"),o.fillStyle=S,o.fillRect(0,0,a.width,a.height),o.restore();let d=(A,E)=>{o.save(),o.font=f(u),o.textAlign="center",o.textBaseline="alphabetic",o.lineJoin="miter",o.miterLimit=3;let j=/^[\x20-\x7E]*$/.test(A)?[...A]:[A],ne=j.map(ke=>o.measureText(ke).width),Se=Math.max(2,u*.035),O=ne.reduce((ke,V)=>ke+V,0)+Math.max(0,j.length-1)*Se,K=O>s?s/O:1,z=-u*.78,J=u*.04,ue=a.width*.5,be=(ke,V,T,W,te,he=!1)=>{let _e=ue-O*K*.5;for(let re=0;re<j.length;re++){let se=j[re],M=ne[re]*K,D=_e+M*.5,X=j.length>1?re/(j.length-1)*2-1:0,ve=1+X*X*(l?.08:.14),Ce=X*X*(l?4:9);o.save(),o.translate(D+ke,E+V+Ce),o.scale(K,ve),he&&(o.beginPath(),o.rect(-M*.8/K,z-u*.1,M*1.6/K,u*.21),o.clip()),W&&te>0&&(o.strokeStyle=W,o.lineWidth=te/Math.max(.5,K),o.strokeText(se,0,0)),T&&(o.fillStyle=T,o.fillText(se,0,0)),o.restore(),_e+=M+Se*K}};be(9,13,"rgba(0, 0, 0, 0.85)","rgba(0, 0, 0, 0.85)",Math.max(10,u*.14));let xe=l?7:10;for(let ke=xe;ke>=1;ke--){let V=Math.round(28+(xe-ke)*7),T=Math.round(V*1.45),W=`rgb(${Math.min(130,T)}, ${Math.round(V*.68)}, ${Math.round(V*.42)})`;be(ke*.55,ke*1.15,W,"#120604",Math.max(6,u*.085))}be(0,0,null,"#090a12",Math.max(8,u*.11));let pe=o.createLinearGradient(0,z,0,J);pe.addColorStop(0,"#c8e4ff"),pe.addColorStop(.14,"#5a94d8"),pe.addColorStop(.36,"#234c8c"),pe.addColorStop(.47,"#111d34"),pe.addColorStop(.53,"#ffe052"),pe.addColorStop(.68,"#f06814"),pe.addColorStop(.86,"#d41a14"),pe.addColorStop(1,"#780808"),be(0,0,pe,null,0);let fe=o.createLinearGradient(0,z,0,J);fe.addColorStop(0,"rgba(255, 255, 255, 0.78)"),fe.addColorStop(.42,"rgba(130, 195, 255, 0.42)"),fe.addColorStop(.54,"rgba(255, 232, 118, 0.62)"),fe.addColorStop(1,"rgba(255, 96, 48, 0.30)"),be(0,-1.5,null,fe,Math.max(2.4,u*.025));let Y=o.createLinearGradient(0,z-u*.04,0,z+u*.14);return Y.addColorStop(0,"rgba(255, 255, 255, 0.96)"),Y.addColorStop(.55,"rgba(224, 244, 255, 0.78)"),Y.addColorStop(1,"rgba(140, 195, 240, 0.00)"),be(0,-1.5,Y,"rgba(255, 255, 255, 0.45)",Math.max(1.2,u*.012),!0),o.restore(),Math.min(s,O*K)},g=s;for(let A=0;A<r.length;A++){let E=d(r[A],x+A*m);A===0&&(g=E)}let v=Math.min(a.width*.5-56,g*.5+10),p=Math.max(38,x-u*.72);if(am(o,a.width*.5-v,p,l?.95:1.15,1),am(o,a.width*.5+v,p,l?.95:1.15,-1),t==="upscaled")return a;let w=document.createElement("canvas");w.width=256,w.height=58;let C=w.getContext("2d");C.imageSmoothingEnabled=!0,C.imageSmoothingQuality="high",C.drawImage(a,0,0,w.width,w.height);let R=C.getImageData(0,0,w.width,w.height),y=R.data;for(let A=0;A<y.length;A+=4)y[A+3]<108?(y[A]=0,y[A+1]=0,y[A+2]=0,y[A+3]=0):(y[A+0]=Math.min(255,Math.round(y[A+0]/8)*8),y[A+1]=Math.min(255,Math.round(y[A+1]/8)*8),y[A+2]=Math.min(255,Math.round(y[A+2]/8)*8),y[A+3]=255);return C.putImageData(R,0,0),w}var vo=16,ES=-32,cm=80,um=54,LS=180,Bc="empty slot",Ws=`you can't save if you aren't playing!

press a key.`,CS=`you haven't picked a quicksave slot yet!

press a key.`,NS=`could not save game!
storage unavailable.

press a key.`,kS=`could not load saved game!

press a key.`,RS=`are you sure? this skill level
isn't even remotely fair.

press y or n.`,Hc=[`please don't leave, there's more
demons to toast!`,`let's beat it -- this is turning
into a bloodbath!`,`i wouldn't leave if i were you.
dos is much worse.`,`you're trying to say you like dos
better than me, right?`,`don't leave yet -- there's a
demon around that corner!`,`ya know, next time you come in here
i'm gonna toast ya.`,"go ahead and leave. see if i care.",`are you sure you want to
quit this great game?`],Wc=["sfx_pldeth","sfx_dmpain","sfx_popain","sfx_slop","sfx_telept","sfx_posit1","sfx_posit3","sfx_sgtatk"],IS=`are you sure you want to end the game?

press y or n.`,DS=`this is the shareware version of doom.

you need to order the entire trilogy.

press a key.`,OS="(press y to quit)",FS=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","AltLeft","AltRight","MetaLeft","MetaRight","CapsLock"]);function fm(){return["M_DOOM","M_NEWG","M_SKILL","M_EPISOD","M_EPI1","M_EPI2","M_EPI3","M_EPI4","M_NGAME","M_OPTION","M_LOADG","M_SAVEG","M_RDTHIS","M_QUITG","M_LGTTL","M_SGTTL","M_LSLEFT","M_LSCNTR","M_LSRGHT","M_ENDGAM","M_PAUSE","M_JKILL","M_ROUGH","M_HURT","M_ULTRA","M_NMARE","M_SKULL1","M_SKULL2","M_OPTTTL","M_MESSG","M_MSGON","M_MSGOFF","M_DETAIL","M_GDHIGH","M_GDLOW","M_SCRNSZ","M_MSENS","M_SVOL","M_SFXVOL","M_MUSVOL","M_THERML","M_THERMM","M_THERMR","M_THERMO","HELP1","HELP2","HELP"]}var dn=(e,t,n)=>e<t?t:e>n?n:e;function US(e,t){let n=0;for(let r of e.toUpperCase()){let a=r.charCodeAt(0);if(a<33||a>95){n+=4;continue}let o=t?.get(`STCFN${String(a).padStart(3,"0")}`);n+=o?o.width:7}return n}function GS(e,t){let n=e.split(`
`),r=(t?.get("STCFN033")?.height??7)+2,a=n.length*r,o=Math.floor(100-a/2),i=[];for(let s of n){if(s.length>0){let l=Math.floor(160-US(s,t)/2);if(t)i.push(...rn(t,s,l,o));else{let c=l;for(let u of s.toUpperCase()){let f=u.charCodeAt(0);if(f<33||f>95){c+=4;continue}i.push({name:`STCFN${String(f).padStart(3,"0")}`,x:c,y:o}),c+=7}}}o+=r}return i}var Zs=class{constructor(t,n){this.hooks=t;let r=rs({...Vn,...n});this.sfxVol=r.sfxVol,this.musVol=r.musVol,this.screenSize=r.screenSize,this.messagesOn=r.messagesOn,this.detail=r.detail,this.gamma=r.gamma;let a=n?.mouseSens;typeof a=="number"&&Number.isFinite(a)&&(this.mouseSens=Zn(a));let o=c=>t.hasLump?t.hasLump(c):!0,i=o("HELP1")?"HELP1":o("HELP")?"HELP":"CREDIT",s=i==="HELP1"&&o("HELP2")?"HELP2":i==="HELP"&&o("CREDIT")?"CREDIT":null;this.readDef2={id:"read2",x:280,y:185,lastOn:0,readLump:s??"HELP2",items:[{lump:"",action:()=>this.finishReadThis()}]},this.readDef1={id:"read1",x:280,y:185,lastOn:0,readLump:i,items:[{lump:"",action:()=>{s?this.push(this.readDef2):this.finishReadThis()}}]},this.skillDef={id:"skill",titles:[{lump:"M_NEWG",x:96,y:14},{lump:"M_SKILL",x:54,y:38}],x:48,y:63,lastOn:2,items:[{lump:"M_JKILL",alphaKey:"i",action:()=>this.chooseSkill(0)},{lump:"M_ROUGH",alphaKey:"h",action:()=>this.chooseSkill(1)},{lump:"M_HURT",alphaKey:"h",action:()=>this.chooseSkill(2)},{lump:"M_ULTRA",alphaKey:"u",action:()=>this.chooseSkill(3)},{lump:"M_NMARE",alphaKey:"n",action:()=>this.chooseSkill(4)}]};let l=[{lump:"M_EPI1",alphaKey:"k",action:()=>this.chooseEpisode(1)},{lump:"M_EPI2",alphaKey:"t",action:()=>this.chooseEpisode(2)},{lump:"M_EPI3",alphaKey:"i",action:()=>this.chooseEpisode(3)}];t.hasEpisode?.(4)&&l.push(o("M_EPI4")?{lump:"M_EPI4",alphaKey:"t",action:()=>this.chooseEpisode(4)}:{label:"THY FLESH CONSUMED",alphaKey:"t",action:()=>this.chooseEpisode(4)}),this.episodeDef={id:"episode",titles:[{lump:"M_EPISOD",x:54,y:38}],x:48,y:63,lastOn:0,items:l},this.soundDef={id:"sound",titles:[{lump:"M_SVOL",x:60,y:38}],x:80,y:64,lastOn:0,items:[{lump:"M_SFXVOL",alphaKey:"s",slider:{value:()=>this.sfxVol,width:16,move:c=>this.setSfx(this.sfxVol+c),set:c=>this.setSfx(c)}},{lump:"M_MUSVOL",alphaKey:"m",slider:{value:()=>this.musVol,width:16,move:c=>this.setMus(this.musVol+c),set:c=>this.setMus(c)}}]},this.optionsDef={id:"options",titles:[{lump:"M_OPTTTL",x:108,y:15}],x:60,y:37,lastOn:0,items:[{lump:"M_ENDGAM",alphaKey:"e",action:()=>this.triggerEndGame(!0)},{lump:"M_MESSG",alphaKey:"m",indicator:()=>this.messagesOn?"M_MSGON":"M_MSGOFF",indicatorX:122,isToggle:!0,action:()=>this.toggleMessages(!0)},{lump:"M_DETAIL",alphaKey:"g",indicator:()=>this.detail?"M_GDLOW":"M_GDHIGH",indicatorX:178,isToggle:!0,action:()=>this.toggleDetail(!0)},{lump:"M_SCRNSZ",alphaKey:"s",slider:{value:()=>this.screenSize,width:9,move:c=>this.setScreen(this.screenSize+c),set:c=>this.setScreen(c)}},{lump:"M_MSENS",alphaKey:"m",slider:{value:()=>this.mouseSens,width:Jl,move:c=>this.setSens(this.mouseSens+c),set:c=>this.setSens(c),valueText:()=>U1(this.mouseSens)}},{lump:"M_SVOL",alphaKey:"s",action:()=>this.push(this.soundDef)}]},this.loadDef={id:"load",titles:[{lump:"M_LGTTL",x:72,y:28}],x:cm,y:um,lastOn:0,isSaveLoad:!0,items:Array.from({length:Fn},(c,u)=>({action:()=>this.loadSelect(u)}))},this.saveDef={id:"save",titles:[{lump:"M_SGTTL",x:72,y:28}],x:cm,y:um,lastOn:0,isSaveLoad:!0,items:Array.from({length:Fn},(c,u)=>({action:()=>this.saveSelect(u)}))},this.mainDef={id:"main",titles:[{lump:"M_DOOM",x:94,y:2}],x:97,y:64,lastOn:0,items:[{lump:"M_NGAME",alphaKey:"n",action:()=>this.push(this.episodeDef)},{lump:"M_OPTION",alphaKey:"o",action:()=>this.push(this.optionsDef)},{lump:"M_LOADG",alphaKey:"l",action:()=>this.openLoadMenu()},{lump:"M_SAVEG",alphaKey:"s",action:()=>this.openSaveMenu()},{lump:"M_RDTHIS",alphaKey:"r",action:()=>this.push(this.readDef1)},{lump:"M_QUITG",alphaKey:"q",action:()=>this.triggerQuitGame(!0)}]},t.setSfxVolume?.(this.sfxVol/15),t.setMusicVolume?.(this.musVol/15),t.setMouseSens?.(this.mouseSens),t.setScreenSize?.(this.screenSize),t.setStatusBar?.(this.screenSize<8),t.setMessages?.(this.messagesOn),t.setDetail?.(this.detail),t.setGamma?.(this.gamma)}active=!1;stack=[];itemOn=0;skullTic=0;whichSkull=0;chosenEpisode=1;modal=null;sfxVol;musVol;screenSize;mouseSens=Cr;messagesOn;detail;gamma;saveStrings=Array.from({length:Fn},()=>Bc);slotOccupied=Array.from({length:Fn},()=>!1);saveStringEnter=!1;saveSlot=0;saveOldString="";quickSaveSlot=-1;mainDef;episodeDef;skillDef;optionsDef;soundDef;loadDef;saveDef;readDef1;readDef2;get modalActive(){return this.modal!==null}get modalMessage(){return this.modal?.text??null}get messageText(){return this.modal?.text??null}get currentMenuId(){return this.active&&this.stack.length>0?this.current.id:null}get selectedIndex(){return this.itemOn}get skullFrame(){return this.whichSkull}isTyping(){return this.saveStringEnter}hasMessage(){return this.modal!==null}currentMessage(){return this.modal?.text??null}slotLabels(){return this.saveStrings}get mouseSensitivity(){return this.mouseSens}syncMouseSens(t){this.mouseSens=Zn(t)}getOptions(){return{sfxVol:this.sfxVol,musVol:this.musVol,screenSize:this.screenSize,messagesOn:this.messagesOn,detail:this.detail,gamma:this.gamma}}notifyOptions(){this.hooks.onOptionsChange?.(this.getOptions())}syncActive(t){t!==this.active&&this.hooks.onActiveChange?.(this.active)}setSfx(t){this.sfxVol=dn(t,0,15),this.hooks.setSfxVolume?.(this.sfxVol/15),this.notifyOptions()}setMus(t){this.musVol=dn(t,0,15),this.hooks.setMusicVolume?.(this.musVol/15),this.notifyOptions()}setSens(t){this.mouseSens=Zn(t),this.hooks.setMouseSens?.(this.mouseSens)}setScreen(t){this.screenSize=dn(t,0,8),this.hooks.setScreenSize?.(this.screenSize),this.hooks.setStatusBar?.(this.screenSize<8),this.notifyOptions()}adjustScreenSize(t){let n=this.screenSize;this.setScreen(this.screenSize+t),this.screenSize!==n&&k(null,"sfx_stnmov")}toggleMessages(t=!1){this.messagesOn=!this.messagesOn,this.hooks.setMessages?.(this.messagesOn),this.hooks.showMessage?.(this.messagesOn?"Messages ON":"Messages OFF",!0),k(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}toggleDetail(t=!1){this.detail^=1,this.hooks.setDetail?.(this.detail),this.hooks.showMessage?.(this.detail?"Low detail":"High detail",!0),k(null,t?"sfx_pistol":"sfx_swtchn"),this.notifyOptions()}cycleGamma(){return this.gamma=(this.gamma+1)%5,this.hooks.setGamma?.(this.gamma),this.hooks.showMessage?.(Su[this.gamma],!0),this.notifyOptions(),this.gamma}canSaveNow(){return this.hooks.canSave?this.hooks.canSave():!1}readSaveStrings(){let t=this.hooks.getSaveSlots?.()??[];for(let n=0;n<Fn;n++){let r=t[n];r&&r.length>0?(this.saveStrings[n]=r,this.slotOccupied[n]=!0):(this.saveStrings[n]=Bc,this.slotOccupied[n]=!1)}}openLoadMenu(){this.readSaveStrings(),this.push(this.loadDef)}openSaveMenu(){if(!this.canSaveNow()){k(null,"sfx_oof"),this.startModal(Ws,!1,this.active);return}this.readSaveStrings(),this.push(this.saveDef)}openSaveMenuFromHotkey(){if(!this.canSaveNow()){k(null,"sfx_oof"),this.startModal(Ws,!1,this.active);return}this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=dn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.hooks.onOpen?.(),k(null,"sfx_swtchn"),this.syncActive(t)}openLoadMenuFromHotkey(){this.readSaveStrings();let t=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.loadDef],this.itemOn=dn(this.loadDef.lastOn,0,this.loadDef.items.length-1),this.hooks.onOpen?.(),k(null,"sfx_swtchn"),this.syncActive(t)}quickSave(){if(!this.canSaveNow()){k(null,"sfx_oof"),this.startModal(Ws,!1,this.active);return}if(this.readSaveStrings(),this.quickSaveSlot<0){let n=this.active;this.active=!0,this.modal=null,this.saveStringEnter=!1,this.stack=[this.mainDef,this.saveDef],this.itemOn=dn(this.saveDef.lastOn,0,this.saveDef.items.length-1),this.quickSaveSlot=-2,this.hooks.onOpen?.(),k(null,"sfx_swtchn"),this.syncActive(n);return}let t=this.saveStrings[this.quickSaveSlot];this.startModal(`quicksave over your game named

'${t}'?

press y or n.`,!0,this.active,()=>this.doSave(this.quickSaveSlot,t))}quickLoad(){if(this.readSaveStrings(),this.quickSaveSlot<0||!this.slotOccupied[this.quickSaveSlot]){k(null,"sfx_oof"),this.startModal(CS,!1,this.active);return}let t=this.quickSaveSlot,n=this.saveStrings[t];this.startModal(`do you want to quickload the game named

'${n}'?

press y or n.`,!0,this.active,()=>this.loadSelect(t))}saveSelect(t){if(!this.canSaveNow()){k(null,"sfx_oof"),this.startModal(Ws,!1,this.active);return}this.saveStringEnter=!0,this.saveSlot=t,this.saveOldString=this.saveStrings[t],this.slotOccupied[t]||(this.saveStrings[t]=""),k(null,"sfx_pistol")}doSave(t,n){if(!(this.hooks.saveGame?this.hooks.saveGame(t,n):!1)){this.saveStrings[t]=this.saveOldString||Bc,k(null,"sfx_oof"),this.startModal(NS,!1,this.active);return}this.saveStrings[t]=n,this.slotOccupied[t]=!0,this.saveDef.lastOn=t,this.quickSaveSlot===-2&&(this.quickSaveSlot=t),k(null,"sfx_pistol"),this.close()}loadSelect(t){if(!this.slotOccupied[t]){k(null,"sfx_oof");return}if(!(this.hooks.loadGame?this.hooks.loadGame(t):!1)){this.readSaveStrings(),k(null,"sfx_oof"),this.startModal(kS,!1,this.active);return}this.loadDef.lastOn=t,k(null,"sfx_pistol"),this.close()}open(){let t=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[this.mainDef],this.itemOn=dn(this.mainDef.lastOn,0,this.mainDef.items.length-1),this.hooks.onOpen?.(),k(null,"sfx_swtchn"),this.syncActive(t)}close(){let t=this.active;this.stack.length>0&&!this.current.readLump&&(this.current.lastOn=this.itemOn),this.active=!1,this.saveStringEnter=!1,this.modal=null,this.stack=[],this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.syncActive(t)}openDirect(t){let n=this.active;this.active=!0,this.saveStringEnter=!1,this.modal=null,this.stack=[t],this.itemOn=dn(t.lastOn,0,t.items.length-1),this.hooks.onOpen?.(),k(null,"sfx_swtchn"),this.syncActive(n)}get current(){return this.stack[this.stack.length-1]}push(t){this.stack.length>0&&(this.current.lastOn=this.itemOn),this.stack.push(t),this.itemOn=dn(t.lastOn,0,t.items.length-1),k(null,"sfx_pistol")}pop(){if(k(null,"sfx_swtchx"),this.stack.length>1){let t=this.stack.pop();t.readLump||(t.lastOn=this.itemOn),t===this.saveDef&&this.quickSaveSlot===-2&&(this.quickSaveSlot=-1),this.itemOn=dn(this.current.lastOn,0,this.current.items.length-1)}else this.stack.length===1&&(this.current.lastOn=this.itemOn),this.close()}finishReadThis(){for(k(null,"sfx_pistol");this.stack.length>0&&this.current.readLump;)this.stack.pop();this.stack.length>0?this.itemOn=dn(this.current.lastOn,0,this.current.items.length-1):this.close()}startModal(t,n,r,a){let o=this.active;this.active=!0,this.modal={text:t,needsInput:n,prevMenuActive:r,onYes:a},this.hooks.onOpen?.(),this.syncActive(o)}chooseEpisode(t){if(!(this.hooks.hasEpisode?this.hooks.hasEpisode(t):t===1)){k(null,"sfx_pistol"),this.startModal(DS,!1,!0);return}this.chosenEpisode=t,this.push(this.skillDef)}chooseSkill(t){if(this.skillDef.lastOn=t,t===Zt){k(null,"sfx_pistol"),this.startModal(RS,!0,!0,()=>{this.close(),this.hooks.newGame(Zt,this.chosenEpisode)});return}k(null,"sfx_pistol"),this.close(),this.hooks.newGame(t,this.chosenEpisode)}triggerEndGame(t){if(!(this.hooks.isInGame?this.hooks.isInGame():!0)){k(null,"sfx_oof");return}k(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(IS,!0,t,()=>{k(null,"sfx_swtchx"),this.close(),this.hooks.endGame?.()})}triggerQuitGame(t){let n=this.hooks.random??Math.random,r=Math.floor(n()*Hc.length)%Hc.length,a=`${Hc[r]}

${OS}`;k(null,t?"sfx_pistol":"sfx_swtchn"),this.startModal(a,!0,t,()=>{let o=Math.floor(n()*Wc.length)%Wc.length;k(null,Wc[o]),this.close(),this.hooks.quitGame?.()})}tick(){!this.active||this.modal||++this.skullTic>=8&&(this.skullTic=0,this.whichSkull^=1)}key(t,n,r){if(this.saveStringEnter){if(t==="Escape")return this.saveStrings[this.saveSlot]=this.saveOldString,this.saveStringEnter=!1,k(null,"sfx_swtchx"),!0;if(t==="Enter"||t==="NumpadEnter"){this.saveStringEnter=!1;let s=this.saveStrings[this.saveSlot];return s.trim().length>0?this.doSave(this.saveSlot,s):(this.saveStrings[this.saveSlot]=this.saveOldString,k(null,"sfx_swtchx")),!0}if(t==="Backspace"){let s=this.saveStrings[this.saveSlot];return s.length>0&&(this.saveStrings[this.saveSlot]=s.slice(0,-1)),!0}let i=n&&n.length===1?n.toUpperCase():"";if(i){let s=i.charCodeAt(0);if(s===32||s>=33&&s<=95){let l=this.saveStrings[this.saveSlot];l.length<Oc&&N0(r,l+i)<=LS&&(this.saveStrings[this.saveSlot]=l+i)}}return!0}if(this.modal){let i=this.modal;if(i.needsInput){let s=(n??"").toLowerCase();return t==="KeyY"||s==="y"?(this.modal=null,i.onYes?.(),this.active&&!i.prevMenuActive&&this.close(),!0):((t==="KeyN"||s==="n"||t==="Escape")&&(this.modal=null,k(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0)}else return ss(t)||FS.has(t)||(this.modal=null,k(null,"sfx_swtchx"),i.prevMenuActive||this.close()),!0}switch(t){case"F2":return this.openSaveMenuFromHotkey(),!0;case"F3":return this.openLoadMenuFromHotkey(),!0;case"F6":return this.quickSave(),!0;case"F9":return this.quickLoad(),!0}if(!this.active)switch(t){case"Escape":return this.open(),!0;case"F1":return this.openDirect(this.readDef1),!0;case"F4":return this.openDirect(this.soundDef),!0;case"F5":return this.toggleDetail(!1),!0;case"F7":return this.triggerEndGame(!1),!0;case"F8":return this.toggleMessages(!1),!0;case"F10":return this.triggerQuitGame(!1),!0;case"F11":return this.cycleGamma(),!0;default:return!1}if(t==="F11")return this.cycleGamma(),!0;if(this.current.readLump)switch(t){case"Enter":case"NumpadEnter":case"Space":return this.current.items[0].action?.(this),!0;case"Escape":case"Backspace":return this.pop(),!0;default:return!0}let a=this.current.items,o=a[this.itemOn];switch(t){case"ArrowDown":return this.itemOn=(this.itemOn+1)%a.length,this.current.lastOn=this.itemOn,k(null,"sfx_pstop"),!0;case"ArrowUp":return this.itemOn=(this.itemOn+a.length-1)%a.length,this.current.lastOn=this.itemOn,k(null,"sfx_pstop"),!0;case"ArrowLeft":return o.slider?(o.slider.move(-1),k(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),k(null,"sfx_stnmov")),!0;case"ArrowRight":return o.slider?(o.slider.move(1),k(null,"sfx_stnmov")):o.isToggle&&o.action&&(o.action(this),k(null,"sfx_stnmov")),!0;case"Enter":case"NumpadEnter":case"Space":return o.action?(o.action(this),o.isToggle&&k(null,"sfx_pistol")):o.slider&&(o.slider.move(1),k(null,"sfx_stnmov")),!0;case"Escape":case"Backspace":return this.pop(),!0;default:{let i=n&&n.length===1?n.toLowerCase():t.startsWith("Key")&&t.length===4?t[3].toLowerCase():"";if(i>="a"&&i<="z")for(let s=1;s<=a.length;s++){let l=(this.itemOn+s)%a.length;if(a[l].alphaKey===i){l!==this.itemOn&&(this.itemOn=l,this.current.lastOn=l,k(null,"sfx_pstop"));break}}return!0}}}hitTest(t,n,r){if(!this.active||this.modal||this.stack.length===0||this.current.readLump||this.saveStringEnter)return null;let a=this.current,o=this.itemYs(a);for(let i=0;i<a.items.length;i++){let s=a.items[i],l=o[i];if(s.slider){let f=l+vo,h=a.x,m=a.x+16+s.slider.width*8;if(n>=f-1&&n<f+vo&&t>=h&&t<=m){let b;return t<a.x+8?b=s.slider.value()-1:t>=a.x+8+s.slider.width*8?b=s.slider.value()+1:b=dn(Math.floor((t-(a.x+8))/8),0,s.slider.width-1),{index:i,onSlider:!0,sliderNotch:b}}}let c=s.lump?r?.get(s.lump)?.width??140:160,u=a.x+c;if(s.indicator){let f=r?.get(s.indicator())?.width??40;u=Math.max(u,a.x+(s.indicatorX??120)+f)}if(s.slider&&(u=Math.max(u,a.x+16+s.slider.width*8)),n>=l-1&&n<l+vo&&t>=a.x-16&&t<=u+8)return{index:i,onSlider:!1,sliderNotch:0}}return null}pointerMove(t,n,r){if(!this.active)return!1;let a=this.hitTest(t,n,r);return a&&a.index!==this.itemOn&&(this.itemOn=a.index,this.current.lastOn=a.index,k(null,"sfx_pstop")),!0}pointerDown(t,n,r,a){if(!this.active)return!1;if(this.modal){let s=this.modal;return(!s.needsInput||r===2)&&(this.modal=null,k(null,"sfx_swtchx"),s.prevMenuActive||this.close()),!0}if(this.current.readLump)return r===2?this.pop():r===0&&this.current.items[0].action?.(this),!0;if(r===2)return this.pop(),!0;if(r!==0)return!0;let o=this.hitTest(t,n,a);if(!o)return!0;this.itemOn=o.index,this.current.lastOn=o.index;let i=this.current.items[o.index];return o.onSlider&&i.slider?(i.slider.set(o.sliderNotch),k(null,"sfx_stnmov")):i.action&&i.action(this),!0}itemYs(t){let n=[],r=t.y;for(let a of t.items)a.gapBefore&&(r+=a.gapBefore),n.push(r),r+=vo,a.slider&&(r+=vo);return n}drawThermo(t,n,r,a,o){t.push({name:"M_THERML",x:n,y:r});for(let i=0;i<a;i++)t.push({name:"M_THERMM",x:n+8+i*8,y:r});t.push({name:"M_THERMR",x:n+8+a*8,y:r}),t.push({name:"M_THERMO",x:n+8+dn(o,0,a-1)*8,y:r})}drawSaveLoadBorder(t,n,r){t.push({name:"M_LSLEFT",x:n-8,y:r+7});for(let a=0;a<24;a++)t.push({name:"M_LSCNTR",x:n+a*8,y:r+7});t.push({name:"M_LSRGHT",x:n+192,y:r+7})}build(t){if(!this.active)return[];if(this.modal)return GS(this.modal.text,t);if(this.stack.length===0)return[];let n=this.current;if(n.readLump)return[{name:n.readLump,x:0,y:0}];let r=[];if(n.titles)for(let o of n.titles)o.lump==="M_DOOM"&&this.hooks.useHolidayBanner?.()?r.push({name:xo,x:32,y:2,w:256,h:58}):r.push({name:o.lump,x:o.x,y:o.y});let a=this.itemYs(n);if(n.isSaveLoad){for(let o=0;o<Fn;o++)if(this.drawSaveLoadBorder(r,n.x,a[o]),t){let i=this.saveStrings[o];if(r.push(...rn(t,i,n.x,a[o])),this.saveStringEnter&&this.saveSlot===o){let s=n.x+N0(t,i);r.push(...rn(t,"_",s,a[o]))}}}else for(let o=0;o<n.items.length;o++){let i=n.items[o],s=i.label??i.text;if(i.lump?r.push({name:i.lump,x:n.x,y:a[o]}):s&&t&&r.push(...rn(t,s,n.x,a[o])),i.indicator&&r.push({name:i.indicator(),x:n.x+(i.indicatorX??120),y:a[o]}),i.textValue&&t&&r.push(...rn(t,i.textValue(),n.x+(i.textValueX??180),a[o])),i.slider){let l=a[o]+vo;this.drawThermo(r,n.x,l,i.slider.width,i.slider.value()),i.slider.valueText&&t&&r.push(...rn(t,i.slider.valueText(),n.x+8+i.slider.width*8+10,l+3))}}return r.push({name:this.whichSkull?"M_SKULL2":"M_SKULL1",x:n.x+ES,y:a[this.itemOn]-5}),r}};var BS=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter"]),dm="Walk by default; hold Shift to run (original DOOM)",HS="Run by default; hold Shift to walk",WS=B1;function mm(e,t,n){let r=n?.document??document,a=n?.window??window,o=r.querySelector("#controls-btn"),i=!1;if(!o){o=r.createElement("button"),o.type="button",o.id="controls-btn",o.className="c-controls",o.appendChild(r.createTextNode("Controls "));let G=r.createElement("span");G.className="ctrl-caret",G.setAttribute("aria-hidden","true"),G.textContent="\u25BE",o.appendChild(G);let de=r.querySelector("#toolbar");if(de){let N=de.querySelector("#help");N?de.insertBefore(o,N):de.appendChild(o)}else o.classList.add("ctrl-floating"),r.body.appendChild(o);i=!0}o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls","controls-panel");let s=r.querySelector("#controls-panel");s&&s.parentNode&&s.parentNode.removeChild(s);let l=r.createElement("div");l.id="controls-panel",l.className="ctrl-panel",l.setAttribute("role","dialog"),l.setAttribute("aria-label","Movement, mouse and aim controls"),l.hidden=!0;let c=r.createElement("div");c.className="ctrl-header";let u=r.createElement("span");u.className="ctrl-title",u.textContent="Controls";let f=r.createElement("div");f.className="ctrl-header-actions";let h=r.createElement("button");h.type="button",h.id="ctrl-reset",h.className="ctrl-btn",h.textContent="Reset";let m=r.createElement("button");m.type="button",m.id="ctrl-close",m.className="ctrl-btn ctrl-close",m.setAttribute("aria-label","Close controls"),m.textContent="\xD7",f.appendChild(h),f.appendChild(m),c.appendChild(u),c.appendChild(f),l.appendChild(c);let b=(G,de,N,B)=>{let Q=r.createElement("label");Q.htmlFor=G,Q.className=B?`ctrl-row ${B}`:"ctrl-row";let Ee=r.createElement("span");Ee.className="ctrl-row-text";let Me=r.createElement("span");Me.className="ctrl-row-title",Me.textContent=de;let Ye=r.createElement("span");Ye.id=`${G}-hint`,Ye.className="ctrl-row-hint",Ye.textContent=N,Ee.appendChild(Me),Ee.appendChild(Ye);let De=r.createElement("input");return De.type="checkbox",De.id=G,De.className="ctrl-switch",Q.appendChild(Ee),Q.appendChild(De),{row:Q,input:De,hintEl:Ye}},x=r.createElement("div");x.className="ctrl-section";let S=r.createElement("div");S.className="ctrl-section-title",S.textContent="Movement",x.appendChild(S);let d=b("ctrl-always-run","Always Run",dm);x.appendChild(d.row),l.appendChild(x);let g=r.createElement("div");g.className="ctrl-section";let v=r.createElement("div");v.className="ctrl-section-title",v.textContent="Mouse",g.appendChild(v);let p=r.createElement("div");p.className="ctrl-slider-block";let w=r.createElement("div");w.className="ctrl-slider-top";let C=r.createElement("label");C.htmlFor="ctrl-mouse-sens",C.className="ctrl-label",C.textContent="Mouse Sensitivity";let R=r.createElement("span");R.id="ctrl-mouse-sens-val",R.className="ctrl-value",R.textContent=n0(Cr),w.appendChild(C),w.appendChild(R);let y=r.createElement("input");y.type="range",y.id="ctrl-mouse-sens",y.className="ctrl-range",y.min=String(qi),y.max=String(Xi),y.step="1";let A=r.createElement("div");A.className="ctrl-scale";for(let G of["0.1\xD7","1.0\xD7 (default)","10.0\xD7"]){let de=r.createElement("span");de.textContent=G,A.appendChild(de)}p.appendChild(w),p.appendChild(y),p.appendChild(A),g.appendChild(p);let E=b("ctrl-mouse-move","Mouse Forward/Back","Push/pull mouse to walk forward & back (original DOOM)"),Z=b("ctrl-vertical-look","Vertical Mouse Look","Look up & down with mouse (\xB175\xB0; disables mouse walk)"),j=b("ctrl-invert-y","Invert Mouse Y","Requires Vertical Mouse Look","ctrl-subrow");g.appendChild(E.row),g.appendChild(Z.row),g.appendChild(j.row),l.appendChild(g);let ne=r.createElement("div");ne.className="ctrl-section";let Se=r.createElement("div");Se.className="ctrl-section-title",Se.textContent="Aim & HUD",ne.appendChild(Se);let O=b("ctrl-auto-aim","Auto-Aim","Vertical aim assist (off fires strictly along yaw/pitch)"),K=b("ctrl-crosshair","Visual Crosshair","Centered aiming reticle during first-person play");ne.appendChild(O.row),ne.appendChild(K.row),l.appendChild(ne),r.body.appendChild(l);let z=()=>{try{e.focus({preventScroll:!0})}catch{e.focus()}},J=()=>{if(l.hidden)return;let G=Math.max(240,a.innerWidth||960),de=Math.max(180,a.innerHeight||600),N=o.getBoundingClientRect?.()??{left:G-110,right:G-12,top:6,bottom:34,width:98,height:28},B=N.width>0||N.height>0||N.bottom>0,Q=Math.max(8,Math.round((B?N.bottom:36)+6)),Ee=Math.max(120,Math.round(de-Q-8));l.style.top=`${Q}px`,l.style.maxHeight=`${Ee}px`;let Me=l.getBoundingClientRect?.().width||0,Ye=Me>0?Me:Math.min(340,G-16),Ne=(B?(N.left+N.right)/2:G-60)>G/2?(B?N.right:G-12)-Ye:B?N.left:12,Fe=Math.max(8,G-Ye-8);Ne=Math.max(8,Math.min(Fe,Math.round(Ne))),l.style.left=`${Ne}px`},ue=()=>{let G=t.getState();d.input.checked=G.alwaysRun,d.hintEl.textContent=G.alwaysRun?HS:dm,y.value=String(G.mouseSens),R.textContent=n0(G.mouseSens),E.input.checked=G.mouseMove,Z.input.checked=G.verticalLook,j.input.checked=G.invertMouseY,j.input.disabled=!G.verticalLook,j.row.classList.toggle("is-disabled",!G.verticalLook),j.hintEl.textContent=G.verticalLook?"Pull back to look up":"Requires Vertical Mouse Look",O.input.checked=G.autoAim,K.input.checked=G.crosshair;let de=!WS(G);h.disabled=!de,de?o.dataset.custom="true":delete o.dataset.custom},be=()=>!l.hidden,xe=()=>{if(r.pointerLockElement&&typeof r.exitPointerLock=="function")try{r.exitPointerLock()}catch{}ue(),l.hidden=!1,o.setAttribute("aria-expanded","true"),o.classList.add("is-open"),J()},pe=(G=!1)=>{l.hidden||(l.hidden=!0),o.setAttribute("aria-expanded","false"),o.classList.remove("is-open");let de=r.activeElement;de&&(l.contains(de)||de===o)&&de.blur?.(),G&&z()},fe=G=>G.stopPropagation(),Y=G=>{G.stopPropagation(),l.hidden?xe():pe(G.detail>0),G.detail>0&&(o.blur(),z())},ke=G=>{G.stopPropagation(),pe(!0)},V=G=>{G.stopPropagation(),t.resetDefaults(),ue(),G.detail>0&&(h.blur(),z())},T=()=>{let G=Zn(Number(y.value));t.setMouseSens(G),ue()},W=()=>{y.blur(),z()},te=!1,he=()=>{te=!0},_e=()=>{te=!1},re=(G,de)=>{let{row:N,input:B}=G,Q=()=>{de(B.checked),ue(),te&&(te=!1,B.blur(),z())},Ee=Me=>{Me.stopPropagation(),(Me.detail>0||te)&&(te=!1,B.blur(),z())};return N.addEventListener("pointerdown",he),N.addEventListener("mousedown",he),N.addEventListener("keydown",_e),B.addEventListener("change",Q),B.addEventListener("click",Ee),()=>{N.removeEventListener("pointerdown",he),N.removeEventListener("mousedown",he),N.removeEventListener("keydown",_e),B.removeEventListener("change",Q),B.removeEventListener("click",Ee)}},se=G=>{BS.has(G.code)&&G.stopPropagation()},M=G=>{if(l.hidden)return;let de=G.target;de&&(l.contains(de)||o.contains(de))||pe(!1)},D=()=>{r.pointerLockElement===e&&!l.hidden&&pe(!1)},X=G=>{l.hidden||G.code==="Escape"&&(pe(!0),G.preventDefault(),G.stopImmediatePropagation())},ve=()=>{l.hidden||J()};for(let G of["mousedown","pointerdown"])o.addEventListener(G,fe),l.addEventListener(G,fe);l.addEventListener("click",fe),l.addEventListener("keydown",se),o.addEventListener("click",Y),m.addEventListener("click",ke),h.addEventListener("click",V),y.addEventListener("input",T),y.addEventListener("change",T),y.addEventListener("pointerup",W);let Ce=[re(d,G=>t.setAlwaysRun(G)),re(E,G=>t.setMouseMove(G)),re(Z,G=>t.setVerticalLook(G)),re(j,G=>t.setInvertMouseY(G)),re(O,G=>t.setAutoAim(G)),re(K,G=>t.setCrosshair(G))];return r.addEventListener("pointerdown",M),r.addEventListener("pointerlockchange",D),a.addEventListener("keydown",X,!0),a.addEventListener("resize",ve),ue(),{button:o,panel:l,sync:ue,open:xe,close:pe,isOpen:be,destroy:()=>{pe(!1);for(let G of["mousedown","pointerdown"])o.removeEventListener(G,fe),l.removeEventListener(G,fe);l.removeEventListener("click",fe),l.removeEventListener("keydown",se),o.removeEventListener("click",Y),m.removeEventListener("click",ke),h.removeEventListener("click",V),y.removeEventListener("input",T),y.removeEventListener("change",T),y.removeEventListener("pointerup",W);for(let G of Ce)G();r.removeEventListener("pointerdown",M),r.removeEventListener("pointerlockchange",D),a.removeEventListener("keydown",X,!0),a.removeEventListener("resize",ve),l.parentNode&&l.parentNode.removeChild(l),i&&o.parentNode&&o.parentNode.removeChild(o)}}}var ZS=e=>`
${Mn}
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
@group(0) @binding(12) var pbrSampler : sampler; // always linear+mips: albedo may be nearest (Christmas Retro)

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
  let ndcX = (px / ${Wn}.0 * 2.0 - 1.0) * hud.scale.x;
  let ndcY = (1.0 - py / ${En}.0 * 2.0) * hud.scale.y;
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
    let nSample = textureSampleGrad(pbrNormalAtlas, pbrSampler, pUv, page, pDx, pDy).rgb;
    let ormSample = textureSampleGrad(pbrOrmAtlas, pbrSampler, pUv, page, pDx, pDy).rgb;
    var emiSample = vec3f(0.0);
    if ((u32(pe.info.y) & PBR_FLAG_EMISSIVE) != 0u) {
      emiSample = textureSampleGrad(pbrEmiAtlas, pbrSampler, pUv, page, pDx, pDy).rgb;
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
`,VS=e=>`
${Mn}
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
  out.clip = vec4f((px / ${Wn}.0 * 2.0 - 1.0) * b.scale.x, (1.0 - py / ${En}.0 * 2.0) * b.scale.y, 0.0, 1.0);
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
`,_a=8,Vs=_a*4;function pm(e,t,n,r,a,o,i,s=[],l=[]){let c=new Set,u=[];for(let N of o)c.has(N)||a.checkNumForName(N)<0||(c.add(N),u.push({name:N,img:Na(a.lump(N))}));for(let N of s)c.has(N)||a.checkNumForName(N)<0||(c.add(N),u.push({name:N,img:bu(a.lump(N))}));for(let N of l)c.has(N.name)||(c.add(N.name),u.push(N));let f=1,h=1;for(let N of u)f=Math.max(f,N.img.width),h=Math.max(h,N.img.height);let m=e.createTexture({label:"hud-atlas",size:[f,h,u.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),b=new Map,x=new Map,S=new Float32Array(u.length*2);for(let N=0;N<u.length;N++){let{name:B,img:Q}=u[N];b.set(B,N),x.set(B,Q),S[N*2]=Q.width,S[N*2+1]=Q.height,e.queue.writeTexture({texture:m,origin:[0,0,N]},Q.data,{bytesPerRow:Q.width*2,rowsPerImage:Q.height},[Q.width,Q.height,1])}let d=e.createBuffer({size:Math.max(16,S.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(d,0,S);let g=48,v=e.createBuffer({label:"hud-globals",size:g,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),p=new ArrayBuffer(g),w=new Float32Array(p),C=new Uint32Array(p);w[0]=1,w[1]=1,C[2]=0,C[3]=0,C[4]=0,w[5]=0,w[6]=.8,w[7]=0,w[8]=0,e.queue.writeBuffer(v,0,p);let R=e.createShaderModule({label:"hud2d",code:ZS(!!i)}),y=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),A={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},E=i?[{format:t,blend:A},{format:i},{format:"rgba16uint"}]:[{format:t,blend:A}],Z=e.createRenderPipeline({label:"hud2d",layout:e.createPipelineLayout({bindGroupLayouts:[y]}),vertex:{module:R,entryPoint:"vs",buffers:[{arrayStride:Vs,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:R,entryPoint:"fs",targets:E},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),j=e.createSampler({label:"hud-hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",lodMaxClamp:3}),ne=e.createSampler({label:"hud-hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0}),Se=!1,O=e.createShaderModule({label:"hud-holiday-banner",code:VS(!!i)}),K=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),z=e.createRenderPipeline({label:"hud-holiday-banner",layout:e.createPipelineLayout({bindGroupLayouts:[K]}),vertex:{module:O,entryPoint:"vs"},fragment:{module:O,entryPoint:"fs",targets:E},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),J=e.createBuffer({label:"hud-banner-uniform",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ue=new ArrayBuffer(32),be=new Float32Array(ue),xe=new Uint32Array(ue),pe=null,fe=null,Y=[],ke=(N,B,Q,Ee,Me)=>{let Ye=e.createTexture({label:N,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return e.queue.writeTexture({texture:Ye},new Uint8Array([B,Q,Ee,Me]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),Ye},V=ke("hud-hd-dummy",0,0,0,0),T=Qr(u.length),W=e.createBuffer({label:"hud-hd-info",size:Math.max(32,T.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(W,0,T);let te=ke("hud-pbr-nrm-dummy",128,128,255,255),he=ke("hud-pbr-orm-dummy",255,192,0,255),_e=ke("hud-pbr-emi-dummy",0,0,0,255),re=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,T.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(re,0,T);let se=()=>e.createBindGroup({layout:y,entries:[{binding:0,resource:n},{binding:1,resource:m.createView()},{binding:2,resource:{buffer:d}},{binding:3,resource:r},{binding:4,resource:{buffer:v}},{binding:5,resource:V.createView({dimension:"2d-array"})},{binding:6,resource:Se?ne:j},{binding:7,resource:{buffer:W}},{binding:8,resource:te.createView({dimension:"2d-array"})},{binding:9,resource:he.createView({dimension:"2d-array"})},{binding:10,resource:_e.createView({dimension:"2d-array"})},{binding:11,resource:{buffer:re}},{binding:12,resource:j}]}),M=se(),D=512,X=new Float32Array(D*_a),ve=e.createBuffer({label:"hud-instances",size:D*Vs,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),Ce=[];function Oe(N){if(N<=D)return;for(;D<N;)D*=2;let B=new Float32Array(D*_a);B.set(X.subarray(0,G*_a)),X=B,Ce.push(ve),ve=e.createBuffer({label:"hud-instances",size:D*Vs,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}let G=0,de=!1;return{layerOf:b,patchNames:u.map(N=>N.name),patchOf:x,setGlobals(N,B,Q){let Ee=Q>>>0;w[0]===N&&w[1]===B&&C[2]===Ee||(w[0]=N,w[1]=B,C[2]=Ee,de=!0)},setUpscaled(N,B=!1){let Q=N?1:0;C[3]!==Q&&(C[3]=Q,de=!0),B!==Se&&(Se=B,M=se())},setHdAtlas(N,B){Ce.push(W),V=N,W=e.createBuffer({label:"hud-hd-info",size:Math.max(32,B.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(W,0,B),M=se()},setPbr(N,B=0,Q=.8,Ee=0,Me=0){let Ye=N?1:0;C[4]===Ye&&(!N||w[5]===B&&w[6]===Q&&w[7]===Ee&&w[8]===Me)||(C[4]=Ye,w[5]=B,w[6]=Q,w[7]=Ee,w[8]=Me,de=!0)},setPbrAtlas(N,B,Q,Ee){Ce.push(re),te=N,he=B,_e=Q,re=e.createBuffer({label:"hud-pbr-info",size:Math.max(32,Ee.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(re,0,Ee),M=se()},setHolidayBanner(N,B=!1){if(pe&&(Y.push(pe),pe=null,fe=null),!N||N.width<=0||N.height<=0)return;let Q=e.createTexture({label:"hud-holiday-banner-tex",size:[N.width,N.height],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});e.queue.copyExternalImageToTexture({source:N},{texture:Q},[N.width,N.height]),pe=Q,fe=e.createBindGroup({layout:K,entries:[{binding:0,resource:{buffer:J}},{binding:1,resource:Q.createView()},{binding:2,resource:B?ne:j}]})},beginFrame(){for(G=0;Ce.length>0;)Ce.pop().destroy();for(;Y.length>0;)Y.pop().destroy()},draw(N,B,Q){if(B.length===0)return;de&&(e.queue.writeBuffer(v,0,p),de=!1);let Ee=Ye=>{if(Ye.length===0)return;Oe(G+Ye.length);let De=G,Ne=0;for(let Fe of Ye){let Ae=b.get(Fe.name),H=x.get(Fe.name);if(Ae===void 0||!H)continue;let Ie=Fe.w??H.width,Qe=Fe.h??H.height,He=_1(Fe.x-H.leftOffset*(Ie/H.width),Fe.y-H.topOffset*(Qe/H.height),Ie,Qe,Fe.clipBottom);if(!He)continue;let rt=G*_a;X[rt+0]=He.x,X[rt+1]=He.y,X[rt+2]=He.w,X[rt+3]=He.h,X[rt+4]=Ae|(Fe.sid??5)<<16,X[rt+5]=Q&255|(Fe.fuzz?256:0),X[rt+6]=Fe.cmapRow??-1,X[rt+7]=He.vMax,G++,Ne++}Ne!==0&&(e.queue.writeBuffer(ve,De*Vs,X,De*_a,Ne*_a),N.setPipeline(Z),N.setBindGroup(0,M),N.setVertexBuffer(0,ve),N.draw(6,Ne,0,De))},Me=[];for(let Ye of B)if(Ye.name===xo&&fe){Ee(Me),Me=[];let De=x.get(Ye.name),Ne=Ye.w??De?.width??256,Fe=Ye.h??De?.height??58;be[0]=Ye.x,be[1]=Ye.y,be[2]=Ne,be[3]=Fe,be[4]=w[0],be[5]=w[1],xe[6]=Q&255,xe[7]=0,e.queue.writeBuffer(J,0,ue),N.setPipeline(z),N.setBindGroup(0,fe),N.draw(6)}else Me.push(Ye);Ee(Me)}}}var Vc="__CROSSHAIR",hm=11,zS=8,KS=0,YS=112,jS=["....OOO....","....OGO....","....OGO....","....OOO....","OOOO...OOOO","OGGO.G.OGGO","OOOO...OOOO","....OOO....","....OGO....","....OGO....","....OOO...."];function Sm(){let e=hm,t=hm,n=new Uint8Array(e*t*2);for(let r=0;r<t;r++){let a=jS[r];for(let o=0;o<e;o++){let i=a[o];if(i===".")continue;let s=(r*e+o)*2;n[s+0]=i==="G"?YS:KS,n[s+1]=255}}return{width:e,height:t,data:n,leftOffset:e/2,topOffset:t/2}}function gm(e,t=Wn/2,n=En/2){let r=e>0&&Number.isFinite(e)?e:Wn/En,a=zS,o=a*(Wn/En/r);return{name:Vc,x:t,y:n,w:o,h:a,sid:5}}function zc(e){return e.enabled&&e.mode==="play"&&!e.menuActive&&!e.automapActive&&!e.consoleOpen&&!e.freeCamActive&&!e.playerDead}var Wr=28.571428571428573,qS=250,XS=50,Kc=class{accumulator=0;lastMs;wasFrozen=!1;constructor(t){this.lastMs=t}freeze(t){this.accumulator=0,this.wasFrozen=!0,t!==void 0&&(this.lastMs=t)}beginFrame(t,n){let r=Math.max(0,t-this.lastMs);this.lastMs=t;let a=Math.min(r,qS);return n?(this.accumulator=0,this.wasFrozen=!0):this.wasFrozen?(this.wasFrozen=!1,this.accumulator=Math.min(a,Wr)):this.accumulator+=a,a}hasTic(){return this.accumulator>=Wr}consumeTic(){this.accumulator-=Wr}drain(){this.accumulator=0}pendingMs(){return this.accumulator}},zs=class{clock;toolbarPaused=!1;userPaused=!1;pointerLocked=!1;programmaticUnlock=!1;pointerLockMenuOpenedAt=null;constructor(t){this.clock=new Kc(t)}toggleToolbarPause(t){return this.setToolbarPause(!this.toolbarPaused,t),this.toolbarPaused}setToolbarPause(t,n){this.toolbarPaused!==t&&this.clock.freeze(n),this.toolbarPaused=t}isToolbarPaused(){return this.toolbarPaused}toggleUserPause(t,n,r){return t!=="play"||n?!1:(this.userPaused=!this.userPaused,this.clock.freeze(r),!0)}setUserPaused(t,n){this.userPaused!==t&&this.clock.freeze(n),this.userPaused=t}isUserPaused(){return this.userPaused}isPaused(t,n){return this.toolbarPaused||t==="play"&&(n||this.userPaused)}isSimFrozen(t){return this.isPaused(t.mode,t.menuActive)||t.melting||t.mode==="finale"||t.mode==="play"&&t.devFrozen}showPauseBanner(t,n){return t==="play"&&this.userPaused&&!n}onMenuActiveChange(t,n){return this.clock.freeze(n),t||(this.pointerLockMenuOpenedAt=null),{shouldExitPointerLock:t,shouldClearInput:t}}markProgrammaticUnlock(){this.programmaticUnlock=!0}isPointerLocked(){return this.pointerLocked}handlePointerLockChange(t,n,r){let a=this.pointerLocked,o=this.programmaticUnlock;if(this.pointerLocked=t,this.programmaticUnlock=!1,t)return n.menuActive||n.consoleOpen||n.mode!=="play"?(this.programmaticUnlock=!0,{shouldOpenMenu:!1,shouldExitPointerLock:!0,shouldClearInput:!1}):{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1};if(a){let i=!o&&n.mode==="play"&&!n.menuActive&&!n.consoleOpen;return i&&(this.pointerLockMenuOpenedAt=r),{shouldOpenMenu:i,shouldExitPointerLock:!1,shouldClearInput:!0}}return{shouldOpenMenu:!1,shouldExitPointerLock:!1,shouldClearInput:!1}}shouldSuppressDuplicateEscape(t){if(this.pointerLockMenuOpenedAt===null)return!1;let n=t-this.pointerLockMenuOpenedAt;return this.pointerLockMenuOpenedAt=null,n>=0&&n<XS}};var $S={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6};function di(e){if(!e||typeof e!="object")return!1;let t=e,n=typeof t.tagName=="string"?t.tagName.toUpperCase():"";return!!(n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||t.isContentEditable||typeof t.closest=="function"&&t.closest('[contenteditable=""], [contenteditable="true"]'))}function QS(e){return e.metaKey||e.repeat?null:e.code?$S[e.code]??null:e.key&&e.key>="1"&&e.key<="7"&&e.key.length===1?e.key.charCodeAt(0)-49:null}function xm(e,t){return di(e.target)||t.mode!=="play"||t.menuActive||t.consoleOpen||t.freeCamActive||t.playerDead?null:QS(e)}function vm(e){return!Number.isInteger(e)||e<0||e>6?0:_c|e<<yc}var Yc=[25,50],Ks=[24,40],bm=[640,1280,320],JS=6,er=Yc[1];var qs=200;var _m=new Set(["Space","Enter","ControlLeft","ControlRight","KeyE"]),ym=new Set(["Space","Enter","KeyE"]),Pm=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),e7=new Set(["AltLeft","AltRight"]),t7=new Set(["AltLeft","AltRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"]),n7=new Set(["KeyW","KeyA","KeyS","KeyD","KeyE"]);function jc(e,t="keydown"){return e.metaKey?!1:t==="keyup"?e7.has(e.code):!!(t7.has(e.code)||!e.ctrlKey&&e.altKey&&n7.has(e.code))}function qc(e){return e==="MetaLeft"||e==="MetaRight"}function Am(e,t){if(e.length===1){let n=e.toLowerCase();if(/^[a-z0-9]$/.test(n))return n}return t.length===6&&t.startsWith("Digit")&&t[5]>="0"&&t[5]<="9"?t[5]:t.length===7&&t.startsWith("Numpad")&&t[6]>="0"&&t[6]<="9"?t[6]:null}function r7(e){return e.has("ShiftLeft")||e.has("ShiftRight")}function a7(e,t=!1){return r7(e)!==t?1:0}var Ys=(e,t,n)=>e<t?t:e>n?n:e,js=class{keys=new Set;mouseFire=!1;mouseUse=!1;mouseTurn=0;mouseRawX=0;turnHeld=0;alwaysRun=!1;keyDown(t){t&&this.keys.add(t)}keyUp(t){this.keys.delete(t)}isStrafeHeld(){return this.keys.has("AltLeft")||this.keys.has("AltRight")}setMouseButton(t,n){t===0&&(this.mouseFire=n),t===2&&(this.mouseUse=n)}addMouseTurn(t){this.mouseTurn+=t}addMouseMove(t){!Number.isFinite(t)||Math.abs(t)>qs||(this.mouseRawX+=t)}setAlwaysRun(t){this.alwaysRun=t}speed(){return a7(this.keys,this.alwaysRun)}clearMouse(){this.mouseFire=!1,this.mouseUse=!1,this.mouseTurn=0,this.mouseRawX=0}clearHeld(){this.keys.clear(),this.clearMouse(),this.turnHeld=0}buildTicCmd(t,n=!1,r=8){if(t.forwardMove=0,t.sideMove=0,t.angleTurn=0,t.buttons=0,n){this.clearMouse(),this.turnHeld=0;return}let a=this.speed(),o=this.isStrafeHeld(),i=!o&&this.keys.has("ArrowLeft"),s=!o&&this.keys.has("ArrowRight");i||s?this.turnHeld++:this.turnHeld=0;let l=this.turnHeld<JS?2:a,c=0,u=0;if((this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(c+=Yc[a]),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(c-=Yc[a]),(this.keys.has("KeyD")||this.keys.has("Period"))&&(u+=Ks[a]),(this.keys.has("KeyA")||this.keys.has("Comma"))&&(u-=Ks[a]),o?(this.keys.has("ArrowRight")&&(u+=Ks[a]),this.keys.has("ArrowLeft")&&(u-=Ks[a])):(i&&(t.angleTurn+=bm[l]),s&&(t.angleTurn-=bm[l])),(this.keys.has("Space")||this.keys.has("KeyE")||this.mouseUse)&&(t.buttons|=vc),(this.keys.has("ControlLeft")||this.keys.has("ControlRight")||this.mouseFire)&&(t.buttons|=r4),o)u+=Math.round(this.mouseRawX*(r/4)),this.mouseTurn=0;else{let f=this.mouseTurn-this.mouseRawX*r,h=Ys(Math.round(f),-32768,32767);t.angleTurn=Ys(t.angleTurn+h,-32768,32767),this.mouseTurn=0}this.mouseRawX=0,t.forwardMove=Ys(c,-er,er)||0,t.sideMove=Ys(u,-er,er)||0}};var Xs=[],o7=10;function wm(e,t,n){e.armorPoints=200,e.armorType=2;for(let r=0;r<ge.wp_nochange;r++)(n.weaponAvailable?n.weaponAvailable(r):r<ge.wp_supershotgun)&&(e.weaponOwned[r]=!0);for(let r=0;r<e.ammo.length;r++)e.ammo[r]=e.maxAmmo[r];if(t)for(let r=0;r<e.cards.length;r++)e.cards[r]=!0}function Tm(e,t,n){if(!/^[a-z0-9]$/.test(e))return;for(Xs.push(e);Xs.length>o7;)Xs.shift();let r=Xs.join(""),a=s=>{t.message=s},o=t.mo;if(r.endsWith("iddt")){n.revealMap?.();return}let i=r.match(/idclev(\d)(\d)$/);if(i){n.warp&&n.warp(Number(i[1]),Number(i[2]))!==!1&&a("Changing Level...");return}if((n.skill?.()??fr)!==Zt)if(r.endsWith("iddqd"))t.cheatGod=!t.cheatGod,t.cheatGod&&(t.health=100,o&&(o.health=100)),a(t.cheatGod?"GOD MODE ON":"GOD MODE OFF");else if(r.endsWith("idkfa"))wm(t,!0,n),a("ALL WEAPONS, AMMO AND KEYS");else if(r.endsWith("idfa"))wm(t,!1,n),a("ALL WEAPONS AND AMMO");else if(r.endsWith("idclip")||r.endsWith("idspispopd"))t.cheatNoClip=!t.cheatNoClip,o&&(t.cheatNoClip?o.flags|=F.MF_NOCLIP:o.flags&=~F.MF_NOCLIP),a(t.cheatNoClip?"NOCLIP ON":"NOCLIP OFF");else if(r.endsWith("idchoppers"))t.weaponOwned[ge.wp_chainsaw]=!0,t.powers[0]=1,a("CHAINSAW");else if(r.endsWith("idmypos")){if(o){let s=Math.round((o.angle>>>0)/4294967296*360)%360;a(`X ${o.x>>16}  Y ${o.y>>16}  ANGLE ${s}`)}}else if(r.endsWith("idbehold"))a("inVuln, Str, Inviso, Rad, Allmap, or Lite-amp");else{let s;if(s=r.match(/idbehold([vsiral])$/)){let l="vsiral".indexOf(s[1]);t.powers[l]?(t.powers[l]=0,l===2&&o&&(o.flags&=~F.MF_SHADOW)):Hr(t,l),a("Power-up Toggled")}else if((s=r.match(/idmus(\d)(\d)$/))&&n.music){let l=n.music(`D_E${s[1]}M${s[2]}`);a(l===!1?"IMPOSSIBLE SELECTION":"MUSIC CHANGED")}}}var s7=32,l7=128,c7=256,mn={WALL:[1,0,0],TELEPORT:[.608,0,0],FLOOR_DIFF:[.749,.482,.294],CEIL_DIFF:[1,1,0],TWO_SIDED:[.514,.514,.514],UNSEEN:[.435,.435,.435],GRID:[.31,.31,.31],THING:[.467,1,.435],PLAYER:[1,1,1],CROSSHAIR:[.514,.514,.514]},lt=128/7,u7=[[[-lt+lt/8,0],[lt,0]],[[lt,0],[lt-lt/2,lt/4]],[[lt,0],[lt-lt/2,-lt/4]],[[-lt+lt/8,0],[-lt-lt/8,lt/4]],[[-lt+lt/8,0],[-lt-lt/8,-lt/4]],[[-lt+3*lt/8,0],[-lt+lt/8,lt/4]],[[-lt+3*lt/8,0],[-lt+lt/8,-lt/4]]],$s=16,f7=[[[-.5,-.7],[1,0]],[[1,0],[-.5,.7]],[[-.5,.7],[-.5,-.7]]],d7={E1M1:"E1M1: Hangar",E1M2:"E1M2: Nuclear Plant",E1M3:"E1M3: Toxin Refinery",E1M4:"E1M4: Command Control",E1M5:"E1M5: Phobos Lab",E1M6:"E1M6: Central Processing",E1M7:"E1M7: Computer Station",E1M8:"E1M8: Phobos Anomaly",E1M9:"E1M9: Military Base",E2M1:"E2M1: Deimos Anomaly",E2M2:"E2M2: Containment Area",E2M3:"E2M3: Refinery",E2M4:"E2M4: Deimos Lab",E2M5:"E2M5: Command Center",E2M6:"E2M6: Halls of the Damned",E2M7:"E2M7: Spawning Vats",E2M8:"E2M8: Tower of Babel",E2M9:"E2M9: Fortress of Mystery",E3M1:"E3M1: Hell Keep",E3M2:"E3M2: Slough of Despair",E3M3:"E3M3: Pandemonium",E3M4:"E3M4: House of Pain",E3M5:"E3M5: Unholy Cathedral",E3M6:"E3M6: Mt. Erebus",E3M7:"E3M7: Limbo",E3M8:"E3M8: Dis",E3M9:"E3M9: Warrens",E4M1:"E4M1: Hell Beneath",E4M2:"E4M2: Perfect Hatred",E4M3:"E4M3: Sever The Wicked",E4M4:"E4M4: Unruly Evil",E4M5:"E4M5: They Will Repent",E4M6:"E4M6: Against Thee Wickedly",E4M7:"E4M7: And Hell Followed",E4M8:"E4M8: Unto The Cruel",E4M9:"E4M9: Fear"};function Cm(e){return d7[e.toUpperCase()]??e}function $c(){let e=[];for(let t=0;t<10;t++)e.push(`AMMNUM${t}`);return e}var m7=1-168/200*2,Qs=.0016,Mm=1.025,Em=1.05,Lm=.04,p7=16,Xc=10,h7=1e-4;function S7(e,t,n){let r=n>=1,a=e.seen||(e.flags&c7)!==0;if(!r){if(e.flags&l7)return null;if(!a)return t?mn.UNSEEN:null}let o=e.frontSector,i=e.backSector;return!i||!o?mn.WALL:e.special===39?mn.TELEPORT:e.flags&s7?mn.WALL:i.floorHeight!==o.floorHeight?mn.FLOOR_DIFF:i.ceilingHeight!==o.ceilingHeight?mn.CEIL_DIFF:r?mn.TWO_SIDED:null}var g7=1,Nm=2,km=4,Rm=8;function Js(e,t,n,r,a,o){let i=0;return e<n?i|=g7:e>r&&(i|=Nm),t<a?i|=km:t>o&&(i|=Rm),i}function b7(e,t,n,r,a,o,i,s){let l=Js(e,t,a,o,i,s),c=Js(n,r,a,o,i,s);for(let u=0;u<8;u++){if((l|c)===0)return[e,t,n,r];if((l&c)!==0)return null;let f=l!==0?l:c,h=0,m=0,b=n-e,x=r-t;f&Rm?(h=x!==0?e+b*(s-t)/x:e,m=s):f&km?(h=x!==0?e+b*(i-t)/x:e,m=i):f&Nm?(m=b!==0?t+x*(o-e)/b:t,h=o):(m=b!==0?t+x*(a-e)/b:t,h=a),f===l?(e=h,t=m,l=Js(e,t,a,o,i,s)):(n=h,r=m,c=Js(n,r,a,o,i,s))}return null}function Im(e=1<<18){let t=new Float32Array(e/4),n=0,r=!1,a=!0,o=!1,i=!1,s=0,l=Qs,c=Qs,u=0,f=0,h=0,m=0,b=!1,x=!1,S=-1024,d=1024,g=-1024,v=1024,p=1.6,w=!0,C=Array.from({length:Xc},()=>null),R=0,y=!1,A=!1,E=!1,Z=!1,j=!1,ne=!1,Se="",O=T=>T?m7:-1,K=T=>1-O(T),z=T=>(O(T)+1)*.5;function J(){return K(w)/(2*p7)}function ue(){let T=J();if(!x)return Math.min(h7,T);let W=Math.max(1,d-S),te=Math.max(1,v-g),he=1.9*p/W,_e=.95*K(w)/te;return Math.min(T,Math.max(1e-5,Math.min(he,_e)))}function be(T){let W=ue(),te=J();return Number.isFinite(T)?T<W?W:T>te?te:T:W}function xe(){x&&(h<S?h=S:h>d&&(h=d),m<g?m=g:m>v&&(m=v))}function pe(){E=Z=j=ne=!1}function fe(){y=A=!1,pe()}function Y(T,W){if(T===0&&W===0)return;i=!1;let te=Lm*p/l,he=Lm/l;h+=T*te,m+=W*he,xe()}function ke(){r=!1,fe()}function V(){ke(),C.fill(null),R=0,i=!1,x=!1,b=!1,l=Qs,c=Qs,s=0,n=0}return{get active(){return r},get followMode(){return a},get grid(){return o},get bigState(){return i},get reveal(){return s},get zoom(){return l},get minZoom(){return ue()},get maxZoom(){return J()},get centerX(){return h},get centerY(){return m},get marks(){return C},get data(){return t},get vertexCount(){return n},toggle(){r?ke():r=!0},stop:ke,resetLevel:V,clearHeldKeys:fe,setFollowMode(T){a=!!T,a&&pe()},setGrid(T){o=!!T},cheatCycle(){return r?(s=(s+1)%3,!0):!1},consumeMessage(){let T=Se;return Se="",T},key(T,W=!0,te=!1){if(!W)return T==="Equal"||T==="NumpadAdd"?y=!1:T==="Minus"||T==="NumpadSubtract"?A=!1:T==="ArrowLeft"?E=!1:T==="ArrowRight"?Z=!1:T==="ArrowUp"?j=!1:T==="ArrowDown"&&(ne=!1),!1;if(!r)return!1;if(T==="Equal"||T==="NumpadAdd")return!te&&!y&&(y=!0,i=!1,l=be(l*Em)),!0;if(T==="Minus"||T==="NumpadSubtract")return!te&&!A&&(A=!0,i=!1,l=be(l/Em)),!0;if(T==="KeyF")return te||(a=!a,a&&pe(),Se=a?"Follow Mode ON":"Follow Mode OFF"),!0;if(T==="KeyG")return te||(o=!o,Se=o?"Grid ON":"Grid OFF"),!0;if(T==="KeyM")return te||(C[R]={x:h,y:m},Se=`Marked Spot ${R}`,R=(R+1)%Xc),!0;if(T==="KeyC")return te||(C.fill(null),R=0,Se="All Marks Cleared"),!0;if(T==="Digit0"||T==="Numpad0")return te||(i=!i,i?(c=l,u=h,f=m,l=ue(),x&&(h=(S+d)*.5,m=(g+v)*.5)):(l=be(c),a||(h=u,m=f,xe()))),!0;if(!a){if(T==="ArrowLeft")return!te&&!E&&(E=!0,Y(-1,0)),!0;if(T==="ArrowRight")return!te&&!Z&&(Z=!0,Y(1,0)),!0;if(T==="ArrowUp")return!te&&!j&&(j=!0,Y(0,1)),!0;if(T==="ArrowDown")return!te&&!ne&&(ne=!0,Y(0,-1)),!0}return!1},tick(){if(r&&(y&&!A?(i=!1,l=be(l*Mm)):A&&!y&&(i=!1,l=be(l/Mm)),!a)){let T=(Z?1:0)-(E?1:0),W=(j?1:0)-(ne?1:0);(T!==0||W!==0)&&Y(T,W)}},prepare(T,W,te,he,_e,re=!0,se=0,M=0){if(p=he>0?he:1,w=re,!x&&T.length>0){let De=1/0,Ne=-1/0,Fe=1/0,Ae=-1/0;for(let H of T){let Ie=H.v1x/65536,Qe=H.v1y/65536,He=H.v2x/65536,rt=H.v2y/65536;Ie<De&&(De=Ie),Ie>Ne&&(Ne=Ie),He<De&&(De=He),He>Ne&&(Ne=He),Qe<Fe&&(Fe=Qe),Qe>Ae&&(Ae=Qe),rt<Fe&&(Fe=rt),rt>Ae&&(Ae=rt)}Number.isFinite(De)&&(S=De,d=Ne,g=Fe,v=Ae,x=!0)}l=i?ue():be(l);let D=W.x/65536,X=W.y/65536;i&&x?(h=(S+d)*.5,m=(g+v)*.5):a||!b?(h=D,m=X,b=!0):xe();let ve=O(re),Ce=1,Oe=z(re),G=l/p,de=l,N=0,B=(De,Ne,Fe,Ae,H)=>{if(N+10>t.length)return;let Ie=b7(De,Ne,Fe,Ae,-1,1,ve,Ce);Ie&&(t[N]=Ie[0],t[N+1]=Ie[1],t[N+2]=H[0],t[N+3]=H[1],t[N+4]=H[2],t[N+5]=Ie[2],t[N+6]=Ie[3],t[N+7]=H[0],t[N+8]=H[1],t[N+9]=H[2],N+=10)},Q=(De,Ne,Fe,Ae,H)=>{B((De-h)*G,(Ne-m)*de+Oe,(Fe-h)*G,(Ae-m)*de+Oe,H)};if(o){let De=h-1/G,Ne=h+1/G,Fe=m+(ve-Oe)/de,Ae=m+(Ce-Oe)/de,H=128;for(;(Ne-De)/H>200||(Ae-Fe)/H>200;)H*=2;let Ie=se+Math.ceil((De-se)/H)*H;for(let He=Ie;He<=Ne;He+=H)Q(He,Fe,He,Ae,mn.GRID);let Qe=M+Math.ceil((Fe-M)/H)*H;for(let He=Qe;He<=Ae;He+=H)Q(De,He,Ne,He,mn.GRID)}for(let De of T){let Ne=S7(De,_e,s);Ne&&Q(De.v1x/65536,De.v1y/65536,De.v2x/65536,De.v2y/65536,Ne)}if(s>=2)for(let De of te){if(De.player||De.type===$.MT_TELEPORTMAN||De.state===et.S_NULL)continue;let Ne=(De.angle>>>0)/4294967296*Math.PI*2,Fe=Math.cos(Ne),Ae=Math.sin(Ne),H=De.x/65536,Ie=De.y/65536;for(let[[Qe,He],[rt,pn]]of f7)Q(H+(Qe*Fe-He*Ae)*$s,Ie+(Qe*Ae+He*Fe)*$s,H+(rt*Fe-pn*Ae)*$s,Ie+(rt*Ae+pn*Fe)*$s,mn.THING)}if(!a){let Ne=.025/p;B(-Ne,Oe,Ne,Oe,mn.CROSSHAIR),B(0,Oe-.025,0,Oe+.025,mn.CROSSHAIR)}let Ee=(W.angle>>>0)/4294967296*Math.PI*2,Me=Math.cos(Ee),Ye=Math.sin(Ee);for(let[[De,Ne],[Fe,Ae]]of u7)Q(D+(De*Me-Ne*Ye),X+(De*Ye+Ne*Me),D+(Fe*Me-Ae*Ye),X+(Fe*Ye+Ae*Me),mn.PLAYER);return n=N/5,N},hudQuads(T,W,te=!0){if(!r)return[];let he=[],_e=te?168:200,re=z(te),se=l/p,M=l;for(let ve=0;ve<Xc;ve++){let Ce=C[ve];if(!Ce)continue;let Oe=(Ce.x-h)*se,G=(Ce.y-m)*M+re,de=(Oe+1)*160,N=(1-G)*100;de>=2&&de<=316&&N>=2&&N<=_e-6&&he.push({name:`AMMNUM${ve}`,x:Math.round(de-2),y:Math.round(N-2)})}let D=T.get("STCFN065")?.height??7,X=(te?167:199)-D;return he.push(...rn(T,Cm(W),0,X)),he}}}var Dm=160,Om=Math.PI*.6,Fm=2400<<16;function Um(e){let t=e.x,n=e.y,r=(e.angle>>>0)/4294967296*Math.PI*2-Om/2;for(let a=0;a<Dm;a++){let o=r+Om*(a/(Dm-1)),i=t+Math.cos(o)*Fm|0,s=n+Math.sin(o)*Fm|0;Kn(t,n,i,s,Nn|I0,l=>{let c=l.line;if(!c)return!0;if(!c.backSector||!c.frontSector)return Vt(t,n,c)===1||c.frontSector&&c.frontSector.ceilingHeight<=c.frontSector.floorHeight?!0:(c.seen=!0,!1);c.seen=!0;let u=Math.min(c.frontSector.ceilingHeight,c.backSector.ceilingHeight),f=Math.max(c.frontSector.floorHeight,c.backSector.floorHeight);return u>f})}}var x7=e=>`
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
`;function Gm(e,t,n){let r=!!n,a=e.createShaderModule({label:"automap",code:x7(r)}),o=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],i={format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"},s=e.createRenderPipeline({label:"automap-lines",layout:"auto",vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:20,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x3"}]}]},fragment:{module:a,entryPoint:"fs",targets:o},primitive:{topology:"line-list"},depthStencil:i}),l=r?e.createRenderPipeline({label:"automap-bg",layout:"auto",vertex:{module:a,entryPoint:"bgVs"},fragment:{module:a,entryPoint:"fs",targets:o},primitive:{topology:"triangle-list"},depthStencil:i}):null,c=1<<18,u=e.createBuffer({label:"automap-verts",size:c,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),f=Im(c);return{get active(){return f.active},get followMode(){return f.followMode},get grid(){return f.grid},toggle:()=>f.toggle(),stop:()=>f.stop(),resetLevel:()=>f.resetLevel(),setFollowMode:h=>f.setFollowMode(h),setGrid:h=>f.setGrid(h),key:(h,m,b)=>f.key(h,m,b),clearHeldKeys:()=>f.clearHeldKeys(),tick:()=>f.tick(),cheatCycle:()=>f.cheatCycle(),consumeMessage:()=>f.consumeMessage(),prepare(h,m,b,x,S,d,g,v){let p=f.prepare(h,m,b,x,S,d,g,v);p>0&&e.queue.writeBuffer(u,0,f.data,0,p)},hudQuads(h,m,b){return f.hudQuads(h,m,b)},draw(h){l&&(h.setPipeline(l),h.draw(3)),f.vertexCount!==0&&(h.setPipeline(s),h.setVertexBuffer(0,u),h.draw(f.vertexCount))}}}var v7=new Set(["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ShiftLeft","ShiftRight"]);function Bm(){let e=[0,0,0],t=0,n=0,r=new Set,a={active:!1,toggle(o,i){a.active=!a.active,r.clear(),a.active&&(e[0]=o[0],e[1]=o[1],e[2]=o[2],t=i,n=0)},key(o,i){return!a.active||!v7.has(o)?!1:(i?r.add(o):r.delete(o),!0)},clearKeys(){r.clear()},mouse(o,i){if(!a.active)return;t-=o*.002,n-=i*.002;let s=Math.PI/2-.01;n=Math.max(-s,Math.min(s,n))},update(o){if(!a.active)return;let s=(r.has("ShiftLeft")||r.has("ShiftRight")?900:400)*o,l=Math.cos(t),c=Math.sin(t),u=0,f=0,h=0;r.has("KeyW")&&(u+=1),r.has("KeyS")&&(u-=1),r.has("KeyD")&&(f+=1),r.has("KeyA")&&(f-=1),r.has("KeyE")&&(h+=1),r.has("KeyQ")&&(h-=1),e[0]+=(l*u+c*f)*s,e[2]+=(-c*u+l*f)*s,e[1]+=h*s},view(){let o=Math.cos(n),i=Math.sin(n),s=Math.cos(t)*o,l=i,c=-Math.sin(t)*o;return{eye:[e[0],e[1],e[2]],target:[e[0]+s,e[1]+l,e[2]+c]}}};return a}function Hm(e,t){let n=e.lump(t);if(n.length<14)throw new Error(`${t}: too short to be a demo`);let r=n[0];if(r<104||r>109)throw new Error(`${t}: demo version ${r} unsupported (want 104-109)`);let a={name:t,version:r,skill:n[1],episode:n[2],map:n[3],deathmatch:n[4]!==0,respawnParm:n[5]!==0,fastParm:n[6]!==0,noMonsters:n[7]!==0,consolePlayer:n[8],playerInGame:[n[9]!==0,n[10]!==0,n[11]!==0,n[12]!==0],cmds:[]},o=13;for(;o<n.length&&n[o]!==128;){if(o+4>n.length)throw new Error(`${t}: truncated ticcmd at ${o}`);a.cmds.push({forwardMove:n[o]<<24>>24,sideMove:n[o+1]<<24>>24,angleTurn:n[o+2]<<8,buttons:n[o+3]}),o+=4}if(o>=n.length)throw new Error(`${t}: no DEMOMARKER \u2014 truncated`);return a}var ya="retro",Qc="retro-upscale",_7="retro-pbr",y7="retro-upscaled-pbr",P7="christmas-retro",A7="christmas-upscaled",w7="christmas-retro-pbr",T7="christmas-upscaled-pbr",Wm={id:ya,label:"Retro",description:"Original indexed 1993 DOOM WAD textures and classic palette shading",order:0,textures:{mode:"wad",scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},M7={id:Qc,label:"Retro Upscale",description:"4x AI-upscaled WebP textures across all 901 WAD assets with classic shading",order:10,textures:{mode:"upscaled",manifestUrl:Tn,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"}},E7={id:_7,label:"Retro PBR",description:"Original DOOM textures with 1x normal/ORM/emissive maps and realtime Cook-Torrance PBR",order:20,textures:{mode:"wad",scale:1},materials:{mode:"pbr",manifestUrl:Da,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},L7={id:y7,label:"Retro Upscaled PBR",description:"4x AI-upscaled textures with high-res normal/ORM/emissive maps and realtime PBR lighting",order:30,textures:{mode:"upscaled",manifestUrl:Tn,scale:4},materials:{mode:"pbr",manifestUrl:Pl,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"}},C7={id:P7,label:"Christmas Retro",description:"Holiday edition of Retro with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:40,textures:{mode:"wad",overlayManifestUrl:El,nearestFilter:!0,scale:1},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},N7={id:A7,label:"Christmas Upscaled",description:"Holiday edition of Retro Upscale with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner (classic shading, no PBR)",order:45,textures:{mode:"upscaled",manifestUrl:Tn,overlayManifestUrl:Ll,nearestFilter:!1,scale:4},materials:{mode:"classic",liquidPbr:!1},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},k7={id:w7,label:"Christmas Retro PBR",description:"Holiday edition of Retro PBR with festive 1x monsters, twinkling wall lights, outdoor snow & greeting banner",order:50,textures:{mode:"wad",overlayManifestUrl:El,nearestFilter:!0,scale:1},materials:{mode:"pbr",manifestUrl:Da,overlayManifestUrl:Eu,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!0}},R7={id:T7,label:"Christmas Upscaled PBR",description:"Holiday edition of Retro Upscaled PBR with 4x festive monsters, twinkling wall lights, outdoor snow & greeting banner",order:55,textures:{mode:"upscaled",manifestUrl:Tn,overlayManifestUrl:Ll,nearestFilter:!1,scale:4},materials:{mode:"pbr",manifestUrl:Pl,overlayManifestUrl:Lu,normalMaps:!0,roughnessMaps:!0,metallicMaps:!0,aoMaps:!0,emissiveMaps:!0,dynamicLights:!0,liquidPbr:!0},geometry:{mode:"classic"},holiday:{theme:"christmas",wallLights:!0,outdoorSnow:!0,menuGreeting:!0,retroStyle:!1}},I7=[Wm,M7,E7,L7,C7,N7,k7,R7];function mi(e){return e?.holiday?.theme==="christmas"}var D7=s0,Jc=class{entries=new Map;listeners=new Set;nextSeq=0;constructor(t=[]){for(let n of t)this.register(n)}register(t){if(!t||typeof t.id!="string"||!D7.test(t.id))throw new Error(`Invalid render pack id: ${JSON.stringify(t?.id)}`);if(typeof t.label!="string"||!t.label.trim())throw new Error(`Render pack "${t.id}" must provide a non-empty label`);let n=this.entries.get(t.id);this.entries.set(t.id,{pack:t,seq:n?n.seq:this.nextSeq++}),this.emit()}unregister(t){let n=this.entries.delete(t);return n&&this.emit(),n}get(t){return this.entries.get(t)?.pack}has(t){return this.entries.has(t)}find(t){let n=t.trim().toLowerCase();if(!n)return;let r=this.entries.get(n);if(r)return r.pack;for(let{pack:a}of this.entries.values())if(a.label.trim().toLowerCase()===n)return a}list(t){let n=t?.includeHidden??!1;return[...this.entries.values()].filter(({pack:r})=>n||!r.hidden).sort((r,a)=>(r.pack.order??100)-(a.pack.order??100)||r.seq-a.seq).map(({pack:r})=>r)}resolveInitialPackId(t,n=ya,r=null){let a=new URLSearchParams(t),o=a.get("pack");if(o!==null){let s=this.find(o);if(s)return s.id}let i=a.get("hd")??a.get("upscaled");if(i!==null&&this.has(Qc)){let s=i.trim().toLowerCase();if(s===""||s==="1"||s==="true"||s==="on")return Qc}return typeof r=="string"&&this.has(r)?r:this.has(n)?n:this.list({includeHidden:!0})[0]?.id??n}onChange(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}emit(){let t=this.list({includeHidden:!0});for(let n of this.listeners)n(t)}};function O7(){return new Jc(I7)}var el=O7();function Zm(e,t=el){let n=t.get(ya)??t.list({includeHidden:!0})[0]??Wm,r=null,a="ready",o=null,i=0,s=new Set,l=()=>({activeId:n.id,activePack:n,pendingId:r,status:a,error:o}),c=()=>{let S=l();for(let d of s)d(S)},u=S=>S.materials?.liquidPbr??S.materials?.mode==="pbr",f=S=>{let d=S.textures?.mode==="upscaled",g=S.textures?.overlayManifestUrl,v=d||!!g;return e.upscaled?e.upscaled.setConfig?e.upscaled.setConfig({enabled:v,manifestUrl:d?S.textures?.manifestUrl??Tn:void 0,overlayManifestUrl:g,nearestFilter:S.textures?.nearestFilter??S.textures?.scale===1}):e.upscaled.setEnabled(d):Promise.resolve(!d)},h=S=>{let d=S.materials?.mode==="pbr";return e.pbr?e.pbr.setConfig({enabled:d,manifestUrl:S.materials?.manifestUrl,overlayManifestUrl:S.materials?.overlayManifestUrl}):Promise.resolve(!d)};async function m(S,d){e.upscaled&&await f(S),e.pbr&&await h(S),e.postProcess?.setWaterPbrEnabled(d)}async function b(S,d){let g=t.find(S);if(!g)return!1;let v=++i,p=n,w=e.postProcess?.isWaterPbrEnabled()??!1,C=g.textures?.mode==="upscaled",R=!!(g.textures?.overlayManifestUrl&&e.upscaled?.setConfig),y=g.materials?.mode==="pbr";if(C&&!e.upscaled)return r=null,a="error",o=`Render pack "${g.label}" is unavailable on this backend`,c(),!1;if(y&&!e.pbr)return r=null,a="error",o="Realtime PBR is unavailable on this backend",c(),!1;if(g.id===p.id&&a==="ready"&&!r)return e.postProcess&&d?.waterPbrOverride!==void 0&&e.postProcess.setWaterPbrEnabled(d.waterPbrOverride),!0;if(r=g.id,a="loading",o=null,c(),p.id!==g.id&&p.deactivate){try{await p.deactivate({renderer:e,pack:p,previousPack:p})}catch(ne){console.warn(`[render-pack] deactivate("${p.id}") failed:`,ne)}if(v!==i)return!1}let A=f(g),E=h(g),[Z,j]=await Promise.all([A,E]);if(v!==i)return!1;if((C||R)&&!Z||y&&!j)return await m(p,w),v!==i||(r=null,a="error",o=(C||R)&&!Z?`Failed to load texture assets for "${g.label}"`:`Failed to load PBR maps for "${g.label}"`,c()),!1;if(g.activate){let ne=!1;try{ne=!!await g.activate({renderer:e,pack:g,previousPack:p})}catch(Se){console.warn(`[render-pack] activate("${g.id}") failed:`,Se),ne=!1}if(v!==i){if(ne&&g.deactivate)try{await g.deactivate({renderer:e,pack:g,previousPack:p})}catch{}return!1}if(!ne)return await m(p,w),v!==i||(r=null,a="error",o=`Failed to activate render pack "${g.label}"`,c()),!1}if(e.postProcess){let ne=d?.waterPbrOverride!==void 0?d.waterPbrOverride:df(u(p),u(g),e.postProcess.isWaterPbrEnabled());e.postProcess.setWaterPbrEnabled(ne)}return n=g,r=null,a="ready",o=null,c(),!0}async function x(){let S=t.list();if(S.length===0)return!1;let d=S.findIndex(v=>v.id===n.id),g=S[(d+1)%S.length];return b(g.id)}return{registry:t,get activeId(){return n.id},get activePack(){return n},get pendingId(){return r},get status(){return a},get error(){return o},list:S=>t.list(S),select:b,cycle:x,onChange(S){return s.add(S),()=>{s.delete(S)}}}}var F7="The server is rate limiting this visitor (HTTP 429); please try again in a minute.";function Vm(e,t,n,r){let a=r?.document??document,o=r?.assetGate??sr,i=r?.storage===void 0?Pt():r.storage,s=a.querySelector("#render-pack"),l=a.querySelector("#render-pack-status"),c=s?.closest(".c-pack")??null,u=null;if(!s){s=a.createElement("select"),s.id="render-pack",s.setAttribute("aria-label","Render Pack"),l=a.createElement("span"),l.id="render-pack-status",l.setAttribute("aria-live","polite");let x=a.querySelector("#toolbar");if(x){let S=a.createElement("span");S.className="c-pack",S.appendChild(a.createTextNode("render pack: ")),S.appendChild(s),S.appendChild(l),x.insertBefore(S,x.querySelector("#controls-btn")),c=S}else{let S=a.createElement("div");S.id="render-pack-ui",S.style.cssText="position:fixed;top:8px;right:8px;z-index:20;display:inline-flex;align-items:center;gap:6px;font:12px/1.3 monospace;color:#d8dce0;background:rgba(14,14,18,0.88);border:1px solid #444;border-radius:5px;padding:4px 8px;user-select:none;letter-spacing:0.01em;transition:background 120ms,border-color 120ms;";let d=a.querySelector("#controls-btn.ctrl-floating");d&&(S.style.top=`${Math.round(d.getBoundingClientRect().bottom)+6}px`);let g=a.createElement("label");g.htmlFor="render-pack",g.textContent="Render Pack:",g.style.cssText="color:#aeb5bd;white-space:nowrap;",s.style.cssText="font:inherit;color:#fff;background:#24262b;border:1px solid #555;border-radius:3px;padding:2px 6px;cursor:pointer;outline:none;",l.style.cssText="font-size:11px;color:#9ecbff;white-space:nowrap;display:none;",S.appendChild(g),S.appendChild(s),S.appendChild(l),a.body.appendChild(S),c=S,u=S}}let f=x=>{let S=x.filter(g=>!g.hidden);s.replaceChildren();for(let g of S){let v=a.createElement("option");v.value=g.id,v.textContent=g.label,v.title=g.description,s.appendChild(v)}let d=t.pendingId??t.activeId;S.some(g=>g.id===d)&&(s.value=d)},h=x=>{let S=x.pendingId??x.activeId;Array.from(s.options).some(v=>v.value===S)&&(s.value=S),s.dataset.state=x.status,s.dataset.pack=x.activeId;let g=x.status==="error"&&o.rateLimited;s.title=g&&x.error?`${x.error} \u2014 ${F7}`:x.error??x.activePack.description,l&&(x.status==="loading"?(l.textContent="Loading...",l.style.color="#9ecbff",l.style.display=""):x.status==="error"?(l.textContent=g?"Rate limited":"Unavailable",l.style.color="#ff8b8b",l.style.display=""):(l.textContent="",l.style.display="none")),u&&(x.status==="loading"?(u.style.background="rgba(25,35,62,0.92)",u.style.borderColor="#58a6ff"):x.status==="error"?(u.style.background="rgba(85,24,24,0.92)",u.style.borderColor="#f85149"):x.activeId!==ya?(u.style.background="rgba(18,62,36,0.92)",u.style.borderColor="#3fb950"):(u.style.background="rgba(14,14,18,0.88)",u.style.borderColor="#444"))};f(t.registry.list({includeHidden:!0})),t.registry.onChange(f),t.onChange(h),h({activeId:t.activeId,activePack:t.activePack,pendingId:t.pendingId,status:t.status,error:t.error});let m=c??s;m.addEventListener("mousedown",x=>x.stopPropagation()),m.addEventListener("pointerdown",x=>x.stopPropagation()),m.addEventListener("click",x=>x.stopPropagation()),s.addEventListener("keydown",x=>{x.stopPropagation(),x.key==="Escape"&&(s.blur(),e.focus())}),s.addEventListener("change",()=>{let x=s.value;s.blur(),e.focus(),o.reset(),t.select(x).then(S=>{if(S){n?.(`RENDER PACK: ${t.activePack.label.toUpperCase()}`),ns(t.activeId,i),r?.onUserSelect?.(t.activeId);let d=new URLSearchParams(location.search);d.delete("hd"),d.delete("upscaled"),t.activeId===ya?d.delete("pack"):d.set("pack",t.activeId);let g=d.toString();history.replaceState(null,"",g?`?${g}`:location.pathname)}else n?.(o.rateLimited?"RENDER PACK RATE LIMITED - RETRY SHORTLY":"RENDER PACK UNAVAILABLE")})});let b=t.registry.resolveInitialPackId(location.search,ya,V1(i));if(b!==t.activeId){let x=g0(location.search,S0(i));t.select(b,x!==null?{waterPbrOverride:x}:void 0)}return s}var tl=new Stats;tl.showPanel(1);document.body.appendChild(tl.dom);var zm=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],eu=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};function G7(e,t){if(!t)return e;let n=`${t}:`;return{getItem:r=>e.getItem(n+r),setItem:(r,a)=>e.setItem(n+r,a),removeItem:r=>e.removeItem(n+r)}}async function Km(e,t,n,r={}){let a=r.wadInfo??Tr(t),o=r.wadStore??Ua(),i=r.reloadPage??(()=>{let _=u1(location.href);_?location.replace(_):location.reload()}),s=`E${a.episodes[0]??1}M1`,l=Bm(),c=Zm(n,el),f=om(location.search).greeting,h=!1,m="";function b(){let _=c.activePack,ee=mi(_),ae=!!(_.holiday?.retroStyle??_.textures?.scale===1);n.setChristmasMode?.(ee,ae);let Ve=im(ee&&(_.holiday?.menuGreeting??!0),f);h=Ve.visible;let le=Ve.visible?`${Ve.text}|${ae?"retro":"upscaled"}`:"";if(le!==m)if(m=le,Ve.visible&&typeof document<"u"){let Ge=lm(Ve.text,ae?"retro":"upscaled");n.setHolidayBanner?.(Ge,ae)}else n.setHolidayBanner?.(null,!1)}let x=new Float32Array(Ht*4),S=new Float32Array(Ht*4),d=Ei(t),g=Jr(t),v=k1(),p=O1(),w=qf(),C=t.checkNumForName("HELP2")>=0,R=t.checkNumForName("DEMO4")>=0,y=Ca(t),A=y==="commercial",E=y==="shareware",Z=Cf(t),j=_=>t.checkNumForName(_)>=0,ne=1024,Se=new Float32Array(ne*6),O=!!n.postProcess;function K(_,ee){let ae=Fl(t,_.map,d,O);return Rs(new Set(d.keys()),_.map.sideDefs),ee&&zd(ee),n.setLevel(ae,_.sim.sectors.length),{level:_,geo:ae}}function z(_,ee,ae,Ve={}){let le=j4(t,_,ee,ae,Ve);return K(le)}let J=2,ue=0,be=!1,xe=!0,pe=!1,fe=new $i,Y=z(s,J);w.reset(Y.level.player);function ke(_){ue++,Y=_,Sn=null,B=!1,Q=!1,w.reset(_.level.player),n.automap.resetLevel(),Ro(_.level.map.name),_.level.player.mo&&ea(_.level.player.mo),_.level.player.autoAim=xe,_.level.player.pitch=0,fe.clearAccumulators(),ta(A0(_.level.map.name,j),!0)}let V="title",T=new zs(performance.now()),W="",te=new URLSearchParams(location.search),he=te.has("magenta"),_e=te.has("playerpos"),re=!1,se=-1,M="TITLEPIC",D=0,X=null,ve=0;function Ce(_,ee){n.automap.stop(),M=_,D=ee,V="title",Ro(),_==="TITLEPIC"&&ta(Mf(j),!1)}function Oe(_){let ee=`DEMO${_}`;if(t.checkNumForName(ee)<0)return!1;try{let ae=Hm(t,ee),Ve=`E${ae.episode}M${ae.map}`;return t.checkNumForName(Ve)<0?!1:(X=ae,ve=0,ke(z(Ve,X.skill,void 0,{fastMonsters:X.fastParm,respawnMonsters:X.respawnParm,noMonsters:X.noMonsters})),Y.level.player.autoAim=!0,Y.level.player.pitch=0,V="attract",!0)}catch(ae){return console.warn(`Skipping ${ee}:`,ae),X=null,!1}}function G(){let _=R?7:6;for(let ee=0;ee<_;ee++){se=(se+1)%_;let ae=bf(se,C,R);if(ae.kind==="page"){let Ve=j(ae.name)?ae.name:j("TITLEPIC")?"TITLEPIC":"CREDIT";Ce(Ve,ae.tics);return}if(Oe(ae.num))return}Ce(j("TITLEPIC")?"TITLEPIC":"CREDIT",170)}let de="",N=!1,B=!1,Q=!1,Ee=_=>parseInt(_.slice(1,2),10)||1,Me=_=>(parseInt(_.slice(3),10)||1)-1;function Ye(_){n.automap.stop();let ee=Y.level.player,ae=Y.level.map.name;/^E\dM9$/i.test(ae)&&(be=!0),de=C1(ae,_),v.start({episode:Ee(ae),last:Me(ae),next:Me(de),kills:Yi(ee.killCount,Y.level.totalKills),items:Yi(ee.itemCount,Y.level.totalItems),secret:Yi(ee.secretCount,Y.level.totalSecret),time:Math.floor(Yt()/35),par:L1(ae),episodeEnd:/M8$/i.test(ae)&&!_,didsecret:be}),T.setUserPaused(!1,performance.now()),V="intermission",tr(),Ro(),ta(Ef(j),!0)}function De(){T.setUserPaused(!1,performance.now()),It(),ke(z(Y.level.map.name,J)),V="play",T.clock.freeze(performance.now())}let Ne=!1,Fe="",Ae=["webgpu-doom console. try: god, noclip, warp E1M3, give, kill"];function H(_){let ee=_.trim().toLowerCase();if(!ee)return;Ae.push(`> ${ee}`);let[ae,Ve]=ee.split(/\s+/),le=Y.level.player;switch(ae){case"god":le.cheatGod=!le.cheatGod,le.cheatGod&&(le.health=Math.max(le.health,100),le.mo&&(le.mo.health=le.health)),Ae.push(`god mode ${le.cheatGod?"ON":"off"}`);break;case"noclip":le.cheatNoClip=!le.cheatNoClip,le.mo&&(le.mo.flags=le.cheatNoClip?le.mo.flags|F.MF_NOCLIP:le.mo.flags&~F.MF_NOCLIP),Ae.push(`noclip ${le.cheatNoClip?"ON":"off"}`);break;case"warp":case"map":{let Ge=(Ve??"").toUpperCase();/^E\dM\d$/.test(Ge)&&t.checkNumForName(Ge)>=0?(T.setUserPaused(!1,performance.now()),ke(z(Ge,J,le)),V="play",T.clock.freeze(performance.now()),Ae.push(`warped to ${Ge}`)):Ae.push(`no such map: ${Ve}`);break}case"give":for(let Ge=0;Ge<ge.wp_nochange;Ge++)li(t,Ge)&&(le.weaponOwned[Ge]=!0);le.ammo=le.maxAmmo.map(Ge=>Ge);for(let Ge=0;Ge<6;Ge++)le.cards[Ge]=!0;le.armorPoints=200,le.armorType=2,Ae.push("gave all weapons, ammo, keys, armour");break;case"kill":{let Ge=0;for(let at of Y.level.sim.sectors)for(let Xe=at.thingList;Xe;Xe=Xe.snext)Xe.flags&F.MF_COUNTKILL&&Xe.health>0&&(Xe.health=0,Rc(null,Xe),Ge++);Ae.push(`killed ${Ge} monsters`);break}case"skill":{let Ge=parseInt(Ve??"2",10);J=Number.isNaN(Ge)?2:Math.max(0,Math.min(4,Ge)),Ae.push(`skill = ${J} (applies on next level load)`);break}case"freecam":{let Ge=le.mo;Ge&&(l.toggle([Ge.x/65536,le.viewZ/65536,Ct(Ge.y/65536)],Ge.angle/4294967296*Math.PI*2),l.active&&document.pointerLockElement!==e&&e.requestPointerLock()),Ae.push(`free camera ${l.active?"ON \u2014 WASD move, mouse look, Q/E down/up, Shift fast":"off"}`),Ne=!1;break}case"pack":case"renderpack":{let Ge=ee.slice(ae.length).trim();if(!Ge){let Xe=c.list().map(oe=>oe.id).join(", ");Ae.push(`render pack: ${c.activeId} [${Xe}]`);break}if(Ge==="next"||Ge==="cycle"){c.cycle().then(Xe=>{for(Xe&&zr(),Ae.push(Xe?`render pack: ${c.activePack.label}`:c.error??"render pack failed");Ae.length>6;)Ae.shift()}),Ae.push("switching render pack...");break}let at=c.registry.find(Ge);if(!at){let Xe=c.list().map(oe=>oe.id).join(", ");Ae.push(`unknown pack: ${Ge} [${Xe}]`);break}c.select(at.id).then(Xe=>{for(Xe&&zr(),Ae.push(Xe?`render pack: ${c.activePack.label}`:c.error??"render pack failed");Ae.length>6;)Ae.shift()}),Ae.push(`loading render pack ${at.label}...`);break}case"greeting":{let Ge=_.trim().slice(ae.length).trim();f=Ge?va(Ge):null,b(),Ae.push(f?`holiday greeting: ${f}`:"holiday greeting reset to default");break}default:Ae.push(`unknown: ${ae}`)}for(;Ae.length>6;)Ae.shift()}let Ie="",Qe="",He=0,rt=4e3;function pn(_,ee=!1){!ee&&!Pn||(Ie=_,Qe=_,He=rt)}let yn=null,ln=G7($4(),a.saveScopeKey),Zr=0,Pn=!0,Vr=7,Un=!0,At=new js,Bt=null,Pr=!1,Ar=()=>({alwaysRun:At.alwaysRun,mouseSens:fe.sensitivity,mouseMove:fe.mouseMove,verticalLook:fe.verticalLook,invertMouseY:fe.invertY,autoAim:xe,crosshair:pe});function Aa(_){At.setAlwaysRun(_.alwaysRun),fe.setSensitivity(_.mouseSens),_.verticalLook?fe.setVerticalLook(!0):fe.setMouseMove(_.mouseMove),fe.setInvertY(_.invertMouseY),xe=_.autoAim,pe=_.crosshair,V!=="attract"&&(Y.level.player.autoAim=xe),Y.level.player.pitch=0}function hn(){Pr&&W1(Ar())}let Po=H1();Aa(Po);let Gn=K1();n.automap.setFollowMode(Gn.followMode),n.automap.setGrid(Gn.grid);function bi(){let _={followMode:n.automap.followMode,grid:n.automap.grid};_.followMode===Gn.followMode&&_.grid===Gn.grid||(Gn=_,Y1(_))}function zr(){ns(c.activeId),n.postProcess&&is(n.postProcess.isWaterPbrEnabled())}function ol(_,ee){if(V!=="play"||Y.level.player.state!==So||Y.level.player.health<=0)return!1;let ae=Q4(Y.level,J,ee);return tm(ln,_,ae)?(Y.level.player.message="GAME SAVED.",!0):!1}function xi(_){let ee=nm(ln,_,t);if(!ee)return!1;try{let ae=J4(t,ee);return J=ae.skill,X=null,re=!1,Q=!1,B=!1,T.setUserPaused(!1,performance.now()),It(),n.automap.active&&n.automap.toggle(),ke(K(ae.level,ae.buttons)),V="play",T.clock.freeze(performance.now()),Ie="",He=0,Zr++,!0}catch{return!1}}let Ke=new Zs({newGame:(_,ee=1)=>{J=_,be=!1,X=null,T.setUserPaused(!1,performance.now()),It(),ke(z(`E${ee}M1`,J)),V="play",T.clock.freeze(performance.now()),Ke.close()},onActiveChange:_=>{let{shouldExitPointerLock:ee,shouldClearInput:ae}=T.onMenuActiveChange(_,performance.now());ae&&It(),ee&&tr(),_||At.clearMouse()},endGame:()=>{be=!1,T.setUserPaused(!1,performance.now()),It(),X=null,tr(),se=-1,G()},quitGame:()=>{be=!1,T.setUserPaused(!1,performance.now()),It(),X=null,tr(),T1(),se=-1,G(),t.checkNumForName("ENDOOM")>=0&&(yn?.(),yn=_f(t.lump("ENDOOM"),()=>{yn=null,se=-1,G()}))},isInGame:()=>V==="play"||V==="intermission"||V==="finale",hasEpisode:_=>t.checkNumForName(`E${_}M1`)>=0,hasLump:_=>t.checkNumForName(_)>=0,setSfxVolume:_=>Z.setSfxVolume(_),setMusicVolume:_=>Z.setMusicVolume(_),setScreenSize:_=>{Vr=_,Un=_<8},setStatusBar:_=>{Un=_},setMessages:_=>{Pn=_},setGamma:_=>n.setGamma(_),setMouseSens:_=>{fe.setSensitivity(_),Bt?.sync(),hn()},showMessage:(_,ee)=>pn(_,ee),onOptionsChange:_=>X1(_),canSave:()=>V==="play"&&Y.level.player.state===So&&Y.level.player.health>0,getSaveSlots:()=>em(ln).map(_=>_?.description??null),saveGame:(_,ee)=>ol(_,ee),loadGame:_=>xi(_),onOpen:()=>{It(),tr()},useHolidayBanner:()=>h},{...q1(),mouseSens:Po.mouseSens});Bt=mm(e,{getState:Ar,setAlwaysRun:_=>{At.setAlwaysRun(_),Bt?.sync(),hn()},setMouseSens:_=>{fe.setSensitivity(_),Ke.syncMouseSens(fe.sensitivity),Bt?.sync(),hn()},setMouseMove:_=>{fe.setMouseMove(_),fe.verticalLook||(Y.level.player.pitch=0),Bt?.sync(),hn()},setVerticalLook:_=>{fe.setVerticalLook(_),fe.verticalLook||(Y.level.player.pitch=0),Bt?.sync(),hn()},setInvertMouseY:_=>{fe.setInvertY(_),Bt?.sync(),hn()},setAutoAim:_=>{xe=_,V!=="attract"&&(Y.level.player.autoAim=_),Bt?.sync(),hn()},setCrosshair:_=>{pe=_,Bt?.sync(),hn()},resetDefaults:()=>{Aa({...ts}),Ke.syncMouseSens(fe.sensitivity),Bt?.sync(),hn()}}),Pr=!0;let Sn=null;function It(){At.clearHeld(),fe.clearAccumulators(),Sn=null,l.clearKeys(),n.automap.clearHeldKeys()}function tr(){document.pointerLockElement===e&&(T.markProgrammaticUnlock(),document.exitPointerLock())}let il={warp:(_,ee)=>{let ae=`E${_}M${ee}`;return t.checkNumForName(ae)<0?!1:(n.automap.active&&n.automap.toggle(),T.setUserPaused(!1,performance.now()),ke(z(ae,J)),V="play",T.clock.freeze(performance.now()),W!==""&&!re&&n.requestWipe(),W=`${V}:${Y.level.map.name}:${M}`,Y.level.player.message="Changing Level...",!0)},music:_=>{let ee=_.startsWith("D_")?A0(_.slice(2),j):_;return t.checkNumForName(ee)<0?!1:(ta(ee,!0),!0)},revealMap:()=>n.automap.cheatCycle(),skill:()=>J,weaponAvailable:_=>li(t,_)};addEventListener("keydown",_=>{if(di(_.target))return;if(_.metaKey||qc(_.code)){It();return}if(_.ctrlKey&&_.code!=="ControlLeft"&&_.code!=="ControlRight"||xf(_))return;if(Z.unlock(),_.repeat&&(_.code==="Escape"||_.code==="Pause"||_.code==="Backquote")){_.preventDefault();return}if(_.code==="Backquote"&&!Ke.isTyping()&&!Ke.hasMessage()){Ne=!Ne,Fe="",Ne&&(It(),tr()),_.preventDefault();return}if(Ne){if(_.code==="Enter"&&_.repeat){_.preventDefault();return}_.code==="Enter"?(H(Fe),Fe=""):_.code==="Backspace"?Fe=Fe.slice(0,-1):_.code==="Escape"?Ne=!1:_.key.length===1&&(Fe+=_.key),_.preventDefault();return}if(_.code==="Escape"&&Ke.active&&T.shouldSuppressDuplicateEscape(performance.now())){_.preventDefault();return}if(Ke.messageText!==null&&_.repeat){_.preventDefault();return}if(Ke.key(_.code,_.key,n.patchOf)){Ke.active&&(Sn=null),_.preventDefault();return}if(Ke.active)return;if(V==="attract"||V==="title"){if(ss(_.code))return;_.repeat||Ke.open(),_.preventDefault();return}if(_.code==="Pause"&&T.toggleUserPause(V,Ke.active,performance.now())){It(),_.preventDefault();return}if((V==="intermission"||V==="finale")&&(_m.has(_.code)||V==="finale"&&_.code==="KeyE")){_.repeat||(B=!0),_.preventDefault();return}if(l.key(_.code,!0)){_.preventDefault();return}if(T.isPaused(V,Ke.active))return;if(V==="play"&&Y.level.player.state===Gt&&ym.has(_.code)){_.repeat||(Q=!0),_.preventDefault();return}if(V==="play"&&_.code==="Tab"){_.repeat||n.automap.toggle(),_.preventDefault();return}if(V==="play"&&!_.repeat&&!l.active&&!_.altKey&&!_.ctrlKey&&!_.metaKey){let ae=Am(_.key,_.code);ae&&Tm(ae,Y.level.player,il)}if(n.automap.key(_.code,!0,_.repeat)){let ae=n.automap.consumeMessage();ae&&(Y.level.player.message=ae),bi(),_.preventDefault();return}if(V==="play"&&(_.code==="Minus"||_.code==="NumpadSubtract")){Ke.adjustScreenSize(-1),_.preventDefault();return}if(V==="play"&&(_.code==="Equal"||_.code==="NumpadAdd")){Ke.adjustScreenSize(1),_.preventDefault();return}if(V==="play"&&(_.code==="Enter"||_.code==="NumpadEnter")&&!_.repeat){Qe&&(Ie=Qe,He=rt),_.preventDefault();return}let ee=xm(_,{mode:V,menuActive:Ke.active,consoleOpen:Ne,freeCamActive:l.active,playerDead:Y.level.player.state===Gt});ee!==null&&(Sn=ee,_.preventDefault()),At.keyDown(_.code),(Pm.has(_.code)||jc(_,"keydown"))&&_.preventDefault()}),addEventListener("keyup",_=>{if(qc(_.code)){It();return}n.automap.key(_.code,!1),l.key(_.code,!1),At.keyUp(_.code),!di(_.target)&&jc(_,"keyup")&&_.preventDefault()}),document.addEventListener("visibilitychange",()=>{document.hidden&&It()});let vi=_=>{let ee=e.getBoundingClientRect(),ae=ee.width>0?(_.clientX-ee.left)/ee.width*320:0,Ve=ee.height>0?(_.clientY-ee.top)/ee.height*200:0;return[ae,Ve]};e.addEventListener("mousemove",_=>{if(!Ke.active)return;let[ee,ae]=vi(_);Ke.pointerMove(ee,ae,n.patchOf)}),e.addEventListener("mousedown",async _=>{if(di(document.activeElement)&&document.activeElement.blur(),Z.unlock(),Ke.active){let[ee,ae]=vi(_);Ke.pointerDown(ee,ae,_.button,n.patchOf);return}if(!Ne){if(V==="intermission"||V==="finale"){B=!0;return}if(V==="title"||V==="attract"){Ke.open();return}if(_.button===2&&V==="play"&&Y.level.player.state===Gt){Q=!0,document.pointerLockElement===e&&At.setMouseButton(2,!0);return}if(!(T.isPaused(V,Ke.active)&&!l.active)){if(document.pointerLockElement!==e){try{await e.requestPointerLock({unadjustedMovement:!0})}catch{e.requestPointerLock()}return}T.isPaused(V,Ke.active)||At.setMouseButton(_.button,!0)}}}),addEventListener("mouseup",_=>{At.setMouseButton(_.button,!1)}),e.addEventListener("contextmenu",_=>_.preventDefault()),document.addEventListener("pointerlockchange",()=>{let _=document.pointerLockElement===e,ee=T.handlePointerLockChange(_,{mode:V,menuActive:Ke.active,consoleOpen:Ne},performance.now());(ee.shouldClearInput||!_)&&It(),ee.shouldExitPointerLock&&document.exitPointerLock(),ee.shouldOpenMenu&&Ke.open()}),addEventListener("blur",()=>It()),addEventListener("mousemove",_=>{if(!Ke.active&&document.pointerLockElement===e&&!(Ke.active||Ne)){if(l.active){if(Math.abs(_.movementX)>qs||Math.abs(_.movementY)>qs)return;l.mouse(_.movementX,_.movementY);return}V!=="play"||T.isPaused(V,Ke.active)||re||Y.level.player.state!==Gt&&fe.onMouseMove(_.movementX,_.movementY)}});function pu(){let _=Y.level.player,ee=_.cmd;if(l.active&&(Sn=null),At.buildTicCmd(ee,l.active,0),l.active){fe.clearAccumulators();return}Sn!==null&&(ee.buttons|=vm(Sn),Sn=null);let ae=fe.drainTic(er);At.isStrafeHeld()?ee.sideMove=Math.max(-er,Math.min(er,ee.sideMove-Math.round(ae.angleTurn/4))):ee.angleTurn=Math.max(-32768,Math.min(32767,ee.angleTurn+ae.angleTurn)),ee.forwardMove=Math.max(-er,Math.min(er,ee.forwardMove+ae.forwardMove)),fe.verticalLook?_.pitch=na(_.pitch+ae.pitchDelta):_.pitch=0}function Ao(){return e1(Y.level.sim.sectors,Y.level.map.sectors)}function wo(){Y.geo=Fl(t,Y.level.map,d,O),n.updateGeometry(Y.geo)}let _i=new Set;function sl(_,ee){return r1(Y.level.sim.sectors,g,t,ae=>n.spriteLayerOf(ae),_,ee,Se,ne,(ae,Ve)=>{_i.has(ae)||(_i.add(ae),console.warn(`sprite lump ${Ve} has no atlas layer \u2014 frame will not draw`))})}addEventListener("resize",()=>n.resize());let Kr=0,nr=0,rr=new Float32Array(0),ar=new Uint32Array(0),Yr=_=>{tl.begin();try{To(_)}finally{tl.end(),requestAnimationFrame(Yr)}},wa=!1,To=_=>{let ee=T.isPaused(V,Ke.active);ee!==wa&&(wa=ee,ee?A1():w1());let ae=T.isSimFrozen({mode:V,menuActive:Ke.active,melting:n.isMelting(),devFrozen:re}),Ve=T.clock.beginFrame(_,ae),le=Y.level.player;if(le.message&&(pn(le.message,!1),le.message=""),!T.isPaused(V,Ke.active)&&!n.isMelting()&&He>0&&(He-=Ve),!n.isMelting())for(Kr+=Ve;Kr>=Wr;)Kr-=Wr,Ke.tick();if(ae)if(V==="finale"&&!Ke.active&&!T.isToolbarPaused()&&!n.isMelting()){for(B&&(B=!1,p.advance()),nr+=Ve;nr>=Wr;)nr-=Wr,p.tick();p.consumeWipe()&&n.requestWipe();let ie=p.consumeMusicChange();if(ie&&j(ie)&&ta(ie,!0),p.done){nr=0,se=-1,G();return}}else nr=0;else if(V==="intermission"){for(B&&(B=!1,v.advance());T.clock.hasTic();)T.clock.consumeTic(),v.tick();if(v.done){if(N){let ie=/^E(\d)M/i.exec(Y.level.map.name),ye=ie?parseInt(ie[1],10):1;N=!1,p.start({episode:ye,shareware:E}),V="finale",Ro(),ta(Lf(j),!0)}else ke(z(de,J,le)),V="play";return}}else for(;T.clock.hasTic();){if(V==="title"){if(T.clock.consumeTic(),--D<=0){G();return}continue}if(V==="attract"){if(!X||ve>=X.cmds.length){G();return}let ye=X.cmds[ve++];le.cmd.forwardMove=ye.forwardMove,le.cmd.sideMove=ye.sideMove,le.cmd.angleTurn=ye.angleTurn,le.cmd.buttons=ye.buttons,le.mo&&ea(le.mo),Cc([le]),le.mo&&ea(le.mo),w.tick(le),T.clock.consumeTic();continue}if(re){T.clock.drain();break}if(le.mo&&ea(le.mo),pu(),Cc([le]),le.mo&&ea(le.mo),w.tick(le),n.automap.active?n.automap.tick():le.mo&&Um(le.mo),T.clock.consumeTic(),le.state===Gt&&Q){Q=!1,De();return}let ie=Y.level.exitRequested();if(ie){Ye(ie==="secret"),N=/M8$/.test(Y.level.map.name)&&ie==="normal",T.clock.drain();break}}let Ge=Zd(),at=qd();(V==="play"||V==="attract")&&(Ao()||Ge||at)&&wo();let Xe=le.mo;ea(Xe);let oe=Xe.x/65536,An=le.viewZ/65536,we=Xe.angle/4294967296*Math.PI*2,yi=V==="attract"?0:na(le.pitch),Mo=Math.cos(yi),Eo=Math.sin(yi),jt=[oe,An,Ct(Xe.y/65536)],gn=[Math.cos(we)*Mo,Eo,Ct(Math.sin(we))*Mo],wr=[jt[0]+gn[0],jt[1]+gn[1],jt[2]+gn[2]];if(l.active){!Ke.active&&!Ne&&l.update(Ve/1e3);let ie=l.view();jt=ie.eye,wr=ie.target,gn=eu([wr[0]-jt[0],wr[1]-jt[1],wr[2]-jt[2]])}let xt=b1(n.width,n.height,Un),Pi=n.clipZeroToOne?Vl(xt.tanHalfX,xt.tanHalfY,8,2e4):zl(xt.tanHalfX,xt.tanHalfY,8,2e4),Ai=Yl(Pi,Kl(jt,wr,[0,1,0])),Ta=le.powers[0],Ma=le.powers[5],qr=-1;Ta?qr=Ta>128||Ta&8?32:-1:Ma&&(qr=Ma>128||Ma&8?1:-1);let wn=V==="play"||V==="attract"?g1(le):0,P=Y.level.sim;rr.length!==P.sectors.length&&(rr=new Float32Array(P.sectors.length));for(let ie=0;ie<P.sectors.length;ie++)rr[ie]=P.sectors[ie].lightLevel;if(ar.length!==Y.geo.textures.length){ar=new Uint32Array(Y.geo.textures.length);for(let ie=0;ie<ar.length;ie++)ar[ie]=ie}Y.geo.anims.length&&Pu(Y.geo.anims,Yt(),ar);let I=eu(zm(gn,[0,1,0])),q=zm(I,gn),Le=Vu(jt,gn,I,q,xt.tanHalfX,xt.tanHalfY);n.postProcess?.setCamera(jt,I,q,gn,xt.tanHalfX,xt.tanHalfY,xt.viewOffsetY,xt.viewScaleY);let Te=l.active?-1:Xe.sector?.index??-1,Pe=(V==="play"||V==="attract")&&!n.automap.active&&zu(Le,Y.geo.liquidBounds,P.source.reject,P.sectors.length,Te);if(n.postProcess?.setLiquidVisible?.(Pe),n.pbr?.enabled&&n.setPbrLighting&&(V==="play"||V==="attract")){let ie=mi(c.activePack)?{strandLights:c.activePack.holiday?.wallLights??!0?Y.geo.christmas.wallLights.strandLights:void 0,holidayMonsters:!0}:void 0,ye=Yu(P,le,Y.geo.staticLights,jt,eu(gn),_*.001,x,S,Le,Te,ie);n.setPbrLighting(jt,x,S,ye,_*.001,we,(Xe.sector?.lightLevel??200)/255,le.extraLight)}let{opaqueCount:Ue,fuzzCount:ze}=sl(Xe.x,Xe.y);n.automap.active&&n.automap.prepare(P.lines,Xe,(function*(){for(let ie of P.sectors){let ye=ie.thingList;for(;ye;)Ul(ye)&&(yield ye),ye=ye.snext}})(),xt.vpAspect,le.powers[4]>0,Un,P.source.blockMap.originX,P.source.blockMap.originY);let $e=`${V}:${ue}:${Y.level.map.name}:${M}:${p.stage}:${Zr}`;if($e!==W&&(W!==""&&!re&&n.requestWipe(),W=$e,He=0,V==="play"&&(Qe="")),n.beginFrame(he),n.setViewport(xt.vpX,xt.vpY,xt.vpW,xt.vpH,xt.hudScaleX,xt.hudScaleY,Yt()),n.hudBeginFrame(),V==="play"||V==="attract"){let ie=Sf(Vr);if(n.automap.active)n.drawAutomap();else{ie.bordered&&(n.drawHud(gf(ie,n.patchOf,A),wn),n.setViewRect(ie.x,ie.y,ie.w,ie.h));let ye=ie.bordered?n.width*xt.hudScaleX*(ie.w/320)/Math.max(1,n.height*xt.hudScaleY*(ie.h/200)):xt.vpAspect,Je=xt.tanHalfX,ct=ie.bordered?Je/(ye*1.2):xt.tanHalfY,bn=ie.bordered?Yl(n.clipZeroToOne?Vl(Je,ct,8,2e4):zl(Je,ct,8,2e4),Kl(jt,wr,[0,1,0])):Ai;n.drawWorld(bn,wn,qr,le.extraLight,rr,ar),he||n.drawSky(bn,I,q,gn,Je,ct,Y.geo.skyLayer,wn);let or=mi(c.activePack)&&n.drawChristmasEffects?{wallLights:c.activePack.holiday?.wallLights??!0,outdoorSnow:c.activePack.holiday?.outdoorSnow??!0,retroStyle:c.activePack.holiday?.retroStyle??!1}:null;or&&n.drawChristmasEffects(bn,I,q,_*.001,{...or,phase:"opaque"}),Ue+ze>0&&n.drawSprites(Se,Ue,ze,I,Yt()),or&&n.drawChristmasEffects(bn,I,q,_*.001,{...or,phase:"translucent"});let wi=[];for(let ll of[on,$n]){let Ea=le.psprites[ll],La=Zf(Ea.state);if(La){let Tt=v1(le,Ea,Un,qr);wi.push({name:La,x:Tt.x,y:Tt.y,sid:7,cmapRow:Tt.cmapRow,fuzz:Tt.fuzz,clipBottom:Tt.clipBottom})}}n.drawHud(wi,wn),zc({enabled:pe,mode:V,menuActive:Ke.active,automapActive:n.automap.active,consoleOpen:Ne,freeCamActive:l.active,playerDead:le.state===Gt})&&n.drawHud([gm(ko,ie.x+ie.w/2,ie.y+ie.h/2)],0),ie.bordered&&n.resetViewRect()}if(Un&&n.drawHud(w.build(le,xt.hudScaleX),wn),n.automap.active){let ye=n.automap.hudQuads(n.patchOf,Y.level.map.name,Un);ye.length&&n.drawHud(ye,0)}if(_e&&le.mo){let ye=le.mo,Je=Math.round((ye.angle>>>0)/4294967296*360)%360;n.drawHud(rn(n.patchOf,`X ${ye.x>>16} Y ${ye.y>>16} A ${Je}`,4,4),wn)}if(T.showPauseBanner(V,Ke.active)){let ye=n.patchOf.get("M_PAUSE")?.width??68,Je=ie.bordered?ie.x+(ie.w-ye>>1):320-ye>>1,ct=n.automap.active?4:ie.bordered?ie.y+4:4;n.drawHud([{name:"M_PAUSE",x:Je,y:ct}],0)}}if(V==="intermission"&&n.drawHud(v.draw(n.patchOf),0),V==="title"&&n.drawHud([{name:M,x:0,y:0}],0),V==="finale"&&n.drawHud(p.draw(n.patchOf),0),He>0&&n.drawHud(rn(n.patchOf,Ie,0,0),wn),n.drawHud(Ke.build(n.patchOf),wn),Ne){let ie=[];Ae.forEach((ye,Je)=>ie.push(...rn(n.patchOf,ye,4,4+Je*10))),ie.push(...rn(n.patchOf,`>${Fe}_`,4,4+Ae.length*10)),n.drawHud(ie,0)}n.present(Ve)};G(),requestAnimationFrame(Yr),c.onChange(()=>b()),Vm(e,c,_=>{Pn&&V==="play"&&(Ie=_,He=rt)},{onUserSelect:()=>zr()}),b();let jr=async(_,ee,ae=!0)=>{let Ve=await d1(_,ee,{store:o});return Ve.ok&&ae&&i(),Ve};p1(e,{getInfo:()=>a,loadFile:async _=>jr(await _.arrayBuffer(),_.name,!0),clearPwads:async()=>{await m1(o),i()},resetToShareware:async()=>{await Wl(o),i()}}),globalThis.__game={togglePause(){return T.toggleToolbarPause(performance.now())},setPaused(_){T.setToolbarPause(_,performance.now())},isPaused(){return T.isPaused(V,Ke.active)},getWadInfo(){return a},loadWadBuffer(_,ee,ae=!0){return jr(_,ee,ae)},async resetWad(_=!0){let ee=await Wl(o);return ee&&_&&i(),ee},getRenderPack(){return c.activeId},setRenderPack(_){return c.select(_)},listRenderPacks(){return c.list().map(({id:_,label:ee,description:ae})=>({id:_,label:ee,description:ae}))},renderPackStatus(){return c.status},isChristmasPackActive(){return mi(c.activePack)},getHolidayGreeting(){return f},setHolidayGreeting(_){return f=_?va(_):null,b(),f},isHolidayBannerActive(){return h},isPbrEnabled(){return!!n.pbr?.enabled},isWaterPbrEnabled(){return n.postProcess?n.postProcess.isWaterPbrEnabled():c.activePack.materials?.liquidPbr??!1},registerRenderPack(_){el.register(_)}},te.has("dev")&&(globalThis.__dev={warp(_,ee,ae,Ve,le=0){ke(z(_,J)),V="play",re=!0;let Ge=Y.level.player,at=Ge.mo;if(!at)return;at.x=Math.round(ee*65536),at.y=Math.round(ae*65536),at.angle=Math.round(Ve/360*4294967296)>>>0,Ge.pitch=na(le*Math.PI/180),at.momx=at.momy=at.momz=0;let Xe=Y.level.sectorAt(at.x,at.y);at.z=at.floorZ=Xe.floorHeight,Ge.viewZ=at.z+Ge.viewHeight|0},state(){let _=Y.level.player,ee=_.mo;return{mode:V,map:Y.level.map.name,skill:J,levelTime:Yt(),x:ee?.x??0,y:ee?.y??0,z:ee?.z??0,angle:ee?ee.angle>>>0:0,health:_.health,playerState:_.state,armorPoints:_.armorPoints,armorType:_.armorType,ammo:[..._.ammo],weaponOwned:[..._.weaponOwned],readyWeapon:_.readyWeapon,cards:[..._.cards],killCount:_.killCount,itemCount:_.itemCount,secretCount:_.secretCount,hudMsg:He>0?Ie:"",menuActive:Ke.active,menuId:Ke.currentMenuId,menuTyping:Ke.isTyping(),menuMessage:Ke.currentMessage(),menuSlots:[...Ke.slotLabels()],controls:Ar(),options:Ke.getOptions(),automap:{active:n.automap.active,followMode:n.automap.followMode,grid:n.automap.grid},renderPack:c.activeId,renderPackStatus:c.status,wad:a,crosshairDrawn:zc({enabled:pe,mode:V,menuActive:Ke.active,automapActive:n.automap.active,consoleOpen:Ne,freeCamActive:l.active,playerDead:_.state===Gt})}}})}var nl=`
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
`,tu=`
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
`,B7=`
@group(0) @binding(10) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(11) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(12) var pbrEmiAtlas    : texture_2d_array<f32>;
@group(0) @binding(13) var<storage, read> pbrInfo : array<HdEntry>;
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
@group(0) @binding(15) var pbrAttrSampler : sampler;
@group(0) @binding(16) var pbrNormalSampler : sampler; // always linear+mips: albedo may be nearest (Christmas Retro)
`,nu=(e,t)=>`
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
`,ru=`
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
`,H7=e=>`
${nl}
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
`,Ym=(e,t)=>`
${Mn}
${nl}
${tu}
${nu(e,e)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  ${e?"let dPdx = dpdx(in.worldPos); let dPdy = dpdy(in.worldPos); let normal = normalize(cross(dPdy, dPdx));":""}

  let layer = texTrans[in.layer];
  ${ru}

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
`,jm=(e,t)=>`
${Mn}
${Fa}
${nl}
${tu}
${B7}
${nu(e,!0)}

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let dPdx = dpdx(in.worldPos);
  let dPdy = dpdy(in.worldPos);
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let geoN = cross(dPdy, dPdx);
  ${e?"let normal = normalize(geoN);":""}

  let layer = texTrans[in.layer];
  ${ru}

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
    nSample = textureSampleGrad(pbrNormalAtlas, pbrNormalSampler, pUv, page, pDx, pDy).rgb;
    ormSample = textureSampleGrad(pbrOrmAtlas, pbrAttrSampler, pUv, page, pDx, pDy).rgb;
    if ((u32(pe.info.y) & PBR_FLAG_EMISSIVE) != 0u) {
      emiSample = textureSampleGrad(pbrEmiAtlas, pbrAttrSampler, pUv, page, pDx, pDy).rgb;
    }
  }
  let N = perturbNormalDoom25D(isFlat, geoN, pbr.camPos.xyz - in.worldPos, nSample);
  let rgb = shadeDoomPbr(baseAlbedo, N, in.worldPos, ormSample, emiSample, row, g.paletteRow, g.fixedMap == 1);
  ${e?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(normal, in.viewDepth); o.mval = vec4u(u32(tiled.x * 65535.0), u32(tiled.y * 65535.0), in.surface, 1u); return o;":"return vec4f(rgb, 1.0);"}
}
`,W7=()=>`
${Mn}
${Fa}
${wl}
${nl}
${tu}
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
${nu(!1,!0)}

@fragment
fn fs(in : VsOut) -> @location(0) vec4f {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let layer = texTrans[in.layer];
  ${ru}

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
`,qm=96;function Xm(e,t,n){let r=!!n,a=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:16,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),o=e.createPipelineLayout({bindGroupLayouts:[a]}),i=Ol(r),s=[{arrayStride:i,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"},...r?[{shaderLocation:5,offset:32,format:"float32"}]:[]]}],l=[{arrayStride:i,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}],c=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],u=n?[{format:t,writeMask:0},{format:n,writeMask:0},{format:"rgba16uint",writeMask:0}]:[{format:t,writeMask:0}],f=(Z,j,ne,Se="less",O=!0)=>e.createRenderPipeline({label:Z,layout:o,vertex:{module:j,entryPoint:"vs",buffers:s},fragment:{module:j,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:ne},depthStencil:{format:"depth24plus",depthWriteEnabled:O,depthCompare:Se}}),h=e.createShaderModule({label:"doom-depth-prepass",code:H7(r)}),m=e.createRenderPipeline({label:"doom-depth-prepass",layout:o,vertex:{module:h,entryPoint:"vsDepth",buffers:l},fragment:{module:h,entryPoint:"fsDepth",targets:u},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less",depthBias:2}}),b=e.createShaderModule({label:"doom-classic-opaque",code:Ym(r,!1)}),x=e.createShaderModule({label:"doom-classic-masked",code:Ym(r,!0)}),S=e.createShaderModule({label:"doom-pbr-opaque",code:jm(r,!1)}),d=e.createShaderModule({label:"doom-pbr-masked",code:jm(r,!0)}),g=f("doom-classic-opaque",b,"back"),v=r?f("doom-classic-opaque-eq",b,"back","less-equal",!1):null,p=f("doom-classic-masked",x,"none"),w=f("doom-pbr-opaque",S,"back","less",!0),C=f("doom-pbr-opaque-eq",S,"back","less-equal",!1),R=f("doom-pbr-masked",d,"none"),y=null,A=null;if(!r){let Z=e.createShaderModule({label:"doom-pbr-liquid",code:W7()});y=f("doom-pbr-liquid",Z,"back","less",!0),A=f("doom-pbr-liquid-eq",Z,"back","less-equal",!1)}let E=e.createBuffer({label:"globals",size:qm,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:g,depthPrepassPipeline:m,classicOpaquePipeline:g,classicOpaqueEqPipeline:v,classicMaskedPipeline:p,pbrOpaquePipeline:w,pbrOpaqueEqPipeline:C,pbrLiquidPipeline:y,pbrLiquidEqPipeline:A,pbrMaskedPipeline:R,layout:a,globals:E}}var au=new ArrayBuffer(qm),Z7=new Float32Array(au,0,16),Pa=new DataView(au);function $m(e,t,n,r,a,o,i=!1,s=!1,l=!1,c=!1){Z7.set(n),Pa.setUint32(64,r,!0),Pa.setInt32(68,a,!0),Pa.setFloat32(72,o,!0),Pa.setUint32(76,i?1:0,!0),Pa.setUint32(80,s?1:0,!0),Pa.setUint32(84,l?1:0,!0),Pa.setUint32(88,c?1:0,!0),e.queue.writeBuffer(t.globals,0,au)}var V7=e=>`
${Mn}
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
`,Qm=128;function Jm(e,t,n){let r=e.createShaderModule({label:"doom-sky",code:V7(!!n)}),a=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),o=e.createPipelineLayout({bindGroupLayouts:[a]}),i=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],s=e.createRenderPipeline({label:"doom-sky-poly",layout:o,vertex:{module:r,entryPoint:"vsPoly",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),l=e.createRenderPipeline({label:"doom-sky-bg",layout:o,vertex:{module:r,entryPoint:"vsBg"},fragment:{module:r,entryPoint:"fs",targets:i},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"}}),c=e.createBuffer({label:"sky-globals",size:Qm,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{polyPipeline:s,bgPipeline:l,layout:a,globals:c}}var iu=new ArrayBuffer(Qm),yr=new Float32Array(iu),ou=new Uint32Array(iu);function e5(e,t,n,r,a,o,i,s,l,c,u,f,h,m=!1){yr.set(n,0),yr.set(r,16),yr[19]=o,yr.set(a,20),yr[23]=i,yr[24]=s,yr[25]=l,yr[26]=c,yr[27]=u,ou[28]=f,ou[29]=h,ou[30]=m?1:0,e.queue.writeBuffer(t.globals,0,iu)}var su=(e,t)=>`
${Mn}
${t?Fa:""}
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
@group(0) @binding(15) var pbrNormalSampler : sampler; // always linear+mips: albedo may be nearest (Christmas Retro)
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
`,z7=e=>`
${su(e,!1)}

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
`,K7=e=>`
${su(e,!0)}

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
    nSample = textureSampleGrad(pbrNormalAtlas, pbrNormalSampler, pUv, page, pDx, pDy).rgb;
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
`,Y7=e=>`
${su(e,!1)}

@group(1) @binding(0) var fuzzBg : texture_2d<f32>;

const FUZZ_DY = array<i32, 50>(${t1.join(", ")});
const FUZZ_DARKEN = array<f32, 50>(${n1.join(", ")});

@fragment
fn fs(in : VsOut) -> ${e?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let hd = hdInfo[in.layer];
  // Holiday Spectres have taller billboards than their WAD patch, so only they cut out
  // with the upscaled alpha; every other pack keeps the original WAD silhouette.
  let useHdMask = g.holidayMode != 0u && g.useUpscaled != 0u && hd.info.x >= 0.0;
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
`,pi=24;function t5(e,t,n){let r=!!n,a=e.createShaderModule({label:"doom-sprites",code:z7(r)}),o=e.createShaderModule({label:"doom-sprites-fuzz",code:Y7(r)}),i=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:8,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),s=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),l={arrayStride:pi,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32"}]},c=n?[{format:t},{format:n},{format:"rgba16uint"}]:[{format:t}],u=e.createPipelineLayout({bindGroupLayouts:[i]}),f=e.createRenderPipeline({label:"doom-sprites",layout:u,vertex:{module:a,entryPoint:"vs",buffers:[l]},fragment:{module:a,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),h=e.createRenderPipeline({label:"doom-sprites-fuzz",layout:e.createPipelineLayout({bindGroupLayouts:[i,s]}),vertex:{module:o,entryPoint:"vs",buffers:[l]},fragment:{module:o,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),m=null,b=()=>{if(!m){let S=e.createShaderModule({label:"doom-sprites-pbr",code:K7(r)});m=e.createRenderPipeline({label:"doom-sprites-pbr",layout:u,vertex:{module:S,entryPoint:"vs",buffers:[l]},fragment:{module:S,entryPoint:"fs",targets:c},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}})}return m},x=e.createBuffer({label:"billboard-camera",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:f,getPbrPipeline:b,fuzzPipeline:h,layout:i,fuzzLayout:s,camera:x}}var lu=28.571428571428573;function n5(){let e=495397697,t=()=>(e=Math.imul(e,1103515245)+12345&2147483647,e>>16&255),n=new Int16Array(160);return{y:n,init(){n[0]=-(t()%16);for(let r=1;r<160;r++){let a=n[r-1]+(t()%3-1);a>0?a=0:a===-16&&(a=-15),n[r]=a}},step(){let r=!0;for(let a=0;a<160;a++)if(n[a]<0)n[a]++,r=!1;else if(n[a]<200){let o=n[a]<16?n[a]+1:8;n[a]+o>=200&&(o=200-n[a]),n[a]+=o,r=!1}return r},normalized(r){for(let a=0;a<160;a++){let o=n[a]<=0?0:n[a]/200;r[a]=o>1?1:o}}}}var j7=`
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
`;function r5(e,t){let n=e.createShaderModule({code:j7}),r=e.createRenderPipeline({layout:"auto",vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),a=e.createSampler({magFilter:"linear",minFilter:"linear"}),o=e.createBuffer({size:640,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),i=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new Float32Array(160),l=n5(),c=new Float32Array(1),u=null,f=null,h=null,m=null,b=!1,x=!1,S=0,d=-1;function g(v,p){u?.destroy(),h?.destroy(),u=e.createTexture({size:[v,p],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),f=u.createView(),h=e.createTexture({size:[v,p],format:t,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),m=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:a},{binding:1,resource:f},{binding:2,resource:h.createView()},{binding:3,resource:{buffer:o}},{binding:4,resource:{buffer:i}}]}),x=!1,b=!1}return{melting:()=>x,sceneView:()=>f,sceneTexture:()=>u,resize:g,request(){x||(b=!0,l.init())},capture(v){!b||!u||!h||(v.copyTextureToTexture({texture:u},{texture:h},[u.width,u.height]),b=!1,x=!0,S=0)},present(v,p,w){if(x){S+=Math.min(w,250);let y=!1;for(;S>=lu;)if(S-=lu,l.step()){y=!0;break}l.normalized(s),e.queue.writeBuffer(o,0,s),y&&(x=!1)}let C=x?1:0;C!==d&&(d=C,c[0]=C,e.queue.writeBuffer(i,0,c));let R=v.beginRenderPass({colorAttachments:[{view:p,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});R.setPipeline(r),R.setBindGroup(0,m),R.draw(3),R.end()}}}function a5(e,t){let n=[],r=new Set;for(let a of t.values())for(let o of a.frames)for(let i of o.lump){if(i<0||r.has(i))continue;r.add(i);let s=Na(e.lumpNum(i));n.push({name:e.lumps[i].name,width:s.width,height:s.height,data:s.data,masked:!0,leftOffset:s.leftOffset,topOffset:s.topOffset,category:"sprites"})}return n}var o5="rgba16float",q7={r:0,g:0,b:0,a:0},al="rgba16uint",X7={r:0,g:0,b:0,a:0},$7=new Set(["STBAR","STARMS","STFB0"]);async function i5(e,t,n={}){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let r=await navigator.gpu.requestAdapter();if(!r)throw new Error("no WebGPU adapter");let a=1080,o=r.limits.maxTextureArrayLayers,i=await r.requestDevice({requiredLimits:{maxTextureArrayLayers:o}});i.limits.maxTextureArrayLayers<a&&console.warn(`maxTextureArrayLayers is ${i.limits.maxTextureArrayLayers}; full Ultimate DOOM / retail levels can need up to ${a}.`);let s=P=>{console.error(P);let I=document.createElement("pre");I.style.cssText="position:fixed;top:0;left:0;right:0;margin:0;padding:8px;z-index:99;background:#600;color:#fff;font:12px monospace;white-space:pre-wrap",I.textContent=P,document.body.appendChild(I)};i.lost.then(P=>s(`WebGPU DEVICE LOST: ${P.reason} \u2014 ${P.message}`)),i.addEventListener("uncapturederror",P=>console.error("WebGPU error:",P.error));let l=e.getContext("webgpu"),c=navigator.gpu.getPreferredCanvasFormat();l.configure({device:i,format:c,alphaMode:"opaque"});let u=n.postProcessFactory?o5:void 0,f=n.postProcessFactory?n.postProcessFactory(i,c):null,h=r5(i,c),m=Gm(i,c,u),b=gu(i,t),{paletteTex:x,colormapTex:S}=b,d=x.createView(),g=S.createView(),v=Xm(i,c,u),p=Jm(i,c,u),w=t5(i,c,u),C=Jr(t),R=a5(t,C),y=new Set(k0()),A=pm(i,c,d,g,t,["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...Yf(),...k0(),...fm(),...Wf(),...N1(),...D1(),...pf(),...$c()],u,[...I1(),...hf()],[{name:Vc,img:Sm()},{name:cs,img:Df()},{name:xo,img:sm()}]),E=i.createBuffer({label:"christmas-uniforms",size:Cl,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),Z=new Float32Array(Cl/4),j=i.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),ne=i.createBindGroup({layout:j,entries:[{binding:0,resource:{buffer:E}}]}),Se=i.createPipelineLayout({bindGroupLayouts:[j]}),O=u?[{format:c},{format:u},{format:al}]:[{format:c}],K={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},z={color:{srcFactor:"src-alpha",dstFactor:"one",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},J=u?[{format:c,blend:z},{format:u,writeMask:0},{format:al,writeMask:0}]:[{format:c,blend:z}],ue=u?[{format:c,blend:K},{format:u,writeMask:0},{format:al,writeMask:0}]:[{format:c,blend:K}],be=i.createRenderPipeline({label:"christmas-wire",layout:Se,vertex:{module:i.createShaderModule({label:"christmas-wire",code:Nl(!!u)}),entryPoint:"vs",buffers:[{arrayStride:Nu,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32"},{shaderLocation:3,offset:28,format:"float32"}]}]},fragment:{module:i.createShaderModule({label:"christmas-wire-fs",code:Nl(!!u)}),entryPoint:"fs",targets:O},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),xe=i.createShaderModule({label:"christmas-halo",code:Gu(!!u)}),pe=i.createRenderPipeline({label:"christmas-halo",layout:Se,vertex:{module:xe,entryPoint:"vs",buffers:[{arrayStride:Ru,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:xe,entryPoint:"fs",targets:J},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),fe=i.createShaderModule({label:"christmas-snow",code:Bu(!!u)}),Y=i.createRenderPipeline({label:"christmas-snow",layout:Se,vertex:{module:fe,entryPoint:"vs",buffers:[{arrayStride:Iu,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:fe,entryPoint:"fs",targets:ue},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),ke=i.createSampler({label:"hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4,lodMaxClamp:Ia-1}),V=i.createSampler({label:"pbr-attr-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:1,lodMaxClamp:Ia-1}),T=i.createSampler({label:"hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0});function W(P,I,q,Le,Te){let Pe=i.createTexture({label:P,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return i.queue.writeTexture({texture:Pe,origin:[0,0,0]},new Uint8Array([I,q,Le,Te]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),Pe}let te=W("hd-dummy",0,0,0,0),he=W("pbr-nrm-dummy",128,128,255,255),_e=W("pbr-orm-dummy",255,192,0,255),re=W("pbr-emi-dummy",0,0,0,255),se=i.createBuffer({label:"pbr-uniforms",size:Al,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),M=new Float32Array(Al/4);function D(P,I,q,Le){let Te=Tu(I,q,Ia,Le),Pe=i.createTexture({label:P,size:[I.pageSize,I.pageSize,I.pageCount],mipLevelCount:Ia,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});for(let Ue=0;Ue<Te.length;Ue++)for(let ze=0;ze<Te[Ue].levels.length;ze++){let $e=Te[Ue].levels[ze];i.queue.copyExternalImageToTexture({source:$e},{texture:Pe,origin:[0,0,Ue],mipLevel:ze},[$e.width,$e.height])}return Pe}function X(P,I){let q=i.createBuffer({label:P,size:Math.max(32,I.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(q,0,I),q}let ve=new Map,Ce=new Map,Oe=P=>{let I=ve.get(P);return I||(I=new Ni(P),ve.set(P,I)),I},G=(P,I,q)=>`${P??"wad"}|${I??""}|${q?"n":"l"}`,de=(P,I,q)=>{let Le=G(P,I,q),Te=Ce.get(Le);return Te||(Te={key:Le,baseUrl:P,overlayUrl:I,nearestFilter:q,sharedSet:null,sharedPromise:null},Ce.set(Le,Te)),Te},N=!1,B=!1,Q="off",Ee=null,Me=null,Ye=0,De=new Set,Ne=new Map,Fe=new Map,Ae=P=>{let I=Ne.get(P);return I||(I=new Ri(P),Ne.set(P,I)),I},H=(P,I)=>`${P}|${I??""}`,Ie=(P,I=null)=>{let q=H(P,I),Le=Fe.get(q);return Le||(Le={key:q,baseUrl:P,overlayUrl:I,spriteSet:null,hudSet:null,sharedPromise:null},Fe.set(q,Le)),Le},Qe=!1,He=!1,rt="off",pn=null,yn=null,ln=null,Zr=0,Pn=new Set,Vr=!1,Un=!1,At=0;function Bt(){for(let P of De)P(B,Q)}function Pr(){for(let P of Pn)P(He,rt)}function Ar(P,I){let q=P+R.length,Le=Qr(q);return I&&Le.set(I,P*8),Le}function Aa(P){let I=Me?Ce.get(Me):null,q=I?.sharedSet?.spriteTex??null,Le=I?.nearestFilter?T:ke,Te=(P.worldHdTex??te).createView({dimension:"2d-array"}),Pe=(q??te).createView({dimension:"2d-array"}),Ue=ln?Fe.get(ln)?.spriteSet??null:null,ze=(P.worldPbr?.normalTex??he).createView({dimension:"2d-array"}),$e=(P.worldPbr?.ormTex??_e).createView({dimension:"2d-array"}),ie=(P.worldPbr?.emiTex??re).createView({dimension:"2d-array"}),ye=(Ue?.normalTex??he).createView({dimension:"2d-array"}),Je=(Ue?.ormTex??_e).createView({dimension:"2d-array"}),ct=(Ue?.emiTex??re).createView({dimension:"2d-array"});P.bindGroup=i.createBindGroup({layout:v.layout,entries:[{binding:0,resource:{buffer:v.globals}},{binding:1,resource:d},{binding:2,resource:g},{binding:3,resource:P.atlas.texture.createView()},{binding:4,resource:{buffer:P.atlas.sizes}},{binding:5,resource:{buffer:P.sectorLightBuf}},{binding:6,resource:{buffer:P.texTransBuf}},{binding:7,resource:Te},{binding:8,resource:Le},{binding:9,resource:{buffer:P.worldHdInfoBuf}},{binding:10,resource:ze},{binding:11,resource:$e},{binding:12,resource:ie},{binding:13,resource:{buffer:P.worldPbrInfoBuf}},{binding:14,resource:{buffer:se}},{binding:15,resource:V},{binding:16,resource:ke}]}),P.skyBindGroup=i.createBindGroup({layout:p.layout,entries:[{binding:0,resource:{buffer:p.globals}},{binding:1,resource:d},{binding:2,resource:P.atlas.texture.createView()},{binding:3,resource:{buffer:P.atlas.sizes}},{binding:4,resource:Te},{binding:5,resource:Le},{binding:6,resource:{buffer:P.worldHdInfoBuf}}]}),P.spriteBindGroup=i.createBindGroup({layout:w.layout,entries:[{binding:0,resource:{buffer:v.globals}},{binding:1,resource:d},{binding:2,resource:g},{binding:3,resource:P.atlas.texture.createView()},{binding:4,resource:{buffer:P.atlas.sizes}},{binding:5,resource:{buffer:w.camera}},{binding:6,resource:Pe},{binding:7,resource:Le},{binding:8,resource:{buffer:P.spriteHdInfoBuf}},{binding:9,resource:ye},{binding:10,resource:Je},{binding:11,resource:ct},{binding:12,resource:{buffer:P.spritePbrInfoBuf}},{binding:13,resource:{buffer:se}},{binding:14,resource:V},{binding:15,resource:ke}]})}async function hn(P){if(P.sharedSet)return!0;P.sharedPromise||(P.sharedPromise=(async()=>{let q=P.baseUrl?Oe(P.baseUrl):null,Le=P.overlayUrl?Oe(P.overlayUrl):null,[Te,Pe]=await Promise.all([q?q.loadManifest():Promise.resolve(null),Le?Le.loadManifest():Promise.resolve(null)]);if(q&&!Te||Le&&!Pe)return!1;let Ue=R.map((Je,ct)=>({layer:ct,category:"sprites",name:Je.name})),ze=A.patchNames.map((Je,ct)=>({layer:ct,category:y.has(Je)?"sprites":"hud",name:Je})),[$e,ie]=await Promise.all([ki(R.length,Ue,q,Le),ki(A.patchNames.length,ze,q,Le)]);if(!$e||!ie||$e.loadedCount===0&&ie.loadedCount===0&&($e.matchedCount>0||ie.matchedCount>0))return!1;let ye=!!(Te&&(Object.keys(Te.categories.walls).length>0||Object.keys(Te.categories.flats).length>0)||Pe&&(Object.keys(Pe.categories.walls).length>0||Object.keys(Pe.categories.flats).length>0));return P.sharedSet={key:P.key,spriteTex:$e.loadedCount>0?D("hd-sprites",$e.layout,$e.bitmaps):null,spriteInfo:$e.layout.infoData,hudTex:ie.loadedCount>0?D("hd-hud",ie.layout,ie.bitmaps):null,hudInfo:ie.layout.infoData,hasWorldAssets:ye},!0})());let I=await P.sharedPromise;return I||(P.sharedPromise=null),I}let Po=(P,I,q)=>N&&Ee===P.key&&I===At&&oe===q;function Gn(P){let I=P.sharedSet;Me=P.key,A.setHdAtlas(I.hudTex??te,I.hudInfo),A.setUpscaled(!0,P.nearestFilter),oe&&(oe.spriteHdInfoBuf.destroy(),oe.spriteHdInfoBuf=X("hd-sprite-info",Ar(oe.worldTextures.length,I.spriteInfo)),Aa(oe)),(!B||Q!=="on")&&(B=!0,Q="on",Bt())}async function bi(P,I){let q=oe,Le=P.sharedSet;if(!Le||!Po(P,I,q))return"stale";if(!q)return Gn(P),"ok";if(!Le.hasWorldAssets)return q.worldHdTex?.destroy(),q.worldHdTex=null,q.worldHdKey=P.key,q.worldHdInfoBuf.destroy(),q.worldHdInfoBuf=X("hd-world-info",Qr(q.worldTextures.length)),Gn(P),"ok";let Te=P.baseUrl?Oe(P.baseUrl):null,Pe=P.overlayUrl?Oe(P.overlayUrl):null,Ue=q.worldTextures.map((ie,ye)=>({layer:ye,category:ie.category==="flats"?"flats":"walls",name:ie.name,skyWrapX:ye===q.skyLayer})),ze=await ki(q.worldTextures.length,Ue,Te,Pe);if(!Po(P,I,q))return"stale";if(!ze)return"failed";let $e=ze.loadedCount>0?D("hd-world",ze.layout,ze.bitmaps):null;return q.worldHdTex?.destroy(),q.worldHdInfoBuf.destroy(),q.worldHdTex=$e,q.worldHdKey=P.key,q.worldHdInfoBuf=X("hd-world-info",ze.layout.infoData),Gn(P),"ok"}let zr=new Map,ol=(P,I,q,Le)=>{let Te=zr.get(P);return Te||(Te=Oi(A.patchNames.length,I,q,Le).then(Pe=>!Pe||Pe.matchedCount>0&&Pe.loadedCount===0?null:{key:P,normalTex:Pe.loadedCount>0?D("pbr-hud-nrm",Pe.layout,Pe.normalBitmaps,"#8080ff"):W("pbr-hud-nrm-empty",128,128,255,255),ormTex:Pe.loadedCount>0?D("pbr-hud-orm",Pe.layout,Pe.ormBitmaps,"#ffc000"):W("pbr-hud-orm-empty",255,192,0,255),emiTex:Pe.emissiveCount>0?D("pbr-hud-emi",Pe.layout,Pe.emissiveBitmaps,"#000000"):W("pbr-hud-emi-empty",0,0,0,255),infoData:Pe.layout.infoData}),zr.set(P,Te),Te.then(Pe=>{Pe||zr.delete(P)})),Te};async function xi(P){if(P.spriteSet&&P.hudSet)return!0;P.sharedPromise||(P.sharedPromise=(async()=>{let q=Ae(P.baseUrl),Le=P.overlayUrl?Ae(P.overlayUrl):null,[Te,Pe]=await Promise.all([q.loadManifest(),Le?Le.loadManifest():Promise.resolve(null)]);if(!Te||Le&&!Pe)return!1;let Ue=R.map((ct,bn)=>({layer:bn,category:"sprites",name:ct.name})),ze=[];for(let ct=0;ct<A.patchNames.length;ct++){let bn=A.patchNames[ct],or=y.has(bn);!or&&!$7.has(bn)||ze.push({layer:ct,category:or?"sprites":"hud",name:bn,hudShade:!0})}let $e=!!Pe&&ze.some(ct=>Pe.categories[ct.category]?.[ct.name.toUpperCase()]),ie=`${P.baseUrl}|${$e?P.overlayUrl:""}`,[ye,Je]=await Promise.all([Oi(R.length,Ue,q,Le),ol(ie,ze,q,$e?Le:null)]);return!ye||ye.matchedCount>0&&ye.loadedCount===0||!Je?!1:(P.spriteSet={key:P.key,normalTex:ye.loadedCount>0?D("pbr-spr-nrm",ye.layout,ye.normalBitmaps,"#8080ff"):W("pbr-spr-nrm-empty",128,128,255,255),ormTex:ye.loadedCount>0?D("pbr-spr-orm",ye.layout,ye.ormBitmaps,"#ffc000"):W("pbr-spr-orm-empty",255,192,0,255),emiTex:ye.emissiveCount>0?D("pbr-spr-emi",ye.layout,ye.emissiveBitmaps,"#000000"):W("pbr-spr-emi-empty",0,0,0,255),infoData:ye.layout.infoData},P.hudSet=Je,!0)})());let I=await P.sharedPromise;return I||(P.sharedPromise=null),I}let Ke=(P,I,q)=>Qe&&yn===P.key&&I===At&&oe===q;function Sn(P){ln=P.key;let I=P.hudSet;I&&A.setPbrAtlas(I.normalTex,I.ormTex,I.emiTex,I.infoData),oe&&(oe.spritePbrInfoBuf.destroy(),oe.spritePbrInfoBuf=X("pbr-sprite-info",Ar(oe.worldTextures.length,P.spriteSet?.infoData??null)),Aa(oe)),(!He||rt!=="on")&&(He=!0,rt="on",A.setPbr(!0),Pr())}async function It(P,I){let q=oe;if(!P.spriteSet||!Ke(P,I,q))return"stale";if(!q)return Sn(P),"ok";let Le=Ae(P.baseUrl),Te=P.overlayUrl?Ae(P.overlayUrl):null,Pe=q.worldTextures.map((ye,Je)=>({layer:Je,category:ye.category==="flats"?"flats":"walls",name:ye.name,skyWrapX:Je===q.skyLayer,liquid:ye.category==="flats"&&Gi(ye.name)})),Ue=await Oi(q.worldTextures.length,Pe,Le,Te);if(!Ke(P,I,q))return"stale";if(!Ue||Ue.matchedCount>0&&Ue.loadedCount===0)return"failed";let ze=Ue.loadedCount>0?D("pbr-world-nrm",Ue.layout,Ue.normalBitmaps,"#8080ff"):W("pbr-world-nrm-empty",128,128,255,255),$e=Ue.loadedCount>0?D("pbr-world-orm",Ue.layout,Ue.ormBitmaps,"#ffc000"):W("pbr-world-orm-empty",255,192,0,255),ie=Ue.emissiveCount>0?D("pbr-world-emi",Ue.layout,Ue.emissiveBitmaps,"#000000"):W("pbr-world-emi-empty",0,0,0,255);return q.worldPbr&&(q.worldPbr.normalTex.destroy(),q.worldPbr.ormTex.destroy(),q.worldPbr.emiTex.destroy()),q.worldPbrInfoBuf.destroy(),q.worldPbr={key:P.key,normalTex:ze,ormTex:$e,emiTex:ie},q.worldPbrInfoBuf=X("pbr-world-info",Ue.layout.infoData),Sn(P),"ok"}async function tr(P){let I=++Ye;if(N=P.enabled,!P.enabled)return B=!1,Q="off",A.setUpscaled(!1,!1),Bt(),!1;let q=P.manifestUrl??(P.overlayManifestUrl?null:Tn),Le=P.overlayManifestUrl??null,Te=!!P.nearestFilter,Pe=de(q,Le,Te);if(Ee=Pe.key,B&&Q==="on"&&Me===Pe.key&&(!oe||oe.worldHdKey===Pe.key))return!0;Q="loading",Bt();let Ue=await hn(Pe);if(I!==Ye||!N)return!1;if(!Ue)return B=!1,Q="error",A.setUpscaled(!1,!1),Bt(),!1;if(oe&&oe.worldHdKey===Pe.key)return Gn(Pe),!0;let ze=await bi(Pe,At);return I!==Ye||!N?!1:ze==="failed"?(B=!1,Q="error",A.setUpscaled(!1,!1),Bt(),!1):ze==="ok"}let il={get enabled(){return B},get status(){return Q},get manifest(){let P=Ee?Ce.get(Ee):null,I=P?.overlayUrl??P?.baseUrl??Tn;return ve.get(I)?.manifest??null},setEnabled(P){return tr({enabled:P,manifestUrl:Tn})},setConfig:tr,toggle(){return this.setEnabled(!N)},onChange(P){return De.add(P),()=>{De.delete(P)}}},vi={get enabled(){return He},get status(){return rt},get activeManifestUrl(){return pn},get manifest(){return pn?Ae(pn).manifest:null},async setConfig(P){let I=++Zr;if(Qe=P.enabled,!P.enabled)return He=!1,rt="off",A.setPbr(!1),Pr(),!0;let q=P.manifestUrl??Da,Le=P.overlayManifestUrl??null,Te=Ie(q,Le);if(pn=q,yn=Te.key,He&&rt==="on"&&ln===Te.key&&(!oe||oe.worldPbr?.key===Te.key))return!0;rt="loading",Pr();let Pe=await xi(Te);if(I!==Zr||!Qe)return!1;if(!Pe)return He=!1,rt="error",A.setPbr(!1),Pr(),!1;if(oe&&oe.worldPbr?.key===Te.key)return Sn(Te),!0;let Ue=await It(Te,At);return I!==Zr||!Qe?!1:Ue==="failed"?(He=!1,rt="error",A.setPbr(!1),Pr(),!1):Ue==="ok"},onChange(P){return Pn.add(P),()=>{Pn.delete(P)}}},Ao=i.createBuffer({label:"sprite-instances",size:1024*pi,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),wo=new ArrayBuffer(16),_i=new Float32Array(wo,0,3),sl=new Uint32Array(wo,12,1),Kr=null,nr=null,rr=null,ar=null,Yr=null,wa=null,To=null,jr=null,_=null,ee=null,ae=0,Ve=0,le=0,Ge=0,at=1,Xe=1,oe=null,An=null,we=null,yi=!0;function Mo(){let P=Math.min(window.devicePixelRatio,2);if(ae=e.width=Math.max(1,Math.floor(e.clientWidth*P)),Ve=e.height=Math.max(1,Math.floor(e.clientHeight*P)),Kr?.destroy(),Kr=i.createTexture({size:[ae,Ve],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),nr=Kr.createView(),rr?.destroy(),rr=i.createTexture({label:"fuzz-bg",size:[ae,Ve],format:c,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),ar=i.createBindGroup({layout:w.fuzzLayout,entries:[{binding:0,resource:rr.createView()}]}),h.resize(ae,Ve),f){Yr?.destroy(),wa?.destroy(),To?.destroy();let I=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;Yr=i.createTexture({size:[ae,Ve],format:c,usage:I|GPUTextureUsage.COPY_SRC}),wa=i.createTexture({size:[ae,Ve],format:o5,usage:I}),To=i.createTexture({size:[ae,Ve],format:al,usage:I}),jr=Yr.createView(),_=wa.createView(),ee=To.createView(),f.setInputs(jr,_,ee)}}function Eo(P,I){if(I.byteLength===0)return null;let q=i.createBuffer({label:P,size:I.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});return i.queue.writeBuffer(q,0,I),q}function jt(P,I){P.christmasWireVbo=Eo("christmas-wire-vbo",I.wallLights.wireVertices),P.christmasWireCount=I.wallLights.wireVertexCount,P.christmasHaloVbo=Eo("christmas-halo-vbo",I.wallLights.haloInstances),P.christmasHaloCount=I.wallLights.haloCount,P.christmasSnowVbo=Eo("christmas-snow-vbo",I.snow.instances),P.christmasSnowCount=I.snow.count}function gn(P,I){At++,oe&&(oe.atlas.texture.destroy(),oe.atlas.sizes.destroy(),oe.vbo.destroy(),oe.skyVbo.destroy(),oe.sectorLightBuf.destroy(),oe.texTransBuf.destroy(),oe.worldHdTex?.destroy(),oe.worldHdInfoBuf.destroy(),oe.spriteHdInfoBuf.destroy(),oe.worldPbr&&(oe.worldPbr.normalTex.destroy(),oe.worldPbr.ormTex.destroy(),oe.worldPbr.emiTex.destroy()),oe.worldPbrInfoBuf.destroy(),oe.spritePbrInfoBuf.destroy(),oe.christmasWireVbo?.destroy(),oe.christmasHaloVbo?.destroy(),oe.christmasSnowVbo?.destroy());let q=new Map;for(let Tt=0;Tt<R.length;Tt++)q.set(R[Tt].name,P.textures.length+Tt);let Le=vu(i,[...P.textures,...R]),Te=Math.max(16,Math.ceil(P.vertices.byteLength*1.5)),Pe=i.createBuffer({label:"level",size:Te,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});P.vertices.byteLength>0&&i.queue.writeBuffer(Pe,0,P.vertices);let Ue=Math.max(16,Math.ceil(P.skyVertices.byteLength*1.5)),ze=i.createBuffer({label:"level-sky",size:Ue,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});P.skyVertices.byteLength>0&&i.queue.writeBuffer(ze,0,P.skyVertices);let $e=i.createBuffer({label:"sector-light",size:Math.max(16,I*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),ie=new Uint32Array(P.textures.length);for(let Tt=0;Tt<ie.length;Tt++)ie[Tt]=Tt;let ye=i.createBuffer({label:"tex-translation",size:Math.max(16,ie.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});i.queue.writeBuffer(ye,0,ie);let Je=Me?Ce.get(Me)??null:null,ct=X("hd-world-info",Qr(P.textures.length)),bn=X("hd-sprite-info",Ar(P.textures.length,Je?.sharedSet?.spriteInfo??null)),or=ln?Fe.get(ln)?.spriteSet?.infoData??null:null,wi=X("pbr-world-info",Qr(P.textures.length)),ll=X("pbr-sprite-info",Ar(P.textures.length,or));oe={atlas:Le,vbo:Pe,vboCapacity:Te,count:P.count,opaqueCount:P.opaqueCount,liquidCount:P.liquidCount,maskedCount:P.maskedCount,skyVbo:ze,skyVboCapacity:Ue,skyCount:P.skyCount,sectorLightBuf:$e,texTransBuf:ye,bindGroup:null,skyBindGroup:null,spriteBindGroup:null,spriteLayer:q,worldTextures:P.textures,skyLayer:P.skyLayer,worldHdKey:null,worldHdTex:null,worldHdInfoBuf:ct,spriteHdInfoBuf:bn,worldPbr:null,worldPbrInfoBuf:wi,spritePbrInfoBuf:ll,christmasWireVbo:null,christmasWireCount:0,christmasHaloVbo:null,christmasHaloCount:0,christmasSnowVbo:null,christmasSnowCount:0,christmasPending:P},Aa(oe);let Ea=Ee?Ce.get(Ee)??null:null;if(N&&Ea){let Tt=At;hn(Ea).then(cl=>{cl&&bi(Ea,Tt)})}let La=yn?Fe.get(yn)??null:null;if(Qe&&La){let Tt=At;xi(La).then(cl=>{cl&&It(La,Tt)})}console.log(`${P.count/3} tris, ${Le.layerCount} layers, ${$a().length} thinkers`)}function wr(P){oe&&(P.vertices.byteLength>oe.vboCapacity&&(oe.vboCapacity=Math.max(16,Math.ceil(P.vertices.byteLength*1.5)),oe.vbo.destroy(),oe.vbo=i.createBuffer({label:"level",size:oe.vboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),P.vertices.byteLength>0&&i.queue.writeBuffer(oe.vbo,0,P.vertices),oe.count=P.count,oe.opaqueCount=P.opaqueCount,oe.liquidCount=P.liquidCount,oe.maskedCount=P.maskedCount,P.skyVertices.byteLength>oe.skyVboCapacity&&(oe.skyVboCapacity=Math.max(16,Math.ceil(P.skyVertices.byteLength*1.5)),oe.skyVbo.destroy(),oe.skyVbo=i.createBuffer({label:"level-sky",size:oe.skyVboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),P.skyVertices.byteLength>0&&i.queue.writeBuffer(oe.skyVbo,0,P.skyVertices),oe.skyCount=P.skyCount)}let xt={get active(){return m.active},get followMode(){return m.followMode},get grid(){return m.grid},toggle:()=>m.toggle(),stop:()=>m.stop(),resetLevel:()=>m.resetLevel(),setFollowMode:P=>m.setFollowMode(P),setGrid:P=>m.setGrid(P),key:(P,I,q)=>m.key(P,I,q),clearHeldKeys:()=>m.clearHeldKeys(),tick:()=>m.tick(),cheatCycle:()=>m.cheatCycle(),consumeMessage:()=>m.consumeMessage(),prepare:(P,I,q,Le,Te,Pe,Ue,ze)=>m.prepare(P,I,q,Le,Te,Pe,Ue,ze),hudQuads:(P,I,q)=>m.hudQuads(P,I,q)};Mo();let Pi=0,Ai=0,Ta=ae,Ma=Ve,qr=1,wn=1;return{clipZeroToOne:!0,patchOf:A.patchOf,get width(){return ae},get height(){return Ve},automap:xt,postProcess:f??void 0,upscaled:il,pbr:vi,setPbrLighting(P,I,q,Le,Te,Pe=0,Ue=.8,ze=0){if(!He){A.setPbr(!1);return}M[0]=P[0],M[1]=P[1],M[2]=P[2],M[3]=1;let $e=Math.min(Le,Ht);M[4]=$e,M[5]=Te,M[6]=1,M[7]=0;for(let ie=0;ie<$e;ie++){let ye=ie*4,Je=8+ye;M[Je]=I[ye],M[Je+1]=I[ye+1],M[Je+2]=I[ye+2];let ct=Math.max(I[ye+3],1);M[Je+3]=1/(ct*ct)}$e>0&&M.set(q.subarray(0,$e*4),8+Ht*4),i.queue.writeBuffer(se,0,M),A.setPbr(!0,Pe,Ue,ze,Te)},setChristmasMode(P,I=!1){Vr=P,Un=I},setHolidayBanner(P,I=!1){A.setHolidayBanner(P,I)},drawChristmasEffects(P,I,q,Le,Te){if(!oe||!we)return;let Pe=Te?.wallLights??!0,Ue=Te?.outdoorSnow??!0,ze=Te?.retroStyle??Un,$e=Te?.phase!=="translucent",ie=Te?.phase!=="opaque";!Pe&&!Ue||(oe.christmasPending&&(jt(oe,oe.christmasPending.christmas),oe.christmasPending=null),Z.set(P,0),Z[16]=I[0],Z[17]=I[1],Z[18]=I[2],Z[19]=0,Z[20]=q[0],Z[21]=q[1],Z[22]=q[2],Z[23]=0,Z[24]=Le,Z[25]=ze?1:0,Z[26]=0,Z[27]=0,i.queue.writeBuffer(E,0,Z),we.setViewport(le,Ge,at,Xe,0,1),we.setBindGroup(0,ne),$e&&Pe&&oe.christmasWireVbo&&oe.christmasWireCount>0&&(we.setPipeline(be),we.setVertexBuffer(0,oe.christmasWireVbo),we.draw(oe.christmasWireCount)),ie&&Pe&&oe.christmasHaloVbo&&oe.christmasHaloCount>0&&(we.setPipeline(pe),we.setVertexBuffer(0,oe.christmasHaloVbo),we.draw(6,oe.christmasHaloCount)),ie&&Ue&&oe.christmasSnowVbo&&oe.christmasSnowCount>0&&(we.setPipeline(Y),we.setVertexBuffer(0,oe.christmasSnowVbo),we.draw(6,oe.christmasSnowCount)))},spriteLayerOf:P=>oe?.spriteLayer.get(P),resize:Mo,setLevel:gn,updateGeometry:wr,setGamma:P=>b.setGamma(P),setViewRect(P,I,q,Le){if(!we||ae<=0||Ve<=0)return;let Te=ae*qr,Pe=Ve*wn,Ue=(ae-Te)*.5,ze=(Ve-Pe)*.5,$e=Math.max(0,Math.min(ae-1,Math.round(Ue+P/320*Te))),ie=Math.max(0,Math.min(Ve-1,Math.round(ze+I/200*Pe))),ye=Math.max($e+1,Math.min(ae,Math.round(Ue+(P+q)/320*Te))),Je=Math.max(ie+1,Math.min(Ve,Math.round(ze+(I+Le)/200*Pe)));le=$e,Ge=ie,at=ye-$e,Xe=Je-ie,we.setViewport(le,Ge,at,Xe,0,1),we.setScissorRect(le,Ge,at,Xe)},resetViewRect(){!we||ae<=0||Ve<=0||(le=Pi,Ge=Ai,at=Ta,Xe=Ma,we.setViewport(0,0,ae,Ve,0,1),we.setScissorRect(0,0,ae,Ve))},isMelting:()=>h.melting(),requestWipe:()=>h.request(),beginFrame(P){An=i.createCommandEncoder(),h.capture(An);let I=P?{r:1,g:0,b:1,a:1}:{r:0,g:0,b:0,a:1},q=f?[{view:jr,clearValue:I,loadOp:"clear",storeOp:"store"},{view:_,clearValue:q7,loadOp:"clear",storeOp:"store"},{view:ee,clearValue:X7,loadOp:"clear",storeOp:"store"}]:[{view:h.sceneView(),clearValue:I,loadOp:"clear",storeOp:"store"}];we=An.beginRenderPass({colorAttachments:q,depthStencilAttachment:{view:nr,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}})},setViewport(P,I,q,Le,Te,Pe,Ue){le=P,Ge=I,at=q,Xe=Le,Pi=P,Ai=I,Ta=q,Ma=Le,qr=Te,wn=Pe,A.setGlobals(Te,Pe,Ue)},hudBeginFrame:()=>A.beginFrame(),drawSky(P,I,q,Le,Te,Pe,Ue,ze){e5(i,p,P,I,Le,Te,Pe,le,Ge,at,Xe,Ue,ze,B),we.setViewport(le,Ge,at,Xe,0,1),we.setBindGroup(0,oe.skyBindGroup),oe.skyCount>0&&(we.setPipeline(p.polyPipeline),we.setVertexBuffer(0,oe.skyVbo),we.draw(oe.skyCount)),we.setPipeline(p.bgPipeline),we.draw(3)},drawWorld(P,I,q,Le,Te,Pe){let Ue=!!f?.isWaterPbrEnabled();$m(i,v,P,I,q,Le,B,He,Ue,Vr),i.queue.writeBuffer(oe.sectorLightBuf,0,Te),i.queue.writeBuffer(oe.texTransBuf,0,Pe),we.setViewport(le,Ge,at,Xe,0,1),we.setBindGroup(0,oe.bindGroup),we.setVertexBuffer(0,oe.vbo);let{opaqueCount:ze,liquidCount:$e,maskedCount:ie}=oe,ye=ze+$e;if(!He)ye>0&&(we.setPipeline(v.classicOpaquePipeline),we.draw(ye,1,0,0)),ie>0&&(we.setPipeline(v.classicMaskedPipeline),we.draw(ie,1,ye,0));else{let Je=yi&&ye>0;Je&&(we.setPipeline(v.depthPrepassPipeline),we.draw(ye,1,0,0));let ct=Je?v.pbrOpaqueEqPipeline:v.pbrOpaquePipeline;f?Ue?(ze>0&&(we.setPipeline(ct),we.draw(ze,1,0,0)),$e>0&&(we.setPipeline(Je&&v.classicOpaqueEqPipeline?v.classicOpaqueEqPipeline:v.classicOpaquePipeline),we.draw($e,1,ze,0))):ye>0&&(we.setPipeline(ct),we.draw(ye,1,0,0)):(ze>0&&(we.setPipeline(ct),we.draw(ze,1,0,0)),$e>0&&v.pbrLiquidPipeline&&(we.setPipeline(Je&&v.pbrLiquidEqPipeline?v.pbrLiquidEqPipeline:v.pbrLiquidPipeline),we.draw($e,1,ze,0))),ie>0&&(we.setPipeline(v.pbrMaskedPipeline),we.draw(ie,1,ye,0))}},drawSprites(P,I,q,Le,Te){let Pe=I+q;if(!(Pe<=0)&&(_i.set(Le,0),sl[0]=Te>>>0,i.queue.writeBuffer(w.camera,0,wo),i.queue.writeBuffer(Ao,0,P,0,Pe*(pi/4)),we.setViewport(le,Ge,at,Xe,0,1),I>0&&(we.setPipeline(He?w.getPbrPipeline():w.pipeline),we.setBindGroup(0,oe.spriteBindGroup),we.setVertexBuffer(0,Ao),we.draw(6,I)),q>0)){we.end();let Ue=f?Yr:h.sceneTexture();An.copyTextureToTexture({texture:Ue},{texture:rr},[ae,Ve]);let ze=f?[{view:jr,loadOp:"load",storeOp:"store"},{view:_,loadOp:"load",storeOp:"store"},{view:ee,loadOp:"load",storeOp:"store"}]:[{view:h.sceneView(),loadOp:"load",storeOp:"store"}];we=An.beginRenderPass({colorAttachments:ze,depthStencilAttachment:{view:nr,depthLoadOp:"load",depthStoreOp:"store"}}),we.setViewport(le,Ge,at,Xe,0,1),we.setPipeline(w.fuzzPipeline),we.setBindGroup(0,oe.spriteBindGroup),we.setBindGroup(1,ar),we.setVertexBuffer(0,Ao,I*pi),we.draw(6,q)}},drawAutomap:()=>{we.setViewport(le,Ge,at,Xe,0,1),m.draw(we)},drawHud:(P,I)=>{we.setViewport(0,0,ae,Ve,0,1),A.draw(we,P,I)},present(P){we.end(),f&&f.render(An,h.sceneView(),ae,Ve,P),h.present(An,l.getCurrentTexture().createView(),P),i.queue.submit([An.finish()]),we=null,An=null}}}var s5={name:"none",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    return iColor0(fragCoord / U.iResolution.xy);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    c = texture2D(iChannel0, fc / iResolution.xy);
  }`},l5={name:"normals",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    return vec4f(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    c = vec4(normalize(iNormal0(uv)) * 0.5 + 0.5, 1.0);
  }`},c5={name:"depth",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let z = pow(iDepth01(fragCoord / U.iResolution.xy), 0.25);
    return vec4f(vec3f(1.0 - z), 1.0); // near = white, far = black
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    float z = pow(iDepth01(fc / iResolution.xy), 0.25);
    c = vec4(vec3(1.0 - z), 1.0);
  }`},u5={name:"uvs",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
    let uv = fragCoord / U.iResolution.xy;
    let suv = iUV0(uv);
    let g = 1.0 - smoothstep(0.0, 0.02, min(fract(suv.x), fract(suv.y)));  // grid lines
    return vec4f(max(vec3f(suv, 0.0), vec3f(g)), 1.0);
  }`,glsl:`void mainImage(out vec4 c, in vec2 fc) {
    vec2 uv = fc / iResolution.xy;
    vec2 suv = iUV0(uv);
    float g = 1.0 - smoothstep(0.0, 0.02, min(fract(suv.x), fract(suv.y)));
    c = vec4(max(vec3(suv, 0.0), vec3(g)), 1.0);
  }`},f5={name:"outline",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},d5={name:"depth of field",scope:"screen",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`},m5={name:"Sketch",scope:"surface",author:"Claude",wgsl:`fn mainImage(fragCoord: vec2f) -> vec4f {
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
  }`};var p5={name:"blueprint",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},h5={name:"crt",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},S5={name:"vhs",scope:"screen",author:"Claude",license:"MIT",wgsl:`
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
}`},g5={name:"halftone",scope:"surface",author:"Claude",license:"MIT",wgsl:`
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
}`},b5={name:"grayscale",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let l = dot(iColor0(fragCoord / U.iResolution.xy).rgb, vec3f(0.299, 0.587, 0.114));
  return vec4f(vec3f(pow(l, 0.8)), 1.0);                                  // whites wash out
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float l = dot(texture2D(iChannel0, fc / iResolution.xy).rgb, vec3(0.299, 0.587, 0.114));
  col = vec4(vec3(pow(l, 0.8)), 1.0);
}`},x5={name:"posterize",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let n = 5.0;
  return vec4f(floor(iColor0(fragCoord / U.iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float n = 5.0;
  col = vec4(floor(texture2D(iChannel0, fc / iResolution.xy).rgb * n + 0.5) / n, 1.0);
}`},v5={name:"pixelate",scope:"surface",author:"Claude",license:"MIT",wgsl:`
fn mainImage(fragCoord: vec2f) -> vec4f {
  let px = 6.0;
  return vec4f(iColor0((floor(fragCoord / px) + 0.5) * px / U.iResolution.xy).rgb, 1.0);
}`,glsl:`
void mainImage(out vec4 col, in vec2 fc) {
  float px = 6.0;
  col = vec4(texture2D(iChannel0, (floor(fc / px) + 0.5) * px / iResolution.xy).rgb, 1.0);
}`};var _5={name:"MattiasCRT",scope:"screen",author:"Mattias",authorUrl:"https://www.shadertoy.com/user/Mattias",src:"https://www.shadertoy.com/view/Ms23DR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var y5={name:"Distorted TV",scope:"screen",author:"ehj1",authorUrl:"https://www.shadertoy.com/user/ehj1",src:"https://www.shadertoy.com/view/ldXGW4",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var P5={name:"VCR distortion",scope:"screen",author:"ryk",authorUrl:"https://www.shadertoy.com/user/ryk",src:"https://www.shadertoy.com/view/ldjGzV",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var A5={name:"Old TV effect",scope:"screen",author:"mackycheese21",authorUrl:"https://www.shadertoy.com/user/mackycheese21",src:"https://www.shadertoy.com/view/XldcDf",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var w5={name:"glitch2",scope:"screen",author:"Coolok",authorUrl:"https://www.shadertoy.com/user/Coolok",src:"https://www.shadertoy.com/view/4dXBW2",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var T5={name:"There's a bug in the TV",scope:"screen",author:"thiagoborn",authorUrl:"https://www.shadertoy.com/user/thiagoborn",src:"https://www.shadertoy.com/view/WsBGRW",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var M5={name:"LED Display",scope:"screen",author:"CloneDeath",authorUrl:"https://www.shadertoy.com/user/CloneDeath",src:"https://www.shadertoy.com/view/lsSSD1",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var E5={name:"Gameboy Classic",scope:"screen",author:"jilski",authorUrl:"https://www.shadertoy.com/user/jilski",src:"https://www.shadertoy.com/view/MdyfDR",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var L5={name:"CMYK Halftone",scope:"screen",author:"tsone",authorUrl:"https://www.shadertoy.com/user/tsone",src:"https://www.shadertoy.com/view/Mdf3Dn",license:"CC-BY-NC-SA",licenseUrl:"http://creativecommons.org/licenses/by-nc-sa/3.0/deed.en_US",wgsl:`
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
}`};var C5=`
    0x3Cu,0x66u,0x6Eu,0x76u,0x66u,0x66u,0x3Cu,0x00u,
    0x18u,0x38u,0x18u,0x18u,0x18u,0x18u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x0Cu,0x18u,0x30u,0x7Eu,0x00u,
    0x3Cu,0x66u,0x06u,0x1Cu,0x06u,0x66u,0x3Cu,0x00u,
    0x0Cu,0x1Cu,0x3Cu,0x6Cu,0x7Eu,0x0Cu,0x0Cu,0x00u,
    0x7Eu,0x60u,0x7Cu,0x06u,0x06u,0x66u,0x3Cu,0x00u,
    0x1Cu,0x30u,0x60u,0x7Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x7Eu,0x06u,0x0Cu,0x18u,0x30u,0x30u,0x30u,0x00u,
    0x3Cu,0x66u,0x66u,0x3Cu,0x66u,0x66u,0x3Cu,0x00u,
    0x3Cu,0x66u,0x66u,0x3Eu,0x06u,0x0Cu,0x38u,0x00u`,N5={name:"matrix",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
fn mHash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn mLuma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
fn mGlyphBit(g: i32, gx: i32, gy: i32) -> f32 {
  var rows = array<u32, 80>(${C5});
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
  uint rows[80] = uint[80](${C5});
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
}`};var k5={name:"crosshatch",scope:"surface",defaultOnOverlay:!1,author:"thespite (Jaume Sanchez Elias)",authorUrl:"https://spite.github.io/sketch/",src:"https://github.com/spite/sketch/tree/master/cross-hatch-viii",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var R5={name:"chtest",scope:"surface",author:"Claude",hidden:!0,wgsl:`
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
}`};var I5={name:"Sprite ID",scope:"surface",author:"Claude",wgsl:`fn sidTint(id: f32) -> vec3f {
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
  }`};var D5={name:"Surface ID",scope:"surface",author:"Claude",wgsl:`fn surfTint(kind: f32) -> vec3f {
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
  }`};var O5={name:"materials",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`${x0}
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
}`,glsl:`${v0}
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
}`};var F5={name:"chrome",scope:"surface",defaultOnOverlay:!1,author:"Claude",src:"https://github.com/spite/sketch",license:"MIT",licenseUrl:"https://github.com/spite/sketch/blob/master/LICENSE",wgsl:`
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
}`};var U5={name:"SSAO",scope:"surface",defaultOnOverlay:!1,author:"Claude",wgsl:`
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
}`};var G5={name:"1-bit",scope:"surface",author:"Claude",wgsl:`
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
}`};var yo=[s5,l5,c5,u5,f5,d5,m5,p5,h5,S5,g5,b5,x5,v5,_5,y5,P5,A5,w5,T5,M5,E5,L5,N5,k5,I5,D5,O5,F5,U5,G5,R5];var Q7=["noiseRGBA","noiseValue","blueNoise","crosshatch"],H5=Q7.length,qe=1024;function J7(e){let t=e>>>0;return()=>{t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}var B5=e=>e*e*(3-2*e);function eg(e){let t=new Uint8Array(qe*qe*4);for(let n=0;n<t.length;n++)t[n]=e()*256|0;return t}function tg(e){let n=new Float32Array(16384);for(let o=0;o<n.length;o++)n[o]=e();let r=new Uint8Array(qe*qe*4),a=128/qe;for(let o=0;o<qe;o++)for(let i=0;i<qe;i++){let s=i*a,l=o*a,c=Math.floor(s)%128,u=Math.floor(l)%128,f=(c+1)%128,h=(u+1)%128,m=B5(s-Math.floor(s)),b=B5(l-Math.floor(l)),x=n[u*128+c],S=n[u*128+f],d=n[h*128+c],g=n[h*128+f],p=((x*(1-m)+S*m)*(1-b)+(d*(1-m)+g*m)*b)*255|0,w=(o*qe+i)*4;r[w]=p,r[w+1]=p,r[w+2]=p,r[w+3]=255}return r}function ng(e){let t=new Float32Array(qe*qe);for(let s=0;s<t.length;s++)t[s]=e();let n=3,r=1/(2*n+1),a=new Float32Array(qe*qe),o=new Float32Array(qe*qe);for(let s=0;s<qe;s++){let l=0;for(let c=-n;c<=n;c++)l+=t[s*qe+(c+qe)%qe];for(let c=0;c<qe;c++)a[s*qe+c]=l*r,l+=t[s*qe+(c+n+1)%qe]-t[s*qe+(c-n+qe)%qe]}for(let s=0;s<qe;s++){let l=0;for(let c=-n;c<=n;c++)l+=a[(c+qe)%qe*qe+s];for(let c=0;c<qe;c++)o[c*qe+s]=l*r,l+=a[(c+n+1)%qe*qe+s]-a[(c-n+qe)%qe*qe+s]}let i=new Uint8Array(qe*qe*4);for(let s=0;s<qe*qe;s++){let l=t[s]-o[s]+.5;l=l<0?0:l>1?1:l;let c=l*255|0,u=s*4;i[u]=c,i[u+1]=c,i[u+2]=c,i[u+3]=255}return i}function rg(){let n=[{c:Math.cos(.785398),s:Math.sin(.785398),sp:8,th:1.3,t:.85},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:8,th:1.3,t:.6},{c:Math.cos(.785398),s:Math.sin(.785398),sp:4,th:1,t:.4},{c:Math.cos(2.356194),s:Math.sin(2.356194),sp:4,th:1,t:.2}],r=new Uint8Array(qe*qe*4);for(let a=0;a<qe;a++)for(let o=0;o<qe;o++){let i=0;for(let c of n){let u=(o*c.c+a*c.s)%c.sp;u<0&&(u+=c.sp),u<c.th&&(i=Math.max(i,c.t))}let s=i*255|0,l=(a*qe+o)*4;r[l]=s,r[l+1]=s,r[l+2]=s,r[l+3]=255}return r}function W5(){let e=J7(2654435769);return[eg(e),tg(e),ng(e),rg()]}function Z5(e,t){let n=[e],r=e,a=t;for(;a>1;){let o=a>>1,i=new Uint8Array(o*o*4);for(let s=0;s<o;s++)for(let l=0;l<o;l++){let c=(s*o+l)*4;for(let u=0;u<4;u++){let f=r[(2*s*a+2*l)*4+u],h=r[(2*s*a+2*l+1)*4+u],m=r[((2*s+1)*a+2*l)*4+u],b=r[((2*s+1)*a+2*l+1)*4+u];i[c+u]=f+h+m+b+2>>2}}n.push(i),r=i,a=o}return n}var ag={mips:"2d",layers:"array",faces:"cube",slices:"3d"};function cu(e){let t=[],n=[],r=[];e.split(`
`).forEach((o,i)=>{let s=o.match(/^\s*\/\/ ?(.*?)\s*$/);s&&r.push({text:s[1],line:i+1})});let a=o=>{let i=o.match(/^\[(.*)\]$/);return i?i[1].split(",").map(s=>s.trim()).filter(Boolean):null};for(let o=0;o<r.length;o++){let i=r[o].text.match(/^iChannel(\d+):\s*(.*)$/);if(!i)continue;let s=Number(i[1]),l=i[2].trim(),c=r[o].line;if(s===0){n.push({line:c,message:"iChannel0 is the scene colour; user channels start at iChannel1"});continue}if(l&&!l.startsWith("#")){t.push({index:s,kind:"2d",urls:[l.replace(/\s+#.*$/,"")],explicitMips:!1,line:c});continue}let u=o+1<r.length?r[o+1].text.match(/^\s+(mips|layers|faces|slices):\s*(.*)$/):null;if(!u){n.push({line:c,message:`iChannel${s}: expected a url, or mips/layers/faces/slices`});continue}let f=ag[u[1]],h=u[1]==="mips",m=[],b=a(u[2].trim());if(b)m=b,o+=1;else for(o+=1;o+1<r.length&&/^\s+-\s+/.test(r[o+1].text);)m.push(r[o+1].text.replace(/^\s+-\s+/,"").replace(/\s+#.*$/,"").trim()),o+=1;if(m.length===0){n.push({line:c,message:`iChannel${s}: ${u[1]} list is empty`});continue}if(f==="cube"&&m.length!==6){n.push({line:c,message:`iChannel${s}: a cube map needs exactly 6 faces, got ${m.length}`});continue}t.push({index:s,kind:f,urls:m,explicitMips:h,line:c})}return{specs:t,errors:n}}async function og(e){let n=new OffscreenCanvas(e.width,e.height).getContext("2d");n.drawImage(e,0,0);let r=n.getImageData(0,0,e.width,e.height).data;return new Uint8Array(r.buffer.slice(0))}async function uu(e){let t=await Promise.all(e.urls.map(async o=>{let i;try{i=await fetch(o)}catch{throw new Error(`iChannel${e.index}: cannot fetch ${o}`)}if(!i.ok)throw new Error(`iChannel${e.index}: ${o} -> HTTP ${i.status}`);try{return await createImageBitmap(await i.blob())}catch{throw new Error(`iChannel${e.index}: ${o} is not a decodable image`)}})),n=t[0].width,r=t[0].height;if(e.kind==="cube"&&n!==r)throw new Error(`iChannel${e.index}: cube faces must be square (${n}x${r})`);if(e.explicitMips)for(let o=1;o<t.length;o++){let i=Math.max(1,n>>o),s=Math.max(1,r>>o);if(t[o].width!==i||t[o].height!==s)throw new Error(`iChannel${e.index}: mip ${o} must be ${i}x${s}, got ${t[o].width}x${t[o].height}`)}else if(e.kind!=="2d"){for(let o=1;o<t.length;o++)if(t[o].width!==n||t[o].height!==r)throw new Error(`iChannel${e.index}: all ${e.kind} images must be ${n}x${r}, image ${o} is ${t[o].width}x${t[o].height}`)}let a=await Promise.all(t.map(og));return{spec:e,width:n,height:r,images:a}}function fu(e,t,n){let r=[{data:e,w:t,h:n}],a=e,o=t,i=n;for(;o>1||i>1;){let s=Math.max(1,o>>1),l=Math.max(1,i>>1),c=new Uint8Array(s*l*4);for(let u=0;u<l;u++)for(let f=0;f<s;f++){let h=Math.min(2*f,o-1),m=Math.min(2*f+1,o-1),b=Math.min(2*u,i-1),x=Math.min(2*u+1,i-1),S=(u*s+f)*4;for(let d=0;d<4;d++){let g=a[(b*o+h)*4+d],v=a[(b*o+m)*4+d],p=a[(x*o+h)*4+d],w=a[(x*o+m)*4+d];c[S+d]=g+v+p+w+2>>2}}r.push({data:c,w:s,h:l}),a=c,o=s,i=l}return r}var hi={"2d":{wgsl:"texture_2d<f32>",glsl:"sampler2D",view:"2d",glTarget:"TEXTURE_2D"},array:{wgsl:"texture_2d_array<f32>",glsl:"sampler2DArray",view:"2d-array",glTarget:"TEXTURE_2D_ARRAY"},cube:{wgsl:"texture_cube<f32>",glsl:"samplerCube",view:"cube",glTarget:"TEXTURE_CUBE_MAP"},"3d":{wgsl:"texture_3d<f32>",glsl:"highp sampler3D",view:"3d",glTarget:"TEXTURE_3D"}};var du=`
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
`,V5=`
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
`,ig=128,z5=12,K5=du.split(`
`).length-1;function Y5(e,t){let n=GPUShaderStage.FRAGMENT,r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),a=[{binding:0,visibility:n,sampler:{type:"filtering"}},{binding:1,visibility:n,texture:{sampleType:"float"}},{binding:2,visibility:n,texture:{sampleType:"float"}},{binding:3,visibility:n,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:4,visibility:n,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:n,sampler:{type:"filtering"}},{binding:6,visibility:n,sampler:{type:"filtering"}},{binding:7,visibility:n,texture:{sampleType:"uint"}}],o=e.createSampler({magFilter:"linear",minFilter:"linear"}),i=e.createBuffer({size:z5*r,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=new ArrayBuffer(z5*r),l=new Float32Array(s),c=new Uint32Array(s),u=Math.log2(1024)+1,f=e.createTexture({size:[1024,1024,H5],format:"rgba8unorm",mipLevelCount:u,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});W5().forEach((M,D)=>{Z5(M,1024).forEach((X,ve)=>{let Ce=1024>>ve;e.queue.writeTexture({texture:f,mipLevel:ve,origin:{x:0,y:0,z:D}},X,{bytesPerRow:Ce*4,rowsPerImage:Ce},{width:Ce,height:Ce,depthOrArrayLayers:1})})});let h=f.createView({dimension:"2d-array"}),m=e.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),b=M=>{let D=M==="cube"?6:1,X=e.createTexture({size:[1,1,D],dimension:M==="3d"?"3d":"2d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let ve=0;ve<D;ve++)e.queue.writeTexture({texture:X,origin:{x:0,y:0,z:ve}},new Uint8Array([0,0,0,255]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1,depthOrArrayLayers:1});return X.createView({dimension:hi[M].view})},x={"2d":b("2d"),array:b("array"),cube:b("cube"),"3d":b("3d")},S=M=>{let D=M.spec.kind,{width:X,height:ve,images:Ce}=M,Oe=D==="2d"?1:Ce.length,G=D==="3d"?1:D==="2d"&&M.spec.explicitMips?Ce.length:Math.floor(Math.log2(Math.max(X,ve)))+1,de=e.createTexture({size:[X,ve,Oe],dimension:D==="3d"?"3d":"2d",format:"rgba8unorm",mipLevelCount:G,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),N=(B,Q,Ee,Me,Ye)=>e.queue.writeTexture({texture:de,mipLevel:Me,origin:{x:0,y:0,z:Ye}},B,{bytesPerRow:Q*4,rowsPerImage:Ee},{width:Q,height:Ee,depthOrArrayLayers:1});return D==="2d"&&M.spec.explicitMips?Ce.forEach((B,Q)=>N(B,Math.max(1,X>>Q),Math.max(1,ve>>Q),Q,0)):D==="2d"?fu(Ce[0],X,ve).forEach((B,Q)=>N(B.data,B.w,B.h,Q,0)):D==="3d"?Ce.forEach((B,Q)=>N(B,X,ve,0,Q)):Ce.forEach((B,Q)=>fu(B,X,ve).forEach((Ee,Me)=>N(Ee.data,Ee.w,Ee.h,Me,Q))),de.createView({dimension:hi[D].view})},d=M=>M.map((D,X)=>`@group(0) @binding(${8+X}) var iChannel${D.index}: ${hi[D.kind].wgsl};`).join(`
`),g=M=>e.createBindGroupLayout({entries:[...a,...M.map((D,X)=>({binding:8+X,visibility:n,texture:{sampleType:"float",viewDimension:hi[D.kind].view}}))]}),v=(M,D,X,ve)=>{let Ce=e.createShaderModule({label:ve,code:du+(D.length?d(D)+`
`:"")+M+V5});return e.createRenderPipeline({label:ve,layout:e.createPipelineLayout({bindGroupLayouts:[X]}),vertex:{module:Ce,entryPoint:"vs"},fragment:{module:Ce,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}})},p=M=>{let D=M===Za?mf:yo.find(G=>G.name===M)??yo[0],{specs:X,errors:ve}=cu(D.wgsl),Ce=g(X),Oe={pipeline:v(D.wgsl,X,Ce,`pp-${D.name}`),layout:Ce,channels:[],headerLines:K5,parseErrs:ve,sceneBind:null,scratchBind:null};return Oe.channels=X.map(G=>{let de={spec:G,view:null,load:Promise.resolve()};return de.load=uu(G).then(N=>{de.view=S(N),Oe.sceneBind=null,Oe.scratchBind=null}).catch(N=>{de.error=N.message,console.warn(N.message)}),de}),Oe},w=yo.map(M=>({name:M.name,scope:M.scope,defaultOnOverlay:M.defaultOnOverlay,author:M.author,authorUrl:M.authorUrl,src:M.src,license:M.license,licenseUrl:M.licenseUrl,hidden:M.hidden})),C=null,R=null,y=null,A=null,E=null,Z=0,j=0,ne=new Map,Se=M=>{if(M===un&&J)return J;let D=ne.get(M);return D||(D=p(M),ne.set(M,D)),D};Se(We);let O=aa(),K=We,z="surface",J=null,ue=null,be=h0,xe=!0,pe=null,fe=new Set,Y=0,ke=0,V=new Float32Array([0,0,0,0]),T=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),W=M=>{let D=X=>{M==="all"&&(X.sceneBind=null),X.scratchBind=null};for(let X of ne.values())D(X);J&&D(J)},te=(M,D)=>e.createBindGroup({layout:M.layout,entries:[{binding:0,resource:o},{binding:1,resource:D},{binding:2,resource:R},{binding:3,resource:{buffer:i,offset:0,size:ig}},{binding:4,resource:h},{binding:5,resource:m},{binding:6,resource:m},{binding:7,resource:y},...M.channels.map((X,ve)=>({binding:8+ve,resource:X.view??x[X.spec.kind]}))]}),he=(M,D)=>!C||!R||!y?null:D==="scratch"?E?(M.scratchBind||(M.scratchBind=te(M,E)),M.scratchBind):null:(M.sceneBind||(M.sceneBind=te(M,C)),M.sceneBind),_e=(M,D)=>{A&&Z===M&&j===D||(A?.destroy(),A=e.createTexture({size:[M,D],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),E=A.createView(),Z=M,j=D,W("scratch"))},re=()=>{pe=null;for(let M of b0(O,ue,be))Se(M.effect)},se=()=>(pe||(pe=b0(O,ue,be&&xe)),pe);return{effects:w,language:"wgsl",current:()=>ue?un:Wa(O,K),setEffect(M){let D=w.find(X=>X.name===M);D&&(ue=null,O=f0(M,w),K=M,z=Uo(D)?"screen":"surface",re())},getFilterConfig:()=>Fo(O),setFilterConfig(M){ue=null,O=c0(M,w),K=Wa(O,K),z=O.screen===K&&K!==We?"screen":"surface",re()},setScreenEffect(M){ue=null,O=rf(O,M,w),z="screen",K=M===We?Wa(O):O.screen,re()},setObjectEffect(M,D){ue=null,O=af(O,M,D,w),z="surface",K=D===We?Wa(O):O.objects[M],re()},setAllObjectEffects(M){ue=null,O=u0(O,M,w),z="surface",K=M===We?Wa(O):M,re()},resetFilters(){ue=null,O=aa(),K=We,z="surface",re()},isWaterPbrEnabled:()=>be,setWaterPbrEnabled(M){let D=!!M,X=D!==be;if(be=D,re(),X)for(let ve of fe)ve(be)},onWaterPbrChange(M){return fe.add(M),()=>{fe.delete(M)}},setLiquidVisible(M){let D=!!M;D!==xe&&(xe=D,pe=null)},setMouse(M,D,X){V[0]=M,V[1]=D,V[2]=X?1:0},setCamera(M,D,X,ve,Ce,Oe,G=0,de=1){T[0]=M[0],T[1]=M[1],T[2]=M[2],T[3]=D[0],T[4]=D[1],T[5]=D[2],T[6]=X[0],T[7]=X[1],T[8]=X[2],T[9]=ve[0],T[10]=ve[1],T[11]=ve[2],T[12]=Ce,T[13]=Oe,T[14]=G,T[15]=de},sourceOf:M=>(yo.find(D=>D.name===M)?.wgsl??yo[0].wgsl).trim(),async setCustomSource(M){let{specs:D,errors:X}=cu(M),ve=K5+(D.length?d(D).split(`
`).length:0),Ce=g(D);e.pushErrorScope("validation");let Oe=e.createShaderModule({code:du+(D.length?d(D)+`
`:"")+M+V5}),G=e.createRenderPipeline({layout:e.createPipelineLayout({bindGroupLayouts:[Ce]}),vertex:{module:Oe,entryPoint:"vs"},fragment:{module:Oe,entryPoint:"fs",targets:[{format:t}]},primitive:{topology:"triangle-list"}}),de=await e.popErrorScope(),N=(await Oe.getCompilationInfo()).messages.filter(Q=>Q.type==="error").map(Q=>({line:Math.max(1,Q.lineNum-ve),col:Math.max(1,Q.linePos),message:Q.message}));if(N.length)return N;if(de)return[{line:1,col:1,message:de.message}];let B={pipeline:G,layout:Ce,channels:[],headerLines:ve,parseErrs:X,sceneBind:null,scratchBind:null};return B.channels=D.map(Q=>{let Ee={spec:Q,view:null,load:Promise.resolve()};return Ee.load=uu(Q).then(Me=>{Ee.view=S(Me),B.sceneBind=null,B.scratchBind=null}).catch(Me=>{Ee.error=Me.message,console.warn(Me.message)}),Ee}),J=B,ue||(z==="screen"&&O.screen!==We?ue={kind:"screen"}:z==="surface"&&K!==We&&K!==un&&Object.values(O.objects).includes(K)?ue={kind:"surface",replaceEffect:K}:ue={kind:"all"}),re(),await Promise.all(B.channels.map(Q=>Q.load)),[...X.map(Q=>({line:Q.line,col:1,message:Q.message,kind:"resource"})),...B.channels.filter(Q=>Q.error).map(Q=>({line:Q.spec.line,col:1,message:Q.error,kind:"resource"}))]},setInputs(M,D,X){C=M,R=D,y=X,W("all")},render(M,D,X,ve,Ce){Y+=Ce/1e3,ke+=1;let Oe=se();Oe.some(N=>N.target==="scratch"||N.source==="scratch")&&_e(X,ve);let G=r>>2;for(let N=0;N<Oe.length;N++){let B=N*G;l[B+0]=X,l[B+1]=ve,l[B+2]=1,l[B+3]=Y,l[B+4]=V[0],l[B+5]=V[1],l[B+6]=V[2],l[B+7]=0,l[B+8]=ke,c[B+9]=Oe[N].waterPbrUniform,l[B+12]=T[0],l[B+13]=T[1],l[B+14]=T[2],l[B+15]=T[12],l[B+16]=T[3],l[B+17]=T[4],l[B+18]=T[5],l[B+19]=T[13],l[B+20]=T[6],l[B+21]=T[7],l[B+22]=T[8],c[B+23]=Oe[N].categoryMask>>>0,l[B+24]=T[9],l[B+25]=T[10],l[B+26]=T[11],c[B+27]=Oe[N].flags>>>0,l[B+28]=T[14],l[B+29]=T[15],l[B+30]=0,l[B+31]=0}e.queue.writeBuffer(i,0,s,0,Oe.length*r);let de=0;for(;de<Oe.length;){let N=Oe[de].target,B=N==="scratch"?E:D,Q=M.beginRenderPass({colorAttachments:[{view:B,clearValue:{r:0,g:0,b:0,a:1},loadOp:Oe[de].loadOp,storeOp:"store"}]});for(;de<Oe.length&&Oe[de].target===N;){let Ee=Se(Oe[de].effect),Me=he(Ee,Oe[de].source);Me&&(Q.setPipeline(Ee.pipeline),Q.setBindGroup(0,Me,[de*r]),Q.draw(3)),de++}Q.end()}}}}function mu(e,t,n){e.textContent=t?n:"",e.href=t??"",e.style.display=t?"":"none"}function gi(e,t,n={}){e.replaceChildren();for(let r of t){let a=document.createElement("option");a.value=r.name,a.textContent=r.name,e.appendChild(a)}if(n.includeMixedOption){let r=document.createElement("option");r.value=un,r.textContent="custom (mixed)",r.hidden=!0,r.disabled=!0,e.appendChild(r)}}function sg(e,t,n){e.replaceChildren();let r=document.createElement("div");r.className="fx-panel-header";let a=document.createElement("span");a.className="fx-panel-title",a.textContent="Graphical Filters";let o=document.createElement("div");o.className="fx-panel-actions";let i=document.createElement("button");i.type="button",i.id="fx-reset-btn",i.className="fx-btn fx-btn-reset",i.textContent="reset all";let s=document.createElement("button");s.type="button",s.id="fx-close-btn",s.className="fx-btn fx-btn-close",s.textContent="\xD7",s.setAttribute("aria-label","Close filter panel"),o.append(i,s),r.append(a,o),e.appendChild(r);let l=document.createElement("section");l.className="fx-section",l.dataset.fxSection="screen";let c=document.createElement("div");c.className="fx-section-header";let u=document.createElement("span");u.className="fx-section-title",u.textContent="Screen Effect";let f=document.createElement("span");f.className="fx-section-hint",f.textContent="whole viewport",c.append(u,f);let h=document.createElement("div");h.className="fx-row",h.dataset.fxTarget="screen";let m=document.createElement("label");m.className="fx-label",m.htmlFor="fx-select-screen",m.textContent="Display";let b=document.createElement("div");b.className="fx-controls";let x=document.createElement("select");x.id="fx-select-screen",x.className="fx-select",gi(x,t),b.appendChild(x),h.append(m,b),l.append(c,h),e.appendChild(l);let S=document.createElement("section");S.className="fx-section",S.dataset.fxSection="objects";let d=document.createElement("div");d.className="fx-section-header";let g=document.createElement("span");g.className="fx-section-title",g.textContent="Per-Object / Surface Effects";let v=document.createElement("span");v.className="fx-section-hint",v.textContent="by draw category",d.append(g,v);let p=document.createElement("div");p.className="fx-row fx-row-preset",p.dataset.fxTarget="all";let w=document.createElement("label");w.className="fx-label",w.htmlFor="fx-select-all",w.textContent="All Surfaces";let C=document.createElement("div");C.className="fx-controls";let R=document.createElement("select");R.id="fx-select-all",R.className="fx-select",gi(R,n,{includeMixedOption:!0}),C.appendChild(R),p.append(w,C),S.append(d,p);let y=new Map,A=new Map,E;for(let Z of Q1){let j=document.createElement("div");j.className="fx-group",j.dataset.fxGroup=Z.id;let ne=document.createElement("div");ne.className="fx-group-label",ne.textContent=Z.label,j.appendChild(ne);for(let Se of Wt){if(Se.group!==Z.id)continue;let O=document.createElement("div");O.className="fx-row",O.dataset.fxCategory=Se.id;let K=document.createElement("label");K.className="fx-label",K.htmlFor=`fx-cat-${Se.id}`,K.textContent=Se.label;let z=document.createElement("div");z.className="fx-controls";let J=document.createElement("select");if(J.id=`fx-cat-${Se.id}`,J.className="fx-select",J.dataset.fxCategory=Se.id,gi(J,n),z.appendChild(J),O.append(K,z),j.appendChild(O),y.set(Se.id,J),A.set(Se.id,O),Se.id==="liquids"){let ue=document.createElement("div");ue.className="fx-row-extras",ue.dataset.fxCategoryExtras="liquids";let be=document.createElement("label");be.className="fx-toggle",E=document.createElement("input"),E.type="checkbox",E.id="fx-water-pbr";let xe=document.createElement("span");xe.textContent="Realtime PBR",be.append(E,xe);let pe=document.createElement("span");pe.textContent="off = classic flat",ue.append(be,pe),j.appendChild(ue)}}S.appendChild(j)}return e.appendChild(S),{root:e,resetBtn:i,closeBtn:s,screenSelect:x,screenRow:h,allSelect:R,allRow:p,catSelects:y,catRows:A,waterPbrCheckbox:E}}function j5(e,t){let n=document.querySelector("#pp-screen"),r=document.querySelector("#pp"),a=document.querySelector("#filters-btn"),o=document.querySelector("#filters-badge"),i=document.querySelector("#filter-panel"),s=document.querySelector("#src"),l=document.querySelector("#author"),c=document.querySelector("#license"),u=new Map;for(let y of t.effects)u.set(y.name,y);let f=tf(t.effects),h=nf(t.effects);n&&gi(n,f),gi(r,h,{includeMixedOption:!0});let m=i?sg(i,f,h):null;function b(y){let A=u.get(y);mu(s,A?.src,"src"),mu(l,A?.authorUrl??(A?.author?"#":void 0),A?.author??""),mu(c,A?.licenseUrl??(A?.license?"#":void 0),A?.license??"")}function x(y,A){if(y){if(!Array.from(y.options).some(E=>E.value===A)){let E=document.createElement("option");E.value=A,E.textContent=A,E.hidden=!0,y.appendChild(E)}y.value=A}}function S(y,A){let E=sf(new URLSearchParams(location.search),y,t.effects);uf(E,A);let Z=E.toString();history.replaceState(null,"",location.pathname+(Z?`?${Z}`:"")+location.hash)}function d(y={}){let A=t.getFilterConfig(),E=t.isWaterPbrEnabled(),Z=d0(A,t.effects),ne=m0(A)+(E&&A.objects.liquids===We?1:0),Se=of(A)||E;if(x(n,A.screen),x(r,Z),m){x(m.screenSelect,A.screen),m.screenRow.classList.toggle("is-active",A.screen!==We),x(m.allSelect,Z),m.allRow.classList.toggle("is-active",Z!==We);for(let O of Wt){let K=A.objects[O.id];x(m.catSelects.get(O.id)??null,K);let z=K!==We||O.id==="liquids"&&E;m.catRows.get(O.id)?.classList.toggle("is-active",z)}m.waterPbrCheckbox.checked=E,m.resetBtn.disabled=!Se}a&&a.classList.toggle("has-active",ne>0),o&&(ne>0?(o.textContent=String(ne),o.hidden=!1):(o.textContent="0",o.hidden=!0)),b(t.current()),y.persistFilters&&lf(A),y.persistWaterPbr&&is(E),y.updateUrl&&S(A,E),y.notifyEditor&&window.dispatchEvent(new CustomEvent("pp-filter-change",{detail:{effect:t.current()}}))}t.setFilterConfig(cf(location.search,t.effects)),t.setWaterPbrEnabled(ff(location.search)),d(),t.onWaterPbrChange?.(()=>{d({updateUrl:!0})}),n?.addEventListener("change",()=>{t.setScreenEffect(n.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),r.addEventListener("change",()=>{r.value!==un&&(t.setAllObjectEffects(r.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});function g(y){!m||!a||(m.root.hidden=!y,a.setAttribute("aria-expanded",y?"true":"false"),a.classList.toggle("is-open",y))}if(a?.addEventListener("click",()=>{m&&g(m.root.hidden)}),m){m.closeBtn.addEventListener("click",()=>{g(!1),e.focus()}),m.resetBtn.addEventListener("click",()=>{t.resetFilters(),t.setWaterPbrEnabled(!1),d({persistFilters:!0,persistWaterPbr:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.screenSelect.addEventListener("change",()=>{t.setScreenEffect(m.screenSelect.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus()}),m.allSelect.addEventListener("change",()=>{m.allSelect.value!==un&&(t.setAllObjectEffects(m.allSelect.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus())});for(let y of Wt){let A=m.catSelects.get(y.id);A.addEventListener("change",()=>{t.setObjectEffect(y.id,A.value),d({persistFilters:!0,updateUrl:!0,notifyEditor:!0}),e.focus()})}m.waterPbrCheckbox.addEventListener("change",()=>{t.setWaterPbrEnabled(m.waterPbrCheckbox.checked),d({persistWaterPbr:!0,updateUrl:!0})}),m.root.addEventListener("keydown",y=>{y.code==="Escape"&&(g(!1),e.focus()),y.stopPropagation()}),e.addEventListener("mousedown",()=>{m.root.hidden||g(!1)})}document.querySelector("#toolbar")?.addEventListener("keydown",y=>{let A=y.target;A&&(A.tagName==="SELECT"||A.tagName==="BUTTON"||A.tagName==="INPUT")&&y.stopPropagation()}),e.style.touchAction="none";let p=()=>Math.min(window.devicePixelRatio,2),w=!1,C=y=>{let A=e.getBoundingClientRect();t.setMouse((y.clientX-A.left)*p(),(y.clientY-A.top)*p(),w)},R=y=>{w=!1,C(y)};e.addEventListener("pointermove",C),e.addEventListener("pointerdown",y=>{w=!0;try{e.setPointerCapture(y.pointerId)}catch{}C(y)}),e.addEventListener("pointerup",R),e.addEventListener("pointercancel",R)}var lg="https://esm.sh/codemirror@6.0.1",cg="https://esm.sh/@codemirror/lint@6";async function ug(e){let t=new CompressionStream("deflate"),n=t.writable.getWriter();n.write(new TextEncoder().encode(e)),n.close();let r=new Uint8Array(await new Response(t.readable).arrayBuffer()),a="";for(let o of r)a+=String.fromCharCode(o);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}async function fg(e){let t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),n=new Uint8Array(t.length);for(let o=0;o<t.length;o++)n[o]=t.charCodeAt(o);let r=new DecompressionStream("deflate"),a=r.writable.getWriter();return a.write(n),a.close(),new Response(r.readable).text()}async function dg(e,t,n){try{let r=await import(lg),a=null;try{a=await import(cg)}catch(f){console.warn("CodeMirror lint addon unavailable",f)}let{EditorView:o,basicSetup:i}=r,s,l=o.updateListener.of(f=>{f.docChanged&&n(s.state.doc.toString())}),c=o.theme({"&":{height:"100%",fontSize:"12px",color:"#e6e6e6",backgroundColor:"#1e1e1e"},".cm-content":{caretColor:"#fff"},".cm-cursor":{borderLeftColor:"#fff"},".cm-scroller":{overflow:"auto",fontFamily:"monospace",lineHeight:"1.5"},".cm-gutters":{backgroundColor:"#181818",color:"#7a7a7a",border:"none"},".cm-activeLine":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-activeLineGutter":{backgroundColor:"rgba(255,255,255,0.06)"},".cm-tooltip":{maxWidth:"90%",whiteSpace:"pre-wrap",wordBreak:"break-word"}},{dark:!0}),u=[i,c,l];try{s=new o({doc:t,extensions:a?[...u,a.lintGutter()]:u,parent:e})}catch(f){console.warn("lint extension incompatible; editor without inline markers",f),a=null,e.replaceChildren(),s=new o({doc:t,extensions:u,parent:e})}return{getText:()=>s.state.doc.toString(),setText:f=>s.dispatch({changes:{from:0,to:s.state.doc.length,insert:f}}),setErrors:f=>{if(a)try{let h=f.map(m=>{let b=Math.min(Math.max(1,m.line),s.state.doc.lines),x=s.state.doc.line(b);return{from:Math.min(x.from+Math.max(0,m.col-1),x.to),to:x.to,severity:"error",message:m.message}});s.dispatch(a.setDiagnostics(s.state,h))}catch(h){console.warn("lint dispatch failed",h)}}}}catch(r){console.warn("CodeMirror failed to load; using a plain textarea",r);let a=document.createElement("textarea");return a.spellcheck=!1,a.value=t,a.style.cssText="width:100%;height:100%;box-sizing:border-box;resize:none;border:0;outline:0;background:#1e1e1e;color:#e6e6e6;font:12px/1.5 monospace;padding:8px",a.addEventListener("input",()=>n(a.value)),a.addEventListener("keydown",o=>{if(o.key!=="Tab")return;o.preventDefault();let i=a.selectionStart,s=a.selectionEnd;a.value=a.value.slice(0,i)+"  "+a.value.slice(s),a.selectionStart=a.selectionEnd=i+2,n(a.value)}),e.appendChild(a),{getText:()=>a.value,setText:o=>{a.value=o},setErrors:()=>{}}}}function q5(e,t){let n=document.querySelector("#editbtn"),r=document.querySelector("#editor-host"),a=document.querySelector("#savebtn"),o=document.querySelector("#editor-status"),i=document.querySelector("#editor-errors"),s=document.querySelector("#splitter"),l=document.querySelector("#stage"),c=document.querySelector("#pp");if(!n||!r||!a||!o||!i||!s||!l||!c)return;let u=document.querySelector("#pausebtn");u?.addEventListener("click",()=>{let A=window.__game;if(!A)return;let E=A.togglePause();u.textContent=E?"resume":"pause",u.classList.toggle("paused",E)});let f=null,h=!1,m=0,b=A=>{f?.setErrors(A),A.length?(o.textContent=`${A.length} error${A.length>1?"s":""}`,o.style.color="#f66",i.textContent=A.map(E=>`line ${E.line}: ${E.message}`).join(`

`),i.hidden=!1):(o.textContent="compiled \u2713",o.style.color="#8c8",i.textContent="",i.hidden=!0)},x=async A=>b(await t.setCustomSource(A)),S=A=>{h||(clearTimeout(m),m=window.setTimeout(()=>void x(A),300))},d=A=>{f&&(h=!0,f.setText(A),h=!1)},g=!1,v=()=>{g||(g=!0,requestAnimationFrame(()=>{g=!1,dispatchEvent(new Event("resize"))}))},p=async A=>{document.body.classList.add("editing"),n.textContent="close editor",e.style.flexBasis=Math.round(l.clientWidth*2/3)+"px";let E=A??t.sourceOf(t.current());f?d(E):f=await dg(r,E,S),v(),A!==void 0?await x(A):(o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc",i.hidden=!0)},w=()=>{document.body.classList.remove("editing"),n.textContent="edit",e.style.flexBasis="",v()};n.addEventListener("click",()=>{document.body.classList.contains("editing")?w():p()});let C=!1;s.addEventListener("pointerdown",A=>{C=!0,s.setPointerCapture(A.pointerId),A.preventDefault()}),s.addEventListener("pointermove",A=>{if(!C)return;let E=l.getBoundingClientRect(),Z=Math.max(220,Math.min(E.width-220,A.clientX-E.left));e.style.flexBasis=Z+"px",v()});let R=A=>{if(C){C=!1;try{s.releasePointerCapture(A.pointerId)}catch{}v()}};s.addEventListener("pointerup",R),s.addEventListener("pointercancel",R),window.addEventListener("pp-filter-change",()=>{document.body.classList.contains("editing")&&(d(t.sourceOf(t.current())),b([]),o.textContent=`editing ${t.language.toUpperCase()} \u2014 ${t.current()}`,o.style.color="#ccc")}),a.addEventListener("click",async()=>{if(!f)return;let A="post="+await ug(f.getText()),E=new URLSearchParams(location.search);E.delete("pp"),E.delete("screen"),E.delete("obj");let Z=E.toString();history.replaceState(null,"",location.pathname+(Z?`?${Z}`:"")+"#"+A);try{await navigator.clipboard.writeText(location.href),o.textContent="URL copied to clipboard",o.style.color="#8c8"}catch{o.textContent="URL is in the address bar (clipboard blocked)",o.style.color="#8c8"}});let y=/(?:^|[#&])post=([^&]+)/.exec(location.hash);y&&fg(y[1]).then(A=>p(A)).catch(A=>console.warn("bad #post= payload",A))}function X5(e){return!navigator.gpu||/webgpu|adapter|requestdevice|gpuadapter/i.test(String(e))}function $5(e){let t=new URLSearchParams(location.search).get("pp"),n=t!==null?`${e}?pp=${encodeURIComponent(t)}`:e;document.body.innerHTML=`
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
    </div>`}async function mg(){let e=document.querySelector("#screen"),{wad:t,info:n}=await f1(),r=await i5(e,t,{postProcessFactory:Y5});j5(e,r.postProcess),q5(e,r.postProcess),await Km(e,t,r,{wadInfo:n})}mg().catch(e=>{if(X5(e)){$5("./index-postprocess-webgl2.html");return}let t=document.createElement("pre");t.style.cssText="color:#f44;padding:1rem;white-space:pre-wrap",t.textContent=e instanceof Error?e.message:String(e),document.body.replaceChildren(t),console.error(e)});
