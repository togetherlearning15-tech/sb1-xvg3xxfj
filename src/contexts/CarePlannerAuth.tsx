import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, Staff } from '../lib/supabase-care';
import type { User } from '@supabase/supabase-js';

type AuthContextType = {
  user: User | null;
  staff: Staff | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isManager: boolean;
  isAdmin: boolean;
  isCarer: boolean;
};

const CarePlannerAuthContext = createContext<AuthContextType | undefined>(undefined);

export function CarePlannerAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadStaffProfile(session.user.email!);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
        if (session?.user) {
          await loadStaffProfile(session.user.email!);
        } else {
          setStaff(null);
          setLoading(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadStaffProfile = async (email: string) => {
    try {
      const { data, error } = await supabase
        .from('staff')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      setStaff(data);
    } catch (error) {
      console.error('Error loading staff profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const isManager = staff?.role === 'manager' || staff?.role === 'admin';
  const isAdmin = staff?.role === 'admin';
  const isCarer = staff?.role === 'carer' || staff?.role === 'care_worker';

  return (
    <CarePlannerAuthContext.Provider value={{
      user,
      staff,
      loading,
      signIn,
      signOut,
      isManager,
      isAdmin,
      isCarer
    }}>
      {children}
    </CarePlannerAuthContext.Provider>
  );
}

export function useCarePlannerAuth() {
  const context = useContext(CarePlannerAuthContext);
  if (context === undefined) {
    throw new Error('useCarePlannerAuth must be used within a CarePlannerAuthProvider');
  }
  return context;
}
