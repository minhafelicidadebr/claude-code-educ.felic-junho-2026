import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles, ShieldCheck, Gamepad2, ArrowRight, TrendingUp, Brain,
  HeartPulse, Users, Award, Globe, CheckCircle2, FileBarChart, Flame,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroImg from '@/assets/entry-hero.jpg';

const INSTITUTE_LOGO_DARK =
  'https://static.wixstatic.com/media/575677_305a065d5eb1476d92ab62bc1035cd7e~mv2.png/v1/crop/x_0,y_884,w_2400,h_594/fill/w_446,h_110,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/4.png';
const INSTITUTE_MARK =
  'https://static.wixstatic.com/media/575677_11e5bfdb643b47d28d70ff33bf0c1646~mv2.png/v1/fill/w_236,h_236,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/6.png';

const benefits = [
  { num: '+21%', label: 'Produtividade', tone: 'pos' as const },
  { num: '+45%', label: 'Adaptabilidade', tone: 'pos' as const },
  { num: '+300%', label: 'Inovação', tone: 'pos' as const },
  { num: '−37%', label: 'Absenteísmo', tone: 'neg' as const },
  { num: '−48%', label: 'Desligamento', tone: 'neg' as const },
  { num: '−59%', label: 'Burnout', tone: 'neg' as const },
];

const institute = [
  { num: '+110.000', label: 'Aplicações FIB · Recorde Mundial', icon: Award },
  { num: '+219', label: 'Municípios impactados', icon: Globe },
  { num: '+700', label: 'Instituições parceiras', icon: Users },
  { num: '+1.300', label: 'Projetos classificados por ODS', icon: TrendingUp },
];

const pillars = [
  { icon: Brain, title: 'Psicologia Positiva (PERMA+V)', desc: 'Seligman aplicado à jornada diária do estudante e do educador.' },
  { icon: HeartPulse, title: 'Promoção NR-1 / COPSOQ II', desc: 'Gestão auditável de riscos psicossociais em conformidade com o MTE.' },
  { icon: FileBarChart, title: 'Playbook Oxford', desc: '+3.000 artigos revisados em ciência do bem-estar no trabalho.' },
  { icon: Flame, title: 'Gamificação científica', desc: 'IFT, evidências e ligas que transformam clima em cultura mensurável.' },
];

