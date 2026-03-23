import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';

type AppRole = 'admin' | 'employer' | 'seeker';

interface AuthState {
  user: User | null;
  roles: AppRole[];
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  roles: [],
  loading: true,
  error: null,
};

export const signUp = createAsyncThunk(
  'auth/signUp',
  async ({ email, password, fullName }: { email: string; password: string; fullName: string }, { rejectWithValue }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return rejectWithValue(error.message);
    return data.user;
  }
);

export const signIn = createAsyncThunk(
  'auth/signIn',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return rejectWithValue(error.message);
    return data.user;
  }
);

export const signOut = createAsyncThunk('auth/signOut', async () => {
  await supabase.auth.signOut();
});

export const fetchUserRoles = createAsyncThunk(
  'auth/fetchRoles',
  async (userId: string) => {
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);
    return (data || []).map((r) => r.role as AppRole);
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.loading = false;
    },
    clearAuth(state) {
      state.user = null;
      state.roles = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signUp.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(signUp.fulfilled, (state, action) => { state.user = action.payload; state.loading = false; })
      .addCase(signUp.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(signIn.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(signIn.fulfilled, (state, action) => { state.user = action.payload; state.loading = false; })
      .addCase(signIn.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(signOut.fulfilled, (state) => { state.user = null; state.roles = []; })
      .addCase(fetchUserRoles.fulfilled, (state, action) => { state.roles = action.payload; });
  },
});

export const { setUser, clearAuth } = authSlice.actions;
export default authSlice.reducer;
