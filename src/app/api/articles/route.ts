import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Get all articles for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const syllabusId = searchParams.get('syllabusId');
    const isManual = searchParams.get('isManual');

    const whereClause: Record<string, unknown> = { userId: user.id };

    if (syllabusId) {
      whereClause.syllabi = {
        some: { syllabusId },
      };
    }

    if (isManual !== null) {
      whereClause.isManual = isManual === 'true';
    }

    const articles = await prisma.article.findMany({
      where: whereClause,
      include: {
        syllabi: {
          include: {
            syllabus: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ articles });
  } catch (error) {
    console.error('Get articles error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Add a new article manually
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const body = await request.json();
    const { title, authors, abstract, url, doi, keywords, syllabusId } = body;

    if (!title || !url) {
      return NextResponse.json(
        { error: 'כותרת וקישור הם שדות חובה' },
        { status: 400 }
      );
    }

    // Create the article
    const article = await prisma.article.create({
      data: {
        title,
        authors: JSON.stringify(authors || []),
        abstract,
        url,
        doi,
        source: 'manual',
        keywords: keywords ? JSON.stringify(keywords) : null,
        isManual: true,
        userId: user.id,
      },
    });

    // If syllabusId is provided, create an association
    if (syllabusId) {
      // Verify syllabus ownership
      const syllabus = await prisma.syllabus.findUnique({
        where: { id: syllabusId, userId: user.id },
      });

      if (syllabus) {
        await prisma.syllabusArticle.create({
          data: {
            syllabusId,
            articleId: article.id,
            relevance: 1, // Manual articles get full relevance
            matchedTopics: '[]',
          },
        });
      }
    }

    return NextResponse.json({
      message: 'המאמר נוסף בהצלחה',
      article,
    });
  } catch (error) {
    console.error('Add article error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה בהוספת המאמר' }, { status: 500 });
  }
}
