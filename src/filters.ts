/**
 * 四支墨壓濾鏡。前三支由輕到重分給小字、行文與標題，第四支專給大字。
 *
 *   -s 內文小字（位移小、缺角少）
 *   -t 一般行文
 *   -d 標題與印章（多圓角、彎曲與壓痕）
 *   -x 大字／見本級數（印章式的沾墨不勻）
 *
 * 前三支走的是「挖」：噪點遮罩把零星像素 composite out 掉，做鉛字缺角。
 * 那一招在內文級數看起來是斑駁，但噪點的週期是絕對長度不會跟著字級放大 ——
 * 放到 60px 以上就變成整塊筆畫被剪掉，字會散掉。
 *
 * 所以 -x 走的是「調密度」：低頻噪點映射成一張大多接近 1、偶爾掉到 inkFloor 的
 * 濃淡場，再用 operator="in" 乘進來源的 alpha。筆畫結構完整保留，只是有的地方
 * 吃墨飽、有的地方虛 —— 印章蓋不勻就是這樣。真正挖掉的只有最後那道細砂眼。
 *
 * 挖的位置固定，參數只改深度：門檻跟著參數跑會在跨過噪點峰值時整片消失。
 * 濃淡場一律排在擠墨之後，否則會被邊緣的斜率推回實心。
 *
 * 胖瘦、墨緣與邊實中淡都以微米計，四級共用同一組數值，換字號時不會跳。
 *
 * 每一支的參數都開放調整，見 FilterTuning。
 */

/** 局部核心的寬度：3 約 94 µm，5 約 132 µm。實際的矩陣照螢幕密度算，見 kernelOf。 */
export type BleedKernel = false | 3 | 5

/**
 * 噪點的亂數種子、疊代次數、缺塊邊緣硬度、濾鏡區域留邊。
 *
 * 這些不對外開放：調它們不會讓字更像鉛字，只會讓紋理換一個長相或讓濾鏡被裁掉。
 * 真正值得調的是成因，見 press.ts。
 */
interface Internals {
  grainOctaves: number
  voidOctaves: number
  voidHardness: number
  /** 邊緣帶的內部門檻。.8 剛好切出最外面那一圈，調它只會讓帶變胖或整個消失。 */
  edgeThreshold: number
  seed: number
  voidSeed: number
  /** 濾鏡區域要留多少邊，位移大就要留多一點。 */
  margin: number
  /** 整體彎曲的噪點頻率。要比字身大得多才會是「彎」而不是「抖」。 */
  warpFrequency: number
  warpSeed: number
  /** 壓痕比墨面大出幾個像素。0 為這一級不做壓痕。 */
  pitRadius: number
  /** 墨暈圈自己的噪點頻率。介於纖維與彎曲之間，暈圈才會是一圈起伏而不是毛邊。 */
  squashFrequency: number
  squashSeed: number
}
interface ChipInternals extends Internals {
  chipOctaves: number
  chipSeed: number
  inkOctaves: number
  inkSeed: number
}
interface InkInternals extends Internals {
  inkOctaves: number
  pinOctaves: number
  inkSeed: number
  pinSeed: number
}
type ChipSpec = ChipTuning & ChipInternals
type InkSpec = InkTuning & InkInternals

