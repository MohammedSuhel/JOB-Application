import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchApplications, updateApplicationStatus } from '@/store/applicationsSlice';
import { fetchJobs } from '@/store/jobsSlice';
import AppNavbar from '@/components/AppNavbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { FileText } from 'lucide-react';

const ApplicationsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { applications, loading } = useAppSelector((s) => s.applications);
  const { jobs } = useAppSelector((s) => s.jobs);

  useEffect(() => {
    dispatch(fetchApplications());
    dispatch(fetchJobs());
  }, [dispatch]);

  const getJob = (jobId: string) => jobs.find((j) => j.id === jobId);

  const handleStatusChange = async (appId: string, status: string) => {
    const result = await dispatch(updateApplicationStatus({ id: appId, status }));
    if (updateApplicationStatus.fulfilled.match(result)) {
      toast.success(`Application ${status}`);
    }
  };

  const statusVariant = (status: string) => {
    if (status === 'accepted') return 'default' as const;
    if (status === 'rejected') return 'destructive' as const;
    return 'secondary' as const;
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNavbar />
      <main className="container py-8">
        <div className="mb-6 animate-fade-in">
          <h1 className="text-2xl font-bold">Manage Applications</h1>
          <p className="text-sm text-muted-foreground">{applications.length} application(s) received</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
        ) : applications.length === 0 ? (
          <Card className="py-16 text-center">
            <CardContent className="flex flex-col items-center gap-2">
              <FileText className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-muted-foreground">No applications received yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 animate-slide-up">
            {applications.map((app) => {
              const job = getJob(app.job_id);
              return (
                <Card key={app.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <CardTitle className="text-base">{job?.title || 'Unknown Job'}</CardTitle>
                        <p className="text-sm text-muted-foreground">Applicant: {app.user_id.slice(0, 8)}…</p>
                      </div>
                      <Badge variant={statusVariant(app.status)}>{app.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {app.cover_letter && <p className="mb-3 rounded-md bg-muted p-3 text-sm">{app.cover_letter}</p>}
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs text-muted-foreground">Applied {new Date(app.created_at).toLocaleDateString()}</p>
                      <Select value={app.status} onValueChange={(v) => handleStatusChange(app.id, v)}>
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="reviewed">Reviewed</SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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

export default ApplicationsPage;
