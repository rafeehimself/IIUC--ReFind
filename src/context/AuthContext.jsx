import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchOrCreateProfile(session.user);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchOrCreateProfile(session.user);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchOrCreateProfile = async (authUser) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (data) {
      setProfile(data);
    } else {
      const emailPrefix = authUser.email ? authUser.email.split('@')[0].toUpperCase() : 'STUDENT';
      const newProfile = {
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || emailPrefix,
        student_id: authUser.user_metadata?.student_id || emailPrefix,
        department: authUser.user_metadata?.department || 'CSE',
        phone: authUser.user_metadata?.phone || 'Not Provided',
      };
      const { data: created } = await supabase
        .from('profiles')
        .upsert([newProfile])
        .select()
        .single();
      setProfile(created || newProfile);
    }
    setLoading(false);
  };

  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password });

  const signOut = () => supabase.auth.signOut();

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signIn,
        signOut,
        fetchProfile: () => user && fetchOrCreateProfile(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
