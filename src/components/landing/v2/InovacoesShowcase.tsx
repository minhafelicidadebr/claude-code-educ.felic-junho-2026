/**
 * InovacoesShowcase — 5 diferenciais reais da plataforma em cards premium
 * com glassmorphism sutil, bordas gradientes e "por que importa" curto.
 */
import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Brain, BadgeCheck, Trophy, Plug, GraduationCap } from 'lucide-react';

const INOVACOES = [
  {
    icon: Brain,
    tag: 'IA responsável',
    title: 'AlegrIA — mentora com contrato de governança',
    body: 'Copiloto de bem-estar em português, com limites clínicos duros, roteamento por política e redirecionamento imediato ao CVV 188 diante de sinais de crise.',
    why: 'Por que importa: o contrato de governança é público e auditável — você pode ler exatamente onde a IA para.',
    accent: '#2E7D5B',
  },
  {
    icon: BadgeCheck,
    tag: 'Credenciais verificáveis',
    title: 'Selos W3C VC + Open Badges 3.0',
    body: 'Cada conquista de estudante, docente e escola pode ser emitida como credencial verificável assinada criptograficamente — validável por qualquer instituição no mundo.',
    why: 'Por que importa: currículo socioemocional deixa de ser papel para virar prova auditável.',
    accent: '#C79A3B',
  },
  {
    icon: Trophy,
    tag: 'Gamificação pedagógica',
    title: 'Missões coletivas e ligas por turma',
    body: 'Sequência diária, missões cooperativas, boss battles semanais e ligas com promoção/rebaixamento — a mecânica que engaja adolescentes de verdade, mapeada à BNCC.',
    why: 'Por que importa: engajamento aluno e docente sobe sem gamificação de vitrine.',
    accent: '#B4452F',
  },
  {
    icon: Plug,
    tag: 'API pública',
    title: 'API v1 aberta com webhooks',
    body: 'REST documentada em OpenAPI 3.1, chaves rotacionáveis por escola/rede, webhooks para os principais sistemas acadêmicos do mercado, SSO com Google Workspace for Education.',
    why: 'Por que importa: você nunca fica preso ao fornecedor. Seus dados são seus.',
    accent: '#3B6FA0',
  },
  {
    icon: GraduationCap,
    tag: 'Microaprendizagem',
    title: 'Trilhas com repetição espaçada (SM-2)',
    body: 'A mesma engenharia do Duolingo aplicada à formação em bem-estar de docentes e famílias: 5 minutos por dia consolidam mais do que um curso presencial anual.',
    why: 'Por que importa: docentes aprendem sem sair da rotina — sem substituto, sem afastamento.',
    accent: '#7BA45C',
  },
];

export default function InovacoesShowcase() {
  const reduced = useReducedMotion();
  return (
    <section id="inovacoes" aria-labelledby="inovacoes-title" className="relative w-full px-6 md:px-10 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="font-plex text-[11px] tracking-[0.22em] uppercase inline-flex items-center gap-2" style={{ color: 'var(--verde-folha)' }}>
          <span className="inline-block h-px w-8" style={{ background: 'currentColor' }} />
          Cinco tecnologias, um só sistema
        </div>
        <h2
          id="inovacoes-title"
          className="mt-5 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]"
          style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
        >
          IA responsável, credencial verificável, gamificação real, API aberta e
          microaprendizagem — tudo no mesmo sistema operacional.
        </h2>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {INOVACOES.map((n, i) => {
            const Icon = n.icon;
            return (
              <motion.article
                key={n.title}
                initial={reduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 0.55, delay: i * 0.08 }}
                className="relative group rounded-3xl p-6 md:p-7 overflow-hidden"
                style={{
                  background: 'linear-gradient(160deg, rgba(250,247,240,.9), rgba(250,247,240,.55))',
                  border: '1px solid var(--nevoa)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: '0 20px 60px -35px rgba(14,59,46,.35)',
                }}
              >
                {/* borda gradiente sutil no hover */}
                <div
                  aria-hidden
                  className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `linear-gradient(135deg, ${n.accent}22, transparent 60%)`,
                  }}
                />
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-10 w-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${n.accent}18`, color: n.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-plex text-[10px] tracking-[0.2em] uppercase" style={{ color: n.accent }}>
                      {n.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 font-fraunces text-xl md:text-2xl leading-snug text-[color:var(--verde-mata)]">
                    {n.title}
                  </h3>
                  <p className="mt-3 font-sora text-[14.5px] leading-relaxed text-[color:var(--tinta)]/80">
                    {n.body}
                  </p>
                  <p className="mt-4 font-sora text-[13px] italic leading-relaxed text-[color:var(--tinta)]/65 border-l-2 pl-3" style={{ borderColor: n.accent }}>
                    {n.why}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
