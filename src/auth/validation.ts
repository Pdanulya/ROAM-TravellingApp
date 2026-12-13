export type Fields = {
  firstName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword?: string;
};
const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
export function validate(fields: Fields, register: boolean) {
  const errors: Partial<Record<keyof Fields, string>> = {};
  if (
    register &&
    (!fields.firstName.trim() || fields.firstName.trim().length > 60)
  )
    errors.firstName = "Enter a name of up to 60 characters.";
  if (
    register &&
    (!emailPattern.test(fields.email.trim()) ||
      fields.email.trim().length > 254)
  )
    errors.email = "Enter a valid email address.";
  if (!register && fields.username.includes("@")) {
    if (!emailPattern.test(fields.username.trim()))
      errors.username = "Enter a valid email address.";
  } else if (!/^[\w.-]{3,30}$/.test(fields.username.trim()))
    errors.username = "Use 3–30 letters, numbers, dots, dashes or underscores.";
  if (register && fields.username.trim().toLowerCase() === "emilys")
    errors.username = "This username is reserved for the demo.";
  if (fields.password.trim().length < 6)
    errors.password = "Enter at least 6 characters.";
  if (
    register &&
    (fields.password.trim().length < 8 || fields.password.length > 128)
  )
    errors.password = "Use 8–128 characters.";
  if (register && fields.password !== fields.confirmPassword)
    errors.confirmPassword = "Passwords must match.";
  return errors;
}
