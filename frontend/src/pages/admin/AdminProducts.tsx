import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Search,
  Image as ImageIcon,
  Loader2,
  Tag,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
import AdminSidebar from "../../components/AdminNav";

interface ProductImage {
  url: string;
  type: string;
  file?: File;
  [key: string]: any;
}

interface Product {
  _id: string;
  title: string;
  price: number;
  quantity: number;
  category: string;
  description?: string;
  images: ProductImage[];
  isOnSale?: boolean;
  discountPercentage?: number;
  [key: string]: any;
}

interface ProductFormState {
  id?: string;
  title: string;
  price: string | number;
  quantity: string | number;
  category: string;
  description: string;
  images: ProductImage[];
  isOnSale: boolean;
  discountPercentage: number | string;
}

const initialProductState: ProductFormState = {
  title: "",
  price: "",
  quantity: "",
  category: "",
  description: "",
  images: [],
  isOnSale: false,
  discountPercentage: 0,
};

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState<ProductFormState>(initialProductState);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const navigate = useNavigate();
  const location = useLocation();

  const BASE_URL = "http://localhost:5001";
  const API_URL = `${BASE_URL}/api/products`;

  const getAuthConfig = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      setError("");
      // Fetch all products by setting a high limit (or fetch without pagination)
      // First, get total count, then fetch all products
      const response = await axios.get(`${API_URL}?limit=10000&page=1`, getAuthConfig());
      const mappedProducts: Product[] = response.data.products.map((product: any) => ({
        ...product,
        images: product.images.map((img: any) => ({
          ...img,
          url: img.url.startsWith("http") ? img.url : `${BASE_URL}${img.url}`,
        })),
      }));
      setProducts(mappedProducts || []);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to fetch products.";
      setError(errorMsg);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/sign-in");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      toast.info("Access denied. Admins only.");
      navigate("/sign-in");
    } else {
      fetchProducts();
    }
  }, [navigate, location.pathname]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newImages: ProductImage[] = files.map((file, index) => ({
      url: URL.createObjectURL(file),
      type: index === 0 ? "main" : "sub",
      file,
    }));

    setNewProduct((prev) => ({
      ...prev,
      images: [...prev.images, ...newImages],
    }));
  };

  const removeImage = (index: number): void => {
    setNewProduct((prev) => {
      const updatedImages = prev.images.filter((_, i) => i !== index);
      // Clean up blob URL
      if (prev.images[index]?.url.startsWith("blob:")) {
        URL.revokeObjectURL(prev.images[index].url);
      }
      return { ...prev, images: updatedImages };
    });
  };

  const validateProduct = (product: ProductFormState): string | null => {
    if (!product.title.trim()) return "Title is required.";
    const priceNum = typeof product.price === "string" ? Number(product.price) : product.price;
    if (!priceNum || isNaN(priceNum) || priceNum <= 0)
      return "Valid price is required.";
    const quantityNum = typeof product.quantity === "string" ? Number(product.quantity) : product.quantity;
    if (!quantityNum || isNaN(quantityNum) || quantityNum < 0)
      return "Valid quantity is required.";
    if (!product.category.trim()) return "Category is required.";
    if (!product.images.length) return "At least one image is required.";
    const discountNum = typeof product.discountPercentage === "string" ? Number(product.discountPercentage) : product.discountPercentage;
    if (product.isOnSale && (!discountNum || discountNum <= 0 || discountNum > 100))
      return "Valid discount percentage (0-100) is required for sale.";
    return null;
  };

  const handleAddProduct = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const validationError = validateProduct(newProduct);
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }

    try {
      setIsLoading(true);
      const formData = new FormData();
      formData.append("title", newProduct.title);
      formData.append("price", Number(newProduct.price));
      formData.append("quantity", Number(newProduct.quantity));
      formData.append("category", newProduct.category);
      formData.append("description", newProduct.description);
      formData.append("isOnSale", newProduct.isOnSale);
      formData.append("discountPercentage", Number(newProduct.discountPercentage));

      newProduct.images.forEach((image) => {
        if (image.file) {
          formData.append("images", image.file);
        }
      });

      await axios.post(API_URL, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      newProduct.images.forEach((img) => {
        if (img.url.startsWith("blob:")) {
          URL.revokeObjectURL(img.url);
        }
      });

      setNewProduct(initialProductState);
      setSuccess("Product added successfully!");
      setError("");
      toast.success("Product added successfully!");
      await fetchProducts();
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to add product.";
      setError(errorMsg);
      toast.error(errorMsg);
      if (err.response?.status === 401) {
        navigate("/sign-in");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProduct = (product: Product): void => {
    const editProduct = {
      id: product._id,
      title: product.title || "",
      price: product.price || "",
      quantity: product.quantity || "",
      category: product.category || "",
      description: product.description || "",
      images: product.images || [],
      isOnSale: product.isOnSale || false,
      discountPercentage: product.discountPercentage || 0,
    };
    setSelectedProduct(product);
    setNewProduct(editProduct);
    setIsEditing(true);
    setError("");
  };

  const handleUpdateProduct = async (): Promise<void> => {
    const validationError = validateProduct(newProduct);
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }

    try {
      setIsLoading(true);
      const formData = new FormData();
      formData.append("title", newProduct.title);
      formData.append("price", Number(newProduct.price));
      formData.append("quantity", Number(newProduct.quantity));
      formData.append("category", newProduct.category);
      formData.append("description", newProduct.description);
      formData.append("isOnSale", newProduct.isOnSale);
      formData.append("discountPercentage", Number(newProduct.discountPercentage));

      newProduct.images.forEach((image, index) => {
        if (image.file) {
          formData.append("images", image.file);
        } else {
          formData.append("existingImages", JSON.stringify(image));
        }
      });

      await axios.put(`${API_URL}/${newProduct.id}`, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      newProduct.images.forEach((img) => {
        if (img.url.startsWith("blob:")) {
          URL.revokeObjectURL(img.url);
        }
      });

      setIsEditing(false);
      setNewProduct(initialProductState);
      setSelectedProduct(null);
      setSuccess("Product updated successfully!");
      setError("");
      toast.success("Product updated successfully!");
      await fetchProducts();
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to update product.";
      setError(errorMsg);
      toast.error(errorMsg);
      if (err.response?.status === 401) {
        navigate("/sign-in");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = async (): Promise<void> => {
    try {
      setIsLoading(true);
      await axios.delete(`${API_URL}/${productToDelete}`, getAuthConfig());
      setSuccess("Product deleted successfully!");
      setError("");
      toast.success("Product deleted successfully!");
      await fetchProducts();
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to delete product.";
      setError(errorMsg);
      toast.error(errorMsg);
      if (err.response?.status === 401) {
        navigate("/sign-in");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = products.filter(
    (product: Product) => {
      if (!searchTerm.trim()) return true; // Show all products if search is empty
      const searchLower = searchTerm.toLowerCase();
      return (
        product.title?.toLowerCase().includes(searchLower) ||
        product.category?.toLowerCase().includes(searchLower) ||
        product.description?.toLowerCase().includes(searchLower) ||
        product.price?.toString().includes(searchLower) ||
        product.quantity?.toString().includes(searchLower) ||
        product._id?.toLowerCase().includes(searchLower)
      );
    }
  );

  if (isLoading && !products.length) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center p-4 md:p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading products...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-6 md:p-8 overflow-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Products</h1>
              <p className="text-gray-600">Add, edit, or remove products from your inventory.</p>
            </div>
          </div>
        </motion.div>

        {/* Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border-l-4 border-red-500 shadow-sm"
          >
            {error}
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-blue-50 text-blue-700 rounded-xl border-l-4 border-blue-500 shadow-sm"
          >
            {success}
          </motion.div>
        )}

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="relative w-full max-w-md">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search products by title, category, description, price, or quantity..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-12 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white shadow-sm"
              disabled={isLoading}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </motion.div>

        {/* Product Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200"
        >
          <div className="px-4 py-3 mb-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent rounded-t-xl -mx-6 -mt-6">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                <Plus size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isEditing ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="text-sm text-gray-500">
                  {isEditing ? "Update product information" : "Fill in the details to add a new product"}
                </p>
              </div>
            </div>
          </div>
          <form onSubmit={isEditing ? handleUpdateProduct : handleAddProduct}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={newProduct.title}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, title: e.target.value })
                  }
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  placeholder="e.g., iPhone 16 Pro"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Price (Rs) *
                </label>
                <input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, price: e.target.value })
                  }
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  placeholder="e.g., 150000"
                  min="0"
                  step="0.01"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Quantity *
                </label>
                <input
                  type="number"
                  value={newProduct.quantity}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, quantity: e.target.value })
                  }
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  placeholder="e.g., 100"
                  min="0"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">
                  Category *
                </label>
                <input
                  type="text"
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, category: e.target.value })
                  }
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  placeholder="e.g., Smartphones"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-gray-700 mb-1 font-medium">
                  Description
                </label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, description: e.target.value })
                  }
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors resize-none"
                  placeholder="e.g., The latest iPhone with A18 Pro chip..."
                  rows="4"
                  disabled={isLoading}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-gray-700 mb-1 font-medium">
                  Product Images *
                </label>
                <div className="relative">
                  <input
                    type="file"
                    id="image-upload"
                    onChange={handleImageChange}
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={isLoading}
                  />
                  <label
                    htmlFor="image-upload"
                    className={`flex items-center justify-center w-full p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                      isLoading
                        ? "border-gray-300 bg-gray-100 opacity-50"
                        : "border-blue-300 bg-blue-50 hover:bg-blue-100 hover:border-blue-400"
                    }`}
                  >
                    <ImageIcon size={24} className="text-blue-600 mr-2" />
                    <span className="text-gray-700">
                      {newProduct.images.length > 0
                        ? `${newProduct.images.length} image(s) selected`
                        : "Upload images"}
                    </span>
                  </label>
                </div>
                {newProduct.images.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-4">
                    {newProduct.images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img.url}
                          alt={`Product preview ${index + 1}`}
                          className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                          disabled={isLoading}
                          title="Remove image"
                        >
                          <X size={16} />
                        </button>
                        <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-xs px-1 rounded">
                          {img.type}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="sm:col-span-2 flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isOnSale"
                    checked={newProduct.isOnSale}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, isOnSale: e.target.checked })
                    }
                    className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                    disabled={isLoading}
                  />
                  <label htmlFor="isOnSale" className="text-gray-700 font-medium">
                    On Sale
                  </label>
                </div>
                {newProduct.isOnSale && (
                  <div className="flex-1">
                    <label className="block text-gray-700 mb-1 font-medium">
                      Discount Percentage (%)
                    </label>
                    <input
                      type="number"
                      value={newProduct.discountPercentage}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          discountPercentage: e.target.value,
                        })
                      }
                      min="0"
                      max="100"
                      step="1"
                      className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                      placeholder="e.g., 10"
                      disabled={isLoading}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="mt-8 flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center font-medium shadow-md hover:shadow-lg disabled:shadow-none"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin mr-2" size={20} />
                ) : isEditing ? (
                  <Save size={20} className="mr-2" />
                ) : (
                  <Plus size={20} className="mr-2" />
                )}
                {isEditing ? "Update Product" : "Add Product"}
              </button>
              {(isEditing || newProduct !== initialProductState) && (
                <button
                  type="button"
                  onClick={() => {
                    newProduct.images.forEach((img) => {
                      if (img.url.startsWith("blob:")) {
                        URL.revokeObjectURL(img.url);
                      }
                    });
                    setNewProduct(initialProductState);
                    setIsEditing(false);
                    setSelectedProduct(null);
                    setError("");
                  }}
                  disabled={isLoading}
                  className="bg-gray-500 text-white px-8 py-3 rounded-lg hover:bg-gray-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg disabled:shadow-none"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </motion.div>

        {/* Product List Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                  <Tag size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Product List</h2>
                  <p className="text-sm text-gray-500">Manage your product inventory</p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-semibold rounded-lg border border-blue-200">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Image</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Quantity</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Sale</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Discount</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
            <tbody>
              <AnimatePresence>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product, index) => (
                    <motion.tr
                      key={product._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="border-b border-gray-200 last:border-b-0 hover:bg-blue-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <img
                          src={product.images?.[0]?.url || "/placeholder.jpg"}
                          alt={product.title}
                          className="w-14 h-14 object-cover rounded-lg border-2 border-gray-200 shadow-sm"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-900">{product.title}</span>
                      </td>
                      <td className="px-6 py-4">
                        {product.isOnSale && product.discountPercentage > 0 ? (
                          <>
                            <span className="line-through text-gray-500 mr-2">
                              Rs {Math.round(product.price).toLocaleString()}
                            </span>
                            Rs{" "}
                            {Math.round(
                              product.price * (1 - product.discountPercentage / 100)
                            ).toLocaleString()}
                          </>
                        ) : (
                          `Rs ${Math.round(product.price).toLocaleString()}`
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700 font-medium">{product.quantity}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700 capitalize">{product.category}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                            product.isOnSale
                              ? "bg-blue-100 text-blue-700 border-blue-200"
                              : "bg-gray-100 text-gray-700 border-gray-200"
                          }`}
                        >
                          {product.isOnSale ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {product.isOnSale ? (
                          <span className="text-gray-700 font-medium">{product.discountPercentage}%</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-all"
                            title="Edit Product"
                            disabled={isLoading}
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => {
                              setProductToDelete(product._id);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 transition-all"
                            title="Delete Product"
                            disabled={isLoading}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-gray-200"
                  >
                    <td
                      colSpan="9"
                      className="px-6 py-16 text-center"
                    >
                      <div className="flex flex-col items-center">
                        {searchTerm ? (
                          <>
                            <div className="p-4 rounded-full bg-blue-100 mb-4">
                              <Search size={40} className="text-blue-600" />
                            </div>
                            <p className="text-gray-700 font-medium mb-1">No products found matching "{searchTerm}"</p>
                            <button
                              onClick={() => setSearchTerm("")}
                              className="mt-3 text-blue-600 hover:text-blue-700 font-medium transition-colors"
                            >
                              Clear search
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="p-4 rounded-full bg-blue-100 mb-4">
                              <Tag size={40} className="text-blue-600" />
                            </div>
                            <p className="text-gray-700 font-medium mb-1">No products found</p>
                            <p className="text-sm text-gray-500 mt-1">
                              Add a product using the form above
                            </p>
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
          </div>
        </motion.div>

        <AnimatePresence>
          {isDeleteModalOpen && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md border border-gray-200"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                  <div className="p-2 rounded-lg bg-red-100">
                    <Trash2 size={24} className="text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Confirm Deletion
                  </h2>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Are you sure you want to delete this product? This action cannot be undone and will permanently remove the product from your inventory.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setIsDeleteModalOpen(false)}
                    disabled={isLoading}
                    className="bg-gray-500 text-white px-6 py-2.5 rounded-lg hover:bg-gray-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteProduct}
                    disabled={isLoading}
                    className="bg-red-500 text-white px-6 py-2.5 rounded-lg hover:bg-red-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center font-medium shadow-md hover:shadow-lg"
                  >
                    {isLoading && (
                      <Loader2 className="animate-spin mr-2" size={20} />
                    )}
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminProducts;