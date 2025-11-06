import { Badge } from '@/types';

export const BADGES_CONFIG = [
  { level: 1, name: 'Beginner', icon: '🌱', description: 'Started your learning journey' },
  { level: 5, name: 'Apprentice', icon: '⚡', description: 'Reached level 5' },
  { level: 10, name: 'Expert', icon: '🔥', description: 'Reached level 10' },
  { level: 20, name: 'Master', icon: '👑', description: 'Reached level 20' },
];

export const XP_PER_LEVEL = 500;

export function calculateLevel(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function getXPForNextLevel(currentXP: number): number {
  const currentLevel = calculateLevel(currentXP);
  return currentLevel * XP_PER_LEVEL;
}

export function getXPProgress(currentXP: number): number {
  const currentLevel = calculateLevel(currentXP);
  const xpForCurrentLevel = (currentLevel - 1) * XP_PER_LEVEL;
  const xpIntoCurrentLevel = currentXP - xpForCurrentLevel;
  return (xpIntoCurrentLevel / XP_PER_LEVEL) * 100;
}

export function checkNewBadges(oldLevel: number, newLevel: number): Badge[] {
  const newBadges: Badge[] = [];
  
  BADGES_CONFIG.forEach((badge) => {
    if (newLevel >= badge.level && oldLevel < badge.level) {
      newBadges.push({
        id: `badge_${badge.level}`,
        name: badge.name,
        icon: badge.icon,
        level: badge.level,
        earned_at: new Date().toISOString(),
      });
    }
  });
  
  return newBadges;
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'Beginner':
      return 'text-green-500';
    case 'Intermediate':
      return 'text-yellow-500';
    case 'Advanced':
      return 'text-red-500';
    default:
      return 'text-muted-foreground';
  }
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    Programming: 'bg-blue-500/20 text-blue-400',
    'UI Design': 'bg-purple-500/20 text-purple-400',
    'Soft Skills': 'bg-green-500/20 text-green-400',
    Aptitude: 'bg-orange-500/20 text-orange-400',
    Marketing: 'bg-pink-500/20 text-pink-400',
    Business: 'bg-yellow-500/20 text-yellow-400',
  };
  
  return colors[category] || 'bg-muted text-muted-foreground';
}
