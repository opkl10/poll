interface AnalyzedSyllabus {
  content: string;
  topics: string[];
  keywords: string[];
}

// Common academic stop words in Hebrew and English
const stopWords = new Set([
  // English
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
  'that', 'this', 'these', 'those', 'it', 'its', 'they', 'them', 'their', 'we', 'our',
  'you', 'your', 'he', 'she', 'him', 'her', 'his', 'course', 'class', 'student', 'students',
  'week', 'lecture', 'reading', 'assignment', 'exam', 'grade', 'grading', 'required',
  // Hebrew
  'של', 'את', 'על', 'עם', 'או', 'גם', 'לא', 'כי', 'אם', 'הם', 'היא', 'הוא', 'זה', 'זו',
  'אלה', 'כל', 'יש', 'אין', 'מה', 'איך', 'למה', 'מי', 'איפה', 'מתי',
]);

// Academic field indicators
const fieldIndicators: Record<string, string[]> = {
  'Computer Science': ['algorithm', 'programming', 'software', 'data structure', 'database', 'network', 'machine learning', 'artificial intelligence', 'computer'],
  'Mathematics': ['theorem', 'proof', 'calculus', 'algebra', 'geometry', 'statistics', 'probability', 'equation'],
  'Physics': ['quantum', 'mechanics', 'thermodynamics', 'electromagnetic', 'particle', 'relativity', 'energy'],
  'Biology': ['cell', 'gene', 'protein', 'evolution', 'organism', 'molecular', 'ecology', 'biochemistry'],
  'Chemistry': ['molecule', 'reaction', 'compound', 'organic', 'inorganic', 'chemical', 'bond'],
  'Psychology': ['behavior', 'cognitive', 'developmental', 'social psychology', 'mental', 'perception'],
  'Economics': ['market', 'supply', 'demand', 'economic', 'finance', 'monetary', 'fiscal'],
  'Literature': ['narrative', 'poetry', 'literary', 'author', 'novel', 'analysis', 'criticism'],
};

export function extractTopics(text: string): string[] {
  const topics: string[] = [];
  const lines = text.split('\n');

  // Look for section headers (often in caps or with numbering)
  const headerPatterns = [
    /^(\d+\.?\s*)?([A-Z][A-Z\s]+)$/,  // ALL CAPS headers
    /^(\d+\.?\s*)?(Week|Topic|Unit|Module|Chapter|Section)\s*\d*:?\s*(.+)/i,
    /^(\d+\.?\s*)?([א-ת].+):?\s*$/,  // Hebrew headers
    /^#{1,3}\s*(.+)$/,  // Markdown headers
  ];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length < 3 || trimmed.length > 100) continue;

    for (const pattern of headerPatterns) {
      const match = trimmed.match(pattern);
      if (match) {
        const topic = (match[3] || match[2] || match[1] || '').trim();
        if (topic && topic.length > 2 && !stopWords.has(topic.toLowerCase())) {
          topics.push(topic);
        }
        break;
      }
    }
  }

  // Deduplicate and limit
  return [...new Set(topics)].slice(0, 20);
}

export function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\sא-ת]/g, ' ')
    .split(/\s+/)
    .filter(word =>
      word.length > 3 &&
      !stopWords.has(word) &&
      !/^\d+$/.test(word)
    );

  // Count word frequency
  const wordCount: Record<string, number> = {};
  for (const word of words) {
    wordCount[word] = (wordCount[word] || 0) + 1;
  }

  // Sort by frequency and get top keywords
  const sortedWords = Object.entries(wordCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word]) => word);

  // Also extract multi-word phrases (bigrams)
  const bigrams: Record<string, number> = {};
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (bigram.length > 7) {
      bigrams[bigram] = (bigrams[bigram] || 0) + 1;
    }
  }

  const topBigrams = Object.entries(bigrams)
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([bigram]) => bigram);

  return [...new Set([...sortedWords, ...topBigrams])].slice(0, 30);
}

export function detectField(text: string): string {
  const lowerText = text.toLowerCase();
  const fieldScores: Record<string, number> = {};

  for (const [field, indicators] of Object.entries(fieldIndicators)) {
    fieldScores[field] = 0;
    for (const indicator of indicators) {
      const regex = new RegExp(indicator, 'gi');
      const matches = lowerText.match(regex);
      if (matches) {
        fieldScores[field] += matches.length;
      }
    }
  }

  const sortedFields = Object.entries(fieldScores)
    .sort((a, b) => b[1] - a[1]);

  return sortedFields[0]?.[1] > 0 ? sortedFields[0][0] : 'General Studies';
}

export async function analyzeSyllabus(buffer: Buffer, fileName: string): Promise<AnalyzedSyllabus> {
  let content: string;

  if (fileName.toLowerCase().endsWith('.pdf')) {
    // For PDF files, we'll need to extract text on the client side
    // or use a server-side PDF parsing service
    // For now, we'll just store a placeholder message
    content = buffer.toString('utf-8');
    // If it's binary PDF data, just use the filename as placeholder
    if (content.includes('%PDF')) {
      content = `PDF file: ${fileName}. Please upload a text file for better analysis.`;
    }
  } else {
    // Assume it's a text file
    content = buffer.toString('utf-8');
  }

  const topics = extractTopics(content);
  const keywords = extractKeywords(content);

  return {
    content,
    topics,
    keywords,
  };
}

export function generateSearchQueries(topics: string[], keywords: string[]): string[] {
  const queries: string[] = [];

  // Generate queries from topics
  for (const topic of topics.slice(0, 5)) {
    queries.push(topic);
  }

  // Generate queries from keyword combinations
  for (let i = 0; i < Math.min(keywords.length, 5); i++) {
    for (let j = i + 1; j < Math.min(keywords.length, 6); j++) {
      queries.push(`${keywords[i]} ${keywords[j]}`);
    }
  }

  return [...new Set(queries)].slice(0, 10);
}
