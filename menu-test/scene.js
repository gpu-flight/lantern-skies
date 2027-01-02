// A light scene for the menu test: a field of turning cubes that the camera flies over. No other files, no network.
// play(canvas) returns { start() }: before start() the camera stands nearly still behind the menu, afterwards it flies.
function scene(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true })
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s }
  const program = gl.createProgram()
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `#version 300 es
    uniform float time, way, wide; out vec3 tint;
    const vec3 N[6] = vec3[6](vec3(0,0,1),vec3(0,0,-1),vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0));
    const vec2 Q[6] = vec2[6](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));
    void main() {
      vec3 n = N[gl_VertexID / 6]; vec2 q = Q[gl_VertexID % 6];
      vec3 u = abs(n.y) > .5 ? vec3(1,0,0) : vec3(0,1,0), v = cross(n, u), p = (n + u * q.x + v * q.y) * .32;
      float col = float(gl_InstanceID % 40) - 19.5, row = float(gl_InstanceID / 40), turn = time + col * .3 + row * .2;
      float c = cos(turn), s = sin(turn);
      p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x); n = vec3(c * n.x + s * n.z, n.y, c * n.z - s * n.x);
      float ahead = mod(row * 1.4 - way, 56.), high = sin(col * .5 + time) * .6 + cos(row * .4 + time * .7) * .6;
      vec3 w = p + vec3(col * 1.4, high - 3.4, -ahead);
      gl_Position = vec4(w.x * 1.3 / wide, w.y * 1.3 + w.z * -.16, -w.z * 1.002 - .2, -w.z + .6);
      float light = .35 + .65 * max(0., dot(n, normalize(vec3(.4, .8, .5))));
      tint = mix(mix(vec3(.16,.45,.72), vec3(.96,.62,.30), .5 + .5 * sin(col * .25 + row * .3)) * light, vec3(.07,.09,.16), smoothstep(20., 56., ahead));
    }`))
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float; in vec3 tint; out vec4 color; void main() { color = vec4(tint, 1); }`))
  gl.linkProgram(program); gl.useProgram(program)
  const at = (name) => gl.getUniformLocation(program, name)
  const time = at('time'), way = at('way'), wide = at('wide')
  let playing = false, flown = 0, last = performance.now()
  function frame(now) {
    const step = Math.min(.1, (now - last) / 1000); last = now
    flown += step * (playing ? 6 : .15)
    canvas.width = innerWidth; canvas.height = innerHeight
    gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST)
    gl.clearColor(.07, .09, .16, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform1f(time, now / 1000 * (playing ? 1 : .15)); gl.uniform1f(way, flown); gl.uniform1f(wide, innerWidth / innerHeight)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 1600)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return { start() { playing = true } }
}
