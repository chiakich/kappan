import { FILTER_DEFAULTS, type BleedKernel, type ChipTuning, type FilterTuning, type InkTuning } from './filters'

/**
 * 用印刷的成因當參數，而不是用濾鏡的參數。
 *
 * 底下那七十幾個欄位是實作，沒有人想設 chipFrequency；大家想設的是「紙粗一點」。
 * 一個成因會同時牽動好幾道濾鏡 —— 上墨量一動，擠墨、積墨、濃淡都得跟著改，
 * 因為墨多本來就同時讓筆畫變胖、少缺、邊緣更實。那個對應關係就是這個檔案。
 *
 * 六個成因全設 1 時，每一級都精確落回自己的預設值。所以這是預設值的延伸，
 * 不是另一套 —— 外側的錨點一律寫成各級預設的倍數，換級也成立。
 */

export interface Press {
  /** 上墨量。少了發灰，多了筆畫變胖、小字的字腔先填滿。 */
  ink: number
  /** 壓力。輕了印不滿（粗紙出白點、光滑紙偏淡），重了墨被擠到邊緣。 */
  pressure: number
  /**
   * 紙面粗糙。管邊緣被纖維推歪、整條筆畫彎曲、印不滿的鹽粒、壓痕的坑壁，還有紙紋。
   * 光滑塗佈紙 0，粗糙手工紙 2。
   */
  roughness: number
  /**
   * 紙的吸墨。管墨緣散不散，也決定有多少墨留在表面可以被擠走。跟粗糙是兩個不同的紙性：塗佈紙兩者都低、手工紙兩者都高，
   * 新聞紙是平的但很吸墨。0 邊緣俐落，2 明顯散開。
   */
  absorbency: number
  /** 字面磨損。新字 0，崩角的舊字 2。 */
  wear: number
  /**
   * 字內墨量差異。鉛字沒坐平、排版沒壓實，一顆字裡一側飽一側虛。
   * 0 完全均勻，2 虛處再虛一倍。物理上跟墨多少無關，所以自己一個成因。
   */
  unevenness: number
}

/** 舊的四成因寫法：paper 同時給粗糙與吸墨。還接受，只是不再是型別的一部分。 */
export type PressInput = Partial<Press> & { paper?: number }

export const NEUTRAL_PRESS: Press = { ink: 1, pressure: 1, roughness: 1, absorbency: 1, wear: 1, unevenness: 1 }

