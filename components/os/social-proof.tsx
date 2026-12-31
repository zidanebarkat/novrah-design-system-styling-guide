import { AnimatedTooltip, type AnimatedTooltipItem } from '@/components/ui/animated-tooltip'

const PEOPLE: AnimatedTooltipItem[] = [
  { id: 1, name: 'John Doe', designation: 'Studio owner · Sétif', image: '/images/avatars/avatar-1.jpg' },
  { id: 2, name: 'Robert Johnson', designation: 'Master barber · Algiers', image: '/images/avatars/avatar-2.jpg' },
  { id: 3, name: 'Jane Smith', designation: 'Spa manager · Oran', image: '/images/avatars/avatar-3.jpg' },
  { id: 4, name: 'Emily Davis', designation: 'Beauty studio lead', image: '/images/avatars/avatar-4.jpg' },
  { id: 5, name: 'Tyler Durden', designation: 'Regional manager', image: '/images/avatars/avatar-5.jpg' },
  { id: 6, name: 'Dora', designation: 'Operations owner', image: '/images/avatars/avatar-6.jpg' },
]

export function SocialProof() {
  return (
    <div className="relative flex w-full items-center justify-center px-8 py-10">
      <div aria-hidden="true" className="proof-rule top-4 right-6 left-6 h-px" />
      <div aria-hidden="true" className="proof-rule right-6 bottom-4 left-6 h-px" />
      <div aria-hidden="true" className="proof-rule-y top-6 bottom-6 left-6 w-px" />
      <div aria-hidden="true" className="proof-rule-y top-6 right-6 bottom-6 w-px" />

      <div className="relative z-20 flex max-w-sm flex-col items-center">
        <AnimatedTooltip items={PEOPLE} />
        <p className="mt-5 text-center font-display text-[20px] leading-7 font-semibold text-on-surface">
          People love us
        </p>
        <p className="mt-2 max-w-sm text-center text-body-sm text-pretty text-on-surface-secondary">
          NOVRAH is trusted by thousands of operators across the world — be part of the community
          and join us.
        </p>
      </div>
    </div>
  )
}
