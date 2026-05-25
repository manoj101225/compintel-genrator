import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthSession } from '@/lib/auth/session';

/**
 * GET: Retrieve all active entity configurations for the logged-in user.
 * Used to populate sidebar menus and workspaces dynamically.
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getAuthSession();

    const configs = await prisma.appConfig.findMany({
      where: {
        userId: session.userId,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json({ success: true, configs }, { status: 200 });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('API GET Configs Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * POST: Create or update (upsert) an entity metadata configuration.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();

    // 1. Parse JSON Config payload
    let body: any;
    try {
      body = await req.json();
    } catch (_) {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload.' },
        { status: 400 }
      );
    }

    const { entity, title, fields } = body;

    // 2. Validate essential configuration elements
    if (!entity || typeof entity !== 'string' || entity.trim() === '') {
      return NextResponse.json(
        { success: false, error: "Configuration must include a valid 'entity' key." },
        { status: 400 }
      );
    }

    const normalizedEntity = entity.toLowerCase().replace(/[^a-z0-9_-]/g, '');

    if (normalizedEntity === 'configs') {
      return NextResponse.json(
        { success: false, error: "The entity identifier 'configs' is reserved." },
        { status: 400 }
      );
    }

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return NextResponse.json(
        { success: false, error: "Configuration must include a 'title' string." },
        { status: 400 }
      );
    }

    if (!Array.isArray(fields) || fields.length === 0) {
      return NextResponse.json(
        { success: false, error: "Configuration must include a non-empty 'fields' array." },
        { status: 400 }
      );
    }

    // 3. Perform dynamic database upsert
    const appConfig = await prisma.appConfig.upsert({
      where: {
        userId_entity: {
          userId: session.userId,
          entity: normalizedEntity,
        },
      },
      update: {
        title: title.trim(),
        config: body,
      },
      create: {
        userId: session.userId,
        entity: normalizedEntity,
        title: title.trim(),
        config: body,
      },
    });

    return NextResponse.json({ success: true, config: appConfig }, { status: 200 });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('API POST Configs Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * DELETE: Remove an entity configuration and purge all associated dynamic records.
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const entity = req.nextUrl.searchParams.get('entity');

    if (!entity) {
      return NextResponse.json(
        { success: false, error: "Query parameter 'entity' is required." },
        { status: 400 }
      );
    }

    const normalizedEntity = entity.toLowerCase();

    // Verify configuration exists for this user
    const configExists = await prisma.appConfig.findUnique({
      where: {
        userId_entity: {
          userId: session.userId,
          entity: normalizedEntity,
        },
      },
    });

    if (!configExists) {
      return NextResponse.json(
        { success: false, error: `Configuration for entity '${entity}' not found.` },
        { status: 404 }
      );
    }

    // Wrap deletes in a transaction to guarantee data integrity
    await prisma.$transaction([
      // Delete associated dynamic records
      prisma.runtimeRecord.deleteMany({
        where: {
          userId: session.userId,
          entity: normalizedEntity,
        },
      }),
      // Delete metadata configuration
      prisma.appConfig.delete({
        where: {
          userId_entity: {
            userId: session.userId,
            entity: normalizedEntity,
          },
        },
      }),
    ]);

    return NextResponse.json(
      { success: true, message: `Purged entity '${entity}' and all associated records.` },
      { status: 200 }
    );
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('API DELETE Configs Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
