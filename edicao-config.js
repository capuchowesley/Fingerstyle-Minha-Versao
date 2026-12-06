// ===== CONFIGURAÇÃO DA EDIÇÃO AUTOMÁTICA DO VÍDEO — edite só este arquivo =====
// Tudo isso é aplicado sozinho quando você grava (botão "Gravar"). O botão 🎬 liga/desliga a edição.
window.EDICAO_CFG = {
  ativo: true,                       // edição ligada por padrão

  // --- Título animado no começo (igual ao exemplo "Hino 075 / Fingerstyle CCB") ---
  subtitulo: 'Fingerstyle CCB',      // 2ª linha do título (a 1ª é "Hino 075", vem do hino aberto)
  tituloSeg: 4.5,                    // quantos segundos o título fica na tela
  corDestaque: '#0b5fa5',            // azul da barra do título e dos avisos

  // --- CTAs (avisos) ao longo do vídeo, um de cada vez, em ciclo ---
  primeiroCtaSeg: 12,                // quando aparece o 1º aviso (segundos após começar a gravar)
  intervaloSeg: 22,                  // de quanto em quanto tempo aparece um novo aviso
  duracaoCtaSeg: 5,                  // quanto tempo cada aviso fica na tela
  posicaoCta: 'topo-direita',        // 'topo-direita' | 'topo-esquerda' | 'baixo-direita' | 'baixo-esquerda'
  ctas: [
    { icone: '🔔', texto: 'Inscreva-se no canal!' },
    { icone: '👍', texto: 'Deixe seu like!' },
    { icone: '↗️', texto: 'Compartilhe com a igreja!' },
    { icone: '💬', texto: 'Peça seu hino nos comentários!' }
  ],

  // --- Marca d'água (símbolo do violão + nome do canal) em todo o vídeo ---
  marca: {
    ativo: true,
    arquivo: 'marca.png',            // imagem do símbolo (PNG transparente)
    texto: 'Fingerstyle CCB',        // escrito embaixo do símbolo ('' = só o símbolo)
    posicao: 'baixo-direita',        // 'baixo-direita' | 'baixo-esquerda' | 'topo-direita' | 'topo-esquerda'
    tamanho: 1,                      // 1 = padrão; 0.8 menor, 1.3 maior
    opacidade: 0.92
  },

  // --- Final do hino: tela de venda + seu áudio ---
  // Coloque o arquivo de voz em  audio/venda.mp3  (ou .m4a/.wav/.ogg e ajuste o nome abaixo).
  // Ele toca depois que o último compasso termina e a gravação para sozinha quando o áudio acaba.
  audioFinal: 'audio/venda.mp3',
  finalTitulo: 'Quer o aplicativo ou o Hinário em PDF?',
  finalTexto: 'Clique no link da BIO',
  finalSemAudioSeg: 6                // se o áudio não existir, a tela final dura este tempo
};
