import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectLinkInput } from "@hubdigital/shared";
import { ProjectCategories } from "@/modules/submit/ui/container/project-categories/project-categories";
import { ProjectDestinations } from "@/modules/submit/ui/components/project-destinations/project-destinations";
import { initialProjectValues } from "@/modules/submit/context/initial-project-values";
import { createProjectSchema } from "@/modules/submit/hooks/use-create-project";
import { draftRecoverySchema, projectToFormValues } from "@/modules/submit/utils/draft";
import { withRepositoryLink } from "@/modules/submit/utils/repository-link";
import type { CreateProjectInput, Project } from "@/modules/submit/types/project";

vi.mock("@/api/api", () => ({
  API: {
    get: vi.fn(async (url: string) =>
      url === "/categories" ? { data: { data: [] } } : { data: { data: [] } },
    ),
    post: vi.fn(async () => ({ data: { data: [] } })),
  },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

let root: Root;
let container: HTMLDivElement;
let form: UseFormReturn<CreateProjectInput>;
let showSteps: (steps: number[]) => void;

function website(url: string, isPrimary = false): ProjectLinkInput {
  return { kind: "website", url, label: "", isPrimary, referralAttribution: false };
}

function Harness({ defaults }: { defaults: CreateProjectInput }) {
  const [steps, setSteps] = useState([1]);
  showSteps = setSteps;
  form = useForm<CreateProjectInput>({
    defaultValues: defaults,
    resolver: zodResolver(createProjectSchema, undefined, {
      raw: true,
    }) as Resolver<CreateProjectInput>,
  });
  return (
    <>
      {steps.includes(0) && <ProjectDestinations form={form} />}
      {steps.includes(1) && <ProjectCategories form={form} />}
    </>
  );
}

async function render(overrides: Partial<CreateProjectInput> = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () =>
    root.render(
      <QueryClientProvider client={client}>
        <Harness
          defaults={{ ...initialProjectValues, sourceModel: "open_source", ...overrides }}
        />
      </QueryClientProvider>,
    ),
  );
}

function repositoryInput() {
  return [...container.querySelectorAll<HTMLInputElement>("input")].find(
    (input) => input.closest("label")?.textContent?.includes("URL do repositório"),
  );
}

async function typeUrl(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe("source repository input on the categories step", () => {
  it("shows a repository URL input when the source is open", async () => {
    await render();

    expect(repositoryInput()).toBeDefined();
    expect(container.textContent).not.toContain("Adicionar repositório");
  });

  it("hides the repository URL input when the source is not open", async () => {
    await render({ sourceModel: "proprietary" });

    expect(repositoryInput()).toBeUndefined();
  });

  it("creates the repository link when a URL is typed and updates it afterwards", async () => {
    await render({ links: [website("https://example.cv", true)] });

    await typeUrl(repositoryInput()!, "github.com/hub");
    await typeUrl(repositoryInput()!, "github.com/hub/digital");

    expect(form.getValues("links")).toEqual([
      website("https://example.cv", true),
      { kind: "repository", url: "github.com/hub/digital", label: "", isPrimary: false, referralAttribution: false },
    ]);
  });

  it("makes the repository link primary when it is the first link", async () => {
    await render();

    await typeUrl(repositoryInput()!, "https://github.com/hub/digital");

    expect(form.getValues("links")[0]).toMatchObject({ kind: "repository", isPrimary: true });
  });

  it("removes the repository link when the URL is erased and hands primary to the next link", async () => {
    await render({ links: [website("https://example.cv")] });
    await typeUrl(repositoryInput()!, "https://github.com/hub/digital");
    await act(async () => form.setValue("links", [
      { ...form.getValues("links")[1], isPrimary: true },
      website("https://example.cv"),
    ]));

    await typeUrl(repositoryInput()!, "");

    expect(form.getValues("links")).toEqual([website("https://example.cv", true)]);
    expect(repositoryInput()!.value).toBe("");
  });

  it("shows the same URL in the links step", async () => {
    await render();
    await typeUrl(repositoryInput()!, "https://github.com/hub/digital");

    await act(async () => showSteps([0]));

    const urls = [...container.querySelectorAll<HTMLInputElement>('input[name="links.0.url"]')];
    expect(urls.map((input) => input.value)).toEqual(["https://github.com/hub/digital"]);
  });

  it("keeps the links step input mounted while the repository URL is edited", async () => {
    await render();
    await act(async () => showSteps([0, 1]));
    await typeUrl(repositoryInput()!, "https://github.com/hub");
    const linksStepInput = container.querySelector<HTMLInputElement>('input[name="links.0.url"]')!;

    await typeUrl(repositoryInput()!, "https://github.com/hub/digital");

    expect(container.querySelector('input[name="links.0.url"]')).toBe(linksStepInput);
    expect(linksStepInput.value).toBe("https://github.com/hub/digital");
  });

  it("does not create a ninth link when eight links already exist", async () => {
    const links = Array.from({ length: 8 }, (_, index) => website(`https://site${index}.cv`, index === 0));
    await render({ links });

    expect(repositoryInput()!.disabled).toBe(true);
    expect(container.textContent).toContain("Podes adicionar até 8 destinos.");
  });

  it("reports the shared schema URL error under the input", async () => {
    await render();
    await typeUrl(repositoryInput()!, "ftp://github.com/hub");

    await act(async () => {
      await form.trigger();
    });

    const input = repositoryInput()!;
    const error = document.getElementById(input.getAttribute("aria-describedby")!);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(error?.textContent).toBe("Indica um endereço HTTP ou HTTPS válido, sem credenciais.");
  });
});

describe("repository URL edge cases", () => {
  it("does not create a repository link from blank input", async () => {
    await render();

    await typeUrl(repositoryInput()!, "   ");

    expect(form.getValues("links")).toEqual([]);
  });

  it("clears the URL error once the URL is corrected", async () => {
    await render();
    await typeUrl(repositoryInput()!, "ftp://github.com/hub");
    await act(async () => {
      await form.trigger();
    });
    expect(repositoryInput()!.getAttribute("aria-invalid")).toBe("true");

    await typeUrl(repositoryInput()!, "https://github.com/hub");

    expect(repositoryInput()!.getAttribute("aria-invalid")).toBe("false");
    expect(document.getElementById("repository-url-error")).toBeNull();
  });

  it("revalidates list errors after editing an existing repository URL", async () => {
    await render({
      name: "Hub Digital",
      shortDescription: "A directory of Cabo Verde projects",
      availability: "available",
      projectStage: "live",
      aiInvolvement: "none",
      categoryId: 1,
      links: [website("https://github.com/hub", true)],
    });
    await typeUrl(repositoryInput()!, "https://github.com/hub");
    await act(async () => {
      await form.trigger();
    });
    expect(form.formState.errors.links).toBeDefined();

    await typeUrl(repositoryInput()!, "https://github.com/hub/digital");

    expect(form.formState.errors.links).toBeUndefined();
  });

  it("refuses a ninth link", () => {
    const links = Array.from({ length: 8 }, (_, index) => website(`https://site${index}.cv`, index === 0));

    expect(withRepositoryLink(links, "https://github.com/hub")).toBe(links);
  });
});

describe("loading a project with an empty repository link", () => {
  it("drops the empty repository link and keeps the primary link", () => {
    const values = projectToFormValues({
      links: [
        { id: 1, kind: "repository", url: "  ", label: "", isPrimary: true, referralAttribution: false },
        { id: 2, kind: "website", url: "https://example.cv", label: "", isPrimary: false, referralAttribution: false },
      ],
    } as unknown as Project);

    expect(values.links).toEqual([
      { id: 2, kind: "website", url: "https://example.cv", label: "", isPrimary: true, referralAttribution: false },
    ]);
  });

  it("drops the empty repository link from a browser recovery", () => {
    const recovery = draftRecoverySchema.parse({
      values: {
        ...initialProjectValues,
        links: [
          { kind: "repository", url: "", label: "", isPrimary: true, referralAttribution: false },
          website("https://example.cv"),
        ],
      },
      step: 1,
      projectId: null,
      creationKey: "00000000-0000-4000-8000-000000000000",
    });

    expect(recovery.values.links).toEqual([website("https://example.cv", true)]);
  });
});
