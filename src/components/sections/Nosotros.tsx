import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import nosotrosPhoto from '@/assets/images/nosotros.webp'
import nosotrosPhotoAvif from '@/assets/images/nosotros.avif'
import nosotrosPhoto2 from '@/assets/images/nosotros-2.webp'
import nosotrosPhoto2Avif from '@/assets/images/nosotros-2.avif'

// Fotos de la columna derecha. Cada una va en dos formatos: AVIF (~250 KB) para los navegadores que lo entienden y WebP
// (~500 KB) de respaldo para los demás. Se alternan con un fundido cruzado.
const photos = [
  {
    webp: nosotrosPhoto,
    avif: nosotrosPhotoAvif,
    alt: 'Cuadrilla de obreros con uniforme naranja colocando con una grúa una losa prefabricada de concreto sobre un canal de drenaje urbano',
    position: 'object-[55%_50%]',
  },
  {
    webp: nosotrosPhoto2,
    avif: nosotrosPhoto2Avif,
    alt: 'Cuadrilla de obreros con uniforme naranja construyendo un canal de drenaje urbano de concreto, con una bomba de concreto al fondo',
    position: 'object-[65%_50%]',
  },
]

// Milisegundos que se queda cada foto antes de pasar a la otra (cuenta desde que la foto está a la vista).
const PHOTO_HOLD_MS = 10000

const timeline = [
  { year: '2009', label: 'Fundación de CBS en Brasil', current: false },
  { year: '2023', label: 'Brasil → Perú: inicio de la internacionalización', current: false },
  { year: 'Hoy', label: '4 proyectos en desarrollo en Perú', current: true },
]

// Esquina decorativa de la foto: entra con un pequeño zoom, justo cuando el riel la va descubriendo.
const cornerVariants = (delay: number) => ({
  hidden: { opacity: 0, scale: 1.6 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.3, delay, ease: 'easeOut' as const } },
})

// Segundos que tarda cada hito en encenderse después del anterior.
const MILESTONE_STEP = 0.28
// Segundos que espera la línea de tiempo antes de empezar: el titular y los dos párrafos entran primero (el segundo
// arranca a 0.16 s y dura 0.5 s) y la línea de tiempo sigue después, en vez de salir junto con ellos.
const TIMELINE_START = 0.3

// Un hito de la línea de tiempo. Cuando la lista entra en pantalla (una sola vez), su punto se enciende en
// cian y la línea hacia el siguiente se rellena, uno tras otro de arriba hacia abajo.
function TimelineItem({
  item,
  index,
  lit,
  reduceMotion,
}: {
  item: (typeof timeline)[number]
  index: number
  lit: boolean
  reduceMotion: boolean | null
}) {
  const total = timeline.length
  const dotDelay = TIMELINE_START + 0.15 + index * MILESTONE_STEP

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, delay: TIMELINE_START + index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="flex gap-4"
    >
      <div className="flex flex-col items-center">
        <span className={cn('relative shrink-0', item.current ? 'h-3 w-3' : 'h-2.5 w-2.5')}>
          <span className="absolute inset-0 rounded-full bg-navy-500" />
          <motion.span
            initial={reduceMotion ? false : { opacity: 0, scale: 0.4 }}
            animate={lit ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 0.4, delay: dotDelay, ease: [0.16, 1, 0.3, 1] }}
            className={cn('absolute inset-0 rounded-full bg-cyan-500', item.current && 'ring-4 ring-cyan-500/25')}
          />
        </span>
        {index < total - 1 && (
          <span className="relative mt-1 w-px flex-1 bg-navy-700">
            <motion.span
              initial={reduceMotion ? false : { scaleY: 0 }}
              animate={lit ? { scaleY: 1 } : undefined}
              transition={{ duration: MILESTONE_STEP - 0.04, delay: dotDelay + 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 origin-top bg-cyan-500"
            />
          </span>
        )}
      </div>
      <div className={index < total - 1 ? 'pb-6 lg:pb-[clamp(0.875rem,2.8vh,2.25rem)]' : ''}>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400 lg:text-[clamp(12px,1.45vh,15px)]">
          {item.year}
        </p>
        <p
          className={
            item.current
              ? 'mt-0.5 text-base font-semibold text-white sm:text-sm lg:text-[clamp(14px,1.9vh,19px)]'
              : 'mt-0.5 text-base text-navy-200 sm:text-sm lg:text-[clamp(14px,1.9vh,19px)]'
          }
        >
          {item.label}
        </p>
      </div>
    </motion.div>
  )
}

