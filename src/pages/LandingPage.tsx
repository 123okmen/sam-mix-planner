import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { getItemImgUrl } from '../lib/store';
import {
  IconLeaf,
  IconUtensils,
  IconCoffee,
  IconCitrus,
  IconFlame,
  IconMap,
  IconMapPin,
  IconMonitor,
  IconShoppingBag,
  IconSun,
  IconMoon,
  IconClock,
  IconTent,
  IconZap,
  IconClipboard,
  IconX,
} from '../components/Icons';
import './LandingPage.css';

interface FoodItem {
  id: string;
  name: string;
  price: number;
  stop: 'sam' | 'bbk' | 'coffee' | 'juice' | 'snack';
  img: string;
  note: string;
  badge?: string;
  badgeTone?: 'green' | 'amber' | 'red' | 'blue';
}

interface CartEntry {
  item: FoodItem;
  qty: number;
}

const OPT_MAP: Record<string, string> = {
  'dalat_chill_vibe_cafe_1783564619047.png': 'opt/dalat-hero.webp',
  'dalat_chill_vibe_new_kiosk_sam_mix_1783565327179.png': 'opt/dalat-kiosk.webp',
  'dalat_chill_vibe_camping_furniture_1783565391200.png': 'opt/dalat-camping.webp',
  'dalat_chill_vibe_real_scene_1783564833627.png': 'opt/dalat-scene.webp',
  'logo_v2.jpg': 'opt/logo-sm.webp',
  'oi.jpg': 'opt/oi.webp',
  'tao.jpg': 'opt/tao.webp',
  'sam_mia_lau_v2.jpg': 'opt/sam-mia-lau.webp',
  'sam_bong_cuc_v2.jpg': 'opt/sam-bong-cuc.webp',
  'sam_cu_nang_v2.jpg': 'opt/sam-cu-nang.webp',
  'banh_trang_tron.jpg': 'opt/banh-trang-tron.webp',
  'nem_nuong.jpg': 'opt/nem-nuong.webp',
};

function resolveFoodImg(img: string): string {
  if (OPT_MAP[img]) return `${import.meta.env.BASE_URL}${OPT_MAP[img]}`;
  return getItemImgUrl(img);
}

const MAPS_URL =
  'https://www.google.com/maps/place/Conic+Garden+A,+B%C3%ACnh+H%C6%B0ng,+H%E1%BB%93+Ch%C3%AD+Minh,+Vi%E1%BB%87t+Nam/@10.7178461,106.63765,17z';

const PLACEHOLDER_QR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Crect width='150' height='150' fill='%23ffffff'/%3E%3Crect x='14' y='14' width='36' height='36' fill='none' stroke='%23261b14' stroke-width='6'/%3E%3Crect x='24' y='24' width='16' height='16' fill='%23261b14'/%3E%3Crect x='100' y='14' width='36' height='36' fill='none' stroke='%23261b14' stroke-width='6'/%3E%3Crect x='110' y='24' width='16' height='16' fill='%23261b14'/%3E%3Crect x='14' y='100' width='36' height='36' fill='none' stroke='%23261b14' stroke-width='6'/%3E%3Crect x='24' y='110' width='16' height='16' fill='%23261b14'/%3E%3C/svg%3E";

const STOPS = [
  { id: 'all', label: 'Tất Cả (27)', short: 'Tất Cả' },
  { id: 'sam', label: 'Trạm 1 · Nước Sâm', short: 'Nước Sâm' },
  { id: 'bbk', label: 'Trạm 2 · Bánh Bao Kẹp', short: 'Bánh Bao' },
  { id: 'coffee', label: 'Trạm 3 · Cà Phê Phin', short: 'Cà Phê' },
  { id: 'juice', label: 'Trạm 4 · Nước Ép Tươi', short: 'Nước Ép' },
  { id: 'snack', label: 'Trạm 5 · Ăn Vặt & Nướng', short: 'Ăn Vặt' },
] as const;

function StopIcon({ id }: { id: string }) {
  switch (id) {
    case 'sam':
      return <IconLeaf size={15} />;
    case 'bbk':
      return <IconUtensils size={15} />;
    case 'coffee':
      return <IconCoffee size={15} />;
    case 'juice':
      return <IconCitrus size={15} />;
    case 'snack':
      return <IconFlame size={15} />;
    default:
      return <IconMap size={15} />;
  }
}

