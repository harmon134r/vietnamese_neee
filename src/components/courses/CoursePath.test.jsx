import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("../../lib/speech", () => ({
  speakVietnamese: vi.fn(() => Promise.resolve({ source: "api" })),
  stopSpeaking: vi.fn(),
  prefetchVietnamese: vi.fn(),
  getSelectedVoice: vi.fn(() => "random"),
}));

import { CoursePath } from "./CoursePath";
import {
  ALL_COURSE_LESSONS,
  COURSE_PARTS,
  computeCourseProgress,
} from "../../data";
import { GAME_TYPES, createEmptySkillProgress } from "../../lib/contracts";
import { speakVietnamese } from "../../lib/speech";

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage?.clear?.();
  window.scrollTo = vi.fn();
});

afterEach(() => {
  cleanup();
  window.localStorage?.clear?.();
});

describe("Course Curriculum Data Integrity", () => {
  it("contains 4 sequential Parts with 20 valid lessons, non-empty notebooks, and jump tests", () => {
    expect(COURSE_PARTS.length).toBe(4);
    expect(ALL_COURSE_LESSONS.length).toBe(20);

    const seenLessonIds = new Set();
    const seenExerciseIds = new Set();

    COURSE_PARTS.forEach((part, pIdx) => {
      expect(part.lessons.length).toBe(5);
      expect(Array.isArray(part.notebook)).toBe(true);
      expect(part.notebook.length).toBeGreaterThanOrEqual(6);
      if (pIdx > 0) {
        expect(Array.isArray(part.jumpTest)).toBe(true);
        expect(part.jumpTest.length).toBeGreaterThanOrEqual(4);
      }

      const validateExercise = (ex) => {
        expect(seenExerciseIds.has(ex.id)).toBe(false);
        seenExerciseIds.add(ex.id);
        if (ex.type === "sentence-build") {
          expect(ex.chunks.join(" ")).toBe(ex.targetSentenceVi);
        } else if (ex.type === "match-pairs") {
          expect(ex.pairs.length).toBe(4);
        } else {
          expect(Array.isArray(ex.options)).toBe(true);
          expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex).toBeLessThan(ex.options.length);
        }
      };

      for (const lesson of part.lessons) {
        expect(seenLessonIds.has(lesson.id)).toBe(false);
        seenLessonIds.add(lesson.id);
        expect(lesson.exercises.length).toBe(5);
        lesson.exercises.forEach(validateExercise);
      }
      if (Array.isArray(part.jumpTest)) {
        part.jumpTest.forEach(validateExercise);
      }
    });
  });

  it("computeCourseProgress unlocks sequentially one lesson at a time", () => {
    const empty = computeCourseProgress({});
    expect(empty.completedCount).toBe(0);
    expect(empty.activeLessonId).toBe("p1-l1");
    expect(empty.unlockedLessonIds.has("p1-l1")).toBe(true);
    expect(empty.unlockedLessonIds.has("p1-l2")).toBe(false);

    const afterOne = computeCourseProgress({
      "p1-l1": { stars: 3, bestAccuracy: 100 },
    });
    expect(afterOne.completedCount).toBe(1);
    expect(afterOne.activeLessonId).toBe("p1-l2");
    expect(afterOne.unlockedLessonIds.has("p1-l1")).toBe(true);
    expect(afterOne.unlockedLessonIds.has("p1-l2")).toBe(true);
    expect(afterOne.unlockedLessonIds.has("p1-l3")).toBe(false);
  });
});

