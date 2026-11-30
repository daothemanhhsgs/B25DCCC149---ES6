// 1. let/const — Khai báo biến, tuyệt đối không dùng var
const products = [
  { id: 1, name: "Bàn phím cơ Keychron K2", price: 1850000, category: "Phụ kiện", icon: "⌨️" },
  { id: 2, name: "Chuột Logitech MX Master 3S", price: 2290000, category: "Phụ kiện", icon: "🖱️" },
  { id: 3, name: "Tai nghe Sony WH-1000XM5", price: 6990000, category: "Âm thanh", icon: "🎧" },
  { id: 4, name: "Màn hình Dell UltraSharp 27\"", price: 11500000, category: "Màn hình", icon: "🖥️" },
  { id: 5, name: "Laptop ThinkPad X1 Carbon", price: 32900000, category: "Laptop", icon: "💻" },
  { id: 6, name: "Ổ cứng SSD Samsung 1TB", price: 2450000, category: "Lưu trữ", icon: "💾" }
];

const productListEl = document.getElementById("product-list");
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");
const orderStatusEl = document.getElementById("order-status");

// 2. Default parameter — Hàm định dạng giá tiền với đơn vị mặc định là "VNĐ"
const formatPrice = (price, currency = "VNĐ", locale = "vi-VN") => {
  return `${price.toLocaleString(locale)} ${currency}`;
};

// 3. Rest parameter — Hàm tính tổng tiền giỏ hàng từ danh sách các khoản tiền truyền vào
const calculateTotal = (...amounts) => {
  let total = 0;
  for (const amount of amounts) {
    total += amount;
  }
  return total;
};

// 4. Enhanced object literal — Tạo object giỏ hàng (shorthand property, computed property, shorthand method)
const items = [];
const CART_KEY = "currency";

const cart = {
  items, // Shorthand property
  [CART_KEY]: "VNĐ", // Computed property name

  addItem(product) { // Shorthand method
    const existingItem = this.items.find((item) => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({ ...product, quantity: 1 });
    }
  },

  removeItem(productId) {
    const index = this.items.findIndex((item) => item.id === productId);
    if (index !== -1) {
      this.items.splice(index, 1);
    }
  },

  getTotalPrice() {
    const subtotals = this.items.map(({ price, quantity }) => price * quantity);
    return calculateTotal(...subtotals);
  },

  getTotalQuantity() {
    return this.items.reduce((sum, { quantity }) => sum + quantity, 0);
  },

  clear() {
    this.items.length = 0;
  }
};

// 5. Destructuring + 6. Template literal — Lấy dữ liệu từ mảng object và render thẻ sản phẩm ra HTML
const renderProducts = () => {
  const html = products
    .map((product) => {
      // Destructuring object sản phẩm
      const { id, name, price, category, icon } = product;

      // Template literal render thẻ HTML
      return `
        <article class="product-card">
          <div class="product-icon">${icon}</div>
          <div>
            <div class="product-category">${category}</div>
            <h3 class="product-name">${name}</h3>
            <p class="product-price">${formatPrice(price)}</p>
          </div>
          <button class="btn-add" data-id="${id}">Thêm vào giỏ</button>
        </article>
      `;
    })
    .join("");

  productListEl.innerHTML = html;
};

const renderCart = () => {
  cartCountEl.textContent = cart.getTotalQuantity();
  cartTotalEl.textContent = formatPrice(cart.getTotalPrice());

  if (cart.items.length === 0) {
    cartItemsEl.innerHTML = `<p class="empty-msg">Chưa có sản phẩm nào trong giỏ.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart.items
    .map(({ id, name, price, quantity }) => {
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <strong>${name}</strong>
            <div class="cart-item-sub">${formatPrice(price)} x ${quantity}</div>
          </div>
          <button class="btn-remove" data-id="${id}">Xóa</button>
        </div>
      `;
    })
    .join("");
};

// 7. Arrow function — Các hàm xử lý sự kiện thêm / xóa giỏ hàng
const handleAddToCart = (productId) => {
  const foundProduct = products.find(({ id }) => id === productId);
  if (foundProduct) {
    cart.addItem(foundProduct);
    renderCart();
  }
};

const handleRemoveFromCart = (productId) => {
  cart.removeItem(productId);
  renderCart();
};

productListEl.addEventListener("click", (event) => {
  const addButton = event.target.closest(".btn-add");
  if (!addButton) return;
  handleAddToCart(Number(addButton.dataset.id));
});

cartItemsEl.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".btn-remove");
  if (!removeButton) return;
  handleRemoveFromCart(Number(removeButton.dataset.id));
});

// 8. Promise (.then/.catch) — Mô phỏng gọi API đặt hàng
const placeOrderAPI = (orderItems, totalAmount) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (orderItems.length === 0) {
        reject("Giỏ hàng đang trống! Vui lòng thêm sản phẩm trước khi đặt hàng.");
        return;
      }

      const orderCode = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      resolve({
        orderCode,
        totalAmount
      });
    }, 1200);
  });
};

checkoutBtn.addEventListener("click", () => {
  orderStatusEl.textContent = "Đang xử lý đơn hàng...";
  orderStatusEl.className = "order-status loading";
  checkoutBtn.disabled = true;

  placeOrderAPI([...cart.items], cart.getTotalPrice())
    .then(({ orderCode, totalAmount }) => {
      orderStatusEl.textContent = `Đặt hàng thành công! Mã đơn: ${orderCode} — Tổng: ${formatPrice(totalAmount)}`;
      orderStatusEl.className = "order-status success";
      cart.clear();
      renderCart();
    })
    .catch((errorMsg) => {
      orderStatusEl.textContent = `Lỗi: ${errorMsg}`;
      orderStatusEl.className = "order-status error";
    })
    .finally(() => {
      checkoutBtn.disabled = false;
    });
});

// Khởi tạo giao diện ban đầu
renderProducts();
renderCart();