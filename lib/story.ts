/**
 * VIP HELL — matn dvigateli.
 * Ham bot, ham mini app shu fayldan foydalanadi.
 * Bu yerda faqat badiiy matn: hech qanday real odam, real voqea yo'q.
 */

export type Trait = "witness" | "guest" | "runner" | "host" | "hunger";

export type Choice = {
  id: string;
  label: string;
  whisper: string;
  adds: Partial<Record<Trait, number>>;
};

export type Scene = {
  id: string;
  room: string;
  title: string;
  image: string;
  lines: string[];
  choices: Choice[];
};

export const SCENES: Scene[] = [
  {
    id: "lobby",
    room: "I",
    title: "Qabulxona",
    image: "/images/gate.jpg",
    lines: [
      "Soat 03:12. Lift ishlamaydi, zinapoya esa juda uzun.",
      "Qabulxonada hech kim yo'q. Faqat ro'yxatga olish daftari ochiq yotibdi.",
      "Sizning ismingiz allaqachon yozilgan. Siyoh hali ho'l.",
      "Ortimda kimdir turadi. Men buni bilaman, chunki u nafas olmayapti.",
    ],
    choices: [
      {
        id: "name",
        label: "Ortimga o'girilib, uni chaqiraman",
        whisper: "Ovozim chiqmadi. Lekin u javob berdi: \"Kechikdingiz.\"",
        adds: { guest: 2, witness: 1 },
      },
      {
        id: "book",
        label: "Daftardagi ismimni o'chiraman",
        whisper: "Sahifa o'zini o'zi to'ldirdi. Endi u yerda ismim ikki marta yozilgan.",
        adds: { runner: 2 },
      },
      {
        id: "quiet",
        label: "Hech narsa qilmayman. Nafas olishni to'xtataman",
        whisper: "U yonimdan o'tdi. Meni ko'rmadi. Yoki ko'rmaganga o'xshadi.",
        adds: { witness: 3 },
      },
    ],
  },
  {
    id: "room404",
    room: "II",
    title: "404-xona",
    image: "/images/mirror.jpg",
    lines: [
      "Xona eshigi ochiq edi. Kalit esa cho'ntagimda.",
      "Devorlarda to'rt yuz to'rtta eski surat osilgan. Hammasida bir xil xona, bir xil karavot.",
      "Oxirgi suratda karavotda kimdir o'tiribdi.",
      "Karavot bo'sh. Lekin choyshab hali issiq.",
    ],
    choices: [
      {
        id: "photos",
        label: "Suratlarni birma-bir aylantiraman",
        whisper: "Yuz to'rtinchi suratda orqamda turgan odam bor. Men hali o'girilmaganman.",
        adds: { witness: 2, hunger: 1 },
      },
      {
        id: "bed",
        label: "Karavotga yotaman",
        whisper: "To'shak meni allaqachon bilardi. U menga moslashdi.",
        adds: { guest: 3 },
      },
      {
        id: "leave",
        label: "Xonadan chiqaman",
        whisper: "Koridorda eshiklar soni ko'paygan. 404-xona oldimda turibdi.",
        adds: { runner: 3 },
      },
    ],
  },
  {
    id: "mirror",
    room: "III",
    title: "Ko'zgu",
    image: "/images/mirror.jpg",
    lines: [
      "Ko'zgu juda katta. Unda men to'liq ko'rinaman.",
      "Men qo'limni ko'tardim. U — kechikdi.",
      "Bir soniya. Ikki.  Uch.",
      "Endi u qo'lini ko'tardi. Men ko'tarmadim.",
    ],
    choices: [
      {
        id: "wait",
        label: "Kutaman. U nima qilishini ko'raman",
        whisper: "U kuldi. Men kulmadim. Tabassumim endi unga tegishli.",
        adds: { witness: 3, host: 1 },
      },
      {
        id: "shatter",
        label: "Ko'zguni sindiraman",
        whisper: "Bo'laklarda yuzlab ko'zgu bor. Har birida men. Har biri boshqacha.",
        adds: { hunger: 2, runner: 1 },
      },
      {
        id: "cover",
        label: "Ko'zguni choyshab bilan yopaman",
        whisper: "Choyshab ostidan kimdir qo'limni ushladi va rahmat dedi.",
        adds: { guest: 2, witness: 1 },
      },
    ],
  },
  {
    id: "corridor",
    room: "IV",
    title: "Koridor",
    image: "/images/corridor.jpg",
    lines: [
      "Chiroq o'chdi. Qorong'ilik qalin, uni qo'l bilan ushlash mumkin.",
      "Koridor oxirida kimdir turibdi. Qimirlamaydi.",
      "Qadamlarimni sanayman: bir, ikki, uch...",
      "U men sanagandan tezroq yaqinlashyapti.",
    ],
    choices: [
      {
        id: "hello",
        label: "\"Kechirasiz, men 404-xonani qidiryapman\"",
        whisper: "Ovozim aks-sado bermadi. Koridor meni yutib yubordi.",
        adds: { guest: 3, host: 1 },
      },
      {
        id: "stand",
        label: "To'xtayman va unga qarayman",
        whisper: "U o'girildi. Yuzi yo'q edi — lekin u meni tanidi.",
        adds: { witness: 3 },
      },
      {
        id: "run",
        label: "Yuguraman",
        whisper: "Oyoq tovushim ikkita bo'ldi. Keyin uchtasi. Keyin men yugurmay qoldim.",
        adds: { runner: 3, hunger: 1 },
      },
    ],
  },
  {
    id: "vip",
    room: "V",
    title: "VIP zal",
    image: "/images/viproom.jpg",
    lines: [
      "Zalda dasturxon tuzatilgan. Ikki kishi uchun.",
      "Stollar to'la, mehmonlar jim. Hech kim yemayapti, hech kim gapirmayapti.",
      "Bosh stolda bir stul bo'sh. U men uchun.",
      "To'g'risini aytsam, bu yerda hamma meni kutayotgandek.",
    ],
    choices: [
      {
        id: "sit",
        label: "Bo'sh stulga o'tiraman",
        whisper: "Stul juda iliq edi. Kimdir undan endigina turgan.",
        adds: { host: 3, guest: 1 },
      },
      {
        id: "eat",
        label: "Tovoqni ochaman",
        whisper: "Ichida qog'oz bor: \"Kechqurun sizni kutamiz\". Bugungi sana yozilgan.",
        adds: { hunger: 3 },
      },
      {
        id: "host",
        label: "Mezbonni chaqiraman",
        whisper: "Barcha mehmonlar bir vaqtda boshini ko'tardi. Hammasi men edi.",
        adds: { witness: 2, host: 2 },
      },
    ],
  },
  {
    id: "question",
    room: "VI",
    title: "Savol",
    image: "/images/guest.jpg",
    lines: [
      "Chiroqlar bir vaqtda o'chdi. Faqat qizil yozuv qoldi: CHIQISH.",
      "Kimdir qulog'imga yaqin kelib, juda xotirjam ovoz bilan so'radi:",
      "\"Nima uchun kelding?\"",
      "Va men tushundim: bu savolga noto'g'ri javob yo'q. Faqat halol javob bor.",
    ],
    choices: [
      {
        id: "truth",
        label: "\"Qo'rqish uchun\"",
        whisper: "U: \"Yaxshi. Qo'rquv ham mehmon. Uni ham xonaga joylashtiramiz.\"",
        adds: { witness: 2, guest: 1 },
      },
      {
        id: "lie",
        label: "\"Xato kelib qoldim\"",
        whisper: "U: \"Yo'q. Siz juda uzoq yo'l yurdingiz. Xato bunchalik uzoqqa bormaydi.\"",
        adds: { runner: 3 },
      },
      {
        id: "real",
        label: "Hech narsa demayman",
        whisper: "U: \"Birinchi halol mehmon. Buyuk hurmat.\" Va eshikni ochdi.",
        adds: { host: 3, witness: 1 },
      },
    ],
  },
];

