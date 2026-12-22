#!/bin/sh
# Restore CMS media from a backup tarball into MEDIA_DIR.
# Usage:
#   sh scripts/restore-media.sh /backups/media/media-YYYY-MM-DD.tar.gz
# Refuses to overwrite a non-empty MEDIA_DIR unless FORCE=1.
set -eu

SRC="${1:?usage: restore-media.sh <media-backup.tar.gz>}"
MEDIA_DIR="${MEDIA_DIR:-/app/media}"

[ -f "$SRC" ] || { echo "error: backup not found: $SRC" >&2; exit 1; }
mkdir -p "$MEDIA_DIR"

if [ -n "$(ls -A "$MEDIA_DIR" 2>/dev/null)" ] && [ "${FORCE:-}" != "1" ]; then
  echo "error: $MEDIA_DIR is not empty. Re-run with FORCE=1 to overwrite/merge." >&2
  exit 1
fi

echo "[restore-media] $SRC -> $MEDIA_DIR"
tar xzf "$SRC" -C "$MEDIA_DIR"
echo "[restore-media] done."
