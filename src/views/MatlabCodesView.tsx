import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { MATLAB_SCRIPTS } from '../engine/matlabScripts';

const KEYWORDS = new Set([
  'clear',
  'clc',
  'for',
  'if',
  'else',
  'end',
  'break',
  'disp',
  'fprintf',
  'abs',
  'linspace',
  'plot',
  'hold',
  'yline',
  'xlabel',
  'ylabel',
  'title',
  'grid',
]);

function highlightLine(line: string): React.ReactNode {
  const commentIdx = line.indexOf('%');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';
  const tokens = codePart.split(/(\s+|[()[\]{},.;=+\-*/\\<>~]+|'[^']*')/g);

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (KEYWORDS.has(tok)) {
          return (
            <span key={i} className="text-sky-300 font-semibold">
              {tok}
            </span>
          );
        }
        if (/^\d+(\.\d+)?$/.test(tok)) {
          return (
            <span key={i} className="text-emerald-300">
              {tok}
            </span>
          );
        }
        return <span key={i}>{tok}</span>;
      })}
      {commentPart && <span className="text-slate-400 italic">{commentPart}</span>}
    </>
  );
}

export const MatlabCodesView: React.FC = () => {
  const [selectedId, setSelectedId] = useState(MATLAB_SCRIPTS[0].id);
  const [copied, setCopied] = useState(false);

  const script = MATLAB_SCRIPTS.find((s) => s.id === selectedId) ?? MATLAB_SCRIPTS[0];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(script.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const blob = new Blob([script.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = script.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-[calc(100vh-4.75rem)] flex flex-col gap-3">
      <div className="shrink-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          MATLAB Codes
        </h1>
      </div>

      {/* File Selector Pills */}
      <div className="flex flex-wrap gap-2 shrink-0">
        {MATLAB_SCRIPTS.map((file) => (
          <button
            key={file.id}
            onClick={() => setSelectedId(file.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-medium transition-all ${
              file.id === script.id
                ? 'bg-[#1D1D1F] text-white shadow-sm'
                : 'bg-white text-[#6E6E73] hover:text-[#1D1D1F] border border-black/5'
            }`}
          >
            {file.filename}
          </button>
        ))}
      </div>

      {/* Full-Width Clean Code Card */}
      <div className="flex-1 min-h-0 bg-[#1C1C1E] text-slate-100 rounded-3xl overflow-hidden shadow-sm flex flex-col">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between shrink-0">
          <span className="text-sm font-semibold text-white">{script.title}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              .m
            </button>
          </div>
        </div>

        <div className="py-4 overflow-auto font-mono text-xs leading-6 flex-1">
          {script.code.split('\n').map((line, i) => (
            <div key={i} className="flex px-5 hover:bg-white/5">
              <span className="w-6 shrink-0 select-none text-slate-500 text-right pr-3">
                {i + 1}
              </span>
              <pre className="whitespace-pre">{highlightLine(line)}</pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
