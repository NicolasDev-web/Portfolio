/* Nomes, litoral e projeção que completam ../data/fortaleza.ts.
   Tudo sai de Dashboard_de_Bairros_de_Fortaleza/dashboard/data.js. O casamento
   dos ids foi conferido: 121 de 121, pela posição de cada polígono e pelas
   classes de renda, saneamento e segurança. O id 102 não existe na fonte. */

export const NAMES: Readonly<Record<number, string>> = {
  1: 'São Gerardo', 2: 'Aldeota', 3: 'Álvaro Weyne', 4: 'Amadeu Furtado',
  5: 'Moura Brasil', 6: 'Barra do Ceará', 7: 'Benfica', 8: 'Bom Futuro',
  9: 'Carlito Pamplona', 10: 'Centro', 11: 'Cocó', 12: 'Cristo Redentor',
  13: 'Damas', 14: 'Dionísio Torres', 15: 'Farias Brito', 16: 'Fátima',
  17: 'Floresta', 18: 'Jacarecanga', 19: 'Jardim América', 20: 'Jardim Guanabara',
  21: 'Jardim Iracema', 22: 'Joaquim Távora', 23: 'José Bonifácio', 24: 'Meireles',
  25: 'Monte Castelo', 26: 'Mucuripe', 27: 'Papicu', 28: 'Parque Araxá',
  29: 'Parquelândia', 30: 'Parreão', 31: 'Pirambu', 32: 'Praia de Iracema',
  33: 'Presidente Kennedy', 34: 'Rodolfo Teófilo', 35: 'Tauape', 36: 'Varjota',
  37: 'Vicente Pinzón', 38: 'Ellery', 39: 'Vila Velha', 40: 'Antônio Bezerra',
  41: 'Autran Nunes', 42: 'Conjunto Ceará I', 43: 'Dom Lustosa', 44: 'Parque Genibaú',
  45: 'Henrique Jorge', 46: 'João XXIII', 47: 'Padre Andrade', 48: 'Quintino Cunha',
  49: 'José de Alencar', 50: 'Ancuri', 51: 'Barroso', 52: 'Cajazeiras',
  53: 'Cambeba', 54: 'Cidade dos Funcionários', 55: 'Coaçu', 56: 'Curió',
  57: 'Edson Queiroz', 58: 'Engenheiro Luciano Cavalcante', 59: 'Guajeru', 60: 'Guararapes',
  61: 'Jangurussu', 62: 'Jardim das Oliveiras', 63: 'Lagoa Redonda', 64: 'Sapiranga-Coité',
  65: 'Messejana', 66: 'Parque Iracema', 67: 'Parque Manibura', 68: 'Paupina',
  69: 'Pedras', 70: 'Sabiaguaba', 71: 'Salinas', 72: 'Bom Jardim',
  73: 'Bonsucesso', 74: 'Canindezinho', 75: 'Conjunto Ceará II', 76: 'Conjunto Esperança',
  77: 'Rachel de Queiroz', 78: 'Granja Lisboa', 79: 'Granja Portugal', 80: 'Jardim Cearense',
  81: 'Manoel Sátiro', 82: 'Maraponga', 83: 'Mondubim', 84: 'Parque Dois Irmãos',
  85: 'Parque Presidente Vargas', 86: 'Parque São José', 87: 'Parque Santa Rosa', 88: 'Passaré',
  89: 'Prefeito José Walter', 90: 'Siqueira', 91: 'Aerolândia', 92: 'Aeroporto',
  93: 'Alto da Balança', 94: 'Bela Vista', 95: 'Boa Vista-Castelão', 96: 'Couto Fernandes',
  97: 'Demócrito Rocha', 98: 'Dias Macêdo', 99: 'Itaoca', 100: 'Itaperi',
  101: 'Jóquei Clube', 103: 'Montese', 104: 'Pan-Americano', 105: 'Parangaba',
  106: 'Pici', 107: 'Serrinha', 108: 'Vila Peri', 109: 'Vila União',
  110: 'Cais do Porto', 111: 'Cidade 2000', 112: 'Manuel Dias Branco', 113: 'Praia do Futuro I',
  114: 'Praia do Futuro II', 115: 'Planalto Ayrton Senna', 116: 'De Lourdes', 117: 'Conjunto Palmeiras',
  118: 'São Bento', 119: 'Olavo Oliveira', 120: 'Parque Santa Maria', 121: 'Novo Mondubim',
  122: 'Aracapé',
}

/** Trecho do contorno da cidade que é mar: da foz do rio Ceará (oeste) à do
    Cocó/Sabiaguaba (leste), nas unidades do mapa. */
export const COAST: readonly (readonly [number, number])[] = [
  [729,0], [754,20], [772,30], [809,37], [821,22], [850,54], [875,64], [900,96],
  [911,102], [920,94], [944,119], [1001,147], [1003,152], [1036,164], [1076,166], [1076,172],
  [1104,189], [1123,194], [1133,187], [1162,206], [1181,214], [1189,208], [1214,234], [1235,244],
  [1254,260], [1278,274], [1286,273], [1310,291], [1327,295], [1339,307], [1356,316], [1370,305],
  [1378,318], [1388,329], [1419,353], [1431,355], [1459,370], [1478,369], [1538,395], [1575,406],
  [1585,400], [1608,405], [1599,438], [1609,405], [1618,409], [1637,394], [1645,376], [1658,380],
  [1664,371], [1683,378], [1691,363], [1701,369], [1742,382], [1775,389], [1795,388], [1818,380],
  [1826,397], [1846,413], [1910,437], [1918,446], [1952,464], [1993,473], [2061,479], [2066,472],
  [2086,475], [2113,472], [2131,456], [2144,452], [2152,441], [2182,449], [2216,438], [2235,442],
  [2283,422], [2292,413], [2303,415], [2320,405], [2330,385], [2314,354], [2313,340], [2342,297],
  [2372,212], [2340,180], [2350,170], [2318,132], [2281,124], [2282,119], [2352,136], [2365,143],
  [2378,156], [2412,219], [2421,219], [2436,231], [2462,242], [2556,193], [2556,196], [2508,225],
  [2509,251], [2516,283], [2515,298], [2528,350], [2542,395], [2545,411], [2567,458], [2588,511],
  [2616,555], [2537,593], [2617,556], [2632,589], [2642,605], [2665,656], [2737,798], [2736,799],
  [2757,838], [2767,847], [2828,974], [2842,988], [2846,1005], [2858,1021], [2869,1047], [2882,1064],
  [2903,1105], [2903,1122], [2915,1143], [2930,1137], [2952,1169], [2961,1192], [2990,1243], [3036,1324],
  [3073,1380], [3084,1403], [3103,1433], [3110,1450], [3129,1473], [3150,1507], [3177,1558], [3185,1565],
  [3201,1594], [3215,1607], [3246,1650], [3267,1686], [3296,1723], [3329,1777], [3367,1831], [3388,1857],
  [3400,1905],
]

/** Latitude/longitude → unidades do mapa. Ajuste por mínimos quadrados entre
    os polígonos originais e os simplificados (erro mediano de 0,3 unidade em 3400). */
export const project = (lat: number, lng: number): [number, number] => [
  14397.21 * lng + 556278.345,
  -14428.28 * lat - 53265.142,
]
