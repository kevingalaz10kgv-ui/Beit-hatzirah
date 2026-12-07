# Fuente de autor de los lugares de «Recorridos bíblicos» (Beit Hatzirah).
# Coordenadas e identificaciones: OpenBible.info «Bible Geocoding Data» (CC BY 4.0), elegidas por nombre de sitio.
# Niveles: A identificado arqueológicamente · B ubicación conocida · C localización tradicional ·
#          D ubicación discutida · E reconstrucción hipotética · R región (sin límites precisos)
# Hebreo: k = número del léxico (texto masorético); h = forma del Brit Hadashá hebreo (Delitzsch).
# Campos: id, ob (OpenBible), pick (sitio elegido), es, heb, nivel, tipo, region, desc, personas, refs, alt (sitios alternativos)
P = []
def L(id, ob, pick, es, heb, nivel, tipo, region, desc, personas, refs, alt=()):
    P.append(dict(id=id, ob=ob, pick=pick, es=es, heb=heb, nivel=nivel, tipo=tipo, region=region, desc=desc, personas=personas, refs=refs, alt=list(alt)))

# ---------------- Patriarcas ----------------
L('ur', 'Ur 1', 'Ur 2', 'Ur de los caldeos', 'k218', 'A', 'ciudad', 'Mesopotamia',
  'Ciudad del sur de Mesopotamia identificada con Tell el-Muqayyar (Irak) por inscripciones halladas en 1853–54 y excavada por Leonard Woolley (1922–1934). De allí salió la familia de Téraj. Una propuesta minoritaria (C. H. Gordon, 1958) la buscó en el norte, cerca de Jarán.',
  ['Téraj', 'Avram', 'Saray', 'Lot'], ['GEN 11:28', 'GEN 11:31', 'GEN 15:7', 'NEH 9:7'], [('Urfa', 'E', 'Propuesta minoritaria de una «Ur del norte» (C. H. Gordon, 1958).')])
L('haran', 'Haran', 'Harran', 'Jarán', 'k2771', 'B', 'ciudad', 'Aram-Naharáyim',
  'Ciudad de la Alta Mesopotamia (Harran, Turquía), con continuidad de nombre. Allí se estableció Téraj; desde allí partió Avram hacia Canaán, y allí vivió Laván, a cuya casa llegó Yaakov.',
  ['Téraj', 'Avram', 'Laván', 'Rivká', 'Yaakov', 'Rajel', 'Leá'], ['GEN 11:31', 'GEN 12:4', 'GEN 27:43', 'GEN 28:10', 'GEN 29:4'])
L('shejem', 'Shechem', 'Tell Balatah', 'Shejem', 'k7927', 'A', 'ciudad', 'Samaria',
  'Ciudad cananea e israelita en Tell Balata, entre los montes Ebal y Guerizim; excavada por E. Sellin y G. E. Wright. Primera parada de Avram en Canaán; allí Yehoshúa renovó el pacto y allí se dividió el reino.',
  ['Avram', 'Yaakov', 'Diná', 'Yosef', 'Yehoshúa', 'Rejavam', 'Yarov’am'], ['GEN 12:6', 'GEN 33:18', 'JOS 24:1', 'JOS 24:32', '1KI 12:1', '1KI 12:25'])
L('betel', 'Bethel 1', 'Beitin', 'Bet-El', 'k1008', 'B', 'ciudad', 'Benjamín',
  'Identificada habitualmente con Beitin, al norte de Jerusalén (W. F. Albright, J. L. Kelso). Avram levantó un altar entre Bet-El y Ai; Yaakov soñó allí con la escalera; Yarov’am puso allí uno de sus becerros.',
  ['Avram', 'Yaakov', 'Shmuel', 'Yarov’am', 'Eliyahu', 'Elishá', 'Amós'], ['GEN 12:8', 'GEN 28:19', 'GEN 35:6', '1SA 7:16', '1KI 12:29', '2KI 2:2'], [('Al Bira', 'E', 'Propuesta minoritaria (D. Livingston).')])
L('ai', 'Ai 1', 'Et Tell', 'Ai', 'k5857', 'D', 'ciudad', 'Benjamín',
  'Su ubicación se discute. La propuesta clásica es et-Tell, pero allí no hay ocupación de la época de Yehoshúa; otros proponen Khirbet el-Maqatir. Avram acampó entre Bet-El y Ai.',
  ['Avram', 'Yehoshúa', 'Ajan'], ['GEN 12:8', 'GEN 13:3', 'JOS 7:2', 'JOS 8:1'], [('Maqatir', 'E', 'Propuesta de B. Wood y S. Stripling; no aceptada por la mayoría.')])
L('hevron', 'Hebron', 'Tel Rumeida', 'Jevrón', 'k2275', 'B', 'ciudad', 'Judea',
  'La ciudad antigua está en Tel Rumeida. También se llamó Kiryat Arbá. Allí vivieron los patriarcas y allí David reinó siete años y medio sobre Yehudá.',
  ['Avraham', 'Sará', 'Itzjak', 'Yaakov', 'Kalev', 'David'], ['GEN 13:18', 'GEN 23:2', 'GEN 35:27', 'JOS 14:13', '2SA 2:1', '2SA 5:5'])
L('mamre', 'Mamre', 'Ramat el Khalil', 'Mamré', 'k4471', 'C', 'sitio', 'Judea',
  'Lugar junto a Jevrón donde Avraham acampó y recibió a los tres visitantes. La tradición lo sitúa en Ramat el-Jalil, con un recinto herodiano.',
  ['Avraham', 'Sará'], ['GEN 13:18', 'GEN 18:1', 'GEN 35:27'])
L('majpela', 'Machpelah', 'Cave of the Patriarchs', 'Cueva de Majpelá', 'k4375', 'C', 'sitio', 'Judea',
  'Cueva comprada por Avraham a Efrón el hitita como sepultura familiar. La tradición la sitúa bajo el recinto herodiano de Jevrón.',
  ['Avraham', 'Sará', 'Itzjak', 'Rivká', 'Yaakov', 'Leá'], ['GEN 23:19', 'GEN 25:9', 'GEN 49:30', 'GEN 50:13'])
L('beersheva', 'Beersheba 1', 'Tel Beer Sheva', 'Beer-Sheva', 'k884', 'B', 'ciudad', 'Négev',
  'Pozo y ciudad del Négev. Tel Beer-Sheva, excavado por Y. Aharoni, es una ciudad de la Edad del Hierro; el lugar exacto de la época patriarcal se discute. Marcaba el límite sur de Israel («desde Dan hasta Beer-Sheva»).',
  ['Avraham', 'Itzjak', 'Yaakov', 'Eliyahu'], ['GEN 21:31', 'GEN 26:23', 'GEN 28:10', 'GEN 46:1', '1KI 19:3'], [('Bir es Seba', 'D', 'Zona de la ciudad moderna, propuesta para la Beer-Sheva patriarcal.')])
L('guerar', 'Gerar', 'Tel Haror', 'Guerar', 'k1642', 'D', 'ciudad', 'Négev occidental',
  'Ciudad del rey Avimélej. Suele identificarse con Tel Haror (Y. Aharoni; excavada por E. Oren), aunque se han propuesto otros sitios.',
  ['Avraham', 'Itzjak', 'Avimélej'], ['GEN 20:1', 'GEN 26:1', 'GEN 26:6'], [('Tell esh Sharia', 'E', 'Otra propuesta.')])
L('rejovot', 'Rehoboth 1', 'Ruheibeh', 'Rejovot', 'k7344', 'E', 'pozo', 'Négev',
  'Pozo que cavó Itzjak después de las disputas de Ések y Sitná. Por el nombre se relaciona con Rujeibe (Rejovot ba-Négev), pero no está identificado.',
  ['Itzjak'], ['GEN 26:22'])
