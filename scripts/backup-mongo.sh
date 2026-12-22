#!/bin/sh
# Back up MongoDB (gzipped archive). Retention: 14 days.
# Run inside the app container (mongodb-tools is installed in the image):
#   sh scripts/backup-mongo.sh
# Env: MONGODB_URI (preferred), or MONGO_HOST/MONGO_USER/MONGO_PASSWORD/MONGO_DB,
#      BACKUP_DIR (default /backups/mongo), BACKUP_REMOTE (optional copy target)
set -eu

BACKUP_DIR="${BACKUP_DIR:-/backups/mongo}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
DATE="$(date +%F)"
OUT="$BACKUP_DIR/mongo-$DATE.archive.gz"

MONGO_DB="${MONGO_DB:-overseas-property}"
if [ -z "${MONGODB_URI:-}" ]; then
  MONGO_HOST="${MONGO_HOST:-mongo}"
  MONGODB_URI="mongodb://${MONGO_USER:-overseas}:${MONGO_PASSWORD:?set MONGO_PASSWORD}@${MONGO_HOST}:27017/${MONGO_DB}?authSource=admin"
fi

mkdir -p "$BACKUP_DIR"
echo "[backup-mongo] -> $OUT"
mongodump --uri "$MONGODB_URI" --archive="$OUT" --gzip

# Optional off-VPS copy (strongly recommended — a VPS volume is not a backup).
if [ -n "${BACKUP_REMOTE:-}" ]; then
  case "$BACKUP_REMOTE" in
    *@*:*)
      echo "[backup-mongo] copying to $BACKUP_REMOTE"
      scp "$OUT" "$BACKUP_REMOTE/mongo-$DATE.archive.gz"
      ;;
    *)
      mkdir -p "$BACKUP_REMOTE"
      cp "$OUT" "$BACKUP_REMOTE/mongo-$DATE.archive.gz"
      ;;
  esac
fi

find "$BACKUP_DIR" -name 'mongo-*.archive.gz' -mtime +"$RETENTION_DAYS" -delete || true
echo "[backup-mongo] done: $OUT"
