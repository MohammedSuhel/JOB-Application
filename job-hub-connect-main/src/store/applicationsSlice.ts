import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '@/integrations/supabase/client';

export interface Application {
  id: string;
  job_id: string;
  user_id: string;
  cover_letter: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

interface ApplicationsState {
  applications: Application[];
  loading: boolean;
  error: string | null;
}

const initialState: ApplicationsState = { applications: [], loading: false, error: null };

export const fetchApplications = createAsyncThunk('applications/fetch', async () => {
  const { data, error } = await supabase.from('applications').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data as Application[];
});

export const applyToJob = createAsyncThunk(
  'applications/apply',
  async ({ job_id, user_id, cover_letter }: { job_id: string; user_id: string; cover_letter?: string }, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('applications')
      .insert({ job_id, user_id, cover_letter: cover_letter || null })
      .select()
      .single();
    if (error) return rejectWithValue(error.message);
    return data as Application;
  }
);

export const updateApplicationStatus = createAsyncThunk(
  'applications/updateStatus',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    const { data, error } = await supabase.from('applications').update({ status }).eq('id', id).select().single();
    if (error) return rejectWithValue(error.message);
    return data as Application;
  }
);

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => { state.loading = true; })
      .addCase(fetchApplications.fulfilled, (state, action) => { state.applications = action.payload; state.loading = false; })
      .addCase(fetchApplications.rejected, (state, action) => { state.loading = false; state.error = action.error.message || null; })
      .addCase(applyToJob.fulfilled, (state, action) => { state.applications.unshift(action.payload); })
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        const idx = state.applications.findIndex((a) => a.id === action.payload.id);
        if (idx !== -1) state.applications[idx] = action.payload;
      });
  },
});

export default applicationsSlice.reducer;
