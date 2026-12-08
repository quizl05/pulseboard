# PROJECT_MAP

> Карта проекта для Claude Code. **Читай этот файл первым** в каждой новой сессии вместо сканирования всего проекта.
> **После каждой задачи обновляй его**: структуру, статус, решения. Пиши коротко.

## Проект
Pulseboard — концепт-лендинг SaaS-аналитики (портфолио morphhr.studio).
Полный план и motion spec: `PLAN.md`.

## Стек
Next.js (App Router) · TypeScript · Tailwind · Chart.js (react-chartjs-2) · GSAP + ScrollTrigger · Motion · Lenis

## Команды
- `npm run dev` — запуск
- `npm run build` — сборка
- `npm run lint` — линт
- `npm run shots` — полностраничные скриншоты 375 / 768 / 1440 в `screenshots/`; `npm run shots -- --live` — 1440, водит мышью по hero 3 с → `hero-live-1440.png`, ждёт 2.5 с → `hero-flat-1440.png`, проходит мышью по всей странице → `attention-live-1440.png`, `funnel-live-1440.png` и `overlay-1440.png` (оверлей включён) (нужен запущенный `npm run dev`; на новой машине сначала `npx playwright install chromium`)

## Структура
<!-- Обновлять при создании / удалении файлов. Одна строка на файл: путь — что делает -->
```
app/
  layout.tsx        — корневой layout, metadata (title/description), шрифты (next/font), globals.css, SessionProvider
  page.tsx          — все 7 секций (Hero → Pricing, статичные на sample) + Footer + SessionPanel
  globals.css       — Tailwind, токены в @theme, базовые стили body (сетка)
  favicon.ico       — стартовый фавикон
components/
  sections/         — секции страницы
    Hero.tsx        — секция signal (серверная): шапка, h1, клиентские островки HeroStatus / VelocityChart / HeroReadings
    Attention.tsx   — секция attention (серверная): текст передаётся в AttentionLive, fallback-полосы
    Funnel.tsx      — секция funnel (серверная): заголовок, «62%», STEPS (sample), FunnelLive
    Alert.tsx       — секция alert (пропсы triggered, peak, history), без номера: правило, заголовок, пик, гистограмма
    Stream.tsx      — секция stream (статичная): текст, счётчик событий, EventFeed
    Report.tsx      — секция report (статичная): заголовок, ReportCard, кнопка Download (без действия)
    Pricing.tsx     — секция pricing, без номера: h2, CTA (data-cta="trial"), TrialNote, PricingRows (секция серверная)
  stream/
    EventFeed.tsx   — таблица событий T+ / EVENT / DETAIL (проп events, новые сверху)
  report/
    ReportCard.tsx  — «бумажная» карточка-отчёт на SAMPLE_REPORT + SAMPLE_VELOCITY
  pricing/
    TrialNote.tsx   — (client) строка под кнопкой, меняется после конверсии
    PricingRows.tsx — 3 тарифа строками (data-tier: bench, lab, observatory)
  funnel/
    FunnelChart.tsx — воронка (пропсы steps, currentIndex): строки с барами + один маркер «◂ YOU», который переезжает
    FunnelLive.tsx  — (client) шаг посетителя из store (useSessionValue), FunnelChart + живая подпись STEP n OF 5
  attention/
    AttentionLive.tsx — (client) LONGEST DWELL, кнопка оверлея (aria-pressed), HeatMap, HeatOverlay
    HeatMap.tsx     — (client) карта: 2 canvas (sample / live, crossfade), полосы секций по реальным высотам
    HeatOverlay.tsx — (client) canvas 24×80 на весь документ (портал в body, pixelated, ×0.45)
  hero/
    VelocityChart.tsx — (client) график скорости курсора: сетка/оси в DOM+SVG, линия на canvas (usePulseTrace), NOW, подсказка A2
    HeroStatus.tsx  — (client) «● SAMPLE · MOVE TO GO LIVE» → «● LIVE»
    HeroReadings.tsx — (client) CURSOR X / Y / PEAK: sample до isLive, потом из store
  session/
    SessionPanel.tsx — (client) фиксированная панель «YOUR SESSION»: время, px, клики, conversion
  dashboard/        — части дашборда (KpiCard, LineChart, EventFeed, ...)
  layout/
    Footer.tsx      — футер: border-top fg, моно 12px muted, пометка о концепте
  ui/               — кнопки, бейджи, карточки
    Section.tsx     — <section id data-section>, px clamp(20px,5.5vw,80px), border-top line (noBorder для первой)
    SectionHeading.tsx — общий h2 секций
    SectionLabel.tsx — моно-подпись 12px muted «02 / ATTENTION»
scripts/
  screenshot.mjs    — Playwright-скриншоты для `npm run shots`
hooks/              — анимационные и утилитарные хуки
  useHeatCanvas.ts  — рисует heat на canvas: sample или live из store, ≤ 2 раз/с, только когда виден
  useSectionBands.ts — реальные позиции секций в долях высоты документа (ResizeObserver на body)
  usePulseTrace.ts  — A1: canvas-линия пульса (rAF, интерполяция между тиками, свечение, след, голова)
lib/
  chart/
    heat.ts         — drawHeat: сетка 24×80 в буфер canvas, края по целым пикселям
    color.ts        — cssColorToRgb: CSS-цвет → "r, g, b" для canvas
    trace.ts        — toY / toPolylinePoints: общая геометрия SVG-линий (VelocityChart, ReportCard)
  session/
    store.ts        — внешнее хранилище сессии (subscribe/getSnapshot/setState), типы, константы тика/лимитов, хуки useSession() и useSessionValue(select)
    tracker.ts      — startTracking/stopTracking/markConverted: слушатели DOM, тик 100 мс пишет в store
    SessionProvider.tsx — клиентский компонент, запускает трекер в useEffect
    constants.ts    — VELOCITY_HISTORY_SIZE (120), HEAT_COLS/HEAT_ROWS, SECTION_ORDER; без React: можно импортировать в серверные компоненты
    sample.ts       — SAMPLE_VELOCITY (120 значений: 4 всплеска + рябь) , SAMPLE_HEAT (ромбы вокруг 9 центров), SAMPLE_SCROLL_HIST (40) / SAMPLE_SCROLL_PEAK, SAMPLE_EVENTS (10), SAMPLE_REPORT, детерминированные, до выхода в live
  mock-data.ts      — генераторы фейковых данных
  chart-config.ts   — общие настройки Chart.js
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
- Текущий этап: 2.5 (этапы 0, 1 и 2.1–2.4 готовы)
- Последнее изменение: 2.4. Живая воронка: maxSectionIndex в store, шаг посетителя, маркер переезжает. Проверено в браузере (шаги 1→2→3→5) и `shots -- --live`.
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
- Ранее (0.1): создан проект через create-next-app (Next 16.5.1, React 19.3, App Router, TS, Tailwind 4.3, ESLint, без `src/`, алиас `@/*`). Установлены chart.js 4.6, react-chartjs-2 6.0, gsap 3.15, motion 15.0, lenis 1.3.

## Решения и договорённости
<!-- Почему сделано так, а не иначе. Чтобы не переделывать. -->
- После каждого этапа отмечать его пункт в `PLAN.md` (`- [x]`)
- Данные только фейковые, на клиенте
- Анимации: только transform/opacity, всё уважает prefers-reduced-motion
- Каждая анимация в своём хуке, чтобы её можно было отключить отдельно
- Сессия: без сети и localStorage. Слушатели (passive) пишут только в переменные модуля `tracker.ts`; в store пишет только `tick()` раз в 100 мс (исключение: `markConverted`). Снапшот иммутабельный, `heat` копируется только на тиках, где добавлялось тепло
- Секции страницы помечаются `data-section="id"`; текущая секция — та, что пересекает середину вьюпорта
- `velocityHistory` хранит скорость **курсора** (для линии пульса); скорость скролла есть только текущая + пик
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
- Hero серверный, живые части — клиентские островки. На сервере и до `isLive` показывается SAMPLE_VELOCITY; SVG-polyline остаётся как SSR/no-JS fallback и прячется (display:none), как только canvas нарисовал первый кадр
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
- Alert рисует свои border-top/bottom (через `noBorder` у Section, чтобы цвета не конфликтовали); поэтому у следующей секции (`Stream.tsx`) тоже `noBorder`, иначе линия двойная
- Тач: `pointerdown` с pointerType ≠ mouse засчитывается как движение курсора

## Известные проблемы / TODO
- Трекер не пишет события `hover` (тип есть, есть только в SAMPLE_EVENTS): добавить при подключении живых данных
- Тексты деталей в SAMPLE_EVENTS («reached section · x», «first movement recorded») отличаются от tracker.ts («entered section x», «first movement»): согласовать там же
