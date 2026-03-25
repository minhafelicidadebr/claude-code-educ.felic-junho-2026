// Catálogo canônico das Regiões Administrativas do Distrito Federal
export interface RAEntry {
  code: string;
  name: string;
  label: string;
}

export const DF_RA_CATALOG: RAEntry[] = [
  { code: 'RA-I', name: 'Plano Piloto', label: 'Plano Piloto' },
  { code: 'RA-II', name: 'Gama', label: 'Gama' },
  { code: 'RA-III', name: 'Taguatinga', label: 'Taguatinga' },
  { code: 'RA-IV', name: 'Brazlândia', label: 'Brazlândia' },
  { code: 'RA-V', name: 'Sobradinho', label: 'Sobradinho' },
  { code: 'RA-VI', name: 'Planaltina', label: 'Planaltina' },
  { code: 'RA-VII', name: 'Paranoá', label: 'Paranoá' },
  { code: 'RA-VIII', name: 'Núcleo Bandeirante', label: 'N. Bandeirante' },
  { code: 'RA-IX', name: 'Ceilândia', label: 'Ceilândia' },
  { code: 'RA-X', name: 'Guará', label: 'Guará' },
  { code: 'RA-XI', name: 'Cruzeiro', label: 'Cruzeiro' },
  { code: 'RA-XII', name: 'Samambaia', label: 'Samambaia' },
  { code: 'RA-XIII', name: 'Santa Maria', label: 'Santa Maria' },
  { code: 'RA-XIV', name: 'São Sebastião', label: 'São Sebastião' },
  { code: 'RA-XV', name: 'Recanto das Emas', label: 'Recanto das Emas' },
  { code: 'RA-XVI', name: 'Lago Sul', label: 'Lago Sul' },
  { code: 'RA-XVII', name: 'Riacho Fundo', label: 'Riacho Fundo' },
  { code: 'RA-XVIII', name: 'Lago Norte', label: 'Lago Norte' },
  { code: 'RA-XIX', name: 'Candangolândia', label: 'Candangolândia' },
  { code: 'RA-XX', name: 'Águas Claras', label: 'Águas Claras' },
  { code: 'RA-XXI', name: 'Riacho Fundo II', label: 'Riacho Fundo II' },
  { code: 'RA-XXII', name: 'Sudoeste/Octogonal', label: 'Sudoeste' },
  { code: 'RA-XXIII', name: 'Varjão', label: 'Varjão' },
  { code: 'RA-XXIV', name: 'Park Way', label: 'Park Way' },
  { code: 'RA-XXV', name: 'SCIA/Estrutural', label: 'Estrutural' },
  { code: 'RA-XXVI', name: 'Sobradinho II', label: 'Sobradinho II' },
  { code: 'RA-XXVII', name: 'Jardim Botânico', label: 'Jardim Botânico' },
  { code: 'RA-XXVIII', name: 'Itapoã', label: 'Itapoã' },
  { code: 'RA-XXIX', name: 'SIA', label: 'SIA' },
  { code: 'RA-XXX', name: 'Vicente Pires', label: 'Vicente Pires' },
  { code: 'RA-XXXI', name: 'Fercal', label: 'Fercal' },
  { code: 'RA-XXXIII', name: 'Sol Nascente/Pôr do Sol', label: 'Sol Nascente' },
  { code: 'RA-XXXIV', name: 'Arniqueira', label: 'Arniqueira' },
];

export function getRAByCode(code: string): RAEntry | undefined {
  return DF_RA_CATALOG.find(r => r.code === code);
}

export function getRAByName(name: string): RAEntry | undefined {
  const lower = name.toLowerCase();
  return DF_RA_CATALOG.find(r => r.name.toLowerCase() === lower || r.label.toLowerCase() === lower);
}
