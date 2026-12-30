/**
 * Bilingual UI dictionary and locale-aware URL helpers.
 * English ("en") is served at root (`/`); Chinese ("zh") is served under `/zh/`.
 */

export type Locale = 'en' | 'zh';

export interface BilingualText {
  en: string;
  zh: string;
}

/** Pick localized text from a `{ en, zh }` record. */
export function tText(value: BilingualText | undefined, locale: Locale): string {
  if (!value) return '';
  return value[locale] || value.en;
}

/** Prefix a site-relative path with Astro's configured `BASE_URL`. */
export function withBase(path: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!base || base === '/') return normalized;
  return `${base}${normalized}`;
}

/** Build a locale-prefixed page URL (always with trailing slash for static hosting). */
export function localePath(route: string, locale: Locale): string {
  const clean = route.replace(/^\/+|\/+$/g, '');
  const prefix = locale === 'zh' ? '/zh' : '';
  if (!clean) {
    return withBase(prefix ? `${prefix}/` : '/');
  }
  return withBase(`${prefix}/${clean}/`);
}

/** Map the current route slug to the opposite locale URL. */
export function switchLocalePath(route: string, currentLocale: Locale): string {
  return localePath(route, currentLocale === 'en' ? 'zh' : 'en');
}

/** Format YYYY-MM or YYYY-MM-DD dates for EN and ZH readers. */
export function formatDate(dateStr: string, locale: Locale): string {
  const parts = dateStr.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month) return dateStr;

  if (locale === 'zh') {
    return day ? `${year}年${month}月${day}日` : `${year}年${month}月`;
  }
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = monthNames[month - 1] || String(month);
  return day ? `${monthLabel} ${day}, ${year}` : `${monthLabel} ${year}`;
}

/**
 * Format footer update date unambiguously across regions:
 * - EN: "Updated Dec 2026" (month abbreviation + 4-digit year, no pure numeric format)
 * - ZH: "更新于 2026年12月29日" (exact year-month-day in Chinese)
 */
export function formatFooterDate(dateStr: string, locale: Locale): string {
  const parts = dateStr.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month) return dateStr;

  if (locale === 'zh') {
    const formatted = day ? `${year}年${month}月${day}日` : `${year}年${month}月`;
    return `更新于 ${formatted}`;
  }
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = monthNames[month - 1] || String(month);
  return `Updated ${monthLabel} ${year}`;
}

