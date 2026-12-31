import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach the merger the NOVRAH type scale so `text-label-lg` etc. are treated as font sizes, not colors.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display',
        'headline-lg',
        'headline-md',
        'title-lg',
        'title-md',
        'body-md',
        'body-sm',
        'label-lg',
        'label-sm',
        'eyebrow',
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
