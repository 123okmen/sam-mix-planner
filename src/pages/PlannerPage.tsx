import { useEffect, useMemo, useState } from 'react';
import LoginGate from '../components/LoginGate';

const SHEET_CSV = 'https://docs.google.com/spreadsheets/d/1_0QCA-TeIsyDuilqh7rql7nnTnnxaQisKpuWObY0iMQ/gviz/tq?tqx=out:csv&sheet=Don%20hang';
const fmtVND = (v: number) => (v || 0).toLocaleString('vi-VN') + ' đ';
type Period = 'live' | '7d' | '30d' | 'month';
type Row = { day: string; revenue: number; orders: number; items: number; cash: number };
type RevenueData = { rows: Row[]; latestDay: string; latestMonth: string };

function parseCSV(text: string): string[][] {
  const out: string[][] = []; let row: string[] = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1];
    if (c === '"' && quoted && next === '"') { cell += '"'; i++; continue; }
    if (c === '"') { quoted = !quoted; continue; }
    if (c === ',' && !quoted) { row.push(cell); cell = ''; continue; }
    if ((c === '\n' || c === '\r') && !quoted) { if (c === '\r' && next === '\n') i++; row.push(cell); if (row.some(Boolean)) out.push(row); row = []; cell = ''; continue; }
    cell += c;
  }
  if (cell || row.length) { row.push(cell); if (row.some(Boolean)) out.push(row); }
  return out;
}