const MENU_ITEMS: FoodItem[] = [
  // Trạm 1: Nước Sâm Thảo Mộc
  { id: 'sam-1', name: 'Sâm Mía Lau', price: 15000, stop: 'sam', img: 'sam_mia_lau_v2.jpg', note: 'Mía lau, râu bắp, lá dứa nấu mộc thanh nhiệt giải khát', badge: 'Thanh Nhiệt', badgeTone: 'green' },
  { id: 'sam-2', name: 'Sâm Bông Cúc Nhãn Nhục', price: 15000, stop: 'sam', img: 'sam_bong_cuc_v2.jpg', note: 'Hoa cúc vàng thơm ngát, nhãn nhục ngọt thanh mát gan', badge: 'Mát Gan', badgeTone: 'green' },
  { id: 'sam-3', name: 'Sâm Củ Năng Táo Đỏ', price: 15000, stop: 'sam', img: 'sam_cu_nang_v2.jpg', note: 'Củ năng giòn ngọt, táo đỏ kỷ tử bổ huyết', badge: 'Bồi Bổ', badgeTone: 'amber' },

  // Trạm 2: Bánh Bao Kẹp Tai Bao
  { id: 'bbk-1', name: 'BBK Gà Rán', price: 20000, stop: 'bbk', img: 'menu/bbk-2.jpg', note: 'Phi lê gà rán giòn rụm, dưa leo tươi, sốt mayo béo nhẹ', badge: 'Best Seller', badgeTone: 'red' },
  { id: 'bbk-2', name: 'BBK Tôm Phô Mai', price: 26000, stop: 'bbk', img: 'menu/bbk-4.jpg', note: 'Chả tôm rán giòn, sốt phô mai béo ngậy tan chảy', badge: 'Yêu Thích', badgeTone: 'red' },
  { id: 'bbk-3', name: 'BBK Tôm Rán', price: 24000, stop: 'bbk', img: 'menu/bbk-3.jpg', note: 'Chả tôm tẩm bột giòn rụm kẹp xà lách tươi sốt béo', badge: 'Giòn Rụm', badgeTone: 'blue' },
  { id: 'bbk-4', name: 'BBK Xúc Xích', price: 18000, stop: 'bbk', img: 'menu/bbk-1.jpg', note: 'Bánh bao kẹp xúc xích chiên khía hoa & tương sốt đậm đà', badge: 'Ăn Vặt', badgeTone: 'amber' },
  { id: 'bbk-5', name: 'BBK Sườn BBQ', price: 25000, stop: 'bbk', img: 'menu/bbk-5.jpg', note: 'Thịt sườn nướng áo đẫm sốt BBQ khói thơm lừng', badge: 'Đậm Vị', badgeTone: 'red' },
  { id: 'bbk-6', name: 'Vỏ Bánh Bao Hấp', price: 6000, stop: 'bbk', img: 'menu/bbk-6.jpg', note: 'Vỏ sò trắng xốp mềm thơm mùi sữa nhẹ' },

  // Trạm 3: Cà Phê Phin & Kem Muối
  { id: 'cf-1', name: 'Cà Phê Muối Kem Béo', price: 20000, stop: 'coffee', img: 'menu/cf-1.jpg', note: 'Cà phê phin mộc thơm nồng hòa quyện lớp kem mặn béo ngậy', badge: 'Hot Trend', badgeTone: 'red' },
  { id: 'cf-2', name: 'Cà Phê Sữa Đá', price: 20000, stop: 'coffee', img: 'menu/cf-3.jpg', note: 'Thơm béo, đậm đà chuẩn vị phin Sài Gòn truyền thống', badge: 'Phổ Biến', badgeTone: 'amber' },
  { id: 'cf-3', name: 'Cà Phê Đen Phin', price: 15000, stop: 'coffee', img: 'menu/cf-2.jpg', note: 'Rang mộc đắng dịu, hậu vị ngọt thanh khiết' },

  // Trạm 4: Nước Ép Trái Cây Tươi
  { id: 'ep-1', name: 'Cam Sành Miền Tây', price: 15000, stop: 'juice', img: 'cam.jpg', note: 'Cam tươi vắt nguyên chất tăng đề kháng mỗi ngày', badge: 'Vitamin C', badgeTone: 'green' },
  { id: 'ep-2', name: 'Nước Ép Dưa Hấu', price: 15000, stop: 'juice', img: 'dua_hau.jpg', note: 'Giải nhiệt tức thì, ngọt dịu tự nhiên không đường' },
  { id: 'ep-3', name: 'Cà Rốt Đà Lạt', price: 20000, stop: 'juice', img: 'carot.jpg', note: 'Giàu Beta-caroten sáng mắt, đẹp da' },
  { id: 'ep-4', name: 'Dứa Mật', price: 20000, stop: 'juice', img: 'dua.jpeg', note: 'Thơm ngọt hỗ trợ tiêu hóa, giàu enzyme & vitamin' },
  { id: 'ep-5', name: 'Cóc Non', price: 20000, stop: 'juice', img: 'coc.jpeg', note: 'Chua ngọt dịu sảng khoái, giàu chất xơ' },
  { id: 'ep-6', name: 'Táo Ép', price: 20000, stop: 'juice', img: 'tao.jpg', note: 'Táo tươi ép ngọt thanh, thanh lọc cơ thể', badge: 'Thanh Ngọt', badgeTone: 'green' },
  { id: 'ep-7', name: 'Ổi Ép', price: 20000, stop: 'juice', img: 'oi.jpg', note: 'Ổi tươi ép thơm mát, dồi dào vitamin C', badge: 'Vitamin C', badgeTone: 'green' },
  { id: 'ep-8', name: 'Ép Trái Cây Mix Detox', price: 25000, stop: 'juice', img: 'cantay.JPG', note: 'Cần tây kết hợp trái cây tươi thanh lọc chuẩn Healthy', badge: 'Detox', badgeTone: 'green' },

  // Trạm 5: Đồ Ăn Vặt & Món Nướng Food Tour
  { id: 'sn-1', name: 'Bánh Tráng Trộn', price: 20000, stop: 'snack', img: 'banh_trang_tron.jpg', note: 'Trứng cút, bò khô, rau răm, sốt tắc đậm đà chuẩn vị', badge: 'Ăn Vặt Hot', badgeTone: 'amber' },
  { id: 'sn-2', name: 'Topping Trứng Cút', price: 5000, stop: 'snack', img: 'banh_trang_tron.jpg', note: 'Thêm trứng cút béo bùi, tròn vị hơn', badge: 'Topping', badgeTone: 'amber' },
  { id: 'sn-3', name: 'Khoai Tây Lắc Phô Mai', price: 25000, stop: 'snack', img: 'menu/av-2.jpg', note: 'Thanh khoai giòn rụm lắc đẫm bột phô mai béo ngậy', badge: 'Best Seller', badgeTone: 'red' },
  { id: 'sn-4', name: 'Nem Nướng Nóng Hổi', price: 15000, stop: 'snack', img: 'nem_nuong.jpg', note: 'Thơm lừng đậm đà nướng than chuẩn vị Food Tour' },
  { id: 'sn-5', name: 'Ốc Bươu Nhồi Thịt', price: 50000, stop: 'snack', img: 'oc_buou_nhoi_thit.jpg', note: 'Nóng hổi thơm sả kèm nước chấm tắc gừng ớt', badge: 'Đặc Sản', badgeTone: 'amber' },
  { id: 'sn-6', name: 'Lòng Bò Sữa Nướng', price: 60000, stop: 'snack', img: 'long_bo_sua_nuong.jpg', note: 'Béo ngậy nướng sả ớt đậm đà thơm nức mũi', badge: 'Món Nhậu', badgeTone: 'red' },
  { id: 'sn-7', name: 'Vú Heo Đậu Bắp Nướng', price: 60000, stop: 'snack', img: 'vu_heo_dau_bap.jpg', note: 'Giòn sần sật nướng chao kèm đậu bắp nướng' },
];

