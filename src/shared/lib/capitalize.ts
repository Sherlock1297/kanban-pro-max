/** Upper-cases the first letter: some locales write weekdays and months in lower case. */
export const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);