const EntryLanding: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050a14] text-[#f0ece4] selection:bg-amber-400 selection:text-[#050a14]">
      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-[#050a14]/85 border-b border-white/5">
        <div className="max-w-[1240px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={INSTITUTE_MARK} alt="Instituto Felicidade Para Todos" className="h-9 w-9 rounded-full object-cover" />
            <span className="font-serif text-base font-semibold tracking-tight">Game da Felicidade</span>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-[11px] uppercase tracking-widest text-white/60">
            <a href="#valor" className="hover:text-white">Proposta</a>
            <a href="#impacto" className="hover:text-white">Impacto</a>
            <a href="#instituto" className="hover:text-white">Instituto</a>
            <a href="#caminhos" className="hover:text-white">Caminhos</a>
          </nav>
          <Link to="/auth" className="text-[11px] uppercase tracking-widest font-medium px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-[#050a14] hover:shadow-[0_0_24px_rgba(212,168,83,.45)] transition-all">
            Entrar
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative pt-28 pb-24 overflow-hidden">
        <div className="absolute -top-1/3 -right-1/4 w-[60vw] h-[60vw] rounded-full bg-amber-400/[0.06] blur-3xl pointer-events-none" />
        <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-amber-400 border border-amber-400/30 bg-amber-400/10 rounded-full px-4 py-1.5 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              SaaS Premium · Educação Pública & Privada
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight mb-6">
              A primeira <span className="text-amber-400">Game da Felicidade</span> que une o Game da Felicidade
              à conformidade <span className="text-amber-400">NR-1</span> nas escolas.
            </h1>
            <p className="text-white/75 text-lg leading-relaxed mb-4 max-w-xl">
              Gestores educacionais transformam <strong className="text-white">clima emocional em cultura mensurável</strong>,
              com ciência da felicidade, gamificação <em className="not-italic text-amber-400 font-semibold">PERMA+V</em>
              e o playbook de bem-estar no trabalho de <strong className="text-white">Oxford</strong>.
            </p>
            <p className="text-white/55 text-base leading-relaxed mb-8 max-w-xl">
              Da mensuração diária ao laudo NR-1 auditável — uma única plataforma para liderar a maior transformação socioemocional do Brasil.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-[#050a14] hover:from-amber-300 hover:to-amber-400 font-bold px-7 shadow-[0_0_30px_rgba(212,168,83,.25)]">
                <Link to="/game">
                  <Gamepad2 className="h-4 w-4" /> Conhecer o Game da Felicidade <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full border-amber-400/40 bg-transparent text-amber-300 hover:bg-amber-400/10 hover:text-amber-200 font-bold px-7">
                <a href="/rede-bem-estar.html">
                  <ShieldCheck className="h-4 w-4" /> Gestão NR-1 com Bem-Estar <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-8 text-[11px] uppercase tracking-widest text-white/40">
              <span>Oxford Wellbeing Research</span>
              <span className="opacity-30">·</span>
              <span>COPSOQ II</span>
              <span className="opacity-30">·</span>
              <span>LGPD · WCAG AAA</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative h-[480px] lg:h-[560px] rounded-[28px] overflow-hidden border border-white/5 shadow-[0_30px_120px_-20px_rgba(212,168,83,0.25)]"
          >
            <img
              src={heroImg}
              alt="Lideranças educacionais ativando o ecossistema de bem-estar com painel holográfico de indicadores PERMA+V"
              className="w-full h-full object-cover"
              width={1536}
              height={1024}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#050a14]/40 via-transparent to-[#050a14]/80" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-[10px] uppercase tracking-widest text-white/70">
              <span>Ciência · Dados · Tecnologia</span>
              <span className="text-amber-300">Mensurar → Educar → Transformar → Evoluir</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROPOSTA DE VALOR */}
      <section id="valor" className="py-24 bg-[#0a1020] border-y border-white/5">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center mb-16">
            <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-amber-400 border border-amber-400/30 bg-amber-400/10 rounded-full px-4 py-1.5 mb-5">Proposta de Valor</span>
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-5">Quatro forças. Uma plataforma. <span className="text-amber-400">Resultados auditáveis.</span></h2>
            <p className="text-white/65 leading-relaxed">
              Combinamos o que há de mais avançado em ciência, regulação trabalhista e design de jornada — para que cada escola colha clima, propósito e desempenho ao mesmo tempo.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#101a2e] border border-white/5 rounded-3xl p-7 hover:border-amber-400/40 hover:-translate-y-1 transition-all"
              >
                <div className="h-11 w-11 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mb-5">
                  <p.icon className="h-5 w-5 text-amber-400" />
                </div>
                <h3 className="font-serif text-lg font-bold mb-2">{p.title}</h3>
                <p className="text-sm text-white/60 leading-relaxed">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* IMPACTO ECONÔMICO */}
      <section id="impacto" className="py-24">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-amber-400 border border-amber-400/30 bg-amber-400/10 rounded-full px-4 py-1.5 mb-5">Evidência Econômica</span>
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-5">O ROI da felicidade é <span className="text-amber-400">cientificamente comprovado</span>.</h2>
            <p className="text-white/65 leading-relaxed">
              Síntese das pesquisas Gallup, Shawn Achor (Harvard) e Martin Seligman (UPenn) compiladas em <em>Delivering Happiness</em>.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            {benefits.map((b, i) => (
              <motion.div
                key={b.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-[#101a2e] border border-white/5 rounded-2xl p-6 text-center relative overflow-hidden hover:-translate-y-1 transition-all"
              >
                <div className={`absolute top-0 inset-x-0 h-[3px] ${b.tone === 'pos' ? 'bg-gradient-to-r from-emerald-400 to-transparent' : 'bg-gradient-to-r from-rose-400 to-transparent'}`} />
                <div className={`font-serif text-3xl md:text-4xl font-extrabold mb-1.5 ${b.tone === 'pos' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {b.num}
                </div>
                <div className="text-xs text-white/70">{b.label}</div>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-[11px] uppercase tracking-widest text-white/40">
            Fonte: Gallup · Shawn Achor · Martin Seligman · Delivering Happiness
          </p>
        </div>
      </section>

      {/* INSTITUTO */}
      <section id="instituto" className="py-24 bg-[#0a1020] border-y border-white/5">
        <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <img src={INSTITUTE_LOGO_DARK} alt="Instituto Felicidade Para Todos" className="h-12 mb-7 opacity-90" />
            <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-amber-400 border border-amber-400/30 bg-amber-400/10 rounded-full px-4 py-1.5 mb-4">Quem está por trás</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-5">Ecossistemas sustentáveis de felicidade <span className="text-amber-400">humana, socioambiental e organizacional</span>.</h2>
            <p className="text-white/70 leading-relaxed mb-4">
              O Instituto Felicidade Para Todos é uma organização de impacto social que une <strong className="text-white">ciência, dados e tecnologia</strong> para transformar realidades.
            </p>
            <p className="text-white/60 leading-relaxed">
              Atuamos por quatro pilares — <strong className="text-amber-300">Mensuração</strong>, <strong className="text-amber-300">Educação</strong>, <strong className="text-amber-300">Transformação</strong> e <strong className="text-amber-300">Evolução</strong> — e detemos o Recorde Mundial de aplicação da Pesquisa de Felicidade Interna Bruta (FIB).
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {institute.map((s) => (
              <div key={s.label} className="bg-[#101a2e] border border-white/5 rounded-3xl p-6 hover:border-amber-400/40 transition-all">
                <s.icon className="h-5 w-5 text-amber-400 mb-3" />
                <div className="font-serif text-3xl font-extrabold text-amber-400 mb-1">{s.num}</div>
                <div className="text-xs text-white/65 leading-snug">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DOIS CAMINHOS — CTA DUPLO */}
      <section id="caminhos" className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,168,83,0.08),transparent_60%)] pointer-events-none" />
        <div className="max-w-[1240px] mx-auto px-6 relative">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-amber-400 border border-amber-400/30 bg-amber-400/10 rounded-full px-4 py-1.5 mb-5">Escolha o seu ponto de partida</span>
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-5">Dois caminhos. <span className="text-amber-400">Uma mesma transformação.</span></h2>
            <p className="text-white/65 leading-relaxed">
              Explore a jornada do estudante e do educador através do Game da Felicidade, ou comece pela gestão auditável de riscos psicossociais com a promoção NR-1.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* CTA 1 */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group relative bg-gradient-to-br from-[#101a2e] to-[#0a1020] border border-amber-400/15 rounded-[28px] p-10 hover:border-amber-400/50 transition-all overflow-hidden"
            >
              <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl group-hover:bg-amber-400/20 transition-all" />
              <div className="relative">
                <div className="h-14 w-14 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center mb-6">
                  <Gamepad2 className="h-7 w-7 text-amber-400" />
                </div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-amber-400 mb-2 block">Caminho 1 · Jornada Pedagógica</span>
                <h3 className="font-serif text-2xl md:text-3xl font-bold mb-4">Game da Felicidade</h3>
                <p className="text-white/70 leading-relaxed mb-6">
                  A jornada gamificada de florescimento humano: PERMA+V, missões diárias, evidências, ligas e o protagonismo estudantil que sustenta clima e propósito.
                </p>
                <ul className="space-y-2 mb-8 text-sm text-white/70">
                  {['Missões PERMA+V validadas por evidência', 'Ligas, IFT e narrativa de temporadas', 'AlegrIA · mentora com governança LGPD'].map(t => (
                    <li key={t} className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />{t}</li>
                  ))}
                </ul>
                <Button asChild size="lg" className="rounded-full bg-amber-400 hover:bg-amber-300 text-[#050a14] font-bold w-full sm:w-auto">
                  <Link to="/game">Explorar o Game <ArrowRight className="h-4 w-4" /></Link>
                </Button>
              </div>
            </motion.div>

            {/* CTA 2 */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: 0.1 }}
              className="group relative bg-gradient-to-br from-[#0a1020] to-[#162040] border border-amber-400/15 rounded-[28px] p-10 hover:border-amber-400/50 transition-all overflow-hidden"
            >
              <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl group-hover:bg-amber-400/20 transition-all" />
              <div className="relative">
                <div className="h-14 w-14 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center mb-6">
                  <ShieldCheck className="h-7 w-7 text-amber-400" />
                </div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-amber-400 mb-2 block">Caminho 2 · Conformidade & Bem-Estar</span>
                <h3 className="font-serif text-2xl md:text-3xl font-bold mb-4">Gestão NR-1 com Bem-Estar</h3>
                <p className="text-white/70 leading-relaxed mb-6">
                  Mapeamento e mitigação de riscos psicossociais com COPSOQ II e o playbook de bem-estar no trabalho de Oxford — laudo auditável, plano de ação e Elias AI.
                </p>
                <ul className="space-y-2 mb-8 text-sm text-white/70">
                  {['COPSOQ II + matriz NR-1 (MTE 2026)', 'Playbook Oxford · +3.000 papers revisados', 'Laudo PDF auditável + Elias AI'].map(t => (
                    <li key={t} className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />{t}</li>
                  ))}
                </ul>
                <Button asChild size="lg" variant="outline" className="rounded-full border-amber-400/50 text-amber-300 hover:bg-amber-400/10 hover:text-amber-200 font-bold w-full sm:w-auto">
                  <a href="/rede-bem-estar.html">Conhecer a Rede NR-1 <ArrowRight className="h-4 w-4" /></a>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAIXA FINAL */}
      <section className="py-20 bg-[#0a1020] border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <Sparkles className="h-7 w-7 text-amber-400 mx-auto mb-5" />
          <h3 className="font-serif text-2xl md:text-3xl font-bold mb-4">Pronto para liderar a maior transformação socioemocional da sua rede?</h3>
          <p className="text-white/65 mb-8">
            Conte com uma plataforma que já mensurou mais de 110 mil pessoas e impactou 219 municípios.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="rounded-full bg-amber-400 hover:bg-amber-300 text-[#050a14] font-bold px-7">
              <Link to="/contratar">Contratar a plataforma <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/15 text-white/80 hover:bg-white/5 hover:text-white px-7">
              <Link to="/auth">Já tenho acesso · Entrar</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 border-t border-white/5 bg-[#050a14]">
        <div className="max-w-[1240px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-widest text-white/40">
          <div className="flex items-center gap-3">
            <img src={INSTITUTE_MARK} alt="" className="h-7 w-7 rounded-full" />
            <span>© Instituto Felicidade Para Todos · Game da Felicidade</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/privacidade" className="hover:text-white">Privacidade · LGPD</Link>
            <a href="/rede-bem-estar.html" className="hover:text-white">NR-1</a>
            <Link to="/game" className="hover:text-white">Game</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default EntryLanding;