L('moria', 'Moriah', 'Mount Moriah', 'Monte Moriá', 'k4179', 'C', 'monte', 'Jerusalén',
  'Bereshit 22 habla de «la tierra de Moriá». Divré Hayamim II 3:1 identifica el monte Moriá con el lugar donde Shlomó construyó el Templo.',
  ['Avraham', 'Itzjak', 'David', 'Shlomó'], ['GEN 22:2', '2CH 3:1'])
L('majanayim', 'Mahanaim', 'Tell edh Dhahab el Gharbi', 'Majanáyim', 'k4266', 'D', 'ciudad', 'Guilad',
  'Lugar donde Yaakov vio a los ángeles al volver de Jarán; luego, refugio de Ish-Boshet y de David. Se propone uno de los Tulul edh-Dhahab, junto al Yaboq; la identificación se discute.',
  ['Yaakov', 'Ish-Boshet', 'David'], ['GEN 32:3', '2SA 2:8', '2SA 17:24'])
L('penuel', 'Penuel', 'Tell edh Dhahab esh Sherqiyeh', 'Penuel', 'k6439', 'D', 'ciudad', 'Guilad',
  'Junto al vado del Yaboq, donde Yaakov luchó toda la noche y recibió el nombre de Israel. Se propone Tell edh-Dhahab esh-Sherqiyeh; se discute.',
  ['Yaakov', 'Guidón', 'Yarov’am'], ['GEN 32:31', 'JDG 8:8', '1KI 12:25'])
L('sukot-y', 'Succoth 1', 'Tell Deir Alla', 'Sucot (valle del Jordán)', 'k5523', 'D', 'ciudad', 'Valle del Jordán',
  'Lugar donde Yaakov construyó cabañas para su ganado. La identificación más extendida es Tell Deir Alla; se discute frente a Tell el-Ekhsas.',
  ['Yaakov', 'Guidón'], ['GEN 33:17', 'JDG 8:5'], [('Tell el Ekhsas', 'D', 'Alternativa propuesta.')])
L('dotan', 'Dothan', 'Tel Dotan', 'Dotán', 'k1886', 'B', 'ciudad', 'Samaria',
  'Tel Dotán, al norte de Shejem (excavado por J. Free). Allí los hermanos de Yosef lo vendieron; allí Elishá vio el ejército de fuego.',
  ['Yosef', 'Elishá'], ['GEN 37:17', '2KI 6:13'])
L('gosen', 'Goshen 1', None, 'Gosén', 'k1657', 'R', 'region', 'Egipto',
  'Región del Delta oriental del Nilo donde se estableció la familia de Yaakov. Suele relacionarse con el Wadi Tumilat y la zona de Qantir; sus límites no se conocen.',
  ['Yaakov', 'Yosef'], ['GEN 45:10', 'GEN 46:28', 'GEN 47:27', 'EXO 8:22'])
L('egipto', 'Egypt', None, 'Egipto', 'k4714', 'R', 'region', 'Egipto',
  'El valle y el delta del Nilo. Destino de Avram en tiempo de hambre, de Yosef y de la familia de Yaakov; tierra de la esclavitud de la que salió Israel.',
  ['Avram', 'Yosef', 'Yaakov', 'Moshé', 'Yirmeyahu', 'Yosef y Miryam'], ['GEN 12:10', 'GEN 39:1', 'GEN 46:6', 'EXO 1:8', 'MAT 2:14'])
L('beitlejem', 'Bethlehem 1', 'Bethlehem', 'Beit Léjem', 'k1035', 'B', 'ciudad', 'Judea',
  'Ciudad de Yehudá, también llamada Efrata. Cerca de ella murió Rajel; allí vivieron Rut y Boaz, nació David y nació Yahshúa.',
  ['Rajel', 'Rut', 'Boaz', 'David', 'Yahshúa'], ['GEN 35:19', 'RUT 1:19', '1SA 16:1', 'MIC 5:1', 'LUK 2:4', 'MAT 2:1'])
L('jerusalen', 'Jerusalem', 'Jerusalem', 'Jerusalén', 'k3389', 'A', 'ciudad', 'Jerusalén',
  'Ciudad jebusea conquistada por David y convertida en capital; allí Shlomó construyó el Templo. Centro de la vida de Israel, del ministerio final de Yahshúa y de la primera comunidad de sus talmidim.',
  ['Malki-Tzedek', 'David', 'Shlomó', 'Yeshayahu', 'Yirmeyahu', 'Nejemyá', 'Yahshúa', 'Kefa', 'Yaakov'], ['GEN 14:18', '2SA 5:6', '1KI 6:1', '2KI 25:9', 'NEH 2:11', 'LUK 19:41', 'ACT 2:5'])

# ---------------- Éxodo ----------------
L('ramses', 'Rameses', 'Qantir', 'Ramsés', 'k7486', 'A', 'ciudad', 'Egipto',
  'Pi-Ramsés, capital de Ramsés II en el Delta oriental, identificada en Qantir junto a Avaris (Tell el-Dab’a; excavaciones de M. Bietak y E. Pusch). Punto de partida del éxodo según el texto.',
  ['Moshé', 'Aharón'], ['EXO 1:11', 'EXO 12:37', 'NUM 33:3'])
L('pitom', 'Pithom', 'Tell er Retaba', 'Pitom', 'k6619', 'D', 'ciudad', 'Egipto',
  'Ciudad de almacenamiento construida por los israelitas. Se discute entre Tell el-Retaba y Tell el-Maskhuta, en el Wadi Tumilat.',
  [], ['EXO 1:11'], [('Tell el Maskhuta', 'D', 'Identificación de É. Naville (1885).')])
L('sukot', 'Succoth 2', 'Tell el Maskhuta', 'Sucot (Egipto)', 'k5523', 'D', 'ciudad', 'Egipto',
  'Primera etapa al salir de Ramsés. Suele equipararse con la Tjeku egipcia, en el Wadi Tumilat (a menudo Tell el-Maskhuta).',
  ['Moshé'], ['EXO 12:37', 'EXO 13:20', 'NUM 33:5'])
L('pihajirot', 'Pi-hahiroth', 'Baal-zephon', 'Pi-Hajirot', 'k6367', 'E', 'sitio', 'Egipto',
  'Lugar del campamento junto al mar, «entre Migdol y el mar, frente a Baal-Tzefón». No está identificado; se proponen la zona de los lagos o la barra del lago Sirbónico.',
  ['Moshé'], ['EXO 14:2', 'NUM 33:7'])
L('mara', 'Marah', 'Ain Hawarah', 'Mará', 'k4785', 'C', 'fuente', 'Sinaí',
  'Aguas amargas que se volvieron dulces, tras tres días por el desierto de Shur. La ruta tradicional la sitúa en Ain Hawara.',
  ['Moshé'], ['EXO 15:22', 'EXO 15:23'])
L('elim', 'Elim', 'Wadi Gharandal', 'Elim', 'k362', 'C', 'oasis', 'Sinaí',
  'Oasis con doce fuentes y setenta palmeras. La ruta tradicional lo sitúa en el Wadi Gharandal.',
  ['Moshé'], ['EXO 15:27', 'NUM 33:9'])
L('refidim', 'Rephidim', 'Wadi Rufaiyil', 'Refidim', 'k7508', 'C', 'sitio', 'Sinaí',
  'Lugar donde brotó agua de la roca y donde Israel venció a Amalek. La tradición lo sitúa en el Wadi Refayid o en el Wadi Feiran.',
  ['Moshé', 'Yehoshúa', 'Aharón', 'Jur'], ['EXO 17:1', 'EXO 17:8'], [('Wadi Feiran', 'C', 'Otra localización tradicional.')])
L('sinai', 'Mount Sinai', 'Jebel Musa', 'Monte Sinaí (Jebel Musa)', 'k5514', 'C', 'monte', 'Sinaí',
  'Monte de la entrega de la Torá. Su ubicación no tiene consenso: la tradición, atestiguada desde Egeria (siglo IV) y el monasterio de Santa Catalina, lo sitúa en Jebel Musa; otros proponen Har Karkom o montes del centro del Sinaí.',
  ['Moshé', 'Aharón', 'Yehoshúa', 'Eliyahu'], ['EXO 19:1', 'EXO 19:20', 'EXO 24:16', 'DEU 1:2'], [('Har Karkom', 'E', 'Propuesta de E. Anati (1986).'), ('Jebel Sin Bishar', 'E', 'Propuesta de M. Har-El (1983).')])
