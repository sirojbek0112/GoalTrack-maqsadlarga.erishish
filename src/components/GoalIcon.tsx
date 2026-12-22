import {
  Award,
  BookOpen,
  Brain,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Code2,
  Compass,
  Crown,
  Dumbbell,
  Flag,
  Flame,
  GraduationCap,
  Heart,
  Rocket,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { AchievementDefinition, GoalIconKey } from '../types/goal';

interface GoalIconProps {
  icon: GoalIconKey;
  className?: string;
}

export function GoalIcon({ icon, className = 'w-5 h-5' }: GoalIconProps) {
  switch (icon) {
    case 'graduation-cap':
      return <GraduationCap className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'target':
    default:
      return <Target className={className} />;
  }
}

interface AchievementIconProps {
  icon: AchievementDefinition['icon'];
  className?: string;
}

export function AchievementIcon({ icon, className = 'w-6 h-6' }: AchievementIconProps) {
  switch (icon) {
    case 'flag':
      return <Flag className={className} />;
    case 'check-circle':
      return <CheckCircle2 className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'calendar-check':
      return <CalendarCheck className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'crown':
      return <Crown className={className} />;
  }
}