/** 挖式濾鏡（-s / -t / -d）的參數。 */
export interface ChipTuning {
  /** 紙面起伏的細緻度。數字愈大顆粒愈細。 */
  grainFrequency: number
  /** 邊緣被紙面推開幾個像素。 */
  displace: number
  /**
   * 整條筆畫被推彎幾個像素，0 為不彎。
   *
   * displace 是纖維尺度的高頻抖動，波長只有幾個像素，在大字上看起來是毛邊。
   * 鉛字沒坐平、紙面本身起伏，造成的是另一種尺度的變形：整條筆畫微微不直，
   * 波長跟字身差不多。內文級數上這個尺度大過字本身所以看不見，大字才開。
   */
  warp: number
  /**
   * 墨從字面邊緣往外擠出多少，單位是微米。四級用同一個值 —— 墨膜的厚度跟字級無關，
   * 所以小字相對胖、字腔先滿，是同一個數字自然的結果，不必每級另外調。見 gainPass。
   */
  gain: number
  /** 墨緣有多散，0~2。吸墨的紙高，塗佈紙低；只改邊緣的斜度，不改胖瘦。 */
  feather: number
  /** 筆畫間的積墨，0~1。0 關閉；0.5 是常用濃度，見 poolingPass。小字預設 .25。 */
  pooling: number
  /**
   * 被擠出去的那圈墨，邊緣要比字面本身抖多少像素。只在 gain > 0 時作用。
   *
   * 字面壓到紙的那塊是清楚的，被壓力擠到外圍的墨（squash）才是不規則的 ——
   * 它順著纖維走，哪裡吸得多就往哪裡溢。所以擠出去那圈單獨再位移一次，
   * 再把原本的字身蓋回去：核心不動，只有暈圈在晃。
   */
  squash: number
  /**
   * 邊實中淡的程度，0~1。0 為不作用。
   *
   * 壓力把墨往外擠，筆畫中央的墨膜變薄、邊緣堆起來一圈 —— 印壓過重的字看起來
   * 是「描了邊」的。這是印壓獨有的簽名，墨多不會這樣（墨多是整條均勻地胖）。
   * 中央往內漸漸變淡，沒有明顯的界線；細筆畫沒有「內部」，所以維持實心，不會變雙線。
   */
  rim: number
  /**
   * 壓痕的深度，0~1。0 為不作用。
   *
   * 壓痕本身看不見，看得見的是光打在坑壁上：光從左上來，筆畫左上側的坑壁背光
   * 多一條暗線，右下側受光多一條亮線。坑比墨面大一點（字面有肩，紙也跟著陷），
   * 所以兩條線落在墨外面那圈紙上。純 alpha 疊層，紙是什麼顏色都成立。
   */
  deboss: number
  /** 缺角的尺度。數字愈小，單個缺口愈大。 */
  chipFrequency: number
  /** 缺角深度，0~1。0 為完全不缺。位置固定，只改缺掉多少墨。 */
  chipAmount: number
  /**
   * 把缺角限制在筆畫邊緣多寬的一圈內：false 不限制、3 一像素、5 兩像素。
   *
   * 不限制的話噪點會從筆畫中央挖出洞來，那看起來是墨沾不勻，不是鉛字磨損 ——
   * 金屬的字面是一塊平頂台地，磨損攻擊的是它的邊緣與高度，不會從中間蛀穿。
   */
  chipEdge: BleedKernel
  /** 缺塊的尺度。比 chipFrequency 低一個數量級，洞才大得到能咬斷筆畫。 */
  voidFrequency: number
  /** 缺塊的門檻，0~1。愈高洞愈稀疏；1 為完全不缺。見 voidPass。 */
  voidThreshold: number
  /** 圓角與積墨的核心大小，false 為不做。見 roundFilter。 */
  round: BleedKernel
  /** 圓角與積墨的門檻。.5 接近純圓角，愈低愈偏積墨（整體也會胖一點）。 */
  roundThreshold: number
  /**
   * 最後整體的墨量，0~1。1 是印飽，愈低愈灰。
   *
   * 壓力不足、字面磨低於字身高度，墨都轉印不完全 —— 那先表現成整體發灰，
   * 而不是形狀缺一塊。這道是純粹的 per-pixel alpha 縮放，任何字級都精確。
   */
  fade: number
  /**
   * 字內濃淡的尺度。數字愈小斑塊愈大；要像鉛字沒坐平，波長得跟字身差不多。
   *
   * 這跟 -x 的密度場是同一道，但排在擠墨之後：擠墨的斜率會把灰階
   * 推回實心，先乘等於白做。放在後面就是純粹的 alpha 縮放，任何字級都準。
   * 實印上一顆字一側飽一側虛（「日」上半淡、「鑄」左半飽），就是這一道在做。
   */
  inkFrequency: number
  /** 最淡處還剩多少墨，0~1。1 為完全均勻（不作用）。 */
  inkFloor: number
}

/** 調密度式濾鏡（-x）的參數。 */
export interface InkTuning {
  grainFrequency: number
  displace: number
  /** 整條筆畫被推彎幾個像素。欄位意義同 ChipTuning。 */
  warp: number
  /** 擠墨、墨緣、暈圈抖動。欄位意義同 ChipTuning。 */
  gain: number
  feather: number
  squash: number
  /** 邊實中淡的程度。欄位意義同 ChipTuning。 */
  rim: number
  /** 壓痕的深度。欄位意義同 ChipTuning。 */
  deboss: number
  /** 濃淡斑塊的尺度。數字愈小，斑塊愈大。 */
  inkFrequency: number
  /** 最淡處還剩多少墨，0~1。設 1 就是完全均勻。 */
  inkFloor: number
  /** 細砂眼的頻率。 */
  pinFrequency: number
  /** 砂眼深度，0~1。意義同 ChipTuning.chipAmount。 */
  pinAmount: number
  /** 砂眼限制在邊緣多寬的一圈內。欄位意義同 ChipTuning。 */
  chipEdge: BleedKernel
  /** 缺塊。欄位意義同 ChipTuning。 */
  voidFrequency: number
  voidThreshold: number
  /** 圓角與積墨。欄位意義同 ChipTuning。 */
  round: BleedKernel
  roundThreshold: number
  /** 整體墨量。欄位意義同 ChipTuning。 */
  fade: number
}

export interface FilterTuning {
  /**
   * 全域強度倍率。1 為預設，0 直接輸出原字形。
   * 縮放位移、擠墨、積墨與缺角深度，並把濃淡往均勻拉；圓角、墨緣與 fade 不受影響。
   */
  strength?: number
  /** 內文小字 */
  small?: Partial<ChipTuning>
  /** 一般行文 */
  text?: Partial<ChipTuning>
  /** 標題與印章 */
  heading?: Partial<ChipTuning>
  /** 大字／見本級數 */
  large?: Partial<InkTuning>
}

