import React, { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api, type Complaint } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ClipboardList,
  Search,
  PlusCircle,
  Clock,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Calendar
} from 'lucide-react';

const CATEGORIES = ['Water', 'Electricity', 'Cleaning', 'Security', 'Lift', 'Parking', 'Other'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Overdue'];

export const MyComplaints: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      if (!user) return;
      try {
        const data = await api.getComplaints({
          residentId: user.id,
          category: selectedCategory || undefined,
          status: selectedStatus || undefined
        });
        setComplaints(data);
      } catch (err: any) {
        showToast('Failed to load complaints', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [user, selectedCategory, selectedStatus, showToast]);

  const filteredComplaints = complaints.filter(c =>
    c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string, overdue: boolean) => {
    if (overdue) {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Overdue</span>
        </span>
      );
    }

    switch (status) {
      case 'Open':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3.5 h-3.5" />
            <span>Open</span>
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>In Progress</span>
          </span>
        );
      case 'Resolved':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Resolved</span>
          </span>
        );
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-red-100 text-red-800 border border-red-200">
            High
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-orange-100 text-orange-800 border border-orange-200">
            Medium
          </span>
        );
      case 'Low':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-700 border border-slate-200">
            Low
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="bg-brand-50 text-brand-600 p-2.5 rounded-xl shadow-sm">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">My Complaints</h2>
            <p className="text-sm text-slate-500">View and track all maintenance requests submitted by you</p>
          </div>
        </div>

        <RouterLink
          to="/raise-complaint"
          className="inline-flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow hover:shadow-brand-600/10 transition-colors self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Raise Complaint</span>
        </RouterLink>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="md:col-span-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search description, ID, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
            />
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            >
              <option value="">All Statuses</option>
              {STATUSES.map(stat => (
                <option key={stat} value={stat}>{stat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[250px]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-600"></div>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-450 mb-4 border border-slate-100">
            <ClipboardList className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">No Complaints Found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6 font-semibold">
            {searchTerm || selectedCategory || selectedStatus
              ? "We couldn't find any complaints matching your active filters."
              : "You haven't filed any complaints yet."}
          </p>
          {(searchTerm || selectedCategory || selectedStatus) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setSelectedStatus('');
              }}
              className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl text-xs transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredComplaints.map((complaint) => (
            <RouterLink
              key={complaint.id}
              to={`/complaints/${complaint.id}`}
              className="group bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 md:p-6 shadow-sm hover:shadow transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    #{complaint.id.replace('comp_', '')}
                  </span>
                  <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                    {complaint.category}
                  </span>
                  {getPriorityBadge(complaint.priority)}
                  {getStatusBadge(complaint.status, complaint.overdue)}
                </div>

                <h4 className="font-bold text-slate-800 text-base line-clamp-1 group-hover:text-brand-600 transition-colors">
                  {complaint.description}
                </h4>

                <div className="flex items-center space-x-3 text-xs text-slate-400 font-semibold">
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Submitted: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                  </span>
                  <span>•</span>
                  <span>Last update: {new Date(complaint.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end border-t border-slate-100 pt-4 md:pt-0 md:border-none">
                <span className="text-xs text-brand-600 font-bold md:hidden flex items-center space-x-1">
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <div className="hidden md:flex p-2.5 rounded-xl bg-slate-50 group-hover:bg-brand-50 text-slate-400 group-hover:text-brand-600 transition-all">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </RouterLink>
          ))}
        </div>
      )}
    </div>
  );
};
