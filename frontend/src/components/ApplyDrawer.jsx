import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  X, CheckCircle2, Loader2, Copy, Check, UploadCloud, FileText, Link2, Trash2, Sparkles,
} from 'lucide-react';
import { applicationsApi, uploadsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s-]{7,15}$/;
const ALLOWED_EXT = /\.(pdf|doc|docx)$/i;
const MAX_FILE_BYTES = 2 * 1024 * 1024;

const isUrl = (v) => {
  try {
    return ['http:', 'https:'].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ApplyDrawer({ job, onClose, onApplied }) {
  const { user, isAuthenticated } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    resumeLink: '',
  });
  const [resumeMode, setResumeMode] = useState('upload'); // 'upload' | 'link'
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusLabel, setStatusLabel] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const setField = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((prev) => ({ ...prev, [k]: '' }));
  };

  function handleFilePick(file) {
    if (!file) return;
    if (!ALLOWED_EXT.test(file.name)) {
      setErrors((prev) => ({ ...prev, resume: 'Please upload a PDF, DOC, or DOCX file.' }));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrors((prev) => ({ ...prev, resume: 'Resume file must be 2 MB or smaller.' }));
      return;
    }
    setSelectedFile(file);
    setErrors((prev) => ({ ...prev, resume: '' }));
  }

  function validate() {
    const e = {};
    if (form.fullName.trim().length < 2) e.fullName = 'Enter your full name.';
    if (!EMAIL.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (!PHONE.test(form.phone.trim())) e.phone = 'Enter a phone number with 7–15 digits.';
    if (resumeMode === 'upload') {
      if (!selectedFile) e.resume = 'Please upload your resume (PDF, DOC, or DOCX).';
    } else if (!isUrl(form.resumeLink.trim())) {
      e.resumeLink = 'Enter a full link starting with https://';
    }
    return e;
  }

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    setServerError('');
    try {
      let finalResumeLink = form.resumeLink.trim();
      let resumeOriginalName = '';

      if (resumeMode === 'upload' && selectedFile) {
        setStatusLabel('Uploading resume…');
        const dataUrl = await readFileAsDataUrl(selectedFile);
        const uploaded = await uploadsApi.uploadResume({
          fileName: selectedFile.name,
          mimeType: selectedFile.type,
          data: dataUrl,
        });
        finalResumeLink = uploaded.resumeUrl;
        resumeOriginalName = uploaded.fileName;
      }

      setStatusLabel('Submitting application…');
      const result = await applicationsApi.submit({
        opportunityId: job._id,
        applicant: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
        },
        resumeLink: finalResumeLink,
        resumeOriginalName,
      });

      setReceipt(result);
      onApplied?.();
    } catch (err) {
      setServerError(err.userMessage || 'Something went wrong while submitting your application.');
    } finally {
      setBusy(false);
      setStatusLabel('');
    }
  }

  const copyId = async () => {
    if (!receipt?.applicationId) return;
    await navigator.clipboard?.writeText(receipt.applicationId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Apply for opportunity"
    >
      <aside
        className="drawer flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Quick Apply</span>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900">{job.title}</h2>
            <p className="text-sm text-slate-500">{job.companyName} · {job.location}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application drawer"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {receipt ? (
          <div className="fade-in mt-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">Application Submitted!</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              A confirmation email has been queued for <span className="font-semibold text-slate-800">{form.email}</span>.
            </p>

            <dl className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-sm">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">Tracking ID</dt>
                <dd className="mt-1 flex items-center justify-between gap-2 break-all font-mono text-xs font-semibold text-slate-800">
                  <span>{receipt.applicationId}</span>
                  <button
                    type="button"
                    aria-label="Copy tracking ID"
                    onClick={copyId}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-sans font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {copied ? <><Check className="h-3.5 w-3.5 text-emerald-600" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
                  </button>
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
                <dt className="text-slate-500">Status</dt>
                <dd className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                  {receipt.status}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
                <dt className="text-slate-500">Submitted</dt>
                <dd className="text-slate-700">{new Date(receipt.appliedAt).toLocaleString()}</dd>
              </div>
              {receipt.resumeOriginalName && (
                <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
                  <dt className="text-slate-500">Resume</dt>
                  <dd className="max-w-[200px] truncate font-medium text-slate-700">{receipt.resumeOriginalName}</dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex flex-col gap-2.5">
              {isAuthenticated ? (
                <Link to="/my-applications" onClick={onClose} className="btn w-full">
                  View My Applications
                </Link>
              ) : (
                <Link to="/auth?mode=register" onClick={onClose} className="btn w-full">
                  Create Account to Track Status
                </Link>
              )}
              <button type="button" className="btn-ghost w-full" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {!isAuthenticated && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-teal-200/80 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                  Sign in to pre-fill &amp; track your application status.
                </span>
                <Link to="/auth" onClick={onClose} className="shrink-0 font-bold text-teal-800 underline">
                  Sign in
                </Link>
              </div>
            )}

            <div>
              <label htmlFor="fullName" className="mb-1 block text-sm font-semibold text-slate-700">Full name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Asha Rao"
                value={form.fullName}
                onChange={setField('fullName')}
                className="input"
                aria-invalid={!!errors.fullName}
              />
              {errors.fullName && <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-semibold text-slate-700">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="asha@example.com"
                value={form.email}
                onChange={setField('email')}
                className="input"
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-semibold text-slate-700">Phone number</label>
              <input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={setField('phone')}
                className="input"
                aria-invalid={!!errors.phone}
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">Resume</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setResumeMode('upload')}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                      resumeMode === 'upload' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <UploadCloud className="h-3.5 w-3.5" /> Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setResumeMode('link')}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                      resumeMode === 'link' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5" /> Paste Link
                  </button>
                </div>
              </div>

              {resumeMode === 'upload' ? (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={(e) => handleFilePick(e.target.files?.[0])}
                  />
                  {selectedFile ? (
                    <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/50 p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">{selectedFile.name}</p>
                          <p className="text-xs text-slate-500">{formatBytes(selectedFile.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        aria-label="Remove selected resume"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        handleFilePick(e.dataTransfer.files?.[0]);
                      }}
                      className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                        dragActive
                          ? 'border-teal-600 bg-teal-50'
                          : 'border-slate-300 bg-slate-50/70 hover:border-teal-600 hover:bg-teal-50/30'
                      }`}
                    >
                      <UploadCloud className="h-7 w-7 text-teal-700" />
                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        Click to upload or drag &amp; drop
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">PDF, DOC, or DOCX up to 2 MB</p>
                    </button>
                  )}
                  {errors.resume && <p className="mt-1 text-xs text-rose-600">{errors.resume}</p>}
                </div>
              ) : (
                <div>
                  <input
                    id="resumeLink"
                    type="url"
                    placeholder="https://drive.google.com/your-resume"
                    value={form.resumeLink}
                    onChange={setField('resumeLink')}
                    className="input"
                    aria-invalid={!!errors.resumeLink}
                  />
                  {errors.resumeLink && <p className="mt-1 text-xs text-rose-600">{errors.resumeLink}</p>}
                </div>
              )}
            </div>

            {serverError && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {serverError}
              </p>
            )}

            <button className="btn w-full !py-3" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {busy ? statusLabel || 'Submitting…' : 'Submit Application'}
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
