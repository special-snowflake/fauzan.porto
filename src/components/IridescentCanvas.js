'use client';

import { useEffect, useRef } from 'react';

/**
 * Shader-driven liquid iridescence — the hero's only chromatic surface.
 *
 * Raw WebGL2 (fallback WebGL1) fullscreen fragment shader. Domain-warped fbm
 * noise produces a flowing liquid field in the contact-banner video's pearl /
 * lilac palette at a patient tempo. The pointer is eased (not snapped) and only
 * offsets the field + adds a soft light, so it is smooth and cheap. Renders at
 * reduced resolution and pauses when off-screen or the tab is hidden.
 *
 * Zero dependencies. The CSS .iridescent__layer spans behind this canvas act as
 * a static fallback whenever WebGL is unavailable; the .iridescent__veil sits
 * on top to keep the white headline legible.
 */
const IridescentCanvas = ({ onReady }) => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return undefined; // no WebGL -> CSS fallback stays visible

    const VERT = `
      attribute vec2 a_position;
      void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
    `;

    const FRAG = `
      precision highp float;

      uniform vec2  u_resolution;
      uniform float u_time;
      uniform vec2  u_mouse;

      vec2 hash2(vec2 p) {
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
              dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
          mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
              dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
          u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.6;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = rot * p * 2.0;
          a *= 0.55;
        }
        return v;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        uv.y = 1.0 - uv.y; // top-left origin, matching u_mouse
        float aspect = u_resolution.x / u_resolution.y;
        vec2 p = uv * vec2(aspect, 1.0);

        float t = u_time * 0.06; // patient drift, nothing abrupt

        // two-stage domain warp -> liquid, molten flow
        vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t * 0.7));
        vec2 r = vec2(fbm(p + 1.8 * q + vec2(1.7, 9.2) + t * 0.5),
                      fbm(p + 1.8 * q + vec2(8.3, 2.8) - t * 0.4));
        float f = fbm(p + 1.6 * r); // fine detail

        // cursor response is a cheap, smoothed offset of the flow plus a soft glow —
        // no extra noise evaluations per pixel
        vec2 m = u_mouse;
        f += 0.12 * (m.x - 0.5) - 0.08 * (m.y - 0.5);

        // Palette sampled from the contact-banner video: periwinkle shadow ->
        // lilac -> mauve-pink -> pearl highlight.
        vec3 c0 = vec3(0.30, 0.31, 0.50);
        vec3 c1 = vec3(0.60, 0.61, 0.80);
        vec3 c2 = vec3(0.80, 0.70, 0.79);
        vec3 c3 = vec3(0.94, 0.89, 0.85);

        float sweep = uv.x * 0.45 + uv.y * 0.45;
        float v = clamp(0.5 + (sweep - 0.45) + f * 0.8, 0.0, 1.0);
        vec3 col = v < 0.4
          ? mix(c0, c1, v / 0.4)
          : v < 0.72
            ? mix(c1, c2, (v - 0.4) / 0.32)
            : mix(c2, c3, (v - 0.72) / 0.28);

        // soft light that follows the (smoothed) cursor
        float d = distance(uv * vec2(aspect, 1.0), m * vec2(aspect, 1.0));
        col += vec3(0.10, 0.09, 0.12) * smoothstep(0.55, 0.0, d);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return undefined;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');

    let width = 0;
    let height = 0;
    let raf = 0;
    const start = performance.now();
    let tx = 0.5; // pointer target (top-left origin, 0..1)
    let ty = 0.5;
    let mx = 0.5; // eased pointer actually sent to the shader
    let my = 0.5;
    let last = start;
    let visible = true;

    const resize = () => {
      // The field is soft and blurry by nature: render at ~55% resolution and let
      // the browser upscale. Big GPU saving, no visible difference.
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * 0.55;
      const nextW = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const nextH = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      // Assigning canvas.width reallocates + clears the drawing buffer even when the
      // value is unchanged; mobile fires `resize` as the URL bar collapses mid-scroll.
      if (nextW === width && nextH === height) return false;
      width = nextW;
      height = nextH;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      return true;
    };

    const draw = (now) => {
      // frame-rate independent easing -> glides instead of snapping
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const k = 1 - Math.exp(-dt * 2.2);
      mx += (tx - mx) * k;
      my += (ty - my) * k;
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const onLost = (e) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      onReady?.(false); // bring the CSS fallback layers back
    };

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Resizing clears the buffer. The animated path redraws on the next frame;
    // the static reduced-motion path has no loop, so it must redraw itself.
    const settledFrame = () => draw(start + 4000);
    const onResize = () => {
      if (resize() && reduce.matches) settledFrame();
    };

    resize();
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onLost, false);

    if (reduce.matches) {
      settledFrame(); // one settled static frame
      onReady?.(true);
    } else {
      const onMove = (e) => {
        tx = e.clientX / window.innerWidth;
        ty = e.clientY / window.innerHeight;
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      let announced = false;
      const loop = (now) => {
        draw(now);
        if (!announced) {
          announced = true;
          onReady?.(true); // first real frame is on screen: the fallback can stand down
        }
        raf = requestAnimationFrame(loop);
      };
      const run = () => {
        if (raf || !visible || document.hidden) return;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      };
      const halt = () => {
        cancelAnimationFrame(raf);
        raf = 0;
      };

      // Don't burn GPU while the hero is scrolled away or the tab is hidden.
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) run();
        else halt();
      });
      io.observe(canvas);
      const onVisibility = () => (document.hidden ? halt() : run());
      document.addEventListener('visibilitychange', onVisibility);
      run();

      return () => {
        halt();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('webglcontextlost', onLost);
        gl.deleteProgram(prog);
        gl.deleteBuffer(buf);
      };
    }

    return () => {
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, [onReady]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block'
      }}
    />
  );
};

export default IridescentCanvas;
