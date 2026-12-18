export type Lang = 'en' | 'vi';

export const SECTION_LABELS: Record<Lang, Record<string, string>> = {
  en: {
    Introduction: 'Introduction',
    'Inside the App': 'Inside the App',
    Networking: 'Networking',
    'Battle Engine': 'Battle Engine',
    Security: 'Security',
    'Live Viewer': 'Live Viewer',
    'Journey & Lab': 'Journey & Lab',
    Reference: 'Reference',
    Showcase: 'Showcase',
  },
  vi: {
    Introduction: 'Giới thiệu',
    'Inside the App': 'Bên trong ứng dụng',
    Networking: 'Mạng & Đồng bộ',
    'Battle Engine': 'Cơ chế trận đấu',
    Security: 'Bảo mật & Chống gian lận',
    'Live Viewer': 'Xem trực tiếp',
    'Journey & Lab': 'Hành trình & Phòng Lab',
    Reference: 'Tham khảo',
    Showcase: 'Trưng bày',
  },
};

export interface StoryStage {
  num: string;
  title: string;
  tag: string;
  body: string;
}

export interface MapCallout {
  title: string;
  desc: string;
}

export interface UiStrings {
  brand: string;
  tagline: string;
  chaptersBtn: string;
  chaptersAria: string;
  searchBtn: string;
  searchPlaceholder: string;
  searchEmpty: string;
  themeDark: string;
  themeLight: string;
  onThisPage: string;
  previous: string;
  next: string;
  switchLangLabel: string;
  home: {
    title: string;
    issuePrefix: string;
    chaptersSuffix: string;
    heroTitle: string;
    heroDeck: string;
    ctaStart: string;
    ctaGlossary: string;
    scrollCue: string;
    divNumbers: string;
    divExhibits: string;
    divToc: string;
    telemetry: {
      classes: string;
      machineCode: string;
      tick: string;
      events: string;
      navmesh: string;
    };
    storyKicker: string;
    storyHeading: string;
    storyDesc: string;
    storyStages: StoryStage[];
    exhibitsKicker: string;
    exhibitsHeading: string;
    exhibitsDesc: string;
    mapFig: string;
    mapCaption: string;
    mapCallouts: MapCallout[];
    manifesto: string;
    footerNote: string;
    footerGlossary: string;
    footerLab: string;
    footerCaseStudy: string;
    backToTop: string;
  };
}

