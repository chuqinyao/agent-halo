import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../app/App";
import { useAppStore } from "../stores/appStore";
import { defaultSettings } from "../types/settings";

beforeEach(() => {
  useAppStore.setState({
    expanded: true,
    hydrated: true,
    settings: { ...defaultSettings, onboardingComplete: true },
    messages: [],
    tools: [],
    approvals: [],
    attachments: [],
    status: "idle",
    statusMessage: "",
    input: "",
    error: undefined,
    controller: undefined,
  });
});

describe("AgentHalo UI", () => {
  it("collapses and expands the island", async () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText("Collapse"));
    expect(await screen.findByLabelText("Expand AgentHalo")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Expand AgentHalo"));
    expect(await screen.findByPlaceholderText("Ask an agent…")).toBeInTheDocument();
  });

  it("switches language through settings state", async () => {
    await useAppStore.getState().updateSettings({ language: "zh-CN" });
    render(<App />);
    expect(screen.getByPlaceholderText("向智能体提问…")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("设置"));
    expect(screen.getAllByRole("button", { name: "退出 AgentHalo" })).toHaveLength(2);
    expect(screen.getByText("配置导入与导出")).toBeInTheDocument();
  });
});