// 小字要墨暈才讀得出吃墨；大字的缺角與位移本來就看得見，再柔化只會把它糊掉。
// 缺塊門檻 .62 / .63 / .69 / .66，崩角 .16 / .17 / .31 —— 對著實印見本調出來的；
// -d 與 -x 是分別在二號、初號上直接對出來的，-s / -t 是平滑過的一組，兩邊在三號／二號之間有一階。
// gain 與 feather 四級相同：以前每級用不同的脹開、墨暈與拉硬去湊，三號到二號之間同一種墨會突然
// 胖三倍。-s / -t 的位移 .55 → .65 緩升；字內濃淡的波長取字身一半，六號塞不下濃淡，floor 留 1（關）。
// 2026-11 對著日星貳號宋體實印照片與一本舊字書掃描重調過一輪幅度：實印的變異是舊值的兩三倍
// —— 暈圈在視網膜螢幕上看不見、濃淡像一層灰、細筆畫從不斷。細節在各級的註解裡。
const GAIN = 28
const FEATHER = 0.35
const SMALL: ChipSpec = {
  pooling: 0.25,
  grainFrequency: 1.1, displace: 0.55, warp: 0, gain: GAIN, feather: FEATHER, squash: 0.6, rim: 0, deboss: 0, chipFrequency: 1.7, chipAmount: 0.16,
  voidFrequency: 0.35, voidThreshold: 0.59, voidHardness: 40, voidOctaves: 3, voidSeed: 71,
  round: false as BleedKernel, roundThreshold: 0.41,
  chipEdge: 3, fade: 1, inkFrequency: 0.2, inkFloor: 1,
  grainOctaves: 2, chipOctaves: 3, seed: 4, chipSeed: 31, inkOctaves: 2, inkSeed: 23, margin: 14, edgeThreshold: 0.8,
  warpFrequency: 0.03, warpSeed: 3, squashFrequency: 0.14, squashSeed: 37, pitRadius: 0,
}
// 這一級涵蓋 8 到 17pt，只有一支濾鏡，斑塊相對字身的比例會隨字號略變。
const TEXT: ChipSpec = {
  pooling: 0.25,
  grainFrequency: 0.88, displace: 0.65, warp: 0, gain: GAIN, feather: FEATHER, squash: 0.7, rim: 0, deboss: 0, chipFrequency: 1.05, chipAmount: 0.2,
  voidFrequency: 0.35, voidThreshold: 0.6, voidHardness: 40, voidOctaves: 3, voidSeed: 71,
  round: false as BleedKernel, roundThreshold: 0.41,
  chipEdge: 3, fade: 1, inkFrequency: 0.065, inkFloor: 0.58,
  grainOctaves: 3, chipOctaves: 4, seed: 9, chipSeed: 27, inkOctaves: 2, inkSeed: 23, margin: 16, edgeThreshold: 0.8,
  warpFrequency: 0.03, warpSeed: 3, squashFrequency: 0.14, squashSeed: 37, pitRadius: 0,
}
// -d 這組是拿日星鑄字行貳號宋體的實印照片並排、在二號字上調出來的：積墨門檻 .48 接近純圓角
// （變胖歸 gain 管，這裡只圓角）；位移 .65 給輪廓一點紙纖維感。
// 字內濃淡 .07 / .6、單 octave：斑塊尺度貼著筆畫寬，最乾處剩六成墨（照片裡的乾區就是這濃度）。
// 壓痕給 .45 的底：實印卡在正常壓力下就看得出輕微凹痕，不是只有壓過頭才有。
const HEADING: ChipSpec = {
  pooling: 0,
  grainFrequency: 0.6, displace: 0.65, warp: 0.4, gain: GAIN, feather: FEATHER, squash: 0.8, rim: 0, deboss: 0.35, chipFrequency: 0.5, chipAmount: 0.32,
  voidFrequency: 0.35, voidThreshold: 0.645, voidHardness: 40, voidOctaves: 3, voidSeed: 71,
  round: 3 as BleedKernel, roundThreshold: 0.48,
  chipEdge: 5, fade: 1, inkFrequency: 0.08, inkFloor: 0.55,
  grainOctaves: 3, chipOctaves: 4, seed: 13, chipSeed: 19, inkOctaves: 2, inkSeed: 23, margin: 26, edgeThreshold: 0.8,
  warpFrequency: 0.03, warpSeed: 3, squashFrequency: 0.14, squashSeed: 37, pitRadius: 1,
}
// -x 對著實印照片在初號上調過：位移放到 1.2；floor 對齊照片裡「最乾的區域」的濃度。
const LARGE: InkSpec = {
  grainFrequency: 0.34, displace: 1.2, warp: 0.8, gain: GAIN, feather: FEATHER, squash: 0.8, rim: 0, deboss: 0.35, inkFrequency: 0.06, inkFloor: 0.55,
  pinFrequency: 0.55, pinAmount: 1 / 12,
  voidFrequency: 0.35, voidThreshold: 0.63, voidHardness: 40, voidOctaves: 3, voidSeed: 71,
  round: false as BleedKernel, roundThreshold: 0.49,
  chipEdge: 5, fade: 1,
  grainOctaves: 3, inkOctaves: 2, pinOctaves: 2, seed: 7, inkSeed: 23, pinSeed: 47, margin: 12, edgeThreshold: 0.8,
  warpFrequency: 0.02, warpSeed: 3, squashFrequency: 0.14, squashSeed: 37, pitRadius: 1,
}