L('horev', 'Mount Horeb', None, 'Horev (monte de Elohim)', 'k2722', 'C', 'monte', 'Sinaí',
  'Otro nombre del monte de Elohim. Allí Moshé vio la zarza y allí llegó Eliyahu tras cuarenta días. Comparte la incertidumbre del Sinaí; aquí se marca la ubicación tradicional.',
  ['Moshé', 'Eliyahu'], ['EXO 3:1', 'DEU 1:2', '1KI 19:8'])
L('kadesh', 'Kadesh-barnea', 'Ain el Qudeirat', 'Kadesh-Barnea', 'k6947', 'B', 'oasis', 'Sinaí',
  'Oasis donde Israel permaneció largo tiempo. Se identifica con Ein el-Qudeirat; allí R. Cohen halló fortalezas de la Edad del Hierro, sin restos del Bronce Tardío. «Once jornadas desde el Horev por el camino del monte Seír» (Devarim 1:2).',
  ['Moshé', 'Aharón', 'Miryam', 'Kalev', 'Yehoshúa'], ['NUM 13:26', 'NUM 20:1', 'DEU 1:2', 'DEU 1:46'])
L('etzion', 'Ezion-geber', 'Tell el Kheleifeh', 'Etzión-Guéver', 'k6100', 'D', 'puerto', 'Golfo de Elat',
  'Etapa del desierto y, más tarde, puerto de Shlomó «junto a Elot, a orillas del Yam Suf, en la tierra de Edom». Se discute entre Tell el-Kheleifeh y la isla de Jezirat Faraun.',
  ['Moshé', 'Shlomó', 'Yehoshafat'], ['NUM 33:35', 'DEU 2:8', '1KI 9:26'], [('Jezirat Faraun', 'D', 'La isla del Coral, alternativa propuesta.')])
L('punon', 'Punon', 'Khirbet Faynan', 'Punón', 'k6325', 'B', 'sitio', 'Edom',
  'Estación del desierto identificada con Feinan, en el distrito del cobre del Aravá, por continuidad de nombre.',
  ['Moshé'], ['NUM 33:42'])
L('divon', 'Dibon 1', 'Tall Dhiban', 'Divón', 'k1769', 'A', 'ciudad', 'Moav',
  'Ciudad de Moav en Dhiban (Jordania), donde se halló en 1868 la estela de Mesha, rey de Moav. Estación de la ruta por TransJordania.',
  ['Moshé', 'Mesha'], ['NUM 21:30', 'NUM 33:45', 'ISA 15:2'])
L('nebo', 'Mount Nebo', 'Rujm Siyaghah', 'Monte Nevó', 'k5015', 'C', 'monte', 'Moav',
  'Desde la cima del Pisgá, frente a Yerijó, Moshé vio la tierra antes de morir. El macizo es conocido; el punto del memorial (Ras Siyagha) es tradición bizantina.',
  ['Moshé'], ['DEU 32:49', 'DEU 34:1'])
L('shitim', 'Shittim', 'Tall el Hammam', 'Shitim (llanuras de Moav)', 'k7851', 'D', 'campamento', 'Moav',
  'Último campamento antes de cruzar el Jordán, en las llanuras de Moav. Se propone Tell el-Hammam o Tell Kefrein.',
  ['Moshé', 'Yehoshúa', 'Pinjás'], ['NUM 25:1', 'NUM 33:49', 'JOS 2:1', 'JOS 3:1'], [('Tall Kafrayn', 'D', 'Alternativa propuesta.')])

# ---------------- Conquista y asentamiento ----------------
L('adam', 'Adam', 'Tell ed Damiyeh', 'Adam', 'k121', 'B', 'ciudad', 'Valle del Jordán',
  'Ciudad junto al Jordán, en Tell ed-Damiyeh: allí se detuvieron las aguas cuando Israel cruzó frente a Yerijó.',
  ['Yehoshúa'], ['JOS 3:16'])
L('guilgal', 'Gilgal 1', 'Khirbet el Mefjir', 'Guilgal', 'k1537', 'D', 'campamento', 'Valle del Jordán',
  'Primer campamento al oeste del Jordán, «en el extremo oriental de Yerijó». No está identificado; se han propuesto varios sitios cerca de Yerijó.',
  ['Yehoshúa', 'Shmuel', 'Shaúl', 'Eliyahu', 'Elishá'], ['JOS 4:19', 'JOS 5:9', '1SA 11:15', '2KI 2:1'])
L('yerijo', 'Jericho 1', 'Tell es Sultan', 'Yerijó', 'k3405', 'A', 'ciudad', 'Valle del Jordán',
  'Tell es-Sultan, una de las ciudades más antiguas conocidas (Patrimonio de la Humanidad desde 2023). La relación de sus capas con Yehoshúa 6 se discute (J. Garstang, K. Kenyon, B. Wood, L. Nigro).',
  ['Yehoshúa', 'Rajav', 'Eliyahu', 'Elishá', 'Bartimai', 'Zakai'], ['JOS 6:1', 'JOS 6:20', '2KI 2:4', 'MRK 10:46', 'LUK 19:1'])
L('ebal', 'Mount Ebal', 'Mount Ebal', 'Monte Ebal', 'k5858', 'B', 'monte', 'Samaria',
  'Monte al norte de Shejem. Allí Yehoshúa construyó un altar y leyó la Torá ante todo Israel.',
  ['Yehoshúa'], ['DEU 11:29', 'DEU 27:4', 'JOS 8:30'])
L('guerizim', 'Mount Gerizim', 'Mount Gerizim', 'Monte Guerizim', 'k1630', 'B', 'monte', 'Samaria',
  'Monte al sur de Shejem, frente al Ebal: el monte de la bendición. Los samaritanos tenían allí su lugar de culto.',
  ['Yehoshúa', 'la mujer samaritana'], ['DEU 11:29', 'JOS 8:33', 'JHN 4:20'])
L('givon', 'Gibeon', 'El Jib', 'Givón', 'k1391', 'A', 'ciudad', 'Benjamín',
  'El-Jib, donde J. B. Pritchard halló asas de jarras con el nombre de la ciudad. Sus habitantes hicieron alianza con Yehoshúa; allí Shlomó tuvo su sueño.',
  ['Yehoshúa', 'Shlomó'], ['JOS 9:3', 'JOS 10:12', '2SA 2:13', '1KI 3:4'])
L('lajish', 'Lachish', 'Tell ed Duweir', 'Lajish', 'k3923', 'A', 'ciudad', 'Shefelá',
  'Tel Lajish (Tell ed-Duweir), segunda ciudad de Yehudá. Allí se hallaron las Cartas de Lajish; el relieve de Senaquerib en Nínive muestra su toma en el 701 a. e. c.',
  ['Yehoshúa', 'Jizkiyahu', 'Senaquerib'], ['JOS 10:31', '2KI 18:14', 'JER 34:7'])
L('jatzor', 'Hazor 1', 'Tel Hazor', 'Jatzor', 'k2674', 'A', 'ciudad', 'Galilea',
  '«Cabeza de todos aquellos reinos». Tel Jatzor fue excavado por Y. Yadin y A. Ben-Tor; la gran ciudad cananea ardió en el siglo XIII a. e. c. (la autoría de la destrucción se discute).',
  ['Yehoshúa', 'Yavín', 'Shlomó'], ['JOS 11:10', 'JDG 4:2', '1KI 9:15'])
L('shilo', 'Shiloh', 'Khirbet Seilun', 'Shiló', 'k7887', 'A', 'ciudad', 'Efráyim',
  'Khirbet Seilun. El texto la sitúa «al norte de Bet-El, al este del camino que sube de Bet-El a Shejem». Allí estuvo el Mishkán; allí sirvió Shmuel de niño.',
  ['Yehoshúa', 'Eli', 'Janá', 'Shmuel'], ['JOS 18:1', 'JDG 21:19', '1SA 1:3', 'JER 7:12'])
