export function Card({ className = '', children, ...props }) {
  return (
    <section className={`rounded-card border border-line bg-white p-5 shadow-sm ${className}`} {...props}>
      {children}
    </section>
  );
}
