# Kanban Pro Max

Pane: таск-трекер по макетам из `kanban makets`. Реализуется поэтапно.

Bun · Next.js 16 (App Router) · Feature-Sliced Design · BFF · next-intl · TanStack Query · React Hook Form + Zod · Tailwind CSS 4

## Быстрый старт

Нужен [Bun](https://bun.sh) ≥ 1.4. Bun используется и как пакетный менеджер (`bun.lock`), и как рантайм (`bun --bun next …`).

```bash
bun install
cp .env.example .env.local
bun run dev:mock   # mock API на :4000 + Next.js на :3000
```

Своего бэкенда пока нет: BFF проксирует запросы в mock API ([json-server](https://github.com/typicode/json-server)) по `API_URL`.
Данные генерируются скриптом `mock/seed.ts` в `mock/db.json` (файл в `.gitignore`), даты считаются относительно текущего дня.
Авторизации нет: текущий пользователь берётся из `/session` (Lin Zhao).
`mock/server.ts` запускает json-server и добавляет к нему `POST /demo/reset`: он пересоздаёт `db.json` и ждёт,
пока json-server перечитает файл (кнопка «Сбросить демо-данные» в настройках).

| Скрипт                        | Что делает                                                 |
| ----------------------------- | ---------------------------------------------------------- |
| `bun dev`                     | dev-сервер (mock API нужно запустить отдельно)             |
| `bun run dev:mock`            | mock API + dev-сервер одной командой                       |
| `bun run mock:api`            | только mock API на :4000 (создаёт `db.json`, если его нет) |
| `bun run mock:seed`           | пересоздать `mock/db.json` (mock API подхватит его сам)    |
| `bun run build` / `bun start` | production-сборка и запуск                                 |
| `bun lint`                    | ESLint (правила Next, TanStack Query, границы FSD)         |
| `bun typecheck`               | `next typegen` + `tsc --noEmit`                            |
| `bun format`                  | Prettier                                                   |

## Структура

```
app/                    # Next.js routing — только тонкие реэкспорты из src/
  [locale]/             #   корневой layout (локаль = root param)
pages/README.md         # пустая папка: не даёт Next считать src/pages Pages Router'ом (не удалять)
proxy.ts                # next-intl: определение локали и редиректы (бывший middleware.ts)
messages/{ru,en,uz}.json
mock/seed.ts            # генератор данных mock API
mock/server.ts          # mock API: json-server + POST /demo/reset
src/                    # FSD-слои: app → pages → widgets → features → entities → shared
  app/                  #   providers (тема, next-intl, TanStack Query, ⌘K), shell, root layout, BFF-хендлеры, стили
  pages/                #   home, tasks, calendar, projects, project, insights, team, settings, not-found, error
  widgets/              #   app-sidebar, app-topbar, task-board, task-list, task-drawer, event-drawer, person-drawer,
                        #   project-card
  features/             #   command-palette, notifications-inbox, theme-toggle,
                        #   task-create, task-edit, task-comments, task-filters,
                        #   focus-timer, event-create, event-edit, project-create, project-edit, team-invite,
                        #   appearance, notification-settings, demo-data
  entities/             #   user, project, notification, task, event, focus-session
  shared/
    api/                #   bffFetch (браузер → /api), upstreamFetch и хелперы route handlers (сервер), QueryClient
    config/             #   валидированные server-only env
    i18n/               #   routing, navigation, request config, типы
    lib/                #   cn, даты и часовые пояса, useUrlState, useZodErrorMap (локализация ошибок Zod для RHF),
                        #   createLocalStore (localStorage + useSyncExternalStore), toCsv
    ui/                 #   дизайн-система: Button, Panel, Avatar, Dialog, Popover, DropdownMenu, …
```

Слайсы импортируются только через `index.ts` (или `server.ts` для server-only кода). Это проверяет ESLint.

## BFF: как добавить endpoint

Браузер ходит только в `/api/*`. Route handler обращается к бэкенду через `upstreamFetch`, так что
`API_URL` и `API_TOKEN` остаются на сервере.

```ts
// app/api/<resource>/route.ts
import { parseJsonBody, upstreamFetch, withBffErrorHandling } from "@/shared/api/server";

export const GET = withBffErrorHandling(async (request: Request) => {
  const data = await upstreamFetch("/resource", resourceSchema, { signal: request.signal });
  return Response.json(data);
});
```

На клиенте используйте `queryOptions` с `queryFn: ({ signal }) => bffFetch("/api/resource", schema, { signal })`.
В Server Components делайте prefetch напрямую через `upstreamFetch` под тем же `queryKey`, затем
`<HydrationBoundary state={dehydrate(queryClient)}>`. При включённом `cacheComponents` такой prefetch должен быть внутри `<Suspense>`.

Не вызывайте `useQuery` с тем же ключом выше `HydrationBoundary` (даже с `enabled: false`): пустая запись в кеше
откладывает гидратацию данных до эффекта, и первый клиентский рендер расходится с серверным HTML. Монтируйте такие
компоненты лениво (как результаты поиска в ⌘K).

## Состояние в URL

Фильтры, вид, открытая задача и событие хранятся в query-параметрах (`/tasks?view=list&mine=1&task=<id>`,
`/?event=<id>`, `/projects?status=shipped`, `/calendar?view=week&date=2026-12-14`,
`/calendar?day=2026-12-21`, `/team?team=design&person=<id>`, `/insights?range=90`, `/settings#appearance`),
поэтому переживают перезагрузку и ими можно поделиться. Пишите их через `useUrlState` из `@/shared/lib`:
он использует History API, и Next.js синхронизирует `useSearchParams` без запроса к серверу.

## Таймер фокуса

Состояние таймера (длительность, задача, идущая сессия или перерыв) хранится в `localStorage` и читается через
`useSyncExternalStore`, поэтому оно переживает переходы и перезагрузку и совпадает во всех вкладках. Сервер всегда
рендерит «остановленный» таймер, поэтому часы (`useNow`) монтируются только при активной сессии. Законченная
сессия сохраняется через `POST /api/focus-sessions`. Запрос идемпотентен по времени старта, так что две открытые
вкладки запишут сессию один раз. После сессии автоматически идёт перерыв. Длительности сессии (5–120 мин)
и перерыва (5–30 мин) задаются в Настройки → Фокус.

Сессии принадлежат пользователю: BFF проставляет `userId` текущего пользователя. `GET /api/focus-sessions`
по умолчанию отдаёт только мои сессии, а с `scope=team` — сессии всей команды (Аналитика → Фокус).

## Настройки

- **Уведомления** хранятся на сервере (`GET/PATCH /api/me/notification-settings` → `/notificationSettings/:id`).
  Mock API уведомления не рассылает — сохраняются только сами переключатели.
- **Внешний вид** (фон, акцент, стекло, уменьшение прозрачности) хранится в `localStorage` (`pane:appearance`)
  и применяется data-атрибутами на `<html>`. Inline-скрипт в `<head>` ставит их до первой отрисовки, поэтому
  фон не мигает. Тема (светлая/тёмная/авто) — через `next-themes`. Цвета задаются CSS-переменными в `globals.css`.
- **Данные**: экспорт задач в CSV собирается в браузере, сброс — `POST /api/demo/reset` → mock `/demo/reset`.

## Адаптивность

Брейкпоинты Tailwind по умолчанию, вёрстка mobile-first. Десктопный дизайн из макетов — от `xl` (1280px).

- **Меньше `lg`** (1024px): сайдбар прячется в выезжающее меню (кнопка слева вверху).
- **Меньше `xl`**: верхняя панель занимает свой ряд, а не висит над заголовком; остров фокуса
  переезжает вниз экрана; сетки страниц складываются в одну-две колонки.
- **Телефоны**: колонки доски и неделя календаря листаются вбок, в месяце вместо названий событий —
  точки (список дня ниже), в списке задач скрыты проект и приоритет, у графиков меньше подписей.
- Карточки, ширина которых зависит не от экрана, а от сетки (степперы фокуса, «По проектам»),
  перестраиваются по container queries (`@container`, `@sm:`, `@md:`).

Добавляя новую сетку, задавайте одну колонку явно (`grid-cols-1 xl:grid-cols-…`): без этого колонка
растягивается по самому широкому содержимому и вылезает за экран.

## Формы

```ts
const { register, handleSubmit } = useForm({
  resolver: zodResolver(schema, { error: useZodErrorMap() }), // сообщения из messages/*.json → Validation
});
```

## Локализация

Новая локаль добавляется так: допишите её в `src/shared/i18n/routing.ts` и создайте `messages/<locale>.json`.
Ключи типизированы по `messages/ru.json`. Для навигации используйте `Link`, `useRouter` и прочее из `@/shared/i18n`.

Числа, даты и относительное время для `uz` форматирует FormatJS, а не встроенный `Intl`, причём и на сервере, и в браузере.
Chrome поставляется без узбекских данных ICU и выводит «12,345.6» и «2026 M12 19». Браузеры, где эти данные есть, всё равно расходятся с ICU сервера в деталях.
Любое расхождение ломает гидратацию.

- **Сервер:** полифилл ставит `src/shared/i18n/request.ts`.
- **Браузер:** `IntlLocaleData` подгружает отдельный чанк (около 100 КБ gzip) только на страницах `uz` и до гидратации; ru и en его не скачивают.
- **Локаль без данных в Chrome:** если добавить такую локаль, её нужно подключить так же, в `uzbek-intl.ts`.
