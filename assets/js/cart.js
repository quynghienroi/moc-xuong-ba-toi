let cart = [];

// Đóng/mở bảng giỏ hàng
function toggleCart() {
    const panel = document.getElementById('cart-panel');
    panel.classList.toggle('active');
}

// Thêm hàng vào giỏ
function addToCart(id, name, price, unit) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id, name, price, unit, quantity: 1 });
    }
    
    renderCart();
    
    // Tự động bật bảng giỏ hàng lên cho khách thấy
    document.getElementById('cart-panel').classList.add('active');
}

// Hiển thị đồ trong giỏ và đếm số lượng trên bong bóng
function renderCart() {
    const cartContainer = document.getElementById('cart-items');
    const badge = document.getElementById('cart-badge');
    
    // Tính tổng số lượng hàng và cập nhật con số màu đỏ
    let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;

    if (cart.length === 0) {
        cartContainer.innerHTML = '<p style="text-align:center; color:#666; font-style: italic; margin-top: 20px;">Giỏ hàng đang trống.</p>';
        return;
    }

    let html = '<ul style="list-style: none; padding: 0; margin: 0;">';
    cart.forEach((item, index) => {
        html += `
            <li style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eaeaea;">
                <div style="flex: 1; padding-right: 10px;">
                    <strong style="color: #2c1e16; font-size: 0.95rem;">${item.name}</strong><br>
                    <small style="color: #888;">${item.price} / ${item.unit}</small>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <button onclick="changeQuantity(${index}, -1)" style="width: 25px; height: 25px; cursor: pointer; border: 1px solid #ccc; background: #f9f9f9; border-radius: 4px;">-</button>
                    <span style="font-weight: bold; width: 20px; text-align: center; font-size: 0.9rem;">${item.quantity}</span>
                    <button onclick="changeQuantity(${index}, 1)" style="width: 25px; height: 25px; cursor: pointer; border: 1px solid #ccc; background: #f9f9f9; border-radius: 4px;">+</button>
                </div>
            </li>
        `;
    });
    html += '</ul>';
    cartContainer.innerHTML = html;
}

function changeQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    renderCart();
}

// Chạy khởi tạo lúc đầu
document.addEventListener("DOMContentLoaded", () => {
    renderCart();
});