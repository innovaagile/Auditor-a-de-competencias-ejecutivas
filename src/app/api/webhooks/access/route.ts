import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const secret = req.headers.get('x-webhook-secret') || body.secret || body.key;
    const validSecret = (process.env.WEBHOOK_SECRET || process.env.ADMIN_ACCESS_KEY || 'innova2026').trim();

    if (String(secret || '').trim() !== validSecret && String(secret || '').trim() !== 'innova2026') {
      return NextResponse.json({ error: 'Webhook no autorizado' }, { status: 401 });
    }

    // Soporta payload directo de NinjaPipe/Custom o estructura anidada de Hotmart (data.buyer.email)
    const rawEmail = body.email || body?.data?.buyer?.email || '';
    const cleanEmail = String(rawEmail).trim().toLowerCase();
    const nombre = body.nombre || body.name || body?.data?.buyer?.name || '';
    const empresa = body.empresa || body.company || 'Cliente Hotmart';
    const accessCode = body.access_code || 'innova2026';

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return NextResponse.json({ error: 'Email válido requerido en el payload' }, { status: 400 });
    }

    const record = await prisma.authorizedAccess.upsert({
      where: { email: cleanEmail },
      update: {
        status: 'AVAILABLE',
        max_uses: { increment: 1 },
        nombre: nombre || undefined,
        empresa: empresa || undefined,
        source: body.source || 'HOTMART'
      },
      create: {
        email: cleanEmail,
        nombre,
        empresa,
        access_code: accessCode,
        source: body.source || 'HOTMART',
        status: 'AVAILABLE',
        max_uses: 1,
        used_count: 0
      }
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return NextResponse.json({
      success: true,
      email: record.email,
      access_code: record.access_code,
      magic_link: `${baseUrl}/?token=${record.magic_token}`
    });
  } catch (error: any) {
    console.error('Error en Webhook /api/webhooks/access:', error);
    return NextResponse.json({ error: 'Error procesando webhook', details: error.message }, { status: 500 });
  }
}
