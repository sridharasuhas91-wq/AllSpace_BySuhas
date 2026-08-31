import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Sparkles,
  Loader2,
  X,
  Tag,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  RefreshCw,
  StickyNote,
  Volume2,
} from 'lucide-react';
import { Note } from '../types';
import { soundFx } from '../utils/audio';

interface VoiceNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onSaveNote: (note: Note) => void;
  onSaveAndCreateTask?: (note: Note) => void;
}

const PRESET_TAGS = ['#Idea', '#Meeting', '#QuickThought', '#Todo', '#Architecture', '#FollowUp'];
const COLOR_OPTIONS: Array<{ key: string; bg: string; border: string; label: string }> = [
  { key: 'amber', bg: 'bg-amber-50 dark:bg-amber-950/40', border: 'border-amber-300 dark:border-amber-800', label: 'Amber' },
  { key: 'emerald', bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-300 dark:border-emerald-800', label: 'Emerald' },
  { key: 'blue', bg: 'bg-blue-50 dark:bg-blue-950/40', border: 'border-blue-300 dark:border-blue-800', label: 'Blue' },
  { key: 'purple', bg: 'bg-purple-50 dark:bg-purple-950/40', border: 'border-purple-300 dark:border-purple-800', label: 'Purple' },
  { key: 'rose', bg: 'bg-rose-50 dark:bg-rose-950/40', border: 'border-rose-300 dark:border-rose-800', label: 'Rose' },
  { key: 'slate', bg: 'bg-slate-50 dark:bg-slate-900', border: 'border-slate-300 dark:border-slate-700', label: 'Slate' },
];

export const VoiceNoteModal: React.FC<VoiceNoteModalProps> = ({
  isOpen,
  onClose,
  userId,
  onSaveNote,
  onSaveAndCreateTask,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState('amber');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Idea']);
  const [customTagInput, setCustomTagInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  // Recognition ref
  const recognitionRef迷 = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setContent('');
      setSelectedColor('amber');
      setSelectedTags(['Idea']);
      setErrorMessage('');
      // Auto-start recording on open
      startRecording();
    } else {
      cleanupRecording();
    }
  }, [isOpen]);

  const cleanupRecording不易 = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (recognitionRef迷.current) {
      try {
        recognitionRef迷.current.stop();
      } catch {}
      recognitionRef迷.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  const cleanupRecording = cleanupRecording不易;

  const startRecording = async () => {
    setErrorMessage('');
    setIsRecording(true);
    setRecordingSeconds(0);

    // 1. Try Web Speech API for instantaneous real-time transcription
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    let speechApiStarted = false;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let liveText = '';
          for (let i = 0; i < event.results.length; i++) {
            liveText += event.results[i][0].transcript + ' ';
          }
          liveText = liveText.trim();
          setContent(liveText);

          // Auto-generate title if empty
          if (!title && liveText.length > 0) {
            const firstSentence = liveText.split(/[.!?\n]/)[0].slice(0, 45);
            setTitle(firstSentence);
          }
        };

        recognition.onerror = (e: any) => {
          console.warn('Speech recognition error:', e.error);
        };

        recognition.start();
        recognitionRef迷.current = recognition;
        speechApiStarted = true;
      } catch (err) {
        console.warn('Could not start webkitSpeechRecognition:', err);
      }
    }

    // 2. Also start MediaRecorder for reliable audio capture & server AI fallback
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream进 = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream进;
        audioChunksRef.current = [];

        let mimeType = 'audio/webm';
        if (!MediaRecorder.isTypeSupported('audio/webm')) {
          if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
          else mimeType = '';
        }

        const options = mimeType ? { mimeType } : undefined;
        const mediaRecorder = new MediaRecorder(stream进, options);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: mediaRecorder.mimeType || 'audio/webm',
          });
          // If live text is still short, send to server transcribe
          if (!content || content.length < 5) {
            await transcribeAudioServer(audioBlob, mediaRecorder.mimeType || 'audio/webm');
          }
        };

        mediaRecorder.start(200);
      }
    } catch (err: any) {
      if (!speechApiStarted) {
        setErrorMessage(
          err.name === 'NotAllowedError'
            ? 'Microphone permission was denied. Please allow microphone access.'
            : 'Could not access microphone.'
        );
        setIsRecording(false);
        return;
      }
    }

    timerIntervalRef.current = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (recognitionRef迷.current) {
      try {
        recognitionRef迷.current.stop();
      } catch {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsRecording(false);
  };

  const transcribeAudioServer = async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await fetch('/api/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ audioBase64: base64, mimeType }),
        });
        const data = await res.json();
        if (data.success && data.transcript) {
          setContent((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript));
          if (!title) {
            const firstSentence = data.transcript.split(/[.!?\n]/)[0].slice(0, 45);
            setTitle(firstSentence);
          }
        }
        setIsTranscribing(false);
      };
    } catch (e: any) {
      console.warn('Server audio transcription error:', e);
      setIsTranscribing(false);
    }
  };

  const toggleTag = (tag: string) => {
    const cleanTag = tag.replace(/^#/, '');
    if (selectedTags.includes(cleanTag)) {
      setSelectedTags(selectedTags.filter((t) => t !== cleanTag));
    } else {
      setSelectedTags([...selectedTags, cleanTag]);
    }
  };

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTagInput.trim()) return;
    const cleanTag = customTagInput.trim().replace(/^#/, '');
    if (!selectedTags.includes(cleanTag)) {
      setSelectedTags([...selectedTags, cleanTag]);
    }
    setCustomTagInput('');
  };

  const handleSave = () => {
    if (!content.trim() && !title.trim()) {
      setErrorMessage('Please speak or type note content.');
      return;
    }

    const finalTitle = title.trim() || content.slice(0, 35) || 'Quick Voice Note';
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: finalTitle,
      content: content.trim(),
      color: selectedColor,
      pinned: false,
      tags: selectedTags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId,
    };

    onSaveNote(newNote);
    soundFx.playPop();
    onClose();
  };

  const handleSaveAndConvert = () => {
    if (!content.trim() && !title.trim()) {
      setErrorMessage('Please speak or type note content.');
      return;
    }

    const finalTitle萃 = title.trim() || content.slice(0, 35) || 'Quick Voice Note';
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: finalTitle萃,
      content: content.trim(),
      color: selectedColor,
      pinned: false,
      tags: selectedTags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId,
    };

    onSaveNote(newNote);
    if (onSaveAndCreateTask) {
      onSaveAndCreateTask(newNote);
    }
    soundFx.playPop();
    onClose();
  };

  const handleCopyText = () => {
    const textToCopy = `${title ? `${title}\n\n` : ''}${content}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Quick Voice Note
                {isRecording && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    REC {recordingSeconds}s
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isRecording ? 'Listening live... speak naturally' : 'Voice transcribed to instant scratchpad'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Live Mic Animation Card */}
          <div className={`p-4 rounded-2xl border transition-all ${
            isRecording
              ? 'bg-red-50/60 dark:bg-red-950/20 border-red-200 dark:border-red-900/50'
              : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
          }`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-md active:scale-95 transition-all ${
                    isRecording
                      ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                      : 'bg-[#3D75DE] hover:bg-[#3264c2]'
                  }`}
                  title={isRecording ? 'Stop Recording' : 'Start Recording'}
                >
                  {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                </button>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {isRecording ? 'Tap to Stop & Finalize' : 'Tap to Start Dictating'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isRecording ? `Recording audio (${recordingSeconds}s)...` : 'Audio transcribed in real-time'}
                  </p>
                </div>
              </div>

              {isRecording && (
                <div className="flex items-center gap-1">
                  <span className="w-1 h-3 bg-red-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1 h-6 bg-red-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1 h-4 bg-red-500 rounded-full animate-bounce" />
                  <span className="w-1 h-5 bg-red-500 rounded-full animate-bounce [animation-delay:-0.2s]" />
                </div>
              )}
            </div>

            {isTranscribing && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-700/60 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3D75DE]" />
                <span>Refining audio transcription with Gemini AI...</span>
              </div>
            )}
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-600 dark:text-red-300">
              {errorMessage}
            </div>
          )}

          {/* Title Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Note Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Discuss Q3 Architecture or Quick memo"
              className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/30 focus:border-[#3D75DE]"
            />
          </div>

          {/* Content Field */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Voice Note Content
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                disabled={!content}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 disabled:opacity-40"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Your spoken words will appear here in real-time as you talk..."
              className="w-full p-3.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/30 focus:border-[#3D75DE] leading-relaxed resize-none"
            />
          </div>

          {/* Tag Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Tags
            </label>
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              {PRESET_TAGS.map((tag) => {
                const clean = tag.replace(/^#/, '');
                const isSelected = selectedTags.includes(clean);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(clean)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                      isSelected
                        ? 'bg-[#3D75DE] text-white font-semibold shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <form onSubmit={handleAddCustomTag} className="flex gap-1.5">
              <input
                type="text"
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                placeholder="Add custom tag (e.g. Brainstorm)"
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400"
              />
              <button
                type="submit"
                disabled={!customTagInput.trim()}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-40"
              >
                + Add
              </button>
            </form>
          </div>

          {/* Color Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Card Color Accent
            </label>
            <div className="flex items-center gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setSelectedColor(c.key)}
                  className={`w-6 h-6 rounded-full border-2 transition-all ${c.bg} ${
                    selectedColor === c.key
                      ? 'ring-2 ring-[#3D75DE] ring-offset-2 scale-110'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  title={c.label}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onSaveAndCreateTask && (
              <button
                type="button"
                onClick={handleSaveAndConvert}
                disabled={!content.trim() && !title.trim()}
                className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
              >
                <span>Save & Make Task</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={!content.trim() && !title.trim()}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition-all disabled:opacity-40"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Save Note</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
