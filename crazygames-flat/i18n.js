/**
 * i18n.js
 * Bilingual localization (Arabic RTL default + English LTR) for Osta Koshary!
 * Persists language selection in localStorage and updates DOM + Canvas text.
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.I18n = (function () {
  const STORAGE_KEY = "ostaKosharyLang";

  const STRINGS = {
    ar: {
      pageTitle: "أسطى كشري! — محاكي عربة الكشري",
      brandBadge: "شارع القاهرة",
      brandTitle: "أسطى كشري!",
      langToggleBtn: "English",
      soundOn: "الصوت: يعمل",
      soundOff: "الصوت: صامت",
      pauseBtn: "إيقاف مؤقت",
      hudChip: "اليوم {day} • الهدف: {cash}/{goal} ج.م",
      sidePanelBtn: "التطويرات",
      sidePanelTitle: "تطويرات ومساعدين",
      sidePanelClose: "إغلاق",
      chooseDeviceLabel: "اختر وضع الجهاز:",
      deviceLaptop: "💻 لابتوب",
      deviceTablet: "📱 آيباد",
      deviceMobile: "📲 موبايل",
      fullscreenEnter: "⛶ ملء الشاشة",
      fullscreenExit: "⛶ تصغير",
      continueBtn: "متابعة (اليوم {day})",
      resetBtn: "إعادة ضبط التقدم",
      resetConfirmBtn: "تأكيد المسح؟",
      resetDone: "تم مسح التقدم!",
      autoSavedBadge: "حفظ تلقائي ✓",
      quickNextDayBtn: "اليوم التالي ←",

      // Start overlay
      startTag: "لعبة مطعم شارع",
      startTitle: "أسطى كشري!",
      startDesc:
        "قف خلف أشهر عربة كشري في القاهرة! اغرف الأرز والعدس والمكرونة والحمص، واسكب الصلصة والدقة، وأضف الشطة والتقلية المقرمشة!",
      how1Title: "1. اسحب طبقاً",
      how1Desc: "اضغط على رصة الأطباق الفارغة أو اسحب طبقاً لمكان التحضير.",
      how2Title: "2. جهّز الطلب",
      how2Desc: "اضغط على القدور على العربة لتطابق طلب الزبون في الفقاعة!",
      how3Title: "3. قدّم بسرعة!",
      how3Desc: "اضغط على الزبون (أو اسحب الطبق إليه) لكسب النقود والبقشيش.",
      how4Title: "4. طوّر عربتك",
      how4Desc: "حقق الهدف اليومي لفتح الصب السريع ومكان تحضير إضافي.",
      startBtn: "افتح العربة!",

      // Pause overlay
      pauseTag: "استراحة شاي",
      pauseTitle: "الوردية متوقفة",
      pauseDesc: "لا تدع الصلصة تبرد — الزبائن الجائعون في انتظارك!",
      resumeBtn: "استئناف العمل",
      restartPauseBtn: "إعادة التشغيل",

      // Day complete / shift summary overlay (endless shop — no game over!)
      dayTag: "نهاية الوردية!",
      dayTitle: "انتهى اليوم {day}!",
      daySubtitleMet: "رائع! حققت هدف اليوم ({goal} ج.م) وحصلت على مكافأة +25 ج.م!",
      daySubtitleKeepGoing: "شغل جميل! جمعت {cash} ج.م — واصل التطوير لليوم القادم!",
      dayEarnedLabel: "أرباح اليوم",
      dayBowlsLabel: "أطباق مقدمة",
      dayWalletLabel: "المحفظة",
      openShopBtn: "متجر التطويرات",

      // Shop overlay
      shopTag: "تطويرات العربة",
      shopTitle: "متجر تطويرات الكشري",
      shopWalletPrefix: "المحفظة:",
      nextDayBtn: "ابدأ اليوم التالي ←",
      buyBtn: "شراء • {cost} ج.م",
      maxedBtn: "مكتمل",
      levelLabel: "المستوى {level} / {max}",

      // HUD & Combo (No lives / No game over)
      comboLabel: "كومبو ×{n}",
      goalMetBadge: "تم الهدف! ✓",
      mistakeNotice: "راح الكومبو!",
      mistakeFee: "-{fee} ج.م",

      // Co-op & Friends Menus
      coopMenuBtn: "🤝 العب مع أصدقائك",
      coopTopBtn: "🤝 الأصدقاء",
      coopTag: "قائمة الأصدقاء والتعاوني",
      coopTitle: "العب مع أصدقائك",
      coopDesc: "استضف عربة، أو انضم لصديق، أو ادخل فوراً من قائمة أصدقائك المحفوظين.",
      coopTabHub: "الأصدقاء",
      coopTabHost: "استضافة",
      coopTabJoin: "انضمام",
      coopTabRoster: "الفريق",
      coopNicknameLabel: "اسمك في العربة:",
      coopNicknamePlaceholder: "مثلاً: أسطى كريم",
      coopStationLabel: "دورك المفضل:",
      stationPrep: "🍲 تجهيز الأطباق",
      stationServe: "💰 تقديم وكاشير",
      stationAll: "⭐ الكل معاً",
      coopHostBtn: "استضافة عربة جديدة",
      coopHostDesc: "أنشئ غرفة وشارك الكود أو رابط الدعوة مع صديقك لتعملا معاً مباشرة.",
      coopNewCodeBtn: "توليد كود جديد",
      coopGoJoinBtn: "انضمام لعربة صديق",
      coopSavedFriendsTitle: "الأصدقاء المحفوظون",
      coopNoSavedFriends: "لا يوجد أصدقاء محفوظون بعد — احفظ صديقاً من قائمة الانضمام!",
      coopFriendNamePlaceholder: "اسم الصديق",
      coopSaveFriendBtn: "حفظ الصديق",
      coopFriendCodeRequired: "أدخل كود غرفة صديقك (4–10 حروف/أرقام) أو الصق رابط الدعوة أولاً.",
      coopFriendAdded: "✓ تم حفظ الصديق في القائمة!",
      coopAddFriendBtn: "إضافة",
      coopRenameFriend: "تعديل الاسم",
      coopFavoriteToggle: "مفضلة",
      coopRemoveFriend: "حذف",
      coopQuickJoin: "دخول",
      coopJoinTitle: "أدخل كود الغرفة أو الصق رابط الدعوة:",
      coopCodePlaceholder: "كود الغرفة أو رابط ?room=...",
      coopJoinBtn: "انضمام للعربة",
      coopRoomLabel: "كود الغرفة:",
      coopCopyLink: "نسخ رابط الدعوة",
      coopCopyCode: "نسخ الكود",
      coopCopied: "تم النسخ ✓",
      coopStartGame: "ابدأ الوردية معاً!",
      coopResumeShift: "متابعة اللعب",
      coopLeaveBtn: "مغادرة الغرفة",
      coopReconnectBtn: "إعادة الاتصال",
      coopBackBtn: "إغلاق",
      coopRosterTitle: "الفريق المتصل وحالة المزامنة",
      coopSyncLive: "مزامنة مباشرة ✓ • اليوم {day} • {wallet} ج.م",
      coopSyncWaiting: "في انتظار انضمام زميلك...",
      coopRoleHost: "المضيف",
      coopRoleGuest: "ضيف",
      coopDefaultHostName: "المضيف",
      coopDefaultGuestName: "صديقك",
      coopPartnerAction: "🤝 شريكك: {msg}",
      carts: {
        stripLabel: "العربية النشطة:",
        manageBtn: "🚐 عربياتي / عربية جديدة",
        title: "إدارة عربيات الكشري",
        tag: "ملفات الحفظ والعربيات",
        desc: "ابدأ عربية جديدة من الصفر في أي وقت مع الاحتفاظ بتقدم عربياتك القديمة! التعاوني مع أصدقائك محفوظ لوحده.",
        namePlaceholder: "اسم العربية الجديدة (اختياري)",
        createBtn: "➕ عربية جديدة (اليوم 1)",
        defaultName: "عربية #{n}",
        meta: "اليوم {day} • {wallet} ج.م",
        activeBadge: "نشطة ✓",
        selectBtn: "اختيار",
        deleteBtn: "حذف",
        closeBtn: "إغلاق",
        coopNewBtn: "عربية تعاوني جديدة (اليوم 1)",
        modeSolo: "👤 لوحدك",
        modeCoop: "🤝 مع أصدقاء",
        coopPlayBtn: "استضافة",
        addPartnerBtn: "➕ إضافة كصديق",
        partnerAddedBadge: "✓ في الأصدقاء",
      },
      coopStatus: {
        off: "فردي",
        connecting: "جاري الاتصال...",
        waiting: "في انتظار صديقك...",
        connected: "متصل مع صديقك ✓",
        reconnecting: "جاري إعادة الاتصال...",
        disconnected: "انقطع الاتصال",
        error: "تعذر الاتصال",
      },
      coopErrors: {
        peerjs_missing: "مكتبة PeerJS غير محملة (تأكد من الاتصال بالإنترنت).",
        invalid_code: "أدخل كود غرفة صحيح (4 إلى 10 أحرف).",
        room_not_found: "لم يتم العثور على الغرفة — تأكد من الكود أو أن المضيف فتح الغرفة.",
        connection_timeout: "انتهت مهلة الاتصال — تأكد من أن صديقك أونلاين واضغط إعادة الاتصال.",
        signaling_timeout: "تعذر الوصول لخادم الإشارة، حاول مجدداً.",
        ice_failed: "فشل اتصال WebRTC بسبب قيود الشبكة/NAT — جرب شبكة أخرى أو إعادة الاتصال.",
        network: "حدث خطأ في الشبكة، حاول مجدداً.",
      },

      // Footer controls
      ctrlBowl: "<strong>اضغط/اسحب الطبق</strong> ← مكان التحضير",
      ctrlPots: "<strong>اضغط القدور</strong> ← إضافة المكونات",
      ctrlServe: "<strong>اضغط الزبون</strong> ← تقديم الطلب",
      ctrlTrash: "<strong>اضغط السلة</strong> ← التخلص من الخطأ",
      ctrlKeys: "<strong>أرقام 1–7</strong> للمكونات • <strong>مسافة</strong> لطبق",

      // Canvas labels & HUD
      currency: "ج.م",
      hudTime: "الوقت: {secs}ث",
      hudCash: "اليوم: {cash} / {goal} ج.م",
      hudWallet: "الرصيد: {wallet} ج.م",
      bowlsLabel: "أطباق [مسافة]",
      trashLabel: "سلة",
      refillLabel: "املأ!",
      activeMat: "الطبق النشط",
      matLabel: "مكان {n}",
      placeBowl: "ضع طبقاً",
      grabBowlFirst: "اختر طبقاً أولاً!",
      alreadyAdded: "مضاف بالفعل!",
      refilled: "تمت التعبئة!",
      dumped: "في السلة!",
      bowlEmpty: "الطبق فارغ!",
      stockEmpty: "نفذ المخزون! اطلب من الهاتف",
      outOfStockShort: "نفذ!",
      lowStockShort: "قليل",

      // Supply Phone UI
      supply: {
        btnLabel: "الهاتف",
        title: "هاتف الموردين",
        subtitle: "اطلب المكونات والحلويات الناقصة قبل نفادها!",
        closeBtn: "إغلاق",
        tabItems: "المخزون",
        tabBundles: "الباقات",
        lowOnlyBadge: "{n} ناقص",
        allStocked: "كل المكونات متوفرة ✓",
        inStock: "متوفر",
        lowStock: "مخزون منخفض",
        outOfStock: "نفذ!",
        autoInf: "تلقائي ∞",
        orderBtn: "طلب +{qty} • {cost} ج.م",
        fullStockBtn: "ممتلئ",
        bundleBtn: "طلب الباقة • {cost} ج.م",
        noFunds: "الرصيد لا يكفي",
        deliveriesTitle: "شحنات في الطريق",
        etaLabel: "الوصول خلال {secs}ث",
        deliverySpeedInfo: "سرعة التوصيل: {secs}ث",
        deliveredToast: "📦 وصلت الشحنة!",
        bundleReady: "ممتلئ حالياً",
        needsDessertUnlock: "افتح حلى أولاً",
        emergencyTitle: "🆘 توريد طوارئ مجاني",
        emergencyDesc: "نفد المخزون الأساسي والرصيد منخفض — احصل على +4 أرز ومكرونة وصلصة مجاناً.",
        emergencyBtn: "طلب مجاني",
        bundles: {
          baseBundle: {
            name: "باقة الأساسيات",
            desc: "تعبئة الأرز والمكرونة والحمص للحد الأقصى.",
          },
          sauceBundle: {
            name: "باقة الصلصة والإضافات",
            desc: "تعبئة الصلصة والدقة والشطة والتقلية.",
          },
          dessertBundle: {
            name: "باقة الحلويات",
            desc: "تعبئة جميع الحلويات المفتوحة.",
          },
          fullBundle: {
            name: "الباقة الشاملة",
            desc: "تعبئة كاملة لجميع المكونات والحلويات المفتوحة!",
          },
        },
      },

      // Customer pacing indicators
      pacing: {
        calm: "🌿 هادئ",
        warming: "🔥 إقبال متوسط",
        rush: "⚡ وقت الذروة!",
        breather: "☕ استراحة سريعة",
        closing: "🌙 قرب الإغلاق",
        restockWait: "📦 انتظر التوريد",
      },

      // Dynamic Cairo Street Events
      streetEvents: {
        matchOver: {
          title: "⚽ الماتش خلص!",
          desc: "طوفان زبائن • بقشيش ×2!",
        },
        powerOut: {
          title: "🕯️ قطع نور!",
          desc: "لمبة جاز دافية • صبر أطول!",
        },
        baladeya: {
          title: "🚨 البلدية معدية!",
          desc: "قدّم طلباً سريعاً لتفادي الغرامة!",
          cleared: "عدّت على خير! +20 ج.م",
          fined: "غرامة بلدية -{fee} ج.م",
        },
        healthCheck: {
          title: "📸 تفتيش وفود بلوجر!",
          desc: "خدمة مثالية = سمعة ومكافأة!",
          cleared: "تقييم ممتاز! +30 ج.م",
        },
        rivalCart: {
          title: "🚚 عربية منافسة في الشارع!",
          desc: "قدّم 3 أطباق بسرعة واكسب +80 ج.م!",
          cleared: "كسحت المنافس! +80 ج.م",
        },
        eatingContest: {
          title: "🏆 مسابقة وحش الأكل!",
          desc: "قدّم 3 أطباق قبل الوقت لجايزة +150 ج.م!",
          cleared: "بطل المسابقة! +150 ج.م",
        },
      },

      gameplayPlus: {
        specialToday: "⭐ طبق اليوم (+35%): {item}",
        feverMode: "🔥 وضع الحماس! ×2 أرباح",
        criticReveal: "🕵️ ناقد غذائي متنكر! +60 ج.م",
        sizeL: "كبير L",
        sizeXL: "مخصوص XL",
        tourist: "🌍 سائح",
        regular: "❤️ دائم",
        takeaway: "🥡 سفري",
        tipJarReady: "🫙 فكة البركة! +40 ج.م",
        tipJarLabel: "بقشيش",
        quickBaseBtn: "⚡ قاعدة [Q]",
        teaBoyOffer: "☕ شاي بـ 10 ج.م؟",
        teaBoostActive: "☕ نشاط الشاي! +30% سرعة",
        catPet: "🐈 بركة القطة! +صبر",
        cartBreak: "🔧 صلح العطل!",
        cartFixed: "🔧 اتصلحت! +25 ج.م",
        perfectShift: "✨ شفت مثالي! +100 ج.م",
        wheelBtn: "🎡 لف عجلة الحظ!",
        wheelCash: "💵 ربحت +75 ج.م كاش!",
        wheelBlessing: "🤲 بقشيش ×2 اليوم الجاي!",
        wheelRestock: "📦 شحنة مجانية لكل الحلل!",
        wheelRating: "⭐ سمعة المحل زادت +0.3★!",
        cartNameLabel: "اسم عربيتك بالنيون:",
        cartNamePlaceholder: "مثلاً: كشري البرنس",
        cateringTitle: "🍱 أوردر عزومة!",
      },

      districts: {
        sayeda: "السيدة زينب",
        downtown: "وسط البلد",
        zamalek: "الزمالك",
        hussein: "الحسين",
      },

      // Shop Evolution Tiers
      shopTiers: {
        t1: "🛒 عربية شارع",
        t2: "🏪 كشك نيون",
        t3: "🏛️ إمبراطورية وسط البلد",
        evolvedToast: "🎉 تطوّر المحل إلى: {name}!",
      },

      // VIP & Special Customer Archetypes
      vip: {
        teacher: "مُدرّس",
        blogger: "فود بلوجر ★",
        kindYouth: "شاب جدع",
        kindBoost: "دعوة حلوة! +صبر",
        bloggerBoost: "مراجعة 5 نجوم! ★",
      },

      // Crazy Rush Mode
      rushMode: {
        btn: "⚡ تحدي 3 دقائق",
        badge: "تحدي المجنونة",
        title: "انتهى التحدي!",
        bestLabel: "أعلى سكور: {score} ج.م",
        strikesLabel: "أخطاء: {n}/{max}",
        subtitleWin: "وحش! صمدت 3 دقائق وحققت {cash} ج.م!",
        subtitleLose: "خلصت الفرص! حققت {cash} ج.م — جرّب تاني!",
        retryBtn: "العب تاني ⚡",
        backMenuBtn: "القائمة الرئيسية",
      },

      // Optional Rewarded Ads & Banner
      ads: {
        adBadge: "إعلان",
        bannerMockTitle: "إعلان تجريبي — أسطى كشري!",
        bannerMockSub: "مكان بانر خفيف خارج منطقة اللعب",
        bannerCloseAria: "إخفاء الإعلان",
        heartPromptTag: "فرصة إنقاذ ❤️",
        heartPromptTitle: "خسرت قلباً في التحدي!",
        heartPromptDesc: "يمكنك مشاهدة إعلان اختياري لاستعادة قلب واحد أو المتابعة بدونه.",
        heartPromptDescFatal: "كان هذا آخر قلب لديك! شاهد إعلاناً اختيارياً لاستعادة قلب والاستمرار، أو أنهِ التحدي.",
        heartPromptStatus: "القلوب المتبقية: {left}/{max} • الاستعادة المتاحة: {rem}",
        heartPromptCoopNotice: "تعاوني: موافقة المضيف مفعّلة — سيتم مزامنة القلب للجميع.",
        watchAdBtn: "📺 شاهد إعلاناً لاستعادة 1 قلب",
        continueNoAdBtn: "المتابعة بدون إعلان",
        recoveredToast: "❤️ تم استعادة قلب!",
        recoveredCoopToast: "❤️ {name} استعاد قلباً للفريق!",
        adFailedToast: "تعذّر تحميل الإعلان — مستمرون!",
        adCancelledToast: "تم إلغاء الإعلان",
        coopDeniedToast: "المضيف غير متاح أو وصلتم للحد الأقصى",
        mockRewardedTag: "إعلان تجريبي بمكافأة",
        mockRewardedTitle: "جاري عرض الإعلان التجريبي...",
        mockRewardedDesc: "محاكاة مزوّد الإعلانات للاختبار المحلي و GitHub Pages.",
        mockRewardedWait: "المكافأة جاهزة خلال {sec} ث...",
        mockRewardedReady: "جاهز! يمكنك المطالبة بالقلب الآن.",
        mockRewardedClaimBtn: "استلام القلب ❤️",
        mockRewardedReadyGeneric: "جاهز! يمكنك استلام المكافأة الآن.",
        mockRewardedClaimGeneric: "استلام المكافأة 🎁",
        mockRewardedCancelBtn: "إغلاق بدون مكافأة",
        doubleDayBtn: "📺 ضاعف أرباح اليوم (×2)",
        doubleDayDone: "✅ تمت مضاعفة الأرباح (×2)",
        doubleDayToast: "💰 تمت مضاعفة أرباح اليوم (+{bonus} ج.م)!",
        instantDeliveryBtn: "📺 توصيل فوري مجاني (إعلان)",
        instantDeliveryToast: "⚡ وصلت كل الطلبات فوراً!",
        supplyFreeBtn: "📺 إعلان: تزويد مخزون مجاني (+8)",
        supplyFreeDone: "✓ تم استخدام التزويد المجاني اليوم",
        feverBoostBtn: "📺 إعلان: 20ث نار ذهبية (بقشيش مضاعف)",
        feverBoostDone: "✓ تم تفعيل النار الذهبية هذه الوردية",
        perkSupplyToast: "📦 تم تزويد المخزون مجاناً!",
        perkFeverToast: "🔥 20 ثانية نار ذهبية!",
        perkCoopToast: "🎁 {name} فعّل مكافأة إعلان للفريق!",
        rewardsBtn: "🎁 مكافآت",
        startBoostBtn: "📺 ابدأ ببونص (إعلان)",
        hubTag: "مكافآت اختيارية",
        hubTitle: "مركز المكافآت",
        hubSubtitle: "اختر مكافأة مجانية بمشاهدة إعلان قصير",
        hubGuestNotice: "في الوضع التعاوني: الضيف يطلب الموافقة من المضيف.",
        boostsTitle: "تعزيزات الوردية",
        offerPillClaim: "🎁 مكافأة متاحة",
        patienceFreezeBtn: "🧊 تجميد صبر الزباين 20ث",
        pauseFeverBtn: "🔥 تفعيل نار ذهبية 20ث",
        rentRefundBtn: "💸 استرداد الإيجار",
        shopBonusBtn: "💰 بونص تطوير مجاني",
        tipBoostBtn: "🪙 بقشيش مضاعف",
        vipWaveBtn: "🌟 موجة زباين VIP",
        wheelExtraBtn: "🎡 لفة عجلة إضافية",
      },

      radio: {
        off: "📻 صامت",
        oud: "🎶 عود شرقي",
        street: "🏙️ شارع القاهرة",
        einSehreya: "📻 عين سحرية",
      },

      weather: {
        sunny: "☀️ مشمس",
        rain: "🌧️ مطر (+20% سخن)",
        lanternNight: "🌙 ليل الفوانيس",
      },

      skins: {
        btn: "🎨 الثيمات",
        title: "🎨 الثيمات",
        owned: "مفعّل ✓",
        equip: "تفعيل",
        buy: "شراء {cost} ج.م",
        classic: "كلاسيك خيامية",
        christmas: "كريسماس 🎄",
        ramadan: "فوانيس رمضان",
        neon: "نيون وسط البلد",
      },

      missions: {
        title: "🏆 مهام اليوم",
        done: "تمت ✓",
        serve3: "قدّم 3 أطباق كشري",
        shatta1: "قدّم طبق بالشطة",
        supply1: "اطلب من هاتف الموردين",
        event1: "تخطّى حدث شارع بنجاح",
        rewardToast: "🏆 مهمة مكتملة! +{reward} ج.م",
      },

      potHeat: {
        hotBonus: "🔥 طبق سخن! +15%",
      },

      quickChange: {
        prompt: "💵 الزبون دفع {paid} ج.م — ارجع {change} ج.م!",
        done: "أمين المحل! +{bonus} ج.م",
      },

      // Ingredients (concise short names for bubbles & pots)
      ingredients: {
        rice: { label: "أرز وعدس", short: "أرز" },
        pasta: { label: "مكرونة", short: "مكرونة" },
        hommos: { label: "حمص", short: "حمص" },
        salsa: { label: "صلصة طماطم", short: "صلصة" },
        daa: { label: "دقة بالثوم", short: "دقة" },
        shatta: { label: "شطة حارة", short: "شطة" },
        takleya: { label: "بصل مقرمش", short: "تقلية" },
        rozBelLaban: { label: "أرز باللبن", short: "رز بلبن" },
        omAli: { label: "أم علي", short: "أم علي" },
        qashouta: { label: "قشوطة", short: "قشوطة" },
        tagen: { label: "طاجن لحمة", short: "طاجن" },
        pepsi: { label: "بيبسي ساقع", short: "بيبسي" },
        torshi: { label: "طرشي بلدي", short: "طرشي" },
        asab: { label: "عصير قصب", short: "قصب" },
      },

      takleyaPan: {
        startFry: "🔥 حمّر تقلية!",
        frying: "بيتحمر...",
        goldenReady: "✨ دهبي! خدها",
        burnt: "💨 اتحرقت! نظف",
        goldenBonus: "✨ تقلية دهبية! +12 ج.م",
      },

      potStir: {
        stirPrompt: "قلّب!",
        stirredBonus: "🔥 اتقلبت! +5 ج.م",
      },

      modifiers: {
        extraShatta: "🔥 شطة ×2",
        noDaa: "🚫 بدون دقة",
        extraSalsa: "🍅 صلصة ×2",
        fireMouth: "🔥 نار يا أسطى!",
        orderChanged: "✏️ تعديل: {mod}!",
      },

      customerTypes: {
        rushed: "⚡ مستعجل",
        group: "👥 شلة",
        groupCombo: "🎉 كومبو الشلة! +25 ج.م",
        hypeMode: "🌟 تريند الحارة! ×1.35",
      },

      delivery: {
        title: "🛵 طلب دليفري",
        progress: "{done}/{total} أطباق",
        completed: "🛵 تم الدليفري! +{bonus} ج.م",
        missed: "🛵 فات أوردر الدليفري!",
        appNotifTitle: "📲 إشعار تطبيق كشري أونلاين",
        appNotifBody: "طلب جديد! جهّز {total} أطباق دليفري (+{reward} ج.م)",
        msgTitle: "📩 رسالة طلب دليفري من {name}",
        msgBody: "عايز {total}× ({items}) • +{reward} ج.م",
        chatBubble: "💬 {name}: عايز {items}",
        senders: ["كريم", "نور", "طنط نادية", "عم سمير", "سلمى", "ميدو", "الأسطى حسن"],
      },

      fridayRush: {
        title: "🕌 ساعة ذروة الجمعة!",
        desc: "زحمة شديدة • أرباح ×1.5 طوال اليوم!",
      },

      newsTicker: [
        "⚽ الزمالك جاب جول.. استعد لطلبية الماتش!",
        "🌧️ الجو بيمطر بره.. الكشري السخن مطلوب!",
        "📺 برنامج طبخ اتكلم عن دقة عربيتك!",
        "🔥 ريحة التقلية واصلة لآخر الشارع!",
        "🛵 طيارات الدليفري شغالة نار النهاردة!",
      ],

      achievements: {
        btn: "🏅 الإنجازات",
        title: "🏅 الإنجازات والأرقام",
        unlockedToast: "🏅 إنجاز جديد: {name}! +{reward} ج.م",
        bestComboLabel: "أعلى كومبو",
        totalBowlsLabel: "إجمالي الأطباق",
        bestDayLabel: "أعلى يوم",
        takleyaKing: { name: "ملك التقلية", desc: "قدّم 10 أطباق بتقلية دهبية" },
        speedDemon: { name: "أسرع إيد في مصر", desc: "اوصل لكومبو ×5" },
        noMistake: { name: "أسطى مايغلطش", desc: "10 أطباق صح ورا بعض" },
        vipHost: { name: "مضيف المشاهير", desc: "اخدم 3 زباين VIP" },
        groupMaster: { name: "لمّ الشلة", desc: "كمّل 3 أوردرات شلة" },
        deliveryPro: { name: "ملك الدليفري", desc: "كمّل 3 أوردرات دليفري" },
        tycoon: { name: "إمبراطور الكشري", desc: "اجمع 1500 ج.م إجمالي" },
      },

      upgradeCategories: {
        helpers: "👨‍🍳 طاقم المساعدة",
        desserts: "🍮 قسم الحلويات",
        recipes: "🍋 وصفات وتوابل سرية",
        cart: "🛒 تطويرات العربة",
        empire: "🏛️ توسعات وإمبراطورية",
      },

      rent: {
        rentLine: "🧾 إيجار وفواتير اليوم: -{rent} ج.م",
        rentOwnedLine: "🔑 تمليك المحل: الإيجار 0 ج.م!",
        branchLine: "🏢 أرباح الفروع الأخرى: +{income} ج.م",
        charityBtn: "🍲 وجبات الخير (150 ج.م)",
        charityDone: "🤲 تم التبرع! بركة ×2 في اليوم الجاي",
        blessingBadge: "🤲 بركة الخير ×2 بقشيش",
        licenseImmune: "🔑 رخصة رسمية! مفيش غرامة",
      },

      ordersBoard: {
        title: "الطلبات",
        preparing: "تحضير",
        ready: "جاهز!",
        paid: "مدفوع ✓",
      },

      // Upgrades
      upgrades: {
        pourSpeed: {
          name: "مغرفة توربو",
          desc: "تسرّع صب الصلصة والدقة بنسبة 30% لكل مستوى.",
        },
        extraSlot: {
          name: "مكان تحضير إضافي",
          desc: "يفتح مكان تحضير إضافي لتحضير أطباق أكثر في وقت واحد (حتى 3 أطباق).",
        },
        patience: {
          name: "مزاج الشارع",
          desc: "يزيد صبر الزبائن بنسبة 20% لكل مستوى.",
        },
        bigTips: {
          name: "بقشيش سخي",
          desc: "يرفع سعر الطلب والبقشيش بنسبة 25% لكل مستوى.",
        },
        autoTakleya: {
          name: "تعبئة تقلية تلقائية",
          desc: "علبة البصل المقرمش لا تفرغ أبداً!",
        },
        supplierSpeed: {
          name: "مورد سريع",
          desc: "يسرّع وصول طلبات هاتف المورد بنسبة 22% لكل مستوى.",
        },
        prepAssistant: {
          name: "صبي التجهيز",
          desc: "يجهز المكونات تلقائياً، يملأ التقلية، ويسرّع التحضير ويقلل غرامات الخطأ.",
        },
        cashierHelper: {
          name: "الكاشير",
          desc: "يدير أرقام الطلبات والتحصيل السريع، يهدئ الزبائن ويزيد الأرباح والبقشيش.",
        },
        dishwasher: {
          name: "صبي وغسالة غسيل الأطباق 🧽",
          desc: "م1: صبي يغسل الأطباق تلقائياً ويسرّع الغسيل لضغطة واحدة! م2: غسالة أوتوماتيك سريعة +8 أطباق!",
        },
        deliveryRider: {
          name: "طيار الدليفري",
          desc: "يجلب طلبات هاتف سريعة بمكافآت مالية مضاعفة!",
        },
        rozBelLaban: {
          name: "أرز باللبن",
          desc: "يفتح طلبات الأرز باللبن (+32 ج.م ربح، والمستوى 2 يزيد الربح 35%).",
        },
        omAli: {
          name: "أم علي",
          desc: "يفتح طواجن أم علي بالمكسرات (+44 ج.م ربح، والمستوى 2 يزيد الربح 35%).",
        },
        qashouta: {
          name: "قشوطة",
          desc: "يفتح كاسات القشوطة الفاخرة (+56 ج.م ربح، والمستوى 2 يزيد الربح 35%).",
        },
        secretDaa: {
          name: "دقة بالليمون والكمون السري",
          desc: "ترفع سعر طبق الكشري الأساسي +18% لكل مستوى.",
        },
        heavySalsa: {
          name: "صلصة بيتي تقيلة",
          desc: "تزيد صبر الزبائن +12% والبقشيش +12% لكل مستوى.",
        },
        specialTagine: {
          name: "خلطة الطاجن والمشروبات",
          desc: "تزيد ربح طاجن المكرونة والبيبسي +25% لكل مستوى.",
        },
        bigStorage: {
          name: "مخزن وتلاجة كبيرة",
          desc: "تزيد سعة المخزون في الحلل والتلاجة +50% لكل مستوى.",
        },
        smartPos: {
          name: "كاشير ذكي (Smart POS)",
          desc: "يرفع بقشيش الزباين بنسبة +30% لكل مستوى.",
        },
        thermalPots: {
          name: "حلل ستانلس حرارية",
          desc: "تحافظ على سخونة الحلل (والمستوى 2 يخليها سخنة دايماً!).",
        },
        viralAds: {
          name: "إعلانات تيك توك وخرائط جوجل",
          desc: "تزود ظهور الـ VIP وترفع أسعار المنيو +15% لكل مستوى.",
        },
        masterChef: {
          name: "شيف كشري محترف",
          desc: "يسرّع الصب وتحضير المساعدين بشكل ضخم.",
        },
        shopAc: {
          name: "تكييف ومراوح للمحل",
          desc: "يبطئ نفاد صبر الزباين بنسبة 18% لكل مستوى.",
        },
        goldenTrophy: {
          name: "كأس أحسن كشري في مصر",
          desc: "مضاعفة دائمة +20% لكل أرباح المحل!",
        },
        ownPlace: {
          name: "تمليك المحل (بدون إيجار!)",
          desc: "يلغي الإيجار اليومي للأبد ويحميك من غرامات البلدية!",
        },
        secondBranch: {
          name: "فروع المعادي والمهندسين",
          desc: "دخل يومي ثابت (+180 / +420 / +750 ج.م) في نهاية كل وردية!",
        },
        doubleFryer: {
          name: "قلاية تقلية تربو",
          desc: "تحمر التقلية أسرع مرتين وتضاعف وقت الأمان قبل الحرق.",
        },
        autoSauces: {
          name: "مفرمة ثوم وفلفل أوتوماتيك",
          desc: "المستوى 1: دقة لا تنتهي. المستوى 2: شطة لا تنتهي!",
        },
        quickBase: {
          name: "القاعدة السريعة [Q]",
          desc: "تضيف أرز + مكرونة + حمص بضغطة واحدة (أو حرف Q)!",
        },
        foodApp: {
          name: "تطبيق كشري أونلاين",
          desc: "يرفع مكافآت أوردرات الدليفري بنسبة +40% لكل مستوى!",
        },
        digitalQueue: {
          name: "شاشة انتظار ذكية",
          desc: "ترفع بونص الكومبو +15% لكل مستوى وتقلل خسارة التقييم.",
        },
        shopInsurance: {
          name: "تأمين المحل الشامل",
          desc: "يغطي كل غرامات الأخطاء عشان محفظتك متقلش أبداً!",
        },
        streetSeating: {
          name: "كراسي وتوسعة الرصيف",
          desc: "يفتح مكان لزبون رابع (4 زباين في وقت واحد)!",
        },
        autoCashierServe: {
          name: "تغليف وتوصيل أوتوماتيك",
          desc: "يجهز أوردرات التيك أواي والدليفري أسرع ويدي +20 ج.م بونص!",
        },
        solarSign: {
          name: "لافتة نيون عملاقة",
          desc: "تجذب الزباين أسرع بنسبة +18% لكل مستوى بإضاءة نيون!",
        },
        selfServeDrinks: {
          name: "ثلاجة مشروبات سلف سيرفس",
          desc: "تزود البيبسي والقصب أوتوماتيكياً وترفع أرباح المشروبات +25%!",
        },
        vipLounge: {
          name: "ركن الـ VIP والتصوير",
          desc: "البلوجرز والسياح والـ VIP يدفعوا بونص أكبر +35% لكل مستوى!",
        },
        teaMaker: {
          name: "كبير صانعي الشاي والنعناع",
          desc: "يزود صبر الزباين +25% ويدي +25 ج.م بقشيش ضيافة لكل طلب!",
        },
        streetBarker: {
          name: "المنادي المحترف",
          desc: "يجذب الزباين أسرع +25% ويرفع بونص الكومبو +30% لكل مستوى!",
        },
        garlicVinegar: {
          name: "خلطة الخل والثوم الملكية",
          desc: "يرفع سعر طبق الكشري الأساسي +30% لكل مستوى!",
        },
        crispyLentils: {
          name: "عدس بجبة مقرمش فاخر",
          desc: "يضيف +22 ج.م لكل طبق ويبطّئ نفاذ الصبر -12% لكل مستوى!",
        },
        butterGhee: {
          name: "سمنة بلدي صافي",
          desc: "يرفع أسعار الكشري والطواجن +35% لكل مستوى!",
        },
        freshLemon: {
          name: "ليمون أورجانيك طازة",
          desc: "يرفع بقشيش السرعة +35% لكل مستوى!",
        },
        steelLadles: {
          name: "مغارف تيتانيوم تيربو",
          desc: "يسرّع صب الصلصة والدقة بنسبة +50% لكل مستوى!",
        },
        heatLamps: {
          name: "لمبات تسخين احترافية",
          desc: "يضيف +25 ج.م بونص سخونة لكل طلب (+50 في المستوى 2)!",
        },
        umbrellaAwning: {
          name: "مظلة شارع فاخرة",
          desc: "تحمي الزباين وتبطئ نفاذ صبرهم بنسبة 22% لكل مستوى!",
        },
        musicSpeaker: {
          name: "سيستم صوت القاهري",
          desc: "يزود انتظار الزباين +22% وبقشيشهم +25% لكل مستوى!",
        },
        quickClean: {
          name: "نظام تعقيم وتلميع آلي",
          desc: "يمنع أعطال العربية للأبد ويرفع زيادة تقييم المحل +50%!",
        },
        loyaltyCards: {
          name: "نادي كروت الولاء VIP",
          desc: "يزود الزباين الدائمين ويدي +55 ج.م بونص ولاء لكل مستوى!",
        },
        cateringVan: {
          name: "أسطول فان الحفلات والمناسبات",
          desc: "يرفع مكافآت أوردرات الدليفري والحفلات +65% لكل مستوى!",
        },
        goldPlating: {
          name: "أطباق تقديم ذهب عيار 24",
          desc: "يرفع أرباح كل الطلبات بنسبة +30% لكل مستوى!",
        },
        nightLights: {
          name: "مهرجان إضاءة القاهرة",
          desc: "يزود البقشيش +35% والأرباح +25% لكل مستوى!",
        },
        masterKitchen: {
          name: "مطبخ مركزي آلي",
          desc: "يسرّع الصبي +60% ويضيف +35 ج.م بونص مطبخ لكل طلب!",
        },
        vipSecurity: {
          name: "تنظيم الصف وحماية VIP",
          desc: "يبطّئ نفاذ الصبر 25% ويرفع البقشيش +40% لكل مستوى!",
        },
        truffleTakleya: {
          name: "تقلية بالكمأة والزعفران",
          desc: "يرفع سعر طبق الكشري الأساسي +45% لكل مستوى!",
        },
        secretChili: {
          name: "شطة أسوان الملكية الحارة",
          desc: "يرفع البقشيش +45% ويضيف +40 ج.م على طلبات الشطة!",
        },
        infinitePot: {
          name: "حلل تعبئة سحرية لا تنتهي",
          desc: "الأرز والمكرونة والحمص والصلصة بيتملوا أوتوماتيك لما يقلوا!",
        },
        hyperPour: {
          name: "رشاشات ضغط هيدروليك",
          desc: "تصب الصلصة والدقة أسرع بنسبة +85% لكل مستوى!",
        },
        vipSkyline: {
          name: "تراس VIP مطل على النيل",
          desc: "يرفع كل أرباح المحل بنسبة +40% لكل مستوى!",
        },
        egyptFranchise: {
          name: "سلسلة فروع الجمهورية",
          desc: "تدر دخل ثابت +1,200 / +2,800 ج.م كل شيفت!",
        },
        tvCommercial: {
          name: "إعلان تلفزيوني في رمضان",
          desc: "يجذب الزباين +40% أسرع، VIP أكتر وبونص VIP +40%!",
        },
        diamondTrophy: {
          name: "تاج ملك الكشري الماسي",
          desc: "زيادة دائمة +50% لكل الأرباح و+50% لبونص الكومبو!",
        },
        goldenEmperor: {
          name: "قصر إمبراطور الكشري الذهبي",
          desc: "أرباح ×2 دائماً، كل المكونات لا نهائية، صب فوري و+3,000 ج.م كل شيفت!",
        },
        aiRoboChef: {
          name: "منظومة الذكاء الاصطناعي والروبوت الشيف",
          desc: "روبوت ذكي يظهر في المحل فور شرائه، يأخذ المكونات ويجهز الأطباق أوتوماتيكياً ويسلّم الزباين وطيار الدليفري، مع توصيل بضاعة في 0.5ث و+75% أرباح و+2,500 ج.م/شيفت!",
        },
        quantumKitchen: {
          name: "مطبخ الكوانتم والتوصيل بالدرون",
          desc: "أرباح ×3، مكافآت الدليفري ×2، تحضير 0.2ث و+5,000 ج.م كل شيفت!",
        },
        cairoMegaCorp: {
          name: "شركة أسطى كشري العالمية القابضة",
          desc: "أرباح ×5، كومبو ×2، صبر زباين لا ينفد و+10,000 ج.م كل شيفت!",
        },
        torshiBuffet: {
          name: "بوفيه المخلل والطرشي 🥒",
          desc: "ركن مخلل مجاني يهدي الزباين ويقلل نفاد صبرهم 16% لكل مستوى!",
        },
        restaurantSize: {
          name: "تطوير حجم المطعم 🏢",
          desc: "كبّر مكانك: عربية ← دكان كشري ← محل دورين ← سلسلة مطاعم (+15%/+32%/+55% أرباح)!",
        },
        waitingBenches: {
          name: "كراسي انتظار 🪑",
          desc: "بتريح الزباين وتبطئ نفاد صبرهم 15% لكل مستوى.",
        },
        goldenLadle: {
          name: "المغرفة الذهبية 🥄",
          desc: "تزود ربح كل طبق يتقدم بنسبة +12% لكل مستوى.",
        },
        vipMagnet: {
          name: "مغناطيس المشاهير والبلوجرز 🌟",
          desc: "تزود فرصة حضور زباين VIP وفود بلوجرز بنسبة +15% لكل مستوى.",
        },
        teaCart: {
          name: "ركن شاي وعصير قصب 🍵",
          desc: "مشروبات منعشة تزود بقشيش الزباين +10% لكل مستوى.",
        },
        neonSign: {
          name: "يافطة نيون منورة 💡",
          desc: "تجذب زباين أكتر وتزود كل الأرباح +10% لكل مستوى.",
        },
      },

      helpers: {
        prepRefill: "تقلية طازة!",
        prepAssist: "صبي جهّز {item}!",
        prepServe: "صبي قدّم الطلب!",
        cashierCollect: "تحصيل #{num}! +{cash} ج.م",
        deliveryBadge: "طلب دليفري",
        deliveryReward: "دليفري ممتاز! +{cash} ج.م",
        deliveryMissed: "فاتت التوصيلة!",
        cashierLines: [
          "ثانية يا باشا الطبق سخن!",
          "أحلى كشري في مصر كلها!",
          "شوية وهتشم الريحة!",
          "الأسطى شغال نار عشانك!",
        ],
      },

      // Top bar, modals, account, mobile app, and action bar
      topBar: {
        accountBtn: "👤 حسابي",
        questsBtn: "📋 المهام",
        dailyBtn: "📅 يومية",
        adRewardBtn: "📺 مكافأة (+75 ج.م)",
        chestBtn: "🎁 صندوق (0/3 🔑)",
        expansionBtn: "📜 الوصفات والإدارة",
        radioMute: "📻 صامت",
      },
      mobileApp: {
        title: "📲 أبلكيشن الكشري",
        statusAvailable: "متاح",
        waitingBody: "في انتظار أوردرات...",
      },
      mobQuick: {
        sizeMed: "📏 وسط",
        sizeTitle: "تغيير حجم الطبق",
        takeawayTitle: "تيك أواي",
        teaTitle: "شاي بالنعناع",
        happyTitle: "ساعة السعادة",
        legendaryTitle: "ضربة أسطورية",
        sabotageTitle: "ابعت مقلب",
      },
      supplyTabApp: "📲 الأوردرات",
      account: {
        title: "👤 الحساب والحفظ السحابي",
        usernameLabel: "اسم المستخدم:",
        usernamePlaceholder: "مثلاً: osta_karim",
        passwordLabel: "كلمة السر:",
        emailLabel: "الإيميل (إجباري):",
        sendOtpBtn: "📧 كود",
        otpLabel: "كود التحقق (عند إنشاء حساب جديد):",
        loginBtn: "🔑 تسجيل دخول",
        registerBtn: "✨ حساب جديد",
        googleBtn: "تسجيل الدخول بجوجل",
        forgotBtn: "🔄 نسيت كلمة السر؟",
        resetTitle: "🔄 استعادة كلمة السر بالإيميل",
        resetEmailPlaceholder: "الإيميل المربوط (name@gmail.com)",
        resetOtpPlaceholder: "كود التحقق المرسل للإيميل (6 أرقام)",
        resetNewPassPlaceholder: "كلمة السر الجديدة",
        resetSubmitBtn: "✅ تغيير كلمة السر",
        cancelBtn: "إلغاء",
        defaultName: "👤 أسطى",
        idPrefix: "الـ ID الخاص بك:",
        copyIdBtn: "📋 نسخ ID",
        cloudSaveBtn: "☁️ حفظ على السحابة",
        cloudLoadBtn: "📥 استرجاع التقدم",
        linkEmailLabel: "📧 ربط / تحديث الإيميل (لاسترجاع كلمة السر):",
        linkEmailBtn: "💾 ربط",
        addFriendLabel: "أضف صديق بالـ ID (مثال: OK-482910):",
        addFriendBtn: "➕ إضافة",
        logoutBtn: "🚪 تسجيل خروج",
      },
      chest: {
        tag: "🎁 صندوق الكنوز",
        title: "صندوق المفاجآت!",
        openBtn: "🔓 افتح الصندوق! (3 🔑)",
      },
      startModes: {
        blindBtn: "🧠 تحدي الشيف الأعمى",
        endlessBtn: "♾️ وضع إنفنتي",
        goldenBtn: "🏆 الساعة الذهبية",
        chaosBtn: "🎲 يوم المجانين",
        versusBtn: "⚔️ تحدي 1 ضد 1",
        accountBtn: "👤 حسابي",
      },
      visa: {
        tag: "💳 ماكينة الدفع بالفيزا",
        title: "الزبون هيدفع بالفيزا!",
        cardBtn: "💳 امسك الفيزا واضغط لوضعها في الماكينة",
        inputLabel: "اكتب المبلغ المراد خصمه (نفس المبلغ أو أقل):",
        chargeBtn: "✅ خصم المبلغ",
      },
      daily: {
        tag: "📅 مكافأة الدخول اليومي",
        title: "أهلاً بيك يا أسطى!",
        claimBtn: "استلم المكافأة! 🎁",
        closeBtn: "إغلاق",
      },
      quests: {
        title: "📋 المهام والجوائز",
        closeBtn: "إغلاق",
        achTitle: "🏆 مهام الإنجاز (كاش + مفاتيح + RP)",
        dailyTitle: "☀️ مهام اليوم",
      },
      expansion: {
        title: "📜 إدارة المحل والوصفات",
        closeBtn: "إغلاق",
        menuPriceLabel: "💰 تسعير المنيو:",
        recipesTitle: "🍳 ألبوم الوصفات السرية",
        leaderboardTitle: "🏆 لوحة الشرف (أعلى 5)",
      },
      versus: {
        tag: "⚔️ تحدي 1 ضد 1",
        title: "هتلعب ضد مين؟",
        desc: "اختار تلعب لايف ضد صاحبك أونلاين أو ضد المعلم أبو طارق!",
        friendBtn: "🤝 ضد صاحبك (أونلاين لايف)",
        aiBtn: "🤖 ضد المعلم أبو طارق (كمبيوتر)",
        cancelBtn: "إلغاء",
      },
      dayStats: {
        branchLabel: "أرباح الفروع",
        spentLabel: "المصروفات",
        netLabel: "صافي الربح",
        reportBtn: "📊 كشف حساب اليوم",
      },
      actionBar: {
        bowlSize: "📏 حجم: وسط (Q)",
        takeaway: "🥡 تيك أواي (E)",
        mintTea: "🍵 شاي بالنعناع",
        happyHour: "🏷️ ساعة السعادة",
        legendaryHit: "🎯 ضربة أسطورية (V)",
        sabotage: "💣 ابعت مقلب! (0/5)",
      },

      // Floating comic reactions
      reactions: {
        add: ["تمام!", "يلا!", "حلو!", "زي الفل!", "أيووه!"],
        shatta: ["شطة!", "نار يا أسطى!", "حراق!!"],
        takleya: ["قرمشة!", "مقرمش!", "تقلية!"],
        dessert: ["يا سيدي على الحلو!", "تحلية ملوكي!", "قشطة يا أسطى!"],
        serveGreat: ["مية مية!", "ألف هنا!", "أسطى كبير!", "جامد جداً!"],
        serveWrong: ["مش كده!", "لأ يا أسطى!", "فين الصلصة؟!"],
        impatient: ["يلا بسرعة!", "أنا جعان!", "اتأخرت!"],
      },
    },

    en: {
      pageTitle: "Osta Koshary! — 2.5D Egyptian Koshary Shop Simulator",
      brandBadge: "CAIRO STREET",
      brandTitle: "Osta Koshary!",
      langToggleBtn: "العربية",
      soundOn: "Sound: ON",
      soundOff: "Sound: OFF",
      pauseBtn: "Pause",
      hudChip: "Day {day} • Goal: {cash}/{goal} EGP",
      sidePanelBtn: "Upgrades",
      sidePanelTitle: "Upgrades & Helpers",
      sidePanelClose: "Close",
      chooseDeviceLabel: "Choose your device:",
      deviceLaptop: "💻 Laptop",
      deviceTablet: "📱 iPad / Tablet",
      deviceMobile: "📲 Mobile",
      fullscreenEnter: "⛶ Fullscreen",
      fullscreenExit: "⛶ Exit Full",
      continueBtn: "Continue (Day {day})",
      resetBtn: "Reset Progress",
      resetConfirmBtn: "Confirm Reset?",
      resetDone: "Progress Reset!",
      autoSavedBadge: "Auto-Saved ✓",
      quickNextDayBtn: "Next Day →",

      startTag: "FIRST-PERSON STREET FOOD SIM",
      startTitle: "OSTA KOSHARY!",
      startDesc:
        "Step behind Cairo's hottest Koshary cart! Scoop rice & lentils, pasta, hommos, pour bubbling salsa & da'a, spice it with shatta, and crown it with crispy takleya!",
      how1Title: "1. Grab a Bowl",
      how1Desc: "Click (or drag) the empty bowl stack onto a prep mat.",
      how2Title: "2. Build the Order",
      how2Desc: "Click pots on the counter to match the customer's bubble!",
      how3Title: "3. Serve Fast!",
      how3Desc: "Click the customer (or drag the bowl) to earn cash & tips.",
      how4Title: "4. Upgrade Cart",
      how4Desc: "Hit your daily EGP goal to unlock faster pours & prep slots.",
      startBtn: "Open the Cart!",

      pauseTag: "TEA BREAK",
      pauseTitle: "SHIFT PAUSED",
      pauseDesc: "Keep the salsa simmering—hungry customers are waiting!",
      resumeBtn: "Resume Shift",
      restartPauseBtn: "Restart Game",

      dayTag: "SHIFT COMPLETE!",
      dayTitle: "Day {day} Wrapped!",
      daySubtitleMet: "Awesome! You beat the {goal} EGP goal and earned a +25 EGP bonus!",
      daySubtitleKeepGoing: "Nice hustle! Earned {cash} EGP — upgrade your cart and keep rolling!",
      dayEarnedLabel: "Day Earned",
      dayBowlsLabel: "Bowls Served",
      dayWalletLabel: "Wallet",
      openShopBtn: "Upgrade Shop",

      shopTag: "CART UPGRADES",
      shopTitle: "Koshary Upgrade Shop",
      shopWalletPrefix: "Wallet:",
      nextDayBtn: "Start Next Day →",
      buyBtn: "Buy • {cost} EGP",
      maxedBtn: "MAXED",
      levelLabel: "Level {level} / {max}",

      comboLabel: "COMBO x{n}",
      goalMetBadge: "GOAL MET! ✓",
      mistakeNotice: "Combo Reset!",
      mistakeFee: "-{fee} EGP",

      coopMenuBtn: "🤝 Play with Friends",
      coopTopBtn: "🤝 Friends",
      coopTag: "FRIENDS & CO-OP HUB",
      coopTitle: "Play with Friends",
      coopDesc: "Host a shop, join a friend's room, or jump right back in from your Saved Friends list.",
      coopTabHub: "Friends Hub",
      coopTabHost: "Host Room",
      coopTabJoin: "Join Room",
      coopTabRoster: "Team Roster",
      coopNicknameLabel: "Your Nickname:",
      coopNicknamePlaceholder: "e.g. Osta Karim",
      coopStationLabel: "Station Focus:",
      stationPrep: "🍲 Prep & Pots",
      stationServe: "💰 Serve & Cashier",
      stationAll: "⭐ All Stations",
      coopHostBtn: "Host New Shop",
      coopHostDesc: "Generate a short room code & invite link so your friend can cook and serve live with you.",
      coopNewCodeBtn: "New Code",
      coopGoJoinBtn: "Join Friend's Shop",
      coopSavedFriendsTitle: "Saved Friends",
      coopNoSavedFriends: "No saved friends yet — save a friend when joining!",
      coopFriendNamePlaceholder: "Friend's name",
      coopSaveFriendBtn: "Save Friend",
      coopFriendCodeRequired: "Enter your friend's room code (4–10 chars) or paste their invite link first.",
      coopFriendAdded: "✓ Friend saved to your list!",
      coopAddFriendBtn: "Add",
      coopRenameFriend: "Rename",
      coopFavoriteToggle: "Favorite",
      coopRemoveFriend: "Remove",
      coopQuickJoin: "Join",
      coopJoinTitle: "Enter Room Code or paste Invite Link:",
      coopCodePlaceholder: "Room code or ?room=... link",
      coopJoinBtn: "Join Shop",
      coopRoomLabel: "Room Code:",
      coopCopyLink: "Copy Invite Link",
      coopCopyCode: "Copy Code",
      coopCopied: "Copied ✓",
      coopStartGame: "Start Co-op Shift!",
      coopResumeShift: "Resume Shift",
      coopLeaveBtn: "Leave Room",
      coopReconnectBtn: "Reconnect",
      coopBackBtn: "Close",
      coopRosterTitle: "Connected Teammates & Sync",
      coopSyncLive: "Live Synced ✓ • Day {day} • {wallet} EGP",
      coopSyncWaiting: "Waiting for teammate to connect...",
      coopRoleHost: "Host",
      coopRoleGuest: "Guest",
      coopDefaultHostName: "Host",
      coopDefaultGuestName: "Friend",
      coopPartnerAction: "🤝 Partner: {msg}",
      carts: {
        stripLabel: "Active Cart:",
        manageBtn: "🚐 My Carts / New",
        title: "Manage Koshary Carts",
        tag: "Save Slots & Carts",
        desc: "Start a brand-new cart from Day 1 anytime while keeping your existing carts! Co-op progress is saved separately.",
        namePlaceholder: "New cart name (optional)",
        createBtn: "➕ New Cart (Day 1)",
        defaultName: "Cart #{n}",
        meta: "Day {day} • {wallet} EGP",
        activeBadge: "Active ✓",
        selectBtn: "Load",
        deleteBtn: "Delete",
        closeBtn: "Close",
        coopNewBtn: "New Co-op Cart (Day 1)",
        modeSolo: "👤 Solo",
        modeCoop: "🤝 With Friends",
        coopPlayBtn: "Host",
        addPartnerBtn: "➕ Add Friend",
        partnerAddedBadge: "✓ Added",
      },
      coopStatus: {
        off: "Solo",
        connecting: "Connecting...",
        waiting: "Waiting for friend...",
        connected: "Connected ✓",
        reconnecting: "Reconnecting...",
        disconnected: "Disconnected",
        error: "Connection error",
      },
      coopErrors: {
        peerjs_missing: "PeerJS failed to load (check your internet connection).",
        invalid_code: "Enter a valid room code (4-10 characters).",
        room_not_found: "Room not found — verify the code or make sure Host is open.",
        connection_timeout: "Connection timed out — ensure Host is online and click Reconnect.",
        signaling_timeout: "Signaling server timed out — please retry.",
        ice_failed: "WebRTC ICE negotiation failed behind strict NAT/firewall — try another network.",
        network: "Network error — please try again.",
      },

      ctrlBowl: "<strong>Click/Drag Bowl</strong> → Prep Mat",
      ctrlPots: "<strong>Click Pots</strong> → Add Ingredients",
      ctrlServe: "<strong>Click Customer</strong> → Serve Order",
      ctrlTrash: "<strong>Click Trash</strong> → Discard Mistake",
      ctrlKeys: "<strong>Keys 1–7</strong> → Quick Ingredients • <strong>Space</strong> → Grab Bowl",

      currency: "EGP",
      hudTime: "TIME: {secs}s",
      hudCash: "DAY CASH: {cash} / {goal} EGP",
      hudWallet: "WALLET: {wallet} EGP",
      bowlsLabel: "BOWLS [Space]",
      trashLabel: "TRASH",
      refillLabel: "REFILL!",
      activeMat: "ACTIVE MAT",
      matLabel: "MAT {n}",
      placeBowl: "PLACE BOWL",
      grabBowlFirst: "Grab Bowl First!",
      alreadyAdded: "Already Added!",
      refilled: "Refilled!",
      dumped: "Dumped!",
      bowlEmpty: "Bowl is Empty!",
      stockEmpty: "Out of Stock! Order on Phone",
      outOfStockShort: "OUT!",
      lowStockShort: "LOW",

      // Supply Phone UI
      supply: {
        btnLabel: "Phone",
        title: "Supplier Phone",
        subtitle: "Order low or out-of-stock ingredients & desserts!",
        closeBtn: "Close",
        tabItems: "Stock",
        tabBundles: "Bundles",
        lowOnlyBadge: "{n} low",
        allStocked: "All items stocked ✓",
        inStock: "In Stock",
        lowStock: "Low Stock",
        outOfStock: "Out of Stock",
        autoInf: "Auto ∞",
        orderBtn: "Order +{qty} • {cost} EGP",
        fullStockBtn: "FULL",
        bundleBtn: "Order Bundle • {cost} EGP",
        noFunds: "Need EGP",
        deliveriesTitle: "Incoming Deliveries",
        etaLabel: "ETA {secs}s",
        deliverySpeedInfo: "Delivery ETA: {secs}s",
        deliveredToast: "📦 Supplies Arrived!",
        bundleReady: "Already Full",
        needsDessertUnlock: "Unlock a dessert first",
        emergencyTitle: "🆘 Free Emergency Drop",
        emergencyDesc: "Out of stock & low funds — get +4 Rice, Pasta & Salsa free.",
        emergencyBtn: "Free Drop",
        bundles: {
          baseBundle: {
            name: "Koshary Base Pack",
            desc: "Restocks Rice, Pasta & Hommos to full.",
          },
          sauceBundle: {
            name: "Sauces & Toppings",
            desc: "Restocks Salsa, Da'a, Shatta & Takleya.",
          },
          dessertBundle: {
            name: "Desserts Pack",
            desc: "Restocks all unlocked dessert trays.",
          },
          fullBundle: {
            name: "Full Cart Restock",
            desc: "Refills every ingredient & unlocked dessert!",
          },
        },
      },

      // Customer pacing indicators
      pacing: {
        calm: "🌿 Calm",
        warming: "🔥 Warming Up",
        rush: "⚡ Rush Hour!",
        breather: "☕ Prep Breather",
        closing: "🌙 Closing Soon",
        restockWait: "📦 Wait Restock",
      },

      streetEvents: {
        matchOver: {
          title: "⚽ Match Just Ended!",
          desc: "Crowd rush • 2x Tips!",
        },
        powerOut: {
          title: "🕯️ Power Outage!",
          desc: "Warm lantern vibe • Extra patience!",
        },
        baladeya: {
          title: "🚨 Patrol Passing!",
          desc: "Serve fast to avoid a fine!",
          cleared: "Cleared safely! +20 EGP",
          fined: "Patrol fine -{fee} EGP",
        },
        healthCheck: {
          title: "📸 Food Blogger Visit!",
          desc: "Perfect serve = huge rating boost!",
          cleared: "5-Star Shoutout! +30 EGP",
        },
        rivalCart: {
          title: "🚚 Rival Cart in the Street!",
          desc: "Serve 3 bowls fast to win +80 EGP!",
          cleared: "Beat the Rival! +80 EGP",
        },
        eatingContest: {
          title: "🏆 Koshary Eating Contest!",
          desc: "Serve 3 bowls in time for +150 EGP!",
          cleared: "Contest Champion! +150 EGP",
        },
      },

      gameplayPlus: {
        specialToday: "⭐ Today's Special (+35%): {item}",
        feverMode: "🔥 FEVER MODE! 2x Earnings",
        criticReveal: "🕵️ Mystery Food Critic! +60 EGP",
        sizeL: "Large L",
        sizeXL: "Special XL",
        tourist: "🌍 Tourist",
        regular: "❤️ Regular",
        takeaway: "🥡 Takeaway",
        tipJarReady: "🫙 Tip Jar Bonus! +40 EGP",
        tipJarLabel: "Tips",
        quickBaseBtn: "⚡ Quick Base [Q]",
        teaBoyOffer: "☕ Mint Tea 10 EGP?",
        teaBoostActive: "☕ Tea Boost! +30% Speed",
        catPet: "🐈 Lucky Cat! +Patience",
        cartBreak: "🔧 Fix Cart!",
        cartFixed: "🔧 Fixed! +25 EGP",
        perfectShift: "✨ Perfect Shift! +100 EGP",
        wheelBtn: "🎡 Spin Lucky Wheel!",
        wheelCash: "💵 Won +75 EGP Cash!",
        wheelBlessing: "🤲 2x Tips Next Shift!",
        wheelRestock: "📦 Free Full Restock!",
        wheelRating: "⭐ Shop Rating +0.3★!",
        cartNameLabel: "Neon Cart Name:",
        cartNamePlaceholder: "e.g., El Prince Koshary",
        cateringTitle: "🍱 Catering Order!",
      },

      districts: {
        sayeda: "Sayeda Zeinab",
        downtown: "Downtown",
        zamalek: "Zamalek",
        hussein: "El Hussein",
      },

      shopTiers: {
        t1: "🛒 Street Cart",
        t2: "🏪 Neon Kiosk",
        t3: "🏛️ Downtown Empire",
        evolvedToast: "🎉 Shop Evolved: {name}!",
      },

      vip: {
        teacher: "Teacher",
        blogger: "Blogger ★",
        kindYouth: "Kind Local",
        kindBoost: "Good Vibes! +Patience",
        bloggerBoost: "5-Star Review! ★",
      },

      rushMode: {
        btn: "⚡ 3-Min Rush",
        badge: "CRAZY RUSH",
        title: "Rush Finished!",
        bestLabel: "Best Rush: {score} EGP",
        strikesLabel: "Strikes: {n}/{max}",
        subtitleWin: "Legend! You survived 3 mins and earned {cash} EGP!",
        subtitleLose: "Out of strikes! Scored {cash} EGP — try again!",
        retryBtn: "Play Again ⚡",
        backMenuBtn: "Main Menu",
      },

      ads: {
        adBadge: "AD",
        bannerMockTitle: "Test Banner — Osta Koshary!",
        bannerMockSub: "Non-intrusive slot outside gameplay hitboxes",
        bannerCloseAria: "Hide banner ad",
        heartPromptTag: "Second Chance ❤️",
        heartPromptTitle: "You Lost a Heart!",
        heartPromptDesc: "Watch an optional short ad to recover 1 heart, or continue without an ad.",
        heartPromptDescFatal: "That was your last heart! Watch an optional ad to recover 1 heart and keep playing, or finish the rush.",
        heartPromptStatus: "Hearts left: {left}/{max} • Recoveries left: {rem}",
        heartPromptCoopNotice: "Co-op: Host session allows recovery — synced for both players.",
        watchAdBtn: "📺 Watch Ad to Recover 1 Heart",
        continueNoAdBtn: "Continue Without Ad",
        recoveredToast: "❤️ 1 Heart Recovered!",
        recoveredCoopToast: "❤️ {name} recovered 1 heart!",
        adFailedToast: "Ad unavailable — continuing!",
        adCancelledToast: "Ad cancelled",
        coopDeniedToast: "Recovery limit reached or host declined",
        mockRewardedTag: "Mock Rewarded Ad",
        mockRewardedTitle: "Simulated Rewarded Ad...",
        mockRewardedDesc: "Fallback ad player for local & GitHub Pages testing.",
        mockRewardedWait: "Reward ready in {sec}s...",
        mockRewardedReady: "Ready! Claim your heart now.",
        mockRewardedClaimBtn: "Claim Heart ❤️",
        mockRewardedReadyGeneric: "Ready! Claim your reward now.",
        mockRewardedClaimGeneric: "Claim Reward 🎁",
        mockRewardedCancelBtn: "Close Without Reward",
        doubleDayBtn: "📺 Double Day Earnings (2×)",
        doubleDayDone: "✅ Earnings Doubled (2×)",
        doubleDayToast: "💰 Day earnings doubled (+{bonus} EGP)!",
        instantDeliveryBtn: "📺 Instant Delivery (Watch Ad)",
        instantDeliveryToast: "⚡ All deliveries arrived instantly!",
        supplyFreeBtn: "📺 Watch Ad: Free Restock (+8)",
        supplyFreeDone: "✓ Free Restock Used Today",
        feverBoostBtn: "📺 Watch Ad: 20s Golden Fever (2× Tips)",
        feverBoostDone: "✓ Golden Fever Used This Shift",
        perkSupplyToast: "📦 Free Instant Restock Delivered!",
        perkFeverToast: "🔥 20s Golden Fever Active!",
        perkCoopToast: "🎁 {name} activated an ad perk for the team!",
        rewardsBtn: "🎁 Rewards",
        startBoostBtn: "📺 Start Boost (Ad)",
        hubTag: "OPTIONAL REWARDS",
        hubTitle: "Rewards Hub",
        hubSubtitle: "Pick a free bonus by watching a short ad",
        hubGuestNotice: "In Co-op: Guest requests are approved by the host.",
        boostsTitle: "Shift Boosts",
        offerPillClaim: "🎁 Free Reward",
        patienceFreezeBtn: "🧊 Freeze Patience 20s",
        pauseFeverBtn: "🔥 20s Golden Fever",
        rentRefundBtn: "💸 Rent Refund",
        shopBonusBtn: "💰 Free Shop Bonus",
        tipBoostBtn: "🪙 Double Tips",
        vipWaveBtn: "🌟 VIP Customer Wave",
        wheelExtraBtn: "🎡 Extra Wheel Spin",
      },

      radio: {
        off: "📻 Off",
        oud: "🎶 Oud Vibes",
        street: "🏙️ Cairo Street",
        einSehreya: "📻 Ein Sehreya",
      },

      weather: {
        sunny: "☀️ Sunny",
        rain: "🌧️ Rain (+20% Hot)",
        lanternNight: "🌙 Lantern Night",
      },

      skins: {
        btn: "🎨 Themes",
        title: "🎨 Themes",
        owned: "Active ✓",
        equip: "Equip",
        buy: "Buy {cost} EGP",
        classic: "Classic Khayamiya",
        christmas: "Christmas 🎄",
        ramadan: "Ramadan Lanterns",
        neon: "Downtown Neon",
      },

      missions: {
        title: "🏆 Daily Missions",
        done: "Done ✓",
        serve3: "Serve 3 Koshary bowls",
        shatta1: "Serve a spicy Shatta bowl",
        supply1: "Order from Supply Phone",
        event1: "Clear a street event",
        rewardToast: "🏆 Mission Complete! +{reward} EGP",
      },

      potHeat: {
        hotBonus: "🔥 Piping Hot! +15%",
      },

      quickChange: {
        prompt: "💵 Paid {paid} EGP — Return {change} EGP!",
        done: "Honest Tip! +{bonus} EGP",
      },

      ingredients: {
        rice: { label: "Rice & Lentils", short: "Rice" },
        pasta: { label: "Pasta", short: "Pasta" },
        hommos: { label: "Chickpeas", short: "Hommos" },
        salsa: { label: "Tomato Sauce", short: "Salsa" },
        daa: { label: "Garlic Da'a", short: "Da'a" },
        shatta: { label: "Hot Shatta", short: "Shatta" },
        takleya: { label: "Fried Onions", short: "Takleya" },
        rozBelLaban: { label: "Roz Bel Laban", short: "Roz Laban" },
        omAli: { label: "Om Ali", short: "Om Ali" },
        qashouta: { label: "Qashouta", short: "Qashouta" },
        tagen: { label: "Meat Tagine", short: "Tagine" },
        pepsi: { label: "Cold Pepsi", short: "Pepsi" },
        torshi: { label: "Baladi Pickles", short: "Pickles" },
        asab: { label: "Sugarcane Juice", short: "Asab" },
      },

      takleyaPan: {
        startFry: "🔥 Fry Onions!",
        frying: "Frying...",
        goldenReady: "✨ Golden! Grab",
        burnt: "💨 Burnt! Clear",
        goldenBonus: "✨ Golden Takleya! +12 EGP",
      },

      potStir: {
        stirPrompt: "Stir!",
        stirredBonus: "🔥 Stirred! +5 EGP",
      },

      modifiers: {
        extraShatta: "🔥 2x Shatta",
        noDaa: "🚫 No Da'a",
        extraSalsa: "🍅 2x Salsa",
        fireMouth: "🔥 Too Spicy!!",
        orderChanged: "✏️ Changed: {mod}!",
      },

      customerTypes: {
        rushed: "⚡ Rushed",
        group: "👥 Group",
        groupCombo: "🎉 Group Combo! +25 EGP",
        hypeMode: "🌟 Street Hype! ×1.35",
      },

      delivery: {
        title: "🛵 Delivery Order",
        progress: "{done}/{total} bowls",
        completed: "🛵 Delivery Done! +{bonus} EGP",
        missed: "🛵 Delivery Missed!",
        appNotifTitle: "📲 Koshary Online App Alert",
        appNotifBody: "New order! Make {total} delivery bowls (+{reward} EGP)",
        msgTitle: "📩 Delivery Message from {name}",
        msgBody: "Wants {total}× ({items}) • +{reward} EGP",
        chatBubble: "💬 {name}: Wants {items}",
        senders: ["Karim", "Nour", "Tanta Nadia", "Uncle Samir", "Salma", "Mido", "Osta Hassan"],
      },

      fridayRush: {
        title: "🕌 Friday / Eid Rush!",
        desc: "Heavy crowd • 1.5x Earnings all shift!",
      },

      newsTicker: [
        "⚽ Big match goal! Get ready for the crowd!",
        "🌧️ Rainy Cairo weather — hot Koshary in demand!",
        "📺 Street food TV show just praised your cart!",
        "🔥 Golden Takleya aroma is filling the block!",
        "🛵 Delivery riders are buzzing across Downtown!",
      ],

      achievements: {
        btn: "🏅 Achievements",
        title: "🏅 Achievements & Records",
        unlockedToast: "🏅 Unlocked: {name}! +{reward} EGP",
        bestComboLabel: "Best Combo",
        totalBowlsLabel: "Total Bowls",
        bestDayLabel: "Best Day",
        takleyaKing: { name: "Takleya King", desc: "Serve 10 Golden Takleya bowls" },
        speedDemon: { name: "Fastest Hands", desc: "Reach a 5x Combo Streak" },
        noMistake: { name: "Zero Mistakes", desc: "Serve 10 accurate bowls in a row" },
        vipHost: { name: "VIP Host", desc: "Serve 3 VIP customers" },
        groupMaster: { name: "Squad Leader", desc: "Complete 3 Group Orders" },
        deliveryPro: { name: "Delivery Ace", desc: "Complete 3 Delivery Orders" },
        tycoon: { name: "Koshary Tycoon", desc: "Earn 1,500 EGP total cash" },
      },

      upgradeCategories: {
        helpers: "👨‍🍳 Helper Crew",
        desserts: "🍮 Desserts Menu",
        recipes: "🍋 Secret Recipes & Spices",
        cart: "🛒 Cart Upgrades",
        empire: "🏛️ Empire & Endgame",
      },

      rent: {
        rentLine: "🧾 Daily Rent & Bills: -{rent} EGP",
        rentOwnedLine: "🔑 Shop Owned: 0 EGP Rent!",
        branchLine: "🏢 2nd Branch Income: +{income} EGP",
        charityBtn: "🍲 Charity Meals (150 EGP)",
        charityDone: "🤲 Donated! 2x Tips Blessing Next Shift",
        blessingBadge: "🤲 Charity Blessing 2x Tips",
        licenseImmune: "🔑 Licensed! No Patrol Fine",
      },

      ordersBoard: {
        title: "ORDERS",
        preparing: "Prep",
        ready: "Ready!",
        paid: "Paid ✓",
      },

      upgrades: {
        pourSpeed: {
          name: "Turbo Ladle",
          desc: "Pours Salsa & Da'a 30% faster per level.",
        },
        extraSlot: {
          name: "Extra Prep Slot",
          desc: "Adds an extra prep mat to build more bowls at once (up to 3).",
        },
        patience: {
          name: "Street Oud Vibes",
          desc: "Customers wait +20% longer per level.",
        },
        bigTips: {
          name: "Generous Tips",
          desc: "Boosts customer cash & speed tips by +25% per level.",
        },
        autoTakleya: {
          name: "Takleya Auto-Refill",
          desc: "Crispy Fried Onions never run empty!",
        },
        supplierSpeed: {
          name: "Express Supplier",
          desc: "Speeds up Supply Phone deliveries by 22% per level.",
        },
        prepAssistant: {
          name: "Prep Assistant (Sobey)",
          desc: "Actively adds missing items, refills Takleya & reduces mistake penalties.",
        },
        cashierHelper: {
          name: "Cashier",
          desc: "Speeds order checkout, boosts revenue/tips & slows customer patience drain.",
        },
        dishwasher: {
          name: "Dishwasher Boy & Machine 🧽",
          desc: "Lv1: Helper auto-washes bowls & 1-tap scrub! Lv2: Fast auto-washer + 8 bowl capacity!",
        },
        deliveryRider: {
          name: "Delivery Rider",
          desc: "Brings special high-value phone orders with huge cash bonuses!",
        },
        rozBelLaban: {
          name: "Roz Bel Laban (Rice Pudding)",
          desc: "Unlocks creamy Rice Pudding orders (+32 EGP base, Lv2 +35% profit).",
        },
        omAli: {
          name: "Om Ali",
          desc: "Unlocks warm baked Om Ali orders (+44 EGP base, Lv2 +35% profit).",
        },
        qashouta: {
          name: "Qashouta",
          desc: "Unlocks rich Qashouta dessert cups (+56 EGP base, Lv2 +35% profit).",
        },
        secretDaa: {
          name: "Secret Lemon-Cumin Da'a",
          desc: "Boosts base Koshary bowl price by +18% per level.",
        },
        heavySalsa: {
          name: "Rich Homemade Salsa",
          desc: "Customers wait +12% longer and tip +12% more per level.",
        },
        specialTagine: {
          name: "Special Tagine & Sides Spice",
          desc: "Boosts Tagine & Cold Drink profit by +25% per level.",
        },
        bigStorage: {
          name: "Big Storage Fridge",
          desc: "Expands max pot & fridge stock capacity by +50% per level.",
        },
        smartPos: {
          name: "Smart POS & Cashier",
          desc: "Boosts customer tips by +30% per level.",
        },
        thermalPots: {
          name: "Thermal Stainless Pots",
          desc: "Keeps pots hot much longer (Lv2 never cools below hot!).",
        },
        viralAds: {
          name: "TikTok & Maps Viral Ads",
          desc: "Attracts more VIPs & boosts menu prices +15% per level.",
        },
        masterChef: {
          name: "Master Koshary Chef",
          desc: "Supercharges helper prep speed & pour speed.",
        },
        shopAc: {
          name: "Shop Air Conditioning",
          desc: "Slows customer patience drain by 18% per level.",
        },
        goldenTrophy: {
          name: "Best in Egypt Trophy",
          desc: "Permanent +20% boost to all shop earnings!",
        },
        ownPlace: {
          name: "Own the Shop (No Rent!)",
          desc: "Eliminates daily cart rent forever & grants Patrol fine immunity!",
        },
        secondBranch: {
          name: "Downtown & Maadi Branches",
          desc: "Generates +180 / +420 / +750 EGP passive income every shift!",
        },
        doubleFryer: {
          name: "Double Takleya Fryer",
          desc: "Fries Takleya 2x faster and doubles burn safety window.",
        },
        autoSauces: {
          name: "Auto Spice Grinder",
          desc: "Lv1: Infinite Da'a. Lv2: Infinite Shatta too!",
        },
        quickBase: {
          name: "Quick Base Combo [Q]",
          desc: "Adds Rice + Pasta + Hommos in 1 click (or press Q)!",
        },
        foodApp: {
          name: "Koshary Online App",
          desc: "Boosts Delivery Order cash rewards by +40% per level!",
        },
        digitalQueue: {
          name: "Digital Queue Screen",
          desc: "Boosts combo bonus +15% per level & reduces delay rating loss.",
        },
        shopInsurance: {
          name: "Full Shop Insurance",
          desc: "Covers all mistake fees so your wallet never drops on errors!",
        },
        streetSeating: {
          name: "Street Sidewalk Seating",
          desc: "Opens a 4th customer slot on widescreen for bigger rushes!",
        },
        autoCashierServe: {
          name: "Express Takeaway Packing",
          desc: "Takeaway & Delivery orders pack faster & earn +20 EGP bonus!",
        },
        solarSign: {
          name: "Giant Neon Koshary Sign",
          desc: "Attracts customers +18% faster per level with a glowing street sign!",
        },
        selfServeDrinks: {
          name: "Self-Serve Drinks Cooler",
          desc: "Auto-chills Pepsi & Asab stock periodically & boosts drink tips +25%!",
        },
        vipLounge: {
          name: "VIP Photo & Seating Corner",
          desc: "VIPs, Bloggers & Tourists leave +35% bigger cash bonuses per level!",
        },
        teaMaker: {
          name: "Master Mint Tea Boy",
          desc: "Boosts customer patience +25% & adds +25 EGP hospitality tip per level!",
        },
        streetBarker: {
          name: "Pro Street Hype Caller",
          desc: "Draws customers +25% faster & boosts combo bonus +30% per level!",
        },
        garlicVinegar: {
          name: "Royal Garlic-Vinegar Blend",
          desc: "Boosts base Koshary bowl price by +30% per level!",
        },
        crispyLentils: {
          name: "Gourmet Crispy Lentils",
          desc: "Adds +22 EGP per bowl & slows patience drain -12% per level!",
        },
        butterGhee: {
          name: "Pure Baladi Ghee",
          desc: "Boosts all Koshary & Tagine prices by +35% per level!",
        },
        freshLemon: {
          name: "Organic Pressed Lemon",
          desc: "Boosts speed tips by +35% per level!",
        },
        steelLadles: {
          name: "Turbo Titanium Ladles",
          desc: "Boosts sauce pouring speed by +50% per level!",
        },
        heatLamps: {
          name: "Pro Infra-Red Heat Lamps",
          desc: "Adds +25 EGP hot-bowl bonus per served order (+50 at Lv2)!",
        },
        umbrellaAwning: {
          name: "Luxury Street Canopy",
          desc: "Slows customer patience drain by 22% per level!",
        },
        musicSpeaker: {
          name: "Cairo Sound System",
          desc: "Customers wait +22% longer & tip +25% more per level!",
        },
        quickClean: {
          name: "Auto-Sanitize Pro System",
          desc: "Prevents cart breakdowns forever & boosts rating gain +50%!",
        },
        loyaltyCards: {
          name: "VIP Regulars Loyalty Club",
          desc: "More Regular customers & +55 EGP loyalty bonus per level!",
        },
        cateringVan: {
          name: "Fleet Catering & Events Van",
          desc: "Boosts Delivery & Catering rewards by +65% per level!",
        },
        goldPlating: {
          name: "24K Gold-Rim Serving Bowls",
          desc: "Boosts all order earnings by +30% per level!",
        },
        nightLights: {
          name: "Grand Cairo Festival Lights",
          desc: "Boosts tips +35% & all earnings +25% per level!",
        },
        masterKitchen: {
          name: "Automated Central Kitchen",
          desc: "Supercharges Sobey speed +60% & adds +35 EGP kitchen bonus per order!",
        },
        vipSecurity: {
          name: "VIP Crowd & Queue Control",
          desc: "Slows patience drain 25% & boosts tips +40% per level!",
        },
        truffleTakleya: {
          name: "Saffron & Truffle Takleya",
          desc: "Boosts base Koshary bowl price by +45% per level!",
        },
        secretChili: {
          name: "Royal Aswan Chili Reserve",
          desc: "Boosts tips +45% per level & adds +40 EGP on Shatta orders!",
        },
        infinitePot: {
          name: "Auto-Refilling Magic Pots",
          desc: "Rice, Pasta, Hommos & Salsa auto-refill whenever low!",
        },
        hyperPour: {
          name: "Hyper-Jet Sauce Dispensers",
          desc: "Pours Salsa & Da'a +85% faster per level!",
        },
        vipSkyline: {
          name: "Rooftop Nile VIP Terrace",
          desc: "Boosts ALL shop earnings by +40% per level!",
        },
        egyptFranchise: {
          name: "All-Egypt Franchise Chain",
          desc: "Generates +1,200 / +2,800 EGP passive income every shift!",
        },
        tvCommercial: {
          name: "Prime-Time TV Commercial",
          desc: "Draws customers +40% faster, more VIPs & +40% VIP cash per level!",
        },
        diamondTrophy: {
          name: "Diamond King of Koshary Crown",
          desc: "Permanent +50% to ALL earnings & +50% combo streak bonus!",
        },
        goldenEmperor: {
          name: "Golden Koshary Emperor Palace",
          desc: "2x ALL earnings, infinite everything, instant pour & +3,000 EGP/shift!",
        },
        aiRoboChef: {
          name: "AI Robo-Chef & Hologram System",
          desc: "Smart AI Robo-Chef appears in your shop immediately, grabs ingredients, builds bowls & serves customers and delivery riders automatically, plus 0.5s restock, +75% earnings & +2,500/shift!",
        },
        quantumKitchen: {
          name: "Quantum Drone & Cyber Kitchen",
          desc: "3x ALL earnings, 2x delivery rewards, 0.2s drone prep & +5,000 EGP/shift!",
        },
        cairoMegaCorp: {
          name: "Osta Koshary Global Mega-Corp",
          desc: "5x ALL earnings, +100% combo, near-infinite patience & +10,000 EGP/shift!",
        },
        torshiBuffet: {
          name: "Self-Serve Torshi Buffet 🥒",
          desc: "Free pickles station keeps waiting customers 16% calmer per level!",
        },
        restaurantSize: {
          name: "Expand Restaurant Size 🏢",
          desc: "Upgrade from Street Cart → Shop → 2-Floor Restaurant → Chain (+15%/+32%/+55% prices)!",
        },
        waitingBenches: {
          name: "Waiting Benches 🪑",
          desc: "Slows customer patience drain by 15% per level.",
        },
        goldenLadle: {
          name: "Golden Ladle 🥄",
          desc: "Adds +12% cash profit to every bowl served per level.",
        },
        vipMagnet: {
          name: "VIP & Blogger Magnet 🌟",
          desc: "Increases VIP & Food Blogger customer chance by +15% per level.",
        },
        teaCart: {
          name: "Tea & Cane Juice 🍵",
          desc: "Boosts customer tips by +10% per level with refreshing drinks.",
        },
        neonSign: {
          name: "Neon Shop Sign 💡",
          desc: "Attracts more customers and boosts all cash earned by +10% per level.",
        },
      },

      helpers: {
        prepRefill: "Fresh Takleya!",
        prepAssist: "Sobey + {item}!",
        prepServe: "Sobey served order!",
        cashierCollect: "Paid #{num}! +{cash} EGP",
        deliveryBadge: "PHONE ORDER",
        deliveryReward: "VIP Delivery! +{cash} EGP",
        deliveryMissed: "Delivery Missed!",
        cashierLines: [
          "One sec Pasha, hot bowl coming!",
          "Best Koshary in all of Cairo!",
          "Fresh salsa simmering for you!",
          "Hang tight, made with love!",
        ],
      },

      topBar: {
        accountBtn: "👤 Account",
        questsBtn: "📋 Quests",
        dailyBtn: "📅 Daily",
        adRewardBtn: "📺 Ad Reward (+75 EGP)",
        chestBtn: "🎁 Chest (0/3 🔑)",
        expansionBtn: "📜 Recipes & Shop",
        radioMute: "📻 Mute",
      },
      mobileApp: {
        title: "📲 Koshary App",
        statusAvailable: "Online",
        waitingBody: "Waiting for orders...",
      },
      mobQuick: {
        sizeMed: "📏 Med",
        sizeTitle: "Change Bowl Size",
        takeawayTitle: "Takeaway Foil",
        teaTitle: "Mint Tea",
        happyTitle: "Happy Hour",
        legendaryTitle: "Legendary Hit",
        sabotageTitle: "Send Prank",
      },
      supplyTabApp: "📲 Orders",
      account: {
        title: "👤 Account & Cloud Save",
        usernameLabel: "Username:",
        usernamePlaceholder: "e.g. osta_karim",
        passwordLabel: "Password:",
        emailLabel: "Email (required):",
        sendOtpBtn: "📧 Code",
        otpLabel: "Verification Code (for new account):",
        loginBtn: "🔑 Log In",
        registerBtn: "✨ Sign Up",
        googleBtn: "Sign in with Google",
        forgotBtn: "🔄 Forgot Password?",
        resetTitle: "🔄 Reset Password via Email",
        resetEmailPlaceholder: "Linked Email (name@gmail.com)",
        resetOtpPlaceholder: "6-digit code sent to email",
        resetNewPassPlaceholder: "New Password",
        resetSubmitBtn: "✅ Update Password",
        cancelBtn: "Cancel",
        defaultName: "👤 Osta",
        idPrefix: "Your ID:",
        copyIdBtn: "📋 Copy ID",
        cloudSaveBtn: "☁️ Save to Cloud",
        cloudLoadBtn: "📥 Load from Cloud",
        linkEmailLabel: "📧 Link / Update Email (for password recovery):",
        linkEmailBtn: "💾 Link",
        addFriendLabel: "Add Friend by ID (e.g. OK-482910):",
        addFriendBtn: "➕ Add",
        logoutBtn: "🚪 Log Out",
      },
      chest: {
        tag: "🎁 Treasure Chest",
        title: "Mystery Chest!",
        openBtn: "🔓 Open Chest! (3 🔑)",
      },
      startModes: {
        blindBtn: "🧠 Blind Chef Mode",
        endlessBtn: "♾️ Infinity Mode",
        goldenBtn: "🏆 Golden Hour",
        chaosBtn: "🎲 Chaos Day",
        versusBtn: "⚔️ 1v1 Battle",
        accountBtn: "👤 Account",
      },
      visa: {
        tag: "💳 Visa POS Terminal",
        title: "Customer is paying by Visa!",
        cardBtn: "💳 Tap & Insert Visa Card into Terminal",
        inputLabel: "Enter amount to charge (exact or less):",
        chargeBtn: "✅ Charge Card",
      },
      daily: {
        tag: "📅 Daily Login Reward",
        title: "Welcome back, Osta!",
        claimBtn: "Claim Reward! 🎁",
        closeBtn: "Close",
      },
      quests: {
        title: "📋 Quests & Rewards",
        closeBtn: "Close",
        achTitle: "🏆 Career Quests (Cash + Keys + RP)",
        dailyTitle: "☀️ Daily Missions",
      },
      expansion: {
        title: "📜 Shop & Recipes Hub",
        closeBtn: "Close",
        menuPriceLabel: "💰 Menu Pricing:",
        recipesTitle: "🍳 Secret Recipes Album",
        leaderboardTitle: "🏆 Leaderboard (Top 5)",
      },
      versus: {
        tag: "⚔️ 1v1 Battle",
        title: "Who will you challenge?",
        desc: "Play live online against your friend or against Master Abou Tarek!",
        friendBtn: "🤝 vs Friend (Live Online)",
        aiBtn: "🤖 vs Master Abou Tarek (AI)",
        cancelBtn: "Cancel",
      },
      dayStats: {
        branchLabel: "Branch Income",
        spentLabel: "Expenses",
        netLabel: "Net Profit",
        reportBtn: "📊 Daily Report",
      },
      actionBar: {
        bowlSize: "📏 Size: Med (Q)",
        takeaway: "🥡 Takeaway (E)",
        mintTea: "🍵 Mint Tea",
        happyHour: "🏷️ Happy Hour",
        legendaryHit: "🎯 Legendary Hit (V)",
        sabotage: "💣 Send Prank! (0/5)",
      },

      reactions: {
        add: ["Tamam!", "Yalla!", "Helw!", "Zay El Fol!", "Ayooon!"],
        shatta: ["Shattaaa!", "Nar Ya Osta!", "Spicy!!"],
        takleya: ["Armasha!", "Crispy!", "Takleya!"],
        dessert: ["Sweet Treat!", "Helw Gedan!", "Royal Dessert!"],
        serveGreat: ["Meya Meya!", "Alf Hana!", "Osta Kbeer!", "Gamed Gedan!"],
        serveWrong: ["Msh Keda!", "La Ya Osta!", "Feen El Salsa?!"],
        impatient: ["Yalla Bsor'a!", "Ana Ga'an!", "Et'akhart!"],
      },
    },
  };

  let currentLang = localStorage.getItem(STORAGE_KEY) || "ar";
  if (!STRINGS[currentLang]) currentLang = "ar";

  function applyDocumentDir() {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = currentLang;
      document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
      document.title = STRINGS[currentLang].pageTitle;
    }
  }

  function format(str, params = {}) {
    return String(str).replace(/\{(\w+)\}/g, (_, k) =>
      params[k] !== undefined ? String(params[k]) : `{${k}}`
    );
  }

  function t(key, params = {}) {
    const dict = STRINGS[currentLang] || STRINGS.ar;
    const parts = key.split(".");
    let val = dict;
    for (const p of parts) {
      if (val && typeof val === "object" && p in val) {
        val = val[p];
      } else {
        val = null;
        break;
      }
    }
    if (val === null) return key;
    if (Array.isArray(val)) {
      return val[Math.floor(Math.random() * val.length)];
    }
    return format(val, params);
  }

  function setLang(lang) {
    if (!STRINGS[lang]) return currentLang;
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyDocumentDir();
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === "ar" ? "en" : "ar");
  }

  function getLang() {
    return currentLang;
  }

  function isRTL() {
    return currentLang === "ar";
  }

  function getFont(weight = 900, size = 14) {
    return `${weight} ${size}px "Cairo", "Tajawal", "Trebuchet MS", "Segoe UI", Tahoma, Arial, sans-serif`;
  }

  function applyDomTranslations() {
    applyDocumentDir();
    if (typeof document === "undefined" || !document.querySelectorAll) return;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      el.innerHTML = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      el.setAttribute("title", t(key));
    });
  }

  applyDocumentDir();

  return {
    t,
    setLang,
    toggleLang,
    getLang,
    isRTL,
    getFont,
    applyDomTranslations,
  };
})();
