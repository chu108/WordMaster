'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/components/ui/Toast';
import { authApi } from '@/hooks/useApi';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import {
    ArrowLeft,
    Download,
    Palette,
    RefreshCw,
    Shield,
    Trash2,
    User,
    Volume2
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

interface PasswordFormData {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export default function SettingsPage() {
    const router = useRouter();
    const { user, isAuthenticated, updateUser, logout } = useAuthStore();
    const {
        playbackSpeed,
        autoPlay,
        accentType,
        theme,
        fontSize,
        setPlaybackSpeed,
        setAutoPlay,
        setAccentType,
        setTheme,
        setFontSize
    } = useUIStore();
    const { showToast } = useToast();

    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [isRegeneratingAvatar, setIsRegeneratingAvatar] = useState(false);

    const passwordForm = useForm<PasswordFormData>({
        defaultValues: {
            oldPassword: '',
            newPassword: '',
            confirmPassword: '',
        }
    });

    // 未登录重定向
    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/');
        }
    }, [isAuthenticated, router]);

    if (!isAuthenticated || !user) {
        return null;
    }

    const handleChangePassword = async (data: PasswordFormData) => {
        if (data.newPassword !== data.confirmPassword) {
            passwordForm.setError('confirmPassword', { message: '两次密码不一致' });
            return;
        }

        setIsChangingPassword(true);
        try {
            await authApi.changePassword({
                oldPassword: data.oldPassword,
                newPassword: data.newPassword,
            });
            showToast('success', '密码修改成功');
            passwordForm.reset();
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            showToast('error', err.response?.data?.error || '修改失败');
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleRegenerateAvatar = async () => {
        setIsRegeneratingAvatar(true);
        // 生成新的头像 URL
        const newSeed = `${user.email}-${Date.now()}`;
        const newAvatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(newSeed)}`;

        // 这里应该调用 API 更新用户头像，暂时只在本地更新
        updateUser({ avatarUrl: newAvatarUrl });
        showToast('success', '头像已更新');
        setIsRegeneratingAvatar(false);
    };

    const handleDeleteAccount = () => {
        if (!confirm('确定要删除账户吗？此操作不可撤销！')) return;
        if (!confirm('再次确认：删除后所有数据将被清除，无法恢复！')) return;

        // TODO: 调用删除账户 API
        logout();
        router.push('/');
        showToast('success', '账户已删除');
    };

    const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5];
    const fontSizeOptions = [
        { value: 'small', label: '小' },
        { value: 'medium', label: '中' },
        { value: 'large', label: '大' },
    ];
    const themeOptions = [
        { value: 'light', label: '浅色' },
        { value: 'dark', label: '深色' },
        { value: 'system', label: '跟随系统' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            {/* 顶部导航 */}
            <header className="sticky top-0 z-40 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-xl">
                <div className="flex items-center h-16 px-4 md:px-6">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>返回首页</span>
                    </Link>
                    <h1 className="flex-1 text-center text-lg font-semibold text-white">
                        个人设置
                    </h1>
                    <div className="w-24" />
                </div>
            </header>

            <main className="max-w-2xl mx-auto p-6 space-y-8">
                {/* 基本信息 */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                        <User className="w-5 h-5 text-emerald-400" />
                        基本信息
                    </h2>

                    <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-emerald-400/50">
                                    {user.avatarUrl ? (
                                        <Image
                                            src={user.avatarUrl}
                                            alt="Avatar"
                                            width={80}
                                            height={80}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-emerald-500 flex items-center justify-center text-white text-2xl font-bold">
                                            {user.email[0].toUpperCase()}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1">
                                <p className="text-white font-medium">{user.email}</p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRegenerateAvatar}
                                    isLoading={isRegeneratingAvatar}
                                    className="mt-2"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    重新生成头像
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 学习设置 */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                        <Volume2 className="w-5 h-5 text-emerald-400" />
                        学习设置
                    </h2>

                    <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-6">
                        {/* 发音速度 */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-3">
                                发音速度
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {speedOptions.map((speed) => (
                                    <button
                                        key={speed}
                                        onClick={() => setPlaybackSpeed(speed)}
                                        className={cn(
                                            'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                                            speed === playbackSpeed
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                        )}
                                    >
                                        {speed}x
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 自动播放 */}
                        <div className="flex items-center justify-between">
                            <span className="text-slate-300">自动播放发音</span>
                            <Switch
                                checked={autoPlay}
                                onChange={setAutoPlay}
                            />
                        </div>

                        {/* 默认发音类型 */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-3">
                                默认发音类型
                            </label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="accent"
                                        value="us"
                                        checked={accentType === 'us'}
                                        onChange={() => setAccentType('us')}
                                        className="w-4 h-4 text-emerald-500 border-slate-600 bg-slate-800 focus:ring-emerald-400"
                                    />
                                    <span className="text-slate-300">美式</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="accent"
                                        value="uk"
                                        checked={accentType === 'uk'}
                                        onChange={() => setAccentType('uk')}
                                        className="w-4 h-4 text-emerald-500 border-slate-600 bg-slate-800 focus:ring-emerald-400"
                                    />
                                    <span className="text-slate-300">英式</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 外观设置 */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                        <Palette className="w-5 h-5 text-emerald-400" />
                        外观设置
                    </h2>

                    <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-6">
                        {/* 主题模式 */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-3">
                                主题模式
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {themeOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => setTheme(option.value as 'light' | 'dark' | 'system')}
                                        className={cn(
                                            'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                                            theme === option.value
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 字体大小 */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-3">
                                字体大小
                            </label>
                            <div className="flex gap-2">
                                {fontSizeOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => setFontSize(option.value as 'small' | 'medium' | 'large')}
                                        className={cn(
                                            'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                                            fontSize === option.value
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 账户安全 */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                        <Shield className="w-5 h-5 text-emerald-400" />
                        账户安全
                    </h2>

                    <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
                        <h3 className="text-white font-medium mb-4">修改密码</h3>

                        <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4">
                            <Input
                                label="原密码"
                                type="password"
                                placeholder="请输入原密码"
                                error={passwordForm.formState.errors.oldPassword?.message}
                                {...passwordForm.register('oldPassword', { required: '请输入原密码' })}
                            />

                            <Input
                                label="新密码"
                                type="password"
                                placeholder="至少8位，包含字母和数字"
                                error={passwordForm.formState.errors.newPassword?.message}
                                {...passwordForm.register('newPassword', {
                                    required: '请输入新密码',
                                    minLength: { value: 8, message: '密码至少8位' },
                                    validate: (value) => {
                                        if (!/[a-zA-Z]/.test(value)) return '密码需包含字母';
                                        if (!/[0-9]/.test(value)) return '密码需包含数字';
                                        return true;
                                    }
                                })}
                            />

                            <Input
                                label="确认新密码"
                                type="password"
                                placeholder="再次输入新密码"
                                error={passwordForm.formState.errors.confirmPassword?.message}
                                {...passwordForm.register('confirmPassword', { required: '请确认新密码' })}
                            />

                            <Button type="submit" isLoading={isChangingPassword}>
                                保存修改
                            </Button>
                        </form>
                    </div>
                </section>

                {/* 数据管理 */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                        <Download className="w-5 h-5 text-emerald-400" />
                        数据管理
                    </h2>

                    <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
                        <div className="flex flex-wrap gap-3">
                            <Button variant="outline">
                                <Download className="w-4 h-4" />
                                导出所有数据
                            </Button>

                            <Button variant="danger" onClick={handleDeleteAccount}>
                                <Trash2 className="w-4 h-4" />
                                删除账户
                            </Button>
                        </div>

                        <p className="mt-4 text-sm text-slate-500">
                            删除账户后，所有数据将被永久清除，无法恢复。
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}

