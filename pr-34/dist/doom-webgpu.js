import{$ as $t,A as Fr,Aa as ha,B as Ht,Ba as ya,C as Nt,Ca as jt,D as _r,Da as va,E as Dr,Ea as xa,Fa as Ze,Ga as Pa,Ha as wa,Ia as Sa,Ja as Kt,Ka as Zt,L as Vr,La as Qt,M as kr,Ma as rt,N as Ir,Na as Ua,O as Hr,Oa as Ga,P as Nr,Q as qr,R as qt,S as Wt,T as Wr,U as $r,V as Yr,W as Xr,X as jr,Y as Me,Z as vt,aa as Kr,b as Ur,ba as Zr,c as Gr,ca as Qr,d as Tr,da as Jr,e as Br,ea,f as et,fa as ta,g as bt,ga as ra,h as $e,ha as Ke,i as Er,ia as aa,j as Rr,ja as ia,k as ht,ka as Yt,l as Be,la as na,ma as oa,n as Cr,na as sa,o as kt,oa as la,p as It,pa as ua,q as Ar,qa as da,r as yt,ra as Xt,s as tt,sa as ca,t as Mr,ta as xt,u as Lr,ua as fa,va as pa,wa as ma,xa as ga,y as Or,ya as ba,z as zr}from"./chunk-5V7FP5MK.js";import"./chunk-YB3GW24L.js";var Pt=`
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
`,ri=`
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
`,ai=t=>`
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
${ri}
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
`,ii=()=>`
${Be}
${tt}
${Mr}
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
`,Ea=96;function Ra(t,h,G){let T=!!G,V=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:16,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),X=t.createPipelineLayout({bindGroupLayouts:[V]}),o=kr(T),j=[{arrayStride:o,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"},...T?[{shaderLocation:5,offset:32,format:"float32"}]:[]]}],y=[{arrayStride:o,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}],w=G?[{format:h},{format:G},{format:"rgba16uint"}]:[{format:h}],P=G?[{format:h,writeMask:0},{format:G,writeMask:0},{format:"rgba16uint",writeMask:0}]:[{format:h,writeMask:0}],L=(N,ye,Ee,me="less",D=!0)=>t.createRenderPipeline({label:N,layout:X,vertex:{module:ye,entryPoint:"vs",buffers:j},fragment:{module:ye,entryPoint:"fs",targets:w},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:Ee},depthStencil:{format:"depth24plus",depthWriteEnabled:D,depthCompare:me}}),k=t.createShaderModule({label:"doom-depth-prepass",code:ai(T)}),A=t.createRenderPipeline({label:"doom-depth-prepass",layout:X,vertex:{module:k,entryPoint:"vsDepth",buffers:y},fragment:{module:k,entryPoint:"fsDepth",targets:P},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less",depthBias:2}}),K=t.createShaderModule({label:"doom-classic-opaque",code:Ta(T,!1)}),J=t.createShaderModule({label:"doom-classic-masked",code:Ta(T,!0)}),ee=t.createShaderModule({label:"doom-pbr-opaque",code:Ba(T,!1)}),de=t.createShaderModule({label:"doom-pbr-masked",code:Ba(T,!0)}),pe=L("doom-classic-opaque",K,"back"),F=T?L("doom-classic-opaque-eq",K,"back","less-equal",!1):null,ie=L("doom-classic-masked",J,"none"),U=L("doom-pbr-opaque",ee,"back","less",!0),Z=L("doom-pbr-opaque-eq",ee,"back","less-equal",!1),$=L("doom-pbr-masked",de,"none"),ce=null,O=null;if(!T){let N=t.createShaderModule({label:"doom-pbr-liquid",code:ii()});ce=L("doom-pbr-liquid",N,"back","less",!0),O=L("doom-pbr-liquid-eq",N,"back","less-equal",!1)}let he=t.createBuffer({label:"globals",size:Ea,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:pe,depthPrepassPipeline:A,classicOpaquePipeline:pe,classicOpaqueEqPipeline:F,classicMaskedPipeline:ie,pbrOpaquePipeline:U,pbrOpaqueEqPipeline:Z,pbrLiquidPipeline:ce,pbrLiquidEqPipeline:O,pbrMaskedPipeline:$,layout:V,globals:he}}var rr=new ArrayBuffer(Ea),ni=new Float32Array(rr,0,16),Ye=new DataView(rr);function Ca(t,h,G,T,V,X,o=!1,j=!1,y=!1,w=!1){ni.set(G),Ye.setUint32(64,T,!0),Ye.setInt32(68,V,!0),Ye.setFloat32(72,X,!0),Ye.setUint32(76,o?1:0,!0),Ye.setUint32(80,j?1:0,!0),Ye.setUint32(84,y?1:0,!0),Ye.setUint32(88,w?1:0,!0),t.queue.writeBuffer(h.globals,0,rr)}var oi=t=>`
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
`,Aa=128;function Ma(t,h,G){let T=t.createShaderModule({label:"doom-sky",code:oi(!!G)}),V=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}}]}),X=t.createPipelineLayout({bindGroupLayouts:[V]}),o=G?[{format:h},{format:G},{format:"rgba16uint"}]:[{format:h}],j=t.createRenderPipeline({label:"doom-sky-poly",layout:X,vertex:{module:T,entryPoint:"vsPoly",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:T,entryPoint:"fs",targets:o},primitive:{topology:"triangle-list",frontFace:"ccw",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),y=t.createRenderPipeline({label:"doom-sky-bg",layout:X,vertex:{module:T,entryPoint:"vsBg"},fragment:{module:T,entryPoint:"fs",targets:o},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"}}),w=t.createBuffer({label:"sky-globals",size:Aa,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{polyPipeline:j,bgPipeline:y,layout:V,globals:w}}var ir=new ArrayBuffer(Aa),De=new Float32Array(ir),ar=new Uint32Array(ir);function La(t,h,G,T,V,X,o,j,y,w,P,L,k,A=!1){De.set(G,0),De.set(T,16),De[19]=X,De.set(V,20),De[23]=o,De[24]=j,De[25]=y,De[26]=w,De[27]=P,ar[28]=L,ar[29]=k,ar[30]=A?1:0,t.queue.writeBuffer(h.globals,0,ir)}var nr=(t,h)=>`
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
`,si=t=>`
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
`,li=t=>`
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
`,ui=t=>`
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
`,at=24;function Oa(t,h,G){let T=!!G,V=t.createShaderModule({label:"doom-sprites",code:si(T)}),X=t.createShaderModule({label:"doom-sprites-fuzz",code:ui(T)}),o=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:8,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:13,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:14,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:15,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),j=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),y={arrayStride:at,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32"}]},w=G?[{format:h},{format:G},{format:"rgba16uint"}]:[{format:h}],P=t.createPipelineLayout({bindGroupLayouts:[o]}),L=t.createRenderPipeline({label:"doom-sprites",layout:P,vertex:{module:V,entryPoint:"vs",buffers:[y]},fragment:{module:V,entryPoint:"fs",targets:w},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),k=t.createRenderPipeline({label:"doom-sprites-fuzz",layout:t.createPipelineLayout({bindGroupLayouts:[o,j]}),vertex:{module:X,entryPoint:"vs",buffers:[y]},fragment:{module:X,entryPoint:"fs",targets:w},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),A=null,K=()=>{if(!A){let ee=t.createShaderModule({label:"doom-sprites-pbr",code:li(T)});A=t.createRenderPipeline({label:"doom-sprites-pbr",layout:P,vertex:{module:ee,entryPoint:"vs",buffers:[y]},fragment:{module:ee,entryPoint:"fs",targets:w},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}})}return A},J=t.createBuffer({label:"billboard-camera",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{pipeline:L,getPbrPipeline:K,fuzzPipeline:k,layout:o,fuzzLayout:j,camera:J}}var ci=t=>`
${Be}
${Lr}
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
`,fi=t=>`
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
`,Xe=8,wt=Xe*4;function Fa(t,h,G,T,V,X,o,j=[],y=[]){let w=new Set,P=[];for(let n of X)w.has(n)||V.checkNumForName(n)<0||(w.add(n),P.push({name:n,img:Gr(V.lump(n))}));for(let n of j)w.has(n)||V.checkNumForName(n)<0||(w.add(n),P.push({name:n,img:Tr(V.lump(n))}));for(let n of y)w.has(n.name)||(w.add(n.name),P.push(n));let L=1,k=1;for(let n of P)L=Math.max(L,n.img.width),k=Math.max(k,n.img.height);let A=t.createTexture({label:"hud-atlas",size:[L,k,P.length],format:"rg8uint",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),K=new Map,J=new Map,ee=new Float32Array(P.length*2);for(let n=0;n<P.length;n++){let{name:u,img:d}=P[n];K.set(u,n),J.set(u,d),ee[n*2]=d.width,ee[n*2+1]=d.height,t.queue.writeTexture({texture:A,origin:[0,0,n]},d.data,{bytesPerRow:d.width*2,rowsPerImage:d.height},[d.width,d.height,1])}let de=t.createBuffer({size:Math.max(16,ee.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});t.queue.writeBuffer(de,0,ee);let pe=48,F=t.createBuffer({label:"hud-globals",size:pe,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ie=new ArrayBuffer(pe),U=new Float32Array(ie),Z=new Uint32Array(ie);U[0]=1,U[1]=1,Z[2]=0,Z[3]=0,Z[4]=0,U[5]=0,U[6]=.8,U[7]=0,U[8]=0,t.queue.writeBuffer(F,0,ie);let $=t.createShaderModule({label:"hud2d",code:ci(!!o)}),ce=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint",viewDimension:"2d-array"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"uint"}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:7,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:9,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:10,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:11,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:12,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),O={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},he=o?[{format:h,blend:O},{format:o},{format:"rgba16uint"}]:[{format:h,blend:O}],N=t.createRenderPipeline({label:"hud2d",layout:t.createPipelineLayout({bindGroupLayouts:[ce]}),vertex:{module:$,entryPoint:"vs",buffers:[{arrayStride:wt,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:$,entryPoint:"fs",targets:he},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),ye=t.createSampler({label:"hud-hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",lodMaxClamp:3}),Ee=t.createSampler({label:"hud-hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0}),me=!1,D=t.createShaderModule({label:"hud-holiday-banner",code:fi(!!o)}),te=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}}]}),ge=t.createRenderPipeline({label:"hud-holiday-banner",layout:t.createPipelineLayout({bindGroupLayouts:[te]}),vertex:{module:D,entryPoint:"vs"},fragment:{module:D,entryPoint:"fs",targets:he},primitive:{topology:"triangle-list"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"}}),Re=t.createBuffer({label:"hud-banner-uniform",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ne=new ArrayBuffer(32),fe=new Float32Array(ne),Le=new Uint32Array(ne),ve=null,Ge=null,Ve=[],Te=(n,u,d,M,I)=>{let W=t.createTexture({label:n,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return t.queue.writeTexture({texture:W},new Uint8Array([u,d,M,I]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),W},xe=Te("hud-hd-dummy",0,0,0,0),B=$e(P.length),Y=t.createBuffer({label:"hud-hd-info",size:Math.max(32,B.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});t.queue.writeBuffer(Y,0,B);let Oe=Te("hud-pbr-nrm-dummy",128,128,255,255),He=Te("hud-pbr-orm-dummy",255,192,0,255),Ne=Te("hud-pbr-emi-dummy",0,0,0,255),ue=t.createBuffer({label:"hud-pbr-info",size:Math.max(32,B.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});t.queue.writeBuffer(ue,0,B);let Ce=()=>t.createBindGroup({layout:ce,entries:[{binding:0,resource:G},{binding:1,resource:A.createView()},{binding:2,resource:{buffer:de}},{binding:3,resource:T},{binding:4,resource:{buffer:F}},{binding:5,resource:xe.createView({dimension:"2d-array"})},{binding:6,resource:me?Ee:ye},{binding:7,resource:{buffer:Y}},{binding:8,resource:Oe.createView({dimension:"2d-array"})},{binding:9,resource:He.createView({dimension:"2d-array"})},{binding:10,resource:Ne.createView({dimension:"2d-array"})},{binding:11,resource:{buffer:ue}},{binding:12,resource:ye}]}),a=Ce(),s=512,f=new Float32Array(s*Xe),S=t.createBuffer({label:"hud-instances",size:s*wt,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),R=[];function z(n){if(n<=s)return;for(;s<n;)s*=2;let u=new Float32Array(s*Xe);u.set(f.subarray(0,Q*Xe)),f=u,R.push(S),S=t.createBuffer({label:"hud-instances",size:s*wt,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}let Q=0,_=!1;return{layerOf:K,patchNames:P.map(n=>n.name),patchOf:J,setGlobals(n,u,d){let M=d>>>0;U[0]===n&&U[1]===u&&Z[2]===M||(U[0]=n,U[1]=u,Z[2]=M,_=!0)},setUpscaled(n,u=!1){let d=n?1:0;Z[3]!==d&&(Z[3]=d,_=!0),u!==me&&(me=u,a=Ce())},setHdAtlas(n,u){R.push(Y),xe=n,Y=t.createBuffer({label:"hud-hd-info",size:Math.max(32,u.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(Y,0,u),a=Ce()},setPbr(n,u=0,d=.8,M=0,I=0){let W=n?1:0;Z[4]===W&&(!n||U[5]===u&&U[6]===d&&U[7]===M&&U[8]===I)||(Z[4]=W,U[5]=u,U[6]=d,U[7]=M,U[8]=I,_=!0)},setPbrAtlas(n,u,d,M){R.push(ue),Oe=n,He=u,Ne=d,ue=t.createBuffer({label:"hud-pbr-info",size:Math.max(32,M.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(ue,0,M),a=Ce()},setHolidayBanner(n,u=!1){if(ve&&(Ve.push(ve),ve=null,Ge=null),!n||n.width<=0||n.height<=0)return;let d=t.createTexture({label:"hud-holiday-banner-tex",size:[n.width,n.height],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});t.queue.copyExternalImageToTexture({source:n},{texture:d},[n.width,n.height]),ve=d,Ge=t.createBindGroup({layout:te,entries:[{binding:0,resource:{buffer:Re}},{binding:1,resource:d.createView()},{binding:2,resource:u?Ee:ye}]})},beginFrame(){for(Q=0;R.length>0;)R.pop().destroy();for(;Ve.length>0;)Ve.pop().destroy()},draw(n,u,d){if(u.length===0)return;_&&(t.queue.writeBuffer(F,0,ie),_=!1);let M=W=>{if(W.length===0)return;z(Q+W.length);let Ae=Q,ze=0;for(let se of W){let ke=K.get(se.name),Fe=J.get(se.name);if(ke===void 0||!Fe)continue;let nt=se.w??Fe.width,Ie=se.h??Fe.height,oe=Wr(se.x-Fe.leftOffset*(nt/Fe.width),se.y-Fe.topOffset*(Ie/Fe.height),nt,Ie,se.clipBottom);if(!oe)continue;let le=Q*Xe;f[le+0]=oe.x,f[le+1]=oe.y,f[le+2]=oe.w,f[le+3]=oe.h,f[le+4]=ke|(se.sid??5)<<16,f[le+5]=d&255|(se.fuzz?256:0),f[le+6]=se.cmapRow??-1,f[le+7]=oe.vMax,Q++,ze++}ze!==0&&(t.queue.writeBuffer(S,Ae*wt,f,Ae*Xe,ze*Xe),n.setPipeline(N),n.setBindGroup(0,a),n.setVertexBuffer(0,S),n.draw(6,ze,0,Ae))},I=[];for(let W of u)if(W.name===xt&&Ge){M(I),I=[];let Ae=J.get(W.name),ze=W.w??Ae?.width??256,se=W.h??Ae?.height??58;fe[0]=W.x,fe[1]=W.y,fe[2]=ze,fe[3]=se,fe[4]=U[0],fe[5]=U[1],Le[6]=d&255,Le[7]=0,t.queue.writeBuffer(Re,0,ne),n.setPipeline(ge),n.setBindGroup(0,Ge),n.draw(6)}else I.push(W);M(I)}}}var pi=`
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
`;function _a(t,h){let G=t.createShaderModule({code:pi}),T=t.createRenderPipeline({layout:"auto",vertex:{module:G,entryPoint:"vs"},fragment:{module:G,entryPoint:"fs",targets:[{format:h}]},primitive:{topology:"triangle-list"}}),V=t.createSampler({magFilter:"linear",minFilter:"linear"}),X=t.createBuffer({size:640,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),o=t.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),j=new Float32Array(160),y=va(),w=new Float32Array(1),P=null,L=null,k=null,A=null,K=!1,J=!1,ee=0,de=-1;function pe(F,ie){P?.destroy(),k?.destroy(),P=t.createTexture({size:[F,ie],format:h,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),L=P.createView(),k=t.createTexture({size:[F,ie],format:h,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),A=t.createBindGroup({layout:T.getBindGroupLayout(0),entries:[{binding:0,resource:V},{binding:1,resource:L},{binding:2,resource:k.createView()},{binding:3,resource:{buffer:X}},{binding:4,resource:{buffer:o}}]}),J=!1,K=!1}return{melting:()=>J,sceneView:()=>L,sceneTexture:()=>P,resize:pe,request(){J||(K=!0,y.init())},capture(F){!K||!P||!k||(F.copyTextureToTexture({texture:P},{texture:k},[P.width,P.height]),K=!1,J=!0,ee=0)},present(F,ie,U){if(J){ee+=Math.min(U,250);let ce=!1;for(;ee>=jt;)if(ee-=jt,y.step()){ce=!0;break}y.normalized(j),t.queue.writeBuffer(X,0,j),ce&&(J=!1)}let Z=J?1:0;Z!==de&&(de=Z,w[0]=Z,t.queue.writeBuffer(o,0,w));let $=F.beginRenderPass({colorAttachments:[{view:ie,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});$.setPipeline(T),$.setBindGroup(0,A),$.draw(3),$.end()}}}var Da="rgba16float",mi={r:0,g:0,b:0,a:0},Ut="rgba16uint",gi={r:0,g:0,b:0,a:0},bi=new Set(["STBAR","STARMS","STFB0"]);async function Va(t,h,G={}){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let T=await navigator.gpu.requestAdapter();if(!T)throw new Error("no WebGPU adapter");let V=1080,X=T.limits.maxTextureArrayLayers,o=await T.requestDevice({requiredLimits:{maxTextureArrayLayers:X}});o.limits.maxTextureArrayLayers<V&&console.warn(`maxTextureArrayLayers is ${o.limits.maxTextureArrayLayers}; full Ultimate DOOM / retail levels can need up to ${V}.`);let j=e=>{console.error(e);let r=document.createElement("pre");r.style.cssText="position:fixed;top:0;left:0;right:0;margin:0;padding:8px;z-index:99;background:#600;color:#fff;font:12px monospace;white-space:pre-wrap",r.textContent=e,document.body.appendChild(r)};o.lost.then(e=>j(`WebGPU DEVICE LOST: ${e.reason} \u2014 ${e.message}`)),o.addEventListener("uncapturederror",e=>console.error("WebGPU error:",e.error));let y=t.getContext("webgpu");if(!y)throw new Error("WebGPU canvas context not available");let w=navigator.gpu.getPreferredCanvasFormat();y.configure({device:o,format:w,alphaMode:"opaque"});let P=G.postProcessFactory?Da:void 0,L=G.postProcessFactory?G.postProcessFactory(o,w):null,k=_a(o,w),A=ha(o,w,P),K=Ur(o,h),{paletteTex:J,colormapTex:ee}=K,de=J.createView(),pe=ee.createView(),F=Ra(o,w,P),ie=Ma(o,w,P),U=Oa(o,w,P),Z=Ir(h),$=xa(h,Z),ce=new Set(Xt()),O=Fa(o,w,de,pe,h,["TITLEPIC","CREDIT","HELP1","HELP2","HELP",...ca(),...Xt(),...pa(),...da(),...$r(),...Xr(),...oa(),...ba()],P,[...Yr(),...sa()],[{name:ma,img:ga()},{name:la,img:ua()},{name:xt,img:fa()}]),he=o.createBuffer({label:"christmas-uniforms",size:Ht,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),N=new Float32Array(Ht/4),ye=o.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),Ee=o.createBindGroup({layout:ye,entries:[{binding:0,resource:{buffer:he}}]}),me=o.createPipelineLayout({bindGroupLayouts:[ye]}),D=P?[{format:w},{format:P},{format:Ut}]:[{format:w}],te={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},ge={color:{srcFactor:"src-alpha",dstFactor:"one",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}},Re=P?[{format:w,blend:ge},{format:P,writeMask:0},{format:Ut,writeMask:0}]:[{format:w,blend:ge}],ne=P?[{format:w,blend:te},{format:P,writeMask:0},{format:Ut,writeMask:0}]:[{format:w,blend:te}],fe=o.createRenderPipeline({label:"christmas-wire",layout:me,vertex:{module:o.createShaderModule({label:"christmas-wire",code:Nt(!!P)}),entryPoint:"vs",buffers:[{arrayStride:Or,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32"},{shaderLocation:3,offset:28,format:"float32"}]}]},fragment:{module:o.createShaderModule({label:"christmas-wire-fs",code:Nt(!!P)}),entryPoint:"fs",targets:D},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),Le=o.createShaderModule({label:"christmas-halo",code:_r(!!P)}),ve=o.createRenderPipeline({label:"christmas-halo",layout:me,vertex:{module:Le,entryPoint:"vs",buffers:[{arrayStride:zr,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Le,entryPoint:"fs",targets:Re},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Ge=o.createShaderModule({label:"christmas-snow",code:Dr(!!P)}),Ve=o.createRenderPipeline({label:"christmas-snow",layout:me,vertex:{module:Ge,entryPoint:"vs",buffers:[{arrayStride:Fr,stepMode:"instance",attributes:[{shaderLocation:0,offset:0,format:"float32x4"},{shaderLocation:1,offset:16,format:"float32x4"}]}]},fragment:{module:Ge,entryPoint:"fs",targets:ne},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less"}}),Te=o.createSampler({label:"hd-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4,lodMaxClamp:et-1}),xe=o.createSampler({label:"pbr-attr-sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:1,lodMaxClamp:et-1}),B=o.createSampler({label:"hd-nearest-sampler",magFilter:"nearest",minFilter:"nearest",mipmapFilter:"nearest",lodMaxClamp:0});function Y(e,r,i,g,p){let c=o.createTexture({label:e,size:[1,1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});return o.queue.writeTexture({texture:c,origin:[0,0,0]},new Uint8Array([r,i,g,p]),{bytesPerRow:4,rowsPerImage:1},[1,1,1]),c}let Oe=Y("hd-dummy",0,0,0,0),He=Y("pbr-nrm-dummy",128,128,255,255),Ne=Y("pbr-orm-dummy",255,192,0,255),ue=Y("pbr-emi-dummy",0,0,0,255),Ce=o.createBuffer({label:"pbr-uniforms",size:It,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),a=new Float32Array(It/4);function s(e,r,i,g){let p=Er(r,i,et,g),c=o.createTexture({label:e,size:[r.pageSize,r.pageSize,r.pageCount],mipLevelCount:et,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});for(let b=0;b<p.length;b++)for(let v=0;v<p[b].levels.length;v++){let E=p[b].levels[v];o.queue.copyExternalImageToTexture({source:E},{texture:c,origin:[0,0,b],mipLevel:v},[E.width,E.height])}return c}function f(e,r){let i=o.createBuffer({label:e,size:Math.max(32,r.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return o.queue.writeBuffer(i,0,r),i}let S=new Map,R=new Map,z=e=>{let r=S.get(e);return r||(r=new Rr(e),S.set(e,r)),r},Q=(e,r,i)=>`${e??"wad"}|${r??""}|${i?"n":"l"}`,_=(e,r,i)=>{let g=Q(e,r,i),p=R.get(g);return p||(p={key:g,baseUrl:e,overlayUrl:r,nearestFilter:i,sharedSet:null,sharedPromise:null},R.set(g,p)),p},n=!1,u=!1,d="off",M=null,I=null,W=0,Ae=new Set,ze=new Map,se=new Map,ke=e=>{let r=ze.get(e);return r||(r=new Ar(e),ze.set(e,r)),r},Fe=(e,r)=>`${e}|${r??""}`,nt=(e,r=null)=>{let i=Fe(e,r),g=se.get(i);return g||(g={key:i,baseUrl:e,overlayUrl:r,spriteSet:null,hudSet:null,sharedPromise:null},se.set(i,g)),g},Ie=!1,oe=!1,le="off",ot=null,st=null,je=null,Gt=0,Tt=new Set,sr=!1,lr=!1,qe=0;function Qe(){for(let e of Ae)e(u,d)}function Je(){for(let e of Tt)e(oe,le)}function lt(e,r){let i=e+$.length,g=$e(i);return r&&g.set(r,e*8),g}function Bt(e){let r=I?R.get(I):null,i=r?.sharedSet?.spriteTex??null,g=r?.nearestFilter?B:Te,p=(e.worldHdTex??Oe).createView({dimension:"2d-array"}),c=(i??Oe).createView({dimension:"2d-array"}),b=je?se.get(je)?.spriteSet??null:null,v=(e.worldPbr?.normalTex??He).createView({dimension:"2d-array"}),E=(e.worldPbr?.ormTex??Ne).createView({dimension:"2d-array"}),C=(e.worldPbr?.emiTex??ue).createView({dimension:"2d-array"}),x=(b?.normalTex??He).createView({dimension:"2d-array"}),H=(b?.ormTex??Ne).createView({dimension:"2d-array"}),q=(b?.emiTex??ue).createView({dimension:"2d-array"});e.bindGroup=o.createBindGroup({layout:F.layout,entries:[{binding:0,resource:{buffer:F.globals}},{binding:1,resource:de},{binding:2,resource:pe},{binding:3,resource:e.atlas.texture.createView()},{binding:4,resource:{buffer:e.atlas.sizes}},{binding:5,resource:{buffer:e.sectorLightBuf}},{binding:6,resource:{buffer:e.texTransBuf}},{binding:7,resource:p},{binding:8,resource:g},{binding:9,resource:{buffer:e.worldHdInfoBuf}},{binding:10,resource:v},{binding:11,resource:E},{binding:12,resource:C},{binding:13,resource:{buffer:e.worldPbrInfoBuf}},{binding:14,resource:{buffer:Ce}},{binding:15,resource:xe},{binding:16,resource:Te}]}),e.skyBindGroup=o.createBindGroup({layout:ie.layout,entries:[{binding:0,resource:{buffer:ie.globals}},{binding:1,resource:de},{binding:2,resource:e.atlas.texture.createView()},{binding:3,resource:{buffer:e.atlas.sizes}},{binding:4,resource:p},{binding:5,resource:g},{binding:6,resource:{buffer:e.worldHdInfoBuf}}]}),e.spriteBindGroup=o.createBindGroup({layout:U.layout,entries:[{binding:0,resource:{buffer:F.globals}},{binding:1,resource:de},{binding:2,resource:pe},{binding:3,resource:e.atlas.texture.createView()},{binding:4,resource:{buffer:e.atlas.sizes}},{binding:5,resource:{buffer:U.camera}},{binding:6,resource:c},{binding:7,resource:g},{binding:8,resource:{buffer:e.spriteHdInfoBuf}},{binding:9,resource:x},{binding:10,resource:H},{binding:11,resource:q},{binding:12,resource:{buffer:e.spritePbrInfoBuf}},{binding:13,resource:{buffer:Ce}},{binding:14,resource:xe},{binding:15,resource:Te}]})}async function ur(e){if(e.sharedSet)return!0;e.sharedPromise||(e.sharedPromise=(async()=>{let i=e.baseUrl?z(e.baseUrl):null,g=e.overlayUrl?z(e.overlayUrl):null,[p,c]=await Promise.all([i?i.loadManifest():Promise.resolve(null),g?g.loadManifest():Promise.resolve(null)]);if(i&&!p||g&&!c)return!1;let b=$.map((H,q)=>({layer:q,category:"sprites",name:H.name})),v=O.patchNames.map((H,q)=>({layer:q,category:ce.has(H)?"sprites":"hud",name:H})),[E,C]=await Promise.all([ht($.length,b,i,g),ht(O.patchNames.length,v,i,g)]);if(!E||!C||E.loadedCount===0&&C.loadedCount===0&&(E.matchedCount>0||C.matchedCount>0))return!1;let x=!!(p&&(Object.keys(p.categories.walls).length>0||Object.keys(p.categories.flats).length>0)||c&&(Object.keys(c.categories.walls).length>0||Object.keys(c.categories.flats).length>0));return e.sharedSet={key:e.key,spriteTex:E.loadedCount>0?s("hd-sprites",E.layout,E.bitmaps):null,spriteInfo:E.layout.infoData,hudTex:C.loadedCount>0?s("hd-hud",C.layout,C.bitmaps):null,hudInfo:C.layout.infoData,hasWorldAssets:x},!0})());let r=await e.sharedPromise;return r||(e.sharedPromise=null),r}let dr=(e,r,i)=>n&&M===e.key&&r===qe&&l===i;function ut(e){let r=e.sharedSet;I=e.key,O.setHdAtlas(r.hudTex??Oe,r.hudInfo),O.setUpscaled(!0,e.nearestFilter),l&&(l.spriteHdInfoBuf.destroy(),l.spriteHdInfoBuf=f("hd-sprite-info",lt(l.worldTextures.length,r.spriteInfo)),Bt(l)),(!u||d!=="on")&&(u=!0,d="on",Qe())}async function cr(e,r){let i=l,g=e.sharedSet;if(!g||!dr(e,r,i))return"stale";if(!i)return ut(e),"ok";if(!g.hasWorldAssets)return i.worldHdTex?.destroy(),i.worldHdTex=null,i.worldHdKey=e.key,i.worldHdInfoBuf.destroy(),i.worldHdInfoBuf=f("hd-world-info",$e(i.worldTextures.length)),ut(e),"ok";let p=e.baseUrl?z(e.baseUrl):null,c=e.overlayUrl?z(e.overlayUrl):null,b=i.worldTextures.map((C,x)=>({layer:x,category:C.category==="flats"?"flats":"walls",name:C.name,skyWrapX:x===i.skyLayer})),v=await ht(i.worldTextures.length,b,p,c);if(!dr(e,r,i))return"stale";if(!v)return"failed";let E=v.loadedCount>0?s("hd-world",v.layout,v.bitmaps):null;return i.worldHdTex?.destroy(),i.worldHdInfoBuf.destroy(),i.worldHdTex=E,i.worldHdKey=e.key,i.worldHdInfoBuf=f("hd-world-info",v.layout.infoData),ut(e),"ok"}let Et=new Map,qa=(e,r,i,g)=>{let p=Et.get(e);return p||(p=yt(O.patchNames.length,r,i,g).then(c=>!c||c.matchedCount>0&&c.loadedCount===0?null:{key:e,normalTex:c.loadedCount>0?s("pbr-hud-nrm",c.layout,c.normalBitmaps,"#8080ff"):Y("pbr-hud-nrm-empty",128,128,255,255),ormTex:c.loadedCount>0?s("pbr-hud-orm",c.layout,c.ormBitmaps,"#ffc000"):Y("pbr-hud-orm-empty",255,192,0,255),emiTex:c.emissiveCount>0?s("pbr-hud-emi",c.layout,c.emissiveBitmaps,"#000000"):Y("pbr-hud-emi-empty",0,0,0,255),infoData:c.layout.infoData}),Et.set(e,p),p.then(c=>{c||Et.delete(e)})),p};async function fr(e){if(e.spriteSet&&e.hudSet)return!0;e.sharedPromise||(e.sharedPromise=(async()=>{let i=ke(e.baseUrl),g=e.overlayUrl?ke(e.overlayUrl):null,[p,c]=await Promise.all([i.loadManifest(),g?g.loadManifest():Promise.resolve(null)]);if(!p||g&&!c)return!1;let b=$.map((q,We)=>({layer:We,category:"sprites",name:q.name})),v=[];for(let q=0;q<O.patchNames.length;q++){let We=O.patchNames[q],gt=ce.has(We);!gt&&!bi.has(We)||v.push({layer:q,category:gt?"sprites":"hud",name:We,hudShade:!0})}let E=!!c&&v.some(q=>c.categories[q.category]?.[q.name.toUpperCase()]),C=`${e.baseUrl}|${E?e.overlayUrl:""}`,[x,H]=await Promise.all([yt($.length,b,i,g),qa(C,v,i,E?g:null)]);return!x||x.matchedCount>0&&x.loadedCount===0||!H?!1:(e.spriteSet={key:e.key,normalTex:x.loadedCount>0?s("pbr-spr-nrm",x.layout,x.normalBitmaps,"#8080ff"):Y("pbr-spr-nrm-empty",128,128,255,255),ormTex:x.loadedCount>0?s("pbr-spr-orm",x.layout,x.ormBitmaps,"#ffc000"):Y("pbr-spr-orm-empty",255,192,0,255),emiTex:x.emissiveCount>0?s("pbr-spr-emi",x.layout,x.emissiveBitmaps,"#000000"):Y("pbr-spr-emi-empty",0,0,0,255),infoData:x.layout.infoData},e.hudSet=H,!0)})());let r=await e.sharedPromise;return r||(e.sharedPromise=null),r}let pr=(e,r,i)=>Ie&&st===e.key&&r===qe&&l===i;function Rt(e){je=e.key;let r=e.hudSet;r&&O.setPbrAtlas(r.normalTex,r.ormTex,r.emiTex,r.infoData),l&&(l.spritePbrInfoBuf.destroy(),l.spritePbrInfoBuf=f("pbr-sprite-info",lt(l.worldTextures.length,e.spriteSet?.infoData??null)),Bt(l)),(!oe||le!=="on")&&(oe=!0,le="on",O.setPbr(!0),Je())}async function mr(e,r){let i=l;if(!e.spriteSet||!pr(e,r,i))return"stale";if(!i)return Rt(e),"ok";let g=ke(e.baseUrl),p=e.overlayUrl?ke(e.overlayUrl):null,c=i.worldTextures.map((x,H)=>({layer:H,category:x.category==="flats"?"flats":"walls",name:x.name,skyWrapX:H===i.skyLayer,liquid:x.category==="flats"&&Vr(x.name)})),b=await yt(i.worldTextures.length,c,g,p);if(!pr(e,r,i))return"stale";if(!b||b.matchedCount>0&&b.loadedCount===0)return"failed";let v=b.loadedCount>0?s("pbr-world-nrm",b.layout,b.normalBitmaps,"#8080ff"):Y("pbr-world-nrm-empty",128,128,255,255),E=b.loadedCount>0?s("pbr-world-orm",b.layout,b.ormBitmaps,"#ffc000"):Y("pbr-world-orm-empty",255,192,0,255),C=b.emissiveCount>0?s("pbr-world-emi",b.layout,b.emissiveBitmaps,"#000000"):Y("pbr-world-emi-empty",0,0,0,255);return i.worldPbr&&(i.worldPbr.normalTex.destroy(),i.worldPbr.ormTex.destroy(),i.worldPbr.emiTex.destroy()),i.worldPbrInfoBuf.destroy(),i.worldPbr={key:e.key,normalTex:v,ormTex:E,emiTex:C},i.worldPbrInfoBuf=f("pbr-world-info",b.layout.infoData),Rt(e),"ok"}async function gr(e){let r=++W;if(n=e.enabled,!e.enabled)return u=!1,d="off",O.setUpscaled(!1,!1),Qe(),!1;let i=e.manifestUrl??(e.overlayManifestUrl?null:bt),g=e.overlayManifestUrl??null,p=!!e.nearestFilter,c=_(i,g,p);if(M=c.key,u&&d==="on"&&I===c.key&&(!l||l.worldHdKey===c.key))return!0;d="loading",Qe();let b=await ur(c);if(r!==W||!n)return!1;if(!b)return u=!1,d="error",O.setUpscaled(!1,!1),Qe(),!1;if(l&&l.worldHdKey===c.key)return ut(c),!0;let v=await cr(c,qe);return r!==W||!n?!1:v==="failed"?(u=!1,d="error",O.setUpscaled(!1,!1),Qe(),!1):v==="ok"}let Wa={get enabled(){return u},get status(){return d},get manifest(){let e=M?R.get(M):null,r=e?.overlayUrl??e?.baseUrl??bt;return S.get(r)?.manifest??null},setEnabled(e){return gr({enabled:e,manifestUrl:bt})},setConfig:gr,toggle(){return this.setEnabled(!n)},onChange(e){return Ae.add(e),()=>{Ae.delete(e)}}},$a={get enabled(){return oe},get status(){return le},get activeManifestUrl(){return ot},get manifest(){return ot?ke(ot).manifest:null},async setConfig(e){let r=++Gt;if(Ie=e.enabled,!e.enabled)return oe=!1,le="off",O.setPbr(!1),Je(),!0;let i=e.manifestUrl??Cr,g=e.overlayManifestUrl??null,p=nt(i,g);if(ot=i,st=p.key,oe&&le==="on"&&je===p.key&&(!l||l.worldPbr?.key===p.key))return!0;le="loading",Je();let c=await fr(p);if(r!==Gt||!Ie)return!1;if(!c)return oe=!1,le="error",O.setPbr(!1),Je(),!1;if(l&&l.worldPbr?.key===p.key)return Rt(p),!0;let b=await mr(p,qe);return r!==Gt||!Ie?!1:b==="failed"?(oe=!1,le="error",O.setPbr(!1),Je(),!1):b==="ok"},onChange(e){return Tt.add(e),()=>{Tt.delete(e)}}},Ct=o.createBuffer({label:"sprite-instances",size:1024*at,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),At=new ArrayBuffer(16),Ya=new Float32Array(At,0,3),Xa=new Uint32Array(At,12,1),Mt=null,Lt=null,dt=null,br=null,ct=null,Ot=null,zt=null,ft=null,pt=null,mt=null,re=0,ae=0,Pe=0,we=0,Se=1,Ue=1,l=null,_e=null,m=null,ja=!0;function hr(){let e=Math.min(window.devicePixelRatio,2);if(re=t.width=Math.max(1,Math.floor(t.clientWidth*e)),ae=t.height=Math.max(1,Math.floor(t.clientHeight*e)),Mt?.destroy(),Mt=o.createTexture({size:[re,ae],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),Lt=Mt.createView(),dt?.destroy(),dt=o.createTexture({label:"fuzz-bg",size:[re,ae],format:w,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),br=o.createBindGroup({layout:U.fuzzLayout,entries:[{binding:0,resource:dt.createView()}]}),k.resize(re,ae),L){ct?.destroy(),Ot?.destroy(),zt?.destroy();let r=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;ct=o.createTexture({size:[re,ae],format:w,usage:r|GPUTextureUsage.COPY_SRC}),Ot=o.createTexture({size:[re,ae],format:Da,usage:r}),zt=o.createTexture({size:[re,ae],format:Ut,usage:r}),ft=ct.createView(),pt=Ot.createView(),mt=zt.createView(),L.setInputs(ft,pt,mt)}}function Ft(e,r){if(r.byteLength===0)return null;let i=o.createBuffer({label:e,size:r.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});return o.queue.writeBuffer(i,0,r),i}function Ka(e,r){e.christmasWireVbo=Ft("christmas-wire-vbo",r.wallLights.wireVertices),e.christmasWireCount=r.wallLights.wireVertexCount,e.christmasHaloVbo=Ft("christmas-halo-vbo",r.wallLights.haloInstances),e.christmasHaloCount=r.wallLights.haloCount,e.christmasSnowVbo=Ft("christmas-snow-vbo",r.snow.instances),e.christmasSnowCount=r.snow.count}function Za(e,r){qe++,l&&(l.atlas.texture.destroy(),l.atlas.sizes.destroy(),l.vbo.destroy(),l.skyVbo.destroy(),l.sectorLightBuf.destroy(),l.texTransBuf.destroy(),l.worldHdTex?.destroy(),l.worldHdInfoBuf.destroy(),l.spriteHdInfoBuf.destroy(),l.worldPbr&&(l.worldPbr.normalTex.destroy(),l.worldPbr.ormTex.destroy(),l.worldPbr.emiTex.destroy()),l.worldPbrInfoBuf.destroy(),l.spritePbrInfoBuf.destroy(),l.christmasWireVbo?.destroy(),l.christmasHaloVbo?.destroy(),l.christmasSnowVbo?.destroy());let i=new Map;for(let be=0;be<$.length;be++)i.set($[be].name,e.textures.length+be);let g=Br(o,[...e.textures,...$]),p=Math.max(16,Math.ceil(e.vertices.byteLength*1.5)),c=o.createBuffer({label:"level",size:p,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});e.vertices.byteLength>0&&o.queue.writeBuffer(c,0,e.vertices);let b=Math.max(16,Math.ceil(e.skyVertices.byteLength*1.5)),v=o.createBuffer({label:"level-sky",size:b,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});e.skyVertices.byteLength>0&&o.queue.writeBuffer(v,0,e.skyVertices);let E=o.createBuffer({label:"sector-light",size:Math.max(16,r*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),C=new Uint32Array(e.textures.length);for(let be=0;be<C.length;be++)C[be]=be;let x=o.createBuffer({label:"tex-translation",size:Math.max(16,C.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});o.queue.writeBuffer(x,0,C);let H=I?R.get(I)??null:null,q=f("hd-world-info",$e(e.textures.length)),We=f("hd-sprite-info",lt(e.textures.length,H?.sharedSet?.spriteInfo??null)),gt=je?se.get(je)?.spriteSet?.infoData??null:null,ei=f("pbr-world-info",$e(e.textures.length)),ti=f("pbr-sprite-info",lt(e.textures.length,gt));l={atlas:g,vbo:c,vboCapacity:p,count:e.count,opaqueCount:e.opaqueCount,liquidCount:e.liquidCount,maskedCount:e.maskedCount,skyVbo:v,skyVboCapacity:b,skyCount:e.skyCount,sectorLightBuf:E,texTransBuf:x,bindGroup:null,skyBindGroup:null,spriteBindGroup:null,spriteLayer:i,worldTextures:e.textures,skyLayer:e.skyLayer,worldHdKey:null,worldHdTex:null,worldHdInfoBuf:q,spriteHdInfoBuf:We,worldPbr:null,worldPbrInfoBuf:ei,spritePbrInfoBuf:ti,christmasWireVbo:null,christmasWireCount:0,christmasHaloVbo:null,christmasHaloCount:0,christmasSnowVbo:null,christmasSnowCount:0,christmasPending:e},Bt(l);let _t=M?R.get(M)??null:null;if(n&&_t){let be=qe;ur(_t).then(Vt=>{Vt&&cr(_t,be)})}let Dt=st?se.get(st)??null:null;if(Ie&&Dt){let be=qe;fr(Dt).then(Vt=>{Vt&&mr(Dt,be)})}console.log(`${e.count/3} tris, ${g.layerCount} layers, ${jr().length} thinkers`)}function Qa(e){l&&(e.vertices.byteLength>l.vboCapacity&&(l.vboCapacity=Math.max(16,Math.ceil(e.vertices.byteLength*1.5)),l.vbo.destroy(),l.vbo=o.createBuffer({label:"level",size:l.vboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),e.vertices.byteLength>0&&o.queue.writeBuffer(l.vbo,0,e.vertices),l.count=e.count,l.opaqueCount=e.opaqueCount,l.liquidCount=e.liquidCount,l.maskedCount=e.maskedCount,e.skyVertices.byteLength>l.skyVboCapacity&&(l.skyVboCapacity=Math.max(16,Math.ceil(e.skyVertices.byteLength*1.5)),l.skyVbo.destroy(),l.skyVbo=o.createBuffer({label:"level-sky",size:l.skyVboCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),e.skyVertices.byteLength>0&&o.queue.writeBuffer(l.skyVbo,0,e.skyVertices),l.skyCount=e.skyCount)}let Ja={get active(){return A.active},get followMode(){return A.followMode},get grid(){return A.grid},get bigState(){return A.bigState},toggle:()=>A.toggle(),stop:()=>A.stop(),resetLevel:()=>A.resetLevel(),setFollowMode:e=>A.setFollowMode(e),setGrid:e=>A.setGrid(e),key:(e,r,i)=>A.key(e,r,i),clearHeldKeys:()=>A.clearHeldKeys(),panByNdc:(e,r)=>A.panByNdc?.(e,r),zoomByFactor:e=>A.zoomByFactor?.(e),tick:()=>A.tick(),cheatCycle:()=>A.cheatCycle(),consumeMessage:()=>A.consumeMessage(),prepare:(e,r,i,g,p,c,b,v)=>A.prepare(e,r,i,g,p,c,b,v),hudQuads:(e,r,i)=>A.hudQuads(e,r,i)};hr();let yr=0,vr=0,xr=re,Pr=ae,wr=1,Sr=1;return{clipZeroToOne:!0,patchOf:O.patchOf,get width(){return re},get height(){return ae},automap:Ja,postProcess:L??void 0,upscaled:Wa,pbr:$a,setPbrLighting(e,r,i,g,p,c=0,b=.8,v=0){if(!oe){O.setPbr(!1);return}a[0]=e[0],a[1]=e[1],a[2]=e[2],a[3]=1;let E=Math.min(g,kt);a[4]=E,a[5]=p,a[6]=1,a[7]=0;for(let C=0;C<E;C++){let x=C*4,H=8+x;a[H]=r[x],a[H+1]=r[x+1],a[H+2]=r[x+2];let q=Math.max(r[x+3],1);a[H+3]=1/(q*q)}E>0&&a.set(i.subarray(0,E*4),8+kt*4),o.queue.writeBuffer(Ce,0,a),O.setPbr(!0,c,b,v,p)},setChristmasMode(e,r=!1){sr=e,lr=r},setHolidayBanner(e,r=!1){O.setHolidayBanner(e,r)},drawChristmasEffects(e,r,i,g,p){if(!l||!m)return;let c=p?.wallLights??!0,b=p?.outdoorSnow??!0,v=p?.retroStyle??lr,E=p?.phase!=="translucent",C=p?.phase!=="opaque";!c&&!b||(l.christmasPending&&(Ka(l,l.christmasPending.christmas),l.christmasPending=null),N.set(e,0),N[16]=r[0],N[17]=r[1],N[18]=r[2],N[19]=0,N[20]=i[0],N[21]=i[1],N[22]=i[2],N[23]=0,N[24]=g,N[25]=v?1:0,N[26]=0,N[27]=0,o.queue.writeBuffer(he,0,N),m.setViewport(Pe,we,Se,Ue,0,1),m.setBindGroup(0,Ee),E&&c&&l.christmasWireVbo&&l.christmasWireCount>0&&(m.setPipeline(fe),m.setVertexBuffer(0,l.christmasWireVbo),m.draw(l.christmasWireCount)),C&&c&&l.christmasHaloVbo&&l.christmasHaloCount>0&&(m.setPipeline(ve),m.setVertexBuffer(0,l.christmasHaloVbo),m.draw(6,l.christmasHaloCount)),C&&b&&l.christmasSnowVbo&&l.christmasSnowCount>0&&(m.setPipeline(Ve),m.setVertexBuffer(0,l.christmasSnowVbo),m.draw(6,l.christmasSnowCount)))},spriteLayerOf:e=>l?.spriteLayer.get(e),resize:hr,setLevel:Za,updateGeometry:Qa,setGamma:e=>K.setGamma(e),setViewRect(e,r,i,g){if(!m||re<=0||ae<=0)return;let p=re*wr,c=ae*Sr,b=(re-p)*.5,v=(ae-c)*.5,E=Math.max(0,Math.min(re-1,Math.round(b+e/320*p))),C=Math.max(0,Math.min(ae-1,Math.round(v+r/200*c))),x=Math.max(E+1,Math.min(re,Math.round(b+(e+i)/320*p))),H=Math.max(C+1,Math.min(ae,Math.round(v+(r+g)/200*c)));Pe=E,we=C,Se=x-E,Ue=H-C,m.setViewport(Pe,we,Se,Ue,0,1),m.setScissorRect(Pe,we,Se,Ue)},resetViewRect(){!m||re<=0||ae<=0||(Pe=yr,we=vr,Se=xr,Ue=Pr,m.setViewport(0,0,re,ae,0,1),m.setScissorRect(0,0,re,ae))},isMelting:()=>k.melting(),requestWipe:()=>k.request(),beginFrame(e){_e=o.createCommandEncoder(),k.capture(_e);let r=e?{r:1,g:0,b:1,a:1}:{r:0,g:0,b:0,a:1},i=L?[{view:ft,clearValue:r,loadOp:"clear",storeOp:"store"},{view:pt,clearValue:mi,loadOp:"clear",storeOp:"store"},{view:mt,clearValue:gi,loadOp:"clear",storeOp:"store"}]:[{view:k.sceneView(),clearValue:r,loadOp:"clear",storeOp:"store"}];m=_e.beginRenderPass({colorAttachments:i,depthStencilAttachment:{view:Lt,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}})},setViewport(e,r,i,g,p,c,b){Pe=e,we=r,Se=i,Ue=g,yr=e,vr=r,xr=i,Pr=g,wr=p,Sr=c,O.setGlobals(p,c,b)},hudBeginFrame:()=>O.beginFrame(),drawSky(e,r,i,g,p,c,b,v){La(o,ie,e,r,g,p,c,Pe,we,Se,Ue,b,v,u),m.setViewport(Pe,we,Se,Ue,0,1),m.setBindGroup(0,l.skyBindGroup),l.skyCount>0&&(m.setPipeline(ie.polyPipeline),m.setVertexBuffer(0,l.skyVbo),m.draw(l.skyCount)),m.setPipeline(ie.bgPipeline),m.draw(3)},drawWorld(e,r,i,g,p,c){let b=!!L?.isWaterPbrEnabled();Ca(o,F,e,r,i,g,u,oe,b,sr),o.queue.writeBuffer(l.sectorLightBuf,0,p),o.queue.writeBuffer(l.texTransBuf,0,c),m.setViewport(Pe,we,Se,Ue,0,1),m.setBindGroup(0,l.bindGroup),m.setVertexBuffer(0,l.vbo);let{opaqueCount:v,liquidCount:E,maskedCount:C}=l,x=v+E;if(!oe)x>0&&(m.setPipeline(F.classicOpaquePipeline),m.draw(x,1,0,0)),C>0&&(m.setPipeline(F.classicMaskedPipeline),m.draw(C,1,x,0));else{let H=ja&&x>0;H&&(m.setPipeline(F.depthPrepassPipeline),m.draw(x,1,0,0));let q=H?F.pbrOpaqueEqPipeline:F.pbrOpaquePipeline;L?b?(v>0&&(m.setPipeline(q),m.draw(v,1,0,0)),E>0&&(m.setPipeline(H&&F.classicOpaqueEqPipeline?F.classicOpaqueEqPipeline:F.classicOpaquePipeline),m.draw(E,1,v,0))):x>0&&(m.setPipeline(q),m.draw(x,1,0,0)):(v>0&&(m.setPipeline(q),m.draw(v,1,0,0)),E>0&&F.pbrLiquidPipeline&&(m.setPipeline(H&&F.pbrLiquidEqPipeline?F.pbrLiquidEqPipeline:F.pbrLiquidPipeline),m.draw(E,1,v,0))),C>0&&(m.setPipeline(F.pbrMaskedPipeline),m.draw(C,1,x,0))}},drawSprites(e,r,i,g,p){let c=r+i;if(!(c<=0)&&(Ya.set(g,0),Xa[0]=p>>>0,o.queue.writeBuffer(U.camera,0,At),o.queue.writeBuffer(Ct,0,e,0,c*(at/4)),m.setViewport(Pe,we,Se,Ue,0,1),r>0&&(m.setPipeline(oe?U.getPbrPipeline():U.pipeline),m.setBindGroup(0,l.spriteBindGroup),m.setVertexBuffer(0,Ct),m.draw(6,r)),i>0)){m.end();let b=L?ct:k.sceneTexture();_e.copyTextureToTexture({texture:b},{texture:dt},[re,ae]);let v=L?[{view:ft,loadOp:"load",storeOp:"store"},{view:pt,loadOp:"load",storeOp:"store"},{view:mt,loadOp:"load",storeOp:"store"}]:[{view:k.sceneView(),loadOp:"load",storeOp:"store"}];m=_e.beginRenderPass({colorAttachments:v,depthStencilAttachment:{view:Lt,depthLoadOp:"load",depthStoreOp:"store"}}),m.setViewport(Pe,we,Se,Ue,0,1),m.setPipeline(U.fuzzPipeline),m.setBindGroup(0,l.spriteBindGroup),m.setBindGroup(1,br),m.setVertexBuffer(0,Ct,r*at),m.draw(6,i)}},drawAutomap:()=>{m.setViewport(Pe,we,Se,Ue,0,1),A.draw(m)},drawHud:(e,r)=>{m.setViewport(0,0,re,ae,0,1),O.draw(m,e,r)},present(e){m.end(),L&&L.render(_e,k.sceneView(),re,ae,e),k.present(_e,y.getCurrentTexture().createView(),e),o.queue.submit([_e.finish()]),m=null,_e=null}}}var or=`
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
`,hi=128,Ia=12,Ha=or.split(`
`).length-1;function Na(t,h){let G=GPUShaderStage.FRAGMENT,T=Math.max(256,t.limits.minUniformBufferOffsetAlignment),V=[{binding:0,visibility:G,sampler:{type:"filtering"}},{binding:1,visibility:G,texture:{sampleType:"float"}},{binding:2,visibility:G,texture:{sampleType:"float"}},{binding:3,visibility:G,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:4,visibility:G,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:5,visibility:G,sampler:{type:"filtering"}},{binding:6,visibility:G,sampler:{type:"filtering"}},{binding:7,visibility:G,texture:{sampleType:"uint"}}],X=t.createSampler({magFilter:"linear",minFilter:"linear"}),o=t.createBuffer({size:Ia*T,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),j=new ArrayBuffer(Ia*T),y=new Float32Array(j),w=new Uint32Array(j),P=Math.log2(1024)+1,L=t.createTexture({size:[1024,1024,Pa],format:"rgba8unorm",mipLevelCount:P,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});wa().forEach((a,s)=>{Sa(a,1024).forEach((f,S)=>{let R=1024>>S;t.queue.writeTexture({texture:L,mipLevel:S,origin:{x:0,y:0,z:s}},f,{bytesPerRow:R*4,rowsPerImage:R},{width:R,height:R,depthOrArrayLayers:1})})});let k=L.createView({dimension:"2d-array"}),A=t.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),K=a=>{let s=a==="cube"?6:1,f=t.createTexture({size:[1,1,s],dimension:a==="3d"?"3d":"2d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let S=0;S<s;S++)t.queue.writeTexture({texture:f,origin:{x:0,y:0,z:S}},new Uint8Array([0,0,0,255]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1,depthOrArrayLayers:1});return f.createView({dimension:rt[a].view})},J={"2d":K("2d"),array:K("array"),cube:K("cube"),"3d":K("3d")},ee=a=>{let s=a.spec.kind,{width:f,height:S,images:R}=a,z=s==="2d"?1:R.length,Q=s==="3d"?1:s==="2d"&&a.spec.explicitMips?R.length:Math.floor(Math.log2(Math.max(f,S)))+1,_=t.createTexture({size:[f,S,z],dimension:s==="3d"?"3d":"2d",format:"rgba8unorm",mipLevelCount:Q,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),n=(u,d,M,I,W)=>t.queue.writeTexture({texture:_,mipLevel:I,origin:{x:0,y:0,z:W}},u,{bytesPerRow:d*4,rowsPerImage:M},{width:d,height:M,depthOrArrayLayers:1});return s==="2d"&&a.spec.explicitMips?R.forEach((u,d)=>n(u,Math.max(1,f>>d),Math.max(1,S>>d),d,0)):s==="2d"?Qt(R[0],f,S).forEach((u,d)=>n(u.data,u.w,u.h,d,0)):s==="3d"?R.forEach((u,d)=>n(u,f,S,0,d)):R.forEach((u,d)=>Qt(u,f,S).forEach((M,I)=>n(M.data,M.w,M.h,I,d))),_.createView({dimension:rt[s].view})},de=a=>a.map((s,f)=>`@group(0) @binding(${8+f}) var iChannel${s.index}: ${rt[s.kind].wgsl};`).join(`
`),pe=a=>t.createBindGroupLayout({entries:[...V,...a.map((s,f)=>({binding:8+f,visibility:G,texture:{sampleType:"float",viewDimension:rt[s.kind].view}}))]}),F=(a,s,f,S)=>{let R=t.createShaderModule({label:S,code:or+(s.length?de(s)+`
`:"")+a+ka});return t.createRenderPipeline({label:S,layout:t.createPipelineLayout({bindGroupLayouts:[f]}),vertex:{module:R,entryPoint:"vs"},fragment:{module:R,entryPoint:"fs",targets:[{format:h}]},primitive:{topology:"triangle-list"}})},ie=a=>{let s=a===ia?na:Ze.find(Q=>Q.name===a)??Ze[0],{specs:f,errors:S}=Kt(s.wgsl),R=pe(f),z={pipeline:F(s.wgsl,f,R,`pp-${s.name}`),layout:R,channels:[],headerLines:Ha,parseErrs:S,sceneBind:null,scratchBind:null};return z.channels=f.map(Q=>{let _={spec:Q,view:null,load:Promise.resolve()};return _.load=Zt(Q).then(n=>{_.view=ee(n),z.sceneBind=null,z.scratchBind=null}).catch(n=>{_.error=n.message,console.warn(n.message)}),_}),z},U=Ze.map(a=>({name:a.name,scope:a.scope,defaultOnOverlay:a.defaultOnOverlay,author:a.author,authorUrl:a.authorUrl,src:a.src,license:a.license,licenseUrl:a.licenseUrl,hidden:a.hidden})),Z=null,$=null,ce=null,O=null,he=null,N=0,ye=0,Ee=new Map,me=a=>{if(a===vt&&Re)return Re;let s=Ee.get(a);return s||(s=ie(a),Ee.set(a,s)),s};me(Me);let D=$t(),te=Me,ge="surface",Re=null,ne=null,fe=aa,Le=!0,ve=null,Ge=new Set,Ve=0,Te=0,xe=new Float32Array([0,0,0,0]),B=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,-1,1,1,0,1]),Y=a=>{let s=f=>{a==="all"&&(f.sceneBind=null),f.scratchBind=null};for(let f of Ee.values())s(f);Re&&s(Re)},Oe=(a,s)=>t.createBindGroup({layout:a.layout,entries:[{binding:0,resource:X},{binding:1,resource:s},{binding:2,resource:$},{binding:3,resource:{buffer:o,offset:0,size:hi}},{binding:4,resource:k},{binding:5,resource:A},{binding:6,resource:A},{binding:7,resource:ce},...a.channels.map((f,S)=>({binding:8+S,resource:f.view??J[f.spec.kind]}))]}),He=(a,s)=>!Z||!$||!ce?null:s==="scratch"?he?(a.scratchBind||(a.scratchBind=Oe(a,he)),a.scratchBind):null:(a.sceneBind||(a.sceneBind=Oe(a,Z)),a.sceneBind),Ne=(a,s)=>{O&&N===a&&ye===s||(O?.destroy(),O=t.createTexture({size:[a,s],format:h,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),he=O.createView(),N=a,ye=s,Y("scratch"))},ue=()=>{ve=null;for(let a of Yt(D,ne,fe))me(a.effect)},Ce=()=>(ve||(ve=Yt(D,ne,fe&&Le)),ve);return{effects:U,language:"wgsl",current:()=>ne?vt:Ke(D,te),setEffect(a){let s=U.find(f=>f.name===a);s&&(ne=null,D=ra(a,U),te=a,ge=Zr(s)?"screen":"surface",ue())},getFilterConfig:()=>Kr(D),setFilterConfig(a){ne=null,D=Qr(a,U),te=Ke(D,te),ge=D.screen===te&&te!==Me?"screen":"surface",ue()},setScreenEffect(a){ne=null,D=Jr(D,a,U),ge="screen",te=a===Me?Ke(D):D.screen,ue()},setObjectEffect(a,s){ne=null,D=ea(D,a,s,U),ge="surface",te=s===Me?Ke(D):D.objects[a],ue()},setAllObjectEffects(a){ne=null,D=ta(D,a,U),ge="surface",te=a===Me?Ke(D):a,ue()},resetFilters(){ne=null,D=$t(),te=Me,ge="surface",ue()},isWaterPbrEnabled:()=>fe,setWaterPbrEnabled(a){let s=!!a,f=s!==fe;if(fe=s,ue(),f)for(let S of Ge)S(fe)},onWaterPbrChange(a){return Ge.add(a),()=>{Ge.delete(a)}},setLiquidVisible(a){let s=!!a;s!==Le&&(Le=s,ve=null)},setMouse(a,s,f){xe[0]=a,xe[1]=s,xe[2]=f?1:0},setCamera(a,s,f,S,R,z,Q=0,_=1){B[0]=a[0],B[1]=a[1],B[2]=a[2],B[3]=s[0],B[4]=s[1],B[5]=s[2],B[6]=f[0],B[7]=f[1],B[8]=f[2],B[9]=S[0],B[10]=S[1],B[11]=S[2],B[12]=R,B[13]=z,B[14]=Q,B[15]=_},sourceOf:a=>(Ze.find(s=>s.name===a)?.wgsl??Ze[0].wgsl).trim(),async setCustomSource(a){let{specs:s,errors:f}=Kt(a),S=Ha+(s.length?de(s).split(`
`).length:0),R=pe(s);t.pushErrorScope("validation");let z=t.createShaderModule({code:or+(s.length?de(s)+`
`:"")+a+ka}),Q=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[R]}),vertex:{module:z,entryPoint:"vs"},fragment:{module:z,entryPoint:"fs",targets:[{format:h}]},primitive:{topology:"triangle-list"}}),_=await t.popErrorScope(),n=(await z.getCompilationInfo()).messages.filter(d=>d.type==="error").map(d=>({line:Math.max(1,d.lineNum-S),col:Math.max(1,d.linePos),message:d.message}));if(n.length)return n;if(_)return[{line:1,col:1,message:_.message}];let u={pipeline:Q,layout:R,channels:[],headerLines:S,parseErrs:f,sceneBind:null,scratchBind:null};return u.channels=s.map(d=>{let M={spec:d,view:null,load:Promise.resolve()};return M.load=Zt(d).then(I=>{M.view=ee(I),u.sceneBind=null,u.scratchBind=null}).catch(I=>{M.error=I.message,console.warn(I.message)}),M}),Re=u,ne||(ge==="screen"&&D.screen!==Me?ne={kind:"screen"}:ge==="surface"&&te!==Me&&te!==vt&&Object.values(D.objects).includes(te)?ne={kind:"surface",replaceEffect:te}:ne={kind:"all"}),ue(),await Promise.all(u.channels.map(d=>d.load)),[...f.map(d=>({line:d.line,col:1,message:d.message,kind:"resource"})),...u.channels.filter(d=>d.error).map(d=>({line:d.spec.line,col:1,message:d.error,kind:"resource"}))]},setInputs(a,s,f){Z=a,$=s,ce=f,Y("all")},render(a,s,f,S,R){Ve+=R/1e3,Te+=1;let z=Ce();z.some(n=>n.target==="scratch"||n.source==="scratch")&&Ne(f,S);let Q=T>>2;for(let n=0;n<z.length;n++){let u=n*Q;y[u+0]=f,y[u+1]=S,y[u+2]=1,y[u+3]=Ve,y[u+4]=xe[0],y[u+5]=xe[1],y[u+6]=xe[2],y[u+7]=0,y[u+8]=Te,w[u+9]=z[n].waterPbrUniform,y[u+12]=B[0],y[u+13]=B[1],y[u+14]=B[2],y[u+15]=B[12],y[u+16]=B[3],y[u+17]=B[4],y[u+18]=B[5],y[u+19]=B[13],y[u+20]=B[6],y[u+21]=B[7],y[u+22]=B[8],w[u+23]=z[n].categoryMask>>>0,y[u+24]=B[9],y[u+25]=B[10],y[u+26]=B[11],w[u+27]=z[n].flags>>>0,y[u+28]=B[14],y[u+29]=B[15],y[u+30]=0,y[u+31]=0}t.queue.writeBuffer(o,0,j,0,z.length*T);let _=0;for(;_<z.length;){let n=z[_].target,u=n==="scratch"?he:s,d=a.beginRenderPass({colorAttachments:[{view:u,clearValue:{r:0,g:0,b:0,a:1},loadOp:z[_].loadOp,storeOp:"store"}]});for(;_<z.length&&z[_].target===n;){let M=me(z[_].effect),I=He(M,z[_].source);I&&(d.setPipeline(M.pipeline),d.setBindGroup(0,I,[_*T]),d.draw(3)),_++}d.end()}}}}async function Pn(t){if(!navigator.gpu)throw new Error("WebGPU not available in this browser");let h=document.querySelector("#screen"),{wad:G,info:T}=await qr(),V=await Va(h,G,{postProcessFactory:Na});Ua(h,V.postProcess),Ga(h,V.postProcess),await ya(h,G,V,{wadInfo:T,renderer:t})}export{Pn as bootWebGPU};
