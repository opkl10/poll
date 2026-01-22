import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { analyzeSyllabus, generateSearchQueries } from '@/lib/syllabus-analyzer';
import { searchArticles, calculateRelevance } from '@/lib/article-search';

// Get all syllabi for the authenticated user
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const syllabi = await prisma.syllabus.findMany({
      where: { userId: user.id },
      include: {
        articles: {
          include: {
            article: true,
          },
          orderBy: { relevance: 'desc' },
        },
        degreeProgram: true,
        studyPlan: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ syllabi });
  } catch (error) {
    console.error('Get syllabi error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Upload and analyze a new syllabus
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string | null;
    const degreeProgramId = formData.get('degreeProgramId') as string | null;

    if (!file || !title) {
      return NextResponse.json(
        { error: 'נדרש קובץ וכותרת' },
        { status: 400 }
      );
    }

    // Read file content
    const buffer = Buffer.from(await file.arrayBuffer());

    // Analyze the syllabus
    const analysis = await analyzeSyllabus(buffer, file.name);

    // Create syllabus record
    const syllabus = await prisma.syllabus.create({
      data: {
        title,
        description,
        content: analysis.content,
        fileName: file.name,
        topics: JSON.stringify(analysis.topics),
        keywords: JSON.stringify(analysis.keywords),
        userId: user.id,
        degreeProgramId,
      },
    });

    // Generate search queries and find articles
    const queries = generateSearchQueries(analysis.topics, analysis.keywords);
    const articles = await searchArticles(queries, 5);

    // Save articles and create associations
    for (const articleData of articles) {
      // Calculate relevance for this article
      const { score, matchedTopics } = calculateRelevance(
        articleData,
        analysis.topics,
        analysis.keywords
      );

      // Create or find the article
      const article = await prisma.article.create({
        data: {
          title: articleData.title,
          authors: JSON.stringify(articleData.authors),
          abstract: articleData.abstract,
          url: articleData.url,
          doi: articleData.doi,
          source: articleData.source,
          publishedAt: articleData.publishedAt,
          userId: user.id,
        },
      });

      // Create syllabus-article association
      await prisma.syllabusArticle.create({
        data: {
          syllabusId: syllabus.id,
          articleId: article.id,
          relevance: score,
          matchedTopics: JSON.stringify(matchedTopics),
        },
      });
    }

    // Fetch the complete syllabus with articles
    const completeSyllabus = await prisma.syllabus.findUnique({
      where: { id: syllabus.id },
      include: {
        articles: {
          include: {
            article: true,
          },
          orderBy: { relevance: 'desc' },
        },
      },
    });

    return NextResponse.json({
      message: 'הסילבוס הועלה ונותח בהצלחה',
      syllabus: completeSyllabus,
      analyzedTopics: analysis.topics,
      analyzedKeywords: analysis.keywords,
      foundArticles: articles.length,
    });
  } catch (error) {
    console.error('Upload syllabus error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה בהעלאת הסילבוס' }, { status: 500 });
  }
}
