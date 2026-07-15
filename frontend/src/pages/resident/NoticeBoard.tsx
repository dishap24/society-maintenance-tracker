import React, { useEffect, useState } from 'react';
import { api, type Notice } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Megaphone, Search, Calendar, User, Pin } from 'lucide-react';

export const NoticeBoard: React.FC = () => {
  const { showToast } = useToast();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const data = await api.getNotices();
        setNotices(data);
      } catch (err: any) {
        showToast('Failed to fetch notice board announcements', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, [showToast]);

  const filteredNotices = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="flex items-center space-x-3">
        <div className="bg-brand-50 text-brand-600 p-2.5 rounded-xl shadow-sm">
          <Megaphone className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Society Notice Board</h2>
          <p className="text-sm text-slate-500">Stay updated with the latest news, events, and circulars</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-6 shadow-sm">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search notices by title or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      {/* Notices Stream */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-11 w-11 border-t-2 border-b-2 border-brand-600"></div>
        </div>
      ) : filteredNotices.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-450 mb-4 border border-slate-100">
            <Megaphone className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">No Announcements</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mb-2 font-semibold">
            {searchTerm
              ? "We couldn't find any notices matching your search term."
              : "There are currently no active notices posted on the board."}
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl text-xs transition-colors"
            >
              Reset Search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className={`p-6 rounded-2xl border transition-all shadow-sm hover:shadow relative overflow-hidden flex flex-col justify-between ${
                notice.isImportant
                  ? 'bg-rose-50/40 border-rose-100 hover:border-rose-200'
                  : 'bg-white border-slate-200 hover:border-slate-350'
              }`}
            >
              {notice.isImportant && (
                <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden">
                  <div className="bg-rose-500 text-white text-[9px] font-extrabold uppercase py-1 text-center rotate-45 translate-x-5 translate-y-3 w-24">
                    Pinned
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  {notice.isImportant && <Pin className="w-4 h-4 text-rose-500 fill-rose-500" />}
                  <h3 className="font-extrabold text-slate-800 text-base md:text-lg pr-8">
                    {notice.title}
                  </h3>
                </div>

                <p className="text-slate-650 text-xs md:text-sm leading-relaxed whitespace-pre-wrap">
                  {notice.content}
                </p>
              </div>

              <div className="flex items-center space-x-4 mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400 font-semibold">
                <span className="flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{new Date(notice.createdAt).toLocaleDateString()}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{notice.createdBy}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
