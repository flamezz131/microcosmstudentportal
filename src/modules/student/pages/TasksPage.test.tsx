import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import TasksPage from "./TasksPage";

describe("Tasks page", () => {
  it("lists tasks and filters them by status", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>,
    );
    expect(
      await screen.findByText("Label 50 new cattle images"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Annotate 30 camera-trap images"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Blocked/ }));
    expect(
      screen.getByText("Annotate 30 camera-trap images"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Label 50 new cattle images"),
    ).not.toBeInTheDocument();
  });
});
