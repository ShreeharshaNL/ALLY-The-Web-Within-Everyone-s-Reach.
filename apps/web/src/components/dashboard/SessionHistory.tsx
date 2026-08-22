import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { TaskSessionLog } from '@relay/shared-types';
import { Clock, CheckCircle2, XCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

export const SessionHistory: React.FC = () => {
  const [sessions, setSessions] = useState<TaskSessionLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.tasks.list().then((data) => {
      setSessions(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/10 p-8 space-y-6 text-white"
    >
      <div className="border-b border-zinc-800/80 pb-4">
        <h2 className="text-xl font-bold text-zinc-100">Assisted Session Logs & Audit Trail</h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Review all webpage analyses and form filling operations performed by Relay on your behalf.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-zinc-500">Loading session logs...</div>
      ) : sessions.length === 0 ? (
        <div className="py-16 text-center text-xs text-zinc-500 space-y-2">
          <Clock className="w-8 h-8 text-zinc-650 mx-auto" />
          <p>No assisted sessions recorded yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-800/80">
          {sessions.map((s: any) => (
            <motion.div 
              variants={itemVariants}
              key={s.id} 
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="text-sm font-bold text-zinc-100">{s.goal}</strong>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    s.status === 'completed' 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                      : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                  }`}>
                    {s.status}
                  </span>
                </div>
                <div className="text-zinc-400 flex items-center gap-1.5 font-mono text-[10px]">
                  <span>{s.url}</span>
                </div>
                {s.summary && <p className="text-zinc-450 text-[11px] pt-1">{s.summary}</p>}
              </div>

              <div className="text-right shrink-0">
                <span className="text-zinc-500 text-[10px] block">
                  {new Date(s.created_at || s.createdAt || Date.now()).toLocaleString()}
                </span>
                <span className="text-[11px] font-semibold text-emerald-400">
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
