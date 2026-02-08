'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, EyeOff, Rocket, AlertCircle, CheckCircle2, Mail, Lock, User, Moon, Sun } from 'lucide-react';
import { authCall, setToken } from '@/lib/api-client';

interface FormData { 
  username?: string;
  firstName?: string; 
  lastName?: string; 
  email: string; 
  password: string; 
  passwordConfirm?: string;
  confirmPassword?: string; 
}

export default function SignUpPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [formData, setFormData] = useState<FormData>({ 
    email: '', 
    password: '', 
    confirmPassword: '', 
    firstName: '',
    lastName: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = (): boolean => {
    const e: Partial<FormData> = {};
    if (!formData.firstName?.trim()) e.firstName = 'Required';
    if (!formData.lastName?.trim()) e.lastName = 'Required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Invalid email';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 8) e.password = 'Must be 8+ characters';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) e.password = 'Needs upper, lower & number';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSuccessMessage('');
    if (!validateForm()) return;
    setIsLoading(true);
    
    try {
      // Backend expects: username, email, password, passwordConfirm
      const registerData = {
        username: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        password: formData.password,
        passwordConfirm: formData.confirmPassword,
      };
      
      const response = await authCall('/auth/register', registerData);
      
      if (response.token || response.message) {
        if (response.token) {
          setToken(response.token);
        }
        setSuccessMessage('Clearance granted! Welcome aboard.');
        setTimeout(() => router.push('/dashboard'), 1000);
      } else {
        setErrors({ email: response.error || 'Registration failed' });
      }
    } catch (error: any) {
      setErrors({ email: error.message || 'Registration failed' });
    } finally {
      setIsLoading(false);
    }
  };

  const set = (field: keyof FormData, value: string) => {
    setFormData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-4">
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-blue-600/10 dark:bg-blue-600/5 rounded-full blur-3xl" />

      <Button variant="ghost" size="sm" className="absolute top-4 right-4 h-9 w-9 p-0" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary to-blue-700 shadow-xl shadow-primary/25">
            <Rocket className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Cosmic Watch</h1>
          <p className="text-primary text-sm font-semibold uppercase tracking-widest">Near-Earth Object Intelligence</p>
        </div>

        <Card className="rounded-xl border-border/40 shadow-2xl shadow-primary/5">
          <CardContent className="p-8 space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-foreground">Request Mission Clearance</h2>
              <p className="text-muted-foreground text-sm mt-1">Create your account to get started</p>
            </div>

            {successMessage && (
              <Alert className="bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-4 w-4" /><AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">First Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="John" value={formData.firstName || ''} onChange={(e) => set('firstName', e.target.value)} className="pl-10 h-11" />
                  </div>
                  {errors.firstName && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.firstName}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Last Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Doe" value={formData.lastName || ''} onChange={(e) => set('lastName', e.target.value)} className="pl-10 h-11" />
                  </div>
                  {errors.lastName && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.lastName}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type="email" placeholder="astronaut@cosmic.watch" value={formData.email} onChange={(e) => set('email', e.target.value)} className="pl-10 h-11" />
                </div>
                {errors.email && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type={showPassword ? 'text' : 'password'} placeholder="Create password" value={formData.password} onChange={(e) => set('password', e.target.value)} className="pl-10 pr-10 h-11" />
                  <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1.5 h-8 w-8 p-0" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                </div>
                {errors.password && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.password}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type={showConfirmPassword ? 'text' : 'password'} placeholder="Confirm password" value={formData.confirmPassword || ''} onChange={(e) => set('confirmPassword', e.target.value)} className="pl-10 pr-10 h-11" />
                  <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1.5 h-8 w-8 p-0" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                </div>
                {errors.confirmPassword && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.confirmPassword}</p>}
              </div>

              <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl shadow-lg shadow-primary/20" disabled={isLoading}>
                {isLoading ? (<><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />Processing...</>) : 'Request Access Clearance'}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Already have clearance?{' '}
              <Link href="/login" className="text-primary hover:text-primary/80 font-medium">Access Mission Control</Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">Monitoring Near-Earth Objects since 2026</p>
      </div>
    </main>
  );
}

  const set = (field: keyof FormData, value: string) => {
    setFormData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-4">
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-blue-600/10 dark:bg-blue-600/5 rounded-full blur-3xl" />

      <Button variant="ghost" size="sm" className="absolute top-4 right-4 h-9 w-9 p-0" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary to-blue-700 shadow-xl shadow-primary/25">
            <Rocket className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Cosmic Watch</h1>
          <p className="text-primary text-sm font-semibold uppercase tracking-widest">Near-Earth Object Intelligence</p>
        </div>

        <Card className="rounded-xl border-border/40 shadow-2xl shadow-primary/5">
          <CardContent className="p-8 space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-foreground">Request Mission Clearance</h2>
              <p className="text-muted-foreground text-sm mt-1">Create your account to get started</p>
            </div>

            {successMessage && (
              <Alert className="bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-4 w-4" /><AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">First Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="John" value={formData.firstName} onChange={(e) => set('firstName', e.target.value)} className="pl-10 h-11" />
                  </div>
                  {errors.firstName && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.firstName}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Last Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Doe" value={formData.lastName} onChange={(e) => set('lastName', e.target.value)} className="pl-10 h-11" />
                  </div>
                  {errors.lastName && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.lastName}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type="email" placeholder="astronaut@cosmic.watch" value={formData.email} onChange={(e) => set('email', e.target.value)} className="pl-10 h-11" />
                </div>
                {errors.email && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type={showPassword ? 'text' : 'password'} placeholder="Create password" value={formData.password} onChange={(e) => set('password', e.target.value)} className="pl-10 pr-10 h-11" />
                  <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1.5 h-8 w-8 p-0" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                </div>
                {errors.password && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.password}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input type={showConfirmPassword ? 'text' : 'password'} placeholder="Confirm password" value={formData.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} className="pl-10 pr-10 h-11" />
                  <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1.5 h-8 w-8 p-0" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                </div>
                {errors.confirmPassword && <p className="text-destructive text-xs flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.confirmPassword}</p>}
              </div>

              <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl shadow-lg shadow-primary/20" disabled={isLoading}>
                {isLoading ? (<><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />Processing...</>) : 'Request Access Clearance'}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Already have clearance?{' '}
              <Link href="/login" className="text-primary hover:text-primary/80 font-medium">Access Mission Control</Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">Monitoring Near-Earth Objects since 2026</p>
      </div>
    </main>
  );
}