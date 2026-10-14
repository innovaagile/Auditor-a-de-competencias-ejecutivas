export interface CompetencyMetric {
  id: string;
  name: string;
  category: string;
  percentile: number;
  sten_score: number;
  color_category: 'green' | 'gray' | 'red';
  aspiration_score: number;
  quadrant: string;
  description: string;
  business_impact: string;
  career_impact: string;
}

export interface SjtSpotlight {
  case_id: string;
  title: string;
  dilemma: string;
  action_text: string;
  feedback_red: string;
  causal_trace: string;
  feedback_green: string;
}

export interface CalculatedResults {
  client: {
    nombre: string;
    apellido: string;
    stratum_name: string;
    evaluated_at: string;
  };
  metrics: {
    sic_score: number;
    sac_score: number;
    sic_label: string;
    sac_label: string;
    profile_reading: string;
    global_score: number;
    global_sten: number;
    z_score: number;
    audit_verdict: string;
  };
  competencies: CompetencyMetric[];
  lowest_competency: {
    id: string;
    name: string; // Sin el prefijo "CN."
    percentile: number;
  };
  hasOperativeCompetencies: boolean;
  operativeCompetencyNames: string[];
  sjt_case_spotlight: SjtSpotlight;
}

const COMPETENCY_MASTER: Record<string, { name: string; category: string; description: string; high_pnl: string; high_career: string; mid_pnl: string; mid_career: string; low_pnl: string; low_career: string }> = {
  C1: {
    name: 'Juicio Crítico y Ambigüedad',
    category: 'Cognitivo',
    description: 'Capacidad para procesar información incompleta y tomar decisiones asertivas sin parálisis por análisis.',
    high_pnl: 'Aceleras los tiempos de salida al mercado al tomar decisiones técnicas correctas en entornos de datos incompletos.',
    high_career: 'Eres percibido por la Alta Dirección como un "solucionador" confiable durante las crisis operativas.',
    mid_pnl: 'Tomas decisiones sólidas cuando hay datos disponibles, pero demoras la ejecución frente a escenarios de alta incertidumbre.',
    mid_career: 'Proyectas prudencia ejecutiva, aunque en momentos de disrupción otros líderes más veloces pueden capturar la iniciativa.',
    low_pnl: 'La búsqueda excesiva de certidumbre o las decisiones impulsivas generan cuellos de botella y costos de oportunidad severos.',
    low_career: 'Riesgo de ser percibido con parálisis por análisis o volatilidad de criterio ante el Directorio.'
  },
  C2: {
    name: 'Agilidad Operativa (Stagility)',
    category: 'Ejecución',
    description: 'Habilidad para traducir la estrategia en sistemas escalables y pivotar recursos rápidamente.',
    high_pnl: 'Reasignas recursos críticos con velocidad quirúrgica ante cambios del mercado, protegiendo el EBITDA.',
    high_career: 'Destacas como un líder todoterreno capaz de escalar operaciones y liderar transformaciones complejas.',
    mid_pnl: 'Mantienes la estabilidad de los procesos, pero ante cambios abruptos, tu área tarda ligeramente más en pivotar estructuras rígidas.',
    mid_career: 'Garantizas consistencia, pero podrías quedar fuera de la vanguardia si te aferras excesivamente a los planes iniciales.',
    low_pnl: 'La rigidez procedimental o la desorganización táctica impiden adaptar la operación a tiempo frente a crisis externas.',
    low_career: 'Tu gerencia puede ser percibida como un silo lento o reactivo frente a las demandas estratégicas del negocio.'
  },
  C3: {
    name: 'Mentoring Directivo',
    category: 'Personas',
    description: 'Capacidad para desarrollar talento clave y transferir accountability a los mandos medios.',
    high_pnl: 'Multiplicas la capacidad instalada de la empresa formando líderes autónomos que resuelven sin escalar problemas.',
    high_career: 'Construyes una línea de sucesión robusta que te habilita directamente para asumir roles de mayor envergadura.',
    mid_pnl: 'Logras transferir conocimiento técnico, pero tiendes a retener las decisiones críticas en lugar de empoderar la autonomía del equipo.',
    mid_career: 'Corres riesgo de volverte indispensable operativamente, lo que paradójicamente frena tu ascenso al no tener sucesores listos.',
    low_pnl: 'Alta dependencia operativa hacia tu figura; el equipo carece de criterio propio o sufre por micro-gestión constante.',
    low_career: 'Sobrecarga crónica de agenda que te atrapa en la operación diaria e impide tu proyección estratégica.'
  },
  C4: {
    name: 'Pensamiento Sistémico',
    category: 'Estratégico',
    description: 'Visión panorámica para entender cómo una decisión local impacta en la cadena de valor global.',
    high_pnl: 'Excelente capacidad para prever cómo un cambio en un proceso afecta a otras áreas, mitigando retrabajos funcionales.',
    high_career: 'Tu visión macro te posiciona naturalmente como un estratega capaz de dirigir unidades de negocio complejas.',
    mid_pnl: 'Optimizas bien los indicadores de tu propia área, aunque ocasionalmente transfieres fricciones involuntarias a departamentos vecinos.',
    mid_career: 'Eres visto como un gerente sólido en su vertical, pero requieres ampliar tu mirada transversal hacia el P&L corporativo.',
    low_pnl: 'La optimización aislada de tus metas locales genera sobrecostos ocultos y cuellos de botella en el resto de la cadena de valor.',
    low_career: 'El comité ejecutivo puede percibir una gestión enfocada en silos en lugar de una mentalidad de negocio integral.'
  },
  C5: {
    name: 'Regulación bajo Presión',
    category: 'Resiliencia',
    description: 'Estabilidad neuroemocional para mantener la claridad y contener al equipo en momentos de crisis.',
    high_pnl: 'Actúas como un amortiguador emocional en crisis severas, manteniendo al equipo enfocado en métricas y contención rápida.',
    high_career: 'Transmites una templanza de nivel C-Suite que genera alta confianza en el Directorio durante tormentas corporativas.',
    mid_pnl: 'Bajo niveles extremos de estrés operativo, tu tensión personal puede traspasarse al equipo generando micro-parálisis funcionales.',
    mid_career: 'Para consolidar roles C-Level, requieres blindar tu reactividad y actuar como ancla de calma cuando el entorno se desestabiliza.',
    low_pnl: 'En escenarios de alta presión se producen respuestas defensivas, aislamiento o contagio de estrés que degradan la ejecución.',
    low_career: 'La reactividad visible bajo escrutinio erosiona tu autoridad ejecutiva frente a pares y superiores.'
  },
  C6: {
    name: 'Cognición Social',
    category: 'Personas',
    description: 'Habilidad para decodificar agendas ocultas, empatizar con stakeholders y leer el clima político.',
    high_pnl: 'Anticipas focos de resistencia cultural y desactivas boicots pasivos antes de que afecten la implementación de proyectos.',
    high_career: 'Manejas una lectura fina del poder organizacional que acelera la aprobación de tus iniciativas en el comité.',
    mid_pnl: 'Captas las dinámicas evidentes del equipo, pero puedes pasar por alto silencios incómodos o resistencias políticas sutiles.',
    mid_career: 'Logras avanzar por mérito técnico, aunque a veces te sorprenden bloqueos políticos que no detectaste a tiempo.',
    low_pnl: 'Proyectos técnicos clave sufren meses de retraso debido al "boicot pasivo" de áreas satélites que resienten imposiciones sin validación política.',
    low_career: 'Sin capital político ni lectura de alianzas, la organización te encapsulará como un "experto técnico", frenando tu llegada a la dirección general.'
  },
  C7: {
    name: 'Influencia Relacional',
    category: 'Personas',
    description: 'Capacidad para persuadir, negociar y destrabar dependencias sin recurrir a la autoridad jerárquica formal.',
    high_pnl: 'Destrabas cuellos de botella interdepartamentales mediante acuerdos de beneficio mutuo sin desgastar a la Gerencia General.',
    high_career: 'Posees un alto capital relacional que moviliza recursos de otras áreas hacia tus objetivos estratégicos.',
    mid_pnl: 'Consigues colaboración en situaciones normales, pero en conflictos de interés tiendes a ceder demasiado o escalar prematuramente.',
    mid_career: 'Tu influencia descansa más en la razón técnica que en la seducción política y negociación de intereses cruzados.',
    low_pnl: 'Inviertes excesiva energía tratando de convencer con lógica pura, ignorando que ciertas dependencias exigen persuasión emocional y validación relacional.',
    low_career: 'El desgaste de "forzar" las cosas drena tu energía. Necesitas desarrollar un repertorio de influencia indirecta para no erosionar tu autoridad formal.'
  },
  C8: {
    name: 'Agilidad de Aprendizaje',
    category: 'Cognitivo',
    description: 'Velocidad para desaprender prácticas obsoletas y asimilar nuevos marcos conceptuales o tecnologías.',
    high_pnl: 'Cuestionas tus propios modelos de éxito antes de que queden obsoletos, liderando la adopción temprana de innovación.',
    high_career: 'Alta adaptabilidad intelectual que te permite asumir desafíos en industrias o funciones completamente nuevas.',
    mid_pnl: 'Adoptas nuevas herramientas eficientemente, aunque prefieres validar la data a fondo antes de arriesgar la operación al cambio.',
    mid_career: 'Eres adaptable, pero para destacar como agente de transformación corporativa, debes tolerar cometer errores "tempranos" para acelerar el aprendizaje.',
    low_pnl: 'El apego a fórmulas pasadas frena la modernización del área y expone al negocio a ser superado por competidores más ágiles.',
    low_career: 'Riesgo de obsolescencia directiva al defender metodologías históricas frente a nuevas generaciones y tecnologías.'
  }
};

