import type { ClinicalCase, MapEntity } from '@/types';
import { NO_ANSWERS } from '@/types';

export const NPCS: MapEntity[] = [
  { id: 'acs', kind: 'npc', name: 'ACS (Território)', x: 5, y: 4, sprite: { skin: '#9c6b43', hair: '#2b2b33', top: '#4ade80', bottom: '#16a34a' } },
  { id: 'enfermeira', kind: 'npc', name: 'Enf. Paula', x: 15, y: 18, sprite: { skin: '#f7d0a4', hair: '#b3475d', top: '#2dd4bf', bottom: '#475569' } },
  { id: 'dentista', kind: 'npc', name: 'Dent. Sandra', x: 19, y: 18, sprite: { skin: '#f7d0a4', hair: '#7d5a3c', top: '#f472b6', bottom: '#475569' } },
];

const no = (ids: number[]): Record<number, string> =>
  Object.fromEntries(ids.map((i) => [i, NO_ANSWERS[i % NO_ANSWERS.length]]));

const ph = (s: Record<number, string>): Record<number, string> => s;

const SEM_ALTERACOES = 'Sem alterações.';

export const CASES: ClinicalCase[] = [
  {
    id: 'jose',
    name: 'Sr. José Almeida',
    age: '68 anos',
    sprite: { skin: '#eab586', hair: '#c9c3b4', top: '#818cf8', bottom: '#475569', gender: 'm' },
    complaint: 'Estou com uma dor na nuca e uma tontura desde ontem.',
    arrivedHow: 'Veio acompanhado da filha.',
    triage: { pa: '176/104 mmHg', fc: '84 bpm', fr: '16 irpm', tax: '36,5 °C', sat: '97% em ar ambiente' },
    microarea: 1,
    acsNote: 'Relata que Sr. José usa vários medicamentos, mora sozinho durante o dia e ficou sem Losartana e Hidroclorotiazida na última semana porque acabou o estoque dele e esqueceu de retirar na UBS.',
    dental: 'Xerostomia leve por uso de anti-hipertensivos.',
    exams: [
      { id: 'ecg', name: 'ECG', result: 'Sobrecarga ventricular esquerda, sem isquemia aguda.', highlight: true },
      { id: 'hgt', name: 'HGT (glicemia capilar)', result: '104 mg/dL — normal.' },
      { id: 'eas', name: 'EAS (Sumário de Urina)', result: 'Sem alterações significativas.' },
    ],
    diagnosis: [
      { text: 'Crise hipertensiva urgente (emergência) — internar para redução venosa da PA', feedback: 'Incorreto. Emergência hipertensiva exige lesão aguda de órgão-alvo. O ECG mostra sobrecarga crônica, sem isquemia aguda, e não há déficits focais.' },
      { text: 'HAS descompensada / pseudocrise hipertensiva por má adesão ao tratamento', correct: true, feedback: 'Correto! PA elevada sem lesão aguda de órgão-alvo + suspensão recente de Losartana/HCT = pseudocrise por má adesão. Reintroduzir medicação oral e reavaliar em curto prazo.' },
      { text: 'Feocromocitoma — investigar catecolaminas', feedback: 'Incorreto. Sem sudorese profusa nem crises paroxísticas típicas. A causa mais provável é a má adesão recente.' },
      { text: 'AVC isquêmico agudo — encaminhar para trombólise', feedback: 'Incorreto. Sem sinais focais ao exame neurológico. Tontura e visão embaçada são sintomas de elevação pressórica.' },
    ],
    conduct: [
      { text: 'Encaminhar à emergência para reduzir a PA rapidamente com hipotensores venosos', feedback: 'Incorreto. Redução rápida da PA em pseudocrise causa risco de hipoperfusão cerebral e iatrogenia.' },
      { text: 'Reintroduzir anti-hipertensivo contínuo, organizar caixa de remédios com apoio da ACS e agendar retorno', correct: true, feedback: 'Correto! Reintroduzir a dupla, conferir disponibilidade na RENAME, organizar a caixa de remédios com a ACS Dona Nazaré e agendar retorno em poucos dias.', meds: [{ name: 'Losartana 50mg', rename: 'ok' }, { name: 'Hidroclorotiazida 25mg', rename: 'low' }] },
      { text: 'Só orientar dieta hipossódica e retornar em 6 meses', feedback: 'Incorreto. PA 176/104 com sintomas exige conduta imediata.' },
      { text: 'Prescrever analgésico para a cefaleia e liberar sem reavaliar', feedback: 'Incorreto. Tratar só o sintoma ignora a suspensão do anti-hipertensivo.' },
    ],
    impact: { vinculo: 10, fichaSUS: 1, icsap: 1 },
    requirements: { visita: true },
    consequences: { semVisita: 'Sr. José não organizou a caixa de remédios: retorna em poucas semanas com nova descompensação da HAS.' },
    anamnesis: {
      '1:Há quanto tempo começou?': 'Começou ontem de manhã, doutor(a).',
      '1:Como iniciou?': 'Foi aparecendo aos poucos na nuca, meio pulsátil.',
      '1:O que melhora ou piora?': 'Quando levanto dá tontura; deitado melhora um pouco.',
      '12:Possui doenças crônicas como hipertensão ou diabetes?': 'Tenho pressão alta há 15 anos.',
      '12:Usa medicamentos contínuos?': 'Tomava losartana e hidroclorotiazida, mas acabou faz uns 7 dias e não fui buscar.',
      '12:Tem alergias?': 'Nunca tive alergia a remédio não.',
      '7:Dor de cabeça, tontura ou visão turva?': 'A tontura é leve ao levantar e a visão ficou um pouco embaçada hoje. Falo e mexo tudo normal.',
      '7:Formigamento, fraqueza ou desmaios?': 'Não, nada de formigamento nem desmaio.',
      '3:Dor ou aperto no peito?': 'Não sinto dor nem aperto no peito.',
      '3:Falta de ar ao deitar ou aos esforços?': 'Respiro normal, doutor(a).',
      '3:Palpitações ou inchaço nas pernas?': 'O coração acelera um pouco quando a cabeça dói, mas sem inchaço.',
    },
    categoryFallback: no([2, 4, 5, 6, 8, 9, 10, 11, 13, 14]),
    physical: ph({
      1: 'BEG, corado, hidratado, eupneico em repouso. Afebril.',
      2: 'Pescoço livre, sem linfonodomegalia, sem bócio, sem ingurgitamento jugular.',
      3: 'RCR em 2 tempos, B4 audível, sem sopros. Pulsos cheios e simétricos. Sem edema.',
      4: 'MV presente bilateralmente, sem ruídos adventícios.',
      5: 'Abdome plano, flácido, indolor, sem visceromegalias.',
      6: 'Genitália externa sem alterações.',
      7: 'Sem déficits focais: pupilas isocóricas, fala normal, força preservada.',
      8: 'Pele íntegra, sem exantema. Enchimento capilar < 2s. Sem edema.',
    }),
  },
  {
    id: 'lucas',
    name: 'Lucas Ferreira',
    age: '25 anos',
    sprite: { skin: '#9c6b43', hair: '#2b2b33', top: '#4ade80', bottom: '#475569', gender: 'm' },
    complaint: 'Tô com uma febre muito alta e uma dor no corpo que parece que quebrou meus ossos.',
    arrivedHow: 'Veio por conta própria.',
    triage: { pa: '112/72 mmHg', fc: '104 bpm', fr: '18 irpm', tax: '39,1 °C', sat: '98% em ar ambiente' },
    microarea: 2,
    acsNote: 'Relata acúmulo de água parada nas palafitas da rua e 5 vizinhos com quadro febril semelhante na última semana.',
    exams: [
      { id: 'dengue', name: 'Teste Rápido Dengue (NS1)', result: 'POSITIVO / Reagente para dengue (fase aguda).', highlight: true },
      { id: 'hemograma', name: 'Hemograma Completo', result: 'Hematócrito 43%, Plaquetas 145.000/mm³ (discreta plaquetopenia).', highlight: true },
      { id: 'eas', name: 'EAS (Sumário de Urina)', result: 'Sem alterações significativas.' },
    ],
    diagnosis: [
      { text: 'Dengue com sinais de alarme — encaminhar para observação hospitalar', feedback: 'Incorreto. Sem dor abdominal intensa, sem vômitos persistentes, sem sangramento, prova do laço negativa, hemodinamicamente estável.' },
      { text: 'Dengue sem sinais de alarme (Grupo A) — manejo ambulatorial na APS', correct: true, feedback: 'Correto! Febre alta súbita + mialgia + dor retro-orbitária + exantema + NS1 positivo + prova do laço negativa = Dengue Grupo A.' },
      { text: 'Malária — solicitar gota espessa', feedback: 'Incorreto. Sem viagem para área de transmissão. NS1 positivo e surto no bairro fecham o diagnóstico.' },
      { text: 'Leptospirose — iniciar doxiciclina', feedback: 'Parcialmente plausível pela exposição, mas NS1 positivo e dor retro-orbitária apontam para dengue.' },
    ],
    conduct: [
      { text: 'Internar para hidratação venosa e observação', feedback: 'Incorreto. Grupo A é manejado em casa. Internação é para Grupo B ou mais grave.' },
      { text: 'Hidratação oral vigorosa (60 mL/kg/dia), dipirona/paracetamol, contraindicar AINEs e AAS, orientar sinais de alarme e notificar no SINAN', correct: true, feedback: 'Correto! Hidratação oral vigorosa, apenas dipirona ou paracetamol, orientação de sinais de alarme e notificação SINAN (doença de notificação compulsória).', meds: [{ name: 'Dipirona 500mg', rename: 'ok' }, { name: 'Sais de reidratação oral', rename: 'ok' }] },
      { text: 'Prescrever ibuprofeno para a mialgia, que é mais eficaz', feedback: 'Incorreto e perigoso! AINEs são contraindicados na dengue pelo risco de hemorragia.' },
      { text: 'Solicitar sorologia para HIV e encaminhar ao reumatologista', feedback: 'Incorreto. O quadro + NS1 positivo + surto fecham o diagnóstico.' },
    ],
    impact: { fichaSUS: 1, icsap: 1 },
    requirements: { fichaSUS: true, visita: true },
    consequences: { semFicha: 'Dengue sem notificação SINAN: vigilância municipal cobra o registro — pendência de registro no fechamento.' },
    susForm: {
      title: 'Ficha SUS — Dengue (vigilância epidemiológica)',
      checkboxes: [
        { id: 'sinan', label: 'Notificação/Investigação SINAN', group: 'registro' },
        { id: 'acompanhamento', label: 'Registro de acompanhamento na APS', group: 'registro' },
        { id: 'busca', label: 'Acionar busca ativa de casos febris no território', group: 'acao' },
        { id: 'contatos', label: 'Orientar vizinhança e controle vetorial', group: 'acao' },
      ],
      feedback: 'A notificação da dengue no SINAN aciona o controle vetorial no bairro e protege toda a comunidade.',
    },
    homeVisit: {
      micro: 2,
      sceneTitle: 'Visita Domiciliar — Vila Nova (palafitas)',
      sceneDesc: 'Você e o ACS Marcos Vinícius chegam à casa de Lucas sobre a água. O quarto é pequeno e quente.',
      clues: [
        { label: 'Caixa d\u2019água destampada com larvas', reveal: 'Água parada sem tampa — principal criadouro de Aedes aegypti na rua.' },
        { label: 'Quarto úmido, quente e pouco ventilado', reveal: 'Ambiente propicia vetores e agrava o desconforto febril do paciente.' },
        { label: 'Cartela de dipirona pela metade na mesa', reveal: 'Lucas tem automedicação parcial — importante orientar dose e horário.' },
      ],
      prompt: 'Qual conduta compartilhada você e o ACS assumem para a casa e a rua?',
      options: [
        { text: 'Orientar tampagem e descarte correto, mutirão de limpeza com a comunidade', correct: true, feedback: 'Correto! Ações de educação popular + vigilância vetorial quebram o ciclo do mosquito.' },
        { text: 'Apenas orientar Lucas a fechar a janela para não entrar mosquito', feedback: 'Incorreto. Fechar janela não resolve os criadouros e piora a ventilação.' },
        { text: 'Nada a fazer na casa, o tratamento do paciente resolve tudo', feedback: 'Incorreto. Sem controle ambiental, ele e os vizinhos voltam a se infectar.' },
      ],
      bonusTip: 'Dica extra: com 5 vizinhos febrilitos, a busca ativa de casos febris na rua é essencial para detectar novos casos cedo.',
    },
    anamnesis: {
      '1:Há quanto tempo começou?': 'De repente, há 3 dias, doutor(a).',
      '1:Como iniciou?': 'De uma hora pra outra: febre e dor no corpo juntas.',
      '1:O que melhora ou piora?': 'A dipirona baixa a febre um pouco, mas a dor no corpo volta logo.',
      '2:Teve febre ou calafrios?': 'Febre de 39 graus com calafrio no primeiro dia.',
      '2:Perda de peso ou falta de apetite?': 'Sem fome, não consegui comer quase nada hoje.',
      '2:Cansaço intenso?': 'Um cansaço absurdo, doutor(a), não levanto da cama.',
      '9:Dor no corpo, nas articulações ou dor atrás dos olhos?': 'O corpo todo dói e atrás dos olhos é o pior, parece que vão sair da órbita.',
      '10:Manchas vermelhas na pele, coceira, sangramentos ou caroços/ínguas?': 'Uns pontinhos vermelhos no tronco apareceram hoje, mas sem sangramento de gengiva ou nariz.',
      '5:Dor abdominal, náuseas ou vômitos?': 'Náusea leve, vomitei uma vez só. Sem dor forte na barriga.',
      '6:Ardência ao urinar ou aumento da frequência urinária?': 'Tô urinando pouco, porque não tô bebendo água direito.',
      '6:Alteração na cor/cheiro da urina?': 'Tá bem escura, doutor(a).',
      '13:Fuma, bebe álcool ou teve contato com pessoas doentes/água parada?': 'Bebo cerveja às vezes. Na minha rua tem água parada nas palafitas!',
      '14:Alguém na família ou na mesma casa apresenta sintomas parecidos ou doenças crônicas?': '5 vizinhos doentes na mesma semana, com a mesma febre e dor no corpo!',
    },
    categoryFallback: no([3, 4, 7, 8, 11, 12]),
    physical: ph({
      1: 'Febril (39,1 °C), prostrado, hidratado, boa perfusão periférica.',
      2: 'Sem linfonodomegalia, sem rigidez de nuca.',
      3: 'RCR 2T, taquicardia leve (104 bpm), sem sopros. Sem edema.',
      4: 'MV presente bilateralmente, sem ruídos adventícios.',
      5: 'Indolor à palpação profunda, SEM hepatomegalia, sem ascite.',
      6: 'Genitália externa sem alterações.',
      7: 'Alerta e orientado, sem letargia, sem sinais focais.',
      8: 'Exantema maculopapular discreto no tronco. Prova do laço NEGATIVA. Enchimento capilar < 2s.',
    }),
  },
  {
    id: 'maria',
    name: 'Dona Maria do Carmo',
    age: '34 anos',
    sprite: { skin: '#c68b5e', hair: '#4a3428', top: '#fb7185', bottom: '#475569', gender: 'f' },
    complaint: 'Tá ardendo muito para fazer xixi e eu vou no banheiro toda hora.',
    arrivedHow: 'Veio por conta própria.',
    triage: { pa: '118/76 mmHg', fc: '86 bpm', fr: '16 irpm', tax: '36,9 °C', sat: '99% em ar ambiente' },
    microarea: 2,
    acsNote: 'Informa dificuldade de acesso a água encanada tratada na região das palafitas e que a paciente trabalha o dia inteiro segurando a urina.',
    exams: [
      { id: 'eas', name: 'EAS / Sumário de Urina', result: 'Leucocitúria intensa, nitrito POSITIVO, hematúria discreta.', highlight: true },
      { id: 'gravidez', name: 'Teste Rápido de Gravidez', result: 'NEGATIVO.', highlight: true },
      { id: 'hemograma', name: 'Hemograma Completo', result: 'Leucócitos 8.900/mm³, sem desvio à esquerda. Hemoglobina 12,6 g/dL.' },
    ],
    diagnosis: [
      { text: 'Pielonefrite (ITU alta) — internar para antibiótico venoso', feedback: 'Incorreto. Sem febre, sem dor em flanco, Giordano negativo. É infecção baixa.' },
      { text: 'ITU baixa (Cistite Aguda não complicada)', correct: true, feedback: 'Correto! Disúria + polaciúria + urgência + dor em hipogástrio sem febre nem dor lombar = cistite aguda não complicada.' },
      { text: 'Vaginose bacteriana — tratar com metronidazol', feedback: 'Incorreto. Sem corrimento vaginal; a queixa é urinária.' },
      { text: 'Cistite complicada — solicitar urocultura antes de tudo', feedback: 'Parcialmente plausível, mas urocultura é para ITU complicada. Com gravidez negativa, tratamento empírico é adequado.' },
    ],
    conduct: [
      { text: 'Antibioticoterapia empírica (Fosfomicina dose única ou Nitrofurantoína 5 dias), hidratação e orientações de higiene', correct: true, feedback: 'Correto! Nitrofurantoína por 5 dias ou Fosfomicina dose única, hidratação abundante e orientações de higiene e de não segurar a urina.', meds: [{ name: 'Fosfomicina 3g', rename: 'ok' }, { name: 'Nitrofurantoína 100mg', rename: 'low' }] },
      { text: 'Solicitar urocultura e aguardar resultado antes de qualquer tratamento', feedback: 'Parcialmente correto, mas desnecessário em cistite simples. Atrasaria o alívio.' },
      { text: 'Internar para antibioticoterapia venosa e exames de imagem', feedback: 'Incorreto. Paciente estável, afebril, sem sinais de alarme.' },
      { text: 'Só orientar hidratação e retornar se piorar, sem antibiótico', feedback: 'Incorreto. Cistite bacteriana com nitrito positivo requer antibiótico.' },
    ],
    impact: { fichaSUS: 1, icsap: 1 },
    requirements: { fichaSUS: true, grupo: true },
    consequences: { semGrupo: 'Sem ação educativa na microárea, ITUs de repetição da Vila Nova continuam sem prevenção territorial.' },
    susForm: {
      title: 'Ficha SUS — ITU de repetição (atenção territorial)',
      checkboxes: [
        { id: 'acompanhamento', label: 'Registro de acompanhamento na APS', group: 'registro' },
        { id: 'agua', label: 'Acionar vigilância: qualidade da água na microárea', group: 'acao' },
        { id: 'educacao', label: 'Ação educativa sobre higiene e hidratação', group: 'acao' },
      ],
      feedback: 'Registrar ITUs recorrentes conecta o caso à vigilância da água da Vila Nova — causa territorial do problema.',
    },
    homeVisit: {
      micro: 2,
      sceneTitle: 'Visita Domiciliar — Vila Nova (casa de Maria)',
      sceneDesc: 'Você e o ACS Marcos Vinícius visitam a casa de Maria, ao lado do esgoto a céu aberto. O banheiro é coletivo.',
      clues: [
        { label: 'Cacimba com água não tratada ao lado da casa', reveal: 'Água sem tratamento — risco de infecções de repetição na família toda.' },
        { label: 'Banheiro coletivo longe, com fila', reveal: 'Maria realmente segura a urina o dia inteiro no trabalho e em casa.' },
        { label: 'Sobras de antibiótico antigo na cozinha', reveal: 'Automedicação com sobras — risco de resistência e tratamento errado.' },
      ],
      prompt: 'Qual conduta compartilhada você e o ACS assumem?',
      options: [
        { text: 'Recolher as sobras de antibiótico, orientar hidratação e pausas para urinar + encaminhar queixa de água à vigilância', correct: true, feedback: 'Correto! Educação em saúde + cuidado individual + ação intersetorial sobre o saneamento.' },
        { text: 'Recomendar que Maria volte a tomar as sobras de antibiótico quando doer', feedback: 'Incorreto e perigoso! Automedicação com sobras causa resistência bacteriana.' },
        { text: 'Só reforçar que ela urine menos para não sentir ardência', feedback: 'Incorreto. Segurar a urina é justamente um dos fatores causais da ITU.' },
      ],
      bonusTip: 'Dica extra: ITU de repetição + água não tratada = considerar incluir Maria no grupo operativo da microárea.',
    },
    anamnesis: {
      '1:Há quanto tempo começou?': 'Há uns 2 dias, doutor(a).',
      '1:Como iniciou?': 'Foi começando devagar, a ardência foi aumentando.',
      '1:O que melhora ou piora?': 'Urina morna alivia um pouquinho; segurar o xixi piora tudo.',
      '6:Ardência ao urinar ou aumento da frequência urinária?': 'Arde demais e vou ao banheiro toda hora, é urgente!',
      '6:Alteração na cor/cheiro da urina?': 'Tá turva e com odor forte.',
      '6:Corrimento?': 'Corrimento não tenho não.',
      '2:Teve febre ou calafrios?': 'Não tive febre nem calafrio.',
      '5:Dor abdominal, náuseas ou vômitos?': 'Dói um pouco embaixo da barriga, mas sem náusea nem vômito.',
      '5:Como está o intestino e a cor das fezes?': 'Intestino normal, doutor(a).',
      '13:Como é o saneamento e a água da casa?': 'A água da minha casa não é encanada, é de cacimba. E eu seguro o xixi o dia todo no trabalho.',
      '12:Possui doenças crônicas como hipertensão ou diabetes?': 'Não tenho nenhuma doença não.',
      '12:Usa medicamentos contínuos?': 'Não uso remédio contínuo.',
      '11:Como está o sono e o ânimo?': 'Durmo bem, tô tranquila.',
    },
    categoryFallback: no([3, 4, 7, 8, 9, 10, 14]),
    physical: ph({
      1: 'BEG, afebril (36,9 °C), hidratada.',
      2: 'Pescoço livre, sem gânglios, sem ingurgitamento jugular.',
      3: 'RCR 2T, sem sopros. FC 86 bpm. PA 118×76 mmHg. Sem edema.',
      4: 'MV presente bilateralmente, sem ruídos adventícios.',
      5: 'Dor leve à palpação profunda em hipogástrio. Giordano NEGATIVO bilateralmente.',
      6: 'Genitália externa sem lesões, sem corrimento patológico.',
      7: 'Alerta e orientada, sem sinais focais.',
      8: 'Pele íntegra, sem exantema, sem edema.',
    }),
  },
  {
    id: 'camila',
    name: 'Camila Santos',
    age: '29 anos',
    sprite: { skin: '#eab586', hair: '#2b2b33', top: '#a78bfa', bottom: '#475569', gender: 'f' },
    complaint: 'Meu coração dispara do nada, não consigo dormir e vivo com um aperto de medo.',
    arrivedHow: 'Veio acompanhada da ACS Rosângela.',
    triage: { pa: '128/82 mmHg', fc: '98 bpm', fr: '20 irpm', tax: '36,6 °C', sat: '99% em ar ambiente' },
    microarea: 3,
    acsNote: 'Relata conflitos armados frequentes na rua nas últimas semanas, barreira de acesso ao posto e histórico de violência psicológica doméstica.',
    dental: 'Desgaste oclusal compatível com bruxismo noturno.',
    exams: [
      { id: 'ecg', name: 'ECG', result: 'Taquicardia sinusal, sem alterações isquêmicas.', highlight: true },
      { id: 'hgt', name: 'HGT (glicemia capilar)', result: '92 mg/dL — normal.' },
      { id: 'tsh', name: 'TSH (se disponível na UBS)', result: 'Normal — exclui causa tireoidiana.' },
      { id: 'hemograma', name: 'Hemograma Completo', result: 'Sem alterações.' },
    ],
    diagnosis: [
      { text: 'Arritmia cardíaca — encaminhar ao cardiologista para Holter', feedback: 'Incorreto. ECG mostra apenas taquicardia sinusal, resposta fisiológica à ansiedade.' },
      { text: 'Transtorno de Ansiedade / Reação Aguda ao Estresse associada à violência territorial e doméstica', correct: true, feedback: 'Correto! Crises de taquicardia + medo intenso + insônia + hipervigilância, agravadas por violência doméstica e territorial, sem causa orgânica.' },
      { text: 'Hipertiroidismo — tratar com antitireoidiano', feedback: 'Incorreto. TSH normal, tireoide impalpável, sem intolerância ao calor nem perda de peso.' },
      { text: 'Asma emocional — prescrever broncodilatador', feedback: 'Incorreto. Sem chiado, sem tosse, sem dispneia. Respiratório normal.' },
    ],
    conduct: [
      { text: 'Encaminhar ao pronto-socorro para investigação cardíaca de urgência', feedback: 'Incorreto. ECG sem isquemia, sem dor torácica típica, estável. É quadro de ansiedade.' },
      { text: 'Acolhimento e escuta qualificada, acionar Matriciamento eMulti/CAPS/CRAS, notificar violência interpessoal e construir Plano Terapêutico Singular', correct: true, feedback: 'Correto! Acolhimento + rede intersetorial (CAPS, CRAS) + notificação compulsória da violência + PTS com apoio da ACS Rosângela.', meds: [{ name: 'Encaminhamento CAPS', rename: 'ok' }, { name: 'Encaminhamento CRAS', rename: 'ok' }] },
      { text: 'Prescrever benzodiazepínico de uso contínuo por 6 meses', feedback: 'Incorreto. Uso contínuo causa dependência. A base é acolhimento + rede + psicoterapia.' },
      { text: 'Só orientar exercícios de respiração e agendar retorno em 3 meses', feedback: 'Incorreto. Há risco social ativo — a rede de proteção deve ser acionada agora.' },
    ],
    impact: { vinculo: 12, equipe: 8, fichaSUS: 1 },
    requirements: { visita: true, fichaSUS: true, matriciamento: true },
    consequences: {
      semFicha: 'Violência sem notificação conforme protocolo: rede de proteção não é acionada — acompanhamento pendente.',
      semMatriciamento: 'Camila ficou sem plano de proteção articulado: risco social segue ativo no território.',
    },
    susForm: {
      title: 'Ficha SUS — Notificação de Violência Interpessoal',
      checkboxes: [
        { id: 'sinan', label: 'Notificação SINAN (violência interpessoal)', group: 'registro' },
        { id: 'rede', label: 'Acionar rede de proteção: eMulti / CAPS / CRAS', group: 'acao' },
        { id: 'acs', label: 'Acompanhamento domiciliar pela ACS Rosângela', group: 'acao' },
      ],
      feedback: 'A notificação da violência ativa a rede de proteção — para casos como o de Camila, ela pode ser a diferença entre o agravamento e o cuidado.',
    },
    homeVisit: {
      micro: 3,
      sceneTitle: 'Visita Domiciliar — Morro da Esperança (casa de Camila)',
      sceneDesc: 'Você e a ACS Rosângela sobem o morro com cuidado. A casa de Camila é úmida e as paredes rachadas denunciam a tensão da rua.',
      clues: [
        { label: 'Quarto úmido e pouco ventilado (mofo na parede)', reveal: 'Moradia úmida agrava a insônia e o desconforto respiratório noturno.' },
        { label: 'Barulho de discussão na casa vizinha', reveal: 'A violência doméstica no entorno é constante — Camila vive em hipervigilância real.' },
        { label: 'Nenhum número de emergência na parede ou na geladeira', reveal: 'Camila não sabe a quem chamar em crise — falta vínculo com a rede de proteção.' },
      ],
      prompt: 'Qual conduta compartilhada você e a ACS Rosângela assumem?',
      options: [
        { text: 'Deixar contatos da rede (CRAS/CAPS/Disque 100) com Camila e combinar visitas semanais da ACS', correct: true, feedback: 'Correto! Vínculo contínuo + rede de proteção acessível = cuidado territorial efetivo.' },
        { text: 'Apenas agendar retorno da médica em 6 meses', feedback: 'Incorreto. Em situação de violência ativa, afastamento prolongado é risco.' },
        { text: 'Sugerir que Camila resolva a situação conversando com o agressor', feedback: 'Incorreto e arriscado! Confrontar o agressor sem rede pode agravar a violência.' },
      ],
      bonusTip: 'Dica extra: o bruxismo noturno que a dentista achou é sinal físico da tensão — integra odontologia ao cuidado em saúde mental.',
    },
    anamnesis: {
      '1:Há quanto tempo começou?': 'Começou há uns 2 meses e piorou muito nas últimas semanas.',
      '1:Como iniciou?': 'Vem de repente, sem motivo, o coração dispara e vem um medo.',
      '1:O que melhora ou piora?': 'Quando consigo me acalmar passa; barulho na rua ou discussão em casa piora tudo.',
      '11:Como está o sono e o ânimo?': 'Não durmo há semanas! Fico atenta a tudo, choro fácil.',
      '11:Sente ansiedade ou medo constante?': 'Um medo constante, doutor(a). Medo da rua e de dentro de casa também.',
      '3:Palpitações ou inchaço nas pernas?': 'O coração dispara em repouso, nas crises. Sem inchaço.',
      '3:Dor ou aperto no peito?': 'Não sinto dor nem aperto no peito.',
      '3:Falta de ar ao deitar ou aos esforços?': 'Quando pego peso fico sem fôlego rápido, acho que é descondicionamento.',
      '7:Formigamento, fraqueza ou desmaios?': 'Nas crises sinto formigamento nas mãos e nos pés.',
      '12:Possui doenças crônicas como hipertensão ou diabetes?': 'Nunca tive problema de saúde não.',
      '12:Usa medicamentos contínuos?': 'Não tomo remédio contínuo.',
      '13:Fuma, bebe álcool ou teve contato com pessoas doentes/água parada?': 'Não fumo nem bebo. Mas na minha rua tem trote, tem tiro... e em casa a situação também não está boa não.',
      '14:Alguém na família ou na mesma casa apresenta sintomas parecidos ou doenças crônicas?': 'Minha mãe era nervosa, tomava remédio. Em casa, só eu e meu companheiro.',
    },
    categoryFallback: no([2, 4, 5, 6, 8, 9, 10]),
    physical: ph({
      1: 'Fácies ansiosa, inquieta, hidratada. Afebril.',
      2: 'Tireoide impalpável, sem linfonodomegalia.',
      3: 'RCR 2T, taquicardia leve (96 bpm), sem sopros. PA 128×82 mmHg.',
      4: 'MVUA, sem ruídos adventícios.',
      5: 'Abdome plano, flácido, indolor.',
      6: 'Genitália externa sem alterações.',
      7: 'Tremor fino de extremidades, sem outros sinais focais.',
      8: 'Sudorese palmar discreta, sem exantema, sem petéquias.',
    }),
  },
  {
    id: 'raimundo',
    name: 'Sr. Raimundo Nonato',
    age: '52 anos',
    sprite: { skin: '#9c6b43', hair: '#c9c3b4', top: '#60a5fa', bottom: '#475569', gender: 'm' },
    complaint: 'Tô com uma tosse que não passa há mais de um mês e suando frio à noite.',
    arrivedHow: 'Busca ativa da ACS Rosângela.',
    triage: { pa: '114/70 mmHg', fc: '90 bpm', fr: '20 irpm', tax: '37,7 °C', sat: '95% em ar ambiente' },
    microarea: 3,
    acsNote: 'Informa que Sr. Raimundo mora em casa pequena, úmida e pouco ventilada no Morro da Esperança com 5 familiares (incluindo um neto de 4 anos), e demorou a procurar a UBS por barreiras de acesso na comunidade.',
    exams: [
      { id: 'baar', name: 'Baciloscopia de Escarro (BAAR)', result: 'POSITIVO ++ para BAAR.', highlight: true },
      { id: 'trmtb', name: 'Teste Rápido Molecular (TRM-TB)', result: 'DETECTÁVEL para Mycobacterium tuberculosis.', highlight: true },
      { id: 'hiv', name: 'Teste Rápido HIV', result: 'Não reagente.' },
      { id: 'hemograma', name: 'Hemograma Completo', result: 'Leve anemia (Hb 11,2 g/dL), leucócitos normais.' },
    ],
    diagnosis: [
      { text: 'Pneumonia bacteriana comunitária — tratar com amoxicilina', feedback: 'Incorreto. Pneumonia é aguda (dias), sem sudorese noturna nem perda de peso. Achado em ápice pulmonar e cronicidade apontam para TB.' },
      { text: 'Tuberculose Pulmonar (Sintomático Respiratório)', correct: true, feedback: 'Correto! Tosse produtiva > 3 semanas + sudorese noturna + febre vespertina + perda de peso + estertores em ápice + BAAR positivo++ e TRM-TB detectável = TB Pulmonar confirmada.' },
      { text: 'DPOC por tabagismo — prescrever broncodilatador', feedback: 'Incorreto. DPOC não explica febre vespertina, sudorese noturna nem topografia em ápice.' },
      { text: 'Câncer de pulmão — encaminhar para TC e biópsia', feedback: 'Incorreto. BAAR++ + TRM-TB detectável fecham o diagnóstico de TB. O agente foi identificado.' },
    ],
    conduct: [
      { text: 'Encaminhar ao hospital para internação e isolamento respiratório', feedback: 'Incorreto. TB estável é tratada ambulatorialmente na UBS com TDO. Internação só em casos graves.' },
      { text: 'Iniciar esquema básico RIPE imediatamente na UBS, notificar no SINAN, organizar TDO com apoio da ACS e convocar os 5 contatos domiciliares', correct: true, feedback: 'Correto! RIPE imediato + notificação SINAN + TDO com a ACS Rosângela + investigação dos 5 contatos (incluindo o neto de 4 anos, prioritário).', meds: [{ name: 'Esquema RIPE ( Rifampicina + INH + Pirazinamida + Etambutol )', rename: 'low' }, { name: 'Piridoxina (B6) 50mg', rename: 'ok' }] },
      { text: 'Prescrever antibiótico para pneumonia e reavaliar em 1 semana', feedback: 'Incorreto. Perde-se tempo precioso: TB exige tratamento imediato, especialmente com o neto de 4 anos em casa.' },
      { text: 'Solicitar apenas TC de tórax e aguardar para iniciar tratamento', feedback: 'Incorreto. O diagnóstico já está confirmado. Aguardar mantém a transmissão na casa.' },
    ],
    impact: { vinculo: 10, fichaSUS: 1, icsap: 1 },
    requirements: { visita: true, fichaSUS: true },
    consequences: { semFicha: 'TB sem notificação: contatos domiciliares não são investigados — nova demanda de vigilância no mês seguinte.' },
    susForm: {
      title: 'Ficha SUS — Tuberculose (vigilância + TDO)',
      checkboxes: [
        { id: 'sinan', label: 'Notificação/Investigação SINAN', group: 'registro' },
        { id: 'tdo', label: 'Organizar TDO (Tratamento Diretamente Observado) na UBS', group: 'acao' },
        { id: 'contatos', label: 'Convocar os 5 contatos domiciliares para avaliação', group: 'acao' },
      ],
      feedback: 'Notificar a TB organiza a busca de contatos e o TDO — a barreira mais importante contra a transmissão na casa.',
    },
    homeVisit: {
      micro: 3,
      sceneTitle: 'Visita Domiciliar — Morro da Esperança (casa de Raimundo)',
      sceneDesc: 'Você e a ACS Rosângela entram na casa pequena de Raimundo: 6 pessoas, pouca luz, umidade nas paredes.',
      clues: [
        { label: 'Quarto único compartilhado por toda a família', reveal: 'O neto de 4 anos dorme no mesmo quarto — contato íntimo e prolongado com bacilífero.' },
        { label: 'Casa úmida, escura e sem ventilação', reveal: 'Ambiente fechado e úmido favorece a transmissão do bacilo.' },
        { label: 'Cartelas antigas de antibiótico incompletas', reveal: 'Uso prévio de antibiótico incompleto — atrasou o diagnóstico correto da TB.' },
      ],
      prompt: 'Qual conduta compartilhada você e a ACS Rosângela assumem para a casa?',
      options: [
        { text: 'Convocar todos os contatos para avaliação na UBS, orientar ventilação e organizar TDO diário na casa', correct: true, feedback: 'Correto! Investigação de contatos + melhoria ambiental + TDO = bloqueio da cadeia de transmissão.' },
        { text: 'Apenas orientar que Raimundo durma separado dos netos', feedback: 'Incorreto. Reduz, mas não elimina o risco: os contatos precisam ser avaliados.' },
        { text: 'Nada a fazer em casa, o tratamento do paciente resolve a transmissão', feedback: 'Incorreto. Os contatos domiciliares são prioritários na investigação de TB.' },
      ],
      bonusTip: 'Dica extra: dê prioridade ao neto de 4 anos na avaliação de contatos — crianças têm maior risco de forma grave (TB miliar).',
    },
    anamnesis: {
      '1:Há quanto tempo começou?': 'Uns 4-5 semanas, doutor(a).',
      '1:Como iniciou?': 'No começo era tosse seca; agora sai catarro amarelado.',
      '1:O que melhora ou piora?': 'Nada melhora, só piora à noite e com o frio da casa.',
      '2:Teve febre ou calafrios?': 'Febre baixa todo fim de tarde, e à noite sujo frio, molho a camisa toda.',
      '2:Perda de peso ou falta de apetite?': 'Perdi uns 4 quilos nesse último mês, doutor(a).',
      '4:Tosse seca ou com catarro?': 'Começou seca, agora é com catarro amarelado e não passa de jeito nenhum.',
      '4:Chiado no peito ou falta de ar?': 'Sem chiado. Mas tô sem fôlego quando esforço, pra subir ladeira.',
      '10:Manchas vermelhas na pele, coceira, sangramentos ou caroços/ínguas?': 'Uns caroços pequenos no pescoço apareceram, mas não doem.',
      '12:Possui doenças crônicas como hipertensão ou diabetes?': 'Não tenho pressão nem diabetes não.',
      '12:Usa medicamentos contínuos?': 'Não uso remédio contínuo. Mas já fumei muito, parei tem uns 5 anos.',
      '13:Como é o saneamento e a água da casa?': 'A casa é pequena, úmida e mal ventilada, moramos 6 pessoas dentro.',
      '14:Alguém na família ou na mesma casa apresenta sintomas parecidos ou doenças crônicas?': 'Moram comigo 5 pessoas, incluindo meu neto de 4 anos. Ninguém mais tá com tosse não... ainda.',
      '11:Como está o sono e o ânimo?': 'O ânimo tá baixo e durmo mal por causa da tosse e do suor.',
    },
    categoryFallback: no([3, 5, 6, 7, 8, 9]),
    physical: ph({
      1: 'Emagrecido, hipocorado +/4+, febril (37,7 °C).',
      2: 'Micropoliadenopatia cervical posterior, móveis e indolores. Sem bócio.',
      3: 'RCR 2T, sem sopros. FC 90 bpm. PA 114×70 mmHg. Sem edema.',
      4: 'MV DIMINUÍDO no ápice pulmonar direito, com estertores crepitantes nessa topografia.',
      5: 'Abdome plano, flácido, indolor, sem visceromegalias.',
      6: 'Genitália externa sem alterações.',
      7: 'Alerta e orientado, sem sinais focais.',
      8: 'Pele seca, sem exantema. Hipocromia palmar (+/4+). Sem petéquias.',
    }),
  },
];

