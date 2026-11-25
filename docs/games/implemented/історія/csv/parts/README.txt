Частини для перевірки вмісту ігор історії Pulsar Kids. Кожен файл — CSV (UTF-8, кома, лапки) із заголовком.
Колонка row — наскрізний номер рядка у повному файлі (../history_tasks.csv, ../history_facts.csv).
У history_tasks кожне завдання має три рядки: lang = uk, en, pl.

Порядок надсилання:
history_tasks_part01_of19.txt — рядки 1–198
history_tasks_part02_of19.txt — рядки 199–396
history_tasks_part03_of19.txt — рядки 397–594
history_tasks_part04_of19.txt — рядки 595–792
history_tasks_part05_of19.txt — рядки 793–990
history_tasks_part06_of19.txt — рядки 991–1188
history_tasks_part07_of19.txt — рядки 1189–1386
history_tasks_part08_of19.txt — рядки 1387–1584
history_tasks_part09_of19.txt — рядки 1585–1782
history_tasks_part10_of19.txt — рядки 1783–1980
history_tasks_part11_of19.txt — рядки 1981–2178
history_tasks_part12_of19.txt — рядки 2179–2376
history_tasks_part13_of19.txt — рядки 2377–2574
history_tasks_part14_of19.txt — рядки 2575–2772
history_tasks_part15_of19.txt — рядки 2773–2970
history_tasks_part16_of19.txt — рядки 2971–3168
history_tasks_part17_of19.txt — рядки 3169–3366
history_tasks_part18_of19.txt — рядки 3367–3564
history_tasks_part19_of19.txt — рядки 3565–3675
history_facts_part01_of02.txt — рядки 1–170
history_facts_part02_of02.txt — рядки 171–340

Запит до кожної частини:
Це частина N з M. Перевір кожен рядок цієї частини, нічого не пропускаючи: чи правильні факти (роки, хто що зробив,
докази, підказки), чи правильна відповідь і чи немає серед інших варіантів ще однієї правильної, чи збігаються
за змістом переклади uk/en/pl, чи текст зрозумілий дитині 6–10 років. Поверни таблицю лише з проблемними рядками:
row, task_id або id, колонка, що не так, як виправити, джерело. В останньому рядку напиши: «Перевірено рядки X–Y,
проблем: K» — X і Y мають збігатися з першим і останнім row цієї частини.
