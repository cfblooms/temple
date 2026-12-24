// 英文字典：src/i18n/en.json（{ 中文: English }，空字串＝還沒翻）。只有英文玩家才會下載這包。
import { makeDictTranslator } from '../i18n.js';
import dict from './en.json';
export default () => makeDictTranslator(dict);
