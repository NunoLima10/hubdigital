import { config } from "@/config";
import { fetchImage } from "@/modules/share-images/share-images-services";
import { afterEach, expect, it, vi } from "vitest";

const imageUrl = config.CLOUDFLARE_PUBLIC_URL + "/logo.png";
afterEach(() => vi.unstubAllGlobals());

it("reads a small image without a declared length", async () => {
  const image = new Response("abc", { headers: { "content-type": "image/png" } });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(image));
  expect(await fetchImage(imageUrl)).toBe("data:image/png;base64,YWJj");
});

it("cancels a chunked download when its actual size exceeds the limit", async () => {
  const cancel = vi.fn();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(5 * 1024 * 1024));
      controller.enqueue(new Uint8Array(1));
    },
    cancel,
  });
  const image = new Response(stream, { headers: { "content-type": "image/png" } });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(image));
  expect(await fetchImage(imageUrl)).toBeNull();
  expect(cancel).toHaveBeenCalledOnce();
});
