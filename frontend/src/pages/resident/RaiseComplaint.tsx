import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { FilePlus, Upload, X, AlertTriangle } from 'lucide-react';

const CATEGORIES = [
  'Water',
  'Electricity',
  'Cleaning',
  'Security',
  'Lift',
  'Parking',
  'Other'
];

export const RaiseComplaint: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Basic validation (limit size e.g. 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
      }

      setPhoto(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const clearPhoto = () => {
    setPhoto(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) {
      showToast('Please select a category', 'error');
      return;
    }
    if (!description.trim()) {
      showToast('Please enter a description', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('residentId', user?.id || '');
      formData.append('residentName', user?.name || '');
      formData.append('unit', user?.unit || '');
      formData.append('category', category);
      formData.append('description', description);
      if (photo) {
        formData.append('photo', photo);
      }

      await api.raiseComplaint(formData);
      showToast('Complaint registered successfully! (Admin notified)', 'success');
      navigate('/my-complaints');
    } catch (err: any) {
      showToast(err.message || 'Failed to submit complaint', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3 mb-2">
        <div className="bg-brand-50 text-brand-600 p-2.5 rounded-xl shadow-sm">
          <FilePlus className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Raise Maintenance Complaint</h2>
          <p className="text-sm text-slate-500">File a new maintenance report for your unit</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Selector */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm transition-all"
            >
              <option value="">Select a maintenance category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Description Box */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please explain the issue in detail. E.g., leakage location, electrical sockets malfunctioning, etc."
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm transition-all resize-none"
            ></textarea>
          </div>

          {/* Optional Photo Attachment */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Attach Reference Photo <span className="text-slate-400 font-normal">(Optional)</span>
            </label>

            {previewUrl ? (
              <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 max-h-[300px] flex justify-center items-center">
                <img
                  src={previewUrl}
                  alt="Complaint Preview"
                  className="max-h-[300px] w-auto object-contain rounded-2xl"
                />
                <button
                  type="button"
                  onClick={clearPhoto}
                  className="absolute top-3 right-3 p-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full transition-all shadow-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 border-dashed rounded-2xl hover:border-brand-500/50 transition-colors bg-slate-55/30">
                <div className="space-y-2 text-center">
                  <div className="mx-auto flex justify-center text-slate-400">
                    <Upload className="w-10 h-10" />
                  </div>
                  <div className="flex text-sm text-slate-600 justify-center">
                    <label
                      htmlFor="photo-upload"
                      className="relative cursor-pointer bg-white rounded-md font-semibold text-brand-600 hover:text-brand-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-500"
                    >
                      <span>Upload an image</span>
                      <input
                        id="photo-upload"
                        name="photo-upload"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={handleFileChange}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-slate-400 font-semibold">PNG, JPG, JPEG up to 5MB</p>
                </div>
              </div>
            )}
          </div>

          {/* Submission Info Alert */}
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start space-x-3 text-amber-800 text-xs md:text-sm">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500" />
            <div>
              <p className="font-semibold">Submitting this complaint will:</p>
              <ul className="list-disc pl-4 mt-1 space-y-0.5">
                <li>Register the issue with standard "Medium" priority.</li>
                <li>Simulate sending notification emails to administrators.</li>
                <li>Create an audit log tracking state transitions.</li>
              </ul>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center space-x-4 pt-2 justify-end">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-brand-600/10 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Submitting request...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
