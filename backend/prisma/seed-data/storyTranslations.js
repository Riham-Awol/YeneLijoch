/*
 * Amharic and Afaan Oromoo versions of the two sample stories.
 * Development drafts by the engineering team: they MUST be reviewed by Language Reviewers
 * before any release. Slide arrays line up with SAMPLE_STORIES slide order; dialogue lines
 * line up with each slide's dialogue order.
 */
export const STORY_TRANSLATIONS = {
  'grandmas-coffee-ceremony': {
    am: {
      title: 'የአያቴ የቡና ሥነ ሥርዓት',
      description: 'ሐና እና ዳዊት አያታቸው ቡናን በቤተሰባቸው ልማድ እንድታፈላ ይረዳሉ።',
      objectives: 'ጀበናና ሲኒን መለየት\nቤት ውስጥ ቡና የማፍላት ደረጃዎችን መግለጽ\nቡና መጠጣት አብሮ መሆን መሆኑን መረዳት',
      characters: { hana: 'ሐና', dawit: 'ዳዊት', grandma: 'አያት' },
      slides: [
        ['ሐና እና ወንድሟ ዳዊት አያታቸውን ሊጠይቁ መጡ። ትኩስ ለምለም ቄጠማ መሬቱ ላይ ተነስንሷል።', ['ሰላም! ዛሬ አብረን ቡና እናፈላለን።']],
        ['መጀመሪያ አያት አረንጓዴውን ቡና ታጥባለች። ከዚያም በከሰል ፍም ላይ በመጥበሻ ትቆላዋለች። ቻቻ ቻቻ!', []],
        ['ቡናው ጥቁር ቡናማ ሆነ፤ መዓዛውም ደስ ይላል። ዳዊት በሙቀጫ ለመውቀጥ ያግዛል።', ['ዱም ዱም!']],
        ['ቡናው በጀበና ውስጥ ይፈላል። የዕጣን ጢስ ወደ ላይ ይወጣል፤ ፈንዲሻውም ፍትክ ፍትክ ይላል!', []],
        ['አያት ቡናውን ሲኒ በሚባሉ ትናንሽ ስኒዎች ትቀዳለች። ሐና እና ዳዊት ሞቅ ያለ ወተት ያለው ሻይ ይጠጣሉ።', []],
        ['በአያት ቤት ቡና በሦስት ዙር ይቀርባል፦ አቦል፣ ቶና እና በረካ። የቡና ጊዜ በእርግጥ አብሮ መሆንና መጨዋወት ነው።', ['ነገም እንደገና ቡና እናፈላለን?']],
      ],
    },
    om: {
      title: 'Sirna Buna Akkoo',
      description: 'Haanaa fi Daawit akkoo isaanii akka aadaa maatii isaaniitti buna akka danfistu gargaaru.',
      objectives: 'Jabanaa fi siinii adda baasuu\nTartiiba buna mana keessatti danfisuu ibsuu\nBuna dhuguun waliin ta\'uu akka ta\'e hubachuu',
      characters: { hana: 'Haanaa', dawit: 'Daawit', grandma: 'Akkoo' },
      slides: [
        ['Haanaa fi obboleessi ishee Daawit akkoo isaanii dubbisuu dhufan. Margi magariisni haaraan lafa irra afame.', ['Akkam! Har\'a waliin buna danfisna.']],
        ['Jalqaba akkoon buna magariisa ni dhiqxi. Achiis ibidda cileetiin eebicha irratti ni waddi. Cic cic!', []],
        ['Bunni bunnaa\'aa gurraacha ta\'e; urgaan isaa namatti tola. Daawit tumuuf ni gargaara.', ['Dum dum!']],
        ['Bunni jabanaa keessatti danfa. Aarri ixaanaa ol ka\'a; fandishaanis faca\'a!', []],
        ['Akkoon buna siinii xixiqqaa keessatti ni naqxi. Haanaa fi Daawit shaayii aannanii ho\'aa dhugu.', []],
        ['Mana akkoo keessatti bunni marsaa sadiin dhiyaata: abol, tonaa fi bereka. Yeroon bunaa dhugumatti waliin ta\'uu fi haasa\'uudha.', ['Boru irra deebinee buna danfisnaa?']],
      ],
    },
  },
  'flowers-for-the-new-year': {
    am: {
      title: 'አበባ ለአዲሱ ዓመት',
      description: 'ዝናቡ ያልቃል፣ ኮረብታዎቹ ቢጫ ይሆናሉ፤ ሐና እና ዳዊት ለእንቁጣጣሽ ይዘጋጃሉ።',
      objectives: 'የአደይ አበባን ስም ማወቅ\nየኢትዮጵያ አዲስ ዓመት በመስከረም እንደሚመጣ ማወቅ\nየኢትዮጵያ ዘመን አቆጣጠር 13 ወራት እንዳሉት መማር',
      characters: { hana: 'ሐና', dawit: 'ዳዊት' },
      slides: [
        ['ለወራት ዝናብ ይዘንባል። ይህ ክረምት የሚባለው ታላቁ የዝናብ ወቅት ነው። ኮረብታዎቹ ውኃውን ሁሉ ይጠጣሉ።', []],
        ['ከዚያም በመስከረም ፀሐይ ትወጣለች! ኮረብታዎቹ በደማቅ ቢጫ አደይ አበባ ይሸፈናሉ። የኢትዮጵያ አዲስ ዓመት፣ እንቁጣጣሽ ደርሷል።', []],
        ['ሐና እና ጓደኞቿ አበባ ይለቅማሉ፤ ከቤት ወደ ቤት እየሄዱም ይዘፍናሉ።', ['አበባየሆሽ!']],
        ['ዳዊት እና ጓደኞቹ ለጎረቤቶቻቸው የሣሏቸውን ደማቅ ሥዕሎች ይሰጣሉ። ጎረቤቶቹም ያመሰግናሉ።', ['እንኳን አደረሳችሁ!']],
        ['ያውቁ ኖሯል? የኢትዮጵያ ዘመን አቆጣጠር 13 ወራት አሉት! አሥራ ሁለቱ ወራት እያንዳንዳቸው 30 ቀናት አሏቸው፤ ትንሿ 13ኛ ወር ጳጉሜ ደግሞ 5 ወይም 6 ቀናት አሏት።', []],
      ],
    },
    om: {
      title: 'Daraaraa Waggaa Haaraaf',
      description: 'Bokkaan dhaabata, gaarreen keelloo ta\'u; Haanaa fi Daawit Inquxaaxaashiif qophaa\'u.',
      objectives: 'Maqaa daraaraa Adey Abebaa beekuu\nWaggaan Haaraan Itoophiyaa Fulbaana keessa akka dhufu beekuu\nKaaleendarri Itoophiyaa ji\'oota 13 akka qabu baruu',
      characters: { hana: 'Haanaa', dawit: 'Daawit' },
      slides: [
        ['Ji\'oota hedduuf bokkaan roobaa ture. Kun yeroo gannaa guddaa Kiiramti jedhamuudha. Gaarreen bishaan hunda dhugu.', []],
        ['Achiis Fulbaana keessa aduun baati! Gaarreen daraaraa Adey Abebaa keelloo ifaa ta\'een uwwifamu. Waggaan Haaraan Itoophiyaa, Inquxaaxaash, dhiyaateera.', []],
        ['Haanaa fi hiriyoonni ishee daraaraa funaanu; mana irraa gara manaatti deemaa sirbu.', ['Abebayehosh!']],
        ['Daawit fi hiriyoonni isaa fakkiiwwan ifaa kaasan ollaa isaaniitiif kennu. Ollaan galateeffata.', ['Baga geessan!']],
        ['Beektaa? Kaaleendarri Itoophiyaa ji\'oota 13 qaba! Ji\'oonni kudha lamaan tokkoon tokkoon isaanii guyyoota 30 qabu; ji\'i 13ffaan xiqqaan Phaagumeen immoo guyyoota 5 ykn 6 qabdi.', []],
      ],
    },
  },
};
