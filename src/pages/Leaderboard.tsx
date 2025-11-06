import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Medal, Award } from 'lucide-react';
import { LeaderboardEntry } from '@/types';

export function Leaderboard() {
  const { user } = useAuth();

  const { data: leaderboard = [], isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, username, email, xp, level, avatar_url')
        .order('xp', { ascending: false })
        .limit(100);

      if (error) throw error;

      return data.map((user, index) => ({
        user_id: user.id,
        username: user.username || user.email.split('@')[0],
        xp: user.xp || 0,
        level: user.level || 1,
        rank: index + 1,
        avatar_url: user.avatar_url,
      })) as LeaderboardEntry[];
    },
  });

  const userRank = leaderboard.find((entry) => entry.user_id === user?.id);

  function getRankIcon(rank: number) {
    if (rank === 1) return <Trophy className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Award className="h-6 w-6 text-amber-700" />;
    return null;
  }

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gradient">Leaderboard</h1>
        <p className="text-muted-foreground mt-2">
          Compete with learners worldwide
        </p>
      </div>

      {userRank && (
        <Card className="bg-gradient-to-br from-primary/20 via-card to-card border-primary/20">
          <CardHeader>
            <CardTitle>Your Rank</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-primary">#{userRank.rank}</div>
              <Avatar className="h-12 w-12 border-2 border-primary">
                <AvatarImage src={userRank.avatar_url || undefined} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {userRank.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{userRank.username}</p>
                <p className="text-sm text-muted-foreground">Level {userRank.level} • {userRank.xp} XP</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Top Learners</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="animate-pulse flex items-center gap-4">
                  <div className="h-12 w-12 bg-secondary rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-secondary rounded w-1/4" />
                    <div className="h-3 bg-secondary rounded w-1/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((entry) => (
                <div
                  key={entry.user_id}
                  className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                    entry.user_id === user?.id
                      ? 'bg-primary/10 border border-primary/20'
                      : 'hover:bg-secondary/50'
                  }`}
                >
                  <div className="flex items-center justify-center w-12 text-center">
                    {getRankIcon(entry.rank) || (
                      <span className="text-2xl font-bold text-muted-foreground">
                        {entry.rank}
                      </span>
                    )}
                  </div>

                  <Avatar className="h-12 w-12 border-2 border-border">
                    <AvatarImage src={entry.avatar_url || undefined} />
                    <AvatarFallback className="bg-secondary">
                      {entry.username[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <p className="font-semibold">{entry.username}</p>
                    <p className="text-sm text-muted-foreground">Level {entry.level}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-bold text-primary">{entry.xp}</p>
                    <p className="text-xs text-muted-foreground">XP</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
