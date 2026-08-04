import { describe, it, expect } from "vitest";
import {
  validateImportRow,
  validateImportFile,
  MAX_ROWS,
  type ValidationContext,
} from "./csv-import-validation";

function ctx(overrides: Partial<ValidationContext> = {}): ValidationContext {
  return {
    schoolId: "school-a",
    emailToSchool: new Map(),
    classByName: new Map(),
    seenInFile: new Set(),
    mode: "dry_run",
    ...overrides,
  };
}

describe("validateImportFile", () => {
  it("rejeita correlation_id ausente", () => {
    expect(validateImportFile([{ name: "A", email: "a@x.com" }], undefined).error).toBe("missing_correlation_id");
    expect(validateImportFile([{ name: "A", email: "a@x.com" }], 123).error).toBe("missing_correlation_id");
  });

  it("rejeita arquivo vazio", () => {
    const result = validateImportFile([], "corr-1");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("empty_file");
  });

  it("rejeita arquivo acima do limite de linhas", () => {
    const rows = Array.from({ length: MAX_ROWS + 1 }, (_, i) => ({ name: `N${i}`, email: `n${i}@x.com` }));
    const result = validateImportFile(rows, "corr-1");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("too_many_rows");
    expect(result.limit).toBe(MAX_ROWS);
    expect(result.received).toBe(MAX_ROWS + 1);
  });

  it("aceita arquivo dentro do limite com correlation_id valido", () => {
    const result = validateImportFile([{ name: "A", email: "a@x.com" }], "corr-1");
    expect(result.ok).toBe(true);
    expect(result.error).toBeUndefined();
  });
});

describe("validateImportRow", () => {
  it("marca linha sem nome como missing_name", () => {
    const r = validateImportRow({ email: "a@x.com" }, 1, ctx());
    expect(r.outcome).toBe("missing_name");
  });

  it("marca e-mail ausente ou malformado como invalid_email", () => {
    expect(validateImportRow({ name: "A" }, 1, ctx()).outcome).toBe("invalid_email");
    expect(validateImportRow({ name: "A", email: "nao-e-email" }, 1, ctx()).outcome).toBe("invalid_email");
    expect(validateImportRow({ name: "A", email: "a@b" }, 1, ctx()).outcome).toBe("invalid_email");
  });

  it("marca segunda ocorrencia do mesmo e-mail no arquivo como duplicate_in_file", () => {
    const shared = ctx();
    const first = validateImportRow({ name: "A", email: "dup@x.com" }, 1, shared);
    const second = validateImportRow({ name: "B", email: "DUP@x.com" }, 2, shared);
    expect(first.outcome).toBe("would_create");
    expect(second.outcome).toBe("duplicate_in_file");
  });

  it("marca usuario ja existente na mesma escola como exists_same_school", () => {
    const c = ctx({ emailToSchool: new Map([["a@x.com", "school-a"]]) });
    expect(validateImportRow({ name: "A", email: "a@x.com" }, 1, c).outcome).toBe("exists_same_school");
  });

  it("marca usuario pertencente a outro tenant como exists_other_school — nunca reatribui", () => {
    const c = ctx({ emailToSchool: new Map([["a@x.com", "school-b"]]) });
    const r = validateImportRow({ name: "A", email: "a@x.com" }, 1, c);
    expect(r.outcome).toBe("exists_other_school");
  });

  it("marca turma inexistente como class_not_found sem criar a turma implicitamente", () => {
    const r = validateImportRow({ name: "A", email: "a@x.com", class_name: "Turma Fantasma" }, 1, ctx());
    expect(r.outcome).toBe("class_not_found");
    expect(r.detail).toBe("Turma Fantasma");
  });

  it("resolve turma existente (case-insensitive) sem bloquear a linha", () => {
    const c = ctx({ classByName: new Map([["6o ano a", "class-id-1"]]) });
    const r = validateImportRow({ name: "A", email: "a@x.com", class_name: "6o Ano A" }, 1, c);
    expect(r.outcome).toBe("would_create");
  });

  it("modo dry_run retorna would_create, nunca created", () => {
    const r = validateImportRow({ name: "A", email: "a@x.com" }, 1, ctx({ mode: "dry_run" }));
    expect(r.outcome).toBe("would_create");
  });

  it("modo commit retorna created para linha valida", () => {
    const r = validateImportRow({ name: "A", email: "a@x.com" }, 1, ctx({ mode: "commit" }));
    expect(r.outcome).toBe("created");
  });

  it("normaliza e-mail e nome (trim + lowercase no e-mail)", () => {
    const r = validateImportRow({ name: "  Ana  ", email: "  Ana@X.COM  " }, 1, ctx());
    expect(r.email).toBe("ana@x.com");
    expect(r.outcome).toBe("would_create");
  });
});
