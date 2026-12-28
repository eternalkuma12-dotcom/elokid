import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DanhVanPanel } from "../components/elokid/DanhVanPanel";
import type { SR } from "../lib/speech-recognition";

let last: SR;
class FakeRecognition {
  onresult = null;
  onerror = null;
  onend = null;
  start = vi.fn();
  stop = vi.fn();
  constructor() {
    last = this as unknown as SR;
  }
}
const hear = (transcript: string) =>
  act(() =>
    last.onresult?.({
      resultIndex: 0,
      results: [Object.assign([{ transcript }], { isFinal: true })],
    }),
  );
const tap = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("DanhVanPanel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", FakeRecognition);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it("advances once when a correct answer and Bỏ qua land on the same step", () => {
    render(<DanhVanPanel word="CÁ" />);
    tap("Bấm để nói");
    hear("cờ");
    tap("Bỏ qua");
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText("Vần: đọc “a”")).toBeTruthy();
  });
  it("ignores a late result after the step was skipped", () => {
    render(<DanhVanPanel word="CÁ" />);
    tap("Bấm để nói");
    tap("Bỏ qua");
    hear("cờ");
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText("Vần: đọc “a”")).toBeTruthy();
  });
  it("finishes after every step", () => {
    render(<DanhVanPanel word="CÁ" />);
    for (const part of ["cờ", "a", "ca", "cá"]) {
      tap("Bấm để nói");
      hear(part);
      act(() => vi.advanceTimersByTime(1000));
    }
    expect(screen.getByText(/Bé đã đánh vần xong từ CÁ/)).toBeTruthy();
  });
  it("explains a blocked microphone", () => {
    render(<DanhVanPanel word="CÁ" />);
    tap("Bấm để nói");
    act(() => last.onerror?.({ error: "not-allowed" }));
    expect(screen.getByText(/Bé chưa cho phép dùng micro/)).toBeTruthy();
  });
});