L('dan', 'Dan', 'Tel Dan', 'Dan', 'k1835', 'A', 'ciudad', 'Galilea',
  'Tel Dan, junto a una de las fuentes del Jordán; antes se llamó Láyish. Allí se halló la estela que menciona la «Casa de David» (A. Biran, 1993). Marcaba el límite norte de Israel.',
  ['la tribu de Dan', 'Yarov’am'], ['JDG 18:29', '1KI 12:29', '1KI 5:5'])

# ---------------- Reyes y profetas ----------------
L('guibea', 'Gibeah 1', 'Tel el Ful', 'Guivá de Shaúl', 'k1390', 'B', 'ciudad', 'Benjamín',
  'Ciudad de Shaúl, identificada habitualmente con Tell el-Ful, al norte de Jerusalén.',
  ['Shaúl'], ['1SA 10:26', '1SA 15:34'])
L('mitzpa', 'Mizpah 3', 'Tell en Nasbeh', 'Mitzpá (de Benjamín)', 'k4709', 'B', 'ciudad', 'Benjamín',
  'Identificada con Tell en-Nasbeh (W. F. Badè), frente a la alternativa de Nabi Samwil. Lugar de asambleas de Shmuel; fortificada por Asá en la frontera con Israel; sede de Guedalyá tras la caída de Jerusalén.',
  ['Shmuel', 'Asá', 'Guedalyá', 'Yirmeyahu'], ['1SA 7:5', '1KI 15:22', 'JER 40:6'], [('Nabi Samwil', 'D', 'Alternativa propuesta.')])
L('rama', 'Ramah 1', 'Al Ram', 'Ramá', 'k7414', 'B', 'ciudad', 'Benjamín',
  'Er-Ram, al norte de Jerusalén. Basha la fortificó contra Judá; Yirmeyahu escucha allí el llanto de Rajel.',
  ['Basha', 'Asá', 'Yirmeyahu'], ['1KI 15:17', 'JER 31:15', 'JER 40:1'])
L('ela', 'Valley of Elah', 'Valley of Elah', 'Valle de Elá', 'k425', 'B', 'valle', 'Shefelá',
  'Valle de la Shefelá donde David venció a Golyat.',
  ['David', 'Shaúl', 'Golyat'], ['1SA 17:2', '1SA 17:19'])
L('enguedi', 'Engedi', 'Ein Gedi', 'En-Guedí', 'k5872', 'B', 'oasis', 'Desierto de Judea',
  'Oasis junto al Mar Salado. En sus refugios David perdonó la vida a Shaúl.',
  ['David', 'Shaúl'], ['1SA 24:1', 'SNG 1:14'])
L('tziklag', 'Ziklag', 'Tell esh Sharia', 'Tziklag', 'k6860', 'D', 'ciudad', 'Négev',
  'Ciudad que Ajish de Gat dio a David. Su ubicación se discute (Tell esh-Sharia, Tel Halif y otras).',
  ['David', 'Ajish'], ['1SA 27:6', '1SA 30:1'], [('Tel Halif', 'D', 'Alternativa propuesta.')])
L('tirtza', 'Tirzah', 'Tell el Farah', 'Tirtzá', 'k8656', 'B', 'ciudad', 'Samaria',
  'Capital del reino del norte antes de Shomrón; identificada mayoritariamente con Tell el-Far’ah norte (excavado por R. de Vaux).',
  ['Yarov’am', 'Basha', 'Omrí'], ['1KI 14:17', '1KI 15:33', '1KI 16:23'])
L('shomron', 'Samaria 1', 'Samaria', 'Shomrón', 'k8111', 'A', 'ciudad', 'Samaria',
  'Capital de Israel fundada por Omrí (Sebastia). Cayó ante Asiria en el 722/720 a. e. c.; Felipe anunció allí la Besorá.',
  ['Omrí', 'Ajav', 'Izével', 'Eliyahu', 'Elishá', 'Felipe'], ['1KI 16:24', '1KI 16:29', '2KI 17:5', 'ACT 8:5'])
L('yizreel', 'Jezreel 2', 'Tel Yizre', 'Yizreel', 'k3157', 'B', 'ciudad', 'Valle de Yizreel',
  'Tel Yizreel, residencia de Ajav e Izével, junto a la viña de Navot. Eliyahu corrió delante de Ajav hasta su entrada.',
  ['Ajav', 'Izével', 'Navot', 'Eliyahu', 'Yehú'], ['1KI 18:46', '1KI 21:1', '2KI 9:30'])
L('meguido', 'Megiddo', 'Tel Megiddo', 'Meguidó', 'k4023', 'A', 'ciudad', 'Valle de Yizreel',
  'Tel Meguidó, ciudad fortificada que dominaba el paso de la gran ruta costera. Allí murió el rey Yoshiyahu.',
  ['Shlomó', 'Yoshiyahu', 'Necó'], ['JOS 12:21', '1KI 9:15', '2KI 23:29'])
L('carmel', 'Mount Carmel', 'Mount Carmel', 'Monte Carmel', 'k3760', 'B', 'monte', 'Carmel',
  'Cordillera junto al mar. Allí Eliyahu enfrentó a los profetas de Baal; el lugar del altar (el-Muhraqa) es tradicional.',
  ['Eliyahu', 'Ajav', 'Elishá'], ['1KI 18:19', '1KI 18:42', '2KI 2:25'])
L('tzarfat', 'Zarephath', 'Sarepta', 'Tzarfat', 'k6886', 'B', 'ciudad', 'Fenicia',
  'Sarafand (Líbano), excavada por J. B. Pritchard. Allí Eliyahu fue sustentado por una viuda.',
  ['Eliyahu', 'la viuda de Tzarfat'], ['1KI 17:9', 'LUK 4:26'])
L('shunem', 'Shunem', 'Sulam', 'Shunem', 'k7766', 'B', 'ciudad', 'Valle de Yizreel',
  'Sulam, en la ladera del monte Moré. Allí Elishá fue hospedado y devolvió la vida al hijo de la shunamita.',
  ['Elishá', 'la shunamita'], ['2KI 4:8', '1SA 28:4'])
L('abelmejola', 'Abel-meholah', 'Tell Abu Sus', 'Avel-Mejolá', 'k65', 'D', 'ciudad', 'Valle del Jordán',
  'Lugar de origen de Elishá. Se propone Tell Abu Sus, entre otros.',
  ['Elishá'], ['1KI 19:16', '1KI 19:19'])
L('gatjefer', 'Gath-hepher', 'Tel Gat Hefer', 'Gat-Jéfer', 'k1662', 'B', 'ciudad', 'Galilea',
  'Ciudad de Zevulún de donde era Yonah; el tel está junto a la actual Mashhad.',
  ['Yonah'], ['JOS 19:13', '2KI 14:25'])
L('yafo', 'Joppa', 'Jaffa', 'Yafo', 'k3305', 'A', 'puerto', 'Costa',
  'Puerto antiguo (Tel Yafo). Allí Yonah embarcó hacia Tarshish; allí Kefa resucitó a Tavitá y tuvo la visión del lienzo.',
  ['Yonah', 'Kefa', 'Tavitá', 'Shimón el curtidor'], ['JON 1:3', '2CH 2:15', 'ACT 9:36', 'ACT 10:5'])
L('tarshish', 'Tarshish 1', 'Tartessos', 'Tarshish (propuesta)', 'k8659', 'E', 'region', 'Mediterráneo occidental',
  'Destino lejano por mar. No hay consenso: se propone Tartessos (sur de España), Cerdeña o Tarso; otros entienden «naves de Tarshish» como un tipo de nave de altura.',
  ['Yonah', 'Shlomó'], ['JON 1:3', '1KI 10:22', 'EZK 27:12'], [('Sardinia', 'E', 'Cerdeña (la estela de Nora menciona trshsh).')])
