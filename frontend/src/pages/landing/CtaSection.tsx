import { CtaBanner } from '@/components/CtaBanner'
import { cta } from './content'

/** Spec §4.5: purple banner; side by side on tablet/desktop, stacked and centred on mobile. */
export function CtaSection() {
  return (
    <CtaBanner
      anchorId="get-started"
      titleId="cta-title"
      title={cta.title}
      description={cta.description}
      buttonLabel={cta.button}
    />
  )
}
