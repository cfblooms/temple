// 香客圖鑑：跟殿裡的香客聊天，認識他們的小故事。聊 1／3／6 次各解一段，第 6 次送小禮物；全部認識有稱號。
// 存檔：state.regs = { 角色id: 聊天次數 }，state.regsGift = { id: true }
import { wallet } from './wallet.js';

const S = {
  dad: ['每個週末都帶女兒來，說是來「感謝神明讓她一路長大」。', '背包上的粉紅兔子是女兒硬掛上去的，他說拆了她會哭。', '其實他最想求的只有一件事：女兒平安，自己也能準時下班。'],
  mom: ['菜籃裡的蔥是順路買的，她說拜完拜拜回家剛好煮湯。', '她記得全家人的生日，每個人的平安符都各一個。', '她從不替自己求什麼，今天被你問到，才難得笑著說「那就求個睡飽吧」。'],
  agong: ['年輕時在碼頭工作，每次出海前都來拜媽祖。', '眼鏡是孫子挑的，他嘴上嫌醜，卻天天戴著。', '他說拜了六十年，最大的心得是「心安，比什麼都靈」。'],
  ama: ['紫花上衣是她最愛的一件，只有初一十五才穿。', '她認識廟裡每一隻貓，連虎爺的脾氣都摸得一清二楚。', '她說拜拜不是求，是跟神明「報告今天過得怎樣」。'],
  kid: ['小黃帽是學校發的，他說戴著媽祖才認得出他是誰。', '書包裡總是藏著一顆糖，說要留給虎爺。', '他偷偷許願：「希望下次考試不要有注音默寫。」'],
  junior: ['運動服是校服，她說跑步是她唯一不用想事情的時刻。', '書包很重，因為她把所有的小抄都帶來給神明「過目」。', '她其實不太愛說話，但在這裡可以小聲把心事講完。'],
  senior: ['卡其制服的口袋裡裝著准考證影本，怕丟。', '他說模擬考排名不重要，重要的是睡得著。', '考前最後一個月，他每天都來，說這裡比補習班安靜。'],
  student: ['長頭髮上的小花是室友送的生日禮物。', '她把論文進度表貼在手機殼後面，邊拜邊對照。', '她說畢業後想回家鄉開間小書店，神明是第一位聽到的。'],
  hoodie: ['帽 T 是他的戰袍，拉上帽子就能把世界關在外面。', '他在寫一首歌，歌詞全是在廟裡想到的。', '他說拜拜讓他覺得「有人在看，不用演」。'],
  shorthair: ['皮衣外套是二手店挖到的，她說有故事的東西才有靈魂。', '她騎機車繞了半個台灣，每到一座廟都蓋一個章。', '她說自己膽子大，是因為有神明在後面撐腰。'],
  guitar: ['吉他背袋上貼滿貼紙，每張都是一個演出的回憶。', '她想在廟口夜市辦一場小小的演唱會。', '她說神明是她最安靜、也最用心的聽眾。'],
  shades: ['墨鏡不是為了酷，是因為早起眼睛怕光。', '她每次都假裝很鎮定，其實拜拜前會偷偷深呼吸。', '她說這座廟是她的「充電站」，充飽才有力氣面對星期一。'],
  glam: ['妝是她出門的儀式，但拜拜時她會把口紅擦淡一點，說這樣才恭敬。', '她的包包裡有平安符、粉餅，還有一顆止痛藥。', '她說做自己最難，所以來請神明保佑她別忘記自己。'],
  engineer: ['格子衫是他的制服，他說這樣才不用每天想穿什麼。', '他每次上線前都來拜，說這叫「上線前保平安」。', '他相信程式會出錯，但心意不會。'],
  finance: ['西裝是為了客戶，但他說到了廟裡就是個普通人。', '他的手機鬧鐘寫著「記得喝水」，是女兒設定的。', '他說賺再多都換不到心安，所以週末一定來。'],
  lawyer: ['他看過太多吵架，所以只求大家都能好好說話。', '西裝口袋裡總有一包衛生紙，說是給當事人的。', '他說最好的辯護，是不用走進法庭。'],
  driver: ['他在路上跑了二十年，從沒出過大事，他說靠的是媽祖。', '車上掛著一個小平安符，是這座廟的。', '他說客人上車的第一句話，就能猜到他今天心情好不好。'],
  pilgrim: ['他是進香團的團長，每年都要帶人去走一趟。', '背上的小旗子是他自己縫的，歪歪的卻很有精神。', '他說走在隊伍最後面，才看得到每個人都平安。'],
  pilgrim2: ['他走過全台灣大大小小的廟，腳底的繭就是證據。', '他記得每一座廟的香味，說媽祖廟的最溫柔。', '他說有人問他求什麼，他總是答「求一個明天」。'],
  bajiu: ['他們總是兩個人一起出現，一個話多一個話少。', '穿得很酷，其實進廟門前都會把腳步放輕。', '他們說陣頭是一輩子的事，這座廟是起點。'],
  taimei: ['她表面很兇，卻會幫小朋友撿掉在地上的香。', '染的頭髮是她對生活的小反抗。', '她說神明不會看外表，只看你是不是真心。'],
  miaokou: ['他從小在廟口長大，閉著眼睛都找得到每一攤。', '他說夜市老闆的名字他全都記得，連狗的名字也是。', '他想有一天把廟口的故事寫成書。'],
  farmer: ['他每天四點起床，先到廟裡拜完才下田。', '草帽下的臉曬得黝黑，笑起來牙齒特別白。', '他說種田靠天，所以對天特別有禮貌。'],
  worker: ['安全帽放在腳邊，他說這是「戴在頭上的平安符」。', '他蓋過很多房子，卻說最愛這座廟的屋頂。', '他說工地最重要的口號是「平安上工，平安回家」。'],
  councilor: ['他的名片上有三個頭銜，但他最常被叫的是「阿伯」。', '他每次來都會先看看廟的屋頂有沒有漏水。', '他說為民服務，第一步是先把自己的心安下來。'],
  boss: ['他早年白手起家，第一筆生意的本錢是跟廟裡借的香油錢。', '他說錢是賺來花的，但福氣要一直存。', '他現在最大的樂趣，是看員工開開心心下班。'],
  mama: ['她摸著肚子說，寶寶踢得特別有力氣。', '她已經想好了小名，但說要等生出來再告訴神明。', '她說每一次拜拜，都是跟寶寶說的第一堂課。'],
};
export const BOOK_NEED = [1, 3, 6];
export const GIFT_AT = 6, GIFT_FU = 15;

