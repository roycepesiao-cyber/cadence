import {
  BookOpen,
  Brain,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Heart,
  Laptop,
  Leaf,
  Moon,
  Music,
  PenLine,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';
import { HabitIconId } from '../types/cadence';

interface HabitIconProps {
  icon: HabitIconId;
  className?: string;
}

export function HabitIcon({ icon, className = 'h-4 w-4' }: HabitIconProps) {
  switch (icon) {
    case 'droplet':
      return <Droplets className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'footprints':
      return <Footprints className={className} />;
    case 'pen':
      return <PenLine className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'sparkles':
    default:
      return <Sparkles className={className} />;
  }
}
