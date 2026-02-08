'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import { Rocket, AlertCircle, CheckCircle2, Mail, Lock, Moon, Sun } from 'lucide-react';
import { authCall, setToken } from '@/lib/api-client';

interface LoginData {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [loginData, setLoginData] = useState<LoginData>({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<LoginData>>({});
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginData> = {};
    if (!loginData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginData.email)) newErrors.email = 'Please enter a valid email';
    if (!loginData.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    if (!validateForm()) return;
    setIsLoading(true);
    
    try {
      const response = await authCall('/auth/login', loginData);
      
      if (response.token) {
        setToken(response.token);
        setSuccessMessage('Access granted! Launching mission control...');
        setTimeout(() => router.push('/dashboard'), 1000);
      } else {
        setErrors({ email: response.error || 'Login failed' });
      }
    } catch (error: any) {
      setErrors({ email: error.message || 'Invalid credentials' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof LoginData, value: string) => {
    setLoginData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-4">
      {/* Background blobs */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-blue-600/10 dark:bg-blue-600/5 rounded-full blur-3xl" />

      {/* Theme toggle */}
      <Button variant="ghost" size="sm" className="absolute top-4 right-4 h-9 w-9 p-0" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>

      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Brand */}
        <div className="text-center space-y-3">
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary to-blue-700 shadow-xl shadow-primary/25">
            <Rocket className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Cosmic Watch</h1>
          <p className="text-primary text-sm font-semibold uppercase tracking-widest">Near-Earth Object Intelligence</p>
        </div>

        {/* Form Card */}
        <Card className="rounded-xl border-border/40 shadow-2xl shadow-primary/5">
          <CardContent className="p-8 space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-foreground">Access Mission Control</h2>
              <p className="text-muted-foreground text-sm mt-1">Enter your credentials to continue</p>
            </div>

            {successMessage && (
              <Alert className="bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type="email" placeholder="astronaut@cosmic.watch" value={loginData.email} onChange={(e) => handleInputChange('email', e.target.value)} className="pl-10 h-11" />
                </div>
                {errors.email && <p className="text-destructive text-sm flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type="password" placeholder="••••••••" value={loginData.password} onChange={(e) => handleInputChange('password', e.target.value)} className="pl-10 h-11" />
                </div>
                {errors.password && <p className="text-destructive text-sm flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.password}</p>}
              </div>

              <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl shadow-lg shadow-primary/20" disabled={isLoading}>
                {isLoading ? (<><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />Connecting...</>) : 'Launch Dashboard'}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have access?{' '}
              <Link href="/signup" className="text-primary hover:text-primary/80 font-medium">Request Clearance</Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">Monitoring Near-Earth Objects since 2026</p>
      </div>
    </main>
  );
}