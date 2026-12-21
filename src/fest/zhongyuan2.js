// 普渡（七月十五）前加一關：七月禁忌快問快答（隨機出現），由可愛的好兄弟主持
import { art, hasArt, artUrl, clamp, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';
import { sorter } from '../mini/recipes.js';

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
  // 好兄弟一張一張丟習俗牌過來，你把牌往右滑（可以／對）或往左滑（不可以／不對）；判斷錯的，最後好兄弟會一條一條解釋。
  const qs = shuffle(Q).slice(0, 4);
  const ghost = pick(['a', 'b', 'c']);
  const room = hasArt('bg-zhongyuan') ? `<image href="${artUrl('bg-zhongyuan')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : backdrop('zhongyuan', { wall: ['#2A2A40', '#4A4A60'], table: 480, extra: '' });
  st.set(`${room}<g transform="translate(180 210)"><circle r="90" fill="#FFF" opacity=".12"/>${art('zy-ghost-' + ghost, 130, 130, '<text y="20" text-anchor="middle" font-size="72">👻</text>')}</g>`);
  st.say('可愛的好兄弟丟來幾張<b>七月習俗牌</b>：是真的習俗，往右滑；不用在意，往左滑。', 'temple');
  sorter(st, o, {
    cy: 400, left: '不用在意', right: '真的習俗',
    cards: qs.map(([q, a2, explain]) => ({ svg: '', label: q, explain, dir: a2 ? 'R' : 'L', hint: '再想一想，是另一邊' })),
  }, (r) => {
    st.floatText(r.miss ? `判斷錯 ${r.miss} 次` : '全對！', 180, 300, r.miss ? '#FFB0A0' : '#FFE29A'); st.sfx.chime?.();
    // 只解釋玩家真的答錯的牌；原本固定取前兩題，會讓說明和錯題對不上。
    const wrong = r.wrong || [], wrongLabels = [...new Set(wrong.map((x) => x.label))];
    const why = wrong.filter((x, i, a) => a.findIndex((y) => y.label === x.label) === i).map((x) => `${x.label}：${x.explain || ''}`).join(' ');
    const quiz = { y: new Date().getFullYear(), right: qs.length - wrongLabels.length, miss: r.miss, wrong: wrongLabels };
    o.state.zyQuiz = [...(o.state.zyQuiz || []), quiz].slice(-20); o.save?.();
    st.say(`${r.miss ? '有幾張判斷錯了，沒關係。' : '全部答對！'}${why || '這次習俗牌都答對了，恭喜你完成七月習俗冊。'}`, 'temple');
    st.later(3200, next);
  });
}