const resolvePress = (p: PressInput): Press => {
  const { paper, ...rest } = p
  const legacy = paper === undefined ? {} : { roughness: paper, absorbency: paper }
  return { ...NEUTRAL_PRESS, ...legacy, ...rest }
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
/** 0→1→2 三點折線。1 一律落在 at1 上。 */
const ramp = (v: number, at0: number, at1: number, at2: number) =>
  v <= 1 ? at0 + (at1 - at0) * v : at1 + (at2 - at1) * (v - 1)

/**
 * 墨怎麼從字面到紙上。照 Walker–Fetsko 轉印式的結構算，數字以中性為基準取比例：
 *
 *   contact   字面碰得到多少紙。壓力推高、紙粗與字面磨低拉低。
 *   fixed     碰到之後先被紙抓住的墨，吸墨的紙抓得多。
 *   free      抓不完、還留在表面會流動的墨 —— 能被擠出去的只有這一份。
 *
 * 墨與壓力是相乘的：墨少壓重沒有東西可擠，印出來又細又清楚；兩個都過頭才會溢。
 * 以前兩者各自驅動一組係數，「墨少壓重」會被算成偏胖。
 *
 * 膜厚單位約是微米；常數是照公式的一般範圍選的，不是量某一台機器得來的。
 */
const FILM = 2
const SPLIT = 0.45
const filmOf = (p: Press) => {
  const x = FILM * p.ink
  const hold = ramp(p.absorbency, 0.45, 0.7, 1)
  const fixed = hold * (1 - Math.exp(-x / hold))
  const free = SPLIT * Math.max(0, x - fixed)
  const smooth = ramp(p.roughness, 1.8, 1, 0.68)
  const worn = 1 - Math.max(0, p.wear - 1) * 0.15
  // 墨多會流進紙的凹谷，所以只算多的那一邊；墨少不打洞，見 starveOf。
  const reach = 1.9 * p.pressure * smooth * worn * Math.sqrt(Math.max(1, p.ink))
  return { free, laid: (fixed + free) * Math.min(1, 0.25 + 0.75 * p.pressure) * worn, contact: 1 - Math.exp(-reach * reach) }
}
const REST = filmOf(NEUTRAL_PRESS)

/** 直邊往外擠幾倍。1 是中性；愈到後面愈擠不動，紙與字面的間隙是有限的。 */
const squeezeOf = (p: Press) => {
  const raw = (filmOf(p).free / REST.free) * p.pressure
  const cap = 6
  return clamp((cap * (1 - Math.exp(-raw / cap))) / (cap * (1 - Math.exp(-1 / cap))), 0, 5)
}

/**
 * 印不滿的程度，餵給「缺塊」。行話叫 saltiness：壓力不足時墨到不了紙纖維的凹谷，
 * 影像破成鹽粒狀。所以它看的是接觸率 —— 光滑紙壓力輕一樣碰得到，只會整體偏淡。
 *
 * 缺墨刻意不在裡面：真實印刷裡缺墨是「弱、灰」，沒有哪一種缺陷是缺墨把筆畫打出洞。
 * 小字以前就是被這個成因打碎的。
 */
const starveOf = (p: Press) =>
  (REST.contact - filmOf(p).contact) * 0.75 + Math.min(0, p.roughness - 1) * 0.35 + Math.max(0, p.roughness - 1) * 0.12

/** 整體墨量：紙上那層膜有多黑。光學濃度隨膜厚飽和，所以墨多不會更黑，墨少才會發灰。 */
const inkedOf = (p: Press) => {
  const dark = (y: number) => 1 - Math.exp(-1.9 * y)
  return clamp(dark(filmOf(p).laid) / dark(REST.laid), 0.3, 1)
}

/** 給積墨、圓角與崩角用的等效墨量，0~2，1 是中性。 */
const inkEqOf = (p: Press) => clamp(p.ink + Math.max(0, p.pressure - 1) * Math.min(1, p.ink) * 0.2, 0, 2)

/**
 * 邊實中淡的程度。只有壓過頭才出現，而且要有墨可推。
 */
const rimOf = (p: Press) => clamp(Math.max(0, p.pressure - 1) * 0.15 * Math.min(1.2, filmOf(p).free / REST.free), 0, 0.18)

/**
 * 壓痕深度。base 是該級在中性壓力下的底：實印的大字卡在正常壓力下就看得出輕微凹痕
 * （照片裡是「很淡的影子」，不是壓過頭那種浮雕），內文級數看不出來所以是 0。
 * 壓過頭再往上疊；紙粗一點坑壁比較不俐落、影子也重一點，光滑的塗佈紙幾乎壓不出坑。
 */
const debossOf = (p: Press, base: number) =>
  clamp(base + Math.max(0, p.pressure - 1) * ramp(p.roughness, 0.4, 1, 1.3), 0, 1)

/**
 * 字內濃淡的深度。主要由 unevenness 決定（0 均勻、2 虛處再虛一倍），墨少時略加深 ——
 * 墨膜薄，沒坐平的那一側更沒東西可轉印。預設 1（關）的級數維持關。
 */
const inkFloorOf = (p: Press, base: number) => {
  if (base >= 1) return 1
  // 往上走放緩：-x 的 base 已經是 .5，線性乘 2 會把虛處整個抹掉。
  const depth = (1 - base) * ramp(p.unevenness, 0, 1, 1.5) * ramp(p.ink, 1.3, 1, 0.6)
  return clamp(1 - depth, 0.15, 1)
}

/**
 * 四級共通的部分。錨點都是 d 的倍數，所以每一級各自成立。
 *
 * 墨多時小字先糊（Briar Press 有實例：9pt 的字腔全滿，同一版的大字沒事）不需要另外的
 * 係數：gain 是絕對長度，字小了字腔也小，同一圈墨自然先把它填滿。
 */
const common = (
  p: Press,
  d: {
    displace: number
    warp: number
    rim: number
    deboss: number
    voidThreshold: number
    round: BleedKernel
    roundThreshold: number
    gain: number
    feather: number
    squash: number
  }
) => ({
  // 圓角是印刷這個動作本身造成的，跟墨量無關，所以核心不動。但積墨的程度會 ——
  // 墨愈多，交會處填得愈滿，門檻就愈低。
  round: d.round,
  // 墨愈多，交會處填得愈滿，門檻就愈低。字愈舊則相反 —— 字面被磨鈍，門檻往上
  // 等於多削掉一點，那就是磨圓。核心大小換不了（3×3 已經是最小的一格），
  // 所以「更圓」只能靠門檻連續地推，不能靠換核心跳一階。
  roundThreshold: d.round
    ? clamp(
        ramp(inkEqOf(p), d.roundThreshold + 0.02, d.roundThreshold, d.roundThreshold - 0.06) +
          Math.max(0, p.wear - 1) * 0.06,
        0.2,
        0.6
      )
    : d.roundThreshold,
  // 紙愈粗，纖維把筆畫推得愈歪；壓力愈大，紙被壓平，推歪反而變少。
  displace: clamp(d.displace * ramp(p.roughness, 0.4, 1, 1.6) * ramp(p.pressure, 1.5, 1, 0.8), 0, 4),
  // 整條筆畫的彎曲來自紙面起伏，粗紙起伏大；壓力大會把紙壓平，彎得少。
  // 比 displace 對紙的反應緩 —— 纖維推歪是紙的表面，起伏是紙的厚度，後者變化小。
  warp: clamp(d.warp * ramp(p.roughness, 0.6, 1, 1.4) * ramp(p.pressure, 1.3, 1, 0.85), 0, 6),
  rim: rimOf(p),
  deboss: debossOf(p, d.deboss),
  voidThreshold: clamp(d.voidThreshold - starveOf(p) * 0.28, 0.35, 1),
  gain: d.gain * squeezeOf(p),
  feather: clamp(d.feather * ramp(p.absorbency, 0, 1, 2.4), 0, 2),
  // 暈圈的不規則跟著擠出去的墨走：擠得愈遠，邊緣愈不受字面控制。
  squash: clamp(d.squash * Math.sqrt(squeezeOf(p)) * ramp(p.roughness, 0.5, 1, 1.4), 0, 4),
  fade: inkedOf(p),
})

const chip = (p: Press, d: typeof FILTER_DEFAULTS.text): Partial<ChipTuning> => ({
  ...common(p, d),
  // 小字的窄縫先黏合；墨少時退掉填縫，不靠削除原有筆畫變細。
  pooling: clamp(d.pooling * ramp(inkEqOf(p), 0, 1, 1.5) * ramp(p.absorbency, 0.4, 1, 1.15), 0, 1),
  // 崩角只跟字的年紀有關。新字的缺陷是表面細斑點，舊字是真的崩掉一角 ——
  // 所以年紀一大不只變多，尺度也要變大（頻率降低＝單個缺口變大）。
  chipAmount: clamp(ramp(p.wear, 0, d.chipAmount, d.chipAmount * 2.24), 0, 0.5),
  // 舊字的缺口比新字大，但別放大到內文級數也長出標題那種尺度的blob ——
  // 遠端錨點從 0.4 收到 0.7。缺口變大主要交給邊緣帶去限位，不靠把噪點調粗。
  chipFrequency: clamp(ramp(p.wear, d.chipFrequency * 1.62, d.chipFrequency, d.chipFrequency * 0.7), 0.15, 3),
  chipEdge: d.chipEdge,
  inkFloor: inkFloorOf(p, d.inkFloor),
})

const ink = (p: Press, d: typeof FILTER_DEFAULTS.large): Partial<InkTuning> => ({
  ...common(p, d),
  inkFloor: inkFloorOf(p, d.inkFloor),
  // 字面磨損在大字上是砂眼變多，同樣限在邊緣帶內。
  pinAmount: clamp(ramp(p.wear, 0, d.pinAmount, d.pinAmount * 2.4), 0, 0.4),
  chipEdge: d.chipEdge,
})

/**
 * 成因 → 四級的濾鏡參數。丟給 letterpressCss / filtersMarkup 的 filters 就好。
 */
export const pressTuning = (p: PressInput = {}): FilterTuning => {
  const press = resolvePress(p)
  return {
    small: chip(press, FILTER_DEFAULTS.small),
    text: chip(press, FILTER_DEFAULTS.text),
    heading: chip(press, FILTER_DEFAULTS.heading),
    large: ink(press, FILTER_DEFAULTS.large),
  }
}

/** 紙粗糙的話紙紋本身也該濃一點 —— 那是同一張紙。搭配 --texture 用。 */
export const pressTexture = (p: PressInput = {}) => clamp(ramp(resolvePress(p).roughness, 0.35, 1, 1), 0, 1)
