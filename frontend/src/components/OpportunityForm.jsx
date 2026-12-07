import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';

const EMPTY = {
  title: '',
  companyName: '',
  domain: '',
  location: 'Remote',
  experience: 'Fresher',
  description: '',
  applicationLink: '',
  status: 'ACTIVE',
};

const SUGGESTED_DOMAINS = [
  'Web Development',
  'AI/ML',
  'Cybersecurity',
  'Cloud/DevOps',
  'Data Science',
  'Mobile Development',
  'UI/UX Design',
];

export default function OpportunityForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({ ...EMPTY, ...initial });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await onSave(f);
    } catch (x) {
      setErr(x.userMessage);
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={submit}
        className="fade-in max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {initial?._id ? 'Edit Opportunity' : 'Post New Opportunity'}
            </h2>
            <p className="text-xs text-slate-500">Fill in the role details shown on the public portal.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="block text-sm font-semibold text-slate-700">
          Job / Internship Title
          <input
            required
            placeholder="e.g. Frontend Developer Intern"
            value={f.title || ''}
            onChange={set('title')}
            className="input mt-1.5 font-normal"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Company Name
            <input
              required
              placeholder="e.g. PixelForge"
              value={f.companyName || ''}
              onChange={set('companyName')}
              className="input mt-1.5 font-normal"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Domain
            <input
              required
              list="domains"
              placeholder="e.g. Web Development"
              value={f.domain || ''}
              onChange={set('domain')}
              className="input mt-1.5 font-normal"
            />
          </label>
        </div>

        <datalist id="domains">
          {SUGGESTED_DOMAINS.map((d) => <option key={d} value={d} />)}
        </datalist>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-semibold text-slate-700">
            Location
            <select value={f.location} onChange={set('location')} className="input mt-1.5 font-normal">
              {['Remote', 'Hybrid', 'On-site'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Experience
            <select value={f.experience} onChange={set('experience')} className="input mt-1.5 font-normal">
              {['Fresher', '0-1 Years', '2+ Years'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Status
            <select value={f.status} onChange={set('status')} className="input mt-1.5 font-normal">
              {['ACTIVE', 'EXPIRED', 'DRAFT'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
        </div>

        <label className="block text-sm font-semibold text-slate-700">
          Description
          <textarea
            required
            rows={5}
            placeholder="Describe responsibilities, tech stack, stipend/benefits, and eligibility…"
            value={f.description}
            onChange={set('description')}
            className="input mt-1.5 font-normal"
          />
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          External Application Link <span className="font-normal text-slate-400">(optional)</span>
          <input
            type="url"
            placeholder="https://careers.company.com/apply"
            value={f.applicationLink || ''}
            onChange={set('applicationLink')}
            className="input mt-1.5 font-normal"
          />
        </label>

        {err && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {err}
          </p>
        )}

        <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-3">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {initial?._id ? 'Update Listing' : 'Publish Listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
