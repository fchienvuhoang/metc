"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { PublicCampaignView } from "@/components/public-campaign-view";
import type { PublicCampaignData } from "@/lib/public-campaign";

const balanceFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const tabLabels: Record<string, string> = {
  kt00: "Cúng dường chung", kt01: "Vé máy bay", kt02: "Trai tăng",
  kt03: "Lưu trú, sinh hoạt", kt04: "Tổ chức, vật dụng", kt05: "Tài liệu", kt06: "Vật dụng chư Tăng",
};

export function RetreatCampaignTabs({ campaigns }: { campaigns: PublicCampaignData[] }) {
  const [activeCode, setActiveCode] = useState(campaigns[0]?.code);

  useEffect(() => {
    function readHash() {
      const code = window.location.hash.slice(1);
      if (campaigns.some(campaign => campaign.code === code)) setActiveCode(code);
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [campaigns]);

  function selectTab(code: string) {
    setActiveCode(code);
    window.history.replaceState(null, "", `#${code}`);
  }

  return (
    <div className="min-h-screen bg-[#fff8fb] text-[#4a1838]">
      <header className="mx-auto max-w-6xl px-3 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <BrandLogo className="h-10 w-10 shrink-0 sm:h-12 sm:w-12" priority />
          <div>
            <h1 className="text-base font-bold leading-5 sm:text-xl">Hộ trì các khóa thiền tại Hà Nội</h1>
            <p className="mt-1 text-xs text-[#75606e]">03 khóa tu học · Cuối 2026 – đầu 2027</p>
          </div>
        </div>
        <div role="tablist" aria-label="Các thiện pháp khóa thiền" className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
          {campaigns.map((campaign, index) => (
            <button
              key={campaign.code}
              id={`tab-${campaign.code}`}
              type="button"
              role="tab"
              title={`${campaign.code.toUpperCase()} · ${campaign.name}`}
              aria-label={`${campaign.code.toUpperCase()} · ${campaign.name} · Còn lại ${balanceFormatter.format(campaign.balance)}`}
              aria-selected={activeCode === campaign.code}
              aria-controls={`panel-${campaign.code}`}
              tabIndex={activeCode === campaign.code ? 0 : -1}
              onClick={() => selectTab(campaign.code)}
              onKeyDown={event => {
                let next = index;
                if (event.key === "ArrowRight") next = (index + 1) % campaigns.length;
                else if (event.key === "ArrowLeft") next = (index + campaigns.length - 1) % campaigns.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = campaigns.length - 1;
                else return;
                event.preventDefault();
                selectTab(campaigns[next].code);
                document.getElementById(`tab-${campaigns[next].code}`)?.focus();
              }}
              className="min-w-0 rounded-lg border border-[#edcddb] bg-white px-2 py-2 text-left transition-colors hover:border-[#a3315f] hover:bg-[#fceef4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3315f] aria-selected:border-[#4c173b] aria-selected:bg-[#4c173b] aria-selected:text-white"
            >
              <span className="block text-[10px] font-bold uppercase leading-3 opacity-80">{campaign.code}</span>
              <span className="mt-0.5 block truncate text-[11px] font-medium leading-4 sm:text-xs">{tabLabels[campaign.code] ?? campaign.name}</span>
              <span className="mt-1 block whitespace-nowrap text-xs font-bold leading-4 tabular-nums">{balanceFormatter.format(campaign.balance)}</span>
            </button>
          ))}
        </div>
        <p className="mt-1 text-[10px] text-[#75606e]">Số tiền trên mỗi tab là tịnh tài còn lại.</p>
      </header>
      {campaigns.map(campaign => (
        <section
          key={campaign.code}
          id={`panel-${campaign.code}`}
          role="tabpanel"
          aria-labelledby={`tab-${campaign.code}`}
          hidden={activeCode !== campaign.code}
          tabIndex={0}
          className="border-t border-[#edcddb] pb-8 focus-visible:outline-2 focus-visible:outline-[#a3315f]"
        >
          {activeCode === campaign.code ? <PublicCampaignView key={campaign.code} data={campaign} embedded /> : null}
        </section>
      ))}
    </div>
  );
}
