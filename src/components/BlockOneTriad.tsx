"use client";
import React, { useState, useRef } from 'react';
import { saveAnswerTelemetry } from '@/lib/assessmentClient';

export interface TriadOption {
  id: 'A' | 'B' | 'C';
  text: string;
}

export interface TriadItem {
  id: string;
  number: number;
  options: TriadOption[];
}

export const TRIADS: TriadItem[] = [
  {
    id: 'T1', number: 1,
    options: [
      { id: 'A', text: 'Audito personalmente que los procesos clave de mi gerencia se ejecuten con precisión.' },
      { id: 'B', text: 'Asumo el riesgo de probar modelos de negocio no convencionales en mi área.' },
      { id: 'C', text: 'Dedico gran parte de mi agenda a expandir mi red de contactos y negociar alianzas.' }
    ]
  },
  {
    id: 'T2', number: 2,
    options: [
      { id: 'A', text: 'Cedo recursos de mi unidad si eso asegura la cooperación interdepartamental.' },
      { id: 'B', text: 'Planifico la asignación presupuestaria asegurando hitos de rentabilidad claros.' },
      { id: 'C', text: 'Mantengo una frialdad táctica y un tono de voz neutral cuando los debates se vuelven tensos.' }
    ]
  },
  {
    id: 'T3', number: 3,
    options: [
      { id: 'A', text: 'Tomo la palabra rápidamente en las reuniones para fijar la dirección estratégica.' },
      { id: 'B', text: 'Invierto tiempo en escuchar todas las opiniones del equipo para asegurar consenso.' },
      { id: 'C', text: 'Me aburre la optimización rutinaria; mi energía está en rediseñar la forma en que operamos.' }
    ]
  },
  {
    id: 'T4', number: 4,
    options: [
      { id: 'A', text: 'Exijo que mi equipo documente cada paso operativo sin depender de la memoria.' },
      { id: 'B', text: 'Absorbo la presión de los directores sin transferir la ansiedad a mis reportes.' },
      { id: 'C', text: 'Utilizo mi persuasión para convencer a otras áreas de apoyar a mi gerencia.' }
    ]
  },
  {
    id: 'T5', number: 5,
    options: [
      { id: 'A', text: 'Bajo presión extrema, intervengo directamente los teclados de mis gerentes para asegurar que el entregable salga perfecto.' },
      { id: 'B', text: 'Frente a datos contradictorios, congelo la ejecución hasta tener certidumbre total.' },
      { id: 'C', text: 'Frente a una caída de resultados, tomo decisiones radicales en el acto sin esperar reportes.' }
    ]
  },
  {
    id: 'T6', number: 6,
    options: [
      { id: 'A', text: 'En crisis, interrumpo a los demás y elevo el tono porque mi visión es la correcta.' },
      { id: 'B', text: 'Evito dar feedback correctivo frontal para no quebrar la armonía del equipo.' },
      { id: 'C', text: 'Rechazo herramientas nuevas argumentando que la fórmula tradicional no debe tocarse.' }
    ]
  },
  {
    id: 'T7', number: 7,
    options: [
      { id: 'A', text: 'Tomo la iniciativa de representar a mi área en foros corporativos de alta visibilidad.' },
      { id: 'B', text: 'Privilegio el consenso pacífico, prefiriendo ceder en discusiones menores.' },
      { id: 'C', text: 'Mantengo la objetividad analítica incluso cuando los debates se vuelven caóticos.' }
    ]
  },
  {
    id: 'T8', number: 8,
    options: [
      { id: 'A', text: 'Reviso minuciosamente los informes financieros para asegurar cero errores antes de enviarlos.' },
      { id: 'B', text: 'Desafío activamente las políticas proponiendo métodos de trabajo completamente nuevos.' },
      { id: 'C', text: 'Invierto tiempo significativo en escuchar las preocupaciones personales de mi equipo.' }
    ]
  },
  {
    id: 'T9', number: 9,
    options: [
      { id: 'A', text: 'Me adapto rápidamente a los cambios intempestivos sin mostrar frustración.' },
      { id: 'B', text: 'Utilizo mi energía y entusiasmo para movilizar a grupos grandes hacia metas ambiciosas.' },
      { id: 'C', text: 'Exijo el cumplimiento estricto de las metas operativas, priorizando el resultado sobre la comodidad.' }
    ]
  },
  {
    id: 'T10', number: 10,
    options: [
      { id: 'A', text: 'Integro rápidamente nuevas plataformas digitales en mi área.' },
      { id: 'B', text: 'Proyecto seguridad y control cuando los resultados del trimestre no alcanzan las proyecciones.' },
      { id: 'C', text: 'Prefiero comunicar mis directrices a través de presentaciones verbales dinámicas.' }
    ]
  },
  {
    id: 'T11', number: 11,
    options: [
      { id: 'A', text: 'Defiendo públicamente a mi equipo frente a las críticas de otros directores.' },
      { id: 'B', text: 'Promuevo la rotación de roles y la experimentación en mi gerencia.' },
      { id: 'C', text: 'Diseño y hago cumplir indicadores de rendimiento (KPIs) diarios.' }
    ]
  },
  {
    id: 'T12', number: 12,
    options: [
      { id: 'A', text: 'Disfruto liderando negociaciones frontales y competitivas con proveedores.' },
      { id: 'B', text: 'Dedico mis mañanas a estructurar mi agenda y la de mis gerentes.' },
      { id: 'C', text: 'Ignoro las provocaciones políticas de mis pares y me concentro fríamente en el negocio.' }
    ]
  },
  {
    id: 'T13', number: 13,
    options: [
      { id: 'A', text: 'Priorizo la contratación de perfiles inusuales que desafíen constructivamente cómo operamos hoy.' },
      { id: 'B', text: 'Facilito la resolución pacífica de conflictos entre áreas actuando como un mediador neutral.' },
      { id: 'C', text: 'Aprovecho cualquier oportunidad informal o evento para hacer networking con líderes.' }
    ]
  },
  {
    id: 'T14', number: 14,
    options: [
      { id: 'A', text: 'Sostengo que la disciplina y el rigor en la ejecución son los motores del éxito corporativo.' },
      { id: 'B', text: 'Absorbo las críticas duras del Directorio sin tomarlo como un ataque personal.' },
      { id: 'C', text: 'Fomento una cultura de puertas abiertas donde cualquier colaborador puede acercarse.' }
    ]
  },
  {
    id: 'T15', number: 15,
    options: [
      { id: 'A', text: 'Soy el primero en intervenir en las juntas directivas para marcar el ritmo de la reunión.' },
      { id: 'B', text: 'Cuestiono los supuestos básicos buscando permanentemente nuestra próxima evolución.' },
      { id: 'C', text: 'Documento meticulosamente cada acuerdo o decisión tomada para mantener registro auditable.' }
    ]
  },
  {
    id: 'T16', number: 16,
    options: [
      { id: 'A', text: 'Frente a un error de mi equipo, reacciono elevando la voz de inmediato para dejar clara mi molestia.' },
      { id: 'B', text: 'Postergo indefinidamente las decisiones sobre personal de bajo rendimiento para evitar despedirlos.' },
      { id: 'C', text: 'Desconfío del criterio de mis gerentes y termino rehaciendo yo mismo los informes.' }
    ]
  },
  {
    id: 'T17', number: 17,
    options: [
      { id: 'A', text: 'Ante escenarios inciertos, detengo todas las inversiones de mi área hasta que pase la tormenta.' },
      { id: 'B', text: 'Ignoro las advertencias técnicas de mi equipo porque confío en que mi intuición es superior.' },
      { id: 'C', text: 'Me niego a adoptar nuevas herramientas argumentando que nuestro método siempre funcionó.' }
    ]
  },
  {
    id: 'T18', number: 18,
    options: [
      { id: 'A', text: 'Apruebo recursos a otras gerencias aunque afecten el mío, solo para no generar una guerra política.' },
      { id: 'B', text: 'Cancelo proyectos enteros de un día para otro cuando me frustro con la lentitud.' },
      { id: 'C', text: 'Solicito tantas opiniones cruzadas antes de decidir que, usualmente, la oportunidad se pierde.' }
    ]
  },
  {
    id: 'T19', number: 19,
    options: [
      { id: 'A', text: 'Exijo que se me copie en absolutamente todos los correos del área para no perder el control.' },
      { id: 'B', text: 'Interrumpo constantemente a mis pares en el comité porque siento que sus argumentos carecen de profundidad.' },
      { id: 'C', text: 'Sanciono cualquier desviación de la regla estricta, incluso si romper el protocolo salva a un cliente.' }
    ]
  },
  {
    id: 'T20', number: 20,
    options: [
      { id: 'A', text: 'Adorno o suavizo tanto el feedback negativo que el colaborador no entiende que su puesto está en riesgo.' },
      { id: 'B', text: 'Delego las decisiones espinosas hacia arriba para que mi jefe asuma el desgaste y la responsabilidad.' },
      { id: 'C', text: 'Me enfoco tanto en corregir el formato de presentaciones que pierdo de vista la rentabilidad.' }
    ]
  }
];

