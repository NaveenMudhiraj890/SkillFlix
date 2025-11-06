import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { calculateLevel, checkNewBadges } from '@/lib/gamification';
import { useAuth } from './useAuth';

export function useGamification() {
  const { user, refreshUser } = useAuth();

  async function awardXP(amount: number, reason: string) {
    if (!user) return;

    const oldLevel = user.level;
    const newXP = user.xp + amount;
    const newLevel = calculateLevel(newXP);

    // Check for new badges
    const newBadges = checkNewBadges(oldLevel, newLevel);
    const updatedBadges = [...user.badges, ...newBadges];

    // Update user profile
    const { error } = await supabase
      .from('user_profiles')
      .update({
        xp: newXP,
        level: newLevel,
        badges: updatedBadges,
      })
      .eq('id', user.id);

    if (error) {
      console.error('Error awarding XP:', error);
      toast.error('Failed to award XP');
      return;
    }

    // Show success message
    toast.success(`+${amount} XP earned! ${reason}`);

    // Show level up notification
    if (newLevel > oldLevel) {
      toast.success(`🎉 Level Up! You're now level ${newLevel}!`, {
        duration: 5000,
      });
    }

    // Show badge notifications
    newBadges.forEach((badge) => {
      toast.success(`🏆 New Badge Unlocked: ${badge.icon} ${badge.name}`, {
        duration: 5000,
      });
    });

    // Refresh user data
    await refreshUser();
  }

  async function completeEpisode(episodeId: string, skillId: string, xpReward: number, score: number) {
    if (!user) return;

    // Check if already completed
    const { data: existing } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('episode_id', episodeId)
      .single();

    if (existing?.status === 'completed') {
      toast.info('Episode already completed!');
      return;
    }

    // Update or create progress record
    const { error: progressError } = await supabase
      .from('user_progress')
      .upsert({
        user_id: user.id,
        episode_id: episodeId,
        skill_id: skillId,
        status: 'completed',
        score,
        completed_at: new Date().toISOString(),
      });

    if (progressError) {
      console.error('Error updating progress:', progressError);
      toast.error('Failed to save progress');
      return;
    }

    // Award XP
    await awardXP(xpReward, 'Episode completed');

    // Check if skill is completed
    await checkSkillCompletion(skillId);
  }

  async function checkSkillCompletion(skillId: string) {
    if (!user) return;

    // Get total episodes in skill
    const { data: episodes } = await supabase
      .from('episodes')
      .select('id')
      .eq('skill_id', skillId);

    if (!episodes) return;

    // Get completed episodes
    const { data: completedEpisodes } = await supabase
      .from('user_progress')
      .select('id')
      .eq('user_id', user.id)
      .eq('skill_id', skillId)
      .eq('status', 'completed');

    if (!completedEpisodes) return;

    // Check if all episodes are completed
    if (completedEpisodes.length === episodes.length) {
      await issueCertificate(skillId);
    }
  }

  async function issueCertificate(skillId: string) {
    if (!user) return;

    // Check if certificate already exists
    const { data: existing } = await supabase
      .from('certificates')
      .select('*')
      .eq('user_id', user.id)
      .eq('skill_id', skillId)
      .single();

    if (existing) return;

    // Generate certificate code
    const certificateCode = `SFLX-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`.toUpperCase();

    // Create certificate
    const { error } = await supabase
      .from('certificates')
      .insert({
        user_id: user.id,
        skill_id: skillId,
        certificate_code: certificateCode,
      });

    if (error) {
      console.error('Error issuing certificate:', error);
      return;
    }

    toast.success('🎓 Congratulations! Certificate earned!', {
      duration: 5000,
    });

    // Award bonus XP for completing skill
    await awardXP(500, 'Skill completed');
  }

  return {
    awardXP,
    completeEpisode,
  };
}
