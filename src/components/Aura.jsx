import React, { useEffect, useRef } from 'react';
import { useStill } from '../hooks';

const VERTEX = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';

// Drifting smoke, lit by one studio lamp at the top right that leans towards the pointer.
// The smoke glows most around the portrait, and rushes past as the page scrolls.
const FRAGMENT = `precision highp float;
uniform vec2 size, lamp, body; uniform float time, on, p;
float hash(vec2 v) { v = fract(v * vec2(123.34, 456.21)); v += dot(v, v + 45.32); return fract(v.x * v.y); }
float noise(vec2 v) { vec2 i = floor(v), f = fract(v); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float smoke(vec2 v) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(v); v = mat2(1.6, 1.2, -1.2, 1.6) * v + 3.1; a *= .5; } return s; }
void main() {
  float wide = size.x / size.y;
  vec2 uv = gl_FragCoord.xy / size, v = vec2(uv.x * wide, uv.y), source = vec2(wide * lamp.x, lamp.y), centre = vec2(wide * body.x, body.y);
  vec2 q = (v - centre) * (2.3 - p * 1.6) + vec2(-time * .035, -time * .05);
  vec2 bend = vec2(smoke(q + time * .03), smoke(q + 5.2 - time * .025));
  float cloud = smoothstep(.28, .85, smoke(q + bend * 1.9));
  vec2 ray = v - source, aim = normalize(centre - source);
  float beam = smoothstep(.72, 1., dot(normalize(ray), aim)) * exp(-length(ray) * .75);
  float aura = exp(-pow(length((v - centre) * vec2(1.5, 1.)), 2.) * 5.) * (.85 + .15 * sin(time * .7));
  float light = .055 + cloud * (.13 + beam * .75 + aura * .5) + beam * .2 + aura * .1;
  light = light * mix(.12, 1., on) + (hash(gl_FragCoord.xy + fract(time)) - .5) * .018;
  gl_FragColor = vec4(vec3(light) * vec3(1., .985, .96), 1.);
}`;

export default function Aura() {
  const ref = useRef(null);
  const still = useStill();

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas.closest('.hero');
    const light = hero.querySelector('.hero-light');
    const gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) return; // the CSS gradient behind the canvas stays visible
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.bindAttribLocation(program, 0, 'a');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.hidden = true; return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const at = Object.fromEntries(['size', 'lamp', 'body', 'time', 'on', 'p'].map((name) => [name, gl.getUniformLocation(program, name)]));

    let frame = 0;
    const start = performance.now();
    const pointer = { x: 0.8, y: 0.2 };
    const lamp = { ...pointer };

    const draw = (now) => {
      const seconds = still ? 12 : (now - start) / 1000;
      // Smoke is soft, so a small canvas stretched to full size looks the same and stays fast
      const width = Math.round(canvas.clientWidth * 0.4);
      const height = Math.round(canvas.clientHeight * 0.4);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; gl.viewport(0, 0, width, height); }
      lamp.x += (pointer.x - lamp.x) * 0.05;
      lamp.y += (pointer.y - lamp.y) * 0.05;
      light.style.setProperty('--mx', lamp.x.toFixed(3));
      light.style.setProperty('--my', lamp.y.toFixed(3));
      gl.uniform2f(at.size, width, height);
      gl.uniform2f(at.lamp, 0.98 + lamp.x * 0.14, 1.3 - lamp.y * 0.16);
      gl.uniform2f(at.body, window.innerWidth < 900 ? 0.5 : 0.53, 0.52);
      gl.uniform1f(at.time, seconds + 20);
      gl.uniform1f(at.on, still ? 1 : Math.min(1, Math.max(0, (seconds - 0.5) / 1.6)));
      gl.uniform1f(at.p, Number(hero.style.getPropertyValue('--p')) || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = still ? 0 : requestAnimationFrame(draw);
    };
    const move = (e) => { pointer.x = e.clientX / window.innerWidth; pointer.y = e.clientY / window.innerHeight; };
    // Only draws while the opening is on screen
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    const resized = new ResizeObserver(() => { if (still) draw(0); });
    seen.observe(canvas);
    resized.observe(canvas);
    if (!still) window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      window.removeEventListener('pointermove', move);
      gl.deleteProgram(program);
    };
  }, [still]);

  return <canvas ref={ref} className="aura" aria-hidden="true" />;
}
