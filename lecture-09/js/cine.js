// 摄影机：把“电影镜头”写成数据。一场戏（scene）里有好几个镜头（shots），镜头之间是硬切；
// 每个镜头自己有起止机位、焦距、运动曲线、手持抖动、景深、构图偏移。全部是时间的纯函数。
//
// 机位写法 cam = { t: 看向的点 [x,y,z] 或 (tau,t)=>[x,y,z], d: 距离, az: 方位角, el: 俯仰角, fov: 焦距(度), roll: 倾斜(度), sh: [横移,纵移] 构图偏移, fo: 对焦距离或对焦点, ap: 虚化强度(像素) }
//   az=0 从正前方（+z）看过去，90 从右侧，180 从背后；el 正数俯拍，负数仰拍。
//   sh：[0.15, 0] 表示主体放在画面右边 15% 处；[0, 0.1] 表示主体往上抬 10%（给字幕让位）。
// 镜头写法 { a: 起点τ, k: [[u, cam], …] 或 c0/c1, e: 运动曲线, shake: 手持幅度, kick: [τ…] 撞击 }
import * as THREE from 'three';
import { lerp, clamp } from './kit.js';
const D = Math.PI / 180;
export const EASE = {
  lin: u => u,                                                    // 匀速：长推、横移，切走时还在动
  io: u => u * u * u * (u * (6 * u - 15) + 10),                   // 起停都柔：轨道车
  out: u => 1 - Math.pow(1 - u, 3),                               // 冲过去再收住：甩镜、急推
  in: u => u * u * u,                                             // 越来越快：坠落、逼近
  soft: u => lerp(u, u * u * (3 - 2 * u), 0.55),                  // 大多数镜头：微微起停，不完全停下
};
// 景别：按 1.5 倍大小的小人算，画面高度里装得下多少（世界单位）
export const SIZE = { ECU: 0.85, CU: 1.95, MCU: 2.7, MS: 3.7, FS: 5.0, LS: 8.5, WS: 15 };
export const dist = (H, fov) => H / (2 * Math.tan(fov * D / 2));
// 拍人：on(人或[x,z], 景别, 方位, 俯仰, {fov,…})。人物用 actor 时镜头自动跟着人走
export function on(who, size = 'MS', az = 0, el = 5, o = {}) {
  const H = typeof size === 'number' ? size : SIZE[size], fov = o.fov || 30, sc = o.sc || (who && who.sc) || 1.5;
  const hy = (H < 3 ? 1.12 : H < 4.4 ? 0.98 : 0.86) * sc + (o.dy || 0);
  const t = who && who.o ? () => { const p = who.o.fig.position; return [p.x + (o.dx || 0), p.y + hy, p.z]; } : [who[0] + (o.dx || 0), (who.length > 2 ? who[1] : 0) + hy, who[who.length - 1]];
  const { sc: _1, dy: _2, dx: _3, ...rest } = o;
  const d = dist(H, fov) * (sc / 1.5);
  return { t, d, az, el, fov, sh: [0, 0.03], fo: Math.max(0.4, d - 0.6 * sc / 1.5), ...rest };
}
const P = (c, tau, t) => typeof c.t === 'function' ? c.t(tau, t) : c.t;
const noise = (t, s) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 2.9 + s * 2.3) * 0.3 + Math.sin(t * 5.3 + s * 3.1) * 0.2;
const _p = new THREE.Vector3(), _l = new THREE.Vector3();
export function solve(shot, u, tau, t, tsec) {
  const K = shot.k; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= u) i++;
  const [ua, A] = K[i], [ub, Bc] = K[Math.min(i + 1, K.length - 1)], raw = ub > ua ? clamp((u - ua) / (ub - ua), 0, 1) : 0;
  const k = (EASE[shot.e || 'soft'])(raw), g = (n, d) => lerp(A[n] ?? d, Bc[n] ?? d, k);
  const ta = P(A, tau, t), tb = P(Bc, tau, t), T = [0, 1, 2].map(j => lerp(ta[j], tb[j], k));
  const az = g('az', 0) * D, el = g('el', 5) * D, fov = g('fov', 30);
  let d = g('d', 10);
  if (shot.zolly) d = dist(lerp(dist2H(A), dist2H(Bc), k), fov);   // 希区柯克变焦：主体大小不变，背景胀缩
  let roll = g('roll', 0), yaw = 0, pit = 0;
  if (shot.shake) { const s = shot.shake; yaw += noise(t * 1.1, 1.3) * 0.35 * s; pit += noise(t * 1.3, 4.7) * 0.3 * s; roll += noise(t * 0.9, 8.1) * 0.3 * s; }
  for (const ks of shot.kickS || []) { const x = tsec - ks; if (x >= 0 && x < 0.9) { const e = Math.exp(-x * 6.5) * (shot.kickA || 1); pit += Math.sin(x * 46) * 0.9 * e; roll += Math.sin(x * 37 + 1) * 1.1 * e; } }
  _p.set(T[0] + d * Math.sin(az) * Math.cos(el), T[1] + d * Math.sin(el), T[2] + d * Math.cos(az) * Math.cos(el));
  _l.set(...T);
  const sh = [lerp((A.sh || [0, 0])[0], (Bc.sh || [0, 0])[0], k), lerp((A.sh || [0, 0])[1], (Bc.sh || [0, 0])[1], k)];
  const foc = c => { let f = c.fo; if (typeof f === 'function') f = f(tau, t); if (f == null) return d; return Array.isArray(f) ? Math.hypot(f[0] - _p.x, f[1] - _p.y, f[2] - _p.z) : f; };
  const fk = shot.rack ? EASE.io(clamp((u - shot.rack[0]) / (shot.rack[1] - shot.rack[0]), 0, 1)) : k;
  const focus = shot.zolly ? d - (A.d - foc(A)) : lerp(foc(A), foc(Bc), fk);   // 变焦推拉时距离不是匀速变的，焦点要一直咬住主体
  return { p: _p, l: _l, fov, roll, yaw, pit, sh, focus, ap: g('ap', 0) };
}
const dist2H = c => 2 * c.d * Math.tan((c.fov || 30) * D / 2);
export function apply(cam, S) {
  cam.up.set(0, 1, 0); cam.position.copy(S.p); cam.lookAt(S.l);
  cam.rotateY(S.yaw * D); cam.rotateX(S.pit * D); cam.rotateZ(S.roll * D);
  cam.fov = S.fov;
  const W = 1600, H = 1600 / cam.aspect; if (S.sh[0] || S.sh[1]) cam.setViewOffset(W, H, -S.sh[0] * W, S.sh[1] * H, W, H); else if (cam.view) cam.clearViewOffset();
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// 后期：景深（近处远处虚化）、暗角、纸纹
export class Post {
  constructor(renderer, w, h) {
    this.r = renderer; const s = renderer.capabilities.isWebGL2 ? 4 : 0;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: s, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: this.rt.texture }, z: { value: this.rt.depthTexture }, near: { value: 1 }, far: { value: 500 }, focus: { value: 10 }, ap: { value: 0 }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, vig: { value: 0.1 }, asp: { value: w / h }, seed: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 v; uniform sampler2D c,z; uniform float near,far,focus,ap,vig,asp; uniform vec2 px;
        float lin(vec2 u){ float d=texture2D(z,u).x*2.-1.; return 2.*near*far/(far+near-d*(far-near)); }
        float coc(float d){ return clamp(abs(1.-focus/d),0.,1.15)*ap; }
        float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        void main(){
          vec3 col=texture2D(c,v).rgb;
          if(ap>0.4){ float d0=lin(v), c0=coc(d0); vec3 s=col; float w=1.; float rnd=h(gl_FragCoord.xy)*0.9;
            for(int i=1;i<=36;i++){ float fi=float(i); float r=sqrt(fi/36.)*ap*1.15; float a=fi*2.39996+rnd; vec2 u=v+vec2(cos(a),sin(a))*r*px; float d=lin(u), cc=coc(d); if(d>d0+0.35) cc=min(cc,c0*1.6); float k=smoothstep(r-1.5,r+1.5,cc); s+=texture2D(c,u).rgb*k; w+=k; }
            col=s/w; }
          vec2 q=v-.5; q.x*=min(asp,1.9)*.62; float vv=smoothstep(.28,.82,length(q)); col*=1.-vig*vv;
          float g=h(floor(gl_FragCoord.xy*.5))-.5, g2=h(floor(gl_FragCoord.xy/vec2(7.,3.)))-.5; col*=1.+g*.028+g2*.018;
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }` });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.cam = new THREE.Camera(); this.h = h;
  }
  render(scene, cam, S) {
    const u = this.mat.uniforms; u.near.value = cam.near; u.far.value = cam.far; u.focus.value = S.focus; u.ap.value = (S.ap || 0) * 2 * this.h / 1080; u.vig.value = S.vig ?? 0.12;
    this.r.setRenderTarget(this.rt); this.r.render(scene, cam); this.r.setRenderTarget(null); this.r.render(this.s, this.cam);
  }
}
// 天空：上下渐变的大球，地平线颜色和雾一样，远处自然化进纸里
export function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, k: { value: 0.35 } }, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a,b; uniform float k; void main(){ float y=clamp(p.y/k,0.,1.); gl_FragColor=vec4(mix(b,a,y*y*(3.-2.*y)),1.); \n#include <colorspace_fragment>\n }' }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}
