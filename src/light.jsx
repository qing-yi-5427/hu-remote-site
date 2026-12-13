import { useEffect, useRef } from 'react';
import fragment from './aurora.frag?raw';

const vertex = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0., 1.); }
`;

function createScene(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: false, depth: false, powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const resolution = gl.getUniformLocation(program, 'resolution');
  const pointer = gl.getUniformLocation(program, 'pointer');
  const time = gl.getUniformLocation(program, 'time');
  return {
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio, Math.sqrt(1450000 / (w*h)), 2);
      canvas.width = Math.round(w*scale);
      canvas.height = Math.round(h*scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
    },
    draw(seconds, x, y) {
      gl.uniform2f(pointer, x, y);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function Aurora() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const scene = canvas.parentNode;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let renderer, frame, previous, elapsed = 0;
    let tx = 0, ty = 0, x = 0, y = 0;
    let visible = false;
    let available = true;

    function render(now) {
      frame = requestAnimationFrame(render);
      if (now - previous < 32) return;
      elapsed += Math.min(65, now - previous);
      previous = now;
      x += (tx - x) * .095;
      y += (ty - y) * .095;
      scene.style.setProperty('--x', x.toFixed(3));
      scene.style.setProperty('--y', y.toFixed(3));
      renderer.draw(elapsed / 1000, x, y);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (preference.matches || !available) {
        canvas.hidden = true;
        return;
      }
      if (!visible || document.hidden) return;
      renderer ??= createScene(canvas);
      if (!renderer) return;
      canvas.hidden = false;
      renderer.resize();
      previous = performance.now();
      renderer.draw(elapsed / 1000, x, y);
      frame = requestAnimationFrame(render);
    }
    function move(event) {
      if (event.pointerType === 'touch' || !visible) return;
      tx = event.clientX / innerWidth * 2 - 1;
      ty = event.clientY / innerHeight * 2 - 1;
    }
    function lost(event) {
      event.preventDefault();
      available = false;
      renderer = null;
      sync();
    }
    function restore() {
      available = true;
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(scene);
    const resize = new ResizeObserver(() => {
      if (!canvas.hidden && visible) renderer?.resize();
    });
    resize.observe(scene);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pointermove', move);
    preference.addEventListener('change', sync);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restore);
    return () => {
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pointermove', move);
      preference.removeEventListener('change', sync);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restore);
      cancelAnimationFrame(frame);
      renderer?.destroy();
    };
  }, []);

  return <div className="sky" aria-hidden="true">
    <canvas ref={ref} hidden/>
    <div className="caps">
      <div className="key win"><span /></div>
      <div className="key mac"><span /></div>
    </div>
  </div>;
}
