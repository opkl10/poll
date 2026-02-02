'use client';

import { useEffect, useState, use, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import ArticleCard from '@/components/ArticleCard';
import { Syllabus } from '@/types';

export default function SyllabusDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" text="טוען..." /></div>}>
      <SyllabusDetailContent id={id} />
    </Suspense>
  );
}

function SyllabusDetailContent({ id }: { id: string }) {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const showCreatePlan = searchParams.get('createPlan') === 'true';

  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPlanModal, setShowPlanModal] = useState(showCreatePlan);
  const [creatingPlan, setCreatingPlan] = useState(false);
  const [planForm, setPlanForm] = useState({
    title: '',
    description: '',
    weeksDuration: 12,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && id) {
      fetchSyllabus();
    }
  }, [user, id]);

  const fetchSyllabus = async () => {
    try {
      const response = await fetch(`/api/syllabi/${id}`);
      if (!response.ok) {
        router.push('/syllabi');
        return;
      }
      const data = await response.json();
      setSyllabus(data.syllabus);
      setPlanForm((prev) => ({
        ...prev,
        title: `תוכנית לימודים - ${data.syllabus.title}`,
      }));
    } catch (error) {
      console.error('Failed to fetch syllabus:', error);
      router.push('/syllabi');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudyPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingPlan(true);

    try {
      const response = await fetch('/api/study-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          syllabusId: id,
          ...planForm,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'שגיאה ביצירת תוכנית הלימודים');
      }

      router.push(`/study-plans/${data.studyPlan.id}`);
    } catch (error) {
      console.error('Create plan error:', error);
      alert(error instanceof Error ? error.message : 'שגיאה');
    } finally {
      setCreatingPlan(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="טוען..." />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar user={user} onLogout={logout} />
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" text="טוען סילבוס..." />
        </div>
      </div>
    );
  }

  if (!syllabus) {
    return null;
  }

  const topics = JSON.parse(syllabus.topics || '[]');
  const keywords = JSON.parse(syllabus.keywords || '[]');

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={logout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/syllabi" className="hover:text-blue-600">סילבוסים</Link>
          <span>/</span>
          <span className="text-gray-900">{syllabus.title}</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{syllabus.title}</h1>
            {syllabus.description && (
              <p className="text-gray-600">{syllabus.description}</p>
            )}
            <p className="text-sm text-gray-500 mt-2">
              הועלה בתאריך {new Date(syllabus.createdAt).toLocaleDateString('he-IL')}
            </p>
          </div>
          <div className="flex gap-3">
            {syllabus.studyPlan ? (
              <Link href={`/study-plans/${syllabus.studyPlan.id}`} className="btn-primary">
                צפה בתוכנית לימודים
              </Link>
            ) : (
              <button onClick={() => setShowPlanModal(true)} className="btn-primary">
                צור תוכנית לימודים
              </button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Topics */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">נושאים שזוהו</h2>
              {topics.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {topics.map((topic: string, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">לא זוהו נושאים</p>
              )}
            </div>

            {/* Articles */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  מאמרים רלוונטיים ({syllabus.articles?.length || 0})
                </h2>
              </div>
              {syllabus.articles && syllabus.articles.length > 0 ? (
                <div className="space-y-4">
                  {syllabus.articles.map((sa) => (
                    <ArticleCard
                      key={sa.id}
                      article={sa.article!}
                      relevance={sa.relevance}
                      matchedTopics={JSON.parse(sa.matchedTopics || '[]')}
                      showActions={false}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">לא נמצאו מאמרים רלוונטיים</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Keywords */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">מילות מפתח</h2>
              {keywords.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {keywords.slice(0, 20).map((keyword: string, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">לא זוהו מילות מפתח</p>
              )}
            </div>

            {/* File Info */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">פרטי הקובץ</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">שם הקובץ:</span>
                  <span className="text-gray-900 font-medium">{syllabus.fileName}</span>
                </div>
              </div>
            </div>

            {/* Study Plan Status */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">תוכנית לימודים</h2>
              {syllabus.studyPlan ? (
                <div>
                  <p className="text-green-600 font-medium mb-2">קיימת תוכנית לימודים</p>
                  <Link
                    href={`/study-plans/${syllabus.studyPlan.id}`}
                    className="btn-secondary w-full text-center"
                  >
                    צפה בתוכנית
                  </Link>
                </div>
              ) : (
                <div>
                  <p className="text-gray-500 mb-2">טרם נוצרה תוכנית לימודים</p>
                  <button
                    onClick={() => setShowPlanModal(true)}
                    className="btn-primary w-full"
                  >
                    צור תוכנית
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Create Plan Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">יצירת תוכנית לימודים</h2>
                <button
                  onClick={() => setShowPlanModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleCreateStudyPlan} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    כותרת התוכנית
                  </label>
                  <input
                    type="text"
                    value={planForm.title}
                    onChange={(e) => setPlanForm((prev) => ({ ...prev, title: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    תיאור (אופציונלי)
                  </label>
                  <textarea
                    value={planForm.description}
                    onChange={(e) => setPlanForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="input-field resize-none"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    משך התוכנית (שבועות)
                  </label>
                  <select
                    value={planForm.weeksDuration}
                    onChange={(e) => setPlanForm((prev) => ({ ...prev, weeksDuration: Number(e.target.value) }))}
                    className="input-field"
                  >
                    {[4, 8, 12, 14, 16].map((weeks) => (
                      <option key={weeks} value={weeks}>{weeks} שבועות</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPlanModal(false)}
                    className="btn-secondary flex-1"
                  >
                    ביטול
                  </button>
                  <button
                    type="submit"
                    disabled={creatingPlan}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {creatingPlan ? 'יוצר...' : 'צור תוכנית'}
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
