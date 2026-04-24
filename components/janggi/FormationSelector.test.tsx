import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { FormationSelector } from "./FormationSelector";

describe("FormationSelector", () => {
  it("네 개의 포진 카드를 렌더한다", () => {
    const { getAllByRole } = render(
      <FormationSelector side="han" onSelect={() => {}} />,
    );
    expect(getAllByRole("button")).toHaveLength(4);
  });

  it("카드 클릭 시 onSelect에 chim 코드를 전달", () => {
    const onSelect = vi.fn();
    const { getByRole } = render(
      <FormationSelector side="han" onSelect={onSelect} />,
    );
    fireEvent.click(getByRole("button", { name: /원앙마/ }));
    expect(onSelect).toHaveBeenCalledWith("마상상마");
  });

  it("side에 따라 안내 텍스트가 바뀐다", () => {
    const { queryByText, rerender } = render(
      <FormationSelector side="han" onSelect={() => {}} />,
    );
    expect(queryByText(/한.*포진/)).not.toBeNull();
    rerender(<FormationSelector side="cho" onSelect={() => {}} />);
    expect(queryByText(/초.*포진/)).not.toBeNull();
  });
});
