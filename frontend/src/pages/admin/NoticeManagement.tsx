import React, { useEffect, useState } from 'react';
import { api, type Notice } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  Megaphone,
  PlusSquare,
  Trash2,
  Calendar,
  Pin
} from 'lucide-react';

export const AdminNoticeManagement: React.FC = () => {
  const { showToast } = useToast();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isImportant, setIsImportant] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchNotices = async () => {
    try {
      const data = await api.getNotices();
      setNotices(data);
    } catch (err: any) {
      showToast('Failed to load notices', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleSubmitNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.createNotice({
        title: title.trim(),
        content: content.trim(),
        isImportant,
        createdBy: 'Society Admin'
      });
      showToast('Notice published successfully!', 'success');
      setTitle('');
      setContent('');
      setIsImportant(false);
      fetchNotices();
    } catch (err: any) {
      showToast('Failed to create notice', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    
    try {
      await api.deleteNotice(id);
      showToast('Notice deleted successfully', 'success');
      fetchNotices();
    } catch (err: any) {
      showToast('Failed to delete notice', 'error');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center space-x-3">
        <div className="bg-brand-50 text-brand-600 p-2.5 rounded-xl shadow-sm">
          <Megaphone className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Manage Notices</h2>
          <p className="text-sm text-slate-500">Publish, pin and delete society circulars and notices</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Create Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm self-start">
          <h3 className="font-bold text-slate-800 text-base pb-3 border-b border-slate-100 mb-5 flex items-center space-x-2">
            <PlusSquare className="w-5 h-5 text-brand-600" />
            <span>Create New Notice</span>
          </h3>

          <form onSubmit={handleSubmitNotice} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Notice Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="E.g., Water Supply Maintenance Shutdown"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Notice Content <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={5}
                placeholder="E.g., Water supply will be suspended on Saturday, July 18th from 10:00 AM to 2:00 PM for overhead tank cleaning operations."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-805 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all resize-none"
              ></textarea>
            </div>

            {/* Checkbox for Pinning */}
            <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <input
                id="isImportant"
                type="checkbox"
                checked={isImportant}
                onChange={(e) => setIsImportant(e.target.checked)}
                className="h-4.5 w-4.5 text-brand-600 border-slate-300 rounded focus:ring-brand-500"
              />
              <label htmlFor="isImportant" className="select-none text-xs md:text-sm font-bold text-slate-700 cursor-pointer">
                Mark as Pinned (Important Notice)
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex justify-center py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm shadow shadow-brand-650/10 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Publishing notice...' : 'Publish Notice'}
            </button>
          </form>
        </div>

        {/* Right Columns: Active Notices List */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 text-base pb-3 border-b border-slate-100 mb-6 flex items-center justify-between">
            <span>Active Announcements</span>
            <span className="text-xs font-semibold text-slate-450 bg-slate-100 px-2 py-0.5 rounded">
              {notices.length} Notices
            </span>
          </h3>

          {loading ? (
            <div className="flex items-center justify-center min-h-[250px]">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-600"></div>
            </div>
          ) : notices.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Megaphone className="w-10 h-10 mx-auto mb-3" />
              <p className="text-sm font-semibold">No announcements have been published yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notices.map((notice) => (
                <div
                  key={notice.id}
                  className={`p-4 md:p-5 rounded-xl border flex justify-between gap-4 transition-all relative ${
                    notice.isImportant
                      ? 'bg-rose-50/40 border-rose-100'
                      : 'bg-slate-50/50 border-slate-150'
                  }`}
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-start flex-wrap gap-1.5">
                      <h4 className="font-bold text-slate-800 text-sm md:text-base flex items-center space-x-1">
                        {notice.isImportant && <Pin className="w-3.5 h-3.5 text-rose-550 fill-rose-500 mr-1" />}
                        <span>{notice.title}</span>
                      </h4>
                      {notice.isImportant && (
                        <span className="bg-rose-100 text-rose-800 border border-rose-205 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                          Important
                        </span>
                      )}
                    </div>

                    <p className="text-slate-600 text-xs md:text-sm leading-relaxed whitespace-pre-wrap">
                      {notice.content}
                    </p>

                    <div className="flex items-center space-x-4 pt-2 text-[10px] text-slate-400 font-semibold">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{new Date(notice.createdAt).toLocaleDateString()}</span>
                      </span>
                      <span>By {notice.createdBy}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteNotice(notice.id)}
                    className="text-slate-400 hover:text-rose-600 p-2 hover:bg-slate-100 rounded-xl transition-all self-start"
                    title="Delete Notice"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