export const BlockOneTriad: React.FC<{ onNavigate: (v: string) => void }> = ({ onNavigate }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState<{ most: string | null; least: string | null }>({ most: null, least: null });
  const startTimeRef = useRef<number>(Date.now());

  const currentTriad = TRIADS[currentIndex];
  const isComplete = Boolean(selections.most && selections.least && selections.most !== selections.least);

  const handleSelect = (type: 'most' | 'least', optId: string) => {
    setSelections(prev => {
      const next = { ...prev };
      if (next[type] === optId) {
        next[type] = null;
      } else {
        next[type] = optId;
        const other = type === 'most' ? 'least' : 'most';
        if (next[other] === optId) next[other] = null;
      }
      return next;
    });
  };

  const handleNext = async () => {
    if (!isComplete) return;
    const latencyMs = Date.now() - startTimeRef.current;

    await saveAnswerTelemetry({
      blockId: 1,
      questionId: currentTriad.id, // 'T1' .. 'T20'
      selectedOption: selections,
      latencyMs
    });

    if (currentIndex < TRIADS.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelections({ most: null, least: null });
      startTimeRef.current = Date.now();
    } else {
      onNavigate('block2');
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <header className="bg-[#0F172A] px-8 py-6 text-white flex justify-between items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#A9D42C]">Bloque 1 de 4</span>
          <h1 className="text-xl font-bold mt-1">Evaluación de Elección Forzada</h1>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-slate-400">Pregunta {currentIndex + 1} de {TRIADS.length}</span>
          <div className="w-24 bg-white/10 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-[#A9D42C] h-full rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / TRIADS.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-8">
        <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-100">
          Para cada conjunto, elija la afirmación que <strong className="text-[#A9D42C]">MÁS (+)</strong> le identifica y la que <strong className="text-red-500">MENOS (-)</strong> le identifica en su ejercicio directivo.
        </p>

        <div className="space-y-4">
          {currentTriad.options.map(opt => {
            const isMost = selections.most === opt.id;
            const isLeast = selections.least === opt.id;
            return (
              <div key={opt.id} className={`p-5 rounded-xl border flex items-center justify-between gap-6 transition-all ${isMost ? 'border-[#A9D42C] bg-[#A9D42C]/10' : isLeast ? 'border-red-500 bg-red-50/50' : 'border-slate-200 bg-white'}`}>
                <p className="text-sm text-slate-700 font-medium flex-1">{opt.text}</p>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => handleSelect('most', opt.id)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${isMost ? 'bg-[#A9D42C] text-[#0F172A] border-[#A9D42C]' : 'bg-white text-slate-600 border-slate-200 hover:border-[#A9D42C]'}`}>+ Más</button>
                  <button onClick={() => handleSelect('least', opt.id)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${isLeast ? 'bg-red-500 text-white border-red-500' : 'bg-white text-slate-600 border-slate-200 hover:border-red-500'}`}>- Menos</button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button onClick={handleNext} disabled={!isComplete} className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all ${isComplete ? 'bg-[#0F172A] text-white hover:bg-slate-800 shadow-lg' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>Siguiente Pregunta →</button>
        </div>
      </div>
    </div>
  );
};
export default BlockOneTriad;