const OPERATIVE_COMPETENCIES: Record<string, string> = {
  C9: 'Planificación y Gestión del Tiempo',
  C10: 'Manejo de reuniones para ganar tiempo',
  C11: 'Foco en Métricas y Rendición de Cuentas',
  C12: 'Asignación Óptima de Recursos',
  C13: 'Gestión Constructiva del Conflicto',
  C14: 'Liderazgo Transformacional y Visión Inspiradora',
  C15: 'Delegación y Autonomía de Equipos',
  C16: 'Innovación y Solución Creativa'
};

const SJT_CASES_META: Record<string, { comp: string; title: string; dilemma: string; options: Record<string, string>; optimal_feedback: string }> = {
  '1': {
    comp: 'C1',
    title: 'Caso 1: Vulnerabilidad de Lanzamiento',
    dilemma: '"Faltan 3 semanas para lanzar pasarela de liquidación. CISO reporta vulnerabilidad. Corregir retrasa 45 días. VP Comercial advierte que posponer cancela el contrato del cliente clave (28% EBITDA)."',
    options: {
      A: 'Autorizar salida aislando el módulo comprometido, asumir costo de descuento al cliente y fijar ventana de actualización improrrogable de 21 días.',
      B: 'Aplazar formalmente salida 45 días para subsanar. Asumir impacto comercial argumentando riesgo sistémico de solvencia legal superior a ingresos.',
      C: 'Encargar peritaje urgente a firma externa de ciberseguridad, aplazando decisión hasta contar con informe de certeza certificada que blinde técnicamente a la compañía.',
      D: 'Autorizar lanzamiento en fecha para asegurar ingresos. Implementar monitoreo 24/7 asumiendo responsabilidad ejecutiva de contener eventualidad operacional interna.'
    },
    optimal_feedback: 'Autorizar la salida aislando el módulo comprometido, negociar una compensación táctica con el cliente y fijar una ventana de actualización improrrogable de 21 días para equilibrar EBITDA y riesgo.'
  },
  '2': {
    comp: 'C2',
    title: 'Caso 2: Choque de Eficiencias',
    dilemma: '"CEO exige recorte intempestivo de 20% OPEX por caída macroeconómica, pero prohíbe degradar métricas NPS. Recortar hace inviable mantener proveedores actuales."',
    options: {
      A: 'Proteger canales críticos y cancelar desarrollos periféricos. Ejecutar reclasificación de gasto y renegociar con proveedores para blindar estándares esenciales.',
      B: 'Instruir congelar innovación y recortar linealmente contratos. Mantener exclusivamente soporte de emergencia hasta que restablezcan fondos el próximo año.',
      C: 'Cuestionar directriz en comité con datos. Solicitar formalmente al CEO que su unidad quede exceptuada o se reduzcan métricas del trimestre.',
      D: 'Confiar en madurez de gerentes y delegar autonomía de absorber el ajuste, empoderándolos para decidir dónde recortar sin comprometer sus evaluaciones.'
    },
    optimal_feedback: 'Proteger los canales críticos de impacto en NPS, cancelar proyectos periféricos y renegociar activamente con proveedores para absorber el recorte sin dañar el core del negocio.'
  },
  '3': {
    comp: 'C3',
    title: 'Caso 3: Trampa del Experto',
    dilemma: '"Mañana el CEO aprueba CAPEX de US$12M. Usted delegó la presentación a su sucesor. A las 18 hrs revisa el material: 65 láminas técnicas impecables, pero sin análisis financiero TIR/Repago."',
    options: {
      A: 'Ejecutar calibración de 45 min para codiseñar tesis financiera. Guardar silencio sobre detalle técnico, focalizar al gerente en tres métricas y respaldarlo como expositor.',
      B: 'Aprobar documento respaldando autonomía técnica del colaborador. Advertirle que el comité es estricto y que se prepare para defender costos operacionales.',
      C: 'Cancelar participación del área en agenda mañana. Posponer solicitud presupuesto exigiendo que el proyecto cumpla estándares formales financieros.',
      D: 'Asumir personalmente reestructuración narrativa durante la noche para blindar fondos, asumiendo que ventana de inversión no admite error pedagógico.'
    },
    optimal_feedback: 'Realizar una sesión de calibración de 45 minutos para co-diseñar el resumen ejecutivo financiero (TIR/VAN) y mantener a su gerente como expositor titular frente al comité.'
  },
  '4': {
    comp: 'C4',
    title: 'Caso 4: Optimización Local',
    dilemma: '"Usted lidera Compras con KPI de ahorro y negocia rebaja de US$4.5M. Producción advierte que la varianza del nuevo insumo exigirá recalibrar máquinas 30% más seguido, aumentando reclamos."',
    options: {
      A: 'Convocar fábrica y Controller para calcular costo neto integral. Autorizar piloto solo si Compras cede temporalmente parte del ahorro para financiar recalibración de planta.',
      B: 'Aprobar adquisición condicionada a blindaje contractual robusto. Exigir niveles de servicio y cláusula de retención de pagos al proveedor ante paralizaciones en producción.',
      C: 'Descartar nuevos proveedores y mantener costos tradicionales para blindar operación técnica frente a riesgo de reclamos, asumiendo incumplimiento de meta de ahorro.',
      D: 'Firmar nuevo contrato asegurando cumplimiento fiduciario de su unidad. Notificar formalmente por correo a fábrica sobre especificaciones del insumo para que ajusten procesos.'
    },
    optimal_feedback: 'Evaluar el costo total para la compañía junto a Producción y Finanzas, compartiendo parte del ahorro presupuestario de Compras para financiar la adaptación técnica de las plantas.'
  },
  '5': {
    comp: 'C5',
    title: 'Caso 5: Falla en Black Friday',
    dilemma: '"La plataforma logística cae en el evento del año. El CEO entra furioso a la sala de crisis exigiendo culpables. Su equipo técnico está paralizado por pánico mientras las pérdidas suman millones."',
    options: {
      A: 'Interrumpir pánico direccionando al comité a métricas. Asignar tres roles paralelos en 30 segundos: diagnóstico, contingencia y reporte, fijando revisión estricta a 15 minutos.',
      B: 'Focalizar energía en contener ansiedad del CEO y elaborar reporte institucional, delegando recuperación íntegramente en líder técnico bajo expectativa de restablecimiento autónomo.',
      C: 'Retirarse inmediatamente con dos ingenieros clave a sala aislada para evitar ruido político del CEO, focalizando cien por ciento en diagnóstico de código hasta tener solución.',
      D: 'Asumir control directo de teclados para garantizar recuperación inmediata, considerando que en crisis financiera responsabilidad técnica es indelegable.'
    },
    optimal_feedback: 'Cortar la parálisis emocional asignando roles claros en 30 segundos (diagnóstico, contingencia y vocería hacia el CEO) con ciclos de control cada 15 minutos.'
  },
  '6': {
    comp: 'C6',
    title: 'Caso 6: Falso Consenso Regional',
    dilemma: '"Presenta un plan que reduce la autonomía regional en 30%. Todos asienten en la mesa, pero usted nota que dos gerentes regionales influyentes cruzan miradas tensas y guardan un silencio atípico."',
    options: {
      A: 'Suspender aprobación final del cronograma al detectar resistencia. Explicitar neutralmente frente al comité que el plan no avanzará hasta transparentar y evaluar riesgos no verbalizados.',
      B: 'Formalizar acuerdo asegurando respaldo financiero, anotando tensiones no verbales. Agendar reuniones individuales semana siguiente para escuchar reservas e intentar alinear políticamente.',
      C: 'Dar por aprobada reestructuración en acta. Asumir que cualquier reserva técnica de presupuesto era responsabilidad de gerentes, quienes debieron plantearla abiertamente.',
      D: 'Interpelar directamente a gerentes regionales frente a mesa directiva, exigiendo compromiso público inmediato con el cronograma corporativo para erradicar posibilidad de boicot.'
    },
    optimal_feedback: 'Detener el cierre formal en ese instante e invitar de forma neutral a transparentar los riesgos operativos no dichos antes de firmar un acuerdo que será saboteado en terreno.'
  },
  '7': {
    comp: 'C7',
    title: 'Caso 7: Cortocircuito con Compliance',
    dilemma: '"Un nuevo protocolo añade 2 días a las aprobaciones. El VP de Marketing (par poderoso) se lo salta para llegar a su meta trimestral. Frenarlo arruina su meta; dejarlo pasar expone a multas."',
    options: {
      A: 'Convocar urgentemente vicepresidente transparentando riesgo financiero. Diseñar mecanismo transitorio aprobación acelerada bajo umbrales preacordados, garantizando meta sin vulnerar gobernanza.',
      B: 'Pactar excepción formal aprobación rápida exclusivamente para campañas críticas, exigiendo a cambio respaldo político explícito del VP para expansión de presupuesto de su área próximo año.',
      C: 'Absorber internamente riesgo aumentando monitoreo silencioso sobre proveedores de Marketing. Evitar conflicto político frontal destructivo con par poderoso a final de trimestre.',
      D: 'Escalar incumplimiento a auditoría interna con evidencia. Solicitar congelamiento preventivo presupuesto comercial, argumentando que normativas de ciberseguridad son intransables.'
    },
    optimal_feedback: 'Abordar 1:1 al VP de Marketing transparentando el riesgo de multas y co-diseñar un carril de aprobación rápida (fast-track) bajo umbrales preacordados que cuide tanto su meta como el cumplimiento.'
  },
  '8': {
    comp: 'C8',
    title: 'Caso 8: Canibalización por IA',
    dilemma: '"Usted dirige la unidad que aporta el 70% de las utilidades. Surge una IA externa que hace el trabajo 40% más rápido. Dominarla exige canibalizar los ingresos inmediatos de su propia unidad estrella."',
    options: {
      A: 'Aislar célula operativa independiente para canibalizar activamente el servicio con clientes seleccionados. Asumir degradación de margen corto plazo como costo indispensable para capturar estándar.',
      B: 'Adoptar posición conservadora esperando competencia asuma costos de I+D. Tolerar pérdida ventana competitiva temprana apostando a adquirir tecnología cuando estándar demuestre rentabilidad.',
      C: 'Liderar transformación ágil radical desmantelando inmediatamente estructura tradicional. Obligar a migrar a nueva IA en 30 días, asumiendo vacío de atención a clientes como daño colateral aceptable.',
      D: 'Frenar transición argumentando prioridad fiduciaria de maximizar flujo caja tradicional hoy. Etiquetar la IA como inmadura e instruir a gerencias a enfocarse en optimizar eficiencia.'
    },
    optimal_feedback: 'Crear una célula autónoma para pilotear y canibalizar controladamente su propio servicio con clientes seleccionados, liderando la disrupción antes que la competencia.'
  },
  '9': {
    comp: 'C1',
    title: 'Caso 9: Lanzamiento bajo Incertidumbre',
    dilemma: '"Dos informes externos arrojan proyecciones opuestas sobre la adopción de clientes. Su competidor lanza a fin de mes, pero su equipo pide postergar 6 semanas para hacer otro estudio."',
    options: {
      A: 'Desestimar estudio y lanzar producto mínimo viable (MVP) con 50% de funcionalidades en segmento acotado. Establecer monitoreo diario para calibrar o retirar oferta.',
      B: 'Cancelar lanzamiento inmediato y aprobar estudio adicional exigiendo que el equipo trabaje turnos dobles para reducir el tiempo del informe a 3 semanas.',
      C: 'Convocar comité extraordinario con Directorio para presentar ambos informes y solicitar que los accionistas determinen formalmente si se asume el riesgo.',
      D: 'Lanzar el 100% del servicio inmediato con agresiva campaña de descuentos para bloquear al competidor, desestimando ambos informes por teóricos.'
    },
    optimal_feedback: 'Salir al mercado de inmediato con un MVP acotado al 50% y telemetría diaria para aprender con datos reales de clientes en lugar de seguir postergando por estudios teóricos.'
  },
  '10': {
    comp: 'C2',
    title: 'Caso 10: Ruptura en Cadena de Suministro',
    dilemma: '"Un cambio aduanero bloquea un insumo crítico. Homologar un proveedor nuevo por la vía regular tarda 45 días, lo que detendría las plantas generando multas por USD 300,000."',
    options: {
      A: 'Activar comité de crisis de 2 horas para definir dispensa temporal: autorizar proveedor local que cumpla 85% especificaciones bajo inspección lote a lote.',
      B: 'Instruir ajustes de cronograma reduciendo jornadas para dilatar stock existente, postergando la decisión hasta que Aduanas responda la apelación.',
      C: 'Apegarse al proceso de 45 días. Exigir a Legal redactar notificaciones de fuerza mayor y registrar cada hora perdida para defenderse de penalizaciones.',
      D: 'Autorizar unilateralmente compra directa a proveedor rápido mediante orden de pago urgente, instruyendo a las plantas operar a máxima capacidad para recuperar tiempo.'
    },
    optimal_feedback: 'Activar un protocolo de dispensa temporal en 2 horas, habilitando un proveedor alternativo al 85% de especificación con control de calidad reforzado lote a lote.'
  },
  '11': {
    comp: 'C3',
    title: 'Caso 11: Error Crítico de Talento',
    dilemma: '"Su gerente clave comete un error de cálculo dejando un contrato adjudicado con margen negativo del 8%. Entra en pánico y le pide que usted asuma la renegociación con el cliente."',
    options: {
      A: 'Contener pánico y negarse a reemplazarlo. Codiseñar estrategia técnica, hacer simulación en oficina y acompañarlo a la reunión solo como observador silencioso.',
      B: 'Asumir toda la renegociación con el cliente diciéndole que no se preocupe, y absorber la pérdida financiera en el presupuesto sin exigir análisis de causa raíz.',
      C: 'Relevarlo de inmediato del proyecto, asumir la cuenta personalmente y enviarle un memo formal con copia a RRHH documentando el error técnico.',
      D: 'Reprenderlo severamente por negligencia, exigirle que resuelva el problema solo antes del viernes bajo amenaza de desvinculación, cortando comunicación.'
    },
    optimal_feedback: 'Contener emocionalmente al gerente pero negarse a rescatarlo operativamente; preparar juntos la estrategia, simular la reunión y acompañarlo en silencio para que recupere su autoridad.'
  },
  '12': {
    comp: 'C4',
    title: 'Caso 12: Suboptimización Comercial',
    dilemma: '"El VP Comercial está por cerrar un contrato multimillonario, pero prometió tiempos de entrega reducidos a la mitad que colapsarán Operaciones y generarán multas con clientes actuales."',
    options: {
      A: 'Mapear en matriz impacto cruzado del contrato. Presentar datos al Directorio para condicionar la firma a un escalonamiento de entregas que proteja el EBITDA total.',
      B: 'Desentenderse del problema comercial. Instruir a su equipo a cumplir estrictamente sus propios KPIs, advirtiendo por correo formal que no asumirán responsabilidad del colapso.',
      C: 'Felicitar al líder comercial en público y comprometer a su área a "hacer el máximo esfuerzo extraordinario", absorbiendo internamente la presión sin explicitar costos ocultos.',
      D: 'Oponerse frontalmente en el comité acusando al VP Comercial de irresponsabilidad y egoísmo financiero, provocando un quiebre interpersonal que polariza a la mesa.'
    },
    optimal_feedback: 'Cuantificar en una matriz el impacto financiero cruzado y proponer en el comité un cronograma escalonado de entregas que viabilice la venta sin destruir la operación base.'
  },
  '13': {
    comp: 'C5',
    title: 'Caso 13: Emboscada de Auditoría',
    dilemma: '"En plena presentación trimestral al Directorio, el Gerente de Auditoría proyecta una lámina sorpresiva atribuyendo un sobrecosto del 18% a una supuesta negligencia de su área."',
    options: {
      A: 'Ejecutar pausa de 4 segundos, mantener tono neutro y responder: "El desvío reportado es crítico. Dado que no fue consensuado previamente, solicito receso de 15 minutos para conciliar con el auditor".',
      B: 'Extraer sus carpetas y pasar 45 minutos leyendo línea por línea planillas de cálculo técnicas para desmentir al auditor, saturando la sesión y desviando el foco.',
      C: 'Bajar la vista, ponerse visiblemente incómodo, asentir y decir que "revisará el tema después de la reunión", dejando la percepción de que la negligencia es real.',
      D: 'Interrumpir al auditor con vehemencia, descalificar su metodología frente al Directorio y enumerar públicamente los errores históricos de Auditoría para nivelar la disputa.'
    },
    optimal_feedback: 'Hacer una pausa de regulación de 4 segundos, responder con absoluta neutralidad reconociendo la importancia del dato y pedir un receso de 15 minutos para conciliar las cifras fuera del plenario.'
  },
  '14': {
    comp: 'C6',
    title: 'Caso 14: Resistencia Silenciosa',
    dilemma: '"Usted lidera la implementación de un nuevo CRM. El Director de Operaciones apoya formalmente en los comités, pero en terreno sus jefaturas no asisten y bloquean el despliegue."',
    options: {
      A: 'Agendar almuerzo 1:1 con el Director. Indagar sin reproches sobre pérdida de control: "Noto que el equipo percibe esto como auditoría. ¿Qué modificaciones necesitas para que consolide tu visibilidad?".',
      B: 'Reconfigurar CRM para que Operaciones quede excluida de primera fase, reportando al Directorio que el proyecto se completó en las demás áreas aunque quede fragmentado.',
      C: 'Presentar en comité tabla de cumplimiento exponiendo con métricas rojas la inasistencia de Operaciones, pidiendo al CEO que emita directiva obligatoria de alineación.',
      D: 'Enviar correo enérgico con copia a plana ejecutiva acusando a mandos medios de Operaciones de negligencia e incompetencia digital por frenar el proyecto.'
    },
    optimal_feedback: 'Abordar en privado 1:1 al Director de Operaciones para destrabar su temor a perder control político, adaptando los tableros del CRM para que refuercen su propia jefatura.'
  },
  '15': {
    comp: 'C7',
    title: 'Caso 15: Destrabar Dependencia Crítica',
    dilemma: '"Su lanzamiento depende de la validación de Legal, cuya fila de espera es de 20 días. Si espera, pierde la exclusividad comercial; pero Legal resiente las presiones de las áreas de negocio."',
    options: {
      A: 'Reunirse con Gerente Legal con pre-revisión de riesgos: "Sé que priorizas blindar a la empresa. Si nos ayudas con 3 cláusulas críticas, mi área redacta anexos liberando a tus abogados".',
      B: 'Enviar correo diario marcando el vencimiento del plazo, adjuntando estimación de pérdidas en dólares que sufrirá la empresa si Legal no acelera, copiando a los superiores.',
      C: 'Resignarse a la cola de 20 días hábiles, aceptar la pérdida de oportunidad internacional y argumentar que "las políticas burocráticas de la empresa no permitieron avanzar".',
      D: 'Acudir inmediatamente al Gerente General para que le ordene al Gerente Legal poner su contrato como prioridad uno, saltándose todos los canales regulares.'
    },
    optimal_feedback: 'Empatizar con el objetivo de resguardo del Gerente Legal y llevarle el trabajo pre-digerido, reduciendo su carga operativa a solo 3 cláusulas críticas para destrabar la firma en 48 horas.'
  },
  '16': {
    comp: 'C8',
    title: 'Caso 16: Desaprender el Modelo Propio',
    dilemma: '"Hace 4 años usted diseñó el modelo operativo que le valió su ascenso. Hoy los datos muestran que quedó lento y obsoleto, pero su equipo lo sigue defendiendo por lealtad a usted."',
    options: {
      A: 'Reconocer públicamente ante el equipo que el modelo cumplió su ciclo. Nombrar a dos mandos medios jóvenes para co-liderar piloto de experimentación, participando usted como aprendiz.',
      B: 'Implementar mejoras menores e incrementales al modelo antiguo para intentar optimizarlo, sosteniendo que "la metodología de base es sólida y solo requiere mayor disciplina".',
      C: 'Descalificar herramientas emergentes argumentando que "son modas pasajeras no probadas", insistiendo en que el prestigio de su modelo original garantiza continuidad.',
      D: 'Descartar todo su sistema original por decreto de un día para otro, obligar al equipo a usar la nueva tecnología sin capacitación y culparlos de "resistencia al cambio".'
    },
    optimal_feedback: 'Declarar públicamente que su propio modelo cumplió su ciclo histórico, empoderando a talentos jóvenes para liderar el piloto de reemplazo y adoptando usted un rol de aprendiz.'
  }
};