L('ninive', 'Nineveh', 'Nineveh', 'Nínive', 'k5210', 'A', 'ciudad', 'Asiria',
  'Capital asiria (Kuyunjik y Nebi Yunus, frente a Mosul). «Una ciudad grande, de tres días de camino» (Yonah 3:3).',
  ['Yonah', 'Senaquerib'], ['JON 1:2', 'JON 3:3', '2KI 19:36', 'NAM 1:1'])
L('damasco', 'Damascus', 'Damascus', 'Damasco', 'k1834', 'B', 'ciudad', 'Aram',
  'Capital de Aram. Eliyahu fue enviado al desierto de Damasco; Elishá visitó a Ben-Hadad; en su camino Shaúl de Tarso encontró a Yahshúa.',
  ['Avram', 'Naamán', 'Ben-Hadad', 'Eliyahu', 'Elishá', 'Shaúl (Pablo)', 'Jananyá'], ['GEN 14:15', '1KI 19:15', '2KI 8:7', 'ACT 9:3', 'ACT 9:11'])
L('gozan', 'Gozan', 'Tell Halaf', 'Gozán', 'k1470', 'A', 'ciudad', 'Asiria',
  'Tell Halaf, junto al río Javor (Jabur). Uno de los destinos de los deportados de Israel.',
  [], ['2KI 17:6', '2KI 18:11'])
L('jalaj', 'Halah', 'Halahha', 'Jalaj', 'k2477', 'D', 'region', 'Asiria',
  'Lugar de deportación de los israelitas. Se propone una zona al norte de Nínive; no está identificado con seguridad.',
  [], ['2KI 17:6', '2KI 18:11'])
L('ribla', 'Riblah 1', 'Rableh', 'Ribla', 'k7247', 'B', 'ciudad', 'Aram',
  'Junto al Orontes (Rableh). Cuartel de Nevujadnetzar: allí fue juzgado Tzidkiyahu. Muestra que la ruta del exilio pasaba por Siria, no por el desierto.',
  ['Tzidkiyahu', 'Nevujadnetzar', 'Yehoajaz'], ['2KI 23:33', '2KI 25:6', '2KI 25:20', 'JER 39:5'])
L('babel', 'Babylon 1', 'Babylon', 'Babilonia', 'k894', 'A', 'ciudad', 'Babilonia',
  'Capital del imperio neobabilónico, junto al Éufrates. Destino del exilio de Yehudá (597 y 587/586 a. e. c.); de allí partieron Zerubavel y Ezra.',
  ['Nevujadnetzar', 'Daniel', 'Yehoyajín', 'Ezra'], ['2KI 24:15', '2KI 25:11', 'DAN 1:1', 'EZR 7:9'])
L('telaviv', 'Tel-abib', 'Nippur', 'Tel Aviv (junto al Kevar)', 'k8512', 'D', 'asentamiento', 'Babilonia',
  'Comunidad de exiliados junto al río Kevar, donde vivió Yejezkel. Los textos de Nippur mencionan el canal nār Kabari; el lugar exacto no se conoce.',
  ['Yejezkel'], ['EZK 1:1', 'EZK 3:15'])
L('ahava', 'Ahava', 'Babylon', 'Río Ahavá', 'k163', 'D', 'rio', 'Babilonia',
  'Canal o río donde Ezra reunió a los que volvían y proclamó un ayuno. No está identificado; estaba en la región de Babilonia.',
  ['Ezra'], ['EZR 8:15', 'EZR 8:21', 'EZR 8:31'])
L('shushan', 'Susa', 'Shush', 'Shushán', 'k7800', 'A', 'ciudad', 'Elam',
  'Shush (Irán), capital persa. Allí sirvió Nejemyá y allí ocurrió la historia de Ester.',
  ['Nejemyá', 'Ester', 'Mordejay', 'Daniel'], ['NEH 1:1', 'EST 1:2', 'DAN 8:2'])
L('anatot', 'Anathoth', 'Ras el Kharruba', 'Anatot', 'k6068', 'D', 'ciudad', 'Benjamín',
  'Ciudad sacerdotal de Benjamín, patria de Yirmeyahu. Se propone Ras el-Kharruba, junto a Anata.',
  ['Yirmeyahu', 'Evyatar'], ['JER 1:1', 'JER 32:7', '1KI 2:26'])
L('tekoa', 'Tekoa', 'Khirbet Teku', 'Tekoa', 'k8620', 'B', 'ciudad', 'Judea',
  'Khirbet Tequ’, al sur de Beit Léjem. Patria del profeta Amós.',
  ['Amós', 'la mujer sabia de Tekoa'], ['AMO 1:1', '2SA 14:2'])
L('carquemis', 'Carchemish', 'Jerabis', 'Karkemish', 'k3751', 'A', 'ciudad', 'Aram',
  'Junto al Éufrates (Jerablus). Allí Nevujadnetzar venció al faraón Necó en el 605 a. e. c.',
  ['Necó', 'Nevujadnetzar'], ['JER 46:2', '2CH 35:20'])

# ---------------- Brit Hadashá ----------------
L('natzrat', 'Nazareth', 'Nazareth', 'Natzrat (Nazaret)', 'hנְצֶרֶת', 'B', 'ciudad', 'Galilea',
  'Aldea de Galilea donde se crió Yahshúa; las excavaciones confirman un pueblo del siglo I. Los lugares concretos que se visitan hoy son tradicionales.',
  ['Yahshúa', 'Miryam', 'Yosef'], ['LUK 1:26', 'LUK 2:39', 'LUK 4:16', 'MAT 2:23'])
L('kfarnajum', 'Capernaum', 'Tell Hum', 'Kfar Najum (Capernaum)', 'hכְּפַר נַחוּם', 'A', 'ciudad', 'Galilea',
  'Tell Hum, a orillas del Kinéret; excavaciones franciscanas desde 1968. Centro del ministerio de Yahshúa en Galilea.',
  ['Yahshúa', 'Kefa', 'Andrés', 'Mattityahu', 'el centurión'], ['MAT 4:13', 'MRK 1:21', 'MRK 2:1', 'LUK 7:1', 'JHN 6:59'])
L('kana', 'Cana', 'Horbat Qana', 'Kaná', 'hקָנָה', 'D', 'ciudad', 'Galilea',
  'Lugar de la boda donde Yahshúa hizo su primera señal. Se discute entre Khirbet Qana (excavaciones desde 1998) y Kafr Kanna (tradición franciscana).',
  ['Yahshúa', 'Miryam', 'Natanael'], ['JHN 2:1', 'JHN 4:46', 'JHN 21:2'], [('Kefr Kenna', 'C', 'Localización tradicional moderna.')])
L('betsaida', 'Bethsaida 1', 'At Tell', 'Beit Tzaidá (Betsaida)', 'hבֵּית צַיְדָה', 'D', 'ciudad', 'Galilea',
  'Patria de Kefa, Andrés y Felipe. Debate activo entre et-Tell (R. Arav, desde 1987) y el-Araj (M. Aviam y R. S. Notley, desde 2016).',
  ['Kefa', 'Andrés', 'Felipe', 'Yahshúa'], ['MRK 6:45', 'MRK 8:22', 'LUK 9:10', 'JHN 1:44'], [('Al Araj', 'D', 'Alternativa: el-Araj, junto a la orilla.')])
L('korazin', 'Chorazin', 'Khirbet Karraza', 'Korazín', 'hכּוֹרָזִין', 'B', 'ciudad', 'Galilea',
  'Khirbet Karazeh, al norte del Kinéret, con una sinagoga de los siglos III–IV. Una de las ciudades que Yahshúa reprendió.',
  ['Yahshúa'], ['MAT 11:21', 'LUK 10:13'])
L('magdala', 'Magdala', 'Majdal', 'Magdala', '', 'A', 'ciudad', 'Galilea',
  'Junto al Kinéret; allí se halló en 2009 una sinagoga del siglo I. De allí era Miryam de Magdala.',
  ['Miryam de Magdala'], ['LUK 8:2', 'JHN 20:18'])
