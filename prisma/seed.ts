import { PrismaClient, OrderStatus, PaymentMethod, PaymentStatus, CouponType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding PIGGY PONG database...");

  // 1. Roles
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN", description: "Store administrator & manager" },
  });

  const customerRole = await prisma.role.upsert({
    where: { name: "CUSTOMER" },
    update: {},
    create: { name: "CUSTOMER", description: "Registered shopper" },
  });

  // 2. Users
  const adminPassword = await bcrypt.hash("Admin1234!", 12);
  const customerPassword = await bcrypt.hash("Customer1234!", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@piggypong.com" },
    update: {},
    create: {
      name: "PiggyPong Admin",
      email: "admin@piggypong.com",
      passwordHash: adminPassword,
      phone: "081-999-8888",
      roleId: adminRole.id,
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: "customer@piggypong.com" },
    update: {},
    create: {
      name: "Somchai Spinmaster",
      email: "customer@piggypong.com",
      passwordHash: customerPassword,
      phone: "089-123-4567",
      roleId: customerRole.id,
    },
  });

  // Address for demo customer
  const existingAddr = await prisma.address.findFirst({ where: { userId: customerUser.id } });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        userId: customerUser.id,
        label: "Home",
        fullName: "Somchai Spinmaster",
        phone: "089-123-4567",
        line1: "99/12 Rama 9 Road, Huai Khwang",
        district: "Huai Khwang",
        province: "Bangkok",
        postalCode: "10310",
        isDefault: true,
      },
    });
  }

  // 3. Categories (8 required categories)
  const categoryData = [
    { name: "Complete Rackets", slug: "complete-rackets", description: "Ready-to-play factory assembled rackets", sortOrder: 1 },
    { name: "Table Tennis Blades", slug: "blades", description: "All-wood, Carbon, ALC & ZLC offensive and allround blades", sortOrder: 2 },
    { name: "Table Tennis Rubbers", slug: "rubbers", description: "Inverted, short pips, long pips & anti-spin rubbers", sortOrder: 3 },
    { name: "Table Tennis Balls", slug: "balls", description: "ITTF approved 3-star ABS competition balls & training balls", sortOrder: 4 },
    { name: "Table Tennis Shoes", slug: "shoes", description: "High-grip court shoes engineered for lateral footwork", sortOrder: 5 },
    { name: "Table Tennis Tables", slug: "tables", description: "Tournament and club indoor/outdoor tables", sortOrder: 6 },
    { name: "Accessories", slug: "accessories", description: "Edge tapes, cases, glues, cleaners & nets", sortOrder: 7 },
    { name: "Clothing", slug: "clothing", description: "Breathable pro jerseys and shorts", sortOrder: 8 },
  ];

  const categories: Record<string, string> = {};
  for (const c of categoryData) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, sortOrder: c.sortOrder },
      create: c,
    });
    categories[c.slug] = cat.id;
  }

  // 4. Brands
  const brandData = [
    { name: "Butterfly", slug: "butterfly", country: "Japan", description: "World-leading Japanese table tennis equipment" },
    { name: "Stiga", slug: "stiga", country: "Sweden", description: "Legendary Swedish craftsmanship since 1944" },
    { name: "Donic", slug: "donic", country: "Germany", description: "German precision blades and Formula Donic rubbers" },
    { name: "Victas", slug: "victas", country: "Japan", description: "Modern Japanese pro equipment for aggressive play" },
    { name: "Xiom", slug: "xiom", country: "South Korea", description: "Innovative Korean tensors and carbon blades" },
    { name: "Yasaka", slug: "yasaka", country: "Japan/Sweden", description: "Iconic Rakza rubbers and Swedish wood blades" },
    { name: "DHS", slug: "dhs", country: "China", description: "Official Olympic ball & Hurricane rubber manufacturer" },
    { name: "Tibhar", slug: "tibhar", country: "Germany", description: "European tour-grade rubbers and blades" },
  ];

  const brands: Record<string, string> = {};
  for (const b of brandData) {
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { name: b.name, country: b.country, description: b.description },
      create: b,
    });
    brands[b.slug] = brand.id;
  }

  // 5. Products
  interface SeedProduct {
    name: string;
    slug: string;
    sku: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    categorySlug: string;
    brandSlug: string;
    images: string[];
    isBestSeller?: boolean;
    isNewArrival?: boolean;
    attributes?: {
      bladeSpeedClass?: string;
      plyCount?: number;
      bladeComposition?: string;
      handleOptions?: string;
      playStyle?: string;
      rubberType?: string;
      spongeThickness?: string;
      spongeHardness?: string;
      speedRating?: number;
      spinRating?: number;
      controlRating?: number;
      weightGrams?: number;
    };
    variants: { name: string; sku: string; priceDelta?: number; handleType?: string; color?: string; thickness?: string; qty: number }[];
  }

  const productsToSeed: SeedProduct[] = [
    // BLADES
    {
      name: "Butterfly Viscaria ALC",
      slug: "butterfly-viscaria-alc",
      sku: "BTF-BLD-VIS",
      description: "ไม้ประกอบระดับตำนานที่แชมป์โลกเลือกใช้ ผสาน Arylate-Carbon ให้ความสมดุลระหว่างความเร็วสูงและฟีลลิ่งการจับลูกที่แม่นยำ",
      price: 5990,
      compareAtPrice: 6400,
      categorySlug: "blades",
      brandSlug: "butterfly",
      images: ["/images/products/blade-alc.svg"],
      isBestSeller: true,
      attributes: {
        bladeSpeedClass: "OFF+",
        plyCount: 7,
        bladeComposition: "ALC",
        handleOptions: "FL,ST",
        playStyle: "Offensive",
        speedRating: 94,
        spinRating: 88,
        controlRating: 78,
        weightGrams: 87,
      },
      variants: [
        { name: "FL (Flared)", sku: "BTF-BLD-VIS-FL", handleType: "FL", qty: 14 },
        { name: "ST (Straight)", sku: "BTF-BLD-VIS-ST", handleType: "ST", qty: 6 },
      ],
    },
    {
      name: "Butterfly Timo Boll ALC",
      slug: "butterfly-timo-boll-alc",
      sku: "BTF-BLD-TBA",
      description: "ไม้ Arylate-Carbon ยอดนิยมสำหรับการท็อปสปินใกล้และกลางโต๊ะ ให้วิถีลูกโค้งคมและคุมทิศทางได้ยอดเยี่ยม",
      price: 5650,
      categorySlug: "blades",
      brandSlug: "butterfly",
      images: ["/images/products/blade-alc.svg"],
      isBestSeller: true,
      attributes: {
        bladeSpeedClass: "OFF",
        plyCount: 7,
        bladeComposition: "ALC",
        handleOptions: "FL,ST,AN",
        playStyle: "Offensive",
        speedRating: 90,
        spinRating: 90,
        controlRating: 82,
        weightGrams: 86,
      },
      variants: [
        { name: "FL (Flared)", sku: "BTF-BLD-TBA-FL", handleType: "FL", qty: 10 },
        { name: "ST (Straight)", sku: "BTF-BLD-TBA-ST", handleType: "ST", qty: 5 },
        { name: "AN (Anatomic)", sku: "BTF-BLD-TBA-AN", handleType: "AN", qty: 3 },
      ],
    },
    {
      name: "Stiga Cybershape Carbon",
      slug: "stiga-cybershape-carbon",
      sku: "STG-BLD-CYB",
      description: "นวัตกรรมหัวไม้ทรงหกเหลี่ยมที่ขยาย Sweet Spot ให้ใหญ่ขึ้นอย่างชัดเจน พร้อมชั้นคาร์บอนภายในเพื่อพลังบุกเต็มพิกัด",
      price: 6890,
      categorySlug: "blades",
      brandSlug: "stiga",
      images: ["/images/products/blade-cybershape.svg"],
      isNewArrival: true,
      attributes: {
        bladeSpeedClass: "OFF+",
        plyCount: 7,
        bladeComposition: "Carbon",
        handleOptions: "FL,ST",
        playStyle: "Offensive",
        speedRating: 95,
        spinRating: 87,
        controlRating: 79,
        weightGrams: 85,
      },
      variants: [
        { name: "FL (Flared)", sku: "STG-BLD-CYB-FL", handleType: "FL", qty: 8 },
        { name: "ST (Straight)", sku: "STG-BLD-CYB-ST", handleType: "ST", qty: 4 },
      ],
    },
    {
      name: "Victas ZX-Gear In",
      slug: "victas-zx-gear-in",
      sku: "VIC-BLD-ZXI",
      description: "ไม้ Inner Zexion Carbon จากญี่ปุ่น ให้ความนุ่มนวลขณะตีเบาและดีดตัวแรงเมื่อออกแรงบุกเต็มวง",
      price: 4490,
      categorySlug: "blades",
      brandSlug: "victas",
      images: ["/images/products/blade-zlc.svg"],
      isNewArrival: true,
      attributes: {
        bladeSpeedClass: "OFF",
        plyCount: 7,
        bladeComposition: "ZLC",
        handleOptions: "FL,ST",
        playStyle: "Offensive",
        speedRating: 88,
        spinRating: 91,
        controlRating: 85,
        weightGrams: 88,
      },
      variants: [
        { name: "FL (Flared)", sku: "VIC-BLD-ZXI-FL", handleType: "FL", qty: 9 },
        { name: "ST (Straight)", sku: "VIC-BLD-ZXI-ST", handleType: "ST", qty: 4 },
      ],
    },
    {
      name: "Donic Ovtcharov True Carbon",
      slug: "donic-ovtcharov-true-carbon",
      sku: "DON-BLD-OTC",
      description: "ไม้คาร์บอน 5+2 ชั้น ออกแบบร่วมกับ Dimitrij Ovtcharov สำหรับเกมบุกท็อปสปินความเร็วสูง",
      price: 3890,
      categorySlug: "blades",
      brandSlug: "donic",
      images: ["/images/products/blade-carbon.svg"],
      attributes: {
        bladeSpeedClass: "OFF",
        plyCount: 7,
        bladeComposition: "Carbon",
        handleOptions: "FL,ST",
        playStyle: "Offensive",
        speedRating: 91,
        spinRating: 86,
        controlRating: 80,
        weightGrams: 88,
      },
      variants: [
        { name: "FL (Flared)", sku: "DON-BLD-OTC-FL", handleType: "FL", qty: 11 },
        { name: "ST (Straight)", sku: "DON-BLD-OTC-ST", handleType: "ST", qty: 3 },
      ],
    },
    {
      name: "Yasaka Sweden Extra",
      slug: "yasaka-sweden-extra",
      sku: "YAS-BLD-SWE",
      description: "ไม้ธรรมชาติ 5 ชั้นผลิตในสวีเดน ฟีลลิ่งนุ่มนวล คอนโทรลยอดเยี่ยม เหมาะทั้งผู้เล่นเริ่มต้นและสายคอนโทรลบุก",
      price: 1690,
      categorySlug: "blades",
      brandSlug: "yasaka",
      images: ["/images/products/blade-wood.svg"],
      isBestSeller: true,
      attributes: {
        bladeSpeedClass: "ALL+",
        plyCount: 5,
        bladeComposition: "Wood",
        handleOptions: "FL,ST,AN",
        playStyle: "Allround",
        speedRating: 74,
        spinRating: 86,
        controlRating: 93,
        weightGrams: 84,
      },
      variants: [
        { name: "FL (Flared)", sku: "YAS-BLD-SWE-FL", handleType: "FL", qty: 20 },
        { name: "ST (Straight)", sku: "YAS-BLD-SWE-ST", handleType: "ST", qty: 8 },
        { name: "AN (Anatomic)", sku: "YAS-BLD-SWE-AN", handleType: "AN", qty: 5 },
      ],
    },

    // RUBBERS
    {
      name: "Butterfly Tenergy 05",
      slug: "butterfly-tenergy-05",
      sku: "BTF-RUB-T05",
      description: "ยาง High Tension Spring Sponge ระดับตำนาน ให้ความหมุนสูงสุดและวิถีลูกโค้งคมสำหรับเกมบุกท็อปสปิน",
      price: 2590,
      categorySlug: "rubbers",
      brandSlug: "butterfly",
      images: ["/images/products/rubber-red.svg"],
      isBestSeller: true,
      attributes: {
        playStyle: "Offensive",
        rubberType: "Inverted",
        spongeThickness: "1.9mm,2.1mm",
        spongeHardness: "Hard",
        speedRating: 92,
        spinRating: 96,
        controlRating: 78,
      },
      variants: [
        { name: "Red / 2.1mm", sku: "BTF-RUB-T05-R21", color: "Red", thickness: "2.1mm", qty: 18 },
        { name: "Black / 2.1mm", sku: "BTF-RUB-T05-B21", color: "Black", thickness: "2.1mm", qty: 16 },
        { name: "Red / 1.9mm", sku: "BTF-RUB-T05-R19", color: "Red", thickness: "1.9mm", qty: 8 },
        { name: "Black / 1.9mm", sku: "BTF-RUB-T05-B19", color: "Black", thickness: "1.9mm", qty: 7 },
      ],
    },
    {
      name: "Butterfly Dignics 09C",
      slug: "butterfly-dignics-09c",
      sku: "BTF-RUB-D09C",
      description: "ยางกึ่งเหนียว (Hybrid Tacky) ผสาน Spring Sponge X ให้ทั้งความหมุนจัดจ้านและสปีดแรงในลูกบุกแรก",
      price: 2990,
      categorySlug: "rubbers",
      brandSlug: "butterfly",
      images: ["/images/products/rubber-black.svg"],
      isNewArrival: true,
      attributes: {
        playStyle: "Offensive",
        rubberType: "Inverted",
        spongeThickness: "2.1mm",
        spongeHardness: "Extra Hard",
        speedRating: 93,
        spinRating: 98,
        controlRating: 76,
      },
      variants: [
        { name: "Red / 2.1mm", sku: "BTF-RUB-D09C-R21", color: "Red", thickness: "2.1mm", qty: 12 },
        { name: "Black / 2.1mm", sku: "BTF-RUB-D09C-B21", color: "Black", thickness: "2.1mm", qty: 15 },
      ],
    },
    {
      name: "DHS Hurricane 3 Neo",
      slug: "dhs-hurricane-3-neo",
      sku: "DHS-RUB-H3N",
      description: "ยางหน้าเหนียวสไตล์จีนยอดนิยมระดับโลก ให้ลูกเสิร์ฟและลูกท็อปสปินที่มีพลังหมุนสูงและวิถีลูกต่ำ",
      price: 890,
      categorySlug: "rubbers",
      brandSlug: "dhs",
      images: ["/images/products/rubber-black.svg"],
      isBestSeller: true,
      attributes: {
        playStyle: "Offensive",
        rubberType: "Inverted",
        spongeThickness: "2.15mm",
        spongeHardness: "Hard",
        speedRating: 84,
        spinRating: 95,
        controlRating: 82,
      },
      variants: [
        { name: "Red / 2.15mm", sku: "DHS-RUB-H3N-R21", color: "Red", thickness: "2.15mm", qty: 22 },
        { name: "Black / 2.15mm", sku: "DHS-RUB-H3N-B21", color: "Black", thickness: "2.15mm", qty: 25 },
      ],
    },
    {
      name: "Xiom Vega Europe",
      slug: "xiom-vega-europe",
      sku: "XIO-RUB-VGE",
      description: "ยางเทนเซอร์ฟองน้ำนุ่มเสียงใส เล่นง่าย คอนโทรลสูง เหมาะสำหรับแบ็คแฮนด์และผู้เล่นที่ต้องการความแม่นยำ",
      price: 1190,
      categorySlug: "rubbers",
      brandSlug: "xiom",
      images: ["/images/products/rubber-red.svg"],
      isBestSeller: true,
      attributes: {
        playStyle: "Allround",
        rubberType: "Inverted",
        spongeThickness: "2.0mm,MAX",
        spongeHardness: "Soft",
        speedRating: 83,
        spinRating: 88,
        controlRating: 90,
      },
      variants: [
        { name: "Red / 2.0mm", sku: "XIO-RUB-VGE-R20", color: "Red", thickness: "2.0mm", qty: 14 },
        { name: "Black / 2.0mm", sku: "XIO-RUB-VGE-B20", color: "Black", thickness: "2.0mm", qty: 14 },
        { name: "Red / MAX", sku: "XIO-RUB-VGE-RMAX", color: "Red", thickness: "MAX", qty: 10 },
        { name: "Black / MAX", sku: "XIO-RUB-VGE-BMAX", color: "Black", thickness: "MAX", qty: 10 },
      ],
    },
    {
      name: "Yasaka Rakza 7",
      slug: "yasaka-rakza-7",
      sku: "YAS-RUB-RK7",
      description: "ยางหน้ายางธรรมชาติสมดุลสูง ทนทาน เกาะลูกดีเยี่ยมทั้งการท็อปสปินและบล็อก",
      price: 1450,
      categorySlug: "rubbers",
      brandSlug: "yasaka",
      images: ["/images/products/rubber-red.svg"],
      attributes: {
        playStyle: "Offensive",
        rubberType: "Inverted",
        spongeThickness: "2.0mm,MAX",
        spongeHardness: "Medium",
        speedRating: 88,
        spinRating: 91,
        controlRating: 86,
      },
      variants: [
        { name: "Red / MAX", sku: "YAS-RUB-RK7-RMAX", color: "Red", thickness: "MAX", qty: 12 },
        { name: "Black / MAX", sku: "YAS-RUB-RK7-BMAX", color: "Black", thickness: "MAX", qty: 12 },
      ],
    },
    {
      name: "Tibhar Grass D.TecS",
      slug: "tibhar-grass-dtecs",
      sku: "TIB-RUB-GDT",
      description: "ยางเม็ดยาวระดับโปรสำหรับสายรับและบล็อกชิดโต๊ะ สร้างลูกเอฟเฟกต์หลอกคู่ต่อสู้ได้สูงสุด",
      price: 1590,
      categorySlug: "rubbers",
      brandSlug: "tibhar",
      images: ["/images/products/rubber-pips.svg"],
      attributes: {
        playStyle: "Defensive",
        rubberType: "Long Pips",
        spongeThickness: "OX,1.2mm",
        spongeHardness: "Soft",
        speedRating: 60,
        spinRating: 72,
        controlRating: 89,
      },
      variants: [
        { name: "Red / OX", sku: "TIB-RUB-GDT-ROX", color: "Red", thickness: "OX", qty: 6 },
        { name: "Black / OX", sku: "TIB-RUB-GDT-BOX", color: "Black", thickness: "OX", qty: 6 },
        { name: "Red / 1.2mm", sku: "TIB-RUB-GDT-R12", color: "Red", thickness: "1.2mm", qty: 4 },
        { name: "Black / 1.2mm", sku: "TIB-RUB-GDT-B12", color: "Black", thickness: "1.2mm", qty: 4 },
      ],
    },

    // COMPLETE RACKETS
    {
      name: "Stiga Pro Carbon Complete Racket",
      slug: "stiga-pro-carbon-complete",
      sku: "STG-CMP-PRO",
      description: "ไม้สำเร็จรูปพร้อมเล่นเกรดแข่งขัน ด้ามจับ Flared พร้อมยาง ITTF Approved ทั้งสองด้าน",
      price: 2490,
      compareAtPrice: 2890,
      categorySlug: "complete-rackets",
      brandSlug: "stiga",
      images: ["/images/products/complete-racket.svg"],
      isBestSeller: true,
      attributes: {
        playStyle: "Offensive",
        speedRating: 85,
        spinRating: 84,
        controlRating: 82,
      },
      variants: [{ name: "FL Standard", sku: "STG-CMP-PRO-FL", handleType: "FL", qty: 15 }],
    },

    // BALLS
    {
      name: "Butterfly R40+ 3-Star Balls (6 pcs)",
      slug: "butterfly-r40-3star-6pcs",
      sku: "BTF-BAL-R40",
      description: "ลูกปิงปอง 3 ดาวมาตรฐาน ITTF กลมสมดุลสูง กระดอนสม่ำเสมอ ทนทานต่อการตีหนัก",
      price: 450,
      categorySlug: "balls",
      brandSlug: "butterfly",
      images: ["/images/products/balls.svg"],
      isBestSeller: true,
      variants: [{ name: "White / 6 Balls", sku: "BTF-BAL-R40-6", qty: 45 }],
    },

    // SHOES
    {
      name: "Butterfly Lezoline Rifones",
      slug: "butterfly-lezoline-rifones",
      sku: "BTF-SHO-RIF",
      description: "รองเท้าเทเบิลเทนนิสระดับโปร ยึดเกาะพื้นคอร์ทดีเยี่ยม ซัพพอร์ตข้อเท้าและการสไลด์ด้านข้าง",
      price: 4290,
      categorySlug: "shoes",
      brandSlug: "butterfly",
      images: ["/images/products/shoes.svg"],
      isNewArrival: true,
      variants: [
        { name: "Black/Red EU 41", sku: "BTF-SHO-RIF-41", qty: 5 },
        { name: "Black/Red EU 42", sku: "BTF-SHO-RIF-42", qty: 7 },
        { name: "Black/Red EU 43", sku: "BTF-SHO-RIF-43", qty: 4 },
      ],
    },

    // TABLES
    {
      name: "Stiga Expert Roller CSS 25mm",
      slug: "stiga-expert-roller-css",
      sku: "STG-TBL-EXP",
      description: "โต๊ะปิงปองมาตรฐานแข่งขัน ITTF หน้าท็อปหนา 25 มม. พับเก็บได้สะดวกพร้อมล้อล็อก",
      price: 34900,
      categorySlug: "tables",
      brandSlug: "stiga",
      images: ["/images/products/table.svg"],
      variants: [{ name: "Blue 25mm ITTF", sku: "STG-TBL-EXP-BLU", qty: 3 }],
    },

    // ACCESSORIES
    {
      name: "Piggy Pong Pro Racket Hard Case",
      slug: "piggy-pong-pro-hard-case",
      sku: "PGP-ACC-CASE",
      description: "กระเป๋าใส่ไม้ปิงปองทรงแข็งกันกระแทก จุไม้ได้ 2 อันพร้อมช่องใส่ลูก 3 ลูก",
      price: 690,
      categorySlug: "accessories",
      brandSlug: "donic",
      images: ["/images/products/case.svg"],
      variants: [{ name: "Matte Black / Red", sku: "PGP-ACC-CASE-BK", qty: 30 }],
    },
    {
      name: "Butterfly Free Chack II Glue (90ml)",
      slug: "butterfly-free-chack-ii",
      sku: "BTF-ACC-FC2",
      description: "กาวน้ำสูตรมาตรฐาน ITTF ปลอดสารระเหย ติดแน่น ลอกทำความสะอาดง่ายไม่ทำลายหน้าไม้",
      price: 590,
      categorySlug: "accessories",
      brandSlug: "butterfly",
      images: ["/images/products/glue.svg"],
      variants: [{ name: "90ml Bottle", sku: "BTF-ACC-FC2-90", qty: 24 }],
    },

    // CLOTHING
    {
      name: "Victas V-GS220 Pro Jersey",
      slug: "victas-vgs220-pro-jersey",
      sku: "VIC-CLO-GS220",
      description: "เสื้อแข่งเทเบิลเทนนิสผ้าไมโครไฟเบอร์ระบายอากาศดีเยี่ยม น้ำหนักเบา คล่องตัวทุกการเคลื่อนไหว",
      price: 1390,
      categorySlug: "clothing",
      brandSlug: "victas",
      images: ["/images/products/jersey.svg"],
      isNewArrival: true,
      variants: [
        { name: "Size M", sku: "VIC-CLO-GS220-M", qty: 10 },
        { name: "Size L", sku: "VIC-CLO-GS220-L", qty: 12 },
        { name: "Size XL", sku: "VIC-CLO-GS220-XL", qty: 6 },
      ],
    },
  ];

  const createdProducts: Record<string, { id: string; price: number; variantId?: string }> = {};

  for (const p of productsToSeed) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      const firstVariant = await prisma.productVariant.findFirst({ where: { productId: existing.id } });
      createdProducts[p.slug] = { id: existing.id, price: Number(existing.price), variantId: firstVariant?.id };
      continue;
    }

    const created = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        images: p.images,
        isBestSeller: p.isBestSeller ?? false,
        isNewArrival: p.isNewArrival ?? false,
        categoryId: categories[p.categorySlug],
        brandId: brands[p.brandSlug],
        attributes: p.attributes ? { create: p.attributes } : undefined,
      },
    });

    let firstVariantId: string | undefined;
    for (const v of p.variants) {
      const variant = await prisma.productVariant.create({
        data: {
          productId: created.id,
          name: v.name,
          sku: v.sku,
          priceDelta: v.priceDelta ?? 0,
          handleType: v.handleType ?? null,
          color: v.color ?? null,
          thickness: v.thickness ?? null,
        },
      });
      if (!firstVariantId) firstVariantId = variant.id;

      await prisma.inventory.create({
        data: {
          productId: created.id,
          variantId: variant.id,
          quantity: v.qty,
          lowStockThreshold: 5,
        },
      });
    }

    createdProducts[p.slug] = { id: created.id, price: p.price, variantId: firstVariantId };
  }

  // 6. Shipping Methods
  const standardShipping = await prisma.shippingMethod.upsert({
    where: { name: "Standard EMS" },
    update: {},
    create: {
      name: "Standard EMS",
      description: "จัดส่งด่วนไปรษณีย์ไทยทั่วประเทศ",
      baseCost: 60,
      estimatedDays: "2-3 วันทำการ",
    },
  });

  await prisma.shippingMethod.upsert({
    where: { name: "Express Courier" },
    update: {},
    create: {
      name: "Express Courier",
      description: "จัดส่งด่วนพิเศษ Flash / Kerry Express",
      baseCost: 120,
      estimatedDays: "1-2 วันทำการ",
    },
  });

  await prisma.shippingMethod.upsert({
    where: { name: "Store Pickup (Bangkok)" },
    update: {},
    create: {
      name: "Store Pickup (Bangkok)",
      description: "รับสินค้าด้วยตนเองที่สาขาพระราม 9",
      baseCost: 0,
      estimatedDays: "รับได้ภายในวันเดียวกัน",
    },
  });

  // 7. Coupons
  await prisma.coupon.upsert({
    where: { code: "PIGGY10" },
    update: {},
    create: {
      code: "PIGGY10",
      description: "ส่วนลด 10% เมื่อสั่งซื้อครบ ฿1,000",
      type: CouponType.PERCENTAGE,
      value: 10,
      minOrderAmount: 1000,
      maxUses: 500,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "SAVE200" },
    update: {},
    create: {
      code: "SAVE200",
      description: "ลดทันที ฿200 เมื่อสั่งซื้อครบ ฿2,500",
      type: CouponType.FIXED,
      value: 200,
      minOrderAmount: 2500,
      maxUses: 200,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "FREESHIP" },
    update: {},
    create: {
      code: "FREESHIP",
      description: "จัดส่งฟรีเมื่อสั่งซื้อครบ ฿1,500",
      type: CouponType.FREE_SHIPPING,
      value: 0,
      minOrderAmount: 1500,
    },
  });

  // 8. Banners
  const bannerCount = await prisma.banner.count();
  if (bannerCount === 0) {
    await prisma.banner.createMany({
      data: [
        {
          title: "FIND YOUR GAME. BUILD YOUR RACKET.",
          subtitle: "ประกอบไม้ปิงปองระดับโปรด้วยตัวเอง พร้อมบริการตัด-ติดยางฟรี",
          imageUrl: "/images/hero-racket.png",
          linkUrl: "/custom-racket",
          position: "HERO",
          sortOrder: 1,
        },
        {
          title: "CUSTOM PRO BUNDLE — ลดทันที 10%",
          subtitle: "ใช้โค้ด PIGGY10 เมื่อสั่งซื้อไม้ประกอบพร้อมยางครบ ฿1,000 ขึ้นไป",
          imageUrl: "/images/hero-racket.png",
          linkUrl: "/shop",
          position: "PROMO",
          sortOrder: 2,
        },
      ],
    });
  }

  // 9. Demo Reviews
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0 && createdProducts["butterfly-viscaria-alc"]) {
    await prisma.review.createMany({
      data: [
        {
          productId: createdProducts["butterfly-viscaria-alc"].id,
          userId: customerUser.id,
          rating: 5,
          comment: "ไม้แท้ส่งไวมากครับ งานตัดติดยางจากร้านเนี๊ยบสุดๆ ฟีลลิ่งบุกคมมาก",
        },
        {
          productId: createdProducts["butterfly-tenergy-05"].id,
          userId: customerUser.id,
          rating: 5,
          comment: "เกาะลูกดีมาก ท็อปสปินลูกมุดโต๊ะดีสมคำร่ำลือ",
        },
      ],
    });
  }

  // 10. Demo Orders for Admin Dashboard
  const orderCount = await prisma.order.count();
  if (orderCount === 0 && createdProducts["butterfly-viscaria-alc"]) {
    const viscaria = createdProducts["butterfly-viscaria-alc"];
    const t05 = createdProducts["butterfly-tenergy-05"];

    await prisma.order.create({
      data: {
        orderNumber: "PP-202612-0001",
        userId: customerUser.id,
        status: OrderStatus.DELIVERED,
        subtotal: 5990 + 2590,
        discountAmount: 0,
        shippingCost: 60,
        totalAmount: 8640,
        shippingMethodId: standardShipping.id,
        trackingNumber: "TH1234567890",
        shippingName: "Somchai Spinmaster",
        shippingPhone: "089-123-4567",
        shippingAddress: "99/12 Rama 9 Road, Huai Khwang, Bangkok 10310",
        items: {
          create: [
            {
              productId: viscaria.id,
              variantId: viscaria.variantId,
              title: "Butterfly Viscaria ALC (FL)",
              quantity: 1,
              unitPrice: 5990,
              totalPrice: 5990,
            },
            {
              productId: t05.id,
              variantId: t05.variantId,
              title: "Butterfly Tenergy 05 (Red / 2.1mm)",
              quantity: 1,
              unitPrice: 2590,
              totalPrice: 2590,
            },
          ],
        },
        payments: {
          create: {
            method: PaymentMethod.PROMPTPAY,
            status: PaymentStatus.VERIFIED,
            amount: 8640,
            transactionRef: "DEMO-PP-0001",
            verifiedAt: new Date(),
          },
        },
      },
    });
  }

  console.log("Seed completed! Admin: admin@piggypong.com / Admin1234! | Customer: customer@piggypong.com / Customer1234!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
