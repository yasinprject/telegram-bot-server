import { useState, useRef } from 'react';

import { Copy, Check, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { IMPROVED_BOT_CODE } from '../data/botCode';

export default function CodeViewer() {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const codeRef = useRef<HTMLPreElement>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(IMPROVED_BOT_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const el = document.createElement('textarea');
      el.value = IMPROVED_BOT_CODE;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([IMPROVED_BOT_CODE], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bot.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  const lines = IMPROVED_BOT_CODE.split('\n');
  const displayLines = expanded ? lines : lines.slice(0, 60);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-700/50 bg-[#0d1117] shadow-2xl">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-gray-700/50 bg-[#161b22] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <div className="h-3 w-3 rounded-full bg-yellow-500" />
            <div className="h-3 w-3 rounded-full bg-green-500" />
          </div>
          <span className="font-mono text-sm text-gray-400">bot.js</span>
          <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] text-blue-400">v2.0</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 rounded-lg bg-gray-700/50 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:bg-gray-600/50"
          >
            <Download size={14} />
            ডাউনলোড
          </button>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all ${
              copied
                ? 'bg-green-500/20 text-green-400'
                : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
            }`}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'কপি হয়েছে!' : 'কপি করুন'}
          </button>
        </div>
      </div>

      {/* Code Area */}
      <div className="relative">
        <pre
          ref={codeRef}
          className={`overflow-x-auto p-4 font-mono text-[12px] leading-6 text-gray-300 ${
            !expanded ? 'max-h-[500px]' : ''
          }`}
        >
          <code>
            {displayLines.map((line, i) => (
              <div key={i} className="flex">
                <span className="mr-4 inline-block w-8 select-none text-right text-gray-600">
                  {i + 1}
                </span>
                <span
                  className="flex-1"
                  dangerouslySetInnerHTML={{
                    __html: highlightLine(line),
                  }}
                />
              </div>
            ))}
          </code>
        </pre>

        {/* Gradient fade if not expanded */}
        {!expanded && lines.length > 60 && (
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0d1117] to-transparent" />
        )}
      </div>

      {/* Expand/Collapse */}
      {lines.length > 60 && (
        <div className="border-t border-gray-700/50 p-3 text-center">
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-700/40 px-4 py-2 text-sm text-gray-300 transition-colors hover:bg-gray-600/50"
          >
            {expanded ? (
              <>
                <ChevronUp size={16} /> সংকুচিত করুন
              </>
            ) : (
              <>
                <ChevronDown size={16} /> সম্পূর্ণ কোড দেখুন ({lines.length} লাইন)
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

function highlightLine(line: string): string {
  let html = line
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Comments
  html = html.replace(/(\/\/.*)$/, '<span class="text-gray-500 italic">$1</span>');

  // Strings
  html = html.replace(
    /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g,
    '<span class="text-green-400">$1</span>'
  );

  // Keywords
  html = html.replace(
    /\b(const|let|var|function|async|await|return|if|else|switch|case|break|default|new|try|catch|throw|for|of|in|import|export|require|class|extends|this|typeof|instanceof|void|null|undefined|true|false)\b/g,
    '<span class="text-purple-400 font-medium">$1</span>'
  );

  // Numbers
  html = html.replace(/\b(\d+)\b/g, '<span class="text-orange-400">$1</span>');

  // Arrow functions
  html = html.replace(/(=&gt;)/g, '<span class="text-cyan-400">$1</span>');

  return html;
}
