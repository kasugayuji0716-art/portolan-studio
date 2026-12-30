// The browser, server-rendered catalog and the viewport audit share the same list.
export const demoIds = [
  'TimeSlot',
  'ChoiceGroup',
  'PhotoTrigger',
  'Panel',
  'ActionButton',
  'CarouselControls',
  'PhotoCarousel',
  'Disclosure',
  'PlanButton',
  'IconButton',
] as const
export type DemoId = (typeof demoIds)[number]
export const hasExample = (id: string): id is DemoId => demoIds.some((key) => key === id)