export type Verdict = {
  key: Trait;
  number: string;
  title: string;
  epithet: string;
  reading: string[];
  epilogue: string;
};

export const VERDICTS: Verdict[] = [
  {
    key: "witness",
    number: "404-A",
    title: "KUZATUVCHI",
    epithet: "siz qorquvni chetdan tomosha qilasiz",
    reading: [
      "Siz hech qachon birinchi bo'lib qo'rqmaysiz. Siz kutib turadigan odamsiz.",
      "Odamlar gapirganda siz jim turib, yuzlarini o'qiysiz. Shuning uchun ular sizdan biroz qo'rqadi.",
      "Sizning eng katta qo'rquvingiz — bir kuni kuzatish uchun hech kim qolmasligi.",
    ],
    epilogue: "Sizni zalning eng baland derazasiga joylashtirdik. U yerdan hamma narsa ko'rinadi. Hech narsa sizga tegmaydi. Bu eng yaxshi xona emas, lekin eng xavfsiz xona.",
  },
  {
    key: "guest",
    number: "404-B",
    title: "MEHMON",
    epithet: "siz qoidalarga ishonasiz — shuning uchun bu yerga tushdingiz",
    reading: [
      "Siz \"iltimos\", \"rahmat\", \"kechirasiz\" deb yashaydigan odamsiz.",
      "Siz uchun eng dahshatli narsa — kimdir sizga javob bermasligi.",
      "Siz qorquvni ham odob bilan kutib olasiz. Bu jasorat, lekin eshiklar buni biladi.",
    ],
    epilogue: "Sizni 404-xonaning eng yaxshi karavotiga yotqizdik. Choyshab toza. Ertalab hech kim sizni uyg'otmaydi — bu sizga yoqadi, to'g'rimi?",
  },
  {
    key: "runner",
    number: "404-C",
    title: "QOCHOQ",
    epithet: "siz yugurishni bilasiz, lekin qayerga — bilmaysiz",
    reading: [
      "Siz ko'p eshiklardan chiqdingiz va har safar orqaga qaramadingiz.",
      "Bu sizni tirik qoldirdi. Bu sizni yolg'iz qoldirdi ham.",
      "Sizning qo'rquvingiz orqada emas. U siz bilan birga yuguradi.",
    ],
    epilogue: "Koridorni siz uchun cheksiz qildik. Yugurishingiz mumkin, charchamaysiz. Faqat bir marta to'xtab, orqaga qarasangiz — o'sha yerda men turgan bo'laman.",
  },
  {
    key: "host",
    number: "404-D",
    title: "MEZBON",
    epithet: "siz bu yerning mehmoni emas, egasisiz",
    reading: [
      "Siz qo'rquvni boshqalarning yuzida ko'rishni yaxshi ko'rasiz.",
      "Siz doim xonada birinchi bo'lib o'tirasiz va hech kim sizdan joy so'ramaydi.",
      "Sizning yagona qo'rquvingiz — kimdir sizning stulingizga o'tirishi.",
    ],
    epilogue: "Zal sizga tegishli. Mehmonlar jim, dasturxon to'la. Faqat bitta stul bo'sh — siz o'sha stulni hech kimga bermaysiz. Biz ham bermaymiz.",
  },
  {
    key: "hunger",
    number: "404-E",
    title: "OCH",
    epithet: "siz bu yerga qo'rqish uchun emas, ko'proq bilish uchun keldingiz",
    reading: [
      "Siz tovoqni ochdingiz. Siz suratlarni aylantirdingiz. Siz ko'zguni sindirdingiz.",
      "Siz uchun sir — bu ochlik, va ochlik hech qachon \"yetarli\" demaydi.",
      "Sizning qo'rquvingiz — bu yerda o'rganadigan narsa qolmasligi.",
    ],
    epilogue: "Sizga eng katta xonani berdik: 404-xona. Eshigi yo'q, chunki siz hech qachon chiqishni so'ramadingiz. Ichkarida yana to'rt yuz to'rtta eshik bor.",
  },
];

