import type { ImgHTMLAttributes } from "react";

type Options = ImgHTMLAttributes<HTMLImageElement>;

export function responsiveImage(src: string, hero = false): Options {
  if (typeof window === "undefined") return {};
  const browser = window as Window & { dallasImage?: (src: string, hero: boolean) => Options };
  const options = browser.dallasImage?.(src, hero);
  if (!options?.srcSet) return {};
  return {
    ...options,
    onError: ({ currentTarget }) => {
      // Fall back to the original src if the CMS optimizer is unavailable.
      currentTarget.removeAttribute("srcset");
    },
  };
}
