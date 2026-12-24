'use client';

/** A link up to the create form that also puts the cursor in its name field. */
export function CreateLink({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <a href="#create" onClick={() => document.getElementById('home-name')?.focus({ preventScroll: true })} className={className}>
      {children}
    </a>
  );
}
