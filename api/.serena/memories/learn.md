# Learn (services/learn/, routers/learn.py, migrations 0031 and 0032)

- Routes: GET /learn, GET /learn/review, POST /learn/quick-5, POST /learn/sync. Tables: review_items, quick_sets, learn_answers,
  learn_finishes; two columns on users (exam date, buzz). Learn never writes exam tables.
- `ladder.py` 1/3/7 days, 15 a day; `levels.py` last 10 answers; `streak.py` Mon-Sun with one free day; `quick5.py` (`open_sets`:
  today's half-done set per topic goes on uncharged); `home.py` builds GET /learn; `sync.py` accepts repeats.
- Every write path locks the student first (`services/user_lock.py`), exam start and submit too.
- Tests: `tests/learn_factory.py`; `test_learn_integrity.py` proves that Learn changes no exam numbers.
