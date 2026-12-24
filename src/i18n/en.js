// 英文字典：src/i18n/en.json（{ 中文: English }，空字串＝還沒翻）。只有英文玩家才會下載這包。
// 籤詩的詩句（poems.json）不直接換成英文，而是「中文原詩＋英文意譯」並排（見 i18n.js 的 BI 標記）。
import { makeDictTranslator, BI } from '../i18n.js';
import dict from './en.json';
import poems from './poems.json';

export default () => {
  const d = { ...dict };
  for (const k of poems) if (d[k]) d[k] = BI + d[k];
  return makeDictTranslator(d);
};
