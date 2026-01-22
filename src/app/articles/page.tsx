'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import ArticleCard from '@/components/ArticleCard';
import { Article } from '@/types';

function ArticlesContent() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const showNew = searchParams.get('new') === 'true';

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'manual' | 'auto'>('all');
  const [showAddModal, setShowAddModal] = useState(showNew);
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState({
    title: '',
    authors: '',
    abstract: '',
    url: '',
    doi: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchArticles();
    }
  }, [user]);

  const fetchArticles = async () => {
    try {
      const response = await fetch('/api/articles');
      const data = await response.json();
      setArticles(data.articles || []);
    } catch (error) {
      console.error('Failed to fetch articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);

    try {
      const authorsArray = addForm.authors
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      const response = await fetch('/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...addForm,
          authors: authorsArray,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'שגיאה בהוספת המאמר');
      }

      setShowAddModal(false);
      setAddForm({ title: '', authors: '', abstract: '', url: '', doi: '' });
      fetchArticles();
    } catch (error) {
      console.error('Add article error:', error);
      alert(error instanceof Error ? error.message : 'שגיאה');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק את המאמר?')) return;

    try {
      const response = await fetch(`/api/articles/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setArticles((prev) => prev.filter((a) => a.id !== id));
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const filteredArticles = articles.filter((article) => {
    if (filter === 'manual') return article.isManual;
    if (filter === 'auto') return !article.isManual;
    return true;
  });

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="טוען..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={logout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">מאמרים</h1>
            <p className="text-gray-600">כל המאמרים שנמצאו או נוספו ידנית</p>
          </div>
          <div className="flex gap-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              className="input-field w-auto"
            >
              <option value="all">כל המאמרים</option>
              <option value="manual">נוספו ידנית</option>
              <option value="auto">נמצאו אוטומטית</option>
            </select>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              הוסף מאמר
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="טוען מאמרים..." />
          </div>
        ) : filteredArticles.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredArticles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onDelete={handleDeleteArticle}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'all' ? 'אין מאמרים עדיין' : 'אין מאמרים בקטגוריה זו'}
            </h3>
            <p className="text-gray-500 mb-4">
              {filter === 'all'
                ? 'העלה סילבוס כדי למצוא מאמרים אוטומטית או הוסף מאמר ידנית'
                : filter === 'manual'
                ? 'לא הוספת מאמרים ידנית עדיין'
                : 'העלה סילבוס כדי למצוא מאמרים'}
            </p>
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              הוסף מאמר ידנית
            </button>
          </div>
        )}
      </main>

      {/* Add Article Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">הוספת מאמר</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleAddArticle} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    כותרת המאמר *
                  </label>
                  <input
                    type="text"
                    value={addForm.title}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, title: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    מחברים (מופרדים בפסיק)
                  </label>
                  <input
                    type="text"
                    value={addForm.authors}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, authors: e.target.value }))}
                    className="input-field"
                    placeholder="ישראל ישראלי, John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    קישור למאמר *
                  </label>
                  <input
                    type="url"
                    value={addForm.url}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, url: e.target.value }))}
                    className="input-field"
                    placeholder="https://..."
                    required
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    DOI (אופציונלי)
                  </label>
                  <input
                    type="text"
                    value={addForm.doi}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, doi: e.target.value }))}
                    className="input-field"
                    placeholder="10.xxxx/xxxxx"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    תקציר (אופציונלי)
                  </label>
                  <textarea
                    value={addForm.abstract}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, abstract: e.target.value }))}
                    className="input-field resize-none"
                    rows={4}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn-secondary flex-1"
                  >
                    ביטול
                  </button>
                  <button
                    type="submit"
                    disabled={adding}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {adding ? 'מוסיף...' : 'הוסף מאמר'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ArticlesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" text="טוען..." /></div>}>
      <ArticlesContent />
    </Suspense>
  );
}
