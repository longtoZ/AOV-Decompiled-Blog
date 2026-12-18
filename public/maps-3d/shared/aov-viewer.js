import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'https://esm.sh/three@0.160.0/examples/jsm/exporters/GLTFExporter.js';
import { createMaterialSystem } from './aov-materials.js';
import { setupTowers } from './aov-towers.js';

const DIAG_MIRROR_MATRIX = new THREE.Matrix4().set(
  0, 0, -1, 0,
  0, 1, 0, 0,
  -1, 0, 0, 0,
  0, 0, 0, 1
);

function resolveAssetPath(file, prefix) {
  return prefix && !file.startsWith(prefix) ? prefix + file : file;
}

export function initAovViewer(options) {
  const {
    data,
    materialOptions = {},
    loadLightmaps = null,
    skipSubmesh = null,
    skybox = {},
    positionYOverrides = [],
    mirrorKeys = [],
    bushes = false,
    towers,
    storageKey,
    defaultConfig,
    renderBase
  } = options;

  const statusEl = document.getElementById('status');
  const hudEl = document.getElementById('hud');
  const toggleHudBtn = document.getElementById('btnToggleHud');
  if (hudEl && toggleHudBtn) {
    toggleHudBtn.onclick = () => {
      const collapsed = hudEl.classList.toggle('collapsed');
      toggleHudBtn.textContent = collapsed ? '+' : '−';
    };
  }
  const wrap = document.getElementById('canvas-wrap');

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color('#7ca0bd');
  scene.background = fogColor.clone();
  scene.fog = new THREE.FogExp2(fogColor, 0.0015);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 1500);
  camera.position.set(0, 75, 95);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0, 0);

  const ambLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambLight);

  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b4252, 1.1);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.5);
  sunLight.position.set(55, 80, 45);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -85;
  sunLight.shadow.camera.right = 85;
  sunLight.shadow.camera.top = 85;
  sunLight.shadow.camera.bottom = -85;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 260;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const { loadTex, createSceneMaterial, sceneMaterials, fowUniforms } = createMaterialSystem(materialOptions);

  async function init() {
    const fetchUrls = [data.scene, data.materials, data.buffers];
    if (bushes) fetchUrls.push(data.bushesData, data.bushesBuffers);
    const [dataRes, metaRes, binRes, bushDataRes, bushBinRes] = await Promise.all(fetchUrls.map((u) => fetch(u)));
    const sceneData = await dataRes.json();
    const materialsMeta = await metaRes.json();
    const buf = await binRes.arrayBuffer();
    const bushesData = bushes ? await bushDataRes.json() : null;
    const bushBuf = bushes ? await bushBinRes.arrayBuffer() : null;

    const lightmaps = loadLightmaps ? loadLightmaps(loadTex) : [];
    const root = new THREE.Group();
    const skyMeshes = [];
    const mapBox = new THREE.Box3();

    for (const sm of sceneData.submeshes) {
      const smLower = sm.name.toLowerCase();
      const isSky = smLower.includes('skybox') || sm.material.toLowerCase().includes('skybox');
      if (skipSubmesh && skipSubmesh(sm, isSky)) continue;

      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, sm.pos[0], sm.pos[1]), 3));
      if (sm.uv0[1] > 0) {
        geom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buf, sm.uv0[0], sm.uv0[1]), 2));
      }
      const hasUv2 = sm.uv2[1] > 0;
      if (hasUv2) {
        const rawUv2 = new Float32Array(buf, sm.uv2[0], sm.uv2[1]);
        const [sx, sy, ox, oy] = sm.lightmapST;
        const uv1 = new Float32Array(rawUv2.length);
        for (let i = 0; i < rawUv2.length; i += 2) {
          uv1[i] = rawUv2[i] * sx + ox;
          uv1[i + 1] = rawUv2[i + 1] * sy + oy;
        }
        geom.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
      }
      const hasColor = sm.col[1] > 0;
      if (hasColor) {
        geom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(buf, sm.col[0], sm.col[1]), 4));
      }
      geom.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, sm.idx[0], sm.idx[1]), 1));
      geom.computeVertexNormals();

      const meta = materialsMeta[sm.material];
      const mat = createSceneMaterial(sm.material, meta, sm.lightmapIndex, hasUv2, hasColor, lightmaps);
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = sm.name;

      if (isSky) {
        const mode = skybox.submeshMode || 'meta';
        if (mode === 'fixed' || mode === 'meta') {
          let skyTex = null;
          if (mode === 'fixed') {
            skyTex = loadTex(skybox.fixedTexture, skybox.fixedScale || [1, 1], skybox.fixedOffset || [0, 0], true);
          } else {
            const skyMeta = meta && meta.textures ? (meta.textures._MainTex || null) : null;
            if (skyMeta) {
              const skyFile = resolveAssetPath(skyMeta.file, materialOptions.texturePrefix);
              skyTex = loadTex(skyFile, skyMeta.scale, skyMeta.offset, true);
            }
          }
          mesh.material = new THREE.MeshBasicMaterial({
            map: skyTex,
            color: new THREE.Color().setScalar(parseFloat(document.getElementById('skyBright').value)),
            side: THREE[skybox.side || 'DoubleSide'],
            fog: false
          });
          if (skybox.y !== undefined) mesh.position.y = skybox.y;
          mesh.visible = skybox.visible !== undefined
            ? skybox.visible
            : document.getElementById('showSkybox').checked;
          skyMeshes.push(mesh);
          if (skybox.rotateClone) {
            const skyClone = mesh.clone();
            skyClone.rotation.y = Math.PI;
            if (skybox.y !== undefined) skyClone.position.y = skybox.y;
            skyClone.visible = mesh.visible;
            skyMeshes.push(skyClone);
            root.add(skyClone);
          }
        }
      } else {
        mesh.castShadow = !/terrain|river|ground|road|water|floor/i.test(sm.name + ' ' + sm.material);
        mesh.receiveShadow = true;
        for (const override of positionYOverrides) {
          if (smLower.includes(override.match)) mesh.position.y = override.y;
        }
        mapBox.expandByObject(mesh);
        if (mirrorKeys.some((k) => smLower.includes(k))) {
          const mGeom = geom.clone();
          mGeom.applyMatrix4(DIAG_MIRROR_MATRIX);
          const idxAttr = mGeom.getIndex();
          if (idxAttr) {
            const arr = idxAttr.array;
            for (let i = 0; i < arr.length; i += 3) {
              const tmp = arr[i + 1];
              arr[i + 1] = arr[i + 2];
              arr[i + 2] = tmp;
            }
            idxAttr.needsUpdate = true;
          }
          mGeom.computeVertexNormals();
          const mMesh = new THREE.Mesh(mGeom, mat);
          mMesh.name = sm.name + '_diag_mirrored';
          mMesh.castShadow = true;
          mMesh.receiveShadow = true;
          root.add(mMesh);
        }
      }
      root.add(mesh);
    }

    if (skybox.cylinder) {
      const c = skybox.cylinder;
      const skyTex = loadTex(c.texture, c.scale || [1, 1], c.offset || [0, 0], true);
      const skyGeom = new THREE.CylinderGeometry(c.radius, c.radius, c.height, c.radialSegments, 1, true);
      const skyMat = new THREE.MeshBasicMaterial({
        map: skyTex,
        color: new THREE.Color().setScalar(parseFloat(document.getElementById('skyBright').value)),
        side: THREE.DoubleSide,
        fog: false
      });
      const skyMesh = new THREE.Mesh(skyGeom, skyMat);
      skyMesh.name = c.name;
      skyMesh.position.y = c.y;
      skyMesh.visible = document.getElementById('showSkybox').checked;
      skyMeshes.push(skyMesh);
      root.add(skyMesh);
    }

    if (bushes) {
      const bushMat = createSceneMaterial(
        'M_5V5_06_Grass_01_Lv3',
        { textures: { _MainTex: { file: 'textures/T_5V5_06_Grass_01_D.webp', scale: [1, 1], offset: [0, 0] } } },
        -1,
        false,
        false,
        lightmaps
      );
      bushMat.alphaTest = 0.35;
      for (const bsm of bushesData.submeshes) {
        const bGeom = new THREE.BufferGeometry();
        bGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bushBuf, bsm.pos[0], bsm.pos[1]), 3));
        if (bsm.uv0[1] > 0) {
          bGeom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bushBuf, bsm.uv0[0], bsm.uv0[1]), 2));
        }
        bGeom.setIndex(new THREE.BufferAttribute(new Uint32Array(bushBuf, bsm.idx[0], bsm.idx[1]), 1));
        bGeom.computeVertexNormals();
        const bMesh = new THREE.Mesh(bGeom, bushMat);
        bMesh.name = bsm.name;
        bMesh.castShadow = true;
        bMesh.receiveShadow = true;
        root.add(bMesh);
      }
    }

    scene.add(root);
    window.parent?.postMessage({ type: 'aov-3d-ready' }, '*');

    const { towersGroup, saveTowers, objLoader } = setupTowers({
      root,
      sceneMaterials,
      loadTex,
      statusEl,
      config: towers
    });

    const center = mapBox.getCenter(new THREE.Vector3());

    if (skybox.objFallback && skyMeshes.length === 0) {
      const fb = skybox.objFallback;
      objLoader.loadAsync(fb.file).then((skyObj) => {
        const skyMat = new THREE.MeshBasicMaterial({
          map: loadTex(fb.texture, [1, 1], [0, 0], true),
          color: new THREE.Color().setScalar(parseFloat(document.getElementById('skyBright').value)),
          side: THREE.BackSide,
          fog: false
        });
        skyObj.traverse((c) => {
          if (c.isMesh) {
            c.material = skyMat;
            c.visible = document.getElementById('showSkybox').checked;
            skyMeshes.push(c);
          }
        });
        skyObj.name = fb.name;
        skyObj.scale.setScalar(fb.scale);
        skyObj.position.set(center.x, 0, center.z);
        scene.add(skyObj);
      });
    }

    controls.target.copy(center);
    camera.position.set(center.x, center.y + 75, center.z + 95);
    controls.update();

    statusEl.textContent = `Loaded ${sceneData.submeshes.length} submeshes (Shift+Click to move Fog of War ward)`;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const dragHit = new THREE.Vector3();
    const moveTowersEl = document.getElementById('moveTowers');
    let draggedTower = null;

    renderer.domElement.addEventListener('pointerdown', (e) => {
      if (moveTowersEl?.checked && !e.shiftKey && !e.altKey) {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(towersGroup.children, true);
        if (hits.length > 0) {
          let obj = hits[0].object;
          while (obj && obj.parent !== towersGroup) obj = obj.parent;
          if (obj) {
            draggedTower = obj;
            controls.enabled = false;
            statusEl.textContent = `Dragging ${obj.userData.towerId}...`;
          }
        }
        return;
      }
      if (!e.shiftKey && !e.altKey) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(root.children, false);
      if (hits.length > 0) {
        const p = hits[0].point;
        if (e.shiftKey) fowUniforms.uVision.value[16].set(p.x, p.z, 17);
        if (e.altKey) statusEl.textContent = `Picked point: (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`;
      }
    });

    renderer.domElement.addEventListener('pointermove', (e) => {
      if (!draggedTower) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(groundPlane, dragHit)) {
        draggedTower.position.set(dragHit.x, 0, dragHit.z);
        draggedTower.lookAt(0, 0, 0);
        statusEl.textContent = `Moving ${draggedTower.userData.towerId}: (${dragHit.x.toFixed(1)}, ${dragHit.z.toFixed(1)})`;
      }
    });

    const finishTowerDrag = () => {
      if (!draggedTower) return;
      const id = draggedTower.userData.towerId;
      const x = draggedTower.position.x.toFixed(1);
      const z = draggedTower.position.z.toFixed(1);
      draggedTower = null;
      controls.enabled = true;
      saveTowers();
      statusEl.textContent = `Saved ${id} at (${x}, ${z})`;
    };
    renderer.domElement.addEventListener('pointerup', finishTowerDrag);
    renderer.domElement.addEventListener('pointercancel', finishTowerDrag);

    document.getElementById('showSkybox').onchange = (e) => {
      skyMeshes.forEach((m) => (m.visible = e.target.checked));
    };
    document.getElementById('skyBright').oninput = (e) => {
      const v = parseFloat(e.target.value);
      skyMeshes.forEach((m) => m.material.color.setScalar(v));
    };
    const _useLmEl = document.getElementById('useLightmap');
    if (_useLmEl) _useLmEl.onchange = (e) => {
      const on = e.target.checked;
      sceneMaterials.forEach((m) => {
        m.lightMap = (on && m.userData.origLightMap) ? m.userData.origLightMap : null;
        m.needsUpdate = true;
      });
    };
    document.getElementById('useShadows').onchange = (e) => {
      const on = e.target.checked;
      sunLight.castShadow = on;
      renderer.shadowMap.enabled = on;
    };
    document.getElementById('useFow').onchange = (e) => {
      fowUniforms.uFowEnabled.value = e.target.checked ? 1.0 : 0.0;
    };
    document.getElementById('fowDarkness').oninput = (e) => {
      fowUniforms.uFowDarkness.value = parseFloat(e.target.value);
    };
    document.getElementById('btnPersp').onclick = () => {
      controls.target.copy(center);
      camera.position.set(center.x, center.y + 75, center.z + 95);
      controls.update();
    };
    document.getElementById('btnTop').onclick = () => {
      controls.target.copy(center);
      camera.position.set(center.x, center.y + 145, center.z + 0.01);
      controls.update();
    };
    document.getElementById('btnPng').onclick = () => {
      renderer.render(scene, camera);
      const a = document.createElement('a');
      a.href = renderer.domElement.toDataURL('image/png');
      a.download = `${renderBase}_render.webp`;
      a.click();
    };
    const _btnGlb = document.getElementById('btnGlb');
    if (_btnGlb) _btnGlb.onclick = () => {
      statusEl.textContent = 'Exporting .GLB...';
      const exporter = new GLTFExporter();
      exporter.parse(
        root,
        (glb) => {
          const blob = new Blob([glb], { type: 'model/gltf-binary' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${renderBase}.glb`;
          a.click();
          statusEl.textContent = `Exported ${renderBase}.glb`;
        },
        (err) => { statusEl.textContent = 'GLB export error: ' + err; },
        { binary: true }
      );
    };

    const CONFIG_STORAGE_KEY = storageKey;
    const VALUE_IDS = ['fogDensity', 'sunInt', 'ambInt', 'exposure', 'skyBright', 'fogColor', 'fowDarkness'];
    const CHECK_IDS = ['showSkybox', 'useShadows', 'useFow', 'showTowers'];

    function saveConfig() {
      const values = {};
      VALUE_IDS.forEach((id) => { values[id] = document.getElementById(id).value; });
      const checks = {};
      CHECK_IDS.forEach((id) => { checks[id] = document.getElementById(id).checked; });
      const ward = [fowUniforms.uVision.value[16].x, fowUniforms.uVision.value[16].y];
      const cfg = {
        towers: saveTowers(),
        values,
        checks,
        ward,
        camera: {
          pos: camera.position.toArray(),
          target: controls.target.toArray()
        }
      };
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
      statusEl.textContent = 'Saved map config & tower positions!';
    }

    const DEFAULT_CONFIG = defaultConfig;
    function loadConfig() {
      const cfg = DEFAULT_CONFIG;
      if (!cfg) return;
      if (cfg.values) {
        VALUE_IDS.forEach((id) => {
          if (cfg.values[id] !== undefined) {
            const el = document.getElementById(id);
            el.value = cfg.values[id];
            el.dispatchEvent(new Event('input'));
          }
        });
      }
      if (cfg.checks) {
        CHECK_IDS.forEach((id) => {
          if (cfg.checks[id] !== undefined) {
            const el = document.getElementById(id);
            el.checked = Boolean(cfg.checks[id]);
            el.dispatchEvent(new Event('change'));
          }
        });
      }
      if (Array.isArray(cfg.ward) && cfg.ward.length === 2) {
        fowUniforms.uVision.value[16].set(cfg.ward[0], cfg.ward[1], 17);
      }
      if (cfg.camera && Array.isArray(cfg.camera.pos) && Array.isArray(cfg.camera.target)) {
        camera.position.fromArray(cfg.camera.pos);
        controls.target.fromArray(cfg.camera.target);
        controls.update();
      }
    }

    const _btnSave = document.getElementById('btnSaveConfig');
    if (_btnSave) _btnSave.onclick = saveConfig;
    loadConfig();
  }

  document.getElementById('fogDensity').oninput = (e) => {
    scene.fog.density = parseFloat(e.target.value);
  };
  document.getElementById('sunInt').oninput = (e) => {
    const v = parseFloat(e.target.value);
    sunLight.intensity = v;
    sceneMaterials.forEach((m) => (m.lightMapIntensity = v * 3.5));
  };
  document.getElementById('ambInt').oninput = (e) => {
    const v = parseFloat(e.target.value);
    hemiLight.intensity = v;
    ambLight.intensity = v * 0.75;
  };
  document.getElementById('exposure').oninput = (e) => {
    renderer.toneMappingExposure = parseFloat(e.target.value);
  };
  document.getElementById('fogColor').oninput = (e) => {
    const c = new THREE.Color(e.target.value);
    scene.background.copy(c);
    scene.fog.color.copy(c);
  };

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
  window.addEventListener('error', (e) => { statusEl.textContent = 'JS Error: ' + e.message; });
  init().catch((err) => { statusEl.textContent = 'Error: ' + err.message; });
}
