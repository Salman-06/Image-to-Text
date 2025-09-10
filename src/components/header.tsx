import { ScanText } from 'lucide-react';

export function Header() {
  return (
    <header className="w-full border-b border-border/40 bg-card no-print">
      <div className="container mx-auto flex h-16 items-center gap-4 px-4 md:px-8">
        <ScanText className="h-8 w-8 text-accent" />
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Table Reader
        </h1>
      </div>
    </header>
  );
}
