// Cargamos las variables de entorno desde el archivo .env
require('dotenv').config()

// Importamos Pool desde el paquete pg para manejar conexiones a PostgreSQL
const { Pool } = require('pg')

// Creamos un pool de conexiones a la base de datos.
// El pool permite reutilizar conexiones en lugar de crear una nueva cada vez.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
})

/*
FUNCIÓN: realizarTransferencia

Esta función simula una transferencia bancaria entre dos cuentas.
Utiliza una TRANSACCIÓN SQL para garantizar que ambas operaciones
(restar saldo y sumar saldo) se ejecuten correctamente.

Si ocurre un error, se ejecuta un ROLLBACK para deshacer los cambios
y evitar inconsistencias en la base de datos.
*/

async function realizarTransferencia(cuentaOrigenId, cuentaDestinoId, monto) {

  // Obtenemos un cliente del pool para controlar manualmente la transacción
  const client = await pool.connect()

  try {

    // Iniciamos la transacción
    await client.query('BEGIN')

    // Paso 1: verificar el saldo actual de la cuenta de origen
    const consultaSaldo = `
      SELECT saldo
      FROM cuentas
      WHERE id = $1
    `

    const resultadoSaldo = await client.query(consultaSaldo, [cuentaOrigenId])
    const saldoActual = resultadoSaldo.rows[0].saldo

    console.log(`Saldo actual de la cuenta ${cuentaOrigenId}: $${saldoActual}`)

    // Paso 2: verificar si hay saldo suficiente
    if (saldoActual < monto) {
      throw new Error('Saldo insuficiente para realizar la transferencia')
    }

    // Paso 3: restar el monto a la cuenta de origen
    const restarSaldo = `
      UPDATE cuentas
      SET saldo = saldo - $1
      WHERE id = $2
    `

    await client.query(restarSaldo, [monto, cuentaOrigenId])

    // Paso 4: sumar el monto a la cuenta de destino
    const sumarSaldo = `
      UPDATE cuentas
      SET saldo = saldo + $1
      WHERE id = $2
    `

    await client.query(sumarSaldo, [monto, cuentaDestinoId])

    // Si todo salió bien, confirmamos la transacción
    await client.query('COMMIT')

    console.log(`Transferencia realizada con éxito: $${monto} desde cuenta ${cuentaOrigenId} hacia cuenta ${cuentaDestinoId}`)

  } catch (error) {

    // Si ocurre cualquier error, deshacemos todos los cambios realizados
    await client.query('ROLLBACK')

    console.error("Error en la transferencia. Se realizó ROLLBACK")
    console.error(error.message)

  } finally {

    // Liberamos el cliente para devolverlo al pool
    client.release()

  }
}

/*
FUNCIÓN PRINCIPAL

Aquí probamos dos escenarios:

1) Transferencia exitosa
   Juan Pérez (cuenta 1) → María López (cuenta 2)

2) Transferencia fallida
   María López intenta transferir más dinero del que tiene
   Esto provoca un error y se ejecuta ROLLBACK
*/

async function main() {

  try {

    console.log("------ Transferencia válida ------")

    // Transferencia exitosa
    await realizarTransferencia(1, 2, 100)

    console.log("\n------ Transferencia con saldo insuficiente ------")

    // Transferencia fallida (debería activar ROLLBACK)
    await realizarTransferencia(2, 1, 600)

  } catch (error) {

    console.error("Error en main:", error)

  } finally {

    // Cerramos el pool de conexiones cuando termina el programa
    await pool.end()

  }

}

// Ejecutamos el programa
main()