export const QUEUE: string[] = ['jose', 'lucas', 'maria', 'camila', 'raimundo'];

// Casos especiais do Modo UBS Livre: reentradas por consequências pendentes
// e demandas aleatórias de vigilância/estoque.
export interface ReturnCase {
  id: string;
  baseCase: string;
  name: string;
  complaint: string;
  acsNote: string;
  diagnosisText: string;
  conductText: string;
  feedback: string;
  reason: string;
}

export const RETURN_CASES: ReturnCase[] = [
  {
    id: 'jose_retorno',
    baseCase: 'jose',
    name: 'Sr. José Almeida (retorno)',
    complaint: 'Doutor(a), a pressão subiu de novo e a cabeça não para de doer.',
    acsNote: 'A visita domiciliar não aconteceu e a caixa de remédios segue desorganizada. Faltou HCT na última semana.',
    diagnosisText: 'HAS descompensada de novo por má adesão — consequência da pendência da visita domiciliar',
    conductText: 'Reforçar a dupla, acionar a ACS Dona Nazaré para visita urgente e TDO simplificado da caixa de remédios',
    feedback: 'A visita domiciliar que não aconteceu tem consequência: o Sr. José retornou descompensado. Agora o acompanhamento territorial é prioridade.',
    reason: 'Visita domiciliar não realizada no atendimento anterior',
  },
  {
    id: 'tb_contato',
    baseCase: 'raimundo',
    name: 'Neto do Sr. Raimundo (contato de TB)',
    complaint: 'Meu avô tá com essa tosse e agora eu comecei a tossir também, doutora.',
    acsNote: 'Contato domiciliar de TB (neto de 4 anos) — investigação de contatos não concluída no atendimento anterior.',
    diagnosisText: 'Criança contato domiciliar de TB pulmonar — investigar IGRA/PTT e radiografia',
    conductText: 'Avaliação de infecção latente, radiografia e quimioprofilaxia conforme protocolo + notificação do contato',
    feedback: 'Sem a investigação de contatos, a cadeia de transmissão da TB continuou — o neto virou nova demanda de vigilância.',
    reason: 'Contatos de TB não investigados',
  },
  {
    id: 'camila_rede',
    baseCase: 'camila',
    name: 'Camila (acompanhamento pendente)',
    complaint: 'Achei que ia ficar melhor, mas voltei. Em casa continua tudo igual.',
    acsNote: 'Rede de proteção não acionada no atendimento anterior — Camila segue exposta à violência no território.',
    diagnosisText: 'Transtorno de ansiedade em curso com exposição contínua à violência — rede de proteção não acionada',
    conductText: 'Matriciamento eMulti/CAPS urgente, acionar CRAS e rede de proteção, plano de segurança com a ACS Rosângela',
    feedback: 'Sem a articulação da rede de proteção, o acompanhamento de Camila ficou pendente e ela retornou mais vulnerável.',
    reason: 'Rede de proteção não acionada',
  },
];

