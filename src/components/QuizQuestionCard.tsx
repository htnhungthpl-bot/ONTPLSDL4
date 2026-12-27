import React from 'react';
import {
  BankAnswer,
  BankQuestion,
  evaluateBankQuestion,
  TYPE_NAMES,
} from '../data/questionBank';

const MATCH_COLORS = [
  { bg: 'bg-teal-100', border: 'border-teal-500', text: 'text-teal-900', dot: 'bg-teal-600' },
  { bg: 'bg-orange-100', border: 'border-orange-500', text: 'text-orange-900', dot: 'bg-orange-500' },
  { bg: 'bg-indigo-100', border: 'border-indigo-500', text: 'text-indigo-900', dot: 'bg-indigo-500' },
  { bg: 'bg-rose-100', border: 'border-rose-500', text: 'text-rose-900', dot: 'bg-rose-500' },
];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

interface QuizQuestionCardProps {
  q: BankQuestion;
  index: number;
  answer: BankAnswer | undefined;
  isChecked: boolean;
  selectedLeftId: string | null;
  activeBlankIdx: number | null;
  onUpdateAnswer: (qId: string, nextAnswer: BankAnswer) => void;
  onSelectLeft: (qId: string, leftId: string | null) => void;
  onSetActiveBlank: (qId: string, idx: number | null) => void;
  onCheckOne: (qId: string) => void;
  onClickSfx: () => void;
  onToast: (msg: string) => void;
}

