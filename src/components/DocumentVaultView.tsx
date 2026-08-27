import React, { useState } from 'react';
import {
  Shield,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Check,
  FileText,
  CreditCard,
  Car,
  Plane,
  Upload,
  Download,
  Trash2,
  Edit2,
  Calendar,
  AlertTriangle,
  ExternalLink,
  X,
  Lock,
} from 'lucide-react';
import { DocumentItem, DocumentType, UserProfile } from '../types';

interface DocumentVaultViewProps {
  currentProfile: UserProfile;
  onUpdateDocuments: (documents: DocumentItem[]) => void;
}

export const DocumentVaultView: React.FC<DocumentVaultViewProps> = ({
  currentProfile,
  onUpdateDocuments,
}) => {
  const documents = currentProfile.documents || [];
  
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [unmaskedMap, setUnmaskedMap] = useState<Record<string, boolean>>({});
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);

  // Form State
  const [docType, setDocType] = useState<DocumentType>('aadhaar');
  const [customTitle, setCustomTitle] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [holderName, setHolderName] = useState(currentProfile.name);
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [fileData, setFileData] = useState<string | undefined>(undefined);
  const [fileName, setFileName] = useState<string | undefined>(undefined);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleMask = (id: string) => {
    setUnmaskedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const formatMasked = (str: string, isUnmasked: boolean) => {
    if (isUnmasked) return str;
    if (str.length <= 4) return '••••';
    const last4 = str.slice(-4);
    return `•••• •••• ${last4}`;
  };

  const handleOpenAdd = () => {
    setEditingDocId(null);
    setDocType('aadhaar');
    setCustomTitle('');
    setDocNumber('');
    setHolderName(currentProfile.name);
    setIssueDate('');
    setExpiryDate('');
    setNotes('');
    setFileData(undefined);
    setFileName(undefined);
    setModalOpen(true);
  };

  const handleOpenEdit = (doc: DocumentItem) => {
    setEditingDocId(doc.id);
    setDocType(doc.type);
    setCustomTitle(doc.customTitle || '');
    setDocNumber(doc.docNumber);
    setHolderName(doc.holderName);
    setIssueDate(doc.issueDate || '');
    setExpiryDate(doc.expiryDate || '');
    setNotes(doc.notes || '');
    setFileData(doc.fileData);
    setFileName(doc.fileName);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const updated = documents.filter((d) => d.id !== id);
    onUpdateDocuments(updated);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFileData(reader.result as string);
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber.trim()) return;

    const newDoc: DocumentItem = {
      id: editingDocId || `doc-${Date.now()}`,
      type: docType,
      customTitle: customTitle.trim() || undefined,
      docNumber: docNumber.trim(),
      holderName: holderName.trim() || currentProfile.name,
      issueDate: issueDate || undefined,
      expiryDate: expiryDate || undefined,
      notes: notes.trim() || undefined,
      fileData,
      fileName,
      updatedAt: new Date().toISOString(),
      isMasked: true,
    };

    let updated: DocumentItem[];
    if (editingDocId) {
      updated = documents.map((d) => (d.id === editingDocId ? newDoc : d));
    } else {
      updated = [...documents, newDoc];
    }

    onUpdateDocuments(updated);
    setModalOpen(false);
  };

  const getDocTypeIcon = (type: DocumentType) => {
    switch (type) {
      case 'aadhaar':
        return { icon: Shield, color: 'from-amber-500 to-orange-600', name: 'Aadhaar Card' };
      case 'pan':
        return { icon: CreditCard, color: 'from-blue-600 to-indigo-700', name: 'PAN Card' };
      case 'driving_license':
        return { icon: Car, color: 'from-emerald-600 to-teal-700', name: 'Driving License' };
      case 'passport':
        return { icon: Plane, color: 'from-purple-600 to-indigo-900', name: 'Passport' };
      default:
        return { icon: FileText, color: 'from-slate-600 to-slate-800', name: 'Document' };
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-500" />
            <span>Document Vault</span>
            <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
              {documents.length} Secure {documents.length === 1 ? 'Doc' : 'Docs'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Securely store, mask, and access Aadhaar, PAN, Driving License, Passport and files offline.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-[#3D75DE] text-white text-xs sm:text-sm font-bold shadow-xs active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Document</span>
        </button>
      </div>

      {/* Security Privacy Notice */}
      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            <strong>Local Vault:</strong> Your identification records & files remain completely encrypted on your device.
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-400 hidden sm:inline">
          Profile: {currentProfile.name}
        </span>
      </div>

      {/* Documents Cards Grid */}
      {documents.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <Shield className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">
            Your Document Vault is empty
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Store Aadhaar, PAN, Driving License, or Passport numbers with attached scans for instant access.
          </p>
          <button
            onClick={handleOpenAdd}
            className="mt-4 px-4 py-2 rounded-xl bg-[#3D75DE] text-white text-xs font-bold shadow-xs"
          >
            + Add First Document
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => {
            const meta = getDocTypeIcon(doc.type);
            const Icon = meta.icon;
            const isUnmasked = !!unmaskedMap[doc.id];
            const isCopied = copiedId === doc.id;

            return (
              <div
                key={doc.id}
                className="relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Top gradient accent line */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${meta.color}`} />

                <div>
                  {/* Card Top Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-2xl bg-gradient-to-tr ${meta.color} text-white flex items-center justify-center shadow-xs`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {doc.customTitle || meta.name}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-medium">
                          Holder: {doc.holderName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(doc)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#3D75DE] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Edit Document"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Document Number Display Box */}
                  <div className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-2">
                    <div className="font-mono text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 tracking-wider select-all">
                      {formatMasked(doc.docNumber, isUnmasked)}
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Mask / Unmask toggle */}
                      <button
                        onClick={() => toggleMask(doc.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
                        title={isUnmasked ? 'Mask Number' : 'Reveal Number'}
                      >
                        {isUnmasked ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>

                      {/* Copy to Clipboard */}
                      <button
                        onClick={() => handleCopy(doc.docNumber, doc.id)}
                        className={`p-1.5 rounded-lg flex items-center gap-1 text-xs font-bold transition-all ${
                          isCopied
                            ? 'bg-emerald-500 text-white shadow-xs'
                            : 'text-slate-500 hover:text-[#3D75DE] hover:bg-slate-200/60 dark:hover:bg-slate-700'
                        }`}
                        title="Copy Document Number"
                      >
                        {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Notes / Details */}
                  {doc.notes && (
                    <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {doc.notes}
                    </p>
                  )}

                  {/* Dates & Attachment Pills */}
                  <div className="mt-3 flex items-center gap-2 flex-wrap text-[11px]">
                    {doc.expiryDate && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <Calendar className="w-3 h-3" />
                        Exp: {doc.expiryDate}
                      </span>
                    )}

                    {doc.fileData && (
                      <button
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {doc.fileName || 'View Attachment'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Type: {doc.type.toUpperCase()}</span>
                  <span>Updated {new Date(doc.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Document Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingDocId ? 'Edit Document' : 'Add Document to Vault'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDoc} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Document Type
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as DocumentType)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700"
                  >
                    <option value="aadhaar">Aadhaar Card</option>
                    <option value="pan">PAN Card</option>
                    <option value="driving_license">Driving License</option>
                    <option value="passport">Passport</option>
                    <option value="other">Other Document</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Custom Title
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g. Primary Aadhaar"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Document / Identification Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  placeholder="e.g. 1234-5678-9012 or ABCDE1234F"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-mono font-bold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Holder Name
                </label>
                <input
                  type="text"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="Name as printed on ID"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes or issuing authority details..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 resize-none"
                />
              </div>

              {/* File Attachment Upload */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Attach Photo / Scan (Optional)
                </label>
                <div className="p-3 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 truncate">
                    {fileName ? (
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        ✓ {fileName}
                      </span>
                    ) : (
                      'Select image or PDF scan'
                    )}
                  </div>
                  <label className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 inline mr-1" />
                    Browse
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!docNumber.trim()}
                  className="px-5 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
                >
                  {editingDocId ? 'Save Document' : 'Add to Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attachment Preview Modal */}
      {previewDoc && previewDoc.fileData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {previewDoc.customTitle || previewDoc.type.toUpperCase()}
                </h3>
                <p className="text-xs text-slate-400">{previewDoc.fileName}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.fileData}
                  download={previewDoc.fileName || 'document'}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex items-center justify-center bg-slate-950/10 dark:bg-slate-950/40">
              {previewDoc.fileData.startsWith('data:image/') ? (
                <img
                  src={previewDoc.fileData}
                  alt={previewDoc.fileName || 'Document scan'}
                  className="max-h-[60vh] rounded-xl object-contain shadow-md"
                />
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                    Document Attachment Ready
                  </p>
                  <a
                    href={previewDoc.fileData}
                    download={previewDoc.fileName || 'document'}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3D75DE] text-white text-xs font-bold shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download {previewDoc.fileName}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
