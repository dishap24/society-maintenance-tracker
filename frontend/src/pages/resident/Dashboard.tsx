import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api, type DashboardStats, type Notice } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ClipboardList,
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Megaphone,
  PlusCircle,
  FileText,
  Calendar,
  User
} from 'lucide-react';

export const ResidentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [statsData, noticesData] = await Promise.all([
          api.getDashboardStats(user.id),
          api.getNotices()
        ]);
        setStats(statsData);
        setNotices(noticesData.slice(0, 3)); // show top 3 notices
      } catch (err: any) {
        showToast('Error loading dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, showToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Complaints',
      value: stats?.total || 0,
      icon: ClipboardList,
      bgColor: 'bg-blue-500/10 text-blue-600',
      borderColor: 'border-blue-100',
    },
    {
      title: 'Open',
      value: stats?.open || 0,
      icon: Clock,
      bgColor: 'bg-amber-500/10 text-amber-600',
      borderColor: 'border-amber-100',
    },
    {
      title: 'In Progress',
      value: stats?.inProgress || 0,
      icon: RefreshCw,
      bgColor: 'bg-indigo-500/10 text-indigo-600',
      borderColor: 'border-indigo-100',
    },
    {
      title: 'Resolved',
      value: stats?.resolved || 0,
      icon: CheckCircle2,
      bgColor: 'bg-emerald-500/10 text-emerald-600',
      borderColor: 'border-emerald-100',
    },
    {
      title: 'Overdue',
      value: stats?.overdue || 0,
      icon: AlertTriangle,
      bgColor: 'bg-rose-500/10 text-rose-600',
      borderColor: 'border-rose-100',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-brand-600 to-indigo-700 rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-brand-600/10 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-4">
          <ClipboardList className="w-64 h-64" />
        </div>
        <div className="relative z-10 space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold">Hello, {user?.name}!</h2>
          <p className="text-brand-100 max-w-xl text-sm md:text-base">
            Track and submit maintenance requests for Unit <span className="font-bold underline">{user?.unit}</span>. Check the notice board for important society updates.
          </p>
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/raise-complaint"
              className="inline-flex items-center space-x-2 bg-white text-brand-700 px-4 py-2.5 rounded-xl font-bold text-sm shadow hover:bg-brand-50 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Raise a Complaint</span>
            </Link>
            <Link
              to="/notice-board"
              className="inline-flex items-center space-x-2 bg-brand-700/40 border border-brand-500/30 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-brand-700/60 transition-colors"
            >
              <Megaphone className="w-4 h-4" />
              <span>View Notice Board</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-4">My Complaint Stats</h3>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className={`bg-white border ${card.borderColor} rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.title}
                  </span>
                  <div className={`p-2 rounded-xl ${card.bgColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-2xl md:text-3xl font-extrabold text-slate-800">
                    {card.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Info columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Notices Widget */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <div className="flex items-center space-x-2.5">
              <div className="bg-brand-50 text-brand-600 p-2 rounded-xl">
                <Megaphone className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg">Latest Notices</h3>
            </div>
            <Link
              to="/notice-board"
              className="text-brand-600 hover:text-brand-700 font-bold text-sm"
            >
              View All
            </Link>
          </div>

          <div className="flex-1 space-y-4">
            {notices.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p className="text-sm">No notices posted yet.</p>
              </div>
            ) : (
              notices.map((notice) => (
                <div
                  key={notice.id}
                  className={`p-4 rounded-xl border transition-all ${
                    notice.isImportant
                      ? 'bg-rose-50/50 border-rose-100 hover:border-rose-200'
                      : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <h4 className="font-bold text-slate-800 text-sm md:text-base">
                      {notice.title}
                    </h4>
                    {notice.isImportant && (
                      <span className="bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Important
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 text-xs md:text-sm mt-1.5 line-clamp-2">
                    {notice.content}
                  </p>
                  <div className="flex items-center space-x-4 mt-3 text-[11px] text-slate-400 font-semibold">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(notice.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <User className="w-3.5 h-3.5" />
                      <span>{notice.createdBy}</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Info & Guidelines */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-6 pb-4 border-b border-slate-100">
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg">Support Info</h3>
          </div>

          <div className="space-y-4 text-xs md:text-sm">
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <h4 className="font-bold text-slate-700">Need Help?</h4>
              <p className="text-slate-500">Submit requests under relevant categories. We resolve major issues within 24-48 hours.</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <h4 className="font-bold text-slate-700">Office Timings</h4>
              <p className="text-slate-500">Mon - Sat: 9:00 AM - 6:00 PM</p>
              <p className="text-slate-500 font-semibold">Emergency Support: 24/7 (via Security)</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <h4 className="font-bold text-slate-700">Contact Details</h4>
              <p className="text-slate-500">Phone: +91 98765 43210</p>
              <p className="text-slate-500">Email: support@dishasociety.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