// 缺角遮罩。門檻固定在噪點的 .525，amount 只改深度（上限 .85，永遠留一點底墨）；
// 門檻跟著 amount 跑的話，滑桿跨過噪點峰值時會整片一起消失。
const wearMask = (input: string, out: string, amount: number) => {
  const depth = +(0.85 * (1 - Math.exp(-4 * Math.max(0, amount)))).toFixed(4)
  return `  <feComponentTransfer in="${input}" result="${out}Shape"><feFuncA type="linear" slope="8" intercept="-4.2"/></feComponentTransfer>
  <feComponentTransfer in="${out}Shape" result="${out}"><feFuncA type="linear" slope="${depth}"/></feComponentTransfer>
`
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

/**
 * 缺塊：一段筆畫明顯變淡、幾乎斷開，但留一點底墨。chipFrequency 那道砂眼的洞只有 1px 左右，
 * 在內文級數是斑駁，但咬不斷任何東西；這一道的頻率低一個數量級，洞才吃得掉筆畫。
 *
 * 門檻直接砍在原始噪點上，不先正規化再取「最亮的百分之幾」。feTurbulence 的輸出
 * 集中在 0.5 附近，拿 0~1 的均勻刻度去取百分比，整個可用範圍會被壓進 0.60~0.62
 * 那一小段 —— 參數從 1/16 調到 1/140 看似動了九倍，實際只移動 0.013，畫面幾乎不變。
 * 所以這裡的 threshold 就是噪點上的絕對位置，斜率只負責把邊緣切硬。
 */
const voidPass = (
  t: { voidFrequency: number; voidThreshold: number; voidHardness: number; voidOctaves: number; voidSeed: number },
  input: string,
  strength: number,
  /**
   * 「內部」遮罩。給了就把洞限制在有內部的地方 —— 一像素寬的髮絲筆畫算不出內部，
   * 所以永遠不會被打斷。物理上也對：鹽粒感是墨沒填進紙的凹谷，那要有面積才顯得出來；
   * 髮絲要嘛印出來要嘛整條不見，不會中間破一個洞。
   */
  interior?: string
) => {
  // 位置固定、strength 只改深度，理由同 wearMask。
  const threshold = clamp01(t.voidThreshold)
  if (threshold >= 1 || strength <= 0) return { markup: '', out: input }
  const k = t.voidHardness
  return {
    markup: `  <feTurbulence type="fractalNoise" baseFrequency="${t.voidFrequency}" numOctaves="${t.voidOctaves}" seed="${t.voidSeed}" result="vn"/>
  <feColorMatrix in="vn" type="luminanceToAlpha" result="vnl"/>
  <feComponentTransfer in="vnl" result="vmShape"><feFuncA type="linear" slope="${k}" intercept="${+(-k * threshold).toFixed(3)}"/></feComponentTransfer>
  <feComponentTransfer in="vmShape" result="vm"><feFuncA type="linear" slope="${+(0.9 * strength / (strength + 0.2)).toFixed(3)}"/></feComponentTransfer>
  ${interior ? `<feComposite in="vm" in2="${interior}" operator="in" result="vmi"/>\n  ` : ''}<feComposite in="${input}" in2="${interior ? 'vmi' : 'vm'}" operator="out" result="voided"/>\n`,
    out: 'voided',
  }
}

/** 一個 CSS 像素是幾微米。 */
const UM_PER_PX = 25400 / 96
/** 擠墨那道模糊的寬度，微米。 */
const SPREAD = 132
/** 壓重時內部往中央變淡的漸層寬度，微米。 */
const TROUGH = 150

/**
 * 高斯核心，寬度給微米，照螢幕密度換成裝置像素。
 *
 * 不用 feGaussianBlur：次像素的 σ 各引擎算出來不一樣（WebKit 走整數寬的 box 近似，
 * Skia 走真高斯），後面一拉斜率誤差就放大。feConvolveMatrix 的係數寫死，沒有近似的餘地。
 *
 * 它的取樣落在裝置像素上，所以矩陣要自己照密度換 —— 寫死 3×3 的話，同一種墨在 1x 螢幕上
 * 會比 3x 胖三成。floor 給需要至少一像素寬才成立的用途（邊緣帶）。
 */
const kernelOf = (um: number, density: number, floor = 0) => {
  const sigma = Math.max(floor, (um / UM_PER_PX) * density, 0.3)
  const half = Math.min(3, Math.max(1, Math.ceil(2 * sigma)))
  const at = Array.from({ length: half * 2 + 1 }, (_, i) => Math.exp(-((i - half) ** 2) / (2 * sigma * sigma)))
  const matrix = at.flatMap((y) => at.map((x) => Math.round(x * y * 1000)))
  return { order: half * 2 + 1, matrix: matrix.join(' '), divisor: matrix.reduce((a, b) => a + b, 0), sigma }
}
const WIDTH = { 3: 94, 5: 132 } as const

const convolve = (input: string, k: ReturnType<typeof kernelOf>, out: string) =>
  `  <feConvolveMatrix in="${input}" order="${k.order}" kernelMatrix="${k.matrix}" divisor="${k.divisor}" edgeMode="none" result="${out}"/>\n`

/** 標準常態的累積分布，Abramowitz–Stegun 7.1.26。 */
const normalCdf = (z: number) => {
  const x = Math.abs(z) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * x)
  const erf = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x)
  return z < 0 ? (1 - erf) / 2 : (1 + erf) / 2
}

/**
 * 擠墨。模糊之後在「離邊緣 gain 微米」那條等高線上切。
 *
 * 以前是把模糊的外圈用高對比全推成實心，墨一多每側就胖四分之一毫米，三號以下整個字糊死。
 * 改成移動等高線有三件事是自然跟著來的：直邊正好胖 gain 微米；髮絲的模糊峰值低，幾乎不胖
 * （它本來就沒有那麼多墨可以擠）；窄縫兩側的墨疊加，比外緣先滿。
 *
 * 原字身最後蓋回去，所以不會有筆畫被門檻切掉。
 */
