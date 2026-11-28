import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Intro } from "@/components/birthday/Intro";

vi.mock("@/components/birthday/MagicField", () => ({ MagicField: () => null, Flower: () => null }));

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Birthday introduction reading time", () => {
  it("waits through all three reading intervals before opening home", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<Intro onDone={onDone} />);
    act(() => { vi.advanceTimersByTime(8000); });
    expect(onDone).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(9000); });
    expect(onDone).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(9999); });
    expect(onDone).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});