#!/bin/sh
# Restore MongoDB from a backup archive.
# Usage:
#   sh scripts/restore-mongo.sh /backups/mongo/mongo-YYYY-MM-DD.archive.gz
# By default this restores WITHOUT --drop (existing collections are kept and
# may error on conflict). Set CONFIRM_DROP=1 to drop existing collections first.
set -eu

SRC="${1:?usage: restore-mongo.sh <mongo-backup.archive.gz>}"
[ -f "$SRC" ] || { echo "error: backup not found: $SRC" >&2; exit 1; }

MONGO_DB="${MONGO_DB:-overseas-property}"
if [ -z "${MONGODB_URI:-}" ]; then
  MONGO_HOST="${MONGO_HOST:-mongo}"
  MONGODB_URI="mongodb://${MONGO_USER:-overseas}:${MONGO_PASSWORD:?set MONGO_PASSWORD}@${MONGO_HOST}:27017/${MONGO_DB}?authSource=admin"
fi

echo "[restore-mongo] $SRC -> db $MONGO_DB"
if [ "${CONFIRM_DROP:-}" = "1" ]; then
  echo "[restore-mongo] CONFIRM_DROP=1 — existing collections will be dropped."
  mongorestore --uri "$MONGODB_URI" --archive="$SRC" --gzip --drop
else
  mongorestore --uri "$MONGODB_URI" --archive="$SRC" --gzip
fi
echo "[restore-mongo] done."
