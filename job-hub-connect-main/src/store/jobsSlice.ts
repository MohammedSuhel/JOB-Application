import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '@/integrations/supabase/client';

export interface Job {
  id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  salary_range: string | null;
  job_type: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface JobsState {
  jobs: Job[];
  loading: boolean;
  error: string | null;
}

const initialState: JobsState = { jobs: [], loading: false, error: null };

export const fetchJobs = createAsyncThunk('jobs/fetch', async () => {
  const { data, error } = await supabase.from('jobs').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data as Job[];
});

export const createJob = createAsyncThunk(
  'jobs/create',
  async (job: Omit<Job, 'id' | 'created_at' | 'updated_at'>, { rejectWithValue }) => {
    const { data, error } = await supabase.from('jobs').insert(job).select().single();
    if (error) return rejectWithValue(error.message);
    return data as Job;
  }
);

export const updateJob = createAsyncThunk(
  'jobs/update',
  async ({ id, ...updates }: Partial<Job> & { id: string }, { rejectWithValue }) => {
    const { data, error } = await supabase.from('jobs').update(updates).eq('id', id).select().single();
    if (error) return rejectWithValue(error.message);
    return data as Job;
  }
);

export const deleteJob = createAsyncThunk(
  'jobs/delete',
  async (id: string, { rejectWithValue }) => {
    const { error } = await supabase.from('jobs').delete().eq('id', id);
    if (error) return rejectWithValue(error.message);
    return id;
  }
);

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => { state.loading = true; })
      .addCase(fetchJobs.fulfilled, (state, action) => { state.jobs = action.payload; state.loading = false; })
      .addCase(fetchJobs.rejected, (state, action) => { state.loading = false; state.error = action.error.message || null; })
      .addCase(createJob.fulfilled, (state, action) => { state.jobs.unshift(action.payload); })
      .addCase(updateJob.fulfilled, (state, action) => {
        const idx = state.jobs.findIndex((j) => j.id === action.payload.id);
        if (idx !== -1) state.jobs[idx] = action.payload;
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.jobs = state.jobs.filter((j) => j.id !== action.payload);
      });
  },
});

export default jobsSlice.reducer;
