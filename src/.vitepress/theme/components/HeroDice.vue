<script setup lang="ts">
// 首页右侧的 logo 动画，只用 logo 本身的十块切面（坐标和灰度与 public/logo.svg 逐字相同）。
// 进入页面先播一次开场：细线依序描出十个切面，再逐块填上灰度，线淡出后扫过一道高光。
// 之后两段轮流循环：
//   光影 —— 形状不动，光源绕骰子转一圈，各切面的明暗跟着光走；
//   翻面 —— 切面从左到右依次翻成主题浅色渐变，停一下再翻回灰度。
// 每段都从 logo 原貌开始、回到 logo 原貌结束，段与段之间停一下，所以衔接处没有跳变。
// 全程缓慢浮动。滚出视野或切到后台时暂停；系统要求减少动态效果时只显示静止的 logo。
import { onBeforeUnmount, onMounted, ref } from 'vue'

type Vec2 = [number, number]
type Vec3 = [number, number, number]
type RGB = [number, number, number]

// logo.svg 里的十个多边形和各自的灰度
const LOGO: [Vec2[], number][] = [
  [[[21.88, 58.14], [0.22, 68.5], [33.3, 11.46]], 0xd8],
  [[[96.13, 18.98], [29.85, 55.37], [42.19, 4.9], [42.2, 4.88]], 0xef],
  [[[124.91, 142.31], [111.83, 109.43], [162.74, 75.88], [163.21, 76.37]], 0x26],
  [[[118.19, 144.61], [44.09, 144.59], [105.61, 113]], 0x51],
  [[[100.25, 107.78], [40.41, 138.51], [30.27, 68.98]], 0x82],
  [[[32.22, 131.37], [0, 75.62], [22.52, 64.87]], 0xa0],
  [[[102.41, 100.81], [32.74, 62.19], [104.07, 23]], 0xbc],
  [[[157.64, 70.73], [109.45, 102.5], [111.15, 23.82]], 0x6b],
  [[[160.16, 63.09], [111.14, 13.64], [125.06, 2.43]], 0xcc],
  [[[118.38, 0.06], [102.14, 13.15], [102.12, 13.14], [51.83, 0]], 0xed],
]
const C: Vec2 = [80.729, 72.1225] // 骰子中心
const R = 88.24                   // 外接圆半径
const TAU = Math.PI * 2

