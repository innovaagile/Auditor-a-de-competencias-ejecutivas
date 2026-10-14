import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { CalculatedResults, CompetencyMetric, SjtSpotlight } from '@/services/AssessmentCalculationService';

// URL CONFIGURABLE PARA EL BOTÓN DE AGENDAMIENTO / CALL TO ACTION FINAL
export const BOOKING_CTA_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL ||
  'https://tidycal.com/cristianbrionesm/regalo-mentoring-1044p5x-3ezglr0';

// Diccionario psicométrico para los 6 casos estratégicos del Bloque 3 (SJT)
function resolveSjtSpotlight(ans: {
  caseId: string;
  caseTitle: string;
  scenario: string;
  optionId: string;
  optionTitle: string;
  optionDescription: string;
  latencyMs?: number;
}) {
  const caseIdStr = String(ans.caseId);
  const optId = ans.optionId?.toUpperCase();

  const caseCalibrations: Record<string, {
    title: string;
    dilemma: string;
    options: Record<string, {
      feedback_red: string;
      causal_trace: string;
      feedback_green: string;
    }>;
  }> = {
    '1': {
      title: 'Caso 1: El Dilema del Lanzamiento',
      dilemma: `"${ans.scenario || 'Faltan 24 horas para el lanzamiento del producto tecnológico más relevante del año...'}"`,
      options: {
        'A': {
          feedback_red: 'Privilegió el rigor técnico absoluto asumiendo un alto costo reputacional con clientes enterprise y directorio, evidenciando parálisis de mitigación ante la incertidumbre.',
          causal_trace: 'Trazabilidad Causal: Alto SIC preventivo bloqueando la toma de riesgo calculada. Criterio de aversión a la falla técnica que compromete compromisos estratégicos.',
          feedback_green: 'Ejecutar un lanzamiento escalonado habilitando primero al 90% de cuentas que no usan el módulo afectado y notificando transparentemente al resto.',
        },
        'B': {
          feedback_red: 'Asumió un riesgo operacional extremo al salir a producción con fallas de concurrencia conocidas, apostando a parches en caliente que desgastan al equipo de ingeniería.',
          causal_trace: 'Trazabilidad Causal: Sobreexcitación SAC orientada a la recompensa inmediata de cumplir fechas, subestimando las consecuencias técnicas y operativas de un fallo masivo.',
          feedback_green: 'Ejecutar un lanzamiento escalonado habilitando primero al 90% de cuentas que no usan el módulo afectado y notificando transparentemente al resto.',
        },
        'C': {
          feedback_red: 'Excelente gestión de alineación. El comité de emergencia transparentó los trade-offs con los líderes clave, asegurando una decisión consensuada y compartida.',
          causal_trace: 'Trazabilidad Causal: Liderazgo colectivo y alta cognición social. Se distribuye el riesgo y se preserva la cohesión del equipo directivo.',
          feedback_green: 'Conducta Óptima: Establecer comités de emergencia ágiles de 30 minutos con criterios de trade-off explícitos para no retrasar el go-to-market.',
        },
        'D': {
          feedback_red: 'Pragmatismo operativo superior. La segmentación permitió cumplir la promesa comercial con la gran mayoría de clientes blindando simultáneamente las cuentas vulnerables.',
          causal_trace: 'Trazabilidad Causal: Juicio crítico situacional de alto nivel (C1 y C2). Óptimo balance entre ambición comercial (SAC) y control preventivo de riesgo (SIC).',
          feedback_green: 'Conducta Óptima (Nivel 3): Diseñar arquitecturas de despliegue progresivo como estándar organizacional para mitigar riesgos en fechas críticas.',
        },
      },
    },
    '2': {
      title: 'Caso 2: Ruptura en la Cadena de Suministro',
      dilemma: `"${ans.scenario || 'Un proveedor estratégico clave para el cumplimiento de las metas del trimestre entra en quiebra imprevista...'}"`,
      options: {
        'A': {
          feedback_red: 'Usted asumió el rol de "bombero operativo", saltándose los mandos medios para negociar directamente tarifas y proveedores, lo que genera cuello de botella y desempodera al equipo.',
          causal_trace: 'Trazabilidad Causal: Ansiedad operativa provocada por un SAC reactivo; desconfianza en la capacidad delegativa bajo escenarios de alta presión.',
          feedback_green: 'Activar el comité de contingencia delegando la cotización técnica y concentrándose en contener la comunicación con los clientes afectados.',
        },
        'B': {
          feedback_red: 'Excelente gestión de crisis y liderazgo estratégico. Delegó la resolución táctica a especialistas y enfocó su energía en la contención de alto valor con los clientes.',
          causal_trace: 'Trazabilidad Causal: Alto Mentoring Directivo (C3) y templanza regulatoria (C5). Capacidad de mantener foco en la relación comercial de largo plazo.',
          feedback_green: 'Conducta Óptima: Activar el comité de contingencia delegando la cotización técnica y concentrándose en contener la comunicación con los clientes afectados.',
        },
        'C': {
          feedback_red: 'Transparentar el desfase es necesario, pero hacerlo sin una alternativa de suministro en marcha transfirió innecesariamente la angustia operativa al cliente final.',
          causal_trace: 'Trazabilidad Causal: Pasividad regulatoria; falta de proactividad en la búsqueda de soluciones alternativas antes de declarar el incumplimiento.',
          feedback_green: 'Activar el comité de contingencia delegando la cotización técnica y concentrándose en contener la comunicación con los clientes afectados.',
        },
        'D': {
          feedback_red: 'Aceptar insumos sustitutos con menor margen resolvió el delivery inmediato, pero compromete la rentabilidad del contrato y sienta un precedente riesgoso de calidad.',
          causal_trace: 'Trazabilidad Causal: Prisa por el cierre comercial sacrificando el rigor de gobierno operativo y los márgenes financieros comprometidos.',
          feedback_green: 'Activar el comité de contingencia delegando la cotización técnica y concentrándose en contener la comunicación con los clientes afectados.',
        },
      },
    },
    '3': {
      title: 'Caso 3: Fricción Intergerencial por Presupuesto',
      dilemma: `"${ans.scenario || 'En la reasignación de mitad de año, Finanzas recorta el 20% del presupuesto de tu área...'}"`,
      options: {
        'A': {
          feedback_red: 'El informe de impacto en P&L defiende con rigor técnico su área, pero escalar con datos duros ante el comité ejecutivo puede ser interpretado como falta de visión corporativa compartida.',
          causal_trace: 'Trazabilidad Causal: Confianza desmedida en la lógica racional pura sin construcción previa de acuerdos políticos con Finanzas y Marketing.',
          feedback_green: 'Reunirte en privado con el Gerente de Marketing para proponer sinergias y compartir costos de proyectos comunes.',
        },
        'B': {
          feedback_red: 'Demostró habilidad política y visión sistémica sobresaliente. Transformó una amenaza presupuestaria en una oportunidad de cooperación interárea y optimización de recursos compartidos.',
          causal_trace: 'Trazabilidad Causal: Alta Cognición Social (C6) e Influencia Relacional (C7). Destrabe de tensiones mediante alianzas estratégicas horizontales.',
          feedback_green: 'Conducta Óptima: Reunirte en privado con el Gerente de Marketing para proponer sinergias y compartir costos de proyectos comunes.',
        },
        'C': {
          feedback_red: 'Aceptar pasivamente el recorte reduciendo entregables protege la operación interna, pero reduce la visibilidad y el posicionamiento estratégico de su gerencia ante la organización.',
          causal_trace: 'Trazabilidad Causal: Baja combatividad comercial (SAC atenuado) y tendencia a replegarse en silos defensivos ante fricciones corporativas.',
          feedback_green: 'Reunirte en privado con el Gerente de Marketing para proponer sinergias y compartir costos de proyectos comunes.',
        },
        'D': {
          feedback_red: 'El escalamiento jerárquico frontal ante la Gerencia General fractura la relación con Finanzas y transmite rigidez ante las prioridades corporativas.',
          causal_trace: 'Trazabilidad Causal: Reactividad bajo presión (Baja C5). Dificultad para gestionar la política interna con sutileza diplomática.',
          feedback_green: 'Reunirte en privado con el Gerente de Marketing para proponer sinergias y compartir costos de proyectos comunes.',
        },
      },
    },
    '4': {
      title: 'Caso 4: El Desempeño del Colaborador Estrella',
      dilemma: `"${ans.scenario || 'Tu principal referente técnico genera resultados excepcionales, pero muestra conductas despectivas hacia pares juniors...'}"`,
      options: {
        'A': {
          feedback_red: 'Firmeza directiva impecable. Dejar en claro que las competencias técnicas no justifican la toxicidad cultural protege la cohesión y el rendimiento a largo plazo de todo el equipo.',
          causal_trace: 'Trazabilidad Causal: Valentía gerencial y gobierno ético (C5 y C3). Priorización de la sostenibilidad cultural por sobre el talento individual tóxico.',
          feedback_green: 'Conducta Óptima: Tener una conversación directa estableciendo que las conductas tóxicas son innegociables, condicionando sus incentivos al trato interpersonal.',
        },
        'B': {
          feedback_red: 'Aislar al colaborador estrella soluciona temporalmente el roce inmediato, pero normaliza la impunidad del talento tóxico y crea resentimiento en el resto del equipo.',
          causal_trace: 'Trazabilidad Causal: Evasión del conflicto interpersonal directo; preferencia por soluciones cosméticas para no enfrentar la conversación difícil.',
          feedback_green: 'Tener una conversación directa estableciendo que las conductas tóxicas son innegociables, condicionando sus incentivos al trato interpersonal.',
        },
        'C': {
          feedback_red: 'Enfoque formativo y empático. Apuesta por la transformación del colaborador, aunque debe ser respaldado por plazos claros para que el equipo no interprete debilidad directiva.',
          causal_trace: 'Trazabilidad Causal: Elevada orientación al desarrollo de personas (C3) combinada con paciencia analítica para salvar al talento clave.',
          feedback_green: 'Acompañar el coaching con métricas objetivas de clima interno y evaluación 360° en plazos no mayores a 60 días.',
        },
        'D': {
          feedback_red: 'Tolerar el maltrato por asegurar los KPIs del trimestre es uno de los descarriladores directivos más graves: fuga de talento junior y erosión de autoridad moral.',
          causal_trace: 'Trazabilidad Causal: Hiperactivación SAC en métricas de corto plazo; anulación total de la lectura ética y de retención de talento.',
          feedback_green: 'Tener una conversación directa estableciendo que las conductas tóxicas son innegociables, condicionando sus incentivos al trato interpersonal.',
        },
      },
    },
    '5': {
      title: 'Caso 5: Desalineación de un Equipo Clave en el Q3',
      dilemma: `"${ans.scenario || 'El área de tecnología detiene la implementación de su proyecto acusando falta de especificaciones detalladas, lo que compromete sus KPIs anuales...'}"`,
      options: {
        'A': {
          feedback_red: 'Usted priorizó la resolución técnica inmediata (fuerza bruta y micro-gestión) sacrificando el capital político a mediano plazo y asumiendo un costo personal insostenible. Esta es la raíz de su baja C6. Cognición Social.',
          causal_trace: 'Trazabilidad Causal: Este comportamiento es el síntoma directo de su perfil biológico (Alto SAC / Bajo SIC). Su cerebro priorizó la "recompensa" de resolver el problema rápido (SAC), anulando el "freno" analítico necesario para leer el riesgo político de su acción (SIC).',
          feedback_green: 'Agendar una reunión 1:1 de 15 minutos con el líder de tecnología para destrabar el bloqueo político, ajustar expectativas mutuamente y empoderar a los mandos medios para resolver los detalles técnicos sin escalar ni sobrecargarse.',
        },
        'B': {
          feedback_red: 'Despliegue de alta madurez directiva. Al buscar una solución relacional 1:1 antes de escalar formalmente, usted preserva el capital político y fomenta la autonomía técnica de los mandos medios.',
          causal_trace: 'Trazabilidad Causal: Calibración balanceada SAC/SIC. El sistema analítico anticipó las consecuencias políticas adversas de una confrontación pública, conteniendo la reactividad y buscando alineación transversal.',
          feedback_green: 'Conducta Óptima (Nivel 3): Agendar una reunión 1:1 de 15 minutos con el líder de tecnología para destrabar el bloqueo político, ajustar expectativas y empoderar a los mandos medios sin sobrecargarse.',
        },
        'C': {
          feedback_red: 'Usted recurrió a la formalidad burocrática y defensiva. Al levantar actas y convocar a Calidad, institucionaliza el conflicto y desvía la energía hacia auditorías de culpas en lugar de construir puentes de solución pragmática.',
          causal_trace: 'Trazabilidad Causal: Hiperactivación de defensa regulatoria (Alto SIC defensivo). El temor al impacto en KPIs propios gatilla una respuesta procedimental rígida que debilita las alianzas políticas interáreas.',
          feedback_green: 'Agendar una reunión 1:1 de 15 minutos con el líder de tecnología para destrabar el bloqueo político, ajustar expectativas mutuamente y empoderar a los mandos medios para resolver los detalles técnicos sin escalar ni sobrecargarse.',
        },
        'D': {
          feedback_red: 'Usted optó por absorber unilateralmente el desfase del cronograma y postergar la entrega para capacitar al equipo, cediendo ante la fricción en lugar de negociar compromisos mutuos de entrega técnica.',
          causal_trace: 'Trazabilidad Causal: Inhibición del vector de tracción (Bajo SAC en defensa de objetivos). Se sacrifica el momentum operativo y la credibilidad del roadmap para evadir la fricción política inmediata.',
          feedback_green: 'Agendar una reunión 1:1 de 15 minutos con el líder de tecnología para destrabar el bloqueo político, ajustar expectativas mutuamente y empoderar a los mandos medios para resolver los detalles técnicos sin escalar ni sobrecargarse.',
        },
      },
    },
    '6': {
      title: 'Caso 6: Oportunidad de Mercado vs. Estabilidad Operativa',
      dilemma: `"${ans.scenario || 'Surge un cliente corporativo dispuesto a pagar una prima del 40% si adaptan la solución a un nuevo estándar técnico en menos de 3 semanas...'}"`,
      options: {
        'A': {
          feedback_red: 'La captura inmediata de la prima del 40% alteró drásticamente el plan regular sin medir el estrés operativo ni el riesgo de incumplir con la cartera actual de clientes.',
          causal_trace: 'Trazabilidad Causal: Sesgo de codicia comercial (Alto SAC desregulado). Vulnerabilidad a perseguir oportunidades tácticas desestabilizando el negocio base.',
          feedback_green: 'Armar una célula temporal con recursos externos o consultores para atender la oportunidad sin desestabilizar la operación base.',
        },
        'B': {
          feedback_red: 'Excelente capacidad de negociación y contención de riesgos. No rechazó el valor económico pero exigió condiciones operativas realistas para no quebrar el estándar de calidad.',
          causal_trace: 'Trazabilidad Causal: Pensamiento sistémico y control de contingencias (C4 y C1). Fortaleza para poner límites constructivos al cliente.',
          feedback_green: 'Conducta Óptima: Condicionar la aceptación a un plazo de 6 semanas y realizar un análisis de impacto de riesgo operativo antes de firmar.',
        },
        'C': {
          feedback_red: 'Agilidad e innovación estructural. Crear una célula temporal aisló la operación base protegiendo el delivery regular mientras se capturaba el nuevo mercado de alto margen.',
          causal_trace: 'Trazabilidad Causal: Alta agilidad operativa y pensamiento arquitectural (C2). Habilidad para pivotar recursos de forma no traumática.',
          feedback_green: 'Conducta Óptima: Armar una célula temporal con recursos externos o consultores para atender la oportunidad sin desestabilizar la operación base.',
        },
        'D': {
          feedback_red: 'Rechazar de plano la oferta blindó el plan regular, pero evidenció aversión al cambio y resistencia para explorar nuevos modelos técnicos con una prima del 40%.',
          causal_trace: 'Trazabilidad Causal: Rigidez operativa y conservadurismo excesivo (Bajo SAC, Alto SIC). Pérdida de oportunidades de crecimiento empresarial.',
          feedback_green: 'Evaluar esquemas de células temporales para absorber proyectos de alta prima sin perjudicar el plan anual.',
        },
      },
    },
  };

  const selectedCalibration = caseCalibrations[caseIdStr] || caseCalibrations['5'];
  const optFeedback = selectedCalibration.options[optId] || selectedCalibration.options['A'];

  const caseTitle = ans.caseTitle
    ? (ans.caseTitle.startsWith('Caso') ? ans.caseTitle : `Caso ${ans.caseId}: ${ans.caseTitle}`)
    : selectedCalibration.title;

  const rawDesc = ans.optionDescription || ans.optionTitle || 'Respuesta registrada por el evaluado';
  const cleanDesc = rawDesc.replace(/^["“”']+|["“”']+$/g, '').trim();

  return {
    case_id: caseIdStr,
    title: caseTitle,
    dilemma: `"${(ans.scenario || selectedCalibration.dilemma).replace(/^["“”']+|["“”']+$/g, '')}"`,
    action_text: `"${cleanDesc}"`,
    feedback_red: optFeedback.feedback_red,
    causal_trace: optFeedback.causal_trace,
    feedback_green: optFeedback.feedback_green,
  };
}

const MOCK_DATA: CalculatedResults = {
  client: {
    nombre: 'Mauricio',
    apellido: 'Valenzuela',
    stratum_name: 'C-Level / Director',
    evaluated_at: 'Octubre 2026'
  },
  metrics: {
    sac_score: 85,
    sic_score: 30,
    sac_label: 'Alta (85%)',
    sic_label: 'Baja (30%)',
    profile_reading: 'Tu brecha (Alto SAC 85% / Bajo SIC 30%) indica que tu cerebro premia fuertemente el avance rápido y la consecución de objetivos técnicos, pero subestima los riesgos políticos o el desgaste relacional del equipo. Tu reto como líder no es perder velocidad o cambiar quien eres, sino instalar "espejos retrovisores" sistemáticos para no dejar "heridos" en tu afán por la ejecución.',
    global_score: 60,
    global_sten: 6,
    z_score: 0.67,
    audit_verdict: 'TRACCIÓN CONDICIONADA A AJUSTES'
  },
  competencies: [
    { id: 'C1', name: 'Juicio Crítico y Ambigüedad', category: 'Cognitivo', percentile: 88, sten_score: 8, color_category: 'green', aspiration_score: 85, quadrant: 'key_strength', description: 'Capacidad para procesar información incompleta y tomar decisiones asertivas sin parálisis por análisis.', business_impact: 'Aceleras los tiempos de salida al mercado al tomar decisiones técnicas correctas en entornos de datos incompletos.', career_impact: 'Eres percibido por la Alta Dirección como un "solucionador" confiable durante las crisis operativas.' },
    { id: 'C2', name: 'Agilidad Operativa (Stagility)', category: 'Ejecución', percentile: 70, sten_score: 7, color_category: 'gray', aspiration_score: 20, quadrant: 'underutilized', description: 'Habilidad para traducir la estrategia en sistemas escalables y pivotar recursos rápidamente.', business_impact: 'Mantienes la estabilidad de los procesos, pero ante cambios abruptos, tu área tarda ligeramente más en pivotar estructuras rígidas.', career_impact: 'Garantizas consistencia, pero podrías quedar fuera de la vanguardia si te aferras excesivamente a los planes iniciales.' },
    { id: 'C3', name: 'Mentoring Directivo', category: 'Personas', percentile: 60, sten_score: 6, color_category: 'gray', aspiration_score: 30, quadrant: 'underutilized', description: 'Capacidad para desarrollar talento clave y transferir accountability a los mandos medios.', business_impact: 'Logras transferir conocimiento técnico, pero tiendes a retener las decisiones críticas en lugar de empoderar la autonomía del equipo.', career_impact: 'Corres riesgo de volverte indispensable operativamente, lo que paradójicamente frena tu ascenso al no tener sucesores listos.' },
    { id: 'C4', name: 'Pensamiento Sistémico', category: 'Estratégico', percentile: 80, sten_score: 8, color_category: 'green', aspiration_score: 75, quadrant: 'key_strength', description: 'Visión panorámica para entender cómo una decisión local impacta en la cadena de valor global.', business_impact: 'Excelente capacidad para prever cómo un cambio en un proceso afecta a otras áreas, mitigando retrabajos funcionales.', career_impact: 'Tu visión macro te posiciona naturalmente como un estratega capaz de dirigir unidades de negocio complejas.' },
    { id: 'C5', name: 'Regulación bajo Presión', category: 'Resiliencia', percentile: 55, sten_score: 5, color_category: 'gray', aspiration_score: 30, quadrant: 'low_priority', description: 'Estabilidad neuroemocional para mantener la claridad y contener al equipo en momentos de crisis.', business_impact: 'Bajo niveles extremos de estrés operativo, tu tensión personal puede traspasarse al equipo generando micro-parálisis funcionales.', career_impact: 'Para consolidar roles C-Level, requieres blindar tu reactividad y actuar como ancla de calma cuando el entorno se desestabiliza.' },
    { id: 'C6', name: 'Cognición Social', category: 'Personas', percentile: 15, sten_score: 2, color_category: 'red', aspiration_score: 85, quadrant: 'blind_spot', description: 'Habilidad para decodificar agendas ocultas, empatizar con stakeholders y leer el clima político.', business_impact: 'Proyectos técnicos clave sufren meses de retraso debido al "boicot pasivo" de áreas satélites que resienten imposiciones sin validación política.', career_impact: 'Sin capital político ni lectura de alianzas, la organización te encapsulará como un "experto técnico", frenando tu llegada a la dirección general.' },
    { id: 'C7', name: 'Influencia Relacional', category: 'Personas', percentile: 40, sten_score: 4, color_category: 'red', aspiration_score: 70, quadrant: 'blind_spot', description: 'Capacidad para persuadir, negociar y destrabar dependencias sin recurrir a la autoridad jerárquica formal.', business_impact: 'Inviertes excesiva energía tratando de convencer con lógica pura, ignorando que ciertas dependencias exigen persuasión emocional y validación relacional.', career_impact: 'El desgaste de "forzar" las cosas drena tu energía. Necesitas desarrollar un repertorio de influencia indirecta para no erosionar tu autoridad formal.' },
    { id: 'C8', name: 'Agilidad de Aprendizaje', category: 'Cognitivo', percentile: 65, sten_score: 6, color_category: 'gray', aspiration_score: 40, quadrant: 'low_priority', description: 'Velocidad para desaprender prácticas obsoletas y asimilar nuevos marcos conceptuales o tecnologías.', business_impact: 'Adoptas nuevas herramientas eficientemente, aunque prefieres validar la data a fondo antes de arriesgar la operación al cambio.', career_impact: 'Eres adaptable, pero para destacar como agente de transformación corporativa, debes tolerar cometer errores "tempranos" para acelerar el aprendizaje.' }
  ],
  lowest_competency: {
    id: 'C6',
    name: 'Cognición Social',
    percentile: 15
  },
  hasOperativeCompetencies: false,
  operativeCompetencyNames: [],
  sjt_case_spotlight: {
    case_id: '5',
    title: 'Caso 5: Desalineación de un equipo clave en el Q3',
    dilemma: '"El área de tecnología detiene la implementación de su proyecto acusando falta de especificaciones, lo que compromete sus KPIs anuales..."',
    action_text: '"Escalar el problema al CEO para forzar el cumplimiento y tomar control directo de las especificaciones faltantes trabajando con mi equipo el fin de semana."',
    feedback_red: 'Usted priorizó la resolución técnica inmediata (fuerza bruta y micro-gestión) sacrificando el capital político a mediano plazo y asumiendo un costo personal insostenible. Esta es la raíz de su baja C6. Cognición Social.',
    causal_trace: 'Trazabilidad Causal: Este comportamiento es el síntoma directo de su perfil biológico (Alto SAC / Bajo SIC). Su cerebro priorizó la "recompensa" de resolver el problema rápido (SAC), anulando el "freno" analítico necesario para leer el riesgo político de su acción (SIC).',
    feedback_green: 'Agendar una reunión 1:1 de 15 minutos con el líder de tecnología para destrabar el bloqueo político, ajustar expectativas mutuamente y empoderar a los mandos medios para resolver los detalles técnicos sin escalar ni sobrecargarse.'
  }
};

const PrintSheet: React.FC<{
  pageNumber: number;
  totalPages: number;
  clientName: string;
  isLast?: boolean;
  children: React.ReactNode;
}> = ({ pageNumber, totalPages, clientName, isLast = false, children }) => {
  return (
    <div className={`${isLast ? 'print-sheet-last' : 'print-sheet'} mb-10 print:mb-0`}>
      {/* CABECERA EDITORIAL EN TODAS LAS PÁGINAS */}
      <header className="hidden print:block w-full pb-2.5 mb-5 border-b-2 border-[#A9D42C] shrink-0">
        <div className="flex items-center justify-between">
          <img
            src="/logo-innova.png"
            alt="InnovaAgile"
            className="h-8 w-auto object-contain"
          />
          <span className="text-[9.5px] font-extrabold uppercase tracking-widest text-slate-500">
            Auditoría Competencias Ejecutivas M.E.S
          </span>
        </div>
      </header>

      {/* CUERPO CENTRAL CON AIRE CONTROLADO */}
      <div className="print-sheet-body flex-1 flex flex-col justify-start space-y-8 print:space-y-3.5 overflow-hidden">
        {children}
      </div>

      {/* PIE DE PÁGINA EDITORIAL FIJO AL FONDO DE LA LÁMINA */}
      <footer className="hidden print:block w-full pt-2.5 mt-5 border-t-2 border-[#A9D42C] shrink-0">
        <div className="flex justify-between items-center text-[9px] font-semibold text-slate-600">
          <span>Resultado Auditoría de Competencias Estratégicas {clientName}</span>
          <span className="font-extrabold text-slate-900">
            Página {pageNumber} de {totalPages}
          </span>
        </div>
      </footer>
    </div>
  );
};

export const ExecutiveReportView: React.FC<{ onNavigate?: (v: string) => void }> = ({ onNavigate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reportData, setReportData] = useState<CalculatedResults | null>(null);
  const [clientData, setClientData] = useState({ nombre: 'Mauricio Valenzuela', stratum: 'C-Level / Director' });
  const [operativeAspirations, setOperativeAspirations] = useState<string[]>([]);
  const OPERATIVE_DICT: Record<string, string> = {
    'C9': 'Planificación y Gestión del Tiempo',
    'C10': 'Manejo de reuniones para ganar tiempo',
    'C11': 'Foco en Métricas y Rendición de Cuentas',
    'C12': 'Asignación Óptima de Recursos',
    'C13': 'Gestión Constructiva del Conflicto',
    'C14': 'Liderazgo Transformacional y Visión Inspiradora',
    'C15': 'Delegación y Autonomía de Equipos',
    'C16': 'Innovación y Solución Creativa'
  };

  useEffect(() => {
    try {
      // 1. Cargar Reporte Calculado
      const storedReport = sessionStorage.getItem('mes_calculated_report');
      let baseReport: CalculatedResults | null = null;
      if (storedReport) {
        baseReport = JSON.parse(storedReport);
        setReportData(baseReport);
        if (baseReport?.client) {
          setClientData({
            nombre: `${baseReport.client.nombre} ${baseReport.client.apellido}`.trim() || 'Ejecutivo',
            stratum: baseReport.client.stratum_name || 'C-Level / Director',
          });
        }
      }

      // Cargar datos del cliente si no vinieron en el reporte
      const storedClient = sessionStorage.getItem('mes_client_data');
      if (storedClient && !baseReport?.client) {
        const parsed = JSON.parse(storedClient);
        setClientData({
          nombre: `${parsed.nombre} ${parsed.apellido}`.trim() || 'Ejecutivo',
          stratum:
            parsed.hierarchy_level === 1
              ? 'Jefatura / Operativo'
              : parsed.hierarchy_level === 2
              ? 'Gerencia / Táctico'
              : 'C-Level / Director',
        });
      }

      // Cargar respuestas dinámicas reales del Bloque 3 (SJT) desde sessionStorage
      const storedSjt = sessionStorage.getItem('mes_sjt_answers');
      if (storedSjt) {
        const parsedSjt = JSON.parse(storedSjt);
        const targetKey =
          parsedSjt['SJT_CASE_5'] ? 'SJT_CASE_5'
          : Object.keys(parsedSjt).find((k) => k.includes('5')) || Object.keys(parsedSjt)[0];

        const selectedAnswer = parsedSjt[targetKey];
        if (selectedAnswer) {
          const dynamicSpotlight = resolveSjtSpotlight(selectedAnswer);
          setReportData((prev) => {
            const base = prev || baseReport || MOCK_DATA;
            return {
              ...base,
              sjt_case_spotlight: dynamicSpotlight,
            };
          });
        }
      }

      // 2. Cargar Aspiraciones para el bloque operativo (soporta IDs C9..C16 y nombres completos)
      const selectedAsps = JSON.parse(sessionStorage.getItem('mes_selected_aspirations') || '[]');
      const operativeValues = Object.values(OPERATIVE_DICT);
      const operativeNames = selectedAsps
        .filter((item: string) => {
          const num = parseInt(String(item).replace('C', ''), 10);
          return (!isNaN(num) && num >= 9) || Boolean(OPERATIVE_DICT[item]) || operativeValues.includes(item);
        })
        .map((item: string) => OPERATIVE_DICT[item] || item);
      setOperativeAspirations(operativeNames);
    } catch (e) {}
  }, []);

  const activeData = reportData || MOCK_DATA;

  const allOperativeSelected = Array.from(
    new Set([
      ...(activeData.operativeCompetencyNames || []),
      ...operativeAspirations.map(item => OPERATIVE_DICT[item] || item)
    ].filter(Boolean))
  );

  const lowestCompetencyName =
    activeData.lowest_competency?.name ||
    [...activeData.competencies].sort((a, b) => a.percentile - b.percentile)[0]?.name ||
    'Cognición Social';

  useEffect(() => {
    if (!canvasRef.current || !activeData) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const radar = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['C1. Juicio', 'C2. Agilidad', 'C3. Mentoring', 'C4. Sistémico', 'C5. Regulación', 'C6. Cognición', 'C7. Influencia', 'C8. Aprendizaje'],
        datasets: [{
          label: 'Percentil de Desempeño',
          data: activeData.competencies.map(c => c.percentile),
          backgroundColor: 'rgba(169, 212, 44, 0.2)', borderColor: '#A9D42C', borderWidth: 2,
          pointBackgroundColor: '#1e293b', pointBorderColor: '#fff', pointHoverBackgroundColor: '#fff', pointHoverBorderColor: '#A9D42C'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1,
        layout: {
          padding: {
            top: 16,
            bottom: 16,
            left: 38,
            right: 38
          }
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            angleLines: { color: 'rgba(15, 23, 42, 0.12)' },
            grid: { color: 'rgba(15, 23, 42, 0.08)' },
            pointLabels: {
              font: { family: 'system-ui', size: 12, weight: 'bold' },
              color: '#334155',
              padding: 10
            },
            ticks: { stepSize: 20, display: false }
          }
        },
        plugins: { legend: { display: false } }
      }
    });
    return () => radar.destroy();
  }, [activeData]);

  const handlePrintPdf = () => {
    const prevTitle = document.title;
    const cleanName = (clientData.nombre || 'Ejecutivo').replace(/\s+/g, '_');
    document.title = `Auditoria_MES_${cleanName}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 1000);
  };

  const totalPages = 6;

  const renderCompetencyCard = (comp: any) => {
    let computedColor = 'gray';
    if (comp.percentile <= 35) computedColor = 'red';
    else if (comp.percentile >= 67) computedColor = 'green';

    const isRed = computedColor === 'red';
    const isGreen = computedColor === 'green';

    const borderLeftColor = isGreen ? 'border-l-[#A9D42C]' : isRed ? 'border-l-red-500' : 'border-l-slate-400';
    const titleColor = isGreen ? 'text-[#A9D42C]' : isRed ? 'text-red-500' : 'text-slate-500';
    const badgeClass = isRed ? 'bg-red-500 text-white shadow-sm' : isGreen ? 'bg-[#A9D42C]/20 text-[#86a821]' : 'bg-slate-200 text-slate-700';
    const barColor = isGreen ? 'bg-[#A9D42C]' : isRed ? 'bg-red-500' : 'bg-slate-500';
    const impactBg = isGreen ? 'bg-[#A9D42C]/10 border-[#A9D42C]/20' : isRed ? 'bg-red-50/50 border-red-100/50' : 'bg-slate-50/70 border-slate-100';

    return (
      <div key={comp.id} className={`border border-slate-200 border-l-4 ${borderLeftColor} rounded-xl bg-white shadow-sm p-8 print:p-3.5 print:mb-2 relative overflow-hidden`}>
        {isRed && <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-10 -mt-10 print:hidden"></div>}
        <div className="flex justify-between items-start mb-2 relative z-10">
          <div>
            <h3 className={`text-xl print:text-lg font-extrabold ${titleColor}`}>{comp.id}. {comp.name}</h3>
            <p className="text-slate-500 text-sm print:text-[10px] mt-1 italic">{comp.description}</p>
          </div>
          <div className="flex items-center gap-3">
            {isRed && <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest bg-red-50 border border-red-200 px-2 py-1 rounded hidden sm:inline">Descarrilador Crítico</span>}
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Desempeño</span>
            <span className={`text-sm print:text-xs font-bold px-3 py-1 rounded-full ${badgeClass}`}>Percentil {comp.percentile}</span>
          </div>
        </div>
        <div className="flex w-full mt-4 mb-4 h-4 print:h-2 gap-[2px] relative z-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((step) => (
            <div key={step} className={`flex-1 rounded-sm ${step <= comp.sten_score ? barColor : 'bg-slate-200'}`}></div>
          ))}
        </div>
        <div className={`grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-6 print:gap-4 text-sm print:text-[10px] p-5 print:p-3 rounded-lg border ${impactBg} relative z-10`}>
          <div>
            <p className="font-bold text-slate-900 mb-1">🏢 Impacto en P&L (Empresa)</p>
            <p className="text-slate-700 leading-tight">{comp.business_impact}</p>
          </div>
          <div>
            <p className="font-bold text-slate-900 mb-1">📈 Impacto en tu Carrera</p>
            <p className="text-slate-700 leading-tight">{comp.career_impact}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-[#f8fafc] text-[#1e293b] font-sans pb-20 print:bg-white print:pb-0">
      
      {/* HEADER FLOTANTE EN PANTALLA */}
      <div className="bg-slate-900 text-white p-4 sticky top-0 z-50 shadow-md flex justify-between items-center px-10 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-[#A9D42C]"></div>
          <span className="font-bold tracking-widest text-sm uppercase">INNOVAAGILE ASSESSMENT</span>
        </div>
        <div className="flex gap-4">
          <button onClick={handlePrintPdf} className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-semibold border border-slate-700 transition-all hover:-translate-y-0.5 shadow-sm">🖨 Imprimir / Guardar PDF</button>
          {onNavigate && (
            <button
              onClick={() => {
                sessionStorage.removeItem('mes_assessment_id');
                sessionStorage.removeItem('mes_authorized_license');
                sessionStorage.removeItem('mes_calculated_report');
                onNavigate('gatekeeper');
              }}
              className="bg-[#A9D42C] text-slate-900 px-5 py-2 rounded-md text-sm font-bold transition-all hover:-translate-y-0.5 shadow-sm"
            >
              Finalizar Sesión →
            </button>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-10 space-y-12 px-6 print:max-w-none print:m-0 print:p-0 print:space-y-0">

        {/* ================= PÁGINA 1: PORTADA + NUEVO PARADIGMA ================= */}
        <PrintSheet pageNumber={1} totalPages={totalPages} clientName={clientData.nombre}>
          {/* 1. INTRODUCCIÓN */}
          <section className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-12 shadow-sm print:p-7 print:shadow-none print:border-slate-300">
            <div className="flex justify-between items-start border-b border-slate-200 pb-8 mb-8 print:pb-5 print:mb-5">
              <div>
                <p className="text-[#86a821] font-bold text-sm print:text-xs tracking-widest uppercase mb-2 print:mb-1">REPORTE INDIVIDUAL DE COMPETENCIAS</p>
                <h1 className="text-5xl print:text-3xl font-extrabold text-slate-900 tracking-tight">Auditoría M.E.S.</h1>
                <p className="text-slate-500 text-lg print:text-sm mt-2 print:mt-1">Manager Execution Scan v6.1</p>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">CANDIDATO / EJECUTIVO</p>
                <p className="text-2xl print:text-xl font-bold text-slate-900">{clientData.nombre}</p>
                <p className="text-slate-500 text-sm print:text-xs mt-1">Baremo: {clientData.stratum}</p>
                <p className="text-slate-500 text-sm print:text-xs mt-1">📅 {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
            <div className="space-y-6 print:space-y-3 text-slate-700 text-lg print:text-sm leading-relaxed">
              <p>Este documento presenta su <strong>Perfil Neuroconductual de Ejecución</strong>. Ha sido generado mediante la triangulación de su perfil de personalidad (Big Five Ipsativo), su sensibilidad biológica al riesgo/recompensa (Modelo SIC/SAC) y su eficacia en escenarios de presión (Test de Juicio Situacional).</p>
              <p>A diferencia de las evaluaciones tradicionales, este modelo no mide intenciones ni conocimientos teóricos. Mide <strong>probabilidad de ejecución bajo estrés</strong> en las 8 competencias críticas que determinan la velocidad, la rentabilidad y la retención de talento en entornos de negocios complejos.</p>
            </div>
          </section>

          {/* 2. EL NUEVO PARADIGMA DEL LIDERAZGO */}
          <section className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-12 shadow-sm print:p-7 print:shadow-none print:border-slate-300">
            <div className="flex items-center gap-4 mb-8 print:mb-4">
              <div className="bg-slate-900 text-white p-3 print:p-2 rounded-lg"><svg className="w-6 h-6 print:w-5 print:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg></div>
              <h2 className="text-3xl print:text-xl font-bold text-slate-900">El Nuevo Paradigma del Liderazgo: Alta Tracción</h2>
            </div>
            <div className="space-y-6 print:space-y-3 text-slate-700 text-lg print:text-sm leading-relaxed mb-8 print:mb-5">
              <p>Bienvenido a su reporte M.E.S. Este documento no es una evaluación de personalidad tradicional ni califica sus conocimientos teóricos. Es una radiografía paramétrica de sus <strong>hábitos de ejecución y toma de decisiones bajo presión</strong>.</p>
              <p>En la economía actual, la agilidad no es un marco de trabajo, es una exigencia biológica y estratégica. El rol del líder contemporáneo ha mutado. Hoy, la Alta Dirección exige dominar exclusivamente <strong>tres roles estructurales y dos acciones críticas</strong>:</p>
            </div>
            <div className="grid grid-cols-2 gap-8 print:gap-5">
              <div className="border border-slate-200 rounded-xl p-8 print:p-5 bg-white">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 print:mb-3">LOS 3 ROLES ESTRUCTURALES</h3>
                <ul className="space-y-5 print:space-y-3 print:text-xs">
                  <li className="flex gap-3 items-start"><span className="text-[#A9D42C] font-bold text-xl print:text-base">1</span><p className="text-slate-700">Manejar y definir la <strong>dirección estratégica</strong> del negocio.</p></li>
                  <li className="flex gap-3 items-start"><span className="text-[#A9D42C] font-bold text-xl print:text-base">2</span><p className="text-slate-700">Asegurar la atracción y retención del <strong>mejor talento posible</strong>.</p></li>
                  <li className="flex gap-3 items-start"><span className="text-[#A9D42C] font-bold text-xl print:text-base">3</span><p className="text-slate-700">Proveer los medios para que su equipo se <strong>actualice y desarrolle</strong> permanentemente.</p></li>
                </ul>
              </div>
              <div className="bg-slate-900 rounded-xl p-8 print:p-5 text-white shadow-xl print:shadow-none">
                <h3 className="text-xs font-bold text-[#A9D42C] uppercase tracking-widest mb-6 print:mb-3">LAS 2 ACCIONES CRÍTICAS</h3>
                <ul className="space-y-6 print:space-y-4">
                  <li className="flex gap-3 items-start"><span className="text-[#A9D42C] text-2xl print:text-lg">⚡</span><div><p className="font-bold text-lg print:text-sm">Tomar Decisiones</p><p className="text-slate-400 text-sm print:text-xs mt-1">Velocidad y asertividad bajo alta incertidumbre y ambigüedad.</p></div></li>
                  <li className="flex gap-3 items-start"><span className="text-[#A9D42C] text-2xl print:text-lg">🌊</span><div><p className="font-bold text-lg print:text-sm">Adaptarse</p><p className="text-slate-400 text-sm print:text-xs mt-1">Pivotaje rápido ante cambios del entorno sin quebrar la moral operativa del equipo.</p></div></li>
                </ul>
              </div>
            </div>
          </section>
        </PrintSheet>

        {/* ================= PÁGINA 2: PILARES (2x2) + RESPALDO + SIC/SAC ================= */}
        <PrintSheet pageNumber={2} totalPages={totalPages} clientName={clientData.nombre}>
          {/* 3. PILARES DE COMPETENCIAS */}
          <section className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-12 shadow-sm text-center print:p-6 print:shadow-none print:border-slate-300">
            <h2 className="text-3xl print:text-xl font-bold text-slate-900 mb-4 print:mb-1.5">El Perfil del Líder de Alta Tracción</h2>
            <p className="text-slate-600 text-lg print:text-xs mb-12 print:mb-4 max-w-4xl mx-auto">El algoritmo agrupa las 8 competencias críticas en cuatro pilares fundamentales. Un ejecutivo que domina estos cuatro ejes garantiza agilidad para la compañía y un ascenso seguro en su carrera.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 print:grid-cols-2 gap-6 print:gap-4 text-left">
              <div className="border border-slate-200 rounded-xl p-6 print:p-4 bg-white flex flex-col h-full shadow-sm print:shadow-none"><div className="w-12 h-12 print:w-8 print:h-8 bg-blue-600 rounded-full flex items-center justify-center text-white mb-4 print:mb-1.5 mx-auto text-xl print:text-sm">♞</div><h3 className="text-center font-bold text-slate-900 text-lg print:text-sm mb-2 print:mb-1">Decisión y Estrategia</h3><p className="text-center text-slate-500 text-xs print:text-[11px] mb-6 print:mb-2 h-10 print:h-auto">Manejo de la incertidumbre y adaptación al entorno.</p><ul className="space-y-3 print:space-y-1 text-sm print:text-xs text-slate-700 mt-auto border-t border-slate-100 pt-4 print:pt-2 font-medium"><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>C1. Juicio Crítico</li><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>C8. Agilidad de Aprendizaje</li></ul></div>
              <div className="border border-slate-200 rounded-xl p-6 print:p-4 bg-white flex flex-col h-full shadow-sm print:shadow-none"><div className="w-12 h-12 print:w-8 print:h-8 bg-purple-600 rounded-full flex items-center justify-center text-white mb-4 print:mb-1.5 mx-auto text-xl print:text-sm">⚡</div><h3 className="text-center font-bold text-slate-900 text-lg print:text-sm mb-2 print:mb-1">Ejecución y Sistemas</h3><p className="text-center text-slate-500 text-xs print:text-[11px] mb-6 print:mb-2 h-10 print:h-auto">Traducción de ideas en resultados medibles y escalables.</p><ul className="space-y-3 print:space-y-1 text-sm print:text-xs text-slate-700 mt-auto border-t border-slate-100 pt-4 print:pt-2 font-medium"><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-600"></div>C2. Agilidad Operativa</li><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-600"></div>C4. Pensamiento Sistémico</li></ul></div>
              <div className="border border-slate-200 rounded-xl p-6 print:p-4 bg-white flex flex-col h-full shadow-sm print:shadow-none"><div className="w-12 h-12 print:w-8 print:h-8 bg-green-500 rounded-full flex items-center justify-center text-white mb-4 print:mb-1.5 mx-auto text-xl print:text-sm">⚙️</div><h3 className="text-center font-bold text-slate-900 text-lg print:text-sm mb-2 print:mb-1">Empoderamiento</h3><p className="text-center text-slate-500 text-xs print:text-[11px] mb-6 print:mb-2 h-10 print:h-auto">Capacidad para construir equipos autónomos.</p><ul className="space-y-3 print:space-y-1 text-sm print:text-xs text-slate-700 mt-auto border-t border-slate-100 pt-4 print:pt-2 font-medium"><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>C3. Mentoring Directivo</li><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>C5. Regulación bajo Presión</li></ul></div>
              <div className="border border-slate-200 rounded-xl p-6 print:p-4 bg-white flex flex-col h-full shadow-sm print:shadow-none"><div className="w-12 h-12 print:w-8 print:h-8 bg-orange-500 rounded-full flex items-center justify-center text-white mb-4 print:mb-1.5 mx-auto text-xl print:text-sm">🤝</div><h3 className="text-center font-bold text-slate-900 text-lg print:text-sm mb-2 print:mb-1">Política e Influencia</h3><p className="text-center text-slate-500 text-xs print:text-[11px] mb-6 print:mb-2 h-10 print:h-auto">Lectura de poder y destrabe de fricciones transversales.</p><ul className="space-y-3 print:space-y-1 text-sm print:text-xs text-slate-700 mt-auto border-t border-slate-100 pt-4 print:pt-2 font-medium"><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>C6. Cognición Social (ToM)</li><li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>C7. Influencia Relacional</li></ul></div>
            </div>
          </section>

          {/* 4. RESPALDO CIENTÍFICO */}
          <section className="bg-blue-50 border border-blue-100 rounded-2xl p-8 flex gap-6 items-center shadow-sm print:p-5 print:shadow-none print:border-slate-300">
            <div className="bg-blue-100 text-blue-600 p-4 print:p-2.5 rounded-full flex-shrink-0"><svg className="w-8 h-8 print:w-5 print:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg></div>
            <div>
              <h3 className="text-xl print:text-sm font-bold text-slate-900 mb-2 print:mb-1">El Respaldo Científico de su Diagnóstico</h3>
              <p className="text-slate-700 print:text-xs leading-snug">Las 8 competencias críticas evaluadas en este reporte provienen de los estudios sobre <em>Descarrilamiento Ejecutivo (Executive Derailment)</em> del <strong>Center for Creative Leadership (CCL)</strong> y estándares de la <strong>APA</strong>. Sus resultados no se basan en opiniones, sino que fueron extraídos matemáticamente mediante el modelo de <strong>Teoría de Respuesta al Ítem (TIRT)</strong>, cruzando su personalidad basal con sus decisiones reales en simulaciones de estrés.</p>
            </div>
          </section>

          {/* 5. SIC / SAC */}
          <section className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-12 shadow-sm print:p-6 print:shadow-none print:border-slate-300">
            <div className="mb-8 print:mb-3">
              <h2 className="text-3xl print:text-xl font-bold text-slate-900">Tu Motor Neurobiológico: Modelo SIC / SAC</h2>
              <p className="text-slate-600 mt-3 print:mt-1 text-lg print:text-xs leading-relaxed">Antes de analizar tus competencias, debemos entender cómo procesa tu cerebro las decisiones. Este modelo es descriptivo, no prescriptivo; <strong>no existe una biología "correcta" o "incorrecta"</strong>, sino un mapa de tus motivaciones primarias. Conocer si tu liderazgo opera impulsado por el "Acelerador" (recompensas) o por el "Freno" (mitigación de riesgos) te permitirá adecuar tu entorno para potenciar tu forma de liderar y protegerte del agotamiento.</p>
            </div>
            <div className="grid grid-cols-2 gap-10 print:gap-4">
              <div className="bg-white border border-slate-200 p-8 print:p-4 rounded-xl relative overflow-hidden shadow-sm print:shadow-none">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#A9D42C]/20 rounded-bl-full -mr-4 -mt-4 opacity-50"></div>
                <h3 className="text-xl print:text-sm font-bold text-slate-900 mb-2 print:mb-0.5">SAC (Sistema de Activación)</h3>
                <p className="text-sm print:text-[11px] text-slate-500 mb-4 print:mb-1.5 font-semibold uppercase tracking-wider">El Acelerador - Foco en Recompensas</p>
                <p className="text-slate-700 text-sm print:text-xs mb-6 print:mb-2">Mide tu sensibilidad biológica para detectar oportunidades, metas y logros. Un SAC alto genera líderes ambiciosos, rápidos y fuertemente orientados a la ejecución y la innovación.</p>
                <div className="mb-2 print:mb-1 flex justify-between text-sm print:text-xs font-bold"><span className="text-slate-500">Intensidad</span><span className="text-[#86a821]">{activeData.metrics.sac_score >= 70 ? 'Alta' : activeData.metrics.sac_score >= 40 ? 'Media' : 'Baja'} ({activeData.metrics.sac_score}%)</span></div>
                <div className="w-full bg-slate-100 rounded-full h-3 print:h-2"><div className="bg-[#A9D42C] h-3 print:h-2 rounded-full" style={{width: `${activeData.metrics.sac_score}%`}}></div></div>
              </div>
              <div className="bg-white border border-slate-200 p-8 print:p-4 rounded-xl relative overflow-hidden shadow-sm print:shadow-none">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-100 rounded-bl-full -mr-4 -mt-4 opacity-50"></div>
                <h3 className="text-xl print:text-sm font-bold text-slate-900 mb-2 print:mb-0.5">SIC (Sistema de Inhibición)</h3>
                <p className="text-sm print:text-[11px] text-slate-500 mb-4 print:mb-1.5 font-semibold uppercase tracking-wider">El Freno - Foco en Riesgos</p>
                <p className="text-slate-700 text-sm print:text-xs mb-6 print:mb-2">Mide tu sensibilidad biológica para detectar amenazas, errores o conflictos. Un SIC alto genera líderes cautelosos, analíticos y excelentes planificadores de contingencias operativas.</p>
                <div className="mb-2 print:mb-1 flex justify-between text-sm print:text-xs font-bold"><span className="text-slate-500">Intensidad</span><span className="text-indigo-500">{activeData.metrics.sic_score >= 70 ? 'Alta' : activeData.metrics.sic_score >= 40 ? 'Media' : 'Baja'} ({activeData.metrics.sic_score}%)</span></div>
                <div className="w-full bg-slate-100 rounded-full h-3 print:h-2"><div className="bg-indigo-400 h-3 print:h-2 rounded-full" style={{width: `${activeData.metrics.sic_score}%`}}></div></div>
              </div>
            </div>
            <div className="mt-8 print:mt-3 p-5 print:p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 text-sm print:text-xs shadow-sm print:shadow-none">
              <span className="font-bold text-slate-900">Lectura de tu Perfil Básico:</span> {activeData.metrics.profile_reading}
            </div>
          </section>
        </PrintSheet>

        {/* ================= PÁGINA 3: RADAR + C1 + C2 ================= */}
        <PrintSheet clientName={clientData.nombre} pageNumber={3} totalPages={6}>
          <section className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm print:p-3.5 print:mb-2 print:border-slate-300">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Desglose Paramétrico</h2>
            <p className="text-slate-500 mb-6 print:mb-1.5 text-sm">Evaluación profunda de las 8 Competencias Críticas de Ejecución.</p>

            {/* GRÁFICO RADAR AMPLIADO (540px online / 330px PDF) */}
            <div className="w-full flex justify-center my-4 print:my-1">
              <div className="radar-square-box">
                <canvas ref={canvasRef}></canvas>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm text-slate-600 print:p-2 print:text-[10px]">
              <span className="text-lg">ⓘ</span>
              <p><strong>Nota Metodológica:</strong> Un desempeño en zona gris (promedio, Percentil 45-74) no requiere intervención urgente. En el alto rendimiento, el liderazgo estratégico consiste en delegar sus zonas grises, apalancarse agresivamente en sus fortalezas (verde) y erradicar sus descarriladores críticos (rojo).</p>
            </div>
          </section>
          
          <div className="space-y-4 print:space-y-2">
            {activeData.competencies.slice(0, 2).map(renderCompetencyCard)}
          </div>
        </PrintSheet>

        {/* ================= PÁGINA 4: C3 A C6 (4 en una hoja) ================= */}
        <PrintSheet clientName={clientData.nombre} pageNumber={4} totalPages={6}>
          <div className="space-y-4 print:space-y-2">
            {activeData.competencies.slice(2, 6).map(renderCompetencyCard)}
          </div>
        </PrintSheet>

        {/* ================= PÁGINA 5: C7, C8 + SJT ================= */}
        <PrintSheet clientName={clientData.nombre} pageNumber={5} totalPages={6}>
          {/* Competencias Restantes */}
          <div className="space-y-4 print:space-y-3 mb-6 print:mb-4">
            {activeData.competencies.slice(6, 8).map(renderCompetencyCard)}
          </div>
          
          {/* SJT Movido a Página 5 para optimizar espacio */}
          <section className="bg-white/95 border border-slate-200/80 rounded-2xl p-10 shadow-sm print:p-5 print:border-slate-300 print:shadow-none">
            <h2 className="text-2xl print:text-lg font-bold text-slate-900 mb-1">Fricción en Vivo: Simulaciones de Estrés (SJT)</h2>
            <p className="text-slate-600 text-sm mb-4 print:mb-3 print:text-[10.5px] leading-relaxed">
              El algoritmo ha procesado la matriz completa de sus decisiones. A continuación, se expone <strong>un caso aislado</strong> donde su sistema conductual evidenció un riesgo de descarrilamiento operativo bajo presión.
            </p>
            <div className="bg-white border-l-4 border-red-500 p-6 rounded-r-xl shadow-sm print:p-3 print:shadow-none print:border-slate-200 print:border-l-red-500 print:border">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-red-500">POTENCIAL DE CRECIMIENTO OPERATIVO</span>
              <h3 className="text-lg font-black text-slate-900 mt-1 mb-2 print:text-sm">{activeData.sjt_case_spotlight.title}</h3>
              <p className="text-slate-600 italic text-sm print:text-[10px] mb-3">"{activeData.sjt_case_spotlight.dilemma}"</p>
              
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:p-2 mb-3">
                <p className="text-[9px] font-bold uppercase text-slate-500 mb-1">SU RESPUESTA (BAJO ESTRÉS SIMULADO):</p>
                <p className="text-slate-700 text-sm print:text-[10.5px] font-medium">{activeData.sjt_case_spotlight.action_text}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4 print:gap-3">
                <div className="bg-red-50/50 border border-red-100 rounded-lg p-4 print:p-2.5">
                  <p className="font-bold text-red-700 text-sm print:text-xs mb-1">Diagnóstico Algorítmico:</p>
                  <p className="text-red-700 text-xs print:text-[10px]">{activeData.sjt_case_spotlight.feedback_red}</p>
                  <div className="mt-2 bg-red-100/50 p-2 rounded text-[9.5px] print:text-[8.5px] text-red-800 font-medium">
                    {activeData.sjt_case_spotlight.causal_trace}
                  </div>
                </div>
                <div className="bg-lime-50/50 border border-lime-200 rounded-lg p-4 print:p-2.5">
                  <p className="font-bold text-[#6d881a] text-sm print:text-xs mb-1">Conducta Óptima (Nivel 3):</p>
                  <p className="text-[#6d881a] text-xs print:text-[10px]">{activeData.sjt_case_spotlight.feedback_green}</p>
                </div>
              </div>
            </div>
          </section>
        </PrintSheet>

        {/* ================= PÁGINA 6: MATRIZ COMPLETA + GLOSARIO C1-C8 + PRIORIDADES AZUL + CIERRE DIGITAL ================= */}
        <PrintSheet clientName={clientData.nombre} pageNumber={6} totalPages={6} isLast={true}>
          <div className="flex flex-col space-y-8 print:space-y-4">
            
            {/* 9. MATRIZ CARTESIANA DE DISCREPANCIA */}
            <section className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm print:p-5 print:border-slate-300 print:shadow-none">
              <div className="mb-6 print:mb-4">
                <h2 className="text-2xl print:text-xl font-bold text-slate-900 mb-1">Matriz Cartesiana de Discrepancia</h2>
                <p className="text-slate-500 text-sm print:text-[10.5px] leading-relaxed">
                  Este mapa visual cruza su nivel de Desempeño real vs. su Aspiración. Su propósito es revelar dónde está malgastando energía y dónde debe enfocar su desarrollo.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-10 print:gap-6 items-center">
                {/* Cuadro de la Matriz con Ejes a la Izquierda y Abajo (Sin solaparse con la columna derecha) */}
                <div className="flex justify-center pl-8 pb-6 pt-2 pr-4">
                  <div className="relative w-72 h-72 print:w-[230px] print:h-[230px] border-l-2 border-b-2 border-t border-r border-slate-300 bg-slate-50/30">
                    <div className="absolute top-1/2 left-0 w-full h-[1px] bg-slate-200"></div>
                    <div className="absolute left-1/2 top-0 h-full w-[1px] bg-slate-200"></div>
                    
                    {/* Eje Vertical a la IZQUIERDA para no chocar con los textos de la derecha */}
                    <span className="absolute top-1/2 -left-7 -translate-x-1/2 -translate-y-1/2 -rotate-90 text-[9px] font-extrabold text-slate-400 uppercase tracking-widest whitespace-nowrap">
                      DESEMPEÑO (PERCENTIL)
                    </span>
                    {/* Eje Horizontal ABAJO */}
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-extrabold text-slate-400 uppercase tracking-widest whitespace-nowrap">
                      ASPIRACIÓN (IMPORTANCIA)
                    </span>

                    <span className="absolute top-2 left-2 text-[9px] font-bold text-slate-400">Sobreinversión</span>
                    <span className="absolute top-2 right-2 text-[9px] font-bold text-[#86a821]">Zona de Maestría</span>
                    <span className="absolute bottom-2 left-2 text-[9px] font-bold text-slate-400">Zona Ciega</span>
                    <span className="absolute bottom-2 right-2 text-[9px] font-bold text-red-500">Fricción Crítica</span>
                    
                    {activeData.competencies.map(comp => {
                      let cColor = 'bg-slate-400';
                      if (comp.percentile <= 35) cColor = 'bg-red-500';
                      else if (comp.percentile >= 67) cColor = 'bg-[#A9D42C] text-slate-900';
                      return (
                        <div
                          key={comp.id}
                          className={`absolute w-6 h-6 print:w-5 print:h-5 rounded-full flex items-center justify-center text-[9px] print:text-[8px] font-extrabold text-white shadow-sm ${cColor}`}
                          style={{
                            left: `${comp.aspiration_score}%`,
                            top: `${100 - comp.percentile}%`,
                            transform: 'translate(-50%, -50%)'
                          }}
                        >
                          {comp.id}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Leyendas de Cuadrantes */}
                <div className="space-y-4 print:space-y-3">
                  <div className="flex gap-3">
                    <div className="w-4 h-4 rounded bg-[#A9D42C] shrink-0 mt-0.5"></div>
                    <div>
                      <h4 className="text-sm print:text-xs font-bold text-slate-900">Zona de Maestría (Superior Derecha)</h4>
                      <p className="text-xs print:text-[10px] text-slate-600 mt-0.5 leading-snug">Lo haces excelente y sabes que es vital. Mantén el rumbo.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-4 h-4 rounded bg-red-500 shrink-0 mt-0.5"></div>
                    <div>
                      <h4 className="text-sm print:text-xs font-bold text-slate-900">Zona de Fricción Crítica (Inferior Derecha)</h4>
                      <p className="text-xs print:text-[10px] text-slate-600 mt-0.5 leading-snug">Sabes que es vital para tu carrera, pero tu desempeño falla bajo estrés. Aquí centraremos el Mentoring.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-4 h-4 rounded bg-slate-400 shrink-0 mt-0.5"></div>
                    <div>
                      <h4 className="text-sm print:text-xs font-bold text-slate-900">Sobreinversión / Falsos Positivos (Superior Izquierda)</h4>
                      <p className="text-xs print:text-[10px] text-slate-600 mt-0.5 leading-snug">Lo haces bien por costumbre, pero ya no es estratégico para tu rol. Debes delegar.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-4 h-4 rounded bg-slate-200 shrink-0 mt-0.5 border border-slate-300"></div>
                    <div>
                      <h4 className="text-sm print:text-xs font-bold text-slate-900">Zona Ciega (Inferior Izquierda)</h4>
                      <p className="text-xs print:text-[10px] text-slate-600 mt-0.5 leading-snug">Ni lo haces bien, ni te importa mucho. Riesgo latente si tu entorno cambia.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* GLOSARIO DE REFERENCIA DE LAS 8 COMPETENCIAS DEBAJO DE LA MATRIZ */}
              <div className="mt-6 print:mt-4 pt-4 print:pt-3 border-t border-slate-200">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">
                  Referencia Rápida de Competencias Evaluadas en la Matriz:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2">
                  {activeData.competencies.map(comp => {
                    const dotColor = comp.percentile <= 35 ? 'bg-red-500' : comp.percentile >= 67 ? 'bg-[#A9D42C]' : 'bg-slate-400';
                    return (
                      <div key={comp.id} className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 print:px-2 print:py-1">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`}></span>
                        <span className="text-[11px] print:text-[9px] font-bold text-slate-800 truncate">
                          <strong>{comp.id}:</strong> {comp.name} <span className="text-slate-400 font-semibold">(P{comp.percentile})</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* BLOQUE CONDICIONAL EMPÁTICO COMPLETO EN FONDO AZUL (CON TODAS LAS SELECCIONADAS) */}
            {allOperativeSelected.length > 0 && (
              <section className="rounded-2xl p-8 print:p-5 shadow-sm border-l-4 border-l-blue-600 bg-blue-50/90 border border-blue-200">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-100 text-blue-700 p-3 print:p-2 rounded-full flex-shrink-0 mt-0.5">
                    <svg className="w-6 h-6 print:w-5 print:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl print:text-base font-extrabold text-blue-950 mb-2 print:mb-1.5">
                      Un Hallazgo sobre tus Prioridades Operativas
                    </h3>
                    <div className="space-y-3 print:space-y-1.5 text-blue-900 text-sm print:text-[10px] leading-relaxed print:leading-snug">
                      <p>
                        Notamos en tu selección que consideras vital enfocar tu desarrollo en{' '}
                        <strong className="font-extrabold text-blue-950 underline decoration-blue-400">
                          [{allOperativeSelected.join(' / ')}]
                        </strong>.
                      </p>
                      <p>
                        Estas son, sin duda, habilidades operativas fundamentales que sostienen la ejecución diaria de cualquier negocio. Sin embargo, el rol de Alta Dirección a menudo nos expone a un sesgo natural: refugiarnos en la táctica operativa porque es el terreno donde nos sentimos más seguros y en control.
                      </p>
                      <p>
                        Antes de nuestro encuentro, te invito a una breve reflexión de alto nivel:{' '}
                        <em>
                          ¿Es realmente esta habilidad el cuello de botella que frena tu impacto actual, o existen desafíos políticos y estratégicos más profundos que la urgencia del día a día no te permite abordar?
                        </em>
                      </p>
                      <p>
                        Queremos que este programa sea 100% a tu medida. Si tras analizarlo concluyes que dominar esta competencia es el eslabón clave para tu crecimiento, por supuesto que la integraremos como prioridad en tu ciclo de Mentoring.{' '}
                        <strong className="font-bold text-blue-950">
                          Agenda tu sesión de Kick-off y comenzaremos a trabajar exactamente por donde tú decidas que hay mayor valor corporativo.
                        </strong>
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 10. CIERRE Y CTA (VISIBLE EN INFORME DIGITAL, OCULTO EN IMPRESIÓN PDF) */}
            <section className="print:hidden bg-[#0F172A] rounded-2xl p-12 text-center text-white shadow-xl relative overflow-hidden">
              <div className="max-w-3xl mx-auto space-y-6 relative z-10">
                <h2 className="text-3xl font-black tracking-tight">
                  El dato no cambia la conducta. El hábito sí.
                </h2>
                <p className="text-slate-300 text-lg leading-relaxed">
                  Leer este reporte no altera tus circuitos neuronales. Para recablear tu{' '}
                  <strong className="text-white">
                    {activeData.lowest_competency?.name || 'liderazgo estratégico'}
                  </strong>{' '}
                  y destrabar tu crecimiento directivo, debes trasladar la consciencia a la acción diaria. Nuestro ecosistema digital te guiará durante los próximos 66 días para automatizar tu nueva forma de operar.
                </p>
                <div className="pt-2">
                  <a
                    href={BOOKING_CTA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-[#A9D42C] hover:bg-[#86a821] text-slate-900 font-bold text-lg px-10 py-4 rounded-xl shadow-lg transition-transform transform hover:scale-105"
                  >
                    Agenda una sesión para conversar sobre tu Auditoría
                  </a>
                </div>
              </div>
            </section>

          </div>
        </PrintSheet>

      </div>
    </div>
  );
};

export default ExecutiveReportView;
