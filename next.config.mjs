/** @type {import('next').NextConfig} */
const isStandalone = process.env.BUILD_STANDALONE === "1";

const nextConfig = {
  ...(isStandalone ? { output: "standalone" } : {}),
  reactStrictMode: true,
  poweredByHeader: false,
  // ضمان تضمين ملف البيانات (data/site-data.json) عند النشر
  outputFileTracingIncludes: {
    "/**": ["./data/**/*"],
  },
  outputFileTracingExcludes: {
    "/**": ["./dist-local/**/*", "./scripts/**/*"],
    "next-server": ["./dist-local/**/*", "./scripts/**/*"],
  },
};

export default nextConfig;
