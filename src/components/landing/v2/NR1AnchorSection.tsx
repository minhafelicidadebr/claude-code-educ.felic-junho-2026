/**
 * NR1AnchorSection — Âncora B2B: NR-1 como dor real do gestor.
 * Mostra o pipeline COPSOQ → Inventário → Plano → Evidências → Dashboard.
 * CTA principal: Radar NR-1 gratuito em 3 min.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ClipboardList, ListChecks, CalendarClock, FileCheck2, LayoutDashboard,
  ArrowRight, ShieldAlert, Gavel,
} from 'lucide-react';
import gestoraImg from '@/assets/landing-v2/gestora-dashboard.jpg';

const STAGES = [
  { icon: ClipboardList, title: 'COPSOQ II', body: 'Diagnóstico psicossocial aplicado com validação científica e mapeado à NR-1.' },
  { icon: ListChecks, title: 'Inventário de riscos', body: 'Gerado automaticamente a partir das respostas, no formato exigido pelo GRO.' },
  { icon: CalendarClock, title: 'Plano de ação', body: 'Responsáveis, prazos e trilha de auditoria — não uma planilha à parte.' },
  { icon: FileCheck2, title: 'Evidências', body: 'Uploads validados por revisão, com carimbo temporal para o MTE.' },
  { icon: LayoutDashboard, title: 'Dashboard de conformidade', body: 'Painel executivo com score de maturidade, alertas e comparativo por unidade.' },
];

export default function NR1AnchorSection() {
  const reduced = useReducedMotion();

  return (
    <section id="nr1-ancora" aria-labelledby="nr1-ancora-title" className="relative w-full px-6 md:px-10 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-12 lg:gap-16 items-center">
          {/* Texto */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-plex text-[11px] tracking-[0.2em] uppercase"
              style={{ background: 'rgba(180,69,47,.1)', color: 'var(--alerta-nr1)', border: '1px solid rgba(180,69,47,.3)' }}>
              <ShieldAlert className="h-3 w-3" /> Sua escola já cumpre a NR-1?
            </div>

            <h2
              id="nr1-ancora-title"
              className="mt-6 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.02]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)' }}
            >
              A fiscalização de riscos psicossociais é <span style={{ color: 'var(--alerta-nr1)' }}>lei desde 2025</span>.
              Escolas são o caso mais sensível.
            </h2>

            <p className="mt-6 font-sora text-[17px] leading-relaxed text-[color:var(--tinta)]/80 max-w-xl">
              A NR-1 exige inventário, plano de ação e evidências para riscos
              psicossociais no seu GRO. Multa por autuação, passivo trabalhista e
              rotatividade docente não são cenários — são conta certa.
            </p>

            <p className="mt-4 font-sora text-[15px] leading-relaxed text-[color:var(--tinta)]/70 max-w-xl">
              A boa notícia: o Game da Felicidade já opera o pipeline inteiro. Você começa
              pelo Radar gratuito — 3 minutos, sem cadastro, PDF executivo na hora.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/radar"
                className="inline-flex items-center gap-2 rounded-full font-sora font-semibold px-6 py-3.5 text-[15px] transition-all hover:translate-y-[-1px]"
                style={{ background: 'var(--alerta-nr1)', color: '#FAF7F0', boxShadow: '0 10px 30px -12px rgba(180,69,47,.55)' }}
              >
                <Gavel className="h-4 w-4" />
                Fazer o Radar NR-1 gratuito — 3 minutos
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/nr1"
                className="inline-flex items-center gap-2 rounded-full font-sora font-medium px-5 py-3.5 text-[15px] border"
                style={{ color: 'var(--verde-mata)', borderColor: 'rgba(14,59,46,.25)' }}
              >
                Ver o painel NR-1 completo
              </Link>
            </div>

            <p className="mt-4 font-plex text-[11px] tracking-wider uppercase text-[color:var(--tinta)]/50">
              Base normativa: NR-1 § 1.5 (2025) · Portaria MTP 423/2021 · ISO 45003
            </p>
          </div>

          {/* Imagem */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-3xl" style={{ boxShadow: '0 40px 80px -40px rgba(14,59,46,.5)' }}>
              <img
                src={gestoraImg}
                alt="Gestora escolar analisando painel de conformidade NR-1 em um tablet"
                width={1280}
                height={1024}
                loading="lazy"
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, rgba(14,59,46,.1) 0%, rgba(14,59,46,.35) 100%)' }} />
            </div>
          </div>
        </div>

        {/* Pipeline */}
        <div className="mt-20">
          <div className="font-plex text-[11px] tracking-[0.22em] uppercase inline-flex items-center gap-2" style={{ color: 'var(--verde-folha)' }}>
            <span className="inline-block h-px w-8" style={{ background: 'currentColor' }} />
            Pipeline de conformidade
          </div>
          <h3 className="mt-4 font-fraunces text-2xl md:text-3xl font-semibold text-[color:var(--verde-mata)] max-w-3xl">
            Cinco etapas. Um único sistema. Zero planilha paralela.
          </h3>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STAGES.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.title}
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-10%' }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="relative rounded-2xl p-5"
                  style={{ background: 'var(--papel-fibra)', border: '1px solid var(--nevoa)' }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="h-9 w-9 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(46,125,91,.12)', color: 'var(--verde-mata)' }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-plex text-[10px] tracking-widest uppercase text-[color:var(--tinta)]/50">
                      0{i + 1}
                    </span>
                  </div>
                  <h4 className="mt-4 font-fraunces text-lg text-[color:var(--verde-mata)]">{s.title}</h4>
                  <p className="mt-2 font-sora text-[13px] leading-relaxed text-[color:var(--tinta)]/75">{s.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
