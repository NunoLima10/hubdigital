import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GalleryImageSelector } from "@/components/gallery-image-selector/gallery-image-selector";

const { uploadMock } = vi.hoisted(() => ({ uploadMock: vi.fn() }));

vi.mock("@/hooks/use-upload", () => ({
  useUpload: () => ({ upload: uploadMock, percentage: undefined, isUploading: false }),
}));

vi.mock("@/utils/asset-url", () => ({ toAssetUrl: (key: string) => `/assets/${key}` }));

let root: Root;
let container: HTMLDivElement;
let onChange: ReturnType<typeof vi.fn>;
const images = ["one", "two", "three"];

function dataTransfer(types = ["text/plain"], files: File[] = []) {
  return {
    types,
    files,
    effectAllowed: "",
    dropEffect: "",
    setData: vi.fn(),
  } as unknown as DataTransfer;
}

function dragEvent(type: string, transfer: DataTransfer, clientY = 0) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", { value: transfer });
  Object.defineProperty(event, "clientY", { value: clientY });
  return event;
}

function rows() {
  return [...container.querySelectorAll<HTMLLIElement>("li[data-gallery-index]")];
}

function setRowPositions() {
  rows().forEach((row, index) => {
    const top = index * 48;
    vi.spyOn(row, "getBoundingClientRect").mockReturnValue({
      top,
      bottom: top + 40,
      height: 40,
      left: 0,
      right: 400,
      width: 400,
      x: 0,
      y: top,
      toJSON: () => ({}),
    });
  });
}

beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  uploadMock.mockReset().mockResolvedValue("uploaded-image");
  onChange = vi.fn();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => {
    root.render(<GalleryImageSelector value={images} onChange={onChange} />);
  });
  setRowPositions();
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("gallery image drag feedback", () => {
  it("marks the dragged image and shows the cover boundary before reordering", async () => {
    const transfer = dataTransfer();

    await act(async () => {
      rows()[2].dispatchEvent(dragEvent("dragstart", transfer));
    });
    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("dragover", transfer, 10));
    });

    expect(transfer.setData).toHaveBeenCalledWith("text/plain", "three");
    expect(rows()[2].className).toContain("opacity-40");
    expect(container.textContent).toContain("Nova capa");

    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("drop", transfer, 10));
    });

    expect(onChange).toHaveBeenCalledWith(["three", "one", "two"]);
  });

  it("clears the cover marker only when leaving the list and allows re-entry", async () => {
    const transfer = dataTransfer();
    await act(async () => {
      rows()[2].dispatchEvent(dragEvent("dragstart", transfer));
    });
    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("dragover", transfer, 10));
    });
    const internal = dragEvent("dragleave", transfer);
    Object.defineProperty(internal, "relatedTarget", { value: rows()[0].firstElementChild });
    await act(async () => {
      rows()[0].dispatchEvent(internal);
    });
    expect(container.textContent).toContain("Nova capa");

    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("dragleave", transfer));
    });
    expect(container.textContent).not.toContain("Nova capa");
    expect(container.querySelector(".gallery-drop-indicator")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();

    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("dragover", transfer, 10));
    });
    expect(container.textContent).toContain("Nova capa");
  });

  it("ignores adjacent no-op positions and reorders when dropped in a gap", async () => {
    const transfer = dataTransfer();

    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("dragstart", transfer));
    });
    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("dragover", transfer, 10));
    });
    expect(container.querySelector(".gallery-drop-indicator")).toBeNull();
    await act(async () => {
      rows()[0].dispatchEvent(dragEvent("dragover", transfer, 30));
    });
    expect(container.querySelector(".gallery-drop-indicator")).toBeNull();
    await act(async () => {
      container.querySelector("ol")!.dispatchEvent(dragEvent("dragover", transfer, 110));
    });

    expect(container.querySelector(".gallery-drop-indicator")).not.toBeNull();
    await act(async () => {
      container.querySelector("ol")!.dispatchEvent(dragEvent("drop", transfer, 110));
    });

    expect(onChange).toHaveBeenCalledWith(["two", "one", "three"]);
  });

  it("keeps file drops on the image list available for upload", async () => {
    class MockImage {
      width = 1280;
      height = 720;
      onload: (() => void) | null = null;
      onerror: ((error: unknown) => void) | null = null;
      set src(_value: string) {
        this.onload?.();
      }
    }
    vi.stubGlobal("Image", MockImage);
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn(() => "blob:test-image"),
      revokeObjectURL: vi.fn(),
    });
    const transfer = dataTransfer(["Files"], [new File(["image"], "image.png", { type: "image/png" })]);
    const list = container.querySelector("ol")!;

    await act(async () => {
      list.dispatchEvent(dragEvent("dragover", transfer));
      list.dispatchEvent(dragEvent("drop", transfer));
    });

    expect(uploadMock).toHaveBeenCalledWith(expect.any(File), "project_gallery");
    expect(onChange).toHaveBeenCalledWith([...images, "uploaded-image"]);
  });
});
