// 濾鏡輸出的靜態檢查。先 npm run build，再 npm run check。
import assert from 'node:assert/strict'
import { filtersMarkup, pressTuning, FILTER_DEFAULTS } from '../dist/kappan.js'

const CAUSES = ['ink', 'pressure', 'roughness', 'absorbency', 'wear', 'unevenness']

// 六個成因各取 0 / 2 的 64 種端點組合：數值有限、每個 in/in2 都指到前面產生過的 result。
for (let mask = 0; mask < 64; mask++) {
  const press = Object.fromEntries(CAUSES.map((k, i) => [k, ((mask >> i) & 1) * 2]))
  const svg = filtersMarkup('check', pressTuning(press), true)
  assert(!/NaN|Infinity|undefined/.test(svg))
  for (const filter of svg.matchAll(/<filter\b[^>]*>([\s\S]*?)<\/filter>/g)) {
    const seen = new Set(['SourceGraphic', 'SourceAlpha'])
    for (const [tag] of filter[1].matchAll(/<fe\w+\b[^>]*>/g)) {
      for (const [, ref] of tag.matchAll(/\bin2?="([^"]+)"/g)) assert(seen.has(ref), `missing ${ref}`)
      const result = tag.match(/\bresult="([^"]+)"/)
      if (result) seen.add(result[1])
    }
  }
}

// strength 0 是四支恆等濾鏡。
const zero = filtersMarkup('zero', { strength: 0, heading: { round: 5, fade: 0.3 } })
assert.equal(zero.match(/<feOffset in="SourceGraphic" dx="0" dy="0"\/>/g).length, 4)

// 積墨：中性成因等於預設、無墨為 0、隨墨量單調不超過 1。
assert.equal(FILTER_DEFAULTS.small.pooling, 0.25)
assert.equal(pressTuning().small.pooling, FILTER_DEFAULTS.small.pooling)
assert.equal(pressTuning({ ink: 0 }).small.pooling, 0)
let previous = 0
for (let step = 0; step <= 100; step++) {
  const pooling = pressTuning({ ink: step / 50 }).small.pooling
  assert(pooling >= previous && pooling <= 1)
  previous = pooling
}

// 控制值 → 濃度的分段映射，.5 落在常用的 .7；0 整道不產生。
const smallFilter = (pooling) => filtersMarkup('pool', { small: { pooling } }).match(/<filter id="pool-s"[^>]*>([\s\S]*?)<\/filter>/)[1]
assert(!smallFilter(0).includes('poolBlur'))
for (const [control, opacity] of [[0.25, 0.35], [0.5, 0.7], [0.75, 0.85], [1, 1]]) {
  assert(smallFilter(control).includes(`result="poolInk"><feFuncA type="linear" slope="${opacity}"/>`))
}
assert(smallFilter(1).includes('<feComposite in="hard" in2="poolInk" operator="over" result="pooled"/>'))

// 擠墨：四級同值，換字號不會變胖；隨墨量單調；墨少壓重不溢墨。
const TIERS = ['small', 'text', 'heading', 'large']
const gainOf = (press) => {
  const t = pressTuning(press)
  for (const k of TIERS) assert.equal(t[k].gain, t.small.gain)
  return t.small.gain
}
assert.equal(gainOf({}), FILTER_DEFAULTS.small.gain)
let last = -1
for (let step = 0; step <= 100; step++) {
  const gain = gainOf({ ink: step / 50 })
  assert(gain >= last && gain < 160)
  last = gain
}
assert(gainOf({ ink: 0.5, pressure: 2 }) < gainOf({}))
assert(gainOf({ ink: 2, pressure: 2 }) > gainOf({ ink: 2 }))

// 光滑紙輕壓只偏淡、不多出白點；粗紙輕壓才出。
const voidOf = (press) => pressTuning(press).text.voidThreshold
assert(voidOf({ pressure: 0.6, roughness: 0 }) >= voidOf({}))
assert(voidOf({ pressure: 0.6, roughness: 2 }) < voidOf({}))
assert(pressTuning({ pressure: 0.6, roughness: 0 }).text.fade < 1)

// 核心跟著密度換，字外全透明處不能被抬起來。
for (const density of [1, 1.5, 2, 3]) {
  const svg = filtersMarkup('d', pressTuning({ ink: 2, pressure: 2, absorbency: 2 }), false, density)
  for (const [, cut] of svg.matchAll(/result="spread"><feFuncA type="linear" slope="[\d.]+" intercept="([-\d.e]+)"/g)) assert(Number(cut) <= 0)
}
assert.notEqual(filtersMarkup('d', {}, false, 1), filtersMarkup('d', {}, false, 3))

// 圓角的門檻要跟著字的濃度走，固定門檻會把墨沾得少的字整顆切掉。
assert.match(filtersMarkup('r'), /in="rb" in2="roundTone" operator="arithmetic" k1="0" k2="[\d.]+" k3="-[\d.]+" k4="0"/)

console.log('PASS: 64 endpoint combinations, filter references, strength=0 identity, pooling mapping, ink gain, starvation, density')
