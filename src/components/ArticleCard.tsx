'use client';

import { Article } from '@/types';

interface ArticleCardProps {
  article: Article;
  relevance?: number;
  matchedTopics?: string[];
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export default function ArticleCard({
  article,
  relevance,
  matchedTopics,
  onDelete,
  showActions = true,
}: ArticleCardProps) {
  const authors = JSON.parse(article.authors || '[]');

  return (
    <div className="card-hover">
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                article.source === 'manual'
                  ? 'bg-purple-100 text-purple-700'
                  : article.source === 'Semantic Scholar'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {article.source === 'manual' ? 'נוסף ידנית' : article.source}
            </span>
            {relevance !== undefined && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700">
                רלוונטיות: {Math.round(relevance * 100)}%
              </span>
            )}
          </div>

          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
            {article.title}
          </h3>

          {authors.length > 0 && (
            <p className="text-sm text-gray-600 mb-2">
              {authors.slice(0, 3).join(', ')}
              {authors.length > 3 && ` ו-${authors.length - 3} נוספים`}
            </p>
          )}

          {article.abstract && (
            <p className="text-sm text-gray-500 line-clamp-3 mb-3">
              {article.abstract}
            </p>
          )}

          {matchedTopics && matchedTopics.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {matchedTopics.map((topic, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
              קרא מאמר
            </a>
            {article.doi && (
              <span className="text-xs text-gray-400">
                DOI: {article.doi}
              </span>
            )}
          </div>
        </div>

        {showActions && onDelete && (
          <button
            onClick={() => onDelete(article.id)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="מחק מאמר"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
