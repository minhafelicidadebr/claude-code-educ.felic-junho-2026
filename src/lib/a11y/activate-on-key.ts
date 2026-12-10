import type { KeyboardEvent } from "react";

/**
 * Para elementos não-nativos clicáveis (card inteiro que navega, flashcard
 * que vira): Enter e Espaço disparam a mesma ação do clique, como num
 * <button>. Use junto com role="button" e tabIndex={0} (WCAG 2.1.1).
 * Prefira <button>/<Link> quando o layout permitir.
 */
export function onActivateKey(action: () => void) {
  return (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return; // não sequestra teclas de filhos focáveis
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };
}

