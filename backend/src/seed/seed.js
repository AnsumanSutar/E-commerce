import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';

const sampleProducts = [
  // Electronics
  {
    name: 'Kova Studio ANC Headphones',
    slug: 'kova-studio-anc-headphones',
    shortDescription: 'Over-ear wireless headphones with hybrid active noise cancellation and 40-hour battery.',
    description:
      'Engineered for listeners who refuse to compromise between studio precision and all-day comfort. Custom 40mm beryllium-coated drivers deliver crisp highs and balanced bass, while adaptive hybrid noise cancellation silences commutes and open offices. Wrapped in anodized aluminum and breathable vegan memory-foam cushions.',
    category: 'Electronics',
    brand: 'Kova Audio',
    price: 249.0,
    compareAtPrice: 299.0,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Finish',
    variantOptions: ['Obsidian Black', 'Warm Stone', 'Deep Teal'],
    stock: 28,
    sku: 'KVA-AUD-001',
    tags: ['audio', 'wireless', 'anc', 'headphones', 'bluetooth'],
    specs: [
      { key: 'Driver Size', value: '40mm Custom Dynamic' },
      { key: 'Battery Life', value: '40 hrs (ANC on) / 55 hrs (off)' },
      { key: 'Connectivity', value: 'Bluetooth 5.4, USB-C, 3.5mm' },
      { key: 'Weight', value: '248g' },
    ],
    featured: true,
    isNewArrival: true,
  },
  {
    name: 'Mono Portable Bluetooth Speaker',
    slug: 'mono-portable-bluetooth-speaker',
    shortDescription: 'Sculptural brushed-aluminum wireless speaker with 360° warm room-filling sound.',
    description:
      'Built to sit seamlessly on a bookshelf, kitchen counter, or patio table. The Mono pairs twin passive radiators with a precision-tuned full-range woofer for rich acoustics at any volume. IP65 dust and splash resistance plus a 16-hour battery make it effortless to carry anywhere.',
    category: 'Electronics',
    brand: 'Kova Audio',
    price: 159.0,
    compareAtPrice: null,
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Color',
    variantOptions: ['Matte Slate', 'Brushed Silver'],
    stock: 19,
    sku: 'KVA-AUD-002',
    tags: ['speaker', 'bluetooth', 'portable', 'audio'],
    specs: [
      { key: 'Output', value: '30W Class-D Amplifier' },
      { key: 'Battery Life', value: '16 hours' },
      { key: 'Protection', value: 'IP65 Water & Dust Resistant' },
      { key: 'Charging', value: 'USB-C Fast Charge (2.5 hrs)' },
    ],
    featured: true,
    isNewArrival: false,
  },
  {
    name: 'Meridian 75% Mechanical Keyboard',
    slug: 'meridian-75-mechanical-keyboard',
    shortDescription: 'Gasket-mounted aluminum mechanical keyboard with hot-swappable tactile switches.',
    description:
      'Precision-milled from a single block of 6063 aluminum and acoustically tuned with multi-layer Poron foam. The Meridian 75% balances compact desk footprint with dedicated arrow and function keys. Connects effortlessly over 2.4GHz wireless, Bluetooth 5.3, or braided USB-C.',
    category: 'Electronics',
    brand: 'Meridian Gear',
    price: 189.0,
    compareAtPrice: 219.0,
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Switch Type',
    variantOptions: ['Linear Cream', 'Tactile Brown', 'Silent Slate'],
    stock: 14,
    sku: 'MRD-KBD-003',
    tags: ['keyboard', 'mechanical', 'desk', 'wireless'],
    specs: [
      { key: 'Layout', value: '75% Compact (84 keys)' },
      { key: 'Mount', value: 'Silicone Gasket Mount' },
      { key: 'Keycaps', value: 'Double-shot PBT Matte' },
      { key: 'Battery', value: '4000mAh (~3 weeks wireless)' },
    ],
    featured: false,
    isNewArrival: true,
  },

  // Fashion
  {
    name: 'Heavyweight Merino Overshirt',
    slug: 'heavyweight-merino-overshirt',
    shortDescription: 'Structured brushed merino-wool overshirt tailored for effortless three-season layering.',
    description:
      'Woven from 360gsm responsibly sourced Australian merino wool and organic cotton. Naturally temperature-regulating, wrinkle-resistant, and soft enough to wear over a simple tee. Finished with matte corozo nut buttons, gusseted cuffs, and two clean chest pockets.',
    category: 'Fashion',
    brand: 'Atelier North',
    price: 148.0,
    compareAtPrice: 175.0,
    images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Size',
    variantOptions: ['S', 'M', 'L', 'XL'],
    stock: 22,
    sku: 'ATN-APP-101',
    tags: ['fashion', 'shirt', 'wool', 'outerwear', 'minimal'],
    specs: [
      { key: 'Fabric', value: '70% Merino Wool, 30% Organic Cotton' },
      { key: 'Weight', value: '360 GSM Heavyweight Twill' },
      { key: 'Fit', value: 'Relaxed Structured Fit' },
      { key: 'Care', value: 'Cold gentle wash or dry clean' },
    ],
    featured: true,
    isNewArrival: false,
  },
  {
    name: 'Campo Minimal Leather Sneakers',
    slug: 'campo-minimal-leather-sneakers',
    shortDescription: 'Hand-stitched full-grain Italian leather sneakers with cushioned recycled rubber soles.',
    description:
      'A timeless low-profile silhouette crafted from LWG Gold-rated calfskin leather and lined with breathable suede. Features a supportive OrthoLite footbed and a flexible sidewall-stitched cupsole that breaks in cleanly from day one.',
    category: 'Fashion',
    brand: 'Atelier North',
    price: 165.0,
    compareAtPrice: null,
    images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Size',
    variantOptions: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    stock: 31,
    sku: 'ATN-FTW-102',
    tags: ['sneakers', 'shoes', 'leather', 'fashion'],
    specs: [
      { key: 'Upper', value: 'Full-Grain Italian Calfskin' },
      { key: 'Sole', value: '35% Recycled Natural Rubber' },
      { key: 'Lining', value: 'Soft Vegetable-Tanned Leather' },
      { key: 'Origin', value: 'Handcrafted in Portugal' },
    ],
    featured: true,
    isNewArrival: true,
  },
  {
    name: 'Weatherproof Technical Trench Coat',
    slug: 'weatherproof-technical-trench-coat',
    shortDescription: 'Seam-sealed breathable shell trench engineered for sudden downpours and crisp wind.',
    description:
      'Classic architectural tailoring meets storm-grade engineering. Cut from a three-layer matte recycled nylon membrane with a 20,000mm waterproof rating, fully taped interior seams, storm flap, and magnetic snap closures that vanish seamlessly.',
    category: 'Fashion',
    brand: 'Sora Studio',
    price: 279.0,
    compareAtPrice: 329.0,
    images: ['https://images.unsplash.com/photo-1571867424485-369464ed33cc?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Size',
    variantOptions: ['XS', 'S', 'M', 'L', 'XL'],
    stock: 7,
    sku: 'SOR-OUT-103',
    tags: ['coat', 'trench', 'waterproof', 'jacket'],
    specs: [
      { key: 'Waterproof', value: '20,000mm 3L Recycled Membrane' },
      { key: 'Seams', value: 'Fully Ultrasonically Taped' },
      { key: 'Finish', value: 'PFC-Free DWR Coating' },
      { key: 'Fit', value: 'Tailored Overcoat Fit' },
    ],
    featured: false,
    isNewArrival: false,
  },

  // Home & Living
  {
    name: 'Arc Matte Ceramic Table Lamp',
    slug: 'arc-matte-ceramic-table-lamp',
    shortDescription: 'Wheel-thrown stoneware table lamp with warm stepless dimming and linen drum shade.',
    description:
      'Sculpted to cast an inviting ambient glow across bedside tables, reading nooks, and consoles. Each matte speckled base is individually finished by ceramic artisans and paired with a woven natural linen shade, braided cloth cord, and integrated brass dimmer dial.',
    category: 'Home & Living',
    brand: 'Hearth & Form',
    price: 129.0,
    compareAtPrice: null,
    images: ['https://images.unsplash.com/photo-1580477667995-2b94f01c9516?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Glaze',
    variantOptions: ['Chalk White', 'Warm Terracotta', 'Sage Stone'],
    stock: 16,
    sku: 'HAF-HOM-201',
    tags: ['lamp', 'lighting', 'ceramic', 'decor', 'home'],
    specs: [
      { key: 'Dimensions', value: '38cm H × 24cm W' },
      { key: 'Material', value: 'Matte Stoneware & Belgian Linen' },
      { key: 'Bulb Included', value: 'Warm 2700K Dimmable LED' },
      { key: 'Cord Length', value: '2.0m Braided Fabric' },
    ],
    featured: true,
    isNewArrival: true,
  },
  {
    name: 'Pour-Over Gooseneck Electric Kettle',
    slug: 'pour-over-gooseneck-electric-kettle',
    shortDescription: 'Precision temperature-control electric kettle with balanced pour-over spout.',
    description:
      'Dial in every brew down to the degree. Featuring a crisp minimalist OLED dial, 60-minute hold mode, built-in brew stopwatch, and a counterbalanced matte stainless steel handle for steady, effortless pours every morning.',
    category: 'Home & Living',
    brand: 'Hearth & Form',
    price: 118.0,
    compareAtPrice: 145.0,
    images: ['https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Finish',
    variantOptions: ['Matte Black', 'Cream Ivory'],
    stock: 25,
    sku: 'HAF-KTC-202',
    tags: ['coffee', 'kettle', 'kitchen', 'home'],
    specs: [
      { key: 'Capacity', value: '0.9 Liters' },
      { key: 'Temp Range', value: '40°C – 100°C (PID Controlled)' },
      { key: 'Power', value: '1200W Quick-Heat Base' },
      { key: 'Body', value: '304 Food-Grade Stainless Steel' },
    ],
    featured: true,
    isNewArrival: false,
  },
  {
    name: 'Stoneware Artisan Espresso Set',
    slug: 'stoneware-artisan-espresso-set',
    shortDescription: 'Set of 4 hand-glazed double espresso cups with matching minimalist saucers.',
    description:
      'High-fired stoneware engineered to retain espresso crema and warmth without burning fingertips. Subtle unglazed clay rims contrast cleanly against satin interior glazes. Dishwasher and microwave safe for daily rituals.',
    category: 'Home & Living',
    brand: 'Hearth & Form',
    price: 54.0,
    compareAtPrice: null,
    images: ['https://images.unsplash.com/photo-1510707577719-af7c183f1e59?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Glaze',
    variantOptions: ['Oat Speckle', 'Slate Mist'],
    stock: 42,
    sku: 'HAF-KTC-203',
    tags: ['mug', 'espresso', 'ceramic', 'kitchen', 'gift'],
    specs: [
      { key: 'Set Includes', value: '4 Cups (90ml) + 4 Saucers' },
      { key: 'Material', value: 'High-Fired Speckled Stoneware' },
      { key: 'Care', value: 'Dishwasher & Microwave Safe' },
      { key: 'Weight', value: '1.1kg Total Set' },
    ],
    featured: false,
    isNewArrival: false,
  },

  // Accessories
  {
    name: 'Nomad Weatherproof Daypack',
    slug: 'nomad-weatherproof-daypack',
    shortDescription: '22L minimalist commuter backpack with padded 16" laptop vault and waterproof zippers.',
    description:
      'Designed to transition smoothly from daily transit to weekend carry-on. Constructed from durable ballistic recycled Cordura with YKK AquaGuard zippers, a clamshell main compartment, magnetic quick-access pocket, and luggage pass-through.',
    category: 'Accessories',
    brand: 'Sora Studio',
    price: 138.0,
    compareAtPrice: 168.0,
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Color',
    variantOptions: ['Charcoal', 'Olive Drab', 'Sandstone'],
    stock: 18,
    sku: 'SOR-BAG-301',
    tags: ['backpack', 'bag', 'travel', 'laptop', 'commute'],
    specs: [
      { key: 'Capacity', value: '22 Liters' },
      { key: 'Laptop Sleeve', value: 'Fits up to 16" (Suspended)' },
      { key: 'Material', value: '840D Recycled Ballistic Nylon' },
      { key: 'Weight', value: '980g' },
    ],
    featured: true,
    isNewArrival: true,
  },
  {
    name: 'Chronos Minimalist Field Watch',
    slug: 'chronos-minimalist-field-watch',
    shortDescription: 'Sapphire-crystal 38mm field watch with Japanese automatic movement and leather strap.',
    description:
      'Stripped down to clean geometric balance and everyday legibility. Housed in a brushed 316L stainless steel case with domed anti-reflective sapphire glass, subtle luminous hands, 100m water resistance, and quick-release vegetable-tanned leather strap.',
    category: 'Accessories',
    brand: 'Chronos Co.',
    price: 229.0,
    compareAtPrice: null,
    images: ['https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Strap',
    variantOptions: ['Saddle Leather', 'Black Leather', 'NATO Olive'],
    stock: 6,
    sku: 'CHR-WTC-302',
    tags: ['watch', 'minimal', 'leather', 'accessories'],
    specs: [
      { key: 'Case Diameter', value: '38mm × 9.8mm Slim Profile' },
      { key: 'Movement', value: 'Miyota 9039 Automatic (42h reserve)' },
      { key: 'Crystal', value: 'Domed Sapphire with AR Coating' },
      { key: 'Water Resistance', value: '10 ATM / 100 Meters' },
    ],
    featured: true,
    isNewArrival: false,
  },
  {
    name: 'Acetate Polarized Sunglasses',
    slug: 'acetate-polarized-sunglasses',
    shortDescription: 'Hand-polished bio-acetate frames with crisp UV400 polarized mineral glass lenses.',
    description:
      'Sculpted with a softly rounded architectural brow line and reinforced five-barrel stainless steel hinges. Plant-based Italian Mazzucchelli acetate delivers featherlight comfort, while scratch-resistant polarized lenses eliminate harsh glare.',
    category: 'Accessories',
    brand: 'Chronos Co.',
    price: 96.0,
    compareAtPrice: 120.0,
    images: ['https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Frame',
    variantOptions: ['Tortoiseshell', 'Matte Black'],
    stock: 34,
    sku: 'CHR-EYE-303',
    tags: ['sunglasses', 'eyewear', 'polarized', 'summer'],
    specs: [
      { key: 'Frame Material', value: 'Italian Bio-Acetate' },
      { key: 'Lens', value: 'Polarized Mineral Glass (UV400)' },
      { key: 'Fit', value: 'Medium (49-21-145mm)' },
      { key: 'Included', value: 'Hard Linen Case & Cloth' },
    ],
    featured: false,
    isNewArrival: true,
  },

  // Fitness
  {
    name: 'Aero Trail Training Shoes',
    slug: 'aero-trail-training-shoes',
    shortDescription: 'Lightweight breathable mesh cross-trainers with responsive dual-density foam midsole.',
    description:
      'Engineered for high-output studio sessions, outdoor sprints, and all-day recovery. A sock-like recycled knit upper locks in midfoot stability while a multi-directional rubber outsole delivers confident grip on track or pavement.',
    category: 'Fitness',
    brand: 'Peak Form',
    price: 128.0,
    compareAtPrice: 155.0,
    images: ['https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Size',
    variantOptions: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11'],
    stock: 27,
    sku: 'PKF-FIT-401',
    tags: ['shoes', 'fitness', 'training', 'running', 'wellness'],
    specs: [
      { key: 'Weight', value: '242g (Men US 9)' },
      { key: 'Drop', value: '6mm Heel-to-Toe' },
      { key: 'Upper', value: 'Breathable Recycled Knit Mesh' },
      { key: 'Midsole', value: 'Dual-Density Nitrogen Foam' },
    ],
    featured: false,
    isNewArrival: false,
  },
  {
    name: 'Insulated Titanium Flask',
    slug: 'insulated-titanium-flask',
    shortDescription: 'Ultralight double-wall vacuum flask that keeps drinks icy for 24h or hot for 12h.',
    description:
      'Crafted from pure Grade 1 titanium so water tastes pure with zero metallic aftertaste. Nearly 45% lighter than steel equivalents, powder-coated for slip-free grip, and topped with a leakproof stainless loop cap.',
    category: 'Fitness',
    brand: 'Peak Form',
    price: 68.0,
    compareAtPrice: 82.0,
    images: ['https://images.unsplash.com/photo-1589365278144-c9e705f843ba?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Size',
    variantOptions: ['500ml', '750ml'],
    stock: 39,
    sku: 'PKF-HYD-402',
    tags: ['bottle', 'flask', 'titanium', 'fitness', 'outdoor'],
    specs: [
      { key: 'Material', value: 'Double-Wall Grade 1 Titanium' },
      { key: 'Insulation', value: '24h Cold / 12h Hot' },
      { key: 'Weight', value: '215g (500ml)' },
      { key: 'Mouth', value: 'Wide 54mm Easy-Clean Opening' },
    ],
    featured: false,
    isNewArrival: true,
  },
  {
    name: 'Tempo Road Running Shoes',
    slug: 'tempo-road-running-shoes',
    shortDescription: 'Energy-returning cushioned runners built for fast daily miles and race-day comfort.',
    description:
      'Built around a snappy rocker geometry and ultra-plush rebound foam to reduce leg fatigue on long runs. Features an airy engineered mesh forefoot, gusseted tongue, and durable high-abrasion carbon rubber heel pods.',
    category: 'Fitness',
    brand: 'Peak Form',
    price: 142.0,
    compareAtPrice: null,
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80'],
    variantLabel: 'Size',
    variantOptions: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    stock: 5,
    sku: 'PKF-STR-403',
    tags: ['running', 'shoes', 'marathon', 'gym', 'fitness'],
    specs: [
      { key: 'Weight', value: '226g (Men US 9)' },
      { key: 'Stack Height', value: '36mm / 28mm (8mm drop)' },
      { key: 'Outsole', value: 'High-Abrasion Carbon Rubber' },
      { key: 'Support', value: 'Neutral Daily Trainer' },
    ],
    featured: false,
    isNewArrival: false,
  },
];

async function seed() {
  await connectDB();

  console.log('Clearing existing sample data...');
  await Promise.all([
    Review.deleteMany({}),
    Order.deleteMany({}),
    Product.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Creating users...');
  const admin = await User.create({
    name: 'Elena Vance',
    email: 'admin@kova.shop',
    password: 'Password123!',
    role: 'admin',
    phone: '+1 (555) 234-5678',
    savedAddresses: [
      {
        label: 'Studio HQ',
        fullName: 'Elena Vance',
        phone: '+1 (555) 234-5678',
        street: '420 Mercer Street, Suite 4B',
        city: 'New York',
        state: 'NY',
        postalCode: '10012',
        country: 'United States',
        isDefault: true,
      },
    ],
  });

  const customer = await User.create({
    name: 'Maya Patel',
    email: 'maya@kova.shop',
    password: 'Password123!',
    role: 'user',
    phone: '+1 (555) 890-1234',
    savedAddresses: [
      {
        label: 'Home',
        fullName: 'Maya Patel',
        phone: '+1 (555) 890-1234',
        street: '742 Evergreen Terrace',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
        country: 'United States',
        isDefault: true,
      },
    ],
  });

  const customer2 = await User.create({
    name: 'Liam O’Connor',
    email: 'liam@kova.shop',
    password: 'Password123!',
    role: 'user',
    phone: '+1 (555) 334-9087',
  });

  console.log('Inserting products...');
  const insertedProducts = await Product.insertMany(sampleProducts);
  const bySlug = new Map(insertedProducts.map((p) => [p.slug, p]));

  // Save a couple items in customer's wishlist
  customer.wishlist = [
    bySlug.get('kova-studio-anc-headphones')._id,
    bySlug.get('arc-matte-ceramic-table-lamp')._id,
  ];
  await customer.save();

  console.log('Creating sample orders...');
  const sampleOrders = [
    {
      orderNumber: 'KVA-2026-1042A1',
      user: customer._id,
      items: [
        {
          product: bySlug.get('kova-studio-anc-headphones')._id,
          name: 'Kova Studio ANC Headphones',
          slug: 'kova-studio-anc-headphones',
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
          price: 249.0,
          quantity: 1,
          variant: 'Obsidian Black',
        },
        {
          product: bySlug.get('stoneware-artisan-espresso-set')._id,
          name: 'Stoneware Artisan Espresso Set',
          slug: 'stoneware-artisan-espresso-set',
          image: 'https://images.unsplash.com/photo-1510707577719-af7c183f1e59?auto=format&fit=crop&w=900&q=80',
          price: 54.0,
          quantity: 1,
          variant: 'Oat Speckle',
        },
      ],
      shippingAddress: {
        fullName: 'Maya Patel',
        phone: '+1 (555) 890-1234',
        street: '742 Evergreen Terrace',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
        country: 'United States',
      },
      paymentMethod: 'card',
      paymentStatus: 'paid',
      paymentDetails: { transactionId: 'TXN-8F29A10C', label: 'Card ending in 4242' },
      subtotal: 303.0,
      shippingFee: 0,
      tax: 24.24,
      total: 327.24,
      orderStatus: 'delivered',
      statusHistory: [
        { status: 'processing', note: 'Order placed and confirmed.', at: new Date(Date.now() - 8 * 86400000) },
        { status: 'packed', note: 'Packed at Austin fulfillment center.', at: new Date(Date.now() - 6 * 86400000) },
        { status: 'shipped', note: 'Handed to carrier (Express Ground).', at: new Date(Date.now() - 4 * 86400000) },
        { status: 'delivered', note: 'Delivered to front porch.', at: new Date(Date.now() - 2 * 86400000) },
      ],
      createdAt: new Date(Date.now() - 8 * 86400000),
    },
    {
      orderNumber: 'KVA-2026-1089B4',
      user: customer2._id,
      items: [
        {
          product: bySlug.get('meridian-75-mechanical-keyboard')._id,
          name: 'Meridian 75% Mechanical Keyboard',
          slug: 'meridian-75-mechanical-keyboard',
          image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
          price: 189.0,
          quantity: 1,
          variant: 'Linear Cream',
        },
      ],
      shippingAddress: {
        fullName: 'Liam O’Connor',
        phone: '+1 (555) 334-9087',
        street: '19 Harbor View Blvd',
        city: 'Seattle',
        state: 'WA',
        postalCode: '98101',
        country: 'United States',
      },
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      paymentDetails: { transactionId: 'TXN-3B74E21D', label: 'UPI (liam@upi)' },
      subtotal: 189.0,
      shippingFee: 0,
      tax: 15.12,
      total: 204.12,
      orderStatus: 'shipped',
      statusHistory: [
        { status: 'processing', note: 'Order confirmed.', at: new Date(Date.now() - 3 * 86400000) },
        { status: 'packed', note: 'Quality checked and packed.', at: new Date(Date.now() - 2 * 86400000) },
        { status: 'shipped', note: 'In transit to Seattle hub.', at: new Date(Date.now() - 1 * 86400000) },
      ],
      createdAt: new Date(Date.now() - 3 * 86400000),
    },
    {
      orderNumber: 'KVA-2026-1105C9',
      user: customer._id,
      items: [
        {
          product: bySlug.get('heavyweight-merino-overshirt')._id,
          name: 'Heavyweight Merino Overshirt',
          slug: 'heavyweight-merino-overshirt',
          image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
          price: 148.0,
          quantity: 1,
          variant: 'M',
        },
      ],
      shippingAddress: {
        fullName: 'Maya Patel',
        phone: '+1 (555) 890-1234',
        street: '742 Evergreen Terrace',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
        country: 'United States',
      },
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      paymentDetails: { transactionId: 'TXN-9D11C88A', label: 'Cash on Delivery' },
      subtotal: 148.0,
      shippingFee: 0,
      tax: 11.84,
      total: 159.84,
      orderStatus: 'processing',
      statusHistory: [
        { status: 'processing', note: 'Order placed and awaiting fulfillment.', at: new Date() },
      ],
    },
  ];
  await Order.insertMany(sampleOrders);

  console.log('Creating sample reviews...');
  const sampleReviews = [
    {
      product: bySlug.get('kova-studio-anc-headphones')._id,
      user: customer._id,
      rating: 5,
      title: 'Best ANC comfort I have worn',
      comment:
        'Wore these on a six-hour flight and completely forgot they were on. Warm balanced tuning without overblown bass, and the battery barely dropped.',
      verifiedPurchase: true,
    },
    {
      product: bySlug.get('kova-studio-anc-headphones')._id,
      user: customer2._id,
      rating: 4,
      title: 'Minimal look, impressive clarity',
      comment:
        'Build quality feels genuinely premium. Multipoint switching between laptop and phone works seamlessly.',
      verifiedPurchase: false,
    },
    {
      product: bySlug.get('meridian-75-mechanical-keyboard')._id,
      user: customer2._id,
      rating: 5,
      title: 'Dreamy thock out of the box',
      comment:
        'No modding needed whatsoever. The Linear Cream switches sound muted and refined during long coding sessions.',
      verifiedPurchase: true,
    },
    {
      product: bySlug.get('stoneware-artisan-espresso-set')._id,
      user: customer._id,
      rating: 5,
      title: 'Gorgeous glaze & keeps espresso hot',
      comment:
        'They look like pieces from a ceramics gallery. Just the right weight in hand and clean saucer fit.',
      verifiedPurchase: true,
    },
    {
      product: bySlug.get('pour-over-gooseneck-electric-kettle')._id,
      user: customer._id,
      rating: 5,
      title: 'Effortless morning pour-over',
      comment:
        'Heats fast, holds temp silently, and the curved spout gives complete flow control over my V60.',
      verifiedPurchase: false,
    },
    {
      product: bySlug.get('campo-minimal-leather-sneakers')._id,
      user: customer2._id,
      rating: 5,
      title: 'Zero break-in time',
      comment:
        'Paired them with chinos and jeans all week. Supple leather and very supportive sole.',
      verifiedPurchase: false,
    },
    {
      product: bySlug.get('arc-matte-ceramic-table-lamp')._id,
      user: customer._id,
      rating: 4,
      title: 'Lovely ambient glow',
      comment:
        'The dimmer dial feels very sturdy and the stoneware texture elevates our whole bedside shelf.',
      verifiedPurchase: false,
    },
    {
      product: bySlug.get('nomad-weatherproof-daypack')._id,
      user: admin._id,
      rating: 5,
      title: 'My daily carry essential',
      comment:
        'Held my 16-inch laptop, gym gear, and rain shell through a sudden downpour — everything inside stayed bone dry.',
      verifiedPurchase: false,
    },
  ];

  await Review.insertMany(sampleReviews);
  const reviewedProductIds = [...new Set(sampleReviews.map((r) => String(r.product)))];
  for (const pid of reviewedProductIds) {
    await Review.recalculateRating(pid);
  }

  // Assign realistic base ratings for products without sample reviews
  const unreviewed = insertedProducts.filter((p) => !reviewedProductIds.includes(String(p._id)));
  const ratings = [4.7, 4.6, 4.8, 4.5, 4.9, 4.4, 4.7, 4.8];
  for (let i = 0; i < unreviewed.length; i++) {
    await Product.findByIdAndUpdate(unreviewed[i]._id, {
      rating: ratings[i % ratings.length],
      numReviews: 0,
    });
  }

  console.log('\nSeed complete!');
  console.log('-------------------------------------------');
  console.log(`Products seeded : ${insertedProducts.length}`);
  console.log(`Users seeded    : 3`);
  console.log(`Orders seeded   : ${sampleOrders.length}`);
  console.log(`Reviews seeded  : ${sampleReviews.length}`);
  console.log('Admin account   : admin@kova.shop / Password123!');
  console.log('Customer account: maya@kova.shop / Password123!');
  console.log('-------------------------------------------\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
