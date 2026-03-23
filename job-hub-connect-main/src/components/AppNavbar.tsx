import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store';
import { signOut } from '@/store/authSlice';
import { Button } from '@/components/ui/button';
import { Briefcase, LogOut, LayoutDashboard, FileText } from 'lucide-react';

const AppNavbar: React.FC = () => {
  const { user, roles } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await dispatch(signOut());
    navigate('/login');
  };

  if (!user) return null;

  const isEmployerOrAdmin = roles.includes('employer') || roles.includes('admin');

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container flex h-14 items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-foreground">
          <Briefcase className="h-5 w-5 text-primary" />
          <span className="text-lg">JobFlow</span>
        </Link>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard"><LayoutDashboard className="mr-1.5 h-4 w-4" />Dashboard</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/jobs"><Briefcase className="mr-1.5 h-4 w-4" />Jobs</Link>
          </Button>
          {!isEmployerOrAdmin && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/my-applications"><FileText className="mr-1.5 h-4 w-4" />My Apps</Link>
            </Button>
          )}
          {isEmployerOrAdmin && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/applications"><FileText className="mr-1.5 h-4 w-4" />Applications</Link>
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="mr-1.5 h-4 w-4" />Logout
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default AppNavbar;
