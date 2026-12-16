// 角色清單：Sheara 用 Gemini 生成的迪士尼風人偶（臉部頭像 + 綠幕跪拜去背）
const faces = import.meta.glob('./assets/chars/*-face.webp', { eager: true, import: 'default' });
const kneels = import.meta.glob('./assets/chars/*-kneel.webp', { eager: true, import: 'default' });
// 閉眼祈禱版（同樣跪姿、閉眼微笑）：有圖的角色在上香、拜拜時會換上；目前先有墨鏡女孩
const prays = import.meta.glob('./assets/chars/*-pray.webp', { eager: true, import: 'default' });
// 正面大頭去背版（頭＋一點點肩膀、透明背景）：辦桌坐在桌子後面用；還沒有圖的角色用圓框正面頭像
const heads = import.meta.glob('./assets/chars/*-head.webp', { eager: true, import: 'default' });

// 動作姿勢（上香 incense、擲筊 jiao、搖籤 qian）：有圖的角色動作時換上，沒有就維持跪姿
const poseImgs = import.meta.glob('./assets/chars/*-{incense,jiao,qian}.webp', { eager: true, import: 'default' });
const poseOf = (id) => Object.fromEntries(['incense', 'jiao', 'qian'].map((k) => [k, poseImgs[`./assets/chars/${id}-${k}.webp`]]).filter(([, v]) => v));

const LIST = [
  ['dad', '爸爸'], ['mom', '媽媽'], ['agong', '阿公'], ['ama', '阿嬤'],
  ['kid', '國小生', 0.78], ['junior', '國中生', 0.86], ['senior', '高中生', 0.94], ['student', '女大生'],
  ['hoodie', '帽T男孩'], ['shorthair', '皮衣女孩'], ['guitar', '吉他女孩'], ['shades', '墨鏡女孩'], ['glam', '辣妹'],
  ['engineer', '工程師'], ['finance', '金融菁英'], ['lawyer', '律師'], ['driver', '司機大哥'],
  ['pilgrim', '進香團大叔'], ['pilgrim2', '進香阿伯'], ['bajiu', '8+9'], ['taimei', '小太妹'],
  ['miaokou', '廟口少年'], ['farmer', '農夫阿伯'], ['worker', '工地大哥'], ['councilor', '議員'],
  ['boss', '大老闆'], ['mama', '孕媽咪', 0.92],
];

// 左右翻轉會穿幫的角色（衣服、帽子有字，或道具翻了意思會反）：殿裡當路人時只用原本方向
const NOFLIP = new Set(['pilgrim', 'finance']);

export const CHARS = LIST.map(([id, name, scale = 1]) => ({
  id, name, scale, flip: !NOFLIP.has(id),
  face: faces[`./assets/chars/${id}-face.webp`],
  kneel: kneels[`./assets/chars/${id}-kneel.webp`],
  pray: prays[`./assets/chars/${id}-pray.webp`],
  head: heads[`./assets/chars/${id}-head.webp`],
  poses: poseOf(id),
}));
export const DEFAULT_CHAR = 'shades';
export const charById = (id) => CHARS.find((c) => c.id === id) || CHARS.find((c) => c.id === DEFAULT_CHAR);
// 殿裡跪拜人偶的大小（場景座標，跪墊在 y=536）；比原本 120×130 大一成，手機上看得比較清楚
export const AV_W = 132, AV_H = 143;