export const UI_STRINGS = {
  en: {
    nav: {
      home: 'Home',
      research: 'Research',
      talks: 'Talks & News',
      cv: 'CV',
      beyond: 'Beyond',
      card: 'QR Card',
    },
    actions: {
      copyEmail: 'Copy Email',
      emailCopied: 'Email copied to clipboard',
      saveContact: 'Save Contact',
      showQr: 'QR Card',
      viewAllResearch: 'View all publications & projects',
      viewAllTalks: 'View all talks & news',
      downloadCv: 'Download PDF',
      printCv: 'Print',
      copyBibtex: 'Copy BibTeX',
      bibtexCopied: 'BibTeX copied',
      bibtexLabel: 'BibTeX',
      enterWebsite: 'Visit Full Homepage',
      switchLanguage: '中文',
      toggleTheme: 'Toggle color theme',
      close: 'Close',
    },
    sections: {
      about: 'About',
      researchInterests: 'Research Focus',
      recentHighlights: 'Recent News & Talks',
      selectedWork: 'Selected Research',
      allPublications: 'Research',
      talksAndNews: 'Talks, Posters & News',
      cvTitle: 'Curriculum Vitae',
      education: 'Education',
      experience: 'Research & Teaching Experience',
      publications: 'Peer-Reviewed Publications',
      software: 'Open-Source Software',
      awards: 'Honors, Fellowships & Awards',
      service: 'Academic Service',
      patents: 'Patents',
      skills: 'Methods & Tools',
      beyondTitle: 'Beyond Research',
      interestsHeading: 'Interests & Everyday Life',
      galleryHeading: 'A Few Frames',
      cardHeading: 'Digital Academic Card',
      cardHint: 'Scan to open my academic homepage, publications, and CV.',
      lastUpdated: 'Last updated',
    },
    filters: {
      all: 'All',
      conference: 'Conference',
      journal: 'Journal',
      project: 'Project',
    },
    kinds: {
      talk: 'Talk',
      poster: 'Poster',
      news: 'News',
      award: 'Award',
    },
    links: {
      pdf: 'PDF',
      doi: 'DOI',
      code: 'Code',
      slides: 'Slides',
      poster: 'Poster',
      project: 'Project',
      video: 'Video',
      details: 'Details',
      scholar: 'Google Scholar',
      orcid: 'ORCID',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      university: 'University',
      researchGate: 'ResearchGate',
      bluesky: 'Bluesky',
      xTwitter: 'X',
    },
    gallery: {
      featured: 'A Few Frames',
      shuffle: 'Shuffle',
      all: 'All',
      yearPrefix: '',
      albumHeading: 'Albums',
      footprintMap: 'Footprint Map',
      mapHint: 'Select a highlighted pin to filter frames from that location.',
      clearLocation: 'Clear place filter',
      frameUnit: 'frames',
      frameUnitSingle: 'frame',
      showingLocation: 'Location',
    },
  },
  zh: {
    nav: {
      home: '主页',
      research: '科研',
      talks: '演讲与动态',
      cv: '简历',
      beyond: '生活',
      card: '亮码名片',
    },
    actions: {
      copyEmail: '复制邮箱',
      emailCopied: '邮箱已复制到剪贴板',
      saveContact: '保存通讯录',
      showQr: '亮码',
      viewAllResearch: '查看全部论文与科研项目',
      viewAllTalks: '查看全部演讲与动态',
      downloadCv: '下载 PDF 简历',
      printCv: '打印',
      copyBibtex: '复制 BibTeX',
      bibtexCopied: 'BibTeX 已复制',
      bibtexLabel: 'BibTeX',
      enterWebsite: '进入完整学术主页',
      switchLanguage: 'EN',
      toggleTheme: '切换浅色/深色模式',
      close: '关闭',
    },
    sections: {
      about: '简介',
      researchInterests: '研究方向',
      recentHighlights: '近期动态与演讲',
      selectedWork: '精选科研成果',
      allPublications: '科研成果',
      talksAndNews: '学术演讲、海报与动态',
      cvTitle: '个人简历',
      education: '教育背景',
      experience: '科研与教学经历',
      publications: '发表论文',
      software: '开源软件',
      awards: '荣誉与奖学金',
      service: '学术服务',
      patents: '发明专利',
      skills: '方法与工具',
      beyondTitle: '科研之外',
      interestsHeading: '兴趣与日常',
      galleryHeading: '几帧光影',
      cardHeading: '电子学术名片',
      cardHint: '微信或相机扫码，直达学术主页、论文列表与简历。',
      lastUpdated: '更新于',
    },
    filters: {
      all: '全部',
      conference: '会议论文',
      journal: '期刊论文',
      project: '开源项目',
    },
    kinds: {
      talk: '学术报告',
      poster: '会议海报',
      news: '动态',
      award: '荣誉',
    },
    links: {
      pdf: '论文 PDF',
      doi: 'DOI',
      code: '代码',
      slides: '幻灯片',
      poster: '海报',
      project: '项目页',
      video: '视频',
      details: '详情',
      scholar: 'Google Scholar',
      orcid: 'ORCID',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      university: '学校主页',
      researchGate: 'ResearchGate',
      bluesky: 'Bluesky',
      xTwitter: 'X',
    },
    gallery: {
      featured: '随机几帧',
      shuffle: '换一批',
      all: '全部',
      yearPrefix: '',
      albumHeading: '相册',
      footprintMap: '光影足迹',
      mapHint: '点击地图上的高亮坐标，筛选对应地点的照片。',
      clearLocation: '清除地点筛选',
      frameUnit: '张',
      frameUnitSingle: '张',
      showingLocation: '当前地点',
    },
  },
} as const;
