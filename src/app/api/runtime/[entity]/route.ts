import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthSession } from '@/lib/auth/session';
import { compileZodSchema } from '@/lib/runtime/validation';

// Helper to extract entity from URL context
type RouteParams = { params: Promise<{ entity: string }> };

/**
 * GET: Retrieve all records for a specific user-scoped entity.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { entity } = await params;
    const session = await getAuthSession();

    const records = await prisma.runtimeRecord.findMany({
      where: {
        userId: session.userId,
        entity: entity.toLowerCase(),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ success: true, records }, { status: 200 });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('API GET Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * POST: Validate and insert a new dynamic record for an entity.
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { entity } = await params;
    const session = await getAuthSession();

    // 1. Fetch Dynamic Entity Configuration
    const appConfig = await prisma.appConfig.findUnique({
      where: {
        userId_entity: {
          userId: session.userId,
          entity: entity.toLowerCase(),
        },
      },
    });

    if (!appConfig) {
      return NextResponse.json(
        { success: false, error: `Configuration for entity '${entity}' not found.` },
        { status: 404 }
      );
    }

    // 2. Parse Body with Safety Checks
    let body: any;
    try {
      body = await req.json();
    } catch (_) {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload.' },
        { status: 400 }
      );
    }

    // 3. Compile and Run Schema Validations
    const configData = appConfig.config as any;
    const schema = compileZodSchema(configData?.fields || []);
    const result = schema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed.',
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // 4. Database Insert
    const record = await prisma.runtimeRecord.create({
      data: {
        userId: session.userId,
        entity: entity.toLowerCase(),
        data: result.data as any,
      },
    });

    return NextResponse.json({ success: true, record }, { status: 201 });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('API POST Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * PUT: Update an existing record.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const { entity } = await params;
    const session = await getAuthSession();

    // 1. Parse payload and resolve ID
    let body: any;
    try {
      body = await req.json();
    } catch (_) {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload.' },
        { status: 400 }
      );
    }

    // Extract ID from body or query params
    const id = body.id || req.nextUrl.searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Record identifier (id) is required.' },
        { status: 400 }
      );
    }

    // 2. Verify Record Ownership and Entity Association
    const existingRecord = await prisma.runtimeRecord.findFirst({
      where: {
        id,
        userId: session.userId,
        entity: entity.toLowerCase(),
      },
    });

    if (!existingRecord) {
      return NextResponse.json(
        { success: false, error: 'Record not found or unauthorized.' },
        { status: 404 }
      );
    }

    // 3. Fetch Configuration and Validate
    const appConfig = await prisma.appConfig.findUnique({
      where: {
        userId_entity: {
          userId: session.userId,
          entity: entity.toLowerCase(),
        },
      },
    });

    if (!appConfig) {
      return NextResponse.json(
        { success: false, error: `Configuration for entity '${entity}' not found.` },
        { status: 404 }
      );
    }

    const configData = appConfig.config as any;
    const schema = compileZodSchema(configData?.fields || []);
    
    // Validate body data (strip out metadata fields like ID)
    const { id: _, ...payloadData } = body;
    const result = schema.safeParse(payloadData);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed.',
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // 4. Update Database
    const updated = await prisma.runtimeRecord.update({
      where: { id },
      data: {
        data: result.data as any,
      },
    });

    return NextResponse.json({ success: true, record: updated }, { status: 200 });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('API PUT Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * DELETE: Remove a record.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { entity } = await params;
    const session = await getAuthSession();

    // Extract ID from query param or body
    const urlId = req.nextUrl.searchParams.get('id');
    let id = urlId;

    if (!id) {
      try {
        const body = await req.json();
        id = body.id;
      } catch (_) {}
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Record identifier (id) is required.' },
        { status: 400 }
      );
    }

    // Verify ownership
    const record = await prisma.runtimeRecord.findFirst({
      where: {
        id,
        userId: session.userId,
        entity: entity.toLowerCase(),
      },
    });

    if (!record) {
      return NextResponse.json(
        { success: false, error: 'Record not found or unauthorized.' },
        { status: 404 }
      );
    }

    await prisma.runtimeRecord.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('API DELETE Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
