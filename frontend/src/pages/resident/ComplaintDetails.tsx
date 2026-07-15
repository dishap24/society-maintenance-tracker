import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, type Complaint } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ArrowLeft,
  Calendar,
  User,
  Home,
  Tag,
  AlertOctagon,
  Clock,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  FileText
} from 'lucide-react';

export const ComplaintDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) return;
      try {
        const data = await api.getComplaintDetails(id);
        setComplaint(data);
      } catch (err: any) {
        showToast('Failed to load complaint details', 'error');
        navigate('/my-complaints');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, navigate, showToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-800">Complaint Not Found</h3>
        <p className="text-sm text-slate-500 mb-6 font-semibold">The request you are trying to view does not exist.</p>
        <Link
          to="/my-complaints"
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors"
        >
          Back to list
        </Link>
      </div>
    );
  }

  const getStatusPill = (status: string, overdue: boolean) => {
    if (overdue) {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-200">
          <AlertOctagon className="w-3.5 h-3.5" />
          <span>Overdue</span>
        </span>
      );
    }

    switch (status) {
      case 'Open':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3.5 h-3.5" />
            <span>Open</span>
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>In Progress</span>
          </span>
        );
      case 'Resolved':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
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
        return <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-red-100 text-red-800 border border-red-200">High</span>;
      case 'Medium':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-orange-100 text-orange-800 border border-orange-200">Medium</span>;
      case 'Low':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 border border-slate-200">Low</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header back button */}
      <div>
        <Link
          to="/my-complaints"
          className="inline-flex items-center space-x-2 text-sm text-slate-650 hover:text-brand-600 font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Complaints</span>
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Description & Photo */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-3">
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                  Complaint #{complaint.id.replace('comp_', '')}
                </span>
                <h3 className="text-xl font-bold text-slate-800">
                  {complaint.category} Request
                </h3>
              </div>
              <div className="flex items-center space-x-2.5">
                {getPriorityBadge(complaint.priority)}
                {getStatusPill(complaint.status, complaint.overdue)}
              </div>
            </div>

            {/* Warn banner if overdue */}
            {complaint.overdue && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start space-x-3 text-rose-800 text-xs md:text-sm">
                <AlertOctagon className="w-5 h-5 flex-shrink-0 text-rose-500" />
                <div>
                  <p className="font-bold">Overdue Warning</p>
                  <p className="mt-0.5 text-rose-650">This complaint has remained unresolved for more than 7 days. Escalation protocols are active.</p>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-700 text-sm flex items-center space-x-2">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Description</span>
              </h4>
              <p className="text-slate-650 text-sm bg-slate-50 border border-slate-100 rounded-xl p-4 leading-relaxed whitespace-pre-wrap">
                {complaint.description}
              </p>
            </div>

            {/* Attachment */}
            {complaint.imageUrl && (
              <div className="space-y-2">
                <h4 className="font-bold text-slate-700 text-sm">Uploaded Reference Photo</h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 max-w-[500px]">
                  <img
                    src={api.getApiUrl(complaint.imageUrl)}
                    alt="Reference attachment"
                    className="w-full h-auto object-contain hover:scale-[1.01] transition-transform duration-200"
                    onError={(e) => {
                      // fallback for broke image paths
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?w=600&auto=format&fit=crop&q=60';
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Metadata & History Timeline */}
        <div className="space-y-6">
          {/* Metadata Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-800 text-sm pb-2 border-b border-slate-100">
              Details Summary
            </h4>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-center text-slate-600 justify-between">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span>Resident</span>
                </div>
                <span className="font-semibold text-slate-800">{complaint.residentName}</span>
              </div>

              <div className="flex items-center text-slate-600 justify-between">
                <div className="flex items-center space-x-2">
                  <Home className="w-4 h-4 text-slate-400" />
                  <span>Unit Number</span>
                </div>
                <span className="font-semibold text-slate-800">{complaint.unit}</span>
              </div>

              <div className="flex items-center text-slate-600 justify-between">
                <div className="flex items-center space-x-2">
                  <Tag className="w-4 h-4 text-slate-400" />
                  <span>Category</span>
                </div>
                <span className="font-semibold text-slate-800">{complaint.category}</span>
              </div>

              <div className="flex items-center text-slate-600 justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>Filed Date</span>
                </div>
                <span className="font-semibold text-slate-800">
                  {new Date(complaint.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Workflow Timeline */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col">
            <h4 className="font-bold text-slate-800 text-sm pb-3 border-b border-slate-100 mb-6">
              Status History Timeline
            </h4>

            <div className="relative border-l border-slate-200 ml-3.5 space-y-8 flex-1">
              {complaint.history.map((step, idx) => {
                const isCurrent = idx === complaint.history.length - 1;

                return (
                  <div key={idx} className="relative pl-6">
                    {/* Circle marker */}
                    <div
                      className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 ${
                        isCurrent
                          ? 'bg-brand-600 border-brand-200 ring-4 ring-brand-100'
                          : 'bg-slate-200 border-white'
                      }`}
                    ></div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-extrabold ${
                            isCurrent ? 'text-brand-700' : 'text-slate-500'
                          }`}
                        >
                          Status: {step.status}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-450">
                          {new Date(step.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-semibold">
                        By {step.updatedBy} • {new Date(step.timestamp).toLocaleDateString()}
                      </p>
                      {step.note && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic mt-1.5 leading-relaxed">
                          "{step.note}"
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