describe("CoursePath & Sequential Lesson Runner UI", () => {
  it("renders PHẦN 1–4 stages, highlights active Lesson 1, blocks locked Lesson 2, and opens Sổ từ vựng with TTS", async () => {
    render(
      <CoursePath
        user={{ id: "user-1" }}
        gameHistory={[]}
        skillProgress={{ ...createEmptySkillProgress(), xp: 100 }}
      />
    );

    expect(screen.getByTestId("course-part-part-1")).toBeInTheDocument();
    expect(screen.getByTestId("course-part-part-4")).toBeInTheDocument();

    expect(screen.getByTestId("course-node-p1-l1")).toHaveAttribute(
      "data-status",
      "active"
    );
    expect(screen.getByTestId("course-node-p1-l2")).toHaveAttribute(
      "data-status",
      "locked"
    );

    // Clicking locked Lesson 2 stays on path and displays lock hint
    fireEvent.click(screen.getByTestId("course-node-p1-l2"));
    expect(screen.getByTestId("course-locked-hint")).toHaveTextContent(
      /Hoàn thành bài trước để mở khóa/i
    );
    expect(screen.queryByTestId("course-lesson-runner")).not.toBeInTheDocument();

    // Clicking circular "Sổ từ vựng" opens Part notebook and plays TTS
    fireEvent.click(screen.getByTestId("course-notebook-btn-part-1"));
    const modal = screen.getByTestId("course-notebook-modal");
    expect(modal).toBeInTheDocument();
    expect(within(modal).getByText("rất vui được làm quen")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(within(modal).getByTestId("course-nb-speak-0"));
    });
    expect(speakVietnamese).toHaveBeenCalledWith(
      "rất vui được làm quen",
      expect.any(Object)
    );

    fireEvent.click(screen.getByTestId("course-notebook-close"));
    expect(
      screen.queryByTestId("course-notebook-modal")
    ).not.toBeInTheDocument();
  });

  it("plays through all 5 steps of Lesson 1, persists completion, and unlocks Lesson 2 sequentially", async () => {
    const onCompleteSession = vi.fn().mockResolvedValue(undefined);
    render(
      <CoursePath
        user={{ id: "user-2" }}
        gameHistory={[]}
        skillProgress={createEmptySkillProgress()}
        onCompleteSession={onCompleteSession}
      />
    );

    fireEvent.click(screen.getByTestId("course-node-p1-l1"));
    const runner = screen.getByTestId("course-lesson-runner");
    expect(runner).toBeInTheDocument();

    const lesson1 = ALL_COURSE_LESSONS[0];

    // Step 1: listen-choice
    fireEvent.click(
      screen.getByTestId(`course-opt-${lesson1.exercises[0].correctIndex}`)
    );
    fireEvent.click(screen.getByTestId("course-check-btn"));
    fireEvent.click(screen.getByTestId("course-next-btn"));

    // Step 2: fill-blank
    fireEvent.click(
      screen.getByTestId(`course-opt-${lesson1.exercises[1].correctIndex}`)
    );
    fireEvent.click(screen.getByTestId("course-check-btn"));
    fireEvent.click(screen.getByTestId("course-next-btn"));

    // Step 3: match-pairs (solve all 4 pairs)
    for (const pair of lesson1.exercises[2].pairs) {
      fireEvent.click(screen.getByTestId(`course-match-left-${pair.id}`));
      fireEvent.click(screen.getByTestId(`course-match-right-${pair.id}`));
    }
    fireEvent.click(screen.getByTestId("course-next-btn"));

    // Step 4: sentence-build (place chunks in canonical order by matching text)
    const bank = screen.getByTestId("course-build-bank");
    for (const chunkText of lesson1.exercises[3].chunks) {
      const btn = within(bank).getByRole("button", { name: chunkText });
      fireEvent.click(btn);
    }
    fireEvent.click(screen.getByTestId("course-check-btn"));
    fireEvent.click(screen.getByTestId("course-next-btn"));

    // Step 5: context-choice
    fireEvent.click(
      screen.getByTestId(`course-opt-${lesson1.exercises[4].correctIndex}`)
    );
    fireEvent.click(screen.getByTestId("course-check-btn"));
    await act(async () => {
      fireEvent.click(screen.getByTestId("course-next-btn"));
    });

    // Completion screen appears and session callback persists to cloud
    expect(screen.getByTestId("course-lesson-complete")).toBeInTheDocument();
    expect(onCompleteSession).toHaveBeenCalledTimes(1);
    expect(onCompleteSession).toHaveBeenCalledWith(
      expect.objectContaining({
        gameType: GAME_TYPES.COURSE_LESSON,
        accuracy: 100,
        details: expect.objectContaining({
          lessonId: "p1-l1",
          stars: 3,
          unlockedLessonIds: ["p1-l1"],
        }),
      })
    );

    // Return to path -> Lesson 1 is completed and Lesson 2 is now active!
    fireEvent.click(screen.getByTestId("course-complete-back-btn"));
    expect(screen.getByTestId("course-node-p1-l1")).toHaveAttribute(
      "data-status",
      "completed"
    );
    expect(screen.getByTestId("course-node-p1-l2")).toHaveAttribute(
      "data-status",
      "active"
    );
  });

  it("restores completed lessons from cloud gameHistory (D1/Supabase) across devices", () => {
    render(
      <CoursePath
        user={{ id: "user-cloud" }}
        gameHistory={[
          {
            id: "sess-1",
            gameType: GAME_TYPES.COURSE_LESSON,
            accuracy: 92,
            details: {
              lessonId: "p1-l1",
              stars: 3,
              unlockedLessonIds: ["p1-l1"],
            },
            createdAt: "2026-12-01T10:00:00.000Z",
          },
        ]}
        skillProgress={createEmptySkillProgress()}
      />
    );

    expect(screen.getByTestId("course-node-p1-l1")).toHaveAttribute(
      "data-status",
      "completed"
    );
    expect(screen.getByTestId("course-node-p1-l2")).toHaveAttribute(
      "data-status",
      "active"
    );
  });
});
