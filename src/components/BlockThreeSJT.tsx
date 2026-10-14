"use client";
import React, { useState, useRef } from 'react';
import { saveAnswerTelemetry } from '@/lib/assessmentClient';

export interface SJTOption { id: string; title: string; description: string; }
export interface SJTCase { id: string; number: number; category: string; title: string; scenario: string; options: SJTOption[]; }

export const SJT_CASES: SJTCase[] = [
  {
    id: '1', number: 1, category: 'C1. JUICIO CRÍTICO Y AMBIGÜEDAD', title: 'Vulnerabilidad de Lanzamiento',
    scenario: 'Faltan 3 semanas para lanzar pasarela de liquidación. CISO reporta vulnerabilidad (riesgo multa severa). Corregir retrasa 45 días. VP Comercial advierte que posponer cancela el contrato del cliente clave (28% EBITDA). Comité espera decisión.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Autorizar salida aislando el módulo comprometido, asumir costo de descuento al cliente y fijar ventana de actualización improrrogable de 21 días.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Aplazar formalmente salida 45 días para subsanar. Asumir impacto comercial argumentando riesgo sistémico de solvencia legal superior a ingresos.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Encargar peritaje urgente a firma externa de ciberseguridad, aplazando decisión hasta contar con informe de certeza certificada que blinde técnicamente a la compañía.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Autorizar lanzamiento en fecha para asegurar ingresos. Implementar monitoreo 24/7 asumiendo responsabilidad ejecutiva de contener eventualidad operacional interna.' }
    ]
  },
  {
    id: '2', number: 2, category: 'C2. AGILIDAD ADAPTATIVA', title: 'Choque de Eficiencias',
    scenario: 'Proyecto clave NPS en curso. CEO exige recorte intempestivo 20% OPEX por caída macroeconómica, pero prohíbe degradar métricas. Recortar hace inviable mantener proveedores y soporte. Gerentes solicitan directrices.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Proteger canales críticos y cancelar desarrollos periféricos. Ejecutar reclasificación de gasto y renegociar con proveedores para blindar estándares esenciales.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Instruir congelar innovación y recortar linealmente contratos. Mantener exclusivamente soporte de emergencia hasta que restablezcan fondos el próximo año.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Cuestionar directriz en comité con datos. Solicitar formalmente al CEO que su unidad quede exceptuada o se reduzcan métricas del trimestre.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Confiar en madurez de gerentes y delegar autonomía de absorber el ajuste, empoderándolos para decidir dónde recortar sin comprometer sus evaluaciones.' }
    ]
  },
  {
    id: '3', number: 3, category: 'C3. MENTORING DIRECTIVO', title: 'Trampa del Experto',
    scenario: 'Mañana CEO aprueba CAPEX de US$12M. Usted delegó presentación a su sucesor. A 18 hrs revisa material: 65 láminas técnicas impecables, pero sin análisis financiero TIR/Repago. CFO lo rechazará. Gerente pregunta si aprueba versión.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Ejecutar calibración de 45 min para codiseñar tesis financiera. Guardar silencio sobre detalle técnico, focalizar al gerente en tres métricas y respaldarlo como expositor.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Aprobar documento respaldando autonomía técnica del colaborador. Advertirle que el comité es estricto y que se prepare para defender costos operacionales.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Cancelar participación del área en agenda mañana. Posponer solicitud presupuesto exigiendo que el proyecto cumpla estándares formales financieros.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Asumir personalmente reestructuración narrativa durante la noche para blindar fondos, asumiendo que ventana de inversión no admite error pedagógico.' }
    ]
  },
  {
    id: '4', number: 4, category: 'C4. PENSAMIENTO SISTÉMICO', title: 'Optimización Local',
    scenario: 'Usted lidera Compras con KPI de ahorro. Negocia ahorro de US$4.5M. Producción advierte que la varianza exigirá calibrar máquinas 30% más seguido, aumentando reclamos. Director exige firmar contrato hoy para meta.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Convocar fábrica y Controller para calcular costo neto integral. Autorizar piloto solo si Compras cede temporalmente parte del ahorro para financiar recalibración de planta.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Aprobar adquisición condicionada a blindaje contractual robusto. Exigir niveles de servicio y cláusula de retención de pagos al proveedor ante paralizaciones en producción.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Descartar nuevos proveedores y mantener costos tradicionales para blindar operación técnica frente a riesgo de reclamos, asumiendo incumplimiento de meta de ahorro.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Firmar nuevo contrato asegurando cumplimiento fiduciario de su unidad. Notificar formalmente por correo a fábrica sobre especificaciones del insumo para que ajusten procesos.' }
    ]
  },
  {
    id: '5', number: 5, category: 'C5. REGULACIÓN BAJO PRESIÓN', title: 'Falla Black Friday',
    scenario: 'Plataforma logística cae en el evento del año. CEO entra furioso a sala de crisis exigiendo culpables. Su equipo técnico está paralizado por pánico esperando directriz mientras las pérdidas suman millones por minuto.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Interrumpir pánico direccionando al comité a métricas. Asignar tres roles paralelos en 30 segundos: diagnóstico, contingencia y reporte, fijando revisión estricta a 15 minutos.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Focalizar energía en contener ansiedad del CEO y elaborar reporte institucional, delegando recuperación íntegramente en líder técnico bajo expectativa de restablecimiento autónomo.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Retirarse inmediatamente con dos ingenieros clave a sala aislada para evitar ruido político del CEO, focalizando cien por ciento en diagnóstico de código hasta tener solución.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Asumir control directo de teclados para garantizar recuperación inmediata, considerando que en crisis financiera responsabilidad técnica es indelegable.' }
    ]
  },
  {
    id: '6', number: 6, category: 'C6. COGNICIÓN SOCIAL (ToM)', title: 'Falso Consenso',
    scenario: 'Presenta plan de centralización que reduce autonomía regional 30%. Todos asienten y Finanzas aprueba cronograma. Usted nota que dos gerentes regionales influyentes cruzan miradas tensas, evitan contacto visual y guardan silencio atípico.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Suspender aprobación final del cronograma al detectar resistencia. Explicitar neutralmente frente al comité que el plan no avanzará hasta transparentar y evaluar riesgos no verbalizados.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Formalizar acuerdo asegurando respaldo financiero, anotando tensiones no verbales. Agendar reuniones individuales semana siguiente para escuchar reservas e intentar alinear políticamente.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Dar por aprobada reestructuración en acta. Asumir que cualquier reserva técnica de presupuesto era responsabilidad de gerentes, quienes debieron plantearla abiertamente.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Interpelar directamente a gerentes regionales frente a mesa directiva, exigiendo compromiso público inmediato con el cronograma corporativo para erradicar posibilidad de boicot.' }
    ]
  },
  {
    id: '7', number: 7, category: 'C7. INFLUENCIA RELACIONAL', title: 'Cortocircuito Compliance',
    scenario: 'Nuevo protocolo ciberseguridad añade 2 días a aprobaciones. VP Marketing (par poderoso) se lo salta firmando sin revisión para llegar a meta trimestral. Frenarlo arruina su meta; dejarlo expone empresa a multas.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Convocar urgentemente vicepresidente transparentando riesgo financiero. Diseñar mecanismo transitorio aprobación acelerada bajo umbrales preacordados, garantizando meta sin vulnerar gobernanza.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Pactar excepción formal aprobación rápida exclusivamente para campañas críticas, exigiendo a cambio respaldo político explícito del VP para expansión de presupuesto de su área próximo año.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Absorber internamente riesgo aumentando monitoreo silencioso sobre proveedores de Marketing. Evitar conflicto político frontal destructivo con par poderoso a final de trimestre.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Escalar incumplimiento a auditoría interna con evidencia. Solicitar congelamiento preventivo presupuesto comercial, argumentando que normativas de ciberseguridad son intransables.' }
    ]
  },
  {
    id: '8', number: 8, category: 'C8. AGILIDAD DE APRENDIZAJE', title: 'Canibalización de IA',
    scenario: 'Dirige Unidad B2B (70% utilidades). Descubren nueva IA externa que hace el trabajo 40% más rápido. Dominarla exige canibalizar ingresos inmediatos de su unidad estrella para no perder contra startups asiáticas en 24 meses.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Aislar célula operativa independiente para canibalizar activamente el servicio con clientes seleccionados. Asumir degradación de margen corto plazo como costo indispensable para capturar estándar.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Adoptar posición conservadora esperando competencia asuma costos de I+D. Tolerar pérdida ventana competitiva temprana apostando a adquirir tecnología cuando estándar demuestre rentabilidad.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Liderar transformación ágil radical desmantelando inmediatamente estructura tradicional. Obligar a migrar a nueva IA en 30 días, asumiendo vacío de atención a clientes como daño colateral aceptable.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Frenar transición argumentando prioridad fiduciaria de maximizar flujo caja tradicional hoy. Etiquetar la IA como inmadura e instruir a gerencias a enfocarse en optimizar eficiencia.' }
    ]
  },
  {
    id: '9', number: 9, category: 'C1. JUICIO CRÍTICO Y AMBIGÜEDAD', title: 'Lanzamiento bajo Incertidumbre',
    scenario: 'Dos informes externos arrojan proyecciones diametralmente opuestas sobre adopción de cliente. Su competidor lanza producto sustituto a fin de mes. Su equipo solicita postergar 6 semanas para un estudio econométrico definitivo.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Desestimar estudio y lanzar producto mínimo viable (MVP) con 50% de funcionalidades en segmento acotado. Establecer monitoreo diario para calibrar o retirar oferta.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Cancelar lanzamiento inmediato y aprobar estudio adicional exigiendo que el equipo trabaje turnos dobles para reducir el tiempo del informe a 3 semanas.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Convocar comité extraordinario con Directorio para presentar ambos informes y solicitar que los accionistas determinen formalmente si se asume el riesgo.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Lanzar el 100% del servicio inmediato con agresiva campaña de descuentos para bloquear al competidor, desestimando ambos informes por teóricos.' }
    ]
  },
  {
    id: '10', number: 10, category: 'C2. AGILIDAD ADAPTATIVA', title: 'Ruptura Cadena Suministro',
    scenario: 'Cambio normativo aduanero bloquea insumo crítico. El proceso de compras estándar para homologar nuevo proveedor tarda 45 días, causando detención de plantas y multas por USD 300,000.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Activar comité de crisis de 2 horas para definir dispensa temporal: autorizar proveedor local que cumpla 85% especificaciones bajo inspección lote a lote.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Instruir ajustes de cronograma reduciendo jornadas para dilatar stock existente, postergando la decisión hasta que Aduanas responda la apelación.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Apegarse al proceso de 45 días. Exigir a Legal redactar notificaciones de fuerza mayor y registrar cada hora perdida para defenderse de penalizaciones.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Autorizar unilateralmente compra directa a proveedor rápido mediante orden de pago urgente, instruyendo a las plantas operar a máxima capacidad para recuperar tiempo.' }
    ]
  },
  {
    id: '11', number: 11, category: 'C3. MENTORING DIRECTIVO', title: 'Error Crítico de Talento',
    scenario: 'Su gerente clave comete un error en licitación dejando margen negativo del 8%. El cliente adjudica el contrato. Su colaborador entra en pánico y le pide a usted que asuma la reunión de renegociación porque él perdió credibilidad.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Contener pánico y negarse a reemplazarlo. Codiseñar estrategia técnica, hacer simulación en oficina y acompañarlo a la reunión solo como observador silencioso.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Asumir toda la renegociación con el cliente diciéndole que no se preocupe, y absorber la pérdida financiera en el presupuesto sin exigir análisis de causa raíz.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Relevarlo de inmediato del proyecto, asumir la cuenta personalmente y enviarle un memo formal con copia a RRHH documentando el error técnico.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Reprenderlo severamente por negligencia, exigirle que resuelva el problema solo antes del viernes bajo amenaza de desvinculación, cortando comunicación.' }
    ]
  },
  {
    id: '12', number: 12, category: 'C4. PENSAMIENTO SISTÉMICO', title: 'Suboptimización Comercial',
    scenario: 'VP Comercial está por firmar contrato multimillonario que asegura año fiscal, pero concedió tiempos de entrega reducidos a la mitad que colapsarán capacidad de Operaciones, provocando penalizaciones con clientes históricos.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Mapear en matriz impacto cruzado del contrato. Presentar datos al Directorio para condicionar la firma a un escalonamiento de entregas que proteja el EBITDA total.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Desentenderse del problema comercial. Instruir a su equipo a cumplir estrictamente sus propios KPIs, advirtiendo por correo formal que no asumirán responsabilidad del colapso.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Felicitar al líder comercial en público y comprometer a su área a "hacer el máximo esfuerzo extraordinario", absorbiendo internamente la presión sin explicitar costos ocultos.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Oponerse frontalmente en el comité acusando al VP Comercial de irresponsabilidad y egoísmo financiero, provocando un quiebre interpersonal que polariza a la mesa.' }
    ]
  },
  {
    id: '13', number: 13, category: 'C5. REGULACIÓN BAJO PRESIÓN', title: 'Emboscada de Auditoría',
    scenario: 'En presentación trimestral al Directorio, el Gerente de Auditoría presenta diapositiva sorpresiva atribuyendo un sobrecosto del 18% a supuesta "negligencia operativa" de su área. El Directorio lo mira con hostilidad.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Ejecutar pausa de 4 segundos, mantener tono neutro y responder: "El desvío reportado es crítico. Dado que no fue consensuado previamente, solicito receso de 15 minutos para conciliar con el auditor".' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Extraer sus carpetas y pasar 45 minutos leyendo línea por línea planillas de cálculo técnicas para desmentir al auditor, saturando la sesión y desviando el foco.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Bajar la vista, ponerse visiblemente incómodo, asentir y decir que "revisará el tema después de la reunión", dejando la percepción de que la negligencia es real.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Interrumpir al auditor con vehemencia, descalificar su metodología frente al Directorio y enumerar públicamente los errores históricos de Auditoría para nivelar la disputa.' }
    ]
  },
  {
    id: '14', number: 14, category: 'C6. COGNICIÓN SOCIAL (ToM)', title: 'Resistencia Silenciosa',
    scenario: 'Lidera implementación de CRM. El Director de Operaciones asiente en reuniones apoyando al 100%. Pero en terreno, sus jefes no asisten a capacitaciones y retrasan credenciales alegando que "el sistema no se adapta".',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Agendar almuerzo 1:1 con el Director. Indagar sin reproches sobre pérdida de control: "Noto que el equipo percibe esto como auditoría. ¿Qué modificaciones necesitas para que consolide tu visibilidad?".' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Reconfigurar CRM para que Operaciones quede excluida de primera fase, reportando al Directorio que el proyecto se completó en las demás áreas aunque quede fragmentado.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Presentar en comité tabla de cumplimiento exponiendo con métricas rojas la inasistencia de Operaciones, pidiendo al CEO que emita directiva obligatoria de alineación.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Enviar correo enérgico con copia a plana ejecutiva acusando a mandos medios de Operaciones de negligencia e incompetencia digital por frenar el proyecto.' }
    ]
  },
  {
    id: '15', number: 15, category: 'C7. INFLUENCIA RELACIONAL', title: 'Destrabar Dependencia',
    scenario: 'El lanzamiento de su división depende de validación de Legal. La cola de espera es 20 días. Si espera, pierde exclusividad con socio clave. Gerente Legal resiente a comerciales que quieren "saltarse la ley por apuro".',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Reunirse con Gerente Legal con pre-revisión de riesgos: "Sé que priorizas blindar a la empresa. Si nos ayudas con 3 cláusulas críticas, mi área redacta anexos liberando a tus abogados".' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Enviar correo diario marcando el vencimiento del plazo, adjuntando estimación de pérdidas en dólares que sufrirá la empresa si Legal no acelera, copiando a los superiores.' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Resignarse a la cola de 20 días hábiles, aceptar la pérdida de oportunidad internacional y argumentar que "las políticas burocráticas de la empresa no permitieron avanzar".' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Acudir inmediatamente al Gerente General para que le ordene al Gerente Legal poner su contrato como prioridad uno, saltándose todos los canales regulares.' }
    ]
  },
  {
    id: '16', number: 16, category: 'C8. AGILIDAD DE APRENDIZAJE', title: 'Desaprender Modelo Propio',
    scenario: 'Hace 4 años diseñó modelo centralizado que redujo costos 25% y le valió su ascenso. Hoy, nuevos benchmarks demuestran que es lento y frustra a jóvenes. Su equipo defiende su metodología antigua por lealtad a usted.',
    options: [
      { id: 'A', title: 'ALTERNATIVA A', description: 'Reconocer públicamente ante el equipo que el modelo cumplió su ciclo. Nombrar a dos mandos medios jóvenes para co-liderar piloto de experimentación, participando usted como aprendiz.' },
      { id: 'B', title: 'ALTERNATIVA B', description: 'Implementar mejoras menores e incrementales al modelo antiguo para intentar optimizarlo, sosteniendo que "la metodología de base es sólida y solo requiere mayor disciplina".' },
      { id: 'C', title: 'ALTERNATIVA C', description: 'Descalificar herramientas emergentes argumentando que "son modas pasajeras no probadas", insistiendo en que el prestigio de su modelo original garantiza continuidad.' },
      { id: 'D', title: 'ALTERNATIVA D', description: 'Descartar todo su sistema original por decreto de un día para otro, obligar al equipo a usar la nueva tecnología sin capacitación y culparlos de "resistencia al cambio".' }
    ]
  }
];

