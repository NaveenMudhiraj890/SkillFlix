import { User } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Zap } from 'lucide-react';
import { getXPProgress, getXPForNextLevel } from '@/lib/gamification';

interface ProfileCardProps {
  user: User;
}

export function ProfileCard({ user }: ProfileCardProps) {
  const xpProgress = getXPProgress(user.xp);
  const nextLevelXP = getXPForNextLevel(user.xp);

  return (
    <Card className="bg-gradient-to-br from-primary/20 via-card to-card border-primary/20">
      <CardContent className="p-6">
        <div className="flex items-start gap-6">
          <Avatar className="h-24 w-24 border-4 border-primary shadow-lg shadow-primary/20">
            <AvatarImage src={user.avatar_url || undefined} alt={user.username || user.email} />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
              {(user.username || user.email)[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-2xl font-bold">{user.username || 'Learner'}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Trophy className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user.level}</p>
                  <p className="text-xs text-muted-foreground">Level</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                  <Zap className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user.xp}</p>
                  <p className="text-xs text-muted-foreground">Total XP</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress to Level {user.level + 1}</span>
                <span className="font-medium">{Math.round(xpProgress)}%</span>
              </div>
              <div className="xp-bar">
                <div className="xp-bar-fill" style={{ width: `${xpProgress}%` }} />
              </div>
              <p className="text-xs text-muted-foreground text-right">
                {nextLevelXP - user.xp} XP until next level
              </p>
            </div>

            {user.badges && user.badges.length > 0 && (
              <div className="flex items-center gap-2 pt-2">
                <p className="text-sm text-muted-foreground">Badges:</p>
                <div className="flex gap-1">
                  {user.badges.slice(0, 5).map((badge) => (
                    <div key={badge.id} className="badge-glow text-2xl" title={badge.name}>
                      {badge.icon}
                    </div>
                  ))}
                  {user.badges.length > 5 && (
                    <div className="flex items-center justify-center w-8 h-8 bg-secondary rounded-full text-xs font-medium">
                      +{user.badges.length - 5}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
