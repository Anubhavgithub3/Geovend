const products = [];

const createId = () => `prod_${Date.now()}_${Math.round(Math.random() * 1e6)}`;

const listByVendor = (vendorId) => products.filter((item) => item.vendorId === vendorId);

const listAll = () => products.slice();

const getById = (id) => products.find((item) => item.id === id);

const addProduct = (payload) => {
  const product = {
    id: createId(),
    vendorId: payload.vendorId,
    name: payload.name,
    category: payload.category || "General",
    price: Number(payload.price || 0),
    stock: Number(payload.stock || 0),
    description: payload.description || "",
    imageUrl: payload.imageUrl || "",
    createdAt: new Date().toISOString()
  };

  products.unshift(product);
  return product;
};

const updateProduct = (id, updates) => {
  const product = getById(id);
  if (!product) return null;

  if (updates.name !== undefined) product.name = updates.name;
  if (updates.category !== undefined) product.category = updates.category;
  if (updates.price !== undefined) product.price = Number(updates.price);
  if (updates.stock !== undefined) product.stock = Number(updates.stock);
  if (updates.description !== undefined) product.description = updates.description;
  if (updates.imageUrl !== undefined) product.imageUrl = updates.imageUrl;

  return product;
};

const removeProduct = (id) => {
  const index = products.findIndex((item) => item.id === id);
  if (index === -1) return false;
  products.splice(index, 1);
  return true;
};

module.exports = {
  listByVendor,
  listAll,
  getById,
  addProduct,
  updateProduct,
  removeProduct
};
