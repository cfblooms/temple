// 普渡（七月十五）前加一關：七月禁忌快問快答（隨機出現），由可愛的好兄弟主持
import { art, hasArt, artUrl, clamp, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// [題目, 答案(true=可以/對), 解釋]
const Q = [
  ['半夜在外面大聲叫別人的名字，可以嗎？', false, '傳說會被好兄弟記住，晚上別亂叫名字。'],
  ['七月拜拜，供品要擺整齊、點香對天拜？', true, '拜拜要有禮貌，不用怕，對好兄弟客客氣氣就好。'],
  ['在河邊、海邊，七月最好少下水？', true, '農曆七月水邊要特別小心，注意安全最重要。'],
  ['別人普渡的供品，可以隨便拿來吃？', false, '普渡的供品要等拜完、香燒完再吃，不要亂拿。'],
  ['七月晚上看到地上的紙錢，可以踩上去？', false, '地上的紙錢是給好兄弟的，繞開走比較有禮貌。'],
  ['普渡拜好兄弟，可以用有禮貌的語氣說「請慢用」？', true, '客客氣氣請他們吃飽，就是普渡的心意。'],
  ['七月晚上不要隨便拍人的肩膀？', true, '傳說肩膀有「火」，拍了怕滅掉；其實也是怕嚇到人。'],
  ['七月要搬家、結婚，大家都說最好避開？', true, '農曆七月是「鬼月」，習慣上辦喜事、搬家會挑別的月份。'],
  ['七月半夜吹口哨，是好主意嗎？', false, '傳說口哨會招來好兄弟，晚上安靜點比較好。'],
  ['普渡結束後，把點完的香和紙錢好好收乾淨？', true, '愛護環境也是對神明和好兄弟的尊重。'],
];
export function tabooQuiz(st, o, next) {
  const qs = shuffle(Q).slice(0, 3); let i = 0, ok = 0;
  const ghost = () => pick(['a', 'b', 'c']);
  const room = () => (hasArt('bg-zhongyuan') ? `<image href="${artUrl('bg-zhongyuan')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : backdrop('zhongyuan', { wall: ['#2A2A40', '#4A4A60'], table: 480, extra: '' }));
  st.progress(0, 3);
  const round = () => {
    const [q, a, why] = qs[i];
    st.set(`${room()}<g transform="translate(180 250)"><circle r="90" fill="#FFF" opacity=".12"/>${art('zy-ghost-' + ghost(), 140, 140, '<text y="20" text-anchor="middle" font-size="80">👻</text>')}</g>
      <g transform="translate(180 120)"><rect x="-150" y="-36" width="300" height="72" rx="14" fill="#FFF8E8" stroke="#8A7A9A" stroke-width="2"/><text y="-8" text-anchor="middle" class="fest-small" fill="#3A2A4A">${[...q].slice(0, 16).join('')}</text><text y="14" text-anchor="middle" class="fest-small" fill="#3A2A4A">${[...q].slice(16).join('')}</text></g>
      <text id="tip" x="180" y="610" text-anchor="middle" class="fest-tip">第 ${i + 1} 題 / 共 3 題</text>`);
    st.say('七月普渡前，可愛的好兄弟來考你<b>七月禁忌</b>：這是真的習俗還是不用在意？選「可以／對」或「不可以／不對」。', 'temple');
    st.buttons([{ label: '可以／對', on: () => pick1(true) }, { label: '不可以／不對', on: () => pick1(false) }]);
    function pick1(x) {
      st.buttons([]); if (x === a) { ok++; st.sfx.chime?.(); st.floatText('答對了！', 180, 200, '#FFE29A'); } else { st.sfx.pop(); st.floatText('不太對', 180, 200, '#FFB0A0'); }
      st.say(`${x === a ? '答對了！' : '不太對喔。'}${why}`, 'temple'); st.progress(i + 1, 3);
      st.later(2600, () => { if (++i < 3) round(); else next(); });
    }
  };
  round();
}
