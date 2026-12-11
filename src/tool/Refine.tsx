import { useId, useState, type ReactNode } from 'react'

/** DialKit's chevron, as its selects and the step titles draw it. */
const CHEVRON = 'M6 9.5L12 15.5L18 9.5'

/**
 * A row named "Refine" that shows and hides what is under it, the color sliders (Toga, 2026-12-10: "make a show/hide
 * for the sliders and call it 'refine' for now"). Shut when the page loads, so step 1 reads as pack, then combination;
 * the sliders are the small adjustments after. Drawn like a step title's button, with the chevron turned to the side
 * while shut.
 */
export function Refine({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const bodyId = useId()
  return (
    <div className="tool-refine">
      <button type="button" className="tool-refine-toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((before) => !before)}>
        Adjust the combination
        <svg className="tool-step-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={CHEVRON} />
        </svg>
      </button>
      <div id={bodyId} className="tool-refine-body" hidden={!open}>
        {open && children}
      </div>
    </div>
  )
}
