# PROJECT_MAP

> Карта проекта для Claude Code. **Читай этот файл первым** в каждой новой сессии вместо сканирования всего проекта.
> **После каждой задачи обновляй его**: структуру, статус, решения. Пиши коротко.

## Проект
Pulseboard — концепт-лендинг SaaS-аналитики (портфолио morphhr.studio).
Полный план и motion spec: `PLAN.md`.

## Стек
Next.js (App Router) · TypeScript · Tailwind · GSAP + ScrollTrigger · Motion · Lenis

## Команды
- `npm run dev` — запуск
- `npm run build` — сборка
- `npm run lint` — линт
- `npm run shots` — полностраничные скриншоты 375 / 768 / 1440 в `screenshots/`; `npm run shots -- --live` — 1440, водит мышью по hero 3 с → `hero-live-1440.png`, ждёт 2.5 с → `hero-flat-1440.png`, проходит мышью по всей странице → `attention-live-1440.png`, `funnel-live-1440.png` и `overlay-1440.png` (оверлей включён); затем на новой странице медленный скролл колесом → `alert-armed-1440.png`, рывок колесом → `alert-triggered-1440.png`; затем скролл до тарифов, наведение на них, клик по trial → `stream-live-1440.png`; проход по странице и клик Download → `pulseboard-session-report.png` (нужен запущенный `npm run dev`; на новой машине сначала `npx playwright install chromium`)