const gainPass = (
  t: { gain: number; feather: number; squash: number; squashFrequency: number; squashSeed: number },
  input: string,
  strength: number,
  density: number,
  out: string
) => {
  const gain = t.gain * strength
  if (gain <= 0) return { markup: '', out: input }
  const k = kernelOf(SPREAD, density)
  const level = normalCdf(-gain / SPREAD)
  // 直邊剛好一個裝置像素寬的斜率，再照 feather 放軟；下限保證字外全透明處仍是 0。
  const slope = Math.max((2.5 * k.sigma) / (1 + t.feather), 0.5 / level)
  const scale = t.squash * strength
  const wobble =
    scale > 0
      ? `  <feTurbulence type="fractalNoise" baseFrequency="${t.squashFrequency}" numOctaves="2" seed="${t.squashSeed}" result="sq"/>
  <feDisplacementMap in="spread" in2="sq" scale="${+scale.toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="squashed"/>\n`
      : ''
  return {
    markup: `${convolve(input, k, 'b')}  <feComponentTransfer in="b" result="spread"><feFuncA type="linear" slope="${+slope.toFixed(3)}" intercept="${+(0.5 - slope * level).toFixed(4)}"/></feComponentTransfer>
${wobble}  <feComposite in="${input}" in2="${scale > 0 ? 'squashed' : 'spread'}" operator="over" result="${out}"/>\n`,
    out,
  }
}

/**
 * 圓角與積墨。鉛字的字面是銳利的金屬，但印出來不是 —— 起收筆沒有尖角，
 * 而橫筆起頭那類筆畫交會處會看得到積墨。這兩件事其實是同一個運算：
 * 模糊之後在中值附近砍門檻。凸角周圍的墨少，模糊後掉到門檻下就被削圓；
 * 凹角周圍的墨多，模糊後高過門檻就被填起來。
 *
 * 門檻 .5 大致保持面積（純圓角），往下走就偏積墨。排在整條鏈路最前面：
 * 墨轉印的當下字形就已經圓了，之後才被紙面推歪、才被磨損咬掉。
 *
 * 圓的半徑是絕對長度（核心大小決定），所以字級愈小佔比愈大 —— 這一點決定了誰能開。
 *
 * -s 與 -t 預設關掉。明體的橫畫在五號、六號上是次像素的：假設反鋸齒後是 0.6 的一列
 * 加上下各 0.2，3×3 卷積後峰值只剩 (4×.6 + 4×.2 + 4×.2)/16 = 0.25，低於門檻 .42，
 * 整條橫畫在進入後面所有濾鏡之前就被切掉了。看起來像缺損變多，其實是先被削掉一截，
 * 剩下的殘骸再去吃缺角與缺塊。實心一像素的筆畫則是 (2+4+2)/16 = .5，過得了門檻 ——
 * 所以大字沒事，在 probe 上調出來的 .42 換到內文級數就是災難。
 *
 * 要在內文級數也吃圓角的話，門檻得壓到 .2 上下才留得住次像素的橫畫，但那時整體會胖
 * 一大圈，就不叫圓角叫積墨了。-x 一樣關掉，理由相反：初號 42pt 上的一像素看不出來。
 *
 * 門檻乘上這顆字自己的濃度（roundTone）：墨沾得少的字是半透明的，用固定門檻會整顆被切掉。
 */
const roundFilter = (t: { round: BleedKernel; roundThreshold: number }, density: number, out: string) => {
  if (!t.round) return { markup: '', out: 'SourceGraphic' }
  const K = 60
  return {
    markup: `${convolve('SourceGraphic', kernelOf(WIDTH[t.round], density), 'rb')}  <feMorphology in="SourceGraphic" operator="dilate" radius="1" result="roundTone"/>
  <feComposite in="rb" in2="roundTone" operator="arithmetic" k1="0" k2="${K}" k3="${+(-K * t.roundThreshold).toFixed(2)}" k4="0" result="roundMask"/>
  <feComposite in="roundTone" in2="roundMask" operator="in" result="${out}"/>\n`,
    out,
  }
}

/**
 * 邊緣帶。把一個遮罩限制在筆畫最外面那一圈之內。
 *
 * 做法跟 roundFilter 同源：固定核心卷積一次，再用高門檻切出「內部」——
 * 鄰域幾乎全是墨的才算內部。原圖減掉內部，剩下的就是一圈邊緣。
 * 直邊上算得出來剛好是最外面一像素（3×3 的話中心值 .75 < .8 被切掉，
 * 往內一格是 1 留下來），5×5 則是兩像素。
 *
 * 為什麼要這一道：噪點直接對整個字身做 operator="out" 的話，洞會從筆畫中央
 * 冒出來，那是墨沾不勻的樣子。金屬的字面是一塊平頂台地，磨損攻擊的是它的
 * 邊緣與高度 —— 崩角發生在邊上，不會從中間蛀穿。
 */
const edgeBand = (t: { chipEdge: BleedKernel; edgeThreshold: number }, input: string, density: number) => {
  if (!t.chipEdge) return { markup: '', out: '' }
  const K = 60
  return {
    markup: `${convolve(input, kernelOf(WIDTH[t.chipEdge], density, 0.6), 'eb')}  <feComponentTransfer in="eb" result="einner"><feFuncA type="linear" slope="${K}" intercept="${+(-K * t.edgeThreshold).toFixed(2)}"/></feComponentTransfer>
  <feComposite in="${input}" in2="einner" operator="out" result="eband"/>\n`,
    out: 'eband',
  }
}

/**
 * 邊實中淡。離邊緣愈遠愈淡，漸層而不是一刀切 —— 硬邊的內部遮罩會變成雙線描邊的空心字。
 * 遮罩取字面本身（rough），不取擠完墨的形狀：墨是從字面底下被推走的。
 */
const rimPass = (rim: number, shape: string, input: string, density: number, out: string) => {
  if (rim <= 0) return { markup: '', out: input }
  // 模糊值 .75 以下（離邊緣約 0.1 mm 內、或筆畫本身太細）完全不動。
  const slope = 4 * Math.min(1, rim)
  return {
    markup: `${convolve(shape, kernelOf(TROUGH, density), 'deep')}  <feComponentTransfer in="deep" result="trough"><feFuncA type="linear" slope="${+slope.toFixed(3)}" intercept="${+(-0.75 * slope).toFixed(3)}"/></feComponentTransfer>
  <feComposite in="${input}" in2="trough" operator="out" result="${out}"/>\n`,
    out,
  }
}

