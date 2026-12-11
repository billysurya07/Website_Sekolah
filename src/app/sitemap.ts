import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "http://localhost:3000";
  return ["/", "/tentang-kami", "/akademik", "/fasilitas", "/ppdb", "/berita", "/galeri", "/kontak"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));
}
