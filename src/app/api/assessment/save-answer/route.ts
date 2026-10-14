import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { assessmentId, blockId, questionId, selectedOption, latencyMs } = body;

    if (!assessmentId || blockId === undefined || !questionId || selectedOption === undefined) {
      return NextResponse.json({ error: 'Parámetros incompletos' }, { status: 400 });
    }

    const stringOption = typeof selectedOption === 'string' ? selectedOption : JSON.stringify(selectedOption);

    await prisma.rawResponse.upsert({
      where: {
        assessment_id_block_id_question_id: {
          assessment_id: assessmentId,
          block_id: Number(blockId),
          question_id: String(questionId),
        },
      },
      update: {
        selected_option: stringOption,
        latency_ms: latencyMs || 0,
      },
      create: {
        assessment_id: assessmentId,
        block_id: Number(blockId),
        question_id: String(questionId),
        selected_option: stringOption,
        latency_ms: latencyMs || 0,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error en /api/assessment/save-answer:', error);
    return NextResponse.json({ error: 'Error al persistir respuesta', details: error.message }, { status: 500 });
  }
}
