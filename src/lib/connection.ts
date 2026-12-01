type NetworkInformation = { saveData?: boolean; effectiveType?: string }

// Con ahorro de datos o una conexión lenta (2G o 3G) no vale la pena gastar bytes en páginas que quizá el visitante
// nunca abra: las precargas en segundo plano lo comprueban antes de pedir nada y compiten menos con lo que sí se ve.
// No depende del tipo de equipo: Chrome calcula `effectiveType` según lo que mide la conexión real, también en una
// PC con Wi-Fi o datos móviles flojos. Safari y Firefox no exponen este dato, ahí las precargas se hacen siempre.
export function isConnectionConstrained() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  const type = connection?.effectiveType
  return Boolean(connection?.saveData) || type === 'slow-2g' || type === '2g' || type === '3g'
}
