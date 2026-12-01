"use client"

import { useState } from "react"

/** YouTube leve: só a miniatura até a pessoa tocar (não pesa no carregamento). */
export function VideoLeve({ id, titulo }: { id: string; titulo: string }) {
  const [tocar, setTocar] = useState(false)
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
      {tocar ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={titulo}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setTocar(true)} className="group absolute inset-0" aria-label={`Reproducir: ${titulo}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#00D084] text-2xl text-black shadow-[0_0_30px_rgba(0,208,132,0.5)]">▶</span>
        </button>
      )}
    </div>
  )
}
