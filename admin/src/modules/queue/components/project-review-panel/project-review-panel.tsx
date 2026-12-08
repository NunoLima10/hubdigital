import { projectLinkHref, projectLinkKindLabels } from "@hubdigital/shared";
import { ProjectAvatar, UserAvatar } from "@/components/entity-avatar/entity-avatar";
import { ProjectStatusBadge } from "@/components/status-badge/status-badge";
import { relativeTime } from "@/utils/relative-time";
import {
  countryLabels,
  localConnectionLabels,
  helpWantedLabels,
  formatLocation,
  type AdminProject,
} from "@hubdigital/shared";
import {
  Badge,
  Divider,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Typography,
} from "@mantine/core";
import {
  IconCalendar,
  IconClock,
  IconExternalLink,
  IconHeartHandshake,
  IconLanguage,
  IconLink,
  IconMapPin,
  IconMapPins,
  IconUsersGroup,
  IconWorld,
  IconFlag,
} from "@tabler/icons-react";
import { ReactNode } from "react";

// Shown when an uploaded image can't be loaded (e.g. a local database pointing
// at files that only exist in the production bucket).
const IMAGE_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#a3a3a3" fill-opacity="0.14"/><g fill="none" stroke="#a3a3a3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(68 33)"><rect x="1" y="1" width="22" height="22" rx="4"/><circle cx="8" cy="8" r="2"/><path d="M23 16l-6-6L3 23"/></g></svg>'
  );

function Fact({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <Group gap="sm" wrap="nowrap" align="flex-start">
      <ThemeIcon variant="light" color="gray" size="md" radius="md">
        {icon}
      </ThemeIcon>
      <Stack gap={0} miw={0}>
        <Text size="xs" c="dimmed" fw={500}>
          {label}
        </Text>
        <Text size="sm">{children}</Text>
      </Stack>
    </Group>
  );
}

/**
 * Renders a submission the way a visitor would see it. A moderator has to judge
 * what will actually go on the site, so this deliberately shows the banner, the
 * logo and the full description rather than a row of fields.
 */
