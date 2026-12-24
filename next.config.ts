import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ให้ build ออกมาเป็น server ขนาดเล็กที่ .next/standalone สำหรับใส่ใน Docker image
  output: "standalone",
};

export default nextConfig;
