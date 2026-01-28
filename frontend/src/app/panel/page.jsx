'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  User,
  Wallet,
  ShieldCheck,
  Ticket,
  Trophy,
  ShoppingCart,
  Settings,
  ArrowUpRight,
  Clock,
  BadgeCheck,
  Bell,
  Sparkles,
} from 'lucide-react';
import { Vazirmatn } from 'next/font/google';
import { useAuth } from '../../context/AuthContext';

const vazirmatn = Vazirmatn({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
});

const quickActions = [
  {
    title: 'شارژ کیف پول',
    desc: 'افزایش موجودی برای خرید و مسابقه',
    icon: <Wallet className="h-5 w-5" />,
    href: '/support',
  },
  {
    title: 'فروشگاه سریع',
    desc: 'خرید آسان آیتم‌ها و خدمات',
    icon: <ShoppingCart className="h-5 w-5" />,
    href: '/marketplace',
  },
  {
    title: 'تورنمنت‌های جدید',
    desc: 'برنامه و جوایز مسابقات',
    icon: <Trophy className="h-5 w-5" />,
    href: '/#tournaments',
  },
  {
    title: 'تیکت پشتیبانی',
    desc: 'پیگیری سریع سوالات و مشکلات',
    icon: <Ticket className="h-5 w-5" />,
    href: '/support',
  },
];

const recentActivities = [
  {
    title: 'شارژ کیف پول',
    time: 'امروز - ۱۴:۳۰',
    status: 'موفق',
    badge: 'bg-emerald-500/15 text-emerald-200',
  },
  {
    title: 'درخواست پشتیبانی',
    time: 'امروز - ۱۲:۱۰',
    status: 'در انتظار پاسخ',
    badge: 'bg-amber-500/15 text-amber-200',
  },
  {
    title: 'برداشت از کیف پول',
    time: '۲ روز پیش - ۱۸:۴۵',
    status: 'تکمیل شد',
    badge: 'bg-sky-500/15 text-sky-200',
  },
];

