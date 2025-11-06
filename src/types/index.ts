export interface User {
  id: string;
  email: string;
  username: string | null;
  xp: number;
  level: number;
  badges: Badge[];
  avatar_url: string | null;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  level: number;
  earned_at: string;
}

export interface Skill {
  id: string;
  title: string;
  description: string | null;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  thumbnail_url: string | null;
  total_episodes: number;
  total_xp: number;
  created_at: string;
  updated_at: string;
}

export interface Episode {
  id: string;
  skill_id: string;
  title: string;
  description: string | null;
  video_url: string;
  episode_number: number;
  xp_reward: number;
  quiz_questions: QuizQuestion[];
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation?: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  episode_id: string;
  skill_id: string;
  status: 'pending' | 'in_progress' | 'completed';
  score: number | null;
  completed_at: string | null;
  created_at: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  skill_id: string;
  certificate_code: string;
  issued_at: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string | null;
  xp_reward: number;
  start_date: string;
  end_date: string;
  challenge_type: string;
  target_value: number | null;
  created_at: string;
}

export interface LeaderboardEntry {
  user_id: string;
  username: string;
  xp: number;
  level: number;
  rank: number;
  avatar_url: string | null;
}

export interface SkillProgress {
  skill: Skill;
  completed_episodes: number;
  total_episodes: number;
  progress_percentage: number;
  earned_xp: number;
}
