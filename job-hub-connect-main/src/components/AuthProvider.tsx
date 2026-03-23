import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { setUser, clearAuth, fetchUserRoles } from '@/store/authSlice';
import { supabase } from '@/integrations/supabase/client';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        dispatch(setUser(session.user));
        dispatch(fetchUserRoles(session.user.id));
      } else {
        dispatch(clearAuth());
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        dispatch(setUser(session.user));
        dispatch(fetchUserRoles(session.user.id));
      } else {
        dispatch(clearAuth());
      }
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  return <>{children}</>;
};
