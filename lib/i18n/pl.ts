import type { LocaleDictionary } from './types'

const pl = {
  meta: {
    title: 'HandoverProof — neutralne dowody odbioru i zwrotu auta',
    description:
      'Udokumentuj stan auta przy wydaniu i zwrocie. Oddziel prawdziwe nowe uszkodzenia od cieni, odbić i wcześniejszego zużycia, a potem wyeksportuj raport dowodowy gotowy do sporu.',
  },
  brand: {
    name: 'HandoverProof',
    tagline: 'Neutralne dowody odbioru i zwrotu auta w wypożyczalni',
  },
  nav: {
    label: 'Nawigacja główna',
    home: 'Przegląd',
    inspect: 'Inspekcja',
    compare: 'Porównanie',
    report: 'Raport',
    benchmark: 'Benchmark',
  },
  theme: {
    switchLabel: 'Motyw kolorystyczny',
    toDark: 'Przełącz na ciemny motyw',
    toLight: 'Przełącz na jasny motyw',
  },
  language: {
    switchLabel: 'Język',
  },
  common: {
    skipToContent: 'Przejdź do treści',
    previewBadge: 'Tryb podglądu — przykładowe ustalenia',
    previewNotice:
      'Tryb podglądu — przykładowe ustalenia. Wgrane zdjęcia są normalizowane do AVIF i hashowane przez /api/convert-avif; wnioskowanie na żywo wymaga NEBIUS_API_KEY.',
    previewMode: 'Podgląd',
    startInspection: 'Rozpocznij inspekcję',
    openInCompare: 'Otwórz w Porównaniu',
    sampleCase: 'Przykładowa sprawa',
    pendingValue: 'oczekuje na zapis',
    pendingHash: 'sha256 — oczekuje na zapis',
    liveModelLabel: 'Nebius VL',
    liveModelOff: 'Niepodłączony — tryb podglądu',
    liveModelOn: 'Klucz API wykryty — analiza strefy na żywo aktywna przez /api/analyze',
  },
  notFound: {
    eyebrow: 'Błąd 404',
    title: 'Ten adres nie jest częścią protokołu',
    body:
      'Ścieżka nie pasuje do żadnego kroku w tym języku. Wróć do przeglądu i wybierz widok z nawigacji.',
    cta: 'Wróć do przeglądu',
  },
  status: {
    'new-damage': {
      label: 'Nowe uszkodzenie',
      short: 'Nowe',
      description: 'Widoczne przy zwrocie, nieobecne przy wydaniu',
    },
    'pre-existing-wear': {
      label: 'Wcześniejsze zużycie',
      short: 'Zużycie',
      description: 'Istniało już w chwili wydania auta',
    },
    'filtered-noise': {
      label: 'Odfiltrowany szum',
      short: 'Szum',
      description: 'Światło, cień, odbicie lub brud — nie uszkodzenie',
    },
  },
  sides: {
    pickup: {
      label: 'Wydanie',
      short: 'Przed',
      hint: 'Sfotografuj auto, zanim odjedziesz',
    },
    return: {
      label: 'Zwrot',
      short: 'Po',
      hint: 'Sfotografuj te same ujęcia przed oddaniem kluczyków',
    },
  },
  zones: {
    front: 'Zderzak przedni i atrapa',
    rear: 'Zderzak tylny i klapa',
    left: 'Lewy bok nadwozia',
    right: 'Prawy bok nadwozia',
    wheels: 'Felgi i opony',
    windshield: 'Szyba czołowa i dach',
  },
  findings: {
    'bumper-scratch': {
      title: 'Świeże starcie zderzaka przedniego',
      note:
        'Płytkie jasne przetarcie lakieru na lewym dolnym narożniku zderzaka, bez wgniecenia. Nieobecne na zdjęciu z wydania.',
    },
    'bumper-grille-dirt': {
      title: 'Brud w atrapie i na ramce tablicy',
      note:
        'Osadzony brud drogowy między listwami atrapy. Mocno kontrastuje w różnicy pikseli, ale nie narusza lakieru.',
    },
    'door-shadow': {
      title: 'Cętkowany cień drzewa',
      note:
        'Miękki ruchomy cień na górnej części drzwi. Zmiana oświetlenia — linia poszycia pozostaje bez zmian.',
    },
    'door-stone-chip': {
      title: 'Stary odprysk od kamienia',
      note:
        'Drobny odprysk nisko na drzwiach, identyczny na zdjęciu z wydania. Wcześniejsze zużycie.',
    },
    'wheel-curb-rash': {
      title: 'Otarcia felgi od krawężnika',
      note:
        'Subtelne otarcie na dolnym prawym rancie felgi, nieobecne na zdjęciu z wydania. Nowe uszkodzenie.',
    },
    'wheel-tyre-dust': {
      title: 'Kurz na boku opony',
      note:
        'Suchy kurz na boku opony — zmiana jasności, którą różnica pikseli odczytuje jako zmianę.',
    },
  },
  cases: {
    'front-bumper-scratch': {
      title: 'Starcie zderzaka przedniego',
      summary:
        'Przy zwrocie pojawia się świeże przetarcie na lewym dolnym fragmencie zderzaka; różnica pikseli zgłasza też nieszkodliwy brud w atrapie.',
      outcome: '1 nowe uszkodzenie · 1 odfiltrowany szum',
      alt:
        'Srebrny zderzak przedni sedana ze świeżym białym starciem w lewym dolnym narożniku',
    },
    'door-panel-shadow-noise': {
      title: 'Cień na panelu drzwi',
      summary:
        'Cień drzewa przesuwa się po białych drzwiach. Jedynym realnym śladem jest stary odprysk obecny przy wydaniu.',
      outcome: '1 wcześniejsze zużycie · 1 odfiltrowany szum',
      alt: 'Biały panel drzwi auta przecięty miękkim cieniem drzewa',
    },
    'alloy-wheel-curb-mark': {
      title: 'Otarcie felgi od krawężnika',
      summary:
        'Przy zwrocie pojawia się lekkie otarcie na dolnym rancie felgi, a suchy kurz na boku opony jest odfiltrowany jako szum.',
      outcome: '1 nowe uszkodzenie · 1 odfiltrowany szum',
      alt: 'Srebrna felga aluminiowa z otarciami na dolnym prawym rancie',
    },
  },
  home: {
    eyebrow: 'Dwustronny protokół odbioru i zwrotu',
    headline: 'Protokół zwrotu auta, któremu ufają obie strony.',
    lead:
      'Sfotografuj auto przy wydaniu, a potem przy zwrocie, i otrzymaj neutralne porównanie, które oddziela prawdziwe nowe uszkodzenia od cieni, odbić i zużycia obecnego już wcześniej. Dla najemców chroniących kaucję — i dla małych wypożyczalni, które wolą rozliczyć się uczciwie niż się spierać.',
    ctaPrimary: 'Rozpocznij inspekcję',
    ctaSecondary: 'Zobacz przykładowe porównanie',
    heroFigureCaption: 'Przykładowa sprawa · Starcie zderzaka przedniego',
    heroFigureNote: 'Tryb podglądu — przykładowe ustalenia',
    protocolTitle: 'Jak działa protokół odbioru i zwrotu',
    protocolLead:
      'Obie strony fotografują te same strefy w tej samej kolejności. Nic nie jest klasyfikowane, dopóki nie wpłyną zdjęcia ze zwrotu.',
    steps: [
      {
        code: '01',
        title: 'Protokół wydania',
        body:
          'Sześć stref, po jednym zdjęciu na strefę, zanim przekażesz kluczyki. Format, wymiary i skrót SHA-256 są zapisywane przy każdym ujęciu.',
      },
      {
        code: '02',
        title: 'Protokół zwrotu',
        body:
          'Te same sześć stref w tej samej kolejności przy zwrocie auta — plus opcjonalne krótkie wideo z obchodu.',
      },
      {
        code: '03',
        title: 'Raport dowodowy',
        body:
          'Ustalenia są grupowane na nowe uszkodzenia, wcześniejsze zużycie i odfiltrowany szum, hashowane i eksportowane jako neutralny dokument, który każda strona może zweryfikować.',
      },
    ],
    samplesTitle: 'Przykładowe sprawy',
    samplesLead:
      'Trzy przykładowe protokoły pokazujące, jak porównanie klasyfikuje zmiany.',
    samplesNote: 'Pary demonstracyjne wygenerowane do podglądu — to nie są rzeczywiste pojazdy klientów.',
    honestyTitle: 'Czym ten build nie jest',
    honestyPoints: [
      'Brak wnioskowania na żywo — ustalenia pochodzą z dołączonego zestawu przykładowego.',
      'Brak trwałego zapisu plików — /api/convert-avif normalizuje bajty w pamięci i zwraca AVIF + SHA-256.',
      'Brak deklarowanych wyników VL — baza różnicy pikseli jest zmierzona; pomiary Nemotron VL czekają na klucz.',
    ],
    honestyFootnote:
      'Konwersja AVIF, hashowanie SHA-256 oraz deterministyczna baza różnicy pikseli działają realnie. Wywołania Nemotron 3.5 Super VL włączą się po ustawieniu NEBIUS_API_KEY.',
  },
  inspect: {
    eyebrow: 'Krok 1 · Zapis',
    title: 'Zbuduj dwustronny zapis zdjęciowy',
    lead:
      'Wybierz strefę, a potem dodaj zdjęcie z wydania i zdjęcie ze zwrotu. Przeciągnij plik lub stuknij, aby wybrać — akceptujemy JPG, PNG, WebP, HEIC i AVIF.',
    zoneSelectorLabel: 'Strefa pojazdu',
    zoneStatusComplete: 'Oba zdjęcia dodane',
    zoneStatusPartial: 'Dodano jedno zdjęcie',
    zoneStatusEmpty: 'Brak zdjęć',
    dropPrompt: 'Przeciągnij zdjęcie tutaj lub stuknij, aby wybrać',
    dropReplace: 'Zamień zdjęcie',
    dropActive: 'Upuść plik, aby dodać',
    acceptedHint: 'JPG · PNG · WebP · HEIC · AVIF — jedno zdjęcie na stronę, dla każdej strefy',
    removeAsset: 'Usuń',
    unsupportedFile:
      'Ten typ pliku nie jest obsługiwany. Wybierz obraz JPG, PNG, WebP, HEIC lub AVIF.',
    metadataTitle: 'Metadane zapisu',
    metaFile: 'Plik',
    metaFormat: 'Format oryginału',
    metaDimensions: 'Wymiary',
    metaSize: 'Rozmiar',
    metaTarget: 'Format docelowy',
    metaConversion: 'Konwersja do AVIF',
    metaEmpty: 'Brak zdjęcia',
    dimensionsUnknown: 'Niedostępne w przeglądarce',
    conversionLocal: 'Podgląd lokalny — konwersja oczekuje',
    conversionAlready: 'Już w formacie AVIF',
    conversionPending: 'Normalizacja do AVIF...',
    conversionConverted: 'Skonwertowano do AVIF',
    conversionFailed: 'Błąd konwersji do AVIF',
    metaAvifSize: 'Rozmiar AVIF',
    metaSha256: 'SHA-256',
    metaQuality: 'Kontrola jakości',
    qualityOk: 'Światło i ostrość OK',
    qualityWarningPrefix: 'Rozważ powtórkę:',
    qualityTooDark: 'za ciemne',
    qualityOverexposed: 'prześwietlone',
    qualityBlurry: 'nieostre / poruszone',
    qualityMetrics: 'Jasność {luma}/255 · Ostrość {sharpness}',
    videoTitle: 'Wideo z obchodu (opcjonalnie)',
    videoLead:
      'Krótki, powolny obchód auta pomaga, gdy zdjęcie jest niejednoznaczne. Klip zostaje lokalnie w trybie podglądu.',
    videoPrompt: 'Przeciągnij krótkie wideo lub stuknij, aby wybrać',
    videoAccepted: 'MP4 · MOV · WebM',
    videoUnsupported:
      'Ten plik nie jest obsługiwanym wideo. Wybierz klip MP4, MOV lub WebM.',
    videoRemove: 'Usuń wideo',
    sessionTitle: 'Podsumowanie sesji',
    sessionCount: 'Wypełnione sloty zdjęć: {captured} z {total}',
    sessionEmpty:
      'Nie dodano jeszcze zdjęć. Zacznij od zderzaka przedniego przy wydaniu.',
    sessionContinue: 'Przejdź do Porównania',
    localOnlyNotice:
      'Wgrane zdjęcia są normalizowane do AVIF i hashowane w pamięci przez /api/convert-avif bez trwałego zapisu. Wywołania modelu pozostają wyłączone do czasu ustawienia NEBIUS_API_KEY.',
    analyzeTitle: 'Analiza strefy na żywo',
    analyzeButton: 'Analizuj aktywną strefę',
    analyzeRunning: 'Analizowanie pary...',
    analyzeReady: 'Wykryto klucz serwera — wysyła znormalizowane obrazy AVIF dla tej strefy do /api/analyze.',
    analyzePreviewNote: 'NEBIUS_API_KEY nie jest ustawiony na serwerze. Kliknięcie wywoła /api/analyze i uczciwie pokaże status HTTP 503.',
    analyzeNotConfigured: 'Analiza na żywo niedostępna (HTTP 503).',
    analyzeFailed: 'Żądanie analizy nie powiodło się.',
    analyzeEmpty: 'Model nie zwrócił ustaleń dla tej pary zdjęć.',
    analyzeInconclusiveTitle: 'Nie można zweryfikować — powtórz zdjęcie',
    analyzeInconclusiveDefault: 'Para zdjęć nie ma wystarczającej jakości lub wspólnego kadru, aby bezpiecznie ocenić zmiany.',
    cameraOpen: 'Otwórz aparat',
    cameraTitle: 'Zdjęcie z aparatu',
    cameraClose: 'Zamknij',
    cameraShutter: 'Zrób zdjęcie',
    cameraStarting: 'Uruchamianie aparatu…',
    cameraUnavailable: 'Dostęp do aparatu nie jest możliwy w tej przeglądarce. Użyj wgrywania pliku.',
    cameraDenied: 'Odmówiono dostępu do aparatu. Zezwól w ustawieniach przeglądarki lub wgraj plik.',
    cameraOverlayLabel: 'Nakładka z wydania',
    cameraOverlayHint: 'Dopasuj kadr do półprzezroczystego zdjęcia z wydania przed wykonaniem ujęcia zwrotu.',
    cameraOverlayOff: 'Wył.',
    analyzeLatencyLabel: 'Opóźnienie',
    analyzeCostLabel: 'Szac. koszt',
    analyzeTokensLabel: 'Tokeny',
    analyzeModelLabel: 'Model',
    downloadAvif: 'Pobierz AVIF',
    exportManifest: 'Pobierz manifest (JSON)',
    clearSession: 'Wyczyść sesję',
    savedLocallyNote: 'Znormalizowane zdjęcia AVIF i skróty SHA-256 są zapisywane lokalnie w tej przeglądarce (IndexedDB) do czasu wyczyszczenia.',
    compareTitle: 'Porównanie przed i po',
    compareLead: 'Przeciągnij uchwyt albo użyj suwaka, aby porównać zdjęcia odbioru i zwrotu dla tej strefy.',
    compareModeSlider: 'Suwak',
    compareModeSideBySide: 'Obok siebie',
    compareSliderLabel: 'Pozycja suwaka porównania',
    compareBefore: 'Odbiór (przed)',
    compareAfter: 'Zwrot (po)',
  },
  compare: {
    eyebrow: 'Krok 2 · Porównanie',
    title: 'Przed i po, zapisane w protokole',
    lead:
      'Przeciągnij linię podziału, aby zestawić wydanie ze zwrotem. Wybierz dowolny prostokąt, aby poznać stojące za nim ustalenie.',
    caseSelectorLabel: 'Przykładowa sprawa',
    modeLabel: 'Tryb widoku',
    modeSlider: 'Suwak nałożenia',
    modeSideBySide: 'Obok siebie',
    sliderLabel: 'Pozycja podziału wydanie / zwrot',
    sliderHelp:
      'Przeciągnij linię na zdjęciu lub użyj tego suwaka. Strzałki precyzyjnie regulują pozycję.',
    stageLabel: 'Porównanie zdjęć z wydania i zwrotu: {title}',
    findingBoxLabel: 'Ustalenie {code}: {title}',
    beforeBadge: 'Wydanie · przed',
    afterBadge: 'Zwrot · po',
    findingsTitle: 'Ustalenia',
    findingsCount: 'Liczba ustaleń w tej sprawie: {count}',
    groupEmpty: 'W tej grupie brak ustaleń dla tej sprawy.',
    findingZone: 'Strefa',
    findingBox: 'Ramka nakładki',
    legendLabel: 'Legenda nakładki',
    disclaimerTitle: 'Na co patrzysz',
    disclaimerBody:
      'Tryb podglądu — przykładowe ustalenia z dołączonej sprawy nałożone na ilustracyjne zdjęcia. W wersji produkcyjnej wywołalibyśmy Nemotron 3.5 Super VL przez Nebius Token Factory; tutaj nie jest podłączony.',
    liveStatusTitle: 'Status modelu na żywo',
    liveStatusOff: 'Niepodłączony — tryb podglądu',
    liveStatusOn: 'Klucz API wykryty — analiza strefy na żywo aktywna przez /api/analyze',
    nextStep: 'Zamień to w raport',
    backToInspection: 'Wróć do inspekcji',
  },
  report: {
    eyebrow: 'Krok 3 · Raport',
    title: 'Neutralny raport dowodowy',
    lead:
      'Neutralne sformułowania, oba zapisy obok siebie, ustalenia pogrupowane i zahashowane. Wyeksportuj dane strukturalne lub wydrukuj PDF.',
    caseSelectorLabel: 'Przykładowa sprawa',
    backToCompare: 'Wróć do Porównania',
    printButton: 'Drukuj / zapisz jako PDF',
    exportButton: 'Pobierz JSON',
    exportNotice:
      'Eksport JSON używa schematu handoverproof.report/v0-preview. Plik jest generowany w Twojej przeglądarce.',
    documentTitle: 'Raport dowodowy odbioru i zwrotu auta',
    documentSubtitle: 'Stan przy wydaniu i zwrocie · neutralny zapis',
    previewStamp: 'PODGLĄD — DANE PRZYKŁADOWE',
    reportIdLabel: 'Identyfikator raportu',
    generatedLabel: 'Wygenerowano',
    generatedPending: 'Oczekuje na zapis',
    recordTitle: '{side} — zapis',
    recordReference: 'Odniesienie',
    recordCaptured: 'Zapisano',
    recordZones: 'Pokryte strefy',
    recordMedia: 'Elementy multimedialne',
    recordFormat: 'Format znormalizowany',
    recordHashes: 'Skróty SHA-256',
    hashPending: 'oczekuje na zapis',
    hashVerified: 'zweryfikowano z bajtów pliku',
    hashesHint:
      'Skróty SHA-256 są liczone bezpośrednio z bajtów plików .avif. Ustalenia pozostają danymi przykładowymi do czasu uruchomienia modelu Nebius VL.',
    summaryTitle: 'Podsumowanie ustaleń',
    findingsTitle: 'Ustalenia',
    columnClass: 'Klasyfikacja',
    columnFinding: 'Ustalenie',
    columnZone: 'Strefa',
    columnBox: 'Ramka nakładki',
    attestationTitle: 'Oświadczenie',
    attestationBody:
      'Obie strony zapisały te same strefy według tego samego protokołu. Ustalenia oznaczone jako wcześniejsze zużycie lub odfiltrowany szum są wyłączone z roszczeń. Raport dokumentuje obserwacje; nie rozstrzyga o odpowiedzialności.',
    signaturePickup: 'Podpis przy wydaniu',
    signatureReturn: 'Podpis przy zwrocie',
    signatureLine: 'Podpis i data',
    documentFooter:
      'Wygenerowano w HandoverProof w trybie podglądu. Dane przykładowe — to nie jest rzeczywisty protokół inspekcji.',
    verifyTitle: 'Zweryfikuj integralność pliku (SHA-256)',
    verifyLead:
      'Wybierz dowolny zapisany plik .avif, aby policzyć jego skrót SHA-256 lokalnie w przeglądarce i sprawdzić zgodność z tym raportem, manifestem JSON albo wklejonym skrótem.',
    verifyHashLabel: 'Oczekiwany skrót SHA-256 (opcjonalnie)',
    verifyHashPlaceholder: 'Domyślnie skróty z raportu — albo wklej 64 znaki hex',
    verifyLoadManifest: 'Wczytaj manifest JSON',
    verifySourceManual: 'Porównanie z wklejonym skrótem',
    verifySourceReport: 'Porównanie ze skrótami z raportu',
    verifySourceSession: 'Porównanie ze skrótami z sesji lokalnej',
    verifyUseSession: 'Użyj sesji lokalnej',
    verifyUseReport: 'Wróć do raportu',
    verifyMatchedRecord: 'Pasuje do',
    verifyBatchSummaryOk: 'Wszystkie pliki ({total}) zweryfikowane — każdy skrót SHA-256 się zgadza.',
    verifyBatchSummaryMismatch: 'Zweryfikowano {matched} z {total} plików — wykryto niezgodności: {failed}.',
    verifyHashInvalid: 'Wpisz poprawny 64-znakowy skrót hex SHA-256',
    verifyInvalidManifest: 'Nie znaleziono poprawnych skrótów SHA-256 w tym pliku JSON.',
    verifyNoExpected: 'Podaj poprawny skrót SHA-256 lub manifest przed sprawdzeniem pliku.',
    verifyFileLabel: 'Plik do sprawdzenia',
    verifyFilePrompt: 'Wybierz jeden lub więcej lokalnych plików .avif lub zdjęć',
    verifyLocalOnly: 'Liczone przez Web Crypto — plik nie opuszcza przeglądarki.',
    verifyMatch: 'Integralność potwierdzona — bajty pliku zgadzają się z SHA-256.',
    verifyMismatch: 'Niezgodny skrót — plik nie pasuje do żadnego oczekiwanego SHA-256.',
  },
  benchmark: {
    eyebrow: 'Stanowisko ewaluacyjne',
    title: 'Czy model wygrywa z różnicą pikseli?',
    lead:
      'Benchmark porównuje naiwną różnicę pikseli z Nemotron 3.5 Super VL na parach zdjęć z wydania i zwrotu. Baza różnicy pikseli jest zmierzona lokalnie; kolumna Nemotron VL pozostaje pusta do czasu realnych przebiegów — nie wpisujemy ilustracyjnych liczb.',
    columns: {
      metric: 'Metryka',
      naive: 'Naiwna różnica pikseli',
      model: 'Nemotron 3.5 Super VL',
    },
    rows: {
      falsePositives: {
        label: 'Fałszywe alarmy na 100 zdjęć',
        hint: 'Cienie, odbicia i brud zgłaszane jako uszkodzenie',
      },
      latency: {
        label: 'Opóźnienie na parę zdjęć',
        hint: 'Mediana czasu od wejścia do wyniku',
      },
      cost: {
        label: 'Szacowany koszt Token Factory',
        hint: 'Na 100 par zdjęć, ze zmierzonego zużycia tokenów',
      },
    },
    awaiting: 'oczekuje na przebieg',
    emptyTitle: 'Kolumna modelu czeka na klucz API',
    emptyBody:
      'Naiwna różnica pikseli jest zmierzona lokalnie na 3 parach próbek przez scripts/run-benchmark.ts. Komórki Nemotron 3.5 Super VL pozostają puste do czasu prawdziwych przebiegów Token Factory.',
    harnessTitle: 'Jak zostanie zapisany przebieg',
    harnessSteps: [
      'Pary zdjęć z wydania i zwrotu z ręcznie oznaczonym wzorcem dla uszkodzeń, zużycia i szumu.',
      'Dwa przebiegi na tych samych danych: naiwna różnica pikseli oraz Nemotron 3.5 Super VL przez Token Factory.',
      'Zapisywane dla każdego przebiegu: fałszywe alarmy na 100 zdjęć, mediana opóźnienia pary i szacowany koszt ze zmierzonego zużycia tokenów.',
      'Wyniki trafiają do tabeli bez zmian — także te, w których model przegrywa.',
    ],
    statusTitle: 'Status stanowiska',
    statusModelLabel: 'Model wizyjny',
    statusModelValue: 'NVIDIA Nemotron 3.5 Super VL',
    statusEndpointLabel: 'Punkt końcowy Token Factory',
    statusRunsLabel: 'Zapisane przebiegi',
    statusRunsValue: '1 baza (0 VL)',
    naiveDiffSummary: '{pct}% śr. zmian · regiony: {regions}',
    naiveLatencyValue: '{ms} ms / parę',
    naiveCostValue: '0,00 USD (lokalnie)',
    baselineTableTitle: 'Zmierzona baza naiwnej różnicy pikseli (próbki)',
    baselineTableLead: 'Wyliczono deterministycznie przez sharp + lib/pixel-diff.ts (próg euklidesowy RGB {threshold}). Odtwarzalne przez pnpm benchmark:baseline.',
    baselineColPair: 'Para zdjęć',
    baselineColChanged: 'Zmienione piksele',
    baselineColRegions: 'Wykryte regiony',
    baselineColLatency: 'Czas',
    baselineColHashes: 'SHA-256 (przed / po)',
  },
} satisfies LocaleDictionary

export default pl