L('nain', 'Nain', 'Nein', 'Naín', 'hנָעִים', 'B', 'aldea', 'Galilea',
  'Nein, en la ladera del monte Moré. Allí Yahshúa devolvió la vida al hijo de una viuda.',
  ['Yahshúa', 'la viuda de Naín'], ['LUK 7:11'])
L('kursi', 'Gergesa', 'Kursi', 'Kursi (tierra de los gadarenos)', '', 'C', 'sitio', 'Decápolis',
  'Lugar de la liberación del endemoniado, en la orilla oriental del lago. Los evangelios dan «gadarenos» o «gerasenos»; Kursi, con un monasterio bizantino, es la candidata geográfica de la tradición.',
  ['Yahshúa'], ['MRK 5:1', 'LUK 8:26', 'MAT 8:28'], [('@Gadara', 'D', 'Gadara (Umm Qais), ciudad de la Decápolis, lejos de la orilla.')])
L('cesareaf', 'Caesarea Philippi', 'Banias', 'Cesarea de Filipo', 'hקִיסְרִין שֶׁל פִילִפּוֹס', 'A', 'ciudad', 'Golán',
  'Banias, junto a las fuentes del Jordán. Allí Kefa reconoció a Yahshúa como el Mashíaj.',
  ['Yahshúa', 'Kefa'], ['MAT 16:13', 'MRK 8:27'])
L('tavor', 'Mount Tabor', 'Jebel et Tur', 'Monte Tavor', 'k8396', 'B', 'monte', 'Galilea',
  'Monte aislado del valle de Yizreel, donde se reunió el ejército de Barak. La tradición, desde el siglo IV, sitúa allí la transfiguración («un monte alto»); otros proponen el Jermón.',
  ['Devorá', 'Barak', 'Yahshúa'], ['JDG 4:6', 'PSA 89:13', 'MAT 17:1'])
L('sijar', 'Sychar', 'Askar', 'Sijar', 'hסוּכַר', 'D', 'aldea', 'Samaria',
  'Aldea de Samaria junto al pozo de Yaakov. Se identifica con Askar (mayoritaria) o con la misma Shejem. El pozo (Bir Ya’qub) es tradición atestiguada desde el año 333.',
  ['Yahshúa', 'la mujer samaritana'], ['JHN 4:5', 'JHN 4:6'])
L('beitaniya', 'Bethany 1', 'Al Eizariya', 'Beit Aniyah (Betania)', 'hבֵּית הִינִי', 'B', 'aldea', 'Judea',
  'El-Azariyeh, en la ladera oriental del monte de los Olivos, «a unos quince estadios de Jerusalén» (Yojanán 11:18). Casa de Marta, Miryam y Elazar.',
  ['Yahshúa', 'Marta', 'Miryam', 'Elazar'], ['JHN 11:1', 'JHN 11:18', 'JHN 12:1', 'MRK 11:1', 'LUK 24:50'])
L('betfague', 'Bethphage', 'Et Tur', 'Beit Pagué (Betfagué)', 'hבֵּית פַּגֵּי', 'B', 'aldea', 'Judea',
  'Aldea del monte de los Olivos desde donde Yahshúa envió a buscar el asno para entrar en Jerusalén.',
  ['Yahshúa'], ['MAT 21:1', 'LUK 19:29'])
L('olivos', 'Mount of Olives', 'Mount of Olives', 'Monte de los Olivos', 'hהַר הַזֵּיתִים', 'B', 'monte', 'Jerusalén',
  'Cresta al este de Jerusalén, al otro lado del Kidrón. Lugar de enseñanza de Yahshúa y de su ascensión, «a camino de un shabat» de la ciudad (Hechos 1:12).',
  ['David', 'Zejaryá', 'Yahshúa'], ['2SA 15:30', 'ZEC 14:4', 'MAT 24:3', 'ACT 1:12'])
L('getsemani', 'Gethsemane', 'Gethsemane', 'Getsemaní', '', 'C', 'huerto', 'Jerusalén',
  'Huerto al pie del monte de los Olivos donde Yahshúa oró y fue arrestado. El lugar que se visita es tradicional.',
  ['Yahshúa', 'Kefa', 'Yaakov', 'Yojanán', 'Yehudá'], ['MAT 26:36', 'MRK 14:32', 'JHN 18:1'])
L('golgota', 'Golgotha', 'Church of the Holy Sepulchre', 'Gólgota', 'hמְקוֹם הַגֻּלְגֹּלֶת', 'C', 'sitio', 'Jerusalén',
  '«El lugar de la Calavera», fuera de la ciudad. La mayoría de los arqueólogos prefiere la zona del Santo Sepulcro (identificada en el año 326); la «Tumba del Jardín» (1883) es una propuesta tardía.',
  ['Yahshúa', 'Yosef de Ramatáyim'], ['JHN 19:17', 'JHN 19:41', 'MAT 27:33'], [('Gordon', 'E', 'Propuesta de Ch. Gordon (1883).')])
L('emaus', 'Emmaus', 'Emmaus Nicopolis', 'Emaús', 'hעַמָּאוּס', 'D', 'aldea', 'Judea',
  'Aldea «a sesenta estadios de Jerusalén» (Lucas 24:13; algunos manuscritos dicen ciento sesenta). Sin consenso: Emaús-Nicópolis, Motsa (Qaluniya), el-Qubeibeh y otras.',
  ['Yahshúa', 'Kleofás'], ['LUK 24:13'], [('Qalunya', 'D', 'Motsa / Colonia.'), ('El Qubeibeh', 'C', 'Tradición cruzada.')])
L('tiberias', 'Tiberias', 'Tiberias', 'Tiberíades', 'hטִיבַרְיָה', 'B', 'ciudad', 'Galilea',
  'Ciudad fundada por Herodes Antipas a orillas del Kinéret, que dio nombre al lago.',
  [], ['JHN 6:1', 'JHN 6:23'])
L('gaza', 'Gaza', 'Tell Harube', 'Gaza', 'k5804', 'A', 'ciudad', 'Filistea',
  'Ciudad filistea en la costa sur. El ángel envió a Felipe al «camino que desciende de Jerusalén a Gaza».',
  ['Shimshón', 'Felipe'], ['JDG 16:1', 'ACT 8:26'])
L('ashdod', 'Ashdod', 'Tel Ashdod', 'Ashdod (Azoto)', 'k795', 'A', 'ciudad', 'Filistea',
  'Ciudad filistea (Tel Ashdod) adonde fue llevada el arca; Felipe apareció allí después de bautizar al etíope.',
  ['los filisteos', 'Felipe'], ['1SA 5:1', 'ACT 8:40'])
L('lod', 'Lod', 'Lod', 'Lod (Lida)', 'k3850', 'B', 'ciudad', 'Shefelá',
  'Ciudad cercana a Yafo. Allí Kefa sanó a Eneas.',
  ['Kefa', 'Eneas'], ['NEH 11:35', 'ACT 9:32'])
L('cesarea', 'Caesarea', 'Caesarea Maritima', 'Cesarea Marítima', 'hקִסְרִין', 'A', 'puerto', 'Costa',
  'Puerto construido por Herodes. Allí Kefa visitó a Cornelio, vivió Felipe y Shaúl estuvo preso dos años antes de ir a Roma.',
  ['Kefa', 'Cornelio', 'Felipe', 'Shaúl (Pablo)'], ['ACT 8:40', 'ACT 10:24', 'ACT 21:8', 'ACT 23:33', 'ACT 27:1'])
L('tarso', 'Tarsus', 'Tarsus', 'Tarso', 'hטַרְסוֹס', 'A', 'ciudad', 'Cilicia',
  'Ciudad de Cilicia, patria de Shaúl (Pablo).',
  ['Shaúl (Pablo)', 'Bar-Nabá'], ['ACT 9:11', 'ACT 9:30', 'ACT 11:25', 'ACT 22:3'])
