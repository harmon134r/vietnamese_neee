/**
 * 6 Canonical Starter Flashcard Decks (1 per topic, 9 Pre-Intermediate adult cards each = 54 cards).
 * Front face: Vietnamese word/phrase (`frontVi`). Back face: English translation (`definition`) + context.
 * Uses valid RFC-4122 UUIDs so decks and cards seed cleanly into both localStorage and Cloudflare D1 / Supabase.
 */

const SEED_TIMESTAMP = "2026-01-15T08:00:00.000Z";

function normalizeStarterKey(value) {
  return String(value || "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("vi");
}

function buildDeck({ id, title, description, topicId, color, cards }) {
  const normalizedCards = cards.map((card, index) => ({
    ...card,
    deckId: id,
    topicId,
    masteryLevel: 0,
    reviewCount: 0,
    lastReviewedAt: null,
    position: index,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  }));

  return {
    id,
    title,
    description,
    topicId,
    color,
    isDefault: true,
    cards: normalizedCards,
    cardCount: normalizedCards.length,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  };
}

export const STARTER_DECKS = [
  buildDeck({
    id: "a1000001-0000-4000-8000-000000000000",
    title: "Bản thân & Cuộc sống",
    description: "Từ vựng trung cấp để giới thiệu nghề nghiệp, tính cách, quê quán và mục tiêu cá nhân.",
    topicId: "self",
    color: "#38bdf8",
    cards: [
      {
        id: "a1000001-0000-4000-8000-000000000001",
        frontVi: "chuyên ngành",
        pos: "danh từ",
        ipa: "/tɕwiən˧˧ ŋaɲ˨˩/",
        definition: "major / field of specialization",
        exampleVi: "Chuyên ngành đại học của tôi là tài chính, nhưng hiện tại tôi làm về phân tích dữ liệu.",
        exampleEn: "My university major was finance, but currently I work in data analytics.",
        notes: "Thường đi kèm «học chuyên ngành...» hoặc «làm đúng / trái chuyên ngành» (working in / outside one's major).",
      },
      {
        id: "a1000001-0000-4000-8000-000000000002",
        frontVi: "quê gốc",
        pos: "danh từ",
        ipa: "/kwe˧˧ ɣək͡p˧˥/",
        definition: "ancestral hometown",
        exampleVi: "Tôi sinh ra ở Hà Nội nhưng quê gốc của bố mẹ ở Nam Định.",
        exampleEn: "I was born in Hanoi, though my parents' ancestral hometown is Nam Dinh.",
        notes: "Chú ý thanh sắc trên «gốc» (/ɣək͡p˧˥/) — âm cuối «-c» làm vần ngắn và dứt khoát.",
      },
      {
        id: "a1000001-0000-4000-8000-000000000003",
        frontVi: "hướng nội",
        pos: "tính từ",
        ipa: "/hɯəŋ˧˥ noj˧˨ʔ/",
        definition: "introverted",
        exampleVi: "Mình là người hướng nội nên sau buổi tiệc đông người thường cần nghỉ ngơi một mình.",
        exampleEn: "I'm an introvert, so after a crowded party I usually need some quiet time alone.",
        notes: "Trái nghĩa là «hướng ngoại» (extroverted). Cả hai đều là tính từ rất phổ biến ở người trẻ Việt Nam.",
      },
      {
        id: "a1000001-0000-4000-8000-000000000004",
        frontVi: "hòa đồng",
        pos: "tính từ",
        ipa: "/hwaː˨˩ ɗəwŋ͡m˨˩/",
        definition: "sociable / easygoing",
        exampleVi: "Đồng nghiệp mới ở phòng tôi rất hòa đồng nên ai cũng quý.",
        exampleEn: "The new colleague in my department is very easygoing, so everyone likes them.",
        notes: "Cả hai tiếng đều mang thanh huyền (hòa - đồng) — giữ cao độ thấp và đều.",
      },
      {
        id: "a1000001-0000-4000-8000-000000000005",
        frontVi: "tự lập",
        pos: "tính từ",
        ipa: "/tɯ˧˨ʔ ləp˧˨ʔ/",
        definition: "independent / self-reliant",
        exampleVi: "Lên Sài Gòn học đại học giúp em ấy sớm rèn được tính tự lập.",
        exampleEn: "Moving to Saigon for college helped them become independent early on.",
        notes: "Cả hai âm tiết đều mang thanh nặng — đọc trầm, ngắn và chặn hơi nhẹ ở cuối.",
      },
      {
        id: "a1000001-0000-4000-8000-000000000006",
        frontVi: "chuyển việc",
        pos: "động từ",
        ipa: "/tɕwiən˧˩˧ viək˧˨ʔ/",
        definition: "to switch jobs",
        exampleVi: "Sau bốn năm gắn bó, anh ấy quyết định chuyển việc để tìm thử thách mới.",
        exampleEn: "After four years there, he decided to switch jobs to seek new challenges.",
        notes: "Phân biệt với «chuyển ngành» (switch industries) và «nhảy việc» (job-hopping, sắc thái khẩu ngữ hơn).",
      },
      {
        id: "a1000001-0000-4000-8000-000000000007",
        frontVi: "sở trường",
        pos: "danh từ",
        ipa: "/səː˧˩˧ tɕɯəŋ˨˩/",
        definition: "strength / forte",
        exampleVi: "Thuyết trình trước khách hàng là sở trường của chị Lan.",
        exampleEn: "Presenting to clients is Lan's strong suit.",
        notes: "Trái nghĩa là «sở đoản» (weakness). Thanh hỏi ở «sở» hạ giọng xuống rồi hơi nâng nhẹ.",
      },
      {
        id: "a1000001-0000-4000-8000-000000000008",
        frontVi: "cân bằng cuộc sống",
        pos: "cụm từ",
        ipa: "/kən˧˧ ɓaŋ˨˩ kuək˧˨ʔ səwŋ͡m˧˥/",
        definition: "work-life balance",
        exampleVi: "Bước sang tuổi ba mươi, tôi ưu tiên sự cân bằng cuộc sống hơn là chỉ chạy theo thu nhập.",
        exampleEn: "Turning thirty, I prioritize life balance rather than just chasing income.",
        notes: "Thường nói đầy đủ là «cân bằng giữa công việc và cuộc sống».",
      },
      {
        id: "a1000001-0000-4000-8000-000000000009",
        frontVi: "mục tiêu dài hạn",
        pos: "cụm danh từ",
        ipa: "/muk͡p˧˨ʔ tiəw˧˧ zaːj˨˩ haːn˧˨ʔ/",
        definition: "long-term goal",
        exampleVi: "Mục tiêu dài hạn của mình là mở một xưởng cà phê rang xay nhỏ.",
        exampleEn: "My long-term goal is to open a small coffee roastery.",
        notes: "Đối lập với «mục tiêu ngắn hạn» (short-term goal). Rất hữu ích khi phỏng vấn hoặc giới thiệu bản thân.",
      },
    ],
  }),

  buildDeck({
    id: "a1000002-0000-4000-8000-000000000000",
    title: "Ẩm thực & Sở thích ăn uống",
    description: "Từ vựng miêu tả vị giác, gọi món, chế độ ăn và văn hóa quán xá Việt Nam.",
    topicId: "food",
    color: "#f59e0b",
    cards: [
      {
        id: "a1000002-0000-4000-8000-000000000001",
        frontVi: "đậm đà",
        pos: "tính từ",
        ipa: "/ɗəm˧˨ʔ ɗaː˨˩/",
        definition: "rich / flavorful",
        exampleVi: "Nồi cá kho tộ này nêm nếm rất đậm đà, ăn với cơm trắng là hết ý.",
        exampleEn: "This clay-pot braised fish is wonderfully flavorful — amazing with steamed rice.",
        notes: "Chú ý sự khác biệt giữa thanh nặng «đậm» và thanh huyền «đà». Đừng nhầm với «mặn» (quá muối).",
      },
      {
        id: "a1000002-0000-4000-8000-000000000002",
        frontVi: "thanh đạm",
        pos: "tính từ",
        ipa: "/tʰaɲ˧˧ ɗaːm˧˨ʔ/",
        definition: "light / delicate",
        exampleVi: "Buổi tối tôi thường chọn bữa ăn thanh đạm với rau luộc và canh chua nhẹ.",
        exampleEn: "In the evening I usually go for a light meal with boiled greens and mild soup.",
        notes: "Hay dùng để khen món chay, phở nước trong hoặc chế độ ăn lành mạnh.",
      },
      {
        id: "a1000002-0000-4000-8000-000000000003",
        frontVi: "ngấy",
        pos: "tính từ",
        ipa: "/ŋəj˧˥/",
        definition: "greasy / overly rich",
        exampleVi: "Nem rán ăn kèm đồ chua và rau sống sẽ giòn ngon mà không bị ngấy.",
        exampleEn: "Fried spring rolls served with pickles and fresh herbs stay crispy without feeling greasy.",
        notes: "Miền Nam cũng hay nói «ngán» trong ngữ cảnh tương tự. Rất hay đi với «đỡ ngấy».",
      },
      {
        id: "a1000002-0000-4000-8000-000000000004",
        frontVi: "nêm nếm",
        pos: "động từ",
        ipa: "/nem˧˧ nem˧˥/",
        definition: "to season to taste",
        exampleVi: "Mỗi vùng miền có cách nêm nếm khác nhau; miền Nam thường chuộng vị ngọt hơn một chút.",
        exampleEn: "Each region seasons food differently; the South tends to favor a slightly sweeter profile.",
        notes: "Cặp thanh ngang («nêm») và thanh sắc («nếm») rất hay để luyện kiểm soát cao độ giọng.",
      },
      {
        id: "a1000002-0000-4000-8000-000000000005",
        frontVi: "quán vỉa hè",
        pos: "danh từ",
        ipa: "/kwaːn˧˥ viə˧˩˧ hɛ˨˩/",
        definition: "street-side eatery / stall",
        exampleVi: "Nhiều quán vỉa hè ở phố cổ nhìn giản dị nhưng có bí quyết nấu phở hàng chục năm.",
        exampleEn: "Many street-side stalls in the Old Quarter look humble yet guard decades-old pho recipes.",
        notes: "Chú ý thanh hỏi ở «vỉa» (/viə˧˩˧/). Không mang nghĩa tiêu cực; đây là nét đặc sản của văn hóa Việt.",
      },
      {
        id: "a1000002-0000-4000-8000-000000000006",
        frontVi: "dị ứng thực phẩm",
        pos: "cụm từ",
        ipa: "/zi˧˨ʔ ɯŋ˧˥ tʰɯk˧˨ʔ fəm˧˩˧/",
        definition: "food allergy",
        exampleVi: "Anh nhớ báo nhân viên nếu bị dị ứng thực phẩm như đậu phộng hay tôm cua nhé.",
        exampleEn: "Remember to let the staff know if you have food allergies like peanuts or shellfish.",
        notes: "Khi gọi món, có thể nói ngắn gọn: «Mình bị dị ứng [tên món], đừng bỏ vào giúp mình nhé».",
      },
      {
        id: "a1000002-0000-4000-8000-000000000007",
        frontVi: "ăn chay",
        pos: "động từ",
        ipa: "/an˧˧ tɕaj˧˧/",
        definition: "to eat vegetarian",
        exampleVi: "Dạo này mình ăn chay hai ngày một tuần để cảm thấy nhẹ bụng hơn.",
        exampleEn: "Lately I've been eating vegetarian two days a week to feel lighter.",
        notes: "«Ăn chay trường» = ăn chay hoàn toàn quanh năm; «ăn chay kỳ» = ăn chay vào ngày rằm, mùng một.",
      },
      {
        id: "a1000002-0000-4000-8000-000000000008",
        frontVi: "cà phê phin",
        pos: "danh từ",
        ipa: "/kaː˨˩ fe˧˧ fin˧˧/",
        definition: "Vietnamese drip coffee",
        exampleVi: "Sáng cuối tuần ngồi đợi từng giọt cà phê phin rơi xuống thật sự rất thư giãn.",
        exampleEn: "Sitting on a weekend morning watching drip coffee slowly brew is genuinely relaxing.",
        notes: "Phân biệt với «cà phê pha máy» (espresso-based) và «bạc xỉu» (nhiều sữa, ít cà phê).",
      },
      {
        id: "a1000002-0000-4000-8000-000000000009",
        frontVi: "hợp khẩu vị",
        pos: "cụm từ",
        ipa: "/həːp˧˨ʔ xəw˧˩˧ vi˧˨ʔ/",
        definition: "to suit one's palate / taste",
        exampleVi: "Món bún chả này rất hợp khẩu vị của các đồng nghiệp nước ngoài.",
        exampleEn: "This bun cha really suits our international colleagues' palates.",
        notes: "«Khẩu vị» nhấn vào gu ăn uống cá nhân; hay dùng «rất hợp khẩu vị» hoặc «không hợp khẩu vị lắm».",
      },
    ],
  }),

  buildDeck({
    id: "a1000003-0000-4000-8000-000000000000",
    title: "Sinh hoạt hằng ngày",
    description: "Từ vựng về lịch trình, di chuyển giờ cao điểm, làm việc và chăm sóc sức khỏe.",
    topicId: "routine",
    color: "#34d399",
    cards: [
      {
        id: "a1000003-0000-4000-8000-000000000001",
        frontVi: "giờ cao điểm",
        pos: "cụm danh từ",
        ipa: "/zəː˨˩ kaːw˧˧ ɗiəm˧˩˧/",
        definition: "rush hour / peak hours",
        exampleVi: "Đi qua ngã tư này vào giờ cao điểm buổi chiều có thể mất gần nửa tiếng.",
        exampleEn: "Getting through this intersection during evening rush hour can take nearly half an hour.",
        notes: "Thường ghép với «tránh giờ cao điểm» hoặc «kẹt xe giờ cao điểm».",
      },
      {
        id: "a1000003-0000-4000-8000-000000000002",
        frontVi: "tắc đường",
        pos: "động từ",
        ipa: "/tak˧˥ ɗɯəŋ˨˩/",
        definition: "traffic jam",
        exampleVi: "Sáng nay trời mưa nên đoạn đường ra trung tâm bị tắc đường kéo dài.",
        exampleEn: "It rained this morning, so the road heading downtown had a long traffic jam.",
        notes: "Ở miền Bắc thường nói «tắc đường», miền Nam phổ biến hơn với «kẹt xe» — cả hai đều dễ hiểu toàn quốc.",
      },
      {
        id: "a1000003-0000-4000-8000-000000000003",
        frontVi: "tranh thủ",
        pos: "động từ",
        ipa: "/tɕaɲ˧˧ tʰu˧˩˧/",
        definition: "to seize time / squeeze in",
        exampleVi: "Mình thường tranh thủ nghe podcast tiếng Việt trong lúc đi xe buýt tới công ty.",
        exampleEn: "I usually make use of my bus ride to work to listen to Vietnamese podcasts.",
        notes: "Từ cực kỳ tần suất cao trong hội thoại người lớn; theo sau trực tiếp là một động từ.",
      },
      {
        id: "a1000003-0000-4000-8000-000000000004",
        frontVi: "lịch trình dày đặc",
        pos: "cụm từ",
        ipa: "/lɪk̟˧˨ʔ tɕɪŋ˨˩ zaj˨˩ ɗak˧˨ʔ/",
        definition: "packed schedule",
        exampleVi: "Thứ Ba nào mình cũng có lịch trình dày đặc từ chín giờ sáng đến tận sáu giờ tối.",
        exampleEn: "Every Tuesday I have a packed schedule from 9 a.m. right until 6 p.m.",
        notes: "«Dày đặc» mô tả mật độ kín, không có nhiều khoảng trống nghỉ giữa chừng.",
      },
      {
        id: "a1000003-0000-4000-8000-000000000005",
        frontVi: "tan làm",
        pos: "động từ",
        ipa: "/taːn˧˧ laːm˨˩/",
        definition: "to get off work",
        exampleVi: "Tan làm xong cậu có rảnh đi ăn tối gần công ty không?",
        exampleEn: "After getting off work, are you free to grab dinner near the office?",
        notes: "Cũng hay nghe «tan ca» (hết ca trực) và «giờ tan tầm» (khung giờ mọi người đồng loạt về nhà).",
      },
      {
        id: "a1000003-0000-4000-8000-000000000006",
        frontVi: "tăng ca",
        pos: "động từ",
        ipa: "/taŋ˧˧ kaː˧˧/",
        definition: "to work overtime",
        exampleVi: "Cuối quý nhiều báo cáo cần chốt nên cả nhóm phải tăng ca hai buổi liền.",
        exampleEn: "At quarter-end there were lots of reports to finalize, so the whole team had to work overtime two nights in a row.",
        notes: "Cả hai tiếng đều mang thanh ngang — đọc nhẹ và bằng phẳng.",
      },
      {
        id: "a1000003-0000-4000-8000-000000000007",
        frontVi: "thức khuya",
        pos: "động từ",
        ipa: "/tʰɯk˧˥ xwiə˧˧/",
        definition: "to stay up late",
        exampleVi: "Thức khuya lướt điện thoại khiến sáng hôm sau tôi rất khó tập trung.",
        exampleEn: "Staying up late scrolling on my phone makes it really hard to focus the next morning.",
        notes: "Chú ý vần «uya» (/wiə/) có âm đệm tròn môi; đối lập với «dậy sớm».",
      },
      {
        id: "a1000003-0000-4000-8000-000000000008",
        frontVi: "nạp lại năng lượng",
        pos: "cụm động từ",
        ipa: "/naːp˧˨ʔ laːj˧˨ʔ naŋ˧˧ lɯəŋ˧˨ʔ/",
        definition: "to recharge one's batteries",
        exampleVi: "Một chuyến đi biển ngắn ngày giúp mình nạp lại năng lượng cho tháng mới.",
        exampleEn: "A short beach trip helps me recharge my batteries for the new month.",
        notes: "Cách nói hiện đại, tự nhiên được người đi làm dùng rất rộng rãi.",
      },
      {
        id: "a1000003-0000-4000-8000-000000000009",
        frontVi: "duy trì thói quen",
        pos: "cụm động từ",
        ipa: "/zwi˧˧ tɕi˨˩ tʰɔj˧˥ kwɛn˧˧/",
        definition: "to maintain a habit",
        exampleVi: "Khó nhất không phải là bắt đầu tập gym mà là duy trì thói quen đó suốt cả năm.",
        exampleEn: "The hardest part isn't starting the gym, it's maintaining that habit all year long.",
        notes: "«Duy trì» là động từ trang nhã hơn «giữ», rất thích hợp cho văn nói trung cấp.",
      },
    ],
  }),

  buildDeck({
    id: "a1000004-0000-4000-8000-000000000000",
    title: "Thời tiết & Khí hậu",
    description: "Từ vựng đặc trưng về khí hậu Bắc – Nam, độ ẩm, giao mùa và thay đổi lịch trình.",
    topicId: "weather",
    color: "#60a5fa",
    cards: [
      {
        id: "a1000004-0000-4000-8000-000000000001",
        frontVi: "oi bức",
        pos: "tính từ",
        ipa: "/ɔj˧˧ ɓɯk˧˥/",
        definition: "sweltering / muggy",
        exampleVi: "Trưa tháng Sáu ở Hà Nội oi bức đến mức bước ra đường là thấy mồ hôi ướt áo.",
        exampleEn: "June noons in Hanoi are so sweltering that stepping outside leaves your shirt drenched in sweat.",
        notes: "Cũng hay đi thành cụm «nóng bức» hoặc «oi ả» (ngột ngạt kéo dài).",
      },
      {
        id: "a1000004-0000-4000-8000-000000000002",
        frontVi: "nồm ẩm",
        pos: "tính từ",
        ipa: "/nom˨˩ əm˧˩˧/",
        definition: "clammy / humid",
        exampleVi: "Mùa nồm ẩm nhà nào ở miền Bắc cũng muốn sắm thêm một chiếc máy hút ẩm.",
        exampleEn: "During the clammy spring season, every household in Northern Vietnam wants a dehumidifier.",
        notes: "Khái niệm khí hậu đặc thù của miền Bắc (tháng 2–4); từ «nồm» mang thanh huyền, «ẩm» mang thanh hỏi.",
      },
      {
        id: "a1000004-0000-4000-8000-000000000003",
        frontVi: "se lạnh",
        pos: "tính từ",
        ipa: "/sɛ˧˧ laɲ˧˨ʔ/",
        definition: "crisp / mildly chilly",
        exampleVi: "Trời thu se lạnh thế này mà đi dạo quanh hồ Tây rồi uống trà nóng thì tuyệt vời.",
        exampleEn: "In crisp autumn weather like this, strolling around West Lake with hot tea is wonderful.",
        notes: "Dùng cho thời tiết đẹp, dễ chịu; nếu lạnh sâu ở miền Bắc sẽ dùng «rét đậm» hoặc «rét buốt».",
      },
      {
        id: "a1000004-0000-4000-8000-000000000004",
        frontVi: "mưa rào bất chợt",
        pos: "cụm danh từ",
        ipa: "/mɯə˧˧ zaːw˨˩ ɓət˧˥ tɕəːt˧˨ʔ/",
        definition: "sudden rain shower",
        exampleVi: "Ở Sài Gòn tháng Tám hay có mưa rào bất chợt nên cốp xe lúc nào cũng phải để sẵn áo mưa.",
        exampleEn: "In August Saigon gets sudden downpours, so you always have to keep a raincoat in your scooter seat.",
        notes: "«Bất chợt» mang nghĩa xảy ra đột ngột không báo trước.",
      },
      {
        id: "a1000004-0000-4000-8000-000000000005",
        frontVi: "giao mùa",
        pos: "danh từ",
        ipa: "/zaːw˧˧ muə˨˩/",
        definition: "seasonal transition",
        exampleVi: "Đang giai đoạn giao mùa nên nhiều người ở công ty bị cảm cúm và đau họng.",
        exampleEn: "Since we're between seasons, many people at the office have caught colds and sore throats.",
        notes: "Hay dùng trong cụm «thời điểm giao mùa» hoặc «ốm do giao mùa».",
      },
      {
        id: "a1000004-0000-4000-8000-000000000006",
        frontVi: "hanh khô",
        pos: "tính từ",
        ipa: "/haɲ˧˧ xo˧˧/",
        definition: "dry / arid",
        exampleVi: "Cuối thu trời bắt đầu hanh khô, nhớ uống nhiều nước và bôi kem dưỡng ẩm nhé.",
        exampleEn: "In late autumn the air turns dry, so remember to drink plenty of water and moisturize.",
        notes: "Cả hai âm đều thanh ngang; trái ngược hoàn toàn với «nồm ẩm».",
      },
      {
        id: "a1000004-0000-4000-8000-000000000007",
        frontVi: "dự báo thời tiết",
        pos: "cụm danh từ",
        ipa: "/zɯ˧˨ʔ ɓaːw˧˥ tʰəːj˨˩ tiət˧˥/",
        definition: "weather forecast",
        exampleVi: "Tôi luôn xem dự báo thời tiết trước khi đặt vé đi du lịch miền Trung.",
        exampleEn: "I always check the weather forecast before booking a trip to Central Vietnam.",
        notes: "Có thể nói tự nhiên: «Xem dự báo thời tiết thấy bảo cuối tuần có áp thấp nhiệt đới».",
      },
      {
        id: "a1000004-0000-4000-8000-000000000008",
        frontVi: "râm mát",
        pos: "tính từ",
        ipa: "/zəm˧˧ maːt˧˥/",
        definition: "overcast and cool / shady",
        exampleVi: "May quá, hôm nay trời râm mát nên chạy giải ngoài trời không bị mất sức nhiều.",
        exampleEn: "Luckily today is overcast and cool, so running the outdoor race isn't too draining.",
        notes: "Trái với «nắng gắt» (blazing hot sun).",
      },
      {
        id: "a1000004-0000-4000-8000-000000000009",
        frontVi: "trở trời",
        pos: "động từ",
        ipa: "/tɕəː˧˩˧ tɕəːj˨˩/",
        definition: "for the weather to turn / shift",
        exampleVi: "Mỗi lần sắp trở trời là đầu gối bác tôi lại hơi nhức mỏi.",
        exampleEn: "Whenever the weather is about to turn, my uncle's knees start aching slightly.",
        notes: "Cụm từ giàu sắc thái bản địa; chú ý thanh hỏi «trở» đi liền thanh huyền «trời».",
      },
    ],
  }),

  buildDeck({
    id: "a1000005-0000-4000-8000-000000000000",
    title: "Cảm xúc & Trạng thái",
    description: "Từ vựng diễn đạt tâm trạng thực tế, áp lực công việc và sự đồng cảm với người xung quanh.",
    topicId: "emotions",
    color: "#f472b6",
    cards: [
      {
        id: "a1000005-0000-4000-8000-000000000001",
        frontVi: "kiệt sức",
        pos: "tính từ",
        ipa: "/kiət˧˨ʔ sɯk˧˥/",
        definition: "exhausted / burned out",
        exampleVi: "Làm liên tục hai tuần không có ngày nghỉ khiến mình gần như kiệt sức.",
        exampleEn: "Working two weeks straight without a day off left me practically burned out.",
        notes: "Mạnh hơn «mệt» rất nhiều; thường dùng khi nói về burnout trong công việc.",
      },
      {
        id: "a1000005-0000-4000-8000-000000000002",
        frontVi: "nhẹ nhõm",
        pos: "tính từ",
        ipa: "/ɲɛ˧˨ʔ ɲɔm˧ˀ˥/",
        definition: "relieved",
        exampleVi: "Nhận được kết quả khám sức khỏe ổn định, cả nhà tôi đều thở phào nhẹ nhõm.",
        exampleEn: "Receiving stable medical checkup results, my whole family breathed a sigh of relief.",
        notes: "Chú ý thanh ngã ở «nhõm» (/ɲɔm˧ˀ˥/) — có độ ngắt nhẹ ở thanh quản rồi vút lên.",
      },
      {
        id: "a1000005-0000-4000-8000-000000000003",
        frontVi: "hào hứng",
        pos: "tính từ",
        ipa: "/haːw˨˩ hɯŋ˧˥/",
        definition: "excited / enthusiastic",
        exampleVi: "Cả nhóm đều rất hào hứng với chuyến công tác kết hợp nghỉ dưỡng ở Đà Nẵng.",
        exampleEn: "The whole team is really excited about the work-and-retreat trip to Da Nang.",
        notes: "Thường đi với giới từ «với»: «hào hứng với kế hoạch / dự án mới».",
      },
      {
        id: "a1000005-0000-4000-8000-000000000004",
        frontVi: "bức bối",
        pos: "tính từ",
        ipa: "/ɓɯk˧˥ ɓoj˧˥/",
        definition: "stifled / frustrated",
        exampleVi: "Ngồi trong phòng họp suốt bốn tiếng không ra kết luận khiến ai cũng bức bối.",
        exampleEn: "Sitting in a meeting room for four hours with no decision left everyone frustrated.",
        notes: "Cả hai tiếng mang thanh sắc — âm sắc căng, phù hợp với cảm giác khó chịu.",
      },
      {
        id: "a1000005-0000-4000-8000-000000000005",
        frontVi: "đồng cảm",
        pos: "động từ",
        ipa: "/ɗəwŋ͡m˨˩ kaːm˧˩˧/",
        definition: "to empathize",
        exampleVi: "Cảm ơn cậu đã lắng nghe, có người đồng cảm khiến mình thấy đỡ nặng lòng hơn nhiều.",
        exampleEn: "Thanks for listening — having someone who empathizes makes me feel much less weighed down.",
        notes: "«Đồng cảm» khác với «thương hại» (pity); luôn mang sắc thái tôn trọng và ấm áp.",
      },
      {
        id: "a1000005-0000-4000-8000-000000000006",
        frontVi: "an ủi",
        pos: "động từ",
        ipa: "/aːn˧˧ uj˧˩˧/",
        definition: "to comfort / console",
        exampleVi: "Lúc dự án không được duyệt, sếp đã gọi riêng ra an ủi và động viên cả nhóm.",
        exampleEn: "When the project wasn't approved, our manager pulled the team aside to comfort and encourage us.",
        notes: "Thường đi thành cặp «an ủi và động viên».",
      },
      {
        id: "a1000005-0000-4000-8000-000000000007",
        frontVi: "chạnh lòng",
        pos: "động từ",
        ipa: "/tɕaɲ˧˨ʔ lɔŋ͡m˨˩/",
        definition: "to feel wistful / a pang of sadness",
        exampleVi: "Tết năm đầu tiên ở nước ngoài, nhìn ảnh gia đình sum họp mình hơi chạnh lòng.",
        exampleEn: "During my first Tet abroad, seeing photos of the family gathering gave me a pang of homesickness.",
        notes: "Một từ cảm xúc rất tinh tế của tiếng Việt, không nặng nề như «tuyệt vọng» mà nhẹ và sâu lắng.",
      },
      {
        id: "a1000005-0000-4000-8000-000000000008",
        frontVi: "bình tĩnh",
        pos: "tính từ",
        ipa: "/ɓɪŋ˨˩ tɪŋ˧ˀ˥/",
        definition: "calm / composed",
        exampleVi: "Dù khách hàng phàn nàn khá gay gắt, cô ấy vẫn giữ thái độ rất bình tĩnh để xử lý.",
        exampleEn: "Even though the client complained harshly, she stayed very composed to handle it.",
        notes: "Phân biệt thanh ngã ở «tĩnh» (/tɪŋ˧ˀ˥/) với «tỉnh» (awake) và «tình» (affection).",
      },
      {
        id: "a1000005-0000-4000-8000-000000000009",
        frontVi: "áp lực",
        pos: "danh từ",
        ipa: "/aːp˧˥ lɯk˧˨ʔ/",
        definition: "pressure / stress",
        exampleVi: "Đôi khi một chút áp lực tích cực lại giúp mình làm việc tập trung và kỷ luật hơn.",
        exampleEn: "Sometimes a little positive pressure actually helps me work with more focus and discipline.",
        notes: "Vừa dùng như danh từ («chịu áp lực») vừa dùng như tính từ («dạo này hơi áp lực»).",
      },
    ],
  }),

  buildDeck({
    id: "a1000006-0000-4000-8000-000000000000",
    title: "Quan điểm cơ bản",
    description: "Từ vựng và từ nối giúp trình bày ý kiến mạch lạc, đồng tình và phản biện lịch sự.",
    topicId: "opinions",
    color: "#a78bfa",
    cards: [
      {
        id: "a1000006-0000-4000-8000-000000000001",
        frontVi: "quan điểm",
        pos: "danh từ",
        ipa: "/kwaːn˧˧ ɗiəm˧˩˧/",
        definition: "viewpoint / opinion",
        exampleVi: "Trong cuộc thảo luận, mỗi thế hệ thường có quan điểm khác nhau về sự ổn định nghề nghiệp.",
        exampleEn: "In discussions, each generation often holds a different viewpoint on career stability.",
        notes: "Collocation chuẩn: «bày tỏ quan điểm», «giữ vững quan điểm», «tôn trọng quan điểm của nhau».",
      },
      {
        id: "a1000006-0000-4000-8000-000000000002",
        frontVi: "làm việc từ xa",
        pos: "cụm động từ",
        ipa: "/laːm˨˩ viək˧˨ʔ tɯ˨˩ saː˧˧/",
        definition: "remote work",
        exampleVi: "Làm việc từ xa giúp tôi tiết kiệm gần hai tiếng di chuyển mỗi ngày.",
        exampleEn: "Working remotely saves me nearly two hours of commuting every day.",
        notes: "Cũng hay đi cặp với «làm việc kết hợp» (hybrid work) và «làm việc tại văn phòng».",
      },
      {
        id: "a1000006-0000-4000-8000-000000000003",
        frontVi: "tuy nhiên",
        pos: "liên từ",
        ipa: "/twi˧˧ ɲiən˧˧/",
        definition: "however / nevertheless",
        exampleVi: "Chi phí sống ở quê thấp hơn nhiều; tuy nhiên, cơ hội nghề nghiệp chuyên sâu lại ít hơn.",
        exampleEn: "The cost of living in the countryside is much lower; however, specialized career opportunities are fewer.",
        notes: "Trang trọng và mạch lạc hơn «nhưng mà», rất ăn điểm khi trình bày ý kiến ở trình độ B1.",
      },
      {
        id: "a1000006-0000-4000-8000-000000000004",
        frontVi: "mặt khác",
        pos: "cụm từ nối",
        ipa: "/mat˧˨ʔ xaːk˧˥/",
        definition: "on the other hand",
        exampleVi: "Mạng xã hội giúp kết nối nhanh chóng; mặt khác, nó cũng dễ làm ta mất tập trung.",
        exampleEn: "Social media enables quick connection; on the other hand, it can easily distract us.",
        notes: "Thường ghép cặp cùng «Một mặt ..., mặt khác ...».",
      },
      {
        id: "a1000006-0000-4000-8000-000000000005",
        frontVi: "đồng tình",
        pos: "động từ",
        ipa: "/ɗəwŋ͡m˨˩ tɪŋ˨˩/",
        definition: "to agree / concur",
        exampleVi: "Tôi hoàn toàn đồng tình với đề xuất rút ngắn các cuộc họp định kỳ xuống ba mươi phút.",
        exampleEn: "I fully agree with the proposal to shorten recurring meetings to thirty minutes.",
        notes: "Mềm mại và lịch sự hơn «đồng ý» trong bối cảnh tranh luận ý kiến.",
      },
      {
        id: "a1000006-0000-4000-8000-000000000006",
        frontVi: "bất cập",
        pos: "danh từ",
        ipa: "/ɓət˧˥ kəp˧˨ʔ/",
        definition: "drawback / shortcoming",
        exampleVi: "Quy định mới nhìn chung khá tốt nhưng vẫn còn vài bất cập cần điều chỉnh thêm.",
        exampleEn: "The new policy is generally good, though it still has a few shortcomings that need adjustment.",
        notes: "Từ rất tự nhiên trong báo chí và thảo luận công việc tại Việt Nam.",
      },
      {
        id: "a1000006-0000-4000-8000-000000000007",
        frontVi: "thuyết phục",
        pos: "tính từ",
        ipa: "/tʰwiət˧˥ fuk͡p˧˨ʔ/",
        definition: "convincing / persuasive",
        exampleVi: "Lập luận của chị ấy kèm theo số liệu cụ thể nên nghe rất thuyết phục.",
        exampleEn: "Her argument came with concrete figures, so it sounded very convincing.",
        notes: "Vừa là tính từ («rất thuyết phục») vừa là động từ («thuyết phục khách hàng»).",
      },
      {
        id: "a1000006-0000-4000-8000-000000000008",
        frontVi: "cân nhắc",
        pos: "động từ",
        ipa: "/kən˧˧ ɲak˧˥/",
        definition: "to consider / weigh carefully",
        exampleVi: "Trước khi nhận lời chuyển công tác ra nước ngoài, tôi cần cân nhắc thêm về chuyện gia đình.",
        exampleEn: "Before accepting an overseas transfer, I need to carefully weigh family considerations.",
        notes: "Chú ý thanh ngang «cân» và thanh sắc «nhắc»; hay dùng «đáng để cân nhắc» (worth considering).",
      },
      {
        id: "a1000006-0000-4000-8000-000000000009",
        frontVi: "hiệu quả",
        pos: "tính từ",
        ipa: "/hiəw˧˨ʔ kwaː˧˩˧/",
        definition: "effective / efficient",
        exampleVi: "Làm việc ít giờ hơn nhưng tập trung sâu thường hiệu quả hơn là ngồi máy tính cả ngày.",
        exampleEn: "Working fewer hours with deep focus is often more effective than sitting at a computer all day.",
        notes: "Cũng dùng làm danh từ trong cụm «mang lại hiệu quả cao».",
      },
    ],
  }),
];

/**
 * Exact legacy Vietnamese definitions seeded in earlier versions of STARTER_DECKS.
 * Used to upgrade previously seeded cloud/local default cards to English back faces
 * without altering custom user edits or teacher-assigned PDF decks.
 */
const LEGACY_STARTER_DEFINITION_PAIRS = [
  ["chuyên ngành", "Lĩnh vực học tập hoặc chuyên môn chính của một người (major / field of specialization)"],
  ["quê gốc", "Nơi xuất thân gốc gác của gia đình dù hiện tại sống ở thành phố khác (ancestral hometown)"],
  ["hướng nội", "Thiên về đời sống nội tâm, thích không gian yên tĩnh hơn chốn đông người (introverted)"],
  ["hòa đồng", "Dễ gần, thân thiện và nhanh chóng hòa nhập với mọi người xung quanh (sociable / easygoing)"],
  ["tự lập", "Tự chủ trong sinh hoạt, tài chính và quyết định mà không phụ thuộc gia đình (independent / self-reliant)"],
  ["chuyển việc", "Rời công việc hiện tại để sang một công ty hoặc vai trò mới (to switch jobs)"],
  ["sở trường", "Điểm mạnh nổi bật hoặc kỹ năng mình làm tốt nhất (strength / forte)"],
  ["cân bằng cuộc sống", "Phân bổ hợp lý thời gian giữa công việc, sức khỏe và niềm vui cá nhân (work-life balance)"],
  ["mục tiêu dài hạn", "Đích đến lớn cần nhiều năm nỗ lực mới đạt được (long-term goal)"],
  ["đậm đà", "Có hương vị hài hòa, tròn vị và rõ nét gia vị (rich / flavorful)"],
  ["thanh đạm", "Nhẹ nhàng, ít dầu mỡ và ít gia vị nồng, tạo cảm giác dễ chịu khi ăn (light / delicate)"],
  ["ngấy", "Cảm giác nhanh chán vì món ăn có quá nhiều dầu mỡ, béo hoặc ngọt (greasy / overly rich / cloying)"],
  ["nêm nếm", "Cho gia vị (muối, nước mắm, tiêu, đường) và nếm thử cho vừa miệng khi nấu (to season to taste)"],
  ["quán vỉa hè", "Hàng ăn hoặc quán nước bình dân bày bàn ghế ngay trên lề đường (street-side eatery / stall)"],
  ["dị ứng thực phẩm", "Phản ứng bất lợi của cơ thể khi ăn phải một loại nguyên liệu nhất định (food allergy)"],
  ["ăn chay", "Chế độ ăn kiêng thịt cá, chỉ dùng thực phẩm có nguồn gốc thực vật (to eat vegetarian)"],
  ["cà phê phin", "Cà phê pha chậm nhỏ giọt qua bộ lọc kim loại truyền thống của Việt Nam (Vietnamese drip coffee)"],
  ["hợp khẩu vị", "Vừa miệng, đúng với sở thích ăn uống của một người (to suit one's palate / taste)"],
  ["giờ cao điểm", "Khung giờ đông đúc nhất trong ngày khi mọi người đi làm hoặc tan tầm (rush hour / peak hours)"],
  ["tắc đường", "Tình trạng xe cộ ùn ứ dày đặc, di chuyển rất chậm hoặc đứng yên (traffic jam — Northern preference)"],
  ["tranh thủ", "Tận dụng khéo léo khoảng thời gian ngắn hoặc cơ hội sẵn có để làm việc gì (to seize time / squeeze in)"],
  ["lịch trình dày đặc", "Thời gian biểu kín mít nhiều cuộc họp, việc làm nối tiếp nhau (packed schedule)"],
  ["tan làm", "Kết thúc ca làm việc trong ngày để rời công sở (to get off work)"],
  ["tăng ca", "Làm việc thêm ngoài khung giờ hành chính quy định (to work overtime)"],
  ["thức khuya", "Đi ngủ muộn hơn bình thường, thường sau nửa đêm (to stay up late)"],
  ["nạp lại năng lượng", "Nghỉ ngơi, thư giãn để hồi phục thể chất và tinh thần (to recharge one's batteries)"],
  ["duy trì thói quen", "Giữ đều đặn một hành động tốt lặp lại hằng ngày hoặc hằng tuần (to maintain a habit)"],
  ["oi bức", "Nóng nực, ngột ngạt và ít gió, thường trước cơn mưa lớn hoặc giữa mùa hè (sweltering / muggy)"],
  ["nồm ẩm", "Độ ẩm không khí cực cao khiến sàn nhà và tường đọng hơi nước, đặc trưng miền Bắc đầu xuân (clammy / humid)"],
  ["se lạnh", "Lạnh dịu nhẹ, thoáng mát và dễ chịu chứ không rét buốt (crisp / mildly chilly)"],
  ["mưa rào bất chợt", "Cơn mưa đổ xuống nhanh, hạt to nhưng thường tạnh khá sớm (sudden rain shower)"],
  ["giao mùa", "Khoảng thời gian chuyển tiếp giữa hai mùa với thời tiết thay đổi thất thường (seasonal transition)"],
  ["hanh khô", "Độ ẩm rất thấp, không khí khô ráo khiến da và môi dễ nứt nẻ (dry / arid — especially cool dry weather)"],
  ["dự báo thời tiết", "Thông tin dự đoán nhiệt độ, mưa nắng trong những ngày sắp tới (weather forecast)"],
  ["râm mát", "Có mây che bớt nắng, không khí dịu nhẹ và dễ chịu (overcast and cool / shady)"],
  ["trở trời", "Thời tiết đột ngột thay đổi nhiệt độ hoặc sắp có mưa gió (for the weather to turn / shift)"],
  ["kiệt sức", "Mệt mỏi đến mức cạn sạch năng lượng cả về thể chất lẫn tinh thần (exhausted / burned out)"],
  ["nhẹ nhõm", "Cảm giác thư thái khi vừa trút bỏ xong nỗi lo hoặc áp lực lớn (relieved)"],
  ["hào hứng", "Phấn khởi, mong đợi và đầy năng lượng trước một trải nghiệm sắp tới (excited / enthusiastic)"],
  ["bức bối", "Khó chịu, tù túng trong lòng vì bị dồn nén hoặc không gian bí bách (stifled / frustrated / pent-up)"],
  ["đồng cảm", "Thấu hiểu và chia sẻ được cảm xúc, hoàn cảnh của người khác (to empathize)"],
  ["an ủi", "Dùng lời nói hoặc hành động dịu dàng để vỗ về người đang buồn hay thất vọng (to comfort / console)"],
  ["chạnh lòng", "Chợt thấy buồn man mác, tủi thân khi gặp chuyện gợi nhớ kỷ niệm hay khi ở xa nhà (to feel a pang of sadness / wistful)"],
  ["bình tĩnh", "Giữ được sự điềm đạm, sáng suốt và không nóng nảy khi xảy ra sự cố (calm / composed)"],
  ["áp lực", "Sức ép về tâm lý, thời gian hoặc kỳ vọng khiến một người cảm thấy căng thẳng (pressure / stress)"],
  ["quan điểm", "Cách nhìn nhận, đánh giá của cá nhân về một vấn đề xã hội hay công việc (viewpoint / opinion)"],
  ["làm việc từ xa", "Hoàn thành công việc tại nhà hoặc không gian tự chọn thay vì đến văn phòng mỗi ngày (remote work)"],
  ["tuy nhiên", "Từ nối diễn tả ý tương phản hoặc bổ sung góc nhìn đối lập một cách trang nhã (however / nevertheless)"],
  ["mặt khác", "Dùng để giới thiệu khía cạnh thứ hai khi phân tích ưu và nhược điểm của một vấn đề (on the other hand)"],
  ["đồng tình", "Tán thành, chia sẻ cùng quan điểm với lời nhận xét của người khác (to agree / concur)"],
  ["bất cập", "Điểm hạn chế, thiếu hợp lý hoặc chưa theo kịp thực tế của một chính sách hay giải pháp (drawback / shortcoming)"],
  ["thuyết phục", "Có lý lẽ sắc bén và bằng chứng rõ ràng khiến người nghe tin theo (convincing / persuasive)"],
  ["cân nhắc", "Suy nghĩ kỹ lưỡng nhiều yếu tố trước khi đưa ra quyết định (to consider / weigh carefully)"],
  ["hiệu quả", "Đạt được kết quả tốt đúng mục tiêu mà không lãng phí công sức hay thời gian (effective / efficient)"],
];

const STARTER_ENGLISH_BY_FRONT = new Map();
for (const deck of STARTER_DECKS) {
  for (const card of deck.cards) {
    STARTER_ENGLISH_BY_FRONT.set(normalizeStarterKey(card.frontVi), card.definition);
  }
}

const LEGACY_STARTER_UPGRADE_MAP = new Map();
for (const [frontVi, legacyDef] of LEGACY_STARTER_DEFINITION_PAIRS) {
  const frontKey = normalizeStarterKey(frontVi);
  const englishDef = STARTER_ENGLISH_BY_FRONT.get(frontKey);
  if (englishDef) {
    LEGACY_STARTER_UPGRADE_MAP.set(frontKey, {
      legacyNormalized: normalizeStarterKey(legacyDef),
      englishDefinition: englishDef,
    });
  }
}

/**
 * Upgrade a single legacy starter flashcard from its old Vietnamese paragraph definition
 * to the English back-face translation. Leaves any customized card untouched.
 * @template {Record<string, any>} T
 * @param {T} card
 * @returns {T}
 */
export function upgradeLegacyStarterCard(card) {
  if (!card || typeof card !== "object") return card;
  const entry = LEGACY_STARTER_UPGRADE_MAP.get(normalizeStarterKey(card.frontVi));
  if (!entry) return card;
  if (normalizeStarterKey(card.definition) !== entry.legacyNormalized) return card;
  return {
    ...card,
    definition: entry.englishDefinition,
  };
}

/**
 * Non-destructively upgrade previously seeded default starter decks (local/D1/Supabase)
 * so existing accounts see Vietnamese front -> English back without touching custom or teacher decks.
 * @template {Record<string, any>} T
 * @param {T[]} decks
 * @returns {T[]}
 */
export function upgradeLegacyStarterDecks(decks) {
  if (!Array.isArray(decks)) return decks;
  let anyDeckChanged = false;
  const nextDecks = decks.map((deck) => {
    if (!deck || !deck.isDefault || !Array.isArray(deck.cards)) return deck;
    let deckCardsChanged = false;
    const nextCards = deck.cards.map((card) => {
      const upgraded = upgradeLegacyStarterCard(card);
      if (upgraded !== card) deckCardsChanged = true;
      return upgraded;
    });
    if (!deckCardsChanged) return deck;
    anyDeckChanged = true;
    return {
      ...deck,
      cards: nextCards,
    };
  });
  return anyDeckChanged ? nextDecks : decks;
}
