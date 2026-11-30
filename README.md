# Army March — фронтенд

Клиентская часть сервиса «Оценка расстояния дневного перехода армии». Одностраничное приложение (SPA) на React. Основная сущность — **род войск**: пехота, кавалерия, обоз, артиллерия. Основные характеристики — скорость на равнине (`speedPlain`, км/день) и потребность в питании (`food`, кг/день).

В ЛР6 реализовано взаимодействие с Go-бэкендом через REST API, Axios, Swagger и Redux Toolkit. В ЛР7 добавлены адаптивная вёрстка, PWA, публикация mock-версии на GitHub Pages и локальный HTTPS Reverse Proxy для доступа к серверной части с мобильного устройства.

**GitHub Pages (mock):** [Army March](https://annakoptelova004-rgb.github.io/Web_history_army_RIP_frontend_2026_React/)

## Стек

- Vite 8.3.5, React 19.3.1, TypeScript ~5.9.3
- React-Bootstrap 2.10.10, Bootstrap 5.3.8
- react-router-dom 7.18.5: HashRouter для Pages, BrowserRouter для локальной версии
- Redux Toolkit 2.14.0, react-redux, createAsyncThunk
- Axios, Swagger / OpenAPI, swagger-typescript-api
- vite-plugin-pwa 2.0.0, gh-pages
- Node.js, Express, http-proxy-middleware, mkcert
- ESLint

## Скрипты

| Команда | Назначение |
| --- | --- |
| `npm install` | Установка зависимостей |
| `npm run dev` | Vite dev-сервер HTTP на порту 3000 |
| `npm run build` | Обычная сборка приложения (`base: /`) |
| `npm run build -- --mode pages` | Сборка для GitHub Pages с mock-данными при наличии `.env.pages` |
| `npm run preview -- --mode pages` | Локальный просмотр сборки Pages |
| `npm run deploy` | Сборка Pages и публикация `dist` в ветку `gh-pages` |
| `node ./proxy/server.mjs` | Запуск локального HTTPS Reverse Proxy на порту 8443 |
| `npm run lint` | Проверка кода ESLint |

## Запуск с бэкендом

Запустить PostgreSQL (5432), Redis (6379 при стандартной конфигурации), MinIO (9000, консоль 9001) и Go-бэкенд (8081). В каталоге бэкенда:

```powershell
go run ./cmd/army/main_military_branches.go
```

В каталоге фронтенда:

```powershell
npm install
npm run dev
```

Режим разработки доступен на http://localhost:3000/. Vite перенаправляет `/api` на Go-сервис, а `/media` — на MinIO. Для демонстрации HTTPS используется отдельный Node.js-прокси (см. следующий раздел).

## HTTPS и доступ с телефона

Для установки PWA в локальной сети и регистрации Service Worker требуется защищённый контекст. В проекте локальное HTTPS-соединение обеспечивает Node.js Reverse Proxy (`proxy/server.mjs`). Сертификаты создаются [mkcert](https://github.com/FiloSottile/mkcert).

1. Установить mkcert и выполнить `mkcert -install`. Если утилита скачана в папку `certs`, использовать `.\certs\mkcert.exe -install`.
2. Создать папку `certs`, если её ещё нет. Узнать IPv4 ноутбука с помощью `ipconfig`. Выпустить сертификат, включив актуальный локальный IP. Например, для проверенного подключения через режим модема iPhone:

   ```powershell
   mkcert -key-file certs/server-key.pem -cert-file certs/server.pem localhost 127.0.0.1 192.168.1.14 172.20.10.4
   ```

3. Убедиться, что соответствующий HTTPS origin разрешён в CORS бэкенда (`cmd/army/main_military_branches.go`), например `https://172.20.10.4:8443`. В домашней сети использовался IP `192.168.1.14`, при раздаче интернета с iPhone — `172.20.10.4`. При изменении IP проверить сертификат и список разрешённых origin.
4. Собрать обычную версию и запустить прокси:

   ```powershell
   npm run build
   node ./proxy/server.mjs
   ```

5. При необходимости разрешить входящие подключения к TCP-порту 8443 в брандмауэре Windows только для доверенной сети.
6. Для iPhone установить публичный корневой сертификат `rootCA.pem` из каталога, возвращаемого `mkcert -CAROOT`, при необходимости скопировав его как `rootCA.cer`. В настройках iOS установить профиль и включить доверие: «Основные → Об этом устройстве → Доверие сертификатов». Не передавать `rootCA-key.pem` или `server-key.pem`.
7. Открыть на ноутбуке `https://localhost:8443`, на телефоне — `https://172.20.10.4:8443` (подставить актуальный IP ноутбука). Оба устройства должны иметь возможность взаимодействовать по локальной сети.

Прокси слушает `0.0.0.0:8443`, раздаёт `dist` и поддерживает маршрутизацию SPA. Маршруты:

| Запрос клиента | Целевой сервис |
| --- | --- |
| `/` и маршруты SPA | Статические файлы `dist`, резервный `index.html` |
| `/api` | `http://127.0.0.1:8081` — Go / Gin |
| `/media` | `http://127.0.0.1:9000` — MinIO |

Браузер обращается к одному origin по HTTPS, а прокси передаёт запросы к локальным сервисам по HTTP. Папка `certs/` исключена из Git. В учебной конфигурации JWT хранится в localStorage; закрытые ключи, пароли и токены не публикуются.

## GitHub Pages (только mock)

GitHub Pages размещает статические файлы фронтенда без Go-бэкенда и базы данных.

- В `vite.config.ts` для режима `pages` задан `base: '/Web_history_army_RIP_frontend_2026_React/'`.
- В корне проекта необходим файл `.env.pages` с содержимым `VITE_MOCK_MODE=true`. Этот публичный флаг не является секретом.
- `fetchMilitaryBranches` в mock-режиме возвращает локальную коллекцию с учётом фильтра без запроса к серверу.
- Пути к изображениям и видео из `public/mock_media/` формируются с помощью `import.meta.env.BASE_URL`.
- В mock-версии используется HashRouter, вход, добавление и лайки недоступны.
- Настройки репозитория: Settings → Pages → Deploy from a branch → `gh-pages` → `/ (root)`.

Публикация:

```powershell
npm run deploy
```

После сборки для Pages перед запуском локального HTTPS-прокси необходимо заново выполнить `npm run build`, поскольку оба режима используют каталог `dist`.

## PWA

Настройка выполнена через `vite-plugin-pwa` в `vite.config.ts`:

- `registerType: 'autoUpdate'` — автоматическое обновление Service Worker;
- manifest: имя `Army March`, режим `standalone`, ориентация `any`, чёрный фон и цвет темы;
- иконки `public/pwa/icon-192.png` и `public/pwa/icon-512.png`;
- `id`, `start_url` и `scope` учитывают `base` сборки;
- Workbox предварительно кэширует подходящие файлы сборки (`js`, `css`, `html`, `ico`, `png`, `svg`, `otf`, `mp4`) размером до 10 МиБ на файл; включена очистка устаревших кэшей;
- отдельные правила кэширования ответов `/api` и `/media` не настроены.

На iPhone приложение устанавливается через Safari: «Поделиться → На экран Домой». Mock-версия и локальная версия с API имеют разные origin и устанавливаются отдельно. При отсутствии сети доступны предварительно закэшированные ресурсы; работа с реальным API требует соединения с сервером.

## Адаптивность

Правила находятся в `src/styles/military_branch_styles.css` (блоки ЛР7). Используются CSS Grid, Flexbox, `clamp()`, медиазапросы и `100dvh`.

| Параметр | Значение |
| --- | --- |
| Контейнер `.phone` | `width: 100%`, `max-width: 1200px`, `height: 100dvh` |
| Плитка на экране шире 900 px | `repeat(4, minmax(0, 1fr))`, отступ 25 px |
| Плитка при ширине 481–900 px | `repeat(2, minmax(0, 1fr))`, отступ 20 px |
| Плитка при ширине до 480 px | `1fr`, отступ 20 px |
| Карточка `.troop-card` | ширина 100%, высота `clamp(220px, 28vw, 340px)`; до 900 px — 280 px |
| Отступы страниц | `clamp(16px, 4vw, 40px)`; до 480 px — 20 px |
| Заголовки страниц | `clamp(28px, 5vw, 40px)` |
| Нижняя навигация | высота 70 px, на телефоне 65 px; шрифт `clamp(14px, 2vw, 18px)` |
| Медиа в форме добавления | высота `clamp(120px, 20vw, 240px)`; до 480 px — 120 px |
| Лента | фоновое видео `object-fit: cover`, информационный блок шириной до 650 px |
| Низкие экраны | при высоте до 550 px содержимое ленты выравнивается по началу |

Проверка адаптивности: режим Responsive в DevTools с изменением ширины (например, 390, 768 и более 900 px).

## Страницы

Нижняя навигация: **Лента**, **Добавление**, **Плитка**, **Вход** (после аутентификации — «Выйти»).

### 1. Лента (`/feed`, `/feed/:id`)

- Отображение одного рода войск: фоновое видео, название, описание, скорость и питание.
- При отсутствии медиа используются файлы по умолчанию.
- Кнопка «Следующий» переключает записи по кругу в текущем списке.
- Авторизованный пользователь может поставить или снять лайк. В mock-режиме функция отключена.

### 2. Добавление (`/add`)

Доступно авторизованному пользователю. На первом этапе вводится название, выбираются изображение и видео, создаётся черновик. На втором этапе вводятся описание, скорость на равнине и питание, после чего запись публикуется через REST API. Состояние формы хранится локально через `useState`.

### 3. Плитка (`/tile`)

- Список родов войск в виде адаптивных карточек; клик открывает соответствующую запись в ленте.
- Ползунок скорости: 1–10 км/день. Нажатие «Найти» применяет фильтр.
- В mock-режиме и при фильтрации авторизованной ленты выбираются записи со `speedPlain >= speed`; гостевой запрос к API передаёт параметр `speed`.
- Значение ползунка (`minSpeed`) и применённый фильтр (`selectedSpeed`) хранятся в Redux, поэтому при переходе из плитки в ленту и обратно сохраняются.
- Автор может удалить собственную запись; при пустом списке выводится соответствующее сообщение.

### 4. Вход (`/login`)

Форма логина и пароля. Запрос `POST /api/login` выполняется через Axios, действие `authorizeMilitaryBranch` обновляет Redux. JWT сохраняется в `localStorage` под ключом `military_branch_token` и передаётся Swagger-клиентом в заголовке `Authorization: Bearer ...`. При выходе токен удаляется из localStorage, данные безопасности клиента и Redux очищаются, фильтр сбрасывается. В текущем коде кнопка выхода выполняет клиентский сброс состояния, без отдельного запроса logout.

На GitHub Pages маршруты плитки и ленты имеют вид `/#/tile`, `/#/feed/:id` относительно базового пути репозитория.

## Mock-данные

Коллекция `src/data/military_branches_mock.ts` содержит четыре записи с локальными изображениями и видео. В режиме Pages используется всегда; при ошибке API в локальном режиме предусмотрен резервный просмотр для неавторизованного пользователя. Авторизованному пользователю при ошибке возвращается состояние ошибки.

## Redux Toolkit и REST API

| Slice | Состояние |
| --- | --- |
| `militaryBranches` | список родов войск, `minSpeed`, `selectedSpeed`, `loading`, `error` |
| `militaryBranchUser` | состояние аутентификации, имя пользователя, токен, загрузка и ошибки |

Асинхронные операции реализованы через `createAsyncThunk`: `fetchMilitaryBranches`, `deleteMilitaryBranch`, `toggleMilitaryBranchLike`. При загрузке списка отображается текст загрузки и блокируется кнопка поиска. Авторизация и создание/публикация черновика используют отдельные функции Axios/API.

Типизированные хуки: `useAppDispatch`, `useAppSelector` (`src/store/military_branch_hooks.ts`). Swagger-клиент `src/api/Api.ts` сгенерирован по OpenAPI; экземпляр `militaryBranchSwagger` использует `window.location.origin`, чтобы запросы шли через текущий прокси.

## Структура проекта

| Путь | Назначение |
| --- | --- |
| `src/main.tsx` | Точка входа, подключение Redux Provider |
| `src/App.tsx` | Маршруты, выбор HashRouter / BrowserRouter |
| `src/military_branch_app_layout.tsx` | Общий контейнер, загрузка списка, навигация |
| `src/pages/military_branch_tile.tsx` | Плитка и фильтрация |
| `src/pages/military_branch_lenta.tsx` | Лента и подробная информация |
| `src/pages/military_branch_add.tsx` | Создание и публикация черновика |
| `src/pages/military_branch_login.tsx` | Вход |
| `src/components/` | Карточки, навигация, фильтр, информация в ленте |
| `src/styles/military_branch_styles.css` | Оформление и адаптивные стили |
| `src/types/military_branch.ts` | Тип данных рода войск |
| `src/data/military_branches_mock.ts` | Mock-коллекция |
| `src/data/military_branch_api_mapper.ts` | Преобразование данных API, пути `/media` |
| `src/api/Api.ts` | Сгенерированный Swagger-клиент |
| `src/api/military_branch_swagger.ts` | Экземпляр API-клиента и Bearer JWT |
| `src/api/military_branch_axios.ts` | Конфигурация Axios |
| `src/api/military_branch_auth.ts` | Запрос аутентификации |
| `src/api/military_branch_create.ts` | Создание и публикация |
| `src/slices/` | Redux slices и thunk-операции |
| `src/store/` | Redux store, хуки и действия авторизации |
| `public/defaults/` | Стандартные изображения и видео |
| `public/mock_media/` | Медиа для автономной демонстрации |
| `public/pwa/` | Иконки PWA |
| `vite.config.ts` | Vite, PWA, базовый путь и dev-прокси |
| `proxy/server.mjs` | HTTPS Reverse Proxy |
| `.env.pages` | Флаг mock-режима сборки Pages |
| `certs/` | Локальные сертификаты; не публикуются в Git |
