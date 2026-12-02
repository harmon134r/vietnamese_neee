import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  Clock,
  Cloud,
  Coffee,
  Compass,
  FastForward,
  Heart,
  Laptop,
  Lock,
  Newspaper,
  Plane,
  Play,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Utensils,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import {
  ALL_COURSE_LESSONS,
  COURSE_PARTS,
  computeCourseProgress,
  getCourseLessonById,
} from "../../data";
import { GAME_TYPES, isValidTopicId } from "../../lib/contracts";
import * as speechApi from "../../lib/speech";
import { CourseLessonRunner } from "./CourseLessonRunner";
import "./courses.css";

const LESSON_ICONS = {
  clock: Clock,
  calendar: Calendar,
  smile: Smile,
  briefcase: Briefcase,
  newspaper: Newspaper,
  coffee: Coffee,
  compass: Compass,
  bag: ShoppingBag,
  heart: Heart,
  plane: Plane,
  laptop: Laptop,
  cloud: Cloud,
  utensils: Utensils,
  zap: Zap,
  sparkles: Sparkles,
};

const NODE_X_PERCENT = {
  left: 34,
  "mid-left": 43,
  center: 52,
  "mid-right": 56,
  right: 64,
};

function getCourseStorageKey(userId) {
  return `vietflow_v1_course_progress_${userId || "local"}`;
}

