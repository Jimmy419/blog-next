import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChatWindow } from "./ChatWindow";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

describe("ChatWindow 页脚 View Source 图标", () => {
  it("使用内联 SVG 渲染 GitHub 图标，不再依赖缺失的图片文件", () => {
    const { container } = render(<ChatWindow apiBaseUrl="http://test.local" />);

    expect(screen.getByText("View Source")).toBeInTheDocument();
    expect(screen.getByText("Open Playground")).toBeInTheDocument();

    const svg = container.querySelector('svg[viewBox="0 0 16 16"]');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-hidden", "true");

    // The footer previously pointed at /images/github-mark.svg, which does
    // not exist in public/. It must not render any <img> element anymore.
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });
});
