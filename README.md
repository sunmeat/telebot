# Telebot — форма зворотного зв'язку → Telegram

Мінімальний навчальний сайт на HTML/CSS/JS і Vercel Functions. Відвідувач заповнює форму, сервер викликає Telegram Bot API sendMessage, власник отримує повідомлення у приватному чаті зі своїм ботом. ШІ, webhook та база даних для цього прикладу не потрібні. Бот не може писати безпосередньо у чат між двома людьми або використовувати @sunmeat як chat_id приватного користувача.

## Налаштування

1. Відкрий [@BotFather](https://t.me/BotFather), надішли /newbot, введи назву та унікальний username із суфіксом bot. Збережи токен приватно.
2. Увійди в Telegram як @sunmeat, відкрий саме нового бота, натисни Start і напиши йому повідомлення.
3. Встанови Node.js LTS, клонуй репозиторій. У PowerShell виконай:
   ~~~powershell
   git clone https://github.com/sunmeat/telebot.git
   cd telebot
   Copy-Item .env.example .env
   notepad .env
   ~~~
   Заповни тільки TELEGRAM_BOT_TOKEN, збережи файл. Виконай `node --env-file=.env scripts/chat-id.mjs`. Скрипт покаже числовий ID приватного чату лише для username sunmeat. Якщо результату немає, напиши боту ще одне повідомлення і повтори. Використовуй нового бота без webhook.
4. У [Vercel](https://vercel.com/dashboard) імпортуй sunmeat/telebot, якщо проєкт ще не підключено. Framework Preset: Other; Output Directory: public; Build Command: npm test.
5. У Settings → Environment Variables створи TELEGRAM_BOT_TOKEN (токен) та TELEGRAM_CHAT_ID (числовий ID з попереднього кроку). Обери Production, збережи та виконай Redeploy. Не використовуй префікс NEXT_PUBLIC_ або VITE_.
6. Відкрий production URL, заповни форму тестовими даними. Натисни «Надіслати». Перевір приватний чат із новим ботом — там має бути ім'я, контакт і повідомлення.

Токен не передається клієнту. У випадку витоку відклич його в BotFather. Не публікуй .env. Публічна форма має honeypot, обмеження довжини, перевірку origin і локальний ліміт 5 запитів за 10 хвилин на IP (best effort, не глобальний між serverless-інстансами). Для реального публічного сайту додай Vercel Firewall rate limiting або CAPTCHA/стале сховище лімітів. Дані не записуються у БД, але передаються Telegram. Не надсилай конфіденційних даних.

## Тести
`npm test` — тести з підставним Telegram API, без реальних відправлень.
