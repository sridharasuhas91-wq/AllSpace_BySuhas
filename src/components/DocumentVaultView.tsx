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
    if (!str) return '—';
    if (isUnmasked) return str;
    if (str.length <= 4) return '••••';
    const last4 = str.slice(-4);
    return `•••• •••• ${last4}`;
  };

  const handleOpenAdd = (defaultType: DocumentType = 'aadhaar') => {
    setEditingDocId(null);
    setDocType(defaultType);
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

  const handleDirectQuickUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
      const newDoc: DocumentItem = {
        id: `doc-${Date.now()}`,
        type: 'other',
        customTitle: cleanTitle,
        docNumber: `FILE-${Date.now().toString().slice(-6)}`,
        holderName: currentProfile.name,
        notes: `Uploaded file: ${file.name} (${Math.round(file.size / 1024)} KB)`,
        fileData: base64,
        fileName: file.name,
        updatedAt: new Date().toISOString(),
        isMasked: false,
      };
      onUpdateDocuments([...documents, newDoc]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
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

  const handleFileUploadInModal = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFileData(reader.result as string);
      setFileName(file.name);
      if (!customTitle) {
        setCustomTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      if (!docNumber) {
        setDocNumber(`DOC-${Date.now().toString().slice(-6)}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadFile = (doc: DocumentItem) => {
    if (!doc.fileData) return;
    const a = document.createElement('a');
    a.href = doc.fileData;
    a.download = doc.fileName || `${doc.customTitle || doc.type}.bin`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveNumber = docNumber.trim() || (fileName ? `DOC-${Date.now().toString().slice(-6)}` : 'N/A');

    const newDoc: DocumentItem = {
      id: editingDocId || `doc-${Date.now()}`,
      type: docType,
      customTitle: customTitle.trim() || undefined,
      docNumber: effectiveNumber,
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
        return { icon: FileText, color: 'from-slate-600 to-slate-800', name: 'Document / File' };
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#18183A] dark:text-white flex items-center gap-2">
              <span>Document Vault</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A592FF] tabular-nums">
                {documents.length} {documents.length === 1 ? 'Document' : 'Documents'}
              </span>
            </h2>
            <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-0.5">
              Securely upload, store, and download IDs, PDFs, scans, receipts, and important documents.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {/* Quick Direct File Upload */}
          <label className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#EFEAFF] dark:bg-slate-800 hover:bg-[#E2DAFF] dark:hover:bg-slate-700 text-[#6D4AFF] dark:text-slate-200 text-xs font-bold cursor-pointer active:scale-95 transition-all">
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
            <input
              type="file"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
              onChange={handleDirectQuickUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() => handleOpenAdd('aadhaar')}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add ID / Record</span>
          </button>
        </div>
      </div>

      {/* Security Privacy Notice */}
      <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-[#1B1D2C]/80 border border-[#ECE8F6] dark:border-slate-800 flex items-center justify-between text-xs text-[#6E7187] dark:text-slate-400">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            <strong className="text-[#18183A] dark:text-white">Encrypted Storage:</strong> Uploaded documents and identification numbers are stored offline on your device and can be downloaded anytime.
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#8E92A8] hidden sm:inline">
          Account: {currentProfile.name}
        </span>
      </div>

      {/* Documents Cards Grid */}
      {documents.length === 0 ? (
        <div className="text-center py-12 px-4 bg-white dark:bg-[#1B1D2C] rounded-3xl border border-[#ECE8F6] dark:border-slate-800 allspace-card">
          <div className="w-12 h-12 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center mx-auto mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-[#18183A] dark:text-white">
            Your Document Vault is empty
          </h3>
          <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Upload PDFs, scans, receipts, or store Aadhaar, PAN, and Passport records for instant offline retrieval.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <label className="px-4 py-2 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 inline mr-1.5" />
              Upload Document
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                onChange={handleDirectQuickUpload}
                className="hidden"
              />
            </label>
            <button
              onClick={() => handleOpenAdd('aadhaar')}
              className="px-4 py-2 rounded-2xl bg-[#EFEAFF] dark:bg-slate-800 text-[#6D4AFF] dark:text-slate-200 text-xs font-bold cursor-pointer"
            >
              + Add ID Card
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {documents.map((doc) => {
            const meta = getDocTypeIcon(doc.type);
            const Icon = meta.icon;
            const isUnmasked = !!unmaskedMap[doc.id];
            const isCopied = copiedId === doc.id;

            return (
              <div
                key={doc.id}
                className="relative rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 p-4 allspace-card hover:border-[#6D4AFF]/40 transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Top gradient accent line */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${meta.color}`} />

                <div>
                  {/* Card Top Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-xl bg-gradient-to-tr ${meta.color} text-white flex items-center justify-center shadow-2xs shrink-0`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                          {doc.customTitle || meta.name}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-medium truncate">
                          {doc.holderName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {doc.fileData && (
                        <button
                          onClick={() => handleDownloadFile(doc)}
                          className="p-1 rounded-md text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                          title={`Download ${doc.fileName || 'document'}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenEdit(doc)}
                        className="p-1 rounded-md text-slate-400 hover:text-[#6D4AFF] hover:bg-[#F7F5FC] dark:hover:bg-slate-800 transition-colors"
                        title="Edit Document"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Document Number / File Info Box */}
                  <div className="mt-2.5 p-2.5 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800/80 border border-[#ECE8F6] dark:border-slate-700/80 flex items-center justify-between gap-1.5">
                    <div className="text-xs sm:text-sm font-bold text-[#18183A] dark:text-slate-100 tracking-wide select-all truncate tabular-nums">
                      {formatMasked(doc.docNumber, isUnmasked)}
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {/* Mask / Unmask toggle */}
                      {doc.docNumber && doc.docNumber !== 'N/A' && (
                        <button
                          onClick={() => toggleMask(doc.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-[#18183A] dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors"
                          title={isUnmasked ? 'Mask Number' : 'Reveal Number'}
                        >
                          {isUnmasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}

                      {/* Copy to Clipboard */}
                      {doc.docNumber && doc.docNumber !== 'N/A' && (
                        <button
                          onClick={() => handleCopy(doc.docNumber, doc.id)}
                          className={`p-1 rounded-md flex items-center gap-1 text-[11px] font-bold transition-all ${
                            isCopied
                              ? 'bg-emerald-500 text-white shadow-xs'
                              : 'text-slate-500 hover:text-[#6D4AFF] hover:bg-white dark:hover:bg-slate-700'
                          }`}
                          title="Copy Document Number"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Notes / Details */}
                  {doc.notes && (
                    <p className="mt-2 text-[11px] text-[#6E7187] dark:text-slate-400 line-clamp-1">
                      {doc.notes}
                    </p>
                  )}

                  {/* Dates & Attachment Action Buttons */}
                  <div className="mt-2 flex items-center gap-1.5 flex-wrap text-[10px]">
                    {doc.expiryDate && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <Calendar className="w-2.5 h-2.5" />
                        Exp: {doc.expiryDate}
                      </span>
                    )}

                    {doc.fileData ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A592FF] font-bold border border-[#E0D7FF] dark:border-[#6D4AFF]/30 hover:bg-[#E2DAFF] transition-colors"
                        >
                          <Eye className="w-2.5 h-2.5" />
                          <span>Preview</span>
                        </button>

                        <button
                          onClick={() => handleDownloadFile(doc)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          <Download className="w-2.5 h-2.5" />
                          <span>Get</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">No file</span>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[9px] text-slate-400 flex items-center justify-between">
                  <span>{doc.type.toUpperCase()}</span>
                  <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Document Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-[#F0ECF9] dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#18183A] dark:text-white">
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
              {/* File Attachment Upload Box */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                  Upload Document / Scan
                </label>
                <div className="p-4 border-2 border-dashed border-[#DCD6F0] dark:border-slate-700 rounded-2xl flex items-center justify-between gap-3 bg-[#F7F5FC] dark:bg-slate-800/30">
                  <div className="text-xs text-[#6E7187] truncate">
                    {fileName ? (
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> {fileName}
                      </span>
                    ) : (
                      'PDF, image, scan, receipt, or agreement'
                    )}
                  </div>
                  <label className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold cursor-pointer shrink-0 shadow-xs">
                    <Upload className="w-3.5 h-3.5 inline mr-1" />
                    Choose File
                    <input
                      type="file"
                      accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                      onChange={handleFileUploadInModal}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                    Document Type
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as DocumentType)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-semibold border border-[#ECE8F6] dark:border-slate-700"
                  >
                    <option value="aadhaar">Aadhaar Card</option>
                    <option value="pan">PAN Card</option>
                    <option value="driving_license">Driving License</option>
                    <option value="passport">Passport</option>
                    <option value="other">General Document / File</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                    Document Title
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g. Tax Statement 2026"
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-semibold border border-[#ECE8F6] dark:border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                  Document / ID Number (Optional)
                </label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  placeholder="e.g. 1234-5678-9012 or Invoice #1042"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 text-sm font-semibold border border-[#ECE8F6] dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                  Holder / Issuer Name
                </label>
                <input
                  type="text"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="Name as printed on document"
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-semibold border border-[#ECE8F6] dark:border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 text-xs border border-[#ECE8F6] dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 text-xs border border-[#ECE8F6] dark:border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E92A8] mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional remarks or notes..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 text-xs border border-[#ECE8F6] dark:border-slate-700 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6E7187] hover:bg-[#F7F5FC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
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
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-[#F0ECF9] dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#18183A] dark:text-white">
                  {previewDoc.customTitle || previewDoc.type.toUpperCase()}
                </h3>
                <p className="text-xs text-[#8E92A8]">{previewDoc.fileName}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadFile(previewDoc)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                  title="Download File"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex items-center justify-center bg-[#F7F5FC] dark:bg-slate-950/40">
              {previewDoc.fileData.startsWith('data:image/') ? (
                <img
                  src={previewDoc.fileData}
                  alt={previewDoc.fileName || 'Document scan'}
                  className="max-h-[60vh] rounded-2xl object-contain shadow-md"
                />
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs text-[#18183A] dark:text-slate-300 font-semibold">
                    {previewDoc.fileName || 'Document File Ready'}
                  </p>
                  <button
                    onClick={() => handleDownloadFile(previewDoc)}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#6D4AFF] text-white text-xs font-bold shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download File
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