export function ProjectReviewPanel({ project }: { project: AdminProject }) {
  const facts: { icon: ReactNode; label: string; value: ReactNode }[] = [];

  if (project.languages.length > 0)
    facts.push({
      icon: <IconLanguage size={16} />,
      label: "Línguas",
      value: project.languages.join(", "),
    });
  if (project.teamDescription)
    facts.push({
      icon: <IconUsersGroup size={16} />,
      label: "Equipa",
      value: project.teamDescription,
    });
  if (project.teamMode === "distributed")
    facts.push({
      icon: <IconUsersGroup size={16} />,
      label: "Modo de equipa",
      value: "Equipa distribuída",
    });
  if (project.helpWanted.length > 0)
    facts.push({
      icon: <IconHeartHandshake size={16} />,
      label: "Procura ajuda",
      value: (
        <>
          {project.helpWanted.map((value) => helpWantedLabels[value]).join(", ")}
          {project.helpDescription && (
            <Text span display="block" size="sm" c="dimmed">
              {project.helpDescription}
            </Text>
          )}
        </>
      ),
    });
  if (project.additionalLocations.length > 0)
    facts.push({
      icon: <IconMapPins size={16} />,
      label: "Outras bases",
      value: project.additionalLocations
        .map((location) => formatLocation(location))
        .join(" · "),
    });
  if (project.serviceArea)
    facts.push({
      icon: <IconWorld size={16} />,
      label: "Pode ser usado",
      value:
        project.serviceArea.scope === "worldwide"
          ? "Em todo o mundo"
          : project.serviceArea.countries
              .map((code) => countryLabels[code])
              .join(", "),
    });
  if (project.localConnections.length > 0)
    facts.push({
      icon: <IconFlag size={16} />,
      label: "Ligação a Cabo Verde",
      value: project.localConnections
        .map((code) => localConnectionLabels[code])
        .join(", "),
    });

  const pins = [project.location, ...project.additionalLocations].filter(
    (location) => location?.publicPin
  );

  return (
    <Stack gap="lg">
      {project.youtubeVideoId && (
        <div style={{ aspectRatio: "16 / 9" }}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${project.youtubeVideoId}`}
            title={`Trailer de ${project.name}`}
            style={{
              width: "100%",
              height: "100%",
              border: 0,
              borderRadius: "var(--mantine-radius-md)",
            }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      )}

      {project.galleryImageUrls.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--mantine-spacing-xs)",
          }}
        >
          {project.galleryImageUrls.map((url, index) => (
            <Image
              key={url}
              src={url}
              fallbackSrc={IMAGE_FALLBACK}
              alt={`${project.name}, imagem ${index + 1}`}
              style={{
                aspectRatio: "16 / 9",
                border: "1px solid var(--mantine-color-default-border)",
              }}
              fit="cover"
              radius="md"
            />
          ))}
        </div>
      )}

      <Group gap="md" wrap="nowrap" align="flex-start">
        <ProjectAvatar
          name={project.name}
          logoUrl={project.logoUrl}
          size={64}
          radius="lg"
        />
        <Stack gap={6} miw={0}>
          <Group gap="xs">
            <Title order={3}>{project.name}</Title>
            <ProjectStatusBadge status={project.status} />
          </Group>
          <Text size="sm" c="dimmed">
            {project.shortDescription}
          </Text>
        </Stack>
      </Group>

      {(project.category ||
        project.secondaryCategories.length > 0 ||
        project.location) && (
        <Group gap="xs">
          {project.category && (
            <Badge variant="light">{project.category.name} · Principal</Badge>
          )}
          {project.secondaryCategories.map((category) => (
            <Badge key={category.id} variant="default">
              {category.name}
            </Badge>
          ))}
          {project.location && (
            <Badge
              variant="default"
              leftSection={<IconMapPin size={12} />}
            >
              {formatLocation(project.location)}
            </Badge>
          )}
        </Group>
      )}

      {project.links.length > 0 && (
        <Stack gap={6}>
          <Text size="xs" c="dimmed" fw={600} tt="uppercase" lts={0.4}>
            Ligações
          </Text>
          <Group gap="xs">
            {project.links.map((link) => {
              const href = projectLinkHref(link);
              const label = link.label || projectLinkKindLabels[link.kind];
              return href ? (
                <Badge
                  key={link.id}
                  component="a"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="lg"
                  variant={link.isPrimary ? "light" : "default"}
                  leftSection={<IconLink size={12} />}
                  rightSection={<IconExternalLink size={12} />}
                  style={{ cursor: "pointer" }}
                >
                  {link.isPrimary ? "Principal: " : ""}
                  {label}
                </Badge>
              ) : (
                <Badge key={link.id} size="lg" variant="default" c="dimmed">
                  {label} · destino por completar
                </Badge>
              );
            })}
          </Group>
        </Stack>
      )}

      {facts.length > 0 && (
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" verticalSpacing="md">
          {facts.map((fact) => (
            <Fact key={fact.label} icon={fact.icon} label={fact.label}>
              {fact.value}
            </Fact>
          ))}
        </SimpleGrid>
      )}

      {pins.length > 0 && (
        <Stack gap={4}>
          {pins.map(
            (location, index) =>
              location?.publicPin && (
                <Group key={index} gap={6} wrap="nowrap" c="dimmed">
                  <IconMapPin size={14} />
                  <Text size="xs" c="dimmed">
                    {formatLocation(location)}: {location.publicPin.latitude},{" "}
                    {location.publicPin.longitude} (
                    {location.publicPin.precision === "exact"
                      ? "local público exato"
                      : "aproximado"}
                    )
                  </Text>
                </Group>
              )
          )}
        </Stack>
      )}

      {project.description && (
        <Stack gap="xs">
          <Divider label="Descrição" labelPosition="left" />
          {/* The maker writes this in a rich-text editor, so it arrives as HTML. */}
          <Paper withBorder radius="md" p="md" bg="var(--mantine-color-default-hover)">
            <Typography fz="sm" p={0}>
              <div dangerouslySetInnerHTML={{ __html: project.description }} />
            </Typography>
          </Paper>
        </Stack>
      )}

      <Stack gap="xs">
        <Divider label="Responsável" labelPosition="left" />
        <Group gap="sm" wrap="nowrap" align="flex-start">
          <UserAvatar
            name={project.publisher?.user.name ?? "?"}
            image={project.publisher?.user.image ?? null}
            size={36}
          />
          <Stack gap={2} miw={0}>
            <Text size="sm" fw={500}>
              {project.publisher?.user.name ?? "—"}{" "}
              <Text span c="dimmed" size="sm" fw={400}>
                · {project.publisher?.user.email}
              </Text>
            </Text>
            {project.publisher?.bio && (
              <Text size="xs" c="dimmed">
                {project.publisher.bio}
              </Text>
            )}
          </Stack>
        </Group>
      </Stack>

      <Group gap="lg">
        <Group gap={6} c="dimmed">
          <IconCalendar size={14} />
          <Text size="xs" c="dimmed">
            Submetido {relativeTime(project.createdAt)}
          </Text>
        </Group>
        {project.queuedAt && (
          <Group gap={6} c="dimmed">
            <IconClock size={14} />
            <Text size="xs" c="dimmed">
              Na fila desde {relativeTime(project.queuedAt)}
            </Text>
          </Group>
        )}
      </Group>
    </Stack>
  );
}
