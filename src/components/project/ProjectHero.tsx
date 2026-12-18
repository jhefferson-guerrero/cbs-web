import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { PageLink } from '@/components/ui/PageLink'
import { ArrowLeftIcon, MapPinIcon } from '@phosphor-icons/react'
import type { Project } from '@/lib/projects'

const EASE = [0.16, 1, 0.3, 1] as const

// La entrada espera a `ready` (en una carga directa el preloader tapa la página) y arranca con un retardo para
// que no se pierda durante el fundido con el que aparece la página al navegar desde la Home (~0.4 s).
export function ProjectHero({ project, ready }: { project: Project; ready: boolean }) {
  const reduceMotion = useReducedMotion()
  const play = reduceMotion || ready
  // Si la página se abrió con el preloader encima (carga directa), su desvanecimiento tapa los primeros ~0.5 s
  // de la entrada: se suma ese tiempo para que se vea completa.
  const [behindPreloader] = useState(() => !ready)
  const wait = behindPreloader ? 0.45 : 0

  // Sube desde abajo mientras aparece. Sin desenfoque (filter: blur): la primera vez que el navegador dibuja un desenfoque
  // la GPU compila varios shaders y el hero se congelaba (en el primer proyecto abierto), como ya se evitó en el hero de la Home.
  const rise = (delay: number, distance = 32) => ({
    initial: reduceMotion ? (false as const) : { opacity: 0, y: distance },
    animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: distance },
    transition: { duration: 0.6, delay: delay + wait, ease: EASE },
  })

  const corner = (delay: number) => ({
    initial: reduceMotion ? (false as const) : { opacity: 0, scale: 1.8 },
    animate: play ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.8 },
    transition: { duration: 0.4, delay: delay + wait, ease: 'easeOut' as const },
  })

  return (
    <section className="relative isolate flex overflow-hidden bg-navy-950 lg:min-h-[560px] 2xl:min-h-[680px]">
      <motion.img
        src={project.cover}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        initial={reduceMotion ? false : { scale: 1.14 }}
        animate={{ scale: play ? 1 : 1.14 }}
        transition={{ duration: 1.8, ease: EASE }}
        className="absolute inset-0 h-full w-full object-cover object-center saturate-[1.05] contrast-[1.02]"
      />
      {/* Sombreado solo donde hace falta: abajo, detrás del título y la ubicación, y una franja fina arriba para que el menú se lea. El resto de la foto se ve con sus colores. */}
      <div className="absolute inset-0 bg-navy-950/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/40 via-50% to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-navy-950/55 to-transparent" />

      <motion.span
        {...corner(0.4)}
        aria-hidden="true"
        className="absolute right-6 top-20 h-6 w-6 border-r-2 border-t-2 border-white/70 lg:right-9 lg:top-24 lg:h-7 lg:w-7"
      />
      <motion.span
        {...corner(0.5)}
        aria-hidden="true"
        className="absolute bottom-6 left-6 h-6 w-6 border-b-2 border-l-2 border-white/70 lg:bottom-9 lg:left-9 lg:h-7 lg:w-7"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col justify-end gap-6 px-6 pb-14 pt-28 lg:px-10 lg:pb-20 lg:pt-36 xl:px-16 2xl:max-w-[1700px] 2xl:px-14 2xl:pb-24 2xl:pt-44">
        <motion.div {...rise(0.05, 18)}>
          <PageLink
            to="/#proyectos"
            className="group inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.7)] sm:text-[13px]"
          >
            <ArrowLeftIcon size={15} weight="bold" className="drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)] transition-transform duration-300 group-hover:-translate-x-1.5" />
            Volver a proyectos
          </PageLink>
        </motion.div>

        <div>
          <motion.h1
            {...rise(0.1)}
            className="max-w-3xl text-3xl font-bold leading-tight text-white md:text-4xl 2xl:text-5xl"
          >
            {project.title}
          </motion.h1>
          <motion.p
            {...rise(0.25, 22)}
            className="mt-4 flex items-center gap-2 text-sm text-navy-200 2xl:text-base"
          >
            <MapPinIcon size={18} weight="regular" className="shrink-0 text-cyan-400" />
            {project.location}
          </motion.p>
        </div>
      </div>
    </section>
  )
}
