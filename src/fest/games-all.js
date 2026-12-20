// 全部節慶小遊戲（約 700KB 程式）：不放在第一包，打開印章冊或開始玩的時候才載入
import { GAMES as G1 } from './games-1.js';
import { GAMES as G2 } from './games-2.js';
import { GAMES as G3 } from './games-3.js';
import { GAMES as GW } from './weiya.js';
import { GAMES as GFP } from './games-fengpao.js';
import { mazu as raojing } from './raojing.js';
import { GAMES as G4 } from './games-4.js';
import { GAMES as GZ } from './zhongyuan.js';

export const GAMES = { ...G1, ...G2, ...G3, ...GW, ...GFP, mazu: raojing, ...G4, ...GZ }; // 媽祖生改成完整的小遶境
