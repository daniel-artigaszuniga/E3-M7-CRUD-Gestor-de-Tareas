require("dotenv").config();
const { query } = require("./pool_db");

// INSERTAR TAREA
const insertarTarea = async (titulo, descripcion) => {
    try {
        const consulta = "INSERT INTO tareas (titulo, descripcion) VALUES ($1, $2)";
        const valores = [titulo, descripcion];

        const resultado = await query(consulta, valores);

        console.log(`Tarea "${titulo}" insertada con éxito. Filas afectadas: ${resultado.rowCount}`);
    } catch (error) {
        console.error("Error al insertar tarea:", error.message);
    }
};

// ACTUALIZAR TAREA
const actualizarTarea = async (id, nuevoTitulo, nuevaDescripcion) => {
    try {
        const consulta = "UPDATE tareas SET titulo = $1, descripcion = $2 WHERE id = $3";
        const valores = [nuevoTitulo, nuevaDescripcion, id];

        const resultado = await query(consulta, valores);

        console.log(`Tarea con ID ${id} actualizada. Filas afectadas: ${resultado.rowCount}`);
    } catch (error) {
        console.error("Error al actualizar tarea:", error.message);
    }
};

// ELIMINAR TAREA
const eliminarTarea = async (id) => {
    try {
        const consulta = "DELETE FROM tareas WHERE id = $1";
        const valores = [id];

        const resultado = await query(consulta, valores);

        console.log(`Tarea con ID ${id} eliminada. Filas afectadas: ${resultado.rowCount}`);
    } catch (error) {
        console.error("Error al eliminar tarea:", error.message);
    }
};

// FUNCIÓN PRINCIPAL
async function main() {
    await insertarTarea("Nueva Tarea", "Descripción de la nueva tarea.");
    await actualizarTarea(1, "Aprender PostgreSQL", "Completar todos los ejercicios.");
    await eliminarTarea(2);
}

main();