// Mapeo psicométrico de las 20 Tríadas Oficiales (T1 a T20) hacia Competencias C1..C8
export interface TriadWeightDef {
  isDerailer?: boolean;
  options: Record<string, string[]>;
}

/**
 * Función de Distribución Acumulada Normal Estándar Φ(z)
 * Aproximación polinómica de alta precisión de Abramowitz & Stegun (error absoluto < 7.5e-8).
 * Transforma un puntaje z estándar en su percentil normativo correspondiente.
 */
export function normalCDF(z: number): number {
  if (z < -7) return 0.00001;
  if (z > 7) return 0.99999;
  const t = 1.0 / (1.0 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-0.5 * z * z);
  const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? (1.0 - p) : p;
}

export const TRIAD_WEIGHTS: Record<string, TriadWeightDef> = {
  // Tríada 1
  T1: { options: { A: ['C2', 'C4'], B: ['C1', 'C8'], C: ['C6', 'C7'] } },
  // Tríada 2
  T2: { options: { A: ['C3', 'C6'], B: ['C2', 'C4'], C: ['C5', 'C1'] } },
  // Tríada 3
  T3: { options: { A: ['C1', 'C7'], B: ['C3', 'C6'], C: ['C8', 'C2'] } },
  // Tríada 4
  T4: { options: { A: ['C2', 'C4'], B: ['C5', 'C3'], C: ['C7', 'C6'] } },
  // Tríada 5 (Descarriladores: micromanagement / parálisis / impulsividad)
  T5: { isDerailer: true, options: { A: ['C3', 'C2'], B: ['C1', 'C4'], C: ['C5', 'C1'] } },
  // Tríada 6 (Descarriladores: avasallamiento / evasión / resistencia al cambio)
  T6: { isDerailer: true, options: { A: ['C5', 'C7'], B: ['C3', 'C6'], C: ['C8', 'C2'] } },
  // Tríada 7
  T7: { options: { A: ['C7', 'C1'], B: ['C6', 'C3'], C: ['C5', 'C1'] } },
  // Tríada 8
  T8: { options: { A: ['C2', 'C4'], B: ['C8', 'C1'], C: ['C3', 'C6'] } },
  // Tríada 9
  T9: { options: { A: ['C5', 'C8'], B: ['C7', 'C1'], C: ['C2', 'C4'] } },
  // Tríada 10
  T10: { options: { A: ['C8', 'C2'], B: ['C5', 'C1'], C: ['C7', 'C6'] } },
  // Tríada 11
  T11: { options: { A: ['C3', 'C6'], B: ['C8', 'C3'], C: ['C2', 'C4'] } },
  // Tríada 12
  T12: { options: { A: ['C7', 'C1'], B: ['C2', 'C4'], C: ['C5', 'C6'] } },
  // Tríada 13
  T13: { options: { A: ['C8', 'C3'], B: ['C6', 'C7'], C: ['C7', 'C6'] } },
  // Tríada 14
  T14: { options: { A: ['C2', 'C4'], B: ['C5', 'C1'], C: ['C3', 'C6'] } },
  // Tríada 15
  T15: { options: { A: ['C1', 'C7'], B: ['C8', 'C1'], C: ['C2', 'C4'] } },
  // Tríada 16 (Descarriladores: explosividad / dilación / micromanagement)
  T16: { isDerailer: true, options: { A: ['C5', 'C3'], B: ['C3', 'C1'], C: ['C3', 'C2'] } },
  // Tríada 17 (Descarriladores: parálisis / soberbia intuitiva / negación tecnológica)
  T17: { isDerailer: true, options: { A: ['C1', 'C4'], B: ['C6', 'C1'], C: ['C8', 'C2'] } },
  // Tríada 18 (Descarriladores: complacencia / impaciencia destructiva / sobre-consulta)
  T18: { isDerailer: true, options: { A: ['C7', 'C4'], B: ['C5', 'C2'], C: ['C1', 'C4'] } },
  // Tríada 19 (Descarriladores: hipercontrol por mail / interrupción / rigidez reglamentaria)
  T19: { isDerailer: true, options: { A: ['C3', 'C2'], B: ['C6', 'C7'], C: ['C2', 'C8'] } },
  // Tríada 20 (Descarriladores: feedback azucarado / delegar hacia arriba / perfeccionismo de forma)
  T20: { isDerailer: true, options: { A: ['C3', 'C7'], B: ['C1', 'C5'], C: ['C4', 'C2'] } },

  // Soporte retrocompatible para B1_TRIAD_1..6
  B1_TRIAD_1: { options: { A: ['C2', 'C4'], B: ['C1', 'C8'], C: ['C6', 'C7'] } },
  B1_TRIAD_2: { options: { A: ['C3', 'C6'], B: ['C2', 'C4'], C: ['C5', 'C1'] } },
  B1_TRIAD_3: { options: { A: ['C1', 'C7'], B: ['C3', 'C6'], C: ['C8', 'C4'] } },
  B1_TRIAD_4: { options: { A: ['C2', 'C4'], B: ['C5', 'C3'], C: ['C7', 'C6'] } },
  B1_TRIAD_5: { isDerailer: true, options: { A: ['C3', 'C2'], B: ['C1', 'C8'], C: ['C5', 'C4'] } },
  B1_TRIAD_6: { isDerailer: true, options: { A: ['C6', 'C5'], B: ['C3', 'C7'], C: ['C8', 'C2'] } }
};

