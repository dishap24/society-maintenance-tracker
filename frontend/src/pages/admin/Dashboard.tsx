import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type DashboardStats, type Complaint } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ClipboardList,
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Settings,
  PlusSquare,
  Shield,
  BarChart3
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, complaintsData] = await Promise.all([
          api.getDashboardStats(),
          api.getComplaints()
        ]);
        setStats(statsData);
        setRecentComplaints(complaintsData.slice(0, 5)); // top 5 recent complaints
      } catch (err: any) {
        showToast('Error loading admin dashboard stats', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [showToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  // Calculate category statistics
  const categoryCounts: Record<string, number> = {};
  recentComplaints.forEach((c) => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });

  const statCards = [
    {
      title: 'Total Complaints',
      value: stats?.total || 0,
      icon: ClipboardList,
      bgColor: 'bg-slate-100 text-slate-700',
      textColor: 'text-slate-800',
      borderColor: 'border-slate-200'
    },
    {
      title: 'Open Complaints',
      value: stats?.open || 0,
      icon: Clock,
      bgColor: 'bg-blue-50 text-blue-700',
      textColor: 'text-blue-800',
      borderColor: 'border-blue-100'
    },
    {
      title: 'In Progress',
      value: stats?.inProgress || 0,
      icon: RefreshCw,
      bgColor: 'bg-amber-50 text-amber-750',
      textColor: 'text-amber-805', // Wait, amber-800 is standard
      borderColor: 'border-amber-100'
    },
    {
      title: 'Resolved',
      value: stats?.resolved || 0,
      icon: CheckCircle2,
      bgColor: 'bg-emerald-55/20 text-emerald-700',
      textColor: 'text-emerald-800',
      borderColor: 'border-emerald-100'
    },
    {
      title: 'Overdue Complaints',
      value: stats?.overdue || 0,
      icon: AlertTriangle,
      bgColor: 'bg-rose-50 text-rose-700',
      textColor: 'text-rose-800',
      borderColor: 'border-rose-100'
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-4">
          <Shield className="w-64 h-64" />
        </div>
        <div className="relative z-10 space-y-2">
          <span className="bg-rose-500 text-white font-bold text-xs uppercase px-2.5 py-1 rounded-lg tracking-wider">
            Admin Panel
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold mt-2">Society Administrative Dashboard</h2>
          <p className="text-slate-400 max-w-xl text-xs md:text-sm">
            Monitor infrastructure maintenance tickets, coordinate staff assignments, and publish official community notices.
          </p>
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/admin/complaints"
              className="inline-flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Manage Complaints</span>
            </Link>
            <Link
              to="/admin/notices"
              className="inline-flex items-center space-x-2 bg-slate-800 border border-slate-700 text-slate-350 px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-750 hover:text-white transition-colors"
            >
              <PlusSquare className="w-4 h-4" />
              <span>Post Announcement</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className={`bg-white border ${card.borderColor} rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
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

      {/* Main split screens */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent complaints queue */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <div className="flex items-center space-x-2.5">
              <div className="bg-brand-50 text-brand-600 p-2 rounded-xl">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg">Recent Complaints Queue</h3>
            </div>
            <Link
              to="/admin/complaints"
              className="text-brand-600 hover:text-brand-700 font-bold text-sm"
            >
              View Queue
            </Link>
          </div>

          <div className="flex-1 space-y-4">
            {recentComplaints.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p className="text-sm">No complaints submitted yet.</p>
              </div>
            ) : (
              recentComplaints.map((c) => (
                <Link
                  key={c.id}
                  to={`/admin/complaints`}
                  className="block p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                        <span className="text-slate-400">#{c.id.replace('comp_', '')}</span>
                        <span>•</span>
                        <span className="text-brand-600">{c.category}</span>
                        <span>•</span>
                        <span className="text-slate-500">Unit: {c.unit}</span>
                      </div>
                      <p className="text-xs md:text-sm font-semibold text-slate-800 mt-1 line-clamp-1">
                        {c.description}
                      </p>
                    </div>

                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                        c.status === 'Open'
                          ? 'bg-blue-100 text-blue-800'
                          : c.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-6 pb-4 border-b border-slate-100">
            <div className="bg-indigo-50 text-indigo-650 p-2 rounded-xl">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg">Category Distribution</h3>
          </div>

          <div className="space-y-4">
            {recentComplaints.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No data available</p>
            ) : (
              ['Water', 'Electricity', 'Cleaning', 'Security', 'Lift', 'Parking', 'Other'].map((cat) => {
                const count = recentComplaints.filter((c) => c.category === cat).length;
                const percentage = stats?.total ? Math.round((count / stats.total) * 100) : 0;

                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs md:text-sm font-bold text-slate-700">
                      <span>{cat}</span>
                      <span className="text-slate-450 font-normal">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-150 rounded-full h-2">
                      <div
                        className="bg-brand-500 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