L('antioquia', 'Antioch 1', 'Antioch', 'Antioquía de Siria', 'hאַנְטְיוֹכְיָא', 'A', 'ciudad', 'Siria',
  'Antakya, junto al Orontes. Allí los talmidim fueron llamados por primera vez «cristianos» (mesiánicos); base de los viajes de Shaúl.',
  ['Shaúl (Pablo)', 'Bar-Nabá', 'Kefa'], ['ACT 11:26', 'ACT 13:1', 'ACT 14:26', 'ACT 15:35', 'ACT 18:22'])
L('seleucia', 'Seleucia', None, 'Seleucia', 'hסְלוּקְיָא', 'A', 'puerto', 'Siria',
  'Seleucia de Pieria, puerto de Antioquía. Desde allí zarparon Shaúl y Bar-Nabá hacia Chipre.',
  ['Shaúl (Pablo)', 'Bar-Nabá'], ['ACT 13:4'])
L('salamina', 'Salamis', None, 'Salamina (Chipre)', 'hסְלָמִיס', 'A', 'ciudad', 'Chipre',
  'Puerto del este de Chipre, donde anunciaron la Palabra en las sinagogas.',
  ['Shaúl (Pablo)', 'Bar-Nabá', 'Yojanán Markos'], ['ACT 13:5'])
L('pafos', 'Paphos', None, 'Pafos', 'hפָּפוֹס', 'A', 'ciudad', 'Chipre',
  'Sede del procónsul Sergio Paulo, al oeste de Chipre.',
  ['Shaúl (Pablo)', 'Bar-Nabá', 'Sergio Paulo', 'Bar-Yeshúa (Elimas)'], ['ACT 13:6', 'ACT 13:13'])
L('perge', 'Perga', None, 'Perge', 'hפַּרְגִי', 'A', 'ciudad', 'Panfilia',
  'Ciudad de Panfilia. Allí Yojanán Markos se separó del grupo.',
  ['Shaúl (Pablo)', 'Bar-Nabá', 'Yojanán Markos'], ['ACT 13:13', 'ACT 14:25'])
L('atalia', 'Attalia', None, 'Atalia', 'hאַטַּלְיָא', 'B', 'puerto', 'Panfilia',
  'Puerto de Panfilia (Antalya) desde donde volvieron a Antioquía.',
  ['Shaúl (Pablo)', 'Bar-Nabá'], ['ACT 14:25'])
L('antioquia-p', 'Antioch 2', None, 'Antioquía de Pisidia', 'hאַנְטְיוֹכְיָא', 'A', 'ciudad', 'Galacia',
  'Yalvaç (Turquía). En su sinagoga Shaúl predicó el gran discurso de Hechos 13.',
  ['Shaúl (Pablo)', 'Bar-Nabá'], ['ACT 13:14', 'ACT 14:21'])
L('iconio', 'Iconium', None, 'Iconio', 'hאִיקָנְיוֹן', 'B', 'ciudad', 'Galacia',
  'Konya (Turquía).',
  ['Shaúl (Pablo)', 'Bar-Nabá'], ['ACT 14:1', 'ACT 16:2'])
L('listra', 'Lystra', None, 'Listra', 'hלוּסְטְרָא', 'A', 'ciudad', 'Licaonia',
  'Zoldera, cerca de Hatunsaray, identificada por una inscripción (1885). Allí apedrearon a Shaúl; de allí era Timoteo.',
  ['Shaúl (Pablo)', 'Bar-Nabá', 'Timoteo'], ['ACT 14:6', 'ACT 14:19', 'ACT 16:1'])
L('derbe', 'Derbe', 'Kerti', 'Derbe', 'hדַּרְבִי', 'D', 'ciudad', 'Licaonia',
  'M. Ballance la ubicó en Kerti Hüyük por una inscripción (1957); otra inscripción apuntó a Devri Şehri, a unos 4 km. La zona es conocida.',
  ['Shaúl (Pablo)', 'Bar-Nabá', 'Gayo'], ['ACT 14:6', 'ACT 14:20', 'ACT 16:1'], [('Devri', 'D', 'Alternativa cercana.')])
L('troas', 'Troas', None, 'Tróade', 'hטְרוֹאָס', 'A', 'puerto', 'Asia',
  'Alejandría de Tróade, puerto del noroeste de Asia Menor. Allí Shaúl tuvo la visión del varón macedonio.',
  ['Shaúl (Pablo)', 'Lucas', 'Eutico'], ['ACT 16:8', 'ACT 20:6', '2CO 2:12'])
L('samotracia', 'Samothrace', None, 'Samotracia', 'hסַמּוֹתְרַקְיָא', 'B', 'isla', 'Egeo',
  'Isla del norte del Egeo, escala hacia Macedonia.',
  ['Shaúl (Pablo)'], ['ACT 16:11'])
L('neapolis', 'Neapolis', None, 'Neápolis', 'hנַפּוֹלִיס', 'B', 'puerto', 'Macedonia',
  'Kavala (Grecia), puerto de Filipos y extremo de la Vía Egnatia.',
  ['Shaúl (Pablo)'], ['ACT 16:11'])
L('filipos', 'Philippi', None, 'Filipos', 'hפִילִפִּי', 'A', 'ciudad', 'Macedonia',
  'Colonia romana en la Vía Egnatia. Allí se bautizó Lidia y Shaúl y Silas fueron encarcelados.',
  ['Shaúl (Pablo)', 'Silas', 'Lidia', 'el carcelero'], ['ACT 16:12', 'ACT 16:14', 'PHP 1:1'])
L('anfipolis', 'Amphipolis', None, 'Anfípolis', 'hאַמְפִפּוֹלִיס', 'A', 'ciudad', 'Macedonia',
  'Ciudad de la Vía Egnatia junto al río Estrimón.',
  ['Shaúl (Pablo)', 'Silas'], ['ACT 17:1'])
L('apolonia', 'Apollonia', None, 'Apolonia', '', 'B', 'ciudad', 'Macedonia',
  'Estación de la Vía Egnatia entre Anfípolis y Tesalónica.',
  ['Shaúl (Pablo)', 'Silas'], ['ACT 17:1'])
L('tesalonica', 'Thessalonica', None, 'Tesalónica', 'hתַּסְלוֹנִיקִי', 'A', 'ciudad', 'Macedonia',
  'Capital de Macedonia, en la Vía Egnatia.',
  ['Shaúl (Pablo)', 'Silas', 'Yasón'], ['ACT 17:1', '1TH 1:1'])
L('berea', 'Berea', None, 'Berea', 'hבְּרוֹאָה', 'A', 'ciudad', 'Macedonia',
  'Veria (Grecia). Sus judíos «examinaban cada día las Escrituras».',
  ['Shaúl (Pablo)', 'Silas', 'Timoteo'], ['ACT 17:10', 'ACT 17:11'])
L('atenas', 'Athens', None, 'Atenas', 'hאַתִּינַס', 'A', 'ciudad', 'Acaya',
  'Allí Shaúl habló en el Areópago.',
  ['Shaúl (Pablo)', 'Dionisio', 'Dámaris'], ['ACT 17:15', 'ACT 17:22'])
L('corinto', 'Corinth', None, 'Corinto', 'hקוֹרִנְתּוֹס', 'A', 'ciudad', 'Acaya',
  'Capital de Acaya. La inscripción de Galión en Delfos permite fechar la estancia de Shaúl hacia el 51–52.',
  ['Shaúl (Pablo)', 'Aquila', 'Priscila', 'Galión', 'Crispo'], ['ACT 18:1', 'ACT 18:12', '1CO 1:2'])
L('cencrea', 'Cenchreae', None, 'Cencrea', 'hקַנְכְּרַי', 'B', 'puerto', 'Acaya',
  'Puerto oriental de Corinto. Allí Shaúl se rapó la cabeza por un voto; de allí era Febe.',
  ['Shaúl (Pablo)', 'Febe'], ['ACT 18:18', 'ROM 16:1'])
