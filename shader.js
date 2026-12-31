// Fragment shader for the five element backgrounds, one branch per mode.
const FRAG = `
precision highp float;
uniform vec2 res, mouse;
uniform float time, mode, charge, fade;
uniform vec3 imp[10];      // x, y, age in seconds
uniform vec3 flash;        // x, y, strength

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
vec2 hash2(vec2 p){ return vec2(hash(p), hash(p + 19.19)); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; }
  return v;
}

// F1, F2 distances: F2-F1 is small on the borders between stones.
vec2 voronoi(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 d = vec2(8.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y); float l = length(g + hash2(i+g) - f);
    if (l < d.x) d = vec2(l, d.x); else if (l < d.y) d.y = l;
  }
  return d;
}

vec3 idle(vec2 p){
  float r = length(p), a = r*4. - time*.3;
  float n = fbm(mat2(cos(a), sin(a), -sin(a), cos(a)) * p * 5.);
  return vec3(.02,.03,.06) + vec3(.1,.2,.5) * pow(n, 3.) * smoothstep(1.1, .1, r);
}

vec3 storm(vec2 p){
  vec2 q = vec2(p.x*1.4 + time*.04, p.y*2.);
  float c = fbm(q + fbm(q*2. - time*.06));
  vec3 col = mix(vec3(.02,.006,.04), vec3(.17,.07,.29), pow(c, 1.6) * smoothstep(-.5, .5, p.y));
  float d = length(p - flash.xy);
  col += flash.z * (vec3(.55,.3,.85) * c*c * 2.2 / (1. + d*2.5) + vec3(.07,.03,.1));
  col += vec3(.35,.12,.7) * (.05 + charge*.2) / (.12 + length(p - mouse)*(3. - charge));
  // electric veins that jump to a new place several times a second
  float t = floor(time*6.);
  float veins = smoothstep(.02, 0., abs(fbm(p*3. + vec2(t*7.13, t*3.71)) - .5)) * smoothstep(.35, .7, fbm(p*1.7 - time*.4));
  col += vec3(.6,.4,1.) * veins * .55 + vec3(.5,.45,.1) * veins*veins;
  return col;
}

vec3 fire(vec2 p){
  float md = length((p - mouse - vec2(0., .06)) * vec2(1.5, 1.));
  vec2 q = vec2(p.x*3., p.y*2.2 - time*1.6);
  float w = fbm(q + vec2(0., -time*.5));
  float n = fbm(q + w*1.6);
  float base = smoothstep(.25 + charge*.25, -.6, p.y);
  float cur = smoothstep(.22 + charge*.18, 0., md + (n-.5)*.28);
  float heat = clamp(base*n*2. + cur*(n + .45) - .18, 0., 1.4);
  for (int i = 0; i < 10; i++) {
    float age = imp[i].z;
    if (age < 1.2) heat += smoothstep(.3, 0., length(p - imp[i].xy) - age*.35 + (n-.5)*.3) * (1.2-age) * n * 1.4;
  }
  vec3 col = vec3(.035,.008,.004) + vec3(.16,.035,.008) * fbm(p*3. - vec2(0., time*.3)) * (.6 - p.y);
  col += vec3(1.5,.32,.02)*heat + vec3(.4,.55,.1)*pow(heat, 3.) + vec3(0.,.15,.5)*pow(heat, 6.)*.2;
  return col;
}

float waves(vec2 p){
  float h = sin(p.x*9. + time*1.3 + fbm(p*3.)*4.) * .004 + fbm(p*6. + time*.25) * .018;
  float md = length(p - mouse);
  h += sin(md*55. - time*7.) * exp(-md*9.) * (.004 + charge*.012);
  for (int i = 0; i < 10; i++) {
    float age = imp[i].z;
    if (age < 3.) {
      float d = length(p - imp[i].xy) - age*.38;
      h += sin(d*70.) * exp(-d*d*90.) * (1. - age/3.) * .012;
    }
  }
  return h;
}

vec3 water(vec2 p){
  float e = .004, h = waves(p);
  vec3 n = normalize(vec3(h - waves(p+vec2(e,0.)), h - waves(p+vec2(0.,e)), e));
  vec2 q = (p + n.xy*.12) * 4.;
  q += vec2(fbm(q + time*.2), fbm(q - time*.17)) * 1.3;
  vec2 v = voronoi(q * 1.4);
  float caustic = pow(1. - clamp(v.y - v.x, 0., 1.), 6.);
  vec3 col = mix(vec3(.0,.06,.12), vec3(.0,.3,.46), smoothstep(-.6, .7, p.y + n.y*.4));
  col += vec3(.12,.5,.6) * caustic * (.22 + .3*smoothstep(-.2, .5, p.y));
  vec3 light = normalize(vec3(mouse - p, .35));
  col += vec3(.7,.95,1.) * pow(max(reflect(-light, n).z, 0.), 40.) * .5;
  float ray = noise(vec2((p.x - p.y*.35)*7. + time*.25, time*.1));
  col += vec3(.1,.42,.5) * ray*ray * smoothstep(-.4, .5, p.y);
  return col;
}

float rock(vec2 p){
  vec2 v = voronoi(p*3.2 + fbm(p*5.)*.5);
  return smoothstep(0., .22, v.y - v.x)*.055 + fbm(p*9.)*.05 + fbm(p*38.)*.007;
}

vec3 earth(vec2 p){
  float e = .003, h = rock(p);
  vec3 n = normalize(vec3(h - rock(p+vec2(e,0.)), h - rock(p+vec2(0.,e)), e*1.3));
  vec3 L = vec3(mouse - p, .22);
  float dl = length(L);
  float diff = max(dot(n, L/dl), 0.);
  float grain = fbm(p*4.);
  vec3 alb = mix(vec3(.2,.12,.07), vec3(.52,.37,.23), grain);
  vec3 col = alb * (.14 + diff * 1.9 / (1. + dl*dl*5.));
  vec2 v = voronoi(p*3.2 + fbm(p*5.)*.5);
  float crack = smoothstep(.11, 0., v.y - v.x);
  col *= 1. - crack*.65;
  float glow = charge * exp(-length(p - mouse)*4.);
  for (int i = 0; i < 10; i++) {
    float age = imp[i].z;
    if (age < 4.) glow += smoothstep(.1, 0., length(p - imp[i].xy) - min(age*1.6, .35)) * (1. - age/4.);
  }
  col += vec3(1.,.42,.06) * crack * min(glow, 1.5) * 1.4;
  return col;
}

vec3 wind(vec2 p){
  vec2 d = p - mouse;
  float r = length(d);
  float tw = (1.6 + charge*3.) * exp(-r*3.5);
  vec2 s = mouse + mat2(cos(tw), sin(tw), -sin(tw), cos(tw)) * d;
  float n1 = fbm(vec2(s.x*1.6 - time*.9, s.y*7. + fbm(s*2. - time*.3)*2.));
  float n2 = fbm(vec2(s.x*3. - time*2.1, s.y*16.));
  vec3 col = mix(vec3(.008,.055,.05), vec3(.07,.2,.17), p.y + .5);
  col += vec3(.35,.8,.64) * pow(n1, 4.) * 1.5;
  col += vec3(.7,1.,.9) * pow(n2, 6.) * 1.6;
  col += vec3(.2,.6,.5) * exp(-r*7.) * (.2 + charge*.6);
  return col;
}

void main(){
  vec2 p = (gl_FragCoord.xy - .5*res) / res.y;
  vec3 col = mode < .5 ? idle(p) : mode < 1.5 ? storm(p) : mode < 2.5 ? fire(p)
           : mode < 3.5 ? water(p) : mode < 4.5 ? earth(p) : wind(p);
  col *= 1. - .45*dot(p*.75, p*.75);
  gl_FragColor = vec4(col * fade, 1.);
}`;

// Returns a draw(uniforms) function, or null if WebGL is unavailable.
function createBackground(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'],
    [gl.FRAGMENT_SHADER, FRAG],
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const u = {};
  for (const name of ['res', 'mouse', 'time', 'mode', 'charge', 'fade', 'imp', 'flash']) {
    u[name] = gl.getUniformLocation(program, name);
  }

  return ({ mouse, time, mode, charge, fade, imp, flash }) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2fv(u.mouse, mouse);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.mode, mode);
    gl.uniform1f(u.charge, charge);
    gl.uniform1f(u.fade, fade);
    gl.uniform3fv(u.imp, imp);
    gl.uniform3fv(u.flash, flash);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
