import crypto from "crypto";
export const generateToken = (): string => crypto.randomBytes(32).toString("hex");
export const addHours = (h: number) => new Date(Date.now() + h * 3600 * 1000);