/** 整體墨量。壓力不足或字面磨低都是墨轉印不完全，先發灰才缺形狀。 */
const fadePass = (fade: number, input: string, out: string) =>
  fade >= 1
    ? { markup: '', out: input }
    : {
        markup: `  <feComponentTransfer in="${input}" result="${out}"><feFuncA type="linear" slope="${+fade.toFixed(3)}"/></feComponentTransfer>\n`,
        out,
      }

/** 紙面高低的尺度，跟字級無關。 */
const TOOTH = 0.55

/**
 * 濃淡場。乾斑不是一層平滑的灰：薄墨只沾到紙的高處，低處漏白，所以近看是顆粒。
 *
 * 低頻噪點只決定「哪裡乾」，再加上一張細噪點（紙面的高低）過門檻：墨夠的地方門檻
 * 壓不下去，維持全黑；愈乾漏白愈密。floor 是漏白處剩下的墨，不是整片的濃度。
 */
const densityMask = (
  t: { inkFrequency: number; inkOctaves: number; inkSeed: number },
  floor: number,
  out: string
) => {
  const K = 3.2
  // 顆粒只占一部分面積，漏白處要比 floor 再淡一點，整體墨量才跟得上 floor。
  const thin = +(1 - 1.35 * (1 - floor)).toFixed(3)
  return `  <feTurbulence type="fractalNoise" baseFrequency="${t.inkFrequency}" numOctaves="${t.inkOctaves}" seed="${t.inkSeed}" result="${out}N"/>
  <feColorMatrix in="${out}N" type="luminanceToAlpha" result="${out}L"/>
  <feComponentTransfer in="${out}L" result="${out}S"><feFuncA type="linear" slope="${K}" intercept="${+(0.5 - 0.5 * K).toFixed(3)}"/></feComponentTransfer>
  <feTurbulence type="fractalNoise" baseFrequency="${TOOTH}" numOctaves="2" seed="${t.inkSeed + 8}" result="${out}T"/>
  <feColorMatrix in="${out}T" type="luminanceToAlpha" result="${out}G"/>
  <feComposite in="${out}S" in2="${out}G" operator="arithmetic" k2="1.6" k3="5" k4="-1.6" result="${out}C"/>
  <feComponentTransfer in="${out}C" result="${out}"><feFuncA type="table" tableValues="${Math.max(0, thin)} 1"/></feComponentTransfer>
`
}

/**
 * 字內濃淡。低頻噪點映射成一張大多接近 1、偶爾掉到 floor 的濃淡場，乘進 alpha。
 * 跟 -x 的密度場同一張表，一樣排在擠墨之後 —— 見 ChipTuning.inkFrequency。
 */
const inkPass = (
  t: { inkFrequency: number; inkFloor: number; inkOctaves: number; inkSeed: number },
  input: string,
  strength: number,
  out: string
) => {
  const floor = clamp01(1 - (1 - t.inkFloor) * strength)
  if (floor >= 1) return { markup: '', out: input }
  return {
    markup: `${densityMask(t, floor, 'cinkmask')}  <feComposite in="${input}" in2="cinkmask" operator="in" result="${out}"/>\n`,
    out,
  }
}

/**
 * 壓痕。用位移差取坑壁，不用打光濾鏡。
 *
 * 坑的範圍是字身脹開 pitRadius；往右下平移一像素之後沒被蓋到的那圈是左上壁
 * （背光，暗），反向平移剩下的那圈是右下壁（受光，亮）。兩條帶都挖掉墨本身，
 * 只留在紙上。每一步都是整數位移與布林合成，兩個引擎逐像素相同 ——
 * feDiffuseLighting 要先模糊高度圖，又會回到次像素模糊不一致的老問題。
 *
 * 坑的形狀取 rough（彎過、被纖維推過、還沒脹開的字身）：壓痕跟著鉛字走，
 * 不跟著擠出去的墨走。白紙上亮線會消失只剩暗線，那也對，白紙上本來就只看得到影子。
 */
const debossPass = (
  t: { deboss: number; pitRadius: number },
  shape: string,
  ink: string,
  strength: number,
  density: number,
  out: string
) => {
  const depth = Math.min(1, t.deboss * strength)
  if (depth <= 0 || t.pitRadius <= 0) return { markup: '', out: ink }
  const shade = +(0.16 * depth).toFixed(3)
  // 亮線壓得比暗線低很多：紙不是純白，亮線一明顯就跟暗線湊成浮雕邊。
  const light = +(0.1 * depth).toFixed(3)
  // 坑壁不是一條硬線，紙是被慢慢壓下去的，所以柔化一道。
  // 上色不用 feFlood + feComposite in：Chrome 把濾鏡套在 HTML 元素上時會把低 flood-opacity
  // 畫成實心，暗線亮線變成浮雕邊（同一支濾鏡在 SVG 圖檔裡是對的）。feColorMatrix 直接把
  // 牆帶的 alpha 乘成目標濃度並填色，兩條路徑結果相同。
  const soften = (input: string, out: string) => convolve(input, kernelOf(WIDTH[3], density), out)
  return {
    markup: `  <feMorphology in="${shape}" operator="dilate" radius="${t.pitRadius}" result="pit"/>
  <feOffset in="pit" dx="1" dy="1" result="pitSE"/>
  <feComposite in="pit" in2="pitSE" operator="out" result="wallNW"/>
  <feComposite in="wallNW" in2="${ink}" operator="out" result="wallNWp"/>
${soften('wallNWp', 'wallNWs')}  <feColorMatrix in="wallNWs" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${shade} 0" result="shade"/>
  <feOffset in="pit" dx="-1" dy="-1" result="pitNW"/>
  <feComposite in="pit" in2="pitNW" operator="out" result="wallSE"/>
  <feComposite in="wallSE" in2="${ink}" operator="out" result="wallSEp"/>
${soften('wallSEp', 'wallSEs')}  <feColorMatrix in="wallSEs" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${light} 0" result="light"/>
  <feMerge result="${out}"><feMergeNode in="shade"/><feMergeNode in="light"/><feMergeNode in="${ink}"/></feMerge>\n`,
    out,
  }
}

