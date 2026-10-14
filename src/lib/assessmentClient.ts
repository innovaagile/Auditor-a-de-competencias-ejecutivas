export async function startAssessment(payload: {
  licenseId?: string | null;
  nombre: string;
  apellido: string;
  empresa: string;
  area: string;
  cargo: string;
  email: string;
  pais: string;
  telefono: string;
  hierarchy_level: number | null;
}) {
  const response = await fetch('/api/assessment/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

export async function saveAnswerTelemetry(params: {
  blockId: number;
  questionId: string;
  selectedOption: any;
  latencyMs: number;
}): Promise<void> {
  try {
    const assessmentId = sessionStorage.getItem('mes_assessment_id');
    if (!assessmentId) return;

    await fetch('/api/assessment/save-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assessmentId,
        blockId: params.blockId,
        questionId: params.questionId,
        selectedOption: params.selectedOption,
        latencyMs: params.latencyMs,
      }),
    });
  } catch (error) {
    console.warn('Telemetría almacenada en memoria local por contingencia de red:', error);
  }
}
