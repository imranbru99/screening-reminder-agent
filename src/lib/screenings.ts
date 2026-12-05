import type { Prisma } from "@prisma/client";

export const screeningInclude = {
  holder: { select: { id: true, name: true, email: true } },
  enteredBy: { select: { id: true, name: true, email: true } },
  reminders: { orderBy: { createdAt: "desc" as const } },
} satisfies Prisma.ScreeningInclude;

export type ScreeningCard = Prisma.ScreeningGetPayload<{ include: typeof screeningInclude }>;
