type PageShellProps = {
  title: string
  description: string
}

export const PageShell = ({ title, description }: PageShellProps) => {
  return (
    <section className="mx-auto flex min-h-[65vh] w-full max-w-7xl flex-col justify-center px-5 py-16 sm:px-8 lg:px-12">
      <p className="mb-4 text-xs font-bold tracking-[0.18em] text-hover sm:text-sm sm:tracking-[3px]">
        PEDRO'S GRILL
      </p>
      <h1 className="font-Raleway text-4xl font-extrabold leading-tight text-ivory sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/90 sm:text-lg">
        {description}
      </p>
      <p className="mt-8 text-sm text-ivory/70">
        Estamos preparando esta sección. Pronto encontrarás más información.
      </p>
    </section>
  )
}

export default PageShell
