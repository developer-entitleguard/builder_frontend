import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useAdminLoginMutation, useAdminLoginVerifyMutation } from '@/store/api/admin';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAdminAuthed, setSession } = useAdminAuth();
  const [adminLogin, { isLoading }] = useAdminLoginMutation();
  const [verifyLogin, { isLoading: isVerifying }] = useAdminLoginVerifyMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [codeSent, setCodeSent] = useState(false);

  if (isAdminAuthed) {
    return <Navigate to="/platform-admin/orgs" replace />;
  }

  const fail = (description: string) => toast({ title: 'Login failed', description, variant: 'destructive' });

  /** What the server said, if it said anything. */
  const failFrom = (err: unknown) =>
    fail((err as { data?: { message?: string } } | null)?.data?.message || 'Could not reach the server');

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminLogin({ email, password }).unwrap();
      if (res.data?.codeRequired) {
        setPassword('');
        setOtp('');
        setCodeSent(true);
      } else {
        fail(res.message || 'Invalid credentials');
      }
    } catch (err) {
      failFrom(err);
    }
  };

  const handleCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await verifyLogin({ email, otp }).unwrap();
      if (res.success && res.data?.jwt) {
        setSession(res.data);
        navigate('/platform-admin/orgs', { replace: true });
      } else {
        fail(res.message || 'That code is invalid or has expired');
      }
    } catch (err) {
      failFrom(err);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center">
            <Shield className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-2xl">Platform Admin</CardTitle>
          <CardDescription>
            {codeSent ? `Enter the 6-digit code we emailed to ${email}` : 'Super-admin sign in'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {codeSent ? (
            <form onSubmit={handleCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Code</Label>
                <Input
                  id="otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isVerifying || otp.length !== 6}>
                {isVerifying ? 'Signing in…' : 'Sign in'}
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setCodeSent(false)}>
                Start again
              </Button>
            </form>
          ) : (
            <form onSubmit={handlePassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;
