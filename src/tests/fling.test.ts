import { describe, it, expect } from "vitest";
import { flingOffset, projectRate } from "../common/fling";
describe("fling", () => {
  it("slow release does not fling", () => {
    expect(flingOffset([0.01, 0.01], [1, 1])).toEqual([0, 0]);
  });
  it("direction preserved at any angle", () => {
    const [x, y] = flingOffset([0.3, 0.1], [1, -1]);
    expect(y / x).toBeCloseTo(-1 / 3, 10);
  });
  it("hard fling capped", () => {
    const [x] = flingOffset([10, 0], [1, 0]);
    const [y] = flingOffset([5, 0], [1, 0]);
    expect(x).toBeCloseTo(y, 10);
  });
  it("spin projection capped and proportional", () => {
    expect(projectRate(1)).toBeCloseTo(0.25);
    expect(projectRate(100)).toBeCloseTo(0.5);
    expect(projectRate(-100)).toBeCloseTo(-0.5);
  });
});
