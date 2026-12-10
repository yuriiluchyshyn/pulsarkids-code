# Читання вголос: мікрофон, розпізнавання, оцінка

Як гра слухає дитину («Читайко», Game Spec & Speech Architecture v1.0). Опис гри — `docs/games/implemented/читайко/`.

## Потік

```
дитина ─▶ VoiceReadLayout ─▶ voiceRecorder (PCM 16 кГц, моно, 16 біт; авто-стоп 1,5 с тиші / 8 с)
        ─▶ POST /api/v1/speech/evaluate-reading (multipart: audio, expected, stage, syllables?, accepted?, lang, childId?)
        ─▶ SpeechController: сесія → дитина → дозвіл mic:on → Stt.recognize (Google Speech-to-Text v1) → Reading.evaluate
        ◀─ { status: CORRECT | PARTIAL_ERROR | RETRY_AUDIO, transcript, segments: [{ text, correct, heard }] }
```

- **Формат запису** — сирий PCM (`LINEAR16`): його вміє записати кожен браузер (iPhone теж; MediaRecorder там дає AAC, якого Google v1 не читає), і Google читає його без перекодування. ~32 КБ на секунду, межа 500 КБ.
- **Розпізнавання** — `speech.googleapis.com/v1/speech:recognize`, мова `uk-UA` / `pl-PL` / `en-US` (`Lang.cloudLocales`), до 3 варіантів, підказка фрази (`speechContexts`, boost 20): очікуваний текст і його прийнятні вимови. Той самий ключ Google Cloud, що й голос (`SpeechService`, адмінка «Голос»); **у проєкті Google Cloud має бути ввімкнено Cloud Speech-to-Text API**. Ціна ≈ $0,016 за хвилину, спроба 2–3 с ≈ $0,0008.
- **Оцінка** — `core/speech/Reading.java`, чиста й покрита тестом `ReadingTest`: нормалізація (регістр, пунктуація, апостроф), буква/звук/склад — точний збіг з текстом чи прийнятною формою; слово — точно або (від 5 літер) одна голосна замість іншої, інакше склади порівнюються на своїх місцях; речення — найдовша спільна послідовність слів, пропущене чи інше слово позначене.
- **Слова дитині** складає гра мовою пакета (`payload.said`), сервер віддає лише результат.

## Приватність (GDPR-K, COPPA)

- Голос дитини — персональні дані: записувати його можна лише з дозволу батьків. Дозвіл — рядок `mic:on` у `treasures` дитини (`MIC_ON`, кабінет → «Дозволи й підказки»), сервер перевіряє його в кожному запиті (`mic_not_allowed`, 403).
- Запис живе лише в пам’яті запиту: іде в Google і відкидається; не пишеться ні в БД, ні у файл, ні в лог (лог `[stt] failed` — лише код і пояснення Google).
- Браузер окремо питає дозвіл на мікрофон; відмова — підказка дорослому дозволити мікрофон у налаштуваннях телефона.

## Помилки

`mic_not_allowed` (403) → вікно «Покличи когось із батьків»; `invalid_audio` (400) — порожній чи задовгий запис; `speech_failed` (502) — Google не відповів або відхилив ключ; `tts_disabled` (404) — ключа немає. На все, крім першого, дитина чує «Не вдалося послухати. Спробуй ще раз трохи згодом!» — не помилка.

## Тест-кейси

`docs/test-cases/games/language_reading.md`, `parents/cabinet.md` (TC-CABINET-012), `api/src/test/…/ReadingTest.java`
