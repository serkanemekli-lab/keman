/* Keman Yolculuğu — repertuvar: parçalar, gamlar, arpejler ve etütler (ABC notasyonu) */
(function () {
  'use strict';
  var KY = window.KY;
  var C = (KY.content = KY.content || {});

  C.pieceGroups = [
    { id: 'bos', title: 'Boş tellerle', sub: 'Sol el yok; yay ve ritim' },
    { id: 'ilk', title: 'İlk şarkılar', sub: 'Re ve La tellerinde “1 – 23” kalıbı' },
    { id: 'dort', title: 'Dört telde', sub: 'Mi ve Sol telleri, alçak 2, bağlı yay' },
    { id: 'hedef', title: 'Hedef parçalar', sub: 'Yolculuğun büyük hedefleri' },
    { id: 'gam', title: 'Gamlar ve arpejler', sub: 'Her gün birkaç dakika' },
    { id: 'etut', title: 'Etütler', sub: 'Her biri bir tekniğe odaklanır' }
  ];

  C.pieces = [
    /* ---------------- boş teller ---------------- */
    {
      id: 'p-pizz', group: 'bos', level: 1, title: 'Pizzicato Yürüyüşü', sub: 'Özgün alıştırma', key: 'Re majör', meter: '2/4', lesson: 'u3-pizz',
      desc: 'Dört boş teli parmakla çekerek (pizzicato) çal. Tel adlarını yüksek sesle söylemek, hem dizekteki yerlerini hem de seslerini öğrenmeni hızlandırır.',
      tips: ['Sağ başparmağını klavyenin kenarına daya, işaret parmağıyla teli yana doğru çek.', 'Eşliği dinle: her dörtlük bir “adım”.'],
      abc: 'X:1\nM:2/4\nL:1/4\nQ:1/4=96\nK:D\n"^pizz.""D"D D | "A"A A | "D"D A | "A"A2 | "G"G, G, | "D"D D | "A"A A | "D"D2 |\n"Em"e e | "A"A A | "D"D A | "A"e2 | "G"G, D | "D"A D | "A"A e | "D"D2 |]'
    },
    {
      id: 'p-resohbet', group: 'bos', level: 1, title: 'Re ile La Sohbeti', sub: 'Özgün alıştırma', key: 'Re majör', meter: '4/4', lesson: 'u3-yaycekis',
      desc: 'İlk yay parçan: yalnızca boş Re ve La telleri. Birlikler tam yay, ikilikler yarım yay.',
      tips: ['⊓ aşağı yay, V yukarı yay.', 'Uzun notalarda yayı eşit hızda kullan; sesin sonuna kadar aynı kalsın.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:D\n!downbow!"D"D4 | !upbow!"A"A4 | !downbow!"D"D4 | !upbow!"A"A4 |\n"D"D2 A2 | "G"D2 "A"A2 | "D"D A D A | "A"A2 "D"D2 |]'
    },
    {
      id: 'p-vals', group: 'bos', level: 1, title: 'Boş Tel Valsi', sub: 'Özgün alıştırma', key: 'Sol majör', meter: '3/4', lesson: 'u3-bostelmuzik',
      desc: 'Dört boş telle bir vals. Noktalı ikilikler üç vuruş sürer: tam yayı üç vuruşa yay.',
      tips: ['Tel değiştirmeden önce kolunu yeni telin katına hazırla.', 'Eşlikteki “bom-çık-çık” vals hissini dinle.'],
      abc: 'X:1\nM:3/4\nL:1/4\nQ:1/4=104\nK:G\n"G"G,3 | "D"D3 | "C"G,3 | "D"A3 | "Em"e3 | "C"e3 | "D7"A3 | "G"G,3 |\n"G"D2 D | "D"A2 A | "Em"e2 e | "C"G,2 G, | "G"D2 D | "D"A2 A | "D7"A D A | "G"G,3 |]'
    },
    {
      id: 'p-caysimit', group: 'bos', level: 1, title: 'Çay – Simit Ritimleri', sub: 'Özgün ritim alıştırması', key: 'Re majör', meter: '4/4', lesson: 'u3-bostelmuzik',
      desc: 'Boş La ve Re telinde dörtlük (“Çay”) ve sekizlik (“Si-mit”) ritimleri. Sekizliklerde yayın ortasını, kısa yaylarla kullan.',
      tips: ['Önce ritmi “Çay çay si-mit çay” diye söyle.', 'Sekizliklerde yayın ortasında, küçük yaylarla çal.'],
      abc: 'X:1\nM:4/4\nL:1/8\nQ:1/4=76\nK:D\n"D"A2 A2 AA A2 | "A"AA AA A2 A2 | "G"D2 D2 DD D2 | "D"DD DD D4 |\n"D"A2 AA A2 AA | "G"D2 DD "A"A4 | "D"AA AA DD DD | "D"D2 A2 D4 |]'
    },

    /* ---------------- ilk şarkılar ---------------- */
    {
      id: 'p-corekler', group: 'ilk', level: 1, title: 'Sıcak Çörekler', sub: 'İngiliz çocuk şarkısı (Hot Cross Buns)', key: 'Re majör', meter: '4/4', lesson: 'u4-reteli',
      desc: 'Re telinde üç notayla ilk şarkın: Fa♯ – Mi – Re. Üçüncü ölçüdeki sekizlikler “si-mit” ritmidir.',
      tips: ['Parmaklar: 2 – 1 – 0.', '2. ve 3. parmağın bitişik olduğunu hatırla (Fa♯ yüksek 2).'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=80\nK:D\n"D"F E D2 | "D"F E D2 | "D"D/D/D/D/ "A"E/E/E/E/ | "D"F E D2 |]'
    },
    {
      id: 'p-kuzu', group: 'ilk', level: 1, title: 'Mary’nin Kuzusu', sub: 'Amerikan çocuk şarkısı (Mary Had a Little Lamb)', key: 'Re majör', meter: '4/4', lesson: 'u4-reteli',
      desc: 'Re telinde Re – Mi – Fa♯ ve boş La. Tanıdık bir ezgi; kulağın sana yol gösterecek.',
      tips: ['Boş La’ya geçerken sağ kolunu La telinin katına indir.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=92\nK:D\n"D"F E D E | "D"F F F2 | "A"E E E2 | "D"F A A2 |\n"D"F E D E | "D"F F F F | "A"E E F E | "D"D4 |]'
    },
    {
      id: 'p-yildiz', group: 'ilk', level: 2, title: 'Parla Parla Küçük Yıldız', sub: 'Fransız halk ezgisi (Twinkle Twinkle)', key: 'Re majör', meter: '4/4', lesson: 'u4-remajor',
      desc: 'Re majör gamının neredeyse tüm notaları. İlk sıçrama (Re – La) bir tam beşlidir: boş telden boş tele.',
      tips: ['İkiliklerde tam yay, dörtlüklerde yarım yay.', 'Si (La telinde 1. parmak) ile Sol (Re telinde 3. parmak) geçişine dikkat.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=88\nK:D\n"D"D D A A | "G"B B "D"A2 | "G"G G "D"F F | "A"E E "D"D2 |\n"D"A A "G"G G | "D"F F "A"E2 | "D"A A "G"G G | "D"F F "A"E2 |\n"D"D D A A | "G"B B "D"A2 | "G"G G "D"F F | "A"E E "D"D2 |]'
    },
    {
      id: 'p-ayisigi', group: 'ilk', level: 2, title: 'Ay Işığında', sub: 'Fransız halk şarkısı (Au clair de la lune)', key: 'Sol majör', meter: '4/4', lesson: 'u4-ilksarkilar',
      desc: 'Sakin, şarkı gibi bir ezgi. Sol (Re telinde 3. parmak) ile La (boş tel) arasında sık geçiş var.',
      tips: ['3. parmağın Sol’ü temiz verdiğinden emin ol: boş Sol teliyle birlikte çal, aynı ses (bir oktav arayla) gibi “tınlamalı”.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=88\nK:G\n"G"G G G A | "G"B2 "D"A2 | "G"G B "D"A A | "G"G4 |\n"G"G G G A | "G"B2 "D"A2 | "G"G B "D"A A | "G"G4 |\n"D"A A A A | "A7"E2 E2 | "A7"A G F E | "D"D4 |\n"G"G G G A | "G"B2 "D"A2 | "G"G B "D"A A | "G"G4 |]'
    },
    {
      id: 'p-nese', group: 'ilk', level: 2, title: 'Neşeye Övgü (kısa)', sub: 'L. van Beethoven, 9. Senfoni', key: 'Re majör', meter: '4/4', lesson: 'u4-ilksarkilar',
      desc: 'Beethoven’ın ünlü ezgisi, ilk iki cümle. 4. ve 8. ölçüdeki noktalı dörtlük + sekizlik ritmine dikkat.',
      tips: ['Notalar adım adım ilerler; parmakları tele yakın tut.', 'Noktalı ritmi önce “Çaay-si” diye söyle.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=88\nK:D\n"D"F F G A | "A"A G F E | "D"D D E F | "A"F3/2 E/ E2 |\n"D"F F G A | "A"A G F E | "D"D D E F | "A"E3/2 "D"D/ D2 |]'
    },
    {
      id: 'p-ciftlik', group: 'ilk', level: 2, title: 'Old MacDonald’ın Çiftliği', sub: 'Amerikan çocuk şarkısı (Old MacDonald Had a Farm)', key: 'Sol majör', meter: '4/4', lesson: 'u4-ilksarkilar',
      desc: 'Çiftlik hayvanlarını sayan neşeli bir çocuk şarkısı. Yalnızca Re ve La telleri; orta bölümde sekizlikler hızlı gelir.',
      tips: ['Sekizliklerde yayın ortasını kısa kullan.', 'Sol (3. parmak) çok sık; parmağı tele yakın tut.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=108\nK:G\n"G"G G G D | "C"E E "G"D2 | "G"B B "D"A A | "G"G3 D |\n"G"G G G D | "C"E E "G"D2 | "G"B B "D"A A | "G"G3 D/D/ |\n"G"G G G D/D/ | G G G2 | G/G/ G G/G/ G | G/G/ G/G/ G G |\n"G"G G G D | "C"E E "G"D2 | "G"B B "D"A A | "G"G4 |]'
    },

    /* ---------------- dört tel ---------------- */
    {
      id: 'p-jingle', group: 'dort', level: 2, title: 'Jingle Bells', sub: 'J. Pierpont (1857)', key: 'Re majör', meter: '4/4', lesson: 'u5-noktali',
      desc: 'Yılbaşına tam zamanında! Nakarat Re telinde ve boş La ile çalınır. “Jin-gle all the way” noktalı ritmi bu parçanın kalbi.',
      tips: ['Noktalı dörtlük + sekizlikte kanca yay kullanabilirsin (aynı yönde iki nota).', 'Neşeli ve hafif çal; yayın orta-üst bölgesi.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=112\nK:D\n"D"F F F2 | F F F2 | F A D3/2 E/ | F4 |\n"G"G G G3/2 G/ | "D"G F F F/F/ | "E7"F E E F | "A7"E2 A2 |\n"D"F F F2 | F F F2 | F A D3/2 E/ | F4 |\n"G"G G G G | "D"G F F F/F/ | "A7"A A G E | "D"D4 |]'
    },
    {
      id: 'p-hans', group: 'dort', level: 2, title: 'Küçük Hans', sub: 'Alman halk şarkısı (Hänschen klein)', key: 'La majör', meter: '4/4', lesson: 'u6-miteli',
      desc: 'La ve Mi tellerinde, La majör donanımıyla (Fa♯, Do♯, Sol♯). Keman öğrencilerinin klasik ilk parçalarından.',
      tips: ['Mi telinde yay hafif ve biraz hızlı olsun.', 'Do♯ yüksek 2: 2. ve 3. parmak bitişik.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=96\nK:A\n"A"e c c2 | "E7"d B B2 | "A"A B c d | "A"e e e2 |\n"A"e c c2 | "E7"d B B2 | "A"A c e e | "A"A4 |\n"E7"B B B B | "E7"B c d2 | "A"c c c c | "A"c d e2 |\n"A"e c c2 | "E7"d B B2 | "A"A c e e | "A"A4 |]'
    },
    {
      id: 'p-nese-tam', group: 'dort', level: 3, title: 'Neşeye Övgü (tam)', sub: 'L. van Beethoven, 9. Senfoni', key: 'Re majör', meter: '4/4', lesson: 'u6-solteli',
      desc: 'Dört cümlenin tamamı. Üçüncü cümlede sekizlikler ve Sol telinde La (1. parmak) var.',
      tips: ['12. ölçüdeki La, Sol telinde 1. parmak: kolunu Sol telinin katına hazırla.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=92\nK:D\n"D"F F G A | "A"A G F E | "D"D D E F | "A"F3/2 E/ E2 |\n"D"F F G A | "A"A G F E | "D"D D E F | "A"E3/2 "D"D/ D2 |\n"A"E E "D"F D | "A"E F/G/ "D"F D | "A"E F/G/ "D"F "A"E | "D"D "A"E A,2 |\n"D"F F G A | "A"A G F E | "D"D D E F | "A"E3/2 "D"D/ D2 |]'
    },
    {
      id: 'p-jacques', group: 'dort', level: 2, title: 'Frère Jacques', sub: 'Fransız halk şarkısı (kanon)', key: 'Sol majör', meter: '4/4', lesson: 'u6-alcak2',
      desc: 'Alçak 2. parmak (Do) ile ilk şarkın. Bir kanondur: biri başladıktan iki ölçü sonra diğeri başlayabilir.',
      tips: ['La telinde Do alçak 2: 1. parmağa bitişik.', 'Sekizliklerde (5–6. ölçü) parmakları hazır tut.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=100\nK:G\n"G"G A B G | G A B G | B c d2 | B c d2 |\nd/e/ d/c/ B G | d/e/ d/c/ B G | G D G2 | G D G2 |]'
    },
    {
      id: 'p-grace', group: 'dort', level: 3, title: 'Amazing Grace', sub: 'Geleneksel ilahi ezgisi', key: 'Sol majör', meter: '3/4', lesson: 'u7-legato',
      desc: 'Bağlı yay (legato) için harika bir parça. Eksik ölçüyle (anakruz) başlar: ilk Re tek vuruştur.',
      tips: ['Bağlı iki sekizlik tek yayda: yayı ikiye böl.', 'Uzun notalarda yayı yavaş ve eşit kullan, şarkı söyler gibi çal.'],
      abc: 'X:1\nM:3/4\nL:1/4\nQ:1/4=76\nK:G\nD | "G"G2 (B/G/) | "G"B2 A | "C"G2 E | "G"D2 D | "G"G2 (B/G/) | "Em"B2 A | "D"d3- | d2 B |\n"G"d2 (B/G/) | "G"B2 A | "C"G2 E | "G"D2 D | "G"G2 (B/G/) | "D"B2 A | "G"G3- | G2 |]'
    },
    {
      id: 'p-kanon', group: 'dort', level: 2, title: 'Kanon (kolay)', sub: 'J. Pachelbel', key: 'Re majör', meter: '4/4', lesson: 'u7-nuans',
      desc: 'Pachelbel’in Kanon’undan ünlü ezgi, ikilik notalarla. Uzun, güzel tonlu yaylar için birebir; eşlikle çok etkileyici duyulur.',
      tips: ['Her ikilikte yayın neredeyse tamamını kullan.', 'İkinci cümlede nüansı biraz azalt (p), üçüncüde yeniden aç (mf).'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:D\n"D"f2 "A"e2 | "Bm"d2 "F#m"c2 | "G"B2 "D"A2 | "G"B2 "A"c2 |\n"D"d2 "A"c2 | "Bm"B2 "F#m"A2 | "G"G2 "D"F2 | "G"G2 "A"E2 |\n"D"f2 "A"e2 | "Bm"d2 "F#m"c2 | "G"B2 "D"A2 | "G"B2 "A"c2 | "D"d4 |]'
    },
    {
      id: 'p-mozart', group: 'dort', level: 3, title: 'Küçük Bir Gece Müziği', sub: 'W. A. Mozart — ilk tema', key: 'Sol majör', meter: '4/4', lesson: 'u6-alcak2',
      desc: 'Mozart’ın Eine kleine Nachtmusik’inin açılışındaki ünlü tema (ilk dört ölçü, tekrarlı). Sekizlik susları ve alçak 2 (Do) var.',
      tips: ['Suslarda yayı telde bırak ve içinden say.', 'Enerjik, kesin başlangıçlar: her notanın başı net.'],
      abc: 'X:1\nM:4/4\nL:1/8\nQ:1/4=104\nK:G\n|: "G"G2 z D G2 z D | "G"G D G B d4 | "D7"c2 z A c2 z A | "D7"c A F A D4 :|'
    },

    /* ---------------- hedef parçalar ---------------- */
    {
      id: 'p-menuet-a', group: 'hedef', level: 4, title: 'Menuet — A bölümü', sub: 'J. S. Bach’ın Anna Magdalena Defteri’nden (C. Petzold)', key: 'Sol majör', meter: '3/4', lesson: 'u8-calismayontemi',
      desc: 'Yolculuğun hedef parçası. 16 ölçü; iki parmak kalıbı, üç tel (Re, La, Mi) ve 3/4 dans hissi. Bölüm bölüm çalış: önce 1–4, sonra 5–8 ölçüler.',
      tips: ['Mi telindeki Sol (4. ölçü) alçak 2 ile çalınır.', 'Her ölçünün ilk vuruşu biraz daha ağır: bu bir dans!', 'Önce %60 tempoda Çal-Kontrol, sonra eşlikle.'],
      abc: 'X:1\nM:3/4\nL:1/8\nQ:1/4=96\nK:G\n"G"d2 GA Bc | "G"d2 G2 G2 | "C"e2 cd ef | "G"g2 G2 G2 | "C"c2 dc BA | "G"B2 cB AG | "D"F2 GA BG | "D"A6 |\n"G"d2 GA Bc | "G"d2 G2 G2 | "C"e2 cd ef | "G"g2 G2 G2 | "C"c2 dc BA | "G"B2 cB AG | "D"A2 BA GF | "G"G6 |]'
    },
    {
      id: 'p-menuet', group: 'hedef', level: 5, title: 'Menuet — tamamı', sub: 'J. S. Bach’ın Anna Magdalena Defteri’nden (C. Petzold)', key: 'Sol majör', meter: '3/4', lesson: 'u8-calismayontemi',
      desc: 'A bölümünü rahat çalınca B bölümüne geç. B bölümünde Mi telinde 4. parmak (Si), La telinde yüksek 2 (Do♯) var. A bölümünden sonra keyifle çalışabileceğin bir sonraki hedef.',
      tips: ['B bölümündeki Do♯’ler yüksek 2, A bölümündeki Do’lar alçak 2.', 'Tekrar işaretlerine dikkat: her bölüm iki kez çalınır.'],
      abc: 'X:1\nM:3/4\nL:1/8\nQ:1/4=100\nK:G\n|: "G"d2 GA Bc | "G"d2 G2 G2 | "C"e2 cd ef | "G"g2 G2 G2 | "C"c2 dc BA | "G"B2 cB AG | "D"F2 GA BG | "D"A6 |\n"G"d2 GA Bc | "G"d2 G2 G2 | "C"e2 cd ef | "G"g2 G2 G2 | "C"c2 dc BA | "G"B2 cB AG | "D"A2 BA GF | "G"G6 :|\n|: "G"b2 ga bg | "D"a2 de fd | "G"g2 ef gd | "A"^c2 B^c A2 | "A"AB ^cd ef | "D"g2 f2 e2 | "A"f2 A2 ^c2 | "D"d6 |\n"G"d2 GF G2 | "C"e2 GF G2 | "G"d2 c2 B2 | "D"AG FG A2 | "G"DE FG AB | "C"c2 B2 A2 | "D"Bd G2 F2 | "G"G6 :|'
    },

    /* ---------------- gamlar ve arpejler ---------------- */
    {
      id: 's-re', group: 'gam', level: 1, title: 'Re majör gamı', sub: '1 oktav · Re ve La telleri', key: 'Re majör', meter: '4/4', lesson: 'u4-remajor',
      desc: 'Parmaklar: Re telinde 0-1-2-3, La telinde 0-1-2-3. İki telde de “1 – 23” kalıbı.',
      tips: ['Eşlikteki Re akoruna karşı her notanın temiz tınladığını dinle.', 'Önce her notaya iki vuruş vererek, yavaş çal.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:D\n"D"D E F G | "D"A B c d | "D"c B A G | "D"F E D2 |]'
    },
    {
      id: 's-re-bagli', group: 'gam', level: 2, title: 'Re majör gamı (2’li bağlı)', sub: '1 oktav · legato', key: 'Re majör', meter: '4/4', lesson: 'u7-legato',
      desc: 'Her iki nota tek yayda. Yayı ikiye böl; parmak değişimi net ve zamanında olsun.',
      tips: ['Bağın ortasında yay hızı değişmesin.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:D\n"D"(D E) (F G) | "D"(A B) (c d) | "D"(c B) (A G) | "D"(F E) D2 |]'
    },
    {
      id: 's-la', group: 'gam', level: 2, title: 'La majör gamı', sub: '1 oktav · La ve Mi telleri', key: 'La majör', meter: '4/4', lesson: 'u6-miteli',
      desc: 'Parmaklar: La telinde 0-1-2-3, Mi telinde 0-1-2-3. Donanım: Fa♯, Do♯, Sol♯.',
      tips: ['Mi telinde Sol♯ yüksek 2: 3. parmağa bitişik.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:A\n"A"A B c d | "A"e f g a | "A"g f e d | "A"c B A2 |]'
    },
    {
      id: 's-sol1', group: 'gam', level: 2, title: 'Sol majör gamı (1 oktav)', sub: 'Sol ve Re telleri', key: 'Sol majör', meter: '4/4', lesson: 'u6-solteli',
      desc: 'Parmaklar: Sol telinde 0-1-2-3, Re telinde 0-1-2-3. Kalın teller: biraz daha ağırlık.',
      tips: ['Sol telinde dirseğini kemanın altına doğru getir.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:G\n"G"G, A, B, C | "G"D E F G | "G"F E D C | "G"B, A, G,2 |]'
    },
    {
      id: 's-sol2', group: 'gam', level: 3, title: 'Sol majör gamı (2 oktav)', sub: 'Dört tel', key: 'Sol majör', meter: '4/4', lesson: 'u6-solmajor2',
      desc: 'Alt oktav “1 – 23”, üst oktav “12 – 3” kalıbıyla. La telinde Do ve Mi telinde Sol alçak 2.',
      tips: ['Kalıp değişen yerde (La teline geçerken) 2. parmağı geri çekmeyi unutma.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=76\nK:G\n"G"G, A, B, C | "G"D E F G | "G"A B c d | "G"e f g2 |\n"G"f e d c | "G"B A G F | "G"E D C B, | "G"A, G,3 |]'
    },
    {
      id: 's-do', group: 'gam', level: 2, title: 'Do majör gamı', sub: '1 oktav · alçak 2', key: 'Do majör', meter: '4/4', lesson: 'u6-alcak2',
      desc: 'Do (Sol telinde 3. parmak) ile başlar. Re telinde Fa ve La telinde Do alçak 2 ile çalınır.',
      tips: ['“12 – 3” kalıbı: 1. ve 2. parmak bitişik.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:C\n"C"C D E F | "C"G A B c | "C"B A G F | "C"E D C2 |]'
    },
    {
      id: 'a-re', group: 'gam', level: 1, title: 'Re majör arpeji', sub: 'Re – Fa♯ – La – Re', key: 'Re majör', meter: '4/4', lesson: 'u4-remajor',
      desc: 'Gamın 1., 3., 5. basamakları ve oktavı. En üstteki Fa♯ Mi telinde 1. parmak.',
      tips: ['Sıçramalarda kolu yeni tele erken hazırla.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:D\n"D"D F A d | "D"f d A F | "D"D4 |]'
    },
    {
      id: 'a-la', group: 'gam', level: 2, title: 'La majör arpeji', sub: 'La – Do♯ – Mi – La', key: 'La majör', meter: '4/4', lesson: 'u6-miteli',
      desc: 'La telinde La ve Do♯, Mi telinde Mi ve La.',
      tips: ['Üstteki La, Mi telinde 3. parmak.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:A\n"A"A c e a | "A"e c A c | "A"e a e c | "A"A4 |]'
    },
    {
      id: 'a-sol', group: 'gam', level: 3, title: 'Sol majör arpeji (2 oktav)', sub: 'Dört tel', key: 'Sol majör', meter: '4/4', lesson: 'u6-solmajor2',
      desc: 'Sol – Si – Re – Sol – Si – Re – Sol. Her telde bir ya da iki nota: tel geçişlerine dikkat.',
      tips: ['Mi telindeki Sol alçak 2.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:G\n"G"G, B, D G | "G"B d g2 | "G"d B G D | "G"B, G,3 |]'
    },

    /* ---------------- etütler ---------------- */
    {
      id: 'e-re', group: 'etut', level: 1, title: 'Etüt 1 · Re Telinde Adımlar', sub: 'Özgün etüt', key: 'Re majör', meter: '4/4', lesson: 'u8-etutler',
      desc: 'Re telinde parmakların yerini ve adım adım hareketi pekiştirir.',
      tips: ['Parmakları kaldırırken telden çok uzaklaştırma.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=80\nK:D\n"D"D E F G | "A"F E D2 | "D"F G A2 | "A"G F E2 |\n"D"D E F G | "G"G F E D | "A"E F E E | "D"D4 |]'
    },
    {
      id: 'e-la', group: 'etut', level: 1, title: 'Etüt 2 · La Telinde Adımlar', sub: 'Özgün etüt', key: 'La majör', meter: '4/4', lesson: 'u8-etutler',
      desc: 'La telinde 1 – 23 kalıbı. Do♯ ile Re arasındaki yarım sesi temiz duy.',
      tips: ['Si (1) ile Do♯ (2) arasında tam ses: parmaklar arasında boşluk.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=80\nK:A\n"A"A B c d | "A"c B A2 | "D"d c "A"B c | "E7"B A B2 |\n"A"A B c d | "D"d c "A"c B | "E7"B c B A | "A"A4 |]'
    },
    {
      id: 'e-gecis', group: 'etut', level: 2, title: 'Etüt 3 · Tel Geçişi', sub: 'Özgün etüt', key: 'Re majör', meter: '4/4', lesson: 'u8-etutler',
      desc: 'Her notadan sonra boş La’ya dönüş: tel geçişlerini küçük ve yumuşak yapmayı öğretir.',
      tips: ['Kol iki tel arasında küçük bir “salınım” yapar; omuzdan büyük hareket gerekmez.'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=76\nK:D\n"D"D A D A | "A"E A E A | "D"F A F A | "A7"G A G A |\n"D"F A d A | "A"E A c A | "D"D A F A | "D"D2 A2 |]'
    },
    {
      id: 'e-bagli', group: 'etut', level: 2, title: 'Etüt 4 · Bağlı Yay', sub: 'Özgün etüt', key: 'Re majör', meter: '4/4', lesson: 'u7-legato',
      desc: 'İki sekizlik bir yayda. Bağdan sonraki dörtlüklerde yayı eşit paylaştır.',
      tips: ['Bağlı sekizliklerde az yay, dörtlüklerde daha çok yay kullan.'],
      abc: 'X:1\nM:4/4\nL:1/8\nQ:1/4=69\nK:D\n"D"(DE) (FG) A2 A2 | "A"(GF) (ED) E4 | "D"(FG) (AB) A2 F2 | "A"(GF) (ED) "D"D4 |\n"D"(AB) (cd) d2 A2 | "G"(BA) (GF) "A"E4 | "D"(DE) (FG) "A"(AG) (FE) | "D"D2 F2 D4 |]'
    },
    {
      id: 'e-alcak2', group: 'etut', level: 3, title: 'Etüt 5 · Alçak ve Yüksek 2', sub: 'Özgün etüt', key: 'Sol majör', meter: '4/4', lesson: 'u6-alcak2',
      desc: 'Do (alçak 2) ile Do♯ (yüksek 2) arasında geçişler. Kulağını ve 2. parmağını eğitir.',
      tips: ['Do♯’den sonra ölçü değişince Do tekrar natürel olur (donanımda yok).'],
      abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=76\nK:G\n"G"B c d c | "G"B A G2 | "A"A B ^c B | "A"A B ^c d |\n"C"e d c B | "D7"A B c A | "G"B c "D"d D | "G"G4 |]'
    },
    {
      id: 'e-dorttel', group: 'etut', level: 3, title: 'Etüt 6 · Dört Tel Gezintisi', sub: 'Özgün etüt', key: 'Sol majör', meter: '3/4', lesson: 'u8-etutler',
      desc: 'Akor sesleriyle dört teli dolaşan bir vals. Sol majör arpejine hazırlık.',
      tips: ['Her ölçüde kolun hangi tele gideceğini önceden düşün.'],
      abc: 'X:1\nM:3/4\nL:1/4\nQ:1/4=92\nK:G\n"G"G, B, D | "G"G B d | "C"e c G | "D"A3 | "D"D F A | "D"d A F | "G"G B G | "G"D3 |\n"Em"E G B | "Em"e B G | "C"c B A | "D"A2 F | "G"G, B, D | "C"G e c | "D"d A F | "G"G3 |]'
    },
    {
      id: 'e-staccato', group: 'etut', level: 2, title: 'Etüt 7 · Kesik Notalar', sub: 'Özgün etüt (staccato)', key: 'Re majör', meter: '2/4', lesson: 'u7-staccato',
      desc: 'Üstünde nokta olan (staccato) sekizlikler kısa ve ayrık: her notadan sonra yayı bir an durdur.',
      tips: ['Yayı telden kaldırma; durdur ve yeniden başla.'],
      abc: 'X:1\nM:2/4\nL:1/8\nQ:1/4=80\nK:D\n"D".D.F.A.F | "A".E.A.c.A | "D".d.c.B.A | "A"E2 E2 | "D".D.F.A.F | "G".G.B.d.B | "A".A.G.F.E | "D"D4 |]'
    }
  ];

  C.pieceById = {};
  C.pieces.forEach(function (p) { C.pieceById[p.id] = p; });
  /** Yolculuğun temel parçaları (ana sayfadaki ilerleme ölçüsünde kullanılır) */
  C.corePieces = ['s-re', 's-la', 's-sol1', 's-sol2', 'a-sol', 'e-gecis', 'e-bagli', 'p-nese', 'p-jingle', 'p-grace', 'p-menuet-a'];
})();
