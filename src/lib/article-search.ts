export interface SearchedArticle {
  title: string;
  authors: string[];
  abstract: string | null;
  url: string;
  doi: string | null;
  source: string;
  publishedAt: Date | null;
  relevanceScore: number;
}

interface SemanticScholarPaper {
  paperId: string;
  title: string;
  abstract: string | null;
  authors: { name: string }[];
  url: string;
  year: number | null;
  externalIds?: {
    DOI?: string;
  };
}

interface CrossRefWork {
  DOI: string;
  title: string[];
  author?: { given?: string; family?: string }[];
  abstract?: string;
  URL: string;
  published?: {
    'date-parts'?: [[number, number?, number?]];
  };
}

// Search Semantic Scholar API
export async function searchSemanticScholar(query: string, limit: number = 10): Promise<SearchedArticle[]> {
  try {
    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(
      `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodedQuery}&limit=${limit}&fields=paperId,title,abstract,authors,url,year,externalIds`,
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      console.error('Semantic Scholar API error:', response.status);
      return [];
    }

    const data = await response.json();
    const papers: SemanticScholarPaper[] = data.data || [];

    return papers.map((paper, index) => ({
      title: paper.title,
      authors: paper.authors.map(a => a.name),
      abstract: paper.abstract,
      url: paper.url || `https://www.semanticscholar.org/paper/${paper.paperId}`,
      doi: paper.externalIds?.DOI || null,
      source: 'Semantic Scholar',
      publishedAt: paper.year ? new Date(paper.year, 0, 1) : null,
      relevanceScore: 1 - (index / papers.length), // Higher rank = higher relevance
    }));
  } catch (error) {
    console.error('Semantic Scholar search error:', error);
    return [];
  }
}

// Search CrossRef API
export async function searchCrossRef(query: string, limit: number = 10): Promise<SearchedArticle[]> {
  try {
    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(
      `https://api.crossref.org/works?query=${encodedQuery}&rows=${limit}&select=DOI,title,author,abstract,URL,published`,
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'StudentLearningPlatform/1.0 (mailto:admin@example.com)',
        },
      }
    );

    if (!response.ok) {
      console.error('CrossRef API error:', response.status);
      return [];
    }

    const data = await response.json();
    const works: CrossRefWork[] = data.message?.items || [];

    return works.map((work, index) => {
      let publishedAt: Date | null = null;
      if (work.published?.['date-parts']?.[0]) {
        const [year, month = 1, day = 1] = work.published['date-parts'][0];
        publishedAt = new Date(year, month - 1, day);
      }

      return {
        title: work.title?.[0] || 'Untitled',
        authors: work.author?.map(a => `${a.given || ''} ${a.family || ''}`.trim()) || [],
        abstract: work.abstract || null,
        url: work.URL || `https://doi.org/${work.DOI}`,
        doi: work.DOI,
        source: 'CrossRef',
        publishedAt,
        relevanceScore: 1 - (index / works.length),
      };
    });
  } catch (error) {
    console.error('CrossRef search error:', error);
    return [];
  }
}

// Combined search from multiple sources
export async function searchArticles(
  queries: string[],
  limitPerSource: number = 5
): Promise<SearchedArticle[]> {
  const allArticles: SearchedArticle[] = [];
  const seenDOIs = new Set<string>();
  const seenTitles = new Set<string>();

  for (const query of queries) {
    // Search both sources in parallel
    const [semanticResults, crossRefResults] = await Promise.all([
      searchSemanticScholar(query, limitPerSource),
      searchCrossRef(query, limitPerSource),
    ]);

    // Add results, avoiding duplicates
    for (const article of [...semanticResults, ...crossRefResults]) {
      const titleLower = article.title.toLowerCase();
      const isDuplicate =
        (article.doi && seenDOIs.has(article.doi)) ||
        seenTitles.has(titleLower);

      if (!isDuplicate) {
        if (article.doi) seenDOIs.add(article.doi);
        seenTitles.add(titleLower);
        allArticles.push(article);
      }
    }
  }

  // Sort by relevance score
  allArticles.sort((a, b) => b.relevanceScore - a.relevanceScore);

  return allArticles;
}

// Calculate relevance between an article and syllabus topics/keywords
export function calculateRelevance(
  article: SearchedArticle,
  topics: string[],
  keywords: string[]
): { score: number; matchedTopics: string[] } {
  const articleText = `${article.title} ${article.abstract || ''}`.toLowerCase();
  const matchedTopics: string[] = [];
  let score = 0;

  // Check topic matches (higher weight)
  for (const topic of topics) {
    if (articleText.includes(topic.toLowerCase())) {
      matchedTopics.push(topic);
      score += 0.15;
    }
  }

  // Check keyword matches (lower weight)
  for (const keyword of keywords) {
    if (articleText.includes(keyword.toLowerCase())) {
      score += 0.05;
    }
  }

  // Cap at 1.0
  score = Math.min(score, 1.0);

  // Boost based on original search relevance
  score = score * 0.7 + article.relevanceScore * 0.3;

  return { score, matchedTopics };
}
