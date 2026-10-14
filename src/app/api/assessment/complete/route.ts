import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { AssessmentCalculationService } from '@/services/AssessmentCalculationService';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { assessmentId } = body;

    if (!assessmentId) {
      return NextResponse.json({ error: 'assessmentId requerido' }, { status: 400 });
    }

    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        client: true,
        raw_responses: true,
      },
    });

    if (!assessment) {
      return NextResponse.json({ error: 'Evaluación no encontrada' }, { status: 404 });
    }

    // Obtener baremo del estrato
    const stratumConfig = await prisma.stratumConfig.findUnique({
      where: { stratum: assessment.client.hierarchy_level },
    });

    const mean = stratumConfig?.population_mean ?? 60.0;
    const stdDev = stratumConfig?.population_std_dev ?? 8.5;

    // Calcular resultados a través del servicio matemático
    const calculatedResults = AssessmentCalculationService.calculateFullAssessment({
      client: {
        nombre: assessment.client.nombre,
        apellido: assessment.client.apellido,
        hierarchy_level: assessment.client.hierarchy_level,
        stratum_name: stratumConfig?.stratum_name ?? 'Directivo',
      },
      rawResponses: assessment.raw_responses,
      normativeData: { mean, stdDev },
    });

    // Actualizar cabecera en base de datos
    await prisma.assessment.update({
      where: { id: assessmentId },
      data: {
        status: 'COMPLETED',
        sic_score: calculatedResults.metrics.sic_score,
        sac_score: calculatedResults.metrics.sac_score,
        global_score: calculatedResults.metrics.global_score,
        global_sten: calculatedResults.metrics.global_sten,
        z_score: calculatedResults.metrics.z_score,
        audit_verdict: calculatedResults.metrics.audit_verdict,
        calculated_payload: calculatedResults as any,
        completed_at: new Date(),
      },
    });

    if (assessment.client?.email) {
      await prisma.authorizedAccess.updateMany({
        where: { email: assessment.client.email.toLowerCase().trim() },
        data: {
          status: 'USED',
          used_count: { increment: 1 }
        }
      });
    }

    return NextResponse.json({
      success: true,
      payload: calculatedResults,
    });
  } catch (error: any) {
    console.error('Error en /api/assessment/complete:', error);
    return NextResponse.json({ error: 'Error al finalizar evaluación', details: error.message }, { status: 500 });
  }
}
