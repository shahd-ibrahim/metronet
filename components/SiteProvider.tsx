"use client";

import { createContext, useContext } from "react";
import { waLink, type SiteData } from "@/lib/data";

const SiteContext = createContext<SiteData | null>(null);

export function SiteProvider({ data, children }: { data: SiteData; children: React.ReactNode }) {
  return <SiteContext.Provider value={data}>{children}</SiteContext.Provider>;
}

/** بيانات الموقع + دالة لإنشاء رابط واتساب برسالة جاهزة */
export function useSite() {
  const data = useContext(SiteContext);
  if (!data) throw new Error("useSite must be used inside <SiteProvider>");
  const wa = (message?: string) => waLink(data.contact.phoneRaw, message ?? data.contact.whatsappMessage);
  return { ...data, wa };
}