function parseMoney(value: string) {
  const n = Number(String(value || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function buildData(csv: string): RevenueData {
  const byDay: Record<string, Row> = {};
  for (const cells of parseCSV(csv).slice(1)) {
    const day = (cells[1] || '').trim(); if (!day) continue;
    const item = byDay[day] || { day, revenue: 0, orders: 0, items: 0, cash: 0 };
    item.revenue += parseMoney(cells[7]); item.orders++; item.items += parseMoney(cells[6]); item.cash += parseMoney(cells[8]); byDay[day] = item;
  }
  const rows = Object.values(byDay).sort((a, b) => {
    const [ad, am, ay] = a.day.split('/').map(Number), [bd, bm, by] = b.day.split('/').map(Number);
    return new Date(ay, am - 1, ad).getTime() - new Date(by, bm - 1, bd).getTime();
  });
  const latestDay = rows.at(-1)?.day || '';
  const p = latestDay.split('/');
  return { rows, latestDay, latestMonth: p.length === 3 ? `${p[1]}/${p[2]}` : '' };
}

function PlannerDashboard() {
  const [period, setPeriod] = useState<Period>('live');
  const [data, setData] = useState<RevenueData | null>(null);
  const [error, setError] = useState('');
  const [lastUpdate, setLastUpdate] = useState('');

  const fetchData = async () => {
    try {
      const response = await fetch(`${SHEET_CSV}&_=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = buildData(await response.text());
      if (!next.rows.length) throw new Error('Sheet Don hang không có dữ liệu');
      setData(next);
      setError('');
      setLastUpdate(new Date().toLocaleTimeString('vi-VN'));
    } catch (e) {
      setError(`Không đọc được dữ liệu doanh thu: ${e instanceof Error ? e.message : 'không rõ lỗi'}`);
    }
  };

  useEffect(() => {
    fetchData();
    const timer = window.setInterval(fetchData, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const latest = data?.rows.at(-1);
  const rows = period === '7d' ? (data?.rows.slice(-7) || []) : period === '30d' ? (data?.rows.slice(-30) || []) : [];
  const total = period === 'live'
    ? (latest?.revenue || 0)
    : period === 'month'
      ? (data?.rows.filter(r => r.day.endsWith(`/${data.latestMonth}`)).reduce((s, r) => s + r.revenue, 0) || 0)
      : rows.reduce((s, r) => s + r.revenue, 0);

  const months = useMemo(() => {
    const grouped: Record<string, number> = {};
    for (const row of data?.rows || []) {
      const p = row.day.split('/');
      const key = p.length === 3 ? `${p[1]}/${p[2]}` : row.day;
      grouped[key] = (grouped[key] || 0) + row.revenue;
    }
    return Object.entries(grouped);
  }, [data]);

  return (
    <div style={{ minHeight: '100dvh', background: '#0b0c0e', color: '#ededed', fontFamily: 'var(--font-sans)' }}>
      <div style={{ padding: '2rem 1.5rem', maxWidth: '1240px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ color: '#86efac', margin: 0, fontWeight: 700, letterSpacing: '0.03em' }}>SÂM MIX HEALTHY</h1>
          <h2 style={{ margin: '8px 0 14px', fontSize: '1.15rem', fontWeight: 600, color: '#e4e4e7' }}>BÁO CÁO DOANH THU</h2>
          <span style={{ background: '#19191b', border: '1px solid rgba(255,255,255,0.12)', color: data ? '#86efac' : '#fde68a', padding: '6px 16px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
            {data ? `LIVE · ${lastUpdate}` : 'Đang kết nối...'}
          </span>
        </header>

        {error && (
          <div style={{ background: '#991b1b', color: '#ffffff', padding: 12, borderRadius: 10, marginBottom: 16, textAlign: 'center', fontWeight: 500 }}>
            {error}
          </div>
        )}
        {data && (
          <div style={{ textAlign: 'center', color: '#a1a1aa', marginBottom: 12, fontSize: '0.875rem' }}>
            Đồng bộ tự động · {data.latestDay}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
          {([['live', 'Live hôm nay'], ['7d', '7 ngày'], ['30d', '30 ngày'], ['month', 'Tháng này']] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPeriod(key)}
              style={{
                minHeight: '44px',
                padding: '10px 20px',
                borderRadius: '12px',
                border: `1px solid ${period === key ? '#15663b' : 'rgba(255,255,255,0.12)'}`,
                background: period === key ? '#15663b' : '#19191b',
                color: period === key ? '#ffffff' : '#c2c4cc',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 150ms ease-out',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <section style={{ background: '#141518', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 32, marginBottom: 24, textAlign: 'center' }}>
          <div style={{ color: '#a1a1aa', fontSize: '0.875rem', fontWeight: 600, letterSpacing: '0.05em' }}>
            {period === 'live' ? `DOANH THU LIVE · ${data?.latestDay || ''}` : period === '7d' ? 'DOANH THU 7 NGÀY' : period === '30d' ? 'DOANH THU 30 NGÀY' : `DOANH THU THÁNG ${data?.latestMonth || ''}`}
          </div>
          <div style={{ color: '#86efac', fontSize: '3rem', fontWeight: 700, margin: '12px 0', fontVariantNumeric: 'tabular-nums' }}>
            {fmtVND(total)}
          </div>
          {period === 'live' && latest && (
            <div style={{ color: '#d4d4d8', fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>
              {latest.orders} đơn · {latest.items} món · Tiền mặt {fmtVND(latest.cash)}
            </div>
          )}
        </section>

        {period !== 'live' && (
          <section style={{ background: '#141518', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0, color: '#fde68a', fontSize: '1.1rem', fontWeight: 600 }}>Chi tiết doanh thu</h3>
            {period === 'month' ? (
              <div style={{ fontVariantNumeric: 'tabular-nums' }}>Tổng tháng {data?.latestMonth}: {fmtVND(total)}</div>
            ) : rows.length ? (
              rows.map(row => (
                <div key={row.day} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 4px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontVariantNumeric: 'tabular-nums' }}>
                  <span>{row.day} · {row.orders} đơn</span>
                  <strong style={{ color: '#86efac' }}>{fmtVND(row.revenue)}</strong>
                </div>
              ))
            ) : (
              <div>Chưa có dữ liệu.</div>
            )}
          </section>
        )}

        <section style={{ background: '#141518', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <h3 style={{ marginTop: 0, color: '#93c5fd', fontSize: '1.1rem', fontWeight: 600 }}>Các tháng có dữ liệu</h3>
          {months.length ? (
            months.map(([month, revenue]) => (
              <div key={month} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 4px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontVariantNumeric: 'tabular-nums' }}>
                <span>Tháng {month}</span>
                <strong style={{ color: '#93c5fd' }}>{fmtVND(revenue)}</strong>
              </div>
            ))
          ) : (
            <div>Chưa có dữ liệu tháng.</div>
          )}
        </section>

        <div style={{ textAlign: 'center' }}>
          <button type="button" onClick={fetchData} className="btn-primary">Cập nhật ngay</button>
        </div>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  return (
    <LoginGate expectedPassword="sha256:8b3eead54fd24562a4643718e06827e331bc71413b7fb1c14bce6b0f83fed041" storageKey="auth_planner" title="Báo cáo doanh thu Sâm Mix">
      <PlannerDashboard />
    </LoginGate>
  );
}
