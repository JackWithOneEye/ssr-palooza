"use client";

import type { Route } from "next";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";

/** A link inside /frameworks that keeps the query string. */
export default function WorkflowLink({
  href,
  ...rest
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const search = useSearchParams().toString();
  return <Link href={(search ? `${href}?${search}` : href) as Route} {...rest} />;
}
