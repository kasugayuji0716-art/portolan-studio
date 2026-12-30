export const basePath = '/portolan-studio'
export const home = basePath + '/'
export const library = home + 'library/'
export const repo = 'https://github.com/kasugayuji0716-art/portolan-studio'
export const publicUrl = 'https://kasugayuji0716-art.github.io' + home
export const partUrl = (id: string) => library + encodeURIComponent(id) + '/'
export const groupUrl = (key: string) =>
  key ? library + 'category/' + encodeURIComponent(key) + '/' : library
export const jobUrl = (id: string) => home + 'record/' + encodeURIComponent(id) + '/'