// Fila aleatória do Modo UBS Livre: mistura os 5 casos + reentradas
export function randomFreeQueue(): string[] {
  const pool = [...QUEUE, ...RETURN_CASES.map((c) => c.id)];
  return [...pool].sort(() => Math.random() - 0.5);
}

// Resolve qualquer id da fila (5 casos + reentradas) como ClinicalCase.
// Reentradas reaproveitam o caso-base (respostas, exames, sprites) com
// queixa, diagnóstico e conduta atualizados pela consequência pendente.
export function getCase(id: string): ClinicalCase {
  const base = CASES.find((c) => c.id === id);
  if (base) return base;
  const ret = RETURN_CASES.find((c) => c.id === id)!;
  const from = CASES.find((c) => c.id === ret.baseCase)!;
  return {
    ...from,
    id: ret.id,
    name: ret.name,
    complaint: ret.complaint,
    acsNote: ret.acsNote,
    arrivedHow: `Retorno — ${ret.reason}.`,
    diagnosis: [
      { text: ret.diagnosisText, correct: true, feedback: ret.feedback },
      { text: 'Alta do caso: sem relação com a pendência anterior', feedback: 'Incorreto. O retorno é consequência direta da pendência de cuidado não resolvida.' },
      { text: 'Encaminhar direto à emergência sem avaliar a pendência', feedback: 'Incorreto. Sem estabilidade alterada, o problema central é a pendência de acompanhamento.' },
      { text: 'Ignorar o histórico e tratar apenas o sintoma novo', feedback: 'Incorreto. Repetir a conduta anterior repete o ciclo de retorno.' },
    ],
    conduct: [
      { text: ret.conductText, correct: true, feedback: ret.feedback },
      { text: 'Repetir a mesma conduta do atendimento anterior e dispensar', feedback: 'Incorreto. Sem resolver a pendência, o paciente voltará de novo.' },
      { text: 'Não registrar nada no prontuário', feedback: 'Incorreto. O registro garante a continuidade do cuidado.' },
      { text: 'Encerrar o caso sem envolver a equipe', feedback: 'Incorreto. O cuidado compartilhado é justamente o que faltou antes.' },
    ],
    requirements: {},
    consequences: {},
    susForm: undefined,
    homeVisit: undefined,
  };
}

