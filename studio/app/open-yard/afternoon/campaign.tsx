'use client'
import type { ComponentProps } from 'react'
import { EventControls } from '../../../Ready'
import { Campaign as Output } from '../../../../registry/v4/pages/Campaign'

export function Campaign(props: ComponentProps<typeof Output>) {
  return (
    <EventControls>
      <Output {...props} />
    </EventControls>
  )
}
