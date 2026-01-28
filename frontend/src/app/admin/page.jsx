'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserCheck,
  Wallet,
  ShoppingBag,
  ShieldCheck,
  ServerCog,
  Bell,
  MessageSquare,
  Send,
  AlertTriangle,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import { Vazirmatn } from 'next/font/google';
import { useAuth } from '../../context/AuthContext';

const vazirmatn = Vazirmatn({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
});

const kpis = [
  {
    title: 'کاربران فعال',
    value: '۱۲,۴۵۰',
    trend: '+۸٪',
    icon: <Users className="h-5 w-5" />,
    tone: 'text-emerald-300',
  },
  {
    title: 'تایید هویت',
    value: '۹۴٪',
    trend: '+۲٪',
    icon: <UserCheck className="h-5 w-5" />,
    tone: 'text-sky-300',
  },
  {
    title: 'گردش مالی',
    value: '۳.۲B تومان',
    trend: '+۱۲٪',
    icon: <Wallet className="h-5 w-5" />,
    tone: 'text-amber-300',
  },
  {
    title: 'سفارش‌های امروز',
    value: '۳۸۶',
    trend: '-۳٪',
    icon: <ShoppingBag className="h-5 w-5" />,
    tone: 'text-rose-300',
  },
];

const recentOrders = [
  {
    id: 'ORD-5841',
    user: 'آرمان حسینی',
    amount: '۲۹۰,۰۰۰ تومان',
    status: 'موفق',
    tone: 'bg-emerald-500/15 text-emerald-200',
  },
  {
    id: 'ORD-5832',
    user: 'لیلا مرادی',
    amount: '۱۱۰,۰۰۰ تومان',
    status: 'در انتظار',
    tone: 'bg-amber-500/15 text-amber-200',
  },
  {
    id: 'ORD-5820',
    user: 'سجاد عظیمی',
    amount: '۵۶۰,۰۰۰ تومان',
    status: 'ناموفق',
    tone: 'bg-rose-500/15 text-rose-200',
  },
];

const quickActions = [
  {
    title: 'مدیریت نقش‌ها',
    desc: 'سطوح دسترسی ادمین‌ها',
    icon: <ShieldCheck className="h-5 w-5" />,
  },
  {
    title: 'کنترل سرور',
    desc: 'مانیتورینگ و لاگ‌ها',
    icon: <ServerCog className="h-5 w-5" />,
  },
  {
    title: 'اعلان‌های فوری',
    desc: 'ارسال پیام عمومی',
    icon: <Bell className="h-5 w-5" />,
  },
  {
    title: 'گزارش تخلف',
    desc: 'رسیدگی به ریپورت‌ها',
    icon: <AlertTriangle className="h-5 w-5" />,
  },
];

const systemStatus = [
  { label: 'API اصلی', value: 'پایدار', tone: 'text-emerald-300' },
  { label: 'پرداخت‌ها', value: 'نوسان جزئی', tone: 'text-amber-300' },
  { label: 'ماژول مسابقات', value: 'پایدار', tone: 'text-emerald-300' },
  { label: 'سرور فایل', value: 'نیاز به بررسی', tone: 'text-rose-300' },
];

