/**
 * Diseño de las pantallas de acceso: foto a la izquierda
 * (solo en pantallas grandes) y formulario a la derecha.
 */
export default function AuthLayout({ image, title, text, wide = false, children }) {
  return (
    <div className={`grid min-h-screen ${wide ? 'lg:grid-cols-[2fr_3fr]' : 'lg:grid-cols-2'}`}>
      <aside className="relative hidden overflow-hidden bg-piedra lg:block">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className={`display ${wide ? 'max-w-sm text-4xl' : 'max-w-lg text-5xl'}`}>{title}</p>
          <p className={`mt-5 ${wide ? 'max-w-sm' : 'max-w-md text-lg'} text-white/80`}>{text}</p>
        </div>
      </aside>

      <main className={`flex justify-center px-6 py-12 sm:px-10 ${wide ? 'lg:items-center' : 'items-center'}`}>
        <div className={`w-full ${wide ? 'max-w-lg' : 'max-w-sm'}`}>{children}</div>
      </main>
    </div>
  )
}
