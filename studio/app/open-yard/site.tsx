'use client'
import type { ComponentProps } from 'react'
import { EventControls } from '../../Ready'
import { Site as Output } from '../../../registry/v4/pages/Site'

export function Site(props: ComponentProps<typeof Output>) {
  return (
    <EventControls>
      <Output {...props} />
    </EventControls>
  )
}
