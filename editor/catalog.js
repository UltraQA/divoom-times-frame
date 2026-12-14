export const widgetLibrary = {
  network: { label: 'Сеть', type: 'network', defaultRefreshSeconds: 10, defaultFontId: 144, defaultFontSize: 20 },
  nas: { label: 'NAS', type: 'nas', defaultRefreshSeconds: 3600, defaultFontId: 144, defaultFontSize: 20 },
  time: { label: 'Часы', type: 'time', defaultRefreshSeconds: 1, defaultFontId: 144, defaultFontSize: 96 },
  date: { label: 'Дата', type: 'date', defaultRefreshSeconds: 60, defaultFontId: 144, defaultFontSize: 28 },
  calendar: { label: 'Календарь iOS · square', type: 'calendar', variant: 'square', defaultRefreshSeconds: 3600, defaultFontId: 144, defaultFontSize: 18, defaultGeometry: { x: 42, y: 310, w: 250, h: 220 } },
  calendarWide: { label: 'Календарь iOS · wide', type: 'calendar', variant: 'wide', defaultRefreshSeconds: 3600, defaultFontId: 144, defaultFontSize: 18, defaultGeometry: { x: 30, y: 310, w: 740, h: 190 } },
  weatherSquare: { label: 'Погода · square Pixel Weather', type: 'weather', variant: 'square', weatherStyle: 'pixel', defaultRefreshSeconds: 1800, defaultFontId: 144, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  weatherWide: { label: 'Погода · wide Cartoon Weather', type: 'weather', variant: 'wide', weatherStyle: 'cartoon', defaultRefreshSeconds: 1800, defaultFontId: 98, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 740, h: 150 } },
  weatherForecast: { label: 'Погода · forecast Minimal Weather', type: 'weather', variant: 'forecast', weatherStyle: 'minimal', defaultRefreshSeconds: 1800, defaultFontId: 66, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 740, h: 220 } },
  weatherTerminal: { label: 'Погода · wide · Weather Terminal', type: 'weather', variant: 'wide', weatherStyle: 'terminal', defaultRefreshSeconds: 1800, defaultFontId: 144, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 740, h: 150 } },
  weatherCartoon: { label: 'Погода · square · Cartoon Weather', type: 'weather', variant: 'square', weatherStyle: 'cartoon', defaultRefreshSeconds: 1800, defaultFontId: 144, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  weatherIOSNative: { label: 'Погода · square · iOS Native', type: 'weather', variant: 'square', weatherStyle: 'ios-native', defaultRefreshSeconds: 1800, defaultFontId: 144, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  weatherGlass: { label: 'Погода · square · Glass', type: 'weather', variant: 'square', weatherStyle: 'glass', defaultRefreshSeconds: 1800, defaultFontId: 144, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  weatherDarkNeon: { label: 'Погода · square · Dark Neon', type: 'weather', variant: 'square', weatherStyle: 'dark-neon', defaultRefreshSeconds: 1800, defaultFontId: 102, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  weatherEditorial: { label: 'Погода · square · Editorial', type: 'weather', variant: 'square', weatherStyle: 'editorial', defaultRefreshSeconds: 1800, defaultFontId: 66, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  weatherCartoon3D: { label: 'Погода · square · Cartoon 3D', type: 'weather', variant: 'square', weatherStyle: 'cartoon-3d', defaultRefreshSeconds: 1800, defaultFontId: 98, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  weatherMonochrome: { label: 'Погода · square · Monochrome', type: 'weather', variant: 'square', weatherStyle: 'monochrome', defaultRefreshSeconds: 1800, defaultFontId: 144, defaultFontSize: 30, defaultGeometry: { x: 30, y: 300, w: 260, h: 220 } },
  stocks: { label: 'Акции', type: 'stocks', defaultRefreshSeconds: 18000, defaultFontId: 144, defaultFontSize: 36 },
  fxCrypto: { label: 'Валюты / крипто', type: 'fxCrypto', defaultRefreshSeconds: 18000, defaultFontId: 144, defaultFontSize: 36 },
  marketSummary: { label: 'Market Summary', type: 'marketSummary', defaultRefreshSeconds: 18000, defaultFontId: 144, defaultFontSize: 24 }
};

export const imageWidgetLibrary = {
  stockholmWideEvening: { label: 'Stockholm · wide · evening', type: 'image', previewRole: 'stockholm', asset: 'assets/divoom-time-frame/stockholm-wide-evening-tight.png', imageFit: 'cover', imagePosition: 'center bottom', defaultGeometry: { x: 0, y: 1080, w: 800, h: 180 } },
  stockholmWideSummer: { label: 'Stockholm · wide · summer', type: 'image', previewRole: 'stockholm', asset: 'assets/divoom-time-frame/stockholm-wide-summer-tight.png', imageFit: 'cover', imagePosition: 'center bottom', defaultGeometry: { x: 0, y: 1080, w: 800, h: 180 } },
  stockholmWideAutumn: { label: 'Stockholm · wide · autumn rain', type: 'image', previewRole: 'stockholm', asset: 'assets/divoom-time-frame/stockholm-wide-autumn-rain-tight.png', imageFit: 'cover', imagePosition: 'center bottom', defaultGeometry: { x: 0, y: 1080, w: 800, h: 180 } },
  stockholmWideWinter: { label: 'Stockholm · wide · winter snow', type: 'image', previewRole: 'stockholm', asset: 'assets/divoom-time-frame/stockholm-wide-winter-snow-tight.png', imageFit: 'cover', imagePosition: 'center bottom', defaultGeometry: { x: 0, y: 1080, w: 800, h: 180 } },
  stockholmPortrait: { label: 'Stockholm · portrait 2:3', type: 'image', previewRole: 'stockholm', asset: 'assets/divoom-time-frame/stockholm-portrait-evening-tight.png', imageFit: 'contain', imagePosition: 'center center', defaultGeometry: { x: 430, y: 230, w: 300, h: 450 } },
  stockholmCompact: { label: 'Stockholm · compact', type: 'image', previewRole: 'stockholm', asset: 'assets/divoom-time-frame/stockholm-compact-evening-tight.png', imageFit: 'cover', imagePosition: 'center bottom', defaultGeometry: { x: 40, y: 1080, w: 360, h: 140 } }
};

export const stylePresets = {
  pixel: { label: 'Pixel Stockholm', fontId: 144, accent: '#19e9ef', background: 'themes/pixel-stockholm/assets/pixel-stockholm-live-time-bg-v3.jpg' },
  sciFi: { label: 'Sci-Fi', fontId: 102, accent: '#63d8ff', background: 'themes/pixel-stockholm/assets/pixel-stockholm-live-time-bg-v3.jpg' },
  calm: { label: 'Спокойный', fontId: 66, accent: '#a7d8c8', background: 'themes/pixel-stockholm/assets/pixel-stockholm-live-time-bg-v3.jpg' },
  arcade: { label: 'Arcade', fontId: 98, accent: '#ffd166', background: 'themes/pixel-stockholm/assets/pixel-stockholm-live-time-bg-v3.jpg' }
};

export const backgroundCatalog = {
  pixel: { label: 'Пиксельный background-only', path: 'assets/divoom-time-frame/pixel/background-no-city.png', deviceReady: true },
  cartoon: { label: 'Мультяшный background-only', path: 'assets/divoom-time-frame/cartoon/background-no-city.png', deviceReady: true },
  sciFi: { label: 'Sci-Fi grid', path: 'assets/daily-brief-bg.jpg', deviceReady: true },
  minimal: { label: 'Минималистичный dark', path: 'assets/daily-brief-bg.jpg', deviceReady: true },
  divoomPixel: { label: 'Divoom Pixel · v1', path: 'assets/divoom-time-frame/pixel/background.jpg', deviceReady: true },
  divoomMinimal: { label: 'Divoom Minimal · v1', path: 'assets/divoom-time-frame/minimal/background.jpg', deviceReady: true },
  divoomCartoon: { label: 'Divoom Cartoon · v1', path: 'assets/divoom-time-frame/cartoon/background.jpg', deviceReady: true }
};

export const widgetVariantStyles = [
  { styleId: 'pixel', styleLabel: 'Pixel', fontId: 144, accent: '#19e9ef', readiness: 'calibrated' },
  { styleId: 'sciFi', styleLabel: 'Sci-Fi', fontId: 102, accent: '#63d8ff', readiness: 'device-compatible' },
  { styleId: 'calm', styleLabel: 'Minimal', fontId: 66, accent: '#a7d8c8', readiness: 'preview-only' },
  { styleId: 'cartoon', styleLabel: 'Cartoon', fontId: 98, accent: '#ffd166', readiness: 'preview-only' }
];
const variantBase = {
  time: { label: 'Часы', category: 'time', type: 'time', geometry: { x: 40, y: 128, w: 360, h: 120 }, size: 100, refreshSeconds: 1, previewData: '13:03' },
  date: { label: 'Дата', category: 'date', type: 'date', geometry: { x: 42, y: 248, w: 340, h: 46 }, size: 35, refreshSeconds: 60, previewData: 'MON, DEC 07, 2026' },
  network: { label: 'Сеть', category: 'network', type: 'network', geometry: { x: 145, y: 24, w: 330, h: 62 }, size: 20, refreshSeconds: 10, previewData: '↓ 52.4 Mb/s · ↑ 318.7 Mb/s' },
  nas: { label: 'NAS', category: 'nas', type: 'nas', geometry: { x: 500, y: 24, w: 255, h: 62 }, size: 20, refreshSeconds: 3600, previewData: 'ONLINE · 7.2 TB / 12.0 TB' },
  stocks: { label: 'Акции', category: 'stocks', type: 'stocks', geometry: { x: 28, y: 410, w: 360, h: 365 }, size: 36, refreshSeconds: 18000, previewData: 'NVDA · $138.81' },
  calendar: { label: 'Календарь iOS', category: 'calendar', type: 'calendar', geometry: { x: 42, y: 310, w: 250, h: 220 }, size: 18, refreshSeconds: 3600, previewData: 'DECEMBER · 9' },
  fxCrypto: { label: 'Валюты / крипто', category: 'fxCrypto', type: 'fxCrypto', geometry: { x: 412, y: 410, w: 360, h: 365 }, size: 36, refreshSeconds: 18000, previewData: 'EUR/SEK · 11.24 kr' },
  marketSummary: { label: 'Market Summary', category: 'marketSummary', type: 'marketSummary', geometry: { x: 30, y: 895, w: 740, h: 235 }, size: 24, refreshSeconds: 18000, previewData: 'OMX30 · S&P 500 · NASDAQ' }
};
export const widgetVariantCatalog = Object.entries(variantBase).flatMap(([widgetType, base]) => widgetVariantStyles.map(style => ({
  variantId: `${widgetType}-${style.styleId}`,
  widgetType,
  label: `${base.label} · ${style.styleLabel}`,
  category: base.category,
  styleId: style.styleId,
  styleLabel: style.styleLabel,
  fontId: widgetType === 'date' && style.styleId === 'pixel' ? 98 : style.fontId,
  fontSize: widgetType === 'date' && style.styleId === 'pixel' ? 35 : base.size,
  accent: style.accent,
  defaultGeometry: base.geometry,
  refreshSeconds: base.refreshSeconds,
  previewData: base.previewData,
  calibrationStatus: widgetType === 'time' || widgetType === 'date' ? style.readiness : 'preview-only',
  deviceReadiness: style.styleId === 'pixel' ? 'device-compatible' : style.readiness
})));

export const screenTemplates = {
  pixelStockholm: {
    label: 'Pixel Stockholm', styleId: 'pixel', slots: {
      network:{x:145,y:24,w:330,h:62,refreshSeconds:10,fontId:144,fontSize:20,visible:true,locked:false}, nas:{x:500,y:24,w:255,h:62,refreshSeconds:3600,fontId:144,fontSize:20,visible:true,locked:false},
      time:{x:40,y:128,w:360,h:120,refreshSeconds:1,fontId:144,fontSize:100,visible:true,locked:false}, date:{x:42,y:248,w:340,h:46,refreshSeconds:60,fontId:98,fontSize:35,visible:true,locked:false},
      stocks:{x:28,y:410,w:360,h:365,refreshSeconds:18000,fontId:144,fontSize:36,visible:true,locked:false}, fxCrypto:{x:412,y:410,w:360,h:365,refreshSeconds:18000,fontId:144,fontSize:36,visible:true,locked:false},
      marketSummary:{x:30,y:895,w:740,h:235,refreshSeconds:18000,fontId:144,fontSize:24,visible:true,locked:false}
    }
  },
  sciFiDashboard: {
    label: 'Sci-Fi Dashboard', styleId: 'sciFi', slots: {
      network:{x:24,y:24,w:360,h:72,refreshSeconds:10,fontId:102,fontSize:22,visible:true,locked:false}, nas:{x:416,y:24,w:360,h:72,refreshSeconds:3600,fontId:102,fontSize:22,visible:true,locked:false},
      time:{x:90,y:150,w:620,h:150,refreshSeconds:1,fontId:102,fontSize:104,visible:true,locked:false}, date:{x:180,y:310,w:440,h:48,refreshSeconds:60,fontId:102,fontSize:30,visible:true,locked:false},
      stocks:{x:24,y:410,w:366,h:360,refreshSeconds:18000,fontId:102,fontSize:34,visible:true,locked:false}, fxCrypto:{x:410,y:410,w:366,h:360,refreshSeconds:18000,fontId:102,fontSize:34,visible:true,locked:false},
      marketSummary:{x:24,y:850,w:752,h:250,refreshSeconds:18000,fontId:102,fontSize:26,visible:true,locked:false}
    }
  },
  calmDashboard: {
    label: 'Спокойный Dashboard', styleId: 'calm', slots: {
      network:{x:32,y:32,w:350,h:64,refreshSeconds:10,fontId:66,fontSize:20,visible:true,locked:false}, nas:{x:418,y:32,w:350,h:64,refreshSeconds:3600,fontId:66,fontSize:20,visible:true,locked:false},
      time:{x:100,y:160,w:600,h:130,refreshSeconds:1,fontId:66,fontSize:92,visible:true,locked:false}, date:{x:200,y:300,w:400,h:48,refreshSeconds:60,fontId:66,fontSize:28,visible:true,locked:false},
      stocks:{x:32,y:420,w:350,h:350,refreshSeconds:18000,fontId:66,fontSize:32,visible:true,locked:false}, fxCrypto:{x:418,y:420,w:350,h:350,refreshSeconds:18000,fontId:66,fontSize:32,visible:true,locked:false},
      marketSummary:{x:32,y:850,w:736,h:220,refreshSeconds:18000,fontId:66,fontSize:24,visible:true,locked:false}
    }
  }
};
