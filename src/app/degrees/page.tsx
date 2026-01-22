'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { DegreeProgram } from '@/types';

export default function DegreesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" text="טוען..." /></div>}>
      <DegreesContent />
    </Suspense>
  );
}

const FIELDS = [
  'מדעי המחשב',
  'מתמטיקה',
  'פיזיקה',
  'ביולוגיה',
  'כימיה',
  'פסיכולוגיה',
  'כלכלה',
  'ספרות',
  'היסטוריה',
  'משפטים',
  'אחר',
];

const LEVELS = [
  'תואר ראשון',
  'תואר שני',
  'תואר שלישי',
];

function DegreesContent() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const showNew = searchParams.get('new') === 'true';

  const [degrees, setDegrees] = useState<DegreeProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(showNew);
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    description: '',
    field: FIELDS[0],
    level: LEVELS[0],
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchDegrees();
    }
  }, [user]);

  const fetchDegrees = async () => {
    try {
      const response = await fetch('/api/degrees');
      const data = await response.json();
      setDegrees(data.degreePrograms || []);
    } catch (error) {
      console.error('Failed to fetch degrees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDegree = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);

    try {
      const response = await fetch('/api/degrees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'שגיאה ביצירת התואר');
      }

      setShowAddModal(false);
      setAddForm({ name: '', description: '', field: FIELDS[0], level: LEVELS[0] });
      fetchDegrees();
    } catch (error) {
      console.error('Add degree error:', error);
      alert(error instanceof Error ? error.message : 'שגיאה');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק את התואר?')) return;

    try {
      const response = await fetch(`/api/degrees/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDegrees((prev) => prev.filter((d) => d.id !== id));
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">תוארים</h1>
            <p className="text-gray-600">נהל את תוכניות התואר שלך</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            צור תואר חדש
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="טוען תוארים..." />
          </div>
        ) : degrees.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {degrees.map((degree) => (
              <div key={degree.id} className="card-hover">
                <div className="flex items-start justify-between mb-3">
                  <Link href={`/degrees/${degree.id}`} className="flex-1">
                    <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                      {degree.name}
                    </h3>
                  </Link>
                  <button
                    onClick={() => handleDelete(degree.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {degree.description && (
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                    {degree.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="px-2 py-0.5 text-xs bg-orange-50 text-orange-700 rounded-full">
                    {degree.field}
                  </span>
                  <span className="px-2 py-0.5 text-xs bg-purple-50 text-purple-700 rounded-full">
                    {degree.level}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{degree.syllabi?.length || 0} סילבוסים</span>
                  <span>{new Date(degree.createdAt).toLocaleDateString('he-IL')}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">אין תוארים עדיין</h3>
            <p className="text-gray-500 mb-4">צור תואר חדש לארגון הסילבוסים שלך</p>
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              צור תואר חדש
            </button>
          </div>
        )}
      </main>

      {/* Add Degree Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">יצירת תואר חדש</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleAddDegree} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    שם התואר *
                  </label>
                  <input
                    type="text"
                    value={addForm.name}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    placeholder="למשל: תואר ראשון במדעי המחשב"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    תחום לימוד *
                  </label>
                  <select
                    value={addForm.field}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, field: e.target.value }))}
                    className="input-field"
                    required
                  >
                    {FIELDS.map((field) => (
                      <option key={field} value={field}>{field}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    רמת התואר *
                  </label>
                  <select
                    value={addForm.level}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, level: e.target.value }))}
                    className="input-field"
                    required
                  >
                    {LEVELS.map((level) => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    תיאור (אופציונלי)
                  </label>
                  <textarea
                    value={addForm.description}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="input-field resize-none"
                    rows={3}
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
                    {adding ? 'יוצר...' : 'צור תואר'}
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