/**
 * 整體彎曲。一張頻率極低的噪點當位移圖，整條筆畫跟著微微彎。
 *
 * 跟 fib 那道是同一個 primitive，差在尺度：fib 的波長幾個像素，是纖維把邊緣
 * 推歪；這道的波長幾十個像素，是鉛字沒坐平或紙面起伏，把整條筆畫推彎。
 * 兩者疊起來才像 —— 只有高頻是毛邊，只有低頻是字型做壞了。
 * 排在 fib 之前：先是版面歪，然後才是紙面在邊緣上作用。
 */
const warpPass = (
  t: { warp: number; warpFrequency: number; warpSeed: number },
  input: string,
  strength: number
) => {
  const scale = t.warp * strength
  if (scale <= 0) return { markup: '', out: input }
  return {
    markup: `  <feTurbulence type="fractalNoise" baseFrequency="${t.warpFrequency}" numOctaves="1" seed="${t.warpSeed}" result="wp"/>
  <feDisplacementMap in="${input}" in2="wp" scale="${+scale.toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="warped"/>\n`,
    out: 'warped',
  }
}

/**
 * 筆畫間積墨，跟擠墨分開做。卷積讓相鄰筆畫的墨相加，只有兩側都有墨的縫才過得了門檻，外緣不動；
 * 原字身 over 在上面，所以不像 roundFilter 那樣會用門檻切掉髮絲。
 * 排在擠墨之後、濃淡之前：填縫也一起承受缺墨。
 */
const poolingPass = (amount: number, input: string, density: number) => {
  if (amount <= 0) return { markup: '', out: input }
  // 常用的 .7 濃度放在控制值正中央，兩側仍連續到 0 / 1。
  const control = clamp01(amount)
  const opacity = control <= 0.5 ? control * 1.4 : 0.7 + (control - 0.5) * 0.6
  return {
    markup: `${convolve(input, kernelOf(WIDTH[3], density), 'poolBlur')}  <feComponentTransfer in="poolBlur" result="poolDense"><feFuncA type="linear" slope="3" intercept="-1"/></feComponentTransfer>
  <feComponentTransfer in="poolDense" result="poolInk"><feFuncA type="linear" slope="${+opacity.toFixed(4)}"/></feComponentTransfer>
  <feComposite in="${input}" in2="poolInk" operator="over" result="pooled"/>\n`,
    out: 'pooled',
  }
}

const chipFilter = (id: string, t: ChipSpec, strength: number, density: number) => {
  const size = 100 + t.margin * 2
  const shaped = roundFilter(t, density, 'shaped')
  const warped = warpPass(t, shaped.out, strength)
  const band = edgeBand(t, 'rough', density)
  // einner 由 edgeBand 產生，順序上排在 gap 前面，所以拿得到。
  const gap = voidPass(t, 'chipped', strength, band.out ? 'einner' : undefined)
  const gained = gainPass(t, gap.out, strength, density, 'hard')
  const pooled = poolingPass(t.pooling * strength, gained.out, density)
  const inked = inkPass(t, pooled.out, strength, 'inked')
  const rim = rimPass(t.rim, 'rough', inked.out, density, 'rimmed')
  const fade = fadePass(t.fade, rim.out, 'faded')
  const deboss = debossPass(t, 'rough', fade.out, strength, density, 'pressed')
  return `
<filter id="${id}" x="-${t.margin}%" y="-${t.margin}%" width="${size}%" height="${size}%" color-interpolation-filters="sRGB">
${shaped.markup}${warped.markup}  <feTurbulence type="fractalNoise" baseFrequency="${t.grainFrequency}" numOctaves="${t.grainOctaves}" seed="${t.seed}" result="fib"/>
  <feDisplacementMap in="${warped.out}" in2="fib" scale="${+(t.displace * strength).toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
  <feTurbulence type="fractalNoise" baseFrequency="${t.chipFrequency}" numOctaves="${t.chipOctaves}" seed="${t.chipSeed}" result="mot"/>
  <feColorMatrix in="mot" type="luminanceToAlpha" result="motl"/>
${wearMask('motl', 'chip', t.chipAmount * strength)}${band.markup}${band.out ? `  <feComposite in="chip" in2="${band.out}" operator="in" result="chipRim"/>\n` : ''}  <feComposite in="rough" in2="${band.out ? 'chipRim' : 'chip'}" operator="out" result="chipped"/>
${gap.markup}${gained.markup}${pooled.markup}${inked.markup}${rim.markup}${fade.markup}${deboss.markup}</filter>`
}

