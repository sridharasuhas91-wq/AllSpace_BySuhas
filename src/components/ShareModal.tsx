import React, { useState } from 'react';
import {
  Share2,
  Printer,
  Copy,
  Check,
  Globe,
  FileText,
  X,
  ExternalLink,
  Calendar,
  CheckSquare,
  Square,
  Sparkles,
  Link,
  Send,
} from 'lucide-react';
import { Category, Note, Task } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  itemType: 'task' | 'task-list' | 'note' | 'timeline';
  tasks?: Task[];
  note?: Note;
  dateStr?: string;
  categories?: Category[];
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  title,
  itemType,
  tasks = [],
  note,
  dateStr,
  categories = [],
}) => {
  const [activeTab, setActiveTab] = useState<'link' | 'print' | 'markdown'>('link');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  if (!isOpen) return null;

  // Generate shareable link
  const shareId = note ? `note-${note.id}` : `list-${dateStr || Date.now()}`;
  const shareUrl = `${window.location.origin}/#share=${shareId}`;

  // Generate Markdown representation
  const generateMarkdown = () => {
    if (note) {
      return `# ${note.title}\n\n${note.content}\n\n${note.tags && note.tags.length > 0 ? `Tags: ${note.tags.map((t) => `#${t}`).join(' ')}\n` : ''}---\n*Exported from AllSpace Productivity Suite*`;
    }

    let md = `# ${title}\n`;
    if (dateStr) md += `*Date: ${dateStr}*\n\n`;

    tasks.forEach((task) => {
      const isDone = task.status === 'completed';
      md += `- [${isDone ? 'x' : ' '}] **${task.title}**${task.dueTime ? ` (@ ${task.dueTime})` : ''}${task.priority === 'high' ? ' [HIGH]' : ''}\n`;
      if (task.description) {
        md += `  > ${task.description}\n`;
      }
      if (task.subtasks && task.subtasks.length > 0) {
        task.subtasks.forEach((st) => {
          md += `  - [${st.completed ? 'x' : ' '}] ${st.title}\n`;
        });
      }
    });

    md += `\n---\n*Exported with AllSpace (${tasks.filter((t) => t.status === 'completed').length}/${tasks.length} completed)*`;
    return md;
  };

  const markdownContent = generateMarkdown();

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-white dark:bg-[#1B1D2C] rounded-3xl border border-[#ECE8F6] dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#F0ECF9] dark:border-slate-800 bg-[#FAF9FE] dark:bg-[#1B1D2C]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#EFEAFF] text-[#6D4AFF] dark:bg-[#6D4AFF]/20 dark:text-[#A592FF] flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#18183A] dark:text-white">
                Share & Export
              </h3>
              <p className="text-[11px] text-[#8E92A8]">
                {title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#F0ECF9] dark:border-slate-800 px-5 pt-2 gap-2 bg-[#FAF9FE]/60 dark:bg-[#1B1D2C]">
          <button
            type="button"
            onClick={() => setActiveTab('link')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'link'
                ? 'border-[#6D4AFF] text-[#6D4AFF]'
                : 'border-transparent text-[#6E7187] hover:text-[#18183A] dark:hover:text-slate-300'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Public Link</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('print')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'print'
                ? 'border-[#6D4AFF] text-[#6D4AFF]'
                : 'border-transparent text-[#6E7187] hover:text-[#18183A] dark:hover:text-slate-300'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Printable PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('markdown')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'markdown'
                ? 'border-[#6D4AFF] text-[#6D4AFF]'
                : 'border-transparent text-[#6E7187] hover:text-[#18183A] dark:hover:text-slate-300'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* TAB 1: PUBLIC SHARE LINK */}
          {activeTab === 'link' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#EFEAFF]/70 dark:bg-[#6D4AFF]/15 border border-[#E0D7FF] dark:border-[#6D4AFF]/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#6D4AFF] dark:text-[#A592FF]">
                  <Globe className="w-4 h-4" />
                  <span>Read-Only Public Link</span>
                </div>
                <p className="text-[11px] text-[#6E7187] dark:text-slate-300 leading-relaxed">
                  Anyone with this link can view this {note ? 'note' : 'task list'} in a clean, distraction-free reader mode.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-[#ECE8F6] dark:border-slate-700 rounded-xl text-[#18183A] dark:text-slate-200 select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Public Preview Card Simulation */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                  <span>Public View Preview</span>
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active
                  </span>
                </div>

                {note ? (
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{note.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                    {note.tags && (
                      <div className="flex gap-1 flex-wrap pt-2">
                        {note.tags.map((t) => (
                          <span key={t} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h4>
                    {tasks.map((t) => (
                      <div key={t.id} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                        {t.status === 'completed' ? (
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span className={t.status === 'completed' ? 'line-through text-slate-400' : ''}>
                          {t.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PRINTABLE PDF */}
          {activeTab === 'print' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Print or Save as PDF
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Generates a clean black-and-white formatted checklist ready for printing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-4 py-2 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / PDF</span>
                </button>
              </div>

              {/* Print Preview Canvas */}
              <div className="p-6 rounded-2xl border border-[#ECE8F6] dark:border-slate-700 bg-white text-slate-900 font-sans space-y-4 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b-2 border-slate-900">
                  <div>
                    <h2 className="text-base font-black tracking-tight">{title}</h2>
                    {dateStr && <p className="text-xs text-slate-500 mt-0.5">Date: {dateStr}</p>}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-400">ALLSPACE</span>
                </div>

                {note ? (
                  <div className="space-y-3 text-xs leading-relaxed text-slate-800">
                    <p className="whitespace-pre-wrap">{note.content}</p>
                    {note.tags && (
                      <p className="text-[11px] text-slate-500 font-medium">
                        Tags: {note.tags.map((t) => `#${t}`).join(', ')}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {tasks.map((task, idx) => (
                      <div key={task.id} className="text-xs space-y-1 pb-1.5 border-b border-slate-100 last:border-0">
                        <div className="flex items-start gap-2">
                          <span className="w-3.5 h-3.5 border border-slate-800 rounded-xs mt-0.5 shrink-0" />
                          <div className="flex-1">
                            <span className="font-semibold text-slate-900">{task.title}</span>
                            {task.dueTime && <span className="text-slate-500 text-[11px] ml-1.5">({task.dueTime})</span>}
                            {task.description && (
                              <p className="text-[11px] text-slate-500 mt-0.5">{task.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MARKDOWN & RICH TEXT */}
          {activeTab === 'markdown' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Formatted Markdown
                </label>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-all"
                >
                  {copiedMarkdown ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedMarkdown ? 'Copied to Clipboard' : 'Copy Markdown'}</span>
                </button>
              </div>
              <textarea
                readOnly
                rows={10}
                value={markdownContent}
                className="w-full p-3.5 text-xs font-mono rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 select-all resize-none leading-relaxed"
              />
              <p className="text-[11px] text-slate-400">
                Tip: Paste directly into Slack, Notion, Obsidian, GitHub issues, or WhatsApp messages.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
