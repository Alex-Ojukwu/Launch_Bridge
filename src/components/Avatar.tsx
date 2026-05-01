interface AvatarProps {
  src?: string | null
  name?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  rounded?: 'full' | 'xl'
}

const SIZE_CLASSES = {
  xs: 'w-6 h-6',
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-10 h-10',
  xl: 'w-24 h-24',
}

function SilhouetteSVG() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-[60%] h-[60%]" aria-hidden>
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
    </svg>
  )
}

export default function Avatar({ src, name, size = 'md', className = '', rounded = 'full' }: AvatarProps) {
  const sizeClass = SIZE_CLASSES[size]
  const roundedClass = rounded === 'full' ? 'rounded-full' : 'rounded-xl'
  const base = `${sizeClass} ${roundedClass} bg-primary/10 flex items-center justify-center shrink-0 overflow-hidden text-primary`

  if (src) {
    return (
      <div className={`${sizeClass} ${roundedClass} shrink-0 overflow-hidden ${className}`}>
        <img src={src} alt={name ?? ''} className="w-full h-full object-cover" />
      </div>
    )
  }

  const initials = name
    ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : null

  return (
    <div className={`${base} ${className}`}>
      {initials
        ? <span className="font-bold text-[40%] leading-none select-none">{initials}</span>
        : <SilhouetteSVG />
      }
    </div>
  )
}