## Структура
<!-- Обновлять при создании / удалении файлов. Одна строка на файл: путь — что делает -->
```
app/
  layout.tsx        — корневой layout, metadata (metadataBase, openGraph, twitter, robots) и viewport (themeColor), шрифты (next/font), globals.css; инлайн-скрипт motion-ready в <head>; MotionReady, SmoothScroll, SessionProvider
  page.tsx          — все 7 секций (Hero → Pricing) + Footer + SessionPanel + Crosshair + SectionCalibration
  globals.css       — Tailwind, токены в @theme, базовые стили body (сетка), `.motion-ready [data-reveal] { opacity: 0 }`
  opengraph-image.tsx — OG-картинка 1200×630 (ImageResponse): сетка, заголовок, линия из SAMPLE_VELOCITY
  twitter-image.tsx — реэкспорт opengraph-image
  icon.svg          — фавикон: лаймовый пульс на чёрном квадрате
  apple-icon.tsx    — тот же рисунок, PNG 180×180
components/motion/MotionFeatures.tsx — LazyMotion (strict) + useMotionLoaded()
lib/motion/features.ts — domMax отдельным chunk
components/session/Announcer.tsx — (client) единственный aria-live: алерт и конверсия, по разу
hooks/useThrottledLabel.ts — aria-label графиков не чаще раза в 5 с
assets/fonts/       — TTF для ImageResponse (Space Grotesk 500, JetBrains Mono 400; Google Fonts, OFL)
.env.example        — NEXT_PUBLIC_SITE_URL (исключён из правила .env* в .gitignore)
components/
  sections/         — секции страницы
    Hero.tsx        — секция signal (серверная, calibrate=false): шапка (data-reveal="hero-head"), TypedHeadline, клиентские островки HeroIntro / HeroStatus / VelocityChart / HeroReadings
    Attention.tsx   — секция attention (серверная): текст передаётся в AttentionLive, fallback-полосы
    Funnel.tsx      — секция funnel (серверная): заголовок, «62%», STEPS (sample), FunnelLive
    Alert.tsx       — секция alert (серверная, isolate), без номера: рамка = rule Section + нижняя линия [data-alert-line] (обе элементы, перекраска group-has), фон через :has([data-alert]), слой вспышки [data-alert-flash] (bg-alert/25, -z-10); содержимое — AlertLive
    Stream.tsx      — секция stream (серверная): текст, StreamCount, StreamFeed
    Report.tsx      — секция report (серверная): заголовок, ReportLive
    Pricing.tsx     — секция pricing, без номера: h2, CTA (data-cta="trial"), TrialNote, PricingRows (секция серверная)
  stream/
    EventFeed.tsx   — (client) таблица событий T+ / EVENT / DETAIL (пропсы events — новые сверху, total); A9: motion.li, въезд новых строк, сдвиг остальных (layout), подсветка fg/6
    StreamLive.tsx  — (client) StreamCount и StreamFeed: sample до isLive, потом последние 10 из store и eventCount; EventFeed с key sample/live
  report/
    ReportCard.tsx  — «бумажная» карточка-отчёт (пропсы data: ReportData, ref)
    ReportLive.tsx  — (client) данные карточки (sample → store, раз в 1 с), вердикт, кнопка Download PNG (html-to-image)
  pricing/
    TrialNote.tsx   — (client) строка под кнопкой, меняется после конверсии
    PricingRows.tsx — 3 тарифа строками (data-tier: bench, lab, observatory)
  alert/
    AlertLive.tsx   — (client) статус ARMED/TRIGGERED (data-alert), заголовок (два текста в одной grid-ячейке, crossfade), пик, гистограмма: sample до isLive, потом из store; считает реальные переходы armed → triggered, запускает useAlertFlash
  funnel/
    FunnelChart.tsx — воронка (пропсы steps, currentIndex): строки с барами + один маркер «◂ YOU», который переезжает
    FunnelLive.tsx  — (client) шаг посетителя из store (useSessionValue), FunnelChart + живая подпись STEP n OF 5
  attention/
    AttentionLive.tsx — (client) LONGEST DWELL, кнопка оверлея (aria-pressed), HeatMap, HeatOverlay
    HeatMap.tsx     — (client) карта: 2 canvas (sample / live, crossfade), полосы секций по реальным высотам
    HeatOverlay.tsx — (client) canvas 24×80 на весь документ (портал в body, pixelated, ×0.45)
  hero/
    VelocityChart.tsx — (client) график скорости курсора: сетка/оси в DOM+SVG, sample — SVG polyline, live — canvas (usePulseTrace), кроссфейд 400 мс на isLive; NOW, подсказка A2; метки интро y-label / x-ticks
    TypedHeadline.tsx — h1 «Move your mouse.» (серверный): aria-label, символы-span (aria-hidden, data-reveal="char"), каретка ▍ (data-caret, absolute — без ширины)
    HeroIntro.tsx   — (client) запускает useHeroIntro, ничего не рендерит
    HeroStatus.tsx  — (client) «● SAMPLE · MOVE TO GO LIVE» → «● LIVE»
    HeroReadings.tsx — (client) CURSOR X / Y / PEAK: sample до isLive, потом из store
  session/
    SessionPanel.tsx — (client) фиксированная панель «YOUR SESSION»: время, px, клики, conversion (все через RollingNumber)
  motion/
    SmoothScroll.tsx — (client) Lenis на тикере GSAP (ScrollTrigger.update на scroll), якоря href="#…" через lenis.scrollTo; выключен при reduced motion и pointer: coarse; ничего не рендерит
    MotionReady.tsx — (client) держит класс motion-ready на <html> в синхроне с reduced motion (useLayoutEffect), восстанавливает после dev-remount
    Crosshair.tsx   — (client) A4: слой перекрестия (2 линии fg/12 + метка «x · y»), fixed z-40, aria-hidden, pointer-events none; логика в useCrosshair
    SectionCalibration.tsx — (client) запускает useSectionCalibration, ничего не рендерит
  dashboard/        — части дашборда (KpiCard, LineChart, EventFeed, ...)
  layout/
    Footer.tsx      — футер: border-top fg, моно 12px muted, пометка о концепте
  ui/               — кнопки, бейджи, карточки
    Section.tsx     — <section id data-section data-calibrate> relative, px clamp(20px,5.5vw,80px); верхняя граница — элемент 1px (data-reveal="rule", цвет ruleClassName, noBorder — без неё), метка «Y 01920» справа вверху (data-reveal="coord"); calibrate=false у hero
    SectionHeading.tsx — общий h2 секций (data-reveal="heading")
    SectionLabel.tsx — моно-подпись 12px muted «02 / ATTENTION» (data-reveal="label")
    RollingNumber.tsx — (client) A5: число из готовой строки, изменившиеся цифры перекатываются (Motion, 150 мс), разделители неподвижны; sr-only полный текст
scripts/
  screenshot.mjs    — Playwright-скриншоты для `npm run shots`
hooks/              — анимационные и утилитарные хуки
  useHeatCanvas.ts  — рисует heat на canvas: sample или live из store, ≤ 2 раз/с, только когда виден
  useSectionBands.ts — реальные позиции секций в долях высоты документа (ResizeObserver на body)
  usePulseTrace.ts  — A1: canvas-линия пульса, только live (rAF, интерполяция между тиками, свечение, след, голова); до isLive canvas пуст
  useReducedMotion.ts — prefers-reduced-motion через useSyncExternalStore (подписка на change), на сервере false
  useHeroIntro.ts   — A3: интро hero (GSAP timeline): шапка stagger, печать h1 по 35 мс, мигающая каретка до первого движения, засечки X scaleX, подписи Y снизу вверх
  useCrosshair.ts   — A4: перекрестие за мышью, transform в rAF, без React state; только pointer: fine и без reduced motion
  useHeatReveal.ts  — A6: проявление ячеек карты за 900 мс при первом входе секции (top 70%)
  useFunnelScrub.ts — A7: scrub воронки (бары clip-path, проценты от 0, маркер после заполнения своего бара)
  useReportPrint.ts — A10: «печать» отчёта (щель, карточка, линия A, бары B, вердикт); finish() / isPrinting()
  useAlertFlash.ts  — A8: вспышка секции alert (слой alert/25% гаснет за 600 мс, рамка мигает 3 раза), ждёт, пока секция на экране (IntersectionObserver 30%)
  useSectionCalibration.ts — A11: метки «Y 01920» (ResizeObserver на body + resize) и разовая калибровка секций по ScrollTrigger (top 80%)
lib/
  motion/
    gsap.ts         — единая точка импорта { gsap, ScrollTrigger }; плагин регистрируется один раз, только в браузере
    ready.ts        — REDUCED_MOTION_QUERY, MOTION_READY_CLASS, MOTION_READY_SCRIPT (инлайн-скрипт <head> с предохранителем 5 с), isMotionReady(); без React
  chart/
    reveal.ts       — createHeatReveal: прогресс A6 и детерминированный (хеш col/row) множитель прозрачности ячейки
    heat.ts         — drawHeat: сетка 24×80 в буфер canvas, края по целым пикселям
    color.ts        — cssColorToRgb: CSS-цвет → "r, g, b" для canvas
    trace.ts        — toY / toPolylinePoints: общая геометрия SVG-линий (VelocityChart, ReportCard)
  session/
    store.ts        — внешнее хранилище сессии (subscribe/getSnapshot/setState), типы, константы тика/лимитов, хуки useSession() и useSessionValue(select)
    tracker.ts      — startTracking/stopTracking/markConverted: слушатели DOM, тик 100 мс пишет в store
    SessionProvider.tsx — клиентский компонент, запускает трекер в useEffect
    constants.ts    — VELOCITY_HISTORY_SIZE (120), SCROLL_BUCKET_MS (250) / SCROLL_HISTORY_SIZE (40) / SCROLL_ALERT_PX_S (1500), HEAT_COLS/HEAT_ROWS, SECTION_ORDER; без React: можно импортировать в серверные компоненты
    sample.ts       — SAMPLE_VELOCITY (120 значений: 4 всплеска + рябь) , SAMPLE_HEAT (ромбы вокруг 9 центров), SAMPLE_SCROLL_HIST (40) / SAMPLE_SCROLL_PEAK, SAMPLE_EVENTS (10), SAMPLE_REPORT, детерминированные, до выхода в live
  format.ts         — formatTime (mm:ss): SessionPanel, ReportLive
  mock-data.ts      — генераторы фейковых данных
```

