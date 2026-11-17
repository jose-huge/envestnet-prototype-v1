// True when the page is running inside the Mobile presentation's phone (?showcase=1).
export const IS_SHOWCASE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('showcase')