export function Nosotros() {
  const reduceMotion = useReducedMotion()
  const timelineRef = useRef<HTMLDivElement>(null)
  const timelineInView = useInView(timelineRef, { once: true, amount: 0.4 })

  // Cambio de foto: solo corre mientras la foto está a la vista (fuera de pantalla no hay nada que cambiar) y no corre
  // si el visitante pidió menos movimiento. Si la otra foto aún no terminó de bajar, espera al siguiente turno.
  const photoRef = useRef<HTMLDivElement>(null)
  const photoInView = useInView(photoRef, { amount: 0.4 })
  const photoEls = useRef<(HTMLImageElement | null)[]>([])
  const [photoIndex, setPhotoIndex] = useState(0)
  // Solo la primera foto se monta al cargar la página. Las demás (~230 KB cada una) se piden cuando la primera ya está a la
  // vista: hasta entonces competirían con el hero, sobre todo en móvil, donde esta sección queda cerca de la pantalla
  // inicial y el navegador adelanta las imágenes "lazy". Ya montada, la segunda baja durante los 10 s que espera el cambio.
  const photoSeen = useInView(photoRef, { once: true, amount: 0.4 })
  const loadOthers = photoSeen && !reduceMotion
  useEffect(() => {
    if (!photoInView || reduceMotion) return
    const id = window.setInterval(() => {
      setPhotoIndex((current) => {
        const next = (current + 1) % photos.length
        return photoEls.current[next]?.complete ? next : current
      })
    }, PHOTO_HOLD_MS)
    return () => window.clearInterval(id)
  }, [photoInView, reduceMotion])

  return (
    <section id="nosotros" className="bg-white">
      <div className="grid lg:min-h-[calc(100svh-var(--nav-h))] lg:grid-cols-2">
        <div className="relative h-full overflow-hidden">
          <div className="flex h-full flex-col justify-center bg-navy-950 px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-[clamp(2rem,7vh,6rem)] 2xl:px-[clamp(6rem,6vw,8rem)]">
            <motion.h2
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: 0, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl font-bold leading-tight text-white md:text-4xl lg:text-[clamp(2.25rem,5.6vh,4.25rem)]"
            >
              Nosotros
            </motion.h2>

            {/* Cada párrafo anima cuando él aparece en pantalla: en móvil el segundo queda más abajo y no debe
                animarse antes de verse. */}
            <div className="mt-8 flex max-w-xl flex-col gap-5 lg:mt-[clamp(1rem,3.4vh,3rem)] lg:max-w-[min(100%,clamp(36rem,74vh,50rem))] lg:gap-[clamp(0.75rem,2.4vh,1.75rem)]">
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-[15.5px] leading-relaxed text-navy-200 lg:text-[clamp(15.5px,2.1vh,22px)]"
              >
                Somos una organización con sólida trayectoria en la ejecución de obras de saneamiento,
                agua potable, drenaje urbano e infraestructura. Desde nuestra fundación, hemos
                asumido el compromiso de transformar vidas a través de soluciones integrales
                que garanticen acceso sostenible a agua potable y sistemas de desagüe eficientes.
              </motion.p>
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="text-[15.5px] leading-relaxed text-navy-200 lg:text-[clamp(15.5px,2.1vh,22px)]"
              >
                Guiados por valores como integridad, responsabilidad social y cuidado ambiental, en CBS
                no solo materializamos los proyectos de nuestros clientes, sino también confianza y
                bienestar para las comunidades donde operamos.
              </motion.p>
            </div>

            <div
              ref={timelineRef}
              className="mt-10 max-w-xl lg:mt-[clamp(1.25rem,4.4vh,4rem)] lg:max-w-[min(100%,clamp(36rem,74vh,50rem))]"
            >
              {timeline.map((item, i) => (
                <TimelineItem key={item.year} item={item} index={i} lit={timelineInView} reduceMotion={reduceMotion} />
              ))}
            </div>
          </div>
        </div>

        {/* Un solo disparo para la columna de la foto: el riel y las dos esquinas arrancan juntos. Antes cada esquina tenía el
            suyo (con amount 0.8 sobre un cuadro de 28 px), y la de abajo, pegada al borde de la sección, esperaba a que casi
            toda la sección estuviera en pantalla. */}
        <motion.div
          initial={reduceMotion ? false : 'hidden'}
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          ref={photoRef}
          className="relative h-full min-h-[360px] overflow-hidden lg:min-h-0"
        >
          {/* Las fotos van apiladas y solo cambia cuál se ve (fundido cruzado): la siguiente ya está descargada cuando le
              toca, sin parpadeo. Sin parallax: la foto no se mueve al hacer scroll. El zoom de entrada va en el contenedor,
              para que afecte a las dos por igual. `contents` hace que el <picture> no afecte al diseño. */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              initial={reduceMotion ? false : { scale: 1.15 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 1.1, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              {photos.map((photo, i) =>
                i > 0 && !loadOthers ? null : (
                <picture key={photo.webp} className="contents">
                  <source srcSet={photo.avif} type="image/avif" />
                  <img
                    ref={(el) => {
                      photoEls.current[i] = el
                    }}
                    src={photo.webp}
                    alt={i === photoIndex ? photo.alt : ''}
                    aria-hidden={i === photoIndex ? undefined : true}
                    width={2400}
                    height={1792}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      'absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-in-out motion-reduce:transition-none',
                      photo.position,
                      i === photoIndex ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </picture>
                ),
              )}
            </motion.div>
          </div>
          <motion.span
            aria-hidden="true"
            variants={cornerVariants(0.2)}
            className="absolute right-5 top-5 h-7 w-7 border-r-2 border-t-2 border-white/70"
          />
          <motion.span
            aria-hidden="true"
            variants={cornerVariants(0.3)}
            className="absolute bottom-5 left-5 h-7 w-7 border-b-2 border-l-2 border-white/70"
          />

          {/* Cortina navy que tapa la foto y se achica hacia la izquierda, revelándola
              de derecha a izquierda -- el mismo efecto que antes daba el clip-path,
              pero con scaleX (transform), que es confiable en este entorno. */}
          <motion.div
            aria-hidden="true"
            initial={reduceMotion ? false : { scaleX: 1 }}
            whileInView={{ scaleX: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'left' }}
            className="absolute inset-0 bg-navy-950"
          />
        </motion.div>
      </div>
    </section>
  )
}