## Дизайн-токены
<!-- Где лежат и как называются -->
Всё в `app/globals.css`, блок `@theme` (Tailwind v4, `tailwind.config` нет).
- Цвета (`bg-*`, `text-*`, `border-*`): `bg` #0B0B0A, `fg` #EDEDE8, `body` #B8B8B1, `muted` #96968F, `line` fg/16%, `grid` fg/4.5%, `signal` #D4FF3A, `alert` #FF6A2B, `paper` #EDEDE8, `ink` #0B0B0A, `ink-muted` #52524D
- Шрифты: `font-sans` = Space Grotesk 400/500/600, `font-mono` = JetBrains Mono 300/400/500. В `layout.tsx` подключены как `--font-space-grotesk` / `--font-jetbrains-mono`, в `@theme inline` мапятся на `--font-sans` / `--font-mono`
- Радиусы: все 0 (стандартная шкала `--radius-*` сброшена)
- Тени: не заданы
- Body: фон `bg`, текст `fg`, `font-sans`, сетка-миллиметровка 40×40 из двух linear-gradient цвета `grid`

## Статус
<!-- Текущий этап из PLAN.md + что сделано последним -->
- Текущий этап: 4.4 (этапы 0–3, 4.1–4.3 готовы)
- Последнее изменение: 4.3, доступность. axe (1440 и 375, sample и live) 0 нарушений, Lighthouse Accessibility (мобильный) 100. `build` и `lint` чистые. `npm run shots` и Lighthouse Performance не перезапускались.
- Ранее (4.2): производительность. Lighthouse на прод-сборке, медиана 3 прогонов: мобильный 93 → 98, LCP 762 → 754 мс, TBT 253 → 151 мс; десктоп 100 → 100, LCP 694 → 205 мс; CLS 0; LCP-элемент теперь h1. Начальный JS −30 КБ gzip. `build` и `lint` чистые. `npm run shots` не перезапускался.
- Ранее (4.1): SEO-метаданные, OG/Twitter-картинка, фавиконы. `build` и `lint` чистые, все метаданные-роуты статические; Playwright на прод-сборке: /opengraph-image, /icon.svg, /apple-icon просмотрены, теги в <head> и lang="en" проверены. `npm run shots` не перезапускался.
- Ранее (3.3b): A6, A7, A10 и чернильный слой оверлея над карточкой отчёта. `build` и `lint` чистые; Playwright на прод-сборке: воронка на середине scrub и обратно, отчёт на середине печати, оверлей над отчётом, PNG после клика на 6% печати полный и с актуальными данными, reduced motion без анимаций, ошибок в консоли нет (prod и dev). `npm run shots` не перезапускался.
- Ранее (3.3a): A5 (RollingNumber в панели сессии), A8 (вспышка алерта и crossfade заголовка только на реальном armed → triggered), A9 (лента: въезд, layout-сдвиг, подсветка). `build` и `lint` чистые; Playwright на прод-сборке: кадр панели посреди прокрутки цифр (ширина dd не меняется), кадр алерта через 200 мс после старта вспышки (слой 0,49, рамка 0,88), кадр ленты через 60 мс после события; нет вспышки при загрузке и sample → live, нет въезда строк при sample → live; с reduced motion — ни прокрутки цифр, ни вспышки, ни въезда; ошибок и предупреждений в консоли нет (prod и dev). `npm run shots` не перезапускался.
- Ранее (3.2): A3 (интро hero: шапка, печать h1, каретка, оси), переход sample → live (кроссфейд 400 мс), A4 (перекрестие), A11 (калибровка секций + метки Y). `build` и `lint` чистые; Playwright на прод-сборке: 3 кадра hero через 300 мс (0 / 8 / 16 символов), кадр середины калибровки funnel, без сдвига h1, без JS и с reduced motion всё видно сразу (0 скрытых [data-reveal], инлайн-стилей GSAP нет), перезагрузка внизу страницы — ничего не остаётся скрытым, на тач-устройстве нет перекрестия; ошибок и предупреждений в консоли нет (prod и dev). `npm run shots` не перезапускался.
- Ранее (3.1): Основа анимаций: lib/motion/gsap.ts, useReducedMotion (usePulseTrace переведён на него), SmoothScroll (Lenis + GSAP ticker) в layout. Порог алерта 2500 → 1500 px/s. `build` и `lint` чистые; Playwright на прод-сборке: чтение → ARMED, рывок → TRIGGERED (5/5 с Lenis и без); линия пульса, карта, воронка, панель, якорь, отключение Lenis при reduced motion (на лету) и на тач-устройстве проверены, ошибок в консоли нет. `npm run shots` не перезапускался.
- Ранее (2.7): Живой отчёт и скачивание PNG. `build` и `lint` чистые; PNG из `shots -- --live` просмотрен (шрифты страницы), состояния кнопки и ошибка проверены в браузере.
- Ранее (2.6): Живая лента событий, hover-события, единые тексты. `build` и `lint` чистые; `shots -- --live` (stream), пороги hover (300 мс / 5 с) проверены в браузере, ошибок в консоли нет.
- Ранее (2.5): Живой алерт: scrollHistory / alertSnapshot в store, AlertLive, перекраска 300 мс. `build` и `lint` чистые; `shots -- --live` (ARMED после медленного скролла, TRIGGERED после рывка), ошибок гидратации нет, при reduced motion transition-property: none.
- Ранее (2.4): Живая воронка: maxSectionIndex в store, шаг посетителя, маркер переезжает. Проверено в браузере (шаги 1→2→3→5) и `shots -- --live`.
- Ранее (2.3): Живая тепловая карта, реальные полосы секций, LONGEST DWELL из store, оверлей на страницу. Проверено `shots -- --live` и в браузере: ошибок в консоли нет.
- Ранее (2.2): Живая линия пульса в Hero (A1, A2) на canvas, статус LIVE, живые показания. Проверено скриншотами `shots -- --live`, ошибок гидратации нет, reduced-motion перерисовывает только на тиках.
- Ранее (2.1): Конверсия по кнопке trial, живая строка под ней; проверено в браузере (панель 100%).
- Ранее (1.10): Адаптив по скриншотам; SessionPanel прячется у футера. Затем: колонка Stream 440px, график Hero растягивается по высоте. **Этап 1 выполнен.** `build`, `lint`, `shots` проверены на 375 / 768 / 1440.
- Ранее (1.9): Статичная секция pricing, все секции свёрстаны. `npm run build` и `npm run lint` чистые. В браузере не проверялось.
- Ранее (1.8): Статичная секция report, геометрия линии вынесена в lib/chart/trace.ts (разметка VelocityChart не изменилась). `npm run build` и `npm run lint` чистые. В браузере не проверялось.
- Ранее (1.7): Статичная секция stream, тип события `hover`; на тепловой карте подписи без номеров. `npm run build` и `npm run lint` чистые. В браузере не проверялось.
- Ранее (1.6): Статичная секция alert; номера секций по макету. `npm run build` и `npm run lint` чистые. В браузере не проверялось.
- Ранее (1.5): Статичная секция funnel; поправлен текст в Attention. `npm run build` и `npm run lint` чистые. В браузере не проверялось.
- Ранее (1.4): Статичная секция attention (SectionHeading, HeatMap, SAMPLE_HEAT); история 150 → 120; футер pb 120px на мобильном. `npm run build` и `npm run lint` чистые. В браузере не проверялось.
- Ранее (1.3): SessionPanel (живые данные из useSession), длина истории вынесена в constants.ts. `npm run build` и `npm run lint` чистые. В браузере не проверялось.
- Ранее (1.2): Статичный Hero в секции signal: VelocityChart на SAMPLE_VELOCITY (min 36, max 2468, последнее 101), показания X 642 / Y 418 / PEAK 2468 — заглушки. `npm run build` и `npm run lint` чистые.
- Ранее (1.1): Section, SectionLabel, Footer; page.tsx — каркас из 7 пустых секций + футер; metadata в layout. Временный debug-вывод удалён. `npm run build` и `npm run lint` чистые.
- Ранее (0.3): трекер сессии `lib/session/` (store + tracker + provider), подключён в layout, временный debug-вывод в page.tsx. `npm run build` и `npm run lint` чистые. В браузере вручную не проверялось.
- Ранее (0.2): токены цветов, шрифтов и радиусов, сетка на body, page.tsx очищен. `npm run build` проходит.
- Ранее (0.1): создан проект через create-next-app (Next 16.5.1, React 19.3, App Router, TS, Tailwind 4.3, ESLint, без `src/`, алиас `@/*`). Установлены gsap 3.15, motion 15.0, lenis 1.3.

