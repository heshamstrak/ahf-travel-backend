import type { HotelCatalogEntry, HotelCatalogRoom } from "./types";

/**
 * The 3 explicitly mandatory properties, researched and documented in SOURCES.md. Every fact here
 * traces to a source in that file — do not add or adjust a value without updating it there too.
 *
 * Room categories are real, verified NAMES (see SOURCES.md for each one's source and confidence),
 * but none of the three properties' official room-spec pages were reachable (blocked / failed), so
 * no room below carries invented size/bed/occupancy numbers — every one imports as DRAFT.
 */
export const MANDATORY_HOTELS: HotelCatalogEntry[] = [
  {
    slug: "four-seasons-cairo", // pre-existing demo-era slug — enriched in place, see run.ts
    name: "Four Seasons Hotel Cairo at Nile Plaza",
    nameAr: "فندق فور سيزونز القاهرة في نايل بلازا",
    destinationSlug: "cairo",
    propertyType: "HOTEL",
    starRating: 5,
    addressLine: "1089 Corniche El Nil, Garden City, Cairo 11519, Egypt",
    governorate: "Cairo",
    district: "Garden City",
    websiteUrl: "https://www.fourseasons.com/caironp/",
    description:
      "Four Seasons Hotel Cairo at Nile Plaza sits on the Corniche in Garden City, on the banks of the Nile. The 30-storey property has 371 rooms and suites, three swimming pools, a spa with 13 treatment rooms, and nine food and beverage outlets across seven restaurants and five lounges. It opened in December 2004.",
    descriptionAr:
      "يقع فندق فور سيزونز القاهرة في نايل بلازا على كورنيش النيل في جاردن سيتي. يضم الفندق المكوّن من 30 طابقًا 371 غرفة وجناحًا، وثلاثة مسابح، ومنتجعًا صحيًا يحتوي على 13 غرفة علاج، وتسعة مطاعم ومقاهٍ موزعة على سبعة مطاعم وخمس صالات. افتُتح الفندق في ديسمبر 2004.",
    checkInTime: "14:00",
    checkOutTime: "12:00",
    amenities: ["3 swimming pools", "Full-service spa", "24-hour fitness centre", "7 restaurants", "5 lounges & bars"],
    amenitiesAr: ["3 حمامات سباحة", "منتجع صحي متكامل", "مركز لياقة بدنية على مدار الساعة", "7 مطاعم", "5 صالات وبارات"],
    internalContact: { phone: "+20 2 27917000" },
    status: "PUBLISHED",
    // Descriptions/occupancyNotes below are sourced from indexed snippets of the official
    // accommodations/luxury-suites pages (the pages themselves 403 to automated fetching — see
    // SOURCES.md) — real marketing copy, quoted/paraphrased, not invented. Still no sqm/bed-count/
    // occupancy number from any of the 12+ sources tried, so every room stays DRAFT.
    rooms: [
      {
        code: "nile-view-room",
        name: "Nile-View Room",
        nameAr: "غرفة بإطلالة على النيل",
        view: "Nile View",
        viewAr: "إطلالة على النيل",
        hasBalcony: true,
        description: "The entry-level river-facing room, with a private terrace and views over the Nile and the Cairo skyline.",
        descriptionAr: "الفئة الأساسية من الغرف المطلة على النهر، مع تراس خاص وإطلالة على النيل وأفق القاهرة.",
      },
      {
        code: "premium-nile-view-room",
        name: "Premium Nile-View Room",
        nameAr: "غرفة بريميوم بإطلالة على النيل",
        view: "Nile View",
        viewAr: "إطلالة على النيل",
        hasBalcony: true,
        description: "Designed by Pierre Yves Rochon, with a private terrace.",
        descriptionAr: "صممها بيير إيف روشون، وتضم تراسًا خاصًا.",
      },
      {
        code: "grand-nile-view-room",
        name: "Grand Nile-View Room",
        nameAr: "غرفة جراند بإطلالة على النيل",
        view: "Nile View",
        viewAr: "إطلالة على النيل",
        description: "Positioned by the hotel for a weekend escape or an extended city stay.",
        descriptionAr: "مخصصة من قِبل الفندق لقضاء عطلة نهاية أسبوع أو إقامة ممتدة في المدينة.",
      },
      {
        code: "pool-terrace-room",
        name: "Pool Terrace Room",
        nameAr: "غرفة بتراس على المسبح",
        view: "Pool View",
        viewAr: "إطلالة على المسبح",
        hasBalcony: true,
        description: "Close to the hotel's pool.",
        descriptionAr: "قريبة من مسبح الفندق.",
      },
      {
        code: "pool-terrace-suite",
        name: "Pool Terrace Suite",
        nameAr: "جناح بتراس على المسبح",
        view: "Nile View",
        viewAr: "إطلالة على النيل",
        hasBalcony: true,
        description: "A one-bedroom suite with a furnished terrace overlooking the Nile.",
        descriptionAr: "جناح بغرفة نوم واحدة مع تراس مفروش يطل على النيل.",
        occupancyNotes: "One-bedroom suite (per the official luxury-suites page; exact adult/child capacity and size not stated).",
        occupancyNotesAr: "جناح بغرفة نوم واحدة (حسب صفحة الأجنحة الفاخرة الرسمية؛ السعة الدقيقة للبالغين والأطفال والمساحة غير مؤكدة).",
      },
      {
        code: "premium-diplomatic-suite",
        name: "Premium Diplomatic Suite",
        nameAr: "جناح دبلوماسي بريميوم",
        hasBalcony: true,
        description: "A sixth-floor suite with a separate master bedroom and a terrace.",
        descriptionAr: "جناح في الطابق السادس مع غرفة نوم رئيسية منفصلة وتراس.",
        occupancyNotes: "Separate master bedroom, sixth floor (per the official luxury-suites page; exact adult/child capacity and size not stated).",
        occupancyNotesAr: "غرفة نوم رئيسية منفصلة، الطابق السادس (حسب صفحة الأجنحة الفاخرة الرسمية؛ السعة الدقيقة والمساحة غير مؤكدة).",
      },
      {
        code: "corniche-suite",
        name: "Corniche Suite",
        nameAr: "جناح الكورنيش",
        description: "Has floor-to-ceiling windows.",
        descriptionAr: "يضم نوافذ ممتدة من الأرضية حتى السقف.",
      },
    ],
  },
  {
    slug: "four-seasons-first-residence",
    name: "Four Seasons Hotel Cairo at The First Residence",
    nameAr: "فندق فور سيزونز القاهرة في ذا فيرست ريزيدنس",
    destinationSlug: "giza",
    propertyType: "HOTEL",
    starRating: 5,
    addressLine: "35 Giza Street, Giza 12311, Cairo, Egypt",
    governorate: "Giza",
    district: "Giza",
    websiteUrl: "https://www.fourseasons.com/cairofr/",
    description:
      "Four Seasons Hotel Cairo at The First Residence stands on Giza Street on the Nile's west bank, with views toward the Zoological and Botanical Gardens and, in the distance, the Great Pyramid. The 20-storey property has 262 rooms and suites, two swimming pools, and nine food and beverage outlets across five restaurants and four lounges. It opened in May 2000.",
    descriptionAr:
      "يقع فندق فور سيزونز القاهرة في ذا فيرست ريزيدنس في شارع الجيزة على الضفة الغربية لنهر النيل، وتطل بعض مناطقه على حديقة الحيوان والحديقة النباتية، وعلى الهرم الأكبر من بعيد. يضم الفندق المكوّن من 20 طابقًا 262 غرفة وجناحًا، ومسبحين، وتسعة مطاعم ومقاهٍ موزعة على خمسة مطاعم وأربع صالات. افتُتح الفندق في مايو 2000.",
    checkInTime: "14:00",
    checkOutTime: "12:00",
    amenities: ["2 swimming pools", "5 restaurants", "4 lounges & bars"],
    amenitiesAr: ["مسبحان", "5 مطاعم", "4 صالات وبارات"],
    internalContact: {},
    status: "PUBLISHED",
    rooms: [
      {
        code: "superior-room",
        name: "Superior Room",
        nameAr: "غرفة سوبيريور",
        description: "On the hotel's higher floors, with a work area and large windows — positioned by the hotel for business travellers.",
        descriptionAr: "في الطوابق العلوية من الفندق، مع منطقة عمل ونوافذ كبيرة، وموجهة من الفندق لرجال وسيدات الأعمال.",
      },
      {
        code: "deluxe-room",
        name: "Deluxe Room",
        nameAr: "غرفة ديلوكس",
        description: "An open floor plan with living and work areas in French Empire–style furnishings — popular with extended-stay guests, per the hotel.",
        descriptionAr: "تصميم مفتوح يضم منطقتي معيشة وعمل بأثاث على طراز الإمبراطورية الفرنسية، وهي الأكثر طلبًا للإقامات الطويلة وفقًا للفندق.",
      },
      { code: "premier-room", name: "Premier Room", nameAr: "غرفة بريمير" },
      {
        code: "premier-nile-room",
        name: "Premier Nile Room",
        nameAr: "غرفة بريمير بإطلالة على النيل",
        view: "Nile View",
        viewAr: "إطلالة على النيل",
        description: "A newer category with sweeping views of the Nile River, per the hotel's own announcement of the category.",
        descriptionAr: "فئة أحدث تتميز بإطلالات واسعة على نهر النيل، وفقًا لإعلان الفندق عن هذه الفئة.",
      },
      {
        code: "diplomatic-suite",
        name: "Diplomatic Suite",
        nameAr: "الجناح الدبلوماسي",
        hasBalcony: true,
        description: "A fifth-floor, family-oriented renovated suite with a large living room, a kitchenette and a private terrace.",
        descriptionAr: "جناح مجدد في الطابق الخامس وموجه للعائلات، بصالة معيشة واسعة ومطبخ صغير وتراس خاص.",
        occupancyNotes: "Large living room, kitchenette, fifth floor (per the hotel's official overview; exact adult/child capacity and size not stated).",
        occupancyNotesAr: "صالة معيشة واسعة، ومطبخ صغير، في الطابق الخامس (وفقًا للصفحة الرسمية للفندق؛ السعة الدقيقة والمساحة غير مؤكدة).",
      },
    ],
  },
  {
    slug: "calimera-blend-paradise-resort",
    name: "Calimera Blend Paradise Resort",
    nameAr: "منتجع كاليميرا بليند بارادايس",
    destinationSlug: "hurghada",
    propertyType: "RESORT",
    starRating: 5,
    addressLine: "20 KM Sahl Hasheesh Road, Hurghada, Red Sea, Egypt",
    governorate: "Red Sea",
    district: "Sahl Hasheesh",
    websiteUrl: "https://blendresorts.com/calimera-blend-paradise-resort/",
    description:
      "Calimera Blend Paradise Resort is an all-inclusive beach resort on the Sahl Hasheesh road south of Hurghada, about a 10-minute drive from Hurghada International Airport. The property spans 13 buildings with 407 rooms, four swimming pools, five restaurants and ten bars, plus a kids club and a dedicated teens lounge.",
    descriptionAr:
      "كاليميرا بليند بارادايس ريزورت منتجع شاطئي بنظام الشامل كليًا على طريق سهل حشيش جنوب الغردقة، على بُعد نحو 10 دقائق بالسيارة من مطار الغردقة الدولي. يتكوّن المنتجع من 13 مبنى يضم 407 غرف، وأربعة مسابح، وخمسة مطاعم وعشرة بارات، إضافةً إلى نادٍ للأطفال وصالة مخصصة للمراهقين.",
    checkInTime: "14:00",
    checkOutTime: "12:00",
    amenities: ["All-inclusive", "4 swimming pools", "5 restaurants", "10 bars", "Kids club", "Teens lounge", "Aqua park"],
    amenitiesAr: ["نظام الشامل كليًا", "4 حمامات سباحة", "5 مطاعم", "10 بارات", "نادي أطفال", "صالة مراهقين", "أكوا بارك"],
    internalContact: { phone: "065 34 60 435 / 065 34 60 436", email: "reservation@blendresorts.com" },
    status: "PUBLISHED",
    // Shared, property-wide facts from TripAdvisor's structured property-data field (not guest
    // reviews — see SOURCES.md): "satellite-TV & radio, individual adjustable air condition" in all
    // rooms; bathrooms have "bathtub, telephone, hairdryer, minibar, safe box, daily clean linen";
    // rooms additionally list "minibar, safe, electric kettle, walk-in shower, bath/shower,
    // complimentary toiletries". Applied to every room category below since the source states them
    // as property-wide, not room-specific — still not enough to satisfy bedType/occupancy/size, so
    // every room stays DRAFT, but this is real, sourced enrichment, not a guess.
    rooms: (
      [
        { code: "superior-room", name: "Superior Room", nameAr: "غرفة سوبيريور" },
        { code: "superior-family-suite", name: "Superior Family Suite", nameAr: "جناح عائلي سوبيريور" },
        { code: "deluxe-room", name: "Deluxe Room", nameAr: "غرفة ديلوكس" },
        {
          code: "family-room",
          name: "Family Room",
          nameAr: "غرفة عائلية",
          hasBalcony: true,
          // Verbatim per TripAdvisor's property-data field (not a review): "12 family rooms (1
          // terrace/balcony, 2 bedrooms, 1 kitchen, 1 bathroom)" — a real, sourced configuration,
          // just not expressible in the flat bedType/baseOccupancy columns without guessing a number.
          occupancyNotes: "2 bedrooms, 1 kitchen, 1 bathroom, with a terrace/balcony (per TripAdvisor's property data; exact adult/child capacity not stated by any source).",
          occupancyNotesAr: "غرفتا نوم، ومطبخ، وحمام واحد، مع شرفة/بلكونة (وفقًا لبيانات تريب أدفايزر؛ السعة الدقيقة للبالغين والأطفال غير مؤكدة من أي مصدر).",
        },
        { code: "calimera-family-suite", name: "Calimera Family Suite", nameAr: "جناح كاليميرا العائلي" },
        { code: "deluxe-family-suite", name: "Deluxe Family Suite", nameAr: "جناح عائلي ديلوكس" },
        { code: "deluxe-family-room", name: "Deluxe Family Room", nameAr: "غرفة عائلية ديلوكس" },
        {
          code: "premium-deluxe-junior-suite",
          name: "Premium Deluxe Junior Suite",
          nameAr: "جناح جونيور ديلوكس بريميوم",
          // TripAdvisor's property data separately counts "4 junior suites" at this property —
          // corroborates this category's existence rather than naming a distinct one.
        },
        { code: "family-suite", name: "Family Suite", nameAr: "جناح عائلي" },
        { code: "calimera-suite", name: "Calimera Suite", nameAr: "جناح كاليميرا" },
        { code: "deluxe-suite", name: "Deluxe Suite", nameAr: "جناح ديلوكس" },
        // New this pass — named and counted in TripAdvisor's structured property-data field
        // ("2 senior suites", "2 Presidential suites"), not previously surfaced by search snippets.
        { code: "senior-suite", name: "Senior Suite", nameAr: "جناح سينيور" },
        { code: "presidential-suite", name: "Presidential Suite", nameAr: "الجناح الرئاسي" },
      ] satisfies Array<Omit<HotelCatalogRoom, "features" | "featuresAr">>
    ).map((r) => ({
      ...r,
      features: ["Satellite TV", "Individually adjustable air conditioning", "Minibar", "Safe", "Electric kettle", "Walk-in shower or bathtub", "Complimentary toiletries"],
      featuresAr: ["تلفزيون عبر الأقمار الصناعية", "تكييف هواء قابل للتعديل الفردي", "ميني بار", "خزنة", "غلاية كهربائية", "دش أو حوض استحمام", "أدوات نظافة مجانية"],
    })),
  },
];
