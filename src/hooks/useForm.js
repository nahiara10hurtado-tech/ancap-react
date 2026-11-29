import { useCallback, useState } from 'react'

/**
 * Manejo sencillo de formularios.
 * - values: valores de los campos
 * - errors: mensajes de error por campo
 * - handleChange(campo): función para el onChange de un input
 * - showErrors(errores): muestra los errores y lleva el foco al primero.
 *   Devuelve true si no hay errores.
 */
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const setField = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    // Al corregir un campo se quita su mensaje de error
    setErrors((current) => (current[name] ? { ...current, [name]: '' } : current))
  }, [])

  const handleChange = (name) => (event) => setField(name, event.target.value)

  const showErrors = (newErrors) => {
    setErrors(newErrors)
    const first = Object.keys(newErrors)[0]
    if (first) document.getElementById(first)?.focus()
    return !first
  }

  return { values, setValues, setField, errors, handleChange, showErrors }
}
