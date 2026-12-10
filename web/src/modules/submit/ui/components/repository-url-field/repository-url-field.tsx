import type { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import type { CreateProjectInput } from "../../../types/project";
import {
  maxProjectLinks,
  repositoryLinkIndex,
  withRepositoryLink,
  withoutRepositoryLink,
} from "../../../utils/repository-link";

export function RepositoryUrlField({
  form,
}: {
  form: UseFormReturn<CreateProjectInput>;
}) {
  const links = form.watch("links");
  const index = repositoryLinkIndex(links);
  const linkErrors = form.formState.errors.links;
  const error = index < 0 ? undefined : linkErrors?.[index]?.url?.message;
  const full = index < 0 && links.length >= maxProjectLinks;
  function writeUrl(url: string) {
    const options = { shouldDirty: true };
    if (!url.trim()) {
      form.setValue("links", withoutRepositoryLink(links), options);
      return;
    }
    if (index >= 0) {
      form.setValue(`links.${index}.url`, url, options);
      return;
    }
    form.setValue("links", withRepositoryLink(links, url), options);
  }
  function changeUrl(url: string) {
    writeUrl(url);
    if (linkErrors) void form.trigger("links");
  }
  return (
    <label className="block min-w-0 space-y-1.5 text-sm font-medium">
      URL do repositório{" "}
      <span className="font-normal text-muted-foreground">(opcional)</span>
      <Input
        type="text"
        inputMode="url"
        maxLength={2048}
        placeholder="https://github.com/…"
        value={index < 0 ? "" : links[index].url}
        disabled={full}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? "repository-url-error"
            : full
              ? "repository-url-limit"
              : undefined
        }
        onChange={(event) => changeUrl(event.target.value)}
      />
      {error && (
        <span
          id="repository-url-error"
          role="alert"
          className="text-xs text-destructive"
        >
          {error}
        </span>
      )}
      {full && (
        <span
          id="repository-url-limit"
          className="text-xs font-normal text-muted-foreground"
        >
          Podes adicionar até {maxProjectLinks} destinos.
        </span>
      )}
    </label>
  );
}
