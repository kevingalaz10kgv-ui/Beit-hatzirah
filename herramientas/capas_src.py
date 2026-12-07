# Capas del mapa: geografía física (etiquetas), territorios de las tribus, reinos e imperios.
# Las posiciones de las etiquetas son solo lugares de escritura sobre el mapa; las zonas son aproximadas.
# Etiquetas físicas: (texto, hebreo o '', lat, lon, clase, zoom mínimo)
FISICA = [
  ('Mar Grande', 'הַיָּם הַגָּדוֹל', 33.6, 31.2, 'mar', 4), ('(Mediterráneo)', '', 33.25, 31.2, 'mar2', 5),
  ('Mar Salado', 'יָם הַמֶּלַח', 31.45, 35.47, 'agua', 7.4),
  ('Mar de Kinéret', 'יָם כִּנֶּרֶת', 32.83, 35.59, 'agua', 8),
  ('Mar Rojo', '', 27.2, 34.6, 'mar', 4.5), ('Golfo de Suez', '', 28.9, 32.95, 'agua', 6.2), ('Golfo de Elat', '', 28.9, 34.68, 'agua', 6.2),
  ('Mar Egeo', '', 38.6, 25.1, 'mar', 4.5), ('Mar Adriático', '', 42.6, 15.5, 'mar', 4.5), ('Mar Tirreno', '', 39.8, 12.4, 'mar', 4.5), ('Mar Jónico', '', 37.2, 18.8, 'mar', 4.5),
  ('Golfo Pérsico', '', 28.4, 50.4, 'mar', 4.5),
  ('Río Jordán', 'יַרְדֵּן', 32.3, 35.54, 'rio', 8.3), ('Río Nilo', 'יְאֹר', 27.7, 30.85, 'rio', 5),
  ('Río Éufrates', 'פְּרָת', 34.45, 41.2, 'rio', 5), ('Río Tigris', 'חִדֶּקֶל', 34.9, 43.65, 'rio', 5),
  ('Arroyo Yaboq', 'יַבֹּק', 32.21, 35.85, 'rio', 9), ('Arroyo Arnón', 'אַרְנוֹן', 31.45, 35.78, 'rio', 9),
  ('Monte Jermón', 'חֶרְמוֹן', 33.42, 35.86, 'monte', 7.5), ('Monte Guilboa', 'גִּלְבֹּעַ', 32.45, 35.41, 'monte', 9),
  ('Líbano', 'לְבָנוֹן', 34.1, 35.95, 'monte', 6.5), ('Monte Seír', 'שֵׂעִיר', 30.3, 35.45, 'monte', 7),
  ('Négev', '', 30.75, 34.75, 'region', 6.5), ('Desierto de Judea', '', 31.55, 35.3, 'region', 8.4), ('Aravá', '', 30.5, 35.15, 'region', 7.4),
  ('Desierto de Parán', 'פָּארָן', 30.1, 34.2, 'region', 6.8), ('Desierto de Shur', 'שׁוּר', 30.55, 33.4, 'region', 6.8),
  ('Sinaí', '', 29.1, 33.6, 'region2', 5.5), ('Egipto', 'מִצְרַיִם', 28.6, 30.2, 'region2', 4.5),
  ('Canaán', '', 31.95, 34.85, 'region2', 5.6), ('Arabia', '', 28.2, 38.6, 'region2', 4.5), ('Desierto de Siria', '', 32.6, 39.2, 'region', 5),
  ('Mesopotamia', '', 34.0, 42.6, 'region2', 4.5), ('Aram', 'אֲרָם', 34.5, 37.1, 'region2', 5.4),
  ('Asia Menor', '', 38.8, 32.5, 'region2', 4.5), ('Grecia', '', 39.4, 21.9, 'region2', 4.5), ('Italia', '', 41.9, 14.7, 'region2', 4.5),
  ('Chipre (Kitim)', '', 34.95, 33.2, 'region', 5.5), ('Creta', '', 35.05, 24.9, 'region', 5.5),
  ('Galilea', '', 32.92, 35.33, 'region', 7.6), ('Samaria', '', 32.25, 35.08, 'region', 8), ('Judea', '', 31.6, 34.98, 'region', 8),
  ('Guilad', 'גִּלְעָד', 32.25, 35.95, 'region', 7.4), ('Bashán', 'בָּשָׁן', 32.85, 36.2, 'region', 7.2), ('Moav', 'מוֹאָב', 31.35, 35.85, 'region', 7),
  ('Edom', 'אֱדוֹם', 30.55, 35.62, 'region', 7), ('Amón', 'עַמּוֹן', 31.95, 36.15, 'region', 7.4), ('Fenicia', '', 33.6, 35.45, 'region', 7.2),
  ('Filistea', '', 31.55, 34.55, 'region', 7.6), ('Shefelá', '', 31.65, 34.86, 'region', 9), ('Llanura de Sharón', 'שָׁרוֹן', 32.35, 34.88, 'region', 8.6),
  ('Valle de Yizreel', '', 32.62, 35.25, 'region', 8.6), ('Decápolis', '', 32.6, 35.82, 'region', 8.2),
]
# Territorios de las tribus (Yehoshúa 13–19): centro aproximado, radio en km y referencia del texto
TRIBUS = [
  ('Rubén', 31.62, 35.84, 22, 'JOS 13:15'), ('Gad', 32.1, 35.72, 22, 'JOS 13:24'), ('Media Menashé (este)', 32.75, 35.95, 32, 'JOS 13:29'),
  ('Yehudá', 31.42, 35.0, 30, 'JOS 15:1'), ('Shimón', 31.22, 34.8, 16, 'JOS 19:1'), ('Binyamín', 31.86, 35.3, 11, 'JOS 18:11'),
  ('Dan (primero)', 31.82, 34.93, 12, 'JOS 19:40'), ('Dan (en el norte)', 33.22, 35.62, 7, 'JDG 18:29'), ('Efráyim', 32.06, 35.15, 14, 'JOS 16:5'),
  ('Menashé (oeste)', 32.38, 35.12, 18, 'JOS 17:7'), ('Isajar', 32.6, 35.45, 12, 'JOS 19:17'), ('Zevulún', 32.75, 35.28, 10, 'JOS 19:10'),
  ('Asher', 33.0, 35.15, 16, 'JOS 19:24'), ('Naftalí', 33.0, 35.5, 15, 'JOS 19:32'),
]
# Reinos de Israel y Judá (reino dividido): etiquetas y franja fronteriza aproximada en Binyamín
REINOS = {
  'etiquetas': [('Israel (reino del norte)', 32.45, 35.3), ('Judá (reino del sur)', 31.45, 35.05)],
  'frontera': [[34.95, 31.9], [35.2, 31.9], [35.33, 31.88], [35.5, 31.86]],
  'capitales': ['shomron', 'tirtza', 'shejem', 'jerusalen'],
  'vecinos': [('Aram', 33.6, 36.4), ('Amón', 31.95, 36.15), ('Moav', 31.3, 35.85), ('Edom', 30.5, 35.6), ('Filistea', 31.55, 34.5), ('Fenicia', 33.5, 35.4)],
  'nota': 'Reconstrucción aproximada del reino dividido (desde c. 930 a. e. c.). La frontera pasó por Binyamín y cambió con el tiempo: Bet-El quedó en Israel; Ramá, Gueva y Mitzpá fueron disputadas (Melajim I 15:17–22).',
}
# Imperios: descripción aproximada (sin fronteras dibujadas); capitales y núcleo
IMPERIOS = [
  ('egipto', 'Egipto (Reino Nuevo)', 'c. 1550–1070 a. e. c.', 26.5, 31.0, ['ramses'],
   'Con Tutmosis III llegó en campaña hasta el Éufrates; Canaán fue provincia con guarniciones (Gaza, Yafo, Bet-Sheán). Tras Qadesh, la frontera norte quedó aproximadamente en Siria central.'),
  ('asiria', 'Asiria (imperio neoasirio)', 's. IX–VII a. e. c.', 36.0, 43.3, ['ninive'],
   'En su máxima extensión abarcó Mesopotamia, el norte de Siria, el Levante y, brevemente, Egipto (c. 671–656 a. e. c.). Israel cayó en el 722/720; Judá fue vasallo.'),
  ('babilonia', 'Babilonia (imperio neobabilónico)', '626–539 a. e. c.', 32.3, 44.4, ['babel', 'carquemis'],
   'Tras Karkemish (605 a. e. c.) dominó Mesopotamia, Siria y el Levante hasta la frontera de Egipto.'),
  ('persia', 'Persia (imperio aqueménida)', '539–330 a. e. c.', 32.2, 50.5, ['shushan', 'babel'],
   'Desde el Egeo y Egipto hasta el Indo. Yehud era una pequeña provincia de la satrapía «Más allá del Río».'),
  ('roma', 'Roma (siglo I)', 'siglo I e. c.', 39.0, 21.0, ['roma', 'cesarea', 'antioquia'],
   'Dominaba todo el Mediterráneo: provincias de Siria, Judea, Egipto, Asia, Galacia, Cilicia, Macedonia y Acaya; frontera oriental con Partia hacia el Éufrates.'),
]
