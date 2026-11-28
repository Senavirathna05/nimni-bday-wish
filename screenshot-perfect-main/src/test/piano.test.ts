import { afterEach, describe, expect, it, vi } from "vitest";
import { AmbientPiano } from "@/lib/piano";

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe("Music playback", () => {
  it("mutes immediately when switched off and restarts when switched on", () => {
    vi.useFakeTimers();
    const setValueAtTime = vi.fn();
    const gain = { value: 0.2, cancelScheduledValues: vi.fn(), setValueAtTime, setTargetAtTime: vi.fn() };
    const disconnect = vi.fn();
    const node = () => ({ gain, connect: vi.fn().mockReturnThis(), disconnect });
    const context = { currentTime: 4, sampleRate: 10, state: "running", destination: {}, resume: vi.fn(), suspend: vi.fn(), close: vi.fn(), createGain: node,
      createDynamicsCompressor: () => ({ ...node(), threshold: { value: 0 }, ratio: { value: 0 } }),
      createBiquadFilter: () => ({ ...node(), frequency: { value: 0 } }),
      createConvolver: node,
      createBuffer: () => ({ getChannelData: () => new Float32Array(36) }),
    };
    vi.stubGlobal("AudioContext", function () { return context; });
    const piano = new AmbientPiano();
    piano.start();
    expect(piano.playing).toBe(true);
    piano.stop();
    expect(piano.playing).toBe(false);
    expect(setValueAtTime).toHaveBeenLastCalledWith(0, 4);
    expect(context.suspend).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
    piano.start();
    expect(piano.playing).toBe(true);
    expect(vi.getTimerCount()).toBe(1);
    piano.stop();
    piano.dispose();
    expect(context.close).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});