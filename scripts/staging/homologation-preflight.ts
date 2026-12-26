/**
 * Verificação prévia da homologação: sem rede, sem escrita, sem valores no log.
 *
 *   bun run homologacao:conferir -- --etapa=banco
 *   bun run homologacao:conferir -- --etapa=testes
 */
import { homologationProblems, type HomologationStage } from '../lib/homologation-preflight';

const stage = process.argv.find((arg) => arg.startsWith('--etapa='))?.slice('--etapa='.length);
if (stage !== 'banco' && stage !== 'testes') {
  console.error('Informe --etapa=banco ou --etapa=testes.');
  process.exit(2);
}

const problems = homologationProblems(stage satisfies HomologationStage);
if (problems.length > 0) {
  console.error(`❌ Homologação (${stage}): ${problems.length} pendência(s). Nada foi executado.`);
  problems.forEach((problem) => console.error(`   - ${problem}`));
  process.exit(1);
}
console.log(`✅ Homologação (${stage}): configuração coerente e alvo reconhecido como não-produção.`);
