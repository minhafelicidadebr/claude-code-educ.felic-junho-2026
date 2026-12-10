import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, Zap, CheckCircle, Trophy, ArrowRight } from 'lucide-react';
import { ALL_COURSES } from '@/lib/academy-data';
import { useAcademyProgress } from '@/hooks/useAcademyProgress';
import { useNavigate } from 'react-router-dom';
import { AnimatedCounter } from '@/components/dashboard/AnimatedCounter';
import { onActivateKey } from "@/lib/a11y/activate-on-key";

export const LearningPathSummary: React.FC = () => {
  const { getCourseProgress, isLoading } = useAcademyProgress();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    let totalModules = 0;
    let completedModules = 0;
    let totalXp = 0;
    let nextCourse: typeof ALL_COURSES[0] | null = null;

    for (const course of ALL_COURSES) {
      const totalContents = course.modules.reduce((a, m) => a + m.contents.length, 0);
      const progress = getCourseProgress(course.id, totalContents, course.modules.length);
      totalModules += course.modules.length;
      completedModules += Math.round((progress.progressPercent / 100) * course.modules.length);
      totalXp += Math.round((progress.progressPercent / 100) * course.totalXp);

      if (!nextCourse && progress.progressPercent < 100 && progress.progressPercent > 0) {
        nextCourse = course;
      }
    }

    if (!nextCourse) {
      nextCourse = ALL_COURSES.find(c => {
        const tc = c.modules.reduce((a, m) => a + m.contents.length, 0);
        return getCourseProgress(c.id, tc, c.modules.length).progressPercent === 0;
      }) || null;
    }

    return { totalModules, completedModules, totalXp, nextCourse };
  }, [getCourseProgress]);

  if (isLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="grid grid-cols-2 md:grid-cols-4 gap-3"
    >
      <div className="bg-card rounded-xl border border-border p-4 text-center">
        <GraduationCap className="h-5 w-5 text-accent mx-auto mb-1" />
        <div className="text-xl font-bold text-foreground">{ALL_COURSES.length}</div>
        <div className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Cursos</div>
      </div>
      <div className="bg-card rounded-xl border border-border p-4 text-center">
        <BookOpen className="h-5 w-5 text-primary mx-auto mb-1" />
        <div className="text-xl font-bold text-foreground">
          <AnimatedCounter value={stats.completedModules} duration={0.8} />/{stats.totalModules}
        </div>
        <div className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Módulos</div>
      </div>
      <div className="bg-card rounded-xl border border-border p-4 text-center">
        <Zap className="h-5 w-5 text-xp mx-auto mb-1" />
        <div className="text-xl font-bold text-xp">
          <AnimatedCounter value={stats.totalXp} duration={1} />
        </div>
        <div className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">XP Ganho</div>
      </div>

      {stats.nextCourse ? (
        <div
          className="bg-primary/10 rounded-xl border border-primary/20 p-4 text-center cursor-pointer group"
          onClick={() => navigate(`/academia/${stats.nextCourse!.id}`)}
          role="link"
          tabIndex={0}
          onKeyDown={onActivateKey(() => navigate(`/academia/${stats.nextCourse!.id}`))}
        >
          <ArrowRight className="h-5 w-5 text-primary mx-auto mb-1 group-hover:translate-x-1 transition-transform" />
          <div className="text-xs font-bold text-primary truncate">{stats.nextCourse.title}</div>
          <div className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Continuar</div>
        </div>
      ) : (
        <div className="bg-perma-m/10 rounded-xl border border-perma-m/20 p-4 text-center">
          <Trophy className="h-5 w-5 text-perma-m mx-auto mb-1" />
          <div className="text-xs font-bold text-perma-m">Completo!</div>
          <div className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Academia</div>
        </div>
      )}
    </motion.div>
  );
};
