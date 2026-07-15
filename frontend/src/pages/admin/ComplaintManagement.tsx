import React, { useEffect, useState } from 'react';
import { api, type Complaint } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ClipboardList,
  Search,
  Clock,
  RefreshCw,
  CheckCircle,
  Calendar,
  User,
  Home,
  Tag,
  AlertOctagon,
  X,
  Edit,
  ArrowRight
} from 'lucide-react';

const CATEGORIES = ['Water', 'Electricity', 'Cleaning', 'Security', 'Lift', 'Parking', 'Other'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Overdue'];

export const AdminComplaintManagement: React.FC = () => {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Selected complaint for modal
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Edit fields
  const [editStatus, setEditStatus] = useState<Complaint['status']>('Open');
  const [editPriority, setEditPriority] = useState<Complaint['priority']>('Medium');
  const [adminNote, setAdminNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchComplaints = async () => {
    try {
      const data = await api.getComplaints({
        category: selectedCategory || undefined,
        status: selectedStatus || undefined
      });
      setComplaints(data);
    } catch (err: any) {
      showToast('Failed to load complaints list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [selectedCategory, selectedStatus]);

  const handleOpenEditModal = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setEditStatus(complaint.status);
    setEditPriority(complaint.priority);
    setAdminNote('');
    setModalOpen(true);
  };

  const handleUpdateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setUpdating(true);
    try {
      await api.updateComplaint(selectedComplaint.id, {
        status: editStatus,
        priority: editPriority,
        note: adminNote.trim() || undefined
      });
      showToast('Complaint updated successfully! (Resident notified)', 'success');
      setModalOpen(false);
      fetchComplaints();
    } catch (err: any) {
      showToast(err.message || 'Failed to update complaint', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const filteredComplaints = complaints.filter(c =>
    c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.residentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.unit.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string, overdue: boolean) => {
    if (overdue) {
      return (
        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-850 border border-rose-200">
          <AlertOctagon className="w-3 h-3" />
          <span>Overdue</span>
        </span>
      );
    }

    switch (status) {
      case 'Open':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-105 bg-blue-50 text-blue-800 border border-blue-200">
            <Clock className="w-3 h-3" />
            <span>Open</span>
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <RefreshCw className="w-3 h-3" />
            <span>In Progress</span>
          </span>
        );
      case 'Resolved':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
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
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-800 border border-red-200">High</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-orange-100 text-orange-850 border border-orange-200">Medium</span>;
      case 'Low':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200">Low</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3">
        <div className="bg-brand-50 text-brand-600 p-2.5 rounded-xl shadow-sm">
          <ClipboardList className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Manage Maintenance Complaints</h2>
          <p className="text-sm text-slate-500">Track, update and resolve society maintenance requests</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search by resident name, unit, description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-405 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
            />
          </div>

          <div>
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

          <div>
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

      {/* Complaints List / Table */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-11 w-11 border-t-2 border-b-2 border-brand-600"></div>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
          <ClipboardList className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">No Complaints Found</h3>
          <p className="text-sm text-slate-505 mb-4 font-semibold">No tickets match the query parameters.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider text-left">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Resident / Unit</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredComplaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">
                      #{complaint.id.replace('comp_', '')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-850">{complaint.residentName}</div>
                      <div className="text-xs text-slate-400 font-semibold">{complaint.unit}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-xs">
                        {complaint.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate font-medium text-slate-600">
                      {complaint.description}
                    </td>
                    <td className="px-6 py-4 text-slate-450 font-semibold">
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">{getPriorityBadge(complaint.priority)}</td>
                    <td className="px-6 py-4">{getStatusBadge(complaint.status, complaint.overdue)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleOpenEditModal(complaint)}
                        className="inline-flex items-center space-x-1.5 text-brand-600 hover:text-brand-700 font-extrabold text-xs bg-brand-50 hover:bg-brand-100/50 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Update</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredComplaints.map((complaint) => (
              <div key={complaint.id} className="p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-400">
                    #{complaint.id.replace('comp_', '')}
                  </span>
                  <div className="flex items-center space-x-1.5">
                    {getPriorityBadge(complaint.priority)}
                    {getStatusBadge(complaint.status, complaint.overdue)}
                  </div>
                </div>

                <div>
                  <div className="font-bold text-slate-800 text-sm">
                    {complaint.residentName} ({complaint.unit})
                  </div>
                  <p className="text-slate-600 text-xs font-semibold mt-0.5 line-clamp-2">
                    {complaint.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-50 text-xs text-slate-400">
                  <span className="font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                    {complaint.category}
                  </span>
                  <button
                    onClick={() => handleOpenEditModal(complaint)}
                    className="text-brand-650 font-bold hover:text-brand-700 flex items-center space-x-1"
                  >
                    <span>Update Ticket</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* UPDATE DIALOG / MODAL */}
      {modalOpen && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          ></div>

          <div className="relative bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col animate-scale-up">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg">Update Ticket Status</h3>
                <p className="text-xs text-slate-400 mt-0.5">Complaint #{selectedComplaint.id.replace('comp_', '')}</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-50 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleUpdateComplaint} className="p-6 space-y-6 flex-1">
              {/* Complaint Summary */}
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3.5 text-xs md:text-sm">
                <div className="grid grid-cols-2 gap-3 text-slate-600">
                  <div className="flex items-center space-x-1.5">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-800">{selectedComplaint.residentName}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Home className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-800">Unit {selectedComplaint.unit}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Tag className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-800">{selectedComplaint.category}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-800">
                      Filed: {new Date(selectedComplaint.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="pt-2.5 border-t border-slate-200/50">
                  <p className="font-bold text-slate-700">Issue Details:</p>
                  <p className="text-slate-600 leading-relaxed mt-1">{selectedComplaint.description}</p>
                </div>
                {/* Photo attachment if available */}
                {selectedComplaint.imageUrl && (
                  <div className="pt-2 border-t border-slate-200/50">
                    <p className="font-bold text-slate-700 mb-1">Attached Photo:</p>
                    <a
                      href={api.getApiUrl(selectedComplaint.imageUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-brand-600 hover:underline font-bold"
                    >
                      Click to view full image attachment
                    </a>
                  </div>
                )}
              </div>

              {/* Status and Priority selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-750 uppercase tracking-wider mb-2">
                    Resolution Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as Complaint['status'])}
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-all"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-750 uppercase tracking-wider mb-2">
                    Priority Escalation
                  </label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as Complaint['priority'])}
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-all"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Resolution / Update note */}
              <div>
                <label className="block text-xs font-bold text-slate-750 uppercase tracking-wider mb-2">
                  Admin Resolution Note <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="E.g., Assigned plumber to look into leakages. Plumber resolved issue at 3pm."
                  className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-all resize-none"
                ></textarea>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-slate-205 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition-colors"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm shadow shadow-brand-650/10 transition-colors disabled:opacity-50"
                >
                  {updating ? 'Updating ticket...' : 'Confirm Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
