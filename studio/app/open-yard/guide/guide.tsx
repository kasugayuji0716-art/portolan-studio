'use client'
import type { ComponentProps } from 'react'
import { EventControls } from '../../../Ready'
import { Guide as Output } from '../../../../registry/v4/pages/Guide'

export function Guide(props: ComponentProps<typeof Output>) {
  return (
    <EventControls>
      <Output {...props} />
    </EventControls>
  )
}
