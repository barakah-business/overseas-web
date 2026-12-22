#!/bin/sh
# Back up CMS media (local volume) to a dated tarball. Retention: 14 days.
# Run inside the app container (Coolify scheduled task):
#   sh scripts/backup-media.sh
# Env: MEDIA_DIR (default /app/media), BACKUP_DIR (default /backups/media),
#      BACKUP_REMOTE (optional: local path or scp target user@host:/path)
set -eu

MEDIA_DIR="${MEDIA_DIR:-/app/media}"
BACKUP_DIR="${BACKUP_DIR:-/backups/media}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
DATE="$(date +%F)"
OUT="$BACKUP_DIR/media-$DATE.tar.gz"

mkdir -p "$BACKUP_DIR"
echo "[backup-media] $MEDIA_DIR -> $OUT"
tar czf "$OUT" -C "$MEDIA_DIR" .

# Optional off-VPS copy (strongly recommended — a VPS volume is not a backup).
if [ -n "${BACKUP_REMOTE:-}" ]; then
  case "$BACKUP_REMOTE" in
    *@*:*)
      echo "[backup-media] copying to $BACKUP_REMOTE"
      scp "$OUT" "$BACKUP_REMOTE/media-$DATE.tar.gz"
      ;;
    *)
      mkdir -p "$BACKUP_REMOTE"
      cp "$OUT" "$BACKUP_REMOTE/media-$DATE.tar.gz"
      ;;
  esac
fi

# Retention: delete local archives older than RETENTION_DAYS.
find "$BACKUP_DIR" -name 'media-*.tar.gz' -mtime +"$RETENTION_DAYS" -delete || true
echo "[backup-media] done: $OUT"
