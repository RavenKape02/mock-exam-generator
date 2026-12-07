"""The offline bank loader (console script ``oplan-load``).

It reads the question bank from ``BANK_DIR`` (outside this public repo),
checks it, and upserts it into whatever database ``DATABASE_URL`` points to.
"""
