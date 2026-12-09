'use client';

import { useState } from 'react';
import { Mail, X } from 'lucide-react';

interface Props {
  defaultTo?: string;
  defaultSubject?: string;
}

export default function EmailForm({ defaultTo = '', defaultSubject = 'Data Center Device Report' }: Props) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ to: defaultTo, subject: defaultSubject, body: '' });

  const send = () => {
    const params = new URLSearchParams({
      subject: form.subject,
      body: form.body,
    });
    window.location.href = `mailto:${form.to}?${params.toString()}`;
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white text-sm rounded-lg hover:bg-slate-800 transition-colors"
      >
        <Mail size={15} /> Email Report
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">Send Report by Email</h3>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">To</label>
                <input
                  type="email"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  value={form.to}
                  onChange={(e) => setForm({ ...form, to: e.target.value })}
                  placeholder="recipient@example.com"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Subject</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Message</label>
                <textarea
                  rows={4}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder="Add a note to accompany the exported file…"
                />
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-3">
              Opens your default mail app. Download the Excel export first to attach it.
            </p>

            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setOpen(false)} className="text-sm text-slate-500 hover:text-slate-700">Cancel</button>
              <button onClick={send} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
                Open Mail App
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
