export default function Card({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className="panel w-full max-w-(--breakpoint-md) flex-1 bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-900 dark:border-gray-700 flex flex-col"
    >
      {children}
    </section>
  );
}

function CardHeader({ children }: { children: React.ReactNode }) {
  return <header className="flex items-center gap-4 p-4">{children}</header>;
}

function CardBody({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col flex-auto overflow-auto">{children}</div>;
}

function CardFooter({ children }: { children: React.ReactNode }) {
  return <footer className="p-4">{children}</footer>;
}

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;
