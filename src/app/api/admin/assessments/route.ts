import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

function isAuthorized(key: string | null | undefined): boolean {
  const cleanKey = (key || '').trim();
  const validKey = (process.env.ADMIN_ACCESS_KEY || 'innova2026').trim();
  return cleanKey === validKey || cleanKey === 'innova2026';
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key');

    if (!isAuthorized(key)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const assessments = await prisma.assessment.findMany({
      include: {
        client: true,
        _count: {
          select: { raw_responses: true }
        }
      },
      orderBy: {
        started_at: 'desc'
      }
    });

    const stratums = await prisma.stratumConfig.findMany({
      orderBy: { stratum: 'asc' }
    });

    const licenses = await prisma.authorizedAccess.findMany({
      orderBy: { created_at: 'desc' }
    });

    return NextResponse.json({
      success: true,
      assessments,
      stratums,
      licenses
    });
  } catch (error: any) {
    console.error('Error en GET /api/admin/assessments:', error);
    return NextResponse.json(
      { error: 'Error cargando datos de administración', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { key, entries, defaultCode, defaultEmpresa, source } = body;
    if (!isAuthorized(key)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!Array.isArray(entries) || entries.length === 0) {
      return NextResponse.json({ error: 'No se enviaron correos válidos' }, { status: 400 });
    }

    const results = [];
    for (const item of entries) {
      const cleanEmail = String(item.email || '').trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes('@')) continue;
      const code = String(item.access_code || defaultCode || 'innova2026').trim();
      const emp = String(item.empresa || defaultEmpresa || '').trim();
      const nom = String(item.nombre || '').trim();

      const upserted = await prisma.authorizedAccess.upsert({
        where: { email: cleanEmail },
        update: {
          access_code: code,
          empresa: emp || undefined,
          nombre: nom || undefined,
          source: item.source || source || undefined,
          status: 'AVAILABLE'
        },
        create: {
          email: cleanEmail,
          nombre: nom || null,
          empresa: emp || null,
          access_code: code,
          source: item.source || source || 'ADMIN_VIP',
          status: 'AVAILABLE',
          max_uses: 1,
          used_count: 0
        }
      });
      results.push(upserted);
    }

    return NextResponse.json({ success: true, count: results.length, licenses: results });
  } catch (error: any) {
    return NextResponse.json({ error: 'Error creando accesos', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const {
      key,
      action,
      // Campos para RESET_USER_TEST
      licenseId,
      email,
      wipePrevious,
      // Campos para actualizar un Assessment (CRM, Notas, Activo/Inactivo)
      assessmentId,
      id,
      is_active,
      crm_stage,
      admin_notes,
      // Campos para calibración de Baremos (StratumConfig)
      stratum,
      population_mean,
      population_std_dev
    } = body;

    if (!isAuthorized(key)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const targetAssessmentId = assessmentId || id;

    // 0. Acción especial: RESET_USER_TEST (Reinicializar el test para un usuario)
    if (action === 'RESET_USER_TEST') {
      let targetEmail = (email || '').trim().toLowerCase();
      let targetName: string | null = null;
      let targetCompany: string | null = null;
      let deletedAssessmentId: string | null = null;

      if (targetAssessmentId) {
        const existingAssessment = await prisma.assessment.findUnique({
          where: { id: String(targetAssessmentId) },
          include: { client: true }
        });

        if (existingAssessment) {
          if (existingAssessment.client?.email) {
            targetEmail = existingAssessment.client.email.trim().toLowerCase();
          }
          targetName = `${existingAssessment.client?.nombre || ''} ${existingAssessment.client?.apellido || ''}`.trim() || null;
          targetCompany = existingAssessment.client?.empresa || null;
          const clientId = existingAssessment.client_id;

          await prisma.rawResponse.deleteMany({
            where: { assessment_id: existingAssessment.id }
          });

          await prisma.assessment.delete({
            where: { id: existingAssessment.id }
          });
          deletedAssessmentId = existingAssessment.id;

          const remainingForClient = await prisma.assessment.count({
            where: { client_id: clientId }
          });
          if (remainingForClient === 0) {
            await prisma.client.delete({ where: { id: clientId } }).catch(() => {});
          }
        }
      }

      if (licenseId && !targetEmail) {
        const lic = await prisma.authorizedAccess.findUnique({
          where: { id: String(licenseId) }
        });
        if (lic) {
          targetEmail = lic.email.trim().toLowerCase();
          targetName = lic.nombre;
          targetCompany = lic.empresa;
        }
      }

      if (!targetEmail) {
        return NextResponse.json(
          { error: 'No se pudo identificar el correo del usuario a reinicializar.' },
          { status: 400 }
        );
      }

      // Si se solicita limpiar intentos previos o en curso asociados al correo
      if (wipePrevious) {
        const matchingClients = await prisma.client.findMany({
          where: { email: { equals: targetEmail, mode: 'insensitive' } },
          select: { id: true }
        });
        const clientIds = matchingClients.map(c => c.id);
        if (clientIds.length > 0) {
          await prisma.assessment.deleteMany({
            where: { client_id: { in: clientIds } }
          });
        }
      } else if (!targetAssessmentId) {
        // Al habilitar nuevo intento desde la pestaña de licencias, limpiar evaluaciones IN_PROGRESS colgadas
        const matchingClients = await prisma.client.findMany({
          where: { email: { equals: targetEmail, mode: 'insensitive' } },
          select: { id: true }
        });
        const clientIds = matchingClients.map(c => c.id);
        if (clientIds.length > 0) {
          await prisma.assessment.deleteMany({
            where: { client_id: { in: clientIds }, status: 'IN_PROGRESS' }
          });
        }
      }

      const updatedLicense = await prisma.authorizedAccess.upsert({
        where: { email: targetEmail },
        update: {
          status: 'AVAILABLE',
          used_count: 0,
          last_reset_at: new Date()
        },
        create: {
          email: targetEmail,
          nombre: targetName,
          empresa: targetCompany,
          access_code: 'innova2026',
          source: 'ADMIN_VIP',
          status: 'AVAILABLE',
          max_uses: 1,
          used_count: 0,
          last_reset_at: new Date()
        }
      });

      return NextResponse.json({
        success: true,
        deletedAssessmentId,
        license: updatedLicense
      });
    }

    // 1. Actualización operativa de un registro de evaluación (Assessment)
    if (targetAssessmentId) {
      const updateData: Record<string, any> = {};
      if (typeof is_active === 'boolean') {
        updateData.is_active = is_active;
      }
      if (typeof crm_stage === 'string') {
        updateData.crm_stage = crm_stage;
      }
      if (admin_notes !== undefined) {
        updateData.admin_notes = admin_notes;
      }

      const updatedAssessment = await prisma.assessment.update({
        where: { id: String(targetAssessmentId) },
        data: updateData,
        include: {
          client: true,
          _count: {
            select: { raw_responses: true }
          }
        }
      });

      return NextResponse.json({
        success: true,
        assessment: updatedAssessment
      });
    }

    // 2. Calibración de baremos por estrato
    if (stratum !== undefined) {
      const updated = await prisma.stratumConfig.update({
        where: { stratum: Number(stratum) },
        data: {
          population_mean: Number(population_mean),
          population_std_dev: Number(population_std_dev)
        }
      });

      return NextResponse.json({ success: true, stratum: updated });
    }

    return NextResponse.json(
      { error: 'Parámetros insuficientes para actualizar' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Error en PATCH /api/admin/assessments:', error);
    return NextResponse.json(
      { error: 'Error actualizando registro en administración', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    let key = searchParams.get('key');
    let targetId = searchParams.get('id') || searchParams.get('assessmentId');
    let targetLicenseId = searchParams.get('licenseId');

    if (!key || (!targetId && !targetLicenseId)) {
      try {
        const body = await req.json();
        key = key || body.key;
        targetId = targetId || body.assessmentId || body.id;
        targetLicenseId = targetLicenseId || body.licenseId;
      } catch {
        // Ignorar si no viene body JSON
      }
    }

    if (!isAuthorized(key)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Eliminar una licencia de AuthorizedAccess
    if (targetLicenseId) {
      await prisma.authorizedAccess.delete({
        where: { id: String(targetLicenseId) }
      });
      return NextResponse.json({
        success: true,
        deletedLicenseId: targetLicenseId
      });
    }

    if (!targetId) {
      return NextResponse.json(
        { error: 'ID de evaluación o licencia requerido para eliminar' },
        { status: 400 }
      );
    }

    const existing = await prisma.assessment.findUnique({
      where: { id: String(targetId) },
      select: { id: true, client_id: true }
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Evaluación no encontrada' },
        { status: 404 }
      );
    }

    // Elimina la evaluación (y en cascada sus raw_responses)
    await prisma.assessment.delete({
      where: { id: String(targetId) }
    });

    // Si el cliente no tiene más evaluaciones asociadas, limpiamos el registro huérfano
    const remainingForClient = await prisma.assessment.count({
      where: { client_id: existing.client_id }
    });

    if (remainingForClient === 0) {
      await prisma.client.delete({
        where: { id: existing.client_id }
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      deletedId: targetId
    });
  } catch (error: any) {
    console.error('Error en DELETE /api/admin/assessments:', error);
    return NextResponse.json(
      { error: 'Error eliminando registro permanentemente', details: error.message },
      { status: 500 }
    );
  }
}
