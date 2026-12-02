/**
 * Procedural tabletop props for the Outpost scene (mug, cabin key, pencil, map sheet), drifting
 * dust in the window light, steam over the mug, and the mist layers that hang over the print
 * once the camera is inside it. Units: 1 = 10 cm; the table top is y = 0.
 */
import * as THREE from 'three';

const shadowy = <T extends THREE.Object3D>(o: T) => { o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

export function mug() {
  const g = new THREE.Group();
  const P = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.LatheGeometry(P([[0, 0.002], [0.13, 0.002], [0.142, 0.012], [0.15, 0.06], [0.152, 0.2], [0.146, 0.212], [0.136, 0.205], [0.134, 0.06], [0.12, 0.024], [0, 0.024]]), 64);
  const glaze = new THREE.MeshPhysicalMaterial({ color: 0x2a2724, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  g.add(new THREE.Mesh(body, glaze));
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.135, 48), new THREE.MeshPhysicalMaterial({ color: 0x1a0d06, roughness: 0.08, clearcoat: 1 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.17; g.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 16, 32, Math.PI * 1.15), glaze);
  handle.position.set(0.15, 0.11, 0); handle.rotation.z = -Math.PI * 0.575; g.add(handle);
  return shadowy(g);
}

export function key() {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0xb48c52, metalness: 1, roughness: 0.32 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 12, 40), brass); ring.rotation.x = Math.PI / 2; ring.position.y = 0.011; g.add(ring);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 12), brass); shaft.rotation.z = Math.PI / 2; shaft.position.set(0.15, 0.01, 0); g.add(shaft);
  for (const [x, w] of [[0.215, 0.022], [0.238, 0.014]] as const) { const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, 0.04), brass); t.position.set(x, 0.008, 0.022); g.add(t); }
  // Leather tag on a split ring.
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.008, 0.075), new THREE.MeshStandardMaterial({ color: 0x5a3320, roughness: 0.75 }));
  tag.position.set(-0.13, 0.005, 0.02); tag.rotation.y = 0.35; g.add(tag);
  return shadowy(g);
}

export function pencil() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x2f4136, roughness: 0.5 }));
  body.rotation.z = Math.PI / 2; g.add(body);
  const wood = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 6), new THREE.MeshStandardMaterial({ color: 0xd8b98c, roughness: 0.8 }));
  wood.rotation.z = -Math.PI / 2; wood.position.x = 0.33; g.add(wood);
  const lead = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.02, 6), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 }));
  lead.rotation.z = -Math.PI / 2; lead.position.x = 0.37; g.add(lead);
  g.position.y = 0.018; g.rotation.x = 0.26;
  return shadowy(g);
}

export function mapSheet(tex: THREE.Texture) {
  const geo = new THREE.PlaneGeometry(1.3, 0.9, 20, 1); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.abs(p.getX(i)) * 0.03 + 0.002); // a soft fold ridge
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.receiveShadow = true; m.castShadow = true;
  return m;
}

/** Dust motes floating in the window light. */
export function dust(n: number) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = -2.2 + Math.random() * 3.2; pos[i * 3 + 1] = 0.1 + Math.random() * 2; pos[i * 3 + 2] = -1.8 + Math.random() * 2.8; seed[i] = Math.random() * 100; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 1 }, uPx: { value: 1 } },
    vertexShader: `attribute float seed; uniform float uTime; uniform float uPx; varying float vA;
      void main(){ vec3 p=position; p.x+=sin(uTime*.11+seed)*.12; p.y+=sin(uTime*.07+seed*1.7)*.18; p.z+=cos(uTime*.09+seed*.6)*.1;
        // Only motes inside the slanted sunbeam catch light.
        float beam=smoothstep(.9,.2,abs((p.x+p.y*.75+.4)));
        vA=beam*(.35+.65*fract(seed*7.3));
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*clamp(5./-mv.z,1.,6.); }`,
    fragmentShader: `uniform float uAlpha; varying float vA; void main(){ vec2 d=gl_PointCoord-.5; float a=smoothstep(.5,.1,length(d)); gl_FragColor=vec4(1.,.9,.76,a*vA*uAlpha*.75); }`,
  });
  return new THREE.Points(geo, mat);
}

const noise = `
  float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }`;

/** A rising wisp of steam: noise-shaped alpha on a camera-facing quad. */
export function steam() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uTime; uniform float uAlpha; varying vec2 vUv; ${noise}
      void main(){ vec2 p=vUv; float sway=sin(p.y*5.-uTime*1.1)*.08*p.y; float x=(p.x-.5-sway)*2.;
        float f=fbm(vec2(x*1.6,p.y*2.6-uTime*.45));
        float core=smoothstep(1.,.0,abs(x)*(1.2-p.y*.5));
        float a=smoothstep(.45,.85,f)*core*smoothstep(0.,.18,p.y)*smoothstep(1.,.45,p.y);
        gl_FragColor=vec4(.95,.92,.88,a*.22*uAlpha); }`,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.75), mat);
}

/** Low cloud drifting across the fjord: a noise sheet hung above the print. */
export function mist(w: number, h: number, seed: number) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uSeed: { value: seed } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uTime; uniform float uAlpha; uniform float uSeed; varying vec2 vUv; ${noise}
      void main(){ vec2 p=vUv*vec2(3.,1.8)+vec2(uTime*.07+uSeed,uSeed*.7);
        float f=fbm(p+fbm(p*.6+uTime*.02));
        float edge=smoothstep(0.,.25,vUv.x)*smoothstep(1.,.75,vUv.x)*smoothstep(0.,.25,vUv.y)*smoothstep(1.,.75,vUv.y);
        float a=smoothstep(.5,.82,f)*edge;
        gl_FragColor=vec4(.86,.89,.9,a*uAlpha); }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}
