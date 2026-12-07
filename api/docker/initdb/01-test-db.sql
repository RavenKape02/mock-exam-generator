-- Runs once, when the compose Postgres starts with an empty data volume.
-- Creates the database the test suite uses, so tests never touch the dev data.
-- To rerun it: docker compose down -v && docker compose up -d --wait
CREATE DATABASE oplan_test OWNER oplan;
