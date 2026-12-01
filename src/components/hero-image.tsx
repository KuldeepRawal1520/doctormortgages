'use client'

import Image from 'next/image'
import { Home } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

export function HeroImage() {
  const reducedMotion = useReducedMotion()
  return <motion.div className="hero-photo" initial={false} animate={reducedMotion ? undefined : {scale:[.985,1]}} transition={{duration:.45,ease:'easeOut'}}>
    <Image src="/images/home-porch.webp" alt="House with a wraparound porch and green front lawn" fill preload sizes="(max-width: 620px) 100vw, 48vw"/>
    <div className="hero-caption"><Home/> Buying, renewing or refinancing</div>
  </motion.div>
}
