export type Moment = {
  image: number
  date: string
  title: string
  note: string
  room: number
  bearLine?: string
}

export const moments: Moment[] = [
  {
    image: 3,
    date: '14 diciembre 2025',
    title: 'La primera conversación',
    note: 'Un mensaje sencillo que terminó abriendo una historia enorme.',
    room: 0,
    bearLine: 'Desde aquel primer mensaje, supe que quería seguir hablando contigo.',
  },
  {
    image: 4,
    date: '17 diciembre 2025',
    title: 'El primer encuentro',
    note: 'El momento en que conocerte dejó de ser una idea y se volvió recuerdo.',
    room: 0,
    bearLine: 'Aún recuerdo cómo me sentí cuando te vi por primera vez, mi amor.',
  },
  {
    image: 5,
    date: '27 diciembre 2025',
    title: 'Nando',
    note: 'Nando, el osito de peluche que tiene su propio lugar en nuestra historia.',
    room: 0,
    bearLine: 'Nando guarda un pedacito de nuestra historia; mi abrazo favorito sigue siendo el tuyo.',
  },
  {
    image: 6,
    date: '27 diciembre 2025',
    title: 'La primera carta',
    note: 'El coqueteo escrito: palabras que todavía guardan su magia.',
    room: 1,
    bearLine: 'Volvería a escribirte aquella carta solo para verte sonreír otra vez.',
  },
  {
    image: 7,
    date: '21 enero 2026',
    title: 'El primer ramo',
    note: 'Un futuro que empezó a germinar entre flores.',
    room: 1,
    bearLine: 'Las flores se marchitan, pero lo que siento por ti sigue floreciendo.',
  },
  {
    image: 8,
    date: '31 enero – 14 febrero 2026',
    title: 'Días que guardamos',
    note: 'Pequeños gestos que se fueron convirtiendo en nuestro lenguaje.',
    room: 1,
    bearLine: 'Tus pequeños gestos se volvieron mi manera favorita de sentirme amado.',
  },
  {
    image: 9,
    date: '13 febrero – 12 marzo 2026',
    title: 'Un tiempo para nosotros',
    note: 'Momentos que quisiéramos pausar para quedarnos un ratito más.',
    room: 2,
    bearLine: 'Si pudiera detener el tiempo, elegiría uno de esos días a tu lado.',
  },
  {
    image: 10,
    date: '26 marzo 2026',
    title: 'Mi primer cumpleaños a tu lado',
    note: 'Una celebración con un oso, dibujos y el cariño que hizo especial ese día.',
    room: 2,
    bearLine: 'El mejor regalo de aquel cumpleaños fue celebrarlo contigo.',
  },
  {
    image: 11,
    date: '4 – 28 abril 2026',
    title: 'Seguir descubriéndonos',
    note: 'Caminatas, dibujos, planes y nuevas razones para elegirnos.',
    room: 2,
    bearLine: 'Me enamora que sigamos descubriendo algo nuevo el uno del otro.',
  },
  {
    image: 12,
    date: '22 mayo – 20 junio 2026',
    title: 'Lo cotidiano también florece',
    note: 'La vida compartida hecha de risas, sobremesas y detalles pequeños.',
    room: 2,
    bearLine: 'Contigo, hasta lo más cotidiano se parece a una historia de amor.',
  },
  {
    image: 13,
    date: '22 junio – 8 agosto 2026',
    title: 'Nuestra gente, nuestros días',
    note: 'Los momentos felices se hacen más grandes cuando los compartimos.',
    room: 3,
    bearLine: 'Me encanta vivir estos días contigo y compartirlos con quienes queremos.',
  },
  {
    image: 14,
    date: '18 agosto – 6 septiembre 2026',
    title: 'Lo que guardamos',
    note: 'Fotografías, notas y objetos que ya tienen un lugar en nosotros.',
    room: 3,
    bearLine: 'Guardo cada nota y cada foto porque todas me llevan de vuelta a ti.',
  },
  {
    image: 16,
    date: '19 – 26 septiembre 2026',
    title: 'Seguir construyendo',
    note: 'Dibujos, flores y días que quisiéramos volver a mirar dentro de muchos años.',
    room: 3,
    bearLine: 'Quiero que sigamos escribiendo juntos las páginas que aún nos esperan.',
  },
]

export const reasons = [
  'Me haces reír incluso en los días más pesados.',
  'Me escuchas con el corazón.',
  'Puedo ser yo misma cuando estoy contigo.',
  'Tu forma de cuidar a quienes amas.',
  'La calma que siento cuando me abrazas.',
  'Cómo celebras mis pequeñas alegrías.',
  'Tu manera única de ver el mundo.',
  'Me animas a creer más en mí.',
  'Los recuerdos sencillos que hacemos juntos.',
  'Tu sonrisa, que siempre mejora mi día.',
  'Cómo conviertes lo cotidiano en algo especial.',
  'La confianza y complicidad que compartimos.',
  'Todo lo que todavía quiero descubrir a tu lado.',
  'Porque, entre tantas personas, te volvería a elegir a ti.',
]

export const rooms = [
  {
    eyebrow: 'Sala I · El comienzo',
    title: 'La primera mirada',
    description:
      'Un mensaje, el primer encuentro y Nando: las primeras páginas de nuestra historia.',
  },
  {
    eyebrow: 'Sala II · Nuestros detalles',
    title: 'Aprender nuestro idioma',
    description: 'La primera carta, las flores y los gestos que empezaron a ser solo nuestros.',
  },
  {
    eyebrow: 'Sala III · Días compartidos',
    title: 'La belleza de cada día',
    description: 'Cumpleaños, caminatas, dibujos y momentos que quisiéramos volver a vivir.',
  },
  {
    eyebrow: 'Sala IV · Seguir juntos',
    title: 'Todo lo que guardamos',
    description: 'Nuestra gente, las fotografías y los días que seguimos construyendo.',
  },
]
