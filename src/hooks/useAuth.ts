import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@/types';
import { toast } from 'sonner';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error loading profile:', error);
      setLoading(false);
      return;
    }

    setUser({
      id: data.id,
      email: data.email,
      username: data.username,
      xp: data.xp || 0,
      level: data.level || 1,
      badges: data.badges || [],
      avatar_url: data.avatar_url,
    });
    setLoading(false);
  }

  async function sendOTP(email: string) {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });

    if (error) {
      toast.error(error.message);
      throw error;
    }

    toast.success('OTP sent to your email!');
  }

  async function verifyOTPAndRegister(email: string, token: string, password: string, username?: string) {
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });

    if (verifyError) {
      toast.error(verifyError.message);
      throw verifyError;
    }

    // Update password
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      toast.error(updateError.message);
      throw updateError;
    }

    // Update username if provided
    if (username) {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (currentUser) {
        await supabase
          .from('user_profiles')
          .update({ username })
          .eq('id', currentUser.id);
      }
    }

    toast.success('Account created successfully!');
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
      throw error;
    }

    toast.success('Welcome back!');
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error(error.message);
      throw error;
    }

    toast.success('Signed out successfully');
  }

  async function updateProfile(updates: Partial<User>) {
    if (!user) return;

    const { error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      toast.error(error.message);
      throw error;
    }

    setUser({ ...user, ...updates });
    toast.success('Profile updated!');
  }

  return {
    user,
    loading,
    sendOTP,
    verifyOTPAndRegister,
    signIn,
    signOut,
    updateProfile,
    refreshUser: () => user && loadUserProfile(user.id),
  };
}
