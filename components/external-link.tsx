import type { ReactNode } from "react";

type ExternalLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function ExternalLink({ href, children, className = "" }: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 border border-[#111827] px-5 py-3 text-sm tracking-wide text-[#111827] transition-colors duration-200 hover:bg-[#111827] hover:text-[#fafafa] ${className}`}
    >
      {children}
      <span aria-hidden="true">↗</span>
      <span className="sr-only">새 창에서 열림</span>
    </a>
  );
}