export class AssessmentCalculationService {
  static calculateFullAssessment(input: {
    client: { nombre: string; apellido: string; hierarchy_level: number; stratum_name: string };
    rawResponses: Array<{ block_id: number; question_id: string; selected_option: string; latency_ms: number }>;
    normativeData?: { mean: number; stdDev: number };
  }): CalculatedResults {
    const { client, rawResponses } = input;

    // =========================================================================
    // 1. BLOQUE 1: PROCESAMIENTO TIRT (ELECCIÓN FORZADA / 20 TRÍADAS)
    // =========================================================================
    const rawTirt: Record<string, number> = {
      C1: 0, C2: 0, C3: 0, C4: 0, C5: 0, C6: 0, C7: 0, C8: 0
    };

    const block1 = rawResponses.filter(r => r.block_id === 1);
    for (const resp of block1) {
      try {
        const parsed = typeof resp.selected_option === 'string'
          ? JSON.parse(resp.selected_option)
          : resp.selected_option;

        // Normalizar clave de pregunta: T1..T20 o B1_TRIAD_1..6
        const key = resp.question_id.toUpperCase();
        const triadDef = TRIAD_WEIGHTS[key] || TRIAD_WEIGHTS['T' + resp.question_id.replace(/\D/g, '')];

        if (triadDef && parsed) {
          const isDerailer = Boolean(triadDef.isDerailer);
          const mostTargets = triadDef.options[parsed.most] || [];
          const leastTargets = triadDef.options[parsed.least] || [];

          if (isDerailer) {
            // En tríada de descarriladores:
            // Elegir un descarrilador como "Más" penaliza (-2.5)
            // Rechazarlo como "Menos" premia autorregulación (+1.5)
            for (const c of mostTargets) {
              rawTirt[c] = (rawTirt[c] || 0) - 2.5;
            }
            for (const c of leastTargets) {
              rawTirt[c] = (rawTirt[c] || 0) + 1.5;
            }
          } else {
            // En tríada constructiva:
            // "Más" suma preferencia (+2.0)
            // "Menos" resta preferencia (-2.0)
            for (const c of mostTargets) {
              rawTirt[c] = (rawTirt[c] || 0) + 2.0;
            }
            for (const c of leastTargets) {
              rawTirt[c] = (rawTirt[c] || 0) - 2.0;
            }
          }
        }
      } catch (e) {}
    }

    // Estandarización Z_TIRT: con 20 tríadas, dispersión esperada sigma ≈ 6.0
    const zTirt: Record<string, number> = {};
    for (const c of ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8']) {
      zTirt[c] = Math.max(-2.5, Math.min(2.5, rawTirt[c] / 6.0));
    }

    // =========================================================================
    // 2. BLOQUE 2: ESCALA NEUROCONDUCTUAL SIC / SAC (16 ÍTEMS LIKERT 1..4)
    // Con inversión oficial de puntaje en ítems 7, 8, 15 y 16 (score_inv = 5 - val)
    // =========================================================================
    let sacSum = 0;
    let sacCount = 0;
    let sicSum = 0;
    let sicCount = 0;

    const block2 = rawResponses.filter(r => r.block_id === 2);
    for (const resp of block2) {
      const numId = parseInt(resp.question_id.replace(/\D/g, ''), 10);
      let val = Number(resp.selected_option);
      if (isNaN(val)) {
        try { val = Number(JSON.parse(resp.selected_option)); } catch (e) { val = 2.5; }
      }
      if (val >= 1 && val <= 4) {
        // Regla oficial M.E.S. v6.1: Ítems 7, 8, 15 y 16 están invertidos
        const isInverted = numId === 7 || numId === 8 || numId === 15 || numId === 16;
        const effectiveVal = isInverted ? (5 - val) : val;

        if (numId >= 1 && numId <= 8) {
          sacSum += effectiveVal;
          sacCount++;
        } else if (numId >= 9 && numId <= 16) {
          sicSum += effectiveVal;
          sicCount++;
        }
      }
    }

    // Valores promedio y normalizados (10% a 98%)
    const sacAvg = sacCount > 0 ? sacSum / sacCount : 2.5;
    const sicAvg = sicCount > 0 ? sicSum / sicCount : 2.5;
    const sac_score = Math.min(98, Math.max(10, Math.round(((sacAvg - 1) / 3) * 88 + 10)));
    const sic_score = Math.min(98, Math.max(10, Math.round(((sicAvg - 1) / 3) * 88 + 10)));

    const getIntensityLabel = (score: number) => {
      if (score >= 67) return `Alta (${score}%)`;
      if (score >= 36) return `Media (${score}%)`;
      return `Baja (${score}%)`;
    };

    const sac_label = getIntensityLabel(sac_score);
    const sic_label = getIntensityLabel(sic_score);

    let profile_reading = '';
    if (sac_score >= 60 && sic_score < 50) {
      profile_reading = `Tu brecha (Alto SAC ${sac_score}% / Bajo SIC ${sic_score}%) indica que tu cerebro premia fuertemente el avance rápido y la consecución de objetivos, pero tiende a subestimar riesgos políticos o el desgaste relacional. Tu reto como líder es instalar "espejos retrovisores" sistemáticos para no dejar fricciones ocultas en tu afán por la ejecución.`;
    } else if (sic_score >= 60 && sac_score < 50) {
      profile_reading = `Tu configuración (Alto SIC ${sic_score}% / Moderado-Bajo SAC ${sac_score}%) refleja un liderazgo de alta prudencia fiduciaria, rigor analítico y mitigación de amenazas. Tu desafío directivo es evitar que el exceso de control o validación retrase la captura de oportunidades agresivas de mercado.`;
    } else if (sac_score >= 60 && sic_score >= 60) {
      profile_reading = `Presentas una co-activación intensa (SAC ${sac_score}% / SIC ${sic_score}%): operas con el acelerador y el freno presionados simultáneamente. Esto te otorga alta ambición con fuerte control de riesgos, pero conlleva un elevado desgaste neurobiológico y tensión interna en la toma de decisiones.`;
    } else {
      profile_reading = `Tu balance neuroconductual (SAC ${sac_score}% / SIC ${sic_score}%) muestra una reactividad regulada y pragmática. Mantienes cadencia estable sin sobrerreaccionar a las presiones del entorno, aunque en contextos hipercompetitivos podrías requerir inyectar mayor sentido de urgencia.`;
    }

    // Estandarización de SAC y SIC para la ecuación paramétrica
    const zSac = Math.max(-2.5, Math.min(2.5, (sacAvg - 2.5) / 0.6));
    const zSic = Math.max(-2.5, Math.min(2.5, (sicAvg - 2.5) / 0.6));

    // Modulador neuroconductual Z_SICSAC específico por competencia
    const zSicSac: Record<string, number> = {
      C1: 0.4 * zSac - 0.4 * Math.max(0, zSic - 0.5) - 0.3 * Math.abs(zSac - zSic),
      C2: 0.7 * zSac - 0.3 * zSic,
      C3: 0.3 * zSac - 0.4 * Math.abs(zSac - zSic),
      C4: 0.6 * zSic + 0.2 * zSac,
      C5: -0.6 * Math.abs(zSac - zSic) + 0.2 * (zSac + zSic),
      C6: 0.5 * zSic - 0.4 * Math.max(0, zSac - zSic),
      C7: 0.6 * zSac + 0.3 * zSic,
      C8: 0.7 * zSac - 0.4 * zSic,
    };

    // =========================================================================
    // 3. BLOQUE 3: 16 CASOS SJT (JUICIO SITUACIONAL DIRECTIVO)
    // =========================================================================
    const sjtWeights: Record<string, number> = { A: 2.0, B: 0.5, C: -1.0, D: -2.0 };
    const rawSjt: Record<string, number> = {
      C1: 0, C2: 0, C3: 0, C4: 0, C5: 0, C6: 0, C7: 0, C8: 0
    };
    const userSjtChoices: Record<string, string> = {};

    const block3 = rawResponses.filter(r => r.block_id === 3);
    for (const resp of block3) {
      const caseNum = resp.question_id.replace(/\D/g, '');
      const opt = resp.selected_option.replace(/"/g, '').trim().toUpperCase();
      userSjtChoices[caseNum] = opt;
      const meta = SJT_CASES_META[caseNum];
      if (meta && sjtWeights[opt] !== undefined) {
        rawSjt[meta.comp] = (rawSjt[meta.comp] || 0) + sjtWeights[opt];
      }
    }

    // Estandarización Z_SJT: cada competencia tiene 2 casos, rango [-4.0, +4.0], media 1.0, sigma 2.0
    const zSjt: Record<string, number> = {};
    for (const c of ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8']) {
      zSjt[c] = Math.max(-2.5, Math.min(2.5, ((rawSjt[c] || 0) - 1.0) / 2.0));
    }

    // =========================================================================
    // 4. ECUACIÓN PARAMÉTRICA S_obj(i) Y TRANSFORMACIÓN VÍA CDF NORMAL
    // S_obj(i) = (w1 · Z_SJT) + (w2 · Z_TIRT) + (w3 · Z_SICSAC)
    // w1 = 0.45, w2 = 0.40, w3 = 0.15 (Suma = 1.00)
    // =========================================================================
    const w1 = 0.45;
    const w2 = 0.40;
    const w3 = 0.15;

    const sObjScores: Record<string, number> = {};
    const compPercentiles: Record<string, number> = {};

    for (const compId of Object.keys(COMPETENCY_MASTER)) {
      const zs = zSjt[compId] || 0;
      const zt = zTirt[compId] || 0;
      const zn = Math.max(-2.5, Math.min(2.5, zSicSac[compId] || 0));

      const sObj = (w1 * zs) + (w2 * zt) + (w3 * zn);
      sObjScores[compId] = sObj;

      // Transformación vía Distribución Acumulada Normal Φ(sObj)
      const p = normalCDF(sObj) * 100;
      compPercentiles[compId] = Math.min(98, Math.max(5, Math.round(p)));
    }

    // =========================================================================
    // 5. BLOQUE 4: VECTOR DE ASPIRACIÓN (C1..C16)
    // =========================================================================
    let selectedAspirations: string[] = [];
    const block4 = rawResponses.find(r => r.block_id === 4);
    if (block4) {
      try {
        const parsed = JSON.parse(block4.selected_option);
        if (Array.isArray(parsed)) selectedAspirations = parsed;
      } catch (e) {}
    }

    const operativeIds = selectedAspirations.filter(id => {
      const n = parseInt(id.replace('C', ''), 10);
      return n >= 9 && n <= 16;
    });
    const hasOperativeCompetencies = operativeIds.length > 0;
    const operativeCompetencyNames = operativeIds.map(id => OPERATIVE_COMPETENCIES[id]).filter(Boolean);

    // =========================================================================
    // 6. CONSTRUIR LAS 8 COMPETENCIAS CON PERCENTILES, STENS Y REGLA ESTRICTA
    // Umbrales: 0-35 Red, 36-66 Gray, 67-100 Green
    // =========================================================================
    const competencies: CompetencyMetric[] = Object.keys(COMPETENCY_MASTER).map((compId, idx) => {
      const master = COMPETENCY_MASTER[compId];
      const sObj = sObjScores[compId];
      const percentile = compPercentiles[compId];
      const sten_score = Math.min(10, Math.max(1, Math.round(5.5 + 2.0 * sObj)));

      let color_category: 'red' | 'gray' | 'green' = 'gray';
      if (percentile <= 35) color_category = 'red';
      else if (percentile >= 67) color_category = 'green';

      const isAspired = selectedAspirations.includes(compId);
      const spreadOffset = (idx % 4) * 5 - 7;
      const aspiration_score = Math.min(92, Math.max(12, (isAspired ? 82 : 25) + spreadOffset));

      let quadrant = 'low_priority';
      if (percentile >= 50 && isAspired) quadrant = 'key_strength';
      else if (percentile < 50 && isAspired) quadrant = 'blind_spot';
      else if (percentile >= 50 && !isAspired) quadrant = 'underutilized';

      const business_impact = color_category === 'green' ? master.high_pnl : color_category === 'red' ? master.low_pnl : master.mid_pnl;
      const career_impact = color_category === 'green' ? master.high_career : color_category === 'red' ? master.low_career : master.mid_career;

      return {
        id: compId,
        name: master.name,
        category: master.category,
        percentile,
        sten_score,
        color_category,
        aspiration_score,
        quadrant,
        description: master.description,
        business_impact,
        career_impact
      };
    });

    // =========================================================================
    // 7. IDENTIFICAR LA COMPETENCIA MÁS BAJA (PUNTO CIEGO CRÍTICO REAL)
    // =========================================================================
    const sortedByLowest = [...competencies].sort((a, b) => a.percentile - b.percentile);
    const lowestComp = sortedByLowest[0];

    // =========================================================================
    // 8. SPOTLIGHT SJT DINÁMICO ATADO AL PUNTO CIEGO
    // =========================================================================
    const compToCases: Record<string, string[]> = {
      C1: ['1', '9'],
      C2: ['2', '10'],
      C3: ['3', '11'],
      C4: ['4', '12'],
      C5: ['5', '13'],
      C6: ['6', '14'],
      C7: ['7', '15'],
      C8: ['8', '16']
    };

    const candidateCases = compToCases[lowestComp.id] || ['6', '14'];
    let chosenCaseId = candidateCases[0];
    const optionRank: Record<string, number> = { D: 1, C: 2, B: 3, A: 4 }; // D es la peor (descarrilador)

    if (
      userSjtChoices[candidateCases[1]] &&
      (optionRank[userSjtChoices[candidateCases[1]]] || 99) < (optionRank[userSjtChoices[candidateCases[0]]] || 99)
    ) {
      chosenCaseId = candidateCases[1];
    }

    if (userSjtChoices[chosenCaseId] === 'A') {
      const worstGlobal = Object.keys(userSjtChoices).find(k => userSjtChoices[k] === 'D' || userSjtChoices[k] === 'C');
      if (worstGlobal) chosenCaseId = worstGlobal;
    }

    const spotMeta = SJT_CASES_META[chosenCaseId] || SJT_CASES_META['5'];
    const chosenOptKey = userSjtChoices[chosenCaseId] || 'C';
    const action_text = spotMeta.options[chosenOptKey] || spotMeta.options.C;
    const spotCompName = COMPETENCY_MASTER[spotMeta.comp]?.name || lowestComp.name;

    let feedback_red = '';
    if (chosenOptKey === 'D') {
      feedback_red = `Usted optó por una respuesta de descarrilamiento crítico (fuerza bruta, imposición unilateral o evasión directa), sacrificando la sostenibilidad del negocio y el capital relacional. Esta decisión explica el deterioro en su competencia de ${spotCompName}.`;
    } else if (chosenOptKey === 'C') {
      feedback_red = `Usted recurrió a una maniobra defensiva o burocrática para protegerse del conflicto o postergar la incertidumbre, transfiriendo el costo operativo al resto de la organización y debilitando su liderazgo en ${spotCompName}.`;
    } else if (chosenOptKey === 'B') {
      feedback_red = `Usted eligió una postura cautelosa y subóptima. Aunque evita un quiebre inmediato, cede tracción estratégica y deja problemas estructurales latentes en ${spotCompName}.`;
    } else {
      feedback_red = `En este escenario usted seleccionó la vía asertiva; sin embargo, la triangulación con sus reactivos ipsativos y de presión revela vulnerabilidad latente en ${spotCompName} cuando la fatiga decisoria aumenta.`;
    }

    const causal_trace = `Trazabilidad Causal: Comportamiento modulado por su configuración neurobiológica (SAC ${sac_score}% / SIC ${sic_score}%). Bajo presión, su sistema prioriza ${sac_score >= sic_score ? 'la captura rápida de control o resultados (Acelerador SAC) por encima de la lectura pausada de consecuencias sistémicas' : 'la protección ante el riesgo y el resguardo normativo (Freno SIC) por encima de la velocidad de adaptación táctica'}.`;

    const globalAvg = Math.round(competencies.reduce((acc, c) => acc + c.percentile, 0) / competencies.length);
    const globalZ = Number((Object.values(sObjScores).reduce((acc, val) => acc + val, 0) / 8).toFixed(2));
    const globalSten = Math.min(10, Math.max(1, Math.round(5.5 + 2.0 * globalZ)));

    return {
      client: {
        nombre: client.nombre,
        apellido: client.apellido,
        stratum_name: client.stratum_name,
        evaluated_at: new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
      },
      metrics: {
        sic_score,
        sac_score,
        sic_label,
        sac_label,
        profile_reading,
        global_score: globalAvg,
        global_sten: globalSten,
        z_score: globalZ,
        audit_verdict: globalAvg >= 67 ? 'ALTA TRACCIÓN DIRECTIVA' : globalAvg >= 40 ? 'TRACCIÓN CONDICIONADA A AJUSTES' : 'RIESGO DE DESCARRILAMIENTO OPERATIVO'
      },
      competencies,
      lowest_competency: {
        id: lowestComp.id,
        name: lowestComp.name,
        percentile: lowestComp.percentile
      },
      hasOperativeCompetencies,
      operativeCompetencyNames,
      sjt_case_spotlight: {
        case_id: chosenCaseId,
        title: spotMeta.title,
        dilemma: spotMeta.dilemma,
        action_text: `"${action_text}"`,
        feedback_red,
        causal_trace,
        feedback_green: spotMeta.optimal_feedback
      }
    };
  }
}
