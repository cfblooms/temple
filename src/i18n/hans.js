// 簡體：繁體 → 簡體（字詞轉換，不是逐字對照：「後」→「后」、「頭髮」→「头发」這類同形異義字會依詞判斷）。
// 只有簡體玩家才會下載這包。
import * as OpenCC from 'opencc-js/t2cn';

export default () => {
  // 簡體專用字的字型補包（只有簡體玩家會載入，見 scripts/build-fonts-hans.py）
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/fonts/hans/fonts.css'; document.head.append(l);
  const conv = OpenCC.Converter({ from: 'tw', to: 'cn' }); // tw：先把台灣慣用字（裡/裏、著/着等）正規化再轉簡
  return (s) => conv(s);
};
