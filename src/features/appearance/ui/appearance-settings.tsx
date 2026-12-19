"use client";

import { Check, Contrast, Droplet, Layers, Moon, Palette, Shield, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useId, useSyncExternalStore } from "react";

import { cn } from "@/shared/lib";
import { SegmentedControl, SettingRow, Switch } from "@/shared/ui";

import { ACCENTS, GLASS_STYLES, WALLPAPERS } from "../model/appearance";
import { appearanceStore, updateAppearance } from "../model/appearance-store";

const THEMES = ["light", "dark", "system"] as const;
type Theme = (typeof THEMES)[number];
const isTheme = (value: string | undefined): value is Theme =>
  THEMES.some((theme) => theme === value);

const subscribeNothing = () => () => {};
/** `false` on the server and during hydration: the theme is only known in the browser. */
const useIsClient = () =>
  useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

/** A wallpaper thumbnail: the wallpaper under a sketch of the app. */
function WallpaperPreview({ wallpaper }: { wallpaper: string }) {
  return (
    <span
      data-wallpaper={wallpaper}
      className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-cover"
    >
      <span className="absolute inset-y-2 left-2 w-[14%] rounded-md bg-white/55" />
      <span className="absolute top-2 right-2 left-[24%] h-[38%] rounded-md bg-white/55" />
      <span className="absolute top-[56%] left-[24%] h-[12%] w-[34%] rounded-full bg-white/55" />
    </span>
  );
}

export function AppearanceSettings() {
  const t = useTranslations("Settings.appearance");
  const appearance = appearanceStore.useValue();
  const { theme, setTheme } = useTheme();
  const isClient = useIsClient();
  const name = useId();

  return (
    <div className="flex flex-col divide-y divide-line">
      <SettingRow
        icon={<Moon />}
        tone="purple"
        title={t("theme.title")}
        description={t("theme.description")}
        control={() => (
          <SegmentedControl
            aria-label={t("theme.title")}
            value={isClient && isTheme(theme) ? theme : "system"}
            onValueChange={setTheme}
            options={[
              {
                value: "light",
                label: t("theme.light"),
                icon: <Sun aria-hidden className="hidden min-[400px]:block" />,
              },
              {
                value: "dark",
                label: t("theme.dark"),
                icon: <Moon aria-hidden className="hidden min-[400px]:block" />,
              },
              {
                value: "system",
                label: t("theme.system"),
                icon: <Contrast aria-hidden className="hidden min-[400px]:block" />,
              },
            ]}
          />
        )}
      />

      <SettingRow
        icon={<Droplet />}
        tone="pink"
        title={t("wallpaper.title")}
        description={t(`wallpaper.names.${appearance.wallpaper}`)}
      >
        <div
          role="radiogroup"
          aria-label={t("wallpaper.title")}
          className="grid grid-cols-3 gap-x-3 gap-y-3 sm:grid-cols-5 sm:gap-x-4 sm:pl-10 xl:max-w-[52rem]"
        >
          {WALLPAPERS.map((wallpaper) => {
            const checked = appearance.wallpaper === wallpaper;
            return (
              <label
                key={wallpaper}
                className="group flex cursor-pointer flex-col items-center gap-1.5"
              >
                <input
                  type="radio"
                  name={`${name}-wallpaper`}
                  value={wallpaper}
                  checked={checked}
                  onChange={() => updateAppearance({ wallpaper })}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "relative w-full rounded-[14px] p-0.5 ring-2 ring-transparent transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent group-hover:ring-line",
                    checked && "ring-accent group-hover:ring-accent",
                  )}
                >
                  <WallpaperPreview wallpaper={wallpaper} />
                  {checked && (
                    <span className="absolute right-2 bottom-2 flex size-5 items-center justify-center rounded-full bg-accent text-accent-fg">
                      <Check aria-hidden className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span
                  className={cn("text-[13px] text-fg-muted", checked && "font-semibold text-fg")}
                >
                  {t(`wallpaper.names.${wallpaper}`)}
                </span>
              </label>
            );
          })}
        </div>
      </SettingRow>

      <SettingRow
        icon={<Palette />}
        tone="orange"
        title={t("accent.title")}
        description={t(`accent.names.${appearance.accent}`)}
      >
        <div
          role="radiogroup"
          aria-label={t("accent.title")}
          className="flex flex-wrap gap-3 sm:pl-10"
        >
          {ACCENTS.map((accent) => {
            const checked = appearance.accent === accent;
            return (
              <label key={accent} className="cursor-pointer" title={t(`accent.names.${accent}`)}>
                <input
                  type="radio"
                  name={`${name}-accent`}
                  value={accent}
                  checked={checked}
                  onChange={() => updateAppearance({ accent })}
                  aria-label={t(`accent.names.${accent}`)}
                  className="peer sr-only"
                />
                <span
                  data-accent={accent}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full p-1 ring-2 ring-transparent transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:ring-line",
                    checked && "ring-accent hover:ring-accent",
                  )}
                >
                  <span className="flex size-full items-center justify-center rounded-full bg-accent text-accent-fg">
                    {checked && <Check aria-hidden className="size-4" strokeWidth={3} />}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </SettingRow>

      <SettingRow
        icon={<Layers />}
        tone="blue"
        title={t("glass.title")}
        description={t("glass.description")}
        control={() => (
          <SegmentedControl
            aria-label={t("glass.title")}
            value={appearance.glass}
            onValueChange={(glass) => updateAppearance({ glass })}
            options={GLASS_STYLES.map((glass) => ({ value: glass, label: t(`glass.${glass}`) }))}
          />
        )}
      />

      <SettingRow
        icon={<Shield />}
        tone="green"
        title={t("reduceTransparency.title")}
        description={t("reduceTransparency.description")}
        control={({ labelId, descriptionId }) => (
          <Switch
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
            checked={appearance.reduceTransparency}
            onCheckedChange={(reduceTransparency) => updateAppearance({ reduceTransparency })}
          />
        )}
      />
    </div>
  );
}
