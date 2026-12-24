import{$ as Kr,A as Ht,Aa as ha,B as Nt,Ba as ya,C as _r,Ca as jt,D as Dr,Da as va,Ea as xa,Fa as Ze,Ga as Pa,Ha as wa,Ia as Sa,Ja as Kt,K as Vr,Ka as Zt,L as kr,La as Qt,M as Ir,Ma as rt,N as Hr,Na as Ua,O as Nr,Oa as Ga,P as qt,Q as Wt,R as qr,S as Wr,T as $r,U as Yr,V as Le,W as vt,Y as $t,Z as Xr,_ as jr,a as Ur,aa as Zr,b as Gr,ba as Qr,c as Tr,ca as Jr,d as Br,da as ea,e as et,ea as Ke,f as bt,fa as ta,g as $e,ga as ra,h as Er,ha as Yt,i as Rr,ia as aa,j as ht,ja as ia,k as Be,ka as na,la as oa,m as Cr,ma as sa,n as kt,na as la,o as It,oa as Xt,p as Ar,pa as ua,q as yt,r as tt,ra as da,s as Lr,sa as ca,t as Mr,ta as xt,ua as fa,va as pa,wa as ma,x as Or,xa as ga,y as zr,ya as ba,z as Fr}from"./chunk-ZWO4OZO3.js";import"./chunk-RYHT2Y2G.js";var Pt=`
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
`,Jt=`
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
`,ai=`
@group(0) @binding(10) var pbrNormalAtlas : texture_2d_array<f32>;
@group(0) @binding(11) var pbrOrmAtlas    : texture_2d_array<f32>;
@group(0) @binding(12) var pbrEmiAtlas    : texture_2d_array<f32>;
@group(0) @binding(13) var<storage, read> pbrInfo : array<HdEntry>;
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
@group(0) @binding(15) var pbrAttrSampler : sampler;
@group(0) @binding(16) var pbrNormalSampler : sampler; // always linear+mips: albedo may be nearest (Christmas Retro)
`,er=(t,h)=>`
struct VsIn {
  @location(0) pos      : vec3f,
  @location(1) uv       : vec2f,
  @location(2) sector   : f32,   // sector index \u2014 light is resolved in the FS
  @location(3) layer    : f32,   // texture array layer
  @location(4) lightMod : f32,   // -1 E/W wall, 0 diag wall, +1 N/S wall, 2 flat (zlight)
  ${t?"@location(5) surface : f32,  // packed surface kind|flags (surfaceid.ts)":""}
};

struct VsOut {
  @builtin(position) clip : vec4f,
  @location(0) uv         : vec2f,
  @location(1) @interpolate(flat) sector   : u32,
  @location(2) viewDepth  : f32,
  @location(3) @interpolate(flat) layer    : u32,
  @location(4) @interpolate(flat) lightMod : i32,
  ${h?"@location(5) worldPos : vec3f,":""}
  ${t?"@location(6) @interpolate(flat) surface : u32,":""}
};

// meta target (rgba16uint): .rg = uv*65535, .b = surface kind|flags<<8
// (surfaceid.ts; the sprite passes put the mobj type here), .a = category.
${t?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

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
  ${h?"out.worldPos = in.pos;":""}
  ${t?"out.surface = u32(in.surface);":""}
  return out;
}
`,tr=`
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
`,ii=t=>`
${Pt}
@group(0) @binding(0) var<uniform> g : Globals;
${t?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vsDepth(@location(0) pos : vec3f) -> @builtin(position) vec4f {
  return g.mvp * vec4f(pos, 1.0);
}

@fragment
fn fsDepth() -> ${t?"FsOut":"@location(0) vec4f"} {
  ${t?"var o : FsOut; o.color = vec4f(0.0); o.nd = vec4f(0.0); o.mval = vec4u(0u); return o;":"return vec4f(0.0);"}
}
`,Ta=(t,h)=>`
${Be}
${Pt}
${Jt}
${er(t,t)}

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  ${t?"let dPdx = dpdx(in.worldPos); let dPdy = dpdy(in.worldPos); let normal = normalize(cross(dPdy, dPdx));":""}

  let layer = texTrans[in.layer];
  ${tr}

  let tiled = fract(in.uv);
  let hd = hdInfo[layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var rgb : vec3f;
  if (useHd) {
    let sampleUV = hd.rect.xy + tiled * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    ${h?"if (hdTex.a < 0.5) { discard; }":""}
    rgb = applyDoomShade(hdTex.rgb, row, g.paletteRow);
  } else {
    let size = texInfo[layer].xy;
    let texel = clamp(vec2i(fract(in.uv) * size), vec2i(0), vec2i(size) - vec2i(1));
    let idx = textureLoad(atlas, texel, layer, 0);
    ${h?"if (idx.g == 0u) { discard; }":""}
    let remap = textureLoad(colormap, vec2i(i32(idx.r), row), 0).r;
    rgb = textureLoad(palette, vec2i(i32(remap), i32(g.paletteRow)), 0).rgb;
  }
  ${t?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(normal, in.viewDepth); o.mval = vec4u(u32(tiled.x * 65535.0), u32(tiled.y * 65535.0), in.surface, 1u); return o;":"return vec4f(rgb, 1.0);"}
}
`,Ba=(t,h)=>`
${Be}
${tt}
${Pt}
${Jt}
${ai}
${er(t,!0)}

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
  let dPdx = dpdx(in.worldPos);
  let dPdy = dpdy(in.worldPos);
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let geoN = cross(dPdy, dPdx);
  ${t?"let normal = normalize(geoN);":""}

  let layer = texTrans[in.layer];
  ${tr}

  let tiled = fract(in.uv);
  let hd = hdInfo[layer];
  let useHd = g.useUpscaled != 0u && hd.info.x >= 0.0;
  var baseAlbedo : vec3f;
  if (useHd) {
    let sampleUV = hd.rect.xy + tiled * hd.rect.zw;
    let hdTex = textureSampleGrad(hdAtlas, hdSampler, sampleUV, i32(hd.info.x), duvdx * hd.rect.zw, duvdy * hd.rect.zw);
    ${h?"if (hdTex.a < 0.5) { discard; }":""}
    baseAlbedo = hdTex.rgb;
  } else {
    let size = texInfo[layer].xy;
    let texel = clamp(vec2i(fract(in.uv) * size), vec2i(0), vec2i(size) - vec2i(1));
    let idx = textureLoad(atlas, texel, layer, 0);
    ${h?"if (idx.g == 0u) { discard; }":""}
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
  ${t?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(normal, in.viewDepth); o.mval = vec4u(u32(tiled.x * 65535.0), u32(tiled.y * 65535.0), in.surface, 1u); return o;":"return vec4f(rgb, 1.0);"}
}
`,ni=()=>`
${Be}
${tt}
${Lr}
${Pt}
${Jt}
@group(0) @binding(14) var<uniform> pbr : PbrUniforms;
${er(!1,!0)}

@fragment
fn fs(in : VsOut) -> @location(0) vec4f {
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let layer = texTrans[in.layer];
  ${tr}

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
`,Ea=96;function Ra(t,h,U){let G=!!U,I=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:16,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),Y=t.createPipelineLayout({bindGroupLayouts:[I]}),o=kr(G),X=[{arrayStride:o,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"},...G?[{shaderLocation:5,offset:32,format:"float32"}]:[]]}],y=[{arrayStride:o,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}],P=U?[{format:h},{format:U},{format:"rgba16uint"}]:[{format:h}],x=U?[{format:h,writeMask:0},{format:U,writeMask:0},{format:"rgba16uint",writeMask:0}]:[{format:h,writeMask:0}],L=(N,ye,Ee,me="less",D=!0)=>t.createRenderPipeline({label:N,layout:Y,vertex:{module:ye,entryPoint:"vs",buffers:X},fragment:{module:ye,entryPoint:"fs",targets:P},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:Ee},depthStencil:{format:"depth24plus",depthWriteEnabled:D,depthCompare:me}}),V=t.createShaderModule({label:"doom-depth-prepass",code:ii(G)}),M=t.createRenderPipeline({label:"doom-depth-prepass",layout:Y,vertex:{module:V,entryPoint:"vsDepth",buffers:y},fragment:{module:V,entryPoint:"fsDepth",targets:x},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less",depthBias:2}}),j=t.createShaderModule({label:"doom-classic-opaque",code:Ta(G,!1)}),Q=t.createShaderModule({label:"doom-classic-masked",code:Ta(G,!0)}),J=t.createShaderModule({label:"doom-pbr-opaque",code:Ba(G,!1)}),ue=t.createShaderModule({label:"doom-pbr-masked",code:Ba(G,!0)}),pe=L("doom-classic-opaque",j,"back"),F=G?L("doom-classic-opaque-eq",j,"back","less-equal",!1):null,ae=L("doom-classic-masked",Q,"none"),T=L("doom-pbr-opaque",J,"back","less",!0),K=L("doom-pbr-opaque-eq",J,"back","less-equal",!1),$=L("doom-pbr-masked",ue,"none"),ce=null,O=null;if(!G){let N=t.createShaderModule({label:"doom-pbr-liquid",code:ni()});ce=L("doom-pbr-liquid",N,"back","less",!0),O=L("doom-pbr-liquid-eq",N,"back","less-equal",!1)}let he=t.createBuffer({label:"globals",size:Ea,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:pe,depthPrepassPipeline:M,classicOpaquePipeline:pe,classicOpaqueEqPipeline:F,classicMaskedPipeline:ae,pbrOpaquePipeline:T,pbrOpaqueEqPipeline:K,pbrLiquidPipeline:ce,pbrLiquidEqPipeline:O,pbrMaskedPipeline:$,layout:I,globals:he}}var rr=new ArrayBuffer(Ea),oi=new Float32Array(rr,0,16),Ye=new DataView(rr);function Ca(t,h,U,G,I,Y,o=!1,X=!1,y=!1,P=!1){oi.set(U),Ye.setUint32(64,G,!0),Ye.setInt32(68,I,!0),Ye.setFloat32(72,Y,!0),Ye.setUint32(76,o?1:0,!0),Ye.setUint32(80,X?1:0,!0),Ye.setUint32(84,y?1:0,!0),Ye.setUint32(88,P?1:0,!0),t.queue.writeBuffer(h.globals,0,rr)}var si=t=>`
${Be}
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
${t?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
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
  ${t?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(0.0, 0.0, 0.0, 20000.0); o.mval = vec4u(u32(u * 65535.0), u32(v * 65535.0), 0u, 0u); return o;":"return vec4f(rgb, 1.0);"}
}
`,Aa=128;function La(t,h,U){let G=t.createShaderModule({label:"doom-sky",code:si(!!U)}),I=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),Y=t.createPipelineLayout({bindGroupLayouts:[I]}),o=U?[{format:h},{format:U},{format:"rgba16uint"}]:[{format:h}],X=t.createRenderPipeline({label:"doom-sky-poly",layout:Y,vertex:{module:G,entryPoint:"vsPoly",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:G,entryPoint:"fs",targets:o},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),y=t.createRenderPipeline({label:"doom-sky-bg",layout:Y,vertex:{module:G,entryPoint:"vsBg"},fragment:{module:G,entryPoint:"fs",targets:o},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"}}),P=t.createBuffer({label:"sky-globals",size:Aa,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{polyPipeline:X,bgPipeline:y,layout:I,globals:P}}var ir=new ArrayBuffer(Aa),De=new Float32Array(ir),ar=new Uint32Array(ir);function Ma(t,h,U,G,I,Y,o,X,y,P,x,L,V,M=!1){De.set(U,0),De.set(G,16),De[19]=Y,De.set(I,20),De[23]=o,De[24]=X,De[25]=y,De[26]=P,De[27]=x,ar[28]=L,ar[29]=V,ar[30]=M?1:0,t.queue.writeBuffer(h.globals,0,ir)}var nr=(t,h)=>`
${Be}
${h?tt:""}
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
${h?`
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
  ${h?"@location(4) worldPos : vec3f, @location(5) @interpolate(flat) mirror : u32, @location(6) @interpolate(flat) fullbright : u32,":""}
  ${t?"@location(7) @interpolate(flat) normal : vec3f, @location(8) @interpolate(flat) flags : u32,":""}
};

// meta target (rgba16uint): .rg = uv * 65535, .b = mobj type, .a = category |
// flip<<3 | rotation<<4. Read point-sampled in post-process (iSpriteType etc).
${t?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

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
  ${h?"out.worldPos = world; out.mirror = flags & 1u; out.fullbright = select(0u, 1u, in.light < 0.0);":""}
  ${t?"out.flags = flags;":""}
  // Billboard normal: horizontal, perpendicular to the sprite's world X axis
  // (cam.right), unit length. A consistent facing so show-normals / outline treat
  // sprites sanely.
  ${t?"out.normal = normalize(cross(cam.right, vec3f(0.0, 1.0, 0.0)));":""}
  return out;
}
`,li=t=>`
${nr(t,!1)}

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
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
  ${t?"let _meta = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), (in.flags >> 8u) & 255u, ((in.flags >> 2u) & 7u) | ((in.flags & 1u) << 3u) | (((in.flags >> 5u) & 7u) << 4u)); var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,ui=t=>`
${nr(t,!0)}

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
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
  ${t?"let _meta = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), (in.flags >> 8u) & 255u, ((in.flags >> 2u) & 7u) | ((in.flags & 1u) << 3u) | (((in.flags >> 5u) & 7u) << 4u)); var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,di=t=>`
${nr(t,!1)}

@group(1) @binding(0) var fuzzBg : texture_2d<f32>;

const FUZZ_DY = array<i32, 50>(${Hr.join(", ")});
const FUZZ_DARKEN = array<f32, 50>(${Nr.join(", ")});

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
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

  ${t?"let _meta = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), (in.flags >> 8u) & 255u, ((in.flags >> 2u) & 7u) | ((in.flags & 1u) << 3u) | (((in.flags >> 5u) & 7u) << 4u));":""}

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

  ${t?"var o : FsOut; o.color = vec4f(rgb, 1.0); o.nd = vec4f(in.normal, in.viewDepth); o.mval = _meta; return o;":"return vec4f(rgb, 1.0);"}
}
`,at=24;function Oa(t,h,U){let G=!!U,I=t.createShaderModule({label:"doom-sprites",code:li(G)}),Y=t.createShaderModule({label:"doom-sprites-fuzz",code:di(G)}),o=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:8,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),X=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),y={arrayStride:at,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32"}]},P=U?[{format:h},{format:U},{format:"rgba16uint"}]:[{format:h}],x=t.createPipelineLayout({bindGroupLayouts:[o]}),L=t.createRenderPipeline({label:"doom-sprites",layout:x,vertex:{module:I,entryPoint:"vs",buffers:[y]},fragment:{module:I,entryPoint:"fs",targets:P},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),V=t.createRenderPipeline({label:"doom-sprites-fuzz",layout:t.createPipelineLayout({bindGroupLayouts:[o,X]}),vertex:{module:Y,entryPoint:"vs",buffers:[y]},fragment:{module:Y,entryPoint:"fs",targets:P},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),M=null,j=()=>{if(!M){let J=t.createShaderModule({label:"doom-sprites-pbr",code:ui(G)});M=t.createRenderPipeline({label:"doom-sprites-pbr",layout:x,vertex:{module:J,entryPoint:"vs",buffers:[y]},fragment:{module:J,entryPoint:"fs",targets:P},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}})}return M},Q=t.createBuffer({label:"billboard-camera",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:L,getPbrPipeline:j,fuzzPipeline:V,layout:o,fuzzLayout:X,camera:Q}}var fi=t=>`
${Be}
${Mr}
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
  let ndcX = (px / ${qt}.0 * 2.0 - 1.0) * hud.scale.x;
  let ndcY = (1.0 - py / ${Wt}.0 * 2.0) * hud.scale.y;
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
${t?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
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
  ${t?"var o : FsOut; o.color = vec4f(rgb, alpha); o.nd = vec4f(0.0, 0.0, 0.0, 0.0); o.mval = vec4u(u32(clamp(in.uv.x, 0.0, 1.0) * 65535.0), u32(clamp(in.uv.y, 0.0, 1.0) * 65535.0), 0u, in.sid); return o;":"return vec4f(rgb, alpha);"}
}
`,pi=t=>`
${Be}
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
${t?"struct FsOut { @location(0) color : vec4f, @location(1) nd : vec4f, @location(2) mval : vec4u, };":""}

@vertex
fn vs(@builtin(vertex_index) vi : u32) -> VsOut {
  var corner = array(vec2f(0,0), vec2f(1,0), vec2f(1,1), vec2f(0,0), vec2f(1,1), vec2f(0,1));
  let c = corner[vi];
  let px = b.rect.x + c.x * b.rect.z;
  let py = b.rect.y + c.y * b.rect.w;
  var out : VsOut;
  out.clip = vec4f((px / ${qt}.0 * 2.0 - 1.0) * b.scale.x, (1.0 - py / ${Wt}.0 * 2.0) * b.scale.y, 0.0, 1.0);
  out.uv = c;
  return out;
}

@fragment
fn fs(in : VsOut) -> ${t?"FsOut":"@location(0) vec4f"} {
  let tex = textureSample(bannerTex, bannerSampler, in.uv);
  if (tex.a < 0.02) { discard; }
  let rgb = applyDoomPaletteTint(tex.rgb, b.palRow);
  ${t?`var o : FsOut; o.color = vec4f(rgb, tex.a); o.nd = vec4f(0.0, 0.0, 0.0, 0.0); o.mval = vec4u(u32(in.uv.x * 65535.0), u32(in.uv.y * 65535.0), 0u, ${5}u); return o;`:"return vec4f(rgb, tex.a);"}
}
`,Xe=8,wt=Xe*4;function Fa(t,h,U,G,I,Y,o,X=[],y=[]){let P=new Set,x=[];for(let n of Y)P.has(n)||I.checkNumForName(n)<0||(P.add(n),x.push({name:n,img:Gr(I.lump(n))}));for(let n of X)P.has(n)||I.checkNumForName(n)<0||(P.add(n),x.push({name:n,img:Tr(I.lump(n))}));for(let n of y)P.has(n.name)||(P.add(n.name),x.push(n));let L=1,V=1;for(let n of x)L=Math.max(L,n.img.width),V=Math.max(V,n.img.height);let M=t.createTexture({label:"hud-atlas",size:[L,V,x.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),j=new Map,Q=new Map,J=new Float32Array(x.length*2);for(let n=0;n<x.length;n++){let{name:u,img:d}=x[n];j.set(u,n),Q.set(u,d),J[n*2]=d.width,J[n*2+1]=d.height,t.queue.writeTexture({texture:M,origin:[0,0,n]},d.data,{bytesPerRow:d.width*2,rowsPerImage:d.height},[d.width,d.height,1])}let ue=t.createBuffer({size:Math.max(16,J.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});t.queue.writeBuffer(ue,0,J);let pe=48,F=t.createBuffer({label:"hud-globals",size:pe,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ae=new ArrayBuffer(pe),T=new Float32Array(ae),K=new Uint32Array(ae);T[0]=1,T[1]=1,K[2]=0,K[3]=0,K[4]=0,T[5]=0,T[6]=.8,T[7]=0,T[8]=0,t.queue.writeBuffer(F,0,ae);let $=t.createShaderModule({label:"hud2d",code:fi(!!o)}),ce=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),O={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},he=o?[{format:h,blend:O},{format:o},{format:"rgba16uint"}]:[{format:h,blend:O}],N=t.createRenderPipeline({label:"hud2d",layout:t.createPipelineLayout({bindGroupLayouts:[ce]}),vertex:{module:$,entryPoint:"vs",buffers:[{arrayStride:wt,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:$,entryPoint:"fs",targets:he},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),ye=t.createSampler({label:"hud-hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",lodMaxClamp:3}),Ee=t.createSampler({label:"hud-hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0}),me=!1,D=t.createShaderModule({label:"hud-holiday-banner",code:pi(!!o)}),ee=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),ge=t.createRenderPipeline({label:"hud-holiday-banner",layout:t.createPipelineLayout({bindGroupLayouts:[ee]}),vertex:{module:D,entryPoint:"vs"},fragment:{module:D,entryPoint:"fs",targets:he},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),Re=t.createBuffer({label:"hud-banner-uniform",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ie=new ArrayBuffer(32),fe=new Float32Array(ie),Me=new Uint32Array(ie),ve=null,Ge=null,Ve=[],Te=(n,u,d,A,k)=>{let W=t.createTexture({label:n,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return t.queue.writeTexture({texture:W},new Uint8Array([u,d,A,k]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),W},xe=Te("hud-hd-dummy",0,0,0,0),B=$e(x.length),de=t.createBuffer({label:"hud-hd-info",size:Math.max(32,B.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});t.queue.writeBuffer(de,0,B);let Oe=Te("hud-pbr-nrm-dummy",128,128,255,255),He=Te("hud-pbr-orm-dummy",255,192,0,255),Ne=Te("hud-pbr-emi-dummy",0,0,0,255),le=t.createBuffer({label:"hud-pbr-info",size:Math.max(32,B.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});t.queue.writeBuffer(le,0,B);let Ce=()=>t.createBindGroup({layout:ce,entries:[{binding:0,resource:U},{binding:1,resource:M.createView()},{binding:2,resource:{buffer:ue}},{binding:3,resource:G},{binding:4,resource:{buffer:F}},{binding:5,resource:xe.createView({dimension:"2d-array"})},{binding:6,resource:me?Ee:ye},{binding:7,resource:{buffer:de}},{binding:8,resource:Oe.createView({dimension:"2d-array"})},{binding:9,resource:He.createView({dimension:"2d-array"})},{binding:10,resource:Ne.createView({dimension:"2d-array"})},{binding:11,resource:{buffer:le}},{binding:12,resource:ye}]}),a=Ce(),s=512,c=new Float32Array(s*Xe),S=t.createBuffer({label:"hud-instances",size:s*wt,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),R=[];function z(n){if(n<=s)return;for(;s<n;)s*=2;let u=new Float32Array(s*Xe);u.set(c.subarray(0,Z*Xe)),c=u,R.push(S),S=t.createBuffer({label:"hud-instances",size:s*wt,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}let Z=0,_=!1;return{layerOf:j,patchNames:x.map(n=>n.name),patchOf:Q,setGlobals(n,u,d){let A=d>>>0;T[0]===n&&T[1]===u&&K[2]===A||(T[0]=n,T[1]=u,K[2]=A,_=!0)},setUpscaled(n,u=!1){let d=n?1:0;K[3]!==d&&(K[3]=d,_=!0),u!==me&&(me=u,a=Ce())},setHdAtlas(n,u){R.push(de),xe=n,de=t.createBuffer({label:"hud-hd-info",size:Math.max(32,u.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(de,0,u),a=Ce()},setPbr(n,u=0,d=.8,A=0,k=0){let W=n?1:0;K[4]===W&&(!n||T[5]===u&&T[6]===d&&T[7]===A&&T[8]===k)||(K[4]=W,T[5]=u,T[6]=d,T[7]=A,T[8]=k,_=!0)},setPbrAtlas(n,u,d,A){R.push(le),Oe=n,He=u,Ne=d,le=t.createBuffer({label:"hud-pbr-info",size:Math.max(32,A.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(le,0,A),a=Ce()},setHolidayBanner(n,u=!1){if(ve&&(Ve.push(ve),ve=null,Ge=null),!n||n.width<=0||n.height<=0)return;let d=t.createTexture({label:"hud-holiday-banner-tex",size:[n.width,n.height],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});t.queue.copyExternalImageToTexture({source:n},{texture:d},[n.width,n.height]),ve=d,Ge=t.createBindGroup({layout:ee,entries:[{binding:0,resource:{buffer:Re}},{binding:1,resource:d.createView()},{binding:2,resource:u?Ee:ye}]})},beginFrame(){for(Z=0;R.length>0;)R.pop().destroy();for(;Ve.length>0;)Ve.pop().destroy()},draw(n,u,d){if(u.length===0)return;_&&(t.queue.writeBuffer(F,0,ae),_=!1);let A=W=>{if(W.length===0)return;z(Z+W.length);let Ae=Z,ze=0;for(let oe of W){let ke=j.get(oe.name),Fe=Q.get(oe.name);if(ke===void 0||!Fe)continue;let nt=oe.w??Fe.width,Ie=oe.h??Fe.height,ne=qr(oe.x-Fe.leftOffset*(nt/Fe.width),oe.y-Fe.topOffset*(Ie/Fe.height),nt,Ie,oe.clipBottom);if(!ne)continue;let se=Z*Xe;c[se+0]=ne.x,c[se+1]=ne.y,c[se+2]=ne.w,c[se+3]=ne.h,c[se+4]=ke|(oe.sid??5)<<16,c[se+5]=d&255|(oe.fuzz?256:0),c[se+6]=oe.cmapRow??-1,c[se+7]=ne.vMax,Z++,ze++}ze!==0&&(t.queue.writeBuffer(S,Ae*wt,c,Ae*Xe,ze*Xe),n.setPipeline(N),n.setBindGroup(0,a),n.setVertexBuffer(0,S),n.draw(6,ze,0,Ae))},k=[];for(let W of u)if(W.name===xt&&Ge){A(k),k=[];let Ae=Q.get(W.name),ze=W.w??Ae?.width??256,oe=W.h??Ae?.height??58;fe[0]=W.x,fe[1]=W.y,fe[2]=ze,fe[3]=oe,fe[4]=T[0],fe[5]=T[1],Me[6]=d&255,Me[7]=0,t.queue.writeBuffer(Re,0,ie),n.setPipeline(ge),n.setBindGroup(0,Ge),n.draw(6)}else k.push(W);A(k)}}}var mi=`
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
`;function _a(t,h){let U=t.createShaderModule({code:mi}),G=t.createRenderPipeline({layout:"auto",vertex:{module:U,entryPoint:"vs"},fragment:{module:U,entryPoint:"fs",targets:[{format:h}]},primitive:{topology:"triangle-list"}}),I=t.createSampler({magFilter:"linear",minFilter:"linear"}),Y=t.createBuffer({size:640,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),o=t.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),X=new Float32Array(160),y=va(),P=new Float32Array(1),x=null,L=null,V=null,M=null,j=!1,Q=!1,J=0,ue=-1;function pe(F,ae){x?.destroy(),V?.destroy(),x=t.createTexture({size:[F,ae],format:h,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),L=x.createView(),V=t.createTexture({size:[F,ae],format:h,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),M=t.createBindGroup({layout:G.getBindGroupLayout(0),entries:[{binding:0,resource:I},{binding:1,resource:L},{binding:2,resource:V.createView()},{binding:3,resource:{buffer:Y}},{binding:4,resource:{buffer:o}}]}),Q=!1,j=!1}return{melting:()=>Q,sceneView:()=>L,sceneTexture:()=>x,resize:pe,request(){Q||(j=!0,y.init())},capture(F){!j||!x||!V||(F.copyTextureToTexture({texture:x},{texture:V},[x.width,x.height]),j=!1,Q=!0,J=0)},present(F,ae,T){if(Q){J+=Math.min(T,250);let ce=!1;for(;J>=jt;)if(J-=jt,y.step()){ce=!0;break}y.normalized(X),t.queue.writeBuffer(Y,0,X),ce&&(Q=!1)}let K=Q?1:0;K!==ue&&(ue=K,P[0]=K,t.queue.writeBuffer(o,0,P));let $=F.beginRenderPass({colorAttachments:[{view:ae,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});$.setPipeline(G),$.setBindGroup(0,M),$.draw(3),$.end()}}}var Da="rgba16float",gi={r:0,g:0,b:0,a:0},Ut="rgba16uint",bi={r:0,g:0,b:0,a:0},hi=new Set(["STBAR","STARMS","STFB0"]);async function Va(t,h,U={}){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let G=await navigator.gpu.requestAdapter();if(!G)throw new Error("no WebGPU adapter");let I=600,Y=G.limits.maxTextureArrayLayers,o=await G.requestDevice({requiredLimits:{maxTextureArrayLayers:Y}});o.limits.maxTextureArrayLayers<I&&console.warn(`maxTextureArrayLayers is ${o.limits.maxTextureArrayLayers}; levels need up to 562.`);let X=e=>{console.error(e);let r=document.createElement("pre");r.style.cssText="position:fixed;top:0;left:0;right:0;margin:0;padding:8px;z-index:99;background:#600;color:#fff;font:12px monospace;white-space:pre-wrap",r.textContent=e,document.body.appendChild(r)};o.lost.then(e=>X(`WebGPU DEVICE LOST: ${e.reason} \u2014 ${e.message}`)),o.addEventListener("uncapturederror",e=>console.error("WebGPU error:",e.error));let y=t.getContext("webgpu"),P=navigator.gpu.getPreferredCanvasFormat();y.configure({device:o,format:P,alphaMode:"opaque"});let x=U.postProcessFactory?Da:void 0,L=U.postProcessFactory?U.postProcessFactory(o,P):null,V=_a(o,P),M=ha(o,P,x),j=da(o,h),{paletteTex:Q,colormapTex:J}=j,ue=Q.createView(),pe=J.createView(),F=Ra(o,P,x),ae=La(o,P,x),T=Oa(o,P,x),K=Ir(h),$=xa(h,K),ce=new Set(Xt()),O=Fa(o,P,ue,pe,h,["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...ua(),...Xt(),...pa(),...la(),...Wr(),...Yr(),...ia(),...ba()],x,[...$r(),...na()],[{name:ma,img:ga()},{name:oa,img:sa()},{name:xt,img:fa()}]),he=o.createBuffer({label:"christmas-uniforms",size:Ht,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),N=new Float32Array(Ht/4),ye=o.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),Ee=o.createBindGroup({layout:ye,entries:[{binding:0,resource:{buffer:he}}]}),me=o.createPipelineLayout({bindGroupLayouts:[ye]}),D=x?[{format:P},{format:x},{format:Ut}]:[{format:P}],ee={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},ge={color:{srcFactor:"src-alpha",dstFactor:"one",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},Re=x?[{format:P,blend:ge},{format:x,writeMask:0},{format:Ut,writeMask:0}]:[{format:P,blend:ge}],ie=x?[{format:P,blend:ee},{format:x,writeMask:0},{format:Ut,writeMask:0}]:[{format:P,blend:ee}],fe=o.createRenderPipeline({label:"christmas-wire",layout:me,vertex:{module:o.createShaderModule({label:"christmas-wire",code:Nt(!!x)}),entryPoint:"vs",buffers:[{arrayStride:Or,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32"},{shaderLocation:3,offset:28,format:"float32"}]}]},fragment:{module:o.createShaderModule({label:"christmas-wire-fs",code:Nt(!!x)}),entryPoint:"fs",targets:D},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),Me=o.createShaderModule({label:"christmas-halo",code:_r(!!x)}),ve=o.createRenderPipeline({label:"christmas-halo",layout:me,vertex:{module:Me,entryPoint:"vs",buffers:[{arrayStride:zr,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Me,entryPoint:"fs",targets:Re},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Ge=o.createShaderModule({label:"christmas-snow",code:Dr(!!x)}),Ve=o.createRenderPipeline({label:"christmas-snow",layout:me,vertex:{module:Ge,entryPoint:"vs",buffers:[{arrayStride:Fr,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Ge,entryPoint:"fs",targets:ie},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Te=o.createSampler({label:"hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4,lodMaxClamp:et-1}),xe=o.createSampler({label:"pbr-attr-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:1,lodMaxClamp:et-1}),B=o.createSampler({label:"hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0});function de(e,r,i,g,f){let p=o.createTexture({label:e,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return o.queue.writeTexture({texture:p,origin:[0,0,0]},new Uint8Array([r,i,g,f]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),p}let Oe=de("hd-dummy",0,0,0,0),He=de("pbr-nrm-dummy",128,128,255,255),Ne=de("pbr-orm-dummy",255,192,0,255),le=de("pbr-emi-dummy",0,0,0,255),Ce=o.createBuffer({label:"pbr-uniforms",size:It,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),a=new Float32Array(It/4);function s(e,r,i,g){let f=Er(r,i,et,g),p=o.createTexture({label:e,size:[r.pageSize,r.pageSize,r.pageCount],mipLevelCount:et,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});for(let b=0;b<f.length;b++)for(let v=0;v<f[b].levels.length;v++){let E=f[b].levels[v];o.queue.copyExternalImageToTexture({source:E},{texture:p,origin:[0,0,b],mipLevel:v},[E.width,E.height])}return p}function c(e,r){let i=o.createBuffer({label:e,size:Math.max(32,r.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return o.queue.writeBuffer(i,0,r),i}let S=new Map,R=new Map,z=e=>{let r=S.get(e);return r||(r=new Rr(e),S.set(e,r)),r},Z=(e,r,i)=>`${e??"wad"}|${r??""}|${i?"n":"l"}`,_=(e,r,i)=>{let g=Z(e,r,i),f=R.get(g);return f||(f={key:g,baseUrl:e,overlayUrl:r,nearestFilter:i,sharedSet:null,sharedPromise:null},R.set(g,f)),f},n=!1,u=!1,d="off",A=null,k=null,W=0,Ae=new Set,ze=new Map,oe=new Map,ke=e=>{let r=ze.get(e);return r||(r=new Ar(e),ze.set(e,r)),r},Fe=(e,r)=>`${e}|${r??""}`,nt=(e,r=null)=>{let i=Fe(e,r),g=oe.get(i);return g||(g={key:i,baseUrl:e,overlayUrl:r,spriteSet:null,hudSet:null,sharedPromise:null},oe.set(i,g)),g},Ie=!1,ne=!1,se="off",ot=null,st=null,je=null,Gt=0,Tt=new Set,sr=!1,lr=!1,qe=0;function Qe(){for(let e of Ae)e(u,d)}function Je(){for(let e of Tt)e(ne,se)}function lt(e,r){let i=e+$.length,g=$e(i);return r&&g.set(r,e*8),g}function Bt(e){let r=k?R.get(k):null,i=r?.sharedSet?.spriteTex??null,g=r?.nearestFilter?B:Te,f=(e.worldHdTex??Oe).createView({dimension:"2d-array"}),p=(i??Oe).createView({dimension:"2d-array"}),b=je?oe.get(je)?.spriteSet??null:null,v=(e.worldPbr?.normalTex??He).createView({dimension:"2d-array"}),E=(e.worldPbr?.ormTex??Ne).createView({dimension:"2d-array"}),C=(e.worldPbr?.emiTex??le).createView({dimension:"2d-array"}),w=(b?.normalTex??He).createView({dimension:"2d-array"}),H=(b?.ormTex??Ne).createView({dimension:"2d-array"}),q=(b?.emiTex??le).createView({dimension:"2d-array"});e.bindGroup=o.createBindGroup({layout:F.layout,entries:[{binding:0,resource:{buffer:F.globals}},{binding:1,resource:ue},{binding:2,resource:pe},{binding:3,resource:e.atlas.texture.createView()},{binding:4,resource:{buffer:e.atlas.sizes}},{binding:5,resource:{buffer:e.sectorLightBuf}},{binding:6,resource:{buffer:e.texTransBuf}},{binding:7,resource:f},{binding:8,resource:g},{binding:9,resource:{buffer:e.worldHdInfoBuf}},{binding:10,resource:v},{binding:11,resource:E},{binding:12,resource:C},{binding:13,resource:{buffer:e.worldPbrInfoBuf}},{binding:14,resource:{buffer:Ce}},{binding:15,resource:xe},{binding:16,resource:Te}]}),e.skyBindGroup=o.createBindGroup({layout:ae.layout,entries:[{binding:0,resource:{buffer:ae.globals}},{binding:1,resource:ue},{binding:2,resource:e.atlas.texture.createView()},{binding:3,resource:{buffer:e.atlas.sizes}},{binding:4,resource:f},{binding:5,resource:g},{binding:6,resource:{buffer:e.worldHdInfoBuf}}]}),e.spriteBindGroup=o.createBindGroup({layout:T.layout,entries:[{binding:0,resource:{buffer:F.globals}},{binding:1,resource:ue},{binding:2,resource:pe},{binding:3,resource:e.atlas.texture.createView()},{binding:4,resource:{buffer:e.atlas.sizes}},{binding:5,resource:{buffer:T.camera}},{binding:6,resource:p},{binding:7,resource:g},{binding:8,resource:{buffer:e.spriteHdInfoBuf}},{binding:9,resource:w},{binding:10,resource:H},{binding:11,resource:q},{binding:12,resource:{buffer:e.spritePbrInfoBuf}},{binding:13,resource:{buffer:Ce}},{binding:14,resource:xe},{binding:15,resource:Te}]})}async function ur(e){if(e.sharedSet)return!0;e.sharedPromise||(e.sharedPromise=(async()=>{let i=e.baseUrl?z(e.baseUrl):null,g=e.overlayUrl?z(e.overlayUrl):null,[f,p]=await Promise.all([i?i.loadManifest():Promise.resolve(null),g?g.loadManifest():Promise.resolve(null)]);if(i&&!f||g&&!p)return!1;let b=$.map((H,q)=>({layer:q,category:"sprites",name:H.name})),v=O.patchNames.map((H,q)=>({layer:q,category:ce.has(H)?"sprites":"hud",name:H})),[E,C]=await Promise.all([ht($.length,b,i,g),ht(O.patchNames.length,v,i,g)]);if(!E||!C||E.loadedCount===0&&C.loadedCount===0)return!1;let w=!!(f&&(Object.keys(f.categories.walls).length>0||Object.keys(f.categories.flats).length>0)||p&&(Object.keys(p.categories.walls).length>0||Object.keys(p.categories.flats).length>0));return e.sharedSet={key:e.key,spriteTex:E.loadedCount>0?s("hd-sprites",E.layout,E.bitmaps):null,spriteInfo:E.layout.infoData,hudTex:C.loadedCount>0?s("hd-hud",C.layout,C.bitmaps):null,hudInfo:C.layout.infoData,hasWorldAssets:w},!0})());let r=await e.sharedPromise;return r||(e.sharedPromise=null),r}let dr=(e,r,i)=>n&&A===e.key&&r===qe&&l===i;function ut(e){let r=e.sharedSet;k=e.key,O.setHdAtlas(r.hudTex??Oe,r.hudInfo),O.setUpscaled(!0,e.nearestFilter),l&&(l.spriteHdInfoBuf.destroy(),l.spriteHdInfoBuf=c("hd-sprite-info",lt(l.worldTextures.length,r.spriteInfo)),Bt(l)),(!u||d!=="on")&&(u=!0,d="on",Qe())}async function cr(e,r){let i=l,g=e.sharedSet;if(!g||!dr(e,r,i))return"stale";if(!i)return ut(e),"ok";if(!g.hasWorldAssets)return i.worldHdTex?.destroy(),i.worldHdTex=null,i.worldHdKey=e.key,i.worldHdInfoBuf.destroy(),i.worldHdInfoBuf=c("hd-world-info",$e(i.worldTextures.length)),ut(e),"ok";let f=e.baseUrl?z(e.baseUrl):null,p=e.overlayUrl?z(e.overlayUrl):null,b=i.worldTextures.map((C,w)=>({layer:w,category:C.category==="flats"?"flats":"walls",name:C.name,skyWrapX:w===i.skyLayer})),v=await ht(i.worldTextures.length,b,f,p);if(!dr(e,r,i))return"stale";if(!v)return"failed";let E=v.loadedCount>0?s("hd-world",v.layout,v.bitmaps):null;return i.worldHdTex?.destroy(),i.worldHdInfoBuf.destroy(),i.worldHdTex=E,i.worldHdKey=e.key,i.worldHdInfoBuf=c("hd-world-info",v.layout.infoData),ut(e),"ok"}let Et=new Map,Wa=(e,r,i,g)=>{let f=Et.get(e);return f||(f=yt(O.patchNames.length,r,i,g).then(p=>p&&{key:e,normalTex:s("pbr-hud-nrm",p.layout,p.normalBitmaps,"#8080ff"),ormTex:s("pbr-hud-orm",p.layout,p.ormBitmaps,"#ffc000"),emiTex:p.emissiveCount>0?s("pbr-hud-emi",p.layout,p.emissiveBitmaps,"#000000"):de("pbr-hud-emi-empty",0,0,0,255),infoData:p.layout.infoData}),Et.set(e,f),f.then(p=>{p||Et.delete(e)})),f};async function fr(e){if(e.spriteSet&&e.hudSet)return!0;e.sharedPromise||(e.sharedPromise=(async()=>{let i=ke(e.baseUrl),g=e.overlayUrl?ke(e.overlayUrl):null,[f,p]=await Promise.all([i.loadManifest(),g?g.loadManifest():Promise.resolve(null)]);if(!f||g&&!p)return!1;let b=$.map((q,We)=>({layer:We,category:"sprites",name:q.name})),v=[];for(let q=0;q<O.patchNames.length;q++){let We=O.patchNames[q],gt=ce.has(We);!gt&&!hi.has(We)||v.push({layer:q,category:gt?"sprites":"hud",name:We,hudShade:!0})}let E=!!p&&v.some(q=>p.categories[q.category]?.[q.name.toUpperCase()]),C=`${e.baseUrl}|${E?e.overlayUrl:""}`,[w,H]=await Promise.all([yt($.length,b,i,g),Wa(C,v,i,E?g:null)]);return!w||w.loadedCount===0||!H?!1:(e.spriteSet={key:e.key,normalTex:s("pbr-spr-nrm",w.layout,w.normalBitmaps,"#8080ff"),ormTex:s("pbr-spr-orm",w.layout,w.ormBitmaps,"#ffc000"),emiTex:w.emissiveCount>0?s("pbr-spr-emi",w.layout,w.emissiveBitmaps,"#000000"):de("pbr-spr-emi-empty",0,0,0,255),infoData:w.layout.infoData},e.hudSet=H,!0)})());let r=await e.sharedPromise;return r||(e.sharedPromise=null),r}let pr=(e,r,i)=>Ie&&st===e.key&&r===qe&&l===i;function Rt(e){je=e.key;let r=e.hudSet;r&&O.setPbrAtlas(r.normalTex,r.ormTex,r.emiTex,r.infoData),l&&(l.spritePbrInfoBuf.destroy(),l.spritePbrInfoBuf=c("pbr-sprite-info",lt(l.worldTextures.length,e.spriteSet?.infoData??null)),Bt(l)),(!ne||se!=="on")&&(ne=!0,se="on",O.setPbr(!0),Je())}async function mr(e,r){let i=l;if(!e.spriteSet||!pr(e,r,i))return"stale";if(!i)return Rt(e),"ok";let g=ke(e.baseUrl),f=e.overlayUrl?ke(e.overlayUrl):null,p=i.worldTextures.map((w,H)=>({layer:H,category:w.category==="flats"?"flats":"walls",name:w.name,skyWrapX:H===i.skyLayer,liquid:w.category==="flats"&&Vr(w.name)})),b=await yt(i.worldTextures.length,p,g,f);if(!pr(e,r,i))return"stale";if(!b||b.loadedCount===0)return"failed";let v=s("pbr-world-nrm",b.layout,b.normalBitmaps,"#8080ff"),E=s("pbr-world-orm",b.layout,b.ormBitmaps,"#ffc000"),C=b.emissiveCount>0?s("pbr-world-emi",b.layout,b.emissiveBitmaps,"#000000"):de("pbr-world-emi-empty",0,0,0,255);return i.worldPbr&&(i.worldPbr.normalTex.destroy(),i.worldPbr.ormTex.destroy(),i.worldPbr.emiTex.destroy()),i.worldPbrInfoBuf.destroy(),i.worldPbr={key:e.key,normalTex:v,ormTex:E,emiTex:C},i.worldPbrInfoBuf=c("pbr-world-info",b.layout.infoData),Rt(e),"ok"}async function gr(e){let r=++W;if(n=e.enabled,!e.enabled)return u=!1,d="off",O.setUpscaled(!1,!1),Qe(),!1;let i=e.manifestUrl??(e.overlayManifestUrl?null:bt),g=e.overlayManifestUrl??null,f=!!e.nearestFilter,p=_(i,g,f);if(A=p.key,u&&d==="on"&&k===p.key&&(!l||l.worldHdKey===p.key))return!0;d="loading",Qe();let b=await ur(p);if(r!==W||!n)return!1;if(!b)return u=!1,d="error",O.setUpscaled(!1,!1),Qe(),!1;if(l&&l.worldHdKey===p.key)return ut(p),!0;let v=await cr(p,qe);return r!==W||!n?!1:v==="failed"?(u=!1,d="error",O.setUpscaled(!1,!1),Qe(),!1):v==="ok"}let $a={get enabled(){return u},get status(){return d},get manifest(){let e=A?R.get(A):null,r=e?.overlayUrl??e?.baseUrl??bt;return S.get(r)?.manifest??null},setEnabled(e){return gr({enabled:e,manifestUrl:bt})},setConfig:gr,toggle(){return this.setEnabled(!n)},onChange(e){return Ae.add(e),()=>{Ae.delete(e)}}},Ya={get enabled(){return ne},get status(){return se},get activeManifestUrl(){return ot},get manifest(){return ot?ke(ot).manifest:null},async setConfig(e){let r=++Gt;if(Ie=e.enabled,!e.enabled)return ne=!1,se="off",O.setPbr(!1),Je(),!0;let i=e.manifestUrl??Cr,g=e.overlayManifestUrl??null,f=nt(i,g);if(ot=i,st=f.key,ne&&se==="on"&&je===f.key&&(!l||l.worldPbr?.key===f.key))return!0;se="loading",Je();let p=await fr(f);if(r!==Gt||!Ie)return!1;if(!p)return ne=!1,se="error",O.setPbr(!1),Je(),!1;if(l&&l.worldPbr?.key===f.key)return Rt(f),!0;let b=await mr(f,qe);return r!==Gt||!Ie?!1:b==="failed"?(ne=!1,se="error",O.setPbr(!1),Je(),!1):b==="ok"},onChange(e){return Tt.add(e),()=>{Tt.delete(e)}}},Ct=o.createBuffer({label:"sprite-instances",size:1024*at,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),At=new ArrayBuffer(16),Xa=new Float32Array(At,0,3),ja=new Uint32Array(At,12,1),Lt=null,Mt=null,dt=null,br=null,ct=null,Ot=null,zt=null,ft=null,pt=null,mt=null,te=0,re=0,Pe=0,we=0,Se=1,Ue=1,l=null,_e=null,m=null,Ka=!0;function hr(){let e=Math.min(window.devicePixelRatio,2);if(te=t.width=Math.max(1,Math.floor(t.clientWidth*e)),re=t.height=Math.max(1,Math.floor(t.clientHeight*e)),Lt?.destroy(),Lt=o.createTexture({size:[te,re],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),Mt=Lt.createView(),dt?.destroy(),dt=o.createTexture({label:"fuzz-bg",size:[te,re],format:P,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),br=o.createBindGroup({layout:T.fuzzLayout,entries:[{binding:0,resource:dt.createView()}]}),V.resize(te,re),L){ct?.destroy(),Ot?.destroy(),zt?.destroy();let r=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;ct=o.createTexture({size:[te,re],format:P,usage:r|GPUTextureUsage.COPY_SRC}),Ot=o.createTexture({size:[te,re],format:Da,usage:r}),zt=o.createTexture({size:[te,re],format:Ut,usage:r}),ft=ct.createView(),pt=Ot.createView(),mt=zt.createView(),L.setInputs(ft,pt,mt)}}function Ft(e,r){if(r.byteLength===0)return null;let i=o.createBuffer({label:e,size:r.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});return o.queue.writeBuffer(i,0,r),i}function Za(e,r){e.christmasWireVbo=Ft("christmas-wire-vbo",r.wallLights.wireVertices),e.christmasWireCount=r.wallLights.wireVertexCount,e.christmasHaloVbo=Ft("christmas-halo-vbo",r.wallLights.haloInstances),e.christmasHaloCount=r.wallLights.haloCount,e.christmasSnowVbo=Ft("christmas-snow-vbo",r.snow.instances),e.christmasSnowCount=r.snow.count}function Qa(e,r){qe++,l&&(l.atlas.texture.destroy(),l.atlas.sizes.destroy(),l.vbo.destroy(),l.skyVbo.destroy(),l.sectorLightBuf.destroy(),l.texTransBuf.destroy(),l.worldHdTex?.destroy(),l.worldHdInfoBuf.destroy(),l.spriteHdInfoBuf.destroy(),l.worldPbr&&(l.worldPbr.normalTex.destroy(),l.worldPbr.ormTex.destroy(),l.worldPbr.emiTex.destroy()),l.worldPbrInfoBuf.destroy(),l.spritePbrInfoBuf.destroy(),l.christmasWireVbo?.destroy(),l.christmasHaloVbo?.destroy(),l.christmasSnowVbo?.destroy());let i=new Map;for(let be=0;be<$.length;be++)i.set($[be].name,e.textures.length+be);let g=Br(o,[...e.textures,...$]),f=Math.max(16,Math.ceil(e.vertices.byteLength*1.5)),p=o.createBuffer({label:"level",size:f,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});e.vertices.byteLength>0&&o.queue.writeBuffer(p,0,e.vertices);let b=Math.max(16,Math.ceil(e.skyVertices.byteLength*1.5)),v=o.createBuffer({label:"level-sky",size:b,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});e.skyVertices.byteLength>0&&o.queue.writeBuffer(v,0,e.skyVertices);let E=o.createBuffer({label:"sector-light",size:Math.max(16,r*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),C=new Uint32Array(e.textures.length);for(let be=0;be<C.length;be++)C[be]=be;let w=o.createBuffer({label:"tex-translation",size:Math.max(16,C.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});o.queue.writeBuffer(w,0,C);let H=k?R.get(k)??null:null,q=c("hd-world-info",$e(e.textures.length)),We=c("hd-sprite-info",lt(e.textures.length,H?.sharedSet?.spriteInfo??null)),gt=je?oe.get(je)?.spriteSet?.infoData??null:null,ti=c("pbr-world-info",$e(e.textures.length)),ri=c("pbr-sprite-info",lt(e.textures.length,gt));l={atlas:g,vbo:p,vboCapacity:f,count:e.count,opaqueCount:e.opaqueCount,liquidCount:e.liquidCount,maskedCount:e.maskedCount,skyVbo:v,skyVboCapacity:b,skyCount:e.skyCount,sectorLightBuf:E,texTransBuf:w,bindGroup:null,skyBindGroup:null,spriteBindGroup:null,spriteLayer:i,worldTextures:e.textures,skyLayer:e.skyLayer,worldHdKey:null,worldHdTex:null,worldHdInfoBuf:q,spriteHdInfoBuf:We,worldPbr:null,worldPbrInfoBuf:ti,spritePbrInfoBuf:ri,christmasWireVbo:null,christmasWireCount:0,christmasHaloVbo:null,christmasHaloCount:0,christmasSnowVbo:null,christmasSnowCount:0,christmasPending:e},Bt(l);let _t=A?R.get(A)??null:null;if(n&&_t){let be=qe;ur(_t).then(Vt=>{Vt&&cr(_t,be)})}let Dt=st?oe.get(st)??null:null;if(Ie&&Dt){let be=qe;fr(Dt).then(Vt=>{Vt&&mr(Dt,be)})}console.log(`${e.count/3} tris, ${g.layerCount} layers, ${ca().length} thinkers`)}function Ja(e){l&&(e.vertices.byteLength>l.vboCapacity&&(l.vboCapacity=Math.max(16,Math.ceil(e.vertices.byteLength*1.5)),l.vbo.destroy(),l.vbo=o.createBuffer({label:"level",size:l.vboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),e.vertices.byteLength>0&&o.queue.writeBuffer(l.vbo,0,e.vertices),l.count=e.count,l.opaqueCount=e.opaqueCount,l.liquidCount=e.liquidCount,l.maskedCount=e.maskedCount,e.skyVertices.byteLength>l.skyVboCapacity&&(l.skyVboCapacity=Math.max(16,Math.ceil(e.skyVertices.byteLength*1.5)),l.skyVbo.destroy(),l.skyVbo=o.createBuffer({label:"level-sky",size:l.skyVboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),e.skyVertices.byteLength>0&&o.queue.writeBuffer(l.skyVbo,0,e.skyVertices),l.skyCount=e.skyCount)}let ei={get active(){return M.active},get followMode(){return M.followMode},get grid(){return M.grid},toggle:()=>M.toggle(),stop:()=>M.stop(),resetLevel:()=>M.resetLevel(),setFollowMode:e=>M.setFollowMode(e),setGrid:e=>M.setGrid(e),key:(e,r,i)=>M.key(e,r,i),clearHeldKeys:()=>M.clearHeldKeys(),tick:()=>M.tick(),cheatCycle:()=>M.cheatCycle(),consumeMessage:()=>M.consumeMessage(),prepare:(e,r,i,g,f,p,b,v)=>M.prepare(e,r,i,g,f,p,b,v),hudQuads:(e,r,i)=>M.hudQuads(e,r,i)};hr();let yr=0,vr=0,xr=te,Pr=re,wr=1,Sr=1;return{clipZeroToOne:!0,patchOf:O.patchOf,get width(){return te},get height(){return re},automap:ei,postProcess:L??void 0,upscaled:$a,pbr:Ya,setPbrLighting(e,r,i,g,f,p=0,b=.8,v=0){if(!ne){O.setPbr(!1);return}a[0]=e[0],a[1]=e[1],a[2]=e[2],a[3]=1;let E=Math.min(g,kt);a[4]=E,a[5]=f,a[6]=1,a[7]=0;for(let C=0;C<E;C++){let w=C*4,H=8+w;a[H]=r[w],a[H+1]=r[w+1],a[H+2]=r[w+2];let q=Math.max(r[w+3],1);a[H+3]=1/(q*q)}E>0&&a.set(i.subarray(0,E*4),8+kt*4),o.queue.writeBuffer(Ce,0,a),O.setPbr(!0,p,b,v,f)},setChristmasMode(e,r=!1){sr=e,lr=r},setHolidayBanner(e,r=!1){O.setHolidayBanner(e,r)},drawChristmasEffects(e,r,i,g,f){if(!l||!m)return;let p=f?.wallLights??!0,b=f?.outdoorSnow??!0,v=f?.retroStyle??lr,E=f?.phase!=="translucent",C=f?.phase!=="opaque";!p&&!b||(l.christmasPending&&(Za(l,l.christmasPending.christmas),l.christmasPending=null),N.set(e,0),N[16]=r[0],N[17]=r[1],N[18]=r[2],N[19]=0,N[20]=i[0],N[21]=i[1],N[22]=i[2],N[23]=0,N[24]=g,N[25]=v?1:0,N[26]=0,N[27]=0,o.queue.writeBuffer(he,0,N),m.setViewport(Pe,we,Se,Ue,0,1),m.setBindGroup(0,Ee),E&&p&&l.christmasWireVbo&&l.christmasWireCount>0&&(m.setPipeline(fe),m.setVertexBuffer(0,l.christmasWireVbo),m.draw(l.christmasWireCount)),C&&p&&l.christmasHaloVbo&&l.christmasHaloCount>0&&(m.setPipeline(ve),m.setVertexBuffer(0,l.christmasHaloVbo),m.draw(6,l.christmasHaloCount)),C&&b&&l.christmasSnowVbo&&l.christmasSnowCount>0&&(m.setPipeline(Ve),m.setVertexBuffer(0,l.christmasSnowVbo),m.draw(6,l.christmasSnowCount)))},spriteLayerOf:e=>l?.spriteLayer.get(e),resize:hr,setLevel:Qa,updateGeometry:Ja,setGamma:e=>j.setGamma(e),setViewRect(e,r,i,g){if(!m||te<=0||re<=0)return;let f=te*wr,p=re*Sr,b=(te-f)*.5,v=(re-p)*.5,E=Math.max(0,Math.min(te-1,Math.round(b+e/320*f))),C=Math.max(0,Math.min(re-1,Math.round(v+r/200*p))),w=Math.max(E+1,Math.min(te,Math.round(b+(e+i)/320*f))),H=Math.max(C+1,Math.min(re,Math.round(v+(r+g)/200*p)));Pe=E,we=C,Se=w-E,Ue=H-C,m.setViewport(Pe,we,Se,Ue,0,1),m.setScissorRect(Pe,we,Se,Ue)},resetViewRect(){!m||te<=0||re<=0||(Pe=yr,we=vr,Se=xr,Ue=Pr,m.setViewport(0,0,te,re,0,1),m.setScissorRect(0,0,te,re))},isMelting:()=>V.melting(),requestWipe:()=>V.request(),beginFrame(e){_e=o.createCommandEncoder(),V.capture(_e);let r=e?{r:1,g:0,b:1,a:1}:{r:0,g:0,b:0,a:1},i=L?[{view:ft,clearValue:r,loadOp:"clear",storeOp:"store"},{view:pt,clearValue:gi,loadOp:"clear",storeOp:"store"},{view:mt,clearValue:bi,loadOp:"clear",storeOp:"store"}]:[{view:V.sceneView(),clearValue:r,loadOp:"clear",storeOp:"store"}];m=_e.beginRenderPass({colorAttachments:i,depthStencilAttachment:{view:Mt,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}})},setViewport(e,r,i,g,f,p,b){Pe=e,we=r,Se=i,Ue=g,yr=e,vr=r,xr=i,Pr=g,wr=f,Sr=p,O.setGlobals(f,p,b)},hudBeginFrame:()=>O.beginFrame(),drawSky(e,r,i,g,f,p,b,v){Ma(o,ae,e,r,g,f,p,Pe,we,Se,Ue,b,v,u),m.setViewport(Pe,we,Se,Ue,0,1),m.setBindGroup(0,l.skyBindGroup),l.skyCount>0&&(m.setPipeline(ae.polyPipeline),m.setVertexBuffer(0,l.skyVbo),m.draw(l.skyCount)),m.setPipeline(ae.bgPipeline),m.draw(3)},drawWorld(e,r,i,g,f,p){let b=!!L?.isWaterPbrEnabled();Ca(o,F,e,r,i,g,u,ne,b,sr),o.queue.writeBuffer(l.sectorLightBuf,0,f),o.queue.writeBuffer(l.texTransBuf,0,p),m.setViewport(Pe,we,Se,Ue,0,1),m.setBindGroup(0,l.bindGroup),m.setVertexBuffer(0,l.vbo);let{opaqueCount:v,liquidCount:E,maskedCount:C}=l,w=v+E;if(!ne)w>0&&(m.setPipeline(F.classicOpaquePipeline),m.draw(w,1,0,0)),C>0&&(m.setPipeline(F.classicMaskedPipeline),m.draw(C,1,w,0));else{let H=Ka&&w>0;H&&(m.setPipeline(F.depthPrepassPipeline),m.draw(w,1,0,0));let q=H?F.pbrOpaqueEqPipeline:F.pbrOpaquePipeline;L?b?(v>0&&(m.setPipeline(q),m.draw(v,1,0,0)),E>0&&(m.setPipeline(H&&F.classicOpaqueEqPipeline?F.classicOpaqueEqPipeline:F.classicOpaquePipeline),m.draw(E,1,v,0))):w>0&&(m.setPipeline(q),m.draw(w,1,0,0)):(v>0&&(m.setPipeline(q),m.draw(v,1,0,0)),E>0&&F.pbrLiquidPipeline&&(m.setPipeline(H&&F.pbrLiquidEqPipeline?F.pbrLiquidEqPipeline:F.pbrLiquidPipeline),m.draw(E,1,v,0))),C>0&&(m.setPipeline(F.pbrMaskedPipeline),m.draw(C,1,w,0))}},drawSprites(e,r,i,g,f){let p=r+i;if(!(p<=0)&&(Xa.set(g,0),ja[0]=f>>>0,o.queue.writeBuffer(T.camera,0,At),o.queue.writeBuffer(Ct,0,e,0,p*(at/4)),m.setViewport(Pe,we,Se,Ue,0,1),r>0&&(m.setPipeline(ne?T.getPbrPipeline():T.pipeline),m.setBindGroup(0,l.spriteBindGroup),m.setVertexBuffer(0,Ct),m.draw(6,r)),i>0)){m.end();let b=L?ct:V.sceneTexture();_e.copyTextureToTexture({texture:b},{texture:dt},[te,re]);let v=L?[{view:ft,loadOp:"load",storeOp:"store"},{view:pt,loadOp:"load",storeOp:"store"},{view:mt,loadOp:"load",storeOp:"store"}]:[{view:V.sceneView(),loadOp:"load",storeOp:"store"}];m=_e.beginRenderPass({colorAttachments:v,depthStencilAttachment:{view:Mt,depthLoadOp:"load",depthStoreOp:"store"}}),m.setViewport(Pe,we,Se,Ue,0,1),m.setPipeline(T.fuzzPipeline),m.setBindGroup(0,l.spriteBindGroup),m.setBindGroup(1,br),m.setVertexBuffer(0,Ct,r*at),m.draw(6,i)}},drawAutomap:()=>{m.setViewport(Pe,we,Se,Ue,0,1),M.draw(m)},drawHud:(e,r)=>{m.setViewport(0,0,te,re,0,1),O.draw(m,e,r)},present(e){m.end(),L&&L.render(_e,V.sceneView(),te,re,e),V.present(_e,y.getCurrentTexture().createView(),e),o.queue.submit([_e.finish()]),m=null,_e=null}}}var or=`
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
`,ka=`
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
`,yi=128,Ia=12,Ha=or.split(`
`).length-1;function Na(t,h){let U=GPUShaderStage.FRAGMENT,G=Math.max(256,t.limits.minUniformBufferOffsetAlignment),I=[{binding:0,visibility:U,sampler:{type:"filtering"}},{binding:1,visibility:U,texture:{sampleType:"float"}},{binding:2,visibility:U,texture:{sampleType:"float"}},{binding:3,visibility:U,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:4,visibility:U,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:U,sampler:{type:"filtering"}},{binding:6,visibility:U,sampler:{type:"filtering"}},{binding:7,visibility:U,texture:{sampleType:"uint"}}],Y=t.createSampler({magFilter:"linear",minFilter:"linear"}),o=t.createBuffer({size:Ia*G,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),X=new ArrayBuffer(Ia*G),y=new Float32Array(X),P=new Uint32Array(X),x=Math.log2(1024)+1,L=t.createTexture({size:[1024,1024,Pa],format:"rgba8unorm",mipLevelCount:x,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});wa().forEach((a,s)=>{Sa(a,1024).forEach((c,S)=>{let R=1024>>S;t.queue.writeTexture({texture:L,mipLevel:S,origin:{x:0,y:0,z:s}},c,{bytesPerRow:R*4,rowsPerImage:R},{width:R,height:R,depthOrArrayLayers:1})})});let V=L.createView({dimension:"2d-array"}),M=t.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),j=a=>{let s=a==="cube"?6:1,c=t.createTexture({size:[1,1,s],dimension:a==="3d"?"3d":"2d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let S=0;S<s;S++)t.queue.writeTexture({texture:c,origin:{x:0,y:0,z:S}},new Uint8Array([0,0,0,255]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1,depthOrArrayLayers:1});return c.createView({dimension:rt[a].view})},Q={"2d":j("2d"),array:j("array"),cube:j("cube"),"3d":j("3d")},J=a=>{let s=a.spec.kind,{width:c,height:S,images:R}=a,z=s==="2d"?1:R.length,Z=s==="3d"?1:s==="2d"&&a.spec.explicitMips?R.length:Math.floor(Math.log2(Math.max(c,S)))+1,_=t.createTexture({size:[c,S,z],dimension:s==="3d"?"3d":"2d",format:"rgba8unorm",mipLevelCount:Z,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),n=(u,d,A,k,W)=>t.queue.writeTexture({texture:_,mipLevel:k,origin:{x:0,y:0,z:W}},u,{bytesPerRow:d*4,rowsPerImage:A},{width:d,height:A,depthOrArrayLayers:1});return s==="2d"&&a.spec.explicitMips?R.forEach((u,d)=>n(u,Math.max(1,c>>d),Math.max(1,S>>d),d,0)):s==="2d"?Qt(R[0],c,S).forEach((u,d)=>n(u.data,u.w,u.h,d,0)):s==="3d"?R.forEach((u,d)=>n(u,c,S,0,d)):R.forEach((u,d)=>Qt(u,c,S).forEach((A,k)=>n(A.data,A.w,A.h,k,d))),_.createView({dimension:rt[s].view})},ue=a=>a.map((s,c)=>`@group(0) @binding(${8+c}) var iChannel${s.index}: ${rt[s.kind].wgsl};`).join(`
`),pe=a=>t.createBindGroupLayout({entries:[...I,...a.map((s,c)=>({binding:8+c,visibility:U,texture:{sampleType:"float",viewDimension:rt[s.kind].view}}))]}),F=(a,s,c,S)=>{let R=t.createShaderModule({label:S,code:or+(s.length?ue(s)+`
`:"")+a+ka});return t.createRenderPipeline({label:S,layout:t.createPipelineLayout({bindGroupLayouts:[c]}),vertex:{module:R,entryPoint:"vs"},fragment:{module:R,entryPoint:"fs",targets:[{format:h}]},primitive:{topology:"triangle-list"}})},ae=a=>{let s=a===ra?aa:Ze.find(Z=>Z.name===a)??Ze[0],{specs:c,errors:S}=Kt(s.wgsl),R=pe(c),z={pipeline:F(s.wgsl,c,R,`pp-${s.name}`),layout:R,channels:[],headerLines:Ha,parseErrs:S,sceneBind:null,scratchBind:null};return z.channels=c.map(Z=>{let _={spec:Z,view:null,load:Promise.resolve()};return _.load=Zt(Z).then(n=>{_.view=J(n),z.sceneBind=null,z.scratchBind=null}).catch(n=>{_.error=n.message,console.warn(n.message)}),_}),z},T=Ze.map(a=>({name:a.name,scope:a.scope,defaultOnOverlay:a.defaultOnOverlay,author:a.author,authorUrl:a.authorUrl,src:a.src,license:a.license,licenseUrl:a.licenseUrl,hidden:a.hidden})),K=null,$=null,ce=null,O=null,he=null,N=0,ye=0,Ee=new Map,me=a=>{if(a===vt&&Re)return Re;let s=Ee.get(a);return s||(s=ae(a),Ee.set(a,s)),s};me(Le);let D=$t(),ee=Le,ge="surface",Re=null,ie=null,fe=ta,Me=!0,ve=null,Ge=new Set,Ve=0,Te=0,xe=new Float32Array([0,0,0,0]),B=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),de=a=>{let s=c=>{a==="all"&&(c.sceneBind=null),c.scratchBind=null};for(let c of Ee.values())s(c);Re&&s(Re)},Oe=(a,s)=>t.createBindGroup({layout:a.layout,entries:[{binding:0,resource:Y},{binding:1,resource:s},{binding:2,resource:$},{binding:3,resource:{buffer:o,offset:0,size:yi}},{binding:4,resource:V},{binding:5,resource:M},{binding:6,resource:M},{binding:7,resource:ce},...a.channels.map((c,S)=>({binding:8+S,resource:c.view??Q[c.spec.kind]}))]}),He=(a,s)=>!K||!$||!ce?null:s==="scratch"?he?(a.scratchBind||(a.scratchBind=Oe(a,he)),a.scratchBind):null:(a.sceneBind||(a.sceneBind=Oe(a,K)),a.sceneBind),Ne=(a,s)=>{O&&N===a&&ye===s||(O?.destroy(),O=t.createTexture({size:[a,s],format:h,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),he=O.createView(),N=a,ye=s,de("scratch"))},le=()=>{ve=null;for(let a of Yt(D,ie,fe))me(a.effect)},Ce=()=>(ve||(ve=Yt(D,ie,fe&&Me)),ve);return{effects:T,language:"wgsl",current:()=>ie?vt:Ke(D,ee),setEffect(a){let s=T.find(c=>c.name===a);s&&(ie=null,D=ea(a,T),ee=a,ge=jr(s)?"screen":"surface",le())},getFilterConfig:()=>Xr(D),setFilterConfig(a){ie=null,D=Kr(a,T),ee=Ke(D,ee),ge=D.screen===ee&&ee!==Le?"screen":"surface",le()},setScreenEffect(a){ie=null,D=Zr(D,a,T),ge="screen",ee=a===Le?Ke(D):D.screen,le()},setObjectEffect(a,s){ie=null,D=Qr(D,a,s,T),ge="surface",ee=s===Le?Ke(D):D.objects[a],le()},setAllObjectEffects(a){ie=null,D=Jr(D,a,T),ge="surface",ee=a===Le?Ke(D):a,le()},resetFilters(){ie=null,D=$t(),ee=Le,ge="surface",le()},isWaterPbrEnabled:()=>fe,setWaterPbrEnabled(a){let s=!!a,c=s!==fe;if(fe=s,le(),c)for(let S of Ge)S(fe)},onWaterPbrChange(a){return Ge.add(a),()=>{Ge.delete(a)}},setLiquidVisible(a){let s=!!a;s!==Me&&(Me=s,ve=null)},setMouse(a,s,c){xe[0]=a,xe[1]=s,xe[2]=c?1:0},setCamera(a,s,c,S,R,z,Z=0,_=1){B[0]=a[0],B[1]=a[1],B[2]=a[2],B[3]=s[0],B[4]=s[1],B[5]=s[2],B[6]=c[0],B[7]=c[1],B[8]=c[2],B[9]=S[0],B[10]=S[1],B[11]=S[2],B[12]=R,B[13]=z,B[14]=Z,B[15]=_},sourceOf:a=>(Ze.find(s=>s.name===a)?.wgsl??Ze[0].wgsl).trim(),async setCustomSource(a){let{specs:s,errors:c}=Kt(a),S=Ha+(s.length?ue(s).split(`
`).length:0),R=pe(s);t.pushErrorScope("validation");let z=t.createShaderModule({code:or+(s.length?ue(s)+`
`:"")+a+ka}),Z=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[R]}),vertex:{module:z,entryPoint:"vs"},fragment:{module:z,entryPoint:"fs",targets:[{format:h}]},primitive:{topology:"triangle-list"}}),_=await t.popErrorScope(),n=(await z.getCompilationInfo()).messages.filter(d=>d.type==="error").map(d=>({line:Math.max(1,d.lineNum-S),col:Math.max(1,d.linePos),message:d.message}));if(n.length)return n;if(_)return[{line:1,col:1,message:_.message}];let u={pipeline:Z,layout:R,channels:[],headerLines:S,parseErrs:c,sceneBind:null,scratchBind:null};return u.channels=s.map(d=>{let A={spec:d,view:null,load:Promise.resolve()};return A.load=Zt(d).then(k=>{A.view=J(k),u.sceneBind=null,u.scratchBind=null}).catch(k=>{A.error=k.message,console.warn(k.message)}),A}),Re=u,ie||(ge==="screen"&&D.screen!==Le?ie={kind:"screen"}:ge==="surface"&&ee!==Le&&ee!==vt&&Object.values(D.objects).includes(ee)?ie={kind:"surface",replaceEffect:ee}:ie={kind:"all"}),le(),await Promise.all(u.channels.map(d=>d.load)),[...c.map(d=>({line:d.line,col:1,message:d.message,kind:"resource"})),...u.channels.filter(d=>d.error).map(d=>({line:d.spec.line,col:1,message:d.error,kind:"resource"}))]},setInputs(a,s,c){K=a,$=s,ce=c,de("all")},render(a,s,c,S,R){Ve+=R/1e3,Te+=1;let z=Ce();z.some(n=>n.target==="scratch"||n.source==="scratch")&&Ne(c,S);let Z=G>>2;for(let n=0;n<z.length;n++){let u=n*Z;y[u+0]=c,y[u+1]=S,y[u+2]=1,y[u+3]=Ve,y[u+4]=xe[0],y[u+5]=xe[1],y[u+6]=xe[2],y[u+7]=0,y[u+8]=Te,P[u+9]=z[n].waterPbrUniform,y[u+12]=B[0],y[u+13]=B[1],y[u+14]=B[2],y[u+15]=B[12],y[u+16]=B[3],y[u+17]=B[4],y[u+18]=B[5],y[u+19]=B[13],y[u+20]=B[6],y[u+21]=B[7],y[u+22]=B[8],P[u+23]=z[n].categoryMask>>>0,y[u+24]=B[9],y[u+25]=B[10],y[u+26]=B[11],P[u+27]=z[n].flags>>>0,y[u+28]=B[14],y[u+29]=B[15],y[u+30]=0,y[u+31]=0}t.queue.writeBuffer(o,0,X,0,z.length*G);let _=0;for(;_<z.length;){let n=z[_].target,u=n==="scratch"?he:s,d=a.beginRenderPass({colorAttachments:[{view:u,clearValue:{r:0,g:0,b:0,a:1},loadOp:z[_].loadOp,storeOp:"store"}]});for(;_<z.length&&z[_].target===n;){let A=me(z[_].effect),k=He(A,z[_].source);k&&(d.setPipeline(A.pipeline),d.setBindGroup(0,k,[_*G]),d.draw(3)),_++}d.end()}}}}var qa="./doom1.wad";async function wn(t){let h=document.querySelector("#screen"),U=await fetch(qa);if(!U.ok)throw new Error(`${qa}: ${U.status}`);let G=new Ur(await U.arrayBuffer()),I=await Va(h,G,{postProcessFactory:Na});Ua(h,I.postProcess),Ga(h,I.postProcess),await ya(h,G,I,{renderer:t})}export{wn as bootWebGPU};
