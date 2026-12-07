import type { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import type { CreateProjectInput } from "../../../types/project";
import {
  maxProjectLinks,
  repositoryLinkIndex,
  withRepositoryUrl,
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
        onChange={(event) =>
          form.setValue("links", withRepositoryUrl(links, event.target.value), {
            shouldDirty: true,
            shouldValidate: Boolean(linkErrors),
          })
        }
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
