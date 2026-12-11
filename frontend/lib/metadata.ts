import type { Metadata } from "next";

/** Per-page SEO metadata. Next replaces `openGraph` wholesale, so `type` is repeated here. */
export function pageMetadata(opts: {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
}): Metadata {
  return {
    title: opts.title,
    description: opts.description,
    openGraph: {
      type: "website",
      title: opts.ogTitle ?? opts.title,
      description: opts.ogDescription ?? opts.description,
    },
  };
}