export default function AdminPanelPage() {
  const router = useRouter();
  const { user: currentUser, isLoading } = useAuth();
  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(
    currentUser?.role?.toUpperCase?.(),
  );
  const isSuperAdmin =
    currentUser?.role?.toUpperCase?.() === 'SUPER_ADMIN';
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState('');
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [recentError, setRecentError] = useState('');
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketsError, setTicketsError] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketError, setTicketError] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState({
    loading: false,
    error: '',
    success: '',
  });
  const [actionLoadingId, setActionLoadingId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [userCodeQuery, setUserCodeQuery] = useState('');
  const [walletActionId, setWalletActionId] = useState('');
  const [walletActionError, setWalletActionError] = useState('');
  const [walletActionSuccess, setWalletActionSuccess] = useState('');
  const [walletCreditAmount, setWalletCreditAmount] = useState({});
  const [createForm, setCreateForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    isAdmin: false,
  });
  const [createStatus, setCreateStatus] = useState({
    loading: false,
    error: '',
    success: '',
  });

  const formatCurrency = (value) =>
    new Intl.NumberFormat('fa-IR').format(
      Number.isFinite(value) ? value : 0,
    );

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

  const getUserBadge = (role) => {
    if (role === 'SUPER_ADMIN') return 'سوپر ادمین';
    if (role === 'ADMIN') return 'ادمین';
    return 'تازه‌وارد';
  };

  const getTicketStatus = (status) => {
    switch (status) {
      case 'ANSWERED':
        return { label: 'پاسخ داده شد', tone: 'bg-emerald-500/15 text-emerald-200' };
      case 'CLOSED':
        return { label: 'بسته شده', tone: 'bg-slate-700/50 text-slate-200' };
      default:
        return { label: 'باز', tone: 'bg-amber-500/15 text-amber-200' };
    }
  };

  const fetchUsers = async (codeOverride) => {
    setUsersLoading(true);
    setUsersError('');
    try {
      const targetCode =
        typeof codeOverride === 'string' ? codeOverride : userCodeQuery;
      const query = new URLSearchParams();
      if (targetCode.trim()) {
        query.set('userCode', targetCode.trim());
      }
      const response = await fetch(
        `http://localhost:5000/api/admin/users${query.toString() ? `?${query}` : ''}`,
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت کاربران');
      }
      setUsers(data.users || []);
      setTotalUsers(data.totalUsers || 0);
    } catch (error) {
      setUsersError(error?.message || 'خطا در دریافت کاربران');
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchRecentUsers = async () => {
    setRecentLoading(true);
    setRecentError('');
    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/users/recent',
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت کاربران جدید');
      }
      setRecentUsers(data.users || []);
    } catch (error) {
      setRecentError(error?.message || 'خطا در دریافت کاربران جدید');
    } finally {
      setRecentLoading(false);
    }
  };

  const fetchTickets = async () => {
    setTicketsLoading(true);
    setTicketsError('');
    try {
      const response = await fetch('http://localhost:5000/api/admin/tickets', {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت تیکت‌ها');
      }
      setTickets(data.tickets || []);
      if (!selectedTicketId && data.tickets?.[0]?.id) {
        setSelectedTicketId(data.tickets[0].id);
      }
    } catch (error) {
      setTicketsError(error?.message || 'خطا در دریافت تیکت‌ها');
    } finally {
      setTicketsLoading(false);
    }
  };

  const fetchTicketDetails = async (id) => {
    if (!id) return;
    setTicketLoading(true);
    setTicketError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/tickets/${id}`,
        {
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در دریافت جزئیات تیکت');
      }
      setSelectedTicket(data.ticket || null);
    } catch (error) {
      setTicketError(error?.message || 'خطا در دریافت جزئیات تیکت');
    } finally {
      setTicketLoading(false);
    }
  };

  useEffect(() => {
    if (isLoading) return;
    if (!isAdmin) return;
    fetchUsers();
    fetchRecentUsers();
    fetchTickets();
  }, [isAdmin, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    if (!isAdmin) {
      router.replace('/');
    }
  }, [isAdmin, isLoading, router]);

  useEffect(() => {
    if (!selectedTicketId) return;
    fetchTicketDetails(selectedTicketId);
  }, [selectedTicketId]);

  const handleBanToggle = async (user) => {
    if (actionLoadingId) return;
    setActionLoadingId(user._id);
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/ban`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ban: !user.isBanned,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در تغییر وضعیت بن');
      }
      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? { ...item, isBanned: data?.user?.isBanned }
            : item,
        ),
      );
    } catch (error) {
      setUsersError(error?.message || 'خطا در تغییر وضعیت بن');
    } finally {
      setActionLoadingId('');
    }
  };

  const handleDeleteUser = async () => {
    if (actionLoadingId || !deleteTarget) return;
    const targetUser = deleteTarget;
    setActionLoadingId(targetUser._id);
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${targetUser._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در حذف کاربر');
      }
      setUsers((prev) => prev.filter((item) => item._id !== targetUser._id));
      setTotalUsers((prev) => Math.max(prev - 1, 0));
      setDeleteTarget(null);
    } catch (error) {
      setUsersError(error?.message || 'خطا در حذف کاربر');
    } finally {
      setActionLoadingId('');
    }
  };

  const handleWalletCredit = async (user) => {
    if (!isSuperAdmin || walletActionId) return;
    const rawAmount = walletCreditAmount[user._id];
    const amount = Number(rawAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setWalletActionError('مبلغ شارژ نامعتبر است');
      setWalletActionSuccess('');
      return;
    }

    setWalletActionId(user._id);
    setWalletActionError('');
    setWalletActionSuccess('');

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/wallet/credit`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در شارژ کیف پول');
      }
      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? {
                ...item,
                wallet: data?.user?.wallet || {
                  ...(item.wallet || {}),
                  balance: data?.walletBalance ?? item.wallet?.balance,
                },
              }
            : item,
        ),
      );
      setWalletCreditAmount((prev) => ({ ...prev, [user._id]: '' }));
      setWalletActionSuccess('کیف پول با موفقیت شارژ شد');
    } catch (error) {
      setWalletActionError(error?.message || 'خطا در شارژ کیف پول');
    } finally {
      setWalletActionId('');
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    if (createStatus.loading) return;
    setCreateStatus({ loading: true, error: '', success: '' });

    if (
      !createForm.fullName.trim() ||
      !createForm.username.trim() ||
      !createForm.email.trim() ||
      !createForm.password
    ) {
      setCreateStatus({
        loading: false,
        error: 'همه فیلدها الزامی است',
        success: '',
      });
      return;
    }
    try {
      const response = await fetch('http://localhost:5000/api/admin/users', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: createForm.username.trim(),
          displayName: createForm.fullName.trim(),
          email: createForm.email.trim(),
          password: createForm.password,
          isAdmin: createForm.isAdmin,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'خطا در ایجاد کاربر');
      }
      setCreateStatus({
        loading: false,
        error: '',
        success: 'کاربر با موفقیت ساخته شد',
      });
      setCreateForm({
        fullName: '',
        username: '',
        email: '',
        password: '',
        isAdmin: false,
      });
      fetchUsers();
    } catch (error) {
      setCreateStatus({
        loading: false,
        error: error?.message || 'خطا در ایجاد کاربر',
        success: '',
      });
    }
  };

  const handleReply = async () => {
    if (!selectedTicketId || replyStatus.loading) return;
    if (!replyMessage.trim()) {
      setReplyStatus({
        loading: false,
        error: 'متن پاسخ نمی‌تواند خالی باشد.',
        success: '',
      });
      return;
    }

    setReplyStatus({ loading: true, error: '', success: '' });
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/tickets/${selectedTicketId}/reply`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: replyMessage }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'ارسال پاسخ با خطا مواجه شد');
      }

      const nextMessage = data?.ticket?.lastMessage;
      setSelectedTicket((prev) =>
        prev
          ? {
              ...prev,
              status: data?.ticket?.status || prev.status,
              lastMessageAt: data?.ticket?.lastMessageAt || prev.lastMessageAt,
              messages: nextMessage
                ? [...(prev.messages || []), nextMessage]
                : prev.messages,
            }
          : prev,
      );
      setTickets((prev) =>
        prev.map((ticket) =>
          ticket.id === selectedTicketId
            ? {
                ...ticket,
                status: data?.ticket?.status || ticket.status,
                lastMessageAt: data?.ticket?.lastMessageAt || ticket.lastMessageAt,
                lastMessage: nextMessage || ticket.lastMessage,
              }
            : ticket,
        ),
      );
      setReplyMessage('');
      setReplyStatus({ loading: false, error: '', success: 'پاسخ ارسال شد.' });
    } catch (error) {
      setReplyStatus({
        loading: false,
        error: error?.message || 'ارسال پاسخ با خطا مواجه شد',
        success: '',
      });
    }
  };

  if (isLoading) {
    return (
      <main
        className={`${vazirmatn.className} min-h-screen bg-slate-950 text-slate-100`}
        dir="rtl"
      >
        <section className="container mx-auto flex min-h-screen items-center justify-center px-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-300">
            در حال بررسی دسترسی...
          </div>
        </section>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main
        className={`${vazirmatn.className} min-h-screen bg-slate-950 text-slate-100`}
        dir="rtl"
      >
        <section className="container mx-auto flex min-h-screen items-center justify-center px-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-300">
            دسترسی به پنل مدیریت برای شما مجاز نیست.
          </div>
        </section>
      </main>
    );
  }

  return (
    <main
      className={`${vazirmatn.className} min-h-screen bg-slate-950 text-slate-100`}
      dir="rtl"
    >
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-200">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">حذف کاربر</h3>
                <p className="text-sm text-slate-400">
                  این عملیات قابل بازگشت نیست.
                </p>
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
              آیا از حذف کاربر{' '}
              <span className="font-semibold text-slate-100">
                {deleteTarget.displayName || deleteTarget.username}
              </span>{' '}
              مطمئن هستید؟
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={actionLoadingId === deleteTarget._id}
                onClick={handleDeleteUser}
                className="flex-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:border-rose-400/70 disabled:opacity-50"
              >
                {actionLoadingId === deleteTarget._id
                  ? 'در حال حذف...'
                  : 'تایید حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
      <section className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0">
          <div className="absolute -top-16 right-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-14 relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
                <ShieldCheck className="h-4 w-4" />
                پنل مدیریت سامانه
              </span>
              <h1 className="text-3xl md:text-4xl font-bold">
                نمای کلی عملکرد و عملیات
              </h1>
              <p className="text-slate-300 leading-relaxed">
                این داشبورد برای مانیتورینگ کاربران، سفارش‌ها و سلامت سیستم طراحی شده است. داده‌ها فعلا استاتیک هستند تا ساختار کلی دیده شود.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/panel"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm text-slate-200 transition hover:border-emerald-500/60"
              >
                ورود به پنل کاربر
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30"
              >
                تولید گزارش روزانه
                <FileText className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {kpis.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">{item.title}</span>
                <span className={`${item.tone}`}>{item.icon}</span>
              </div>
              <p className="mt-4 text-2xl font-bold">{item.value}</p>
              <p className="mt-2 text-sm text-slate-400">
                تغییر هفتگی:
                <span className="mr-2 text-emerald-200">{item.trend}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">آخرین سفارش‌ها</h2>
                <Link href="/marketplace" className="text-sm text-slate-400 hover:text-emerald-200">
                  مشاهده همه
                </Link>
              </div>
              <div className="mt-6 space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="text-sm text-slate-400">{order.id}</p>
                      <h3 className="mt-1 font-semibold">{order.user}</h3>
                    </div>
                    <p className="text-sm text-slate-300">{order.amount}</p>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs ${order.tone}`}>
                      {order.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">کاربران جدید</h2>
                <button
                  type="button"
                  className="text-sm text-slate-400 hover:text-emerald-200"
                >
                  فیلتر پیشرفته
                </button>
              </div>
              <div className="mt-6 space-y-4">
                {recentError && (
                  <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                    {recentError}
                  </div>
                )}
                {recentLoading && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                    در حال دریافت کاربران جدید...
                  </div>
                )}
                {!recentLoading && recentUsers.length === 0 && !recentError && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                    کاربر جدیدی ثبت نشده است.
                  </div>
                )}
                {recentUsers.map((user) => (
                  <div
                    key={user._id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <h3 className="font-semibold">
                        {user.displayName || user.username}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {formatRelativeTime(user.createdAt)}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-800/70 px-3 py-1 text-xs text-slate-200">
                      {getUserBadge(user.role)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="text-xl font-bold">وضعیت سیستم</h2>
              <div className="mt-6 space-y-3 text-sm">
                {systemStatus.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
                  >
                    <span className="text-slate-400">{item.label}</span>
                    <span className={item.tone}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="text-xl font-bold">کارهای سریع</h2>
              <div className="mt-6 grid gap-4">
                {quickActions.map((action) => (
                  <button
                    key={action.title}
                    type="button"
                    className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-right transition hover:border-emerald-500/40 hover:bg-slate-950"
                  >
                    <span className="rounded-lg bg-emerald-500/15 p-2 text-emerald-200">
                      {action.icon}
                    </span>
                    <span>
                      <span className="block font-semibold">{action.title}</span>
                      <span className="block text-xs text-slate-400">
                        {action.desc}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">تیکت‌های پشتیبانی</h2>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-xs text-slate-300">
                <MessageSquare className="h-4 w-4" />
                مدیریت مکاتبات
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {ticketsError && (
                <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                  {ticketsError}
                </div>
              )}
              {ticketsLoading && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  در حال دریافت تیکت‌ها...
                </div>
              )}
              {!ticketsLoading && tickets.length === 0 && !ticketsError && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  تیکتی ثبت نشده است.
                </div>
              )}
              <div className="max-h-[420px] space-y-3 overflow-y-auto pr-2 themed-scrollbar">
                {tickets.map((ticket) => {
                  const statusMeta = getTicketStatus(ticket.status);
                  const isActive = selectedTicketId === ticket.id;
                  const userLabel =
                    ticket.user?.displayName ||
                    ticket.user?.username ||
                    ticket.name ||
                    'کاربر ناشناس';

                  return (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => setSelectedTicketId(ticket.id)}
                      className={`w-full rounded-2xl border p-4 text-right transition ${
                        isActive
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-950/60 hover:border-emerald-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{userLabel}</span>
                        <span className={`rounded-full px-3 py-1 ${statusMeta.tone}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-100">
                        {ticket.subject}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        آخرین پیام: {formatRelativeTime(ticket.lastMessageAt)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">جزئیات تیکت</h2>
                <p className="mt-1 text-sm text-slate-400">
                  پاسخ را اینجا ارسال کنید.
                </p>
              </div>
              {selectedTicket?.status && (
                <span className={`rounded-full px-3 py-1 text-xs ${getTicketStatus(selectedTicket.status).tone}`}>
                  {getTicketStatus(selectedTicket.status).label}
                </span>
              )}
            </div>

            {ticketError && (
              <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                {ticketError}
              </div>
            )}

            {ticketLoading && (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                در حال دریافت جزئیات تیکت...
              </div>
            )}

            {!ticketLoading && !selectedTicket && (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                یک تیکت را از لیست انتخاب کنید.
              </div>
            )}

            {!ticketLoading && selectedTicket && (
              <>
                <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  <p className="font-semibold text-slate-100">
                    {selectedTicket.subject}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    ارسال‌کننده:{' '}
                    {selectedTicket.user?.displayName ||
                      selectedTicket.user?.username ||
                      selectedTicket.name ||
                      'کاربر ناشناس'}
                  </p>
                  {(selectedTicket.user?.userCode || selectedTicket.user?.email || selectedTicket.email) && (
                    <p className="mt-1 text-xs text-slate-400">
                      {selectedTicket.user?.userCode && (
                        <span>کد: {selectedTicket.user.userCode} </span>
                      )}
                      {selectedTicket.user?.email || selectedTicket.email}
                    </p>
                  )}
                </div>

                <div className="mt-4 max-h-[320px] space-y-3 overflow-y-auto pr-2 themed-scrollbar">
                  {(selectedTicket.messages || []).map((message, index) => {
                    const isSupport = message.sender === 'SUPPORT';
                    return (
                      <div
                        key={`${message.createdAt || index}-${index}`}
                        className={`rounded-2xl border px-4 py-3 text-sm ${
                          isSupport
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                            : 'border-slate-800 bg-slate-950/60 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>{isSupport ? 'پشتیبانی' : 'کاربر'}</span>
                          <span>{formatRelativeTime(message.createdAt)}</span>
                        </div>
                        <p className="mt-2 leading-relaxed text-slate-200">
                          {message.body}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <label className="text-xs text-slate-400">پاسخ شما</label>
                  <textarea
                    rows={4}
                    value={replyMessage}
                    onChange={(event) => setReplyMessage(event.target.value)}
                    placeholder="پاسخ خود را بنویسید..."
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                  />
                  {(replyStatus.error || replyStatus.success) && (
                    <div
                      className={`mt-3 rounded-xl border px-4 py-3 text-xs ${
                        replyStatus.error
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                          : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      }`}
                    >
                      {replyStatus.error || replyStatus.success}
                    </div>
                  )}
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      disabled={replyStatus.loading}
                      onClick={handleReply}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-100 transition hover:border-emerald-400/70 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      {replyStatus.loading ? 'در حال ارسال...' : 'ارسال پاسخ'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-bold">همه کاربران</h2>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                مجموع کاربران:
                <span className="text-slate-200">{totalUsers}</span>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="flex-1">
                <label className="text-xs text-slate-400">جستجو با کد کاربر</label>
                <input
                  type="text"
                  value={userCodeQuery}
                  onChange={(event) => setUserCodeQuery(event.target.value)}
                  placeholder="مثلا: U12AB34CD"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fetchUsers()}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 transition hover:border-emerald-400/70"
                >
                  جستجو
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserCodeQuery('');
                    fetchUsers('');
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-200 transition hover:border-slate-500"
                >
                  پاک کردن
                </button>
              </div>
            </div>
            {usersError && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {usersError}
              </div>
            )}
            {(walletActionError || walletActionSuccess) && (
              <div
                className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                  walletActionError
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                }`}
              >
                {walletActionError || walletActionSuccess}
              </div>
            )}
            <div className="mt-6 max-h-[520px] space-y-4 overflow-y-auto pr-2 themed-scrollbar">
              {usersLoading && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  در حال دریافت کاربران...
                </div>
              )}
              {!usersLoading && users.length === 0 && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                  کاربری یافت نشد.
                </div>
              )}
              {users.map((user) => {
                const isTargetSuperAdmin = user.role === 'SUPER_ADMIN';
                const isTargetAdmin = user.role === 'ADMIN';
                const roleLabel = isTargetSuperAdmin
                  ? 'سوپر ادمین'
                  : isTargetAdmin
                    ? 'ادمین'
                    : 'کاربر';
                const canModerate =
                  user.role === 'USER' || (isSuperAdmin && isTargetAdmin);

                return (
                  <div
                    key={user._id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400">
                        کد کاربر: {user.userCode || user._id}
                      </p>
                      <h3 className="text-sm font-semibold">
                        {user.displayName || user.username}
                      </h3>
                      <p className="text-xs text-slate-400">{user.email}</p>
                      <p className="text-xs text-slate-400">
                        کیف پول: {formatCurrency(user.wallet?.balance)} تومان
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-200">
                        نقش: {roleLabel}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 ${
                          user.isBanned
                            ? 'bg-amber-500/15 text-amber-200'
                            : 'bg-emerald-500/15 text-emerald-200'
                        }`}
                      >
                        {user.isBanned ? 'بن شده' : 'فعال'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={
                          actionLoadingId === user._id || !canModerate
                        }
                        onClick={() => handleBanToggle(user)}
                        className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs text-slate-200 transition hover:border-amber-400/60 disabled:opacity-50"
                      >
                        {user.isBanned ? 'رفع بن' : 'بن کردن'}
                      </button>
                      <button
                        type="button"
                        disabled={
                          actionLoadingId === user._id || !canModerate
                        }
                        onClick={() => setDeleteTarget(user)}
                        className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 transition hover:border-rose-400/70 disabled:opacity-50"
                      >
                        حذف از سایت
                      </button>
                      {isSuperAdmin && !isTargetSuperAdmin && (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={walletCreditAmount[user._id] ?? ''}
                            onChange={(event) =>
                              setWalletCreditAmount((prev) => ({
                                ...prev,
                                [user._id]: event.target.value,
                              }))
                            }
                            placeholder="مبلغ شارژ"
                            className="w-28 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-100 outline-none transition focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            disabled={walletActionId === user._id}
                            onClick={() => handleWalletCredit(user)}
                            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200 transition hover:border-emerald-400/70 disabled:opacity-50"
                          >
                            {walletActionId === user._id
                              ? 'در حال شارژ...'
                              : 'شارژ کیف پول'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-xl font-bold">افزودن کاربر جدید</h2>
            <p className="mt-2 text-sm text-slate-400">
              ساخت دستی کاربر با امکان تعیین نقش ادمین.
            </p>
            <form className="mt-6 space-y-4" onSubmit={handleCreateUser}>
              <div>
                <label className="text-sm text-slate-400">نام کامل</label>
                <input
                  type="text"
                  value={createForm.fullName}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      fullName: event.target.value,
                    }))
                  }
                  placeholder="مثلا: نیما فرهادی"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">نام کاربری</label>
                <input
                  type="text"
                  value={createForm.username}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      username: event.target.value,
                    }))
                  }
                  placeholder="username"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">ایمیل</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      email: event.target.value,
                    }))
                  }
                  placeholder="name@email.com"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">رمز عبور</label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      password: event.target.value,
                    }))
                  }
                  placeholder="حداقل ۸ کاراکتر"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={createForm.isAdmin}
                    disabled={!isSuperAdmin}
                    onChange={(event) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        isAdmin: event.target.checked,
                      }))
                    }
                  />
                  ساخت کاربر به عنوان ادمین
                </label>
              </div>
              {!isSuperAdmin && (
                <p className="text-xs text-slate-400">
                  فقط سوپر ادمین می‌تواند کاربر را ادمین کند.
                </p>
              )}
              {(createStatus.error || createStatus.success) && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    createStatus.error
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  }`}
                >
                  {createStatus.error || createStatus.success}
                </div>
              )}
              <button
                type="submit"
                disabled={createStatus.loading}
                className="w-full rounded-xl bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 disabled:opacity-50"
              >
                {createStatus.loading ? 'در حال ایجاد...' : 'ایجاد کاربر'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}






