'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import FileUpload from '@/components/FileUpload';
import { Syllabus } from '@/types';

export default function SyllabiPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" text="טוען..." /></div>}>
      <SyllabiContent />
    </Suspense>
  );
}

function SyllabiContent() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const showNew = searchParams.get('new') === 'true';

  const [syllabi, setSyllabi] = useState<Syllabus[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(showNew);
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    file: null as File | null,
  });
  const [uploadResult, setUploadResult] = useState<{
    topics: string[];
    keywords: string[];
    articlesFound: number;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchSyllabi();
    }
  }, [user]);

  const fetchSyllabi = async () => {
    try {
      const response = await fetch('/api/syllabi');
      const data = await response.json();
      setSyllabi(data.syllabi || []);
    } catch (error) {
      console.error('Failed to fetch syllabi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.file || !uploadForm.title) return;

    setUploading(true);
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append('file', uploadForm.file);
      formData.append('title', uploadForm.title);
      if (uploadForm.description) {
        formData.append('description', uploadForm.description);
      }

      const response = await fetch('/api/syllabi', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'שגיאה בהעלאת הסילבוס');
      }

      setUploadResult({
        topics: data.analyzedTopics || [],
        keywords: data.analyzedKeywords || [],
        articlesFound: data.foundArticles || 0,
      });

      fetchSyllabi();

      // Close modal after showing results
      setTimeout(() => {
        setShowUploadModal(false);
        setUploadForm({ title: '', description: '', file: null });
        setUploadResult(null);
        router.push(`/syllabi/${data.syllabus.id}`);
      }, 3000);
    } catch (error) {
      console.error('Upload error:', error);
      alert(error instanceof Error ? error.message : 'שגיאה בהעלאה');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק את הסילבוס?')) return;

    try {
      const response = await fetch(`/api/syllabi/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSyllabi((prev) => prev.filter((s) => s.id !== id));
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
            <h1 className="text-2xl font-bold text-gray-900">סילבוסים</h1>
            <p className="text-gray-600">נהל את הסילבוסים שלך וקבל המלצות למאמרים</p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            העלה סילבוס
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="טוען סילבוסים..." />
          </div>
        ) : syllabi.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {syllabi.map((syllabus) => {
              const topics = JSON.parse(syllabus.topics || '[]');
              const articlesCount = syllabus.articles?.length || 0;

              return (
                <div key={syllabus.id} className="card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <Link href={`/syllabi/${syllabus.id}`} className="flex-1">
                      <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
                        {syllabus.title}
                      </h3>
                    </Link>
                    <button
                      onClick={() => handleDelete(syllabus.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  {syllabus.description && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                      {syllabus.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1 mb-3">
                    {topics.slice(0, 3).map((topic: string, i: number) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 text-xs bg-blue-50 text-blue-700 rounded-full"
                      >
                        {topic}
                      </span>
                    ))}
                    {topics.length > 3 && (
                      <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">
                        +{topics.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{articlesCount} מאמרים</span>
                    <span>{new Date(syllabus.createdAt).toLocaleDateString('he-IL')}</span>
                  </div>

                  {syllabus.studyPlan ? (
                    <Link
                      href={`/study-plans/${syllabus.studyPlan.id}`}
                      className="mt-3 block text-center text-sm text-purple-600 hover:text-purple-700 hover:underline"
                    >
                      צפה בתוכנית לימודים
                    </Link>
                  ) : (
                    <Link
                      href={`/syllabi/${syllabus.id}?createPlan=true`}
                      className="mt-3 block text-center text-sm text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      צור תוכנית לימודים
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">אין סילבוסים עדיין</h3>
            <p className="text-gray-500 mb-4">התחל בהעלאת הסילבוס הראשון שלך</p>
            <button onClick={() => setShowUploadModal(true)} className="btn-primary">
              העלה סילבוס
            </button>
          </div>
        )}
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">העלאת סילבוס</h2>
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setUploadResult(null);
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {uploadResult ? (
                <div className="text-center py-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">הסילבוס הועלה בהצלחה!</h3>
                  <p className="text-gray-600 mb-4">
                    זוהו {uploadResult.topics.length} נושאים ונמצאו {uploadResult.articlesFound} מאמרים רלוונטיים
                  </p>
                  <div className="flex flex-wrap gap-1 justify-center">
                    {uploadResult.topics.slice(0, 5).map((topic, i) => (
                      <span key={i} className="px-2 py-1 text-sm bg-blue-50 text-blue-700 rounded-full">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUpload} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      כותרת הסילבוס *
                    </label>
                    <input
                      type="text"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, title: e.target.value }))}
                      className="input-field"
                      placeholder="למשל: מבוא למדעי המחשב"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      תיאור (אופציונלי)
                    </label>
                    <textarea
                      value={uploadForm.description}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, description: e.target.value }))}
                      className="input-field resize-none"
                      rows={3}
                      placeholder="תיאור קצר של הקורס..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      קובץ סילבוס *
                    </label>
                    <FileUpload
                      onFileSelect={(file) => setUploadForm((prev) => ({ ...prev, file }))}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="btn-secondary flex-1"
                    >
                      ביטול
                    </button>
                    <button
                      type="submit"
                      disabled={uploading || !uploadForm.file || !uploadForm.title}
                      className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploading ? (
                        <span className="flex items-center justify-center gap-2">
                          <LoadingSpinner size="sm" />
                          מנתח...
                        </span>
                      ) : (
                        'העלה ונתח'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
