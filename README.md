# ✈️ Telebot — зворотний зв’язок із сайту в Telegram

> Навчальний проєкт Alex Lessons · Олександр Загоруйко  
> Від HTML-форми до справжнього повідомлення в Telegram — без ШІ, бази даних і webhook.

[![Demo](https://img.shields.io/badge/Демо-Vercel-087db8)](https://telezhka.vercel.app/)
[![Telegram](https://img.shields.io/badge/Telegram-Bot-26A5E4?logo=telegram&logoColor=white)](https://t.me/sunmeatfeedback_bot)

**[🌐 Готовий сайт](https://telezhka.vercel.app/)** · **[📚 Покрокова лабораторія зі скриншотами](https://alex-lessons.me/labs/telegram-bot-workshop.html)** · **[🤖 Бот викладача](https://t.me/sunmeatfeedback_bot)**

Це демонстрація викладача. Для власної роботи створи свого бота та використовуй власний Chat ID. Не надсилай тестові заявки викладачу без домовленості.

## Що вміє проєкт

- Адаптивна форма: ім’я, контакт (email або Telegram), повідомлення.
- Серверна функція Vercel перевіряє дані та викликає Telegram Bot API.
- Власник отримує заявку у приватному чаті зі своїм ботом.
- Браузер отримує статус успіху лише після підтвердження Telegram API.
- Токен і адреса отримувача залишаються на сервері.

## Як це працює

~~~mermaid
flowchart LR
    A["Відвідувач сайту"] --> B["HTML-форма"]
    B -->|"POST /api/feedback"| C["Vercel Function"]
    C -->|"sendMessage"| D["Telegram Bot API"]
    D --> E["Приватний чат власника з ботом"]
~~~

Технології: HTML5, CSS3, JavaScript (ES modules), Node.js у Vercel Functions, Telegram Bot API. React, платний API, база даних та ШІ не потрібні. Налаштування можна виконати через браузер і стандартний термінал.

## 🚀 Покрокове налаштування

### 1. Створи власного бота

Відкрий [@BotFather](https://t.me/BotFather), натисни Start, надішли команду /newbot, введи назву та унікальний username із суфіксом bot. Скопіюй токен і зберігай його приватно.

### 2. Напиши своєму боту

Перейди за посиланням, яке видав BotFather. Натисни Start і надішли звичайне текстове повідомлення **Привіт**. Не надсилай лише стікер, фотографію чи реакцію. Бот може не відповісти — це нормально.

### 3. Дізнайся свій Chat ID

Відкрий PowerShell у Windows або Terminal на Mac. Встав відповідну команду, натисни Enter, введи токен (він не відображається), натисни Enter ще раз.

**Windows (PowerShell 5.1 / 7):**

~~~powershell
$t=[System.Net.NetworkCredential]::new("",(Read-Host "Bot token" -AsSecureString)).Password; try { (Invoke-RestMethod "https://api.telegram.org/bot$t/getUpdates").result | Where-Object { $_.message.chat.type -eq 'private' -and $_.message.text } | ForEach-Object { $_.message.chat } | Format-Table id,first_name,username,type } catch { Write-Host "Telegram API error. Check token." } finally { Remove-Variable t -ErrorAction SilentlyContinue }
~~~

Знайди свій рядок і скопіюй число зі стовпця id.

**macOS (стандартний Terminal, zsh):**

~~~zsh
read -rs 'token?Bot token: '; echo; printf 'url = "https://api.telegram.org/bot%s/getUpdates"\n' "$token" | curl -sS -K -; unset token
~~~

У JSON знайди своє ім’я або username, тип private і число в message.chat.id. Не копіюй update_id, message_id чи ID чужого чату. Якщо результат порожній, напиши ще одне текстове повідомлення. Для getUpdates використовуй нового бота без активного webhook або іншого процесу, що забирає події.

### 4. Підключи сайт до Vercel

Якщо хочеш запустити саме цей приклад, натисни Fork у GitHub, відкрий [Vercel → New Project](https://vercel.com/new) та імпортуй свій fork. Налаштування вже описані у vercel.json: Framework Preset — Other, Output Directory — public, Build Command — npm test.

Якщо вже маєш власний сайт, не створюй інший: додай форму та серверну функцію до наявного проєкту за [інструкцією лабораторії](https://alex-lessons.me/labs/telegram-bot-workshop.html).

### 5. Додай дві змінні середовища

У своєму проєкті Vercel відкрий Settings → Environment Variables → Add. Обери Production, введи назву та значення кожної змінної, збережи.

| Назва | Значення | Для чого |
| --- | --- | --- |
| TELEGRAM_BOT_TOKEN | Токен від BotFather | Який бот надсилає повідомлення |
| TELEGRAM_CHAT_ID | Числовий ID твого приватного чату | Куди надіслати повідомлення |

Не додавай префікси VITE_ чи NEXT_PUBLIC_. Зберігай токен як Sensitive, якщо доступно. Ніколи не вставляй справжні значення у код, README, промпти або скриншоти.

### 6. Redeploy і перевірка

У вкладці Deployments вибери останній deployment → меню з трьома крапками → Redeploy. Після успішного розгортання відкрий свій сайт, заповни форму і натисни «Надіслати». Перевір приватний чат зі своїм ботом.

Очікуваний результат (вигадані дані):

~~~
📩 Нове повідомлення із сайту Telebot
Ім’я: Студент
Контакт: @example

Повідомлення:
Привіт! Перевіряю форму.
~~~

## 🔐 Чи потрібен TELEGRAM_WEBHOOK_SECRET?

**Для цього проєкту — ні.** Сайт лише надсилає повідомлення через sendMessage. Якщо бот має відповідати на /start, обробляти команди чи натискання кнопок, Telegram повинен доставляти вхідні події на HTTPS endpoint твого сайту.

Для webhook створи окремий випадковий секрет (не токен бота). Telegram надсилатиме його в заголовку X-Telegram-Bot-Api-Secret-Token; сервер має перевіряти його перед обробкою події. Це допомагає відхиляти підроблені запити.

Windows (PowerShell):

~~~powershell
$b=New-Object byte[] 32; $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create(); try {$rng.GetBytes($b); [BitConverter]::ToString($b).Replace('-','').ToLowerInvariant()} finally {$rng.Dispose()}
~~~

macOS (Terminal):

~~~bash
openssl rand -hex 32
~~~

Обидві команди створюють 64 hex-символи з 32 криптографічно випадкових байтів. Для інтерактивного бота збережи значення як TELEGRAM_WEBHOOK_SECRET у Vercel, виконай redeploy та передай те саме значення в параметрі secret_token під час setWebhook. Реалізуй перевірку заголовка на сервері. Саме створення змінної не реєструє webhook. У цьому репозиторії webhook endpoint не реалізований.

## Структура репозиторію

| Шлях | Призначення |
| --- | --- |
| public/index.html | Сторінка з формою |
| public/style.css | Оформлення |
| public/app.js | Відправлення форми та стани UI |
| api/feedback.js | Валідація та виклик Telegram API |
| tests/ | Автоматизовані тести |
| scripts/chat-id.mjs | Допоміжний скрипт автора (прив’язаний до username sunmeat; студентам використовувати команди вище) |
| .env.example | Приклад назв змінних без секретів |
| vercel.json | Налаштування збірки та HTTP-заголовків |

## Захист і обмеження

Сервер перевіряє метод, origin (якщо наданий), JSON, honeypot, довжину полів і фіксований Chat ID. Діє ліміт 5 запитів за 10 хвилин на IP у пам’яті інстансу та таймаут Telegram 8 секунд. Це навчальний best-effort захист, не глобальний ліміт serverless. Для production додай розподілений rate limit або Vercel Firewall і за потреби CAPTCHA. Не надсилай конфіденційні дані: заявка передається Telegram, хоча окрема БД не використовується. У разі витоку токена негайно відклич його через BotFather і онови Vercel.

## Якщо щось не працює

| Симптом | Що перевірити |
| --- | --- |
| getUpdates повертає порожній result | Напиши новому боту «Привіт», перевір, чи інший процес не забирає події |
| Telegram повертає 401 | Токен неправильний або відкликаний |
| Telegram повертає 409 при getUpdates | Активний webhook або інший polling-процес |
| Форма не налаштована | Назви й значення двох змінних, Production та Redeploy |
| Повідомлення не надійшло | Власний Chat ID, Start у чаті, доступність Telegram |
| Форма повертає 429 | Зачекай до завершення 10-хвилинного вікна |

## Для розробників

За потреби клонуй репозиторій і виконай npm test з актуальною Node.js LTS. Тести використовують підставний Telegram API та не надсилають реальних повідомлень. Для базового практикуму локальне встановлення не потрібне.

## Корисні посилання

- [Telegram Bot API](https://core.telegram.org/bots/api)
- [sendMessage](https://core.telegram.org/bots/api#sendmessage)
- [getUpdates](https://core.telegram.org/bots/api#getupdates)
- [setWebhook](https://core.telegram.org/bots/api#setwebhook)
- [Vercel Environment Variables](https://vercel.com/docs/environment-variables)
- [Alex Lessons — Telegram Bot Workshop](https://alex-lessons.me/labs/telegram-bot-workshop.html)

---

**Alex Lessons · Олександр Загоруйко · Навчальний приклад**
