export async function preparePhotoUpload(source: Blob | HTMLVideoElement, filename = "photo.jpg"): Promise<File> {
  let width: number;
  let height: number;
  let drawSource: CanvasImageSource;
  let revokeUrl = "";

  if (source instanceof HTMLVideoElement) {
    width = source.videoWidth;
    height = source.videoHeight;
    drawSource = source;
  } else {
    const url = URL.createObjectURL(source);
    revokeUrl = url;
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw new Error("This image could not be opened. Try a PNG, JPEG, or WebP photo.");
    });
    width = image.naturalWidth;
    height = image.naturalHeight;
    drawSource = image;
  }

  try {
    if (!width || !height) throw new Error("No image frame is ready yet.");
    const scale = Math.min(1, 1024 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not prepare the image.");
    context.drawImage(drawSource, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) throw new Error("This image could not be encoded for upload.");
    return new File([blob], filename, { type: "image/jpeg" });
  } finally {
    if (revokeUrl) URL.revokeObjectURL(revokeUrl);
  }
}
