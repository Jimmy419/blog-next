import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChatMessageBubble } from "./ChatMessageBubble";

describe("ChatMessageBubble 来源图片渲染", () => {
  it("助手消息携带来源图片时渲染带 alt 的 img 元素", () => {
    render(
      <ChatMessageBubble
        message={{
          id: "1",
          content: "answer",
          role: "assistant",
          sources: [
            {
              url: "https://example.com",
              title: "Example",
              images: [
                "https://example.com/a.png",
                "https://example.com/b.png",
              ],
            },
          ],
        }}
        aiEmoji="🦜"
        isMostRecent
        messageCompleted
        apiBaseUrl="http://test.local"
      />,
    );

    const images = screen.getAllByAltText("Source image");
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute("src", "https://example.com/a.png");
    expect(images[1]).toHaveAttribute("src", "https://example.com/b.png");
  });

  it("来源没有图片时不渲染 img 元素", () => {
    const { container } = render(
      <ChatMessageBubble
        message={{
          id: "1",
          content: "answer",
          role: "assistant",
          sources: [
            { url: "https://example.com", title: "Example", images: [] },
          ],
        }}
        aiEmoji="🦜"
        isMostRecent
        messageCompleted
        apiBaseUrl="http://test.local"
      />,
    );

    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("消息未完成时不渲染来源图片", () => {
    const { container } = render(
      <ChatMessageBubble
        message={{
          id: "1",
          content: "answer",
          role: "assistant",
          sources: [
            {
              url: "https://example.com",
              title: "Example",
              images: ["https://example.com/a.png"],
            },
          ],
        }}
        aiEmoji="🦜"
        isMostRecent
        messageCompleted={false}
        apiBaseUrl="http://test.local"
      />,
    );

    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("用户消息直接渲染文本内容", () => {
    render(
      <ChatMessageBubble
        message={{ id: "1", content: "hello", role: "user" }}
        aiEmoji="🦜"
        isMostRecent
        messageCompleted
        apiBaseUrl="http://test.local"
      />,
    );

    expect(screen.getByText("hello")).toBeInTheDocument();
  });
});
