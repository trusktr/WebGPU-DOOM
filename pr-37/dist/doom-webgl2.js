import{$ as _r,A as fr,Ba as Za,Ca as hr,Da as Qa,Ea as Ja,F as da,Fa as eo,G as ma,Ga as xr,H as _a,Ha as to,I as va,J as pa,Ja as ro,K as Ta,Ka as ao,L as ha,M as xa,Ma as Tt,N as Ea,Na as oo,O as ba,Oa as io,P as Ra,Q as Aa,R as dr,S as mr,T as ya,U as La,V as Ua,W as Pa,Y as se,Z as Yt,_ as Fa,a as sr,aa as Da,ba as ga,c as oa,ca as Sa,d as ia,da as Ca,ea as wa,f as Wt,fa as Ma,g as Ot,ga as Ia,h as K,ha as Ye,i as na,ia as Ga,j as la,ja as Na,k as kt,ka as vr,la as Ba,m as Ee,ma as Xa,n as ua,na as Wa,o as Ht,oa as Oa,pa as ka,q as sa,qa as Ha,r as Vt,ra as pr,sa as Va,ta as Tr,ua as za,v as zt,va as Ya,w as ca,wa as $a,x as fa,xa as qa,y as pt,ya as ja,z as cr,za as Ka}from"./chunk-2YQ2I3XA.js";import"./chunk-YB3GW24L.js";function te(t,h,I){let e=no(t,t.VERTEX_SHADER,h),m=no(t,t.FRAGMENT_SHADER,I),R=t.createProgram();if(t.attachShader(R,e),t.attachShader(R,m),t.linkProgram(R),!t.getProgramParameter(R,t.LINK_STATUS))throw new Error("link failed: "+t.getProgramInfoLog(R));return t.deleteShader(e),t.deleteShader(m),R}function no(t,h,I){let e=t.createShader(h);if(t.shaderSource(e,I),t.compileShader(e),!t.getShaderParameter(e,t.COMPILE_STATUS)){let m=t.getShaderInfoLog(e);throw new Error(`${h===t.VERTEX_SHADER?"vertex":"fragment"} compile failed: ${m}`)}return e}function ce(t,h,I,e,m,R,y){let g=t.createTexture();return t.bindTexture(t.TEXTURE_2D,g),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,h,m,R,0,I,e,y),g}var wo=`#version 300 es
out vec2 v_screen; // y = 0 at the top, 1 at the bottom (DOOM melt space)
void main(){
  vec2 p = vec2(gl_VertexID==1 ? 3.0 : -1.0, gl_VertexID==2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
  v_screen = vec2(p.x*0.5+0.5, 0.5 - p.y*0.5);
}`,Mo=`#version 300 es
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
}`;function lo(t){let h=te(t,wo,Mo),I=t.getUniformLocation(h,"u_melting");t.useProgram(h),t.uniform1i(t.getUniformLocation(h,"u_scene"),0),t.uniform1i(t.getUniformLocation(h,"u_old"),1),t.uniform1i(t.getUniformLocation(h,"u_meltY"),2);let e=Qa(),m=new Float32Array(160),R=ce(t,t.R32F,t.RED,t.FLOAT,160,1,m),y=null,g=null,G=null,X=null,B=1,Z=1,$=!1,M=!1,F=0;function Re(D,J){let fe=t.createTexture();return t.bindTexture(t.TEXTURE_2D,fe),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,D,J,0,t.RGBA,t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),fe}function Fe(D,J){B=D,Z=J,g&&t.deleteTexture(g),G&&t.deleteTexture(G),X&&t.deleteRenderbuffer(X),y&&t.deleteFramebuffer(y),g=Re(D,J),G=Re(D,J),X=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,X),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,D,J),y=t.createFramebuffer(),t.bindFramebuffer(t.FRAMEBUFFER,y),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,g,0),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,X),t.bindFramebuffer(t.FRAMEBUFFER,null),M=!1,$=!1}function Q(){$&&(t.bindFramebuffer(t.FRAMEBUFFER,y),t.bindTexture(t.TEXTURE_2D,G),t.copyTexSubImage2D(t.TEXTURE_2D,0,0,0,0,0,B,Z),$=!1,M=!0,F=0)}return{melting:()=>M,resize:Fe,request(){M||($=!0,e.init())},capture:Q,sceneFramebuffer:()=>y,beginScene(){Q(),t.bindFramebuffer(t.FRAMEBUFFER,y)},present(D){if(M){for(F+=Math.min(D,250);F>=hr;)if(F-=hr,e.step()){M=!1;break}e.normalized(m),t.bindTexture(t.TEXTURE_2D,R),t.texSubImage2D(t.TEXTURE_2D,0,0,0,160,1,t.RED,t.FLOAT,m)}t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,B,Z),t.disable(t.DEPTH_TEST),t.disable(t.BLEND),t.useProgram(h),t.uniform1f(I,M?1:0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,g),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,G),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,R),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3)}}}var Io=`#version 300 es
layout(location=0) in vec2 a_pos; layout(location=1) in vec3 a_color;
out vec3 v_color;
void main(){ gl_Position=vec4(a_pos,0.0,1.0); v_color=a_color; }`,Go=t=>`#version 300 es
precision highp float;
in vec3 v_color;
${t?"layout(location=0) out vec4 fragColor; layout(location=1) out vec4 o_nd; layout(location=2) out uvec4 o_meta;":"out vec4 fragColor;"}
void main(){
  fragColor=vec4(v_color,1.0);
  ${t?`o_nd=vec4(0.0); o_meta=uvec4(0u,0u,0u,${5}u);`:""}
}`,No=new Float32Array([0,0,0,1]),Bo=new Float32Array([0,0,0,0]),Xo=new Uint32Array([0,0,0,5]);function uo(t,h=!1){let I=te(t,Io,Go(h)),e=t.createVertexArray(),m=t.createBuffer();t.bindVertexArray(e),t.bindBuffer(t.ARRAY_BUFFER,m),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,20,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,3,t.FLOAT,!1,20,8),t.bindVertexArray(null);let R=Ka(1<<18);return{get active(){return R.active},get followMode(){return R.followMode},get grid(){return R.grid},get bigState(){return R.bigState},toggle:()=>R.toggle(),stop:()=>R.stop(),resetLevel:()=>R.resetLevel(),setFollowMode:y=>R.setFollowMode(y),setGrid:y=>R.setGrid(y),key:(y,g,G)=>R.key(y,g,G),clearHeldKeys:()=>R.clearHeldKeys(),panByNdc:(y,g)=>R.panByNdc(y,g),zoomByFactor:y=>R.zoomByFactor(y),tick:()=>R.tick(),cheatCycle:()=>R.cheatCycle(),consumeMessage:()=>R.consumeMessage(),prepare(y,g,G,X,B,Z,$,M){let F=R.prepare(y,g,G,X,B,Z,$,M);F>0&&(t.bindBuffer(t.ARRAY_BUFFER,m),t.bufferData(t.ARRAY_BUFFER,R.data.subarray(0,F),t.DYNAMIC_DRAW))},hudQuads(y,g,G){return R.hudQuads(y,g,G)},draw(){t.disable(t.DEPTH_TEST),t.disable(t.BLEND),h&&(t.clearBufferfv(t.COLOR,0,No),t.clearBufferfv(t.COLOR,1,Bo),t.clearBufferuiv(t.COLOR,2,Xo)),R.vertexCount!==0&&(t.useProgram(I),t.bindVertexArray(e),t.drawArrays(t.LINES,0,R.vertexCount),t.bindVertexArray(null))}}}var be=t=>t?"layout(location=0) out vec4 fragColor; layout(location=1) out vec4 o_nd; layout(location=2) out uvec4 o_meta;":"out vec4 fragColor;",Oo=t=>`#version 300 es
precision highp float;
${be(t)}
void main(){ fragColor=vec4(0.0); ${t?"o_nd=vec4(0.0); o_meta=uvec4(0u);":""} }`,$e=(t,h)=>`#version 300 es
invariant gl_Position;
layout(location=0) in vec3 a_pos; layout(location=1) in vec2 a_uv;
layout(location=2) in float a_sector; layout(location=3) in float a_layer;
layout(location=4) in float a_lightMod;
${t?"layout(location=5) in float a_surface;":""}   // packed surface kind|flags<<8 (surfaceid.ts)
uniform mat4 u_mvp;
out vec2 v_uv; flat out int v_sector; out float v_depth; flat out int v_layer; flat out int v_lightMod;
${h?"out vec3 v_wpos;":""}
${t?"flat out int v_surface;":""}
void main(){ vec4 c=u_mvp*vec4(a_pos,1.0); gl_Position=c; v_uv=a_uv; v_sector=int(a_sector); v_depth=c.w; v_layer=int(a_layer); v_lightMod=int(round(a_lightMod)); ${h?"v_wpos=a_pos;":""} ${t?"v_surface=int(a_surface);":""} }`,br=`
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
`,so=(t,h)=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_texTrans;
uniform sampler2D u_sectorLight; uniform highp usampler2D u_colormap; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
in vec2 v_uv; flat in int v_sector; in float v_depth; flat in int v_layer; flat in int v_lightMod; ${t?"in vec3 v_wpos; flat in int v_surface;":""} ${be(t)}
${Ee}
void main(){
  ${t?"vec3 nrm = normalize(cross(dFdx(v_wpos), dFdy(v_wpos)));":""}
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int L=int(texelFetch(u_texTrans,ivec2(v_layer,0),0).r);
  ${br}
  vec2 tiled = fract(v_uv);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(L * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(L * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  vec3 rgb;
  if(useHd) {
    vec2 sampleUV = hdRect.xy + tiled * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    ${h?"if(hdTex.a < 0.5) discard;":""}
    rgb = applyDoomShade(hdTex.rgb, row, u_paletteRow);
  } else {
    vec2 sz=texelFetch(u_texInfo,ivec2(L,0),0).xy;
    ivec2 texel=clamp(ivec2(fract(v_uv)*sz),ivec2(0),ivec2(sz)-ivec2(1));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,L),0).rg;
    ${h?"if(idx.g==0u) discard;":""}
    uint remap=texelFetch(u_colormap,ivec2(int(idx.r),row),0).r;
    rgb=texelFetch(u_palette,ivec2(int(remap),u_paletteRow),0).rgb;
  }
  fragColor=vec4(rgb,1.0);
  ${t?"o_nd = vec4(nrm, v_depth); o_meta = uvec4(uvec2(tiled * 65535.0), uint(v_surface), 1u);":""}
}`,co=(t,h)=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_texTrans;
uniform sampler2D u_sectorLight; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform sampler2DArray u_pbrNormalAtlas; uniform sampler2DArray u_pbrOrmAtlas; uniform sampler2DArray u_pbrEmiAtlas;
uniform sampler2D u_pbrInfo;
uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
in vec2 v_uv; flat in int v_sector; in float v_depth; flat in int v_layer; flat in int v_lightMod; in vec3 v_wpos; ${be(t)}
${t?"flat in int v_surface;":""}
${Ee}
${zt}
void main(){
  vec3 geoN = cross(dFdx(v_wpos), dFdy(v_wpos));
  ${t?"vec3 nrm = normalize(geoN);":""}
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int L=int(texelFetch(u_texTrans,ivec2(v_layer,0),0).r);
  ${br}
  vec2 tiled = fract(v_uv);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(L * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(L * 2 + 1, 0), 0);
  bool useHd = (u_useUpscaled != 0 && hdMeta.x >= 0.0);
  vec3 baseAlbedo;
  if(useHd) {
    vec2 sampleUV = hdRect.xy + tiled * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    ${h?"if(hdTex.a < 0.5) discard;":""}
    baseAlbedo = hdTex.rgb;
  } else {
    vec2 sz=texelFetch(u_texInfo,ivec2(L,0),0).xy;
    ivec2 texel=clamp(ivec2(fract(v_uv)*sz),ivec2(0),ivec2(sz)-ivec2(1));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,L),0).rg;
    ${h?"if(idx.g==0u) discard;":""}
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
  ${t?"o_nd = vec4(nrm, v_depth); o_meta = uvec4(uvec2(tiled * 65535.0), uint(v_surface), 1u);":""}
}`,ko=()=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_texTrans;
uniform sampler2D u_sectorLight; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
in vec2 v_uv; flat in int v_sector; in float v_depth; flat in int v_layer; flat in int v_lightMod; in vec3 v_wpos;
out vec4 fragColor;
${Ee}
${zt}
${ca}
void main(){
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  int L=int(texelFetch(u_texTrans,ivec2(v_layer,0),0).r);
  ${br}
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
}`,Ho=`#version 300 es
layout(location=0) in vec3 a_pos;
uniform mat4 u_mvp;
void main(){ gl_Position=u_mvp*vec4(a_pos,1.0); }`,Vo=`#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.0:-1.0, gl_VertexID==2?3.0:-1.0); gl_Position=vec4(p,1.0,1.0); }`,fo=t=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp sampler2DArray;
uniform vec3 u_right,u_forward; uniform float u_tanHalfX,u_tanHalfY; uniform vec4 u_vpRect;
uniform int u_skyLayer,u_paletteRow;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform sampler2D u_palette;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
${be(t)} const float PI=3.14159265359;
${Ee}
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
  ${t?"o_nd = vec4(0.0, 0.0, 0.0, 20000.0); o_meta = uvec4(uint(uu * 65535.0), uint(vv * 65535.0), 0u, 0u);":""}
}`,Er=t=>`#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in float a_layer;
layout(location=2) in float a_flip; layout(location=3) in float a_light;
uniform mat4 u_mvp; uniform vec3 u_camRight; uniform sampler2D u_texInfo;
uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
out vec2 v_uv; flat out float v_light; out float v_depth; flat out int v_layer;
out vec3 v_wpos; flat out int v_mirror; flat out int v_fullbright;
${t?"flat out vec3 v_nrm; flat out int v_meta; flat out int v_type;":""}
void main(){
  int layer = int(a_layer);
  vec4 info=texelFetch(u_texInfo,ivec2(layer,0),0);
  vec2 size=info.xy; float leftOff=info.z, topOff=info.w;
  float extraTop = 0.0;
  if(u_useUpscaled != 0 && size.x > 0.0) {
    vec4 hdMeta = texelFetch(u_hdInfo, ivec2(layer * 2 + 1, 0), 0);
    if(hdMeta.x >= 0.0) {
      float scaleX = hdMeta.z / size.x;
      if(scaleX > 0.0) extraTop = max(0.0, hdMeta.w / scaleX - size.y);
    }
  }
  float top=a_pos.y+topOff+extraTop, bottom=a_pos.y+topOff-size.y, left=-leftOff, right=left+size.x;
  ivec2 corners[6]=ivec2[6](ivec2(0,0),ivec2(1,0),ivec2(1,1),ivec2(0,0),ivec2(1,1),ivec2(0,1));
  ivec2 cs=corners[gl_VertexID];
  int flags=int(a_flip);
  vec2 uv=vec2(float(cs.x),float(cs.y));
  if((flags&1)!=0) uv.x=1.0-uv.x;
  float x=cs.x==1?right:left; float y=cs.y==1?bottom:top;
  vec3 world=vec3(a_pos.x,0.0,a_pos.z)+u_camRight*x+vec3(0.0,y,0.0);
  vec4 c=u_mvp*vec4(world,1.0); gl_Position=c;
  v_uv=uv; v_light=a_light; v_depth=c.w; v_layer=layer;
  v_wpos=world; v_mirror=flags&1; v_fullbright=(a_light<0.0)?1:0;
  ${t?"v_nrm=normalize(cross(u_camRight, vec3(0.0,1.0,0.0))); v_meta=((flags>>2)&7) | ((flags&1)<<3) | (((flags>>5)&7)<<4); v_type=(flags>>8)&255;":""}  // unit normal; category/type/flip -> rgba16uint meta
}`,zo=t=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo; uniform highp usampler2D u_colormap;
uniform sampler2D u_palette; uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
in vec2 v_uv; flat in float v_light; in float v_depth; flat in int v_layer; ${be(t)}
${t?"flat in vec3 v_nrm; flat in int v_meta; flat in int v_type;":""}
${Ee}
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
  ${t?"o_nd=vec4(v_nrm, v_depth); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), uint(v_type), uint(v_meta));":""}
}`,Yo=t=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo;
uniform sampler2D u_palette; uniform int u_fixedMap; uniform int u_paletteRow; uniform float u_extralight;
uniform vec3 u_camRight;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform sampler2DArray u_pbrNormalAtlas; uniform sampler2DArray u_pbrOrmAtlas; uniform sampler2DArray u_pbrEmiAtlas;
uniform sampler2D u_pbrInfo;
in vec2 v_uv; flat in float v_light; in float v_depth; flat in int v_layer;
in vec3 v_wpos; flat in int v_mirror; flat in int v_fullbright; ${be(t)}
${t?"flat in vec3 v_nrm; flat in int v_meta; flat in int v_type;":""}
${Ee}
${zt}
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
  ${t?"o_nd=vec4(v_nrm, v_depth); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), uint(v_type), uint(v_meta));":""}
}`,$o=t=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_texInfo;
uniform sampler2D u_fuzzBg; uniform int u_fuzzTick;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform int u_holidayMode;
in vec2 v_uv; flat in float v_light; in float v_depth; flat in int v_layer; ${be(t)}
${t?"flat in vec3 v_nrm; flat in int v_meta; flat in int v_type;":""}
const int FUZZ_DY[50] = int[50](${ba.join(", ")});
const float FUZZ_DARKEN[50] = float[50](${Ra.join(", ")});
void main(){
  vec2 duvdx = dFdx(v_uv), duvdy = dFdy(v_uv);
  vec4 hdRect = texelFetch(u_hdInfo, ivec2(v_layer * 2, 0), 0);
  vec4 hdMeta = texelFetch(u_hdInfo, ivec2(v_layer * 2 + 1, 0), 0);
  // Holiday Spectres have taller billboards than their WAD patch, so only they cut out
  // with the upscaled alpha; every other pack keeps the original WAD silhouette.
  if(u_holidayMode != 0 && u_useUpscaled != 0 && hdMeta.x >= 0.0) {
    vec2 halfTexel = vec2(0.5) / max(hdMeta.zw, vec2(1.0));
    vec2 sampleUV = hdRect.xy + clamp(v_uv, halfTexel, vec2(1.0) - halfTexel) * hdRect.zw;
    vec4 hdTex = textureGrad(u_hdAtlas, vec3(sampleUV, hdMeta.x), duvdx * hdRect.zw, duvdy * hdRect.zw);
    if(hdTex.a < 0.5) discard;
  } else {
    vec2 size=texelFetch(u_texInfo,ivec2(v_layer,0),0).xy;
    ivec2 texel=ivec2(clamp(v_uv*size,vec2(0.0),size-vec2(1.0)));
    uvec2 idx=texelFetch(u_atlas,ivec3(texel,v_layer),0).rg;
    if(idx.g==0u) discard;
  }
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
  vec3 rgb=bg*FUZZ_DARKEN[fuzzIdx];
  if(u_holidayMode != 0) {
    float spark = float((colHash ^ (vy * 2654435761u)) & 255u) / 255.0;
    vec3 tint = spark < 0.33 ? vec3(0.32, 0.44, 0.56) : (spark > 0.66 ? vec3(0.48, 0.14, 0.16) : vec3(0.18, 0.42, 0.24));
    rgb = clamp(rgb + tint * (0.20 + 0.22 * spark), vec3(0.0), vec3(1.0));
  }
  fragColor=vec4(rgb,1.0);
  ${t?"o_nd=vec4(v_nrm, v_depth); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), uint(v_type), uint(v_meta));":""}
}`,qo=`#version 300 es
precision highp float;
uniform vec4 u_rect;
uniform vec2 u_hudScale;
out vec2 v_uv;
void main() {
  vec2 corners[6] = vec2[6](vec2(0,0), vec2(1,0), vec2(1,1), vec2(0,0), vec2(1,1), vec2(0,1));
  vec2 c = corners[gl_VertexID];
  vec2 px = u_rect.xy + c * u_rect.zw;
  vec2 ndc = vec2((px.x / ${dr}.0 * 2.0 - 1.0) * u_hudScale.x, (1.0 - px.y / ${mr}.0 * 2.0) * u_hudScale.y);
  gl_Position = vec4(ndc, 0.0, 1.0);
  v_uv = c;
}`,jo=t=>`#version 300 es
precision highp float; precision highp int;
uniform sampler2D u_bannerTex;
uniform int u_palRow;
uniform int u_cutoutOnly;
in vec2 v_uv;
${be(t)}
${Ee}
void main() {
  vec4 tex = texture(u_bannerTex, v_uv);
  if (tex.a < (u_cutoutOnly != 0 ? 0.35 : 0.02)) discard;
  vec3 rgb = applyDoomPaletteTint(tex.rgb, u_palRow);
  fragColor = vec4(rgb, u_cutoutOnly != 0 ? 1.0 : tex.a);
  ${t?`o_nd = vec4(0.0, 0.0, 0.0, 0.0); o_meta = uvec4(uvec2(v_uv * 65535.0), 0u, ${5}u);`:""}
}`,Ko=`#version 300 es
precision highp float;
layout(location=0) in vec4 a_rect; layout(location=1) in vec4 a_meta;
uniform vec2 u_hudScale;
out vec2 v_uv; out vec2 v_virtPos;
flat out int v_layer; flat out int v_palRow; flat out int v_sid; flat out int v_cmapRow; flat out int v_fuzz;
void main(){
  vec2 corners[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
  vec2 corner=corners[gl_VertexID];
  vec2 px=a_rect.xy+corner*a_rect.zw;
  vec2 ndc=vec2((px.x/${dr}.0*2.0-1.0)*u_hudScale.x, (1.0-px.y/${mr}.0*2.0)*u_hudScale.y);
  gl_Position=vec4(ndc, 0.0, 1.0);
  int packedLayer=int(a_meta.x);
  int packedPal=int(a_meta.y);
  v_uv=vec2(corner.x, corner.y*a_meta.w);
  v_virtPos=px;
  v_layer=packedLayer&0xffff; v_sid=packedLayer>>16;
  v_palRow=packedPal&0xff; v_fuzz=(packedPal>>8)&1;
  v_cmapRow=int(a_meta.z);
}`,Zo=t=>`#version 300 es
precision highp float; precision highp int; precision highp usampler2DArray; precision highp usampler2D; precision highp sampler2DArray;
uniform highp usampler2DArray u_atlas; uniform sampler2D u_sizes; uniform sampler2D u_palette;
uniform highp usampler2D u_colormap; uniform uint u_fuzzTick;
uniform sampler2DArray u_hdAtlas; uniform sampler2D u_hdInfo; uniform int u_useUpscaled;
uniform sampler2DArray u_pbrNormalAtlas; uniform sampler2DArray u_pbrOrmAtlas; uniform sampler2DArray u_pbrEmiAtlas;
uniform sampler2D u_pbrInfo; uniform int u_usePbr;
uniform float u_hudYaw; uniform float u_hudPlayerLight; uniform float u_hudExtraLight;
in vec2 v_uv; in vec2 v_virtPos;
flat in int v_layer; flat in int v_palRow; flat in int v_sid; flat in int v_cmapRow; flat in int v_fuzz; ${be(t)}
${Ee}
${fa}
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
  ${t?"o_nd=vec4(0.0,0.0,0.0,0.0); o_meta=uvec4(uvec2(clamp(v_uv,0.0,1.0)*65535.0), 0u, uint(v_sid));":""}
}`,Qo=new Set(["STBAR","STARMS","STFB0"]);function mo(t,h,I={}){let e=t.getContext("webgl2",{antialias:!1,alpha:!1})??(()=>{throw new Error("WebGL2 not available in this browser")})(),m=!!I.postProcessFactory;m&&!e.getExtension("EXT_color_buffer_float")&&console.warn("EXT_color_buffer_float unavailable \u2014 post-process G-buffer may fail"),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let R=m?e.getExtension("OES_draw_buffers_indexed"):null,y=h.lump("PLAYPAL"),g=h.lump("COLORMAP"),G=Math.floor(y.length/(256*3)),X=sr(y,0,G),B=ce(e,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,256,G,X),Z=Math.floor(g.length/256),$=ce(e,e.R8UI,e.RED_INTEGER,e.UNSIGNED_BYTE,256,Z,g.subarray(0,256*Z)),M=[["u_atlas",0],["u_texInfo",1],["u_sizes",1],["u_texTrans",2],["u_sectorLight",3],["u_colormap",4],["u_palette",5],["u_hdAtlas",6],["u_hdInfo",7],["u_pbrNormalAtlas",8],["u_fuzzBg",8],["u_pbrOrmAtlas",9],["u_pbrEmiAtlas",10],["u_pbrInfo",11]],F=(r,a)=>{let o=te(e,r,a);e.useProgram(o);for(let[s,c]of M){let i=e.getUniformLocation(o,s);i!==null&&e.uniform1i(i,c)}return{prog:o,mvp:e.getUniformLocation(o,"u_mvp"),fixedMap:e.getUniformLocation(o,"u_fixedMap"),paletteRow:e.getUniformLocation(o,"u_paletteRow"),extralight:e.getUniformLocation(o,"u_extralight"),useUpscaled:e.getUniformLocation(o,"u_useUpscaled"),usePbr:e.getUniformLocation(o,"u_usePbr"),pbrCamPos:e.getUniformLocation(o,"u_pbrCamPos"),pbrParams:e.getUniformLocation(o,"u_pbrParams"),pbrLightPosRad:e.getUniformLocation(o,"u_pbrLightPosRad[0]"),pbrLightColInt:e.getUniformLocation(o,"u_pbrLightColInt[0]"),camRight:e.getUniformLocation(o,"u_camRight"),fuzzTick:e.getUniformLocation(o,"u_fuzzTick"),right:e.getUniformLocation(o,"u_right"),forward:e.getUniformLocation(o,"u_forward"),tanHalfX:e.getUniformLocation(o,"u_tanHalfX"),tanHalfY:e.getUniformLocation(o,"u_tanHalfY"),vpRect:e.getUniformLocation(o,"u_vpRect"),skyLayer:e.getUniformLocation(o,"u_skyLayer"),hudScale:e.getUniformLocation(o,"u_hudScale"),hudYaw:e.getUniformLocation(o,"u_hudYaw"),hudPlayerLight:e.getUniformLocation(o,"u_hudPlayerLight"),hudExtraLight:e.getUniformLocation(o,"u_hudExtraLight"),holidayMode:e.getUniformLocation(o,"u_holidayMode")}},Re=F($e(m,!0),Oo(m)),Fe=F($e(m,m),so(m,!1)),Q=F($e(m,m),so(m,!0)),D=F($e(m,!0),co(m,!1)),J=F($e(m,!0),co(m,!0)),fe=m?null:F($e(!1,!0),ko()),L=F(Ho,fo(m)),N=F(Vo,fo(m)),le=F(Er(m),zo(m)),W=F(Er(m),Yo(m)),q=F(Er(m),$o(m)),ee=F(Ko,Zo(m)),De=!0,ue=te(e,qo,jo(m)),Ie=te(e,da,ma(m)),de=te(e,_a,va(m)),H=te(e,pa,Ta(m)),T=(r,a)=>e.getUniformLocation(r,a),me=lo(e),re=uo(e,m),ae=I.postProcessFactory?I.postProcessFactory(e):null,u=Ja(h,Ea(h)),f=new Map;for(let r=0;r<u.length;r++)f.set(u[r].name,r);let _=new Set(pr()),A=e.getExtension("EXT_texture_filter_anisotropic"),S=A?Math.min(4,e.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1,x=(r,a,o,s)=>{let c=e.createTexture();return e.bindTexture(e.TEXTURE_2D_ARRAY,c),e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA8,1,1,1),e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,1,1,1,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([r,a,o,s])),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.LINEAR),c},b=r=>ce(e,e.RGBA32F,e.RGBA,e.FLOAT,r.length/4,1,r),P=(r,a,o,s=!0,c=!1)=>{let i=na(r,a,Wt,o),l=e.createTexture();e.bindTexture(e.TEXTURE_2D_ARRAY,l),e.texStorage3D(e.TEXTURE_2D_ARRAY,Wt,e.RGBA8,r.pageSize,r.pageSize,r.pageCount);for(let d=0;d<i.length;d++)for(let n=0;n<i[d].levels.length;n++){let p=i[d].levels[n];e.texSubImage3D(e.TEXTURE_2D_ARRAY,n,0,0,d,p.width,p.height,1,e.RGBA,e.UNSIGNED_BYTE,p)}return c?(e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_LEVEL,0)):(e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_LEVEL,Wt-1),s&&A&&S>1&&e.texParameterf(e.TEXTURE_2D_ARRAY,A.TEXTURE_MAX_ANISOTROPY_EXT,S)),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),l},E=x(0,0,0,0),V=x(128,128,255,255),oe=x(255,192,0,255),qt=x(0,0,0,255),Ge=new Map,_e=new Map,xt=r=>{let a=Ge.get(r);return a||(a=new la(r),Ge.set(r,a)),a},To=(r,a,o)=>`${r??"wad"}|${a??""}|${o?"n":"l"}`,ho=(r,a,o)=>{let s=To(r,a,o),c=_e.get(s);return c||(c={key:s,baseUrl:r,overlayUrl:a,nearestFilter:o,sharedSet:null,sharedPromise:null},_e.set(s,c)),c},je=null,ie=null,Ae=b(K(1)),Ne=b(K(1)),Ke=b(K(1)),Rr=new Map,Be=new Map,Ze=r=>{let a=Rr.get(r);return a||(a=new sa(r),Rr.set(r,a)),a},xo=(r,a)=>`${r}|${a??""}`,Eo=(r,a=null)=>{let o=xo(r,a),s=Be.get(o);return s||(s={key:o,baseUrl:r,overlayUrl:a,spriteSet:null,hudSet:null,sharedPromise:null},Be.set(o,s)),s},j=null,Qe=b(K(1)),Je=b(K(1)),et=b(K(1)),z=[],jt=0,ge=0,Xe=!1,ne=!1,ve="off",We=null,ye=null,Kt=0,Zt=new Set,tt=()=>{for(let r of Zt)r(ne,ve)},rt=!1,O=!1,pe="off",Et=null,bt=null,Le=null,Qt=0,Jt=new Set,at=()=>{for(let r of Jt)r(O,pe)},Ar=!1,yr=!1,Oe=null,Rt=new Float32Array(3),ot=new Float32Array(4),it=new Float32Array(Ht*4),Lr=new Float32Array(Ht*4),nt=0,Ur=0,Pr=.8,Fr=0,At=(r,a)=>{let o=K(r+u.length);return a&&o.set(a,r*8),o},er=(r,a,o)=>{e.activeTexture(e.TEXTURE6),e.bindTexture(e.TEXTURE_2D_ARRAY,a??E),e.activeTexture(e.TEXTURE7),e.bindTexture(e.TEXTURE_2D,o),r.useUpscaled!==null&&e.uniform1i(r.useUpscaled,ne?1:0)},ke=r=>{r.pbrCamPos!==null&&e.uniform3fv(r.pbrCamPos,Rt),r.pbrParams!==null&&e.uniform4fv(r.pbrParams,ot),nt>0&&(r.pbrLightPosRad!==null&&e.uniform4fv(r.pbrLightPosRad,it.subarray(0,nt*4)),r.pbrLightColInt!==null&&e.uniform4fv(r.pbrLightColInt,Lr.subarray(0,nt*4)))},tr=(r,a)=>{e.activeTexture(e.TEXTURE8),e.bindTexture(e.TEXTURE_2D_ARRAY,r?.normalTex??V),e.activeTexture(e.TEXTURE9),e.bindTexture(e.TEXTURE_2D_ARRAY,r?.ormTex??oe),e.activeTexture(e.TEXTURE10),e.bindTexture(e.TEXTURE_2D_ARRAY,r?.emiTex??qt),e.activeTexture(e.TEXTURE11),e.bindTexture(e.TEXTURE_2D,a)},rr=new Float32Array(16),Dr=0,gr=-1,Sr=0,bo=["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...Va(),...pr(),...Ya(),...Ha(),...La(),...Pa(),...Xa(),...ja()],Ro=[...Ua(),...Wa()],yt=new Map,Cr=new Map,Se=[];{let r=1,a=1,o=new Set,s=[];for(let l of bo){if(o.has(l)||h.checkNumForName(l)<0)continue;o.add(l);let d=oa(h.lump(l));r=Math.max(r,d.width),a=Math.max(a,d.height),s.push({n:l,img:d,cat:_.has(l)?"sprites":"hud"})}for(let l of Ro){if(o.has(l)||h.checkNumForName(l)<0)continue;o.add(l);let d=ia(h.lump(l));r=Math.max(r,d.width),a=Math.max(a,d.height),s.push({n:l,img:d,cat:"flats"})}for(let l of[{n:$a,img:qa()},{n:Oa,img:ka()},{n:Tr,img:za()}])o.has(l.n)||(o.add(l.n),r=Math.max(r,l.img.width),a=Math.max(a,l.img.height),s.push({n:l.n,img:l.img,cat:"hud"}));let c=e.createTexture();e.bindTexture(e.TEXTURE_2D_ARRAY,c),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RG8UI,r,a,s.length);let i=new Float32Array(s.length*4);for(let l=0;l<s.length;l++){let{n:d,img:n,cat:p}=s[l];yt.set(d,n),Cr.set(d,l),Se.push({layer:l,category:p,name:d}),i[l*4]=n.width,i[l*4+1]=n.height,e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,l,n.width,n.height,1,e.RG_INTEGER,e.UNSIGNED_BYTE,n.data)}var Ao=c,yo=ce(e,e.RGBA32F,e.RGBA,e.FLOAT,s.length,1,i)}e.deleteTexture(Ke),Ke=b(K(Se.length)),e.deleteTexture(et),et=b(K(Se.length));async function wr(r){if(r.sharedSet)return!0;r.sharedPromise||(r.sharedPromise=(async()=>{let o=r.baseUrl?xt(r.baseUrl):null,s=r.overlayUrl?xt(r.overlayUrl):null,[c,i]=await Promise.all([o?o.loadManifest():Promise.resolve(null),s?s.loadManifest():Promise.resolve(null)]);if(o&&!c||s&&!i)return!1;let l=u.map((v,w)=>({layer:w,category:"sprites",name:v.name})),[d,n]=await Promise.all([kt(u.length,l,o,s),kt(Se.length,Se,o,s)]);if(!d||!n||d.loadedCount===0&&n.loadedCount===0&&(d.matchedCount>0||n.matchedCount>0))return!1;let p=!!(c&&(Object.keys(c.categories.walls).length>0||Object.keys(c.categories.flats).length>0)||i&&(Object.keys(i.categories.walls).length>0||Object.keys(i.categories.flats).length>0));return r.sharedSet={key:r.key,spriteTex:d.loadedCount>0?P(d.layout,d.bitmaps,void 0,!0,r.nearestFilter):null,spriteInfo:d.layout.infoData,hudTex:n.loadedCount>0?P(n.layout,n.bitmaps,void 0,!0,r.nearestFilter):null,hudInfo:n.layout.infoData,hasWorldAssets:p},!0})());let a=await r.sharedPromise;return a||(r.sharedPromise=null),a}let Mr=(r,a)=>Xe&&We===r.key&&a===ge;function ar(r){let a=r.sharedSet;e.deleteTexture(Ne),Ne=b(At(z.length,a.spriteInfo)),e.deleteTexture(Ke),Ke=b(a.hudInfo),ye=r.key,(!ne||ve!=="on")&&(ne=!0,ve="on",tt())}async function Ir(r,a){let o=r.sharedSet;if(!o||!Mr(r,a))return"stale";if(z.length===0||!o.hasWorldAssets)return ie&&(e.deleteTexture(ie),ie=null),je=r.key,e.deleteTexture(Ae),Ae=b(K(Math.max(1,z.length))),ar(r),"ok";let s=r.baseUrl?xt(r.baseUrl):null,c=r.overlayUrl?xt(r.overlayUrl):null,i=z.map((n,p)=>({layer:p,category:n.category==="flats"?"flats":"walls",name:n.name,skyWrapX:p===jt})),l=await kt(z.length,i,s,c);if(!Mr(r,a))return"stale";if(!l)return"failed";let d=l.loadedCount>0?P(l.layout,l.bitmaps,void 0,!0,r.nearestFilter):null;return ie&&e.deleteTexture(ie),ie=d,je=r.key,e.deleteTexture(Ae),Ae=b(l.layout.infoData),ar(r),"ok"}let or=new Map,Lo=(r,a,o,s)=>{let c=or.get(r);return c||(c=Vt(Se.length,a,o,s).then(i=>!i||i.matchedCount>0&&i.loadedCount===0?null:{key:r,normalTex:i.loadedCount>0?P(i.layout,i.normalBitmaps,"#8080ff",!1):x(128,128,255,255),ormTex:i.loadedCount>0?P(i.layout,i.ormBitmaps,"#ffc000",!1):x(255,192,0,255),emiTex:i.emissiveCount>0?P(i.layout,i.emissiveBitmaps,"#000000",!1):x(0,0,0,255),infoData:i.layout.infoData}),or.set(r,c),c.then(i=>{i||or.delete(r)})),c};async function Gr(r){if(r.spriteSet&&r.hudSet)return!0;r.sharedPromise||(r.sharedPromise=(async()=>{let o=Ze(r.baseUrl),s=r.overlayUrl?Ze(r.overlayUrl):null,[c,i]=await Promise.all([o.loadManifest(),s?s.loadManifest():Promise.resolve(null)]);if(!c||s&&!i)return!1;let l=u.map((U,Xt)=>({layer:Xt,category:"sprites",name:U.name})),d=[];for(let U of Se)!_.has(U.name)&&!Qo.has(U.name)||d.push({layer:U.layer,category:U.category,name:U.name,hudShade:!0});let n=!!i&&d.some(U=>i.categories[U.category]?.[U.name.toUpperCase()]),p=`${r.baseUrl}|${n?r.overlayUrl:""}`,[v,w]=await Promise.all([Vt(u.length,l,o,s),Lo(p,d,o,n?s:null)]);return!v||v.matchedCount>0&&v.loadedCount===0||!w?!1:(r.spriteSet={key:r.key,normalTex:v.loadedCount>0?P(v.layout,v.normalBitmaps,"#8080ff",!0):x(128,128,255,255),ormTex:v.loadedCount>0?P(v.layout,v.ormBitmaps,"#ffc000",!1):x(255,192,0,255),emiTex:v.emissiveCount>0?P(v.layout,v.emissiveBitmaps,"#000000",!1):x(0,0,0,255),infoData:v.layout.infoData},r.hudSet=w,!0)})());let a=await r.sharedPromise;return a||(r.sharedPromise=null),a}let Nr=(r,a)=>rt&&bt===r.key&&a===ge;function ir(r){e.deleteTexture(Je),Je=b(At(z.length,r.spriteSet?.infoData??null)),r.hudSet&&(e.deleteTexture(et),et=b(r.hudSet.infoData)),Le=r.key,(!O||pe!=="on")&&(O=!0,pe="on",at())}async function Br(r,a){if(!r.spriteSet||!Nr(r,a))return"stale";if(z.length===0)return ir(r),"ok";let o=Ze(r.baseUrl),s=r.overlayUrl?Ze(r.overlayUrl):null,c=z.map((p,v)=>({layer:v,category:p.category==="flats"?"flats":"walls",name:p.name,skyWrapX:v===jt,liquid:p.category==="flats"&&ha(p.name)})),i=await Vt(z.length,c,o,s);if(!Nr(r,a))return"stale";if(!i||i.matchedCount>0&&i.loadedCount===0)return"failed";let l=i.loadedCount>0?P(i.layout,i.normalBitmaps,"#8080ff",!0):x(128,128,255,255),d=i.loadedCount>0?P(i.layout,i.ormBitmaps,"#ffc000",!1):x(255,192,0,255),n=i.emissiveCount>0?P(i.layout,i.emissiveBitmaps,"#000000",!1):x(0,0,0,255);return j&&(e.deleteTexture(j.normalTex),e.deleteTexture(j.ormTex),e.deleteTexture(j.emiTex)),j={key:r.key,normalTex:l,ormTex:d,emiTex:n,infoData:i.layout.infoData},e.deleteTexture(Qe),Qe=b(i.layout.infoData),ir(r),"ok"}async function Xr(r){let a=++Kt;if(Xe=r.enabled,!r.enabled)return ne=!1,ve="off",tt(),!1;let o=r.manifestUrl??(r.overlayManifestUrl?null:Ot),s=r.overlayManifestUrl??null,c=!!r.nearestFilter,i=ho(o,s,c);if(We=i.key,ne&&ve==="on"&&ye===i.key&&(z.length===0||je===i.key))return!0;ve="loading",tt();let l=await wr(i);if(a!==Kt||!Xe)return!1;if(!l)return ne=!1,ve="error",tt(),!1;if(z.length>0&&je===i.key)return ar(i),!0;let d=await Ir(i,ge);return a!==Kt||!Xe?!1:d==="failed"?(ne=!1,ve="error",tt(),!1):d==="ok"}let Uo={get enabled(){return ne},get status(){return ve},get manifest(){let r=We?_e.get(We):null,a=r?.overlayUrl??r?.baseUrl??Ot;return Ge.get(a)?.manifest??null},setEnabled(r){return Xr({enabled:r,manifestUrl:Ot})},setConfig:Xr,toggle(){return this.setEnabled(!Xe)},onChange(r){return Zt.add(r),()=>{Zt.delete(r)}}},Po={get enabled(){return O},get status(){return pe},get activeManifestUrl(){return Et},get manifest(){return Et?Ze(Et).manifest:null},async setConfig(r){let a=++Qt;if(rt=r.enabled,!r.enabled)return O=!1,pe="off",at(),!0;let o=r.manifestUrl??ua,s=r.overlayManifestUrl??null,c=Eo(o,s);if(Et=o,bt=c.key,O&&pe==="on"&&Le===c.key&&(z.length===0||j?.key===c.key))return!0;pe="loading",at();let i=await Gr(c);if(a!==Qt||!rt)return!1;if(!i)return O=!1,pe="error",at(),!1;if(z.length>0&&j?.key===c.key)return ir(c),!0;let l=await Br(c,ge);return a!==Qt||!rt?!1:l==="failed"?(O=!1,pe="error",at(),!1):l==="ok"},onChange(r){return Jt.add(r),()=>{Jt.delete(r)}}},Ce=null,He=null,Lt=null,Ut=null,lt=null,nr=null,ut=null,lr=null,ur=0,Te=0,we=0,Ve=0,Pt=0,st=0,Ft=0,Wr=0,k=0,C=0,he=0,Ue=0,xe=1,Y=1,Or=0,kr=0,Hr=1,Vr=1,Dt=1,gt=1,zr=0,ct=null,ft=null,dt=null,mt=null,_t=null,vt=null,Yr=e.createVertexArray(),$r=e.createVertexArray(),qr=e.createBuffer(),St=0,jr=e.createVertexArray(),Kr=e.createBuffer(),Ct=0,wt=new Float32Array(512*8);e.bindVertexArray(jr),e.bindBuffer(e.ARRAY_BUFFER,Kr),e.enableVertexAttribArray(0),e.vertexAttribDivisor(0,1),e.vertexAttribPointer(0,4,e.FLOAT,!1,32,0),e.enableVertexAttribArray(1),e.vertexAttribDivisor(1,1),e.vertexAttribPointer(1,4,e.FLOAT,!1,32,16),e.bindVertexArray(null),e.bindVertexArray($r),e.bindBuffer(e.ARRAY_BUFFER,qr);for(let r=0;r<4;r++)e.enableVertexAttribArray(r),e.vertexAttribDivisor(r,1);e.bindVertexArray(null);let Zr=e.createVertexArray(),Fo=e.createBuffer(),Mt=0,Qr=e.createVertexArray(),Do=e.createBuffer(),It=0,Jr=e.createVertexArray(),go=e.createBuffer(),Gt=0,Nt=null;function So(r){Mt=r.wallLights.wireVertexCount,e.bindVertexArray(Zr),e.bindBuffer(e.ARRAY_BUFFER,Fo),e.bufferData(e.ARRAY_BUFFER,r.wallLights.wireVertices,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,pt,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,pt,12),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,1,e.FLOAT,!1,pt,24),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,1,e.FLOAT,!1,pt,28),It=r.wallLights.haloCount,e.bindVertexArray(Qr),e.bindBuffer(e.ARRAY_BUFFER,Do),e.bufferData(e.ARRAY_BUFFER,r.wallLights.haloInstances,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribDivisor(0,1),e.vertexAttribPointer(0,4,e.FLOAT,!1,cr,0),e.enableVertexAttribArray(1),e.vertexAttribDivisor(1,1),e.vertexAttribPointer(1,4,e.FLOAT,!1,cr,16),Gt=r.snow.count,e.bindVertexArray(Jr),e.bindBuffer(e.ARRAY_BUFFER,go),e.bufferData(e.ARRAY_BUFFER,r.snow.instances,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribDivisor(0,1),e.vertexAttribPointer(0,4,e.FLOAT,!1,fr,0),e.enableVertexAttribArray(1),e.vertexAttribDivisor(1,1),e.vertexAttribPointer(1,4,e.FLOAT,!1,fr,16),e.bindVertexArray(null)}function Bt(r,a,o,s=e.LINEAR){let c=e.createTexture();return e.bindTexture(e.TEXTURE_2D,c),e.texImage2D(e.TEXTURE_2D,0,r,k,C,0,a,o,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),c}function ea(){let r=Math.min(window.devicePixelRatio,2);k=t.width=Math.max(1,Math.floor(t.clientWidth*r)),C=t.height=Math.max(1,Math.floor(t.clientHeight*r)),me.resize(k,C),vt&&e.deleteTexture(vt),vt=Bt(e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,e.NEAREST),ae&&(ft&&e.deleteTexture(ft),dt&&e.deleteTexture(dt),mt&&e.deleteTexture(mt),_t&&e.deleteRenderbuffer(_t),ct&&e.deleteFramebuffer(ct),ft=Bt(e.RGBA8,e.RGBA,e.UNSIGNED_BYTE),dt=Bt(e.RGBA16F,e.RGBA,e.HALF_FLOAT),mt=Bt(e.RGBA16UI,e.RGBA_INTEGER,e.UNSIGNED_SHORT,e.NEAREST),_t=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,_t),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,k,C),ct=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,ct),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,ft,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,dt,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT2,e.TEXTURE_2D,mt,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,_t),e.bindFramebuffer(e.FRAMEBUFFER,null),ae.setInputs(ft,dt,mt))}function Co(r){let a=Number(e.getParameter(e.MAX_ARRAY_TEXTURE_LAYERS)||256);if(r.length>a)throw new Error(`Level requires ${r.length} texture array layers, exceeding WebGL2 MAX_ARRAY_TEXTURE_LAYERS (${a}).`);let o=1,s=1;for(let i of r)o=Math.max(o,i.width),s=Math.max(s,i.height);Ce&&e.deleteTexture(Ce),Ce=e.createTexture(),e.bindTexture(e.TEXTURE_2D_ARRAY,Ce),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RG8UI,o,s,r.length);let c=new Float32Array(r.length*4);for(let i=0;i<r.length;i++){let l=r[i];c[i*4]=l.width,c[i*4+1]=l.height,c[i*4+2]=l.leftOffset,c[i*4+3]=l.topOffset,e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,l.width,l.height,1,e.RG_INTEGER,e.UNSIGNED_BYTE,l.data)}He&&e.deleteTexture(He),He=ce(e,e.RGBA32F,e.RGBA,e.FLOAT,r.length,1,c)}function ta(){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,Ce),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,He),e.activeTexture(e.TEXTURE4),e.bindTexture(e.TEXTURE_2D,$),e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,B)}return ea(),{clipZeroToOne:!1,patchOf:yt,get width(){return k},get height(){return C},automap:re,postProcess:ae??void 0,upscaled:Uo,pbr:Po,setPbrLighting(r,a,o,s,c,i=0,l=.8,d=0){if(Ur=i,Pr=l,Fr=d,!O){nt=0;return}Rt[0]=r[0],Rt[1]=r[1],Rt[2]=r[2];let n=Math.min(s,Ht);nt=n,ot[0]=n,ot[1]=c,ot[2]=1,ot[3]=0;for(let p=0;p<n;p++){let v=p*4;it[v]=a[v],it[v+1]=a[v+1],it[v+2]=a[v+2];let w=Math.max(a[v+3],1);it[v+3]=1/(w*w)}n>0&&Lr.set(o.subarray(0,n*4),0)},setChristmasMode(r,a=!1){Ar=r,yr=a},setHolidayBanner(r,a=!1){if(Oe&&(e.deleteTexture(Oe),Oe=null),!r||r.width<=0||r.height<=0)return;let o=e.createTexture();e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r);let s=a?e.NEAREST:e.LINEAR;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),Oe=o},drawChristmasEffects(r,a,o,s,c){let i=c?.wallLights??!0,l=c?.outdoorSnow??!0,d=c?.retroStyle??yr,n=c?.phase!=="translucent",p=c?.phase!=="opaque";if(!i&&!l)return;Nt&&(So(Nt.christmas),Nt=null),e.viewport(he,C-Ue-Y,xe,Y),e.enable(e.DEPTH_TEST),e.depthFunc(e.LESS),e.disable(e.CULL_FACE),n&&i&&Mt>0&&(e.depthMask(!0),e.disable(e.BLEND),e.useProgram(Ie),e.uniformMatrix4fv(T(Ie,"u_mvp"),!1,r),e.uniform1f(T(Ie,"u_time"),s),e.bindVertexArray(Zr),e.drawArrays(e.TRIANGLES,0,Mt));let v=U=>{e.depthMask(!1),m&&e.drawBuffers([e.COLOR_ATTACHMENT0,e.NONE,e.NONE]),e.enable(e.BLEND),U?e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE_MINUS_SRC_ALPHA):e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA)},w=()=>{e.disable(e.BLEND),m&&e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1,e.COLOR_ATTACHMENT2]),e.depthMask(!0)};p&&i&&It>0&&(v(!0),e.useProgram(de),e.uniformMatrix4fv(T(de,"u_mvp"),!1,r),e.uniform3f(T(de,"u_camRight"),a[0],a[1],a[2]),e.uniform3f(T(de,"u_camUp"),o[0],o[1],o[2]),e.uniform1f(T(de,"u_time"),s),e.uniform1i(T(de,"u_cutoutOnly"),0),e.bindVertexArray(Qr),e.drawArraysInstanced(e.TRIANGLES,0,6,It),w()),p&&l&&Gt>0&&(v(!1),e.useProgram(H),e.uniformMatrix4fv(T(H,"u_mvp"),!1,r),e.uniform3f(T(H,"u_camRight"),a[0],a[1],a[2]),e.uniform3f(T(H,"u_camUp"),o[0],o[1],o[2]),e.uniform1f(T(H,"u_time"),s),e.uniform1f(T(H,"u_retroMode"),d?1:0),e.uniform1i(T(H,"u_cutoutOnly"),0),e.bindVertexArray(Jr),e.drawArraysInstanced(e.TRIANGLES,0,6,Gt),w()),e.bindVertexArray(null)},spriteLayerOf(r){let a=f.get(r);return a===void 0?void 0:Wr+a},resize:ea,setLevel(r,a){ge++,Ft=a,st=r.textures.length,Wr=r.textures.length,ur=r.count,Te=r.opaqueCount,we=r.liquidCount,Ve=r.maskedCount,Pt=r.skyCount,z=r.textures,jt=r.skyLayer,ie&&(e.deleteTexture(ie),ie=null),je=null;let o=ye?_e.get(ye)??null:null;e.deleteTexture(Ae),Ae=b(K(r.textures.length)),e.deleteTexture(Ne),Ne=b(At(r.textures.length,o?.sharedSet?.spriteInfo??null)),j&&(e.deleteTexture(j.normalTex),e.deleteTexture(j.ormTex),e.deleteTexture(j.emiTex),j=null);let s=Le?Be.get(Le)?.spriteSet?.infoData??null:null;e.deleteTexture(Qe),Qe=b(K(r.textures.length)),e.deleteTexture(Je),Je=b(At(r.textures.length,s)),Co([...r.textures,...u]);let c=We?_e.get(We)??null:null;if(Xe&&c){let n=ge;wr(c).then(p=>{p&&Ir(c,n)})}let i=bt?Be.get(bt)??null:null;if(rt&&i){let n=ge;Gr(i).then(p=>{p&&Br(i,n)})}Mt=It=Gt=0,Nt=r,lt||(lt=e.createVertexArray(),nr=e.createBuffer()),e.bindVertexArray(lt),e.bindBuffer(e.ARRAY_BUFFER,nr),e.bufferData(e.ARRAY_BUFFER,r.vertices,e.STATIC_DRAW);let l=xa(m);e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,l,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,l,12),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,1,e.FLOAT,!1,l,20),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,1,e.FLOAT,!1,l,24),e.enableVertexAttribArray(4),e.vertexAttribPointer(4,1,e.FLOAT,!1,l,28),m&&(e.enableVertexAttribArray(5),e.vertexAttribPointer(5,1,e.FLOAT,!1,l,32)),ut||(ut=e.createVertexArray(),lr=e.createBuffer()),e.bindVertexArray(ut),e.bindBuffer(e.ARRAY_BUFFER,lr),e.bufferData(e.ARRAY_BUFFER,r.skyVertices,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,12,0),e.bindVertexArray(null);let d=new Uint32Array(st);for(let n=0;n<st;n++)d[n]=n;Ut&&e.deleteTexture(Ut),Ut=ce(e,e.R32UI,e.RED_INTEGER,e.UNSIGNED_INT,st,1,d),Lt&&e.deleteTexture(Lt),Lt=ce(e,e.R32F,e.RED,e.FLOAT,Ft,1,new Float32Array(Ft))},updateGeometry(r){ur=r.count,Te=r.opaqueCount,we=r.liquidCount,Ve=r.maskedCount,Pt=r.skyCount,e.bindVertexArray(lt),e.bindBuffer(e.ARRAY_BUFFER,nr),e.bufferData(e.ARRAY_BUFFER,r.vertices,e.STATIC_DRAW),e.bindVertexArray(ut),e.bindBuffer(e.ARRAY_BUFFER,lr),e.bufferData(e.ARRAY_BUFFER,r.skyVertices,e.STATIC_DRAW),e.bindVertexArray(null)},setGamma(r){let a=sr(y,r,G);e.bindTexture(e.TEXTURE_2D,B),e.texSubImage2D(e.TEXTURE_2D,0,0,0,256,G,e.RGBA,e.UNSIGNED_BYTE,a)},setViewRect(r,a,o,s){if(k<=0||C<=0)return;let c=k*Dt,i=C*gt,l=(k-c)*.5,d=(C-i)*.5,n=Math.max(0,Math.min(k-1,Math.round(l+r/320*c))),p=Math.max(0,Math.min(C-1,Math.round(d+a/200*i))),v=Math.max(n+1,Math.min(k,Math.round(l+(r+o)/320*c))),w=Math.max(p+1,Math.min(C,Math.round(d+(a+s)/200*i)));he=n,Ue=p,xe=v-n,Y=w-p;let U=C-w;e.enable(e.SCISSOR_TEST),e.viewport(n,U,v-n,w-p),e.scissor(n,U,v-n,w-p)},resetViewRect(){e.disable(e.SCISSOR_TEST),he=Or,Ue=kr,xe=Hr,Y=Vr,e.viewport(0,0,k,C)},isMelting:()=>me.melting(),requestWipe:()=>me.request(),beginFrame(r){ae?(me.capture(),e.bindFramebuffer(e.FRAMEBUFFER,ct),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1,e.COLOR_ATTACHMENT2])):me.beginScene(),e.disable(e.SCISSOR_TEST),e.viewport(0,0,k,C),e.disable(e.BLEND),e.depthMask(!0),ae?(e.clearBufferfv(e.COLOR,0,[r?1:0,0,r?1:0,1]),e.clearBufferfv(e.COLOR,1,[0,0,0,0]),e.clearBufferuiv(e.COLOR,2,[0,0,0,0]),e.clearBufferfv(e.DEPTH,0,[1])):(e.clearColor(r?1:0,0,r?1:0,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT))},setViewport(r,a,o,s,c,i,l){he=r,Ue=a,xe=o,Y=s,Or=r,kr=a,Hr=o,Vr=s,Dt=c,gt=i,zr=l>>>0},hudBeginFrame:()=>{},drawSky(r,a,o,s,c,i,l,d){let n=C-Ue-Y;e.viewport(he,n,xe,Y),e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,Ce),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,He),e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,B),e.activeTexture(e.TEXTURE6),e.bindTexture(e.TEXTURE_2D_ARRAY,ie??E),e.activeTexture(e.TEXTURE7),e.bindTexture(e.TEXTURE_2D,Ae);let p=v=>{e.uniform3fv(v.right,a),e.uniform3fv(v.forward,s),e.uniform1f(v.tanHalfX,c),e.uniform1f(v.tanHalfY,i),e.uniform4f(v.vpRect,he,n,xe,Y),e.uniform1i(v.skyLayer,l),e.uniform1i(v.paletteRow,d),e.uniform1i(v.useUpscaled,ne?1:0)};Pt>0&&(e.depthFunc(e.LESS),e.depthMask(!0),e.enable(e.CULL_FACE),e.cullFace(e.BACK),e.frontFace(e.CCW),e.useProgram(L.prog),e.uniformMatrix4fv(L.mvp,!1,r),p(L),e.bindVertexArray(ut),e.drawArrays(e.TRIANGLES,0,Pt),e.disable(e.CULL_FACE)),e.depthFunc(e.LEQUAL),e.depthMask(!1),e.useProgram(N.prog),p(N),e.bindVertexArray(Yr),e.drawArrays(e.TRIANGLES,0,3),e.depthMask(!0),e.depthFunc(e.LESS)},drawWorld(r,a,o,s,c,i){e.viewport(he,C-Ue-Y,xe,Y),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,Ut),e.texSubImage2D(e.TEXTURE_2D,0,0,0,st,1,e.RED_INTEGER,e.UNSIGNED_INT,i),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,Lt),e.texSubImage2D(e.TEXTURE_2D,0,0,0,Ft,1,e.RED,e.FLOAT,c),ta(),e.activeTexture(e.TEXTURE6),e.bindTexture(e.TEXTURE_2D_ARRAY,ie??E),e.activeTexture(e.TEXTURE7),e.bindTexture(e.TEXTURE_2D,Ae),e.enable(e.DEPTH_TEST),e.depthFunc(e.LESS),e.depthMask(!0),e.disable(e.BLEND),e.bindVertexArray(lt);let l=n=>{e.useProgram(n.prog),e.uniformMatrix4fv(n.mvp,!1,r),e.uniform1i(n.fixedMap,o),e.uniform1i(n.paletteRow,a),e.uniform1f(n.extralight,s),e.uniform1i(n.useUpscaled,ne?1:0)},d=Te+we;if(!O)d>0&&(e.enable(e.CULL_FACE),e.cullFace(e.BACK),e.frontFace(e.CCW),l(Fe),e.drawArrays(e.TRIANGLES,0,d)),Ve>0&&(e.disable(e.CULL_FACE),l(Q),e.drawArrays(e.TRIANGLES,d,Ve));else{tr(j,Qe);let n=!!ae?.isWaterPbrEnabled(),p=De&&d>0;p&&(e.enable(e.CULL_FACE),e.cullFace(e.BACK),e.frontFace(e.CCW),e.colorMask(!1,!1,!1,!1),e.useProgram(Re.prog),e.uniformMatrix4fv(Re.mvp,!1,r),e.drawArrays(e.TRIANGLES,0,d),e.colorMask(!0,!0,!0,!0),e.depthFunc(e.LEQUAL),e.depthMask(!1)),e.enable(e.CULL_FACE),e.cullFace(e.BACK),e.frontFace(e.CCW),ae?n?(Te>0&&(l(D),ke(D),e.drawArrays(e.TRIANGLES,0,Te)),we>0&&(l(Fe),e.drawArrays(e.TRIANGLES,Te,we))):d>0&&(l(D),ke(D),e.drawArrays(e.TRIANGLES,0,d)):(Te>0&&(l(D),ke(D),e.drawArrays(e.TRIANGLES,0,Te)),we>0&&fe&&(l(fe),ke(fe),e.drawArrays(e.TRIANGLES,Te,we))),p&&(e.depthFunc(e.LESS),e.depthMask(!0)),Ve>0&&(e.disable(e.CULL_FACE),l(J),ke(J),e.drawArrays(e.TRIANGLES,d,Ve))}e.disable(e.CULL_FACE),rr=r,Dr=a,gr=o,Sr=s},drawSprites(r,a,o,s,c){let i=a+o;if(i<=0)return;let l=ye?_e.get(ye)?.sharedSet?.spriteTex??null:null;e.viewport(he,C-Ue-Y,xe,Y),e.bindVertexArray($r),e.bindBuffer(e.ARRAY_BUFFER,qr);let d=i*24;if(d>St&&(St=Math.max(d,St*2||4096),e.bufferData(e.ARRAY_BUFFER,St,e.DYNAMIC_DRAW)),e.bufferSubData(e.ARRAY_BUFFER,0,r.subarray(0,i*6)),a>0){e.vertexAttribPointer(0,3,e.FLOAT,!1,24,0),e.vertexAttribPointer(1,1,e.FLOAT,!1,24,12),e.vertexAttribPointer(2,1,e.FLOAT,!1,24,16),e.vertexAttribPointer(3,1,e.FLOAT,!1,24,20),e.enable(e.DEPTH_TEST),e.depthFunc(e.LESS),e.depthMask(!0),e.disable(e.BLEND),e.disable(e.CULL_FACE);let n=O?W:le;if(e.useProgram(n.prog),e.uniformMatrix4fv(n.mvp,!1,rr),e.uniform3fv(n.camRight,s),e.uniform1i(n.fixedMap,gr),e.uniform1i(n.paletteRow,Dr),e.uniform1f(n.extralight,Sr),ta(),er(n,l,Ne),O){let p=Le?Be.get(Le)?.spriteSet??null:null;tr(p,Je),ke(n)}e.drawArraysInstanced(e.TRIANGLES,0,6,a)}if(o>0){e.readBuffer(e.COLOR_ATTACHMENT0),e.activeTexture(e.TEXTURE8),e.bindTexture(e.TEXTURE_2D,vt),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,k,C);let n=a*24;e.vertexAttribPointer(0,3,e.FLOAT,!1,24,n+0),e.vertexAttribPointer(1,1,e.FLOAT,!1,24,n+12),e.vertexAttribPointer(2,1,e.FLOAT,!1,24,n+16),e.vertexAttribPointer(3,1,e.FLOAT,!1,24,n+20),e.enable(e.DEPTH_TEST),e.depthFunc(e.LESS),e.depthMask(!1),e.disable(e.BLEND),e.useProgram(q.prog),e.uniformMatrix4fv(q.mvp,!1,rr),e.uniform3fv(q.camRight,s),e.uniform1i(q.fuzzTick,c|0),e.uniform1i(q.holidayMode,Ar?1:0),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,Ce),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,He),er(q,l,Ne),e.activeTexture(e.TEXTURE8),e.bindTexture(e.TEXTURE_2D,vt),e.drawArraysInstanced(e.TRIANGLES,0,6,o),e.depthMask(!0)}e.bindVertexArray(null)},drawAutomap(){e.viewport(he,C-Ue-Y,xe,Y),re.draw()},drawHud(r,a){if(r.length===0)return;e.viewport(0,0,k,C),e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE);let o=!m||!!R;R?(R.enableiOES(e.BLEND,0),R.disableiOES(e.BLEND,1),R.disableiOES(e.BLEND,2),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA)):m?e.disable(e.BLEND):(e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA));let s=ye?_e.get(ye)?.sharedSet?.hudTex??null:null,c=O&&Le?Be.get(Le)?.hudSet??null:null,i=r.length*8;if(i>wt.length){let n=wt.length;for(;n<i;)n*=2;wt=new Float32Array(n)}let l=n=>{if(n.length===0)return;let p=0,v=wt;for(let U of n){let Xt=Cr.get(U.name),Me=yt.get(U.name);if(Xt===void 0||!Me)continue;let ra=U.w??Me.width,aa=U.h??Me.height,ze=ya(U.x-Me.leftOffset*(ra/Me.width),U.y-Me.topOffset*(aa/Me.height),ra,aa,U.clipBottom);if(!ze)continue;let Pe=p*8;v[Pe]=ze.x,v[Pe+1]=ze.y,v[Pe+2]=ze.w,v[Pe+3]=ze.h,v[Pe+4]=Xt|(U.sid??5)<<16,v[Pe+5]=a&255|(U.fuzz?256:0),v[Pe+6]=U.cmapRow??-1,v[Pe+7]=ze.vMax,p++}if(p===0)return;e.bindVertexArray(jr),e.bindBuffer(e.ARRAY_BUFFER,Kr);let w=p*32;w>Ct&&(Ct=Math.max(w,Ct*2||4096),e.bufferData(e.ARRAY_BUFFER,Ct,e.DYNAMIC_DRAW)),e.bufferSubData(e.ARRAY_BUFFER,0,v.subarray(0,p*8)),e.useProgram(ee.prog),e.uniform2f(ee.hudScale,Dt,gt),e.uniform1ui(ee.fuzzTick,zr),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,Ao),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,yo),e.activeTexture(e.TEXTURE4),e.bindTexture(e.TEXTURE_2D,$),e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,B),er(ee,s,Ke),e.uniform1i(ee.usePbr,O?1:0),O&&(tr(c,et),e.uniform1f(ee.hudYaw,Ur),e.uniform1f(ee.hudPlayerLight,Pr),e.uniform1f(ee.hudExtraLight,Fr)),e.drawArraysInstanced(e.TRIANGLES,0,6,p)},d=[];for(let n of r)if(n.name===Tr&&Oe){l(d),d=[];let p=yt.get(n.name),v=n.w??p?.width??256,w=n.h??p?.height??58;e.useProgram(ue),e.uniform4f(T(ue,"u_rect"),n.x,n.y,v,w),e.uniform2f(T(ue,"u_hudScale"),Dt,gt),e.uniform1i(T(ue,"u_palRow"),a&255),e.uniform1i(T(ue,"u_cutoutOnly"),o?0:1),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,Oe),e.uniform1i(T(ue,"u_bannerTex"),0),e.bindVertexArray(Yr),e.drawArrays(e.TRIANGLES,0,6)}else d.push(n);l(d),e.bindVertexArray(null),e.disable(e.BLEND)},present:r=>{ae&&ae.render(me.sceneFramebuffer(),k,C,r),me.present(r),e.flush()}}}var Jo=`#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.0:-1.0, gl_VertexID==2?3.0:-1.0); gl_Position=vec4(p,0.0,1.0); }`,vo=`#version 300 es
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
`,ei=`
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
`,_o=vo.split(`
`).length-1;function po(t){let h=eo.filter(u=>typeof u.glsl=="string"),I=t.createVertexArray(),e=t.createTexture();t.bindTexture(t.TEXTURE_2D_ARRAY,e);let m=new Uint8Array(1024*1024*4*xr);to().forEach((u,f)=>m.set(u,f*1024*1024*4)),t.texImage3D(t.TEXTURE_2D_ARRAY,0,t.RGBA8,1024,1024,xr,0,t.RGBA,t.UNSIGNED_BYTE,m),t.generateMipmap(t.TEXTURE_2D_ARRAY),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_WRAP_S,t.REPEAT),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_WRAP_T,t.REPEAT);let R=[t.TEXTURE_CUBE_MAP_POSITIVE_X,t.TEXTURE_CUBE_MAP_NEGATIVE_X,t.TEXTURE_CUBE_MAP_POSITIVE_Y,t.TEXTURE_CUBE_MAP_NEGATIVE_Y,t.TEXTURE_CUBE_MAP_POSITIVE_Z,t.TEXTURE_CUBE_MAP_NEGATIVE_Z],y={};for(let u of["2d","array","cube","3d"]){let f=t[Tt[u].glTarget],_=t.createTexture();t.bindTexture(f,_);let A=new Uint8Array([0,0,0,255]);if(u==="2d")t.texImage2D(f,0,t.RGBA8,1,1,0,t.RGBA,t.UNSIGNED_BYTE,A);else if(u==="cube")for(let S of R)t.texImage2D(S,0,t.RGBA8,1,1,0,t.RGBA,t.UNSIGNED_BYTE,A);else t.texImage3D(f,0,t.RGBA8,1,1,1,0,t.RGBA,t.UNSIGNED_BYTE,A);t.texParameteri(f,t.TEXTURE_MIN_FILTER,t.LINEAR),y[u]=_}let g=u=>{let f=new Uint8Array(u.reduce((A,S)=>A+S.length,0)),_=0;for(let A of u)f.set(A,_),_+=A.length;return f},G=u=>{let f=u.spec.kind,_=t[Tt[f].glTarget],A=t.createTexture();t.bindTexture(_,A);let{width:S,height:x,images:b}=u;f==="2d"&&u.spec.explicitMips?(b.forEach((E,V)=>t.texImage2D(_,V,t.RGBA8,Math.max(1,S>>V),Math.max(1,x>>V),0,t.RGBA,t.UNSIGNED_BYTE,E)),t.texParameteri(_,t.TEXTURE_MAX_LEVEL,b.length-1)):f==="2d"?(t.texImage2D(_,0,t.RGBA8,S,x,0,t.RGBA,t.UNSIGNED_BYTE,b[0]),t.generateMipmap(_)):f==="cube"?(b.forEach((E,V)=>t.texImage2D(R[V],0,t.RGBA8,S,x,0,t.RGBA,t.UNSIGNED_BYTE,E)),t.generateMipmap(_)):(t.texImage3D(_,0,t.RGBA8,S,x,b.length,0,t.RGBA,t.UNSIGNED_BYTE,g(b)),t.generateMipmap(_)),t.texParameteri(_,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(_,t.TEXTURE_MAG_FILTER,t.LINEAR);let P=f==="cube"?t.CLAMP_TO_EDGE:t.REPEAT;return t.texParameteri(_,t.TEXTURE_WRAP_S,P),t.texParameteri(_,t.TEXTURE_WRAP_T,P),A},X=u=>{let{specs:f,errors:_}=ro(u),A=f.map(E=>`uniform ${Tt[E.kind].glsl} iChannel${E.index};`).join(`
`),S=_o+(A?A.split(`
`).length:0),x;try{x=te(t,Jo,vo+(A?A+`
`:"")+u+ei)}catch(E){throw E.headerLines=S,E}let b={iResolution:t.getUniformLocation(x,"iResolution"),iTime:t.getUniformLocation(x,"iTime"),iFrame:t.getUniformLocation(x,"iFrame"),iWaterPbr:t.getUniformLocation(x,"iWaterPbr"),iMouse:t.getUniformLocation(x,"iMouse"),iChannel0:t.getUniformLocation(x,"iChannel0"),iChannelND:t.getUniformLocation(x,"iChannelND"),iChannelMeta:t.getUniformLocation(x,"iChannelMeta"),iChannels:t.getUniformLocation(x,"iChannels"),iCamPos:t.getUniformLocation(x,"iCamPos"),iCamRight:t.getUniformLocation(x,"iCamRight"),iCamUp:t.getUniformLocation(x,"iCamUp"),iCamFwd:t.getUniformLocation(x,"iCamFwd"),iTanHalfFovX:t.getUniformLocation(x,"iTanHalfFovX"),iTanHalfFovY:t.getUniformLocation(x,"iTanHalfFovY"),iViewOffsetY:t.getUniformLocation(x,"iViewOffsetY"),iViewScaleY:t.getUniformLocation(x,"iViewScaleY"),iCategoryMask:t.getUniformLocation(x,"iCategoryMask"),iFilterFlags:t.getUniformLocation(x,"iFilterFlags")},P=f.map(E=>{let V={spec:E,loc:t.getUniformLocation(x,`iChannel${E.index}`),tex:null,load:Promise.resolve()};return V.load=ao(E).then(oe=>{V.tex=G(oe)}).catch(oe=>{V.error=oe.message,console.warn(oe.message)}),V});return{prog:x,loc:b,channels:P,headerLines:S,parseErrs:_}},B=new Map,Z=null,$=u=>{if(u===Yt&&Z)return Z;let f=B.get(u);if(!f){if(u===Na){try{f=X(Ba.glsl)}catch(A){console.warn("water-pbr shader failed to compile \u2014 falling back to passthrough:",A),f=B.get(h[0].name)??X(h[0].glsl)}return B.set(u,f),f}let _=h.find(A=>A.name===u)??h[0];try{f=X(_.glsl)}catch(A){console.warn(`post-process "${_.name}" failed to compile \u2014 falling back to passthrough:`,A),f=B.get(h[0].name)??X(h[0].glsl)}B.set(u,f)}return f};$(se);let M=h.map(u=>({name:u.name,scope:u.scope,defaultOnOverlay:u.defaultOnOverlay,author:u.author,authorUrl:u.authorUrl,src:u.src,license:u.license,licenseUrl:u.licenseUrl,hidden:u.hidden})),F=null,Re=null,Fe=null,Q=null,D=null,J=0,fe=0,L=_r(),N=se,le="surface",W=null,q=Ga,ee=!0,De=null,ue=new Set,Ie=0,de=0,H=new Float32Array([0,0,0,0]),T=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),me=(u,f)=>{Q&&D&&J===u&&fe===f||(Q&&t.deleteTexture(Q),D&&t.deleteFramebuffer(D),Q=t.createTexture(),t.bindTexture(t.TEXTURE_2D,Q),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,u,f,0,t.RGBA,t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),D=t.createFramebuffer(),t.bindFramebuffer(t.FRAMEBUFFER,D),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Q,0),t.bindFramebuffer(t.FRAMEBUFFER,null),J=u,fe=f)},re=()=>{De=null;for(let u of vr(L,W,q))$(u.effect)},ae=()=>(De||(De=vr(L,W,q&&ee)),De);return{effects:M,language:"glsl",current:()=>W?Yt:Ye(L,N),setEffect(u){let f=M.find(_=>_.name===u);f&&(W=null,L=Ia(u,M),N=u,le=ga(f)?"screen":"surface",re())},getFilterConfig:()=>Da(L),setFilterConfig(u){W=null,L=Sa(u,M),N=Ye(L,N),le=L.screen===N&&N!==se?"screen":"surface",re()},setScreenEffect(u){W=null,L=Ca(L,u,M),le="screen",N=u===se?Ye(L):L.screen,re()},setObjectEffect(u,f){W=null,L=wa(L,u,f,M),le="surface",N=f===se?Ye(L):L.objects[u],re()},setAllObjectEffects(u){W=null,L=Ma(L,u,M),le="surface",N=u===se?Ye(L):u,re()},resetFilters(){W=null,L=_r(),N=se,le="surface",re()},isWaterPbrEnabled:()=>q,setWaterPbrEnabled(u){let f=!!u,_=f!==q;if(q=f,re(),_)for(let A of ue)A(q)},onWaterPbrChange(u){return ue.add(u),()=>{ue.delete(u)}},setLiquidVisible(u){let f=!!u;f!==ee&&(ee=f,De=null)},setMouse(u,f,_){H[0]=u,H[1]=f,H[2]=_?1:0},setCamera(u,f,_,A,S,x,b=0,P=1){T[0]=u[0],T[1]=u[1],T[2]=u[2],T[3]=f[0],T[4]=f[1],T[5]=f[2],T[6]=_[0],T[7]=_[1],T[8]=_[2],T[9]=A[0],T[10]=A[1],T[11]=A[2],T[12]=S,T[13]=x,T[14]=b,T[15]=P},sourceOf:u=>(h.find(f=>f.name===u)?.glsl??h[0].glsl).trim(),async setCustomSource(u){let f;try{f=X(u)}catch(_){let A=_,S=A.headerLines??_o,x=A.message??String(_),b=[],P=/ERROR:\s*\d+:(\d+):\s*(.*)/g,E;for(;E=P.exec(x);)b.push({line:Math.max(1,Number(E[1])-S),col:1,message:E[2].trim()});return b.length?b:[{line:1,col:1,message:x}]}return Z=f,W||(le==="screen"&&L.screen!==se?W={kind:"screen"}:le==="surface"&&N!==se&&N!==Yt&&Object.values(L.objects).includes(N)?W={kind:"surface",replaceEffect:N}:W={kind:"all"}),re(),await Promise.all(f.channels.map(_=>_.load)),[...f.parseErrs.map(_=>({line:_.line,col:1,message:_.message,kind:"resource"})),...f.channels.filter(_=>_.error).map(_=>({line:_.spec.line,col:1,message:_.error,kind:"resource"}))]},setInputs(u,f,_){F=u,Re=f,Fe=_},render(u,f,_,A){Ie+=A/1e3,de+=1;let S=ae();S.some(b=>b.target==="scratch"||b.source==="scratch")&&me(f,_),t.viewport(0,0,f,_),t.disable(t.DEPTH_TEST),t.disable(t.BLEND),t.bindVertexArray(I);let x;for(let b of S){let P=b.target==="scratch"?D:u;P!==x&&(t.bindFramebuffer(t.FRAMEBUFFER,P),x=P),b.loadOp==="clear"&&b.categoryMask!==Fa&&(t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT));let E=$(b.effect);t.useProgram(E.prog),t.uniform3f(E.loc.iResolution,f,_,1),t.uniform1f(E.loc.iTime,Ie),t.uniform1f(E.loc.iFrame,de),E.loc.iWaterPbr!==null&&t.uniform1ui(E.loc.iWaterPbr,b.waterPbrUniform),t.uniform4f(E.loc.iMouse,H[0],H[1],H[2],0),t.uniform3f(E.loc.iCamPos,T[0],T[1],T[2]),t.uniform3f(E.loc.iCamRight,T[3],T[4],T[5]),t.uniform3f(E.loc.iCamUp,T[6],T[7],T[8]),t.uniform3f(E.loc.iCamFwd,T[9],T[10],T[11]),t.uniform1f(E.loc.iTanHalfFovX,T[12]),t.uniform1f(E.loc.iTanHalfFovY,T[13]),E.loc.iViewOffsetY!==null&&t.uniform1f(E.loc.iViewOffsetY,T[14]),E.loc.iViewScaleY!==null&&t.uniform1f(E.loc.iViewScaleY,T[15]),E.loc.iCategoryMask!==null&&t.uniform1ui(E.loc.iCategoryMask,b.categoryMask>>>0),E.loc.iFilterFlags!==null&&t.uniform1ui(E.loc.iFilterFlags,b.flags>>>0);let V=b.source==="scratch"?Q:F;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,V),t.uniform1i(E.loc.iChannel0,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,Re),t.uniform1i(E.loc.iChannelND,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D_ARRAY,e),t.uniform1i(E.loc.iChannels,2),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,Fe),t.uniform1i(E.loc.iChannelMeta,3),E.channels.forEach((oe,qt)=>{let Ge=4+qt,_e=t[Tt[oe.spec.kind].glTarget];t.activeTexture(t.TEXTURE0+Ge),t.bindTexture(_e,oe.tex??y[oe.spec.kind]),t.uniform1i(oe.loc,Ge)}),t.drawArrays(t.TRIANGLES,0,3)}t.bindVertexArray(null)}}}async function Yi(t){let h=document.querySelector("#screen"),{wad:I,info:e}=await Aa(),m=mo(h,I,{postProcessFactory:po});oo(h,m.postProcess),io(h,m.postProcess),await Za(h,I,m,{wadInfo:e,renderer:t})}export{Yi as bootWebGL2};
