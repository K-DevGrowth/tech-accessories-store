import type {
  Brand,
  Category,
  Product,
  ProductImage,
  ProductVariant,
} from "@/db/schema/catalog";
import type { Review } from "@/db/schema/engagement";

export type SortOption = "featured" | "price-asc" | "price-desc";

export interface ProductReviewWithUser extends Review {
  user: { name: string };
}

export interface ProductWithDetails extends Product {
  category: Category;
  brand: Brand;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews?: ProductReviewWithUser[];
}

const SAMPLE_DATE = new Date("2026-01-01T00:00:00.000Z");

export const SAMPLE_CATEGORIES: Category[] = [
  {
    id: 1,
    slug: "sac-gan",
    name: "Sạc GaN",
    sortOrder: 1,
    createdAt: SAMPLE_DATE,
  },
  {
    id: 2,
    slug: "pin-du-phong",
    name: "Pin dự phòng",
    sortOrder: 2,
    createdAt: SAMPLE_DATE,
  },
  {
    id: 3,
    slug: "am-thanh",
    name: "Âm thanh",
    sortOrder: 3,
    createdAt: SAMPLE_DATE,
  },
  {
    id: 4,
    slug: "cap-hub",
    name: "Cáp & Hub",
    sortOrder: 4,
    createdAt: SAMPLE_DATE,
  },
  {
    id: 5,
    slug: "xe-hoi",
    name: "Xe hơi",
    sortOrder: 5,
    createdAt: SAMPLE_DATE,
  },
];

export const SAMPLE_BRANDS: Brand[] = [
  { id: 1, slug: "baseus", name: "Baseus", createdAt: SAMPLE_DATE },
  { id: 2, slug: "anker", name: "Anker", createdAt: SAMPLE_DATE },
  { id: 3, slug: "ugreen", name: "Ugreen", createdAt: SAMPLE_DATE },
];

const categoryById = (id: number) =>
  SAMPLE_CATEGORIES.find((c) => c.id === id) ?? SAMPLE_CATEGORIES[0];

const brandById = (id: number) =>
  SAMPLE_BRANDS.find((b) => b.id === id) ?? SAMPLE_BRANDS[0];