const inkFilter = (id: string, t: InkSpec, strength: number, density: number) => {
  const size = 100 + t.margin * 2
  const shaped = roundFilter(t, density, 'shaped')
  const warped = warpPass(t, shaped.out, strength)
  // 砂眼也限在邊緣：新字的砂眼是鑄造缺陷（會在面上），但 wear 拉高時多出來的
  // 是磨損，那發生在邊上。兩者共用一道遮罩，取磨損那個位置比較不會像髒點。
  const band = edgeBand(t, 'rough', density)
  const gap = voidPass(t, 'chipped', strength, band.out ? 'einner' : undefined)
  const gained = gainPass(t, gap.out, strength, density, 'hard')
  const inked = inkPass(t, gained.out, strength, 'inked')
  const rim = rimPass(t.rim, 'rough', inked.out, density, 'rimmed')
  const fade = fadePass(t.fade, rim.out, 'faded')
  const deboss = debossPass(t, 'rough', fade.out, strength, density, 'pressed')
  return `
<filter id="${id}" x="-${t.margin}%" y="-${t.margin}%" width="${size}%" height="${size}%" color-interpolation-filters="sRGB">
${shaped.markup}${warped.markup}  <feTurbulence type="fractalNoise" baseFrequency="${t.grainFrequency}" numOctaves="${t.grainOctaves}" seed="${t.seed}" result="fib"/>
  <feDisplacementMap in="${warped.out}" in2="fib" scale="${+(t.displace * strength).toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
  <feTurbulence type="fractalNoise" baseFrequency="${t.pinFrequency}" numOctaves="${t.pinOctaves}" seed="${t.pinSeed}" result="pin"/>
  <feColorMatrix in="pin" type="luminanceToAlpha" result="pinl"/>
${wearMask('pinl', 'pinmask', t.pinAmount * strength)}${band.markup}${band.out ? `  <feComposite in="pinmask" in2="${band.out}" operator="in" result="pinRim"/>\n` : ''}  <feComposite in="rough" in2="${band.out ? 'pinRim' : 'pinmask'}" operator="out" result="chipped"/>
${gap.markup}${gained.markup}${inked.markup}${rim.markup}${fade.markup}${deboss.markup}</filter>`
}

/**
 * 預先調好的幾種狀態。靜態發布時 CSS 檔調不動濾鏡（那是 SVG 不是變數），
 * 所以與其開一堆參數，不如直接附幾套換 class 就能切。
 *
 * 命名照的是實體的失敗模式：墨太多會糊胖，墨太少會斷，字太舊會崩角。
 */
export const FILTER_VARIANTS = {
  /** 新字新墨，幾乎不破。小字級的內文或介面用。 */
  clean: { strength: 0.35 },
  /**
   * 吃墨：滾筒上墨太多，筆畫胖一圈、小字的字腔開始填滿，但不太破。
   */
  inky: {
    small: { gain: 80, pooling: 0.45, chipAmount: 0.04, voidThreshold: 0.9 },
    text: { gain: 80, pooling: 0.45, chipAmount: 0.04, voidThreshold: 0.9 },
    heading: { gain: 80, chipAmount: 0.08, voidThreshold: 0.92 },
    large: { gain: 80, inkFloor: 0.78, pinAmount: 0.02, voidThreshold: 0.92 },
  },
} satisfies Record<string, FilterTuning>

export type VariantName = keyof typeof FILTER_VARIANTS

/** CSS 那邊要照這份產 class，兩邊名字必須同源，否則會出現指向不存在濾鏡的 class。 */
export const VARIANT_NAMES = Object.keys(FILTER_VARIANTS) as VariantName[]

const oneSet = (idPrefix: string, tuning: FilterTuning, density: number) => {
  const strength = Math.max(0, tuning.strength ?? 1)
  // 0 是原字形。空的 <filter> 不合法，放一道無位移的 feOffset 當恆等。
  if (strength === 0) {
    return ['s', 't', 'd', 'x']
      .map((tier) => `<filter id="${idPrefix}-${tier}"><feOffset in="SourceGraphic" dx="0" dy="0"/></filter>`)
      .join('\n')
  }
  return [
    chipFilter(`${idPrefix}-s`, { ...SMALL, ...tuning.small }, strength, density),
    chipFilter(`${idPrefix}-t`, { ...TEXT, ...tuning.text }, strength, density),
    chipFilter(`${idPrefix}-d`, { ...HEADING, ...tuning.heading }, strength, density),
    inkFilter(`${idPrefix}-x`, { ...LARGE, ...tuning.large }, strength, density),
  ].join('\n')
}

/**
 * 產生濾鏡的 SVG 字串。純函式，沒有任何框架成分；React 版把它塞進 <svg> 就好。
 *
 * variants 打開才會多產那三套。務必跟 letterpressCss 的同名選項一致 ——
 * CSS 給了 class 而 SVG 沒給濾鏡的話，`filter: url(#不存在)` 會讓元素整個不渲染，
 * 不是靜默忽略。
 *
 * density 是輸出的像素密度（devicePixelRatio，存圖時是輸出倍率）。卷積核心照它換算，
 * 同一種墨在不同螢幕上才一樣胖。靜態檔與 SSR 不知道螢幕，用 2。
 */
export const filtersMarkup = (idPrefix = 'lp', tuning: FilterTuning = {}, variants = false, density = 2) => {
  const sets = [oneSet(idPrefix, tuning, density)]
  if (variants) {
    for (const [name, v] of Object.entries(FILTER_VARIANTS)) {
      sets.push(oneSet(`${idPrefix}-${name}`, { ...tuning, ...v }, density))
    }
  }
  return sets.join('\n')
}

export const FILTER_DEFAULTS = { small: SMALL, text: TEXT, heading: HEADING, large: LARGE } as const
