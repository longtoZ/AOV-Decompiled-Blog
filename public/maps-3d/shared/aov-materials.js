import * as THREE from 'https://esm.sh/three@0.160.0';

const DEFAULT_VISION = [
  [50, -50, 20],
  [34, -34, 13],
  [18, -18, 11],
  [-50, 50, 20],
  [-34, 34, 13],
  [-18, 18, 11],
  [44, -22, 13],
  [43, 6, 13],
  [42, 32, 12],
  [20, 42, 11],
  [22, -44, 13],
  [-6, -43, 13],
  [-32, -42, 12],
  [-42, -20, 11],
  [-44, 22, 13],
  [-22, 44, 13],
  [0, 0, 15]
];

const FOW_FRAGMENT = `
  if (uFowEnabled > 0.5) {
    vec2 p = vFowWorldPos.xz;
    vec2 warp = vec2(
      sin(p.y * 0.17 + p.x * 0.08) + 0.5 * cos(p.y * 0.31),
      cos(p.x * 0.17 - p.y * 0.08) + 0.5 * sin(p.x * 0.29)
    ) * 2.2;
    vec2 wp = p + warp;
    float acc = 0.0;
    for (int i = 0; i < 17; i++) {
      float d = length(wp - uVision[i].xy);
      acc += smoothstep(uVision[i].z * 1.15, uVision[i].z * 0.25, d);
    }
    float vis = smoothstep(0.12, 0.88, clamp(acc, 0.0, 1.0));
    vec3 fowTint = mix(vec3(0.75, 0.82, 0.95) * (1.0 - uFowDarkness), vec3(1.0), vis);
    gl_FragColor.rgb *= fowTint;
  }
  #include <dithering_fragment>
`;

const SPLAT_MAP_FRAGMENT = {
  mix: `
    vec4 splat1Color;
    if (uIsWaterSplat > 0.5) {
      vec2 uvA = vSplat1Uv * 0.35;
      vec2 uvB = vec2(vSplat1Uv.x * 0.21 - vSplat1Uv.y * 0.17, vSplat1Uv.x * 0.17 + vSplat1Uv.y * 0.21) + vec2(0.37, 0.61);
      splat1Color = mix(texture2D(uSplat1, uvA), texture2D(uSplat1, uvB), 0.5);
    } else {
      splat1Color = texture2D(uSplat1, vSplat1Uv);
    }
    diffuseColor.rgb = mix(diffuseColor.rgb, splat1Color.rgb, clamp(vSplatWeight, 0.0, 1.0));
  `,
  boost: `
    vec4 splat1Color = texture2D(uSplat1, vSplat1Uv);
    if (uIsWaterSplat > 0.5) {
      float riverW = smoothstep(0.08, 0.55, clamp(vSplatWeight, 0.0, 1.0));
      vec3 riverCol = splat1Color.rgb * vec3(1.1, 2.7, 3.0);
      diffuseColor.rgb = mix(diffuseColor.rgb * 1.6, riverCol, riverW);
    } else {
      float grassW = smoothstep(0.08, 0.65, clamp(vSplatWeight, 0.0, 1.0)) * 0.62;
      vec3 grassCol = splat1Color.rgb * vec3(2.3, 3.1, 1.4);
      diffuseColor.rgb = mix(diffuseColor.rgb * 1.9, grassCol, grassW);
    }
  `
};

function resolvePath(file, prefix) {
  return prefix && !file.startsWith(prefix) ? prefix + file : file;
}

