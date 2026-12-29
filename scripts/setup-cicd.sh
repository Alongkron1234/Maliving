#!/usr/bin/env bash
# ให้ GitHub Actions ของ repo นี้ deploy เข้า Google Cloud ได้ โดยไม่ต้องเก็บ key บน GitHub
# รันจากโฟลเดอร์โปรเจกต์ครั้งเดียว:  bash scripts/setup-cicd.sh   (รันซ้ำได้)
set -euo pipefail

PROJECT=maliving
PROJECT_NUMBER=990312595548
REGION=asia-southeast1
REPO=Alongkron1234/Maliving
SA="maliving-deploy@$PROJECT.iam.gserviceaccount.com"
RUNTIME_SA="maliving-run@$PROJECT.iam.gserviceaccount.com"

echo "1/5 เปิด API"
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  --project="$PROJECT"

echo "2/5 สร้างบัญชีสำหรับ deploy"
if ! gcloud iam service-accounts describe "$SA" --project="$PROJECT" >/dev/null 2>&1; then
  gcloud iam service-accounts create maliving-deploy \
    --display-name="Maliving GitHub deploy" --project="$PROJECT"
  sleep 30 # รอให้บัญชีและ API ใหม่พร้อมใช้
fi

echo "3/5 ให้สิทธิ์เท่าที่ต้องใช้"
# อัปโหลด image เข้าคลังนี้คลังเดียว
gcloud artifacts repositories add-iam-policy-binding maliving \
  --location="$REGION" --project="$PROJECT" \
  --member="serviceAccount:$SA" --role=roles/artifactregistry.writer >/dev/null
# อัปเดต Cloud Run (เปลี่ยนสิทธิ์การเข้าถึงเว็บไม่ได้)
gcloud projects add-iam-policy-binding "$PROJECT" \
  --member="serviceAccount:$SA" --role=roles/run.developer --condition=None >/dev/null
# สั่งให้เว็บรันด้วยบัญชี maliving-run ได้
gcloud iam service-accounts add-iam-policy-binding "$RUNTIME_SA" --project="$PROJECT" \
  --member="serviceAccount:$SA" --role=roles/iam.serviceAccountUser >/dev/null

echo "4/5 ตั้ง Workload Identity Federation"
if ! gcloud iam workload-identity-pools describe github --location=global --project="$PROJECT" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools create github --location=global --project="$PROJECT"
fi
if ! gcloud iam workload-identity-pools providers describe maliving-repo \
  --workload-identity-pool=github --location=global --project="$PROJECT" >/dev/null 2>&1; then
  # เงื่อนไข: รับเฉพาะ repo นี้ และเฉพาะ branch main
  gcloud iam workload-identity-pools providers create-oidc maliving-repo \
    --workload-identity-pool=github --location=global --project="$PROJECT" \
    --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
    --attribute-condition="assertion.repository=='$REPO' && assertion.ref=='refs/heads/main'"
fi
gcloud iam service-accounts add-iam-policy-binding "$SA" --project="$PROJECT" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" >/dev/null

echo "5/5 ใส่ค่าเปิดเผยได้ไว้ใน GitHub Variables"
for name in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY; do
  value="$(grep -E "^$name=" .env.local | head -1 | cut -d= -f2- | tr -d '\r')"
  [ -n "$value" ] || { echo "ไม่พบ $name ใน .env.local" >&2; exit 1; }
  gh variable set "$name" --repo "$REPO" --body "$value"
done

echo "เสร็จแล้ว"
