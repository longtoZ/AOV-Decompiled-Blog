import * as THREE from 'https://esm.sh/three@0.160.0';
import { OBJLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/OBJLoader.js';

const TOWER_ASSETS = {
  blueTower: ['towers/blue_tower.obj', 'towers/blue_tower.webp'],
  redTower: ['towers/red_tower.obj', 'towers/red_tower.webp'],
  blueBase: ['towers/blue_base.obj', 'towers/blue_base.webp'],
  redBase: ['towers/red_base.obj', 'towers/red_base.webp']
};

export function setupTowers({ root, sceneMaterials, loadTex, statusEl, config }) {
  const towersGroup = new THREE.Group();
  root.add(towersGroup);
  const objLoader = new OBJLoader();

  async function loadTowerTemplate(objFile, texFile, targetHeight, rotateX = 0, tint = 0xffffff, emissiveIntensity = 0, groundAtZero = false) {
    const obj = await objLoader.loadAsync(objFile);
    const tex = loadTex(texFile, [1, 1], [0, 0], true);
    const tMat = new THREE.MeshLambertMaterial({
      map: tex,
      color: tint,
      emissive: new THREE.Color(tint),
      emissiveMap: tex,
      emissiveIntensity,
      side: THREE.DoubleSide,
      fog: true
    });
    if (sceneMaterials[0] && sceneMaterials[0].userData.attachFow) {
      sceneMaterials[0].userData.attachFow(tMat);
    }
    obj.traverse((c) => {
      if (c.isMesh) {
        if (rotateX) c.geometry.rotateX(rotateX);
        c.geometry.computeVertexNormals();
        c.material = tMat;
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    const b = new THREE.Box3().setFromObject(obj);
    const h = groundAtZero ? Math.max(b.max.y, 0.01) : Math.max(b.max.y - b.min.y, 0.01);
    const s = targetHeight / h;
    obj.scale.setScalar(s);
    obj.position.y = groundAtZero ? 0 : -b.min.y * s;
    const wrapper = new THREE.Group();
    wrapper.add(obj);
    return wrapper;
  }

  const TOWER_STORAGE_KEY = config.storageKey;
  function loadSavedTowers() { return {}; }
  function saveTowers() {
    const out = {};
    towersGroup.children.forEach((t) => {
      if (t.userData.towerId) {
        out[t.userData.towerId] = [
          Number(t.position.x.toFixed(2)),
          Number(t.position.z.toFixed(2))
        ];
      }
    });
    localStorage.setItem(TOWER_STORAGE_KEY, JSON.stringify(out));
    return out;
  }

  const loadSpec = (key) => {
    const [objFile, texFile] = TOWER_ASSETS[key];
    const spec = config[key];
    return loadTowerTemplate(
      objFile,
      texFile,
      spec.height,
      spec.rotateX || 0,
      spec.tint ?? 0xffffff,
      spec.emissiveIntensity ?? 0,
      Boolean(spec.groundAtZero)
    );
  };

  Promise.all([
    loadSpec('blueTower'),
    loadSpec('redTower'),
    loadSpec('blueBase'),
    loadSpec('redBase')
  ]).then(([blueTowerTpl, redTowerTpl, blueBaseTpl, redBaseTpl]) => {
    const saved = loadSavedTowers();
    const place = (tpl, towerId, x, y, z) => {
      const inst = tpl.clone();
      const pos = Array.isArray(saved[towerId]) ? saved[towerId] : [x, z];
      inst.userData.towerId = towerId;
      inst.userData.defaultPos = [x, z];
      inst.position.set(pos[0], y, pos[1]);
      inst.lookAt(0, y, 0);
      towersGroup.add(inst);
    };
    place(blueBaseTpl, 'blue_base', config.blueBasePos[0], 0, config.blueBasePos[1]);
    place(redBaseTpl, 'red_base', config.redBasePos[0], 0, config.redBasePos[1]);
    config.blueCoords.forEach(([x, z], i) => place(blueTowerTpl, `blue_${i}`, x, 0, z));
    config.redCoords.forEach(([x, z], i) => place(redTowerTpl, `red_${i}`, x, 0, z));
  });

  document.getElementById('showTowers').onchange = (e) => {
    towersGroup.visible = e.target.checked;
  };
  const _btnResetTowers = document.getElementById('btnResetTowers');
  if (_btnResetTowers) _btnResetTowers.onclick = () => {
    localStorage.removeItem(TOWER_STORAGE_KEY);
    towersGroup.children.forEach((t) => {
      if (t.userData.defaultPos) {
        const [dx, dz] = t.userData.defaultPos;
        t.position.set(dx, 0, dz);
        t.lookAt(0, 0, 0);
      }
    });
    statusEl.textContent = 'Reset all tower positions to defaults';
  };
  const _btnCopyTowers = document.getElementById('btnCopyTowers');
  if (_btnCopyTowers) _btnCopyTowers.onclick = async () => {
    const coords = saveTowers();
    try {
      await navigator.clipboard.writeText(JSON.stringify(coords, null, 2));
      statusEl.textContent = 'Copied tower coordinates JSON to clipboard';
    } catch {
      statusEl.textContent = 'Saved tower coordinates to localStorage (clipboard blocked)';
    }
  };

  return { towersGroup, saveTowers, objLoader };
}
