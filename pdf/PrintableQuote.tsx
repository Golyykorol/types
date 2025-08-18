import React, { useEffect } from 'react';

// Локальные мапы для подписей
const OBJECT_TYPE_LABELS: Record<string, string> = {
  apartment: 'Квартира',
  house: 'Частный дом'
};
const INSTALL_CLASS_LABELS: Record<string, string> = {
  basic: 'Базовый',
  optimal: 'Оптимальный',
  premium: 'Премиум',
  smart_wb: 'Умный дом (WB)'
};
const WALL_MATERIAL_LABELS: Record<string, string> = {
  none: 'Без штробы',
  gas: 'Газобетон',
  brick: 'Кирпич/Арболит',
  mono: 'Монолит'
};

interface PrintableQuoteProps {
  company: {
    name: string;
    phone: string;
    email: string;
    website: string;
  };
  formData: any;
  results: any;
  createdAt: string;
  showMaterials?: boolean;
  showWorksOnly?: boolean;
  onRender?: () => void;
}

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 700,
  color: '#0f172a',
  marginBottom: '8px',
  borderBottom: '1px solid #e2e8f0',
  paddingBottom: '6px',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '12px',
  marginBottom: '6px',
};

const labelStyle: React.CSSProperties = { color: '#475569' };
const valueStyle: React.CSSProperties = { fontWeight: 600, color: '#0f172a' };

