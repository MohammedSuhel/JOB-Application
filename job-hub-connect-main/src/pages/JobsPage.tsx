import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchJobs, createJob, deleteJob } from '@/store/jobsSlice';
import { applyToJob } from '@/store/applicationsSlice';
import AppNavbar from '@/components/AppNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Building2, Clock, DollarSign, Plus, Trash2, Send } from 'lucide-react';
import { toast } from 'sonner';

const JobsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { jobs, loading } = useAppSelector((s) => s.jobs);
  const { user, roles } = useAppSelector((s) => s.auth);
  const { applications } = useAppSelector((s) => s.applications);
  const [createOpen, setCreateOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState('');

  const canCreateJob = roles.includes('employer') || roles.includes('admin');
  const isSeeker = roles.includes('seeker');

  const [form, setForm] = useState({ title: '', description: '', company: '', location: '', salary_range: '', job_type: 'full-time' });

  useEffect(() => { dispatch(fetchJobs()); }, [dispatch]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const result = await dispatch(createJob({ ...form, created_by: user.id }));
    if (createJob.fulfilled.match(result)) {
      toast.success('Job posted successfully');
      setCreateOpen(false);
      setForm({ title: '', description: '', company: '', location: '', salary_range: '', job_type: 'full-time' });
    }
  };

  const handleApply = async (jobId: string) => {
    if (!user) return;
    const result = await dispatch(applyToJob({ job_id: jobId, user_id: user.id, cover_letter: coverLetter }));
    if (applyToJob.fulfilled.match(result)) {
      toast.success('Application submitted!');
      setApplyOpen(null);
      setCoverLetter('');
    } else {
      toast.error('Failed to apply. You may have already applied.');
    }
  };

  const handleDelete = async (id: string) => {
    const result = await dispatch(deleteJob(id));
    if (deleteJob.fulfilled.match(result)) toast.success('Job deleted');
  };

  const hasApplied = (jobId: string) => applications.some((a) => a.job_id === jobId);

  return (
    <div className="min-h-screen bg-background">
      <AppNavbar />
      <main className="container py-8">
        <div className="mb-6 flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="text-2xl font-bold">Job Listings</h1>
            <p className="text-sm text-muted-foreground">{jobs.length} opportunities available</p>
          </div>
          {canCreateJob && (
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="mr-1.5 h-4 w-4" />Post Job</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader><DialogTitle>Post a New Job</DialogTitle></DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
                  <div className="space-y-2"><Label>Company</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required /></div>
                    <div className="space-y-2"><Label>Salary Range</Label><Input value={form.salary_range} onChange={(e) => setForm({ ...form, salary_range: e.target.value })} placeholder="e.g. $50k-$80k" /></div>
                  </div>
                  <div className="space-y-2">
                    <Label>Job Type</Label>
                    <Select value={form.job_type} onValueChange={(v) => setForm({ ...form, job_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="remote">Remote</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={4} /></div>
                  <Button type="submit" className="w-full">Publish Job</Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
        ) : jobs.length === 0 ? (
          <Card className="py-16 text-center">
            <CardContent>
              <p className="text-muted-foreground">No jobs posted yet.</p>
              {canCreateJob && <p className="mt-1 text-sm text-muted-foreground">Click "Post Job" to create the first listing.</p>}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 animate-slide-up">
            {jobs.map((job) => (
              <Card key={job.id} className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{job.company}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{job.job_type}</span>
                        {job.salary_range && <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" />{job.salary_range}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {isSeeker && !hasApplied(job.id) && (
                        <Dialog open={applyOpen === job.id} onOpenChange={(o) => { setApplyOpen(o ? job.id : null); setCoverLetter(''); }}>
                          <DialogTrigger asChild>
                            <Button size="sm"><Send className="mr-1.5 h-3.5 w-3.5" />Apply</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader><DialogTitle>Apply to {job.title}</DialogTitle></DialogHeader>
                            <div className="space-y-4">
                              <div className="space-y-2"><Label>Cover Letter (optional)</Label><Textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={5} placeholder="Tell them why you're a great fit…" /></div>
                              <Button onClick={() => handleApply(job.id)} className="w-full">Submit Application</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                      {isSeeker && hasApplied(job.id) && (
                        <Button size="sm" variant="secondary" disabled>Applied</Button>
                      )}
                      {(job.created_by === user?.id || roles.includes('admin')) && (
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(job.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">{job.description}</p>
                  <p className="mt-3 text-xs text-muted-foreground">Posted {new Date(job.created_at).toLocaleDateString()}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default JobsPage;
