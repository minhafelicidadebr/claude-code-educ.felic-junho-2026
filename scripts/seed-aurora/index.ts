/**
 * Bloco D — orquestrador do seed "Colégio Aurora".
 *
 * Uso:
 *   SEED_TARGET=staging SUPABASE_SERVICE_ROLE_KEY=... bun run seed:aurora
 *   SEED_TARGET=staging SUPABASE_SERVICE_ROLE_KEY=... bun run seed:aurora -- --wipe
 *
 * --wipe apaga SOMENTE os dados do org_id "colegio-aurora" (nunca um
 * TRUNCATE global) e sai sem re-semear — rode de novo sem --wipe depois.
 */
import { assertSeedEnvironmentIsSafe } from './00-guard';
import { createAdminClient } from './supabase-admin';
import { seedOrgAndPeople } from './01-org-people';
import { seedCheckIns } from './02-checkins-perma';
import { seedDiagnostics } from './03-diagnostics';
import { seedGamification } from './04-gamification';
import { seedEvidenceAndNR1 } from './05-evidence-nr1';
import { seedAILogs } from './06-ai-logs';
import { seedCredentials } from './07-credentials';
import { SCHOOL, VOLUME_TARGETS } from './config';

async function wipeAuroraData() {
  const admin = createAdminClient();
  console.log(`[seed-aurora] --wipe: apagando dados de "${SCHOOL.slug}"...`);

  const { data: org } = await admin.from('organizations').select('id').eq('slug', SCHOOL.slug).maybeSingle();
  if (!org) {
    console.log('[seed-aurora] Nenhum dado existente para apagar (organization não encontrada). Nada a fazer.');
    return;
  }

  const { data: members } = await admin.from('org_members').select('user_id').eq('org_id', org.id);
  const userIds = (members ?? []).map((m) => m.user_id);

  const userScopedTables = [
    'check_ins', 'diagnostic_results', 'gamification_stats', 'missions_completed',
    'badges_earned', 'weekly_xp', 'ai_chat_sessions', 'ai_interaction_log',
    'verifiable_credentials', 'evidence_items',
  ] as const;
  for (const table of userScopedTables) {
    if (userIds.length === 0) break;
    await admin.from(table).delete().in('user_id', userIds);
  }

  const { data: plans } = await admin.from('nr1_action_plans').select('id').eq('school_id', SCHOOL.slug);
  const planIds = (plans ?? []).map((p) => p.id);
  if (planIds.length > 0) {
    await admin.from('nr1_action_evidences').delete().in('action_id', planIds);
  }
  await admin.from('nr1_action_plans').delete().eq('school_id', SCHOOL.slug);

  const { data: battles } = await admin.from('boss_battles').select('id').eq('school_id', SCHOOL.slug);
  const battleIds = (battles ?? []).map((b) => b.id);
  if (battleIds.length > 0) {
    await admin.from('boss_damage_log').delete().in('battle_id', battleIds);
  }
  await admin.from('boss_battles').delete().eq('school_id', SCHOOL.slug);

  // seasons não tem school_id (é uma tabela global) — escopo por nome
  // exato das 2 temporadas que este seed cria. Nunca apagar por padrão
  // amplo aqui: colidiria com temporadas reais de outras escolas.
  await admin.from('seasons').delete().in('name', ['Jornada Ubuntu', 'Expedição Ikigai']);

  const { data: classTeams } = await admin.from('class_teams').select('id').eq('school_id', SCHOOL.slug);
  for (const team of classTeams ?? []) {
    await admin.from('class_team_members').delete().eq('team_id', team.id);
  }
  await admin.from('class_teams').delete().eq('school_id', SCHOOL.slug);
  await admin.from('school_nodes').delete().eq('school_id', SCHOOL.slug);
  await admin.from('org_members').delete().eq('org_id', org.id);

  // Apagar o auth.users remove profiles em cascata (ON DELETE CASCADE).
  for (const userId of userIds) {
    await admin.auth.admin.deleteUser(userId);
  }

  await admin.from('organizations').delete().eq('id', org.id);
  console.log(`[seed-aurora] Apagados: ${userIds.length} pessoas, ${planIds.length} planos NR-1, ${battleIds.length} boss battles.`);
}

async function main() {
  assertSeedEnvironmentIsSafe();

  if (process.argv.includes('--wipe')) {
    await wipeAuroraData();
    return;
  }

  const admin = createAdminClient();
  const startedAt = Date.now();

  console.log('[seed-aurora] Fase 1/7 — organização, escola, turmas e pessoas...');
  const org = await seedOrgAndPeople(admin);
  console.log(`  ✅ ${org.staff.length} staff + ${org.students.length} estudantes em ${org.classes.length} turmas`);

  console.log('[seed-aurora] Fase 2/7 — check-ins PERMA+V (12 meses)...');
  const checkIns = await seedCheckIns(admin, org);
  console.log(`  ✅ ${checkIns.total} check-ins`);

  console.log('[seed-aurora] Fase 3/7 — diagnósticos COPSOQ (ondas M1/M11)...');
  const diagnostics = await seedDiagnostics(admin, org);
  console.log(`  ✅ M1: ${diagnostics.wave1Respondents} respondentes · M11: ${diagnostics.wave2Respondents} respondentes`);

  console.log('[seed-aurora] Fase 4/7 — gamificação (XP, streaks, temporadas, boss battle)...');
  const gamification = await seedGamification(admin, org, checkIns);
  console.log(`  ✅ ${gamification.statsRows} stats · ${gamification.missionRows} missões · ${gamification.badgeRows} badges · ${gamification.weeklyXpRows} linhas de weekly_xp`);

  console.log('[seed-aurora] Fase 5/7 — evidence engine + inventário NR-1...');
  const evidence = await seedEvidenceAndNR1(admin, org);
  console.log(`  ✅ ${evidence.practiceCount} práticas (${evidence.measuredCount} medidas) · ${evidence.nr1PlanCount} planos NR-1 · ${evidence.nr1EvidenceCount} evidências NR-1`);

  console.log('[seed-aurora] Fase 6/7 — conversas com a IA mentora...');
  const aiLogs = await seedAILogs(admin, org);
  console.log(`  ✅ ${aiLogs.sessions} sessões · ${aiLogs.interactions} interações logadas`);

  console.log('[seed-aurora] Fase 7/7 — credenciais verificáveis...');
  const credentials = await seedCredentials(admin, org, checkIns);
  console.log(`  ✅ ${credentials.total} credenciais emitidas`);

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log('\n[seed-aurora] ══════════ RELATÓRIO FINAL ══════════');
  console.log(`  Tempo total: ${elapsedSec}s`);
  console.log(`  Check-ins:      ${checkIns.total} (alvo: ~${VOLUME_TARGETS.checkIns})`);
  console.log(`  Sessões missão: ${gamification.missionRows} (alvo: ~${VOLUME_TARGETS.missionSessions})`);
  console.log(`  Conversas IA:   ${aiLogs.sessions} (alvo: ~${VOLUME_TARGETS.aiConversations})`);
  console.log(`  Credenciais:    ${credentials.total} (alvo: ~${VOLUME_TARGETS.credentials})`);
  console.log('[seed-aurora] Concluído. Ver narrative.md para o roteiro comercial.');
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