export function createMaterialSystem(options = {}) {
  const {
    texturePrefix = '',
    alphaPrefix = texturePrefix,
    includeSplat1AsMain = true,
    splat2Rule = 'off',
    waterByName = false,
    splatWeightChannel = 'r',
    splatUvSpace = 'uv',
    splatShader = 'mix',
    splat1Override = null,
    stoneEmissive = false,
    foliageAlpha = false,
    nonSplatBrightness = 1,
    programCacheKey = null,
    clampMainTexture = null
  } = options;

  const texLoader = new THREE.TextureLoader();
  const texCache = new Map();
  const matCache = new Map();
  const sceneMaterials = [];
  const fowUniforms = {
    uFowEnabled: { value: 1.0 },
    uFowDarkness: { value: 0.55 },
    uVision: {
      value: DEFAULT_VISION.map(([x, y, z]) => new THREE.Vector3(x, y, z))
    }
  };

  function loadTex(file, scale = [1, 1], offset = [0, 0], repeat = true, srgb = true) {
    const key = `${file}|${scale[0]},${scale[1]}|${offset[0]},${offset[1]}|${repeat}|${srgb}`;
    if (texCache.has(key)) return texCache.get(key);
    const t = texLoader.load(file);
    t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.repeat.set(scale[0], scale[1]);
    t.offset.set(offset[0], offset[1]);
    texCache.set(key, t);
    return t;
  }

  function createSceneMaterial(matName, meta, lmIndex, hasUv2, hasColor, lightmaps) {
    const matKey = `${matName}|${lmIndex}|${hasUv2}|${hasColor}`;
    if (matCache.has(matKey)) return matCache.get(matKey);
    const tp = (meta && meta.textures) ? meta.textures : {};
    const hasAlpha = Boolean(tp._AlphaTex && tp._MainTex);
    const mainInfo = includeSplat1AsMain
      ? (tp._MainTex || tp._Splat0 || tp._Splat1)
      : (tp._MainTex || tp._Splat0);
    let hasSplat2 = false;
    if (splat2Rule === 'splat0_splat1') {
      hasSplat2 = Boolean(!hasAlpha && tp._Splat0 && tp._Splat1 && hasColor);
    } else if (splat2Rule === 'main_splat1') {
      hasSplat2 = Boolean(!hasAlpha && mainInfo && tp._Splat1 && hasColor);
    }
    const isWaterSplat = Boolean(
      hasSplat2 && (
        (waterByName && /river|water/i.test(matName)) ||
        tp._Splat1.scale[0] >= 8 ||
        tp._Splat1.scale[1] >= 8
      )
    );

    const clampMain = clampMainTexture ? Boolean(clampMainTexture(matName, tp)) : false;
    let mapTex = null;
    if (hasAlpha) {
      mapTex = loadTex(`${alphaPrefix}${matName}_rgba.webp`, mainInfo.scale, mainInfo.offset, !clampMain);
    } else if (mainInfo) {
      mapTex = loadTex(resolvePath(mainInfo.file, texturePrefix), mainInfo.scale, mainInfo.offset, !clampMain);
    }

    let splat1Info = null;
    if (hasSplat2) {
      if (splat1Override) {
        splat1Info = splat1Override(matName, tp, isWaterSplat);
      } else {
        splat1Info = {
          file: resolvePath(tp._Splat1.file, texturePrefix),
          scale: tp._Splat1.scale,
          offset: tp._Splat1.offset
        };
      }
    }
    const splat1Tex = splat1Info ? loadTex(splat1Info.file, splat1Info.scale, splat1Info.offset, true) : null;

    let lmTex = null;
    if (hasUv2 && lmIndex >= 0 && lightmaps[lmIndex]) {
      lmTex = lightmaps[lmIndex];
    }

    const useLm = Boolean(document.getElementById('useLightmap')?.checked);
    const isStone = stoneEmissive && /rock|stone|cliff|wall|bridge|teleportrock/i.test(matName);
    const isFoliage = foliageAlpha && /tree|plant|grass|leaf|bush|flower|vine/i.test(matName);
    const matParams = {
      map: mapTex,
      lightMap: (useLm && lmTex) ? lmTex : null,
      lightMapIntensity: parseFloat(document.getElementById('sunInt').value) * 3.5,
      vertexColors: false,
      alphaTest: (hasAlpha || isFoliage) ? 0.35 : 0,
      transparent: hasAlpha,
      side: THREE.DoubleSide,
      fog: true
    };
    if (stoneEmissive) {
      matParams.emissiveMap = isStone ? mapTex : null;
      matParams.emissive = isStone ? new THREE.Color(0xffffff) : new THREE.Color(0x000000);
      matParams.emissiveIntensity = isStone ? 0.35 : 0;
    }
    const mat = new THREE.MeshLambertMaterial(matParams);
    if (hasSplat2) {
      mat.customProgramCacheKey = () => programCacheKey;
    }

    function attachFow(m) {
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uFowEnabled = fowUniforms.uFowEnabled;
        shader.uniforms.uFowDarkness = fowUniforms.uFowDarkness;
        shader.uniforms.uVision = fowUniforms.uVision;
        if (hasSplat2 && m === mat) {
          shader.uniforms.uSplat1 = { value: splat1Tex };
          shader.uniforms.uSplat1Scale = { value: new THREE.Vector2(splat1Info.scale[0], splat1Info.scale[1]) };
          shader.uniforms.uSplat1Offset = { value: new THREE.Vector2(splat1Info.offset[0], splat1Info.offset[1]) };
          shader.uniforms.uIsWaterSplat = { value: isWaterSplat ? 1.0 : 0.0 };
          shader.vertexShader = `
            attribute vec4 color;
            uniform vec2 uSplat1Scale;
            uniform vec2 uSplat1Offset;
            varying float vSplatWeight;
            varying vec2 vSplat1Uv;
            varying vec3 vFowWorldPos;
          \n` + shader.vertexShader.replace(
            '#include <worldpos_vertex>',
            `#include <worldpos_vertex>
            vSplatWeight = color.${splatWeightChannel};
            vFowWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
            vSplat1Uv = ${splatUvSpace === 'world' ? 'vFowWorldPos.xz' : 'uv'} * uSplat1Scale + uSplat1Offset;`
          );
          shader.fragmentShader = `
            uniform sampler2D uSplat1;
            uniform float uIsWaterSplat;
            varying float vSplatWeight;
            varying vec2 vSplat1Uv;
            uniform float uFowEnabled;
            uniform float uFowDarkness;
            uniform vec3 uVision[17];
            varying vec3 vFowWorldPos;
          \n` + shader.fragmentShader
            .replace('#include <map_fragment>', `#include <map_fragment>\n${SPLAT_MAP_FRAGMENT[splatShader]}`)
            .replace('#include <dithering_fragment>', FOW_FRAGMENT);
        } else {
          shader.vertexShader = 'varying vec3 vFowWorldPos;\n' + shader.vertexShader.replace(
            '#include <worldpos_vertex>',
            '#include <worldpos_vertex>\nvFowWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
          );
          let frag = shader.fragmentShader;
          if (nonSplatBrightness !== 1) {
            frag = frag.replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb *= ${nonSplatBrightness};`);
          }
          shader.fragmentShader = `
            uniform float uFowEnabled;
            uniform float uFowDarkness;
            uniform vec3 uVision[17];
            varying vec3 vFowWorldPos;
          \n` + frag.replace('#include <dithering_fragment>', FOW_FRAGMENT);
        }
      };
    }

    attachFow(mat);
    mat.userData.origLightMap = lmTex;
    mat.userData.attachFow = attachFow;
    sceneMaterials.push(mat);
    matCache.set(matKey, mat);
    return mat;
  }

  return { texLoader, texCache, matCache, sceneMaterials, fowUniforms, loadTex, createSceneMaterial };
}