const FOOD_TOUR_COMBOS = [
  {
    id: 'combo-1',
    tag: 'COMBO CHIỀU CHILL',
    title: 'Thanh Nhiệt + No Bụng',
    desc: '1 Sâm Mía Lau + 1 Bánh Bao Kẹp Gà Rán giòn rụm',
    itemIds: ['sam-1', 'bbk-1'],
    price: 35000,
    img: 'sam_mia_lau_v2.jpg',
  },
  {
    id: 'combo-2',
    tag: 'BEST SELLER GIỚI TRẺ',
    title: 'Cà Phê Muối + Phô Mai',
    desc: '1 Cà Phê Muối Kem Béo + 1 Khoai Tây Lắc Phô Mai',
    itemIds: ['cf-1', 'sn-3'],
    price: 45000,
    img: 'menu/cf-1.jpg',
  },
  {
    id: 'combo-3',
    tag: 'FOOD TOUR NHÓM BẠN',
    title: 'Lai Rai Nướng Nóng',
    desc: '1 Ốc Bươu Nhồi Thịt + 1 Lòng Bò Sữa Nướng + 1 Sâm Bông Cúc',
    itemIds: ['sn-5', 'sn-6', 'sam-2'],
    price: 125000,
    img: 'oc_buou_nhoi_thit.jpg',
  },
];

