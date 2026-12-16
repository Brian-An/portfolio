export default function ComingSoon({ title }: { title: string }) {
  return (
    <section className="coming-soon" aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">{title}</h1>
      <p>Coming soon.</p>
    </section>
  );
}