export const QuizQuestionCard: React.FC<QuizQuestionCardProps> = ({
  q,
  index,
  answer,
  isChecked,
  selectedLeftId,
  activeBlankIdx,
  onUpdateAnswer,
  onSelectLeft,
  onSetActiveBlank,
  onCheckOne,
  onClickSfx,
  onToast,
}) => {
  const isOk = isChecked ? evaluateBankQuestion(q, answer) : false;

  const borderCls = !isChecked
    ? 'border-teal-100'
    : isOk
    ? 'border-emerald-400 bg-emerald-50/20'
    : 'border-rose-400 bg-rose-50/20';

  const renderBody = () => {
    // 1. MCQ & Checkbox
    if (q.type === 'mcq' || q.type === 'checkbox') {
      return (
        <div
          className={`grid grid-cols-1 ${
            q.type === 'mcq' ? 'sm:grid-cols-2' : ''
          } gap-2.5`}
        >
          {q.options.map((opt, oi) => {
            const sel =
              q.type === 'mcq'
                ? answer === oi
                : Array.isArray(answer) && (answer as number[]).includes(oi);

            let cls =
              'border-slate-200 bg-slate-50/70 hover:bg-teal-50 hover:border-teal-300 text-slate-700';
            if (sel) {
              cls = 'border-[#0D9488] bg-teal-50 text-teal-900 ring-2 ring-teal-200';
            }
            if (isChecked) {
              if (sel && opt.isCorrect) {
                cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
              } else if (sel && !opt.isCorrect) {
                cls = 'border-rose-500 bg-rose-50 text-rose-900';
              } else if (!sel && opt.isCorrect) {
                cls =
                  'border-emerald-400 bg-emerald-50/50 text-emerald-800 border-dashed';
              }
            }

            const handleOptClick = () => {
              onClickSfx();
              if (q.type === 'mcq') {
                onUpdateAnswer(q.id, oi);
              } else {
                const prev = Array.isArray(answer) ? [...(answer as number[])] : [];
                const pos = prev.indexOf(oi);
                if (pos >= 0) prev.splice(pos, 1);
                else prev.push(oi);
                onUpdateAnswer(q.id, prev);
              }
            };

            return (
              <button
                key={oi}
                type="button"
                onClick={handleOptClick}
                className={`btn-pop w-full text-left p-3 rounded-2xl border-2 font-bold text-sm flex items-start gap-2.5 cursor-pointer ${cls}`}
              >
                {q.type === 'checkbox' ? (
                  <span
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 text-xs font-black ${
                      sel
                        ? 'bg-[#0D9488] border-[#0D9488] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {sel ? '✓' : ''}
                  </span>
                ) : (
                  <span
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-black ${
                      sel
                        ? 'bg-[#0D9488] border-[#0D9488] text-white'
                        : 'border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    {LETTERS[oi]}
                  </span>
                )}
                <span className="leading-snug">{opt.text}</span>
              </button>
            );
          })}
        </div>
      );
    }

    // 2. True / False
    if (q.type === 'tf') {
      const clsD =
        answer === 'Đ'
          ? isChecked
            ? q.answer === 'Đ'
              ? 'bg-emerald-500 border-emerald-600 text-white'
              : 'bg-rose-500 border-rose-600 text-white'
            : 'bg-[#0D9488] border-[#0D9488] text-white'
          : 'bg-white border-slate-300 text-slate-700 hover:border-teal-400';

      const clsS =
        answer === 'S'
          ? isChecked
            ? q.answer === 'S'
              ? 'bg-emerald-500 border-emerald-600 text-white'
              : 'bg-rose-500 border-rose-600 text-white'
            : 'bg-[#F97316] border-[#F97316] text-white'
          : 'bg-white border-slate-300 text-slate-700 hover:border-orange-400';

      return (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onClickSfx();
              onUpdateAnswer(q.id, 'Đ');
            }}
            className={`btn-pop px-6 py-2.5 rounded-2xl border-2 font-black text-sm cursor-pointer ${clsD}`}
          >
            ✅ Đúng (Đ)
          </button>
          <button
            type="button"
            onClick={() => {
              onClickSfx();
              onUpdateAnswer(q.id, 'S');
            }}
            className={`btn-pop px-6 py-2.5 rounded-2xl border-2 font-black text-sm cursor-pointer ${clsS}`}
          >
            ❌ Sai (S)
          </button>
          {isChecked && (
            <span
              className={`text-xs font-black px-3 py-1.5 rounded-xl ${
                isOk
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              Đáp án đúng: {q.answer === 'Đ' ? 'Đúng (Đ)' : 'Sai (S)'}
            </span>
          )}
        </div>
      );
    }

    // 3. Fill typing
    if (q.type === 'fill_typing') {
      const arr = Array.isArray(answer) ? (answer as string[]) : [];
      let bi = 0;
      return (
        <p className="text-base font-bold leading-loose text-slate-700">
          {q.parts.map((part, pIdx) => {
            if (typeof part === 'string') {
              return <span key={pIdx}>{part}</span>;
            }
            const k = bi++;
            const val = arr[k] || '';
            const normalizedVal = val.trim().toLowerCase();
            const exp = part.answer.trim().toLowerCase();
            const isSlotOk =
              normalizedVal === exp ||
              (exp === '10' &&
                (normalizedVal === 'mùng 10' || normalizedVal === 'mồng 10')) ||
              (exp === '3' && normalizedVal === 'ba');
            const st = isChecked ? (isSlotOk ? 'correct' : 'wrong') : '';
            return (
              <input
                key={pIdx}
                type="text"
                value={val}
                placeholder={part.placeholder || '...'}
                aria-label={part.placeholder || `Ô trống ${k + 1}`}
                onChange={(e) => {
                  const next = [...arr];
                  next[k] = e.target.value;
                  onUpdateAnswer(q.id, next);
                }}
                className={`blank-slot w-24 outline-none ${st}`}
              />
            );
          })}
        </p>
      );
    }

    // 4. Fill bank
    if (q.type === 'fill_bank') {
      const arr = Array.isArray(answer) ? (answer as string[]) : [];
      let bi = 0;

      const handleWordClick = (word: string) => {
        onClickSfx();
        const next = [...arr];
        let target =
          activeBlankIdx !== null
            ? activeBlankIdx
            : next.findIndex((v) => !v);
        if (target === -1) {
          onToast('Đã điền đủ ô trống! Bấm vào 1 ô để trả từ về.');
          return;
        }
        const prevPos = next.indexOf(word);
        if (prevPos !== -1) next[prevPos] = '';
        next[target] = word;
        onUpdateAnswer(q.id, next);
        const nextEmpty = next.findIndex((v) => !v);
        onSetActiveBlank(q.id, nextEmpty !== -1 ? nextEmpty : null);
      };

      const handleSlotClick = (slotIdx: number) => {
        onClickSfx();
        if (arr[slotIdx]) {
          const next = [...arr];
          next[slotIdx] = '';
          onUpdateAnswer(q.id, next);
        }
        onSetActiveBlank(q.id, slotIdx);
      };

      return (
        <div>
          <p className="text-base font-bold leading-loose text-slate-700">
            {q.parts.map((part, pIdx) => {
              if (typeof part === 'string') {
                return <span key={pIdx}>{part}</span>;
              }
              const k = bi++;
              const val = arr[k] || '';
              const active = activeBlankIdx === k;
              const st = isChecked
                ? val === part.answer
                  ? 'correct'
                  : 'wrong'
                : '';
              return (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => handleSlotClick(k)}
                  className={`blank-slot ${active ? 'active' : ''} ${st}`}
                >
                  {val || '...'}
                </button>
              );
            })}
          </p>
          <div className="bg-teal-50/70 border-2 border-dashed border-teal-200 rounded-2xl p-3 flex flex-wrap gap-2 mt-3">
            <span className="w-full text-xs font-extrabold text-teal-700">
              Ngân hàng từ (bấm từ để điền, bấm chỗ trống để trả từ về):
            </span>
            {q.bank.map((word) => {
              const used = arr.includes(word);
              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => handleWordClick(word)}
                  className={`btn-pop px-3 py-1.5 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                    used
                      ? 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                      : 'bg-white border-teal-300 text-teal-800 hover:bg-orange-50 hover:border-orange-300'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 5. Match
    if (q.type === 'match') {
      const map = (answer && typeof answer === 'object' && !Array.isArray(answer)
        ? (answer as Record<string, string>)
        : {}) as Record<string, string>;
      const rightItems =
        q.rightItems ?? q.pairs.map((p) => ({ pairId: p.id, text: p.right }));

      return (
        <div>
          <div className="flex justify-end mb-2">
            <button
              type="button"
              onClick={() => {
                onClickSfx();
                onUpdateAnswer(q.id, {});
                onSelectLeft(q.id, null);
              }}
              className="btn-pop text-xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-full cursor-pointer"
            >
              ↺ Nối lại
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="text-xs font-black text-teal-600 uppercase">Cột A</div>
              {q.pairs.map((p, pi) => {
                const linkedR = map[p.id];
                const col = linkedR ? MATCH_COLORS[pi % MATCH_COLORS.length] : null;
                let cls = 'border-slate-200 bg-slate-50 text-slate-800';
                if (col) cls = `${col.bg} ${col.border} ${col.text}`;
                if (selectedLeftId === p.id) {
                  cls =
                    'border-[#F97316] bg-orange-50 text-orange-900 ring-2 ring-orange-200';
                }
                if (isChecked && linkedR) {
                  cls =
                    linkedR === p.id
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : 'border-rose-500 bg-rose-50 text-rose-900';
                }
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onClickSfx();
                      onSelectLeft(q.id, selectedLeftId === p.id ? null : p.id);
                    }}
                    className={`btn-pop w-full text-left p-3 rounded-2xl border-2 font-extrabold text-sm flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                  >
                    <span>
                      {pi + 1}. {p.left}
                    </span>
                    {linkedR && col && (
                      <span
                        className={`w-6 h-6 rounded-full text-white text-xs flex items-center justify-center shrink-0 ${
                          isChecked
                            ? linkedR === p.id
                              ? 'bg-emerald-500'
                              : 'bg-rose-500'
                            : col.dot
                        }`}
                      >
                        {pi + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-black text-orange-600 uppercase">Cột B</div>
              {rightItems.map((ri) => {
                const linkedL = Object.keys(map).find((k) => map[k] === ri.pairId);
                const lIdx = linkedL
                  ? q.pairs.findIndex((p) => p.id === linkedL)
                  : -1;
                const col = lIdx >= 0 ? MATCH_COLORS[lIdx % MATCH_COLORS.length] : null;
                let cls = 'border-slate-200 bg-white text-slate-700';
                if (col) cls = `${col.bg} ${col.border} ${col.text}`;
                if (isChecked && linkedL) {
                  cls =
                    linkedL === ri.pairId
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : 'border-rose-500 bg-rose-50 text-rose-900';
                }

                return (
                  <button
                    key={ri.pairId}
                    type="button"
                    onClick={() => {
                      if (!selectedLeftId) {
                        onToast('Hãy chọn 1 ý ở Cột A trước nhé!');
                        return;
                      }
                      onClickSfx();
                      const next = { ...map };
                      Object.keys(next).forEach((k) => {
                        if (next[k] === ri.pairId) delete next[k];
                      });
                      next[selectedLeftId] = ri.pairId;
                      onUpdateAnswer(q.id, next);
                      onSelectLeft(q.id, null);
                    }}
                    className={`btn-pop w-full text-left p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                  >
                    <span>{ri.text}</span>
                    {lIdx >= 0 && col && (
                      <span
                        className={`w-6 h-6 rounded-full text-white text-xs flex items-center justify-center shrink-0 ${
                          isChecked
                            ? linkedL === ri.pairId
                              ? 'bg-emerald-500'
                              : 'bg-rose-500'
                            : col.dot
                        }`}
                      >
                        {lIdx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // 6. Classify (Thuận lợi / Khó khăn)
    if (q.type === 'classify') {
      const map = (answer && typeof answer === 'object' && !Array.isArray(answer)
        ? (answer as Record<number, string>)
        : {}) as Record<number, string>;

      return (
        <div className="space-y-2">
          {q.items.map((it, ii) => {
            const val = map[ii];
            const ok = isChecked && val === it.category;
            const bad = isChecked && val !== it.category;

            return (
              <div
                key={ii}
                className={`p-3 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  ok
                    ? 'border-emerald-400 bg-emerald-50/50'
                    : bad
                    ? 'border-rose-400 bg-rose-50/50'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <span className="font-bold text-sm text-slate-800 flex-1">
                  {it.text}
                </span>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      onClickSfx();
                      onUpdateAnswer(q.id, { ...map, [ii]: 'Thuận lợi' });
                    }}
                    className={`btn-pop px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer ${
                      val === 'Thuận lợi'
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-slate-600'
                    }`}
                  >
                    👍 Thuận lợi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClickSfx();
                      onUpdateAnswer(q.id, { ...map, [ii]: 'Khó khăn' });
                    }}
                    className={`btn-pop px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer ${
                      val === 'Khó khăn'
                        ? 'bg-rose-500 border-rose-500 text-white'
                        : 'bg-white border-slate-300 text-slate-600'
                    }`}
                  >
                    ⚠️ Khó khăn
                  </button>
                  {isChecked && (
                    <span
                      className={`text-xs font-black px-2 py-1 rounded-lg ${
                        ok
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-rose-200 text-rose-900'
                      }`}
                    >
                      {it.category}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    // 7. Short essay
    if (q.type === 'short') {
      const textVal = typeof answer === 'string' ? answer : '';
      const lower = textVal.toLowerCase();
      const hits = q.keywords.filter((k) => lower.includes(k.toLowerCase()));
      return (
        <div>
          <textarea
            rows={3}
            value={textVal}
            onChange={(e) => onUpdateAnswer(q.id, e.target.value)}
            placeholder="Em hãy nhập câu trả lời..."
            className="w-full rounded-2xl border-2 border-slate-200 focus:border-[#0D9488] p-3 font-bold text-sm outline-none bg-white"
          />
          {isChecked && (
            <div className="mt-2 bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 text-xs sm:text-sm space-y-1">
              <div className="font-black text-emerald-800">
                🔑 Từ khóa khớp:{' '}
                {hits.length ? hits.join(', ') : 'Chưa khớp từ khóa (cần ít nhất 2 ý)'}
              </div>
              <div className="font-bold text-slate-700">
                <b className="text-emerald-800">Gợi ý:</b> {q.sample}
              </div>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <article
      id={`qcard-${q.id}`}
      className={`bg-white rounded-2xl p-4 sm:p-5 border-2 card-soft space-y-3 scroll-mt-24 ${borderCls}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#0D9488] text-white tabular-nums">
            Câu {index + 1}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-teal-50 text-teal-700 border border-teal-100">
            {q.topicLabel}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-orange-50 text-orange-700 border border-orange-200">
            {TYPE_NAMES[q.type]}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onCheckOne(q.id)}
          className="btn-pop text-xs font-black px-3 py-1 rounded-xl border-2 border-orange-200 bg-orange-50 hover:bg-orange-100 text-[#F97316] cursor-pointer whitespace-nowrap"
        >
          {isChecked ? (isOk ? '✅ Đúng' : '🔁 Chấm lại') : '✔ Kiểm tra'}
        </button>
      </div>

      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 leading-snug">
        {q.question}
      </h3>

      {renderBody()}

      {isChecked && q.explanation && (
        <div
          className={`text-xs sm:text-sm font-bold px-3.5 py-2.5 rounded-2xl ${
            isOk
              ? 'bg-emerald-100 text-emerald-900'
              : 'bg-rose-100 text-rose-900'
          }`}
        >
          {isOk ? '🎉 Chính xác! ' : '💡 Giải thích: '}
          {q.explanation}
        </div>
      )}
    </article>
  );
};
