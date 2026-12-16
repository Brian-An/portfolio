import type { MetadataRoute } from "next";
import { siteUrl } from "@/constants/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/photography", "/projects"].map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