export function createRegulars({ state, save, CHARS, openSheet, esc, daily, decor }) {
  const n = (id) => state.regs?.[id] || 0;
  function talk(c) {
    (state.regs ||= {})[c.id] = n(c.id) + 1;
    const k = n(c.id), name = c.name;
    if (k === GIFT_AT && !(state.regsGift ||= {})[c.id]) {
      state.regsGift[c.id] = true; wallet.earn(GIFT_FU, `${name}的小禮物`);
      setTimeout(() => daily()?.showToast(`<b>${esc(name)}</b>跟你變熟了<br>送你一份小禮物：福氣幣 +${GIFT_FU}`), 800);
      if (CHARS.every((x) => state.regsGift[x.id]) && !state.regsAll) { state.regsAll = true; const g = decor().gift('香客圖鑑'); setTimeout(() => daily()?.showToast(`<b>稱號「廟裡的百事通」</b><br>全部香客都認識了，擺飾：${g}`), 3000); }
    } else if (BOOK_NEED.includes(k)) setTimeout(() => daily()?.showToast(`<b>${esc(name)}</b>的小故事又多一段`), 600);
    save();
  }
  function open() {
    const known = CHARS.filter((c) => n(c.id)).length;
    const body = openSheet('香客圖鑑', '');
    let sel = '';
    const paint = () => {
      body.innerHTML = `<p class="hint">在殿裡點香客聊天，聊 ${BOOK_NEED.join('、')} 次各解開一段小故事，聊 ${GIFT_AT} 次有小禮物。全部認識有稱號。</p>
        <div class="qb-sum"><b>${known}</b>／${CHARS.length} 位${state.regsAll ? '　<b style="font-size:14px">稱號：廟裡的百事通</b>' : ''}</div>
        <div class="rg-grid">${CHARS.map((c) => `<button type="button" class="rg-item${n(c.id) ? ' on' : ''}${sel === c.id ? ' sel' : ''}" data-id="${c.id}" ${n(c.id) ? '' : 'disabled'}><img src="${c.face}" alt=""><b>${n(c.id) ? esc(c.name) : '？？？'}</b><small>${n(c.id) ? `聊過 ${n(c.id)} 次` : '還沒遇過'}</small></button>`).join('')}</div>
        <div class="qb-detail">${sel ? detail(sel) : '<small>點一位香客，看他的小故事。</small>'}</div>`;
      body.querySelectorAll('.rg-item.on').forEach((b) => b.addEventListener('click', () => { sel = b.dataset.id; paint(); body.querySelector('.qb-detail').scrollIntoView({ block: 'nearest' }); }));
    };
    const detail = (id) => { const c = CHARS.find((x) => x.id === id), k = n(id); return `<b>${esc(c.name)}</b>${(S[id] || []).map((t, i) => `<p>${k >= BOOK_NEED[i] ? esc(t) : `<small>再聊 ${BOOK_NEED[i] - k} 次解開</small>`}</p>`).join('')}`; };
    paint();
  }
  return { talk, open };
}