export const BlockThreeSJT: React.FC<{ onNavigate: (v: string) => void }> = ({ onNavigate }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const startTimeRef = useRef<number>(Date.now());

  const currentCase = SJT_CASES[currentIndex];

  const handleSelect = async (optId: string) => {
    if (isTransitioning) return;
    setSelectedOption(optId);
    setIsTransitioning(true);

    const latencyMs = Date.now() - startTimeRef.current;
    const questionId = `SJT_CASE_${currentCase.id}`;

    try {
      const existingAnswers = JSON.parse(sessionStorage.getItem('mes_sjt_answers') || '{}');
      const chosenOpt = currentCase.options.find(o => o.id === optId);
      existingAnswers[questionId] = {
        caseId: currentCase.id,
        caseTitle: currentCase.title,
        scenario: currentCase.scenario,
        optionId: optId,
        optionTitle: chosenOpt?.title || '',
        optionDescription: chosenOpt?.description || '',
        latencyMs
      };
      sessionStorage.setItem('mes_sjt_answers', JSON.stringify(existingAnswers));
    } catch (e) {}

    await saveAnswerTelemetry({ blockId: 3, questionId, selectedOption: optId, latencyMs });

    setTimeout(() => {
      if (currentIndex < SJT_CASES.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
        setIsTransitioning(false);
        startTimeRef.current = Date.now();
      } else {
        onNavigate('block4');
      }
    }, 500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <header className="bg-[#0F172A] px-8 py-6 text-white flex justify-between items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#A9D42C]">Bloque 3 de 4</span>
          <h1 className="text-xl font-bold mt-1">Toma de Decisiones bajo Incertidumbre</h1>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-slate-400">Caso {currentIndex + 1} de {SJT_CASES.length}</span>
          <div className="w-24 bg-white/10 rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-[#A9D42C] h-full rounded-full transition-all duration-300" style={{ width: `${((currentIndex + 1) / SJT_CASES.length) * 100}%` }}></div>
          </div>
        </div>
      </header>
      <div className="p-8 space-y-6">
        <div className="space-y-2">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 bg-slate-100 px-2.5 py-1 rounded">Caso {currentCase.number}</span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight pt-1">{currentCase.title}</h2>
          <p className="text-slate-600 text-sm leading-relaxed pt-2">{currentCase.scenario}</p>
        </div>
        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">¿Cuál de las siguientes acciones representa con mayor precisión tu decisión como líder?</p>
          <div className={`space-y-3 ${isTransitioning ? 'pointer-events-none' : ''}`}>
            {currentCase.options.map(opt => {
              const isSelected = selectedOption === opt.id;
              return (
                <div key={opt.id} onClick={() => handleSelect(opt.id)} className={`p-5 rounded-xl border transition-all cursor-pointer flex items-start gap-4 ${isSelected ? 'border-[#A9D42C] bg-[#A9D42C]/10 ring-2 ring-[#A9D42C] shadow-sm' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'}`}>
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isSelected ? 'bg-[#A9D42C] text-[#0F172A]' : 'bg-slate-100 text-slate-500'}`}>{opt.id}</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-1">{opt.title}</h4>
                    <p className="text-sm text-slate-600 leading-snug">{opt.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default BlockThreeSJT;
