import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAccessibility } from '../../context/AccessibilityContext';
import { TaskSessionLog } from '@relay/shared-types';
import { Clock, CheckCircle2, XCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

export const SessionHistory: React.FC = () => {
  const { preferences } = useAccessibility();
  const isLight = preferences?.theme === 'light';

  const [sessions, setSessions] = useState<TaskSessionLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.tasks
      .list()
      .then((data) => {
        setSessions(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={`rounded-2xl shadow-xl p-8 space-y-6 font-sans backdrop-blur-xl border transition ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/50'
          : 'bg-zinc-900/60 border-white/10 text-white shadow-xl'
      }`}
    >
      <div className={`border-b pb-4 ${isLight ? 'border-slate-200' : 'border-zinc-800/80'}`}>
        <h2 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-zinc-100'}`}>
          Assisted Session Logs & Audit Trail
        </h2>
        <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
          Review all webpage analyses and form filling operations performed by ALLY on your behalf.
        </p>
      </div>

      {loading ? (
        <div className={`py-12 text-center text-xs ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>
          Loading session logs...
        </div>
      ) : sessions.length === 0 ? (
        <div className={`py-16 text-center text-xs space-y-2 ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>
          <Clock className="w-8 h-8 opacity-40 mx-auto" />
          <p>No assisted sessions recorded yet.</p>
        </div>
      ) : (
        <div className={`divide-y ${isLight ? 'divide-slate-200' : 'divide-zinc-800/80'}`}>
          {sessions.map((s: any) => (
            <motion.div
              variants={itemVariants}
              key={s.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-zinc-100'}`}>
                    {s.goal}
                  </strong>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      s.status === 'completed'
                        ? isLight
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : isLight
                        ? 'bg-slate-100 border-slate-300 text-slate-700'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <div
                  className={`flex items-center gap-1.5 font-mono text-[10px] ${
                    isLight ? 'text-slate-500' : 'text-zinc-400'
                  }`}
                >
                  <span>{s.url}</span>
                </div>
                {s.summary && (
                  <p className={`text-[11px] pt-1 ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
                    {s.summary}
                  </p>
                )}
              </div>

              <div className="text-right shrink-0">
                <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>
                  {new Date(s.created_at || s.createdAt || Date.now()).toLocaleString()}
                </span>
                <span className={`text-[11px] font-semibold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                  {s.total_steps || s.steps_completed || 8} steps executed
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
