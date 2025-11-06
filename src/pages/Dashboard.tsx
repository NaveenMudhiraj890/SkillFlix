import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { ProfileCard } from '@/components/dashboard/ProfileCard';
import { SkillCard } from '@/components/skills/SkillCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skill, UserProgress } from '@/types';
import { BookOpen, Trophy, Award } from 'lucide-react';

export function Dashboard() {
  const { user } = useAuth();

  const { data: inProgressSkills = [] } = useQuery({
    queryKey: ['dashboard-progress', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data: progressData, error } = await supabase
        .from('user_progress')
        .select(`
          skill_id,
          skills (*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'completed');

      if (error) throw error;

      // Get unique skills
      const skillMap = new Map();
      progressData?.forEach((item: any) => {
        if (item.skills && !skillMap.has(item.skill_id)) {
          skillMap.set(item.skill_id, item.skills);
        }
      });

      return Array.from(skillMap.values()) as Skill[];
    },
    enabled: !!user,
  });

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats', user?.id],
    queryFn: async () => {
      if (!user) return { completedEpisodes: 0, certificates: 0 };

      const [progressRes, certsRes] = await Promise.all([
        supabase
          .from('user_progress')
          .select('id', { count: 'exact' })
          .eq('user_id', user.id)
          .eq('status', 'completed'),
        supabase
          .from('certificates')
          .select('id', { count: 'exact' })
          .eq('user_id', user.id),
      ]);

      return {
        completedEpisodes: progressRes.count || 0,
        certificates: certsRes.count || 0,
      };
    },
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="container py-8 space-y-8">
      <ProfileCard user={user} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-card border-blue-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Episodes Completed</CardTitle>
            <BookOpen className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.completedEpisodes || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Keep learning!</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-card border-orange-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total XP</CardTitle>
            <Trophy className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{user.xp}</div>
            <p className="text-xs text-muted-foreground mt-1">Level {user.level}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-card border-purple-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            <Award className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.certificates || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Earned</p>
          </CardContent>
        </Card>
      </div>

      {inProgressSkills.length > 0 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold">Continue Learning</h2>
            <p className="text-muted-foreground">Pick up where you left off</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {inProgressSkills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
