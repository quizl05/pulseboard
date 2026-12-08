const TIERS = [
  { id: "bench", name: "Bench", description: "10k events a month · 1 site · 7-day history", price: 0 },
  { id: "lab", name: "Lab", description: "1M events a month · heatmaps, funnels, alerts", price: 29 },
  {
    id: "observatory",
    name: "Observatory",
    description: "20M events a month · raw export, SSO, 2-year history",
    price: 149,
  },
];

export function PricingRows() {
  return (
    <div className="flex flex-col border-b border-line">
      {TIERS.map(({ id, name, description, price }) => (
        <div
          key={id}
          data-tier={id}
          data-track-hover={`pricing · ${name}`}
          className="flex min-h-[104px] flex-wrap items-center gap-6 border-t border-line py-4 transition-colors duration-150 hover:bg-fg/4 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-2"
        >
          <h3 className="w-[200px] text-[26px] font-medium max-sm:w-auto">{name}</h3>
          <p className="flex-[1_1_240px] text-body max-sm:col-span-2 max-sm:row-start-2">{description}</p>
          <p className="font-mono max-sm:col-start-2 max-sm:row-start-1">
            <span className="text-[40px] font-light tabular-nums">${price}</span>
            {price > 0 && <span className="text-sm text-muted">/mo</span>}
          </p>
        </div>
      ))}
    </div>
  );
}
