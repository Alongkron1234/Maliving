#!/usr/bin/env bash
# เช็กว่าเว็บบน Cloud Run ยังเปิดได้ และส่งอีเมลเมื่อล่ม
# รันจากโฟลเดอร์โปรเจกต์:  bash scripts/setup-monitoring.sh   (รันซ้ำได้)
# อีเมลผู้รับ = บัญชี gcloud ที่ login อยู่ (เปลี่ยนได้ด้วย ALERT_EMAIL=...)
set -euo pipefail

PROJECT=maliving
HOST=maliving-990312595548.asia-southeast1.run.app
CHECK_NAME=maliving-web
CHANNEL_NAME=maliving-email
POLICY_NAME=maliving-down
EMAIL="${ALERT_EMAIL:-$(gcloud config get-value account 2>/dev/null)}"

gcloud services enable monitoring.googleapis.com --project="$PROJECT"

# 1. Uptime check: Google ลองเปิด /login ทุก 5 นาทีจากหลายภูมิภาค
find_check() {
  gcloud monitoring uptime list-configs --project="$PROJECT" \
    --filter="displayName=$CHECK_NAME" --format='value(name)'
}
CHECK="$(find_check)"
if [ -z "$CHECK" ]; then
  gcloud monitoring uptime create "$CHECK_NAME" --project="$PROJECT" \
    --resource-type=uptime-url --resource-labels="host=$HOST,project_id=$PROJECT" \
    --protocol=https --path=/login --period=5 --validate-ssl=true
  CHECK="$(find_check)"
fi
CHECK_ID="${CHECK##*/}"

# 2. Notification channel: จะส่งเตือนไปที่ไหน
CHANNEL="$(gcloud beta monitoring channels list --project="$PROJECT" \
  --filter="displayName=$CHANNEL_NAME" --format='value(name)' --quiet)"
if [ -z "$CHANNEL" ]; then
  CHANNEL="$(gcloud beta monitoring channels create --project="$PROJECT" \
    --display-name="$CHANNEL_NAME" --type=email \
    --channel-labels="email_address=$EMAIL" --format='value(name)' --quiet)"
fi

# 3. Alert policy: เงื่อนไขว่าเมื่อไหร่ถึงจะเตือน
if [ -z "$(gcloud monitoring policies list --project="$PROJECT" \
  --filter="displayName=$POLICY_NAME" --format='value(name)')" ]; then
  policy="$(mktemp)"
  cat >"$policy" <<JSON
{
  "displayName": "$POLICY_NAME",
  "combiner": "OR",
  "conditions": [{
    "displayName": "uptime check ล้มเหลว",
    "conditionThreshold": {
      "filter": "metric.type=\"monitoring.googleapis.com/uptime_check/check_passed\" AND resource.type=\"uptime_url\" AND metric.labels.check_id=\"$CHECK_ID\"",
      "aggregations": [{
        "alignmentPeriod": "600s",
        "perSeriesAligner": "ALIGN_NEXT_OLDER",
        "crossSeriesReducer": "REDUCE_COUNT_FALSE",
        "groupByFields": ["resource.label.host"]
      }],
      "comparison": "COMPARISON_GT",
      "thresholdValue": 1,
      "duration": "60s"
    }
  }],
  "notificationChannels": ["$CHANNEL"]
}
JSON
  gcloud monitoring policies create --project="$PROJECT" --policy-from-file="$policy"
  rm -f "$policy"
fi

echo "เสร็จแล้ว: เช็ก https://$HOST/login และเตือนที่ $EMAIL"
