import React, { useState, useMemo, useRef } from 'react';
import {
  StickyNote,
  Plus,
  Search,
  Pin,
  PinOff,
  Trash2,
  Edit3,
  Copy,
  Check,
  Tag,
  ArrowRight,
  Sparkles,
  Mic,
  Square,
  Loader2,
  X,
  FileText,
  Calendar,
  Layers,
  Palette,
  Share2,
} from 'lucide-react';
import { Note, Task, Category } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';

interface NotesViewProps {
  notes: Note[];
  userId: string;
  categories: Category[];
  onSaveNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
  onConvertNoteToTask: (draft: Partial<Task>) => void;
  onOpenShareModal?: (note: Note) => void;
}

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; lightBg: string }> = {
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800/60',
    text: 'text-emerald-700 dark:text-emerald-300',
    lightBg: 'bg-emerald-500',
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800/60',
    text: 'text-blue-700 dark:text-blue-300',
    lightBg: 'bg-blue-500',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800/60',
    text: 'text-amber-700 dark:text-amber-300',
    lightBg: 'bg-amber-500',
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-950/40',
    border: 'border-purple-200 dark:border-purple-800/60',
    text: 'text-purple-700 dark:text-purple-300',
    lightBg: 'bg-purple-500',
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    border: 'border-rose-200 dark:border-rose-800/60',
    text: 'text-rose-700 dark:text-rose-300',
    lightBg: 'bg-rose-500',
  },
  slate: {
    bg: 'bg-slate-50 dark:bg-slate-800/40',
    border: 'border-slate-200 dark:border-slate-700/60',
    text: 'text-slate-700 dark:text-slate-300',
    lightBg: 'bg-slate-500',
  },
};

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  userId,
  categories,
  onSaveNote,
  onDeleteNote,
  onConvertNoteToTask,
  onOpenShareModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [activeNoteModal, setActiveNoteModal] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Editor states
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editColor, setEditColor] = useState<string>('emerald');
  const [editPinned, setEditPinned] = useState(false);
  const [editTagInput, setEditTagInput] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);

  // Dictation states for note editor
  const [isDictating, setIsDictating] = useState(false);
  const [isTranscribingDictation, setIsTranscribingDictation] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    notes.forEach((n) => n.tags?.forEach((t) => tagsSet.add(t)));
    return Array.from(tagsSet);
  }, [notes]);

  // Filtered Notes
  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const matchesSearch =
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesTag = selectedTag === 'all' || n.tags?.includes(selectedTag);

      return matchesSearch && matchesTag;
    });
  }, [notes, searchQuery, selectedTag]);

  const pinnedNotes = useMemo(() => filteredNotes.filter((n) => n.pinned), [filteredNotes]);
  const otherNotes = useMemo(() => filteredNotes.filter((n) => !n.pinned), [filteredNotes]);

  const openNewNoteModal = () => {
    setEditTitle('');
    setEditContent('');
    setEditColor('emerald');
    setEditPinned(false);
    setEditTags([]);
    setEditTagInput('');
    setIsCreating(true);
    setActiveNoteModal({
      id: `note-${Date.now()}`,
      title: '',
      content: '',
      color: 'emerald',
      pinned: false,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId,
    });
  };

  const openEditNoteModal = (note: Note) => {
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditColor(note.color || 'emerald');
    setEditPinned(!!note.pinned);
    setEditTags(note.tags || []);
    setEditTagInput('');
    setIsCreating(false);
    setActiveNoteModal(note);
  };

  const handleSaveModal = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeNoteModal) return;

    if (!editTitle.trim() && !editContent.trim()) return;

    const updatedNote: Note = {
      ...activeNoteModal,
      title: editTitle.trim() || 'Untitled Note',
      content: editContent,
      color: editColor,
      pinned: editPinned,
      tags: editTags,
      updatedAt: new Date().toISOString(),
      userId,
    };

    onSaveNote(updatedNote);
    closeNoteModal();
  };

  const closeNoteModal = () => {
    stopDictation();
    setActiveNoteModal(null);
    setIsCreating(false);
  };

  const handleCopyContent = (note: Note) => {
    const textToCopy = `${note.title}\n\n${note.content}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(note.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleTogglePin = (note: Note, e: React.MouseEvent) => {
    e.stopPropagation();
    onSaveNote({
      ...note,
      pinned: !note.pinned,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleConvert = (note: Note, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onConvertNoteToTask({
      title: note.title,
      description: note.content,
      dueDate: formatDateToYYYYMMDD(new Date()),
      priority: 'medium',
      categoryId: categories[0]?.id || 'cat-work',
    });
    if (activeNoteModal) {
      closeNoteModal();
    }
  };

  // Dictation logic inside note editor
  const startDictation = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Microphone access is not supported in this browser.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processDictation(audioBlob);
      };

      mediaRecorder.start(200);
      setIsDictating(true);
    } catch (err: any) {
      console.error('Dictation mic error:', err);
      alert('Could not start microphone: ' + (err.message || 'Permission denied'));
    }
  };

  const stopDictation = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsDictating(false);
  };

  const processDictation = async (blob: Blob) => {
    setIsTranscribingDictation(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await fetch('/api/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ audioBase64: base64, mimeType: blob.type || 'audio/webm' }),
        });
        const data = await res.json();
        if (data.success && data.transcript) {
          setEditContent((prev) => (prev ? `${prev}\n${data.transcript}` : data.transcript));
        }
        setIsTranscribingDictation(false);
      };
    } catch (e) {
      console.error('Transcription error in note dictation:', e);
      setIsTranscribingDictation(false);
    }
  };

  const handleAddTag = () => {
    if (!editTagInput.trim()) return;
    const tag = editTagInput.trim().replace(/^#/, '');
    if (!editTags.includes(tag)) {
      setEditTags([...editTags, tag]);
    }
    setEditTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEditTags(editTags.filter((t) => t !== tagToRemove));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-row items-center justify-between gap-3 bg-white dark:bg-[#1B1D2C] p-4 sm:p-5 rounded-3xl border border-[#ECE8F6] dark:border-slate-800 allspace-card">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center shrink-0">
            <StickyNote className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-[#18183A] dark:text-white truncate">
              Notes & Scratchpad
            </h2>
            <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-0.5 truncate sm:whitespace-normal">
              Save quick ideas, meeting memos, and snippets for later use or 1-click task conversion
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openNewNoteModal}
          className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold shadow-sm active:scale-95 transition-all whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Note</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-center gap-2.5">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#8E92A8] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes by title, content, or tag..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-2xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 text-[#18183A] dark:text-white placeholder-[#9EA2B6] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/25 focus:border-[#6D4AFF] transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tag Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedTag('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedTag === 'all'
                ? 'bg-[#6D4AFF] text-white shadow-xs'
                : 'bg-white dark:bg-[#1B1D2C] text-[#6E7187] dark:text-slate-300 border border-[#ECE8F6] dark:border-slate-800 hover:bg-[#F7F5FC] dark:hover:bg-slate-800'
            }`}
          >
            All Notes ({notes.length})
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedTag === tag
                  ? 'bg-[#6D4AFF] text-white font-semibold'
                  : 'bg-white dark:bg-[#1B1D2C] text-[#6E7187] dark:text-slate-300 border border-[#ECE8F6] dark:border-slate-800 hover:bg-[#F7F5FC] dark:hover:bg-slate-800'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-[#1B1D2C] rounded-3xl border border-[#ECE8F6] dark:border-slate-800 p-8 allspace-card">
          <div className="w-12 h-12 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center mx-auto mb-3">
            <StickyNote className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#18183A] dark:text-white">
            {searchQuery || selectedTag !== 'all' ? 'No matching notes found' : 'No notes saved yet'}
          </h3>
          <p className="text-xs sm:text-sm text-[#6E7187] dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery || selectedTag !== 'all'
              ? 'Try clearing your search query or choosing another tag filter.'
              : 'Create your first note or dictate with speech to save text snippets for later use.'}
          </p>
          <button
            type="button"
            onClick={openNewNoteModal}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#6D4AFF] text-white text-xs font-bold hover:bg-[#5B3CE8] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            Create Note
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pinned Section */}
          {pinnedNotes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8E92A8]">
                <Pin className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Pinned Notes ({pinnedNotes.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {pinnedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    copiedId={copiedId}
                    onOpen={openEditNoteModal}
                    onTogglePin={handleTogglePin}
                    onCopy={handleCopyContent}
                    onDelete={onDeleteNote}
                    onConvert={handleConvert}
                    onShare={onOpenShareModal}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Other Notes Section */}
          {otherNotes.length > 0 && (
            <div className="space-y-2.5">
              {pinnedNotes.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8E92A8]">
                  <FileText className="w-3.5 h-3.5" /> All Notes ({otherNotes.length})
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {otherNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    copiedId={copiedId}
                    onOpen={openEditNoteModal}
                    onTogglePin={handleTogglePin}
                    onCopy={handleCopyContent}
                    onDelete={onDeleteNote}
                    onConvert={handleConvert}
                    onShare={onOpenShareModal}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Note Editor Modal */}
      {activeNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#F0ECF9] dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${COLOR_MAP[editColor]?.lightBg || 'bg-emerald-500'}`} />
                <h3 className="text-base font-bold text-[#18183A] dark:text-white">
                  {isCreating ? 'Create New Note' : 'Edit Note'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditPinned(!editPinned)}
                  className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                    editPinned
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-[#F7F5FC] dark:hover:bg-slate-800'
                  }`}
                  title={editPinned ? 'Unpin note' : 'Pin note to top'}
                >
                  <Pin className={`w-4 h-4 ${editPinned ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={closeNoteModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-[#F7F5FC] dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveModal} className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Title input */}
              <div>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Note Title or Subject..."
                  className="w-full px-4 py-2.5 text-base font-bold rounded-2xl bg-[#F7F5FC] dark:bg-slate-800/60 border border-[#ECE8F6] dark:border-slate-700/80 text-[#18183A] dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
                />
              </div>

              {/* Dictation Banner & Action */}
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#EFEAFF]/80 dark:bg-[#6D4AFF]/15 border border-[#E0D7FF] dark:border-[#6D4AFF]/30">
                <div className="flex items-center gap-2 text-xs text-[#6D4AFF] dark:text-[#A592FF] font-medium">
                  {isDictating ? (
                    <span className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-semibold animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      Listening to speech...
                    </span>
                  ) : isTranscribingDictation ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Transcribing audio...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Dictate note using Voice
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={isDictating ? stopDictation : startDictation}
                  disabled={isTranscribingDictation}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${
                    isDictating
                      ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                      : 'bg-white dark:bg-slate-800 text-[#18183A] dark:text-slate-200 border border-[#ECE8F6] dark:border-slate-700 hover:border-[#6D4AFF]'
                  }`}
                >
                  {isDictating ? (
                    <>
                      <Square className="w-3 h-3 fill-current" /> Stop
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#6D4AFF]" /> Speak
                    </>
                  )}
                </button>
              </div>

              {/* Content textarea */}
              <div>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  placeholder="Write your note, checklist, memo, or text snippet here..."
                  rows={8}
                  className="w-full p-4 text-xs sm:text-sm rounded-2xl bg-[#F7F5FC] dark:bg-slate-800/60 border border-[#ECE8F6] dark:border-slate-700/80 text-[#18183A] dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF] leading-relaxed resize-y"
                />
                <div className="flex justify-between items-center text-[11px] text-slate-400 px-1 pt-1 tabular-nums">
                  <span>{editContent.length} characters</span>
                  <span>{editContent.trim() ? editContent.trim().split(/\s+/).length : 0} words</span>
                </div>
              </div>

              {/* Color picker */}
              <div>
                <label className="block text-xs font-semibold text-[#6E7187] dark:text-slate-300 mb-1.5 flex items-center gap-1">
                  <Palette className="w-3.5 h-3.5" /> Note Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {Object.entries(COLOR_MAP).map(([colorKey, style]) => (
                    <button
                      key={colorKey}
                      type="button"
                      onClick={() => setEditColor(colorKey)}
                      className={`w-7 h-7 rounded-full ${style.lightBg} flex items-center justify-center transition-transform cursor-pointer ${
                        editColor === colorKey ? 'ring-2 ring-offset-2 ring-[#6D4AFF] scale-110' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {editColor === colorKey && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags Input */}
              <div>
                <label className="block text-xs font-semibold text-[#6E7187] dark:text-slate-300 mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" /> Tags
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editTagInput}
                    onChange={(e) => setEditTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Add tag (press enter)..."
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-[#F7F5FC] dark:bg-slate-800/60 border border-[#ECE8F6] dark:border-slate-700 text-[#18183A] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-1.5 rounded-xl bg-[#EFEAFF] hover:bg-[#E2DAFF] dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-[#6D4AFF] dark:text-slate-300"
                  >
                    Add
                  </button>
                </div>
                {editTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {editTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F7F5FC] dark:bg-slate-800 text-[#18183A] dark:text-slate-300 text-xs"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </form>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#F0ECF9] dark:border-slate-800 bg-[#FAF9FE] dark:bg-slate-800/20 flex items-center justify-between">
              <div>
                {!isCreating && (
                  <button
                    type="button"
                    onClick={() => handleConvert(activeNoteModal)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-[#6D4AFF] dark:text-[#A592FF] hover:bg-[#EFEAFF] dark:hover:bg-[#6D4AFF]/20 flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowRight className="w-3.5 h-3.5" /> Convert to Task
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeNoteModal}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6E7187] dark:text-slate-400 hover:bg-[#ECE8F6] dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveModal()}
                  disabled={!editTitle.trim() && !editContent.trim()}
                  className="px-5 py-2 rounded-xl bg-[#6D4AFF] hover:bg-[#5B3CE8] disabled:opacity-50 text-white text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  {isCreating ? 'Save Note' : 'Update Note'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface NoteCardProps {
  note: Note;
  copiedId: string | null;
  onOpen: (note: Note) => void;
  onTogglePin: (note: Note, e: React.MouseEvent) => void;
  onCopy: (note: Note) => void;
  onDelete: (noteId: string) => void;
  onConvert: (note: Note, e: React.MouseEvent) => void;
  onShare?: (note: Note) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({
  note,
  copiedId,
  onOpen,
  onTogglePin,
  onCopy,
  onDelete,
  onConvert,
  onShare,
}) => {
  const colorStyle = COLOR_MAP[note.color || 'emerald'] || COLOR_MAP.emerald;
  const isCopied = copiedId === note.id;

  return (
    <div
      onClick={() => onOpen(note)}
      className={`group relative p-3.5 rounded-3xl border ${colorStyle.border} ${colorStyle.bg} allspace-card hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between`}
    >
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-1.5 mb-1.5">
          <h4 className="font-bold text-xs text-[#18183A] dark:text-white line-clamp-1 group-hover:text-[#6D4AFF] transition-colors">
            {note.title || 'Untitled Note'}
          </h4>
          <button
            type="button"
            onClick={(e) => onTogglePin(note, e)}
            className={`p-0.5 rounded-md transition-colors shrink-0 ${
              note.pinned
                ? 'text-amber-500 fill-amber-500'
                : 'text-slate-400 hover:text-amber-500 opacity-0 group-hover:opacity-100'
            }`}
            title={note.pinned ? 'Unpin' : 'Pin'}
          >
            <Pin className={`w-3 h-3 ${note.pinned ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Content excerpt */}
        <p className="text-[11px] text-[#6E7187] dark:text-slate-300 line-clamp-2 whitespace-pre-line leading-relaxed mb-2">
          {note.content || '(Empty note)'}
        </p>
      </div>

      {/* Bottom Metadata & Actions */}
      <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
        {/* Tags */}
        <div className="flex flex-wrap items-center gap-1 overflow-hidden">
          {note.tags && note.tags.length > 0 ? (
            note.tags.slice(0, 1).map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.2 rounded bg-white/70 dark:bg-slate-800/80 text-[9px] font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[80px]"
              >
                #{tag}
              </span>
            ))
          ) : (
            <span className="text-[9px] text-slate-400">
              {new Date(note.updatedAt || note.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-0.5 opacity-90 group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCopy(note);
            }}
            className="p-1 rounded-md hover:bg-white/80 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            title="Copy Note Text"
          >
            {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
          </button>

          {onShare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShare(note);
              }}
              className="p-1 rounded-md hover:bg-white/80 dark:hover:bg-slate-800 text-[#6D4AFF] hover:text-[#5B3CE8] transition-colors"
              title="Share / Export Note"
            >
              <Share2 className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => onConvert(note, e)}
            className="p-1 rounded-md hover:bg-white/80 dark:hover:bg-slate-800 text-[#6D4AFF] hover:text-[#5B3CE8] transition-colors"
            title="Convert to Task"
          >
            <ArrowRight className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            className="p-1 rounded-md hover:bg-white/80 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
            title="Delete Note"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