L('efeso', 'Ephesus', None, 'Éfeso', 'hאֶפְסוֹס', 'A', 'ciudad', 'Asia',
  'Gran ciudad de la provincia de Asia, donde Shaúl enseñó dos años en la escuela de Tirano.',
  ['Shaúl (Pablo)', 'Aquila', 'Priscila', 'Apolos', 'Timoteo'], ['ACT 18:19', 'ACT 19:1', 'ACT 19:10', 'EPH 1:1'])
L('asos', 'Assos', None, 'Asón', 'hאַסּוֹס', 'B', 'puerto', 'Asia',
  'Puerto adonde Shaúl llegó a pie desde Tróade para reunirse con el barco.',
  ['Shaúl (Pablo)', 'Lucas'], ['ACT 20:13', 'ACT 20:14'])
L('mitilene', 'Mitylene', None, 'Mitilene', 'hמִיטוּלִינִי', 'B', 'puerto', 'Egeo',
  'Puerto principal de la isla de Lesbos.',
  ['Shaúl (Pablo)'], ['ACT 20:14'])
L('quios', 'Chios', None, 'Quíos', 'hכִּיּוֹס', 'B', 'isla', 'Egeo',
  'Isla del Egeo frente a la costa de Asia.',
  ['Shaúl (Pablo)'], ['ACT 20:15'])
L('samos', 'Samos', None, 'Samos', 'hסָמוֹס', 'B', 'isla', 'Egeo',
  'Isla del Egeo frente a Éfeso.',
  ['Shaúl (Pablo)'], ['ACT 20:15'])
L('mileto', 'Miletus', None, 'Mileto', 'hמִילִיטוֹס', 'A', 'puerto', 'Asia',
  'Puerto donde Shaúl se despidió de los ancianos de Éfeso.',
  ['Shaúl (Pablo)', 'los ancianos de Éfeso'], ['ACT 20:15', 'ACT 20:17'])
L('cos', 'Cos', None, 'Cos', 'hקוֹס', 'B', 'isla', 'Egeo',
  'Isla del Dodecaneso, escala del viaje a Jerusalén.',
  ['Shaúl (Pablo)'], ['ACT 21:1'])
L('rodas', 'Rhodes 1', None, 'Rodas', 'hרוֹדוֹס', 'B', 'isla', 'Egeo',
  'Isla y puerto del sudeste del Egeo.',
  ['Shaúl (Pablo)'], ['ACT 21:1'])
L('patara', 'Patara', None, 'Pátara', 'hפַּטָּרָה', 'A', 'puerto', 'Licia',
  'Puerto de Licia donde cambiaron a una nave que iba a Fenicia.',
  ['Shaúl (Pablo)'], ['ACT 21:1', 'ACT 21:2'])
L('tiro', 'Tyre', 'Tyre', 'Tiro (Tzor)', 'k6865', 'A', 'puerto', 'Fenicia',
  'Gran ciudad fenicia en la costa. Yejezkel profetizó contra ella; Shaúl pasó allí siete días.',
  ['Jiram', 'Yejezkel', 'Shaúl (Pablo)'], ['1KI 5:15', 'EZK 26:2', 'MAT 15:21', 'ACT 21:3'])
L('tolemaida', 'Ptolemais', None, 'Akó (Tolemaida)', 'k5910', 'A', 'puerto', 'Fenicia',
  'Puerto llamado Akó en el Tanaj y Tolemaida en época griega y romana.',
  ['Shaúl (Pablo)'], ['JDG 1:31', 'ACT 21:7'])
L('sidon', 'Sidon', None, 'Tzidón (Sidón)', 'k6721', 'A', 'puerto', 'Fenicia',
  'Ciudad fenicia. En el viaje a Roma, el centurión Julio permitió a Shaúl visitar a sus amigos allí.',
  ['Izével', 'Shaúl (Pablo)', 'Julio'], ['GEN 10:19', '1KI 16:31', 'MAT 15:21', 'ACT 27:3'])
L('mira', 'Myra', None, 'Mira', 'hמוּרָא', 'A', 'puerto', 'Licia',
  'Puerto de Licia donde embarcaron en una nave alejandrina rumbo a Italia.',
  ['Shaúl (Pablo)', 'Julio'], ['ACT 27:5', 'ACT 27:6'])
L('cnido', 'Cnidus', None, 'Cnido', 'hקְנִידוֹס', 'A', 'puerto', 'Asia',
  'Cabo y puerto del sudoeste de Asia Menor; el viento impidió seguir.',
  ['Shaúl (Pablo)'], ['ACT 27:7'])
L('salmon', 'Salmone', None, 'Cabo Salmón', '', 'B', 'cabo', 'Creta',
  'Cabo del extremo oriental de Creta (cabo Sideros).',
  ['Shaúl (Pablo)'], ['ACT 27:7'])
L('buenospuertos', 'Fair Havens', None, 'Buenos Puertos', 'hקָלִילִמְנִי', 'B', 'puerto', 'Creta',
  'Bahía del sur de Creta, cerca de Lasea; el nombre se conserva en Kali Limenes.',
  ['Shaúl (Pablo)'], ['ACT 27:8'])
L('fenice', 'Phoenix', 'Finikas', 'Fenice', 'hפֵינִיכַס', 'D', 'puerto', 'Creta',
  'Puerto de Creta donde querían invernar. Se discute entre la bahía de Phineka y Loutro.',
  ['Shaúl (Pablo)'], ['ACT 27:12'], [('Loutro', 'D', 'Alternativa propuesta.')])
L('cauda', 'Cauda', None, 'Cauda', 'hקְלוּדָה', 'B', 'isla', 'Creta',
  'Gavdos, islote al sur de Creta, a cuyo abrigo aseguraron la nave.',
  ['Shaúl (Pablo)'], ['ACT 27:16'])
L('malta', 'Malta', None, 'Malta (Melita)', 'hמְלִיטִי', 'C', 'isla', 'Malta',
  'Isla del naufragio. El lugar exacto no se conoce: la tradición señala la bahía de San Pablo; hay otras propuestas.',
  ['Shaúl (Pablo)', 'Publio', 'Lucas'], ['ACT 28:1', 'ACT 28:7', 'ACT 28:11'])
L('siracusa', 'Syracuse', None, 'Siracusa', 'hסַרְקוּסָא', 'A', 'puerto', 'Sicilia',
  'Puerto de Sicilia; allí estuvieron tres días.',
  ['Shaúl (Pablo)'], ['ACT 28:12'])
L('regio', 'Rhegium', None, 'Regio', 'hרֶגְיוֹן', 'A', 'puerto', 'Italia',
  'Reggio Calabria, en el estrecho de Mesina.',
  ['Shaúl (Pablo)'], ['ACT 28:13'])
L('puteoli', 'Puteoli', None, 'Puteoli', 'hפּוֹטִיּוֹלִי', 'A', 'puerto', 'Italia',
  'Pozzuoli, gran puerto de Italia; allí hallaron hermanos y se quedaron siete días.',
  ['Shaúl (Pablo)'], ['ACT 28:13', 'ACT 28:14'])
L('foroapio', 'Forum of Appius', None, 'Foro de Apio', 'hשׁוּק אַפִּיּוֹס', 'B', 'estacion', 'Italia',
  'Estación de la Vía Apia; hasta allí salieron hermanos de Roma a recibirlos.',
  ['Shaúl (Pablo)'], ['ACT 28:15'])
L('trestabernas', 'Three Taverns', None, 'Tres Tabernas', 'hשְׁלשֶׁת הַחֲנֻיּוֹת', 'D', 'estacion', 'Italia',
  'Estación de la Vía Apia, en la zona de Cisterna; su punto exacto se discute.',
  ['Shaúl (Pablo)'], ['ACT 28:15'])
L('roma', 'Rome', None, 'Roma', 'hרוֹמִי', 'A', 'ciudad', 'Italia',
  'Capital del imperio. Shaúl vivió allí dos años, en una casa alquilada, anunciando el Reino.',
  ['Shaúl (Pablo)', 'Aquila', 'Priscila'], ['ACT 28:14', 'ACT 28:16', 'ACT 28:30', 'ROM 1:7'])
