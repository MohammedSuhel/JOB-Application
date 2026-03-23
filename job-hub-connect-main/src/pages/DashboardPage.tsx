import React from 'react';
import { useAppSelector } from '@/store';
import AppNavbar from '@/components/AppNavbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, FileText, Users, Shield } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { user, roles } = useAppSelector((s) => s.auth);
  const { jobs } = useAppSelector((s) => s.jobs);
  const { applications } = useAppSelector((s) => s.applications);

  const roleLabels: Record<string, string> = {
    admin: 'Administrator',
    employer: 'Employer',
    seeker: 'Job Seeker',
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNavbar />
      <main className="container py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl font-bold leading-tight">
            Welcome back, {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {roles.map((r) => roleLabels[r] || r).join(', ')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jobs.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Applications</CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{applications.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Your Role</CardTitle>
              <Shield className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">{roles.map((r) => roleLabels[r]).join(', ')}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Account</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="truncate text-sm font-medium">{user?.email}</div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
