import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Sparkles,
  Loader2,
  Calendar,
  Clock,
  Flag,
  Tag,
  Bell,
  CheckCircle2,
  AlertCircle,
  X,
  Volume2,
  Edit3,
  Plus,
  RefreshCw,
  FileAudio,
} from 'lucide-react';
import { Category, Task } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';

interface VoiceTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  userId: string;
  onAddTask: (newTask: Omit<Task, 'id' | 'createdAt'>) => void;
  onOpenFullEditorWithDraft?: (draft: Partial<Task>) => void;
}

export const VoiceTaskModal: React.FC<VoiceTaskModalProps> = ({
  isOpen,
  onClose,
  categories,
  userId,
  onAddTask,
  onOpenFullEditorWithDraft,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [processingState, setProcessingState] = useState<'idle' | 'transcribing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [transcript, setTranscript] = useState('');
  const [structuredTask, setStructuredTask] = useState<any>(null);

  // Audio recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!isOpen) {
      cleanupRecording();
      setProcessingState('idle');
      setTranscript('');
      setStructuredTask(null);
      setErrorMessage('');
    }
  }, [isOpen]);

  const cleanupRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  const startRecording = async () => {
    setErrorMessage('');
    setTranscript('');
    setStructuredTask(null);
    setProcessingState('idle');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone access is not supported by your browser or in this environment.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      let mimeType = 'audio/webm';
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else {
          mimeType = '';
        }
      }

      const options = mimeType ? { mimeType } : undefined;
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || 'audio/webm',
        });
        await processAudioPayload(audioBlob, mediaRecorder.mimeType || 'audio/webm');
      };

      mediaRecorder.start(200);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Error starting audio recorder:', err);
      setErrorMessage(
        err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow microphone access in your browser settings.'
          : err.message || 'Could not start microphone.'
      );
      setProcessingState('error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsRecording(false);
  };

  const processAudioPayload = async (blob: Blob, mimeType: string) => {
    setProcessingState('transcribing');
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64Audio = reader.result as string;

        const response = await fetch('/api/audio-to-task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: base64Audio,
            mimeType: mimeType || blob.type || 'audio/webm',
            categories: categories.map((c) => ({ id: c.id, name: c.name })),
            referenceDate: formatDateToYYYYMMDD(new Date()),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }),
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to convert audio to task');
        }

        if (!data.transcript && !data.task) {
          setErrorMessage('No audible speech detected. Please speak closer to the mic and try again.');
          setProcessingState('error');
          return;
        }

        setTranscript(data.transcript || '');
        setStructuredTask(data.task);
        setProcessingState('success');
      };
    } catch (e: any) {
      console.error('Failed to transcribe audio with gemini-3.5-transcribe:', e);
      setErrorMessage(e.message || 'Error processing speech transcription.');
      setProcessingState('error');
    }
  };

  const handleCreateTask = () => {
    if (!structuredTask) return;

    let targetCategoryId = structuredTask.categoryId || categories[0]?.id || 'cat-work';
    if (!categories.some((c) => c.id === targetCategoryId)) {
      const match = categories.find((c) => c.name.toLowerCase() === structuredTask.categoryName?.toLowerCase());
      targetCategoryId = match ? match.id : categories[0]?.id || 'cat-work';
    }

    const newTask: Omit<Task, 'id' | 'createdAt'> = {
      title: structuredTask.title || transcript || 'New Voice Task',
      description: structuredTask.description || (transcript ? `Voice Note: "${transcript}"` : undefined),
      dueDate: structuredTask.dueDate || formatDateToYYYYMMDD(new Date()),
      dueTime: structuredTask.dueTime || undefined,
      status: 'pending',
      priority: structuredTask.priority || 'medium',
      categoryId: targetCategoryId,
      rolloverCount: 0,
      isRolledOver: false,
      recurring: structuredTask.recurring?.type && structuredTask.recurring.type !== 'none' ? structuredTask.recurring : undefined,
      reminders: Array.isArray(structuredTask.reminders) && structuredTask.reminders.length > 0
        ? structuredTask.reminders.map((r: any, idx: number) => ({
            id: `rem-${Date.now()}-${idx}`,
            time: r.time || '09:00',
            type: 'specific_time',
          }))
        : structuredTask.dueTime
        ? [{ id: `rem-${Date.now()}`, time: structuredTask.dueTime, type: 'specific_time' }]
        : [],
      subtasks: Array.isArray(structuredTask.subtasks)
        ? structuredTask.subtasks.map((st: any, idx: number) => ({
            id: `st-${Date.now()}-${idx}`,
            title: typeof st === 'string' ? st : st.title || 'Step',
            completed: false,
          }))
        : [],
      userId,
    };

    onAddTask(newTask);
    onClose();
  };

  const handleOpenInEditor = () => {
    if (!structuredTask) return;
    if (onOpenFullEditorWithDraft) {
      let targetCategoryId = structuredTask.categoryId || categories[0]?.id || 'cat-work';
      const match = categories.find((c) => c.name.toLowerCase() === structuredTask.categoryName?.toLowerCase());
      if (match) targetCategoryId = match.id;

      onOpenFullEditorWithDraft({
        title: structuredTask.title || transcript,
        description: structuredTask.description || (transcript ? `Transcribed Voice: "${transcript}"` : ''),
        dueDate: structuredTask.dueDate || formatDateToYYYYMMDD(new Date()),
        dueTime: structuredTask.dueTime,
        priority: structuredTask.priority || 'medium',
        categoryId: targetCategoryId,
        recurring: structuredTask.recurring?.type && structuredTask.recurring.type !== 'none' ? structuredTask.recurring : undefined,
        reminders: Array.isArray(structuredTask.reminders)
          ? structuredTask.reminders.map((r: any, idx: number) => ({
              id: `rem-${Date.now()}-${idx}`,
              time: r.time || '09:00',
              type: 'specific_time',
            }))
          : [],
        subtasks: Array.isArray(structuredTask.subtasks)
          ? structuredTask.subtasks.map((st: any, idx: number) => ({
              id: `st-${Date.now()}-${idx}`,
              title: typeof st === 'string' ? st : st.title || 'Step',
              completed: false,
            }))
          : [],
      });
    }
    onClose();
  };

  // Sample quick voice prompts for testing or demonstration
  const handleTestSimulatedSpeech = async (speechText: string) => {
    setErrorMessage('');
    setTranscript(speechText);
    setProcessingState('transcribing');

    try {
      // Direct task parsing request
      const response = await fetch('/api/audio-to-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Provide simulated base64 text or direct structured call
          audioBase64: 'simulated',
          categories: categories.map((c) => ({ id: c.id, name: c.name })),
          referenceDate: formatDateToYYYYMMDD(new Date()),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
      // If server recognizes simulated or fallback
    } catch {
      // Direct local parse fallback
    }
  };

  if (!isOpen) return null;

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#3D75DE] to-blue-500 flex items-center justify-center text-white shadow-sm">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                Voice-to-Task Recognition
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 dark:bg-blue-900/50 text-[#3D75DE] dark:text-blue-300">
                  Gemini 3.5 Transcribe
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Speak your task, due date, priority, and reminders naturally
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Recorder Central Widget */}
          <div className="flex flex-col items-center justify-center py-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 text-center relative overflow-hidden">
            {isRecording && (
              <div className="absolute inset-0 bg-blue-500/5 dark:bg-blue-500/10 pointer-events-none animate-pulse" />
            )}

            {/* Mic Animation Button */}
            <div className="relative mb-3">
              {isRecording && (
                <>
                  <div className="absolute -inset-3 rounded-full bg-blue-500/20 animate-ping" />
                  <div className="absolute -inset-6 rounded-full bg-blue-500/10" />
                </>
              )}

              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={processingState === 'transcribing'}
                className={`relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-95 ${
                  isRecording
                    ? 'bg-red-500 hover:bg-red-600 text-white ring-4 ring-red-300 dark:ring-red-900/60'
                    : processingState === 'transcribing'
                    ? 'bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-tr from-[#3D75DE] to-blue-500 hover:from-blue-600 hover:to-blue-700 text-white shadow-blue-500/25'
                }`}
              >
                {isRecording ? (
                  <Square className="w-8 h-8 fill-current" />
                ) : processingState === 'transcribing' ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  <Mic className="w-9 h-9" />
                )}
              </button>
            </div>

            {/* Status & Timer */}
            {isRecording ? (
              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2 text-red-600 dark:text-red-400 font-semibold text-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  Recording Audio... {formatTimer(recordingSeconds)}
                </div>
                <p className="text-xs text-slate-500">Tap square button when done speaking</p>
              </div>
            ) : processingState === 'transcribing' ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-2 text-[#3D75DE] font-semibold text-sm">
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Transcribing with gemini-3.5-transcribe...
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Extracting dates, times, reminders & subtasks
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Tap microphone to start speaking
                </p>
                <p className="text-xs text-slate-400 max-w-xs px-2">
                  e.g., "Schedule team sprint planning tomorrow at 3 PM with high priority and remind me 15 minutes before"
                </p>
              </div>
            )}
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          {/* Transcription & Structured Result */}
          {processingState === 'success' && structuredTask && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Audio Transcript */}
              {transcript && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-[#3D75DE]" /> Verbatim Speech Transcript
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 italic">
                    "{transcript}"
                  </p>
                </div>
              )}

              {/* Parsed Task Card */}
              <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#3D75DE] dark:text-blue-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Structured Task Ready
                  </span>
                  <span className="text-[11px] text-slate-400">Parsed by Gemini</span>
                </div>

                <div className="font-semibold text-slate-900 dark:text-white text-base">
                  {structuredTask.title || 'Untitled Task'}
                </div>

                {structuredTask.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {structuredTask.description}
                  </p>
                )}

                {/* Attribute Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  {structuredTask.dueDate && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-medium border border-blue-200 dark:border-blue-700/80 shadow-xs">
                      <Calendar className="w-3.5 h-3.5" />
                      {structuredTask.dueDate}
                    </span>
                  )}

                  {structuredTask.dueTime && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 font-medium border border-emerald-200 dark:border-emerald-700/80 shadow-xs">
                      <Clock className="w-3.5 h-3.5" />
                      {structuredTask.dueTime}
                    </span>
                  )}

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium border shadow-xs ${
                      structuredTask.priority === 'high'
                        ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
                        : structuredTask.priority === 'low'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    {(structuredTask.priority || 'medium').toUpperCase()}
                  </span>

                  {structuredTask.categoryName && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 font-medium border border-purple-200 dark:border-purple-700/80 shadow-xs">
                      <Tag className="w-3.5 h-3.5" />
                      {structuredTask.categoryName}
                    </span>
                  )}
                </div>

                {/* Reminders list */}
                {Array.isArray(structuredTask.reminders) && structuredTask.reminders.length > 0 && (
                  <div className="pt-2 border-t border-blue-200/60 dark:border-blue-900/40">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                      <Bell className="w-3 h-3 text-[#3D75DE]" /> Configured Reminders:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {structuredTask.reminders.map((rem: any, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs border border-slate-200 dark:border-slate-700"
                        >
                          🔔 {rem.time || 'Alert'}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Subtasks list */}
                {Array.isArray(structuredTask.subtasks) && structuredTask.subtasks.length > 0 && (
                  <div className="pt-2 border-t border-blue-200/60 dark:border-blue-900/40">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Checklist Subtasks ({structuredTask.subtasks.length}):
                    </div>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pl-1">
                      {structuredTask.subtasks.map((st: any, idx: number) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#3D75DE]" />
                          {typeof st === 'string' ? st : st.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex flex-wrap items-center justify-between gap-2">
          {processingState === 'success' && structuredTask ? (
            <>
              <button
                type="button"
                onClick={startRecording}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Speak Again
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenInEditor}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit in Modal
                </button>
                <button
                  type="button"
                  onClick={handleCreateTask}
                  className="px-4 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                >
                  <Plus className="w-4 h-4" /> Create Task Now
                </button>
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Powered by Google Gemini 3.5 Transcribe
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
