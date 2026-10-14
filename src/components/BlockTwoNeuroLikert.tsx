"use client";
import React, { useState, useRef } from 'react';
import { saveAnswerTelemetry } from '@/lib/assessmentClient';

const LIKERT_ITEMS = [
  { id: 1, text: 'Cuando identifico una ventana de oportunidad para capturar mercado, reasigno el presupuesto de mi área inmediatamente para capitalizarla.' },
  { id: 2, text: 'Acelero el ritmo del equipo al máximo y exijo superar los límites operativos con tal de asegurar metas agresivas de crecimiento.' },
  { id: 3, text: 'Superar a la competencia y alcanzar los indicadores financieros proyectados me genera una carga de energía que moviliza a toda mi unidad.' },
  { id: 4, text: 'Tan pronto como un proyecto de alta rentabilidad se cierra con éxito, siento el impulso natural de buscar un objetivo de negocio aún más grande.' },
  { id: 5, text: 'Prefiero asumir el liderazgo de transformaciones radicales o lanzamientos inciertos antes que administrar operaciones ya estabilizadas.' },
  { id: 6, text: 'Suelo patrocinar iniciativas piloto disruptivas porque considero que la velocidad de experimentación dinamiza la agilidad de la compañía.' },
  { id: 7, text: 'Si mi intuición comercial sobre un negocio es muy fuerte, prefiero ejecutar el piloto rápido antes de esperar la validación exhaustiva de finanzas.' },
  { id: 8, text: 'Asumir el control directo de proyectos de alta visibilidad corporativa es algo que busco activamente para expandir mi influencia directiva.' },
  { id: 9, text: 'Me genera un estado de alerta permanente y tensión operativa saber que una decisión de mi gerencia podría exponer a la compañía a un riesgo regulatorio.' },
  { id: 10, text: 'Cuando un proyecto estratégico comienza a mostrar desvíos técnicos menores, mi primera instrucción es detener la ejecución hasta aislar la causa raíz.' },
  { id: 11, text: 'Considero que proteger los márgenes de utilidad actuales (la caja) es una prioridad fiduciaria muy superior a financiar apuestas inciertas de innovación.' },
  { id: 12, text: 'Me resulta operativamente costoso cometer un error de criterio que quede expuesto formalmente en el acta del comité de dirección.' },
  { id: 13, text: 'Ante escenarios de mercado volátiles o información fragmentada, mi política es retrasar el compromiso de fondos hasta que los datos sean irrefutables.' },
  { id: 14, text: 'Mi estándar de gestión exige validaciones cruzadas y protocolos de contingencia documentados para cada flujo de recursos de mi unidad.' },
  { id: 15, text: 'Me genera un alto desgaste de energía ejecutiva sostener comités o negociaciones donde sé que habrá un enfrentamiento político frontal entre gerencias.' },
  { id: 16, text: 'Prefiero dejar pasar una oportunidad de negocio si existe una alta probabilidad de que mi equipo fracase y dañe la reputación técnica de nuestra área.' }
];

const ITEMS_PER_PAGE = 8;

export const BlockTwoNeuroLikert: React.FC<{ onNavigate: (v: string) => void }> = ({ onNavigate }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentPage, setCurrentPage] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const totalPages = Math.ceil(LIKERT_ITEMS.length / ITEMS_PER_PAGE);
  const startIndex = currentPage * ITEMS_PER_PAGE;
  const currentItems = LIKERT_ITEMS.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const isPageComplete = currentItems.every(item => answers[item.id] !== undefined);

  const handleSelect = async (itemId: number, value: number) => {
    setAnswers(prev => ({ ...prev, [itemId]: value }));
    const latencyMs = Date.now() - startTimeRef.current;
    await saveAnswerTelemetry({ blockId: 2, questionId: `LIKERT_${itemId}`, selectedOption: value, latencyMs });
    startTimeRef.current = Date.now();
  };

  const handleNext = () => {
    if (!isPageComplete) return;
    if (currentPage < totalPages - 1) {
      setCurrentPage(prev => prev + 1);
      window.scrollTo(0, 0);
      startTimeRef.current = Date.now();
    } else {
      onNavigate('block3');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <header className="bg-[#0F172A] px-8 py-6 text-white flex justify-between items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#A9D42C]">Bloque 2 de 4</span>
          <h1 className="text-xl font-bold mt-1">Calibración Directiva</h1>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-slate-400">Página {currentPage + 1} de {totalPages} ({Object.keys(answers).length}/{LIKERT_ITEMS.length})</span>
          <div className="w-24 bg-white/10 rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-[#A9D42C] h-full rounded-full transition-all duration-300" style={{ width: `${(Object.keys(answers).length / LIKERT_ITEMS.length) * 100}%` }}></div>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-6">
        <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-100 mb-6">
          Indica en qué medida cada afirmación refleja tu comportamiento habitual en la gestión y toma de decisiones. (Escala forzada sin neutrales).
        </p>

        <div className="space-y-4">
          {currentItems.map((item, idx) => (
            <div key={item.id} className="p-6 rounded-xl border border-slate-200 bg-white">
              <p className="text-xs font-bold text-[#A9D42C] mb-2 uppercase">Pregunta {startIndex + idx + 1}</p>
              <p className="text-sm text-slate-800 font-medium mb-5">{item.text}</p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: 1, label: 'Falso para mí' },
                  { val: 2, label: 'Mayormente Falso' },
                  { val: 3, label: 'Mayormente Verdadero' },
                  { val: 4, label: 'Verdadero para mí' }
                ].map(opt => {
                  const isSelected = answers[item.id] === opt.val;
                  return (
                    <button
                      key={opt.val}
                      onClick={() => handleSelect(item.id, opt.val)}
                      className={`py-3 px-2 rounded-lg text-xs transition-all border flex flex-col items-center gap-1 ${isSelected ? 'border-[#A9D42C] bg-[#A9D42C]/10 ring-2 ring-[#A9D42C] text-[#0F172A] font-bold shadow-sm' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400'}`}
                    >
                      <span className={`text-sm ${isSelected ? 'text-[#0F172A]' : 'text-slate-400'}`}>{opt.val}</span>
                      <span className="text-center">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
          <button onClick={handleNext} disabled={!isPageComplete} className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all ${isPageComplete ? 'bg-[#0F172A] text-white hover:bg-slate-800 shadow-lg' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
            {currentPage < totalPages - 1 ? 'Siguiente Página →' : 'Siguiente Bloque →'}
          </button>
        </div>
      </div>
    </div>
  );
};
export default BlockTwoNeuroLikert;
