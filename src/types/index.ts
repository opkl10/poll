export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface Syllabus {
  id: string;
  title: string;
  description: string | null;
  content: string;
  fileName: string;
  filePath: string | null;
  topics: string;
  keywords: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  degreeProgramId: string | null;
  articles?: SyllabusArticle[];
  degreeProgram?: DegreeProgram | null;
  studyPlan?: StudyPlan | null;
}

export interface Article {
  id: string;
  title: string;
  authors: string;
  abstract: string | null;
  url: string;
  doi: string | null;
  source: string;
  publishedAt: string | null;
  keywords: string | null;
  isManual: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  syllabi?: SyllabusArticle[];
}

export interface SyllabusArticle {
  id: string;
  relevance: number;
  matchedTopics: string;
  createdAt: string;
  syllabusId: string;
  articleId: string;
  syllabus?: Syllabus;
  article?: Article;
}

export interface StudyPlan {
  id: string;
  title: string;
  description: string | null;
  weeksDuration: number;
  createdAt: string;
  updatedAt: string;
  syllabusId: string;
  syllabus?: Syllabus;
  items?: StudyPlanItem[];
}

export interface StudyPlanItem {
  id: string;
  weekNumber: number;
  title: string;
  description: string | null;
  order: number;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  studyPlanId: string;
  articleId: string | null;
  article?: Article | null;
}

export interface DegreeProgram {
  id: string;
  name: string;
  description: string | null;
  field: string;
  level: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  syllabi?: Syllabus[];
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
