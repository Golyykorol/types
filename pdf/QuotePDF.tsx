import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Используем локальные шрифты для избежания Mixed Content
Font.register({
  family: 'Roboto',
  src: '/fonts/roboto-regular.woff2',
});

Font.register({
  family: 'Roboto-Bold',
  src: '/fonts/roboto-regular.woff2', // Пока используем тот же файл
});

const styles = StyleSheet.create({
  page: { padding: 24, backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Roboto' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  brand: { fontSize: 18, fontWeight: 800, color: '#22c55e' },
  subtitle: { fontSize: 12, color: '#64748b' },
  small: { fontSize: 11, color: '#0f172a' },
  section: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, padding: 10, marginBottom: 12 },
  sectionTitle: { fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 6, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', paddingBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 },
  label: { color: '#475569' },
  value: { fontWeight: 600, color: '#0f172a' },
  table: { width: '100%', marginTop: 4 },
  th: { fontSize: 11, fontWeight: 700, backgroundColor: '#f8fafc', paddingVertical: 4, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  td: { fontSize: 11, paddingVertical: 4, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  rowH: { flexDirection: 'row' },
  colName: { flex: 3 },
  colQty: { flex: 1, textAlign: 'right' as const },
  colUnit: { flex: 1, textAlign: 'center' as const },
  colSum: { flex: 1, textAlign: 'right' as const },
  totalCard: { borderWidth: 2, borderColor: '#22c55e', borderRadius: 10, padding: 10, backgroundColor: '#ecfdf5', marginBottom: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalTitle: { fontSize: 16, fontWeight: 800 },
  totalValue: { fontSize: 18, fontWeight: 800, color: '#22c55e' },
  footer: { fontSize: 10, color: '#475569', flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});

const OBJECT_TYPE_LABELS: Record<string, string> = { apartment: 'Квартира', house: 'Частный дом' };
const INSTALL_CLASS_LABELS: Record<string, string> = { basic: 'Базовый', optimal: 'Оптимальный', premium: 'Премиум', smart_wb: 'Умный дом (WB)' };
const WALL_MATERIAL_LABELS: Record<string, string> = { none: 'Без штробы', gas: 'Газобетон', brick: 'Кирпич/Арболит', mono: 'Монолит' };

export interface QuotePDFProps {
  company: { name: string; phone: string; email: string; website: string };
  formData: any;
  results: any;
  createdAt: string;
}

export default function QuotePDF({ company, formData, results, createdAt }: QuotePDFProps) {
  const grandTotal = Number(results?.grandTotal ?? results?.Total ?? 0);
  const cableLength = Number(results?.cableLength ?? results?.L_cable ?? 0);
  const chaseLength = Number(results?.chaseLength ?? results?.L_sht ?? 0);
  const socketsCount = Number(results?.socketsCount ?? results?.N_eff ?? 0);
  const discount = results?.discount || { active: false };

  const workItems = Array.isArray(results?.dynamicWorkItems) ? results.dynamicWorkItems : [];
  // Make sure we properly extract material items from any location in the results object
  const materialItems = Array.isArray(results?.dynamicMaterialItems) 
    ? results.dynamicMaterialItems 
    : Array.isArray(results?.detailed?.dynamicMaterialItems)
      ? results.detailed.dynamicMaterialItems
      : [];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>{company.name}</Text>
            <Text style={styles.subtitle}>Смета на электромонтажные работы</Text>
          </View>
          <View>
            <Text style={styles.small}>Дата: {new Date(createdAt).toLocaleDateString('ru-RU')}</Text>
            <Text style={styles.small}>Сайт: {company.website}</Text>
            <Text style={styles.small}>Тел.: {company.phone}</Text>
            <Text style={styles.small}>Email: {company.email}</Text>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalTitle}>ИТОГО стоимость работ</Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>
                {discount.active 
                  ? `Предварительный расчёт • Скидка ${Math.round(((discount.percentWorks||0)+(discount.percentMaterials||0))/2*100)}%`
                  : 'Предварительный расчёт'}
              </Text>
            </View>
            <Text style={styles.totalValue}>{Number(grandTotal || 0).toLocaleString('ru-RU')} руб.</Text>
          </View>
        </View>

        {/* Parameters */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Параметры объекта</Text>
          <View style={styles.row}><Text style={styles.label}>Тип объекта</Text><Text style={styles.value}>{OBJECT_TYPE_LABELS[formData.objectType]}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Площадь</Text><Text style={styles.value}>{formData.area} м²</Text></View>
          <View style={styles.row}><Text style={styles.label}>Класс монтажа</Text><Text style={styles.value}>{INSTALL_CLASS_LABELS[formData.installClass]}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Материал стен</Text><Text style={styles.value}>{WALL_MATERIAL_LABELS[formData.wallMaterial]}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Розетки и выключатели</Text><Text style={styles.value}>{socketsCount}</Text></View>
        </View>

        {/* Technical */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Расчётные показатели</Text>
          <View style={styles.row}><Text style={styles.label}>Длина кабеля</Text><Text style={styles.value}>{cableLength} м</Text></View>
          <View style={styles.row}><Text style={styles.label}>Длина штробы</Text><Text style={styles.value}>{chaseLength} м</Text></View>
          <View style={styles.row}><Text style={styles.label}>Количество розеток и выключателей</Text><Text style={styles.value}>{socketsCount} шт</Text></View>
        </View>

        {/* Totals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Итоговая стоимость</Text>
          <View style={styles.row}><Text style={styles.label}>Стоимость материалов</Text><Text style={styles.value}>{Number(results?.Mat_total || 0).toLocaleString('ru-RU')} руб.</Text></View>
          <View style={styles.row}><Text style={styles.label}>Стоимость работ</Text><Text style={styles.value}>{Number(results?.totalWork || results?.Work_total || 0).toLocaleString('ru-RU')} руб.</Text></View>
          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 6, marginTop: 6 }]}>
            <Text style={[styles.label, { fontWeight: 700 }]}>ИТОГО к оплате</Text>
            <Text style={[styles.value, { fontWeight: 700, fontSize: 14, color: '#22c55e' }]}>{grandTotal.toLocaleString('ru-RU')} руб.</Text>
          </View>
        </View>

        {/* Work items */}
        {workItems.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Стоимость работ</Text>
            <View style={[styles.table, styles.rowH]}>
              <Text style={[styles.th, styles.colName]}>Наименование работ</Text>
              <Text style={[styles.th, styles.colUnit]}>Ед.изм.</Text>
              <Text style={[styles.th, styles.colQty]}>Кол-во</Text>
              <Text style={[styles.th, styles.colSum]}>Сумма, руб.</Text>
            </View>
            {workItems.map((it: any, idx: number) => (
              <View key={`w-${idx}`} style={[styles.table, styles.rowH]}>
                <Text style={[styles.td, styles.colName]}>{it.name || 'Электромонтажные работы'}</Text>
                <Text style={[styles.td, styles.colUnit]}>{it.unit || 'м'}</Text>
                <Text style={[styles.td, styles.colQty]}>{Number(it.qty || 0).toLocaleString('ru-RU')}</Text>
                <Text style={[styles.td, styles.colSum]}>{Number(it.total || 0).toLocaleString('ru-RU')}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Material items */}
        {materialItems.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Стоимость материалов</Text>
            <View style={[styles.table, styles.rowH]}>
              <Text style={[styles.th, styles.colName]}>Наименование материалов</Text>
              <Text style={[styles.th, styles.colUnit]}>Ед.изм.</Text>
              <Text style={[styles.th, styles.colQty]}>Кол-во</Text>
              <Text style={[styles.th, styles.colSum]}>Сумма, руб.</Text>
            </View>
            {materialItems.map((it: any, idx: number) => (
              <View key={`m-${idx}`} style={[styles.table, styles.rowH]}>
                <Text style={[styles.td, styles.colName]}>{it.name || 'Электромонтажные материалы'}</Text>
                <Text style={[styles.td, styles.colUnit]}>{it.unit || 'шт'}</Text>
                <Text style={[styles.td, styles.colQty]}>{Number(it.qty || 0).toLocaleString('ru-RU')}</Text>
                <Text style={[styles.td, styles.colSum]}>{Number(it.total || 0).toLocaleString('ru-RU')}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>{company.name} • {company.website}</Text>
          <Text>Тел. {company.phone} • {company.email}</Text>
        </View>
      </Page>
    </Document>
  );
}


