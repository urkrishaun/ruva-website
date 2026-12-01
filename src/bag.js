import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Soft noise used as a leather-grain bump map
function grainTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + Math.random() * 100;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.38)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function buildBag() {
  const group = new THREE.Group();
  const bag = new THREE.Group();
  group.add(bag);

  const bump = grainTexture();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#3f5a4a', roughness: 0.62, metalness: 0.04, bumpMap: bump, bumpScale: 0.5,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: '#d2bfa0', roughness: 0.55, metalness: 0.04, bumpMap: bump, bumpScale: 0.35,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d9b25f', roughness: 0.25, metalness: 1 });

  // Main body
  bag.add(new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.7, 0.8, 8, 0.16), bodyMat));

  // Top band
  const band = new THREE.Mesh(new RoundedBoxGeometry(1.74, 0.26, 0.84, 6, 0.09), accentMat);
  band.position.y = 0.8;
  bag.add(band);

  // Front pocket
  const pocket = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.74, 0.1, 6, 0.045), bodyMat);
  pocket.position.set(0, -0.3, 0.42);
  bag.add(pocket);

  // Tab and clasp
  const tab = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.5, 0.05, 4, 0.02), accentMat);
  tab.position.set(0, 0.2, 0.43);
  bag.add(tab);
  const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 24), goldMat);
  clasp.position.set(0, 0.0, 0.48);
  bag.add(clasp);

  // Handles (front + back) with rivets
  const handleGeo = new THREE.TorusGeometry(0.5, 0.045, 16, 64, Math.PI);
  const rivetGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20);
  [0.22, -0.22].forEach((z) => {
    const h = new THREE.Mesh(handleGeo, accentMat);
    h.position.set(0, 0.92, z);
    bag.add(h);
    [-0.5, 0.5].forEach((x) => {
      const rivet = new THREE.Mesh(rivetGeo, goldMat);
      rivet.rotation.x = Math.PI / 2;
      rivet.position.set(x, 0.92, z + (z > 0 ? 0.04 : -0.04));
      bag.add(rivet);
    });
  });

  // Ground shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.0;
  group.add(shadow);

  return { group, bag, bodyMat, accentMat };
}