export const UI: Record<Lang, UiStrings> = {
  en: {
    brand: 'AoV Reverse Engineering',
    tagline: 'Field notes on how a 5v5 MOBA works',
    chaptersBtn: 'Chapters',
    chaptersAria: 'Toggle chapters sidebar',
    searchBtn: 'Search',
    searchPlaceholder: 'Search chapters, terms (e.g. Oodle, Lockstep, Navmesh)...',
    searchEmpty: 'No matching chapters found.',
    themeDark: 'Night Ink',
    themeLight: 'Warm Paper',
    onThisPage: 'On this page',
    previous: '← Previous',
    next: 'Next →',
    switchLangLabel: 'VI',
    home: {
      title: 'Home',
      issuePrefix: 'ISSUE 01 · ARENA OF VALOR · ',
      chaptersSuffix: ' CHAPTERS',
      heroTitle: 'Arena of Valor — Under the Hood',
      heroDeck:
        'A plain-English journey into how a 5v5 mobile MOBA packs its code, syncs 10 phones every 66 ms, simulates movement and Fog of War, protects its memory, and streams live match state without modifying the game.',
      ctaStart: 'Start with Chapter 0 →',
      ctaGlossary: 'Browse Glossary',
      scrollCue: 'Scroll to explore',
      divNumbers: '01 // BY THE NUMBERS',
      divExhibits: '02 // FIELD EXHIBITS',
      divToc: '03 // TABLE OF CONTENTS',
      telemetry: {
        classes: 'IL2CPP Classes Mapped',
        machineCode: 'Stripped Machine Code',
        tick: 'Lockstep Tick Interval',
        events: 'Verified Replay Events',
        navmesh: 'Navmesh Terrain Triangles',
      },
      storyKicker: 'Architecture Arc',
      storyHeading: 'From APK to Live Minimap',
      storyDesc: 'Five layers separate a compressed Android package from a real-time 60 Hz match observer.',
      storyStages: [
        {
          num: '01',
          title: 'Unpack',
          tag: 'Oodle · libil2cpp.so',
          body: 'Split the XAPK, decompress Oodle-packed Unity chunks, and recover 34,370 C# classes from 179.8 MB of stripped IL2CPP machine code.',
        },
        {
          num: '02',
          title: 'Decode',
          tag: 'AssetBundles · Protobuf',
          body: 'Reverse custom XOR/AES headers on skin posters, parse binary hero data tables, and extract clean portraits and 5v5 terrain textures.',
        },
        {
          num: '03',
          title: 'Sync',
          tag: '66 ms Lockstep · .abc',
          body: 'Follow the deterministic 66 ms heartbeat keeping 10 phones in lockstep, then verify 11,676 live frames against 84,071 .abc replay events.',
        },
        {
          num: '04',
          title: 'Simulate',
          tag: 'Navmesh · Fog of War',
          body: 'Trace 956-triangle navmesh wall-slides, fixed-point damage and cooldown math, and the bitmask grid that hides enemies in brush.',
        },
        {
          num: '05',
          title: 'Observe',
          tag: '60 Hz · /proc/<pid>/mem',
          body: 'Read live match state externally at 60 Hz over read-only /proc/<pid>/mem—rendering a real-time minimap without modifying a single byte.',
        },
      ],
      exhibitsKicker: 'Recovered Assets',
      exhibitsHeading: 'Field Exhibits',
      exhibitsDesc: 'Stitched 5v5 arena floor from 16 encrypted AssetBundle tiles, annotated with key match landmarks.',
      mapFig: 'FIG 01',
      mapCaption: '5v5 Terrain & Navmesh — 4×4 stitched AssetBundle tiles with key match landmarks',
      mapCallouts: [
        { title: 'Dark Slayer Pit', desc: 'Upper river · late-game objective' },
        { title: 'Navmesh & Fog Brush', desc: '956-tri walls · bitmask vision' },
        { title: 'Blue Base & Nexus', desc: 'Spawn fountain · core objective' },
        { title: 'Red Base & Nexus', desc: 'Mirrored core · 16 baked tiles' },
        { title: 'Mid Lane & River', desc: 'Central crossing · 66 ms sync' },
        { title: 'Abyssal Dragon Pit', desc: 'Lower river · team gold buff' },
      ],
      manifesto:
        '“Every frame, every fog cell, every 66 ms heartbeat — observed read-only, without touching a single byte of the game.”',
      footerNote: 'Compiled from packet captures, memory snapshots, and reverse-engineering experiments.',
      footerGlossary: 'Glossary',
      footerLab: 'Lab Setup',
      footerCaseStudy: 'Case Study',
      backToTop: 'Back to top ↑',
    },
  },
  vi: {
    brand: 'Giải mã Liên Quân Mobile',
    tagline: 'Ghi chép thực tế về cách vận hành của một tựa MOBA 5v5',
    chaptersBtn: 'Mục lục',
    chaptersAria: 'Mở danh sách chương',
    searchBtn: 'Tìm kiếm',
    searchPlaceholder: 'Tìm chương, thuật ngữ (VD: Oodle, Lockstep, Navmesh)...',
    searchEmpty: 'Không tìm thấy chương phù hợp.',
    themeDark: 'Mực Đêm',
    themeLight: 'Giấy Ấm',
    onThisPage: 'Trong bài này',
    previous: '← Chương trước',
    next: 'Chương tiếp →',
    switchLangLabel: 'EN',
    home: {
      title: 'Trang chủ',
      issuePrefix: 'SỐ 01 · LIÊN QUÂN MOBILE · ',
      chaptersSuffix: ' CHƯƠNG',
      heroTitle: 'Liên Quân Mobile — Dưới lớp vỏ',
      heroDeck:
        'Hành trình khám phá bằng ngôn ngữ dễ hiểu về cách một tựa MOBA 5v5 trên di động đóng gói mã nguồn, đồng bộ 10 chiếc điện thoại mỗi 66 ms, mô phỏng di chuyển và Sương mù chiến tranh, bảo vệ bộ nhớ, và truyền phát trạng thái trận đấu trực tiếp mà không hề sửa đổi game.',
      ctaStart: 'Bắt đầu từ Chương 0 →',
      ctaGlossary: 'Xem Thuật ngữ',
      scrollCue: 'Cuộn để khám phá',
      divNumbers: '01 // NHỮNG CON SỐ',
      divExhibits: '02 // TƯ LIỆU HIỆN TRƯỜNG',
      divToc: '03 // MỤC LỤC CÁC CHƯƠNG',
      telemetry: {
        classes: 'Lớp IL2CPP đã ánh xạ',
        machineCode: 'Mã máy đã tách biểu tượng',
        tick: 'Chu kỳ Lockstep',
        events: 'Sự kiện replay đã đối chiếu',
        navmesh: 'Tam giác địa hình Navmesh',
      },
      storyKicker: 'Kiến trúc tổng thể',
      storyHeading: 'Từ tệp APK đến Minimap trực tiếp',
      storyDesc: 'Năm lớp kỹ thuật ngăn cách một gói cài đặt Android nén chặt với trình quan sát trận đấu 60 Hz thời gian thực.',
      storyStages: [
        {
          num: '01',
          title: 'Giải nén',
          tag: 'Oodle · libil2cpp.so',
          body: 'Tách gói XAPK, giải nén các khối Unity đóng gói bằng Oodle và khôi phục 34.370 lớp C# từ 179,8 MB mã máy IL2CPP.',
        },
        {
          num: '02',
          title: 'Giải mã',
          tag: 'AssetBundles · Protobuf',
          body: 'Phá giải mã header XOR/AES tùy biến trên poster trang phục, đọc bảng dữ liệu tướng nhị phân và trích xuất ảnh đại diện cùng bản đồ 5v5.',
        },
        {
          num: '03',
          title: 'Đồng bộ',
          tag: '66 ms Lockstep · .abc',
          body: 'Theo dõi nhịp tim tất định 66 ms giữ 10 điện thoại đồng bộ, rồi đối chiếu 11.676 khung hình thực tế với 84.071 sự kiện replay .abc.',
        },
        {
          num: '04',
          title: 'Mô phỏng',
          tag: 'Navmesh · Fog of War',
          body: 'Lần theo cơ chế trượt tường trên lưới 956 tam giác navmesh, tính sát thương số chấm tĩnh và lưới bitmask che giấu tướng trong bụi.',
        },
        {
          num: '05',
          title: 'Quan sát',
          tag: '60 Hz · /proc/<pid>/mem',
          body: 'Đọc trạng thái trận đấu từ bên ngoài ở tần số 60 Hz qua /proc/<pid>/mem chỉ đọc—dựng minimap thời gian thực mà không sửa một byte nào.',
        },
      ],
      exhibitsKicker: 'Tài nguyên trích xuất',
      exhibitsHeading: 'Tư liệu hiện trường',
      exhibitsDesc: 'Mặt sân đấu 5v5 ghép từ 16 mảnh AssetBundle đã giải mã, kèm chú thích các vị trí trọng yếu.',
      mapFig: 'HÌNH 01',
      mapCaption: 'Địa hình 5v5 & Navmesh — Ghép từ 4×4 mảnh AssetBundle kèm chú thích vị trí trọng yếu',
      mapCallouts: [
        { title: 'Hang Caesar (Dark Slayer)', desc: 'Sông trên · mục tiêu cuối trận' },
        { title: 'Navmesh & Bụi cỏ', desc: 'Lưới 956 tam giác · tầm nhìn bitmask' },
        { title: 'Nhà chính Đội Xanh', desc: 'Bệ đá hồi máu · mục tiêu cốt lõi' },
        { title: 'Nhà chính Đội Đỏ', desc: 'Trục đối xứng · 16 mảnh bản đồ' },
        { title: 'Đường Giữa & Sông', desc: 'Giao lộ trung tâm · đồng bộ 66 ms' },
        { title: 'Hang Rồng Hắc Ám', desc: 'Sông dưới · bùa vàng toàn đội' },
      ],
      manifesto:
        '“Mọi khung hình, mọi ô sương mù, mọi nhịp tim 66 ms — đều được quan sát ở chế độ chỉ đọc, không chạm vào dù chỉ một byte của trò chơi.”',
      footerNote: 'Tổng hợp từ dữ liệu bắt gói tin, ảnh chụp bộ nhớ và các thử nghiệm dịch ngược.',
      footerGlossary: 'Thuật ngữ',
      footerLab: 'Thiết lập Lab',
      footerCaseStudy: 'Phân tích trận đấu',
      backToTop: 'Lên đầu trang ↑',
    },
  },
};

export function getLocalePrefix(lang: Lang): string {
  return lang === 'vi' ? '/vi' : '';
}

export function getSwitchLangHref(pathname: string, currentLang: Lang): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = pathname.startsWith(base) ? pathname.slice(base.length) || '/' : pathname || '/';
  if (currentLang === 'en') {
    return `${base}/vi${clean === '/' ? '/' : clean}`;
  }
  const stripped = clean.replace(/^\/vi(?=\/|$)/, '') || '/';
  return `${base}${stripped}`;
}
