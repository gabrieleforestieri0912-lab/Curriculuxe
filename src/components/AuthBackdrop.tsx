import Image from "next/image";

// Render di blender/auth-cv.py: per cambiarli si modifica e si rilancia lo script.
const CARDS = [
  { src: "/auth/cv-1.webp", className: "right-[4%] top-1 w-24 sm:right-auto sm:left-[1%] sm:top-[7%] sm:w-44 lg:w-56", duration: 7, delay: 0 },
  { src: "/auth/cv-2.webp", className: "right-[2%] top-[8%] w-52 lg:w-60 hidden md:block", duration: 8, delay: -2 },
  { src: "/auth/cv-3.webp", className: "left-[4%] bottom-[4%] w-52 lg:w-60 hidden md:block", duration: 9, delay: -4 },
  { src: "/auth/cv-4.webp", className: "right-[5%] bottom-1 w-24 md:bottom-[5%] md:w-52 lg:w-60", duration: 7.5, delay: -1 },
  { src: "/auth/cv-5.webp", className: "left-[24%] -top-[4%] w-36 hidden xl:block opacity-70", duration: 10, delay: -3 },
  { src: "/auth/cv-6.webp", className: "right-[24%] -bottom-[4%] w-36 hidden xl:block opacity-70", duration: 9.5, delay: -5 },
];

/**
 * Sfondo animato per le pagine di accesso: CV anonimi in 3D (solo linee,
 * nessuna scritta) fluttuanti su base scura. Non interattivo.
 */
export default function AuthBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(168,85,247,0.22),transparent_40%),radial-gradient(circle_at_85%_80%,rgba(232,121,249,0.14),transparent_40%),radial-gradient(circle_at_60%_50%,rgba(99,102,241,0.10),transparent_45%)]" />
      {CARDS.map((card) => (
        <div
          key={card.src}
          className={`floating absolute drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)] ${card.className}`}
          style={{ animationDuration: `${card.duration}s`, animationDelay: `${card.delay}s` }}
        >
          <Image src={card.src} alt="" width={560} height={700} unoptimized className="h-auto w-full" />
        </div>
      ))}
    </div>
  );
}
