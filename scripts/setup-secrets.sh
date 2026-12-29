#!/usr/bin/env bash
# เอา key ลับจาก .env.local ไปเก็บใน Secret Manager และสร้าง Service Account ให้ Cloud Run อ่านได้
# รันจากโฟลเดอร์โปรเจกต์:  bash scripts/setup-secrets.sh
# สคริปต์นี้ไม่พิมพ์ค่า key ออกหน้าจอ รันซ้ำได้
set -euo pipefail

PROJECT=maliving
SA_NAME=maliving-run
SA_EMAIL="$SA_NAME@$PROJECT.iam.gserviceaccount.com"
SECRETS=(SUPABASE_SERVICE_ROLE_KEY GROQ_API_KEY LINE_CHANNEL_ACCESS_TOKEN LINE_CHANNEL_SECRET)

# 1. Service Account = "บัญชีของโปรแกรม" ที่เว็บจะใช้ตอนรัน
if ! gcloud iam service-accounts describe "$SA_EMAIL" --project="$PROJECT" >/dev/null 2>&1; then
  gcloud iam service-accounts create "$SA_NAME" \
    --display-name="Maliving Cloud Run" --project="$PROJECT"
  sleep 15 # รอให้บัญชีใหม่พร้อมใช้
fi

for name in "${SECRETS[@]}"; do
  value="$(grep -E "^$name=" .env.local | head -1 | cut -d= -f2- | tr -d '\r')"
  if [ -z "$value" ]; then
    echo "ไม่พบ $name ใน .env.local" >&2
    exit 1
  fi

  # 2. เก็บค่าใน Secret Manager (ส่งผ่าน stdin จะได้ไม่ติดใน shell history)
  if gcloud secrets describe "$name" --project="$PROJECT" >/dev/null 2>&1; then
    echo "มี $name อยู่แล้ว ข้าม"
  else
    printf '%s' "$value" | gcloud secrets create "$name" \
      --data-file=- --replication-policy=automatic --project="$PROJECT"
  fi

  # 3. ให้สิทธิ์อ่านเฉพาะ secret ตัวนี้ (ให้เท่าที่จำเป็น)
  gcloud secrets add-iam-policy-binding "$name" \
    --member="serviceAccount:$SA_EMAIL" \
    --role="roles/secretmanager.secretAccessor" \
    --project="$PROJECT" >/dev/null
  echo "พร้อม: $name"
done

echo "เสร็จแล้ว"
