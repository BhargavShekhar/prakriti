import * as T from "three";

// Smooth value noise for the moving flames.
const noise = `
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p) {
  vec2 cell=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),
             mix(hash(cell+vec2(0,1)),hash(cell+vec2(1)),f.x),f.y);
}
float wisps(vec2 p) {
  return .57*noise2(p)+.28*noise2(p*2.1)+.15*noise2(p*4.3);
}`;

export function hearth(scene: T.Scene, x: number, z: number, y = 0) {
  const light = new T.PointLight(0xff9b44, 10, 7);
  light.position.set(x, y + 0.68, z);
  scene.add(light);
  const uniforms = { seconds: { value: 0 } };
  const flame = new T.Mesh(
    new T.PlaneGeometry(1.75, 1.74),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      side: T.DoubleSide,
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
    varying vec2 st;
    uniform float seconds;
    ${noise}
    void main() {
      float y=st.y;
      vec2 p=vec2(st.x*7.,y*4.-seconds*2.7);
      float f=wisps(p);
      float x=(st.x-.5)*2.+y*(wisps(p*.71)-.5)*.67;
      float heat=.88-abs(x)*1.32-y+(f-.5)*1.41;
      float glow=max(0.,1.-length(vec2(x,(y-.24)*1.4)));
      float flame=smoothstep(.06,.24,heat);
      vec3 color=mix(vec3(1.,.075,.004),vec3(1.,.54,.036),smoothstep(.07,.49,heat));
      color=mix(color,vec3(1.,.93,.55),smoothstep(.48,.72,heat));
      float alpha=(flame+.28*glow*glow)*smoothstep(.0,.11,y)*(1.-smoothstep(.72,.96,y));
      gl_FragColor=vec4(color,min(1.,alpha));
      #include <colorspace_fragment>
    }`,
    }),
  );
  flame.position.set(x, y + 0.99, z);
  const embers = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 4),
    new T.MeshBasicMaterial({ color: 0xffc377 }),
    32,
  );
  embers.position.set(x, y, z);
  embers.frustumCulled = false;
  scene.add(flame, embers);
  const dummy = new T.Object3D();
  return (camera: T.Camera, t: number) => {
    const visible = light.position.distanceTo(camera.position) < 46;
    flame.visible = embers.visible = visible;
    if (!visible) return;
    flame.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z);
    uniforms.seconds.value = t;
    light.intensity = 11 + 2.2 * Math.sin(11 * t) + 1.3 * Math.sin(27 * t) + Math.sin(5.21 * t);
    for (let i = 0; i < embers.count; i++) {
      const age = (t * (0.38 + 0.02 * (i % 9)) + i * 0.618) % 1;
      dummy.position.set(
        0.34 * Math.sin(i * 5 + t) + age * age * 0.35,
        0.22 + age * (1.15 + (i % 6) * 0.24),
        0.27 * Math.cos(i * 8 + t),
      );
      dummy.scale.setScalar(0.016 * (1 - age));
      dummy.scale.y *= 2;
      dummy.updateMatrix();
      embers.setMatrixAt(i, dummy.matrix);
    }
    embers.instanceMatrix.needsUpdate = true;
  };
}
