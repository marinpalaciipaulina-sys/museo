export type ClassicQuote = {
  text: string
  author: string
  work: string
  source: string
}

// Fragmentos breves de obras clásicas en dominio público. Se conserva el texto de Wikisource.
export const classicQuotes: Record<number, ClassicQuote> = {
  3: {
    text: 'Esta tarde, mi bien, cuando te hablaba,',
    author: 'Sor Juana Inés de la Cruz',
    work: 'Esta tarde, mi bien',
    source: 'https://es.wikisource.org/wiki/Esta_tarde,_mi_bien',
  },
  4: {
    text: 'Por una mirada, un mundo; / Por una sonrisa, un cielo;',
    author: 'Gustavo Adolfo Bécquer',
    work: 'Rima XXIII',
    source: 'https://es.wikisource.org/wiki/Rima_XXIII',
  },
  5: {
    text: 'Para vivir me basta desearos, / para ser venturoso conoceros,',
    author: 'Lope de Vega',
    work: 'Ya no quiero más bien que sólo amaros',
    source: 'https://es.wikisource.org/wiki/Ya_no_quiero_m%C3%A1s_bien_que_s%C3%B3lo_amaros',
  },
  6: {
    text: 'Escrito está en mi alma vuestro gesto,',
    author: 'Garcilaso de la Vega',
    work: 'Soneto V',
    source: 'https://es.wikisource.org/wiki/Escrito_est%C3%A1_en_mi_alma_vuestro_gesto',
  },
  7: {
    text: 'y un mundo verteré de poesía, / de amor y de perfumes en tu sueño.',
    author: 'Olegario Víctor Andrade',
    work: 'La Creación',
    source: 'https://es.wikisource.org/wiki/La_Creaci%C3%B3n_%28Andrade%29',
  },
  8: {
    text: 'Poesía... eres tú.',
    author: 'Gustavo Adolfo Bécquer',
    work: 'Rima XXI',
    source: 'https://es.wikisource.org/wiki/Rima_XXI',
  },
  9: {
    text: 'Dos ecos que se confunden... / Eso son nuestras dos almas.',
    author: 'Gustavo Adolfo Bécquer',
    work: 'Rima XXIV',
    source: 'https://es.wikisource.org/wiki/Rima_XXIV',
  },
  10: {
    text: '¡Porque quiero mirarte, quiero verte / y tengo que decirte que te amo!',
    author: 'Carolina Coronado',
    work: 'El amor de los amores',
    source: 'https://es.wikisource.org/wiki/El_amor_de_los_amores',
  },
  11: {
    text: 'Al sol que os mira, por miraros miro,',
    author: 'Lope de Vega',
    work: 'Soneto 59',
    source: 'https://es.wikisource.org/wiki/Al_sol_que_os_mira%2C_por_miraros%2C_miro',
  },
  12: {
    text: '¡Te miro y soy feliz; y río y lloro,',
    author: 'Olegario Víctor Andrade',
    work: 'La Creación',
    source: 'https://es.wikisource.org/wiki/La_Creaci%C3%B3n_%28Andrade%29',
  },
  13: {
    text: 'Oigo flotando en olas de armonía / Rumor de besos y batir de alas;',
    author: 'Gustavo Adolfo Bécquer',
    work: 'Rima X',
    source: 'https://es.wikisource.org/wiki/Rima_X',
  },
  14: {
    text: 'Yo no nací sino para quereros;',
    author: 'Garcilaso de la Vega',
    work: 'Soneto V',
    source: 'https://es.wikisource.org/wiki/Escrito_est%C3%A1_en_mi_alma_vuestro_gesto',
  },
  16: {
    text: 'Se aproximan, y al besarse / Forman una sola llama;',
    author: 'Gustavo Adolfo Bécquer',
    work: 'Rima XXIV',
    source: 'https://es.wikisource.org/wiki/Rima_XXIV',
  },
}
