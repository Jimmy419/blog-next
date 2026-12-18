import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatWindow } from "./ChatWindowTwo";

const chunks = vi.hoisted(() => [
  { ops: { value: { id: "run-1" } } },
  {
    ops: {
      value: {
        logs: {
          FinalSourceRetriever: {
            final_output: {
              documents: [
                {
                  metadata: {
                    source: "https://example.com",
                    title: "Example",
                    images: ["https://example.com/a.png"],
                  },
                },
              ],
            },
          },
        },
        final_output: "Hello answer",
      },
    },
  },
]);

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("langchain/runnables/remote", () => ({
  RemoteRunnable: vi.fn().mockImplementation(() => ({
    streamLog: vi.fn(async function* () {
      yield* chunks;
    }),
  })),
}));

vi.mock("@langchain/core/utils/json_patch", () => ({
  applyPatch: vi.fn((_doc: unknown, ops: { value: unknown }) => ({
    newDocument: ops.value,
  })),
}));

describe("ChatWindowTwo 消息流式更新 effect", () => {
  it("发送问题后追加用户消息，并只生成一条助手消息", async () => {
    const user = userEvent.setup();
    render(<ChatWindow apiBaseUrl="http://test.local" />);

    await user.type(screen.getByPlaceholderText("Ask anything..."), "my question");
    await user.click(screen.getByRole("button", { name: "Send" }));

    // The user message is appended synchronously before streaming starts.
    expect(await screen.findByText("my question")).toBeInTheDocument();

    // The assistant message must appear exactly once: the effect appends it
    // on the first messageDetector change and updates it on completion
    // instead of pushing a duplicate.
    expect(await screen.findByText("Hello answer")).toBeInTheDocument();
    expect(screen.getAllByText("Hello answer")).toHaveLength(1);

    // Source images are forwarded to ChatMessageBubble and render with alt.
    expect(screen.getByAltText("Source image")).toBeInTheDocument();
  });
});
