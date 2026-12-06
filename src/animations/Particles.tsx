import type { CSSProperties } from 'react'

export function Particles({ celebration }: { celebration: boolean }) {
  return <div key={String(celebration)} className={`particles ${celebration ? 'particles--party' : ''}`} aria-hidden="true">
    {Array.from({ length: celebration ? 25 : 23 }, (_, index) => {
      const style = {
        '--x': `${(index * 29 + 9) % 100}%`, '--size': `${celebration ? 10 + index % 10 : 4 + index % 5}px`,
        '--time': `${(celebration ? 8 : 15) + index % 8}s`, '--delay': `-${index * 1.71 % 19}s`,
      } as CSSProperties
      return <span key={index} style={style}>{celebration ? ['♥', '✦', '❄'][index % 3] : '•'}</span>
    })}
  </div>
}
