"use client";
import React, { useState, useMemo, useEffect } from 'react';
import ExecutiveReportView from '@/components/ExecutiveReportView';

const CRM_STAGES = [
  { value: 'DIAGNOSTICO', label: '1. Diagnóstico', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' },
  { value: 'CONTACTADO', label: '2. Contactado', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200' },
  { value: 'KICKOFF_AGENDADO', label: '3. Kick-off Agendado', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { value: 'PROPUESTA', label: '4. Propuesta Comercial', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { value: 'EN_MENTORING', label: '5. En Mentoring Activo', badgeClass: 'bg-lime-100 text-[#668216] border-lime-300' },
  { value: 'FINALIZADO', label: '6. Programa Finalizado', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'ARCHIVADO_COMERCIAL', label: 'Sin Avance / Pausa', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' }
];

const STRATUM_LABELS: Record<number, string> = {
  1: 'E1 · Jefatura / Supervisión',
  2: 'E2 · Gerencia / Subgerencia',
  3: 'E3 · C-Level / Alta Dirección'
};

export default function AdminDashboardPage() {
  const [accessKey, setAccessKey] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [assessments, setAssessments] = useState<any[]>([]);
  const [stratums, setStratums] = useState<any[]>([]);
  const [licenses, setLicenses] = useState<any[]>([]);
  const [viewingReport, setViewingReport] = useState<boolean>(false);
  const [savingStratum, setSavingStratum] = useState<number | null>(null);
  const [showStratumPanel, setShowStratumPanel] = useState<boolean>(false);

  // Pestaña principal: 'ACTIVE' ("Ejecutivos Activos"), 'INACTIVE' ("Histórico / Inactivos"), 'LICENSES' ("Accesos & Invitaciones")
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'INACTIVE' | 'LICENSES'>('ACTIVE');

  // Estados para gestión de Licencias / Lista Blanca
  const [bulkEmailsText, setBulkEmailsText] = useState('');
  const [bulkEmpresa, setBulkEmpresa] = useState('');
  const [bulkAccessCode, setBulkAccessCode] = useState('innova2026');
  const [creatingLicenses, setCreatingLicenses] = useState(false);
  const [licenseSearch, setLicenseSearch] = useState('');
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Estados para Generador de Códigos de 1 Uso sin Email (Prospección LinkedIn / VIP)
  const [codePrefix, setCodePrefix] = useState('VIP');
  const [codeQuantity, setCodeQuantity] = useState<number>(5);
  const [codeCampaign, setCodeCampaign] = useState('Campaña LinkedIn Octubre');
  const [generatingCodes, setGeneratingCodes] = useState(false);

  // Filtros avanzados independientes
  const [searchQuery, setSearchQuery] = useState(''); // Nombre o Email
  const [companyFilter, setCompanyFilter] = useState(''); // Empresa
  const [roleFilter, setRoleFilter] = useState(''); // Cargo
  const [stratumFilter, setStratumFilter] = useState<string>('ALL'); // Estrato Jerárquico
  const [statusFilter, setStatusFilter] = useState<string>('ALL'); // Estado de Evaluación
  const [crmFilter, setCrmFilter] = useState<string>('ALL'); // Etapa CRM opcional

  // Estados operativos de fila (CRM, activar/desactivar, reiniciar test)
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const savingId = updatingId;

  // Modal de Notas del Mentor
  const [notesModalTarget, setNotesModalTarget] = useState<any | null>(null);
  const [notesDraft, setNotesDraft] = useState<string>('');
  const [savingNotes, setSavingNotes] = useState<boolean>(false);

  // Modal de Eliminación Definitiva con confirmación de seguridad
  const [deleteModalTarget, setDeleteModalTarget] = useState<any | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState<string>('');
  const [deletingRecord, setDeletingRecord] = useState<boolean>(false);

  const fetchAdminData = async (keyToUse: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/admin/assessments?key=${encodeURIComponent(keyToUse)}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Clave de acceso inválida');
        setIsAuthenticated(false);
      } else {
        setAssessments(data.assessments || []);
        setStratums(data.stratums || []);
        setLicenses(data.licenses || []);
        setIsAuthenticated(true);
        try {
          localStorage.setItem('mes_admin_key', keyToUse.trim());
        } catch {}
      }
    } catch (e: any) {
      setErrorMsg('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      const savedKey =
        localStorage.getItem('mes_admin_key') || sessionStorage.getItem('mes_admin_key');
      if (savedKey && savedKey.trim()) {
        setAccessKey(savedKey.trim());
        fetchAdminData(savedKey.trim());
      }
    } catch {}
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAdminData(accessKey);
  };

  const handleLogoutAdmin = () => {
    try {
      localStorage.removeItem('mes_admin_key');
      sessionStorage.removeItem('mes_admin_key');
    } catch {}
    setAccessKey('');
    setIsAuthenticated(false);
  };

  const handleOpenReport = (assessment: any) => {
    if (!assessment.calculated_payload) {
      alert('Esta evaluación aún está en progreso y no tiene un reporte calculado.');
      return;
    }
    sessionStorage.setItem('mes_calculated_report', JSON.stringify(assessment.calculated_payload));
    sessionStorage.setItem(
      'mes_client_data',
      JSON.stringify({
        nombre: assessment.client?.nombre || '',
        apellido: assessment.client?.apellido || '',
        hierarchy_level: assessment.client?.hierarchy_level || 3
      })
    );
    sessionStorage.setItem(
      'mes_selected_aspirations',
      JSON.stringify(assessment.calculated_payload.operativeCompetencyNames || [])
    );
    setViewingReport(true);
  };

  const handleUpdateStratum = async (s: any) => {
    setSavingStratum(s.stratum);
    try {
      const res = await fetch('/api/admin/assessments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          stratum: s.stratum,
          population_mean: s.population_mean,
          population_std_dev: s.population_std_dev
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Baremo "${s.stratum_name}" actualizado correctamente.`);
      }
    } catch (e) {
      alert('Error actualizando baremo.');
    } finally {
      setSavingStratum(null);
    }
  };

  // Activar / Desactivar registro manualmente (mover entre Ejecutivos Activos e Histórico / Inactivos)
  const handleToggleActive = async (assessment: any) => {
    const currentActive = assessment.is_active !== false;
    const nextActive = !currentActive;
    setUpdatingId(assessment.id);
    try {
      const res = await fetch('/api/admin/assessments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          assessmentId: assessment.id,
          is_active: nextActive
        })
      });
      const data = await res.json();
      if (data.success && data.assessment) {
        setAssessments(prev =>
          prev.map(item => (item.id === assessment.id ? data.assessment : item))
        );
      } else {
        alert(data.error || 'No se pudo cambiar el estado del registro.');
      }
    } catch {
      alert('Error de red al cambiar estado activo/inactivo.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Cambio rápido de etapa comercial (CRM)
  const handleCrmStageChange = async (assessmentId: string, newStage: string) => {
    setUpdatingId(assessmentId);
    try {
      const res = await fetch('/api/admin/assessments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          assessmentId,
          crm_stage: newStage
        })
      });
      const data = await res.json();
      if (data.success && data.assessment) {
        setAssessments(prev =>
          prev.map(item => (item.id === assessmentId ? data.assessment : item))
        );
      } else {
        alert(data.error || 'Error guardando etapa CRM.');
      }
    } catch {
      alert('Error de conexión actualizando etapa CRM.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Abrir y guardar Notas del Mentor
  const openNotesModal = (assessment: any) => {
    setNotesModalTarget(assessment);
    setNotesDraft(assessment.admin_notes || '');
  };

  const handleSaveNotes = async () => {
    if (!notesModalTarget) return;
    setSavingNotes(true);
    try {
      const res = await fetch('/api/admin/assessments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          assessmentId: notesModalTarget.id,
          admin_notes: notesDraft
        })
      });
      const data = await res.json();
      if (data.success && data.assessment) {
        setAssessments(prev =>
          prev.map(item => (item.id === notesModalTarget.id ? data.assessment : item))
        );
        setNotesModalTarget(null);
      } else {
        alert(data.error || 'No se pudieron guardar las notas.');
      }
    } catch {
      alert('Error de conexión al guardar notas.');
    } finally {
      setSavingNotes(false);
    }
  };

  // Eliminar registro permanentemente
  const handleConfirmDelete = async () => {
    if (!deleteModalTarget) return;
    setDeletingRecord(true);
    try {
      const res = await fetch(
        `/api/admin/assessments?key=${encodeURIComponent(accessKey)}&id=${encodeURIComponent(deleteModalTarget.id)}`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            key: accessKey,
            assessmentId: deleteModalTarget.id
          })
        }
      );
      const data = await res.json();
      if (data.success) {
        setAssessments(prev => prev.filter(item => item.id !== deleteModalTarget.id));
        setDeleteModalTarget(null);
        setDeleteConfirmText('');
      } else {
        alert(data.error || 'Error eliminando el registro.');
      }
    } catch {
      alert('Error de red al eliminar el registro.');
    } finally {
      setDeletingRecord(false);
    }
  };

  // Reinicializar Test de un usuario desde la tabla de Ejecutivos Evaluados
  const handleResetUserTest = async (assessment: any) => {
    const fullName = `${assessment.client?.nombre || ''} ${assessment.client?.apellido || ''}`.trim() || 'Ejecutivo';
    const userEmail = assessment.client?.email || '';
    const confirmed = window.confirm(
      `¿Confirmas reinicializar el test de ${fullName} (${userEmail})? Se limpiará su intento actual y su licencia quedará 100% habilitada para empezar de cero.`
    );
    if (!confirmed) return;

    setUpdatingId(assessment.id);
    try {
      const res = await fetch('/api/admin/assessments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          action: 'RESET_USER_TEST',
          assessmentId: assessment.id,
          email: userEmail
        })
      });
      const data = await res.json();
      if (data.success) {
        setAssessments(prev => prev.filter(item => item.id !== assessment.id));
        if (data.license) {
          setLicenses(prev => {
            const exists = prev.some(l => l.id === data.license.id || l.email === data.license.email);
            if (exists) {
              return prev.map(l =>
                l.id === data.license.id || l.email === data.license.email ? data.license : l
              );
            }
            return [data.license, ...prev];
          });
        }
        alert(`Test de ${fullName} (${userEmail}) reinicializado y licencia reactivada.`);
      } else {
        alert(data.error || 'No se pudo reinicializar el test.');
      }
    } catch {
      alert('Error de red al reinicializar el test.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Extraer emails automáticamente de un archivo .csv o .txt
  const handleFileUploadEmails = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const content = String(ev.target?.result || '');
      const emailMatches = content.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
      const uniqueEmails = Array.from(new Set(emailMatches.map(m => m.toLowerCase().trim())));
      if (uniqueEmails.length > 0) {
        setBulkEmailsText(prev =>
          prev.trim() ? `${prev.trim()}\n${uniqueEmails.join('\n')}` : uniqueEmails.join('\n')
        );
      } else {
        alert('No se detectaron correos válidos en el archivo seleccionado.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Crear licencias individuales o masivas en Railway
  const handleBulkCreateLicenses = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawTokens = bulkEmailsText
      .split(/[\r\n,;]+/)
      .map(s => s.trim().toLowerCase())
      .filter(s => s.includes('@'));
    const uniqueEmails = Array.from(new Set(rawTokens));

    if (uniqueEmails.length === 0) {
      alert('Por favor ingresa al menos un correo electrónico válido.');
      return;
    }

    setCreatingLicenses(true);
    try {
      const entries = uniqueEmails.map(email => ({
        email,
        empresa: bulkEmpresa.trim(),
        access_code: bulkAccessCode.trim() || 'innova2026'
      }));

      const res = await fetch('/api/admin/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          action: 'BULK_CREATE_LICENSES',
          entries,
          defaultCode: bulkAccessCode.trim() || 'innova2026',
          defaultEmpresa: bulkEmpresa.trim(),
          source: uniqueEmails.length > 1 ? 'EXCEL_BULK' : 'ADMIN_VIP'
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchAdminData(accessKey);
        setBulkEmailsText('');
        alert(`Se habilitaron ${data.count} licencia(s) de acceso exitosamente.`);
      } else {
        alert(data.error || 'Error creando licencias.');
      }
    } catch {
      alert('Error de conexión al crear licencias.');
    } finally {
      setCreatingLicenses(false);
    }
  };

  // Habilitar nuevo intento desde la pestaña de Licencias
  const handleResetLicenseAttempt = async (lic: any) => {
    const wipePrev = window.confirm(
      `¿Habilitar un nuevo intento para ${lic.email}?\n\nHaz clic en "Aceptar" para reactivar su licencia en estado Disponible (0 usos).`
    );
    if (!wipePrev) return;

    setUpdatingId(lic.id);
    try {
      const res = await fetch('/api/admin/assessments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          action: 'RESET_USER_TEST',
          licenseId: lic.id,
          email: lic.email,
          wipePrevious: false
        })
      });
      const data = await res.json();
      if (data.success && data.license) {
        setLicenses(prev => prev.map(item => (item.id === lic.id ? data.license : item)));
      } else {
        alert(data.error || 'Error habilitando nuevo intento.');
      }
    } catch {
      alert('Error de red al habilitar nuevo intento.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Eliminar / Revocar licencia
  const handleDeleteLicense = async (lic: any) => {
    if (!window.confirm(`¿Eliminar permanentemente el acceso autorizado para ${lic.email}?`)) return;
    setUpdatingId(lic.id);
    try {
      const res = await fetch(
        `/api/admin/assessments?key=${encodeURIComponent(accessKey)}&licenseId=${encodeURIComponent(lic.id)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (data.success) {
        setLicenses(prev => prev.filter(item => item.id !== lic.id));
      } else {
        alert(data.error || 'Error eliminando licencia.');
      }
    } catch {
      alert('Error de red al eliminar licencia.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Copiar Link Mágico al portapapeles
  const handleCopyMagicLink = (lic: any) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    const link = `${origin}/?token=${lic.magic_token}`;
    navigator.clipboard.writeText(link);
    setCopiedTokenId(lic.id);
    setTimeout(() => setCopiedTokenId(null), 2000);
  };

  // Copiar Código de Invitación directo al portapapeles
  const handleCopyInviteCode = (lic: any) => {
    navigator.clipboard.writeText(lic.access_code);
    setCopiedCodeId(lic.id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Generar Códigos de 1 Uso sin Email (Prospección LinkedIn / VIP)
  const handleGenerateUnclaimedCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrefix = (codePrefix || 'VIP').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'VIP';
    const count = Math.min(Math.max(Number(codeQuantity) || 1, 1), 50);

    setGeneratingCodes(true);
    try {
      const entries = [];
      const usedCodesInBatch = new Set<string>();
      for (let i = 0; i < count; i++) {
        let rand = Math.floor(1000 + Math.random() * 9000);
        let code = `${cleanPrefix}-${rand}`;
        while (usedCodesInBatch.has(code)) {
          rand = Math.floor(1000 + Math.random() * 9000);
          code = `${cleanPrefix}-${rand}`;
        }
        usedCodesInBatch.add(code);
        entries.push({
          email: `unclaimed_${code.toLowerCase()}@pending.mes`,
          access_code: code,
          empresa: codeCampaign.trim() || 'Prospección LinkedIn',
          source: 'LINKEDIN_CODE'
        });
      }

      const res = await fetch('/api/admin/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: accessKey,
          action: 'BULK_CREATE_LICENSES',
          entries,
          source: 'LINKEDIN_CODE'
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchAdminData(accessKey);
        alert(`Se generaron ${data.count} código(s) de invitación de 1 uso exitosamente.`);
      } else {
        alert(data.error || 'Error generando códigos de invitación.');
      }
    } catch {
      alert('Error de conexión al generar códigos.');
    } finally {
      setGeneratingCodes(false);
    }
  };

  // Helpers para contacto directo WhatsApp y Email
  const buildWhatsAppUrl = (assessment: any) => {
    const rawPhone = assessment.client?.telefono || '';
    const digits = rawPhone.replace(/\D/g, '');
    if (!digits) return null;
    const nombre = assessment.client?.nombre || 'Ejecutivo';
    const empresa = assessment.client?.empresa ? ` de ${assessment.client.empresa}` : '';
    const msg = `Hola ${nombre}, te escribo desde el equipo de Mentoring Ejecutivo M.E.S. respecto a tu Auditoría Sistémica${empresa}.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  const buildMailtoUrl = (assessment: any) => {
    const email = assessment.client?.email;
    if (!email) return null;
    const nombre = assessment.client?.nombre || '';
    const subject = `Resultados Auditoría de Liderazgo M.E.S. - ${nombre}`;
    const body = `Hola ${nombre},\n\nTe contactamos respecto a tu diagnóstico ejecutivo M.E.S.\n\nSaludos cordiales,\nEquipo InnovaAgile`;
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  // Separación por pestañas: Ejecutivos Activos vs Histórico / Inactivos
  const activeAssessments = useMemo(
    () => assessments.filter(a => a.is_active !== false),
    [assessments]
  );
  const inactiveAssessments = useMemo(
    () => assessments.filter(a => a.is_active === false),
    [assessments]
  );

  // Listas únicas de Empresas y Cargos para sugerencias rápidas en filtros
  const uniqueCompanies = useMemo(() => {
    const set = new Set<string>();
    assessments.forEach(a => {
      const emp = (a.client?.empresa || '').trim();
      if (emp) set.add(emp);
    });
    return Array.from(set).sort();
  }, [assessments]);

  const uniqueRoles = useMemo(() => {
    const set = new Set<string>();
    assessments.forEach(a => {
      const cargo = (a.client?.cargo || '').trim();
      if (cargo) set.add(cargo);
    });
    return Array.from(set).sort();
  }, [assessments]);

  // Aplicación de los filtros independientes sobre la pestaña activa
  const baseListForTab = activeTab === 'ACTIVE' ? activeAssessments : inactiveAssessments;

  const filteredAssessments = useMemo(() => {
    return baseListForTab.filter(a => {
      // 1. Filtro Búsqueda (Nombre / Apellido / Email)
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase().trim();
        const fullNameAndEmail = `${a.client?.nombre || ''} ${a.client?.apellido || ''} ${a.client?.email || ''}`.toLowerCase();
        if (!fullNameAndEmail.includes(q)) return false;
      }

      // 2. Filtro Empresa
      if (companyFilter.trim() !== '') {
        const emp = (a.client?.empresa || '').toLowerCase();
        if (!emp.includes(companyFilter.toLowerCase().trim())) return false;
      }

      // 3. Filtro Cargo
      if (roleFilter.trim() !== '') {
        const cargo = (a.client?.cargo || '').toLowerCase();
        if (!cargo.includes(roleFilter.toLowerCase().trim())) return false;
      }

      // 4. Filtro Estrato Jerárquico
      if (stratumFilter !== 'ALL') {
        if (String(a.client?.hierarchy_level || '') !== stratumFilter) return false;
      }

      // 5. Filtro Estado de Evaluación
      if (statusFilter !== 'ALL') {
        if (a.status !== statusFilter) return false;
      }

      // 6. Filtro Etapa CRM
      if (crmFilter !== 'ALL') {
        const stage = a.crm_stage || 'DIAGNOSTICO';
        if (stage !== crmFilter) return false;
      }

      return true;
    });
  }, [baseListForTab, searchQuery, companyFilter, roleFilter, stratumFilter, statusFilter, crmFilter]);

  // KPIs Ejecutivos Superiores (calculados sobre Ejecutivos Activos y Totales)
  const kpis = useMemo(() => {
    const totalActivos = activeAssessments.length;
    const completadosActivos = activeAssessments.filter(a => a.status === 'COMPLETED');
    const enProgresoActivos = activeAssessments.filter(a => a.status !== 'COMPLETED');
    const conversionRate = totalActivos > 0 ? Math.round((completadosActivos.length / totalActivos) * 100) : 0;

    const avgGlobal =
      completadosActivos.length > 0
        ? Math.round(
            completadosActivos.reduce((acc, cur) => acc + (Number(cur.global_score) || 0), 0) /
              completadosActivos.length
          )
        : 0;

    const enMentoring = activeAssessments.filter(
      a => a.crm_stage === 'EN_MENTORING' || a.crm_stage === 'KICKOFF_AGENDADO' || a.crm_stage === 'PROPUESTA'
    ).length;

    return {
      totalActivos,
      totalInactivos: inactiveAssessments.length,
      completadosCount: completadosActivos.length,
      enProgresoCount: enProgresoActivos.length,
      conversionRate,
      avgGlobal,
      enMentoring
    };
  }, [activeAssessments, inactiveAssessments]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    companyFilter.trim() !== '' ||
    roleFilter.trim() !== '' ||
    stratumFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    crmFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setCompanyFilter('');
    setRoleFilter('');
    setStratumFilter('ALL');
    setStatusFilter('ALL');
    setCrmFilter('ALL');
  };

  const handleExportCSV = () => {
    const headers = [
      'Fecha',
      'Vista',
      'Nombre',
      'Apellido',
      'Empresa',
      'Cargo',
      'Email',
      'Telefono',
      'Estrato',
      'Estado Evaluacion',
      'Etapa CRM',
      'SAC (%)',
      'SIC (%)',
      'Score Global',
      'Punto Ciego Critico',
      'Veredicto',
      'Notas del Mentor'
    ];

    const rows = filteredAssessments.map(a => {
      const lowest = a.calculated_payload?.lowest_competency?.name || '-';
      const cleanNotes = (a.admin_notes || '').replace(/"/g, '""').replace(/\r?\n/g, ' ');
      return [
        new Date(a.started_at).toLocaleDateString('es-CL'),
        a.is_active !== false ? 'ACTIVO' : 'HISTORICO_INACTIVO',
        `"${a.client?.nombre || ''}"`,
        `"${a.client?.apellido || ''}"`,
        `"${a.client?.empresa || ''}"`,
        `"${a.client?.cargo || ''}"`,
        `"${a.client?.email || ''}"`,
        `"${a.client?.telefono || ''}"`,
        a.client?.hierarchy_level || '',
        a.status,
        `"${a.crm_stage || 'DIAGNOSTICO'}"`,
        a.sac_score != null ? Math.round(a.sac_score) : '',
        a.sic_score != null ? Math.round(a.sic_score) : '',
        a.global_score != null ? Math.round(a.global_score) : '',
        `"${lowest}"`,
        `"${a.audit_verdict || ''}"`,
        `"${cleanNotes}"`
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `consola_mes_${activeTab.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (viewingReport) {
    return (
      <div>
        <div className="bg-amber-400 text-slate-900 px-8 py-2.5 text-xs font-extrabold uppercase tracking-wider flex justify-between items-center print:hidden">
          <span>Modo Vista de Administrador · Inspeccionando Reporte de Cliente</span>
          <button
            onClick={() => setViewingReport(false)}
            className="bg-slate-900 text-white px-4 py-1.5 rounded-md text-xs font-bold hover:bg-slate-800"
          >
            ← Volver a la Consola Operativa
          </button>
        </div>
        <ExecutiveReportView onNavigate={() => setViewingReport(false)} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="bg-white rounded-2xl p-10 max-w-md w-full shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-[#A9D42C]"></div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">InnovaAgile Backoffice</span>
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">Torre de Control M.E.S.</h1>
            <p className="text-sm text-slate-500 mt-1">
              Ingresa la llave maestra para acceder a la consola operativa, CRM ejecutivo y calibración normativa.
            </p>
          </div>
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-lg">
              {errorMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-2">Clave de Acceso</label>
            <input
              type="password"
              value={accessKey}
              onChange={e => setAccessKey(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl text-sm transition-all"
          >
            {loading ? 'Verificando...' : 'Ingresar a la Consola →'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {/* HEADER SUPERIOR */}
      <header className="bg-[#0F172A] text-white px-6 lg:px-10 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full bg-[#A9D42C]"></div>
          <div>
            <h1 className="font-extrabold tracking-tight text-lg">Consola Operativa & CRM Ejecutivo M.E.S.</h1>
            <p className="text-xs text-slate-400">
              Gestión de Ejecutivos Evaluados, Pipeline de Mentoring y Calibración Normativa
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowStratumPanel(prev => !prev)}
            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
              showStratumPanel
                ? 'bg-amber-400 text-slate-900 border-amber-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            ⚙ {showStratumPanel ? 'Ocultar Baremos' : 'Calibrar Baremos'}
          </button>
          <button
            onClick={() => fetchAdminData(accessKey)}
            disabled={loading}
            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-bold border border-slate-700"
          >
            {loading ? 'Actualizando...' : '↻ Actualizar Datos'}
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-[#A9D42C] hover:bg-[#86a821] text-slate-900 px-5 py-2 rounded-lg text-xs font-extrabold shadow-sm"
          >
            ⬇ Exportar Vista CSV ({filteredAssessments.length})
          </button>
          <button
            onClick={handleLogoutAdmin}
            className="bg-slate-800 hover:bg-rose-950/80 text-slate-300 hover:text-rose-200 px-4 py-2 rounded-lg text-xs font-bold border border-slate-700 hover:border-rose-800 transition-all"
          >
            🚪 Cerrar Sesión
          </button>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-6 mt-8 space-y-8">
        {/* KPIs EJECUTIVOS SUPERIORES */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Ejecutivos Activos
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-slate-900">{kpis.totalActivos}</span>
              <span className="text-xs font-bold text-slate-500">
                {kpis.totalInactivos} en archivo
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Registros en bandeja operativa</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Diagnósticos Completados
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-[#668216]">{kpis.completadosCount}</span>
              <span className="text-xs font-extrabold bg-lime-100 text-[#668216] px-2 py-0.5 rounded-full">
                {kpis.conversionRate}% tasa
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Con reporte ejecutivo listo</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Evaluaciones en Curso
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-amber-600">{kpis.enProgresoCount}</span>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                Pendientes
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Candidatos respondiendo test</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Pipeline Comercial Activo
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-indigo-600">{kpis.enMentoring}</span>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                Kick-off / Mentoring
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">En gestión comercial avanzada</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Score Global Promedio
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-slate-900">{kpis.avgGlobal}%</span>
              <span className="text-xs font-bold text-slate-500">M.E.S. Index</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Promedio de ejecutivos activos</p>
          </div>
        </section>

        {/* CALIBRADOR DE BAREMOS POBLACIONALES (COLAPSABLE) */}
        {showStratumPanel && (
          <section className="bg-white rounded-2xl p-8 border border-amber-300 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Calibración de Baremos Normativos por Estrato
                </h2>
                <p className="text-xs text-slate-500">
                  Ajusta la Media Poblacional y Desviación Estándar en vivo sin tocar el código fuente.
                </p>
              </div>
              <button
                onClick={() => setShowStratumPanel(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-700"
              >
                ✕ Cerrar panel
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stratums.map((s, idx) => (
                <div key={s.stratum} className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#86a821]">
                      Estrato {s.stratum}
                    </span>
                    <span className="text-xs font-bold text-slate-700">{s.stratum_name}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Media (μ)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={s.population_mean}
                        onChange={e => {
                          const next = [...stratums];
                          next[idx].population_mean = e.target.value;
                          setStratums(next);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Desv. Est. (σ)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={s.population_std_dev}
                        onChange={e => {
                          const next = [...stratums];
                          next[idx].population_std_dev = e.target.value;
                          setStratums(next);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-bold bg-white"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => handleUpdateStratum(s)}
                    disabled={savingStratum === s.stratum}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg text-xs font-bold transition-all"
                  >
                    {savingStratum === s.stratum ? 'Guardando...' : 'Guardar Baremo'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CONSOLA PRINCIPAL: PESTAÑAS + FILTROS INDEPENDIENTES + TABLA / LICENCIAS */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* PESTAÑAS DE VISTA: EJECUTIVOS ACTIVOS vs HISTÓRICO / INACTIVOS vs ACCESOS & INVITACIONES */}
          <div className="border-b border-slate-200 bg-slate-100/70 px-6 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('ACTIVE')}
                className={`px-5 py-3 rounded-t-xl text-xs font-extrabold uppercase tracking-wider border-t border-x transition-all flex items-center gap-2.5 ${
                  activeTab === 'ACTIVE'
                    ? 'bg-white text-slate-900 border-slate-200 shadow-sm -mb-px'
                    : 'bg-transparent text-slate-500 border-transparent hover:text-slate-800'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#A9D42C]"></span>
                Ejecutivos Activos
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-900 text-white font-bold">
                  {activeAssessments.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('INACTIVE')}
                className={`px-5 py-3 rounded-t-xl text-xs font-extrabold uppercase tracking-wider border-t border-x transition-all flex items-center gap-2.5 ${
                  activeTab === 'INACTIVE'
                    ? 'bg-white text-slate-900 border-slate-200 shadow-sm -mb-px'
                    : 'bg-transparent text-slate-500 border-transparent hover:text-slate-800'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                Histórico / Inactivos
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-200 text-slate-700 font-bold">
                  {inactiveAssessments.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('LICENSES')}
                className={`px-5 py-3 rounded-t-xl text-xs font-extrabold uppercase tracking-wider border-t border-x transition-all flex items-center gap-2.5 ${
                  activeTab === 'LICENSES'
                    ? 'bg-white text-slate-900 border-slate-200 shadow-sm -mb-px'
                    : 'bg-transparent text-slate-500 border-transparent hover:text-slate-800'
                }`}
              >
                <span>🔑 Accesos & Invitaciones ({licenses.length})</span>
              </button>
            </div>

            {activeTab !== 'LICENSES' && (
              <div className="pb-3 text-xs text-slate-500 font-medium">
                Mostrando <strong className="text-slate-900">{filteredAssessments.length}</strong> de{' '}
                <strong>{baseListForTab.length}</strong> registros en esta vista
              </div>
            )}
          </div>

          {activeTab === 'LICENSES' ? (
            <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* COLUMNA IZQUIERDA: CORREOS + GENERADOR DE CÓDIGOS SIN EMAIL */}
              <div className="lg:col-span-4 space-y-6 self-start">
                {/* BLOQUE 1: AGREGAR / REGALAR ACCESO INDIVIDUAL O LOTE DESDE EXCEL */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#86a821]">
                      Gatekeeper & Lista Blanca
                    </span>
                    <h3 className="text-base font-black text-slate-900 mt-0.5">
                      Agregar / Regalar Acceso Individual o Lote
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Pega uno o múltiples correos desde Excel o sube un archivo .csv / .txt para habilitar licencias.
                    </p>
                  </div>

                  <form onSubmit={handleBulkCreateLicenses} className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                        Correos a Autorizar <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        rows={4}
                        value={bulkEmailsText}
                        onChange={e => setBulkEmailsText(e.target.value)}
                        placeholder={'ejecutivo1@empresa.com\nejecutivo2@empresa.com'}
                        className="w-full p-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                      />
                      <div className="mt-2">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          O importar desde archivo Excel (.csv / .txt):
                        </label>
                        <input
                          type="file"
                          accept=".csv,.txt"
                          onChange={handleFileUploadEmails}
                          className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-200 file:text-slate-800 hover:file:bg-slate-300 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                        Empresa / Cohorte (Opcional)
                      </label>
                      <input
                        type="text"
                        value={bulkEmpresa}
                        onChange={e => setBulkEmpresa(e.target.value)}
                        placeholder="Ej: Cortesía VIP o Empresa X"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                        Clave de Acceso Asignada
                      </label>
                      <input
                        type="text"
                        value={bulkAccessCode}
                        onChange={e => setBulkAccessCode(e.target.value)}
                        placeholder="innova2026"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={creatingLicenses}
                      className="w-full bg-[#0F172A] hover:bg-slate-800 text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all disabled:opacity-60"
                    >
                      {creatingLicenses ? 'Habilitando Accesos...' : 'Habilitar Accesos en Railway'}
                    </button>
                  </form>
                </div>

                {/* BLOQUE 2: GENERAR CÓDIGOS DE 1 USO SIN EMAIL (PROSPECCIÓN LINKEDIN) */}
                <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-6 space-y-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600">
                      Outreach & Prospección Directa
                    </span>
                    <h3 className="text-base font-black text-slate-900 mt-0.5">
                      🎟 Generar Códigos de 1 Uso sin Email (Prospección LinkedIn)
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Crea códigos únicos para enviar por mensaje directo. Al reclamarlo en el Paso 0, el sistema vinculará automáticamente el correo y nombre del prospecto.
                    </p>
                  </div>

                  <form onSubmit={handleGenerateUnclaimedCodes} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                          Prefijo del Código
                        </label>
                        <input
                          type="text"
                          value={codePrefix}
                          onChange={e => setCodePrefix(e.target.value.toUpperCase())}
                          placeholder="VIP"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                          Cantidad
                        </label>
                        <select
                          value={codeQuantity}
                          onChange={e => setCodeQuantity(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value={1}>1 código</option>
                          <option value={5}>5 códigos</option>
                          <option value={10}>10 códigos</option>
                          <option value={20}>20 códigos</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                        Empresa / Campaña
                      </label>
                      <input
                        type="text"
                        value={codeCampaign}
                        onChange={e => setCodeCampaign(e.target.value)}
                        placeholder="Ej: Campaña LinkedIn Octubre"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={generatingCodes}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all disabled:opacity-60 cursor-pointer"
                    >
                      {generatingCodes ? 'Generando Códigos...' : '⚡ Generar Códigos de Invitación'}
                    </button>
                  </form>
                </div>
              </div>

              {/* BLOQUE DERECHO: TABLA DE CORREOS AUTORIZADOS */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      Correos y Códigos Autorizados ({licenses.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Control de licencias activas, códigos de LinkedIn, links mágicos directos y reactivación de intentos.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={licenseSearch}
                    onChange={e => setLicenseSearch(e.target.value)}
                    placeholder="Buscar correo, código o empresa..."
                    className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                  />
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                        <th className="py-3 px-4">Correo / Prospecto</th>
                        <th className="py-3 px-4">Empresa / Campaña</th>
                        <th className="py-3 px-4">Clave / Código</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-4">Origen</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {licenses
                        .filter(lic => {
                          if (!licenseSearch.trim()) return true;
                          const q = licenseSearch.toLowerCase().trim();
                          return (
                            (lic.email || '').toLowerCase().includes(q) ||
                            (lic.access_code || '').toLowerCase().includes(q) ||
                            (lic.empresa || '').toLowerCase().includes(q) ||
                            (lic.nombre || '').toLowerCase().includes(q)
                          );
                        })
                        .map(lic => {
                          const isBusy = savingId === lic.id;
                          const isUnclaimed = String(lic.email || '').endsWith('@pending.mes');
                          return (
                            <tr key={lic.id} className={isBusy ? 'opacity-50 pointer-events-none' : 'hover:bg-slate-50'}>
                              <td className="py-3.5 px-4 font-bold text-slate-900">
                                {isUnclaimed ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-extrabold">
                                    🎟 Código Abierto (Pendiente de Reclamar)
                                  </span>
                                ) : (
                                  <>
                                    {lic.email}
                                    {lic.nombre && (
                                      <span className="block text-[10px] font-normal text-slate-400">{lic.nombre}</span>
                                    )}
                                  </>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-slate-600">{lic.empresa || '-'}</td>
                              <td className="py-3.5 px-4">
                                <span className="font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-800 border border-slate-200">
                                  {lic.access_code}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap font-bold">
                                {lic.status === 'AVAILABLE' && (
                                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full text-[11px]">
                                    🟢 Disponible
                                  </span>
                                )}
                                {lic.status === 'IN_PROGRESS' && (
                                  <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full text-[11px]">
                                    🟡 En Curso
                                  </span>
                                )}
                                {lic.status === 'USED' && (
                                  <span className="text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full text-[11px]">
                                    🔵 Utilizado
                                  </span>
                                )}
                                {lic.status === 'REVOKED' && (
                                  <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full text-[11px]">
                                    🔴 Revocado
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {lic.source || 'ADMIN_VIP'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyInviteCode(lic)}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-all"
                                    title="Copiar código al portapapeles para enviar por LinkedIn"
                                  >
                                    {copiedCodeId === lic.id ? '✓ Código Copiado' : '📋 Copiar Código'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMagicLink(lic)}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-all"
                                    title="Copiar Link Mágico al portapapeles"
                                  >
                                    {copiedTokenId === lic.id ? '✓ Copiado' : '🔗 Copiar Link Mágico'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleResetLicenseAttempt(lic)}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white transition-all"
                                    title="Habilitar nuevo intento (resetea estado a Disponible)"
                                  >
                                    🔄 Habilitar Nuevo Intento
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteLicense(lic)}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition-all"
                                    title="Revocar / Eliminar acceso"
                                  >
                                    🗑
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      {licenses.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                            No hay licencias registradas aún. Usa el panel izquierdo para agregar correos o códigos de invitación.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* BARRA DE FILTROS AVANZADOS INDEPENDIENTES */}
              <div className="p-6 bg-slate-50/70 border-b border-slate-200 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Filtros Operativos Independientes
                  </h3>
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="text-xs font-bold text-rose-600 hover:text-rose-700 underline"
                    >
                      ✕ Limpiar todos los filtros
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  {/* 1. Búsqueda por Nombre o Email */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Ejecutivo (Nombre / Email)
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Juan Pérez o @correo..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                    />
                  </div>

                  {/* 2. Filtro independiente por Empresa */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Empresa
                    </label>
                    <input
                      type="text"
                      list="companies-datalist"
                      placeholder="Todas las empresas..."
                      value={companyFilter}
                      onChange={e => setCompanyFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                    />
                    <datalist id="companies-datalist">
                      {uniqueCompanies.map(c => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>

                  {/* 3. Filtro independiente por Cargo */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Cargo
                    </label>
                    <input
                      type="text"
                      list="roles-datalist"
                      placeholder="Todos los cargos..."
                      value={roleFilter}
                      onChange={e => setRoleFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                    />
                    <datalist id="roles-datalist">
                      {uniqueRoles.map(r => (
                        <option key={r} value={r} />
                      ))}
                    </datalist>
                  </div>

                  {/* 4. Filtro independiente por Estrato Jerárquico */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Estrato Jerárquico
                    </label>
                    <select
                      value={stratumFilter}
                      onChange={e => setStratumFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                    >
                      <option value="ALL">Todos los estratos</option>
                      <option value="1">Estrato 1 · Jefatura / Supervisión</option>
                      <option value="2">Estrato 2 · Gerencia / Subgerencia</option>
                      <option value="3">Estrato 3 · C-Level / Alta Dirección</option>
                    </select>
                  </div>

                  {/* 5. Filtro independiente por Estado de Evaluación */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Estado de Evaluación
                    </label>
                    <select
                      value={statusFilter}
                      onChange={e => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                    >
                      <option value="ALL">Todos los estados</option>
                      <option value="COMPLETED">Completado (Reporte listo)</option>
                      <option value="IN_PROGRESS">En Curso (Incompleto)</option>
                    </select>
                  </div>

                  {/* 6. Filtro Comercial CRM */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Etapa Comercial (CRM)
                    </label>
                    <select
                      value={crmFilter}
                      onChange={e => setCrmFilter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
                    >
                      <option value="ALL">Todas las etapas CRM</option>
                      {CRM_STAGES.map(st => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* TABLA OPERATIVA DE EJECUTIVOS */}
              <div className="overflow-x-auto">
                {filteredAssessments.length === 0 ? (
                  <div className="p-16 text-center space-y-3">
                    <p className="text-base font-extrabold text-slate-700">
                      {activeTab === 'ACTIVE'
                        ? 'No se encontraron ejecutivos activos con los filtros seleccionados.'
                        : 'No hay registros en el Histórico / Inactivos con los filtros seleccionados.'}
                    </p>
                    <p className="text-xs text-slate-400">
                      Puedes ajustar los filtros superiores o cambiar entre las pestañas &ldquo;Ejecutivos Activos&rdquo; e &ldquo;Histórico / Inactivos&rdquo;.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                        <th className="py-3.5 px-4">Fecha</th>
                        <th className="py-3.5 px-4">Ejecutivo & Contacto</th>
                        <th className="py-3.5 px-4">Empresa / Cargo / Estrato</th>
                        <th className="py-3.5 px-4">Estado Test & Scores</th>
                        <th className="py-3.5 px-4">Punto Ciego Crítico</th>
                        <th className="py-3.5 px-4">Etapa Comercial (CRM)</th>
                        <th className="py-3.5 px-4">Notas Mentor</th>
                        <th className="py-3.5 px-4 text-right">Acciones Operativas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredAssessments.map(a => {
                        const lowest = a.calculated_payload?.lowest_competency;
                        const currentStage = a.crm_stage || 'DIAGNOSTICO';
                        const stageObj =
                          CRM_STAGES.find(s => s.value === currentStage) || CRM_STAGES[0];
                        const waUrl = buildWhatsAppUrl(a);
                        const mailUrl = buildMailtoUrl(a);
                        const isRowBusy = updatingId === a.id;
                        const hasNotes = Boolean(a.admin_notes && a.admin_notes.trim().length > 0);
                        const stratumNum = Number(a.client?.hierarchy_level || 0);
                        const matchedLicense = licenses.find(
                          l => l.email?.toLowerCase() === a.client?.email?.toLowerCase()
                        );
                        const campaignLabel =
                          matchedLicense?.empresa ||
                          (matchedLicense?.source && matchedLicense.source !== 'ADMIN_VIP'
                            ? matchedLicense.source
                            : '');

                        return (
                          <tr
                            key={a.id}
                            className={`hover:bg-slate-50/90 transition-colors ${
                              isRowBusy ? 'opacity-60 pointer-events-none' : ''
                            }`}
                          >
                            {/* FECHA */}
                            <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap align-top">
                              <div className="font-bold text-slate-700">
                                {new Date(a.started_at).toLocaleDateString('es-CL', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {new Date(a.started_at).toLocaleTimeString('es-CL', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </div>
                              {campaignLabel && (
                                <div
                                  className="text-[10px] text-slate-400 font-medium truncate max-w-[115px] mt-0.5"
                                  title={campaignLabel}
                                >
                                  {campaignLabel}
                                </div>
                              )}
                            </td>

                            {/* EJECUTIVO + CONTACTO DIRECTO WHATSAPP / EMAIL */}
                            <td className="py-4 px-4 align-top">
                              <p className="font-extrabold text-slate-900">
                                {a.client?.nombre} {a.client?.apellido}
                              </p>
                              <p className="text-xs text-slate-500">{a.client?.email}</p>
                              {a.client?.telefono && (
                                <p className="text-[11px] text-slate-400">{a.client.telefono}</p>
                              )}
                              <div className="flex items-center gap-1.5 mt-2">
                                {waUrl && (
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Contactar directo por WhatsApp"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                  >
                                    <span>💬 WhatsApp</span>
                                  </a>
                                )}
                                {mailUrl && (
                                  <a
                                    href={mailUrl}
                                    title="Enviar correo directo"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors"
                                  >
                                    <span>✉ Email</span>
                                  </a>
                                )}
                              </div>
                            </td>

                            {/* EMPRESA / CARGO / ESTRATO */}
                            <td className="py-4 px-4 align-top">
                              <p className="font-bold text-slate-800">{a.client?.empresa || '-'}</p>
                              <p className="text-xs text-slate-500">{a.client?.cargo || '-'}</p>
                              <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-extrabold uppercase">
                                {STRATUM_LABELS[stratumNum] || `Estrato ${stratumNum || '-'}`}
                              </span>
                            </td>

                            {/* ESTADO DE EVALUACIÓN Y SCORES */}
                            <td className="py-4 px-4 align-top">
                              <div>
                                <span
                                  className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                    a.status === 'COMPLETED'
                                      ? 'bg-lime-100 text-[#668216]'
                                      : 'bg-amber-100 text-amber-700'
                                  }`}
                                >
                                  {a.status === 'COMPLETED'
                                    ? 'Completado'
                                    : `En curso (${a._count?.raw_responses || 0} resp)`}
                                </span>
                              </div>
                              {a.sac_score != null ? (
                                <div className="mt-2 text-xs font-bold text-slate-700 space-y-0.5">
                                  <div>
                                    Global:{' '}
                                    <span className="text-slate-900 font-black">
                                      {Math.round(a.global_score ?? 0)}%
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    SAC {Math.round(a.sac_score)}% · SIC {Math.round(a.sic_score ?? 0)}%
                                  </div>
                                </div>
                              ) : (
                                <span className="block mt-1 text-xs text-slate-400">Sin puntaje aún</span>
                              )}
                            </td>

                            {/* PUNTO CIEGO CRÍTICO */}
                            <td className="py-4 px-4 align-top">
                              {lowest ? (
                                <span className="inline-block text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md">
                                  {lowest.id}. {lowest.name} (P{lowest.percentile})
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400">-</span>
                              )}
                            </td>

                            {/* SELECTOR DE ESTADO COMERCIAL (CRM) */}
                            <td className="py-4 px-4 align-top">
                              <select
                                value={currentStage}
                                onChange={e => handleCrmStageChange(a.id, e.target.value)}
                                className={`px-3 py-1.5 rounded-lg border text-xs font-extrabold focus:outline-none focus:ring-2 focus:ring-[#A9D42C] cursor-pointer ${stageObj.badgeClass}`}
                              >
                                {CRM_STAGES.map(stage => (
                                  <option
                                    key={stage.value}
                                    value={stage.value}
                                    className="bg-white text-slate-900 font-semibold"
                                  >
                                    {stage.label}
                                  </option>
                                ))}
                              </select>
                            </td>

                            {/* MODAL DE NOTAS DEL MENTOR */}
                            <td className="py-4 px-4 align-top">
                              <button
                                onClick={() => openNotesModal(a)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 ${
                                  hasNotes
                                    ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                <span>📝 {hasNotes ? 'Ver / Editar Notas' : '+ Agregar Nota'}</span>
                              </button>
                              {hasNotes && (
                                <p
                                  className="text-[11px] text-slate-500 mt-1 max-w-[180px] truncate"
                                  title={a.admin_notes}
                                >
                                  {a.admin_notes}
                                </p>
                              )}
                            </td>

                            {/* ACCIONES OPERATIVAS: REPORTE, REINICIAR TEST, ACTIVAR/DESACTIVAR, ELIMINAR */}
                            <td className="py-4 px-4 text-right align-top whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenReport(a)}
                                  disabled={a.status !== 'COMPLETED'}
                                  className={`flex flex-col items-center justify-center text-center px-2.5 py-1.5 rounded-xl border text-[10px] font-bold leading-tight min-w-[58px] transition-all ${
                                    a.status === 'COMPLETED'
                                      ? 'bg-[#0F172A] text-white border-[#0F172A] hover:bg-slate-800 shadow-sm'
                                      : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                  }`}
                                >
                                  <span className="text-xs mb-0.5">📊</span>
                                  <span>Ver</span>
                                  <span>Reporte</span>
                                </button>

                                <button
                                  onClick={() => handleResetUserTest(a)}
                                  disabled={savingId === a.id}
                                  className="flex flex-col items-center justify-center text-center px-2.5 py-1.5 rounded-xl border text-[10px] font-bold leading-tight min-w-[58px] bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-600 hover:text-white transition-all"
                                  title="Reinicializar el test para este usuario (borra el intento fallido y reactiva su cupo de acceso)"
                                >
                                  <span className="text-xs mb-0.5">🔄</span>
                                  <span>Reiniciar</span>
                                  <span>Test</span>
                                </button>

                                <button
                                  onClick={() => handleToggleActive(a)}
                                  title={
                                    a.is_active !== false
                                      ? 'Desactivar y mover a Histórico / Inactivos'
                                      : 'Reactivar y mover a Ejecutivos Activos'
                                  }
                                  className={`flex flex-col items-center justify-center text-center px-2.5 py-1.5 rounded-xl border text-[10px] font-bold leading-tight min-w-[58px] transition-all ${
                                    a.is_active !== false
                                      ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                                      : 'bg-lime-50 text-[#668216] border-lime-300 hover:bg-lime-100'
                                  }`}
                                >
                                  <span className="text-xs mb-0.5">{a.is_active !== false ? '📁' : '🟢'}</span>
                                  <span>{a.is_active !== false ? 'Archivar' : 'Activar'}</span>
                                  <span>Registro</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setDeleteModalTarget(a);
                                    setDeleteConfirmText('');
                                  }}
                                  title="Eliminar registro permanentemente"
                                  className="flex flex-col items-center justify-center text-center px-2.5 py-1.5 rounded-xl border text-[10px] font-bold leading-tight min-w-[58px] bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100 transition-all"
                                >
                                  <span className="text-xs mb-0.5">🗑</span>
                                  <span>Borrar</span>
                                  <span>Registro</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* MODAL DE NOTAS DEL MENTOR */}
      {notesModalTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#86a821]">
                  Bitácora Confidencial de Mentoring
                </span>
                <h3 className="text-lg font-black text-slate-900">
                  Notas del Mentor · {notesModalTarget.client?.nombre}{' '}
                  {notesModalTarget.client?.apellido}
                </h3>
                <p className="text-xs text-slate-500">
                  {notesModalTarget.client?.cargo || 'Sin cargo'} en{' '}
                  {notesModalTarget.client?.empresa || 'Sin empresa'}
                </p>
              </div>
              <button
                onClick={() => setNotesModalTarget(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-2">
                Observaciones de Diagnóstico, Hipótesis de Intervención y Acuerdos Comerciales
              </label>
              <textarea
                rows={6}
                value={notesDraft}
                onChange={e => setNotesDraft(e.target.value)}
                placeholder="Escribe aquí tus apuntes clave para la sesión de Kick-off, dolores detectados, presupuesto o próximos pasos..."
                className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#A9D42C]"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setNotesModalTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="px-5 py-2 rounded-xl text-xs font-extrabold bg-[#0F172A] text-white hover:bg-slate-800"
              >
                {savingNotes ? 'Guardando...' : 'Guardar Notas'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE SEGURIDAD PARA ELIMINACIÓN PERMANENTE */}
      {deleteModalTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-lg font-black">
                !
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Eliminar Registro Permanentemente
                </h3>
                <p className="text-xs text-rose-600 font-semibold">
                  Esta acción es irreversible y borrará la auditoría y sus respuestas.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <p className="font-extrabold text-slate-900">
                {deleteModalTarget.client?.nombre} {deleteModalTarget.client?.apellido}
              </p>
              <p className="text-slate-500">
                {deleteModalTarget.client?.empresa} · {deleteModalTarget.client?.email}
              </p>
              <p className="text-slate-400">
                Nota: Si solo deseas ocultarlo de la bandeja principal, usa el botón{' '}
                <strong>&ldquo;Archivar&rdquo;</strong> para moverlo al Histórico.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Para confirmar, escribe <span className="font-black text-rose-600">ELIMINAR</span> a continuación:
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={e => setDeleteConfirmText(e.target.value)}
                placeholder="Escribe ELIMINAR"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalTarget(null);
                  setDeleteConfirmText('');
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== 'ELIMINAR' || deletingRecord}
                onClick={handleConfirmDelete}
                className={`px-5 py-2 rounded-xl text-xs font-extrabold text-white transition-all ${
                  deleteConfirmText.trim().toUpperCase() === 'ELIMINAR'
                    ? 'bg-rose-600 hover:bg-rose-700 shadow-sm'
                    : 'bg-rose-300 cursor-not-allowed'
                }`}
              >
                {deletingRecord ? 'Eliminando...' : 'Eliminar Definitivamente'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