export default function PrintableQuote({ company, formData, results, createdAt, showMaterials = true, showWorksOnly = false, onRender }: PrintableQuoteProps) {
  const brand = '#22c55e';
  // labels may be attached to results via any
  const labels: any = (results as any)?.labels || {};
  const discount = (results as any)?.discount || { active: false };
  const grandTotal = (results as any)?.grandTotal ?? (results as any)?.totalDiscounted ?? (results as any)?.Total ?? 0;
  const cableLength = (results as any)?.cableLength ?? (results as any)?.L_cable ?? 0;
  const chaseLength = (results as any)?.chaseLength ?? (results as any)?.L_sht ?? 0;
  const socketsCount = (results as any)?.socketsCount ?? (results as any)?.N_eff ?? 0;
  const kCab = (results as any)?.kCab ?? '—';
  const kStr = (results as any)?.kStr ?? '—';
  const kMat = (results as any)?.kMat ?? '—';

  // Вызываем onRender после завершения рендеринга
  useEffect(() => {
    if (onRender) {
      onRender();
    }
  }, [onRender]);

  return (
    <div
      id="printable-quote"
      style={{
        width: '794px',
        minHeight: '1123px',
        background: '#ffffff',
        color: '#0f172a',
        fontFamily:
          "Roboto, ui-sans-serif, system-ui, -apple-system, Segoe UI, Ubuntu, Cantarell, 'Noto Sans', 'Helvetica Neue', Arial",
        padding: '24px',
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div data-pdf-section="header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: brand }}>{company.name}</div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Смета на электромонтажные работы</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '12px', color: '#0f172a' }}>
          <div><strong>Дата:</strong> {new Date(createdAt).toLocaleDateString('ru-RU')}</div>
          <div><strong>Сайт:</strong> {company.website}</div>
          <div><strong>Тел.:</strong> {company.phone}</div>
          <div><strong>Email:</strong> {company.email}</div>
        </div>
      </div>

      {/* Summary card */}
      <div
        data-pdf-section="summary"
        style={{
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px',
          background:
            'linear-gradient(135deg, rgba(34,197,94,0.06), rgba(59,130,246,0.06))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '13px', color: '#334155' }}>ИТОГО стоимость</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: discount.active ? '#059669' : '#0f172a' }}>
              {discount.active ? (
                <>
                  <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '18px', marginRight: '8px' }}>
                    {Number((results as any)?.discount?.totalRaw || grandTotal).toLocaleString('ru-RU')} ₽
                  </span>
                  <span>{Number((results as any)?.discount?.totalDiscounted || grandTotal).toLocaleString('ru-RU')} ₽</span>
                </>
              ) : (
                <>{Number(grandTotal || 0).toLocaleString('ru-RU')} ₽</>
              )}
            </div>
          </div>
          <div
            style={{
              border: `2px solid ${brand}`,
              color: brand,
              borderRadius: '8px',
              padding: '8px 12px',
              fontWeight: 700,
              fontSize: '12px',
            }}
          >
            {discount.active ? 
              `Предварительный расчет • Скидка ${Math.round(((discount.percentWorks||0)+(discount.percentMaterials||0))/2*100)}%` : 
              'Предварительный расчет'}
          </div>
        </div>
      </div>

      {/* Parameters */}
      <div data-pdf-section="parameters" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', marginBottom: '16px' }}>
        <div style={sectionTitleStyle}>Параметры объекта</div>
        <div style={rowStyle}><span style={labelStyle}>Тип объекта</span><span style={valueStyle}>{OBJECT_TYPE_LABELS[formData.objectType]}</span></div>
        <div style={rowStyle}><span style={labelStyle}>Площадь</span><span style={valueStyle}>{formData.area} м²</span></div>
        <div style={rowStyle}><span style={labelStyle}>Класс монтажа</span><span style={valueStyle}>{INSTALL_CLASS_LABELS[formData.installClass]}</span></div>
        <div style={rowStyle}><span style={labelStyle}>Материал стен</span><span style={valueStyle}>{WALL_MATERIAL_LABELS[formData.wallMaterial]}</span></div>
        <div style={rowStyle}><span style={labelStyle}>Розетки и выключатели</span><span style={valueStyle}>{socketsCount}</span></div>
      </div>

      {/* Work prices - Detailed Table */}
      {!showWorksOnly && (
      <div data-pdf-section="works" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', marginBottom: '16px', pageBreakInside: 'avoid' }}>
        <div style={sectionTitleStyle}>Стоимость работ</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Наименование работ</th>
              <th style={{ padding: '8px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Ед.изм.</th>
              <th style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Кол-во</th>
              <th style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Цена за ед.</th>
              <th style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Сумма, руб.</th>
            </tr>
          </thead>
          <tbody>
            {/* Основные работы */}
            {results.cableWork > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Прокладка кабеля</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>м</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{cableLength || 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{cableLength > 0 ? Math.round(results.cableWork / cableLength) : 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.cableWork.toLocaleString('ru-RU')}</td>
              </tr>
            )}
            {results.chaseWork > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Штробление</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>м</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{chaseLength || 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{chaseLength > 0 ? Math.round(results.chaseWork / chaseLength) : 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.chaseWork.toLocaleString('ru-RU')}</td>
              </tr>
            )}
            {results.socketsWork > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Сверление розеток и выключателей</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>шт</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{socketsCount || 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{socketsCount > 0 ? Math.round(results.socketsWork / socketsCount) : 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.socketsWork.toLocaleString('ru-RU')}</td>
              </tr>
            )}
            {results.nicheWork > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Вырезка ниши для щита ({results.M_req || 0} мод)</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>шт</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>1</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.nicheWork}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.nicheWork.toLocaleString('ru-RU')}</td>
              </tr>
            )}
            {/* Дополнительные работы из dynamicWorkItems */}
            {(results as any).dynamicWorkItems?.filter((it: any) => (it?.total || 0) > 0).map((it: any, idx: number) => (
              <tr key={`work-${idx}`}>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>{it.name || 'Электромонтажные работы'}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>{it.unit || 'шт'}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{Number(it.qty || 0).toLocaleString('ru-RU')}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{it.qty > 0 ? Math.round((it.total || 0) / it.qty) : 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{(it.total || 0).toLocaleString('ru-RU')}</td>
              </tr>
            ))}
            {/* Сборка щита */}
            {results.shieldAssemblyWork > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Сборка электрощита</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>мод</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.M_req || 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.M_req > 0 ? Math.round(results.shieldAssemblyWork / results.M_req) : 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.shieldAssemblyWork.toLocaleString('ru-RU')}</td>
              </tr>
            )}
            {/* Умный дом */}
            {results.smartHomeWork > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Умный дом (работы)</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>комплект</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>1</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.smartHomeWork}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.smartHomeWork.toLocaleString('ru-RU')}</td>
              </tr>
            )}
          </tbody>
        </table>
        {/* Новые работы */}
        {((results as any).uiFlags?.shieldAssemblyWork ?? true) && (results as any).shieldAssemblyWork ? (
          <div style={rowStyle}>
            <span style={labelStyle}>{(results as any).labels?.['label.shield_assembly_work'] || 'Сборка электрощита'}</span>
            <span style={valueStyle}>
              {(((results as any).shieldAssemblyWork || 0)).toLocaleString('ru-RU')} ₽
            </span>
          </div>
        ) : null}
        {/* Protection block (only non-zero rows) */}
        {(() => {
          const d: any = (results as any).detailed;
          if (!d?.protectionWork) return null;
          const labels: any = (results as any)?.labels || {};
          const rows = [
            ['introAV', labels['protection.intro_av'] || 'Вводной автомат'],
            ['rcbo1p', labels['protection.rcbo1p'] || 'Дифф. автоматы 1P'],
            ['rcbo3p', labels['protection.rcbo3p'] || 'Дифф. автоматы 3P'],
            ['uzm', labels['protection.uzm'] || 'УЗМ'],
            ['opn', labels['protection.opn'] || 'ОПН'],
            ['fireRCD', labels['protection.fire_rcd'] || 'Пожарное УЗО']
          ] as const;
          const anyRow = rows.some(([k]) => d.protectionWork?.[k]?.qty && d.protectionWork?.[k]?.cost);
          if (!anyRow) return null;
          return (
            <>
              <div style={{ ...sectionTitleStyle, marginTop: '8px' }}>Защитная автоматика</div>
              {rows.map(([k, title]) => {
                const r = d.protectionWork?.[k];
                if (!r || !r.qty || !r.cost) return null;
                return (
                  <div key={`pr-${k}`} style={rowStyle}><span style={labelStyle}>{title}{r.approx ? ' (≈)' : ''}</span><span style={valueStyle}>{r.qty} шт • {r.cost.toLocaleString('ru-RU')} ₽</span></div>
                );
              })}
            </>
          );
        })()}
        {((results as any).uiFlags?.shieldProjectWork ?? true) && (results as any).shieldProjectWork ? (
          <div style={rowStyle}>
            <span style={labelStyle}>{(results as any).labels?.['label.shield_project_work'] || 'Проект щита'}</span>
            <span style={valueStyle}>{(((results as any).shieldProjectWork || 0)).toLocaleString('ru-RU')} ₽</span>
          </div>
        ) : null}
        {/* House extras */}
        {results.houseWork?.slidingGatesWork ? (
          <div style={rowStyle}><span style={labelStyle}>Откатные ворота</span><span style={valueStyle}>{results.houseWork.slidingGatesWork.toLocaleString('ru-RU')} ₽</span></div>
        ) : null}
        {results.houseWork?.septicWork ? (
          <div style={rowStyle}><span style={labelStyle}>Септик</span><span style={valueStyle}>{results.houseWork.septicWork.toLocaleString('ru-RU')} ₽</span></div>
        ) : null}
        {results.houseWork?.linearLightingWork ? (
          <div style={rowStyle}><span style={labelStyle}>Линейная подсветка</span><span style={valueStyle}>{results.houseWork.linearLightingWork.toLocaleString('ru-RU')} ₽</span></div>
        ) : null}
        {results.houseWork?.facadeLightingWork ? (
          <div style={rowStyle}><span style={labelStyle}>Фасадное освещение</span><span style={valueStyle}>{results.houseWork.facadeLightingWork.toLocaleString('ru-RU')} ₽</span></div>
        ) : null}
        <div style={{ ...rowStyle, fontWeight: 800, borderTop: '1px solid #e2e8f0', paddingTop: '6px' }}>
          <span>Работы всего</span>
          <span>
            {discount.active ? (
              <>
                <span style={{ textDecoration: 'line-through', color: '#94a3b8', marginRight: 6 }}>
                  {Number((results as any)?.discount?.worksRaw || results.totalWork).toLocaleString('ru-RU')} ₽
                </span>
                <span style={{ color: '#059669' }}>
                  {Number((results as any)?.discount?.worksDiscounted || results.totalWork).toLocaleString('ru-RU')} ₽
                </span>
              </>
            ) : (
              <>{results.totalWork.toLocaleString('ru-RU')} ₽</>
            )}
          </span>
        </div>
      </div>
      )}

      {/* Custom user items */}
      {(() => {
        const detailed: any = (results as any)?.detailed;
        const cw = detailed?.customWork;
        if (!cw || (!Array.isArray(cw.workItems) && !Array.isArray(cw.materialItems))) return null;
        const cell = { padding: '6px 8px', borderBottom: '1px solid #e2e8f0' } as React.CSSProperties;
        const headerCell = { ...cell, fontWeight: 700, background: '#f8fafc' } as React.CSSProperties;
        const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '12px' } as React.CSSProperties;
        const section = (title: string, items: any[]) => (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ ...sectionTitleStyle, border: 'none', paddingBottom: 0 }}>{title}</div>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={{ ...headerCell, textAlign: 'left' }}>Название</th>
                  <th style={{ ...headerCell, textAlign: 'left' }}>Описание</th>
                  <th style={headerCell}>Ед.</th>
                  <th style={headerCell}>Кол-во</th>
                  <th style={headerCell}>Цена</th>
                  <th style={headerCell}>Сумма</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => (
                  <tr key={idx}>
                    <td style={cell}>{it.name}</td>
                    <td style={cell}>{it.description || ''}</td>
                    <td style={{ ...cell, textAlign: 'center' }}>{it.unit || ''}</td>
                    <td style={{ ...cell, textAlign: 'right' }}>{it.qty}</td>
                    <td style={{ ...cell, textAlign: 'right' }}>{Number(it.price || 0).toLocaleString('ru-RU')} ₽</td>
                    <td style={{ ...cell, textAlign: 'right' }}>{Number(it.total || 0).toLocaleString('ru-RU')} ₽</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        return (
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', marginBottom: '16px' }}>
            <div style={sectionTitleStyle}>Пользовательские дополнительные позиции</div>
            {Array.isArray(cw.workItems) && cw.workItems.length ? section('Работы', cw.workItems) : null}
            {Array.isArray(cw.materialItems) && cw.materialItems.length ? section('Материалы', cw.materialItems) : null}
            {(cw.totalWork || cw.totalMaterials) ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                <span>Итого по пользовательским позициям</span>
                <span>{(((cw.totalWork || 0) + (cw.totalMaterials || 0)) || 0).toLocaleString('ru-RU')} ₽</span>
              </div>
            ) : null}
          </div>
        );
      })()}

      {/* Materials - Detailed Table */}
      {showMaterials && (
      <>
        {showWorksOnly && (
          <>
            {/* Header для второй страницы */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: brand }}>{company.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Смета на электромонтажные работы</div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#0f172a' }}>
                <div><strong>Дата:</strong> {new Date(createdAt).toLocaleDateString('ru-RU')}</div>
                <div><strong>Сайт:</strong> {company.website}</div>
                <div><strong>Тел.:</strong> {company.phone}</div>
                <div><strong>Email:</strong> {company.email}</div>
              </div>
            </div>
          </>
        )}
      <div data-pdf-section="materials" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', marginBottom: '16px', pageBreakInside: 'avoid' }}>
        <div style={sectionTitleStyle}>Материалы</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Наименование материалов</th>
              <th style={{ padding: '8px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Ед.изм.</th>
              <th style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Кол-во</th>
              <th style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Цена за ед.</th>
              <th style={{ padding: '8px', textAlign: 'right', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>Сумма, руб.</th>
            </tr>
          </thead>
          <tbody>
                         {/* Основные материалы */}
             {results.Mat_cable > 0 && (
               <tr>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Кабель электрический ВВГнг-LS</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>м</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{cableLength || 0}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{cableLength > 0 ? Math.round(results.Mat_cable / cableLength) : 0}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.Mat_cable.toLocaleString('ru-RU')}</td>
               </tr>
             )}
             {results.Mat_discs > 0 && (
               <tr>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Алмазные диски для штробления</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>шт</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.discs || 0}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.discs > 0 ? Math.round(results.Mat_discs / results.discs) : 0}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.Mat_discs.toLocaleString('ru-RU')}</td>
               </tr>
             )}
             {results.Mat_crown > 0 && (
               <tr>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Коронки алмазные ⌀68мм</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>шт</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.crown_qty || 0}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.crown_qty > 0 ? Math.round(results.Mat_crown / results.crown_qty) : 0}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.Mat_crown.toLocaleString('ru-RU')}</td>
               </tr>
             )}
             {results.Mat_bur6 > 0 && (
               <tr>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Буры по бетону ⌀6мм</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>шт</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>3</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{Math.round(results.Mat_bur6 / 3)}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.Mat_bur6.toLocaleString('ru-RU')}</td>
               </tr>
             )}
             {results.Mat_panel > 0 && (
               <tr>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Корпус электрощита ({results.M_req || 0} модулей)</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>шт</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>1</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.Mat_panel}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.Mat_panel.toLocaleString('ru-RU')}</td>
               </tr>
             )}
             {/* Добавляем стандартные материалы, которые всегда есть */}
             {socketsCount > 0 && (
               <tr>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Розетки и выключатели (монтажные коробки)</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>шт</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{socketsCount}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>150</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{(socketsCount * 150).toLocaleString('ru-RU')}</td>
               </tr>
             )}
             {cableLength > 0 && (
               <tr>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Гофра ПВХ ⌀16мм</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>м</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{cableLength}</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>45</td>
                 <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{(cableLength * 45).toLocaleString('ru-RU')}</td>
               </tr>
             )}
             <tr>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Дюбель-шурупы, крепёж</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>комплект</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>1</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>500</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>500</td>
             </tr>
             <tr>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Расходные материалы (изолента, стяжки и пр.)</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>комплект</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>1</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>350</td>
               <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>350</td>
             </tr>
            {/* Дополнительные материалы из dynamicMaterialItems */}
            {((results as any).dynamicMaterialItems || (results as any).detailed?.dynamicMaterialItems || [])
              .filter((it: any) => (it?.total || 0) > 0)
              .map((it: any, idx: number) => (
              <tr key={`mat-${idx}`}>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>{it.name || 'Электромонтажные материалы'}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>{it.unit || 'шт'}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{Number(it.qty || 0).toLocaleString('ru-RU')}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{it.qty > 0 ? Math.round((it.total || 0) / it.qty) : 0}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{(it.total || 0).toLocaleString('ru-RU')}</td>
              </tr>
            ))}
            {/* Умный дом материалы */}
            {results.smartHomeMaterials > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Умный дом (материалы)</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>комплект</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>1</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.smartHomeMaterials}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.smartHomeMaterials.toLocaleString('ru-RU')}</td>
              </tr>
            )}
            {/* Дополнительные опции */}
            {results.additionalMaterials > 0 && (
              <tr>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>Дополнительные материалы</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>комплект</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>1</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.additionalMaterials}</td>
                <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>{results.additionalMaterials.toLocaleString('ru-RU')}</td>
              </tr>
            )}
          </tbody>
        </table>
        <div style={{ ...rowStyle, fontWeight: 800, borderTop: '2px solid #e2e8f0', paddingTop: '6px', marginTop: '8px' }}>
          <span>Материалы всего</span>
          <span>
            {discount.active ? (
              <>
                <span style={{ textDecoration: 'line-through', color: '#94a3b8', marginRight: 6 }}>
                  {Number((results as any)?.discount?.materialsRaw || results.totalMaterials).toLocaleString('ru-RU')} ₽
                </span>
                <span style={{ color: '#059669' }}>
                  {Number((results as any)?.discount?.materialsDiscounted || results.totalMaterials).toLocaleString('ru-RU')} ₽
                </span>
              </>
            ) : (
              <>{results.totalMaterials.toLocaleString('ru-RU')} ₽</>
            )}
          </span>
        </div>
      </div>
        
        {showWorksOnly && (
          <>
            {/* Total для второй страницы */}
            <div
              style={{
                border: '2px solid ' + brand,
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '12px',
                background: 'linear-gradient(135deg, rgba(34,197,94,0.06), rgba(16,185,129,0.05))',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>ИТОГО</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: brand }}>{results.grandTotal.toLocaleString('ru-RU')} ₽</div>
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                * Итоговая сумма уточняется после осмотра объекта и составления ведомости работ
              </div>
            </div>

            {/* Footer для второй страницы */}
            <div style={{ fontSize: '11px', color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                {company.name} • {company.website}
              </div>
              <div>
                Тел. {company.phone} • {company.email}
              </div>
            </div>
          </>
        )}
      </>
      )}

      {/* Total */}
      {!showWorksOnly && (
      <div
        data-pdf-section="total"
        style={{
          border: '2px solid ' + brand,
          borderRadius: '12px',
          padding: '12px',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, rgba(34,197,94,0.06), rgba(16,185,129,0.05))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>ИТОГО</div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: brand }}>{results.grandTotal.toLocaleString('ru-RU')} ₽</div>
        </div>
        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
          * Итоговая сумма уточняется после осмотра объекта и составления ведомости работ
        </div>
      </div>
      )}

      {/* Footer */}
      {!showWorksOnly && (
      <div data-pdf-section="footer" style={{ fontSize: '11px', color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          {company.name} • {company.website}
        </div>
        <div>
          Тел. {company.phone} • {company.email}
        </div>
      </div>
      )}
    </div>
  );
}


