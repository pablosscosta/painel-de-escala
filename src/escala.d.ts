// Vite alias for the schedule JSON (see vite.config.ts). Typed as unknown on purpose: the data
// only becomes a Schedule after validateSchedule checks it.
declare module '@escala' {
  const data: unknown;
  export default data;
}

// Same for the colleagues JSON: unknown until validateColleagues checks it.
declare module '@colegas' {
  const data: unknown;
  export default data;
}
