import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, slugify } from '../utils/strings.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    featured,
    isNewArrival,
    sort = 'newest',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const filter = {};
  if (!(includeInactive === 'true' && req.user?.role === 'admin')) {
    filter.isActive = true;
  }

  if (search && String(search).trim()) {
    const safe = escapeRegex(String(search).trim());
    const regex = new RegExp(safe, 'i');
    filter.$or = [
      { name: regex },
      { shortDescription: regex },
      { brand: regex },
      { category: regex },
      { tags: regex },
    ];
  }

  if (category && category !== 'all') {
    filter.category = category;
  }
  if (brand && brand !== 'all') {
    filter.brand = { $in: String(brand).split(',').map((b) => b.trim()) };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }
  if (minRating !== undefined && minRating !== '') {
    filter.rating = { $gte: Number(minRating) };
  }
  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }
  if (featured === 'true') {
    filter.featured = true;
  }
  if (isNewArrival === 'true') {
    filter.isNewArrival = true;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1, numReviews: -1 },
    popular: { numReviews: -1, rating: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total, brands] = await Promise.all([
    Product.find(filter).sort(sortOrder).skip(skip).limit(limitNum).lean(),
    Product.countDocuments(filter),
    Product.distinct('brand', { isActive: true }),
  ]);

  res.json({
    success: true,
    products,
    brands: brands.sort(),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        sampleImage: { $first: { $arrayElemAt: ['$images', 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    categories: categories.map((c) => ({
      name: c._id,
      count: c.count,
      image: c.sampleImage,
    })),
  });
});

export const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  const product = await Product.findOne(query).lean();
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .limit(4)
    .sort({ rating: -1 })
    .lean();

  res.json({ success: true, product, related });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    shortDescription,
    description,
    category,
    brand,
    price,
    compareAtPrice,
    images,
    variantLabel,
    variantOptions,
    stock,
    sku,
    tags,
    specs,
    featured,
    isNewArrival,
  } = req.body;

  if (!name || !description || !category || !brand || price === undefined || !sku) {
    throw new ApiError(400, 'Please fill in all required product fields.');
  }

  let slug = slugify(name);
  const existingSlug = await Product.findOne({ slug });
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  const imageList = Array.isArray(images)
    ? images.map((i) => String(i).trim()).filter(Boolean)
    : String(images || '')
        .split('\n')
        .map((i) => i.trim())
        .filter(Boolean);

  if (imageList.length === 0) {
    throw new ApiError(400, 'At least one product image URL is required.');
  }

  const product = await Product.create({
    name: name.trim(),
    slug,
    shortDescription: (shortDescription || description.slice(0, 140)).trim(),
    description: description.trim(),
    category,
    brand: brand.trim(),
    price: Number(price),
    compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
    images: imageList,
    variantLabel: variantLabel ? String(variantLabel).trim() : '',
    variantOptions: Array.isArray(variantOptions)
      ? variantOptions.map((v) => String(v).trim()).filter(Boolean)
      : [],
    stock: Math.max(0, Number(stock) || 0),
    sku: String(sku).trim().toUpperCase(),
    tags: Array.isArray(tags) ? tags : [],
    specs: Array.isArray(specs) ? specs : [],
    featured: Boolean(featured),
    isNewArrival: Boolean(isNewArrival),
  });

  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const updatable = [
    'name',
    'shortDescription',
    'description',
    'category',
    'brand',
    'price',
    'compareAtPrice',
    'images',
    'variantLabel',
    'variantOptions',
    'stock',
    'sku',
    'tags',
    'specs',
    'featured',
    'isNewArrival',
    'isActive',
  ];

  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      if (field === 'price' || field === 'stock') {
        product[field] = Number(req.body[field]);
      } else if (field === 'compareAtPrice') {
        product[field] = req.body[field] ? Number(req.body[field]) : null;
      } else if (field === 'sku') {
        product[field] = String(req.body[field]).trim().toUpperCase();
      } else {
        product[field] = req.body[field];
      }
    }
  }

  await product.save();
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }
  res.json({ success: true, message: 'Product deleted.' });
});
