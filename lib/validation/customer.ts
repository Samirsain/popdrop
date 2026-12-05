import { z } from "zod";

export const customerEmail = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address."));
export const customerCode = z.string().trim().regex(/^\d{6}$/, "Enter the six-digit code.");