## Решения и договорённости
<!-- Почему сделано так, а не иначе. Чтобы не переделывать. -->
- После каждого этапа отмечать его пункт в `PLAN.md` (`- [x]`)
- Данные только фейковые, на клиенте
- Анимации: только transform/opacity, всё уважает prefers-reduced-motion
- Каждая анимация в своём хуке, чтобы её можно было отключить отдельно
- Сессия: без сети и localStorage. Слушатели (passive) пишут только в переменные модуля `tracker.ts`; в store пишет только `tick()` раз в 100 мс (исключение: `markConverted`). Снапшот иммутабельный, `heat` копируется только на тиках, где добавлялось тепло
- Секции страницы помечаются `data-section="id"`; текущая секция — та, что пересекает середину вьюпорта
- `velocityHistory` хранит скорость **курсора** (для линии пульса); для скролла — текущая, пик и `scrollHistory` (см. ниже)
- `scrollDepth` — максимум достигнутой глубины, а не текущая; `scrolledPx` — суммарный путь в обе стороны
- `heat` считает **время**: каждый тик (100 мс) +1 в клетку под курсором, но только если с последнего движения/тапа прошло < 5 с (`HEAT_IDLE_MS`); долгий простой не копится. Клетка считается относительно всего документа: col = pageX / scrollWidth × 24, row = pageY / scrollHeight × 80. Так курсор, стоящий на месте во время скролла, тоже греет новые строки
- `pointer` — координаты вьюпорта (client), для перекрестия
- Событие `scroll` «entered section X» не пишется для начальной секции при загрузке, только при переходе
- Добавлен тип события `convert` (пишет `markConverted`)
- Конверсия ловится в `tracker.ts` по клику на любой `[data-cta="trial"]`; `markConverted` идемпотентен и сначала сбрасывает очередь событий, чтобы клик в логе шёл раньше конверсии
- Секции страницы: id = data-section = якорь (`signal`, `attention`, `funnel`, `alert`, `stream`, `report`, `pricing`). Порядок задаётся в `page.tsx`. Номера по макету: attention 02, funnel 03, alert без номера, stream 04 / STREAM, report 05 / OUTPUT, pricing без номера
- Горизонтальный паддинг clamp(20px,5.5vw,80px) общий для Section и Footer — всё выровнено по одной линии
- Футер вне `<main>` и без data-section (трекер его не считает секцией)
- `lib/session/store.ts` импортируется только из клиентских компонентов: он тянет `useSyncExternalStore`, и серверный компонент на нём падает при сборке. Общие для сервера и клиента константы лежат в `constants.ts` (store реэкспортирует их)
- Сэмплы округляются до целых: Math.exp/sin могут отличаться в последних битах между сервером и браузером → hydration mismatch
- VelocityChart: шкала 0–3000, в viewBox 1000×340 значение 3000 стоит на y=20 (запас сверху под свечение). Подписи оси Y и маркер — HTML поверх SVG, позиция в % от той же функции `toY` (lib/chart/trace.ts), поэтому совпадают при любом растяжении (preserveAspectRatio none)
- Hero серверный, живые части — клиентские островки. Sample (SAMPLE_VELOCITY) — только SVG-polyline (он же SSR/no-JS); canvas рисует только live. На `isLive` polyline гаснет, canvas проявляется: CSS transition-opacity 400 мс, при reduced motion без перехода
- Линия пульса (`usePulseTrace`): без setState на кадр — store читается через `subscribe`, canvas рисуется императивно. Интерполяция: на тике новая точка стоит на шаг правее края и за 100 мс (TICK_MS) въезжает, голова = lerp двух последних значений. rAF работает только когда live, plot виден (IntersectionObserver), вкладка не скрыта и нет reduced-motion
- Canvas выходит за plot на `TRACE_BLEED` = 12px с каждой стороны, чтобы свечение и голова не обрезались; линия клипуется по ширине plot. Вертикаль та же, что у SVG-сетки (`toY`, viewBox 340)
- Цвет signal canvas берёт из CSS-переменной `--color-signal` (через ctx.fillStyle → rgb)
- A2: «flat» = isLive и последние 20 тиков (2 с) скорость 0; подсказка всегда в DOM (резерв высоты), видимость через opacity
- Мобильный брейкпоинт везде `max-sm` (< 640px); карта в Attention и гистограмма в Alert занимают всю ширину до 1024px (`max-lg`)
- Hero: `min-h-svh`, показания прижаты к низу (`mt-auto`), VelocityChart забирает свободную высоту (график 240–520px)
- Шапка Hero: `min-height` 72px вместо `height`, чтобы при переносе (flex-wrap) на мобильном текст не вылезал
- SessionPanel скрыта, пока `[data-section="signal"]` хоть частично видна (IntersectionObserver) и пока виден футер (второй observer); брейкпоинт мобильной раскладки — `max-sm` (< 640px)
- Заголовки секций — через `SectionHeading`
- Тепловая карта: SAMPLE_HEAT, пока в heat < 15 ячеек, потом live (crossfade 300 мс двух canvas, при reduced motion без перехода). Веса в `Attention.tsx` — только fallback для сервера и первого рендера, дальше полосы меряются по странице; нижний остаток без подписи = футер
- Высота документа для полос и оверлея — `document.body.offsetHeight` (не scrollHeight: абсолютный оверлей не должен её раздувать); совпадает с тем, что видит tracker
- Оверлей: буфер 24×80 (1 px = ячейка), растянут CSS с `image-rendering: pixelated`. Буфер на весь документ × dpr был бы десятки мегапикселей
- Компоненты, которым нужно одно значение из store, берут его через `useSessionValue(select)` (селектор возвращает примитив) — без перерисовки 10 раз в секунду
- `SECTION_ORDER` в constants.ts должен совпадать с порядком секций в `page.tsx`; по нему tracker считает `maxSectionIndex` (−1, пока секция не определена)
- Шаг воронки = максимальный достигнутый: converted → 4, дошёл до pricing → 3, до funnel или дальше → 2, isLive → 1, иначе 0. На сервере и при гидратации — 2 (через `useSessionValue(select, serverValue)`); сразу после загрузки маркер уезжает на реальный шаг
- Маркер «◂ YOU» — один слой поверх строк с теми же колонками (константы COL_* в FunnelChart), двигается только transform: translateY(шаг × 76px) и translateX(pct% ширины бара), 400 мс; цвета строк — transition-colors 400 мс. Высота строки 76px зашита в ROW_H — менять вместе с h-[76px]
- Воронка: «62%» = доля дошедших до шага 3, не дошедших до шага 4 ((58−22)/58); при смене чисел пересчитать
- Скорость скролла: `scrollHistory` — 40 окон по 250 мс (10 с), в окне максимум скоростей тиков, которые в нём закончились; стартует нулями. Тик 100 мс, поэтому окна закрываются через 2–3 тика (ссылка на массив меняется ~4 раза/с). `alertSnapshot` — копия при первом scrollVelocity > SCROLL_ALERT_PX_S **плюс незакрытое окно** (иначе самого всплеска в копии может не быть), дальше не меняется
- Alert: секция серверная, состояние — `data-alert="triggered|armed"` на первой строке AlertLive, рамка и фон секции через `has-data-[alert=triggered]:`. До isLive — sample (TRIGGERED), после — ARMED / TRIGGERED по `alertSnapshot`. Цвета `transition-colors` 300 мс (`motion-reduce:transition-none`)
- Рамка Alert — два элемента 1px: rule Section сверху и `[data-alert-line]` снизу (CSS-border нельзя мигать отдельно от секции). У следующей секции (`Stream.tsx`) `noBorder`, иначе линия двойная
- Тач: `pointerdown` с pointerType ≠ mouse засчитывается как движение курсора
- Тексты событий задаются в `tracker.ts`, SAMPLE_EVENTS повторяет их точно: «first movement recorded», «moved again after N s», «reached section · {id}», «“{текст кнопки}”» (без «→») / «in {id}» (вне секций «on page»), «scroll velocity spike», hover — метка, «trial started»
- Hover: элементы с `data-track-hover="{метка}"`, ≥ 300 мс на элементе, не чаще раза в 5 с на элемент; touch не считается (pointerType)
- Лента: подсвечены только `convert` (signal) и `alert` (alert), остальные типы — `body`. Перерисовка только на новых событиях; ключ строки — порядковый номер события (total − i)
- A6: множитель прозрачности — в `drawHeat` (cellAlpha), прогресс — общий объект `HeatReveal` для sample и live canvas; кадры проявления идут мимо троттлинга. `useHeatReveal` вызывается до `useHeatCanvas`, чтобы первая отрисовка уже была скрыта. Оверлей не проявляется
- A7: триггер — секция funnel, `top 80%` → `center center`, `scrub: true`. Проценты меняются через `nodeValue` текстового узла React; для скринридера рядом sr-only с итоговым числом. Маркер виден (opacity), только когда бар текущего шага заполнен полностью
- A10: триггер — обёртка карточки, а не секция (при `top 75%` секции карточка ещё за экраном). Длина линии для dashoffset считается в экранных px (из-за `non-scaling-stroke`). На время печати данные отчёта не обновляются; по завершении инлайн-стили снимаются (PNG видит обычную карточку). Download во время печати: `finish()` + свежие данные через `flushSync`. Щель (20px за краями карточки) остаётся после печати; без анимации её нет
- **Оверлей над светлой карточкой**: второй canvas с теми же ячейками цветом `ink` (alpha 0.6), обрезанный `clip-path` по `[data-heat-surface="paper"]`. Лайм на `paper` почти не виден (оба светлые). `mix-blend-mode: difference` отклонён: даёт синий вне палитры. Разные цвета по ячейкам не годятся: ячейка пересекает край карточки, а clip-path режет точно по краю
- **Motion (A5, A8, A9).** Импорт из `motion/react`. Reduced motion — через наш `useReducedMotion`, не `MotionConfig` (тот оставляет opacity-анимации): при reduced ничего не анимируется
- A5: слоты цифр с ключом по позиции справа (единицы остаются единицами при росте числа). В слоте невидимый «размер» (ширина, высота и базовая линия) + абсолютная цифра в AnimatePresence; обрезка `clip-path: inset(0)` вместо overflow: hidden (тот сдвигает базовую линию inline-block). Цифры, которые есть при гидратации, не въезжают (`useSyncExternalStore`: на сервере false), новые разряды после гидратации въезжают
- A8: фаза alert = sample | armed | triggered; переходы считаются через «состояние прошлого рендера» (setState во время рендера, паттерн React). Вспышка и crossfade только при armed → triggered (sample → triggered-дизайн, загрузка — без анимации). Фон анимируется через opacity слоя `bg-alert/25` поверх `bg-alert/6` секции (а не background-color: не спорит с CSS-переходом цвета). Спайк обычно случается при скролле в другом месте, поэтому вспышка ждёт, пока секция видна на 30%. Заголовок — оба текста в одной ячейке grid (высота постоянна, без JS виден текст sample), меняется только opacity, у скрытого aria-hidden
- A9: без AnimatePresence — строки, вытесненные за 10-ю, размонтируются сразу. «Новая» строка = ключа не было при первом рендере ленты (useState-снимок ключей); sample → live — новый `key` у EventFeed, поэтому без въезда. Сдвиг — `layout="position"` (transform), подсветка — отдельный слой bg-fg/6 (-z-10, isolate) с opacity 1 → 0 за 1 с
- Отчёт: обновляется `setInterval` раз в 1 с (не подписка на store); `velocityHistory` дополняется нулями до 120. Вердикт: converted → алерт (`alertSnapshot`) → reader
- PNG: `html-to-image` импортируется только по клику; ссылка скачивания не вставляется в DOM, чтобы трекер не считал её клик
- Клик трекер ловит в capture-фазе: подпись кнопки читается до того, как её обработчик сменит текст («Rendering…»)
- **Входные анимации (motion-ready).** Контент виден без JS. Начальное скрытое состояние только у `[data-reveal]` и только под `html.motion-ready` (CSS вне слоёв, чтобы утилиты не перебили). Класс ставит инлайн-скрипт в `<head>` до первой отрисовки, если нет reduced motion; `<html suppressHydrationWarning>`. Предохранитель: если приложение не запустилось за 5 с, скрипт снимает класс и ставит `__pbMotionOff` (анимаций в этот заход не будет). `MotionReady` (useLayoutEffect) возвращает класс после dev-remount (React сбрасывает атрибуты <html>) и снимает/ставит его при смене reduced motion
- Анимационные хуки запускаются только если `!reduced && isMotionReady()` (класс точнее, чем значение хука при гидратации: там оно серверное, false). Всё создаётся в `gsap.context`, на размонтировании `ctx.revert()` (инлайн-стили и ScrollTrigger удаляются). От GSAP только fromTo/to: начальное состояние из from, CSS лишь прячет до старта
- A3: печать — opacity символов по 35 мс, без изменения текста; ширина h1 со span = ширина сплошного текста (813,3 / 813,2 px). Каретка — глиф ▍ font-mono 0.72em, absolute на базовой линии (bottom 0.3em = нижний вынос шрифта), мигает timeline 0.53 с (steps через set), гаснет на первом mousemove или pointerdown (тач); флаг модуля — не возвращается при перезапуске эффекта. Интро не трогает подзаголовок, график-sample и показания
- A4: перекрестие выключено при reduced motion (как и на тач-устройствах): это анимация из motion spec, следующая за курсором. Метка отступает 10 px от курсора и переходит на другую сторону у правого (140 px) и нижнего (32 px) края. z-40 — ниже SessionPanel (z-50)
- A11: калибруются все секции, кроме hero (у него своё интро; «Y 00000» врезалась бы в шапку). Граница секции теперь элемент 1px (CSS-border не масштабируется), секции стали на 1px ниже там, где высота не задана min-h. Alert: верхняя граница — rule (перекраска `group-has-[[data-alert=triggered]]`), нижняя — `[data-alert-line]`; у Stream rule нет, его верхнюю линию даёт нижняя линия Alert. В Alert «подпись» = строка статуса AlertLive, в Pricing подписи нет. Старт `top 80%`; секции, которые на момент монтирования уже ниже старта (перезагрузка, якорь), проигрываются сразу (`st.progress > 0`), флаг played — один раз
- Метка «Y 01920» пустая без JS (заполняется textContent), видна и при reduced motion
- GSAP импортировать только из `@/lib/motion/gsap` (там регистрация ScrollTrigger). Проверка reduced motion в JS — только через `useReducedMotion` (CSS — `motion-reduce:`); в эффектах он идёт в зависимости, смена настройки пересоздаёт эффект
- Lenis: один экземпляр в `SmoothScroll`, `autoRaf: false`, кадры от `gsap.ticker` (`lenis.raf(t * 1000)`), `lagSmoothing(0)`; при размонтировании — `ticker.remove`, `lagSmoothing(500, 33)` (дефолт GSAP), `lenis.destroy()`. Не создаётся при reduced motion и `(pointer: coarse)`: там нативный скролл. Якоря `a[href^="#"]` — свой обработчик (опция Lenis `anchors` выключена): `lenis.scrollTo`, затем `history.pushState`; модифицированные клики и неизвестные id отдаются браузеру. Стили `lenis/dist/lenis.css` импортируются в компоненте
- Трекер с Lenis не менялся: он читает `window.scrollY`, Lenis двигает настоящий скролл окна
- **Порог алерта 1500 px/s** (было 2500). Замеры Playwright на прод-сборке, пик тика 100 мс: «чтение» (колесо 100 px каждые 250 мс, 4 с) — 548–667 с Lenis, 1026–1242 без Lenis (нативное плавное колесо Chromium сжимает щелчок в ~100 мс); «рывок» (30 × 120 px) — 2422–4043 с Lenis, 3666–4800 без. Lenis сглаживает рывок примерно до средней скорости ввода, поэтому медленный рывок (Playwright шлёт колесо не каждые 16 мс, а за 1,0–1,5 с на 30 событий) с порогом 2500 давал 2422 и не срабатывал (1 из 11). 1500 — ~2,2× выше чтения с Lenis, ~1,2× выше худшего нативного чтения и ~1,6× ниже самого медленного рывка; ≈ 1,7 экрана в секунду при высоте 900 px