export const TECH_PRODUCTS: ProductWithDetails[] = [
  {
    id: 1,
    slug: "cu-sac-gan6-pro-140w-4-cong",
    name: "Củ sạc GaN6 Pro 140W 4 Cổng",
    nameNormalized: "cu sac gan6 pro 140w 4 cong",
    description:
      'Chuẩn sạc PD 3.1, cấp nguồn MacBook Pro 16" cùng lúc 3 thiết bị phụ kiện.',
    categoryId: 1,
    brandId: 1,
    isActive: true,
    minPrice: 1490000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(1),
    brand: brandById(1),
    images: [
      {
        id: 1,
        productId: 1,
        url: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
        alt: "Củ sạc GaN6 Pro 140W 4 Cổng",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 101,
        productId: 1,
        sku: "TG-GAN140-BLK",
        attributes: { "Công suất": "140W PD 3.1", Màu: "Đen" },
        price: 1490000,
        stock: 24,
        imageUrl: null,
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
    reviews: [
      {
        id: 1,
        userId: "user-1",
        productId: 1,
        orderId: 1001,
        rating: 5,
        comment:
          "Sạc MacBook Pro 16 ổn định, cắm thêm điện thoại và tai nghe cùng lúc vẫn mát.",
        isHidden: false,
        createdAt: new Date("2026-02-10T09:00:00.000Z"),
        user: { name: "Minh Tuấn" },
      },
      {
        id: 2,
        userId: "user-2",
        productId: 1,
        orderId: 1002,
        rating: 4,
        comment: "Chân cắm gập gọn tiện bỏ balo, hoàn thiện chắc tay.",
        isHidden: false,
        createdAt: new Date("2026-02-18T14:30:00.000Z"),
        user: { name: "Hoàng Nam" },
      },
      {
        id: 3,
        userId: "user-3",
        productId: 1,
        orderId: 1003,
        rating: 2,
        comment: "Đánh giá bị ẩn để kiểm tra lọc isHidden.",
        isHidden: true,
        createdAt: new Date("2026-02-20T08:00:00.000Z"),
        user: { name: "Ẩn danh" },
      },
    ],
  },
  {
    id: 2,
    slug: "pin-sac-du-phong-blade-hd-100w",
    name: "Pin sạc dự phòng Blade HD 100W Siêu mỏng",
    nameNormalized: "pin sac du phong blade hd 100w sieu mong",
    description:
      "Vỏ hợp kim nhôm mỏng 18mm, màn hình LED đo công suất sạc theo thời gian thực.",
    categoryId: 2,
    brandId: 2,
    isActive: true,
    minPrice: 1690000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(2),
    brand: brandById(2),
    images: [
      {
        id: 2,
        productId: 2,
        url: "/images/powerbank.jpg",
        alt: "Pin sạc dự phòng Blade HD 100W Siêu mỏng",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 201,
        productId: 2,
        sku: "TG-BLADE100-BLK",
        attributes: { "Dung lượng": "20.000mAh", "Công suất": "100W" },
        price: 1690000,
        stock: 15,
        imageUrl: "/images/powerbank.jpg",
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
    reviews: [
      {
        id: 4,
        userId: "user-4",
        productId: 2,
        orderId: 1004,
        rating: 5,
        comment:
          "Mỏng 18mm bỏ ngăn laptop rất vừa, màn hình hiện đúng công suất sạc thực tế.",
        isHidden: false,
        createdAt: new Date("2026-02-22T11:15:00.000Z"),
        user: { name: "Gia Huy" },
      },
    ],
  },
  {
    id: 3,
    slug: "tai-nghe-anc-bowie-h1-pro",
    name: "Tai nghe chống ồn chủ động ANC Bowie H1 Pro",
    nameNormalized: "tai nghe chong on chu dong anc bowie h1 pro",
    description:
      "Triệt tiêu tạp âm Hybrid ANC -48dB, chuẩn âm thanh Hi-Res LHDC, pin 80 giờ.",
    categoryId: 3,
    brandId: 1,
    isActive: true,
    minPrice: 1350000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(3),
    brand: brandById(1),
    images: [
      {
        id: 3,
        productId: 3,
        url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        alt: "Tai nghe chống ồn chủ động ANC Bowie H1 Pro",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 301,
        productId: 3,
        sku: "TG-H1PRO-BLK",
        attributes: { "Chống ồn": "ANC -48dB", Pin: "80H" },
        price: 1350000,
        stock: 18,
        imageUrl: null,
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
  },
  {
    id: 4,
    slug: "pin-du-phong-magsafe-mini-10000mah",
    name: "Pin sạc dự phòng MagSafe Magnetic Mini 10.000mAh",
    nameNormalized: "pin sac du phong magsafe magnetic mini 10000mah",
    description:
      "Nam châm N52 hít chắc chắn cho iPhone, hỗ trợ sạc nhanh có dây 20W PD.",
    categoryId: 2,
    brandId: 2,
    isActive: true,
    minPrice: 790000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(2),
    brand: brandById(2),
    images: [
      {
        id: 4,
        productId: 4,
        url: "/images/powerbank-mini.jpg",
        alt: "Pin sạc dự phòng MagSafe Magnetic Mini 10.000mAh",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 401,
        productId: 4,
        sku: "TG-MAGMINI-10K",
        attributes: { "Dung lượng": "10.000mAh", Chuẩn: "15W MagSafe" },
        price: 790000,
        stock: 30,
        imageUrl: "/images/powerbank-mini.jpg",
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
  },
  {
    id: 5,
    slug: "tram-ket-noi-usb-c-hub-8-in-1",
    name: "Trạm kết nối USB-C Hub 8-in-1 vỏ nhôm tản nhiệt",
    nameNormalized: "tram ket noi usb c hub 8 in 1 vo nhom tan nhiet",
    description:
      "Xuất hình ảnh HDMI 4K@60Hz, sạc xuyên qua 100W PD, cổng mạng LAN 1Gbps.",
    categoryId: 4,
    brandId: 3,
    isActive: true,
    minPrice: 850000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(4),
    brand: brandById(3),
    images: [
      {
        id: 5,
        productId: 5,
        url: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80",
        alt: "Trạm kết nối USB-C Hub 8-in-1",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 501,
        productId: 5,
        sku: "TG-HUB8-GRY",
        attributes: { "Xuất hình": "HDMI 4K@60Hz", Sạc: "100W PD" },
        price: 850000,
        stock: 22,
        imageUrl: null,
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
  },
  {
    id: 6,
    slug: "tai-nghe-true-wireless-bowie-e16",
    name: "Tai nghe True Wireless siêu nhỏ gọn Bowie E16",
    nameNormalized: "tai nghe true wireless sieu nho gon bowie e16",
    description:
      "Bluetooth 5.3 ổn định, màng loa composite 13mm, độ trễ thấp 0.038s.",
    categoryId: 3,
    brandId: 1,
    isActive: true,
    minPrice: 390000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(3),
    brand: brandById(1),
    images: [
      {
        id: 6,
        productId: 6,
        url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
        alt: "Tai nghe True Wireless Bowie E16",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 601,
        productId: 6,
        sku: "TG-E16-WHT",
        attributes: { "Kết nối": "Bluetooth 5.3", Pin: "30H" },
        price: 390000,
        stock: 40,
        imageUrl: null,
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
  },
  {
    id: 7,
    slug: "gia-do-sac-magsafe-o-to-magpro-15w",
    name: "Giá đỡ sạc MagSafe ô tô MagPro 15W tản nhiệt",
    nameNormalized: "gia do sac magsafe o to magpro 15w tan nhiet",
    description:
      "Sò lạnh bán dẫn Peltier làm mát tức thì khi sạc dẫn đường, xoay 360°.",
    categoryId: 5,
    brandId: 1,
    isActive: true,
    minPrice: 750000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(5),
    brand: brandById(1),
    images: [
      {
        id: 7,
        productId: 7,
        url: "https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=800&q=80",
        alt: "Giá đỡ sạc MagSafe ô tô MagPro 15W",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 701,
        productId: 7,
        sku: "TG-MAGPRO-15W",
        attributes: { "Công suất": "15W MagSafe", "Làm mát": "Sò lạnh Peltier" },
        price: 750000,
        stock: 16,
        imageUrl: null,
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
  },
  {
    id: 8,
    slug: "cap-sac-usb-c-240w-kevlar-2m",
    name: "Cáp sạc USB-C to USB-C 240W bọc sợi Kevlar 2m",
    nameNormalized: "cap sac usb c to usb c 240w boc soi kevlar 2m",
    description:
      "Bọc sợi gia cường chịu uốn 25.000 lần, tích hợp chip E-Marker an toàn.",
    categoryId: 4,
    brandId: 3,
    isActive: true,
    minPrice: 249000,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    category: categoryById(4),
    brand: brandById(3),
    images: [
      {
        id: 8,
        productId: 8,
        url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
        alt: "Cáp sạc USB-C 240W bọc sợi Kevlar",
        sortOrder: 0,
      },
    ],
    variants: [
      {
        id: 801,
        productId: 8,
        sku: "TG-CBL240-2M",
        attributes: { "Công suất": "240W PD 3.1", "Độ dài": "2.0m" },
        price: 249000,
        stock: 50,
        imageUrl: null,
        isActive: true,
        createdAt: SAMPLE_DATE,
        updatedAt: SAMPLE_DATE,
      },
    ],
  },
];

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}₫`;
}

export function getPrimaryVariant(
  product: ProductWithDetails,
): ProductVariant | undefined {
  const activeVariants = product.variants.filter((v) => v.isActive);
  return (
    activeVariants.find((v) => v.stock > 0) ??
    activeVariants[0] ??
    product.variants[0]
  );
}

export function getPrimaryImage(product: ProductWithDetails): {
  url: string | undefined;
  alt: string;
} {
  const sorted = [...product.images].sort((a, b) => a.sortOrder - b.sortOrder);
  const first = sorted[0];
  const fallbackVariantImg = product.variants.find((v) => v.imageUrl)?.imageUrl;
  return {
    url: first?.url ?? fallbackVariantImg ?? undefined,
    alt: first?.alt ?? product.name,
  };
}

export function getProductBySlug(
  slug: string,
  products: ProductWithDetails[] = TECH_PRODUCTS,
): ProductWithDetails | undefined {
  return products.find((product) => product.isActive && product.slug === slug);
}

export function getProductDisplay(product: ProductWithDetails) {
  const variant = getPrimaryVariant(product);
  const img = getPrimaryImage(product);
  const attrLine = variant
    ? Object.values(variant.attributes).slice(0, 2).join(" · ")
    : "";

  return {
    href: `/products/${product.slug}`,
    variantId: variant?.id,
    title: product.name,
    categoryLabel: product.category.name,
    brandLabel: product.brand.name,
    image: img.url,
    imageAlt: img.alt,
    specLine: attrLine || product.description,
    price: formatVnd(variant?.price ?? product.minPrice),
    inStock: Boolean(variant && variant.stock > 0),
  };
}
