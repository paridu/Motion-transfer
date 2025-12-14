import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal, CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface TerminalLogsProps {
  logs: LogEntry[];
}

export const TerminalLogs: React.FC<TerminalLogsProps> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="w-full h-48 md:h-full glass-panel rounded-lg overflow-hidden flex flex-col font-mono text-sm">
      <div className="bg-slate-900/80 px-4 py-2 flex items-center gap-2 border-b border-white/10">
        <Terminal size={14} className="text-brand-400" />
        <span className="text-slate-400 text-xs uppercase tracking-wider">System Output</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar bg-black/40">
        {logs.length === 0 && (
          <div className="text-slate-600 italic">Ready for input...</div>
        )}
        {logs.map((log, index) => (
          <div key={index} className="flex gap-3 items-start animate-fade-in">
            <span className="text-slate-600 text-xs shrink-0 pt-0.5">{log.timestamp}</span>
            <div className="flex gap-2 items-start">
              {log.type === 'success' && <CheckCircle2 size={14} className="text-green-400 mt-0.5" />}
              {log.type === 'error' && <AlertCircle size={14} className="text-red-400 mt-0.5" />}
              {log.type === 'info' && <Info size={14} className="text-brand-400 mt-0.5" />}
              {log.type === 'warning' && <AlertCircle size={14} className="text-amber-400 mt-0.5" />}
              <span className={`
                ${log.type === 'error' ? 'text-red-300' : ''}
                ${log.type === 'success' ? 'text-green-300' : ''}
                ${log.type === 'warning' ? 'text-amber-300' : ''}
                ${log.type === 'info' ? 'text-slate-300' : ''}
              `}>
                {log.message}
              </span>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};