- **OG-картинка**: satori не читает CSS-переменные и woff2 — цвета повторены в файле, шрифты лежат TTF в assets/fonts. Шрифты читаются на уровне модуля: внутри компонента `readFile` при Cache Components делает роут динамическим
- apple-icon генерируется из apple-icon.tsx (статичный apple-icon.png рядом не нужен: конфликт одной конвенции)

- **h1 и LCP**: буквы печати скрыты `color: transparent`, а не opacity — только так Chrome засчитывает h1 в первом кадре (opacity 0 / .001 / .01 не засчитываются)
- **Motion ленивый**: только `m.*` из motion/react-m, не `motion.*`. Элемент, смонтированный до загрузки функций, не анимируется: давать ему `initial={false}` (useMotionLoaded), иначе остаётся скрытым. Imperative animate — из motion/mini
- Lenis грузится динамическим import (на тач не скачивается)
- Движение мыши и скролл не оптимизировались: 0 long tasks, скрипты 0,7 мс на кадр (3,3 при CPU ×4)
- Графики свои, на SVG / canvas, без библиотек

- **Доступность**: графики — role="img" + aria-label через useThrottledLabel; новый график делать так же. Не добавлять aria-live вне Announcer
- Фокус: общий :focus-visible в globals.css (fg, на [data-heat-surface="paper"] — ink). scroll-padding-bottom 260px от sm: фокус не уходит под панель сессии
- axe не считает контраст поверх фоновой сетки (всё в incomplete): проверять с body { background-image: none }

## Известные проблемы / TODO
- При включённом оверлее тепловой карты контраст под самыми горячими ячейками ниже 4.5:1 (до ~2.6 у muted). Оверлей включается кнопкой и ею же выключается
- При деплое (4.4) задать NEXT_PUBLIC_SITE_URL до сборки, иначе og:image укажет на localhost
