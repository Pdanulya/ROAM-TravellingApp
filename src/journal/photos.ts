import * as Picker from "expo-image-picker";
import { File, Paths } from "expo-file-system";
import { Alert, Linking, Platform } from "react-native";

export async function pickPhoto(camera: boolean) {
  // Android's system picker grants access only to the selected image.
  if (camera || Platform.OS === "ios") {
    const permission = camera
      ? await Picker.requestCameraPermissionsAsync()
      : await Picker.requestMediaLibraryPermissionsAsync();
    const limited =
      "accessPrivileges" in permission &&
      permission.accessPrivileges === "limited";
    if (!permission.granted && !limited) {
      Alert.alert(
        camera ? "Camera access denied" : "Photo access denied",
        "You can still save notes. Enable access in settings to attach a photo.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Settings",
            onPress: () => {
              Linking.openSettings().catch(() =>
                Alert.alert("Open your device settings manually."),
              );
            },
          },
        ],
      );
      return;
    }
  }
  const options: Picker.ImagePickerOptions = {
    mediaTypes: ["images"],
    quality: 0.8,
  };
  const result = camera
    ? await Picker.launchCameraAsync(options)
    : await Picker.launchImageLibraryAsync(options);
  if (result.canceled) return;
  const source = new File(result.assets[0].uri);
  const name = "roam-" + Date.now() + (source.extension || ".jpg");
  source.copy(new File(Paths.document, name));
  return name;
}
export const photoUri = (name: string) => new File(Paths.document, name).uri;
export function discard(name?: string) {
  if (!name) return;
  try {
    const file = new File(Paths.document, name);
    if (file.exists) file.delete();
  } catch {
    Alert.alert("Could not clean up the old photo file.");
  }
}
