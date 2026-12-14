import type { ProjectLinkInput } from "@hubdigital/shared";

export const maxProjectLinks = 8;

export function repositoryLinkIndex(links: ProjectLinkInput[]) {
  return links.findIndex((link) => link.kind === "repository");
}

function withoutLinkAt<T extends ProjectLinkInput>(links: T[], index: number): T[] {
  const remaining = links.filter((_, position) => position !== index);
  if (!links[index].isPrimary || !remaining.length) return remaining;
  return remaining.map((link, position) =>
    position === 0 ? { ...link, isPrimary: true } : link,
  );
}

export function withoutRepositoryLink(
  links: ProjectLinkInput[],
): ProjectLinkInput[] {
  const index = repositoryLinkIndex(links);
  return index < 0 ? links : withoutLinkAt(links, index);
}

export function withRepositoryLink(
  links: ProjectLinkInput[],
  url: string,
): ProjectLinkInput[] {
  if (links.length >= maxProjectLinks) return links;
  return [
    ...links,
    {
      kind: "repository",
      url,
      label: "",
      isPrimary: links.length === 0,
      referralAttribution: false,
    },
  ];
}

export function withoutBlankRepositoryLinks<T extends ProjectLinkInput>(
  links: T[],
): T[] {
  const blank = links.findIndex(
    (link) => link.kind === "repository" && !link.url.trim(),
  );
  return blank < 0
    ? links
    : withoutBlankRepositoryLinks(withoutLinkAt(links, blank));
}
