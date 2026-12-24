/** Christmas dressing runs 1 December to 7 January, so it covers both 25 December and Egypt's 7 January. */
export const isChristmas = (d: Date) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7)

export const CHRISTMAS = isChristmas(new Date())
