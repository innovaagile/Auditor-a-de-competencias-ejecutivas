import React, { useState, useMemo, useEffect } from 'react';

interface ClientFormData {
  nombre: string;
  apellido: string;
  empresa: string;
  area: string;
  cargo: string;
  email: string;
  pais: string;
  telefono: string;
  hierarchy_level: 1 | 2 | 3 | null;
}

interface Props {
  onNavigate: (view: string) => void;
}

interface CountryInfo {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
  digits: number;
  placeholder: string;
}

const LATAM_COUNTRIES: CountryInfo[] = [
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', dialCode: '+54', digits: 10, placeholder: '1123456789' },
  { code: 'BO', name: 'Bolivia', flag: '🇧🇴', dialCode: '+591', digits: 8, placeholder: '71234567' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', dialCode: '+56', digits: 9, placeholder: '977761530' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴', dialCode: '+57', digits: 10, placeholder: '3001234567' },
  { code: 'CR', name: 'Costa Rica', flag: '🇨🇷', dialCode: '+506', digits: 8, placeholder: '81234567' },
  { code: 'CU', name: 'Cuba', flag: '🇨🇺', dialCode: '+53', digits: 8, placeholder: '51234567' },
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨', dialCode: '+593', digits: 9, placeholder: '991234567' },
  { code: 'SV', name: 'El Salvador', flag: '🇸🇻', dialCode: '+503', digits: 8, placeholder: '71234567' },
  { code: 'GT', name: 'Guatemala', flag: '🇬🇹', dialCode: '+502', digits: 8, placeholder: '51234567' },
  { code: 'HN', name: 'Honduras', flag: '🇭🇳', dialCode: '+504', digits: 8, placeholder: '91234567' },
  { code: 'MX', name: 'México', flag: '🇲🇽', dialCode: '+52', digits: 10, placeholder: '5512345678' },
  { code: 'NI', name: 'Nicaragua', flag: '🇳🇮', dialCode: '+505', digits: 8, placeholder: '81234567' },
  { code: 'PA', name: 'Panamá', flag: '🇵🇦', dialCode: '+507', digits: 8, placeholder: '61234567' },
  { code: 'PY', name: 'Paraguay', flag: '🇵🇾', dialCode: '+595', digits: 9, placeholder: '981234567' },
  { code: 'PE', name: 'Perú', flag: '🇵🇪', dialCode: '+51', digits: 9, placeholder: '987654321' },
  { code: 'PR', name: 'Puerto Rico', flag: '🇵🇷', dialCode: '+1', digits: 10, placeholder: '7871234567' },
  { code: 'DO', name: 'República Dominicana', flag: '🇩🇴', dialCode: '+1', digits: 10, placeholder: '8091234567' },
  { code: 'UY', name: 'Uruguay', flag: '🇺🇾', dialCode: '+598', digits: 8, placeholder: '99123456' },
  { code: 'VE', name: 'Venezuela', flag: '🇻🇪', dialCode: '+58', digits: 10, placeholder: '4121234567' },
  { code: 'ES', name: 'España', flag: '🇪🇸', dialCode: '+34', digits: 9, placeholder: '612345678' },
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸', dialCode: '+1', digits: 10, placeholder: '2025550123' },
];

const STRATUM_OPTIONS = [
  { level: 1 as const, title: 'Estrato 1', subtitle: 'Jefatura/Operativo' },
  { level: 2 as const, title: 'Estrato 2', subtitle: 'Gerencia/Táctico' },
  { level: 3 as const, title: 'Estrato 3', subtitle: 'C-Level/Director' },
];

