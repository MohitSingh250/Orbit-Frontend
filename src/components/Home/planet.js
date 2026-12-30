/** The three planets as in their pictures: how they stand (in degrees), where the light comes from, and the colour of their air. */
const PLANETS = {
  physics: { tilt: 0, pitch: -12, turn: 40, sun: [-0.62, 0.52, 0.6], air: [0.561, 0.839, 1] },
  chemistry: { tilt: 20, pitch: -10, turn: 210, sun: [-0.42, 0.5, 0.74], air: [0.886, 0.706, 1] },
  maths: { tilt: -12, pitch: 12, turn: 300, sun: [-0.5, 0.62, 0.6], air: [1, 0.773, 0.541] },
};
export const EDGE = 1.05; // The picture is a little larger than the ball, for the air around it

const VERTEX = `#version 300 es
in vec2 corner; out vec2 p;
void main() { p = corner * ${EDGE}; gl_Position = vec4(corner, 0., 1.); }`;

// Every point of the picture is a point of a ball: its colour comes from a flat map of the surface, its light from one sun.
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; out vec4 color;
uniform sampler2D map; uniform vec3 sun, air; uniform vec4 pose; // tilt, pitch, turn, size of one pixel
uniform float drift; // 0 to 1 and again
const float PI = 3.14159265;
vec3 light(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
vec3 screen(vec3 c) {
  c = max(c, 0.); c = mix(c, .62 + .38 * (1. - exp((.62 - c) / .38)), step(.62, c));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
}
void main() {
  float r = length(p);
  vec3 s = normalize(sun);
  vec3 n = r < 1. ? vec3(p, sqrt(1. - r * r)) : vec3(p / r, 0.);
  vec2 a = vec2(n.x * cos(pose.x) + n.y * sin(pose.x), n.y * cos(pose.x) - n.x * sin(pose.x));
  float lat = asin(clamp(a.y * cos(pose.y) - n.z * sin(pose.y), -1., 1.));
  float lon = (atan(a.x, a.y * sin(pose.y) + n.z * cos(pose.y)) + pose.z) / (2. * PI) + .5;
  vec2 at = vec2(lon, .5 - lat / PI), dx = dFdx(at), dy = dFdy(at);
  dx.x -= floor(dx.x + .5); dy.x -= floor(dy.x + .5); // no seam where the count of the longitude starts again
  // The bands drift against each other. Two copies take turns, so nothing is ever pulled far out of shape.
  float jet = (sin(lat * 11. + .6) + .5 * sin(lat * 20.9 + 2.1)) * .016;
  vec3 one = textureGrad(map, at + vec2(jet * (drift - .5), 0.), dx, dy).rgb;
  vec3 two = textureGrad(map, at + vec2(jet * (fract(drift + .5) - .5), 0.), dx, dy).rgb;
  vec3 cloud = light(mix(one, two, abs(drift * 2. - 1.))) * 1.5;
  float d = dot(n, s), day = clamp((d + .1) / 1.1, 0., 1.);
  day = day * day * (3. - 2. * day) * .55 + day * .45;
  vec3 ball = cloud * day * (.42 + .58 * pow(n.z, .55)) * 1.42 + vec3(.0035, .0035, .004);
  vec3 sky = light(air);
  ball += sky * pow(1. - n.z, 3.2) * pow(clamp(d + .25, 0., 1.), 1.3) * .62;
  float glow = exp(-max(r - 1., 0.) / .011) * pow(clamp(dot(p, s.xy) / max(r, .001) + .3, 0., 1.), 1.4) * .55 * smoothstep(${EDGE}, 1.03, r);
  float inside = clamp((1. - r) / pose.w + .5, 0., 1.);
  color = vec4(screen(ball), 1.) * inside + vec4(screen(sky) * glow, glow) * (1. - inside);
}`;

const RAD = Math.PI / 180;
const MOST = 2; // Planets that may have a WebGL context at the same time. Browsers and phones allow only a few.
let running = 0;

const surface = async (name) => {
  const answer = await fetch(`/space/fp-map-${name}.webp`);
  if (!answer.ok) throw new Error(`No map of ${name}`);
  return createImageBitmap(await answer.blob());
};

function build(gl, planet, map) {
  const program = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.uniform3fv(gl.getUniformLocation(program, "sun"), planet.sun);
  gl.uniform3fv(gl.getUniformLocation(program, "air"), planet.air);
  gl.enable(gl.SCISSOR_TEST);
  return { pose: gl.getUniformLocation(program, "pose"), drift: gl.getUniformLocation(program, "drift") };
}

/**
 * A planet that turns, on its own canvas of `size` pixels: { canvas, draw, end }. It is undefined when enough planets turn already,
 * and null when it is not possible here.
 * `draw(turn, time, from, to)` paints the part between `from` and `to` (0 to 1, from left to right), because the rest can be outside the window.
 */
export async function startPlanet(name, size) {
  if (running >= MOST) return undefined;
  running += 1;
  let context;
  const end = () => {
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    running -= 1;
  };
  try {
    const map = await surface(name);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    context = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
    const gl = context;
    const planet = PLANETS[name];
    const places = gl && build(gl, planet, map);
    map.close();
    if (!places) {
      end();
      return null;
    }
    const draw = (turn, time, from = 0, to = 1) => {
      const start = Math.floor(from * size);
      gl.viewport(0, 0, size, size);
      gl.scissor(start, 0, Math.ceil(to * size) - start, size);
      gl.uniform4f(places.pose, planet.tilt * RAD, planet.pitch * RAD, planet.turn * RAD + turn, (2 * EDGE) / size);
      gl.uniform1f(places.drift, (time / 26 + 0.5) % 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    return { canvas, draw, end };
  } catch (err) {
    end();
    console.error("The planet stays a picture:", err);
    return null;
  }
}
