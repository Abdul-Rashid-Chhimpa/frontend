import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";

import Home from "../Components/Home";
import ProductDetails from "../Components/ProductDetails";
import About from "../Components/About";
import Contact from "../Components/Contact";
import AddProcuct from "../Components/AddProduct";
import GetAllProducts from "../Components/GetAllProducts";
import Login from "../Components/Login";
import Register from "../Components/Register";
import ShoppingCart from "../Components/ShoppingCart";
import AdminSidebar from "../Components/AdminSidebar";
import MyOrders from "../Components/MyOrders";
import ResetPassword from "../Components/ResetPassword";
import OrderStatus from "../Components/OrderStatus";
import Profile from "../Components/Profile";
import SessionWarningModal from "../Components/SessionWarningModal";
import Product3DShowcase from "../Components/Product3DShowcase";

import CartProvider from "../Components/Context";
import { Toaster } from "react-hot-toast";

import AdminOrders from "../Components/AdminOrderPage";
import Varieties from "../Components/Varieties";
import Adminuser from "../Components/Adminuser";
import AdminSettings from "../Components/AdminSettings";
import AdminCategories from "../Components/AdminCategories";
import AdminAnalytics from "../Components/AdminAnalytics";
import AdminBills from "../Components/AdminBills";
import AdminBannerManager from "../Components/AdminBannerManager";
import Admin3DProductUploader from "../Components/Admin3DProductUploader"; // ✅ Imported 3D & 360 Product Studio Uploader
import AdminPayments from "../Components/AdminPayments"; // adjust the path
import AdminBiltyUpload from "../Components/AdminBiltyUpload";

import ProtectedRoute from "../Components/ProtectedRoute";
import NotFound from "../Components/NotFound";

// ======================================================
// GLOBAL AXIOS INTERCEPTOR (Auto Logout on 401 Expiry)
// ======================================================
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userId");
      localStorage.removeItem("tokenExpiry");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        
        {/* Global Session Expiry Monitor Modal */}
        <SessionWarningModal />

        <Routes>
          {/* ================= PUBLIC ROUTES ================= */}
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/varieties/:group" element={<Varieties />} />
          <Route path="/product-3d-showcase" element={<Product3DShowcase />} />
          {/* Cashfree Payment Redirect Route */}
          <Route path="/order-status" element={<OrderStatus />} />

          {/* ================= LOGGED-IN USER ROUTES ================= */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <ShoppingCart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          {/* ================= ADMIN-ONLY ROUTES ================= */}
          <Route
            path="/add-product"
            element={
              <ProtectedRoute adminOnly>
                <AddProcuct />
              </ProtectedRoute>
            }
          />
          <Route
            path="/get-all-products"
            element={
              <ProtectedRoute adminOnly>
                <GetAllProducts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adminsidebar"
            element={
              <ProtectedRoute adminOnly>
                <AdminSidebar />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute adminOnly>
                <AdminOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute adminOnly>
                <Adminuser />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute adminOnly>
                <AdminSettings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute adminOnly>
                <AdminCategories />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute adminOnly>
                <AdminAnalytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bills"
            element={
              <ProtectedRoute adminOnly>
                <AdminBills />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/banners"
            element={
              <ProtectedRoute adminOnly>
                <AdminBannerManager />
              </ProtectedRoute>
            }
          />
          {/* ✅ New Admin Route for 3D & 360 Product Studio */}
          <Route
            path="/admin/3d-products"
            element={
              <ProtectedRoute adminOnly>
                <Admin3DProductUploader />
              </ProtectedRoute>
            }
          />
           {/* Payment Status */}
           
        <Route
            path="/admin/payments"
            element={
              <ProtectedRoute adminOnly>
                <AdminPayments />
              </ProtectedRoute>
            }
          />
            <Route
            path="/admin/adminbiltyupload"
            element={
              <ProtectedRoute adminOnly>
                <AdminPayments />
              </ProtectedRoute>
            }
          />

          {/* ================= FALLBACK ================= */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
