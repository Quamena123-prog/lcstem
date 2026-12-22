import {
  Award,
  Briefcase,
  Calculator,
  Code2,
  FlaskConical,
  Laptop,
  Microscope,
  Presentation,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { Category, Department } from '@/data/opportunities';

/** Look and wording for each category, shared by every /opportunities page. */
export const categoryMeta: Record<Category['slug'], { icon: LucideIcon; blurb: string; tile: string }> = {
  internships: {
    icon: Briefcase,
    blurb: 'Summer and semester roles',
    tile: 'bg-purple-100 text-purple-700',
  },
  scholarships: {
    icon: Award,
    blurb: 'Money toward your tuition',
    tile: 'bg-amber-100 text-amber-700',
  },
  hackathons: {
    icon: Laptop,
    blurb: 'Build something in a weekend',
    tile: 'bg-sky-100 text-sky-700',
  },
  research: {
    icon: FlaskConical,
    blurb: 'Real projects with mentors',
    tile: 'bg-emerald-100 text-emerald-700',
  },
  conferences: {
    icon: Presentation,
    blurb: 'Present, network and learn',
    tile: 'bg-pink-100 text-pink-700',
  },
  other: {
    icon: Sparkles,
    blurb: 'Pre-med programs and more',
    tile: 'bg-indigo-100 text-indigo-700',
  },
};

export const departmentMeta: Record<Department['slug'], { icon: LucideIcon; tagline: string }> = {
  cis: { icon: Code2, tagline: 'Software, data, networks and IT' },
  biology: { icon: Microscope, tagline: 'Life sciences, health and the lab' },
  mathematics: { icon: Calculator, tagline: 'Pure math, statistics and modeling' },
};
