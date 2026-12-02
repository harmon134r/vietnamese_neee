import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Heart,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  XCircle,
} from "lucide-react";
import * as speechApi from "../../lib/speech";

const MAX_HEARTS = 3;

function shuffleDeterministicSeeded(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Normalize option arrays while keeping deterministic test predictability on
 * option indices for MCQs (sentence-build chunks and match-pairs right column
 * shuffle smoothly at mount).
 */
function prepareExercise(raw) {
  if (!raw) return null;
  if (raw.type === "sentence-build") {
    const tokens = (raw.chunks || []).map((text, idx) => ({
      uid: `${raw.id}-tok-${idx}`,
      text,
    }));
    const shuffled = shuffleDeterministicSeeded(tokens);
    // Avoid identical order when 2+ tokens exist
    if (
      shuffled.length > 1 &&
      shuffled.every((t, i) => t.uid === tokens[i].uid)
    ) {
      [shuffled[0], shuffled[shuffled.length - 1]] = [
        shuffled[shuffled.length - 1],
        shuffled[0],
      ];
    }
    return { ...raw, shuffledTokens: shuffled };
  }
  if (raw.type === "match-pairs") {
    const pairs = Array.isArray(raw.pairs) ? raw.pairs : [];
    const rightItems = shuffleDeterministicSeeded(
      pairs.map((p) => ({ id: p.id, text: p.right }))
    );
    return { ...raw, pairs, rightItems };
  }
  return raw;
}

export function CourseLessonRunner({
  lesson,
  part,
  isJumpTest = false,
  nextLesson = null,
  onCompleteLesson,
  onExit,
}) {
  const exercises = useMemo(() => {
    const source = isJumpTest ? part?.jumpTest || [] : lesson?.exercises || [];
    return source.map(prepareExercise).filter(Boolean);
  }, [isJumpTest, lesson, part]);

  const [stepIndex, setStepIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [correctCount, setCorrectCount] = useState(0);
  const [phase, setPhase] = useState("active"); // "active" | "failed" | "complete"
  const [checkedState, setCheckedState] = useState(null); // { isCorrect, message, correctText }

  // Per-step interaction state
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(null);
  const [placedTokenUids, setPlacedTokenUids] = useState([]);
  const [selectedLeftId, setSelectedLeftId] = useState(null);
  const [matchedPairIds, setMatchedPairIds] = useState([]);
  const [wrongFlashPair, setWrongFlashPair] = useState(null);
  const [speakingRate, setSpeakingRate] = useState(null);

  const startedAtRef = useRef(Date.now());
  const completionReportedRef = useRef(false);
  const completedMetaRef = useRef(null);

  const currentExercise = exercises[stepIndex] || null;
  const totalSteps = Math.max(1, exercises.length);
  const progressPct = Math.round(
    ((phase === "complete" ? totalSteps : stepIndex + (checkedState ? 1 : 0)) /
      totalSteps) *
      100
  );

  // Stop speech when unmounting or advancing step
  useEffect(() => {
    return () => {
      speechApi.stopSpeaking?.();
    };
  }, []);

  const resetStepInputs = useCallback(() => {
    setCheckedState(null);
    setSelectedOptionIdx(null);
    setPlacedTokenUids([]);
    setSelectedLeftId(null);
    setMatchedPairIds([]);
    setWrongFlashPair(null);
  }, []);

  const handleRestartLesson = useCallback(() => {
    speechApi.stopSpeaking?.();
    setStepIndex(0);
    setHearts(MAX_HEARTS);
    setCorrectCount(0);
    setPhase("active");
    completionReportedRef.current = false;
    completedMetaRef.current = null;
    startedAtRef.current = Date.now();
    resetStepInputs();
  }, [resetStepInputs]);

  const handleSpeak = useCallback(async (text, rate = 0.96) => {
    if (!text) return;
    setSpeakingRate(rate);
    try {
      await speechApi.speakVietnamese?.(text, { rate });
    } catch {
      // ignore audio errors cleanly
    } finally {
      setSpeakingRate(null);
    }
  }, []);

  // Tap-to-pair handler for `match-pairs`
  const handleSelectLeftPair = (pairId) => {
    if (checkedState || matchedPairIds.includes(pairId)) return;
    setSelectedLeftId((prev) => (prev === pairId ? null : pairId));
    const item = currentExercise?.pairs?.find((p) => p.id === pairId);
    if (item?.left) {
      speechApi.speakVietnamese?.(item.left, { rate: 0.96 })?.catch?.(() => {});
    }
  };

  const handleSelectRightPair = (rightId) => {
    if (checkedState || matchedPairIds.includes(rightId)) return;
    if (!selectedLeftId) return;

    if (selectedLeftId === rightId) {
      const nextMatched = [...matchedPairIds, rightId];
      setMatchedPairIds(nextMatched);
      setSelectedLeftId(null);
      setWrongFlashPair(null);
      if (
        currentExercise?.pairs &&
        nextMatched.length >= currentExercise.pairs.length
      ) {
        setCheckedState({
          isCorrect: true,
          message: "Tuyệt vời! Bạn đã ghép đúng cả 4 cặp từ.",
        });
      }
    } else {
      setWrongFlashPair({ leftId: selectedLeftId, rightId });
      setHearts((h) => {
        const nextHearts = Math.max(0, h - 1);
        if (nextHearts === 0) {
          setPhase("failed");
        }
        return nextHearts;
      });
      setTimeout(() => {
        setWrongFlashPair(null);
      }, 450);
    }
  };

  // Sentence-build token handlers
  const handlePlaceToken = (uid) => {
    if (checkedState || placedTokenUids.includes(uid)) return;
    setPlacedTokenUids((prev) => [...prev, uid]);
  };

  const handleRemoveToken = (uid) => {
    if (checkedState) return;
    setPlacedTokenUids((prev) => prev.filter((id) => id !== uid));
  };

  const canCheck = useMemo(() => {
    if (!currentExercise || checkedState) return false;
    if (
      currentExercise.type === "listen-choice" ||
      currentExercise.type === "fill-blank" ||
      currentExercise.type === "context-choice"
    ) {
      return selectedOptionIdx !== null;
    }
    if (currentExercise.type === "sentence-build") {
      return (
        placedTokenUids.length === (currentExercise.shuffledTokens?.length || 0)
      );
    }
    if (currentExercise.type === "match-pairs") {
      return (
        matchedPairIds.length === (currentExercise.pairs?.length || 0)
      );
    }
    return false;
  }, [
    checkedState,
    currentExercise,
    matchedPairIds.length,
    placedTokenUids.length,
    selectedOptionIdx,
  ]);

  const handleCheckAnswer = () => {
    if (!currentExercise || !canCheck) return;
    speechApi.stopSpeaking?.();

    let isCorrect = false;
    let correctText = "";
    let explanation = currentExercise.explanationVi || "";

    if (
      currentExercise.type === "listen-choice" ||
      currentExercise.type === "fill-blank" ||
      currentExercise.type === "context-choice"
    ) {
      isCorrect = selectedOptionIdx === currentExercise.correctIndex;
      correctText = currentExercise.options?.[currentExercise.correctIndex] || "";
    } else if (currentExercise.type === "sentence-build") {
      const built = placedTokenUids
        .map(
          (uid) =>
            currentExercise.shuffledTokens?.find((t) => t.uid === uid)?.text || ""
        )
        .join(" ")
        .trim();
      isCorrect = built === String(currentExercise.targetSentenceVi || "").trim();
      correctText = currentExercise.targetSentenceVi || "";
    }

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setCheckedState({
        isCorrect: true,
        message: explanation || "Chính xác! Tiếp tục phát huy nhé.",
      });
    } else {
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      setCheckedState({
        isCorrect: false,
        correctText,
        message:
          explanation ||
          (correctText ? `Đáp án đúng: "${correctText}"` : "Hãy thử lại cẩn thận hơn nhé."),
      });
      if (nextHearts === 0) {
        // Brief pause or immediate transition to recovery screen after viewing feedback
        // Keep feedback visible so learner can read why, and handleAdvance transitions to "failed"
      }
    }
  };

  const handleAdvance = () => {
    if (!checkedState) return;
    speechApi.stopSpeaking?.();

    // Count match-pairs completion if solved inline
    const nextCorrectTotal =
      currentExercise?.type === "match-pairs" && checkedState.isCorrect
        ? correctCount + 1
        : correctCount;

    if (currentExercise?.type === "match-pairs" && checkedState.isCorrect) {
      setCorrectCount(nextCorrectTotal);
    }

    if (hearts <= 0) {
      setPhase("failed");
      return;
    }

    if (stepIndex + 1 < exercises.length) {
      setStepIndex((idx) => idx + 1);
      resetStepInputs();
      return;
    }

    // Lesson completed!
    const finalAccuracy = Math.round(
      (Math.min(exercises.length, nextCorrectTotal) / Math.max(1, exercises.length)) *
        100
    );
    const stars = hearts === MAX_HEARTS && finalAccuracy >= 85 ? 3 : hearts >= 2 ? 2 : 1;
    const durationSeconds = Math.max(
      5,
      Math.round((Date.now() - startedAtRef.current) / 1000)
    );
    completedMetaRef.current = {
      accuracy: finalAccuracy,
      stars,
      durationSeconds,
      score: Math.min(exercises.length, nextCorrectTotal),
      maxScore: exercises.length,
    };
    setPhase("complete");

    if (!completionReportedRef.current && typeof onCompleteLesson === "function") {
      completionReportedRef.current = true;
      onCompleteLesson({
        lesson,
        part,
        isJumpTest,
        ...completedMetaRef.current,
      });
    }
  };

  if (phase === "failed") {
    return (
      <section className="vf-cp-runner" data-testid="course-lesson-runner">
        <div className="vf-cp-runner-state-card" data-testid="course-lesson-failed">
          <div className="vf-cp-state-icon vf-cp-state-icon--bad" aria-hidden="true">
            <Heart size={28} />
          </div>
          <h2 className="vf-cp-state-title">Hết tim mất rồi!</h2>
          <p className="vf-cp-state-sub">
            Bạn đã mất hết 3 tim ở bài{" "}
            <strong>{isJumpTest ? `Thi vượt ${part?.partTag}` : lesson?.titleVi}</strong>. Hãy ôn lại một chút rồi thử sức lại nhé!
          </p>
          <div className="vf-cp-state-actions">
            <button
              type="button"
              className="vf-cp-btn vf-cp-btn--primary"
              onClick={handleRestartLesson}
            >
              <RotateCcw size={15} /> Làm lại bài này
            </button>
            <button
              type="button"
              className="vf-cp-btn vf-cp-btn--ghost"
              onClick={onExit}
            >
              <ArrowLeft size={15} /> Quay về lộ trình
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (phase === "complete") {
    const meta = completedMetaRef.current || {
      accuracy: 100,
      stars: 3,
      score: exercises.length,
      maxScore: exercises.length,
    };
    const earnedXp = isJumpTest ? 50 : lesson?.xpReward || 25;

    return (
      <section className="vf-cp-runner" data-testid="course-lesson-runner">
        <div className="vf-cp-runner-state-card" data-testid="course-lesson-complete">
          <div className="vf-cp-state-stars" aria-label={`Đạt ${meta.stars} trên 3 sao`}>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={26}
                className={`vf-cp-star ${n <= meta.stars ? "vf-cp-star--lit" : ""}`}
              />
            ))}
          </div>
          <div className="vf-cp-state-kicker">
            {isJumpTest
              ? `Vượt chặng ${part?.partTag} thành công`
              : `Hoàn thành bài ${lesson?.order || ""}`}
          </div>
          <h2 className="vf-cp-state-title">
            {isJumpTest ? `Đã mở khóa ${part?.partTag}!` : lesson?.titleVi}
          </h2>
          <p className="vf-cp-state-sub">
            Đạt <strong>{meta.accuracy}%</strong> chính xác · Nhận thêm{" "}
            <strong>+{earnedXp} XP</strong>.
            {nextLesson && !isJumpTest
              ? ` Bài tiếp theo đã sẵn sàng: “${nextLesson.titleVi}”.`
              : ""}
          </p>

          <div className="vf-cp-state-metrics">
            <div className="vf-cp-metric">
              <span className="vf-cp-metric-val">{meta.accuracy}%</span>
              <span className="vf-cp-metric-lbl">Chính xác</span>
            </div>
            <div className="vf-cp-metric">
              <span className="vf-cp-metric-val">+{earnedXp}</span>
              <span className="vf-cp-metric-lbl">Điểm XP</span>
            </div>
            <div className="vf-cp-metric">
              <span className="vf-cp-metric-val">
                {hearts}/{MAX_HEARTS}
              </span>
              <span className="vf-cp-metric-lbl">Tim còn lại</span>
            </div>
          </div>

          <div className="vf-cp-state-actions">
            <button
              type="button"
              className="vf-cp-btn vf-cp-btn--primary"
              onClick={onExit}
              data-testid="course-complete-back-btn"
            >
              <Sparkles size={15} /> Tiếp tục lộ trình <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="vf-cp-runner" data-testid="course-lesson-runner">
      {/* Top Progress & Hearts Bar */}
      <div className="vf-cp-runner-top">
        <button
          type="button"
          className="vf-cp-exit-btn"
          onClick={() => {
            speechApi.stopSpeaking?.();
            onExit?.();
          }}
          aria-label="Quay về lộ trình khóa học"
          data-testid="course-exit-btn"
        >
          <ArrowLeft size={16} />
          <span>Lộ trình</span>
        </button>

        <div
          className="vf-cp-progress-track"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          data-testid="course-lesson-progress"
        >
          <div
            className="vf-cp-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="vf-cp-runner-meta">
          <span className="vf-cp-step-count">
            {stepIndex + 1}/{totalSteps}
          </span>
          <span className="vf-cp-hearts" aria-label={`Còn ${hearts} tim`}>
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
              <Heart
                key={idx}
                size={15}
                className={`vf-cp-heart ${
                  idx < hearts ? "vf-cp-heart--full" : "vf-cp-heart--lost"
                }`}
              />
            ))}
          </span>
        </div>
      </div>

      {/* Lesson Identity Ribbon */}
      <div className="vf-cp-runner-ribbon">
        <span className="vf-cp-ribbon-part">
          {isJumpTest ? `Thi vượt ${part?.partTag}` : `${part?.partTag} · Bài ${lesson?.order}`}
        </span>
        <span className="vf-cp-ribbon-dot" aria-hidden="true">
          ·
        </span>
        <span className="vf-cp-ribbon-title">
          {isJumpTest ? part?.titleVi : lesson?.titleVi}
        </span>
      </div>

      {/* Interactive Exercise Body */}
      {currentExercise && (
        <div className="vf-cp-ex-card" key={currentExercise.id}>
          <div className="vf-cp-ex-kicker">
            {currentExercise.type === "listen-choice" && "NGHE HIỂU"}
            {currentExercise.type === "fill-blank" && "ĐIỀN TỪ ĐÚNG CHỖ"}
            {currentExercise.type === "match-pairs" && "GHÉP CẶP TỪ"}
            {currentExercise.type === "sentence-build" && "GHÉP CÂU HOÀN CHỈNH"}
            {currentExercise.type === "context-choice" && "PHẢN XẠ TÌNH HUỐNG"}
          </div>
          <h3 className="vf-cp-ex-prompt">{currentExercise.promptVi}</h3>

          {/* 1. LISTEN-CHOICE */}
          {currentExercise.type === "listen-choice" && (
            <div className="vf-cp-listen-wrap">
              <div className="vf-cp-audio-row">
                <button
                  type="button"
                  className={`vf-cp-audio-btn ${speakingRate === 0.96 ? "is-playing" : ""}`}
                  onClick={() => handleSpeak(currentExercise.audioTextVi, 0.96)}
                  data-testid="course-audio-normal"
                >
                  <Volume2 size={17} /> Nghe tốc độ chuẩn
                </button>
                <button
                  type="button"
                  className={`vf-cp-audio-btn vf-cp-audio-btn--slow ${
                    speakingRate === 0.78 ? "is-playing" : ""
                  }`}
                  onClick={() => handleSpeak(currentExercise.audioTextVi, 0.78)}
                  data-testid="course-audio-slow"
                >
                  <Volume2 size={15} /> Nghe chậm (0.8×)
                </button>
              </div>
              <p className="vf-cp-audio-transcript">
                “{currentExercise.audioTextVi}”
              </p>

              <div className="vf-cp-options-grid">
                {currentExercise.options.map((opt, idx) => {
                  const isSelected = selectedOptionIdx === idx;
                  const showCorrect =
                    checkedState && idx === currentExercise.correctIndex;
                  const showWrong =
                    checkedState &&
                    isSelected &&
                    idx !== currentExercise.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`vf-cp-opt ${isSelected ? "vf-cp-opt--selected" : ""} ${
                        showCorrect ? "vf-cp-opt--correct" : ""
                      } ${showWrong ? "vf-cp-opt--wrong" : ""}`}
                      onClick={() => !checkedState && setSelectedOptionIdx(idx)}
                      disabled={Boolean(checkedState)}
                      data-testid={`course-opt-${idx}`}
                    >
                      <span className="vf-cp-opt-idx">{idx + 1}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. FILL-BLANK */}
          {currentExercise.type === "fill-blank" && (
            <div className="vf-cp-fill-wrap">
              <div className="vf-cp-fill-box">
                <span>{currentExercise.sentenceBefore}</span>
                <span className="vf-cp-blank-slot">
                  {selectedOptionIdx !== null
                    ? currentExercise.options[selectedOptionIdx]
                    : "______"}
                </span>
                <span>{currentExercise.sentenceAfter}</span>
              </div>
              {currentExercise.hintVi && (
                <p className="vf-cp-hint">Gợi ý: {currentExercise.hintVi}</p>
              )}

              <div className="vf-cp-options-grid vf-cp-options-grid--2col">
                {currentExercise.options.map((opt, idx) => {
                  const isSelected = selectedOptionIdx === idx;
                  const showCorrect =
                    checkedState && idx === currentExercise.correctIndex;
                  const showWrong =
                    checkedState &&
                    isSelected &&
                    idx !== currentExercise.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`vf-cp-opt ${isSelected ? "vf-cp-opt--selected" : ""} ${
                        showCorrect ? "vf-cp-opt--correct" : ""
                      } ${showWrong ? "vf-cp-opt--wrong" : ""}`}
                      onClick={() => !checkedState && setSelectedOptionIdx(idx)}
                      disabled={Boolean(checkedState)}
                      data-testid={`course-opt-${idx}`}
                    >
                      <span className="vf-cp-opt-idx">{idx + 1}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. MATCH-PAIRS */}
          {currentExercise.type === "match-pairs" && (
            <div className="vf-cp-match-grid" data-testid="course-match-grid">
              <div className="vf-cp-match-col">
                <div className="vf-cp-match-col-lbl">Tiếng Việt</div>
                {currentExercise.pairs.map((p) => {
                  const isMatched = matchedPairIds.includes(p.id);
                  const isSelected = selectedLeftId === p.id;
                  const isWrong = wrongFlashPair?.leftId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`vf-cp-match-btn ${isSelected ? "is-selected" : ""} ${
                        isMatched ? "is-matched" : ""
                      } ${isWrong ? "is-wrong" : ""}`}
                      onClick={() => handleSelectLeftPair(p.id)}
                      disabled={isMatched || Boolean(checkedState)}
                      data-testid={`course-match-left-${p.id}`}
                    >
                      <span>{p.left}</span>
                      {isMatched && <Check size={14} />}
                    </button>
                  );
                })}
              </div>

              <div className="vf-cp-match-col">
                <div className="vf-cp-match-col-lbl">Ý nghĩa</div>
                {currentExercise.rightItems.map((r) => {
                  const isMatched = matchedPairIds.includes(r.id);
                  const isWrong = wrongFlashPair?.rightId === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={`vf-cp-match-btn ${isMatched ? "is-matched" : ""} ${
                        isWrong ? "is-wrong" : ""
                      }`}
                      onClick={() => handleSelectRightPair(r.id)}
                      disabled={isMatched || Boolean(checkedState)}
                      data-testid={`course-match-right-${r.id}`}
                    >
                      <span>{r.text}</span>
                      {isMatched && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. SENTENCE-BUILD */}
          {currentExercise.type === "sentence-build" && (
            <div className="vf-cp-build-wrap">
              {currentExercise.meaningHintVi && (
                <p className="vf-cp-hint">Ý câu: {currentExercise.meaningHintVi}</p>
              )}

              <div
                className="vf-cp-build-answer"
                data-testid="course-build-answer"
              >
                {placedTokenUids.length === 0 ? (
                  <span className="vf-cp-build-placeholder">
                    Chạm từng cụm từ bên dưới theo đúng thứ tự...
                  </span>
                ) : (
                  placedTokenUids.map((uid) => {
                    const tok = currentExercise.shuffledTokens?.find(
                      (t) => t.uid === uid
                    );
                    if (!tok) return null;
                    return (
                      <button
                        key={uid}
                        type="button"
                        className="vf-cp-tile vf-cp-tile--placed"
                        onClick={() => handleRemoveToken(uid)}
                        disabled={Boolean(checkedState)}
                      >
                        {tok.text}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="vf-cp-build-bank" data-testid="course-build-bank">
                {(currentExercise.shuffledTokens || []).map((tok) => {
                  const isUsed = placedTokenUids.includes(tok.uid);
                  return (
                    <button
                      key={tok.uid}
                      type="button"
                      className={`vf-cp-tile ${isUsed ? "vf-cp-tile--used" : ""}`}
                      onClick={() => handlePlaceToken(tok.uid)}
                      disabled={isUsed || Boolean(checkedState)}
                      data-testid={`course-tile-${tok.uid}`}
                    >
                      {tok.text}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. CONTEXT-CHOICE */}
          {currentExercise.type === "context-choice" && (
            <div className="vf-cp-context-wrap">
              <div className="vf-cp-situation-box">
                <Award size={16} aria-hidden="true" />
                <span>{currentExercise.situationVi}</span>
              </div>

              <div className="vf-cp-options-grid">
                {currentExercise.options.map((opt, idx) => {
                  const isSelected = selectedOptionIdx === idx;
                  const showCorrect =
                    checkedState && idx === currentExercise.correctIndex;
                  const showWrong =
                    checkedState &&
                    isSelected &&
                    idx !== currentExercise.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`vf-cp-opt ${isSelected ? "vf-cp-opt--selected" : ""} ${
                        showCorrect ? "vf-cp-opt--correct" : ""
                      } ${showWrong ? "vf-cp-opt--wrong" : ""}`}
                      onClick={() => !checkedState && setSelectedOptionIdx(idx)}
                      disabled={Boolean(checkedState)}
                      data-testid={`course-opt-${idx}`}
                    >
                      <span className="vf-cp-opt-idx">{idx + 1}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Check / Feedback Footer */}
      <div
        className={`vf-cp-runner-footer ${
          checkedState
            ? checkedState.isCorrect
              ? "vf-cp-runner-footer--good"
              : "vf-cp-runner-footer--bad"
            : ""
        }`}
      >
        {checkedState ? (
          <div className="vf-cp-feedback-row">
            <div className="vf-cp-feedback-copy">
              <div className="vf-cp-feedback-head">
                {checkedState.isCorrect ? (
                  <>
                    <CheckCircle2 size={18} /> <span>Chính xác!</span>
                  </>
                ) : (
                  <>
                    <XCircle size={18} /> <span>Chưa đúng rồi!</span>
                  </>
                )}
              </div>
              <p className="vf-cp-feedback-msg">{checkedState.message}</p>
            </div>
            <button
              type="button"
              className={`vf-cp-btn ${
                checkedState.isCorrect ? "vf-cp-btn--good" : "vf-cp-btn--bad"
              }`}
              onClick={handleAdvance}
              data-testid="course-next-btn"
            >
              {stepIndex + 1 >= exercises.length ? "Xem kết quả" : "Tiếp tục"}{" "}
              <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="vf-cp-check-row">
            {currentExercise?.type === "match-pairs" && (
              <span className="vf-cp-match-progress">
                Đã ghép {matchedPairIds.length}/{currentExercise.pairs.length} cặp
              </span>
            )}
            <button
              type="button"
              className="vf-cp-btn vf-cp-btn--primary"
              onClick={handleCheckAnswer}
              disabled={!canCheck || currentExercise?.type === "match-pairs"}
              data-testid="course-check-btn"
            >
              Kiểm tra
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default CourseLessonRunner;
