import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BankAnswer,
  BankQuestion,
  buildShuffledSession,
  evaluateBankQuestion,
  formatClock,
  isBankQuestionAnswered,
  MODE_NAMES,
  QUESTION_BANK,
  QuizMode,
} from './data/questionBank';
import {
  fireConfetti,
  sfxClick,
  sfxCorrect,
  sfxFanfare,
  sfxWrong,
} from './utils/effects';
import {
  getScriptUrl,
  loadStudentProfile,
  postResultToSheets,
  saveStudentProfile,
  SheetResultPayload,
} from './utils/sheets';
import { QuizQuestionCard } from './components/QuizQuestionCard';
import { LeaderboardModal, PdfModal, SettingsModal } from './components/Modals';

type Screen = 'lobby' | 'quiz';

export default function App() {
  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const summaryRef = useRef<HTMLElement | null>(null);
  const quizTopRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Saved student profile + Google Sheets URL state
  const initialProfile = useMemo(() => loadStudentProfile(), []);
  const [studentName, setStudentName] = useState(initialProfile.name);
  const [studentClass, setStudentClass] = useState(initialProfile.className);
  const [scriptUrl, setScriptUrl] = useState(() => getScriptUrl());

  // UI controls & modals
  const [soundOn, setSoundOn] = useState(true);
  const [screen, setScreen] = useState<Screen>('lobby');
  const [mode, setMode] = useState<QuizMode>('all');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Active quiz session
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, BankAnswer>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [selectedLeft, setSelectedLeft] = useState<Record<string, string | null>>({});
  const [activeBlank, setActiveBlank] = useState<{ qId: string; idx: number } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Submission status to Google Sheets
  const [lastPayload, setLastPayload] = useState<SheetResultPayload | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'sending' | 'ok' | 'no-url' | 'error'>('idle');

  const showToast = (msg: string, ms = 2500) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), ms);
  };

  // Timer interval while in quiz & not submitted
  useEffect(() => {
    if (screen !== 'quiz' || submitted) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, submitted]);

  // Derived stats
  const totalCount = questions.length;
  const answeredCount = useMemo(
    () => questions.filter((q) => isBankQuestionAnswered(q, answers[q.id])).length,
    [questions, answers]
  );
  const checkedCorrectCount = useMemo(
    () =>
      questions.filter(
        (q) => (checked[q.id] || submitted) && evaluateBankQuestion(q, answers[q.id])
      ).length,
    [questions, answers, checked, submitted]
  );
  const liveScore10 = totalCount ? (checkedCorrectCount / totalCount) * 10 : 0;
  const progressPct = totalCount ? Math.round((answeredCount / totalCount) * 100) : 0;

  const topicBreakdown = useMemo(() => {
    const stat = (topicNum: 1 | 2 | 3) => {
      const list = questions.filter((q) => q.topic === topicNum);
      if (!list.length) return '0/0';
      const ok = list.filter((q) => evaluateBankQuestion(q, answers[q.id])).length;
      return `${ok}/${list.length}`;
    };
    return { p1: stat(1), p2: stat(2), p3: stat(3) };
  }, [questions, answers]);

  const startQuiz = () => {
    const nameTrim = studentName.trim();
    const classTrim = studentClass.trim();
    if (!nameTrim || !classTrim) {
      showToast('⚠️ Em hãy nhập đầy đủ Họ tên và Lớp trước khi bắt đầu nhé!');
      return;
    }

    saveStudentProfile(nameTrim, classTrim);
    const { questions: shuffled, initialAnswers } = buildShuffledSession(mode);
    setQuestions(shuffled);
    setAnswers(initialAnswers);
    setChecked({});
    setSelectedLeft({});
    setActiveBlank(null);
    setSubmitted(false);
    setElapsedSec(0);
    setLastPayload(null);
    setSubmitStatus('idle');
    setScreen('quiz');

    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('🔀 Đã đảo ngẫu nhiên câu hỏi và đáp án!');
  };

  const goHome = () => {
    sfxClick(soundOn);
    setScreen('lobby');
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAnswer = (qId: string, nextAnswer: BankAnswer) => {
    setAnswers((prev) => ({ ...prev, [qId]: nextAnswer }));
    setChecked((prev) => ({ ...prev, [qId]: false }));
  };

  const handleCheckOne = (qId: string) => {
    const q = questions.find((item) => item.id === qId);
    if (!q) return;
    setChecked((prev) => ({ ...prev, [qId]: true }));
    if (evaluateBankQuestion(q, answers[qId])) {
      sfxCorrect(soundOn);
    } else {
      sfxWrong(soundOn);
    }
  };

  const sendPayload = async (payload: SheetResultPayload) => {
    setSubmitStatus('sending');
    const result = await postResultToSheets(payload);
    setSubmitStatus(result);
  };

  const handleSubmitQuiz = () => {
    const allChecked: Record<string, boolean> = {};
    questions.forEach((q) => {
      allChecked[q.id] = true;
    });
    setChecked(allChecked);
    setSubmitted(true);

    const total = questions.length;
    const okCount = questions.filter((q) =>
      evaluateBankQuestion(q, answers[q.id])
    ).length;
    const score10 = total ? Number(((okCount / total) * 10).toFixed(1)) : 0;
    const timeStr = formatClock(elapsedSec);

    if (score10 >= 8.0) {
      sfxFanfare(soundOn);
      fireConfetti(confettiRef.current);
    } else if (score10 >= 5.0) {
      sfxCorrect(soundOn);
    } else {
      sfxWrong(soundOn);
    }

    const stat = (topicNum: 1 | 2 | 3) => {
      const list = questions.filter((q) => q.topic === topicNum);
      if (!list.length) return '0/0';
      const ok = list.filter((q) => evaluateBankQuestion(q, answers[q.id])).length;
      return `${ok}/${list.length}`;
    };

    const payload: SheetResultPayload = {
      hoTen: studentName.trim(),
      lop: studentClass.trim(),
      cheDo: MODE_NAMES[mode],
      diem: score10,
      soCauDung: okCount,
      tongSoCau: total,
      thoiGian: timeStr,
      phan1: stat(1),
      phan2: stat(2),
      phan3: stat(3),
      chiTiet: questions
        .map((q, i) => `C${i + 1}:${evaluateBankQuestion(q, answers[q.id]) ? 'Đ' : 'S'}`)
        .join(' '),
    };
    setLastPayload(payload);
    void sendPayload(payload);

    window.setTimeout(() => {
      summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const selectMode = (nextMode: QuizMode) => {
    sfxClick(soundOn);
    setMode(nextMode);
  };

  const modeCardClass = (target: QuizMode, hoverAccent = 'hover:border-teal-400') =>
    mode === target
      ? 'border-[#0D9488] bg-teal-50 ring-2 ring-teal-200'
      : `border-slate-200 bg-white ${hoverAccent}`;

  // Summary encouragement message
  const finalScore10 = lastPayload?.diem ?? Number(liveScore10.toFixed(1));
  const summaryBanner =
    finalScore10 >= 8.0
      ? {
          emoji: '🏆',
          title: 'Nhà sử học nhí xuất sắc!',
          subtitle: 'Chúc mừng em đã đạt điểm rất cao trong lượt ôn tập này!',
        }
      : finalScore10 >= 5.0
      ? {
          emoji: '🥈',
          title: 'Làm bài tốt lắm!',
          subtitle: 'Xem lại các câu sai và thử sức thêm lượt nữa để đạt 10 điểm nhé!',
        }
      : {
          emoji: '🌟',
          title: 'Cố gắng thêm nhé!',
          subtitle: 'Em hãy đọc kĩ phần giải thích màu đỏ và làm lại lượt mới nha!',
        };

  return (
    <div className="min-h-screen pb-16">
      {/* Confetti Canvas */}
      <canvas
        ref={confettiRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-[70]"
        aria-hidden="true"
      />

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-teal-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={goHome}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#0D9488] flex items-center justify-center text-white text-xl shadow-md shrink-0">
              📚
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-[#0D9488] leading-tight">
                Lịch sử &amp; Địa lí 4 (CK1)
              </h1>
              <p className="text-[11px] sm:text-xs font-extrabold text-[#F97316]">
                Ngân hàng câu hỏi • Đảo ngẫu nhiên • Kết nối Google Sheets
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            {screen === 'quiz' && (
              <>
                <span className="bg-orange-50 border-2 border-orange-200 text-orange-700 px-2.5 py-1 rounded-xl text-xs font-black tabular-nums">
                  ⏱ {formatClock(elapsedSec)}
                </span>
                <span className="bg-teal-50 border-2 border-teal-200 text-teal-800 px-2.5 py-1 rounded-xl text-xs font-black tabular-nums">
                  ⭐ {liveScore10.toFixed(1)} / 10
                </span>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                sfxClick(soundOn);
                setPdfOpen(true);
              }}
              className="btn-pop bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 text-amber-800 px-2.5 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
              title="Xem bản đề cương gốc PDF"
            >
              <span>📄</span>
              <span className="hidden sm:inline">Đề cương</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                showToast(next ? 'Đã bật âm thanh' : 'Đã tắt âm thanh');
              }}
              className="btn-pop bg-teal-50 hover:bg-teal-100 border-2 border-teal-200 text-teal-700 px-2.5 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
              title="Bật / tắt âm thanh"
            >
              <span>{soundOn ? '🔊' : '🔇'}</span>
              <span className="hidden sm:inline">Âm thanh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfxClick(soundOn);
                setSettingsOpen(true);
              }}
              className="btn-pop bg-slate-100 hover:bg-slate-200 border-2 border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
              title="Cài đặt URL Google Apps Script cho giáo viên"
            >
              <span>⚙️</span>
              <span className="hidden sm:inline">Cài đặt GV</span>
            </button>
          </div>
        </div>

        {/* Thanh tiến độ */}
        {screen === 'quiz' && (
          <div className="w-full bg-teal-50 h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0D9488] via-teal-400 to-[#F97316] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6">
        {/* ==================== MÀN HÌNH BẮT ĐẦU (LOBBY) ==================== */}
        {screen === 'lobby' && (
          <section className="space-y-5">
            <div className="bg-white rounded-3xl p-5 sm:p-8 border-2 border-teal-100 card-soft space-y-6">
              {/* Trạng thái kết nối Google Sheets */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    sfxClick(soundOn);
                    setSettingsOpen(true);
                  }}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold border-2 cursor-pointer ${
                    scriptUrl
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      scriptUrl ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span>
                    {scriptUrl
                      ? 'Đã kết nối Google Sheets (URL sẵn sàng)'
                      : 'Chưa dán URL Web App (Bấm ⚙️ Cài đặt GV)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfxClick(soundOn);
                    setLeaderboardOpen(true);
                  }}
                  className="btn-pop inline-flex items-center gap-1.5 bg-orange-50 hover:bg-orange-100 border-2 border-orange-200 text-[#F97316] px-3.5 py-1.5 rounded-xl font-black text-xs sm:text-sm cursor-pointer"
                >
                  🏆 Bảng xếp hạng (Google Sheets)
                </button>
              </div>

              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#0D9488]">
                  Ôn tập Lịch sử &amp; Địa lí lớp 4
                </h2>
                <p className="text-sm sm:text-base font-bold text-slate-600 max-w-2xl mx-auto">
                  Đầy đủ đề cương{' '}
                  <span className="text-[#0D9488]">
                    Thăng Long – Hà Nội, Bài 5, Bài 8
                  </span>{' '}
                  và bộ{' '}
                  <span className="text-[#F97316]">28 câu Đúng / Sai</span>. Mỗi
                  lượt chơi đều đảo ngẫu nhiên câu hỏi và đáp án!
                </p>
              </div>

              {/* Nhập thông tin học sinh */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                <div>
                  <label
                    htmlFor="input-name"
                    className="block text-sm font-extrabold text-teal-800 mb-1.5"
                  >
                    👤 Họ và tên học sinh <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="VD: Nguyễn Minh Anh"
                    className="w-full px-4 py-3 rounded-2xl border-2 border-teal-200 focus:border-[#0D9488] focus:ring-2 focus:ring-teal-100 outline-none font-bold text-slate-800 bg-teal-50/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="input-class"
                    className="block text-sm font-extrabold text-teal-800 mb-1.5"
                  >
                    🏫 Lớp <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-class"
                    type="text"
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    placeholder="VD: 4A1, 4A2, 4A3, 4A4..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-teal-200 focus:border-[#0D9488] focus:ring-2 focus:ring-teal-100 outline-none font-bold text-slate-800 bg-teal-50/20"
                  />
                </div>
              </div>

              {/* Chọn chế độ luyện tập */}
              <div className="space-y-4">
                <div className="text-center text-sm font-black text-slate-700 uppercase tracking-wide">
                  🎯 Chọn chế độ luyện tập
                </div>

                {/* Nhóm chính */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => selectMode('all')}
                    className={`btn-pop text-left p-4 rounded-2xl border-2 cursor-pointer ${modeCardClass(
                      'all'
                    )}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-2xl">📚</span>
                      <span className="text-xs font-black bg-[#0D9488] text-white px-2.5 py-0.5 rounded-full tabular-nums">
                        {QUESTION_BANK.length} câu
                      </span>
                    </div>
                    <div className="font-black text-teal-900">
                      Tất cả (Đề cương + Đúng/Sai)
                    </div>
                    <div className="text-xs font-bold text-teal-700 mt-0.5">
                      Trộn toàn bộ ngân hàng câu hỏi
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectMode('tf_only')}
                    className={`btn-pop text-left p-4 rounded-2xl border-2 cursor-pointer ${modeCardClass(
                      'tf_only',
                      'hover:border-orange-400 hover:bg-orange-50/40'
                    )}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-2xl">✅</span>
                      <span className="text-xs font-black bg-[#F97316] text-white px-2.5 py-0.5 rounded-full tabular-nums">
                        28 câu
                      </span>
                    </div>
                    <div className="font-black text-slate-800">
                      Chỉ dạng Đúng / Sai (28 câu)
                    </div>
                    <div className="text-xs font-bold text-slate-600 mt-0.5">
                      Luyện chuyên sâu 28 phát biểu Đúng/Sai
                    </div>
                  </button>
                </div>

                {/* Theo chuyên đề */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-teal-700 uppercase">
                    📖 Theo chuyên đề
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => selectMode('topic1')}
                      className={`btn-pop text-left p-3.5 rounded-2xl border-2 cursor-pointer ${modeCardClass(
                        'topic1'
                      )}`}
                    >
                      <div className="font-black text-sm text-slate-800">
                        🏛️ Phần 1: Thăng Long – Hà Nội
                      </div>
                      <div className="text-xs font-bold text-slate-500 mt-0.5">
                        Văn Miếu, Đền Hùng + 8 Đ/S
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => selectMode('topic2')}
                      className={`btn-pop text-left p-3.5 rounded-2xl border-2 cursor-pointer ${modeCardClass(
                        'topic2'
                      )}`}
                    >
                      <div className="font-black text-sm text-slate-800">
                        ⛰️ Phần 2: Bài 5
                      </div>
                      <div className="text-xs font-bold text-slate-500 mt-0.5">
                        Trung du &amp; miền núi phía Bắc
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => selectMode('topic3')}
                      className={`btn-pop text-left p-3.5 rounded-2xl border-2 cursor-pointer ${modeCardClass(
                        'topic3'
                      )}`}
                    >
                      <div className="font-black text-sm text-slate-800">
                        🌾 Phần 3: Bài 8
                      </div>
                      <div className="text-xs font-bold text-slate-500 mt-0.5">
                        Thiên nhiên Đồng bằng Bắc Bộ
                      </div>
                    </button>
                  </div>
                </div>

                {/* Theo dạng bài */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-orange-600 uppercase">
                    🧩 Theo dạng bài
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['type_mcq', 'Trắc nghiệm'],
                        ['type_tf', 'Đúng / Sai'],
                        ['type_fill', 'Điền từ'],
                        ['type_match', 'Nối thông tin & Phân loại'],
                        ['type_short', 'Tự luận ngắn'],
                      ] as [QuizMode, string][]
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => selectMode(id)}
                        className={`btn-pop px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold text-slate-700 cursor-pointer ${modeCardClass(
                          id
                        )}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    sfxClick(soundOn);
                    startQuiz();
                  }}
                  className="btn-pop bg-gradient-to-r from-[#0D9488] to-teal-600 hover:from-teal-700 hover:to-teal-800 text-white font-black text-base sm:text-lg px-10 py-4 rounded-2xl shadow-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  🚀 Bắt đầu làm bài
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ==================== MÀN HÌNH LÀM BÀI ==================== */}
        {screen === 'quiz' && (
          <section ref={quizTopRef} className="space-y-5">
            {/* Thanh thông tin & điều hướng nhanh */}
            <div className="bg-white rounded-2xl p-4 border-2 border-teal-100 card-soft space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold">
                  <span className="bg-teal-50 text-teal-800 px-3 py-1 rounded-xl">
                    👤 {studentName}
                  </span>
                  <span className="bg-orange-50 text-orange-800 px-3 py-1 rounded-xl">
                    🏫 Lớp {studentClass}
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-xl">
                    {MODE_NAMES[mode]}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfxClick(soundOn);
                      startQuiz();
                    }}
                    className="btn-pop text-xs font-extrabold bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#F97316] px-3 py-1.5 rounded-xl cursor-pointer"
                  >
                    🔀 Làm lại (Đảo câu mới)
                  </button>
                  <button
                    type="button"
                    onClick={goHome}
                    className="btn-pop text-xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl cursor-pointer"
                  >
                    🏠 Về trang chủ
                  </button>
                </div>
              </div>

              {/* Mini navigator */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500">
                  <span>Nhảy nhanh đến câu hỏi:</span>
                  <span>Xám: Chưa làm • Xanh: Đúng • Đỏ: Sai</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {questions.map((q, i) => {
                    const isChk = Boolean(checked[q.id] || submitted);
                    let cls = 'bg-slate-100 border-slate-300 text-slate-600';
                    if (isChk) {
                      cls = evaluateBankQuestion(q, answers[q.id])
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : 'bg-rose-500 border-rose-600 text-white';
                    } else if (isBankQuestionAnswered(q, answers[q.id])) {
                      cls = 'bg-teal-100 border-teal-400 text-teal-800';
                    }
                    return (
                      <a
                        key={q.id}
                        href={`#qcard-${q.id}`}
                        className={`w-7 h-7 rounded-lg border font-black text-xs tabular-nums flex items-center justify-center transition-transform hover:scale-110 ${cls}`}
                      >
                        {i + 1}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Danh sách câu hỏi */}
            <div className="space-y-4">
              {questions.map((q, idx) => (
                <QuizQuestionCard
                  key={q.id}
                  q={q}
                  index={idx}
                  answer={answers[q.id]}
                  isChecked={Boolean(checked[q.id] || submitted)}
                  selectedLeftId={selectedLeft[q.id] ?? null}
                  activeBlankIdx={activeBlank?.qId === q.id ? activeBlank.idx : null}
                  onUpdateAnswer={handleUpdateAnswer}
                  onSelectLeft={(qId, leftId) =>
                    setSelectedLeft((prev) => ({ ...prev, [qId]: leftId }))
                  }
                  onSetActiveBlank={(qId, idxVal) =>
                    setActiveBlank(idxVal !== null ? { qId, idx: idxVal } : null)
                  }
                  onCheckOne={handleCheckOne}
                  onClickSfx={() => sfxClick(soundOn)}
                  onToast={showToast}
                />
              ))}
            </div>

            {/* Nút Nộp bài */}
            <div className="bg-white rounded-3xl p-5 border-2 border-teal-100 card-soft flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="btn-pop bg-gradient-to-r from-[#0D9488] to-teal-600 hover:from-teal-700 hover:to-teal-800 text-white font-black text-base px-8 py-3.5 rounded-2xl shadow-md inline-flex items-center gap-2 cursor-pointer"
              >
                ✅ Nộp bài &amp; Xem điểm
              </button>
              <button
                type="button"
                onClick={() => {
                  sfxClick(soundOn);
                  startQuiz();
                }}
                className="btn-pop bg-[#F97316] hover:bg-orange-600 text-white font-black text-base px-6 py-3.5 rounded-2xl shadow-md inline-flex items-center gap-2 cursor-pointer"
              >
                🔀 Làm lại (Đảo câu mới)
              </button>
            </div>
          </section>
        )}

        {/* ==================== MÀN HÌNH KẾT QUẢ & GỬI GOOGLE SHEETS ==================== */}
        {screen === 'quiz' && submitted && (
          <section ref={summaryRef} className="mt-6 space-y-5 scroll-mt-24">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-4 border-[#F97316] card-soft space-y-6">
              <div className="text-center space-y-2">
                <div className="text-6xl sm:text-7xl select-none">
                  {summaryBanner.emoji}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0D9488]">
                  {summaryBanner.title}
                </h2>
                <p className="text-sm sm:text-base font-bold text-slate-600">
                  {summaryBanner.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-teal-50 rounded-2xl p-3 border-2 border-teal-100">
                  <div className="text-[11px] font-black text-teal-600 uppercase">
                    Điểm thang 10
                  </div>
                  <div className="text-2xl font-black text-[#0D9488] mt-0.5 tabular-nums">
                    {finalScore10.toFixed(1)}
                  </div>
                </div>
                <div className="bg-emerald-50 rounded-2xl p-3 border-2 border-emerald-200">
                  <div className="text-[11px] font-black text-emerald-600 uppercase">
                    Số câu đúng
                  </div>
                  <div className="text-xl font-black text-emerald-700 mt-1 tabular-nums">
                    {checkedCorrectCount} / {totalCount}
                  </div>
                </div>
                <div className="bg-orange-50 rounded-2xl p-3 border-2 border-orange-200">
                  <div className="text-[11px] font-black text-orange-600 uppercase">
                    Thời gian
                  </div>
                  <div className="text-xl font-black text-[#F97316] mt-1 tabular-nums">
                    {formatClock(elapsedSec)}
                  </div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3 border-2 border-slate-200">
                  <div className="text-[11px] font-black text-slate-500 uppercase">
                    Lớp
                  </div>
                  <div className="text-xl font-black text-slate-800 mt-1">
                    {studentClass}
                  </div>
                </div>
              </div>

              {/* Thống kê từng phần */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-sm font-extrabold">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center text-slate-700 tabular-nums">
                  Phần 1: {topicBreakdown.p1}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center text-slate-700 tabular-nums">
                  Phần 2: {topicBreakdown.p2}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center text-slate-700 tabular-nums">
                  Phần 3: {topicBreakdown.p3}
                </div>
              </div>

              {/* Trạng thái gửi Google Sheets */}
              <div
                className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
                  submitStatus === 'ok'
                    ? 'bg-emerald-50 border-emerald-200'
                    : submitStatus === 'error'
                    ? 'bg-rose-50 border-rose-200'
                    : submitStatus === 'sending'
                    ? 'bg-teal-50 border-teal-200'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div
                  className={`text-sm font-extrabold ${
                    submitStatus === 'ok'
                      ? 'text-emerald-800'
                      : submitStatus === 'error'
                      ? 'text-rose-800'
                      : submitStatus === 'sending'
                      ? 'text-teal-800'
                      : 'text-amber-800'
                  }`}
                >
                  {submitStatus === 'sending' &&
                    '⏳ Đang gửi kết quả lên Google Sheets...'}
                  {submitStatus === 'ok' &&
                    '✅ Đã lưu kết quả thành công lên bảng điểm Google Sheets!'}
                  {submitStatus === 'no-url' &&
                    '⚠️ Chưa cấu hình URL Google Apps Script (đã lưu tạm trên máy). Giáo viên bấm ⚙️ Cài đặt GV để dán URL lưu điểm.'}
                  {submitStatus === 'error' &&
                    '❌ Có lỗi khi gửi kết quả. Vui lòng kiểm tra mạng hoặc URL Apps Script.'}
                </div>
                {(submitStatus === 'no-url' || submitStatus === 'error') && (
                  <button
                    type="button"
                    onClick={() => {
                      if (lastPayload) void sendPayload(lastPayload);
                    }}
                    className="btn-pop bg-[#F97316] hover:bg-orange-600 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer"
                  >
                    🔄 Thử gửi lại
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sfxClick(soundOn);
                    quizTopRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn-pop bg-teal-100 hover:bg-teal-200 text-teal-800 font-black px-5 py-3 rounded-2xl cursor-pointer"
                >
                  👀 Xem lại đáp án
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfxClick(soundOn);
                    setLeaderboardOpen(true);
                  }}
                  className="btn-pop bg-orange-100 hover:bg-orange-200 text-[#F97316] font-black px-5 py-3 rounded-2xl cursor-pointer"
                >
                  🏆 Bảng xếp hạng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfxClick(soundOn);
                    startQuiz();
                  }}
                  className="btn-pop bg-gradient-to-r from-[#0D9488] to-teal-600 text-white font-black px-7 py-3 rounded-2xl shadow-md cursor-pointer"
                >
                  🔀 Làm lại (Đảo câu mới)
                </button>
                <button
                  type="button"
                  onClick={goHome}
                  className="btn-pop bg-slate-100 hover:bg-slate-200 text-slate-700 font-black px-5 py-3 rounded-2xl cursor-pointer"
                >
                  🏠 Về trang chủ
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={(val) => {
          setScriptUrl(val);
          showToast(val ? '✅ Đã lưu URL Google Apps Script!' : 'Đã xóa URL Web App.');
        }}
      />

      <LeaderboardModal
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <PdfModal open={pdfOpen} onClose={() => setPdfOpen(false)} />

      {/* Toast thông báo */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-800 text-white px-5 py-3 rounded-2xl shadow-xl font-extrabold text-sm max-w-xs"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