function readLocalCourseProgress(userId) {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage?.getItem(getCourseStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalCourseProgress(userId, map) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(getCourseStorageKey(userId), JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function mergeCourseMapWithHistory(localMap, gameHistory = []) {
  const merged = { ...(localMap || {}) };
  for (const session of gameHistory || []) {
    if (session?.gameType !== GAME_TYPES.COURSE_LESSON) continue;
    const details = session?.details || {};
    const unlockedIds = Array.isArray(details.unlockedLessonIds)
      ? details.unlockedLessonIds
      : details.lessonId
        ? [details.lessonId]
        : [];
    for (const lid of unlockedIds) {
      if (!lid || !getCourseLessonById(lid)) continue;
      const existing = merged[lid] || {};
      const accuracy = Math.round(Number(session.accuracy ?? 100));
      const stars = Math.max(
        Number(existing.stars || 0),
        Number(details.stars || (accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : 1))
      );
      merged[lid] = {
        stars,
        bestAccuracy: Math.max(Number(existing.bestAccuracy || 0), accuracy),
        completedAt: existing.completedAt || session.createdAt || new Date().toISOString(),
      };
    }
  }
  return merged;
}

export function CoursePath({
  user,
  gameHistory = [],
  skillProgress,
  onCompleteSession,
  onNotify,
}) {
  const userId = user?.id || null;
  const [localProgressMap, setLocalProgressMap] = useState(() =>
    readLocalCourseProgress(userId)
  );
  const [activeRunner, setActiveRunner] = useState(null); // { type: "lesson" | "jump", lesson?, part }
  const [notebookPart, setNotebookPart] = useState(null);
  const [lockedHint, setLockedHint] = useState(null); // { lessonId, message }
  const [speakingWord, setSpeakingWord] = useState("");

  useEffect(() => {
    setLocalProgressMap(readLocalCourseProgress(userId));
    setActiveRunner(null);
    setLockedHint(null);
  }, [userId]);

  useEffect(() => {
    return () => {
      speechApi.stopSpeaking?.();
    };
  }, []);

  const completedMap = useMemo(
    () => mergeCourseMapWithHistory(localProgressMap, gameHistory),
    [localProgressMap, gameHistory]
  );

  const progressSummary = useMemo(
    () => computeCourseProgress(completedMap),
    [completedMap]
  );

  const activeLessonObj = useMemo(
    () => getCourseLessonById(progressSummary.activeLessonId) || ALL_COURSE_LESSONS[0],
    [progressSummary.activeLessonId]
  );

  const overallPct = Math.round(
    (progressSummary.completedCount / Math.max(1, progressSummary.totalCount)) * 100
  );

  const handleOpenLesson = useCallback(
    (part, lesson) => {
      const isUnlocked = progressSummary.unlockedLessonIds.has(lesson.id);
      if (!isUnlocked) {
        setLockedHint({
          lessonId: lesson.id,
          message: `Hoàn thành bài trước để mở khóa “${lesson.titleVi}”!`,
        });
        return;
      }
      setLockedHint(null);
      setActiveRunner({ type: "lesson", lesson, part });
      window.scrollTo?.({ top: 0, behavior: "smooth" });
    },
    [progressSummary.unlockedLessonIds]
  );

  const handleOpenJumpTest = useCallback((part) => {
    if (!part?.jumpTest) return;
    setLockedHint(null);
    setActiveRunner({ type: "jump", part, lesson: part.lessons?.[0] || null });
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  }, []);

  const handleLessonComplete = useCallback(
    async ({ lesson, part, isJumpTest, score, maxScore, accuracy, stars, durationSeconds }) => {
      const now = new Date().toISOString();
      const completedLessonIds = [];

      if (isJumpTest && part) {
        // Completing a Part jump test unlocks & completes all lessons BEFORE this Part
        for (const priorPart of COURSE_PARTS) {
          if (priorPart.partNumber >= part.partNumber) break;
          for (const priorLesson of priorPart.lessons) {
            completedLessonIds.push(priorLesson.id);
          }
        }
      } else if (lesson?.id) {
        completedLessonIds.push(lesson.id);
      }

      setLocalProgressMap((prev) => {
        const next = { ...prev };
        for (const lid of completedLessonIds) {
          const existing = next[lid] || {};
          next[lid] = {
            stars: Math.max(Number(existing.stars || 0), stars || 1),
            bestAccuracy: Math.max(Number(existing.bestAccuracy || 0), accuracy || 100),
            completedAt: existing.completedAt || now,
          };
        }
        writeLocalCourseProgress(userId, next);
        return next;
      });

      const resolvedTopic = isValidTopicId(lesson?.topicId)
        ? lesson.topicId
        : isValidTopicId(part?.topicId)
          ? part.topicId
          : "opinions";
      const xpDelta = isJumpTest ? 50 : lesson?.xpReward || 25;

      if (typeof onCompleteSession === "function") {
        try {
          await onCompleteSession({
            gameType: GAME_TYPES.COURSE_LESSON,
            topicId: resolvedTopic,
            skillTags: lesson?.skillTags || ["listening", "reading", "speaking"],
            score,
            maxScore,
            accuracy,
            durationSeconds,
            durationSec: durationSeconds,
            xpDelta,
            details: {
              lessonId: lesson?.id || null,
              partId: part?.id || null,
              isJumpTest: Boolean(isJumpTest),
              stars,
              unlockedLessonIds: completedLessonIds,
            },
          });
        } catch {
          onNotify?.("Đã lưu tiến độ bài học trên trình duyệt.", "info");
        }
      }
    },
    [onCompleteSession, onNotify, userId]
  );

  const handleSpeakNotebook = async (text) => {
    if (!text) return;
    setSpeakingWord(text);
    try {
      await speechApi.speakVietnamese?.(text, { rate: 0.94 });
    } catch {
      // ignore speech errors
    } finally {
      setSpeakingWord("");
    }
  };

  // Active Interactive Lesson Screen
  if (activeRunner) {
    const currentOrder = activeRunner.lesson?.order || 1;
    const nextLesson =
      ALL_COURSE_LESSONS.find((l) => l.order === currentOrder + 1) || null;

    return (
      <div className="vf-cp-root" data-testid="course-path-root">
        <CourseLessonRunner
          lesson={activeRunner.lesson}
          part={activeRunner.part}
          isJumpTest={activeRunner.type === "jump"}
          nextLesson={nextLesson}
          onCompleteLesson={handleLessonComplete}
          onExit={() => setActiveRunner(null)}
        />
      </div>
    );
  }

  return (
    <div className="vf-cp-root" data-testid="course-path-root">
      {/* Top Course Header + Overall Progress + Continue CTA */}
      <header className="vf-cp-hero">
        <div className="vf-cp-hero-copy">
          <div className="vf-cp-hero-kicker">Lộ trình học theo trình tự · A2 → B1+</div>
          <h1 className="vf-cp-hero-title">Khóa học tiếng Việt từng bước</h1>
          <p className="vf-cp-hero-sub">
            Hoàn thành từng bài theo thứ tự để mở khóa chặng tiếp theo — luyện nghe, ghép câu, nối cặp từ và phản xạ tình huống.
          </p>
        </div>

        <div className="vf-cp-hero-actions">
          <div className="vf-cp-overall-stat">
            <div className="vf-cp-overall-numbers">
              <strong>
                {progressSummary.completedCount}/{progressSummary.totalCount} bài
              </strong>
              <span>{Math.round(Number(skillProgress?.xp || 0)).toLocaleString("vi-VN")} XP</span>
            </div>
            <div className="vf-cp-overall-bar" aria-hidden="true">
              <div
                className="vf-cp-overall-fill"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          {activeLessonObj && (
            <button
              type="button"
              className="vf-cp-btn vf-cp-btn--primary"
              onClick={() => {
                const part =
                  COURSE_PARTS.find((p) => p.id === activeLessonObj.partId) ||
                  COURSE_PARTS[0];
                handleOpenLesson(part, activeLessonObj);
              }}
              data-testid="course-continue-btn"
            >
              <Play size={15} />
              <span>Học tiếp: {activeLessonObj.titleVi}</span>
            </button>
          )}
        </div>
      </header>

      {/* Locked Hint Banner when clicking a locked lesson */}
      {lockedHint && (
        <div
          className="vf-cp-locked-banner"
          role="status"
          aria-live="polite"
          data-testid="course-locked-hint"
        >
          <Lock size={15} aria-hidden="true" />
          <span>{lockedHint.message}</span>
          <button
            type="button"
            className="vf-cp-locked-close"
            onClick={() => setLockedHint(null)}
            aria-label="Đóng thông báo khóa bài"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 4 Atmospheric Sequential Part Stages */}
      <div className="vf-cp-parts-stack">
        {COURSE_PARTS.map((part, pIdx) => {
          const stat = progressSummary.partStats[pIdx] || {
            completed: 0,
            total: part.lessons.length,
            isUnlocked: pIdx === 0,
          };
          const nodeCount = part.lessons.length;
          const rowStep = 104;
          const topPad = 42;
          const svgHeight = topPad + Math.max(0, nodeCount - 1) * rowStep + 48;

          return (
            <section
              key={part.id}
              className={`vf-cp-part-stage vf-cp-part-stage--p${part.partNumber} ${
                stat.isUnlocked ? "" : "vf-cp-part-stage--locked"
              }`}
              data-testid={`course-part-${part.id}`}
            >
              {/* Atmospheric Twilight Skyline & Handwritten Watermark (inspired by reference image) */}
              <div className="vf-cp-stage-bg" aria-hidden="true">
                <div className="vf-cp-stage-horizon" />
                <div className="vf-cp-stage-watermark">{part.watermarkVi}</div>
              </div>

              {/* Part Header: ——— PHẦN X / Title ——— */}
              <div className="vf-cp-part-header">
                <span className="vf-cp-part-line" aria-hidden="true" />
                <div className="vf-cp-part-heading">
                  <span className="vf-cp-part-tag">{part.partTag}</span>
                  <h2 className="vf-cp-part-title">{part.titleVi}</h2>
                  <div className="vf-cp-part-meta">
                    <span className="vf-cp-cefr-badge">{part.cefr}</span>
                    <span>
                      {stat.completed}/{stat.total} bài hoàn thành
                    </span>
                    {!stat.isUnlocked && part.jumpTest && (
                      <button
                        type="button"
                        className="vf-cp-jump-btn"
                        onClick={() => handleOpenJumpTest(part)}
                        data-testid={`course-jump-${part.id}`}
                      >
                        <FastForward size={13} /> Thi vượt chặng
                      </button>
                    )}
                  </div>
                </div>
                <span className="vf-cp-part-line" aria-hidden="true" />
              </div>

              {/* Winding S-Curve Path + Staggered Pill Nodes + Sổ từ vựng Button */}
              <div className="vf-cp-path-canvas">
                {/* Desktop S-curve Dashed SVG Connector */}
                <svg
                  className="vf-cp-path-svg"
                  viewBox={`0 0 100 ${svgHeight}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {part.lessons.slice(0, -1).map((lesson, idx) => {
                    const nextLesson = part.lessons[idx + 1];
                    const x1 = NODE_X_PERCENT[lesson.offset] ?? 50;
                    const y1 = topPad + idx * rowStep;
                    const x2 = NODE_X_PERCENT[nextLesson.offset] ?? 50;
                    const y2 = topPad + (idx + 1) * rowStep;
                    const cy1 = y1 + (y2 - y1) * 0.55;
                    const cy2 = y1 + (y2 - y1) * 0.45;
                    const isLit = Boolean(completedMap[lesson.id]);

                    return (
                      <path
                        key={`${lesson.id}-link`}
                        d={`M ${x1} ${y1} C ${x1} ${cy1}, ${x2} ${cy2}, ${x2} ${y2}`}
                        className={`vf-cp-curve-seg ${
                          isLit ? "vf-cp-curve-seg--done" : ""
                        }`}
                        fill="none"
                        strokeWidth="0.65"
                        strokeDasharray="2.2 2.4"
                        vectorEffect="non-scaling-stroke"
                      />
                    );
                  })}
                </svg>

                {/* Circular Dashed-Ring "Sổ từ vựng" Side Button (matches reference image) */}
                <button
                  type="button"
                  className="vf-cp-notebook-btn"
                  onClick={() => setNotebookPart(part)}
                  data-testid={`course-notebook-btn-${part.id}`}
                >
                  <span className="vf-cp-notebook-ring" aria-hidden="true">
                    <BookOpen size={20} />
                  </span>
                  <span className="vf-cp-notebook-label">Sổ từ vựng</span>
                </button>

                {/* Staggered Lesson Pills */}
                <ol className="vf-cp-nodes-list">
                  {part.lessons.map((lesson) => {
                    const doneRecord = completedMap[lesson.id];
                    const isCompleted = Boolean(doneRecord);
                    const isUnlocked = progressSummary.unlockedLessonIds.has(
                      lesson.id
                    );
                    const isActive =
                      isUnlocked && progressSummary.activeLessonId === lesson.id;
                    const status = isCompleted
                      ? "completed"
                      : isActive
                        ? "active"
                        : isUnlocked
                          ? "active"
                          : "locked";
                    const IconComp = LESSON_ICONS[lesson.icon] || Sparkles;

                    return (
                      <li
                        key={lesson.id}
                        className={`vf-cp-node-row vf-cp-node-row--${lesson.offset}`}
                      >
                        <button
                          type="button"
                          className={`vf-cp-node vf-cp-node--${status}`}
                          onClick={() => handleOpenLesson(part, lesson)}
                          data-testid={`course-node-${lesson.id}`}
                          data-status={status}
                          aria-label={`${lesson.titleVi} — ${
                            isCompleted
                              ? "Đã hoàn thành"
                              : isUnlocked
                                ? "Đang mở học"
                                : "Chưa mở khóa"
                          }`}
                        >
                          <span className="vf-cp-node-ring" aria-hidden="true">
                            {status === "locked" ? (
                              <Lock size={17} />
                            ) : (
                              <IconComp size={19} />
                            )}
                          </span>

                          <span className="vf-cp-node-copy">
                            <span className="vf-cp-node-title">
                              {lesson.titleVi}
                            </span>
                            <span className="vf-cp-node-sub">
                              {status === "completed" ? (
                                <span className="vf-cp-node-done-meta">
                                  <Check size={12} /> {doneRecord.stars || 3}★ ·{" "}
                                  {doneRecord.bestAccuracy || 100}%
                                </span>
                              ) : status === "active" ? (
                                <span className="vf-cp-node-active-meta">
                                  Bài {lesson.order} · +{lesson.xpReward} XP · Bắt đầu
                                </span>
                              ) : (
                                <span className="vf-cp-node-lock-meta">
                                  Bài {lesson.order} · Hoàn thành bài trước
                                </span>
                              )}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          );
        })}
      </div>

      {/* Part Vocabulary Notebook Modal ("Sổ từ vựng") */}
      {notebookPart && (
        <div
          className="vf-modal-backdrop"
          onClick={() => setNotebookPart(null)}
          role="presentation"
        >
          <div
            className="vf-modal vf-cp-notebook-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Sổ từ vựng ${notebookPart.partTag}`}
            onClick={(e) => e.stopPropagation()}
            data-testid="course-notebook-modal"
          >
            <div className="vf-modal-header">
              <div className="vf-modal-header-main">
                <div className="vf-cp-nb-head-icon" aria-hidden="true">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h2 className="vf-modal-title">
                    Sổ từ vựng · {notebookPart.partTag}
                  </h2>
                  <p className="vf-modal-subtitle">{notebookPart.titleVi}</p>
                </div>
              </div>
              <button
                type="button"
                className="vf-modal-close"
                onClick={() => setNotebookPart(null)}
                aria-label="Đóng sổ từ vựng"
                data-testid="course-notebook-close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="vf-modal-body vf-cp-nb-list">
              {(notebookPart.notebook || []).map((entry, idx) => (
                <div key={idx} className="vf-cp-nb-item">
                  <div className="vf-cp-nb-item-top">
                    <div>
                      <span className="vf-cp-nb-word">{entry.word}</span>
                      <span className="vf-cp-nb-pos">{entry.pos}</span>
                    </div>
                    <button
                      type="button"
                      className={`vf-cp-nb-speak ${
                        speakingWord === entry.word ? "is-playing" : ""
                      }`}
                      onClick={() => handleSpeakNotebook(entry.word)}
                      aria-label={`Nghe phát âm ${entry.word}`}
                      data-testid={`course-nb-speak-${idx}`}
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <p className="vf-cp-nb-meaning">
                    {entry.meaningVi}
                    {entry.meaningEn ? ` (${entry.meaningEn})` : ""}
                  </p>
                  {entry.exampleVi && (
                    <p className="vf-cp-nb-example">“{entry.exampleVi}”</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CoursePath;
