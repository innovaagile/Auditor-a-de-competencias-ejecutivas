import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, accessCode, token, codeOnly } = body;

    let license = null;

    if (token) {
      license = await prisma.authorizedAccess.findUnique({
        where: { magic_token: String(token).trim() }
      });
      if (!license) {
        return NextResponse.json({ error: 'El enlace de invitación no es válido o ha expirado.' }, { status: 403 });
      }
    } else if (codeOnly) {
      const cleanCode = String(codeOnly).trim();
      if (!cleanCode) {
        return NextResponse.json({ error: 'Ingresa tu código de invitación.' }, { status: 400 });
      }
      // Buscar código de invitación único (case-insensitive)
      const matches = await prisma.authorizedAccess.findMany({
        where: {
          access_code: { equals: cleanCode, mode: 'insensitive' }
        },
        orderBy: { created_at: 'desc' }
      });

      // Priorizar licencias disponibles o que sean códigos de invitación
      license = matches.find(m => m.status !== 'REVOKED') || null;

      if (!license) {
        return NextResponse.json({ error: 'El código de invitación ingresado no existe o no es válido.' }, { status: 403 });
      }
    } else {
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanCode = (accessCode || '').trim();

      if (!cleanEmail || !cleanCode) {
        return NextResponse.json({ error: 'Debes ingresar tu correo electrónico y clave de acceso.' }, { status: 400 });
      }

      license = await prisma.authorizedAccess.findUnique({
        where: { email: cleanEmail }
      });

      if (!license) {
        return NextResponse.json(
          { error: 'Este correo no cuenta con una licencia activa para realizar la Auditoría M.E.S.' },
          { status: 403 }
        );
      }

      if (license.access_code.trim().toLowerCase() !== cleanCode.toLowerCase()) {
        return NextResponse.json({ error: 'La clave de acceso ingresada es incorrecta.' }, { status: 403 });
      }
    }

    if (license.status === 'REVOKED') {
      return NextResponse.json({ error: 'Esta licencia de acceso ha sido deshabilitada por el administrador.' }, { status: 403 });
    }

    const isUnclaimed = license.email.endsWith('@pending.mes');

    // Buscar si el cliente ya tiene una evaluación completada activa
    const existingClient = !isUnclaimed
      ? await prisma.client.findFirst({
          where: { email: { equals: license.email, mode: 'insensitive' } },
          orderBy: { created_at: 'desc' },
          include: {
            assessments: {
              where: { is_active: true },
              orderBy: { started_at: 'desc' }
            }
          }
        })
      : null;

    const latestCompleted =
      existingClient?.assessments.find(a => a.status === 'COMPLETED' && a.calculated_payload) ||
      (!isUnclaimed
        ? await prisma.assessment.findFirst({
            where: {
              is_active: true,
              status: 'COMPLETED',
              client: { email: { equals: license.email, mode: 'insensitive' } }
            },
            orderBy: { started_at: 'desc' }
          })
        : null);

    // Si la licencia ya fue utilizada -> enviarlo exclusivamente al reporte (o bloquear si no hay reporte)
    if (license.status === 'USED' || license.used_count >= license.max_uses) {
      if (latestCompleted && latestCompleted.calculated_payload) {
        return NextResponse.json({
          success: true,
          mode: 'VIEW_REPORT_ONLY',
          license: {
            id: license.id,
            email: license.email,
            nombre: existingClient?.nombre || license.nombre || '',
            apellido: existingClient?.apellido || '',
            empresa: existingClient?.empresa || license.empresa || '',
            hierarchy_level: existingClient?.hierarchy_level || 3
          },
          calculated_payload: latestCompleted.calculated_payload
        });
      }
      return NextResponse.json(
        { error: 'Este código o licencia de un solo uso ya fue utilizado.' },
        { status: 403 }
      );
    }

    await prisma.authorizedAccess.update({
      where: { id: license.id },
      data: { status: 'IN_PROGRESS' }
    });

    return NextResponse.json({
      success: true,
      mode: 'START_ASSESSMENT',
      license: {
        id: license.id,
        email: isUnclaimed ? '' : license.email,
        isUnclaimed,
        source: license.source,
        access_code: license.access_code,
        nombre: license.nombre || existingClient?.nombre || '',
        empresa: license.empresa || existingClient?.empresa || ''
      }
    });
  } catch (error: any) {
    console.error('Error en POST /api/auth/verify-access:', error);
    return NextResponse.json({ error: 'Error verificando credenciales de acceso.' }, { status: 500 });
  }
}
