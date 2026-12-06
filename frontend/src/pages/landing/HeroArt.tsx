import hero480 from '@/assets/hero/hero-480.webp'
import hero768 from '@/assets/hero/hero-768.webp'
import hero1024 from '@/assets/hero/hero-1024.webp'
import { hero } from './content'

/*
 * Hero illustration (spec D3). The image already contains the orbit, the "Career Ready" and
 * "Your Progress" cards, so no separate floating cards are drawn.
 * Source: design/assets/hero-illustration.png (1448×1086), resized to WebP 480/768/1024.
 * Rises in with the hero text, then floats gently up and down (motion-safe only).
 */
export function HeroArt() {
  return (
    <div className="flex enter-2 items-center justify-center">
      <img
        src={hero1024}
        srcSet={`${hero480} 480w, ${hero768} 768w, ${hero1024} 1024w`}
        sizes="(min-width: 1240px) 520px, (min-width: 681px) 44vw, 90vw"
        width={1448}
        height={1086}
        alt={hero.imageAlt}
        fetchPriority="high"
        decoding="async"
        draggable={false}
        className="h-auto w-full max-w-[560px] select-none motion-safe:animate-float"
      />
    </div>
  )
}