export default function UserPanelPage() {
  const { user, walletBalance, isLoggedIn, setAuthFromData } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketsError, setTicketsError] = useState('');

  const gameOptions = useMemo(
    () => [
      'کالاف دیوتی موبایل',
      'پابجی موبایل',
      'کلش آف کلنز',
      'فری فایر',
      'والورانت',
    ],
    [],
  );

  const buildGameMap = (accounts = []) => {
    const map = {};
    gameOptions.forEach((game) => {
      map[game] = '';
    });

    accounts.forEach((account) => {
      if (account?.game && map.hasOwnProperty(account.game)) {
        map[account.game] = account?.accountName || '';
      }
    });

    return map;
  };

  const [formData, setFormData] = useState({
    username: '',
    displayName: '',
    phoneNumber: '',
    gameAccounts: buildGameMap(),
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);

  const displayName =
    user?.displayName || user?.username || user?.name || 'کاربر';

  useEffect(() => {
    if (!user) return;

    setFormData({
      username: user?.username || '',
      displayName: user?.displayName || user?.name || '',
      phoneNumber: user?.phoneNumber || '',
      gameAccounts: buildGameMap(user?.gameAccounts || []),
    });
    setAvatarFile(null);
    setRemoveAvatar(false);
  }, [user, gameOptions]);

  useEffect(() => {
    if (!isLoggedIn) {
      setTickets([]);
      setTicketsLoading(false);
      return;
    }

    const fetchTickets = async () => {
      setTicketsLoading(true);
      setTicketsError('');
      try {
        const response = await fetch('http://localhost:5000/api/tickets/my', {
          credentials: 'include',
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.message || 'خطا در دریافت تیکت‌ها');
        }
        setTickets(data.tickets || []);
      } catch (error) {
        setTicketsError(error?.message || 'خطا در دریافت تیکت‌ها');
      } finally {
        setTicketsLoading(false);
      }
    };

    fetchTickets();
  }, [isLoggedIn]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('fa-IR').format(Number.isFinite(value) ? value : 0);

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return 'نامشخص';
    const createdAt = new Date(timestamp);
    if (Number.isNaN(createdAt.getTime())) return 'نامشخص';

    const diffMs = Date.now() - createdAt.getTime();
    const diffMinutes = Math.round(diffMs / (1000 * 60));
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    const formatter = new Intl.RelativeTimeFormat('fa-IR', {
      numeric: 'auto',
    });

    if (Math.abs(diffMinutes) < 60) {
      return formatter.format(-diffMinutes, 'minute');
    }
    if (Math.abs(diffHours) < 24) {
      return formatter.format(-diffHours, 'hour');
    }
    if (Math.abs(diffDays) < 7) {
      return formatter.format(-diffDays, 'day');
    }

    return new Intl.DateTimeFormat('fa-IR').format(createdAt);
  };

  const getTicketStatusMeta = (status) => {
    switch (status) {
      case 'ANSWERED':
        return { label: 'پاسخ داده شد', tone: 'bg-emerald-500/15 text-emerald-200' };
      case 'CLOSED':
        return { label: 'بسته شد', tone: 'bg-gray-700/60 text-gray-200' };
      default:
        return { label: 'در انتظار پاسخ', tone: 'bg-amber-500/15 text-amber-200' };
    }
  };

  const profileCompletion = useMemo(() => {
    const items = [
      { key: 'username', filled: !!formData.username.trim() },
      { key: 'displayName', filled: !!formData.displayName.trim() },
      { key: 'phoneNumber', filled: !!formData.phoneNumber.trim() },
      {
        key: 'avatar',
        filled: Boolean(avatarFile || (user?.avatarUrl && !removeAvatar)),
      },
      {
        key: 'gameAccounts',
        filled: Object.values(formData.gameAccounts || {}).some(
          (account) => account.trim().length > 0,
        ),
      },
    ];

    const filledCount = items.filter((item) => item.filled).length;
    const total = items.length;
    const percent = Math.round((filledCount / total) * 100);

    return { percent, filledCount, total };
  }, [formData, avatarFile, removeAvatar, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGameAccountChange = (game, value) => {
    setFormData((prev) => ({
      ...prev,
      gameAccounts: {
        ...prev.gameAccounts,
        [game]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError('');
    setFormSuccess('');

    const payload = new FormData();
    let hasPayload = false;

    if (formData.username.trim()) {
      payload.append('username', formData.username.trim());
      hasPayload = true;
    }
    if (formData.displayName.trim()) {
      payload.append('displayName', formData.displayName.trim());
      hasPayload = true;
    }
    if (formData.phoneNumber.trim()) {
      payload.append('phoneNumber', formData.phoneNumber.trim());
      hasPayload = true;
    }

    const gameAccounts = Object.entries(formData.gameAccounts)
      .filter(([, accountName]) => accountName.trim().length > 0)
      .map(([game, accountName]) => ({
        game,
        accountName: accountName.trim(),
      }));

    if (gameAccounts.length) {
      payload.append('gameAccounts', JSON.stringify(gameAccounts));
      hasPayload = true;
    }

    if (avatarFile) {
      payload.append('avatar', avatarFile);
      hasPayload = true;
    }
    if (removeAvatar) {
      payload.append('removeAvatar', 'true');
      hasPayload = true;
    }

    if (!hasPayload) {
      setFormError('تغییری برای ذخیره وجود ندارد.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PATCH',
        credentials: 'include',
        body: payload,
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data?.message || 'خطا در بروزرسانی پروفایل');
        return;
      }

      setAuthFromData(data);
      setFormSuccess('پروفایل با موفقیت بروزرسانی شد.');
      setAvatarFile(null);
      setRemoveAvatar(false);
    } catch (error) {
      setFormError('ارتباط با سرور برقرار نشد.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const answeredTickets = useMemo(
    () => tickets.filter((ticket) => ticket.status === 'ANSWERED'),
    [tickets],
  );

  return (
    <main
      className={`${vazirmatn.className} min-h-screen bg-gray-950 text-white`}
      dir="rtl"
    >
      <section className="relative overflow-hidden border-b border-gray-800">
        <div className="absolute inset-0">
          <div className="absolute -top-16 right-10 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-16 relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200">
                <Sparkles className="h-4 w-4" />
                پنل کاربری شما
              </span>
              <h1 className="text-3xl md:text-4xl font-bold">
                سلام {displayName}!
              </h1>
              <p className="text-gray-300 leading-relaxed">
                در این بخش می‌توانید وضعیت کیف پول، تیکت‌های پشتیبانی و اطلاعات
                حساب خود را مدیریت کنید. اگر موردی نیاز به پیگیری دارد همین‌جا
                شروع کنید.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-800 bg-gray-900/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">موجودی کیف پول</span>
                  <Wallet className="h-5 w-5 text-purple-300" />
                </div>
                <p className="mt-4 text-2xl font-bold text-purple-200">
                  {formatCurrency(walletBalance)} تومان
                </p>
                <Link
                  href="/support"
                  className="mt-4 inline-flex items-center gap-2 text-sm text-purple-300 hover:text-purple-200"
                >
                  افزایش موجودی
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="rounded-2xl border border-gray-800 bg-gray-900/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">وضعیت حساب</span>
                  <BadgeCheck className="h-5 w-5 text-emerald-300" />
                </div>
                <p className="mt-4 text-lg font-semibold">
                  {isLoggedIn ? 'فعال و تایید شده' : 'نیاز به ورود'}
                </p>
                <p className="mt-2 text-sm text-gray-400">
                  اطلاعات حساب برای ارائه خدمات استفاده می‌شود.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">اقدامات سریع</h2>
                <Link
                  href="/rules"
                  className="text-sm text-gray-400 hover:text-purple-200"
                >
                  مشاهده همه
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {quickActions.map((action) => (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="group rounded-2xl border border-gray-800 bg-gray-950/60 p-4 transition hover:-translate-y-1 hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-500/10"
                  >
                    <div className="flex items-center gap-3 text-purple-300">
                      <span className="rounded-lg bg-purple-500/15 p-2">
                        {action.icon}
                      </span>
                      <h3 className="font-semibold text-white">{action.title}</h3>
                    </div>
                    <p className="mt-3 text-sm text-gray-400">{action.desc}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">فعالیت‌های اخیر</h2>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-purple-200"
                >
                  <Bell className="h-4 w-4" />
                  مشاهده اعلان‌ها
                </button>
              </div>
              <div className="mt-6 space-y-4">
                {recentActivities.map((activity, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-3 rounded-2xl border border-gray-800 bg-gray-950/60 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <h3 className="font-semibold">{activity.title}</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        {activity.time}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs ${activity.badge}`}
                    >
                      {activity.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">پروفایل</h2>
                <Settings className="h-5 w-5 text-gray-400" />
              </div>
              <div className="mt-6 flex items-center gap-4">
                <div className="h-14 w-14 overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg font-bold">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (displayName || '?').slice(0, 1)
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">
                    {displayName || 'بدون نام'}
                  </h3>
                  <p className="text-sm text-gray-400">نوع کاربر: معمولی</p>
                </div>
              </div>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl border border-gray-800 bg-gray-900/60 px-4 py-3">
                  <span className="text-gray-400">احراز هویت</span>
                  <span className="text-emerald-300">فعال</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-gray-800 bg-gray-900/60 px-4 py-3">
                  <span className="text-gray-400">تکمیل پروفایل</span>
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10">
                      <svg
                        viewBox="0 0 36 36"
                        className="h-10 w-10 -rotate-90"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="text-gray-700"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeDasharray={`${Math.min(
                            Math.max(profileCompletion.percent, 0),
                            100,
                          )}, 100`}
                          className="text-amber-300 transition-all duration-500"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] text-amber-200">
                        {profileCompletion.percent}%
                      </span>
                    </div>
                    <span className="text-xs text-amber-200">
                      {profileCompletion.filledCount} از {profileCompletion.total}
                    </span>
                  </div>
                </div>
              </div>
              <Link
                href="/support"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-900/50 px-4 py-3 text-sm font-semibold text-gray-200 transition hover:border-purple-500"
              >
                ارتباط با پشتیبانی
                <ShieldCheck className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">ویرایش اطلاعات</h2>
                <Settings className="h-5 w-5 text-gray-400" />
              </div>
              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="text-sm text-gray-400">نام کاربری</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="username"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400">نام نمایشی</label>
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    placeholder="مثال: علی رضایی"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400">تصویر پروفایل</label>
                  <div className="mt-2 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <label
                        htmlFor="avatar"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/10 px-4 py-2 text-sm font-semibold text-purple-200 transition hover:border-purple-400 hover:bg-purple-500/20"
                      >
                        انتخاب عکس
                      </label>
                      <input
                        id="avatar"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          setAvatarFile(e.target.files?.[0] || null);
                          setRemoveAvatar(false);
                        }}
                        className="sr-only"
                      />
                      <span className="text-xs text-gray-400">
                        {avatarFile
                          ? avatarFile.name
                          : user?.avatarUrl
                          ? 'تصویر فعلی انتخاب شده'
                          : 'تصویری انتخاب نشده'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {(user?.avatarUrl || avatarFile) && !removeAvatar && (
                        <button
                          type="button"
                          onClick={() => {
                            setAvatarFile(null);
                            setRemoveAvatar(true);
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:border-red-400/50 hover:bg-red-500/15"
                        >
                          حذف تصویر
                        </button>
                      )}
                      {removeAvatar && (
                        <button
                          type="button"
                          onClick={() => setRemoveAvatar(false)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900/60 px-3 py-2 text-xs font-semibold text-gray-200 transition hover:border-purple-500/60"
                        >
                          لغو حذف
                        </button>
                      )}
                      {removeAvatar && (
                        <span className="text-xs text-amber-200">
                          پس از ذخیره، تصویر حذف خواهد شد.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400">شماره تماس</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="مثال: +989121234567"
                    className="mt-2 w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                  />
                </div>

                <div>
                  <p className="text-sm text-gray-400">اکانت‌های بازی</p>
                  <div className="mt-3 grid gap-3">
                    {gameOptions.map((game) => (
                      <div key={game} className="flex flex-col gap-2">
                        <span className="text-xs text-gray-400">{game}</span>
                        <input
                          type="text"
                          value={formData.gameAccounts[game] || ''}
                          onChange={(e) =>
                            handleGameAccountChange(game, e.target.value)
                          }
                          placeholder="شناسه داخل بازی"
                          className="w-full rounded-xl border border-gray-800 bg-gray-950/60 px-4 py-3 text-sm outline-none transition focus:border-purple-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {(formError || formSuccess) && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-sm ${
                      formError
                        ? 'border-red-500/40 bg-red-500/10 text-red-200'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    }`}
                  >
                    {formError || formSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition hover:-translate-y-0.5 hover:shadow-purple-500/40 disabled:opacity-60"
                >
                  {isSubmitting ? 'در حال بروزرسانی...' : 'ذخیره تغییرات'}
                </button>
              </form>
            </div>

            <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">پاسخ‌های اخیر پشتیبانی</h2>
                <Link
                  href="/support"
                  className="text-sm text-gray-400 hover:text-purple-200"
                >
                  مشاهده همه تیکت‌ها
                </Link>
              </div>
              <div className="mt-5 space-y-3">
                {ticketsError && (
                  <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                    {ticketsError}
                  </div>
                )}
                {ticketsLoading && (
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-300">
                    در حال دریافت تیکت‌ها...
                  </div>
                )}
                {!ticketsLoading && answeredTickets.length === 0 && !ticketsError && (
                  <div className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4 text-sm text-gray-300">
                    تیکتی برای نمایش وجود ندارد.
                  </div>
                )}
                {answeredTickets.map((ticket) => {
                  const statusMeta = getTicketStatusMeta(ticket.status);
                  return (
                    <div
                      key={ticket.id}
                      className="rounded-2xl border border-gray-800 bg-gray-950/60 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">{ticket.id}</span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${statusMeta.tone}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-semibold">{ticket.subject}</p>
                      <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
                        <Clock className="h-3.5 w-3.5" />
                        آخرین پاسخ: {formatRelativeTime(ticket.lastMessageAt)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
