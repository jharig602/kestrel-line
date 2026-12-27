/** What people read out to each other. Raise NUMBER with every release. BUILD is the folder's own name, so two different builds never look alike. */
export const NUMBER = '1.77-preview';
export const BUILD = new URL('..', import.meta.url).pathname.split('/').filter(Boolean).at(-1) || 'here';
export const SHORT = /^game-/.test(BUILD) ? BUILD.slice(5, 9) : 'test';