// ─── 时间轴（秒） ───
const INTRO = 4.6
const SEGMENTS = [
  { key: 'rest', dur: 1.4 },
  { key: 'light', dur: 9.0 },
  { key: 'rest', dur: 1.2 },
  { key: 'flip', dur: 6.0 },
].map((s, i, all) => ({ ...s, start: all.slice(0, i).reduce((sum, x) => sum + x.dur, 0) }))
const LOOP = SEGMENTS.reduce((sum, s) => sum + s.dur, 0)
const BOB_PERIOD = 5

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a))
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const sine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2
const smooth = (x: number) => x * x * (3 - 2 * x)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v)
  return [v[0] / l, v[1] / l, v[2] / l]
}
const rgb = (c: RGB) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 255))).join(',')})`

// 翻面背面的颜色：首页标题的蓝 → 紫 → 粉
const PASTEL: RGB[] = [[0xa8, 0xd8, 0xea], [0xaa, 0x96, 0xda], [0xfc, 0xba, 0xd3]]
const ramp = (t: number): RGB => {
  t = clamp(t) * 2
  const i = Math.min(1, Math.floor(t))
  const f = t - i
  return PASTEL[i].map((c, k) => mix(c, PASTEL[i + 1][k], f)) as RGB
}

const SHARDS = LOGO.map(([pts, gray]) => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  // 把 logo 当成球面的投影，估出每个切面的朝向，用来算明暗
  const nx = ((cx - C[0]) / R) * 1.25
  const ny = ((cy - C[1]) / R) * 1.25
  const n = norm([nx, ny, Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny))])
  // 最长边的方向，翻面时绕它转
  let longest = 0
  let axis = 0
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (d > longest) {
      longest = d
      axis = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
    }
  })
  return { points: pts.map((p) => p.join(',')).join(' '), gray, cx, cy, n, axis, k: 0, rank: 0 }
})
// k：从左到右的位置（翻面的先后）；rank：开场描线的先后，从左上起顺时针
{
  const xs = SHARDS.map((s) => s.cx)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  SHARDS.forEach((s) => { s.k = (s.cx - minX) / (maxX - minX) })
  SHARDS
    .map((s, i) => [(((Math.atan2(s.cy - C[1], s.cx - C[0]) + 2.6) % TAU) + TAU) % TAU, i] as const)
    .sort((a, b) => a[0] - b[0])
    .forEach(([, i], r) => { SHARDS[i].rank = r / (SHARDS.length - 1) })
}

// 光影段的光源：从左上前方出发，与 logo 原本的明暗方向一致
const AZ0 = -2.3
const light = (az: number) => norm([Math.cos(az) * 0.82, Math.sin(az) * 0.82, 0.58])
const halfway = (l: Vec3) => norm([l[0], l[1], l[2] + 1])
const L0 = light(AZ0)
const H0 = halfway(L0)

const svg = ref<SVGSVGElement | null>(null)
let stop = () => {}

onMounted(() => {
  const root = svg.value
  if (!root) return
  const q = <T extends Element>(sel: string) => [...root.querySelectorAll<T>(sel)]
  const shards = q<SVGPolygonElement>('.shards polygon')
  const lines = q<SVGPolygonElement>('.lines polygon')
  const body = root.querySelector<SVGGElement>('.body')!
  const shadow = root.querySelector<SVGEllipseElement>('.shadow')!
  const halo = root.querySelector<SVGCircleElement>('.halo')!
  const sheen = root.querySelector<SVGRectElement>('.sheen')!

  const render = (t: number) => {
    const fill: RGB[] = SHARDS.map((s) => [s.gray, s.gray, s.gray])
    const xf = SHARDS.map(() => '')
    const op = SHARDS.map(() => 1)
    const line = SHARDS.map(() => [1, 0])       // [描线进度的剩余量, 不透明度]
    let haloOp = 0
    let sheenP = 0

    if (t < INTRO) {
      SHARDS.forEach((s, i) => {
        const draw = easeOut(seg(t, 0.2 + s.rank * 1.1, 0.9 + s.rank * 1.1))
        const f = sine(seg(t, 1.4 + s.rank * 0.9, 2.0 + s.rank * 0.9))
        line[i] = [1 - draw, draw > 0 ? 1 - sine(seg(t, 2.9, 3.5)) : 0]
        op[i] = f
        const sc = 1 + (1 - f) * 0.08
        xf[i] = `translate(${s.cx} ${s.cy}) scale(${sc.toFixed(4)}) translate(${-s.cx} ${-s.cy})`
      })
      sheenP = seg(t, 3.4, 4.5)
    } else {
      const u = (t - INTRO) % LOOP
      const cur = SEGMENTS.find((s) => u >= s.start && u < s.start + s.dur) ?? SEGMENTS[0]
      const l = u - cur.start
      if (cur.key === 'light') {
        // 只叠加「现在的光」与「初始光」造成的明暗差，所以首尾与 logo 原色完全相同
        const p = l / cur.dur
        const L = light(AZ0 + ease(p) * TAU)
        const H = halfway(L)
        SHARDS.forEach((s, i) => {
          const diffuse = Math.max(0, dot(s.n, L)) - Math.max(0, dot(s.n, L0))
          const spec = Math.pow(Math.max(0, dot(s.n, H)), 28) - Math.pow(Math.max(0, dot(s.n, H0)), 28)
          // 亮面封顶，免得和浅色背景融在一起
          const v = clamp(s.gray + diffuse * 175 + spec * 50, 0x22, Math.max(0xe8, s.gray))
          fill[i] = [v, v, v + 4]
        })
        haloOp = Math.sin(p * Math.PI)
        halo.setAttribute('cx', (C[0] + L[0] * 60).toFixed(2))
        halo.setAttribute('cy', (C[1] + L[1] * 52).toFixed(2))
      } else if (cur.key === 'flip') {
        SHARDS.forEach((s, i) => {
          const delay = s.k * 0.9
          const turn = ease(seg(l, 0.2 + delay, 1.1 + delay)) + ease(seg(l, 3.4 + delay, 4.3 + delay))
          const c = Math.cos(turn * Math.PI)
          // 沿转轴的垂直方向压扁再展开；不取负值，免得翻过去变成镜像而对不上 logo 的形状
          const sy = Math.max(0.002, Math.abs(c))
          xf[i] = `translate(${s.cx} ${s.cy}) rotate(${s.axis.toFixed(2)}) scale(1 ${sy.toFixed(4)}) rotate(${(-s.axis).toFixed(2)}) translate(${-s.cx} ${-s.cy})`
          const edge = 0.72 + 0.28 * Math.abs(c)   // 侧过来时稍暗
          const face: RGB = c >= 0
            ? [s.gray, s.gray, s.gray]
            : ramp(mix(s.k, s.cy / 145, 0.35)).map((v) => v * (0.8 + (0.32 * s.gray) / 255)) as RGB
          fill[i] = face.map((v) => v * edge) as RGB
        })
      }
    }

    SHARDS.forEach((_, i) => {
      shards[i].setAttribute('fill', rgb(fill[i]))
      shards[i].setAttribute('transform', xf[i])
      shards[i].setAttribute('opacity', op[i].toFixed(3))
      lines[i].setAttribute('stroke-dashoffset', line[i][0].toFixed(4))
      lines[i].setAttribute('opacity', line[i][1].toFixed(3))
    })
    halo.setAttribute('opacity', haloOp.toFixed(3))
    if (sheenP > 0 && sheenP < 1) {
      sheen.setAttribute('x', (-60 + 260 * sine(sheenP)).toFixed(2))
      sheen.setAttribute('opacity', Math.sin(sheenP * Math.PI).toFixed(3))
    } else {
      sheen.setAttribute('opacity', '0')
    }

    const bob = Math.sin((t * TAU) / BOB_PERIOD) * 2.2
    body.setAttribute('transform', `translate(0 ${bob.toFixed(2)})`)
    shadow.setAttribute('rx', (64 - bob * 1.5).toFixed(2))
    shadow.setAttribute('opacity', (t < INTRO ? smooth(seg(t, 1.2, 3)) : 1).toFixed(3))
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    render(INTRO)
    return
  }

  let clock = 0
  let last = 0
  let raf = 0
  let visible = true
  const tick = (now: number) => {
    clock += last ? Math.min(now - last, 50) / 1000 : 0   // 切回页面时不补播
    last = now
    render(clock)
    raf = requestAnimationFrame(tick)
  }
  const run = () => {
    cancelAnimationFrame(raf)
    last = 0
    if (visible && !document.hidden) raf = requestAnimationFrame(tick)
  }
  render(0)
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run() })
  io.observe(root)
  document.addEventListener('visibilitychange', run)
  stop = () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    document.removeEventListener('visibilitychange', run)
  }
})

onBeforeUnmount(() => stop())
</script>

<template>
  <svg ref="svg" class="image-src hero-dice" width="320" height="320" viewBox="-12 -14 187.21 186" role="img" aria-label="Dice!Next">
    <defs>
      <radialGradient id="hero-dice-halo">
        <stop offset="0" stop-color="#c7bdf5" stop-opacity="0.55" />
        <stop offset="1" stop-color="#c7bdf5" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="hero-dice-shadow">
        <stop offset="0" stop-color="#3b2f7a" stop-opacity="0.16" />
        <stop offset="1" stop-color="#3b2f7a" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="hero-dice-sheen" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity="0" />
        <stop offset="0.5" stop-color="#fff" stop-opacity="0.8" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="hero-dice-line" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="163" y2="145">
        <stop offset="0" stop-color="#7cc6e4" />
        <stop offset="0.5" stop-color="#8b7cf6" />
        <stop offset="1" stop-color="#f59ac0" />
      </linearGradient>
      <clipPath id="hero-dice-clip">
        <polygon v-for="(s, i) in SHARDS" :key="i" :points="s.points" />
      </clipPath>
    </defs>
    <circle class="halo" r="70" :cx="C[0]" :cy="C[1]" fill="url(#hero-dice-halo)" opacity="0" />
    <ellipse class="shadow" :cx="C[0]" cy="160" rx="64" ry="6" fill="url(#hero-dice-shadow)" opacity="0" />
    <g class="body">
      <g class="shards">
        <polygon v-for="(s, i) in SHARDS" :key="i" :points="s.points" :fill="`rgb(${s.gray},${s.gray},${s.gray})`" opacity="0" />
      </g>
      <g clip-path="url(#hero-dice-clip)">
        <rect class="sheen" y="-40" width="34" height="230" fill="url(#hero-dice-sheen)" opacity="0" :transform="`rotate(20 ${C[0]} ${C[1]})`" />
      </g>
      <g class="lines">
        <polygon v-for="(s, i) in SHARDS" :key="i" :points="s.points" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity="0" />
      </g>
    </g>
  </svg>
</template>

<style>
.hero-dice {
  overflow: visible;
}
.hero-dice .sheen {
  mix-blend-mode: screen;
}
.hero-dice .lines polygon {
  fill: none;
  stroke: url(#hero-dice-line);
  stroke-width: 0.9;
  stroke-linejoin: round;
}
</style>