const GALLERY_PHOTOS = [
  { src: 'opt/dalat-hero.webp', cap: 'Góc Camping Đà Lạt giữa lòng KDC Conic' },
  { src: 'opt/dalat-kiosk.webp', cap: 'Quầy pha chế Sâm Mix mộc mạc sạch sẽ' },
  { src: 'opt/dalat-camping.webp', cap: 'Bàn ghế xếp chill tối cùng hội bạn' },
  { src: 'opt/dalat-scene.webp', cap: 'Không gian thoáng mát, dễ ghé mua mang đi' },
];

const fmtK = (p: number) => `${Math.round(p / 1000)}K`;
const fmtVnd = (p: number) => `${p.toLocaleString('vi-VN')}₫`;

export default function LandingPage() {
  const [activeStop, setActiveStop] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [nightMode, setNightMode] = useState(false);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderNote, setOrderNote] = useState('');
  const [toast, setToast] = useState('');
  const [qrUrl, setQrUrl] = useState(PLACEHOLDER_QR);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(MAPS_URL, { width: 150, margin: 1, color: { dark: '#261b14', light: '#ffffff' } })
      .then((url) => {
        if (active && url) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2400);
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU_ITEMS.filter((it) => {
      const matchStop = activeStop === 'all' || it.stop === activeStop;
      const matchQ = !q || it.name.toLowerCase().includes(q) || it.note.toLowerCase().includes(q);
      return matchStop && matchQ;
    });
  }, [activeStop, query]);

  const addItem = (item: FoodItem, silent = false) => {
    setCart((prev) => {
      const idx = prev.findIndex((e) => e.item.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { item, qty: 1 }];
    });
    if (!silent) showToast(`Đã thêm "${item.name}" (${fmtK(item.price)}) vào giỏ.`);
  };

  const addCombo = (combo: (typeof FOOD_TOUR_COMBOS)[number]) => {
    combo.itemIds.forEach((id) => {
      const found = MENU_ITEMS.find((m) => m.id === id);
      if (found) addItem(found, true);
    });
    showToast(`Đã thêm trọn ${combo.title} (${fmtK(combo.price)}).`);
    setCartOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.item.id === id ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0)
    );
  };

  const totalCount = cart.reduce((s, e) => s + e.qty, 0);
  const totalPrice = cart.reduce((s, e) => s + e.item.price * e.qty, 0);

  const copyFoodOrder = () => {
    if (!cart.length) return;
    const lines = [
      'ĐƠN ĐẶT MÓN — SÂM MIX FOOD TOUR (KDC CONIC):',
      ...cart.map((e, i) => `${i + 1}. ${e.item.name} × ${e.qty} — ${fmtVnd(e.item.price * e.qty)}`),
      orderNote.trim() ? `Ghi chú: ${orderNote.trim()}` : '',
      `Tổng cộng: ${fmtVnd(totalPrice)}`,
    ].filter(Boolean);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    }
    showToast('Đã copy đơn Food Tour — dán gửi Zalo / Quầy pha chế.');
  };

  return (
    <div className={`ft-page ${nightMode ? 'ft-night' : ''}`}>
      {/* ==================== 1. FOOD TOUR HERO BANNER ==================== */}
      <section className="ft-hero">
        <img
          src={`${import.meta.env.BASE_URL}opt/dalat-hero.webp`}
          alt="Không gian Sâm Mix Camping Đà Lạt"
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="ft-hero-bg"
        />
        <div className="ft-hero-overlay" />

        <div className="ft-container ft-hero-content">
          <div className="ft-hero-top-row">
            <span className="ft-live-pill">
              <span className="ft-dot" />
              ĐANG MỞ CỬA · 07:30 – 21:00 · KDC CONIC
            </span>
            <button
              type="button"
              className="ft-theme-btn"
              onClick={() => setNightMode((v) => !v)}
              aria-label="Đổi chế độ Sáng Chill hoặc Food Tour Đêm"
            >
              {nightMode ? <IconSun size={15} /> : <IconMoon size={15} />}
              <span>{nightMode ? 'Sáng Chill' : 'Food Tour Đêm'}</span>
            </button>
          </div>

          <div className="ft-hero-brand">
            <img
              src={`${import.meta.env.BASE_URL}opt/logo-sm.webp`}
              alt="Logo Sâm Mix Healthy"
              width={92}
              height={92}
              decoding="async"
              className="ft-logo"
            />
            <div>
              <div className="ft-kicker">TRẠM DỪNG CHÂN FOOD TOUR · CAMPING ĐÀ LẠT</div>
              <h1 className="ft-hero-title">SÂM MIX HEALTHY</h1>
              <p className="ft-hero-sub">
                “Thanh Mát Tự Nhiên, Trọn Vị Bình Yên” — 27 món Nước Sâm thảo mộc, Bánh Bao Kẹp Tai Bao, Cà Phê Muối và Đồ Ăn Vặt Nướng nóng hổi từ <strong>15K</strong>.
              </p>
            </div>
          </div>

          <div className="ft-hero-actions">
            <a href="#ft-menu-stops" className="ft-btn-primary">
              <IconMap size={16} />
              <span>Khám Phá 5 Trạm Food Tour</span>
            </a>
            <button type="button" className="ft-btn-cart-hero" onClick={() => setCartOpen(true)}>
              <IconShoppingBag size={16} />
              <span>Giỏ Món ({totalCount}) {totalPrice > 0 ? `· ${fmtK(totalPrice)}` : ''}</span>
            </button>
            <a href="#/pos" className="ft-btn-ghost">
              <IconMonitor size={16} />
              <span>Mở POS Quầy</span>
            </a>
          </div>

          <div className="ft-trust-row">
            <span><IconLeaf size={14} /> 100% Thảo Mộc Tươi</span>
            <span><IconFlame size={14} /> Nướng &amp; Hấp Nóng Tại Quầy</span>
            <span><IconTent size={14} /> Góc Camping Chill Đà Lạt</span>
            <span><IconZap size={14} /> Giá Bình Dân Từ 15K</span>
          </div>
        </div>
      </section>

      {/* ==================== 2. 3 COMBO FOOD TOUR 1 CHẠM ==================== */}
      <section className="ft-section">
        <div className="ft-container">
          <div className="ft-sec-head">
            <div>
              <div className="ft-eyebrow">GỢI Ý THỰC ĐƠN CHUẨN FOOD TOUR</div>
              <h2 className="ft-sec-title">Combo Phải Thử Khi Ghé Quán</h2>
            </div>
            <span className="ft-sec-note">Bấm 1 chạm thêm trọn combo vào giỏ</span>
          </div>

          <div className="ft-combo-grid">
            {FOOD_TOUR_COMBOS.map((cb) => (
              <article key={cb.id} className="ft-combo-card">
                <div className="ft-combo-img-wrap">
                  <img src={resolveFoodImg(cb.img)} alt={cb.title} width={480} height={300} loading="lazy" decoding="async" />
                  <span className="ft-combo-tag">{cb.tag}</span>
                </div>
                <div className="ft-combo-body">
                  <h3>{cb.title}</h3>
                  <p>{cb.desc}</p>
                  <div className="ft-combo-foot">
                    <strong className="ft-price-lg">{fmtK(cb.price)}</strong>
                    <button type="button" className="ft-btn-add" onClick={() => addCombo(cb)}>
                      + Chọn Combo
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 3. BẢN ĐỒ 5 TRẠM THỰC ĐƠN FOOD TOUR ==================== */}
      <section id="ft-menu-stops" className="ft-section ft-menu-section">
        <div className="ft-container">
          <div className="ft-sec-head">
            <div>
              <div className="ft-eyebrow">THỰC ĐƠN 5 TRẠM MÓN NGON</div>
              <h2 className="ft-sec-title">Chọn Món Theo Lộ Trình Food Tour</h2>
            </div>
            <span className="ft-count-pill">{filteredItems.length} món ngon</span>
          </div>

          {/* Filter Dock + Search */}
          <div className="ft-filter-dock">
            <div className="ft-stop-pills" role="tablist" aria-label="Lọc theo trạm món ăn">
              {STOPS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={activeStop === st.id}
                  className={`ft-stop-btn ${activeStop === st.id ? 'active' : ''}`}
                  onClick={() => setActiveStop(st.id)}
                >
                  <StopIcon id={st.id} />
                  <span>{st.label}</span>
                </button>
              ))}
            </div>
            <input
              type="search"
              className="ft-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm sâm, bánh bao, cà phê muối, ốc bươu..."
              aria-label="Tìm kiếm món ăn hoặc thức uống"
            />
          </div>

          {/* Photo-First Menu Grid */}
          <div className="ft-menu-grid">
            {filteredItems.map((it) => {
              const inCart = cart.find((e) => e.item.id === it.id);
              return (
                <article key={it.id} className="ft-food-card">
                  <div className="ft-food-photo">
                    <img src={resolveFoodImg(it.img)} alt={it.name} width={400} height={300} loading="lazy" decoding="async" />
                    {it.badge && (
                      <span className={`ft-badge ft-badge-${it.badgeTone || 'amber'}`}>
                        {it.badge}
                      </span>
                    )}
                    <span className="ft-price-chip">{fmtK(it.price)}</span>
                  </div>
                  <div className="ft-food-body">
                    <h3 className="ft-food-name">{it.name}</h3>
                    <p className="ft-food-note">{it.note}</p>
                    <div className="ft-food-actions">
                      <span className="ft-food-vnd">{fmtVnd(it.price)}</span>
                      {inCart ? (
                        <div className="ft-inline-qty">
                          <button type="button" onClick={() => updateQty(it.id, -1)} aria-label="Giảm số lượng">−</button>
                          <span>{inCart.qty}</span>
                          <button type="button" onClick={() => updateQty(it.id, 1)} aria-label="Tăng số lượng">+</button>
                        </div>
                      ) : (
                        <button type="button" className="ft-btn-add" onClick={() => addItem(it)}>
                          + Thêm
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 4. KHÔNG GIAN CAMPING ĐÀ LẠT & CÂU CHUYỆN QUÁN ==================== */}
      <section className="ft-section">
        <div className="ft-container">
          <div className="ft-sec-head">
            <div>
              <div className="ft-eyebrow">CHECK-IN GÓC CHILL KDC CONIC</div>
              <h2 className="ft-sec-title">Không Gian Camping Mộc Mạc</h2>
            </div>
          </div>
          <div className="ft-gallery-grid">
            {GALLERY_PHOTOS.map((g) => (
              <figure key={g.src} className="ft-gallery-card">
                <img src={`${import.meta.env.BASE_URL}${g.src}`} alt={g.cap} width={480} height={360} loading="lazy" decoding="async" />
                <figcaption>{g.cap}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 5. BẢN ĐỒ CHỈ ĐƯỜNG & GIỜ MỞ CỬA ==================== */}
      <section className="ft-section ft-location-wrap">
        <div className="ft-container ft-location-card">
          <div className="ft-location-info">
            <div className="ft-eyebrow">TRẠM DỪNG CHÂN SÂM MIX</div>
            <h2 className="ft-sec-title">Ghé Quán Ngồi Chill Hoặc Mua Mang Đi</h2>
            <p className="ft-loc-text">
              <IconMapPin size={15} /> <strong>Chung cư Conic Garden A</strong>, Khu dân cư Conic, Bình Hưng, Bình Chánh, TP.HCM
            </p>
            <p className="ft-loc-text">
              <IconClock size={15} /> <strong>Ca Sáng:</strong> 07:30 – 12:30 · <strong>Ca Chiều Tối:</strong> 13:00 – 21:00
            </p>
            <p className="ft-loc-text">
              <IconLeaf size={15} /> <strong>Cam kết:</strong> 100% nguyên liệu tươi sạch tự nhiên, không đường hóa học, không chất bảo quản.
            </p>
            <div className="ft-loc-btns">
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="ft-btn-primary"
              >
                <IconMapPin size={16} />
                <span>Mở Google Maps Chỉ Đường</span>
              </a>
              <a href="#/pos" className="ft-btn-secondary">
                <IconMonitor size={16} />
                <span>Chuyển Sang Giao Diện POS</span>
              </a>
            </div>
          </div>
          <div className="ft-qr-box">
            <img
              src={qrUrl}
              alt="QR Chỉ Đường Google Maps Sâm Mix"
              width={150}
              height={150}
              decoding="async"
            />
            <span>Quét mã mở Google Maps</span>
          </div>
        </div>
      </section>

      {/* ==================== FLOATING CART PILL (MOBILE & DESKTOP) ==================== */}
      {totalCount > 0 && (
        <button type="button" className="ft-floating-bag" onClick={() => setCartOpen(true)}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <IconShoppingBag size={16} />
            Giỏ Food Tour ({totalCount} món)
          </span>
          <strong>{fmtVnd(totalPrice)} →</strong>
        </button>
      )}

      {/* ==================== SLIDE-OVER ORDER DRAWER ==================== */}
      {cartOpen && <div className="ft-drawer-bg" onClick={() => setCartOpen(false)} />}
      <aside className={`ft-drawer ${cartOpen ? 'open' : ''}`} aria-label="Giỏ món Food Tour">
        <div className="ft-drawer-head">
          <div>
            <div className="ft-eyebrow">GIỎ MÓN FOOD TOUR</div>
            <h3>Đã Chọn ({totalCount} món)</h3>
          </div>
          <button type="button" className="ft-close-btn" onClick={() => setCartOpen(false)} aria-label="Đóng giỏ món">
            <IconX size={18} />
          </button>
        </div>

        <div className="ft-drawer-list">
          {cart.length === 0 ? (
            <div className="ft-empty">
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12, color: 'var(--ft-accent)' }}>
                <IconShoppingBag size={32} />
              </div>
              <strong>Giỏ món đang trống</strong>
              <p>Chọn nước sâm, bánh bao kẹp hoặc đồ ăn vặt ở 5 trạm Food Tour.</p>
            </div>
          ) : (
            cart.map(({ item, qty }) => (
              <div key={item.id} className="ft-cart-row">
                <img src={resolveFoodImg(item.img)} alt={item.name} width={68} height={68} decoding="async" />
                <div className="ft-cart-info">
                  <div className="ft-cart-name">{item.name}</div>
                  <div className="ft-cart-sub">{fmtVnd(item.price)} / phần</div>
                  <div className="ft-cart-ctrl">
                    <div className="ft-inline-qty">
                      <button type="button" onClick={() => updateQty(item.id, -1)} aria-label="Giảm số lượng">−</button>
                      <span>{qty}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)} aria-label="Tăng số lượng">+</button>
                    </div>
                    <strong>{fmtVnd(item.price * qty)}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="ft-drawer-foot">
          <input
            type="text"
            className="ft-note-input"
            value={orderNote}
            onChange={(e) => setOrderNote(e.target.value)}
            placeholder="Ghi chú: ít đá, ít ngọt, thêm ớt, mang về..."
            aria-label="Ghi chú đơn món"
          />
          <div className="ft-total-row">
            <span>Tổng tạm tính</span>
            <strong>{fmtVnd(totalPrice)}</strong>
          </div>
          <button type="button" className="ft-btn-primary ft-full" onClick={copyFoodOrder} disabled={!cart.length}>
            <IconClipboard size={16} />
            <span>Copy Đơn Gửi Zalo / Quầy Pha Chế</span>
          </button>
          <a href="#/pos" className="ft-btn-secondary ft-full" onClick={() => setCartOpen(false)}>
            <IconMonitor size={16} />
            <span>Mở Trang Tính Tiền POS</span>
          </a>
        </div>
      </aside>

      {toast && (
        <div className="ft-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
