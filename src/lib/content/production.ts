import type { Content } from "./about-us";

export function syncProductionImages(section: string, content: Content): Content {
  if (section !== "other_sections") return content;
  const existing = content.images as Content;
  const images = Object.fromEntries((content.cards as Content[]).map(card => {
    const id = String(card.id);
    return [id, existing?.[id] ?? "/production/mold-park.jpg"];
  }));
  return { ...content, images };
}
