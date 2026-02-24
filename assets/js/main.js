document.addEventListener("DOMContentLoaded", () => {
    async function loadProducts() {
        try {
            const response = await fetch('data/products.json');
            const data = await response.json();
            renderProducts(data.categories);
        } catch (error) {
            console.error("Lỗi tải dữ liệu:", error);
        }
    }

    function renderProducts(categories) {
        categories.forEach(category => {
            const section = document.getElementById(category.id);
            if (!section) return;

            let container = section.querySelector('.product-grid') || section.querySelector('.service-list');
            container.innerHTML = '';
            container.className = 'product-grid';

            category.items.forEach(item => {
                const card = document.createElement('div');
                card.className = 'product-card'; 
                
                // Tạo nội dung chữ
                const content = document.createElement('div');
                content.className = 'card-content';
                content.innerHTML = `
                    <h3>${item.name}</h3>
                    <p class="description">${item.description}</p>
                    <div class="price-box">
                        <span class="price">Giá: <strong>${item.price}</strong></span>
                        <span class="unit">/ ${item.unit}</span>
                    </div>
                `;
                
                // Tạo nút bấm kiểu mới (Trực tiếp gắn sự kiện, KHÔNG lo lỗi)
                const btn = document.createElement('button');
                btn.className = 'add-to-cart-btn';
                btn.textContent = 'Chọn mặt hàng này';
                btn.onclick = function() {
                    addToCart(item.id, item.name, item.price, item.unit);
                };
                
                // Gắn chữ và nút vào thẻ sản phẩm
                card.appendChild(content);
                card.appendChild(btn);
                container.appendChild(card);
            });
        });
    }

    loadProducts();
});