export function pickVerdict(scores: Record<Trait, number>): Verdict {
  const order: Trait[] = ["witness", "guest", "runner", "host", "hunger"];
  let best: Trait = "witness";
  let bestScore = -1;
  for (const key of order) {
    const value = scores[key] ?? 0;
    if (value > bestScore) {
      bestScore = value;
      best = key;
    }
  }
  return VERDICTS.find((v) => v.key === best) ?? VERDICTS[0];
}

const FALLBACK: Record<Trait, string> = {
  witness: "kuzatuvchi",
  guest: "mehmon",
  runner: "qochoq",
  host: "mezbon",
  hunger: "och",
};

export function verdictToText(v: Verdict): string {
  return [
    `XONA ${v.number} — ${v.title}`,
    v.epithet,
    "",
    ...v.reading,
    "",
    v.epilogue,
    "",
    `mehmon turi: ${FALLBACK[v.key]}`,
  ].join("\n");
}

/** Bot uchun qisqa "sezgir" hikoyalar — 15–30 soniyalik o'qish. */
export const WHISPERS: { title: string; text: string }[] = [
  {
    title: "Eshik ostidagi yorug'lik",
    text: "Kechasi eshik ostidan yorug'lik ko'rdingiz. O'rnimdan turib qaradim — yorug'lik yo'q. Yotdim. Yorug'lik qaytdi. Uchinchi martada kulib yubordim, chunki g'alati tuyuldi: yorug'lik men yotganimda paydo bo'lardi. Yorug'lik o'rniga qarab kutardi.",
  },
  {
    title: "Onamning ovozi",
    text: "Telefonim jiringladi. Onam edi. \"Uydamisan?\" — \"Ha.\" — \"Eshikni ochma, men hozir keldim.\" Eshik qo'ng'irog'i chaldi. Men ehtiyot uchun yana telefondagi raqamga qo'ng'iroq qildim. Onam javob berdi: \"O'g'lim, men uydaman, sen kimsan?\"",
  },
  {
    title: "404-xona qoidasi",
    text: "Mehmonxonada bitta qoida bor: 404-xonaga kirgan odam qaytib chiqmasligi kerak. Men kechikdim, lift meni o'sha qavatga olib keldi. Koridorda 403 va 405 bor. 404 yo'q. Lekin kassada menga kalit berdilar: 404. Va kassadagi ayol kulib qo'ydi: \"Sizni kutishgan edi.\"",
  },
  {
    title: "Kutish ro'yxati",
    text: "YouTubeda \"eng qorqinchli video\" dedim. Bitta video chiqdi: 11 yil oldin yuklangan, 0 ko'rish. Ochdim — qorong'i xona, kimdir sekin nafas oladi. 6 daqiqadan keyin ovoz dedi: \"Nihoyat.\" Va keyingi kuni meni yana tavsiya qildi — bu safar yuklangan sana bugun edi.",
  },
  {
    title: "Ko'zgu kechikishi",
    text: "Ko'zgu oldida tishlarimni yuvardim. Bir kuni ko'zgu kechikdi — atigi 0,5 soniya. Men tumshug'imni to'xtatdim, u davom etdi. Endi men har kuni sinab ko'raman: kim kechikadi. Bugun u mendan oldin boshini ko'tardi va men buni buzmadim.",
  },
  {
    title: "Yupqa devor",
    text: "Qo'shnim har kuni kechqurun devorga taqillatadi: uch marta, sekin. Bir kuni men ham javob berdim: uch marta. Ertalab qo'shnim uzoq safarga chiqqanini, kvartirasi 4 oydan beri bo'sh turganini aytishdi. Kechqurun yana taqillashdi. Bu safar ikki marta — va men bilan birga kimdir javob berdi.",
  },
];

export function whisperOfTheDay(seed: number): { title: string; text: string } {
  const index = Math.abs(seed) % WHISPERS.length;
  return WHISPERS[index];
}
