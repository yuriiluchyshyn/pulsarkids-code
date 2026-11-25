Частини для перевірки вмісту ігор історії Pulsar Kids. Кожен файл — CSV (UTF-8, кома, лапки) із заголовком.
Колонка row — наскрізний номер рядка у повному файлі (../history_tasks.csv, ../history_facts.csv).
У history_tasks кожне завдання має три рядки: lang = uk, en, pl.

Порядок надсилання:
history_tasks_part01_of68.txt — рядки 1–198
history_tasks_part02_of68.txt — рядки 199–396
history_tasks_part03_of68.txt — рядки 397–594
history_tasks_part04_of68.txt — рядки 595–792
history_tasks_part05_of68.txt — рядки 793–990
history_tasks_part06_of68.txt — рядки 991–1188
history_tasks_part07_of68.txt — рядки 1189–1386
history_tasks_part08_of68.txt — рядки 1387–1584
history_tasks_part09_of68.txt — рядки 1585–1782
history_tasks_part10_of68.txt — рядки 1783–1980
history_tasks_part11_of68.txt — рядки 1981–2178
history_tasks_part12_of68.txt — рядки 2179–2376
history_tasks_part13_of68.txt — рядки 2377–2574
history_tasks_part14_of68.txt — рядки 2575–2772
history_tasks_part15_of68.txt — рядки 2773–2970
history_tasks_part16_of68.txt — рядки 2971–3168
history_tasks_part17_of68.txt — рядки 3169–3366
history_tasks_part18_of68.txt — рядки 3367–3564
history_tasks_part19_of68.txt — рядки 3565–3762
history_tasks_part20_of68.txt — рядки 3763–3960
history_tasks_part21_of68.txt — рядки 3961–4158
history_tasks_part22_of68.txt — рядки 4159–4356
history_tasks_part23_of68.txt — рядки 4357–4554
history_tasks_part24_of68.txt — рядки 4555–4752
history_tasks_part25_of68.txt — рядки 4753–4950
history_tasks_part26_of68.txt — рядки 4951–5148
history_tasks_part27_of68.txt — рядки 5149–5346
history_tasks_part28_of68.txt — рядки 5347–5544
history_tasks_part29_of68.txt — рядки 5545–5742
history_tasks_part30_of68.txt — рядки 5743–5940
history_tasks_part31_of68.txt — рядки 5941–6138
history_tasks_part32_of68.txt — рядки 6139–6336
history_tasks_part33_of68.txt — рядки 6337–6534
history_tasks_part34_of68.txt — рядки 6535–6732
history_tasks_part35_of68.txt — рядки 6733–6930
history_tasks_part36_of68.txt — рядки 6931–7128
history_tasks_part37_of68.txt — рядки 7129–7326
history_tasks_part38_of68.txt — рядки 7327–7524
history_tasks_part39_of68.txt — рядки 7525–7722
history_tasks_part40_of68.txt — рядки 7723–7920
history_tasks_part41_of68.txt — рядки 7921–8118
history_tasks_part42_of68.txt — рядки 8119–8316
history_tasks_part43_of68.txt — рядки 8317–8514
history_tasks_part44_of68.txt — рядки 8515–8712
history_tasks_part45_of68.txt — рядки 8713–8910
history_tasks_part46_of68.txt — рядки 8911–9108
history_tasks_part47_of68.txt — рядки 9109–9306
history_tasks_part48_of68.txt — рядки 9307–9504
history_tasks_part49_of68.txt — рядки 9505–9702
history_tasks_part50_of68.txt — рядки 9703–9900
history_tasks_part51_of68.txt — рядки 9901–10098
history_tasks_part52_of68.txt — рядки 10099–10296
history_tasks_part53_of68.txt — рядки 10297–10494
history_tasks_part54_of68.txt — рядки 10495–10692
history_tasks_part55_of68.txt — рядки 10693–10890
history_tasks_part56_of68.txt — рядки 10891–11088
history_tasks_part57_of68.txt — рядки 11089–11286
history_tasks_part58_of68.txt — рядки 11287–11484
history_tasks_part59_of68.txt — рядки 11485–11682
history_tasks_part60_of68.txt — рядки 11683–11880
history_tasks_part61_of68.txt — рядки 11881–12078
history_tasks_part62_of68.txt — рядки 12079–12276
history_tasks_part63_of68.txt — рядки 12277–12474
history_tasks_part64_of68.txt — рядки 12475–12672
history_tasks_part65_of68.txt — рядки 12673–12870
history_tasks_part66_of68.txt — рядки 12871–13068
history_tasks_part67_of68.txt — рядки 13069–13266
history_tasks_part68_of68.txt — рядки 13267–13338
history_facts_part01_of04.txt — рядки 1–170
history_facts_part02_of04.txt — рядки 171–340
history_facts_part03_of04.txt — рядки 341–510
history_facts_part04_of04.txt — рядки 511–648

Запит до кожної частини:
Це частина N з M. Перевір кожен рядок цієї частини, нічого не пропускаючи: чи правильні факти (роки, хто що зробив,
докази, підказки), чи правильна відповідь і чи немає серед інших варіантів ще однієї правильної, чи збігаються
за змістом переклади uk/en/pl, чи текст зрозумілий дитині 6–10 років. Поверни таблицю лише з проблемними рядками:
row, task_id або id, колонка, що не так, як виправити, джерело. В останньому рядку напиши: «Перевірено рядки X–Y,
проблем: K» — X і Y мають збігатися з першим і останнім row цієї частини.
