import * as Yup from "yup";

export const LoginSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required")
    .trim("Password cannot contain spaces")
});

export const RegisterSchema = Yup.object({
  username: Yup.string().min(3).max(255).required("Full name is required").trim("Full name cannot contain spaces"),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .max(255, 'Password is too long')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number')
    .required('Password is required'),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required("Confirm password is required")
    .trim("Confirm password cannot contain spaces"),
});

export const createJobSchema = Yup.object({
  title: Yup.string().min(3).max(255).required().trim(),
  description: Yup.string().min(3).max(255).required().trim(),
  companyName: Yup.string().min(3).max(255).required().trim(),
  status: Yup.string()
    .oneOf(["open", "closed"], "Invalid status")
    .required("Status is required"),

  companyLogo: Yup.mixed()
    .required("Company logo is required")
    .test(
      "fileType",
      "Only image files are allowed",
      (value: any) =>
        value &&
        ["image/jpeg", "image/png", "image/jpg", "image/webp"].includes(
          value.type
        )
    )
    .test(
      "fileSize",
      "File size must be less than 2MB",
      (value: any) => value && value.size <= 2 * 1024 * 1024
    ),
});


export const updateJobSchema = Yup.object({
  title: Yup.string().min(3).max(255).required().trim(),
  description: Yup.string().min(3).max(255).required().trim(),
  companyName: Yup.string().min(3).max(255).required().trim(),
  status: Yup.string()
    .oneOf(["open", "closed"], "Invalid status")
    .required("Status is required"),

  companyLogo: Yup.mixed()
    .nullable()
    .test(
      "fileType",
      "Only image files are allowed",
      (value: any) =>
        !value ||
        ["image/jpeg", "image/png", "image/jpg", "image/webp"].includes(
          value.type
        )
    )
    .test(
      "fileSize",
      "File size must be less than 2MB",
      (value: any) => !value || value.size <= 2 * 1024 * 1024
    ),
});
