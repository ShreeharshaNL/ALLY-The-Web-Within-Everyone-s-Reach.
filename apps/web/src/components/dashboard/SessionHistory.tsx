import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { TaskSessionLog } from '@relay/shared-types';
import { Clock, CheckCircle2, XCircle, AlertCircle, ExternalLink } from 'lucide-react';

export const SessionHistory: React.FC = () => {
  const [sessions, setSessions] = useState<TaskSessionLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.tasks.list().then((data) => {
      setSessions(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-xl font-bold text-slate-900">Assisted Session Logs & Audit Trail</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Review all webpage analyses and form filling operations performed by Relay on your behalf.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading session logs...</div>
      ) : sessions.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-400 space-y-2">
          <Clock className="w-8 h-8 text-slate-300 mx-auto" />
          <p>No assisted sessions recorded yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {sessions.map((s: any) => (
            <div key={s.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="text-sm font-bold text-slate-900">{s.goal}</strong>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    s.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {s.status}
                  </span>
                </div>
                <div className="text-slate-500 flex items-center gap-1.5 font-mono text-[11px]">
                  <span>{s.url}</span>
                </div>
                {s.summary && <p className="text-slate-600 text-[11px] pt-1">{s.summary}</p>}
              </div>

              <div className="text-right shrink-0">
                <span className="text-slate-400 text-[11px] block">
                  {new Date(s.created_at || s.createdAt || Date.now()).toLocaleString()}
                </span>
                <span className="text-[11px] font-semibold text-emerald-700">
                  {s.total_steps || s.steps_completed || 8} steps executed
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
