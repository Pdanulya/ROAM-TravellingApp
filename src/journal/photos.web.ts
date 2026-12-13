import * as Picker from "expo-image-picker";
export async function pickPhoto(camera: boolean) {
  const options: Picker.ImagePickerOptions = {
    mediaTypes: ["images"],
    base64: true,
  };
  const result = camera
    ? await Picker.launchCameraAsync(options)
    : await Picker.launchImageLibraryAsync(options);
  if (result.canceled) return;
  const image = new Image();
  image.src = result.assets[0].uri;
  await image.decode();
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1024 / Math.max(image.width, image.height));
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.78);
}
export const photoUri = (value: string) => value;
// The image is stored inside the journal record itself.
export function discard() {}
