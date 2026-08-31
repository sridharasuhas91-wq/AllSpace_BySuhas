import React, { useState } from 'react';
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
} from 'lucide-react';
import { Category, Task } from '../types';

interface CategoriesViewProps {
  categories: Category[];
  tasks: Task[];
  onAddCategory: (category: Omit<Category, 'id'>) => void;
  onUpdateCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onFilterByCategory: (categoryId: string) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  tasks,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onFilterByCategory,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [color, setColor] = useState('#3D75DE');
  const [icon, setIcon] = useState('Briefcase');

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

  const handleStartAdd = () => {
    setName('');
    setColor('#3D75DE');
    setIcon('Tag');
    setEditingCategoryId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (cat: Category) => {
    setName(cat.name);
    setColor(cat.color);
    setIcon(cat.icon || 'Tag');
    setEditingCategoryId(cat.id);
    setIsAdding(false);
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
    } else {
      onAddCategory({
        name: name.trim(),
        color,
        icon,
      });
      setIsAdding(false);
    }
    setName('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-[#3D75DE]" />
            <span>Category Manager</span>
            <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400">
              {categories.length}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Organize personal projects, work streams, and goals with custom badges.
          </p>
        </div>

        {!isAdding && !editingCategoryId && (
          <button
            onClick={handleStartAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs sm:text-sm font-bold shadow-xs active:scale-95 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Category</span>
          </button>
        )}
      </div>

      {/* Inline Create / Edit Category Card */}
      {(isAdding || editingCategoryId) && (
        <form
          onSubmit={handleSave}
          className="p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-[#3D75DE]/50 shadow-md space-y-4 animate-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {editingCategoryId ? 'Edit Category' : 'Create New Category'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingCategoryId(null);
              }}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Category Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Side Project, Fitness, Finance"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Choose Color
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {presetColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{ backgroundColor: c }}
                  >
                    {color === c && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingCategoryId(null);
              }}
              className="px-3 py-1.5 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-4 py-1.5 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
            >
              {editingCategoryId ? 'Save Category' : 'Add Category'}
            </button>
          </div>
        </form>
      )}

      {/* Category Cards Grid (Halved Card Size & 4-Column Responsive Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {categories.map((cat) => {
          const catTasks = tasks.filter((t) => t.categoryId === cat.id);
          const pendingCount = catTasks.filter((t) => t.status === 'pending').length;
          const completedCount = catTasks.filter((t) => t.status === 'completed').length;

          return (
            <div
              key={cat.id}
              className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-sm hover:border-[#3D75DE]/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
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
                      className="p-1 rounded-md text-slate-400 hover:text-[#3D75DE] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Edit Category"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onDeleteCategory(cat.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Progress Mini Bar */}
                <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1">
                  <span>{pendingCount} pend</span>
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
                className="mt-2.5 w-full py-1 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 text-center transition-colors"
              >
                View Tasks &rarr;
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
