# The Last of Guss

Браузерная игра, где игроки соревнуются кто быстрее натапает по виртуальному гусю.

```bash
# 1. Запусти PostgreSQL через Docker
docker-compose up -d

# 2. Установи зависимости и настрой БД
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
cd ..

cd frontend
npm install
cd ..

# 3. Запусти (в двух терминалах)
# Терминал 1:
cd backend && npm run dev

# Терминал 2:
cd frontend && npm run dev
```

Открой **http://localhost:5173**

## Без Docker (если PostgreSQL уже установлен)

```bash
# Создай БД
createdb last_of_guss

# Отредактируй backend/.env - укажи свой DATABASE_URL
```

## Конфигурация

Переменные окружения (backend/.env):

```env
DATABASE_URL="postgresql://user:password@localhost:5432/last_of_guss"
JWT_SECRET="your-secret-key-min-16-chars"
ROUND_DURATION=60      # длительность раунда в секундах
COOLDOWN_DURATION=30   # cooldown перед раундом в секундах
PORT=3000
```

## API Endpoints

| Method | Endpoint | Описание | Доступ |
|--------|----------|----------|--------|
| POST | /api/auth/login | Логин/регистрация | Все |
| POST | /api/auth/logout | Выход | Все |
| GET | /api/auth/me | Текущий пользователь | Auth |
| GET | /api/rounds | Список раундов | Auth |
| POST | /api/rounds | Создать раунд | Admin |
| GET | /api/rounds/:id | Детали раунда | Auth |
| POST | /api/rounds/:id/tap | Тап по гусю | Auth |

## Роли пользователей

- **admin** - может создавать раунды (username = "admin")
- **survivor** - обычный игрок
- **nikita** - тапы не учитываются в статистике (username = "Никита" или "nikita")

## Правила игры

- 1 тап = 1 очко
- Каждый 11-й тап = 10 очков (11, 22, 33...)
- Тапать можно только в активном раунде

## Архитектура

Решение поддерживает горизонтальное масштабирование:
- Stateless бэкенд (состояние в PostgreSQL)
- JWT токены в cookie
- Транзакции с Serializable isolation для race conditions
- Row-level locking при тапах
```
