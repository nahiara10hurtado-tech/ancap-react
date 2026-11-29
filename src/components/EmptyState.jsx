/** Mensaje para listas vacías, con una acción opcional */
export default function EmptyState({ title, text, action }) {
  return (
    <div className="col-span-full rounded-2xl border border-dashed border-linea px-6 py-16 text-center">
      <p className="text-xl font-bold">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-gris">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
