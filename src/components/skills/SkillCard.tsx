import { Skill } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getDifficultyColor, getCategoryColor } from '@/lib/gamification';
import { Play, BookOpen, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SkillCardProps {
  skill: Skill;
  progress?: number;
}

export function SkillCard({ skill, progress }: SkillCardProps) {
  return (
    <Link to={`/skill/${skill.id}`}>
      <Card className="skill-card group cursor-pointer border-none overflow-hidden">
        <div className="relative aspect-video">
          <img
            src={skill.thumbnail_url || 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800&h=450&fit=crop'}
            alt={skill.title}
            className="w-full h-full object-cover"
          />
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="p-4 bg-primary rounded-full">
              <Play className="h-8 w-8 text-primary-foreground fill-primary-foreground" />
            </div>
          </div>

          {progress !== undefined && progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
              {skill.title}
            </h3>
          </div>

          {skill.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {skill.description}
            </p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className={getCategoryColor(skill.category)}>
              {skill.category}
            </Badge>
            <Badge variant="outline" className={getDifficultyColor(skill.difficulty)}>
              {skill.difficulty}
            </Badge>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t border-border/50">
            <div className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              <span>{skill.total_episodes} episodes</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="h-4 w-4 text-orange-500" />
              <span className="font-medium text-foreground">{skill.total_xp} XP</span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