export const StepZeroAssessment: React.FC<Props> = ({ onNavigate }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [phoneDigits, setPhoneDigits] = useState<string>('');
  const [isEmailLocked, setIsEmailLocked] = useState<boolean>(false);
  const [licenseId, setLicenseId] = useState<string | null>(null);

  const [formData, setFormData] = useState<ClientFormData>({
    nombre: '',
    apellido: '',
    empresa: '',
    area: '',
    cargo: '',
    email: '',
    pais: '',
    telefono: '',
    hierarchy_level: null,
  });

  useEffect(() => {
    try {
      const rawLicense = sessionStorage.getItem('mes_authorized_license');
      if (rawLicense) {
        const lic = JSON.parse(rawLicense);
        if (lic.id) {
          setLicenseId(lic.id);
        }
        const isInviteCampaign = Boolean(lic.isUnclaimed || lic.source === 'LINKEDIN_CODE');
        setFormData((prev) => ({
          ...prev,
          email: lic.isUnclaimed ? '' : lic.email || prev.email,
          nombre: lic.nombre || prev.nombre,
          empresa: isInviteCampaign ? '' : lic.empresa || prev.empresa,
        }));
        if (!lic.isUnclaimed && lic.email) {
          setIsEmailLocked(true);
        } else {
          setIsEmailLocked(false);
        }
      }
    } catch {
      // Ignorar si no hay JSON válido
    }
  }, []);

  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const currentCountry = useMemo(
    () => LATAM_COUNTRIES.find((c) => c.name === formData.pais),
    [formData.pais]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedName = e.target.value;
    const newCountry = LATAM_COUNTRIES.find((c) => c.name === selectedName);
    setFormData((prev) => ({ ...prev, pais: selectedName }));

    if (newCountry) {
      setPhoneDigits((prev) => prev.slice(0, newCountry.digits));
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const onlyNums = e.target.value.replace(/\D/g, '');
    const maxAllowed = currentCountry ? currentCountry.digits : 15;
    setPhoneDigits(onlyNums.slice(0, maxAllowed));
  };

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      ['Backspace', 'Tab', 'Delete', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'].includes(
        e.key
      ) ||
      e.ctrlKey ||
      e.metaKey
    ) {
      return;
    }
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };

  const handleBlur = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleStratumSelect = (level: 1 | 2 | 3) => {
    setFormData((prev) => ({ ...prev, hierarchy_level: level }));
    setTouched((prev) => ({ ...prev, hierarchy_level: true }));
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const phoneValidation = useMemo(() => {
    if (!currentCountry) {
      return {
        isValid: false,
        error: 'Seleccione un país para habilitar el teléfono móvil.',
      };
    }
    if (!phoneDigits) {
      return {
        isValid: false,
        error: 'El teléfono móvil es requerido.',
      };
    }
    if (phoneDigits.length !== currentCountry.digits) {
      return {
        isValid: false,
        error: `Debe tener exactamente ${currentCountry.digits} dígitos.`,
      };
    }
    return { isValid: true, error: '' };
  }, [currentCountry, phoneDigits]);

  const errors = useMemo(
    () => ({
      nombre: formData.nombre.trim().length < 3 ? 'Mínimo 3 caracteres.' : '',
      apellido: formData.apellido.trim().length < 3 ? 'Mínimo 3 caracteres.' : '',
      empresa: formData.empresa.trim().length < 3 ? 'Mínimo 3 caracteres.' : '',
      area: formData.area.trim().length < 3 ? 'Mínimo 3 caracteres.' : '',
      cargo: formData.cargo.trim().length < 3 ? 'Mínimo 3 caracteres.' : '',
      email: !emailRegex.test(formData.email.trim()) ? 'Email inválido.' : '',
      pais: !formData.pais.trim() ? 'Seleccione un país.' : '',
      telefono: phoneValidation.error,
      hierarchy_level: !formData.hierarchy_level ? 'Seleccione un estrato.' : '',
    }),
    [formData, phoneValidation.error]
  );

  const isFormValid = useMemo(
    () =>
      Object.values(errors).every((err) => err === '') && phoneValidation.isValid,
    [errors, phoneValidation.isValid]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || isLoading) return;
    setIsLoading(true);
    setApiError(null);

    const fullPhoneNumber = currentCountry
      ? `${currentCountry.dialCode}${phoneDigits}`
      : phoneDigits;

    let currentLicenseId = licenseId;
    if (!currentLicenseId) {
      try {
        const rawLic = sessionStorage.getItem('mes_authorized_license');
        if (rawLic) currentLicenseId = JSON.parse(rawLic)?.id || null;
      } catch {}
    }

    const payload = {
      licenseId: currentLicenseId,
      nombre: formData.nombre.trim(),
      apellido: formData.apellido.trim(),
      empresa: formData.empresa.trim(),
      area: formData.area.trim(),
      cargo: formData.cargo.trim(),
      email: formData.email.trim(),
      pais: formData.pais.trim(),
      telefono: fullPhoneNumber,
      hierarchy_level: formData.hierarchy_level,
    };

    try {
      const response = await fetch('/api/assessment/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.status === 403 || response.status === 400) {
        setApiError(data.error || 'Tu licencia no permite iniciar un nuevo intento.');
        return;
      }

      if (!response.ok) throw new Error(data.error || 'Error al inicializar la auditoría.');

      if (data.success && data.assessmentId) {
        sessionStorage.setItem('mes_assessment_id', data.assessmentId);
        sessionStorage.setItem('assessment_id', data.assessmentId);
        sessionStorage.setItem('mes_client_data', JSON.stringify(formData));
        onNavigate('block1');
      } else {
        throw new Error(data.error || 'Respuesta no exitosa al iniciar evaluación');
      }
    } catch (err: any) {
      console.warn('API no disponible o error de red. Activando contingencia offline...', err);
      const fallbackId = `mock-assessment-${Date.now()}`;
      sessionStorage.setItem('mes_assessment_id', fallbackId);
      sessionStorage.setItem('assessment_id', fallbackId);
      sessionStorage.setItem('mes_client_data', JSON.stringify(formData));
      onNavigate('block1');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white border border-[#0F172A]/10 rounded-2xl shadow-xl overflow-hidden">
      <header className="bg-[#0F172A] px-8 py-6 text-white">
        <span className="text-xs font-semibold tracking-wider uppercase text-[#A9D42C]">
          PASO 0 • REGISTRO
        </span>
        <h1 className="text-2xl font-bold tracking-tight mt-1">
          Ingresa tus datos para poder contactarte
        </h1>
      </header>

      {apiError && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-8 mt-6 text-sm text-red-700">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Nombre */}
          <div>
            <label className="block text-xs font-bold uppercase text-[#0F172A] mb-1">
              Nombre <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              onBlur={() => handleBlur('nombre')}
              placeholder="Ej: Juan"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm text-black placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F172A] ${
                touched.nombre && errors.nombre
                  ? 'border-red-400 bg-red-50/30'
                  : 'border-[#0F172A]/20 bg-white'
              }`}
            />
            {touched.nombre && errors.nombre && (
              <p className="text-xs text-red-500 mt-1">{errors.nombre}</p>
            )}
          </div>

          {/* Apellido */}
          <div>
            <label className="block text-xs font-bold uppercase text-[#0F172A] mb-1">
              Apellido <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="apellido"
              value={formData.apellido}
              onChange={handleInputChange}
              onBlur={() => handleBlur('apellido')}
              placeholder="Ej: Pérez"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm text-black placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F172A] ${
                touched.apellido && errors.apellido
                  ? 'border-red-400 bg-red-50/30'
                  : 'border-[#0F172A]/20 bg-white'
              }`}
            />
            {touched.apellido && errors.apellido && (
              <p className="text-xs text-red-500 mt-1">{errors.apellido}</p>
            )}
          </div>

          {/* Empresa */}
          <div>
            <label className="block text-xs font-bold uppercase text-[#0F172A] mb-1">
              Empresa <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="empresa"
              value={formData.empresa}
              onChange={handleInputChange}
              onBlur={() => handleBlur('empresa')}
              placeholder="Ej: InnovaAgile"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm text-black placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F172A] ${
                touched.empresa && errors.empresa
                  ? 'border-red-400 bg-red-50/30'
                  : 'border-[#0F172A]/20 bg-white'
              }`}
            />
            {touched.empresa && errors.empresa && (
              <p className="text-xs text-red-500 mt-1">{errors.empresa}</p>
            )}
          </div>

          {/* Área/Gerencia */}
          <div>
            <label className="block text-xs font-bold uppercase text-[#0F172A] mb-1">
              Área/Gerencia <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="area"
              value={formData.area}
              onChange={handleInputChange}
              onBlur={() => handleBlur('area')}
              placeholder="Ej: Operaciones"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm text-black placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F172A] ${
                touched.area && errors.area
                  ? 'border-red-400 bg-red-50/30'
                  : 'border-[#0F172A]/20 bg-white'
              }`}
            />
            {touched.area && errors.area && (
              <p className="text-xs text-red-500 mt-1">{errors.area}</p>
            )}
          </div>

          {/* Cargo */}
          <div>
            <label className="block text-xs font-bold uppercase text-[#0F172A] mb-1">
              Cargo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="cargo"
              value={formData.cargo}
              onChange={handleInputChange}
              onBlur={() => handleBlur('cargo')}
              placeholder="Ej: Gerente de TI"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm text-black placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F172A] ${
                touched.cargo && errors.cargo
                  ? 'border-red-400 bg-red-50/30'
                  : 'border-[#0F172A]/20 bg-white'
              }`}
            />
            {touched.cargo && errors.cargo && (
              <p className="text-xs text-red-500 mt-1">{errors.cargo}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase text-[#0F172A]">
                Email <span className="text-red-500">*</span>
              </label>
              {isEmailLocked && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  🔒 Correo verificado
                </span>
              )}
            </div>
            <input
              type="email"
              name="email"
              readOnly={isEmailLocked}
              value={formData.email}
              onChange={handleInputChange}
              onBlur={() => handleBlur('email')}
              placeholder="Ej: juan.perez@empresa.com"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm placeholder-slate-400 focus:outline-none ${
                isEmailLocked
                  ? 'bg-slate-100 text-slate-600 border-slate-200 cursor-not-allowed font-medium'
                  : touched.email && errors.email
                  ? 'border-red-400 bg-red-50/30 text-black focus:ring-2 focus:ring-[#0F172A]'
                  : 'border-[#0F172A]/20 bg-white text-black focus:ring-2 focus:ring-[#0F172A]'
              }`}
            />
            {touched.email && errors.email && (
              <p className="text-xs text-red-500 mt-1">{errors.email}</p>
            )}
          </div>

          {/* PAÍS * */}
          <div>
            <label className="block text-xs font-bold uppercase text-[#0F172A] mb-1">
              PAÍS <span className="text-red-500">*</span>
            </label>
            <select
              name="pais"
              value={formData.pais}
              onChange={handleCountryChange}
              onBlur={() => handleBlur('pais')}
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm text-black focus:outline-none focus:ring-2 focus:ring-[#0F172A] ${
                !formData.pais ? 'text-slate-400' : 'text-black'
              } ${
                touched.pais && errors.pais
                  ? 'border-red-400 bg-red-50/30'
                  : 'border-[#0F172A]/20 bg-white'
              }`}
            >
              <option value="" disabled className="text-slate-400">
                Seleccione un país...
              </option>
              {LATAM_COUNTRIES.map((country) => (
                <option key={country.code} value={country.name} className="text-black">
                  {country.flag} {country.name} ({country.dialCode})
                </option>
              ))}
            </select>
            {touched.pais && errors.pais && (
              <p className="text-xs text-red-500 mt-1">{errors.pais}</p>
            )}
          </div>

          {/* TELÉFONO MÓVIL * */}
          <div>
            <label className="block text-xs font-bold uppercase text-[#0F172A] mb-1">
              TELÉFONO MÓVIL <span className="text-red-500">*</span>
            </label>
            <div
              className={`flex rounded-lg border transition-all overflow-hidden ${
                touched.telefono && errors.telefono
                  ? 'border-red-400 bg-red-50/30 ring-1 ring-red-400'
                  : 'border-[#0F172A]/20 bg-white focus-within:ring-2 focus-within:ring-[#0F172A] focus-within:border-transparent'
              }`}
            >
              <div className="bg-slate-100 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 border-r border-slate-200 flex items-center justify-center select-none shrink-0 min-w-[75px]">
                {currentCountry ? (
                  <span className="flex items-center gap-1 font-mono">
                    <span>{currentCountry.flag}</span>
                    <span>{currentCountry.dialCode}</span>
                  </span>
                ) : (
                  <span className="text-slate-400 font-mono">+--</span>
                )}
              </div>
              <input
                type="tel"
                inputMode="numeric"
                name="telefono"
                value={phoneDigits}
                disabled={!currentCountry}
                maxLength={currentCountry ? currentCountry.digits : 15}
                onChange={handlePhoneChange}
                onKeyDown={handlePhoneKeyDown}
                onBlur={() => handleBlur('telefono')}
                placeholder={
                  currentCountry
                    ? `Ej: ${currentCountry.placeholder}`
                    : 'Seleccione país primero'
                }
                className="w-full px-3.5 py-2.5 text-sm text-black placeholder-slate-400 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
              />
            </div>

            {currentCountry && (
              <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500">
                <span>Requiere exactamente {currentCountry.digits} dígitos</span>
                <span
                  className={`font-mono font-medium ${
                    phoneValidation.isValid ? 'text-emerald-600 font-bold' : 'text-slate-400'
                  }`}
                >
                  {phoneDigits.length} / {currentCountry.digits}
                </span>
              </div>
            )}

            {touched.telefono && errors.telefono && (
              <p className="text-xs text-red-500 mt-1">{errors.telefono}</p>
            )}
          </div>
        </div>

        {/* Estrato Jerárquico */}
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold uppercase text-[#0F172A] mb-3">
            Estrato Jerárquico <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {STRATUM_OPTIONS.map((stratum) => {
              const isSelected = formData.hierarchy_level === stratum.level;
              return (
                <div
                  key={stratum.level}
                  onClick={() => handleStratumSelect(stratum.level)}
                  className={`cursor-pointer rounded-xl border p-4 text-black transition-all ${
                    isSelected
                      ? 'border-[#A9D42C] bg-[#A9D42C]/10 ring-2 ring-[#A9D42C] shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="text-sm font-bold block mb-1 text-[#0F172A]">
                    {stratum.title}
                  </span>
                  <span className="text-xs text-slate-500 block leading-tight">
                    ({stratum.subtitle})
                  </span>
                </div>
              );
            })}
          </div>
          {touched.hierarchy_level && errors.hierarchy_level && (
            <p className="text-xs text-red-500 mt-2">{errors.hierarchy_level}</p>
          )}
        </div>

        {/* Botón Submit */}
        <button
          type="submit"
          disabled={!isFormValid || isLoading}
          className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm uppercase tracking-wider transition-all cursor-pointer ${
            isFormValid && !isLoading
              ? 'bg-[#A9D42C] text-[#0F172A] hover:bg-[#98bf26] shadow-md'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {isLoading ? 'Iniciando Auditoría...' : 'Comenzar Auditoría →'}
        </button>
      </form>
    </div>
  );
};

export default StepZeroAssessment;
