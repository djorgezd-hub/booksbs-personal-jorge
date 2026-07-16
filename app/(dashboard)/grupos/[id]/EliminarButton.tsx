'use client'

export function EliminarButton({ assignmentId }: { assignmentId: string }) {
  return (
    <form
      action="/api/examenes/eliminar-asignacion"
      method="POST"
      onSubmit={(e) => {
        if (!confirm('¿Estás seguro? Se eliminarán todos los resultados de los alumnos.')) {
          e.preventDefault()
        }
      }}
    >
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <button
        type="submit"
        className="text-sm font-medium text-red-600 hover:text-red-500"
      >
        Eliminar
      </button>
    </form>
  )
}
