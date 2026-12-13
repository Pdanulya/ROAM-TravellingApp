import type { AlertButton } from "react-native";

export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    const text = [title, message].filter(Boolean).join("\n");
    if (!buttons) return window.alert(text);
    if (window.confirm(text)) {
      buttons.find((button) => button.style !== "cancel")?.onPress?.();
    }
  },
};
