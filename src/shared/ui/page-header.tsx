import type { ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Optional element before the title, e.g. a back button. */
  leading?: ReactNode;
};

export function PageHeader({ title, subtitle, leading }: PageHeaderProps) {
  return (
    <header className="flex items-start gap-3 sm:gap-4 xl:pr-[34rem]">
      {leading}
      <div className="min-w-0">
        <h1 className="text-[34px] leading-[1.05] font-bold tracking-[-0.04em] text-balance sm:text-[44px] xl:text-[56px] xl:tracking-[-0.045em]">
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 text-[15px] text-fg-muted sm:text-[17px]">{subtitle}</p>}
      </div>
    </header>
  );
}
