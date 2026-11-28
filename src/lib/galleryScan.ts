import fs from "node:fs";
import path from "node:path";
import {
  categoryFolders,
  categoryLabels,
  categoryOrder,
  parks,
  type GalleryItem,
} from "@/data/gallery";

const ROOT = path.join(process.cwd(), "public", "images", "gallery");
const IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i;

/* list a folder; gives [] if it does not exist */
const list = (dir: string) => {
  try {
    return fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
};

/* "10-leopard-on-rock.jpg" -> "Leopard on rock"; "3.jpg" -> "Yala wildlife photo 3" */
function altFrom(file: string, park: string, section: string) {
  const base = file.replace(/\.[^.]+$/, "");
  const words = base.replace(/^\d+[\s_-]+/, "").replace(/[-_]+/g, " ").trim();
  if (!words || /^\d+$/.test(words))
    return `${park} ${section.toLowerCase()} photo ${/\d+/.exec(base)?.[0] ?? ""}`.trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/* reads public/images/gallery/<park>/<section>/ (and an "images" folder inside it).
   An empty or missing folder gives nothing, so it never shows on the live site. */
export function getGalleryItems(): GalleryItem[] {
  const parkDirs = list(ROOT).filter((d) => d.isDirectory());
  const items: GalleryItem[] = [];

  for (const park of parks) {
    const parkDir = parkDirs.find((d) => d.name.toLowerCase() === park.slug);
    if (!parkDir) continue;
    const sectionDirs = list(path.join(ROOT, parkDir.name)).filter((d) =>
      d.isDirectory(),
    );

    for (const category of categoryOrder) {
      const sectionDir = sectionDirs.find((d) =>
        categoryFolders[category].includes(d.name.toLowerCase()),
      );
      if (!sectionDir) continue;

      const sectionPath = path.join(ROOT, parkDir.name, sectionDir.name);
      const nested = list(sectionPath).find(
        (d) => d.isDirectory() && d.name.toLowerCase() === "images",
      );
      const folders = [
        { rel: sectionDir.name, abs: sectionPath },
        ...(nested
          ? [
              {
                rel: `${sectionDir.name}/${nested.name}`,
                abs: path.join(sectionPath, nested.name),
              },
            ]
          : []),
      ];

      folders
        .flatMap(({ rel, abs }) =>
          list(abs)
            .filter((f) => f.isFile() && IMAGE.test(f.name))
            .map((f) => ({ rel, name: f.name })),
        )
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
        .forEach(({ rel, name }) =>
          items.push({
            src: `/images/gallery/${encodeURIComponent(parkDir.name)}/${rel
              .split("/")
              .map(encodeURIComponent)
              .join("/")}/${encodeURIComponent(name)}`,
            alt: altFrom(name, park.name, categoryLabels[category]),
            park: park.slug,
            category,
          }),
        );
    }
  }
  return items;
}
