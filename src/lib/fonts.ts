import { Geist, Geist_Mono } from "next/font/google";

/**
 * Shared next/font instances.
 *
 * Geist Sans ships with every page (marketing + admin). Geist Mono is only
 * used on the admin surfaces and the PI document, so it is applied in those
 * layouts alone — the marketing pages skip its download and preload entirely.
 */
export const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
