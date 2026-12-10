import { describe, expect, it, vi } from "vitest";
import type { KeyboardEvent } from "react";
import { onActivateKey } from "./activate-on-key";

function key(k: string, sameTarget = true) {
  const el = {};
  return {
    key: k,
    target: el,
    currentTarget: sameTarget ? el : {},
    preventDefault: vi.fn(),
  } as unknown as KeyboardEvent<HTMLElement>;
}

describe("onActivateKey — teclado equivalente ao clique", () => {
  it("Enter e Espaço disparam a ação e evitam o scroll da página", () => {
    const action = vi.fn();
    const handler = onActivateKey(action);
    const enter = key("Enter");
    const space = key(" ");
    handler(enter);
    handler(space);
    expect(action).toHaveBeenCalledTimes(2);
    expect(enter.preventDefault).toHaveBeenCalled();
    expect(space.preventDefault).toHaveBeenCalled();
  });

  it("outras teclas não fazem nada", () => {
    const action = vi.fn();
    onActivateKey(action)(key("Tab"));
    onActivateKey(action)(key("a"));
    expect(action).not.toHaveBeenCalled();
  });

  it("não sequestra teclas vindas de um filho focável", () => {
    const action = vi.fn();
    onActivateKey(action)(key("Enter", false));
    expect(action).not.toHaveBeenCalled();
  });
});
