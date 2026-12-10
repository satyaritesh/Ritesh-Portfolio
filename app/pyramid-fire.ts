import {
  BoxGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Mesh, MeshPhongMaterial,
  NormalBlending, Object3D, PlaneGeometry, ShaderMaterial, Vector2,
} from "three";

type Flame = { x: number; y: number; z: number; width: number; height: number; billboard?: boolean };

const vertexShader = `
  attribute float variation;
  attribute float facesCamera;
  varying vec2 flameUV;
  varying float phase;
  void main() {
    flameUV = uv;
    phase = variation;
    vec4 placed = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    if (facesCamera > .5) {
      vec3 center = (modelViewMatrix * instanceMatrix * vec4(0, 0, 0, 1)).xyz;
      vec3 up = normalize(mat3(modelViewMatrix) * vec3(0, 1, 0));
      vec3 right = normalize(cross(up, -center));
      placed = vec4(center + right * position.x * length(instanceMatrix[0].xyz)
                    + up * position.y * length(instanceMatrix[1].xyz), 1.0);
    }
    gl_Position = projectionMatrix * placed;
  }
`;

const fragmentShader = `
  uniform float seconds;
  varying vec2 flameUV;
  varying float phase;

  float hash(vec2 p) {
    p = fract(p * vec2(.1031, .1099));
    p += dot(p, p.yx + 19.19);
    return fract((p.x + p.y) * p.x * 21.92);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 w = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), w.x),
               mix(hash(i + vec2(0, 1)), hash(i + 1.0), w.x), w.y);
  }

  void main() {
    float t = seconds + phase;
    float y = flameUV.y;
    float x = (flameUV.x - .5) * 2.0;
    float drift = (noise(vec2(y * 3.5 - t * 1.4, phase)) - .5) * y * .62;
    float flicker = noise(vec2(x * 3.4 - drift, y * 6.0 - t * 3.3));
    float detail = noise(vec2(x * 8.1, y * 15.0 - t * 7.2));
    float height = .70 + .14 * sin(t * 7.4) + .072 * sin(t * 11.6);
    float taper = .64 * pow(max(0.0, 1.0 - y / height), .76);
    float flame = taper - abs(x - drift) + (flicker - .54) * (.25 + y * .61) + (detail - .5) * .17;
    flame -= smoothstep(height - .11, height + .08, y) * .31;
    float foot = smoothstep(.006, .10, y);
    float cover = smoothstep(-.023, .085, flame) * foot * (1.0 - smoothstep(.72, .99, y));
    float core = smoothstep(.18, .55, flame - y * .32);
    vec3 color = mix(vec3(.70, .042, .003), vec3(1.0, .38, .03), smoothstep(.025, .33, flame));
    color = mix(color, vec3(1.0, .82, .44), core);
    float halo = (1.0 - smoothstep(0.0, .68, length(vec2(x * .88, (y - .21) * 1.44)))) * .14 * foot;
    float ash = 0.0;
    for (int i = 0; i < 3; i++) {
      float seed = phase + float(i) * 1.83;
      float cycle = fract(t * (.47 + float(i) * .12) + seed);
      float px = sin(seed + cycle * 4.0) * cycle * .52;
      float py = .24 + cycle * .72;
      ash += (1.0 - smoothstep(.010, .035, length(vec2((x-px) * 1.5, (y-py) * 2.0))))
             * (1.0 - cycle) * smoothstep(.24, .61, cycle);
    }
    float alpha = max(cover * .94, halo) + ash * .40;
    if (alpha < .009) discard;
    gl_FragColor = vec4(color + vec3(ash, ash * .42, ash * .08), min(1.0, alpha));
    #include <colorspace_fragment>
  }
`;

export function buildFlames(points: Flame[]) {
  const geometry = new PlaneGeometry(1, 1);
  const material = new ShaderMaterial({
    uniforms: { seconds: { value: 0 } },
    vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false,
    blending: NormalBlending, side: DoubleSide,
  });
  const phase = new Float32Array(points.length);
  const billboard = new Float32Array(points.length);
  const mesh = new InstancedMesh(geometry, material, points.length);
  const transform = new Object3D();
  points.forEach(({ x, y, z, width, height, billboard: facesCamera }, index) => {
    transform.position.set(x, y + height / 2, z);
    transform.scale.set(width, height, 1);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
    phase[index] = (index * 3.37) % 19;
    billboard[index] = facesCamera ? 1 : 0;
  });
  geometry.setAttribute("variation", new InstancedBufferAttribute(phase, 1));
  geometry.setAttribute("facesCamera", new InstancedBufferAttribute(billboard, 1));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.renderOrder = 3;
  return {
    mesh,
    flicker(time: number) { material.uniforms.seconds.value = time; },
    dispose() { mesh.dispose(); geometry.dispose(); material.dispose(); },
  };
}

export function buildSconces(points: { x: number; z: number; side: number }[]) {
  const group = new Group();
  const brass = new MeshPhongMaterial({ color: "#856039", specular: "#ddb283", shininess: 34 });
  const iron = new MeshPhongMaterial({ color: "#36271c", specular: "#99663f", shininess: 24 });
  const bowl = new LatheGeometry([
    new Vector2(.05, -.155), new Vector2(.16, -.12), new Vector2(.23, -.04),
    new Vector2(.27, .015), new Vector2(.26, .037), new Vector2(.20, .027),
    new Vector2(.16, -.05), new Vector2(0, -.071),
  ], 16);
  const bracket = new BoxGeometry(.32, .058, .071);
  const mount = new BoxGeometry(.075, .37, .23);
  const fireY = 1.97;
  for (const { x, z, side } of points) {
    const cup = new Mesh(bowl, brass);
    cup.position.set(x, fireY, z);
    group.add(cup);
    const arm = new Mesh(bracket, iron);
    arm.position.set(x + side * .14, fireY - .09, z);
    group.add(arm);
    const plate = new Mesh(mount, brass);
    plate.position.set(x + side * .29, fireY - .12, z);
    group.add(plate);
  }
  const flames = buildFlames(points.map(({ x, z }) => ({
    x, y: fireY + .012, z, width: .64, height: .90, billboard: true,
  })));
  group.add(flames.mesh);
  return {
    group,
    flicker: flames.flicker,
    dispose() { flames.dispose(); bowl.dispose(); bracket.dispose(); mount.dispose(); brass.dispose(); iron.dispose(); },
  };
}
