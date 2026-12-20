/* 작은 3D 도구 (WebGL 1, 외부 라이브러리 없음)
   Mesh  : 상자·원기둥·둥근 상자 등을 쌓아 만드는 모양. 꼭짓점마다 색이 있어 그림 파일이 필요 없다
   GL3   : 화면에 그리기 (땅 그림 1장 + 도시 덩어리들 + 움직이는 것들) */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;

  /* ---------- 모양 만들기 ---------- */
  class Mesh {
    constructor() {
      this.cap = 3072; this.n = 0;
      this.f = new Float32Array(this.cap * 5); this.b = new Uint8Array(this.f.buffer); this.s = new Int8Array(this.f.buffer);
      this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.stack = [];
    }
    // 이 안에서 만드는 모양을 옮기고(x,y,z) 돌리고(ry 좌우, rx 앞뒤, rz 옆) 키운다(s)
    at(x, y, z, ry, fn, o) {
      o = o || {};
      const s = o.s || 1, cy = Math.cos(ry || 0), sy = Math.sin(ry || 0), cx = Math.cos(o.rx || 0), sx = Math.sin(o.rx || 0), cz = Math.cos(o.rz || 0), sz = Math.sin(o.rz || 0);
      const r = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
      const p = this.m, q = new Array(12);
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) q[i * 3 + j] = (p[i * 3] * r[j] + p[i * 3 + 1] * r[3 + j] + p[i * 3 + 2] * r[6 + j]) * s;
        q[9 + i] = p[i * 3] * x + p[i * 3 + 1] * y + p[i * 3 + 2] * z + p[9 + i];
      }
      this.stack.push(p); this.m = q; fn(this); this.m = this.stack.pop();
      return this;
    }
    vert(x, y, z, nx, ny, nz, c) {
      if (this.n === this.cap) {
        const old = this.f; this.cap *= 2;
        this.f = new Float32Array(this.cap * 5); this.f.set(old); this.b = new Uint8Array(this.f.buffer); this.s = new Int8Array(this.f.buffer);
      }
      const m = this.m, i = this.n++, k = i * 5, j = i * 20;
      this.f[k] = m[0] * x + m[1] * y + m[2] * z + m[9];
      this.f[k + 1] = m[3] * x + m[4] * y + m[5] * z + m[10];
      this.f[k + 2] = m[6] * x + m[7] * y + m[8] * z + m[11];
      const a = m[0] * nx + m[1] * ny + m[2] * nz, b = m[3] * nx + m[4] * ny + m[5] * nz, d = m[6] * nx + m[7] * ny + m[8] * nz, l = 127 / (Math.hypot(a, b, d) || 1);
      this.s[j + 12] = a * l; this.s[j + 13] = b * l; this.s[j + 14] = d * l;
      this.b[j + 16] = c >> 16; this.b[j + 17] = c >> 8 & 255; this.b[j + 18] = c & 255; this.b[j + 19] = 255;
    }
    // 네 점 a-b-c-d, 바라보는 방향 n
    quad(a, b, c, d, n, col) {
      for (const p of [a, b, c, a, c, d]) this.vert(p[0], p[1], p[2], n[0], n[1], n[2], col);
      return this;
    }
    tri(a, b, c, n, col) { for (const p of [a, b, c]) this.vert(p[0], p[1], p[2], n[0], n[1], n[2], col); return this; }
    // y 는 바닥
    box(x, y, z, w, h, d, col, top) {
      const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h, u = top == null ? col : top;
      this.quad([a, t, f], [b, t, f], [b, t, e], [a, t, e], [0, 1, 0], u);
      this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], [0, 0, 1], col);
      this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], [0, 0, -1], col);
      this.quad([b, y, f], [b, y, e], [b, t, e], [b, t, f], [1, 0, 0], col);
      return this.quad([a, y, e], [a, y, f], [a, t, f], [a, t, e], [-1, 0, 0], col);
    }
    // 원기둥·원뿔 (r0 아래, r1 위). a0~a1 로 일부만, sz 로 타원
    cyl(x, y, z, r0, r1, h, n, col, o) {
      o = o || {};
      const a0 = o.a0 || 0, a1 = o.a1 == null ? TAU : o.a1, k = o.sz || 1, slope = (r0 - r1) / h;
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, c = Math.cos(p), s = Math.sin(p) * k, e = Math.cos(q), f = Math.sin(q) * k;
        const A = [x + c * r0, y, z + s * r0], B = [x + e * r0, y, z + f * r0], C = [x + e * r1, y + h, z + f * r1], D = [x + c * r1, y + h, z + s * r1];
        for (const [P, u, w] of [[A, c, s], [B, e, f], [C, e, f], [A, c, s], [C, e, f], [D, c, s]]) this.vert(P[0], P[1], P[2], u, slope, w / k, col);
        if (!o.open && r1 > 0) this.tri([x, y + h, z], D, C, [0, 1, 0], o.top == null ? col : o.top);
      }
      return this;
    }
    // 공 (e=1) ~ 둥근 상자 (e=0.3). from 은 잘라낼 아래쪽 (0 이면 윗반구만)
    ball(x, y, z, rx, ry, rz, col, n, e, from) {
      n = n || 12; e = e || 1; from = from == null ? -1 : from;
      const pw = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), rows = Math.ceil(n / 2);
      const P = (i, j) => {
        const u = (from + (1 - from) * i / rows) * Math.PI / 2, v = j / n * TAU, cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
        return [x + rx * pw(cu, e) * pw(cv, e), y + ry * pw(su, e), z + rz * pw(cu, e) * pw(sv, e),
          pw(cu, 2 - e) * pw(cv, 2 - e) / rx, pw(su, 2 - e) / ry, pw(cu, 2 - e) * pw(sv, 2 - e) / rz];
      };
      for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) {
        const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j);
        for (const p of [a, b, c, a, c, d]) this.vert(p[0], p[1], p[2], p[3], p[4], p[5], col);
      }
      return this;
    }
    // 삼각 지붕 (박공): 앞뒤(z)로 긴 용마루
    gable(x, y, z, w, h, d, col, front) {
      const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h, fc = front == null ? col : front;
      this.quad([a, y, e], [a, y, f], [x, t, f], [x, t, e], [-h, w / 2, 0], col).quad([b, y, f], [b, y, e], [x, t, e], [x, t, f], [h, w / 2, 0], col);
      return this.tri([a, y, f], [b, y, f], [x, t, f], [0, 0, 1], fc).tri([b, y, e], [a, y, e], [x, t, e], [0, 0, -1], fc);
    }
    // 모임 지붕 (기와집)
    hip(x, y, z, w, h, d, col) {
      const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h, k = Math.min(w, d) / 2, lx = w / 2 - k, lz = d / 2 - k;
      const A = [x - lx, t, z - lz], B = [x + lx, t, z - lz], C = [x + lx, t, z + lz], D = [x - lx, t, z + lz];
      this.quad([a, y, f], [b, y, f], C, D, [0, k, h], col).quad([b, y, e], [a, y, e], A, B, [0, k, -h], col);
      return this.quad([b, y, f], [b, y, e], B, C, [h, k, 0], col).quad([a, y, e], [a, y, f], D, A, [-h, k, 0], col);
    }
    // 아치 모양 구멍(어두운 면). 앞(+z)을 본다
    arch(x, y, z, w, h, col) {
      const r = w / 2, base = y + h - r;
      this.quad([x - r, y, z], [x + r, y, z], [x + r, base, z], [x - r, base, z], [0, 0, 1], col);
      for (let i = 0; i < 6; i++) {
        const p = Math.PI * i / 6, q = Math.PI * (i + 1) / 6;
        this.tri([x, base, z], [x + Math.cos(p) * r, base + Math.sin(p) * r, z], [x + Math.cos(q) * r, base + Math.sin(q) * r, z], [0, 0, 1], col);
      }
      return this;
    }
    // 납작한 모양(점 목록)을 앞뒤로 두껍게
    slab(pts, z, d, col) {
      const f = z + d / 2, e = z - d / 2, c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        this.tri([c[0], c[1], f], [p[0], p[1], f], [q[0], q[1], f], [0, 0, 1], col).tri([c[0], c[1], e], [q[0], q[1], e], [p[0], p[1], e], [0, 0, -1], col);
        this.quad([p[0], p[1], e], [q[0], q[1], e], [q[0], q[1], f], [p[0], p[1], f], [q[1] - p[1], p[0] - q[0], 0], col);
      });
      return this;
    }
    bounds() {
      const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (let i = 0; i < this.n; i++) for (let k = 0; k < 3; k++) { const v = this.f[i * 5 + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; }
      return { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 };
    }
  }

  /* ---------- 행렬 ---------- */
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function model(x, y, z, ry, rx, rz, s) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0), cx = Math.cos(rx || 0), sx = Math.sin(rx || 0), cz = Math.cos(rz || 0), sz = Math.sin(rz || 0);
    s = s == null ? 1 : s;
    return new Float32Array([(cy * cz + sy * sx * sz) * s, cx * sz * s, (-sy * cz + cy * sx * sz) * s, 0, (-cy * sz + sy * sx * cz) * s, cx * cz * s, (sy * sz + cy * sx * cz) * s, 0, sy * cx * s, -sx * s, cy * cx * s, 0, x, y, z, 1]);
  }
  function camera(eye, to, fovy, aspect) {
    const n = 0.4, f = 620, t = 1 / Math.tan(fovy / 2);
    let zx = eye[0] - to[0], zy = eye[1] - to[1], zz = eye[2] - to[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = zz, xz = -zx; l = Math.hypot(xx, xz); xx /= l; xz /= l;
    const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    const view = [xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * eye[0] + xz * eye[2]), -(yx * eye[0] + yy * eye[1] + yz * eye[2]), -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1];
    const proj = [t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
    return { vp: mul(proj, view), eye: eye, right: [xx, 0, xz], up: [yx, yy, yz], back: [zx, zy, zz], tx: aspect / t, ty: 1 / t };
  }

  /* ---------- 그리기 ---------- */
  const SUN = 'const vec3 SUN=vec3(.449,.749,.487);';
  const HEAD = 'precision highp float; uniform vec3 uEye, uHaze; ' + SUN;
  const FOG = `
    vec3 sky(vec3 d){ float h=clamp(d.y,0.,1.); vec3 c=mix(uHaze,vec3(.36,.66,.93),pow(h,.45));
      float s=max(dot(d,SUN),0.); return c+vec3(1.,.85,.5)*(pow(s,12.)*.22+pow(s,400.)*1.2); }
    vec3 fog(vec3 c, vec3 w){ vec3 v=w-uEye; float d=length(v); float k=1.-exp(-pow(d*.0052,2.2));
      return mix(c, sky(normalize(vec3(v.x,max(v.y,0.)+d*.02,v.z))), k*.92); }`;
  const FLATVS = 'precision highp float; attribute vec3 aP; uniform mat4 uVP; varying vec3 vW; void main(){ vW=aP; gl_Position=uVP*vec4(aP,1.); }';
  const SRC = {
    mesh: [`precision highp float; attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; uniform mat4 uVP, uM; uniform float uTint; varying vec3 vC, vW; ${SUN}
      void main(){ vec4 w=uM*vec4(aP,1.); vW=w.xyz; vec3 n=normalize((uM*vec4(aN,0.)).xyz); float d=dot(n,SUN);
        vec3 l=vec3(.68,.67,.70)*(.86+.14*n.y)+vec3(.56,.48,.32)*smoothstep(-.1,1.,d)+vec3(.12,.08,.03)*max(-n.y,0.);
        vC=aC*(uTint>.5?vec3(1.25):l); gl_Position=uVP*w; }`,
      HEAD + FOG + 'varying vec3 vC, vW; uniform float uTint; void main(){ gl_FragColor=vec4(uTint>.5?vC:fog(vC,vW),1.); }'],
    ground: [FLATVS, HEAD + FOG + `varying vec3 vW; uniform sampler2D uT, uD; uniform vec4 uMap; void main(){
        vec4 t=texture2D(uT,(vW.xz-uMap.xy)*uMap.z); if(t.a<.5) discard;
        vec3 d=texture2D(uD,vW.xz*.42).rgb; float k=clamp(1.-length(vW-uEye)/48.,0.,1.);
        gl_FragColor=vec4(fog(t.rgb*mix(vec3(1.),d*1.9,k*.42),vW),1.); }`],
    water: [FLATVS, HEAD + FOG + `varying vec3 vW; uniform float uTime; uniform vec3 uSea0, uSea1; void main(){ vec2 p=vW.xz;
        float a=sin(p.x*.9+uTime*1.1+sin(p.y*.7+uTime*.6)*1.4)+sin(p.y*1.3-uTime*1.4+sin(p.x*.5)*1.7);
        vec3 c=mix(uSea0,uSea1,smoothstep(-1.6,1.8,a)); c+=vec3(.75)*smoothstep(1.72,1.95,a);
        gl_FragColor=vec4(fog(c,vW),1.); }`],
    sky: ['attribute vec3 aP; varying vec2 vP; void main(){ vP=aP.xy; gl_Position=vec4(aP.xy,.99999,1.); }',
      HEAD + FOG + 'varying vec2 vP; uniform vec3 uR, uU, uB; void main(){ gl_FragColor=vec4(sky(normalize(uR*vP.x+uU*vP.y-uB)),1.); }'],
    // 반투명 동그라미: 그림자(검정)·도장 자리(노랑 고리)·먼지
    blob: ['precision highp float; attribute vec3 aP; uniform mat4 uVP, uM; varying vec2 vP; void main(){ vP=aP.xz; gl_Position=uVP*uM*vec4(aP,1.); }',
      `precision highp float; varying vec2 vP; uniform vec4 uC; uniform float uRing; void main(){ float d=length(vP); if(d>1.) discard;
        float a=uRing>.5?smoothstep(.62,.9,d)*(1.-smoothstep(.93,1.,d))+.25*(1.-d):1.-smoothstep(.35,1.,d); gl_FragColor=vec4(uC.rgb,uC.a*a); }`]
  };

  class GL3 {
    constructor(canvas) {
      const gl = this.gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('WebGL 없음');
      this.canvas = canvas; this.prog = {}; this.theme = { uHaze: [1, 0.9, 0.74], uSea0: [0.16, 0.47, 0.52], uSea1: [0.34, 0.7, 0.7] };   // 하늘 아래쪽·물 색 this.draws = 0; this.tris = 0;
      for (const k in SRC) this.prog[k] = this.program(SRC[k][0], SRC[k][1]);
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enableVertexAttribArray(0);
      this.flat = { sky: this.raw([-1, -1, 0, 3, -1, 0, -1, 3, 0]), blob: this.raw([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, 1]) };
    }
    program(vs, fs) {
      const gl = this.gl, p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => {
        const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      ['aP', 'aN', 'aC'].forEach((a, i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
      return { p: p, u: u };
    }
    raw(arr) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b: b, n: arr.length / 3 }; }
    upload(mesh) {
      const gl = this.gl, b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, mesh.b.subarray(0, mesh.n * 20), gl.STATIC_DRAW);
      return Object.assign({ b: b, n: mesh.n }, mesh.bounds());
    }
    texture(canvas, repeat) {
      const gl = this.gl, t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic');
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    }
    use(name) {
      const gl = this.gl, P = this.prog[name], c = this.cam;
      gl.useProgram(P.p);
      if (P.u.uVP) gl.uniformMatrix4fv(P.u.uVP, false, c.vp);
      if (P.u.uEye) gl.uniform3fv(P.u.uEye, c.eye);
      for (const k in this.theme) if (P.u[k]) gl.uniform3fv(P.u[k], this.theme[k]);
      for (const i of [1, 2]) name === 'mesh' ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i);
      return P.u;
    }
    plain(b) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, b.n); this.draws++; }
    begin(eye, to, fov) {
      const gl = this.gl, cv = this.canvas;
      this.cam = camera(eye, to, fov, cv.width / cv.height); this.draws = 0; this.tris = 0;
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    sees(c, r) {
      const k = this.cam, x = c[0] - k.eye[0], y = c[1] - k.eye[1], z = c[2] - k.eye[2];
      const f = -(x * k.back[0] + y * k.back[1] + z * k.back[2]); if (f < -r || f > 430 + r) return false;
      const s = Math.abs(x * k.right[0] + z * k.right[2]), t = Math.abs(x * k.up[0] + y * k.up[1] + z * k.up[2]);
      return s < f * k.tx + r * Math.hypot(1, k.tx) && t < f * k.ty + r * Math.hypot(1, k.ty);
    }
    startMeshes() { this.u = this.use('mesh'); }
    mesh(b, m, glow) {
      const gl = this.gl, u = this.u;
      gl.uniformMatrix4fv(u.uM, false, m || GL3.I); gl.uniform1f(u.uTint, glow ? 1 : 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 20, 12); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 20, 16);
      gl.drawArrays(gl.TRIANGLES, 0, b.n); this.draws++; this.tris += b.n / 3;
    }
    ground(b, tex, detail, map) {
      const gl = this.gl, u = this.use('ground');
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, detail); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u.uT, 0); gl.uniform1i(u.uD, 1); gl.uniform4fv(u.uMap, map); this.plain(b);
    }
    water(b, t) { const u = this.use('water'); this.gl.uniform1f(u.uTime, t); this.plain(b); }
    sky() {
      const gl = this.gl, u = this.use('sky'), c = this.cam;
      gl.uniform3fv(u.uR, c.right.map((v) => v * c.tx)); gl.uniform3fv(u.uU, c.up.map((v) => v * c.ty)); gl.uniform3fv(u.uB, c.back);
      this.plain(this.flat.sky);
    }
    // [{x,y,z,r,rz,ry,c:[r,g,b,a],ring}]
    blobs(list) {
      const gl = this.gl, u = this.use('blob');
      gl.enable(gl.BLEND); gl.depthMask(false);
      for (const q of list) {
        const m = model(q.x, q.y, q.z, q.ry || 0);
        for (let i = 0; i < 3; i++) { m[i] *= q.r; m[8 + i] *= q.rz || q.r; }
        gl.uniformMatrix4fv(u.uM, false, m); gl.uniform4fv(u.uC, q.c); gl.uniform1f(u.uRing, q.ring ? 1 : 0); this.plain(this.flat.blob);
      }
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }
  GL3.I = model(0, 0, 0);
  root.Engine = { Mesh: Mesh, GL3: GL3, model: model, TAU: TAU };
})(typeof window === 'undefined' ? globalThis : window);
