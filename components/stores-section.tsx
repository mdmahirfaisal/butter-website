export function StoresSection() {
  const stores = [
    "Nike",
    "Zara",
    "H&M",
    "ASOS",
    "Uniqlo",
    "Nordstrom",
    "Gap",
    "Levi's",
    "J.Crew",
    "Madewell",
  ]

  return (
    <section className="bg-card px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-card-foreground sm:text-4xl md:text-5xl">
          Works with your favorite stores
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
          Whether {"you're"} browsing denim, picking up a dress shirt, or
          shopping activewear — Butter finds your size across thousands of
          retailers.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:mt-14 sm:gap-4">
          {stores.map((store) => (
            <div
              key={store}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-card-foreground text-center text-[10px] font-bold text-card sm:h-20 sm:w-20 sm:text-xs md:h-24 md:w-24 md:text-sm"
            >
              {store}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
