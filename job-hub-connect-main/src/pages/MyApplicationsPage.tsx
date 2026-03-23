import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchApplications } from '@/store/applicationsSlice';
import { fetchJobs } from '@/store/jobsSlice';
import AppNavbar from '@/components/AppNavbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText } from 'lucide-react';

const MyApplicationsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { applications, loading } = useAppSelector((s) => s.applications);
  const { jobs } = useAppSelector((s) => s.jobs);

  useEffect(() => {
    dispatch(fetchApplications());
    dispatch(fetchJobs());
  }, [dispatch]);

  const getJob = (jobId: string) => jobs.find((j) => j.id === jobId);

  const statusVariant = (status: string) => {
    if (status === 'accepted') return 'default';
    if (status === 'rejected') return 'destructive';
    return 'secondary';
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNavbar />
      <main className="container py-8">
        <div className="mb-6 animate-fade-in">
          <h1 className="text-2xl font-bold">My Applications</h1>
          <p className="text-sm text-muted-foreground">{applications.length} application(s)</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
        ) : applications.length === 0 ? (
          <Card className="py-16 text-center">
            <CardContent className="flex flex-col items-center gap-2">
              <FileText className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-muted-foreground">You haven't applied to any jobs yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 animate-slide-up">
            {applications.map((app) => {
              const job = getJob(app.job_id);
              return (
                <Card key={app.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{job?.title || 'Unknown Job'}</CardTitle>
                      <Badge variant={statusVariant(app.status)}>{app.status}</Badge>
                    </div>
                    {job && <p className="text-sm text-muted-foreground">{job.company} · {job.location}</p>}
                  </CardHeader>
                  <CardContent>
                    {app.cover_letter && <p className="mb-2 text-sm line-clamp-2">{app.cover_letter}</p>}
                    <p className="text-xs text-muted-foreground">Applied {new Date(app.created_at).toLocaleDateString()}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyApplicationsPage;
