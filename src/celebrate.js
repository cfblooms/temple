// 聖筊慶祝：筊杯落地先在地板上炸一圈金光，鏡頭拉遠後神明那邊也亮一下；連聖筊越連越盛大
export function initCelebrate({ emit, burst, sfx, say, reduced }) {
  let streak = 0;
  const NUM = ['', '', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  return {
    // key：本次結果；at：筊杯落地位置；deity：神像臉的位置；zoomMs：鏡頭拉回來要多久
    result(key, at, deity, zoomMs = 2100) {
      if (key !== 'sheng') { streak = 0; return 0; }
      streak++;
      const n = streak, big = n >= 3;
      emit('ring', at[0], at[1] - 6, { size: 14, life: .8 });
      burst('spark', at[0], at[1] - 10, big ? 36 : 18);
      emit('text', at[0], at[1] - 46, { text: n >= 2 ? `連聖筊 ×${n}` : '聖筊！', size: big ? 22 : 17, color: '#FFE08A', life: 1.6 });
      sfx.buzz(big ? [30, 40, 30, 40, 70] : [20, 60, 30]);
      if (big) { setTimeout(() => sfx.chime(), 140); setTimeout(() => sfx.chime(), 300); }
      // 鏡頭拉遠後，神明那邊亮起來
      setTimeout(() => {
        emit('glow', deity[0], deity[1], { size: big ? 120 : 84, life: big ? 1.8 : 1.2 });
        if (big || !reduced) emit('ring', deity[0], deity[1], { size: 30, life: 1 });
        burst('spark', deity[0], deity[1], big ? 40 : 14);
        if (big) {
          emit('text', deity[0], deity[1] + 52, { text: `${NUM[Math.min(n, 10)]}連聖筊！`, size: 24, color: '#FFD86B', life: 2 });
          for (let i = 0; i < 3; i++) setTimeout(() => burst('spark', deity[0] + (Math.random() - .5) * 120, deity[1] + (Math.random() - .5) * 60, 14), 250 * (i + 1));
        }
      }, zoomMs);
      return n;
    },
    streak: () => streak,
  };
}
