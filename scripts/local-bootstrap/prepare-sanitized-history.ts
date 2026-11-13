import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { sanitizeMigrationHistory, type SourceMigration } from "./sanitize";

async function main() {
  const root = process.cwd();
  const sourceDir = path.join(root, "supabase", "migrations");
  const artifactDir = path.join(root, "supabase", ".temp", "onda1-sanitized-bootstrap");
  const artifactMigrationsDir = path.join(artifactDir, "migrations");

  try {
    await access(artifactDir);
    throw new Error("Artefato existente; não será sobrescrito.");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const names = (await readdir(sourceDir)).filter((name) => name.endsWith(".sql")).sort();
  const source: SourceMigration[] = await Promise.all(
    names.map(async (name) => ({ name, contents: await readFile(path.join(sourceDir, name)) })),
  );
  const prepared = sanitizeMigrationHistory(source);

  await mkdir(artifactMigrationsDir, { recursive: true });
  await Promise.all(
    prepared.migrations.map(({ name, contents }) => writeFile(path.join(artifactMigrationsDir, name), contents, { flag: "wx" })),
  );
  await writeFile(path.join(artifactDir, "manifest.json"), `${JSON.stringify(prepared.report, null, 2)}\n`, { flag: "wx" });
  await writeFile(
    path.join(artifactDir, "STATUS.txt"),
    "MIGRATIONS-ONLY REVIEW ARTIFACT. Not a Supabase project. Not applied. Do not run until external-effect isolation and memory gates pass.\n",
    { flag: "wx" },
  );

  console.log(
    `Preparação concluída: ${prepared.report.sourceMigrationCount} migrations, ` +
      `${prepared.report.transformedMigrationCount} sanitizadas, ` +
      `${prepared.report.syntheticFixtureRowCount} linhas sintéticas. Sem execução de banco.`,
  );
  console.log(`Artefato de revisão: ${path.relative(root, artifactDir)}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "erro sem detalhe";
  console.error(`Preparação interrompida: ${message}`);
  process.exitCode = 1;
});
