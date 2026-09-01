import React, { useState, useEffect } from 'react';
import {
  FolderOpen,
  Plus,
  Edit2,
  Trash2,
  Tag,
  Check,
  Briefcase,
  User,
  Flame,
  Heart,
  CreditCard,
  BookOpen,
  ShoppingBag,
  Code,
  Zap,
  Layers,
  Settings,
} from 'lucide-react';
import { Category, Task, CategoriesViewMode } from '../types';

interface CategoriesViewProps {
  categories: Category[];
  tasks: Task[];
  initialMode?: CategoriesViewMode;
  onAddCategory: (category: Omit<Category, 'id'>) => void;
  onUpdateCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onFilterByCategory: (categoryId: string) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  tasks,
  initialMode = 'all',
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onFilterByCategory,
}) => {
  const [activeTab, setActiveTab] = useState<CategoriesViewMode>(initialMode);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [color, setColor] = useState('#3D75DE');
  const [icon, setIcon] = useState('Briefcase');
  const [createdBanner, setCreatedBanner] = useState(false);

  useEffect(() => {
    if (initialMode) {
      setActiveTab(initialMode);
    }
  }, [initialMode]);

  const presetColors = [
    '#3D75DE', // Primary Brand Blue
    '#10B981', // Emerald
    '#EF4444', // Red
    '#F59E0B', // Amber
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#64748B', // Slate
  ];

  const handleStartEdit = (cat: Category) => {
    setName(cat.name);
    setColor(cat.color);
    setIcon(cat.icon || 'Tag');
    setEditingCategoryId(cat.id);
    setActiveTab('manage');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCategoryId) {
      onUpdateCategory({
        id: editingCategoryId,
        name: name.trim(),
        color,
        icon,
      });
      setEditingCategoryId(null);
      setCreatedBanner(true);
      setTimeout(() => setCreatedBanner(false), 2500);
    } else {
      onAddCategory({
        name: name.trim(),
        color,
        icon,
      });
      setName('');
      setCreatedBanner(true);
      setTimeout(() => setCreatedBanner(false), 2500);
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Header with Sub-tabs: All Categories | Create Category | Manage Categories */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] flex items-center justify-center font-bold">
            <FolderOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Categories</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400">
                {categories.length}
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Organize your tasks, goals, and streams with custom colored tags.
            </p>
          </div>
        </div>

        {/* 3 Sub-View Navigation Tabs */}
        <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setEditingCategoryId(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            All Categories
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('create');
              setEditingCategoryId(null);
              setName('');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === 'create'
                ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Plus className="w-3 h-3 stroke-[2.5]" />
            <span>Create</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === 'manage'
                ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Settings className="w-3 h-3" />
            <span>Manage</span>
          </button>
        </div>
      </div>

      {createdBanner && (
        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in zoom-in-95">
          <Check className="w-3.5 h-3.5" />
          <span>Category saved successfully!</span>
        </div>
      )}

      {/* Mode 1: Create Category Tab / Inline Form */}
      {activeTab === 'create' && (
        <form
          onSubmit={handleSave}
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 animate-in fade-in"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-[#3D75DE]" />
              <span>Create New Category</span>
            </h3>
            <span className="text-[10px] text-slate-400">Custom label and color</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Category Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Side Hustle, Personal Finance, Study"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#3D75DE]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Accent Color
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {presetColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-2xs"
                    style={{ backgroundColor: c }}
                  >
                    {color === c && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Preview of Badge */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 font-medium">Badge Preview:</span>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-2xs" style={{ backgroundColor: color }}>
                <Tag className="w-3 h-3" />
                <span>{name.trim() || 'New Category'}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="px-4 py-1.5 rounded-xl bg-[#3D75DE] hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              Save Category
            </button>
          </div>
        </form>
      )}

      {/* Mode 2: Manage Categories Tab */}
      {activeTab === 'manage' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-[#3D75DE]" />
              <span>Manage & Edit Categories</span>
            </h3>
            <span className="text-[10px] text-slate-400">Rename, change colors, or remove</span>
          </div>

          {editingCategoryId && (
            <form onSubmit={handleSave} className="p-3.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900 dark:text-blue-200">Editing Category</span>
                <button
                  type="button"
                  onClick={() => setEditingCategoryId(null)}
                  className="text-[11px] text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#3D75DE]"
                />
                <div className="flex items-center gap-2">
                  {presetColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className="w-6 h-6 rounded-full flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-2xs"
                      style={{ backgroundColor: c }}
                    >
                      {color === c && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                    </button>
                  ))}
                  <button
                    type="submit"
                    className="ml-auto px-3 py-1.5 rounded-lg bg-[#3D75DE] text-white text-xs font-bold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {categories.map((cat) => {
              const catTasks = tasks.filter((t) => t.categoryId === cat.id);
              return (
                <div key={cat.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {cat.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      ({catTasks.length} {catTasks.length === 1 ? 'task' : 'tasks'})
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(cat)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#3D75DE] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {!cat.isDefault && (
                      <button
                        type="button"
                        onClick={() => onDeleteCategory(cat.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 3: All Categories Overview Grid */}
      {activeTab === 'all' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {categories.map((cat) => {
            const catTasks = tasks.filter((t) => t.categoryId === cat.id);
            const pendingCount = catTasks.filter((t) => t.status === 'pending').length;
            const completedCount = catTasks.filter((t) => t.status === 'completed').length;

            return (
              <div
                key={cat.id}
                className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-[#3D75DE]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-white font-bold shrink-0 shadow-2xs"
                        style={{ backgroundColor: cat.color }}
                      >
                        <Tag className="w-3 h-3" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {cat.name}
                        </h3>
                        <p className="text-[10px] text-slate-400">
                          {catTasks.length} {catTasks.length === 1 ? 'task' : 'tasks'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        onClick={() => handleStartEdit(cat)}
                        className="p-1 rounded-md text-slate-400 hover:text-[#3D75DE] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Edit Category"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Mini Bar */}
                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1">
                    <span>{pendingCount} pending</span>
                    <span>{completedCount} done</span>
                  </div>
                  <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: cat.color,
                        width: `${catTasks.length > 0 ? (completedCount / catTasks.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => onFilterByCategory(cat.id)}
                  className="mt-2.5 w-full py-1 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 text-center transition-colors cursor-pointer"
                >
                  View Tasks &rarr;
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
