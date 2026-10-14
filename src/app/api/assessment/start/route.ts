import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      licenseId,
      nombre,
      apellido,
      empresa,
      area,
      cargo,
      email,
      pais,
      telefono,
      hierarchy_level,
    } = body;

    if (!nombre || !apellido || !email || !hierarchy_level) {
      return NextResponse.json({ error: 'Campos requeridos faltantes' }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const fullName = `${String(nombre).trim()} ${String(apellido).trim()}`.trim();

    // 1. Verificar licencia en AuthorizedAccess (por licenseId o por email)
    let license = null;
    if (licenseId) {
      license = await prisma.authorizedAccess.findUnique({
        where: { id: String(licenseId) },
      });
    }
    if (!license) {
      license = await prisma.authorizedAccess.findUnique({
        where: { email: cleanEmail },
      });
    }

    // Candado estricto: impedir reintentos o accesos sin licencia válida
    if (
      !license ||
      license.status === 'USED' ||
      license.status === 'REVOKED' ||
      license.used_count >= license.max_uses
    ) {
      return NextResponse.json(
        {
          error:
            'Tu licencia de evaluación ya fue utilizada. No es posible realizar un nuevo intento.',
        },
        { status: 403 }
      );
    }

    // 2. Vinculación de Lead si venía con código de invitación sin email previo (@pending.mes)
    if (license.email.endsWith('@pending.mes')) {
      const existingByEmail = await prisma.authorizedAccess.findUnique({
        where: { email: cleanEmail },
      });

      if (!existingByEmail) {
        await prisma.authorizedAccess.update({
          where: { id: license.id },
          data: {
            email: cleanEmail,
            nombre: fullName || license.nombre,
            status: 'IN_PROGRESS',
          },
        });
      } else {
        // Si ya existía un registro con ese correo, actualizamos sus datos y consumimos el placeholder
        await prisma.authorizedAccess.update({
          where: { id: existingByEmail.id },
          data: {
            nombre: fullName || existingByEmail.nombre,
            empresa: existingByEmail.empresa || license.empresa,
            status: 'IN_PROGRESS',
            max_uses:
              existingByEmail.used_count >= existingByEmail.max_uses
                ? existingByEmail.used_count + 1
                : existingByEmail.max_uses,
          },
        });
        await prisma.authorizedAccess
          .delete({ where: { id: license.id } })
          .catch(() => {});
      }
    } else {
      await prisma.authorizedAccess.update({
        where: { id: license.id },
        data: {
          nombre: fullName || license.nombre,
          status: 'IN_PROGRESS',
        },
      });
    }

    // 3. Crear registro de Cliente
    const client = await prisma.client.create({
      data: {
        nombre: String(nombre).trim(),
        apellido: String(apellido).trim(),
        empresa: empresa || '',
        area: area || '',
        cargo: cargo || '',
        email: cleanEmail,
        pais: pais || '',
        telefono: telefono || '',
        hierarchy_level: Number(hierarchy_level),
      },
    });

    // 4. Crear cabecera de Evaluación
    const assessment = await prisma.assessment.create({
      data: {
        client_id: client.id,
        status: 'IN_PROGRESS',
      },
    });

    return NextResponse.json({
      success: true,
      assessmentId: assessment.id,
      clientId: client.id,
    });
  } catch (error: any) {
    console.error('Error en /api/assessment/start:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor', details: error.message },
      { status: 500 }
    );
  }
}
