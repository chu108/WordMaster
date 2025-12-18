'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { authApi } from '@/hooks/useApi';
import { checkPasswordStrength, cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import { ArrowLeft, KeyRound, Lock, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

interface LoginFormData {
    email: string;
    password: string;
    rememberMe: boolean;
}

interface RegisterFormData {
    email: string;
    code: string;
    password: string;
    confirmPassword: string;
}

interface ForgotFormData {
    email: string;
}

export function AuthModal() {
    const { isAuthModalOpen, authModalTab, closeAuthModal, setAuthModalTab } = useUIStore();
    const { login } = useAuthStore();
    const { showToast } = useToast();

    // 登录表单
    const loginForm = useForm<LoginFormData>({
        defaultValues: { email: '', password: '', rememberMe: false },
    });

    // 注册表单
    const registerForm = useForm<RegisterFormData>({
        defaultValues: { email: '', code: '', password: '', confirmPassword: '' },
    });

    // 忘记密码表单
    const forgotForm = useForm<ForgotFormData>({
        defaultValues: { email: '' },
    });

    const [isLoading, setIsLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '' });

    // 倒计时
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    // 密码强度检测
    const password = registerForm.watch('password');
    useEffect(() => {
        if (password) {
            setPasswordStrength(checkPasswordStrength(password));
        } else {
            setPasswordStrength({ score: 0, label: '' });
        }
    }, [password]);

    // 发送验证码
    const handleSendCode = async () => {
        const email = registerForm.getValues('email');

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            registerForm.setError('email', { message: '请输入有效的邮箱地址' });
            return;
        }

        try {
            const res = await authApi.sendCode(email);
            if (res.data.success) {
                showToast('success', '验证码已发送');
                setCountdown(60);

                // 开发环境显示验证码
                if (res.data.dev_code) {
                    console.log('Dev code:', res.data.dev_code);
                    registerForm.setValue('code', res.data.dev_code);
                }
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            showToast('error', err.response?.data?.error || '发送失败');
        }
    };

    // 登录
    const handleLogin = async (data: LoginFormData) => {
        setIsLoading(true);
        try {
            const res = await authApi.login(data);
            if (res.data.success) {
                login(res.data.data.user, res.data.data.token);
                closeAuthModal();
                showToast('success', '登录成功');
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            showToast('error', err.response?.data?.error || '登录失败');
        } finally {
            setIsLoading(false);
        }
    };

    // 注册
    const handleRegister = async (data: RegisterFormData) => {
        if (data.password !== data.confirmPassword) {
            registerForm.setError('confirmPassword', { message: '两次密码不一致' });
            return;
        }

        setIsLoading(true);
        try {
            const res = await authApi.register({
                email: data.email,
                code: data.code,
                password: data.password,
            });

            if (res.data.success) {
                login(res.data.data.user, res.data.data.token);
                closeAuthModal();
                showToast('success', '注册成功');
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            showToast('error', err.response?.data?.error || '注册失败');
        } finally {
            setIsLoading(false);
        }
    };

    // 忘记密码
    const handleForgot = async (data: ForgotFormData) => {
        setIsLoading(true);
        try {
            const res = await authApi.forgotPassword(data.email);
            if (res.data.success) {
                showToast('success', res.data.message);
                setAuthModalTab('login');
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            showToast('error', err.response?.data?.error || '操作失败');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isAuthModalOpen}
            onClose={closeAuthModal}
            className="max-w-md"
        >
            {/* 标题 */}
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white">
                    欢迎来到 WordMaster
                </h2>
            </div>

            {/* 选项卡（登录/注册时显示） */}
            {authModalTab !== 'forgot' && (
                <div className="flex mb-6 p-1 bg-slate-800/50 rounded-xl">
                    <button
                        onClick={() => setAuthModalTab('login')}
                        className={cn(
                            'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
                            authModalTab === 'login'
                                ? 'bg-emerald-500 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                        )}
                    >
                        登录
                    </button>
                    <button
                        onClick={() => setAuthModalTab('register')}
                        className={cn(
                            'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
                            authModalTab === 'register'
                                ? 'bg-emerald-500 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                        )}
                    >
                        注册
                    </button>
                </div>
            )}

            {/* 忘记密码时的返回按钮 */}
            {authModalTab === 'forgot' && (
                <button
                    onClick={() => setAuthModalTab('login')}
                    className="flex items-center gap-1 text-sm text-slate-400 hover:text-white mb-4 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    返回登录
                </button>
            )}

            {/* 登录表单 */}
            {authModalTab === 'login' && (
                <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                    <Input
                        label="邮箱"
                        type="email"
                        placeholder="请输入邮箱"
                        icon={<Mail className="w-5 h-5" />}
                        error={loginForm.formState.errors.email?.message}
                        {...loginForm.register('email', { required: '请输入邮箱' })}
                    />

                    <Input
                        label="密码"
                        type="password"
                        placeholder="请输入密码"
                        icon={<Lock className="w-5 h-5" />}
                        error={loginForm.formState.errors.password?.message}
                        {...loginForm.register('password', { required: '请输入密码' })}
                    />

                    <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
                        <input
                            type="checkbox"
                            className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-emerald-500 focus:ring-emerald-400"
                            {...loginForm.register('rememberMe')}
                        />
                        记住我 (7天)
                    </label>

                    <Button type="submit" className="w-full" isLoading={isLoading}>
                        登录
                    </Button>

                    <div className="text-center">
                        <button
                            type="button"
                            onClick={() => setAuthModalTab('forgot')}
                            className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                            忘记密码？
                        </button>
                    </div>
                </form>
            )}

            {/* 注册表单 */}
            {authModalTab === 'register' && (
                <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                    <Input
                        label="邮箱"
                        type="email"
                        placeholder="请输入邮箱"
                        icon={<Mail className="w-5 h-5" />}
                        error={registerForm.formState.errors.email?.message}
                        {...registerForm.register('email', {
                            required: '请输入邮箱',
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: '邮箱格式不正确'
                            }
                        })}
                    />

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            验证码
                        </label>
                        <div className="flex gap-2">
                            <Input
                                type="text"
                                placeholder="6位数字验证码"
                                icon={<KeyRound className="w-5 h-5" />}
                                error={registerForm.formState.errors.code?.message}
                                {...registerForm.register('code', {
                                    required: '请输入验证码',
                                    pattern: {
                                        value: /^\d{6}$/,
                                        message: '请输入6位数字验证码'
                                    }
                                })}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleSendCode}
                                disabled={countdown > 0}
                                className="shrink-0 whitespace-nowrap"
                            >
                                {countdown > 0 ? `${countdown}s` : '发送验证码'}
                            </Button>
                        </div>
                    </div>

                    <div>
                        <Input
                            label="密码"
                            type="password"
                            placeholder="至少8位，包含字母和数字"
                            icon={<Lock className="w-5 h-5" />}
                            error={registerForm.formState.errors.password?.message}
                            {...registerForm.register('password', {
                                required: '请输入密码',
                                minLength: { value: 8, message: '密码至少8位' },
                                validate: (value) => {
                                    if (!/[a-zA-Z]/.test(value)) return '密码需包含字母';
                                    if (!/[0-9]/.test(value)) return '密码需包含数字';
                                    return true;
                                }
                            })}
                        />
                        {password && (
                            <div className="mt-2 flex items-center gap-2">
                                <div className="flex-1 flex gap-1">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <div
                                            key={i}
                                            className={cn(
                                                'h-1.5 flex-1 rounded-full transition-colors',
                                                i <= passwordStrength.score
                                                    ? passwordStrength.score <= 2 ? 'bg-red-500'
                                                        : passwordStrength.score <= 4 ? 'bg-yellow-500'
                                                            : 'bg-emerald-500'
                                                    : 'bg-slate-700'
                                            )}
                                        />
                                    ))}
                                </div>
                                <span className={cn(
                                    'text-xs',
                                    passwordStrength.score <= 2 ? 'text-red-400'
                                        : passwordStrength.score <= 4 ? 'text-yellow-400'
                                            : 'text-emerald-400'
                                )}>
                                    {passwordStrength.label}
                                </span>
                            </div>
                        )}
                    </div>

                    <Input
                        label="确认密码"
                        type="password"
                        placeholder="再次输入密码"
                        icon={<Lock className="w-5 h-5" />}
                        error={registerForm.formState.errors.confirmPassword?.message}
                        {...registerForm.register('confirmPassword', {
                            required: '请确认密码',
                            validate: (value) => value === password || '两次密码不一致'
                        })}
                    />

                    <Button type="submit" className="w-full" isLoading={isLoading}>
                        注册
                    </Button>
                </form>
            )}

            {/* 忘记密码表单 */}
            {authModalTab === 'forgot' && (
                <form onSubmit={forgotForm.handleSubmit(handleForgot)} className="space-y-4">
                    <div className="text-center mb-4">
                        <h3 className="text-lg font-semibold text-white">找回密码</h3>
                        <p className="text-sm text-slate-400 mt-1">
                            新密码将发送到您的邮箱
                        </p>
                    </div>

                    <Input
                        label="邮箱"
                        type="email"
                        placeholder="请输入注册时使用的邮箱"
                        icon={<Mail className="w-5 h-5" />}
                        error={forgotForm.formState.errors.email?.message}
                        {...forgotForm.register('email', {
                            required: '请输入邮箱',
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: '邮箱格式不正确'
                            }
                        })}
                    />

                    <Button type="submit" className="w-full" isLoading={isLoading}>
                        重置密码
                    </Button>
                </form>
            )}
        </Modal>
    );
}

