import * as T from "three";
import { texture } from "./landscape";
import { bridges, stream } from "./outing";
import type { shapes } from "./models";

// The bed stays fixed to the ground while the surface refracts it. Wrap stones
// over the ends of the tile so the current never exposes a horizontal join.
function riverbed(random: () => number) {
  const bed = texture(384, 2048, (c) => {
    c.fillStyle = "#b5a171";
    c.fillRect(0, 0, 384, 2048);
    for (let i = 0; i < 30000; i++) {
      c.fillStyle = random() < 0.5 ? "#57472436" : "#fff2ba47";
      c.fillRect(random() * 384, random() * 2048, 1 + random() * 4, 1 + random() * 4);
    }
    const colors = ["#857b65", "#c0ae88", "#9b9179", "#736e5d", "#cbbb9a", "#aaa68b"];
    for (let i = 0; i < 5400; i++) {
      const x = random() * 384,
        y = random() * 2048;
      const r = 1.5 + 11 * random() ** 3;
      const tilt = random() * Math.PI,
        h = r * (0.5 + random() * 0.45);
      const color = colors[Math.floor(random() * colors.length)];
      for (const dy of [0, y < 1024 ? 2048 : -2048]) {
        if (dy && Math.abs(y + dy - 1024) > 1044) continue;
        c.save();
        c.translate(x, y + dy);
        const pebble = (offset: number, fill: string) => {
          c.beginPath();
          c.ellipse(offset, offset, r, h, tilt, 0, Math.PI * 2);
          c.fillStyle = fill;
          c.fill();
        };
        pebble(r * 0.27, "#3b392c88");
        pebble(0, color);
        c.beginPath();
        c.ellipse(-r * 0.25, -r * 0.28, r * 0.55, h * 0.36, tilt, 0, Math.PI * 2);
        c.fillStyle = "#fff3cc5c";
        c.fill();
        c.restore();
      }
    }
  });
  bed.wrapT = T.RepeatWrapping;
  return bed;
}

// Coordinates run along the bends, in world units. Layer slow broad swells
// with faster, short ripples. The high banks and the bridge shadow stay put.
const surface = `
  uniform sampler2D bed;
  uniform float seconds;
  uniform float dusk;
  uniform float crossings[3];
  varying vec2 channel;
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  void main() {
    vec2 p = channel;
    float rough = noise2(p*vec2(4.,2.7))-.5;
    float gravel = noise2(p*18.)-.5;
    float shore = abs(p.x) + rough*.19 + gravel*.075;
    float alpha = 1.-smoothstep(1.43,1.87,shore);
    float depth = 1.-smoothstep(.25,1.36,shore + .18*sin(p.y*1.65)*sign(p.x));
    float wet = 1.-smoothstep(1.27,1.33,shore);
    float t = seconds * .67;
    vec2 flow = vec2(p.x + .06*sin(3.*p.y-t),p.y-.58*t);
    float swell = noise2(flow*vec2(3.,2.4)+rough*.38);
    float ripples = noise2(p*vec2(6.,14.)+vec2(.19*t,-4.1*t)+swell*2.8);
    float glint = noise2(p*vec2(11.,31.)+vec2(-.35*t,-6.2*t)+ripples*1.6);
    vec2 bend = vec2(ripples-.5,glint-.5)*.095*wet;
    vec3 pebbles = texture2D(bed,(p+bend)*vec2(.25,-.05)+vec2(.5,0.)).rgb;
    vec3 sand = pebbles * (.6+.4*smoothstep(1.27,1.51,shore));
    vec3 shallows = pebbles * vec3(.38,.76,.78) + vec3(.015,.16,.14);
    vec3 green = vec3(.009,.225,.246);
    vec3 water = mix(shallows,green,depth*.96);
    water *= .69+.46*swell+.24*ripples+.22*rough;
    float sky = smoothstep(.44,.91,ripples*.59+swell*.31+glint*.18);
    water += vec3(.081,.22,.24)*sky;
    // Narrow broken ridges of reflected sky and foam over the shoals.
    float crest = ripples*.59 + glint*.28 + swell*.19;
    float flash = smoothstep(.73,.86,crest);
    float seam = 1.-smoothstep(.012,.052,abs(shore-1.18+.12*(swell-.5)));
    float froth = seam*smoothstep(.28,.74,glint*.35+swell*.65);
    water = mix(water,vec3(.81,.99,.91),.78*flash+.64*froth);
    vec3 color = mix(sand,water,wet);
    float bridge = 0.;
    for(int i=0;i<3;i++) {
      float gap=abs(p.y-crossings[i]-.28);
      bridge=max(bridge,1.-smoothstep(.9,1.49,gap));
    }
    color *= mix(vec3(1.),vec3(.34,.49,.54),bridge);
    color *= mix(vec3(1.),vec3(.31,.39,.61),dusk);
    gl_FragColor=vec4(color,alpha);
    #include <colorspace_fragment>
  }
`;

export function createRiver(scene: T.Scene, fixed: T.Group, part: ReturnType<typeof shapes>) {
  let seed = 31991;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bed = riverbed(random);
  const uniforms = {
    bed: { value: bed },
    seconds: { value: 0 },
    dusk: { value: 0 },
    crossings: { value: bridges },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 channel;
      void main(){
        channel=vec2((uv.x-.5)*4.,position.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: surface,
  });
  const geometry = new T.PlaneGeometry(4, 92, 1, 460).rotateX(-Math.PI / 2);
  const pts = geometry.attributes.position;
  for (let i = 0; i < pts.count; i++) pts.setX(i, pts.getX(i) + stream(pts.getZ(i)));
  const water = new T.Mesh(geometry, material);
  water.position.y = 0.026;
  water.renderOrder = -2;
  scene.add(water);

  // Scatter little groups of wet rocks, grass and rushes, leaving the
  // landings clear. Bake them with the rest of the static valley scenery.
  for (const side of [-1, 1]) {
    for (let z = -44; z < 44; z += 0.6 + random() * 1.42) {
      if (bridges.some((at) => Math.abs(z - at) < 1.65)) continue;
      const r = 0.16 + random() ** 2 * 0.45;
      for (let j = 0; j < 4; j++) {
        const dz = z + (random() - 0.5) * 0.78;
        const x = stream(dz) + side * (0.98 + random() * 0.47);
        const size = j === 0 ? r : r * (0.24 + random() * 0.57);
        const color = [0x675f4d, 0x8a8069, 0x566152, 0x96907c][Math.floor(random() * 4)];
        const stone = part(fixed, "stone", color, x, 0.032, dz, size, size * 0.59, size * 1.25);
        stone.rotation.y = random() * 6;
      }
      if (random() < 0.22) continue;
      const x = stream(z) + side * (1.43 + random() * 0.19);
      for (let j = 0; j < 8; j++) {
        const h = 0.18 + random() * 0.36;
        const leaf = part(
          fixed,
          "tent",
          [0x476833, 0x849830, 0xb1b545][j % 3],
          x + random() * 0.25 - 0.125,
          h * 0.35,
          z + random() * 0.32,
          0.085,
          h,
          0.09,
        );
        leaf.rotation.z = (random() - 0.5) * 1.54;
        leaf.rotation.x = -0.28;
      }
    }
  }
  return {
    update(time: number, night: boolean) {
      uniforms.seconds.value = time;
      uniforms.dusk.value = Number(night);
    },
    dispose() {
      bed.dispose();
    },
  };
}
